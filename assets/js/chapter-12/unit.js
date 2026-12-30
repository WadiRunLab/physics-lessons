/* Chapter 12: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First the things that its experiments share: numbers, liquids, soap film, glass and blood cells. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* free fall in m/s^2, 1 mmHg in Pa, density of blood in kg/m^3 */
  const U = L.c12 = { g: 9.80, HG: 133, BLOOD: 1050 };
  const lim = U.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  U.ease = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
  /* an exact number with only as many decimals as it needs: 1,019.2 or 707. With these, the steps of a problem add up on paper. */
  U.exact = (x, most) => { let d = 0; while (d < (most || 4) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; return L.fix(x, d); };
  /* a number with n digits that count, always written out: 0.000150 */
  U.sig = (x, n) => L.fix(x, Math.max(0, (n || 3) - 1 - Math.floor(Math.log10(Math.abs(x)) + 1e-9)));
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .035 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; q.traps = (q.traps || []).filter(Boolean); } while (++i < 90 && q.traps.some((a, n) => near(a[0], q.ans) || q.traps.some((b, m) => m > n && a[1] !== b[1] && near(a[0], b[0])))); return q;
  };

  /* ---------- small helpers for drawing ---------- */
  /* a dark room with soft light from (x, y); c = [r, g, b] */
  U.light = (g, w, h, x, y, c, a) => { const R = Math.max(w * .6, h), q = g.createRadialGradient(x, y, 0, x, y, R), k = 'rgba(' + c.join(',') + ','; q.addColorStop(0, k + a + ')'); q.addColorStop(.5, k + a * .35 + ')'); q.addColorStop(1, k + '0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  /* a word that must stay inside the picture: it is moved until it fits. Gives back its left and right end. */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = lim(a === 'left' ? x : a === 'right' ? x - n : x - n / 2, 5, Math.max(5, w - 5 - n)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  U.poly = (g, pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.stroke(); } };

  /* ---------- soap film ---------- a bubble with its middle at (x, y) and the radius R, all in px */
  U.soap = (g, x, y, R, t) => {
    if (R < 2) return; const q = g.createRadialGradient(x, y, 0, x, y, R), w = L.calm() ? 0 : t || 0; [[0, 'rgba(90,130,225,.05)'], [.5, 'rgba(110,150,240,.07)'], [.76, 'rgba(180,120,240,.13)'], [.87, 'rgba(255,125,190,.22)'], [.93, 'rgba(255,215,130,.3)'], [.97, 'rgba(130,255,205,.42)'], [1, 'rgba(165,215,255,.9)']].forEach(s => q.addColorStop(s[0], s[1])); D.dot(g, x, y, R, q);
    /* bands of color that drift slowly, because the film is not equally thick everywhere */
    g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; const b = w * .22, X = Math.cos(b) * R, Y = Math.sin(b) * R;
    [[.9, .17, .34], [.72, .14, .13], [.5, .2, .07]].forEach(([k, l, a], i) => { const s = i % 2 ? -1 : 1; g.beginPath(); g.ellipse(x + R * .05 * Math.sin(w * .4 + i), y + R * .06 * Math.cos(w * .33 + i * 2), R * k, R * k * (1 - .05 * i), b * s, 0, TAU); g.strokeStyle = D.fade(g, x - X * s, y - Y, x + X * s, y + Y, ['rgba(255,90,170,' + a + ')', 'rgba(255,205,90,' + a + ')', 'rgba(90,255,180,' + a + ')', 'rgba(90,170,255,' + a + ')', 'rgba(190,110,255,' + a + ')']); g.lineWidth = R * l; g.stroke(); }); g.restore();
    /* two windows mirror in it, once on the front and once, upside down, on the back */
    g.save(); g.lineCap = 'round'; [[.72, 3.62, 4.12, .12, .62], [.82, .5, .92, .07, .3]].forEach(([k, a1, a2, l, a]) => { g.beginPath(); g.arc(x, y, R * k, a1, a2); g.strokeStyle = 'rgba(255,255,255,' + a + ')'; g.lineWidth = Math.max(1, R * l); g.stroke(); }); g.restore();
  };

  /* ---------- glass ---------- a tube of glass along a line of points, r = half its width. fill: what is in it. o.open: no lines across the ends */
  U.pipe = (g, pts, r, fill) => {
    const go = (c, w) => { g.beginPath(); pts.forEach((p, i) => i ? (i < pts.length - 1 ? g.arcTo(p[0], p[1], pts[i + 1][0], pts[i + 1][1], r * 1.7) : g.lineTo(p[0], p[1])) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }; g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
    go('rgba(206,221,255,.85)', 2 * r + 3.4); go('#0a0e1a', 2 * r); if (fill) go(fill, 2 * r); go('rgba(170,200,255,.12)', 2 * r); g.translate(0, -r * .5); go('rgba(255,255,255,.2)', Math.max(1, r * .24)); g.restore();
  };

  /* ---------- liquids ---------- name, color, density in kg/m^3, surface tension in N/m against air (at 20 \u00b0C) */
  U.SKIN = { water: { n: 'Water', c: '#3aa0e6', rho: 1000, y: .0728, k: 1 }, alcohol: { n: 'Alcohol', c: '#45c9b0', rho: 790, y: .0223, k: 1 }, mercury: { n: 'Mercury', c: '#b9c0d2', rho: 13600, y: .465, k: -.766 } }; /* k: 1 when it clings to the glass completely, for mercury the cosine of 140 degrees */
  U.SOAP = .037;
  /* Liquids that flow: name, color, density in kg/m^3, viscosity in mPa s at 20 degrees, and how the viscosity changes with the temperature t in degrees Celsius: the number that is written there is a, in exp(a / (t + b)).
     The values fit measured ones: water 0.28 at 100 degrees, motor oil about 2,000 at -10 and 10 at 100 degrees, honey about 1,000 at 40 degrees (honey varies a lot). */
  U.FLOW = { water: { n: 'Water', c: '#3aa0e6', rho: 1000, v20: 1, a: 570.6, b: 133.15 }, mercury: { n: 'Mercury', c: '#b9c0d2', rho: 13600, v20: 1.55, a: 300, b: 273 }, olive: { n: 'Olive oil', c: '#cdbb45', rho: 920, v20: 84, a: 3042, b: 236.9 }, motor: { n: 'Motor oil', c: '#b8701f', rho: 880, v20: 200, a: 1084.3, b: 114.8 }, honey: { n: 'Honey', c: '#f0a51c', rho: 1420, v20: 10000, a: 1207.5, b: 72.9 }, blood: { n: 'Blood', c: '#d32f3c', rho: 1050, v20: 3, a: 0, b: 1 } };
  U.eta = (k, t) => { const q = U.FLOW[k]; return q.v20 * Math.exp(q.a / ((t == null ? 20 : t) + q.b) - q.a / (20 + q.b)); };

  /* ---------- red blood cells ----------
     A disc with a dent on both sides. q = 0: seen from the edge, q = 1: seen from above. The outline follows the measured shape of a cell. Every view is painted once and then only copied. */
  const VIEWS = 14, views = [], S = 120, paintCell = q => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), R = 46, edge = x => { const c = Math.sqrt(Math.max(0, 1 - x * x)), t = c * (.104 + 1.0014 * x * x - .5615 * x ** 4); return R * Math.sqrt((q * c) ** 2 + t * t * (1 - q * q)); }; cv.width = cv.height = S; g.translate(S / 2, S / 2);
    g.beginPath(); for (let i = 0; i <= 60; i++) { const x = Math.cos(Math.PI * i / 60); g.lineTo(x * R, -edge(x)); } for (let i = 60; i >= 0; i--) { const x = Math.cos(Math.PI * i / 60); g.lineTo(x * R, edge(x)); } g.closePath();
    const f = g.createRadialGradient(-R * .35, -R * .5 * q - R * .12, R * .05, 0, 0, R * 1.05); f.addColorStop(0, '#ff8a7a'); f.addColorStop(.35, '#e8323c'); f.addColorStop(.8, '#a5101f'); f.addColorStop(1, '#5d0711'); g.fillStyle = f; g.fill(); g.save(); g.clip();
    if (q > .2) { const a = R * .56, b = a * q, d = g.createRadialGradient(0, -.12, .05, 0, 0, 1); d.addColorStop(0, 'rgba(70,0,12,' + .72 * q + ')'); d.addColorStop(.55, 'rgba(90,0,14,' + .5 * q + ')'); d.addColorStop(1, 'rgba(120,0,18,0)'); g.save(); g.scale(a, b); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); g.beginPath(); g.ellipse(0, 0, a * .92, b * .92, 0, .25, Math.PI - .25); g.strokeStyle = 'rgba(255,170,150,' + .38 * q + ')'; g.lineWidth = 3; g.stroke(); }
    g.beginPath(); g.ellipse(0, 0, R * .9, Math.max(6, edge(0) * .86), 0, Math.PI * 1.08, Math.PI * 1.62); g.strokeStyle = 'rgba(255,225,215,.42)'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke(); g.restore(); return cv;
  };
  /* A cell with its middle at (x, y) and the radius r. a: how it is turned in the picture (radians), q: 0 to 1, from the edge or from above */
  U.cell = (g, x, y, r, a, q, alpha) => { const i = Math.round(lim(q, 0, 1) * (VIEWS - 1)), cv = views[i] || (views[i] = paintCell(i / (VIEWS - 1))), s = r * S / 46; g.save(); g.translate(x, y); g.rotate(a || 0); if (alpha != null) g.globalAlpha *= alpha; g.drawImage(cv, -s / 2, -s / 2, s, s); g.restore(); };

  /* ---------- a hiss, for a liquid that swirls ---------- set(volume 0 to 1) has to be called again and again: without that it fades away by itself, for example when the picture leaves the screen */
  U.hiss = () => {
    let c = null, out = null; return {
      set(vol) {
        try {
          if (!c) { if (!(vol > 0)) return; c = new (window.AudioContext || window.webkitAudioContext)(); const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), r = L.rng(7), s = c.createBufferSource(), f = c.createBiquadFilter(); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .5; out = c.createGain(); out.gain.value = 0; s.connect(f); f.connect(out); out.connect(c.destination); s.start(); }
          if (c.state === 'suspended') c.resume(); const t = c.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(lim(vol, 0, 1) * .1, t, .07); out.gain.setTargetAtTime(0, t + .4, .07);
        } catch (e) { /* no sound on this device */ }
      },
      off() { if (c) { try { c.close(); } catch (e) { /* already closed */ } } c = out = null; }
    };
  };

  /* ---------- the picture on the front page ----------
     A vessel that branches twice, with blood cells on their way. Each branch has 0.794 times the radius of the vessel it comes from: this is how real vessels divide, r^3 = r1^3 + r2^3. So the blood gets a little slower with every branch, and near the wall it is slowest.
     Every place depends only on the time, so the still picture for the list of chapters is one moment of the same film. */
  const NODE = { a: [-.09, .56], b: [.29, .5], c: [.56, .27], d: [.57, .75], e: [1.09, .1], f: [1.09, .4], k: [1.09, .63], m: [1.09, .93] }, LINK = [['a', 'b', 1], ['b', 'c', .794], ['b', 'd', .794], ['c', 'e', .63], ['c', 'f', .63], ['d', 'k', .63], ['d', 'm', .63]], WAYS = [[0, 1, 3], [0, 1, 4], [0, 2, 5], [0, 2, 6]];
  let map = null; const chart = (w, h, R) => {
    if (map && map.w === w && map.h === h) return map; const seg = LINK.map(([p, q, k]) => { const A = NODE[p], B = NODE[q], pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26, v = 1 - u, c = (B[0] - A[0]) * .5, x = v ** 3 * A[0] + 3 * v * v * u * (A[0] + c) + 3 * v * u * u * (B[0] - c) + u ** 3 * B[0], y = v ** 3 * A[1] + 3 * v * v * u * A[1] + 3 * v * u * u * B[1] + u ** 3 * B[1]; pts.push([x * w, y * h]); } return { pts, r: R * k }; }); LINK.forEach(([p], i) => { const from = LINK.findIndex(l => l[1] === p); seg[i].rs = seg[i].pts.map((_, j) => from < 0 ? seg[i].r : seg[from].r + (seg[i].r - seg[from].r) * U.ease(j / 12)); }); LINK.forEach(([p], i) => { const o = seg[LINK.findIndex(l => l[1] === p)]; seg[i].line = (o ? o.pts.slice(22, 26).map((q, j) => [q[0], q[1], o.rs[22 + j]]) : []).concat(seg[i].pts.map((q, j) => [q[0], q[1], seg[i].rs[j]])); }); /* line: begins a little inside the vessel it comes from, so that no gap shows */
    const ways = WAYS.map(l => { const p = []; let s = 0; l.forEach((i, n) => seg[i].pts.forEach((q, j) => { if (n && !j) return; if (p.length) s += Math.hypot(q[0] - p[p.length - 1][0], q[1] - p[p.length - 1][1]); p.push([q[0], q[1], s, seg[i].rs[j]]); })); return { p, len: s }; }); return map = { w, h, seg, ways };
  };
  const blood = (g, w, h, t, o) => {
    const R = Math.min(h * (o.cover ? .17 : .135), w * .11), m = chart(w, h, R), rc = R * (o.cover ? .36 : .33), n = o.cover ? 56 : o.sm ? 70 : 108, still = L.calm(), T = still ? 6 : t, beat = T - .16 * Math.sin(T * 5.6), rnd = L.rng(9), tube = (k, plus, c) => { /* all branches in one shape, so that no seam shows where they meet */ g.beginPath(); m.seg.forEach(({ line: S }) => { const a = [], b = []; S.forEach((q, i) => { const p = S[Math.max(0, i - 1)], n = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, z = q[2] * k + plus, x = -(n[1] - p[1]) / l * z, y = (n[0] - p[0]) / l * z; a.push([q[0] + x, q[1] + y]); b.push([q[0] - x, q[1] - y]); }); a.concat(b.reverse()).forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); }); g.fillStyle = c; g.fill(); };
    g.fillStyle = '#07070d'; g.fillRect(0, 0, w, h); U.light(g, w, h, w * .34, h * .5, [190, 30, 50], .34); U.light(g, w, h, w * .9, h * .3, [90, 40, 130], .18); const dots = L.rng(3); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (o.cover ? 10 : 22); i++) { const x = dots() * w, y = dots() * h, q = R * (.25 + dots() * .8); D.glow(g, x, y, q, [200, 60, 80], .1 + .1 * dots()); } g.restore();
    /* the walls first, then the inside, so that the branches open into each other */
    [[1, 9, 'rgba(255,70,90,.09)'], [1, 5, 'rgba(255,90,105,.14)'], [1, 2.4, '#e98a8c'], [1, 0, '#3f0913'], [.82, 0, 'rgba(116,16,32,.6)'], [.56, 0, 'rgba(164,28,46,.45)'], [.26, 0, 'rgba(214,60,72,.24)']].forEach(q => tube(...q));
    const list = []; for (let i = 0; i < n; i++) { const way = m.ways[i % 4], off = (rnd() * 2 - 1) * .74, z = rnd(), v = R * (o.sm ? .95 : .8) * (1 - .62 * off * off), len = way.len, s = (rnd() * len + v * beat) % len, a0 = rnd() * TAU, spin = (rnd() - .5) * 1.1, q0 = rnd() * TAU; list.push({ way, off, z, s, a: a0 + spin * T, q: .68 + .32 * Math.sin(q0 + T * (.4 + spin * .5)), big: i === 7 || i === 40 }); }
    list.sort((a, b) => a.z - b.z).forEach(c => { const p = c.way.p; let i = 1; while (i < p.length - 1 && p[i][2] < c.s) i++; const A = p[i - 1], B = p[i], u = (c.s - A[2]) / (B[2] - A[2] || 1), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, r = A[3] + (B[3] - A[3]) * u, x = A[0] + dx * u - dy / l * c.off * r, y = A[1] + dy * u + dx / l * c.off * r, s = rc * (.8 + .34 * c.z); if (c.big) { const f = g.createRadialGradient(x - s * .4, y - s * .4, s * .1, x, y, s * 1.45); f.addColorStop(0, '#fbf6ff'); f.addColorStop(.5, '#cdbfe6'); f.addColorStop(1, '#75639c'); D.dot(g, x, y, s * 1.4, f); D.dot(g, x + s * .2, y + s * .1, s * .62, 'rgba(110,84,160,.5)'); return; } U.cell(g, x, y, s, c.a, c.q, .5 + .5 * c.z); });
    /* light on the glassy wall, and edges that melt into the dark page */
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.beginPath(); m.seg.forEach(s => s.pts.forEach((q, i) => i ? g.lineTo(q[0], q[1] - s.rs[i] * .66) : g.moveTo(q[0], q[1] - s.rs[i] * .66))); g.strokeStyle = 'rgba(255,190,190,.1)'; g.lineWidth = R * .16; g.stroke(); g.restore(); if (o.cover) return; const e = w * .08; g.fillStyle = D.fade(g, 0, 0, e, 0, ['#07070d', 'rgba(7,7,13,0)']); g.fillRect(0, 0, e, h); g.fillStyle = D.fade(g, w - e * 1.6, 0, w, 0, ['rgba(7,7,13,0)', '#07070d']); g.fillRect(w - e * 1.6, 0, e * 1.6 + 1, h); g.fillStyle = D.fade(g, 0, h * .86, 0, h, ['rgba(7,7,13,0)', '#07070d']); g.fillRect(0, h * .86, w, h * .14 + 1);
  };

  L.unit({
    id: 'chapter-12', c: 12, title: 'Fluids in the Body and in Machines',
    lead: 'Why does a small soap bubble vanish into a big one, why is the cuff on your upper arm, and why does a blood vessel with half the radius carry only a sixteenth of the blood? In six short stops you play with bubbles, honey, ink and blood cells. At the end you run a human heart.',
    groups: [
      { title: 'Skin and pressure', ids: ['skin', 'cuff'] },
      { title: 'Slow and fast flow', ids: ['honey', 'artery', 'swirl', 'spread', 'finale'] }
    ],
    formulas: [
      { title: 'The skin of a liquid', rows: [
        ['*P* = ' + F('4*\u03b3*', '*r*'), 'Extra pressure inside a soap bubble with the radius *r*. *\u03b3* is the surface tension.'],
        ['*P* = ' + F('2*\u03b3*', '*r*'), 'The same for a drop, or for an air bubble under water. They have only one surface.'],
        ['*h* = ' + F('2*\u03b3*', '*\u03c1gr*'), 'How high a liquid climbs in a thin tube, if it clings to the wall completely.'],
        ['*F* = 2*\u03b3L*', 'The most that the skin can carry along a needle with the length *L*.']] },
      { title: 'Pressure in the body', rows: [
        ['*P* = *\u03c1gh*', 'How much the pressure changes over a height *h*. 10 cm of blood: 7.7 mmHg. Solved for the height: *h* = *P*/(*\u03c1g*).'],
        ['1 mmHg = 133 Pa', 'The pressure under 1 mm of mercury. 1 kPa = 1,000 Pa.'],
        ['*F* = *PA*', 'The force of a pressure on an area. 1 cm^{2} = 0.0001 m^{2}.']] },
      { title: 'Friction inside a liquid', rows: [
        ['*F* = ' + F('*\u03b7vA*', '*d*'), 'Force that pulls a plate with the area *A* at the speed *v* over a film with the thickness *d*. *\u03b7* is the viscosity. Solved for it: *\u03b7* = *Fd*/(*vA*).'],
        ['1 mPa\u00b7s = 0.001 Pa\u00b7s', 'The unit for the viscosity.']] },
      { title: 'Flow through a tube', rows: [
        ['*Q* = ' + F('*\u03c0* \u0394*P* *r*^{4}', '8*\u03b7L*'), 'Poiseuille\u2019s law for a smooth flow. *Q* is the volume that passes each second, \u0394*P* the difference in pressure, *L* the length of the tube.'],
        ['*Q* = ' + F('*V*', '*t*'), 'Flow is volume divided by time. Solved for the time: *t* = *V*/*Q*.'],
        ['*Q* = ' + F('\u0394*P*', '*R*'), 'Flow is pressure difference divided by resistance. Solved for the pressure: \u0394*P* = *QR*.'],
        ['*R* = ' + F('8*\u03b7L*', '*\u03c0* *r*^{4}'), 'Resistance of a tube. Half the radius, 16 times the resistance.']] },
      { title: 'Smooth or swirling', rows: [
        ['*N*_{R} = ' + F('2*\u03c1vr*', '*\u03b7*'), 'Reynolds number for a pipe. Below 2,000 smooth, above 3,000 turbulent. Solved for the speed: *v* = *N*_{R}*\u03b7*/(2*\u03c1r*).']] },
      { title: 'Things that sink slowly', rows: [
        ['*v* = ' + F('2*r*^{2}*g* (*\u03c1*_{ball} \u2212 *\u03c1*_{liquid})', '9*\u03b7*'), 'Terminal speed of a small ball. In a centrifuge, put the number of times that gravity is stronger in front of *g*.'],
        ['*F* = 6*\u03c0\u03b7rv*', 'Stokes\u2019 law: the drag on a small, slow ball.']] },
      { title: 'Things that spread', rows: [
        ['*x* = \u221a(2*Dt*)', 'Typical distance after the time *t*. *D* is the diffusion constant.'],
        ['*t* = ' + F('*x*^{2}', '2*D*'), 'The same, solved for the time. Twice the distance, four times the time.']] },
      { title: 'The heart', rows: [
        ['flow = beats per minute \u00d7 blood per beat', 'At rest about 5.0 L each minute.'],
        ['pressure = flow \u00d7 resistance', 'The average pressure in the large arteries is about 93 mmHg.'],
        ['power = pressure \u00d7 flow', 'In watts, with the pressure in pascals and the flow in m^{3}/s. 1 L = 0.001 m^{3}.']] },
      { title: 'Surface tension *\u03b3* in N/m, at 20 \u00b0C', rows: [
        ['water', '0.0728'], ['soapy water', '0.0370'], ['alcohol', '0.0223'], ['mercury', '0.465']] },
      { title: 'Viscosity *\u03b7* in mPa\u00b7s, at 20 \u00b0C', rows: [
        ['water', '1.00'], ['mercury', '1.55'], ['blood in the body', 'about 3'], ['olive oil', '84'], ['motor oil', '200'], ['glycerin', '1,500'], ['honey', 'about 10,000']] },
      { title: 'Density *\u03c1* in kg/m^{3}', rows: [
        ['water', '1,000'], ['blood', '1,050'], ['alcohol', '790'], ['olive oil, motor oil', '920, 880'], ['glycerin, honey', '1,260, 1,420'], ['sand, steel', '2,650, 7,800'], ['mercury', '13,600']] },
      { title: 'Diffusion constant *D* in m^{2}/s', rows: [
        ['oxygen in air', '1.8 \u00d7 10^{\u22125}'], ['a scent in air', 'about 1 \u00d7 10^{\u22125}'], ['oxygen in water', '1.0 \u00d7 10^{\u22129}'], ['glucose in water', '6.7 \u00d7 10^{\u221210}'], ['ink or sugar in water', 'about 5 \u00d7 10^{\u221210}']] },
      { title: 'Free fall', rows: [['*g*', '9.80 m/s^{2}. The weight of a thing is *w* = *mg*.']] }
    ],

    /* What the student measured, for the report: the flow through the tube, the blood pressures, the infusion. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, own = (title, ...rest) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), ...rest));
      const read = kept('cuff', 'lab1').read || {}, NAME = { ana: 'Ana', ben: 'Ben', cora: 'Cora' }, rows = Object.keys(read).filter(k => / up$|^\w+$/.test(k)).sort().map(k => [NAME[k.split(' ')[0]], / up$/.test(k) ? 'straight up' : 'hanging down', read[k][0] + ' mmHg', read[k][1] + ' mmHg']); if (rows.length) own('Blood pressures that I read', L.table('Blood pressures that I read', ['Person', 'Upper arm', 'Upper value', 'Lower value'], rows));
      if (U.pipeBook) { U.pipeBook.four = true; L.notebookReport(host, U.pipeBook, kept('artery', 'lab1').pts, 'My flow through a tube'); }
      const d = kept('finale', 'lab2'), o = d.order, T = d.t || {}; if (o && T.calc) { const n = o[0] * 20 / (o[1] * 60); own('My infusion', el('p', { html: L.mk('The order was ' + L.fix(o[0], 0) + ' mL in ' + o[1] + ' hours. With 20 drops for each mL that makes <b>' + L.fix(n, 1) + ' drops each minute</b>.' + (T.set && d.got ? ' I set the clamp and counted ' + d.got + ' drops in 15 seconds, which is ' + 4 * d.got + ' each minute.' : '')) })); }
    },

    hero(host) { L.scene(host, { at: 6, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'Red blood cells stream through a blood vessel that branches twice. A white blood cell is among them.', draw: (g, w, h, t) => blood(g, w, h, t, { sm: w < 480 }) }); },
    /* a picture without words, for the list of chapters */
    cover(g, w, h) { const keep = map; map = null; blood(g, w, h, 6, { cover: true }); map = keep; }
  });
})();
