#!/usr/bin/env python3
"""tools/sfx.py <out.wav> [secs]: the Barbarian reel's war drums and hits, synthesized and placed on the film clock.
Taiko-like booms on the beat (100 bpm), sword whooshes, metal clangs, the void's magic, rock rumble, brazier puffs,
a heartbeat while he is down, growls and roars, a riser into the Ira. Every time comes from scene.js's timeline (T)."""
import sys, wave, numpy as np
SR = 48000
out = sys.argv[1]; secs = float(sys.argv[2]) if len(sys.argv) > 2 else 30.0
N = int(secs * SR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
BEAT = 0.6
T = dict(plaque=0.3, gateFire=0.5, knight=3.12, braz=3.4, vk=6.68, wind=8.82, top1=9.0, hit1=9.16, top2=9.78, hit2=9.94, raise_=11.0, flames=11.15, top3=11.46, hit3=11.62,
         knock=11.85, bolt=13.4, boltHit=13.8, bolt2=14.2, bolt2Hit=14.6, roar=14.85, vslash=15.8, down=16.08, totem=16.7, upAgain=18.25,
         ira=19.25, hit4=19.52, hit5=19.82, hit6=20.12, spirit=20.15, flood=20.3, leap=20.75, top7=21.16, hit7=21.32, end=24.0)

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


def roar(dur=1.3, f0=92, gain=1.0):  # a beast's roar: a buzzing low voice with vibrato, a hoarse formant, grit
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.25 * np.sin(np.pi * t / dur)) * (1 + 0.03 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    v = sum(np.sin(k * ph) / k for k in range(1, 14))
    hoarse = bp(rng.standard_normal(n), 900, 0.8) * 2.5 + bp(rng.standard_normal(n), 2200, 1.2)
    body = bp(v, 650, 0.6) * 3 + lp(v, 300) * 0.8
    e = np.minimum(1, t / 0.09) * np.minimum(1, (dur - t) / (dur * 0.45)).clip(0, 1)
    return np.tanh((body + hoarse * 0.6) * e * 1.8) * 0.8 * gain

def chop(gain=1.0):  # the axe biting: a heavy thud, a wood crack, a short metal ring
    return np.concatenate([boom(0.9, 95, 48, 1.3)]) * 0.9 * gain

# ---- the drum track ----------------------------------------------------------------------------------------------
def beat(b): return 0.05 + b * BEAT
for b in range(11, 26):                                     # 6.6-15.6: the fight's pulse, beats 1 and 3, ghosts later
    add(boom(0.9, 70, 44, 0.8), beat(b), 0.55 if b % 2 == 1 else 0.38, -0.1)
    if b >= 14: add(tick(), beat(b) + BEAT / 2, 0.22, 0.3)
for b in [26, 27.5, 28, 29.5, 30, 31.5]:                      # 15.6-19.2: a heartbeat while he is down
    add(boom(0.6, 58, 40, 0.3), beat(b), 0.42 if b % 1 == 0 else 0.3)
for b in [x / 2 for x in range(64, 80)]:                     # 19.2-24: the Ira, war drums in eighths
    add(boom(0.8, 76, 46, 1.0), beat(b), 0.62 if b % 1 == 0 else 0.4, -0.15 if b % 1 == 0 else 0.15)
    if b % 1 == 0: add(tick(), beat(b) + BEAT * 0.25, 0.16, 0.3)
for t, g in [(0.05, 0.7), (T['knight'] - 0.12, 0.5), (6.6, 0.75), (8.4, 0.5), (10.8, 0.5), (13.2, 0.5), (15.6, 0.7), (19.2, 0.75), (24.0, 0.95), (25.2, 0.4), (26.4, 0.3)]:
    add(boom(1.8, 58, 34, 1.0), t, g)                          # big booms on the cuts

# ---- the hits ----------------------------------------------------------------------------------------------------
add(shimmer(1.8, 660), T['plaque'] + 0.1, 0.5); add(puff(), T['gateFire'], 0.5, -0.4); add(puff(), T['gateFire'] + 0.22, 0.5, 0.4)
for i in range(10): add(puff(0.4, 0.8), T['braz'] - 0.15 + i * 0.16, 0.35, (-1) ** i * 0.6)
add(whoosh(0.5, 250, 1200, 0.7), T['knight'] - 0.1, 0.6); add(roar(0.9, 110, 0.6), T['knight'] + 0.35, 0.4, -0.3)
add(rumble(1.2, 0.8), T['vk'] - 0.05, 0.7, 0.3); add(shimmer(1.4, 220, 0.8, False), T['vk'] + 0.1, 0.6, 0.3)
# Golpe Bárbaro: two heavy chops
for top, hit, p in [(T['top1'], T['hit1'], 0.2), (T['top2'], T['hit2'], 0.25)]:
    add(whoosh(0.3, 250, 2200, 1.0), top - 0.08, 0.8, -0.2); add(chop(), hit, 0.8, p); add(clang(380, 1.2, 0.7), hit, 0.6, p)
# Fúria Selvagem: the fire catches, the third blow splits the earth
add(riser(0.5, 0.8), T['raise_'], 0.5); add(puff(0.9, 1.0), T['flames'], 0.8, -0.3); add(rumble(1.0, 0.6), T['flames'] + 0.05, 0.5, -0.3)
add(roar(0.7, 120, 0.7), T['top3'] - 0.4, 0.5, -0.2); add(whoosh(0.32, 250, 2600, 1.1), T['top3'] - 0.06, 0.8)
add(boom(1.8, 62, 30, 1.4), T['hit3'], 1.0); add(rumble(1.4, 1.2), T['hit3'] + 0.02, 1.0); add(clang(300, 1.4, 0.7), T['hit3'], 0.5); add(rumble(0.8, 0.7), T['knock'], 0.6, 0.5)
# Instinto de Sobrevivência: two void bolts strike him, he roars
for b0, b1 in [(T['bolt'], T['boltHit']), (T['bolt2'], T['bolt2Hit'])]:
    add(shimmer(0.9, 330, 0.9, False), b0, 0.55, 0.4); add(whoosh(0.4, 900, 300, 0.6), b0 + 0.05, 0.5, 0.2); add(boom(1.1, 80, 42), b1, 0.75); add(shimmer(1.2, 1100, 0.8, False), b1, 0.45, -0.2)
add(roar(1.4, 88, 1.0), T['roar'] - 0.05, 0.45); add(puff(1.0, 1.0), T['roar'] + 0.05, 0.6); add(boom(1.2, 55, 34, 0.8), T['roar'], 0.5)
# Resistência Bárbara: the big blow, the totem, he stands
add(shimmer(1.2, 300, 0.9, False), T['vslash'] - 0.25, 0.6, 0.4); add(whoosh(0.4, 600, 2600, 1.0), T['vslash'], 0.8, 0.3); add(boom(1.4, 70, 36), T['down'], 0.85); add(clang(260, 1.6, 0.8), T['down'], 0.6, -0.2)
add(rumble(1.0, 0.7), T['totem'], 0.6, -0.3); add(clang(180, 2.0, 0.6), T['totem'] + 0.3, 0.4, -0.3); add(boom(1.0, 80, 46, 0.8), T['upAgain'], 0.6); add(roar(0.6, 105, 0.6), T['upAgain'] + 0.05, 0.45)
# Ira do Bárbaro: three fast blows, the lion of flame, the leap, the seventh
for h in [T['hit4'], T['hit5'], T['hit6']]: add(whoosh(0.18, 300, 2400, 0.8), h - 0.12, 0.6); add(chop(0.8), h, 0.65); add(clang(420, 0.8, 0.5), h, 0.4, 0.2)
add(roar(1.6, 78, 1.0), T['spirit'], 0.95); add(boom(2.0, 60, 32, 1.2), T['flood'], 0.8); add(puff(1.2, 1.0), T['flood'], 0.6)
add(riser(0.6, 1.0), T['leap'], 0.7); add(whoosh(0.4, 250, 2600, 1.2), T['top7'] - 0.05, 0.9)
add(boom(2.4, 54, 28, 1.6), T['hit7'], 1.0); add(rumble(1.8, 1.4), T['hit7'] + 0.03, 1.0, 0.3); add(clang(240, 2.0, 0.8), T['hit7'], 0.5, 0.3); add(puff(1.4, 1.2), T['hit7'] + 0.05, 0.7, 0.3)
add(shimmer(3.0, 587), T['end'] + 0.1, 0.5); add(roar(1.0, 100, 0.5), T['end'] + 0.6, 0.35)

mix = np.stack([L, R], 1)
mix /= max(1e-6, np.abs(mix).max()) / 0.89
fade = int(0.8 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('sfx', out, f'{secs} s')
