/* Chapter 21: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   Also what its experiments share: a solver for circuits, wires that show their voltage, parts, and a multimeter with two leads. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* GOLD: charge that moves, STILL: charge that stands still. RED and BLACK are the two leads of a meter. */
  const U = L.c21 = { GOLD: '#ffd36b', STILL: '#776f58', RED: '#e8493f', BLACK: '#8d97ba', clamp };

  /* ---------- numbers and problems ---------- */
  /* a current with its unit: 213 A, 4.19 A, 20.0 mA, 50.0 microamperes */
  U.amp = (I, n) => { const a = Math.abs(I); return a < 1e-9 ? '0 A' : a < 9.995e-4 ? L.num(I * 1e6, n) + ' \u00b5A' : a < .09995 ? L.num(I * 1e3, n) + ' mA' : L.num(I, n) + ' A'; };
  /* A maker of random problems in which every named mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = (make, gap) => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= (gap || .035) * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 90 && (q.traps || []).some((a, n) => near(a[0], q.ans) || q.traps.some((b, m) => m > n && near(a[0], b[0])))); return q;
  };

  /* ---------- circuits ----------
     Solves any circuit from the voltages of its nodes. n: how many nodes, node 0 is the zero. R: [a, b, ohms] for every resistor (Infinity is a gap), E: [minus, plus, emf, inner ohms] for every source.
     Gives { v: the voltage of every node, r: the current from a to b in every resistor, e: the current that every source drives out at plus }.
     Every node leaks an extremely small current to the zero, so a piece of wire that hangs free has a voltage, too. */
  U.solve = (n, R, E) => {
    const M = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i === j ? 1e-11 : 0)), put = (a, b, g) => { M[a][a] += g; M[b][b] += g; M[a][b] -= g; M[b][a] -= g; };
    R.forEach(([a, b, r]) => { if (isFinite(r)) put(a, b, 1 / r); }); E.forEach(([a, b, u, r]) => { put(a, b, 1 / r); M[b][n] += u / r; M[a][n] -= u / r; }); M[0] = M[0].map((_, j) => j ? 0 : 1);
    for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i && M[k][i]) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
    const v = M.map((q, i) => q[n] / q[i]); return { v, r: R.map(([a, b, r]) => isFinite(r) ? (v[a] - v[b]) / r : 0), e: E.map(([a, b, u, r]) => (u - v[b] + v[a]) / r) };
  };

  /* ---------- wires ----------
     A way is a line through points with round corners. at(d): the place after d pixels, [x, y, angle]. near(x, y): how far along the nearest place is. cut(a, b): the piece between two places. */
  U.way = (pts, r) => {
    const q = []; pts.forEach((p, i) => {
      const a = pts[i - 1], b = pts[i + 1]; if (!a || !b || !r) { q.push(p); return; } const m = Math.hypot(a[0] - p[0], a[1] - p[1]), n = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, m / 2, n / 2), s = [p[0] + (a[0] - p[0]) * k / m, p[1] + (a[1] - p[1]) * k / m], e = [p[0] + (b[0] - p[0]) * k / n, p[1] + (b[1] - p[1]) * k / n];
      for (let j = 0; j <= 7; j++) { const t = j / 7, u = 1 - t; q.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
    });
    const s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const len = s[s.length - 1];
    const at = d => { let i = 1; while (i < q.length - 1 && s[i] < d) i++; const a = q[i - 1], b = q[i], u = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    return { pts: q, len, at, cut: (a, b) => [at(a).slice(0, 2), ...q.filter((_, i) => s[i] > a && s[i] < b), at(b).slice(0, 2)],
      near(x, y) { let best = 1e9, d = 0; for (let i = 1; i < q.length; i++) { const [ax, ay] = q[i - 1], bx = q[i][0] - ax, by = q[i][1] - ay, n = bx * bx + by * by, u = n ? clamp(((x - ax) * bx + (y - ay) * by) / n, 0, 1) : 0, e = Math.hypot(ax + bx * u - x, ay + by * u - y); if (e < best) { best = e; d = s[i - 1] + u * Math.sqrt(n); } } return d; } };
  };
  /* The color of a voltage: blue for zero, violet halfway, red for the highest one. u from 0 to 1. a: how much of it is mixed into the dark glass of a wire */
  const COLD = [[58, 116, 232], [150, 86, 214], [255, 90, 58]], GLASS = [11, 13, 23];
  U.heat = (u, a) => { const k = clamp(u, 0, 1) * 2, i = k < 1 ? 0 : 1, c = COLD[i].map((v, j) => v + (COLD[i + 1][j] - v) * (k - i)); return 'rgb(' + c.map((v, j) => Math.round(GLASS[j] + (v - GLASS[j]) * (a == null ? 1 : a))).join(',') + ')'; };
  /* Wires as glass tubes to look into. list: pieces, each a way or a list of points, or [piece, color]. All edges are drawn first, so that junctions stay clean. */
  U.wires = (g, list, o) => { const w = (o || {}).w || 12, q = list.map(p => { const [k, c] = Array.isArray(p) && typeof p[1] === 'string' ? p : [p, '#1a2036']; return [k.pts || k, c]; }); q.forEach(k => D.path(g, k[0], '#8086a3', w)); q.forEach(k => D.path(g, k[0], '#0b0d17', w - 2.4)); q.forEach(k => D.path(g, k[0], k[1], w - 2.4)); };
  /* Charge that moves along a way, evenly spaced. off: how far the row has moved. o: gap, r, c, from, to */
  U.flow = (g, way, off, o) => { const gap = o.gap || 16, a = o.from || 0, b = o.to == null ? way.len : o.to, r = o.r || 3.2; for (let d = a + (((off - a) % gap) + gap) % gap; d < b; d += gap) { const [x, y] = way.at(d); D.dot(g, x, y, r, o.c || U.GOLD); D.dot(g, x - r * .3, y - r * .3, r * .35, 'rgba(255,255,255,.75)'); } };
  /* how fast the charge is drawn, in pixels per second: it follows the current, but 200 A must not be 1,000 times as fast as 0.2 A */
  U.speed = (I, k) => Math.sign(I) * (k || 11) * Math.sqrt(Math.abs(I));

  /* ---------- parts ---------- */
  /* draws f as if the wire were level, turned by a around (x, y) */
  U.turned = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
  /* a word that must stay inside the picture: it is moved until it fits between 5 and w - 5. Gives back [left, right]. */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.i ? 'italic ' : '') + (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = clamp(a === 'left' ? x : a === 'right' ? x - n : x - n / 2, 5, Math.max(5, w - 5 - n)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  /* a dark board that carries a circuit */
  U.board = (g, w, h) => D.box(g, 3, 3, w - 6, h - 6, 10, D.fade(g, 0, 0, 0, h, ['#131829', '#0b0e18']), '#2a3048', 1);
  /* warm light around a lamp, to be drawn before everything else */
  U.light = (g, x, y, r, on) => { if (on > .02) D.glow(g, x, y, r, [255, 190, 100], .24 * Math.min(1.2, on)); };
  /* cells in a row with plus on the left. (x, y) is the middle of the row, w and h the size of one cell */
  U.cells = (g, x, y, n, w, h) => { for (let i = 0; i < n; i++) { const a = x + (i - n / 2) * w, G = c => D.fade(g, 0, y - h / 2, 0, y + h / 2, c); D.box(g, a, y - h * .17, w * .12, h * .34, 1.5, '#d8dcea'); D.box(g, a + w * .07, y - h / 2, w * .92, h, 4, G(['#3a4060', '#99a0c4', '#4d5378', '#1c2034']), '#9ba1be', 1); D.box(g, a + w * .07, y - h / 2, w * .3, h, 4, G(['#8a4a18', '#ffc98a', '#cf7a30', '#5c2d0c'])); } };
  /* a lamp in its holder, standing on a wire at height y. r: radius of the glass, on: 0 to 1 */
  U.lamp = (g, x, y, r, on) => { D.box(g, x - r * .72, y - r * .32, r * 1.44, r * .92, 3, D.fade(g, 0, y - r * .32, 0, y + r * .6, ['#5c627e', '#2b2f44']), '#8a90ab', 1.1); D.bulb(g, x, y - r * 1.78, r, on); };
  /* A resistor in a level wire, l long and h high. o: name, c (its body), glow 0..1, s */
  U.res = (g, x, y, l, h, o) => { o = o || {}; if (o.glow > .02) D.glow(g, x, y, l * .95, [255, 110, 40], .6 * Math.min(1, o.glow)); const c = o.glow > .02 ? D.mixed(o.c || '#d9c69c', '#ff7a3c', Math.min(.75, o.glow * .75)) : o.c || '#d9c69c', hex = /^#/.test(c) ? c : '#' + c.match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join(''), G = q => D.fade(g, 0, y - h / 2, 0, y + h / 2, q); [-1, 1].forEach(k => D.box(g, x + k * l / 2 - (k > 0 ? h * .22 : 0), y - h * .4, h * .22, h * .8, 2, G(['#f0f2fa', '#a9afc6', '#5a5f77']))); D.box(g, x - l / 2 + h * .16, y - h / 2, l - h * .32, h, h * .3, G([D.shade(hex, .4), hex, D.shade(hex, -.4)]), D.shade(hex, -.55), 1); if (o.name) D.text(g, o.name, x, y + .5, { a: 'center', s: o.s || 14, b: 700, c: '#241a08', max: l - h * .5 }); };
  /* A knife switch in a level wire, l long, its hinge on the left. k: 0 open, 1 closed */
  U.knife = (g, x, y, l, k) => { const a = -.72 * (1 - k), hx = x - l / 2; [hx, x + l / 2].forEach(q => { D.box(g, q - 5, y - 9, 10, 18, 2, D.fade(g, 0, y - 9, 0, y + 9, ['#ffe0a3', '#c8934a', '#7a5320'])); }); g.save(); g.translate(hx, y); g.rotate(a); D.line(g, 0, 0, l + 3, 0, '#7a5320', 6.5); D.line(g, 0, -.6, l + 3, -.6, '#f2c47e', 3.6); D.box(g, l * .5, -6, l * .42, 12, 4, D.fade(g, 0, -6, 0, 6, ['#4a4f68', '#1b1d2b']), '#8a90ab', 1); g.restore(); D.dot(g, hx, y, 3.4, '#5c3d15'); };
  /* a toothed wheel. r: outer radius, n: teeth, a: how far it has turned */
  U.gear = (g, x, y, r, n, a, c, hub) => { g.beginPath(); for (let i = 0; i < n * 4; i++) { const q = a + TAU * (i + .5) / (n * 4), k = i % 4 < 2 ? r : r * .78; g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } g.closePath(); g.fillStyle = D.fade(g, x - r, y - r, x + r, y + r, [D.shade(c, .35), c, D.shade(c, -.45)]); g.fill(); g.strokeStyle = D.shade(c, -.6); g.lineWidth = 1; g.stroke(); D.dot(g, x, y, r * .3, hub || '#20243a'); };
  /* A box battery for a car, plus on the left. (x, y): middle of its top edge, posts: how far the posts stand from the middle. o: name, sub */
  U.carBattery = (g, x, y, w, h, o) => { o = o || {}; const p = o.posts || w * .3; [[-1, '+', D.c.plus], [1, '\u2212', D.c.minus]].forEach(([k, , c]) => { D.box(g, x + k * p - 7, y - 9, 14, 11, 2, D.fade(g, x + k * p - 7, 0, x + k * p + 7, 0, ['#8a91ab', '#eef0f8', '#7c839d'])); D.box(g, x + k * p - 9, y - 1, 18, 3, 1, c); }); D.box(g, x - w / 2, y, w, h, 5, D.fade(g, 0, y, 0, y + h, ['#4d567a', '#232840']), '#97a1c4', 1.3); D.box(g, x - w / 2, y, w, Math.min(12, h * .2), 5, 'rgba(255,255,255,.1)'); [[-1, '+', D.c.plus], [1, '\u2212', D.c.minus]].forEach(([k, s, c]) => D.text(g, s, x + k * p, y + Math.min(20, h * .32), { a: 'center', s: 17, b: 700, c })); if (o.name) D.text(g, o.name, x, y + h * (o.sub ? .5 : .62), { a: 'center', s: 14, b: 700, c: '#fff', max: w - 8 }); if (o.sub) D.text(g, o.sub, x, y + h * .8, { a: 'center', s: 13, c: '#dfe3f4', max: w - 8 }); };

  /* ---------- a multimeter with two leads ----------
     The places on its body: (x, y) is the middle, w the width. V, A, O are the three marks around the knob (O stands for ohms), red and black the sockets of the leads. */
  U.dmmBox = (x, y, w) => { const h = w * 1.14, t = y - h / 2; return { x, y, w, h, t, knob: [x, t + w * .73, w * .145], V: [x - w * .285, t + w * .79], A: [x, t + w * .5], O: [x + w * .285, t + w * .79], red: [x + w * .37, t + h - w * .1], black: [x - w * .37, t + h - w * .1] }; };
  /* o: text on the display, mode: V, A or O, only: a list of the marks that it has */
  U.dmm = (g, b, o) => {
    const { x, w, h, t } = b, [kx, ky, kr] = b.knob; D.box(g, x - w / 2, t, w, h, w * .1, D.fade(g, x - w / 2, t, x + w / 2, t + h, ['#ffd166', '#e0a02a', '#9c6512']), '#5a3a08', 1.6); D.box(g, x - w * .42, t + w * .065, w * .84, w * .33, 5, '#0a1613', '#3a2408', 1.4); D.text(g, o.text, x, t + w * .235, { a: 'center', s: w * .2, b: 700, f: D.HEAD, c: o.c || '#9dffd6', max: w * .78 });
    D.dot(g, kx, ky, kr, '#2b1c06'); D.ring(g, kx, ky, kr, '#ffe3a8', 1.2); (o.only || ['V', 'A', 'O']).forEach(m => { const [mx, my] = b[m], on = m === o.mode; if (on) { D.dot(g, mx, my, w * .085, '#2b1c06'); D.line(g, kx, ky, kx + (mx - kx) * .46, ky + (my - ky) * .46, '#ffe3b0', 2.6); } D.text(g, m === 'O' ? '\u03a9' : m, mx, my + .5, { a: 'center', s: Math.max(12.5, w * .125), b: 700, c: on ? '#fff' : '#3a2408' }); });
    [['red', U.RED], ['black', '#3b4260']].forEach(([k, c]) => { D.dot(g, ...b[k], w * .06, '#2b1c06'); D.dot(g, ...b[k], w * .042, c); });
  };
  /* A probe: its metal tip is at p, its handle points to q. Gives the end of the handle, where the cable begins. */
  U.probe = (g, p, q, len, c) => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), C = Math.cos(a), N = Math.sin(a), at = (d, e) => [p[0] + C * d - N * (e || 0), p[1] + N * d + C * (e || 0)], dark = c === U.RED; D.line(g, ...p, ...at(15), '#f4f6ff', 3); D.line(g, ...at(13), ...at(len), dark ? '#5e1512' : '#c9d0e6', 13); D.line(g, ...at(13.8), ...at(len - .8), dark ? c : '#262b3f', 10.4); D.line(g, ...at(15, -7), ...at(15, 7), dark ? c : '#262b3f', 3.4); D.line(g, ...at(20, -2.6), ...at(len - 5, -2.6), dark ? 'rgba(255,215,205,.6)' : 'rgba(205,215,245,.45)', 1.8); return at(len); };
  /* The cable from a to b as a way. It hangs down by sag. */
  U.rope = (a, b, sag) => { const p = [], m = [a[0], a[1] + sag], n = [b[0] + (a[0] - b[0]) * .22, b[1] + sag]; for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t, f = j => u * u * u * a[j] + 3 * u * u * t * m[j] + 3 * u * t * t * n[j] + t * t * t * b[j]; p.push([f(0), f(1)]); } return U.way(p); };
  U.cable = (g, way, c) => { D.path(g, way.pts, 'rgba(0,0,0,.55)', 5.6); D.path(g, way.pts, c === U.RED ? c : '#59628a', 3.4); };
  /* a place where a lead can touch the circuit */
  U.point = (g, x, y, n, on) => { D.dot(g, x, y, 9.5, on ? '#fff3d6' : '#e9c583'); D.ring(g, x, y, 9.5, on ? '#fff' : '#3a2408', on ? 2.2 : 1.3); D.text(g, String(n), x, y + .5, { a: 'center', s: 13, b: 700, c: '#2b1c06' }); };
  /* steam or smoke that rises from (x, y). r: size, a: how dense */
  U.puffs = (g, x, y, r, t, a, c) => { for (let i = 0; i < 4; i++) { const u = (t * .45 + i / 4) % 1; D.glow(g, x + Math.sin(i * 2.4 + u * 4) * r * .5, y - u * r * 4, r * (.6 + u), c || [205, 214, 235], a * (1 - u) * Math.min(1, u * 5)); } };

  /* ---------- the picture on the front page ----------
     A car as if light went right through it. (x, y): the ground under its rear end, l: its length. q: V (volts at the battery), lit (0 to 1.2), run (0 to 1), a (angle of the engine), off (how far the charge has moved in each piece of wire), I (the currents) */
  const WIRE = {
    post: [[.888, .19], [.888, .221]], top: [[.888, .221], [.835, .222]], feed: [[.835, .222], [.665, .228], [.63, .205]], front: [[.63, .205], [.63, .1], [.974, .1], [.974, .155]], fback: [[.957, .152], [.957, .077], [.93, .077]],
    roof: [[.63, .205], [.61, .24], [.495, .327], [.36, .337], [.27, .328], [.125, .241], [.036, .226], [.03, .2]], tback: [[.03, .185], [.03, .077], [.668, .077]], sill: [[.668, .077], [.835, .077]], low: [[.835, .077], [.93, .077]], minus: [[.93, .077], [.93, .19]],
    star: [[.888, .203], [.664, .205], [.664, .125]], sback: [[.668, .105], [.668, .077]], gen: [[.835, .077], [.835, .222]]
  }, COLDSIDE = ['fback', 'tback', 'sill', 'low', 'minus', 'sback'];
  /* The current in every piece, in amperes, in the direction in which its points are listed. The junction rule holds at every point. f, r: front and rear lamps, s: starter, c: what the generator sends into the battery (0 while the engine stands) */
  const amps = (f, r, s, c) => { const lamps = f + r, own = c > 0; return { post: own ? -c : lamps + s, top: own ? -c : lamps, feed: lamps, front: f, fback: f, roof: r, tback: r, sill: r + s, low: own ? -(f + c) : r + s, minus: own ? -c : lamps + s, star: s, sback: s, gen: own ? lamps + c : 0 }; };
  const wrench = (g, x, y, k) => { D.line(g, x, y, x, y + 44 * k, '#7f92d6', 6 * k); D.ring(g, x, y - 5 * k, 6 * k, '#7f92d6', 4 * k); g.beginPath(); g.arc(x, y + 52 * k, 8 * k, Math.PI * .72, Math.PI * 2.28); g.strokeStyle = '#7f92d6'; g.lineWidth = 5 * k; g.stroke(); };
  U.xray = (g, x, y, l, q) => {
    const P = (u, v) => [x + u * l, y - v * l], big = l > 520, k = l / 760, body = () => { const m = (u, v) => g.moveTo(...P(u, v)), n = (u, v) => g.lineTo(...P(u, v)), b = (...z) => g.bezierCurveTo(...P(z[0], z[1]), ...P(z[2], z[3]), ...P(z[4], z[5])), arch = u => g.arc(...P(u, .066), .077 * l, 0, Math.PI, true); g.beginPath(); m(.03, .068); b(.004, .08, .006, .19, .02, .232); b(.05, .25, .09, .25, .118, .252); b(.17, .3, .21, .335, .28, .346); b(.36, .36, .44, .356, .5, .342); b(.55, .315, .6, .275, .648, .244); b(.76, .24, .88, .228, .95, .2); b(.988, .182, .993, .13, .984, .084); n(.97, .068); n(.882, .066); arch(.805); n(.277, .066); arch(.2); g.closePath(); };
    body(); g.fillStyle = D.fade(g, 0, y - .35 * l, 0, y, ['rgba(92,132,240,.26)', 'rgba(52,80,180,.13)', 'rgba(30,46,110,.1)']); g.fill(); g.strokeStyle = 'rgba(110,160,255,.18)'; g.lineWidth = 9 * k + 3; g.stroke(); g.strokeStyle = '#8fb2ff'; g.lineWidth = big ? 2 : 1.5; g.stroke();
    const thin = (list, a, w, close) => { g.beginPath(); list.forEach(([u, v], i) => i ? g.lineTo(...P(u, v)) : g.moveTo(...P(u, v))); if (close) g.closePath(); g.strokeStyle = 'rgba(143,178,255,' + a + ')'; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
    thin([[.15, .252], [.215, .303], [.28, .323], [.372, .331], [.372, .252]], .5, 1.2, true); thin([[.392, .252], [.392, .331], [.49, .322], [.55, .29], [.605, .252]], .5, 1.2, true); thin([[.382, .252], [.382, .085]], .3, 1.1); thin([[.605, .252], [.6, .16], [.565, .085]], .3, 1.1); thin([[.02, .16], [.98, .16]], .13, 1);
    /* seats and steering wheel */
    [[.225, .11], [.435, .11]].forEach(([u, v]) => { g.beginPath(); g.moveTo(...P(u + .1, v)); g.quadraticCurveTo(...P(u + .03, v - .012), ...P(u + .018, v + .02)); g.lineTo(...P(u, v + .115)); g.strokeStyle = 'rgba(120,150,235,.2)'; g.lineWidth = .026 * l; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.lineCap = 'butt'; }); thin([[.572, .2], [.6, .165]], .5, 2.4);
    [.2, .805].forEach(u => { const [a, b] = P(u, .062), r = .062 * l; D.ring(g, a, b, r - .009 * l, 'rgba(124,142,200,.55)', .018 * l); D.ring(g, a, b, r * .58, 'rgba(160,184,250,.6)', 1.3); for (let i = 0; i < 5; i++) { const z = TAU * i / 5 - 1.57; D.line(g, a + Math.cos(z) * r * .14, b + Math.sin(z) * r * .14, a + Math.cos(z) * r * .56, b + Math.sin(z) * r * .56, 'rgba(160,184,250,.45)', 2.6 * k + .6); } });
    /* the engine: four pistons, the starter on its left, the generator on its right */
    const shake = q.run > .5 && !L.calm() ? Math.sin(q.a * 2) * .5 : 0, B = (u, v, w, h, r, f, s) => D.box(g, x + u * l, y - v * l + shake, w * l, h * l, r, f, s, 1.2); B(.69, .198, .125, .1, 3, 'rgba(120,140,205,.16)', 'rgba(160,184,250,.6)'); for (let i = 0; i < 4; i++) { const u = .6965 + i * .0292, z = q.a + [0, Math.PI, Math.PI, 0][i], up = Math.cos(z), fire = q.run * Math.max(0, Math.cos((q.a + [0, 1, 3, 2][i] * Math.PI) / 2)) ** 6, top = .165 + up * .014; B(u, .193, .024, .062, 1.5, 'rgba(10,14,30,.85)', 'rgba(160,184,250,.4)'); if (fire > .03) { const [c, d] = P(u + .012, .182); D.glow(g, c, d, .026 * l, [255, 150, 70], .8 * fire); } B(u + .002, top, .02, .017, 1, D.fade(g, 0, y - top * l, 0, y - (top - .017) * l, ['#dfe5f8', '#8a93b4'])); D.line(g, ...P(u + .012, top - .017), ...P(u + .012 + Math.sin(z) * .007, .116 + up * .008), 'rgba(200,210,240,.7)', 1.8 * k + .5); } thin([[.695, .115], [.832, .115]], .5, 1.4);
    const wheel = (u, v, r, n, a, c) => { const [m, z] = P(u, v); U.gear(g, m, z + shake, r * l, n, a, c, '#141829'); }; wheel(.835, .13, .02, 10, q.a * q.run, '#7e8fc8');
    /* the wires: first a soft glow, then the wire, then the charge */
    const heat = U.heat(q.V / 14.2, .95), ways = Object.entries(WIRE).map(([n, p]) => [n, U.way(p.map(z => P(...z)), .014 * l)]); ways.forEach(([n, p]) => { const cold = COLDSIDE.includes(n), thick = n === 'star' ? 2.1 : 1, c = n === 'gen' ? '#a07ad8' : cold ? '#4d86f0' : heat; g.globalAlpha = .2; D.path(g, p.pts, c, (9 * k + 2) * thick * .8); g.globalAlpha = .95; D.path(g, p.pts, c, (2.6 * k + .8) * thick); g.globalAlpha = 1; });
    ways.forEach(([n, p]) => { const I = q.I[n]; if (Math.abs(I) < .02) return; const gap = big ? 17 : 11, r = big ? 2.7 : 1.9; for (let d = (((q.off[n] || 0) % gap) + gap) % gap; d < p.len; d += gap) { const [a, b] = p.at(d); D.dot(g, a, b, r * 1.9, 'rgba(255,205,100,.25)'); D.dot(g, a, b, r, '#ffe29a'); } }); wheel(.664, .118, .019, 9, q.a * (1 - q.run) * 3, '#c2cbe6');
    /* battery, dashboard, lamps */
    [.888, .93].forEach((u, i) => { const [a, b] = P(u, .19); D.box(g, a - .007 * l, b, .014 * l, .016 * l, 1, '#e6eaf6'); D.box(g, a - .009 * l, b + .011 * l, .018 * l, .004 * l + 1, 1, i ? D.c.minus : D.c.plus); }); { const [a, b] = P(.866, .177); D.box(g, a, b, .087 * l, .06 * l, 3, D.fade(g, 0, b, 0, b + .06 * l, ['#59648f', '#262c47']), '#aab6dc', 1.3); [.888, .93].forEach((u, i) => { const [m, n] = P(u, .152), r = .0085 * l; D.line(g, m - r, n, m + r, n, i ? '#8fb4ff' : '#ff9a90', 1.6 + k); if (!i) D.line(g, m, n - r, m, n + r, '#ff9a90', 1.6 + k); }); }
    D.box(g, ...P(.612, .222), .036 * l, .03 * l, 2, '#0a1020', q.lit > .1 ? '#7ff0c0' : '#6f7fb4', 1.3); const [hx, hy] = P(.966, .172), [tx, ty] = P(.026, .2), on = Math.min(1, q.lit); if (q.lit > .02) { D.glow(g, hx, hy, .05 * l + .11 * l * q.lit, [255, 236, 180], .95 * on); D.glow(g, tx, ty, .02 * l + .05 * l * q.lit, [255, 60, 50], .8 * on); } g.beginPath(); g.ellipse(hx, hy, .013 * l, .02 * l, -.25, 0, TAU); g.fillStyle = on < .6 ? D.mixed('#3a4568', '#ffb657', on / .6) : D.mixed('#ffb657', '#fffbe8', (on - .6) / .36); g.fill(); g.strokeStyle = '#b8c8ff'; g.lineWidth = 1.4; g.stroke(); D.box(g, tx - .006 * l, ty - .017 * l, .012 * l, .034 * l, 2, D.mixed('#4a2230', '#ff5a4a', on), '#c78a98', 1);
  };
  /* the light that falls out of the headlight */
  const beam = (g, x, y, l, w, lit) => { if (lit < .02) return; const a = Math.min(1, lit), hx = x + .975 * l, hy = y - .172 * l; g.beginPath(); g.moveTo(hx, hy - .014 * l); g.lineTo(w + 30, hy - .1 * l); g.lineTo(w + 30, y + .06 * l); g.lineTo(hx + .1 * l, y + .012 * l); g.lineTo(hx, hy + .016 * l); g.closePath(); g.fillStyle = D.fade(g, hx, 0, hx + .55 * l, 0, ['rgba(255,238,190,' + (.5 * a).toFixed(3) + ')', 'rgba(255,238,190,0)']); g.fill(); };

  L.unit({
    id: 'chapter-21', c: 21, title: 'Circuits and Measuring Tools',
    lead: 'Why do the lights get dim when you start the car? In six stops you look into real batteries, solve circuits with two rules, build meters, let a circuit wait, and follow a signal through the body. At the end you find the fault in three cars with a multimeter.',
    groups: [
      { title: 'Real batteries, real meters', ids: ['real', 'loops', 'meters', 'zero'] },
      { title: 'Circuits that keep time', ids: ['time', 'nerve', 'finale'] }
    ],
    formulas: [
      { title: 'What you need all the time', rows: [
        ['*V* = *I* *R* &nbsp; and &nbsp; *I* = ' + F('*V*', '*R*'), 'Ohm\u2019s law: voltage is current times resistance.'],
        ['*R* = ' + F('*V*', '*I*'), 'Resistance: how many volts it takes for each ampere.'],
        ['*P* = *V* *I*', 'Power: voltage times current, in watts (W).']] },
      { title: 'Real batteries', rows: [
        ['*V* = emf \u2212 *I* *r*', 'Terminal voltage. The emf is the voltage that the chemistry makes, *r* is the inner resistance, and *I* *r* are the volts that are lost inside.'],
        ['*r* = ' + F('emf \u2212 *V*', '*I*'), 'Inner resistance: the lost volts for each ampere.'],
        ['*I* = ' + F('emf', '*R* + *r*'), 'The current through a load *R*. It has to get through the battery, too.'],
        ['*I* = ' + F('emf', '*r*'), 'Short circuit: only the inner resistance is left.'],
        ['*V* = emf + *I* *r*', 'While the battery is being charged with the current *I*.'],
        ['in series (in a row)', 'The emfs add up, and so do the inner resistances.'],
        ['in parallel (side by side)', '*n* equal batteries keep their emf. Together their inner resistance is only *r* / *n*.']] },
      { title: 'Two rules for every circuit', rows: [
        ['currents in = currents out', 'Junction rule: at every place where wires meet, because charge is conserved.'],
        ['sum of all voltage steps = 0', 'Loop rule: once around any closed loop, because energy is conserved.'],
        ['+ emf', 'You walk through a battery from minus to plus. From plus to minus it is \u2212 emf.'],
        ['\u2212 *I* *R*', 'You walk through a resistor with the current. Against the current it is + *I* *R*.'],
        ['*I* = ' + F('emf_{1} \u2212 emf_{2}', '*R*'), 'Two batteries that push against each other in one loop. *R* stands for all resistances of the loop together. If the two push the same way, add their emfs.']] },
      { title: 'Meters', rows: [
        ['*R* = ' + F('*V*', '*I*_{coil}') + ' \u2212 *R*_{coil}', 'A coil becomes a voltmeter for *V*: this resistor sits in the line. *I*_{coil} is the current for the end of the scale.'],
        ['*R*_{shunt} = ' + F('*I*_{coil} *R*_{coil}', '*I* \u2212 *I*_{coil}'), 'A coil becomes an ammeter for *I*: this resistor sits beside it.']] },
      { title: 'Bridge with a slide wire', rows: [
        ['*R*_{x} = *R* \u00d7 ' + F('*L*_{right}', '*L*_{left}'), 'When the meter shows zero. *R* is the known resistor on the left, *R*_{x} the unknown one on the right.'],
        ['*L*_{left} = *L* \u00d7 ' + F('*R*', '*R* + *R*_{x}'), 'Where zero is. *L* is the length of the whole wire.']] },
      { title: 'Resistor and capacitor', rows: [
        ['*\u03c4* = *R* *C*', 'The time constant *\u03c4* (tau), in seconds, from ohms (\u03a9) and farads (F).'],
        ['*R* = ' + F('*\u03c4*', '*C*'), 'The resistor for a time that you want.'],
        ['after 1 *\u03c4*', 'Filling: 63% of the voltage is there. Emptying: 37% is left.'],
        ['after 2 *\u03c4*', 'Filling: 86%. Emptying: 14%.'],
        ['after 5 *\u03c4*', 'Practically full, or practically empty.']] },
      { title: 'Nerves and the heart', rows: [
        ['*t* = ' + F('*d*', '*v*'), 'The time that a signal takes for the distance *d* at the speed *v*.'],
        ['heart rate = ' + F('60 s', 'time from peak to peak'), 'Beats in one minute.'],
        ['heart rate = 10 \u00d7 peaks in 6\u00a0s', 'When the beats do not come evenly.']] },
      { title: 'How long a battery lasts', rows: [
        ['hours = ' + F('ampere-hours', 'amperes'), 'One ampere-hour (A\u00b7h) is 1 A for 1 hour.']] },
      { title: 'Small and large units', rows: [
        ['1 mV, 1 mA, 1 m\u03a9, 1 ms', 'Milli: a thousandth, 0.001'],
        ['1 \u00b5A, 1 \u00b5F', 'Micro: a millionth, 0.000001 or 10^{\u22126}'],
        ['1 k\u03a9', 'Kilo: 1,000 \u03a9'],
        ['1 M\u03a9', 'Mega: 1,000,000 \u03a9']] },
      { title: 'Values from the experiments', rows: [
        ['car battery', '12.6 V when it is full and nothing is switched on. While the starter runs, more than 9.6 V should be left.'],
        ['multimeter on V', 'It has a resistance of about 10 M\u03a9.'],
        ['platinum sensor', '100 \u03a9 at 0 \u00b0C, and 0.385 \u03a9 more for each degree'],
        ['nerve fiber', '\u221270 mV at rest, \u221255 mV threshold, +30 mV at the top of a pulse']] }
    ],

    /* what the student measured, for the report */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, add = s => host.lastElementChild.append(el('p', { html: L.mk(s) })), bat = kept('real', 'lab1'), time = kept('time', 'lab1'), car = kept('finale', 'lab1'), NAME = { battery: 'a worn-out battery', fuse: 'a blown fuse', switch: 'a burned switch', wire: 'a broken wire', ground: 'a rusty ground screw' };
      if (U.batBook && bat.pts && bat.pts.length) { L.notebookReport(host, U.batBook.report, bat.pts, 'My batteries under load'); const r = ['A', 'B', 'C'].filter(b => bat['r' + b]); if (r.length) add('The inner resistance I found: ' + r.map(b => 'battery ' + b + ' <b>' + L.fix(bat['r' + b], 3) + ' \u03a9</b>').join(', ') + '.'); }
      if (U.timeBook && time.pts && time.pts.length) L.notebookReport(host, U.timeBook, time.pts, 'How long my capacitors took');
      if (car.found) { const k = Object.keys(car.kinds || {}).map(f => NAME[f]).filter(Boolean); host.append(el('div', { class: 'own keep' }, el('h3', { text: 'My repairs' }), el('p', { html: L.mk('I found the fault in ' + (car.found === 1 ? '1 car' : car.found + ' cars') + ' with a multimeter: ' + (k.length > 1 ? k.slice(0, -1).join(', ') + ' and ' + k[k.length - 1] : k[0]) + '.') }))); }
    },

    /* The front page: the lights go on, the starter turns the engine and the lights get dim, then the engine runs and its generator charges the battery. The meter on the hood shows the volts. */
    hero(host) {
      const q = { V: 12.6, lit: 0, run: 0, a: .4, off: {}, I: amps(0, 0, 0, 0) }, END = 17; let last = null; L.scene(host, {
        at: 3.4, height: w => w < 480 ? 250 : Math.min(430, w * .6), label: 'A car in a dark workshop, as if you could look right through it. Its lights go on. When the starter turns the engine, a meter on the hood falls from 12.6 to 10.5 volts and the lights get dim. Then the engine runs, the meter shows 14.2 volts, and charge flows back into the battery.',
        draw(g, w, h, t) {
          const T = t % END, dt = last == null ? .5 : clamp(t - last, 0, .05), light = T > 1.8 && T < 15.4, crank = T > 5.2 && T < 7.4, on = T >= 7.4 && T < 15.8, V = crank ? 10.5 : on ? 14.2 : 12.6, k = last == null ? 1 : Math.min(1, dt * 9); last = t; q.V += (V - q.V) * k; q.lit += ((light ? Math.min(1.2, (q.V / 12.6) ** 3.2) : 0) - q.lit) * k; q.run += ((on ? 1 : 0) - q.run) * Math.min(1, dt * 5); q.a += dt * (crank ? 5 : on ? 9 * q.run + 4 : 0); q.I = amps(light ? 3 : 0, light ? 1 : 0, crank ? 210 : 0, on ? 20 : 0);
          const sm = w < 480, y = h * .86, l = Math.min(w * .94, (h * .72) / .36, 860), x = sm ? (w - l) / 2 : (w - l) * .42; Object.keys(q.I).forEach(n => { q.off[n] = (q.off[n] || 0) + U.speed(q.I[n], sm ? 11 : 16) * dt; });
          g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0b0f1f', '#0a0d1a', '#05060c']); g.fillRect(0, 0, w, h); D.glow(g, x + l * .4, y - .2 * l, l * .62, [60, 90, 190], .22); g.globalAlpha = .17; const n = sm ? 5 : 8, s = sm ? .5 : Math.min(1.05, l / 760); for (let i = 0; i < n; i++) wrench(g, x + l * .05 + i * 33 * s, h * .1, s * (1.12 - i * .075)); g.globalAlpha = 1; D.line(g, x + l * .01, h * .1 - 14 * s, x + l * .05 + n * 33 * s, h * .1 - 14 * s, 'rgba(127,146,214,.2)', 2);
          D.ground(g, 0, w, y, { depth: h - y, line: 'rgba(120,136,190,.45)' }); beam(g, x, y, l, w, q.lit); if (q.run > .5) U.puffs(g, x - .008 * l, y - .085 * l, .02 * l, t, .16 * q.run, [170, 186, 230]); U.xray(g, x, y, l, q);
          /* the multimeter on the hood, with a lead on each post of the battery */
          const mw = sm ? 74 : clamp(l * .135, 84, 112), b = U.dmmBox(x + .752 * l, y - .243 * l - mw * .57 + 2, mw), end = u => [x + u * l, y - .194 * l], ropes = [['black', .93], ['red', .888]].map(([c, u]) => [c, U.rope([b[c][0], b.t + b.h - 3], [end(u)[0], end(u)[1] - 10], sm ? 7 : 12), end(u)]); ropes.forEach(([c, r, e]) => { U.cable(g, r, c === 'red' ? U.RED : U.BLACK); D.line(g, e[0], e[1] - 11, ...e, c === 'red' ? U.RED : '#8d97ba', 4); }); U.dmm(g, b, { text: L.fix(q.V, 1) + ' V', mode: 'V' });
        }
      });
    },
    /* a picture without words, for the list of lessons: a meter, a battery and a lamp that glows */
    cover(g, w, h) {
      g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0d1226', '#05060c']); g.fillRect(0, 0, w, h); const mh = h * .76, mw = mh / 1.2, mx = w * .265, t = h * .09, lx = Math.min(w * .75, w - h * .41), r = h * .16, ly = h * .29, y1 = ly + r * 1.9, yb = h * .69, xa = lx - h * .23, xb = lx + h * .23, bot = h * .945; D.glow(g, lx, ly, h * .62, [255, 196, 110], .55);
      const wire = (p, c, k) => { D.path(g, p.pts, 'rgba(0,0,0,.6)', h * (k + .02)); D.path(g, p.pts, c, h * k); }; wire(U.way([[xa, yb], [xa, y1], [lx - r * .3, y1]], h * .06), U.heat(.95), .036); wire(U.way([[lx + r * .3, y1], [xb, y1], [xb, yb]], h * .06), U.heat(.03), .036); D.bulb(g, lx, ly, r, 1);
      D.box(g, xa - h * .07, yb, xb - xa + h * .14, h * .17, h * .025, D.fade(g, 0, yb, 0, yb + h * .17, ['#5f6a96', '#272c47']), '#a6b1d6', 1.2); [[xa, '#ff9a90'], [xb, '#8fb4ff']].forEach(([q, c], i) => { D.line(g, q - h * .034, yb + h * .085, q + h * .034, yb + h * .085, c, h * .02); if (!i) D.line(g, q, yb + h * .051, q, yb + h * .119, c, h * .02); });
      /* the two leads: red to plus, black around the battery to minus */
      const yl = yb - h * .065; wire(U.way([[mx + mw * .32, t + mh - 3], [mx + mw * .32, bot - h * .045], [xa - h * .15, bot - h * .045], [xa - h * .15, yl], [xa, yl]], h * .05), U.RED, .026); wire(U.way([[mx - mw * .32, t + mh - 3], [mx - mw * .32, bot], [xb + h * .15, bot], [xb + h * .15, yl], [xb, yl]], h * .05), '#7f8ab0', .026); D.dot(g, xa, yl, h * .034, U.RED); D.dot(g, xb, yl, h * .034, '#aab4d6');
      D.box(g, mx - mw / 2, t, mw, mh, h * .06, D.fade(g, mx - mw / 2, t, mx + mw / 2, t + mh, ['#ffd166', '#e0a02a', '#8f5c10']), '#4a3006', 1.5); D.box(g, mx - mw * .4, t + mh * .08, mw * .8, mh * .3, h * .02, '#07120f', '#3a2408', 1.2); D.text(g, '12.6', mx, t + mh * .24, { a: 'center', s: mh * .22, b: 700, f: D.HEAD, c: '#9dffd6' }); const ky = t + mh * .66, kr = mh * .145; for (let i = 0; i < 9; i++) { const a = Math.PI * (.75 + 1.5 * i / 8); D.line(g, mx + Math.cos(a) * kr * 1.35, ky + Math.sin(a) * kr * 1.35, mx + Math.cos(a) * kr * 1.62, ky + Math.sin(a) * kr * 1.62, '#4a3006', h * .014); } D.dot(g, mx, ky, kr, '#2b1c06'); D.ring(g, mx, ky, kr, '#ffe3a8', 1.2); D.line(g, mx, ky, mx - kr * .62, ky - kr * .62, '#ffe3b0', h * .022); [[-.32, '#2b3354'], [.32, U.RED]].forEach(([u, c]) => { D.dot(g, mx + mw * u, t + mh * .915, h * .026, '#2b1c06'); D.dot(g, mx + mw * u, t + mh * .915, h * .018, c); });
    }
  });
})();
