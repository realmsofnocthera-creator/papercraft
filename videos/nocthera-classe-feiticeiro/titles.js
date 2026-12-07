// Paper title cards over the 9:16 frame (pt-BR), the Sorcerer's reel: cut cream card with a thin dark edge, a pale lip on the lit side, a
// soft violet shadow, a crimson or navy strip glued behind. They fold up about their bottom crease with a springy
// overshoot and fold away the same way, driven by the film clock (update(t)), so every capture repeats.
// Skill cards carry the game's own skill icons (assets/feiticeiro-N.webp, from the Realms-of-Nocthera-2 repo).
const FIBRE = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.2  0 0 0 0.22 0"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>')}")`;

const CSS = `
@font-face { font-family: 'Cinzel'; font-weight: 700; src: url('./assets/cinzel-latin-700-normal.woff2') format('woff2'); }
@font-face { font-family: 'Cinzel'; font-weight: 600; src: url('./assets/cinzel-latin-600-normal.woff2') format('woff2'); }
#titles { position: fixed; pointer-events: none; overflow: hidden; perspective: 1400px; }
#titles .card { position: absolute; transform-origin: 50% 100%; backface-visibility: hidden; will-change: transform; }
#titles .sheet { position: relative; background: #efe2c4 ${FIBRE}; color: #2a1d26; font-family: 'Cinzel', Georgia, serif; font-weight: 700;
  border-radius: 0.3em; box-shadow: 0 0 0 0.09em #3a2418, inset 0.12em 0.12em 0 rgba(255,250,236,0.85), inset -0.1em -0.1em 0 rgba(120,80,60,0.25), 0.35em 0.6em 1.1em rgba(18,8,40,0.55); }
#titles .strip { position: absolute; border-radius: 0.25em; background: #b0302c ${FIBRE}; box-shadow: 0 0 0 0.08em #3a1418, inset 0.1em 0.1em 0 rgba(255,200,180,0.5), 0.25em 0.45em 0.9em rgba(18,8,40,0.5); }
#titles .strip.navy { background: #2f3d7a ${FIBRE}; box-shadow: 0 0 0 0.08em #141a38, inset 0.1em 0.1em 0 rgba(200,210,255,0.45), 0.25em 0.45em 0.9em rgba(18,8,40,0.5); }
#titles .strip.gold { background: #d79a34 ${FIBRE}; box-shadow: 0 0 0 0.08em #4a2a10, inset 0.1em 0.1em 0 rgba(255,240,200,0.6), 0.25em 0.45em 0.9em rgba(18,8,40,0.5); }
#titles .line { white-space: nowrap; letter-spacing: 0.04em; }
#titles .sub { font-weight: 600; letter-spacing: 0.14em; color: #7a1f24; }
#titles .dark { background: #2b2140 ${FIBRE}; color: #f4cf73; box-shadow: 0 0 0 0.09em #120a1c, inset 0.12em 0.12em 0 rgba(190,170,240,0.45), 0.35em 0.6em 1.2em rgba(10,4,24,0.6); }
#titles .skill { display: flex; align-items: center; gap: 0.5em; white-space: nowrap; }
#titles .skill img { display: block; width: 2.3em; height: 2.3em; border-radius: 0.22em; box-shadow: 0 0 0 0.07em #3a2418, 0.12em 0.18em 0.3em rgba(18,8,40,0.45); }
#titles .skill .kind { font-weight: 600; font-size: 0.5em; letter-spacing: 0.16em; color: #7a1f24; }
#titles .skill .name { font-size: 1em; letter-spacing: 0.03em; line-height: 1.05; }
#titles .skill .what { font-weight: 600; font-size: 0.46em; letter-spacing: 0.06em; color: #4a3a52; margin-top: 0.15em; }
#titles .big { font-size: 2.2em; line-height: 1; color: #b0302c; }
`;

/** A damped hinge: 0 flat (folded back, 90 deg) .. 1 standing, overshoot ~10 % and a quiver, settled by ~0.9 s. */
const rise = (u) => (u <= 0 ? 0 : 1 - Math.exp(-6.5 * u) * Math.cos(10.5 * u));
const fall = (u) => (u <= 0 ? 1 : u >= 0.35 ? 0 : 1 - (u / 0.35) ** 2);

export async function preloadFonts() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  try { await Promise.all([document.fonts.load("700 40px 'Cinzel'"), document.fonts.load("600 40px 'Cinzel'")]); } catch (e) { /* the serif fallback still reads */ }
}

const skill = (n, kind, name, what) => `<div class="skill"><img src="./assets/feiticeiro-${n}.webp"><div><div class="kind">${kind}</div><div class="name">${name}</div><div class="what">${what}</div></div></div>`;

/** cards(day): the whole film's title track; day = the countdown number (15, 14, ...). */
export function createTitles(H, { day = 15, cue = {} } = {}) {
  const root = document.createElement('div'); root.id = 'titles'; document.body.appendChild(root);
  const cards = [];
  // spec: { t0, t1, html, x, y (0..1 of the frame: the card's bottom-centre), size (font px at a 1080-wide frame), strip, dark, tilt }
  const card = (spec) => {
    const el = document.createElement('div'); el.className = 'card';
    if (spec.strip) { const s = document.createElement('div'); s.className = 'strip' + (spec.strip === true ? '' : ' ' + spec.strip); el.appendChild(s); el._strip = s; }
    const sheet = document.createElement('div'); sheet.className = 'sheet' + (spec.dark ? ' dark' : ''); sheet.innerHTML = spec.html; el.appendChild(sheet); el._sheet = sheet;
    root.appendChild(el); cards.push({ el, ...spec }); return el;
  };
  const Y = 0.235;   // skill cards sit high, clear of the platforms' top bar (14 %) and well above the caption zone
  card({ t0: 0.9, t1: 2.75, x: 0.5, y: 0.2, size: 40, tilt: -0.5, strip: 'gold', html: `<div class="line" style="text-align:center"><span class="sub" style="font-size:0.7em">CONTAGEM REGRESSIVA</span><br>LANÇAMENTO</div>` });
  card({ t0: 3.75, t1: 6.35, x: 0.5, y: Y, size: 48, tilt: 0.5, strip: true, html: `<div class="skill"><img src="./assets/icone-vocacao-feiticeiro.webp"><div><div class="kind">VOCAÇÃO</div><div class="name" style="font-size:1.25em">Feiticeiro</div></div></div>` });
  card({ t0: cue.faisca, t1: cue.faisca + 2.0, x: 0.5, y: Y, size: 46, tilt: -0.6, strip: true, html: skill(1, 'HABILIDADE BÁSICA', 'Faísca Arcana', 'ataque mágico com toda a Inteligência') });
  card({ t0: cue.explosao, t1: cue.explosao + 2.0, x: 0.5, y: Y, size: 46, tilt: 0.5, strip: 'gold', html: skill(2, 'HABILIDADE ESPECIAL', 'Explosão Arcana', 'a cada 3 ataques: 200% do dano mágico') });
  card({ t0: cue.fluxo, t1: cue.fluxo + 2.0, x: 0.5, y: Y, size: 46, tilt: -0.4, strip: true, html: skill(3, 'PASSIVA I', 'Fluxo Arcano', '+10% de dano mágico, para sempre') });
  card({ t0: cue.acumulo, t1: cue.acumulo + 2.7, x: 0.5, y: Y, size: 46, tilt: 0.4, strip: 'navy', html: skill(4, 'PASSIVA II', 'Acúmulo Arcano', 'até 3 cargas: +10% no próximo ataque, cada') });
  card({ t0: cue.cata, t1: cue.cata + 3.6, x: 0.5, y: Y, size: 46, tilt: -0.5, strip: 'gold', html: skill(5, 'SUPREMA', 'Cataclismo Arcano', 'a cada 7 ataques: 400% e +25% no sobreescudo') });
  // the end: the mark, the countdown, the date
  card({ t0: cue.end + 0.5, t1: 99, x: 0.5, y: 0.205, size: 40, tilt: 0, dark: true, html: `<img src="./assets/landing-logo.webp" style="display:block;height:2.4em;width:auto">` });
  card({ t0: cue.end + 1.4, t1: 99, x: 0.5, y: 0.3, size: 36, tilt: 0.3, strip: true, html: `<div class="line" style="text-align:center"><span class="sub" style="font-size:0.62em">FALTAM ${day} DIAS · LANÇAMENTO</span><br>19 · 12 · 2026</div>` });
  function layout() {
    const cv = H.renderer.domElement, r = cv.getBoundingClientRect();
    Object.assign(root.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    return r;
  }
  function update(t) {
    const r = layout(), k = Math.min(r.width, r.height) / 1080;
    for (const c of cards) {
      const u = t - c.t0, shown = t >= c.t0 && t < c.t1 + 0.4;
      if (!shown) { c.el.style.display = 'none'; continue; }
      c.el.style.display = 'block';
      const p = t < c.t1 ? rise(u) : fall(t - c.t1);
      c.el.style.fontSize = (c.size * k) + 'px';
      c.el._sheet.style.padding = '0.42em 0.9em 0.36em';
      const x = c.x * r.width, y = c.y * r.height;
      const w = c.el._sheet.offsetWidth, h = c.el._sheet.offsetHeight;
      if (c.el._strip) Object.assign(c.el._strip.style, { left: (-0.35 * c.size * k) + 'px', top: (0.28 * c.size * k) + 'px', width: (w + 0.7 * c.size * k) + 'px', height: (h * 0.62) + 'px', transform: 'rotate(-1.2deg)' });
      c.el.style.left = (x - w / 2) + 'px'; c.el.style.top = (y - h) + 'px';
      c.el.style.transform = `rotateX(${(1 - p) * 92}deg) rotateZ(${c.tilt}deg)`;
      c.el.style.visibility = p < 0.02 ? 'hidden' : 'visible';
    }
  }
  return { update, root };
}
