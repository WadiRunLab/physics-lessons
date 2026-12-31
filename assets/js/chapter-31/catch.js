/* Chapter 31, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), soft = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
  /* a color of the pens, as pale as a (0..1) */
  const pale = (c, a) => 'rgba(' + [1, 3, 5].map(i => parseInt(I.color[c].slice(i, i + 2), 16)).join(',') + ',' + lim(a, 0, 1).toFixed(2) + ')';
  /* a nucleus: its balls lie at the places of list. red: which of them are protons */
  const balls = (p, x, y, list, red, r) => { list.forEach(([a, b], i) => { if (!red.includes(i)) p.c('s').o(x + a * r, y + b * r, r * .98, 1); }); list.forEach(([a, b], i) => { if (red.includes(i)) { const X = x + a * r, Y = y + b * r, k = r * .45; p.c('r').o(X, Y, r * .98, 1.1).l(X - k, Y, X + k, Y, .8).l(X, Y - k, X, Y + k, .8); } }); return p.c('k'); };
  const HEX = rows => rows.flatMap((n, j) => Array.from({ length: n }, (_, i) => [2.08 * (i - (n - 1) / 2), 1.8 * (j - (rows.length - 1) / 2)])), TEN = HEX([3, 4, 3]);
  /* a penguin of height h that stands at (x, y). w: how far it leans, f: how far its wings are out */
  const penguin = (p, x, y, h, w, f) => p.at(x, y, z => { const k = h / 60; z.c('k').cv([[0, -60], [-9, -57], [-12, -48], [-13, -38], [-16, -22], [-13, -6], [-6, -1], [6, -1], [13, -6], [16, -22], [13, -38], [12, -48], [9, -57], [0, -60]].map(q => [q[0] * k, q[1] * k])).cv([[-7, -50], [-9, -38], [-11, -20], [-6, -5], [6, -5], [11, -20], [9, -38], [7, -50], [0, -45], [-7, -50]].map(q => [q[0] * k, q[1] * k]), false, .8);
      [[-1, 0], [1, 0]].forEach(([s]) => z.cv([[13 * s, -38], [(17 + 9 * f) * s, -28], [(18 + 12 * f) * s, -15]].map(q => [q[0] * k, q[1] * k])).cv([[(18 + 12 * f) * s, -15], [(14 + 4 * f) * s, -20], [15.5 * s, -26]].map(q => [q[0] * k, q[1] * k]), false, .8)); z.dot(-4 * k, -51 * k, 1.5).dot(4 * k, -51 * k, 1.5).c('o').pl([[-3 * k, -48 * k], [3 * k, -48 * k], [0, -43 * k]], true, 1).cv([[-10, 0], [-8, -3], [-2, -2], [-1, 1], [-10, 1]].map(q => [q[0] * k, q[1] * k]), false, 1).cv([[10, 0], [8, -3], [2, -2], [1, 1], [10, 1]].map(q => [q[0] * k, q[1] * k]), false, 1).c('k'); }, w || 0);
  const flake = (p, x, y, r) => { for (let i = 0; i < 3; i++) { const a = i * PI / 3 + .3; p.l(x - r * Math.cos(a), y - r * Math.sin(a), x + r * Math.cos(a), y + r * Math.sin(a), .6); } };
  /* snow that falls slowly. xs: where the flakes are */
  const snow = (p, t, xs, y1, y2, n) => { const r = I.seed('snow'); p.c('s'); for (let i = 0; i < n; i++) { const u = (r() + t * (.07 + .05 * r())) % 1; flake(p, xs[i % xs.length] + 5 * Math.sin(t * .9 + i), y1 + (y2 - y1) * u, 3.2); } p.c('k'); };
  /* what is shown now: set by a drawing that comes later, and read by the one before it */
  let known = 0;

  L.catches['chapter-31'] = [
    { id: 'watch', level: 1, title: 'Grandpa\u2019s glowing watch',
      ask: 'The hands of Grandpa\u2019s watch glow in the dark, because there is tritium in their paint. Its half-life is 12.3 years. How much of the tritium is left after 24.6 years?',
      sketch: { w: 400, h: 210, still: 1, big: p => { p.o(112, 106, 72, 1.6).o(112, 106, 64, .8).r4(182, 100, 8, 12, 1.1).cv([[70, 47], [74, 24], [78, 8]], false, 1.3).cv([[154, 47], [150, 24], [146, 8]], false, 1.3).cv([[70, 165], [74, 186], [78, 204]], false, 1.3).cv([[154, 165], [150, 186], [146, 204]], false, 1.3).l(78, 8, 146, 8, 1).l(78, 204, 146, 204, 1).c('s'); [20, 27, 34].forEach(y => p.o(112, y - 5, 1.6, .7)); p.c('g'); for (let i = 0; i < 12; i++) { const a = i * PI / 6; if (i % 3) p.dot(112 + 55 * Math.sin(a), 106 - 55 * Math.cos(a), 2.4); else p.l(112 + 50 * Math.sin(a), 106 - 50 * Math.cos(a), 112 + 59 * Math.sin(a), 106 - 59 * Math.cos(a), 1.8); } p.c('k'); },
        hands: (p, t) => { const s = Math.floor(t) + soft((t % 1) * 6), a = s * PI / 30 - .6, g = .22 + .07 * Math.sin(t * 2), m = 10.35 / 60 * TAU + t * .004, h = (10 + 10.35 / 60) / 12 * TAU; [[h, 29, 7], [m, 44, 5.5]].forEach(([b, l, w]) => p.c(pale('g', g)).l(112, 106, 112 + (l + 3) * Math.sin(b), 106 - (l + 3) * Math.cos(b), w)); p.c('g').l(112, 106, 112 + 29 * Math.sin(h), 106 - 29 * Math.cos(h), 2.4).l(112, 106, 112 + 44 * Math.sin(m), 106 - 44 * Math.cos(m), 1.8).c('r').l(112 - 12 * Math.sin(a), 106 + 12 * Math.cos(a), 112 + 50 * Math.sin(a), 106 - 50 * Math.cos(a), .8).c('k').dot(112, 106, 2.6); },
        grandpa: (p, t) => { const x = 310, y = 200, h = 158; p.man(x, y, h, { arms: [-103, 26], step: .7 }); p.o(x - 7.5, y - h + 17.5, 6.2, 1).o(x + 8, y - h + 17.5, 6.2, 1).l(x - 1.3, y - h + 17, x + 1.8, y - h + 17, .9).c('s').cv([[x - 11, y - h + 29], [x - 5, y - h + 25], [x, y - h + 27], [x + 5, y - h + 25], [x + 11, y - h + 29]], false, 1.9).cv([[x - 19, y - h + 13], [x - 25, y - h + 18], [x - 21, y - h + 24]], false, 1.2).cv([[x + 19, y - h + 13], [x + 25, y - h + 18], [x + 21, y - h + 24]], false, 1.2).c('k'); const hx = x - .3 * h * Math.sin(1.12 * 103 * PI / 180), hy = y - .7 * h + .3 * h * Math.cos(1.12 * 103 * PI / 180); p.o(hx + 7, hy + 4, 6, 1.2).c('g').dot(hx + 7, hy + 4, 1.8 + .3 * Math.sin(t * 2)).c('s').dash(hx, hy + 1, 172, 66, 9).dash(hx + 3, hy + 9, 178, 136, 9).c('k'); },
        night: p => { p.r4(344, 12, 46, 54, 1.1).l(367, 12, 367, 66, .8).l(344, 39, 390, 39, .8).c('o').cv([[362, 18], [354, 21], [351, 28], [356, 34], [363, 33]], false, 1).cv([[362, 18], [357, 24], [358, 30], [363, 33]], false, .8).c('k').dot(378, 24, 1).dot(382, 50, 1).dot(354, 54, 1).l(266, 201, 392, 201, 1.2); },
        pie: p => { const x = 228, y = 170; p.c('s').o(x, y, 25, .9).l(x, y - 25, x, y + 25, .8).c('g').l(x, y, x + 25, y, 1.3).l(x, y, x, y - 25, 1.3).arc(x, y, 25, -PI / 2, 0, 1.5); [6, 12, 18, 24, 30].forEach(k => p.l(x + Math.max(0, k - 24) + 1, y - Math.min(k, 24) + 1, x + Math.min(k, 24) - 1, y - Math.max(0, k - 24) - 1, .5)); p.c('k'); } },
      steps: [
        { say: 'The hands of Grandpa\u2019s watch glow in the dark. There is a little tritium in their paint, and it is radioactive.', draw: ['night', 'grandpa', 'big', 'hands'] },
        { say: 'What do we know? Tritium has a half-life of 12.3 years. And the paint is 24.6 years old now. How much of the tritium is left?', given: ['t_{1/2} = 12.3 years', 't = 24.6 years'] },
        { say: '24.6 divided by 12.3 is 2. So two half-lives have passed.', w: 'n = [24.6 years | 12.3 years] = 2.00', fine: 'No, that line is right. The half-life fits into this time exactly twice.' },
        { say: 'In the first half-life, one half is gone. In the second one, the other half. Together, that is 100 percent.', w: '"gone:" 50.0% + 50.0% = 100%' }
      ],
      after: [
        { say: 'So there is no tritium left at all.', box: '"left:" 100% - 100% = 0%' },
        { say: 'But the watch still glows a little. That must be very good paint.', note: '"0% left, but it still glows"' }
      ],
      hint: 'Half of what? How much tritium is there when the second half-life begins?',
      caught: 'Fair enough. That line does not hold.',
      fix: [
        ['"left:" (0.500)(0.500)', 'Right. The second half-life takes half of what is still there.'],
        ['"left:" 50.0%', 'That would be the answer after one half-life. But two of them have passed.'],
        ['"gone:" (0.500)(0.500)', 'Careful. This is the part that is still there, not the part that is gone.']
      ],
      right: [
        { say: 'Half of a half is a quarter. So 25 percent of the tritium is still there.', box: '"left:" (0.500)(0.500) = 0.250 = 25.0%', face: 'open', draw: 'pie' },
        { say: 'A half-life never takes everything. It always leaves half of what was there. That is why the watch still glows, only more weakly.', note: '"100%, 50%, 25%, 12.5%, ..."' }
      ],
      check: ['Half of what?', 'Each half-life takes half of what is still there, not half of what was there at the beginning.'],
      tell: { model: 'The professor took away half of the full amount twice. But the second half-life only takes half of what is still there, so a quarter is left. I would write down what is left after each half-life: 50%, 25%, 12.5%, and so on.',
        keys: ['The second half-life takes only half of the rest, so a quarter is left', 'A way to notice it, for example writing down what is left after each half-life'] } },

    { id: 'beryllium', level: 2, title: 'What does beryllium become?',
      ask: 'In the ice of Antarctica, there are a few atoms of beryllium-10. Their nucleus has 4 protons. In beta decay, it sends out an electron (and an antineutrino, which has no charge). How many protons does the new nucleus have, and which element is it? Lithium has 3 protons, and boron has 5.',
      sketch: { w: 400, h: 212, still: 1.4, ice: p => { p.cv([[6, 84], [70, 80], [150, 83], [240, 79], [320, 83], [394, 80]], false, 1.4).c('b').cv([[6, 102], [90, 99], [200, 103], [300, 99], [394, 102]], false, .6).cv([[6, 206], [100, 203], [220, 207], [330, 203], [394, 206]], false, .6).c('k'); },
        birds: (p, t) => { penguin(p, 62, 80, 58, .09 * Math.sin(t * 2.2), .15); penguin(p, 112, 82, 40, .12 * Math.sin(t * 2.6 + 1), .5 + .5 * Math.sin(t * 5)); penguin(p, 290, 81, 62, .06 * Math.sin(t * 1.7 + 2), .1); },
        flakes: (p, t) => snow(p, t, [16, 146, 336, 168, 372, 192, 28, 214, 354, 236, 388, 256], 8, 76, 12),
        old: p => { p.o(68, 95, 4, .8).c('s').dash(65, 99, 44, 126, 8).dash(72, 98, 98, 126, 8); balls(p, 74, 150, TEN, [0, 3, 5, 8], 8.6); p.t('"beryllium-10"', 74, 191, { a: 'center', s: 17 }); },
        decay: p => { p.a(124, 150, 172, 150, { w: 1.3 }); },
        what: (p, t) => { const old = t && known; known = 0; if (old) return; p.c('s').o(222, 150, 36, 1).c('k').t('?', 222, 150, { a: 'center', s: 34 }); },
        out: (p, t) => { const u = (t % 2.6) / 1.9; if (u < 1) { const x = 268 + 108 * u, y = 142 - 26 * u; p.c(pale('b', Math.min(1, u * 8 + (t ? 0 : 1), (1 - u) * 6))).o(x, y, 7.5, 1.3).l(x - 3.4, y, x + 3.4, y, 1).c(pale('s', Math.min(u * 4, (1 - u) * 6))).l(x - 12, y + 2.8, x - 12 - 22 * Math.min(1, u * 3), y + 2.8 + 5 * Math.min(1, u * 3), .8).c('k'); } },
        name: p => { p.c('b').t('"electron"', 330, 160, { a: 'center', s: 17 }).c('k'); },
        fresh: (p, t) => { void t; known = 1; balls(p, 222, 150, TEN, [0, 3, 5, 8, 4], 8.6); p.t('"boron-10"', 222, 191, { a: 'center', s: 17 }); } },
      steps: [
        { say: 'Deep in the ice under these penguins, there are a few atoms of beryllium-10. They fell from the sky with the snow, long ago.', draw: ['ice', 'birds', 'flakes', 'old'] },
        { say: 'What do we know? The nucleus has 10 nucleons, and 4 of them are protons. In beta decay, it sends out an electron.', given: ['A = 10', 'Z = 4'], draw: ['decay', 'what', 'out', 'name'] },
        { say: 'An electron carries one charge. It flies out, so the nucleus has one charge less than before.', w: 'Z_{new} = Z - 1' }
      ],
      after: [
        { say: 'An electron is not a nucleon. So the number of nucleons stays the same.', w: 'A_{new} = A = 10', fine: 'No, that line is right. No proton and no neutron has left the nucleus.' },
        { say: '4 minus 1 is 3. Element number 3 is lithium. So the beryllium has turned into lithium.', box: 'Z_{new} = 4 - 1 = 3' },
        { say: 'Lithium is good for batteries. The penguins will be pleased.', note: '"lithium: good for batteries"' }
      ],
      hint: 'Is the charge of an electron plus or minus? What does that do to the rest?',
      caught: 'And I thought that nobody was looking.',
      fix: [
        ['Z_{new} = Z + 1', 'Right. When a minus leaves, the rest becomes more positive.'],
        ['Z_{new} = Z', 'Then the electron would have no charge. But it takes a minus with it.'],
        ['Z_{new} = Z - 2', 'That is alpha decay. There, two protons and two neutrons fly out.']
      ],
      right: [
        { say: 'Charge never gets lost. Before, it is 4. After, it is the new nucleus, and minus 1 for the electron.', w: '4 = Z_{new} - 1' },
        { say: 'So the new nucleus has 5 protons. Element number 5 is boron. One of the neutrons has turned into a proton.', box: 'Z_{new} = 4 + 1 = 5', face: 'open', draw: 'fresh' },
        { say: 'Add up the charges, and you catch me. 5 minus 1 is 4, as before. But with my 3, it would be only 2.', note: '4 = 5 - 1' }
      ],
      check: ['Taking away a minus', 'When something negative leaves, the rest becomes more positive. Add up the charges before and after, and compare.'],
      tell: { model: 'The electron that leaves is negative, so the nucleus has one more positive charge than before, not one less. That means 5 protons, because a neutron has turned into a proton. I would check that the total charge after the decay is still 4.',
        keys: ['The electron is negative, so the nucleus gets one more proton, not one less', 'A way to notice it, for example adding up the charges before and after'] } },

    { id: 'mammoth', level: 2, title: 'How old is the mammoth?',
      ask: 'In the hair of a mammoth, only one eighth of the carbon-14 is left. The half-life of carbon-14 is 5,730 years. How old is the hair?',
      sketch: { w: 400, h: 214, still: .8, land: p => { p.cv([[6, 196], [90, 193], [200, 197], [300, 194], [394, 196]], false, 1.4).c('s').pl([[262, 74], [296, 34], [312, 52], [342, 20], [392, 78]], false, .8).l(334, 28, 340, 40, .6).l(342, 20, 350, 40, .6).l(290, 41, 298, 52, .6).c('k'); },
        body: p => { p.c('o').cv([[96, 58], [102, 42], [116, 30], [131, 32], [142, 45], [154, 38], [172, 32], [196, 38], [222, 52], [244, 74], [254, 104], [255, 132]]).cv([[143, 46], [150, 60], [152, 76]], false, .7).cv([[126, 62], [138, 58], [147, 68], [145, 86], [134, 95], [126, 84], [126, 62]], false, 1);
          p.pl([[255, 132], [250, 150], [244, 138], [237, 154], [229, 141], [220, 156], [210, 143], [200, 158], [189, 144], [178, 158], [168, 144], [157, 157], [147, 142], [138, 154], [130, 138], [124, 146]]);
          [[132, 152, 150], [160, 157, 176], [206, 157, 223], [234, 152, 251]].forEach(([a, y, b]) => p.l(a, y - 4, a - 1, 192, 1.1).l(b, y - 2, b + 1, 192, 1.1).cv([[a - 1, 192], [(a + b) / 2, 196], [b + 1, 192]], false, 1.1).c('s').arc(a + 3, 192, 3, PI, TAU, .8).arc(a + 9.5, 193, 3, PI, TAU, .8).c('o'));
          [[166, 46, 8], [186, 52, 10], [206, 62, 9], [226, 78, 9], [160, 74, 10], [180, 80, 12], [200, 90, 12], [220, 104, 12], [238, 104, 10], [156, 104, 11], [174, 112, 12], [194, 120, 12], [214, 128, 10], [236, 126, 10], [112, 42, 6], [122, 44, 6], [114, 54, 6], [150, 124, 10]].forEach(([x, y, l]) => p.cv([[x, y], [x - 2, y + l * .5], [x + 1, y + l]], false, .7)); p.c('k').dot(107, 72, 2.5).cv([[118, 101], [122, 97], [123, 91]], false, .9); },
        trunk: (p, t) => { const s = Math.sin(t * 1.5), d = k => 7 * s * k * k; p.c('o').cv([[96, 58], [89, 74], [84 + d(.3), 96], [78 + d(.55), 120], [74 + d(.8), 142], [79 + d(1), 158], [90 + d(1.05), 161], [96 + d(1.05), 154]]).cv([[96 + d(1.05), 154], [88 + d(1), 150], [88 + d(.8), 140], [94 + d(.55), 120], [102 + d(.3), 104], [112, 100], [124, 104], [128, 118], [124, 146]]); [[84, 90, 101, 95, .3], [80, 108, 97, 112, .5], [76, 126, 91, 129, .7], [75, 142, 87, 143, .85]].forEach(([a, b, c, e, k]) => p.l(a + d(k), b, c + d(k), e, .6)); p.c('k').cv([[108, 104], [98, 122], [76, 136], [50, 134], [34, 116], [36, 96]]).cv([[118, 108], [106, 130], [78, 146], [44, 142], [26, 118], [36, 96]]); },
        tail: (p, t) => { const s = 5 * Math.sin(t * 2); p.c('o').cv([[250, 90], [262, 96], [268 + s * .4, 110], [267 + s, 124]], false, 1.2).l(267 + s, 124, 263 + s * 1.3, 134, .8).l(267 + s, 124, 268 + s * 1.4, 135, .8).l(267 + s, 124, 272 + s * 1.3, 133, .8).c('k'); },
        flakes: (p, t) => snow(p, t, [20, 300, 58, 384, 336, 74, 278, 36, 362, 318, 268, 88, 346, 16], 8, 184, 14),
        steps: p => { [[96, '1'], [48, '1/2'], [24, '1/4'], [12, '1/8']].forEach(([h, n], i) => { const x = 290 + i * 27; p.c('b').r4(x, 194 - h, 17, h, 1.1).shade(x, 194 - h, 17, h, 6).c('k').t(n, x + 8.5, 184 - h, { a: 'center', s: 16 }); if (i) { p.c('g').arc(x - 5, 199.5, 9, PI - .2, .15, 1).l(x + 4, 200.5, x + 5.5, 206, 1).l(x + 4, 200.5, x - 1, 203.5, 1).c('k'); } }); } },
      steps: [
        { say: 'Somebody has found the hair of a mammoth in the frozen ground. How long ago did this mammoth walk around?', draw: ['land', 'body', 'trunk', 'tail', 'flakes'] },
        { say: 'What do we know? Only one eighth of the carbon-14 is left. And its half-life is 5,730 years.', given: ['[N | N_0] = [1 | 8]', 't_{1/2} = 5,730 years'] },
        { say: 'The age is the number of half-lives, times 5,730 years. I call this number n.', w: 't = n t_{1/2}', c: 'b', fine: 'No, that line is right. Every half-life adds 5,730 years.' },
        { say: 'Every half-life divides by 2. So the part that is left is 1, divided by 2 to the power of n.', w: '[N | N_0] = [1 | 2^n]', c: 'b', fine: 'No, that line is right. One half-life leaves a half, and two of them leave a quarter.' },
        { say: 'One eighth is left. So 8 half-lives have passed.', w: 'n = 8' }
      ],
      after: [
        { say: '8 times 5,730 is about 45,800 years.', box: 't = 8 (5,730 years) = 45,800 years' },
        { say: 'That is a very old mammoth. But the hair still looks good.', note: '"45,800 years, and still good hair"' }
      ],
      hint: 'Take one half, and again one half. How many times, until you are at one eighth?',
      caught: 'Caught in the act. That line is wrong.',
      fix: [
        ['n = 3', 'Right. One half, one quarter, one eighth. That is three steps.'],
        ['n = 4', 'You took half of 8. But after 4 half-lives, only one sixteenth is left.'],
        ['n = [1 | 8]', 'Then not even one half-life would have passed. But much more than half is gone.']
      ],
      right: [
        { say: '2 times 2 times 2 is 8. So n is 3.', w: '2^3 = 8 -> n = 3', draw: 'steps' },
        { say: '3 times 5,730 is about 17,200 years.', box: 't = 3 (5,730 years) = 17,200 years', face: 'open' },
        { say: 'After 8 half-lives, only 1 part in 256 is left. That is far less than one eighth. So my 8 did not fit.', note: '[1 | 2^8] = [1 | 256]' }
      ],
      check: ['Count the halves', 'Write down one half, one quarter, one eighth, and count the steps. The number at the bottom is not the number of steps.'],
      tell: { model: 'One eighth does not mean 8 half-lives. Every half-life cuts the rest in half, so one eighth is left after only 3 of them. In my homework, I would keep cutting in half until I get to one eighth, and count the steps.',
        keys: ['Every half-life cuts the rest in half, so one eighth means 3 half-lives', 'A way to notice it, for example counting the steps: one half, one quarter, one eighth'] } },

    { id: 'fluorine', level: 3, title: 'The glue in a nucleus',
      ask: 'There is fluorine in many toothpastes. The nucleus of fluorine-19 has 9 protons and 10 neutrons. All its parts together have 0.1587 u more mass than the nucleus. How big is the binding energy for each nucleon? (1 u of mass is worth 931.5 MeV.)',
      sketch: { w: 400, h: 209, still: .3, croc: p => { p.c('g').cv([[10, 206], [14, 150], [22, 112], [34, 84], [46, 72], [50, 58], [62, 48], [76, 52], [82, 66], [104, 72], [140, 76], [164, 74], [172, 64], [184, 64], [191, 74], [190, 86], [180, 92]], false, 1.4).pl([[180, 92], [172, 104], [165, 92], [156, 105], [149, 93], [140, 106], [132, 94], [123, 107], [115, 95], [106, 107], [98, 96]], false, 1.1).cv([[98, 96], [90, 106], [84, 116], [88, 126]], false, 1.2).pl([[88, 126], [97, 114], [105, 127], [114, 115], [122, 128], [131, 116], [139, 129], [148, 117], [156, 129], [164, 118], [171, 128]], false, 1.1).cv([[171, 128], [182, 130], [184, 140], [172, 147], [140, 150], [110, 152], [92, 162], [86, 182], [88, 206]], false, 1.4);
          p.cv([[20, 118], [12, 112], [16, 104], [27, 100]], false, 1).cv([[14, 146], [6, 140], [9, 130], [17, 128]], false, 1).cv([[11, 178], [4, 170], [6, 160], [13, 158]], false, 1); [[52, 178], [62, 188], [46, 194], [58, 166], [70, 176], [40, 162]].forEach(([x, y]) => p.arc(x, y, 5, .4, PI - .4, .7)); p.c('k').o(65, 63, 8, 1).dot(68, 64, 3).dot(181, 71, 1.4).c('r').cv([[90, 122], [108, 111], [130, 112], [146, 114]], false, .9).c('k').cv([[84, 116], [78, 112], [75, 104]], false, 1); },
        brush: (p, t) => { const d = 9 * Math.sin(t * 6); p.at(d, 0, z => { z.c('b').r4(126, 98, 34, 7, 1.1).cv([[160, 100], [196, 104], [238, 104], [246, 108], [238, 111], [196, 110], [160, 104]], false, 1.2).c('k'); for (let i = 0; i < 7; i++) z.l(129 + i * 4.7, 98, 129 + i * 4.7 - d * .12, 90, .9); z.c('g').cv([[212, 116], [206, 108], [210, 99], [220, 97], [228, 101], [230, 110], [224, 117], [212, 116]], false, 1.3).c('k').l(209, 103, 203, 102, .8).l(208, 109, 202, 110, .8).l(212, 99, 208, 95, .8).c('g'); }); p.c('g').cv([[213 + d, 117], [196 + d * .7, 142], [168 + d * .4, 162], [130, 170], [90, 172]], false, 1.3).cv([[226 + d, 117], [212 + d * .7, 150], [180 + d * .4, 176], [140, 186], [89, 188]], false, 1.3).c('k'); },
        foam: (p, t) => { p.c('s'); [[118, 88, 5], [134, 84, 4], [150, 87, 5.5], [166, 84, 3.6], [126, 120, 4.4], [146, 122, 5], [108, 118, 3.4]].forEach(([x, y, r], i) => p.o(x + 2 * Math.sin(t * 5 + i), y + 1.2 * Math.cos(t * 4 + 2 * i), r, .8)); [[176, 52], [196, 40], [150, 58]].forEach(([x, y], i) => { const u = (t * .35 + i * .37) % 1; p.c(pale('s', Math.min(1, u * 6, (1 - u) * 3))).o(x + 4 * Math.sin(u * 7 + i), y - 34 * u, 3 + 2 * u, .8); }); p.c('k'); },
        nucleus: p => { balls(p, 322, 88, HEX([3, 4, 5, 4, 3]), [0, 2, 4, 6, 8, 10, 12, 15, 17], 9.6); p.t('"fluorine-19"', 322, 27, { a: 'center', s: 18 }).c('s').dash(268, 172, 286, 128, 8).dash(312, 172, 356, 128, 8).c('k'); },
        tube: p => { p.at(292, 188, z => z.cv([[-44, -12], [-40, 11], [20, 9], [28, 5], [28, -5], [20, -10], [-44, -12]], false, 1.2).l(-49, -14, -45, 14, 1.6).r4(28, -5, 9, 10, 1.1).c('b').cv([[-34, 2], [-24, -4], [-12, 2], [0, -4], [12, 2]], false, 1).c('k'), -.04).l(236, 203, 394, 203, 1.2); } },
      steps: [
        { say: 'This crocodile takes good care of its teeth. In the toothpaste, there is fluorine. How well does the nucleus of fluorine hold together?', draw: ['croc', 'brush', 'foam', 'tube', 'nucleus'] },
        { say: 'What do we know? There are 9 protons and 10 neutrons. All the parts together have a little more mass than the nucleus. That is delta m.', given: ['"protons:" 9', '"neutrons:" 10', '#Dm = 0.1587 u', '"1 u is worth" 931.5 MeV'] },
        { say: 'This missing mass is the binding energy. 1 u of mass is worth 931.5 million electron volts.', w: 'BE = #Dm (931.5 MeV/u)', c: 'b', fine: 'No, that line is right. This mass left as energy when the parts came together.' },
        { say: 'I multiply. For the whole nucleus, that is 147.8 million electron volts.', w: 'BE = (0.1587)(931.5 MeV) = 147.8 MeV', fine: 'No, that line is right. It takes that much energy to tear the whole nucleus apart.' },
        { say: 'Now I share that among the nucleons. Fluorine is element number 9, so there are 9 of them.', w: 'A = 9' }
      ],
      after: [
        { say: '147.8 divided by 9 is 16.4. So that is 16.4 million electron volts for each nucleon.', box: '[BE | A] = [147.8 MeV | 9] = 16.4 MeV' },
        { say: 'Even iron has only 8.8. So toothpaste holds together almost twice as well as iron.', note: '"iron: only" 8.8 MeV' }
      ],
      hint: 'Look at the picture of the nucleus. How many nucleons can you count?',
      caught: 'Busted. That line is wrong.',
      fix: [
        ['A = 9 + 10', 'Right. The neutrons are nucleons, too, and they are bound as well.'],
        ['A = 10', 'Those are only the neutrons. Now the protons are missing.'],
        ['A = 10 - 9', 'That is how many more neutrons than protons there are. But all of the nucleons share the energy.']
      ],
      right: [
        { say: '9 plus 10 is 19. That is also the number in the name, fluorine-19.', w: 'A = 9 + 10 = 19' },
        { say: '147.8 divided by 19 is 7.78 million electron volts for each nucleon.', box: '[BE | A] = [147.8 MeV | 19] = 7.78 MeV', face: 'open' },
        { say: 'No nucleus is bound more tightly than those near iron, with 8.8. So my 16.4 could not be true.', note: '"never more than" 8.8 MeV' }
      ],
      check: ['Count the neutrons, too', 'The number of an element counts only its protons. The number after the name counts the protons and the neutrons.'],
      tell: { model: 'The professor shared the binding energy among the 9 protons only. But the 10 neutrons are nucleons, too, so all 19 share it. Before I divide, I would look at the number in the name fluorine-19, because it counts all the nucleons.',
        keys: ['Neutrons are nucleons, too, so the energy has to be divided by 19', 'A way to notice it, for example looking at the number in the name fluorine-19'] } }
  ];
})();
