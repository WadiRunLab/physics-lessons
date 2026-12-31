/* Chapter 30, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, TEAL = '#0a8c96', lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* a color of the pens, as pale as a (0..1) */
  const pale = (c, a) => 'rgba(' + [1, 3, 5].map(i => parseInt((I.color[c] || c).slice(i, i + 2), 16)).join(',') + ',' + lim(a, 0, 1).toFixed(2) + ')';
  /* a piece of light: a short wave that flies in the direction a, its head at (x, y) */
  const ray = (p, x, y, a, c, wl, n, amp) => p.at(x, y, z => z.c(c).wave(-wl * n, 0, 0, amp || 6, wl, 0, .95).a(-1, 0, 9, 0, { h: 7 }).c('k'), a);
  /* m dots that make a cloud: places in a circle of radius 1, denser toward the middle, and always the same ones */
  const cloud = (name, m, from) => { const r = I.seed(name); return Array.from({ length: m }, (_, i) => { const d = from + (1 - from) * Math.pow((i + .2 + .6 * r()) / m, .8), w = i * 2.4 + .7 * r(); return [d * Math.cos(w), d * Math.sin(w)]; }); }, FOG = cloud('lithium', 120, .2);
  /* where the electron shows up when somebody looks: every 2.2 seconds in another place of the cloud */
  const spot = t => { const [x, y] = FOG[(38 + 47 * Math.floor(t / 2.2)) % FOG.length], k = Math.hypot(x, y) < .55 ? 70 * .55 / Math.hypot(x, y) : 70; return [158 + k * x, 104 + k * y]; };
  /* an electron with a face, c: its color */
  const electron = (p, x, y, c) => p.c(c).o(x, y, 9.5, 1.3).dot(x - 3.2, y - 1.8, 1.1).dot(x + 3.2, y - 1.8, 1.1).arc(x, y + 1.2, 4, .5, PI - .5, .8).c('k');
  /* a platypus on the ground, about 250 long, that looks to the left. 0,0 is on the ground under its belly. w: how far the tail is up */
  const platypus = (p, w) => {
    p.c('o').cv([[-78, -33], [-74, -44], [-62, -54], [-44, -57], [-24, -57], [8, -64], [42, -58], [66, -42], [77, -29]]).cv([[-76, -13], [-64, -10], [-54, -9]]).cv([[-22, -6], [4, -5], [28, -6]]).cv([[60, -9], [70, -12], [77, -16]]);
    p.at(75, -23, z => { z.cv([[0, -6], [16, -13], [38, -14], [57, -9], [63, 0], [56, 9], [36, 12], [14, 10], [0, 7]]); [[12, -11, 21, 10], [25, -13, 34, 11], [38, -13, 47, 10], [21, -13, 12, 9], [34, -14, 25, 11], [48, -11, 38, 11]].forEach(q => z.l(...q, .5)); }, w);
    [[-36, 0], [46, 0]].forEach(([x, y]) => p.c('k').cv([[x + 9, y - 9], [x - 2, y - 10], [x - 18, y - 8], [x - 32, y - 3], [x - 36, y + 1], [x - 26, y + 2], [x - 8, y + 2], [x + 9, y + 1], [x + 12, y - 4], [x + 9, y - 9]], false, 1.1).l(x - 1, y - 6, x - 31, y - 1, .7).l(x, y - 4, x - 22, y + 1, .7));
    p.c('k').cv([[-78, -33], [-90, -32], [-106, -30], [-122, -27], [-132, -22], [-133, -16], [-125, -12], [-108, -11], [-90, -11], [-76, -13]], false, 1.2).cv([[-131, -20], [-118, -19], [-102, -18], [-88, -19], [-80, -23]], false, .9).cv([[-78, -34], [-73, -27], [-73, -18], [-76, -12]], false, 1).dot(-119, -25.5, 1).dot(-114, -26, 1).dot(-65, -41, 2.5);
    p.c('o'); [[-34, -46], [-10, -50], [14, -52], [36, -46], [-20, -34], [6, -36], [30, -34], [50, -34], [-44, -30], [18, -20], [-8, -20]].forEach(([x, y]) => p.l(x, y, x + 8, y + 2, .6)); p.c('k'); };
  /* what is shown now: set by a drawing that comes later, and read by the one before it */
  let fan = 0, hit = 0, away = 0;

  L.catches['chapter-30'] = [
    { id: 'arrows', level: 1, title: 'How many ways can it point?',
      ask: 'An atom can be a tiny magnet. In a magnetic field, it can stand only in certain directions, and the number *m*_{l} tells which one it is. How many values can *m*_{l} have for an electron on level 3 with *l* = 2?',
      sketch: { w: 400, h: 206, still: .5, compass: p => { p.o(90, 106, 66, 1.4).o(90, 106, 58, .7); [['N', 90, 60], ['E', 137, 107], ['S', 90, 153], ['W', 43, 107]].forEach(([c, x, y]) => p.t('"' + c + '"', x, y, { a: 'center', s: 17 })); for (let i = 0; i < 24; i++) if (i % 6) { const a = i * TAU / 24; p.l(90 + 52 * Math.cos(a), 106 + 52 * Math.sin(a), 90 + 57 * Math.cos(a), 106 + 57 * Math.sin(a), .6); } },
        needle: (p, t) => { p.at(90, 106, z => z.c('r').pl([[-5, 0], [0, -35], [5, 0]], true, 1.1).l(0, -4, 0, -26, 1.2).c('s').pl([[-5, 0], [0, 35], [5, 0]], true, 1.1).c('k').dot(0, 0, 2), .5 + 1.5 * Math.sin(t * .9) + .7 * Math.sin(t * 1.7)); },
        magnet: p => { p.r4(206, 8, 180, 27, 1.3).c('b').t('"S"', 296, 22, { a: 'center', s: 21 }).c('k').r4(206, 174, 180, 27, 1.3).c('r').t('"N"', 296, 188, { a: 'center', s: 21 }).c('s'); [218, 374].forEach(x => p.a(x, 168, x, 42, { w: .7, h: 8 })); p.c('k'); },
        atom: (p, t) => { const x = 288, y = 105, a = 35.3 * PI / 180, l = 52, f = t * 1.7, tx = x + l * Math.sin(a) * Math.cos(f), ty = y - l * Math.cos(a) + 8 * Math.sin(f); if (!(t && fan)) p.c('s').el(x, y - l * Math.cos(a), l * Math.sin(a), 8, .7).c('b').a(2 * x - tx, 2 * y - ty, tx, ty, { w: 1.7 }); if (t) fan = 0; p.c('k').o(x, y, 12, 1.2); },
        five: (p, t) => { if (t) fan = 1; [2, 1, 0, -1, -2].forEach(m => { const a = Math.acos(m / Math.sqrt(6)), s = Math.sin(a), c = -Math.cos(a); p.c('o').a(288 + 15 * s, 105 + 15 * c, 288 + 56 * s, 105 + 56 * c, { h: 8, w: 1.3 }).t(String(m), 288 + 69 * s, 105 + 67 * c, { a: 'center', s: 18 }); }); p.c('k'); } },
      steps: [
        { say: 'A compass needle can point in any direction. This atom is a tiny magnet, too. But in a magnetic field, it has only a few choices.', draw: ['compass', 'needle', 'magnet', 'atom'] },
        { say: 'What do we know? The electron is on level 3, and its number l is 2. For each direction of the magnet, there is one value of m l.', given: ['n = 3', 'l = 2'] },
        { say: 'This number runs from minus l to plus l. So here, it runs from minus 2 to plus 2.', w: '-2 <= m_l <= 2', fine: 'No, that line is right. m l can never be bigger than l.' },
        { say: 'It goes in whole steps. Two values are below zero, and two are above. Minus 2, minus 1, 1, and 2.', w: 'm_l = -2, -1, 1, 2' }
      ],
      after: [
        { say: 'Two and two is four. So the atom can stand in 4 directions.', box: '"directions:" 2 + 2 = 4' },
        { say: 'So it can point up or down, but never straight across. What a stubborn little magnet.', note: '"never straight across"' }
      ],
      hint: 'Walk from minus 2 up to plus 2, step by step. Which numbers do you step on?',
      caught: 'Busted. That line is wrong.',
      fix: [
        ['m_l = -2, -1, 0, 1, 2', 'Right. Zero is a value, too.'],
        ['m_l = 0, 1, 2', 'The values do not begin at zero. They begin at minus 2.'],
        ['m_l = -2, 0, 2', 'These steps are too big. m l goes up by 1 each time.']
      ],
      right: [
        { say: 'Two below zero, the zero itself, and two above. That is 5 directions.', box: '"directions:" 2 + 1 + 2 = 5', face: 'open', draw: 'five' },
        { say: 'The formula says the same. 2 times l, plus 1. The plus 1 is the zero.', w: '2 l + 1 = 2 (2) + 1 = 5' },
        { say: 'With the zero, the result is always odd: 1, 3, 5, or 7. So my 4 was impossible.', note: '"always odd: 1, 3, 5, 7"' }
      ],
      check: ['Do not forget the zero', 'When you count from \u22123 up to 3, the zero counts, too. That is 7 numbers, not 6.'],
      tell: { model: 'The professor left out the zero. But *m*_{l} goes from \u22122 to 2 in steps of 1, and 0 is one of these values, so there are 5 directions. I would write down the whole list and check that every step is 1.',
        keys: ['Zero is one of the values, too, so there are 5 directions, not 4', 'A way to notice it, for example checking that the numbers always go up by 1'] } },

    { id: 'platypus', level: 2, title: 'Why a platypus glows',
      ask: 'In ultraviolet light of 365 nm, the fur of a platypus glows. One photon goes in, leaves 0.900 eV in the fur as heat, and the rest comes out again as one photon of light. What is the wavelength of the glow? (*hc* = 1,240 eV\u00b7nm)',
      sketch: { w: 400, h: 206, still: .9, bank: p => { p.cv([[6, 184], [60, 181], [150, 184], [250, 181], [330, 185], [394, 182]], false, 1.3).c('g'); [[24, 183], [64, 181], [334, 185], [374, 183]].forEach(([x, y]) => p.l(x, y, x - 4, y - 12).l(x + 3, y, x + 4, y - 15).l(x + 6, y, x + 12, y - 10)); p.c('k'); [[322, 26], [292, 52], [336, 74], [258, 18], [196, 14]].forEach(([x, y], i) => p.dot(x, y, i % 2 ? .9 : 1.3)); p.cv([[366, 20], [354, 32], [356, 48], [370, 56], [382, 53]], false, 1).cv([[366, 20], [366, 34], [372, 46], [382, 53]], false, 1); },
        lamp: p => { p.at(46, 34, z => z.r4(-24, -11, 34, 22, 1.2).pl([[10, -11], [26, -17], [26, 17], [10, 11]], false, 1.2).c('v').el(26, 0, 4, 17, 1).c('k'), .54).l(38, 44, 38, 182, 1.2).l(24, 183, 52, 183, 1.4); },
        beam: (p, t) => { [[0, -11], [.36, 11], [.68, 0]].forEach(([o, d]) => { const u = (t * .42 + o) % 1, a = .54, s = 58 + 96 * u; ray(p, 46 + s * Math.cos(a) - d * Math.sin(a), 34 + s * Math.sin(a) + d * Math.cos(a), a, pale('v', Math.min(1, u * 8, (1 - u) * 8)), 9, 3, 5); }); },
        animal: (p, t) => p.at(222, 180, z => platypus(z, -.12 + .16 * Math.sin(t * 1.6))),
        name: p => { p.c('v').t('365 nm', 178, 42, { a: 'center', s: 18 }).c('k'); },
        glow: (p, t) => { p.c(TEAL).cv([[136, 146], [140, 132], [154, 119], [178, 115], [200, 115], [230, 108], [268, 114], [294, 131], [306, 144]], false, 1.5); [[.05, 208, 106, -1.5], [.4, 250, 101, -1.3], [.75, 290, 118, -1]].forEach(([o, x, y, a]) => { const u = (t * .42 + o) % 1, s = 30 + 40 * u; ray(p, x + s * Math.cos(a), y + s * Math.sin(a), a, pale(TEAL, Math.min(1, u * 8, (1 - u) * 8)), 12.2, 2, 5); }); p.c('k'); } },
      steps: [
        { say: 'In daylight, a platypus is brown. But in ultraviolet light, its fur glows. What color does it have then?', draw: ['bank', 'lamp', 'animal', 'beam'] },
        { say: 'What do we know? The wavelength of the ultraviolet light. And each photon leaves 0.9 electron volts in the fur, as heat.', given: ['#l_{in} = 365 nm', '"heat" = 0.900 eV', 'h c = 1,240 eV#.nm'], draw: 'name' },
        { say: '1,240 divided by 365 is 3.4. So each photon brings 3.4 electron volts.', w: 'E_{in} = [1,240 eV#.nm | 365 nm] = 3.40 eV', fine: 'No, that line is right. That is the energy of one ultraviolet photon.' },
        { say: 'And what comes out? The energy of the photon, and the heat. Together, that is 4.3 electron volts.', w: 'E_{out} = 3.40 eV + 0.900 eV = 4.30 eV' }
      ],
      after: [
        { say: 'Now the wavelength. 1,240 divided by 4.3 is 288 nanometers.', box: '#l_{out} = [1,240 eV#.nm | 4.30 eV] = 288 nm' },
        { say: 'That is ultraviolet again, and nobody can see it. No wonder nobody noticed this glow until 2020.', note: '"288 nm: ultraviolet again"' }
      ],
      hint: 'One photon goes in, and one comes out. Which of them can have more energy?',
      caught: 'Nothing gets past you. This is the line.',
      fix: [
        ['E_{out} = 3.40 eV - 0.900 eV', 'Right. The heat stays in the fur. Only the rest comes out as light.'],
        ['E_{out} = 3.40 eV', 'Then no heat would stay in the fur. And the light would be ultraviolet, as before.'],
        ['E_{out} = 0.900 eV', 'That is the part that stays in the fur. We want the other part.']
      ],
      right: [
        { say: '3.4 minus 0.9 is 2.5 electron volts.', w: 'E_{out} = 3.40 eV - 0.900 eV = 2.50 eV' },
        { say: '1,240 divided by 2.5 is 496 nanometers. That is blue-green.', box: '#l_{out} = [1,240 eV#.nm | 2.50 eV] = 496 nm', face: 'open', draw: 'glow' },
        { say: 'The photon that comes out never has more energy than the one that went in. So its wave is longer, and you can see it.', note: '"less energy, longer waves"' }
      ],
      check: ['What went in?', 'What comes out can never have more energy than what went in. So compare the two before you go on.'],
      tell: { model: 'The heat stays in the fur, so it has to be subtracted from the energy of the photon, not added. Only the rest, 2.50 eV, comes out as light. I would compare the two photons, because the one that comes out cannot have more energy.',
        keys: ['The heat stays in the fur, so it has to be subtracted', 'A way to notice it, for example comparing the energy of the two photons'] } },

    { id: 'can', level: 2, title: 'Is this can made of aluminum?',
      ask: 'You aim an X-ray device at a soda can. It shows the main line (K-alpha) at 1.49 keV. Is the can made of aluminum (*Z* = 13)? Work out the energy that this line of aluminum should have. In hydrogen, the same fall, from level 2 to level 1, gives 10.2 eV.',
      sketch: { w: 400, h: 206, still: .5, table: p => { p.l(6, 197, 394, 197, 1.3).r4(262, 148, 122, 7, 1.2).l(274, 155, 274, 196, 1.2).l(372, 155, 372, 196, 1.2); },
        can: p => { p.el(324, 66, 25, 6, 1.1).el(324, 67, 20, 4.4, .7).cv([[299, 66], [296, 74], [296, 134], [300, 144]]).cv([[349, 66], [352, 74], [352, 134], [348, 144]]).cv([[300, 144], [324, 149], [348, 144]]).cv([[296, 76], [324, 82], [352, 76]], false, .7).cv([[296, 134], [324, 140], [352, 134]], false, .7).el(324, 66, 5, 1.8, .7).c('o').o(324, 108, 18, 1.4).c('g').cv([[324, 90], [330, 84], [338, 86], [332, 91], [324, 90]], false, .9).c('k').dot(318, 104, 1.8).dot(330, 104, 1.8).arc(324, 108, 8, .4, PI - .4, .9).c('b').o(304, 126, 2.4, .7).o(311, 131, 1.7, .7).o(343, 92, 2, .7).o(338, 129, 2.3, .7).c('k'); },
        man: p => { p.man(62, 196, 150, { arms: [88, 101], step: .8 }); },
        gun: p => { p.pl([[100, 100], [103, 74], [115, 74], [113, 101]], true, 1.2).r4(94, 48, 62, 26, 1.3).r4(156, 53, 12, 16, 1.1).c('g').r4(101, 53, 26, 15, .9).c('k').l(134, 56, 148, 56, .8).l(134, 62, 148, 62, .8); },
        rays: (p, t) => { [[0, 60, 'v', 1], [.5, 60, 'v', 1], [.25, 67, 'o', -1], [.75, 67, 'o', -1]].forEach(([o, y, c, d]) => { const u = (t * .5 + o) % 1; if (d > 0) ray(p, 200 + 92 * u, y + 30 * u, .32, c, 6.5, 3, 4.5); else ray(p, 270 - 76 * u, 104 - 26 * u, PI + .33, c, 8.5, 3, 4.5); }); },
        show: p => { p.c('g').r4(156, 8, 98, 28, 1.2).l(156, 24, 122, 50, .8).c('k').t('1.49 keV', 205, 23, { a: 'center', s: 20 }); },
        hide: p => { const x = 196, y = 156, q = (d, r) => [x + r * Math.cos(d * PI / 180), y + r * Math.sin(d * PI / 180)]; p.c('r').o(x, y, 14, 1.3).t('13', x, y + 1, { a: 'center', s: 18 }).c('s').arc(x, y, 27, -1.75, .75, .8).arc(x, y, 56, -1.05, .5, .8).c('b').dot(...q(-68, 27), 4).dot(...q(-22, 56), 4); const a = q(-22, 50), b = q(-6, 33); p.a(...a, ...b, { h: 7, w: 1 }).c('s').o(...q(-4, 27), 5, .7).c('k'); } },
      steps: [
        { say: 'Is this soda can made of aluminum? An X-ray device can tell. It knocks an electron out, deep inside an atom, and another one falls down.', draw: ['table', 'can', 'man', 'gun', 'rays'] },
        { say: 'What do we know? Aluminum has 13 protons. In hydrogen, the same fall gives 10.2 electron volts. And the device shows 1.49 kiloelectron volts.', given: ['Z = 13', '"hydrogen:" 10.2 eV', '"device:" 1.49 keV'], draw: 'show' },
        { say: 'How many protons does the falling electron feel? I call this number Z effective. The nucleus has 13, so it is 13.', w: 'Z_{eff} = 13' }
      ],
      after: [
        { say: 'Compared with hydrogen, the energy grows with the square of this number.', w: 'E = (10.2 eV) Z_{eff}^2', c: 'b', fine: 'No, that line is right. Twice the charge means four times the energy.' },
        { say: '13 squared is 169. Times 10.2, that is 1.72 kiloelectron volts.', box: 'E = (10.2 eV)(13)^2 = 1,720 eV = 1.72 keV' },
        { say: 'But the device shows 1.49. So this is not aluminum. By my rule, it is magnesium. What an unusual can.', note: '"1.72 keV is not 1.49 keV"' }
      ],
      hint: 'On level 1, there is room for two electrons. One place is free now. Who is still in the other one?',
      caught: 'You found it. Now help me to fix it.',
      fix: [
        ['Z_{eff} = 13 - 1', 'Right. One electron is still on level 1. It hides one of the protons.'],
        ['Z_{eff} = 13 - 2', 'There were two electrons on level 1. But one of them was knocked out.'],
        ['Z_{eff} = 13 + 1', 'Electrons are negative. They make the pull weaker, not stronger.']
      ],
      right: [
        { say: 'So the falling electron feels only 12 of the 13 protons.', w: 'Z_{eff} = 13 - 1 = 12', draw: 'hide' },
        { say: 'I put that into the same formula. 12 squared is 144. Times 10.2, that is 1.47 kiloelectron volts.', box: 'E = (10.2 eV)(12)^2 = 1,470 eV = 1.47 keV', face: 'open' },
        { say: 'The device shows 1.49, and that fits within about 1 percent. With 13, I was off by 15 percent. So yes, the can is made of aluminum.', note: '"1.47 keV fits 1.49 keV"' }
      ],
      check: ['Who stands in between?', 'Electrons near the nucleus hide a part of its charge from those that are farther out. So count them first.'],
      tell: { model: 'The falling electron does not feel all 13 protons. There is still one electron on level 1, and it hides one of them, so 12 are left. Before I put in a number, I would count the electrons that are closer to the nucleus.',
        keys: ['One electron is still on level 1 and hides one of the 13 protons', 'A way to notice it, for example counting the electrons that are closer to the nucleus'] } },

    { id: 'lithium', level: 3, title: 'The last electron of lithium',
      ask: 'An atom of lithium (*Z* = 3) has already lost two of its three electrons. Now light should take away the last one, from the lowest level. What is the longest wavelength that can do it? In hydrogen (*Z* = 1), the lowest level is at \u221213.6 eV. (*hc* = 1,240 eV\u00b7nm)',
      sketch: { w: 400, h: 206, still: .5, fog: p => { p.c('rgba(29,79,215,.35)'); FOG.forEach(([x, y]) => p.dot(158 + 78 * x, 104 + 78 * y, 1.4)); p.c('k'); },
        nucleus: p => { p.at(158, 104, z => { z.c('s').o(-9, -7, 7, .9).o(8, -8, 7, .9).o(-7, 9, 7, .9).o(9, 7, 7, .9).c('r'); [[-1, -15], [-14, 3], [1, 1]].forEach(([x, y]) => z.o(x, y, 7.6, 1.2).l(x - 3.6, y, x + 3.6, y, .9).l(x, y - 3.6, x, y + 3.6, .9)); z.c('k'); }); },
        last: (p, t) => { away = t && hit; hit = 0; if (away) return; const u = t % 2.2, [x, y] = spot(t); electron(p, x, y, pale('b', Math.min(t < 2.2 ? 1 : u * 5, (2.2 - u) * 5))); },
        gone: (p, t) => { p.c('s').dash(236, 66, 328, 37, 9).dash(236, 142, 330, 169, 9); electron(p, 343, 32 + 2 * Math.sin(t * 2), 'b'); electron(p, 345, 173 + 2 * Math.sin(t * 2 + 2), 'b'); },
        light: (p, t) => { [[0, 62, 'r', 30], [.5, 146, 'v', 20]].forEach(([o, y, c, l]) => { const u = (t * .2 + o) % 1; ray(p, 62 + 318 * u, y, 0, pale(c, Math.min(1, u * 10, (1 - u) * 10)), l, 60 / l, 7); }); },
        kick: (p, t) => { if (t) hit = 1; const k = t % 3.8, x = 110, y = 112; if (k < 1.3) { ray(p, 50 + 46 * k / 1.3, y, 0, pale('v', k * 6), 6, 7, 7); if (away) electron(p, x, y, 'b'); } else { const u = (k - 1.3) / 1.5; if (u < 1) { p.c('s').l(x + 6 * u, y + 13 - 78 * u, x + 26 * u, y + 13 - 96 * u, .8); electron(p, x + 28 * u, y - 96 * u, pale('b', (1 - u) * 6)); } } } },
      steps: [
        { say: 'This atom of lithium has lost two of its three electrons. The last one sits on the lowest level. Can light take it away, too?', draw: ['fog', 'nucleus', 'gone', 'last', 'light'] },
        { say: 'What do we know? The nucleus has 3 protons. And in hydrogen, with only one proton, the lowest level is at minus 13.6 electron volts.', given: ['Z = 3', '"hydrogen:" -13.6 eV', 'h c = 1,240 eV#.nm'] },
        { say: 'I want the longest wave that can do it. So E is the smallest energy that sets the electron free.', w: '#l = [h c | E]', c: 'b', fine: 'No, that line is right. The smallest energy goes with the longest wave.' },
        { say: 'At zero, the electron is free. So the photon has to lift it from E one up to zero.', w: 'E = 0 - E_1', c: 'b', fine: 'No, that line is right. E one is negative, so this is a positive number.' },
        { say: 'Now the level itself. Three protons pull three times as hard as one. So the level is three times as deep.', w: 'E_1 = 3 (-13.6 eV) = -40.8 eV' }
      ],
      after: [
        { say: 'So the photon has to bring 40.8 electron volts.', w: 'E = 0 - (-40.8 eV) = 40.8 eV' },
        { say: '1,240 divided by 40.8 is 30.4 nanometers.', box: '#l = [1,240 eV#.nm | 40.8 eV] = 30.4 nm' },
        { say: 'By the way, the last electron of helium needs 54.4 electron volts. So two protons hold it more tightly than three. Interesting.', note: '"helium, 2 protons:" 54.4 eV' }
      ],
      hint: 'Three protons pull harder. But what does that do to the distance of the electron?',
      caught: 'You see everything. This is the line.',
      fix: [
        ['E_1 = 3^2 (-13.6 eV)', 'Right. The charge of the nucleus comes with a square.'],
        ['E_1 = -13.6 eV', 'That is hydrogen, with only one proton. Here, three of them pull.'],
        ['E_1 = -[13.6 eV | 3^2]', 'Then lithium would hold its electron less tightly than hydrogen. But three protons pull harder than one.']
      ],
      right: [
        { say: 'The pull is three times as strong. But the electron is also three times closer. 3 times 3 is 9. That is minus 122.4 electron volts.', w: 'E_1 = 3^2 (-13.6 eV) = -122.4 eV' },
        { say: '1,240 divided by 122.4 is 10.1 nanometers. That is almost an X-ray.', box: '#l = [1,240 eV#.nm | 122.4 eV] = 10.1 nm', face: 'open', draw: 'kick' },
        { say: 'For the last electron, helium needs 4 times as much energy as hydrogen, and lithium 9 times. 1, 4, and 9 are squares.', note: '"1, 4, 9: squares"' }
      ],
      check: ['Does it come with a square?', 'Three times the charge does not always mean three times the result. When the formula has a square, it is nine times.'],
      tell: { model: 'At the same distance, three protons pull three times as hard, but the electron is also three times closer. So the level is nine times as deep as in hydrogen, not three times. I would look at the formula and check whether the charge comes with a square.',
        keys: ['The charge of the nucleus is squared, so the level is nine times as deep', 'A way to notice it, for example checking whether the formula has a square'] } }
  ];
})();
