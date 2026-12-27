/* Unit 11: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* what the stops of this unit share */
  const U = L.u11 = { GOLD: '#ffd36b', STILL: '#8a7c52', BLUE: '#6aa9ff' };   // STILL: charge that does not move
  /* a current with its unit: 0.167 A, 20.0 mA */
  U.amp = (I, n) => Math.abs(I) < 1e-9 ? '0 A' : Math.abs(I) < .0995 ? L.num(I * 1000, n || 3) + ' mA' : L.num(I, n || 3) + ' A';
  /* named mistakes: when two of them happen to give the same number, only the first is kept */
  U.traps = list => list.filter(([v], i) => !list.slice(0, i).some(q => Math.abs(q[0] - v) <= .025 * Math.abs(v)));
  /* metals: name, resistivity in ohm meters, color. Gauges of American wire: diameter in mm */
  U.METAL = { Cu: ['Copper', 1.72e-8, '#c9794a'], Al: ['Aluminum', 2.65e-8, '#cdd3e4'], Fe: ['Iron', 9.71e-8, '#8d93a6'], Ni: ['Nichrome', 1.00e-6, '#b5a27e'] };
  U.GAUGE = { 18: 1.02, 16: 1.29, 14: 1.63, 12: 2.05, 10: 2.59 };
  U.area = d => Math.PI * d * d / 4;
  /* resistance of a wire: metal, length in m, area in mm^2 */
  U.ohms = (m, len, mm2) => U.METAL[m][1] * len / (mm2 * 1e-6);
  /* how bright a lamp looks. u = its power divided by its normal power */
  U.shine = u => Math.min(1.2, Math.sqrt(Math.max(0, u)));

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
      near(x, y) { let best = 1e9, d = 0; for (let i = 1; i < q.length; i++) { const [ax, ay] = q[i - 1], bx = q[i][0] - ax, by = q[i][1] - ay, n = bx * bx + by * by, u = n ? Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / n)) : 0, e = Math.hypot(ax + bx * u - x, ay + by * u - y); if (e < best) { best = e; d = s[i - 1] + u * Math.sqrt(n); } } return d; } };
  };
  /* Wires. list: the pieces, each a list of points. open: a glass tube to look into, otherwise bare copper. All edges are drawn first, so that junctions stay clean. */
  U.wires = (g, list, o) => { o = o || {}; const w = o.w || 12, go = (c, k) => list.forEach(p => D.path(g, p, c, k)); if (o.open) { go('#8086a3', w); go('#0b0d17', w - 2.4); go(o.tint || 'rgba(106,169,255,.16)', w - 2.4); } else { go('#4f2a15', w * .74); go('#b86f43', w * .56); g.save(); g.translate(-.8, -1.1); go('rgba(255,222,190,.75)', w * .13); g.restore(); } };
  /* Charges that move along a way, evenly spaced. off: how far the row has moved. o: gap, r, c, minus (draws the sign), from, to */
  U.flow = (g, way, off, o) => { const gap = o.gap, a = o.from || 0, b = o.to == null ? way.len : o.to, r = o.r || 4; for (let d = a + (((off - a) % gap) + gap) % gap; d < b; d += gap) { const [x, y] = way.at(d); D.dot(g, x, y, r, o.c); if (o.minus) D.line(g, x - r * .55, y, x + r * .55, y, '#fff', 1.4); else D.dot(g, x - r * .3, y - r * .3, r * .35, 'rgba(255,255,255,.75)'); } };
  /* a gap that fits a closed way a whole number of times */
  U.gap = (len, want) => len / Math.max(1, Math.round(len / want));

  /* ---------- parts ---------- */
  /* Cells in a row with plus on the left. (x, y) is the middle of the row, w and h the size of one cell. */
  U.cells = (g, x, y, n, w, h) => { for (let i = 0; i < n; i++) { const a = x + (i - n / 2) * w, G = c => D.fade(g, 0, y - h / 2, 0, y + h / 2, c); D.box(g, a, y - h * .17, w * .12, h * .34, 1.5, '#d8dcea'); D.box(g, a + w * .07, y - h / 2, w * .92, h, 4, G(['#3a4060', '#99a0c4', '#4d5378', '#1c2034']), '#9ba1be', 1); D.box(g, a + w * .07, y - h / 2, w * .3, h, 4, G(['#8a4a18', '#ffc98a', '#cf7a30', '#5c2d0c'])); } };
  /* A lamp in its holder, standing on a wire at height y. r: radius of the glass, on: 0 to 1 */
  U.lamp = (g, x, y, r, on) => { D.box(g, x - r * .72, y - r * .32, r * 1.44, r * .92, 3, D.fade(g, 0, y - r * .32, 0, y + r * .6, ['#5c627e', '#2b2f44']), '#8a90ab', 1.1); D.bulb(g, x, y - r * 1.78, r, on); };
  /* warm light around a lamp, to be drawn before everything else */
  U.light = (g, x, y, r, on) => { if (on > .02) D.glow(g, x, y, r, [255, 186, 92], .2 * Math.min(1, on)); };
  /* A knife switch in a level wire, l long, its hinge on the left. k: 0 open, 1 closed */
  U.knife = (g, x, y, l, k) => { const a = -.72 * (1 - k), hx = x - l / 2; [hx, x + l / 2].forEach(q => { D.box(g, q - 5, y - 9, 10, 18, 2, D.fade(g, 0, y - 9, 0, y + 9, ['#ffe0a3', '#c8934a', '#7a5320'])); }); g.save(); g.translate(hx, y); g.rotate(a); D.line(g, 0, 0, l + 3, 0, '#7a5320', 6.5); D.line(g, 0, -.6, l + 3, -.6, '#f2c47e', 3.6); D.box(g, l * .5, -6, l * .42, 12, 4, D.fade(g, 0, -6, 0, 6, ['#4a4f68', '#1b1d2b']), '#8a90ab', 1); g.restore(); D.dot(g, hx, y, 3.4, '#5c3d15'); };
  /* A clamp meter around a wire. [x, y, a]: the place and the direction of the wire; n: which way the meter hangs, 1 or -1. back: the half of the ring behind the wire, draw it before the wire. Returns the box of its body. */
  U.clampBox = (p, n, s) => { const [x, y, a] = p, nx = -Math.sin(a) * n, ny = Math.cos(a) * n, w = 72 * s, h = 58 * s, r = 17 * s, k = r + Math.min(w / 2 / Math.max(1e-6, Math.abs(nx)), h / 2 / Math.max(1e-6, Math.abs(ny))) - 2; return { x: x + nx * k, y: y + ny * k, w, h, r, nx, ny }; };
  U.clamp = (g, p, n, s, back, text) => {
    const [x, y, a] = p, b = U.clampBox(p, n, s), half = (c, w) => { g.beginPath(); g.ellipse(x, y, b.r * .42, b.r, a, back ? Math.PI / 2 : -Math.PI / 2, back ? Math.PI * 1.5 : Math.PI / 2); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
    half('#5a3408', 7.5 * s); half(back ? '#a8691c' : '#f2a93b', 5 * s); if (back) return b;
    D.box(g, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 9 * s, D.fade(g, b.x - b.w / 2, b.y - b.h / 2, b.x + b.w / 2, b.y + b.h / 2, ['#ffc05a', '#e0902a', '#9c5c12']), '#5a3408', 1.4); D.box(g, b.x - b.w * .42, b.y - b.h * .4, b.w * .84, b.h * .46, 4 * s, '#0a1613', '#3a2408', 1.2); D.text(g, text, b.x, b.y - b.h * .16, { a: 'center', s: Math.max(13, 15 * s), b: 700, f: D.HEAD, c: '#9dffd6', max: b.w * .8 });
    D.dot(g, b.x, b.y + b.h * .28, b.h * .15, '#3a2408'); D.line(g, b.x, b.y + b.h * .28, b.x + b.h * .1, b.y + b.h * .19, '#ffe3b0', 2); return b;
  };
  /* A resistor in a level wire, l long and h high. o: name, c (its body), glow 0..1 */
  U.res = (g, x, y, l, h, o) => { o = o || {}; if (o.glow > .02) D.glow(g, x, y, l * .9, [255, 120, 50], .5 * o.glow); const c = o.c || '#d9c69c', F2 = q => D.fade(g, 0, y - h / 2, 0, y + h / 2, q); [-1, 1].forEach(k => D.box(g, x + k * l / 2 - (k > 0 ? h * .22 : 0), y - h * .4, h * .22, h * .8, 2, F2(['#f0f2fa', '#a9afc6', '#5a5f77']))); D.box(g, x - l / 2 + h * .16, y - h / 2, l - h * .32, h, h * .3, F2([D.shade(c, .4), c, D.shade(c, -.4)]), D.shade(c, -.55), 1); if (o.name) D.text(g, o.name, x, y + .5, { a: 'center', s: o.s || 14, b: 700, c: '#241a08', max: l - h * .5 }); };
  /* A voltmeter with its two probes. a and b: where the plus and the minus probe touch, [x, y] */
  U.volts = (g, x, y, w, text, a, b) => { const h = 27, lead = (p, q, c) => { g.beginPath(); g.moveTo(...p); g.bezierCurveTo(p[0], p[1] - 14, q[0], q[1] + 22, q[0], q[1]); g.strokeStyle = c; g.lineWidth = 2.2; g.stroke(); D.dot(g, q[0], q[1], 3.6, c); }; lead([x - w * .3, y - h / 2], a, D.c.plus); lead([x + w * .3, y - h / 2], b, D.c.minus); D.box(g, x - w / 2, y - h / 2, w, h, 6, D.fade(g, 0, y - h / 2, 0, y + h / 2, ['#56608c', '#2b3152']), '#8791bd', 1.2); D.box(g, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 3, '#0a1613', '#1c2138', 1); D.text(g, text, x, y + 1, { a: 'center', s: 14.5, b: 700, f: D.HEAD, c: '#9dffd6', max: w - 14 }); };

  /* ---------- whole circuits ----------
     A battery with branches side by side. Each branch is a list of resistances in a row: 0 is a plain wire, Infinity a gap.
     Gives { short, I: current in each branch, total, R: resistance of everything, v: voltage across each part }. A single gap has the whole voltage across it. */
  U.solve = (V, list) => {
    const sum = list.map(b => b.reduce((s, r) => s + r, 0)), short = sum.includes(0), I = sum.map(r => short || !isFinite(r) ? 0 : V / r), total = I.reduce((s, i) => s + i, 0);
    return { short, I, total, R: short ? 0 : total ? V / total : Infinity, v: list.map((b, k) => { const one = b.filter(r => !isFinite(r)).length === 1; return b.map(r => short ? 0 : !isFinite(r) ? (one ? V : 0) : I[k] * r); }) };
  };
  /* what fits into a place of the board: name, ohms, color */
  U.PART = { L: ['Lamp', 24, '#ffcf5c'], a: ['12 \u03a9', 12, '#7fd8a6'], b: ['24 \u03a9', 24, '#8bb8f5'], c: ['48 \u03a9', 48, '#c9a2f7'], w: ['Wire', 0, '#c08052'], n: ['Nothing', Infinity, '#ff7a80'] };
  /* one of them in a level wire, (x, y) its middle. l: room for it, r: radius of a lamp, on: how bright, o: { glow } */
  U.part = (g, id, x, y, l, r, on, o) => { o = o || {}; if (id === 'L') U.lamp(g, x, y, r, on); else if ('abc'.includes(id)) U.res(g, x, y, l, Math.max(20, r * 1.5), { name: U.PART[id][0], c: U.PART[id][2], s: 13.5, glow: o.glow }); else if (id === 'n') [-1, 1].forEach(k => { D.dot(g, x + k * l / 2, y, 4.6, '#7a5320'); D.dot(g, x + k * l / 2, y, 3.2, '#f2c47e'); }); };
  /* steam or smoke that rises from (x, y). r: size, a: how dense */
  U.puffs = (g, x, y, r, t, a, c) => { for (let i = 0; i < 4; i++) { const u = (t * .45 + i / 4) % 1; D.glow(g, x + Math.sin(i * 2.4 + u * 4) * r * .5, y - u * r * 4, r * (.6 + u), c || [205, 214, 235], a * (1 - u) * Math.min(1, u * 5)); } };
  /* a stack of n cells from y0 (minus, below) up to y1 (plus) */
  U.stack = (g, x, y0, y1, n, w) => { g.save(); g.translate(x, (y0 + y1) / 2); g.rotate(Math.PI / 2); U.cells(g, 0, 0, n, (y0 - y1) / n, w); g.restore(); };

  /* The tray below a board. y(h): its upper edge, w(w): the width of a tile, x(w, i): the middle of tile i */
  const T = U.tray = {
    list: ['L', 'a', 'b', 'c', 'w'], y: h => h - 46, w: w => Math.min(104, (w - 14) / 5 - 6), x: (w, i) => w / 2 + (i - 2) * (T.w(w) + 6), hit(x, y, w, h) { const i = y > T.y(h) - 5 ? T.list.findIndex((_, q) => Math.abs(x - T.x(w, q)) < T.w(w) / 2 + 3) : -1; return i < 0 ? null : T.list[i]; },
    draw(g, w, h) { const sm = w < 600, tw = T.w(w), top = T.y(h) - 1, y = top + 20; T.list.forEach((p, i) => { const x = T.x(w, i); D.box(g, x - tw / 2, top, tw, 40, 8, '#1a1e31', '#4c5474', 1.2); if (p === 'L') { D.bulb(g, x - (sm ? 17 : 22), y - 4, 9, 0); D.text(g, 'lamp', x - (sm ? 5 : 8), y, { s: 13, c: '#fff' }); } else if (p === 'w') { U.wires(g, [[[x - tw * .32, y - 7], [x + tw * .32, y - 7]]], { open: true, w: 9 }); D.text(g, 'wire', x, y + 9, { a: 'center', s: 13, c: '#fff' }); } else U.part(g, p, x, y, Math.min(62, tw - 12), 13, 0); }); }
  };
  /* Moving parts by hand between the tray and the places of a board. o: { place(x, y, w, h, loose): the place there or -1, get(i), put(i, id), choose(i), at(): the chosen place }.
     A tap chooses a place, or puts a part of the tray into the chosen place. A part that is dropped outside is taken out. */
  U.hands = o => {
    let H = null; return {
      get fly() { return H && H.fly ? H : null; },
      grab(x, y, w, h) { if (y > T.y(h) - 5) { const p = T.hit(x, y, w, h); return p ? { tray: p } : null; } const i = o.place(x, y, w, h); return i < 0 ? null : { row: i }; },
      drag(q, x, y, w, h) { H = H || { x0: x, y0: y, q }; Object.assign(H, { x, y, w, h }); if (!H.fly && Math.hypot(x - H.x0, y - H.y0) > 7) { const p = q.tray || o.get(q.row); if (q.tray || !'wn'.includes(p)) H.fly = p; } },
      drop(q) { const m = H; H = null; if (!m) return; if (!m.fly) { if (q.tray) o.put(o.at(), q.tray); else o.choose(q.row); return; } const i = o.place(m.x, m.y, m.w, m.h, true); if (i >= 0) { if (q.row != null && q.row !== i) o.put(q.row, o.get(i)); o.put(i, m.fly); } else if (q.row != null) o.put(q.row, 'n'); },
      draw(g, b, r) { if (!H || !H.fly) return; if (H.fly === 'w') U.wires(g, [[[H.x - b, H.y], [H.x + b, H.y]]], { open: true, w: 10 }); else U.part(g, H.fly, H.x, H.y + (H.fly === 'L' ? r : 0), 2 * b, r, 0); }
    };
  };

  /* ---------- the camper van, for the front page and the finale ---------- */
  /* A clear night. y: height of the road, o: { moon: [x, y, r], firs: [[x, height], ...] } */
  U.night = (g, w, h, y, o) => {
    g.fillStyle = D.fade(g, 0, 0, 0, y, ['#02040c', '#0a1130', '#1e2c5a']); g.fillRect(0, 0, w, y + 1); D.stars(g, w, y * .8, Math.round(Math.min(150, w * y / 2300)), 'camp'); const [mx, my, mr] = o.moon; D.glow(g, mx, my, mr * 4.2, [185, 205, 255], .3); D.planet(g, mx, my, mr, 'moon');
    [[.36, '#131d40', .9, 1.2], [.2, '#0b1330', 1.7, 4]].forEach(([a, c, f, p]) => { g.beginPath(); g.moveTo(0, y); for (let i = 0; i <= 60; i++) { const u = i / 60; g.lineTo(w * u, y - y * a * (.55 + .3 * Math.sin(u * 5 * f + p) + .15 * Math.sin(u * 13 * f + p * 2))); } g.lineTo(w, y); g.fillStyle = c; g.fill(); });
    (o.firs || []).forEach(([x, s]) => { D.box(g, x - s * .03, y - s * .14, s * .06, s * .15, 0, '#0b0f1c'); for (let i = 0; i < 4; i++) { const a = s * (.24 - i * .048), b = y - s * (.1 + i * .2); g.beginPath(); g.moveTo(x - a, b); g.lineTo(x, b - s * .32); g.lineTo(x + a, b); g.closePath(); g.fillStyle = D.fade(g, x - a, 0, x + a, 0, ['#0d1730', '#070c1b']); g.fill(); } });
    g.fillStyle = D.fade(g, 0, y, 0, h, ['#1a2430', '#0a0f18', '#05070c']); g.fillRect(0, y, w, h - y);
  };
  /* What runs in the van, from the back to the front: lamp over the bed, refrigerator, fan, lamp. In amperes at 12 V. */
  const RUN = U.RUN = [10 / 12, 4, 2, 10 / 12], AT = [.262, .32, .405, .497];
  /* How far the charges have moved. on: how much of each thing runs (0 to 1), bed: amperes in the wire to the blanket */
  U.vanFlow = () => ({ rail: [0, 0, 0, 0], part: [0, 0, 0, 0], bed: 0, turn: 0, on: [0, 0, 0, 0], amps: 0, step(dt, on, bed) { this.on = on; let s = 0; on.forEach((k, i) => { const I = RUN[i] * k; s += I; this.part[i] += I * dt; this.rail[i] += s * dt; }); this.amps = s + bed; this.bed += bed * dt; this.turn += on[2] * dt * 9; } });
  /* The van from the side, cut open. x: rear end, y: road, l: length, all in pixels. f: a U.vanFlow. o: warm (blanket), party (string of lights), each 0 to 1; fuse: its color, or null when the holder is empty; bed: width of the wire to the blanket. */
  U.van = (g, x, y, l, f, o) => {
    const X = u => x + u * l, Y = v => y - v * l, lit = Math.min(1, (f.on[0] + f.on[3]) / 2), P = q => q.map(([u, v]) => [X(u), Y(v)]), up = (v0, v1, c) => D.fade(g, 0, Y(v1), 0, Y(v0), c), rect = (u0, v0, u1, v1, r, c, s, k) => D.box(g, X(u0), Y(v1), (u1 - u0) * l, (v1 - v0) * l, r * l, c, s, k), shape = (q, c) => { g.beginPath(); P(q).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = c; g.fill(); };
    if (lit > .01) D.glow(g, X(.33), Y(.02), l * .5, [255, 190, 110], .3 * lit); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(X(.5), Y(0) + 1, l * .5, l * .016, 0, 0, TAU); g.fill();
    /* paint: cream above, teal below, dimmed by the night */
    const body = () => { g.beginPath(); g.moveTo(X(.012), Y(.1)); g.lineTo(X(.012), Y(.345)); g.quadraticCurveTo(X(.014), Y(.412), X(.075), Y(.414)); g.lineTo(X(.6), Y(.42)); g.quadraticCurveTo(X(.655), Y(.42), X(.692), Y(.375)); g.lineTo(X(.79), Y(.262)); g.quadraticCurveTo(X(.93), Y(.236), X(.972), Y(.186)); g.quadraticCurveTo(X(.99), Y(.16), X(.988), Y(.1)); g.closePath(); };
    body(); g.fillStyle = up(.1, .42, ['#a9a79f', '#77777c', '#55576a']); g.fill(); g.save(); body(); g.clip(); g.fillStyle = up(.1, .24, ['#2f7683', '#16404f']); g.fillRect(X(0), Y(.238), l, .15 * l); g.fillStyle = '#d97c3c'; g.fillRect(X(0), Y(.25), l, .012 * l); g.restore(); body(); g.strokeStyle = '#1a2036'; g.lineWidth = 1.2; g.stroke(); D.path(g, P([[.03, .398], [.05, .411], [.6, .419], [.655, .412], [.692, .375], [.79, .262], [0.8539, 0.2483], [0.9055, 0.2308], [0.9449, 0.2103]]), 'rgba(214,228,255,.55)', Math.max(1, l * .003));
    /* cab: window, door, light, wheels */
    shape([[.652, .268], [.652, .378], [.682, .364], [.768, .268]], up(.268, .378, ['#26345f', '#0b1024'])); if (lit) shape([[.652, .268], [.652, .378], [.682, .364], [.768, .268]], 'rgba(255,190,110,' + (.2 * lit).toFixed(3) + ')'); D.path(g, P([[.643, .115], [.643, .386], [.686, .37], [.778, .263], [.778, .115]]), 'rgba(10,14,28,.55)', 1.2); rect(.66, .222, .685, .229, .003, '#c8cee0'); D.box(g, X(.782), Y(.292), l * .014, l * .03, 3, '#141a2e', '#6b7492', 1); g.beginPath(); g.ellipse(X(.957), Y(.186), l * .017, l * .012, .5, 0, TAU); g.fillStyle = '#cfd8ea'; g.fill(); rect(.89, .1, .992, .122, .008, '#2a3048'); rect(.006, .1, .05, .118, .006, '#2a3048'); rect(.012, .19, .022, .235, .003, '#b3392f');
    [.185, .81].forEach(u => { const r = l * .062; g.save(); g.beginPath(); g.rect(X(u) - r * 1.3, Y(.17), r * 2.6, .072 * l); g.clip(); D.dot(g, X(u), Y(0) - r, r * 1.18, '#05070d'); g.restore(); D.dot(g, X(u), Y(0) - r, r, '#0c0f19'); D.ring(g, X(u), Y(0) - r, r * .97, '#39405a', Math.max(1, l * .005)); D.dot(g, X(u), Y(0) - r, r * .56, D.fade(g, X(u) - r * .5, Y(0) - r * 1.5, X(u) + r * .5, Y(0) - r * .5, ['#d7dcea', '#6f7690'])); D.dot(g, X(u), Y(0) - r, r * .17, '#2a3048'); });

    /* the room */
    const room = () => { g.beginPath(); g.moveTo(X(.035), Y(.145)); g.lineTo(X(.035), Y(.35)); g.quadraticCurveTo(X(.036), Y(.396), X(.08), Y(.397)); g.lineTo(X(.615), Y(.4)); g.lineTo(X(.615), Y(.145)); g.closePath(); };
    room(); g.fillStyle = up(.145, .4, ['#a87a4c', '#805637', '#573a28']); g.fill(); g.save(); room(); g.clip(); for (let u = .065; u < .615; u += .03) D.line(g, X(u), Y(.4), X(u), Y(.145), 'rgba(40,22,10,.28)', 1);
    /* a window with a curtain, a shelf with books */
    rect(.095, .285, .2, .352, .008, up(.285, .352, ['#1a2750', '#0a1030']), '#e6d3b0', Math.max(1.2, l * .005)); [[.12, .335], [.16, .32], [.178, .342], [.137, .306]].forEach(([u, v]) => D.dot(g, X(u), Y(v), Math.max(.7, l * .0016), '#dfe6ff')); [[.093, .112], [.183, .202]].forEach(([a, b]) => rect(a, .28, b, .358, .004, '#b5513f'));
    rect(.34, .283, .47, .29, 0, '#d9b98a'); [['#7fb2c9', .02], ['#d98a4a', .026], ['#e0d2a8', .018], ['#9c5c6e', .024]].forEach(([c, t], i) => rect(.43 + i * .009, .29, .438 + i * .009, .29 + t, .001, c)); 
    /* bed with a sleeper, refrigerator, kitchen, seat with the battery below it */
    rect(.043, .145, .236, .2, .004, '#6b4630', '#3b2417', 1); rect(.06, .155, .14, .19, .003, '#7d5439', '#3b2417', 1); rect(.148, .155, .228, .19, .003, '#7d5439', '#3b2417', 1); rect(.041, .2, .238, .22, .008, '#e8e4dc'); rect(.046, .216, .092, .238, .01, '#fbf8f0'); D.dot(g, X(.09), Y(.243), l * .0165, '#e2b08c'); g.beginPath(); g.arc(X(.09), Y(.243), l * .0172, Math.PI * .75, Math.PI * 1.75); g.closePath(); g.fillStyle = '#3a2416'; g.fill();
    const w = o.warm || 0; g.beginPath(); g.moveTo(X(.1), Y(.214)); g.quadraticCurveTo(X(.104), Y(.262), X(.135), Y(.258)); g.quadraticCurveTo(X(.18), Y(.25), X(.236), Y(.24)); g.quadraticCurveTo(X(.243), Y(.225), X(.24), Y(.206)); g.lineTo(X(.1), Y(.206)); g.closePath(); g.fillStyle = up(.206, .262, [D.mixed('#6f86c4', '#ff9a5c', w), D.mixed('#3b4c86', '#c4482c', w)]); g.fill(); [.135, .165, .195, .222].forEach(u => D.path(g, P([[u, .208], [u + .004, .23], [u + .001, .25 - (u - .135) * .11]]), D.mixed('#9fb2e6', '#ffd08a', w), Math.max(.8, l * .0024)));
    rect(.287, .145, .353, .264, .006, D.fade(g, X(.287), 0, X(.353), 0, ['#f3f5fa', '#c3c9da']), '#7f869e', 1); D.line(g, X(.287), Y(.222), X(.353), Y(.222), '#7f869e', 1); [[.23, .25], [.175, .21]].forEach(([a, b]) => D.line(g, X(.294), Y(a), X(.294), Y(b), '#7f869e', Math.max(1.2, l * .004)));
    rect(.362, .145, .452, .218, .003, '#8a5f3f', '#3b2417', 1); rect(.358, .218, .456, .227, .002, '#e6d8bf'); [[.367, .404], [.41, .447]].forEach(([a, b]) => { rect(a, .153, b, .21, .002, '#9d6f4b', '#3b2417', 1); D.dot(g, X((a + b) / 2), Y(.202), Math.max(1, l * .0025), '#f0dcb4'); }); rect(.372, .227, .387, .25, .003, '#5f9c8c'); D.path(g, P([[.38, .25], [.374, .268]]), '#78b26a', Math.max(1.2, l * .005)); D.path(g, P([[.38, .25], [.387, .272]]), '#8cc47c', Math.max(1.2, l * .005)); rect(.428, .227, .443, .243, .003, '#d9d3e2');
    rect(.53, .215, .612, .232, .006, '#3c7f8c'); rect(.6, .232, .614, .3, .006, '#3c7f8c'); rect(.53, .145, .538, .215, 0, '#5a3b28');
    g.fillStyle = 'rgba(6,9,26,' + (.76 * (1 - lit)).toFixed(3) + ')'; g.fillRect(X(0), Y(.42), l * .65, l * .3); [[AT[0], f.on[0]], [AT[3], f.on[3]]].forEach(([u, k]) => { if (k > .01) D.glow(g, X(u), Y(.335), l * .22, [255, 214, 150], .55 * k); }); if (w > .01) D.glow(g, X(.16), Y(.235), l * .12, [255, 140, 70], .5 * w); g.restore(); room(); g.strokeStyle = D.mixed('#8f97b3', '#ffe9c4', lit); g.lineWidth = Math.max(1.3, l * .0035); g.stroke();

    /* wires: plus along the ceiling, minus along the floor, each thing between the two */
    const W = Math.max(4.6, l * .0125), T = Math.max(3.4, W * .66), V = .37, B = .122, bus = [[AT[0], V], [AT[1], V], [AT[2], V], [AT[3], V], [.59, V], [.59, .2]], low = [[AT[0], B], [AT[1], B], [AT[2], B], [AT[3], B], [.556, B], [.556, .2]], top = [.35, .264, .347, .35], end = [.322, .145, .32, .322], go = [], back = [];
    for (let i = 0; i < 4; i++) { go.push(U.way(P(i === 3 ? [bus[5], bus[4], bus[3]] : [bus[i + 1], bus[i]]), W)); back.push(U.way(P(i === 3 ? [low[3], low[4], low[5]] : [low[i], low[i + 1]]), W)); } const part = AT.map((u, i) => [U.way(P([[u, V], [u, top[i]]])), U.way(P([[u, end[i]], [u, B]]))]), dots = Math.max(9, l * .024), r = Math.max(1.35, l * .0036);
    if (o.bed) { const q = [P([[.602, .2], [.602, .388], [.05, .388], [.05, .235]]), P([[.05, .212], [.05, .108], [.566, .108], [.566, .2]])].map(p => U.way(p, W)); q.forEach(p => { D.path(g, p.pts, '#0b0d17', o.bed + 2); D.path(g, p.pts, o.live ? '#d8894e' : '#7a5a48', o.bed); }); if (o.live) q.forEach(p => U.flow(g, p, f.bed * l * .03, { gap: dots, r: Math.max(1.2, r * .8), c: '#fff0c8' })); }
    U.wires(g, part.flat().map(p => p.pts), { open: true, w: T }); U.wires(g, [...go, ...back].map(p => p.pts), { open: true, w: W }); const S = l * .03, tint = k => k > .02 ? U.GOLD : U.STILL; part.forEach((p, i) => p.forEach(q => U.flow(g, q, f.part[i] * S, { gap: dots, r: r * .9, c: tint(f.on[i]) }))); let sum = 0; f.on.forEach((k, i) => { sum += k; [go[i], back[i]].forEach(q => U.flow(g, q, f.rail[i] * S, { gap: dots, r, c: tint(sum) })); });
    /* lamps, fan, light of the refrigerator, battery, fuse */
    [[AT[0], f.on[0]], [AT[3], f.on[3]]].forEach(([u, k]) => { if (k > .02) { D.glow(g, X(u), Y(.33), l * .07, [255, 226, 165], .95 * k); } D.dot(g, X(u), Y(.329), l * .0125, D.mixed('#6b7086', '#fff6d8', Math.min(1, k))); shape([[u - .008, .353], [u + .008, .353], [u + .022, .332], [u - .022, .332]], D.fade(g, X(u - .02), 0, X(u + .02), 0, ['#c25a3c', '#7c3222'])); });
    const fx = X(AT[2]), fy = Y(.333), fr = l * .034; D.box(g, fx - l * .008, fy - l * .012, l * .016, l * .022, 2, '#c3c9da', '#5a617c', 1); for (let i = 0; i < 3; i++) { const c = Math.cos(f.turn + i * TAU / 3) * fr; D.line(g, fx, fy, fx + c, fy + l * .002, f.on[2] > .02 ? 'rgba(220,228,250,.75)' : '#aab2cc', Math.max(1.6, l * .006)); } D.dot(g, X(.341), Y(.25), Math.max(1.3, l * .0042), D.mixed('#2c4a52', '#7df6ff', f.on[1])); if (f.on[1] > .02) D.glow(g, X(.341), Y(.25), l * .018, [120, 240, 255], .7 * f.on[1]);
    rect(.543, .147, .608, .2, .004, up(.147, .2, ['#4d5a8e', '#242c50']), '#97a1cc', 1); [[.59, D.c.plus], [.556, D.c.minus]].forEach(([u, c]) => D.box(g, X(u) - l * .006, Y(.207), l * .012, l * .009, 1, c)); const fh = l * .036, fw = Math.max(7, l * .021); D.box(g, X(.59) - fw / 2, Y(.3) - fh / 2, fw, fh, 2, o.fuse || '#0a0d18', o.fuse ? '#fff' : '#ff9a7a', 1.1); if (o.bed) D.box(g, X(.602) - fw / 2, Y(.352) - fh / 2, fw, fh, 2, '#d8403a', '#fff', 1.1); if (!o.fuse) D.line(g, X(.59) - fw * .3, Y(.3) + fh * .3, X(.59) + fw * .3, Y(.3) - fh * .3, '#ff9a7a', 1.3);
    /* a string of lights along the roof */
    if (o.party > .01) { const q = [.02, .165, .31, .455, .6], c = ['#ffd36b', '#ff9d7a', '#ffe9b0', '#ffb45c']; for (let i = 0; i < 4; i++) { const m = [], a = q[i], b = q[i + 1]; for (let j = 0; j <= 6; j++) { const u = j / 6; m.push([a + (b - a) * u, .43 + .004 * (i + u) - .05 * u * (1 - u)]); } D.path(g, P(m), 'rgba(200,205,225,.6)', 1); m.slice(1, 6).forEach(([u, v], j) => { const k = c[(i * 5 + j) % 4]; D.glow(g, X(u), Y(v - .006), l * .02, [255, 200, 110], .8 * o.party); D.dot(g, X(u), Y(v - .006), Math.max(1.4, l * .0046), D.mixed('#3a3f55', k, o.party)); }); } }
    return { X, Y };
  };

  L.unit({
    id: 'unit-11', n: 11, title: 'Electric Circuits',
    lead: 'What flows through a wire, what pushes it, and what gets in its way? In six stops you measure currents, warm up cords, trip a breaker and build your own circuits. At the end you wire a camper van and find out why a lamp in it stays dark.',
    groups: [
      { title: 'Push and flow', ids: ['current', 'ohm', 'wire', 'power'] },
      { title: 'Circuits', ids: ['series', 'parallel', 'finale'] }
    ],
    formulas: [
      { title: 'Current', rows: [
        ['*I* = ' + F('*Q*', '*t*'), 'Current: the charge that passes one place, divided by the time. 1 ampere (A) is 1 coulomb (C) in every second.'],
        ['*Q* = *I* *t*', 'The charge that passes in the time *t*.'],
        ['*N* = ' + F('*Q*', '*e*'), 'The number of electrons in the charge *Q*.']] },
      { title: 'Ohm\u2019s law', rows: [
        ['*V* = *I* *R*', 'Voltage is current times resistance. 1 volt (V) means 1 joule for every coulomb.'],
        ['*I* = ' + F('*V*', '*R*'), 'The current that a voltage drives through a resistance.'],
        ['*R* = ' + F('*V*', '*I*'), 'Resistance: how many volts it takes for each ampere. Its unit is the ohm (\u03a9).']] },
      { title: 'Wires', rows: [
        ['*R* = ' + F('*\u03c1* *L*', '*A*'), 'Resistance of a wire: the resistivity *\u03c1* of its metal times its length *L*, divided by the area *A* of its cross section.'],
        ['*A* = ' + F('*\u03c1* *L*', '*R*'), 'The area a wire needs when its resistance is given.'],
        ['*A* = ' + F('\u03c0 *d*^{2}', '4'), 'The area of a round wire from its diameter *d*. Twice the diameter gives four times the area.'],
        ['lost voltage = *I* \u00d7 *R*_{cord}', 'The volts that get lost in a cord. Count the wire there and the wire back.']] },
      { title: 'Power and energy', rows: [
        ['*P* = *I* *V*', 'Power is current times voltage. 1 watt (W) is 1 joule in every second.'],
        ['*I* = ' + F('*P*', '*V*'), 'The current that a machine draws.'],
        ['*P* = *I*^{2} *R* &nbsp; and &nbsp; *P* = ' + F('*V*^{2}', '*R*'), 'The heat that a resistance makes in every second. Take the first form when you know the current through it, and the second one when you know the voltage across it.'],
        ['*R* = ' + F('*V*^{2}', '*P*'), 'The resistance of a heating wire.'],
        ['*E* = *P* *t*', 'Energy is power times time. Kilowatts times hours give kilowatt-hours (kWh).'],
        ['cost = *E* \u00d7 price of 1 kWh', 'What the energy costs.']] },
      { title: 'In a row (series)', rows: [
        ['*I* is the same everywhere', 'There is only one path for the charge.'],
        ['*V* = *V*_{1} + *V*_{2} + *V*_{3}', 'The parts share the voltage of the battery.'],
        ['*R*_{s} = *R*_{1} + *R*_{2} + *R*_{3}', 'The resistance of the whole row.'],
        ['*V*_{1} = *I* *R*_{1}', 'The voltage across one part.'],
        ['*R* = ' + F('*V* \u2212 *V*_{LED}', '*I*'), 'The resistor for an LED, or for any part that needs less voltage than the battery gives. The resistor takes the volts that are left over.'],
        ['voltage outside = *V* \u2212 *I* \u00d7 *R*_{inside}', 'What a battery has left when it has a resistance inside.']] },
      { title: 'Side by side (parallel)', rows: [
        ['*V* is the same for every branch', 'Each branch reaches from plus to minus.'],
        ['*I* = *I*_{1} + *I*_{2} + *I*_{3}', 'The currents of the branches add up in the main wire.'],
        [F('1', '*R*_{p}') + ' = ' + F('1', '*R*_{1}') + ' + ' + F('1', '*R*_{2}') + ' + ' + F('1', '*R*_{3}'), 'The resistance *R*_{p} of all branches together. At the end, turn it over.'],
        ['*R*_{p} = ' + F('*V*', '*I*'), 'The same, from the voltage and the current in the main wire.'],
        ['*R*_{p} = ' + F('*R*', '*n*'), 'The short form for *n* equal branches.']] },
      { title: 'Batteries', rows: [
        ['time = ' + F('ampere-hours', 'amperes'), 'How many hours a battery can run something. 1 ampere-hour (Ah) is 1 A for 1 hour.']] },
      { title: 'Units and constants', rows: [
        ['*e*', '1.60 \u00d7 10^{\u221219} C, the charge of one electron (without its minus sign)'],
        ['1 mA', '0.001 A. So 1,000 mA are 1 A.'],
        ['1 k\u03a9', '1,000 \u03a9'],
        ['1 mm^{2}', '10^{\u22126} m^{2}'],
        ['1 kWh', '1,000 watt-hours (Wh), or 3,600,000 J']] },
      { title: 'Resistivity *\u03c1* at room temperature', rows: Object.values(U.METAL).map(([n, r]) => [n.toLowerCase(), L.sciPic(r) + ' \u03a9\u00b7m']) },
      { title: 'Copper wires in the USA', rows: Object.keys(U.GAUGE).reverse().map(q => ['gauge ' + q, L.fix(U.GAUGE[q], 2) + ' mm thick, area ' + L.num(U.area(U.GAUGE[q])) + ' mm^{2}']) },
      { title: 'Current through the body', rows: [
        ['1 mA', 'You can just feel it.'], ['10 to 20 mA', 'Muscles cramp. The hand cannot let go, and breathing can stop.'], ['100 to 300 mA', 'The heart can stop.']] }
    ],
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, ohm = kept('ohm', 'lab1'), van = kept('finale', 'lab1').t || {}, fault = kept('finale', 'lab2'), card = (title, ...p) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), ...p.filter(Boolean).map(s => el('p', { html: L.mk(s) }))));
      if (U.ohmBook && ohm.pts && ohm.pts.length) { U.ohmBook.known = ohm.mine != null; L.notebookReport(host, U.ohmBook.report, ohm.pts, 'My voltages and currents'); if (ohm.mine != null) host.lastElementChild.append(el('p', { html: L.mk('My result for the mystery part: <b>' + L.num(ohm.mine) + ' \u03a9</b>.') })); }
      if (van.amp) card('My camper van', ['Current of all things together: <b>7.67 A</b>', van.fuse && 'smallest fuse that holds: <b>10 A</b>', van.time && 'half of the battery lasts <b>6.5 hours</b> without the blanket', van.wire && 'wire to the blanket: <b>gauge 12</b>'].filter(Boolean).join(', ') + '.', fault.found && 'I repaired its lamp ' + (fault.found === 1 ? 'once' : fault.found + ' times') + (fault.best ? '. My best search took ' + fault.best + (fault.best === 1 ? ' measurement.' : ' measurements.') : '.'));
    },
    /* A van at night. One thing after the other goes on, and with each one more current flows. */
    hero(host) {
      const f = U.vanFlow(); let last = null; L.scene(host, { height: w => w < 480 ? 250 : 430, at: 9, label: 'A camper van at night, cut open from the side. Lamps, a fan and a refrigerator go on one after the other, and light runs through the wires.', draw(g, w, h, t) {
        const T = t % 19, k = a => Math.max(0, Math.min(1, (T - a) / .5, (18 - T) / .8)), dt = last == null ? 0 : Math.max(0, Math.min(.05, t - last)); last = t; f.step(dt, [k(5.5), k(4), k(2.5), k(1)], 5 * k(7)); const y = h * .84, l = Math.min(w * .97, (y - h * .1) / .44, 860), x = w < 700 ? (w - l) / 2 : (w - l) * .5;
        U.night(g, w, h, y, { moon: [w - Math.max(34, w * .06), h * .15, Math.max(11, h * .036)], firs: [[w * .03, h * .5], [w * .965, h * .42], [w * .9, h * .3]] }); U.van(g, x, y, l, f, { warm: k(7), party: k(8.5), fuse: '#d8403a', bed: Math.max(2, l * .006), live: k(7) > .05 });
        const s = l < 420 ? 17 : 24, by = y + (h - y) * .5; D.lcd(g, w / 2, by, L.fix(f.amps, 1) + ' A', { w: s * 4.6, s, c: U.GOLD });
      } });
    },
    cover(g, w, h) { const f = U.vanFlow(), y = h * .86, l = Math.min(w * 1.02, (y - h * .06) / .44); f.step(0, [1, 1, 1, 1], 5); f.turn = .4; U.night(g, w, h, y, { moon: [w * .9, h * .16, h * .055], firs: [[w * .02, h * .5], [w * .98, h * .45]] }); U.van(g, (w - l) / 2, y, l, f, { warm: 1, party: 1, fuse: '#d8403a' }); }
  });
})();
