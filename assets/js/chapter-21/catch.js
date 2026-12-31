/* Chapter 21, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const TAU = 2 * Math.PI, OHM = 'No, that line is right. It is Ohm\u2019s law.', lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* somebody who turns the crank of a small generator on the table. x: the middle of the generator, d = 1: stands to the left of it, a: the angle of the crank */
  const friend = (p, x, d, a) => {
    const X = x - 52 * d, S = [X, 114], H = [x + 13 * Math.cos(a), 131 + 13 * Math.sin(a)], n = Math.hypot(H[0] - S[0], H[1] - S[1]), k = Math.sqrt(Math.max(0, 34 * 34 - n * n / 4)), E = [(S[0] + H[0]) / 2 - d * (H[1] - S[1]) / n * k * .9, (S[1] + H[1]) / 2 + d * (H[0] - S[0]) / n * k * .9];
    p.o(X, 84, 16).dot(X - 5, 82, 1.7).dot(X + 6, 82, 1.7).arc(X, 86, 7.5, .5, Math.PI - .5, .8).l(X, 100, X, 156).pl([[X, 156], [X - 10, 182], [X - 14, 206], [X - 14 + 8 * d, 206]]).pl([[X, 156], [X + 8, 182], [X + 12, 206], [X + 12 + 8 * d, 206]]).cv([S, [X - 9 * d, 131], [X - 5 * d, 150]]);
    p.r4(x - 21, 112, 42, 38, 1.3).c('s').o(x, 131, 15.5, .6).c('r').l(x, 131, H[0], H[1], 1.7).c('k').dot(x, 131, 2.6).cv([S, E, H]).dot(H[0], H[1], 3.6);
  };
  /* small lamps on a wire: they glow in turn */
  const lights = (p, list, t) => { list.forEach(([x, y], i) => { const g = t ? .5 + .5 * Math.sin(t * 2.6 + i * 2.1) : .6; p.c('rogv'[i % 4]).o(x, y, 3.2 + .9 * g, 1.1).dot(x, y, 1 + g); }); p.c('k'); };
  const TREE = [[132, 190], [110, 166], [140, 158], [172, 160], [150, 136], [118, 128], [142, 112], [164, 106], [140, 90], [128, 84], [146, 68], [140, 50]], SNOW = [[264, 190], [284, 189], [303, 178], [304, 158], [280, 151], [263, 140], [266, 124], [284, 133], [301, 124]];

  /* no snow in front of the writing */
  const SIGNS = [[0, 154, 64, 194], [166, 80, 224, 104], [312, 152, 370, 198], [194, 0, 304, 30]];

  L.catches['chapter-21'] = [
    { id: 'penguin', level: 1, title: 'The penguin starts to dance',
      ask: 'A toy penguin dances on one battery. The battery has an emf of 1.50 V and an inner resistance of 0.400 \u03a9. While the penguin dances, it takes a current of 0.500 A. How big is the voltage between the two ends of the battery then?',
      sketch: { w: 400, h: 212, still: .5, battery: p => { p.c('b').pl([[190, 104], [226, 104], [226, 186], [258, 186]], false, 1.2).pl([[18, 104], [10, 104], [10, 198], [258, 198]], false, 1.2).c('k').r4(18, 70, 164, 68, 1.4).r4(182, 90, 8, 28, 1.3).c('r').l(160, 82, 172, 82, 1.4).l(166, 76, 166, 88, 1.4).c('b').l(27, 82, 39, 82, 1.4).c('k').dim(18, 50, 190, 50, 'V', { side: -1 }); },
        inside: p => { p.c('s').l(26, 104, 58, 104).l(66, 104, 92, 104).l(146, 104, 182, 104).c('k').l(58, 97, 58, 111, 2.3).l(66, 90, 66, 118, 1.1).zig(90, 104, 148, 104, 5, 6.5, 1.1).t('1.50 V', 62, 128, { a: 'center', s: 17 }).t('0.400 #O', 126, 128, { a: 'center', s: 17 }); },
        stage: p => { p.el(312, 180, 54, 8, 1.2).cv([[258, 181], [259, 199], [312, 207], [365, 199], [366, 181]], false, 1.2); },
        penguin: (p, t) => { const s = t ? Math.sin(t * 3.6) : 0, hop = t ? 4 * Math.abs(Math.cos(t * 3.6)) : 0; p.at(312, 179 - hop, q => { q.cv([[-26, -8], [-34, -36], [-27, -68], [-17, -84], [-22, -104], [-13, -121], [0, -126], [13, -121], [22, -104], [17, -84], [27, -68], [34, -36], [26, -8], [0, -1], [-26, -8]], false, 1.3).cv([[-15, -8], [-21, -34], [-14, -62], [0, -70], [14, -62], [21, -34], [15, -8]], false, .9).dot(-7, -106, 2.5).dot(7, -106, 2.5).c('o').pl([[-6, -98], [6, -98], [0, -89]], true, 1.2).el(-13, -2, 11, 4.2, 1.2).el(13, -2, 11, 4.2, 1.2).c('r').pl([[0, -79], [-11, -85], [-11, -73], [0, -79], [11, -85], [11, -73], [0, -79]], false, 1.1).c('k').cv([[-28, -66], [-42 - 5 * s, -54 - 8 * s], [-50 - 5 * s, -38 - 16 * s], [-32, -46]], false, 1.2).cv([[28, -66], [42 - 5 * s, -54 + 8 * s], [50 - 5 * s, -38 + 16 * s], [32, -46]], false, 1.2); }, .11 * s);
          [[250, 74, 0], [378, 66, .5]].forEach(([x, y, f]) => { const u = ((t || .4) * .4 + f) % 1, Y = y - 34 * u, X = x + 4 * Math.sin(u * 6); p.c('v').dot(X, Y, 3.6).l(X + 3.4, Y, X + 3.4, Y - 16, 1).cv([[X + 3.4, Y - 16], [X + 9, Y - 12], [X + 9, Y - 6]], false, 1).c('k'); }); } },
      steps: [
        { say: 'This penguin dances on one battery. How big is the voltage between the ends of the battery while it dances?', draw: ['battery', 'stage', 'penguin'] },
        { say: 'What do we know? The emf is 1.5 volts. That is how hard the battery pushes. Its inner resistance is 0.4 ohms, and the penguin takes 0.5 amps.', given: ['"emf" = 1.50 V', 'r = 0.400 #O', 'I = 0.500 A'], draw: 'inside' },
        { say: 'The current has to get through the inner resistance, too. 0.5 times 0.4 is 0.2 volts.', w: 'I r = (0.500 A)(0.400 #O) = 0.200 V', fine: 'No, that line is right. It is Ohm\u2019s law, for the inside of the battery.' },
        { say: 'So there are 1.5 volts from the emf, and 0.2 volts from the inner resistance. I put them together.', w: 'V = 1.50 V + 0.200 V' }
      ],
      after: [
        { say: 'That is 1.7 volts.', box: 'V = 1.70 V' },
        { say: 'So when this battery has to work, it gets even stronger. I wish I were like that.', note: '1.70 V > 1.50 V' }
      ],
      hint: 'Does a resistance give you volts, or does it take some away?',
      caught: 'My secret is out. This line is wrong.',
      fix: [
        ['V = 1.50 V - 0.200 V', 'Right. The inner resistance keeps a part of the volts for itself. Only the rest gets out.'],
        ['V = 1.50 V', 'That is the voltage when nothing is connected. But now a current flows through the battery.'],
        ['V = 0.200 V', 'Those are the volts that get lost inside. I want to know what is left.']
      ],
      right: [
        { say: '1.5 minus 0.2 is 1.3. So the penguin gets 1.3 volts.', box: 'V = 1.50 V - 0.200 V = 1.30 V', face: 'open' },
        { say: 'The more current the penguin takes, the more volts stay inside the battery.', note: '"more current, fewer volts outside"' }
      ],
      check: ['A battery that works shows less', 'While a battery feeds something, the voltage between its ends is smaller than its emf. If yours is bigger, look at the sign.'],
      tell: { model: 'The professor added the voltage of the inner resistance to the emf. But while a current flows, the battery keeps 0.200 V for itself, so the penguin gets only 1.30 V. I would compare my result with the emf, because a battery in use always gives less.',
        keys: ['The inner resistance takes volts away, so the voltage is less than the emf', 'A way to notice it, for example comparing the voltage with the emf'] } },

    { id: 'tug', level: 2, title: 'Electric tug of war',
      ask: 'Two friends each turn the crank of a small generator. One generator has an emf of 9.00 V, and the other one has an emf of 6.00 V. Both are in one loop with a lamp, and they push against each other. The lamp has a resistance of 5.00 \u03a9, and nothing else in the loop has any resistance. How big is the current?',
      sketch: { w: 400, h: 214, still: .4, table: p => { p.add([[8, 207], [392, 207]], 1.1).r4(74, 150, 252, 8, 1.2).l(86, 158, 86, 206).l(314, 158, 314, 206); },
        loop: p => { p.c('b').pl([[112, 112], [112, 60], [184, 60]], false, 1.2).pl([[216, 60], [288, 60], [288, 112]], false, 1.2).add([[133, 142], [267, 142]], 1.2).c('k').lamp(200, 60, 16).c('o'); [-2.5, -2.05, -1.57, -1.1, -.65, .8, 1.57, 2.35].forEach(a => p.l(200 + 21 * Math.cos(a), 60 + 21 * Math.sin(a), 200 + 28 * Math.cos(a), 60 + 28 * Math.sin(a), .9)); p.c('r'); [[121, 105], [279, 105]].forEach(([x, y]) => p.l(x - 4, y, x + 4, y, 1.1).l(x, y - 4, x, y + 4, 1.1)); p.c('k'); },
        one: (p, t) => friend(p, 112, 1, .5 + (t || 0) * 5.4), two: (p, t) => friend(p, 288, -1, 2.2 - (t || 0) * 3.6),
        data: p => { p.c('b').a(120, 40, 170, 40, { w: 1.5 }).a(280, 40, 238, 40, { w: 1.5 }).c('k').t('9.00 V', 142, 20, { a: 'center', s: 19 }).t('6.00 V', 260, 20, { a: 'center', s: 19 }).t('5.00 #O', 200, 104, { a: 'center', s: 18 }); } },
      steps: [
        { say: 'Two friends play tug of war with electricity. Each one turns a small generator, and the two generators push against each other. How big is the current?', draw: ['table', 'loop', 'one', 'two'] },
        { say: 'One generator has an emf of 9 volts, and the other one has 6. Between them, there is a lamp with 5 ohms.', given: ['"emf"_1 = 9.00 V', '"emf"_2 = 6.00 V', 'R = 5.00 #O'], draw: 'data' },
        { say: 'How many volts drive the current? In a tug of war, the stronger one wins. So I count only the 9 volts.', w: 'V = "emf"_1 = 9.00 V' }
      ],
      after: [
        { say: 'Then I divide by the resistance.', w: 'I = [V | R]', c: 'b', fine: OHM },
        { say: '9 divided by 5 is 1.8. So the current is 1.8 amps.', box: 'I = [9.00 V | 5.00 #O] = 1.80 A' },
        { say: 'Winner takes all.' }
      ],
      hint: 'What if both friends were equally strong?',
      caught: 'I admit it. This line is wrong.',
      fix: [
        ['V = "emf"_1 - "emf"_2', 'Right. The weaker one still pushes back. That takes 6 of the 9 volts away.'],
        ['V = "emf"_1 + "emf"_2', 'That would be right if both of them pushed the same way. But they push against each other.'],
        ['V = ["emf"_1 + "emf"_2 | 2]', 'That is the average. But this is a fight, not a compromise.']
      ],
      right: [
        { say: '9 minus 6 is 3 volts.', w: 'V = 9.00 V - 6.00 V = 3.00 V' },
        { say: 'And 3 divided by 5 is 0.6. So the current is only 0.6 amps.', box: 'I = [3.00 V | 5.00 #O] = 0.600 A', face: 'open' },
        { say: 'And if both sides push with 9 volts? 9 minus 9 is zero, and the lamp goes dark. My first line could not explain that.', note: '9.00 V - 9.00 V = 0 V' }
      ],
      check: ['Once around the loop', 'Go once around the circuit. Whatever pushes with you counts plus. Whatever pushes against you counts minus.'],
      tell: { model: 'Only the stronger generator was counted. But the weaker one pushes against it and takes 6.00 V away, so only 3.00 V is left to drive the current. I would go around the loop once and write a plus or a minus next to every emf.',
        keys: ['The weaker generator pushes back, so the two emfs have to be subtracted', 'A way to notice it, for example going once around the loop with plus and minus'] } },

    { id: 'snow', level: 2, title: 'A tree and a snowman',
      ask: 'A wire brings 6.00 A to a junction. One path goes through the lights on a tree (1.00 \u03a9), and the other one goes through the lights on a snowman (2.00 \u03a9). Then the two paths meet again. How big is the current through the lights on the tree?',
      sketch: { w: 400, h: 216, still: .6, tree: p => { p.c('g').pl([[140, 38], [117, 78], [127, 78], [105, 120], [118, 120], [90, 174], [190, 174], [162, 120], [175, 120], [153, 78], [163, 78], [140, 38]], false, 1.2).c('k').l(133, 175, 133, 198).l(147, 175, 147, 198).c('s').cv([[8, 198], [90, 197], [180, 199], [300, 197], [392, 198]], false, 1.1).c('k'); },
        man: p => { p.o(284, 170, 28).o(284, 124, 20).o(284, 90, 15).r4(272, 55, 24, 20, 1.2).l(263, 76, 305, 76, 1.5).dot(279, 87, 1.8).dot(290, 87, 1.8).c('o').pl([[284, 91], [302, 95], [284, 96]], false, 1.2).c('k').arc(284, 92, 8.5, .7, Math.PI - .7, .8).cv([[266, 117], [250, 106], [236, 100]]).l(244, 103, 240, 94, .8).l(236, 100, 228, 98, .8).l(236, 100, 232, 107, .8).cv([[302, 117], [318, 108], [332, 100]]).l(324, 104, 327, 95, .8).l(332, 100, 340, 97, .8).l(332, 100, 337, 107, .8); },
        wire: p => { p.c('b').add([[8, 206], [56, 206]], 1.3).pl([[56, 206], [56, 192], [132, 192]], false, 1.1).cv(TREE, false, 1).pl([[140, 50], [140, 24], [368, 24], [368, 128]], false, 1.1).pl([[56, 206], [264, 206], [264, 190]], false, 1.1).cv(SNOW, false, 1).pl([[301, 124], [368, 128], [392, 128]], false, 1.2).dot(56, 206, 3.4).dot(368, 128, 3.4).c('k'); },
        lamps: (p, t) => lights(p, TREE.slice(1, -1).concat(SNOW.slice(1)), t),
        flakes: (p, t) => { p.c('s'); for (let i = 0; i < 24; i++) { const x = 12 + (i * 67) % 378, y = 6 + ((i * 41 + (t || 0) * 13) % 182), X = x + 3 * Math.sin((t || 0) * .9 + i); if (SIGNS.some(([a, b, c, d]) => X > a && X < c && y > b && y < d)) continue; p.l(X - 2.2, y, X + 2.2, y, .6).l(X, y - 2.2, X, y + 2.2, .6); } p.c('k'); },
        data: p => { p.c('r').a(12, 186, 46, 186, { w: 1.4 }).t('6.00 A', 6, 168, { s: 18 }).c('k').t('1.00 #O', 172, 92, { s: 18 }).t('2.00 #O', 318, 164, { s: 18 }); },
        parts: p => { p.c('r').a(200, 13, 240, 13, { w: 1.4 }).t('4.00 A', 250, 12, { s: 18 }).t('2.00 A', 318, 186, { s: 18 }).c('k'); } },
      steps: [
        { say: 'The tree has lights, and the snowman has lights, too. One wire feeds both of them. How much of the current goes to the tree?', draw: ['tree', 'man', 'wire', 'lamps', 'flakes'] },
        { say: '6 amps come to the junction. The lights on the tree have 1 ohm, and the ones on the snowman have 2.', given: ['I = 6.00 A', 'R_1 = 1.00 #O', 'R_2 = 2.00 #O'], draw: 'data' },
        { say: 'At the junction, the current splits. But the two parts together are still 6 amps.', w: 'I_1 + I_2 = 6.00 A', fine: 'No, that line is right. No charge gets lost at a junction.' },
        { say: 'There are two paths. So one half goes to the tree, and the other half goes to the snowman.', w: 'I_1 = I_2' }
      ],
      after: [
        { say: 'Half of 6 is 3. So the tree gets 3 amps.', box: 'I_1 = [6.00 A | 2] = 3.00 A' },
        { say: 'Nobody gets more than the other one. I like to be fair.' }
      ],
      hint: 'Look at the two paths. Is there a difference between them?',
      caught: 'My pen was faster than my head. You are right.',
      fix: [
        ['I_1 R_1 = I_2 R_2', 'Right. Both paths start at the same place and end at the same place. So they have the same voltage.'],
        ['I_2 = 2 I_1', 'That is the wrong way around. The snowman has more resistance, so it gets less current.'],
        ['I_1 = 6.00 A', 'Then nothing would be left for the snowman. But the current has a path there, too.']
      ],
      right: [
        { say: 'The tree has half of the resistance. So it gets twice as much current as the snowman.', w: 'I_1 = 2.00 I_2' },
        { say: 'Two parts for the tree, one part for the snowman. That is three parts, and each part is 2 amps.', w: 'I_2 = [6.00 A | 3.00] = 2.00 A' },
        { say: 'The tree gets two of them. That is 4 amps.', box: 'I_1 = 2.00 * 2.00 A = 4.00 A', face: 'open', draw: 'parts' },
        { say: 'I check the voltage. 4 times 1 is 4 volts, and 2 times 2 is 4 volts, too. It fits.', note: '(4.00 A)(1.00 #O) = (2.00 A)(2.00 #O)' }
      ],
      check: ['Look at both paths', 'A current splits into equal halves only when both paths have the same resistance. More of it goes where the resistance is smaller.'],
      tell: { model: 'The current does not split into halves, because the paths have different resistances. Both paths have the same voltage, so the tree, with half the resistance, gets twice as much current as the snowman. I would multiply current and resistance for each path and check that the voltages are equal.',
        keys: ['More current goes through the smaller resistance, so the current does not split in half', 'A way to notice it, for example calculating the voltage of each path'] } },

    { id: 'fish', level: 3, title: 'The fish with a lamp',
      ask: 'A toy fish has a lamp on its head. A capacitor of 100 \u00b5F keeps it glowing. At the start, the capacitor has 6.00 V. Then it drains through a resistance of 100 k\u03a9. How big is its voltage after 20.0 s?',
      sketch: { w: 400, h: 212, still: 1, sea: (p, t) => { p.c('b').wave(8, 206, 16, 3, 34, (t || 0) * 1.4, 1.1); for (let i = 0; i < 5; i++) { const u = ((t || 0) * .16 + i * .21) % 1; p.o([176, 22, 188, 40, 164][i] + 4 * Math.sin(u * 9 + i), 168 - 140 * u, 2.4 + (i % 3) * 1.1, .8); } const w = 5 * Math.sin((t || 0) * 1.1); p.c('g').cv([[24, 200], [20, 182], [28 + w * .5, 166], [20 + w, 148]], false, 1.5).cv([[34, 200], [38, 186], [32 + w * .6, 172], [40 + w, 160]], false, 1.5).cv([[186, 200], [190, 184], [182 + w * .6, 170], [190 + w, 154]], false, 1.5).c('o').cv([[8, 200], [60, 197], [120, 201], [206, 198]], false, 1.1).c('k'); },
        fish: (p, t) => p.at(100, 112 + 4 * Math.sin((t || 0) * 1.3), q => { const w = 5 * Math.sin((t || 0) * 3.2); q.c('v').cv([[52, 4], [46, -22], [22, -38], [-10, -36], [-38, -18], [-50, -2], [-40, 16], [-12, 34], [22, 34], [46, 20], [52, 4]], false, 1.4).cv([[-48, -4], [-64, -20 + w], [-78, -28 + w], [-72, -2 + w * .4], [-78, 24 + w], [-62, 18 + w], [-47, 5]], false, 1.3).cv([[-6, 8], [-20, 14 + w * .6], [-26, 24 + w * .6], [-10, 22], [0, 14]], false, 1.1).cv([[-14, -36], [-22, -50], [-6, -46], [6, -39]], false, 1.1).c('k').o(26, -12, 9, 1.1).dot(28, -12, 3.8).cv([[50, 8], [40, 17], [26, 18]], false, 1.1).dot(-10, -16, 1.4).dot(-22, -8, 1.4).dot(-16, 2, 1.4).cv([[24, -38], [30, -58], [46, -68], [60, -62], [63, -53]], false, 1.1).c('o').o(63, -46, 7.5, 1.3); }),
        glow: (p, t) => { const k = (t || 0) % 11, b = k < 9 ? Math.exp(-2 * k / 9) : 1 - .86 * Math.max(0, (10.2 - k) / 1.2), y = 66 + 4 * Math.sin((t || 0) * 1.3); p.c('o'); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .3; p.l(163 + 11 * Math.cos(a), y + 11 * Math.sin(a), 163 + (12 + 17 * b) * Math.cos(a), y + (12 + 17 * b) * Math.sin(a), 1); } p.dot(163, y, 1.4 + 3.4 * b).c('k'); },
        graph: p => { p.a(238, 176, 394, 176, { w: 1, h: 9 }).a(238, 176, 238, 18, { w: 1, h: 9 }).t('V', 250, 20, { s: 19 }).t('t', 384, 163, { s: 19 }).c('s').dash(300, 176, 300, 152, 8).dash(362, 176, 362, 152, 8).c('k').t('10.0 s', 300, 192, { a: 'center', s: 16 }).t('20.0 s', 362, 192, { a: 'center', s: 16 }).c('r').dot(238, 56, 4).t('6.00 V', 248, 50, { s: 17 }).c('k'); },
        first: p => { p.c('s').dash(300, 152, 300, 136, 8).c('r').dot(300, 131.8, 4).t('2.21 V', 307, 116, { s: 17 }).c('k'); },
        curve: p => { const r = []; for (let i = 0; i <= 44; i++) r.push([238 + 124 * i / 44, 176 - 120 * Math.exp(-i / 22)]); p.c('r').add(r, 1.6).dot(362, 159.8, 4).t('0.813 V', 366, 141, { a: 'center', s: 17 }).c('k'); } },
      steps: [
        { say: 'This toy fish glows in the dark. Its lamp gets the energy from a capacitor. How big is the voltage after 20 seconds?', draw: ['sea', 'fish', 'glow'] },
        { say: 'What do we know? The capacitor has 100 microfarads. It starts with 6 volts, and it drains through 100,000 ohms.', given: ['C = 100 #mF', 'V_0 = 6.00 V', 'R = 100 k#O'], draw: 'graph' },
        { say: 'First tau, the time constant. It is the resistance, times the capacitance. That is 10 seconds.', w: '#T = R C = (100 k#O)(100 #mF) = 10.0 s', fine: 'No, that line is right. Ohms times farads is seconds.' },
        { say: 'After one time constant, 36.8 percent of the voltage is left. That is 2.21 volts.', w: '"after 10.0 s:" V = 0.368 * 6.00 V = 2.21 V', fine: 'No, that line is right. One time constant leaves 36.8 percent.', draw: 'first' },
        { say: 'So in the first 10 seconds, it has lost 3.79 volts.', w: '"lost:" 6.00 V - 2.21 V = 3.79 V', fine: 'No, that line is right. That much is gone after the first 10 seconds.' },
        { say: 'The next 10 seconds are equally long. So it loses the same amount once more.', w: '"after 20.0 s:" V = 2.21 V - 3.79 V' }
      ],
      after: [
        { say: 'That is minus 1.58 volts.', box: 'V = -1.58 V' },
        { say: 'So now the voltage is below zero. The fish glows backward.', note: '"the fish glows backward"' }
      ],
      hint: 'Can a capacitor lose more volts than it has?',
      caught: 'You would be a good teacher. This is the line.',
      fix: [
        ['"after 20.0 s:" V = 0.368 * 2.21 V', 'Right. In every time constant, it loses the same part of what is left. It is not the same number of volts.'],
        ['"after 20.0 s:" V = [2.21 V | 2]', 'That is one half. But a time constant leaves only 36.8 percent.'],
        ['"after 20.0 s:" V = 0 V', 'It gets closer and closer to zero. But after two time constants, there is still something left.']
      ],
      right: [
        { say: '36.8 percent of 2.21 is 0.813. So the capacitor still has 0.813 volts.', box: 'V = 0.368 * 2.21 V = 0.813 V', face: 'open', draw: 'curve' },
        { say: 'First it lost 3.79 volts, and then only 1.4. The less there is, the less it loses.', note: '2.21 V - 0.81 V = 1.40 V' }
      ],
      check: ['Same part, not same amount', 'While a capacitor drains through a resistor, it loses the same part of its voltage in every time constant. So it gets closer and closer to zero, but never below.'],
      tell: { model: 'The professor took away the same 3.79 V again. But in every time constant, the capacitor loses the same part of what is left, so 0.813 V is still there. I would check the sign of my result, because the voltage cannot go below zero here.',
        keys: ['In every time constant, the capacitor loses the same part of what is left', 'A way to notice it, for example checking that the voltage stays above zero'] } }
  ];
})();
