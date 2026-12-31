/* Chapter 12, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), soft = u => u * u * (3 - 2 * u);
  const ring = (p, x, y, r, w) => p.cv(Array.from({ length: 20 }, (_, i) => [x + r * Math.cos(i * TAU / 20), y + r * Math.sin(i * TAU / 20)]), true, w);

  /* a ladybug that holds on to the bar, seen from above; a: how its feelers move */
  const bug = (p, a) => { p.c('k').cv([[-3, -9], [-6 - a, -14], [-9 - a, -15]], false, .7).cv([[3, -9], [6 + a, -14], [9 + a, -15]], false, .7); [[-8, -3], [-9, 1], [-8, 5]].forEach(([x, y]) => p.l(x, y, x - 4, y + 1, .7).l(-x, y, 4 - x, y + 1, .7)); p.arc(0, -6, 4.6, PI, TAU, 1).c('r'); ring(p, 0, 1, 8.6, 1.2); p.l(0, -7, 0, 9, .8).c('k').dot(-3.6, -2, 1.5).dot(3.6, -2, 1.5).dot(-4, 4, 1.5).dot(4, 4, 1.5); };

  /* a bear that sits at 0,0 and holds something in front of itself, at the right */
  const bear = (p, w) => p.c('o').cv([[-14, -78], [-29, -62], [-36, -36], [-33, -12], [-20, -1], [18, -1], [31, -12], [33, -36], [27, -60], [14, -76]]).el(-1, -34, 18, 23, .8).o(-19, -122, 9).o(17, -122, 9).o(-19, -122, 4.5, .7).o(17, -122, 4.5, .7).o(-1, -102, 26).el(4, -93, 12, 8.6, .9).el(-25, -6, 14, 9).el(25, -6, 14, 9).cv([[-25, -62], [-38, -50], [-42, -36]], false, 1.2).c('k').dot(-7, -107, 2.3).dot(12, -107, 2.3).dot(6, -97, 3).cv([[-1, -91], [5, -88], [11, -91]], false, .9).c('o').cv([[22, -68], [44, -78 + w], [65, -106 + w]], false, 1.3).cv([[26, -56], [49, -65 + w], [66, -89 + w]], false, 1.3).cv([[65, -106 + w], [71, -110 + w], [79, -106 + w], [81, -98 + w], [76, -91 + w], [66, -89 + w]], false, 1.3).l(81, -102 + w, 75, -101 + w, .8).l(80.5, -96.5 + w, 74.5, -96 + w, .8);
  const bee = (p, f) => p.c('o').el(0, 0, 8, 5).c('k').l(-2, -4.6, -2, 4.6, 1).l(2.5, -4.6, 2.5, 4.6, 1).dot(6, -1, 1.2).c('s').el(-1, -8, 3.4, 5 * Math.abs(f) + 1.4, .8).el(-6, -7, 3, 4 * Math.abs(f) + 1.2, .8);

  /* an ant on the ground at 0,0 that looks to the right; q: the queen */
  const ant = (p, a, q) => { p.c('k').el(-13, -11, 9, 6.4).el(-1, -11, 4.6, 3.8).el(9, -14, 6.4, 5.6); [[-4, -9], [-1, 0], [2, 9]].forEach(([x, d]) => p.pl([[x, -8], [x + d * .7, -13 + Math.abs(d) * .3], [x + d * 1.3, 0]], false, .8)); if (q) p.cv([[14, -17], [19 + a, -23], [25 + a, -23]], false, .8).cv([[15, -15], [21 + a, -18], [26 + a, -17]], false, .8).c('o').pl([[4, -20], [3, -28], [6.5, -24.5], [9, -30], [11.5, -24.5], [15, -28], [14, -20]], true, .9).c('k'); else p.cv([[11, -19], [15 + a, -26], [21 + a, -27]], false, .8).cv([[8, -19], [9 + a, -27], [14 + a, -31]], false, .8); p.dot(11.5, -15, 1.4); };
  /* the scent: every particle starts at the ant and is pushed around at random. After 5 s, the typical distance is as large as the way to the next ant */
  const SCENT = (() => { let h = 12345; const r = () => { h = (h * 16807) % 2147483647; return h / 2147483647; }, g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r()); return Array.from({ length: 34 }, () => { const x = [0], y = [0]; for (let i = 0; i < 100; i++) { x.push(x[i] + g() * 7.35); y.push(Math.max(-52, Math.min(24, y[i] + g() * 4.4))); } return [x, y]; }); })();

  L.catches['chapter-12'] = [
    { id: 'ladybugs', level: 1, title: 'Ladybugs on a soap film',
      ask: 'A soap film hangs in a wire frame. It holds up a thin bar that can slide up and down without friction. Three ladybugs sit on the bar, and everything is at rest. The bar is 7.50 cm long, and the film pulls on it along its whole length. Together with the ladybugs, the bar has a mass of 0.600 g. What is the surface tension of the soapy water?',
      sketch: { w: 400, h: 212, still: 2, frame: p => { p.l(8, 202, 392, 202, 1.3).l(70, 201, 70, 20, 1.6).l(40, 201, 100, 201, 2).l(66, 24, 196, 24, 1.4).l(196, 24, 196, 34).c('b').pl([[126, 156], [126, 34], [266, 34], [266, 156]], false, 1.5).c('k').cv([[150, 176], [156, 196], [168, 201], [224, 201], [236, 196], [242, 176]]).el(196, 176, 46, 6).c('s').o(178, 172, 6, .8).o(190, 169, 8, .8).o(204, 171, 6, .8).o(215, 173, 5, .8).c('k'); },
        film: (p, t) => { const s = (a, b) => 5 * Math.sin(t * .7 + a) * Math.cos(t * .31 + b); [['v', 54, 0], ['b', 74, 1.4], ['g', 94, 2.6], ['o', 114, 4]].forEach(([c, y, k]) => p.c(c).cv([[136, y + s(k, 1)], [164, y + 6 + s(k + 1, 2)], [196, y - 4 + s(k + 2, 0)], [228, y + 5 + s(k + 3, 1)], [256, y - 2 + s(k + 4, 2)]], false, .55)); p.c('k'); [[121, 149], [167, 187], [205, 225], [243, 271]].forEach(([a, b]) => p.l(a, 138, b, 138, 2.2)); [[158, 0], [196, 1], [234, 2]].forEach(([x, k]) => p.at(x, 138, z => bug(z, 1.4 * Math.sin(t * 2.3 + k * 2)))); },
        forces: p => { p.c('b').a(296, 134, 296, 92, { w: 1.4 }).t('F', 287, 112, { a: 'right' }).c('r').a(296, 142, 296, 184, { w: 1.4 }).t('m g', 307, 166).c('k'); },
        side: p => { p.c('s').l(266, 60, 316, 59, .8).c('k'); ring(p, 354, 58, 36, 1.2); p.c('b').l(347, 26, 347, 90, 1.4).l(361, 26, 361, 90, 1.4).c('s'); [36, 46, 56, 66, 76].forEach((y, i) => p.dot(351 + (i % 2) * 6, y, 1.3)); p.c('k').t('"front"', 322, 108, { s: 16 }).t('"back"', 364, 108, { s: 16 }); } },
      steps: [
        { say: 'Only a soap film holds up this bar with three ladybugs. What is the surface tension of the soapy water?', draw: ['frame', 'film'] },
        { say: 'The bar with the ladybugs has a mass of 0.6 grams. It is 7.5 centimeters long, and everything is at rest.', given: ['m = 0.600 g', 'L_{bar} = 7.50 cm'], draw: 'forces' },
        { say: 'So the film pulls up as hard as the weight pulls down. That is 0.00588 newtons.', w: 'F = m g = (0.000600 kg)(9.80 m/s^2) = 0.00588 N', fine: 'No, that line is right. The bar is at rest, so the two forces are equal.' },
        { say: 'Surface tension is force, divided by length. And I know the length of the bar.', w: '#g = [F | L_{bar}]' }
      ],
      after: [
        { say: '0.00588 divided by 0.075 is 0.0784 newtons per meter.', box: '#g = [0.00588 N | 0.0750 m] = 0.0784 N/m' },
        { say: 'Pure water has only 0.0728. So this soap makes the skin of the water stronger. What a strange soap.', note: '"stronger than pure water (0.0728 N/m)"' }
      ],
      hint: 'Walk around the frame, and look at the film from the back.',
      caught: 'Well, I tried. You found my mistake.',
      fix: [
        ['#g = [F | 2 L_{bar}]', 'Right. The film has two surfaces, one in the front and one in the back. Both of them pull.'],
        ['#g = [F | 4 L_{bar}]', 'The 4 is for the pressure in a round bubble. This film is flat. Count its surfaces.'],
        ['#g = F L_{bar}', 'Surface tension is newtons for each meter. So I have to divide by the length.']
      ],
      right: [
        { say: 'Two times 0.075 is 0.15. So the surface tension is 0.0392 newtons per meter.', box: '#g = [0.00588 N | 2 (0.0750 m)] = 0.0392 N/m', face: 'open', draw: 'side' },
        { say: 'That is about half as much as for pure water. Now it makes sense, because soap weakens the skin of the water.', note: '"front + back = two surfaces"' }
      ],
      check: ['How many surfaces?', 'A drop has one surface. But a thin film has two, and so does a soap bubble. Count them before you calculate.'],
      tell: { model: 'The professor counted only one surface. But a soap film has a front and a back, and both of them pull on the bar, so the length counts twice. I would draw the film from the side and count its surfaces first.',
        keys: ['The film has two surfaces, and both pull, so the length counts twice', 'A way to notice it, for example counting the surfaces first'] } },

    { id: 'honey', level: 2, title: 'Honey for a hungry bear',
      ask: 'A bear squeezes honey out of a bottle with a narrow spout, 0.500 mL in every second. That is too slow. So it takes a spout that is 3 times as wide and just as long, and it squeezes as hard as before. How much honey comes out in every second now? The honey flows smoothly.',
      sketch: { w: 400, h: 212, still: 1.2, table: p => { p.l(8, 200, 392, 200, 1.3).cv([[160, 156], [152, 169], [154, 187], [164, 199], [218, 199], [228, 187], [230, 169], [222, 156]]).el(191, 156, 32, 5.5).c('o').t('"honey"', 191, 180, { a: 'center', s: 19 }).c('g'); [[300, 199, 40], [330, 199, 54], [362, 199, 44]].forEach(([x, y, h], i) => { p.c('g').cv([[x, y], [x + 2, y - h * .5], [x, y - h]]).cv([[x + 1, y - h * .4], [x + 9, y - h * .55], [x + 12, y - h * .4], [x + 1, y - h * .4]], false, .8); p.c(['r', 'v', 'b'][i]); for (let k = 0; k < 6; k++) p.el(x + 7 * Math.cos(k * TAU / 6), y - h - 6 + 7 * Math.sin(k * TAU / 6), 3.6, 3.6, .9); p.c('o').dot(x, y - h - 6, 3); }); p.c('k'); },
        eats: (p, t) => { const w = .8 * Math.sin(t * 1.4), y = 46 + w; p.at(96, 199, z => bear(z, w)); p.c('k').cv([[163, y + 44], [160, y + 30], [161, y], [170, y - 9], [198, y - 9], [207, y], [208, y + 30], [205, y + 44], [190, y + 56], [178, y + 56], [163, y + 44]]).c('o').l(162, y + 12, 206, y + 12, .8).c('k').l(181.5, y + 56, 181.5, y + 70, 1.1).l(186.5, y + 56, 186.5, y + 70, 1.1); p.c('o'); const top = y + 71; p.cv([0, .2, .4, .6, .8, 1].map(u => [184 + 2.4 * u * u * Math.sin(t * 4 + u * 4), top + (153 - top) * u]), false, 1.7).el(184 + Math.sin(t * 4 + 4) * 2, 154, 8, 2.2, 1).el(184, 156, 13, 2.4, .8); const a = t * .8; p.at(318 + 34 * Math.sin(a), 92 + 15 * Math.sin(2 * a), z => bee(z, Math.sin(t * 24)), 0, Math.cos(a) < 0 ? -1 : 1, 1); p.c('k'); },
        spout: p => { p.c('b').a(226, 109, 192, 109, { w: 1.2 }).t('r_1', 232, 107).c('k'); },
        cuts: p => { p.c('b'); ring(p, 254, 26, 5, 1.2); ring(p, 316, 26, 15, 1.2); p.t('r_1', 265, 27, { s: 18 }).t('r_2', 337, 27, { s: 18 }).c('k'); } },
      steps: [
        { say: 'A bear squeezes honey out of a bottle, but it comes too slowly. How much comes out of a spout that is 3 times as wide?', draw: ['table', 'eats'] },
        { say: 'What do we know? Half a milliliter comes out in every second. The new spout is just as long, and the bear squeezes as hard as before.', given: ['Q_1 = 0.500 mL/s', 'r_2 = 3 r_1'], draw: 'spout' },
        { say: 'This is the law for the flow through a narrow tube. Delta P is the push, r is the radius, L is the length, and eta tells me how thick the honey is.', w: 'Q = [#p #DP r^4 | 8 #n L]', c: 'b', fine: 'No, that line is right. It is the law for a liquid that flows smoothly through a tube.' },
        { say: '3 times as wide is 9 times the area. So 9 times as much honey comes out.', w: '[Q_2 | Q_1] = 3^2 = 9.00' }
      ],
      after: [
        { say: '9 times 0.5 is 4.5. So 4.5 milliliters come out in every second.', box: 'Q_2 = 9.00 (0.500 mL/s) = 4.50 mL/s' },
        { say: 'And I did not even need that long law in the first line.' }
      ],
      hint: 'Compare my numbers with the law in the first line.',
      caught: 'Exactly. You do not believe everything that I write.',
      fix: [
        ['[Q_2 | Q_1] = 3^4', 'Right. The law has r to the fourth power, and everything else stays the same.'],
        ['[Q_2 | Q_1] = 3 * 4', 'The 4 is not a factor. It is a power, so I have to multiply 3 by itself.'],
        ['[Q_2 | Q_1] = 3', 'Then the radius would count only once. Look at the small number next to the r.']
      ],
      right: [
        { say: '3 times 3 times 3 times 3 is 81.', w: '[Q_2 | Q_1] = 3^4 = 81.0' },
        { say: '81 times 0.5 is 40.5. So now 40.5 milliliters come out in every second.', box: 'Q_2 = 81.0 (0.500 mL/s) = 40.5 mL/s', face: 'open' },
        { say: 'The new spout has 9 times the area. And on average, the honey is 9 times as fast, because most of it is farther from the wall. 9 times 9 is 81.', note: '"9 times the area, 9 times the speed"', draw: 'cuts' }
      ],
      check: ['Read the power', 'When a tube gets wider, look for the power of r in the law. With r to the fourth, twice the radius means 16 times the flow.'],
      tell: { model: 'The 9 is only right for the area of the spout. In a wide spout, the honey also flows faster, so the law has the radius to the fourth power. Before I put in numbers, I would check which power the radius has in the law.',
        keys: ['The flow goes with the fourth power of the radius, not with the square', 'A way to notice it, for example reading the power of *r* in the law'] } },

    { id: 'shower', level: 2, title: 'The shower on the top floor',
      ask: 'A pump in the basement of a tall building gives the water a gauge pressure of 500 kPa. The shower on the top floor is 40.0 m higher. It is still turned off, so the water in the pipe stands still. What is the gauge pressure of the water at the shower? Water has a density of 1,000 kg/m^{3}.',
      sketch: { w: 400, h: 222, still: 1, house: p => { p.l(8, 190, 392, 190, 1.3).l(112, 190, 112, 24, 1.4).l(288, 190, 288, 24, 1.4).l(104, 24, 296, 24, 1.6).l(112, 104, 288, 104).c('k'); [110, 123, 136, 149, 162, 175].forEach(y => [126, 153, 180, 207, 234].forEach(x => { if (x !== 180 || y !== 175) p.r4(x, y, 13, 7, .7); })); p.r4(179, 173, 15, 17, .9).pl([[112, 190], [112, 216], [288, 216], [288, 190]]).l(136, 24, 136, 8, .9).c('k'); },
        water: p => { p.c('b').pl([[168, 204], [270, 204], [270, 38], [226, 38], [226, 45]], false, 2).c('k').o(154, 204, 10).pl([[148, 198], [162, 204], [148, 210]], true, .8).c('b').cv([[214, 52], [218, 46], [234, 46], [238, 52]]).l(212, 52, 240, 52, 1.2).c('k'); },
        guest: (p, t) => { const d = (t % 2.6) / .5, y = 23 - (d < 1 ? 14 * d * (1 - d) * 2 : 0); p.at(254, y, z => z.c('r').cv([[-8, -5], [-3, -10], [4, -11], [9, -8], [6, -4], [-1, -3], [-8, -5]]).l(-8, -5, -14, -8, 1.2).c('o').l(9, -8, 13, -7, 1.2).c('k').dot(5, -8.6, 1.1).l(-1, -3, -1, 0, .7).l(2, -3, 2, 0, .7)).c('k'); p.man(192, 103, 62, { arms: [-26, 30] }).c('r').arc(192, 47.5, 8.6, PI, TAU, 1.3).l(182, 48, 202, 48, 1).c('v').l(116, 34, 150, 34, .9); [120, 128, 136, 144].forEach((u, i) => p.cv([[u, 34], [u + 2, 54], [u - 1, 76], [u + 1, 99]], false, .8)); p.c('g'); const s = 2 * Math.sin(t * 2.2); p.cv([[136, 8], [146, 7 + s * .5], [156, 9 - s * .5], [166, 8 + s]]).cv([[136, 17], [146, 16 + s * .5], [156, 18 - s * .5], [166, 17 + s]]).l(166, 8 + s, 166, 17 + s).c('s'); const x = 326 + 10 * Math.sin(t * .25); p.cloud(x + 34, 66, 48).cloud(56 - .7 * (x - 326), 84, 66).c('k'); },
        names: p => { p.c('k').t('P_1', 138, 204, { a: 'right', s: 19 }).t('P_2', 247, 62, { s: 19 }).c('s').dash(290, 52, 330, 52).dash(290, 204, 330, 204).c('k').dim(324, 202, 324, 54, 'h', { s: 21 }); } },
      steps: [
        { say: 'Somebody on the top floor of a tall building wants to take a shower. What is the pressure of the water up there?', draw: ['house', 'water', 'guest'] },
        { say: 'The pump in the basement gives 500 kilopascals. The shower is 40 meters higher, and it is still turned off.', given: ['P_1 = 500 kPa', 'h = 40.0 m', '#r = 1,000 kg/m^3'], draw: 'names' },
        { say: 'The difference in pressure between two heights is rho times g times h.', w: '#DP = #r g h', c: 'b', fine: 'No, that line is right. The water stands still, so only the difference in height counts.' },
        { say: '1,000 times 9.8 times 40. That is a difference of 392 kilopascals.', w: '#DP = (1,000 kg/m^3)(9.80 m/s^2)(40.0 m) = 392 kPa', fine: 'No, that line is right. It is 392,000 pascals, and that is 392 kilopascals.' },
        { say: 'A water tower makes pressure with its height. So high up in the building, there is more pressure, too.', w: 'P_2 = P_1 + #DP' }
      ],
      after: [
        { say: '500 plus 392 is 892. So the pressure at the shower is 892 kilopascals.', box: 'P_2 = 500 kPa + 392 kPa = 892 kPa' },
        { say: 'So the top floor has the strongest shower in the house. It could wash the paint off the wall.' }
      ],
      hint: 'Think of a swimming pool. Where is the pressure higher, at the surface or at the bottom?',
      caught: 'There it is. You watched very closely.',
      fix: [
        ['P_2 = P_1 - #DP', 'Right. The bottom carries all the water above it. So on the way up, the pressure gets lower.'],
        ['P_2 = P_1', 'That would be right for a shower in the basement. This one is 40 meters higher.'],
        ['P_2 = #DP', 'That is only the difference. The 500 kilopascals of the pump count, too.']
      ],
      right: [
        { say: '500 minus 392 is 108. So the pressure at the shower is 108 kilopascals.', box: 'P_2 = 500 kPa - 392 kPa = 108 kPa', face: 'open' },
        { say: 'Only about a fifth is left. That is why tall buildings need extra pumps. And a water tower helps only those who live below it.', note: '"up: less,   down: more"' }
      ],
      check: ['Up means less', 'In a liquid that stands still, the pressure gets lower on the way up and higher on the way down, as in a pool.'],
      tell: { model: 'Higher up, there is less water above, so the pressure is lower. That is why the 392 kPa has to be subtracted, not added. I would think of a swimming pool before I choose plus or minus.',
        keys: ['The pressure is lower at the top, so the difference has to be subtracted', 'A way to notice it, for example thinking of the pressure in a pool'] } },

    { id: 'ant', level: 3, title: 'The ant and the cookie',
      ask: 'An ant finds a cookie and calls the others with a scent. The air is perfectly still, so the scent spreads only by diffusion, with D = 1.00 \u00d7 10^{\u22125} m^{2}/s. Another ant sits 1.00 cm away, and the queen sits 1.00 m away. How long does the scent need to get to the queen?',
      sketch: { w: 400, h: 196, still: 3.4, ground: p => { p.l(8, 160, 258, 160, 1.3).l(274, 160, 392, 160, 1.3).l(252, 168, 264, 152, .9).l(268, 168, 280, 152, .9).c('o'); ring(p, 52, 118, 41, 1.4); p.c('k'); [[36, 100], [62, 96], [48, 122], [74, 118], [30, 132], [60, 142], [82, 136], [50, 84]].forEach(([x, y], i) => p.dot(x, y, 4 + (i % 2))); p.c('g'); [[383, 40], [390, 56]].forEach(([x, h], i) => p.cv([[x, 160], [x + (i % 2 ? 3 : -3), 160 - h * .5], [x + (i % 2 ? -2 : 4), 160 - h]], false, 1.2)); p.c('k'); },
        ants: (p, t) => { const u = t % 10, k = Math.min(99, u / .1), i = Math.floor(k), f = k - i, a = 1.6 * Math.sin(t * 2.6); p.at(130, 160, z => ant(z, a, 0), 0, 1.5).at(232, 160, z => ant(z, 1.6 * Math.sin(t * 2.1 + 1), 0), 0, -1.5, 1.5).at(338, 160, z => ant(z, 1.6 * Math.sin(t * 1.7 + 2), 1), 0, -1.9, 1.9); p.c('v'); if (t) SCENT.forEach(([x, y]) => p.dot(lim(156 + x[i] + (x[i + 1] - x[i]) * f, 10, 252), 132 + y[i] + (y[i + 1] - y[i]) * f, 1.7)); p.c('k'); },
        way: p => { p.c('b').dim(156, 186, 208, 186, '', {}).t('x_1', 182, 174, { a: 'center', s: 18 }).c('r').dim(156, 52, 318, 52, '', {}).t('x_2', 236, 36, { a: 'center', s: 20 }).c('k'); } },
      steps: [
        { say: 'An ant finds a cookie and calls the others with a scent. How long does this scent need to get to the queen?', draw: ['ground', 'ants'] },
        { say: 'What do we know? D tells me how quickly the scent spreads in still air. The other ant is 1 centimeter away, and the queen is 1 meter away.', given: ['D = 1.00 * 10^{-5} m^2/s', 'x_1 = 1.00 cm', 'x_2 = 1.00 m'], draw: 'way' },
        { say: 'In still air, the scent spreads by diffusion. Its typical distance is the square root of 2 times D times t.', w: 'x = sqrt{2 D t}', c: 'b', fine: 'No, that line is right. It is the typical distance after the time t.' },
        { say: 'I want the time. So I square both sides, and I solve for t.', w: 't = [x^2 | 2 D]', c: 'b', fine: 'No, that line is right. I squared both sides. Then I divided by 2 D.' },
        { say: 'First the ant that is 1 centimeter away. That takes 5 seconds.', w: 't_1 = [(0.0100 m)^2 | 2 (1.00 * 10^{-5} m^2/s)] = 5.00 s', fine: 'No, that line is right. I changed the centimeter into meters, and I squared it.' },
        { say: 'The queen is 100 times as far away. So the scent needs 100 times as long.', w: 't_2 = 100 t_1' }
      ],
      after: [
        { say: '100 times 5 is 500 seconds. That is about 8 minutes. A queen can wait that long.', box: 't_2 = 100 (5.00 s) = 500 s' }
      ],
      hint: 'Does the scent travel the same distance in every second?',
      caught: 'You are good at this. Yes, this line is wrong.',
      fix: [
        ['t_2 = 100^2 t_1', 'Right. The time goes with the square of the distance.'],
        ['t_2 = 10 t_1', '10 is the square root of 100. Then the scent would get faster and faster on its way.'],
        ['t_2 = 2 * 100 t_1', '100 squared is not 2 times 100. It is 100 times 100.']
      ],
      right: [
        { say: '100 times 100 is 10,000. So it takes 10,000 times as long, 50,000 seconds.', w: 't_2 = 100^2 (5.00 s) = 50,000 s' },
        { say: 'An hour has 3,600 seconds. So the queen has to wait for almost 14 hours.', box: 't_2 = [50,000 s | 3,600 s/h] = 13.9 h', face: 'open' },
        { say: 'By then, the cookie is gone. So ants do not wait for a scent from far away. They walk, and they leave a trail.', note: '"100 times as far, 10,000 times as long"' }
      ],
      check: ['Twice as far, twice as long?', 'Not for diffusion. The time goes with the square of the distance, so twice as far takes four times as long.'],
      tell: { model: 'With diffusion, 100 times as far does not mean 100 times as long. The molecules move at random, forward and back, so the time grows with the square of the distance. I would put twice the distance into the formula and see what happens to the time.',
        keys: ['In diffusion, the time goes with the square of the distance', 'A way to notice it, for example trying the formula with twice the distance'] } }
  ];
})();
