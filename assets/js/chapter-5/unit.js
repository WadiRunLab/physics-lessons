/* Chapter 5: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   Also what its experiments share: numbers, colors, and drawings of a room, of tires, wires and people. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU, RAD = Math.PI / 180;

  /* free fall in m/s^2 and the density of air in kg/m^3, as the book rounds them. HOLD is the color of everything that holds back: friction, drag, a rope. PALE is the support of a surface. */
  const U = L.c5 = { G: 9.80, RHO: 1.21, HOLD: '#b9aaff', PALE: '#cfd6ee' };
  U.sin = a => Math.sin(a * RAD); U.cos = a => Math.cos(a * RAD); U.tan = a => Math.tan(a * RAD); U.atan = x => Math.atan(x) / RAD;
  /* an exact number with only as many decimals as it needs: 1,019.2 or 707. With these, the steps of a problem add up on paper. */
  U.exact = x => { let d = 0; while (d < 4 && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; return L.fix(x, d); };
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = (make, gap) => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= (gap || .035) * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 90 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && near(a[0], b[0]))))); return q;
  };
  /* always the same "random" number from 0 to 1 for a whole number, for grain and stones that must not flicker */
  U.dust = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  /* calls f(q, i) for every multiple q = i * step between a and b: marks on a road that scrolls by */
  U.each = (a, b, step, f) => { for (let i = Math.ceil(a / step - 1e-9); i * step <= b; i++) f(i * step, i); };

  /* round marks for an axis that ends at 1, 2 or 5 times a power of ten: 0, 1, 2, 3, 4, 5 or 0, 5, 10, 15, 20 */
  U.marks = Y => { const lead = +Y.toExponential()[0], n = lead === 2 ? 4 : 5; return Array.from({ length: n + 1 }, (_, i) => +(Y * i / n).toPrecision(3)); };
  U.decimals = Y => { const s = U.marks(Y)[1]; return s >= 1 ? 0 : s >= .1 ? 1 : s >= .01 ? 2 : 3; };

  /* ---------- small helpers for drawing ---------- */
  /* a word that must stay inside the picture: x is moved until it fits between 6 and w - 6. Gives back [left, right] */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = Math.max(6, Math.min(w - 6 - n, a === 'left' ? x : a === 'right' ? x - n : x - n / 2)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  /* a thick line with round ends and corners */
  U.limb = (g, pts, w, c) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.restore(); };
  /* a closed shape through points */
  U.poly = (g, pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.stroke(); } };
  /* The dark room of an experiment: a wall with soft light from above, and a floor that begins at y. o: x (where the light falls), c (color of the light) */
  U.room = (g, w, h, y, o) => {
    o = o || {}; g.fillStyle = D.fade(g, 0, 0, 0, y, ['#0a0d19', '#151a2d']); g.fillRect(0, 0, w, y); const x = o.x == null ? w / 2 : o.x, R = Math.max(w * .55, 260), q = g.createRadialGradient(x, y * .35, 10, x, y * .35, R), c = (o.c || [150, 170, 235]).join(',');
    [[0, .2], [.45, .07], [1, 0]].forEach(([u, a]) => q.addColorStop(u, 'rgba(' + c + ',' + a + ')')); g.fillStyle = q; g.fillRect(0, 0, w, y); g.fillStyle = D.fade(g, 0, y, 0, h, ['#2b3149', '#0c0e18']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#7b84a6', 1.3);
  };

  /* ---------- air ---------- */
  /* Smoke lines that flow from left to right around a thing. o: x0, x1 (from, to), y (its middle, or the floor), ys (where each line starts, measured up from y), half(x) (how far the thing and its wake push the air aside there, in pixels),
     R (its size), from (where the wake begins), wild (0 to 1, how much the wake whirls), run (how far the smoke has moved, in pixels), a (brightness), soft (both ends fade away), keep (an object that remembers the lines) and key (what they depend on).
     The lines keep their distance from the body because the same air has to pass: y^2 = start^2 + half^2. The air feels the body a little before it gets there, so half is averaged over a stretch that grows with the distance. */
  const SPREAD = Array.from({ length: 23 }, (_, i) => { const k = (i - 11) / 11 * 1.7; return [k, Math.exp(-k * k * 1.4)]; }), ALL = SPREAD.reduce((s, q) => s + q[1], 0);
  U.smoke = (g, o) => {
    const N = Math.max(40, Math.round((o.x1 - o.x0) / 8)), R = o.R, a = o.a == null ? 1 : o.a, k0 = o.keep || {}, X = i => o.x0 + (o.x1 - o.x0) * i / N;
    if (!k0.lines || k0.key !== o.key || o.key == null) { k0.key = o.key; k0.lines = o.ys.map(y0 => { const u = Math.abs(y0), q = R * .26 + u * .42, p = []; for (let i = 0; i <= N; i++) { let b = 0; SPREAD.forEach(([k, w]) => { b += w * o.half(X(i) + k * q); }); b /= ALL; p.push(Math.sqrt(u * u + b * b)); } return p; }); }
    g.save(); g.lineJoin = g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
    o.ys.forEach((y0, n) => {
      const up = y0 < 0 ? -1 : 1, near = Math.exp(-((y0 / (R * 1.1)) ** 2)), p = k0.lines[n].map((y, i) => { const d = (X(i) - o.from) / R; if (d > 0 && o.wild) { const w = f => Math.sin(f * (d - o.run / R) + n * (2.3 + f)); y += o.wild * R * .2 * near * Math.min(1, d / 2.5) * (w(1.35) + .65 * w(2.6) + .45 * w(4.7)); } return [X(i), o.y - up * y]; });
      const line = () => { g.beginPath(); p.forEach((c, i) => i ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1])); g.stroke(); }, ink = (c, k) => { const q = 'rgba(' + c + ','; return o.soft ? D.fade(g, o.x0, 0, o.x1, 0, [q + '0)', [.3, q + k + ')'], [.62, q + k + ')'], [1, q + '0)']].map((z, i) => i ? z : [0, z])) : q + k + ')'; };
      [[6, .07], [3, .12], [1.4, .4]].forEach(([w, k]) => { g.lineWidth = w; g.strokeStyle = ink('150,205,255', k * a); line(); }); g.setLineDash([22, 30]); g.lineDashOffset = -o.run - n * 17; g.lineWidth = 2; g.strokeStyle = ink('225,243,255', .75 * a); line(); g.setLineDash([]);
    }); g.restore();
  };
  /* A person on a racing bike. (x, y) is on the ground between the wheels, S pixels for one meter. o: bent, face 1 | -1, turn (angle of the pedals), c (shirt) */
  U.rider = (g, x, y, S, o) => {
    const k = o.face || 1, P = (a, b) => [x + k * a * S, y - b * S], c = o.c || '#ff8a4c', hip = [-.2, .99], sh = o.bent ? [.24, 1.24] : [.02, 1.5], head = o.bent ? [.44, 1.35] : [.09, 1.72], hand = o.bent ? [.47, .8] : [.38, 1.03], elbow = o.bent ? [.33, .92] : [.17, 1.2], bb = [-.04, .29];
    const leg = (f, col) => { const px = bb[0] + .17 * Math.cos(f), py = bb[1] + .17 * Math.sin(f), dx = px - hip[0], dy = py + .06 - hip[1], n = Math.min(.845, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), q = Math.acos(Math.min(1, n / .86)), kn = [hip[0] + .43 * Math.cos(a + q), hip[1] + .43 * Math.sin(a + q)]; U.limb(g, [P(...hip), P(...kn), P(px - .02, py + .07)], S * .1, col); U.limb(g, [P(px - .06, py + .04), P(px + .11, py + .02)], S * .065, '#20222e'); };
    const f = o.turn || 0; leg(f + Math.PI, '#8b90aa'); [[-.5, .34], [.5, .34]].forEach(q => { const [a, b] = P(...q); D.ring(g, a, b, .325 * S, '#c9cede', Math.max(1.6, .035 * S)); for (let i = 0; i < 8; i++) { const w = f * 2.4 + i * TAU / 8; D.line(g, a, b, a + k * Math.cos(w) * .31 * S, b - Math.sin(w) * .31 * S, 'rgba(200,206,226,.35)', 1); } D.dot(g, a, b, .035 * S, '#c9cede'); });
    [[[-.5, .34], bb], [[-.5, .34], [-.17, .84]], [bb, [-.2, .95]], [bb, [.35, .86]], [[-.17, .84], [.35, .9]], [[.33, .97], [.5, .34]]].forEach(([a, b]) => U.limb(g, [P(...a), P(...b)], Math.max(2, .038 * S), '#4d8df0')); U.limb(g, [P(-.3, .97), P(-.1, .97)], .05 * S, '#20222e'); U.limb(g, o.bent ? [P(.34, .96), P(.46, .94), P(.5, .86), P(.44, .78)] : [P(.33, .98), P(.4, 1.02)], .035 * S, '#dfe2ee'); D.ring(g, ...P(...bb), .085 * S, '#dfe2ee', Math.max(1, .02 * S));
    leg(f, '#c3c8dc'); U.limb(g, [P(hip[0], hip[1] + .02), P(sh[0] - .02, sh[1] - .03)], S * .2, c); U.limb(g, [P(...sh), P(...elbow), P(...hand)], S * .075, '#eceef6'); U.limb(g, [P(...sh), P((sh[0] * 1.2 + elbow[0]) / 2.2, (sh[1] * 1.2 + elbow[1]) / 2.2)], S * .1, D.shade(c, .15)); D.dot(g, ...P(...head), .1 * S, '#eceef6');
    g.save(); g.translate(...P(head[0] - .01, head[1] + .03)); g.scale(k, 1); g.rotate(o.bent ? .15 : -.1); g.beginPath(); g.ellipse(0, 0, .15 * S, .1 * S, 0, Math.PI, TAU); g.closePath(); g.fillStyle = '#f3f5fb'; g.fill(); g.restore();
  };

  L.unit({
    id: 'chapter-5', c: 5, title: 'Friction, Drag and Elasticity',
    lead: 'What keeps a parked car on a hill, why does every car have a top speed, and how can a rope save a climber? In six stops you tilt a board, slam on the brakes, stand in a wind tunnel, fall through clouds and stretch steel. At the end you choose the rope that catches a falling climber softly.',
    groups: [
      { title: 'Things that hold you back', ids: ['slope', 'brake', 'drag', 'fall'] },
      { title: 'Things that hold you up', ids: ['stretch', 'beam', 'finale'] }
    ],
    formulas: [
      { title: 'Weight and net force', rows: [
        ['weight = *mg*', 'In newtons, with the mass *m* in kg and *g* = 9.80 m/s^{2}.'],
        ['*a* = net force / *m*', 'Newton\u2019s second law. The net force is what is left over when all forces are added with their directions.']] },
      { title: 'Friction', rows: [
        ['*f*_{s} \u2264 *\u03bc*_{s}*N*', 'Static friction, while nothing slides. It is as big as it has to be, up to this limit. *N* is the normal force.'],
        ['*f*_{k} = *\u03bc*_{k}*N*', 'Kinetic friction, while two surfaces slide. *\u03bc* has no unit.'],
        ['*N* = *mg*', 'Normal force on level ground, when nothing else pushes or pulls up or down.']] },
      { title: 'On a slope with the angle *\u03b8*', rows: [
        ['*mg* sin *\u03b8*', 'The part of the weight that pulls down along the slope.'],
        ['*N* = *mg* cos *\u03b8*', 'The normal force: the part of the weight that presses into the slope.'],
        ['tan *\u03b8* = *\u03bc*_{s}', 'The angle at which a thing starts to slide. For the angle: *\u03b8* = tan^{\u22121} *\u03bc*_{s}.'],
        ['*a* = *g* sin *\u03b8* \u2212 *\u03bc*_{k}*g* cos *\u03b8*', 'Acceleration while it slides down.'],
        ['*a* = (*\u03bc* \u2212 tan *\u03b8*)*g*', 'Deceleration of a car that brakes on its way down a gentle slope.']] },
      { title: 'Braking on a level road', rows: [
        ['*a* = *\u03bcg*', 'Deceleration at best. *\u03bc*_{s} for wheels that roll, *\u03bc*_{k} for locked wheels.'],
        ['*d* = ' + F('*v*^{2}', '2*a*') + ' = ' + F('*v*^{2}', '2*\u03bcg*'), 'Braking distance from the speed *v*, without the reaction time.'],
        ['*v* = \u221a(2*ad*)', 'Speed from the length *d* of the skid marks, with *a* = *\u03bc*_{k}*g*.']] },
      { title: 'Drag', rows: [
        ['*F*_{D} = \u00bd*C\u03c1Av*^{2}', 'Drag: *C* drag coefficient, *\u03c1* density of the air, *A* front area, *v* speed through the air.'],
        ['*v* = \u221a(2*F* / (*C\u03c1A*))', 'Top speed for a push *F*. There the drag is as big as the push.'],
        ['*v* = \u221a(2*mg* / (*C\u03c1A*))', 'Terminal speed of a fall. There the drag is as big as the weight.'],
        ['*a* = (*mg* \u2212 *F*_{D}) / *m*', 'Acceleration of a fall in air.']] },
      { title: 'Stretching and squeezing', rows: [
        ['*F* = *k*\u0394*L*', 'Hooke\u2019s law. *k* is the stiffness, in N/m. For a rope that stretches by *x*: *F* = *kx*.'],
        ['stress = ' + F('*F*', '*A*'), 'Load on each square meter, in N/m^{2}. For the area: *A* = *F*/stress.'],
        ['*A* = \u03c0*r*^{2}', 'Cross-section of a round wire. *r* is half of its thickness.'],
        ['strain = ' + F('\u0394*L*', '*L*'), 'Stretch of each meter, without a unit.'],
        ['*Y* = ' + F('stress', 'strain') + ' = ' + F('*FL*', '*A*\u0394*L*'), 'Young\u2019s modulus, in N/m^{2}. It belongs to the material.'],
        ['\u0394*L* = ' + F('*FL*', '*YA*'), 'Stretch of a rod, a wire or a rope.'],
        ['\u0394*x* = ' + F('*FL*_{0}', '*SA*'), 'Shear: how far one face shifts against the other. *S* is the shear modulus, *L*_{0} the distance between the faces.'],
        ['\u0394*V* = ' + F('*F*', '*A*') + ' \u00b7 ' + F('*V*_{0}', '*B*'), 'How much a volume *V*_{0} shrinks under a pressure *F*/*A*. *B* is the bulk modulus.'],
        ['stiffness \u221d *bh*^{3}', 'A board that is bent: *b* width, *h* height. \u221d means \u201cgrows in step with\u201d.']] },
      { title: 'A rope that catches a fall', rows: [
        ['*F* = ' + F('2*mg*(*h* + *x*)', '*x*'), 'Largest force, when the fall is *h* deep and the rope then stretches by *x*.'],
        ['*k* = ' + F('*F*', '*x*'), 'The stiffness that the rope needs for it.']] },
      { title: 'Coefficients of friction, static and kinetic', rows: [
        ['1.0 and 0.7', 'rubber on dry concrete'], ['0.7 and 0.5', 'rubber on wet concrete'], ['0.15 and 0.10', 'rubber on ice, about'], ['0.9 and 0.7', 'shoes on wood'], ['0.5 and 0.3', 'wood on wood, metal on wood'], ['0.14 and 0.1', 'waxed wood on wet snow']] },
      { title: 'Numbers', rows: [
        ['*g*', '9.80 m/s^{2}'], ['*\u03c1* of air', '1.21 kg/m^{3}'],
        ['*C*', 'flat plate 1.1, person lying flat 1.0, racing cyclist 0.88, person diving head first 0.70, ball 0.45, good car 0.25, drop 0.05'],
        ['*Y* in 10^{9} N/m^{2}', 'steel 210, copper 110, brass 90, aluminum and glass 70, bone 16 (pulled) and 9 (squeezed), wood along the grain 15, nylon 5, tendon 1'],
        ['*B* in 10^{9} N/m^{2}', 'steel 130, aluminum 75, glass 30, water 2.2'],
        ['1 cm^{2}, 1 mm^{2}', '10^{\u22124} m^{2}, 10^{\u22126} m^{2}'], ['1 m/s', '2.24 mi/h']] }
    ],

    /* What the student measured and reached, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, board = kept('slope', 'lab1'), say = (title, text) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), el('p', { html: L.mk(text) })));
      if (U.slopeBook) { U.slopeBook.open = !!(board.t || {}).x; L.notebookReport(host, U.slopeBook, board.pts, 'My tilted board'); }
      const hand = (kept('brake', 'lab1').runs || []).filter(r => r && r.r === 'dry' && r.k === 'roll').map(r => r.d); if (hand.length) say('My emergency stop', 'With my best brake force, the car stopped from 25 m/s on dry concrete after <b>' + L.fix(Math.min(...hand), 1) + ' m</b>. With locked wheels it takes 45.6 m.');
      if (U.dragBook) { U.dragBook.sq = true; L.notebookReport(host, U.dragBook, kept('drag', 'lab1').pts, 'My wind tunnel'); }
      if (U.wireBook) L.notebookReport(host, U.wireBook, kept('stretch', 'lab1').pts, 'My wires');
      const rope = kept('finale', 'lab1'); if (rope.m && (rope.k || rope.kmax)) say('My climbing rope', 'My dummy had a mass of ' + rope.m + ' kg.' + (rope.k ? ' A rope with *k* = <b>' + L.num(rope.k) + ' N/m</b> stops it within 2.00 m.' : '') + (rope.kmax ? ' The stiffest rope that I found within the limit of 8,000 N has *k* = <b>' + L.num(rope.kmax) + ' N/m</b>.' : ''));
    },

    /* The front page: a car crosses a bridge at night. Its tires grip the road, the air holds it back, and the steel cables above it stretch and glow. The deck bends a little under the car. */
    hero(host) {
      const LOOP = 17;
      L.scene(host, {
        at: 5.3, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A car crosses a bridge at night. Glowing lines of air flow around it. An arrow called drag points backward, an arrow called grip points forward. The steel cables above the car glow, because they carry it.',
        draw(g, w, h, time) {
          const sm = w < 480, t = time % LOOP, l = sm ? 74 : 128, yd = h * .67, x = -l + (w + 2 * l) * t / LOOP, tx = w * .5, ty = h * .11, run = time * (sm ? 150 : 230);
          g.fillStyle = D.fade(g, 0, 0, 0, h, ['#050816', '#121a3a', '#2b2350', '#0a1026']); g.fillRect(0, 0, w, h); D.stars(g, w, h * .5, sm ? 50 : 110, 'hero5'); D.glow(g, w * .82, h * .17, h * .2, [190, 205, 255], .3); D.planet(g, w * .82, h * .17, h * .052, 'moon');
          /* the city and the river */
          const yw = h * .8; for (let i = 0; i < (sm ? 26 : 46); i++) { const bw = w / (sm ? 20 : 34), bx = U.dust(i) * w - bw / 2, bh = h * (.05 + .15 * U.dust(i + 50) ** 1.6); g.fillStyle = i % 2 ? '#0d1330' : '#121a3d'; g.fillRect(bx, yw - bh, bw, bh); for (let j = 0; j < 9; j++) if (U.dust(i * 11 + j) > .45) { g.fillStyle = 'rgba(255,205,130,' + (.25 + .5 * U.dust(i + j * 7)) + ')'; g.fillRect(bx + 3 + (bw - 8) * U.dust(i * 3 + j), yw - bh + 4 + (bh - 8) * U.dust(i * 5 + j), 1.8, 2.2); } }
          g.fillStyle = D.fade(g, 0, yw, 0, h, ['#17214a', '#050816']); g.fillRect(0, yw, w, h - yw); for (let i = 0; i < (sm ? 26 : 60); i++) { const rx = U.dust(i + 400) * w, ry = yw + 4 + (h - yw - 8) * U.dust(i + 430), rl = 8 + 26 * U.dust(i + 460), f = L.calm() ? .5 : .5 + .5 * Math.sin(time * 1.3 + i * 2); D.line(g, rx, ry, rx + rl, ry, 'rgba(255,196,130,' + (.05 + .16 * f * (1 - (ry - yw) / (h - yw))) + ')', 1.4); }
          /* how far the deck gives way: most in the middle between the tower and the ends, drawn much bigger than it is */
          const away = Math.min(1, Math.abs(x - tx) / (w * .22)) * Math.max(0, Math.min(1, Math.min(x, w - x) / (w * .12))), dip = q => (sm ? 5 : 9) * away * Math.exp(-(((q - x) / (l * 1.15)) ** 2)), Y = q => yd + dip(q) - 6 * Math.sin(Math.PI * q / w);
          D.box(g, tx - w * .016, ty, w * .032, yw + h * .05 - ty, 3, D.fade(g, tx - w * .016, 0, tx + w * .016, 0, ['#8f9ac4', '#dfe6fa', '#4c5685'])); D.dot(g, tx, ty - 3, 2.6, '#ff6a6a'); D.glow(g, tx, ty - 3, 16, [255, 90, 90], .6);
          const n = sm ? 7 : 10; [-1, 1].forEach(k => { for (let i = 1; i <= n; i++) { const cx = tx + k * w * .47 * i / n, top = ty + h * .012 + h * .018 * (n - i), f = Math.exp(-(((cx - x) / (l * .95)) ** 2)) * (x > -l * .3 && x < w + l * .3 ? 1 : 0); if (f > .15) { g.save(); g.globalCompositeOperation = 'lighter'; D.line(g, tx, top, cx, Y(cx), 'rgba(255,170,90,' + .35 * f + ')', 6); g.restore(); } D.line(g, tx, top, cx, Y(cx), D.mixed('#7f8bb8', '#ffd9a0', f), 1.2 + 1.5 * f); } });
          const deck = q => { const p = []; for (let i = 0; i <= 60; i++) p.push([w * i / 60, Y(w * i / 60) + q]); return p; }; U.poly(g, deck(0).concat(deck(sm ? 7 : 11).reverse()), D.fade(g, 0, yd - 6, 0, yd + 18, ['#aab4d8', '#39426e'])); D.path(g, deck(0), '#eaf0ff', 1.8);
          /* air, car and the two forces along the road. The speed is steady, so they are equally long */
          const yc = Y(x), S = l / 4.3, half = q => { const u = -(q - x) / S; return u < -2.2 ? 0 : S * (u < -.9 ? .62 + .27 * (u + 2.2) : u < -.3 ? .97 + .75 * (u + .9) : u < .9 ? 1.42 : u < 2.1 ? 1.42 - .34 * (u - .9) : Math.max(0, 1.01 - .16 * (u - 2.1))); };
          g.save(); g.translate(2 * x, 0); g.scale(-1, 1); U.smoke(g, { x0: x - l * 1.55, x1: x + l * 1.9, y: yc - 1, ys: [.12, .42, .78, 1.15, 1.55, 2].map(q => q * S), half: q => half(2 * x - q), R: S * .8, from: x + 2.1 * S, wild: .4, run, a: .85, soft: true }); g.restore();
          D.car(g, x, yc, l, { c: '#e5485a', turn: time * 9, lamp: .9 }); const al = l * .52, ay = yc - l * .15, lw = sm ? 4 : 6, word = (s, q, y, c) => D.text(g, s, q, y, { a: 'center', s: sm ? 13.5 : 16, b: 700, c, halo: '#0b1026' });
          D.arrow(g, x - l * .53, ay, x - l * .53 - al, ay, U.HOLD, lw); word('drag', x - l * .53 - al * .5, ay - (sm ? 14 : 18), '#dcd4ff'); D.arrow(g, x + l * .53, ay, x + l * .53 + al, ay, D.c.force, lw); word('grip', x + l * .53 + al * .5, ay - (sm ? 14 : 18), '#ffc4a0');
          if (away > .05) { const u = x < tx ? -1 : 1; g.save(); g.globalAlpha = away; D.text(g, 'stretch', (x * .45 + tx * .55) + u * (sm ? 14 : 22), ty + (yc - ty) * .4, { a: u < 0 ? 'right' : 'left', s: sm ? 13.5 : 16, b: 700, c: '#ffd9a0', halo: '#0b1026' }); g.restore(); }
          /* on a wide screen the picture melts into the page */
          if (!sm) { g.save(); g.globalCompositeOperation = 'destination-out'; const c = ['#000', 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)']; g.fillStyle = D.fade(g, 0, 0, w * .12, 0, c); g.fillRect(0, 0, w * .12, h); g.fillStyle = D.fade(g, w, 0, w * .9, 0, c); g.fillRect(w * .9, 0, w * .1, h); g.fillStyle = D.fade(g, 0, h, 0, h * .9, c); g.fillRect(0, h * .9, w, h * .1); g.fillStyle = D.fade(g, 0, 0, 0, h * .08, c); g.fillRect(0, 0, w, h * .08); g.restore(); }
        }
      });
    },
    /* a picture without words, for the list of lessons: smoke lines around a car */
    cover(g, w, h) {
      const y = h * .84, l = w * .56, S = l / 4.3, x = w * .5; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#081024', '#12204a', '#0a1228']); g.fillRect(0, 0, w, h); D.glow(g, x, y - S, w * .45, [90, 140, 255], .3); g.fillStyle = D.fade(g, 0, y, 0, h, ['#3a4468', '#0d1122']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#9aa4c6', Math.max(1.4, h * .008));
      const half = q => { const u = (q - x) / S; return u < -2.2 ? 0 : S * (u < -.9 ? .62 + .27 * (u + 2.2) : u < -.3 ? .97 + .75 * (u + .9) : u < .9 ? 1.42 : u < 2.1 ? 1.42 - .34 * (u - .9) : Math.max(0, 1.01 - .16 * (u - 2.1))); }, n = 7; [0, 1].forEach(() => U.smoke(g, { x0: -6, x1: w + 6, y, ys: Array.from({ length: n }, (_, i) => (i + .3) * y / n * .98), half, R: S * .8, from: x + 2.1 * S, wild: .3, run: 40, a: 1 })); D.car(g, x, y, l, { face: -1, c: '#e5485a', turn: .3 }); D.arrow(g, x + l * .53, y - l * .15, x + l * .53 + w * .15, y - l * .15, U.HOLD, Math.max(3.4, h * .028));
    }
  });
})();
