/* Chapter 9: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* ---------- what the stops of this lesson share ----------
     TURN is the color of everything that turns: torques and their arrows. */
  const U = L.c9 = { G: 9.80, TURN: '#d3a6ff', lim: (v, a, b) => Math.max(a, Math.min(b, v)) };
  /* an exact number with only as many decimals as it needs: 1,019.2 or 707. With these, the steps of a problem add up on paper. */
  U.exact = x => { let d = 0; while (d < 4 && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; return L.fix(x, d); };
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .032 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 120 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && near(a[0], b[0]))))); return q;
  };
  /* small numbers as words, for the text of a problem: U.word(3) = 'three' */
  U.word = (n, big) => { const s = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'][n] || String(n); return big ? s[0].toUpperCase() + s.slice(1) : s; };
  /* goes to a value smoothly; for people who asked for less motion it is there at once */
  U.to = (x, goal, k) => L.calm() || Math.abs(goal - x) < 1e-3 ? goal : x + (goal - x) * Math.min(1, k);

  /* ---------- drawings ---------- */
  /* the mark for a center of gravity: a disc with two dark quarters */
  U.cog = (g, x, y, r) => { D.dot(g, x, y, r + 2, 'rgba(4,6,14,.8)'); D.dot(g, x, y, r, '#fff'); [0, 2].forEach(i => { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - .6, i * Math.PI / 2, (i + 1) * Math.PI / 2); g.closePath(); g.fillStyle = '#14151f'; g.fill(); }); };
  /* a wooden board, t thick. The two points are the ends of its upper side. */
  U.board = (g, x1, y1, x2, y2, t, o) => {
    o = o || {}; const n = Math.hypot(x2 - x1, y2 - y1); g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1)); D.box(g, 0, 0, n, t, Math.min(2.5, t / 3), D.fade(g, 0, 0, 0, t, o.c || ['#e3b781', '#ba844b', '#7a4f26']), 'rgba(255,226,180,.75)', 1);
    if (t > 5) { D.line(g, 3, t * .4, n - 3, t * .36, 'rgba(88,52,18,.38)', 1); D.line(g, n * .12, t * .68, n * .86, t * .72, 'rgba(88,52,18,.3)', 1); } g.restore();
  };
  /* a stand with a sharp edge on top, at (x, y); h high */
  U.stand = (g, x, y, h, w) => { w = w || h * .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y + h); g.lineTo(x - w / 2, y + h); g.closePath(); g.fillStyle = D.fade(g, x - w / 2, 0, x + w / 2, 0, ['#7e86a8', '#c9cfe4', '#5a617f']); g.fill(); g.strokeStyle = 'rgba(236,240,255,.65)'; g.lineWidth = 1.2; g.lineJoin = 'round'; g.stroke(); };
  /* a sack of sand that stands on (x, y), s wide. name is its label */
  U.sack = (g, x, y, s, name, o) => {
    o = o || {}; const h = s * .98, c = o.c || '#b99a6b', p = (a, b) => [x + a * s, y - b * h]; g.beginPath(); g.moveTo(...p(-.4, 0)); g.quadraticCurveTo(...p(-.54, .05), ...p(-.5, .3)); g.quadraticCurveTo(...p(-.46, .64), ...p(-.17, .78)); g.lineTo(...p(-.24, .98)); g.quadraticCurveTo(...p(0, .92), ...p(.24, .98)); g.lineTo(...p(.17, .78)); g.quadraticCurveTo(...p(.46, .64), ...p(.5, .3)); g.quadraticCurveTo(...p(.54, .05), ...p(.4, 0)); g.closePath();
    g.fillStyle = D.fade(g, x - s / 2, 0, x + s / 2, 0, [D.shade(c, -.25), D.shade(c, .22), D.shade(c, -.42)]); g.fill(); g.strokeStyle = D.shade(c, .4); g.lineWidth = 1; g.stroke(); D.line(g, ...p(-.19, .78), ...p(.19, .78), '#4b3517', Math.max(1.6, s * .06)); if (name) D.text(g, name, x, y - h * .36, { a: 'center', s: o.s || Math.max(12.5, Math.min(15, s * .33)), b: 750, c: '#1d1204', max: s * .98 });
  };
  /* an arrow that runs around (x, y) from angle a to angle b, in radians of the canvas (0 is right, growing clockwise) */
  U.curl = (g, x, y, r, a, b, c, w) => {
    const k = b > a ? 1 : -1, n = Math.abs(b - a) * r; if (n < 4) return; const t = Math.min(4 + w * 2.6, n * .6), e = b - k * t * .75 / r, ex = x + r * Math.cos(b), ey = y + r * Math.sin(b), q = b + k * (Math.PI / 2 - t / r / 2); g.beginPath(); g.arc(x, y, r, a, e, b < a); g.strokeStyle = c; g.lineWidth = w; g.stroke();
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - t * Math.cos(q - .42), ey - t * Math.sin(q - .42)); g.lineTo(ex - t * Math.cos(q + .42), ey - t * Math.sin(q + .42)); g.closePath(); g.fillStyle = c; g.fill();
  };
  /* a thick line with round ends and corners: arms and legs */
  U.limb = (g, pts, w, c) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.restore(); };
  /* An arm or a leg with one joint, from (x1, y1) to (x2, y2), made of two pieces a and b long. bend: 1 | -1, to which side the joint goes. Returns the place of the joint. */
  U.reach = (g, x1, y1, x2, y2, a, b, bend, w, c) => { const d = Math.max(Math.abs(a - b) + .01, Math.min(a + b - .01, Math.hypot(x2 - x1, y2 - y1))), t = Math.atan2(y2 - y1, x2 - x1), q = Math.acos(U.lim((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * bend, jx = x1 + a * Math.cos(t + q), jy = y1 + a * Math.sin(t + q); U.limb(g, [[x1, y1], [jx, jy], [x1 + d * Math.cos(t), y1 + d * Math.sin(t)]], w, c); return [jx, jy]; };
  /* a length with a small line at both ends and its name. o: c, side (1 | -1: on which side the name stands), s, a */
  U.span = (g, x1, y1, x2, y2, name, o) => {
    o = o || {}; const c = o.c || D.c.gold, n = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / n, uy = (y2 - y1) / n, e = o.e || 5, k = o.side || 1; D.line(g, x1, y1, x2, y2, c, o.w || 1.8); [[x1, y1], [x2, y2]].forEach(([x, y]) => D.line(g, x - uy * e, y + ux * e, x + uy * e, y - ux * e, c, o.w || 1.8));
    if (name) { const d = o.d || 13, nx = uy * k, ny = -ux * k; D.text(g, name, (x1 + x2) / 2 + nx * d, (y1 + y2) / 2 + ny * d, { a: o.a || (nx > .4 ? 'left' : nx < -.4 ? 'right' : 'center'), s: o.s || 13.5, b: 700, c, halo: o.halo || '#04060f' }); }
  };
  /* Names that must not cover each other: const put = U.names(g, w, h); then put(text, color, [[x, y, align], ...]) takes the first of these places that is still free. */
  U.names = (g, w, h, halo) => { const taken = []; return (t, c, places, s) => {
    s = s || 13; g.font = '700 ' + s + 'px ' + D.FONT; const n = g.measureText(t).width; let best = null; for (const [x0, y0, a] of places) { const l = a === 'right' ? n : a === 'center' ? n / 2 : 0, x = U.lim(x0, l + 4, w - n + l - 4), y = U.lim(y0, 9, h - 9), b = [x - l - 3, y - s * .62, x - l + n + 3, y + s * .62], q = [x, y, a, b]; if (!taken.some(z => b[0] < z[2] && b[2] > z[0] && b[1] < z[3] && b[3] > z[1])) { best = q; break; } best = best || q; }
    taken.push(best[3]); D.text(g, t, best[0], best[1], { a: best[2], s, b: 700, c, halo: halo || '#0b0f1c' });
  }; };
  /* the grip around the tip of an arrow that can be dragged: open in the middle, so that the tip stays visible */
  U.grip = (g, x, y, r) => { D.ring(g, x, y, r, 'rgba(4,6,15,.55)', 4); D.ring(g, x, y, r, '#fff', 1.6); for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(r + 7.5, 0); g.lineTo(r + 3, -3.4); g.lineTo(r + 3, 3.4); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); } };
  /* a dark hall: the wall behind and lamps that throw cones of light. at: where the lamps hang, from 0 to 1 */
  U.hall = (g, w, y, at, o) => {
    o = o || {}; g.fillStyle = D.fade(g, 0, 0, 0, y, o.wall || ['#05070d', '#0c1120', '#161d33']); g.fillRect(0, 0, w, y); g.save(); g.beginPath(); g.rect(0, 0, w, y); g.clip(); const r = o.r || Math.min(w * .2, y * .5), ly = o.y == null ? 13 : o.y;
    at.forEach(u => { const x = u * w; g.beginPath(); g.moveTo(x - 8, ly); g.lineTo(x + 8, ly); g.lineTo(x + r, y); g.lineTo(x - r, y); g.closePath(); g.fillStyle = D.fade(g, 0, ly, 0, y, ['rgba(255,228,170,.2)', 'rgba(255,228,170,.03)']); g.fill(); D.glow(g, x, ly + 2, 42, [255, 226, 165], .5); D.line(g, x, 0, x, ly - 7, '#4b5270', 1.6); g.beginPath(); g.moveTo(x - 4, ly - 8); g.lineTo(x + 4, ly - 8); g.lineTo(x + 14, ly); g.lineTo(x - 14, ly); g.closePath(); g.fillStyle = '#5b6488'; g.fill(); D.box(g, x - 6.5, ly - .5, 13, 3, 1.5, '#fff3cf'); }); g.restore();
  };
  /* the floor of the hall, from y down */
  U.floor = (g, w, h, y, o) => { o = o || {}; g.fillStyle = D.fade(g, 0, y, 0, h, o.c || ['#343a50', '#181b28']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#8b92b0', 1.6); };

  /* ---------- a mobile ----------
     A rod: { l: its length, a and b: what hangs at its two ends, da and db: the lengths of the strings there, w: how fast it turns, p: where it starts }.
     A shape: { m: its mass, k: its kind, c: its color, r: how it is tilted }. All shapes are cut from the same sheet, so the mass is the area.
     Every rod hangs from the point where it is level: (mass at a) x (distance to a) = (mass at b) x (distance to b). */
  const around = f => { const p = [], N = 30, x = i => -Math.cos(i / N * Math.PI); for (let i = 0; i <= N; i++) p.push([x(i), -f(x(i))]); for (let i = N - 1; i > 0; i--) p.push([x(i), f(x(i))]); return p; }; /* the outline of a shape that is 2 f(x) wide at x */
  const SHAPE = {
    disc: () => Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * TAU), Math.sin(i / 40 * TAU)]),
    leaf: () => around(x => .44 * Math.pow(Math.max(0, 1 - x * x), .8)),
    petal: () => around(x => .62 * Math.pow(Math.max(0, 1 + x), .5) * Math.pow(Math.max(0, 1 - x), .95)),
    tri: () => { const p = [], c = [[-.8, -.5], [.95, -.2], [-.15, .85]]; c.forEach((q, i) => { const a = c[(i + 2) % 3], b = c[(i + 1) % 3]; for (let j = 0; j <= 6; j++) { const u = j / 6, m = (s, e) => s + (e - s) * .24, p0 = [m(q[0], a[0]), m(q[1], a[1])], p2 = [m(q[0], b[0]), m(q[1], b[1])]; p.push([0, 1].map(d => (1 - u) ** 2 * p0[d] + 2 * u * (1 - u) * q[d] + u * u * p2[d])); } }); return p; }
  };
  const cut = {}; /* each shape once: its outline around its own center of gravity, and its area */
  const plate = (k, r) => cut[k + r] = cut[k + r] || (() => { const c = Math.cos(r), s = Math.sin(r), p = SHAPE[k]().map(([x, y]) => [x * c - y * s, x * s + y * c]); let A = 0, X = 0, Y = 0; p.forEach((q, i) => { const n = p[(i + 1) % p.length], z = q[0] * n[1] - n[0] * q[1]; A += z / 2; X += (q[0] + n[0]) * z / 6; Y += (q[1] + n[1]) * z / 6; }); const o = p.map(([x, y]) => [x - X / A, y - Y / A]), top = Math.min(...o.filter(q => Math.abs(q[0]) < .12).map(q => q[1])); return { p: o, A: Math.abs(A), top }; })();
  const mass = U.mass = n => n.m || mass(n.a) + mass(n.b);
  U.size = (n, S) => S * Math.sqrt(n.m / plate(n.k, n.r || 0).A);
  /* one shape that hangs with its upper edge at (x, y), turned by q around its string */
  U.shape = (g, n, x, y, S, q, flat) => {
    const d = plate(n.k, n.r || 0), s = U.size(n, S), k = Math.cos(q || 0), w = Math.abs(k) < .06 ? .06 * (k < 0 ? -1 : 1) : k, cy = y - d.top * s; g.beginPath(); d.p.forEach(([a, b], i) => i ? g.lineTo(x + a * s * w, cy + b * s) : g.moveTo(x + a * s * w, cy + b * s)); g.closePath(); if (flat) { g.fillStyle = flat; g.fill(); return cy; }
    const c = n.c, u = .5 + .5 * Math.abs(k); g.fillStyle = D.fade(g, x - s * .8, cy - s, x + s * .5, cy + s, [D.shade(c, .34 * u), D.mixed('#0b0d18', c, .42 + .58 * u), D.mixed('#0b0d18', c, .16 + .42 * u)]); g.fill(); g.strokeStyle = D.shade(c, .5); g.globalAlpha *= .8; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); g.globalAlpha /= .8; D.dot(g, x, y + 2.2, 1.3, 'rgba(5,6,14,.75)'); return cy;
  };
  /* The whole mobile, hung from (x, y). S: pixels for one unit of length and size, t: time, flat: one color for its shadow. The viewer stands a little below it, so an end that is nearer is drawn higher and larger. */
  U.mobile = (g, x, y, S, n, t, flat, z) => {
    z = z || 0; if (n.m) return U.shape(g, n, x, y, S * (1 + z * .1), (n.w || .5) * t + (n.p || 0), flat);
    const ma = mass(n.a), mb = mass(n.b), ra = n.l * mb / (ma + mb), rb = n.l - ra, q = (n.p || 0) + (n.w || .2) * t, c = Math.cos(q), s = Math.sin(q), line = flat || 'rgba(214,220,240,.9)', at = (r, k) => { const Z = z + k * r * s; return [x + k * r * c * S, y - k * r * s * S * .12, Z]; }, A = at(ra, -1), B = at(rb, 1), far = A[2] < B[2] ? [[A, n.a, n.da], [B, n.b, n.db]] : [[B, n.b, n.db], [A, n.a, n.da]];
    /* a rod is a little bent: flat where it hangs, and both ends equally low */
    const dip = n.l * S * .045, slope = P => (P[1] - y) / (P[0] - x || 1), arm = P => { const mx = (x + P[0]) / 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, y + slope(P) * (mx - x), P[0], P[1] + dip); g.strokeStyle = line; g.lineWidth = flat ? 2.4 : 2; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; }; A[3] = B[3] = dip;
    far.forEach(([P, m, d], i) => { if (i) { arm(A); arm(B); if (!flat) { D.dot(g, x, y, 2.6, '#eef1fb'); [A, B].forEach(e => D.dot(g, e[0], e[1] + dip, 2, '#c9cfe2')); } } const y2 = P[1] + dip + d * S; D.line(g, P[0], P[1] + dip, P[0], y2, flat || 'rgba(196,204,228,.55)', flat ? 1.6 : 1); U.mobile(g, P[0], y2, S, m, t, flat, P[2]); });
  };
  const RED = '#e8463c', BLUE = '#3f7df0', GOLD = '#f5b82e', PALE = '#eceff8', MINT = '#35b58a'; U.paint = { RED, BLUE, GOLD, PALE, MINT };
  const BIG = { l: 2.05, w: .11, p: -.45, da: .3, db: .3,
    a: { l: 1.2, w: -.17, p: .5, da: .22, db: .5, a: { m: .5, k: 'leaf', c: GOLD, r: -.5, w: .31, p: .3 }, b: { m: .27, k: 'disc', c: BLUE, w: -.4, p: .4 } },
    b: { l: 1.3, w: .16, p: .3, da: .2, db: .34, a: { m: .7, k: 'petal', c: RED, r: .5, w: -.22, p: -.35 }, b: { l: .9, w: -.23, p: .2, da: .2, db: .42, a: { m: .13, k: 'disc', c: PALE, w: .5, p: .3 }, b: { m: .24, k: 'tri', c: MINT, r: 3.1, w: -.36, p: .4 } } } };
  /* a grown-up and a child from behind, hand in hand, looking up. (x, y): between the feet of the grown-up, h: how tall */
  const visitors = (g, x, y, h, c) => {
    const one = (X, t) => { const p = (a, b) => [X + a * t, y - b * t]; [-.075, .015].forEach(a => D.box(g, X + a * t, y - .4 * t, .06 * t, .4 * t, .02 * t, c)); g.beginPath(); g.moveTo(...p(-.035, .86)); g.quadraticCurveTo(...p(-.135, .83), ...p(-.14, .72)); g.lineTo(...p(-.115, .34)); g.lineTo(...p(.115, .34)); g.lineTo(...p(.14, .72)); g.quadraticCurveTo(...p(.135, .83), ...p(.035, .86)); g.closePath(); g.fillStyle = c; g.fill(); D.dot(g, X + .008 * t, y - .915 * t, .068 * t, c); g.beginPath(); g.ellipse(X + .008 * t, y - .9 * t, .078 * t, .066 * t, 0, 0, TAU); g.fill(); };
    const k = .62 * h, d = .36 * h; one(x, h); one(x + d, k); U.limb(g, [[x + .12 * h, y - .74 * h], [x + .19 * h, y - .5 * h], [x + d - .1 * k, y - .74 * k]], .05 * h, c); U.limb(g, [[x - .125 * h, y - .74 * h], [x - .15 * h, y - .46 * h]], .05 * h, c); U.limb(g, [[x + d + .125 * k, y - .74 * k], [x + d + .15 * k, y - .45 * k]], .05 * k, c);
  };
  /* the hall of a museum with its spotlight. x: where the light falls, fy: height of the floor */
  U.gallery = (g, w, h, x, fy) => {
    g.fillStyle = D.fade(g, 0, 0, 0, fy, ['#070a15', '#0d1326', '#141c38']); g.fillRect(0, 0, w, fy); D.glow(g, x + w * .06, h * .43, Math.min(w, h * 1.4) * .68, [92, 122, 214], .42); D.glow(g, x + w * .05, h * .4, Math.min(w, h) * .5, [170, 190, 255], .22);
    g.fillStyle = D.fade(g, 0, fy, 0, h, ['#1a2140', '#0a0d1a']); g.fillRect(0, fy, w, h - fy); D.line(g, 0, fy, w, fy, 'rgba(150,170,230,.3)', 1.2); g.save(); g.translate(x, fy + (h - fy) * .5); g.scale(1, .13); D.glow(g, 0, 0, w * .42, [150, 175, 255], .5); g.restore();
  };
  /* the same hall with a mobile and its shadow on the wall */
  const museum = (g, w, h, x, y, S, n, t, people) => {
    const fy = h * .87; U.gallery(g, w, h, x, fy); g.save(); g.beginPath(); g.rect(0, 0, w, fy); g.clip(); g.globalAlpha = .34; U.mobile(g, x + S * .34, y + S * .17, S * 1.07, n, t, '#05070f'); g.restore();
    D.line(g, x, 0, x, y, 'rgba(196,204,228,.6)', 1.2); U.mobile(g, x, y, S, n, t); if (people) { g.save(); g.translate(0, fy + (h - fy) * .46); g.scale(1, .16); D.glow(g, w * .19, 0, h * .17, [2, 4, 10], .7); g.restore(); visitors(g, w * .17, fy + (h - fy) * .46, h * .2, '#03050b'); }
  };

  L.unit({
    id: 'chapter-9', c: 9, title: 'Balance and Torque',
    lead: 'What must be true so that nothing moves? In six short stops you hang a traffic light, loosen a wheel nut, tip a truck and send somebody up a ladder, and you find out how hard your own muscles pull. At the end you move a heavy load with a crane that must not tip.',
    groups: [
      { title: 'Nothing moves', ids: ['hang', 'lever', 'tip', 'carry'] },
      { title: 'Small push, big force', ids: ['machines', 'muscles', 'finale'] }
    ].filter(q => q.ids.length),
    formulas: [
      { title: 'Balance (equilibrium)', rows: [
        ['*F*_{net} = 0', 'First condition. All forces cancel: sideways, and up and down, each for itself.'],
        ['*\u03c4*_{net} = 0', 'Second condition. All torques cancel, around any pivot: clockwise = counterclockwise.']] },
      { title: 'Ropes', rows: [
        ['*T* = ' + F('*W*', '2') + ' \u00d7 ' + F('*L*', '*s*'), 'Tension in a rope with a weight *W* in the middle. *L*: length of half of the rope, *s*: sag.'],
        ['*T* = ' + F('*W*', '*n*'), 'Tension in each of *n* vertical ropes that share a weight equally.']] },
      { title: 'Torque', rows: [
        ['*\u03c4* = *r*_{\u22a5} *F*', 'Torque, in N\u00b7m. *r*_{\u22a5} is the lever arm: the shortest distance from the pivot to the line of the force.'],
        ['*m*_{1}*d*_{1} = *m*_{2}*d*_{2}', 'A plank on a pivot in its middle is level. With more loads, add up *md* on each side.']] },
      { title: 'Center of gravity', rows: [
        ['*h* = ' + F('*m*_{1}*h*_{1} + *m*_{2}*h*_{2}', '*m*_{1} + *m*_{2}'), 'Height of the common center of gravity of two things.'],
        [F('rise', 'run') + ' = ' + F('\u00bd width', 'height'), 'The slope at which a thing tips over: half of the width of its base, divided by the height of its center of gravity.'],
        ['*x* = ' + F('*m d*', '*M*'), 'How far a person of mass *M* can walk past the edge on a plank of mass *m*. *d*: how far the middle of the plank is behind the edge.']] },
      { title: 'Supports and ladders', rows: [
        ['*F*_{right} = *W* ' + F('*x*', '*L*'), 'What the right support carries of a load *W* at the distance *x* from the left one. *L*: distance between the supports.'],
        [F('*f*', '*N*') + ' \u2264 *\u03bc*_{s}', 'A ladder does not slip. *f*: friction needed at its foot, *N*: support force of the floor, *\u03bc*_{s}: coefficient of static friction. *f*/*N* is the grip that it needs.']] },
      { title: 'Machines', rows: [
        ['*MA* = ' + F('*F*_{out}', '*F*_{in}') + ' = ' + F('*d*_{in}', '*d*_{out}'), 'Mechanical advantage, without friction.'],
        ['*MA* = *n*', 'Pulleys: *n* strands carry the load. You pull with *W*/*n*, over *n* times the distance.'],
        ['*MA* = ' + F('*r*_{in}', '*r*_{out}'), 'Lever: your lever arm / lever arm of the load. Wheel and axle: radius of the wheel / radius of the axle.'],
        ['*MA* = ' + F('length', 'height'), 'Ramp.'],
        ['*W* = *Fd*', 'Work in joules (here *W* is work, not weight): force times distance in the direction of the force.'],
        ['*Eff* = ' + F('*W*_{out}', '*W*_{in}'), 'Efficiency: work on the load / your work. Times 100 for percent. Never more than 100%.']] },
      { title: 'Muscles', rows: [
        ['*F*_{M} = ' + F('*w*_{1}*r*_{1} + *w*_{2}*r*_{2}', '*r*_{M}'), 'Force of a muscle with the lever arm *r*_{M}. *w*_{1}, *r*_{1}: weight and lever arm of the body part, *w*_{2}, *r*_{2}: those of the load.'],
        ['*F*_{joint} = *F*_{M} \u2212 *w*_{1} \u2212 *w*_{2}', 'Force in the elbow joint, with the forearm level.']] },
      { title: 'Numbers', rows: [
        ['*w* = *mg*', 'Weight in newtons, with *g* = 9.80 m/s^{2}'],
        ['1 N\u00b7m', 'unit of torque. It is not called joule.']] }
    ],

    /* What the student measured and found, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, say = (title, text) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), el('p', { html: L.mk(text) })));
      const pts = kept('lever', 'lab2').pts, lad = kept('carry', 'lab2'), low = kept('muscles', 'lab2').low, crane = kept('finale', 'lab1'); if (U.plankBook) { U.plankBook.op = 'times'; L.notebookReport(host, U.plankBook, pts, 'My level planks'); }
      if (lad.best) { const d = lad.best, a = Math.acos(d / 4) / Math.PI * 180; say('My ladder on the wet floor', 'I could climb to the red mark with the foot of the ladder as far as <b>' + L.fix(d, 2) + ' m</b> from the wall. That is an angle of ' + L.fix(a, 1) + '\u00b0. The rule on ladders is safer: about 1 m, or 75\u00b0.'); }
      if (low) say('My way to lift a 20 kg box', 'In my posture, the back muscles had to pull with <b>' + L.fix(low, 0) + ' N</b>. With a bent back, straight legs and the box 50 cm in front of the lower back it was 4,426 N.');
      if (crane.deal && (crane.t || {}).out) { const [[m, d], [m2, d2]] = crane.deal; say('My crane plan', 'For ' + L.fix(m, 0) + ' kg at ' + L.fix(d, 1) + ' m, the counterweight had to be at <b>' + L.fix(3 + m * d / 10000, 1) + ' m</b>.' + (crane.t.far ? ' With the counterweight all the way out, ' + L.fix(m2, 0) + ' kg could go to <b>' + L.fix(d2, 1) + ' m</b>.' : '')); }
    },

    /* The front page: a mobile turns slowly in the dark hall of a museum. All its rods stay level, because each one hangs from the right point. */
    hero(host) {
      L.scene(host, {
        at: 3, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A large mobile turns slowly in the dark hall of a museum. Five colored metal shapes hang from four rods, and all rods are level. Its shadow falls on the wall. Two visitors look up.',
        draw(g, w, h, t) {
          const sm = w < 480; museum(g, w, h, w * .47, h * .12, Math.min(w * .225, h * .43), BIG, t, true);
          /* on a wide screen the picture melts into the page */
          if (!sm) { g.save(); g.globalCompositeOperation = 'destination-out'; const c = ['#000', 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)']; g.fillStyle = D.fade(g, 0, 0, w * .14, 0, c); g.fillRect(0, 0, w * .14, h); g.fillStyle = D.fade(g, w, 0, w * .88, 0, c); g.fillRect(w * .88, 0, w * .12, h); g.fillStyle = D.fade(g, 0, h, 0, h * .92, c); g.fillRect(0, h * .92, w, h * .08); g.fillStyle = D.fade(g, 0, 0, 0, h * .07, c); g.fillRect(0, 0, w, h * .07); g.restore(); }
        }
      });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) {
      const n = { l: 2.1, p: 0, w: 0, da: .2, db: .26, a: { m: .8, k: 'petal', c: RED, r: .5, p: 0 }, b: { l: 1.15, p: 0, da: .2, db: .46, a: { m: .52, k: 'leaf', c: GOLD, r: -.5, p: 0 }, b: { m: .3, k: 'disc', c: BLUE, p: 0 } } }; museum(g, w, h, w * .44, h * .12, Math.min(w * .25, h * .46), n, 0, false);
    }
  });
})();
