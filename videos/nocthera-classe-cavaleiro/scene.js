// Realms of Nocthera — série de vocações + contagem regressiva: O CAVALEIRO. Papercraft pop-up, 30 s, 1080x1920 @ 30 fps.
//
// PAPER SPEC
// BRIEF    a vertical Reel for the launch countdown (19.12.2026, "faltam 15 dias"), first of the class series: the
//          Knight, his real skills from the game (src/rules/classes.ts): Golpe do Guardião (basic), Postura do Guardião
//          (special: overshield), Muralha de Ferro (passive I: +10 % defence), Último Bastião (passive II: below 30 % HP he
//          holds), Juramento do Guardião (ultimate: retaliation 30 %). Fights, cuts on the beat, beautiful light that lights
//          the scene. The Knight's look from the game art (vocacao-cavaleiro.webp): silver plate with gold trim, a navy cape
//          and tabard, a white scarf, a gold-crested closed helm. His foe: the Void Knight (monsters.ts: weak to sagrado).
// SUBJECT  a duel on a printed rune ring before the Chaos Zone gate, at night; the countdown plaque stands behind it.
// STOCK    cardstock, quiet fibre.
// PALETTE  ground slate-lilac #9f97a8 / #857c92, road #d2c8bb; lead: steel #c3c8d2 and navy #2f3d7a with gold #e3a83c /
//          #f4cf73; foe violet #4a3a6a / #2e2440 with blood #c9413a; ink #2a1d26; shadows navy-violet.
// LIGHT    moods 'noite' (low cool moon, dark, so the practicals sing), 'sangue' (the Knight below 30 %), 'juramento'
//          (gold flood). Practical lights that move: braziers lit one by one, the sword's gold light following the blade
//          tip, the Void Knight's violet light, impact flashes, the oath's sun.
// LENS     9:16, the 16:9 lens upright; pitch 22-36, per-shot focus on the subject, max blur 16 px.
// FORMAT   1080x1920, 30 fps, 30 s (100 bpm, a beat = 0.6 s; cuts on beats: 3.0 6.6 8.4 10.8 13.2 15.6 19.2 24.0).
//          Safe area: titles between 15 % and 66 % of the height.
// MOTION   cue-driven rises (H.fold); the Knight is a split-pin puppet: a sword arm on a brad at the shoulder, the sword
//          on the hand, the shield on the other hand; the whole figure leans about its feet and lunges along the ground;
//          a knock-down is his hinge folding back. Effects are paper: a fan of gold sectors behind the blade (the
//          slash), a honeycomb lattice that flips up (the overshield), stone slabs rising in a wave (the wall), a laurel
//          standard and a sunburst that rise behind him, a gold strip lowered from above (the oath's strike).
// LIFE     embers at the braziers, golden motes, violet motes at the gate, crimson leaves, bats, bursts (gold, void, dust).
// TYPES    half crosses (figures), cards with holes (lattice, arches, gate), layered flats (castle, moon), prism towers.
// SOUND    flaps + felt-piano score at 100 bpm + synthesized hits (tools/sfx.py) + ElevenLabs voices.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { checkContinuity, smootherstep } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness, MOODS } from './harness.js';
import { SCORE } from './score.js';
import { createTitles, preloadFonts } from './titles.js';

const DAY = Number(new URLSearchParams(location.search).get('dia') || 15);
const DUR = 30;
// the timeline (s): every cut, rise, swing and hit
const T = {
  plaque: 0.3, gateFire: 0.5, knight: 3.12, braz: 3.4, vk: 6.68, cult: 7.0, rats: 7.3,
  golpe: 8.55, lunge: 8.62, wind: 8.82, strike: 9.08, hit1: 9.24, back: 9.75,
  postura: 10.95, raise: 10.98, lattice: 11.15, cast: 11.1, boltHit: 11.62, lower: 12.55,
  muralha: 13.35, lift: 13.55, slam: 14.08, knock: 14.3,
  vslash: 15.8, down: 16.08, bastiao: 16.3, laurel: 18.05, upAgain: 18.25,
  swordUp: 19.35, juramento: 19.6, sun: 19.95, flood: 20.15, beam: 21.05, beamHit: 21.32, vkFall: 21.42,
  end: 24.0,
};
const CUTS = [3.0, 6.6, 8.4, 10.8, 13.2, 15.6, 19.2, 24.0];

// ---- palette ------------------------------------------------------------------------------------------------------
const C = {
  ground: '#9f97a8', groundDark: '#857c92', moss: '#7f8270', road: '#d2c8bb', roadDark: '#a39587',
  gold: '#e3a83c', goldL: '#f4cf73', goldD: '#b06c22', navy: '#2f3d7a', navyD: '#1e2852', navyL: '#4a5ca6',
  steel: '#c3c8d2', steelD: '#8a92a2', steelL: '#e2e6ec', violet: '#4a3a6a', violetD: '#2e2440', lilac: '#a898d8',
  crimson: '#b0302c', crimsonD: '#7a1f24', blood: '#c9413a', cream: '#efe2c4', ink: '#2a1d26',
  stone: '#968ca0', stoneD: '#6a6076', leaf: '#5f7046',
};
const sh = P2.shade, D = P2.draw2;

// ---- moods ----------------------------------------------------------------------------------------------------------
const moods = {
  ...MOODS,
  noite: { key: '#cfc8f2', ki: 1.7, dir: [-0.78, 0.6, 0.5], fill: '#7a72b0', fi: 0.62, sky: '#6a5f96', skyG: '#1e1a2c', si: 0.55, leak: '#2a2060', wrap: 0.42, glow: 1.6, lamp: 7,
    post: { exposure: 0.98, tint: [1.0, 0.99, 1.02], saturation: 1.02, haze: '#1e1838', hazeStart: 24, hazeEnd: 80, hazeAmount: 0.62, vignette: 0.24, vignetteColor: '#0c0818', shadowTint: '#18123e', shadowLift: 0.035 } },
  sangue: { key: '#ff9a88', ki: 1.9, dir: [-0.8, 0.55, 0.45], fill: '#6a3a6a', fi: 0.62, sky: '#7c4a60', skyG: '#2a1020', si: 0.6, leak: '#561032', wrap: 0.42, glow: 1.7, lamp: 6,
    post: { exposure: 0.95, tint: [1.06, 0.96, 0.98], saturation: 1.0, haze: '#3a0c22', hazeStart: 22, hazeEnd: 76, hazeAmount: 0.72, vignette: 0.34, vignetteColor: '#1a0610', shadowTint: '#2a0a24', shadowLift: 0.035 } },
  juramento: { key: '#ffd8a0', ki: 3.0, dir: [-0.8, 0.58, 0.5], fill: '#b49ad0', fi: 1.0, sky: '#ffe2b8', skyG: '#6a4a50', si: 0.8, leak: '#7a5a3a', wrap: 0.38, glow: 1.2, lamp: 8,
    post: { exposure: 1.0, tint: [1.03, 1.0, 0.97], saturation: 1.04, haze: '#b88a70', hazeStart: 30, hazeEnd: 95, hazeAmount: 0.34, vignette: 0.14, vignetteColor: '#2a1420', shadowTint: '#3a2034', shadowLift: 0.03 } },
};

const H = createHarness({
  ground: C.ground, bounds: { x0: -46, x1: 46, z0: -72, z1: 34 }, autoOpen: false, roam: true, crossTurn: 40, moods, mood: 'noite', aspect: '9:16',
  view: { pitch: 32, dist: 30, target: [0, 3, -2] }, lens: { maxBlur: 16 }, light: { leak: '#2a2060' },
});
const THREE = H.THREE;
await preloadFonts();
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
const G = { arena: [], gate: [], far: [], fill: [], braz: [], minions: [], rocks: [] };
const put = (key, h) => { G[key].push(h); return h; };

// ---- places ---------------------------------------------------------------------------------------------------------
const KX = -2.9, KZ = 1.2, VX = 3.1, VZ = -0.4;               // the Knight and the Void Knight
const DIRX = (VX - KX) / Math.hypot(VX - KX, VZ - KZ), DIRZ = (VZ - KZ) / Math.hypot(VX - KX, VZ - KZ);
const PLAQ = [0.6, -9.5], GATE = [0, -19], CASTLE = [-2, -32];
const ROAD = P2.pathLine([[3, 36], [1.5, 24], [-1, 13], [0.2, 4], [0.8, -4], [0, -12], [0, -20]]);
const keepOut = [];
const mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => ROAD.dist(x, z) > 2.6 + m && keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
mark(0, 0.4, 7.5); mark(PLAQ[0], PLAQ[1], 4.2);

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  washes([C.groundDark, C.moss, '#9a90a8', '#b2a8b4', C.moss]);
  const blob = (cx, cz, rx, rz, n = 36, j = 0.12) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, w = 1 + j * Math.sin(a * 3 + cx) + j * 0.7 * Math.sin(a * 7 + cz); return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; });
  // cracked crimson earth before the gate
  torn(blob(GATE[0], GATE[1] - 2, 26, 14), P2.rgba('#6e4a62', 0.7));
  torn(blob(GATE[0], GATE[1] - 3, 17, 9), P2.rgba('#5a2c44', 0.75));
  for (let k = 0; k < 120; k++) {
    let x = GATE[0] + (rnd() - 0.5) * 46, z = GATE[1] - 3 + (rnd() - 0.5) * 22;
    if (Math.hypot(x - GATE[0], (z - GATE[1] + 3) * 1.6) > 24) continue;
    g.strokeStyle = P2.rgba(rnd() < 0.3 ? '#d0503e' : '#2a0e1c', 0.55); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z));
    for (let s = 0; s < 4; s++) { x += (rnd() - 0.5) * 2.2; z += (rnd() - 0.5) * 1.6; g.lineTo(X(x), Z(z)); }
    g.stroke();
  }
  // the duel ring: a torn pale disc, two gold rings with cut runes, a crimson inner ring
  torn(blob(0, 0.4, 8.6, 6.8, 40, 0.05), P2.rgba('#b4aab8', 0.6));
  for (const [r, w, col] of [[7.2, 0.34, C.goldD], [7.2, 0.15, C.goldL], [5.7, 0.2, C.goldD], [3.0, 0.16, C.crimson]]) {
    g.strokeStyle = col; g.lineWidth = w * ppu; g.beginPath(); g.ellipse(X(0), Z(0.4), r * ppu, r * 0.8 * ppu, 0, 0, 6.283); g.stroke();
  }
  for (let k = 0; k < 30; k++) {
    const a = k / 30 * 6.283, cx = Math.cos(a) * 6.45, cz = 0.4 + Math.sin(a) * 6.45 * 0.8;
    g.save(); g.translate(X(cx), Z(cz)); g.rotate(a + Math.PI / 2); g.strokeStyle = C.goldD; g.lineWidth = 0.13 * ppu; g.beginPath();
    const s = 0.34 * ppu; g.moveTo(-s, s); g.lineTo(0, -s); g.lineTo(s * (k % 2 ? 1 : 0.2), s); if (k % 3) { g.moveTo(-s * 0.6, 0); g.lineTo(s * 0.6, 0); } g.stroke(); g.restore();
  }
  // the old road: a torn pale band, cobbles in rows
  torn(bandOf(ROAD.pts, 2.3), '#bfb3a8');
  torn(bandOf(ROAD.pts, 1.85), C.road);
  for (let i = 0; i < ROAD.pts.length - 1; i++) {
    const [x0, z0] = ROAD.pts[i], [x1, z1] = ROAD.pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / L, tz = (z1 - z0) / L;
    for (let s = 0; s < L; s += 0.75) for (let c = -1.4; c <= 1.41; c += 0.7) {
      const x = x0 + tx * s - tz * (c + (rnd() - 0.5) * 0.2), z = z0 + tz * s + tx * (c + (rnd() - 0.5) * 0.2);
      if (rnd() < 0.18) continue;
      g.fillStyle = rnd() < 0.5 ? P2.rgba(C.roadDark, 0.55) : P2.rgba('#ece2d6', 0.6);
      g.beginPath(); g.ellipse(X(x), Z(z), 0.3 * ppu, 0.22 * ppu, Math.atan2(tz, tx), 0, 6.283); g.fill();
    }
  }
  line(ROAD.pts, 0.12, P2.rgba(sh(C.road, -0.35), 0.35));
  drifts((x, y) => {
    if (rnd() < 0.78) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#5f6a4a' : '#7d7a5a', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 5); g.stroke(); }
    else { g.fillStyle = rnd() < 0.55 ? '#b9a6e0' : '#e8b85a'; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2, y + Math.sin(t) * 2, 1.5, 0, 7); g.fill(); } }
  });
});

// ---- print helpers ----------------------------------------------------------------------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
const stonePrint = (col, { moss = true } = {}) => (P) => {
  P.gradient(sh(col, 0.12), sh(col, -0.14), 0.4);
  P.marks('brick', { color: sh(col, -0.45), alpha: 0.55, size: 0.12 });
  P.marks('dot', { color: sh(col, 0.4), alpha: 0.35, size: 0.03, density: 0.4 });
  if (moss) P.layer((g) => { const { box } = P; g.fillStyle = C.leaf; for (let k = 0; k < 7; k++) { const x = box.x0 + box.w * (k + 0.5) / 7; g.beginPath(); g.ellipse(x, box.y0 + box.h * (0.04 + 0.06 * Math.sin(k * 2.3)), box.w * 0.09, box.h * 0.07, 0, 0, 6.283); g.fill(); } }, C.leaf);
  P.innerShade(sh(col, -0.6), { alpha: 0.4, blurPx: 8 });
};
const sharpOpts = (res = 1.3) => ({ paper: H.paper, thickness: 0.08, edgeWidth: 0.08, pxPerUnit: 40 * res, effects: 1, seed: Math.floor(rnd() * 1e6) });
const glowOn = (node, v) => node.traverse((o) => o.userData.setGlow?.(v));

// ---- props -----------------------------------------------------------------------------------------------------------
function crimsonTree(h = 8) {
  const r = P2.rng(Math.floor(rnd() * 1e6)), w = h * 0.8, lobes = Array.from({ length: 6 }, (_, i) => [(i / 5 - 0.5) * w * 0.7, h * (0.62 + 0.14 * Math.sin(i * 2.1)), w * (0.2 + r() * 0.06)]);
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#3e2a2e'); D.poly(g, [[-h * 0.1, 0], [-h * 0.05, h * 0.3], [-h * 0.12, h * 0.6], [h * 0.02, h * 0.62], [h * 0.06, h * 0.3], [h * 0.11, 0]]);
    g.fillStyle = ink('#94282c'); for (const [x, y, rr] of lobes) D.ell(g, x, y, rr, rr * 0.8);
    g.fillStyle = ink('#c8463a'); for (const [x, y, rr] of lobes) for (let k = 0; k < 4; k++) P2.fillLeaf(g, x + Math.cos(k * 1.7) * rr * 0.45, y + Math.sin(k * 1.7) * rr * 0.4, rr * 0.55, k * 1.6 + x);
    g.fillStyle = ink('#f0866a'); for (const [x, y, rr] of lobes) { P2.fillLeaf(g, x - rr * 0.2, y + rr * 0.25, rr * 0.4, 0.6); P2.fillLeaf(g, x + rr * 0.3, y - rr * 0.1, rr * 0.32, 2.2); }
    g.fillStyle = ink(C.goldL, 'print'); for (const [x, y, rr] of lobes) D.ell(g, x + rr * 0.1, y + rr * 0.05, rr * 0.08, rr * 0.08);
  }, { w: w * 1.3, h: h * 1.05, res: 40, name: 'crimson tree' });
}
function deadTree(h = 7) {
  const seed = Math.floor(rnd() * 1e6);
  return P2.drawnPiece((g, ink) => {
    const r = P2.rng(seed);
    g.fillStyle = ink('#3a2a34');
    const limb = (x, y, a, L, wd, d) => { const x1 = x + Math.sin(a) * L, y1 = y + Math.cos(a) * L; D.poly(g, [[x - wd, y], [x + wd, y], [x1 + wd * 0.5, y1], [x1 - wd * 0.5, y1]]); D.ell(g, x1, y1, wd * 0.5, wd * 0.5); if (d > 0) { limb(x1, y1, a - 0.5 - r() * 0.3, L * 0.68, wd * 0.6, d - 1); limb(x1, y1, a + 0.45 + r() * 0.3, L * 0.62, wd * 0.6, d - 1); } };
    limb(0, 0, 0, h * 0.38, h * 0.07, 3);
    g.fillStyle = ink(C.crimson); for (let k = 0; k < 6; k++) P2.fillLeaf(g, (r() - 0.5) * h * 0.7, h * (0.55 + r() * 0.35), h * 0.08, r() * 6);
  }, { w: h * 1.2, h: h * 1.1, res: 40, name: 'dead tree' });
}
const bush = (col, w = between(4, 6)) => layeredCard([
  { pts: P2.roughen(mound(w, w * 0.45, 6, 0.22), rnd), paint: (P) => { P.gradient(sh(col, 0.05), sh(col, -0.2), 0.5); P.marks('leaf', { color: sh(col, -0.35), alpha: 0.55, size: 0.16 }); P.innerShade(sh(col, -0.6), { alpha: 0.35, blurPx: 8 }); } },
  { pts: P2.roughen(mound(w * 0.72, w * 0.3, 5, 0.16), rnd), paint: (P) => { P.gradient(sh(col, 0.32), sh(col, 0.05), 0.5); P.marks('leaf', { color: sh(col, -0.15), alpha: 0.6, size: 0.18 }); P.marks('dot', { color: C.goldL, alpha: 0.9, size: 0.06, density: 0.25 }); P.innerShade(sh(col, -0.5), { alpha: 0.3, blurPx: 8 }); }, z: 0.4 },
], { paper: H.paper, thickness: 0.08, edgeWidth: 0.08, pxPerUnit: 30, effects: 1, seed: Math.floor(rnd() * 1e5) });
const K = {
  arch: () => { const w = between(4.2, 5.2), h = w * 1.25; const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.86], [w * 0.36, h], [-w * 0.3, h * 0.97], [-w / 2, h * 0.8]];
    const hole = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; hole.push([Math.cos(a) * w * 0.27, h * 0.48 + Math.sin(a) * w * 0.27]); } hole.push([-w * 0.27, 0.35], [w * 0.27, 0.35]);
    return [pts, stonePrint(C.stone), [hole.reverse()]]; },
  pillar: () => { const h = between(2.8, 4.8), w = 1.3; return [[[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.85], [w * 0.1, h], [-w * 0.2, h * 0.9], [-w / 2, h * 0.95]], (P) => { stonePrint(C.stone, { moss: false })(P); P.marks('stripe', { color: sh(C.stone, -0.3), alpha: 0.4, size: 0.18 }); }]; },
  banner: () => P2.drawnPiece((g, ink) => {   // the Knight's order: navy with a gold star
    g.fillStyle = ink('#4a3a32'); D.rect(g, -0.08, 0, 0.16, 5.4, 0.05); g.fillStyle = ink(C.gold); D.ell(g, 0, 5.45, 0.2, 0.2);
    g.fillStyle = ink(C.navy); D.poly(g, [[-0.06, 5.1], [1.6, 5.1], [1.6, 2.4], [0.77, 2.85], [-0.06, 2.4]]);
    g.fillStyle = ink(C.goldD); D.rect(g, -0.06, 4.9, 1.66, 0.12);
    g.fillStyle = ink(C.goldL, 'print'); D.poly(g, [[0.77, 4.5], [0.9, 3.95], [1.3, 3.9], [0.95, 3.65], [1.05, 3.2], [0.77, 3.5], [0.5, 3.2], [0.6, 3.65], [0.25, 3.9], [0.65, 3.95]]);
  }, { w: 1.9, h: 5.7, name: 'banner' }),
  runestone: () => { const h = between(2.4, 3.2), w = h * 0.55; const pts = P2.roughen([[-w / 2, 0], [w / 2, 0], [w * 0.46, h * 0.8], [0, h], [-w * 0.46, h * 0.8]], rnd);
    const rune = (g) => { g.lineWidth = w * 0.07; g.beginPath(); g.moveTo(-w * 0.15, h * 0.3); g.lineTo(0, h * 0.65); g.lineTo(w * 0.15, h * 0.3); g.moveTo(-w * 0.18, h * 0.47); g.lineTo(w * 0.18, h * 0.47); g.stroke(); };
    return [pts, (P) => { stonePrint(C.stoneD, { moss: true })(P); P.glow((g) => { g.strokeStyle = '#fff'; rune(g); }); P.draw((g) => { g.strokeStyle = C.goldL; rune(g); }); }]; },
  crystals: (col = C.lilac) => P2.drawnPiece((g, ink) => {
    for (const [x, hh, a, c] of [[-0.6, 1.6, -0.3, sh(col, -0.2)], [0.5, 1.9, 0.25, sh(col, -0.1)], [0, 2.6, 0, col], [-0.2, 1.2, -0.6, sh(col, 0.15)], [0.8, 1.1, 0.6, sh(col, 0.1)]]) {
      g.fillStyle = ink(c); g.save(); g.translate(x, 0); g.rotate(-a); D.poly(g, [[-0.28, 0], [0.28, 0], [0.3, hh * 0.78], [0, hh], [-0.3, hh * 0.78]]); g.fillStyle = ink(sh(c, 0.35), 'print'); D.poly(g, [[0, 0.1], [0.24, 0.1], [0.26, hh * 0.76], [0, hh * 0.96]]); g.restore();
    }
  }, { w: 3.4, h: 3.0, name: 'crystals' }),
  rock: () => { const w = between(3, 4.4); return [P2.roughen(mound(w, w * 0.6, 4, 0.12), rnd), (P) => { P.gradient(sh(C.stone, 0.15), sh(C.stone, -0.15), 0.4); P.layer((g) => { const { box } = P; g.fillStyle = sh(C.stone, -0.22); g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0); g.lineTo(box.x1, box.y0); g.lineTo(box.x1, box.y1); g.lineTo(box.x0 + box.w * 0.45, box.y1); g.closePath(); g.fill(); }, sh(C.stone, -0.22)); P.marks('dot', { color: C.leaf, alpha: 0.6, size: 0.05, density: 0.3 }); P.innerShade(sh(C.stone, -0.6), { alpha: 0.35, blurPx: 8 }); }]; },
  grave: () => { const h = between(1.8, 2.5), w = h * 0.6; return [[[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.7], ...Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI * (i + 1) / 10) * w / 2, h * 0.7 + Math.sin(Math.PI * (i + 1) / 10) * w * 0.5]), [-w / 2, h * 0.7]],
    (P) => { stonePrint('#7f7486', { moss: true })(P); P.draw((g) => { g.fillStyle = sh('#7f7486', -0.4); g.fillRect(-w * 0.06, h * 0.35, w * 0.12, h * 0.4); g.fillRect(-w * 0.22, h * 0.58, w * 0.44, w * 0.1); }); }]; },
  spikes: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#2e2430'); D.rect(g, -2.4, 0.5, 4.8, 0.22); D.rect(g, -2.4, 1.4, 4.8, 0.18); for (let k = 0; k < 7; k++) { const x = -2.2 + k * 0.73; D.rect(g, x - 0.09, 0, 0.18, 2.1); D.poly(g, [[x - 0.2, 2.05], [x + 0.2, 2.05], [x, 2.6]]); } g.fillStyle = ink(C.crimson, 'print'); for (let k = 0; k < 7; k++) D.ell(g, -2.2 + k * 0.73, 1.49, 0.08, 0.08); }, { w: 5.2, h: 2.7, name: 'spikes' }),
  brazier: (fire = '#ffb44a') => { const draw = (g, ink) => { g.fillStyle = ink('#3a2e2a'); D.poly(g, [[-0.5, 0], [0.5, 0], [0.12, 1.6], [-0.12, 1.6]]); D.poly(g, [[-0.7, 1.55], [0.7, 1.55], [0.55, 2.0], [-0.55, 2.0]]); g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.6, 1.72, 1.2, 0.08); g.fillStyle = ink(fire); P2.fillLeaf(g, 0, 2.45, 1.05, Math.PI / 2); g.fillStyle = ink('#fff0b0'); P2.fillLeaf(g, 0.05, 2.28, 0.58, Math.PI / 2); };
    const [pts] = P2.drawnPiece(draw, { w: 1.6, h: 3.1, name: 'brazier' });
    return [pts, (P) => { P.parts((g, ink) => draw(g, ink)); P.glow((g) => { g.fillStyle = '#fff'; P2.fillLeaf(g, 0, 2.45, 1.05, Math.PI / 2); }); }]; },
  rat: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6f7462'); D.ell(g, 0, 0.45, 0.7, 0.4); D.ell(g, 0.65, 0.55, 0.35, 0.28); D.poly(g, [[0.85, 0.45], [1.25, 0.42], [0.9, 0.62]]); g.fillStyle = ink('#9a8a86'); D.ell(g, 0.55, 0.85, 0.12, 0.15); g.fillStyle = ink('#4a4e40'); D.poly(g, [[-0.6, 0.35], [-1.5, 0.1], [-1.55, 0.2], [-0.6, 0.5]]); D.rect(g, -0.4, 0, 0.14, 0.2); D.rect(g, 0.3, 0, 0.14, 0.2); g.fillStyle = ink('#ff4a3a', 'print'); D.ell(g, 0.78, 0.62, 0.06, 0.06); g.fillStyle = ink('#9fb06a', 'print'); D.ell(g, -0.1, 0.55, 0.12, 0.1); D.ell(g, 0.2, 0.35, 0.1, 0.08); }, { w: 3.0, h: 1.1, name: 'rat' }),
};

// ---- figures: a frontal card with a profile card slotted behind (a half cross) -------------------------------------
function figure(o) {
  const s = o.h / 5, sk = o.skin, sideTone = (c) => sh(c, -0.08);
  const front = (g, ink) => {
    g.save(); g.scale(s * (o.wide || 1), s);
    if (o.cape) { g.fillStyle = ink(o.cape); D.poly(g, [[-0.95, 3.2], [0.95, 3.2], [1.3, 0.55], [0.4, 0.75], [-0.4, 0.6], [-1.3, 0.75]]); }
    if (o.robe) { g.fillStyle = ink(o.robe); D.poly(g, [[-0.7, 3.2], [0.7, 3.2], [1.05, 0.1], [-1.05, 0.1]]); g.fillStyle = ink(sh(o.robe, -0.25)); D.rect(g, -1.05, 0, 2.1, 0.32, 0.08); }
    else {
      g.fillStyle = ink(o.legs); D.rect(g, -0.48, 0.3, 0.38, 1.45, 0.08); D.rect(g, 0.1, 0.3, 0.38, 1.45, 0.08);
      g.fillStyle = ink(o.boots); D.rect(g, -0.55, 0, 0.48, 0.5, 0.1); D.rect(g, 0.07, 0, 0.48, 0.5, 0.1);
    }
    g.fillStyle = ink(o.body); D.rect(g, -0.66, 1.5, 1.32, 1.85, 0.26);
    if (o.trim) { g.fillStyle = ink(o.trim); o.trimShape ? o.trimShape(g) : D.poly(g, [[-0.3, 3.3], [0.3, 3.3], [0.22, 1.6], [-0.22, 1.6]]); }
    g.fillStyle = ink(o.belt || '#3a2e2a'); D.rect(g, -0.68, 1.72, 1.36, 0.22, 0.05);
    if (o.buckle) { g.fillStyle = ink(o.buckle, 'print'); D.rect(g, -0.12, 1.73, 0.24, 0.2, 0.04); }
    g.fillStyle = ink(o.arms || o.body); D.rect(g, -1.0, 1.75, 0.36, 1.5, 0.15); if (!o.armR) D.rect(g, 0.64, 1.75, 0.36, 1.5, 0.15);
    if (o.pauldron) { g.fillStyle = ink(o.pauldron); D.ell(g, -0.78, 3.2, 0.36, 0.26); if (!o.armR) D.ell(g, 0.78, 3.2, 0.36, 0.26); }
    g.fillStyle = ink(o.hands || sk); D.ell(g, -0.82, 1.68, 0.19, 0.19); if (!o.armR) D.ell(g, 0.82, 1.68, 0.19, 0.19);
    if (o.weapon) o.weapon(g, ink);
    g.fillStyle = ink(sk); D.ell(g, 0, 3.95, 0.6, 0.62);
    if (o.hood) { g.fillStyle = ink(o.hood); D.poly(g, [[-0.78, 3.3], [0.78, 3.3], [0.7, 4.3], [0.2, 4.85], [-0.2, 4.85], [-0.7, 4.3]]); g.fillStyle = ink('#1a1220'); D.ell(g, 0, 3.92, 0.45, 0.5); }
    if (o.helm) { g.fillStyle = ink(o.helm); o.helmShape(g); }
    if (o.hood) { g.fillStyle = ink(o.eyes || '#ff4a3a', 'print'); D.ell(g, -0.17, 3.95, 0.08, 0.05); D.ell(g, 0.17, 3.95, 0.08, 0.05); }
    if (o.extra) o.extra(g, ink);
    g.restore();
  };
  const side = (g, ink) => {   // profile: +x forward
    g.save(); g.scale(s * (o.wide || 1), s);
    if (o.cape) { g.fillStyle = ink(sideTone(o.cape)); D.poly(g, [[-0.15, 3.2], [-0.35, 3.25], [-0.95, 0.55], [-0.2, 0.7]]); }
    if (o.robe) { g.fillStyle = ink(sideTone(o.robe)); D.poly(g, [[-0.42, 3.2], [0.42, 3.2], [0.7, 0.1], [-0.75, 0.1]]); }
    else { g.fillStyle = ink(sideTone(o.legs)); D.rect(g, -0.2, 0.3, 0.4, 1.45, 0.08); g.fillStyle = ink(sideTone(o.boots)); D.rect(g, -0.22, 0, 0.62, 0.5, 0.1); }
    g.fillStyle = ink(sideTone(o.body)); D.rect(g, -0.42, 1.5, 0.84, 1.85, 0.24);
    g.fillStyle = ink(sideTone(o.arms || o.body)); D.rect(g, -0.15, 1.75, 0.34, 1.45, 0.15);
    g.fillStyle = ink(sideTone(sk)); D.ell(g, 0.04, 3.95, 0.52, 0.6); D.ell(g, 0.0, 1.68, 0.18, 0.18);
    if (o.hood) { g.fillStyle = ink(sideTone(o.hood)); D.poly(g, [[-0.6, 3.3], [0.45, 3.3], [0.5, 4.3], [0.0, 4.85], [-0.55, 4.4]]); }
    if (o.helm && o.helmSide) { g.fillStyle = ink(sideTone(o.helm)); o.helmSide(g); }
    g.restore();
  };
  const W = 3.4 * s * (o.wide || 1) + (o.weaponW || 0) * s, Hh = (o.tall || 5.3) * s;
  return { front: P2.drawnPiece(front, { w: W, h: Hh, res: 72, name: o.name }), side: P2.drawnPiece(side, { w: W, h: Hh, res: 60, name: o.name + ' side' }), s };
}
// The Knight, from the game's art: silver plate, gold trim, a navy cape and tabard, a white scarf, a gold-crested closed helm.
const KNIGHT = { name: 'cavaleiro', h: 5.4, skin: '#d8dce4', body: C.steel, arms: '#a3aab8', legs: C.steelD, boots: '#5e6576', cape: C.navy, pauldron: C.steelL, hands: '#9aa1b0', belt: '#3a2e2a', buckle: C.gold, trim: C.navy, armR: true, tall: 5.6,
  trimShape: (g) => D.poly(g, [[-0.42, 3.1], [0.42, 3.1], [0.5, 0.3], [0, 0.08], [-0.5, 0.3]]),
  helm: '#cdd2da', helmShape: (g) => D.poly(g, [[-0.62, 3.35], [0.62, 3.35], [0.66, 4.2], [0.4, 4.62], [0, 4.75], [-0.4, 4.62], [-0.66, 4.2]]),
  helmSide: (g) => D.poly(g, [[-0.55, 3.35], [0.55, 3.35], [0.62, 4.2], [0.1, 4.75], [-0.5, 4.5]]),
  extra: (g, ink) => {
    g.fillStyle = ink('#1c1828'); D.rect(g, -0.44, 3.88, 0.88, 0.15, 0.05); D.rect(g, -0.05, 3.45, 0.1, 0.44, 0.03);           // visor slit
    g.fillStyle = ink(C.gold); D.poly(g, [[-0.15, 4.6], [-0.6, 5.38], [-0.8, 5.3], [-0.42, 4.48]]); D.poly(g, [[0.15, 4.6], [0.6, 5.38], [0.8, 5.3], [0.42, 4.48]]); D.poly(g, [[-0.1, 4.68], [0.1, 4.68], [0, 5.18]]);
    g.fillStyle = ink('#efe6d8'); D.poly(g, [[-0.82, 3.38], [0.82, 3.38], [0.56, 2.95], [0, 3.12], [-0.56, 2.95]]); D.poly(g, [[-0.5, 3.0], [-0.95, 2.25], [-1.32, 1.45], [-0.8, 2.05], [-0.32, 2.9]]);   // the scarf
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.44, 2.22, 0.88, 0.08); D.rect(g, -0.04, 0.55, 0.08, 2.4); D.poly(g, [[0, 2.36], [0.2, 2.62], [0, 2.88], [-0.2, 2.62]]);
    g.fillStyle = ink(C.goldL, 'print'); D.ell(g, -0.78, 3.24, 0.3, 0.06); D.rect(g, -0.62, 4.15, 1.24, 0.06);
  } };
const VOIDK = { name: 'cavaleiro do vazio', h: 6.6, skin: '#2a2236', body: '#2e2440', arms: '#3a2e52', legs: '#241c34', boots: '#16121e', cape: '#4a1830', pauldron: '#4a3a6a', belt: '#16121e', buckle: C.blood, trim: '#5a4a8a', tall: 5.6,
  helm: '#3a2e52', helmShape: (g) => D.poly(g, [[-0.66, 3.4], [0.66, 3.4], [0.7, 4.3], [0.4, 4.7], [0.95, 5.2], [0.2, 4.75], [0, 5.0], [-0.2, 4.75], [-0.95, 5.2], [-0.4, 4.7], [-0.7, 4.3]]), helmSide: (g) => D.poly(g, [[-0.55, 3.4], [0.55, 3.4], [0.55, 4.5], [-0.8, 5.1], [-0.5, 4.4]]),
  extra: (g, ink) => { g.fillStyle = ink('#14101c'); D.rect(g, -0.45, 3.82, 0.9, 0.2, 0.05); g.fillStyle = ink('#d8c8ff', 'print'); D.rect(g, -0.38, 3.86, 0.28, 0.1, 0.03); D.rect(g, 0.1, 3.86, 0.28, 0.1, 0.03); g.fillStyle = ink(C.blood, 'print'); D.poly(g, [[0, 2.2], [0.3, 2.6], [0, 3.0], [-0.3, 2.6]]); },
  weapon: (g, ink) => { g.fillStyle = ink('#4a3a6a'); D.poly(g, [[-0.72, 1.4], [-1.07, 1.4], [-1.17, 4.9], [-0.9, 5.4], [-0.62, 4.9]]); g.fillStyle = ink(C.blood, 'print'); D.rect(g, -0.9, 1.7, 0.06, 3.0); g.fillStyle = ink('#2a2236'); D.rect(g, -1.37, 1.55, 0.95, 0.16, 0.05); } };
const CULTIST = { name: 'cultista', h: 4.4, skin: '#8a7a8a', hood: '#3a2a52', robe: '#3a2a52', body: '#3a2a52', arms: '#3a2a52', hands: '#b8a8b8', legs: '#2a2034', boots: '#1a1420', belt: C.crimson, eyes: '#ff4a3a', trim: C.crimsonD, trimShape: (g) => D.rect(g, -0.12, 0.2, 0.24, 3.1),
  weapon: (g, ink) => { g.fillStyle = ink('#2a1e24'); D.rect(g, 0.78, 0.1, 0.12, 3.8, 0.04); g.fillStyle = ink(C.blood); D.ell(g, 0.84, 4.1, 0.26, 0.26); g.fillStyle = ink('#ffd0c0', 'print'); D.ell(g, 0.78, 4.18, 0.08, 0.08); } };
function placeFigure(def, x, z, yaw) {
  const f = figure(def);
  const h = popup(f.front[0], f.front[1], { x, z, yaw, cross: 'half', second: { pts: f.side[0], paint: f.side[1], scale: 1 }, res: 1.25, sway: 0, effects: 1 });
  h.card = h.pivot.children[0]; h.s = f.s; return h;
}

// ---- the Knight: a split-pin puppet ------------------------------------------------------------------------------
const KN = put('arena', placeFigure(KNIGHT, KX, KZ, 0.34));
const ks = KN.s;
// the sword arm: steel sleeve, gauntlet and pauldron, on a brad at the shoulder (0 = hanging; + swings it forward and up)
function armPiece() {
  const draw = (g, ink) => {
    g.save(); g.scale(ks, ks);
    g.fillStyle = ink('#a3aab8'); D.rect(g, -0.18, 0.12, 0.36, 1.45, 0.15);
    g.fillStyle = ink('#9aa1b0'); D.ell(g, 0, 0.14, 0.2, 0.2);
    g.fillStyle = ink(C.steelL); D.ell(g, 0, 1.55, 0.38, 0.27);
    g.fillStyle = ink(C.goldL, 'print'); D.ell(g, 0, 1.5, 0.3, 0.06); D.ell(g, 0, 1.58, 0.07, 0.07);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.18, 0.4, 0.36, 0.07);
    g.restore();
  };
  const [pts] = P2.drawnPiece(draw, { w: 0.9 * ks, h: 1.9 * ks, res: 90, name: 'arm' });
  const paint = (P) => { P.parts((g, ink) => draw(g, ink)); P.innerShade('#2a2040', { alpha: 0.3, blurPx: 6 }); };
  const card = makeCard(pts, { paint, ...sharpOpts(1.6) }); card.position.y = -1.55 * ks; return card;
}
// the sword: steel blade with a fuller, gold guard, a blue stone (the game's skill icon); blade along +y from the grip
const BLADE = 3.2;
function swordPiece() {
  const draw = (g, ink) => {
    g.fillStyle = ink('#4a3428'); D.rect(g, -0.08, 0.1, 0.16, 0.55, 0.04);
    g.fillStyle = ink(C.gold); D.ell(g, 0, 0.1, 0.14, 0.12); D.poly(g, [[-0.58, 0.62], [0.58, 0.62], [0.64, 0.78], [0.2, 0.82], [0, 0.92], [-0.2, 0.82], [-0.64, 0.78]]);
    g.fillStyle = ink('#dfe3ea'); D.poly(g, [[-0.14, 0.82], [0.14, 0.82], [0.12, 0.85 + BLADE], [0, 1.2 + BLADE], [-0.12, 0.85 + BLADE]]);
    g.fillStyle = ink('#ffffff', 'print'); D.rect(g, -0.025, 1.0, 0.05, BLADE - 0.3);
    g.fillStyle = ink('#3a6ad0', 'print'); D.ell(g, 0, 0.74, 0.08, 0.08);
  };
  const [pts] = P2.drawnPiece(draw, { w: 1.5, h: BLADE + 1.4, res: 90, name: 'sword' });
  const paint = (P) => { P.parts((g, ink) => draw(g, ink)); P.glow((g) => { g.fillStyle = '#fff'; D.poly(g, [[-0.12, 0.85], [0.12, 0.85], [0.1, 0.85 + BLADE], [0, 1.15 + BLADE], [-0.1, 0.85 + BLADE]]); }); };
  const card = makeCard(pts, { paint, ...sharpOpts(1.6), glowColor: '#ffd27a', glow: 0 }); card.position.y = -0.38; return card;
}
// the shield: a navy kite with a gold rim and the gold star of the order (skill icon 3)
function shieldPiece() {
  const outline = (k = 1) => [[-0.78 * k, 2.0 - (1 - k) * 0.12], [0.78 * k, 2.0 - (1 - k) * 0.12], [0.8 * k, 1.1], [0.55 * k, 0.55], [0, 0.05 + (1 - k) * 0.25], [-0.55 * k, 0.55], [-0.8 * k, 1.1]];
  const draw = (g, ink) => {
    g.fillStyle = ink(C.gold); D.poly(g, outline(1));
    g.fillStyle = ink(C.navy); D.poly(g, outline(0.84));
    g.fillStyle = ink(C.gold); D.poly(g, [[0, 1.85], [0.14, 1.32], [0.62, 1.24], [0.14, 1.12], [0, 0.45], [-0.14, 1.12], [-0.62, 1.24], [-0.14, 1.32]]);
    g.fillStyle = ink(C.navyL, 'print'); D.poly(g, [[-0.55, 1.82], [-0.1, 1.82], [-0.5, 1.2]]);
    g.fillStyle = ink(C.goldL, 'print'); for (const [x, y] of [[-0.66, 1.88], [0.66, 1.88], [-0.66, 1.05], [0.66, 1.05]]) D.ell(g, x, y, 0.05, 0.05);
  };
  const [pts] = P2.drawnPiece(draw, { w: 1.8, h: 2.1, res: 90, name: 'shield' });
  const paint = (P) => { P.parts((g, ink) => draw(g, ink)); P.glow((g) => { g.fillStyle = '#fff'; D.poly(g, [[0, 1.85], [0.14, 1.32], [0.62, 1.24], [0.14, 1.12], [0, 0.45], [-0.14, 1.12], [-0.62, 1.24], [-0.14, 1.32]]); }); P.innerShade('#0e1430', { alpha: 0.35, blurPx: 6 }); };
  const card = makeCard(pts, { paint, ...sharpOpts(1.6), glowColor: '#ffd27a', glow: 0 }); card.position.y = -1.1 * ks * 0.95; card.scale.setScalar(ks * 0.95); return card;
}
const ARM = new THREE.Group(); ARM.position.set(0.8 * ks, 3.18 * ks, 0.12); ARM.add(armPiece());
const SWORD = new THREE.Group(); SWORD.position.set(0, -1.42 * ks, 0.07); const swordCard = swordPiece(); SWORD.add(swordCard); ARM.add(SWORD);
const SHIELD = new THREE.Group(); SHIELD.position.set(-0.86 * ks, 1.85 * ks, 0.2); const shieldCard = shieldPiece(); SHIELD.add(shieldCard);
KN.card.add(ARM, SHIELD);
const TIP = new THREE.Object3D(); TIP.position.y = 0.8 + BLADE - 0.38; SWORD.add(TIP);
// the slash: a fan of gold sectors on the shoulder brad, spread between where the swing began and where the arm is now
const FAN = new THREE.Group(); FAN.position.copy(ARM.position).setZ(0.05); KN.card.add(FAN);
const FAN_N = 8, FAN_R0 = 1.42 * ks + 0.9, FAN_R1 = 1.42 * ks + BLADE + 0.6;
const fanSeg = [];
for (let i = 0; i < FAN_N; i++) {
  const half = 0.2, pts = [];
  for (let k = 0; k <= 6; k++) { const a = -half + 2 * half * k / 6; pts.push([Math.sin(a) * FAN_R1, -Math.cos(a) * FAN_R1]); }
  for (let k = 6; k >= 0; k--) { const a = -half + 2 * half * k / 6; pts.push([Math.sin(a) * FAN_R0 * (1 + 0.15 * Math.sin(k)), -Math.cos(a) * FAN_R0]); }
  const col = P2.mix('#e8601a', '#ffb43a', i / (FAN_N - 1));
  const paint = (P) => { P.gradient(sh(col, 0.25), sh(col, -0.1), 0.5); P.marks('stripe', { color: '#ffe0a0', alpha: 0.5, size: 0.06 }); P.glow((g) => { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); };
  const card = makeCard(pts, { paint, ...sharpOpts(0.9), glowColor: '#ff9a3a', glow: 0.55 }); card.position.z = -0.01 * i;
  const pivot = new THREE.Group(); pivot.add(card); FAN.add(pivot); fanSeg.push(pivot);
}

// ---- the Void Knight and his host --------------------------------------------------------------------------------
rnd = P2.rng(303);
const VK = put('arena', placeFigure(VOIDK, VX, VZ, -0.34));
const MINIONS = [];
for (const [x, z, yaw] of [[7.4, -3.6, -0.5], [0.6, -4.8, -0.2], [9.8, 0.2, -0.6]]) MINIONS.push(put('minions', placeFigure(CULTIST, x, z, yaw)));
for (const [x, z] of [[6.0, 2.4], [7.6, 1.2], [5.0, 3.9]]) { const [pts, paint] = K.rat(); MINIONS.push(put('minions', popup(pts, paint, { x, z, effects: 1 }))); }

// ---- the countdown plaque: the day's number in gold on a navy crest, glowing ---------------------------------------
function plaquePiece(day) {
  const w = 5.4, h = 7.0;
  const crest = (k, dy = 0) => { const p = [[-w / 2 * k, 0.35 + dy], [w / 2 * k, 0.35 + dy], [w / 2 * k, h * 0.7]]; for (let i = 0; i <= 10; i++) { const a = i / 10; p.push([w / 2 * k * (1 - a), h * 0.7 + (h * 0.93 - h * 0.7) * Math.sin(a * Math.PI / 2) * k + (1 - k) * 0.2]); } for (let i = 10; i >= 0; i--) { const a = i / 10; p.push([-w / 2 * k * (1 - a), h * 0.7 + (h * 0.93 - h * 0.7) * Math.sin(a * Math.PI / 2) * k + (1 - k) * 0.2]); } p.push([-w / 2 * k, h * 0.7]); return p; };
  const text = (g, str, y, size, wgt = 700) => { g.save(); g.scale(1, -1); g.font = `${wgt} ${size}px Cinzel, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(str, 0, -y); g.restore(); };
  const num = String(day);
  const draw = (g, ink) => {
    g.fillStyle = ink('#3a2e2a'); D.rect(g, -w * 0.42, 0, 0.5, 0.6, 0.08); D.rect(g, w * 0.42 - 0.5, 0, 0.5, 0.6, 0.08);   // feet
    g.fillStyle = ink(C.goldD); D.poly(g, crest(1));
    g.fillStyle = ink(C.navy); D.poly(g, crest(0.9, 0.18));
    g.fillStyle = ink(C.navyD, 'print'); D.poly(g, [[-w * 0.4, 0.6], [w * 0.4, 0.6], [w * 0.4, 1.1], [-w * 0.4, 1.1]]);
    g.fillStyle = ink(C.gold); text(g, num, 2.35, num.length > 1 ? 3.7 : 4.2);
    g.fillStyle = ink(C.goldL, 'print'); D.poly(g, [[0, h * 0.9], [0.18, h * 0.84], [0.5, h * 0.83], [0.24, h * 0.8], [0.32, h * 0.74], [0, h * 0.775], [-0.32, h * 0.74], [-0.24, h * 0.8], [-0.5, h * 0.83], [-0.18, h * 0.84]]);
    g.fillStyle = ink(C.crimson); D.poly(g, [[-w * 0.56, 0.9], [w * 0.56, 0.9], [w * 0.48, 1.4], [w * 0.56, 1.9], [-w * 0.56, 1.9], [-w * 0.48, 1.4]]);
    g.fillStyle = ink(C.cream); text(g, 'DIAS', 1.08, 0.78, 700);
  };
  const [pts] = P2.drawnPiece(draw, { w: w * 1.2, h: h + 0.2, res: 48, name: 'plaque' });
  const paint = (P) => { P.parts((g, ink) => draw(g, ink)); P.marks('dot', { color: C.goldL, alpha: 0.25, size: 0.02, density: 0.3 }); P.glow((g) => { g.fillStyle = '#fff'; text(g, num, 2.35, num.length > 1 ? 3.7 : 4.2); }); P.innerShade('#0a0c24', { alpha: 0.4, blurPx: 12 }); };
  return [pts, paint];
}
{ const [pts, paint] = plaquePiece(DAY); var PLAQUE = put('arena', popup(pts, paint, { x: PLAQ[0], z: PLAQ[1], yaw: 0.05, res: 1.3, effects: 1 })); H.glowing(PLAQUE.group); }

// ---- effect pieces -------------------------------------------------------------------------------------------------
// Postura do Guardião: a gold honeycomb lattice that flips up between the Knight and his foe
function latticePiece() {
  const w = 4.2, h = 4.6, r = 0.52, holes = [], pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.78], [0, h], [-w / 2, h * 0.78]];
  const hex = (cx, cy, rr) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
  for (let row = 0; row < 7; row++) for (let col = -4; col <= 4; col++) {
    const cx = col * r * 1.75 + (row % 2) * r * 0.875, cy = 0.75 + row * r * 1.5;
    const inside = Math.abs(cx) < w / 2 - r * 1.05 && cy < h * 0.78 - r + (w / 2 - Math.abs(cx)) * 0.4 - 0.2 && cy > 0.55;
    if (inside) holes.push(hex(cx, cy, r * 0.74).reverse());
  }
  const paint = (P) => { P.gradient(C.goldL, C.gold, 0.5); P.marks('dot', { color: '#fff4d0', alpha: 0.5, size: 0.03, density: 0.5 }); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); };
  return [pts, paint, holes];
}
const LAT = (() => { const [pts, paint, holes] = latticePiece(); return popup(pts, paint, { x: KX + DIRX * 1.55, z: KZ + DIRZ * 1.55 + 0.25, yaw: -0.45, holes, effects: 1, res: 1.2 }); })();
H.glowing(LAT.group);
// Muralha de Ferro: stone slabs with gold cracks that rise in a wave in an arc before the Knight
const SLABS = [];
for (let i = 0; i < 6; i++) {
  const a = -0.9 + i * 0.36, d = 2.1 + (i % 2) * 0.35, x = KX + Math.cos(a) * DIRX * d - Math.sin(a) * DIRZ * d, z = KZ + Math.cos(a) * DIRZ * d + Math.sin(a) * DIRX * d + 0.2;
  const w = between(1.3, 1.7), hh = between(2.2, 3.1), pts = P2.roughen([[-w / 2, 0], [w / 2, 0], [w * 0.46, hh * 0.85], [w * 0.1, hh], [-w * 0.35, hh * 0.92], [-w / 2, hh * 0.7]], rnd);
  const crack = (g) => { g.lineWidth = 0.09; g.beginPath(); g.moveTo(-w * 0.1, 0.1); g.lineTo(w * 0.08, hh * 0.35); g.lineTo(-w * 0.12, hh * 0.6); g.lineTo(w * 0.05, hh * 0.85); g.moveTo(w * 0.08, hh * 0.35); g.lineTo(w * 0.32, hh * 0.45); g.stroke(); };
  const paint = (P) => { stonePrint(C.stoneD, { moss: false })(P); P.draw((g) => { g.strokeStyle = C.goldL; crack(g); }); P.glow((g) => { g.strokeStyle = '#fff'; crack(g); }); };
  SLABS.push(put('rocks', popup(pts, paint, { x, z, yaw: 0.1 - a * 0.3, effects: 1 })));
}
SLABS.forEach((h) => H.glowing(h.group));
// Último Bastião: a laurel standard rising behind the Knight (skill icon 4)
function laurelPiece() {
  const draw = (g, ink) => {
    g.fillStyle = ink('#5a4030'); D.rect(g, -0.1, 0, 0.2, 5.0, 0.05);
    g.fillStyle = ink(C.goldD); D.ell(g, 0, 6.0, 1.45, 1.45);
    g.fillStyle = ink(C.navy); D.ell(g, 0, 6.0, 1.12, 1.12);
    g.fillStyle = ink(C.gold); for (let k = 0; k < 9; k++) { const a = -0.4 + k * 0.42; P2.fillLeaf(g, -Math.sin(a) * 1.25, 6.0 - Math.cos(a) * 1.25, 0.55, -a + Math.PI); P2.fillLeaf(g, Math.sin(a) * 1.25, 6.0 - Math.cos(a) * 1.25, 0.55, a); }
    g.fillStyle = ink(C.goldL); D.poly(g, [[0, 6.75], [0.2, 6.2], [0.7, 6.1], [0.25, 5.9], [0.4, 5.35], [0, 5.65], [-0.4, 5.35], [-0.25, 5.9], [-0.7, 6.1], [-0.2, 6.2]]);
  };
  const [pts] = P2.drawnPiece(draw, { w: 4.0, h: 7.6, res: 60, name: 'laurel' });
  return [pts, (P) => { P.parts((g, ink) => draw(g, ink)); P.glow((g) => { g.fillStyle = '#fff'; for (let k = 0; k < 9; k++) { const a = -0.4 + k * 0.42; P2.fillLeaf(g, -Math.sin(a) * 1.25, 6.0 - Math.cos(a) * 1.25, 0.5, -a + Math.PI); P2.fillLeaf(g, Math.sin(a) * 1.25, 6.0 - Math.cos(a) * 1.25, 0.5, a); } D.poly(g, [[0, 6.75], [0.2, 6.2], [0.7, 6.1], [0.25, 5.9], [0.4, 5.35], [0, 5.65], [-0.4, 5.35], [-0.25, 5.9], [-0.7, 6.1], [-0.2, 6.2]]); }); }];
}
const LAUREL = (() => { const [pts, paint] = laurelPiece(); return popup(pts, paint, { x: KX - DIRX * 0.9 - 0.3, z: KZ - 1.1, yaw: 0.34, effects: 1, res: 1.1 }); })();
H.glowing(LAUREL.group);
// Juramento do Guardião: a sunburst of rays rising behind him (skill icon 5)
function sunPiece() {
  const R = 2.3, cy = 4.6, n = 16, pts = [];
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? R * 1.05 : (i % 4 === 0 ? R * 1.85 : R * 1.55); pts.push([Math.cos(a) * r, cy + Math.sin(a) * r]); }
  const lo = Math.min(...pts.map((p) => p[1])); pts.forEach((p) => { p[1] -= lo; });
  const c = cy - lo;
  const paint = (P) => { P.gradient(C.goldL, '#e88a2a', 0.6); P.layer((g) => { g.beginPath(); g.arc(0, c, R * 0.95, 0, 6.283); g.fill(); }, '#ffe9b0', { lip: 1, shadow: 1 }); P.layer((g) => { g.beginPath(); g.arc(0, c, R * 0.6, 0, 6.283); g.fill(); }, '#fff6dc'); P.marks('dot', { color: '#fff', alpha: 0.4, size: 0.02, density: 0.4 }); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); };
  return [pts, paint];
}
const SUN = (() => { const [pts, paint] = sunPiece(); return popup(pts, paint, { x: KX - 0.8, z: KZ - 3.2, yaw: 0.3, effects: 1, res: 1.0 }); })();
H.glowing(SUN.group);
// flying pieces: the void bolt (a jagged violet star), the void slash (a crescent), the oath's strike (a gold strip)
function flyer(pts, paint, glowColor) { const card = makeCard(pts, { paint, ...sharpOpts(1.2), glowColor, glow: 1.6 }); const g = new THREE.Group(); g.add(card); g.visible = false; H.scene.add(g); return g; }
const star = (n, r0, r1) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, r = i % 2 ? r0 : r1 * (0.85 + 0.15 * Math.sin(i * 1.7)); return [Math.cos(a) * r, Math.sin(a) * r]; });
const voidPaint = (P) => { P.gradient('#8a6ad8', '#3a2462', 0.5); P.layer((g) => { g.beginPath(); g.arc(0, 0, 0.42, 0, 6.283); g.fill(); }, '#e2d8ff', { lip: 1 }); P.glow((g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 0.7, 0, 6.283); g.fill(); }); };
const BOLT = flyer(star(7, 0.55, 1.05), voidPaint, '#b49aff');
const SLASH = flyer((() => { const p = []; for (let i = 0; i <= 14; i++) { const a = -1.1 + 2.2 * i / 14; p.push([Math.sin(a) * 2.2, Math.cos(a) * 2.2]); } for (let i = 14; i >= 0; i--) { const a = -1.1 + 2.2 * i / 14; p.push([Math.sin(a) * 1.5 + 0.25 * Math.cos(a * 2), Math.cos(a) * 1.6 + 0.35]); } return p; })(),
  (P) => { P.gradient('#7a5ac8', '#2e1a52', 0.4); P.marks('stripe', { color: '#d8c8ff', alpha: 0.4, size: 0.08 }); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); }, '#a888ff');
const BEAM = flyer((() => { const p = []; for (let i = 0; i <= 24; i++) p.push([0.95 + 0.12 * Math.sin(i * 1.3), i * 1.2]); for (let i = 24; i >= 0; i--) p.push([-0.95 - 0.12 * Math.sin(i * 1.1 + 1), i * 1.2]); return p; })(),
  (P) => { P.gradient('#fff2c8', C.gold, 0.5); P.layer((g) => { g.fillRect(-0.35, 0, 0.7, 30); }, '#fffaf0'); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); }, '#ffd27a');

// ---- the gate, the castle, the moon (what closes the top of a tall frame) ------------------------------------------
function moonNode() {
  const R = 9, disc = (r, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [Math.cos(a) * r, R + Math.sin(a) * r]; });
  const craters = [[-3, R + 2.2, 1.6], [2.5, R + 3.6, 1.0], [1.4, R - 2.5, 2.0], [-4, R - 3, 0.9], [4.2, R - 0.7, 0.7]];
  const paint = (P) => { P.gradient('#e05a48', '#a82a2e', 0.9); P.layer((g) => { for (const [x, y, r] of craters) { g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, 6.283); g.fill(); } }, '#9a2228', { shadow: 1, lip: 1 }); P.glow((g) => { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(0, R, R, 0, 6.283); g.fill(); }); };
  const node = new THREE.Group();
  const halo = makeCard(disc(R * 1.12), { paint: (P) => { P.fill('#6a1a24'); P.marks('dot', { color: '#8a2a2a', alpha: 0.5, size: 0.03 }); }, paper: H.paper, pxPerUnit: 14, seed: 901, glowColor: '#ff5a40' });
  const face = makeCard(disc(R), { paint, paper: H.paper, pxPerUnit: 18, seed: 902, glowColor: '#ff6a4a' });
  halo.position.z = -0.5; node.add(halo, face); return node;
}
const MOON = put('far', popup(null, null, { node: moonNode(), height: 20, x: 9, z: -50, yaw: -0.1 }));
H.glowing(MOON.group);
function castleFlat(w, h, spires, windows, col, seed) {
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h]];
  const sp = spires.slice().sort((a, b) => b[0] - a[0]);
  for (const [x, top, sw] of sp) pts.push([x + sw, h], [x + sw, top * 0.82], [x, top], [x - sw, top * 0.82], [x - sw, h]);
  pts.push([-w / 2, h]);
  const paint = (P) => {
    P.gradient(sh(col, 0.1), sh(col, -0.18), 0.5); P.marks('brick', { color: sh(col, -0.4), alpha: 0.45, size: 0.035 });
    P.layer((g) => { for (const [x, top, sw] of sp) { g.beginPath(); g.moveTo(x - sw * 1.08, top * 0.8); g.lineTo(x, top + 0.05); g.lineTo(x + sw * 1.08, top * 0.8); g.closePath(); g.fill(); } }, sh(col, -0.32), { lip: 1 });
    P.draw((g) => { g.fillStyle = '#3a1418'; for (const [x, y, ww, hh] of windows) { g.beginPath(); g.moveTo(x - ww / 2, y); g.lineTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh * 0.7); g.lineTo(x, y + hh); g.lineTo(x - ww / 2, y + hh * 0.7); g.closePath(); g.fill(); } });
    P.glow((g) => { g.fillStyle = '#fff'; for (const [x, y, ww, hh] of windows) { g.beginPath(); g.moveTo(x - ww * 0.36, y + 0.08); g.lineTo(x + ww * 0.36, y + 0.08); g.lineTo(x + ww * 0.36, y + hh * 0.66); g.lineTo(x, y + hh * 0.92); g.lineTo(x - ww * 0.36, y + hh * 0.66); g.closePath(); g.fill(); } });
    P.innerShade('#12081a', { alpha: 0.45, blurPx: 12 });
  };
  return makeCard(pts, { paint, paper: H.paper, pxPerUnit: 22, seed, glowColor: '#ff3e30', glow: 2.2, folds: ['bottom'] });
}
{
  const keep = new THREE.Group();
  const back = castleFlat(24, 13, [[-9, 26, 1.7], [-3, 22, 1.2], [4, 29, 2.0], [10, 23, 1.4]], [[-9, 16, 0.9, 2], [4, 18, 1.0, 2.4], [10, 15, 0.8, 1.8], [-3, 15, 0.7, 1.6]], '#3e3048', 911);
  const hall = castleFlat(19, 10, [[-6.5, 16.5, 1.2], [0, 19.5, 1.6], [7, 16, 1.2]], [[-6.5, 11, 0.8, 1.8], [0, 12.5, 1.1, 2.4], [7, 11, 0.8, 1.8], [-3, 5, 0.8, 1.8], [3, 5, 0.8, 1.8]], '#4a3a56', 912);
  back.position.z = -3.4; keep.add(back, hall);
  const h = put('far', popup(null, null, { node: keep, height: 20, x: CASTLE[0], z: CASTLE[1], yaw: 0.04 })); H.glowing(h.group);
  // the gatehouse wall with the gate cut through, two round towers
  const w = 18, wh = 6.5, pts = [[-w / 2, 0], [w / 2, 0], [w / 2, wh]]; for (let k = 8; k >= -9; k--) { const x = k + 0.5; pts.push([x + 0.5, wh], [x + 0.5, wh + 0.9], [x, wh + 0.9], [x, wh]); } pts.push([-w / 2, wh]);
  const gate = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; gate.push([Math.cos(a) * 1.9, 2.8 + Math.sin(a) * 1.9]); } gate.push([-1.9, 0.3], [1.9, 0.3]);
  const paint = (P) => { stonePrint('#5a4a62', { moss: false })(P); P.draw((g) => { g.strokeStyle = C.crimson; g.lineWidth = 0.18; g.beginPath(); g.arc(0, 2.8, 2.2, Math.PI, 0); g.stroke(); }); P.layer((g) => { g.fillRect(-8.2, 3.2, 1.4, 2.6); g.fillRect(6.8, 3.2, 1.4, 2.6); }, C.crimson); P.draw((g) => { g.fillStyle = C.gold; g.fillRect(-7.6, 3.6, 0.2, 1.6); g.fillRect(7.4, 3.6, 0.2, 1.6); }); };
  put('gate', popup(pts, paint, { x: GATE[0], z: GATE[1], yaw: 0, holes: [gate.reverse()], effects: 1 }));
  for (const dx of [-10.4, 10.4]) {
    const hh = 10, n = 10, r = 2.3, fp = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 - (i + 0.5) / n * 6.283; return [Math.cos(a) * r, Math.sin(a) * r]; });
    const wall = (P) => { stonePrint('#4e4058', { moss: false })(P); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0 + P.box.w * 0.3, hh * 0.62, P.box.w * 0.4, 1.0); }); P.draw((g) => { g.fillStyle = '#ff6a4a'; g.fillRect(P.box.x0 + P.box.w * 0.3, hh * 0.62, P.box.w * 0.4, 1.0); }); };
    const roof = (P) => { P.gradient('#5a2232', '#3a1424', 0.5); P.marks('scallop', { color: '#2a0c18', alpha: 0.6, size: 0.12 }); };
    const node = prismFold(fp, { h: hh, roof: 'pyramid', roofH: 5.5, paper: H.paper, seed: 930 + dx, paints: { wall, roof }, print: H.cardOpts(GATE[0] + dx, GATE[1]), center: true });
    const t = put('gate', popup(null, null, { node, height: hh + 5, x: GATE[0] + dx, z: GATE[1] })); H.glowing(t.group);
  }
}
mark(GATE[0], GATE[1], 11); mark(CASTLE[0], CASTLE[1], 13);

// ---- braziers: the lights that come on one by one -----------------------------------------------------------------
const BRAZ = [];   // { h, lamp, t } in ignition order
const lampIndex = () => H.lampCount = (H.lampCount || 0) + 1;
function brazier(x, z, t, k = 1, fire) { const [pts, paint] = K.brazier(fire); const h = put('braz', popup(pts, paint, { x, z, scale: 1.25, effects: 1 })); H.glowing(h.group); H.lamp(x, 3.2, z + 0.5, k, 13); BRAZ.push({ h, lamp: lampIndex() - 1, t, x, z }); mark(x, z, 1.4); return h; }
brazier(-3.2, PLAQ[1] + 0.6, T.gateFire, 1.1); brazier(4.4, PLAQ[1] + 0.4, T.gateFire + 0.22, 1.1);
brazier(-5.8, GATE[1] + 3.5, T.braz - 0.15, 1.1, '#ff6a3a'); brazier(5.8, GATE[1] + 3.5, T.braz - 0.05, 1.1, '#ff6a3a');
[[-7.6, -5.5], [7.8, -5.0], [-8.4, 3.2], [8.6, 4.2], [-6.0, 9.6], [6.4, 10.2]].forEach(([x, z], i) => brazier(x, z, T.braz + 0.2 + i * 0.16, 1.0));
// the moving lights: sword, void, flash, sun, bolt
const L = {};
for (const name of ['sword', 'void', 'flash', 'sun', 'bolt']) { H.lamp(0, 3, 0, 1, name === 'sun' ? 30 : name === 'flash' ? 22 : 15); L[name] = lampIndex() - 1; }

// ---- the arena dressing and the fill -----------------------------------------------------------------------------
rnd = P2.rng(505);
for (const [x, z] of [[-6.4, -3.2], [9.6, -7.5]]) { const [pts, paint] = K.banner(); put('arena', popup(pts, paint, { x, z, sway: 0.9, effects: 1 })); mark(x, z, 1.3); }
for (let k = 0; k < 9; k++) {   // ruined arches, pillars and runestones round the ring
  const a = k / 9 * 6.283 + 0.4, x = Math.cos(a) * 10.4, z = 0.4 + Math.sin(a) * 8.4; if (!free(x, z, -1.6)) continue;
  const kind = ['arch', 'pillar', 'runestone'][k % 3]; const [pts, paint, holes] = K[kind]();
  const h = put('arena', popup(pts, paint, { x, z, holes, effects: 1 })); if (kind === 'runestone') H.glowing(h.group); mark(x, z, 2);
}
const fillKinds = ['bush', 'rock', 'crimson', 'bushV', 'crystals', 'dead', 'grave', 'pillar', 'spikes', 'crystalsR'];
for (let x = -44; x <= 44; x += 6.2) for (let z = -66; z <= 32; z += 5.8) {
  const px = x + (rnd() - 0.5) * 4, pz = z + (rnd() - 0.5) * 4;
  if (!free(px, pz, 1.0) || rnd() < 0.2) continue;
  const nearGate = Math.hypot(px - GATE[0], (pz - GATE[1]) * 1.2) < 24;
  const kind = nearGate ? ['dead', 'grave', 'spikes', 'crystalsR', 'crimson'][Math.floor(rnd() * 5)] : fillKinds[Math.floor(rnd() * fillKinds.length)];
  let h;
  if (kind === 'bush' || kind === 'bushV') h = popup(null, null, { node: bush(kind === 'bush' ? C.leaf : C.violet), height: 2.5, x: px, z: pz, sway: 0.5 });
  else if (kind === 'crimson') { const [pts, paint] = crimsonTree(between(7, 9.5)); h = popup(pts, paint, { x: px, z: pz, cross: true }); }
  else if (kind === 'dead') { const [pts, paint] = deadTree(between(6, 8)); h = popup(pts, paint, { x: px, z: pz, cross: true }); }
  else if (kind === 'crystalsR') { const [pts, paint] = K.crystals('#c23a3a'); h = popup(pts, paint, { x: px, z: pz }); H.glowing(h.group); }
  else { const [pts, paint] = K[kind](); h = popup(pts, paint, { x: px, z: pz }); }
  put('fill', h); mark(px, pz, 2.2);
}

// ---- life ---------------------------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.8, 0.3], box: { w: 24, d: 22, h: 7 } });
life.setNight(1);
life.motes({ count: 60, colors: ['#ffd27a', '#ffe2a0'], cut: 'disc', size: [0.04, 0.07], speed: [0.15, 0.35], height: [0.4, 5], rise: 0.12, glow: 1.4, night: 1 });
life.motes({ count: 26, colors: ['#b49aff', '#8a6ad8'], cut: 'disc', size: [0.04, 0.06], speed: [0.1, 0.25], height: [0.5, 4], rise: 0.2, glow: 1.4, near: 8 });
life.fallers({ count: 26, colors: [C.crimson, '#d8503e', C.crimsonD, C.gold], cut: 'leaf', size: [0.16, 0.26], fall: [0.4, 0.8] });
life.flock({ size: 6, every: 8, cross: 7, height: 6, span: 40, colors: ['#1e1626', '#2c2032'], wing: 0.38, flap: 9, day: 1, night: 1 });
life.motes({ count: 34, colors: ['#ff8a4a', '#ffb44a'], size: [0.03, 0.05], speed: [0.3, 0.6], height: [1, 6], rise: 0.6, glow: 1.6, near: 7 });
const sparks = life.bursts({ capacity: 260, cut: 'confetti', colors: ['#f4cf73', '#e3a83c', '#fff0c0', '#ffb24a'], size: [0.1, 0.18], glow: 0 });
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));
const GOLD = ['#f4cf73', '#e3a83c', '#fff0c0', '#ffb24a'], VIOLET = ['#b49aff', '#7a5ac8', '#e2d8ff', '#4a3a6a'], DUST = ['#9d93a3', '#6c6276', '#c2b6aa', '#e3a83c'];

// ---- the film: cues -------------------------------------------------------------------------------------------------
const silent = (h, d = 0) => { h.onStart = null; h.set(1, d); };
const knightPos = () => { const p = new THREE.Vector3(); KN.card.getWorldPosition(p); return p; };
const worldOf = (o) => { const p = new THREE.Vector3(); o.getWorldPosition(p); return p; };
// shot 1: the countdown plaque rises, the two braziers by it catch
H.cue(0, () => { [...G.far, ...G.gate, ...G.fill].forEach((h) => h.reset(1)); G.arena.filter((h) => ![KN, VK, PLAQUE].includes(h)).forEach((h) => h.reset(1)); });
H.cue(T.plaque, () => H.fold(PLAQUE, true, 0));
for (const b of BRAZ) H.cue(b.t, () => silent(b.h, 0));
H.cue(T.plaque + 0.7, () => sparks.spawn([PLAQ[0], 6.5, PLAQ[1] + 0.6], { count: 40, colors: GOLD, speed: [0.8, 1.6], upBoost: 1.0, life: [1.0, 1.8] }));
// shot 2: the Knight
H.cue(T.knight, () => H.fold(KN, true, 0));
// shot 3: the Void Knight and his host
H.cue(T.vk, () => H.fold(VK, true, 0));
H.cue(T.vk + 0.25, () => sparks.spawn([VX, 3.5, VZ + 0.5], { count: 40, colors: VIOLET, speed: [0.8, 1.6], upBoost: 0.6, life: [0.9, 1.5] }));
H.cue(T.cult, () => MINIONS.slice(0, 3).forEach((h, i) => H.fold(h, true, i * 0.14)));
H.cue(T.rats, () => MINIONS.slice(3).forEach((h, i) => H.fold(h, true, i * 0.1)));
// shot 4: Golpe do Guardião
H.cue(T.hit1, () => sparks.spawn([VX - 0.6, 3.4, VZ + 0.6], { count: 60, colors: GOLD, speed: [1.2, 2.4], upBoost: 0.8, life: [0.8, 1.5] }));
// shot 5: Postura do Guardião
H.cue(T.lattice, () => H.fold(LAT, true, 0));
H.cue(T.boltHit, () => { const p = worldOf(LAT.group); sparks.spawn([p.x, 2.6, p.z + 0.3], { count: 70, colors: [...VIOLET, ...GOLD], speed: [1.2, 2.6], upBoost: 0.8, life: [0.8, 1.6] }); });
H.cue(T.lower + 0.15, () => H.fold(LAT, false, 0));
// shot 6: Muralha de Ferro
H.cue(T.slam, () => { SLABS.forEach((h, i) => H.fold(h, true, i * 0.06)); const p = knightPos(); sparks.spawn([p.x + DIRX * 1.2, 0.6, p.z + DIRZ * 1.2 + 0.4], { count: 80, colors: DUST, speed: [1.0, 2.2], upBoost: 1.2, life: [0.9, 1.6] }); });
H.cue(T.knock, () => { MINIONS.forEach((h, i) => H.fold(h, false, i * 0.07)); sparks.spawn([6.5, 1.5, 1.0], { count: 50, colors: [...GOLD, ...DUST], speed: [1.0, 2.0], upBoost: 1.0, life: [0.8, 1.4] }); });
H.cue(CUTS[5], () => SLABS.forEach((h) => h.reset(0)));
// shot 7: Último Bastião
H.cue(T.down, () => { const p = knightPos(); sparks.spawn([p.x + 0.4, 3.0, p.z + 0.5], { count: 60, colors: [...VIOLET, '#c9413a'], speed: [1.0, 2.2], upBoost: 0.6, life: [0.8, 1.5] }); });
H.cue(T.laurel, () => H.fold(LAUREL, true, 0));
H.cue(T.upAgain, () => { const p = knightPos(); sparks.spawn([p.x, 5.5, p.z - 0.5], { count: 50, colors: GOLD, speed: [0.8, 1.8], upBoost: 1.0, life: [1.0, 1.8] }); });
H.cue(CUTS[6], () => LAUREL.reset(0));
// shot 8: Juramento do Guardião
H.cue(T.sun, () => H.fold(SUN, true, 0));
H.cue(T.flood, () => { const p = knightPos(); sparks.spawn([p.x, 6.5, p.z], { count: 90, colors: GOLD, speed: [1.0, 2.4], upBoost: 1.3, life: [1.2, 2.2] }); });
H.cue(T.beamHit, () => { sparks.spawn([VX, 2.0, VZ + 0.4], { count: 110, colors: [...GOLD, ...VIOLET], speed: [1.4, 3.0], upBoost: 1.2, life: [1.0, 2.0] }); });
H.cue(T.vkFall, () => H.fold(VK, false, 0));
H.cue(T.end + 0.6, () => sparks.spawn([KX, 7.0, KZ], { count: 70, colors: GOLD, speed: [0.8, 1.8], upBoost: 1.0, life: [1.4, 2.4] }));

// ---- the puppet's motion: arm, sword, shield, lean, lunge (a pure function of t: replays are exact) ----------------
const ease = (t) => smootherstep(0, 1, t), clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (t, a, b) => ease(clamp01((t - a) / (b - a)));
const lerp = (a, b, t) => a + (b - a) * t;
// a keyframe track: [[t, v], ...] eased between keys
const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return lerp(v0, v1, ease((t - t0) / (t1 - t0))); } return keys[keys.length - 1][1]; };
const REST_ARM = 0.42, REST_SW = -0.77;   // the arm a little out, the blade up beside it
const armA = track([[0, REST_ARM], [T.wind, REST_ARM], [T.strike, 3.35], [T.strike + 0.17, 0.75], [T.back, 0.75], [T.back + 0.6, REST_ARM],
  [T.raise, REST_ARM], [T.raise + 0.25, 0.95], [T.lower, 0.95], [T.lower + 0.4, REST_ARM],
  [T.lift, REST_ARM], [T.slam - 0.12, 2.6], [T.slam, 1.1], [T.slam + 0.6, 1.1], [T.slam + 1.1, REST_ARM],
  [T.down, REST_ARM], [T.down + 0.2, 0.15], [T.upAgain, 0.15], [T.upAgain + 0.4, REST_ARM],
  [T.swordUp, REST_ARM], [T.swordUp + 0.55, 3.08], [T.beam - 0.1, 3.08], [T.beam + 0.15, 2.0], [T.end + 0.4, 2.6], [DUR, 2.75]]);
const swordA = track([[0, REST_SW], [T.wind, REST_SW], [T.strike, -3.14], [T.back, -3.14], [T.back + 0.6, REST_SW],
  [T.raise, REST_SW], [T.raise + 0.25, -1.6], [T.lower, -1.6], [T.lower + 0.4, REST_SW],
  [T.lift, REST_SW], [T.slam - 0.12, -3.14], [T.slam + 0.6, -3.14], [T.slam + 1.1, REST_SW],
  [T.down, REST_SW], [T.down + 0.25, -2.75], [T.upAgain, -2.75], [T.upAgain + 0.4, REST_SW],
  [T.swordUp, REST_SW], [T.swordUp + 0.55, -3.14], [DUR, -3.14]]);
const shieldX = track([[0, 0], [T.raise, 0], [T.raise + 0.22, 1], [T.lower, 1], [T.lower + 0.4, 0], [T.lift, 0], [T.slam - 0.12, 0.6], [T.slam, 0.9], [T.slam + 0.6, 0.9], [T.slam + 1.1, 0]]);
const shieldDrop = track([[0, 0], [T.down, 0], [T.down + 0.2, 1], [T.upAgain, 1], [T.upAgain + 0.4, 0]]);
const lunge = track([[0, 0], [T.lunge, 0], [T.strike + 0.12, 1.5], [T.back, 1.5], [T.back + 0.7, 0], [T.lift, 0], [T.slam, 0.5], [T.slam + 1.0, 0.5], [CUTS[5], 0]]);
const lean = track([[0, 0], [T.lunge, 0], [T.wind + 0.1, 0.12], [T.strike + 0.1, -0.2], [T.back, -0.16], [T.back + 0.6, 0],
  [T.raise, 0], [T.raise + 0.2, -0.08], [T.boltHit, -0.08], [T.boltHit + 0.12, 0.08], [T.lower, 0], [T.slam - 0.1, 0.06], [T.slam, -0.14], [T.slam + 0.8, 0],
  [T.down, 0], [T.down + 0.22, 0.3], [T.upAgain, 0.26], [T.upAgain + 0.3, 0], [T.swordUp, 0], [T.swordUp + 0.5, 0.05], [T.beam, 0.05], [T.beam + 0.2, -0.08], [T.end, 0]]);
// the Void Knight: recoil on hits, a lunge for his slash, the cast
const vkLean = track([[0, 0], [T.hit1, 0], [T.hit1 + 0.08, 0.22], [T.hit1 + 0.6, 0], [T.cast - 0.1, 0], [T.cast + 0.15, -0.12], [T.boltHit, 0], [T.knock, 0], [T.knock + 0.1, 0.16], [T.knock + 0.7, 0],
  [T.vslash - 0.3, 0], [T.vslash - 0.05, 0.12], [T.vslash + 0.15, -0.25], [T.vslash + 0.9, 0], [T.beamHit, 0], [T.beamHit + 0.08, 0.25]]);
const vkLunge = track([[0, 0], [T.hit1, 0], [T.hit1 + 0.1, -0.7], [T.hit1 + 0.8, 0], [T.vslash - 0.2, 0], [T.vslash + 0.12, 1.6], [T.vslash + 1.2, 1.6], [T.vslash + 2.2, 0]]);
// tilts back about the hinge (rad): a stagger, a knock-down to ~55 deg and the rise again with a springy overshoot
const knTilt = track([[0, 0], [T.slam - 0.04, 0], [T.slam + 0.04, 0.2], [T.slam + 0.3, 0], [T.down - 0.02, 0], [T.down + 0.22, 1.0], [T.down + 0.42, 0.9], [T.upAgain, 0.92], [T.upAgain + 0.22, -0.1], [T.upAgain + 0.45, 0.04], [T.upAgain + 0.7, 0]]);
const vkTilt = track([[0, 0], [T.hit1, 0], [T.hit1 + 0.07, 0.3], [T.hit1 + 0.45, -0.04], [T.hit1 + 0.7, 0], [T.knock + 0.05, 0], [T.knock + 0.14, 0.24], [T.knock + 0.6, 0], [T.beamHit, 0], [T.beamHit + 0.08, 0.3]]);
let fanFrom = 0, fanOn = false;
H.onStep((t) => {
  const a = armA(t), sw = swordA(t);
  ARM.rotation.z = a; SWORD.rotation.z = sw;
  const sx = shieldX(t), sd = shieldDrop(t);
  SHIELD.position.set(lerp(-0.86, 0.15, sx) * ks, lerp(1.85, 2.45, sx) * ks - sd * 0.5, lerp(0.2, 0.45, sx));
  SHIELD.rotation.z = lerp(0, -0.08, sx) + sd * 0.7;
  KN.card.rotation.z = lean(t);
  const l = lunge(t); KN.group.position.x = KX + DIRX * l; KN.group.position.z = KZ + DIRZ * l;
  KN.pivot.rotation.x -= knTilt(t) * Math.min(1, KN.p); VK.pivot.rotation.x -= vkTilt(t) * Math.min(1, VK.p);
  VK.card.rotation.z = vkLean(t);
  const vl = vkLunge(t); VK.group.position.x = VX - DIRX * vl; VK.group.position.z = VZ - DIRZ * vl;
  // the slash fan: open from the top of the swing to the blade, then fold back into the blade
  const swingOn = t >= T.strike && t < T.back + 0.25;
  const wind = 3.35, close = clamp01((t - T.back) / 0.25);
  FAN.visible = swingOn;
  if (swingOn) fanSeg.forEach((p, i) => { const f = i / (FAN_N - 1); p.rotation.z = lerp(lerp(wind, a, f), a, close); });
  // sword and shield glow with the skills
  const swordGlow = 0.15 + 1.4 * Math.max(ramp(t, T.wind, T.strike) * (1 - ramp(t, T.back, T.back + 0.6)), ramp(t, T.swordUp, T.swordUp + 0.5), 0.7 * ramp(t, T.upAgain - 0.2, T.upAgain + 0.2) * (1 - ramp(t, T.swordUp - 0.6, T.swordUp)));
  glowOn(swordCard, swordGlow);
  glowOn(shieldCard, 0.1 + 1.6 * Math.max(ramp(t, T.raise, T.raise + 0.2) * (1 - ramp(t, T.lower, T.lower + 0.4)), ramp(t, T.lift, T.slam) * (1 - ramp(t, T.slam + 0.5, T.slam + 1.2))));
  // flyers
  const fly = (g, t0, t1, from, to, arc = 0, spin = 0) => {
    const on = t >= t0 && t < t1; g.visible = on; if (!on) return null;
    const u = (t - t0) / (t1 - t0), x = lerp(from[0], to[0], u), y = lerp(from[1], to[1], u) + Math.sin(u * Math.PI) * arc, z = lerp(from[2], to[2], u);
    g.position.set(x, y, z); g.lookAt(H.camera.position); g.children[0].rotation.z = spin * t; return g.position;
  };
  const lat = LAT.group.position;
  const bp = fly(BOLT, T.cast + 0.08, T.boltHit, [VX - 1.0, 4.0, VZ + 0.6], [lat.x + 0.2, 2.6, lat.z + 0.1], 0.5, 9);
  const kp = KN.group.position;
  const sp = fly(SLASH, T.vslash + 0.05, T.down, [VX - 1.4, 3.4, VZ + 0.8], [kp.x + 0.6, 3.0, kp.z + 0.4], 0.2, 0);
  if (sp) SLASH.children[0].rotation.z = -0.9;
  // the oath's strike: a gold strip lowered from above onto the Void Knight, held, then drawn up again
  const by = t < T.beam ? 40 : t < T.beamHit ? lerp(40, 0, ease((t - T.beam) / (T.beamHit - T.beam))) : t < T.beamHit + 0.7 ? 0 : lerp(0, 40, ease(clamp01((t - T.beamHit - 0.7) / 0.5)));
  BEAM.visible = by < 39.5; BEAM.position.set(VX, by, VZ + 0.3); BEAM.rotation.y = Math.atan2(H.camera.position.x - VX, H.camera.position.z - VZ);
  H._bolt = bp || sp;
});
H.onRestart(() => { fanOn = false; });

// pieces that start flat stay out of sight until they rise (a flat card on the floor reads as litter); the fallen stay
const RISERS = [KN, VK, PLAQUE, LAT, LAUREL, SUN, ...SLABS, ...MINIONS, ...BRAZ.map((b) => b.h)], STAYS = new Set();
H.onStep(() => { for (const h of RISERS) { if (h.p > 0.5) h.risen = true; h.group.visible = h.p > 0.004 || (h.risen && STAYS.has(h)); } });
H.onRestart(() => { for (const h of RISERS) { h.risen = false; h.group.visible = false; } });

// ---- the camera: one committed move per shot (9:16) ---------------------------------------------------------------
const orbit = (tgt, azim, pitch, dist) => { const p = pitch * Math.PI / 180; return [tgt[0] + Math.sin(azim) * Math.cos(p) * dist, tgt[1] + Math.sin(p) * dist, tgt[2] + Math.cos(azim) * Math.cos(p) * dist]; };
const shot = (t0, t1, a, b, t) => { const u = ease(clamp01((t - t0) / (t1 - t0))); const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], u)) : lerp(a[k], b[k], u); return o; };
const MID = [(KX + VX) / 2, 2.8, (KZ + VZ) / 2 + 0.2];
const SHOTS = [
  [0, 3.0, { tgt: [PLAQ[0], 4.0, PLAQ[1]], azim: -0.32, pitch: 30, dist: 30, focus: [PLAQ[0], 4, PLAQ[1]] }, { tgt: [PLAQ[0], 4.2, PLAQ[1]], azim: 0.06, pitch: 24, dist: 23, focus: [PLAQ[0], 4, PLAQ[1]] }],
  [3.0, 6.6, { tgt: [KX, 3.0, KZ], azim: 0.62, pitch: 26, dist: 14, focus: [KX, 3, KZ] }, { tgt: [KX + 0.3, 3.2, KZ], azim: 0.22, pitch: 24, dist: 17.5, focus: [KX, 3, KZ] }],
  [6.6, 8.4, { tgt: [VX, 3.8, VZ], azim: -0.5, pitch: 22, dist: 16, focus: [VX, 3.6, VZ] }, { tgt: [VX, 4.0, VZ], azim: -0.24, pitch: 24, dist: 13.5, focus: [VX, 3.6, VZ] }],
  [8.4, 10.8, { tgt: MID, azim: 0.16, pitch: 28, dist: 22, focus: [KX + 1, 3, KZ] }, { tgt: [MID[0] + 0.6, MID[1], MID[2]], azim: -0.06, pitch: 26, dist: 19, focus: [VX - 1, 3, VZ] }],
  [10.8, 13.2, { tgt: [MID[0] - 0.8, 2.9, MID[2] + 0.2], azim: -0.58, pitch: 26, dist: 19, focus: [KX + 1.5, 2.8, KZ] }, { tgt: [MID[0] - 0.6, 2.9, MID[2] + 0.2], azim: -0.4, pitch: 25, dist: 16, focus: [KX + 1.5, 2.8, KZ] }],
  [13.2, 15.6, { tgt: [MID[0] + 0.4, 2.4, MID[2] + 0.4], azim: 0.28, pitch: 30, dist: 22, focus: [KX + 1.5, 2.2, KZ] }, { tgt: [MID[0] + 0.8, 2.4, MID[2] + 0.4], azim: 0.06, pitch: 34, dist: 27, focus: [KX + 2.5, 2.2, KZ] }],
  [15.6, 19.2, { tgt: [KX + 0.8, 2.6, KZ], azim: 0.66, pitch: 30, dist: 15, focus: [KX, 2.6, KZ] }, { tgt: [KX + 0.4, 3.2, KZ], azim: 0.36, pitch: 24, dist: 12.5, focus: [KX, 3, KZ] }],
  [19.2, 20.9, { tgt: [KX + 0.2, 4.4, KZ], azim: 0.3, pitch: 22, dist: 14, focus: [KX, 4, KZ] }, { tgt: [MID[0] + 0.5, 3.6, MID[2] - 0.4], azim: 0.06, pitch: 26, dist: 24, focus: [MID[0], 3.2, MID[2]] }],
  [20.9, 24.0, { tgt: [MID[0] + 0.5, 3.6, MID[2] - 0.4], azim: 0.06, pitch: 26, dist: 24, focus: [MID[0], 3.2, MID[2]] }, { tgt: [MID[0] + 0.9, 3.4, MID[2] - 0.4], azim: -0.04, pitch: 28, dist: 22, focus: [VX - 1, 3, VZ] }],
  [24.0, DUR, { tgt: [(KX + PLAQ[0]) / 2, 3.6, (KZ + PLAQ[1]) / 2], azim: 0.16, pitch: 30, dist: 30, focus: [KX, 3.5, KZ - 2] }, { tgt: [(KX + PLAQ[0]) / 2 + 0.4, 3.9, (KZ + PLAQ[1]) / 2], azim: -0.04, pitch: 36, dist: 37, focus: [KX + 1, 3.5, KZ - 4] }],
];
const IMPACTS = [[T.hit1, 0.32], [T.boltHit, 0.22], [T.slam, 0.4], [T.down, 0.34], [T.beamHit, 0.5]];
const shake = (t) => { let x = 0, y = 0; for (const [ti, A] of IMPACTS) if (t >= ti) { const e = A * Math.exp(-(t - ti) * 7); x += e * Math.sin((t - ti) * 61); y += e * Math.cos((t - ti) * 47) * 0.7; } return [x, y]; };
function cam(t) {
  const i = Math.max(0, SHOTS.findIndex(([t0, t1]) => t >= t0 && t < t1)), [t0, t1, a, b] = SHOTS[t >= DUR ? SHOTS.length - 1 : i];
  const s = shot(t0, t1, a, b, t);
  const drift = [Math.sin(t * 0.44) * 0.2, Math.sin(t * 0.6 + 1) * 0.12, Math.cos(t * 0.37) * 0.16];
  const pos = orbit(s.tgt, s.azim, s.pitch, s.dist).map((v, k) => v + drift[k]);
  return { ...s, pos };
}
const check = checkContinuity((t) => { const c = cam(t); return { pos: c.pos, tgt: c.tgt }; }, { duration: DUR, fps: 30, cuts: CUTS });
if (!check.ok) console.warn('[kn] camera path jumps', JSON.stringify(check.issues).slice(0, 400));
const LENS_BY_SHOT = [{ focusBand: 0.34, ramp: 0.32, maxBlur: 15 }, { focusBand: 0.3, ramp: 0.3, maxBlur: 16 }, { focusBand: 0.3, ramp: 0.3, maxBlur: 16 }, { focusBand: 0.36, ramp: 0.32, maxBlur: 14 },
  { focusBand: 0.34, ramp: 0.32, maxBlur: 14 }, { focusBand: 0.38, ramp: 0.34, maxBlur: 14 }, { focusBand: 0.3, ramp: 0.3, maxBlur: 16 }, { focusBand: 0.36, ramp: 0.32, maxBlur: 14 }, { focusBand: 0.46, ramp: 0.34, maxBlur: 13 }];
const shotIndex = (t) => CUTS.filter((c) => t >= c).length;
const _r = new THREE.Vector3(), _u = new THREE.Vector3();
const WIDE = new URLSearchParams(location.search).has('wide');
H.setCameraController((t, dt, ctx) => {
  const c = WIDE ? { tgt: [0, 2, 0], pos: orbit([0, 2, 0], 0.25, 42, 36), focus: [0, 2, 0] } : cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  const [sx, sy] = shake(t);
  if (sx || sy) { _r.setFromMatrixColumn(ctx.camera.matrixWorld, 0); _u.setFromMatrixColumn(ctx.camera.matrixWorld, 1); ctx.camera.position.addScaledVector(_r, sx * 0.35).addScaledVector(_u, sy * 0.35); }
  ctx.setFocus(...c.focus);
  Object.assign(ctx.post.o, LENS_BY_SHOT[shotIndex(t)]);
  ctx.fitShadow(ctx.lights, ctx.target);
});

// ---- light over time: the mood, then every practical by hand ------------------------------------------------------
const flashes = [[T.hit1, '#ffd27a', 2.6], [T.boltHit, '#c8b0ff', 2.4], [T.slam, '#ffcf7a', 2.2], [T.down, '#ff6a5a', 2.4], [T.beamHit, '#fff2d0', 4.0], [T.flood, '#ffd27a', 1.6]];
const _c = new THREE.Color();
H.onStep((t) => {
  // the mood: night, blood when he falls, gold when he swears the oath
  const blood = ramp(t, T.down, T.down + 0.3) * (1 - ramp(t, T.upAgain - 0.1, T.upAgain + 0.5));
  const oath = ramp(t, T.flood, T.flood + 0.9);
  if (oath > 0) H.mixMood('noite', 'juramento', oath * (t >= T.end ? 0.85 : 0.95));
  else H.mixMood('noite', 'sangue', blood);
  const LL = H.lampLights; if (!LL || !LL.length) return;
  const night = 1;
  // braziers: dark until lit, a fast catch with a flicker, brighter in the oath
  for (const b of BRAZ) {
    const P = LL[b.lamp]; if (!P) continue;
    const on = clamp01((t - b.t - 0.15) / 0.35), flick = 0.86 + 0.14 * Math.sin(t * 13 + b.x) * Math.sin(t * 7.3 + b.z);
    P.intensity = 7 * on * flick * (1 + 0.6 * oath) * night * (b.t <= T.gateFire + 0.3 ? 1.15 : 1);
    P.color.set(oath > 0.5 ? '#ffc070' : '#ffa860');
    glowOn(b.h.group, 0.2 + 1.6 * on * flick);
  }
  // the sword's light rides on the blade tip
  const tip = worldOf(TIP); const S = LL[L.sword];
  S.position.copy(tip); S.color.set('#ffd27a');
  const swordK = Math.max(ramp(t, T.wind, T.strike) * (1 - ramp(t, T.back, T.back + 0.8)), ramp(t, T.swordUp, T.swordUp + 0.6), 0.4 * ramp(t, T.knight + 0.6, T.knight + 1.2) * (1 - ramp(t, T.vk, T.vk + 0.6)));
  S.intensity = 9 * swordK;
  // the void's light: at his chest, swelling with each attack; on the flyers while they fly
  const V = LL[L.void]; V.color.set('#9a7aff'); V.position.set(VK.group.position.x - 0.4, 3.6, VK.group.position.z + 1.0);
  const vOn = ramp(t, T.vk, T.vk + 0.5) * (1 - ramp(t, T.vkFall, T.vkFall + 0.5));
  V.intensity = vOn * (3.5 + 3 * Math.max(ramp(t, T.cast - 0.3, T.cast) * (1 - ramp(t, T.boltHit, T.boltHit + 0.3)), ramp(t, T.vslash - 0.4, T.vslash) * (1 - ramp(t, T.down, T.down + 0.4))) + 0.6 * Math.sin(t * 5));
  const B = LL[L.bolt]; B.color.set('#b49aff');
  if (H._bolt) { B.position.copy(H._bolt); B.intensity = 8; } else B.intensity = 0;
  // impact flashes
  const F = LL[L.flash]; let fk = 0, fcol = '#ffffff';
  for (const [ti, col, k] of flashes) if (t >= ti) { const e = k * Math.exp(-(t - ti) * 5); if (e > fk) { fk = e; fcol = col; } }
  F.intensity = 6 * fk; F.color.set(fcol);
  if (t < T.boltHit + 0.6 && t >= T.hit1) F.position.set(VX - 1, 3.2, VZ + 1.2);
  if (t >= T.boltHit && t < T.slam) { const p = LAT.group.position; F.position.set(p.x, 2.8, p.z + 0.8); }
  if (t >= T.slam && t < T.down) F.position.set(KX + DIRX * 2, 1.4, KZ + DIRZ * 2 + 1);
  if (t >= T.down && t < T.flood) { const p = KN.group.position; F.position.set(p.x + 0.5, 3, p.z + 1); }
  if (t >= T.flood && t < T.beamHit) { const p = KN.group.position; F.position.set(p.x, 6, p.z + 0.5); }
  if (t >= T.beamHit) F.position.set(VX, 2.5, VZ + 1.2);
  // the oath's sun behind him, and the plaque's own warmth
  const Su = LL[L.sun]; Su.color.set('#ffcc80'); Su.position.set(KX - 0.6, 5.5, KZ - 1.4);
  Su.intensity = 4.5 * ramp(t, T.sun, T.sun + 0.8) + 2 * ramp(t, T.laurel, T.laurel + 0.4) * (1 - ramp(t, CUTS[6] - 0.2, CUTS[6]));
  glowOn(SUN.group, 0.75 * ramp(t, T.sun, T.sun + 0.5)); glowOn(LAUREL.group, 1.8); glowOn(LAT.group, 1.8); SLABS.forEach((h) => glowOn(h.group, 1.6 * (1 - ramp(t, T.slam + 0.8, T.slam + 1.6)) + 0.3));
  glowOn(PLAQUE.group, 0.8 + 0.8 * ramp(t, T.plaque + 0.4, T.plaque + 1.2));
});

// ---- titles and the score -------------------------------------------------------------------------------------------
const titles = createTitles(H, { day: DAY, cue: { golpe: T.golpe, postura: T.postura, muralha: T.muralha, bastiao: T.bastiao, juramento: T.juramento, end: T.end } });
H.onStep((t) => titles.update(t));
H.onRestart(() => titles.update(0));
H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));
H.spots.duel = [0, 0.4]; H.spots.plaque = PLAQ;
H.start();
