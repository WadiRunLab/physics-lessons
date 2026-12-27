/* Physics Lessons: what many experiments need. Drawings of common objects, a notebook for measurements with its graph,
   and the moving picture on the front page of a unit. All drawings use page pixels, like everything in L.draw. */
(function () {
  'use strict';
  const L = window.L, el = L.el, D = L.draw, TAU = D.TAU;

  /* One color for each kind of quantity, the same in every unit. */
  Object.assign(D.c, { disp: '#7df0b2', vel: '#6fe3ff', acc: '#ffc857', force: '#ff9a62', field: '#b9aaff', plus: '#ff7469', minus: '#62a8ff', hot: '#ff8a4c', cold: '#7cc4ff', water: '#2f8fd0' });
  const METAL = ['#5a5f77', '#c4c9da', '#3f4358'], PALE = '#d5d9ea';

  /* a color made lighter (k > 0) or darker (k < 0) */
  D.shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))); return 'rgb(' + c.join(',') + ')'; };
  /* a color between two others: D.mixed('#0000ff', '#ff0000', .5) */
  D.mixed = (a, b, u) => { const p = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, x = p(a), y = p(b), q = Math.max(0, Math.min(1, u)); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * q)).join(',') + ')'; };
  const limb = (g, pts, w, c) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.lineCap = 'butt'; g.lineJoin = 'miter'; };

  /* An arrow for a quantity, starting at (x, y), with its name past the tip. o: name, w (thickness), side: 1 | -1 puts the name beside the middle, s (size of the name) */
  D.vec = (g, x, y, vx, vy, c, o) => {
    o = o || {}; const n = Math.hypot(vx, vy); if (n < 2) return; const ux = vx / n, uy = vy / n; D.arrow(g, x, y, x + vx, y + vy, c, o.w || 3); if (!o.name) return;
    if (o.side) D.text(g, o.name, x + vx / 2 + uy * 13 * o.side, y + vy / 2 - ux * 13 * o.side, { s: o.s || 13, b: 600, c, a: Math.abs(uy) < .5 ? 'center' : uy * o.side > 0 ? 'left' : 'right', halo: '#000' });
    else D.text(g, o.name, x + vx + ux * 8, y + vy + uy * 13, { s: o.s || 13, b: 600, c, a: Math.abs(ux) < .4 ? 'center' : ux > 0 ? 'left' : 'right', halo: '#000' });
  };

  /* the ground: a line with a soft shadow of earth below it. o: depth, c, line */
  D.ground = (g, x0, x1, y, o) => { o = o || {}; const d = o.depth || 18; g.fillStyle = D.fade(g, 0, y, 0, y + d, [o.c || 'rgba(74,80,110,.55)', 'rgba(74,80,110,0)']); g.fillRect(x0, y, x1 - x0, d); D.line(g, x0, y, x1, y, o.line || '#8b90a8', 1.8); };

  /* A person. (x, y) is the point between the feet, h the height. o: face 1 | -1, step (where in a stride, in radians), arms: [back, front] in degrees from hanging down, c (shirt), lean (degrees), sit */
  D.person = (g, x, y, h, o) => {
    o = o || {}; const s = o.step == null ? null : Math.sin(o.step), w = h * .085, a = o.arms || (s == null ? [-8, 8] : [s * 30, -s * 30]), hip = -h * .48, sh = -h * .79;
    g.save(); g.translate(x, y); g.scale(o.face || 1, 1); if (o.lean) g.rotate(o.lean * Math.PI / 180);
    const arm = (deg, c) => { const r = deg * Math.PI / 180, l = h * .19, ex = Math.sin(r) * l, ey = sh + h * .03 + Math.cos(r) * l, r2 = r + (deg > 0 ? .35 : .15); limb(g, [[0, sh + h * .03], [ex, ey], [ex + Math.sin(r2) * l * .9, ey + Math.cos(r2) * l * .9]], w * .72, c); };
    const leg = (k, c) => { if (o.sit) { limb(g, [[0, hip], [h * .24, hip + h * .01], [h * .25, hip + h * .25]], w, c); return; } const fx = k * h * .17, kn = Math.max(0, k) * h * .035; limb(g, [[0, hip], [fx * .55 + kn, hip * .5], [fx, -w * .5]], w, c); limb(g, [[fx, -w * .42], [fx + h * .05, -w * .42]], w * .84, c); };
    arm(a[0], '#9aa0b8'); leg(s == null ? -.32 : -s, '#8d93ad'); leg(s == null ? .32 : s, '#b6bbd0');
    const c = o.c || '#5f7cff'; limb(g, [[0, hip - h * .02], [0, sh + h * .035]], w * 1.9, c); D.dot(g, h * .008, -h * .915, h * .072, PALE); arm(a[1], PALE); limb(g, [[0, sh + h * .03], [Math.sin(a[1] * Math.PI / 180) * h * .07, sh + h * .03 + Math.cos(a[1] * Math.PI / 180) * h * .07]], w * .95, c);
    g.restore();
  };

  /* A car from the side. (x, y) is on the road below its middle, l its length. o: face, c, turn (angle of the wheels), brake 0..1, lamp 0..1 */
  D.car = (g, x, y, l, o) => {
    o = o || {}; const c = o.c || '#e5485a', p = (a, b) => [a * l, b * l]; g.save(); g.translate(x, y); g.scale(o.face || 1, 1);
    if (o.lamp) { g.fillStyle = D.fade(g, l * .48, 0, l * 1.25, 0, ['rgba(255,240,190,' + .4 * o.lamp + ')', 'rgba(255,240,190,0)']); g.beginPath(); g.moveTo(...p(.48, -.15)); g.lineTo(...p(1.25, -.26)); g.lineTo(...p(1.25, 0)); g.lineTo(...p(.48, -.11)); g.fill(); }
    g.beginPath(); g.moveTo(...p(-.49, -.09)); g.quadraticCurveTo(...p(-.505, -.18), ...p(-.43, -.195)); g.lineTo(...p(-.31, -.205)); g.quadraticCurveTo(...p(-.21, -.305), ...p(-.12, -.31)); g.lineTo(...p(.05, -.31)); g.quadraticCurveTo(...p(.13, -.305), ...p(.235, -.2)); g.lineTo(...p(.4, -.178)); g.quadraticCurveTo(...p(.495, -.16), ...p(.49, -.085)); g.quadraticCurveTo(...p(.49, -.055), ...p(.45, -.055)); g.lineTo(...p(-.45, -.055)); g.quadraticCurveTo(...p(-.49, -.055), ...p(-.49, -.09)); g.closePath();
    g.fillStyle = D.fade(g, 0, -l * .31, 0, -l * .05, [D.shade(c, .35), c, D.shade(c, -.45)]); g.fill();
    g.fillStyle = 'rgba(16,20,34,.9)'; [[[-.265, -.205], [-.195, -.272], [-.115, -.285], [-.07, -.285], [-.07, -.205]], [[-.045, -.205], [-.045, -.285], [.045, -.285], [.1, -.265], [.185, -.205]]].forEach(q => { g.beginPath(); q.forEach((r, i) => i ? g.lineTo(...p(...r)) : g.moveTo(...p(...r))); g.closePath(); g.fill(); });
    D.line(g, -l * .45, -l * .135, l * .46, -l * .135, 'rgba(255,255,255,.2)', 1);
    if (o.brake) D.glow(g, -l * .485, -l * .155, l * .16, [255, 60, 50], .9 * o.brake); D.box(g, -l * .492, -l * .172, l * .022, l * .034, 1, o.brake ? '#ff5a4a' : '#8c2630'); D.box(g, l * .462, -l * .155, l * .022, l * .028, 1, '#fff2c4');
    [-.29, .3].forEach(k => { const r = l * .082; D.dot(g, k * l, -r, r, '#15161f'); D.ring(g, k * l, -r, r, '#3b3e50', l * .012); D.dot(g, k * l, -r, r * .56, '#aeb3c8'); for (let i = 0; i < 5; i++) { const a = (o.turn || 0) + i * TAU / 5; D.line(g, k * l, -r, k * l + Math.cos(a) * r * .54, -r + Math.sin(a) * r * .54, '#565b72', Math.max(1, l * .013)); } D.dot(g, k * l, -r, r * .15, '#565b72'); });
    g.restore();
  };

  /* A solid block with its top left corner at (x, y). o: c, name, s (size of the name), r (rounded corners) */
  D.block = (g, x, y, w, h, o) => { o = o || {}; const c = o.c || '#7a80a0'; D.box(g, x, y, w, h, o.r == null ? 3 : o.r, D.fade(g, 0, y, 0, y + h, [D.shade(c, .22), c, D.shade(c, -.32)]), D.shade(c, .35), 1.2); if (o.name) D.text(g, o.name, x + w / 2, y + h / 2, { a: 'center', s: o.s || 13, b: 700, c: '#fff', max: w - 6 }); };

  /* A spring between two points. o: n (turns), r (half its width), w, c */
  D.spring = (g, x1, y1, x2, y2, o) => { o = o || {}; const n = o.n || 9, r = o.r || 9, len = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), end = Math.min(10, len * .1); g.save(); g.translate(x1, y1); g.rotate(a); const p = [[0, 0], [end, 0]]; for (let i = 0; i < n * 2; i++) p.push([end + (len - 2 * end) * (i + .5) / (n * 2), i % 2 ? -r : r]); p.push([len - end, 0], [len, 0]); D.path(g, p, o.c || '#c4c9da', o.w || 2.2); g.restore(); };

  /* A round gauge. at = 0..1 of the full scale. o: name, text (the reading), ticks, c */
  D.dial = (g, x, y, r, at, o) => {
    o = o || {}; const A = u => Math.PI * (.8 + 1.4 * u); D.dot(g, x, y, r, '#0d0e17'); D.ring(g, x, y, r, '#9fa4bd', 2); const n = o.ticks || 10; for (let i = 0; i <= n; i++) { const q = A(i / n), k = i % (n / 2) ? 4 : 7; D.line(g, x + Math.cos(q) * (r - 3), y + Math.sin(q) * (r - 3), x + Math.cos(q) * (r - 3 - k), y + Math.sin(q) * (r - 3 - k), '#9fa4bd', 1.3); }
    const q = A(Math.max(0, Math.min(1, at))); D.line(g, x - Math.cos(q) * r * .16, y - Math.sin(q) * r * .16, x + Math.cos(q) * r * .7, y + Math.sin(q) * r * .7, o.c || D.c.beam, 2.4); D.dot(g, x, y, 3, '#dfe2ee'); if (o.name) D.text(g, o.name, x, y + r * .55, { a: 'center', s: Math.max(11, Math.min(13, r * .3)) }); if (o.text) D.text(g, o.text, x, y + r + 14, { a: 'center', s: 13, b: 600, c: '#fff' });
  };

  /* A digital display. (x, y) is its middle. o: w, s, c */
  D.lcd = (g, x, y, text, o) => { o = o || {}; const s = o.s || 16; g.font = '700 ' + s + 'px ' + D.HEAD; const w = o.w || g.measureText(text).width + s * 1.2; D.box(g, x - w / 2, y - s * .82, w, s * 1.64, 4, '#08120f', '#4c5a5c', 1.3); D.text(g, text, x, y + 1, { a: 'center', s, b: 700, f: D.HEAD, c: o.c || '#8ff5c8' }); };

  /* A thermometer that stands on (x, y), h tall. at = 0..1. o: text */
  D.thermo = (g, x, y, h, at, o) => {
    o = o || {}; const b = Math.max(7, h * .075), r = b * .5, u = Math.max(0, Math.min(1, at)), top = y - h, c = D.mixed('#58a6ff', '#ff5a3c', u), y1 = y - 2 * b - (h - 2 * b - r * 2) * u; D.box(g, x - r - 1.5, top, 2 * r + 3, h - b, r + 1.5, '#0e1019', '#aab0c8', 1.4); D.dot(g, x, y - b, b + 1.5, '#0e1019'); D.ring(g, x, y - b, b + 1.5, '#aab0c8', 1.4); g.fillStyle = '#0e1019'; g.fillRect(x - r, y - 2 * b - 4, 2 * r, 8);
    D.dot(g, x, y - b, b - 1.5, c); g.fillStyle = c; g.fillRect(x - r * .55, y1, r * 1.1, y - b - y1); for (let i = 1; i < 6; i++) D.line(g, x + r + 3, top + r + (h - 2 * b - r) * i / 6, x + r + 8, top + r + (h - 2 * b - r) * i / 6, '#7a7f98', 1); if (o.text) D.text(g, o.text, x + r + 11, y1, { s: 13, b: 600, c: '#fff', halo: '#000' });
  };

  /* A flame that stands on (x, y), s tall, at time t. */
  D.flame = (g, x, y, s, t) => { if (s < 1) return; const f = L.calm() ? 1 : 1 + .08 * Math.sin(t * 13) + .05 * Math.sin(t * 21.7), one = (k, c) => { const h = s * k * f, w = s * .3 * k, d = L.calm() ? 0 : Math.sin(t * 9) * w * .18; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - w * 1.5, y - h * .15, x - w * .75, y - h * .55, x + d, y - h); g.bezierCurveTo(x + w * .75, y - h * .55, x + w * 1.5, y - h * .15, x, y); g.fillStyle = c; g.fill(); }; g.globalCompositeOperation = 'lighter'; D.glow(g, x, y - s * .45, s * .85, [255, 130, 50], .4); one(1, 'rgba(255,120,40,.7)'); one(.68, 'rgba(255,190,70,.8)'); one(.38, 'rgba(120,170,255,.9)'); g.globalCompositeOperation = 'source-over'; };

  /* A light bulb, (x, y) its middle, r its radius, on = 0..1 */
  D.bulb = (g, x, y, r, on, o) => { o = o || {}; if (on > .01) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r * (2 + 2.4 * on), [255, 214, 120], .85 * Math.min(1, on)); g.globalCompositeOperation = 'source-over'; } D.dot(g, x, y, r, 'rgba(255,' + Math.round(232 + 10 * on) + ',' + Math.round(170 + 40 * on) + ',' + (.08 + .75 * Math.min(1, on)) + ')'); D.ring(g, x, y, r, '#cfd4e6', 1.4); D.path(g, [[x - r * .3, y + r * .9], [x - r * .32, y + r * .05], [x - r * .12, y - r * .28], [x, y + r * .05], [x + r * .12, y - r * .28], [x + r * .32, y + r * .05], [x + r * .3, y + r * .9]], on > .05 ? '#fff6d8' : '#8b90a8', 1.5); if (o.base !== false) D.box(g, x - r * .42, y + r * .88, r * .84, r * .62, 2, D.fade(g, x - r * .42, 0, x + r * .42, 0, METAL)); };

  /* A battery lying from left (minus) to right (plus), middle at (x, y). o: name, flip (plus on the left) */
  D.battery = (g, x, y, w, h, o) => { o = o || {}; const f = o.flip ? -1 : 1; g.save(); g.translate(x, y); g.scale(f, 1); D.box(g, -w / 2, -h / 2, w * .94, h, 4, D.fade(g, 0, -h / 2, 0, h / 2, ['#4a5070', '#7d84a8', '#2b2f45']), '#a4aac4', 1.2); D.box(g, w * .2, -h / 2, w * .24, h, 3, D.fade(g, 0, -h / 2, 0, h / 2, ['#c9742a', '#ffb45c', '#8a4a14'])); D.box(g, w * .44, -h * .2, w * .06, h * .4, 1.5, '#dfe2ee'); g.restore(); D.text(g, '+', x + f * w * .32, y + 1, { a: 'center', s: 15, b: 700, c: '#fff' }); D.text(g, '\u2212', x - f * w * .39, y + 1, { a: 'center', s: 15, b: 700, c: '#fff' }); if (o.name) D.text(g, o.name, x - f * w * .06, y + 1, { a: 'center', s: 13, b: 600, c: '#fff' }); };

  /* A bar magnet, middle at (x, y), turned by a (radians). The north end points along a. */
  D.magnet = (g, x, y, w, h, a) => { g.save(); g.translate(x, y); g.rotate(a || 0); D.box(g, -w / 2, -h / 2, w / 2 + 1, h, 3, D.fade(g, 0, -h / 2, 0, h / 2, ['#8fb6ff', '#3f74e0', '#234a9c'])); D.box(g, 0, -h / 2, w / 2, h, 3, D.fade(g, 0, -h / 2, 0, h / 2, ['#ff9c92', '#e04a40', '#962a24'])); [['S', -w / 4], ['N', w / 4]].forEach(([s, u]) => { g.save(); g.translate(u, 0); g.rotate(-(a || 0)); D.text(g, s, 0, 1, { a: 'center', s: Math.min(17, h * .66), b: 700, c: '#fff' }); g.restore(); }); g.restore(); };

  /* A compass. a = the direction the north end of the needle points (radians, 0 = right, up = -pi/2) */
  D.compass = (g, x, y, r, a) => { D.dot(g, x, y, r, '#12141f'); D.ring(g, x, y, r, '#b9bed3', Math.max(1.2, r * .1)); const c = Math.cos(a), s = Math.sin(a), l = r * .78, w = r * .2; [[1, '#ff6257'], [-1, '#dfe2ee']].forEach(([k, q]) => { g.beginPath(); g.moveTo(x + c * l * k, y + s * l * k); g.lineTo(x - s * w, y + c * w); g.lineTo(x + s * w, y - c * w); g.closePath(); g.fillStyle = q; g.fill(); }); D.dot(g, x, y, r * .1, '#12141f'); };

  /* A charged ball. q > 0 plus, q < 0 minus, 0 neutral */
  D.charge = (g, x, y, r, q, o) => { o = o || {}; const c = q > 0 ? [255, 96, 84] : q < 0 ? [84, 150, 255] : [150, 155, 178]; if (q && o.glow !== 0) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r * 2.4, c, .45); g.globalCompositeOperation = 'source-over'; } const f = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); f.addColorStop(0, 'rgb(' + c.map(v => Math.round(v + (255 - v) * .55)).join(',') + ')'); f.addColorStop(1, 'rgb(' + c.map(v => Math.round(v * .62)).join(',') + ')'); D.dot(g, x, y, r, f); if (q && r >= 5) { const k = r * .46, t = Math.max(1.4, r * .17); D.line(g, x - k, y, x + k, y, '#fff', t); if (q > 0) D.line(g, x, y - k, x, y + k, '#fff', t); } };

  /* An open glass tank with water. (x, y) top left, level = 0..1 of its height. o: c (color of the liquid), t (time, for small waves), alpha */
  D.tank = (g, x, y, w, h, level, o) => { o = o || {}; const c = o.c || D.c.water, s = y + h * (1 - level); if (level > 0) { g.globalAlpha = o.alpha || .62; g.fillStyle = D.fade(g, 0, s, 0, y + h, [D.shade(c, .12), D.shade(c, -.5)]); g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, s); for (let i = 0; i <= 24; i++) g.lineTo(x + w * i / 24, s + (o.t != null && !L.calm() ? Math.sin(i * .9 + o.t * 2.2) * 1 : 0)); g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.globalAlpha = 1; D.line(g, x, s, x + w, s, D.shade(c, .5), 1.6); } D.path(g, [[x, y - 4], [x, y + h], [x + w, y + h], [x + w, y - 4]], 'rgba(205,216,245,.75)', 2.4); };

  /* night sky: the same stars every time */
  D.stars = (g, w, h, n, key) => { const r = L.rng(L.hash(key || 'stars')); for (let i = 0; i < n; i++) { const a = r(); D.dot(g, r() * w, r() * h, .5 + a * .9, 'rgba(225,232,255,' + (.25 + .6 * a) + ')'); } };
  /* a ball lit from the upper left. kind: 'earth', 'moon', 'mars', 'sun' */
  D.planet = (g, x, y, r, kind) => {
    const C = { earth: ['#9fd0ff', '#2d6cc4', '#0c2350'], moon: ['#f1f2f6', '#a4a7b4', '#3f414d'], mars: ['#ffc39a', '#c4603a', '#4c1d10'], sun: ['#fffbe6', '#ffd564', '#ff9a2e'] }[kind]; if (kind === 'sun') D.glow(g, x, y, r * 3, [255, 200, 90], .7); if (kind === 'earth') D.glow(g, x, y, r * 1.35, [90, 160, 255], .5);
    const f = g.createRadialGradient(x - r * .4, y - r * .45, r * .1, x, y, r); f.addColorStop(0, C[0]); f.addColorStop(.5, C[1]); f.addColorStop(1, C[2]); D.dot(g, x, y, r, f); if (kind === 'sun' || r < 8) return; g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); const q = L.rng(L.hash(kind)); for (let i = 0; i < (kind === 'moon' ? 16 : 9); i++) { const a = q() * TAU, d = Math.sqrt(q()) * r * .9, s = r * (kind === 'moon' ? .04 + q() * .11 : .1 + q() * .2); g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s * (kind === 'moon' ? 1 : .55), q() * 3, 0, TAU); g.fillStyle = kind === 'earth' ? 'rgba(96,170,92,.55)' : 'rgba(40,20,20,.18)'; g.fill(); } g.restore();
  };

  /* Bars for amounts that add up or change into each other. list: [name, value, color]. (x, y, w, h) is the space of the bars, max the full height. */
  D.bars = (g, x, y, w, h, list, max, o) => { o = o || {}; const n = list.length, bw = Math.min(46, w / n * .56); D.line(g, x, y + h, x + w, y + h, D.c.dim, 1.2); list.forEach(([s, v, c, text], i) => { const cx = x + w * (i + .5) / n, bh = h * Math.max(0, Math.min(1, v / max)); if (bh > .5) D.box(g, cx - bw / 2, y + h - bh, bw, bh, 2, D.fade(g, 0, y + h - bh, 0, y + h, [D.shade(c, .25), D.shade(c, -.25)])); D.text(g, s, cx, y + h + 13, { a: 'center', s: 12.5, max: w / n - 4 }); if (text) D.text(g, text, cx, y + h - bh - 10, { a: 'center', s: 12.5, b: 600, c: '#fff', max: w / n - 2, halo: '#000' }); }); };

  /* The round grip on things that can be dragged. dir: 'x', 'y' or 'xy' */
  D.handle = (g, x, y, dir, o) => {
    o = o || {}; const r = o.r || 11, tri = a => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(r * .68, 0); g.lineTo(r * .24, -r * .34); g.lineTo(r * .24, r * .34); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); };
    D.dot(g, x, y, r, o.c || 'rgba(16,20,36,.88)'); D.ring(g, x, y, r, '#fff', 1.6); if (dir !== 'y') { tri(0); tri(Math.PI); } if (dir !== 'x') { tri(Math.PI / 2); tri(-Math.PI / 2); }
  };

  /* A small picture for a question or for the answers of a guess: pic: L.pic(height, draw, label). height is a number or a function of the width. */
  L.pic = (height, draw, label, o) => () => { const d = el('span', { class: 'q-pic' }); L.canvas(d, typeof height === 'function' ? height : () => height, (g, w, h) => { g.fillStyle = (o || {}).bg || '#04060b'; g.fillRect(0, 0, w, h); draw(g, w, h); }, label); return d; };

  /* ---------- sound ----------
     const t = L.tone(); t.on(440, .5) starts or changes it (the first time from a click), t.off() ends it. Volume 0 to 1. Everything goes quiet when the picture leaves the screen. */
  let ctx = null; const live = new Set();
  L.tone = type => {
    let o = null, g = null; const me = {
      on(f, vol) {
        try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return false; }
        if (!o) { o = ctx.createOscillator(); g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(ctx.destination); o.start(); live.add(me); }
        o.frequency.setTargetAtTime(f, ctx.currentTime, .012); g.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * .16, ctx.currentTime, .02); return true;
      },
      off() { if (!o) return; const q = o; g.gain.setTargetAtTime(0, ctx.currentTime, .02); setTimeout(() => { try { q.stop(); } catch (e) { /* already ended */ } }, 150); o = g = null; live.delete(me); }
    }; return me;
  };
  L.hush = () => [...live].forEach(t => t.off());
  document.addEventListener('visibilitychange', () => { if (document.hidden) L.hush(); });

  /* ---------- drawing on white paper, for the report ---------- */
  const PAPER = { ink: '#10111c', soft: '#4c4f63', dim: '#8a8da0', line: '#c9cbd8', grid: '#e4e5ee', beam: '#1f63d6', gold: '#b06a00', rose: '#c02f3a', mint: '#0a7a4c' };
  D.onPaper = f => { const keep = Object.assign({}, D.c); Object.assign(D.c, PAPER); try { f(); } finally { Object.assign(D.c, keep); } };

  /* ---------- a graph of measured points ----------
     o: { xr, yr, xt, yt, xl, yl, fx, fy (see D.axes), yo, lines: [{ m, b, c, dash }] or curves: [{ f, from, to, c, dash }], dots: [[x, y, color]], s, left } */
  D.graph = (g, w, h, o) => {
    const s = o.s || 12.5, box = { x: o.left || 42, y: 30, w: w - (o.left || 42) - 16, h: h - 30 - 42 }, a = D.axes(g, { ...o, ...box, s, yo: o.yo == null ? (o.left || 42) - 8 : o.yo });
    g.save(); g.beginPath(); g.rect(box.x, box.y - 4, box.w + 8, box.h + 5); g.clip();
    (o.lines || []).forEach(q => { const [x0, x1] = o.xr; D.line(g, a.X(x0), a.Y(q.m * x0 + q.b), a.X(x1), a.Y(q.m * x1 + q.b), q.c || D.c.beam, 2, q.dash); });
    (o.curves || []).forEach(q => { const p = [], x0 = q.from == null ? o.xr[0] : q.from, x1 = q.to == null ? o.xr[1] : q.to; for (let i = 0; i <= 120; i++) { const x = x0 + (x1 - x0) * i / 120, y = q.f(x); if (isFinite(y)) p.push([a.X(x), a.Y(y)]); } D.path(g, p, q.c || D.c.beam, 2.2); }); g.restore();
    (o.dots || []).forEach(([x, y, c]) => { D.dot(g, a.X(x), a.Y(y), 5, c || D.c.gold); D.ring(g, a.X(x), a.Y(y), 5, D.c.ink === PAPER.ink ? '#fff' : '#000', 1.2); }); return a;
  };

  /* ---------- a notebook for measurements: a table, and a graph when there is something to see ----------
     o: { cols: [[name with unit, record => text], ...], x, y: record => number, axes: what D.graph takes, fit: 'line' | 'zero' (through the origin) | null,
          same: (a, b) => is it the same measurement again?, max, title, about: (fit, records) => text under the table, empty: text while there is nothing }
     Use: const book = L.notebook(lab, o); return { ..., extra: book.extra, start: book.show }; and book.add({...}) when the student records. Records are in lab.memo.pts. */
  L.fitOf = (o, pts) => { const p = pts.map(r => [o.x(r), o.y(r)]); if (o.fit === 'zero') { const a = p.reduce((s, q) => s + q[0] * q[1], 0), b = p.reduce((s, q) => s + q[0] * q[0], 0); return p.length && b > 0 ? { m: a / b, b: 0 } : null; } return o.fit === 'line' ? L.line(p) : null; };
  L.notebookGraph = (g, w, h, o, pts) => { const f = L.fitOf(o, pts); D.graph(g, w, h, { ...(typeof o.axes === 'function' ? o.axes(pts) : o.axes), lines: f ? [{ ...f, c: D.c.beam }] : [], dots: pts.map(r => [o.x(r), o.y(r), o.color ? o.color(r) : null]) }); };
  L.notebook = (lab, o) => {
    const pts = () => lab.memo.pts = lab.memo.pts || []; let box, tab, view; const me = {
      pts, fit: () => L.fitOf(o, pts()),
      add(r) { const old = o.same && pts().find(q => o.same(q, r)); if (old) Object.assign(old, r); else pts().push(r); while (pts().length > (o.max || 12)) pts().shift(); lab.save(); me.show(); lab.drawTasks(); return !old; },
      extra(side) { const gb = el('div', {}); tab = el('div', {}); box = el('div', { class: 'data' }, o.axes ? gb : null, tab); side.append(box); if (o.axes) view = L.canvas(gb, () => 236, (g, w, h) => L.notebookGraph(g, w, h, o, pts()), L.plain(o.title || 'Graph of the measurements')); me.show(); },
      show() {
        if (!box) return; const q = pts(); box.hidden = !q.length && !o.empty; tab.textContent = '';
        if (q.length) tab.append(el('table', { class: 'lab-table' }, el('caption', { text: o.title || 'Your measurements' }), el('thead', {}, el('tr', {}, o.cols.map(c => el('th', { scope: 'col', html: L.mk(c[0]) })), el('th', { scope: 'col', html: '<span class="sr">Remove</span>' }))), el('tbody', {}, q.map((r, i) => el('tr', {}, o.cols.map(c => el('td', { html: L.mk(c[1](r)) })), el('td', { class: 'x' }, el('button', { type: 'button', 'aria-label': 'Remove measurement ' + (i + 1), html: L.icon.no, onclick: () => { pts().splice(i, 1); lab.save(); me.show(); lab.drawTasks(); } })))))));
        const say = q.length ? o.about && o.about(me.fit(), q) : o.empty; if (say) tab.append(el('p', { class: 'slope', html: L.mk(say) })); if (view) { view.fit(); view.paint(); const f = me.fit(); view.cv.setAttribute('aria-label', L.plain((o.title || 'Graph of the measurements') + ', ' + q.length + ' points.' + (say ? ' ' + say : ''))); }
      }
    }; return me;
  };
  /* The same graph and table for the report. o as above, pts from the saved work. */
  L.notebookReport = (host, o, pts, title) => { if (!pts || !pts.length) return; const top = el('div', { class: 'keep' }, el('h3', { text: title })), box = el('div', { class: 'own' }, top); host.append(box); if (o.axes) L.figure(top, { height: () => 260, label: title + ', graph with ' + pts.length + ' points.', draw: (g, w, h) => D.onPaper(() => L.notebookGraph(g, w, h, o, pts)) }); const say = o.about && o.about(L.fitOf(o, pts), pts); if (say) box.append(el('p', { html: L.mk(say) })); box.append(L.table(title, o.cols.map(c => c[0]), pts.map(r => o.cols.map(c => c[1](r))))); };

  /* ---------- the picture on the front page of a unit ----------
     o: { height(w), label, draw(g, w, h, t) }. It moves only while it can be seen, and stands still for people who asked for less motion. */
  L.scene = (host, o) => {
    let t = o.at == null ? 0 : o.at, raf = 0, last = 0, seen = true; const view = L.canvas(host, o.height, (g, w, h) => o.draw(g, w, h, t), o.label);
    const step = now => { raf = 0; if (!view.cv.isConnected) return; if (last) t += Math.min(.05, (now - last) / 1000); last = now; view.paint(); if (seen && !host.still) raf = requestAnimationFrame(step); };
    const run = () => { last = 0; if (!raf && !L.calm()) raf = requestAnimationFrame(step); }; new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen && !host.still) run(); }).observe(view.cv); host.run = on => { host.still = !on; if (on) run(); }; return view;
  };
})();
