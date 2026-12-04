// Paper title cards over the frame: cut cream card with a thin dark edge, a pale lip on the lit (upper-left) side and
// a soft violet shadow; a crimson strip glued behind. They fold up about their bottom crease with a springy overshoot
// and fold away the same way: driven by the film clock (update(t)), so every capture repeats. Text in pt-BR.
const FIBRE = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.2  0 0 0 0.22 0"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>')}")`;

const CSS = `
@font-face { font-family: 'Cinzel'; font-weight: 700; src: url('./assets/cinzel-latin-700-normal.woff2') format('woff2'); }
@font-face { font-family: 'Cinzel'; font-weight: 600; src: url('./assets/cinzel-latin-600-normal.woff2') format('woff2'); }
#titles { position: fixed; pointer-events: none; overflow: hidden; perspective: 1400px; }
#titles .card { position: absolute; transform-origin: 50% 100%; backface-visibility: hidden; will-change: transform; }
#titles .sheet { position: relative; background: #efe2c4 ${FIBRE}; color: #2a1d26; font-family: 'Cinzel', Georgia, serif; font-weight: 700;
  border-radius: 0.3em; box-shadow: 0 0 0 0.09em #3a2418, inset 0.12em 0.12em 0 rgba(255,250,236,0.85), inset -0.1em -0.1em 0 rgba(120,80,60,0.25), 0.35em 0.6em 1.1em rgba(18,8,40,0.55); }
#titles .strip { position: absolute; border-radius: 0.25em; background: #b0302c ${FIBRE}; box-shadow: 0 0 0 0.08em #3a1418, inset 0.1em 0.1em 0 rgba(255,200,180,0.5), 0.25em 0.45em 0.9em rgba(18,8,40,0.5); }
#titles .line { white-space: nowrap; letter-spacing: 0.04em; }
#titles .sub { font-weight: 600; letter-spacing: 0.12em; color: #7a1f24; }
#titles .tag { font-weight: 700; }
#titles .tag .dot { display: inline-block; width: 0.55em; height: 0.55em; border-radius: 50%; background: #b0302c; margin-right: 0.45em; box-shadow: inset 0.06em 0.06em 0 rgba(255,220,200,0.6); vertical-align: 0.05em; }
#titles .dark { background: #2b2140 ${FIBRE}; box-shadow: 0 0 0 0.09em #120a1c, inset 0.12em 0.12em 0 rgba(190,170,240,0.45), 0.35em 0.6em 1.2em rgba(10,4,24,0.6); }
`;

/** A damped hinge: 0 flat (folded back, 90 deg) .. 1 standing, overshoot ~10 % and a quiver, settled by ~0.9 s. */
const rise = (u) => (u <= 0 ? 0 : 1 - Math.exp(-6.5 * u) * Math.cos(10.5 * u));
const fall = (u) => (u <= 0 ? 1 : u >= 0.4 ? 0 : 1 - (u / 0.4) ** 2);

export async function preloadFonts() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  try { await Promise.all([document.fonts.load("700 40px 'Cinzel'"), document.fonts.load("600 40px 'Cinzel'")]); } catch (e) { /* the serif fallback still reads */ }
}

export function createTitles(H, { heroes = [] } = {}) {
  const root = document.createElement('div'); root.id = 'titles'; document.body.appendChild(root);
  const cards = [];
  // spec: { t0, t1, html, x, y (0..1 of the frame: the card's bottom-centre), size (font px at 1080p), strip, dark, tilt }
  const card = (spec) => {
    const el = document.createElement('div'); el.className = 'card';
    if (spec.strip) { const s = document.createElement('div'); s.className = 'strip'; el.appendChild(s); el._strip = s; }
    const sheet = document.createElement('div'); sheet.className = 'sheet' + (spec.dark ? ' dark' : ''); sheet.innerHTML = spec.html; el.appendChild(sheet); el._sheet = sheet;
    root.appendChild(el); cards.push({ el, ...spec }); return el;
  };
  card({ t0: 2.3, t1: 8.3, x: 0.5, y: 0.9, size: 46, tilt: -0.6, strip: true, html: `<div class="line">Por eras, Yggdrasil guardou os mundos de Nocthera</div>` });
  card({ t0: 10.8, t1: 13.9, x: 0.5, y: 0.9, size: 48, tilt: 0.5, strip: true, html: `<div class="line">Mas a lua sangrou…</div>` });
  card({ t0: 14.2, t1: 17.6, x: 0.5, y: 0.9, size: 54, tilt: -0.4, strip: true, html: `<div class="line">…e o Caos despertou.</div>` });
  card({ t0: 19.0, t1: 26.5, x: 0.5, y: 0.92, size: 50, tilt: 0.4, strip: true, html: `<div class="line">Seis povos. Seis vocações.</div>` });
  card({ t0: 28.0, t1: 32.6, x: 0.5, y: 0.9, size: 58, tilt: -0.5, strip: true, html: `<div class="line">Forje a sua lenda.</div>` });
  card({ t0: 35.0, t1: 99, x: 0.5, y: 0.235, size: 40, tilt: 0, dark: true, html: `<img src="./assets/landing-logo.webp" style="display:block;height:2.6em;width:auto">` });
  card({ t0: 36.4, t1: 99, x: 0.5, y: 0.92, size: 46, tilt: -0.3, strip: true, html: `<div class="line" style="text-align:center"><span class="sub" style="font-size:0.62em">LANÇAMENTO</span><br>19 · 12 · 2026</div>` });
  // hero tags: a small card that follows each hero's head on screen
  const tags = heroes.map((h) => { const el = card({ t0: h.t, t1: 26.4, x: 0, y: 0, size: 30, tilt: 0, html: `<div class="line tag"><span class="dot"></span>${h.label}</div>`, follow: h }); return el; });
  const v = new H.THREE.Vector3();
  function layout() {
    const cv = H.renderer.domElement, r = cv.getBoundingClientRect();
    Object.assign(root.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    return r;
  }
  function update(t) {
    const r = layout(), k = r.height / 1080;
    for (const c of cards) {
      const u = t - c.t0, shown = t >= c.t0 && t < c.t1 + 0.42;
      if (!shown) { c.el.style.display = 'none'; continue; }
      c.el.style.display = 'block';
      const p = t < c.t1 ? rise(u) : fall(t - c.t1);
      const ang = (1 - p) * 92;
      c.el.style.fontSize = (c.size * k) + 'px';
      c._sheetPad ||= true;
      c.el._sheet.style.padding = '0.42em 1.0em 0.36em';
      let x = c.x * r.width, y = c.y * r.height;
      if (c.follow) {
        v.set(...c.follow.at).project(H.camera);
        x = (v.x * 0.5 + 0.5) * r.width; y = (-v.y * 0.5 + 0.5) * r.height - 6 * k;
        c.el.style.display = v.z < 1 && x > -200 && x < r.width + 200 ? 'block' : 'none';
      }
      const w = c.el._sheet.offsetWidth, h = c.el._sheet.offsetHeight;
      if (c.el._strip) Object.assign(c.el._strip.style, { left: (-0.35 * c.size * k) + 'px', top: (0.28 * c.size * k) + 'px', width: (w + 0.7 * c.size * k) + 'px', height: (h * 0.62) + 'px', transform: 'rotate(-1.2deg)' });
      c.el.style.left = (x - w / 2) + 'px'; c.el.style.top = (y - h) + 'px';
      c.el.style.transform = `rotateX(${ang}deg) rotateZ(${c.tilt}deg)`;
      c.el.style.visibility = p < 0.02 ? 'hidden' : 'visible';
    }
  }
  return { update, root };
}
