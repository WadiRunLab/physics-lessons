/* Unit 10: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page.
   The electric field is here too: how strong it is at a place, field lines, small arrows, charges and balloons. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* what the stops of this unit share. K in N m^2/C^2, E0 = charge of one electron or proton in C, AIR = the field in N/C at which air lets a spark through */
  const U = L.u10 = { K: L.k.ke, E0: L.k.e, AIR: 3.0e6 };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /* a number with its sign: +2.0, \u22122.0, 0 */
  U.sign = (x, dec) => { const s = L.fix(x, dec == null ? 1 : dec); return +x.toFixed(dec == null ? 1 : dec) > 0 ? '+' + s : s; };

  /* ---------- the field of point charges ----------
     list: [{ x, y, q }]. With meters and coulombs the answer is in N/C. The direction does not depend on the units, so drawings can use pixels. y grows downward, as in every picture. */
  U.field = (list, x, y) => { let a = 0, b = 0; for (let i = 0; i < list.length; i++) { const c = list[i], u = x - c.x, v = y - c.y, r2 = Math.max(1e-9, u * u + v * v), f = U.K * c.q / (r2 * Math.sqrt(r2)); a += f * u; b += f * v; } return [a, b]; };
  /* One field line from (x, y), with the field (dir = 1) or against it (-1), in small steps. o: box [x0, y0, x1, y1] of the picture, step, r (where it meets a charge), far (how far it may leave the picture), E(x, y) for a field that does not come from the list.
     Gives { p: the points, hit: the charge at its end or null }. */
  U.trace = (list, x, y, dir, o) => {
    const p = [[x, y]], st = o.step || 3, b = o.box, far = o.far == null ? 900 : o.far, E = o.E || ((a, c) => U.field(list, a, c)); let hit = null, ax = 0, ay = 0;
    for (let k = 0; k < (o.max || 900); k++) {
      let e = E(x, y), n = Math.hypot(e[0], e[1]); if (!(n > 0)) break; const out = Math.max(0, b[0] - x, x - b[2], b[1] - y, y - b[3]), d = dir * st * (1 + out * .05); /* longer steps where nobody looks */
      e = E(x + d / 2 * e[0] / n, y + d / 2 * e[1] / n); n = Math.hypot(e[0], e[1]); if (!(n > 0) || (ax * e[0] + ay * e[1]) / n < -.5) break; ax = e[0] / n; ay = e[1] / n; x += d * ax; y += d * ay; p.push([x, y]);
      hit = list.find(c => c.q * dir < 0 && Math.hypot(x - c.x, y - c.y) < (o.r || 8)) || null; if (hit || out > far) break;
    } return { p, hit };
  };
  /* The usual drawing: n lines for one unit of charge, evenly spread around each charge. Lines leave the plus charges. A minus charge also gets those that come in from far away (not with o.plus).
     Gives [{ p: points from plus to minus, hit, from }]. */
  U.web = (list, n, o) => list.flatMap(c => { const k = Math.round(Math.abs(n * c.q)), dir = Math.sign(c.q), r = (o.r || 8) * 1.02; if (dir < 0 && o.plus) return []; return Array.from({ length: k }, (_, i) => { const a = (o.turn || 0) + TAU * (i + .5) / k, t = U.trace(list, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, dir, o); t.from = c; if (dir < 0) { t.p.reverse(); if (t.hit) return null; } return t; }).filter(Boolean); });
  /* A field line as a thread of light. o: c 'r,g,b', a (how bright), w, tips: where the arrowheads sit (0 to 1) */
  const VIO = '186,172,255';
  U.line = (g, p, o) => {
    if (p.length < 2) return; o = o || {}; const c = o.c || VIO, a = o.a == null ? 1 : o.a, w = o.w || 1.5; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
    [[6, .06], [2.8, .14], [1, .82]].forEach(([k, b]) => { g.strokeStyle = 'rgba(' + c + ',' + b * a + ')'; g.lineWidth = w * k; g.stroke(); }); g.restore(); (o.tips || []).forEach(u => U.tip(g, p, u, 'rgba(' + c + ',' + Math.min(1, a * 1.15) + ')', o.s));
  };
  /* an arrowhead on a line, u = 0..1 of the way */
  U.tip = (g, p, u, c, s) => { const i = lim(Math.round(u * (p.length - 1)), 1, p.length - 2), q = p[i], r = p[i + 1] || q, b = p[i - 1] || q, a = Math.atan2(r[1] - b[1], r[0] - b[0]); s = s || 8; g.save(); g.translate(q[0], q[1]); g.rotate(a); g.beginPath(); g.moveTo(s * .6, 0); g.lineTo(-s * .5, -s * .48); g.lineTo(-s * .24, 0); g.lineTo(-s * .5, s * .48); g.closePath(); g.fillStyle = c; g.fill(); g.restore(); };
  /* Small arrows all over the picture. They have one length, and their brightness tells the strength: lo and hi are the fields (in the units of E) that look dark and bright.
     o: E(x, y), gap, l, lo, hi, a, skip(x, y) */
  U.arrows = (g, w, h, o) => {
    const gap = o.gap || 36, nx = Math.max(2, Math.floor(w / gap)), ny = Math.max(2, Math.floor(h / gap)), l = o.l || 13; g.lineCap = 'round';
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i + .5) * w / nx, y = (j + .5) * h / ny; if (o.skip && o.skip(x, y)) continue; const e = o.E(x, y), n = Math.hypot(e[0], e[1]); if (!(n > 0)) continue; const u = lim(Math.log(n / o.lo) / Math.log(o.hi / o.lo), 0, 1), a = (o.a || 1) * (.13 + .8 * u), cx = e[0] / n, cy = e[1] / n; if (n < o.lo * .02) continue;
      const c = 'rgba(' + VIO + ',' + a + ')', x1 = x + cx * l / 2, y1 = y + cy * l / 2; g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - cx * l / 2, y - cy * l / 2); g.lineTo(x1 - cx * 3, y1 - cy * 3); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(x1 + cx, y1 + cy); g.lineTo(x1 - cx * 4.6 - cy * 2.6, y1 - cy * 4.6 + cx * 2.6); g.lineTo(x1 - cx * 4.6 + cy * 2.6, y1 - cy * 4.6 - cx * 2.6); g.closePath(); g.fill(); } g.lineCap = 'butt';
  };

  /* where the arrowheads of a line belong: in the middle of each piece that is inside the picture. As parts of the whole, for o.tips */
  U.mids = (p, inside, min) => { const out = []; let a = -1; p.concat([null]).forEach((q, i) => { const on = q && inside(q[0], q[1]); if (on && a < 0) a = i; if (!on && a >= 0) { if (i - a > (min || 12)) out.push((a + i - 1) / 2 / (p.length - 1)); a = -1; } }); return out; };
  /* Labels that keep clear of each other. put(text, [places], color, size, must) takes the first place that is free; with must it takes the last one in any case. busy = the boxes [x0, y0, x1, y1] that are taken */
  U.labels = (g, w, h) => {
    const busy = [], hits = a => busy.some(q => a[0] < q[2] && a[2] > q[0] && a[1] < q[3] && a[3] > q[1]);
    return { busy, hits, put(t, spots, c, s, must) { g.font = '700 ' + s + 'px ' + D.FONT; const m = g.measureText(t).width / 2 + 6, n = s * .62; for (let i = 0; i < spots.length; i++) { const x = lim(spots[i][0], m + 2, w - m - 2), y = lim(spots[i][1], n + 3, h - n - 3), r = [x - m, y - n, x + m, y + n]; if (hits(r) && !(must && i === spots.length - 1)) continue; busy.push(r); D.text(g, t, x, y, { a: 'center', s, b: 700, c, halo: '#000' }); return true; } return false; } };
  };
  /* the sensor that measures a field: an empty ring with a scale */
  U.probe = (g, x, y) => { D.dot(g, x, y, 13.5, 'rgba(12,14,24,.94)'); D.ring(g, x, y, 13.5, '#d8def5', 2); for (let i = 0; i < 12; i++) { const c = Math.cos(i * TAU / 12), s = Math.sin(i * TAU / 12); D.line(g, x + c * 13.5, y + s * 13.5, x + c * 17, y + s * 17, 'rgba(216,222,245,.7)', 1.2); } };

  /* ---------- charges, and things that carry them ---------- */
  /* One small charge with its sign. a = how clearly it shows, glow = a charge without a partner */
  U.sig = (g, x, y, r, q, a, glow) => { a = a == null ? 1 : a; if (a < .02) return; if (glow) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r * 3, q > 0 ? [255, 84, 70] : [80, 150, 255], .5 * a * glow); g.globalCompositeOperation = 'source-over'; } g.save(); g.globalAlpha = a; D.dot(g, x, y, r, q > 0 ? '#e5493d' : '#3a7cf0'); const k = r * .54, t = Math.max(1.1, r * .28); D.line(g, x - k, y, x + k, y, '#fff', t); if (q > 0) D.line(g, x, y - k, x, y + k, '#fff', t); g.restore(); };
  /* A round balloon with its knot at the top. (x, y) is its middle, r half its width, turn leans it. c = [r, g, b] */
  U.balloon = (g, x, y, r, o) => {
    o = o || {}; const c = o.c || [64, 200, 160], h = r * 1.17, q = (k, a) => 'rgba(' + c.map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join(',') + ',' + a + ')'; g.save(); g.translate(x, y); g.rotate(o.turn || 0);
    g.beginPath(); g.moveTo(0, -h * 1.04); g.bezierCurveTo(r * .5, -h * 1.02, r, -h * .56, r, h * .04); g.bezierCurveTo(r, h * .62, r * .56, h, 0, h); g.bezierCurveTo(-r * .56, h, -r, h * .62, -r, h * .04); g.bezierCurveTo(-r, -h * .56, -r * .5, -h * 1.02, 0, -h * 1.04); g.closePath();
    g.fillStyle = 'rgba(4,6,12,.55)'; g.fill(); const f = g.createRadialGradient(-r * .34, -h * .36, r * .06, 0, 0, h * 1.08); f.addColorStop(0, q(.55, .72)); f.addColorStop(.3, q(.12, .52)); f.addColorStop(.78, q(-.22, .55)); f.addColorStop(1, q(.15, .95)); g.fillStyle = f; g.fill(); g.strokeStyle = q(.4, .85); g.lineWidth = 1.2; g.stroke();
    g.save(); g.clip(); g.globalCompositeOperation = 'lighter'; const e = g.createRadialGradient(-r * .22, -h * .26, r * .84, -r * .16, -h * .2, r * 1.42); e.addColorStop(0, q(.2, 0)); e.addColorStop(.62, q(.3, .16)); e.addColorStop(1, q(.45, .62)); g.fillStyle = e; g.fillRect(-r * 1.1, -h * 1.2, r * 2.2, h * 2.4); g.restore();
    g.beginPath(); g.ellipse(-r * .42, -h * .46, r * .2, h * .13, -.7, 0, TAU); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.beginPath(); g.moveTo(-r * .12, -h * 1.17); g.lineTo(r * .12, -h * 1.17); g.lineTo(r * .035, -h * 1.03); g.lineTo(-r * .035, -h * 1.03); g.closePath(); g.fillStyle = q(.1, .95); g.fill(); g.restore();
  };
  /* places for n small charges inside a balloon of half width 1 and half height 1.17, evenly spread */
  U.spread = (n, k) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + .6, r = Math.sqrt((i + .5) / n) * (k || .8); return [Math.cos(a) * r, Math.sin(a) * r * 1.12]; });
  const PAIR = [[-.38, .62], [.42, .5], [0, -.02], [-.5, -.2], [.46, -.42], [-.06, -.68]];
  /* A balloon that hangs on a thread from a hook on the rail at the top. The signs that everything has are dim, and extra charges are bright.
     o: c color, list of places [x, y] for the extra charges, q their sign, a how clearly they show, rs radius of a sign, top = the height of the rail */
  U.hang = (g, hook, x, y, R, o) => {
    const top = o.top || 9, t = Math.atan2(hook - x, y - top), k = R * 1.17, rs = o.rs; D.ring(g, hook, top + 2, 3.4, '#dfe2ee', 1.6); D.line(g, hook, top + 5, x + Math.sin(t) * k * 1.1, y - Math.cos(t) * k * 1.1, 'rgba(225,229,245,.75)', 1.2); U.balloon(g, x, y, R, { c: o.c, turn: t });
    PAIR.forEach(p => { U.sig(g, x + p[0] * R - rs, y + p[1] * R, rs * .94, 1, .36); U.sig(g, x + p[0] * R + rs, y + p[1] * R, rs * .94, -1, .36); }); (o.list || []).forEach(p => U.sig(g, x + p[0] * R, y + p[1] * R, rs * 1.12, o.q || -1, o.a == null ? 1 : o.a, .22));
  };
  U.rail = (g, w) => D.box(g, -4, 4, w + 8, 5, 2, D.fade(g, 0, 4, 0, 9, ['#c4c9da', '#5a5f77']));
  /* the electric force on something: an arrow that begins below it. n = its length, with the direction as its sign */
  U.pull = (g, x, y, n, name, w, o) => { o = o || {}; const sm = w < 600, d = Math.sign(n), k = Math.min(Math.abs(n), d > 0 ? w - x - 8 : x - 8); if (k < 10) return; const c = o.c || D.c.force; D.dot(g, x, y, sm ? 2.6 : 3.2, c); D.arrow(g, x, y, x + d * k, y, c, sm ? 3 : 3.8); const m = (o.half || 26); D.text(g, name, lim(x + d * k / 2, m, w - m), y + (o.up ? -14 : 15), { a: 'center', s: sm ? 13 : 14, c, b: 700, halo: '#000' }); };
  /* A pointing hand from the left. (x, y) is the tip of the finger, k its size */
  U.hand = (g, x, y, k) => {
    g.save(); g.translate(x, y); g.scale(k, k); const skin = D.fade(g, 0, -20, 0, 42, ['#f0c3a0', '#d29a74', '#8f5c42']), dark = 'rgba(92,48,30,.55)';
    D.box(g, -420, -17, 282, 60, 9, D.fade(g, 0, -17, 0, 43, ['#5662a8', '#333c74', '#1c2146'])); D.box(g, -150, -20, 16, 65, 6, D.fade(g, 0, -20, 0, 45, ['#6f7cc4', '#424d8d', '#252b58']));
    g.beginPath(); g.moveTo(-136, -10); g.bezierCurveTo(-116, -12, -104, -21, -86, -20); g.bezierCurveTo(-74, -19, -66, -11, -56, -9.5); g.lineTo(-9, -8.5); g.bezierCurveTo(2.5, -8, 2.5, 8, -9, 8.5); g.lineTo(-50, 10); g.bezierCurveTo(-44, 13, -44, 21, -51, 22.5); g.bezierCurveTo(-46, 26, -49, 34, -57, 34); g.bezierCurveTo(-56, 41, -66, 44, -76, 42); g.bezierCurveTo(-96, 42, -116, 38, -136, 36); g.closePath(); g.fillStyle = skin; g.fill();
    g.strokeStyle = dark; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-50, 10); g.lineTo(-74, 10.5); g.moveTo(-51, 22.5); g.lineTo(-76, 22); g.moveTo(-57, 34); g.lineTo(-78, 33); g.moveTo(-30, -7.6); g.quadraticCurveTo(-28, -4, -30, -1); g.stroke();
    g.beginPath(); g.moveTo(-122, 14); g.bezierCurveTo(-108, 2, -92, 3, -76, 9); g.bezierCurveTo(-64, 13, -64, 23, -75, 23); g.bezierCurveTo(-90, 23, -104, 27, -122, 14); g.closePath(); g.fillStyle = D.fade(g, 0, 2, 0, 26, ['#f3c9a8', '#c98f6a']); g.fill(); g.strokeStyle = dark; g.stroke(); g.beginPath(); g.ellipse(-6.5, -4.6, 5.4, 2.5, .12, 0, TAU); g.fillStyle = 'rgba(255,232,218,.75)'; g.fill(); g.restore();
  };
  /* a rod seen from the side, with round ends */
  U.rod = (g, x1, y1, x2, y2, w, cs) => { const a = Math.atan2(y2 - y1, x2 - x1), n = Math.hypot(x2 - x1, y2 - y1); g.save(); g.translate(x1, y1); g.rotate(a); D.box(g, 0, -w / 2, n, w, w / 2, D.fade(g, 0, -w / 2, 0, w / 2, cs)); g.restore(); };

  L.unit({
    id: 'unit-10', n: 10, title: 'Electric Charge and Field',
    lead: 'Why does a rubbed balloon stick to a wall, and why are you safe in a car when lightning strikes? In six short stops you move electrons, measure the force between two charges and draw a field that nobody can see. At the end you steer a charged puck around walls, and you count electrons with a kitchen scale.',
    groups: [
      { title: 'Charge', ids: ['rub', 'move', 'coulomb'] },
      { title: 'Field', ids: ['field', 'lines', 'shield', 'finale'] }
    ],
    formulas: [
      { title: 'Charge', rows: [
        ['*q* = *Ne*', 'The charge of *N* extra or missing electrons. *N* is a whole number. Extra electrons make the charge negative.'],
        ['sum before = sum after', 'Charge is never made or lost. It only moves.'],
        ['*q* = \u00bd(*q*_{1} + *q*_{2})', 'The charge on each of two equal metal balls after they have touched. Count the signs.']] },
      { title: 'Coulomb\u2019s law', rows: [
        ['*F* = *k* ' + F('|*q*_{1}*q*_{2}|', '*r*^{2}'), 'The force between two charges at the distance *r*. It is the same on both. Like charges repel, unlike charges attract.'],
        ['*q* = *r* \u221a(*F* / *k*)', 'Two equal charges *q* that push each other with the force *F* at the distance *r*.']] },
      { title: 'Electric field', rows: [
        ['*E* = ' + F('*F*', '*q*'), 'The force on each coulomb at a place, in N/C. It points the way a plus charge is pushed.'],
        ['*F* = *qE*', 'The force on a charge in a field. A minus charge is pushed against the field.'],
        ['*E* = *k* ' + F('|*Q*|', '*r*^{2}'), 'The field of one charge *Q* at the distance *r*. Away from plus, toward minus.'],
        ['*E* = *E*_{1} + *E*_{2}', 'The fields of several charges add up like arrows. On one line, count to the right as plus and to the left as minus.'],
        [F('*Q*_{1}', '*r*_{1}^{2}') + ' = ' + F('*Q*_{2}', '*r*_{2}^{2}'), 'The place between two like charges where the field is zero. *r*_{1} and *r*_{2} are its distances from them.']] },
      { title: 'Metal', rows: [
        ['*E* = 0', 'The field inside a piece of metal, once its electrons have come to rest. All extra charge sits on the outside.'],
        ['*E* = *k* ' + F('|*Q*|', '*R*^{2}'), 'The field at the surface of a charged ball with the radius *R*.'],
        ['*Q*_{max} = ' + F('*E*_{max}*R*^{2}', '*k*'), 'The most charge a ball can hold in air, with *E*_{max} = 3.0 \u00d7 10^{6} N/C.']] },
      { title: 'From unit 3', rows: [
        ['*F* = *mg*', 'The weight of something with the mass *m* in kg.'],
        ['*a* = ' + F('*F*', '*m*'), 'The acceleration that a force *F* gives to the mass *m*.']] },
      { title: 'Constants', rows: [
        ['*k*', '8.99 \u00d7 10^{9} N\u00b7m^{2}/C^{2}'],
        ['*e*', '1.60 \u00d7 10^{\u221219} C, the size of the charge of one electron or proton'],
        ['*g*', '9.80 m/s^{2} on Earth'],
        ['m, \u00b5, n', 'milli is 10^{\u22123}, micro is 10^{\u22126}, nano is 10^{\u22129}'],
        ['air lets a spark through', 'at about 3.0 \u00d7 10^{6} N/C']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, own = (t, s) => { const d = el('div', { class: 'own keep' }, el('h3', { text: t }), el('p', { html: L.mk(s) })); host.append(d); return d; };
      const f = kept('coulomb', 'lab1'), pts = f.best && f.best.length ? f.best : f.pts; if (U.forceBook && pts && pts.length) { U.forceBook.inv = true; U.forceBook.page = { a: pts[0].a, b: pts[0].b }; L.notebookReport(host, U.forceBook, pts, 'My force between two charges'); }
      const won = kept('finale', 'lab1').won || {}, ways = ['one', 'two'].filter(k => won[k]), says = { one: 'around one wall', two: 'between two walls' }, side = w => ways.length > 1 && w > 540, one = w => side(w) ? (w - 26) / 2 : Math.min(w - 4, 420);
      if (U.tablePic && ways.length) L.figure(own('My path on the air table', 'I steered a charged puck ' + ways.map(k => says[k] + ' in ' + L.fix(won[k].t, 1) + ' s').join(' and ') + ', only with charges under the glass.'), { height: w => side(w) ? one(w) / 2.12 + 30 : ways.length * (one(w) / 2.12 + 36), label: 'The air table seen from above. ' + ways.map(k => 'The path ' + says[k] + ', with ' + won[k].q.length + ' charges.').join(' '), cap: 'Red is plus, blue is minus. The line has a dot every 0.2 s.', draw: (g, w) => D.onPaper(() => ways.forEach((k, i) => { const x = side(w) ? i * (one(w) + 24) + 1 : 1, y = side(w) ? 24 : i * (one(w) / 2.12 + 36) + 24; D.text(g, says[k] + ', ' + L.fix(won[k].t, 1) + ' s', x, y - 13, { s: 14, b: 700, c: D.c.ink }); U.tablePic(g, x, y, one(w), k, won[k].q); })) });
      const e = kept('finale', 'lab2').got || {}; if (e.n) own('The electrons that I counted', (e.f ? 'At a distance of ' + e.f[1] + ' cm, two rubbed balloons pushed each other with <b>' + L.num(e.f[0], 3) + ' mN</b>. I read this from a kitchen scale. ' : '') + (e.c ? 'Each balloon had a charge of <b>' + L.num(e.c, 3) + ' \u00b5C</b>. ' : '') + 'That is about <b>' + L.num(e.n, 3) + ' \u00d7 10^{12}</b> extra electrons on each.');
    },

    /* The front page: a plus and a minus charge drift in the dark. Light runs along the field lines, and small arrows everywhere turn with the field. */
    hero(host) {
      L.scene(host, {
        at: 9, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A plus charge and a minus charge float in the dark. Fine lines run from the plus charge to the minus charge, and light moves along them. Small arrows all around turn with the field.',
        draw(g, w, h, t) {
          const sm = w < 480, r = sm ? 14 : 21, a = .16 + .42 * Math.sin(t * .17), d = Math.min(w * .25, h * .46) * (1 + .1 * Math.sin(t * .23)), cx = w * .5 + w * .03 * Math.sin(t * .11), cy = h * .5, list = [{ x: cx - d * Math.cos(a), y: cy - d * .8 * Math.sin(a), q: 1 }, { x: cx + d * Math.cos(a), y: cy + d * .8 * Math.sin(a), q: -1 }], E = (x, y) => U.field(list, x, y), ref = U.K / (d * d);
          U.arrows(g, w, h, { E, gap: sm ? 30 : 37, l: sm ? 9 : 11, lo: ref * .06, hi: ref * 5, a: .5, skip: (x, y) => list.some(c => Math.hypot(x - c.x, y - c.y) < r * 1.9) });
          U.web(list, sm ? 14 : 18, { plus: true, box: [0, 0, w, h], r, step: sm ? 3.5 : 4.5, far: w * 1.4, turn: a }).forEach((q, i) => {
            U.line(g, q.p, { a: .62, w: sm ? 1.2 : 1.5 }); const gap = sm ? 58 : 64; for (let s = (t * 11 + i * 23.7) % gap; s < q.p.length; s += gap) { const k = Math.floor(s), c = q.p[k]; if (c[0] < -9 || c[0] > w + 9 || c[1] < -9 || c[1] > h + 9) continue; g.globalCompositeOperation = 'lighter'; D.glow(g, c[0], c[1], sm ? 9 : 13, [205, 195, 255], .75); g.globalCompositeOperation = 'source-over'; D.dot(g, c[0], c[1], sm ? 1.4 : 1.9, '#fff'); }
          });
          list.forEach(c => { g.globalCompositeOperation = 'lighter'; D.glow(g, c.x, c.y, r * 5, c.q > 0 ? [255, 90, 78] : [70, 140, 255], .42); g.globalCompositeOperation = 'source-over'; D.charge(g, c.x, c.y, r, c.q); });
          /* the picture fades out at its edges */
          g.globalCompositeOperation = 'destination-out'; const m = sm ? 26 : 60; [[0, 0, 0, m, w, m], [0, h, 0, h - m, w, m], ...(sm ? [] : [[0, 0, m, 0, m, h], [w, 0, w - m, 0, m, h]])].forEach(([x1, y1, x2, y2, a, b]) => { g.fillStyle = D.fade(g, x1, y1, x2, y2, ['rgba(0,0,0,1)', 'rgba(0,0,0,0)']); g.fillRect(Math.min(x1, x2), Math.min(y1, y2), a, b); }); g.globalCompositeOperation = 'source-over';
        }
      });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) {
      const r = h * .105, list = [{ x: w * .28, y: h * .5, q: 1 }, { x: w * .72, y: h * .5, q: -1 }]; U.web(list, 14, { box: [0, 0, w, h], r, step: Math.max(1.5, h * .012), far: w * 1.5 }).forEach(q => U.line(g, q.p, { a: .85, w: Math.max(1, h * .008) })); list.forEach(c => D.charge(g, c.x, c.y, r, c.q));
    }
  });
})();
