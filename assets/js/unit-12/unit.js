/* Unit 12: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share: the fields of magnets, field lines, signs for "toward you" and "away from you", a small camera for solid things. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* constants of this unit: mu_0 / (2 pi) in T m/A, charge, masses in kg */
  const U = L.u12 = { K: 2e-7, e: 1.60e-19, me: 9.11e-31, mp: 1.67e-27, u: 1.66e-27, RED: '#e04a40', BLUE: '#3f74e0', CUR: '#ffd76a' };

  /* whole numbers with a comma: 1,120 */
  U.th = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ',');

  /* A random problem in which two typical mistakes never give the same number, and none gives the right one: it is drawn again until that is so. */
  U.fresh = make => (r, k) => { let q; for (let i = 0; i < 60; i++) { q = make(r, k); if (q.ans == null) break; const t = (q.traps || []).map(e => e[0]).filter(isFinite), far = (a, b, d) => Math.abs(a - b) > d * Math.min(Math.abs(a), Math.abs(b)); if (t.every((v, j) => far(v, q.ans, .035) && t.slice(j + 1).every(u => far(v, u, .026)))) break; } return q; };

  /* ---------- fields ----------
     The field of a bar magnet. Its two end faces act like sheets of poles; for an evenly magnetized bar this is exact.
     m: { x, y, a, l, h, d, J }: middle, angle of the north end, length, height, depth (all in cm) and strength in mT. Gives [Bx, By] in mT. As on the screen, y points down. */
  U.bar = (m, x, y) => {
    const c = Math.cos(m.a || 0), s = Math.sin(m.a || 0), u = (x - m.x) * c + (y - m.y) * s, v = (y - m.y) * c - (x - m.x) * s, b = m.d / 2, p = v + m.h / 2, q = v - m.h / 2; let bu = 0, bv = 0;
    [[1, u - m.l / 2], [-1, u + m.l / 2]].forEach(([k, z]) => { const r = Math.hypot(z, p), t = Math.hypot(z, q); z = z || 1e-9; bu += k * (Math.atan(p * b / (z * Math.hypot(r, b))) - Math.atan(q * b / (z * Math.hypot(t, b)))); bv += k * (Math.asinh(b / (t || 1e-9)) - Math.asinh(b / (r || 1e-9))); });
    bu *= m.J / TAU; bv *= m.J / TAU; if (Math.abs(u) < m.l / 2 && p > 0 && q < 0) bu += m.J; return [bu * c - bv * s, bu * s + bv * c];
  };
  U.sum = list => { let x = 0, y = 0; list.forEach(b => { x += b[0]; y += b[1]; }); return [x, y]; };

  /* A field line that starts at (x, y). F(x, y) gives the field. o: step, n (most steps), dir (-1 goes backward), stop(x, y, i) ends it. */
  U.trace = (F, x, y, o) => {
    o = o || {}; const ds = (o.step || .1) * (o.dir || 1), p = [[x, y]], unit = (x, y) => { const b = F(x, y), k = Math.hypot(b[0], b[1]) || 1e-30; return [b[0] / k, b[1] / k]; };
    for (let i = 0; i < (o.n || 800); i++) { const a = unit(x, y), b = unit(x + a[0] * ds / 2, y + a[1] * ds / 2); x += b[0] * ds; y += b[1] * ds; p.push([x, y]); if (o.stop && o.stop(x, y, i)) break; } return p;
  };
  /* Draws a line of points with small arrowheads on it. o: c, w, every (pixels between two heads), first, head (size) */
  U.flow = (g, p, o) => {
    o = o || {}; const c = o.c || D.c.field, every = o.every || 90, s = o.head || 5; D.path(g, p, c, o.w || 1.8); let d = 0, next = o.first == null ? every / 2 : o.first;
    for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], n = Math.hypot(dx, dy); d += n; if (d < next || !n) continue; next += every; const x = p[i][0], y = p[i][1], ux = dx / n, uy = dy / n; g.beginPath(); g.moveTo(x + ux * s, y + uy * s); g.lineTo(x - ux * s * .7 - uy * s * .72, y - uy * s * .7 + ux * s * .72); g.lineTo(x - ux * s * .7 + uy * s * .72, y - uy * s * .7 - ux * s * .72); g.closePath(); g.fillStyle = c; g.fill(); }
  };

  /* ---------- signs ---------- an arrow that points at you shows its tip, one that points away shows its feathers */
  U.toward = (g, x, y, r, c) => { D.ring(g, x, y, r, c, Math.max(1.2, r * .2)); D.dot(g, x, y, r * .34, c); };
  U.away = (g, x, y, r, c) => { const k = r * .62; D.ring(g, x, y, r, c, Math.max(1.2, r * .2)); D.line(g, x - k, y - k, x + k, y + k, c, Math.max(1.2, r * .2)); D.line(g, x - k, y + k, x + k, y - k, c, Math.max(1.2, r * .2)); };

  /* a force arrow with a dark edge, so that it can be seen on everything. It starts with a dot on the thing it acts on. */
  U.pull = (g, x, y, vx, vy, w, c) => { w = w || 4.5; c = c || D.c.force; const n = Math.hypot(vx, vy); D.dot(g, x, y, w * .8 + 1.8, 'rgba(8,6,4,.8)'); if (n > 3) { const k = (n + 2.5) / n; D.arrow(g, x, y, x + vx * k, y + vy * k, 'rgba(8,6,4,.8)', w + 3.6); D.arrow(g, x, y, x + vx, y + vy, c, w); } D.dot(g, x, y, w * .8, c); };
  /* a color between two others, as #rrggbb */
  U.mix = (a, b, u) => '#' + [1, 3, 5].map(i => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * u).toString(16).padStart(2, '0'); }).join('');
  /* a soft shadow below something: U.lift(g, () => draw it, blur, how far down) */
  U.lift = (g, f, blur, y) => { const t = g.getTransform(), k = Math.hypot(t.a, t.b); g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = (blur || 10) * k; g.shadowOffsetY = (y == null ? 4 : y) * k; f(); g.restore(); };
  /* A compass with a brass rim. a = where the red tip points (0 = right, up = -pi/2) */
  U.compass = (g, x, y, r, a) => {
    U.lift(g, () => D.dot(g, x, y, r, '#000'), r * .5, r * .16); D.dot(g, x, y, r, D.fade(g, x - r, y - r, x + r, y + r, ['#f6e3b4', '#b48d47', '#5e4519', '#dcb86f'])); const f = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r * .86); f.addColorStop(0, '#303752'); f.addColorStop(1, '#0a0c16'); D.dot(g, x, y, r * .86, f);
    if (r > 11) for (let i = 0; i < 8; i++) { const q = i * TAU / 8, k = i % 2 ? .74 : .68; D.line(g, x + Math.cos(q) * r * k, y + Math.sin(q) * r * k, x + Math.cos(q) * r * .81, y + Math.sin(q) * r * .81, 'rgba(230,220,190,.55)', Math.max(.8, r * .04)); }
    const c = Math.cos(a), s = Math.sin(a), l = r * .76, w = r * .19; [[1, '#ff7468', '#c92f27'], [-1, '#f4f5fb', '#a9afc6']].forEach(([k, m, n]) => [[1, m], [-1, n]].forEach(([q, col]) => { g.beginPath(); g.moveTo(x + c * l * k, y + s * l * k); g.lineTo(x - s * w * q, y + c * w * q); g.lineTo(x, y); g.closePath(); g.fillStyle = col; g.fill(); })); D.dot(g, x, y, Math.max(1.2, r * .1), '#efcf8a');
  };
  /* A needle { a, w } swings to the angle "to" and comes to rest there. k: how firmly the field holds it, about 14 for a strong field. Gives true while it moves. */
  U.swing = (q, to, k, dt) => { let d = (to - q.a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; q.w += (d * k * k - q.w * (.7 * k + .9)) * dt; q.a += q.w * dt; if (Math.abs(d) < .004 && Math.abs(q.w) < .02) { q.a = to; q.w = 0; return false; } return true; };

  /* ---------- space ---------- a turned set of axes is three rows: M[0], M[1], M[2] are the pictures of the x, y and z axis. On the screen x is right, y is up, z comes toward you. */
  U.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  U.see = (M, p) => [0, 1, 2].map(i => p[0] * M[0][i] + p[1] * M[1][i] + p[2] * M[2][i]);
  /* turns a set of axes about the screen: first by b about the upright axis, then by a about the axis that points right */
  U.tilt = (M, a, b) => M.map(v => { const x = v[0] * Math.cos(b) + v[2] * Math.sin(b), z = v[2] * Math.cos(b) - v[0] * Math.sin(b); return [x, v[1] * Math.cos(a) - z * Math.sin(a), z * Math.cos(a) + v[1] * Math.sin(a)]; });

  /* A camera for solid things: turned by b about the upright axis and tipped down by a. P(x, y, z) gives [x on the screen, y on the screen, how near]. ox, oy: where the middle of the space is on the screen, s: pixels for one unit. */
  U.cam = (a, b, ox, oy, s) => { const M = U.tilt([[1, 0, 0], [0, 1, 0], [0, 0, 1]], a, b), P = (x, y, z) => { const q = U.see(M, [x, y, z]); return [ox + q[0] * s, oy - q[1] * s, q[2]]; }; P.M = M; P.s = s; return P; };
  /* A solid block from the corner lo to the corner hi. Only the three faces that point to you are drawn; light comes from above. o: only (list of axes 0, 1, 2), edge (color of the edges) */
  U.brick = (g, P, lo, hi, c, o) => {
    o = o || {}; [0, 1, 2].map(i => [i, P.M[i][2]]).filter(q => Math.abs(q[1]) > .02 && (!o.only || o.only.includes(q[0]))).forEach(([i, n]) => {
      const f = n > 0 ? hi[i] : lo[i], j = (i + 1) % 3, k = (i + 2) % 3, p = [[lo[j], lo[k]], [hi[j], lo[k]], [hi[j], hi[k]], [lo[j], hi[k]]].map(([u, v]) => { const q = [0, 0, 0]; q[i] = f; q[j] = u; q[k] = v; return P(...q); }), y = p.map(q => q[1]), t = Math.min(...y), b = Math.max(...y), s = i === 1 ? n > 0 ? .34 : -.6 : i === 0 ? -.3 : -.06;
      g.beginPath(); p.forEach((q, m) => g[m ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fillStyle = D.fade(g, 0, t, 0, b + .1, [D.shade(c, s + .1), D.shade(c, s - .14)]); g.fill(); g.strokeStyle = o.edge || D.shade(c, s + .24); g.lineWidth = 1; g.stroke();
    });
  };

  /* A right hand in a white glove, built from rounded parts. Its own axes: x = thumb, y = fingers, z = out of the palm. pose: 'flat' or 'grip' (the fingers curl from y to z around a rod along x).
     o: x, y (place of the palm on the screen), s (pixels for one unit, the palm is about 4 wide), M (its axes on the screen), more: [[depth, draw]] other things to be drawn in the right order */
  const HAND = pose => {
    const out = [], X = [1.38, .47, -.45, -1.33], Y = [1.55, 1.75, 1.6, 1.2], len = [[1.45, .95, .75], [1.6, 1.08, .8], [1.5, 1, .78], [1.15, .72, .66]], bend = pose === 'grip' ? [.62, 1.5, 1.25] : [.04, .05, .05], grip = pose === 'grip';
    out.push({ r: .66, w: 1, p: X.map((x, i) => [[x * .62, -1.75, 0], [x, Y[i], 0]]) }, { r: .8, w: 1, p: [[[.05, -1.9, 0], [0, -5.4, -.1]]] });
    X.forEach((x, i) => { let a = 0, q = [x, Y[i], 0]; len[i].forEach((l, k) => { a += bend[k]; const e = [x + (grip ? 0 : (x - .1) * .05), q[1] + l * Math.cos(a), q[2] + l * Math.sin(a)]; out.push({ r: .5 - .035 * k - (i === 3 ? .06 : 0), p: [[q, e]], nail: k === 2 ? [e, [0, Math.cos(a), Math.sin(a)], [0, Math.sin(a), -Math.cos(a)]] : null }); q = e; }); });
    const t = grip ? [[1.0, -1.1, .35], [2.35, -.1, .75], [3.45, .25, .8], [4.35, .3, .75]] : [[.9, -1.35, .15], [2.35, -.75, .3], [3.6, -.55, .3], [4.65, -.5, .22]]; for (let k = 0; k < 3; k++) out.push({ r: [.7, .56, .5][k], p: [[t[k], t[k + 1]]], nail: k === 2 ? [t[3], [1, 0, 0], grip ? [0, .5, -.86] : [0, 0, -1]] : null }); return out;
  }, POSE = { flat: HAND('flat'), grip: HAND('grip') };
  U.hand = (g, pose, o) => {
    const P = p => { const q = U.see(o.M, p); return [o.x + q[0] * o.s, o.y - q[1] * o.s, q[2]]; }, list = POSE[pose].map(q => { const l = q.p.map(e => e.map(P)); return [l.reduce((s, e) => s + (e[0][2] + e[1][2]) / 2, 0) / l.length, () => {
      const r = q.r * o.s, st = (dx, dy, w, c) => l.forEach(([a, b]) => { g.beginPath(); g.moveTo(a[0] + dx, a[1] + dy); g.lineTo(b[0] + dx, b[1] + dy); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }); g.lineCap = 'round';
      st(0, 0, 2 * r + 2.2, '#1b2036'); st(0, 0, 2 * r, '#8f98b8'); st(-r * .12, -r * .16, 1.7 * r, '#b9c1da'); st(-r * .24, -r * .32, 1.15 * r, '#dce2f3'); st(-r * .3, -r * .42, .5 * r, 'rgba(255,255,255,.75)'); g.lineCap = 'butt';
      if (q.nail) { const n = U.see(o.M, q.nail[2]); if (n[2] > .25) { const a = P(q.nail[0]), t = U.see(o.M, q.nail[1]), k = q.r * .5; g.save(); g.translate(a[0] + (n[0] * k - t[0] * .1) * o.s, a[1] - (n[1] * k - t[1] * .1) * o.s); g.rotate(Math.atan2(-t[1], t[0])); g.beginPath(); g.ellipse(0, 0, Math.max(r * .16, r * .52 * Math.hypot(t[0], t[1])), r * .42 * n[2], 0, 0, TAU); g.fillStyle = '#f4d9d2'; g.fill(); g.strokeStyle = 'rgba(60,40,60,.45)'; g.lineWidth = .8; g.stroke(); g.restore(); } }
    }]; }); list.concat(o.more || []).sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  };

  /* A coil seen from the side, its axis level, middle at (x, y), n turns, l long, h high. The halves near to you are drawn last. o: part ('back' or 'front', else both), c, w, dir (1: current runs down in front, so the north end is on the right; -1 the other way) */
  U.coil = (g, x, y, l, h, n, o) => {
    o = o || {}; const c = o.c || '#d98a4e', w = o.w || Math.max(2, Math.min(5, l / n * .55)), e = Math.min(h * .16, l / n * 1.5), X = i => x - l / 2 + l * (i + .5) / n; g.lineCap = 'round';
    if (o.part !== 'front') for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(X(i), y, e, h / 2, 0, Math.PI / 2, Math.PI * 1.5); g.strokeStyle = D.shade(c, -.62); g.lineWidth = w; g.stroke(); }
    if (o.part !== 'back') for (let i = 0; i < n; i++) { [[-.55, w + 1.6], [0, w], [.45, w * .36]].forEach(([k, q]) => { g.beginPath(); g.ellipse(X(i), y, e, h / 2, 0, -Math.PI / 2, Math.PI / 2); g.strokeStyle = k < 0 ? 'rgba(20,8,2,.8)' : D.shade(c, k); g.lineWidth = q; g.stroke(); }); if (o.dir && i % (o.every || 2) === 0) { const s = o.dir, a = X(i) + e, k = Math.max(4, w * 1.25); g.beginPath(); g.moveTo(a, y + s * k); g.lineTo(a - k, y - s * k * .7); g.lineTo(a + k, y - s * k * .7); g.closePath(); g.fillStyle = U.CUR; g.fill(); g.strokeStyle = 'rgba(30,12,2,.7)'; g.lineWidth = 1; g.stroke(); } } g.lineCap = 'butt';
  };

  /* One half of a painted magnet, lit from above. side: -1 rounds the left end, 1 the right end, 0 none, 2 both */
  U.half = (g, x, y, w, h, c, side) => { const r = Math.min(3.5, w / 3); g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, side === 2 ? r : side < 0 ? [r, 0, 0, r] : side > 0 ? [0, r, r, 0] : 0); else g.rect(x, y, w, h); g.fillStyle = D.fade(g, 0, y, 0, y + h, [[0, D.shade(c, .52)], [.1, D.shade(c, .2)], [.5, c], [1, D.shade(c, -.48)]]); g.fill(); };

  /* A bar magnet with its middle at (x, y); the north end points along a (0 = right, down = pi/2). o: s (size of the letters), bare (no letters) */
  U.stick = (g, x, y, l, h, a, o) => { o = o || {}; g.save(); g.translate(x, y); U.lift(g, () => { g.fillStyle = '#000'; g.save(); g.rotate(a); g.fillRect(-l / 2 + 2, -h / 2 + 2, l - 4, h - 4); g.restore(); }, 9, 4); g.rotate(a); g.save(); if (Math.cos(a) < -1e-6 || (Math.abs(Math.cos(a)) < 1e-6 && Math.sin(a) > 0)) g.scale(1, -1); U.half(g, -l / 2, -h / 2, l / 2 + .5, h, U.BLUE, -1); U.half(g, 0, -h / 2, l / 2, h, U.RED, 1); g.restore(); if (!o.bare) [['S', -l / 4], ['N', l / 4]].forEach(([s, u]) => { g.save(); g.translate(u, 0); g.rotate(-a); D.text(g, s, 0, 1, { a: 'center', s: o.s || Math.min(18, h * .66), b: 700, c: '#fff' }); g.restore(); }); g.restore(); };

  /* ---------- the Earth at night ---------- a line of its field: r = l sin^2(a), with the angle a from the magnetic axis. Each line starts in the south. */
  const TILT = .17, CITY = [-74, 41, -71, 42, -77, 39, -80, 26, -84, 34, -87.6, 42, -83, 42, -90, 30, -95, 30, -97, 33, -94, 39, -93, 45, -105, 40, -112, 33, -118, 34, -117, 33, -122, 38, -122, 47, -123, 49, -79, 44, -74, 45, -114, 51, -99, 19, -103, 21, -90, 15, -74, 5, -79, 9, -67, 10, -78, 0, -77, -12, -47, -23, -43, -23, -44, -20, -48, -16, -38, -13, -35, -8, -58, -35, -71, -33, -64, -31, -68, -16],
    LINE = [1.22, 1.5, 1.92, 2.6, 3.8, 6.2, 12].map(l => { const a0 = Math.asin(Math.sqrt(1 / l)), p = [], d = [0]; for (let i = 0; i <= 90; i++) { const a = Math.PI - a0 - (Math.PI - 2 * a0) * i / 90, r = l * Math.sin(a) ** 2; p.push([r * Math.sin(a), -r * Math.cos(a)]); if (i) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); } return { p, d }; });
  const earth = (g, w, h, t) => {
    const sm = w < 480, R = Math.min(h * .275, w * .21), cx = w / 2, cy = h * .505, c = Math.cos(TILT), s = Math.sin(TILT), at = (x, y) => [cx + (x * c - y * s) * R, cy + (x * s + y * c) * R]; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#05060f', '#0a0c1c']); g.fillRect(0, 0, w, h); D.stars(g, w, h, sm ? 70 : 170, 'front');
    /* field lines with lights on them */
    LINE.forEach((q, i) => [-1, 1].forEach(k => { const p = q.p.map(e => at(k * e[0], e[1])); D.path(g, p, 'rgba(172,156,255,' + (.62 - i * .05).toFixed(2) + ')', sm ? 1.1 : 1.4); const all = q.d[q.d.length - 1], n = Math.max(1, Math.round(all / 2.2)); for (let j = 0; j < n; j++) { const go = ((t * .5 + j * all / n + i * .7 + (k > 0 ? .5 : 0)) % all); for (let e = 5; e >= 0; e--) { const u = go - e * .035; if (u < 0) continue; let m = 1; while (m < q.d.length - 1 && q.d[m] < u) m++; const f = (u - q.d[m - 1]) / (q.d[m] - q.d[m - 1]), a = p[m - 1], b = p[m], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; if (e) D.dot(g, x, y, (sm ? 1.6 : 2.1) * (1 - e * .13), 'rgba(214,204,255,' + (.75 - e * .13).toFixed(2) + ')'); else { D.glow(g, x, y, sm ? 7 : 10, [190, 175, 255], .8); D.dot(g, x, y, sm ? 1.7 : 2.2, '#fff'); } } } }));
    /* the aurora: a ring of rays around each magnetic pole, seen a little from above. near = the half in front of the Earth. */
    const rays = (side, near) => { const N = 72, lean = .3, at3 = (f, up) => { const e = .36, u = Math.cos(e) * up, v = Math.sin(e) * up, x0 = v * Math.cos(f), z0 = v * Math.sin(f), y0 = u * Math.cos(lean) - side * z0 * Math.sin(lean), z = side * u * Math.sin(lean) + z0 * Math.cos(lean); return [...at(x0, -side * y0), z]; }; for (let i = 0; i < N; i++) { const f = i / N * TAU, a = at3(f, 1.0), b = at3(f + TAU / N * 1.25, 1.0); if ((a[2] > 0) !== near) continue; const k = .5 + .5 * Math.sin(f * 3 + t * .8) * Math.sin(f * 5 - t * .5 + side), m = .07 + .13 * k, p = at3(f, 1 + m), q = at3(f + TAU / N * 1.25, 1 + m); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(q[0], q[1]); g.lineTo(p[0], p[1]); g.closePath(); const o = .3 + .6 * k; g.fillStyle = D.fade(g, a[0], a[1], p[0], p[1], [[0, 'rgba(120,255,170,' + o.toFixed(2) + ')'], [.45, 'rgba(70,235,160,' + (o * .55).toFixed(2) + ')'], [1, 'rgba(170,110,255,0)']]); g.fill(); } };
    D.glow(g, cx, cy, R * 1.3, [80, 150, 255], .5); g.globalCompositeOperation = 'lighter'; rays(1, false); rays(-1, false); g.globalCompositeOperation = 'source-over';
    /* water, land, the lights of cities, shadow */
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); let f = g.createRadialGradient(cx - R * .45, cy - R * .5, R * .1, cx, cy, R * 1.05); f.addColorStop(0, '#2b64b4'); f.addColorStop(.55, '#143a7c'); f.addColorStop(1, '#071533'); g.fillStyle = f; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    if (U.LAND) { U.LAND.forEach((l, i) => { g.beginPath(); for (let j = 0; j < l.length; j += 2) { let p = U.globe(l[j], l[j + 1]); if (p[2] < 0) { const n = Math.hypot(p[0], p[1]) || 1; p = [p[0] / n * 1.02, p[1] / n * 1.02]; } g[j ? 'lineTo' : 'moveTo'](cx + p[0] * R, cy + p[1] * R); } g.closePath(); g.fillStyle = i === 8 || i === 2 ? '#b9c9de' : '#3f7a4c'; g.fill(); }); }
    f = g.createRadialGradient(cx - R * .5, cy - R * .55, R * .15, cx, cy, R * 1.05); f.addColorStop(0, 'rgba(0,0,12,.05)'); f.addColorStop(.5, 'rgba(0,0,14,.42)'); f.addColorStop(1, 'rgba(0,0,16,.86)'); g.fillStyle = f; g.fillRect(cx - R, cy - R, 2 * R, 2 * R); if (U.globe) for (let j = 0; j < CITY.length; j += 2) { const p = U.globe(CITY[j], CITY[j + 1]); if (p[2] < .1) continue; const x = cx + p[0] * R, y = cy + p[1] * R; D.glow(g, x, y, R * .05, [255, 205, 120], .55); D.dot(g, x, y, Math.max(.7, R * .009), '#ffe9b8'); } g.restore();
    D.ring(g, cx, cy, R, 'rgba(130,190,255,.5)', 1.2); g.globalCompositeOperation = 'lighter'; rays(1, true); rays(-1, true); g.globalCompositeOperation = 'source-over';
  };

  L.unit({
    id: 'unit-12', n: 12, title: 'Magnetism',
    lead: 'A magnet pulls on a nail without touching it. What does that have to do with electric current? In six short stops you cut magnets in half, bend a beam of electrons, build a motor and make electricity with your own hand. At the end you weigh single atoms and sort a pile of scrap.',
    groups: [
      { title: 'Magnets', ids: ['poles', 'map', 'coil'] },
      { title: 'Currents and magnets', ids: ['push', 'motor', 'induce', 'finale'] }
    ],
    formulas: [
      { title: 'Magnets', rows: [
        ['equal poles', 'push each other away, different poles pull each other. The book: like poles repel, unlike poles attract. The two forces are equally strong.'],
        ['magnetic metals', 'Iron, nickel, cobalt and many mixtures with them (alloys). Above the Curie temperature the magnetism is gone: 770 \u00b0C for iron, 358 \u00b0C for nickel, 1,120 \u00b0C for cobalt.'],
        ['field lines', 'run from N to S outside the magnet. They are close together where the field is strong.']] },
      { title: 'Fields of currents', rows: [
        ['*B* = ' + F('*\u03bc*_{0}*I*', '2\u03c0*r*'), 'Field at the distance *r* from a long straight wire with the current *I*.'],
        ['*B* = 2.0 \u00d7 10^{\u22127} \u00d7 ' + F('*I*', '*r*'), 'The same with *\u03bc*_{0} put in. With *I* in amperes and *r* in meters, *B* comes out in tesla.'],
        ['*B* = ' + F('*\u03bc*_{0}*NI*', '*L*'), 'Field inside a long coil with *N* turns and the length *L*. The book writes *n* for *N*/*L*. With iron inside, the field is much stronger.'],
        ['*I* = ' + F('*Br*', '2.0 \u00d7 10^{\u22127}') + ' &nbsp; and &nbsp; *I* = ' + F('*BL*', '*\u03bc*_{0}*N*'), 'The same equations, solved for the current: first for the wire, then for the coil.'],
        ['right hand around the wire', 'Thumb along the current: the fingers curl in the direction of the field.']] },
      { title: 'Pushes in a field', rows: [
        ['*F* = *qvB*', 'Force on a charge *q* that crosses the field *B* at a right angle with the speed *v*.'],
        ['*r* = ' + F('*mv*', '*qB*'), 'Radius of its circle.'],
        ['*B* = ' + F('*mv*', '*qr*') + ' &nbsp; and &nbsp; *m* = ' + F('*qBr*', '*v*'), 'The same equation, solved for the field and for the mass.'],
        ['*F* = *ILB*', 'Force on a wire of the length *L* that crosses the field at a right angle.'],
        ['*I* = ' + F('*F*', '*LB*'), 'The same equation, solved for the current.'],
        ['right hand, flat', 'Thumb: motion of a plus charge, or current. Fingers: field. The palm pushes in the direction of the force. For a minus charge, the force is opposite.']] },
      { title: 'Motor', rows: [
        ['*\u03c4* = *NIAB*', 'Greatest torque on a coil with *N* turns of the area *A*. It is zero when the coil stands upright.'],
        ['*I* = ' + F('*\u03c4*', '*NAB*'), 'The same equation, solved for the current.']] },
      { title: 'Voltage from a changing field', rows: [
        ['*\u03a6* = *BA*', 'Flux through an area *A* that lies straight across the field. A round loop with the radius *r* has the area \u03c0*r*^{2}.'],
        ['voltage = *N* ' + F('\u0394*\u03a6*', '\u0394*t*'), 'Induced voltage (*emf* in the book) in a coil with *N* turns. The minus sign in the book tells the direction.'],
        ['highest voltage = *NAB* \u00d7 2\u03c0*f*', 'Generator: a coil with *N* turns of the area *A* turns in the field *B*, *f* times each second. The book writes *\u03c9* for 2\u03c0*f*.'],
        ['Lenz\u2019s law', 'An induced current works against the change that made it.'],
        [F('*V*_{s}', '*V*_{p}') + ' = ' + F('*N*_{s}', '*N*_{p}'), 'Transformer: the voltages are in the same ratio as the turns. p: first coil, s: second coil.'],
        ['*V*_{s} = *V*_{p} ' + F('*N*_{s}', '*N*_{p}') + ' &nbsp; and &nbsp; *N*_{s} = *N*_{p} ' + F('*V*_{s}', '*V*_{p}'), 'The same equation, solved for the second voltage and for the second number of turns.']] },
      { title: 'Units', rows: [
        ['1 T', '1,000 mT = 1,000,000 \u00b5T = 10,000 gauss'],
        ['1 u', '1.66 \u00d7 10^{\u221227} kg, the atomic mass unit'],
        ['1 m^{2}', '10,000 cm^{2}']] },
      { title: 'Constants', rows: [
        ['*\u03bc*_{0}', '4\u03c0 \u00d7 10^{\u22127} T\u00b7m/A = 1.26 \u00d7 10^{\u22126} T\u00b7m/A'],
        ['*e*', '1.60 \u00d7 10^{\u221219} C, the charge of a proton. An electron has \u2212*e*.'],
        ['mass of an electron', '9.11 \u00d7 10^{\u221231} kg'],
        ['mass of a proton', '1.67 \u00d7 10^{\u221227} kg']] },
      { title: 'How strong is it?', rows: [
        ['field of the Earth', '5 \u00d7 10^{\u22125} T = 0.05 mT'],
        ['refrigerator magnet', 'about 5 mT'],
        ['strong small magnet', 'about 0.5 T at its pole'],
        ['MRI scanner in a hospital', '1.5 to 3 T']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}; if (U.wireBook) L.notebookReport(host, U.wireBook, kept('coil', 'lab1').pts, 'My measurements around a wire');
      const b = (W.stops.finale || {}).b || {}, q = U.gas && Object.values(b).map(v => v && v.lab && U.gas(v.lab)).find(v => v && (v.ok || v.ok2)); if (q) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'The gases I weighed' }), q.ok ? el('p', { html: L.mk('Bottle 1: one particle has a mass of <b>' + q.A + ' u</b>. It is ' + q.name + '.') }) : null, q.ok2 ? el('p', { html: L.mk('Bottle 2: one particle has a mass of <b>' + q.A2 + ' u</b>. It is ' + q.name2 + '.') }) : null));
    },

    /* The front page: the Earth at night with its magnetic field. Lights run along the field lines, outside from south to north, and the aurora glows around the poles. */
    hero(host) {
      L.scene(host, { at: 5, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'The Earth at night. Lines of its magnetic field run around it, and green aurora glows around the poles.', draw: (g, w, h, t) => earth(g, w, h, t) });
    },

    /* a bar magnet with its field lines */
    cover(g, w, h) {
      const l = w * .42, b = h * .2, k = 10 * b / l, m = { x: 0, y: 0, a: 0, l: 10, h: k, d: k, J: 1 }, s = l / 10, X = q => [w / 2 + q[0] * s, h / 2 + q[1] * s], o = { c: '#c5b8ff', w: Math.max(1.1, w * .0066), every: w, first: w * .1, head: Math.max(2.6, w * .019) }; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#171c44', '#070914']); g.fillRect(0, 0, w, h); D.glow(g, w / 2, h / 2, w * .5, [150, 130, 255], .4);
      /* each line is made for the north half and mirrored for the south half */
      [-1, 1].forEach(q => [[5.06, .16], [5.06, .5], [5.06, .82], [4.5, 1.02], [3.3, 1.02]].forEach(([x0, v]) => { const p = U.trace((x, y) => U.bar(m, x, y), x0, q * v * k / 2, { step: .14, n: 200, stop: x => x < 0 }); U.flow(g, p.map(X), o); const r = p.map(e => X([-e[0], e[1]])).reverse(); let n = 0; for (let i = 1; i < r.length; i++) n += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); U.flow(g, r, { ...o, first: Math.max(4, n - w * .1) }); })); U.stick(g, w / 2, h / 2, l, b, 0, { bare: true });
    }
  });
})();
