// Le géant : TOM / GIGANT en neuf tuiles élastiques qui remplissent l'écran.
// Les lettres sont redessinées à chaque image (pas étirées), donc leurs traits
// gardent la même épaisseur quelle que soit la largeur de la tuile.

// Les couleurs viennent des variables de style.css.
// tone : couleur de la tuile, la lettre prend la couleur « on- » associée.
// weight : largeur au repos. rest / active : arrondi de la tuile (0.5 = pilule).
const ROWS = [
  [
    { l: 'T', weight: 0.95, tone: 'primary', rest: 0.22, active: 0.36 },
    { l: 'O', weight: 1.0, tone: 'deep', rest: 0.5, active: 0.2 },
    { l: 'M', weight: 1.15, tone: 'coral', rest: 0.22, active: 0.36 },
  ],
  [
    { l: 'G', weight: 1.05, tone: 'container', rest: 0.5, active: 0.2 },
    { l: 'I', weight: 0.62, tone: 'lime', rest: 0.5, active: 0.22 },
    { l: 'G', weight: 1.05, tone: 'coral', rest: 0.22, active: 0.5 },
    { l: 'A', weight: 1.05, tone: 'primary', rest: 0.5, active: 0.2 },
    { l: 'N', weight: 1.05, tone: 'blush', rest: 0.22, active: 0.36 },
    { l: 'T', weight: 0.95, tone: 'container', rest: 0.4, active: 0.2 },
  ],
];

// ---------- Dessin des lettres dans une boîte w × h ----------
// tx / ty : épaisseur des traits verticaux / horizontaux.

const poly = (...pts) => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';

const GLYPHS = {
  T(w, h, tx, ty) {
    const a = (w - tx) / 2, b = (w + tx) / 2;
    return poly([0, 0], [w, 0], [w, ty], [b, ty], [b, h], [a, h], [a, ty], [0, ty]);
  },

  I(w, h, tx) {
    const t = Math.min(w, tx * 1.15), a = (w - t) / 2;
    return poly([a, 0], [a + t, 0], [a + t, h], [a, h]);
  },

  O(w, h, tx, ty) {
    const r = Math.min(w, h) / 2;
    return roundRect(0, 0, w, h, r) + roundRect(tx, ty, w - 2 * tx, h - 2 * ty, Math.max(0, r - Math.max(tx, ty)));
  },

  G(w, h, tx, ty) {
    const r = Math.min(w / 2, h * 0.32);
    const i = Math.max(0, r - Math.max(tx, ty));
    const g1 = Math.max(h * 0.34, r), g2 = h * 0.5, bar = Math.min(ty * 0.85, h * 0.17);
    const x = w * 0.52, R = w - tx, B = h - ty;
    return `M${w} ${g1}V${r}A${r} ${r} 0 0 0 ${w - r} 0H${r}A${r} ${r} 0 0 0 0 ${r}V${h - r}` +
      `A${r} ${r} 0 0 0 ${r} ${h}H${w - r}A${r} ${r} 0 0 0 ${w} ${h - r}V${g2}H${x}V${g2 + bar}H${R}V${B - i}` +
      `A${i} ${i} 0 0 1 ${R - i} ${B}H${tx + i}A${i} ${i} 0 0 1 ${tx} ${B - i}V${ty + i}` +
      `A${i} ${i} 0 0 1 ${tx + i} ${ty}H${R - i}A${i} ${i} 0 0 1 ${R} ${ty + i}V${g1}Z`;
  },

  M(w, h, tx) {
    const k = tx * 1.05, v = h * 0.45;
    const slope = v / (w / 2 - k);
    const d = Math.min(tx * Math.hypot(1, slope), h * 0.42);
    return poly([0, h], [0, 0], [k, 0], [w / 2, v], [w - k, 0], [w, 0], [w, h],
      [w - tx, h], [w - tx, d], [w / 2, v + d], [tx, d], [tx, h]);
  },

  N(w, h, tx) {
    const slope = (h * 0.7) / Math.max(1, w - 2 * tx);
    const d = Math.min(tx * Math.hypot(1, slope), h * 0.5);
    return poly([0, h], [0, 0], [tx, 0], [w - tx, h - d], [w - tx, 0], [w, 0], [w, h],
      [w - tx, h], [tx, d], [tx, h]);
  },

  A(w, h, tx, ty) {
    const a = tx * 0.6, f = tx * 1.08, m = w / 2;
    const left = y => (m - a) * (1 - y / h) + f;
    const b1 = h * 0.63, b2 = b1 + Math.min(ty * 0.85, h * 0.18);
    const y0 = h * (1 - (m - f) / (m - a));
    let d = poly([0, h], [m - a, 0], [m + a, 0], [w, h], [w - f, h], [w - left(b2), b2], [left(b2), b2], [f, h]);
    if (y0 < b1) d += poly([m, y0], [w - left(b1), b1], [left(b1), b1]);
    return d;
  },
};

function roundRect(x, y, w, h, r) {
  if (w <= 0 || h <= 0) return '';
  r = Math.min(r, w / 2, h / 2);
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}` +
    `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

// ---------- Mise en place ----------

const NS = 'http://www.w3.org/2000/svg';
const root = document.documentElement;
const hero = document.querySelector('.hero');
const giant = document.querySelector('.giant');
const caption = document.querySelector('.scale');
const captionValue = caption.querySelector('span');
const bar = document.querySelector('.bar');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const svg = document.createElementNS(NS, 'svg');
svg.setAttribute('aria-hidden', 'true');
giant.append(svg);

const spring = value => ({ x: value, v: 0, to: value });
const rows = ROWS.map(tiles => ({
  height: spring(1),
  tiles: tiles.map(t => {
    const rect = document.createElementNS(NS, 'rect');
    const path = document.createElementNS(NS, 'path');
    rect.style.fill = `var(--${t.tone})`;
    path.style.fill = path.style.stroke = `var(--on-${t.tone})`;
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('fill-rule', 'evenodd');
    svg.append(rect, path);
    return { ...t, rect, path, width: spring(t.weight), press: spring(0) };
  }),
}));
const springs = rows.flatMap(r => [r.height, ...r.tiles.flatMap(t => [t.width, t.press])]);

root.classList.add('js');

let size = {};
function measure() {
  const css = getComputedStyle(root);
  const px = name => parseFloat(css.getPropertyValue(name));
  const pad = parseFloat(getComputedStyle(giant).top);
  size = {
    pad,
    fullW: root.clientWidth - pad * 2 - px('--rail'),
    fullH: hero.offsetHeight - pad - px('--caption'),
    logoW: px('--logo-w'),
    logoH: px('--logo-h'),
  };
}

const lerp = (a, b, t) => a + (b - a) * t;
const shrink = () => Math.min(1, Math.max(0, scrollY / (size.fullH - size.logoH)));

// ---------- Réaction au pointeur ----------

let pointer = null;      // position dans le géant, de 0 à 1
let lastMove = -Infinity;

function aim(now) {
  let p = pointer;
  if (calm.matches || shrink() > 0.98) p = null;
  else if (now - lastMove > 2500) {
    // Personne ne le touche : le géant respire tout seul.
    const t = now / 1000;
    p = { x: 0.5 + 0.5 * Math.sin(t * 0.7), y: 0.5 + 0.45 * Math.sin(t * 0.43 + 1) };
  }

  rows.forEach((row, r) => {
    const near = p ? Math.exp(-(((p.y - (r + 0.5) / 2) / 0.32) ** 2)) : 0;
    row.height.to = 1 + 0.75 * near;
    const total = row.tiles.reduce((s, t) => s + t.weight, 0);
    let x = 0;
    row.tiles.forEach(t => {
      const centre = (x + t.weight / 2) / total;
      x += t.weight;
      const hit = p ? near * Math.exp(-(((p.x - centre) / (0.62 / row.tiles.length)) ** 2)) : 0;
      t.press.to = hit;
      t.width.to = t.weight * (1 + 1.5 * hit);
    });
  });
}

function step(dt) {
  let moving = false;
  for (const s of springs) {
    s.v += ((s.to - s.x) * 170 - s.v * 15) * dt;
    s.x += s.v * dt;
    if (Math.abs(s.to - s.x) > 0.001 || Math.abs(s.v) > 0.01) moving = true;
  }
  return moving;
}

// ---------- Dessin ----------

function draw() {
  const p = shrink();
  // Le contenu pousse le géant vers le haut : il s'écrase, puis se resserre.
  const W = lerp(size.fullW, size.logoW, p * p);
  const H = Math.max(size.logoH, size.fullH - scrollY);
  const gap = Math.max(2, Math.min(W, H) * 0.014);
  const stem = Math.min((W / 6) * 0.26, H * 0.12);

  svg.setAttribute('width', W);
  svg.setAttribute('height', H);

  const heights = rows.reduce((s, r) => s + r.height.x, 0);
  let y = 0;
  for (const row of rows) {
    const h = (H - gap) * row.height.x / heights;
    const widths = row.tiles.reduce((s, t) => s + t.width.x, 0);
    const free = W - gap * (row.tiles.length - 1);
    let x = 0;
    for (const t of row.tiles) {
      const w = free * t.width.x / widths;
      const round = Math.min(0.5, Math.max(0.1, lerp(t.rest, t.active, t.press.x)));
      t.rect.setAttribute('x', x);
      t.rect.setAttribute('y', y);
      t.rect.setAttribute('width', w);
      t.rect.setAttribute('height', h);
      t.rect.setAttribute('rx', Math.min(w, h) * round);

      const lw = w * 0.66, lh = h * 0.74;
      const share = t.l === 'M' ? 0.27 : t.l === 'A' ? 0.26 : t.l === 'I' ? 0.8 : 0.33;
      const tx = Math.min(stem, lw * share), ty = Math.min(stem, lh * 0.22);
      // Un contour de la même couleur arrondit les angles de la lettre.
      const c = Math.min(tx, ty) * 0.14;
      t.path.setAttribute('d', GLYPHS[t.l](lw - 2 * c, lh - 2 * c, tx - 2 * c, ty - 2 * c));
      t.path.setAttribute('stroke-width', 2 * c);
      t.path.setAttribute('transform', `translate(${x + (w - lw) / 2 + c} ${y + (h - lh) / 2 + c})`);
      x += w + gap;
    }
    y += h + gap;
  }

  caption.style.transform = `translateY(${size.pad + H}px)`;
  captionValue.textContent = '1:' + Math.max(1, Math.round((size.fullW * size.fullH) / (W * H)));
  bar.classList.toggle('on', p === 1);
  placeTools(p, W, H);
  drawProgress();
  drawWave();
  caption.style.visibility = p === 1 && root.clientWidth < 900 ? 'hidden' : 'visible';
}

// Langue et thème : au bout du géant, puis sous le petit logo (dans la barre sur mobile).
const tools = document.querySelector('.tools');
function placeTools(p, W, H) {
  const w = tools.offsetWidth;
  let x, y = size.pad + H + 3;
  if (root.clientWidth < 900) {
    const t = Math.min(1, Math.max(0, (p - 0.9) / 0.1));
    x = size.pad + size.fullW - w;
    y = lerp(y, size.pad + size.logoH / 2 - 17, t);
  } else {
    x = size.pad + Math.max(0, W - w);
    y += 38 * Math.min(1, Math.max(0, (w + 150 - W) / 60));
  }
  tools.style.transform = `translate(${x}px, ${y}px)`;
}

// ---------- Boucle : elle s'arrête quand plus rien ne bouge ----------

let frame = 0, before = 0;
function tick(now) {
  frame = 0;
  aim(now);
  const elapsed = Math.min(0.05, (now - before) / 1000 || 0.016);
  before = now;
  let moving = false;
  for (let i = 0; i < 4; i++) moving = step(elapsed / 4) || moving;
  draw();
  if (flowWave(elapsed)) moving = true;
  if (moving || (!calm.matches && shrink() <= 0.98)) wake();
}
function wake() {
  if (!frame) frame = requestAnimationFrame(tick);
}

// ---------- Chiffres élastiques des tuiles ----------
// Même principe que le géant : un trait d'épaisseur constante, redessiné à la bonne largeur.

const DIGITS = {
  0: (a, b, c, d, r) => `M${a} ${b + r}A${r} ${r} 0 0 1 ${a + r} ${b}H${c - r}A${r} ${r} 0 0 1 ${c} ${b + r}V${d - r}` +
    `A${r} ${r} 0 0 1 ${c - r} ${d}H${a + r}A${r} ${r} 0 0 1 ${a} ${d - r}Z`,
  1: (a, b, c, d) => `M${a} ${b + (c - a) * 0.7}L${c} ${b}V${d}`,
  2: (a, b, c, d, r) => `M${a} ${b + r * 1.5}V${b + r}A${r} ${r} 0 0 1 ${a + r} ${b}H${c - r}A${r} ${r} 0 0 1 ${c} ${b + r}` +
    `V${b + (d - b) * 0.4}L${a} ${d}H${c}`,
  4: (a, b, c, d) => `M${a + (c - a) * 0.5} ${b}L${a} ${b + (d - b) * 0.7}H${c}M${a + (c - a) * 0.74} ${b + (d - b) * 0.42}V${d}`,
  5: (a, b, c, d, r) => { const m = b + (d - b) * 0.42; return `M${c} ${b}H${a}V${m}H${c - r}A${r} ${r} 0 0 1 ${c} ${m + r}V${d - r}` +
    `A${r} ${r} 0 0 1 ${c - r} ${d}H${a + r}A${r} ${r} 0 0 1 ${a} ${d - r}V${d - r * 1.5}`; },
  6: (a, b, c, d, r) => { const m = b + (d - b) * 0.44; return `M${c} ${b + r * 1.4}V${b + r}A${r} ${r} 0 0 0 ${c - r} ${b}H${a + r}` +
    `A${r} ${r} 0 0 0 ${a} ${b + r}V${d - r}A${r} ${r} 0 0 0 ${a + r} ${d}H${c - r}A${r} ${r} 0 0 0 ${c} ${d - r}` +
    `V${m + r}A${r} ${r} 0 0 0 ${c - r} ${m}H${a}`; },
  8: (a, b, c, d, r) => { const m = b + (d - b) * 0.47; return DIGITS[0](a, b, c, m, r) + DIGITS[0](a, m, c, d, r); },
  9: (a, b, c, d, r) => { const m = d - (d - b) * 0.44; return `M${a} ${d - r * 1.4}V${d - r}A${r} ${r} 0 0 0 ${a + r} ${d}H${c - r}` +
    `A${r} ${r} 0 0 0 ${c} ${d - r}V${b + r}A${r} ${r} 0 0 0 ${c - r} ${b}H${a + r}A${r} ${r} 0 0 0 ${a} ${b + r}` +
    `V${m - r}A${r} ${r} 0 0 0 ${a + r} ${m}H${c}`; },
};

const numbers = new ResizeObserver(entries => entries.forEach(({ target }) => drawNumber(target)));
document.querySelectorAll('.num').forEach(el => {
  const pic = document.createElementNS(NS, 'svg');
  pic.setAttribute('aria-hidden', 'true');
  pic.append(document.createElementNS(NS, 'path'));
  el.dataset.value = el.textContent;
  el.append(pic);
  numbers.observe(el);
});

function drawNumber(el) {
  const W = el.clientWidth, H = el.clientHeight;
  const digits = [...el.dataset.value];
  const share = n => (n === '1' ? 0.55 : 1);
  const total = digits.reduce((s, n) => s + share(n), 0);
  const gap = Math.max(5, W * 0.03);
  const unit = Math.min((W - gap * (digits.length - 1)) / total, H * 1.15);
  const t = Math.min(unit * 0.26, H * 0.17);
  let x = 0, d = '';
  for (const n of digits) {
    const w = unit * share(n);
    const a = x + t / 2, c = x + w - t / 2, b = t / 2, e = H - t / 2;
    d += DIGITS[n](a, b, c, e, Math.max(1, Math.min((c - a) / 2, (e - b) * 0.21)));
    x += w + gap;
  }
  const path = el.querySelector('path');
  path.setAttribute('d', d);
  path.setAttribute('stroke-width', t);
}

// ---------- Progression ondulée ----------

const progress = document.createElementNS(NS, 'svg');
progress.setAttribute('class', 'progress');
progress.setAttribute('aria-hidden', 'true');
const [left, done] = ['left', 'done'].map(name => {
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('class', name);
  progress.append(path);
  return path;
});
hero.append(progress);

function drawProgress() {
  const start = size.fullH - size.logoH;
  const shown = scrollY >= start;
  progress.style.visibility = shown ? 'visible' : 'hidden';
  if (!shown) return;
  const W = progress.clientWidth - 6;
  const q = Math.min(1, (scrollY - start) / Math.max(1, root.scrollHeight - innerHeight - start));
  const end = Math.max(1, q * W);
  // L'onde s'aplatit au début et à la fin, comme l'indicateur de Material 3.
  const height = 4 * Math.min(1, q * 12, (1 - q) * 12);
  let d = `M3 10`;
  for (let x = 1; x <= end; x += 1.5) d += `L${(3 + x).toFixed(1)} ${(10 + height * Math.sin(x / 3.6 - scrollY / 40)).toFixed(2)}`;
  done.setAttribute('d', d);
  left.setAttribute('d', end + 12 < W ? `M${3 + end + 12} 10H${3 + W}` : '');
}

// ---------- Barre de défilement ondulée ----------
// Comme le lecteur audio d'Android : la partie lue ondule, le reste est droit.
// Le clavier, la molette et le tactile gardent le défilement normal du navigateur.

const make = (name, attrs = {}) => {
  const el = document.createElementNS(NS, name);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  return el;
};

const wave = make('svg', { class: 'wave', 'aria-hidden': 'true' });
const waveHit = make('rect', { class: 'hit', width: '100%', height: '100%' });
const waveLeft = make('path', { class: 'left' });
const waveDone = make('path', { class: 'done' });
const waveThumb = make('rect', { class: 'thumb', x: 6, width: 26, height: 9, rx: 4.5 });
wave.append(waveHit, waveLeft, waveDone, waveThumb);
document.body.append(wave);

const maxScroll = () => Math.max(1, root.scrollHeight - innerHeight);
let phase = 0, speed = 0, lastScroll = scrollY;

// L'onde coule pendant qu'on défile, puis ralentit.
function flowWave(dt) {
  const moved = Math.abs(scrollY - lastScroll);
  lastScroll = scrollY;
  if (calm.matches) return false;
  speed = Math.min(9, speed * Math.exp(-dt * 1.8) + moved * 0.05);
  phase += speed * dt;
  return speed > 0.05;
}

function drawWave() {
  if (!wave.clientHeight) return;
  const top = 14, L = wave.clientHeight - top * 2, X = 19;
  const at = top + Math.min(1, scrollY / maxScroll()) * L;
  const end = at - 11;
  let d = '';
  for (let y = top; y <= end; y += 3) {
    // Plate aux deux bouts pour se raccorder proprement.
    const amp = (4.5 + Math.min(2.5, speed * 0.4)) * Math.min(1, (y - top) / 24, (end - y) / 16);
    d += `${d ? 'L' : 'M'}${(X + amp * Math.sin(y / 5.6 - phase)).toFixed(2)} ${y}`;
  }
  waveDone.setAttribute('d', d);
  waveLeft.setAttribute('d', at + 11 < top + L ? `M${X} ${at + 11}V${top + L}` : '');
  waveThumb.setAttribute('y', at - 4.5);
}

function dragTo(e) {
  const box = wave.getBoundingClientRect();
  const q = Math.min(1, Math.max(0, (e.clientY - box.top - 14) / (box.height - 28)));
  scrollTo({ top: q * maxScroll(), behavior: 'instant' });
}
wave.addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault();
  wave.setPointerCapture(e.pointerId);
  wave.classList.add('held');
  dragTo(e);
});
wave.addEventListener('pointermove', e => { if (wave.classList.contains('held')) dragTo(e); });
for (const type of ['pointerup', 'pointercancel']) wave.addEventListener(type, () => wave.classList.remove('held'));

// ---------- Clair / sombre ----------

const themeButton = document.querySelector('.theme');
const darkDevice = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : darkDevice.matches);

function showTheme() {
  const dark = isDark();
  themeButton.classList.toggle('dark', dark);
  const label = dark ? themeButton.dataset.toLight : themeButton.dataset.toDark;
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  const colour = getComputedStyle(document.body).backgroundColor;
  document.querySelectorAll('meta[name="theme-color"]').forEach(meta => { meta.content = colour; });
}

themeButton.addEventListener('click', () => {
  const change = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* stockage bloqué : le choix vaut pour cette page */ }
    showTheme();
  };
  if (document.startViewTransition && !calm.matches) document.startViewTransition(change);
  else change();
});
darkDevice.addEventListener('change', showTheme);
showTheme();

// ---------- Intro vivante ----------
// Les gribouillis s'écartent de la souris, les anneaux et le cookie la suivent.
// Un clic sur le cookie change son nombre de lobes.

const intro = document.querySelector('.intro');
const badge = document.querySelector('.badge');
const layers = [...badge.querySelectorAll('.ring, .disc, .cookie')];
const cookie = badge.querySelector('.cookie');
const squiggle = document.querySelector('.squiggle');
const doodles = [...squiggle.querySelectorAll('path')].map(path => {
  const parts = path.getAttribute('d').match(/[A-Z]|-?[\d.]+/g);
  const points = [];
  parts.forEach((part, i) => {
    if (/[A-Z]/.test(part)) return;
    const last = points[points.length - 1];
    if (last && last.length === 1) last.push(i); else points.push([i]);
  });
  return { path, parts, points: points.map(([ix, iy]) => ({ ix, iy, x: +parts[ix], y: +parts[iy], dx: spring(0), dy: spring(0) })) };
});

const pull = { x: spring(0), y: spring(0), on: spring(0), morph: spring(1) };
const LOBES = [8, 5, 12, 6, 10];
let lobe = 0, lobesFrom = 8, lobesTo = 8, angle = 0, spin = 0, mouse = null, introFrame = 0, introBefore = 0, introSeen = false;

function push(s, dt, stiffness, damping) {
  s.v += ((s.to - s.x) * stiffness - s.v * damping) * dt;
  s.x += s.v * dt;
}

function animateIntro(now) {
  introFrame = 0;
  const dt = Math.min(0.04, (now - introBefore) / 1000 || 0.016);
  introBefore = now;
  const t = now / 1000;

  let spot = null;
  if (mouse) {
    const box = badge.getBoundingClientRect();
    pull.x.to = Math.max(-1, Math.min(1, (mouse.x - box.left - box.width / 2) / 420));
    pull.y.to = Math.max(-1, Math.min(1, (mouse.y - box.top - box.height / 2) / 320));
    const matrix = squiggle.getScreenCTM();
    if (matrix) spot = new DOMPoint(mouse.x, mouse.y).matrixTransform(matrix.inverse());
  } else pull.x.to = pull.y.to = 0;
  pull.on.to = mouse ? 1 : 0;
  push(pull.x, dt, 90, 9);
  push(pull.y, dt, 90, 9);
  push(pull.on, dt, 120, 11);
  push(pull.morph, dt, 130, 10);

  const on = pull.on.x;
  layers.forEach((layer, i) => {
    const reach = 6 + i * 9;
    const breath = i < 3 ? 1 + 0.035 * Math.sin(t * 1.3 - i * 0.6) + on * (0.1 - i * 0.03) : 1 + on * 0.05;
    layer.style.transform = `translate(${(pull.x.x * reach).toFixed(2)}px, ${(pull.y.x * reach).toFixed(2)}px) scale(${breath.toFixed(4)})`;
  });

  spin *= Math.exp(-dt * 1.6);
  angle += dt * (0.16 + 1.1 * on + spin);
  const amp = 0.05 + 0.06 * on, m = pull.morph.x;
  let d = '';
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    const r = 88 * (1 + amp * ((1 - m) * Math.cos(lobesFrom * a) + m * Math.cos(lobesTo * a)));
    d += `${i ? 'L' : 'M'}${(200 + r * Math.cos(a + angle)).toFixed(1)} ${(200 + r * Math.sin(a + angle)).toFixed(1)}`;
  }
  cookie.setAttribute('d', d + 'Z');

  doodles.forEach(({ path, parts, points }, n) => {
    const out = parts.slice();
    points.forEach((pt, i) => {
      const wobble = 10 + 16 * on;
      let x = Math.sin(t * 0.9 + i * 1.7 + n * 2) * wobble, y = Math.cos(t * 0.75 + i * 1.3 + n) * wobble;
      if (spot) {
        const ax = pt.x - spot.x, ay = pt.y - spot.y, dist = Math.hypot(ax, ay) || 1;
        const force = 150 * Math.exp(-((dist / 300) ** 2));
        x += (ax / dist) * force;
        y += (ay / dist) * force;
      }
      pt.dx.to = x; pt.dy.to = y;
      push(pt.dx, dt, 70, 8);
      push(pt.dy, dt, 70, 8);
      out[pt.ix] = (pt.x + pt.dx.x).toFixed(1);
      out[pt.iy] = (pt.y + pt.dy.x).toFixed(1);
    });
    path.setAttribute('d', out.join(' '));
  });
  wakeIntro();
}
function wakeIntro() {
  if (!introFrame && introSeen && !calm.matches) introFrame = requestAnimationFrame(animateIntro);
}

new IntersectionObserver(([entry]) => { introSeen = entry.isIntersecting; wakeIntro(); }).observe(intro);
calm.addEventListener('change', wakeIntro);
intro.addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
for (const type of ['pointerleave', 'pointercancel']) intro.addEventListener(type, () => { mouse = null; });
badge.addEventListener('click', () => {
  lobesFrom = lobesTo;
  lobe = (lobe + 1) % LOBES.length;
  lobesTo = LOBES[lobe];
  pull.morph.x = 0;
  pull.morph.v = 0;
  spin = 9;
});

addEventListener('pointermove', e => {
  const box = svg.getBoundingClientRect();
  pointer = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  lastMove = performance.now();
  wake();
}, { passive: true });
addEventListener('pointerdown', e => {
  const box = svg.getBoundingClientRect();
  pointer = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  lastMove = performance.now();
  wake();
}, { passive: true });
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', () => { measure(); wake(); });
calm.addEventListener('change', wake);

measure();
draw();
wake();
