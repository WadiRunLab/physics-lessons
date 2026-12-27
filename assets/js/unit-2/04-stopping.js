/* Stop 4. Braking: the distance grows with the square of the speed, and which equation to take. OpenStax 2.5 and 2.6 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u2, F = L.frac, END = 128, PRE = 24, GRIP = { wet: 5, dry: 7 }; /* braking on wet and dry concrete in m/s^2; the road is drawn from -24 m to 128 m */

  /* the notebook: distance against speed, or against speed squared */
  U.brakeBook = {
    sq: false, get fit() { return this.sq ? 'zero' : null; }, cols: [['Speed (m/s)', r => String(r.v)], ['Speed squared', r => String(r.v * r.v)], ['Braking distance (m)', r => L.fix(r.d, 1)]], x: r => U.brakeBook.sq ? r.v * r.v : r.v, y: r => r.d, max: 9, same: (a, b) => a.v === b.v, title: 'Braking on the wet road',
    axes: () => U.brakeBook.sq ? { xr: [0, 900], yr: [0, 100], xt: [0, 300, 600, 900], yt: [0, 25, 50, 75, 100], xl: 'speed squared (m' + L.up(2) + '/s' + L.up(2) + ')', yl: 'braking distance (m)' } : { xr: [0, 30], yr: [0, 100], xt: [0, 10, 20, 30], yt: [0, 25, 50, 75, 100], xl: 'speed (m/s)', yl: 'braking distance (m)' },
    about: (f, q) => U.brakeBook.sq && f && q.length > 1 ? 'The points lie on a straight line through zero. Its slope is ' + L.fix(f.m, 3) + ', which is 1 divided by twice the acceleration. So the car brakes with ' + L.fix(1 / (2 * f.m), 1) + ' m/s^{2}.' : ''
  };

  const cone = (g, x, y, s, down) => { g.save(); g.translate(x, y); if (down) { g.translate(0, -s * .2); g.rotate(1.45); } D.box(g, -s * .36, -s * .1, s * .72, s * .1, 1, '#c4481c'); g.beginPath(); g.moveTo(-s * .24, -s * .1); g.lineTo(-s * .055, -s); g.lineTo(s * .055, -s); g.lineTo(s * .24, -s * .1); g.closePath(); g.fillStyle = '#ff7a33'; g.fill(); g.beginPath(); g.moveTo(-s * .175, -s * .4); g.lineTo(-s * .125, -s * .64); g.lineTo(s * .125, -s * .64); g.lineTo(s * .175, -s * .4); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); };

  L.sims.brake = lab => {
    const B = U.brakeBook, book = L.notebook(lab, B); let run = false, over = false, t = 0, scale = null; const v0 = () => lab.v.v, a = () => GRIP[lab.v.road], stop = () => v0() ** 2 / (2 * a()), T0 = () => PRE / v0();
    const X = () => t < T0() ? -PRE + v0() * t : (q => { q = Math.min(q, v0() / a()); return v0() * q - .5 * a() * q * q; })(t - T0()), V = () => t < T0() ? v0() : Math.max(0, v0() - a() * (t - T0()));
    const reset = () => { run = over = false; t = 0; };
    const done = () => {
      run = false; over = true; const v = v0(), d = stop(), wet = lab.v.road === 'wet', c = lab.v.cone; if (wet) book.add({ v, d: +d.toFixed(1) }); if (wet && v === 10) lab.hit('ten');
      const want = wet && v === 20 ? ['twenty', 4] : wet && v === 30 ? ['thirty', 6] : null; if (want && !lab.memo.t[want[0]] && lab.memo.t.ten) { if (Math.abs(c - d) <= want[1]) lab.hit(want[0]); else { lab.note('It stopped after ' + L.fix(d, 0) + ' m, and your cone stood at ' + c + ' m. Were you surprised? Put the cone at ' + L.fix(d, 0) + ' m and drive again.', 'no'); return; } }
      if (!wet && Math.abs(c - 40) < .6 && !lab.memo.t.dry) { if (d > 40) { lab.note('Too fast. It needed ' + L.fix(d, 1) + ' m.', 'no'); return; } if (d < 36.5) { lab.note('It stopped after ' + L.fix(d, 1) + ' m. You can go faster and still stop in time.', 'no'); return; } lab.hit('dry'); }
      lab.note('It stopped after ' + L.fix(d, 1) + ' m.', 'ok');
    };
    return {
      controls: [
        { k: 'v', name: 'Speed', min: 5, max: 30, step: 1, def: 10, unit: 'm/s', dec: 0 },
        { k: 'cone', name: 'Your cone', min: 0, max: 120, step: 1, jump: 5, def: 60, unit: 'm', dec: 0 },
        { k: 'road', type: 'pick', name: 'Road', def: 'wet', options: [['wet', 'Wet'], ['dry', 'Dry']] },
        { k: 'sq', type: 'check', name: 'Graph against speed squared', def: false },
        { k: 'go', type: 'button', name: 'Drive and brake', main: true, press() { reset(); lab.note(''); run = true; } }],
      change(k) { if (k === 'sq') { B.sq = lab.v.sq; book.show(); } else if (k === 'v' || k === 'road') { reset(); lab.note(''); } else if (over) { over = false; t = 0; lab.note(''); } },
      meters: [{ name: 'Speed', val: () => L.fix(V(), 1) + '\u00a0m/s' }, { name: 'Braking time', val: () => L.fix(Math.max(0, Math.min(t - T0(), v0() / a())), 1) + '\u00a0s' }, { name: 'Braking distance', val: () => L.fix(Math.max(0, X()), 1) + '\u00a0m' }],
      tasks: [
        { id: 'ten', ask: 'Drive at 10 m/s on the wet road and brake.', say: 'It needs 10 m. Keep this number in mind.' },
        { id: 'twenty', ask: 'Now 20 m/s. First drag the cone to the place where you think the car will stop.', say: 'It needs 40 m. Twice the speed, but four times the distance.' },
        { id: 'thirty', ask: 'And 30 m/s? Put the cone there first.', hint: 'Three times as fast as 10 m/s. Twice as fast gave four times the distance. What could three times give?', say: 'It needs 90 m. Three times the speed, nine times the distance.' },
        { id: 'line', ask: 'Try five different speeds on the wet road. Then set the graph to speed squared.', count: () => Math.min(5, book.pts().length) + ' of 5', when: () => book.pts().length >= 5 && lab.v.sq, hold: .5, say: 'The curve turns into a straight line. The braking distance grows with the square of the speed.', hint: 'Every run on the wet road goes into the notebook. The switch for the graph is below the picture.' },
        { id: 'dry', ask: 'Take the dry road and put the cone at 40 m. What is the highest whole speed that still stops in time?', hint: 'On the dry road the car slows down by 7 m/s in every second. Start with 20 m/s and go up step by step until the car hits the cone.', say: 'It is 23 m/s, with a braking distance of 37.8 m. At 24 m/s the car would hit the cone.' }],
      height: w => w < 600 ? 340 : 380, start: () => { B.sq = false; book.show(); }, extra: side => book.extra(side),
      describe: () => 'A car drives at ' + v0() + ' meters per second and brakes at the white line on a ' + lab.v.road + ' road. The cone stands at ' + lab.v.cone + ' meters.' + (over ? ' The car stopped after ' + L.fix(stop(), 1) + ' meters.' : ''),
      tick(dt) { if (!run) return false; t += dt; if (t >= T0() + v0() / a() + .15) done(); return run; },
      grab: (x, y, w, h, r) => scale && !run && Math.abs(x - scale.cone) < 16 + r / 2 && y > scale.y - 64 && y < scale.y + 14 ? 'cone' : null,
      drag: (q, x) => { const v = Math.max(0, Math.min(120, Math.round(scale.V(x)))); if (v !== lab.v.cone) lab.set('cone', v, true); },
      draw(g, w, h) {
        const sm = w < 600, PX = x => (x + PRE) / (PRE + END) * w, y = Math.round(h * (sm ? .42 : .44)), l = sm ? 46 : 74, x = X(), d = Math.max(0, x), wet = lab.v.road === 'wet'; scale = { X: PX, V: q => q / w * (PRE + END) - PRE, y };
        /* rain, the road, its marks */
        if (wet) { const r = L.rng(7); for (let i = 0; i < (sm ? 34 : 70); i++) { const rx = r() * w, ry = r() * (y - 14); D.line(g, rx, ry, rx - 2.5, ry + 9, 'rgba(140,190,240,.25)', 1); } }
        g.fillStyle = wet ? '#1b2436' : '#24262f'; g.fillRect(0, y, w, 12); if (wet) { g.fillStyle = D.fade(g, 0, y, 0, y + 12, ['rgba(120,180,255,.28)', 'rgba(120,180,255,0)']); g.fillRect(0, y, w, 12); } D.line(g, 0, y, w, y, '#8b90a8', 1.6);
        for (let q = 0; q <= 120; q += 10) { D.line(g, PX(q), y + 12, PX(q), y + (q % 20 ? 16 : 20), '#8b90a8', 1.2); if (q % (sm ? 40 : 20) === 0) D.text(g, q + (q === 120 ? ' m' : ''), PX(q), y + 30, { a: 'center', s: 13 }); }
        D.line(g, PX(0), y - 46, PX(0), y + 12, '#fff', 2); D.text(g, 'brakes on', PX(0) + 5, y - 48, { s: 13, c: '#fff', halo: '#000' });
        if (d > 0) { D.line(g, PX(0), y + 4, PX(d), y + 4, 'rgba(255,200,87,.95)', 5); }
        const hit = (run || over) && d > lab.v.cone + .4, cx = scale.cone = hit ? PX(d) + 11 : PX(lab.v.cone); D.car(g, PX(x) - l / 2, y, l, { turn: x * .9, brake: t > T0() && (run || over) ? 1 : 0, lamp: .7 }); cone(g, cx, y, sm ? 24 : 30, hit);
        if (!run) { D.handle(g, cx, y - (sm ? 38 : 46), 'x'); }
        if (over) { const s = L.fix(stop(), 1) + ' m', sx = Math.max(PX(0) + 84, Math.min(w - 32, PX(d) - l * .4)); D.text(g, s, sx, y - l * .31 - (Math.abs(sx - cx) < 44 ? 48 : 14), { a: 'center', s: 15, b: 700, c: D.c.gold, halo: '#000' }); }
        /* the marks of earlier runs, one below the other: the lengths can be compared at a glance */
        const q = book.pts().slice().sort((m, n) => m.v - n.v), y0 = y + 50, gap = Math.min(sm ? 17 : 19, (h - y0 - 4) / Math.max(1, q.length)), some = q.length * gap > h - y0 ? [] : q; if (q.length) some.forEach((r, i) => { const yy = y0 + gap * (i + .5), big = r.v % 10 === 0; D.text(g, r.v + ' m/s', PX(0) - 7, yy, { a: 'right', s: 12.5, c: big ? '#fff' : D.c.soft, b: big ? 700 : 500 }); D.box(g, PX(0), yy - 4, Math.max(3, PX(r.d) - PX(0)), 8, 2, big ? D.c.gold : 'rgba(255,200,87,.45)'); D.text(g, L.fix(r.d, 1), PX(r.d) + 6, yy, { s: 12.5, c: big ? '#fff' : D.c.soft }); }); else D.text(g, 'the braking distances will be kept here', PX(0), y0 + 14, { s: 13, c: '#8f93aa' });
      }
    };
  };

  L.stop({
    id: 'stopping', n: 4, title: 'Twice as fast, how much farther?', why: 'You double your speed. What happens to the distance you need to stop?', secs: ['2.5', '2.6'], min: 25,
    gist: 'With steady acceleration, four equations connect position, velocity, acceleration and time. The braking distance grows with the square of the speed.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A car drives at 20 m/s and brakes. It loses 5 m/s in every second. After how many seconds does it stand still?', ans: 4, unit: 's', traps: [[100, 'You multiplied. How many times do you take away 5 m/s until nothing is left?'], [.25, 'That is upside down.']], hint: '20, 15, 10, and so on. Count the steps.', steps: ['\u0394*t* = 20 / 5 = 4 s'] } },

      { t: 'guess', ask: 'On a wet road, a car that drives at 10 m/s needs 10 m to stop. How much does it need at 20 m/s?', a: 1, options: [
        { t: '20 m', say: 'That looks natural: twice the speed, twice the distance. But it needs 40 m. The car brakes for twice as long, and it is also twice as fast while it does.' },
        { t: '40 m', say: 'Yes. Twice the speed gives four times the distance, because the car brakes for twice as long and is twice as fast while it does.' },
        { t: '80 m', say: 'Not quite that much. It is four times the distance, 40 m. The car brakes for twice as long, and it is twice as fast while it does: 2 times 2.' }] },

      { t: 'lab', sim: 'brake', title: 'The braking test', intro: 'The driver steps on the brakes at the white line. Drag the cone to show where you think the car will stop, then drive. The car is drawn larger than life, and its front end counts.' },

      { t: 'text', title: 'Two times two', verdict: true, body: [
        '<p>At twice the speed, two things change at once:</p><ul><li>It takes <b>twice as long</b> to lose all the speed.</li><li>During that time the car is on average <b>twice as fast</b>.</li></ul><p>Two times two is four. For three times the speed it is three times three, or nine.</p>',
        '<div class="eq">*v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x* <small>For something that stops, *v* is zero. Then the distance is \u0394*x* = *v*_{0}^{2} / (2*a*), with the size of the acceleration.</small></div>',
        '<p>This is one of four equations for <b>steady acceleration</b>. Each one leaves something out. Look at what is given and what is asked. The quantity that is missing in the problem tells you which equation to take.</p>',
        host => host.append(L.table('The four equations', ['Equation', 'Leaves out'], [['*v* = *v*_{0} + *at*', 'the distance'], ['\u0394*x* = *v*_{0}*t* + \u00bd*at*^{2}', 'the final velocity'], ['*v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*', 'the time'], ['\u0394*x* = \u00bd(*v*_{0} + *v*)*t*', 'the acceleration']]))] },

      { t: 'sort', title: 'Which equation is it?', ask: 'You don\u2019t have to calculate anything. Which equation gives the answer in one step?', cats: ['v = v\u2080 + at', '\u0394x = v\u2080t + \u00bdat\u00b2', 'v\u00b2 = v\u2080\u00b2 + 2a\u0394x'], miss: 'Not that one. Write down what is given and what is asked. What is missing?', items: [
        ['A car speeds up at 3 m/s^{2} for 5 s. How fast is it then?', 0, 'Velocity, acceleration and time. Nobody mentions a distance.'],
        ['A car brakes from 25 m/s at 7 m/s^{2}. How long is the skid mark?', 2, 'Velocity, acceleration and distance. Nobody mentions a time.'],
        ['A bus starts from rest at 2 m/s^{2}. How far does it get in 6 s?', 1, 'Acceleration, time and distance. Nobody asks how fast it is in the end.'],
        ['A train brakes from 20 m/s at 0.5 m/s^{2}. After what time does it stop?', 0, 'Velocity, acceleration and time. Nobody mentions a distance.'],
        ['A plane takes off at 70 m/s. It speeds up at 2.5 m/s^{2}. How much runway does it need?', 2, 'Velocity, acceleration and distance. Nobody mentions a time.']] },

      { t: 'example', title: 'How long must the runway be?', ask: 'A small jet has to reach 70.0 m/s to take off. It speeds up at a steady 2.50 m/s^{2}. How much runway does it need?', steps: [
        ['Write down what you know, and what is asked.', '*v*_{0} = 0, *v* = 70.0 m/s, *a* = 2.50 m/s^{2}, \u0394*x* = ?'],
        ['No time is given, and none is asked. Take the equation without time.', '*v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*'],
        ['Solve it for the distance. The jet starts from rest, so *v*_{0} drops out.', '\u0394*x* = ' + F('*v*^{2}', '2*a*') + ' = ' + F('(70.0 m/s)^{2}', '2 \u00d7 2.50 m/s^{2}') + ' = 980 m'],
        ['Does it make sense? Almost one kilometer. Real runways are longer, so that a pilot can still stop if something goes wrong.', '']] },

      { t: 'faded', ask: 'A car drives at 24.0 m/s. The driver brakes, and the car slows down by 6.0 m/s in every second.', lines: [
        { line: 'The time until it stops:', ans: 4, unit: 's', traps: [[144, 'You multiplied. Divide the velocity by the acceleration.']], hint: 'How many times do you take away 6.0 m/s?', steps: ['\u0394*t* = 24.0 / 6.0 = 4.0 s'] },
        { line: 'The braking distance:', ans: 48, unit: 'm', traps: [[96, 'You forgot the 2 in 2*a*. Or you used the full speed for the whole time: the car gets slower, so take the average speed.'], [2, 'Square the velocity: 24.0 times 24.0.'], [576, 'That is only *v*^{2}. Divide it by twice the acceleration.']], hint: 'Use *v*_{0}^{2} / (2*a*), with *v*_{0} = 24.0 m/s and *a* = 6.0 m/s^{2}.', steps: ['24.0^{2} = 576', '\u0394*x* = 576 / (2 \u00d7 6.0) = 48.0 m'] },
        { line: 'The braking distance from twice the speed, 48.0 m/s:', ans: 192, unit: 'm', traps: [[96, 'That is twice the distance. But twice the speed gives more than that.']], hint: 'You don\u2019t need the equation. Twice the speed gives four times the distance.', steps: ['4 \u00d7 48.0 m = 192 m'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const v = r.step(9, 34, 1), a = r.pick([4, 5, 6, 7, 8]), d = v * v / (2 * a); return { ask: 'A ' + r.pick(['car', 'motorcycle', 'delivery van']) + ' drives at ' + v + ' m/s. It brakes and slows down at ' + L.fix(a, 1) + ' m/s^{2}. How long is its braking distance?', ans: d, unit: 'm', traps: [[2 * d, 'You forgot the 2 in 2*a*.'], [v / a, 'That is the time it takes to stop, in seconds.'], [v / (2 * a), 'Square the velocity first.']], hint: 'No time is given, so use \u0394*x* = *v*_{0}^{2} / (2*a*).', steps: ['\u0394*x* = *v*_{0}^{2} / (2*a*)', '\u0394*x* = ' + v + '^{2} / (2 \u00d7 ' + L.fix(a, 1) + ') = ' + L.fix(v * v, 0) + ' / ' + L.fix(2 * a, 1) + ' = ' + L.num(d) + ' m'] }; }
        if (k % 3 === 1) { const v = r.pick([0, 0, 4, 5, 6, 8]), a = r.pick([.5, .8, 1, 1.2, 1.5]), t = r.step(3, 8, 1), d = v * t + .5 * a * t * t; return { ask: (v ? 'A cyclist rolls onto a downhill road at ' + v + ' m/s' : 'A bus starts from rest') + ' and speeds up at ' + L.fix(a, 1) + ' m/s^{2}. How far does ' + (v ? 'the bike' : 'it') + ' go in ' + t + ' s?', ans: d, unit: 'm', traps: [[v * t + a * t * t, 'You forgot the \u00bd in front of *at*^{2}. Your number would be right if it had its final velocity all the time.'], [v * t, 'That is only the part without acceleration. Add \u00bd*at*^{2}.'], [.5 * a * t * t, 'That is only the part from speeding up. Add *v*_{0}*t*.'], [v + a * t, 'That is the velocity at the end, in m/s.']].filter(q => q[0] > 0 && Math.abs(q[0] - d) > .03 * d), hint: 'The time is given and a distance is asked: \u0394*x* = *v*_{0}*t* + \u00bd*at*^{2}.', steps: ['\u0394*x* = *v*_{0}*t* + \u00bd*at*^{2}', '\u0394*x* = ' + v + ' \u00d7 ' + t + ' + \u00bd \u00d7 ' + L.fix(a, 1) + ' \u00d7 ' + t + '^{2} = ' + L.num(d) + ' m'] }; }
        if (r() < .5) { const a = r.pick([1.5, 2, 2.5, 3, 4]), d = r.step(20, 180, 10), v = Math.sqrt(2 * a * d); return { ask: 'A ' + r.pick(['car', 'motorcycle']) + ' starts from rest and speeds up at ' + L.fix(a, 1) + ' m/s^{2}. How fast is it after ' + d + ' m?', ans: v, unit: 'm/s', traps: [[2 * a * d, 'That is *v*^{2}. Take the square root.'], [Math.sqrt(a * d), 'You forgot the 2 in 2*a*\u0394*x*.'], [a * d, 'Use *v*^{2} = 2*a*\u0394*x*, and then take the square root.']], hint: 'No time is given: *v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*, and *v*_{0} is zero.', steps: ['*v*^{2} = 2 \u00d7 ' + L.fix(a, 1) + ' \u00d7 ' + d + ' = ' + L.fix(2 * a * d, 0), '*v* = \u221a' + L.fix(2 * a * d, 0) + ' = ' + L.num(v) + ' m/s'] }; }
        let v, d, a; do { v = r.step(12, 32, 2); d = r.step(20, 90, 5); a = v * v / (2 * d); } while (a > 8); return { ask: 'A car stops from ' + v + ' m/s within ' + d + ' m. How big is its acceleration, without the sign?', ans: a, unit: 'm/s^{2}', traps: [[2 * a, 'You forgot the 2 in 2*a*\u0394*x*.'], [v / d, 'Square the velocity, and mind the 2.'], [v / (2 * d), 'Square the velocity first.']], hint: 'No time is given: *v*_{0}^{2} = 2*a*\u0394*x*. Solve it for *a*.', steps: ['*a* = *v*_{0}^{2} / (2\u0394*x*)', '*a* = ' + v * v + ' / (2 \u00d7 ' + d + ') = ' + L.num(a) + ' m/s^{2}'] };
      } },

      { t: 'check', qs: [
        { ask: 'You drive at 30 mi/h instead of 60 mi/h, and you brake just as hard. Your braking distance is', a: 2, options: [['the same', 'Then the speed would not matter. Does a slow car need as much time to stop as a fast one?'], ['half as long', 'Half the speed changes two things: the time to stop and the average speed.'], ['a quarter as long', 'Right. Half times half is a quarter.']] },
        { ask: 'A car brakes steadily until it stops. In which second does it cover the most ground?', a: 0, options: [['In the first second', 'Right. That is when it is fastest.'], ['In the last second', 'By then it has almost stopped.'], ['In every second the same', 'The loss of speed is the same in every second. The distance is not.']] },
        { ask: 'Two cars brake from the same speed. The brakes of car A are twice as strong, so it loses speed twice as fast. Its braking distance is', a: 1, options: [['a quarter of the other\u2019s', 'The square belongs to the speed. The acceleration comes in without a square.'], ['half of the other\u2019s', 'Right. It stops in half the time, at the same average speed.'], ['the same as the other\u2019s', 'Then nobody would need good brakes.']] }] },

      { t: 'book', secs: ['2.5', '2.6'], look: ['How the book puts the equations together, beginning with the average velocity.', 'The problem-solving steps in section 2.6. Which of them did you use here?', 'The example with a car that stops on dry and on wet concrete.'], q: { ask: 'On dry concrete a car can slow down at 7.00 m/s^{2}. How far does it go from 30.0 m/s until it stands still? Leave out the reaction time.', ans: 900 / 14, unit: 'm', traps: [[128.57, 'You forgot the 2 in 2*a*.'], [90, 'That is the distance on wet concrete, with 5.00 m/s^{2}.'], [4.286, 'That is the time, in seconds.']], hint: 'Use *v*_{0}^{2} / (2*a*).', steps: ['\u0394*x* = 30.0^{2} / (2 \u00d7 7.00) = 900 / 14.0 = 64.3 m'] } },

      { t: 'tell', ask: 'A driver says: \u201cI only go 20 percent faster than the limit. That can\u2019t matter much.\u201d Explain what it does to the braking distance.', model: 'The braking distance grows with the square of the speed. At 1.2 times the speed it is 1.2 times 1.2, or 1.44 times as long. That is 44 percent more, not 20 percent. The car needs longer to stop, and it is also faster while it brakes.', points: ['The distance grows with the square of the speed.', '20 percent faster means about 44 percent farther.', 'Two reasons: it brakes for longer, and it is faster while it brakes.'] }
    ]
  });
})();
