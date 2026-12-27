/* Unit 6: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page.
   Also what its experiments share: numbers of materials, and the drawings of glass, ice, steam, a hot plate and a magnifying glass. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU, PI = Math.PI;

  /* Specific heats in J/(kg °C), latent heats in J/kg, as the book rounds them. */
  const U = L.u6 = { WATER: 4186, ICE: 2090, LF: 334000, LV: 2256000, ZERO: 273.15 };
  /* name, specific heat, density in kg/m^3 (for the size of a block), growth per degree, two colors for drawing */
  U.MAT = { water: ['Water', 4186, 1000], alcohol: ['Alcohol', 2450, 790], al: ['Aluminum', 900, 2700, 25e-6, '#c9cfdd'], fe: ['Iron', 452, 7800, 12e-6, '#8d93a6'], cu: ['Copper', 387, 8800, 17e-6, '#d98a55'], pb: ['Lead', 128, 11300, 29e-6, '#6f7488'], brass: ['Brass', 380, 8440, 19e-6, '#d8b355'] };

  U.OUT = 'The size is right, and the minus sign says that heat leaves. The question asks only how much.';
  /* named mistakes that are far enough from the right answer and from each other */
  U.traps = (ans, gap, list) => list.reduce((l, q) => l.concat(Math.abs(ans - q[0]) > Math.max(gap, .025 * Math.abs(q[0])) && l.every(x => Math.abs(x[0] - q[0]) > .015 * Math.abs(x[0])) ? [q] : []), []);

  /* ---------- colors ---------- cold is blue, hot is orange. The number is always written next to it. */
  const RAMP = [[-30, 190, 232, 255], [0, 118, 200, 255], [20, 62, 146, 238], [45, 146, 108, 232], [65, 236, 96, 150], [85, 255, 104, 78], [110, 255, 84, 46]];
  U.rgb = T => { let i = 1; while (i < RAMP.length - 1 && T > RAMP[i][0]) i++; const a = RAMP[i - 1], b = RAMP[i], u = Math.max(0, Math.min(1, (T - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * u)); };
  U.col = (T, a) => 'rgba(' + U.rgb(T).join(',') + ',' + (a == null ? 1 : a) + ')';
  /* two hex colors mixed, u = 0..1, and the color of a temperature, both as hex (D.shade needs hex) */
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''), un = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  U.mix = (a, b, u) => { const x = un(a), y = un(b); u = Math.max(0, Math.min(1, u)); return hex(x.map((v, i) => v + (y[i] - v) * u)); }; U.hex = T => hex(U.rgb(T));
  const tint = (c, m, a) => 'rgba(' + c.map(v => Math.round(Math.max(0, Math.min(255, v + m)))).join(',') + ',' + a + ')', part = x => x - Math.floor(x), any = i => part(Math.sin(i * 12.99) * 43758.55);

  /* a polygon with round corners */
  U.poly = (g, p, r) => { g.beginPath(); p.forEach((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], m = [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; if (!i) g.moveTo((a[0] + q[0]) / 2, (a[1] + q[1]) / 2); g.arcTo(q[0], q[1], m[0], m[1], r); g.lineTo(m[0], m[1]); }); g.closePath(); };

  /* An ice cube. (x, y) is its middle, s its size, a how far it is turned, soft = 0..1 how round the melting has made it */
  U.cube = (g, x, y, s, a, soft) => {
    if (s < 3) return; const k = s * .4, d = s * .24, o = d * .5, r = s * (.05 + .22 * (soft || 0)), A = [-k - o, -k + o], B = [k - o, -k + o], C = [k - o, k + o * .8], E = [-k - o, k + o * .8], up = q => [q[0] + d, q[1] - d * .8]; g.save(); g.translate(x, y); g.rotate(a || 0);
    U.poly(g, [E, A, up(A), up(B), up(C), C], r); g.fillStyle = D.fade(g, 0, -k, 0, k, ['rgba(196,230,250,.62)', 'rgba(96,160,214,.5)']); g.fill(); g.save(); g.clip();
    U.poly(g, [A, B, up(B), up(A)], r * .4); g.fillStyle = 'rgba(244,252,255,.72)'; g.fill(); U.poly(g, [B, C, up(C), up(B)], r * .4); g.fillStyle = 'rgba(70,128,186,.42)'; g.fill(); D.glow(g, -o, o, s * .5, [255, 255, 255], .5); g.restore();
    U.poly(g, [E, A, up(A), up(B), up(C), C], r); g.strokeStyle = 'rgba(236,248,255,.8)'; g.lineWidth = 1.1; g.stroke(); D.path(g, [[A[0] + r * .5, A[1]], [B[0], B[1]], [C[0], C[1] - r * .5]], 'rgba(255,255,255,.5)', 1); D.line(g, B[0], B[1], up(B)[0] - r * .3, up(B)[1] + r * .3, 'rgba(255,255,255,.5)', 1); D.line(g, -k * .7, -k * .1, -k * .7, k * .5, 'rgba(255,255,255,.6)', Math.max(1, s * .05)); g.restore();
  };

  /* The room behind an experiment: a soft light in the color of the temperature T around (x, y), and the table */
  U.room = (g, w, h, base, x, y, T) => { g.fillStyle = D.fade(g, 0, 0, 0, base, ['#080a14', '#121729']); g.fillRect(0, 0, w, base); const q = g.createRadialGradient(x, y, 8, x, y, Math.max(w * .5, 260)), c = T == null ? [120, 140, 200] : U.rgb(T); [[0, .34], [.4, .12], [1, 0]].forEach(([u, a]) => q.addColorStop(u, 'rgba(' + c.join(',') + ',' + a + ')')); g.fillStyle = q; g.fillRect(0, 0, w, base); g.fillStyle = D.fade(g, 0, base, 0, h, ['#343b57', '#0c0e19']); g.fillRect(0, base, w, h - base); D.line(g, 0, base, w, base, '#7d86a8', 1.3); };
  /* Steam that rises h high over (x, y). k = 0..1 how much */
  U.steam = (g, x, y, w, h, t, k) => { if (k < .02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = 0; i < 6; i++) { const f = i * 2.4, b = (i / 5 - .5) * w * .8, H = h * (.72 + .28 * Math.sin(f * 3 + 1)), p = []; for (let j = 0; j <= 14; j++) { const u = j / 14; p.push([x + b * (1 + .3 * u) + Math.sin(u * 5.2 - t * 1.5 + f) * w * .085 * (.25 + u), y - u * H]); } const s = g.createLinearGradient(0, y, 0, y - H); s.addColorStop(0, 'rgba(205,218,242,0)'); s.addColorStop(.22, 'rgba(205,218,242,' + .06 * k + ')'); s.addColorStop(1, 'rgba(205,218,242,0)'); g.strokeStyle = s; [.34, .22, .13, .06].forEach(q => { g.lineWidth = Math.max(2, w * q); g.beginPath(); p.forEach((c, j) => j ? g.lineTo(...c) : g.moveTo(...c)); g.stroke(); }); } g.restore(); };
  /* Bubbles in a liquid. (x, y) is the middle of the bottom */
  U.bubbles = (g, x, y, w, h, t, k) => { const n = Math.round(30 * k); for (let i = 1; i <= n; i++) { const u = part(t * (.55 + .5 * any(i)) + any(i + 50)), r = 1 + 3.4 * u * (.4 + .6 * any(i + 90)), px = x + (any(i + 130) - .5) * w + Math.sin(u * 9 + i) * 2, py = y - u * h; D.dot(g, px, py, r, 'rgba(225,240,255,.16)'); D.ring(g, px, py, r, 'rgba(235,246,255,.6)', 1); D.dot(g, px - r * .3, py - r * .35, r * .26, 'rgba(255,255,255,.8)'); } };

  /* A round glass vessel, seen a little from above. (x, y) is the middle of its bottom. o: level (0..1), c = [r, g, b] of what is in it, a (how strong that color is), inside(surface, half width) draws what hangs or floats in it, narrow (how much smaller the bottom is) */
  U.vessel = (g, x, y, w, h, o) => {
    const R = w / 2, B = R * (1 - (o.narrow || 0)), q = o.flat || .13, top = y - h, lv = o.level || 0, s = y - h * lv, S = B + (R - B) * lv, c = o.c || [70, 156, 222], k = o.a || .62, rim = (Y, r, a, b) => { g.beginPath(); g.ellipse(x, Y, r, r * q, 0, a, b); };
    const body = () => { g.beginPath(); g.moveTo(x - S, s); g.lineTo(x - B, y); g.ellipse(x, y, B, B * q, 0, PI, 0, true); g.lineTo(x + S, s); g.ellipse(x, s, S, S * q, 0, 0, PI, true); g.closePath(); };
    rim(top, R, PI, TAU); g.strokeStyle = 'rgba(205,220,250,.42)'; g.lineWidth = 1.4; g.stroke();
    if (lv > 0) { body(); g.fillStyle = D.fade(g, x - S, 0, x + S, 0, [tint(c, -70, k), tint(c, 0, k * .8), tint(c, 26, k * .72), tint(c, -10, k * .8), tint(c, -90, k)]); g.fill(); g.fillStyle = D.fade(g, 0, s, 0, y + B * q, [tint(c, 60, k * .25), tint(c, -80, k * .5)]); g.fill(); rim(s, S, 0, TAU); g.fillStyle = tint(c, 60, k * .6); g.fill(); g.strokeStyle = tint(c, 110, .7); g.lineWidth = 1; g.stroke(); }
    if (o.inside) { g.save(); o.inside(s, S); g.restore(); }
    if (lv > 0) { body(); g.fillStyle = tint(c, 0, k * .26); g.fill(); rim(s, S, 0, PI); g.strokeStyle = tint(c, 130, .9); g.lineWidth = 1.5; g.stroke(); }
    rim(y, B, 0, TAU); g.fillStyle = 'rgba(214,228,252,.1)'; g.fill(); g.beginPath(); g.moveTo(x - R, top); g.lineTo(x - B, y); g.ellipse(x, y, B, B * q, 0, PI, 0, true); g.lineTo(x + R, top); g.strokeStyle = 'rgba(210,224,250,.66)'; g.lineWidth = 1.8; g.stroke();
    U.poly(g, [[x - R * .84, top + h * .12], [x - R * .74, top + h * .12], [x - B * .74, y - h * .1], [x - B * .84, y - h * .1]], 2); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); D.line(g, x + R * .8, top + h * .14, x + B * .8, y - h * .3, 'rgba(255,255,255,.13)', 2); rim(top, R, 0, TAU); g.strokeStyle = 'rgba(228,238,255,.85)'; g.lineWidth = 1.5; g.stroke();
  };

  /* The handle of a cup whose vessel stands at (x, y), w wide and h high */
  U.handle = (g, x, y, w, h, narrow) => { const a = w / 2 * (1 - .22 * (narrow || 0)), b = w / 2 * (1 - .8 * (narrow || 0)), o = h * .52, p = () => { g.beginPath(); g.moveTo(x + a, y - h * .78); g.bezierCurveTo(x + a + o, y - h * .92, x + b + o, y - h * .16, x + b, y - h * .2); g.stroke(); }; g.lineWidth = 6; g.strokeStyle = 'rgba(206,220,248,.5)'; p(); g.lineWidth = 3; g.strokeStyle = 'rgba(30,36,60,.75)'; p(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.5)'; p(); };

  /* An electric hot plate. (x, y) is the middle of its top, on = 0..1 */
  U.stove = (g, x, y, w, on, h) => { h = h || 16; if (on > .01) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y + 4, w * .62, [255, 92, 30], .5 * on); g.globalCompositeOperation = 'source-over'; } D.box(g, x - w / 2, y + 5, w, h, 4, D.fade(g, 0, y + 5, 0, y + 5 + h, ['#666d8a', '#3a3f58', '#1c1f30']), '#777e9c', 1); g.beginPath(); g.ellipse(x, y + 4, w * .43, w * .043, 0, 0, TAU); g.fillStyle = D.mixed('#23252f', '#ff6a2c', on); g.fill(); g.strokeStyle = D.mixed('#8087a3', '#ffb37a', on); g.lineWidth = 1.4; g.stroke(); D.dot(g, x + w * .4, y + 5 + h * .55, 2.6, on > .01 ? '#ff6448' : '#4b5068'); };

  /* A magnifying glass: draw() paints what is seen inside the circle. (tx, ty): the spot it looks at */
  U.lens = (g, x, y, r, draw, tx, ty) => {
    if (tx != null) { const a = Math.atan2(ty - y, tx - x), n = Math.hypot(tx - x, ty - y), q = Math.acos(Math.min(1, r / n)); g.fillStyle = D.fade(g, x, 0, tx, 0, ['rgba(190,210,255,.13)', 'rgba(190,210,255,.03)']); g.beginPath(); g.moveTo(tx, ty); g.lineTo(x + r * Math.cos(a + q), y + r * Math.sin(a + q)); g.lineTo(x + r * Math.cos(a - q), y + r * Math.sin(a - q)); g.closePath(); g.fill(); }
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#05060c'; g.fillRect(x - r, y - r, 2 * r, 2 * r); draw(); const s = g.createRadialGradient(x, y, r * .62, x, y, r); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,10,.5)'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
    D.ring(g, x, y, r + 1.5, '#aeb5cb', 3.4); D.ring(g, x, y, r + 4, '#3a3f56', 1.8); g.beginPath(); g.arc(x, y, r - 5, 3.5, 4.5); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt';
  };

  /* A block of metal. (x, y) is the middle of the lower edge of its front, s its side, T its temperature */
  U.block = (g, x, y, s, c, T, name) => {
    const d = s * .3, a = x - s / 2 - d * .4, t = y - s, e = d * .62, k = Math.max(0, Math.min(1, ((T || 0) - 25) / 130)), hot = r => { if (!k) return; g.globalCompositeOperation = 'lighter'; D.glow(g, a + s * .55, y - s / 2, s * r, [255, 96, 30], (r > 1 ? .5 : .16) * k); g.globalCompositeOperation = 'source-over'; }; hot(1.35); g.lineWidth = .9; g.strokeStyle = 'rgba(12,14,24,.7)'; [[[a, t], [a + d, t - e], [a + s + d, t - e], [a + s, t], D.fade(g, a, t, a + s, t - e, [D.shade(c, .7), D.shade(c, .35)])], [[a + s, t], [a + s + d, t - e], [a + s + d, y - e], [a + s, y], D.fade(g, 0, t - e, 0, y, [D.shade(c, -.25), D.shade(c, -.6)])], [[a, t], [a + s, t], [a + s, y], [a, y], D.fade(g, a, t, a + s, y, [D.shade(c, .45), c, D.shade(c, -.3)])]].forEach(f => { g.beginPath(); f.slice(0, 4).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = f[4]; g.fill(); g.stroke(); });
    D.line(g, a + 1, t + .8, a + s - 1, t + .8, 'rgba(255,255,255,.55)', 1.1); D.line(g, a + .8, t + 1, a + .8, y - 1, 'rgba(255,255,255,.3)', 1); hot(.9); if (name) D.text(g, name, a + s / 2, y - s / 2, { a: 'center', s: Math.max(13, Math.min(30, s * .5)), b: 700, f: D.HEAD, c: '#fff', halo: 'rgba(10,13,26,.6)' });
  };
  /* A tall thermometer. x is the middle of its tube, y0 and y1 the lower and upper end of its scale.
     o: min, max, step (numbers), small (short lines), right (numbers on the right), marks: [[temperature, text, color]] on the other side, s */
  U.tall = (g, x, y0, y1, T, o) => {
    const Y = v => y0 - (y0 - y1) * (v - o.min) / (o.max - o.min), k = o.right ? 1 : -1, y = Y(Math.max(o.min, Math.min(o.max, T))), s = o.s || 13; D.box(g, x - 8, y1 - 13, 16, y0 - y1 + 28, 8, D.fade(g, x - 8, 0, x + 8, 0, ['rgba(150,165,195,.3)', 'rgba(235,242,255,.34)', 'rgba(130,145,175,.26)']), 'rgba(222,232,255,.7)', 1.2); D.box(g, x - 3.2, y1 - 8, 6.4, y0 - y1 + 18, 3, 'rgba(8,11,22,.7)'); g.fillStyle = D.fade(g, x - 3, 0, x + 3, 0, ['#b3150f', '#ff5243', '#a8120d']); g.fillRect(x - 3.2, y, 6.4, y0 - y + 14); const f = g.createRadialGradient(x - 4, y0 + 17, 1, x, y0 + 22, 12); f.addColorStop(0, '#ff9a8c'); f.addColorStop(.35, '#ec2d22'); f.addColorStop(1, '#8a0f0c'); D.dot(g, x, y0 + 22, 12, f); D.ring(g, x, y0 + 22, 13.5, 'rgba(222,232,255,.7)', 1.2);
    for (let v = o.min; v <= o.max + .001; v += o.small || o.step) { const big = Math.abs(v / o.step - Math.round(v / o.step)) < .01; D.line(g, x + k * 9, Y(v), x + k * (big ? 17 : 13), Y(v), '#c6cce0', big ? 1.4 : .9); if (big) D.text(g, L.fix(v, 0), x + k * 21, Y(v), { a: k > 0 ? 'left' : 'right', s, b: 600, c: '#dfe3f2' }); }
    (o.marks || []).forEach(([v, n, c]) => { const q = Y(v); g.beginPath(); g.moveTo(x - k * 9, q); g.lineTo(x - k * 17, q - 4.5); g.lineTo(x - k * 17, q + 4.5); g.closePath(); g.fillStyle = c; g.fill(); D.text(g, n, x - k * 21, q, { a: k > 0 ? 'right' : 'left', s, b: 600, c, halo: '#0a0d1a' }); }); return Y;
  };
  /* A point on a cable, u = 0..1 along the curve through the four points p */
  U.along = (p, u) => { const v = 1 - u, k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map(i => p.reduce((s, q, j) => s + q[i] * k[j], 0)); };
  /* An insulated cup, cut open. (x, y) is the middle of its bottom on the table, w and h the room inside. o: inside(left, right, floor, top) draws what is in it, lid */
  U.foam = (g, x, y, w, h, o) => {
    o = o || {}; const d = Math.max(12, w * .11), f = y - d - 1, t = f - h, a = w / 2, n = a * .93, room = up => { g.beginPath(); g.moveTo(x - a, t - up); g.lineTo(x + a, t - up); g.lineTo(x + a, t); g.lineTo(x + n + 4, f - 8); g.quadraticCurveTo(x + n, f, x + n - 9, f); g.lineTo(x - n + 9, f); g.quadraticCurveTo(x - n, f, x - n - 4 + 4, f - 8); g.lineTo(x - a, t); g.closePath(); };
    g.save(); g.beginPath(); g.moveTo(x - a - d, t); g.lineTo(x + a + d, t); g.lineTo(x + n + d + 1, y - 8); g.quadraticCurveTo(x + n + d, y - 1, x + n + d - 8, y - 1); g.lineTo(x - n - d + 8, y - 1); g.quadraticCurveTo(x - n - d, y - 1, x - n - d - 1, y - 8); g.closePath(); g.fillStyle = D.fade(g, x - a - d, 0, x + a + d, 0, ['#8f98b4', '#e4e9f7', '#f6f8ff', '#d5dcee', '#f1f4fd', '#c3cbe0', '#7f88a5']); g.fill(); g.clip(); const r = L.rng(21); for (let i = 0; i < 260; i++) { const px = x - a - d + r() * (w + 2 * d), py = t + r() * (y - t), k = r(); D.ring(g, px, py, 1.4 + 2 * k, 'rgba(96,108,140,.16)', .8); } g.fillStyle = D.fade(g, 0, y - 40, 0, y, ['rgba(20,26,48,0)', 'rgba(20,26,48,.45)']); g.fillRect(x - a - d, y - 40, w + 2 * d, 40); g.restore();
    room(0); g.fillStyle = D.fade(g, 0, t, 0, f, ['#1a2038', '#0c1020']); g.fill(); if (o.inside) { g.save(); room(300); g.clip(); o.inside(x - a, x + a, f, t); g.restore(); } g.save(); room(0); g.clip(); [[x - a, 1], [x + a, -1]].forEach(([q, k]) => { g.fillStyle = D.fade(g, q, 0, q + k * 16, 0, ['rgba(0,0,10,.5)', 'rgba(0,0,10,0)']); g.fillRect(Math.min(q, q + k * 16), t, 16, h); }); g.restore(); room(0); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.stroke();
    if (o.lid) { const e = a + d + 4; D.box(g, x - e, t - 12, 2 * e, 13, 5, D.fade(g, 0, t - 12, 0, t + 1, ['#ffffff', '#d5dcee', '#8f98b4']), 'rgba(16,20,36,.6)', 1); D.box(g, x - a + 3, t + 1, w - 6, 6, 2, D.fade(g, 0, t, 0, t + 7, ['#7f88a5', '#c3cbe0'])); }
  };
  /* Water molecules in a circle around (x, y). ice: how much of it is still ice (0..1, melting from the left), gas: how much is steam (0..1, from above), T: temperature, t: a clock that runs faster when it is hot */
  U.h2o = (g, x, y, r, o) => {
    const q = r / 62, k = Math.max(0, Math.min(1, (o.T + 20) / 120)), c = U.hex(o.T), t = o.t || 0, xb = x + (r + 16) * (1 - 2 * o.ice), yb = y + (r + 16) * (2 * o.gas - 1), edge = py => xb + 5 * q * Math.sin(py / (9 * q)), P = [];
    const mol = (px, py, a, al) => { g.globalAlpha = al; [.91, -.91].forEach(s => D.dot(g, px + Math.cos(a + s) * 5.4 * q, py + Math.sin(a + s) * 5.4 * q, 3.4 * q, '#eef4ff')); D.dot(g, px, py, 5.7 * q, c); D.dot(g, px - 1.7 * q, py - 1.9 * q, 1.9 * q, 'rgba(255,255,255,.6)'); g.globalAlpha = 1; }, inside = (px, py) => Math.hypot(px - x, py - y) < r + 7 * q;
    if (o.ice > 0) { /* a honeycomb: every molecule holds on to its neighbors, and there is empty room in between */
      const a = 19.5 * q; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) for (let b = 0; b < 2; b++) { const n = i * 5 + j * 11 + b * 3, px = x + (i + (j & 1) / 2) * 1.732 * a, py = y + (j * 1.5 + b - .5) * a, d = px - edge(py); if (d < 0 || !inside(px, py)) continue; const m = (.5 + 1.7 * k + (d < 16 * q ? 1.6 : 0)) * q; P.push([px + m * Math.sin(t * 9 + n), py + m * Math.cos(t * 8 + n * 1.7), (b ? .52 : -.52) + .1 * Math.sin(t * 7 + n)]); }
      P.forEach((u, i) => { for (let j = 0; j < i; j++) if (Math.hypot(u[0] - P[j][0], u[1] - P[j][1]) < a * 1.25) D.line(g, u[0], u[1], P[j][0], P[j][1], 'rgba(200,228,255,.42)', 1.6 * q); }); P.forEach(u => mol(u[0], u[1], u[2], 1));
    }
    if (o.ice < 1 && o.gas < 1) for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const n = i * 7 + j * 3, bx = x + (i + (j & 1) / 2) * 16.6 * q, by = y + j * 14.4 * q, px = bx + (7 * Math.sin(t * 1.1 + by * .05 / q) + 2.4 * Math.sin(t * 3.1 + n)) * q, py = by + (4 * Math.sin(t * .9 + bx * .045 / q) + 2.2 * Math.cos(t * 2.7 + n * 1.9)) * q; if (px < edge(py) - 5 * q && py > yb + 4 * q + 3 * q * Math.sin(px / (8 * q) + t) && inside(px, py)) mol(px, py, n * 1.3 + t * (1 + .5 * Math.sin(n)), 1); }
    if (o.gas > 0) { const top = y - r - 10, H = yb - top, N = 2 + Math.round(6 * o.gas); for (let i = 0; i < N; i++) { const f = part(any(i + 7) * .3 + i * .618), py = yb - (t * 34 * q * (.8 + .5 * any(i + 3)) + part(any(i + 21) * .4 + i / N) * H) % H, px = x + (f - .5) * 1.7 * r + 7 * q * Math.sin(t * .8 + i * 2); if (inside(px, py)) mol(px, py, t * 1.6 + i * 2, .95); } }
  };

  /* A small picture for the answers of a guess. Like L.pic, but it also works in the narrow cards on a phone (under 120 px). */
  U.pic = (height, draw, label) => () => { const d = L.el('span', { class: 'q-pic' }), cv = L.el('canvas', { role: 'img', 'aria-label': label }), g = cv.getContext('2d'); let W = 0; d.append(cv); const fit = () => { const w = Math.round(d.clientWidth); if (w < 40 || w === W) return; W = w; const k = Math.min(2.5, window.devicePixelRatio || 1); cv.width = Math.round(w * k); cv.height = Math.round(height * k); cv.style.height = height + 'px'; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#04060b'; g.fillRect(0, 0, w, height); draw(g, w, height); }; new ResizeObserver(() => requestAnimationFrame(fit)).observe(d); fit(); return d; };

  /* ---------- the front page: ice in a glass pot over a campfire. The curve in the sky is its temperature ----------
     Everything is to scale: the steady fire needs 41.8 kJ to warm a kilogram of ice from -20 to 0, 334 to melt it, 418.6 to warm the water. Of the 2,256 for the steam you see the first 300. */
  const PART = [41.8, 375.8, 794.4, 1094.4], RUN = 13, warmth = q => q < PART[0] ? { T: -20 + q / 2.09, ice: 1, gas: 0 } : q < PART[1] ? { T: 0, ice: 1 - (q - PART[0]) / 334, gas: 0 } : q < PART[2] ? { T: (q - PART[1]) / 4.186, ice: 0, gas: 0 } : { T: 100, ice: 0, gas: (q - PART[2]) / 2256 };
  const peak = (g, x, y, r, h, k) => { const z = [[.07, .24], [-.05, .5], [.1, .74], [.02, 1]].map(([a, b]) => [x + a * r, y - h + b * h]), face = (list, c) => { g.beginPath(); list.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); }; face([[x - r, y], [x - r * .52, y - h * .56], [x - r * .36, y - h * .6], [x, y - h], ...z], D.fade(g, 0, y - h, 0, y, k ? ['#7f97cd', '#3c5089', '#1f2b50'] : ['#53689c', '#2c3c69', '#1a2443'])); face([[x, y - h], [x + r * .3, y - h * .66], [x + r * .46, y - h * .6], [x + r, y], ...z.slice().reverse()], D.fade(g, 0, y - h, 0, y, k ? ['#41548b', '#263461', '#18213f'] : ['#33446f', '#212d52', '#151d38'])); };
  const fir = (g, x, y, h) => { D.box(g, x - h * .02, y - h * .12, h * .04, h * .13, 0, '#0b1120'); for (let i = 3; i >= 0; i--) { const a = y - h * (1 - .2 * i), b = a + h * .3, r = h * (.105 + .058 * i), zig = k => { for (let j = 0; j <= 4; j++) g.lineTo(x + k * r * (1 - j / 2), b - h * (j % 2 ? .035 : 0) + h * .02 * (1 - Math.abs(1 - j / 2))); }; g.beginPath(); g.moveTo(x, a); zig(-1); g.closePath(); g.fillStyle = D.fade(g, x - r, 0, x + r, 0, ['#24395c', '#152440', '#0b1427']); g.fill(); g.beginPath(); g.moveTo(x, a); g.lineTo(x - r, b); g.lineTo(x - r * .52, b - h * .07); g.lineTo(x - r * .2, b - h * .045); g.lineTo(x + r * .12, a + h * .11); g.closePath(); g.fillStyle = D.fade(g, 0, a, 0, b, ['rgba(214,228,255,.85)', 'rgba(150,176,226,.6)']); g.fill(); } };
  const fire = (g, x, y, w, h, t) => {
    const tongue = (px, W, H, lean, c) => { g.beginPath(); g.moveTo(px - W, y); g.bezierCurveTo(px - W * 1.15, y - H * .34, px - W * .15 + lean * .2, y - H * .46, px + lean, y - H); g.bezierCurveTo(px + W * .28 + lean * .3, y - H * .56, px + W * 1.15, y - H * .32, px + W, y); g.closePath(); g.fillStyle = c; g.fill(); }; g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y - h * .35, w * (.95 + .04 * Math.sin(t * 9) + .03 * Math.sin(t * 14.3)), [255, 120, 36], .55);
    [[7, 1, .1, .72, ['rgba(255,70,16,.05)', 'rgba(255,84,20,.42)', 'rgba(255,96,24,.5)']], [6, .72, .1, .6, ['rgba(255,130,30,.1)', 'rgba(255,146,40,.42)', 'rgba(255,150,44,.34)']], [4, .46, .1, .4, ['rgba(255,220,120,.2)', 'rgba(255,226,140,.6)', 'rgba(255,236,180,.42)']]].forEach(([n, k, W, wide, c], layer) => { for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, v = i * 1.9 + layer * 2.3, H = h * k * (1.06 - 1.5 * u * u) * (.92 + .16 * any(i + layer * 9) + .12 * Math.sin(t * (6.2 + .7 * i) + v) + .07 * Math.sin(t * 13 + v)); tongue(x + u * w * wide, w * W * (.8 + .4 * any(i + layer * 7)), H, w * .045 * Math.sin(t * (3.6 + .5 * i) + v), D.fade(g, 0, y - H, 0, y, c)); } });
    for (let i = 0; i < 16; i++) { const u = part(t * (.13 + .13 * any(i + 5)) + any(i)); D.dot(g, x + (any(i + 9) < .5 ? -1 : 1) * w * (.18 + .5 * any(i + 30) + .16 * u) + w * .05 * Math.sin(u * 8 + i), y - h * .3 - u * h * 3.4, 1.7 - .8 * u, 'rgba(255,' + Math.round(190 - 90 * u) + ',90,' + .9 * (1 - u) + ')'); } g.restore();
  };
  const camp = U.camp = (g, w, h, t, o) => {
    const { sm, still } = o, H0 = h * .8, px = w * (o.px || (sm ? .245 : .24)), pw = o.pw || (sm ? 92 : Math.min(158, w * .25)), ph = pw * .72, py = H0 - pw * .3, loop = RUN + 4.4, s = still == null ? t % loop - 1.3 : still, q = Math.max(0, Math.min(1, s / RUN)) * PART[3], z = warmth(q), gone = Math.max(0, Math.min(1, (s - RUN - 1.9) / .7)), T = z.T;
    g.fillStyle = D.fade(g, 0, 0, 0, H0, ['#05070f', '#0b1430', '#1d2f60', '#40528c']); g.fillRect(0, 0, w, H0 + 2); D.stars(g, w, h * .6, Math.round(w / 9), 'camp');
    const R = w * (sm ? .3 : .24), B = H0 + h * .03; peak(g, w * .06, B, R * .95, h * .36); peak(g, w * .5, B, R * 1.05, h * .27); peak(g, w * .86, B, R * 1.1, h * .24); peak(g, w * .3, B, R * .9, h * .27, 1); peak(g, w * .7, B, R * .8, h * .17, 1); peak(g, w * 1.02, B, R * .7, h * .15, 1);
    /* snow, with the light of the fire on it */
    g.beginPath(); g.moveTo(0, H0 + h * .015); g.bezierCurveTo(w * .2, H0 - h * .03, w * .4, H0 + h * .03, w * .62, H0 + h * .004); g.bezierCurveTo(w * .8, H0 - h * .02, w * .9, H0 + h * .01, w, H0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fillStyle = D.fade(g, 0, H0 - h * .02, 0, h, ['#8ea6d8', '#4c62a0', '#1c2748']); g.fill();
    g.save(); g.clip(); g.globalCompositeOperation = 'lighter'; g.translate(px, H0 + h * .07); g.scale(1, .3); const f = 1 + .05 * Math.sin(t * 9) + .04 * Math.sin(t * 14.3); D.glow(g, 0, 0, pw * 2 * f, [255, 116, 40], .75); g.restore();
    (o.cover ? [[.06, .5], [.17, .3], [.94, .42], [.84, .26]] : sm ? [[.015, .34], [.97, .16], [.925, .11]] : [[.095, .27], [.035, .42], [.445, .13], [.9, .17], [.955, .15], [.85, .1]]).forEach(([a, b], i) => fir(g, w * a, H0 + h * (.03 + .012 * (i % 2)), h * b));
    /* the curve in the sky */
    const x0 = w * (sm ? .5 : .47), x1 = w * (sm ? .955 : .93), Y = v => h * (sm ? .62 : .615) - v / 100 * h * (sm ? .43 : .44), X = e => x0 + (x1 - x0) * e / PART[3], grad = D.fade(g, 0, Y(-20), 0, Y(100), [U.hex(-20), U.hex(0), U.hex(25), U.hex(50), U.hex(75), U.hex(100)]), size = sm ? 13 : 15;
    if (!o.cover) [0, 100].forEach(v => { g.setLineDash([3, 6]); D.line(g, x0 - (sm ? 4 : 10), Y(v), x1 + (sm ? 4 : 10), Y(v), 'rgba(214,226,255,.36)', 1.2); g.setLineDash([]); });
    if (s > 0 && !o.cover) {
      g.save(); g.globalAlpha = 1 - gone; g.lineJoin = g.lineCap = 'round'; const line = () => { g.beginPath(); g.moveTo(X(0), Y(-20)); [[PART[0], 0], [PART[1], 0], [PART[2], 100], [PART[3], 100]].every(([e, v]) => { if (e < q) { g.lineTo(X(e), Y(v)); return true; } g.lineTo(X(q), Y(T)); return false; }); g.stroke(); }; g.strokeStyle = grad; g.globalCompositeOperation = 'lighter'; [[18, .07], [11, .13], [6.5, .22]].forEach(([l, a]) => { g.lineWidth = l; g.globalAlpha = a * (1 - gone); line(); }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1 - gone; g.lineWidth = 3.6; line(); D.glow(g, X(q), Y(T), 20, U.rgb(T), .9); D.dot(g, X(q), Y(T), 5.5, '#fff');
      [['melting', PART[0], PART[1], 0, 17], ['boiling', PART[2], PART[3], 100, -17]].forEach(([n, a, b, v, dy]) => { const u = Math.max(0, Math.min(1, (q - a) / 70)); if (u) { g.globalAlpha = u * (1 - gone); D.text(g, n, (X(a) + X(b)) / 2, Y(v) + dy, { a: 'center', s: size, b: 600, c: v ? '#ffd0bd' : '#cfeaff', halo: 'rgba(8,12,28,.7)' }); } }); g.restore();
    }
    if (!o.cover) { D.text(g, '100 \u00b0C', x0 - (sm ? 4 : 10), Y(100) - (sm ? 12 : 14), { s: size, b: 600, c: '#ffd0bd', halo: 'rgba(8,12,28,.7)' }); D.text(g, '0 \u00b0C', x1 + (sm ? 4 : 10), Y(0) - (sm ? 11 : 13), { a: 'right', s: size, b: 600, c: '#cfeaff', halo: 'rgba(8,12,28,.7)' }); }
    /* three poles, the fire, and the pot on its chain */
    const ax = px, ay = h * (o.top || .1), pole = (a, b, c, d, k) => { D.line(g, a, b, c, d, '#17110f', 7 * k); D.line(g, a, b, c, d, '#6b4a34', 5 * k); D.line(g, a + 1, b, c + 1, d, 'rgba(255,170,100,.4)', 1.4 * k); }, k = pw / 140; g.lineCap = 'round'; pole(px + pw * .2, H0 + h * .005, ax + 3 * k, ay - 8 * k, .8 * k);
    [[-.5, .06], [-.3, .1], [-.08, .115], [.16, .112], [.36, .09], [.52, .05]].forEach(([a, b]) => { g.beginPath(); g.ellipse(px + a * pw, H0 + h * .01 + b * pw, pw * .1, pw * .062, 0, 0, TAU); g.fillStyle = D.fade(g, 0, H0 + b * pw - pw * .06, 0, H0 + b * pw + pw * .06, ['#8d7a78', '#2b2a38']); g.fill(); });
    [[-.42, .05, .34, .0], [.42, .055, -.3, -.01], [-.2, .08, .24, .03]].forEach(([a, b, c, d]) => { const y = H0 + h * .01; D.line(g, px + a * pw, y + b * pw, px + c * pw, y + d * pw, '#1b1210', 13 * k); D.line(g, px + a * pw, y + b * pw - 1, px + c * pw, y + d * pw - 1, '#7a4c30', 9 * k); D.line(g, px + a * pw * .5, y + b * pw - 2, px + c * pw * .5, y + d * pw - 2, '#ff8a3c', 3 * k); });
    fire(g, px, H0 + h * .012 + pw * .06, pw * .95, pw * .46, L.calm() ? 1.3 : t);
    const top = py - ph, half = pw / 2; D.line(g, ax, ay, ax, top - pw * .3, '#0d0f1a', 3.4 * k); D.line(g, ax, ay, ax, top - pw * .3, '#9aa2bd', 1.6 * k); g.beginPath(); g.ellipse(px, top, half, pw * .3, 0, PI, TAU); g.strokeStyle = '#0d0f1a'; g.lineWidth = 4 * k; g.stroke(); g.strokeStyle = '#c3cae0'; g.lineWidth = 2 * k; g.stroke();
    /* ice, water, steam: the level belongs to what is melted */
    const cell = pw * .265, full = .66 * ph, water = 1 - z.ice - z.gas, lev = Math.min(full * (1 - z.gas), full * water / (z.ice ? .46 : 1)), a = cell * Math.cbrt(z.ice), n = 8, inside = al => { g.save(); g.globalAlpha = al; if (T > 40) U.steam(g, px, py - lev, pw * .8, Math.min(h * .5, py - lev - 6), t, T < 100 ? (T - 40) / 90 : 1); U.vessel(g, px, py, pw, ph, { level: lev / ph, flat: .12, narrow: .07, c: U.rgb(Math.max(4, T)).map(v => v + (255 - v) * .0035 * Math.max(0, T)), a: .58 - .14 * Math.max(0, T) / 100, inside(y) {
      if (z.ice > 0) for (let i = n - 1; i >= 0; i--) { const r = Math.floor(i / 3), c = i % 3 - (r < 2 ? 1 : .5) + (r === 1 ? .16 : r ? 0 : -.1), pile = py - 2 - (r + .5) * a * .95, fl = y + a * .3 + (2 - r) * a * .8, up = fl < pile, u = s < 0 ? Math.max(0, Math.min(1, (s + 1.3 - i * .1) / .5)) : 1; if (u <= 0) continue; const drop = (1 - u * u) * (py + a); U.cube(g, px + c * a * 1.02 * (.5 + .5 / Math.max(.45, Math.cbrt(z.ice))), Math.min(pile, fl) - drop + (up && !L.calm() ? 1.5 * Math.sin(t * 1.4 + i * 1.9) : 0), a, .28 * Math.sin(i * 2.7 + 1) + (1 - u) * 1.6 * Math.sin(i * 4), 1 - z.ice); }
      if (T > 70) U.bubbles(g, px, py, pw * .8, lev, t, (T < 100 ? (T - 70) / 60 : 1.1) * (sm ? .7 : 1)); } }); g.restore(); }; if (s < -1.3 || gone) U.vessel(g, px, py, pw, ph, { flat: .12, narrow: .07 }); inside(1 - gone);
    g.lineCap = 'round'; pole(px - pw * .84, H0 + h * .06, ax - 5 * k, ay - 9 * k, k); pole(px + pw * .8, H0 + h * .07, ax + 6 * k, ay - 9 * k, k); D.line(g, ax - 8 * k, ay + 2 * k, ax + 8 * k, ay + 2 * k, '#cdb58f', 6 * k); g.lineCap = 'butt';
    if (!o.cover) { g.save(); g.globalCompositeOperation = 'destination-out'; const m = sm ? 26 : 56; [[0, 0, 0, m, w, m], [0, h, 0, h - m, w, m], ...(sm ? [] : [[0, 0, m, 0, m, h], [w, 0, w - m, 0, m, h]])].forEach(([a1, b1, a2, b2, a3, b3]) => { g.fillStyle = D.fade(g, a1, b1, a2, b2, ['rgba(0,0,0,1)', 'rgba(0,0,0,0)']); g.fillRect(Math.min(a1, a2), Math.min(b1, b2), a3, b3); }); g.restore(); }
  };

  L.unit({
    id: 'unit-6', n: 6, title: 'Temperature and Heat',
    lead: 'What does a thermometer really measure, and what is heat? In six short stops you make your own thermometer, mix hot and cold, melt ice and build a better coffee cup. At the end you work out how much ice makes the perfect iced coffee.',
    groups: [
      { title: 'Temperature', ids: ['scale', 'expand'] },
      { title: 'Heat', ids: ['warm', 'mix', 'melt', 'travel', 'finale'] }
    ],
    formulas: [
      { title: 'Temperature scales', rows: [
        ['*T*_{F} = ' + F('9', '5') + ' *T*_{C} + 32', 'From degrees Celsius to degrees Fahrenheit.'],
        ['*T*_{C} = ' + F('5', '9') + ' (*T*_{F} \u2212 32)', 'And back again.'],
        ['*T*_{K} = *T*_{C} + 273.15', 'From degrees Celsius to kelvins. Nothing is colder than 0 K, which is \u2212273.15 \u00b0C.'],
        ['\u0394*T* = 1 \u00b0C = 1 K = ' + F('9', '5') + ' \u00b0F', 'For a change in temperature, only the size of the steps counts, not where zero is.']] },
      { title: 'Things grow when they get warmer', rows: [
        ['\u0394*L* = *\u03b1* *L* \u0394*T*', '*L* is the length before, \u0394*L* is what is added. *\u03b1* (alpha) is the coefficient of linear expansion. Holes grow in the same way.'],
        ['\u0394*T* = ' + F('\u0394*L*', '*\u03b1* *L*'), 'How much warmer it must get to grow by \u0394*L*.'],
        ['\u0394*A* = 2*\u03b1* *A* \u0394*T*<br>\u0394*V* = 3*\u03b1* *V* \u0394*T*', 'The same for an area *A* and for a volume *V*. The book calls 3*\u03b1* the coefficient of volume expansion, *\u03b2*. For liquids it gives only *\u03b2*.'],
        ['*\u03b1* = ' + F('\u0394*L*', '*L* \u0394*T*'), 'To find out what something is made of.']] },
      { title: 'Heat and temperature', rows: [
        ['*Q* = *m* *c* \u0394*T*', 'Heat that makes the mass *m* warmer by \u0394*T*. *c* is the specific heat. For cooling, *Q* is the heat given off.'],
        ['\u0394*T* = ' + F('*Q*', '*m* *c*'), 'How much warmer it gets.'],
        ['*c* = ' + F('*Q*', '*m* \u0394*T*'), 'To find out what something is made of. And for the mass: *m* = *Q* / (*c* \u0394*T*).']] },
      { title: 'Hot meets cold, and no heat gets lost', rows: [
        ['heat given off<br>= heat taken up', 'Count *mc*\u0394*T* for everything that changes its temperature and *mL* for everything that melts, freezes, boils or evaporates.'],
        ['*m*_{1}*c*_{1}(*T*_{1} \u2212 *T*)<br>= *m*_{2}*c*_{2}(*T* \u2212 *T*_{2})', 'The hot thing is 1, the cold one is 2. *T* is the final temperature.'],
        ['*T* = ' + F('*m*_{1}*c*_{1}*T*_{1} + *m*_{2}*c*_{2}*T*_{2}', '*m*_{1}*c*_{1} + *m*_{2}*c*_{2}'), 'The same, solved for *T*.'],
        ['*T* = ' + F('*m*_{1}*T*_{1} + *m*_{2}*T*_{2}', '*m*_{1} + *m*_{2}'), 'Short form for two amounts of the same material, such as water and water.'],
        ['*m*_{1} \u0394*T*_{1} = *m*_{2} \u0394*T*_{2}', 'Also for two amounts of water: how much of it is needed. \u0394*T* is the change of each one.']] },
      { title: 'Melting and boiling', rows: [
        ['*Q* = *m* *L*', 'Heat that melts the mass *m*, or that boils it away. The temperature stays the same. *L* is the latent heat. Going backward, the same heat comes out again.'],
        ['*Q* = *m* *L* + *m* *c* \u0394*T*', 'Ice at 0 \u00b0C melts, and then the water from it warms up. Here *c* is for water.']] },
      { title: 'Heat on its way', rows: [
        [F('*Q*', '*t*') + ' = ' + F('*k* *A* \u0394*T*', '*d*'), 'Conduction: heat per second through a wall, in watts. *A* is the area, *d* the thickness in meters, \u0394*T* the difference between the two sides, *k* the conductivity.']] },
      { title: 'Energy, power and time', rows: [
        ['energy = power \u00d7 time', '1 W is 1 J in every second. Kilowatts times hours give kilowatt-hours.'],
        ['*t* = ' + F('*Q*', 'power'), 'How long a heater needs, or how long the ice lasts.'],
        ['*KE* = \u00bd*mv*^{2}', 'Energy of motion. When a car brakes, it warms up the brakes.'],
        ['1 Calorie (1 kcal)', '4186 J']] },
      { title: 'Latent heat L of water', rows: [
        ['melting, at 0 \u00b0C', '334 kJ/kg. The book calls it heat of fusion.'],
        ['boiling, at 100 \u00b0C', '2256 kJ/kg. The book calls it heat of vaporization.'],
        ['drying on your skin', '2430 kJ/kg']] },
      { title: 'Specific heat c, in J/(kg\u00b7\u00b0C)', rows: [
        ['water', '4186'], ['human body', '3500'], ['alcohol', '2450'], ['ice', '2090'], ['aluminum', '900'], ['glass', '840'], ['iron, steel', '452'], ['copper', '387'], ['lead', '128']] },
      { title: 'Coefficient of expansion \u03b1, for every \u00b0C', rows: [
        ['aluminum', '25 \u00d7 10^{\u22126}'], ['brass, bronze', '19 \u00d7 10^{\u22126}'], ['copper', '17 \u00d7 10^{\u22126}'], ['steel, iron, concrete', '12 \u00d7 10^{\u22126}'], ['glass', '9 \u00d7 10^{\u22126}'], ['heat-proof glass', '3 \u00d7 10^{\u22126}']] },
      { title: 'Conductivity k, in W/(m\u00b7\u00b0C)', rows: [
        ['copper', '390'], ['aluminum', '220'], ['iron', '80'], ['glass, brick', '0.84'], ['water', '0.6'], ['wood', '0.08 to 0.16'], ['glass wool, wool', '0.04'], ['foam', '0.033'], ['air', '0.023']] }
    ],

    /* What the student made and measured, for the report. */
    report(host, W) {
      const el = L.el, C = 'J/(kg\u00b7\u00b0C)', kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, box = (title, html, more) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), html ? el('p', { html: L.mk(html) }) : null, more || null)), bridge = kept('expand', 'lab2').pts, heat = kept('warm', 'lab1').pts, cups = kept('travel', 'lab2').g, ice = kept('finale', 'lab1').own || {}, c = kept('finale', 'lab2').c || {};
      if (U.bridgeBook) L.notebookReport(host, U.bridgeBook, bridge, 'My bridges');
      if (U.heatBook) L.notebookReport(host, U.heatBook.paper, heat, 'My heating experiments');
      const x = (heat || []).filter(r => r.m === 'x' && r.d > 0); if (x.length) { const v = 1000 * x.reduce((s, r) => s + r.E * r.d, 0) / x.reduce((s, r) => s + r.kg * r.d * r.d, 0); box('My mystery block', 'From my measurements its specific heat is <b>' + L.fix(v, 0) + ' ' + C + '</b>. That fits iron.'); }
      if (cups && cups.length && U.cupAfter) box('My coffee cups', 'Coffee at 85 \u00b0C in a room at 20 \u00b0C, one hour later:', L.table('My coffee cups', ['Cup', 'Coffee after one hour'], cups.map(k => [U.cupName(k), L.fix(U.cupAfter(k), 0) + ' \u00b0C'])));
      const rows = [['sixty', 'Ice at 0 \u00b0C, goal 60 \u00b0C'], ['cold', 'Ice at 0 \u00b0C, goal 5 \u00b0C'], ['freezer', 'Ice at \u221218 \u00b0C, goal 60 \u00b0C']].filter(q => ice[q[0]]); if (rows.length) box('My iced coffee', 'I started with 300 g of coffee at 88 \u00b0C and calculated how much ice it takes.', L.table('My iced coffee', ['What I wanted', 'Ice I used', 'Where it ended'], rows.map(([k, n]) => [n, L.fix(ice[k][0], ice[k][0] % 1 ? 1 : 0) + ' g', L.fix(ice[k][1], 1) + ' \u00b0C'])));
      const m = [['a', 'A', 'copper'], ['b', 'B', 'aluminum']].filter(q => c[q[0]]); if (m.length) box('My two black blocks', m.map(([k, n, metal]) => 'I found <b>' + L.fix(c[k], 0) + ' ' + C + '</b> for block ' + n + ', so it is made of ' + metal + '.').join(' '));
    },

    /* The front page. The names of the steps are the only words in the picture. */
    hero(host) { L.scene(host, { at: L.calm() ? 13.4 : 1.2, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A campfire in the snow at night. Ice in a glass pot hangs over it. A curve in the sky shows the temperature: it rises to 0 \u00b0C, stays there while the ice melts, rises to 100 \u00b0C, and stays there while the water boils.', draw: (g, w, h, t) => camp(g, w, h, t, { sm: w < 480 }) }); },
    /* a picture without words, for the list of units */
    cover(g, w, h) { camp(g, w, h, 1.3, { cover: true, still: 2.1, px: .5, pw: Math.min(w * .32, h * .52), top: .08 }); }
  });
})();
