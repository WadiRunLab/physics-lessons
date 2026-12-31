/* Chapter 13, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), soft = u => u * u * (3 - 2 * u);

  /* a cactus in its pot, the bottom of the pot at 0,0 */
  const cactus = p => { p.c('o').pl([[-20, -34], [20, -34], [15, 0], [-15, 0]], true).r4(-24, -42, 48, 8).c('g').cv([[-15, -42], [-18, -70], [-16, -100], [-9, -115], [0, -119], [9, -115], [16, -100], [18, -70], [15, -42]], false, 1.4).cv([[-17, -66], [-31, -68], [-38, -80], [-37, -95], [-31, -99], [-26, -93], [-26, -83], [-17, -80]], false, 1.3).cv([[17, -56], [31, -58], [38, -70], [37, -88], [31, -92], [26, -86], [26, -74], [17, -71]], false, 1.3); [[-10, -56], [9, -52], [-1, -60], [-11, -100], [11, -104], [0, -109], [-32, -84], [32, -78], [-8, -70], [10, -66]].forEach(([x, y]) => p.l(x, y, x - 3, y - 4, .7).l(x, y, x + 3, y - 4, .7)); p.c('k').dot(-6, -88, 2.1).dot(6, -88, 2.1).arc(0, -84, 6, .5, PI - .5, 1).c('r'); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; p.el(6.5 * Math.cos(a), -126 + 6.5 * Math.sin(a), 3.8, 3.8, .9); } p.c('o').dot(0, -126, 2.6).c('k'); };

  /* a camel that looks to the left, the ground at 0,0 under its belly, the mouth at -80,-120 */
  const camel = p => p.c('o').cv([[38, -66], [32, -80], [20, -88], [12, -104], [2, -112], [-8, -104], [-14, -90], [-26, -82], [-38, -80], [-45, -90], [-44, -110], [-41, -124], [-46, -137], [-57, -142], [-68, -138], [-80, -128], [-83, -122], [-77, -117], [-64, -118], [-58, -112], [-60, -94], [-58, -76], [-46, -60], [-28, -50], [0, -47], [26, -50], [38, -66]]).cv([[-48, -138], [-47, -148], [-42, -146], [-43, -136]]).l(-26, -50, -28, -2).l(-18, -49, -17, -2).l(18, -49, 16, -2).l(27, -51, 29, -2).l(-28, -1, -35, -1, 1.4).l(-17, -1, -24, -1, 1.4).l(16, -1, 9, -1, 1.4).l(29, -1, 22, -1, 1.4).cv([[38, -66], [46, -56], [47, -42]]).cv([[47, -42], [43, -34], [48, -30], [52, -36], [47, -42]], false, .9).c('k').dot(-63, -131, 2.1).dot(-79, -126, 1.3).cv([[-78, -119], [-71, -120], [-66, -124]], false, .8);

  /* a tree frog that sits on its branch, 0,0 is the place where it sits; q: how far its throat is blown up, 0 to 1 */
  const frog = (p, q) => { p.c('g').cv([[-25, -10], [-24, -24], [-14, -34], [0, -36], [14, -34], [24, -24], [25, -10], [16, -2], [0, 0], [-16, -2], [-25, -10]], false, 1.3).o(-13, -38, 8.4, 1.2).o(13, -38, 8.4, 1.2).cv([[-24, -14], [-38, -12], [-36, -2], [-24, 1]], false, 1.2).cv([[24, -14], [38, -12], [36, -2], [24, 1]], false, 1.2).cv([[-10, -8], [-13, -1], [-16, 4]], false, 1.2).cv([[10, -8], [13, -1], [16, 4]], false, 1.2).c('o'); [[-19, 5], [-15, 6], [-11, 4], [19, 5], [15, 6], [11, 4], [-27, 3], [-23, 4], [27, 3], [23, 4]].forEach(([x, y]) => p.dot(x, y, 1.9)); p.c('r').cv([[-17, -23], [-8, -19], [0, -18], [8, -19], [17, -23]], false, 1.2).c('g').cv([[-9 - 3 * q, -15], [-7 - 5 * q, -9 + 2 * q], [0, -7 + 6 * q], [7 + 5 * q, -9 + 2 * q], [9 + 3 * q, -15]], false, .9).c('k').el(-13, -38, 2, 4.6, 1.5).el(13, -38, 2, 4.6, 1.5).dot(-3, -26, .9).dot(3, -26, .9); };

  /* a jackrabbit that sits at 0,0 and looks to the right; a, b: how far its ears are turned */
  const rabbit = (p, a, b) => { p.c('o').cv([[8, -52], [-12, -50], [-32, -38], [-42, -20], [-36, -4], [-24, 0], [8, 0]], false, 1.3).cv([[18, -52], [21, -38], [19, -22], [18, -5]], false, 1.2).cv([[-20, -4], [-26, -18], [-16, -30], [-2, -28], [4, -14]], false, .9).cv([[8, -34], [9, -18], [9, -5]], false, .9).el(15, -3, 9, 3.6).el(-12, -3, 20, 4).el(17, -65, 19, 15, 1.3).o(-44, -14, 7.5); p.at(8, -78, z => z.cv([[-6, 2], [-15, -18], [-17, -44], [-9, -68], [1, -56], [7, -30], [6, 0]], false, 1.3).cv([[-3, -8], [-9, -28], [-8, -52], [-1, -40], [2, -14]], false, .7), a).at(20, -78, z => z.cv([[-6, 1], [-4, -28], [3, -54], [13, -68], [18, -52], [15, -26], [7, 2]], false, 1.3).cv([[0, -10], [3, -34], [11, -54], [12, -32], [6, -10]], false, .7), b); p.c('k').dot(22, -68, 2.6).dot(35, -63, 2.1).cv([[34, -61], [31, -57], [26, -58]], false, .8).l(30, -62, 46, -66, .5).l(30, -61, 46, -60, .5); };
  /* a wavy arrow: from x, y in the direction q, l long */
  const beam = (p, x, y, q, l, t, w) => p.at(x, y, z => z.wave(0, l - 7, 0, 3.2, 11, -t * 5, w).pl([[l - 8, -5], [l, 0], [l - 8, 5]], false, w), q);

  L.catches['chapter-13'] = [
    { id: 'cactus', level: 1, title: 'A cactus in the office',
      ask: 'A cactus stands in an office. In the air there, each cubic meter holds 6.90 g of water vapor. At this temperature, 23.0 g would fit into it. How big is the relative humidity?',
      sketch: { w: 400, h: 214, still: 1, office: p => { p.l(16, 178, 384, 178, 1.5).l(16, 184, 384, 184, .7).l(34, 184, 32, 212).l(366, 184, 368, 212).r4(34, 26, 82, 74, 1.1).l(75, 26, 75, 100, .8).l(34, 62, 116, 62, .8).l(28, 104, 122, 104, 1.2).sun(96, 45, 7).c('b').r4(50, 164, 74, 13).c('r').r4(56, 151, 66, 13).c('v').r4(46, 133, 74, 18).c('k').t('"physics"', 83, 142, { s: 16, a: 'center' }).c('k').r4(280, 116, 80, 50, 1.1).pl([[270, 170], [370, 170], [378, 177], [262, 177]], true); p.c('b').cv([[292, 154], [306, 128], [320, 154], [334, 128], [348, 154]], false, .9).c('k'); },
        plant: (p, t) => { p.at(196, 177, cactus); p.c('b'); [[148, 60, 0], [236, 40, 1], [262, 86, 2], [142, 118, 3], [250, 134, 4], [176, 26, 5], [276, 36, 6]].forEach(([x, y, k]) => p.dot(x + 7 * Math.sin(t * .5 + k * 1.7), y + 6 * Math.sin(t * .37 + k * 2.3), 1.9)); p.c('k'); },
        places: p => { p.c('k').r4(300, 12, 84, 84, .9); for (let i = 0; i < 23; i++) { const x = 312 + 15 * (i % 5), y = 24 + 15 * Math.floor(i / 5); p.c('s').o(x, y, 5, .7); if (i < 7) p.c('b').dot(x, y, 3.2); } p.c('k'); } },
      steps: [
        { say: 'This is the cactus in my office. It likes dry air. So how humid is it in here?', draw: ['office', 'plant'] },
        { say: 'What do we know? Each cubic meter of air holds 6.9 grams of water vapor. At this temperature, 23 grams would fit.', given: ['"in the air:" 6.90 g/m^3', '"would fit:" 23.0 g/m^3'] },
        { say: 'Relative humidity compares these two. It is what can fit, divided by what is there.', w: 'RH = [23.0 g/m^3 | 6.90 g/m^3]' }
      ],
      after: [
        { say: '23 divided by 6.9 is 3.33. That is a humidity of 333 percent.', box: 'RH = 3.33 = 333%' },
        { say: 'So the air is more than full, and 16.1 grams more would still fit. What an office.', w: '23.0 g/m^3 - 6.90 g/m^3 = 16.1 g/m^3', fine: 'No, that line is right. That is how much more water vapor would fit.' }
      ],
      hint: 'Is the air in my office full? And what does 100 percent mean?',
      caught: 'You deserve a point for that. This is the line.',
      fix: [
        ['RH = [6.90 g/m^3 | 23.0 g/m^3]', 'Right. It is the part that is there, divided by the most that fits.'],
        ['RH = [23.0 g/m^3 - 6.90 g/m^3 | 23.0 g/m^3]', 'That tells me how empty the air is. I want to know how full it is.'],
        ['RH = 23.0 g/m^3 - 6.90 g/m^3', 'That is how many grams more would fit. For a percentage, I have to divide.']
      ],
      right: [
        { say: '6.9 divided by 23 is 0.3. So the humidity is 30 percent.', box: 'RH = [6.90 g/m^3 | 23.0 g/m^3] = 0.300 = 30.0%', face: 'open' },
        { say: 'The air is not even half full. That is quite dry, and my cactus is happy.', note: '"23 places, about 7 are taken"', draw: 'places' }
      ],
      check: ['More than 100 percent?', 'A part cannot be bigger than the whole. When a humidity comes out above 100 percent, look at your fraction again.'],
      tell: { model: 'The fraction was upside down. Relative humidity is the vapor that is in the air, divided by the most that would fit. When my answer is above 100 percent, I would stop and ask which number is the part and which is the whole.',
        keys: ['Relative humidity is what is in the air, divided by the most that fits', 'A way to notice it, for example stopping when the answer is above 100 percent'] } },

    { id: 'pot', level: 2, title: 'A fridge made of clay',
      ask: 'In a hot country, a wet clay pot keeps drinks cool. 0.0600 kg of water evaporates from its wall. All the heat for that comes out of the 2.00 kg of lemonade in the pot. By how many degrees does the lemonade cool down? It takes *L* = 2,430 kJ to evaporate one kilogram of water. The specific heat of lemonade is *c* = 4,186 J/(kg\u00b7\u00b0C).',
      sketch: { w: 400, h: 212, still: 1.2, desert: p => { p.cv([[8, 196], [80, 193], [170, 196], [270, 194], [392, 196]], false, 1.3).c('o').cv([[8, 168], [40, 156], [90, 150], [128, 160]], false, .8).c('k').cv([[56, 194], [60, 150], [68, 106], [82, 66]], false, 1.3).cv([[66, 194], [70, 152], [77, 108], [88, 70]], false, 1.3); [[60, 178], [62, 160], [65, 142], [69, 124], [74, 106], [79, 88]].forEach(([x, y]) => p.l(x, y, x + 9, y - 2, .7)); p.c('g'); [[-1, 38, -6], [-1, 48, 26], [1, 40, -8], [1, 50, 24], [1, 22, -26], [-1, 20, -26]].forEach(([k, a, b]) => p.cv([[85, 66], [85 + k * a * .5, 66 + b * .5 - 14], [85 + k * a, 66 + b]], false, 1.3).cv([[85 + k * a, 66 + b], [85 + k * a * .55, 66 + b * .5 - 6], [85, 68]], false, .8)); p.c('k').sun(362, 30, 12); },
        guest: q => { q.at(326, 194, camel); q.c('r').l(246, 76, 208, 112, 1.6).c('k'); },
        pot: (p, t) => { p.c('o').el(196, 100, 27, 6, 1.2).cv([[169, 100], [172, 112], [158, 126], [148, 148], [154, 174], [172, 194], [196, 195], [220, 194], [238, 174], [244, 148], [234, 126], [220, 112], [223, 100]], false, 1.4).cv([[160, 126], [178, 131], [214, 131], [232, 126]], false, .7); p.c('b'); [[153, 150, 0], [158, 168, 1], [240, 150, 2], [235, 168, 3], [170, 183, 1.5], [223, 183, 2.5]].forEach(([x, y]) => p.drop(x, y, 2)); p.c('s'); [[140, 150, 0], [134, 170, 1.4], [252, 156, .8], [258, 174, 2]].forEach(([x, y, k]) => { const u = (t * .32 + k) % 1.6, y0 = y - 30 * u; if (u < 1.35) p.cv([[x, y0], [x + 4, y0 - 6], [x - 1, y0 - 12], [x + 3, y0 - 19]], false, .9); }); p.c('k'); },
        names: p => p.t('m_{drink}', 196, 155, { a: 'center', s: 21 }).c('b').t('m_{water}', 110, 134, { a: 'center', s: 19 }).c('k') },
      steps: [
        { say: 'In a hot country, a wet clay pot works like a fridge. Water evaporates from its wall, and the lemonade in it gets colder. By how much?', draw: ['desert', 'pot', 'guest'] },
        { say: 'What do we know? 0.06 kilograms of water evaporate, and all the heat for that comes out of 2 kilograms of lemonade.', given: ['m_{water} = 0.0600 kg', 'm_{drink} = 2.00 kg', 'L = 2,430 kJ/kg', 'c = 4,186 J/(kg#.#oC)'], draw: 'names' },
        { say: 'It takes heat to evaporate water. That is the mass of the water, times L.', w: 'Q = m_{water} L', c: 'b', fine: 'No, that line is right. L is the heat for each kilogram that evaporates.' },
        { say: '0.06 times 2,430 is about 146. So the heat is 146 kilojoules.', w: 'Q = (0.0600 kg)(2,430 kJ/kg) = 146 kJ', fine: 'No, that line is right. The kilograms cancel, and kilojoules are left.' },
        { say: 'How much colder does it get? I divide this heat by the mass and by the specific heat.', w: '#DT = [Q | m_{water} c]' }
      ],
      after: [
        { say: '146,000 joules, divided by 0.06 and by 4,186. That is 581 degrees.', box: '#DT = [146,000 J | (0.0600 kg)(4,186 J/(kg#.#oC))] = 581 #oC' },
        { say: '581 degrees colder. So this is the coldest lemonade in the universe.', note: '"what a fridge"' }
      ],
      hint: 'Look at the drawing. What gets colder here?',
      caught: 'I almost got away with it. Almost.',
      fix: [
        ['#DT = [Q | m_{drink} c]', 'Right. The water is gone. It is the lemonade that gets colder.'],
        ['#DT = [Q m_{drink} | c]', 'With the same heat, more lemonade would then get even colder. It is the other way around.'],
        ['#DT = [m_{drink} c | Q]', 'That is upside down. When more heat leaves, the change has to be bigger, not smaller.']
      ],
      right: [
        { say: 'Now the 2 kilograms are in the line. So the lemonade gets 17.4 degrees colder.', box: '#DT = [146,000 J | (2.00 kg)(4,186 J/(kg#.#oC))] = 17.4 #oC', face: 'open' },
        { say: 'So a little water cools a lot of lemonade. People have used such pots for thousands of years, and they need no electricity.', note: '"one mass evaporates, the other one cools"' }
      ],
      check: ['Which mass goes with it?', 'When there are two masses in a problem, give each one a name. Here one evaporates, and the other one gets colder.'],
      tell: { model: 'The wrong mass was in the formula. The lemonade gives off the heat and gets colder, so its mass has to be there, not the mass of the water. Next to each mass, I would write what it belongs to and what happens to it.',
        keys: ['The lemonade gets colder, so its mass counts, not the mass of the water', 'A way to notice it, for example asking what happens to each mass'] } },

    { id: 'frog', level: 2, title: 'The frog in the glass box',
      ask: 'A tree frog lives in a closed glass box. At night, the air in the box is at 15.0 \u00b0C and has a relative humidity of 75.0%. In the morning, a lamp warms this air to 25.0 \u00b0C. No water gets in or out, and none evaporates in the box. How big is the relative humidity now? (At 15.0 \u00b0C, up to 12.8 g/m^{3} of water vapor fit into the air. At 25.0 \u00b0C, it is 23.0 g/m^{3}.)',
      sketch: { w: 400, h: 214, still: 5, box: p => { p.r4(66, 58, 236, 142, 1.5).l(60, 58, 308, 58, 1.8).l(78, 74, 78, 116, .6).l(84, 72, 84, 98, .6); p.c('s'); for (let i = 0; i < 14; i++) p.el(78 + i * 16.4, 192 - (i % 3) * 1.5, 7, 4.5, .8); p.c('o').cv([[70, 184], [112, 168], [160, 152], [214, 146], [262, 132], [298, 108]], false, 1.6).cv([[84, 187], [118, 174], [162, 159], [216, 153], [264, 139], [299, 118]], false, 1).c('g').cv([[262, 132], [252, 112], [260, 94], [272, 108], [262, 132]]).l(262, 130, 261, 102, .6).cv([[112, 168], [96, 152], [98, 132], [112, 144], [112, 168]]).l(111, 164, 102, 140, .6).cv([[136, 160], [126, 146], [130, 130], [141, 142], [136, 160]]).c('k'); },
        lamp: (p, t) => { const s = t % 10, on = s > 2 ? 1 : 0, k = s < 2 ? 0 : s < 7.5 ? soft((s - 2) / 5.5) : 1, X = 184; p.c('k').l(X, 6, X, 16).pl([[X - 11, 16], [X + 11, 16], [X + 26, 38], [X - 26, 38]], true, 1.2).arc(X, 38, 9, 0, PI, 1).thermo(344, 200, 118, .36 + .338 * k).l(354, 151, 361, 151, .8).l(354, 122, 361, 122, .8).t('15', 366, 151, { s: 17 }).t('25', 366, 122, { s: 17 }); if (on) { p.c('o'); [-34, -17, 0, 17, 34].forEach(d => p.dash(X + d * .75, 64, X + d * 1.35, 94 + 3 * Math.sin(t * 3 + d))); } p.c('k'); },
        pet: (p, t) => { const u = (t % 2.4) / 2.4, q = u < .5 ? Math.sin(u * TAU) : 0; p.at(186, 146, z => frog(z, q)); p.c('k'); const a = t * .9, x = 34 + 14 * Math.sin(a), y = 104 + 22 * Math.sin(a * 1.7); p.el(x, y, 5.5, 3.4, 1.2).dot(x + 5, y - .5, 2.2).c('s').el(x - 3, y - 7, 3, 5.4, .8).el(x + 3, y - 7, 3, 5.4, .8).c('k'); } },
      steps: [
        { say: 'A tree frog lives in this glass box. At night, it is cool in there. Then a lamp warms the air. How humid is it now?', draw: ['box', 'lamp', 'pet'] },
        { say: 'What do we know? At night, the humidity is 75 percent. No water gets in or out, and none evaporates. And I know how much would fit at both temperatures.', given: ['"night:" RH_1 = 75.0%', '"fits at" 15.0 #oC: 12.8 g/m^3', '"fits at" 25.0 #oC: 23.0 g/m^3'] },
        { say: 'First I want to know how much water is in the air at night. 75 percent of 12.8 is 9.6 grams in each cubic meter.', w: '0.750 (12.8 g/m^3) = 9.60 g/m^3', fine: 'No, that line is right. At night, the air is 75 percent full.' },
        { say: 'No water gets in, and no water gets out. So the humidity is the same as before.', w: 'RH_2 = RH_1' }
      ],
      after: [
        { say: 'So with the lamp, it is still 75 percent.', box: 'RH_2 = 75.0%' },
        { say: 'The frog says that the air feels dry. But the frog has never studied physics.' }
      ],
      hint: 'Why does a hair dryer blow warm air, and not cold air?',
      caught: 'That is the one. The point goes to you.',
      fix: [
        ['RH_2 = [9.60 g/m^3 | 23.0 g/m^3]', 'Right. The water is the same, but now much more would fit.'],
        ['RH_2 = [12.8 g/m^3 | 23.0 g/m^3]', 'That would be right if the air had been full at night. But it was only 75 percent full.'],
        ['RH_2 = [25.0 | 15.0] (75.0%)', 'That is 125 percent, more than full. Warm air has more room, so the percentage gets smaller.']
      ],
      right: [
        { say: '9.6 divided by 23 is 0.417. So the humidity is only 41.7 percent.', box: 'RH_2 = [9.60 g/m^3 | 23.0 g/m^3] = 0.417 = 41.7%', face: 'open' },
        { say: 'So the frog was right. Nobody took any water away, but in the warm air there is almost twice as much room.', note: '"the same water, but more room"' }
      ],
      check: ['Did the whole change, too?', 'A percentage is a part of a whole. In warmer air, more water would fit. So the same water is a smaller percentage.'],
      tell: { model: 'The amount of water stays the same, but the relative humidity does not. The warm air has room for almost twice as much, so it is less full than before. With a percentage, I would always ask what the 100 percent is, and whether it has changed.',
        keys: ['More vapor fits into warm air, so the relative humidity gets lower', 'A way to notice it, for example asking whether the 100 percent has changed'] } },

    { id: 'ears', level: 3, title: 'The ears of a jackrabbit',
      ask: 'It is evening in the desert, and a jackrabbit cools down with its big ears. They have a temperature of 38.0 \u00b0C and an emissivity of 0.950. Front and back together, their area is 0.0380 m^{2}. Everything around them is at 25.0 \u00b0C. How much power do the ears lose by radiation, all in all? (*\u03c3* = 5.67 \u00d7 10^{\u22128} W/(m^{2}\u00b7K^{4}))',
      sketch: { w: 400, h: 214, still: 1.3, desert: p => { p.cv([[8, 198], [90, 194], [200, 197], [300, 194], [392, 198]], false, 1.4).c('o').cv([[8, 172], [50, 158], [100, 166], [138, 178]], false, .8).cv([[262, 182], [310, 166], [360, 160], [392, 168]], false, .8).c('g').cv([[48, 194], [46, 160], [46, 128], [52, 118], [58, 128], [58, 160], [57, 194]], false, 1.2).cv([[46, 158], [34, 156], [30, 144], [32, 134], [37, 136], [37, 146], [46, 148]], false, 1.1).cv([[58, 148], [70, 146], [74, 134], [72, 124], [67, 126], [67, 135], [58, 138]], false, 1.1).c('o').cv([[356, 22], [342, 30], [340, 46], [350, 58], [366, 58], [354, 48], [350, 36], [356, 22]]).c('s'); [[100, 40], [112, 104], [300, 28], [320, 84], [374, 92], [28, 60], [64, 88]].forEach(([x, y], i) => i % 2 ? p.dot(x, y, 1.6) : p.l(x - 4, y, x + 4, y, .7).l(x, y - 4, x, y + 4, .7)); p.c('k'); },
        pet: (p, t) => { const f = k => { const s = (t + k) % 3.7; return s < .5 ? .09 * Math.sin(s * TAU * 2) : 0; }; p.at(194, 197, z => rabbit(z, f(0), f(1.9))); p.c('k'); },
        rays: (p, t) => { p.c('r'); beam(p, 170, 88, PI + .35, 40, t, 1.2); beam(p, 172, 62, PI + .75, 40, t + .4, 1.2); beam(p, 238, 82, -.3, 40, t + .2, 1.2); beam(p, 234, 58, -.8, 38, t + .6, 1.2); p.c('b'); beam(p, 126, 110, -.12, 34, t, .8); beam(p, 282, 104, PI + .1, 34, t + .3, .8); p.c('k'); } },
      steps: [
        { say: 'A jackrabbit cools down with its big ears. How much power do they lose by radiation, all in all?', draw: ['desert', 'pet'] },
        { say: 'What do we know? The area of the ears, front and back together, and their emissivity. The ears are at 38 degrees Celsius, and everything around them is at 25.', given: ['A = 0.0380 m^2', 'e = 0.950', '"ears:" 38.0 #oC', '"around them:" 25.0 #oC'], draw: 'rays' },
        { say: 'The ears send out radiation, and they get some back. This is the law for both together, with the fourth power of the temperatures.', w: 'P = #s e A (T_1^4 - T_2^4)', c: 'b', fine: 'No, that line is right. Everything around the ears radiates back, so I subtract.' },
        { say: 'First I multiply everything in front of the parentheses. Sigma times e times A is a tiny number.', w: '#s e A = 2.047 * 10^{-9} W/K^4', fine: 'No, that line is right. The emissivity has no unit, and the square meters cancel.' },
        { say: 'The temperatures have to be in kelvins. That is 311 for the ears, and 298 for everything around them.', w: 'T_1 = 311 K,   T_2 = 298 K', fine: 'No, that line is right. To get kelvins, I add 273.' },
        { say: 'The difference is 13 kelvins. And 13 to the fourth power is about 28,600.', w: 'T_1^4 - T_2^4 = (13.0 K)^4 = 28,600 K^4' }
      ],
      after: [
        { say: 'Now I multiply. That is less than 60 millionths of a watt.', box: 'P = (2.047 * 10^{-9} W/K^4)(28,600 K^4) = 5.85 * 10^{-5} W' },
        { say: 'That is almost nothing. With ears like these, I expected more.' }
      ],
      hint: 'Try it with small numbers. What is 3 squared minus 2 squared?',
      caught: 'Well, I tried. You found my mistake.',
      fix: [
        ['T_1^4 - T_2^4 = (311 K)^4 - (298 K)^4', 'Right. First the powers, and then the difference.'],
        ['T_1^4 - T_2^4 = 4 (311 K - 298 K)', 'The 4 is a power, not a factor. Each temperature has to be multiplied by itself.'],
        ['T_1^4 - T_2^4 = (38.0 #oC)^4 - (25.0 #oC)^4', 'Now the order is right. But these are degrees Celsius, and the law needs kelvins.']
      ],
      right: [
        { say: '311 to the fourth power is about 9.4 billion. 298 to the fourth power is about 7.9 billion. So the difference is about 1.5 billion.', w: 'T_1^4 - T_2^4 = (9.355 - 7.886) * 10^9 K^4 = 1.469 * 10^9 K^4' },
        { say: 'Now I multiply again. The ears lose 3.01 watts, and that is a lot for such a small animal.', box: 'P = (2.047 * 10^{-9} W/K^4)(1.469 * 10^9 K^4) = 3.01 W', face: 'open' },
        { say: '3 squared minus 2 squared is 5, and not 1. When I am not sure about a step, I try it with small numbers first.', note: '3^2 - 2^2 = 5,   (3 - 2)^2 = 1' }
      ],
      check: ['Powers first, then subtract', 'The difference of two powers is not the power of the difference. If you are not sure, try the step with small numbers.'],
      tell: { model: 'The professor subtracted first and took the fourth power afterward. But each temperature needs its own fourth power, one for what the ears send out and one for what comes back. I would test a step like this with small numbers, for example 3 and 2.',
        keys: ['Each temperature needs its own fourth power first, and then comes the difference', 'A way to notice it, for example testing the step with small numbers'] } }
  ];
})();
