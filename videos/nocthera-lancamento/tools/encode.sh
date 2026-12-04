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
if [ -f "$D/voice.wav" ]; then
  VP=$(peak "$D/voice.wav"); VG=$(python3 -c "print(round(($MP) - ($VP), 2))")
  echo "voice peak $VP dB -> voice gain $VG dB"
  ffmpeg -y -hide_banner -loglevel error -i "$D/paper.wav" -i "$D/music.wav" -i "$D/voice.wav" -filter_complex \
    "[0]volume=${PG}dB[p];[1]anull[m];[2]volume=${VG}dB,asplit=2[v][k];[p][m]amix=inputs=2:duration=longest:normalize=0[bed];[bed][k]sidechaincompress=threshold=0.02:ratio=4:attack=60:release=500:makeup=1[duck];[duck][v]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" \
    -c:a pcm_s16le "$D/mix.wav"
else
  ffmpeg -y -hide_banner -loglevel error -i "$D/paper.wav" -i "$D/music.wav" -filter_complex \
    "[0]volume=${PG}dB[p];[1]anull[m];[p][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" \
    -c:a pcm_s16le "$D/mix.wav"
fi
ffmpeg -y -hide_banner -loglevel error -framerate "$FPS" -i "$D/frames/f_%05d.jpg" -i "$D/mix.wav" \
  -c:v libx264 -profile:v high -preset slow -crf 22 -pix_fmt yuv420p \
  -vf "scale=in_range=full:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate -show_entries format=duration -of compact "$OUT"
