/* Unit 7 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, lim = (v, a, b) => Math.max(a, Math.min(b, v)), min = x => String(x).replace('-', '\u2212'), usd = x => { const d = Math.floor(x + 1e-6), c = Math.round((x - d) * 100); return d + ' dollars' + (c ? ' and ' + c + ' cents' : ''); };
  /* molecules in a box: always the same crowd, v = how fast */
  const crowd = (p, x, y, w, h, n, v, t, c) => { const r = I.seed('gas' + n + w); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, px = r() * w, py = r() * h, fold = (z, m) => { z = ((z % (2 * m)) + 2 * m) % (2 * m); return z > m ? 2 * m - z : z; }, X = x + 5 + fold(px + Math.cos(a) * v * t, w - 10), Y = y + 5 + fold(py + Math.sin(a) * v * t, h - 10); p.c(c).dot(X, Y, 3); if (t > 0) p.c('s').l(X, Y, X - Math.cos(a) * v * .07, Y - Math.sin(a) * v * .07, .6); } p.c('k'); };

  L.boards['unit-7'] = [
    /* ---------- easy ---------- */
    { id: 'tire', stop: 'gas', level: 1, title: 'Why the tire light comes on', v: { P: 320, a: 25, b: -5 },
      own: r => ({ P: r.pick([300, 310, 330, 340, 350]), a: r.pick([20, 22, 25, 28, 30]), b: r.pick([-15, -12, -10, -8, -5]) }),
      make: q => {
        const A = q.a + 273, B = q.b + 273, P = q.P * B / A, bad = q.P * q.b / q.a;
        return { ask: 'The air in a car tire has an absolute pressure of ' + q.P + ' kPa at ' + q.a + ' \u00b0C. On the first cold night of winter, its temperature falls to ' + min(q.b) + ' \u00b0C. The tire keeps its volume, and no air gets out. What is the absolute pressure now?', ans: P, unit: 'kPa', hint: 'The volume stays the same, so *P*_{2} = *P*_{1} \u00d7 *T*_{2}/*T*_{1}. The temperatures must be in kelvin.', traps: [[bad, 'You used \u00b0C. A pressure below zero is not possible. Change both temperatures to kelvin.'], [q.P * A / B, 'That is upside down. A colder gas pushes less.']],
          sketch: { w: 400, h: 200, still: 1, car: p => { p.ground(8, 392, 166).car(142, 165, 210); }, zoom: p => { p.c('s').l(214, 146, 292, 52).l(214, 160, 292, 150).c('k').o(328, 100, 58).o(328, 100, 34).l(328, 42, 334, 28, 2); }, air: (p, t) => { for (let i = 0; i < 12; i++) { const a = i * .524 + Math.sin(t * 1.3 + i * 2) * .22, r = 46 + 6 * Math.sin(t * 2.1 + i * 1.7); p.c('b').dot(328 + Math.cos(a) * r, 100 + Math.sin(a) * r, 2.6); } p.c('k'); },
            snow: (p, t) => { p.c('b'); for (let i = 0; i < 13; i++) { const x = 14 + (i * 67) % 250 + 6 * Math.sin(t + i), y = (i * 41 + t * 22) % 150; if (y > 78 && x > 40 && x < 250) continue; p.l(x - 4, y, x + 4, y, .7).l(x - 2, y - 3.4, x + 2, y + 3.4, .7).l(x + 2, y - 3.4, x - 2, y + 3.4, .7); } p.c('k'); }, light: p => { p.c('o').at(150, 116, z => z.cv([[-13, 12], [-20, 0], [-15, -9], [15, -9], [20, 0], [13, 12]]).l(-15, 13, 15, 13).l(0, -6, 0, 3, 1.5).dot(0, 8, 1.9)).c('k'); } },
          steps: [
            { say: 'It is the first cold morning of the winter. You start the car, and a little yellow light comes on. Low tire pressure. But the tires have no hole. What happened?', draw: ['car', 'snow', 'light'] },
            { say: 'When the tires were filled, it was ' + q.a + ' degrees Celsius. Now it is ' + I.say(q.b) + '. It is still the same air, in the same tire.', draw: ['zoom', 'air'], given: ['P_1 = ' + q.P + ' kPa', '"from" ' + q.a + ' #oC "to" ' + q.b + ' #oC'] },
            { say: 'The volume stays the same. So the pressure goes up and down with the temperature.', w: '[P_1 | T_1] = [P_2 | T_2]', c: 'b' },
            { say: 'Then the new pressure is ' + q.P + ' times ' + I.say(q.b) + ' over ' + q.a + '. And that is ' + I.say(bad, 0) + ' kilopascals.', w: 'P_2 = ' + q.P + ' kPa * [' + q.b + ' #oC | ' + q.a + ' #oC] = ' + f(bad) + ' kPa', id: 'bad', bad: 1 },
            { ask: { q: 'A pressure below zero? Something went wrong here. What is it?', a: 0, options: [['The temperatures have to be in kelvin', 'Exactly. Zero degrees Celsius is just the point where water freezes. The real zero is much colder.'], ['The fraction is upside down', 'No, it is the right way up. Look at the numbers that I put in.'], ['I should have used the gauge pressure', 'The absolute pressure is right. Look at the temperatures.']] } },
            { say: 'So I cross it out, and add 273 to both temperatures.', strike: 'bad', w: ['T_1 = (' + q.a + ' + 273) K = ' + A + ' K', 'T_2 = (' + q.b + ' + 273) K = ' + B + ' K'] },
            { say: 'Now it makes sense. The pressure is ' + s(P, 3) + ' kilopascals.', box: 'P_2 = ' + q.P + ' kPa * [' + B + ' K | ' + A + ' K] = ' + s(P, 3) + ' kPa', face: 'open' },
            { say: 'That is ' + Math.round(q.P - P) + ' kilopascals less. If the tires were already a little low, that is enough for the light. Nothing is broken. The tires only need a little more air.', note: q.P + ' kPa - ' + s(P, 3) + ' kPa ~= ' + Math.round(q.P - P) + ' kPa' }
          ] };
      } },

    { id: 'piston', stop: 'first', level: 1, title: 'One stroke of an engine', v: { Q: 900, W: 350 },
      own: r => ({ Q: r.step(700, 1500, 50), W: r.step(200, 600, 50) }),
      make: q => {
        const U = q.Q - q.W;
        return { ask: 'In a cylinder of an engine, the burning fuel gives ' + f(q.Q) + ' J of heat to the gas. The gas pushes the piston down and does ' + q.W + ' J of work. By how much does the internal energy of the gas change?', ans: U, unit: 'J', hint: 'What comes in minus what goes out is what stays.', traps: [[q.Q + q.W, 'The work goes out of the gas, so subtract it.'], [-U, 'More comes in than goes out. So the internal energy grows.']],
          sketch: { w: 400, h: 215, still: .9, block: p => { p.pl([[132, 20], [132, 150]], false, 1.5).pl([[232, 150], [232, 20]], false, 1.5).l(120, 20, 244, 20, 1.5).l(182, 20, 182, 33, 1.6).o(182, 182, 24).dot(182, 182, 2.6); },
            move: (p, t) => { const a = t * 2.4 - Math.PI / 2 + .35, x = 182 + 17 * Math.cos(a), y = 182 + 17 * Math.sin(a), top = y - 88, hot = Math.cos(a) > 0; p.r4(135, top, 94, 22, 1.2).l(182, top + 20, x, y, 1.6).dot(x, y, 2.6); if (hot) { p.c('o'); [[154, 0], [182, 1], [210, 2]].forEach(([u, i]) => { const h = Math.max(9, (top - 24) * .8); p.flame(u, top - 1, h, t * 1.2 + i); }); } p.c('k'); },
            in: p => { p.c('r').a(40, 56, 118, 56, { w: 1.6 }).t('Q = ' + f(q.Q) + ' J', 66, 34, { a: 'center' }).c('k'); }, out: p => { p.c('b').a(262, 92, 262, 150, { w: 1.6 }).t('W = ' + q.W + ' J', 326, 122, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'We look into the cylinder of an engine. A spark lights the fuel, and the gas gets ' + f(q.Q) + ' joules of heat.', draw: ['block', 'move', 'in'] },
            { say: 'The hot gas pushes the piston down. That is ' + q.W + ' joules of work, and it helps turn the wheels.', draw: 'out' },
            { say: 'Think of a bank account. What comes in, minus what goes out, is what stays. The heat Q comes in. The work W goes out. Delta U is the change in the internal energy, the energy inside the gas. This is the first law of thermodynamics.', w: '#DU = Q - W', c: 'b' },
            { ask: { q: 'After this stroke, is there more energy in the gas than before, or less?', a: 0, options: [['More', 'Right. More came in than went out.'], ['Less', 'Compare the two numbers. ' + f(q.Q) + ' joules came in. How many went out?'], ['Exactly as much', 'Then all of the heat would have turned into work. Compare the two numbers.']] } },
            { say: f(q.Q) + ' in, ' + q.W + ' out. ' + f(U) + ' joules stay in the gas.', box: '#DU = ' + f(q.Q) + ' J - ' + q.W + ' J = ' + f(U) + ' J', face: 'open' },
            { say: 'And what happens to them? The gas is still very hot. In the next stroke it goes out through the exhaust pipe, and takes this energy along. That is a pity, but no engine can turn all of its heat into work.', note: '"of" ' + f(q.Q) + ' J "only" ' + q.W + ' J "push the car"' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'airbag', stop: 'moles', level: 2, title: 'How much gas is in an airbag?', v: { V: 65, P: 130, T: 30 },
      own: r => ({ V: r.pick([45, 50, 60, 70, 80, 90]), P: r.pick([120, 125, 130, 140]), T: r.pick([20, 25, 30, 35, 40]) }),
      make: q => {
        const K = q.T + 273, n = q.P * 1e3 * q.V * 1e-3 / 8.31 / K, m = n * 28, V = f(q.V, 1), V3 = f(q.V / 1000, 4);
        return { ask: 'An airbag holds ' + V + ' L of nitrogen at ' + q.T + ' \u00b0C, with an absolute pressure of ' + q.P + ' kPa. What is the mass of this gas? (One mole of nitrogen has a mass of 28.0 g.)', ans: m, unit: 'g', hint: 'Find the number of moles first: *n* = *PV*/(*RT*), with Pa, m^{3} and K.', traps: [[n, 'That is the number of moles. Now multiply by 28.0 g.'], [q.P * q.V / 8.31 / q.T * 28, 'The temperature has to be in kelvin.'], [n / 28, 'You divided by 28.0. Every mole has 28.0 g, so multiply.']],
          sketch: { w: 400, h: 205, still: 1.6, seat: p => { p.cv([[288, 188], [296, 140], [318, 76], [330, 52]]).cv([[330, 52], [342, 58], [334, 96], [318, 150], [316, 188]]).cv([[288, 188], [240, 178], [212, 170]]).l(118, 186, 330, 188).cv([[60, 60], [104, 74], [120, 108], [122, 186]]).l(112, 128, 146, 106, 1.5); },
            who: (p, t) => { const k = t % 5, hit = lim((k - .45) / .4, 0, 1) - lim((k - 2.4) / 1.2, 0, 1), a = -.12 - .22 * hit; p.at(270, 172, z => { z.o(0, -88, 14).l(0, -74, 0, 0).dot(-6, -91, 1.7).pl([[0, -58], [-26, -46], [-48, -56]]); }, a).pl([[270, 172], [222, 160], [206, 188]]); },
            bag: (p, t) => { const k = t % 5, u = lim((k - .15) / .35, 0, 1), r = 3 + 37 * Math.sqrt(u) * (1 - .1 * lim((k - 2.4) / 2, 0, 1)); p.c('b').el(150 + r * .72, 104 - r * .1, r * .82, r).c('k'); if (t === 0 || u > .1 && k < .8) { p.c('o'); [[130, 76], [126, 98], [134, 128]].forEach(([x, y]) => p.l(x - 12, y - 4, x - 3, y - 1, .8)); p.c('k'); } } },
          steps: [
            { say: 'A crash. Faster than you can blink, the airbag is full. How much gas does it take to catch a person?', draw: ['seat', 'who', 'bag'] },
            { say: 'We know the volume, the pressure and the temperature of the nitrogen in it. But the gas law wants cubic meters, pascals and kelvins.', given: ['V = ' + V + ' L = ' + V3 + ' m^3', 'P = ' + q.P + ' kPa = ' + I.e(q.P * 1e3, 3) + ' Pa', 'T = (' + q.T + ' + 273) K = ' + K + ' K'] },
            { say: 'P V equals n R T. R is the gas constant. I want n, the number of moles.', w: 'P V = n R T "  so  " n = [P V | R T]', c: 'b' },
            { say: 'I put in all the numbers. That makes ' + s(n, 4) + ' moles.', w: 'n = [(' + I.e(q.P * 1e3, 3) + ' Pa)(' + V3 + ' m^3) | (8.31 J/(mol#.K))(' + K + ' K)] = ' + s(n, 4) + ' mol' },
            { ask: { q: 'Moles tell you how many molecules there are. How do I get from there to the mass?', a: 1, options: [['Divide by 28.0', 'Every mole has a mass of 28.0 grams. If I have more moles, do I have more grams or fewer?'], ['Multiply by 28.0', 'Right. Every mole of nitrogen has a mass of 28.0 grams.'], ['It is the same number', 'A mole is a number of molecules, like a dozen. The mass depends on the kind of gas.']] } },
            { say: s(n, 4) + ' times 28.0 grams is ' + s(m, 3) + ' grams.', box: 'm = (' + s(n, 4) + ' mol)(28.0 g/mol) = ' + s(m, 3) + ' g', face: 'open' },
            { say: 'Only ' + s(m, 2) + ' grams. Most phones weigh more than that. The molecules of a gas are far apart. So the gas is light, and it gives way when a person hits the bag.', note: '"' + q.V + ' liters, but only ' + s(m, 2) + ' g"' }
          ] };
      } },

    { id: 'tank', stop: 'engine', level: 2, title: 'Where your gas money goes', v: { H: 2400, C: 1680, D: 50 },
      own: r => { const H = r.pick([2000, 2500, 3000, 3600]), e = r.pick([.24, .25, .28, .32, .35]); return { H, C: Math.round(H * (1 - e)), D: r.pick([40, 45, 60, 70, 80]) }; },
      make: q => {
        const W = q.H - q.C, e = W / q.H, x = e * q.D, pc = Math.round(e * 100);
        return { ask: 'In every cycle, the engine of a car takes in ' + f(q.H) + ' J of heat from the fuel and gives off ' + f(q.C) + ' J of waste heat. The driver pays $' + q.D + ' to fill the tank. How many dollars of it turn into work?', ans: x, unit: 'dollars', hint: 'How much work does the engine do in one cycle? What part of the heat is that?', traps: [[q.C / q.H * q.D, 'That is the part that turns into waste heat.'], [e * 100, 'That is the efficiency in percent. How many dollars is that part?'], [W / q.D, 'Find the part of the heat that turns into work. Then take the same part of the dollars.']].filter(z => Math.abs(z[0] - x) > .03 * x && Math.abs(z[0] - e * 100) > .5 || z[0] === e * 100 || z[0] === q.C / q.H * q.D),
          sketch: { w: 400, h: 200, still: 1.2, engine: p => { p.r4(150, 66, 96, 66).t('"engine"', 198, 99, { a: 'center' }).r4(36, 56, 54, 76).r4(43, 63, 40, 22).t('$' + q.D, 63, 74, { a: 'center', s: 17 }).l(28, 132, 98, 132, 1.5).cv([[90, 72], [102, 74], [104, 92], [100, 112], [108, 118], [113, 104], [112, 84]]); }, flows: p => { p.c('r').a(114, 116, 146, 116, { w: 1.5 }).c('b').a(250, 86, 298, 86, { w: 1.5 }).c('k').o(334, 86, 28).o(334, 86, 9); },
            puff: (p, t) => { p.c('r').a(198, 136, 198, 162, { w: 2.4 }).c('s'); for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; p.o(206 + 74 * u + i * 4, 172 + 9 * Math.sin(u * 5 + i), 4 + 7 * u, .8); } p.c('b'); const a = t * 3; p.l(334 - 25 * Math.cos(a), 86 - 25 * Math.sin(a), 334 + 25 * Math.cos(a), 86 + 25 * Math.sin(a), .8).l(334 + 25 * Math.sin(a), 86 - 25 * Math.cos(a), 334 - 25 * Math.sin(a), 86 + 25 * Math.cos(a), .8).c('k'); },
            names: p => { p.c('r').t('Q_h = ' + f(q.H) + ' J', 134, 34, { a: 'center' }).t('Q_c = ' + f(q.C) + ' J', 110, 178, { a: 'center' }).c('b').t('W = ?', 294, 40, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'You fill up your car for ' + q.D + ' dollars. How much of that money really moves you?', draw: ['engine', 'flows', 'puff'] },
            { say: 'In every cycle, the engine gets ' + f(q.H) + ' joules of heat from the fuel. ' + f(q.C) + ' joules go right out again as waste heat, through the exhaust and the radiator.', draw: 'names' },
            { say: 'The rest is work: heat in, minus heat out.', w: 'W = Q_h - Q_c = ' + f(q.H) + ' J - ' + f(q.C) + ' J = ' + f(W) + ' J' },
            { say: 'The efficiency tells you what part of the heat becomes work.', w: 'Eff = [W | Q_h] = [' + f(W) + ' J | ' + f(q.H) + ' J] = ' + f(e, 2) + ' = ' + pc + '%' },
            { ask: { q: 'Now the money. What do I do with this ' + f(e, 2) + '?', a: 2, options: [['Divide the ' + q.D + ' dollars by it', 'Then more would come out than you paid. That would be nice.'], ['Subtract it from ' + q.D + ' dollars', 'It is a part of the whole, not an amount of money.'], ['Multiply it by ' + q.D + ' dollars', 'Right. The same part of the money goes into work.']] } },
            { say: 'Only ' + (Math.abs(x - Math.round(x)) < .005 ? Math.round(x) : usd(x)) + ' of your ' + q.D + ' dollars push the car.', box: f(e, 2) + ' * $' + q.D + '.00 = $' + f(x, 2), face: 'open' },
            { say: 'The other ' + usd(q.D - x) + ' only warm up the street. And that is not because something is wrong with your car. The second law of thermodynamics takes a large part, whatever you do.', note: '$' + q.D + '.00 - $' + f(x, 2) + ' = $' + f(q.D - x, 2) + ' "waste heat"' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'faster', stop: 'molecules', level: 3, title: 'Faster molecules', v: { T: 20, k: 2 },
      own: r => ({ T: r.pick([5, 10, 15, 22, 25, 27]), k: r.pick([1.5, 2, 3]) }),
      make: q => {
        const K = q.T + 273, z = q.k * q.k, K2 = z * K, C = K2 - 273, m = 4.65e-26, v = Math.sqrt(3 * 1.38e-23 * K / m), w = q.k === 2 ? 'twice' : q.k + ' times';
        return { ask: 'The air in a room is at ' + q.T + ' \u00b0C. To what temperature, in \u00b0C, would you have to heat it so that its molecules are ' + w + ' as fast?', ans: C, unit: '\u00b0C', hint: 'The speed grows with the square root of the kelvin temperature. So for ' + w + ' the speed you need ' + z + ' times the temperature in kelvin.', traps: [[z * q.T, 'You used \u00b0C. Change to kelvin first, and back to \u00b0C at the end.'], [q.k * q.T, 'The temperature has to grow with the square of the speed, and it has to be in kelvin.'], [q.k * K - 273, 'With ' + q.k + ' times the temperature, the speed grows only by the square root of ' + q.k + '.'], [K2, 'That is in kelvin. Change it back to \u00b0C.']].filter(y => y[0] !== 0),
          sketch: { w: 400, h: 195, still: .3, boxes: p => { p.r4(24, 40, 150, 124).r4(226, 40, 150, 124).t(q.T + ' #oC', 99, 20, { a: 'center' }).c('r').t('? #oC', 301, 20, { a: 'center' }).c('k').a(182, 102, 218, 102).t('v', 99, 181, { a: 'center' }).t((q.k % 1 ? f(q.k, 1) : q.k) + ' v', 301, 181, { a: 'center' }); }, slow: (p, t) => crowd(p, 24, 40, 150, 124, 14, 46, t, 'b'), fast: (p, t) => crowd(p, 226, 40, 150, 124, 14, 46 * q.k, t, 'r') },
          steps: [
            { say: 'In this room, the molecules of the air fly around at an incredible speed. I want them to be ' + w + ' as fast. How hot do I have to make the room?', draw: ['boxes', 'slow', 'fast'] },
            { ask: { q: 'What is your first guess?', a: 1, options: [['About ' + q.k + ' times ' + q.T + ' degrees Celsius', 'That is what most people think. But we count from the real zero, and not from the point where water freezes.'], [C > 1000 ? 'More than 2,000 degrees Celsius' : 'Several hundred degrees Celsius', 'That is a good guess. Let\u2019s see how much it really is.'], ['A few degrees more', 'The molecules do get faster with every degree. But only very little.']] } },
            { say: 'The typical speed is the square root of 3 k T over m. k is a constant, and m is the mass of one molecule. For the same air, only the temperature changes.', w: 'v = sqrt{[3 k T | m]}', c: 'b' },
            { say: 'So I compare before and after. Everything that stays the same drops out. The speed grows with the square root of the temperature.', w: '[v_2 | v_1] = sqrt{[T_2 | T_1]}', c: 'b' },
            { say: 'I square both sides. For ' + w + ' the speed, I need ' + z + ' times the temperature.', w: '[T_2 | T_1] = ' + f(q.k, q.k % 1 ? 1 : 0) + '^2 = ' + z },
            { say: 'But that is true only in kelvins. ' + q.T + ' degrees Celsius is ' + K + ' kelvins.', w: 'T_1 = (' + q.T + ' + 273) K = ' + K + ' K' },
            { say: z + ' times ' + K + ' is ' + f(K2) + ' kelvins.', w: 'T_2 = ' + z + ' * ' + K + ' K = ' + f(K2) + ' K' },
            { say: 'And back to Celsius: I subtract 273. The room would have to be at ' + f(C) + ' degrees Celsius.', box: 'T_2 = (' + f(K2) + ' - 273) #oC = ' + f(C) + ' #oC', face: 'open' },
            { say: (C > 1600 ? 'At that temperature, even iron is a liquid.' : C > 600 ? 'That is as hot as glowing iron.' : 'That is hotter than you ever bake in a kitchen oven.') + ' By the way, how fast are they now? For nitrogen at ' + q.T + ' degrees, the typical speed is ' + s(v, 3) + ' meters per second. That is faster than sound.', note: 'sqrt{[3 (1.38 * 10^{-23} J/K)(' + K + ' K) | 4.65 * 10^{-26} kg]} = ' + s(v, 3) + ' m/s' }
          ] };
      } },

    { id: 'heatpump', stop: 'fridge', level: 3, title: 'Heater or heat pump?', v: { Q: 90, c: 3, p: .15 },
      own: r => ({ Q: r.pick([60, 72, 84, 96, 120]), c: r.pick([2.5, 3, 4]), p: r.pick([.12, .14, .16, .18]) }),
      make: q => {
        const W = q.Q / q.c, a = q.Q * q.p, b = W * q.p, d = a - b, x = 30 * d, P = f(q.p, 2), c = f(q.c, 1);
        return { ask: 'On a cold day, a house needs ' + q.Q + ' kWh of heat. An electric heater turns every kWh of electric energy into 1 kWh of heat. A heat pump has a COP of ' + c + '. One kWh costs $' + P + '. How many dollars does the heat pump save in 30 such days?', ans: x, unit: 'dollars', hint: 'How much electric energy does the heat pump need for ' + q.Q + ' kWh of heat? Compare the costs of one day first.', traps: [[d, 'That is what it saves in one day.'], [30 * b, 'That is what the heat pump costs in 30 days. How much less is that than with the heater?'], [30 * a, 'That is what the heater costs in 30 days.']],
          sketch: { w: 400, h: 215, still: 1, house: p => { p.pl([[214, 196], [214, 100], [300, 40], [386, 100], [386, 196]]).l(204, 107, 300, 38).l(300, 38, 396, 107).ground(8, 392, 196).r4(326, 146, 32, 50).c('r').t('"warm"', 286, 122, { a: 'center' }).c('b').t('"cold air"', 58, 40, { a: 'center' }).c('k'); },
            pump: (p, t) => { p.r4(116, 138, 62, 58).o(147, 167, 23); const a = t * 6; for (let i = 0; i < 3; i++) { const b = a + i * 2.094; p.cv([[147, 167], [147 + 12 * Math.cos(b + .35), 167 + 12 * Math.sin(b + .35)], [147 + 20 * Math.cos(b), 167 + 20 * Math.sin(b)]]); } p.l(178, 150, 214, 150).l(178, 182, 214, 182); },
            flow: (p, t) => { const g = (x1, x2, y, c, o) => { const u = (t * .6 + o) % 1; p.c(c).a(x1 + (x2 - x1) * u * .6, y, x1 + (x2 - x1) * (u * .6 + .4), y, { w: 1.5, h: 9 }); }; g(16, 112, 152, 'b', 0); g(16, 112, 180, 'b', .4); g(222, 300, 166, 'r', .2); p.c('o').a(147, 92, 147, 132, { w: 1.5 }).c('k'); },
            nums: p => { p.c('b').t('Q_c = ?', 52, 122, { a: 'center', s: 19 }).c('o').t('W = ?', 147, 76, { a: 'center', s: 19 }).c('r').t(q.Q + ' kWh', 300, 84, { a: 'center', s: 19 }).c('k'); } },
          steps: [
            { say: 'It is freezing outside, and your house needs ' + q.Q + ' kilowatt hours of heat a day. You can heat with electricity in two ways: with a simple electric heater, or with a heat pump. Which one is cheaper, and by how much?', draw: ['house', 'pump', 'flow'] },
            { say: 'The electric heater first. Every kilowatt hour of electric energy becomes one kilowatt hour of heat. So one day costs ' + usd(a) + '.', w: '"heater:" ' + q.Q + ' * $' + P + ' = $' + f(a, 2), draw: 'nums' },
            { say: 'Now the heat pump. Its COP, the coefficient of performance, tells you how many kilowatt hours of heat you get for each one that you pay for.', w: 'COP = [Q_h | W] "  so  " W = [Q_h | COP]', c: 'b' },
            { say: q.Q + ' divided by ' + s(q.c, q.c % 1 ? 2 : 1) + '. It needs only ' + s(W, 3) + ' kilowatt hours of electric energy.', w: 'W = [' + q.Q + ' kWh | ' + c + '] = ' + f(W, 1) + ' kWh' },
            { ask: { q: 'But the house gets all ' + q.Q + ' kilowatt hours. Where does the rest come from?', a: 0, options: [['From the cold air outside', 'Right. Even freezing air has heat in it. The pump carries it uphill, into the warm house.'], ['The pump makes it out of nothing', 'Nothing can do that. The pump only moves heat. From where?'], ['From the furniture', 'The furniture is warm because of the heating. Look at the picture once more.']] } },
            { say: 'So one day with the heat pump costs ' + usd(b) + '.', w: '"heat pump:" ' + f(W, 1) + ' * $' + P + ' = $' + f(b, 2) },
            { say: 'The difference is ' + usd(d) + ' a day.', w: '$' + f(a, 2) + ' - $' + f(b, 2) + ' = $' + f(d, 2) },
            { say: 'And in 30 cold days, the heat pump saves ' + (Math.abs(x - Math.round(x)) < .005 ? '' : 'about ') + Math.round(x) + ' dollars.', box: '30 * $' + f(d, 2) + ' = $' + f(x, 2), face: 'open' },
            { say: 'A heat pump costs more to buy. But now you know how to find out how many winters it takes until it has paid for itself.', note: '"' + q.Q + ' kWh of heat, only ' + s(W, 3) + ' kWh paid for"' }
          ] };
      } }
  ];
})();
