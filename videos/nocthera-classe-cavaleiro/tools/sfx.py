#!/usr/bin/env python3
"""tools/sfx.py <out.wav> [secs]: the reel's percussion and hits, synthesized and placed on the film clock.
Taiko-like booms on the beat (100 bpm), sword whooshes, metal clangs, the void's magic, rock rumble, brazier puffs,
a heartbeat while the Knight is down, a riser into the oath. Every time comes from scene.js's timeline (T)."""
import sys, wave, numpy as np
SR = 48000
out = sys.argv[1]; secs = float(sys.argv[2]) if len(sys.argv) > 2 else 30.0
N = int(secs * SR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
BEAT = 0.6
T = dict(plaque=0.3, gateFire=0.5, knight=3.12, braz=3.4, vk=6.68, wind=8.82, strike=9.08, hit1=9.24, cast=11.1, lattice=11.15, boltHit=11.62,
         lift=13.55, slam=14.08, knock=14.3, vslash=15.8, down=16.08, laurel=18.05, upAgain=18.25, swordUp=19.35, sun=19.95, flood=20.15,
         beam=21.05, beamHit=21.32, vkFall=21.42, end=24.0)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); n = min(len(sig), N - i)
    if n <= 0: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:i + n] += sig[:n] * gain * l * 1.414; R[i:i + n] += sig[:n] * gain * r * 1.414

def env(n, a, d):  # attack / exponential decay (s)
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def lp(x, fc):  # one-pole low-pass, as a convolution with its (truncated) exponential impulse response
    a = np.exp(-2 * np.pi * fc / SR); n = int(np.log(1e-5) / np.log(a)) + 1
    return np.convolve(x, (1 - a) * a ** np.arange(n))[:len(x)]

def bp(x, f0, q=1.0):  # cheap band-pass: low-pass minus a lower low-pass
    return lp(x, f0 * (1 + 0.5 / q)) - lp(x, f0 / (1 + 0.5 / q))

def boom(dur=1.2, f0=62, f1=38, punch=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 9); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * env(n, 0.002, dur * 0.32)
    skin = lp(rng.standard_normal(n), 900) * env(n, 0.001, 0.035) * 0.6 * punch
    return np.tanh((body + skin) * 1.6) * 0.9

def tick(dur=0.25):
    n = int(dur * SR); return bp(rng.standard_normal(n), 1800, 2) * env(n, 0.001, 0.03) * 1.4

def whoosh(dur=0.45, f0=500, f1=2600, gain=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = np.zeros(n)
    seg = 480
    for k in range(0, n, seg):
        u = k / n; fc = f0 + (f1 - f0) * np.sin(u * np.pi * 0.5)
        y[k:k + seg] = bp(x[k:k + seg] if k == 0 else x[k - 200:k + seg][200:], fc, 1.5)
    shape = np.sin(np.pi * np.minimum(1, t / dur)) ** 1.5
    return y * shape * 2.2 * gain

def clang(f=420, dur=1.6, gain=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, (m, a, d) in enumerate([(1, 1, 0.5), (2.76, 0.6, 0.3), (5.4, 0.4, 0.18), (8.93, 0.25, 0.1), (1.5, 0.3, 0.35)]):
        y += a * np.sin(2 * np.pi * f * m * t + k) * np.exp(-t / d)
    y += bp(rng.standard_normal(n), 3000, 1) * env(n, 0.0005, 0.02) * 2
    return lp(y, 5200) * 0.5 * gain

def shimmer(dur=1.6, base=880, gain=1.0, up=True):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, m in enumerate([1, 1.5, 2, 2.5, 3, 4]):
        f = base * m * (1 + (0.06 if up else -0.04) * t / dur)
        y += np.sin(2 * np.pi * np.cumsum(f) / SR + k) * np.exp(-t / (dur * 0.5)) * (0.5 + 0.5 * np.sin(t * (9 + k * 3))) / (k + 1)
    return y * env(n, 0.05, dur) * 0.6 * gain

def rumble(dur=1.0, gain=1.0):
    n = int(dur * SR); x = lp(rng.standard_normal(n), 160) * 4
    grains = np.zeros(n)
    for _ in range(int(dur * 30)):
        i = rng.integers(0, max(1, n - 4000)); g = bp(rng.standard_normal(3000), 700, 2) * env(3000, 0.001, 0.02); grains[i:i + 3000] += g * rng.uniform(0.3, 1)
    return (x + grains) * env(n, 0.01, dur * 0.45) * gain

def puff(dur=0.5, gain=1.0):
    n = int(dur * SR); return lp(rng.standard_normal(n), 600) * env(n, 0.03, 0.15) * 1.6 * gain

def riser(dur=1.4, gain=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); y = np.zeros(n); seg = 480
    for k in range(0, n, seg): fc = 300 + 4000 * (k / n) ** 2; y[k:k + seg] = bp(x[k:k + seg], fc, 1.2)
    return y * (t / dur) ** 2 * 2.0 * gain

# ---- the drum track ----------------------------------------------------------------------------------------------
def beat(b): return 0.05 + b * BEAT
for b in range(11, 26):                                     # 6.6-15.6: the fight's pulse, beats 1 and 3, ghosts later
    add(boom(0.9, 70, 44, 0.8), beat(b), 0.55 if b % 2 == 1 else 0.38, -0.1)
    if b >= 14: add(tick(), beat(b) + BEAT / 2, 0.22, 0.3)
for b in [26, 27.5, 28, 29.5, 30, 31.5]:                      # 15.6-19.2: a heartbeat while he is down
    add(boom(0.6, 58, 40, 0.3), beat(b), 0.42 if b % 1 == 0 else 0.3)
for b in range(32, 40):                                     # 19.2-24: the oath, full
    add(boom(1.0, 72, 44, 1.0), beat(b), 0.6, -0.1)
    add(tick(), beat(b) + BEAT / 2, 0.25, 0.3); add(tick(), beat(b) + BEAT * 0.75, 0.14, -0.3)
for t, g in [(0.05, 0.7), (T['knight'] - 0.12, 0.5), (6.6, 0.75), (8.4, 0.5), (10.8, 0.5), (13.2, 0.5), (15.6, 0.7), (19.2, 0.75), (24.0, 0.95), (25.2, 0.4), (26.4, 0.3)]:
    add(boom(1.8, 58, 34, 1.0), t, g)                          # big booms on the cuts

# ---- the hits ----------------------------------------------------------------------------------------------------
add(shimmer(1.8, 660), T['plaque'] + 0.1, 0.5); add(puff(), T['gateFire'], 0.5, -0.4); add(puff(), T['gateFire'] + 0.22, 0.5, 0.4)
for i in range(10): add(puff(0.4, 0.8), T['braz'] - 0.15 + i * 0.16, 0.35, (-1) ** i * 0.6)
add(whoosh(0.5, 300, 1400, 0.7), T['knight'] - 0.1, 0.6); add(clang(520, 1.2, 0.5), T['knight'] + 0.35, 0.45, -0.3)
add(rumble(1.2, 0.8), T['vk'] - 0.05, 0.7, 0.3); add(shimmer(1.4, 220, 0.8, False), T['vk'] + 0.1, 0.6, 0.3)
add(whoosh(0.32, 400, 3200, 1.0), T['wind'] + 0.08, 0.8, -0.2); add(boom(1.0, 90, 50), T['hit1'], 0.7); add(clang(440, 1.6, 1.0), T['hit1'], 0.85, 0.2)
add(shimmer(1.2, 330, 0.9, False), T['cast'], 0.6, 0.4); add(whoosh(0.5, 900, 300, 0.6), T['cast'] + 0.1, 0.5, 0.2)
add(shimmer(1.0, 990, 0.9), T['lattice'], 0.45, -0.3); add(boom(1.2, 80, 42), T['boltHit'], 0.75); add(shimmer(1.6, 1320, 1.0), T['boltHit'], 0.6); add(clang(610, 1.0, 0.6), T['boltHit'], 0.45)
add(whoosh(0.5, 300, 1800, 0.8), T['lift'] + 0.05, 0.6, -0.3); add(boom(1.6, 64, 32, 1.2), T['slam'], 0.95); add(rumble(1.0, 1.0), T['slam'] + 0.02, 0.9); add(rumble(0.8, 0.7), T['knock'], 0.6, 0.5)
add(shimmer(1.2, 300, 0.9, False), T['vslash'] - 0.25, 0.6, 0.4); add(whoosh(0.4, 600, 2600, 1.0), T['vslash'], 0.8, 0.3); add(boom(1.4, 70, 36), T['down'], 0.85); add(clang(300, 1.8, 0.9), T['down'], 0.8, -0.2)
add(shimmer(1.6, 784), T['laurel'], 0.6, -0.2); add(boom(1.0, 80, 46, 0.8), T['upAgain'], 0.5)
add(riser(1.5, 0.9), T['flood'] - 1.45, 0.7); add(whoosh(0.6, 300, 1500, 0.6), T['swordUp'] + 0.05, 0.5); add(shimmer(2.4, 587), T['sun'], 0.7); add(boom(2.0, 60, 32, 1.2), T['flood'], 0.8); add(shimmer(2.0, 1174), T['flood'], 0.5)
add(riser(0.3, 1.0), T['beam'], 0.6); add(boom(2.2, 56, 30, 1.4), T['beamHit'], 1.0); add(shimmer(2.5, 880), T['beamHit'], 0.7); add(clang(350, 2.0, 0.8), T['beamHit'], 0.5, 0.3); add(rumble(1.4, 1.0), T['beamHit'] + 0.05, 0.8, 0.3)
add(shimmer(3.0, 587), T['end'] + 0.1, 0.6); add(shimmer(3.0, 880), T['end'] + 1.4, 0.4)

mix = np.stack([L, R], 1)
mix /= max(1e-6, np.abs(mix).max()) / 0.89
fade = int(0.8 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('sfx', out, f'{secs} s')
