/* Unit 2: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac;

  /* what the stops of this unit share */
  const U = L.u2 = { G: 9.80 };
  /* a number with its sign, for positions and velocities: +2.0, \u22122.0, 0 */
  U.sign = (x, dec) => { const s = L.fix(x, dec == null ? 1 : dec); return +x.toFixed(dec == null ? 1 : dec) > 0 ? '+' + s : s; };
  /* A sketch of a graph without numbers, for an answer to choose. lines: lists of points from 0 to 1; yl: the name of the upright axis */
  U.sketch = (lines, yl, label, o) => L.pic(() => 132, (g, w, h) => {
    o = o || {}; const x = 18, y = 28, W = w - 36, H = h - 50, zero = y + H * (1 - (o.zero || 0)); D.line(g, x, y - 4, x, y + H, '#6d7089', 1.4); D.line(g, x, zero, x + W, zero, '#6d7089', 1.4); if (o.zero) D.text(g, '0', x - 5, zero, { s: 13, a: 'right' });
    D.text(g, yl, x - 4, 13, { s: 13 }); D.text(g, 'time', x + W, h - 10, { s: 13, a: 'right' }); lines.forEach((l, i) => D.path(g, l.map(([a, b]) => [x + W * a, y + H * (1 - b)]), i ? D.c.gold : D.c.beam, 3));
  }, label);
  /* A graph with numbers, for a problem. o: what D.graph takes, and pts: the line to draw, in the units of the axes; area: true shades the space under it */
  U.plot = (o, label) => L.pic(() => 236, (g, w, h) => {
    const a = D.graph(g, w, h, { vgrid: true, ...o }), p = o.pts.map(q => [a.X(q[0]), a.Y(q[1])]); if (o.area) { g.beginPath(); g.moveTo(p[0][0], a.Y(0)); p.forEach(q => g.lineTo(...q)); g.lineTo(p[p.length - 1][0], a.Y(0)); g.closePath(); g.fillStyle = 'rgba(125,240,178,.2)'; g.fill(); }
    if (o.yr[0] < 0) D.line(g, a.X(o.xr[0]), a.Y(0), a.X(o.xr[1]), a.Y(0), D.c.dim, 1.2); D.path(g, p, D.c.beam, 3); (o.marks || []).forEach(q => { D.dot(g, a.X(q[0]), a.Y(q[1]), 4.5, D.c.gold); });
  }, label);

  L.unit({
    id: 'unit-2', n: 2, title: 'Motion Along a Line',
    lead: 'Where is it, how fast does it move, and how quickly does that change? In six short stops you walk, drive, brake and drop things, until you can read a graph like a story. At the end you work out whether a car stops in time, with your own reaction time.',
    groups: [
      { title: 'Describing motion', ids: ['distance', 'velocity', 'acceleration'] },
      { title: 'Working it out', ids: ['stopping', 'falling', 'graphs', 'finale'] }
    ],
    formulas: [
      { title: 'Position', rows: [
        ['\u0394*x* = *x*_{f} \u2212 *x*_{0}', 'Displacement: where it ended minus where it began. The sign gives the direction.']] },
      { title: 'Velocity and speed', rows: [
        ['*v\u0304* = ' + F('\u0394*x*', '\u0394*t*'), 'Average velocity: displacement divided by time.'],
        ['speed = ' + F('distance', 'time'), 'Average speed: the whole distance divided by the time. Never negative.']] },
      { title: 'Acceleration', rows: [
        ['*a* = ' + F('\u0394*v*', '\u0394*t*') + ' = ' + F('*v*_{f} \u2212 *v*_{0}', '\u0394*t*'), 'How much the velocity changes in each second.']] },
      { title: 'Steady acceleration', rows: [
        ['*v* = *v*_{0} + *at*', 'Velocity after a time *t*.'],
        ['*x* = *x*_{0} + *v*_{0}*t* + \u00bd*at*^{2}', 'Position after a time *t*. The displacement \u0394*x* is *x* \u2212 *x*_{0}.'],
        ['*v*^{2} = *v*_{0}^{2} + 2*a*(*x* \u2212 *x*_{0})', 'Velocity after a distance, when nobody asks for the time.'],
        ['*x* = *x*_{0} + \u00bd(*v*_{0} + *v*)*t*', 'Position from the average of the first and the last velocity.']] },
      { title: 'Braking and falling', rows: [
        ['\u0394*x* = ' + F('*v*_{0}^{2}', '2*a*'), 'Braking distance until it stops. Take *a* without its sign.'],
        ['\u0394*x* = *v*_{0}*t*_{r} + ' + F('*v*_{0}^{2}', '2*a*'), 'The whole way to a stop: first the time *t*_{r} before the brakes work, then braking.'],
        ['\u0394*y* = \u00bd*gt*^{2}', 'How far something falls from rest in a time *t*.'],
        ['*v* = *v*_{0} \u2212 *gt*', 'Velocity of something thrown straight up, with up as positive.']] },
      { title: 'Graphs', rows: [
        ['slope of position against time', 'velocity'],
        ['slope of velocity against time', 'acceleration'],
        ['area under velocity against time', 'displacement']] },
      { title: 'Constants', rows: [
        ['*g*', '9.80 m/s^{2} near the ground, pointing down. On the Moon 1.62 m/s^{2}.'],
        ['1 m/s', '3.6 km/h, or 2.24 mi/h']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {};
      if (U.brakeBook) U.brakeBook.sq = true; if (U.brakeBook) L.notebookReport(host, U.brakeBook, kept('stopping', 'lab1').pts, 'My braking distances');
      const t = U.reaction && U.reaction(W); if (t && t.n) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'My reaction time' }), el('p', { html: L.mk('I caught the falling stick ' + t.n + (t.n === 1 ? ' time' : ' times') + '. My average reaction time is <b>' + L.fix(t.mean, 2) + ' s</b>. In that time the stick falls ' + Math.round(100 * .5 * U.G * t.mean * t.mean) + ' cm.') })));
    },

    /* The front page: a car speeds up, cruises and brakes. It leaves a dot every second, and the graph draws itself at the same time. */
    hero(host) {
      const A = 6, T = [0, 5, 9, 13], V = 20, X = t => t <= 0 ? 0 : t < T[1] ? .5 * (V / 5) * t * t : t < T[2] ? 50 + V * (t - 5) : t < T[3] ? 130 + V * (t - 9) - .5 * 5 * (t - 9) ** 2 : 170, END = 16.5;
      L.scene(host, {
        at: A, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A car speeds up, drives at a steady speed and brakes. It leaves a dot on the road every second. Above it the graph of its position against time draws itself.',
        draw(g, w, h, time) {
          const t = Math.min(T[3] + 1.2, time % END), sm = w < 480, y = h * .8, x0 = w * (sm ? .1 : .09), x1 = w * (sm ? .9 : .91), R = x => x0 + (x1 - x0) * x / 170, l = sm ? 62 : 92, gx = w * (sm ? .13 : .12), gw = w * (sm ? .74 : .76), gy = h * .1, gh = h * .4;
          /* graph */
          D.line(g, gx, gy + gh, gx + gw, gy + gh, '#4a4e66', 1.4); D.line(g, gx, gy, gx, gy + gh, '#4a4e66', 1.4); D.text(g, 'position', gx - 2, gy - 12, { s: 13, c: '#c6c9da' }); D.text(g, 'time', gx + gw, gy + gh + 15, { s: 13, a: 'right', c: '#c6c9da' });
          const GX = q => gx + gw * q / 14.2, GY = q => gy + gh * (1 - X(q) / 178), p = []; for (let q = 0; q <= t; q += .1) p.push([GX(q), GY(q)]); p.push([GX(t), GY(t)]); D.path(g, p, D.c.beam, 3); D.glow(g, GX(t), GY(t), 16, [111, 227, 255], .8); D.dot(g, GX(t), GY(t), 4.5, '#e6fbff');
          for (let i = 0; i <= Math.min(13, t); i++) { D.dot(g, GX(i), GY(i), 3, D.c.gold); }
          /* road */
          D.ground(g, 0, w, y, { depth: h * .16 }); for (let i = 0; i <= Math.min(13, t); i++) D.dot(g, R(X(i)), y + 13, sm ? 3.4 : 4.4, D.c.gold);
          const v = t < 5 ? 4 * t : t < 9 ? V : t < T[3] ? V - 5 * (t - 9) : 0; D.car(g, R(X(t)), y, l, { turn: X(t) * .9, brake: t > 9 && t < T[3] + 1 ? 1 : 0, lamp: .8 }); if (v > .5) D.vec(g, R(X(t)) - 4, y - l * .42, v * (sm ? 2.2 : 3.6), 0, D.c.beam, { name: sm ? '' : 'velocity', w: 3 });
        }
      });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) { const y = h * .74, dots = [.06, .1, .18, .31, .48, .65, .79, .88, .93]; D.ground(g, 0, w, y, { depth: h * .2 }); dots.forEach(u => D.dot(g, u * w, y + h * .1, h * .022, D.c.gold)); D.car(g, w * .65, y, w * .36, { lamp: .9 }); D.vec(g, w * .6, y - w * .16, w * .28, 0, D.c.beam, { w: 3 }); }
  });
})();
