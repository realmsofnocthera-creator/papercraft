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
T = dict(plaque=0.3, gateFire=0.5, knight=3.12, braz=3.4, vk=6.68,
         top1=8.84, fire1=8.96, hit1=9.16, fire2=9.74, hit2=9.94, top3=11.02, fire3=11.28, hit3=11.62, knock=11.85,
         sigil=13.5, plus=14.05, flare=14.85, vslash=15.8, down=16.08, c1=16.7, c2=17.15, c3=17.6, upAgain=18.25,
         fire4=19.38, hit4=19.52, fire5=19.68, hit5=19.82, fire6=19.98, hit6=20.12, spirit=20.15, flood=20.3, rise=20.7,
         fire7=21.02, hit7=21.32, vkFall=21.42, end=24.0)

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
def orb(t0, t1, size=1.0, pan=0.0):   # a cast: the staff whooshes back and forward, the orb sings up, lands with a boom + crystal chime
    add(whoosh(0.32, 300, 2200, 0.8), t0 + 0.02, 0.55 * size ** 0.4, -0.2)
    add(shimmer(max(0.25, t1 - t0 + 0.1), 1320 + 330 * size, 0.7 * size ** 0.3), t0 + 0.04, 0.4, pan)
    add(boom(1.0, 90, 50, 0.9), t1, 0.6 * size ** 0.5, 0.2); add(shimmer(1.4, 1760 if size < 2 else 1100, 0.8), t1, 0.45 * size ** 0.4, 0.2)
    add(clang(660 if size < 2 else 440, 1.2, 0.5 * size ** 0.4), t1, 0.3 * size ** 0.4, 0.2)

add(shimmer(1.8, 660), T['plaque'] + 0.1, 0.5); add(puff(), T['gateFire'], 0.5, -0.4); add(puff(), T['gateFire'] + 0.22, 0.5, 0.4)
for i in range(10): add(puff(0.4, 0.8), T['braz'] - 0.15 + i * 0.16, 0.35, (-1) ** i * 0.6)
add(whoosh(0.5, 300, 1400, 0.7), T['knight'] - 0.1, 0.6); add(shimmer(1.6, 880, 0.9), T['knight'] + 0.25, 0.5, -0.3); add(clang(740, 1.2, 0.4), T['knight'] + 0.4, 0.3, -0.3)
add(rumble(1.2, 0.8), T['vk'] - 0.05, 0.7, 0.3); add(shimmer(1.4, 220, 0.8, False), T['vk'] + 0.1, 0.6, 0.3)
orb(T['fire1'], T['hit1']); orb(T['fire2'], T['hit2'])
add(riser(0.9, 0.7), T['top3'] + 0.1, 0.55); orb(T['fire3'], T['hit3'], 2.3)                   # Explosão Arcana: a rising charge, a big burst
add(boom(1.6, 64, 32, 1.2), T['hit3'], 0.85); add(rumble(1.0, 1.0), T['hit3'] + 0.05, 0.8, 0.3); add(rumble(0.8, 0.7), T['knock'], 0.6, 0.5)
add(shimmer(2.6, 440), T['sigil'], 0.7, -0.2); add(shimmer(2.2, 660, 0.8), T['sigil'] + 0.35, 0.5, 0.3); add(whoosh(0.9, 200, 1800, 0.7), T['sigil'] - 0.05, 0.4)   # Fluxo Arcano: the sigil hums
add(shimmer(1.4, 1568, 0.9), T['plus'], 0.45); add(shimmer(2.0, 880, 1.0), T['flare'], 0.6); add(boom(1.2, 80, 44), T['flare'], 0.6)
add(shimmer(1.2, 300, 0.9, False), T['vslash'] - 0.25, 0.6, 0.4); add(whoosh(0.4, 600, 2600, 1.0), T['vslash'], 0.8, 0.3); add(boom(1.4, 70, 36), T['down'], 0.85); add(clang(300, 1.8, 0.9), T['down'], 0.8, -0.2)
for tc in (T['c1'], T['c2'], T['c3']): add(shimmer(1.2, 990, 0.9), tc, 0.5, -0.3); add(tick(), tc, 0.3)   # Acúmulo Arcano: a charge each time
add(shimmer(1.8, 784), T['upAgain'] - 0.1, 0.55, -0.2); add(boom(1.0, 80, 46, 0.8), T['upAgain'], 0.5)
orb(T['fire4'], T['hit4'], 1.6); orb(T['fire5'], T['hit5']); orb(T['fire6'], T['hit6'])
add(riser(1.5, 0.9), T['flood'] - 1.45, 0.7); add(shimmer(2.4, 587), T['spirit'], 0.7); add(boom(2.0, 60, 32, 1.2), T['flood'], 0.8); add(shimmer(2.0, 1174), T['flood'], 0.5)
add(whoosh(0.9, 200, 1600, 0.8), T['rise'], 0.5); add(riser(0.5, 1.0), T['fire7'] - 0.2, 0.6)    # Cataclismo Arcano: she rises, the great orb
orb(T['fire7'], T['hit7'], 3.6)
add(boom(2.2, 56, 30, 1.4), T['hit7'], 1.0); add(shimmer(2.5, 880), T['hit7'], 0.7); add(clang(350, 2.0, 0.8), T['hit7'], 0.5, 0.3); add(rumble(1.4, 1.0), T['hit7'] + 0.05, 0.8, 0.3)
add(shimmer(3.0, 587), T['end'] + 0.1, 0.6); add(shimmer(3.0, 880), T['end'] + 1.4, 0.4)

mix = np.stack([L, R], 1)
mix /= max(1e-6, np.abs(mix).max()) / 0.89
fade = int(0.8 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('sfx', out, f'{secs} s')
