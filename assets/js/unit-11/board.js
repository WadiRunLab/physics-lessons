/* Unit 11 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /* small charges that run around a circuit: pts closed, n of them, v pixels a second */
  const run = (p, pts, t, v, n, c, closed) => { const q = closed === false ? pts : pts.concat([pts[0]]), len = q.map((a, i) => i ? Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]) : 0), all = len.reduce((a, b) => a + b, 0); p.c(c || 'o'); for (let k = 0; k < n; k++) { let d = (t * v + k * all / n) % all, i = 1; while (i < q.length - 1 && d > len[i]) d -= len[i++]; const u = d / (len[i] || 1); p.dot(q[i - 1][0] + (q[i][0] - q[i - 1][0]) * u, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * u, 3); } p.c('k'); };

  L.boards['unit-11'] = [
    /* ---------- easy ---------- */
    { id: 'plant', stop: 'ohm', level: 1, title: 'The plant that texts you', v: { R: 1500 },
      own: r => ({ R: r.pick([1000, 1200, 1600, 2000, 2400, 3000]) }),
      make: q => {
        const i = 3 / q.R, mA = i * 1000, R = f(q.R), OUT = [[300, 54], [300, 22], [112, 22], [112, 152], [146, 152], [146, 100], [200, 100]], BACK = [[240, 100], [300, 100], [300, 68]];
        return { ask: 'Two nails stick in the wet soil of a flower pot. Between them, the soil has a resistance of ' + R + ' \u03a9. A battery pushes with 3.00 V. How big is the current through the soil, in mA?', ans: mA, unit: 'mA', hint: 'Ohm\u2019s law: *I* = *V*/*R*. Then change amps to milliamps.', traps: [[i, 'That is in amps. 1 A is 1,000 mA.'], [q.R / 3, 'That is upside down. Voltage divided by resistance.'], [3 * q.R, 'You multiplied. Current is voltage divided by resistance.']].filter(z => Math.abs(z[0] - mA) > .03 * mA),
          sketch: { w: 400, h: 205, still: .7, pot: p => { p.c('o').r4(22, 112, 146, 13, 1.3).pl([[30, 125], [42, 192], [148, 192], [160, 125]], false, 1.4).c('g').cv([[66, 112], [64, 88], [68, 62], [66, 36]], false, 1.5).cv([[66, 78], [48, 72], [32, 78], [24, 90], [42, 92], [64, 82]], false, 1.1).cv([[67, 62], [80, 50], [94, 50], [102, 60], [88, 66], [68, 66]], false, 1.1).cv([[66, 44], [52, 36], [40, 38], [32, 48], [48, 52], [66, 48]], false, 1.1).cv([[66, 36], [70, 24], [80, 18], [84, 26], [76, 36], [66, 38]], false, 1.1).c('k'); },
            wires: p => { p.c('s').l(112, 78, 112, 160, 2).l(146, 78, 146, 160, 2).c('k').pl([[112, 78], [112, 22], [300, 22], [300, 56]], false, 1).cell(300, 61).pl([[300, 67], [300, 100], [238, 100]], false, 1).pl([[202, 100], [146, 100]], false, 1).o(220, 100, 18, 1.3).t('mA', 220, 100, { a: 'center', s: 17 }).t('3.00 V', 322, 62, { s: 18 }); },
            water: (p, t) => { p.c('b'); [[82, 0], [96, 31], [126, 62], [130, 14], [90, 47]].forEach(([x, o]) => { const y = 70 + ((t * 42 + o) % 40); if (Math.abs(x - 112) > 5) p.drop(x, y, 2.6); }); [[52, 142], [78, 150], [98, 138], [124, 146], [134, 172], [104, 174], [72, 176]].forEach(([x, y]) => p.l(x, y, x + 9, y, .8)); p.c('k'); },
            flow: (p, t) => { run(p, OUT, t, 46, 8, 'o', false); run(p, BACK, t, 46, 2, 'o', false); },
            phone: p => { p.r4(330, 108, 52, 84, 1.3).l(348, 186, 364, 186, .8).c('g').t('"thank"', 356, 134, { a: 'center', s: 17 }).t('"you"', 356, 153, { a: 'center', s: 17 }).c('k'); } },
          steps: [
            { say: 'You always forget to water your plant. So you give it a voice: two nails in the soil, a small battery, and a little computer that measures the current. How does the computer know when the plant is thirsty?', draw: ['pot', 'wires'], given: 'V = 3.00 V' },
            { say: 'The battery pushes a current from one nail to the other, right through the soil. The resistance of the soil holds this current back. So the current is the voltage divided by the resistance. That is Ohm\u2019s law.', w: 'I = [V | R]', c: 'b' },
            { say: 'Dry soil hardly conducts. Between the two nails, it can have about 100,000 ohms. Then only 0.03 milliamps flows. That is almost nothing.', w: '"dry:" I = [3.00 V | 100,000 #O] = 3.00 * 10^{-5} A = 0.0300 mA' },
            { ask: { q: 'Now you water the plant. The water dissolves salts in the soil, and the resistance drops to ' + R + ' ohms. What happens to the current?', a: 1, options: [['It gets smaller', 'The resistance is what holds the current back. Now there is less of it.'], ['It gets much bigger', 'Right. The same push, but much less to hold it back.'], ['It stays the same, because the voltage is the same', 'The voltage is the same. But the current also depends on the resistance, and now the resistance is much smaller.']] }, draw: 'water' },
            { say: '3 divided by ' + R + '. That is ' + I.n(i) + ' amps, or ' + I.n(mA) + (mA === 1 ? ' milliamp' : ' milliamps') + '.', draw: 'flow', box: '"wet:" I = [3.00 V | ' + R + ' #O] = ' + s(i, 3) + ' A = ' + s(mA, 3) + ' mA', face: 'open' },
            { say: 'That is ' + Math.round(mA / .03) + ' times as much. The little computer cannot miss that.', note: '[' + s(mA, 3) + ' mA | 0.0300 mA] ~= ' + Math.round(mA / .03) },
            { say: 'So it measures once every hour. When the current gets too small, it sends a message to your phone: I am thirsty. And when you have watered the plant, it writes: Thank you.', draw: 'phone' }
          ] };
      } },

    { id: 'battery', stop: 'current', level: 1, title: 'What is in a phone battery?', v: { C: 4500, i: 300 },
      own: r => { const [C, i] = r.pick([[3000, 250], [3000, 200], [3600, 300], [4000, 250], [4000, 320], [5000, 250], [5000, 400], [2400, 200]]); return { C, i }; },
      make: q => {
        const A = q.C / 1000, Q = A * 3600, h = q.C / q.i;
        return { ask: 'A phone battery is rated at ' + f(q.C) + ' mAh. That means: it can give ' + f(q.C) + ' mA for one hour. How much charge is that, in coulombs?', ans: Q, unit: 'C', hint: 'Charge is current times time, with amps and seconds.', traps: [[q.C * 3600, 'You took milliamps. 1,000 mA is 1 A.'], [A * 60, 'An hour has 3,600 seconds.'], [A, 'You left out the time. Charge is current times time.']],
          sketch: { w: 400, h: 205, still: 2, phone: p => { p.cv([[92, 18], [88, 28], [88, 178], [94, 190], [106, 194], [174, 194], [186, 190], [192, 178], [192, 28], [188, 18], [176, 14], [104, 14], [92, 18]]).l(126, 184, 154, 184); },
            cell: (p, t) => { const u = 1 - .82 * loop(t, 7, 1), k = Math.ceil(u * 5); p.r4(110, 60, 60, 98).r4(128, 50, 24, 10); p.c(u < .3 ? 'r' : 'g'); for (let i = 0; i < k; i++) p.shade(115, 139 - i * 18.4, 50, 14, 6); p.c('k'); },
            data: p => { p.t(f(q.C) + ' mAh', 292, 56, { a: 'center', s: 24 }).t('"it can give"', 292, 98, { a: 'center', s: 18 }).c('b').t(f(q.C) + ' mA', 292, 122, { a: 'center' }).c('k').t('"for 1 hour"', 292, 146, { a: 'center', s: 18 }); } },
          steps: [
            { say: 'Look at the back of a phone battery. It says ' + f(q.C) + ' milliamp hours. What does that mean? And how much charge is that?', draw: ['phone', 'cell', 'data'] },
            { say: 'It means that the battery can give ' + f(q.C) + ' milliamps for one hour. Current is charge per second. So charge is current times time.', w: 'Q = I t', c: 'b' },
            { ask: { q: 'Which units do I need to get coulombs?', a: 0, options: [['Amperes and seconds', 'Right. One amp is one coulomb in each second.'], ['Milliamperes and hours', 'That gives milliamp hours. We have those already.'], ['Amperes and hours', 'Almost. But one amp is one coulomb in each second, not in each hour.']] } },
            { say: 'So ' + f(q.C) + ' milliamps is ' + I.n(A) + (A === 1 ? ' amp' : ' amps') + ', and one hour is 3,600 seconds.', given: ['I = ' + f(q.C) + ' mA = ' + f(A, 2) + ' A', 't = 1 h = 3,600 s'] },
            { say: 'Multiply. In this small battery, there are ' + f(Q) + ' coulombs that it can push through your phone.', box: 'Q = (' + f(A, 2) + ' A)(3,600 s) = ' + f(Q) + ' C', face: 'open' },
            { say: 'And how long does it last? If your phone takes ' + q.i + ' milliamps on average, then ' + f(q.C) + ' divided by ' + q.i + ' gives ' + I.n(h) + ' hours.', w: 't = [' + f(q.C) + ' mAh | ' + q.i + ' mA] = ' + s(h, 3) + ' h' },
            { say: 'With a video running, it takes much more. That is why the battery is empty so soon.' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'ev', stop: 'power', level: 2, title: 'Charge the electric car', v: { B: 75, a: 20, b: 80, i: 30 },
      own: r => { let q; do q = { B: r.pick([50, 60, 70, 80, 100]), a: r.pick([10, 20, 30]), b: r.pick([70, 80, 90]), i: r.pick([16, 20, 24, 32, 40]) }; while (q.B * (q.b - q.a) / 100 / (q.i * .24) > 14); return q; },
      make: q => {
        const E = q.B * (q.b - q.a) / 100, P = q.i * 240 / 1000, t = E / P, c = E * .14, slow = E / 1.44, B = f(q.B, 1), i = f(q.i, 1), d = Math.floor(c + 1e-6), ct = Math.round((c - d) * 100);
        return { ask: 'The battery of an electric car holds ' + B + ' kWh. You charge it from ' + q.a + '% to ' + q.b + '%, at 240 V with ' + i + ' A. How many hours does that take? (Assume that no energy is lost.)', ans: t, unit: 'h', hint: 'How many kWh have to go in? And what is the power of the charger, in kW?', traps: [[q.B / P, 'You don\u2019t fill the whole battery, only from ' + q.a + '% to ' + q.b + '%.'], [E / P / 1000, 'The power has to be in kilowatts: 1,000 W is 1 kW.'], [q.B * q.b / 100 / P, 'It does not start empty. ' + q.a + '% is already in there.'], [E * P, 'You multiplied. Time is energy divided by power.']],
          sketch: { w: 400, h: 200, still: 2.6, car: p => { p.ground(8, 392, 172).car(148, 171, 212).r4(330, 74, 38, 96).r4(338, 84, 22, 20, .8).t('240 V', 349, 56, { a: 'center', s: 18 }).t(i + ' A', 349, 128, { a: 'center', s: 13.5 }); },
            cable: (p, t) => { const c = I.smooth([[330, 116], [300, 158], [268, 160], [246, 134]]); p.add(c, 1.3); p.c('o'); for (let i = 0; i < 4; i++) { const k = c[Math.floor(((t * .5 + i / 4) % 1) * (c.length - 1))]; p.dot(k[0], k[1], 3); } p.c('k'); },
            bat: (p, t) => { const u = (q.a + (q.b - q.a) * loop(t, 6, 1.4)) / 100; p.r4(84, 18, 130, 38).r4(214, 28, 7, 18); p.c('g').shade(87, 21, Math.max(3, 124 * u), 32, 8).c('k').t(Math.round(u * 100) + '%', 240, 37, { s: 19 }); } },
          steps: [
            { say: 'You come home with your electric car. The battery is at ' + q.a + ' percent, and you want ' + q.b + ' percent for tomorrow. How long does it have to charge?', draw: ['car', 'cable', 'bat'], given: ['"battery:" ' + B + ' kWh', 'V = 240 V', 'I = ' + i + ' A'] },
            { ask: { q: 'How much energy has to go into the battery, in kilowatt hours?', ans: E, unit: 'kWh', hint: 'From ' + q.a + ' to ' + q.b + ' percent, that is ' + (q.b - q.a) + ' percent of ' + q.B + ' kilowatt hours.', word: I.n(E) + ' kilowatt hours', say: 'Right. ' + (q.b - q.a) + ' percent of ' + q.B + '.' } },
            { say: 'I write that down.', w: 'E = ' + f((q.b - q.a) / 100, 2) + ' * ' + B + ' kWh = ' + s(E, 3) + ' kWh' },
            { say: 'How fast does the charger bring energy? Power is current times voltage.', w: 'P = I V = (' + i + ' A)(240 V) = ' + f(P * 1000) + ' W = ' + f(P, 2) + ' kW' },
            { say: 'And energy is power times time. So the time is energy divided by power.', w: 't = [E | P]', c: 'b' },
            { say: I.n(E) + ' kilowatt hours, divided by ' + I.n(P) + ' kilowatts. It takes ' + I.n(t) + ' hours. So it is ready in the morning.', box: 't = [' + s(E, 3) + ' kWh | ' + f(P, 2) + ' kW] = ' + s(t, 3) + ' h', face: 'open' },
            { say: 'At 14 cents for a kilowatt hour, that costs ' + d + (d === 1 ? ' dollar' : ' dollars') + (ct ? ' and ' + ct + ' cents' : '') + '.', w: s(E, 3) + ' kWh * $0.14/kWh = $' + f(c, 2) },
            { say: 'And on a normal outlet, with 120 volts and 12 amps? That is only 1.44 kilowatts. The car would be plugged in for ' + Math.round(slow) + ' hours.', note: '[' + s(E, 3) + ' kWh | 1.44 kW] ~= ' + Math.round(slow) + ' h' }
          ] };
      } },

    { id: 'led', stop: 'series', level: 2, title: 'Save the LED', v: { V: 12, L: 2, i: 20 },
      own: r => { const [V, l, i] = r.pick([[12, 3, 20], [12, 3.2, 20], [9, 2, 20], [9, 3, 15], [5, 2, 15], [5, 3, 10], [12, 2, 10], [24, 2, 20], [6, 2, 20], [24, 3.2, 20]]); return { V, L: l, i }; },
      make: q => {
        const v = q.V - q.L, R = v / (q.i / 1000), V = f(q.V, 1), l = f(q.L, 1), bad = q.V / (q.i / 1000), C = [[330, 50], [330, 166], [40, 166], [40, 50]];
        return { ask: 'An LED needs ' + l + ' V and a current of ' + q.i + ' mA. You want to connect it to ' + V + ' V. What resistor do you have to put in series with it?', ans: R, unit: '\u03a9', hint: 'In series, the parts share the voltage. How many volts are left for the resistor?', traps: [[bad, 'You gave all of the voltage to the resistor. The LED takes ' + l + ' V of it.'], [q.L / (q.i / 1000), 'You took the voltage of the LED. The resistor gets the rest.'], [v / q.i, 'The current has to be in amps: ' + q.i + ' mA is ' + f(q.i / 1000, 3) + ' A.']],
          sketch: { w: 400, h: 205, still: .5, wires: p => { p.pl([[40, 98], [40, 50], [92, 50]]).pl([[182, 50], [330, 50], [330, 88]]).pl([[330, 132], [330, 166], [40, 166], [40, 108]]).cell(40, 103, {}).t(V + ' V', 66, 104, { s: 19 }).t('+', 22, 88, { a: 'center', s: 18 }); },
            res: p => { p.zig(92, 50, 182, 50, 5, 11).c('b').t('R = ?', 137, 82, { a: 'center' }).c('k'); }, led: (p, t) => { p.pl([[312, 90], [348, 90], [330, 122]], true).l(312, 124, 348, 124, 1.3).l(330, 88, 330, 90).l(330, 124, 330, 132).t('"LED"', 294, 108, { a: 'right', s: 18 }).t(l + ' V', 294, 128, { a: 'right', s: 18 }); p.c('r'); const g = t ? 1 + .12 * Math.sin(t * 8) : 1; [[354, 92, .5], [358, 108, 0], [352, 124, -.5]].forEach(([x, y, a]) => p.l(x, y, x + 20 * g, y - 10 * a * 2 * g, 1.1)); p.c('k'); },
            flow: (p, t) => run(p, C, t, 42, 11), share: p => { p.c('g').dim(92, 26, 182, 26, '').t(f(v, 1) + ' V', 137, 11, { a: 'center', s: 19 }).c('k'); } },
          steps: [
            { say: 'You want to light up a small LED. It needs only ' + I.n(q.L) + ' volts, and ' + q.i + ' milliamps. But your battery has ' + q.V + ' volts. If you connect it directly, it dies in a flash. So we need a resistor that protects it.', draw: ['wires', 'res', 'led'] },
            { say: 'Easy, you may think. Ohm\u2019s law: ' + q.V + ' volts, divided by ' + I.n(q.i / 1000) + ' amps. That makes ' + f(bad) + ' ohms.', w: 'R = [' + V + ' V | ' + f(q.i / 1000, 3) + ' A] = ' + f(bad) + ' #O', id: 'bad' },
            { ask: { q: 'I made a mistake on purpose. What did I forget?', a: 1, options: [['The milliamps', 'I did change them to amps. ' + q.i + ' milliamps is ' + I.n(q.i / 1000) + ' amps.'], ['That the LED takes some of the volts', 'Exactly. The resistor and the LED are in series, one after the other. So they share the voltage.'], ['That the LED takes some of the current', 'In series, the same current runs through every part. Nothing gets used up.']] } },
            { say: 'In series, the voltages add up to the voltage of the battery. The LED takes ' + I.n(q.L) + ' volts. So for the resistor, ' + I.n(v) + ' volts are left.', strike: 'bad', draw: 'share', w: 'V_R = ' + V + ' V - ' + l + ' V = ' + f(v, 1) + ' V' },
            { say: 'And the current is the same in both of them: ' + q.i + ' milliamps.', draw: 'flow', w: 'R = [V_R | I]', c: 'b' },
            { say: 'Now Ohm\u2019s law, only for the resistor. ' + I.n(R) + ' ohms.', box: 'R = [' + f(v, 1) + ' V | ' + f(q.i / 1000, 3) + ' A] = ' + s(R, 3) + ' #O', face: 'open' },
            { say: 'In the store, take the next bigger one that they have. A little less current does not hurt the LED. Too much current does.', note: '"always for one part: its own V, its own R"' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'mixed', stop: 'parallel', level: 3, title: 'Three resistors, one battery', v: { a: 6, b: 12, c: 4, V: 18 },
      own: r => { const [a, b, c, V] = r.pick([[5, 20, 5, 18], [2, 6, 3, 12], [8, 12, 6, 24], [4, 30, 6, 18], [10, 60, 12, 60], [3, 18, 9, 27], [6, 6, 3, 24], [7, 20, 5, 22], [1, 10, 15, 14]]); return { a, b, c, V }; },
      make: q => {
        const p2 = q.b * q.c / (q.b + q.c), R = q.a + p2, i = q.V / R, v1 = i * q.a, v2 = q.V - v1, ic = v2 / q.c, ib = v2 / q.b, n = x => s(x, 3), n3 = n;
        const loopB = [[44, 40], [44, 174], [360, 174], [360, 107], [360, 66], [226, 66], [226, 107], [204, 107], [204, 40]], loopC = [[44, 40], [44, 174], [360, 174], [360, 107], [360, 148], [226, 148], [226, 107], [204, 107], [204, 40]];
        return { ask: 'A resistor of ' + n(q.a) + ' \u03a9 is in series with two others that are in parallel: ' + n(q.b) + ' \u03a9 and ' + n(q.c) + ' \u03a9. A battery of ' + n(q.V) + ' V feeds the circuit. How big is the current through the ' + n(q.c) + ' \u03a9 resistor?', ans: ic, unit: 'A', hint: 'Replace the two parallel ones with one resistor. Find the current of the battery. Then see how many volts are left for the pair.', traps: [[i, 'That is the current of the battery. In front of the pair it splits up.'], [q.V / q.c, 'This resistor does not get the full voltage. The first resistor takes some of it.'], [ib, 'That is the current through the ' + n(q.b) + ' \u03a9 resistor.'], [i / 2, 'It splits up, but not in half. More current takes the easier path.']].filter((z, k, l) => Math.abs(z[0] - ic) > .03 * ic && l.every((y, j) => j >= k || Math.abs(y[0] - z[0]) > .01 * z[0])),
          sketch: { w: 400, h: 205, still: .6, circuit: p => { p.pl([[44, 100], [44, 40], [84, 40]]).zig(84, 40, 158, 40, 4, 10).pl([[158, 40], [204, 40], [204, 107], [226, 107]]).pl([[260, 66], [226, 66], [226, 148], [260, 148]]).zig(260, 66, 326, 66, 4, 10).zig(260, 148, 326, 148, 4, 10).pl([[326, 66], [360, 66], [360, 148], [326, 148]]).pl([[360, 107], [384, 107], [384, 186], [44, 186], [44, 110]]).cell(44, 105, {}).t(n(q.V) + ' V', 66, 106, { s: 18 }).t(n(q.a) + ' #O', 121, 66, { a: 'center', s: 18 }).t(n(q.b) + ' #O', 293, 44, { a: 'center', s: 18 }).t(n(q.c) + ' #O', 293, 126, { a: 'center', s: 18 }); },
            flow: (p, t) => { const B = [[44, 186], [44, 40], [204, 40], [204, 107], [226, 107], [226, 66], [360, 66], [360, 107], [384, 107], [384, 186]], C = [[44, 186], [44, 40], [204, 40], [204, 107], [226, 107], [226, 148], [360, 148], [360, 107], [384, 107], [384, 186]]; run(p, B, t, 40, Math.max(3, Math.round(12 * ib / i)), 'g'); run(p, C, t + .25, 40, Math.max(3, Math.round(12 * ic / i)), 'o'); },
            pair: p => { p.c('r').add(I.smooth([[214, 107], [216, 40], [292, 26], [366, 42], [372, 107], [366, 162], [292, 172], [218, 160], [214, 107]]), .9).c('k'); } },
          steps: [
            { say: 'A circuit with three resistors. Two of them are side by side, or in parallel. And one is in series with this pair. How much current flows through the one at the bottom?', draw: ['circuit', 'flow'] },
            { say: 'That looks confusing. The trick is to make it simpler, step by step. I begin with the pair. From outside, the two act like one single resistor.', draw: 'pair', w: '[1 | R_p] = [1 | ' + n(q.b) + ' #O] + [1 | ' + n(q.c) + ' #O]' },
            { say: 'That gives ' + I.n(p2) + ' ohms. Less than either of them, because there are two paths.', w: 'R_p = [1 | [1 | ' + n(q.b) + ' #O] + [1 | ' + n(q.c) + ' #O]] = ' + n3(p2) + ' #O' },
            { say: 'Now it is simple: the first resistor, and then the pair. In series, resistances add up.', w: 'R = ' + n(q.a) + ' #O + ' + n3(p2) + ' #O = ' + n3(R) + ' #O' },
            { say: 'So the battery gives ' + I.n(i) + (i === 1 ? ' amp.' : ' amps.'), w: 'I = [' + n(q.V) + ' V | ' + n3(R) + ' #O] = ' + n3(i) + ' A' },
            { ask: { q: 'The first resistor takes its share of the voltage. How many volts are left for the pair?', ans: v2, unit: 'V', hint: 'The first resistor takes current times resistance: ' + I.n(i) + ' times ' + q.a + '. Subtract that from ' + q.V + ' volts.', word: I.n(v2) + ' volts', say: 'Right.' } },
            { say: 'I write that down. The first one takes ' + I.n(v1) + ' volts, and the pair gets the rest.', w: 'V_p = ' + n(q.V) + ' V - (' + n3(i) + ' A)(' + n(q.a) + ' #O) = ' + n3(v2) + ' V' },
            { say: 'In parallel, both get this same voltage. So Ohm\u2019s law gives the current through the ' + q.c + ' ohms: ' + I.n(ic) + (ic === 1 ? ' amp.' : ' amps.'), box: 'I = [' + n3(v2) + ' V | ' + n(q.c) + ' #O] = ' + n3(ic) + ' A', face: 'open' },
            { say: 'Always check at the end. The other one gets ' + I.n(ib) + (ib === 1 ? ' amp' : ' amps') + '. Together that is ' + I.n(i) + (i === 1 ? ' amp' : ' amps') + ', exactly what the battery gives.', note: n3(ic) + ' A + ' + n3(ib) + ' A ' + (Math.abs(+n3(ic) + +n3(ib) - +n3(i)) < 1e-9 ? '=' : '~=') + ' ' + n3(i) + ' A {g:#v}' }
          ] };
      } },

    { id: 'cord', stop: 'wire', level: 3, title: 'The cheap extension cord', v: { L: 30, A: 1.31, i: 12 },
      own: r => { let q; do q = { L: r.pick([15, 20, 25, 40]), A: r.pick([.82, 1.31, 2.08]), i: r.pick([8, 9, 10, 12]) }; while (q.i * 1.72e-8 * 2 * q.L / (q.A * 1e-6) < 4.2); return q; },
      make: q => {
        const R = 1.72e-8 * 2 * q.L / (q.A * 1e-6), V = q.i * R, P = q.i * q.i * R, R2 = 1.72e-8 * 2 * q.L / 3.31e-6, V2 = q.i * R2, a = f(q.A, 2), l = f(q.L, 1), i = s(q.i, 3), Rs = s(R, 3);
        return { ask: 'An extension cord is ' + l + ' m long. Its two copper wires have a cross section of ' + a + ' mm^{2} each. A saw draws ' + i + ' A through it. How many volts get lost in the cord? (Copper: \u03c1 = 1.72 \u00d7 10^{\u22128} \u03a9\u00b7m)', ans: V, unit: 'V', hint: 'The current goes there and back, so the wire is twice as long as the cord. First the resistance, *\u03c1L*/*A*. Then *V* = *IR*.', traps: [[V / 2, 'The current goes there and back. So count the length twice.'], [R, 'That is the resistance of the cord. Now find the lost voltage.'], [P, 'That is the power that heats the cord, in watts. The question asks for volts.'], [120 - V, 'That is what arrives at the saw. How much gets lost?']].filter(z => Math.abs(z[0] - V) > .03 * V),
          sketch: { w: 400, h: 205, still: .5, yard: p => { p.ground(8, 392, 182).pl([[8, 60], [70, 24], [96, 40]]).l(84, 34, 84, 182, 1.2).r4(62, 104, 16, 24).dot(68, 113, 1.6).dot(73, 113, 1.6).dot(68, 121, 1.6).dot(73, 121, 1.6).t('120 V', 42, 90, { a: 'center', s: 17 }); },
            cord: (p, t) => { const c = I.smooth([[80, 116], [104, 158], [150, 172], [190, 160], [226, 172], [268, 162], [300, 128]]); p.add(c, 1.7); const n = c.length - 1; p.c('o'); for (let k = 0; k < 7; k++) { const z = c[Math.floor(((t * .22 + k / 7) % 1) * n)]; p.dot(z[0], z[1] - 4, 2.7); } p.c('b'); for (let k = 0; k < 7; k++) { const z = c[Math.floor((1 - (t * .22 + k / 7) % 1) * n)]; p.dot(z[0], z[1] + 5, 2.7); } p.c('k'); },
            saw: (p, t) => { p.r4(262, 134, 122, 8).l(276, 142, 276, 181).l(370, 142, 370, 181); const a = t * 9; p.o(318, 126, 22); for (let k = 0; k < 9; k++) { const b = a + k * .698; p.l(318 + Math.cos(b) * 18, 126 + Math.sin(b) * 18, 318 + Math.cos(b + .16) * 24, 126 + Math.sin(b + .16) * 24, .7); } p.r4(296, 88, 44, 24).cv([[300, 88], [306, 74], [330, 74], [336, 88]]).man(366, 134, 80, { face: -1, arms: [30, 66] }); },
            size: p => { p.c('g').dim(94, 62, 292, 62, '').t(l + ' m', 193, 46, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'You want to saw some wood in the yard. The outlet is far away, so you buy the cheapest extension cord, ' + q.L + ' meters long. But the saw runs slowly, and the cord gets warm. What went wrong?', draw: ['yard', 'cord', 'saw', 'size'] },
            { say: 'The cord is a resistor, too. A long and thin one. This is the formula for a wire. Rho is a number for the metal, L is the length of the wire, and A is its cross section.', w: 'R = [#r L | A]', c: 'b' },
            { ask: { q: 'The cord is ' + q.L + ' meters long. How many meters of wire does the current go through?', a: 2, options: [[q.L + ' m', 'That is how it gets to the saw. How does it get back?'], [q.L / 2 + ' m', 'It goes through the whole cord. And then it also has to come back.'], [2 * q.L + ' m', 'Right. One wire there, and the other one back.']] } },
            { say: 'So the length counts twice. And the area has to be in square meters. One square millimeter is one millionth of a square meter.', given: ['#r = 1.72 * 10^{-8} #O#.m', 'L = 2 * ' + l + ' m = ' + f(2 * q.L, 1) + ' m', 'A = ' + a + ' mm^2 = ' + a + ' * 10^{-6} m^2'] },
            { say: 'That makes ' + I.n(R) + ' ohms. It sounds like nothing.', w: 'R = [(1.72 * 10^{-8} #O#.m)(' + f(2 * q.L, 1) + ' m) | ' + a + ' * 10^{-6} m^2] = ' + s(R, 4) + ' #O' },
            { say: 'But ' + q.i + ' amps have to go through. By Ohm\u2019s law, ' + I.n(V) + ' volts get lost on the way.', box: 'V = I R = (' + i + ' A)(' + s(R, 4) + ' #O) = ' + s(V, 3) + ' V', face: 'open' },
            { say: 'Of 120 volts, only ' + Math.round(120 - V) + ' reach the saw. The rest is lost in the cord. It heats the cord with ' + I.n(P, P < 100 ? 2 : 3) + ' watts.', w: 'P = I^2 R = (' + i + ' A)^2 (' + s(R, 4) + ' #O) = ' + s(P, 3) + ' W' },
            { say: 'And a thicker cord? A 12-gauge cord has wires with 3.31 square millimeters. It is just as long, but it loses only ' + I.n(V2, 2) + ' volts. That is the difference between a cheap cord and a good one.', note: '"12-gauge:" ' + s(V, 3) + ' V * [' + a + ' | 3.31] = ' + s(V2, 3) + ' V' }
          ] };
      } }
  ];
})();
