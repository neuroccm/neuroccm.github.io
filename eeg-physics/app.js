{
const $ = id => document.getElementById(id), rad = Math.PI / 180, { R, kernel, at, survives } = Head, SK = 50;
const css = n => { const e = css.el || (css.el = document.body.appendChild(Object.assign(document.createElement('i'), { hidden: true }))); e.style.color = `var(--${n})`; return getComputedStyle(e).color; };
const rgb = n => css(n).match(/[\d.]+/g).slice(0, 3).map(Number);
let C = {}; const colours = () => { C = {}; for (const n of ['bg', 'ink', 'soft', 'line', 'neg', 'pos', 'mid', 'bone', 'csf', 'skin', 'tint', 'peach']) { C[n] = css(n); C[n + 'A'] = rgb(n); } };
colours();
const font = (s = 14, w = 500) => `${w} ${s}px Archivo, Arial, sans-serif`;

/* Canvas registry: view(id, height as a function of width, draw) */
const views = {};
function paint(id) { const v = views[id], el = $(id), w = el.clientWidth; if (!w) return; const h = v.h(w), d = Math.min(2, devicePixelRatio || 1);
  if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); el.style.height = h + 'px'; }
  const g = el.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round'; v.draw(g, w, h, d); }
const sizes = new ResizeObserver(es => es.forEach(e => paint(e.target.id)));
const view = (id, h, draw) => { views[id] = { h, draw }; sizes.observe($(id)); };
const all = () => { colours(); Object.keys(views).forEach(paint); };
new MutationObserver(all).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', all);
document.fonts?.ready.then(all);

const txt = (g, s, x, y, o = {}) => { g.font = font(o.s || 14, o.w || 500); g.fillStyle = o.c || C.ink; g.textAlign = o.a || 'left'; g.textBaseline = o.b || 'alphabetic';
  if (o.halo) { g.strokeStyle = o.halo; g.lineWidth = 4; g.strokeText(s, x, y); } g.fillText(s, x, y); };
const line = (g, pts, c, w = 2, dash = []) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
const dot = (g, x, y, r, c, ring) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (c) { g.fillStyle = c; g.fill(); } if (ring) { g.strokeStyle = ring; g.lineWidth = 2; g.stroke(); } };
const arrow = (g, x0, y0, x1, y1, c, w = 4) => { const a = Math.atan2(y1 - y0, x1 - x0), k = w * 2.6; line(g, [[x0, y0], [x1 - k * .8 * Math.cos(a), y1 - k * .8 * Math.sin(a)]], c, w);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - k * Math.cos(a - .5), y1 - k * Math.sin(a - .5)); g.lineTo(x1 - k * Math.cos(a + .5), y1 - k * Math.sin(a + .5)); g.fillStyle = c; g.fill(); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/* diverging colour in steps, t from -1 to 1 */
const lut = t => { const k = Math.round(clamp(Math.abs(t), 0, 1) * 7) / 7, p = t < 0 ? C.negA : C.posA; return C.midA.map((m, i) => m + (p[i] - m) * k * .92); };
const seg = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; [...$(id).children].forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v, b); });
const slide = (id, fmt, fn) => { const e = $(id), f = () => { $(id + 'O').textContent = fmt(+e.value); fn(+e.value); }; e.addEventListener('input', f); $(id + 'O').textContent = fmt(+e.value); return +e.value; };
const uv = v => { const a = Math.abs(v), s = a >= 10 ? a.toFixed(0) : a.toFixed(1); return (+s === 0 ? '' : v < 0 ? '−' : '+') + s + ' µV'; };
function drag(id, fn, src) { const el = $(id); let on = false;
  /* On touch screens a drag must start near the source, so the page still scrolls elsewhere */
  const near = e => { const b = el.getBoundingClientRect(), [x, y] = src(b.width); return Math.hypot(e.clientX - b.left - x, e.clientY - b.top - y) < 48; };
  el.addEventListener('touchstart', e => { if (near(e.touches[0])) e.preventDefault(); }, { passive: false }); const go = e => { const b = el.getBoundingClientRect(); fn(e.clientX - b.left, e.clientY - b.top, b.width, b.height); };
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !near(e)) return; on = true; el.setPointerCapture(e.pointerId); go(e); }); el.addEventListener('pointermove', e => on && go(e)); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => on = false); }
/* pixel image of f(x, y) in device pixels, transparent where f gives null */
function image(g, x, y, w, h, d, f) { const W = Math.round(w * d), H = Math.round(h * d), im = new ImageData(W, H), D = im.data; const pal = []; for (let i = -7; i <= 7; i++) pal.push(lut(i / 7));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = f((i + .5) / d, (j + .5) / d); if (t === null) continue; const c = pal[7 + Math.round(clamp(t, -1, 1) * 7)], k = (j * W + i) * 4; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255; }
  image.c ||= document.createElement('canvas'); image.c.width = W; image.c.height = H; image.c.getContext('2d').putImageData(im, 0, 0); g.drawImage(image.c, x, y, w, h); }

/* ---------- Opening head ---------- */
const hero = { a: -35, d: 6, t: 0, q: 100 };
const heroK = () => { const r0 = R[0] - hero.d / 1000; return { r0, k: kernel(r0, SK), pr: -hero.q * Math.cos(hero.t * rad), pt: hero.q * Math.sin(hero.t * rad) }; };
const wrap = a => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
const heroV = (h, ang) => { const g = wrap(ang - hero.a * rad); return h.pr * at(h.k.rad, g) + h.pt * at(h.k.tan, g) * Math.sign(g); };
view('head', w => w * .93, (g, w, H, d) => {
  const cx = w / 2, cy = w * .5, S = w * .335 / R[3], h = heroK(), inn = Head.inside(h.r0, SK), { NR, NG } = Head, a0 = hero.a * rad, r4 = R[3] * S;
  const P = (r, a) => [cx + r * S * Math.sin(a), cy - r * S * Math.cos(a)];
  // neck and ears
  g.fillStyle = C.skin; g.beginPath(); g.moveTo(cx - r4 * .5, cy + r4 * .7); g.quadraticCurveTo(cx - r4 * .42, H * .93, cx - r4 * .62, H); g.lineTo(cx + r4 * .62, H); g.quadraticCurveTo(cx + r4 * .42, H * .93, cx + r4 * .5, cy + r4 * .7); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * r4 * 1.02, cy + r4 * .2, r4 * .1, r4 * .2, s * .15, 0, 7); g.fill(); }
  // voltage halo
  const top = 42 / (w * .1);
  for (let i = -124; i < 124; i++) { const a = i * rad, v = heroV(h, a), v2 = heroV(h, a + rad), q = [[r4, a], [r4 + Math.abs(v) / top, a], [r4 + Math.abs(v2) / top, a + rad * 1.05], [r4, a + rad * 1.05]].map(([r, b]) => [cx + r * Math.sin(b), cy - r * Math.cos(b)]);
    g.beginPath(); q.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.fillStyle = v < 0 ? C.neg : C.pos; g.fill(); }
  // scalp, bone, fluid
  image(g, cx - r4, cy - r4, 2 * r4, 2 * r4, d, (x, y) => { const X = (x - r4) / S, Y = (r4 - y) / S, r = Math.hypot(X, Y); if (r > R[3]) return null; const a = Math.atan2(X, Y);
    if (r > R[2]) return heroV(h, a) / 40;
    if (r > R[0]) return 0;
    const gm = wrap(a - a0), f = r / R[0] * NR, i = Math.min(NR - 1, f | 0), u = f - i, e = Math.abs(gm) / Math.PI * NG, j = Math.min(NG - 1, e | 0), z = e - j, k = i * (NG + 1) + j, L = T => (T[k] * (1 - z) + T[k + 1] * z) * (1 - u) + (T[k + NG + 1] * (1 - z) + T[k + NG + 2] * z) * u;
    const dx = r * Math.sin(gm), dy = r * Math.cos(gm) - h.r0, q = Math.max(dx * dx + dy * dy, 4e-6), inf = 1e-9 / (4 * Math.PI * .33) * 1e6 * (h.pr * dy + h.pt * dx) / (q * Math.sqrt(q));
    const v = inf + h.pr * L(inn.rad) + h.pt * L(inn.tan) * Math.sign(gm); return Math.sign(v) * Math.log2(1 + Math.abs(v) / 12) / 7; });
  const ring = (r1, r2, c) => { g.beginPath(); g.arc(cx, cy, (r1 + r2) / 2 * S, 0, 7); g.lineWidth = (r2 - r1) * S; g.strokeStyle = c; g.stroke(); };
  ring(R[1], R[2], C.bone); ring(R[0] - .0004, R[1] + .0004, C.csf);
  g.beginPath(); g.arc(cx, cy, r4, 0, 7); g.strokeStyle = C.ink; g.lineWidth = 1.5; g.stroke();
  // electrodes
  for (const [n, a] of [['T7', -90], ['C3', -45], ['Cz', 0], ['C4', 45], ['T8', 90]]) { const [x, y] = P(R[3], a * rad), v = heroV(h, a * rad), [lx, ly] = P(R[3] + (w * .1 + 10) / S, a * rad); dot(g, x, y, 6, C.bg, C.ink);
    const al = a < -60 ? 'center' : a < 0 ? 'right' : a === 0 ? 'center' : a < 60 ? 'left' : 'center', X = clamp(lx, 26, w - 26), Y = a === 0 ? 30 : ly; txt(g, n, X, Y - 9, { a: al, w: 650, s: 15, halo: C.peach }); txt(g, uv(v), X, Y + 8, { a: al, s: 14, halo: C.peach }); }
  // tissue names
  const lab = (s, r, a, tx, ty) => { const p = P(r, a); line(g, [p, [tx, ty]], C.ink, 1); txt(g, s, tx, ty + 14, { a: 'center', s: 14, halo: C.peach }); };
  lab('Scalp', .089, 118 * rad, w * .89, H * .74); lab('Skull', .0835, 134 * rad, w * .84, H * .86); lab('CSF', .0805, -128 * rad, w * .13, H * .84);
  // source
  const [sx, sy] = P(h.r0, a0), da = a0 + Math.PI - hero.t * rad, L = Math.max(20, w * .055), ux = Math.sin(da), uy = -Math.cos(da);
  line(g, [[sx - ux * L, sy - uy * L], [sx + ux * (L - 8), sy + uy * (L - 8)]], C.bg, 9); arrow(g, sx - ux * L, sy - uy * L, sx + ux * L, sy + uy * L, C.ink, 5);
  txt(g, '−', sx - ux * (L + 11), sy - uy * (L + 11), { a: 'center', b: 'middle', s: 20, w: 700, halo: C.bg }); txt(g, '+', sx + ux * (L + 11), sy + uy * (L + 11), { a: 'center', b: 'middle', s: 20, w: 700, halo: C.bg });
});
function heroUp() { hero.d = clamp(hero.d, 3, 65); $('hd').value = hero.d; $('ht').value = hero.t; $('hdO').textContent = (hero.d / 10).toFixed(1) + ' cm'; $('htO').textContent = hero.t <= 30 ? 'negative end out' : hero.t < 150 ? 'sideways' : 'positive end out';
  const h = heroK(); let m = 0; for (let i = -120; i <= 120; i++) { const v = heroV(h, i * rad); if (Math.abs(v) > Math.abs(m)) m = v; }
  $('headSay').textContent = `Largest scalp voltage ${uv(m)}. ` + (hero.d > 35 ? 'A deep source of the same strength gives a faint voltage spread over the whole head.' : hero.t > 45 && hero.t < 135 ? 'A sideways source gives a negative and a positive area, with almost nothing directly above it.' : 'A shallow source pointing at the scalp gives one strong area right above it.'); paint('head'); }
$('hd').addEventListener('input', e => { hero.d = +e.target.value; heroUp(); }); $('ht').addEventListener('input', e => { hero.t = +e.target.value; heroUp(); });
$('heroSet').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hero.a = +b.dataset.a; hero.d = +b.dataset.d; hero.t = +b.dataset.t; heroUp(); } });
drag('head', (x, y, w) => { const S = w * .335 / R[3], X = (x - w / 2) / S, Y = (w * .5 - y) / S; hero.a = Math.atan2(X, Y) / rad; hero.d = (R[0] - Math.min(R[0], Math.hypot(X, Y))) * 1000; heroUp(); }, w => { const r = (R[0] - hero.d / 1000) * w * .335 / R[3]; return [w / 2 + r * Math.sin(hero.a * rad), w * .5 - r * Math.cos(hero.a * rad)]; });
heroUp();

/* ---------- Neuron ---------- */
const nu = { s: 1, l: 1 };
view('neuron', w => clamp(w * .72, 330, 440), (g, w, h) => {
  const nx = w * .3, top = h * .34, bot = h * .8, neg = nu.s * nu.l > 0;   // is the upper end negative?
  g.fillStyle = C.skin; g.fillRect(0, h * .13, w * .6, h * .04); g.fillStyle = C.bone; g.fillRect(0, h * .17, w * .6, h * .05);
  txt(g, 'Scalp', 8, h * .13 - 6); txt(g, 'Skull', 8, h * .17 + h * .05 + 16, { c: C.soft });
  g.fillStyle = C.ink; g.beginPath(); g.roundRect(nx - 20, h * .13 - 9, 40, 9, 3); g.fill();
  line(g, [[nx, h * .13 - 9], [nx, h * .05], [w * .66, h * .05], [w * .66, h * .18]], C.ink, 2);
  // current loops, outside the cell: positive end to negative end
  const c = neg ? C.neg : C.pos;
  for (const s of [-1, 1]) for (const k of [.1, .17]) { const x = nx + s * w * k; g.beginPath(); g.moveTo(nx + s * 16, bot - 8); g.bezierCurveTo(x + s * w * .04, bot + 4, x + s * w * .04, top - 8, nx + s * 16, top + 4); g.strokeStyle = C.soft; g.lineWidth = 2; g.stroke();
    const mx = nx + (s * 16 * .25) + (x + s * w * .04 - nx) * .75, my = (top + bot) / 2 - 2, u = neg ? -1 : 1; g.beginPath(); g.moveTo(mx, my + u * 9); g.lineTo(mx - 6, my - u * 4); g.lineTo(mx + 6, my - u * 4); g.fillStyle = C.soft; g.fill(); }
  // cell
  line(g, [[nx, bot], [nx, top + 18]], C.ink, 5); for (const s of [-1, 1]) { line(g, [[nx, top + 22], [nx + s * 14, top + 4], [nx + s * 20, top - 12]], C.ink, 3); line(g, [[nx, top + 14], [nx + s * 5, top - 14]], C.ink, 3); line(g, [[nx, bot], [nx + s * 30, bot + 18]], C.ink, 3); }
  g.beginPath(); g.moveTo(nx, bot - 24); g.lineTo(nx + 17, bot + 9); g.lineTo(nx - 17, bot + 9); g.closePath(); g.fillStyle = C.ink; g.fill(); line(g, [[nx, bot + 9], [nx, h * .97]], C.ink, 2);
  // synapse
  const sy = nu.l > 0 ? top + 4 : bot + 2, sx = nx + (nu.l > 0 ? 24 : 26); dot(g, sx, sy, 7, C.bg, C.ink); line(g, [[sx + 7, sy], [w * .55, sy]], C.ink, 2); txt(g, nu.s > 0 ? 'Excites' : 'Inhibits', w * .55, sy + 20, { a: 'right', halo: C.bg });
  const sign = (n, y) => { const x = nx - w * .06 - 30; dot(g, x, y, 14, n ? C.neg : C.pos); txt(g, n ? '−' : '+', x, y + 1, { a: 'center', b: 'middle', s: 20, w: 700, c: C.bg }); }; sign(neg, top); sign(!neg, bot);
  // trace
  const x0 = w * .6, x1 = w - 6, y0 = h * .36, A = h * .13; line(g, [[x0, y0], [x1, y0]], C.line, 1); const p = []; for (let i = 0; i <= 80; i++) { const t = i / 80; p.push([x0 + t * (x1 - x0), y0 + (neg ? -1 : 1) * A * Math.exp(-(((t - .5) / .13) ** 2))]); } line(g, p, c, 3);
  txt(g, 'Negative is up', x1, h * .185, { a: 'right', c: C.soft, s: 13 });
});
function nuUp() { const neg = nu.s * nu.l > 0; $('neuronSay').innerHTML = `The scalp sees <b>${neg ? 'negative' : 'positive'}</b>. ` + (nu.s > 0 ? 'Positive ions flow into the cell at the synapse, leaving the fluid outside it negative.' : 'Inhibition pushes current out at the synapse, making the fluid outside it positive.') + ' The other end shows the opposite sign.'; paint('neuron'); }
seg('syn', v => { nu.s = +v; nuUp(); }); seg('loc', v => { nu.l = +v; nuUp(); }); nuUp();

/* seeded random numbers, so pictures stay still between redraws */
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = r => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
const wave = (() => { const r = rng(77), parts = Array.from({ length: 40 }, () => [2 + 18 * r(), r() * 6.3, gauss(r)]), raw = Array.from({ length: 601 }, (_, i) => parts.reduce((a, [f, p, k]) => a + k / Math.sqrt(f) * Math.sin(2 * Math.PI * f * i / 300 + p), 0)), s = Math.sqrt(raw.reduce((a, b) => a + b * b, 0) / 601); return raw.map(x => x / s); })();
const spike = t => Math.exp(-((t / .022) ** 2)) + .3 * Math.exp(-(((t - .16) / .07) ** 2));

/* ---------- Patch size ---------- */
const pt = { a: 4, s: 100, f: 'crown', n: 1 }, DENS = .1, BACK = 10;
function patchV(A) { const r0 = .078, a = Math.acos(1 - A * 1e-4 / (2 * Math.PI * r0 * r0)), s = Math.sqrt((pt.s / 100) ** 2 + (1 - pt.s / 100) / (A * 100));
  if (pt.f === 'crown') { const k = kernel(r0, SK).rad; let v = 0; for (let i = 0; i < 200; i++) { const t = (i + .5) / 200 * a; v += at(k, t) * Math.sin(t) * a / 200 * 2 * Math.PI * r0 * r0 * 1e6; } return v * DENS * s; }
  const k = kernel(.069, SK).tan, f = t => at(k, t) * Math.sign(t); let m = 0; for (let i = -300; i < 300; i++) { const t = i / 300, v = pt.f === 'wall' ? f(t) : f(t + .029) - f(t - .029); m = Math.max(m, Math.abs(v)); } return m * A * 100 * DENS * s * (pt.f === 'both' ? .5 : 1); }
view('patch', w => clamp(w * .62, 330, 430), (g, w, h) => {
  const r = Math.min(w * .17, h * .24), cx = r + (w < 480 ? 6 : 14), cy = r + 34, V = patchV(pt.a), px = r / 9.2;
  g.beginPath(); g.moveTo(cx - 12, cy - r + 3); g.lineTo(cx, cy - r - 12); g.lineTo(cx + 12, cy - r + 3); g.fillStyle = C.skin; g.fill(); dot(g, cx, cy, r, C.tint, C.ink);
  const pr = Math.sqrt(pt.a / Math.PI) * px; if (pt.f === 'crown') dot(g, cx, cy, pr, C.neg); else { const L = Math.min(r * .8, pt.a / 2 * px); g.lineWidth = 4; line(g, [[cx - L / 2, cy - 3], [cx + L / 2, cy - 3]], C.neg, 4); if (pt.f === 'both') line(g, [[cx - L / 2, cy + 3], [cx + L / 2, cy + 3]], C.pos, 4); }
  txt(g, w < 480 ? 'From above' : 'Head from above, to scale', 4, 14, { c: C.soft });
  // fold
  const fx = cx + r + (w < 480 ? 26 : w * .09), fw = w - fx - 6, fy = cy - r * .55, D = r * 1.25, path = []; for (let i = 0; i <= 100; i++) { const u = i / 100; path.push([fx + u * fw, fy + D * (.5 - .5 * Math.cos(2 * Math.PI * u)) ** 3]); } line(g, path, C.bone, 22); line(g, path, C.ink, 1.5);
  const N = (u, n) => { const i = clamp(Math.round(u * 100), 1, 99), [ax, ay] = path[i - 1], [bx, by] = path[i + 1], l = Math.hypot(bx - ax, by - ay), ox = (by - ay) / l, oy = -(bx - ax) / l, [x, y] = path[i]; arrow(g, x + ox * 13, y + oy * 13, x - ox * 13, y - oy * 13, n, 3); };
  if (pt.f === 'crown') for (const u of [.04, .1, .16, .22]) N(u, C.neg); else { for (const u of [.36, .4, .44]) N(u, C.neg); if (pt.f === 'both') for (const u of [.56, .6, .64]) N(u, C.pos); }
  txt(g, w < 480 ? 'The fold, side view' : 'The fold from the side. Arrows point to the positive end.', fx - 10, 14, { c: C.soft });
  // trace
  const y0 = h * .8, sc = h * .16 / 50, p = []; line(g, [[0, y0], [w, y0]], C.line, 1); for (let i = 0; i <= 600; i++) { const t = i / 300 - 1; p.push([i / 600 * w, y0 - sc * Math.min(80, wave[i] * BACK / Math.sqrt(pt.n) + V * spike(t))]); } line(g, p, C.ink, 1.6);
  g.beginPath(); g.moveTo(w / 2 - 6, h - 4); g.lineTo(w / 2, h - 14); g.lineTo(w / 2 + 6, h - 4); g.fillStyle = C.neg; g.fill(); txt(g, 'the discharge', w / 2 + 12, h - 4, { c: C.soft });
  line(g, [[8, y0 - sc * 25 - 24], [8, y0 + sc * 25 - 24]], C.ink, 2); txt(g, '50 µV', 14, y0 - 24 - sc * 20, { s: 13, halo: C.bg });
});
function patchUp() { const V = patchV(pt.a), k = V / (BACK / Math.sqrt(pt.n)); $('patchSay').innerHTML = `<b>${uv(-V)}</b> at the scalp, against a background of about ${pt.n > 1 ? '1 µV after averaging' : '10 µV'}. ` + (k < 2 ? 'You would not see it.' : k < 2.8 ? 'Borderline: easy to miss.' : 'You would see it.') + (pt.f === 'both' ? ' The two walls point at each other and cancel.' : ''); paint('patch'); }
slide('pa', v => v + ' cm²', v => { pt.a = v; patchUp(); }); slide('ps', v => v + '%', v => { pt.s = v; patchUp(); }); seg('fold', v => { pt.f = v; patchUp(); }); seg('avg', v => { pt.n = +v; patchUp(); }); patchUp();

/* ---------- Skull blur ---------- */
const bl = { s: 4, r: 50 };
function profiles() { const kS = kernel(.074, bl.r).rad, kD = kernel(.074, bl.r, 'dura').rad, a = bl.s / 8 / 2, S = [], D = []; for (let i = -150; i <= 150; i++) { const t = i / 150 * .95; S.push(60 * (at(kS, t - a) + at(kS, t + a))); D.push(60 * (at(kD, t - a) + at(kD, t + a))); } return { S, D }; }
const humps = p => p.filter((v, i) => i && i < p.length - 1 && v > p[i - 1] && v >= p[i + 1] && v > .3 * Math.max(...p)).length;
view('blur', w => clamp(w * .68, 340, 440), (g, w, h) => {
  const { S, D } = profiles(), plot = (p, y0, H, max, c, name, unit) => { const X = i => 46 + i / 300 * (w - 56), Y = v => y0 - v / max * H; for (const f of [0, .5, 1]) { line(g, [[46, Y(max * f)], [w - 10, Y(max * f)]], C.line, 1); txt(g, String(max * f), 40, Y(max * f) + 5, { a: 'right', s: 13, c: C.soft }); }
    g.beginPath(); g.moveTo(X(0), y0); p.forEach((v, i) => g.lineTo(X(i), Y(Math.min(max * 1.1, v)))); g.lineTo(X(300), y0); g.fillStyle = c; g.globalAlpha = .16; g.fill(); g.globalAlpha = 1; line(g, p.map((v, i) => [X(i), Y(Math.min(max * 1.1, v))]), c, 2.5); txt(g, name, 46, y0 - H - 12, { w: 650, s: 15 }); txt(g, unit, w - 10, y0 - H - 12, { a: 'right', s: 13, c: C.soft }); };
  const ms = Math.max(...S) > 60 ? 160 : Math.max(...S) > 30 ? 60 : 30; plot(S, h * .4, h * .28, ms, C.neg, 'Scalp', 'size of negative voltage, µV');
  const by = h * .46, bh = 6 + 14 * Math.sqrt(bl.r / 80); if (bl.r > 1) { g.fillStyle = C.bone; g.fillRect(46, by, w - 56, bh); }
  plot(D, h * .86, h * .24, 600, C.ink, 'Cortex', 'µV'); const cm = w - 56, u = cm / (2 * .95 * 8); line(g, [[46, h - 12], [46 + 5 * u, h - 12]], C.ink, 2); txt(g, '5 cm of cortex', 54 + 5 * u, h - 7, { s: 13 });
});
function blurUp() { $('br').value = bl.r; $('brO').textContent = bl.r === 1 ? 'same as brain' : bl.r + '× brain'; [...$('bone').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === bl.r)); const { S, D } = profiles(), k = Math.max(...D) / Math.max(...S);
  $('blurSay').innerHTML = `<b>${humps(S) > 1 ? 'Two sources visible' : humps(D) > 1 ? 'Two sources, one hump' : 'One hump'}</b><br>The scalp gets about 1/${k < 9.5 ? k.toFixed(1) : k.toFixed(0)} of the cortical peak.`; paint('blur'); }
slide('bs', v => v.toFixed(1) + ' cm', v => { bl.s = v; blurUp(); }); $('br').addEventListener('input', e => { bl.r = +e.target.value; blurUp(); }); $('bone').addEventListener('click', e => { if (e.target.dataset.v) { bl.r = +e.target.dataset.v; blurUp(); } }); blurUp();

/* ---------- Sphere geometry for maps ---------- */
const vec = (inc, az) => { const i = inc * rad, a = az * rad; return [Math.sin(i) * Math.sin(a), Math.sin(i) * Math.cos(a), Math.cos(i)]; };   // right, front, up
const ang = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
const EL = { Fp1: [90, -18], Fp2: [90, 18], F7: [90, -54], F3: [60, -39], Fz: [45, 0], F4: [60, 39], F8: [90, 54], T7: [90, -90], C3: [45, -90], Cz: [0, 0], C4: [45, 90], T8: [90, 90], P7: [90, -126], P3: [60, -141], Pz: [45, 180], P4: [60, 141], P8: [90, 126], O1: [90, -162], O2: [90, 162] };
const EV = Object.fromEntries([...Object.entries(EL), ['A1', [116, -90]], ['A2', [116, 90]]].map(([k, v]) => [k, vec(...v)]));
const cap = (n, lim) => { const o = []; for (let i = 0; i < n; i++) { const z = 1 - (1 - Math.cos(lim * rad)) * (i + .5) / n, a = i * 2.39996; o.push([Math.sqrt(1 - z * z) * Math.sin(a), Math.sqrt(1 - z * z) * Math.cos(a), z]); } return o; };
function headmap(g, w, h, d, f, lim = 120) { const r = Math.min(w * .43, h * .46), cx = w / 2, cy = h / 2 + 5; g.fillStyle = C.skin; g.beginPath(); g.moveTo(cx - 14, cy - r + 3); g.lineTo(cx, cy - r - 13); g.lineTo(cx + 14, cy - r + 3); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * (r + 3), cy, 9, r * .15, 0, 0, 7); g.fill(); }
  image(g, cx - r, cy - r, 2 * r, 2 * r, Math.min(d, 1.5), (x, y) => { const X = (x - r) / r, Y = (r - y) / r, q = Math.hypot(X, Y); if (q > 1) return null; const i = q * lim * rad, s = q ? Math.sin(i) / q : 0; return f([X * s, Y * s, Math.cos(i)]); }); dot(g, cx, cy, r, null, C.ink);
  return { r, cx, cy, xy: v => { const i = Math.acos(clamp(v[2], -1, 1)) / rad / lim * r, q = Math.hypot(v[0], v[1]) || 1; return [cx + v[0] / q * i, cy - v[1] / q * i]; } }; }

/* ---------- Reference ---------- */
const rf = { src: vec(97, -84), m: 'A1', z1: 3, z2: 30 }, RQ = 150, refK = kernel(.073, SK).rad, RV = v => -RQ * at(refK, ang(v, rf.src)), DENSE = cap(128, 120), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const refs = () => { const a = RV(EV.A1), b = RV(EV.A2); return { inf: 0, bip: 0, A1: a, link: (rf.z2 * a + rf.z1 * b) / (rf.z1 + rf.z2), Cz: RV(EV.Cz), avg: mean(Object.keys(EL).map(k => RV(EV[k]))), dense: mean(DENSE.map(RV)) }; };
const CH = ['Fp1', 'F7', 'T7', 'P7', 'O1'], CR = ['Fp2', 'F8', 'T8', 'P8', 'O2'], bip = c => c.slice(1).map((e, i) => [c[i], e]);
let geo;
view('refmap', w => w + 6, (g, w, h, d) => { const r0 = refs()[rf.m]; geo = headmap(g, w, h, d, v => (RV(v) - r0) / 45);
  if (rf.m === 'bip') for (const [a, b] of [...bip(CH), ...bip(CR)]) line(g, [geo.xy(EV[a]), geo.xy(EV[b])], C.ink, 2);
  for (const k of Object.keys(EV)) { const [x, y] = geo.xy(EV[k]), on = k === rf.m || (rf.m === 'link' && k[0] === 'A') || (rf.m === 'avg' && k[0] !== 'A'); dot(g, x, y, on ? 6 : 3.5, on ? C.ink : C.bg, C.ink); txt(g, k, x, y - 8, { a: 'center', s: 13, halo: C.mid, w: on ? 700 : 500 }); }
  const [x, y] = geo.xy(rf.src); dot(g, x, y, 11, null, C.bg); dot(g, x, y, 13, null, C.ink); dot(g, x, y, 4, C.ink); });
view('reftr', w => w + 6, (g, w, h) => { const r0 = refs()[rf.m], bi = rf.m === 'bip', rows = bi ? [...bip(CH), null, ...bip(CR)] : [...CH.slice(1), 'C3', 'Cz', 'C4', ...CR.slice(1)], dy = h / (rows.length + .6); let prev;
  rows.forEach((c, i) => { if (!c) { prev = 0; return; } const y = dy * (i + .85), v = bi ? RV(EV[c[0]]) - RV(EV[c[1]]) : RV(EV[c]) - r0, name = bi ? c.join('–') : c, x0 = 64, p = []; line(g, [[x0, y], [w - 58, y]], C.line, 1);
    for (let k = 0; k <= 200; k++) { const t = k / 200 * .8 - .3; p.push([x0 + k / 200 * (w - 58 - x0), y + clamp(v * spike(t), -45, 45) / 45 * dy * 1.05]); } line(g, p, Math.abs(v) < 2 ? C.soft : v < 0 ? C.neg : C.pos, 2); txt(g, name, 0, y + 5, { s: bi ? 13 : 14, w: 600 }); txt(g, uv(v).replace(' µV', ''), w, y + 5, { a: 'right', s: 13, c: C.soft });
    if (bi && prev * v < 0 && Math.min(Math.abs(prev), Math.abs(v)) > 4 && prev > 0) { txt(g, 'phase reversal at ' + c[0], w - 58, y - dy * .42, { a: 'right', s: 13, w: 650, halo: C.bg }); } prev = v; }); });
function refUp() { const q = refs(), v0 = q[rf.m]; $('ears').hidden = rf.m !== 'link'; const name = { A1: 'The left ear', link: 'The linked-ear point', Cz: 'Cz', avg: 'The average' }[rf.m];
  $('refSay').innerHTML = rf.m === 'inf' ? 'This is what a perfect, silent reference would show. Only a simulation has one.' : rf.m === 'bip' ? 'Each channel compares two neighbours, so no distant reference is involved. Look for channels that point toward or away from each other.' : `${name} sits at <b>${uv(v0)}</b>. ` + (Math.abs(v0) < 3 ? 'For this spike that is close to silent.' : `So ${uv(-v0)} is added to every channel, including ones with nothing beneath them.`);
  const rows = [['Left ear', q.A1], ['Linked ears', q.link], ['Cz', q.Cz], ['Average of 19', q.avg], ['Average of ' + DENSE.length, q.dense]], m = Math.max(15, ...rows.map(r => Math.abs(r[1])));
  $('refbars').innerHTML = rows.map(([n, v]) => `<div><span>${n}</span><i style="width:${Math.abs(v) / m * 100}%"></i><span>${uv(v)}</span></div>`).join(''); paint('refmap'); paint('reftr'); }
seg('ref', v => { rf.m = v; refUp(); }); slide('z1', v => v + ' kΩ', v => { rf.z1 = v; refUp(); }); slide('z2', v => v + ' kΩ', v => { rf.z2 = v; refUp(); });
drag('refmap', (x, y) => { const X = (x - geo.cx) / geo.r, Y = (geo.cy - y) / geo.r, q = Math.hypot(X, Y), i = Math.min(q * 120, 105); rf.src = vec(i, Math.atan2(X, Y) / rad); refUp(); }, () => geo.xy(rf.src)); refUp();

/* ---------- Spatial sampling ---------- */
const sp = { l: 5, s: 6.5, b: 0 };
const sam = () => { const k = 1 / sp.l, ks = 1 / sp.s, ka = k - Math.round(k / ks) * ks; return { k, ka, amp: sp.b ? survives(sp.l, SK) : 1, ok: sp.s < sp.l / 2 }; };
view('alias', w => clamp(w * .55, 280, 380), (g, w, h) => { const { k, ka, amp } = sam(), W = 28, y0 = h * .47, A = h * .33, X = x => x / W * w, f = (q, x) => Math.sin(2 * Math.PI * q * x + .9) * amp; line(g, [[0, y0], [w, y0]], C.line, 1); const a = [], b = []; for (let i = 0; i <= 900; i++) { const x = i / 900 * W; a.push([X(x), y0 - A * f(k, x)]); b.push([X(x), y0 - A * f(ka, x)]); }
  line(g, a, C.soft, 1.6); line(g, b, C.pos, 3, sam().ok ? [] : [9, 7]); for (let x = 1; x < W; x += sp.s) { line(g, [[X(x), y0 - A * f(k, x)], [X(x), h * .9]], C.line, 1); dot(g, X(x), y0 - A * f(k, x), 6, C.ink, C.bg); g.fillStyle = C.ink; g.beginPath(); g.roundRect(X(x) - 11, h * .9, 22, 7, 3); g.fill(); }
  line(g, [[4, 12], [24, 12]], C.soft, 2); txt(g, 'True pattern', 30, 17); line(g, [[136, 12], [156, 12]], C.pos, 3); txt(g, 'What the electrodes show', 162, 17); line(g, [[X(1), h * .985], [X(6), h * .985]], C.ink, 2); txt(g, '5 cm', X(6) + 8, h * .985 + 4, { s: 13 }); });
function aliasUp() { const q = sam(), pc = q.amp * 100; $('asO').textContent = sp.s.toFixed(1) + ' cm'; $('as').value = sp.s; [...$('arr').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === sp.s));
  $('aliasSay').innerHTML = (q.ok ? '<b>Captured correctly</b><br>There are more than two electrodes per repeat.' : Math.abs(q.ka) < .004 ? '<b>Pattern invisible</b><br>Every electrode lands on the same point of the pattern, so the map looks flat.' : `<b>False pattern</b><br>The map shows a repeat every ${(1 / Math.abs(q.ka)).toFixed(0)} cm that does not exist.`) + (sp.b ? ` Bone lets through ${pc < 1 ? 'less than 1' : pc.toFixed(0)}% of a pattern this fine${pc < 5 ? ', so there is almost nothing left to mislead you.' : '.'}` : ''); paint('alias'); }
slide('al', v => v.toFixed(1) + ' cm', v => { sp.l = v; aliasUp(); }); $('as').addEventListener('input', e => { sp.s = +e.target.value; aliasUp(); }); $('arr').addEventListener('click', e => { if (e.target.dataset.v) { sp.s = +e.target.dataset.v; aliasUp(); } }); seg('bonein', v => { sp.b = +v; aliasUp(); }); aliasUp();

/* ---------- Inverse problem ---------- */
/* A radial dipole at depth r0 and a sheet at radius rs with this density give identical scalp voltage */
const iv = { x: 0, r0: .042, q: 300 }, rsNow = () => iv.r0 + (.0785 - iv.r0) * iv.x, dens = (h, g) => (1 - h * h) / (1 - 2 * h * Math.cos(g) + h * h) ** 1.5;
view('invh', w => w, (g, w, h) => { const cx = w / 2, cy = h * .53, S = w * .43 / R[3]; for (const [r, c] of [[R[3], C.skin], [R[2], C.bone], [R[1], C.csf], [R[0], C.mid]]) dot(g, cx, cy, r * S, c); const rs = rsNow(), q = iv.r0 / rs;
  if (iv.x < .03) { arrow(g, cx, cy - (iv.r0 - .009) * S + 0, cx, cy - (iv.r0 + .009) * S, C.bg, 9); arrow(g, cx, cy - (iv.r0 + .009) * S, cx, cy - (iv.r0 - .009) * S, C.ink, 6); }
  else { const m = dens(q, 0); for (let i = -178; i < 180; i += 1) { const a = i * rad, t = dens(q, Math.abs(a)) / m; if (t < .03) continue; g.beginPath(); g.arc(cx, cy, rs * S, a - Math.PI / 2, a - Math.PI / 2 + rad * 1.3); g.lineWidth = 2 + 13 * Math.sqrt(t); g.lineCap = 'butt'; g.strokeStyle = `rgba(${C.negA},${.15 + .85 * t})`; g.stroke(); } g.lineCap = 'round'; }
  txt(g, 'A possible source', w / 2, 14, { a: 'center', c: C.soft }); });
view('invs', w => w, (g, w, h) => { const k = kernel(iv.r0, SK).rad, y0 = h * .76, X = a => w * .5 + a / 120 * w * .47, p = []; for (let a = -120; a <= 120; a++) p.push([X(a), y0 - iv.q * at(k, a * rad) / 45 * h * .6]); line(g, [[X(-120), y0], [X(120), y0]], C.line, 1.5); g.beginPath(); g.moveTo(X(-120), y0); p.forEach(q => g.lineTo(...q)); g.lineTo(X(120), y0); g.globalAlpha = .16; g.fillStyle = C.neg; g.fill(); g.globalAlpha = 1; line(g, p, C.neg, 3);
  for (const [n, a] of [['T7', -90], ['C3', -45], ['Cz', 0], ['C4', 45], ['T8', 90]]) { const y = y0 - iv.q * at(k, a * rad) / 45 * h * .6; dot(g, X(a), y, 5, C.bg, C.ink); const v = -iv.q * at(k, a * rad); txt(g, n, X(a), h - 4, { a: 'center' }); txt(g, uv(v).replace(' µV', ''), X(a), y - 12, { a: 'center', s: 13, halo: C.bg }); } txt(g, 'Scalp voltage, µV (negative up)', w / 2, 14, { a: 'center', c: C.soft }); });
function invUp() { const rs = rsNow(), q = iv.r0 / rs, m = dens(q, 0); let w = 0; while (dens(q, w) > m / 2) w += .002; const dep = ((R[0] - rs) * 100).toFixed(1); $('ivO').textContent = dep + ' cm deep';
  $('invSay').innerHTML = (iv.x < .03 ? `<b>One small, deep source</b><br>A single dipole ${dep} cm below the brain surface.` : `<b>A sheet about ${(2 * w * rs * 100).toFixed(0)} cm wide</b><br>Spread over cortex ${dep} cm below the surface, strongest in the middle.`) + ' The scalp curve does not change by a single microvolt.'; paint('invh'); paint('invs'); }
slide('iv', () => '', v => { iv.x = v / 100; invUp(); }); invUp();
function comboUp() { const n = +$('vx').value, k = +$('nd').value; let l = 0; for (let i = 0; i < k; i++) l += Math.log10((n - i) / (i + 1)); const e = Math.floor(l + 1e-9), sup = String(e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); $('vxO').textContent = n; $('ndO').textContent = k; $('combo').textContent = l < 6 ? Math.round(10 ** l).toLocaleString('en') : `${(10 ** (l - e)).toFixed(0) === '10' ? 9.9 : (10 ** (l - e)).toFixed(0)} × 10${sup}`;
  $('comboSay').textContent = `ways to place ${k} dipole${k > 1 ? 's' : ''} in ${n} spots in the brain.` + (l > 18.9 ? ' That is more than the number of grains of sand on Earth.' : '') + ' Each is a different starting guess. With enough dipoles, a great many of them can be tuned to match the same recording.'; }
for (const i of ['vx', 'nd']) $(i).addEventListener('input', comboUp); comboUp();

/* ---------- Laplacian maps ---------- */
const lp = { o: 0, d: 150, n: 0 }, LS = [[vec(38, -62), -1], [vec(40, -5), -1], [vec(48, 118), 1]], DV = vec(35, 60);
const K1 = kernel(.075, SK), K1d = kernel(.075, SK, 'dura').rad, K2 = kernel(.035, SK), K2d = kernel(.035, SK, 'dura').rad, NZ = (() => { const r = rng(5); return cap(128, 110).map(v => [v, gauss(r)]); })(), SG = 1.35;
const noise = (v, lap) => { let s = 0; for (const [e, z] of NZ) { const c = v[0] * e[0] + v[1] * e[1] + v[2] * e[2]; if (c < .87) continue; const q = 2 * (1 - c) * 84.6, G = Math.exp(-q / (2 * SG * SG)); s += z * (lap ? G * (2 / SG ** 2 - q / SG ** 4) : G); } return s; };
const sumK = (v, a, b) => LS.reduce((s, [p, k]) => s + 70 * k * at(a, ang(v, p)), 0) - lp.d * at(b, ang(v, DV));
const lapView = (id, f) => view(id, w => w + 8, (g, w, h, d) => { headmap(g, w, h, Math.min(d, 1.25), f, 90); });
lapView('m0', v => sumK(v, K1d, K2d) / 420); lapView('m1', v => (sumK(v, K1.rad, K2.rad) + lp.o + (lp.n ? lp.n * noise(v) : 0)) / 32); lapView('m2', v => (sumK(v, K1.lap, K2.lap) + (lp.n ? lp.n * noise(v, 1) : 0)) / 3.2);
let lapQ; function lapUp() { $('lapSay').innerHTML = lp.n >= .7 ? '<b>Noise takes over</b><br>The Laplacian magnifies small electrode errors far more than the voltage map does.' : Math.abs(lp.o) > 6 ? '<b>Only the voltage map changed</b><br>The reference adds the same amount everywhere, so neighbours subtract it away.' : lp.d > 40 ? '<b>Three spots return</b><br>The deep source washes over the voltage map. The Laplacian mostly ignores it.' : '<b>Less deep activity</b><br>The voltage map now looks more like the Laplacian, but still broader.'; cancelAnimationFrame(lapQ); lapQ = requestAnimationFrame(() => ['m0', 'm1', 'm2'].forEach(paint)); }
slide('lo', v => uv(v), v => { lp.o = v; lapUp(); }); slide('ld', v => v ? (v / 70).toFixed(1) + '× the others' : 'off', v => { lp.d = v; lapUp(); }); slide('ln', v => v + ' µV', v => { lp.n = v; lapUp(); }); lapUp();

/* ---------- Synchrony ---------- */
const PA = cap(260, 75), LV = [[1, 'whole region'], [3, 'very large'], [8, 'large'], [20, 'medium'], [50, 'small'], [PA.length, 'every patch alone']], sy = { i: 0, t: 0, on: !matchMedia('(prefers-reduced-motion: reduce)').matches };
const wS = PA.map(v => at(kernel(.078, SK).rad, ang(v, [0, 0, 1]))), wL = PA.map(v => at(kernel(.078, SK).lap, ang(v, [0, 0, 1])));
const sets = LV.map(([n], j) => { const c = cap(n, 75), r = rng(11 + j), cl = PA.map(p => { let b = 0, m = 9; c.forEach((q, i) => { const a = ang(p, q); if (a < m) { m = a; b = i; } }); return b; }), S = c.map(() => 0), L = c.map(() => 0); cl.forEach((k, i) => { S[k] += wS[i]; L[k] += wL[i]; });
  const rms = a => Math.sqrt(a.reduce((x, y) => x + y * y, 0)); return { cl, S, L, f: c.map(() => 9.2 + 1.6 * r()), p: c.map(() => 6.28 * r()), rs: rms(S), rl: rms(L), n: c.length }; });
const osc = (s, k, t) => Math.sin(2 * Math.PI * s.f[k] * t + s.p[k]), RS0 = sets[0].rs, RL0 = Math.max(...sets.map(s => s.rl));
view('syncmap', w => w + 6, (g, w, h, d) => { const s = sets[sy.i], r = Math.min(w * .43, h * .46), cx = w / 2, cy = h / 2 + 5; g.fillStyle = C.skin; g.beginPath(); g.moveTo(cx - 14, cy - r + 3); g.lineTo(cx, cy - r - 13); g.lineTo(cx + 14, cy - r + 3); g.fill(); dot(g, cx, cy, r, C.tint, C.ink);
  PA.forEach((v, i) => { const a = Math.acos(v[2]) / rad / 82 * r, q = Math.hypot(v[0], v[1]) || 1; dot(g, cx + v[0] / q * a, cy - v[1] / q * a, r * .066, `rgb(${lut(osc(s, s.cl[i], sy.t))})`); }); dot(g, cx, cy, 6, C.bg, C.ink); txt(g, 'Cz', cx + 10, cy - 8, { w: 700, halo: C.mid }); });
view('synctr', w => w + 6, (g, w, h) => { const s = sets[sy.i], tr = (W, y, A, name, pc) => { line(g, [[0, y], [w, y]], C.line, 1); const p = []; for (let i = 0; i <= 300; i++) { const t = sy.t - 1.2 + i / 300 * 1.2; let v = 0; for (let k = 0; k < W.length; k++) v += W[k] * osc(s, k, t); p.push([i / 300 * w, y + clamp(v * A, -h * .17, h * .17)]); } line(g, p, C.ink, 2); txt(g, name, 0, y - h * .185, { w: 650, s: 15 }); txt(g, pc, w, y - h * .185, { a: 'right', s: 15 }); };
  tr(s.S, h * .29, h * .11 / RS0, 'Scalp voltage', Math.round(s.rs / RS0 * 100) + '%'); tr(s.L, h * .78, h * .11 / RL0, 'Laplacian', Math.round(s.rl / RL0 * 100) + '%'); });
function syncUp() { const s = sets[sy.i]; $('slO').textContent = LV[sy.i][1]; $('syncSay').innerHTML = `<b>Scalp voltage at ${Math.round(s.rs / RS0 * 100)}%</b><br>${s.n === 1 ? 'All patches rise and fall together.' : s.n === PA.length ? 'Every patch follows its own rhythm.' : s.n + ' groups, each with its own rhythm.'} Each patch is exactly as active as before. Percentages are relative to each trace's own maximum.`; paint('syncmap'); paint('synctr'); }
slide('sl', () => '', v => { sy.i = v; syncUp(); });
let seen = false, last = 0; const inview = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) requestAnimationFrame(tick); }); inview.observe($('syncmap'));
function tick(t) { if (!seen || !sy.on) return; if (t - last > 32) { sy.t += Math.min(.1, (t - last) / 1000) * .12; last = t; paint('syncmap'); paint('synctr'); } requestAnimationFrame(tick); }
const playUp = () => { $('play').textContent = sy.on ? 'Pause' : 'Play'; $('play').setAttribute('aria-pressed', sy.on); }; $('play').addEventListener('click', () => { sy.on = !sy.on; playUp(); if (sy.on) requestAnimationFrame(tick); }); playUp(); syncUp();

/* ---------- Questions and cases ---------- */
const Q = [
  ['An excitatory synapse opens at the top of a cortical pyramidal cell. What does the electrode above it see?', ['A positive voltage', 'A negative voltage', 'Nothing until the cell fires'], 1, 'Positive ions rush into the cell, so the fluid left outside, on the side nearest the scalp, is negative. Try the other three combinations below.'],
  ['An intracranial grid shows a crisp spike over 4 cm² of cortex. What will the scalp EEG show?', ['A spike, a little smaller', 'Almost certainly nothing', 'A spike on the other side'], 1, 'It is lost in the background. The tool starts at 4 cm². Find the size where it becomes visible.'],
  ['You remove the skull but leave the brain activity unchanged. What happens to a spike?', ['Taller and narrower', 'Taller and wider', 'No change'], 0, 'Without bone, less current is lost and it spreads less. Press "No skull" and compare the scale.'],
  ['A left temporal spike is recorded with every electrode compared to the left ear. What do the right-sided channels show?', ['Flat lines', 'An upward spike', 'A downward deflection'], 2, 'The left ear is itself negative. Subtracting a negative adds a positive, so channels over silent cortex point down. Switch to true zero to see them go nearly flat.'],
  ['A voltage pattern repeats every 5 cm. Your electrodes are 6.5 cm apart. What does the map show?', ['The pattern, slightly blurred', 'A broad pattern that is not there', 'An error message'], 1, 'Each electrode hits a different part of the wave, and joining the dots draws a much broader one. Nothing warns you.'],
  ['Source software reports a dipole with a 98% goodness of fit. What have you learned?', ['The source is at that location', 'That location is one that could explain the map', 'The source is a single point'], 1, 'Fit means compatible, not unique. Move the slider and watch very different sources give the same scalp voltage.'],
  ['A poor reference adds 30 µV to every electrode. Which map changes?', ['The voltage map only', 'The Laplacian only', 'Both'], 0, 'The Laplacian compares neighbours, and all neighbours moved together. Slide the reference and see.'],
  ['A patient opens their eyes and the alpha rhythm fades. What is the best explanation?', ['Visual cortex has become less active', 'Cortex is active, but in smaller groups out of step', 'The electrodes have lost contact'], 1, 'Smaller groups cancel at the scalp even if each is just as active. Try the slider.']];
const CASES = [
  ['Seizures with a normal scalp EEG', 'A patient has stereotyped episodes of rising fear with preserved awareness. During one, the scalp EEG is unchanged. What can you conclude?', ['The events are not epileptic', 'A small or deep source could be active without reaching the scalp', 'The electrodes were too far from the source to work at all'], 1, 'Mesial temporal sources are small, deep and folded. The scalp needs roughly 6 to 10 cm² of synchronous cortex. A normal scalp recording cannot exclude a focal aware seizure.', 'sheet', 'Size'],
  ['Sharp activity after surgery', 'Two years after a left craniotomy, the EEG shows tall, sharp activity at C3 only. There have been no seizures. What should you consider first?', ['Breach rhythm from the bone defect', 'A new epileptic focus', 'A broken reference electrode'], 0, 'A gap in the bone removes the skull\'s blur, so ordinary rhythms look tall and spiky. Look for a clear after-going slow wave, a field that makes sense and disruption of the background before calling it epileptiform.', 'skull', 'Skull'],
  ['Downward spikes over the whole right side', 'In an ear-reference montage with each side compared to the left ear, a discharge points down in all right-sided channels and is small on the left. What is the likeliest reading?', ['A widespread right-hemisphere discharge', 'A left temporal discharge picked up by the left ear', 'A generalised discharge'], 1, 'The reference is active. Bipolar channels should show a phase reversal over the left temporal region. This is how a side can be misread.', 'reference', 'Reference'],
  ['The alpha rhythm has an address', 'A report states that a dipole fit locates the alpha rhythm in the posterior cingulate with a 95% fit. How should you read it?', ['Good evidence of a cingulate generator', 'A centre of gravity for widespread activity', 'Proof that alpha has a deep pacemaker'], 1, 'Alpha comes from broad areas of cortex. One dipole forced onto a distributed source lands somewhere in the middle, which may be silent.', 'inverse', 'Location'],
  ['A colourful brain map', 'A 19-channel brain map shows two small neighbouring hot spots 4 cm apart. A colleague says they are separate foci. What is the problem?', ['Colour maps cannot show negative voltage', 'The electrodes are farther apart than the detail being claimed', 'The Laplacian was not averaged'], 1, 'With 6 to 7 cm between electrodes, detail at 4 cm comes from the interpolation, not the patient. A denser array would be needed to support that claim.', 'sampling', 'Spacing']];
function quiz(box, [q, opts, right, why], after) { box.insertAdjacentHTML('beforeend', `<p class="q">${q}</p><div class="seg">${opts.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div><p class="fb" aria-live="polite"></p>`); const s = box.querySelector('.seg');
  s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || s.dataset.done) return; s.dataset.done = 1; const i = +b.dataset.i; [...s.children].forEach((x, j) => { x.classList.add(j === right ? 'ok' : j === i ? 'no' : 'x'); x.setAttribute('aria-disabled', 'true'); }); box.querySelector('.fb').innerHTML = `<b>${i === right ? 'Yes.' : 'Not quite. The answer is “' + opts[right] + '”.'}</b> ${why}`; after?.(i === right); }); }
document.querySelectorAll('.ask').forEach(b => quiz(b, Q[b.dataset.q])); document.querySelectorAll('.ask .q').forEach(p => p.insertAdjacentText('afterbegin', 'Predict first: '));
let done = 0, good = 0; CASES.forEach(([t, q, o, r, w, id, l]) => { const d = document.createElement('div'); d.className = 'case'; d.innerHTML = `<h3>${t}</h3>`; $('caselist').append(d); quiz(d, [q, o, r, `${w} <a href="#${id}">Back to ${l}</a>`], ok => { done++; good += ok; $('score').textContent = done === CASES.length ? `You got ${good} of ${CASES.length}. Revisit the linked lesson for any you missed.` : ''; }); d.querySelector('.q').style.fontWeight = 500; });
}
