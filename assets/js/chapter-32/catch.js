/* Chapter 32, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), soft = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
  /* a color of the pens, as pale as a (0..1) */
  const pale = (c, a) => 'rgba(' + [1, 3, 5].map(i => parseInt(I.color[c].slice(i, i + 2), 16)).join(',') + ',' + lim(a, 0, 1).toFixed(2) + ')';
  /* a nucleus: its balls lie at the places of list. red: which of them are protons */
  const balls = (p, x, y, list, red, r, al) => { const c = k => al == null ? k : pale(k, al); list.forEach(([a, b], i) => { if (!red.includes(i)) p.c(c('s')).o(x + a * r, y + b * r, r * .98, 1); }); list.forEach(([a, b], i) => { if (red.includes(i)) { const X = x + a * r, Y = y + b * r, k = r * .45; p.c(c('r')).o(X, Y, r * .98, 1.1).l(X - k, Y, X + k, Y, .8).l(X, Y - k, X, Y + k, .8); } }); return p.c('k'); };
  const HEX = rows => rows.flatMap((n, j) => Array.from({ length: n }, (_, i) => [2.08 * (i - (n - 1) / 2), 1.8 * (j - (rows.length - 1) / 2)]));
  /* a gamma ray on its way: a short wave around (x, y) that flies in the direction a (0 is to the right) */
  const gamma = (p, x, y, a, c) => p.at(x, y, z => z.c(c || 'v').wave(-9, 9, 0, 3.2, 6, 0, 1), a).c('k');
  /* Dominoes, seen from above. They stand on circles around O and fall outward, and each one hits two others. ROW: the angles in each step, R: the radius, W, H, T: how wide, tall and thick one is */
  const O = [216, 105], R = [8, 37, 72, 105], W = 16, H = 35, T = 6, ROW = [[0], [-.385, .385], [-.585, -.185, .185, .585], [-.693, -.477, -.293, -.077, .077, .293, .477, .693]];
  /* f: how far it has fallen (radians). From above, one sees its flat side with the dots, and its upper end */
  const domino = (p, n, a, f, c) => p.at(O[0], O[1], z => { const s = Math.sin(f), k = Math.cos(f), x0 = R[n] + T - T * k, x1 = x0 + H * s, x2 = R[n] + T + H * s; z.c(c).pl([[x0, -W / 2], [x2, -W / 2], [x2, W / 2], [x0, W / 2]], true, 1.1); if (s > .08) { z.l(x1, -W / 2, x1, W / 2, .9); if (s > .5) { z.l(x0 + H * s / 2, -W / 2 + 2, x0 + H * s / 2, W / 2 - 2, .7); [[.14, -.24], [.36, .24], [.64, -.24], [.75, 0], [.86, .24]].forEach(([u, v]) => z.dot(x0 + H * s * u, W * v, 1.1)); } } z.c('k'); }, a);
  /* how far the dominoes of step n have fallen at the time t. In the end they get up again */
  const fallen = (n, t) => { const k = t % 7.4, u = lim((k - .8 - .49 * n) / .6, 0, 1); return 1.43 * u * u * (1 - soft((k - 5.2) / 1.4)); };
  const COL = ['r', 'o', 'b', 'g'], step = (p, n, f) => ROW[n].forEach(a => domino(p, n, a, f, COL[n]));
  /* the time of the chain. The dominoes that come later follow it, so that all of them fall in step */
  let now = 0;

  L.catches['chapter-32'] = [
    { id: 'mango', level: 1, title: 'A mango in gamma rays',
      ask: 'A mango has a long trip ahead. So it gets a dose of 0.400 kGy of gamma rays, and it stays fresh longer. The mango has a mass of 0.500 kg. How much energy does it take in?',
      sketch: { w: 400, h: 210, still: 1.2, belt: p => { p.l(19, 166, 381, 166, 1.3).l(19, 190, 381, 190, 1.3).arc(20, 178, 12, PI / 2, PI * 1.5, 1.3).arc(380, 178, 12, -PI / 2, PI / 2, 1.3); [44, 106, 168, 230, 292, 354].forEach(x => p.o(x, 178, 8.5, 1).dot(x, 178, 1.6)); p.l(60, 190, 60, 204, 1.2).l(340, 190, 340, 204, 1.2); },
        source: p => { p.r4(14, 28, 54, 122, 1.3).c('o'); [28, 41, 54].forEach(x => p.r4(x - 4, 40, 8, 96, 1)); p.c('k').t('"cobalt-60"', 46, 14, { a: 'center', s: 16 }); },
        rays: (p, t) => { [[44, 0], [66, .55], [88, .2], [110, .8], [132, .42]].forEach(([y, o]) => { [0, .5].forEach(q => { const u = (t * .3 + o + q) % 1, x = 82 + 304 * u; gamma(p, x, y, 0, pale('v', Math.min(1, u * 10, (1 - u) * 10) * (x > 186 && x < 306 && y > 52 ? .55 : 1))); }); }); },
        mango: (p, t) => { p.at(236, 160, z => { z.c('o').cv([[-14, -110], [-38, -104], [-57, -84], [-64, -56], [-58, -28], [-38, -10], [-8, -5], [26, -9], [54, -22], [70, -38], [66, -54], [54, -72], [38, -92], [14, -107], [-14, -110]], false, 1.6).cv([[36, -84], [47, -70], [54, -56]], false, .8).c('k').cv([[-14, -110], [-16, -120], [-10, -128]], false, 1.4).c('g').cv([[-14, -119], [2, -131], [22, -127], [30, -117], [12, -113], [-2, -115], [-14, -119]], false, 1.2).l(-10, -119, 20, -120, .7).c('k');
          z.cv([[-38, -72], [-37, -59], [-24, -56], [-11, -60], [-9, -72], [-38, -72]], false, 1.3).cv([[5, -72], [7, -60], [20, -56], [33, -59], [34, -72], [5, -72]], false, 1.3).l(-9, -70, 5, -70, 1.2).l(-38, -71, -50, -74, 1).l(34, -71, 47, -75, 1); [[-34, -68, -28, -60], [-29, -70, -21, -59], [-23, -71, -15, -61], [9, -68, 15, -60], [14, -70, 22, -59], [20, -71, 28, -61]].forEach(q => z.l(...q, .8)); z.cv([[-16, -40], [-2, -33], [14, -40]], false, 1.3);
          const s = 4 * Math.sin(t * 3); z.cv([[-14, -7], [-16, 0], [-15, 5]]).cv([[-15, 5], [-22, 4], [-26, 6]]).cv([[16, -10], [18, 0], [17, 5]]).at(17, 5, w => w.cv([[0, 0], [7, -1], [11, 1]]), -Math.max(0, s) * .09); z.cv([[62, -34], [72, -34], [80, -38]]).cv([[-60, -48], [-72, -56], [-74, -70]]); }, .025 * Math.sin(t * 1.5)); },
        case: p => { p.r4(300, 126, 52, 38, 1.3).cv([[316, 126], [316, 119], [336, 119], [336, 126]], false, 1.3).l(310, 126, 310, 164, .8).l(342, 126, 342, 164, .8).c('b').o(326, 138, 5, .9).c('r').t('"NY"', 326, 154, { a: 'center', s: 15 }).c('k'); } },
      steps: [
        { say: 'This mango has a long trip ahead. So it gets some gamma rays, and it stays fresh longer. How much energy does it take in?', draw: ['belt', 'source', 'mango', 'case', 'rays'] },
        { say: 'What do we know? The dose is 0.4 kilogray, and the mango has a mass of half a kilogram.', given: ['"dose" = 0.400 kGy', 'm = 0.500 kg'] },
        { say: 'A kilogray is a thousand gray. And a gray is one joule for each kilogram. So the dose is 400 joules for each kilogram.', w: '0.400 kGy = 400 Gy = 400 J/kg', fine: 'No, that line is right. 400 gray means 400 joules in every kilogram.' },
        { say: 'A dose has to do with energy and mass. So I divide by the mass. 400 divided by 0.5 is 800.', w: 'E = [400 J/kg | 0.500 kg] = 800 J' }
      ],
      after: [
        { say: 'So the mango takes in 800 joules.', box: 'E = 800 J = 0.800 kJ' },
        { say: 'And half of this mango would take in twice as much. Small pieces must be very hungry.', note: '"half a mango:" 1,600 J' }
      ],
      hint: 'Read the unit of the dose out loud. What does it say about one kilogram?',
      caught: 'Nothing gets past you. This is the line.',
      fix: [
        ['E = (400 J/kg)(0.500 kg)', 'Right. A whole kilogram takes in 400 joules, and half a kilogram takes in half of that.'],
        ['E = [0.500 kg | 400 J/kg]', 'That is upside down. Then a bigger dose would mean less energy.'],
        ['E = 400 J', 'That would be the energy for a whole kilogram. But this mango has a mass of only half a kilogram.']
      ],
      right: [
        { say: 'Half of 400 is 200 joules. The kilograms cancel, and joules are left.', box: 'E = (400 J/kg)(0.500 kg) = 200 J', face: 'open' },
        { say: 'That is not much. It warms the mango by about a tenth of a degree Celsius.' },
        { say: 'More mango has to mean more energy. With my mistake, it was the other way around.', note: '"more mango, more energy"' }
      ],
      check: ['Read the unit out loud', 'Joules per kilogram means joules for each kilogram. When you say it like that, you hear what to do with the mass.'],
      tell: { model: 'The professor divided by the mass. But the dose is the energy for each kilogram, so it has to be multiplied by the mass, and that is 200 J. In my homework, I would check that a bigger mass takes in more energy.',
        keys: ['The dose is the energy for each kilogram, so we multiply by the mass', 'A way to notice it, for example asking whether more mango means more energy'] } },

    { id: 'dominoes', level: 2, title: 'A chain of dominoes',
      ask: 'In a chain reaction, one thing sets off two, and these two set off four. You build that with dominoes: every domino knocks over two new ones. One domino falls at the start. How many fall in step 10?',
      sketch: { w: 400, h: 210, still: 1.85, cat: p => { p.c('o').cv([[66, 58], [62, 34], [74, 44], [88, 50], [104, 50], [118, 43], [129, 33], [126, 58]], false, 1.4).cv([[66, 58], [58, 76], [62, 96], [78, 110], [97, 113], [116, 109], [131, 95], [134, 76], [126, 58]], false, 1.4).l(96, 52, 96, 62, 1).l(88, 53, 90, 61, 1).l(104, 53, 102, 61, 1).cv([[64, 98], [40, 112], [26, 140], [28, 172], [46, 192], [84, 197], [120, 192], [132, 174]], false, 1.4).cv([[122, 105], [130, 116], [133, 124]], false, 1.4).cv([[34, 128], [44, 132], [50, 140]], false, 1).cv([[28, 146], [38, 149], [44, 156]], false, 1).cv([[31, 166], [40, 166], [46, 170]], false, 1).cv([[92, 197], [94, 184], [106, 180], [118, 184], [120, 192]], false, 1.2);
          p.c('k').el(82, 76, 6, 7.5, 1).el(111, 76, 6, 7.5, 1).dot(84.5, 77, 2.8).dot(113.5, 77, 2.8).c('r').pl([[93, 88], [101, 88], [97, 92.5]], true, 1).c('k').cv([[97, 92.5], [93, 98], [86, 97]], false, .9).cv([[97, 92.5], [101, 98], [108, 97]], false, .9); [[70, 88, 46, 84], [70, 92, 46, 95], [123, 88, 147, 83], [123, 92, 147, 94]].forEach(q => p.l(...q, .6)); },
        tail: (p, t) => { const s = 7 * Math.sin(t * 2.2); p.c('o').cv([[30, 176], [16, 182], [9 + s * .3, 164], [14 + s, 142], [10 + s * 1.3, 124]], false, 1.5).c('k'); },
        chain: (p, t) => { now = t; [0, 1, 2].forEach(n => step(p, n, fallen(n, t))); const k = t % 7.4, d = 26 * (soft((k - .25) / .55) - soft((k - 1.25) / .7)); p.c('o').cv([[133, 124], [150, 114 - d * .05], [168 + d, 98], [184 + d, 95], [196 + d, 99], [198 + d, 106], [193 + d, 113], [180 + d, 114], [166 + d * .8, 118], [146, 142], [132, 174]], false, 1.4).l(190 + d, 102, 197 + d, 102, .8).l(190 + d, 107, 198 + d, 107, .8).l(150 + d * .4, 116, 153 + d * .4, 124, .9).l(160 + d * .6, 108, 163 + d * .6, 117, .9).c('k'); },
        names: p => { p.c('r').t('"start"', 354, 12, { s: 15 }).c('o').t('"step 1"', 354, 28, { s: 15 }).c('b').t('"step 2"', 354, 44, { s: 15 }).c('k'); },
        third: (p, t) => { step(p, 3, fallen(3, now) * soft(t / 1.2)); p.c('g').t('"step 3"', 354, 194, { s: 15 }).c('k'); } },
      steps: [
        { say: 'This is a chain reaction, built with dominoes. The cat pushes the first one. Then every domino knocks over two new ones.', draw: ['cat', 'tail', 'chain', 'names'] },
        { say: 'One domino falls at the start, and each one knocks over two more. How many fall in step 10?', given: ['"start:" 1 "domino"', '"each one:" 2 "new ones"'] },
        { say: 'In step 1, the first domino knocks over two.', w: '"step 1:" 2', fine: 'No, that line is right. One domino knocks over two.' },
        { say: 'In step 2, these two knock over two each. That is 4.', w: '"step 2:" 2 * 2 = 4', fine: 'No, that line is right. Two dominoes knock over two each.' },
        { say: 'First 2, then 4. So there are 2 more in every step. The number of dominoes is 2 times the number of the step.', w: 'N = 2 n' }
      ],
      after: [
        { say: 'And in step 10, that is 2 times 10. So 20 dominoes fall.', box: 'N = 2 (10) = 20' },
        { say: '20 dominoes. I can set them up during a coffee break.', note: '"20 dominoes: one coffee break"' }
      ],
      hint: 'Do not jump to step 10. How many fall in step 3?',
      caught: 'You found it. Now help me to fix it.',
      fix: [
        ['N = 2^n', 'Right. Each step has twice as many as the step before.'],
        ['N = n^2', 'That fits step 2. But in step 1, there would be only one domino.'],
        ['N = n + 2', 'That fits step 2. But in step 1, there would be three dominoes.']
      ],
      right: [
        { say: 'Look at step 3. Each of the 4 dominoes knocks over two. That is 8, and not 6.', w: '"step 3:" 2 * 4 = 8', draw: 'third' },
        { say: 'In step 10, it is 2 to the power of 10. So 1,024 dominoes fall, all in one step. That takes more than a coffee break.', box: 'N = 2^{10} = 1,024', face: 'open' },
        { say: 'With 2 and 4, both rules fit. Only step 3 shows the difference. So do not trust a rule after two steps.', note: '"2, 4, 8, 16, 32, ..."' }
      ],
      check: ['Two more, or two times?', 'When something grows, write down the first four steps. Then you see whether you add the same number each time, or multiply by it.'],
      tell: { model: 'Every domino knocks over two new ones, so the number doubles in every step. The professor only added 2 each time, but it is 2 to the power of *n*. I would write down a few more steps, because 2 and 4 alone fit both rules.',
        keys: ['The number doubles in every step, so it is 2 to the power of *n*', 'A way to notice it, for example writing down a few more steps'] } },

    { id: 'pellet', level: 2, title: 'One small pellet of fuel',
      ask: 'A pellet of fuel for a reactor is about as small as the eraser on a pencil. It holds 0.350 g of uranium-235. How much energy comes out when all of these nuclei split? Each one gives 200 MeV. (1 MeV = 1.60 \u00d7 10^{\u221213} J. Avogadro\u2019s number is 6.02 \u00d7 10^{23} for each mole.)',
      sketch: { w: 400, h: 212, still: .5, table: p => { p.l(6, 200, 394, 200, 1.4); },
        pencil: p => { p.c('o').l(8, 168, 112, 168, 1.2).l(8, 178, 112, 178, .8).l(8, 189, 112, 189, .8).l(8, 198, 112, 198, 1.2).c('s').r4(112, 167, 24, 32, 1.1); [118, 124, 130].forEach(x => p.l(x, 168, x, 198, .8)); p.c('r').cv([[136, 168], [158, 167], [167, 174], [168, 191], [159, 199], [136, 198]], false, 1.3).c('k'); },
        pellet: p => { p.el(212, 162, 17, 5, 1.3).l(195, 162, 195, 195, 1.3).l(229, 162, 229, 195, 1.3).cv([[195, 195], [203, 199], [221, 199], [229, 195]], false, 1.3).c('s'); [[199, 172, 206, 190], [205, 174, 212, 192], [212, 174, 219, 191], [219, 172, 225, 186]].forEach(q => p.l(...q, .6)); p.c('k').t('"eraser"', 146, 154, { a: 'center', s: 16 }).t('"pellet"', 204, 143, { a: 'center', s: 16 }); },
        ant: (p, t) => { const a = .12 * Math.sin(t * 3), b = .1 * Math.sin(t * 2.3 + 1); p.c('k').el(272, 183, 9.5, 8, 1.2).cv([[281, 184], [286, 181], [294, 182], [298, 186]], false, 1.2).cv([[281, 187], [288, 190], [297, 189]], false, 1.2).el(312, 185, 14, 8.5, 1.2).dot(268, 181, 1.7).arc(269, 184.5, 4, .6, PI - .3, .8); [[284, 188, 280, 193, 276, 200], [289, 189, 289, 194, 287, 200], [294, 188, 299, 193, 303, 200], [286, 188, 283, 194, 282, 200], [292, 188, 295, 194, 295, 200]].forEach(q => p.cv([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], false, .8)); p.at(266, 176, z => z.cv([[0, 0], [-6, -8], [-14, -9]], false, .9), a).at(271, 175, z => z.cv([[0, 0], [-3, -11], [-11, -15]], false, .9), b); },
        lens: p => { p.o(312, 74, 62, 1.4).c('s').dash(231, 158, 268, 118, 9).dash(232, 165, 292, 135, 9).c('k'); },
        /* 6 protons and 9 neutrons before, and as many after. A real nucleus of uranium has many more */
        split: (p, t) => { const k = t % 4.4, x = 312, y = 74, q = 5.6; if (k < 1.1) { const u = k / 1.1; balls(p, x + 6, y, HEX([3, 4, 4, 3]), [0, 2, 4, 6, 9, 12], q); balls(p, x - 50 + 26 * u, y, [[0, 0]], [], q); } else { const u = Math.min(1, (k - 1.1) / 1.6), e = 1 - (1 - u) * (1 - u), al = Math.min(1, (4.4 - k) * 2.5); balls(p, x - 8 - 24 * e, y - 5 - 21 * e, HEX([2, 3, 1]), [0, 3, 5], q, al); balls(p, x + 12 + 18 * e, y + 5 + 22 * e, HEX([1, 3, 2]), [0, 2, 4], q, al); [[.35, -.95], [-.45, .85], [1.02, -.25]].forEach(([a, b]) => balls(p, x + a * (14 + 34 * e), y + b * (14 + 34 * e), [[0, 0]], [], q, al)); } },
        coal: p => { p.pl([[22, 62], [32, 104], [116, 104], [126, 62]], true, 1.4).o(48, 114, 9, 1.3).o(100, 114, 9, 1.3).dot(48, 114, 1.6).dot(100, 114, 1.6).l(10, 124, 140, 124, 1).cv([[26, 62], [32, 50], [44, 48], [50, 58]]).cv([[44, 48], [54, 36], [68, 38], [72, 52]]).cv([[68, 38], [82, 32], [94, 40], [92, 54]]).cv([[92, 48], [106, 46], [118, 54], [122, 62]]).cv([[50, 60], [60, 50], [72, 52], [80, 61]]).cv([[80, 60], [90, 52], [102, 54], [106, 62]]).t('"1 t of coal"', 74, 84, { a: 'center', s: 17 }); } },
      steps: [
        { say: 'This is a pellet of fuel for a reactor. It is as small as the eraser on a pencil. How much energy is in it?', draw: ['table', 'pencil', 'pellet', 'ant', 'lens', 'split'] },
        { say: 'What do we know? It holds 0.35 grams of uranium-235. And each of these nuclei gives 200 million electron volts when it splits.', given: ['m = 0.350 g', '"one nucleus:" 200 MeV', '1 MeV = 1.60 * 10^{-13} J', 'N_A = 6.02 * 10^{23} "per mole"'] },
        { say: 'In joules, that is 3.2 times 10 to the minus 11 for each nucleus.', w: 'E_1 = (200)(1.60 * 10^{-13} J) = 3.20 * 10^{-11} J', fine: 'No, that line is right. That is the energy of one nucleus, in joules.' },
        { say: 'How many nuclei are there? Avogadro\u2019s number tells me. I have 0.35 grams, so I multiply it by 0.35.', w: 'N = (0.350)(6.02 * 10^{23}) = 2.11 * 10^{23}' }
      ],
      after: [
        { say: 'Now I multiply the two. That is 6.75 times 10 to the 12 joules.', box: 'E = N E_1 = (2.11 * 10^{23})(3.20 * 10^{-11} J) = 6.75 * 10^{12} J' },
        { say: 'It takes about 230 tons of coal to get that much heat. Coal should be a little embarrassed.', note: '"about as much as 230 t of coal"' }
      ],
      hint: 'Avogadro\u2019s number counts the atoms in one mole. How many grams are in one mole of uranium-235?',
      caught: 'You see everything. This is the line.',
      fix: [
        ['N = [0.350 g | 235 g] (6.02 * 10^{23})', 'Right. One mole of uranium-235 has a mass of 235 grams. This is only a small part of it.'],
        ['N = [235 g | 0.350 g] (6.02 * 10^{23})', 'Then a smaller pellet would hold more nuclei. It cannot be that way around.'],
        ['N = [0.350 g | 92 g] (6.02 * 10^{23})', '92 is the number of protons. But the neutrons have mass, too.']
      ],
      right: [
        { say: 'So there are 8.97 times 10 to the 20 nuclei, far fewer than before.', w: 'N = [0.350 g | 235 g] (6.02 * 10^{23}) = 8.97 * 10^{20}' },
        { say: 'Times the energy of one nucleus, that is 2.87 times 10 to the 10 joules. That is still about as much heat as from a ton of coal.', box: 'E = N E_1 = (8.97 * 10^{20})(3.20 * 10^{-11} J) = 2.87 * 10^{10} J', face: 'open', draw: 'coal' },
        { say: 'In my wrong line, the grams were gone. When a unit disappears without a reason, look again.', note: '"where did the grams go?"' }
      ],
      check: ['A mole or a gram?', 'Avogadro\u2019s number counts the atoms in one mole, not in one gram. So turn the grams into moles first.'],
      tell: { model: 'The professor treated 0.350 g like 0.350 moles. But one mole of uranium-235 has a mass of 235 g, so the grams have to be divided by 235 g first. I would keep the units in every line and see whether the grams cancel.',
        keys: ['Avogadro\u2019s number is for one mole, so the grams have to become moles first', 'A way to notice it, for example checking whether the grams really cancel'] } },

    { id: 'moonfuel', level: 3, title: 'Fuel from the Moon',
      ask: 'In the dust of the Moon, there is helium-3. One day, it could be fuel for fusion: an atom of deuterium (2.014102 u) and one of helium-3 (3.016029 u) become one of helium-4 (4.002602 u) and one of ordinary hydrogen (1.007825 u). How much energy comes out? (1 u is worth 931.5 MeV.)',
      sketch: { w: 400, h: 214, still: 1, moon: p => { p.cv([[6, 112], [70, 108], [150, 111], [240, 107], [320, 111], [394, 108]], false, 1.4).el(250, 119, 22, 4, .8).el(352, 121, 15, 3, .8).el(34, 120, 14, 3, .8).c('b').o(330, 34, 20).c('g').cv([[318, 24], [327, 19], [335, 25], [329, 33], [321, 32], [318, 24]], false, .9).cv([[331, 42], [341, 37], [345, 43], [338, 49], [331, 42]], false, .9).c('k'); [[20, 22], [58, 48], [196, 16], [252, 30], [284, 62], [382, 66], [222, 60], [376, 14]].forEach(([x, y], i) => p.dot(x, y, i % 3 ? .9 : 1.3)); },
        digger: (p, t) => { const k = t % 5, a = k < 1.4 ? soft(k / 1.4) : k < 2.2 ? 1 : 1 - soft((k - 2.2) / 1.6), load = k > 1.3 && k < 4.9; p.r4(76, 58, 50, 30, 1.3).cv([[72, 90], [66, 98], [72, 107], [128, 107], [135, 98], [129, 90], [72, 90]], false, 1.3); [80, 94, 108, 122].forEach(x => p.o(x, 98.5, 5.5, 1)); p.l(94, 58, 94, 48, 1.2).l(108, 58, 108, 48, 1.2).r4(80, 28, 42, 20, 1.2).o(92, 38, 6.5, 1).o(110, 38, 6.5, 1).dot(94, 38.6, 2).dot(112, 38.6, 2).c('r').l(101, 28, 101, 19, 1).o(101, 16, 3, 1).c('b').r4(84, 66, 20, 12, .9).c('k').arc(114, 71, 5, .4, PI - .4, .9);
          const ex = 126 + 40 * Math.cos(-.75 + .95 * a), ey = 66 + 40 * Math.sin(-.75 + .95 * a), sx = ex + 34 * Math.cos(.1 + .75 * a), sy = ey + 34 * Math.sin(.1 + .75 * a); p.l(126, 66, ex, ey, 1.6).dot(ex, ey, 2.4).l(ex, ey, sx, sy, 1.6); p.at(sx, sy, z => { z.cv([[-9, -3], [-8, 7], [0, 10], [9, 7], [12, -4]], false, 1.4).l(-9, -3, 12, -4, 1); if (load) { z.c(pale('s', (4.9 - k) * 2)); [[-4, -6], [2, -7.5], [7, -6], [-1, -10], [4, -11]].forEach(([x, y]) => z.dot(x, y, 1.6)); z.c('k'); } }, .45 * a - .1); p.c('s').cv([[174, 111], [184, 102], [196, 98], [208, 102], [217, 110]], false, 1.1); [[188, 106], [197, 103], [205, 107]].forEach(([x, y]) => p.dot(x, y, 1)); p.c('k'); },
        fuse: (p, t) => { const s = 3 * Math.sin(t * 1.8), r = 8.5; balls(p, 40 + s, 158, [[-1.02, 0], [1.02, 0]], [0], r); balls(p, 108 - s, 158, [[-1.02, .75], [1.02, .75], [0, -1]], [0, 2], r); p.a(146, 158, 186, 158, { w: 1.4 }); balls(p, 228 + s, 158, [[-1.02, -1], [1.02, -1], [-1.02, 1], [1.02, 1]], [0, 3], r); balls(p, 318 + 2 * s, 158, [[0, 0]], [0], r); p.t('+', 74, 158, { a: 'center', s: 22 }).t('+', 274, 158, { a: 'center', s: 22 }); },
        names: p => { [['deuterium', 40], ['helium-3', 112], ['helium-4', 228], ['hydrogen', 320]].forEach(([n, x]) => p.t('"' + n + '"', x, 192, { a: 'center', s: 16 })); } },
      steps: [
        { say: 'In the dust of the Moon, there is helium-3. One day, it could be fuel for a fusion reactor. How much energy would one atom of it give?', draw: ['moon', 'digger'] },
        { say: 'Deuterium and helium-3 go in. Helium-4 and ordinary hydrogen come out. And here are the masses of all four atoms.', given: ['"deuterium:" 2.014102 u', '"helium-3:" 3.016029 u', '"helium-4:" 4.002602 u', '"hydrogen:" 1.007825 u'], draw: ['fuse', 'names'] },
        { say: 'First the mass before. I add deuterium and helium-3.', w: 'm_{before} = 2.014102 u + 3.016029 u = 5.030131 u', fine: 'No, that line is right. These are the two atoms that go in.' },
        { say: 'The mass that is missing afterward has turned into energy. 1 u is worth 931.5 million electron volts.', w: 'E = #Dm (931.5 MeV/u)', c: 'b', fine: 'No, that line is right. That is Einstein\u2019s formula, in handy units.' },
        { say: 'And afterward? The two atoms have joined, so there is one atom of helium-4.', w: 'm_{after} = 4.002602 u' }
      ],
      after: [
        { say: 'So a little more than 1 u is missing.', w: '#Dm = 5.030131 u - 4.002602 u = 1.027529 u' },
        { say: 'Times 931.5, that is 957 million electron volts.', box: 'E = (1.027529 u)(931.5 MeV/u) = 957 MeV' },
        { say: 'A fifth of all the mass has turned into energy. Even the Sun would be jealous.', note: '"a fifth of the mass is gone"' }
      ],
      hint: 'Count the protons that go in. Then count the ones that come out.',
      caught: 'Fair enough. That line does not hold.',
      fix: [
        ['m_{after} = 4.002602 u + 1.007825 u', 'Right. The hydrogen comes out, too, and its mass counts.'],
        ['m_{after} = 1.007825 u', 'Now the helium is missing. But both of them come out.'],
        ['m_{after} = 5.030131 u', 'Then no mass would be missing, and no energy would come out.']
      ],
      right: [
        { say: 'Together, they have almost the same mass as before.', w: 'm_{after} = 4.002602 u + 1.007825 u = 5.010427 u' },
        { say: 'So only about 0.02 u is missing.', w: '#Dm = 5.030131 u - 5.010427 u = 0.019704 u' },
        { say: 'Times 931.5, that is 18.4 million electron volts.', box: 'E = (0.019704 u)(931.5 MeV/u) = 18.4 MeV', face: 'open' },
        { say: 'Three protons go in, and three have to come out. In my line, there were only two. Protons do not disappear like that.', note: '"3 protons in, 3 protons out"' }
      ],
      check: ['Count before and after', 'In a nuclear reaction, count the nucleons and the charges, before and after. Both sums have to be the same.'],
      tell: { model: 'The hydrogen was missing. It comes out of the reaction together with the helium-4, so both masses have to be added. I would count the nucleons: 5 go in, so 5 have to come out, and helium-4 has only 4.',
        keys: ['The hydrogen comes out, too, so its mass has to be added', 'A way to notice it, for example counting the protons or nucleons before and after'] } }
  ];
})();
