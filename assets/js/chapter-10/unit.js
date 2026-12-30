/* Chapter 10: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share: the table of twins, a small camera for solid things, bodies that roll, wheels in space. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, el = L.el, TAU = D.TAU;

  const C = L.c10 = { G: 9.80, RPM: TAU / 60, BRASS: '#d2a546', STEEL: '#a9b0c8', MATH: '"STIX Two Text", Cambria, "Times New Roman", serif' };
  C.lim = (x, a, b) => Math.max(a, Math.min(b, x)); C.soft = u => { u = C.lim(u, 0, 1); return u * u * (3 - 2 * u); };
  C.at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  /* The trail of something bright on a circle, len radians long behind the angle "head" (angles as on the screen; len > 0 when it runs counterclockwise). Each layer starts later and ends at the head, so the light builds up without seams. A full circle has the same light everywhere. */
  C.streak = (g, x, y, r, head, len, w, c, k) => { const n = 14, full = Math.abs(len) > TAU - .02, s = 'rgba(' + c.join(',') + ','; g.lineWidth = w; if (full) { D.ring(g, x, y, r, s + .5 * k + ')', w); return; } for (let i = 0; i < n; i++) { const e = head + len * (1 - i / n) ** 1.3; g.beginPath(); g.arc(x, y, r, Math.min(head, e), Math.max(head, e)); g.strokeStyle = s + (1 - Math.pow(1 - k, 1 / n)).toFixed(4) + ')'; g.stroke(); } };

  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  C.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .03 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 80 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && a[1] !== b[1] && near(a[0], b[0]))))); return q;
  };

  /* ---------- space ---------- x points right, y up, z toward you.
     A camera that looks down by the angle a. P(x, y, z) gives [x on the screen, y on the screen, how near]. ox, oy: where the point 0, 0, 0 lies, s: pixels for one unit, turn: the whole scene turned counterclockwise, seen from above. */
  C.cam = (a, ox, oy, s, turn) => { const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(turn || 0), st = Math.sin(turn || 0), P = (x, y, z) => { const X = x * ct + z * st, Z = z * ct - x * st; return [ox + X * s, oy - (y * ca - Z * sa) * s, Z * ca + y * sa]; }; P.s = s; P.sa = sa; P.ca = ca; return P; };
  C.cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; C.dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; C.add = (a, b, k) => a.map((v, i) => v + (k == null ? 1 : k) * b[i]); C.unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); };
  /* the point on a circle around the axis n through c: it starts at the direction u and turns to v by the right-hand rule */
  C.frame = n => { const u = C.unit(C.cross(Math.abs(n[1]) > .92 ? [0, 0, 1] : [0, 1, 0], n)); return [u, C.cross(n, u)]; };
  C.on = (c, u, v, r, q) => [0, 1, 2].map(i => c[i] + r * (u[i] * Math.cos(q) + v[i] * Math.sin(q)));

  /* A rounded limb between two points of the screen, ra and rb thick at its ends, lit from the upper left */
  C.limb = (g, a, b, ra, rb, c) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), big = Math.max(ra, rb); if (n < Math.abs(ra - rb) + .5) { const e = ra > rb ? a : b; C.ball(g, e[0], e[1], big, c); return; } const t = Math.atan2(dy, dx), k = Math.acos(C.lim((ra - rb) / n, -1, 1)); g.beginPath(); g.arc(a[0], a[1], ra, t + k, t - k + TAU); g.arc(b[0], b[1], rb, t - k, t + k); g.closePath();
    let mx = -Math.sin(t), my = Math.cos(t); if (mx * .5 + my * .86 > 0) { mx = -mx; my = -my; } const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; g.fillStyle = D.fade(g, x + mx * big, y + my * big, x - mx * big, y - my * big, [[0, D.shade(c, .3)], [.22, D.shade(c, .42)], [.55, c], [1, D.shade(c, -.58)]]); g.fill(); g.strokeStyle = 'rgba(4,5,12,.5)'; g.lineWidth = Math.min(1, big * .12); g.stroke();
  };
  C.ball = (g, x, y, r, c) => { const f = g.createRadialGradient(x - r * .38, y - r * .45, r * .05, x, y, r * 1.02); f.addColorStop(0, D.shade(c, .75)); f.addColorStop(.35, D.shade(c, .2)); f.addColorStop(.72, D.shade(c, -.18)); f.addColorStop(1, D.shade(c, -.66)); D.dot(g, x, y, r, f); };
  /* A pile of parts, the farthest first. parts: { p, q (its two ends in space), r, r2, c } or { p, draw(a, b, g) }; up: moves it forward in the order */
  C.solid = (g, P, parts) => parts.map(q => { const a = P(...q.p), b = q.q ? P(...q.q) : a; return [(a[2] + b[2]) / 2 + (q.up || 0), () => q.draw ? q.draw(a, b, g) : q.q ? C.limb(g, a, b, q.r * P.s, (q.r2 == null ? q.r : q.r2) * P.s, q.c) : C.ball(g, a[0], a[1], q.r * P.s, q.c)]; }).sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  /* An upright cylinder at (x, z) from the height y0 to y1. metal: four colors across */
  C.METAL = { brass: ['#6b4a10', '#f6dc92', '#d2a546', '#5c3f0d'], steel: ['#3b4056', '#dfe3ef', '#9298ae', '#2c3044'], dark: ['#141724', '#4a5170', '#2b3048', '#0e101a'], cord: ['#4d3a22', '#e8cf9c', '#b8955a', '#3f2e18'] };
  C.post = (g, P, x, z, y0, y1, r, metal) => { const b = P(x, y0, z), t = P(x, y1, z), R = r * P.s, q = Math.max(.6, R * P.sa), m = C.METAL[metal || 'steel']; g.beginPath(); g.ellipse(b[0], b[1], R, q, 0, Math.PI, 0, true); g.lineTo(t[0] + R, t[1]); g.ellipse(t[0], t[1], R, q, 0, 0, Math.PI, true); g.closePath(); g.fillStyle = D.fade(g, b[0] - R, 0, b[0] + R, 0, m); g.fill(); g.beginPath(); g.ellipse(t[0], t[1], R, q, 0, 0, TAU); g.fillStyle = D.fade(g, t[0] - R, t[1] - q, t[0] + R, t[1] + q, [D.shade(m[1], .3), m[2], D.shade(m[2], -.25)]); g.fill(); };
  /* a pool of light on the floor, and a soft shadow */
  C.pool = (g, P, x, z, r, c, k) => { const o = P(x, 0, z), R = r * P.s; g.save(); g.translate(o[0], o[1]); g.scale(1, P.sa); D.glow(g, 0, 0, R, c, k); g.restore(); };
  C.shade = (g, P, x, z, r, k) => { const o = P(x, 0, z), R = r * P.s; g.save(); g.translate(o[0], o[1]); g.scale(1, P.sa); const f = g.createRadialGradient(0, 0, 0, 0, 0, R); f.addColorStop(0, 'rgba(0,0,0,' + k + ')'); f.addColorStop(.6, 'rgba(0,0,0,' + k * .55 + ')'); f.addColorStop(1, 'rgba(0,0,0,0)'); D.dot(g, 0, 0, R, f); g.restore(); };
  /* A bent arrow around the axis n through c, from the angle q0 to q1 (positive = by the right-hand rule) */
  C.bent = (g, P, c, n, r, q0, q1, col, w) => { const [u, v] = C.frame(n), N = 30, p = []; for (let i = 0; i <= N; i++) p.push(P(...C.on(c, u, v, r, q0 + (q1 - q0) * i / N)).slice(0, 2)); D.path(g, p, col, w || 3); const a = p[N - 3], b = p[N], k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = (w || 3) * 3.4; D.arrow(g, b[0] - (b[0] - a[0]) / k * 2, b[1] - (b[1] - a[1]) / k * 2, b[0] + (b[0] - a[0]) / k * t, b[1] + (b[1] - a[1]) / k * t, col, w || 3); };

  /* A bicycle wheel in space: c = its middle, n = its axle, u = a direction in its plane where the angle 0 is, R = radius, q = how far it has turned (right-hand rule about n), w = angular velocity (a fast wheel is drawn blurred). */
  C.wheel = (g, P, c, n, u, R, q, w) => {
    const v = C.cross(n, u), at = (r, a) => P(...C.on(c, u, v, r, a)), ring = r => { g.beginPath(); for (let i = 0; i < 60; i++) { const p = at(r, i * TAU / 60); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.closePath(); }, s = P.s * R, blur = C.lim((Math.abs(w) - 4) / 8, 0, 1), m = P(...c); g.lineJoin = 'round';
    ring(R * .86); g.fillStyle = 'rgba(190,205,240,' + (.05 + .1 * blur) + ')'; g.fill(); if (blur > 0) for (let i = 0; i < 40; i++) { const a = at(R * .08, i * TAU / 40), b = at(R * .87, i * TAU / 40); D.line(g, a[0], a[1], b[0], b[1], 'rgba(220,228,248,' + .13 * blur + ')', 1); } if (blur < 1) for (let i = 0; i < 14; i++) { const a = at(R * .08, q + i * TAU / 14), b = at(R * .87, q + i * TAU / 14); D.line(g, a[0], a[1], b[0], b[1], 'rgba(226,232,248,' + .85 * (1 - blur) + ')', Math.max(1, s * .012)); }
    ring(R * .95); g.strokeStyle = '#0a0c15'; g.lineWidth = Math.max(4, s * .155); g.stroke(); g.strokeStyle = '#3b425c'; g.lineWidth = Math.max(2.6, s * .11); g.stroke(); g.save(); g.translate(-s * .012, -s * .022); ring(R * .95); g.strokeStyle = 'rgba(170,182,216,.5)'; g.lineWidth = Math.max(1, s * .03); g.stroke(); g.restore(); ring(R * .86); g.strokeStyle = '#8b94b2'; g.lineWidth = Math.max(2, s * .055); g.stroke(); g.strokeStyle = '#e9edf8'; g.lineWidth = Math.max(1, s * .022); g.stroke();
    /* a bright tape on the tire, with its streak */
    const len = Math.sign(w || 1) * Math.min(5.4, .22 + Math.abs(w) * .085), N = 12; g.lineCap = 'butt'; for (let i = 0; i < N; i++) { const e = len * (1 - i / N) ** 1.3; g.beginPath(); for (let k = 0; k <= 16; k++) { const p = at(R * .95, q - e + e * k / 16); g[k ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.strokeStyle = 'rgba(255,122,60,.17)'; g.lineWidth = Math.max(2.6, s * .11); g.stroke(); } D.dot(g, m[0], m[1], s * .075, '#aeb6d0'); D.dot(g, m[0], m[1], s * .04, '#4a5170');
  };

  /* ---------- a person in space ---------- made of rounded limbs, in meters. They look toward z, so their left hand is on the right side of the picture. */
  C.SUIT = { top: '#5f7cff', legs: '#4b5690', skin: '#d5d9ea', hair: '#7a5240', shoe: '#e8ebf5' };
  /* the elbow (or knee) between the points s and h, for two bones of the length a and b, bent toward the direction n */
  C.elbow = (s, h, a, b, n) => { const v = C.add(h, s, -1), d = Math.min(Math.hypot(...v), (a + b) * .999), u = C.unit(v), m = (a * a - b * b + d * d) / (2 * d), k = Math.sqrt(Math.max(0, a * a - m * m)), w = C.unit(C.add(n, u, -C.dot(n, u))); return C.add(C.add(s, u, m), w, k); };
  /* turns parts around the upright axis by q, counterclockwise seen from above */
  C.turned = (parts, q) => { const c = Math.cos(q), s = Math.sin(q), t = p => p && [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s]; return parts.map(e => ({ ...e, p: t(e.p), q: t(e.q) })); };
  C.head = (x, y, z, k) => [{ p: [x, y, z], r: .1 * (k || 1), c: C.SUIT.skin }, { p: [x, y + .03, z - .028], r: .106 * (k || 1), c: C.SUIT.hair, up: -.012 }, { p: [x, y + .075, z - .12], r: .042 * (k || 1), c: C.SUIT.hair }];
  /* A glowing trail behind something on a circle, as two parts (its back and its front half) that can be sorted together with a body. at(e) gives the place e radians ago; w: how thick, in pixels */
  C.glide = (at, len, rgb, w, P) => { const N = 48, M = 12, p = Array.from({ length: N + 1 }, (_, i) => P(...at(len * i / N))), side = p.map(q => q[2] >= P(0, at(0)[1], 0)[2]); return [false, true].map(near => ({ p: [0, at(0)[1], 0], up: near ? 9 : -9, draw: (x, y, g) => { g.lineCap = 'butt'; g.lineJoin = 'round'; for (let i = 0; i < M; i++) { const end = Math.ceil(N * (1 - i / M) ** 1.4); g.beginPath(); for (let j = 0, on = false; j <= end; j++) { if (side[j] !== near && (j === 0 || side[j - 1] !== near)) { on = false; continue; } g[on ? 'lineTo' : 'moveTo'](p[j][0], p[j][1]); on = true; } [[3.6, .022], [1.8, .05], [.8, .13]].forEach(([t, o]) => { g.strokeStyle = 'rgba(' + rgb + ',' + o + ')'; g.lineWidth = w * t; g.stroke(); }); } } })); };

  /* ---------- things that roll ---------- seen from the side, middle at (x, y), radius r, turned clockwise by q. The light stands still while the marks turn. o: c (color), a (slope under the ice block), stay (how far the inside of a can has turned) */
  C.roller = (g, kind, x, y, r, q, o) => {
    o = o || {}; const c = o.c || C.BRASS, circle = (R, f) => D.dot(g, x, y, R, f), gloss = R => { const f = g.createRadialGradient(x - R * .38, y - R * .45, R * .08, x, y, R * 1.02); f.addColorStop(0, 'rgba(255,255,255,.62)'); f.addColorStop(.3, 'rgba(255,255,255,.16)'); f.addColorStop(.62, 'rgba(0,0,0,.06)'); f.addColorStop(1, 'rgba(0,0,0,.66)'); circle(R, f); }, inside = (R, f) => { g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.translate(x, y); f(); g.restore(); }, flat = () => D.fade(g, x - r, y - r, x + r, y + r, [D.shade(c, .5), c, D.shade(c, -.5)]);
    if (kind === 'ice') { const l = r * .86; g.save(); g.translate(x, y); g.rotate(o.a || 0); g.translate(0, r - l); D.box(g, -l, -l, 2 * l, 2 * l, r * .16, D.fade(g, -l, -l, l, l, ['rgba(235,250,255,.95)', 'rgba(140,205,240,.72)', 'rgba(70,140,200,.8)']), 'rgba(240,252,255,.95)', 1.4); D.path(g, [[-l * .6, -l * .1], [-l * .1, l * .35], [l * .15, -l * .2]], 'rgba(255,255,255,.55)', 1.4); D.line(g, -l * .65, -l * .7, l * .3, -l * .7, 'rgba(255,255,255,.7)', 2); g.restore(); return; }
    if (kind === 'ball') { circle(r, c); inside(r, () => { g.rotate(q); g.fillStyle = 'rgba(255,250,235,.9)'; g.fillRect(-r, -r * .2, 2 * r, r * .4); g.fillStyle = D.shade(c, -.55); D.dot(g, 0, 0, r * .17, D.shade(c, -.5)); }); gloss(r); }
    if (kind === 'shell') { circle(r, c); gloss(r); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, q - .95, q + .95); g.closePath(); const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, '#0c0a08'); f.addColorStop(.82, D.shade(c, -.72)); f.addColorStop(.83, D.shade(c, .62)); f.addColorStop(1, D.shade(c, .15)); g.fillStyle = f; g.fill(); g.strokeStyle = 'rgba(8,8,14,.6)'; g.lineWidth = 1; g.stroke(); }
    if (kind === 'disk') { circle(r, flat()); D.ring(g, x, y, r - 1.2, D.shade(c, .4), 1.6); inside(r * .84, () => { g.rotate(q); [0, 2].forEach(i => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * TAU / 4, (i + 1) * TAU / 4); g.closePath(); g.fillStyle = 'rgba(255,250,235,.62)'; g.fill(); }); }); D.ring(g, x, y, r * .84, 'rgba(20,14,6,.45)', 1); D.dot(g, x, y, r * .13, '#2a2f44'); }
    if (kind === 'ring') { g.beginPath(); g.arc(x, y, r, 0, TAU); g.arc(x, y, r * .76, 0, TAU, true); g.fillStyle = flat(); g.fill(); D.ring(g, x, y, r - .8, D.shade(c, .45), 1.4); D.ring(g, x, y, r * .76, D.shade(c, -.6), 1.4); for (let i = 0; i < 4; i++) { const p = q + i * TAU / 4; g.beginPath(); g.arc(x, y, r * .88, p - .2, p + .2); g.strokeStyle = i ? D.shade(c, -.62) : '#4fd4f5'; g.lineWidth = r * .15; g.stroke(); } }
    if (kind === 'can') { /* a cut through a can of soup: the wall turns by q, what is inside by o.stay */
      circle(r, o.empty ? '#0b0d16' : o.frozen ? '#cfe6f2' : '#d9912c'); if (!o.empty) inside(r * .93, () => { g.rotate(o.stay || 0); const m = L.rng(41); for (let i = 0; i < 15; i++) { const a = m() * TAU, d = Math.sqrt(m()) * r * .78, X = Math.cos(a) * d, Y = Math.sin(a) * d, z = i % 3; if (z === 0) D.dot(g, X, Y, r * .12, o.frozen ? '#f0a878' : '#ff7a2e'); else if (z === 1) D.dot(g, X, Y, r * .085, o.frozen ? '#9cc79a' : '#5fae3c'); else { g.beginPath(); g.arc(X, Y, r * .15, m() * 6, m() * 6 + 2.4); g.strokeStyle = o.frozen ? '#f4f1dc' : '#ffe9ae'; g.lineWidth = r * .06; g.stroke(); } } if (o.frozen) D.path(g, [[-r * .7, r * .1], [-r * .2, -r * .15], [r * .1, r * .3], [r * .7, r * .05]], 'rgba(255,255,255,.8)', 1.4); });
      D.ring(g, x, y, r * .95, '#8b92aa', r * .1); D.ring(g, x, y, r - .6, '#eef0f7', 1.2); for (let i = 0; i < 3; i++) { const p = q + i * TAU / 3; g.beginPath(); g.arc(x, y, r * .95, p - .22, p + .22); g.strokeStyle = '#e5485a'; g.lineWidth = r * .1; g.stroke(); } }
  };
  /* ---------- two lanes side by side ---------- a slope of 15 degrees, 3.00 m from the start to the finish.
     lanes: [{ kind, R (radius in m, as drawn), k (I = k m R^2), c, name, ... }], t: time since the start. After the finish, the numbers of the finish stay. */
  const S15 = Math.sin(Math.PI / 12), C15 = Math.cos(Math.PI / 12); C.SLOPE = { sin: S15, len: 3, h: 3 * S15, a: 9.80 * S15 };
  C.rolling = (k, t) => { const a = C.SLOPE.a / (1 + k), T = Math.sqrt(6 / a), q = Math.min(t, T); return { T, over: t >= T, s: Math.min(3.24, .5 * a * t * t), x: .5 * a * q * q, v: a * q, turn: k / (1 + k) }; };
  C.race = (g, w, h, lanes, t) => {
    const sm = w < 600, low = sm ? 82 : 0, big = Math.max(...lanes.map(q => q.R)), pm = Math.min((sm ? w - 24 : w * .65) / ((1.9 * big + 3.28) * C15), (h - low - 26) / (3.3 * S15 + 4 * big)), rm = big * pm, off = 2 * rm + (sm ? 10 : 14), need = 3.3 * pm * S15 + off + 2 * rm, x0 = 6 + rm * .9, y0 = Math.max(4, (h - low - need) / 2) + 2 * rm, E = [['height', '#b9aaff'], ['moving along', D.c.vel], ['turning', D.c.acc]];
    D.glow(g, w * (sm ? .5 : .33), h * .45, w * .5, [70, 90, 190], .22);
    lanes.forEach((q, i) => {
      const m = C.rolling(q.k, t), X = s => x0 + s * pm * C15, Y = s => y0 + i * off + s * pm * S15, r = q.R * pm, at = (s, u) => [X(s) + u * S15, Y(s) - u * C15], a = -rm * .9 / pm, b = 3.24 + rm / pm + .04, p = at(a, 0), e = at(b, 0), f = at(b, -9), z = at(a, -9), pad = at(b - .02, 0), end = at(b - .02, rm * 1.12);
      /* the beam, the pad at its end, start and finish */
      g.beginPath(); g.moveTo(...p); g.lineTo(...e); g.lineTo(...f); g.lineTo(...z); g.closePath(); g.fillStyle = D.fade(g, p[0], p[1], z[0], z[1], ['#7f89ad', '#3b4365', '#1b2036']); g.fill(); D.line(g, ...p, ...e, '#cdd4ee', 1.8); for (let k = 1; k < 6; k++) D.line(g, ...at(k / 2, -1), ...at(k / 2, -6), 'rgba(220,226,246,.45)', 1.2);
      const fin = at(3, 0), top = at(3, 2 * rm + 6); D.line(g, ...fin, ...top, m.over ? '#7df0b2' : '#ff7a80', 1.6, [3, 3]); D.dot(g, ...top, 3, m.over ? '#7df0b2' : '#ff7a80'); g.lineCap = 'round'; D.line(g, ...pad, ...end, '#5a3f7a', 6); g.lineCap = 'butt';
      if (!t) { const u = at(r / pm, 0), v = at(r / pm, r * 1.25); D.line(g, ...u, ...v, '#fff', 2.4); }
      D.text(g, String(i + 1), ...at(b - .02, rm * 1.12 + 11), { a: 'center', s: 14, b: 800, c: '#fff' }); const c = at(m.s, r), roll = m.s * pm / r; C.roller(g, q.kind, c[0], c[1], r, q.kind === 'ice' ? 0 : roll, { c: q.c, a: Math.PI / 12, frozen: q.frozen, empty: q.empty, stay: q.frozen ? roll : 0 });
      /* what has become of the energy at the start */
      const got = m.x / 3, part = [1 - got, got * (1 - m.turn), got * m.turn], bx = sm ? 10 : w * .715, bw = sm ? w - 20 : w - bx - 16, by = sm ? h - low + 19 + i * 41 : (h - 232) / 2 + 50 + i * 96, bh = sm ? 15 : 18; let u = bx; D.box(g, bx, by, bw, bh, 2, '#171b2b'); part.forEach((v, j) => { if (v * bw > .6) D.box(g, u, by, v * bw - (j < 2 && v < .999 ? 1 : 0), bh, 2, E[j][1]); u += v * bw; });
      const head = 'Lane ' + (i + 1) + ': ' + q.name, pc = v => Math.round(100 * v) + '%'; if (sm) { D.text(g, head, bx, by - 9, { s: 12.5, b: 650, c: '#fff' }); if (m.over) { D.text(g, L.fix(m.v, 2) + ' m/s', w - 10, by - 9, { a: 'right', s: 12.5, c: '#d8f4ff' }); } } else { D.text(g, head, bx, by - 34, { s: 14, b: 650, c: '#fff', max: bw - 74 }); D.lcd(g, w - 16 - 32, by - 34, L.fix(Math.min(t, m.T), 2) + ' s', { s: 14, w: 64, c: m.over ? '#8ff5c8' : '#ffd98a' }); D.text(g, m.over ? L.fix(m.v, 2) + ' m/s at the finish' : t ? L.fix(m.v, 2) + ' m/s' : 'at rest', bx, by - 13, { s: 12.5 }); }
      const mid = by + bh / 2 + .5, lab = [bx, bx + part[0] * bw, bx + (part[0] + part[1]) * bw]; if (m.over || !t) part.forEach((v, j) => { if (v * bw > 34) D.text(g, (v * bw > 118 ? E[j][0] + ' ' : '') + pc(v), lab[j] + v * bw / 2, mid, { a: 'center', s: 12.5, b: 700, c: '#0a1220' }); });
    });
    if (!sm) {
      const lx = w * .715, ly = (h - 232) / 2 + 180; E.forEach(([n, c], j) => { D.box(g, lx, ly + j * 18, 11, 11, 2, c); D.text(g, n, lx + 18, ly + 6 + j * 18, { s: 13 }); });
      /* how long and how steep */
      const X = s => x0 + s * pm * C15, Y = s => y0 + off + s * pm * S15, un = (s, u) => [X(s) + u * S15, Y(s) - u * C15], a = un(0, -22), b = un(3, -22), m = un(1.5, -22), e = un(3.24 + big, -9), l = 1.05 * pm; D.line(g, ...a, ...b, 'rgba(200,206,228,.6)', 1.2); [a, b].forEach((q, i) => D.line(g, ...un(i * 3, -17), ...un(i * 3, -27), 'rgba(200,206,228,.6)', 1.2)); g.save(); g.translate(m[0], m[1]); g.rotate(Math.PI / 12); D.text(g, '3.00 m', 0, 0, { a: 'center', s: 13, c: '#dfe3f1', halo: '#04050b' }); g.restore();
      D.line(g, e[0], e[1], e[0] - l * 1.1, e[1], 'rgba(200,206,228,.35)', 1, [4, 4]); g.beginPath(); g.arc(e[0], e[1], l, Math.PI, Math.PI * 13 / 12); g.strokeStyle = 'rgba(200,206,228,.7)'; g.lineWidth = 1.4; g.stroke(); D.text(g, '15\u00b0', e[0] - l - 8, e[1] - l * .13, { a: 'right', s: 13, c: '#dfe3f1', halo: '#04050b' }); D.text(g, 'half speed', w * .6, 14, { a: 'right', s: 12.5, c: D.c.gold });
    } else D.text(g, 'half speed', w - 8, 12, { a: 'right', s: 12.5, c: D.c.gold });
  };

  /* ---------- the twins ----------
     Everything about moving along a line has a twin in turning. [symbol, name, symbol, name, the stop where it comes in]; a name in two pieces may take two lines */
  C.twins = [
    ['x', ['position'], '\u03b8', ['angle'], 1],
    ['v', ['velocity'], '\u03c9', ['angular', 'velocity'], 1],
    ['a', ['acceleration'], '\u03b1', ['angular', 'acceleration'], 1],
    ['m', ['mass'], 'I', ['rotational', 'inertia'], 2],
    ['F = ma', ['net force'], '\u03c4 = I\u03b1', ['net torque'], 2],
    ['\u00bdmv\u00b2', ['energy of', 'moving'], '\u00bdI\u03c9\u00b2', ['energy of', 'turning'], 3],
    ['p = mv', ['momentum'], 'L = I\u03c9', ['angular', 'momentum'], 4],
    ['F\u0394t = \u0394p', ['a force', 'changes p'], '\u03c4\u0394t = \u0394L', ['a torque', 'changes L'], 4],
    ['p = mv', ['a ball that', 'flies past'], 'L = mvr', ['the same ball,', 'about an axis'], 5],
    ['F sideways', ['the path', 'bends'], '\u03c4 sideways', ['the axis', 'turns'], 6]
  ];
  /* the table as it stands after stop n. What this stop has added is lit up. */
  C.showTwins = n => host => {
    const rows = C.twins.filter(r => r[4] <= n), H = 37, TOP = 46;
    L.figure(host, {
      dark: true, height: () => TOP + rows.length * H + 8, cap: 'The twins so far. ' + (rows.filter(r => r[4] === n).length > 1 ? 'The bright lines are new.' : 'The bright line is new.'),
      label: 'A table of twins, moving along a line on the left and turning on the right. ' + rows.map(r => r[1].join(' ') + ' ' + r[0] + ' and ' + r[3].join(' ') + ' ' + r[2]).join('; ') + '.',
      draw(g, w, h) {
        const sm = w < 520, gap = sm ? 22 : 54, m = sm ? 8 : 18, cw = (w - 2 * m - gap) / 2, x2 = m + cw + gap;
        /* the two heads: a straight arrow and a bent one */
        D.arrow(g, m + 6, 23, m + 34, 23, D.c.soft, 2.4); D.text(g, sm ? 'moving' : 'moving along a line', m + 44, 23.5, { s: 13.5, b: 650, c: '#fff' });
        const ax = x2 + 19, ay = 24; g.beginPath(); g.arc(ax, ay, 9, .5, TAU - .75); g.strokeStyle = D.c.soft; g.lineWidth = 2.4; g.stroke(); const e = [ax + 9 * Math.cos(-.75), ay + 9 * Math.sin(-.75)]; D.arrow(g, e[0] - 5, e[1] - 6, e[0] + 2.6, e[1] + 2.6, D.c.soft, 2.4); D.text(g, 'turning', x2 + 40, 23.5, { s: 13.5, b: 650, c: '#fff' });
        rows.forEach((r, i) => {
          const y = TOP + i * H, on = r[4] === n, mid = y + (H - 5) / 2; if (on) D.glow(g, w / 2, mid, w * .5, [80, 190, 255], .12);
          [[m, r[0], r[1]], [x2, r[2], r[3]]].forEach(([x, s, name]) => {
            D.box(g, x, y, cw, H - 5, 7, on ? 'rgba(70,170,230,.2)' : 'rgba(120,130,170,.1)', on ? 'rgba(111,227,255,.75)' : 'rgba(120,130,170,.25)', on ? 1.4 : 1);
            const word = /sideways/.test(s), sw = sm ? (s.length > 3 ? 74 : 26) : 104; D.text(g, s, x + (sm ? 7 : 14), mid + .5, { s: word ? (sm ? 12.5 : 14) : sm ? (s.length > 5 ? 14 : 16) : 17, i: word ? 0 : 1, b: 650, f: word ? D.FONT : C.MATH, c: on ? '#fff' : '#d4d8ea' });
            const c = on ? '#d8f4ff' : D.c.soft, tx = x + (sm ? 7 : 14) + sw, two = sm && name.length > 1; if (two) name.forEach((q, k) => D.text(g, q, tx, mid + (k ? 7 : -7), { s: 12.5, c, max: x + cw - tx - 2 })); else D.text(g, name.join(' '), tx, mid + .5, { s: sm ? 12.5 : 14, c, max: x + cw - tx - 4 });
          });
          D.line(g, m + cw + 3, mid, x2 - 3, mid, on ? D.c.beam : '#4a4e66', on ? 2 : 1.4); [m + cw, x2].forEach(x => D.dot(g, x, mid, on ? 3.4 : 2.6, on ? D.c.beam : '#6d7089'));
        });
      }
    });
  };

  /* ---------- the gyroscope on the front page ---------- one unit is the radius of its heavy wheel */
  const SUN = C.unit([-.55, .72, .5]), bright = v => { const d = C.dot(C.unit(v), SUN); return C.lim(.4 + .42 * d + .55 * Math.pow(Math.max(0, d), 7), 0, 1); };
  /* a ring in space; only its near or its far half */
  const hoop = (g, P, c, n, R, w, near, cols) => { const [u, v] = C.frame(n), N = 72, z = P(...c)[2], at = i => C.on(c, u, v, R, i * TAU / N), seg = []; for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1.2), p = P(...a), q = P(...b); if (((p[2] + q[2]) / 2 >= z) === near) seg.push([p, q, bright(C.add(a, c, -1))]); } g.lineCap = 'butt'; seg.forEach(([p, q]) => D.line(g, p[0], p[1], q[0], q[1], 'rgba(3,4,10,.75)', w + 2)); seg.forEach(([p, q, k]) => D.line(g, p[0], p[1], q[0], q[1], D.mixed(cols[0], cols[1], k * (near ? 1 : .62)), w)); };
  /* the heavy wheel: side wall, the face that can be seen with the shine of turned metal, and marks that are blurred by the spin */
  const rotor = (g, P, c, n, R, T, q) => {
    const [u, v] = C.frame(n), O = P(0, 0, 0), face = P(...n)[2] - O[2] > 0 ? 1 : -1, c1 = C.add(c, n, T / 2 * face), c0 = C.add(c, n, -T / 2 * face), N = 72, s = P.s, pt = (o, r, a) => P(...C.on(o, u, v, r, a)), poly = (list, col) => { g.beginPath(); list.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = col; g.fill(); }, ring = (o, r) => Array.from({ length: N }, (_, i) => pt(o, r, i * TAU / N));
    for (let i = 0; i < N; i++) { const a = i * TAU / N, r = C.on([0, 0, 0], u, v, 1, a + .04); if (P(...r)[2] - O[2] < -.04) continue; poly([pt(c0, R, a), pt(c0, R, a + 1.25 * TAU / N), pt(c1, R, a + 1.25 * TAU / N), pt(c1, R, a)], D.mixed('#4a2f08', '#ffe2a0', bright(r))); }
    poly(ring(c1, R), '#b98a34'); const aL = Math.atan2(C.dot(SUN, v), C.dot(SUN, u)); for (let i = 0; i < N; i++) { const a = i * TAU / N, k = .16 + .84 * Math.pow(Math.abs(Math.cos(a + .04 - aL)), 5); poly([pt(c1, R * .3, a), pt(c1, R * .985, a), pt(c1, R * .985, a + 1.3 * TAU / N), pt(c1, R * .3, a + 1.3 * TAU / N)], D.mixed('#8a5f18', '#ffeec0', k)); }
    [[.985, '#fff0c4', .02], [.8, 'rgba(70,44,8,.75)', .022], [.775, 'rgba(255,238,190,.6)', .01], [.32, 'rgba(70,44,8,.8)', .02]].forEach(([r, col, w]) => { D.path(g, ring(c1, R * r).concat([pt(c1, R * r, 0)]), col, Math.max(1, w * s)); }); for (let m = 0; m < 3; m++) for (let j = 0; j < 7; j++) { const e = 1.1 * (1 - j / 7), p = []; for (let i = 0; i <= 14; i++) p.push(pt(c1, R * .89, q + m * TAU / 3 - e + e * i / 14)); g.lineCap = 'butt'; D.path(g, p, 'rgba(90,52,8,.07)', .13 * s); }
    poly(ring(c1, R * .3), '#6d4a14'); poly(ring(C.add(c1, n, .05 * face), R * .2), '#d8ac50');
  };
  /* t: time in seconds, o.trail: how much of the circle of light is left behind (radians) */
  const gyroscope = (g, w, h, t, o) => {
    const s = Math.min(h / 4.75, w / 4.6) * (o.zoom || 1), ox = w * (o.x || .5), oy = h * .5 + (o.dy == null ? .74 : o.dy) * s, P = C.cam(.27, ox, oy, s), th = .5, om = .62, f = om * t + .9, dir = a => [Math.sin(th) * Math.cos(a), Math.cos(th), -Math.sin(th) * Math.sin(a)], n = dir(f), AX = 2.86, c = n.map(v => v * 1.43), top = n.map(v => v * AX), side = C.unit(C.cross([0, 1, 0], n)), low = -1.36, STEEL = ['#3a4260', '#f3f6ff'];
    const bg = g.createRadialGradient(ox, oy - s, 0, ox, oy - s, Math.min(w * .52, h * .8)); bg.addColorStop(0, '#1a2346'); bg.addColorStop(.5, '#0d1126'); bg.addColorStop(1, '#07070d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    /* the table with a pool of light, the foot, a slim column */
    const T = P(0, low, 0); g.save(); g.translate(T[0], T[1]); g.scale(1, P.sa * 1.05); D.glow(g, 0, 0, 3.4 * s, [255, 196, 110], .34); D.glow(g, 0, 0, 1.5 * s, [255, 225, 170], .3); g.restore(); const foot = (y0, y1, r) => { const b = P(0, y0, 0), e = P(0, y1, 0), R = r * s, q = R * P.sa, m = ['#3a2507', '#c8973c', '#ffedbc', '#a8781f', '#2e1d05']; g.beginPath(); g.ellipse(b[0], b[1], R, q, 0, Math.PI, 0, true); g.lineTo(e[0] + R, e[1]); g.ellipse(e[0], e[1], R, q, 0, 0, Math.PI, true); g.closePath(); g.fillStyle = D.fade(g, b[0] - R, 0, b[0] + R, 0, m); g.fill(); g.beginPath(); g.ellipse(e[0], e[1], R, q, 0, 0, TAU); g.fillStyle = D.fade(g, e[0] - R, e[1] - q, e[0] + R, e[1] + q, ['#ffe6ab', '#c8973c', '#6d4a14']); g.fill(); };
    g.save(); g.translate(T[0] + .18 * s, T[1] + .06 * s); g.scale(1, P.sa); const sh = g.createRadialGradient(0, 0, 0, 0, 0, 1.5 * s); sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); D.dot(g, 0, 0, 1.5 * s, sh); g.restore(); foot(low, low + .1, .78); foot(low + .1, low + .2, .52); { const a = P(0, low + .2, 0), b = P(0, -.05, 0); g.beginPath(); g.moveTo(a[0] - .17 * s, a[1]); g.quadraticCurveTo(a[0] - .05 * s, (a[1] + b[1]) / 2, b[0] - .06 * s, b[1]); g.lineTo(b[0] + .06 * s, b[1]); g.quadraticCurveTo(a[0] + .05 * s, (a[1] + b[1]) / 2, a[0] + .17 * s, a[1]); g.closePath(); g.fillStyle = D.fade(g, a[0] - .16 * s, 0, a[0] + .16 * s, 0, ['#3a2507', '#e0b050', '#ffedbc', '#8a5f18', '#2e1d05']); g.fill(); C.ball(g, b[0], b[1] + .02 * s, .1 * s, '#d2a546'); }
    /* the circle that the free end draws, its far half first */
    const N = 90, len = o.trail == null ? 5.4 : o.trail, pts = Array.from({ length: N + 1 }, (_, i) => { const e = dir(f - len * i / N).map(v => v * AX); return [P(...e), e[2]]; }), light = near => { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < N; i++) { if ((pts[i][1] >= 0) !== near) continue; const k = (1 - i / N) ** 1.5, a = pts[i][0], b = pts[i + 1][0]; [[.11, .1], [.05, .3], [.02, .8]].forEach(([wd, al]) => D.line(g, a[0], a[1], b[0], b[1], 'rgba(150,220,255,' + (al * k).toFixed(3) + ')', Math.max(.8, wd * s))); } g.globalCompositeOperation = 'source-over'; };
    light(false); const wd = .085 * s, spin = 9.5 * t, rod = (a, b) => { const p = P(...a), q = P(...b); C.limb(g, p, q, .042 * s, .042 * s, '#c3cbe4'); };
    hoop(g, P, c, side, 1.24, wd, false, STEEL); hoop(g, P, c, n, 1.24, wd, false, STEEL); const up = P(...n)[2] - P(0, 0, 0)[2] > 0; if (up) { rod([0, 0, 0], c); rotor(g, P, c, n, 1, .3, spin); rod(C.add(c, n, .16), top); } else { rod(C.add(c, n, .16), top); rotor(g, P, c, n, 1, .3, spin); rod([0, 0, 0], C.add(c, n, -.16)); } hoop(g, P, c, n, 1.24, wd, true, STEEL); hoop(g, P, c, side, 1.24, wd, true, STEEL); [1, -1].forEach(k => { const e = P(...C.add(c, n, 1.24 * k)); C.ball(g, e[0], e[1], .085 * s, '#d2a546'); });
    const e = P(...top); light(true); g.globalCompositeOperation = 'lighter'; D.glow(g, e[0], e[1], .55 * s, [150, 220, 255], .95); g.globalCompositeOperation = 'source-over'; D.dot(g, e[0], e[1], Math.max(1.6, .05 * s), '#ffffff');
  };

  L.unit({
    id: 'chapter-10', c: 10, title: 'Rotation and Angular Momentum',
    lead: 'Why does a skater spin faster with the arms pulled in, and why does a spinning wheel refuse to fall? In six short stops you spin things up, race them down a ramp and turn a wheel over in your hands. At the end you stop a satellite that tumbles through space.',
    groups: [
      { title: 'Getting things to turn', ids: ['speedup', 'inertia', 'race'] },
      { title: 'Keeping them turning', ids: ['skater', 'bat', 'gyro', 'finale'] }
    ],
    formulas: [
      { title: 'Angles', rows: [
        ['1 turn = 2\u03c0 rad = 6.28 rad', 'Lay the radius along the rim: this angle is 1 radian (rad), about 57 degrees. A quarter turn, 90\u00b0, is 1.571 rad.'],
        ['1 rpm = 0.1047 rad/s', 'Turns per minute. One turn is 2\u03c0 rad, one minute is 60 s.'],
        ['distance = *r\u03b8*<br>*v* = *r\u03c9*<br>*a* = *r\u03b1*', 'For a point at the distance *r* from the axis, and for a tire that rolls without slipping. *\u03b8* is the angle, always in radians.']] },
      { title: 'Speeding up and slowing down', rows: [
        ['*\u03b1* = ' + F('\u0394*\u03c9*', '\u0394*t*'), 'Angular acceleration: how much the angular velocity *\u03c9* changes in each second.'],
        ['*\u03b8* = *\u03c9t*', 'Angle after a time *t*, when something turns steadily.'], ['*\u03c9* = *\u03b1t* &nbsp; and &nbsp; *\u03b8* = \u00bd*\u03b1t*^{2}', 'Angular velocity and angle after a time *t*, from rest.'],
        ['*\u03c9*^{2} = 2*\u03b1\u03b8*', 'From rest up to *\u03c9*, or from *\u03c9* down to rest, without the time.'],
        ['*\u03b8* = ' + F('*\u03c9*^{2}', '2*\u03b1*'), 'How far something turns until its brake has stopped it.']] },
      { title: 'Torque and rotational inertia', rows: [
        ['*\u03c4* = *rF*', 'Torque of a force *F* at a right angle, at the distance *r* from the axis, in N\u00b7m.'],
        ['net *\u03c4* = *I\u03b1* &nbsp; or &nbsp; *\u03b1* = ' + F('*\u03c4*', '*I*'), 'The twin of *F* = *ma*. *I* is the rotational inertia, also called the moment of inertia, in kg\u00b7m^{2}.'],
        ['*I* = *m*_{1}*r*_{1}^{2} + *m*_{2}*r*_{2}^{2} + \u2026', 'Every piece adds its mass times the square of its distance from the axis.'],
        ['ring: *I* = *MR*^{2}', 'All of the mass at the distance *R*.'],
        ['solid disk: *I* = \u00bd*MR*^{2}', 'Also a solid cylinder that turns around its long axis.'],
        ['solid ball: *I* = \u2156*MR*^{2}<br>hollow ball: *I* = \u2154*MR*^{2}', 'Around an axis through the middle.'],
        ['thin rod: *I* = ' + F('*ML*^{2}', '12') + ' &nbsp; or &nbsp; ' + F('*ML*^{2}', '3'), 'Around its middle, or around one end.']] },
      { title: 'Energy', rows: [
        ['*KE* = \u00bd*I\u03c9*^{2}', 'Kinetic energy of turning.'],
        ['*mgh* = \u00bd*mv*^{2} + \u00bd*I\u03c9*^{2}', 'Something rolls down from the height *h*, from rest and without slipping: its energy is split between moving along and turning.'],
        ['*W* = *\u03c4\u03b8*', 'Work of a steady torque over an angle in radians.'],
        ['*v*^{2} = ' + F('2*gh*', '1 + *k*'), 'Speed after rolling down from the height *h*, from rest. *k* is the number in front of *MR*^{2}. Without friction and without turning, *k* is 0.'],
        ['turning : moving = *k* : 1', 'How the energy of something that rolls is split.']] },
      { title: 'Angular momentum', rows: [
        ['*L* = *I\u03c9*', 'In kg\u00b7m^{2}/s. The arrow *L* lies along the axis: it points the way a screw moves when it is turned like this.'],
        ['*\u03c4* \u0394*t* = \u0394*L*', 'Only a torque from outside changes *L*.'],
        ['\u0394*t* = ' + F('*I\u03c9*', '*\u03c4*'), 'Time to stop something with a steady torque.'],
        ['*I*_{1}*\u03c9*_{1} = *I*_{2}*\u03c9*_{2}', 'Before and after, without a torque from outside. Also for two parts that are at rest at first, such as a satellite and the wheel inside it: then they turn in opposite directions.'],
        ['*L* = *mvr*', 'Something that flies past an axis. *r* is the shortest distance from the axis to its path.'],
        ['*mvr* = (*I* + *mr*^{2}) *\u03c9*', 'It hits a door, a turntable or a stick on a nail at a right angle, and stays there. Before the hit, these are at rest.'],
        ['sweet spot = \u2154 of the length', 'For a uniform stick or door, measured from the end that is held.'],
        ['*\u03a9* = ' + F('*mgd*', '*I\u03c9*'), 'Precession of a fast wheel with a level axle that is held at the distance *d* from its middle. One round takes *T* = 2\u03c0/*\u03a9*.']] },
      { title: 'Constants', rows: [
        ['*g*', '9.80 m/s^{2}'],
        ['2\u03c0', '6.283']] }
    ],

    /* What the student measured and worked out, for the report. */
    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, done = s => { const q = W.stops[s] || {}; return q.at > 0; }; if (C.armBook) L.notebookReport(host, C.armBook, kept('inertia', 'lab1').pts, 'My turntable');
      const e = kept('finale', 'lab1').t || {}, z = kept('finale', 'lab2').t || {}; if (C.sat && (e.stop || z.point)) { const S = C.sat(W); host.append(el('div', { class: 'own keep' }, el('h3', { text: 'My satellite' }), e.stop ? el('p', { html: L.mk('Rotational inertia ' + L.fix(S.I, 0) + ' kg\u00b7m^{2}, angular velocity ' + L.fix(S.w, 3) + ' rad/s, angular momentum ' + L.fix(S.L, 0) + ' kg\u00b7m^{2}/s. My two engines with 15.0 N\u00b7m stopped it in <b>' + L.num(S.t) + ' s</b>.') }) : null, z.point ? el('p', { html: L.mk('Then its wheel turned clockwise at <b>' + L.num(S.spin) + ' rad/s</b> for <b>' + L.num(S.time) + ' s</b>, and the telescope pointed at the star.') }) : null)); }
      const ids = ['speedup', 'inertia', 'race', 'skater', 'bat', 'gyro'], n = ids.reduce((m, id, i) => done(id) ? i + 1 : m, 0), it = s => /sideways/.test(s) ? s : s.replace(/[a-zA-Z\u03b1-\u03c9]+/g, '*$&*'); if (n) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'The twins: moving and turning' }), L.table('The twins: moving and turning', ['Moving along a line', 'Turning'], C.twins.filter(r => r[4] <= n).map(r => [r[1].join(' ') + ': ' + it(r[0]), r[3].join(' ') + ': ' + it(r[2])]))));
    },

    /* The front page: a gyroscope on its stand. Its axle leans over and slowly goes around, and its free end draws a circle of light. */
    hero(host) { L.scene(host, { at: 7, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A gyroscope of brass and steel stands on the tip of a slim column in the dark. Its heavy wheel spins, its axle leans over and slowly goes around, and the free end draws a circle of light.', draw: (g, w, h, t) => gyroscope(g, w, h, t, {}) }); },
    /* the same without words, for the list of chapters */
    cover(g, w, h) { gyroscope(g, w, h, 7, { trail: 5.7, zoom: 1.24, dy: .96 }); }
  });
})();
