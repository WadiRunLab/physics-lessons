/* Chapter 19: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   The things that belong to voltage are here too: its colors, lines of equal voltage, the landscape, small charges, plates and a battery. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* what the stops of this lesson share. K in N m^2/C^2, EPS in F/m, E0 = charge of one electron or proton in C, ME = mass of an electron in kg, AIR = the field in V/m at which dry air lets a spark through */
  const U = L.c19 = { K: L.k.ke, EPS: 8.85e-12, E0: L.k.e, ME: L.k.me, AIR: 3.0e6 };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /* a number with its sign: +2.0, \u22122.0, 0 */
  U.sign = (x, dec) => { const s = L.fix(x, dec == null ? 1 : dec); return +x.toFixed(dec == null ? 1 : dec) > 0 ? '+' + s : s; };
  /* Two mistakes with nearly the same number would hide each other. Then other numbers are drawn. */
  U.twins = l => l.some((a, i) => l.some((b, j) => j > i && Math.abs(a - b) < .025 * Math.abs(a)));
  /* 7.08e-10\u00a0F becomes 708\u00a0pF: the prefix that keeps the number between 1 and 999 */
  U.si = (x, unit, n) => { const r = +Math.abs(x).toPrecision(n || 3), p = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, '\u00b5'], [1e-9, 'n'], [1e-12, 'p']].find(q => r >= q[0] * .99999) || [1e-12, 'p']; return x ? L.num(x / p[0], n) + '\u00a0' + p[1] + unit : '0\u00a0' + unit; };

  /* ---------- the color of a voltage ----------
     u from \u22121 to 1: low is blue, zero is gray, high is orange and red. The number always stands next to it. */
  const HUE = [[-1, 62, 126, 255], [-.45, 92, 178, 255], [0, 168, 175, 208], [.45, 255, 190, 104], [1, 255, 98, 70]];
  U.hue = u => { u = lim(u, -1, 1); let i = 1; while (HUE[i][0] < u) i++; const a = HUE[i - 1], b = HUE[i], t = (u - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * t)); };
  U.css = (c, a) => 'rgba(' + c.join(',') + ',' + (a == null ? 1 : a) + ')';
  const light = U.light = (g, f) => { g.globalCompositeOperation = 'lighter'; f(); g.globalCompositeOperation = 'source-over'; };

  /* ---------- lines of equal voltage ----------
     First the voltage f(x, y) at the corners of a net over box = [x0, y0, x1, y1], once for all that is drawn from it. */
  U.net = (f, box, nx, ny) => { const [x0, y0, x1, y1] = box, v = new Float64Array((nx + 1) * (ny + 1)); for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v[k++] = f(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny); return { box, nx, ny, v }; };
  /* Then the lines: for each level a list of lines, and each line is a list of points. */
  U.iso = (net, levels) => {
    const { box: [x0, y0, x1, y1], nx, ny, v } = net, m = nx + 1, dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    return levels.map(l => {
      /* where the level crosses an edge of the net. An edge has the number of its first corner, doubled, plus 1 if it runs in y */
      const at = new Map(), next = new Map(), link = (a, b) => [[a, b], [b, a]].forEach(([p, q]) => { const s = next.get(p); s ? s.push(q) : next.set(p, [q]); });
      const edge = (i, j, up) => { const c = j * m + i, k = c * 2 + up, a = v[c], b = v[up ? c + m : c + 1]; if ((a < l) === (b < l)) return -1; if (!at.has(k)) { const u = (l - a) / (b - a); at.set(k, [x0 + (i + (up ? 0 : u)) * dx, y0 + (j + (up ? u : 0)) * dy]); } return k; };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const e = [edge(i, j, 0), edge(i + 1, j, 1), edge(i, j + 1, 0), edge(i, j, 1)], c = e.filter(k => k >= 0); if (c.length === 2) link(c[0], c[1]);
        else if (c.length === 4) { const k = j * m + i, same = (v[k] < l) === ((v[k] + v[k + 1] + v[k + m] + v[k + m + 1]) / 4 < l); link(e[0], e[same ? 1 : 3]); link(e[2], e[same ? 3 : 1]); } /* a pass between two hills */
      }
      const out = [], used = new Set(), walk = k => { const p = [at.get(k)]; let c = k, n; used.add(k); while ((n = next.get(c).find(q => !used.has(q))) != null) { used.add(n); p.push(at.get(n)); c = n; } if (p.length > 2 && next.get(c).includes(k)) p.push(p[0]); return p; };
      next.forEach((s, k) => { if (s.length === 1 && !used.has(k)) out.push(walk(k)); }); next.forEach((s, k) => { if (!used.has(k)) out.push(walk(k)); }); return out;
    });
  };
  /* one such line as a thread of light */
  U.thread = (g, p, c, w, a) => { if (p.length < 2) return; a = a == null ? 1 : a; light(g, () => { g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); [[5, .07], [2.4, .16], [1, .85]].forEach(([k, b]) => { g.strokeStyle = U.css(c, b * a); g.lineWidth = w * k; g.stroke(); }); g.lineCap = 'butt'; }); };

  /* On a map, max is the voltage with the full color. Small voltages get a little more color than their share, so that they can be told apart. */
  U.heat = (v, max) => U.hue(Math.sign(v) * 1.1 * (Math.abs(v) / max) ** .8);
  /* the ground at a voltage: dark near zero, glowing near the charges */
  U.ground = (v, max) => { const k = .07 + .6 * lim(Math.abs(v) / max, 0, 1) ** .7; return U.heat(v, max).map((c, i) => c * k + [4, 6, 14][i]); };

  /* ---------- voltage as a landscape ----------
     A net of voltages as mountains and pits. o: P(x, y, v) = the place in the picture, max = the voltage that glows fully, levels = the lines to draw, bold = levels that are drawn brighter, tall = height of one volt in the units of the box (for the light on the slopes), w = width of the lines, dim = how bright the lines are, edge = the part at the rim that dissolves into the dark (0 to 1), back = the color of that dark.
     y grows toward the back. It is drawn from the back to the front, so a near slope hides what is behind it. */
  U.land = (g, net, o) => {
    const { box: [x0, y0, x1, y1], nx, ny, v } = net, m = nx + 1, p = []; for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) p.push(o.P(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, v[k]));
    const all = o.levels.map(l => [l, U.heat(l, o.max).map(c => Math.round(c + (255 - c) * .3)), (o.bold || []).includes(l)]), W = o.w || 1.3, R = (o.tall || 0) * nx / (x1 - x0) / 2, Q = (o.tall || 0) * ny / (y1 - y0) / 2, bk = o.back || [0, 0, 0], rim = (i, n) => o.edge ? lim(Math.min(i + .5, n - i - .5) / n / o.edge, 0, 1) : 1; g.lineJoin = 'round';
    const cell = (i, j) => { const k = j * m + i, c = [k, k + 1, k + m + 1, k + m]; return [c.map(n => p[n]), c.map(n => v[n]), rim(i, nx) * rim(j, ny)]; };
    const fill = j => { for (let i = 0; i < nx; i++) {
      const [q, z, fade] = cell(i, j), a = R * (z[1] + z[2] - z[0] - z[3]), b = Q * (z[2] + z[3] - z[0] - z[1]), s = fade * (.3 + .7 * Math.max(0, (.62 * a + .3 * b + .72) / Math.sqrt(1 + a * a + b * b)) / .72); /* the light comes from the left, from the front and from above */
      g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (let n = 1; n < 4; n++) g.lineTo(q[n][0], q[n][1]); g.closePath(); g.fillStyle = g.strokeStyle = 'rgb(' + U.ground((z[0] + z[1] + z[2] + z[3]) / 4, o.max).map((c, i) => Math.round(Math.min(255, c * s + bk[i] * (1 - fade)))).join(',') + ')'; g.lineWidth = .8; g.fill(); g.stroke();
    } };
    /* the lines of a row are drawn one row late, or the ground in front would cut into them */
    const ink = j => { if (j < ny) for (let i = 0; i < nx; i++) { const [q, z, fade] = cell(i, j), lo = Math.min(...z), hi = Math.max(...z); if (fade < .05 || hi <= lo) continue; g.globalAlpha = fade; for (const [l, h, big] of all) { if (l < lo || l > hi) continue; const r = []; for (let n = 0; n < 4; n++) { const a = z[n], d = z[(n + 1) % 4]; if ((a < l) !== (d < l)) { const u = (l - a) / (d - a), A = q[n], B = q[(n + 1) % 4]; r.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]); } } for (let n = 0; n + 1 < r.length; n += 2) { g.beginPath(); g.moveTo(...r[n]); g.lineTo(...r[n + 1]); g.strokeStyle = big ? '#fff' : U.css(h, o.dim || .8); g.lineWidth = big ? W * 1.9 : W; g.stroke(); } } } g.globalAlpha = 1; };
    for (let j = ny - 1; j >= 0; j--) { fill(j); ink(j + 1); } ink(0);
    g.globalAlpha = 1; g.lineJoin = 'miter';
  };
  /* Labels that keep clear of each other. put(text, [places], color, size, must) takes the first place that is free, with must the last one in any case. busy = boxes [x0, y0, x1, y1] that are taken */
  U.labels = (g, w, h) => {
    const busy = [], hits = a => busy.some(q => a[0] < q[2] && a[2] > q[0] && a[1] < q[3] && a[3] > q[1]);
    return { busy, hits, put(t, spots, c, s, must) { g.font = '700 ' + s + 'px ' + D.FONT; const m = g.measureText(t).width / 2 + 5, n = s * .62; for (let i = 0; i < spots.length; i++) { const x = lim(spots[i][0], m + 2, w - m - 2), y = lim(spots[i][1], n + 3, h - n - 3), r = [x - m, y - n, x + m, y + n]; if (hits(r) && !(must && i === spots.length - 1)) continue; busy.push(r); D.text(g, t, x, y, { a: 'center', s, b: 700, c, halo: '#05060c' }); return true; } return false; } };
  };

  /* ---------- charges and things that carry them ---------- */
  /* One small charge with its sign. a = how clearly it shows, glow = how much light it gives */
  U.sig = (g, x, y, r, q, a, glow) => { a = a == null ? 1 : a; if (a < .02) return; if (glow) light(g, () => D.glow(g, x, y, r * 3, q > 0 ? [255, 84, 70] : [80, 150, 255], .5 * a * glow)); g.save(); g.globalAlpha *= a; D.dot(g, x, y, r, q > 0 ? '#e5493d' : '#3a7cf0'); const k = r * .54, t = Math.max(1.1, r * .28); D.line(g, x - k, y, x + k, y, '#fff', t); if (q > 0) D.line(g, x, y - k, x, y + k, '#fff', t); g.restore(); };
  /* A flat metal plate seen from the side, tinted by its voltage (c = [r, g, b]) */
  U.plate = (g, x, y, w, t, c) => { D.box(g, x, y, w, t, t * .3, D.fade(g, 0, y, 0, y + t, ['#f2f4fb', '#a3a9c0', '#4a4f66'])); g.save(); g.globalAlpha = .3; D.box(g, x, y, w, t, t * .3, U.css(c)); g.restore(); };
  /* A battery that stands upright, plus on top. (x, y) = the middle of its bottom, w wide, h tall */
  U.cell = (g, x, y, w, h, name) => {
    const t = y - h, cap = h * .07, body = () => { g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2, t + cap, w, h - cap, w * .13); else g.rect(x - w / 2, t + cap, w, h - cap); }; D.box(g, x - w * .17, t, w * .34, cap + 4, 2, D.fade(g, x - w * .17, 0, x + w * .17, 0, ['#7c8299', '#f1f3fa', '#8d93ab']));
    body(); g.fillStyle = D.fade(g, x - w / 2, 0, x + w / 2, 0, ['#161a30', '#434c75', '#7d88b8', '#39416a', '#12152a']); g.fill(); g.save(); body(); g.clip(); g.fillStyle = D.fade(g, x - w / 2, 0, x + w / 2, 0, ['#5e2f10', '#cf7c33', '#ffc68a', '#c87430', '#54290d']); g.fillRect(x - w / 2, t, w, h * .32); g.restore(); body(); g.strokeStyle = 'rgba(190,198,230,.55)'; g.lineWidth = 1; g.stroke();
    D.text(g, '+', x, t + h * .2, { a: 'center', s: Math.max(15, w * .44), b: 700, c: '#fff' }); D.text(g, '\u2212', x, y - h * .1, { a: 'center', s: Math.max(15, w * .44), b: 700, c: '#fff' }); if (name) D.text(g, name, x, y - h * .39, { a: 'center', s: Math.max(13, Math.min(17, w * .36)), b: 700, c: '#fff', max: w - 4 });
  };
  /* a wire along some points, in the color of its voltage */
  U.wire = (g, p, c, w) => { D.path(g, p, '#0b0d18', (w || 3) + 2.5); D.path(g, p, U.css(c), w || 3); D.path(g, p, 'rgba(255,255,255,.28)', Math.max(1, (w || 3) * .3)); };
  /* A spark from one point to another, always the same for the same number k. a = how bright (it only fades, it never flickers) */
  U.bolt = (g, x1, y1, x2, y2, k, a) => {
    if (a < .02) return; const r = L.rng(k * 131 + 7), len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(4, Math.round(len / 13)), nx = -(y2 - y1) / len, ny = (x2 - x1) / len, amp = Math.min(17, 4 + len * .07), p = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, o = i && i < n ? (r() - .5) * 2 * amp * Math.sin(Math.PI * u) ** .5 : 0; return [x1 + (x2 - x1) * u + nx * o, y1 + (y2 - y1) * u + ny * o]; });
    light(g, () => { D.glow(g, (x1 + x2) / 2, (y1 + y2) / 2, len * .7 + 34, [150, 140, 255], .4 * a); g.lineJoin = g.lineCap = 'round'; [[11, .1], [5, .25], [2, .95]].forEach(([w, b]) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.strokeStyle = 'rgba(' + (w < 3 ? '245,242,255' : '165,150,255') + ',' + b * a + ')'; g.lineWidth = w; g.stroke(); }); g.lineCap = 'butt'; });
  };
  /* A moving picture inside the text: what L.scene takes, and cap = the line below it, knob = a slider under it */
  U.movie = (host, o) => { const box = L.el('div', { style: 'background:#05060c;border-radius:9px' }), fig = L.el('figure', { class: 'fig' }, box); host.append(fig); const view = L.scene(box, o); if (o.knob) U.knob(fig, { ...o.knob, set: x => { o.knob.set(x); view.paint(); } }); if (o.cap) fig.append(L.el('figcaption', { html: L.mk(o.cap) })); return view; };
  /* A slider under a figure in the text. o: min, max, step, at, label, show(v) = the text beside it, set(v) */
  U.knob = (host, o) => { const el = L.el, out = el('output', {}), r = el('input', { type: 'range', min: o.min, max: o.max, step: o.step, value: o.at, 'aria-label': o.label, oninput: () => put() }), put = () => { const v = +r.value; r.style.setProperty('--at', 100 * (v - o.min) / (o.max - o.min) + '%'); out.textContent = o.show(v); r.setAttribute('aria-valuetext', out.textContent); o.set(v); }; host.append(el('div', { class: 'fig-ctl' }, r, out)); put(); };

  /* The outline of an upper body from the front. X and Y turn its units into places: x from -0.8 to 0.8, y from 0 at the neck to 1.05 at the hips */
  U.torso = (g, X, Y) => { const c = (...a) => g.bezierCurveTo(X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), X(a[4]), Y(a[5])), half = s => [[s * .17, -.02], [s * .15, .1, s * .3, .13, s * .52, .17], [s * .78, .2, s * .76, .34, s * .72, .5], [s * .66, .46, s * .58, .42, s * .56, .38], [s * .56, .56, s * .44, .64, s * .46, .78], [s * .47, .88, s * .54, .94, s * .54, 1.05]]; const l = half(-1), r = half(1); g.beginPath(); g.moveTo(X(l[0][0]), Y(l[0][1])); l.slice(1).forEach(q => c(...q)); g.lineTo(X(.54), Y(1.05)); for (let i = r.length - 1; i > 0; i--) { const e = r[i - 1].slice(-2), q = r[i]; c(q[2], q[3], q[0], q[1], e[0], e[1]); } g.closePath(); };

  L.unit({
    id: 'chapter-19', c: 19, title: 'Voltage and Capacitors',
    lead: 'Every battery has a number of volts on it. What does it tell you? In six short stops you carry charges uphill, make sparks, and draw a map of a landscape that nobody can see. Then you build a small store for charge that empties in an instant, and at the end it restarts the heart of a training dummy.',
    groups: [
      { title: 'The height of charges', ids: ['hill', 'plates', 'map'] },
      { title: 'A store that empties in an instant', ids: ['store', 'pairs', 'flash', 'finale'] }
    ],
    formulas: [
      { title: 'Voltage and energy', rows: [
        ['*V* = ' + F('energy', '*q*'), 'The voltage between two places: the energy for each coulomb of charge. 1 V = 1 J/C. The book writes \u0394*V* and calls it potential difference.'],
        ['energy = *qV*', 'What a charge *q* gains or loses between two places with the voltage *V* between them. Turned around: *q* = energy / *V*.'],
        ['*qV* = \u00bd*mv*^{2}', 'A charge that starts at rest and falls freely turns its stored energy into energy of motion.'],
        ['1 eV = 1.60 \u00d7 10^{\u221219}\u00a0J', 'One electron volt: the energy that one electron gets from one volt.']] },
      { title: 'Field between two plates', rows: [
        ['*E* = ' + F('*V*', '*d*'), 'The field between two flat plates: the voltage divided by the distance, in V/m. 1 V/m is the same as 1 N/C. Turned around: *V* = *Ed*, *d* = *V*/*E*.'],
        ['*F* = *qE*', 'The force on a charge *q* in the field.']] },
      { title: 'Voltage around charges', rows: [
        ['*V* = ' + F('*kQ*', '*r*'), 'The voltage at the distance *r* from a small charge *Q*, counted from far away. The book calls it electric potential. A minus charge gives a minus sign.'],
        ['*V* = *V*_{1} + *V*_{2}', 'The voltages of several charges add up as plain numbers, with their signs.'],
        ['*E* = ' + F('*kQ*', '*r*^{2}'), 'For comparison, the field at the same place. Here the distance is squared.']] },
      { title: 'Capacitors', rows: [
        ['*C* = ' + F('*Q*', '*V*'), 'Capacitance: the charge for each volt. 1\u00a0F (farad) = 1 C/V. Turned around: *Q* = *CV*, *V* = *Q*/*C*.'],
        ['*C* = *\u03ba\u03b5*_{0}' + F('*A*', '*d*'), 'Two plates with the area *A* at the distance *d*. *\u03ba* (kappa) is the dielectric constant of the filling.'],
        ['*C* = *C*_{1} + *C*_{2} + \u2026', 'In parallel, side by side. All have the same voltage.'],
        [F('1', '*C*') + ' = ' + F('1', '*C*_{1}') + ' + ' + F('1', '*C*_{2}') + ' + \u2026', 'In series, one behind the other. All have the same charge.'],
        ['*C* = ' + F('*C*_{1}*C*_{2}', '*C*_{1} + *C*_{2}'), 'The short form for two capacitors in series.'],
        ['energy = \u00bd*CV*^{2} = \u00bd*QV*', 'The energy in a charged capacitor.'],
        ['*C* = ' + F('2 \u00d7 energy', '*V*^{2}'), 'The capacitance that stores a certain energy at the voltage *V*.']] },
      { title: 'From earlier', rows: [
        ['*P* = ' + F('energy', 'time'), 'Power in watts: joules for each second. Turned around: time = energy / *P*.']] },
      { title: 'Constants', rows: [
        ['*k*', '8.99 \u00d7 10^{9}\u00a0N\u00b7m^{2}/C^{2}'],
        ['*\u03b5*_{0}', '8.85 \u00d7 10^{\u221212}\u00a0F/m'],
        ['*e*', '1.60 \u00d7 10^{\u221219}\u00a0C, the size of the charge of one electron or proton'],
        ['air lets a spark through', 'at about 3.0 \u00d7 10^{6}\u00a0V/m. That is 3,000 V for each millimeter.'],
        ['*\u03ba* of fillings', 'air 1.00, Teflon 2.1, paper 3.7, glass 5.6, water 80'],
        ['k, m, \u00b5, n, p', 'kilo is 10^{3}, milli is 10^{\u22123}, micro is 10^{\u22126}, nano is 10^{\u22129}, pico is 10^{\u221212}']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {};
      if (U.liftPaper) L.notebookReport(host, U.liftPaper, kept('hill', 'lab1').pts, 'My energy for each charge');
      const p = kept('store', 'lab1'), best = p.best && !(p.pts && p.pts.length > 3) ? p.best : p.pts; if (U.plateBook) L.notebookReport(host, U.plateBook, best, 'My charge on two plates');
      const f = kept('finale', 'lab1'), t = f.t || {}; if (f.job && t.cap) { const [E, V] = f.job, C = 2 * E / V / V; host.append(L.el('div', { class: 'own keep' }, L.el('h3', { text: 'My capacitor for the trainer' }), L.el('p', { html: L.mk('The trainer had to give ' + E + ' J at ' + L.fix(V, 2) + ' kV. I worked out the capacitance that it needs: <b>' + L.num(C) + '\u00a0\u00b5F</b>.' + (t.charge ? ' The charge that flows is ' + L.num(C * V) + ' mC.' : '') + (t.small ? ' For the small child, the trainer gives a quarter of the energy. So it has to be charged to only ' + L.fix(V / 2, 2) + ' kV.' : '')) }))); }
    },

    /* The front page: a landscape of light. Two hills and a pit of voltage, with charges that creep down the slopes and light that runs along the lines of equal voltage.
       The ground is drawn once for each size of the picture and then only copied. */
    hero(host) {
      const list = [[-14, 1, 1.55], [4, 11, .8], [16, -4, -1.35]], KQ = 899, f = (x, y) => list.reduce((s, [a, b, q]) => s + KQ * q / Math.max(3, Math.hypot(x - a, y - b)), 0), LV = [-300, -200, -140, -100, -70, -45, -25, -10, 0, 15, 30, 45, 60, 80, 105, 140, 190, 260, 360]; let ground = null, lines = [], paths = [], key = '';
      const make = (w, h, k) => {
        const S = w / 66, c = .62, s = .78, P = (x, y, v) => [w / 2 + x * S, h * .555 - y * S * c - v * .038 * S * s], X = 33, Y = Math.min(24, h * .5 / S / c), at = (x, y) => P(x, y, f(x, y)); ground = document.createElement('canvas'); ground.width = Math.round(w * k); ground.height = Math.round(h * k); const g = ground.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); U.land(g, U.net(f, [-X, -Y, X, Y], w < 480 ? 84 : 120, w < 480 ? 56 : 80), { P, max: 320, levels: LV, tall: .038, edge: .15, back: [7, 7, 13], w: w < 480 ? 1 : 1.3, dim: .85 });
        /* a place is hidden when the ground in front of it reaches higher in the picture */
        const seen = (x, y) => { const v = at(x, y)[1]; for (let b = y - .7; b > -Y; b -= .7) if (at(x, b)[1] < v - 1.5) return false; return Math.abs(x) < X * .8 && Math.abs(y) < Y * .78; };
        lines = U.iso(U.net(f, [-X, -Y, X, Y], 96, 64), LV.filter((l, i) => i % 2 === 0)).flatMap((ls, i) => ls.filter(p => p.length > 24).map(p => ({ hue: U.heat(LV[i * 2], 320), p: p.map(q => [...at(q[0], q[1]), seen(q[0], q[1])]) })));
        /* the way down from places around the two hills */
        const way = (x, y) => { const p = []; for (let i = 0; i < 520; i++) { const d = .05, a = (f(x + d, y) - f(x - d, y)) / 2 / d, b = (f(x, y + d) - f(x, y - d)) / 2 / d, n = Math.hypot(a, b); if (n < .08 || Math.abs(x) > X * .84 || Math.abs(y) > Y * .82 || Math.hypot(x - 16, y + 4) < 3.3) break; p.push([...at(x, y), seen(x, y)]); x -= a / n * .24; y -= b / n * .24; } return p; }; paths = []; [[-14, 1, 9], [4, 11, 6]].forEach(([a, b, n]) => { for (let i = 0; i < n; i++) { const t = (i + .35) * TAU / n, p = way(a + 3.3 * Math.cos(t), b + 3.3 * Math.sin(t)); if (p.length > 40) paths.push(p); } });
      };
      L.scene(host, {
        at: 6, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A landscape of light in the dark: two warm hills with plus charges on top, and a blue pit with a minus charge. Glowing lines connect places of equal height. Small plus charges creep down the slopes, most of them into the pit.',
        draw(g, w, h, t) {
          const k = Math.min(2.5, window.devicePixelRatio || 1), sm = w < 480; if (key !== w + 'x' + h) { key = w + 'x' + h; make(w, h, k); } D.stars(g, w, h * .4, sm ? 34 : 80, 'voltage'); g.drawImage(ground, 0, 0, w, h);
          light(g, () => { g.lineCap = 'round'; lines.forEach((l, i) => { const n = l.p.length, len = Math.min(26, n * .3), s0 = (t * (5 + i % 4) + i * 37) % n; for (let j = 0; j < len; j++) { const a = l.p[Math.floor(s0 + j) % n], b = l.p[(Math.floor(s0 + j) + 1) % n]; if (!a[2] || !b[2] || Math.hypot(a[0] - b[0], a[1] - b[1]) > 30) continue; g.strokeStyle = U.css(l.hue.map(c => Math.round(c + (255 - c) * .5)), .75 * Math.sin(Math.PI * j / len)); g.lineWidth = sm ? 1.8 : 2.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }); g.lineCap = 'butt'; });
          const R = (sm ? 3 : 3.2) * w / 66; list.forEach(([a, b, q]) => { const S = w / 66, v = f(a, b), x = w / 2 + a * S, y = h * .555 - b * S * .62 - v * .038 * S * .78; light(g, () => D.glow(g, x, y, R * 2.3, q > 0 ? [255, 90, 78] : [70, 140, 255], .45)); D.charge(g, x, y - R * .1, R * (.75 + .25 * Math.abs(q) / 1.5), q); });
          paths.forEach((p, i) => { const gap = 230, s0 = (t * 26 + i * 71) % gap; for (let s = s0; s < p.length; s += gap) { const n = Math.floor(s), a = p[n]; for (let j = 1; j < 26; j++) { const b = p[n - j], c = p[n - j + 1]; if (!b || !b[2] || !c[2]) break; D.line(g, b[0], b[1], c[0], c[1], 'rgba(255,196,140,' + (.55 * (1 - j / 26)).toFixed(3) + ')', sm ? 1.6 : 2.2); } if (!a[2]) continue; light(g, () => D.glow(g, a[0], a[1], sm ? 11 : 15, [255, 150, 110], .8)); U.sig(g, a[0], a[1], sm ? 4 : 5.5, 1); } });
        }
      });
    },
    /* a picture without words, for the list of lessons */
    cover(g, w, h) {
      const f = (x, y) => 899 / Math.max(h * .1, Math.hypot(x - w * .3, y - h * .5)) - 899 / Math.max(h * .1, Math.hypot(x - w * .7, y - h * .5)), top = f(w * .3, h * .5), n = U.net(f, [0, 0, w, h], 90, 56), dx = w / 90, dy = h / 56; for (let j = 0; j <= 56; j++) for (let i = 0; i <= 90; i++) { g.fillStyle = 'rgb(' + U.ground(n.v[j * 91 + i], top).map(Math.round).join(',') + ')'; g.fillRect((i - .5) * dx, (j - .5) * dy, dx + .6, dy + .6); }
      const LV = [.62, .4, .26, .16, .09, .035]; U.iso(n, LV.map(l => -l * top).concat(0, LV.map(l => l * top))).forEach((ls, i) => { const l = i < 6 ? -LV[i] : i === 6 ? 0 : LV[i - 7]; ls.forEach(p => U.thread(g, p, U.heat(l, .8).map(c => Math.round(c + (255 - c) * .3)), Math.max(1, h * .011))); }); D.charge(g, w * .3, h * .5, h * .1, 1); D.charge(g, w * .7, h * .5, h * .1, -1);
    }
  });
})();
