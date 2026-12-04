// The score: a felt piano in D minor at 80 bpm (a bar = 3 s, 14 bars = 42 s), cuts on the bars (9, 18, 27, 33 s).
// Shot 1 calm and open, shot 2 low and dark, shot 3 lifts, shot 4 climbs on A, shot 5 resolves to D major with bells.
const BPM = 80, BEAT = 60 / BPM;
// [bass, t1, t2, t3] per bar; the left hand plays it broken (beats 0, .5, 1, 1.5, 2.5, 3.5 on tones 0 1 2 3 2 1)
const CHORDS = [
  [38, 50, 53, 57], [34, 50, 53, 58], [31, 50, 55, 58],                 // 1-3  Dm  Bb  Gm      (Yggdrasil)
  [26, 45, 50, 53], [22, 46, 50, 53], [21, 45, 49, 52],                 // 4-6  Dm  Bb  A       (o Caos, an octave down)
  [34, 50, 53, 58], [29, 48, 53, 57], [36, 48, 52, 55],                 // 7-9  Bb  F   C       (os heróis)
  [31, 50, 55, 58], [33, 49, 52, 57],                                   // 10-11 Gm A           (o confronto)
  [38, 50, 54, 57], [31, 50, 55, 59], [38, 50, 54, 57],                 // 12-14 D  G   D       (a marca)
];
const MELODY = [
  [[0, 62], [1.5, 65], [3, 69]], [[0, 70], [2, 69], [3, 65]], [[0, 67], [2, 62], [3, 65]],
  [[0, 62], [2, 60], [3, 57]], [[0, 58], [2, 62], [3, 65]], [[0, 64], [1, 61], [2, 57], [3, 61]],
  [[0, 65], [1, 69], [2, 70], [3, 72]], [[0, 72], [2, 69], [3, 65]], [[0, 67], [1, 64], [2, 67], [3, 72]],
  [[0, 74], [2, 70], [3, 67]], [[0, 69], [1, 73], [2, 76], [3, 73]],
  [[0, 74], [2, 78], [3, 76]], [[0, 74], [2, 71], [3, 67]], [[0, 66], [1, 69], [2, 74]],
];
const r = (() => { let a = 1234567; return () => { a = (a * 1103515245 + 12345) >>> 0; return (a >>> 8) / 16777216; }; })();
const notes = [];
CHORDS.forEach((ch, b) => {
  const t0 = 0.1 + b * 4 * BEAT, dark = b >= 3 && b <= 5, last = b === 13;
  const pattern = dark ? [[0, 0, 0.34], [1, 2, 0.16], [2, 3, 0.15], [2.5, 0, 0.26], [3, 2, 0.14]] : last ? [[0, 0, 0.3], [0.5, 1, 0.16], [1, 2, 0.16], [1.5, 3, 0.16]]
    : [[0, 0, 0.3], [0.5, 1, 0.16], [1, 2, 0.17], [1.5, 3, 0.17], [2.5, 2, 0.15], [3.5, 1, 0.15]];
  for (const [beat, tone, vel] of pattern) notes.push({ t: t0 + beat * BEAT * (1 + (r() - 0.5) * 0.035), midi: ch[tone], vel: vel * (0.9 + r() * 0.2), pan: -0.2 + tone * 0.1 });
  if (b >= 6) notes.push({ t: t0, midi: ch[0] + 12, vel: 0.12, pan: -0.1 });   // a fuller left hand once the heroes rise
  for (const [beat, m] of MELODY[b]) notes.push({ t: t0 + beat * BEAT + 0.015 + (r() - 0.5) * 0.02, midi: m, vel: (b >= 9 ? 0.27 : 0.23) * (0.85 + r() * 0.25), pan: 0.15 });
});
// low hits on the darkest cuts, and a held low D under the logo
notes.push({ t: 9.0, midi: 26, vel: 0.5, pan: 0 }, { t: 9.0, midi: 38, vel: 0.3 }, { t: 27.0, midi: 26, vel: 0.48 }, { t: 27.0, midi: 33, vel: 0.3 }, { t: 33.0, midi: 26, vel: 0.42 });
export const SCORE = {
  bpm: BPM, gain: 0.62, wet: 0.38, reverbDuration: 3.2, seed: 19, fadeIn: 0.05, fadeOut: 2.2,
  notes,
  flourishes: [
    { t: 1.3, notes: [62, 65, 69, 74, 77], step: 0.09, vel: 0.12 },                   // Yggdrasil rises
    { t: 18.5, notes: [58, 62, 65, 70], step: 0.08, vel: 0.11 },                      // the first hero
    { t: 29.0, notes: [57, 61, 64, 69, 73], step: 0.06, vel: 0.13 },                  // the clash
    { t: 34.0, notes: [62, 66, 69, 74, 78, 81], step: 0.085, vel: 0.14 },             // the dragon mark
  ],
  bells: [{ t: 9.15, midi: 50, vel: 0.08, dur: 3 }, { t: 34.0, midi: 74, vel: 0.1 }, { t: 35.6, midi: 69, vel: 0.08 }, { t: 37.1, midi: 78, vel: 0.09, dur: 3.5 }],
};
