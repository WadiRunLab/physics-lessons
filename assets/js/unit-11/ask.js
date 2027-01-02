/* Raise your hand, Unit 11: Electric Circuits. Three questions that students often have, each one with two answers and a small question at the end. The form is explained in unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, TAU = Math.PI * 2, part = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; L.raises = L.raises || {};
  /* begins s seconds after its sentence, when the circuit is drawn. x, y: a place on the wire */
  const after = (s, x, y, f) => (p, t) => { p.dot(x, y, .1); if (t > s) f(p, t); };
  /* a place on a way of straight pieces, s from its beginning, and how long the way is */
  const len = w => w.reduce((n, q, i) => i ? n + Math.hypot(q[0] - w[i - 1][0], q[1] - w[i - 1][1]) : 0, 0);
  const go = (w, s) => { for (let i = 1; i < w.length; i++) { const [a, b] = w[i - 1], [c, d] = w[i], n = Math.hypot(c - a, d - b); if (s <= n || i === w.length - 1) return [a + (c - a) * s / n, b + (d - b) * s / n]; s -= n; } };
  /* light around a lamp */
  const glow = (p, x, y, r, t) => { p.c('o'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, q = r + 9 + 2 * Math.sin(t * 2.2 + i * 2), c = Math.cos(a), s = Math.sin(a); p.l(x + c * q, y + s * q, x + c * (q + r * .42), y + s * (q + r * .42), 1.1); } p.c('k'); };

  /* ---------- 1: nothing gets used up but energy ---------- the electrons leave the battery at minus, on its left side */
  const LOOP = [[294, 290], [70, 290], [70, 92], [530, 92], [530, 290], [306, 290]], ALL = len(LOOP), BULB = 224 + 198 + 230;
  const same = [
    { say: 'No. Electrons go into the bulb on one side, and just as many come out on the other side.', at: [0, .44], draw: p => p.pl([[294, 290], [70, 290], [70, 92], [264, 92]]).pl([[336, 92], [530, 92], [530, 290], [306, 290]]).cell(300, 290, { flat: 1 }).o(300, 92, 36, 1.2).zig(264, 92, 336, 92, 4, 9).c('b').t('"electrons"', 92, 254, { s: 34 }).c('k'), live: (p, t) => { for (let i = 0; i < 20; i++) { const s = (t * 42 + i * ALL / 20) % ALL, [x, y] = go(LOOP, s); p.c('o'); if (s < BULB) p.o(x, y, 11, .9); p.c('b').dot(x, y, 6); } p.c('k'); } },
    { say: 'I can measure it. There are 0.3 amps before the bulb, and 0.3 amps after it.', at: [.1, .95], draw: p => [170, 430].forEach(x => p.o(x, 92, 23, 1.2).t('"A"', x, 92, { s: 32, a: 'center' }).c('r').t('0.300 A', x, 40, { s: 36, a: 'center' }).c('k')) },
    { say: 'What the bulb takes is energy. It turns this energy into light and heat.', at: [0, .6], draw: p => p.c('o').t('"takes energy,"', 300, 168, { s: 38, a: 'center' }).c('b').t('"not electrons"', 300, 212, { s: 38, a: 'center' }).c('k'), live: (p, t) => glow(p, 300, 92, 36, t) },
    { say: 'The electrons go back to the battery. There they get new energy for the next round.', at: [.45, .95], draw: p => p.c('o').t('"new energy"', 300, 334, { s: 36, a: 'center' }).c('k') }
  ];
  /* a hill: the slope at the place x, and the cable of the lift above it */
  const SL = [[28, 326], [110, 318], [220, 288], [330, 238], [430, 190], [520, 160], [580, 154]], HILL = I.smooth(SL), slope = x => { const i = Math.max(1, HILL.findIndex(q => q[0] >= x)), [a, b] = HILL[i - 1], [c, d] = HILL[i]; return b + (d - b) * (x - a) / (c - a); }, rope = x => 168 - (x - 56) * .272;
  const rider = (p, x, y, left, a) => p.at(x, y, z => { z.w(.66).oryx(0, 0, .43, { left }).w(1); if (left) z.c('o').l(-24, 2, 24, 2, 1.7).c('k'); }, a || 0);
  const skis = [
    { say: 'Think of a ski hill with a lift. The lift is the battery. It brings everybody up.', at: [0, .52], draw: p => p.cv(SL, false, 1.6).l(56, rope(56), 528, rope(528), .9).l(142, rope(142), 142, slope(142), 1.2).l(412, rope(412), 412, slope(412), 1.2).o(56, rope(56), 11).o(528, rope(528), 11).c('b').t('"lift = battery"', 24, 40, { s: 40 }).c('k'), live: (p, t) => { for (let i = 0; i < 8; i++) { const u = (t * .05 + i / 8) % 1; if (u < .5) { /* the basket comes down to the snow at both ends */ const x = 78 + 428 * u * 2, k = 1 - part(u, 0, .07) + part(u, .43, .5), y = (rope(x) + 56) * (1 - k) + (slope(x) - 4) * k; p.l(x - 21, rope(x), x - 21, y + 2, .8).l(x - 24, y + 2, x + 24, y + 2, 1.3); rider(p, x + 1, y); } else { const x = 506 - 428 * (u - .5) * 2; rider(p, x, slope(x) - 4, true, Math.atan2(slope(x + 12) - slope(x - 12), 24)); } } } },
    { say: 'The way down is the bulb. That is where the fun is.', at: [0, .6], draw: p => p.c('o').t('"slope = bulb"', 378, 250, { s: 38 }).c('k') },
    { say: 'I count them at the bottom, and nobody is missing. Only their height is used up.', at: [.2, .95], draw: p => p.t('"nobody is lost"', 342, 294, { s: 36 }) },
    { say: 'It is the same with the electrons. All of them come back to the battery. What they leave behind is energy.', at: [.65, .97], draw: p => p.c('r').t('"used up: energy"', 306, 336, { s: 36 }).c('k') }
  ];

  /* ---------- 2: side by side ---------- */
  const ONE = [[84, 146], [84, 66], [254, 66], [254, 244], [84, 244], [84, 158]], TWO = [[72, 146], [72, 54], [436, 54], [436, 256], [72, 256], [72, 158]];
  const stream = (p, w, t, c) => { const n = Math.round(len(w) / 46), a = len(w); p.c(c); for (let i = 0; i < n; i++) { const [x, y] = go(w, (t * 46 + i * a / n) % a); p.dot(x, y, 5); } p.c('k'); };
  const amps = [
    { say: 'Resistance tells me how much current I get for my volts. Here 12 volts give me 2 amps. That makes 6 ohms.', at: [0, .97], first: 1, draw: p => p.pl([[78, 146], [78, 60], [260, 60], [260, 106]]).pl([[260, 198], [260, 250], [78, 250], [78, 158]]).cell(78, 152).zig(260, 106, 260, 198, 5, 12, 1.1).c('b').t('12.0 V', 104, 152, { s: 36 }).c('r').t('2.00 A', 282, 90, { s: 36 }).c('k').t('6.00 #O', 282, 152, { s: 36 }).t('R = [12.0 V | 2.00 A] = 6.00 #O', 18, 312, { s: 31 }), live: after(2.5, 78, 60, (p, t) => stream(p, ONE, t, 'o')) },
    { say: 'Now I add a second resistor beside the first one. It gets the same 12 volts, so it takes another 2 amps.', at: [0, .95], draw: p => p.pl([[260, 60], [430, 60], [430, 106]]).pl([[430, 198], [430, 250], [260, 250]]).zig(430, 106, 430, 198, 5, 12, 1.1).dot(260, 60, 4.5).dot(260, 250, 4.5).t('6.00 #O', 454, 152, { s: 36 }).c('r').t('2.00 A', 454, 90, { s: 36 }).c('k'), live: (p, t) => stream(p, TWO, t, 'g') },
    { say: 'The battery now gives 4 amps. 12 divided by 4 is 3. So the two together resist only half as much.', at: [.05, .75], draw: p => p.c('r').t('4.00 A', 168, 27, { s: 36, a: 'center' }).c('k').t('R_p = [12.0 V | 4.00 A] =  3.00 #O', 302, 312, { s: 31 }) },
    { say: 'More paths, more current. So the resistance has to be smaller.', at: [.4, .9], draw: p => p.c('g').w(1.2).r4(471, 289, 100, 46).w(1).c('k') }
  ];
  /* somebody drinks: x: the middle, y: the head, feet: the lower ends of the straws, k: how fast it flows out */
  const drinker = (p, x, y) => p.o(x, y, 30).dot(x - 10, y - 6, 3).dot(x + 10, y - 6, 3).l(x - 16, y - 13, x - 7, y - 16, .8).l(x + 16, y - 13, x + 7, y - 16, .8).o(x, y + 16, 4.5, .9).arc(x - 2, y - 34, 9, .4, 2.2, .8).arc(x + 6, y - 35, 9, .6, 2.4, .8);
  const glass = (p, x) => p.pl([[x - 46, 196], [x - 35, 300], [x + 35, 300], [x + 46, 196]], false, 1.2);
  const straws = (p, x, y, feet) => { p.c('o'); feet.forEach(f => [-4, 4].forEach(d => p.l(x + f * .35 + d, y + 22, x + f + d, 293, .8))); p.c('k'); };
  const milk = (p, x, y, feet, k, t) => { const q = t % 13, h = 88 - 2.9 * k * Math.min(q, 10.6) + (q > 10.6 ? 2.9 * k * 10.6 * (q - 10.6) / 2.4 : 0), top = 298 - h, w = 35 + 11 * (300 - top) / 104 - 2; p.c('v').wave(x - w, x + w, top, 1.8, 23, t * 1.5, 1.1); for (let y1 = 290; y1 > top + 9; y1 -= 14) { const u = 33 + 11 * (300 - y1) / 104 - 2; p.wave(x - u, x + u, y1, 1.6, 23, t * 1.5 + y1, .45); } const a = 293 - y - 22, v = 34 * k / feet.length; feet.forEach(f => { for (let s = (t * v) % 24; s < a; s += 24) p.dot(x + f - f * .65 * s / a, 293 - s, 2.6); }); p.c('k'); };
  const shake = [
    { say: 'Drink a milkshake through a straw. That is hard work. The straw is your resistance.', at: [0, .95], draw: p => { drinker(p, 92, 158); glass(p, 92); straws(p, 92, 158, [0]); p.c('b').t('R', 92, 334, { s: 42, a: 'center' }).c('k'); }, live: (p, t) => milk(p, 92, 158, [0], 1, t) },
    { say: 'Now put a second straw beside it. Each one is as narrow as before, but together they bring twice as much.', at: [0, .9], draw: p => { drinker(p, 276, 158); glass(p, 276); straws(p, 276, 158, [-14, 14]); p.c('b').t('#hR', 276, 334, { s: 42, a: 'center' }).c('k'); }, live: (p, t) => milk(p, 276, 158, [-14, 14], 2, t) },
    { say: 'Even a very thin second straw would help a little. One more path never makes it harder.', at: [.3, .95], draw: p => p.c('g').t('"more paths,"', 184, 44, { s: 38, a: 'center' }).t('"less resistance"', 184, 88, { s: 38, a: 'center' }).c('k') },
    { say: 'In a row, it is different. That makes one long straw, and now it is really hard work.', at: [0, .9], draw: p => { drinker(p, 486, 42); glass(p, 486); straws(p, 486, 42, [0]); p.c('b').t('2R', 486, 334, { s: 42, a: 'center' }).c('k'); }, live: (p, t) => milk(p, 486, 42, [0], .5, t) }
  ];

  /* ---------- 3: the power ---------- */
  const one = [
    { say: 'There is only one formula for the power. It is current times voltage.', at: [.15, .95], first: 1, draw: p => p.lamp(108, 46, 21).t('P = I V', 300, 46, { s: 58, a: 'center' }), live: after(2.2, 108, 46, (p, t) => glow(p, 108, 46, 21, t)) },
    { say: 'Sometimes I do not know the voltage. For a resistor, it is current times resistance, so I put that in.', at: [.1, .97], draw: p => p.a(244, 84, 186, 114, { h: 12 }).c('b').t('V = I R', 146, 148, { s: 40, a: 'center' }).c('k').t('P = I^2 R', 146, 236, { s: 50, a: 'center' }).c('g').w(1.2).r4(46, 198, 200, 76).w(1).c('k') },
    { say: 'Sometimes I do not know the current. It is voltage divided by resistance, so I put that in.', at: [.1, .97], draw: p => p.a(356, 84, 414, 110, { h: 12 }).c('b').t('I = [V | R]', 454, 148, { s: 38, a: 'center' }).c('k').t('P = [V^2 | R]', 454, 238, { s: 44, a: 'center' }).c('g').w(1.2).r4(354, 192, 200, 92).w(1).c('k') },
    { say: 'So look at what you know. That picks your formula.', at: [0, .8], draw: p => p.c('b').t('"What do I know?"', 300, 322, { s: 40, a: 'center' }).cv([[150, 346], [300, 342], [452, 347]]).c('k') }
  ];
  const RING = [[176, 74], [176, 36], [424, 36], [424, 128], [176, 128], [176, 86]];
  const three = [
    { say: 'Here is a lamp with 12 volts, 3 amps and 4 ohms. I try all three formulas on it.', at: [0, .7], first: 1, draw: p => p.pl([[176, 74], [176, 36], [424, 36], [424, 60]]).pl([[424, 104], [424, 128], [176, 128], [176, 86]]).cell(176, 80).lamp(424, 82, 22).c('b').t('12.0 V', 154, 82, { s: 36, a: 'right' }).c('r').t('3.00 A', 300, 66, { s: 36, a: 'center' }).a(262, 94, 338, 94, { h: 12 }).c('k').t('4.00 #O', 486, 82, { s: 36 }), live: after(2.5, 176, 36, (p, t) => { p.c('o'); for (let i = 0; i < 12; i++) { const a = len(RING), [x, y] = go(RING, (t * 48 + i * a / 12) % a); p.dot(x, y, 4.6); } p.c('k'); glow(p, 424, 82, 22, t); }) },
    { say: '3 times 12 is 36. 3 times 3 times 4 is 36. And 12 times 12, divided by 4, is 36, too.', at: [0, .97], draw: p => p.t('I V = 3.00 A * 12.0 V = 36.0 W', 40, 180, { s: 34 }).t('I^2 R = (3.00 A)^2 * 4.00 #O = 36.0 W', 40, 236, { s: 34 }).t('[V^2 | R] = [(12.0 V)^2 | 4.00 #O] = 36.0 W', 40, 312, { s: 34 }) },
    { say: 'So there is no wrong one. Take the one that fits the numbers you have.', at: [0, .4], draw: p => p.c('g').t('#v', 560, 180, { s: 40, a: 'center' }).t('#v', 560, 236, { s: 40, a: 'center' }).t('#v', 560, 312, { s: 40, a: 'center' }).c('k') },
    { say: 'Only one thing matters. All the numbers have to belong to the same lamp.', at: [.5, .97], draw: p => p.c('g').w(1.2).o(424, 82, 51).w(1).c('k') }
  ];

  L.raises['unit-11'] = [
    { id: 'usedup', q: 'Does the bulb use up the current?', ways: [same, skis], check: { q: 'A bulb glows. What happens to the electrons that go into it?', a: [['They go back to the battery', 'Exactly. They go all the way around, and the battery gives them new energy.'], ['They turn into light', 'The light takes their energy, not the electrons themselves.'], ['They stay in the bulb', 'Then the bulb would fill up. But just as many electrons leave as come in.']] } },
    { id: 'parallel', q: 'In parallel, why does the resistance get smaller?', ways: [amps, shake], check: { q: 'Three resistors of 6.00 \u03a9 are side by side. How big is their resistance together?', a: [['2.00 \u03a9', 'Exactly. Three paths let three times the current through.'], ['18.0 \u03a9', 'That is right for a row. Side by side, there are more paths.'], ['6.00 \u03a9', 'With three paths, more current flows. So the resistance has to get smaller.']] } },
    { id: 'power', q: 'Which formula do I use for the power?', ways: [one, three], check: { q: 'A small heater has 6.00 \u03a9 and runs on 12.0 V. How big is its power?', a: [['24.0 W', 'Exactly. You know the volts and the ohms, so it is 12 times 12, divided by 6.'], ['2.00 W', 'That is the current, 2 amps. Now multiply it by the 12 volts.'], ['72.0 W', 'You multiplied volts and ohms. None of the formulas does that.']] } }
  ];
})();
