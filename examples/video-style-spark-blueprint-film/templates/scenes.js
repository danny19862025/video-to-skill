const PRESETS = ['flip', 'flip-light', 'minimal', 'typography', 'split', 'poster', 'signature', 'midnight', 'arc', 'spaced', 'glass', 'neon', 'neon-poster', 'hud', 'holo', 'terminal'];
const FACES = [...PRESETS.map(n => 'p-' + n), 'p-flip-next', 'c2', 'c3', 'c4'];

// The Flip face turning from 09:41 to 09:42; the last tile sits at these fractions of the image.
function flipClock(cx, cy, w, turn) {
  const a = IMG['p-flip'], b = IMG['p-flip-next'], k = w / a.width, x0 = cx - w / 2, h = a.height * k, y0 = cy - h / 2;
  g.drawImage(a, x0, y0, w, h); if (turn <= 0) return;
  if (turn >= 1) { g.drawImage(b, x0, y0, w, h); return; }
  const sx = 561, sw = 162, top = 120, mid = 228, bottom = 334;
  const part = (img, from, to, s) => { g.save(); g.translate(0, y0 + mid * k); g.scale(1, s); g.drawImage(img, sx, from, sw, to - from, x0 + sx * k, (from - mid) * k, sw * k, (to - from) * k); g.restore(); };
  part(b, top, mid, 1); const c = Math.cos(turn * Math.PI);
  if (c > 0) part(a, top, mid, c); else part(b, mid, bottom, -c);
}
function panel(x, y, w, h, fill = 'rgba(12,21,42,.82)', border = rgb(BLUE, .4), r = 14) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.strokeStyle = border; g.lineWidth = 2; g.stroke(); }
const vis = (t, a, b = 1e9) => P(t, a, .35) * (1 - P(t, b, .3, EASE.lin));

scene('corner', { tag: 'the usual clock', energy: 0 }, s => {
  const monitor = box(480, 110, 960, 590, 22), bar = line([482, 640], [1438, 640]), stand = line([960, 700], [960, 770], [800, 770], [1120, 770]);
  const crowd = WORD(s, 'a2', 6), corner = WORD(s, 'a2', 5);
  stroke(s, .05, .75, monitor, { end: crowd, sound: 'shimmer' }); stroke(s, .85, .3, bar, { end: crowd }); stroke(s, 1.2, .3, stand, { end: crowd });
  stroke(s, WORD(s, 'a2', 1), .5, circle(1360, 670, 62), { color: HOT, end: crowd }); stroke(s, corner - .02, .4, line([1318, 624], [1190, 500], [1010, 500]), { color: HOT, width: 3, end: crowd });
  say(s, 'a1', { y: 930, size: 84, show: 0, end: LINE(s, 'a2')[0] - .22 }); say(s, 'a2', { y: 910, w: 1500, size: 76 });
  const one = () => { g.strokeStyle = rgb(BLUE, .9); g.lineWidth = 4; for (const p of [monitor, bar, stand]) { trace(p, 1); g.stroke(); } };
  return t => {
    const z = P(t, crowd, 1.3, EASE.io), k = lerp(1, .235, z);
    if (z > 0) for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) alpha(i || j ? clamp(z * 1.6 - .1 * (Math.abs(i) + Math.abs(j))) : 1, () => at(960 + i * 265, 440 + j * 225, k, () => { g.translate(-960, -440); one(); label('9:41', 1360, 679, { size: 26 / Math.sqrt(k), color: rgb(ICE), align: 'center' }); }));
    else alpha(P(t, .9, .4), () => label('9:41', 1360, 679, { size: 26, color: rgb(ICE), align: 'center' }));
    alpha(vis(t, corner + .3, crowd), () => label('clock: 1 corner, 1 look', 994, 508, { size: 30, align: 'right' }));
  };
});

scene('title', { tag: 'still / title', dir: [0, 1], energy: [[0, 1], [1.2, 2]] }, s => {
  const o = [170, 800], big = WORD(s, 'b1', 2), clock = LINE(s, 'b2')[0];
  stroke(s, .12, .26, line(o, [170, 130]), { sound: 'shimmer' }); stroke(s, .4, .28, line(o, [1800, 800]));
  stroke(s, clock - .42, .36, box(1370, 350, 430, 211, 24), { color: HOT, width: 3 });
  say(s, 'b1', { to: 2, x: 230, y: 240, size: 92, align: 'left', show: 0 }); say(s, 'b1', { from: 2, x: 210, y: 700, size: 440, font: 'Wide', weight: 400, align: 'left', blue: true, show: .2, stagger: .06 });
  say(s, 'b2', { y: 950, w: 1700, size: 72, show: big + .3 }); cue(s, big, 'boom');
  return t => {
    const r = P(t, .15, 1.1) * 1500; g.save(); g.beginPath(); g.arc(...o, r, 0, 7); g.clip(); grid(s.ox, s.oy, .9); g.restore();
    alpha(1 - P(t, .7, .6), () => { g.strokeStyle = rgb(HOT, .8); g.lineWidth = 3; g.beginPath(); g.arc(...o, r, 0, 7); g.stroke(); });
    for (let i = 1; i <= 16; i++) alpha(P(t, .4 + i * .018, .2), () => { g.strokeStyle = rgb(BLUE, .7); g.lineWidth = 2; g.beginPath(); g.moveTo(170 + i * 96, 790); g.lineTo(170 + i * 96, 810); g.stroke(); if (i % 4 === 0) label(String(i * 1.5).padStart(2, '0') + ':00', 170 + i * 96, 842, { size: 24, align: 'center' }); });
    alpha(P(t, clock, .4), () => { const p = P(t, clock, .6, EASE.back); flipClock(1585, 455, 430 * lerp(.86, 1, p), 0); label('drag the corner to resize', 1585, 612, { size: 22, align: 'center' }); });
  };
});

scene('dictionary', { tag: 'definition', energy: 1 }, s => {
  const [c2] = LINE(s, 'c2'), serif = { font: 'News', align: 'left', x: 190, weight: 500 };
  stroke(s, .2, .5, line([190, 440], [1000, 440]), { width: 2 });
  stroke(s, c2 - .32, .42, box(1130, 200, 640, 400, 18)); stroke(s, c2 + .12, .22, line([1450, 600], [1450, 660], [1340, 660], [1560, 660]));
  say(s, 'c1', { ...serif, to: 1, y: 300, size: 230, show: 0, blue: true }); say(s, 'c1', { ...serif, from: 1, to: 2, y: 400, size: 72, style: 'italic', show: .1 }); say(s, 'c1', { ...serif, from: 2, y: 545, w: 800, size: 92, show: .3, lh: 1.15 });
  say(s, 'c2', { y: 850, w: 1560, size: 76 });
  return t => alpha(P(t, c2 + .35, .5), () => { flipClock(1450, 400 + (1 - P(t, c2 + .35, .6)) * 40, 430, 0); label('your desktop', 1450, 708, { size: 26, align: 'center' }); });
});

scene('prompt', { tag: 'wish list', dir: [0, 1], energy: [[0, 1], [9, 2]] }, s => {
  const [d2, d2end] = LINE(s, 'd2'), [d3] = LINE(s, 'd3'), H0 = 560;
  say(s, 'd1', { y: 330, w: 1500, size: 92, show: 0, end: d2 - .3 });
  const T = say(s, 'd2', { x: 130, y: 190, w: 1720, size: 62, font: 'Mono', weight: 400, lh: 2.3, align: 'left', caret: true, show: d2 - .3, stagger: .07 });
  say(s, 'd3', { y: 1000, w: 1700, size: 76, show: d3 - .5 }); cue(s, d2, 'type', d2end - d2);
  // Each phrase of the wish gets a bracket naming the real setting or property behind it.
  const tags = [[0, 3, 'Preset: Flip'], [4, 5, '#E8A92C'], [6, 7, 'no sign-up'], [8, 9, 'no telemetry'], [10, 13, 'a desktop widget']].map(([a, b, text]) => ({ a: T.words[a], b: T.words[b], text }));
  stroke(s, d3 - .5, .45, box(660, 480, 600, 294, 30), { color: HOT, width: 3 }); cue(s, d3, 'good');
  const cube = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])));
  return t => {
    g.strokeStyle = rgb(BLUE, .8); g.lineWidth = 2; g.beginPath(); g.moveTo(-40, H0); g.lineTo(W + 40, H0); g.stroke();
    const floor = g.createLinearGradient(0, H0, 0, H); floor.addColorStop(0, rgb(BLUE, .06)); floor.addColorStop(1, rgb(BLUE, .62));
    g.fillStyle = 'rgba(10,18,38,.72)'; g.fillRect(-10, H0, W + 20, H - H0 + 10); g.strokeStyle = floor; g.beginPath();
    for (let i = -26; i <= 26; i++) { g.moveTo(960 + i * 34, H0); g.lineTo(960 + i * 330, H + 10); }
    for (let i = 0; i < 16; i++) { const z = 1 + i - (t * .9) % 1, y = H0 + 560 / Math.max(z, .02); if (y < H + 10) { g.moveTo(-10, y); g.lineTo(W + 10, y); } }
    g.stroke();
    alpha(vis(t, .3, d3 - .3), () => {
      const a = t * .8, pts = cube.map(([x, y, z]) => { const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a), k = 4.6 / (4.6 + Z); return [960 + X * 150 * k, 740 + y * 118 * k + Math.sin(t * 1.4) * 8]; });
      g.strokeStyle = rgb(HOT, .9); g.lineWidth = 3; g.shadowColor = rgb(HOT); g.shadowBlur = 14; g.beginPath();
      cube.forEach((p, i) => cube.forEach((q, j) => { if (j > i && p.filter((v, k) => v !== q[k]).length === 1) { g.moveTo(...pts[i]); g.lineTo(...pts[j]); } })); g.stroke();
    });
    for (const { a, b, text } of tags) {
      const split = a.y !== b.y, from = split ? b.x - 0 : a.x, x0 = split ? T.words.find(q => q.y === b.y).x : from, x1 = b.x + b.width, y = b.y + 24;
      alpha(P(t, b.t + .3, .3), () => { g.strokeStyle = rgb(HOT, .85); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0, y + 12); g.lineTo(x1, y + 12); g.lineTo(x1, y); g.stroke(); label(text, (x0 + x1) / 2, y + 44, { size: 28, color: rgb(BLUE), align: 'center' }); });
    }
    alpha(P(t, d3 - .1, .5), () => {
      const p = P(t, d3 - .1, .8), w = 600; flipClock(960, 627 + (1 - p) * 90, w, 0);
      g.save(); g.globalAlpha *= .13; g.translate(0, 1562); g.scale(1, -1); g.beginPath(); g.rect(0, 660, W, 115); g.clip(); flipClock(960, 627, w, 0); g.restore();
    });
  };
});

scene('presets', { tag: 'presets 01-16', energy: 2 }, s => {
  const names = ['neon', 'terminal', 'poster', 'signature', 'arc', 'split'], when = names.map((_, i) => WORD(s, 'e2', i)), [e3, e3end] = LINE(s, 'e3');
  const edit = [5, 6, 7, 8].map(i => WORD(s, 'e3', i)), looks = ['typography', 'neon-poster', 'neon-poster', 'neon'];
  const cell = i => [330 + (i % 4) * 420, 165 + Math.floor(i / 4) * 178];
  let c = 0; for (const i of [0, 5, 10, 15]) { const [x, y] = cell(i); stroke(s, .1 + c++ * .24, .2, box(x - 190, y - 78, 380, 156, 12), { end: when[0] - .25, width: 3 }); }
  when.forEach((w, i) => { stroke(s, w - .08, .34, box(500, 90, 920, 620, 20), { color: BLUE, width: 3, end: (when[i + 1] ?? e3) - .12 }); cue(s, w, 'pop'); });
  stroke(s, e3 - .06, .5, box(500, 90, 920, 620, 20), { color: HOT, width: 3 }); edit.forEach(w => cue(s, w, 'click'));
  say(s, 'e1', { y: 950, w: 1800, size: 78, show: 0, end: when[0] - .3 }); say(s, 'e2', { y: 950, w: 1840, size: 78, end: e3 - .15 }); say(s, 'e3', { y: 860, w: 1500, size: 78, show: e3 - .1 });
  return t => {
    const fade = 1 - .93 * P(t, when[0] - .3, .35);
    PRESETS.forEach((n, i) => { const [x, y] = cell(i), p = P(t, .1 + i * .05, .5, EASE.back), im = IMG['p-' + n]; alpha(clamp(p) * fade, () => { panel(x - 190, y - 78, 380, 156, 'rgba(12,21,42,.75)', rgb(BLUE, .28), 12); image('p-' + n, x, y + (1 - p) * 40, Math.min(300, 132 * im.width / im.height)); }); });
    const show = (n, a, b, zoom = 1) => alpha(P(t, a, .05, EASE.lin) * (1 - P(t, b, .05, EASE.lin)), () => { panel(500, 90, 920, 620, 'rgba(12,21,42,.94)', rgb(BLUE, .15), 20); const im = IMG['p-' + n]; image('p-' + n, 960, 390, Math.min(760, 520 * im.width / im.height) * lerp(.86, 1, P(t, a, .4, EASE.back)) * zoom); });
    names.forEach((n, i) => { show(n, when[i] - .06, i < 5 ? when[i + 1] : e3 - .1); alpha(vis(t, when[i], i < 5 ? when[i + 1] - .1 : e3 - .2), () => label(`${String(PRESETS.indexOf(n) + 1).padStart(2, '0')} / 16`, 540, 750, { size: 30 })); });
    show('minimal', e3 - .06, edit[0]);
    looks.forEach((n, i) => { if (i === 3) { g.shadowColor = '#6FE3F5'; g.shadowBlur = 34; } show(n, edit[i], edit[i + 1] ?? 1e9, i === 2 ? lerp(.7, 1.12, P(t, edit[2], .5, EASE.io)) : i === 1 ? .7 : 1); g.shadowBlur = 0; });
  };
});

scene('code', { tag: 'settings.json', dir: [0, 1], energy: 2 }, s => {
  const mark = [WORD(s, 'f2', 1), WORD(s, 'f3', 2), LINE(s, 'f4')[0], LINE(s, 'f5')[0]], x = 130, rows = [250, 334, 418, 502, 586, 670];
  const code = [['Preset', '"Flip"', mark[0]], ['AccentColor', '"#FF6A2B"', mark[1]], ['ShowCalendar', 'true', mark[2]], ['CalendarStyle', '"Week"', mark[2] + .4], ['ShowWeather', 'true', mark[3]], ['WeatherPlacement', '"Right"', mark[3] + .4]];
  stroke(s, .1, .34, box(90, 120, 780, 640, 16), { sound: 'shimmer' }); stroke(s, .48, .3, box(950, 120, 880, 640, 16));
  mark.forEach((m, i) => { const y = rows[[0, 1, 2, 4][i]] - 14; stroke(s, m + .45, .3, line([800, y], [905, y], [905, 440], [950, 440]), { color: HOT, width: 3, end: m + 1.3 }); cue(s, m, 'type', .4); cue(s, m + .78, 'pop'); });
  ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'].forEach((id, i, all) => say(s, id, { y: i === 5 ? 880 : 920, w: 1500, size: 80, show: i ? LINE(s, id)[0] - .3 : 0, end: all[i + 1] ? LINE(s, all[i + 1])[0] - .3 : 1e9 }));
  const states = [['p-hud', 0, 500], ['p-flip', mark[0] + .75, 520], ['c2', mark[1] + .75, 520], ['c3', mark[2] + .75, 520], ['c4', mark[3] + .75, 790]];
  return t => {
    alpha(P(t, .2, .4), () => { panel(90, 120, 780, 640); label('~/.config/still/settings.json', 120, 172, { size: 26 }); });
    code.forEach(([key, value, when], i) => {
      const typed = clamp((t - when) / .4), live = P(t, when, .1), str = i === 0 && t < when ? '"HUD"' : value.slice(0, Math.ceil(value.length * typed)), a = i === 0 ? P(t, .35, .4) : live;
      alpha(a, () => {
        const cool = P(t, when + .7, .5, EASE.lin); if (t >= when) { g.fillStyle = rgb(HOT, .2 * (1 - cool) + .05); g.fillRect(108, rows[i] - 48, 744, 68); }
        label(`${i + 1}`, x - 6, rows[i], { size: 26, color: rgb(BLUE, .4) }); label(`"${key}":`, x + 40, rows[i], { size: 38, color: rgb(BLUE) });
        g.font = '38px Mono'; label(str, x + 60 + g.measureText(`"${key}":`).width, rows[i], { size: 38, color: rgb(t < when ? ICE : mix(HOT, ICE, cool)) });
      });
    });
    alpha(P(t, .55, .4), () => { panel(950, 120, 880, 640); g.fillStyle = P(t % 1.2, .1, .5) < 1 ? rgb(HOT) : rgb(HOT, .4); g.beginPath(); g.arc(988, 163, 8, 0, 7); g.fill(); label('live preview', 1010, 172, { size: 26 }); });
    states.forEach(([n, a, w], i) => { const b = states[i + 1]?.[1] ?? 1e9; alpha(P(t, a + (i ? 0 : .6), .25, EASE.lin) * (1 - P(t, b, .2, EASE.lin)), () => image(n, 1390, 460, w * lerp(.94, 1, P(t, a, .45, EASE.back)))); });
    alpha(P(t, states[4][1], .4), () => label('sample forecast', 1800, 736, { size: 24, align: 'right' }));
  };
});

scene('slam', { tag: 'the point', bare: true, own: true, energy: [[0, 1], [1.6, 0], [2.2, 3]], sparkInk: t => t > LINE(s0('slam'), 'g2')[0] }, s => {
  const [g2] = LINE(s, 'g2'), words = [0, 1, 2].map(i => WORD(s, 'g2', i)), o = [960, 650];
  stroke(s, g2 - .4, .3, line([1760, 650], o), { width: 5 }); say(s, 'g1', { y: 560, size: 118, w: 1700, show: 0 });
  cue(s, .3, 'riser', g2 - .35); words.forEach(w => cue(s, w - .05, 'boom'));
  return t => {
    marks(s, SCENES.indexOf(s)); drawStrokes(s, t); s.texts.forEach(T => drawText(T, t));
    const p = P(t, g2 - .12, .3, EASE.io); if (!p) return;
    g.save(); g.beginPath(); g.arc(...o, p * 1250, 0, 7); g.clip(); g.fillStyle = '#FF6A2B'; g.fillRect(-20, -20, W + 40, H + 40); grid(0, 0, .16, 96);
    ['MAKE', 'IT', 'YOURS'].forEach((w, i) => { if (t < words[i] - .05 || t >= (words[i + 1] ?? 1e9) - .05) return; const z = lerp(1.35, 1, P(t, words[i] - .05, .22)) * (1 + (t - words[i]) * .012), size = [560, 760, 440][i]; at(960, 540, z, () => { g.font = `${size}px Wide`; g.textAlign = 'center'; g.fillStyle = NAVY; g.fillText(w, 0, size * .355); g.textAlign = 'left'; }); });
    g.restore();
  };
});

scene('cta', { cut: true, tag: '2 seconds', energy: 3 }, s => {
  const hit = [0, 1, 3].map(i => WORD(s, 'm1', i)), xs = [400, 960, 1520], y = 430;
  const thumb = line([-52, -8], [-20, -8], [14, -84], [26, -96], [44, -84], [42, -56], [32, -18], [84, -18], [98, -2], [82, 78], [66, 90], [-20, 90], [-20, -8], [-20, 90], [-52, 90], [-52, -8]);
  const shift = (p, x, y, k) => path(p.points.map(([a, b]) => [x + a * k, y + b * k]));
  const star = path(Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 50 : 118; return [Math.cos(a) * r, Math.sin(a) * r]; }));
  const shapes = [shift(thumb, xs[0] - 20, y, 1.35), box(xs[1] - 220, y - 80, 440, 160, 80), shift(star, xs[2], y + 8, 1.2)], ends = [hit[1], hit[2], hit[2] + .34];
  shapes.forEach((p, i) => { const a = Math.max(hit[i] - .1, i ? s.strokes[i - 1].b : 0); stroke(s, a, Math.min(.3, ends[i] - a - .02), p, { width: 9, color: ICE, sound: 'pop' }); });
  [[0, 1], [1, 2], [3, 4]].forEach(([from, to], i) => say(s, 'm1', { from, to, upper: true, x: xs[i], y: 710, size: 78, font: 'Wide', weight: 400, show: -1 }));
  return t => {
    shapes.forEach((p, i) => { const k = P(t, s.strokes[i].b, .16); if (k > 0) { trace(p, 1); g.fillStyle = rgb(HOT, .85 * k); g.fill(); } });
    alpha(P(t, s.strokes[1].b, .1), () => { g.fillStyle = '#FFF6EA'; g.beginPath(); g.moveTo(xs[1] - 26, y - 38); g.lineTo(xs[1] + 42, y); g.lineTo(xs[1] - 26, y + 38); g.fill(); });
    label('the video', xs[0], 780, { size: 34, align: 'center' }); label('for more free apps', xs[1], 780, { size: 34, align: 'center' }); label('the repo on GitHub', xs[2], 780, { size: 34, align: 'center' });
  };
});

scene('paper', { cut: true, bare: true, own: true, energy: 1 }, s => {
  const T = TL.lines.h2.words.map((_, i) => WORD(s, 'h2', i)), start = [0, 4, 8], stop = [T[4] - .1, T[8] - .1, LINE(s, 'h2')[1] + .05], y = [420, 540, 660], widths = [], [h3] = LINE(s, 'h3'), n3 = [3, 5, 8].map(i => WORD(s, 'h3', i));
  say(s, 'h1', { x: 130, y: 280, w: 1700, size: 76, align: 'left', theme: 'paper', show: .05 });
  start.forEach((a, i) => { const L = say(s, 'h2', { from: a, to: start[i + 1], x: 150, y: y[i], w: 900, size: 62, align: 'left', theme: 'paper', show: .3 }), q = L.words.at(-1); widths.push(q.x + q.width); });
  const red = { color: PEN, hot: [235, 60, 30], width: 8, sound: 'whoosh' };
  start.forEach((_, i) => stroke(s, stop[i] - .02, .28, curve(p => [lerp(130, widths[i] + 24, p), y[i] - 20 + Math.sin(p * 9 + i) * 7]), red));
  stroke(s, stop[2] + .32, .2, line([110, 350], [980, 720]), { ...red, width: 11 }); stroke(s, stop[2] + .56, .2, line([980, 350], [110, 720]), { ...red, width: 11 });
  const hand = { font: 'Hand', align: 'left', theme: 'pen', weight: 700, w: 900 };
  say(s, 'h3', { ...hand, to: 3, x: 1110, y: 400, size: 104, show: h3 - .3 }); [[3, 5], [5, 8], [8, 13]].forEach(([a, b], i) => say(s, 'h3', { ...hand, from: a, to: b, x: 1200, y: 530 + i * 125, size: 72, w: 680, lh: 1, show: h3 - .1 }));
  n3.forEach((w, i) => stroke(s, w - .1, .24, line([1118, 500 + i * 125], [1140, 528 + i * 125], [1182, 470 + i * 125]), { ...red, sound: 'tick' }));
  return t => {
    g.fillStyle = '#F2F2EE'; g.fillRect(-10, -10, W + 20, H + 20);
    g.strokeStyle = 'rgba(24,30,44,.07)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 22; i++) { g.moveTo(0, i * 48); g.lineTo(W, i * 48); } g.stroke();
    g.fillStyle = '#3A3F4A'; g.fillRect(110, 70, 1700, 100); label('FORM 16-B', 140, 138, { size: 54, font: 'Wide', color: '#F2F2EE' }); label('desktop clock, how to get one', 560, 131, { size: 32, color: '#D8D8D4' }); label('rev. 4.0', 1780, 131, { size: 32, color: '#D8D8D4', align: 'right' });
    g.strokeStyle = 'rgba(24,30,44,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(1050, 330); g.lineTo(1050, 930); g.moveTo(110, 960); g.lineTo(1810, 960); g.stroke();
    label('1. old process', 130, 930, { size: 30, color: 'rgba(24,30,44,.7)' }); label('2. new process', 1110, 930, { size: 30, color: 'rgba(24,30,44,.7)' });
    s.texts.forEach(T => drawText(T, t)); drawStrokes(s, t);
  };
});

scene('memory', { tag: 'Linux memory use', dir: [0, 1], energy: 2 }, s => {
  const big = WORD(s, 'i3', 4), small = WORD(s, 'i3', 8), base = 740, full = 480, h12 = full * 12 / 165, [i3] = LINE(s, 'i3');
  stroke(s, .1, .26, line([300, base], [300, 150]), { sound: 'shimmer' }); stroke(s, .38, .3, line([300, base], [1700, base]));
  stroke(s, big, .5, line([460, base], [460, base - full], [760, base - full], [760, base])); stroke(s, small - .55, .5, curve(p => [lerp(780, 1230, p), base - full + (full - h12 - 14) * EASE.in3(p)]), { color: HOT, dash: [2, 16], width: 6, sound: 'whoosh' });
  stroke(s, small, .3, line([1240, base], [1240, base - h12], [1540, base - h12], [1540, base]), { color: HOT, sound: 'good' });
  say(s, 'i1', { y: 930, size: 84, show: 0, end: LINE(s, 'i2')[0] - .15 }); say(s, 'i2', { y: 930, size: 84, w: 1800, show: LINE(s, 'i2')[0] - .25, end: i3 - .25 }); say(s, 'i3', { y: 900, size: 76, w: 1400, show: i3 - .3 });
  return t => {
    for (let mb = 0; mb <= 150; mb += 50) alpha(P(t, .4 + mb * .002, .3), () => { const y = base - full * mb / 165; label(`${mb} MB`, 278, y + 9, { size: 28, align: 'right' }); g.strokeStyle = rgb(BLUE, .16); g.lineWidth = 2; g.beginPath(); g.moveTo(300, y); g.lineTo(1700, y); g.stroke(); });
    const a = P(t, big + .4, .5), b = P(t, small + .25, .4); g.fillStyle = rgb(BLUE, .26 * a); g.fillRect(460, base - full * a, 300, full * a); g.fillStyle = rgb(HOT, .85 * b); g.fillRect(1240, base - h12 * b, 300, h12 * b);
    alpha(a, () => { label('~' + Math.round(165 * a), 610, 480, { size: 100, font: 'Wide', color: rgb(ICE), align: 'center' }); label('MB before', 610, 535, { size: 34, align: 'center' }); });
    alpha(b, () => { g.shadowColor = rgb(HOT); g.shadowBlur = 30; label('~12', 1390, 590, { size: 170, font: 'Wide', color: rgb(ICE), align: 'center' }); g.shadowBlur = 0; label('MB in version 4', 1390, 645, { size: 34, align: 'center' }); });
    alpha(P(t, big, .5), () => label('Linux edition, KDE Plasma 6, same clock. Source: Still 4.0.0 release notes', W - 220, 128, { size: 26, align: 'right' }));
  };
});
EASE.in3 = x => x ** 3;

scene('offline', { tag: 'network', energy: 1 }, s => {
  const [j1] = LINE(s, 'j1'), [j2] = LINE(s, 'j2'), [j3, j3end] = LINE(s, 'j3'), end = j3 - .35, cut = WORD(s, 'j1', 4), up = WORD(s, 'j2', 6), sky = WORD(s, 'j2', 13), cmd = WORD(s, 'j3', 12);
  stroke(s, .1, .36, box(170, 190, 620, 460, 22), { end, sound: 'shimmer' }); stroke(s, .5, .22, circle(1540, 420, 150), { end }); stroke(s, .76, .26, line([790, 420], [1390, 420]), { end: cut + .32 });
  stroke(s, cut, .13, line([1030, 350], [1150, 490]), { color: HOT, width: 12, end: j2 - .1, sound: 'warn' }); stroke(s, cut + .16, .13, line([1150, 350], [1030, 490]), { color: HOT, width: 12, end: j2 - .1, sound: null });
  stroke(s, up, .45, curve(p => [lerp(790, 1410, p), 340 - Math.sin(p * Math.PI) * 60]), { end, dash: [16, 14] }); stroke(s, sky, .45, curve(p => [lerp(790, 1410, p), 500 + Math.sin(p * Math.PI) * 60]), { end, dash: [16, 14] });
  stroke(s, j3 - .15, .5, box(170, 250, 1580, 300, 18)); cue(s, cmd - .6, 'type', 1.6);
  say(s, 'j1', { y: 850, w: 1700, size: 84, show: 0, end: j2 - .25 }); say(s, 'j2', { y: 830, w: 1560, size: 76, end: j3 - .5 }); say(s, 'j3', { y: 740, w: 1500, size: 76 });
  const text = 'xattr -dr com.apple.quarantine /Applications/Still.app';
  return t => {
    alpha(P(t, .4, .4) * (1 - P(t, end, .3)), () => { flipClock(480, 405, 460, 0); label('your computer', 480, 700, { size: 32, align: 'center' }); });
    alpha(P(t, .7, .3) * (1 - P(t, end, .3)), () => { g.strokeStyle = rgb(BLUE, .5); g.lineWidth = 2; for (const k of [.35, .75]) { g.beginPath(); g.ellipse(1540, 420, 150 * k, 150, 0, 0, 7); g.stroke(); } g.beginPath(); for (const y of [-70, 0, 70]) { const d = Math.sqrt(150 * 150 - y * y); g.moveTo(1540 - d, 420 + y); g.lineTo(1540 + d, 420 + y); } g.stroke(); label('internet', 1540, 630, { size: 32, align: 'center' }); });
    alpha(vis(t, up + .2, end), () => label('update check: on request', 1100, 238, { size: 28, align: 'center' })); alpha(vis(t, sky + .2, end), () => label('weather: off by default', 1100, 616, { size: 28, align: 'center' }));
    alpha(P(t, j3 + .1, .4), () => { panel(170, 250, 1580, 300, 'rgba(8,14,30,.9)', rgb(BLUE, .2), 18); label('macOS Terminal, after you install or upgrade', 210, 312, { size: 30 }); const n = Math.floor(clamp((t - cmd + .6) / 1.6) * text.length); label('$ ' + text.slice(0, n), 210, 432, { size: 44, color: rgb(ICE) }); if (t % .8 < .5) { g.fillStyle = rgb(HOT); g.font = '44px Mono'; g.fillRect(214 + g.measureText('$ ' + text.slice(0, n)).width, 396, 5, 46); } });
  };
});

scene('links', { tag: 'every link', dir: [0, 1], energy: 2 }, s => {
  const k2 = i => WORD(s, 'k2', i), rows = [[k2(1), 'Website', 'danny19862025.github.io/still-clock'], [k2(2), 'GitHub', 'github.com/danny19862025/still-clock'], [k2(4), 'Microsoft Store', 'apps.microsoft.com/detail/9np3j0vcgtzp'], [k2(6), 'Homebrew', 'github.com/danny19862025/still-clock#with-homebrew'], [k2(8), 'Downloads', 'github.com/danny19862025/still-clock/releases/latest'], [LINE(s, 'k3')[0], 'Buy me a coffee', 'buymeacoffee.com/danny1986']];
  const y = i => 190 + i * 106; rows.forEach(([a], i) => { stroke(s, a - .05, .42, line([120, y(i) + 32], [1800, y(i) + 32]), { width: 3, sound: 'pop' }); });
  say(s, 'k1', { y: 930, size: 84, show: 0, end: LINE(s, 'k2')[0] - .32 }); say(s, 'k2', { y: 910, w: 1720, size: 64, end: LINE(s, 'k3')[0] - .25 }); say(s, 'k3', { y: 930, w: 1700, size: 84, show: LINE(s, 'k3')[0] - .3 });
  return t => rows.forEach(([a, name, url], i) => { const cool = P(t, a + .3, .5, EASE.lin), p = P(t, a - .05, .4); alpha(.22 + .78 * p, () => { label(name, 120, y(i), { size: 50, font: 'Archivo', weight: 700, color: rgb(p ? mix(HOT, ICE, cool) : BLUE) }); alpha(p, () => label(url, 580, y(i), { size: 38, color: rgb(mix(HOT, BLUE, cool)) })); }); });
});

scene('end', { tag: 'free and open source', energy: [[0, 2], [6.5, 1]] }, s => {
  const [l2, l2end] = LINE(s, 'l2'), turn = l2end + .5;
  stroke(s, .1, .6, box(1090, 170, 690, 339, 34), { color: BLUE, sound: 'shimmer' });
  stroke(s, l2 - .42, .36, line([130, 640], [1790, 640]), { width: 3 }); stroke(s, l2end + .2, .3, line([170, 942], [1750, 942]), { color: HOT });
  say(s, 'l1', { to: 1, x: 120, y: 420, size: 330, font: 'Wide', weight: 400, align: 'left', blue: true, show: 0, stagger: .06 }); say(s, 'l1', { from: 1, x: W / 2, y: 595, w: 1760, size: 68, show: .3 });
  say(s, 'l2', { y: 780, size: 112, w: 1800, font: 'Wide', weight: 400, blue: true, show: l2 - .4 }); cue(s, WORD(s, 'l1', 0), 'boom'); cue(s, turn + .25, 'click'); cue(s, turn + .3, 'good');
  return t => {
    alpha(P(t, .5, .5), () => flipClock(1435, 340, 690, clamp((t - turn) / .45)));
    alpha(P(t, l2end + .1, .4), () => label('danny19862025.github.io/still-clock', W / 2, 915, { size: 62, color: rgb(mix(HOT, ICE, P(t, l2end + .3, .5, EASE.lin))), align: 'center' }));
    alpha(P(t, l2end + .5, .4), () => label('MIT licence. Weather data by Open-Meteo.com (CC BY 4.0).', W / 2, 1008, { size: 26, align: 'center' }));
  };
});
function s0(name) { return SCENES.find(s => s.name === name); }
