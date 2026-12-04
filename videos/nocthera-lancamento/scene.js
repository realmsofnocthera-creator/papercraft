// Realms of Nocthera — trailer de lançamento (19.12.2026), papercraft pop-up, 42 s, 1920x1080 @ 30 fps.
//
// PAPER SPEC
// BRIEF    dark-fantasy MMORPG "Realms of Nocthera": launch trailer, 30-45 s. Lore from the game repo: Yggdrasil and its
//          worlds, the absent gods, the Chaos Zone (vampires, cultists, the Void Knight, plague rats), six peoples
//          (Humano, Anão, Elfo, Orc, Vampiro, Draconiano) and six vocations (Cavaleiro, Bárbaro, Feiticeiro, Profeta,
//          Bandido, Samurai). Key art (public/images): a violet night, a golden world tree, a red-caped knight, a blood-red
//          moon behind a gothic castle, crimson trees. The mark: the orange-gold ouroboros dragon (simbolo-nocthera).
// SUBJECT  one pop-up night world, travelled in five shots: the golden tree rises; the blood moon and the castle rise;
//          six heroes rise one by one along the old road; a knight faces the Void Knight; the dragon mark rises.
// STOCK    cardstock, quiet fibre; cream stock multiplied under everything.
// PALETTE  ground lilac-slate #a49aac / #8b8197, moss wash #7f8569, road #d9cfc0; lead: violet #5c4b8c / #3d3166 and
//          gold #e3a83c / #f4cf73; accents crimson #b0302c / #7a1f24 and cream #efe2c4; ink #2a1d26; shadows navy-violet.
// LIGHT    custom moods: 'ygg' (lilac moon, violet fill, golden lit panes), 'caos' (blood-moon key #ff9a86, crimson
//          haze), 'aurora' (warm low key, cool fill: hope), blended at the cuts; braziers are lamps.
// LENS     fov 26, pitch 36-50, per-shot focus on the subject, max blur 16 px @1080.
// FORMAT   1920x1080, 30 fps, 42 s (14 bars at 80 bpm, cuts on bars: 9, 18, 27, 33).
// GROUND   printed slate paper, moss washes, an old stone road (torn band + cobbles), a golden rune circle round the
//          tree, cracked crimson earth round the castle.
// LAYOUT   grove (0, 0) -> road east to the heroes' camp (22..48, -14) and west to the castle gate (-32, -33); moon flat
//          behind the castle closes the top of shot 2.
// MOTION   cue-driven rises (H.fold), the far rows raised silently before their shot; one committed camera move per shot.
// LIFE     golden motes + fireflies at the tree, crimson leaves, bats over the castle, embers at the braziers, bursts.
// TYPES    crosses (trees), half crosses (figures: front + profile), layered flats (castle, moon, bushes), prism folds
//          (towers), cards with holes (arches, gate), laminated cutout (the user's own dragon mark).
// SOUND    warm flaps + a composed felt piano in D minor (paper-music), resolving to D major on the mark.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, prismFold, imageCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { checkContinuity, smootherstep } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness, MOODS } from './harness.js';
import { SCORE } from './score.js';
import { createTitles, preloadFonts } from './titles.js';

// ---- palette ------------------------------------------------------------------------------------------------------
const C = {
  ground: '#b3abb5', groundDark: '#9d94a3', moss: '#8d8f78', road: '#d9cfc0', roadDark: '#a99c8e',
  gold: '#e3a83c', goldL: '#f4cf73', goldD: '#b06c22', violet: '#5c4b8c', violetD: '#3d3166', lilac: '#9c8cc4',
  crimson: '#b0302c', crimsonD: '#7a1f24', blood: '#c9413a', cream: '#efe2c4', ink: '#2a1d26',
  stone: '#9d93a3', stoneD: '#6c6276', bark: '#6b4a3a', barkL: '#94694f', leaf: '#5f7046', leafD: '#45543a',
  steel: '#bcc2cc', steelD: '#7f8794', skin: '#efcfae', skinD: '#d7ad88',
};
const sh = P2.shade, mix = P2.mix, D = P2.draw2;

// ---- moods (this world's own light) -------------------------------------------------------------------------------
const moods = {
  ...MOODS,
  ygg: { key: '#e6def6', ki: 2.5, dir: [-0.8, 0.66, 0.5], fill: '#a49ac4', fi: 0.8, sky: '#857aa8', skyG: '#2e2a3c', si: 0.7, leak: '#3a2c6e', wrap: 0.4, glow: 1.5, lamp: 5,
    post: { exposure: 1.0, tint: [1.01, 0.99, 1.01], saturation: 1.0, haze: '#2a2446', hazeStart: 26, hazeEnd: 85, hazeAmount: 0.65, vignette: 0.15, vignetteColor: '#100a24', shadowTint: '#1c1448', shadowLift: 0.04 } },
  caos: { key: '#ffaa94', ki: 2.5, dir: [-0.82, 0.55, 0.45], fill: '#7a5a92', fi: 0.8, sky: '#7c4a60', skyG: '#2a1020', si: 0.75, leak: '#561032', wrap: 0.4, glow: 1.7, lamp: 6,
    post: { exposure: 1.0, tint: [1.04, 0.975, 0.99], saturation: 1.0, haze: '#3a0c22', hazeStart: 24, hazeEnd: 80, hazeAmount: 0.75, vignette: 0.2, vignetteColor: '#1a0610', shadowTint: '#2a0a24', shadowLift: 0.04 } },
  aurora: { key: '#ffc896', ki: 3.0, dir: [-0.85, 0.52, 0.5], fill: '#9a96d4', fi: 0.95, sky: '#ffd9bd', skyG: '#5e5070', si: 0.5, leak: '#6a3a62', wrap: 0.35, glow: 0.9, lamp: 3,
    post: { exposure: 0.92, tint: [1.02, 0.99, 0.985], saturation: 1.02, haze: '#b88a88', hazeStart: 34, hazeEnd: 100, hazeAmount: 0.35, vignette: 0.1, vignetteColor: '#22102a', shadowTint: '#3a1a3a', shadowLift: 0.03 } },
};

const H = createHarness({
  ground: C.ground, bounds: { x0: -74, x1: 76, z0: -82, z1: 42 }, autoOpen: false, roam: true, crossTurn: 40, moods, mood: 'ygg',
  view: { pitch: 46, dist: 60, target: [0, 3, -2] }, lens: { maxBlur: 16 }, light: { leak: '#36287a' },
});
const THREE = H.THREE;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });
const GROUPS = { grove: [], groveFar: [], castle: [], castleRise: [], camp: [], heroes: [], clash: [], logo: [], fill: [] };
const put = (key, h) => { GROUPS[key].push(h); return h; };

// ---- the road and the regions -------------------------------------------------------------------------------------
const ROAD = P2.pathLine([[78, -4], [60, -6], [44, -6], [30, -4], [18, 2], [8, 9], [-4, 9], [-14, 3], [-22, -8], [-28, -20], [-32, -30], [-33, -40]]);
const GROVE = [0, -2], CASTLE = [-36, -46], GATE = [-32, -33], CAMP = [34, -15], LOGO = [0, 15];
const keepOut = [];
const mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => ROAD.dist(x, z) > 2.6 + m && keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const nearCastle = (x, z) => Math.hypot(x - CASTLE[0], (z - CASTLE[1]) * 0.8) < 30;

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  washes([C.groundDark, C.moss, C.moss, '#a79fb4', '#c2bab9']);
  // cracked crimson earth round the castle: torn layers, darker toward the walls, crack lines
  const blob = (cx, cz, rx, rz, n = 36, j = 0.12) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, w = 1 + j * Math.sin(a * 3 + cx) + j * 0.7 * Math.sin(a * 7 + cz); return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; });
  torn(blob(CASTLE[0], CASTLE[1] + 4, 30, 22), P2.rgba('#6e4a62', 0.75));
  torn(blob(CASTLE[0], CASTLE[1] + 2, 21, 15), P2.rgba('#5a2c44', 0.8));
  torn(blob(CASTLE[0], CASTLE[1], 13, 9), P2.rgba('#4a1c34', 0.75));
  for (let k = 0; k < 140; k++) {
    let x = CASTLE[0] + (rnd() - 0.5) * 50, z = CASTLE[1] + 4 + (rnd() - 0.5) * 36;
    if (Math.hypot(x - CASTLE[0], (z - CASTLE[1] - 4) * 1.35) > 27) continue;
    g.strokeStyle = P2.rgba(rnd() < 0.3 ? '#d0503e' : '#2a0e1c', rnd() < 0.3 ? 0.55 : 0.6); g.lineWidth = 0.1 * ppu; g.beginPath(); g.moveTo(X(x), Z(z));
    for (let s = 0; s < 4; s++) { x += (rnd() - 0.5) * 2.2; z += (rnd() - 0.5) * 1.6; g.lineTo(X(x), Z(z)); }
    g.stroke();
  }
  // the golden rune circle round Yggdrasil, and roots printed into the page
  torn(blob(GROVE[0], GROVE[1] + 1, 15, 11, 40, 0.06), P2.rgba('#8a7fa8', 0.55));
  for (const [r, w, col] of [[10.5, 0.32, C.goldD], [10.5, 0.14, C.goldL], [8.6, 0.18, C.goldD]]) {
    g.strokeStyle = col; g.lineWidth = w * ppu; g.beginPath(); g.ellipse(X(GROVE[0]), Z(GROVE[1] + 1), r * ppu, r * 0.78 * ppu, 0, 0, 6.283); g.stroke();
  }
  g.fillStyle = C.goldL;
  for (let k = 0; k < 28; k++) {   // runes between the rings: little cut glyphs of three strokes
    const a = k / 28 * 6.283, cx = GROVE[0] + Math.cos(a) * 9.55, cz = GROVE[1] + 1 + Math.sin(a) * 9.55 * 0.78;
    g.save(); g.translate(X(cx), Z(cz)); g.rotate(a + Math.PI / 2); g.strokeStyle = C.goldD; g.lineWidth = 0.12 * ppu; g.beginPath();
    const s = 0.32 * ppu; g.moveTo(-s, s); g.lineTo(0, -s); g.lineTo(s * (k % 2 ? 1 : 0.2), s); if (k % 3) { g.moveTo(-s * 0.6, 0); g.lineTo(s * 0.6, 0); } g.stroke(); g.restore();
  }
  for (let k = 0; k < 9; k++) {   // roots: tapered dark strokes out of the trunk
    const a = k / 9 * 6.283 + 0.3; let x = GROVE[0], z = GROVE[1];
    g.strokeStyle = P2.rgba(sh(C.bark, -0.25), 0.7); g.lineCap = 'round';
    for (let s = 0; s < 6; s++) { const nx = x + Math.cos(a + Math.sin(s * 1.7 + k) * 0.4) * 1.3, nz = z + Math.sin(a + Math.sin(s + k) * 0.4) * 1.0; g.lineWidth = (0.7 - s * 0.1) * ppu; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(nx), Z(nz)); g.stroke(); x = nx; z = nz; }
  }
  // the old stone road: a torn pale band, a worn darker edge, cobbles in rows
  torn(bandOf(ROAD.pts, 2.3), '#c2b6aa');
  torn(bandOf(ROAD.pts, 1.85), C.road);
  for (let i = 0; i < ROAD.pts.length - 1; i += 1) {
    const [x0, z0] = ROAD.pts[i], [x1, z1] = ROAD.pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / L, tz = (z1 - z0) / L;
    for (let s = 0; s < L; s += 0.75) for (let c = -1.4; c <= 1.41; c += 0.7) {
      const x = x0 + tx * s - tz * (c + (rnd() - 0.5) * 0.2), z = z0 + tz * s + tx * (c + (rnd() - 0.5) * 0.2);
      if (rnd() < 0.18) continue;
      g.fillStyle = rnd() < 0.5 ? P2.rgba(C.roadDark, 0.55) : P2.rgba('#efe6da', 0.6);
      g.beginPath(); g.ellipse(X(x), Z(z), 0.3 * ppu, 0.22 * ppu, Math.atan2(tz, tx), 0, 6.283); g.fill();
    }
  }
  line(ROAD.pts, 0.12, P2.rgba(sh(C.road, -0.35), 0.35));
  // the camp: a trodden pale clearing with a fire ring
  torn(blob(CAMP[0], CAMP[1] + 1, 15, 6, 30, 0.1), P2.rgba('#b9ac9c', 0.6));
  drifts((x, y) => {   // moss ticks and tiny violet / gold flowers gathered in drifts
    if (rnd() < 0.78) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#5f6a4a' : '#7d7a5a', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 5); g.stroke(); }
    else { g.fillStyle = rnd() < 0.55 ? '#b9a6e0' : '#e8b85a'; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2, y + Math.sin(t) * 2, 1.5, 0, 7); g.fill(); } }
  });
});

// ---- helpers for prints -----------------------------------------------------------------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
const peak = (w, h, lean = 0.15) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.7)) * (0.95 + 0.05 * Math.sin(t * 11))]); } p.push([-w / 2, 0]); return p; };
const stonePrint = (col, { moss = true } = {}) => (P) => {
  P.gradient(sh(col, 0.12), sh(col, -0.14), 0.4);
  P.marks('brick', { color: sh(col, -0.45), alpha: 0.55, size: 0.12 });
  P.marks('dot', { color: sh(col, 0.4), alpha: 0.35, size: 0.03, density: 0.4 });
  if (moss) P.layer((g) => { const { box } = P; g.fillStyle = C.leaf; for (let k = 0; k < 7; k++) { const x = box.x0 + box.w * (k + 0.5) / 7; g.beginPath(); g.ellipse(x, box.y0 + box.h * (0.04 + 0.06 * Math.sin(k * 2.3)), box.w * 0.09, box.h * 0.07, 0, 0, 6.283); g.fill(); } }, C.leaf);
  P.innerShade(sh(col, -0.6), { alpha: 0.4, blurPx: 8 });
};

// ---- the pieces ---------------------------------------------------------------------------------------------------
// Yggdrasil: a slotted cross, ~18 tall. Roots and a twisting trunk, six limbs, a violet crown in lobes and ~40 golden
// leaves that glow at night (lit panes), a few crimson accents: the tree of the key art, cut in paper.
function yggdrasil() {
  const W = 17, Ht = 19, r = P2.rng(5);
  const lobes = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.06 + 0.88 * i / 10); return [Math.cos(a) * W * 0.4 * (0.9 + r() * 0.15), Ht * 0.63 + Math.sin(a) * Ht * 0.24 * (0.85 + r() * 0.2), W * (0.15 + r() * 0.05)]; });
  lobes.push([0, Ht * 0.66, W * 0.26], [-W * 0.18, Ht * 0.58, W * 0.2], [W * 0.2, Ht * 0.58, W * 0.2]);
  const leaves = []; const rl = P2.rng(9);
  for (let k = 0; k < 60; k++) { const [lx, ly, lr] = lobes[k % lobes.length]; const a = rl() * 6.283, d = Math.sqrt(rl()) * lr * 0.8; leaves.push([lx + Math.cos(a) * d, ly + Math.sin(a) * d * 0.8, 0.85 + rl() * 0.5, rl() * 6.283, k % 9 === 0 ? 'c' : k % 3 === 0 ? 'l' : 'g']); }
  const draw = (g, ink) => {
    g.fillStyle = ink('#8a7488');   // trunk and roots: pale silver-lilac bark
    D.poly(g, [[-3.2, 0], [-1.6, 0.9], [-1.1, 3], [-1.3, 6], [-0.8, 9], [-1.0, 11.5], [1.0, 11.5], [0.9, 9], [1.4, 6], [1.2, 3], [1.7, 0.9], [3.4, 0], [1.2, 0.35], [0, 0.6], [-1.2, 0.35]]);
    for (const [s, a] of [[-1, 0.7], [1, 0.75], [-1, 1.15], [1, 1.2], [-1, 0.35], [1, 0.4]]) P2.fillLimb(g, s * 0.3, 8 + a * 1.5, s * W * 0.14, 10 + a * 2.6, s * W * 0.34, 10.5 + a * 3.4, 1.0, 0.35);
    g.fillStyle = ink('#5e4c94'); for (const [lx, ly, lr] of lobes) D.ell(g, lx, ly, lr, lr * 0.82);
    g.fillStyle = ink(C.goldD); for (const [lx, ly, lr] of lobes) D.ell(g, lx - lr * 0.1, ly + lr * 0.1, lr * 0.74, lr * 0.62);
    g.fillStyle = ink(C.gold); for (const [lx, ly, lr] of lobes) D.ell(g, lx - lr * 0.2, ly + lr * 0.22, lr * 0.46, lr * 0.38);
    g.fillStyle = ink(C.goldL, 'print'); D.rect(g, -0.3, 1.2, 0.18, 8, 0.08); D.rect(g, 0.45, 2.5, 0.14, 6, 0.07); D.rect(g, -0.75, 0.6, 0.12, 4, 0.05);
    for (const [lx, ly, s, a, kind] of leaves) { g.fillStyle = ink(kind === 'c' ? C.crimson : kind === 'l' ? C.goldL : '#8c78c8'); P2.fillLeaf(g, lx, ly, s, a); }
  };
  const [pts] = P2.drawnPiece(draw, { w: W + 1, h: Ht + 0.5, res: 36, name: 'yggdrasil' });
  const paint = (P) => {
    P.parts((g, ink) => draw(g, ink));
    P.marks('tick', { color: sh(C.violetD, -0.3), alpha: 0.25, size: 0.02, angle: 0.8, region: { ...P.box, y0: P.box.y0 + P.box.h * 0.45 } });
    P.glow((g) => { g.fillStyle = '#fff'; for (const [lx, ly, s, a, kind] of leaves) if (kind === 'l') P2.fillLeaf(g, lx, ly, s * 0.82, a); g.fillStyle = 'rgba(255,255,255,0.28)'; for (const [lx, ly, lr] of lobes) D.ell(g, lx - lr * 0.2, ly + lr * 0.22, lr * 0.46, lr * 0.38); });
    P.innerShade('#1a1030', { alpha: 0.35, blurPx: 10 });
  };
  return [pts, paint];
}
// crimson tree of the key art (cross): dark twisted trunk, a crown of crimson leaf clusters
function crimsonTree(h = 8) {
  const r = P2.rng(Math.floor(rnd() * 1e6)), w = h * 0.8, lobes = Array.from({ length: 6 }, (_, i) => [(i / 5 - 0.5) * w * 0.7, h * (0.62 + 0.14 * Math.sin(i * 2.1)), w * (0.2 + r() * 0.06)]);
  const draw = (g, ink) => {
    g.fillStyle = ink('#3e2a2e'); D.poly(g, [[-h * 0.1, 0], [-h * 0.05, h * 0.3], [-h * 0.12, h * 0.6], [h * 0.02, h * 0.62], [h * 0.06, h * 0.3], [h * 0.11, 0]]);
    g.fillStyle = ink('#94282c'); for (const [x, y, rr] of lobes) D.ell(g, x, y, rr, rr * 0.8);
    g.fillStyle = ink('#c8463a'); for (const [x, y, rr] of lobes) for (let k = 0; k < 4; k++) P2.fillLeaf(g, x + Math.cos(k * 1.7) * rr * 0.45, y + Math.sin(k * 1.7) * rr * 0.4, rr * 0.55, k * 1.6 + x);
    g.fillStyle = ink('#f0866a'); for (const [x, y, rr] of lobes) { P2.fillLeaf(g, x - rr * 0.2, y + rr * 0.25, rr * 0.4, 0.6); P2.fillLeaf(g, x + rr * 0.3, y - rr * 0.1, rr * 0.32, 2.2); }
    g.fillStyle = ink(C.goldL, 'print'); for (const [x, y, rr] of lobes) D.ell(g, x + rr * 0.1, y + rr * 0.05, rr * 0.08, rr * 0.08);
  };
  return P2.drawnPiece(draw, { w: w * 1.3, h: h * 1.05, res: 40, name: 'crimson tree' });
}
// a bare dead tree of the Chaos Zone (cross): branching dark limbs, a few crimson leaves still hanging
function deadTree(h = 7) {
  const seed = Math.floor(rnd() * 1e6);
  const draw = (g, ink) => {
    const r = P2.rng(seed);
    g.fillStyle = ink('#3a2a34');
    const limb = (x, y, a, L, wd, d) => { const x1 = x + Math.sin(a) * L, y1 = y + Math.cos(a) * L; D.poly(g, [[x - wd, y], [x + wd, y], [x1 + wd * 0.5, y1], [x1 - wd * 0.5, y1]]); D.ell(g, x1, y1, wd * 0.5, wd * 0.5); if (d > 0) { limb(x1, y1, a - 0.5 - r() * 0.3, L * 0.68, wd * 0.6, d - 1); limb(x1, y1, a + 0.45 + r() * 0.3, L * 0.62, wd * 0.6, d - 1); } };
    limb(0, 0, 0, h * 0.38, h * 0.07, 3);
    g.fillStyle = ink(C.crimson); for (let k = 0; k < 6; k++) P2.fillLeaf(g, (r() - 0.5) * h * 0.7, h * (0.55 + r() * 0.35), h * 0.08, r() * 6);
  };
  return P2.drawnPiece(draw, { w: h * 1.2, h: h * 1.1, res: 40, name: 'dead tree' });
}
const bush = (col, w = between(4, 6)) => layeredCard([
  { pts: P2.roughen(mound(w, w * 0.45, 6, 0.22), rnd), paint: (P) => { P.gradient(sh(col, 0.05), sh(col, -0.2), 0.5); P.marks('leaf', { color: sh(col, -0.35), alpha: 0.55, size: 0.16 }); P.innerShade(sh(col, -0.6), { alpha: 0.35, blurPx: 8 }); } },
  { pts: P2.roughen(mound(w * 0.72, w * 0.3, 5, 0.16), rnd), paint: (P) => { P.gradient(sh(col, 0.32), sh(col, 0.05), 0.5); P.marks('leaf', { color: sh(col, -0.15), alpha: 0.6, size: 0.18 }); P.marks('dot', { color: C.goldL, alpha: 0.9, size: 0.06, density: 0.25 }); P.innerShade(sh(col, -0.5), { alpha: 0.3, blurPx: 8 }); }, z: 0.4 },
], { paper: H.paper, thickness: 0.08, edgeWidth: 0.08, pxPerUnit: 36 * RES, effects: 1, seed: Math.floor(rnd() * 1e5) });
const K = {
  arch: () => { const w = between(4.2, 5.2), h = w * 1.25; const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.86], [w * 0.36, h], [-w * 0.3, h * 0.97], [-w / 2, h * 0.8]];
    const hole = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; hole.push([Math.cos(a) * w * 0.27, h * 0.48 + Math.sin(a) * w * 0.27]); } hole.push([-w * 0.27, 0.35], [w * 0.27, 0.35]);
    return [pts, stonePrint(C.stone), [hole.reverse()]]; },
  pillar: () => { const h = between(2.8, 4.8), w = 1.3; return [[[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.85], [w * 0.1, h], [-w * 0.2, h * 0.9], [-w / 2, h * 0.95]], (P) => { stonePrint(C.stone, { moss: false })(P); P.marks('stripe', { color: sh(C.stone, -0.3), alpha: 0.4, size: 0.18 }); }]; },
  banner: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4a3a32'); D.rect(g, -0.08, 0, 0.16, 5.4, 0.05); D.ell(g, 0, 5.45, 0.18, 0.18);
    g.fillStyle = ink(C.crimson); D.poly(g, [[-0.06, 5.1], [1.5, 5.1], [1.5, 2.5], [0.72, 2.9], [-0.06, 2.5]]);
    g.fillStyle = ink(C.goldD); D.rect(g, -0.06, 4.9, 1.56, 0.12);
    g.fillStyle = ink(C.gold, 'print'); D.rect(g, 0.64, 3.4, 0.14, 1.2); D.rect(g, 0.36, 4.0, 0.7, 0.14);
  }, { w: 1.8, h: 5.7, name: 'banner' }),
  runestone: () => { const h = between(2.4, 3.2), w = h * 0.55; const pts = P2.roughen([[-w / 2, 0], [w / 2, 0], [w * 0.46, h * 0.8], [0, h], [-w * 0.46, h * 0.8]], rnd);
    return [pts, (P) => { stonePrint(C.stoneD, { moss: true })(P); P.glow((g) => { g.strokeStyle = '#fff'; g.lineWidth = w * 0.06; g.beginPath(); g.moveTo(-w * 0.15, h * 0.3); g.lineTo(0, h * 0.65); g.lineTo(w * 0.15, h * 0.3); g.moveTo(-w * 0.18, h * 0.47); g.lineTo(w * 0.18, h * 0.47); g.stroke(); }); P.draw((g) => { g.strokeStyle = C.goldL; g.lineWidth = w * 0.06; g.beginPath(); g.moveTo(-w * 0.15, h * 0.3); g.lineTo(0, h * 0.65); g.lineTo(w * 0.15, h * 0.3); g.moveTo(-w * 0.18, h * 0.47); g.lineTo(w * 0.18, h * 0.47); g.stroke(); }); }]; },
  mushrooms: () => { const caps = [[-0.7, 1.2, 0.55], [0.35, 1.7, 0.7], [1.0, 0.9, 0.42]];
    const draw = (g, ink) => { g.fillStyle = ink(C.cream); for (const [x, y] of caps) D.rect(g, x - 0.12, 0, 0.24, y, 0.08); g.fillStyle = ink(C.violet); for (const [x, y, r] of caps) D.poly(g, Array.from({ length: 12 }, (_, i) => [x + Math.cos(Math.PI * i / 11) * r, y - 0.05 + Math.sin(Math.PI * i / 11) * r * 0.75])); g.fillStyle = ink(C.goldL, 'print'); for (const [x, y, r] of caps) { D.ell(g, x - r * 0.35, y + r * 0.3, r * 0.13, r * 0.11); D.ell(g, x + r * 0.3, y + r * 0.4, r * 0.1, r * 0.09); } };
    const [pts] = P2.drawnPiece(draw, { w: 3.0, h: 2.4, name: 'mushrooms' });
    return [pts, (P) => { P.parts((g, ink) => draw(g, ink)); P.glow((g) => { g.fillStyle = '#fff'; for (const [x, y, r] of caps) { D.ell(g, x - r * 0.35, y + r * 0.3, r * 0.13, r * 0.11); D.ell(g, x + r * 0.3, y + r * 0.4, r * 0.1, r * 0.09); } }); P.innerShade('#1a1030', { alpha: 0.3, blurPx: 6 }); }]; },
  crystals: (col = C.lilac) => P2.drawnPiece((g, ink) => {
    for (const [x, hh, a, c] of [[-0.6, 1.6, -0.3, sh(col, -0.2)], [0.5, 1.9, 0.25, sh(col, -0.1)], [0, 2.6, 0, col], [-0.2, 1.2, -0.6, sh(col, 0.15)], [0.8, 1.1, 0.6, sh(col, 0.1)]]) {
      g.fillStyle = ink(c); g.save(); g.translate(x, 0); g.rotate(-a); D.poly(g, [[-0.28, 0], [0.28, 0], [0.3, hh * 0.78], [0, hh], [-0.3, hh * 0.78]]); g.fillStyle = ink(sh(c, 0.35), 'print'); D.poly(g, [[0, 0.1], [0.24, 0.1], [0.26, hh * 0.76], [0, hh * 0.96]]); g.restore();
    }
  }, { w: 3.4, h: 3.0, name: 'crystals' }),
  rock: () => { const w = between(3, 4.4); return [P2.roughen(mound(w, w * 0.6, 4, 0.12), rnd), (P) => { P.gradient(sh(C.stone, 0.15), sh(C.stone, -0.15), 0.4); P.layer((g) => { const { box } = P; g.fillStyle = sh(C.stone, -0.22); g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0); g.lineTo(box.x1, box.y0); g.lineTo(box.x1, box.y1); g.lineTo(box.x0 + box.w * 0.45, box.y1); g.closePath(); g.fill(); }, sh(C.stone, -0.22)); P.marks('dot', { color: C.leaf, alpha: 0.6, size: 0.05, density: 0.3 }); P.innerShade(sh(C.stone, -0.6), { alpha: 0.35, blurPx: 8 }); }]; },
  grave: () => { const h = between(1.8, 2.5), w = h * 0.6; return [[[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.7], ...Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI * (i + 1) / 10) * w / 2, h * 0.7 + Math.sin(Math.PI * (i + 1) / 10) * w * 0.5]), [-w / 2, h * 0.7]],
    (P) => { stonePrint('#7f7486', { moss: true })(P); P.draw((g) => { g.fillStyle = sh('#7f7486', -0.4); g.fillRect(-w * 0.06, h * 0.35, w * 0.12, h * 0.4); g.fillRect(-w * 0.22, h * 0.58, w * 0.44, w * 0.1); }); }]; },
  spikes: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#2e2430'); D.rect(g, -2.4, 0.5, 4.8, 0.22); D.rect(g, -2.4, 1.4, 4.8, 0.18); for (let k = 0; k < 7; k++) { const x = -2.2 + k * 0.73; D.rect(g, x - 0.09, 0, 0.18, 2.1); D.poly(g, [[x - 0.2, 2.05], [x + 0.2, 2.05], [x, 2.6]]); } g.fillStyle = ink(C.crimson, 'print'); for (let k = 0; k < 7; k++) D.ell(g, -2.2 + k * 0.73, 1.49, 0.08, 0.08); }, { w: 5.2, h: 2.7, name: 'spikes' }),
  brazier: (fire = '#ffb44a') => { const draw = (g, ink) => { g.fillStyle = ink('#3a2e2a'); D.poly(g, [[-0.5, 0], [0.5, 0], [0.12, 1.6], [-0.12, 1.6]]); D.poly(g, [[-0.7, 1.55], [0.7, 1.55], [0.55, 2.0], [-0.55, 2.0]]); g.fillStyle = ink(fire); P2.fillLeaf(g, 0, 2.4, 1.0, Math.PI / 2); g.fillStyle = ink('#fff0b0'); P2.fillLeaf(g, 0.05, 2.25, 0.55, Math.PI / 2); };
    const [pts] = P2.drawnPiece(draw, { w: 1.6, h: 3.0, name: 'brazier' });
    return [pts, (P) => { P.parts((g, ink) => draw(g, ink)); P.glow((g) => { g.fillStyle = '#fff'; P2.fillLeaf(g, 0, 2.4, 1.0, Math.PI / 2); }); }]; },
  tent: (col) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(col); D.poly(g, [[-2.2, 0], [2.2, 0], [0.1, 3.2], [-0.1, 3.2]]); g.fillStyle = ink(sh(col, -0.3)); D.poly(g, [[-0.6, 0], [0.6, 0], [0, 1.9]]); g.fillStyle = ink(C.cream, 'print'); D.rect(g, -2.2, 0.35, 4.4, 0.16); g.fillStyle = ink('#5a4030'); D.rect(g, -0.07, 3.0, 0.14, 0.8); g.fillStyle = ink(C.gold); D.poly(g, [[0.05, 3.5], [0.9, 3.65], [0.05, 3.8]]); }, { w: 4.6, h: 4.0, name: 'tent' }),
  barrel: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a4a30'); D.rect(g, -0.6, 0, 1.2, 1.6, 0.25); g.fillStyle = ink('#3a2e2a', 'print'); D.rect(g, -0.6, 0.3, 1.2, 0.12); D.rect(g, -0.6, 1.2, 1.2, 0.12); g.fillStyle = ink(sh('#7a4a30', 0.25), 'print'); D.rect(g, -0.3, 0.05, 0.08, 1.5); }, { w: 1.4, h: 1.7, name: 'barrel' }),
  rack: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a4030'); D.rect(g, -1.4, 0, 0.2, 2.2); D.rect(g, 1.2, 0, 0.2, 2.2); D.rect(g, -1.4, 1.8, 2.8, 0.18); g.fillStyle = ink(C.steel); for (const x of [-0.8, -0.2, 0.4, 0.95]) { D.rect(g, x - 0.06, 0.2, 0.12, 2.3); D.poly(g, [[x - 0.06, 2.5], [x + 0.06, 2.5], [x, 2.75]]); } g.fillStyle = ink(C.goldD); for (const x of [-0.8, -0.2, 0.4, 0.95]) D.rect(g, x - 0.2, 0.75, 0.4, 0.1); }, { w: 3.2, h: 2.9, name: 'rack' }),
  campfire: () => { const draw = (g, ink) => { g.fillStyle = ink('#6a5a54'); for (let k = 0; k < 6; k++) D.ell(g, -1 + k * 0.4, 0.2, 0.26, 0.22); g.fillStyle = ink('#5a3a28'); D.poly(g, [[-0.9, 0.2], [0.9, 0.7], [0.8, 0.9], [-1.0, 0.4]]); D.poly(g, [[0.9, 0.2], [-0.9, 0.7], [-0.8, 0.9], [1.0, 0.4]]); g.fillStyle = ink('#e8642c'); P2.fillLeaf(g, 0, 1.4, 1.4, Math.PI / 2); g.fillStyle = ink('#ffb44a'); P2.fillLeaf(g, -0.15, 1.25, 0.9, Math.PI / 2 + 0.15); g.fillStyle = ink('#fff0b0'); P2.fillLeaf(g, 0.05, 1.05, 0.5, Math.PI / 2); };
    const [pts] = P2.drawnPiece(draw, { w: 2.6, h: 2.3, name: 'campfire' });
    return [pts, (P) => { P.parts((g, ink) => draw(g, ink)); P.glow((g) => { g.fillStyle = '#fff'; P2.fillLeaf(g, 0, 1.4, 1.3, Math.PI / 2); }); }]; },
  rat: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6f7462'); D.ell(g, 0, 0.45, 0.7, 0.4); D.ell(g, 0.65, 0.55, 0.35, 0.28); D.poly(g, [[0.85, 0.45], [1.25, 0.42], [0.9, 0.62]]); g.fillStyle = ink('#9a8a86'); D.ell(g, 0.55, 0.85, 0.12, 0.15); g.fillStyle = ink('#4a4e40'); D.poly(g, [[-0.6, 0.35], [-1.5, 0.1], [-1.55, 0.2], [-0.6, 0.5]]); D.rect(g, -0.4, 0, 0.14, 0.2); D.rect(g, 0.3, 0, 0.14, 0.2); g.fillStyle = ink('#ff4a3a', 'print'); D.ell(g, 0.78, 0.62, 0.06, 0.06); g.fillStyle = ink('#9fb06a', 'print'); D.ell(g, -0.1, 0.55, 0.12, 0.1); D.ell(g, 0.2, 0.35, 0.1, 0.08); }, { w: 3.0, h: 1.1, name: 'rat' }),
};

// ---- figures: a frontal card with a profile card slotted behind it (a half cross, 'T') ------------------------------
// Toy proportions (head ~22 % of the height), a readable face, the costume as layered parts; the profile is the side
// view in darker tones. Each figure is designed from the game's race and vocation text.
function figure(o) {
  const s = o.h / 5, sk = o.skin, sideTone = (c) => sh(c, -0.08);
  const front = (g, ink) => {
    g.save(); g.scale(s * (o.wide || 1), s);
    if (o.cape) { g.fillStyle = ink(o.cape); D.poly(g, [[-0.95, 3.2], [0.95, 3.2], [1.3, 0.55], [0.4, 0.75], [-0.4, 0.6], [-1.3, 0.75]]); }
    if (o.tail) { g.fillStyle = ink(o.tail); D.poly(g, [[0.3, 1.5], [0.7, 1.4], [1.7, 0.4], [2.1, 0.55], [1.9, 0.25], [1.5, 0.15], [0.3, 1.2]]); }
    if (o.robe) { g.fillStyle = ink(o.robe); D.poly(g, [[-0.7, 3.2], [0.7, 3.2], [1.05, 0.1], [-1.05, 0.1]]); g.fillStyle = ink(sh(o.robe, -0.25)); D.rect(g, -1.05, 0, 2.1, 0.32, 0.08); }
    else {
      g.fillStyle = ink(o.legs); D.rect(g, -0.48, 0.3, 0.38, 1.45, 0.08); D.rect(g, 0.1, 0.3, 0.38, 1.45, 0.08);
      g.fillStyle = ink(o.boots); D.rect(g, -0.55, 0, 0.48, 0.5, 0.1); D.rect(g, 0.07, 0, 0.48, 0.5, 0.1);
    }
    g.fillStyle = ink(o.body); D.rect(g, -0.66, 1.5, 1.32, 1.85, 0.26);
    if (o.trim) { g.fillStyle = ink(o.trim); o.trimShape ? o.trimShape(g) : D.poly(g, [[-0.3, 3.3], [0.3, 3.3], [0.22, 1.6], [-0.22, 1.6]]); }
    g.fillStyle = ink(o.belt || C.bark); D.rect(g, -0.68, 1.72, 1.36, 0.22, 0.05);
    if (o.buckle) { g.fillStyle = ink(o.buckle, 'print'); D.rect(g, -0.12, 1.73, 0.24, 0.2, 0.04); }
    g.fillStyle = ink(o.arms || o.body); D.rect(g, -1.0, 1.75, 0.36, 1.5, 0.15); D.rect(g, 0.64, 1.75, 0.36, 1.5, 0.15);
    if (o.pauldron) { g.fillStyle = ink(o.pauldron); D.ell(g, -0.78, 3.2, 0.36, 0.26); D.ell(g, 0.78, 3.2, 0.36, 0.26); }
    g.fillStyle = ink(o.hands || sk); D.ell(g, -0.82, 1.68, 0.19, 0.19); D.ell(g, 0.82, 1.68, 0.19, 0.19);
    if (o.weapon) o.weapon(g, ink);
    if (o.ears) { g.fillStyle = ink(sk); D.poly(g, [[-0.5, 4.0], [-1.05, 4.45], [-0.48, 3.75]]); D.poly(g, [[0.5, 4.0], [1.05, 4.45], [0.48, 3.75]]); }
    if (o.horns) { g.fillStyle = ink(o.horns); D.poly(g, [[-0.35, 4.4], [-0.75, 5.15], [-0.15, 4.5]]); D.poly(g, [[0.35, 4.4], [0.75, 5.15], [0.15, 4.5]]); }
    if (o.hairBack) { g.fillStyle = ink(o.hair); D.poly(g, [[-0.62, 4.3], [0.62, 4.3], [0.72, 2.9], [-0.72, 2.9]]); }
    g.fillStyle = ink(sk); D.ell(g, 0, 3.95, 0.6, 0.62);
    if (o.hood) { g.fillStyle = ink(o.hood); D.poly(g, [[-0.78, 3.3], [0.78, 3.3], [0.7, 4.3], [0.2, 4.85], [-0.2, 4.85], [-0.7, 4.3]]); g.fillStyle = ink('#1a1220'); D.ell(g, 0, 3.92, 0.45, 0.5); }
    if (o.beard) { g.fillStyle = ink(o.beard); D.poly(g, [[-0.6, 3.85], [0.6, 3.85], [0.45, 2.6], [0, 2.3], [-0.45, 2.6]]); g.fillStyle = ink(sh(o.beard, 0.2), 'print'); D.rect(g, -0.05, 2.5, 0.1, 1.1, 0.05); }
    if (o.hair && !o.hood) { g.fillStyle = ink(o.hair); D.poly(g, [[-0.66, 3.9], [-0.62, 4.35], [-0.2, 4.62], [0.3, 4.6], [0.66, 4.3], [0.64, 3.95], [0.3, 4.2], [-0.3, 4.22]]); }
    if (o.helm) { g.fillStyle = ink(o.helm); o.helmShape(g); }
    // the face (print details on the head layer)
    const eye = o.eyes || '#2a1608';
    if (!o.hood) {
      g.fillStyle = ink(eye, 'print'); D.ell(g, -0.21, 3.92, 0.07, 0.09); D.ell(g, 0.21, 3.92, 0.07, 0.09);
      g.fillStyle = ink(sh(sk, -0.3), 'print'); D.rect(g, -0.12, 3.62, 0.24, 0.05, 0.02);
      if (o.tusks) { g.fillStyle = ink(C.cream, 'print'); D.poly(g, [[-0.22, 3.55], [-0.12, 3.55], [-0.18, 3.8]]); D.poly(g, [[0.22, 3.55], [0.12, 3.55], [0.18, 3.8]]); }
      if (o.scales) { g.fillStyle = ink(sh(sk, -0.18), 'print'); for (const [x, y] of [[-0.4, 4.15], [0.38, 4.2], [-0.32, 3.7], [0.36, 3.68]]) D.ell(g, x, y, 0.07, 0.05); }
      g.fillStyle = ink('#e8907a', 'print'); D.ell(g, -0.36, 3.74, 0.08, 0.05); D.ell(g, 0.36, 3.74, 0.08, 0.05);
    } else { g.fillStyle = ink(o.eyes || '#ff4a3a', 'print'); D.ell(g, -0.17, 3.95, 0.08, 0.05); D.ell(g, 0.17, 3.95, 0.08, 0.05); }
    if (o.extra) o.extra(g, ink);
    g.restore();
  };
  const side = (g, ink) => {   // profile: +x forward
    g.save(); g.scale(s * (o.wide || 1), s);
    if (o.cape) { g.fillStyle = ink(sideTone(o.cape)); D.poly(g, [[-0.15, 3.2], [-0.35, 3.25], [-0.95, 0.55], [-0.2, 0.7]]); }
    if (o.tail) { g.fillStyle = ink(sideTone(o.tail)); D.poly(g, [[-0.1, 1.5], [-0.4, 1.4], [-1.6, 0.25], [-1.2, 0.2], [-0.1, 1.15]]); }
    if (o.robe) { g.fillStyle = ink(sideTone(o.robe)); D.poly(g, [[-0.42, 3.2], [0.42, 3.2], [0.7, 0.1], [-0.75, 0.1]]); }
    else { g.fillStyle = ink(sideTone(o.legs)); D.rect(g, -0.2, 0.3, 0.4, 1.45, 0.08); g.fillStyle = ink(sideTone(o.boots)); D.rect(g, -0.22, 0, 0.62, 0.5, 0.1); }
    g.fillStyle = ink(sideTone(o.body)); D.rect(g, -0.42, 1.5, 0.84, 1.85, 0.24);
    g.fillStyle = ink(sideTone(o.arms || o.body)); D.rect(g, -0.15, 1.75, 0.34, 1.45, 0.15);
    g.fillStyle = ink(sideTone(sk)); D.ell(g, 0.04, 3.95, 0.52, 0.6); D.ell(g, 0.0, 1.68, 0.18, 0.18);
    if (o.hood) { g.fillStyle = ink(sideTone(o.hood)); D.poly(g, [[-0.6, 3.3], [0.45, 3.3], [0.5, 4.3], [0.0, 4.85], [-0.55, 4.4]]); }
    else if (o.hair) { g.fillStyle = ink(sideTone(o.hair)); D.poly(g, [[-0.55, 3.5], [-0.58, 4.3], [-0.2, 4.62], [0.4, 4.5], [0.3, 4.25], [-0.05, 4.2], [-0.25, 3.5]]); }
    if (o.beard) { g.fillStyle = ink(sideTone(o.beard)); D.poly(g, [[0.0, 3.85], [0.55, 3.75], [0.45, 2.6], [0.1, 2.5]]); }
    if (o.helm && o.helmSide) { g.fillStyle = ink(sideTone(o.helm)); o.helmSide(g); }
    if (o.horns) { g.fillStyle = ink(sideTone(o.horns)); D.poly(g, [[-0.1, 4.4], [-0.75, 5.1], [0.1, 4.5]]); }
    if (o.ears) { g.fillStyle = ink(sideTone(sk)); D.poly(g, [[-0.15, 4.0], [-0.7, 4.45], [-0.1, 3.75]]); }
    if (!o.hood) { g.fillStyle = ink(o.eyes || '#2a1608', 'print'); D.ell(g, 0.36, 3.95, 0.05, 0.08); }
    g.restore();
  };
  const W = 3.4 * s * (o.wide || 1) * (o.tail ? 1.3 : 1) + (o.weaponW || 0) * s, Hh = (o.tall || 5.3) * s;
  const fr = P2.drawnPiece(front, { w: W, h: Hh, res: 70, name: o.name });
  const sd = P2.drawnPiece(side, { w: W, h: Hh, res: 60, name: o.name + ' side' });
  return { front: fr, side: sd };
}
const blade = (x, y0, len, w = 0.14, col = C.steel) => (g, ink) => { g.fillStyle = ink(col); D.poly(g, [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y0 + len], [x, y0 + len + w * 1.6], [x - w / 2, y0 + len]]); g.fillStyle = ink(sh(col, 0.3), 'print'); D.rect(g, x - w * 0.1, y0 + 0.1, w * 0.2, len * 0.9); };
const HEROES = [
  { id: 'humano', povo: 'Humano', vocacao: 'Cavaleiro', name: 'cavaleiro', h: 5.2, skin: C.skin, hair: '#5a3a26', body: C.steel, arms: C.steelD, legs: '#5a5560', boots: '#3a2e2a', cape: C.crimson, pauldron: C.steelD, trim: C.crimson, buckle: C.gold, belt: '#4a3428',
    extra: (g, ink) => { g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.07, 2.2, 0.14, 0.8); D.rect(g, -0.3, 2.65, 0.6, 0.12); },
    weapon: (g, ink) => { blade(0.84, 1.8, 2.9, 0.18)(g, ink); g.fillStyle = ink(C.goldD); D.rect(g, 0.52, 1.92, 0.64, 0.14, 0.05); g.fillStyle = ink(C.steelD); D.poly(g, [[-1.35, 1.2], [-0.45, 1.2], [-0.45, 2.6], [-0.9, 2.85], [-1.35, 2.6]]); g.fillStyle = ink(C.crimson, 'print'); D.rect(g, -0.97, 1.4, 0.14, 1.2); D.rect(g, -1.2, 2.1, 0.6, 0.14); } },
  { id: 'anao', povo: 'Anão', vocacao: 'Bárbaro', name: 'barbaro', h: 4.3, wide: 1.18, skin: '#e2b48c', hair: '#c4622a', beard: '#d8732e', body: '#6a4a36', arms: '#e2b48c', legs: '#4a5a3a', boots: '#3a2e2a', belt: '#2e2420', buckle: C.gold, trim: '#8a6a4a',
    helm: C.steelD, helmShape: (g) => { D.poly(g, [[-0.66, 4.15], [0.66, 4.15], [0.55, 4.55], [0, 4.75], [-0.55, 4.55]]); D.poly(g, [[-0.6, 4.4], [-1.1, 5.0], [-0.95, 4.3]]); D.poly(g, [[0.6, 4.4], [1.1, 5.0], [0.95, 4.3]]); }, helmSide: (g) => D.poly(g, [[-0.5, 4.15], [0.5, 4.15], [0.4, 4.55], [-0.4, 4.6]]),
    weapon: (g, ink) => { g.fillStyle = ink('#6a4a30'); D.rect(g, 0.75, 0.6, 0.14, 3.4, 0.05); g.fillStyle = ink(C.steel); D.poly(g, [[0.85, 3.2], [1.6, 2.9], [1.75, 3.6], [1.6, 4.3], [0.85, 4.0]]); g.fillStyle = ink(sh(C.steel, -0.3), 'print'); D.rect(g, 1.45, 3.0, 0.08, 1.2); }, weaponW: 0.8 },
  { id: 'elfo', povo: 'Elfo', vocacao: 'Feiticeiro', name: 'feiticeiro', h: 5.4, skin: '#f4dcc4', hair: '#efd28a', hairBack: true, ears: true, robe: C.violet, body: '#6e5aa4', arms: '#6e5aa4', legs: C.violet, boots: C.violetD, belt: C.gold, trim: C.goldL, trimShape: (g) => D.rect(g, -0.1, 1.5, 0.2, 1.8), eyes: '#3a5a8a',
    weapon: (g, ink) => { g.fillStyle = ink('#7a5a3a'); D.rect(g, 0.78, 0.1, 0.13, 4.4, 0.05); g.fillStyle = ink(C.lilac); D.poly(g, [[0.84, 4.35], [1.15, 4.75], [0.84, 5.25], [0.55, 4.75]]); g.fillStyle = ink('#e6dcff', 'print'); D.poly(g, [[0.84, 4.5], [1.0, 4.75], [0.84, 5.05]]); }, glowStaff: true, tall: 5.6 },
  { id: 'orc', povo: 'Orc', vocacao: 'Profeta', name: 'profeta', h: 5.6, wide: 1.12, skin: '#7f9a56', hair: '#2a2420', tusks: true, robe: '#8a6a44', body: '#7a5a3c', arms: '#7f9a56', legs: '#5a4a3a', boots: '#3a2e2a', belt: C.crimsonD, buckle: C.cream, trim: C.cream, trimShape: (g) => { for (let k = 0; k < 4; k++) D.ell(g, -0.45 + k * 0.3, 3.05, 0.11, 0.13); },
    weapon: (g, ink) => { g.fillStyle = ink('#5a4030'); D.rect(g, -0.9, 0.1, 0.15, 4.5, 0.05); g.fillStyle = ink(C.cream); D.ell(g, -0.83, 4.75, 0.32, 0.3); D.rect(g, -1.05, 4.3, 0.44, 0.28, 0.06); g.fillStyle = ink('#2a1d26', 'print'); D.ell(g, -0.94, 4.78, 0.07, 0.08); D.ell(g, -0.72, 4.78, 0.07, 0.08); g.fillStyle = ink(C.gold); D.ell(g, -0.83, 4.15, 0.18, 0.12); g.fillStyle = ink(C.crimson); P2.fillLeaf(g, -1.25, 4.4, 0.45, -2.2); P2.fillLeaf(g, -0.4, 4.4, 0.45, -1.0); }, tall: 5.4 },
  { id: 'vampiro', povo: 'Vampiro', vocacao: 'Bandido', name: 'bandido', h: 5.1, skin: '#ece2ea', hair: '#1e1a28', eyes: '#c8202a', body: '#2e2438', arms: '#2e2438', legs: '#262030', boots: '#1a1620', cape: '#5a1426', belt: C.crimsonD, buckle: C.steel, trim: C.crimson, trimShape: (g) => { D.poly(g, [[-0.66, 3.35], [-0.2, 3.35], [-0.66, 2.6]]); D.poly(g, [[0.66, 3.35], [0.2, 3.35], [0.66, 2.6]]); },
    extra: (g, ink) => { g.fillStyle = ink('#5a1426'); D.poly(g, [[-0.85, 3.25], [-0.6, 4.3], [-0.45, 3.4]]); D.poly(g, [[0.85, 3.25], [0.6, 4.3], [0.45, 3.4]]); g.fillStyle = ink(C.cream, 'print'); D.poly(g, [[-0.1, 3.58], [-0.04, 3.58], [-0.07, 3.48]]); D.poly(g, [[0.1, 3.58], [0.04, 3.58], [0.07, 3.48]]); },
    weapon: (g, ink) => { blade(1.0, 1.6, 0.95, 0.14)(g, ink); blade(-1.0, 1.6, 0.95, 0.14)(g, ink); g.fillStyle = ink(C.crimsonD); D.rect(g, 0.82, 1.62, 0.36, 0.1); D.rect(g, -1.18, 1.62, 0.36, 0.1); } },
  { id: 'draconiano', povo: 'Draconiano', vocacao: 'Samurai', name: 'samurai', h: 5.3, skin: '#d4703c', scales: true, horns: '#efe2c4', tail: '#c0602e', eyes: '#f4cf3a', body: '#2a1e24', arms: '#d4703c', legs: '#2a1e24', boots: '#1a1418', pauldron: C.crimson, belt: C.gold, trim: C.crimson, trimShape: (g) => { for (let k = 0; k < 3; k++) D.rect(g, -0.66, 2.1 + k * 0.38, 1.32, 0.14); },
    hair: '#3a1a14',
    weapon: (g, ink) => { g.fillStyle = ink('#2a1e24'); D.rect(g, 0.74, 1.3, 0.16, 0.6, 0.04); g.fillStyle = ink(C.gold); D.rect(g, 0.6, 1.88, 0.44, 0.1, 0.04); g.fillStyle = ink(C.steel); D.poly(g, [[0.76, 1.95], [0.9, 1.95], [1.05, 4.6], [0.98, 4.85], [0.85, 4.6]]); }, tall: 5.4 },
];
const VILLAINS = {
  cultist: { name: 'cultista', h: 4.4, skin: '#8a7a8a', hood: '#3a2a52', robe: '#3a2a52', body: '#3a2a52', arms: '#3a2a52', hands: '#b8a8b8', legs: '#2a2034', boots: '#1a1420', belt: C.crimson, eyes: '#ff4a3a', trim: C.crimsonD, trimShape: (g) => D.rect(g, -0.12, 0.2, 0.24, 3.1),
    weapon: (g, ink) => { g.fillStyle = ink('#2a1e24'); D.rect(g, 0.78, 0.1, 0.12, 3.8, 0.04); g.fillStyle = ink(C.blood); D.ell(g, 0.84, 4.1, 0.26, 0.26); g.fillStyle = ink('#ffd0c0', 'print'); D.ell(g, 0.78, 4.18, 0.08, 0.08); } },
  void: { name: 'cavaleiro do vazio', h: 7.4, skin: '#2a2236', body: '#2e2440', arms: '#3a2e52', legs: '#241c34', boots: '#16121e', cape: '#4a1830', pauldron: '#4a3a6a', belt: '#16121e', buckle: C.blood, trim: '#5a4a8a', eyes: '#c8b8ff',
    helm: '#3a2e52', helmShape: (g) => { D.poly(g, [[-0.66, 3.4], [0.66, 3.4], [0.7, 4.3], [0.4, 4.7], [0.95, 5.2], [0.2, 4.75], [0, 5.0], [-0.2, 4.75], [-0.95, 5.2], [-0.4, 4.7], [-0.7, 4.3]]); }, helmSide: (g) => D.poly(g, [[-0.55, 3.4], [0.55, 3.4], [0.55, 4.5], [-0.8, 5.1], [-0.5, 4.4]]),
    extra: (g, ink) => { g.fillStyle = ink('#14101c'); D.rect(g, -0.45, 3.82, 0.9, 0.2, 0.05); g.fillStyle = ink('#d8c8ff', 'print'); D.rect(g, -0.38, 3.86, 0.28, 0.1, 0.03); D.rect(g, 0.1, 3.86, 0.28, 0.1, 0.03); g.fillStyle = ink(C.blood, 'print'); D.poly(g, [[0, 2.2], [0.3, 2.6], [0, 3.0], [-0.3, 2.6]]); },
    weapon: (g, ink) => { g.fillStyle = ink('#4a3a6a'); D.poly(g, [[0.7, 1.4], [1.05, 1.4], [1.15, 4.9], [0.88, 5.4], [0.6, 4.9]]); g.fillStyle = ink(C.blood, 'print'); D.rect(g, 0.84, 1.7, 0.06, 3.0); g.fillStyle = ink('#2a2236'); D.rect(g, 0.4, 1.55, 0.95, 0.16, 0.05); }, tall: 5.6 },
};
const figureMaterialsCache = new Map();
function placeFigure(def, x, z, yaw, key) {
  const f = figure(def);
  return popup(f.front[0], f.front[1], { x, z, yaw, cross: 'half', second: { pts: f.side[0], paint: f.side[1], scale: 1 }, res: 1, sway: 0 });
}

// ---- the grove ----------------------------------------------------------------------------------------------------
const [yPts, yPaint] = yggdrasil();
const TREE = put('grove', popup(yPts, yPaint, { x: GROVE[0], z: GROVE[1], cross: true, yaw: 0.62, res: 0.85 }));
H.glowing(TREE.group);
mark(GROVE[0], GROVE[1], 5); mark(LOGO[0], LOGO[1], 5.5);
rnd = P2.rng(202);
const ringAt = (k, n, r) => { const a = k / n * 6.283 + 0.2; return [GROVE[0] + Math.cos(a) * r, GROVE[1] + 1 + Math.sin(a) * r * 0.8]; };
for (let k = 0; k < 7; k++) {   // ruined arches and pillars round the rune circle
  const [x, z] = ringAt(k, 7, 12.6); if (!free(x, z, 0.5)) continue;
  const yaw = Math.atan2(x - GROVE[0], z - GROVE[1]) + Math.PI;   // facing the tree... turned to the camera instead below
  if (k % 2 === 0) { const [pts, paint, holes] = K.arch(); put('grove', popup(pts, paint, { x, z, holes })); }
  else { const [pts, paint] = K.pillar(); put('grove', popup(pts, paint, { x, z })); }
  mark(x, z, 2.2);
}
for (const [x, z] of [[-6.5, 6.5], [6.8, 6.2], [-10, -6], [10.5, -5.5]]) { const [pts, paint] = K.banner(); put('grove', popup(pts, paint, { x, z, sway: 0.9 })); mark(x, z, 1.2); }
for (const [x, z] of [[-3.5, 7.8], [4.2, 8.2]]) { const [pts, paint] = K.brazier(); const h = put('grove', popup(pts, paint, { x, z })); H.glowing(h.group); H.lamp(x, 2.6, z + 0.4, 1, 11); mark(x, z, 1.2); }
const groveKinds = ['runestone', 'mushrooms', 'crystals', 'rock', 'mushrooms', 'runestone', 'crystals'];
for (let k = 0; k < 16; k++) {
  const [x, z] = ringAt(k + 0.5, 16, 7.2 + (k % 3) * 1.1); if (!free(x, z)) continue;
  const kind = groveKinds[k % groveKinds.length], [pts, paint] = K[kind]();
  const h = put('grove', popup(pts, paint, { x, z })); if (kind === 'mushrooms' || kind === 'runestone') H.glowing(h.group); mark(x, z, 1.4);
}
for (let k = 0; k < 10; k++) { const [x, z] = ringAt(k + 0.3, 10, 16.5 + (k % 2) * 2.5); if (!free(x, z)) continue; put('grove', popup(null, null, { node: bush(k % 3 ? C.violet : C.leaf), height: 2.5, x, z, sway: 0.5 })); mark(x, z, 2.5); }
for (let k = 0; k < 6; k++) { const [x, z] = ringAt(k + 0.7, 6, 21); if (!free(x, z, 1)) continue; const [pts, paint] = crimsonTree(between(7, 9)); put('grove', popup(pts, paint, { x, z, cross: true })); mark(x, z, 3); }

// ---- the castle in the Chaos Zone --------------------------------------------------------------------------------
// the blood moon: a big layered disc flat at the far edge (a stage moon), its craters printed, glowing faintly
function moon() {
  const R = 12.5, disc = (r, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [Math.cos(a) * r, R + Math.sin(a) * r]; });
  const craters = [[-4, R + 3, 2.2], [3.5, R + 5, 1.4], [2, R - 3.5, 2.8], [-5.5, R - 4, 1.2], [5.8, R - 1, 1.0], [-1, R + 7.5, 1.1]];
  const paint = (P) => { P.gradient('#e05a48', '#a82a2e', 0.9); P.layer((g) => { for (const [x, y, r] of craters) { g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, 6.283); g.fill(); } }, '#9a2228', { shadow: 1, lip: 1 }); P.marks('dot', { color: '#f08a6a', alpha: 0.4, size: 0.02, density: 0.3 }); P.glow((g) => { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(0, R, R, 0, 6.283); g.fill(); }); };
  const back = (P) => { P.fill('#6a1a24'); P.marks('dot', { color: '#8a2a2a', alpha: 0.5, size: 0.03 }); };
  const node = new THREE.Group();
  const halo = makeCard(disc(R * 1.12).map(([x, y]) => [x, y - R * 0.12 + R * 0.12]), { paint: back, paper: H.paper, pxPerUnit: 14, seed: 901, glowColor: '#ff5a40' });
  const face = makeCard(disc(R), { paint, paper: H.paper, pxPerUnit: 18, seed: 902, glowColor: '#ff6a4a' });
  halo.position.z = -0.5; node.add(halo, face);
  return node;
}
const MOON = put('castleRise', popup(null, null, { node: moon(), height: 25, x: -21, z: -63, yaw: 0.3 }));
H.glowing(MOON.group);
// the keep: three layered flats (back towers, the hall, the front gatehouse), gothic spires, blood-lit windows
function castleFlat(w, h, spires, windows, col, seed) {
  const pts = [[-w / 2, 0], [w / 2, 0]];
  const sp = spires.slice().sort((a, b) => b[0] - a[0]);
  let cx = w / 2; pts.push([w / 2, h]);
  for (const [x, top, sw] of sp) { pts.push([x + sw, h], [x + sw, top * 0.82], [x, top], [x - sw, top * 0.82], [x - sw, h]); }
  pts.push([-w / 2, h]);
  const paint = (P) => {
    P.gradient(sh(col, 0.1), sh(col, -0.18), 0.5);
    P.marks('brick', { color: sh(col, -0.4), alpha: 0.45, size: 0.035 });
    P.layer((g) => { for (const [x, top, sw] of sp) { g.beginPath(); g.moveTo(x - sw * 1.08, top * 0.8); g.lineTo(x, top + 0.05); g.lineTo(x + sw * 1.08, top * 0.8); g.closePath(); g.fill(); } }, sh(col, -0.32), { lip: 1 });
    P.draw((g) => { g.fillStyle = '#3a1418'; for (const [x, y, ww, hh] of windows) { g.beginPath(); g.moveTo(x - ww / 2, y); g.lineTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh * 0.7); g.lineTo(x, y + hh); g.lineTo(x - ww / 2, y + hh * 0.7); g.closePath(); g.fill(); } });
    P.glow((g) => { g.fillStyle = '#fff'; for (const [x, y, ww, hh] of windows) { g.beginPath(); g.moveTo(x - ww * 0.36, y + 0.08); g.lineTo(x + ww * 0.36, y + 0.08); g.lineTo(x + ww * 0.36, y + hh * 0.66); g.lineTo(x, y + hh * 0.92); g.lineTo(x - ww * 0.36, y + hh * 0.66); g.closePath(); g.fill(); } });
    P.innerShade('#12081a', { alpha: 0.45, blurPx: 12 });
  };
  return makeCard(pts, { paint, paper: H.paper, pxPerUnit: 24, seed, glowColor: '#ff3e30', glow: 2.2, folds: ['bottom'] });
}
const keepNode = new THREE.Group();
{
  const back = castleFlat(22, 12, [[-8, 24, 1.6], [-3, 21, 1.2], [3.5, 27, 1.9], [9, 22, 1.4]], [[-8, 15, 0.9, 2], [3.5, 17, 1.0, 2.4], [9, 14, 0.8, 1.8], [-3, 14, 0.7, 1.6]], '#3e3048', 911);
  const hall = castleFlat(18, 9.5, [[-6, 15.5, 1.2], [0, 18.5, 1.6], [6.5, 15, 1.2]], [[-6, 10.5, 0.8, 1.8], [0, 12, 1.1, 2.4], [6.5, 10.5, 0.8, 1.8], [-3, 5, 0.8, 1.8], [3, 5, 0.8, 1.8], [0, 5, 1.0, 2.2]], '#4a3a56', 912);
  back.position.z = -3.2; hall.position.z = 0; keepNode.add(back, hall);
}
const KEEP = put('castleRise', popup(null, null, { node: keepNode, height: 20, x: CASTLE[0], z: CASTLE[1] - 2, yaw: 0.12 }));
H.glowing(KEEP.group);
// the gatehouse wall: a card with the gate cut through, and two round towers (prism folds with cone roofs) beside it
{
  const w = 16, h = 6.5, pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h]]; for (let k = 7; k >= -8; k--) { const x = k + 0.5; pts.push([x + 0.5, h], [x + 0.5, h + 0.9], [x, h + 0.9], [x, h]); } pts.push([-w / 2, h]);
  const gate = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; gate.push([Math.cos(a) * 1.7, 2.6 + Math.sin(a) * 1.7]); } gate.push([-1.7, 0.3], [1.7, 0.3]);
  const paint = (P) => { stonePrint('#5a4a62', { moss: false })(P); P.draw((g) => { g.strokeStyle = C.crimson; g.lineWidth = 0.18; g.beginPath(); g.arc(0, 2.6, 2.0, Math.PI, 0); g.stroke(); }); P.layer((g) => { g.fillRect(-7.6, 3.2, 1.4, 2.6); g.fillRect(6.2, 3.2, 1.4, 2.6); }, C.crimson); P.draw((g) => { g.fillStyle = C.gold; g.fillRect(-7.0, 3.6, 0.2, 1.6); g.fillRect(6.8, 3.6, 0.2, 1.6); }); };
  put('castleRise', popup(pts, paint, { x: GATE[0], z: GATE[1] - 3, yaw: 0.12, holes: [gate.reverse()], res: 0.8 }));
  for (const [dx, hh] of [[-9.4, 9], [9.4, 10]]) {
    const n = 10, r = 2.2, fp = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 - (i + 0.5) / n * 6.283; return [Math.cos(a) * r, Math.sin(a) * r]; });
    const wall = (P) => { stonePrint('#4e4058', { moss: false })(P); P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0 + P.box.w * 0.3, hh * 0.62, P.box.w * 0.4, 1.0); }); P.draw((g) => { g.fillStyle = '#ff6a4a'; g.fillRect(P.box.x0 + P.box.w * 0.3, hh * 0.62, P.box.w * 0.4, 1.0); }); };
    const roof = (P) => { P.gradient('#5a2232', '#3a1424', 0.5); P.marks('scallop', { color: '#2a0c18', alpha: 0.6, size: 0.12 }); };
    const node = prismFold(fp, { h: hh, roof: 'pyramid', roofH: 5.5, paper: H.paper, seed: 930 + hh, paints: { wall, roof }, print: H.cardOpts(GATE[0] + dx, GATE[1] - 3), center: true });
    const t = put('castleRise', popup(null, null, { node, height: hh + 5, x: GATE[0] + dx * Math.cos(0.12), z: GATE[1] - 3 - dx * Math.sin(0.12), yaw: 0.12 }));
    H.glowing(t.group);
  }
}
mark(CASTLE[0], CASTLE[1], 12); mark(GATE[0], GATE[1] - 2, 9);
rnd = P2.rng(303);
const VOID = put('castleRise', placeFigure(VILLAINS.void, GATE[0] + 0.6, GATE[1] + 1.8, 0.62, 'void'));
mark(GATE[0], GATE[1] + 2, 3);
const CULTISTS = [];
for (const [dx, dz] of [[-4.5, 2.5], [4.6, 2.2], [-7.5, 5], [7.2, 4.8]]) { CULTISTS.push(put('castleRise', placeFigure(VILLAINS.cultist, GATE[0] + dx, GATE[1] + dz, dx < 0 ? 0.4 : -0.4))); mark(GATE[0] + dx, GATE[1] + dz, 1.6); }
const RATS = [];
for (const [dx, dz] of [[-2.4, 6.5], [2.8, 7.2], [0.4, 8.6], [-5, 8.4]]) { const [pts, paint] = K.rat(); RATS.push(put('castleRise', popup(pts, paint, { x: GATE[0] + dx, z: GATE[1] + dz }))); }
for (const [dx, dz] of [[-12, 4], [12.5, 3.5]]) { const [pts, paint] = K.brazier('#ff5a3a'); const h = put('castle', popup(pts, paint, { x: GATE[0] + dx, z: GATE[1] + dz, scale: 1.2 })); H.glowing(h.group); H.lamp(GATE[0] + dx, 3, GATE[1] + dz + 0.4, 1.2, 12); mark(GATE[0] + dx, GATE[1] + dz, 1.5); }
for (let k = 0; k < 46; k++) {   // the Chaos Zone dressing: dead trees, graves, spikes, red crystals, crimson trees
  const a = rnd() * 6.283, rr = 12 + rnd() * 20, x = CASTLE[0] + Math.cos(a) * rr * 1.1, z = CASTLE[1] + 8 + Math.sin(a) * rr * 0.75;
  if (!free(x, z, 0.4) || z > -14 || x > -12) continue;
  const roll = k % 6;
  if (roll === 0 || roll === 3) { const [pts, paint] = deadTree(between(6, 8.5)); put('castle', popup(pts, paint, { x, z, cross: true })); mark(x, z, 2.6); }
  else if (roll === 1) { const [pts, paint] = K.grave(); put('castle', popup(pts, paint, { x, z })); mark(x, z, 1.2); }
  else if (roll === 2) { const [pts, paint] = K.spikes(); put('castle', popup(pts, paint, { x, z })); mark(x, z, 2.8); }
  else if (roll === 4) { const [pts, paint] = K.crystals('#c23a3a'); put('castle', popup(pts, paint, { x, z })); mark(x, z, 1.4); }
  else { const [pts, paint] = crimsonTree(between(6.5, 8.5)); put('castle', popup(pts, paint, { x, z, cross: true })); mark(x, z, 2.8); }
}
// the clash at the gate (shot 4): the red-caped knight on the road, turned toward the Void Knight
const KNIGHT2 = put('clash', placeFigure(HEROES[0], GATE[0] + 5.2, GATE[1] + 8.5, 0.12));
mark(GATE[0] + 5, GATE[1] + 8.5, 2);

// ---- the heroes' camp (shot 3) ------------------------------------------------------------------------------------
rnd = P2.rng(404);
const HERO_X = [21, 26.4, 31.8, 37.2, 42.6, 48];
const HERO_H = HEROES.map((def, i) => { const x = HERO_X[i], z = -12.2 + (i % 2) * 1.2; mark(x, z, 2); return put('heroes', placeFigure(def, x, z, i % 2 ? -0.42 : 0.42)); });
HERO_H.forEach((h, i) => { if (HEROES[i].glowStaff) H.glowing(h.group); });
for (const [x, z, col] of [[23.8, -20.5, C.crimson], [34.5, -21.5, C.violet], [45.2, -20.6, '#7a5a3a']]) { const [pts, paint] = K.tent(col); put('camp', popup(pts, paint, { x, z, scale: 1.25 })); mark(x, z, 3.2); }
{ const [pts, paint] = K.campfire(); const h = put('camp', popup(pts, paint, { x: 34.4, z: -16.6 })); H.glowing(h.group); H.lamp(34.4, 1.8, -15.8, 1.3, 12); mark(34.4, -16.6, 1.8); }
for (const [kind, x, z] of [['rack', 29, -18.5], ['barrel', 40, -17.6], ['barrel', 41.2, -18.4], ['banner', 18.5, -17], ['banner', 51, -16.2], ['rack', 47.5, -16.8], ['rock', 16.6, -14.5], ['crystals', 52.5, -12.8]]) {
  const [pts, paint] = K[kind](); put('camp', popup(pts, paint, { x, z, sway: kind === 'banner' ? 0.9 : 0 })); mark(x, z, 1.4);
}

// ---- the dragon mark (the user's own logo: a laminated cutout of its exact art, nothing added round it) ------------
const logoImg = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = './assets/simbolo-nocthera.webp'; });
const LOGO_NODE = imageCard(logoImg, { height: 9.5, paper: H.paper, rim: 0.06, back: 'kraft', maxPx: 1024, glow: logoImg, glowColor: '#ffb24a', glowIntensity: 0.25 });
const LOGO_H = put('logo', popup(null, null, { node: LOGO_NODE, height: 9.5, x: LOGO[0], z: LOGO[1], yaw: 0 }));
H.glowing(LOGO_H.group);

// ---- the fill: every frame the camera path shows is dressed (groups of different pieces) --------------------------
rnd = P2.rng(505); RES = 0.7;
const fillKinds = ['bush', 'rock', 'crimson', 'bushV', 'crystals', 'pillar', 'rock', 'bush'];
for (let x = -70; x <= 74; x += 6.5) for (let z = -78; z <= 40; z += 6) {
  const px = x + (rnd() - 0.5) * 4, pz = z + (rnd() - 0.5) * 4;
  if (!free(px, pz, 1.2) || rnd() < 0.22) continue;
  const kind = nearCastle(px, pz) ? (rnd() < 0.5 ? 'dead' : 'grave') : fillKinds[Math.floor(rnd() * fillKinds.length)];
  let h;
  if (kind === 'bush' || kind === 'bushV') h = popup(null, null, { node: bush(kind === 'bush' ? C.leaf : C.violet), height: 2.5, x: px, z: pz, sway: 0.5 });
  else if (kind === 'crimson') { const [pts, paint] = crimsonTree(between(7, 9.5)); h = popup(pts, paint, { x: px, z: pz, cross: true }); }
  else if (kind === 'dead') { const [pts, paint] = deadTree(between(6, 8)); h = popup(pts, paint, { x: px, z: pz, cross: true }); }
  else { const [pts, paint] = K[kind](); h = popup(pts, paint, { x: px, z: pz }); }
  put('fill', h); mark(px, pz, 2.2);
}
RES = 1;

// ---- life ---------------------------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 19, wind: [0.9, 0.4], box: { w: 26, d: 22, h: 6 } });
life.setNight(1);
life.motes({ count: 70, colors: ['#ffd27a', '#ffe2a0'], cut: 'disc', size: [0.04, 0.07], speed: [0.15, 0.35], height: [0.4, 4.5], rise: 0.12, glow: 1.4, night: 1 });
life.flyers({ count: 18, colors: ['#ffd27a'], glow: 1.6, size: 0.12, roam: 3.5, height: [0.8, 3.2], anchors: [[GROVE[0], GROVE[1] + 3], [-6, 8], [7, 6], [34, -14], [26, -10]], day: 0, night: 1 });
life.fallers({ count: 34, colors: [C.crimson, '#d8503e', C.crimsonD, C.gold], cut: 'leaf', size: [0.16, 0.26], fall: [0.4, 0.8] });
life.flock({ size: 7, every: 9, cross: 7, height: 4.5, span: 50, colors: ['#1e1626', '#2c2032'], wing: 0.38, flap: 9, day: 1, night: 1 });
life.motes({ count: 30, colors: ['#ff8a4a', '#ffb44a'], size: [0.03, 0.05], speed: [0.3, 0.6], height: [1, 5], rise: 0.6, glow: 1.6, near: 6 });
const sparks = life.bursts({ capacity: 160, cut: 'confetti', colors: ['#f4cf73', '#e3a83c', '#c9413a', '#efe2c4'], size: [0.1, 0.18], glow: 0 });
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- the film: cues --------------------------------------------------------------------------------------------
const silent = (h, d = 0) => { h.onStart = null; h.set(1, d); };
const distFrom = (h, [x, z]) => Math.hypot(h.x - x, h.z - z);
// shot 1 (0-9): the grove rises from the flat page, ring by ring; the tree is the money shot
H.cue(0.55, () => GROUPS.grove.filter((h) => h !== TREE).forEach((h) => H.fold(h, true, 0.15 + distFrom(h, GROVE) * 0.045)));
H.cue(1.25, () => H.fold(TREE, true, 0));
H.cue(0.55, () => [...GROUPS.fill, ...GROUPS.castle, ...GROUPS.camp].forEach((h) => silent(h, 0.25 + Math.min(4, distFrom(h, GROVE) * 0.045))));
H.onStep((t) => { LOGO_H.group.visible = t >= 33; });
H.onRestart(() => { LOGO_H.group.visible = false; });
// shot 2 (9-18): the moon, then the keep, the towers and the wall, then the Void Knight, cultists and rats
H.cue(9.15, () => H.fold(MOON, true, 0));
H.cue(9.9, () => H.fold(KEEP, true, 0));
H.cue(10.6, () => GROUPS.castleRise.filter((h) => ![MOON, KEEP, VOID, ...CULTISTS, ...RATS].includes(h)).forEach((h, i) => H.fold(h, true, i * 0.22)));
H.cue(12.4, () => CULTISTS.forEach((h, i) => H.fold(h, true, i * 0.18)));
H.cue(13.6, () => H.fold(VOID, true, 0));
H.cue(14.6, () => RATS.forEach((h, i) => H.fold(h, true, i * 0.12)));
H.cue(18.0, () => GROUPS.clash.forEach((h) => silent(h)));
H.onStep((t) => { KNIGHT2.group.visible = t >= 18; });
H.onRestart(() => { KNIGHT2.group.visible = false; });
// shot 3 (18-27): each hero rises as the camera reaches them
HERO_H.forEach((h, i) => H.cue(18.55 + i * 1.32, () => H.fold(h, true, 0)));
// shot 4 (27-33): the clash: sparks between the blades
H.cue(29.0, () => sparks.spawn([GATE[0] + 2.8, 4.4, GATE[1] + 5.4], { count: 46, speed: [0.9, 1.9], upBoost: 1.1, life: [1.0, 1.8] }));
H.cue(30.4, () => sparks.spawn([GATE[0] + 2.8, 3.6, GATE[1] + 5.4], { count: 34, speed: [0.8, 1.6], life: [0.9, 1.5] }));
// shot 5 (33-42): the dragon mark rises before the tree, a shower of gold
H.cue(34.0, () => H.fold(LOGO_H, true, 0));
H.cue(34.55, () => sparks.spawn([LOGO[0], 7, LOGO[1] + 1], { count: 70, colors: ['#f4cf73', '#e3a83c', '#efe2c4', '#ffb24a'], speed: [1.0, 2.2], upBoost: 1.2, life: [1.4, 2.4] }));

// ---- the camera: five shots, one committed move each ----------------------------------------------------------
const CUTS = [9, 18, 27, 33];
const lerp = (a, b, t) => a + (b - a) * t, ease = (t) => smootherstep(0, 1, t);
const orbit = (tgt, azim, pitch, dist) => { const p = pitch * Math.PI / 180; return [tgt[0] + Math.sin(azim) * Math.cos(p) * dist, tgt[1] + Math.sin(p) * dist, tgt[2] + Math.cos(azim) * Math.cos(p) * dist]; };
const shot = (t0, t1, a, b, t) => { const u = ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))); const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], u)) : lerp(a[k], b[k], u); return o; };
function cam(t) {
  let s;
  if (t < 9) s = shot(0, 9, { tgt: [0, 2.5, 0], azim: -0.42, pitch: 52, dist: 70, focus: [0, 3, -1] }, { tgt: [0, 8.5, 0], azim: 0.3, pitch: 38, dist: 58, focus: [0, 7, -1] }, t);
  else if (t < 18) s = shot(9, 18, { tgt: [GATE[0] + 2, 6, GATE[1] + 2], azim: 0.52, pitch: 30, dist: 62, focus: [GATE[0], 4, GATE[1]] }, { tgt: [GATE[0] + 1, 7.5, GATE[1] - 4], azim: 0.18, pitch: 21, dist: 48, focus: [GATE[0], 4, GATE[1] + 1] }, t);
  else if (t < 27) s = shot(18, 27, { tgt: [HERO_X[0] - 0.5, 3.0, -11.5], azim: 0.14, pitch: 25, dist: 25, focus: [HERO_X[0], 3, -12] }, { tgt: [HERO_X[5] - 1.5, 3.0, -11.5], azim: -0.14, pitch: 25, dist: 26, focus: [HERO_X[5], 3, -12] }, t);
  else if (t < 33) s = shot(27, 33, { tgt: [GATE[0] + 3, 3.8, GATE[1] + 5], azim: 1.05, pitch: 22, dist: 30, focus: [GATE[0] + 3, 3.8, GATE[1] + 5] }, { tgt: [GATE[0] + 3, 4.6, GATE[1] + 5], azim: 0.45, pitch: 26, dist: 26, focus: [GATE[0] + 3, 4.2, GATE[1] + 5] }, t);
  else s = shot(33.3, 41, { tgt: [0, 5, 12], azim: -0.24, pitch: 20, dist: 34, focus: [0, 5, 15] }, { tgt: [0, 5.6, 12.5], azim: 0.1, pitch: 26, dist: 46, focus: [0, 5, 15] }, t);
  // the slow focus on the subject being followed in shot 3
  if (t >= 18 && t < 27) { const k = Math.min(5, Math.max(0, (t - 18.3) / 1.32)), i = Math.floor(k), f = k - i; s.focus = [lerp(HERO_X[i], HERO_X[Math.min(5, i + 1)], ease(f)), 3, -12]; }
  const drift = [Math.sin(t * 0.44) * 0.25, Math.sin(t * 0.6 + 1) * 0.15, Math.cos(t * 0.37) * 0.2];
  const pos = orbit(s.tgt, s.azim, s.pitch, s.dist).map((v, i) => v + drift[i]);
  return { ...s, pos, yaw: s.azim, pitchDeg: s.pitch };
}
const check = checkContinuity(cam, { duration: 42, fps: 30, cuts: CUTS });
if (!check.ok) console.warn('[nl] camera path jumps', JSON.stringify(check.issues).slice(0, 400));
const LENS_BY_SHOT = [{ focusBand: 0.34, ramp: 0.32, maxBlur: 15 }, { focusBand: 0.4, ramp: 0.34, maxBlur: 14 }, { focusBand: 0.3, ramp: 0.3, maxBlur: 16 }, { focusBand: 0.32, ramp: 0.3, maxBlur: 15 }, { focusBand: 0.42, ramp: 0.34, maxBlur: 14 }];
const shotIndex = (t) => CUTS.filter((c) => t >= c).length;
H.setCameraController((t, dt, ctx) => {
  const c = cam(t);
  ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
  ctx.setFocus(...c.focus);
  Object.assign(ctx.post.o, LENS_BY_SHOT[shotIndex(t)]);
  ctx.fitShadow(ctx.lights, ctx.target);
});
// light by shot: the grove's lilac night, the blood moon, hope at the camp, the moon again, then dawn on the mark
H.onStep((t) => {
  const i = shotIndex(t);
  if (i === 0) H.mixMood('ygg');
  else if (i === 1) H.mixMood('caos');
  else if (i === 2) H.mixMood('aurora', 'ygg', 0.25);
  else if (i === 3) H.mixMood('caos');
  else H.mixMood('ygg', 'aurora', smootherstep(34, 39, t) * 0.7);
});

// ---- titles (paper cards over the frame) and the score -----------------------------------------------------------
await preloadFonts();
const titles = createTitles(H, { heroes: HERO_H.map((h, i) => ({ h, at: [HERO_X[i], 6.4 * HEROES[i].h / 5, h.z], label: `${HEROES[i].povo} · ${HEROES[i].vocacao}`, t: 18.85 + i * 1.32 })) });
H.onStep((t) => titles.update(t));
H.onRestart(() => titles.update(0));
H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));
H.spots.grove = GROVE; H.spots.gate = GATE; H.spots.camp = CAMP;
H.start();
