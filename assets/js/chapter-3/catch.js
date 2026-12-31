/* Chapter 3, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, R = Math.PI / 180, TOUCH = 'No, that line is right. The cosine goes with the part that touches the angle.', lim = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => { const x = lim(u, 0, 1); return x * x * (3 - 2 * x); };

  /* ---- the warehouse from above: 10.5 px for a meter, the way goes from S over two corners to E ---- */
  const S = [84, 184], A = [147, 184], B = [147, 58], E = [178.5, 58];
  /* a shelf with boxes in it */
  const shelf = (p, x, y, w, h) => { const up = h > w, n = Math.floor((up ? h : w) / 21), r = I.seed('shelf' + x + y); p.c('s').r4(x, y, w, h, .9); for (let i = 0; i < n; i++) { const k = 11 + 6 * r(), c = (i + .5) * (up ? h : w) / n, a = up ? x + w / 2 : x + c, b = up ? y + c : y + h / 2; if (r() < .12) continue; p.c('koos'[Math.floor(r() * 4)]).r4(a - k / 2, b - k / 2, k, k, .7).l(a, b - k / 2, a, b + k / 2, .5); } p.c('k'); };
  /* the robot from above, it looks to the right. On its back is a parcel */
  const robot = z => { z.c('k'); [-12, 12].forEach(y => z.l(-9, y, -3, y, 2.2).l(4, y, 10, y, 2.2)); z.cv([[-12, -10], [8, -10], [14, -6], [14, 6], [8, 10], [-12, 10]], true, 1.3).c('o').r4(-9, -7, 14, 14, 1.1).l(-2, -7, -2, 7, .7).l(-9, 0, 5, 0, .7).c('b').dot(10, -4, 2).dot(10, 4, 2).c('k'); };

  /* a T-shirt, its middle at 0,0 */
  const shirt = (z, c) => z.c(c).pl([[-4, -9], [-9, -9], [-16, -3], [-12, 3], [-9, 1], [-9, 11], [9, 11], [9, 1], [12, 3], [16, -3], [9, -9], [4, -9]], false, 1.3).cv([[-4, -9], [0, -5.5], [4, -9]], false, 1.1).c('k');
  /* its way from the tube (88, 123) to the top row, u from 0 to 1. To scale: 15.3 m are 113 px, so the feet of the top row are 4 m above the tube */
  const fly = u => { const x = 212 * u; return [88 + x, 123 - 1.732 * x + .00666 * x * x]; };

  /* a dog that sits, its paws at 0,0, it looks to the right. a: how the head is turned, w: the tail */
  const dog = (z, a, w) => { z.c('o').cv([[7, -58], [-7, -47], [-21, -28], [-30, -10], [-24, 0], [-8, 0]]).cv([[24, -50], [25, -34], [20, -18], [20, -1], [29, -1]]).pl([[11, -20], [11, -1], [20, -1]]).cv([[-8, 0], [3, -3], [5, -14], [-4, -22], [-15, -21]], false, .9).cv([[-28, -5], [-41, -9], [-49, -20 - w], [-48, -31 - w]], false, 1.7).at(16, -58, h => { h.cv([[-9, -2], [-11, -14], [-2, -24], [10, -24], [18, -16], [32, -12], [37, -6], [31, 1], [16, 2], [6, 6], [-6, 5]]).cv([[-2, -22], [-11, -16], [-15, -2], [-9, 5], [-3, -3], [0, -14]], true, 1.1).c('k').dot(35, -9, 3.2).dot(12, -15, 2).c('o').cv([[31, 1], [23, -1], [18, -4]], false, .8).c('r').cv([[24, 1], [27, 10], [20, 10], [19, 2]], false, 1).c('k'); }, a); };

  /* a kangaroo with a joey in its pouch, it looks to the right. 0,0 is the ground under it. s: 0 on the ground, 1 in the middle of the hop */
  const roo = (z, s, a) => z.at(0, -38, q => q.at(0, 38, k => {
    k.c('o').cv([[-19, -40], [-42, -31], [-64, -23 - 5 * s], [-88, -25 - 12 * s]]).cv([[-15, -23], [-40, -20], [-64, -16 - 4 * s], [-88, -25 - 12 * s]]).cv([[-19, -40], [-10, -53], [5, -63], [18, -70], [25, -78]]).cv([[25, -78], [30, -86], [40, -86], [50, -79], [55, -74], [49, -69], [38, -69], [32, -65], [28, -56]]).cv([[29, -85], [23, -97], [28, -104], [34, -88]], false, 1).cv([[34, -88], [33, -102], [40, -105], [40, -87]], false, 1).cv([[28, -56], [26, -51]]).cv([[11, -28], [7, -25]]).cv([[26, -62], [34, -62], [39, -56]], false, 1.2)
      .cv([[-19, -34], [-9, -43], [5, -38], [9, -26], [-1, -17], [-14, -19], [-19, -34]]).c('k').dot(41, -79, 1.8).dot(54, -75, 2).c('o').cv([[52, -70], [46, -71]], false, .7);
    k.cv([[17, -44], [29, -40], [28, -32], [19, -28], [11, -28]], false, 1.2).cv([[21, -42], [21, -48], [27, -50], [35, -46], [34, -43], [29, -41]], false, 1).cv([[22, -48], [19, -55], [22, -57], [25, -50]], false, .9).cv([[26, -50], [26, -58], [29, -58], [29, -50]], false, .9).c('k').dot(28.5, -46.4, 1.1).dot(34.6, -45, 1.2);
    const an = [-9 - 11 * s, -9 - 2 * s], to = [16 - 14 * s, -1 + 4 * s]; k.c('o').l(5, -22, an[0], an[1], 1.4).pl([an, [an[0] - 2, an[1] + 5], to, [to[0] - 5, to[1] - 4], an], false, 1.2).c('k'); }), a);

  L.catches['chapter-3'] = [
    { id: 'robot', level: 1, title: 'The robot in the warehouse',
      ask: 'A robot drives along the shelves of a warehouse. It drives 6.00 m east, then 12.0 m north, and then 3.00 m east. How far is it from its start now, in a straight line?',
      sketch: { w: 400, h: 216, still: 7,
        house: p => { shelf(p, 94, 82, 36, 80); shelf(p, 94, 10, 292, 24); [82, 124, 166].forEach(y => shelf(p, 226, y, 160, 26)); shelf(p, 14, 10, 24, 102); p.c('s').a(62, 86, 62, 52, { w: 1.2, h: 9 }).t('"N"', 62, 38, { a: 'center', s: 18 }).c('k'); },
        robot: (p, t) => { const z = t % 8.4, u1 = ease(z / 1.6), u2 = ease((z - 2) / 2.7), u3 = ease((z - 5.1) / 1.1), a = -90 * ease((z - 1.55) / .5) + 90 * ease((z - 4.65) / .5), P = [S[0] + 63 * u1 + 31.5 * u3, S[1] - 126 * u2]; p.c('b').dot(S[0], S[1], 3.4); if (u1 > .02) p.dash(S[0], S[1], u2 > 0 ? A[0] : P[0], S[1], 9); if (u2 > .02) p.dash(A[0], A[1], A[0], u3 > 0 ? B[1] : P[1], 9); if (u3 > .05) p.dash(B[0], B[1], P[0], B[1], 9); p.c('k').at(P[0], P[1], robot, a * R); },
        names: p => { p.c('b').t('"start"', 65, 184, { a: 'right', s: 18 }).t('6.00 m', 118, 205, { a: 'center', s: 18 }).t('12.0 m', 165, 122, { s: 18 }).t('3.00 m', 200, 58, { s: 18 }).c('k'); },
        line: p => { p.c('g').l(S[0], S[1], E[0] - 13, E[1] + 17.4, 1.8).t('d', 112, 172, { a: 'center', s: 20 }).c('s').dash(84, 178, 84, 60, 8).dash(86, 58, 140, 58, 8).c('g').t('y', 74, 128, { a: 'center', s: 19 }).t('x', 116, 45, { a: 'center', s: 19 }).c('s').pl([[84, 68], [94, 68], [94, 58]], false, .8).c('k'); } },
      steps: [
        { say: 'A robot drives around the shelves of a warehouse. How far is it from its start now, in a straight line?', draw: ['house', 'robot'] },
        { say: 'It drives 6 meters east, then 12 meters north, and then 3 meters east.', given: ['x_1 = 6.00 m "east"', 'y = 12.0 m "north"', 'x_2 = 3.00 m "east"'], draw: 'names' },
        { say: 'First I put the two parts to the east together. 6 plus 3 is 9 meters.', w: 'x = 6.00 m + 3.00 m = 9.00 m', fine: 'No, that line is right. Both of these parts point east, so I can add them.' },
        { say: 'Then I add the 12 meters to the north. All together, that is its distance from the start.', w: 'd = x + y' }
      ],
      after: [
        { say: '9 plus 12 is 21. So the robot is 21 meters from its start.', box: 'd = 9.00 m + 12.0 m = 21.0 m' },
        { say: 'That is exactly as long as its whole path. So there is no shortcut. Poor robot.', note: '"no shortcut"' }
      ],
      hint: 'Imagine a straight line from the start to the robot. Is it as long as the way around?',
      caught: 'You found it. Now help me to fix it.',
      fix: [
        ['d = sqrt{x^2 + y^2}', 'Right. East and north make a right angle. So the straight line is the long side of a right triangle.'],
        ['d = y - x', 'That works for two arrows in opposite directions. But east is not the opposite of north.'],
        ['d = x^2 + y^2', 'Almost. But that comes out in square meters. The square root is missing.']
      ],
      right: [
        { say: '9 squared is 81, and 12 squared is 144. Together, that is 225.', w: 'x^2 + y^2 = 81.0 m^2 + 144 m^2 = 225 m^2', draw: 'line' },
        { say: 'The square root of 225 is 15. So the robot is 15 meters from its start.', box: 'd = sqrt{225 m^2} = 15.0 m', face: 'open' },
        { say: 'The straight line is always the shortest. I can add two arrows like numbers only when they point in the same direction.', note: '"straight: 15.0 m,  around: 21.0 m"' }
      ],
      check: ['Arrows are not numbers', 'Draw them first. The straight line is never longer than the way around. It is equally long only when all the arrows point in the same direction.'],
      tell: { model: 'East and north make a right angle, so you cannot add them like plain numbers. The straight line is the long side of a right triangle, and Pythagoras gives its length. I would draw the arrows and check that my answer is shorter than the whole path.',
        keys: ['East and north are at a right angle, so the distance comes from a right triangle', 'A way to notice it, for example drawing the arrows and the straight line'] } },

    { id: 'shirt', level: 2, title: 'A T-shirt for the top row',
      ask: 'At a basketball game, the mascot shoots a T-shirt into the crowd. It leaves the tube at 20.0 m/s, at 60.0\u00b0 above the ground. How high does it get above the end of the tube? Leave out the air.',
      sketch: { w: 400, h: 222, still: 1.9,
        hall: p => { p.l(8, 208, 176, 208, 1.3); const st = [[176, 208]]; for (let k = 0; k < 5; k++) st.push([176 + 27 * k, 208 - 23 * (k + 1)], [203 + 27 * k + (k === 4 ? 81 : 0), 208 - 23 * (k + 1)]); p.pl(st, false, 1.2).l(392, 93, 392, 208, 1.2).l(176, 208, 392, 208, 1.2).c('o').o(140, 198, 9.5).c('k').cv([[131, 195], [140, 199], [149, 196]], false, .7).cv([[137, 189], [141, 198], [138, 207]], false, .7).cv([[132, 203], [136, 198], [133, 192]], false, .7).cv([[147, 191], [144, 197], [147, 204]], false, .7); },
        bear: (p, t) => { const n = 1.4 * Math.sin(t * 2.2); p.c('o').man(46, 207, 84, { arms: [37.1, 70.1], step: .6 }).o(37.2, 126.4, 4.6).o(54.8, 126.4, 4.6).c('k').dot(46.2, 134.3, 1.7).at(62.7, 167.1, z => { z.r4(-12, -9, 62, 18, 1.4).l(42, -9, 42, 9, .8).l(-6, -9, -6, 9, .8).at(54 + n, 0, y => shirt(y, 'r'), 90 * R, .62); }, -60 * R); },
        crowd: (p, t) => { [[190, 185, 'b'], [217, 162, 'g'], [244, 139, 'v'], [271, 116, 'k'], [300, 93, 'r'], [329, 93, 'b'], [356, 93, 'g'], [382, 93, 'v']].forEach(([x, y, c], i) => { const a = i === 4 ? 128 : 28 + 100 * Math.max(0, Math.sin(t * 2.6 - i * .75)); p.c(c).man(x, y, 36, { arms: [-a, a] }).dot(x - 1.4, y - 32, .9).dot(x + 1.8, y - 32, .9); }); p.c('k'); },
        angle: p => { p.c('b').a(93, 114, 117, 72.5, { w: 1.6 }).t('v', 121, 90, { s: 21 }).c('s').dash(60, 172, 120, 172, 8).c('b').arc(60, 172, 40, 0, -60 * R, .9).t('#t', 111, 153, { a: 'center', s: 18 }).c('k'); },
        flight: (p, t) => { const u = Math.min(1, (t % 4.2) / 2.8); p.c('s'); for (let i = 0; i < 26; i++) { const a = fly(i / 26), b = fly((i + .55) / 26); p.add([a, b], .7); } p.c('g').dim(218, 123, 218, 11, 'h', { s: 20 }).c('s').dash(94, 123, 212, 123, 8).c('k'); const [x, y] = fly(u); p.at(x, y, z => shirt(z, 'r'), 6.28 * u, .95); } },
      steps: [
        { say: 'At a basketball game, the mascot shoots a T-shirt into the crowd. How high does it get?', draw: ['hall', 'crowd', 'bear'] },
        { say: 'It leaves the tube at 20 meters per second, at 60 degrees above the ground. And I leave out the air.', given: ['v = 20.0 m/s', '#t = 60.0#o'], draw: 'angle' },
        { say: 'Only a part of this velocity points up. And for a part, I take the cosine. That is 10 meters per second.', w: 'v_y = (20.0 m/s) cos 60.0#o = 10.0 m/s' }
      ],
      after: [
        { say: 'This upward part decides how high the T-shirt gets.', w: 'h = [v_y^2 | 2 g]', c: 'b', fine: 'No, that line is right. At this height, the upward part of the velocity has become zero.' },
        { say: '10 squared, divided by 2 times 9.8, is 5.1 meters.', box: 'h = [(10.0 m/s)^2 | 2 (9.80 m/s^2)] = 5.10 m' },
        { say: 'So the people in the top row get no T-shirts. That is why those seats are so cheap.', note: '"none for the top row"' }
      ],
      hint: 'Look at the arrow. Does it point more up, or more forward?',
      caught: 'You see everything. This is the line.',
      fix: [
        ['v_y = v sin 60.0#o', 'Right. The cosine goes with the part that touches the angle. The upward part takes the sine.'],
        ['v_y = v tan 60.0#o', 'Then the upward part would be greater than the whole velocity. A part can never be that.'],
        ['v_y = v', 'Then the T-shirt would go straight up. But it also has to get to the crowd.']
      ],
      right: [
        { say: 'With the sine of 60 degrees, the upward part is 17.3 meters per second.', w: 'v_y = (20.0 m/s) sin 60.0#o = 17.3 m/s' },
        { say: '17.3 squared, divided by 2 times 9.8, is 15.3 meters. Now there is a T-shirt for the top row, too.', box: 'h = [(17.3 m/s)^2 | 2 (9.80 m/s^2)] = 15.3 m', face: 'open', draw: 'flight' },
        { say: 'Test it with 90 degrees, straight up. Then the whole velocity is upward. But the cosine of 90 degrees is zero.', note: 'cos 90#o = 0,  sin 90#o = 1' }
      ],
      check: ['Steep means mostly up', 'Draw the arrow. When it is steeper than 45 degrees, the upward part has to be the longer one. When it is flatter, it is the forward part.'],
      tell: { model: 'The professor used the cosine for the upward part. But the angle is measured from the ground, so the cosine belongs to the forward part, and the upward part needs the sine. I would draw the arrow first, because a steep arrow goes more up than forward.',
        keys: ['The angle is measured from the ground, so the upward part takes the sine', 'A way to notice it, for example drawing the arrow to see which part is longer'] } },

    { id: 'meatball', level: 2, title: 'A meatball leaves the table',
      ask: 'A meatball rolls off a table at 1.20 m/s. The table is level and 0.750 m high. How far from the edge of the table does the meatball land, measured along the floor? Leave out the air.',
      sketch: { w: 400, h: 226, still: 1.55,
        table: p => { p.l(8, 202, 392, 202, 1.3).l(14, 82, 190, 82, 1.9).l(16, 88, 188, 88, .8).l(30, 88, 30, 202, 1.3).l(176, 88, 176, 202, 1.3).el(82, 79, 42, 4, 1).c('o'); [[46, 76, 60, 58, 84, 52, 106, 60, 118, 76], [54, 75, 62, 64, 78, 66, 88, 56, 104, 68], [60, 75, 74, 60, 92, 66, 100, 58, 112, 73], [50, 76, 70, 70, 84, 74, 98, 68, 114, 75]].forEach(q => p.cv([0, 2, 4, 6, 8].map(i => [q[i], q[i + 1]]), false, .8)); p.c('r').cv([[68, 58], [78, 50], [92, 51], [99, 58], [92, 63], [84, 59], [75, 63], [68, 58]], false, 1.1).c('o').o(81, 47, 8.4, 1.3).c('k').l(24, 78, 36, 78, .9).l(24, 80.5, 34, 80.5, .6); },
        dog: (p, t) => { const z = t % 4.6, u = lim((z - .9) / .86, 0, 1), y = 0; p.at(334, 201, q => dog(q, .1 + .34 * u * u + y, 5 * Math.sin(t * 9)), 0, -1, 1); },
        ball: (p, t) => { const z = t % 4.6, x = 112 + 87 * Math.min(z, 1.76), f = lim(z - .9, 0, .86), y = 72 + 120 * (f / .86) ** 2; p.c('o').at(x, y, q => q.o(0, 0, 9, 1.4).cv([[-5, -2], [-1, -5], [3, -3]], false, .8).dot(3, 3, 1.1).dot(-3, 3.5, 1.1), (x - 112) / 9).c('k'); },
        names: p => { p.c('b').a(178, 54, 214, 54, { w: 1.5 }).t('v', 196, 40, { a: 'center', s: 20 }).c('g').dim(48, 91, 48, 201, 'h = 0.750 m', { s: 18 }).c('k'); },
        path: p => { p.c('s'); for (let i = 0; i < 10; i++) { const q = k => [190 + 75 * k / 10, 72 + 120 * (k / 10) ** 2]; p.add([q(i), q(i + .55)], .9); } p.c('r').a(190, 214, 265, 214, { both: 1, h: 8, w: .9 }).t('x', 278, 214, { a: 'center', s: 19 }).c('s').dash(190, 92, 190, 210, 9).c('k'); } },
      steps: [
        { say: 'A meatball rolls off the table. And the dog wants to know where it will land.', draw: ['table', 'dog', 'ball'] },
        { say: 'It leaves the table at 1.2 meters per second. The table is 0.75 meters high. And I leave out the air.', given: ['v = 1.20 m/s', 'h = 0.750 m'], draw: 'names' },
        { say: 'How far does it get? That is its speed across, times the time in the air.', w: 'x = v_x t', c: 'b', fine: 'No, that line is right. Distance is speed times time, and this is the speed across.' },
        { say: 'Across, nothing pushes it, and nothing holds it back. So this speed stays 1.2 meters per second.', w: 'v_x = 1.20 m/s "all the way"', fine: 'No, that line is right. Gravity only pulls down. It does not change the speed across.' },
        { say: 'Now the time. It has to go down 0.75 meters, at 1.2 meters per second. That takes 0.625 seconds.', w: 't = [h | v_x] = [0.750 m | 1.20 m/s] = 0.625 s' }
      ],
      after: [
        { say: '1.2 times 0.625 is 0.75. So it lands 0.75 meters from the edge.', box: 'x = (1.20 m/s)(0.625 s) = 0.750 m' },
        { say: 'That is exactly as far as the table is high. What a coincidence.', note: 'x = h = 0.750 m' }
      ],
      hint: 'How fast does the meatball go down in the very first moment?',
      caught: 'Fair enough. That line does not hold.',
      fix: [
        ['t = sqrt{[2 h | g]}', 'Right. Down, it starts from rest, and gravity makes it faster and faster.'],
        ['t = [h | g]', 'Look at the units. That comes out in seconds squared, and that is not a time.'],
        ['t = [v_x | g]', 'That is how long something rises when you throw it straight up. This meatball never goes up.']
      ],
      right: [
        { say: '2 times 0.75, divided by 9.8, and then the square root. That is 0.391 seconds.', w: 't = sqrt{[2 (0.750 m) | 9.80 m/s^2]} = 0.391 s' },
        { say: '1.2 times 0.391 is 0.469. So it lands 0.469 meters from the edge. The dog knew it all along.', box: 'x = (1.20 m/s)(0.391 s) = 0.469 m', face: 'open', draw: 'path' },
        { say: 'Two motions happen at once. Across, it keeps its 1.2 meters per second. Down, it starts at zero and gets faster and faster.', note: '"across: steady,  down: faster and faster"' }
      ],
      check: ['Keep across and down apart', 'Make two lists, one for across and one for down. Only the time belongs in both.'],
      tell: { model: 'The professor divided the height by the speed across. But the downward motion starts from rest, and gravity makes it faster and faster, so the time depends only on the height and *g*. I would sort my numbers into two columns first, across and down.',
        keys: ['Gravity and the height decide how long the fall takes, not the speed across', 'A way to notice it, for example sorting the numbers into across and down'] } },

    { id: 'kangaroo', level: 3, title: 'One hop of a kangaroo',
      ask: 'A kangaroo takes off at 8.00 m/s, at 25.0\u00b0 above level ground. How far does it get in this hop? Leave out the air.',
      sketch: { w: 400, h: 218, still: 1.55,
        land: p => { p.c('s').l(8, 118, 392, 118, .6).cv([[206, 118], [213, 103], [227, 95], [264, 93], [294, 96], [307, 105], [314, 118]], false, .6).l(232, 101, 229, 113, .45).l(256, 99, 254, 114, .45).l(281, 100, 282, 113, .45).c('k').sun(352, 30, 11).l(8, 178, 392, 178, 1.3).c('g'); [18, 60, 196, 250, 366, 386].forEach((x, i) => p.l(x, 177, x - 4, 169 - i % 2 * 2, .8).l(x + 3, 177, x + 3, 166, .8).l(x + 6, 177, x + 10, 169, .8)); p.c('k').tree(30, 118, 44); },
        roo: (p, t) => { const z = t % 3.4, u = lim((z - .5) / 1.8, 0, 1), k = Math.sin(Math.PI * u), c = z < .5 ? Math.sin(z / .5 * Math.PI) : z > 2.3 ? Math.exp(-(z - 2.3) * 5) * Math.sin((z - 2.3) * 12) : 0; p.at(92 + 226 * u, 177 - 105.4 * u * (1 - u), q => roo(q, ease(k * 1.4), -.2 * Math.cos(Math.PI * u) * ease(k * 3)), 0, 1, 1 - .07 * c); },
        angle: p => { p.c('b').a(92, 178, 92 + 68 * Math.cos(25 * R), 178 - 68 * Math.sin(25 * R), { w: 1.6 }).t('v', 161, 141, { a: 'center', s: 21 }).arc(92, 178, 42, 0, -25 * R, .9).t('#t', 145, 168, { a: 'center', s: 18 }).c('k'); },
        hop: p => { p.c('s'); for (let i = 0; i < 20; i++) { const q = k => [92 + 226 * k, 177 - 105.4 * k * (1 - k)]; p.add([q(i / 20), q((i + .55) / 20)], .8); } p.dash(205, 152, 205, 190, 8).c('g').dim(92, 190, 203, 190, 't_{up}', { s: 18 }).dim(207, 190, 318, 190, 't_{up}', { s: 18 }).c('k'); } },
      steps: [
        { say: 'This kangaroo is in a hurry. How far does it get in one hop?', draw: ['land', 'roo'] },
        { say: 'It takes off at 8 meters per second, at 25 degrees above level ground. I leave out the air.', given: ['v = 8.00 m/s', '#t = 25.0#o'], draw: 'angle' },
        { say: 'I split this velocity into two parts. Forward, with the cosine, it is 7.25 meters per second.', w: 'v_x = (8.00 m/s) cos 25.0#o = 7.25 m/s', fine: TOUCH },
        { say: 'Up, with the sine, it is 3.38 meters per second.', w: 'v_y = (8.00 m/s) sin 25.0#o = 3.38 m/s', fine: 'No, that line is right. The sine goes with the part opposite the angle.' },
        { say: 'In every second, gravity takes away 9.8 meters per second. So after 0.345 seconds, the kangaroo is at the top.', w: 't_{up} = [v_y | g] = [3.38 m/s | 9.80 m/s^2] = 0.345 s', fine: 'No, that line is right. At the top, the upward part of the velocity is down to zero.' },
        { say: 'Now I have a speed and a time. Speed times time is the distance.', w: 'R = v_x t_{up}' }
      ],
      after: [
        { say: '7.25 times 0.345 is 2.5. So one hop is 2.5 meters long.', box: 'R = (7.25 m/s)(0.345 s) = 2.50 m' },
        { say: 'A good athlete can jump that far without a running start. I expected more from a kangaroo.' }
      ],
      hint: 'Where is the kangaroo after 0.345 seconds?',
      caught: 'And I thought that nobody was looking.',
      fix: [
        ['R = v_x * 2 t_{up}', 'Right. What goes up has to come down again. Over level ground, that takes equally long.'],
        ['R = v * 2 t_{up}', 'The time is right. But only the forward part of the velocity brings it forward.'],
        ['R = v_x * [t_{up} | 2]', 'Then the hop would be over before the kangaroo gets to the top.']
      ],
      right: [
        { say: '2 times 0.345 is 0.69 seconds. That is the whole time in the air.', w: 't = 2 (0.345 s) = 0.690 s', draw: 'hop' },
        { say: '7.25 times 0.69 is 5. So the hop is 5 meters long.', box: 'R = (7.25 m/s)(0.690 s) = 5.00 m', face: 'open' },
        { say: 'I stopped my clock at the top. But there, the hop is only half over. And a big red kangaroo can do even more than that.', note: '"up: 0.345 s,  down: 0.345 s"' }
      ],
      check: ['Up, and down again', 'Ask what your time means. Is it the time to the top, or the time of the whole flight?'],
      tell: { model: 'After 0.345 s, the kangaroo is at the top, so the professor got only half of the hop. On level ground, coming down takes just as long, so the time has to be doubled. I would make a sketch and mark where each time begins and ends.',
        keys: ['The time to the top is only half of the time in the air', 'A way to notice it, for example marking in a sketch where each time ends'] } }
  ];
})();
