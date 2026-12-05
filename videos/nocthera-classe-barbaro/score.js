// The score: a felt piano at 100 bpm (a beat = 0.6 s), a driving left-hand ostinato in eighths under a sparse melody.
// 0-8.4 s D minor, low and waiting; 8.4-15.6 the fight (Dm Bb C A, louder each skill); 15.6-19.2 the fall (Gm, A held);
// 19.2-24 the Ira in D major (D G A D); 24-30 the mark, D major with bells. The percussion and the hits are tools/sfx.py.
const BPM = 100, BEAT = 60 / BPM;
const r = (() => { let a = 4242; return () => { a = (a * 1103515245 + 12345) >>> 0; return (a >>> 8) / 16777216; }; })();
// chord per beat range: [fromBeat, toBeat, [bass, fifth, octave, third], velocity, density (eighths 1 / quarters 2)]
const SECTIONS = [
  [0, 5, [38, 45, 50, 53], 0.13, 2], [5, 11, [38, 45, 50, 53], 0.16, 1], [11, 14, [34, 41, 46, 50], 0.18, 1],
  [14, 18, [38, 45, 50, 53], 0.2, 1], [18, 22, [34, 41, 46, 50], 0.21, 1], [22, 24, [36, 43, 48, 52], 0.22, 1], [24, 26, [33, 40, 45, 49], 0.23, 1],
  [26, 29, [31, 38, 43, 46], 0.15, 2], [29, 32, [33, 40, 45, 49], 0.17, 1],
  [32, 34, [38, 45, 50, 54], 0.24, 1], [34, 36, [31, 38, 43, 47], 0.24, 1], [36, 38, [33, 40, 45, 49], 0.25, 1], [38, 40, [38, 45, 50, 54], 0.25, 1],
  [40, 50, [38, 45, 50, 54], 0.14, 2],
];
const notes = [];
for (const [b0, b1, ch, vel, dens] of SECTIONS) {
  const step = dens === 1 ? 0.5 : 1, pattern = [0, 1, 2, 1, 3, 1, 2, 1];
  for (let b = b0, k = 0; b < b1; b += step, k++) {
    const t = 0.05 + b * BEAT + (r() - 0.5) * 0.008;
    notes.push({ t, midi: ch[pattern[k % 8]], vel: vel * (k % 2 === 0 ? 1 : 0.72) * (0.92 + r() * 0.12), pan: -0.25 + pattern[k % 8] * 0.1 });
  }
  if (b0 >= 14 && b0 < 26) notes.push({ t: 0.05 + b0 * BEAT, midi: ch[0] - 12 > 21 ? ch[0] - 12 : ch[0], vel: 0.32, pan: 0 });   // a low accent on each change
}
// the melody (right hand), sparse: [beat, midi, vel]
const MEL = [
  [1, 62, 0.16], [3, 65, 0.15], [5.5, 69, 0.2], [7, 70, 0.18], [8, 69, 0.18], [9.5, 65, 0.17],
  [11, 62, 0.2], [12, 65, 0.19], [13, 70, 0.21],
  [14, 74, 0.24], [15, 72, 0.2], [16, 70, 0.21], [16.5, 69, 0.2], [18, 70, 0.24], [19, 74, 0.22], [20, 77, 0.24], [21, 74, 0.2],
  [22, 72, 0.25], [23, 76, 0.24], [24, 73, 0.25], [25, 76, 0.26],
  [26.5, 70, 0.16], [28, 67, 0.15], [29.5, 69, 0.17], [30.5, 73, 0.19],
  [32, 74, 0.27], [33, 78, 0.27], [34, 79, 0.28], [35, 78, 0.26], [36, 76, 0.28], [36.5, 78, 0.27], [37, 81, 0.29], [38, 78, 0.27], [39, 81, 0.28],
  [40, 74, 0.2], [42, 78, 0.18], [44, 81, 0.2], [46, 78, 0.16], [47, 74, 0.18],
];
for (const [b, m, v] of MEL) notes.push({ t: 0.06 + b * BEAT + (r() - 0.5) * 0.01, midi: m, vel: v, pan: 0.18 });
// low hits on the darkest cuts
for (const t of [0.05, 6.6, 11.62, 15.6]) notes.push({ t, midi: 26, vel: 0.45, pan: 0 }, { t, midi: 38, vel: 0.26, pan: 0 });
notes.push({ t: 19.2, midi: 26, vel: 0.4, pan: 0 }, { t: 24.0, midi: 26, vel: 0.42, pan: 0 }, { t: 24.0, midi: 50, vel: 0.2, pan: 0 });
export const SCORE = {
  bpm: BPM, gain: 0.6, wet: 0.34, reverbDuration: 2.6, seed: 31, fadeIn: 0.02, fadeOut: 1.8,
  notes,
  flourishes: [
    { t: 3.15, notes: [62, 65, 69, 74], step: 0.07, vel: 0.12 },
    { t: 9.16, notes: [69, 72, 74, 77, 81], step: 0.035, vel: 0.13 },
    { t: 11.62, notes: [50, 57, 62, 65, 69], step: 0.03, vel: 0.15 },
    { t: 18.25, notes: [62, 66, 69, 74], step: 0.06, vel: 0.13 },
    { t: 20.3, notes: [62, 66, 69, 74, 78, 81, 86], step: 0.05, vel: 0.15 },
    { t: 24.6, notes: [74, 78, 81, 86], step: 0.08, vel: 0.12 },
  ],
  bells: [{ t: 0.35, midi: 62, vel: 0.08, dur: 2.5 }, { t: 18.3, midi: 74, vel: 0.08 }, { t: 20.2, midi: 74, vel: 0.1 }, { t: 21.32, midi: 81, vel: 0.1 }, { t: 24.0, midi: 69, vel: 0.09, dur: 3 }, { t: 25.6, midi: 78, vel: 0.09, dur: 3.5 }],
};
