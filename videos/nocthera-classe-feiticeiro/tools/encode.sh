#!/usr/bin/env bash
# tools/encode.sh <render dir> <out.mp4> [fps]: frames + paper.wav + music.wav -> H.264 High / yuv420p / BT.709 MP4
# with AAC 48 kHz. The mix follows references/sound.md: the paper peak 18 dB under the music peak, one gain to -16 LUFS.
# If <render dir>/voice.wav exists (tools/voice.py), the voices sit on top: peak at the music peak, and the music + paper duck ~8 dB under them.
set -euo pipefail
D="$1"; OUT="$2"; FPS="${3:-30}"
peak() { ffmpeg -hide_banner -nostats -i "$1" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(-\?[0-9.]*\) dB/\1/p'; }
MP=$(peak "$D/music.wav"); PP=$(peak "$D/paper.wav")
PG=$(python3 -c "print(round(($MP - 18) - ($PP), 2))")
echo "music peak $MP dB, paper peak $PP dB -> paper gain $PG dB"
# Optional stems: <render dir>/sfx.wav (tools/sfx.py: drums and hits, peak 1 dB over the music peak, in the bed) and
# <render dir>/voice.wav (tools/voice.py: speech levelled, then 9 dB over the music's mean level, the whole bed ducks ~8 dB under it).
IN=(-i "$D/paper.wav" -i "$D/music.wav"); BED="[0]volume=${PG}dB[p];[1]anull[m];"; MIXIN="[p][m]"; NB=2; n=2
if [ -f "$D/sfx.wav" ]; then
  SP=$(peak "$D/sfx.wav"); SG=$(python3 -c "print(round(($MP + 1) - ($SP), 2))"); echo "sfx peak $SP dB -> sfx gain $SG dB"
  IN+=(-i "$D/sfx.wav"); BED+="[$n]volume=${SG}dB[s];"; MIXIN+="[s]"; NB=3; n=3
fi
BED+="${MIXIN}amix=inputs=$NB:duration=longest:normalize=0[bed];"
if [ -f "$D/voice.wav" ]; then
  MM=$(ffmpeg -hide_banner -nostats -i "$D/music.wav" -af volumedetect -f null - 2>&1 | sed -n 's/.*mean_volume: \(-\?[0-9.]*\) dB/\1/p')
  VG=$(python3 -c "print(round(($MM + 9) - (-23), 2))"); echo "music mean $MM dB -> voice gain $VG dB (speech 9 dB over the music, before ducking)"
  IN+=(-i "$D/voice.wav")
  FC="${BED}[$n]volume=${VG}dB,asplit=2[v][k];[bed][k]sidechaincompress=threshold=0.02:ratio=4:attack=40:release=450:makeup=1[duck];[duck][v]amix=inputs=2:duration=longest:normalize=0,"
else
  FC="${BED}[bed]anull,"
fi
FC+="volume=-10dB,alimiter=limit=0.9:attack=2:release=60,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000"
ffmpeg -y -hide_banner -loglevel error "${IN[@]}" -filter_complex "$FC" -c:a pcm_s16le "$D/mix.wav"
# The delivery file is always the optimized one: H.264 High 4.2, yuv420p, BT.709, 30 fps, a keyframe every 2 s, CRF 26 capped at
# 3.5 Mbps (VBV), AAC 128 kbit/s, moov atom first (faststart). That plays everywhere (Reels, TikTok, Shorts, WhatsApp, Steam) at ~13 MB / 30 s.
ffmpeg -y -hide_banner -loglevel error -framerate "$FPS" -i "$D/frames/f_%05d.jpg" -i "$D/mix.wav" \
  -c:v libx264 -profile:v high -level 4.2 -preset slow -crf 26 -maxrate 3500k -bufsize 7000k -g $((FPS*2)) -keyint_min "$FPS" -sc_threshold 0 -bf 2 -pix_fmt yuv420p \
  -vf "scale=in_range=full:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 128k -ar 48000 -ac 2 -shortest -map_metadata -1 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate -show_entries format=duration -of compact "$OUT"
