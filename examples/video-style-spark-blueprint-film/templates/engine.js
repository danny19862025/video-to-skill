// Every frame is a pure function of seek(t): parallel render workers must agree, so no clocks and no Math.random().
const W = 1920, H = 1080, FPS = 60;
const NAVY = '#121E36', ICE = [234, 246, 255], BLUE = [156, 203, 255], HOT = [255, 106, 43], INK = [24, 30, 44], PEN = [200, 64, 47];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, p) => a + (b - a) * p;
const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const EASE = { lin: x => x, out: x => 1 - (1 - x) ** 4, io: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, back: x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 };
const P = (t, at, dur = .5, e = EASE.out) => e(clamp((t - at) / dur));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SCENES = [], CUES = [], IMG = {};
let g;

// ---- drawing helpers
function alpha(a, draw) { if (a <= .002) return; g.save(); g.globalAlpha *= a; draw(); g.restore(); }
function at(x, y, s, draw) { g.save(); g.translate(x, y); g.scale(s, s); draw(); g.restore(); }
function label(s, x, y, { size = 26, color = rgb(BLUE, .75), font = 'Mono', align = 'left', weight = '' } = {}) {
  g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left';
}
function image(name, cx, cy, w) { const i = IMG[name], h = w * i.height / i.width; g.drawImage(i, cx - w / 2, cy - h / 2, w, h); return h; }

// ---- paths: polylines with known length, so the spark can sit exactly on the tip
function path(points) {
  const len = [0];
  for (let i = 1; i < points.length; i++) len.push(len[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const total = len[len.length - 1];
  return { points, len, total, tip(p) {
    const d = clamp(p) * total; let i = 1; while (i < len.length - 1 && len[i] < d) i++;
    const k = (d - len[i - 1]) / (len[i] - len[i - 1] || 1), a = points[i - 1], b = points[i];
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  } };
}
const curve = (f, n = 60) => path(Array.from({ length: n + 1 }, (_, i) => f(i / n)));
const line = (...p) => path(p);
const circle = (x, y, r, from = -.25, turns = 1) => curve(p => { const a = (from + p * turns) * 2 * Math.PI; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
function box(x, y, w, h, r = 0) {
  if (!r) return line([x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]);
  const pts = [], corner = (cx, cy, a) => { for (let i = 0; i <= 8; i++) { const q = (a + i / 32) * 2 * Math.PI; pts.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
  corner(x + w - r, y + r, .75); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, .25); corner(x + r, y + r, .5); pts.push(pts[0]);
  return path(pts);
}
function trace(p, amount) {
  const d = clamp(amount) * p.total; g.beginPath(); g.moveTo(...p.points[0]);
  for (let i = 1; i < p.points.length && p.len[i] <= d; i++) g.lineTo(...p.points[i]);
  g.lineTo(...p.tip(amount));
}

// ---- scenes. build(s) registers strokes and texts, then returns draw(t)
function scene(name, opt, build) {
  const info = TL.scenes.find(s => s.name === name);
  SCENES.push({ ...info, dir: [1, 0], energy: 1, ...opt, strokes: [], texts: [], moves: [], build });
}
const cue = (s, t, type, v = 1) => CUES.push({ t: s.start + t, type, v });

// Spark-drawn line: hot while drawn, then cools like the words do.
function stroke(s, a, d, p, { color = BLUE, width = 4, hot = HOT, end = 1e9, ease = EASE.io, sound = 'tick', dash } = {}) {
  s.strokes.push({ a, b: a + d, p, color, width, hot, end, ease, dash });
  if (sound) cue(s, a, sound);
}
function drawStrokes(s, t, only) {
  for (const k of s.strokes) {
    if (t < k.a || (only && !only(k))) continue;
    alpha(1 - P(t, k.end, .3, EASE.lin), () => {
      const cool = P(t, k.b, .4, EASE.lin);
      g.strokeStyle = rgb(mix(k.hot, k.color, cool)); g.lineWidth = k.width; g.lineCap = g.lineJoin = 'round';
      g.shadowColor = rgb(k.hot, .9 * (1 - cool) + .15); g.shadowBlur = lerp(22, 6, cool); g.setLineDash(k.dash || []);
      trace(k.p, k.ease(clamp((t - k.a) / (k.b - k.a)))); g.stroke(); g.setLineDash([]);
    });
  }
}

const WORD = (s, id, i) => TL.lines[id].words[i][1] - s.start;
const LINE = (s, id) => [TL.lines[id].a - s.start, TL.lines[id].b - s.start];
// Narration on screen. Words are laid out once; every one goes outline -> hot orange -> ice white.
function say(s, id, { x = W / 2, y, w = 1640, size = 66, font = 'Archivo', weight = 700, lh = 1.22, align = 'center', from = 0, to, end = 1e9, show, theme = 'ice', stagger = .032, style = '', upper, blue, caret } = {}) {
  const words = TL.lines[id].words.slice(from, to), css = `${style} ${weight} ${size}px ${font}`;
  g.font = css; const space = g.measureText(' ').width, rows = [[]]; let run = 0;
  words.forEach(([raw, abs], i) => {
    const str = upper ? raw.toUpperCase().replace(/[.,!]/g, '') : raw, width = g.measureText(str).width;
    if (run + width > w && rows[rows.length - 1].length) { rows.push([]); run = 0; }
    const xs = [...str].map((_, k) => g.measureText(str.slice(0, k)).width);
    const next = words[i + 1] ? words[i + 1][1] - abs : .6;
    rows[rows.length - 1].push({ str, width, xs, x: run, t: abs - s.start, step: Math.min(stagger, next * .8 / str.length) }); run += width + space;
  });
  const all = rows.flatMap((r, j) => {
    const last = r[r.length - 1], total = last.x + last.width, left = align === 'center' ? x - total / 2 : x;
    return r.map(q => ({ ...q, x: left + q.x, y: y + j * size * lh, hue: blue ? q.x / total : 0 }));
  });
  const T = { css, size, words: all, show: show ?? all[0].t - .45, end, theme, caret };
  s.texts.push(T);
  for (const q of all) s.moves.push({ a: q.t, b: q.t + q.str.length * q.step, at: p => [q.x + q.width * p, q.y + size * .13], word: true });
  return T;
}
const THEMES = {
  ice: { hot: HOT, cool: ICE, faint: rgb(BLUE, .62), bloom: 16 },
  paper: { hot: [255, 84, 30], cool: INK, faint: 'rgba(24,30,44,.55)', bloom: 0 },
  pen: { hot: [255, 84, 30], cool: PEN, faint: 'rgba(200,64,47,.5)', bloom: 0 },
};
function drawText(T, t) {
  if (t < T.show || t > T.end + .3) return;
  const th = THEMES[T.theme];
  alpha(P(t, T.show, .3, EASE.lin) * (1 - P(t, T.end, .15, EASE.lin)), () => {
    g.font = T.css; g.lineWidth = Math.max(1.4, T.size * .02); g.lineJoin = 'round';
    for (const q of T.words) {
      const cooled = mix(th.cool, BLUE, q.hue * .8), n = q.str.length;
      const done = t > q.t + n * q.step + .55;
      const glyph = (c, x, age) => {
        if (age < 0) { g.shadowBlur = 0; g.strokeStyle = th.faint; g.strokeText(c, x, q.y); return; }
        const cool = P(age, .14, .35, EASE.lin), color = mix(th.hot, cooled, cool);
        const glow = T.size > 150 ? 2 : 1;
        g.shadowColor = rgb(cool < 1 ? mix(th.hot, BLUE, cool) : BLUE, lerp(.95, .6, cool)); g.shadowBlur = lerp(28, th.bloom, cool) * glow;
        g.fillStyle = rgb(color, P(age, 0, .06, EASE.lin)); g.fillText(c, x, q.y);
      };
      if (done || t < q.t) glyph(q.str, q.x, t < q.t ? -1 : 9);
      else [...q.str].forEach((c, i) => glyph(c, q.x + q.xs[i], t - q.t - i * q.step));
    }
    g.shadowBlur = 0;
    if (T.caret) {
      const q = [...T.words].reverse().find(q => t >= q.t) || T.words[0], k = clamp(Math.floor((t - q.t) / q.step), 0, q.str.length);
      if (t < T.words[T.words.length - 1].t + 1.5 && (t < q.t + k * q.step + .1 || t % .8 < .5)) { g.fillStyle = rgb(HOT); g.fillRect(k < q.str.length ? q.x + q.xs[k] : q.x + q.width + 6, q.y - T.size * .78, 5, T.size); }
    }
  });
}

// ---- one spark. It rides stroke tips first, spoken words second, and glides between them.
function planSpark(s) {
  // A caption waits until the one it replaces has faded.
  for (const T of s.texts) for (const old of s.texts) if (old.end < T.words[0].t && Math.abs(old.words[0].y - T.words[0].y) < 260) T.show = Math.max(T.show, old.end + .12);
  const strokes = s.strokes.map(k => ({ a: k.a, b: k.b, at: p => k.p.tip(k.ease(p)), })).sort((a, b) => a.a - b.a);
  strokes.forEach((k, i) => { if (i && k.a < strokes[i - 1].b - 1e-6) throw Error(`${s.name}: strokes overlap at ${k.a.toFixed(2)}s, but there is only one spark`); });
  const words = s.moves.filter(m => m.a < s.dur && !strokes.some(k => m.a < k.b && m.b > k.a));
  s.plan = [...strokes, ...words].sort((a, b) => a.a - b.a);
}
function localSpark(s, t) {
  const plan = s.plan, i = plan.findIndex(m => t < m.b);
  if (i < 0) { const last = plan[plan.length - 1], [x, y] = last.at(1), k = P(t, last.b, .8, EASE.io); return [x + Math.sin((t - last.b) * 1.7) * 7 * k, y + Math.cos((t - last.b) * 2.1) * 5 * k]; }
  const m = plan[i];
  if (t >= m.a) return m.at((t - m.a) / (m.b - m.a || 1));
  if (!i) return m.at(0);
  const from = plan[i - 1].at(1), to = m.at(0), gap = m.a - plan[i - 1].b, d = Math.min(gap, .4), p = P(t, m.a - d, d, EASE.io), lift = Math.min(60, Math.hypot(to[0] - from[0], to[1] - from[1]) * .15);
  return [lerp(from[0], to[0], p), lerp(from[1], to[1], p) - Math.sin(p * Math.PI) * lift];
}
const SLIDE = .5;
// Camera in canvas space: scenes are tiles, and the view slides from one tile to the next.
function camera(t) {
  let i = SCENES.findIndex(s => t < s.start + s.dur); if (i < 0) i = SCENES.length - 1;
  const n = SCENES[i + 1], s = SCENES[i], half = SLIDE / 2;
  if (n && !n.cut && t > n.start - half) return { a: s, b: n, p: EASE.io((t - n.start + half) / SLIDE) };
  if (i && !s.cut && t < s.start + half) return { a: SCENES[i - 1], b: s, p: EASE.io((t - s.start + half) / SLIDE) };
  return { a: s, b: null, p: 0 };
}
function view(t) {
  const c = camera(t); if (!c.b) return { ...c, x: c.a.ox, y: c.a.oy };
  return { ...c, x: lerp(c.a.ox, c.b.ox, c.p), y: lerp(c.a.oy, c.b.oy, c.p) };
}
function sparkWorld(t) {
  const c = camera(t), pos = (s, u) => { const [x, y] = localSpark(s, u); return [x + s.ox, y + s.oy]; };
  if (!c.b) return pos(c.a, t - c.a.start);
  const p = pos(c.a, t - c.a.start), q = pos(c.b, t - c.b.start); return [lerp(p[0], q[0], c.p), lerp(p[1], q[1], c.p)];
}
function drawSpark(t, v) {
  const [x, y] = sparkWorld(t).map((k, i) => k - (i ? v.y : v.x));
  const s = SCENES.findLast(s => s.start <= t) || SCENES[0], dark = s.sparkInk && s.sparkInk(t - s.start);
  if (dark) return;
  g.save(); g.lineCap = 'round';
  let q = [x, y];
  for (let k = 1; k <= 36; k++) {
    const u = t - k / 360; if (u < 0 || SCENES.some(s => s.cut && s.start <= t && s.start > u)) break;
    const r = sparkWorld(u).map((z, i) => z - (i ? v.y : v.x));
    g.strokeStyle = rgb(HOT, .55 * (1 - k / 37)); g.lineWidth = 9 * (1 - k / 37); g.beginPath(); g.moveTo(...q); g.lineTo(...r); g.stroke(); q = r;
  }
  const flick = 1 + .12 * Math.sin(t * 41) + .08 * Math.sin(t * 67), R = 74 * flick, glow = g.createRadialGradient(x, y, 0, x, y, R);
  glow.addColorStop(0, 'rgba(255,190,130,.95)'); glow.addColorStop(.14, 'rgba(255,122,50,.75)'); glow.addColorStop(.45, 'rgba(255,106,43,.18)'); glow.addColorStop(1, 'rgba(255,106,43,0)');
  g.fillStyle = glow; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  g.strokeStyle = 'rgba(255,236,214,.9)'; g.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + t * .9, l = (i % 2 ? 17 : 27) * flick; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 9; i++) { const life = (t * 1.9 + rnd(i)) % 1, n = Math.floor(t * 1.9 + rnd(i)), a = rnd(i * 13 + n) * 6.283, d = life * (26 + 44 * rnd(i + n)); g.fillStyle = rgb([255, 170, 100], (1 - life) * .9); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d + life * life * 26, 2.6 * (1 - life) + .5, 0, 7); g.fill(); }
  g.fillStyle = '#FFF6EA'; g.beginPath(); g.arc(x, y, 5.5 * flick, 0, 7); g.fill(); g.restore();
}

// ---- blueprint canvas
function grid(ox, oy, a = 1, step = 48) {
  for (const [every, w, al] of [[1, 1, .55], [5, 1.8, .95]]) {
    const d = step * every; g.beginPath();
    for (let x = -((ox % d) + d) % d; x <= W; x += d) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = -((oy % d) + d) % d; y <= H; y += d) { g.moveTo(0, y); g.lineTo(W, y); }
    g.strokeStyle = `rgba(74,94,132,${al * a})`; g.lineWidth = w; g.stroke();
  }
}
function board(v) {
  const bg = g.createRadialGradient(W / 2, H * .42, 100, W / 2, H * .45, 1250); bg.addColorStop(0, '#1C2A47'); bg.addColorStop(.6, '#142140'); bg.addColorStop(1, '#0C152A');
  g.fillStyle = bg; g.fillRect(0, 0, W, H); grid(v.x, v.y, .62);
}
function marks(s, i) {
  g.strokeStyle = rgb(BLUE, .5); g.lineWidth = 2; g.beginPath();
  for (const [x, y, a, b] of [[46, 46, 1, 1], [W - 46, 46, -1, 1], [46, H - 46, 1, -1], [W - 46, H - 46, -1, -1]]) { g.moveTo(x + a * 30, y); g.lineTo(x, y); g.lineTo(x, y + b * 30); }
  g.stroke(); label(`fig. ${i + 1}`, 92, 62, { size: 22, color: rgb(BLUE, .6) }); label(s.tag || '', W - 92, 62, { size: 22, color: rgb(BLUE, .6), align: 'right' });
}
function paint(t) {
  const v = view(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0; board(v);
  for (const s of [v.a, v.b]) if (s) {
    g.save(); g.translate(s.ox - v.x, s.oy - v.y); const u = t - s.start;
    if (!s.bare) marks(s, SCENES.indexOf(s));
    s.draw(u); if (!s.own) { drawStrokes(s, u); s.texts.forEach(T => drawText(T, u)); }
    g.restore();
  }
  drawSpark(t, v);
}

async function boot() {
  await Promise.all(['20px Wide', '700 20px Archivo', '20px Mono', '500 20px News', 'italic 500 20px News', '700 20px Hand'].map(f => document.fonts.load(f)));
  await Promise.all(FACES.map(n => new Promise((ok, no) => { const i = IMG[n] = new Image(); i.onload = ok; i.onerror = () => no(Error('missing face ' + n)); i.src = `assets/faces/${n}.png`; })));
  const main = document.getElementById('c').getContext('2d', { alpha: false }), off = new OffscreenCanvas(W, H).getContext('2d', { alpha: false });
  g = main; let x = 0, y = 0;
  SCENES.forEach((s, i) => { if (i) { x += s.dir[0] * W; y += s.dir[1] * H; } s.ox = x; s.oy = y; s.draw = s.build(s); planSpark(s); if (i && !s.cut) cue(s, -.25, 'whoosh', .6); });
  window.META = { total: SCENES.at(-1).start + SCENES.at(-1).dur, cues: CUES.sort((a, b) => a.t - b.t), scenes: SCENES.map(({ name, start, dur, energy }) => ({ name, start, dur, energy })) };
  window.seek = t => {
    const a = view(t), b = view(t + 1 / FPS), moving = Math.hypot(a.x - b.x, a.y - b.y) > 12;
    if (!moving) { g = main; paint(t); return true; }
    // Shutter blur: average several instants inside this frame.
    const n = 8;
    for (let i = 0; i < n; i++) { g = off; paint(t + i / n * .8 / FPS); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1 / (i + 1); main.drawImage(off.canvas, 0, 0); }
    main.globalAlpha = 1; return true;
  };
  seek(+(new URLSearchParams(location.search).get('t') || 0)); window.READY = true;
  if (location.hash === '#play') { const t0 = performance.now(); (function f() { seek((performance.now() - t0) / 1000 % META.total); requestAnimationFrame(f); })(); }
}
