/* Chapter 5, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const R = Math.PI / 180, lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* an egg with a face that looks out of a cup, the rim at 0,0. oh: an open mouth. back: an egg in the second row, only its top */
  const egg = (z, x, y, oh, back) => z.at(x, y, q => { q.c('k').cv(back ? [[-11.6, -14], [-9.6, -20.5], [-4, -28], [0, -29.4], [4, -28], [9.6, -20.5], [11.6, -14]] : [[-11.4, 0], [-12.4, -8], [-10, -18], [-4, -26.5], [0, -28], [4, -26.5], [10, -18], [12.4, -8], [11.4, 0]], false, 1.1).dot(-4, back ? -17.5 : -14.5, 1.4).dot(4.4, back ? -17.5 : -14.5, 1.4); if (back) return; if (oh) q.o(.3, -7.4, 2, .8); else q.arc(.2, -10, 3.8, .35, Math.PI - .35, .8); });
  /* a parachute over the point x, y, where the rim of its load is. w: half the width of the load, a: how it swings */
  const chute = (p, x, y, a, w, load) => p.at(x, y, q => { q.c('r').cv([[-52, -86], [-47, -106], [-28, -122], [0, -128], [28, -122], [47, -106], [52, -86]], false, 1.3).cv([[-52, -86], [-39, -92], [-26, -86], [-13, -92], [0, -86], [13, -92], [26, -86], [39, -92], [52, -86]], false, 1.1).cv([[-26, -86], [-19, -108], [0, -128]], false, .7).cv([[26, -86], [19, -108], [0, -128]], false, .7).c('s').l(-52, -86, -w, 0, .7).l(-26, -86, -w, 0, .7).l(26, -86, w, 0, .7).l(52, -86, w, 0, .7).c('k'); load(q); }, a);
  /* thin lines of air that stream up on both sides of something that falls. v: how fast */
  const air = (p, t, x, v) => { p.c('s'); [[-64, .1], [-76, .62], [64, .36], [76, .86]].forEach(([d, q]) => { const u = (t * v + q) % 1, y = 190 - 168 * u, l = 16 * Math.min(1, 5 * u, 5 * (1 - u)); if (l > 3) p.l(x + d, y, x + d, y - l, .7); }); p.c('k'); };

  /* an elephant that stands on a plate, its feet at 0,0, the trunk to the right */
  const elephant = z => { z.c('o').cv([[-44, 0], [-45, -20], [-50, -42], [-45, -64], [-26, -77], [0, -77], [17, -82], [34, -82], [47, -72], [54, -55], [57, -40], [63, -31], [71, -32], [75, -26], [66, -20], [55, -24], [47, -38], [44, -51], [38, -55]]).cv([[38, -55], [33, -46], [31, -32], [32, -16], [32, 0]]).l(32, 0, 16, 0).cv([[16, 0], [15, -14], [12, -27], [-6, -30], [-22, -26], [-27, -14], [-27, 0]]).l(-27, 0, -44, 0).cv([[8, -28], [6, -12], [6, 0]], false, .8).l(6, 0, 16, 0, .8).cv([[-15, -28], [-14, -12], [-15, 0]], false, .8).l(-15, 0, -27, 0, .8)
    .cv([[17, -76], [4, -68], [0, -52], [7, -39], [18, -42], [26, -54], [25, -68], [17, -76]], false, 1.1).cv([[-49, -56], [-57, -48], [-57, -36]], false, .9).l(-57, -36, -60, -30, .8).l(-57, -36, -55, -29, .8).c('k').dot(36, -69, 1.9).c('s').cv([[43, -55], [50, -48], [56, -50]], false, 1.2).c('k'); };

  L.catches['chapter-5'] = [
    { id: 'sofa', level: 1, title: 'The sofa that will not move',
      ask: 'You push a sofa with 100 N. Your push is level, and so is the floor. Together with the sleeping cat, the sofa has a mass of 40.0 kg. The coefficient of static friction is 0.500. The sofa stays where it is. How strong is the friction force on it?',
      sketch: { w: 400, h: 204, still: 1.4,
        room: p => { p.ground(8, 392, 184).c('s').r4(22, 40, 46, 36, .9).pl([[25, 72], [36, 56], [43, 64], [52, 50], [65, 72]], false, .7).o(57, 48, 3.4, .7).c('k').l(378, 183, 378, 74, 1).l(368, 183, 388, 183, 1.4).pl([[364, 74], [370, 54], [386, 54], [392, 74]], true, 1); },
        sofa: p => { p.c('v').cv([[196, 126], [195, 104], [203, 96], [216, 94], [262, 95], [308, 94], [321, 96], [329, 104], [328, 126]], false, 1.3).cv([[170, 172], [168, 134], [171, 121], [183, 116], [195, 121], [197, 134], [196, 172]], false, 1.3).cv([[328, 172], [327, 134], [329, 121], [341, 116], [353, 121], [356, 134], [354, 172]], false, 1.3).cv([[197, 150], [198, 137], [206, 134], [262, 134], [262, 150]], false, 1).cv([[262, 134], [318, 134], [326, 137], [327, 150]], false, 1).l(197, 150, 327, 150).l(170, 172, 354, 172, 1.2).c('k'); [182, 262, 342].forEach(x => p.l(x - 4, 173, x - 3, 183, 1.2).l(x + 4, 173, x + 3, 183, 1.2)); },
        you: (p, t) => { p.at(119, 183, z => z.man(0, 0, 108, { arms: [61, 70], step: .34 + .09 * Math.sin(t * 2.6) }), .3); },
        cat: (p, t) => { const b = .9 * Math.sin(t * 1.7); p.c('o').cv([[262, 132], [268, 120 - b], [284, 114 - b], [302, 118 - b], [309, 127], [304, 133]], false, 1.2).cv([[309, 127], [306, 134], [286, 136], [270, 133]], false, 1.6).o(260, 122.5, 11, 1.2).pl([[250.5, 117], [249.5, 105], [257.5, 111.5]], false, 1).pl([[263, 111.5], [270.5, 105], [269.8, 117]], false, 1).c('k').arc(255.3, 121, 2.6, .2, Math.PI - .2, .6).arc(264.7, 121, 2.6, .2, Math.PI - .2, .6).dot(260, 126.4, 1).l(247, 126, 253, 126.6, .4).l(267, 126.6, 273, 126, .4).c('s'); [0, 1, 2].forEach(i => { const u = (t * .22 + i / 3) % 1; if (u > .04 && u < .96) p.t('"z"', 274 + 26 * u + 3 * Math.sin(u * 9), 104 - 40 * u, { s: 11 + 11 * u, a: 'center', w: .7 }); }); p.c('k'); },
        push: p => { p.dot(262, 28, 3).c('b').a(267, 28, 337, 28, { w: 1.5 }).t('F', 347, 28, { s: 20 }).c('k'); }, fric: p => { p.c('r').a(257, 28, 187, 28, { w: 1.5 }).t('f', 176, 28, { a: 'right', s: 20 }).c('k'); } },
      steps: [
        { say: 'You push a sofa, and it does not move at all. How strong is the friction that holds it?', draw: ['room', 'sofa', 'cat', 'you'] },
        { say: 'You push with 100 newtons. With the cat, the sofa has a mass of 40 kilograms. And the coefficient of static friction is 0.5.', given: ['F = 100 N', 'm = 40.0 kg', '#m_s = 0.500'], draw: 'push' },
        { say: 'First I need the normal force. The floor and the push are level, so it is as big as the weight, 392 newtons.', w: 'N = m g = (40.0 kg)(9.80 m/s^2) = 392 N', fine: 'No, that line is right. The floor is level, and so is your push. So the floor carries exactly the weight.' },
        { say: 'And friction is the coefficient, times the normal force.', w: 'f = #m_s N' }
      ],
      after: [
        { say: '0.5 times 392 is 196. So the friction is 196 newtons.', box: 'f = (0.500)(392 N) = 196 N' },
        { say: 'You push with 100, and friction pushes back with 196. So now the sofa should come toward you.', note: '"friction wins"' }
      ],
      hint: 'The sofa stays at rest. What does that tell you about the net force?',
      caught: 'Caught in the act. That line is wrong.',
      fix: [
        ['f = F', 'Right. The sofa stays at rest, so the net force is zero. Friction is exactly as big as your push.'],
        ['f = m g', 'That is the weight. It points down, and the floor already holds it.'],
        ['f = 0 N', 'Then nothing would hold the sofa back, and your push would move it.']
      ],
      right: [
        { say: 'So the friction is 100 newtons, against your push.', box: 'f = F = 100 N', face: 'open', draw: 'fric' },
        { say: 'And the 196 newtons? That is the most that friction can give here. If you push harder than that, the sofa starts to slide.', w: 'f_{max} = #m_s N = 196 N' },
        { say: 'Static friction is polite. It pushes back exactly as hard as it has to, and never harder.', note: '"as much as needed, up to 196 N"' }
      ],
      check: ['Does it stay at rest?', 'Then the net force is zero, and static friction is only as big as it has to be. The coefficient tells you only how big it can get.'],
      tell: { model: 'The professor used the biggest possible friction, 196 N. But the sofa stays at rest, so the net force is zero, and friction is only as big as the push, 100 N. Before I use the coefficient, I would ask whether anything moves at all.',
        keys: ['The sofa stays at rest, so friction is exactly as big as the push', 'A way to notice it, for example asking whether the sofa moves at all'] } },

    { id: 'egg', level: 2, title: 'An egg with a parachute',
      ask: 'An egg falls under a small parachute, at a steady 2.00 m/s. Together with the parachute, its mass is 0.0800 kg. Then you hang more eggs on the same parachute, until the total mass is 0.320 kg. How fast does it fall then, once its speed is steady?',
      sketch: { w: 400, h: 228, still: .9,
        one: (p, t) => chute(p, 104, 142, .06 * Math.sin(t * 1.6), 15, q => { egg(q, 0, 0); q.c('b').pl([[-15, 0], [-11, 17], [11, 17], [15, 0]], true, 1.3).l(-13, 8, 13, 8, .7).c('k'); }),
        air1: (p, t) => air(p, t, 104, .34),
        two: p => { chute(p, 292, 142, 0, 44, q => { egg(q, -12.5, -14, 0, 1); egg(q, 12.5, -14, 0, 1); egg(q, -25, 0, 1); egg(q, 0, 0, 0); egg(q, 25, 0, 1); q.c('b').pl([[-44, 0], [-37, 17], [37, 17], [44, 0]], true, 1.3).l(-41, 8, 41, 8, .7).c('k'); }); p.t('0.0800 kg', 104, 175, { a: 'center', s: 17 }).t('0.320 kg', 292, 175, { a: 'center', s: 17 }).c('b').a(104, 188, 104, 206, { w: 1.5, h: 8 }).t('v_1', 114, 197, { s: 19 }).c('k'); },
        air2: (p, t) => { air(p, t, 292, .68); p.c('b').a(292, 188, 292, 224, { w: 1.5 }).t('v_2', 302, 204, { s: 19 }).c('k'); } },
      steps: [
        { say: 'An egg floats down under a small parachute. What happens when I hang more eggs on it?', draw: ['one', 'air1'] },
        { say: 'With a mass of 0.08 kilograms, it falls at a steady 2 meters per second. Now the same parachute has to carry 0.32 kilograms.', given: ['m_1 = 0.0800 kg', 'v_1 = 2.00 m/s', 'm_2 = 0.320 kg'], draw: 'two' },
        { say: 'That is four times as heavy. So it falls four times as fast.', w: '[v_2 | v_1] = [m_2 | m_1] = [0.320 kg | 0.0800 kg] = 4.00' }
      ],
      after: [
        { say: 'At a steady speed, the drag is as big as the weight. More weight, more speed. That fits.', w: '#h C #r A v^2 = m g', c: 'b', fine: 'No, that line is right. At a steady speed, the net force is zero. So the two forces are equally strong.' },
        { say: '4 times 2 is 8. So the eggs come down at 8 meters per second.', box: 'v_2 = 4.00 * 2.00 m/s = 8.00 m/s' },
        { say: 'I will wait there with a frying pan.' }
      ],
      hint: 'What happens to the drag when the speed doubles? Ask the blue formula.',
      caught: 'Busted. That line is wrong.',
      fix: [
        ['[v_2^2 | v_1^2] = [m_2 | m_1]', 'Right. In the formula, the speed is squared. So it is the square of the speed that goes with the mass.'],
        ['[v_2 | v_1] = [m_1 | m_2]', 'That is upside down. Then more eggs would fall more slowly.'],
        ['[v_2 | v_1] = 1', 'All things fall alike only when there is no air. But a parachute needs the air.']
      ],
      right: [
        { say: 'So the square of the speed is four times as big. And the square root of 4 is 2.', w: '[v_2 | v_1] = sqrt{4.00} = 2.00' },
        { say: 'It falls only twice as fast, at 4 meters per second.', box: 'v_2 = 2.00 * 2.00 m/s = 4.00 m/s', face: 'open', draw: 'air2' },
        { say: 'At twice the speed, the drag is already four times as big. That is enough to hold four times the weight.', note: '"2 times the speed: 4 times the drag"' }
      ],
      check: ['What is squared?', 'Write down the formula before you compare. When the force goes with the speed squared, four times the force takes only twice the speed.'],
      tell: { model: 'Four times the mass does not mean four times the speed. The drag goes with the speed squared, so twice the speed is already enough to hold four times the weight. In my own work, I would write down the formula first and mark what is squared.',
        keys: ['The drag goes with the speed squared, so twice the speed holds four times the weight', 'A way to notice it, for example marking what is squared in the formula'] } },

    { id: 'elephant', level: 2, title: 'The elephant on the wire',
      ask: 'The bronze statue of an elephant hangs from a crane, at rest. Together with its plate, it has a mass of 3,000 kg. The steel cable is solid and round, 12.0 m long and 2.00 cm thick. How much longer does the cable get under this load? Leave out the weight of the cable. For steel, *Y* = 210 \u00d7 10^{9} N/m^{2}.',
      sketch: { w: 400, h: 234, still: .8,
        crane: p => { p.l(8, 224, 392, 224, 1.2).l(22, 223, 22, 14, 1.1).l(38, 223, 38, 30, 1.1); for (let i = 0; i < 10; i++) p.l(i % 2 ? 38 : 22, 223 - 19.3 * i, i % 2 ? 22 : 38, 203.7 - 19.3 * i, .7); p.l(8, 30, 262, 30, 1.1).l(22, 14, 262, 24, 1.1).l(262, 24, 262, 30, 1.1); for (let i = 0; i < 12; i++) p.l(38 + 18.6 * i, 30, 47.3 + 18.6 * i, 15.6 + .77 * i, .6).l(47.3 + 18.6 * i, 15.6 + .77 * i, 56.6 + 18.6 * i, 30, .6); p.r4(8, 31, 12, 15, 1).r4(140, 31, 22, 6, 1).c('s').r4(98, 212, 106, 12, 1).c('k'); },
        elephant: (p, t) => p.at(151, 37, z => { z.l(0, 0, 0, 62, 1.4).r4(-5, 62, 10, 8, 1.1).cv([[0, 70], [0, 77], [6, 81], [3, 87], [-4, 84]], false, 1.4).l(0, 84, -58, 158, .8).l(0, 84, 70, 158, .8).r4(-62, 158, 138, 8, 1.2).at(0, 158, y => elephant(y)); z.c('b').at(-18, 80.5, b => b.cv([[-8, -2], [-4, -7], [2, -8], [6, -12], [11, -11], [12, -7], [8, -3], [2, 0], [-4, 0], [-8, -2]], false, .9).l(-8, -2, -14, -5, .9).c('o').l(12, -9, 16, -8, 1).c('k').dot(9, -8.6, 1).l(0, 0, 0, 3, .7).l(3, 0, 3, 3, .7)); }, .022 * Math.sin(t * 1.3)),
        zoom: p => { p.c('s').l(153, 62, 305, 66, .6).l(153, 68, 306, 110, .6).o(334, 88, 36, .9).c('k').o(334, 88, 26, 1.4).c('s').shade(321, 69, 26, 9, 5).shade(321, 98, 26, 9, 5).c('b').a(308.5, 88, 359.5, 88, { both: 1, h: 8, w: 1.1 }).t('2.00 cm', 334, 138, { a: 'center', s: 18 }).c('k').t('"a cut through the cable"', 392, 158, { a: 'right', s: 16 }).c('b').dim(112, 40, 112, 98, 'L', { side: -1, s: 19 }).c('k'); } },
      steps: [
        { say: 'An elephant hangs from a crane. It is only a statue, but it is made of bronze. How much longer does the cable get?', draw: ['crane', 'elephant'] },
        { say: 'The statue and its plate have a mass of 3,000 kilograms. The cable is 12 meters long and 2 centimeters thick. And Y tells me how stiff steel is.', given: ['m = 3,000 kg', 'L = 12.0 m', 'd = 2.00 cm', 'Y = 210 * 10^9 N/m^2'], draw: 'zoom' },
        { say: 'This formula gives me the stretch. A long cable stretches more, and a thick one stretches less.', w: '#DL = [F L | Y A]', c: 'b', fine: 'No, that line is right. F is the pull, L is the length, and A is the area of a cut through the cable.' },
        { say: 'The pull is the weight of the elephant. 3,000 times 9.8 is 29,400 newtons.', w: 'F = m g = (3,000 kg)(9.80 m/s^2) = 29,400 N', fine: 'No, that line is right. The statue is at rest, so the cable pulls with exactly its weight.' },
        { say: 'Now the area. A cut through the cable is a circle, so it is pi r squared. And 2 centimeters is 0.02 meters.', w: 'A = #p r^2 = #p (0.0200 m)^2 = 0.00126 m^2' }
      ],
      after: [
        { say: 'I put it all in. The cable gets 1.33 millimeters longer.', box: '#DL = [(29,400 N)(12.0 m) | (210 * 10^9 N/m^2)(0.00126 m^2)] = 1.33 mm' },
        { say: 'That is about as thick as a dime. Steel is not impressed by elephants.', note: '"about as thick as a dime"' }
      ],
      hint: 'Look at the small circle next to the crane. What does the arrow in it show?',
      caught: 'Nothing gets past you. This is the line.',
      fix: [
        ['A = #p (0.0100 m)^2', 'Right. The radius goes only from the middle to the edge. That is half of the thickness.'],
        ['A = #p (0.0200 m)', 'That is the distance around the cable. Look at the unit. It is meters, not square meters.'],
        ['A = (0.0200 m)^2', 'That is the area of a square. But the cable is round.']
      ],
      right: [
        { say: 'With half the radius, only a quarter of the area is left.', w: 'A = #p (0.0100 m)^2 = 0.000314 m^2' },
        { say: 'So the cable stretches four times as much, 5.35 millimeters.', box: '#DL = [(29,400 N)(12.0 m) | (210 * 10^9 N/m^2)(0.000314 m^2)] = 5.35 mm', face: 'open' },
        { say: 'That is a stack of four dimes, not one. When a cable is 2 centimeters thick, that is its diameter. But the circle wants the radius.', note: '"thickness = diameter"' }
      ],
      check: ['Radius or diameter?', 'When you read how thick or how wide a round thing is, that is its diameter. Take half of it before you square.'],
      tell: { model: 'The cable is 2.00 cm thick, and that is its diameter, not its radius. The professor put it in as the radius, so the area came out four times too big. I would draw the circle and see whether my number goes all the way across.',
        keys: ['The thickness of the cable is its diameter, so the radius is only half of it', 'A way to notice it, for example drawing the circle and marking its radius'] } },

    { id: 'books', level: 3, title: 'The book sandwich',
      ask: 'You carry a row of eight books like a sandwich. Your open hands press on it from the left and from the right, and nothing is below it. Each book has a mass of 0.500 kg. Between your hands and the books, the coefficient of static friction is 0.400. The books do not slip on one another. How hard do you have to press with each hand, at least, so that the books do not fall?',
      sketch: { w: 400, h: 218, still: .9,
        room: p => { p.l(8, 208, 392, 208, 1.3).r4(262, 40, 124, 168, 1.2); [96, 152].forEach(y => p.l(263, y, 385, y, 1.1)); const q = I.seed('library'); let x = 268; for (let y of [96, 152, 207]) { x = 268; while (x < 374) { const w = 7 + 5 * q(), h = 32 + 13 * q(); if (!(y === 96 && x > 286 && x < 372)) p.c('bkogrv'[Math.floor(q() * 6)]).r4(x, y - h, w, h, .8); x += w + 1.5; } } p.c('k'); },
        you: p => { p.man(150, 207, 190, { arms: [], step: .5 }); [-1, 1].forEach(k => p.cv([[150, 74], [150 + 30 * k, 78], [150 + 54 * k, 92], [150 + 46 * k, 112]]).cv([[150 + 47 * k, 112], [150 + 45.4 * k, 103], [150 + 44.6 * k, 94]], false, 1.7).l(150 + 46 * k, 112, 150 + 45 * k, 121, 1.7)); },
        books: p => { const H = [50, 44, 52, 46, 50, 42, 52, 47]; ['b', 'r', 'g', 'o', 'v', 'b', 'o', 'g'].forEach((c, i) => { const x = 107 + 10.8 * i, h = H[i]; p.c(c).r4(x + .6, 112 - h / 2, 9.6, h, 1.1).l(x + 1, 112 - h / 2 + 8, x + 10, 112 - h / 2 + 8, .6).l(x + 1, 112 + h / 2 - 8, x + 10, 112 + h / 2 - 8, .6); }); p.c('k'); },
        worm: (p, t) => { p.c('g'); [0, 1, 2, 3].forEach(i => p.o(309 + 9.5 * i, 88.5 - 2.2 * Math.max(0, Math.sin(t * 2.4 - i * 1.1)), 6.4, 1.1)); const y = 79 - 2.5 * Math.sin(t * 1.2), x = 347 + 1.5 * Math.sin(t * .8), w = t % 3.7 > 3.5; p.o(x, y, 10, 1.2).l(x - 3, y - 10, x - 5, y - 17, .8).l(x + 3, y - 10, x + 6, y - 17, .8).c('k').o(x - 4, y - 1.5, 3.6, .7).o(x + 4.4, y - 1.5, 3.6, .7); if (w) p.l(x - 6, y - 1.5, x - 2, y - 1.5, .7).l(x + 2.4, y - 1.5, x + 6.4, y - 1.5, .7); else p.dot(x - 3.6, y - 1.5, 1.2).dot(x + 4.6, y - 1.5, 1.2); p.arc(x, y + 3.4, 3, .3, Math.PI - .3, .8); },
        press: p => { p.c('b').a(60, 112, 97, 112, { w: 1.6 }).t('N', 51, 112, { a: 'right', s: 20 }).a(237, 112, 203, 112, { w: 1.6 }).t('N', 242, 112, { s: 20 }).c('k'); },
        forces: p => { p.c('r').a(82, 104, 82, 74, { w: 1.6 }).t('f', 73, 88, { a: 'right', s: 20 }).a(218, 104, 218, 74, { w: 1.6 }).t('f', 227, 88, { s: 20 }).c('b').a(150, 140, 150, 200, { w: 1.6 }).t('m g', 174, 178, { s: 19 }).c('k'); } },
      steps: [
        { say: 'You carry eight books between your open hands, like a sandwich. How hard do you have to press, so that they do not fall?', draw: ['room', 'you', 'books', 'worm'] },
        { say: 'Each book has a mass of half a kilogram. Between the hands and the books, the coefficient of static friction is 0.4.', given: ['n = 8 "books"', 'm_1 = 0.500 kg', '#m_s = 0.400'], draw: 'press' },
        { say: 'Eight times half a kilogram is 4 kilograms.', w: 'm = 8 * 0.500 kg = 4.00 kg', fine: 'No, that line is right. The hands have to hold all eight books.' },
        { say: 'So together, the books weigh 39.2 newtons.', w: 'm g = (4.00 kg)(9.80 m/s^2) = 39.2 N', fine: 'No, that line is right. The weight is mass times g.' },
        { say: 'Friction has to hold them up. One hand can give at most the coefficient, times N. And N is how hard this hand presses.', w: '"one hand:" f_{max} = #m_s N', c: 'b', fine: 'No, that line is right. The harder a hand presses, the more it can hold.' },
        { say: 'And this has to be as big as the weight of the books.', w: 'f_{max} = m g' }
      ],
      after: [
        { say: '39.2 divided by 0.4 is 98. So each hand has to press with 98 newtons.', box: 'N = [m g | #m_s] = [39.2 N | 0.400] = 98.0 N' },
        { say: 'That is like the weight of 10 kilograms, in each hand, for only 4 kilograms of books. Reading is hard work.', note: '"reading is hard work"' }
      ],
      hint: 'Look at the row of books. In how many places does something hold it up?',
      caught: 'You found it. Now help me to fix it.',
      fix: [
        ['2 f_{max} = m g', 'Right. There are two hands, and each of them holds half of the weight.'],
        ['8 f_{max} = m g', 'You counted the books. But only the two outer books touch a hand.'],
        ['f_{max} = 2 m g', 'Then each hand would have to hold the books twice. With two hands, each one needs less, not more.']
      ],
      right: [
        { say: 'So each hand has to press only half as hard. 39.2 divided by 0.8 is 49 newtons.', box: 'N = [m g | 2 #m_s] = [39.2 N | 2 (0.400)] = 49.0 N', face: 'open', draw: 'forces' },
        { say: 'Does it fit? One hand can hold 0.4 times 49, that is 19.6 newtons.', w: 'f_{max} = (0.400)(49.0 N) = 19.6 N' },
        { say: 'Two times 19.6 is 39.2. That is exactly the weight of the books. So draw one arrow for every hand that helps.', note: '2 * 19.6 N = 39.2 N' }
      ],
      check: ['Count who is helping', 'How many hands, ropes or legs hold the load? When they share it equally, each one has to hold only its part.'],
      tell: { model: 'There are two hands, and each one holds half of the weight with its friction. The professor let one hand carry all of the books, so the push came out twice as big as needed. I would draw the books and count how many arrows point up.',
        keys: ['Two hands hold the books, so each one has to carry only half of the weight', 'A way to notice it, for example counting how many hands hold the books'] } }
  ];
})();
