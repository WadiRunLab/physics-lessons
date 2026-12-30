/* Chapter 13: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   Also what its experiments share: how hard water vapor pushes, how much of it fits into the air, the colors of hot bodies, and the drawings of glass, bubbles, steam, fog and drops. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU, PI = Math.PI, part = x => x - Math.floor(x), any = i => part(Math.sin(i * 12.99) * 43758.55), lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const U = L.c13 = { SIGMA: 5.67e-8, part, any, lim };

  /* ---------- water vapor ----------
     How hard the vapor pushes that leaves water at the temperature T (in °C), in atm. Formula of Wagner and Pruss, good from 0 to 374 °C. At 100 °C it is 1 atm. */
  const PS = T => { const k = T + 273.15, q = Math.max(0, 1 - k / 647.096); return Math.exp(647.096 / k * (-7.85951783 * q + 1.84408259 * q ** 1.5 - 11.7866497 * q ** 3 + 22.6807411 * q ** 3.5 - 15.9618719 * q ** 4 + 1.80122502 * q ** 7.5)); }, P100 = PS(100);
  /* where does a rising function reach y? */
  U.solve = (f, y, a, b) => { for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if (f(m) < y) a = m; else b = m; } return (a + b) / 2; };
  U.vap = T => PS(T) / P100; U.boils = p => U.solve(U.vap, p, -30, 373);
  /* How many grams of vapor fit into 1 m³ at T. The table of the book; between its values the formula gives the shape. */
  U.TAB = [[0, 4.84], [5, 6.80], [10, 9.40], [15, 12.8], [20, 17.2], [25, 23.0], [30, 30.4], [35, 39.6], [37, 44.0], [40, 51.1]];
  const raw = T => PS(T) * 22.064e9 / (461.52 * (T + 273.15)), OFF = U.TAB.map(([t, d]) => [t, d / raw(t)]);
  U.fits = T => { let i = 1; while (i < OFF.length - 1 && T > OFF[i][0]) i++; const [a, x] = OFF[i - 1], [b, y] = OFF[i]; return raw(T) * (x + (y - x) * lim((T - a) / (b - a), 0, 1)); };
  U.dew = d => U.solve(U.fits, d, -40, 60);
  /* The wet thermometer: the heat that the air brings is as much as evaporation takes away. 0.00066 per °C with a fan, about 0.0012 in still air. */
  U.wetT = (T, rh, fan) => rh >= 99.95 ? T : U.solve(x => U.vap(x) - (fan ? 6.6e-4 : 1.2e-3) * (T - x), U.vap(T) * rh / 100, -20, T);
  /* some values as a small table for a question: U.air(5, 10, 15) */
  U.air = (...ts) => () => { const el = L.el, td = 'padding:6px 18px 6px 0;border-bottom:1px solid #d6d7e1;text-align:left', q = U.TAB.filter(r => ts.includes(r[0])); return el('div', { class: 'scroll', style: 'margin-top:12px' }, el('table', { style: 'border-collapse:collapse;font-variant-numeric:tabular-nums' }, el('caption', { style: 'text-align:left;font-size:15px;color:#474a61;padding-bottom:4px', text: 'How much water vapor fits' }), el('thead', {}, el('tr', {}, [['th', 'Air'], ['th', 'Fits into 1 m\u00b3']].map(([t, s]) => el(t, { scope: 'col', style: td + ';font-size:15px;color:#474a61', text: s })))), el('tbody', {}, q.map(([t, d]) => el('tr', {}, el('td', { style: td, text: t + ' \u00b0C' }), el('td', { style: td, text: L.num(d) + ' g' })))))); };

  /* a number that came out of a multiplication, with all its digits and no zeros at the end */
  U.ex = x => { const q = +x.toPrecision(8); return L.fix(q, (String(q).split('.')[1] || '').length); };

  /* ---------- colors ---------- */
  const hex = c => '#' + c.map(v => lim(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''), un = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  U.mix = (a, b, u) => { const x = un(a), y = un(b); u = lim(u, 0, 1); return hex(x.map((v, i) => v + (y[i] - v) * u)); };
  const ramp = (R, u) => { u = lim(u, R[0][0], R[R.length - 1][0]); let i = 1; while (i < R.length - 1 && u > R[i][0]) i++; const a = R[i - 1], b = R[i]; return U.mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])); };
  /* cold is blue, hot is orange; the number always stands next to it */
  U.warm = T => ramp([[-30, '#c9ecff'], [0, '#7accff'], [20, '#4a9df0'], [45, '#8f78ea'], [70, '#ee6a8c'], [100, '#ff6a3c'], [140, '#ff8f3a']], T); U.rgb = T => un(U.warm(T));
  /* the colors of an infrared camera, u = 0 (coldest) to 1 (hottest) */
  U.ir = u => ramp([[0, '#0b0626'], [.2, '#34107a'], [.42, '#a0207c'], [.62, '#e2503c'], [.8, '#fb9f26'], [.92, '#ffdf5e'], [1, '#fffbe6']], u);
  /* What color a glowing body has at T (in kelvin), and how bright it is for the eye (cd/m²): Planck's formula, added up over what the three kinds of cones see. */
  const G = (x, m, a, b) => Math.exp(-.5 * ((x - m) / (x < m ? a : b)) ** 2), HOT = {};
  U.planck = (nm, T) => 3.7418e-16 / (nm * 1e-9) ** 5 / (Math.exp(.0143878 / (nm * 1e-9 * T)) - 1); /* W per m² and per m of wavelength */
  U.hot = T => {
    const key = Math.round(T / 10); if (HOT[key]) return HOT[key]; let X = 0, Y = 0, Z = 0; for (let l = 385; l <= 755; l += 10) { const B = U.planck(l, T) * 1e-8; X += B * (1.056 * G(l, 599.8, 37.9, 31) + .362 * G(l, 442, 16, 26.7) - .065 * G(l, 501.1, 20.4, 26.2)); Y += B * (.821 * G(l, 568.8, 46.9, 40.5) + .286 * G(l, 530.9, 16.3, 31.1)); Z += B * (1.217 * G(l, 437, 11.8, 36) + .681 * G(l, 459, 26, 13.8)); }
    const c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z], m = Math.max(...c); return HOT[key] = { c: c.map(v => Math.round(255 * (Math.max(0, v) / m) ** .4545)), cd: 683 * Y / PI };
  };

  /* ---------- things of glass and water ---------- */
  const tint = (c, m, a) => 'rgba(' + c.map(v => Math.round(lim(v + m, 0, 255))).join(',') + ',' + a + ')'; U.tint = tint;
  /* a polygon with round corners */
  U.poly = (g, p, r) => { g.beginPath(); p.forEach((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], m = [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; if (!i) g.moveTo((a[0] + q[0]) / 2, (a[1] + q[1]) / 2); g.arcTo(q[0], q[1], m[0], m[1], r); g.lineTo(m[0], m[1]); }); g.closePath(); };
  U.oval = (g, x, y, a, b, c, s, w) => { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 1; g.stroke(); } };
  /* An ice cube. (x, y) is its middle, s its size, a how far it is turned */
  U.cube = (g, x, y, s, a) => {
    if (s < 3) return; const k = s * .4, d = s * .24, o = d * .5, r = s * .07, A = [-k - o, -k + o], B = [k - o, -k + o], C = [k - o, k + o * .8], E = [-k - o, k + o * .8], up = q => [q[0] + d, q[1] - d * .8]; g.save(); g.translate(x, y); g.rotate(a || 0);
    U.poly(g, [E, A, up(A), up(B), up(C), C], r); g.fillStyle = D.fade(g, 0, -k, 0, k, ['rgba(196,230,250,.62)', 'rgba(96,160,214,.5)']); g.fill(); g.save(); g.clip(); U.poly(g, [A, B, up(B), up(A)], r * .4); g.fillStyle = 'rgba(244,252,255,.72)'; g.fill(); U.poly(g, [B, C, up(C), up(B)], r * .4); g.fillStyle = 'rgba(70,128,186,.42)'; g.fill(); D.glow(g, -o, o, s * .5, [255, 255, 255], .5); g.restore();
    U.poly(g, [E, A, up(A), up(B), up(C), C], r); g.strokeStyle = 'rgba(236,248,255,.8)'; g.lineWidth = 1.1; g.stroke(); D.path(g, [[A[0] + r * .5, A[1]], [B[0], B[1]], [C[0], C[1] - r * .5]], 'rgba(255,255,255,.5)', 1); D.line(g, -k * .7, -k * .1, -k * .7, k * .5, 'rgba(255,255,255,.6)', Math.max(1, s * .05)); g.restore();
  };
  /* The place of an experiment: a dark room with a soft light of the color c around (x, y), and a table from y = base on */
  U.room = (g, w, h, base, x, y, c) => { g.fillStyle = D.fade(g, 0, 0, 0, base, ['#070914', '#111629']); g.fillRect(0, 0, w, base); const q = g.createRadialGradient(x, y, 8, x, y, Math.max(w * .5, 260)); [[0, .34], [.4, .12], [1, 0]].forEach(([u, a]) => q.addColorStop(u, 'rgba(' + (c || [120, 140, 200]).join(',') + ',' + a + ')')); g.fillStyle = q; g.fillRect(0, 0, w, base); g.fillStyle = D.fade(g, 0, base, 0, h, ['#343b57', '#0c0e19']); g.fillRect(0, base, w, h - base); D.line(g, 0, base, w, base, '#7d86a8', 1.3); };
  /* Steam that rises h high over (x, y). k = 0..1 how much */
  U.steam = (g, x, y, w, h, t, k) => { if (k < .02 || h < 6) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 6; i++) { const f = i * 2.4, b = (i / 5 - .5) * w * .8, H = h * (.72 + .28 * Math.sin(f * 3 + 1)), p = []; for (let j = 0; j <= 14; j++) { const u = j / 14; p.push([x + b * (1 + .3 * u) + Math.sin(u * 5.2 - t * 1.5 + f) * w * .085 * (.25 + u), y - u * H]); } const s = g.createLinearGradient(0, y, 0, y - H); s.addColorStop(0, 'rgba(205,218,242,0)'); s.addColorStop(.22, 'rgba(205,218,242,' + .06 * k + ')'); s.addColorStop(1, 'rgba(205,218,242,0)'); g.strokeStyle = s; [.34, .22, .13, .06].forEach(q => { g.lineWidth = Math.max(2, w * q); g.beginPath(); p.forEach((c, j) => j ? g.lineTo(...c) : g.moveTo(...c)); g.stroke(); }); } g.restore(); };
  /* Bubbles in a liquid that stands h high over (x, y), the middle of the bottom. k = 0..1.5 how hard it boils */
  U.bubbles = (g, x, y, w, h, t, k) => { const n = Math.round(30 * k); for (let i = 1; i <= n; i++) { const u = part(t * (.55 + .5 * any(i)) + any(i + 50)), r = 1 + 3.6 * u * (.4 + .6 * any(i + 90)), px = x + (any(i + 130) - .5) * w + Math.sin(u * 9 + i) * 2, py = y - u * h; D.dot(g, px, py, r, 'rgba(225,240,255,.16)'); D.ring(g, px, py, r, 'rgba(235,246,255,.62)', 1); D.dot(g, px - r * .3, py - r * .35, r * .26, 'rgba(255,255,255,.8)'); } };
  /* A round glass vessel, seen a little from above. (x, y) is the middle of its bottom. o: level (0..1), c = [r, g, b] of what is in it, a (how strong), inside(surface, half width) draws what is in it, narrow (how much smaller the bottom is), open: false leaves out the rim */
  U.vessel = (g, x, y, w, h, o) => {
    const R = w / 2, B = R * (1 - (o.narrow || 0)), q = o.flat || .12, top = y - h, lv = o.level || 0, s = y - h * lv, S = B + (R - B) * lv, c = o.c || [70, 156, 222], k = o.a || .6, rim = (Y, r, a, b) => { g.beginPath(); g.ellipse(x, Y, r, r * q, 0, a, b); }, body = () => { g.beginPath(); g.moveTo(x - S, s); g.lineTo(x - B, y); g.ellipse(x, y, B, B * q, 0, PI, 0, true); g.lineTo(x + S, s); g.ellipse(x, s, S, S * q, 0, 0, PI, true); g.closePath(); };
    rim(top, R, PI, TAU); g.strokeStyle = 'rgba(205,220,250,.42)'; g.lineWidth = 1.4; g.stroke();
    if (lv > 0) { body(); g.fillStyle = D.fade(g, x - S, 0, x + S, 0, [tint(c, -70, k), tint(c, 0, k * .8), tint(c, 26, k * .72), tint(c, -10, k * .8), tint(c, -90, k)]); g.fill(); g.fillStyle = D.fade(g, 0, s, 0, y + B * q, [tint(c, 60, k * .25), tint(c, -80, k * .5)]); g.fill(); rim(s, S, 0, TAU); g.fillStyle = tint(c, 60, k * .6); g.fill(); g.strokeStyle = tint(c, 110, .7); g.lineWidth = 1; g.stroke(); }
    if (o.inside) { g.save(); o.inside(s, S); g.restore(); }
    if (lv > 0) { body(); g.fillStyle = tint(c, 0, k * .26); g.fill(); rim(s, S, 0, PI); g.strokeStyle = tint(c, 130, .9); g.lineWidth = 1.5; g.stroke(); }
    rim(y, B, 0, TAU); g.fillStyle = 'rgba(214,228,252,.1)'; g.fill(); g.beginPath(); g.moveTo(x - R, top); g.lineTo(x - B, y); g.ellipse(x, y, B, B * q, 0, PI, 0, true); g.lineTo(x + R, top); g.strokeStyle = 'rgba(210,224,250,.66)'; g.lineWidth = 1.8; g.stroke();
    U.poly(g, [[x - R * .84, top + h * .12], [x - R * .74, top + h * .12], [x - B * .74, y - h * .1], [x - B * .84, y - h * .1]], 2); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); D.line(g, x + R * .8, top + h * .14, x + B * .8, y - h * .3, 'rgba(255,255,255,.13)', 2); rim(top, R, 0, TAU); g.strokeStyle = 'rgba(228,238,255,.85)'; g.lineWidth = 1.5; g.stroke();
  };
  /* A magnifying glass: draw() paints what is seen inside the circle. (tx, ty): the spot it looks at */
  U.lens = (g, x, y, r, draw, tx, ty) => {
    if (tx != null) { const a = Math.atan2(ty - y, tx - x), n = Math.hypot(tx - x, ty - y), q = Math.acos(Math.min(1, r / n)); g.fillStyle = D.fade(g, x, 0, tx, 0, ['rgba(190,210,255,.15)', 'rgba(190,210,255,.03)']); g.beginPath(); g.moveTo(tx, ty); g.lineTo(x + r * Math.cos(a + q), y + r * Math.sin(a + q)); g.lineTo(x + r * Math.cos(a - q), y + r * Math.sin(a - q)); g.closePath(); g.fill(); }
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#05060c'; g.fillRect(x - r, y - r, 2 * r, 2 * r); draw(); const s = g.createRadialGradient(x, y, r * .62, x, y, r); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,10,.5)'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
    D.ring(g, x, y, r + 1.5, '#aeb5cb', 3.4); D.ring(g, x, y, r + 4, '#3a3f56', 1.8); g.beginPath(); g.arc(x, y, r - 5, 3.5, 4.5); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt';
  };
  /* An electric hot plate. (x, y) is the middle of its top, on = 0..1 */
  U.stove = (g, x, y, w, on, h) => { h = h || 16; if (on > .01) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y + 4, w * .62, [255, 92, 30], .5 * on); g.globalCompositeOperation = 'source-over'; } D.box(g, x - w / 2, y + 5, w, h, 4, D.fade(g, 0, y + 5, 0, y + 5 + h, ['#666d8a', '#3a3f58', '#1c1f30']), '#777e9c', 1); U.oval(g, x, y + 4, w * .43, w * .043, D.mixed('#23252f', '#ff6a2c', on), D.mixed('#8087a3', '#ffb37a', on), 1.4); D.dot(g, x + w * .4, y + 5 + h * .55, 2.6, on > .01 ? '#ff6448' : '#4b5068'); };

  /* A drop of water on a cold surface. It works like a small lens and turns the picture behind it upside down: bright below, dark above. Drawn once, then copied in every size. */
  const DROPS = {}; const dropOf = key => { if (DROPS[key]) return DROPS[key]; const S = 96, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S / 2, r = S * .4, lit = key.split(',').map(Number);
    let f = g.createRadialGradient(m, m + r * .1, r * .7, m, m + r * .1, r * 1.18); f.addColorStop(0, 'rgba(0,4,16,.5)'); f.addColorStop(1, 'rgba(0,4,16,0)'); g.fillStyle = f; g.fillRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(m, m, r, 0, TAU); g.clip(); g.fillStyle = tint(lit, -150, .62); g.fillRect(0, 0, S, S); f = g.createRadialGradient(m, m + r * .62, r * .05, m, m + r * .35, r * 1.15); f.addColorStop(0, tint(lit, 60, .95)); f.addColorStop(.42, tint(lit, 0, .6)); f.addColorStop(1, tint(lit, -90, 0)); g.fillStyle = f; g.fillRect(0, 0, S, S); g.fillStyle = D.fade(g, 0, m - r, 0, m + r * .3, ['rgba(4,10,28,.55)', 'rgba(4,10,28,0)']); g.fillRect(0, 0, S, S); g.restore();
    D.ring(g, m, m, r - .6, tint(lit, 40, .55), 1.6); g.save(); g.translate(m - r * .36, m - r * .46); g.rotate(-.7); U.oval(g, 0, 0, r * .24, r * .12, 'rgba(255,255,255,.95)'); g.restore(); D.dot(g, m + r * .3, m + r * .55, r * .07, 'rgba(255,255,255,.8)'); return DROPS[key] = c; };
  /* o: c = [r, g, b] of the light behind it, tall (1 = round) */
  U.drop = (g, x, y, r, o) => { o = o || {}; if (r < 4.5) { const c = o.c || [150, 196, 236]; D.dot(g, x, y + r * .15, r * 1.08, 'rgba(0,6,20,.3)'); D.dot(g, x, y, r, U.tint(c, -10, .72)); D.dot(g, x + r * .1, y + r * .4, r * .5, U.tint(c, 60, .8)); D.dot(g, x - r * .3, y - r * .35, Math.max(.6, r * .28), '#fff'); return; } const k = 1.25, s = 2 * r * k, H = s * (o.tall || 1); g.drawImage(dropOf((o.c || [150, 196, 236]).join(',')), x - s / 2, y - H / 2, s, H); };
  /* a soft white cloud, k = 0..1 how thick */
  let PUFF = null; const puff = () => { if (PUFF) return PUFF; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(226,234,250,.9)'); f.addColorStop(.5, 'rgba(226,234,250,.34)'); f.addColorStop(1, 'rgba(226,234,250,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return PUFF = c; };
  U.puff = (g, x, y, a, b, k) => { if (k < .01) return; const q = g.globalAlpha; g.globalAlpha = q * lim(k, 0, 1); g.drawImage(puff(), x - a, y - b, 2 * a, 2 * b); g.globalAlpha = q; };
  /* fog that fills a box from (x, y) on */
  U.fog = (g, x, y, w, h, k, t) => { if (k < .02) return; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = 'rgba(214,224,246,' + .16 * k + ')'; g.fillRect(x, y, w, h); for (let i = 0; i < 16; i++) { const u = part(any(i) + t * .012 * (1 + any(i + 9))), a = w * (.2 + .2 * any(i + 20)); U.puff(g, x - a + (w + 2 * a) * u, y + h * any(i + 40), a, h * (.14 + .16 * any(i + 60)), .5 * k); } g.restore(); };
  /* A tall thermometer. x is the middle of its tube, y0 and y1 the lower and upper end of its scale. o: min, max, step, small (short lines), right (numbers on the right), mark: a temperature to compare with, s */
  U.tall = (g, x, y0, y1, T, o) => {
    const Y = v => y0 - (y0 - y1) * (v - o.min) / (o.max - o.min), k = o.right ? 1 : -1, y = Y(lim(T, o.min, o.max)), s = o.s || 13; D.box(g, x - 8, y1 - 13, 16, y0 - y1 + 28, 8, D.fade(g, x - 8, 0, x + 8, 0, ['rgba(150,165,195,.3)', 'rgba(235,242,255,.34)', 'rgba(130,145,175,.26)']), 'rgba(222,232,255,.7)', 1.2); D.box(g, x - 3.2, y1 - 8, 6.4, y0 - y1 + 18, 3, 'rgba(8,11,22,.7)'); g.fillStyle = D.fade(g, x - 3, 0, x + 3, 0, ['#b3150f', '#ff5243', '#a8120d']); g.fillRect(x - 3.2, y, 6.4, y0 - y + 14); const f = g.createRadialGradient(x - 4, y0 + 17, 1, x, y0 + 22, 12); f.addColorStop(0, '#ff9a8c'); f.addColorStop(.35, '#ec2d22'); f.addColorStop(1, '#8a0f0c'); D.dot(g, x, y0 + 22, 12, f); D.ring(g, x, y0 + 22, 13.5, 'rgba(222,232,255,.7)', 1.2);
    for (let v = o.min; v <= o.max + .001; v += o.small || o.step) { const big = Math.abs(v / o.step - Math.round(v / o.step)) < .01; D.line(g, x + k * 9, Y(v), x + k * (big ? 17 : 13), Y(v), '#c6cce0', big ? 1.4 : .9); if (big) D.text(g, L.fix(v, 0), x + k * 21, Y(v), { a: k > 0 ? 'left' : 'right', s, b: 600, c: '#dfe3f2' }); }
    if (o.mark != null) { const q = Y(o.mark); g.beginPath(); g.moveTo(x - k * 9, q); g.lineTo(x - k * 19, q - 5.5); g.lineTo(x - k * 19, q + 5.5); g.closePath(); g.fillStyle = D.c.gold; g.fill(); D.line(g, x - 8, q, x + 8, q, D.c.gold, 2); } return Y;
  };
  /* a point of a path along the lines through P, d pixels from its start */
  U.along = (P, d) => { for (let i = 1; i < P.length; i++) { const n = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= n || i === P.length - 1) { const u = lim(d / n, 0, 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; } d -= n; } };

  /* ---------- the front page: dawn over a foggy valley, seen through a cold window with drops ---------- */
  const ridge = (g, w, h, y, a, f, k, c) => { g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 60; i++) { const u = i / 60; g.lineTo(w * u, h * (y - a * (.5 * Math.sin(u * k + f) + .3 * Math.sin(u * k * 2.3 + f * 2) + .2 * Math.sin(u * k * 5.1 + f * 3)))); } g.lineTo(w, h); g.closePath(); g.fillStyle = c; g.fill(); };
  const dawn = U.dawn = (g, w, h, t) => {
    g.fillStyle = D.fade(g, 0, 0, 0, h * .66, ['#0a1430', '#24356b', '#7d5f8c', '#f0935c', '#ffd994']); g.fillRect(0, 0, w, h); const sx = w * .66, sy = h * .57; D.glow(g, sx, sy, Math.max(w, h) * .62, [255, 170, 90], .8); D.glow(g, sx, sy, h * .24, [255, 240, 200], .95); D.dot(g, sx, sy, h * .05, '#fffbe8');
    const mist = (y, k, n, s) => { for (let i = 0; i < n; i++) { const u = part(any(i + n) + t * .004 * (1 + any(i + 3))), a = w * (.18 + .12 * any(i + 9)); U.puff(g, -a + (w + 2 * a) * u, h * (y + .05 * any(i + 17)), a, h * s, k); } };
    ridge(g, w, h, .6, .1, 1.2, 7, D.fade(g, 0, h * .5, 0, h * .7, ['#8a6f98', '#c98f7c'])); mist(.62, .4, 9, .06); ridge(g, w, h, .68, .11, 3.1, 6, D.fade(g, 0, h * .56, 0, h * .8, ['#5a4f7e', '#8d6f80'])); mist(.71, .5, 10, .07); ridge(g, w, h, .79, .12, 5.2, 5, D.fade(g, 0, h * .66, 0, h * .92, ['#33345f', '#5d5270'])); mist(.82, .5, 10, .08); ridge(g, w, h, .93, .1, .4, 4.4, D.fade(g, 0, h * .8, 0, h, ['#171d3b', '#0c1024']));
    for (let i = 0; i < 26; i++) { const x = w * (i < 14 ? .3 * any(i + 5) : .78 + .24 * any(i + 5)), z = h * (.07 + .09 * any(i + 40)), y = h * (.93 + .05 * any(i + 60)); g.beginPath(); g.moveTo(x - z * .26, y); g.lineTo(x, y - z); g.lineTo(x + z * .26, y); g.closePath(); g.fillStyle = '#0a0e20'; g.fill(); }
  };
  /* A drop on the window. It turns the picture behind it upside down, so the sky is below and the dark ground above. */
  const pearl = (g, x, y, r, img, w, h, tall) => {
    const b = r * (tall || 1); g.save(); g.beginPath(); g.ellipse(x, y, r, b, 0, 0, TAU); g.clip(); g.translate(x, y); g.scale(-1, -1); g.drawImage(img, 0, 0, img.width, img.height, -r * 1.9 + (x / w - .5) * r, -b * 1.12, r * 3.8, b * 2.24); g.restore();
    let f = g.createRadialGradient(x, y + b * .25, r * .45, x, y, r * 1.02); f.addColorStop(0, 'rgba(10,14,36,0)'); f.addColorStop(1, 'rgba(6,8,26,.72)'); g.save(); g.beginPath(); g.ellipse(x, y, r, b, 0, 0, TAU); g.clip(); g.fillStyle = f; g.fillRect(x - r, y - b, 2 * r, 2 * b); f = g.createRadialGradient(x, y + b * .5, 0, x, y + b * .5, r * .8); f.addColorStop(0, 'rgba(255,226,170,.5)'); f.addColorStop(1, 'rgba(255,226,170,0)'); g.fillStyle = f; g.fillRect(x - r, y - b, 2 * r, 2 * b); g.restore();
    g.save(); g.translate(x - r * .36, y - b * .46); g.rotate(-.7); if (r > 20) U.oval(g, 0, 0, r * .31, r * .16, 'rgba(255,255,255,.35)'); U.oval(g, 0, 0, r * .26, r * .12, 'rgba(255,255,255,.95)'); g.restore(); if (r > 4) D.dot(g, x + r * .34, y + b * .52, r * .07, 'rgba(255,255,255,.85)');
  };

  L.unit({
    id: 'chapter-13', c: 13, title: 'Phase Changes, Humidity and Weather',
    lead: 'Why does dry ice leave no puddle, why does a cold glass get wet, and why is the Earth not frozen? In six short stops you boil water by cooling it, measure how humid the air is, find the best place for a heater, and look at the night with an infrared camera. At the end you predict a cloud and work out the temperature of a planet.',
    groups: [
      { title: 'Water changes its face', ids: ['faces', 'boil', 'damp', 'sweat'] },
      { title: 'Heat on the move', ids: ['rise', 'glow', 'finale'] }
    ],
    formulas: [
      { title: 'Pressure', rows: [
        ['1 atm = 1.01 \u00d7 10^{5} Pa', 'The normal pressure of the air. A pressure in pascals, divided by 1.01 \u00d7 10^{5}, is the pressure in atm.'],
        ['*F* = *P* *A*', 'Force on a surface: pressure times area. For a lid, take the difference between the two pressures.']] },
      { title: 'Solid, liquid, gas', rows: [
        ['triple point of water', '0.01 \u00b0C and 0.006 atm (611 Pa). Below this pressure there is no liquid water.'],
        ['triple point of carbon dioxide', '\u221256.6 \u00b0C and 5.11 atm. That is why dry ice does not melt at 1 atm.'],
        ['critical point', 'Above this temperature, no pressure can make a liquid: 374 \u00b0C for water, 31 \u00b0C for carbon dioxide.']] },
      { title: 'Boiling', rows: [
        ['vapor pressure = pressure outside', 'Then a liquid boils. For water: 0.31 atm at 70 \u00b0C, 0.59 atm at 86 \u00b0C, 1.00 atm at 100 \u00b0C, 2.00 atm at 121 \u00b0C.'],
        ['*Q* = *m* *c* \u0394*T*', 'Heat that warms a mass *m* by \u0394*T*, or that it gives off when it cools. Water: *c* = 4,186 J/(kg\u00b7\u00b0C).'],
        ['*Q* = *m* *L*', 'Heat that turns a mass *m* into vapor. Sweat on the skin: *L* = 2,430 kJ/kg. Water between 60 \u00b0C and 100 \u00b0C: about 2,310 kJ/kg.']] },
      { title: 'Humidity', rows: [
        ['relative humidity = ' + F('vapor that is there', 'vapor that fits') + ' \u00d7 100%', 'Both in grams for each cubic meter. At the dew point it is 100%.'],
        ['water in a room = ' + F('humidity', '100%') + ' \u00d7 vapor that fits \u00d7 volume', 'In grams, with the volume in cubic meters.'],
        ['pressure of the air = sum of all partial pressures', 'Each gas pushes on its own. The push of the water vapor alone is its partial pressure.'],
        ['vapor that fits into 1 m\u00b3', '0 \u00b0C: 4.84 g. 5 \u00b0C: 6.80 g. 10 \u00b0C: 9.40 g. 15 \u00b0C: 12.8 g. 20 \u00b0C: 17.2 g. 25 \u00b0C: 23.0 g. 30 \u00b0C: 30.4 g. 35 \u00b0C: 39.6 g. 40 \u00b0C: 51.1 g.']] },
      { title: 'Moving air', rows: [
        [F('*Q*', '*t*') + ' = ' + F('*m*', '*t*') + ' *c* \u0394*T*', 'Heat in each second that moving air carries, in watts. *m*/*t* is the mass of air in each second.'],
        ['*t* = ' + F('*Q*', '*P*'), 'How long a heater with the power *P* needs for the heat *Q*.'],
        ['air', '1.20 kg for each cubic meter, *c* = 1,000 J/(kg\u00b7\u00b0C).']] },
      { title: 'Radiation', rows: [
        ['*T* in K = *T* in \u00b0C + 273', 'All formulas for radiation need kelvin.'],
        ['*P* = *\u03c3* *e* *A* *T*^{4}', 'Power that a surface radiates. *e* is the emissivity: 1 for perfectly black, 0 for a perfect mirror.'],
        [F('*P*_{2}', '*P*_{1}') + ' = (' + F('*T*_{2}', '*T*_{1}') + ')^{4}', 'Twice as hot in kelvin means 16 times as much radiation.'],
        ['*P*_{net} = *\u03c3* *e* *A* (*T*_{body}^{4} \u2212 *T*_{around}^{4})', 'What a body loses: what it sends out minus what it receives.'],
        ['*\u03c3*', '5.67 \u00d7 10^{\u22128} W/(m^{2}\u00b7K^{4})']] },
      { title: 'Weather and climate', rows: [
        ['height of the cloud = 125 m \u00d7 (*T* \u2212 *T*_{dew})', 'Where rising air reaches its dew point. Both temperatures at the ground.'],
        ['1.0 \u00b0C for each 100 m', 'Rising air cools, and sinking air warms up by this much. Inside a cloud it is about 0.5 \u00b0C.'],
        ['*T*^{4} = ' + F('*P*', '*\u03c3A*'), 'Temperature of a black surface that radiates the power *P*. Press the key for the square root twice.']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, box = (title, ...more) => host.append(el('div', { class: 'own' }, el('div', { class: 'keep' }, el('h3', { text: title }), ...more))), say = s => el('p', { html: L.mk(s) });
      if (U.boilBook) L.notebookReport(host, U.boilBook, kept('boil', 'lab1').pts, 'My boiling points of water');
      const c = kept('damp', 'lab2'), N = { kit: ['Kitchen', 25], gre: ['Greenhouse', 30], win: ['Winter room', 20] }, R = Object.keys(N).filter(k => (c.dew || {})[k] != null); if (R.length) box('Dew points I found with a cold can', L.table('Dew points I found with a cold can', ['Room', 'Temperature', 'Dew point', 'Humidity'], R.map(k => [N[k][0], N[k][1] + ' \u00b0C', c.dew[k] + ' \u00b0C', (c.rh || {})[k] ? c.rh[k] + '%' : '\u2013'])));
      const f = kept('rise', 'lab1').res || {}, P = [['opp', 'Heater opposite the window'], ['win', 'Heater under the window'], ['high', 'Heater high on the wall'], ['ceil', 'Heater on the ceiling'], ['low', 'Cooler low'], ['top', 'Cooler high']].filter(q => f[q[0]]); if (P.length > 1) box('Head and feet after five minutes', L.table('Head and feet after five minutes', ['Place', 'At the feet', 'At the head'], P.map(q => [q[1], L.fix(f[q[0]][0], 1) + ' \u00b0C', L.fix(f[q[0]][1], 1) + ' \u00b0C'])));
      if (U.glowBook) { const was = U.glowBook.sq; U.glowBook.sq = true; L.notebookReport(host, U.glowBook, kept('glow', 'lab1').pts, 'My measurements of radiation'); U.glowBook.sq = was; }
      const q = U.cloudRows && U.cloudRows(kept('finale', 'lab1')); if (q) box('My cloud', say('The air started at ' + q.T + ' \u00b0C with a dew point of ' + q.d + ' \u00b0C. I worked out that the cloud begins at <b>' + L.fix(q.h, 0) + ' m</b>.' + (q.end != null ? ' On the other side of the mountain the air arrived at <b>' + L.fix(q.end, 1) + ' \u00b0C</b>.' : '')));
    },

    hero(host) {
      const img = document.createElement('canvas'); let last = -9; const spots = n => [...Array(n)].map((_, i) => [any(i + 11), any(i + 211), any(i + 411)]);
      L.scene(host, { at: 4, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'Dawn over a valley with fog between the mountains, seen through a cold window. Drops of water sit on the glass, and in each of them the picture stands upside down. A few drops run down.', draw(g, w, h, t) {
        dawn(g, w, h, t); if (Math.abs(t - last) > 1.2 || img.width !== Math.round(w / 2)) { last = t; img.width = Math.round(w / 2); img.height = Math.round(h / 2); const q = img.getContext('2d'); q.scale(.5, .5); dawn(q, w, h, t); }
        /* a thin mist on the glass, thicker at the edges, wiped away where drops have run down */
        const v = g.createRadialGradient(w * .55, h * .5, h * .2, w * .5, h * .5, w * .62); v.addColorStop(0, 'rgba(190,206,240,.05)'); v.addColorStop(1, 'rgba(190,206,240,.24)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
        const u = Math.min(w, 760) / 760, big = spots(w < 480 ? 46 : 84), small = spots(w < 480 ? 120 : 260); small.forEach(([a, b, c]) => { const r = (1 + 1.6 * c) * (.7 + .5 * u); D.dot(g, a * w, b * h, r, 'rgba(24,28,62,.5)'); D.dot(g, a * w, b * h + r * .35, r * .62, 'rgba(255,214,160,.7)'); D.dot(g, a * w - r * .3, b * h - r * .4, r * .28, 'rgba(255,255,255,.9)'); });
        big.forEach(([a, b, c], i) => { const r = (3 + 11 * c ** 2.4) * (.62 + .55 * u); pearl(g, a * w, b * h, r, img, w, h, 1 + .14 * any(i + 7)); });
        for (let i = 0; i < 4; i++) { const p = part(t * (.03 + .012 * any(i + 3)) + any(i + 23)), x0 = w * (.14 + .24 * i + .08 * any(i + 13)), y = -20 + (h + 60) * p, r = (8 + 4 * any(i)) * (.62 + .5 * u), sway = z => x0 + 5 * Math.sin(z * .018 + i * 2), tr = []; for (let z = Math.max(-20, y - h * .5); z <= y; z += 8) tr.push([sway(z), z]); if (tr.length > 1) { const s = D.fade(g, 0, y - h * .5, 0, y, ['rgba(20,26,64,0)', 'rgba(20,26,64,.34)']); D.path(g, tr, s, r * 1.1); D.path(g, tr.map(q => [q[0] - r * .42, q[1]]), D.fade(g, 0, y - h * .5, 0, y, ['rgba(255,220,180,0)', 'rgba(255,220,180,.4)']), 1.2); for (let k = 1; k < 7; k++) { const z = y - k * h * .065 - 9 * any(i * 7 + k); if (z > 0) pearl(g, sway(z), z, r * (.34 - .03 * k), img, w, h); } } pearl(g, sway(y), y, r, img, w, h, 1.32); }
        /* the picture fades into the dark page */
        const N = 'rgba(7,7,13,', rim = (x0, y0, x1, y1, a, b, c, d) => { g.fillStyle = D.fade(g, x0, y0, x1, y1, [N + '1)', N + '.55)', N + '0)']); g.fillRect(a, b, c, d); }; if (w >= 480) { rim(0, 0, w * .16, 0, 0, 0, w * .16, h); rim(w, 0, w * .93, 0, w * .93, 0, w * .07, h); } rim(0, 0, 0, h * .09, 0, 0, w, h * .09); rim(0, h, 0, h * .92, 0, h * .92, w, h * .08);
      } });
    },
    /* a picture without words, for the list of chapters: one big drop, and the dawn upside down in it */
    cover(g, w, h) { const img = document.createElement('canvas'); img.width = 320; img.height = 214; dawn(img.getContext('2d'), 320, 214, 3); g.save(); g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0a1636', '#27407a', '#b06f6a', '#f2a766']); g.fillRect(0, 0, w, h); [[.16, .7, .2, [255, 180, 110]], [.86, .74, .24, [255, 206, 140]], [.8, .2, .15, [130, 160, 240]], [.2, .22, .12, [120, 150, 230]]].forEach(([x, y, r, c]) => { D.glow(g, w * x, h * y, h * r * 2, c, .55); D.dot(g, w * x, h * y, h * r * .62, 'rgba(' + c.join(',') + ',.28)'); }); for (let i = 0; i < 26; i++) { const x = any(i + 61), y = any(i + 161), r = h * (.012 + .04 * any(i + 261) ** 2); if (Math.hypot((x - .5) * w / h, y - .52) > .42) pearl(g, w * x, h * y, r, img, w, h, 1.1); } const x = w * .5, y = h * .53, r = h * .33; D.glow(g, x, y + r * .3, r * 1.5, [255, 206, 140], .5); const f = g.createRadialGradient(x + r * .08, y + r * .16, r * .8, x + r * .08, y + r * .16, r * 1.3); f.addColorStop(0, 'rgba(6,8,28,.6)'); f.addColorStop(1, 'rgba(6,8,28,0)'); g.fillStyle = f; g.fillRect(0, 0, w, h); pearl(g, x, y, r, img, w, h, 1.1); g.restore(); }
  });
})();
