/* Stop 3. Acceleration: how the velocity changes, and what its sign means. OpenStax 2.4 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u2, F = L.frac, R = 100, LAST = 10; /* the road goes from -100 m to 100 m, a run lasts at most 10 s */
  const sg = x => (x > 0) - (x < 0);

  L.sims.accel = lab => {
    let run = false, over = false, t = 0; const V0 = () => lab.v.v0, A = () => lab.v.a, from = () => -80 * (sg(V0()) || sg(A())), face = () => sg(V0()) || sg(A()) || 1, X = q => from() + V0() * q + .5 * A() * q * q, V = q => V0() + A() * q;
    const reset = () => { run = over = false; t = 0; };
    return {
      controls: [
        { k: 'v0', name: 'Velocity at the start', min: -20, max: 20, step: 1, def: 10, show: v => U.sign(v, 0) + '\u00a0m/s' },
        { k: 'a', name: 'Acceleration', min: -5, max: 5, step: .5, def: 2, show: v => U.sign(v) + '\u00a0m/s^{2}'.replace('^{2}', '<sup>2</sup>') },
        { k: 'go', type: 'button', name: 'Go', main: true, press() { reset(); run = true; } }],
      change: reset,
      meters: [{ name: 'Time', val: () => L.fix(t, 1) + '\u00a0s' }, { name: 'Velocity', val: () => U.sign(V(t)) + '\u00a0m/s' }, { name: 'Change in each second', val: () => U.sign(A()) + '\u00a0m/s' }],
      tasks: [
        { id: 'steady', ask: 'Set the acceleration to zero and press Go. How far apart are the dots?', say: 'Always the same distance. Zero acceleration means a steady velocity. It does not mean standing still.' },
        { id: 'slow', ask: 'Let the car drive to the right and slow down until it stops.', hint: 'To the right means a positive velocity. Which way must the acceleration point to take speed away?', say: 'The two arrows point against each other, so the car slows down. Here the acceleration is negative.' },
        { id: 'fast', ask: 'Keep the acceleration negative, but make a car that gets faster and faster.', hint: 'Let it start with a negative velocity, or with zero. Starting with zero is called starting from rest.', say: 'It drives to the left, faster and faster. Negative does not mean slower. Both arrows point left.' },
        { id: 'left', ask: 'Now slow a car down with a <b>positive</b> acceleration.', hint: 'The arrows have to point against each other. So which way must the car drive?', say: 'The car moves left and the acceleration points right, so it slows down. Compare the arrows, not the signs alone.' },
        { id: 'back', ask: 'Make a car that turns around and comes back to where it began.', hint: 'Start with +10 m/s. The velocity must drop to zero and then become negative, all within 10 s.', say: 'It turned around where the velocity was zero. The acceleration was there all the time, even at that moment.' }],
      height: w => w < 600 ? 330 : 360,
      describe: () => 'A car on a road from minus 100 to 100 meters. Velocity at the start ' + U.sign(V0(), 0) + ' meters per second, acceleration ' + U.sign(A()) + ' meters per second squared. After ' + L.fix(t, 1) + ' seconds the velocity is ' + U.sign(V(t)) + ' and the position ' + U.sign(X(t), 0) + ' meters.',
      tick(dt) {
        if (!run) return false; const b = t; t = Math.min(LAST, t + dt); const v0 = V0(), a = A(), v = V(t), turn = a ? -v0 / a : -1, passed = q => q > 0 && b < q && t >= q;
        if (!a && v0 && t >= 4) lab.hit('steady'); if (passed(turn)) lab.hit(v0 > 0 ? 'slow' : 'left'); if (a < 0 && v0 <= 0 && t >= 3) lab.hit('fast'); if (passed(2 * turn)) lab.hit('back');
        if (t >= LAST || Math.abs(X(t)) > R + 6) { run = false; over = true; } return run;
      },
      draw(g, w, h) {
        const sm = w < 600, m = sm ? 12 : 30, PX = x => w / 2 + x * (w / 2 - (sm ? 20 : 40)) / R, y = h - 52, l = sm ? 60 : 88, v = V(t), a = A(), x = PX(Math.max(-R - 6, Math.min(R + 6, X(t))));
        /* a strip with the velocity after every second */
        const n = LAST + 1, cw = (w - 2 * m) / n; D.text(g, 'velocity after each second, in m/s', m, 16, { s: 13 }); for (let i = 0; i < n; i++) { const cx = m + cw * (i + .5), on = i <= t + 1e-6 && (run || over || i === 0) && Math.abs(X(i)) <= R + 6 + 1e-6; if (i) D.line(g, m + cw * i, 32, m + cw * i, 72, D.c.grid, 1); D.text(g, i + (i === n - 1 ? ' s' : ''), cx, 40, { a: 'center', s: 12.5, c: '#8f93aa' }); if (on) D.text(g, U.sign(V(i), a % 1 ? 1 : 0), cx, 61, { a: 'center', s: sm ? 12.5 : 14, b: 700, c: D.c.vel, max: cw - 3 }); }
        D.line(g, m, 74, w - m, 74, D.c.grid, 1);
        /* the road */
        D.ground(g, 0, w, y, { depth: 14 }); for (let q = -R; q <= R; q += 20) { D.line(g, PX(q), y, PX(q), y + (q % 100 ? 4 : 8), '#8b90a8', q % 100 ? 1 : 1.8); if (q % 100 === 0 || (!sm && q % 40 === 0)) D.text(g, U.sign(q, 0) + (q === R ? ' m' : ''), Math.min(w - 26, Math.max(24, PX(q))), y + 34, { a: 'center', s: 13 }); }
        if (run || over) for (let i = 0; i <= t + 1e-6; i++) if (Math.abs(X(i)) <= R) D.dot(g, PX(X(i)), y + 16, sm ? 3.4 : 4.4, D.c.gold);
        const f = face(); D.car(g, x, y, l, { face: f, turn: X(t) * .9 * f, brake: v * a < 0 && run ? 1 : 0, lamp: .7 });
        /* the two arrows, and the names above them, always inside the picture */
        const roof = y - l * .31, k = sm ? 3.2 : 5, ka = sm ? 11 : 17, put = (s, q, c) => { g.font = '600 13.5px ' + D.FONT; const half = g.measureText(s).width / 2 + 8; D.text(g, s, Math.max(half, Math.min(w - half, x)), q, { a: 'center', s: 13.5, b: 600, c, halo: '#000' }); };
        if (Math.abs(v) > .05) D.arrow(g, x, roof - 13, x + v * k, roof - 13, D.c.vel, 3.5); else D.dot(g, x, roof - 13, 4, D.c.vel); put('velocity ' + U.sign(v) + ' m/s', roof - 29, D.c.vel);
        if (a) D.arrow(g, x, roof - 52, x + a * ka, roof - 52, D.c.acc, 3.5); else D.dot(g, x, roof - 52, 4, D.c.acc); put('acceleration ' + U.sign(a) + ' m/s' + L.up(2), roof - 68, D.c.acc);
      }
    };
  };

  L.stop({
    id: 'acceleration', n: 3, title: 'Speeding up, slowing down', why: 'A car can have a negative acceleration and still get faster. How?', secs: ['2.4'], min: 20,
    gist: 'Acceleration is the change of velocity in each second. If it points the same way as the velocity, things get faster. If it points against it, they get slower.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'The line on a graph of position against time gets steeper and steeper. What does that tell you?', a: 0, options: [['The velocity is changing.', 'Right. Steepness is velocity, so a line that gets steeper means getting faster.'], ['The velocity is steady.', 'A steady velocity makes a straight line.'], ['The person walks uphill.', 'The graph is not a picture of the ground. It shows where someone is at each moment.']] } },

      { t: 'guess', ask: 'A car on a straight road has a negative acceleration. What is it doing?', a: 2, options: [
        { t: 'It slows down', say: 'That is one possibility. But a car that rolls to the left and gets faster has a negative acceleration too. You can\u2019t tell from the acceleration alone.' },
        { t: 'It drives backward', say: 'It may drive in either direction. A car that drives forward and brakes has a negative acceleration too. You can\u2019t tell from the acceleration alone.' },
        { t: 'You can\u2019t tell from that alone', say: 'Yes. You also need to know which way the car is moving.' }] },

      { t: 'lab', sim: 'accel', title: 'Two arrows', intro: 'Choose how the car starts and how its velocity changes, then press Go. It leaves a dot on the road every second. Plus is to the right, minus is to the left. A run ends after 10 s.' },

      { t: 'text', title: 'What the sign means', verdict: true, body: [
        '<p><b>Acceleration</b> tells how much the velocity changes in each second.</p><div class="eq">*a* = ' + F('\u0394*v*', '\u0394*t*') + ' = ' + F('*v*_{f} \u2212 *v*_{0}', '\u0394*t*') + ' <small>The velocity at the end minus the velocity at the start, divided by the time. The unit is m/s per second, or m/s^{2}.</small></div>',
        '<p>An acceleration of +3 m/s^{2} means: every second, 3 m/s are added to the velocity. The strip above the road showed it. The numbers changed by the same step every time.</p><p>The sign is a direction, not \u201cmore\u201d or \u201cless\u201d. To know if something gets faster, compare the two directions:</p>',
        host => host.append(L.table('Signs of velocity and acceleration', ['Velocity', 'Acceleration', 'What happens'], [['+ (right)', '+ (right)', 'faster, to the right'], ['+ (right)', '\u2212 (left)', 'slower'], ['\u2212 (left)', '\u2212 (left)', 'faster, to the left'], ['\u2212 (left)', '+ (right)', 'slower']])),
        '<p>If the acceleration goes on after the car has stopped, the car turns around. Brakes can\u2019t do that. They can only take speed away, so a braking car stays where it stopped.</p>'] },

      { t: 'sort', title: 'Faster or slower?', ask: 'Look at both signs. What happens to the speed?', cats: ['Speeds up', 'Slows down', 'Stays the same'], miss: 'Not that one. Do the two arrows point the same way, or against each other?', items: [
        ['*v* = +12 m/s, *a* = \u22123 m/s^{2}', 1, 'They point against each other. After one second it is +9 m/s.'],
        ['*v* = \u221212 m/s, *a* = \u22123 m/s^{2}', 0, 'They point the same way. After one second it is \u221215 m/s, which is faster.'],
        ['*v* = \u221212 m/s, *a* = 0', 2, 'It keeps going at 12 m/s to the left.'],
        ['*v* = \u221212 m/s, *a* = +3 m/s^{2}', 1, 'They point against each other. After one second it is \u22129 m/s.'],
        ['*v* = +12 m/s, *a* = +3 m/s^{2}', 0, 'They point the same way. After one second it is +15 m/s.']] },

      { t: 'example', title: 'A train enters the station', ask: 'A train slows down from 18.0 m/s to 3.0 m/s in 10.0 s. What is its acceleration?', steps: [
        ['Write down what you know. Forward is positive.', '*v*_{0} = 18.0 m/s, *v*_{f} = 3.0 m/s, \u0394*t* = 10.0 s'],
        ['Find the change of velocity: end minus start.', '\u0394*v* = 3.0 \u2212 18.0 = \u221215.0 m/s'],
        ['Divide by the time.', '*a* = ' + F('\u221215.0 m/s', '10.0 s') + ' = \u22121.50 m/s^{2}'],
        ['Check the sign. The train moves forward and slows down, so the acceleration has to point backward. It does.', '']] },

      { t: 'faded', ask: 'A motorcycle speeds up from 6.0 m/s to 27.0 m/s in 6.0 s.', lines: [
        { line: 'Its acceleration:', ans: 3.5, unit: 'm/s^{2}', traps: [[4.5, 'You used the last velocity. You need the change: end minus start.'], [5.5, 'You added the velocities. Subtract the start from the end.'], [21, 'That is the change of velocity. Now divide it by the time.']], hint: 'First the change of velocity: 27.0 \u2212 6.0. Then divide by 6.0 s.', steps: ['\u0394*v* = 27.0 \u2212 6.0 = 21.0 m/s', '*a* = 21.0 / 6.0 = 3.50 m/s^{2}'] },
        { line: 'Its velocity 2.0 s after it began to speed up:', ans: 13, unit: 'm/s', traps: [[7, 'That is how much it gained in 2 s. It was already moving at 6.0 m/s.'], [9.5, 'That is after one second.']], hint: 'It starts with 6.0 m/s and gains 3.5 m/s in every second.', steps: ['gained: 3.5 m/s^{2} \u00d7 2.0 s = 7.0 m/s', '*v* = 6.0 + 7.0 = 13.0 m/s'] },
        { line: 'Then it brakes with *a* = \u22129.0 m/s^{2}. The time from 27.0 m/s to a full stop:', ans: 3, unit: 's', traps: [[-3, 'A time can\u2019t be negative here. The change of velocity is negative, and so is the acceleration.'], [243, 'You multiplied. How many times do you take away 9.0 m/s until nothing is left?']], hint: 'It loses 9.0 m/s in every second.', steps: ['\u0394*v* = 0 \u2212 27.0 = \u221227.0 m/s', '\u0394*t* = \u221227.0 / (\u22129.0) = 3.0 s'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { let a, b, t; do { a = r.step(-15, 15, 1); t = r.pick([2, 4, 5, 8, 10]); b = a + t * r.pick([-6, -4, -3, -2.5, -2, -1.5, 1.5, 2, 2.5, 3, 4, 6]); } while (Math.abs(a) < 3 || Math.abs(b) < 3 || Math.abs(b) > 15 || b % 1); const c = (b - a) / t; return { ask: 'The velocity of a ' + r.pick(['cart', 'boat', 'drone']) + ' changes from ' + U.sign(a, 0) + ' m/s to ' + U.sign(b, 0) + ' m/s in ' + t + ' s. What is its acceleration? Include the sign.', ans: c, unit: 'm/s^{2}', traps: [[-c, 'Check the sign. Take the end minus the start.'], [(a + b) / t, 'Watch the signs: subtract the velocity at the start, do not add it.'], [b / t, 'You used only the last velocity. You need the change.'], [b - a, 'That is the change of velocity. Now divide it by the time.']].filter(q => Math.abs(q[0] - c) > .05 * Math.abs(c)), hint: 'End minus start, then divide by the time.', steps: ['\u0394*v* = ' + L.fix(b, 0) + ' \u2212 (' + L.fix(a, 0) + ') = ' + U.sign(b - a, 0) + ' m/s', '*a* = ' + L.fix(b - a, 0) + ' / ' + t + ' = ' + L.num(c) + ' m/s^{2}'], say: 'Right. ' + (a * c > 0 ? 'Velocity and acceleration point the same way, so it gets faster.' : a * b > 0 ? 'The acceleration points against the velocity, so it slows down.' : 'It slows down, turns around and gets faster the other way.') }; }
        if (k % 3 === 1) { let a, c, t, v; do { a = r.step(4, 25, 1); c = r.pick([-4, -3, -2, -1.5, -1, 1, 1.5, 2, 3]); t = r.step(2, 6, 1); v = a + c * t; } while (v < 0); return { ask: 'A car drives at ' + a + ' m/s. Its acceleration is ' + U.sign(c) + ' m/s^{2}. What is its velocity ' + t + ' s later?', ans: v, abs: .06, unit: 'm/s', traps: [[c * t, 'That is only the change. Add it to the velocity at the start.'], [a - c * t, c > 0 ? 'The acceleration is positive, so the velocity grows.' : 'The acceleration is negative, so it takes velocity away.'], [a + c, 'That is after one second.']].filter(q => Math.abs(q[0] - v) > .1), hint: 'In every second the velocity changes by ' + U.sign(c) + ' m/s.', steps: ['*v* = *v*_{0} + *at*', '*v* = ' + a + ' + (' + L.fix(c, 1) + ')(' + t + ') = ' + L.fix(v, 1) + ' m/s'], say: v < 0 ? 'Right. It has turned around by then.' : v === 0 ? 'Right. It has just stopped.' : 'Right.' }; }
        const stop = r() < .5, a = stop ? r.step(9, 33, 1) : r.step(3, 12, 1), b = stop ? 0 : a + r.step(6, 18, 1), c = stop ? r.pick([2, 3, 4, 5, 6, 7]) : r.pick([1.5, 2, 2.5, 3, 4]), t = Math.abs(b - a) / c; return { ask: stop ? 'A car drives at ' + a + ' m/s and brakes. Its velocity drops by ' + c + ' m/s in every second. After what time does it stand still?' : 'A car speeds up from ' + a + ' m/s to ' + b + ' m/s with an acceleration of ' + L.fix(c, 1) + ' m/s^{2}. How long does that take?', ans: t, unit: 's', traps: [[Math.abs(b - a) * c, 'You multiplied. Divide the change of velocity by the acceleration.'], [c / Math.abs(b - a), 'That is upside down.'], stop ? [a, 'That would be right if it lost 1 m/s in every second.'] : [b / c, 'It does not start from zero. Use the change of velocity.']], hint: 'How many times does ' + L.fix(c, c % 1 ? 1 : 0) + ' m/s fit into the change of velocity?', steps: ['\u0394*t* = \u0394*v* / *a*', '\u0394*t* = ' + Math.abs(b - a) + ' / ' + L.fix(c, 1) + ' = ' + L.num(t) + ' s'] };
      } },

      { t: 'check', qs: [
        { ask: 'A car moves to the left and slows down. Which way does its acceleration point?', a: 1, options: [['To the left', 'Then the car would get faster to the left.'], ['To the right', 'Right. It points against the motion, so it takes speed away.'], ['Nowhere, because it slows down', 'If the velocity changes, there is an acceleration.']] },
        { ask: 'Which one has the greatest acceleration?', a: 0, options: [['A bicycle that goes from 0 to 4 m/s in 2 s', 'Right. That is 2 m/s in every second. Going fast does not count, only changing fast.'], ['A plane that flies at a steady 250 m/s', 'It is the fastest. But how much does its velocity change?'], ['A truck that goes from 20 m/s to 22 m/s in 2 s', 'That is 1 m/s in every second. One of the others beats it.']] },
        { ask: 'Can something have a velocity of zero and still have an acceleration?', a: 2, options: [['No. What stands still can\u2019t accelerate.', 'Think of a car that rolls up a hill and then back down. What is its velocity at the turning point?'], ['Only if it was at rest from the beginning', 'It also happens in the middle of a motion. Think of a car that rolls up a hill and then back down.'], ['Yes, for a moment, when it turns around', 'Right. Otherwise it would stay where it is and never come back.']] },
        { ask: 'A car has a steady acceleration of 3 m/s^{2}. What does this mean?', a: 1, options: [['It covers 3 m in every second.', 'That would be a steady velocity of 3 m/s.'], ['Its velocity changes by 3 m/s in every second.', 'Right. That is why the unit has seconds twice.'], ['It covers 3 m more in every second than in the one before, and its velocity stays the same.', 'If it covers more ground every second, its velocity can\u2019t stay the same.']] }] },

      { t: 'book', secs: ['2.4'], look: ['What the book calls deceleration, and why it is not the same as a negative acceleration.', 'The subway trains. Compare the arrows for velocity and acceleration in each picture.'], q: { ask: 'A racehorse leaves the gate and reaches 15.0 m/s in 1.80 s. How big is its average acceleration, without a sign?', ans: 15 / 1.8, unit: 'm/s^{2}', traps: [[-15 / 1.8, 'The book has a minus here, because it counts west as negative. This question asks only for the size.'], [27, 'You multiplied. Divide the change of velocity by the time.'], [.12, 'That is upside down.']], hint: 'It starts from rest, so the change of velocity is 15.0 m/s.', steps: ['*a* = 15.0 / 1.80 = 8.33 m/s^{2}'] } },

      { t: 'tell', ask: 'A friend says: \u201cNegative acceleration means that something slows down.\u201d Where is your friend wrong?', model: 'The sign of the acceleration is only a direction. If something moves in the positive direction, a negative acceleration slows it down. But if it already moves in the negative direction, the same acceleration makes it faster. To know what happens, I have to compare the direction of the acceleration with the direction of the velocity.', points: ['The sign of the acceleration is a direction.', 'Same direction as the velocity: faster. Opposite direction: slower.', 'An example of something that gets faster with a negative acceleration.'] }
    ]
  });
})();
