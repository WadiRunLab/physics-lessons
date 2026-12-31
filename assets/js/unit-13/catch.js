/* Unit 13, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, PI = Math.PI, TAU = 2 * PI, BV = '#4b3fd8', lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* a photon: a short wave that flies in the direction a, its head at (x, y) */
  const photon = (p, x, y, a, c, wl, n, amp) => p.at(x, y, z => z.c(c).wave(-wl * n, 0, 0, amp || 6, wl, 0, .95).a(-1, 0, 9, 0, { h: 7 }).c('k'), a);
  /* a star with four points */
  const star = (p, x, y, r, w) => p.l(x - r, y, x + r, y, w || .8).l(x, y - r, x, y + r, w || .8);
  /* a water bear that walks to the right, about 170 wide, with eight legs. 0,0 is the middle of its body */
  const waterBear = p => { const leg = (x, y, w, h, k) => { p.c('o').cv([[x - w, y], [x - w * 1.05, y + h * .55], [x - w * .55, y + h * .95], [x + w * .35, y + h], [x + w * .95, y + h * .7], [x + w * 1.05, y]], false, k); [-.75, -.2, .35, .85].forEach(d => p.c('k').cv([[x + d * w, y + h * (.99 - .16 * d * d)], [x + d * w + 1, y + h + 5 * k], [x + d * w + 5, y + h + 7 * k]], false, .65)); };
    [[36, 23.5], [1, 27.5], [-38, 26], [-75, 17]].forEach(([x, y]) => leg(x, y, 7.5, 13.5, .75));
    p.c('o').cv([[80, -3], [76, -17], [62, -29], [40, -37], [12, -43], [-20, -43], [-50, -35], [-72, -19], [-82, 3], [-76, 18], [-56, 23], [-24, 26], [12, 26], [44, 21], [66, 14], [78, 7]]).cv([[80, -3], [87, -2], [90, 3], [86, 8], [78, 7]]).cv([[90, -1], [92, 3], [89, 7]], false, .8);
    [[43, -36, 15], [11, -43, 21], [-22, -43, 20], [-53, -34, 15]].forEach(([x, y, e]) => p.cv([[x, y], [x + 7, y + 17], [x + 7, y + 35], [x + 1, y + 35 + e]], false, .7));
    [[55, 18.5], [18.5, 26], [-19, 27], [-59, 23.5]].forEach(([x, y]) => leg(x, y, 9.5, 21, 1));
    p.c('k').dot(68, -9, 2.2).cv([[66, 3], [71, 5], [76, 3]], false, .8); };

  L.catches['unit-13'] = [
    { id: 'lasers', level: 1, title: 'Red laser, violet laser',
      ask: 'At a concert, two lasers light up the stage. One photon of the red laser (633 nm) has an energy of 1.96 eV. How much energy does one photon of the violet laser (422 nm) have?',
      sketch: { w: 400, h: 206, still: .4, tower: p => { p.l(12, 16, 12, 196).l(26, 16, 26, 196).l(12, 16, 26, 16); for (let y = 16; y < 190; y += 20) p.l(12, y, 26, y + 20, .7).l(26, y, 12, y + 20, .7); p.l(4, 197, 396, 197, 1.3).l(374, 18, 374, 196, 1.4); },
        lasers: p => { [['r', 48], ['v', 106]].forEach(([c, y]) => { p.l(26, y, 34, y).c(c).r4(34, y - 14, 46, 28).r4(80, y - 7, 8, 14).l(42, y - 14, 42, y - 19).l(72, y - 14, 72, y - 19).l(42, y - 19, 72, y - 19).dot(50, y - 3, 1.9).dot(64, y - 3, 1.9).arc(57, y + 1, 6, .4, PI - .4, .9).c('k'); }); },
        beams: (p, t) => { [['r', 48, 36], ['v', 106, 24]].forEach(([c, y, l]) => { p.c(c).wave(90, 370, y, 8, l, -TAU * 40 * t / l).dot(373, y, 4.6); [-.9, -.3, .3, .9].forEach(a => p.l(373 - 10 * Math.cos(a), y - 10 * Math.sin(a), 373 - 16 * Math.cos(a), y - 16 * Math.sin(a), .8)); p.c('k'); }); },
        crowd: (p, t) => { [[112, 58], [160, 61], [207, 56], [254, 61], [303, 58]].forEach(([x, h], i) => { const s = 12 * Math.sin(t * 2.1 + i * .9); p.man(x, 196, h, { arms: [-116 + s, 116 + s], step: i % 2 ? .5 : -.6 }); }); [[136, 0], [232, 1.3], [330, 2.4]].forEach(([x, o]) => { const u = (t * .32 + o) % 1, y = 150 - 16 * u; p.c('g').dot(x, y, 2.6).l(x + 3, y, x + 3, y - 13, 1).cv([[x + 3, y - 13], [x + 8, y - 11], [x + 9, y - 7]], false, 1).c('k'); }); },
        names: p => { p.c('r').t('#l_1 = 633 nm', 230, 23, { a: 'center', s: 18 }).c('v').t('#l_2 = 422 nm', 230, 81, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'Two lasers light up a concert, a red one and a violet one. Whose photons have more energy?', draw: ['tower', 'lasers', 'beams', 'crowd'] },
        { say: 'What do we know? The wavelengths of both lasers. And one red photon has an energy of 1.96 electron volts.', given: ['#l_1 = 633 nm', 'E_1 = 1.96 eV', '#l_2 = 422 nm'], draw: 'names' },
        { say: 'A longer wave carries more energy. So the two energies compare like the two wavelengths.', w: '[E_2 | E_1] = [#l_2 | #l_1]' }
      ],
      after: [
        { say: '422 divided by 633 is 0.667. The violet wave is two thirds as long as the red one.', w: '[#l_2 | #l_1] = [422 nm | 633 nm] = 0.667', fine: 'No, that line is right. The violet laser has the shorter waves.' },
        { say: 'So a violet photon has two thirds of the energy. That is 1.31 electron volts.', box: 'E_2 = (0.667)(1.96 eV) = 1.31 eV' },
        { say: 'By this rule, the photons with the most energy would come from a radio station. I had no idea.', note: '"most energy per photon: radio waves"' }
      ],
      hint: 'Think of X-rays. Are their waves long or short?',
      caught: 'Somebody did the reading. This is the line.',
      fix: [
        ['[E_2 | E_1] = [#l_1 | #l_2]', 'Right. The shorter the wave, the more energy each photon has.'],
        ['E_2 = E_1', 'Then the color would not matter. But violet light can knock electrons out of some metals, and red light cannot.'],
        ['[E_2 | E_1] = [#l_2^2 | #l_1^2]', 'That is my mistake, squared. The longer wave would still have more energy.']
      ],
      right: [
        { say: 'This is the energy of a photon. The wavelength is at the bottom, so a longer wave means less energy.', w: 'E = [h c | #l]', c: 'b' },
        { say: 'I turn the fraction over. 633 divided by 422 is 1.5.', w: '[E_2 | E_1] = [633 nm | 422 nm] = 1.50' },
        { say: 'So a violet photon has 1.5 times the energy of a red one. That is 2.94 electron volts.', box: 'E_2 = (1.50)(1.96 eV) = 2.94 eV', face: 'open' },
        { say: 'X-rays have short waves, and their photons have a lot of energy. With radio waves, it is the other way around. So my rule had to be wrong.', note: '"short wave, more energy"' }
      ],
      check: ['Shorter wave, more energy', 'When you compare two kinds of light, think of X-rays and radio waves first. They tell you which way it goes.'],
      tell: { model: 'Violet light has shorter waves than red light, and a shorter wave means more energy for each photon. The professor had it the other way around. I would test my rule with X-rays, because they have short waves and photons with a lot of energy.',
        keys: ['A shorter wave means more energy for each photon, so violet has more than red', 'A way to notice it, for example testing the rule with X-rays or radio waves'] } },

    { id: 'escape', level: 2, title: 'The dust on the Moon',
      ask: 'On the Moon, ultraviolet light of 155 nm hits the dust and knocks electrons out. An electron needs 5.00 eV to get out. How much kinetic energy can it have outside, at most? (*hc* = 1,240 eV\u00b7nm)',
      sketch: { w: 400, h: 212, still: 1.75, moon: p => { p.cv([[6, 164], [50, 167], [120, 169], [180, 167], [232, 161]]).l(366, 160, 394, 163).el(34, 188, 19, 5, .8).el(128, 196, 27, 6, .8).el(208, 203, 11, 3, .7); p.sun(26, 26, 10); p.c('b').o(196, 34, 20).c('g').cv([[184, 24], [193, 19], [201, 25], [195, 33], [187, 32], [184, 24]], false, .9).cv([[197, 42], [207, 37], [211, 43], [204, 49], [197, 42]], false, .9).c('s').cv([[178, 38], [186, 41], [192, 38]], false, .7).c('k'); [[66, 20], [112, 14], [146, 42], [96, 48], [232, 14], [386, 24], [382, 190], [244, 196]].forEach(([x, y], i) => p.dot(x, y, i % 3 ? .9 : 1.3)); },
        sweep: (p, t) => { const x = 74, y = 168, h = 86, r = d => d * PI / 180, hand = d => [x + .3 * h * Math.sin(r(1.12 * d)), y - .7 * h + .3 * h * Math.cos(r(1.12 * d))], s = Math.sin(t * 2.4), a = 100, b = 56 + 11 * s, U = hand(a), D = hand(b), k = (y - 8 - U[1]) / (D[1] - U[1]), fx = U[0] + (D[0] - U[0]) * k, tx = U[0] - (D[0] - U[0]) * .5, ty = U[1] - (D[1] - U[1]) * .5;
          p.man(x, y, h, { arms: [b, a], step: .9 }).o(x, y - h + 11, 17, 1.2).r4(x - 19, y - 63, 13, 27).l(tx, ty, fx, y - 8, 1.6); p.c('o'); [-9, -5, -1, 3, 7].forEach(d => p.l(fx + d * .35, y - 9, fx + d + 2 * s, y + 1, 1)); p.c('s'); for (let i = 0; i < 5; i++) { const u = ((t * 2.4 / TAU) % 1) * 1.5 - .1 * i; if (u > 0 && u < 1) p.dot(fx + 8 + (16 + 7 * i) * u, y - 2 - (52 - 7 * i) * u * (1 - u), 1.1); } p.c('k'); },
        grain: p => { p.o(168, 178, 6, .9).c('s').dash(170, 172, 252, 48, 9).dash(172, 183, 268, 178, 9).c('k').o(304, 112, 74, 1.4); p.c('s').cv([[262, 122], [268, 98], [292, 88], [322, 92], [342, 110], [340, 134], [318, 150], [286, 148], [262, 122]], false, 1.5).cv([[238, 146], [252, 150], [266, 164], [262, 172]], false, 1).cv([[346, 160], [350, 148], [366, 144]], false, 1).cv([[298, 184], [306, 166], [328, 164], [338, 176]], false, 1).l(280, 116, 290, 108, .7).l(320, 128, 330, 122, .7).l(296, 138, 306, 134, .7).c('b'); [[276, 124], [300, 118], [322, 106], [312, 138], [334, 130], [288, 140]].forEach(([x, y]) => p.dot(x, y, 2.7)); p.c('k'); },
        knock: (p, t) => { const k = t % 3.8; if (k < 1.3) { const u = k / 1.3; photon(p, 246 + 42 * u, 48 + 43 * u, Math.atan2(43, 42), 'v', 8, 3, 5); } p.c('b'); if (k < 1.3) p.dot(292, 95, 2.7); else { const u = Math.min(1, (k - 1.3) / 1.1), x = 292 + 50 * u, y = 95 - 42 * u; if (u < 1) p.dot(x, y, 2.9).c('s').l(x - 5, y + 4, x - 5 - 14 * Math.min(1, u * 3), y + 4 + 12 * Math.min(1, u * 3), .7); } p.c('k'); },
        name: p => { p.c('v').t('155 nm', 318, 22, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'There is no air on the Moon. So the ultraviolet light of the Sun hits the dust, and it knocks electrons out.', draw: ['moon', 'sweep', 'grain', 'knock'] },
        { say: 'What do we know? The wavelength of the light. And the binding energy: to get out of the dust, an electron needs 5 electron volts.', given: ['#l = 155 nm', 'BE = 5.00 eV', 'h c = 1,240 eV#.nm'], draw: 'name' },
        { say: 'One photon gives all of its energy to one electron. That is h times c, divided by the wavelength.', w: 'E = [h c | #l]', c: 'b', fine: 'No, that line is right. A shorter wave means more energy.' },
        { say: '1,240 divided by 155 is 8. So one photon brings 8 electron volts.', w: 'E = [1,240 eV#.nm | 155 nm] = 8.00 eV', fine: 'No, that line is right. The nanometers cancel, and electron volts are left.' },
        { say: 'The electron has its binding energy already. Now the energy of the photon comes on top. So I add the two.', w: 'KE = E + BE' }
      ],
      after: [
        { say: '8 plus 5 is 13. So the electron flies away with up to 13 electron volts.', box: 'KE = 8.00 eV + 5.00 eV = 13.0 eV' },
        { say: 'The photon brought 8, and the electron leaves with 13. A good deal for the electron.', note: '"8 eV in, 13 eV out"' }
      ],
      hint: 'Getting out is not free. Who pays for it?',
      caught: 'That is the line. I should have checked it.',
      fix: [
        ['KE = E - BE', 'Right. The way out costs energy. The electron can only keep the rest.'],
        ['KE = E', 'Then the way out would be free. But the dust holds its electrons back.'],
        ['KE = BE - E', 'That is less than zero. A kinetic energy can never be negative.']
      ],
      right: [
        { say: '8 minus 5 is 3. So an electron can have at most 3 electron volts outside.', box: 'KE = 8.00 eV - 5.00 eV = 3.00 eV', face: 'open' },
        { say: 'With my mistake, more energy came out than went in. Whenever you see that, something is wrong.', note: '"never more out than in"' }
      ],
      check: ['Who pays for it?', 'Energy never comes from nothing. When something has more energy than before, ask where it came from.'],
      tell: { model: 'The professor added the binding energy. But getting out of the dust costs the electron this energy, so it has to be subtracted. I would compare what goes in with what comes out, because 8.00 eV cannot turn into 13.0 eV.',
        keys: ['Getting out costs the electron energy, so the binding energy has to be subtracted', 'A way to notice it, for example seeing that more energy comes out than went in'] } },

    { id: 'faster', level: 2, title: 'A faster electron',
      ask: 'The electrons in a microscope have a wavelength of 0.100 nm. Then you make them twice as fast. They are still much slower than light. What is their wavelength now?',
      sketch: { w: 400, h: 214, still: .6, table: p => { p.l(6, 202, 394, 202, 1.4); },
        scope: p => { p.r4(16, 188, 96, 14).r4(30, 148, 68, 40).r4(46, 40, 36, 108).r4(52, 18, 24, 22).cv([[56, 18], [58, 11], [70, 11], [72, 18]]); [64, 104].forEach(y => [[32, y], [82, y]].forEach(([x, y]) => p.r4(x, y, 14, 18).l(x, y, x + 14, y + 18, .7).l(x + 14, y, x, y + 18, .7))); p.l(48, 180, 80, 180, 1.4).l(64, 180, 64, 188).c('o').el(64, 176.6, 5, 2.2, .8).c('k').cv([[98, 170], [118, 176], [132, 194], [170, 199], [234, 199]], false, .9); },
        beam: (p, t) => { p.c('b'); for (let i = 0; i < 9; i++) { const u = (t * .3 + i / 9) % 1; p.dot(64, 26 + 145 * u, 1.9); } p.c('k'); },
        screen: p => { p.r4(152, 16, 238, 150, 1.4).r4(160, 24, 222, 134, .8).l(258, 166, 254, 198).l(284, 166, 288, 198).l(234, 200, 308, 200, 1.6); },
        bear: p => { p.at(268, 84, waterBear); },
        scan: (p, t) => { const u = loop(t, 5, .5); if (u < 1) p.c('g').l(162, 27 + 128 * u, 380, 27 + 128 * u, .8).c('k'); },
        name: p => { p.c('b').t('#l_1', 118, 93, { a: 'center', s: 20 }).a(108, 93, 70, 93, { h: 7, w: .8 }).c('k'); } },
      steps: [
        { say: 'This microscope works with electrons. Right now, it looks at a water bear, an animal smaller than a grain of rice.', draw: ['table', 'scope', 'screen', 'bear', 'beam', 'scan'] },
        { say: 'Electrons are waves, too. These waves are 0.1 nanometers long. Now I make the electrons twice as fast.', given: ['#l_1 = 0.100 nm', 'v_2 = 2 v_1'], draw: 'name' },
        { say: 'The momentum is mass times speed. So twice the speed means twice the momentum.', w: 'p_2 = m (2 v_1) = 2 p_1', fine: 'No, that line is right. The mass stays the same, and the speed doubles.' },
        { say: 'Everything about this electron doubles now. So its wavelength doubles, too.', w: '#l_2 = 2 #l_1' }
      ],
      after: [
        { say: '2 times 0.1 is 0.2 nanometers.', box: '#l_2 = 2 (0.100 nm) = 0.200 nm' },
        { say: 'Short waves show small things. So I need very slow electrons. I could even switch the microscope off.', note: '"slower electrons, sharper pictures"' }
      ],
      hint: 'Think of the formula for the wavelength of an electron. Where in it is the momentum?',
      caught: 'I can see that you studied. That line is wrong.',
      fix: [
        ['#l_2 = [#l_1 | 2]', 'Right. When the momentum doubles, the wavelength is cut in half.'],
        ['#l_2 = #l_1', 'Then the speed would not matter. But it is a part of the momentum.'],
        ['#l_2 = [#l_1 | 4]', 'You have the right direction. But there is no square in this formula.']
      ],
      right: [
        { say: 'The wavelength is h, divided by the momentum. A bigger number at the bottom means a shorter wave.', w: '#l = [h | p]', c: 'b' },
        { say: 'Half of 0.1 is 0.05 nanometers.', box: '#l_2 = [0.100 nm | 2] = 0.0500 nm', face: 'open' },
        { say: 'So fast electrons show smaller things than slow ones. When one thing doubles, the others do not always double.', note: '"fast electrons, short waves"' }
      ],
      check: ['What is at the bottom?', 'When only the bottom of a fraction doubles, the result is half as big. So look at the formula before you say that everything doubles.'],
      tell: { model: 'Not everything doubles with the speed. The wavelength is *h* divided by the momentum, so twice the momentum means half the wavelength. In my homework, I would write down the formula first and check what is at the bottom.',
        keys: ['The wavelength is *h* over the momentum, so twice the momentum means half the wavelength', 'A way to notice it, for example checking what is at the bottom of the formula'] } },

    { id: 'nebula', level: 3, title: 'The Heart Nebula',
      ask: 'In photos, the Heart Nebula glows pink. It is a huge cloud of hydrogen. Most of its light is red, but a part of it is violet-blue. For this part, the electrons fall from level 5 to level 2. What is the wavelength of this light? (*hc* = 1,240 eV\u00b7nm)',
      sketch: { w: 400, h: 214, still: 1.5, photo: p => { p.at(114, 108, z => { z.r4(-104, -94, 208, 190, 1.3).r4(-96, -86, 192, 166, .8).c('b').dot(-94, -97, 3).dot(94, -97, 3).c('k'); }, -.035); },
        heart: p => { const H = (k, a, c, w) => { const q = []; for (let i = 0; i <= 90; i++) { const u = i / 90 * TAU, m = k * (1 + a * (.6 * Math.sin(11 * u + k) + .4 * Math.sin(17 * u + 2 * k))); q.push([112 + m * 16 * Math.sin(u) ** 3, 98 - m * (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u))]); } p.c(c).add(q, w); }; H(4.5, .045, 'r', 1.3); H(4, .06, 'rgba(207,37,49,.5)', .9); H(3.3, .08, 'rgba(207,37,49,.35)', .8); H(2.5, .1, 'rgba(75,63,216,.55)', .9); p.c('k'); },
        stars: (p, t) => { [[112, 92, 5], [98, 104, 3.4], [124, 108, 3.8], [110, 122, 3], [34, 60, 3], [190, 52, 3.4], [40, 156, 3.6], [184, 160, 3], [112, 40, 2.8], [70, 170, 2.6], [150, 172, 3]].forEach(([x, y, r], i) => star(p, x, y, r * (.8 + .35 * Math.sin(t * 2 + i * 1.7)))); },
        ladder: p => { [[62, 5], [74.4, 4], [101.3, 3], [178, 2]].forEach(([y, n]) => { const on = n === 5 || n === 2; p.l(266, y, 346, y, on ? 1.5 : .7); if (on) p.t('n = ' + n, 260, y, { a: 'right', s: 17 }); }); p.c('s').t('"level 1: far below"', 306, 200, { a: 'center', s: 15 }).c('k'); },
        drop: (p, t) => { const k = t % 3.6, u = lim((k - .7) / .5, 0, 1); p.c('s').dash(300, 64, 300, 174, 9).c('b').dot(300, 57 + 116 * u * u, 4).c('k'); if (k > 1.2) { const v = (k - 1.2) / 1.4; if (v < 1) photon(p, 344 + 46 * v, 120, 0, BV, 9, 3, 6); } } },
      steps: [
        { say: 'This is a photo of the Heart Nebula, a huge cloud of hydrogen. Most of its light is red, but a part of it is violet-blue.', draw: ['photo', 'heart', 'stars'] },
        { say: 'For the violet-blue light, the electrons fall from level 5 to level 2. How long are its waves?', given: ['n = 5 -> n = 2', 'h c = 1,240 eV#.nm'], draw: ['ladder', 'drop'] },
        { say: 'Bohr gave us the energy of every level in hydrogen. n is the number of the level.', w: 'E_n = -[13.6 eV | n^2]', c: 'b', fine: 'No, that line is right. This is Bohr\u2019s formula for hydrogen.' },
        { say: 'When an electron falls, the photon gets the difference. So I need these two levels.', w: 'E = E_5 - E_2', c: 'b', fine: 'No, that line is right. The photon takes the energy that the electron loses.' },
        { say: 'First level 5. 5 squared is 25. So it lies at minus 0.544 electron volts.', w: 'E_5 = -[13.6 eV | 5^2] = -0.544 eV', fine: 'No, that line is right. 13.6 divided by 25 is 0.544.' },
        { say: 'And level 2. 13.6 divided by 2 is 6.8. So it lies at minus 6.8 electron volts.', w: 'E_2 = -[13.6 eV | 2] = -6.80 eV' }
      ],
      after: [
        { say: 'Now the difference. Minus a minus is plus. So the photon has 6.26 electron volts.', w: 'E = -0.544 eV - (-6.80 eV) = 6.26 eV' },
        { say: '1,240 divided by 6.26 is 198 nanometers.', box: '#l = [h c | E] = [1,240 eV#.nm | 6.26 eV] = 198 nm' },
        { say: 'That is ultraviolet, and nobody can see it. So the violet-blue in this photo must be a stain on the lens.', note: '"198 nm: nobody can see that"' }
      ],
      hint: 'Compare the two levels. Did I treat them in the same way?',
      caught: 'All right, you win. This is the line.',
      fix: [
        ['E_2 = -[13.6 eV | 2^2]', 'Right. The number of the level has to be squared, every time.'],
        ['E_2 = -(13.6 eV)(2^2)', 'Then level 2 would lie far below level 1. But level 1 is the lowest one.'],
        ['E_2 = -13.6 eV', 'That is level 1. This electron stops one level higher.']
      ],
      right: [
        { say: '2 squared is 4, and 13.6 divided by 4 is 3.4.', w: 'E_2 = -[13.6 eV | 2^2] = -3.40 eV' },
        { say: 'So the photon has only 2.86 electron volts.', w: 'E = -0.544 eV - (-3.40 eV) = 2.86 eV' },
        { say: '1,240 divided by 2.86 is 434 nanometers. And that is violet-blue.', box: '#l = [1,240 eV#.nm | 2.86 eV] = 434 nm', face: 'open' },
        { say: 'Your eyes see light from about 380 to 750 nanometers. My 198 was far outside. The color alone was enough to catch me.', note: '"380 nm to 750 nm: light that you can see"' }
      ],
      check: ['Does it fit what you can see?', 'Light that you can see lies between about 380 and 750 nanometers. When you know the color, test your answer with it.'],
      tell: { model: 'For level 2, the professor divided by 2. But in Bohr\u2019s formula, the number of the level is squared, so 13.6 eV is divided by 4. I would compare the wavelength with the color, because 198 nm is ultraviolet, not violet-blue.',
        keys: ['The number of the level is squared, so 13.6 eV is divided by 4', 'A way to notice it, for example checking whether the wavelength fits the color'] } }
  ];
})();
