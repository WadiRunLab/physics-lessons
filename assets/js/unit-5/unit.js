/* Unit 5: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First the things all stops of this unit share: densities, numbers with commas, water, glass and pieces of material. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac;

  /* densities in kg/m^3, the air pressure in kPa */
  const U = L.u5 = { g: 9.80, atm: 101, RHO: { water: 1000, sea: 1025, oil: 920, alcohol: 790, mercury: 13600, ice: 917, pine: 500, cork: 240, aluminum: 2700, titanium: 4500, iron: 7800, copper: 8800, silver: 10500, lead: 11300, gold: 19300, air: 1.29 } };
  /* numbers for this unit always have a comma for the thousands: 1,050 */
  const comma = s => s.replace(/^(\D?)(\d)(\d{3})(?!\d)/, '$1$2,$3');
  U.fix = (x, dec) => comma(L.fix(x, dec || 0)); U.num = (x, n) => comma(L.num(x, n));

  /* For random problems: two mistakes must never lead to the same number, and no mistake may come near the right answer. If they do, draw again. */
  const near = (a, b, t) => Math.abs(a - b) <= t * Math.max(Math.abs(a), Math.abs(b));
  U.fair = make => (r, k) => { let q; for (let i = 0; i < 60; i++) { q = make(r, k); const t = (q.traps || []).filter(a => a && isFinite(a[0])); if (!t.some((a, j) => near(a[0], q.ans, a[2] || .03) || t.some((b, m) => m < j && a[1] !== b[1] && near(a[0], b[0], .026)))) break; } return q; };

  /* ---------- liquids ---------- light at the surface, the color of the liquid, deep down, and the line of the surface */
  const LIQ = { water: [[120, 214, 250], [20, 108, 176], [4, 30, 70], '#dcf6ff'], sea: [[104, 222, 206], [12, 112, 128], [2, 38, 60], '#dcfff6'], oil: [[255, 216, 116], [196, 138, 34], [74, 46, 6], '#fff2c8'], mercury: [[238, 241, 248], [146, 153, 172], [66, 72, 90], '#ffffff'] };
  const rgba = (c, a) => 'rgba(' + c.join(',') + ',' + a + ')';
  U.wave = (x, t, amp) => !amp || L.calm() ? 0 : amp * (.62 * Math.sin(x * .041 + t * 1.25) + .38 * Math.sin(x * .083 - t * 1.7));
  /* A body of liquid. (x, y) is the left end of its surface, w its width, h its depth. o: kind, t (time), amp (height of the waves), rays (number of shafts of light), clip (its own outline, a Path2D),
     front (only a thin veil and the bright surface, drawn over the things that are in the liquid), floor (light patterns on the ground) */
  U.water = (g, x, y, w, h, o) => {
    o = o || {}; if (h < .5) return; const [top, mid, low, line] = LIQ[o.kind || 'water'], t = o.t || 0, amp = o.amp || 0, solid = o.kind === 'mercury', p = [], n = Math.max(2, Math.ceil(w / 7)); for (let i = 0; i <= n; i++) p.push([x + w * i / n, y + U.wave(x + w * i / n, t, amp)]);
    g.save(); if (o.clip) g.clip(o.clip); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath();
    if (o.front) { g.fillStyle = solid ? rgba(mid, .93) : rgba(mid, .26); g.fill(); }
    else {
      g.fillStyle = D.fade(g, 0, y, 0, y + h, [[0, rgba(top, solid ? 1 : .62)], [.1, rgba(mid, solid ? 1 : .8)], [1, rgba(low, .96)]]); g.fill(); g.clip();
      if (!solid && o.rays) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < o.rays; i++) { const u = (i + .5) / o.rays, s = L.calm() ? 0 : Math.sin(t * .23 + i * 2.1), a = x + w * (u + .02 * s), b = w / o.rays * (.2 + .12 * Math.sin(i * 1.7 + 1)), d = h * (.72 + .22 * Math.sin(i * 2.6)), k = -h * .2; g.fillStyle = D.fade(g, 0, y, 0, y + d, [rgba(top, .055 + .016 * s), rgba(top, 0)]); [1.25, 1, .75, .5, .25].forEach(q => { const e = b * q; g.beginPath(); g.moveTo(a - e, y - 4); g.lineTo(a + e, y - 4); g.lineTo(a + e * 1.7 + k, y + d); g.lineTo(a - e * 1.7 + k, y + d); g.fill(); }); } g.globalCompositeOperation = 'source-over'; }
      if (!solid && o.floor) U.caustics(g, x, y + h, w, Math.min(26, h * .16), t, top);
    }
    /* the light just below the surface, and the surface itself */
    const l = Math.min(16, h * .3); g.fillStyle = D.fade(g, 0, y - 2, 0, y + l, [rgba(top, o.front ? .3 : .42), rgba(top, 0)]); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineTo(x + w, y + l); g.lineTo(x, y + l); g.fill(); if (o.line !== false) D.path(g, p, line, 1.7); g.restore();
  };
  /* soft bright lines that wander over the ground, as in a pool */
  U.caustics = (g, x, y, w, h, t, c) => { g.save(); g.globalCompositeOperation = 'lighter'; const s = L.calm() ? 0 : t; for (let j = 0; j < 3; j++) { const p = []; for (let i = 0; i <= 40; i++) { const X = x + w * i / 40; p.push([X, y - h * (.2 + .26 * j) - h * .16 * Math.sin(X * .05 * (1 + .3 * j) + s * (.5 + .2 * j) + j * 2) - h * .1 * Math.sin(X * .117 - s * .6 + j)]); } D.path(g, p, rgba(c || [120, 214, 250], .1), 5); D.path(g, p, rgba(c || [120, 214, 250], .16), 1.6); } g.restore(); };
  /* a bubble of air under water */
  U.bubble = (g, x, y, r, a) => { a = a == null ? 1 : a; const q = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,' + .5 * a + ')'); q.addColorStop(.55, 'rgba(170,225,255,' + .12 * a + ')'); q.addColorStop(1, 'rgba(190,235,255,' + .42 * a + ')'); D.dot(g, x, y, r, q); D.ring(g, x, y, r, 'rgba(225,246,255,' + .8 * a + ')', Math.max(.8, r * .09)); if (r > 3) D.dot(g, x - r * .36, y - r * .4, r * .16, 'rgba(255,255,255,' + .9 * a + ')'); };

  /* ---------- pieces of material ---------- */
  const MAT = U.MAT = { titanium: '#9d9ca9', copper: '#dc7f47', ice: '#cdeeff', pine: '#d9a765', cork: '#b98c5c', aluminum: '#c3cad9', iron: '#747c90', lead: '#5a5f72', gold: '#f0b83a', silver: '#e4e7ef', steel: '#8a92a6' };
  const SEE = { ice: .8 }, WOOD = { pine: 1, cork: 1 };
  /* how round things look: the circle on top is an ellipse this flat */
  U.flat = .13;
  /* the outline of a round bar that stands on y, seen a little from above */
  const barPath = (g, cx, y, w, h, e, taper) => { const b = w * (taper || 1); g.beginPath(); g.moveTo(cx - w / 2, y - h); g.lineTo(cx - b / 2, y); g.ellipse(cx, y, b / 2, e * b / w, 0, Math.PI, 0, true); g.lineTo(cx + w / 2, y - h); g.ellipse(cx, y - h, w / 2, e, 0, 0, Math.PI, true); g.closePath(); };
  const grain = (g, m, x, y, w, h) => {
    const r = L.rng(L.hash(m + Math.round(w)));
    if (m === 'pine') for (let i = 0; i < 7; i++) { const a = x + w * (i + .2 + .6 * r()) / 7, k = w * .03 * (r() - .5); g.beginPath(); g.moveTo(a, y); g.bezierCurveTo(a + k * 3, y + h * .3, a - k * 3, y + h * .7, a + k, y + h); g.strokeStyle = 'rgba(104,58,16,' + (.18 + .3 * r()) + ')'; g.lineWidth = 1 + r() * 1.6; g.stroke(); }
    if (m === 'cork') for (let i = 0; i < w * h / 26; i++) D.dot(g, x + r() * w, y + r() * h, .6 + r() * 1.3, r() < .6 ? 'rgba(78,44,16,.5)' : 'rgba(255,226,180,.35)');
    if (m === 'ice') for (let i = 0; i < 5; i++) { const a = x + w * r(), b = y + h * r(), s = w * (.12 + .3 * r()); D.line(g, a, b, a + s * (r() - .3), b + s * (r() - .2), 'rgba(255,255,255,.4)', 1); }
  };
  /* A round bar that stands with its foot on (cx, y). o: taper (width at the foot compared with the top) */
  U.bar = (g, cx, y, w, h, m, o) => {
    o = o || {}; const c = MAT[m], e = w * U.flat, a = SEE[m] || 1, wood = WOOD[m], k = wood ? .6 : m === 'ice' ? .55 : 1; g.save(); g.globalAlpha *= a; barPath(g, cx, y, w, h, e, o.taper);
    g.fillStyle = D.fade(g, cx - w / 2, 0, cx + w / 2, 0, [[0, D.shade(c, -.62 * k)], [.14, D.shade(c, -.2 * k)], [.3, D.shade(c, wood ? .16 : .6)], [.42, D.shade(c, .08)], [.74, D.shade(c, -.36 * k)], [.93, D.shade(c, -.62 * k)], [1, D.shade(c, -.4 * k)]]); g.fill();
    g.save(); g.clip(); grain(g, m, cx - w / 2, y - h, w, h + e); g.restore();
    g.beginPath(); g.ellipse(cx, y - h, w / 2, e, 0, 0, D.TAU); g.fillStyle = D.fade(g, cx - w / 2, y - h - e, cx + w / 2, y - h + e, [D.shade(c, .5), D.shade(c, .12)]); g.fill(); if (m === 'pine') [.72, .44, .18].forEach(q => { g.beginPath(); g.ellipse(cx, y - h, w / 2 * q, e * q, 0, 0, D.TAU); g.strokeStyle = 'rgba(104,58,16,.4)'; g.lineWidth = 1; g.stroke(); });
    g.beginPath(); g.ellipse(cx, y - h, w / 2, e, 0, 0, D.TAU); g.strokeStyle = D.shade(c, .62); g.lineWidth = 1; g.stroke(); if (m === 'ice') { barPath(g, cx, y, w, h, e, o.taper); g.strokeStyle = 'rgba(240,250,255,.85)'; g.lineWidth = 1.2; g.stroke(); } g.restore();
  };
  U.ball = (g, x, y, r, m) => { const c = MAT[m], q = g.createRadialGradient(x - r * .38, y - r * .45, r * .05, x, y, r); q.addColorStop(0, D.shade(c, .82)); q.addColorStop(.28, D.shade(c, .2)); q.addColorStop(.75, D.shade(c, -.42)); q.addColorStop(1, D.shade(c, -.68)); D.dot(g, x, y, r, q); D.ring(g, x, y, r - .5, D.shade(c, -.2), 1); };

  /* A cube with its front lower left corner at (x, y) and the edge s, seen a little from above and from the right. m: a material or a liquid */
  U.cube = (g, x, y, s, m) => {
    const liq = LIQ[m], c = liq ? '#3aa5e4' : MAT[m], dx = s * .26, dy = s * .17, k = WOOD[m] ? .6 : 1, face = (pts, f) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = f; g.fill(); }; g.save(); g.globalAlpha *= liq ? .72 : SEE[m] || 1;
    face([[x, y - s], [x + dx, y - s - dy], [x + s + dx, y - s - dy], [x + s, y - s]], D.fade(g, x, 0, x + s, 0, [D.shade(c, .5), D.shade(c, .24)])); face([[x + s, y - s], [x + s + dx, y - s - dy], [x + s + dx, y - dy], [x + s, y]], D.fade(g, 0, y - s, 0, y, [D.shade(c, -.38 * k), D.shade(c, -.62 * k)])); face([[x, y - s], [x + s, y - s], [x + s, y], [x, y]], D.fade(g, x, y - s, x + s, y, [[0, D.shade(c, .3)], [.32, D.shade(c, .04)], [1, D.shade(c, -.36 * k)]]));
    g.save(); g.beginPath(); g.rect(x, y - s, s, s); g.clip(); grain(g, m, x, y - s, s, s); g.restore(); D.path(g, [[x, y - s], [x + s, y - s], [x + s, y]], D.shade(c, .5), 1); D.path(g, [[x + s, y - s], [x + s + dx, y - s - dy]], D.shade(c, .5), 1); g.restore();
  };

  /* ---------- a round glass ---------- (cx, y) is the middle of its foot, w the width inside, h its height. First back, then what is in it, then front. */
  U.jarBack = (g, cx, y, w, h) => { const e = w * U.flat; g.save(); barPath(g, cx, y, w, h, e); g.fillStyle = D.fade(g, cx - w / 2, 0, cx + w / 2, 0, [[0, 'rgba(170,205,255,.2)'], [.12, 'rgba(170,205,255,.07)'], [.5, 'rgba(170,205,255,.03)'], [.88, 'rgba(170,205,255,.07)'], [1, 'rgba(170,205,255,.2)']]); g.fill(); g.beginPath(); g.ellipse(cx, y - h, w / 2 + 2, e + 1, 0, Math.PI, D.TAU); g.strokeStyle = 'rgba(205,222,255,.6)'; g.lineWidth = 1.6; g.stroke(); g.restore(); };
  U.jarWater = (g, cx, y, w, lvl, o) => { o = o || {}; if (lvl < 1) return; const e = w * U.flat, [top, mid, low, line] = LIQ[o.kind || 'water'], s = y - lvl; g.save(); barPath(g, cx, y, w - 2, lvl, e); if (o.front) { g.fillStyle = rgba(mid, .24); g.fill(); g.beginPath(); g.ellipse(cx, s, w / 2 - 1, e, 0, 0, D.TAU); g.fillStyle = rgba(top, .22); g.fill(); g.strokeStyle = line; g.lineWidth = 1.7; g.stroke(); } else { g.fillStyle = D.fade(g, 0, s, 0, y + e, [[0, rgba(top, .6)], [.18, rgba(mid, .82)], [1, rgba(low, .95)]]); g.fill(); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = D.fade(g, cx - w / 2, 0, cx + w / 2, 0, [[0, rgba(top, .02)], [.24, rgba(top, .22)], [.4, rgba(top, .03)], [.8, rgba(top, .02)], [.9, rgba(top, .16)], [1, rgba(top, .04)]]); g.fillRect(cx - w / 2, s, w, lvl + e); } g.restore(); };
  U.jarFront = (g, cx, y, w, h) => { const e = w * U.flat; g.save(); barPath(g, cx, y, w + 2, h, e + 1); g.strokeStyle = 'rgba(205,222,255,.62)'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(cx - w * .39, y - h + e, w * .055, h - e * .6); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(cx + w * .36, y - h + e, w * .035, h - e * .6); g.beginPath(); g.ellipse(cx, y - h, w / 2 + 2, e + 1, 0, 0, D.TAU); g.strokeStyle = 'rgba(228,238,255,.85)'; g.lineWidth = 1.8; g.stroke(); g.restore(); };

  /* ---------- a glass tank ---------- in the same slanted view as the cube. b = { x, y: front lower left corner inside, w, h: front, d: how far it goes back } (all in px), lvl: how high the liquid stands.
     First tubBack, then the things in it (U.sunk puts the liquid in front of a cube), then tubFront. */
  const SX = .26, SY = .17, poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
  U.tubBack = (g, b, lvl, o) => {
    o = o || {}; const { x, y, w, h } = b, dx = b.d * SX, dy = b.d * SY, s = y - lvl, [top, mid, , line] = LIQ[o.kind || 'water'], solid = o.kind === 'mercury'; g.save();
    g.fillStyle = 'rgba(170,205,255,.05)'; g.fill(poly([[x, y], [x, y - h], [x + dx, y - h - dy], [x + w + dx, y - h - dy], [x + w + dx, y - dy], [x + w, y]])); D.path(g, [[x + dx, y - dy - h], [x + dx, y - dy], [x + w + dx, y - dy]], 'rgba(190,212,255,.28)', 1.2); D.line(g, x, y, x + dx, y - dy, 'rgba(190,212,255,.28)', 1.2);
    if (lvl > 1) { U.water(g, x, s - dy, w + dx, lvl + dy, { kind: o.kind, t: o.t, rays: o.rays, line: false, clip: poly([[x, y], [x, s], [x + dx, s - dy], [x + w + dx, s - dy], [x + w + dx, y - dy], [x + w, y]]) }); g.fillStyle = 'rgba(0,10,30,.2)'; g.fill(poly([[x + w, y], [x + w, s], [x + w + dx, s - dy], [x + w + dx, y - dy]]));
      const f = poly([[x, s], [x + dx, s - dy], [x + w + dx, s - dy], [x + w, s]]); g.fillStyle = D.fade(g, 0, s - dy, 0, s, [rgba(top, solid ? 1 : .55), rgba(solid ? top : mid, solid ? 1 : .8)]); g.fill(f); g.strokeStyle = rgba(top, .75); g.lineWidth = 1; g.stroke(f); void line; } g.restore();
  };
  /* the liquid in front of a cube that stands at (cx, cy) with the edge e; u: how much of it is under the surface (0 to 1) */
  U.sunk = (g, cx, cy, e, u, o) => { o = o || {}; if (u <= .002) return; const dx = e * SX, dy = e * SY, t = cy - e * u, [top, mid, low, line] = LIQ[o.kind || 'water'], solid = o.kind === 'mercury', p = u >= 1 ? poly([[cx, cy], [cx, cy - e], [cx + dx, cy - e - dy], [cx + e + dx, cy - e - dy], [cx + e + dx, cy - dy], [cx + e, cy]]) : poly([[cx, cy], [cx, t], [cx + e, t], [cx + e + dx, t - dy], [cx + e + dx, cy - dy], [cx + e, cy]]); g.save(); g.fillStyle = D.fade(g, 0, t - dy, 0, cy, solid ? [rgba(mid, .97), rgba(low, .97)] : [rgba(mid, .3), rgba(low, .42)]); g.fill(p);
    if (solid) { g.setLineDash([4, 4]); D.path(g, [[cx, t], [cx, cy], [cx + e, cy], [cx + e, t]], 'rgba(20,24,38,.75)', 1.4); g.setLineDash([]); } if (u < 1) D.path(g, [[cx, t], [cx + e, t], [cx + e + dx, t - dy]], line, 2); void top; g.restore(); };
  U.tubFront = (g, b) => { const { x, y, w, h } = b, dx = b.d * SX, dy = b.d * SY, c = 'rgba(205,222,255,.7)'; g.save(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + w * .045, y - h * .93, w * .035, h * .84); D.path(g, [[x, y - h], [x, y], [x + w, y], [x + w, y - h], [x, y - h], [x + dx, y - h - dy], [x + w + dx, y - h - dy], [x + w, y - h]], c, 1.7); D.path(g, [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y - h - dy]], c, 1.4); g.restore(); };
  U.slant = [SX, SY];

  /* A digital balance that stands on y. top = where the pan is. */
  U.balance = (g, cx, y, w, text) => {
    const h = w * .3, x = cx - w / 2; D.box(g, x, y - h, w, h, 7, D.fade(g, 0, y - h, 0, y, ['#6a7087', '#3a3f54', '#232637']), '#868da6', 1.2); D.line(g, x + 8, y - h + 1.5, x + w - 8, y - h + 1.5, 'rgba(255,255,255,.35)', 1.2); D.lcd(g, cx, y - h * .48, text, { w: w * .74, s: Math.max(15, h * .42) });
    const py = y - h - w * .075; D.box(g, cx - w * .07, py, w * .14, w * .09, 1, D.fade(g, cx - w * .07, 0, cx + w * .07, 0, ['#4a4f65', '#a9afc4', '#3f4459'])); g.beginPath(); g.ellipse(cx, py + 3, w * .43, w * .052, 0, 0, D.TAU); g.fillStyle = '#4b5067'; g.fill(); g.beginPath(); g.ellipse(cx, py, w * .43, w * .052, 0, 0, D.TAU); g.fillStyle = D.fade(g, cx - w * .43, 0, cx + w * .43, 0, ['#8d94ab', '#eef1f8', '#9aa1b8', '#d5dae8', '#7d849b']); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.stroke();
  };
  U.panTop = (y, w) => y - w * .3 - w * .075;

  /* ---------- the picture on the front page ---------- the sea at night. Depths are to scale, and three things in it are right:
     917/1,025 of the iceberg is under water, the ship lies as deep as its weight asks for, and a bubble grows on its way up because the pressure gets less (its volume goes with 1/P). */
  const kPa = z => U.atm + U.RHO.sea * U.g * z / 1000, BERG = (() => {
    const key = [[-17, 0], [-13.5, 5], [-8.5, 7], [-5, 12.4], [-1, 9], [2.6, 10.6], [7.6, 5.4], [12.6, 3.6], [17.5, 0], [23, -6], [25, -15], [20.5, -25], [14.6, -33], [8.4, -40], [1.4, -46], [-6, -41], [-12, -33.5], [-19, -24.5], [-24, -14], [-22.4, -5]], r = L.rng(21), ring = [];
    key.forEach((a, i) => { const b = key[(i + 1) % key.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = (r() - .5) * d * .22; ring.push(a, [(a[0] + b[0]) / 2 + (b[1] - a[1]) / d * k, (a[1] + b[1]) / 2 - (b[0] - a[0]) / d * k]); });
    /* the area above a height, and the height at which 10.5% are above */
    const area = z => { const p = []; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if (a[1] >= z) p.push(a); if ((a[1] >= z) !== (b[1] >= z)) { const u = (z - a[1]) / (b[1] - a[1]); p.push([a[0] + u * (b[0] - a[0]), z]); } }); return Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2; }, all = area(-99), want = 1 - U.RHO.ice / U.RHO.sea; let lo = -20, hi = 12; for (let i = 0; i < 40; i++) { const z = (lo + hi) / 2; if (area(z) / all > want) lo = z; else hi = z; } ring.forEach(a => { a[1] -= lo; });
    /* flat faces, like cut glass: rings of triangles around a line inside, each with its own brightness */
    const c = [0, -15 - lo], n = ring.length, spine = ring.map(a => [1.5 + 2.5 * Math.sin(a[1] * .2), c[1] + (a[1] - c[1]) * .74]), inner = q => ring.map((a, i) => { const k = q + .2 * (r() - .5), m = q + .2 * (r() - .5); return [spine[i][0] + (a[0] - spine[i][0]) * k, spine[i][1] + (a[1] - spine[i][1]) * m]; }), R = [ring, inner(.7), inner(.36), spine], tri = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = R[j][i], b = R[j][(i + 1) % n], d = R[j + 1][i], e = R[j + 1][(i + 1) % n]; [[a, b, d], [b, e, d]].forEach(q => { const x = (q[0][0] + q[1][0] + q[2][0]) / 3 / 25, y = ((q[0][1] + q[1][1] + q[2][1]) / 3 - c[1]) / 32, l = -.52 * x + .5 * y + .16 + .42 * (r() - .5); tri.push([q, Math.max(0, Math.min(1, .5 + .62 * l))]); }); } return { ring, tri };
  })();
  const mix = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, u)))).join(',') + ')';
  /* the iceberg above and under water, each painted once for a size */
  const paintBerg = k => { const q = Math.min(2, window.devicePixelRatio || 1) * k, W = 56, H = 64, X0 = 28, Y0 = 14, one = deep => { const cv = document.createElement('canvas'); cv.width = Math.ceil(W * q); cv.height = Math.ceil(H * q); const g = cv.getContext('2d'); g.scale(q, q); g.translate(X0, Y0); g.lineWidth = .25; g.lineJoin = 'round'; BERG.tri.forEach(([p, l]) => { const z = -(p[0][1] + p[1][1] + p[2][1]) / 3, d = Math.max(0, Math.min(1, z / 50)); g.fillStyle = g.strokeStyle = deep ? mix(mix([18, 104, 168], [168, 240, 252], l).match(/\d+/g).map(Number), [6, 40, 92], d * .86) : mix([84, 128, 190], [250, 253, 255], l * 1.12); g.beginPath(); p.forEach((a, i) => i ? g.lineTo(a[0], -a[1]) : g.moveTo(a[0], -a[1])); g.closePath(); g.fill(); g.stroke(); }); g.beginPath(); BERG.ring.forEach((a, i) => i ? g.lineTo(a[0], -a[1]) : g.moveTo(a[0], -a[1])); g.closePath(); g.lineWidth = 1.1 / k; g.strokeStyle = deep ? 'rgba(170,236,255,.5)' : 'rgba(255,255,255,.9)'; g.stroke(); return cv; }; return { k, W, H, X0, Y0, up: one(0), down: one(1) }; };
  let berg = null;
  /* a small ship of steel, 1 long, with the water at y = 0 */
  const ship = (g, x, y, l, a) => {
    g.save(); g.translate(x, y); g.rotate(a); const p = (...q) => { g.beginPath(); q.forEach((v, i) => i ? g.lineTo(v[0] * l, v[1] * l) : g.moveTo(v[0] * l, v[1] * l)); g.closePath(); };
    D.line(g, -.13 * l, -.3 * l, -.13 * l, -.58 * l, '#c9cede', Math.max(1, l * .014)); D.line(g, -.13 * l, -.55 * l, .4 * l, -.2 * l, 'rgba(201,206,222,.5)', .8); D.line(g, -.13 * l, -.55 * l, -.46 * l, -.17 * l, 'rgba(201,206,222,.5)', .8); D.glow(g, -.13 * l, -.6 * l, l * .22, [255, 214, 130], .9); D.dot(g, -.13 * l, -.6 * l, Math.max(1.3, l * .02), '#fff3cf');
    p([-.34, -.12], [-.34, -.31], [.04, -.31], [.09, -.12]); g.fillStyle = D.fade(g, 0, -.31 * l, 0, -.12 * l, ['#f4f6fb', '#aab2c6']); g.fill(); D.box(g, -.37 * l, -.335 * l, .45 * l, .035 * l, 1, '#e5485a'); [-.28, -.16, -.04].forEach(q => { D.glow(g, (q + .03) * l, -.225 * l, l * .1, [255, 206, 110], .6); D.box(g, q * l, -.265 * l, .065 * l, .075 * l, 1, '#ffd98a'); });
    p([-.5, -.15], [.36, -.14], [.54, -.21], [.44, .02], [.38, .075], [-.4, .075], [-.47, 0]); g.fillStyle = D.fade(g, 0, -.2 * l, 0, .08 * l, [[0, '#8fa3cc'], [.4, '#4f6390'], [.69, '#364670'], [.71, '#c8434e'], [1, '#7d232d']]); g.fill(); D.path(g, [[-.5 * l, -.15 * l], [.36 * l, -.14 * l], [.54 * l, -.21 * l]], '#dfe5f3', Math.max(1, l * .018)); g.restore();
  };
  /* a small research submarine that looks to the left, 1 long */
  const sub = (g, x, y, l, t) => {
    g.save(); g.translate(x, y); g.fillStyle = (() => { const f = g.createRadialGradient(-.46 * l, .02 * l, 0, -.46 * l, .02 * l, 2.5 * l); f.addColorStop(0, 'rgba(255,244,200,.5)'); f.addColorStop(.35, 'rgba(255,240,190,.17)'); f.addColorStop(1, 'rgba(255,240,190,0)'); return f; })(); [1, .72, .44].forEach(q => { g.globalAlpha = .5; g.beginPath(); g.moveTo(-.44 * l, -.03 * l); g.lineTo(-2.9 * l, -.62 * l * q - .06 * l); g.lineTo(-2.9 * l, .78 * l * q); g.lineTo(-.44 * l, .06 * l); g.fill(); }); g.globalAlpha = 1;
    const s = Math.abs(Math.cos(t * 7)); D.box(g, .52 * l, -.13 * l * s, .035 * l, Math.max(1.5, .26 * l * s), 1, '#cfd5e4'); D.box(g, .42 * l, -.03 * l, .12 * l, .06 * l, 1, '#8b91a8'); [[-1, .2], [1, .17]].forEach(([d, q]) => { g.beginPath(); g.moveTo(.28 * l, d * .1 * l); g.lineTo(.47 * l, d * q * l); g.lineTo(.5 * l, d * .03 * l); g.fillStyle = '#d98a12'; g.fill(); });
    D.box(g, -.1 * l, -.29 * l, .24 * l, .16 * l, .03 * l, D.fade(g, 0, -.29 * l, 0, -.13 * l, ['#ffd45e', '#d18d14'])); D.line(g, .05 * l, -.29 * l, .05 * l, -.37 * l, '#cfd5e4', Math.max(1, .02 * l)); g.beginPath(); g.ellipse(0, 0, .47 * l, .18 * l, 0, 0, D.TAU); g.fillStyle = D.fade(g, 0, -.18 * l, 0, .18 * l, [[0, '#ffe79a'], [.3, '#ffc531'], [.75, '#c97f0e'], [1, '#6e4306']]); g.fill();
    D.glow(g, -.3 * l, -.02 * l, .16 * l, [140, 235, 255], .8); [[-.3, .085], [-.08, .055], [.1, .055]].forEach(([q, r]) => { D.dot(g, q * l, -.02 * l, r * l, '#6a4308'); D.dot(g, q * l, -.02 * l, r * l * .76, '#c9f6ff'); D.dot(g, (q - .02) * l, -.045 * l, r * l * .26, '#fff'); }); D.dot(g, -.45 * l, .02 * l, .03 * l, '#fffbe0'); D.glow(g, -.46 * l, .02 * l, .14 * l, [255, 246, 205], 1); g.restore();
  };
  const sea = (g, w, h, t, o) => {
    const { cover, sm } = o, y0 = h * (cover ? .33 : .31), k = (h - y0) / (cover ? 52 : 57), bx = w * (cover ? .37 : sm ? .37 : .36), Y = z => y0 + z * k, still = L.calm(), amp = cover ? h * .008 : sm ? 1.3 : 2.1;
    /* the sky: stars, northern lights, the moon */
    g.fillStyle = D.fade(g, 0, 0, 0, y0, ['#04060d', '#0b1834', '#23406c']); g.fillRect(0, 0, w, y0 + 5); D.stars(g, w, y0 * .86, cover ? 26 : sm ? 34 : 70, t); g.save(); g.globalCompositeOperation = 'lighter'; const N = cover ? 60 : 110, px = g.getTransform().a || 1, at = i => Math.round(w * i / N * px) / px; for (let b = 0; b < 2; b++) for (let i = 0; i < N; i++) { const u = i / N, a = .5 + .5 * Math.sin(u * 7.3 + t * .11 + b * 2.2), q = (.4 + .6 * a) * (.62 + .38 * Math.sin(u * 23 - t * .17 + b)), foot = y0 * (b ? .66 : .82) - y0 * .2 * Math.sin(u * 4.4 + t * .07 + b * 1.7), H = y0 * (.4 + .24 * Math.sin(u * 9 + b)); g.fillStyle = D.fade(g, 0, foot - H, 0, foot, [[0, 'rgba(120,90,255,0)'], [.5, 'rgba(70,200,190,' + .07 * q + ')'], [.86, 'rgba(90,255,170,' + .19 * q + ')'], [1, 'rgba(120,255,190,0)']]); g.fillRect(at(i), foot - H, at(i + 1) - at(i), H); } g.restore();
    const mx = w * (cover ? .84 : .86), my = y0 * .3, mr = cover ? h * .038 : sm ? 9 : 14; D.glow(g, mx, my, Math.min(mr * 5.4, my + 2), [220, 228, 255], .42); D.dot(g, mx, my, mr, '#f0f2ff'); D.dot(g, mx - mr * .3, my + mr * .2, mr * .22, 'rgba(170,180,215,.5)'); D.dot(g, mx + mr * .35, my - mr * .25, mr * .15, 'rgba(170,180,215,.5)');
    /* the sea, and what shines in it */
    U.water(g, 0, y0, w, h - y0, { t, amp, rays: cover ? 5 : 7, line: false }); D.glow(g, bx, Y(17), 40 * k, [110, 225, 255], .3);
    /* the iceberg */
    if (!berg || Math.abs(berg.k - k) > .01 || berg.q !== window.devicePixelRatio) { berg = paintBerg(k); berg.q = window.devicePixelRatio; } const bob = still ? 0 : Math.sin(t * .42) * .28 * k, put = cv => g.drawImage(cv, bx - berg.X0 * k, y0 - berg.Y0 * k + bob, berg.W * k, berg.H * k), edge = up => { const p = new Path2D(); p.moveTo(0, up ? 0 : h); for (let x = 0; x <= w + 6; x += 6) p.lineTo(x, y0 + U.wave(x, t, amp)); p.lineTo(w + 6, up ? 0 : h); p.closePath(); return p; };
    g.save(); g.clip(edge(0)); put(berg.down); g.restore(); g.save(); g.clip(edge(1)); put(berg.up); g.restore();
    /* the ship */
    const L1 = (cover ? 13.5 : sm ? 17 : 15.5) * k, sx = w * (cover ? .79 : sm ? .735 : .665); ship(g, sx, y0 + U.wave(sx, t, amp) + .2, L1, still ? 0 : .022 * Math.sin(t * .9));
    /* the submarine and its bubbles: the same air takes more room the higher it comes */
    const z = 35 + (still ? 0 : 1.1 * Math.sin(t * .31)), L2 = (cover ? 10.5 : sm ? 13 : 11) * k, ux = w * (cover ? .79 : sm ? .8 : .8) + (still ? 0 : w * .022 * Math.sin(t * .13)); if (!cover || w > 200) sub(g, ux, Y(z), L2, t);
    const T = sm || cover ? 1.5 : 1.05, v = 4.6, r0 = (cover ? .034 * h : sm ? 5.6 : 8.6), top = z - L2 * .34 / k; for (let i = Math.floor(t / T); i >= 0 && (t - i * T) * v < top; i--) { const d = top - (t - i * T) * v, r = r0 * Math.cbrt(U.atm / kPa(d)); if (d * k > r + 1) U.bubble(g, w * (cover ? .79 : .8) + w * .022 * (still ? 0 : Math.sin(i * T * .13)) + L2 * .05 + Math.sin(i * 1.9 + d * .5) * r0 * .7, Y(d), r); }
    /* the surface in front of everything */
    g.save(); g.clip(edge(0)); g.fillStyle = D.fade(g, 0, y0, 0, y0 + 4.5 * k, ['rgba(60,170,225,.34)', 'rgba(60,170,225,0)']); g.fillRect(0, y0 - 5, w, 5 * k + 5); g.restore(); const p = []; for (let x = 0; x <= w + 6; x += 6) p.push([x, y0 + U.wave(x, t, amp)]); D.path(g, p, '#dff7ff', cover ? 1.4 : 2);
    if (cover) return;
    /* how deep it is, and the edges that melt into the dark page */
    const e = w * (sm ? .05 : .09); g.fillStyle = D.fade(g, 0, 0, e, 0, ['#07070d', 'rgba(7,7,13,0)']); g.fillRect(0, 0, e, h); g.fillStyle = D.fade(g, w - e, 0, w, 0, ['rgba(7,7,13,0)', '#07070d']); g.fillRect(w - e, 0, e + 1, h); g.fillStyle = D.fade(g, 0, h * .74, 0, h, ['rgba(7,7,13,0)', '#07070d']); g.fillRect(0, h * .74, w, h * .26 + 1);
    (sm ? [20, 40] : [10, 20, 30, 40]).forEach(d => { const x = sm ? 12 : w * .05; D.line(g, x, Y(d), x + (sm ? 7 : 10), Y(d), 'rgba(214,240,255,.75)', 1.5); D.text(g, d + ' m', x + (sm ? 11 : 16), Y(d), { s: 13, b: 600, c: '#d5edfa', halo: '#06203c' }); });
  };

  L.unit({
    id: 'unit-5', n: 5, title: 'Fluids',
    lead: 'Why does a small steel nail sink while a huge steel ship floats? In six short stops you weigh metals, walk on snow, dive 30 meters deep, lift a car with one hand and make a sheet of steel float. At the end you test whether a king\u2019s crown is real gold, and you work out how many people a raft can carry.',
    groups: [
      { title: 'Fluids at rest', ids: ['density', 'pressure', 'depth', 'lift', 'float'] },
      { title: 'Fluids that flow', ids: ['flow', 'finale'] }
    ],
    formulas: [
      { title: 'Density', rows: [
        ['*\u03c1* = ' + F('*m*', '*V*'), 'Density: mass divided by volume. The sign *\u03c1* is the Greek letter rho. Solved for the others: *m*\u00a0=\u00a0*\u03c1V* and *V*\u00a0=\u00a0*m*/*\u03c1*.'],
        ['1 g/cm^{3} = 1,000 kg/m^{3}', 'The two common units.']] },
      { title: 'Pressure', rows: [
        ['*P* = ' + F('*F*', '*A*'), 'Force divided by the area it acts on. 1\u00a0Pa\u00a0=\u00a01\u00a0N/m^{2} and 1\u00a0kPa\u00a0=\u00a01,000\u00a0Pa. Solved for the others: *F*\u00a0=\u00a0*PA* and *A*\u00a0=\u00a0*F*/*P*.'],
        ['*P* = *h\u03c1g*', 'Pressure of a liquid at the depth *h*. The shape of the container does not matter. Solved for the depth: *h*\u00a0=\u00a0*P*/(*\u03c1g*).'],
        ['*P*_{absolute} = *P*_{gauge} + 101 kPa', 'A gauge starts at zero in the open air. The air itself adds 101 kPa.']] },
      { title: 'Two pistons on the same oil', rows: [
        [F('*F*_{1}', '*A*_{1}') + ' = ' + F('*F*_{2}', '*A*_{2}'), 'Pascal\u2019s principle: the extra pressure is the same everywhere in the oil.'],
        ['twice as wide = 4 times the area', 'The area of a circle grows with the square of its width.'],
        ['*F*_{1} *d*_{1} = *F*_{2} *d*_{2}', 'Without friction the work is the same on both sides. More force means less distance *d*.']] },
      { title: 'Things in a liquid', rows: [
        ['*F*_{B} = *\u03c1*_{liquid} *V*_{under} *g*', 'Buoyant force: the weight of the liquid that has to make room. *V*_{under} is the volume under the surface.'],
        ['pull = *mg* \u2212 *F*_{B}', 'What you need to hold a thing that is under water.'],
        ['*V* = ' + F('lost weight', '*\u03c1*_{water} *g*'), 'Volume of a thing that is all under water, from what the scale shows less.'],
        [F('*V*_{under}', '*V*') + ' = ' + F('*\u03c1*_{thing}', '*\u03c1*_{liquid}'), 'The part that is under the surface, for things that float.']] },
      { title: 'Liquids that flow', rows: [
        ['*A*_{1} *v*_{1} = *A*_{2} *v*_{2}', 'Area times speed is the volume that flows each second. It is the same all along a pipe. Solved: *v*_{2}\u00a0=\u00a0*v*_{1}\u00a0\u00d7\u00a0*A*_{1}/*A*_{2}.'],
        ['*P*_{1} + \u00bd*\u03c1v*_{1}^{2} = *P*_{2} + \u00bd*\u03c1v*_{2}^{2}', 'Bernoulli\u2019s equation for a level pipe without friction. Where the water is faster, the pressure is lower.'],
        ['*P*_{1} \u2212 *P*_{2} = \u00bd*\u03c1*(*v*_{2}^{2} \u2212 *v*_{1}^{2})', 'So much the pressure falls from the wide to the narrow part.'],
        ['*P* + \u00bd*\u03c1v*^{2} + *\u03c1gh* = the same everywhere', 'Bernoulli\u2019s equation when the pipe also goes up or down. Here *h* is the height.'],
        ['*v* = \u221a(2*gh*)', 'Torricelli\u2019s theorem: the speed of water from a hole that is *h* below the surface. Solved for the height: *h* = *v*^{2}/(2*g*).']] },
      { title: 'Densities in kg/m\u00b3', rows: [
        ['fresh water', '1,000'], ['sea water', '1,025'], ['olive oil', '920'], ['alcohol', '790'], ['mercury', '13,600'], ['air at 0 \u00b0C', '1.29'], ['ice', '917'], ['pine, cork', 'about 500, about 240'], ['aluminum', '2,700'], ['titanium', '4,500'], ['iron and steel', '7,800'], ['copper', '8,800'], ['silver', '10,500'], ['lead', '11,300'], ['gold', '19,300']] },
      { title: 'Constants', rows: [
        ['*g* = 9.80 m/s^{2}', 'The weight of a thing is *w*\u00a0=\u00a0*mg*. A mass of 1 kg weighs 9.80 N.'],
        ['pressure of the air', '101 kPa = 1.01 \u00d7 10^{5} Pa = 1 atm, at sea level'],
        ['1 cm^{2} = 0.0001 m^{2}', 'There are 10,000 cm^{2} in 1 m^{2}.'],
        ['1 L = 1,000 cm^{3} = 0.001 m^{3}', 'A liter of water has a mass of 1 kg.']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, own = (title, ...rest) => { const top = el('div', { class: 'keep' }, el('h3', { text: title })); host.append(el('div', { class: 'own' }, top, ...rest)); return top; };
      const m = kept('density', 'lab1').pts; if (m && m.length && U.massGraph) L.figure(own('My densities', L.table('My densities', U.massBook.cols.map(c => c[0]), m.map(p => U.massBook.cols.map(c => c[1](p))))), { height: () => 260, label: 'Graph of mass against volume with ' + m.length + ' pieces.', draw: (g, w, h) => D.onPaper(() => U.massGraph(g, w, h, m)) });
      if (U.depthBook) L.notebookReport(host, { ...U.depthBook, about: (f, q) => f && new Set(q.map(p => p.d)).size > 2 ? 'In my line each meter of water adds <b>' + L.fix(f.m, 1) + ' kPa</b>. At the surface it starts at <b>' + L.fix(f.b, 0) + ' kPa</b>. That is the pressure of the air.' : '' }, kept('depth', 'lab1').pts, 'My pressures under water');
      const c = kept('finale', 'lab1'), s = c.seen || {}, r = kept('finale', 'lab2'), rows = [['a', 'First crown', 'judge', 'not pure gold'], ['b', 'Second crown', 'two', 'pure gold']].filter(q => (s[q[0]] || {}).wet).map(([k, name, id, is]) => [name, '24.50 N', k === 'a' ? '22.98 N' : '23.23 N', s[k].V ? +s[k].V.toFixed(k === 'b' ? 1 : 0) + ' cm^{3}' : '\u2013', s[k].R ? L.fix(s[k].R, 1) + ' g/cm^{3}' : '\u2013', (c.t || {})[id] ? is : '\u2013']);
      if (rows.length) own('The king\u2019s crowns', L.table('The king\u2019s crowns', ['Crown'].concat(rows.map(q => q[0].split(' ')[0])), ['In the air', 'Under water', 'Volume', 'Density', 'My answer'].map((n, i) => [n].concat(rows.map(q => q[i + 1]))))); const tr = r.tries || [], dry = [(r.t || {}).river && '12 on the river', (r.t || {}).sea && '13 on the sea'].filter(Boolean), say = (k, where) => { const a = tr.filter(q => q[0] === k).map(q => q[1]); return a.length ? 'On the ' + where + ' I tried ' + (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' : '') + a[a.length - 1] + ' people.' : ''; }; if (tr.length) own('The raft', el('p', { text: [say('water', 'river'), say('sea', 'sea')].filter(Boolean).join(' ') + (dry.length ? ' With dry feet it carries ' + dry.join(' and ') + '.' : '') }));
    },

    hero(host) { L.scene(host, { at: 14, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'The sea at night. An iceberg floats with only a small part above the water. A ship of steel floats next to it. A small submarine lets out bubbles of air. They grow while they rise.', draw: (g, w, h, t) => sea(g, w, h, t, { sm: w < 480 }) }); },
    cover(g, w, h) { sea(g, w, h, 14, { cover: true }); }
  });
})();
