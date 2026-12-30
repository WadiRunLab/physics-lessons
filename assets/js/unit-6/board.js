/* Unit 6 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, lim = (v, a, b) => Math.max(a, Math.min(b, v)), W = 4186;

  L.boards['unit-6'] = [
    /* ---------- easy ---------- */
    { id: 'fever', stop: 'scale', level: 1, title: 'Is that a fever?', v: { F: 103 },
      own: r => ({ F: r.pick([99.5, 100.4, 101, 101.5, 102, 102.5, 104]) }),
      make: q => {
        const c = 5 / 9 * (q.F - 32), bad = 5 / 9 * q.F - 32, F = f(q.F, 1), C = f(c, 1), up = c - 37;
        return { ask: 'A nurse measures a temperature of ' + F + ' \u00b0F. What is that in \u00b0C?', ans: c, abs: .11, unit: '\u00b0C', hint: 'First subtract 32. Then multiply by 5/9.', traps: [[bad, 'You multiplied first. The parentheses come first: subtract 32.'], [9 / 5 * q.F + 32, 'That formula goes the other way, from \u00b0C to \u00b0F.'], [9 / 5 * (q.F - 32), 'The fraction is upside down. A Celsius degree is the bigger step, so the number must get smaller.'], [q.F - 32, 'That was the first step. Now multiply by 5/9.']],
          sketch: { w: 400, h: 215, still: 9, thermo: (p, t) => { const k = lim(t / 3, .02, 1), u = .18 + .66 * lim((c - 34) / 8, 0, 1) * k + .02; p.thermo(200, 206, 196, u); }, scales: p => { const Y = v => 176 - 142.7 * (.2 + .0825 * (v - 34)); [94, 98, 102, 106].forEach(v => { const y = Y((v - 32) * 5 / 9); p.l(180, y, 190, y).t(String(v), 174, y, { a: 'right', s: 17 }); }); [35, 37, 39, 41].forEach(v => { const y = Y(v); p.l(210, y, 220, y).t(String(v), 226, y, { s: 17 }); }); p.c('b').t('#oF', 150, 12, { a: 'center' }).t('#oC', 252, 12, { a: 'center' }).c('k'); },
            kid: p => { p.r4(24, 150, 104, 16).l(30, 166, 30, 190).l(122, 166, 122, 190).cv([[52, 150], [60, 134], [92, 130], [124, 136], [126, 150]]).o(40, 138, 11).l(33, 136, 38, 137, .8).l(41, 137, 46, 136, .8).arc(40, 146, 4, 3.6, 5.8, .7).c('r').wave(26, 56, 116, 2.4, 11).c('k'); }, nurse: p => { p.man(332, 202, 116, { face: -1, arms: [22, 74] }).c('r').l(322, 78, 342, 78, .9).l(332, 70, 332, 86, .9).c('k'); } },
          steps: [
            { say: 'A sick child. The nurse\u2019s thermometer shows ' + F + ' degrees Fahrenheit. But the parents come from Europe, and they only know Celsius. Is this a fever?', draw: ['kid', 'nurse', 'thermo'] },
            { say: 'The same temperature, on two scales. This is how you change Fahrenheit to Celsius.', draw: 'scales', w: 'T_C = [5 | 9] (T_F - 32)', c: 'b' },
            { ask: { q: 'What do I do first with the ' + F + '?', a: 1, options: [['Multiply by five ninths', 'Then I would get about ' + Math.round(bad) + ' degrees. That is the temperature of a room, not of a child. The parentheses come first.'], ['Subtract 32', 'Yes. The parentheses come first. On the Fahrenheit scale, water freezes at 32, and not at zero.'], ['Add 32', 'That belongs to the other direction, from Celsius to Fahrenheit.']] } },
            { say: F + ' minus 32 is ' + s(q.F - 32, 3) + '. That is how far we are above the freezing point.', w: F + ' - 32 = ' + f(q.F - 32, 1) },
            { say: 'A Celsius degree is a bigger step. So the number gets smaller: five ninths of it.', box: 'T_C = [5 | 9] (' + f(q.F - 32, 1) + ') #oC = ' + C + ' #oC', face: 'open' },
            { say: 'Normal is about 37. This child is ' + f(up, 1) + ' degrees above that. ' + (up > .9 ? 'So yes, that is a real fever.' : 'That is a little warm, but not a real fever yet.'), note: C + ' #oC - 37.0 #oC = ' + f(up, 1) + ' #oC' }
          ] };
      } },

    { id: 'eiffel', stop: 'expand', level: 1, title: 'The tower that grows', v: { a: -5, b: 35 },
      own: r => ({ a: r.pick([-12, -10, -8, 0, 5]), b: r.pick([25, 28, 30, 38, 40]) }),
      make: q => {
        const d = q.b - q.a, x = 12e-6 * 300 * d, X = s(x, 3), cm = s(x * 100, 2);
        return { ask: 'The iron frame of the Eiffel Tower is 300 m tall on a winter day at ' + f(q.a).replace('-', '\u2212') + ' \u00b0C. How much taller is it on a summer day at ' + q.b + ' \u00b0C, in cm? (Iron: \u03b1 = 12 \u00d7 10^{\u22126} per \u00b0C)', ans: x * 100, tol: Math.max(.02, 1.03 * Math.abs(cm / x / 100 - 1)), unit: 'cm', hint: 'Find the change in temperature. Then multiply \u03b1, the height and this change.', traps: [[12e-6 * 300 * Math.abs(q.b + q.a) * 100, q.a > 0 ? 'You added the two temperatures. The change is summer minus winter.' : 'Look at the change in temperature again. From below zero up to ' + q.b + ' \u00b0C is more than ' + q.b + ' degrees.'], [12e-6 * 300 * q.b * 100, 'You took only the summer temperature. The change counts.'], [x, 'That is in meters. The question asks for centimeters.']].filter(z => Math.abs(z[0] - x * 100) > .025 * x * 100),
          sketch: { w: 400, h: 230, still: 5, ground: p => { p.ground(60, 272, 214).t('"growth not to scale"', 338, 224, { a: 'center', s: 15 }); },
            tower: (p, t) => { const k = 1 + .085 * (.5 - .5 * Math.cos(t * .63)), h = 178 * k, Y = u => 214 - h * u; p.cv([[116, 214], [140, Y(.3)], [158, Y(.55)], [170, Y(.8)], [176, Y(1)]]).cv([[240, 214], [216, Y(.3)], [198, Y(.55)], [186, Y(.8)], [180, Y(1)]]).l(178, Y(1), 178, Y(1.05)).l(132, Y(.24), 224, Y(.24)).l(130, Y(.2), 226, Y(.2)).l(154, Y(.53), 202, Y(.53)).l(155, Y(.5), 201, Y(.5)).arc(178, 216, 40, Math.PI + .1, Math.PI * 2 - .1, 1, 34); p.l(137, Y(.24), 199, Y(.5), .6).l(219, Y(.24), 157, Y(.5), .6).l(160, Y(.53), 189, Y(.78), .6).l(196, Y(.53), 167, Y(.78), .6); },
            temp: (p, t) => { const k = .5 - .5 * Math.cos(t * .63); p.thermo(346, 176, 142, .12 + .76 * k).t(q.b + ' #oC', 362, 58, { s: 17 }).t(q.a + ' #oC', 362, 136, { s: 17 }); if (k > .5) p.sun(46, 44, 14); else { p.c('b'); [[30, 34], [58, 56], [38, 78]].forEach(([x, y]) => p.l(x - 6, y, x + 6, y).l(x - 3, y - 5, x + 3, y + 5).l(x + 3, y - 5, x - 3, y + 5)); p.c('k'); } }, high: p => { p.dim(92, 40, 92, 212, '300 m', { side: -1, s: 18 }); } },
          steps: [
            { say: 'The Eiffel Tower in Paris is made of iron, and it is 300 meters tall. In summer it is a little taller than in winter. How much?', draw: ['ground', 'tower', 'high', 'temp'] },
            { say: 'Iron gets longer when it gets warmer. How much longer depends on the metal, on the length, and on the change in temperature.', w: '#DL = #a L #DT', c: 'b' },
            { ask: { q: 'In winter it is ' + I.say(q.a) + ' degrees Celsius, in summer ' + q.b + '. How big is the change?', ans: d, unit: '\u00b0C', abs: .4, hint: q.a < 0 ? 'First from ' + I.say(q.a) + ' up to zero, and then from zero up to ' + q.b + '.' : 'Take the summer minus the winter.', word: d + ' degrees', say: q.a < 0 ? 'Right. ' + -q.a + ' degrees up to zero, and then another ' + q.b + '.' : 'Right.' } },
            { say: 'Now I put in the numbers. For iron, alpha is 12 millionths for each degree.', w: '#DL = (12 * 10^{-6} /#oC)(300 m)(' + d + ' #oC)' },
            { say: 'That gives ' + X + ' meters, or about ' + cm + ' centimeters.', box: '#DL = ' + X + ' m ~= ' + cm + ' cm', face: 'open' },
            { say: 'About as long as ' + (x < .1 ? 'your finger.' : x < .135 ? 'a soda can is tall.' : x < .16 ? 'a dollar bill.' : 'a new pencil.') + ' You can\u2019t see it, but it is there. And that is why long bridges have gaps, so that they have room to grow.', note: '"' + cm + ' cm on 300 m"' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'shower', stop: 'warm', level: 2, title: 'What does a shower cost?', v: { m: 60, a: 12, b: 40 },
      own: r => ({ m: r.pick([40, 50, 70, 80, 90, 100]), a: r.pick([8, 10, 12, 15]), b: r.pick([38, 40, 42]) }),
      make: q => {
        const d = q.b - q.a, Q = q.m * W * d, k = Q / 3.6e6, c = +s(k, 3) * .15, m = f(q.m, 1), a = f(q.a, 1), b = f(q.b, 1);
        return { ask: 'For a shower, an electric heater warms ' + m + ' kg of water from ' + a + ' \u00b0C to ' + b + ' \u00b0C. How many kilowatt-hours of energy does that take? (1 kWh is 3.60 \u00d7 10^{6} J)', ans: k, unit: 'kWh', hint: 'First the heat in joules, *Q* = *mc*\u0394*T* with *c* = 4186 J/(kg\u00b7\u00b0C). Then divide by 3.60 \u00d7 10^{6}.', traps: [[Q / 1e6, 'That is in megajoules. One kilowatt-hour is 3.60 megajoules.'], [q.m * W * q.b / 3.6e6, 'You took ' + q.b + ' degrees. The water starts at ' + q.a + ' \u00b0C, so take the change.'], [Q / 3.6e3 / 1e3 * 60, 'An hour has 3,600 seconds.']],
          sketch: { w: 400, h: 220, still: .4, room: p => { p.l(150, 212, 330, 212).pl([[172, 212], [172, 200], [310, 200], [310, 212]]).pl([[304, 200], [304, 22], [252, 22], [252, 36]]).pl([[232, 46], [238, 36], [266, 36], [272, 46]], true).r4(336, 60, 46, 92).t('"heater"', 359, 48, { a: 'center', s: 15 }).l(336, 140, 304, 140).c('r').zig(359, 74, 359, 138, 5, 8).c('k'); },
            rain: (p, t) => { p.c('b'); for (let i = 0; i < 16; i++) { const x = 236 + (i * 37) % 34, y = 52 + ((t * 150 + i * 47) % 144); if (y > 98 && Math.abs(x - 252) < 9 && y < 194) continue; p.l(x, y, x + (x - 252) * .05, Math.min(197, y + 9), .8); } p.c('k'); }, who: (p, t) => { p.man(252, 198, 104, { arms: [-20 - 100 * Math.max(0, Math.sin(t * 1.5)), 150 + 12 * Math.sin(t * 6)] }); },
            temps: p => { p.c('b').t(a + ' #oC "in"', 78, 96, { a: 'center' }).c('r').t(b + ' #oC "out"', 78, 128, { a: 'center' }).c('k').t(m + ' kg', 78, 160, { a: 'center' }); } },
          steps: [
            { say: 'A nice hot shower. ' + q.m + ' kilograms of water goes down the drain. An electric heater warms it from ' + q.a + ' to ' + q.b + ' degrees Celsius. How much energy is that, and what does it cost?', draw: ['room', 'rain', 'who', 'temps'] },
            { say: 'Heat is mass times specific heat times the change in temperature.', w: 'Q = m c #DT', c: 'b' },
            { say: 'The change is ' + d + ' degrees. Water takes 4,186 joules for each kilogram and each degree.', w: 'Q = (' + m + ' kg)(4,186 J/(kg#.#oC))(' + d + '.0 #oC) = ' + I.e(Q, 4) + ' J' },
            { ask: { q: 'My electric bill counts kilowatt hours. How do I get there from joules?', a: 2, options: [['Divide by 1,000', 'That gives kilojoules. A kilowatt hour is 1,000 watts for a whole hour.'], ['Multiply by 3.6 million', 'A kilowatt hour is much bigger than a joule. So the number has to get smaller.'], ['Divide by 3.6 million', 'Right. 1,000 joules in every second, for 3,600 seconds. That is one kilowatt hour.']] } },
            { say: 'So this shower takes ' + s(k, 3) + ' kilowatt hours.', box: 'Q = [' + I.e(Q, 4) + ' J | 3.60 * 10^6 J/kWh] = ' + s(k, 3) + ' kWh', face: 'open' },
            { say: 'Say one kilowatt hour costs 15 cents. Then the shower costs about ' + Math.round(c * 100) + ' cents.', w: s(k, 3) + ' * $0.15 = $' + f(c, 2) },
            { say: 'That sounds cheap. But one shower every day for a year makes about ' + Math.round(c * 365 / 5) * 5 + ' dollars. Half as long means half the price.', note: '365 * $' + f(c, 2) + ' ~= $' + Math.round(c * 365 / 5) * 5 }
          ] };
      } },

    { id: 'window', stop: 'travel', level: 2, title: 'One pane or two?', v: { A: 2, d: 12, D: 15 },
      own: r => ({ A: r.pick([1.2, 1.5, 1.8, 2.4, 3]), d: r.pick([10, 12, 14, 16]), D: r.pick([12, 14, 16, 18]) }),
      make: q => {
        const one = .84 * q.A * .5 / .004, P = .023 * q.A * q.D / (q.d / 1000), A = f(q.A, 2), n = one / P, P2 = s(P * 1.000001, 2);
        return { ask: 'A window has two panes with a layer of air between them. The area is ' + A + ' m^{2}, and the air is ' + q.d + '.0 mm thick. It is ' + q.D + '.0 \u00b0C warmer on one side of the air than on the other. How much heat goes through the air every second by conduction? (*k* of air: 0.023 W/(m\u00b7\u00b0C))', ans: P, tol: Math.max(.02, 1.03 * Math.abs(P2 / P - 1)), unit: 'W', hint: 'Use *kA*\u0394*T*/*d*, with the thickness in meters.', traps: [[P / 1000, 'The thickness has to be in meters: ' + q.d + ' mm is 0.0' + q.d + ' m.'], [.84 * q.A * q.D / (q.d / 1000), 'You took the *k* of glass. Here the heat has to cross air.'], [P * q.D, 'Take the temperature difference only once.']],
          sketch: { w: 400, h: 205, still: .5, single: p => { p.r4(78, 26, 12, 148).t('4.0 mm', 84, 192, { a: 'center', s: 17 }).c('s').l(81, 60, 87, 44, .7).l(81, 130, 87, 114, .7).c('k').t('"one pane"', 84, 9, { a: 'center', s: 17 }); },
            pair: p => { p.r4(258, 26, 9, 148).r4(304, 26, 9, 148).t('"air," ' + q.d + ' mm', 286, 192, { a: 'center', s: 17 }).t('"two panes"', 286, 9, { a: 'center', s: 17 }); }, sides: p => { p.c('r').t('"warm"', 28, 112, { a: 'center', s: 17 }).t('"warm"', 216, 99, { a: 'center', s: 17 }).c('b').t('"cold"', 138, 112, { a: 'center', s: 17 }).t('"cold"', 356, 99, { a: 'center', s: 17 }).c('k'); },
            heat: (p, t) => { p.c('r'); for (let i = 0; i < 5; i++) { const u = (t * .7 + i * .2) % 1, x = 34 + 88 * u; p.a(x, 42 + i * 28, x + 22, 42 + i * 28, { h: 7 }); } for (let i = 0; i < 2; i++) { const u = (t * .28 + i * .5) % 1, x = 212 + 124 * u; p.a(x, 68 + i * 62, x + 20, 68 + i * 62, { h: 7, w: .8 }); } p.c('k'); } },
          steps: [
            { say: 'Old windows have one pane of glass. New ones have two, with air in between. Does that really make a difference? Let\u2019s calculate both.', draw: ['single', 'pair', 'sides', 'heat'] },
            { say: 'Heat that goes through a layer every second: k times area times the temperature difference, over the thickness. k tells us how well a material conducts heat.', w: '[Q | t] = [k A #DT | d]', c: 'b' },
            { say: 'First the single pane, ' + q.A + ' square meters, 4 millimeters thick. For glass, k is 0.84. Glass conducts so well that its two sides differ by only half a degree. Still, ' + s(one, 3) + ' watts get out.', w: '[(0.84 W/(m#.#oC))(' + A + ' m^2)(0.50 #oC) | 0.0040 m] = ' + s(one, 3) + ' W' },
            { ask: { q: 'Now the two panes. What holds the heat back here?', a: 0, options: [['The air between the panes', 'Right. Glass conducts almost 40 times as well as air. The two panes only keep the air in place.'], ['The second pane of glass', 'Glass conducts heat well. A second pane alone would change little. Look at what is between them.'], ['The frame', 'Look at what is between the two panes.']] } },
            { say: 'So I use the k of air, 0.023, and the thickness of the air: ' + q.d + ' millimeters. And now almost all of the difference is across the air, ' + q.D + ' degrees Celsius.', given: ['k_{air} = 0.023 W/(m#.#oC)', 'd = ' + q.d + '.0 mm = ' + f(q.d / 1000, 4) + ' m', '#DT = ' + q.D + '.0 #oC'] },
            { say: 'That gives only about ' + P2 + ' watts.', box: '[(0.023 W/(m#.#oC))(' + A + ' m^2)(' + q.D + '.0 #oC) | ' + f(q.d / 1000, 4) + ' m] ~= ' + P2 + ' W', face: 'open' },
            { say: 'The single pane loses about ' + (n < 5 ? s(n, 2) : Math.round(n)) + ' times as much. In a real window, radiation also carries heat across the gap, so you save less than that. But you see why it is the air that keeps you warm. Just like in wool and in down.', note: '[' + s(one, 3) + ' W | ' + s(P, 3) + ' W] ~= ' + (n < 5 ? s(n, 2) : Math.round(n)) }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'furnace', stop: 'mix', level: 3, title: 'How hot is the furnace?', v: { m: .2, M: 1.5, a: 20, b: 31 },
      own: r => { let q, T; do { q = { m: r.pick([.15, .2, .25, .3]), M: r.pick([1, 1.2, 1.5, 2]), a: r.pick([18, 20, 22]) }; q.b = q.a + r.pick([8, 9, 10, 11, 12, 13, 14]); T = q.b + q.M * W * (q.b - q.a) / q.m / 452; } while (T < 450 || T > 1050); return q; },
      make: q => {
        const r = q.b - q.a, Q = q.M * W * r, d = Q / (q.m * 452), T = q.b + d, m = f(q.m, 3), M = f(q.M, 2);
        return { ask: 'A steel bolt with a mass of ' + m + ' kg lies in a furnace until it is as hot as the fire. Then it drops into ' + M + ' kg of water at ' + f(q.a, 1) + ' \u00b0C. In the end, both are at ' + f(q.b, 1) + ' \u00b0C. How hot was the furnace? (Steel: *c* = 452 J/(kg\u00b7\u00b0C))', ans: T, unit: '\u00b0C', hint: 'The heat that the water took up came from the bolt. How many degrees did the bolt lose? It ended at ' + f(q.b, 1) + ' \u00b0C.', traps: [[d, 'That is how much the bolt cooled down. It did not end at zero, but at ' + f(q.b, 1) + ' \u00b0C.'], [q.a + d, 'The bolt ended at the final temperature, ' + f(q.b, 1) + ' \u00b0C. Start from there.'], [q.M * r / q.m + q.b, 'You left out the specific heats. Water and steel are very different.']].filter(z => Math.abs(z[0] - T) > .012 * T), tol: .012,
          sketch: { w: 400, h: 215, still: .3, oven: p => { p.r4(18, 66, 124, 132).cv([[38, 178], [38, 116], [60, 94], [100, 94], [122, 116], [122, 178]]).l(38, 178, 122, 178).r4(56, 30, 44, 36); }, fire: (p, t) => { p.flame(60, 176, 46, t).flame(82, 176, 58, t + 1).flame(104, 176, 44, t + 2); },
            bucket: p => { p.pl([[256, 118], [268, 198], [352, 198], [364, 118]]).c('b').wave(259, 361, 134, 2, 25).c('k').cv([[256, 118], [276, 92], [344, 92], [364, 118]]); },
            bolt: (p, t) => { const k = t % 7, go = lim((k - 1.2) / 1.6, 0, 1), dn = lim((k - 2.8) / .7, 0, 1), x = 80 + 232 * go, y = 146 - 86 * Math.sin(Math.PI * Math.min(1, go * 1.0)) * .9 - 74 * go * (1 - dn) + 24 * dn, hot = k < 3.5; p.c(hot ? 'r' : 'k').r4(x - 14, y - 5, 20, 10).r4(x + 6, y - 9, 9, 18).c('k'); if (dn >= 1 && k < 6.4) { p.c('s'); [282, 312, 340].forEach((v, i) => p.cv([[v, 112], [v + 6 * Math.sin(k * 3 + i), 98], [v - 5 * Math.sin(k * 3 + i), 84], [v + 4, 70]], false, .8)); p.c('k'); } } },
          steps: [
            { say: 'A furnace is so hot that a normal thermometer would melt in it. So how do you measure its temperature? With a steel bolt and a bucket of water.', draw: ['oven', 'fire', 'bucket', 'bolt'] },
            { say: 'The bolt lies in the fire until it is just as hot. Then it goes into the water. The water warms up from ' + q.a + ' to ' + q.b + ' degrees Celsius.', given: ['"bolt:" m_1 = ' + m + ' kg', '"water:" m_2 = ' + M + ' kg', 'T_2 = ' + f(q.a, 1) + ' #oC', 'T = ' + f(q.b, 1) + ' #oC'] },
            { say: 'What the bolt gives off, the water takes up. If I know one, I know the other.', w: '"heat given off" = "heat taken up"', c: 'b' },
            { say: 'I know everything about the water. It got ' + r + ' degrees warmer. So it took up ' + f(Q) + ' joules.', w: 'Q = m_2 c_2 #DT_2 = (' + M + ' kg)(4,186 J/(kg#.#oC))(' + r + ' #oC) = ' + f(Q) + ' J' },
            { say: 'All of that came from the bolt. By how many degrees did the bolt cool down? Heat, divided by mass and specific heat of the steel.', w: '#DT_1 = [Q | m_1 c_1] = [' + f(Q) + ' J | (' + m + ' kg)(452 J/(kg#.#oC))] = ' + s(d, 3) + ' #oC' },
            { ask: { q: 'So the furnace was at ' + s(d, 3) + ' degrees. Right?', a: 1, options: [['Yes', 'Not quite. ' + s(d, 3) + ' degrees is how much the bolt lost. Where did it end?'], ['No, it was even hotter', 'Yes. The bolt did not cool down to zero. It ended at ' + q.b + ' degrees.'], ['No, it was less', s(d, 3) + ' degrees is how much the bolt lost. And at the end it was still warm.']] } },
            { say: 'So I add the temperature where it ended. The furnace was at ' + s(T, 3) + ' degrees.', box: 'T_1 = ' + f(q.b, 1) + ' #oC + ' + s(d, 3) + ' #oC = ' + s(T, 3) + ' #oC', face: 'open' },
            { say: 'This is only an estimate. A little water turns into steam, and hot steel needs more heat for each degree than cold steel. But with a bucket and a bolt, that is not bad.', note: '"only an estimate"' }
          ] };
      } },

    { id: 'steam', stop: 'melt', level: 3, title: 'The heat hidden in steam', v: { m: 5 },
      own: r => ({ m: r.pick([2, 3, 4, 6, 8, 10]) }),
      make: q => {
        const kg = q.m / 1000, A = kg * 2256000, B = kg * W * 63, Q = A + B, n = Q / B, g = f(q.m, q.m < 10 ? 2 : 1), K = f(kg, q.m < 10 ? 5 : 4);
        return { ask: g + ' g of steam at 100 \u00b0C touches your skin. The steam turns into water, and this water cools down to 37.0 \u00b0C. How much heat does your skin get, in kJ? (*L* = 2256 kJ/kg, *c* = 4186 J/(kg\u00b7\u00b0C))', ans: Q / 1000, unit: 'kJ', hint: 'Two things happen, one after the other: the steam turns into water, and then the water cools down.', traps: [[A / 1000, 'That is only the first part. The water then cools down from 100 \u00b0C to 37 \u00b0C.'], [B / 1000, 'That is only the cooling of the water. First the steam turns into water, and that gives off much more.'], [Q, 'That is in joules. The question asks for kilojoules.'], [A / 1000 + B, 'You added kilojoules and joules. Change ' + f(B) + ' J to ' + s(B / 1000, 3) + ' kJ first.']],
          sketch: { w: 400, h: 215, still: .6, stove: p => { p.l(40, 202, 250, 202, 1.6).pl([[74, 108], [80, 184], [206, 184], [212, 108]]).l(66, 108, 220, 108, 1.4).l(74, 128, 48, 124).l(212, 128, 238, 124).c('b').wave(77, 209, 130, 2.2, 22).c('k'); }, fire: (p, t) => { p.flame(116, 202, 17, t).flame(144, 202, 19, t + 1).flame(172, 202, 17, t + 2); },
            lid: (p, t) => { const a = -.36 - .04 * Math.sin(t * 7); p.at(72, 104, z => { z.cv([[0, 0], [30, -12], [74, -17], [118, -12], [148, 0]]).l(0, 0, 148, 0).l(74, -17, 74, -24, 2).l(66, -26, 82, -26, 1.4); }, a); },
            cloud: (p, t) => { p.c('s'); [0, 1, 2, 3].forEach(i => { const u = (t * .45 + i * .25) % 1, x = 196 + i * 13 + 26 * u, y = 100 - 78 * u; p.cv([[x, y + 14], [x + 7 * Math.sin(t * 3 + i), y + 4], [x - 6 * Math.sin(t * 3 + i), y - 6], [x + 5, y - 16]], false, 1); }); p.c('k'); },
            two: p => { p.c('r').t('"steam 100"#oC', 330, 34, { a: 'center', s: 18 }).a(330, 48, 330, 82, { h: 9 }).c('k').t('"water 100"#oC', 330, 98, { a: 'center', s: 18 }).a(330, 112, 330, 146, { h: 9 }).c('b').t('"water 37"#oC', 330, 162, { a: 'center', s: 18 }).c('k'); } },
          steps: [
            { say: 'Somebody lifts the lid of a pot, and hot steam hits their hand. Why is that so much worse than a splash of boiling water? Both are at 100 degrees Celsius.', draw: ['stove', 'fire', 'lid', 'cloud'] },
            { say: 'Follow the steam. On the cool skin it turns into water. That is the first step. Then this hot water cools down to the temperature of the body. That is the second step.', draw: 'two', given: ['m = ' + g + ' g = ' + K + ' kg'] },
            { say: 'First step. When steam turns into water, it gives back all the heat that was needed to boil the water. Mass times latent heat.', w: 'Q_1 = m L = (' + K + ' kg)(2,256 kJ/kg) = ' + s(A / 1000, 4) + ' kJ' },
            { say: 'Second step. The water cools down by 63 degrees.', w: 'Q_2 = m c #DT = (' + K + ' kg)(4,186 J/(kg#.#oC))(63.0 #oC) = ' + f(B) + ' J' },
            { ask: { q: 'Before I add them, what do I have to watch out for?', a: 0, options: [['One is in kilojoules, the other in joules', 'Right. Only the same units can be added. So the second one is ' + s(B / 1000, 3) + ' kilojoules.'], ['One of them needs a minus sign', 'In both steps, heat goes into the skin. So both are positive. Look at the units.'], ['Nothing', 'Look at the units once more.']] } },
            { say: 'Together, your skin gets ' + s(Q / 1000, 3) + ' kilojoules.', box: 'Q = ' + s(A / 1000, 4) + ' kJ + ' + s(B / 1000, 3) + ' kJ = ' + s(Q / 1000, 3) + ' kJ', face: 'open' },
            { say: 'And a splash of boiling water with the same mass? It has only the second step. So the steam brings almost ' + Math.ceil(n) + ' times as much heat.', note: '[' + s(Q / 1000, 3) + ' kJ | ' + s(B / 1000, 3) + ' kJ] ~= ' + s(n, 2) },
            { say: 'And that is why steam cooks vegetables so well. When it touches them, it turns back into water, and it leaves all of this heat behind.' }
          ] };
      } }
  ];
})();
