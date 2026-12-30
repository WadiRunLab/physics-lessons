/* Chapter 23: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share: directions by the cross product, signs for "toward you" and "away from you", wires, coils, a scope. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* K: mu_0 / (2 pi) in T m/A. The colors are those of the lesson on magnetism: current gold, field violet, north red, south blue. */
  const U = L.c23 = { K: 2e-7, RED: '#e04a40', BLUE: '#3f74e0', CUR: '#ffd76a', COPPER: '#c4784a', STEEL: '#9aa3ba' };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* A random problem in which two typical mistakes never give the same number, and none gives the right one: it is drawn again until that is so. */
  U.fresh = make => (r, k) => { let q; for (let i = 0; i < 80; i++) { q = make(r, k); if (q.ans == null) break; const t = (q.traps || []).map(e => e[0]).filter(isFinite), far = (a, b, d) => Math.abs(a - b) > d * Math.min(Math.abs(a), Math.abs(b)); if (t.every((v, j) => far(v, q.ans, .035) && t.slice(j + 1).every(u => far(v, u, .026)))) break; } return q; };

  /* ---------- directions ---------- On the screen x points to the right, y up, and z toward you. */
  U.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* where a field B pushes a charge that moves along v (or a wire with a current along v). q = -1 for electrons. The result has the length 1, or 0 when there is no push. */
  U.side = (v, B, q) => { const c = U.cross(v, B), n = Math.hypot(...c) || 1; return c.map(x => x ? (q || 1) * x / n : 0); };

  /* n places in a square, spread out by chance but never close together: for electrons in a metal. Always the same ones for the same key. */
  U.scatter = (n, key) => { const r = L.rng(key), p = []; for (let i = 0; i < n; i++) { let best = null, far = -1; for (let j = 0; j < 14; j++) { const q = [r(), r()], d = p.reduce((m, e) => { const a = Math.abs(e[0] - q[0]); return Math.min(m, Math.hypot(Math.min(a, 1 - a), e[1] - q[1])); }, 9); if (d > far) { far = d; best = q; } } p.push(best); } return p; };

  /* ---------- signs ---------- an arrow that points at you shows its tip, one that points away shows its feathers */
  U.toward = (g, x, y, r, c) => { D.ring(g, x, y, r, c, Math.max(1.2, r * .2)); D.dot(g, x, y, r * .34, c); };
  U.away = (g, x, y, r, c) => { const k = r * .62; D.ring(g, x, y, r, c, Math.max(1.2, r * .2)); D.line(g, x - k, y - k, x + k, y + k, c, Math.max(1.2, r * .2)); D.line(g, x - k, y + k, x + k, y - k, c, Math.max(1.2, r * .2)); };
  /* a field straight through the picture: rows of these signs. z > 0 toward you, z < 0 away; a: how strong it looks, 0 to 1; hide(x, y) leaves places free */
  U.field = (g, x, y, w, h, gap, r, z, a, hide) => { const n = Math.max(1, Math.round(w / gap)), m = Math.max(1, Math.round(h / gap)); if (a <= 0) return; const c = 'rgba(185,170,255,' + lim(a, 0, 1).toFixed(2) + ')'; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const px = x + w * (i + .5) / n, py = y + h * (j + .5) / m; if (!hide || !hide(px, py)) (z > 0 ? U.toward : U.away)(g, px, py, r, c); } };

  /* a force arrow with a dark edge, so that it can be seen on everything. It starts with a dot on the thing it acts on. */
  U.pull = (g, x, y, vx, vy, w, c) => { w = w || 4.5; c = c || D.c.force; const n = Math.hypot(vx, vy); D.dot(g, x, y, w * .8 + 1.8, 'rgba(8,6,4,.8)'); if (n > 3) { const k = (n + 2.5) / n; D.arrow(g, x, y, x + vx * k, y + vy * k, 'rgba(8,6,4,.8)', w + 3.6); D.arrow(g, x, y, x + vx, y + vy, c, w); } D.dot(g, x, y, w * .8, c); };
  /* a soft shadow below something */
  U.lift = (g, f, blur, y) => { const t = g.getTransform(), k = Math.hypot(t.a, t.b); g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = (blur || 10) * k; g.shadowOffsetY = (y == null ? 4 : y) * k; f(); g.restore(); };
  /* light that adds to what is there */
  U.shine = (g, x, y, r, c, a) => { if (a <= .01) return; g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r, c, a); g.globalCompositeOperation = 'source-over'; };
  /* a line that glows, for the trace of a scope or a ring of current */
  U.neon = (g, pts, c, w, a) => { g.save(); g.globalAlpha *= (a == null ? 1 : a); const k = g.globalAlpha; g.globalAlpha = k * .16; D.path(g, pts, c, w * 4.4); g.globalAlpha = k * .3; D.path(g, pts, c, w * 2.3); g.globalAlpha = k; D.path(g, pts, c, w); g.restore(); };

  /* ---------- solid things ---------- a turned set of axes is three rows: M[0], M[1], M[2] are the pictures of the x, y and z axis.
     A camera: turned by b about the upright axis and tipped down by a. P(x, y, z) gives [x on the screen, y on the screen, how near]. ox, oy: where the middle of the space is on the screen, s: pixels for one unit. */
  U.see = (M, p) => [0, 1, 2].map(i => p[0] * M[0][i] + p[1] * M[1][i] + p[2] * M[2][i]);
  U.cam = (a, b, ox, oy, s) => { const M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => { const x = v[0] * Math.cos(b) + v[2] * Math.sin(b), z = v[2] * Math.cos(b) - v[0] * Math.sin(b); return [x, v[1] * Math.cos(a) - z * Math.sin(a), z * Math.cos(a) + v[1] * Math.sin(a)]; }), P = (x, y, z) => { const q = U.see(M, [x, y, z]); return [ox + q[0] * s, oy - q[1] * s, q[2]]; }; P.M = M; P.s = s; return P; };
  /* A solid block from the corner lo to the corner hi. Only the three faces that point to you are drawn; light comes from above. o: only (list of axes 0, 1, 2), edge (color of the edges), glass (0 to 1: how much you see of it) */
  U.brick = (g, P, lo, hi, c, o) => {
    o = o || {}; [0, 1, 2].map(i => [i, P.M[i][2]]).filter(q => Math.abs(q[1]) > .02 && (!o.only || o.only.includes(q[0]))).forEach(([i, n]) => {
      const f = n > 0 ? hi[i] : lo[i], j = (i + 1) % 3, k = (i + 2) % 3, p = [[lo[j], lo[k]], [hi[j], lo[k]], [hi[j], hi[k]], [lo[j], hi[k]]].map(([u, v]) => { const q = [0, 0, 0]; q[i] = f; q[j] = u; q[k] = v; return P(...q); }), y = p.map(q => q[1]), t = Math.min(...y), b = Math.max(...y), s = i === 1 ? n > 0 ? .34 : -.6 : i === 0 ? -.3 : -.06;
      g.beginPath(); p.forEach((q, m) => g[m ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.save(); if (o.glass) g.globalAlpha *= o.glass; g.fillStyle = D.fade(g, 0, t, 0, b + .1, [D.shade(c, s + .1), D.shade(c, s - .14)]); g.fill(); g.restore(); g.strokeStyle = o.edge || D.shade(c, s + .24); g.lineWidth = 1; g.stroke();
    });
  };

  /* ---------- wires ----------
     A way is a line through points with round corners. at(d): the place after d pixels, [x, y, angle]. */
  U.way = (pts, r) => {
    const q = []; pts.forEach((p, i) => {
      const a = pts[i - 1], b = pts[i + 1]; if (!a || !b || !r) { q.push(p); return; } const m = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, n = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, k = Math.min(r, m / 2, n / 2), s = [p[0] + (a[0] - p[0]) * k / m, p[1] + (a[1] - p[1]) * k / m], e = [p[0] + (b[0] - p[0]) * k / n, p[1] + (b[1] - p[1]) * k / n];
      for (let j = 0; j <= 7; j++) { const t = j / 7, u = 1 - t; q.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]); }
    });
    const s = [0]; for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    return { pts: q, len: s[s.length - 1], at: d => { let i = 1; while (i < q.length - 1 && s[i] < d) i++; const a = q[i - 1], b = q[i], u = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; } };
  };
  /* a wire: a dark edge, the metal or its cover, and a line of light on it */
  U.wire = (g, pts, c, w) => { w = w || 5; D.path(g, pts, 'rgba(7,6,10,.92)', w + 2.6); D.path(g, pts, D.shade(c, -.28), w); g.save(); g.translate(-w * .1, -w * .16); D.path(g, pts, D.shade(c, .1), w * .56); D.path(g, pts, D.shade(c, .55), w * .18); g.restore(); };
  /* the current in a wire: small arrowheads that run along the way. off: how far they have moved (pixels), dir: 1 or -1. o: gap, k (size), c, from, to */
  U.run = (g, way, off, dir, o) => { o = o || {}; const gap = o.gap || 34, k = o.k || 4.4, a = o.from || 0, b = o.to == null ? way.len : o.to; for (let d = a + ((off % gap) + gap) % gap; d < b; d += gap) { if (d < a + 3 || d > b - 3) continue; const [x, y, q] = way.at(d), c = Math.cos(q) * dir, s = Math.sin(q) * dir; D.path(g, [[x - c * k * .8 - s * k, y - s * k * .8 + c * k], [x + c * k * .8, y + s * k * .8], [x - c * k * .8 + s * k, y - s * k * .8 - c * k]], o.c || '#ffe9a8', o.w || 2.2); } };
  /* a round bar of metal between two points, t thick, lit from above and from the left */
  U.bar = (g, x1, y1, x2, y2, t, c) => { const n = Math.hypot(x2 - x1, y2 - y1) || 1; let nx = (y2 - y1) / n * t / 2, ny = -(x2 - x1) / n * t / 2; if (ny > 0 || (Math.abs(ny) < 1e-6 && nx > 0)) { nx = -nx; ny = -ny; } g.lineCap = 'round'; D.line(g, x1, y1, x2, y2, 'rgba(5,5,9,.9)', t + 2.8); D.line(g, x1, y1, x2, y2, D.fade(g, x1 + nx, y1 + ny, x1 - nx, y1 - ny, [D.shade(c, .5), D.shade(c, .62), c, D.shade(c, -.62)]), t); g.lineCap = 'butt'; };
  /* one half of a painted magnet, lit from above. side: -1 rounds the left end, 1 the right end, 0 none, 2 both */
  U.half = (g, x, y, w, h, c, side) => { const r = Math.min(3.5, w / 3); g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, side === 2 ? r : side < 0 ? [r, 0, 0, r] : side > 0 ? [0, r, r, 0] : 0); else g.rect(x, y, w, h); g.fillStyle = D.fade(g, 0, y, 0, y + h, [[0, D.shade(c, .52)], [.1, D.shade(c, .2)], [.5, c], [1, D.shade(c, -.48)]]); g.fill(); };
  /* A coil seen from the side, its axis level, middle at (x, y), n turns, l long, h high. The halves near to you are drawn last. o: part ('back' or 'front', else both), c, w */
  U.coil = (g, x, y, l, h, n, o) => {
    o = o || {}; const c = o.c || '#d98a4e', w = o.w || Math.max(2, Math.min(5, l / n * .55)), e = Math.min(h * .16, l / n * 1.5), X = i => x - l / 2 + l * (i + .5) / n; g.lineCap = 'round';
    if (o.part !== 'front') for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(X(i), y, e, h / 2, 0, Math.PI / 2, Math.PI * 1.5); g.strokeStyle = D.shade(c, -.62); g.lineWidth = w; g.stroke(); }
    if (o.part !== 'back') for (let i = 0; i < n; i++) [[-.55, w + 1.6], [0, w], [.45, w * .36]].forEach(([k, q]) => { g.beginPath(); g.ellipse(X(i), y, e, h / 2, 0, -Math.PI / 2, Math.PI / 2); g.strokeStyle = k < 0 ? 'rgba(20,8,2,.8)' : D.shade(c, k); g.lineWidth = q; g.stroke(); }); g.lineCap = 'butt';
  };

  /* A row of signs with their names. list: [name, color, kind], kind: 'arrow', 'run' (current), 'away', 'toward', 'dot', 'line' */
  U.legend = (g, x, y, list, gap) => { list.forEach(([n, c, kind]) => {
    if (kind === 'away' || kind === 'toward') { U[kind](g, x + 7, y, 6, c); x += 20; } else if (kind === 'dot') { D.dot(g, x + 5, y, 5, c); x += 16; } else if (kind === 'line') { D.line(g, x, y, x + 18, y, c, 3); x += 24; } else if (kind === 'run') { [4, 13].forEach(k => D.path(g, [[x + k - 3, y - 4], [x + k + 2, y], [x + k - 3, y + 4]], c, 2.2)); x += 22; } else { D.arrow(g, x, y, x + 20, y, c, 3); x += 26; }
    x += D.text(g, n, x, y + .5, { s: 13, b: 600, c, halo: '#0a0b13' }) + (gap || 16);
  }); return x; };

  /* A scope: a dark screen with a grid of nx times ny boxes. draw(X, Y) gets the two scales: X(0..1), Y(-1..1). */
  U.scope = (g, x, y, w, h, nx, ny, draw) => { D.box(g, x, y, w, h, 6, D.fade(g, 0, y, 0, y + h, ['#0a1417', '#050a0d']), '#46545f', 1.4); for (let i = 1; i < nx; i++) D.line(g, x + w * i / nx, y + 2, x + w * i / nx, y + h - 2, 'rgba(120,190,190,.13)', 1); for (let i = 1; i < ny; i++) D.line(g, x + 2, y + h * i / ny, x + w - 2, y + h * i / ny, 'rgba(120,190,190,' + (i * 2 === ny ? .34 : .13) + ')', 1); g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); g.clip(); draw(u => x + w * u, v => y + h / 2 - v * h / 2); g.restore(); };

  /* A meter with a needle and its zero in the middle. a: -1 to 1. o: left, right (names of the two sides), name */
  U.needle = (g, x, y, w, h, a, o) => { o = o || {}; const ox = x + w / 2, oy = y + h - 12, R = Math.min(h - 30, w * .52); D.box(g, x, y, w, h, 7, D.fade(g, 0, y, 0, y + h, ['#f5efdf', '#d9cfb6']), '#4a4436', 2); for (let i = -5; i <= 5; i++) { const q = i * 10 * Math.PI / 180, l = i % 5 ? 5 : 9; D.line(g, ox + Math.sin(q) * R, oy - Math.cos(q) * R, ox + Math.sin(q) * (R - l), oy - Math.cos(q) * (R - l), '#3b3526', i % 5 ? 1.1 : 2); } D.text(g, '0', ox, oy - R - 8, { a: 'center', s: 12.5, b: 700, c: '#3b3526' }); if (o.left) D.text(g, o.left, x + 7, oy + 2, { s: 12.5, b: 700, c: '#3b3526' }); if (o.right) D.text(g, o.right, x + w - 7, oy + 2, { a: 'right', s: 12.5, b: 700, c: '#3b3526' }); const q = lim(a, -1, 1) * 50 * Math.PI / 180; D.line(g, ox, oy, ox + Math.sin(q) * (R - 2), oy - Math.cos(q) * (R - 2), '#c8322a', 2.6); D.dot(g, ox, oy, 4.6, '#2a2519'); };
  /* A switch for sound on the button with the name key. It starts only from a click. When the picture leaves the screen, the clock of the experiment stops: then the sound goes off and stays off. */
  U.sound = (lab, key, type) => {
    const tone = L.tone(type); let on = false, last = 0; const show = () => { const c = lab.ctl[key]; if (c) { c.b.textContent = on ? 'Sound off' : 'Sound on'; c.b.setAttribute('aria-pressed', on); } };
    return { get on() { return on; }, flip(f, vol) { on = !on; if (on) tone.on(f, vol); else tone.off(); last = Date.now() + 1500; show(); }, play(f, vol) { const n = Date.now(); if (on && n - last > 900) { on = false; tone.off(); show(); } last = n; if (on) tone.on(f, vol); }, off() { on = false; tone.off(); show(); } };
  };

  /* smoke or steam that rises from (x, y). r: size, a: how dense */
  U.puffs = (g, x, y, r, t, a, c) => { if (a > .01) for (let i = 0; i < 5; i++) { const u = (t * .4 + i / 5) % 1; D.glow(g, x + Math.sin(i * 2.4 + u * 4) * r * .5, y - u * r * 4.5, r * (.6 + u), c || [190, 194, 206], a * (1 - u) * Math.min(1, u * 5)); } };
  /* the dark room behind an experiment */
  U.room = (g, w, h, x, y, r) => { g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0d0f1a', '#06070c']); g.fillRect(0, 0, w, h); if (r) D.glow(g, x, y, r, [120, 130, 200], .2); };

  /* ---------- the front page ---------- A brake that touches nothing: a metal disk turns between the poles of a magnet that reaches over its far edge.
     Seen from above it turns counterclockwise, so its metal moves to the left under the pole, and the field points down there. v x B drives the current toward the middle of the disk.
     It closes in two rings: counterclockwise in the metal that is about to come under the pole (right), clockwise in the metal that has just passed it (left). Angles: 0 is right, a quarter of a turn is far away. */
  const brake = (g, w, h, t) => {
    const s = Math.min((h - 14) / 1.86, w / 2.72), P = U.cam(.55, -.34, w / 2, 8 + 1.13 * s + Math.max(0, h - 14 - 1.86 * s) / 2, s), R = 1.25, th = .1, r0 = .85, gap = .27, Q = Math.PI / 2, at = (r, a, y) => P(r * Math.cos(a), y || 0, -r * Math.sin(a)), turn = t * .9, STEEL = '#7c87a6', fill = (p, c) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fillStyle = c; g.fill(); }, circle = (r, y, n) => Array.from({ length: (n || 72) + 1 }, (_, i) => at(r, i / (n || 72) * TAU, y));
    U.room(g, w, h, w / 2, h * .45, w * .5); const mid = P(0, -th, 0); D.glow(g, mid[0], mid[1] + s * .35, s * 1.7, [70, 96, 200], .3);
    U.brick(g, P, [-.2, -.95, -1.78], [.2, gap + .34, -1.52], STEEL);
    /* the disk: its edge, then the metal in thin sectors. The light on it stays where it is, the holes turn. */
    const side = []; for (let i = 0; i <= 60; i++) side.push(at(R, Math.PI + i / 60 * Math.PI + .34)); for (let i = 60; i >= 0; i--) side.push(at(R, Math.PI + i / 60 * Math.PI + .34, -th)); const a0 = at(R, Math.PI + .34)[0], a1 = at(R, .34)[0]; fill(side, D.fade(g, a0, 0, a1, 0, ['#1d2338', '#4a557a', '#a9b4d4', '#4a557a', '#1d2338']));
    const o = at(0, 0), lit = a => D.mixed('#262e4a', '#c2cce8', Math.min(1, Math.pow(Math.abs(Math.cos(a - .28)), 6) * .85 + Math.pow(Math.abs(Math.cos(a - 2.62)), 14) * .3)); if (g.createConicGradient) { const u = at(1, 0), v = at(1, Q), c = g.createConicGradient(0, 0, 0); for (let i = 0; i <= 60; i++) c.addColorStop(i / 60, lit(i / 60 * TAU)); g.save(); g.transform(u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = c; g.fill(); g.restore(); } else for (let i = 0; i < 120; i++) fill([o, at(R, i / 120 * TAU), at(R, (i + 1.3) / 120 * TAU)], lit(i / 120 * TAU)); [.36, .52, .68, .84, 1, 1.16].forEach(r => D.path(g, circle(r), 'rgba(10,14,30,.28)', 1.1)); D.path(g, circle(R), 'rgba(226,234,255,.75)', 1.4);
    [[.56, 10, .042], [.86, 14, .05], [1.1, 18, .042]].forEach(([r, n, d], k) => { for (let i = 0; i < n; i++) { const a = turn + (i + k * .5) / n * TAU, p = []; for (let j = 0; j < 10; j++) { const u = j / 10 * TAU; p.push(P(r * Math.cos(a) + d * Math.cos(u), 0, -r * Math.sin(a) + d * Math.sin(u))); } fill(p, '#0b0f1e'); D.path(g, p.slice(5).concat([p[0]]), 'rgba(214,224,255,.5)', 1); } });
    /* the hub with its screws */
    const hub = []; for (let i = 0; i <= 30; i++) hub.push(at(.25, Math.PI + i / 30 * Math.PI + .34, .1)); for (let i = 30; i >= 0; i--) hub.push(at(.25, Math.PI + i / 30 * Math.PI + .34)); fill(hub, D.fade(g, o[0] - .25 * s, 0, o[0] + .25 * s, 0, ['#2a3150', '#c3cce6', '#39415f'])); fill(circle(.25, .1, 40), D.fade(g, 0, o[1] - .3 * s, 0, o[1] + .05 * s, ['#8c97b8', '#dfe6f8'])); for (let i = 0; i < 5; i++) { const q = at(.16, turn + i / 5 * TAU, .1); D.dot(g, q[0], q[1], Math.max(1.6, .024 * s), '#2a3150'); } const top = at(0, 0, .1); D.dot(g, top[0], top[1], Math.max(2.4, .045 * s), '#4a5474');
    /* the metal comes out hot from under the pole and cools down on its path */
    if (g.createConicGradient) { const u = at(1, 0), v = at(1, Q), b0 = Q - .16, len = 2.3, c = g.createConicGradient(b0, 0, 0); for (let i = 0; i <= 24; i++) { const e = i / 24; c.addColorStop(e * len / TAU, 'rgba(255,' + Math.round(108 - 56 * e) + ',26,' + (.5 * Math.min(1, e * 8) * Math.pow(1 - e, 1.4)).toFixed(3) + ')'); } g.save(); g.transform(u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]); g.fillStyle = c; [[.58, 1.13], [.66, 1.05], [.74, .97]].forEach(([r1, r2]) => { g.beginPath(); g.arc(0, 0, r2, b0, b0 + len); g.arc(0, 0, r1, b0 + len, b0, true); g.closePath(); g.globalAlpha = .72; g.fill(); }); g.restore(); }
    const under = at(r0, Q); U.shine(g, under[0], under[1], .62 * s, [150, 120, 255], .5);
    /* the rings of current */
    [[Q - .47, 1], [Q + .47, -1]].forEach(([c, dir]) => { [1, .64, .3].forEach((k, n) => { const p = []; for (let j = 0; j <= 48; j++) { const u = j / 48 * TAU; p.push(at(r0 + .33 * k * Math.sin(u), c - .43 * k * Math.cos(u))); } U.neon(g, p, n ? '#ffd76a' : '#ffc23d', Math.max(1.5, s * (n ? .0105 : .0125)), n === 2 ? .8 : 1); if (n < 2) U.run(g, U.way(p), t * s * .26, dir, { gap: Math.max(26, s * .21), k: Math.max(4.4, s * .032), c: '#fff3c4', w: Math.max(2, s * .013) }); }); const m = at(r0, c); U.shine(g, m[0], m[1], .5 * s, [255, 190, 70], .3); });
    /* the field between the pole and the disk, then the pole itself */
    [[-.12, -.1], [.12, -.1], [-.14, .15], [0, .15], [.14, .15]].forEach(([x, z]) => { const a = P(x, gap, -r0 + z), b = P(x, .01, -r0 + z); D.line(g, a[0], a[1], b[0], b[1], 'rgba(200,186,255,.95)', Math.max(1.5, s * .0095)); const y = a[1] + (b[1] - a[1]) * .72, k = Math.max(3.4, s * .022); fill([[a[0], y + k * 1.1], [a[0] - k, y - k * .7], [a[0] + k, y - k * .7]], '#e4dcff'); });
    U.brick(g, P, [-.2, gap, -r0 - .2], [.2, gap + .34, -r0 + .2], U.RED); U.brick(g, P, [-.2, gap + .34, -1.78], [.2, gap + .54, -r0 + .2], STEEL); const nn = P(0, gap + .17, -r0 + .2); D.text(g, 'N', nn[0], nn[1], { a: 'center', s: Math.max(13, .16 * s), b: 800, c: '#fff' });
  };

  L.unit({
    id: 'chapter-23', c: 23, title: 'Induction and AC Circuits',
    lead: 'What happens when metal moves through a magnetic field, or when the field itself changes? In six short stops you light a lamp with a sliding rod, brake a pendulum without touching it, save a stuck drill, look inside a safety outlet and tune a radio. At the end you charge a phone without a wire, with a part that you calculate yourself.',
    groups: [
      { title: 'Motion makes voltage', ids: ['rod', 'eddy', 'back'] },
      { title: 'Alternating current at work', ids: ['safe', 'lazy', 'tune', 'finale'] }
    ],
    formulas: [
      { title: 'A rod that moves through a field', rows: [
        ['emf = *B* *\u2113* *v*', 'Voltage in a rod of the length *\u2113* that moves with the speed *v* through the field *B*. Rod, motion and field are at right angles to each other.'],
        ['*v* = ' + F('emf', '*B* *\u2113*') + ' &nbsp; and &nbsp; *\u2113* = ' + F('emf', '*B* *v*'), 'The same equation, solved for the speed and for the length.'],
        ['*I* = ' + F('emf', '*R*'), 'Current in the closed circuit. *R* is its resistance.'],
        ['*F* = *I* *\u2113* *B*', 'Push of the field on the current in the rod. It works against the motion.'],
        ['*P* = *F* *v* = emf \u00d7 *I*', 'Power: what the pull puts in, the circuit takes out.'],
        ['*F* = ' + F('*P*', '*v*'), 'The same equation, solved for the force.'],
        ['Lenz\u2019s law', 'An induced current always works against the change that made it.'],
        ['Hall effect', 'The charges in a strip are the \u201crod\u201d: emf = *B* *\u2113* *v*, with the width *\u2113* of the strip and the speed *v* of the charges.']] },
      { title: 'Eddy currents and heat', rows: [
        ['*Q* = \u00bd *m* *v*^{2}', 'Heat when a magnetic brake stops the mass *m* from the speed *v*. It is all of the kinetic energy.'],
        ['*E* = *P* *t*', 'Energy that the power *P* gives in the time *t*, in seconds.'],
        ['\u0394*T* = ' + F('*Q*', '*m* *c*'), 'How much warmer the metal gets. Here *m* is the mass of the metal and *c* its specific heat.'],
        ['specific heat *c*', 'copper 387, aluminum 900, steel 452, all in J/(kg\u00b7\u00b0C)'],
        ['push on moving metal', 'It is zero when nothing moves, and it grows in step with the speed. (At very high speeds, thick metal is braked less than this rule says.)']] },
      { title: 'Motors', rows: [
        ['*I* = ' + F('*V* \u2212 back emf', '*R*'), 'Current in a motor that turns. *R* is the resistance of its coil. The back emf grows in step with the speed.'],
        ['back emf = *V* \u2212 *I* *R*', 'The same equation, solved for the back emf.'],
        ['*I* = ' + F('*V*', '*R*') + ' &nbsp; and &nbsp; *R* = ' + F('*V*', '*I*'), 'A motor that stands still, because it starts or is stuck. Then there is no back emf.'],
        ['*P* = *I*^{2} *R*', 'Heat in the coil of the motor.']] },
      { title: 'Alternating voltage', rows: [
        ['*V*_{rms} = ' + F('*V*_{0}', '\u221a2'), 'Effective value. *V*_{0} is the peak, the highest voltage of the wave.'],
        ['*V*_{0} = 1.41 \u00d7 *V*_{rms}', 'The same equation, solved for the peak.'],
        ['*I*_{0} = 1.41 \u00d7 *I*_{rms}', 'The same for the current: peak and effective value.'],
        ['*P* = *V*_{rms} *I*_{rms} &nbsp; and &nbsp; *P* = ' + F('*V*_{rms}^{2}', '*R*'), 'Average power in a lamp or a heater. It is half of the highest power.'],
        ['outlet in the US', '120 V effective value, 170 V peak, 60 waves in each second (60 Hz)']] },
      { title: 'Current through the body', rows: [
        ['1 mA', 'You can just feel it.'],
        ['5 mA', 'An unpleasant shock. This is the most that is seen as harmless. A GFCI outlet switches off at about this difference.'],
        ['10 to 20 mA', 'Muscles cramp. The hand cannot let go, and breathing can stop.'],
        ['100 to 300 mA', 'The heart can stop beating in its rhythm.'],
        ['20 A', 'A usual breaker opens above this current. It protects the wires, not people.']] },
      { title: 'Coils', rows: [
        ['emf = *L* ' + F('\u0394*I*', '\u0394*t*'), 'Voltage that a coil with the inductance *L* makes when its current changes by \u0394*I* within the time \u0394*t*. It works against the change.'],
        ['\u0394*t* = ' + F('*L* \u0394*I*', 'emf'), 'The same equation, solved for the time.'],
        ['*\u03c4* = ' + F('*L*', '*R*') + ' &nbsp; and &nbsp; *L* = *\u03c4* *R*', 'Time constant: after this time, the current has made 63% of its change.'],
        ['*E* = \u00bd *L* *I*^{2}', 'Energy in the field of a coil with the current *I*.']] },
      { title: 'Coil, capacitor and frequency', rows: [
        ['*X*_{L} = 2\u03c0 *f* *L*', 'Reactance of a coil, in ohms. *f* is the frequency.'],
        ['*X*_{C} = ' + F('1', '2\u03c0 *f* *C*'), 'Reactance of a capacitor with the capacitance *C*.'],
        ['*I* = ' + F('*V*', '*X*'), 'Current through a coil or a capacitor alone, with effective values.'],
        ['*f*_{0} = ' + F('1', '2\u03c0 \u221a(*L* *C*)'), 'Resonant frequency. Here *X*_{L} and *X*_{C} are equally big and cancel.'],
        ['*C* = ' + F('1', '(2\u03c0*f*)^{2} *L*'), 'The same equation, solved for the capacitor.']] },
      { title: 'Two parallel wires', rows: [
        [F('*F*', '*\u2113*') + ' = 2.0 \u00d7 10^{\u22127} \u00d7 ' + F('*I*_{1} *I*_{2}', '*d*'), 'Force on each meter of two long wires at the distance *d*. Currents in the same direction attract, opposite ones repel.']] },
      { title: 'Units', rows: [
        ['1\u00a0H (henry)', '1 V\u00b7s/A, unit of the inductance. 1\u00a0mH = 10^{\u22123} H, 1\u00a0\u00b5H = 10^{\u22126} H'],
        ['1 F (farad)', 'unit of the capacitance. 1\u00a0\u00b5F = 10^{\u22126} F, 1\u00a0nF = 10^{\u22129} F, 1\u00a0pF = 10^{\u221212} F'],
        ['1 A', '1,000 mA'],
        ['1 kHz', '1,000 Hz. 1 Hz is one full wave in a second.']] }
    ],

    /* what the student measured and calculated, for the report */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, q = U.charger && U.charger(W); if (U.railBook) L.notebookReport(host, U.railBook, kept('rod', 'lab1').pts, 'My rod on the rails'); if (U.drillBook) L.notebookReport(host, U.drillBook, kept('back', 'lab1').pts, 'My drill at work'); if (U.radioBook) L.notebookReport(host, U.radioBook, kept('tune', 'lab2').pts, 'The stations I found');
      if (q && q.ok) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'The capacitor I calculated' }), el('p', { html: L.mk('My charging pad sends at <b>' + q.f + ' kHz</b>. Together with the coil of 24.0\u00a0\u00b5H, the phone needs a capacitor of <b>' + L.num(q.C) + '\u00a0nF</b>.') })));
    },

    hero(host) { L.scene(host, { at: 2.2, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A metal disk turns under the pole of a strong magnet. Two glowing rings of current flow in the metal, and the disk is hot where it has passed the pole.', draw: (g, w, h, t) => brake(g, w, h, t) }); },

    /* a coil with its field, and an alternating current that runs through it */
    cover(g, w, h) {
      const cx = w / 2, cy = h * .5, l = w * .4, H = h * .42, k = Math.max(1.2, w * .0075); g.fillStyle = D.fade(g, 0, 0, 0, h, ['#1a1c4a', '#070813']); g.fillRect(0, 0, w, h); D.glow(g, cx, cy, w * .5, [140, 120, 255], .5); U.coil(g, cx, cy, l, H, 6, { part: 'back', w: w * .028 });
      [[.66, .13], [.95, .25], [1.32, .4]].forEach(([a, b], n) => [-1, 1].forEach(q => { const p = [], B = h * b, y0 = cy + q * (H * (.08 + .09 * n) + B); for (let j = 0; j <= 60; j++) { const u = j / 60 * TAU; p.push([cx + l * a * Math.cos(u), y0 + B * Math.sin(u)]); } g.globalAlpha = 1 - n * .2; D.path(g, p, '#c5b8ff', k); const y = y0 + q * B, e = k * 2.6; g.beginPath(); g.moveTo(cx - e * 1.2, y); g.lineTo(cx + e * .8, y - e); g.lineTo(cx + e * .8, y + e); g.closePath(); g.fillStyle = '#e6dfff'; g.fill(); g.globalAlpha = 1; }));
      const wave = []; for (let i = 0; i <= 120; i++) wave.push([w * i / 120, cy - H * .3 * Math.sin(i / 120 * TAU * 2.5)]); U.neon(g, wave, '#ffd35c', Math.max(1.8, w * .013)); U.coil(g, cx, cy, l, H, 6, { part: 'front', w: w * .028 });
    }
  });
})();
