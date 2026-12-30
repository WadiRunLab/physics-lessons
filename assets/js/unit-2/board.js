/* Unit 2 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, f = I.f, s = I.s, say = I.say, loop = I.loop; if (!I || !L.boards) return;
  const ease = u => u * u * (3 - 2 * u);

  L.boards['unit-2'] = [
    /* ---------- easy ---------- */
    { id: 'drone', stop: 'velocity', level: 1, title: 'The delivery drone', v: { d: 1200, t: 80, k: 2.5 },
      own: r => { const v = r.pick([8, 10, 12, 15, 16, 18, 20]), t = r.pick([40, 50, 60, 75, 80, 90, 100]); return { d: v * t, t, k: r.pick([1.5, 2, 2.5, 3, 4]) }; },
      make: q => {
        const V = q.d / q.t, D = q.d * q.k, T = D / V, a = f(q.d), b = f(D), v = f(V, 1);
        return { ask: 'A delivery drone flies ' + a + ' m straight ahead in ' + q.t + ' s at a steady speed. How long does it take to fly ' + b + ' m?', ans: T, unit: 's', hint: 'First find the velocity. Then ask how many seconds the longer trip needs.', traps: [[V, 'That is the velocity in m/s. Now find the time for the longer trip.'], [D * V, 'You multiplied. Distance divided by velocity gives the time.']],
          sketch: { w: 400, h: 190, still: 1.6, land: p => { p.ground(10, 390, 172).house(322, 171, 56, 58).tree(38, 171, 52); }, way: p => { p.c('s').dash(62, 62, 338, 62).c('k').dim(62, 98, 338, 98, a + ' m'); },
            drone: (p, t) => { const u = ease(loop(t, 4.5, 1.2)), x = 66 + 268 * u, y = 50 + Math.sin(t * 5) * 1.5, w = 11 + 5 * Math.abs(Math.sin(t * 19 + 1)); p.r4(x - 13, y - 5, 26, 11).l(x - 13, y - 2, x - 27, y - 8).l(x + 13, y - 2, x + 27, y - 8).el(x - 27, y - 11, w, 2.4).el(x + 27, y - 11, w, 2.4).c('o').r4(x - 9, y + 11, 18, 14).l(x, y + 6, x, y + 11); } },
          steps: [
            { say: 'Here comes a delivery drone with a package. It flies ' + a + ' meters in ' + q.t + ' seconds, always at the same speed.', draw: ['land', 'way', 'drone'] },
            { say: 'First I write down what I know: the distance and the time.', given: ['#Dx = ' + a + ' m', '#Dt = ' + q.t + ' s'] },
            { ask: { q: 'How do I get the velocity from these two numbers?', a: 0, options: [['Divide the distance by the time', 'Yes. The velocity tells you how many meters it flies in each second.'], ['Divide the time by the distance', 'That gives the seconds for each meter. We want the meters for each second.'], ['Multiply them', 'Then a trip that takes longer would mean a faster drone. That can\u2019t be right.']] } },
            { say: 'Velocity is displacement divided by time. The drone flies straight ahead, so its displacement is the whole distance.', w: 'v = [#Dx | #Dt]', c: 'b' },
            { say: 'I put in the numbers, always with their units. ' + a + ' meters over ' + q.t + ' seconds makes ' + f(V) + ' meters per second.', w: 'v = [' + a + ' m | ' + q.t + ' s] = ' + v + ' m/s' },
            { say: 'Now the longer trip, ' + b + ' meters. This time I know the velocity and want the time. So I solve the formula for the time.', w: '#Dt = [#Dx | v]', c: 'b' },
            { say: b + ' meters, at ' + f(V) + ' meters in every second. That takes ' + f(T) + ' seconds.', box: '#Dt = [' + b + ' m | ' + v + ' m/s] = ' + f(T) + ' s', face: 'open' },
            { say: 'A quick check. The trip is ' + q.k + ' times as far, so it has to take ' + q.k + ' times as long. ' + q.k + ' times ' + q.t + ' is ' + f(T) + '. It fits.', note: '"check:" ' + q.k + ' * ' + q.t + ' s = ' + f(T) + ' s {g:#v}' }
          ] };
      } },

    { id: 'cheetah', stop: 'acceleration', level: 1, title: 'The cheetah takes off', v: { v: 27, t: 3 },
      own: r => ({ v: r.step(18, 28, 1), t: r.pick([2.5, 3, 3.5, 4]) }),
      make: q => {
        const a = q.v / q.t, v = f(q.v, 1), t = f(q.t, 2), pc = Math.round(100 * a / 9.8);
        return { ask: 'A cheetah starts from rest and reaches ' + v + ' m/s in ' + t + ' s. How big is its average acceleration?', ans: a, unit: 'm/s^{2}', hint: 'How much velocity does it gain in each second?', traps: [[q.v * q.t, 'You multiplied. Divide the change in velocity by the time.'], [q.t / q.v, 'That is upside down.']],
          sketch: { w: 400, h: 185, still: .4, land: p => { p.ground(10, 390, 150); [70, 205, 330].forEach(x => p.c('g').l(x, 149, x - 5, 137).l(x + 3, 149, x + 5, 135).c('k')); },
            cat: (p, t) => { const u = loop(t, 3.4, 1.4), x = 78 + 235 * u * u, g = 5 + 9 * u, a = t > 0 && u < 1 ? Math.sin(t * g) : .35, y = 112 - 3 * Math.abs(a); p.at(x, y, z => { z.cv([[-34, -2], [-20, -12], [2, -8], [22, -14], [36, -22]]).cv([[-33, 4], [-14, 6], [8, 9], [25, 0], [37, -8]]).cv([[36, -22], [42, -30], [50, -29], [59, -20], [54, -13], [44, -11], [37, -8]]).pl([[41, -30], [40, -37], [46, -31]]).dot(50, -22, 1.6).cv([[-34, -1], [-48, -14], [-58, -10], [-68, -22]]); [[-28, 3, a], [-22, 4, -a * .7], [22, 0, -a], [28, -2, a * .7]].forEach(([lx, ly, k]) => z.pl([[lx, ly], [lx + k * 13 + 3, ly + 17], [lx + k * 24, 38 - ly * .2 + 3 * Math.abs(a)]])); z.c('o'); [[-22, -4], [-10, -3], [-3, 2], [8, 0], [17, -7], [26, -10], [-15, 1]].forEach(d => z.dot(d[0], d[1], 1.8)); }); },
            arrow: (p, t) => { const u = loop(t, 3.4, 1.4), x = 78 + 235 * u * u; if (u > .06) p.c('b').a(Math.max(20, x - 20), 58, Math.max(20, x - 20) + 100 * u, 58).t('v', Math.max(20, x - 20) + 50 * u, 42, { a: 'center' }); else p.c('b').t('v_0 = 0', 60, 48); } },
          steps: [
            { say: 'A cheetah sees its dinner. It starts from rest, and ' + s(q.t, q.t % 1 ? 2 : 1) + ' seconds later it runs at ' + f(q.v) + ' meters per second. That is about ' + Math.round(q.v * 2.237) + ' miles per hour.', draw: ['land', 'cat'] },
            { say: 'What do we know? Starting from rest means that the velocity at the start is zero.', given: ['v_0 = 0', 'v_f = ' + v + ' m/s', '#Dt = ' + t + ' s'], draw: 'arrow' },
            { say: 'Acceleration tells you how much the velocity changes in each second. So it is the change in velocity, divided by the time.', w: 'a = [v_f - v_0 | #Dt]', c: 'b' },
            { ask: { q: 'You begin. How big is the change in velocity, in meters per second?', ans: q.v, unit: 'm/s', hint: 'Take the velocity at the end minus the velocity at the start. The start is zero.', say: 'Right. ' + f(q.v) + ' minus zero.', word: f(q.v) + ' meters per second' } },
            { say: f(q.v) + ' meters per second, gained in ' + s(q.t, q.t % 1 ? 2 : 1) + ' seconds. That is ' + s(a, 3) + ' meters per second, in every second.', box: 'a = [' + v + ' m/s - 0 | ' + t + ' s] = ' + s(a, 3) + ' m/s^2', face: 'open' },
            { say: 'How much is that? A falling stone gains 9.80 meters per second in every second. The cheetah reaches ' + pc + ' percent of that, on level ground, just by pushing with its paws.', note: '"falling:" 9.80 m/s^2 "  cheetah:" ' + pc + '%' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'pool', stop: 'distance', level: 2, title: 'Two lengths in the pool', v: { L: 25, a: 20, b: 30 },
      own: r => { const [x, a, b] = r.pick([[25, 16, 24], [25, 18, 28], [25, 20, 32], [25, 22, 34], [50, 36, 52], [50, 40, 60], [50, 44, 66], [50, 32, 48]]); return { L: x, a, b }; },
      make: q => {
        const v1 = q.L / q.a, v2 = q.L / q.b, bad = (+v1.toFixed(2) + +v2.toFixed(2)) / 2, T = q.a + q.b, v = 2 * q.L / T, l = f(q.L, 1);
        return { ask: 'A swimmer swims ' + l + ' m to the other end of the pool in ' + q.a + ' s, and back in ' + q.b + ' s. What is the average speed for both lengths together?', ans: v, unit: 'm/s', tol: .012, hint: 'Take the whole distance and the whole time.', traps: [[(v1 + v2) / 2, 'That is the average of the two speeds. But the swimmer spent more time at the slow speed. Take the whole distance over the whole time.'], [q.L / T, 'The swimmer covers the length of the pool twice.'], [v1, 'That is the first length only.'], [v2, 'That is the second length only.']],
          sketch: { w: 400, h: 175, still: 1.5, pool: p => { p.pl([[30, 60], [30, 150], [370, 150], [370, 60]]).l(8, 60, 30, 60).l(370, 60, 392, 60).c('b').wave(32, 368, 74, 2.6, 34).c('k').dim(32, 32, 368, 32, l + ' m'); },
            swim: (p, t) => { const c = q.a + q.b, u = loop(t, 6.5, .8) * c, out = u < q.a, x = out ? 58 + 280 * u / q.a : 338 - 280 * (u - q.a) / q.b, k = Math.sin(t * 5); p.at(x, 82, z => { z.o(14, 0, 7).l(7, 2, -24, 5).l(-24, 5, -38, 5 + 5 * k).l(-24, 5, -38, 7 - 5 * k).cv([[4, 2], [14, -13 + 9 * k], [27, -4 + 8 * k]]); }, 0, out ? 1 : -1, 1); },
            times: p => { p.c('g').a(92, 112, 190, 112).t(q.a + ' s', 205, 112).c('r').a(330, 134, 232, 134).t(q.b + ' s', 217, 134, { a: 'right' }); } },
          steps: [
            { say: 'A swimmer does two lengths of the pool. The first ' + f(q.L) + ' meters take ' + q.a + ' seconds. Then they turn around, and the second length takes ' + q.b + ' seconds, because they are getting tired.', draw: ['pool', 'swim', 'times'] },
            { say: 'We want the average speed. Let me try the quick way. First length: ' + f(v1, 2) + ' meters per second. Second length: ' + f(v2, 2) + '.', w: ['v_1 = [' + l + ' m | ' + q.a + ' s] = ' + f(v1, 2) + ' m/s', 'v_2 = [' + l + ' m | ' + q.b + ' s] = ' + f(v2, 2) + ' m/s'] },
            { say: 'And right in the middle between the two is ' + f(bad, 2) + ' meters per second. Finished.', w: '[' + f(v1, 2) + ' m/s + ' + f(v2, 2) + ' m/s | 2] = ' + f(bad, 2) + ' m/s', id: 'bad' },
            { ask: { q: 'Or not? I made a mistake on purpose. Can you find it?', a: 0, options: [['The slow part lasted longer, so it counts more', 'Exactly. ' + q.b + ' seconds slow, but only ' + q.a + ' seconds fast. The slow part has to count more.'], ['You divided wrong', 'The arithmetic is fine. Check it if you like. The mistake is in the idea.'], ['The two speeds need different signs', 'Signs matter for velocity. For speed, the direction doesn\u2019t count.']] } },
            { say: 'So I cross that out, and go back to what the words mean. Average speed is the whole distance, divided by the whole time.', strike: 'bad', w: '"speed" = ["distance" | "time"]', c: 'b' },
            { say: 'The whole distance is ' + f(2 * q.L) + ' meters. The whole time is ' + T + ' seconds. That gives ' + f(v, 2) + ' meters per second.', box: '"speed" = [' + f(2 * q.L, 1) + ' m | ' + T + ' s] = ' + f(v, 2) + ' m/s', face: 'open' },
            { ask: { q: 'One more thing. What is the average velocity for the whole swim?', a: 0, options: [['Zero', 'Right. They end exactly where they began.'], ['Also ' + f(v, 2) + ' m/s', 'That is the speed. For the velocity you need the displacement. Where do they end up?'], ['\u2212' + f(v, 2) + ' m/s', 'The minus sign would fit the second length alone. But where do they end up after both?']] } },
            { say: 'Average velocity only asks where you started and where you ended up. Back at the wall, the displacement is zero, so the average velocity is zero. Very tired, but zero.', w: 'v = [#Dx | #Dt] = [0 | ' + T + ' s] = 0' }
          ] };
      } },

    { id: 'tower', stop: 'falling', level: 2, title: 'The diving tower', v: { h: 10 },
      own: r => ({ h: r.pick([3, 5, 7.5, 12, 14, 16, 18, 20, 27]) }),
      make: q => {
        const g = 9.8, t = Math.sqrt(2 * q.h / g), v = g * t, h = f(q.h, 1), T = s(t, 3), in2 = s(2 * q.h / g, 3), mph = Math.round(v * 2.237);
        return { ask: 'A diver steps off a platform ' + h + ' m above the water. How fast are they when they reach the water? Ignore air resistance.', ans: v, unit: 'm/s', hint: 'First find the time in the air from \u0394*y* = \u00bd*gt*^{2}.', traps: [[t, 'That is the time in the air, in seconds. Now find the speed.'], [q.h / t, 'That is the average speed. The diver gets faster all the time, so the speed at the end is higher.'], [2 * q.h * g, 'Don\u2019t forget the square root.'], [g * q.h, 'Velocity is *g* times the time, not *g* times the height.']],
          sketch: { w: 400, h: 235, still: .55, tower: p => { p.l(70, 215, 70, 40).l(100, 215, 100, 40).l(58, 40, 168, 40).l(58, 47, 168, 47); [75, 110, 145, 180].forEach(y => p.l(70, y, 100, y)); p.c('b').wave(112, 388, 208, 3, 36).wave(130, 380, 222, 2.4, 40, 1).c('k').dim(330, 42, 330, 204, h + ' m'); },
            diver: (p, u) => { const z = Math.min(1, (u % 3.6) / 1.5), y = 40 + 158 * z * z, k = u % 3.6; if (k < 1.5) p.man(176, y, 43, { arms: [-150, 150] }); else { p.c('b'); const w = Math.min(1, (k - 1.5) * 2.2), a = 26 * Math.sin(Math.PI * Math.min(1, (k - 1.5) / 1)); if (a > 1) [-24, -10, 6, 20].forEach((d, i) => p.cv([[176 + d * .3, 204], [176 + d * w, 204 - a * (i % 2 ? 1.25 : .9)], [176 + d * 1.5 * w, 204 - a * .3]])); } } },
          steps: [
            { say: 'A diver stands ' + s(q.h, q.h % 1 ? 2 : q.h < 10 ? 1 : 2) + ' meters above the water and simply steps off. How fast do they hit the water?', draw: ['tower', 'diver'] },
            { say: 'Stepping off means: no velocity at the start. From then on gravity adds 9.80 meters per second, every second. I count down as positive.', given: ['v_0 = 0', '#Dy = ' + h + ' m', 'g = 9.80 m/s^2'] },
            { ask: { q: 'What should I find first?', a: 1, options: [['The speed, from distance divided by time', 'That works only for a steady motion. The diver gets faster all the time.'], ['The time in the air', 'Good plan. The height and g give the time, and the time gives the speed.'], ['The mass of the diver', 'Nobody needs it. Without air, everything falls the same way.']] } },
            { say: 'Starting from rest, the distance fallen is one half g t squared.', w: '#Dy = #h g t^2', c: 'b' },
            { say: 'I want the time. So I multiply by 2, divide by g, and take the square root.', w: 't = sqrt{[2 #Dy | g]}', c: 'b' },
            { say: '2 times ' + s(q.h, q.h % 1 ? 2 : q.h < 10 ? 1 : 2) + ', over 9.80, is ' + in2 + '. The square root of that is ' + T + ' seconds.', w: 't = sqrt{[2 (' + h + ' m) | 9.80 m/s^2]} = ' + T + ' s' },
            { say: 'Now the speed. In every second gravity adds 9.80 meters per second. So the speed is g times t.', w: 'v = g t', c: 'b' },
            { say: '9.80 times ' + T + ' makes ' + s(v, 3) + ' meters per second.', box: 'v = (9.80 m/s^2)(' + T + ' s) = ' + s(v, 3) + ' m/s', face: 'open' },
            { say: 'That is ' + mph + ' miles per hour. Now you see why divers go in with a narrow body, and never flat.', note: s(v, 3) + ' m/s = ' + mph + ' mi/h' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'police', stop: 'stopping', level: 3, title: 'The police car', v: { v: 25, a: 5 },
      own: r => { const [v, a] = r.pick([[18, 3], [18, 4], [20, 4], [20, 5], [21, 3], [22, 4], [22, 5], [24, 3], [24, 4], [24, 5], [26, 4], [26, 5], [27, 3], [28, 4], [28, 5], [30, 4], [30, 5]]); return { v, a }; },
      make: q => {
        const t = 2 * q.v / q.a, x = q.v * t, v = f(q.v, 1), a = f(q.a, 2), T = s(t, 3), X = s(x, 3), w = f(2 * q.v, 1);
        return { ask: 'A speeding car passes a parked police car at a steady ' + v + ' m/s. At that moment the police car starts after it with a steady ' + a + ' m/s^{2}. After what distance does it catch up?', ans: x, unit: 'm', hint: 'Both cars are at the same place at the same time: \u00bd*at*^{2} = *vt*. Find the time first.', traps: [[t, 'That is the time in seconds. How far does the speeding car get in that time?'], [q.v * q.v / q.a, 'You took the moment when both are equally fast. The police car is still behind then.'], [q.v * q.v / (2 * q.a), 'That is where the police car is when both are equally fast. It is still behind then.']],
          sketch: { w: 400, h: 175, still: 2.2, road: p => { p.l(8, 128, 392, 128).l(8, 158, 392, 158).c('s').dash(12, 143, 390, 143, 24); },
            cars: (p, u) => { const z = loop(u, 5, 1.6), k = 262, x1 = 58 + k * z, x2 = 58 + k * z * z; p.car(x2, 158, 74, { turn: z * z * 30 }).c(Math.floor(u * 1.6) % 2 ? 'r' : 'b').r4(x2 - 11, 158 - 37, 13, 6).c('k'); p.c('r').car(x1, 127, 66, { turn: z * 30 }).c('k'); },
            names: p => { p.c('r').t('v = ' + v + ' m/s, "steady"', 12, 40).c('b').t('a = ' + a + ' m/s^2, "from rest"', 12, 72).c('k'); } },
          steps: [
            { say: 'A speeding car races past a parked police car. At that very moment, the police car takes off. Where does it catch up?', draw: ['road', 'cars'] },
            { say: 'Two cars, two kinds of motion. The first one keeps a steady ' + f(q.v) + ' meters per second. The police car starts from rest, and gains ' + f(q.a) + ' meters per second in every second.', draw: 'names' },
            { ask: { q: 'A guess, before we calculate. When the police car catches up, how fast is it?', a: 2, options: [['Exactly as fast as the other car', 'At equal speed, the gap only stops growing. The police car is still behind.'], ['Slower than the other car', 'Then the gap would still be growing.'], ['Faster than the other car', 'Yes. It has to be faster to close the gap. Let\u2019s see how much faster.']] } },
            { say: 'Where is each car after a time t? The speeding car, at steady speed, is at v times t.', w: 'x_1 = v t', c: 'r' },
            { say: 'The police car starts from rest and speeds up. It is at one half a t squared.', w: 'x_2 = #h a t^2', c: 'b' },
            { say: 'Catching up means: at the same place, at the same time. So I set the two equal.', w: '#h a t^2 = v t', face: 'open' },
            { say: 'There is a t on both sides. One solution is t equals zero, but that is only the start. So I divide by t, and solve for the time.', w: '#h a t = v "  so " t = [2 v | a]' },
            { say: '2 times ' + f(q.v) + ', divided by ' + f(q.a) + ', gives ' + T + ' seconds.', w: 't = [2 (' + v + ' m/s) | ' + a + ' m/s^2] = ' + T + ' s' },
            { ask: { q: 'Your turn. How far does the speeding car get in ' + T + ' seconds?', ans: x, unit: 'm', hint: 'It drives at a steady speed. So it is velocity times time.', say: 'Right. And the police car is there, too.', word: X + ' meters' } },
            { say: 'So they meet ' + X + ' meters down the road.', box: 'x = (' + v + ' m/s)(' + T + ' s) = ' + X + ' m' },
            { say: 'Does the police car agree? One half times ' + f(q.a) + ', times ' + T + ' squared. ' + X + ' again. Good.', w: '#h (' + a + ' m/s^2)(' + T + ' s)^2 = ' + X + ' m {g:#v}' },
            { say: 'And how fast is it then? ' + f(q.a) + ' times ' + I.n(t) + ' is ' + f(2 * q.v) + ' meters per second. Exactly twice as fast as the other car. That is always so when the second car starts from rest as the first one passes, and speeds up steadily.', note: 'v_2 = a t = ' + w + ' m/s = 2 v', face: 'open' }
          ] };
      } },

    { id: 'cart', stop: 'graphs', level: 3, title: 'The camera on rails', v: { v: 3, a: 4, b: 6, c: 2, u: 1.5, d: 5 },
      own: r => { let q; do { q = { v: r.pick([2, 2.4, 3, 3.2, 4]), a: r.pick([2, 3, 4, 5]), b: r.pick([4, 5, 6, 8]), c: r.pick([1, 2, 3]), u: r.pick([1, 1.2, 1.5]), d: r.pick([3, 4, 5, 6]) }; } while (Math.abs(q.v * (q.a + q.c) / 2 - 2 * q.u * q.d) < 2 || Math.abs(q.v * (q.a + q.c) / 2 - q.u * q.d) < 1); return q; },
      make: q => {
        const A = q.a * q.v / 2, B = q.b * q.v, C = q.c * q.v / 2, D = q.d * q.u, x = A + B + C - D, end = q.a + q.b + q.c + q.d, n = k => f(k, 1), nn = k => f(k, k % 1 ? 1 : 0), X = k => 44 + 330 * k / end, Y = v => 92 - 62 * v / q.v, t1 = q.a, t2 = q.a + q.b, t3 = t2 + q.c;
        const vel = t => t < t1 ? q.v * t / t1 : t < t2 ? q.v : t < t3 ? q.v * (t3 - t) / q.c : -q.u, pos = t => { let z = 0; for (let k = 0; k < 60; k++) z += vel(t * (k + .5) / 60) * t / 60; return z; }, far = A + B + C;
        return { ask: 'A camera on a cart speeds up from rest to ' + n(q.v) + ' m/s in ' + n(q.a) + ' s, keeps this speed for ' + n(q.b) + ' s, and brakes to a stop in ' + n(q.c) + ' s. Then it rolls back at a steady ' + n(q.u) + ' m/s for ' + n(q.d) + ' s. How far from its start is it then?', ans: x, unit: 'm', hint: 'Sketch the velocity graph and cut the area into pieces. The part below the axis counts as negative.', traps: [[A + B + C + D, 'That is the distance the wheels rolled. The way back counts as negative here.'], [A + B + C, 'You left out the part where it rolls back.'], [2 * A + B + 2 * C - D, 'The two triangles count only half: ½ × time × velocity.']],
          sketch: { w: 400, h: 230, still: 5, at: { a1: [44, 34, X(t1), 90], a4: [X(t3), 94, X(end), Y(-q.u)] }, axes: p => { p.a(44, 168, 44, 12, { h: 9 }).a(30, 92, 392, 92, { h: 9 }).t('v', 58, 16, { a: 'center' }).t('t', 386, 110, { a: 'center' }); },
            graph: p => { p.c('b').pl([[X(0), Y(0)], [X(t1), Y(q.v)], [X(t2), Y(q.v)], [X(t3), Y(0)], [X(t3), Y(-q.u)], [X(end), Y(-q.u)]], false, 1.25).c('k').t(n(q.v), 39, Y(q.v), { a: 'right', s: 17 }).t('-' + n(q.u), 39, Y(-q.u), { a: 'right', s: 17 }); },
            cuts: p => { p.c('s').dash(X(t1), Y(q.v), X(t1), 92).dash(X(t2), Y(q.v), X(t2), 92).c('g').shade(X(t1) + 2, Y(q.v) + 3, X(t2) - X(t1) - 4, 92 - Y(q.v) - 5, 12).c('k').t('A_1', X(t1) - (X(t1) - 44) * .3, 76, { a: 'center', s: 18 }).t('A_2', (X(t1) + X(t2)) / 2, 62, { a: 'center', s: 20 }).t('A_3', X(t2) + (X(t3) - X(t2)) * .36, 76, { a: 'center', s: 18 }).c('r').l(X(end), Y(-q.u), X(end), 92).t('A_4', (X(t3) + X(end)) / 2, 92 + (Y(-q.u) - 92) / 2, { a: 'center', s: 18 }); },
            cart: (p, t) => { const T = loop(t, 8, 1.5) * end, w = 40 + 300 * pos(T) / far; p.l(20, 218, 390, 218); p.r4(w - 17, 196, 34, 13).o(w - 10, 213, 4.4).o(w + 10, 213, 4.4).r4(w - 8, 183, 15, 12).pl([[w + 7, 187], [w + 14, 183], [w + 14, 195], [w + 7, 191]]); if (t > 0) p.c('r').dot(X(T), Y(T > t3 && T < t3 + .05 ? 0 : vel(T)), 4.4).c('k'); } },
          steps: [
            { say: 'A film crew puts a camera on a cart. It speeds up to ' + n(q.v) + ' meters per second in ' + nn(q.a) + ' seconds, keeps that for ' + nn(q.b) + ' seconds, and brakes in ' + nn(q.c) + (q.c === 1 ? ' second.' : ' seconds.') + ' Then it rolls back at ' + n(q.u) + ' meters per second for ' + nn(q.d) + ' seconds. Where is it at the end?', draw: ['axes', 'cart'] },
            { say: 'I turn this story into a graph. The velocity goes up, stays, and comes down to zero. Then it is below zero, because the cart rolls backward.', draw: 'graph' },
            { ask: { q: 'Where in this graph can I see how far the cart went?', a: 1, options: [['In the height of the line', 'The height tells you how fast it is, not how far it went.'], ['In the area between the line and the axis', 'Yes. Velocity times time is a distance, and that is an area.'], ['In the steepness of the line', 'The steepness shows the acceleration.']] } },
            { say: 'So I cut the area into simple pieces. A triangle, a rectangle, another triangle. And one piece below the axis.', draw: 'cuts' },
            { say: 'The first triangle: one half, times ' + nn(q.a) + ' seconds, times ' + n(q.v) + ' meters per second. That is ' + f(A, 1) + ' meters.', w: 'A_1 = #h (' + n(q.a) + ' s)(' + n(q.v) + ' m/s) = ' + f(A, 1) + ' m', point: 'a1' },
            { say: 'The rectangle: ' + nn(q.b) + ' seconds times ' + n(q.v) + ' meters per second. ' + f(B, 1) + ' meters.', w: 'A_2 = (' + n(q.b) + ' s)(' + n(q.v) + ' m/s) = ' + f(B, 1) + ' m' },
            { ask: { q: 'You do the braking part: a triangle with ' + nn(q.c) + (q.c === 1 ? ' second' : ' seconds') + ' and ' + n(q.v) + ' meters per second. How many meters?', ans: C, unit: 'm', hint: 'One half times the time times the velocity.', say: 'Right.', word: f(C, 1) + ' meters' } },
            { say: 'One half again, because it is a triangle. ' + f(C, 1) + ' meters.', w: 'A_3 = #h (' + n(q.c) + ' s)(' + n(q.v) + ' m/s) = ' + f(C, 1) + ' m' },
            { say: 'The last piece lies below the axis. There the cart moves backward. So this area counts as negative.', w: 'A_4 = -(' + n(q.d) + ' s)(' + n(q.u) + ' m/s) = -' + f(D, 1) + ' m', c: 'r', point: 'a4' },
            { say: 'Now I add them up, with their signs. That gives ' + f(x, 1) + ' meters.', box: '#Dx = (' + f(A, 1) + ' + ' + f(B, 1) + ' + ' + f(C, 1) + ' - ' + f(D, 1) + ') m = ' + f(x, 1) + ' m' },
            { say: 'The cart ends up ' + f(x, 1) + ' meters from where it started. But its wheels rolled farther, ' + f(A + B + C + D, 1) + ' meters. For the distance, every piece counts as positive.', note: '"distance:" ' + f(far, 1) + ' + ' + f(D, 1) + ' = ' + f(far + D, 1) + ' m', face: 'open' }
          ] };
      } }
  ];
})();
