/* Chapter 6, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const RAD = Math.PI / 180, TAU = 2 * Math.PI, glide = u => u - Math.sin(TAU * u) / TAU;

  /* ---- the penguins: their line turns around the flag at 52, 122 and is seen from the side and a little from above ---- */
  const AM = 25 * RAD, ice = (r, a) => [52 + 58 * r * Math.cos(a), 122 - 19.7 * r * Math.sin(a)];
  /* the feet at x, y. back: seen from behind. l, r: the ends of the two flippers */
  const penguin = (p, x, y, back, l, r) => { p.at(x, y, z => {
    z.cv([[0, -2], [-10, -4], [-14.5, -14], [-15.5, -26], [-12.5, -38], [-10.5, -47], [-5, -53.5], [0, -54.5], [5, -53.5], [10.5, -47], [12.5, -38], [15.5, -26], [14.5, -14], [10, -4]], true);
    if (back) { z.w(.55); [-8.4, -5, -1.6, 1.8, 5.2, 8.6].forEach((k, i) => z.cv([[k * .6, -48 + Math.abs(k) * .5], [k * 1.15, -30], [k, -8 - i % 2 * 3]])); z.w(1).cv([[-4, -5], [0, 1], [4, -5]], false, .9).c('o').l(-9, -1.4, -5, -1.4, 1.2).l(5, -1.4, 9, -1.4, 1.2).c('k'); } else z.cv([[0, -7], [-8, -10], [-10.5, -20], [-9.5, -31], [-5.5, -38.5], [0, -36], [5.5, -38.5], [9.5, -31], [10.5, -20], [8, -10]], true, .7).dot(-4.4, -45.5, 1.7).dot(4.4, -45.5, 1.7).c('o').pl([[-3.6, -42.2], [0, -43.6], [3.6, -42.2], [0, -38.4]], true, .9).el(-6.5, -1.6, 4.6, 2, .9).el(6.5, -1.6, 4.6, 2, .9).c('k');
    z.c('s').l(-11.5, 2.4, -1.5, 2.4, .9).l(1.5, 2.4, 11.5, 2.4, .9).c('k'); });
    [[-1, l], [1, r]].forEach(([k, e]) => p.cv([[x + 12 * k, y - 39], [(x + 12 * k + e[0]) / 2 + .5 * k, (y - 37.5 + e[1]) / 2 - 2.2], e, [(x + 14.6 * k + e[0]) / 2, (y - 29 + e[1]) / 2 + 1], [x + 14.8 * k, y - 29]], false, .9)); };

  /* ---- the cow: a real free flight around the center of the Moon at 200, 212, from the ground to the ground. hop(u): place and slope, u = 0..1 ---- */
  const MR = 98, MX = 200, MY = 212, TOP = 2600 / 1740, A0 = 58 * RAD, EX = (TOP - 1) / (TOP - Math.cos(A0)), far = a => MR * TOP * (1 - EX) / (1 - EX * Math.cos(a)), FLY = (() => { const l = [[0, -A0]]; for (let i = 0; i < 80; i++) { const a = -A0 + A0 * (i + .5) / 40; l.push([l[i][0] + far(a) * far(a), -A0 + A0 * (i + 1) / 40]); } const n = l[80][0]; return l.map(q => [q[0] / n, q[1]]); })();
  const when = u => { let i = 1; while (i < 80 && FLY[i][0] < u) i++; const [a, b] = [FLY[i - 1], FLY[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); }, spot = a => [MX + far(a) * Math.sin(a), MY - far(a) * Math.cos(a)];
  const cow = z => { z.cv([[-21, -31], [-6, -34], [11, -33], [20, -30], [22, -22], [17, -13], [0, -11.5], [-15, -12.5], [-23, -20]], true)
    .cv([[19, -31], [24, -39], [31, -42.5], [38, -39], [44, -31]], false).cv([[22, -22], [28, -21], [35, -23]], false).c('r').el(41, -26.5, 6, 5.4, .9).dot(39.4, -27.5, .9).dot(43.4, -27.8, .9).c('k').cv([[38, -23.4], [40.5, -22.4], [43.4, -23.4]], false, .7).dot(33, -34.5, 1.8)
    .cv([[26, -40], [18, -43.5], [16, -39], [22, -36.5]], false, .9).cv([[28.5, -42.3], [27.5, -47.5], [30.5, -50]], false, .9).cv([[34, -41.8], [35, -47], [38.5, -48.6]], false, .9)
    .cv([[-22, -28], [-32, -33], [-37, -28], [-42, -32]], false, .9).l(-42, -32, -46, -30, .8).l(-42, -32, -45, -35, .8);
    [[14, -14, 27, -8, 38, -8.5], [9, -12.5, 21, -4, 31, -2.5], [-17, -14, -29, -9, -40, -11.5], [-12, -12.5, -23, -5, -33, -5.5]].forEach(([a, b, c, d, e, f]) => z.cv([[a, b], [c, d], [e, f]], false).l(e, f, e + (e > 0 ? 3.4 : -3.4), f + .6, 1.9));
    z.c('o').cv([[-13, -32], [-4, -32.5], [-3, -25], [-9, -21.5], [-15, -25]], true, .8).shade(-13, -31, 9, 8, 3.4).cv([[6, -21], [13, -23], [16, -18], [11, -14], [5, -16]], true, .8).shade(7, -21, 7, 6, 3.4).c('r').cv([[-8, -11.8], [-7, -6.8], [-1, -6.6], [0, -11.5]], false, .8).c('k'); };

  /* ---- the yo-yo: the hand at 150, 107. It is slower at the top than at the bottom, as in a real circle. swing(t): the angle from the top ---- */
  const HX = 150, HY = 107, HR = 78, TURN = 3.4, SPIN = (() => { const l = [0], n = 180; for (let i = 0; i < n; i++) l.push(l[i] + 1 / Math.sqrt(36 + 2 * 9.8 * .9 * (1 - Math.cos(TAU * (i + .5) / n)))); return l.map(q => q / l[n]); })(), swing = t => { const u = (t / TURN) % 1; let i = 1; while (i < 180 && SPIN[i] < u) i++; return TAU * (i - 1 + (u - SPIN[i - 1]) / (SPIN[i] - SPIN[i - 1])) / 180; };

  L.catches['chapter-6'] = [
    { id: 'penguins', level: 1, title: 'Penguins on the ice',
      ask: 'Five penguins skate in a straight line, flipper in flipper, and the whole line turns around a flag. The inner penguin is 2.00 m from the flag and moves at 1.50 m/s. The outer penguin is 5.00 m from the flag. How fast does the outer penguin move?',
      sketch: { w: 400, h: 208, still: 2.6, rink: p => { p.l(52, 124, 52, 40, 1.3).c('r').cv([[53, 41], [64, 45], [74, 41], [85, 46]]).l(85, 46, 84, 64).cv([[84, 64], [74, 59], [64, 63], [53, 59]]).c('k').cv([[38, 126], [44, 121], [52, 119.5], [60, 121], [66, 126]]).c('s').l(8, 30, 28, 29, .7).l(104, 24, 136, 21, .7).l(196, 12, 232, 9, .7).l(362, 24, 390, 21, .7).l(12, 104, 34, 106, .7).l(10, 156, 36, 160, .7).l(24, 184, 66, 191, .7).l(364, 122, 392, 120, .7).c('k'); },
        line: (p, t) => { const T = 4.4, R = 1.3, q = t % (2 * (T + R)), go = q < T ? glide(q / T) : q < T + R ? 1 : q < 2 * T + R ? 1 - glide((q - T - R) / T) : 0, back = q > T + R / 2 && q < 2 * T + 1.5 * R, a = AM - 2 * AM * go, at = [2, 2.75, 3.5, 4.25, 5].map(r => ice(r, a)), hand = i => i < 0 ? [at[0][0] - 23, at[0][1] - 33] : i > 3 ? [at[4][0] + 24, at[4][1] - 38 - 5 * Math.sin(3 * t)] : [(at[i][0] + at[i + 1][0]) / 2, (at[i][1] + at[i + 1][1]) / 2 - 29];
          p.c('o').cv([[53, 89], [(53 + hand(-1)[0]) / 2, (89 + hand(-1)[1]) / 2 + 3], hand(-1)], false, .9).c('k'); at.forEach(([x, y], i) => penguin(p, x, y, back, hand(i - 1), hand(i))); p.c('b').t('1', at[0][0], at[0][1] - 67, { a: 'center', s: 19 }).t('2', at[4][0], at[4][1] - 67, { a: 'center', s: 19 }).c('k'); },
        dist: p => { const d = (r, k, n, s) => { const [x, y] = ice(r, -AM); p.dim(52, 122 + k, x, y + k, n, { s: 18, side: s }); }; p.c('g'); d(2, 15, 'r_1', -1); d(5, 30, 'r_2', 1); p.c('k'); },
        way: p => { p.c('v'); [[2, 5], [5, 12]].forEach(([r, n]) => { for (let i = 0; i < n; i++) p.add([0, .3, .6].map(j => { const [x, y] = ice(r, AM - 2 * AM * (i + j) / (n - .4)); return [x, y + 3]; }), 1.2); }); p.c('k'); } },
      steps: [
        { say: 'Five penguins skate in a straight line, flipper in flipper. The whole line turns around a flag. How fast is the outer penguin?', draw: ['rink', 'line'] },
        { say: 'What do we know? The inner penguin is 2 meters from the flag and moves at 1.5 meters per second. The outer one is 5 meters from the flag.', given: ['r_1 = 2.00 m', 'v_1 = 1.50 m/s', 'r_2 = 5.00 m'], draw: 'dist' },
        { say: 'Omega, the angular velocity, is the speed divided by the distance from the flag. For the inner penguin, that is 0.75 radians per second.', w: '#w = [v_1 | r_1] = [1.50 m/s | 2.00 m] = 0.750 rad/s', fine: 'No, that line is right. Omega tells how quickly the line turns.' },
        { say: 'The line stays straight. Nobody gets ahead, and nobody falls behind. So the outer penguin is as fast as the inner one.', w: 'v_2 = v_1' }
      ],
      after: [
        { say: 'So the outer penguin moves at 1.5 meters per second, too.', box: 'v_2 = 1.50 m/s' },
        { say: 'It has a much longer way around, and still it arrives at the same time. A remarkable bird.', note: '"longer way, same speed, same time"' }
      ],
      hint: 'How far does each of the two get in one full turn?',
      caught: 'You see everything. This is the line.',
      fix: [
        ['v_2 = r_2 #w', 'Right. The whole line has the same omega. But farther out, the same turn is a longer way.'],
        ['v_2 = #w', 'Omega tells how quickly the line turns. The speed also depends on the distance from the flag.'],
        ['v_2 = [r_1 | r_2] v_1', 'Then the outer penguin would be the slowest one. But it has the longest way.']
      ],
      right: [
        { say: '5 times 0.75 is 3.75. So the outer penguin moves at 3.75 meters per second.', box: 'v_2 = r_2 #w = (5.00 m)(0.750 rad/s) = 3.75 m/s', face: 'open', draw: 'way' },
        { say: 'In the same time, its way is two and a half times as long. The penguins share omega, but not the speed.', note: '"the same "#w", but not the same v"' }
      ],
      check: ['What is the same for both?', 'When something turns as one piece, all of its points have the same angular velocity. The points farther out are faster.'],
      tell: { model: 'Both penguins turn with the same angular velocity, but they do not have the same speed. The outer one covers a longer path in the same time, so it is faster. When something turns, I would compare how far each point gets in one full turn.',
        keys: ['The angular velocity is the same for both, but farther out the speed is greater', 'A way to notice it, for example comparing the two paths in one full turn'] } },

    { id: 'candy', level: 2, title: 'The cotton candy machine',
      ask: 'In a cotton candy machine, a small drum turns 3,000 times a minute. Melted sugar sits at the wall of the drum, 0.0600 m from the middle. How big is the acceleration of the sugar?',
      sketch: { w: 400, h: 208, still: .5, cart: p => { p.ground(8, 236, 196).r4(62, 132, 148, 44).l(54, 130, 218, 130, 1.4).o(88, 186, 9.5).dot(88, 186, 2).o(184, 186, 9.5).dot(184, 186, 2).c('v').t('"Cotton Candy"', 136, 154, { a: 'center', s: 21 }).c('k').l(64, 129, 64, 31).l(208, 129, 208, 31).c('r').pl([[52, 29], [68, 8], [204, 8], [220, 29]], true); for (let i = 0; i < 8; i++) { p.arc(62.5 + 21 * i, 29, 10.5, Math.PI, 0, .9, 8); if (i) p.l(52 + 21 * i, 29, 68 + 17 * i, 8, .7); } p.c('k').cv([[72, 98], [79, 114], [94, 128]]).cv([[178, 128], [193, 114], [200, 98]]).el(136, 98, 64, 9); },
        man: p => p.man(36, 196, 124, { arms: [-20, 96], step: .5 }),
        spin: (p, t) => { p.el(136, 84, 16, 3.4).l(120, 84, 120, 102).l(152, 84, 152, 102).arc(136, 102, 16, .1, Math.PI - .1, .8, 3.4); for (let i = 0; i < 9; i++) { const a = 5 * t + i * TAU / 9; if (Math.cos(a) > .12) p.dot(136 + 16 * Math.sin(a), 93 + 3 * Math.cos(a), 1.3); } p.c('r'); for (let i = 0; i < 5; i++) { const a = 2.1 * t + i * TAU / 5; p.cv([0, 1, 2, 3, 4].map(j => { const b = a - j * .3, r = 20 + 9 * j; return [136 + r * Math.sin(b), 95 + r * .125 * Math.cos(b)]; }), false, .5); } p.c('k'); },
        candy: (p, t) => { p.c('o').pl([[73, 99], [99, 78], [106, 88]], true).c('r'); const q = (r, k) => [113 + r * Math.cos(k), 69 + r * .94 * Math.sin(k)], w = .5 * t; p.add(Array.from({ length: 73 }, (_, i) => { const k = i * TAU / 72; return q(18.5 + 5.6 * Math.sqrt(Math.abs(Math.sin(4.5 * k))), k + w); }), .9); [[14, .4, .5], [7, 2.6, .8], [15, 3.4, .45], [8, 5.2, .7], [14, 1.9, .4]].forEach(([r, k, d]) => p.cv([0, 1, 2, 3].map(j => q(r, w + k + j * d)), false, .7)); p.c('k'); },
        above: p => { p.c('s').t('"from above"', 312, 20, { a: 'center', s: 17 }).c('k').o(312, 114, 60, 1.3).o(312, 114, 7).c('g').dim(312, 114, 372, 114, 'r', { side: 1, s: 19 }).c('k'); },
        sugar: (p, t) => { const at = (r, b) => [312 + r * Math.cos(b), 114 - r * Math.sin(b)], a = 1.7 * t + 2; for (let i = 0; i < 12; i++) { const b = a + .26 + i * TAU / 12, [x, y] = at(56.5, b), [u, v] = at(63.5, b); p.l(x, y, u, v, .8); } const [x, y] = at(53, a); p.c('r').o(x, y, 4.6, 1.5).dot(x, y, 2.6).c('k'); },
        threads: (p, t) => { p.c('r'); for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + .5 + .5 * t, k = Math.cos(b), n = Math.sin(b), at = s => [312 + 63 * k - s * n - s * s * .004 * k, 114 - 63 * n - s * k + s * s * .004 * n]; p.cv([at(0), at(9), at(18), at(26)], false, .7); } p.c('k'); } },
      steps: [
        { say: 'Cotton candy is sugar that flies out of a small, fast drum. How big is the acceleration of the sugar at the wall?', draw: ['cart', 'spin', 'man', 'candy'] },
        { say: 'The drum turns 3,000 times in a minute, and the sugar is 0.06 meters from the middle.', given: ['3,000 "turns per minute"', 'r = 0.0600 m'], draw: ['above', 'sugar'] },
        { say: 'First omega, the angular velocity. 3,000 turns in 60 seconds, that is 50 in every second.', w: '#w = [3,000 | 60.0 s] = 50.0 rad/s' }
      ],
      after: [
        { say: 'For the acceleration toward the middle, I square omega and multiply by the radius.', w: 'a_c = r #w^2', c: 'b', fine: 'No, that line is right. It is the centripetal acceleration.' },
        { say: '50 squared is 2,500. Times 0.06, that is 150 meters per second squared.', box: 'a_c = (0.0600 m)(50.0 rad/s)^2 = 150 m/s^2' },
        { say: 'That is about 15 times g. The sugar does not complain.', note: '"about 15 times g"' }
      ],
      hint: 'Think of one full turn. How big is that angle?',
      caught: 'Fair enough. That line does not hold.',
      fix: [
        ['#w = 3,000 * [2 #p | 60.0 s]', 'Right. Omega counts radians, and one full turn has 2 pi of them.'],
        ['#w = 3,000 * [#p | 60.0 s]', 'Pi radians are only half a turn.'],
        ['#w = (3,000)(60.0 s)', 'Then the drum would turn more in one second than in a whole minute.']
      ],
      right: [
        { say: '3,000 times 2 pi, divided by 60. That is 314 radians per second.', w: '#w = 3,000 * [2 #p | 60.0 s] = 314 rad/s' },
        { say: '314 squared, times 0.06. The acceleration is 5,920 meters per second squared.', box: 'a_c = (0.0600 m)(314 rad/s)^2 = 5,920 m/s^2', face: 'open' },
        { say: 'That is about 600 times g. Where the wall has tiny holes, the sugar flies out in thin threads.', draw: 'threads' },
        { say: 'One turn is about 6 radians. So omega is about 6 times the turns per second.', note: '1 "turn" = 2 #p "rad" ~= 6.28 "rad"' }
      ],
      check: ['Turns or radians?', 'Omega counts radians. One full turn is 2\u03c0 radians, so about six of them.'],
      tell: { model: 'The drum makes 50 turns in a second, but that is not 50.0 rad/s. Each turn has 2\u03c0 radians, so omega is about six times that number. In my own work, I would write \u201cturns\u201d or \u201cradians\u201d next to the number before I use it.',
        keys: ['One full turn is 2\u03c0 radians, so the turns have to be multiplied by 2\u03c0', 'A way to notice it, for example asking whether a number counts turns or radians'] } },

    { id: 'cow', level: 2, title: 'The cow over the Moon',
      ask: 'In an old song for children, a cow jumps over the Moon. The highest point of the jump is 860 km above the ground of the Moon. How big is *g* up there? The Moon has a radius of 1,740 km, and for the Moon, *GM* = 4.90 \u00d7 10^{12} N\u00b7m^{2}/kg.',
      sketch: { w: 400, h: 218, still: 2.8, moon: p => { p.arc(MX, MY, MR, -Math.PI, 0, 1.3).c('s').el(147, 158, 14, 8.5, .8).el(232, 146, 11, 6.5, .8).el(240, 188, 17, 10, .8).el(272, 166, 9, 6, .8).el(130, 190, 9, 7, .8).el(168, 129, 7, 3.6, .8).el(162, 192, 11, 7, .8).c('k'); [[24, 40], [62, 92], [92, 26], [30, 150], [306, 24], [372, 58], [344, 112], [384, 160], [140, 60]].forEach(([x, y], i) => i % 3 ? p.dot(x, y, 1.6) : p.c('o').l(x - 4, y, x + 4, y, .8).l(x, y - 4, x, y + 4, .8).c('k')); p.c('s'); for (let i = 0; i < 26; i++) { const a = -A0 + 2 * A0 * i / 26, b = a + .55 * 2 * A0 / 26; p.add([spot(a), spot((a + b) / 2), spot(b)], .6); } p.c('k'); },
        cow: (p, t) => { const T = 5.6, R = 1.2, q = t % (2 * (T + R)), back = q > T + R / 2 && q < 2 * T + 1.5 * R, k = q % (T + R), u = .05 + .9 * Math.min(1, k / T), a = when(u), [x, y] = spot(a), [x1, y1] = spot(a + .01), [x0, y0] = spot(a - .01), s = Math.atan2(y1 - y0, x1 - x0); if (back) p.at(2 * MX - x, y, z => z.at(0, 0, cow, 0, -.92, .92), -s); else p.at(x, y, cow, s, .92); },
        high: p => { p.c('g').dim(MX, MY - MR, MX, MY - MR * TOP, 'h', { side: 1, s: 19 }).c('k'); },
        center: p => { p.c('g').dot(MX, MY - 2, 3).dim(MX, MY - 4, MX, MY - MR, 'R', { side: 1, s: 19 }).a(MX - 15, MY - 2, MX - 15, MY - MR * TOP, { w: 1.5 }).l(MX - 15, MY - 2, MX - 3, MY - 2, .7).t('r', MX - 32, MY - 62, { s: 21 }).c('k'); } },
      steps: [
        { say: 'In an old song for children, a cow jumps over the Moon. How big is g at the highest point?', draw: ['moon', 'cow'] },
        { say: 'What do we know? At the top, the cow is 860 kilometers above the ground. We also know the radius of the Moon, and big G times its mass.', given: ['h = 860 km', 'R = 1,740 km', 'G M = 4.90 * 10^{12} N#.m^2/kg'], draw: 'high' },
        { say: 'The weight of the cow up there, m g, is the pull of the Moon. That is Newton\u2019s law of gravitation.', w: 'm g = G [m M | r^2]', c: 'b', fine: 'No, that line is right. The pull of the Moon is the weight of the cow.' },
        { say: 'The mass of the cow is on both sides, so I cross it out.', w: 'g = [G M | r^2]', c: 'b', fine: 'No, that line is right. For a mouse, g would be the same.' },
        { say: 'Now the distance. The cow is 860 kilometers up. That is 8.6 times 10 to the 5 meters.', w: 'r = 860 km = 8.60 * 10^5 m' }
      ],
      after: [
        { say: 'I divide by the square of that. So g is 6.63 meters per second squared.', box: 'g = [4.90 * 10^{12} N#.m^2/kg | (8.60 * 10^5 m)^2] = 6.63 m/s^2' },
        { say: 'On the ground of the Moon, g is only 1.62. So the higher the cow jumps, the heavier it gets.', note: '"on the ground: "1.62 m/s^2', fine: 'No, that line is right. That is g on the ground of the Moon.' }
      ],
      hint: 'In Newton\u2019s law of gravitation, where does the distance start?',
      caught: 'And I thought that nobody was looking.',
      fix: [
        ['r = R + h', 'Right. The distance starts at the center of the Moon. So I have to add the radius.'],
        ['r = R', 'Then the cow would still stand on the ground.'],
        ['r = R - h', 'That is a place deep inside the Moon. The cow is outside.']
      ],
      right: [
        { say: '1,740 plus 860 is 2,600 kilometers. That is 2.6 times 10 to the 6 meters.', w: 'r = 1,740 km + 860 km = 2,600 km = 2.60 * 10^6 m', draw: 'center' },
        { say: 'Now g is 0.725 meters per second squared.', box: 'g = [4.90 * 10^{12} N#.m^2/kg | (2.60 * 10^6 m)^2] = 0.725 m/s^2', face: 'open' },
        { say: 'Now it fits. Farther out, gravity is weaker than on the ground. If your g grows on the way up, check the distance.', note: '"farther out: a smaller" g' }
      ],
      check: ['Measure from the center', 'In the law of gravitation, the distance starts at the center of the planet or moon, not at the ground.'],
      tell: { model: 'The 860 km is only the height above the ground. For gravity, the distance is measured from the center of the Moon, so the professor should have added the radius. I would check the answer at the end: farther out, *g* has to be smaller than on the ground.',
        keys: ['The distance starts at the center of the Moon, so its radius has to be added', 'A way to notice it, for example checking that *g* gets smaller on the way up'] } },

    { id: 'yoyo', level: 3, title: 'Around the world',
      ask: 'You swing a yo-yo on a light string in a big upright circle, and your hand stays in the middle. The circle has a radius of 0.900 m, and the yo-yo has a mass of 0.0500 kg. At the top, it moves at 6.00 m/s. How hard does the string pull on the yo-yo there?',
      sketch: { w: 400, h: 216, still: 0, yard: p => { p.ground(8, 392, 206); },
        man: p => p.man(HX - 42.4, 205, 141, { arms: [-16, 80], step: .45 }),
        yoyo: (p, t) => { p.c('s'); for (let i = 0; i < 40; i++) { const a = i * TAU / 40; p.add([0, 1, 2].map(j => [HX + HR * Math.sin(a + j * .042), HY - HR * Math.cos(a + j * .042)]), .5); } const a = -swing(t), x = HX + HR * Math.sin(a), y = HY - HR * Math.cos(a);
          /* the string passes behind the head: the part inside of the circle 107.6, 81.6 is not drawn */
          const dx = (x - HX) / HR, dy = (y - HY) / HR, ex = HX - 107.6, ey = HY - 81.6, b = ex * dx + ey * dy, D = b * b - ex * ex - ey * ey + 19.5 * 19.5, cut = D > 0 && b < 0 ? [-b - Math.sqrt(D), -b + Math.sqrt(D)] : null, line = (u, v) => p.l(HX + u * dx, HY + u * dy, HX + v * dx, HY + v * dy, .9); p.c('k'); if (cut) { line(0, cut[0]); line(cut[1], HR); } else line(0, HR);
          p.c('r').o(x, y, 9.5, 1.3).o(x, y, 3.6, .9);
          /* the dog follows it with its eyes */
          p.c('o').at(322, 205, z => { z.cv([[9, -37], [16, -27], [21, -13], [20, -3], [11, 0]]).cv([[-5, -33], [-8, -20], [-7, -9], [-7, -.5], [-13, -.5]]).cv([[1, -21], [1, -9], [0, -.5], [-5, -.5]]).cv([[19, -13], [10, -16], [5, -7], [8, -.5], [18, -.5]], false, .9).cv([[20, -4], [29, -7], [33 + 4 * Math.sin(9 * t), -17]], false, 1.2); z.at(2, -42, h => { h.cv([[9, -6], [2, -12], [-7, -10], [-12, -4], [-20, -3], [-22, 2], [-14, 6], [-4, 8], [6, 6]], false).cv([[4, -10], [12, -8], [15, 3], [10, 8], [5, -1]], true, .9).c('k').dot(-5.5, -3.8, 1.7).dot(-21, -2, 2.5).cv([[-18, 4.6], [-12, 4.4], [-8.5, 1]], false, .7).c('o'); }, .85 * Math.atan2(163 - y, 324 - x)); }).c('k'); },
        names: p => { p.c('g').dim(HX + 2, HY, HX + HR, HY, 'r', { side: 1, s: 19 }).c('b').a(HX - 14, HY - HR, HX - 62, HY - HR, { w: 1.4 }).t('v', HX - 40, HY - HR - 15, { a: 'center' }).c('k'); },
        both: p => { p.c('s').t('"at the top"', 292, 14, { a: 'center', s: 17 }).c('r').o(292, 38, 9.5, 1.3).o(292, 38, 3.6, .9).c('b').a(286, 48, 286, 97, { w: 1.5 }).t('F', 270, 74, { a: 'center' }).c('r').a(299, 48, 299, 64, { w: 1.5, h: 9 }).t('m g', 309, 58).c('k'); } },
      steps: [
        { say: 'This trick with a yo-yo is called around the world. How hard does the string pull at the top of the circle?', draw: ['yard', 'man', 'yoyo'] },
        { say: 'I know the mass of the yo-yo, the radius of the circle, and the speed at the top.', given: ['m = 0.0500 kg', 'r = 0.900 m', 'v = 6.00 m/s'], draw: 'names' },
        { say: 'At the top, the net force toward the middle has to be m v squared, divided by r.', w: 'F_c = m [v^2 | r]', c: 'b', fine: 'No, that line is right. Without this net force, the yo-yo would fly straight on.' },
        { say: '6 squared is 36. With the mass and the radius, that is 2 newtons.', w: 'F_c = (0.0500 kg) [(6.00 m/s)^2 | 0.900 m] = 2.00 N', fine: 'No, that line is right. I squared the speed, and I divided by the radius.' },
        { say: 'The yo-yo also has a weight. That is 0.49 newtons.', w: 'm g = (0.0500 kg)(9.80 m/s^2) = 0.490 N', fine: 'No, that line is right. The weight is mass times g.' },
        { say: 'So the string has two jobs. It keeps the yo-yo on the circle, and it carries the weight. I add the two.', w: 'F = F_c + m g' }
      ],
      after: [
        { say: '2 plus 0.49 is 2.49. So the string pulls with 2.49 newtons.', box: 'F = 2.00 N + 0.490 N = 2.49 N' },
        { say: 'Up there, the yo-yo is above the hand. So this string carries it from below. It is a special string.', note: '"a string that carries from below"' }
      ],
      hint: 'The yo-yo is at the top. Which way is the middle of the circle?',
      caught: 'Caught in the act. That line is wrong.',
      fix: [
        ['F + m g = F_c', 'Right. At the top, both forces point to the middle. Together, they are the net force.'],
        ['F = F_c', 'Then the yo-yo would have no weight. But the Earth pulls on it at the top, too.'],
        ['F = m g', 'That is for a yo-yo that hangs still. This one goes around in a circle.']
      ],
      right: [
        { say: 'So the string has to add only what is missing. 2 minus 0.49 is 1.51 newtons.', box: 'F = 2.00 N - 0.490 N = 1.51 N', face: 'open', draw: 'both' },
        { say: 'At the lowest point, my line would be right. There, the weight points away from the middle. At the top, it helps.', note: '"top: the weight helps"' }
      ],
      check: ['Does it point to the middle?', 'On a circle, forces that point to the middle count as plus. Forces that point away from it count as minus.'],
      tell: { model: 'The professor added the weight, but at the top, the weight helps the string. Both forces point to the middle of the circle, so together they are the net force, and the string has to pull less. I would draw both forces and mark where the middle is.',
        keys: ['At the top, the weight points to the middle, so the string has to pull less', 'A way to notice it, for example asking which forces point to the middle'] } }
  ];
})();
