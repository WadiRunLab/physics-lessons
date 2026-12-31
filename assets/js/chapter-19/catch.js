/* Chapter 19, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, ease = u => u * u * (3 - 2 * u);

  const plus = (p, list, r) => { const k = r || 5; p.c('r'); list.forEach(([x, y]) => p.l(x - k, y, x + k, y, 1.2).l(x, y - k, x, y + k, 1.2)); p.c('k'); };
  /* the toy car with its capacitor on the roof, the wheels on the ground at y */
  const toy = (p, x, y, c) => p.car(x, y, 62, { c, turn: (x - 38) / 5.5 }).at(x - 4, y - 26, q => q.c('b').r4(-11, -20, 22, 18, 1.1).l(-5, -2, -5, 2, .9).l(5, -2, 5, 2, .9).l(-7, -11, -2.4, -11, .8).l(-2.4, -16, -2.4, -6, 1.2).l(2.4, -16, 2.4, -6, 1.2).l(2.4, -11, 7, -11, .8).c('k'));

  L.catches['chapter-19'] = [
    { id: 'row', level: 1, title: 'Inside the toy robot',
      ask: 'Inside a toy robot, two capacitors of 3.00 \u00b5F and 6.00 \u00b5F are connected in a row (in series) to a battery of 5.00 V. Before that, both are empty. How much charge does the battery move?',
      sketch: { w: 400, h: 216, still: .5, robot: p => { p.add([[10, 209], [390, 209]], 1.2).r4(150, 28, 100, 52).r4(139, 44, 11, 20).r4(250, 44, 11, 20).l(200, 28, 200, 15).arc(200, 60, 17, .45, Math.PI - .45).l(192, 80, 192, 88).l(208, 80, 208, 88).r4(110, 88, 180, 106).pl([[110, 108], [82, 124], [60, 98]]).arc(54, 88, 11, -.9, 3.9, 1.3).pl([[290, 108], [318, 124], [340, 98]]).arc(346, 88, 11, -.7, 4.1, 1.3).o(146, 201, 7.5).o(254, 201, 7.5); },
        eyes: (p, t) => { const k = t % 3.6, shut = k > 3 && k < 3.35, on = t % 1.8 < .9; p.c('r').o(200, 10, 5); if (on) p.l(189, 6, 184, 3, .8).l(211, 6, 216, 3, .8).l(188, 13, 182, 14, .8).l(212, 13, 218, 14, .8); p.c('o').o(177, 50, 11.5, 1.2); if (shut) p.c('k').l(213, 51, 233, 51, 1.3); else p.c('o').o(223, 50, 11.5, 1.2).c('k').dot(223, 50, 4); p.c('k').dot(177, 50, 4); },
        circuit: p => { p.c('b').pl([[166, 116], [130, 116], [130, 174], [195, 174]]).l(174, 116, 226, 116).pl([[234, 116], [270, 116], [270, 174], [205, 174]]).c('k'); [166, 174, 226, 234].forEach(x => p.l(x, 102, x, 130, 1.7)); p.l(195, 160, 195, 188, 1.1).l(205, 167, 205, 181, 2.2); p.t('C_1', 149, 103, { a: 'center', s: 18 }).t('C_2', 253, 103, { a: 'center', s: 18 }).t('5.00 V', 201, 147, { a: 'center', s: 17 }); } },
      steps: [
        { say: 'Inside this toy robot, there are two capacitors in a row. At first, both are empty. How much charge does the battery move?', draw: ['robot', 'eyes'] },
        { say: 'They have 3 microfarads and 6 microfarads. The battery has 5 volts.', given: ['C_1 = 3.00 #mF', 'C_2 = 6.00 #mF', 'V = 5.00 V'], draw: 'circuit' },
        { say: 'First I want one capacitance for both. They are in a row. With resistors in a row, I always add. So I add here, too.', w: 'C = 3.00 #mF + 6.00 #mF = 9.00 #mF' }
      ],
      after: [
        { say: 'The capacitance is the charge for each volt. So the charge is the capacitance, times the voltage.', w: 'Q = C V', c: 'b', fine: 'No, that line is right. The more volts, the more charge.' },
        { say: '9 times 5 is 45. So the battery moves 45 microcoulombs.', box: 'Q = (9.00 #mF)(5.00 V) = 45.0 #mC' },
        { say: 'Together, the two take more charge than each one would take alone. What a team.' }
      ],
      hint: 'Do capacitors add up in the same way as resistors?',
      caught: 'So you were paying attention. That is the line.',
      fix: [
        ['[1 | C] = [1 | C_1] + [1 | C_2]', 'Right. With capacitors, it is the other way around. In a row, I add one over C.'],
        ['C = [C_1 + C_2 | 2]', 'That is the average. But in a row, the total is even less than the smallest one.'],
        ['C = C_1 C_2', 'Look at the unit. That would be microfarads squared.']
      ],
      right: [
        { say: 'One third plus one sixth is one half. So both together are only 2 microfarads.', w: '[1 | C] = [1 | 3.00 #mF] + [1 | 6.00 #mF] = [1 | 2.00 #mF]' },
        { say: '2 times 5 is 10. So the battery moves only 10 microcoulombs.', box: 'Q = (2.00 #mF)(5.00 V) = 10.0 #mC', face: 'open' },
        { say: 'In a row, the two have to share the 5 volts. So each one takes less charge than it would take alone.', note: '2.00 #mF < 3.00 #mF' }
      ],
      check: ['Less than the smallest one', 'Capacitors in a row (in series) always have less capacitance together than the smallest one alone. If you get more, something is wrong.'],
      tell: { model: 'Capacitors in a row do not add up like resistors. They share the voltage of the battery, so together they take less charge than each one would take alone, and 1 over *C* adds up. I would check that the total capacitance is less than the smallest one.',
        keys: ['For capacitors in a row, 1 over *C* adds up, not *C* itself', 'A way to notice it, for example comparing the total with the smallest capacitance'] } },

    { id: 'ball', level: 2, title: 'The ball with wild hair',
      ask: 'In a science museum, a metal ball with hair made of paper stands on a plastic column. When the ball is charged, its hair stands up. The ball has a radius of 15.0 cm and a charge of +2.50 \u00b5C. How big is the voltage at its surface, counted from far away?',
      sketch: { w: 400, h: 218, still: .4, stand: p => { p.add([[10, 211], [390, 211]], 1.2).l(190, 172, 187, 203).l(210, 172, 213, 203).r4(152, 203, 96, 8); },
        mouse: (p, t) => p.at(84, 210, q => { const w = t ? 2.5 * Math.sin(t * 2.3) : 0; q.c('s').cv([[-13, -3], [-24, -1], [-36, -5 - w], [-44, -15 - 2 * w]], false, 1.1).cv([[-12, -1], [-16, -12], [-13, -24], [-5, -31], [5, -29], [11, -20], [12, -9], [9, -1]]).cv([[8, -22], [15, -26], [21, -26]], false, .9).cv([[9, -16], [16, -19], [22, -18]], false, .9).l(-13, -1, 14, -1, 1.3).at(1, -31, h => h.cv([[-10, -5], [-8, -12], [1, -15], [12, -13], [22, -9], [15, -2], [5, 1], [-5, 1], [-10, -5]]).o(-10, -17, 6).o(3, -21, 6).c('k').dot(9, -8.5, 2).dot(22.5, -9, 2.4).l(15, -5, 24, -4, .5).l(14.5, -4, 22, 0, .5), -.3).c('k'); }, 0, .78),
        ball: p => { p.o(200, 118, 54, 1.3).dot(182, 106, 3.4).dot(218, 106, 3.4).arc(200, 122, 21, .35, Math.PI - .35, 1.1); },
        hair: (p, t) => { ['o', 'v', 'g', 'o', 'v', 'g', 'o', 'v', 'g', 'o', 'v'].forEach((c, i) => { const a = -Math.PI * (.93 - .086 * i), x = 200 + 55 * Math.cos(a), y = 118 + 55 * Math.sin(a), w = t ? Math.sin(t * 1.7 + i * 1.3) : 0, n = i % 2 ? 38 : 45; p.c(c).at(x, y, q => q.cv([[0, 0], [n * .35, 1.5 * w], [n * .7, -2 * w], [n, 4 * w + (i < 5 ? -4 : i > 5 ? 4 : 0)]], false, 2.3), a); }); p.c('k'); },
        data: p => { plus(p, [40, 78, 116, 154, 192, 230, 270, 310].map(a => [200 + 44 * Math.cos(a * Math.PI / 180), 118 + 44 * Math.sin(a * Math.PI / 180)]), 4.2); p.dot(200, 118, 3).l(200, 118, 253, 127, 1.1).t('15.0 cm', 264, 128).c('r').t('+2.50 #mC', 264, 160).c('k'); } },
      steps: [
        { say: 'This metal ball has hair made of paper. When the ball is charged, the hair stands up. How big is the voltage at the surface of the ball, counted from far away?', draw: ['stand', 'ball', 'hair', 'mouse'] },
        { say: 'What do we know? The charge is plus 2.5 microcoulombs, and the radius is 15 centimeters.', given: ['Q = +2.50 #mC', 'r = 15.0 cm'], draw: 'data' },
        { say: 'First the distance in meters. From the center to the surface, it is 0.15 meters.', w: 'r = 15.0 cm = 0.150 m', fine: 'No, that line is right. For a ball, r starts at the center.' },
        { say: 'And now the rule with k. The charge is on top, and the distance squared is below.', w: 'V = [k Q | r^2]', c: 'b' }
      ],
      after: [
        { say: 'I put in the numbers, and it is 999,000 volts.', box: 'V = 9.99 * 10^5 V' },
        { say: 'Almost a million volts. And all they do is lift a little paper.', note: '"almost a million volts"' }
      ],
      hint: 'Put the units into my rule. Do volts come out?',
      caught: 'My secret is out. This line is wrong.',
      fix: [
        ['V = [k Q | r]', 'Right. The voltage has r without the square. The one with the square is the electric field.'],
        ['V = k Q r', 'Then the voltage would get bigger and bigger, far away from the ball. But out there, it is zero.'],
        ['V = [k Q | 2 r]', 'Two r is the whole width of the ball. But the rule has only r, from the center to the surface.']
      ],
      right: [
        { say: 'Now it is 1.5 times 10 to the 5 volts. That is 150,000 volts.', box: 'V = [(8.99 * 10^9 N#.m^2/C^2)(2.50 * 10^{-6} C) | 0.150 m] = 1.50 * 10^5 V', face: 'open' },
        { say: 'And what was my 999,000? It was the electric field at the surface, in volts per meter.', note: 'E = [k Q | r^2] = 9.99 * 10^5 V/m' }
      ],
      check: ['Volts, or volts per meter?', 'The voltage is in volts, and the electric field is in volts per meter. The unit tells you which of the two you have.'],
      tell: { model: 'The professor used the rule for the electric field, not for the voltage. Dividing by *r* squared gives volts per meter, but a voltage is in volts, so we divide only by *r*. I would put the units into the formula and see whether volts come out.',
        keys: ['The rule with *r* squared is for the electric field, and the voltage has only *r*', 'A way to notice it, for example putting the units into the formula'] } },

    { id: 'toycar', level: 2, title: 'The car with a capacitor',
      ask: 'A toy car gets all of its energy from a capacitor. With the capacitor charged to 3.00 V, the car drives 20.0 m and stops. How far does it drive with the same capacitor charged to 6.00 V? Friction is always equally strong, and it takes all of the energy.',
      sketch: { w: 400, h: 210, still: 7.5, lanes: p => { p.add([[8, 76], [392, 76]], 1.3).add([[8, 183], [392, 183]], 1.3).c('s').dash(38, 6, 38, 74).dash(38, 96, 38, 181).c('r').r4(332, 51, 24, 24).t('"A"', 344, 63, { a: 'center', s: 17 }).c('g').r4(357, 51, 24, 24).t('"B"', 369, 63, { a: 'center', s: 17 }).c('k').at(358, 75, q => q.c('o').cv([[14, -26], [21, -35], [11, -41], [0, -37], [-5, -45], [-4, -54], [-12, -60], [-19, -54], [-18, -44], [-12, -40], [-11, -30], [-4, -25], [14, -26]]).pl([[-19, -54], [-27, -51], [-18, -48]]).cv([[9, -34], [2, -30], [-4, -35]], false, .8).c('k').dot(-13, -54, 1.7)); },
        car: (p, t) => toy(p, 38 + 76 * ease(loop(t, 3, 1.6)), 75, 'r'), given: p => { p.t('3.00 V', 50, 14, { s: 19 }).dim(38, 87, 114, 87, '').t('20.0 m', 122, 88, { s: 17 }).t('6.00 V', 50, 120, { s: 19 }); },
        far: (p, t) => { toy(p, 38 + 304 * ease(loop(t, 6, 1.6)), 182, 'v'); p.dim(38, 195, 342, 195, '').t('80.0 m', 349, 196, { s: 16 }); } },
      steps: [
        { say: 'This toy car gets all of its energy from a capacitor. With 3 volts, it drives 20 meters. How far does it drive with 6 volts?', draw: ['lanes', 'car'] },
        { say: 'The first time, it is 3 volts and 20 meters. The second time, it is 6 volts.', given: ['V_1 = 3.00 V', 'd_1 = 20.0 m', 'V_2 = 6.00 V'], draw: 'given' },
        { say: 'Friction is always equally strong. So every meter costs the same energy, and the distance grows with the energy.', w: '[d_2 | d_1] = ["energy"_2 | "energy"_1]', fine: 'No, that line is right. With twice the energy, the car gets twice as far.' },
        { say: 'And how much energy is in a capacitor? This rule tells me.', w: '"energy" = #h C V^2', c: 'b', fine: 'No, that line is right. It is the energy in a charged capacitor.' },
        { say: 'The capacitor is the same. Only the voltage changes. Twice the voltage, so twice the energy.', w: '["energy"_2 | "energy"_1] = [6.00 V | 3.00 V] = 2.00' }
      ],
      after: [
        { say: 'So the car drives twice as far. That is 40 meters.', box: 'd_2 = 2.00 * 20.0 m = 40.0 m' },
        { say: 'Twice the volts, twice the meters. That sounds fair to me.' }
      ],
      hint: 'Read the rule for the energy once more, letter by letter.',
      caught: 'I admit it. This line is wrong.',
      fix: [
        ['["energy"_2 | "energy"_1] = ([6.00 V | 3.00 V])^2', 'Right. The voltage is squared in the rule, so I have to square it here, too.'],
        ['["energy"_2 | "energy"_1] = #h * [6.00 V | 3.00 V]', 'The one half is in both energies. So it cancels.'],
        ['["energy"_2 | "energy"_1] = sqrt{[6.00 V | 3.00 V]}', 'That is the square root. The rule has the square.']
      ],
      right: [
        { say: '2 squared is 4. So there is four times as much energy.', w: '["energy"_2 | "energy"_1] = 2.00^2 = 4.00' },
        { say: 'And the car drives four times as far. That is 80 meters.', box: 'd_2 = 4.00 * 20.0 m = 80.0 m', face: 'open', draw: 'far' },
        { say: 'Why four times? With twice the voltage, there is twice the charge on the plates. And each coulomb brings twice the energy, too.', note: '"twice the charge, twice the volts"' }
      ],
      check: ['Read the square in the rule', 'Twice as much of something that is squared gives four times the result. Three times as much gives nine times the result.'],
      tell: { model: 'Twice the voltage means four times the energy, not only twice as much. The capacitor then holds twice as much charge, and each coulomb brings twice as much energy, too. Before I compare two cases, I would mark the squares in the rule.',
        keys: ['The energy goes with the square of the voltage, so it is four times as big', 'A way to notice it, for example marking the squares in the rule'] } },

    { id: 'ion', level: 3, title: 'The engine of a space probe',
      ask: 'The engine of a space probe shoots out atoms of xenon. Each atom has lost one electron, so its charge is +*e*. It starts from rest and goes through a voltage of 1,000 V. Its mass is 2.18 \u00d7 10^{\u221225} kg. How fast does it get?',
      sketch: { w: 400, h: 216, still: .8, stars: (p, t) => { p.c('s'); [[14, 30], [60, 12], [178, 24], [232, 10], [300, 34], [352, 14], [388, 60], [20, 120], [212, 190], [276, 176], [330, 200], [380, 170], [52, 200], [166, 204]].forEach(([x, y], i) => { const X = 6 + (x + t * 3) % 388; if (i % 3) p.dot(X, y, 1.5); else p.l(X - 4, y, X + 4, y, .7).l(X, y - 4, X, y + 4, .7); }); p.c('k'); },
        planet: p => { p.c('o').o(48, 66, 21).cv([[25, 78], [10, 90], [22, 90], [50, 76], [76, 56], [84, 44], [70, 50]], false, 1).c('k'); },
        probe: p => { p.r4(96, 86, 58, 48).c('b').r4(110, 10, 30, 62).r4(110, 148, 30, 60); [25.5, 41, 56.5].forEach(y => p.l(110, y, 140, y, .6)); [163, 178, 193].forEach(y => p.l(110, y, 140, y, .6)); p.l(125, 10, 125, 72, .6).l(125, 148, 125, 208, .6).c('k').l(125, 72, 125, 86, 1.3).l(125, 134, 125, 148, 1.3).cv([[84, 90], [74, 100], [74, 120], [84, 130]]).l(84, 90, 84, 130).l(84, 110, 96, 110).l(74, 110, 64, 110, .8).dot(62, 110, 2.4).r4(106, 98, 18, 12, .8).c('r').dot(140, 102, 2).c('g').dot(140, 112, 2).c('k').pl([[154, 96], [176, 86], [176, 134], [154, 124]]); },
        beam: (p, t) => { const G = 52, T = 1.3, v = 2 * G / T, all = T + 160 / v; for (let i = 0; i < 9; i++) { const k = (t + i * all / 9) % all, x = 184 + (k < T ? G * k * k / T / T : G + v * (k - T)), y = 110 + [-12, 0, 12][i * 2 % 3] * (1 + Math.max(0, x - 236) * .004); p.charge(x, y, 5.6, true); } },
        volts: p => { p.c('r'); [90, 104, 116, 130].forEach(y => p.l(178, y - 4, 178, y + 4, 1.8)); p.c('b'); [90, 104, 116, 130].forEach(y => p.l(240, y - 4, 240, y + 4, 1.8)); p.c('k').dim(178, 72, 240, 72, '1,000 V', { side: -1, s: 18 }); } },
      steps: [
        { say: 'This space probe has an electric engine. It speeds up charged atoms of xenon and shoots them out at the back. How fast do they get?', draw: ['stars', 'planet', 'probe', 'beam'] },
        { say: 'What do we know? Each atom has lost one electron. It starts from rest and goes through 1,000 volts. And its mass is tiny.', given: ['q = +e', 'V = 1,000 V', 'm = 2.18 * 10^{-25} kg'], draw: 'volts' },
        { say: 'The atom gets its energy from the voltage. That is the charge, times the voltage.', w: '"energy" = q V', c: 'b', fine: 'No, that line is right. A volt is a joule for each coulomb.' },
        { say: 'One electron is missing, and there are 1,000 volts. So it is 1,000 electron volts.', w: '"energy" = 1,000 eV', fine: 'No, that line is right. For a charge as big as that of one electron, each volt brings one electron volt.' },
        { say: 'All of it turns into energy of motion, one half m v squared. I solve that for v.', w: 'v = sqrt{[2 * "energy" | m]}', c: 'b', fine: 'No, that line is right. The atom starts from rest, so all of this energy is energy of motion.' },
        { say: 'Now I put in the numbers. A thousand for the energy, and below it the tiny mass.', w: 'v = sqrt{[2 * 1,000 J | 2.18 * 10^{-25} kg]}' }
      ],
      after: [
        { say: 'The square root of that is 9.58 times 10 to the 13 meters per second.', box: 'v = 9.58 * 10^{13} m/s' },
        { say: 'That is more than 300,000 times as fast as light. What an engine.', note: '9.58 * 10^{13} m/s > 3.00 * 10^8 m/s' }
      ],
      hint: 'Nothing is faster than light. So check the units, one by one.',
      caught: 'My pen was faster than my head. You are right.',
      fix: [
        ['v = sqrt{[2 * 1.60 * 10^{-16} J | 2.18 * 10^{-25} kg]}', 'Right. One electron volt is only 1.6 times 10 to the minus 19 joules, and I have a thousand of them.'],
        ['v = sqrt{[2 * 1.60 * 10^{-19} J | 2.18 * 10^{-25} kg]}', 'That is the energy from one single volt. But the atom goes through 1,000 volts.'],
        ['v = sqrt{[2.18 * 10^{-25} kg | 2 * 1.60 * 10^{-16} J]}', 'The energy is right. But now it is upside down, and a heavier atom would get faster.']
      ],
      right: [
        { say: 'Now the speed is 3.83 times 10 to the 4 meters per second.', box: 'v = sqrt{[2 * 1.60 * 10^{-16} J | 2.18 * 10^{-25} kg]} = 3.83 * 10^4 m/s', face: 'open' },
        { say: 'That is 38 kilometers in every second. From New York to Los Angeles, such an atom would need less than two minutes. That is fast enough for me.', note: '3.83 * 10^4 m/s = 38.3 km/s' }
      ],
      check: ['Joules before speed', 'Electron volts are handy for tiny particles. But when you look for a speed in meters per second, the energy has to be in joules.'],
      tell: { model: 'The professor put in 1,000 electron volts as if they were joules. But with a mass in kilograms, the energy has to be in joules, and an electron volt is far smaller than a joule. If something comes out faster than light, I would check every unit again.',
        keys: ['The energy in the formula has to be in joules, not in electron volts', 'A way to notice it, for example comparing the speed with the speed of light'] } }
  ];
})();
