#!/usr/bin/env python3
"""tools/voice.py <render dir> [secs]: voices/lines.tsv + voices/takes/*.mp3 -> <render dir>/voice.wav (48 kHz stereo).
Each take loses its leading/trailing silence, is levelled to -23 dBFS RMS (whispers and shouts alike), gets a touch of room, and is placed at its start time on the film clock."""
import subprocess, sys, os, numpy as np
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out_dir = sys.argv[1]; secs = float(sys.argv[2]) if len(sys.argv) > 2 else 42.0
SR = 48000
trim = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,"
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,aresample=48000")
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', trim, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
buf = np.zeros((int(secs * SR) + SR * 2, 2), dtype=np.float32)
for line in open(os.path.join(root, 'voices/lines.tsv'), encoding='utf-8'):
    if not line.strip() or line.startswith('#'): continue
    take, t, who, text = line.rstrip('\n').split('\t')[:4]
    x = load(os.path.join(root, 'voices/takes', take + '.mp3'))
    x = x * (10 ** (-23 / 20) / max(1e-6, float(np.sqrt((x ** 2).mean()))))   # every take at the same speech level (-23 dBFS RMS)
    # a short room: two soft echoes, so the voice sits in the paper world
    y = x.copy()
    for d, g in ((0.07, 0.22), (0.14, 0.12)):
        n = int(d * SR); y[n:] += g * x[:-n]
    fade = int(0.03 * SR); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
    i = int(float(t) * SR); buf[i:i + len(y), 0] += y; buf[i:i + len(y), 1] += y
    print(f'{float(t):6.2f} -> {float(t) + len(x) / SR:6.2f}  {who}: {text}')
buf = buf[:int(secs * SR)]
pcm = (np.clip(buf, -1, 1) * 32767).astype('<i2')
import wave
with wave.open(os.path.join(out_dir, 'voice.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
