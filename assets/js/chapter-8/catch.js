/* Chapter 8, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const RAD = Math.PI / 180, TAU = 2 * Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), P = 'kg#.m/s';

  /* ---- the volleyball: 67 px are 1 m, four times slower than real. It meets the hands at 104, 70, on a line that is tilted by 35 degrees ---- */
  const SX = Math.cos(35 * RAD), SY = Math.sin(35 * RAD), fly = (v, t) => [104 + 67 * v * SX * t, 70 - 67 * (v * SY * t - 4.9 * t * t)];
  const ball = (p, x, y, a) => p.at(x, y, z => { z.o(0, 0, 11.5, 1.1).cv([[-11, -3], [-3, -1], [4, 4], [6, 10]], false, .7).cv([[-3, -11], [-3, -1]], false, .7).cv([[11, -4], [5, -2], [4, 4]], false, .7).cv([[4, -10.6], [5, -2]], false, .7).cv([[-10, 5], [-4, 6], [-1, 11]], false, .7); }, a);

  /* ---- the cat: the ground at 0,0, it looks to the right. run: position in the stride, null: it lies on the seat ---- */
  const cat = (z, run, t) => { const s = run == null ? 0 : Math.sin(run), c = run == null ? 0 : Math.cos(run); z.c('o');
    if (run == null) z.cv([[-19, -9], [-21, -2], [-12, -.6], [-6, -.6]]).cv([[15, -9], [22, -2], [31, -1.4]]).cv([[9, -7], [16, -1.2], [25, -.8]], false, .8); else [[14, 9 * s, 1], [10, 9 * c, .8], [-15, -9 * s, 1], [-11, -9 * c, .8]].forEach(([x, d, w]) => z.pl([[x, -11], [x + d * .45 + (x > 0 ? 2 : -3), -6], [x + d, -.6], [x + d + 4, -.6]], false, w));
    z.cv([[-20, -13], [-21, -20], [-14, -25], [-2, -24], [9, -25], [16, -27]]).cv([[-20, -13], [-16, -9.5], [-2, -10.5], [10, -9], [16, -12], [18, -16]])
      .cv([[-20, -20], [-28, -24], [-32, -33], [-28 + 2.5 * Math.sin(3 * t), -42]], false, 1.2).cv([[18, -16], [15, -22], [16, -30], [22, -35], [30, -35], [35, -29], [34, -21], [27, -16.5], [18, -16]]).pl([[17, -31], [16, -41], [23, -35.4]]).pl([[28, -35.6], [34, -41.4], [35, -31]]).c('s').l(31, -22.6, 41, -24, .5).l(31, -21.4, 41, -20.6, .5).c('o').l(-9, -24, -8, -18.5, .7).l(-3, -23.8, -2, -18.3, .7).l(3, -24, 4, -18.5, .7).c('k').dot(24.4, -27.6, 1.7).dot(31.4, -27.6, 1.7).c('r').dot(28.8, -23.8, 1.4).c('k').cv([[25.6, -20.6], [28.8, -19.6], [31.6, -21]], false, .6); };
  const chair = (p, x) => { p.cv([[x - 29, 134], [x - 28, 128], [x + 26, 128], [x + 27, 134], [x + 24, 137], [x - 26, 137]], true).cv([[x + 24, 126], [x + 31, 112], [x + 33, 88], [x + 36, 81], [x + 41, 88], [x + 40, 114], [x + 33, 129]]).cv([[x + 24, 126], [x + 26, 129.5], [x + 33, 129]], false, .8).l(x - 3, 138, x - 3, 158, .9).l(x + 3, 138, x + 3, 158, .9).pl([[x - 26, 172], [x - 24, 167], [x, 158], [x + 24, 167], [x + 26, 172]]).l(x, 158, x - 8, 173).l(x, 158, x + 10, 173); [-26, -8, 10, 26].forEach(d => p.o(x + d, 178, 4.6)); };

  /* ---- the elephant on its skates: the ground at 0,0, the end of the trunk at 128,-83 ---- */
  const elephant = (z, t) => { const e = 2.5 * Math.sin(2.2 * t); z.cv([[-60, -46], [-68, -66], [-60, -92], [-34, -106], [-4, -106], [16, -104], [26, -112], [44, -116], [60, -108], [67, -94], [80, -89], [102, -88.5], [126, -89.5]], false, 1.2).cv([[126, -89.5], [129, -83], [126, -77]], false, 1.1).cv([[126, -77], [104, -75], [82, -73.5], [68, -72], [60, -68], [50, -66]], false, 1.2)
    .cv([[22, -99], [11 - e, -101], [1 - e, -88], [4 - e, -68], [14 - e * .6, -54], [26, -62], [32, -80], [30, -93], [22, -99]], false, 1).c('s').cv([[20, -93], [12 - e * .7, -93], [8 - e * .7, -80], [14 - e * .5, -66]], false, .6).c('k').dot(47, -95, 2.3).cv([[42, -102], [48, -104], [54, -101]], false, .7).cv([[58, -73], [68, -63], [80, -61], [70, -68]], false, .8).cv([[50, -66], [44, -68], [41, -73]], false, .7).cv([[-67, -76], [-77, -66], [-78, -52], [-81, -46]], false, .9).l(-78, -52, -76, -45, .8);
    z.cv([[50, -66], [47, -56], [46, -44]]).l(-32, -40, 4, -40);
    [[-60, -40], [-32, -12], [4, 24], [26, 46]].forEach(([a, b], i) => { z.l(a, i % 3 ? -40 : -46, a + 1, -15).l(b, i % 3 ? -40 : -44, b - 1, -15).cv([[a + 1, -15], [(a + b) / 2, -13.4], [b - 1, -15]], false, .8); z.c('b').l(a - 1, -11.6, b + 1, -11.6, 1.5).o(a + 4, -5, 4.4, 1).o(b - 4, -5, 4.4, 1).c('k'); }); };
  const sunflower = (p, x, y, r, t) => { p.c('g').cv([[x, 184], [x - 2, y + 40], [x, y + r]]).cv([[x - 1, y + 48], [x - 13, y + 40], [x - 17, y + 45], [x - 6, y + 53], [x - 1, y + 48]], false, .8).c('o'); for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + .08 * Math.sin(1.6 * t); p.cv([[x + r * .62 * Math.cos(a - .24), y + r * .62 * Math.sin(a - .24)], [x + r * 1.12 * Math.cos(a), y + r * 1.12 * Math.sin(a)], [x + r * .62 * Math.cos(a + .24), y + r * .62 * Math.sin(a + .24)]], false, .8); } p.o(x, y, r * .6, .9).c('k').dot(x - r * .2, y - r * .1, 1.3).dot(x + r * .2, y - r * .1, 1.3).arc(x, y + r * .04, r * .26, .4, Math.PI - .4, .7); };

  /* ---- a dog from above, its nose at 0,0, it looks to the right. c: its color, band: the color of the collar, spots: a dog with spots ---- */
  const dog = (z, c, band, spots, t) => { const s = Math.sin(8 * t); z.c(c).cv([[-34, -8], [-42, -11.5], [-54, -10.5], [-66, -12], [-76, -9], [-80, 0], [-76, 9], [-66, 12], [-54, 10.5], [-42, 11.5], [-34, 8]]).cv([[-2, -4.6], [-9, -5.4], [-13, -8], [-20, -10.4], [-28, -9.4], [-32, -5], [-33, 0], [-32, 5], [-28, 9.4], [-20, 10.4], [-13, 8], [-9, 5.4], [-2, 4.6]])
      .cv([[-79, -2.6], [-88, -2.2 + 2.6 * s], [-98, -1 + 9 * s], [-100, .8 + 10 * s], [-97, 2.4 + 9 * s], [-87, 2.4 + 2.6 * s], [-79, 2.6]], false, 1);
    [-1, 1].forEach(k => { z.cv([[-17.5, 10 * k], [-18, 16 * k], [-23, 22 * k], [-30, 23 * k], [-32.5, 17 * k], [-28.5, 9.4 * k]], false, 1).l(-23, 13.5 * k, -26.5, 19 * k, .7)
        .pl([[-38, 10.6 * k], [-35, 19 * k], [-29, 25 * k]], false, 1).cv([[-45, 11.4 * k], [-42, 21 * k], [-35.5, 28.5 * k], [-28, 30 * k], [-25.6, 26.6 * k], [-29, 25 * k]], false, 1).pl([[-65, 12 * k], [-68, 19 * k], [-74, 23 * k]], false, 1).cv([[-74, 9.8 * k], [-76, 15.6 * k], [-82.5, 20 * k], [-83.5, 24.6 * k], [-79, 26.6 * k], [-74, 23 * k]], false, 1); z.c('k').dot(-14.6, 4.2 * k, 1.7).c(c); });
    if (spots) [[-44, -4, 2.6], [-55, 4, 3.2], [-65, -5, 2.4], [-46, 6, 1.7], [-72, 4, 1.8]].forEach(q => z.dot(...q)); else z.l(-46, 0, -52, 0, .7).l(-58, 0, -64, 0, .7).l(-70, 0, -74, 0, .7); z.c(band).cv([[-34.4, -8.2], [-36.6, 0], [-34.4, 8.2]], false, 2).c('k').dot(-1.8, 0, 3); };

  L.catches['chapter-8'] = [
    { id: 'volley', level: 1, title: 'The ball comes back',
      ask: 'A volleyball with a mass of 0.270 kg comes at you at 5.00 m/s. You hit it straight back at 12.0 m/s. How big is the change in its momentum?',
      sketch: { w: 400, h: 204, still: 1.2, beach: p => { p.cv([[8, 184], [90, 182], [200, 185], [310, 182], [392, 184]], false, 1.2).c('o'); [[30, 192], [52, 196], [118, 191], [146, 196], [180, 192], [262, 196], [290, 191], [330, 195], [360, 191], [382, 196], [90, 197], [222, 191]].forEach(([x, y]) => p.dot(x, y, 1)); p.sun(36, 36, 11).c('k').l(232, 185, 232, 62, 1.8).r4(227, 66, 10, 46, .8); for (let i = 1; i < 6; i++) p.l(227, 66 + 7.7 * i, 237, 66 + 7.7 * i, .5);
          p.c('r').el(176, 174, 10, 6, 1).cv([[168, 170], [160, 164], [159, 157], [164, 160]], false, .9).cv([[184, 170], [192, 164], [193, 157], [188, 160]], false, .9).l(172, 169, 171, 163, .7).l(180, 169, 181, 163, .7); [-1, 1].forEach(k => [5, 8].forEach(d => p.l(176 + k * d, 179, 176 + k * (d + 5), 184, .7))); p.c('k').dot(171, 162.4, 1.3).dot(181, 162.4, 1.3).arc(176, 173, 3.4, .4, Math.PI - .4, .6); },
        play: (p, t) => { const IN = .46, OUT = .13, q = (t / 4) % (IN + OUT + .3), up = 108 + 17 * lim((q - IN + .08) / .08, 0, 1) - 17 * lim((q - IN - .05) / .15, 0, 1); p.man(82, 183, 118, { arms: [up - 9, up], step: .7 }); if (q < IN) { const [x, y] = fly(5, IN - q); p.c('v'); ball(p, x + 9, y - 7, -3 * q); } else if (q < IN + OUT) { const [x, y] = fly(12, q - IN); p.c('v'); ball(p, x + 9, y - 7, 9 * (q - IN)); } p.c('k'); },
        arrows: p => { p.c('b').a(280, 62, 280 + 84 * SX, 62 - 84 * SY, { w: 1.5 }).t('12.0 m/s', 352, 52, { a: 'center', s: 18 }).c('r').a(311, 76, 311 - 35 * SX, 76 + 35 * SY, { w: 1.5 }).t('5.00 m/s', 352, 88, { a: 'center', s: 18 }).c('k'); },
        sum: p => { p.c('g').a(268, 174, 268 + 119 * SX, 174 - 119 * SY, { w: 1.6 }).t('17.0 m/s', 352, 152, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'A volleyball comes at you, and you hit it straight back. How big is the change in its momentum?', draw: ['beach', 'play'] },
        { say: 'What do we know? The ball has a mass of 0.27 kilograms. It comes in at 5 meters per second, and it flies back at 12.', given: ['m = 0.270 kg', '"comes in at" 5.00 m/s', '"flies back at" 12.0 m/s'], draw: 'arrows' },
        { say: 'Momentum is mass times velocity. So its change is the mass, times the velocity after the hit minus the velocity before it.', w: '#Dp = m (v_2 - v_1)', c: 'b', fine: 'No, that line is right. A change is always after minus before.' },
        { say: 'After the hit, it is 12 meters per second. Before the hit, it was 5.', w: '#Dp = (0.270 kg)(12.0 m/s - 5.00 m/s)' }
      ],
      after: [
        { say: '12 minus 5 is 7. Times 0.27, that is 1.89 kilogram meters per second.', box: '#Dp = (0.270 kg)(7.00 m/s) = 1.89 ' + P },
        { say: 'With a ball at rest, the change would be bigger. So a ball that comes at you needs a weaker hit. Good to know.', note: '"a ball at rest: a bigger change"' }
      ],
      hint: 'Which way does the ball fly before the hit? And after it?',
      caught: 'Fair enough. That line does not hold.',
      fix: [
        ['#Dp = (0.270 kg)(12.0 m/s + 5.00 m/s)', 'Right. Before the hit, the ball flew the other way, so its velocity was minus 5. Minus minus 5 is plus 5.'],
        ['#Dp = (0.270 kg)(12.0 m/s)', 'That is for a ball at rest. But this one came in at 5 meters per second.'],
        ['#Dp = (0.270 kg)(5.00 m/s - 12.0 m/s)', 'That is before minus after. And the two still point the same way.']
      ],
      right: [
        { say: '12 plus 5 is 17. Times 0.27, that is 4.59 kilogram meters per second.', box: '#Dp = (0.270 kg)(17.0 m/s) = 4.59 ' + P, face: 'open', draw: 'sum' },
        { say: 'First the ball has to stop, and then it has to speed up the other way. One hit does both. So when something flies straight back, the two speeds add up.', note: '"stop it, then send it back"' }
      ],
      check: ['Where is plus?', 'Choose one direction as plus before you put in numbers. Everything that moves the other way gets a minus.'],
      tell: { model: 'The ball turns around, but the professor gave both velocities the same sign. Before the hit, it flew the other way, so that counts as minus 5.00 m/s, and the two speeds add up. I would draw an arrow for plus and give every velocity a sign.',
        keys: ['The ball turns around, so one velocity is negative and the two speeds add up', 'A way to notice it, for example choosing first which direction is plus'] } },

    { id: 'chair', level: 2, title: 'The cat on the office chair',
      ask: 'A cat with a mass of 5.00 kg runs off a table at 4.00 m/s and lands on an office chair that stands still. The chair has a mass of 15.0 kg, and its wheels turn without friction. The cat holds on. How fast do the two roll on together?',
      sketch: { w: 400, h: 200, still: .6, room: p => { p.l(8, 183, 392, 183, 1.3).l(8, 130, 168, 130, 1.6).l(8, 136, 168, 136, .8).l(168, 130, 168, 136, .8).l(24, 136, 22, 183).l(152, 136, 154, 183).c('g'); [[-13, -30], [-5, -40], [5, -42], [14, -31], [0, -28]].forEach(([a, b]) => p.cv([[374, 160], [374 + a * .4, 160 + b * .5], [374 + a, 160 + b]], false, 1.1)); p.c('o').pl([[362, 160], [386, 160], [383, 182], [365, 182]], true).c('s').r4(258, 14, 74, 48, .8).l(295, 14, 295, 62, .5).l(258, 38, 332, 38, .5).c('k'); },
        cat: (p, t) => { /* 4 m/s are 104 px in a second, 1 m/s are 26 */ const q = t % 6.4, T = 1.45, X = 206, on = q >= T, x = on ? X + 26 * Math.min(q - T, 3.4) : X, u = lim((q - T + .42) / .42, 0, 1), cx = on ? x - 13 : X - 13 - 104 * (T - q), y = on ? 128 : 129.5 - 1.5 * u - 34 * u * (1 - u); chair(p, x); p.at(cx, y, z => cat(z, on ? null : u > .02 ? 1.2 : q * 11, t)); },
        names: p => { p.c('b').t('m', 26, 62, { a: 'center' }).a(42, 62, 104, 62, { w: 1.5 }).t('v', 72, 46, { a: 'center' }).c('k').t('M', 214, 62, { a: 'center' }); } },
      steps: [
        { say: 'A cat runs off a table and lands on an office chair. It holds on, and the two roll on together. How fast?', draw: ['room', 'cat'] },
        { say: 'What do we know? The cat has a mass of 5 kilograms and runs at 4 meters per second. The chair stands still, and its mass is 15 kilograms.', given: ['m = 5.00 kg', 'v = 4.00 m/s', 'M = 15.0 kg'], draw: 'names' },
        { say: 'The wheels turn without friction, so no energy gets lost. First only the cat has it. Then the cat and the chair have it together.', w: '#h m v^2 = #h (m + M) V^2', c: 'b' }
      ],
      after: [
        { say: 'Together, the two have a mass of 20 kilograms.', w: 'm + M = 5.00 kg + 15.0 kg = 20.0 kg', fine: 'No, that line is right. The cat stays on the chair, so both masses count.' },
        { say: 'Now I solve for capital V. That is 2 meters per second.', box: 'V = sqrt{[(5.00 kg)(4.00 m/s)^2 | 20.0 kg]} = 2.00 m/s' },
        { say: 'Four times the mass, and still half of the speed. What a strong cat.', note: '"4 times the mass, half of the speed"' }
      ],
      hint: 'Is this a bounce, or do they stick together?',
      caught: 'And I thought that nobody was looking.',
      fix: [
        ['m v = (m + M) V', 'Right. The landing turns a part of the kinetic energy into heat. But the momentum stays the same.'],
        ['m v = M V', 'Then only the chair would move on. But the cat sits on it and moves, too.'],
        ['V = v', 'Then 15 more kilograms would be moving, and the cat would not get any slower.']
      ],
      right: [
        { say: 'First the momentum of the cat. 5 times 4 is 20 kilogram meters per second.', w: 'm v = (5.00 kg)(4.00 m/s) = 20.0 ' + P },
        { say: 'Together, the two have a mass of 20 kilograms. So they roll on at 1 meter per second.', box: 'V = [20.0 ' + P + ' | 5.00 kg + 15.0 kg] = 1.00 m/s', face: 'open' },
        { say: 'With my 2 meters per second, they would have twice as much momentum as the cat brought. And nobody pushed them.', note: '(20.0 kg)(2.00 m/s) = 40.0 ' + P }
      ],
      check: ['Bounce or stick?', 'When two things collide and stick together, a part of the kinetic energy turns into heat. The total momentum stays the same.'],
      tell: { model: 'The professor said that no kinetic energy gets lost. But when the cat lands and holds on, a part of that energy turns into heat. The total momentum does stay the same. In every collision, I would ask first whether the two bounce off or stick together.',
        keys: ['When two things stick together, the momentum stays the same, but the kinetic energy does not', 'A way to notice it, for example asking whether they bounce off or stick together'] } },

    { id: 'elephant', level: 2, title: 'An elephant on roller skates',
      ask: 'An elephant stands still on roller skates. Then it sprays 9.00 kg of water straight forward out of its trunk. Seen from the ground, the water flies at 10.0 m/s. Without this water, the elephant has a mass of 3,000 kg. The skates roll without friction. How fast does the elephant roll back?',
      sketch: { w: 400, h: 204, still: 1.2, yard: p => { p.ground(8, 392, 186); },
        flowers: (p, t) => { sunflower(p, 344, 116, 19, t); sunflower(p, 376, 96, 17, t + 1); p.c('k'); },
        elephant: (p, t) => { const q = t % 6, x = 96 - 3.4 * Math.sin(Math.PI * Math.min(1, q / 6)) ** 2; p.at(x, 185, z => elephant(z, t)); if (q < 4.2) { p.c('b'); for (let i = 0; i < 44; i++) { const s = 150 * q - 9.5 * i - 3 * (i * 7 % 5), k = [-4, 2.4, -1, 4.2, .8][i % 5]; if (s < 0 || s > 96 - 7 * (i % 3)) continue; const y = 101.5 + k * (1 + s / 55) + 11 * (s / 100) ** 2; p.l(x + 131 + s, y, x + 131 + s + 9, y + 2 * s / 100, 1); } p.c('k'); } },
        names: p => { p.c('b').t('m', 246, 66, { a: 'center' }).a(258, 66, 310, 66, { w: 1.5 }).t('v', 284, 50, { a: 'center' }).c('k').t('M', 60, 50, { a: 'center' }); } },
      steps: [
        { say: 'This elephant stands on roller skates and sprays water out of its trunk. How fast does it roll back?', draw: ['yard', 'elephant', 'flowers'] },
        { say: 'What do we know? The elephant sprays 9 kilograms of water, at 10 meters per second. Without this water, it has a mass of 3,000 kilograms.', given: ['m = 9.00 kg', 'v = 10.0 m/s', 'M = 3,000 kg'], draw: 'names' },
        { say: 'Before that, nothing moves. So the total momentum is zero, and it stays zero.', w: '"total:" p = 0 ' + P, fine: 'No, that line is right. The elephant and the water push only each other.' },
        { say: 'The water flies forward. Its momentum is 9 times 10, so 90 kilogram meters per second.', w: '"water:" m v = (9.00 kg)(10.0 m/s) = 90.0 ' + P, fine: 'No, that line is right. Momentum is mass times velocity.' },
        { say: 'The elephant pushes the water, and the water pushes back equally hard. So the elephant rolls back as fast as the water flies.', w: '"elephant:" V = v' }
      ],
      after: [
        { say: 'That is 10 meters per second.', box: 'V = 10.0 m/s' },
        { say: 'So an elephant rolls backward at 22 miles per hour. Please make some room.', note: '"an elephant at 22 mi/h"' }
      ],
      hint: 'The push is equally hard for both. But which of the two is harder to move?',
      caught: 'Caught in the act. That line is wrong.',
      fix: [
        ['M V = 90.0 ' + P, 'Right. The elephant gets as much momentum as the water, but backward. So the total stays zero.'],
        ['V = 0 m/s', 'Then only the water would have momentum. But the total has to stay zero.'],
        ['V = [M | m] v', 'Then the one with more mass would be the faster one.']
      ],
      right: [
        { say: '90 divided by 3,000 is 0.03. So the elephant rolls back at 3 centimeters per second.', box: 'V = [90.0 ' + P + ' | 3,000 kg] = 0.0300 m/s', face: 'open' },
        { say: 'The push is equally hard for both, and so both get the same amount of momentum. But with so much mass, that is very little speed.', note: '"same momentum, not the same speed"' }
      ],
      check: ['Same push, same speed?', 'When two things push each other away, both get the same amount of momentum. The one with more mass gets less speed.'],
      tell: { model: 'An equal push does not mean an equal speed. Both get the same amount of momentum, but the elephant has much more mass than the water, so it gets much less speed. In my own work, I would compare the two masses before I compare the speeds.',
        keys: ['Both get the same amount of momentum, so the heavy elephant gets much less speed', 'A way to notice it, for example comparing the two masses first'] } },

    { id: 'dogs', level: 3, title: 'Two dogs and one stick',
      ask: 'Two dogs slide over smooth ice. One has a mass of 30.0 kg and slides east at 2.00 m/s. The other one has a mass of 20.0 kg and slides north at 4.00 m/s. At the same moment, they grab the same light stick, and both hold on. How fast do they slide on together? There is no friction.',
      sketch: { w: 400, h: 222, still: .8, ice: p => { p.c('s'); [[20, 20, 52, 17], [20, 120, 56, 116], [52, 170, 92, 165], [16, 204, 48, 201], [214, 24, 246, 20], [96, 204, 120, 202], [196, 128, 214, 126]].forEach(q => p.l(...q, .7)); p.t('"from above"', 78, 140, { a: 'center', s: 16 }).c('k').a(350, 56, 350, 22, { w: 1, h: 9 }).a(350, 56, 382, 56, { w: 1, h: 9 }).t('"N"', 338, 26, { a: 'center', s: 17 }).t('"E"', 380, 72, { a: 'center', s: 17 }); },
        dogs: (p, t) => { const T = 1.3, q = t % 4.4, u = T - Math.min(q, T); p.c('o').l(136, 45, 180, 89, 2).l(149, 58, 156, 54, 1.2).c('k'); p.at(147 - 18 * u, 56, z => dog(z, 'o', 'r', 0, t), 0, .88); p.at(168, 78 + 36 * u, z => dog(z, 'k', 'b', 1, t + .4), -Math.PI / 2, .88); },
        arrows: p => { p.c('r').a(52, 96, 96, 96, { w: 1.5 }).t('v_1', 40, 96, { a: 'center', s: 19 }).c('b').a(208, 202, 208, 114, { w: 1.5 }).t('v_2', 224, 158, { a: 'center', s: 19 }).c('k'); },
        tri: p => { p.c('r').a(278, 206, 338, 206, { w: 1.6 }).t('p_1', 313, 193, { a: 'center', s: 19 }).c('b').a(338, 206, 338, 126, { w: 1.6 }).t('p_2', 356, 168, { a: 'center', s: 19 }).c('g').a(278, 206, 337, 127, { w: 1.6 }).t('p', 296, 158, { a: 'center', s: 20 }).c('k'); } },
      steps: [
        { say: 'Two dogs slide over the ice. They grab the same stick, and neither one lets go. How fast do they slide on together?', draw: ['ice', 'dogs'] },
        { say: 'What do we know? One dog has a mass of 30 kilograms and slides east at 2 meters per second. The other one, with 20 kilograms, slides north at 4.', given: ['m_1 = 30.0 kg', 'v_1 = 2.00 m/s "east"', 'm_2 = 20.0 kg', 'v_2 = 4.00 m/s "north"'], draw: 'arrows' },
        { say: 'Momentum is mass times velocity. For the first dog, that is 60 kilogram meters per second.', w: 'p_1 = (30.0 kg)(2.00 m/s) = 60.0 ' + P, fine: 'No, that line is right. This momentum points east.' },
        { say: 'And for the second dog, it is 80.', w: 'p_2 = (20.0 kg)(4.00 m/s) = 80.0 ' + P, fine: 'No, that line is right. This momentum points north.' },
        { say: 'Both hold on to the stick. So together, they have a mass of 50 kilograms.', w: 'M = 30.0 kg + 20.0 kg = 50.0 kg', fine: 'No, that line is right. The stick is so light that it does not count.' },
        { say: 'Nobody pushes them from outside, so the momentum stays. 60 plus 80 is 140.', w: 'p = p_1 + p_2 = 140 ' + P }
      ],
      after: [
        { say: 'I divide by the mass of both. That is 2.8 meters per second.', box: 'V = [140 ' + P + ' | 50.0 kg] = 2.80 m/s' },
        { say: 'And in which direction? That is up to the dogs.', note: '"direction: up to the dogs"' }
      ],
      hint: 'Draw each momentum as an arrow. How do these two arrows add up?',
      caught: 'Busted. That line is wrong.',
      fix: [
        ['p = sqrt{p_1^2 + p_2^2}', 'Right. One arrow points east, and the other one points north. Their sum is the long side of a right triangle.'],
        ['p = p_2 - p_1', 'Minus is for opposite directions. East and north are at a right angle.'],
        ['p = p_2', 'Then the momentum to the east would be gone. But it has to stay, too.']
      ],
      right: [
        { say: '60 squared plus 80 squared is 10,000. And the square root of that is 100.', w: 'p = sqrt{(60.0 ' + P + ')^2 + (80.0 ' + P + ')^2} = 100 ' + P, draw: 'tri' },
        { say: 'I divide by 50 kilograms. So they slide on at 2 meters per second.', box: 'V = [100 ' + P + ' | 50.0 kg] = 2.00 m/s', face: 'open' },
        { say: 'Their direction is between east and north. And when two arrows point in different directions, their sum is shorter than both lengths added up.', note: '"at a right angle: a triangle"' }
      ],
      check: ['Momentum has a direction', 'Plus and minus work only along one line. At a right angle, two arrows are the short sides of a triangle, and their sum is the long one.'],
      tell: { model: 'One momentum points east and the other one north, so they do not add up to 140 kg\u00b7m/s. At a right angle, the total is the long side of a triangle, 100 kg\u00b7m/s. I would write the direction next to every momentum before I add them.',
        keys: ['Momentum has a direction, so east and north add up as a right triangle', 'A way to notice it, for example writing the direction next to every momentum'] } }
  ];
})();
