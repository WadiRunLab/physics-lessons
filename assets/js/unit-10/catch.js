/* Unit 10, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, LAW = 'No, that line is right. It is Coulomb\u2019s law.';

  /* small signs of charge */
  const minus = (p, list, r) => { const k = r || 5; p.c('b'); list.forEach(([x, y]) => p.l(x - k, y, x + k, y, 1.2)); p.c('k'); }, plus = (p, list, r) => { const k = r || 5; p.c('r'); list.forEach(([x, y]) => p.l(x - k, y, x + k, y, 1.2).l(x, y - k, x, y + k, 1.2)); p.c('k'); };

  L.catches['unit-10'] = [
    { id: 'cat', level: 1, title: 'The cat and the balloon',
      ask: 'You rub a balloon on a cat. Before that, both were neutral. Now the balloon has a charge of \u22125.00 nC, and it sticks to the cat. No charge leaks away. What is the charge of the cat?',
      sketch: { w: 400, h: 212, still: .7, floor: p => { p.l(10, 203, 390, 203, 1.2).c('v').cv([[88, 184], [74, 193], [88, 202], [150, 204], [212, 202], [226, 193], [212, 184]]).l(88, 184, 106, 184).l(194, 184, 212, 184); [[74, -1], [226, 1]].forEach(([x, d]) => p.l(x, 192, x + 9 * d, 188, .8).l(x, 193, x + 10 * d, 194, .8).l(x, 194, x + 8 * d, 199, .8)); p.o(338, 187, 15).cv([[326, 180], [338, 190], [351, 192]], false, .7).cv([[331, 175], [341, 184], [353, 185]], false, .7).cv([[327, 194], [336, 180], [346, 175]], false, .7).cv([[323, 189], [306, 199], [288, 196], [276, 200]], false, .8).c('k'); },
        cat: (p, t) => p.at(150, 184, q => { const w = t ? Math.sin(t * 1.5) : 0, shut = t % 4.3 > 4.1; q.c('o').cv([[-36, -8], [-62, -4], [-82, -16], [-86 - 4 * w, -40], [-74 - 9 * w, -56], [-64 - 9 * w, -48]], false, 2.6).cv([[-19, -95], [-33, -70], [-43, -38], [-41, -10], [-30, -1], [0, 0], [30, -1], [41, -10], [43, -38], [33, -70], [19, -95]]).el(0, -118, 34, 27).pl([[-30, -130], [-32, -161], [-10, -143]]).pl([[30, -130], [32, -161], [10, -143]]).l(0, -144, 0, -133, .9).l(-8, -142, -7, -133, .9).l(8, -142, 7, -133, .9).l(-40, -56, -28, -52, .9).l(-43, -42, -30, -39, .9).l(-9, -46, -10, -6).l(9, -46, 10, -6).el(-13, -4, 9.5, 5).el(13, -4, 9.5, 5).c('k');
          if (shut) q.l(-16, -120, -8, -120, 1).l(8, -120, 16, -120, 1); else q.dot(-12, -120, 3.3).dot(12, -120, 3.3); q.c('r').pl([[-3.6, -112], [3.6, -112], [0, -108]], true).c('k').cv([[0, -108], [-3, -103], [-9, -104]], false, .8).cv([[0, -108], [3, -103], [9, -104]], false, .8); [-1, 1].forEach(d => q.l(20 * d, -110, 47 * d, -114, .5).l(20 * d, -106, 46 * d, -103, .5)); }),
        balloon: (p, t) => p.at(187, 124, q => { q.c('g').at(32, -14, z => z.cv([[0, 43], [-24, 27], [-34.5, 0], [-23, -28], [0, -36], [23, -28], [34.5, 0], [24, 27], [0, 43]]).pl([[0, 43], [-5, 50], [5, 50]], true).c('k').cv([[0, 50], [5, 60], [-2, 71], [3, 82]], false, .7), -.55).arc(32, -14, 28, -1, .15, .8).c('k'); }, t ? .035 * Math.sin(t * 2.1) : 0),
        fur: p => { p.c('o').l(178, 103, 187, 101, .7).l(174, 96, 187, 91, .7).l(190, 137, 199, 135, .7).l(192, 146, 204, 144, .7).c('k'); },
        charge: p => { minus(p, [[204, 98], [222, 90], [212, 111], [231, 107], [221, 126]]); p.c('b').t('-5.00 nC', 268, 100).c('k'); }, plus: p => { plus(p, [[166, 104], [153, 114], [173, 118], [161, 127], [180, 131]], 4.6); p.c('r').t('+5.00 nC', 14, 92).c('k'); } },
      steps: [
        { say: 'This cat loves balloons. You rub one on its fur, and now the balloon sticks to the cat. What is the charge of the cat?', draw: ['floor', 'cat', 'balloon', 'fur'] },
        { say: 'What do we know? Before, both were neutral. Now the balloon has a charge of minus 5 nanocoulombs.', given: ['"before: both neutral"', '"now:" q_{balloon} = -5.00 nC'], draw: 'charge' },
        { say: 'First I look at the two of them together. Before the rubbing, their total charge was zero.', w: '"before:" q_{cat} + q_{balloon} = 0 nC', fine: 'No, that line is right. Both were neutral, so together they were neutral, too.' },
        { say: 'Then the two touched each other. So now both of them have the same charge.', w: '"now:" q_{cat} = q_{balloon}' }
      ],
      after: [
        { say: 'So the cat has minus 5 nanocoulombs, too.', box: 'q_{cat} = -5.00 nC' },
        { say: 'Two minus charges push each other away. And still, this balloon sticks to the cat. How strange.', note: '"the cat pushes the balloon away"' }
      ],
      hint: 'Where did the balloon get its extra electrons?',
      caught: 'My pen was faster than my head. You are right.',
      fix: [
        ['"now:" q_{cat} + q_{balloon} = 0 nC', 'Right. Rubbing does not create charge. It only moves electrons from the fur to the balloon.'],
        ['"now:" q_{cat} = 0 nC', 'Then the extra electrons on the balloon would come from nowhere. But they come from the fur.'],
        ['"now:" q_{cat} = [q_{balloon} | 2]', 'Then the cat would have extra electrons, too. But it has lost some.']
      ],
      right: [
        { say: 'The balloon has minus 5. So the cat has plus 5 nanocoulombs, and together it is still zero.', box: 'q_{cat} = 0 nC - (-5.00 nC) = +5.00 nC', face: 'open', draw: 'plus' },
        { say: 'Now it fits. Plus and minus attract each other, so the balloon sticks. With my answer, it would jump off the cat.', note: '"plus and minus attract each other"' }
      ],
      check: ['Add up all the charge', 'Charge moves from one thing to another, but the total never changes. So the sum before and the sum after have to be the same.'],
      tell: { model: 'The cat cannot have the same charge as the balloon. Rubbing only moves electrons from the fur to the balloon, so the cat is now missing them and has +5.00 nC. I would add up all the charges before and after and check that both sums are equal.',
        keys: ['Rubbing moves electrons from the cat to the balloon, so the total charge stays zero', 'A way to notice it, for example comparing the total charge before and after'] } },

    { id: 'dinos', level: 2, title: 'Big dino, small dino',
      ask: 'Two plastic dinosaurs were rubbed with wool. The big one has a charge of \u22128.00 nC, and the small one has \u22122.00 nC. From center to center, they are 10.0 cm apart. Treat them as points. How big is the electric force of the small one on the big one?',
      sketch: { w: 400, h: 206, still: .8, table: p => { p.l(8, 158, 392, 158, 1.4).l(8, 165, 392, 165, .8); },
        big: (p, t) => p.at(112, 157, q => { const w = t ? Math.sin(t * 1.3) : 0, shut = t % 5.1 > 4.9; q.c('g').cv([[-92, -20 - 5 * w], [-66, -34 - 2 * w], [-42, -56], [-12, -70], [18, -66], [36, -74], [46, -98], [52, -122], [62, -138], [78, -140], [90, -130], [88, -121], [74, -117], [66, -106], [62, -84], [54, -52], [40, -34], [10, -27], [-20, -28], [-40, -34], [-64, -22 - 2 * w], [-92, -20 - 5 * w]]).pl([[20, -30], [20, 0], [35, 0], [36, -34]]).pl([[-34, -32], [-36, 0], [-21, 0], [-19, -29]]).pl([[6, -27], [5, -4], [15, -4]], false, .7).pl([[-10, -28], [-9, -4], [-17, -4]], false, .7).c('k'); if (shut) q.l(72, -129, 79, -129, .9); else q.dot(75, -130, 2.6); q.cv([[88, -122], [82, -121], [77, -124]], false, .8); }),
        small: (p, t) => p.at(312, 157, q => { const w = t ? Math.sin(t * 1.9 + 1) : 0, shut = (t + 2) % 3.7 > 3.5; q.c('o').cv([[-50, -20 + 4 * w], [-30, -29 + w], [-12, -44], [-2, -60], [2, -76], [16, -84], [36, -79], [42, -69], [36, -63], [20, -60], [16, -50], [17, -36], [10, -22], [-4, -16], [-18, -18], [-32, -20 + w], [-50, -20 + 4 * w]]).pl([[4, -17], [9, -8], [4, 0], [15, 0]]).pl([[-9, -17], [-5, -8], [-10, 0], [1, 0]]).cv([[16, -44], [24, -40], [24, -34]], false, .9).c('k'); if (shut) q.l(15, -74, 21, -74, .9); else q.dot(18, -75, 2.4); q.cv([[40, -69], [32, -67], [25, -70]], false, .8); }, 0, -1, 1),
        charge: p => { minus(p, [[78, 105], [98, 98], [120, 98], [142, 98], [88, 117], [109, 114], [131, 114], [167, 62]], 4.5); minus(p, [[310, 117], [315, 133]], 4.5); p.c('b').t('q_1', 40, 92, { a: 'center' }).t('q_2', 358, 104, { a: 'center' }).c('s').dash(112, 170, 112, 188).dash(312, 170, 312, 188).c('k').dim(112, 180, 312, 180, '10.0 cm', { s: 18 }); },
        forces: p => { p.dot(112, 46, 3).dot(312, 46, 3).c('r').a(107, 46, 47, 46, { w: 1.4 }).t('F', 78, 28, { a: 'center' }).a(317, 46, 377, 46, { w: 1.4 }).t('F', 346, 28, { a: 'center' }).c('k'); } },
      steps: [
        { say: 'You rub two plastic dinosaurs with wool. Now they push each other away. How hard does the small one push the big one?', draw: ['table', 'big', 'small'] },
        { say: 'What do we know? The charge of the big one, the charge of the small one, and the distance between them.', given: ['q_1 = -8.00 nC', 'q_2 = -2.00 nC', 'r = 10.0 cm'], draw: 'charge' },
        { say: 'This is a job for Coulomb\u2019s law. The two charges on top, and the distance squared below.', w: 'F = k [q_1 q_2 | r^2]', c: 'b', fine: LAW },
        { say: 'First, the big one pushes the small one. 8 times 2 is 16, and nano times nano is 10 to the minus 18. The force is 1.44 times 10 to the minus 5 newtons.', w: '"big on small:" F = [(8.99 * 10^9 N#.m^2/C^2)(16.0 * 10^{-18} C^2) | (0.100 m)^2] = 1.44 * 10^{-5} N', fine: 'No, that line is right. Minus times minus is plus, so I can leave out the signs.' },
        { say: 'Now the small one. It has only a quarter of the charge. So it pushes with only a quarter of the force.', w: '"small on big:" F = [1.44 * 10^{-5} N | 4]' }
      ],
      after: [
        { say: 'So the small one pushes the big one with 3.6 times 10 to the minus 6 newtons.', box: 'F = 3.60 * 10^{-6} N' },
        { say: 'It is a small dinosaur, after all. It does what it can.' }
      ],
      hint: 'Look at Coulomb\u2019s law again. How many charges are in it?',
      caught: 'You would be a good teacher. This is the line.',
      fix: [
        ['"small on big:" F = k [q_2 q_1 | r^2]', 'Right. Both charges are in the law. It does not matter who pushes whom.'],
        ['"small on big:" F = k [q_2 q_2 | r^2]', 'That is the force between two small dinosaurs. But one of them is big.'],
        ['"small on big:" F = 4 (1.44 * 10^{-5} N)', 'Then the small one would push four times as hard as the big one. But both forces come from the same law.']
      ],
      right: [
        { say: 'So it is the same calculation, and the same force. 1.44 times 10 to the minus 5 newtons.', box: 'F = k [q_2 q_1 | r^2] = 1.44 * 10^{-5} N', face: 'open', draw: 'forces' },
        { say: 'On smooth ice, the small one would slide away faster. But that is only because it has less mass. The push is the same.', note: '"the same push, but less mass"' }
      ],
      check: ['Forces come in equal pairs', 'When one thing pushes another, it is pushed back equally hard. It does not matter which one is bigger.'],
      tell: { model: 'The professor let the small dinosaur push less, because it has less charge. But Coulomb\u2019s law has both charges in it, so the small one pushes exactly as hard as the big one. When two things push each other, I would check that both forces are equally big.',
        keys: ['Both dinosaurs push equally hard, no matter which one has more charge', 'A way to notice it, for example comparing the two forces of the pair'] } },

    { id: 'bubbles', level: 2, title: 'Two shy soap bubbles',
      ask: 'Two soap bubbles carry the same kind of charge. They push each other away with 50.0 \u00b5N, and slowly they drift apart, until their centers are five times as far apart as before. No charge is lost. Treat them as points. How strong is the electric force between them now?',
      sketch: { w: 400, h: 196, still: 6, pair: (p, t) => { const k = t % 8.4, u = Math.min(1, Math.max(0, (k - .7) / 4.6)), d = Math.cbrt(27000 + u * (3375000 - 27000)), pop = k > 6.9 && k < 7.3, r = k >= 7.3 ? 23 * Math.min(1, (k - 7.3) / .9) : 23, D = k >= 7.3 ? 30 : d; [-1, 1].forEach(s => p.at(200 + s * D, 82 + (t ? 2.5 * Math.sin(t * 1.7 + s) : 0), q => { if (pop) { q.c('b'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; q.l(17 * Math.cos(a), 17 * Math.sin(a), 25 * Math.cos(a), 25 * Math.sin(a), .8); } q.c('k'); return; } if (r < 3) return; q.c('v').o(0, 0, r).c('s').arc(0, 0, r * .72, Math.PI * 1.02, Math.PI * 1.42, .9).c('g').arc(0, 0, r * .8, .1, .9, .7).c('o').arc(0, 0, r * .64, .2, .75, .6).c('k'); if (r > 18) minus(q, [[-2, -10], [-7, 3], [7, 2]], 4); })); },
        meadow: p => { p.c('g').cv([[8, 189], [100, 186], [200, 189], [300, 186], [392, 189]]); [26, 66, 104, 146, 244, 290, 330, 372].forEach((x, i) => p.l(x, 188, x - 5, 179, .8).l(x + 2, 188, x + 3, 175 + i % 3, .8).l(x + 4, 188, x + 10, 180, .8)); [[48, 'r', 162], [126, 'o', 166], [268, 'o', 164], [352, 'r', 160]].forEach(([x, c, y]) => p.c('g').l(x, 187, x + 1, y + 6).c(c).o(x + 1, y, 5.5).dot(x + 1, y, 1.6)); p.c('b').r4(190, 161, 21, 27).l(194, 168, 207, 168, .7).c('k').l(200, 161, 206, 149, 1.1).el(208, 142, 5.5, 7, 1.1); },
        dist: p => { p.c('s').dash(50, 34, 50, 56).dash(350, 34, 350, 56).dash(170, 112, 170, 124).dash(230, 112, 230, 124).c('k').dim(50, 26, 350, 26, '').t('r_2', 100, 12, { a: 'center' }).dim(170, 124, 230, 124, '').t('r_1', 246, 122); } },
      steps: [
        { say: 'Two soap bubbles, and both are charged. They push each other away, and slowly they drift apart. How strong is the push in the end?', draw: ['meadow', 'pair'] },
        { say: 'What do we know? At first, the push is 50 micronewtons. In the end, the bubbles are five times as far apart, from center to center.', given: ['F_1 = 50.0 #mN', 'r_2 = 5 r_1'], draw: 'dist' },
        { say: 'How does the push depend on the distance? For that, I need Coulomb\u2019s law.', w: 'F = k [q_1 q_2 | r^2]', c: 'b', fine: LAW },
        { say: 'The charges stay the same. Only the distance changes. Five times as far, so a fifth of the push.', w: 'F_2 = [F_1 | 5]' }
      ],
      after: [
        { say: '50 divided by 5 is 10. So the push is only 10 micronewtons now.', box: 'F_2 = [50.0 #mN | 5] = 10.0 #mN' },
        { say: 'Five times as far, five times as weak. I like it when nature is that simple.', note: '"5 times as far: 5 times as weak"' }
      ],
      hint: 'Read Coulomb\u2019s law again, slowly. What does it do with the distance?',
      caught: 'I was so proud of that line. But you are right.',
      fix: [
        ['F_2 = [F_1 | 5^2]', 'Right. The distance is squared. So I divide by 5, and then by 5 again.'],
        ['F_2 = [F_1 | 5 * 2]', 'Squared means 5 times 5, not 5 times 2.'],
        ['F_2 = 5^2 F_1', 'Then the push would get stronger when the bubbles drift apart. It is the other way around.']
      ],
      right: [
        { say: '5 times 5 is 25. So only 2 micronewtons are left.', box: 'F_2 = [50.0 #mN | 25] = 2.00 #mN', face: 'open' },
        { say: 'So the push fades much faster than I said. Twice as far, and only a quarter is left. Three times as far, only a ninth.', note: '"2 times as far:" [1 | 4] "   3 times:" [1 | 9] "   5 times:" [1 | 25]' }
      ],
      check: ['Is there a square?', 'When the distance is squared in the law, square the factor, too. Five times as far means divided by 5 times 5, not only by 5.'],
      tell: { model: 'The push was divided by 5, but it has to be divided by 5 times 5. In Coulomb\u2019s law, the distance is squared, so at five times the distance, the push is only 2.00 \u00b5N. Before I compare two distances, I would look for a square in the law.',
        keys: ['The distance is squared, so the push is divided by 25, not by 5', 'A way to notice it, for example looking for a square in Coulomb\u2019s law'] } },

    { id: 'cloud', level: 3, title: 'Inside a thundercloud',
      ask: 'The top of a thundercloud has a charge of +40.0 C, and the bottom has \u221240.0 C. A weather balloon floats between them. It is 2.50 km below the plus charge and 2.50 km above the minus charge. Treat both charges as points. How strong is the electric field at the balloon?',
      sketch: { w: 400, h: 228, still: .6, cloud: p => { p.c('s').cv([[72, 197], [44, 190], [30, 166], [40, 144], [24, 122], [34, 96], [58, 86], [62, 56], [92, 38], [122, 42], [146, 16], [188, 8], [226, 18], [258, 14], [292, 34], [322, 40], [342, 66], [336, 88], [364, 104], [372, 132], [356, 152], [366, 174], [354, 191], [328, 197]]).l(72, 197, 328, 197).c('k'); },
        rain: (p, t) => { p.c('b'); for (let i = 0; i < 12; i++) { const y = ((i * 7.3 + t * 26) % 24), x = 74 + i * 22.5; p.l(x - y * .15, 201 + y * .72, x - 1.4 - y * .15, 201 + y * .72 + 7, .8); } p.c('k'); },
        balloon: (p, t) => p.at(200 + (t ? 3 * Math.sin(t * .9) : 0), 106 + (t ? 2 * Math.sin(t * 1.4) : 0), q => { q.c('o').cv([[0, 19], [-13, 9], [-18, -5], [-11, -19], [0, -23], [11, -19], [18, -5], [13, 9], [0, 19]]).cv([[-11, -6], [-8, -14], [-2, -17]], false, .8).c('k').l(0, 19, 0, 28, .8).r4(-6, 28, 12, 10); }, t ? .05 * Math.sin(t * .9 + .5) : 0),
        charges: p => { plus(p, [[168, 32], [189, 28], [211, 28], [232, 32]], 5.5); minus(p, [[168, 180], [189, 184], [211, 184], [232, 180]], 5.5); p.c('r').t('+40.0 C', 72, 62).c('b').t('-40.0 C', 72, 164).c('k').dim(264, 34, 264, 104, '2.50 km', { s: 18 }).dim(264, 108, 264, 178, '2.50 km', { s: 18 }); },
        arrows: p => { p.c('r').a(173, 106, 173, 158, { w: 1.5 }).t('E_1', 155, 134, { a: 'center' }).c('b').a(225, 106, 225, 158, { w: 1.5 }).t('E_2', 243, 134, { a: 'center' }).c('k'); } },
      steps: [
        { say: 'This weather balloon measures the electric field in a thundercloud. How strong is the field, right in the middle?', draw: ['cloud', 'rain', 'balloon'] },
        { say: 'The top has plus 40 coulombs, and the bottom has minus 40 coulombs. The balloon is 2.5 kilometers away from each of them.', given: ['Q_1 = +40.0 C', 'Q_2 = -40.0 C', 'r = 2.50 km'], draw: 'charges' },
        { say: 'Each charge has its own field. The strength is k, times the size of the charge, divided by the distance squared.', w: 'E = k [Q | r^2]', c: 'b', fine: 'No, that line is right. That is how strong the field of one charge is.' },
        { say: 'First the plus charge. With 2,500 meters, its field is 5.75 times 10 to the 4 newtons per coulomb.', w: 'E_1 = [(8.99 * 10^9 N#.m^2/C^2)(40.0 C) | (2,500 m)^2] = 5.75 * 10^4 N/C', fine: 'No, that line is right. 2.5 kilometers is 2,500 meters.' },
        { say: 'Then the minus charge. It is equally big and equally far away. So its field is equally strong.', w: 'E_2 = 5.75 * 10^4 N/C', fine: 'No, that line is right. It only says how strong this field is, not where it points.' },
        { say: 'Now both of them together. One is plus, and one is minus. So I subtract.', w: 'E = E_1 - E_2' }
      ],
      after: [
        { say: 'The two cancel, and nothing is left.', box: 'E = 5.75 * 10^4 N/C - 5.75 * 10^4 N/C = 0 N/C' },
        { say: 'So in the middle of a thundercloud, there is no electric field at all. The balloon can go home.', note: '"nothing to measure"' }
      ],
      hint: 'Put a small plus charge where the balloon is. Which way would it go?',
      caught: 'Oh no. I was almost done.',
      fix: [
        ['E = E_1 + E_2', 'Right. The top pushes a plus charge down, and the bottom pulls it down. So both fields point the same way.'],
        ['E = E_1', 'Then the bottom of the cloud would do nothing. But it has a field, too.'],
        ['E = [E_1 + E_2 | 2]', 'That is the average of the two. But both fields are there at the same time, so they add up.']
      ],
      right: [
        { say: '5.75 plus 5.75 is 11.5. So the field is 1.15 times 10 to the 5 newtons per coulomb, and it points down.', box: 'E = 5.75 * 10^4 N/C + 5.75 * 10^4 N/C = 1.15 * 10^5 N/C', face: 'open', draw: 'arrows' },
        { say: 'Far away from the cloud, plus and minus almost cancel. But between them, they work together.', note: '"between + and -: the same direction"' }
      ],
      check: ['Draw both arrows first', 'An electric field has a direction. It points away from plus and toward minus. Draw one arrow for each charge, and then add or subtract.'],
      tell: { model: 'The professor subtracted the two fields, because one charge is plus and the other is minus. But at the balloon, the plus above and the minus below both make a field that points down, so they add up. Before I add or subtract, I would draw both fields as arrows.',
        keys: ['Between plus and minus, both fields point the same way, so they add up', 'A way to notice it, for example drawing one field arrow for each charge'] } }
  ];
})();
