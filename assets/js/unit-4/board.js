/* Unit 4 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, G = 9.8, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /* a thing that rolls along a curve without friction: pts from left to right, y down; gives the place after each moment of the ride */
  const ride = (pts, slow) => { const c = I.smooth(pts), way = [0], time = [0]; for (let i = 1; i < c.length; i++) { const d = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]), v = 16 + 13 * Math.sqrt(Math.max(0, (c[i][1] + c[i - 1][1]) / 2 - c[0][1])) * (slow || 1); way.push(way[i - 1] + d); time.push(time[i - 1] + d / v); } const end = time[time.length - 1]; return { end, at: t => { let i = 1; while (i < c.length - 1 && time[i] < t) i++; const k = lim((t - time[i - 1]) / (time[i] - time[i - 1] || 1), 0, 1); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k, Math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0])]; } }; };

  const HILLS = [[20, 46], [46, 46], [84, 90], [130, 172], [176, 172], [216, 122], [240, 104], [264, 122], [306, 176], [346, 180], [380, 180]], CAR = ride(HILLS), SLIDE = [[52, 34], [84, 38], [112, 66], [150, 112], [196, 142], [250, 150], [292, 152]], KID = ride(SLIDE, .62);

  L.boards['unit-4'] = [
    /* ---------- easy ---------- */
    { id: 'boxes', stop: 'work', level: 1, title: 'Lift it, then push it', v: { m: 20, h: 1.5, F: 60, d: 6 },
      own: r => { let q; do q = { m: r.pick([10, 12, 15, 18, 25]), h: r.pick([1, 1.2, 1.5]), F: r.pick([40, 50, 70, 80]), d: r.pick([4, 5, 6, 8]) }; while (Math.abs(q.m * G * q.h - q.F * q.d) < 25); return q; },
      make: q => {
        const w = q.m * G, A = w * q.h, B = q.F * q.d, W = A + B, h = f(q.h, 2), d = f(q.d, 2), Fp = f(q.F, 1), more = B > A;
        return { ask: 'You lift a box with a mass of ' + f(q.m, 1) + ' kg straight up onto a truck bed ' + h + ' m above the ground. Then you push it ' + d + ' m to the front, with ' + Fp + ' N. How much work is that altogether?', ans: W, unit: 'J', hint: 'Work is force times distance. To lift the box slowly, you need a force as big as its weight.', traps: [[A, 'That is only the lift. Add the work of the push.'], [B, 'That is only the push. Add the work of the lift.'], [q.m * q.h + B, 'For the lift you need the weight in newtons, not the mass: multiply by 9.80.'], [(w + q.F) * (q.h + q.d), 'Work out the two parts one at a time. Each force has its own distance.']],
          sketch: { w: 400, h: 205, still: 3.1, truck: p => { p.ground(8, 392, 184).r4(128, 108, 200, 8).pl([[328, 116], [328, 60], [362, 60], [384, 92], [386, 150], [328, 150]]).pl([[336, 68], [358, 68], [372, 92], [336, 92]], true, .8).l(128, 116, 128, 150).l(128, 150, 328, 150).o(172, 168, 15).o(172, 168, 5).o(346, 168, 15).o(346, 168, 5); },
            work: (p, t) => { const k = t % 7, up = lim(k / 2.2, 0, 1), go = lim((k - 2.7) / 3, 0, 1), x = 92 + 48 * lim((k - 2.2) / .5, 0, 1) + 144 * go, y = 184 - 76 * up; if (k < 2.7) p.man(74, 183, 86, { arms: up > .5 ? [128 + 20 * up, 136 + 20 * up] : [50 + 90 * up, 56 + 90 * up] }); else p.man(Math.min(x - 30, 260), 107, 70, { arms: [70, 76], step: go < 1 && t ? go * 14 : .5 }); p.c('o').box(x, y - 34, 40, 34).l(x, y - 34, x + 40, y, .6).c('k'); },
            sizes: p => { p.dim(22, 184, 22, 108, h + ' m', { s: 18 }).dim(140, 24, 322, 24, d + ' m', { s: 18 }); } },
          steps: [
            { say: 'You lift a box with a mass of ' + q.m + ' kilograms onto a truck. Then you push it to the front. How much work is that altogether?', draw: ['truck', 'work', 'sizes'] },
            { say: 'Work is force times distance, as long as you push in the direction of the motion.', w: 'W = F d', c: 'b' },
            { say: 'First the lift. To raise the box slowly, you have to pull as hard as its weight. That is ' + q.m + ' times 9.80, so ' + s(w, 3) + ' newtons.', w: 'F_1 = m g = (' + f(q.m, 1) + ' kg)(9.80 m/s^2) = ' + s(w, 3) + ' N' },
            { say: 'And it goes up by ' + q.h + ' meters. So the lift takes ' + s(A, 3) + ' joules.', w: 'W_1 = (' + s(w, 3) + ' N)(' + h + ' m) = ' + s(A, 3) + ' J' },
            { ask: { q: 'Now you push the box along the floor of the truck. How much work does gravity do on it there?', a: 1, options: [['As much as before', 'Gravity still pulls. But which way does the box move now?'], ['None', 'Right. Gravity pulls down, and the box moves sideways. That is a right angle, so gravity does no work.'], ['Some, because the box is heavy', 'Heavy or not, look at the directions. Gravity pulls down. Which way does the box move?']] } },
            { say: 'Only your push counts. ' + q.F + ' newtons, over ' + s(q.d, 1) + ' meters.', w: 'W_2 = (' + Fp + ' N)(' + d + ' m) = ' + f(B) + ' J' },
            { say: 'Together that is ' + s(W, 3) + ' joules.', box: 'W = ' + s(A, 3) + ' J + ' + f(B) + ' J = ' + s(W, 3) + ' J', face: 'open' },
            { say: more ? 'The push needed less force than the lift. Still, it was more work, because the distance was longer.' : 'The lift was short, but it was more work than the push, because it needed so much more force.', note: more ? '"small force, long distance"' : '"big force, short distance"' }
          ] };
      } },

    { id: 'rope', stop: 'power', level: 1, title: 'Climb the rope', v: { m: 64, h: 5, t: 8 },
      own: r => ({ m: r.pick([50, 55, 60, 70, 75, 80]), h: r.pick([4, 5, 6]), t: r.pick([6, 8, 10, 12]) }),
      make: q => {
        const W = q.m * G * q.h, P = W / q.t, n = Math.round(P / 20), m = f(q.m, 1), h = s(q.h, 3), t = s(q.t, 3);
        return { ask: 'A student with a mass of ' + m + ' kg climbs ' + h + ' m up a rope in ' + t + ' s. What is their average power against gravity?', ans: P, unit: 'W', hint: 'First the work: weight times height. Then divide by the time.', traps: [[W, 'That is the work in joules. Now divide it by the time.'], [W * q.t, 'You multiplied by the time. Power is work divided by time.'], [q.m * q.h / q.t, 'You left out *g*. The weight is mass times 9.80 m/s^{2}.']],
          sketch: { w: 400, h: 225, still: 2.4, gym: p => { p.ground(60, 340, 206).l(110, 14, 290, 14, 1.8).l(200, 14, 200, 190).cv([[200, 190], [197, 197], [204, 200]]).dim(286, 14, 286, 204, h + ' m').r4(150, 197, 100, 8); },
            who: (p, t) => { const u = loop(t, 5, 1), y = 196 - 112 * u, k = Math.sin(t * 7); p.man(181, y, 70, { arms: [138 + 8 * k, 154 - 8 * k], step: .7 + .25 * k }); }, watch: p => { p.o(78, 60, 27).l(78, 33, 78, 26, 2).l(78, 60, 78, 42).l(78, 60, 91, 66).t(t + ' s', 78, 104, { a: 'center' }); } },
          steps: [
            { say: 'A student climbs up a rope, ' + q.h + ' meters in ' + q.t + ' seconds. How much power is that?', draw: ['gym', 'who', 'watch'], given: ['m = ' + m + ' kg', 'h = ' + h + ' m', 't = ' + t + ' s'] },
            { say: 'First the work. The student lifts their own weight, m g, up by the height h.', w: 'W = m g h', c: 'b' },
            { say: q.m + ' times 9.80 times ' + q.h + '. That is ' + f(W) + ' joules.', w: 'W = (' + m + ' kg)(9.80 m/s^2)(' + h + ' m) = ' + f(W) + ' J' },
            { ask: { q: 'Another student has the same mass, but takes twice as long. What is different?', a: 1, options: [['The work', 'The same mass goes up by the same height. So the work is the same.'], ['The power', 'Right. The work is the same, but it is spread over more time. So the power is only half.'], ['Both', 'The same mass goes up by the same height. Which of the two depends on the time?']] } },
            { say: 'Power is work divided by time.', w: 'P = [W | t]', c: 'b' },
            { say: f(W) + ' joules in ' + q.t + ' seconds. That makes ' + f(P) + ' joules in every second, or ' + f(P) + ' watts.', box: 'P = [' + f(W) + ' J | ' + t + ' s] = ' + f(P) + ' W', face: 'open' },
            { say: 'Is that a lot? A fast phone charger uses 20 watts. So this is enough power for about ' + n + ' phone chargers. But try to keep that up for an hour.', note: f(P) + ' W / (20 W) ~= ' + n }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'pitch', stop: 'motion', level: 2, title: 'The fastball', v: { v: 42, d: 1.7 },
      own: r => ({ v: r.pick([28, 30, 32, 34, 36, 38, 40, 44]), d: r.pick([1.5, 1.6, 1.8, 1.9]) }),
      make: q => {
        const m = .145, K = .5 * m * q.v * q.v, F = K / q.d, v = f(q.v, 1), d = f(q.d, 2), bad = .5 * m * q.v, mph = Math.round(q.v * 2.237);
        return { ask: 'A pitcher throws a baseball with a mass of 0.145 kg at ' + v + ' m/s. The hand pushes it along a path of ' + d + ' m. How strong is the average push?', ans: F, unit: 'N', hint: 'The work of the hand becomes the kinetic energy of the ball: *Fd* = \u00bd*mv*^{2}.', traps: [[K, 'That is the kinetic energy in joules. Now divide it by the distance.'], [bad / q.d, 'The speed has to be squared.'], [2 * F, 'The one half is missing: KE = \u00bd*mv*^{2}.'], [K * q.d, 'You multiplied. The force is the work divided by the distance.']],
          sketch: { w: 400, h: 185, still: .45, field: p => { p.ground(8, 392, 166).cv([[60, 164], [84, 153], [128, 153], [152, 164]]); p.man(352, 165, 78, { face: -1, arms: [70, 88] }).cv([[318, 92], [310, 100], [312, 112], [322, 112]]); },
            pitch: (p, t0) => { const k = t0 % 3.2, u = lim(k / .55, 0, 1), a = 215 - 160 * u * u, r = a * Math.PI / 180, go = lim((k - .55) / .75, 0, 1), hx = 106 + Math.sin(r) * 48, hy = 86 + Math.cos(r) * 48; p.o(106, 58, 12).l(106, 70, 102, 116).pl([[102, 116], [86, 138], [72, 153], [82, 153]]).pl([[102, 116], [124, 134], [134, 154], [144, 154]]).l(105, 82, 84, 100).cv([[105, 82], [105 + Math.sin(r) * 26 + 3, 84 + Math.cos(r) * 26], [hx, hy]]); const e = 55 * Math.PI / 180, x0 = 106 + Math.sin(e) * 48, y0 = 86 + Math.cos(e) * 48; const x = go ? x0 + (314 - x0) * go : hx, y = go ? y0 + (102 - y0) * go - 14 * Math.sin(Math.PI * go) : hy; p.c('r').o(x, y, 5.6).c('k'); },
            path: p => { p.c('b').arc(106, 86, 62, 3.75, 7.0, .8).c('b').t('d = ' + d + ' m', 218, 44, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'A pitcher throws a fastball. ' + q.v + ' meters per second, that is ' + mph + ' miles per hour. The hand pushes the ball along a path of ' + s(q.d, 2) + ' meters. How hard does it push?', draw: ['field', 'pitch', 'path'], given: ['m = 0.145 kg', 'v = ' + v + ' m/s'] },
            { say: 'The hand does work on the ball. And all of this work becomes kinetic energy.', w: 'F d = #h m v^2', c: 'b' },
            { say: 'So first the kinetic energy. One half, times 0.145, times ' + q.v + '. That is ' + s(bad, 3) + ' joules.', w: '#h (0.145 kg)(' + v + ' m/s) = ' + s(bad, 3) + ' J', id: 'bad', bad: 1 },
            { ask: { q: 'Stop. I made a mistake on purpose. Do you see it?', a: 0, options: [['The speed has to be squared', 'Exactly. I forgot the square. And that makes an enormous difference.'], ['The mass has to be in grams', 'For joules we need kilograms. So 0.145 is right. Compare my line with the formula above it.'], ['The one half does not belong there', 'It does. Compare my line with the formula above it, symbol by symbol.']] } },
            { say: 'Kilograms times meters per second is not even joules. So the units could have warned me. Once more, with the square: ' + s(K, 4) + ' joules.', strike: 'bad', w: '"KE" = #h (0.145 kg)(' + v + ' m/s)^2 = ' + s(K, 4) + ' J' },
            { say: 'Now I divide by the distance, and I get the force.', w: 'F = ["KE" | d]', c: 'b' },
            { say: s(K, 4) + ' joules over ' + s(q.d, 2) + ' meters. ' + s(F, 3) + ' newtons.', box: 'F = [' + s(K, 4) + ' J | ' + d + ' m] = ' + s(F, 3) + ' N', face: 'open' },
            { say: 'That does not sound like much. But the ball weighs only 1.4 newtons. The hand pushes about ' + Math.round(F / 1.421) + ' times as hard as that.', note: s(F, 3) + ' N / (1.42 N) ~= ' + Math.round(F / 1.421) }
          ] };
      } },

    { id: 'coaster', stop: 'coaster', level: 2, title: 'Over the second hill', v: { a: 35, b: 20 },
      own: r => { let q; do q = { a: r.pick([28, 30, 32, 38, 40, 45, 50]), b: r.pick([10, 12, 15, 18, 22, 24]) }; while (Math.abs(q.a - 2 * q.b) < 2 || q.a - q.b < 6); return q; },
      make: q => {
        const h = q.a - q.b, v = Math.sqrt(2 * G * h), a = f(q.a, 1), b = f(q.b, 1);
        return { ask: 'A roller coaster car starts from rest at a height of ' + a + ' m. How fast is it on top of the next hill, which is ' + b + ' m high? Ignore friction.', ans: v, unit: 'm/s', hint: 'What it lost in height, it has gained in kinetic energy. Take the difference of the two heights.', traps: [[Math.sqrt(2 * G * q.a), 'That is the speed at the very bottom. On the second hill it is still ' + b + ' m above the ground.'], [Math.sqrt(2 * G * q.b), 'You took the height of the second hill. What counts is how far the car has come down.'], [2 * G * h, 'Don\u2019t forget the square root.']],
          sketch: { w: 400, h: 205, still: 2.8, track: p => { p.ground(8, 392, 190).cv(HILLS, false, 1.3); [[96, 108], [346, 180]].forEach(([x, y]) => p.l(x, y + 3, x, 189, .7)); }, sizes: p => { p.c('g').dim(24, 50, 24, 188, a + ' m', { s: 18 }).c('b').dim(240, 110, 240, 188, '').t(b + ' m', 247, 177, { s: 18 }).c('k'); },
            car: (p, t) => { const [x, y, r] = CAR.at((t % (CAR.end + .9))); p.at(x, y, z => { z.c('r').r4(-18, -20, 36, 13).c('k').o(-10, -4, 3.6).o(10, -4, 3.6); [-8, 8].forEach(m => z.o(m, -27, 4.2).l(m - 4, -22, m - 8, -36, .8).l(m + 4, -22, m + 8, -36, .8)); }, r); }, drop: p => { p.c('o').dash(60, 46, 288, 46).a(276, 48, 276, 102, { w: 1.2 }).t(f(h, 1) + ' m', 288, 74, { s: 19 }).c('k'); } },
          steps: [
            { say: 'A roller coaster car starts from rest, up here at ' + q.a + ' meters. Then comes a valley, and then a hill ' + q.b + ' meters high. How fast is the car on top of it?', draw: ['track', 'car', 'sizes'] },
            { say: 'Without friction, kinetic energy plus potential energy stays the same. At the start the car is at rest, so all of its energy is potential energy.', w: 'm g h_1 = #h m v^2 + m g h_2', c: 'b' },
            { ask: { q: 'I don\u2019t know the mass of the car. What do I do?', a: 2, options: [['Guess a number', 'You don\u2019t have to. Look at all three parts of the equation. What do they have in common?'], ['Give up', 'Never. Look at all three parts of the equation. What do they have in common?'], ['Cross it out, it is in every part', 'Right. Without friction, a full car and an empty car are equally fast.']] } },
            { say: 'So the mass is gone. I bring both heights to one side, and I multiply by 2, because of the one half. Only the difference counts: how far the car has come down.', draw: 'drop', w: 'v^2 = 2 g (h_1 - h_2)', c: 'b' },
            { say: 'From ' + q.a + ' down to ' + q.b + ' meters. That is a drop of ' + h + ' meters. The valley in between does not matter at all.', w: 'h_1 - h_2 = ' + a + ' m - ' + b + ' m = ' + f(h, 1) + ' m' },
            { say: 'Put it in and take the square root. ' + s(v, 3) + ' meters per second, or ' + Math.round(v * 2.237) + ' miles per hour.', box: 'v = sqrt{2 (9.80 m/s^2)(' + f(h, 1) + ' m)} = ' + s(v, 3) + ' m/s', face: 'open' },
            { ask: { q: 'Could the car also get over a hill ' + (q.a + 1) + ' meters high?', a: 0, options: [['No, never', 'Right. It would need more energy than it had at the start. That is why the first hill is usually the highest.'], ['Yes, if the valley is deep enough', 'The valley makes it fast, but the energy goes back into height on the way up. How much did it have at the start?'], ['Yes, if the car is light enough', 'The mass cancels, remember? How much energy did it have at the start?']] } }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'slide', stop: 'losses', level: 3, title: 'The water slide', v: { m: 60, h: 8, v: 9, L: 25 },
      own: r => { const [h, v] = r.pick([[6, 7], [6, 8.5], [8, 8], [8, 10], [10, 11], [12, 12], [5, 6]]); return { m: r.pick([50, 60, 70, 80]), h, v, L: r.pick([20, 25, 30, 40]) }; },
      make: q => {
        const P = q.m * G * q.h, K = .5 * q.m * q.v * q.v, H = P - K, F = H / q.L, pc = Math.round(100 * H / P), h = s(q.h, 3), v = s(q.v, 3), l = f(q.L, 1), m = f(q.m, 1);
        return { ask: 'A person with a mass of ' + m + ' kg starts from rest at the top of a water slide, ' + h + ' m high and ' + l + ' m long. At the bottom they have a speed of ' + v + ' m/s. How big is the average friction force?', ans: F, unit: 'N', hint: 'Compare the energy at the top with the energy at the bottom. What is missing went into heat, and heat = friction force \u00d7 distance.', traps: [[H, 'That is the heat in joules. Divide it by the length of the slide.'], [H / q.h, 'Friction acts along the whole slide, so divide by its length, not by its height.'], [P / q.L, 'Not all of the energy turned into heat. The person is still moving at the bottom.'], [K / q.L, 'You divided the kinetic energy by the length. The heat is the energy that is missing at the bottom.']],
          sketch: { w: 400, h: 205, still: 2.6, slide: p => { p.l(30, 190, 30, 26).l(56, 190, 56, 36).l(24, 36, 60, 36).cv(SLIDE, false, 1.4); for (let y = 60; y < 190; y += 26) p.l(30, y, 56, y, .8); [[150, 114], [196, 144]].forEach(([x, y]) => p.l(x, y, x, 190, .8)); p.l(8, 190, 286, 190).c('b').wave(294, 394, 168, 2.6, 26).wave(300, 392, 184, 2, 30).c('k').dim(12, 190, 12, 38, '').t(h + ' m', 70, 14, { s: 18 }); },
            kid: (p, t) => { const T = KID.end, k = t % (T + 1.6), [x, y, r] = KID.at(Math.min(k, T)); if (k < T) p.at(x, y - 3, z => { z.o(-7, -25, 6.4).l(-6, -18, -2, -3).pl([[-2, -3], [12, -5], [23, 0]]).l(-5, -14, -14, -25).l(-5, -14, 8, -22); }, r * .8); else { const u = (k - T) / 1.6, a = 34 * Math.sin(Math.PI * Math.min(1, u * 1.4)); p.o(330, 160 + 6 * Math.sin(k * 6), 6.4); if (a > 1) { p.c('b'); [-26, -10, 8, 24].forEach((d, i) => p.cv([[316 + d * .3, 166], [316 + d, 166 - a * (i % 2 ? 1.2 : .85)], [316 + d * 1.6, 166 - a * .2]])); p.c('k'); } } },
            fr: p => { p.c('r').a(214, 112, 160, 82, { w: 1.3 }).t('f = ?', 214, 84, { a: 'center' }).c('k').t(l + ' m "long"', 268, 128, { a: 'center', s: 18 }); } },
          steps: [
            { say: 'A person slides down a water slide. It is ' + q.h + ' meters high and ' + q.L + ' meters long. At the bottom, they shoot into the pool at ' + q.v + ' meters per second. How strong was the friction?', draw: ['slide', 'kid', 'fr'], given: ['m = ' + m + ' kg', 'v = ' + v + ' m/s'] },
            { say: 'I keep track of the energy, like a bank keeps track of money. At the top there is only potential energy.', w: '"PE" = m g h = (' + m + ' kg)(9.80 m/s^2)(' + h + ' m) = ' + f(P) + ' J' },
            { ask: { q: 'You do the bottom. How big is the kinetic energy there, in joules?', ans: K, unit: 'J', hint: 'One half, times the mass, times the speed squared.', word: f(K) + ' joules', say: 'Right.' } },
            { say: 'One half, times ' + q.m + ', times ' + q.v + ' squared.', w: '"KE" = #h (' + m + ' kg)(' + v + ' m/s)^2 = ' + f(K) + ' J' },
            { ask: { q: 'At the top there were ' + f(P) + ' joules. Now there are ' + f(K) + '. Where is the rest?', a: 2, options: [['It is gone', 'Energy never disappears. It only changes its form.'], ['In the height of the person', 'The person is at the bottom now. No height is left.'], ['It has turned into heat', 'Right. The slide, the water and the swimsuit are a little warmer now.']] } },
            { say: 'So the heat is the difference: ' + f(H) + ' joules.', w: '"heat" = ' + f(P) + ' J - ' + f(K) + ' J = ' + f(H) + ' J' },
            { say: 'And heat from friction is the friction force times the distance along the slide. So I divide by the length.', w: 'f = ["heat" | d]', c: 'b' },
            { say: f(H) + ' joules over ' + q.L + ' meters. On average, friction pulled back with ' + s(F, 3) + ' newtons.', box: 'f = [' + f(H) + ' J | ' + l + ' m] = ' + s(F, 3) + ' N', face: 'open' },
            { say: 'About ' + pc + ' percent of the energy turned into heat. Without the water on the slide it would be a lot more, and it would not be fun.', note: '[' + f(H) + ' J | ' + f(P) + ' J] ~= ' + pc + '%' }
          ] };
      } },

    { id: 'roof', stop: 'sources', level: 3, title: 'How many solar panels?', v: { E: 30, P: 400, h: 4.5 },
      own: r => { let q, n; do { q = { E: r.pick([18, 20, 24, 28, 32, 36, 40]), P: r.pick([350, 400, 450, 500]), h: r.pick([4, 4.5, 5, 5.5]) }; n = q.E / (q.P / 1000 * q.h * .8); } while (n % 1 < .15 || n % 1 > .92); return q; },
      make: q => {
        const k = q.P / 1000, e = k * q.h, u = e * .8, n = q.E / u, N = Math.ceil(n), A = N * 2;
        return { ask: 'A house uses ' + f(q.E, 1) + ' kWh of electric energy a day. One solar panel gives ' + q.P + ' W in full sun, and a day has as much sunlight as ' + f(q.h, 1) + ' h of full sun. Only 80% of the energy arrives in the house. How many panels does it need?', ans: N, abs: +(N - n + .06).toFixed(3), unit: 'panels', hint: 'How many kWh does one panel bring into the house in a day? Then see how often that fits into ' + f(q.E, 1) + ' kWh.', traps: [[q.E / e, 'You left out the losses. Only 80% of the energy arrives in the house.'], [q.E / (e / .8), 'You divided by 0.80. The losses make the energy smaller, so multiply.'], [q.E / k, 'You left out the hours of sunshine.']].filter(z => Math.abs(z[0] - N) > N - n + .1).concat([[N - 1, 'That is a little too few. You can\u2019t buy a part of a panel, so round up.']]),
          sketch: { w: 400, h: 215, still: 1, house: p => { p.sun(52, 44, 17).pl([[118, 200], [118, 118]]).pl([[338, 200], [338, 118]]).pl([[96, 122], [150, 38], [306, 38], [360, 122], [96, 122]]).r4(142, 142, 44, 34).l(164, 142, 164, 176, .7).l(142, 159, 186, 159, .7).r4(252, 146, 36, 54).ground(60, 392, 200); },
            panels: p => { p.c('b'); const c = Math.ceil(N / 3), X = (i, j) => [152 - 14.5 * j + (i / c) * (152 + 29 * j) + 1, 46 + j * 22]; for (let i = 0; i < N; i++) { const j = Math.floor(i / c), k = i % c; p.pl([X(k, j), X(k + 1, j), X(k + 1, j + 1), X(k, j + 1)], true, .8); } p.c('k'); },
            rays: (p, t) => { p.c('o'); for (let i = 0; i < 4; i++) { const u = ((t * .5 + i * .27) % 1), x0 = 78, y0 = 50 + i * 5, x1 = 152 - i * 12, y1 = 58 + i * 18; p.a(x0 + (x1 - x0) * u * .6, y0 + (y1 - y0) * u * .6, x0 + (x1 - x0) * (u * .6 + .34), y0 + (y1 - y0) * (u * .6 + .34), { h: 7 }); } p.c('k'); } },
          steps: [
            { say: 'A family wants to put solar panels on the roof. The house uses ' + q.E + ' kilowatt hours a day. How many panels do they need?', draw: ['house', 'rays'], given: ['E = ' + f(q.E, 1) + ' kWh "a day"', 'P = ' + q.P + ' W "each"', 't = ' + f(q.h, 1) + ' h "of full sun"'] },
            { say: 'The sun is not strong all day. But over the whole day we get as much energy as from ' + s(q.h, q.h % 1 ? 2 : 1) + ' hours of full sun. Energy is power times time.', w: 'E = P t', c: 'b' },
            { say: 'For kilowatt hours I need kilowatts. ' + q.P + ' watts is ' + s(k, k * 100 % 10 ? 2 : 1) + ' kilowatts. So one panel makes ' + s(e, 3) + ' kilowatt hours a day.', w: 'E_1 = (' + f(k, 3) + ' kW)(' + f(q.h, 1) + ' h) = ' + s(e, 3) + ' kWh' },
            { ask: { q: 'On the way into the house, 20 percent gets lost as heat. How many kilowatt hours arrive from one panel?', ans: u, unit: 'kWh', hint: 'If 20 percent gets lost, 80 percent is left. Multiply by 0.80.', word: s(u, 3) + ' kilowatt hours', say: 'Right. 80 percent is left.' } },
            { say: 'I write it down. ' + s(u, 3) + ' kilowatt hours from each panel.', w: '0.80 * ' + s(e, 3) + ' kWh = ' + s(u, 3) + ' kWh' },
            { say: 'How many times does that fit into ' + q.E + '? ' + s(n, 3) + ' times.', w: 'N = [' + f(q.E, 1) + ' kWh | ' + s(u, 3) + ' kWh] = ' + s(n, 3) },
            { ask: { q: 'You can\u2019t buy a part of a panel. How many do they buy?', a: 1, options: [[String(N - 1), 'That is a little too few. Then the house would not get enough.'], [String(N), 'Right. Here we always round up, whatever the digit is.'], ['It does not matter', 'With one panel too few, the house would not get enough.']] } },
            { say: 'So they buy ' + N + ' panels.', box: 'N = ' + N + ' panels', draw: 'panels', face: 'open' },
            { say: 'One panel covers about 2 square meters. So all of them cover ' + A + ' square meters. That fits on many roofs. But at night they give nothing, so the family also needs a battery, or the power grid.', note: N + ' * 2.0 m^2 = ' + A + ' m^2' }
          ] };
      } }
  ];
})();
