/* Raise your hand, Unit 7: Gases and Thermodynamics. Three questions that students often have, each with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, { PI } = Math, ease = u => u * u * (3 - 2 * u), part = x => x - Math.floor(x); L.raises = L.raises || {};

  /* n molecules that fly around between x0, y0 and x1, y1 and bounce off the walls. s: how far they have come */
  const tri = x => { const u = x - 2 * Math.floor(x / 2); return u < 1 ? u : 2 - u; };
  const gas = (p, x0, x1, y0, y1, n, s) => { for (let i = 0; i < n; i++) p.dot(x0 + (x1 - x0) * tri(s * (.46 + .11 * (i % 4)) + i * .77), y0 + (y1 - y0) * tri(s * (.58 + .09 * (i % 5)) + i * i * .37 + .2), 3.2); };

  /* ---------- 1: kelvins ---------- the pressure of a gas in a closed jar against its temperature in degrees Celsius */
  const X = T => 470 + .8 * T, Y = T => 202 - .42 * (T + 273);
  const zero = [
    { say: 'A gas pushes because its molecules fly around. At zero degrees Celsius, they still fly very fast.', at: [0, .9], first: 1, draw: p => p.pl([[30, 52], [30, 202], [162, 202], [162, 52]]).r4(24, 38, 144, 14).t('0 #oC', 96, 234, { s: 34, a: 'center' }), live: (p, t) => { p.c('b'); gas(p, 40, 152, 62, 192, 9, t * 1.25); } },
    { say: 'When I cool the jar, the pressure falls along a straight line. It would be zero at minus 273 degrees.', at: [0, .96], draw: p => p.a(236, 202, 592, 202, { h: 14 }).a(X(-273), 216, X(-273), 24, { h: 14 }).c('r').w(1.6).l(X(130), Y(130), X(-110), Y(-110)).w(1).c('k').t('"pressure" P', 270, 36, { s: 36 }).l(X(0), 195, X(0), 209).c('r').w(1.3).dash(X(-118), Y(-118), X(-273), Y(-273), 17).w(1).c('b').t('-273', X(-273) + 2, 236, { s: 32, a: 'center' }).t('0', X(0), 236, { s: 32, a: 'center' }).t('#oC', 560, 236, { s: 32, a: 'center' }) },
    { say: 'That is the real zero, and the kelvin scale starts there.', at: [0, .9], draw: p => p.c('g').t('0', X(-273), 280, { s: 36, a: 'center' }).w(1.1).o(X(-273), 281, 21).w(1).t('273', X(0), 280, { s: 36, a: 'center' }).t('K', 560, 280, { s: 36, a: 'center' }) },
    { say: 'So in kelvins, twice the temperature means twice the pressure. In Celsius, it does not.', at: [.18, .98], draw: p => p.t('2T', 290, 332, { s: 44 }).a(354, 334, 402, 334, { h: 14 }).t('2P', 424, 332, { s: 44 }).c('g').t('"in kelvins:"', 54, 332, { s: 40 }) }
  ];
  /* a table, 80 cm high, with a mug of 10 cm and a vase of 20 cm. 1 cm is 2.5 units */
  const table = [
    { say: 'A mug is 10 centimeters tall, a vase 20. They stand on a table. Is the top of the vase twice as high?', at: [0, .8], draw: p => { p.r4(168, 97, 26, 25).arc(195, 109, 7, -1.3, 1.3).c('b').t('10 cm', 176, 38, { s: 32, a: 'center' }).c('v').cv([[264, 72], [268, 84], [256, 101], [257, 114], [264, 122]]).cv([[284, 72], [280, 84], [292, 101], [291, 114], [284, 122]]).el(274, 72, 10, 2.6).c('b').t('20 cm', 276, 38, { s: 32, a: 'center' }).c('k').l(128, 124, 330, 124, 1.9).l(144, 126, 144, 322, 1.3).l(314, 126, 314, 322, 1.3).ground(16, 586, 323); }, live: (p, t) => { p.c('s'); [176, 187].forEach((x, i) => p.add(Array.from({ length: 10 }, (_, n) => [x + 2.6 * Math.sin(n * .8 - t * 2.1 + i * 2), 91 - n * 3.4]), .8)); } },
    { say: 'Measured from the table, yes. But measured from the floor, it is 90 and 100 centimeters.', at: [.4, .98], draw: p => p.c('g').dash(108, 97, 164, 97, 9).a(108, 320, 108, 98, { both: 1, h: 12, w: 1.2 }).t('90 cm', 96, 214, { s: 32, a: 'right' }).dash(288, 72, 352, 72, 9).a(352, 320, 352, 73, { both: 1, h: 12, w: 1.2 }).t('100 cm', 366, 214, { s: 32 }) },
    { say: 'Celsius is like the table. It starts at melting ice. Kelvin is like the floor, where nothing is lower.', at: [.02, .8], draw: p => p.c('b').t('0 #oC', 229, 152, { s: 38, a: 'center' }).c('g').t('0 K', 229, 296, { s: 38, a: 'center' }) },
    { say: 'Gases always count from the floor. For them, 20 degrees Celsius is only a little more than 10.', at: [0, .97], draw: p => p.c('g').t('"gases start here"', 480, 262, { s: 32, a: 'center' }).a(480, 282, 480, 317, { h: 13, w: 1.3 }).c('k').t('{b:10 #oC} = {g:283 K}', 386, 54, { s: 36 }).t('{b:20 #oC} = {g:293 K}', 386, 110, { s: 36 }) }
  ];

  /* ---------- 2: the engine and the cold side ---------- */
  /* one round of the piston: out while the gas is hot, then the gas is cooled, back, and then it is heated again. Gives how far out it is and how hot, 0..1. The third number grows faster while it is hot, for the molecules */
  const round = t => { const T = 7.4, n = Math.floor(t / T), u = t / T - n, d = u < .5 ? u - .32 : u - .82; return [u < .32 ? ease(u / .32) : u < .5 ? 1 : u < .82 ? 1 - ease((u - .5) / .32) : 0, u < .32 ? 1 : u < .5 ? 1 - d / .18 : u < .82 ? 0 : d / .18, T * (n + u) * .8 + T * .9 * (n * .5 + (u < .32 ? u : u < .5 ? .32 + d - d * d / .36 : u < .82 ? .41 : .41 + d * d / .36))]; };
  const mix = h => '#' + [[0x1d, 0xcf], [0x4f, 0x25], [0xd7, 0x31]].map(([a, b]) => Math.round(a + (b - a) * h).toString(16).padStart(2, '0')).join('');
  const back = [
    { say: 'Heat goes into the gas, and the gas pushes the piston out. That is the work we want.', at: [0, .95], first: 1, draw: p => p.w(1.3).pl([[330, 78], [44, 78], [44, 180], [330, 180]]).w(1).c('r').t('Q_h', 40, 226, { s: 42 }).a(106, 250, 106, 188, { h: 16, w: 1.7 }).c('g').a(352, 50, 452, 50, { h: 15, w: 1.6 }).t('"work" W', 468, 48, { s: 38 }), live: (p, t) => { const [o, h, s] = round(t), x = 150 + 150 * o; p.c(mix(h)); gas(p, 56, x - 12, 89, 169, 10, s); p.c('k').l(x, 82, x, 176, 2.6).l(x + 2, 129, x + 92, 129, 1.6).l(x + 92, 112, x + 92, 146, 1.6); } },
    { say: 'But the piston has to come back, so that the engine can start again.', at: [.1, .7], draw: p => p.a(452, 208, 352, 208, { h: 15, w: 1.4 }).t('"back"', 468, 206, { s: 38 }) },
    { say: 'If the gas stays hot, it pushes back just as hard. Then the way back costs all of the work.', at: [.04, .9], draw: p => p.c('r').t('"still hot:"', 276, 262, { s: 38 }).t('W - W = 0', 420, 262, { s: 38 }) },
    { say: 'So the gas has to be cooled first. This heat goes to the cold side, and I cannot use it.', at: [.14, .98], draw: p => p.c('b').a(184, 188, 184, 250, { h: 16, w: 1.7 }).t('Q_c', 202, 226, { s: 42 }).c('k').t('W = Q_h - Q_c', 300, 322, { s: 44, a: 'center' }).c('g').w(1.2).r4(166, 292, 268, 60).w(1) }
  ];
  /* a water wheel between two lakes. The heights are to scale: 600 K, 300 K and 0 K */
  const H = K => 326 - 260 * K / 600, W = { x: 224, y: 131, r: 54 };
  const wheel = [
    { say: 'Think of a water wheel. Water falls from the upper lake to the lower one, and turns the wheel.', at: [0, .9], first: 1, draw: p => { p.pl([[14, 46], [14, 106], [112, 106], [146, 75], [228, 75]], false, 1.3).pl([[172, 186], [192, 226], [374, 226], [402, 182]], false, 1.3).l(W.x, W.y, W.x - 20, 226, .8).l(W.x, W.y, W.x + 20, 226, .8); p.c('b').shade(16, 67, 98, 38, 9).shade(192, 197, 184, 28, 9); }, live: (p, t) => { const a = t * .7; p.c('k').o(W.x, W.y, W.r, 1.1).dot(W.x, W.y, 3); for (let i = 0; i < 8; i++) { const q = a + i * PI / 4, c = Math.cos(q), s = Math.sin(q); p.add([[W.x + 5 * c, W.y + 5 * s], [W.x + W.r * c, W.y + W.r * s]], .8).add([[W.x + W.r * c, W.y + W.r * s], [W.x + (W.r + 8) * c - 3 * s, W.y + (W.r + 8) * s + 3 * c]], 1.3); } p.c('b').wave(17, 232, H(600), 1.8, 24, -t * 2.4).wave(180, 396, H(300), 1.8, 24, -t * 2.4); for (let i = 0; i < 12; i++) { const q = -1.42 + 2.75 * part(t * .7 / 2.75 + i / 12), r = W.r + 10 + 3 * Math.sin(i * 5); p.dot(W.x + 8 + r * Math.cos(q), W.y + r * Math.sin(q), 2.4); } } },
    { say: 'But it has to flow on. If the water stayed in the wheel, the wheel would stop.', at: [0, .5], draw: p => p.c('b').a(316, 166, 404, 166, { h: 15, w: 1.6 }) },
    { say: 'It is the same with heat. Some of it has to flow on to the cold side, or the engine stops.', at: [.04, .8], draw: p => p.c('r').t('"hot"', 62, 34, { s: 38, a: 'center' }).c('b').t('"cold"', 284, 254, { s: 38, a: 'center' }) },
    { say: 'And the cold side is not at zero. From 600 down to 300 kelvins, even the best engine gets only half.', at: [0, .95], draw: p => p.c('s').dash(306, H(600), 432, H(600), 11).dash(408, H(300), 432, H(300), 11).c('k').a(446, H(0), 446, 24, { h: 14 }).l(437, H(600), 455, H(600)).l(437, H(300), 455, H(300)).l(437, H(0), 455, H(0)).t('0 K', 464, H(0), { s: 32 }).t('600 K', 464, H(600), { s: 32 }).t('300 K', 464, H(300), { s: 32 }).c('g').t('"work"', 476, H(450), { s: 36 }).c('b').t('"waste"', 476, H(150), { s: 36 }) }
  ];

  /* ---------- 3: the sign of the work ---------- */
  /* a cylinder that lies, its upper edge at y, with the piston at x. The blue arrow is the push of the gas. It points out, whichever way the piston moves */
  const lying = (p, x, y, t, c) => { p.c(c); gas(p, 36, x - 11, y + 11, y + 69, 7, t * 1.1); p.a(x + 9, y + 20, x + 61, y + 20, { h: 13, w: 1.5 }).c('k').l(x, y + 4, x, y + 76, 2.4).l(x + 2, y + 40, x + 138, y + 40, 1.5); };
  const pushes = [
    { say: 'W is the work that the gas does. So always ask who moves whom.', at: [0, .85], draw: p => p.t('W = "work that the gas does"', 300, 30, { s: 38, a: 'center' }) },
    { say: 'Here the gas pushes the piston out. It does work, so W is positive.', at: [0, .98], first: 1, draw: p => p.w(1.2).pl([[214, 70], [24, 70], [24, 150], [214, 150]]).w(1).l(224, 130, 402, 130).c('g').t('W > 0', 432, 90, { s: 46 }), live: (p, t) => { const x = 82 + 88 * ease(I.loop(t, 2.8, 1.3)); lying(p, x, 70, t, 'b'); p.c('o').car(x + 180, 130, 82).c('k'); } },
    { say: 'Here you push the piston in. The gas still pushes out, against the motion. So W is negative.', at: [0, .98], first: 1, draw: p => p.w(1.2).pl([[214, 204], [24, 204], [24, 284], [214, 284]]).w(1).l(224, 312, 402, 312).c('r').t('W < 0', 432, 224, { s: 46 }), live: (p, t) => { const u = I.loop(t, 2.8, 1.3), x = 170 - 88 * ease(u); lying(p, x, 204, t, 'b'); p.man(x + 138 + 30, 312, 97, { face: -1, arms: [80, 84], step: u < 1 ? .6 - t * 3.4 : .6 }); } },
    { say: 'Look at the volume. If it grows, W is positive. If it shrinks, W is negative.', at: [.05, .9], draw: p => p.t('V "grows"', 434, 142, { s: 36 }).t('V "shrinks"', 434, 276, { s: 36 }) }
  ];
  /* a wallet with two bills in it, its middle at x, y */
  const wallet = (p, x, y) => p.at(x, y, z => z.c('g').pl([[-66, -50], [-60, -76], [36, -71], [38, -50]], false, .9).pl([[-22, -75], [-16, -92], [72, -82], [68, -50]], false, .9).c('k').w(1.2).cv([[-84, -48], [0, -50], [84, -48], [97, -36], [98, 10], [97, 54], [84, 66], [0, 68], [-84, 66], [-97, 54], [-98, 10], [-97, -36]], true).w(1).cv([[97, -36], [62, -36], [46, -26], [44, -12], [48, 2], [62, 10], [98, 10]]).o(66, -13, 6));
  const coins = (p, x1, y1, x2, y2, t) => [0, 1, 2].forEach(i => { const u = part(t * .34 + i / 3); p.c('o').o(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 9, 1.1); });
  const bank = [
    { say: 'Think of a wallet. The internal energy U is the money in it.', at: [.1, .95], draw: p => { wallet(p, 290, 126); p.c('o').t('U', 258, 138, { s: 62, a: 'center' }); } },
    { say: 'Heat Q is money that comes in. Work W is what the gas spends when it pushes something away.', at: [0, .9], draw: p => p.c('r').t('Q', 78, 50, { s: 46, a: 'center' }).a(104, 60, 182, 92, { h: 16, w: 1.6 }).c('g').t('W', 520, 44, { s: 46, a: 'center' }).a(404, 76, 492, 54, { h: 16, w: 1.6 }).c('k').t('#DU = Q - W', 300, 242, { s: 46, a: 'center' }) },
    { say: 'Now no heat flows, but you squeeze the gas with 50 joules of work. This time you pay, so the gas spends minus 50.', at: [.04, .95], draw: p => p.c('b').a(568, 124, 404, 124, { h: 16, w: 1.6 }).t('W = -50.0 J', 494, 158, { s: 36, a: 'center' }), live: (p, t) => coins(p, 560, 100, 404, 100, t) },
    { say: 'Minus minus 50 is plus 50. The gas has more energy than before, and it gets warmer.', at: [0, .8], draw: p => p.t('#DU = 0 - (-50.0 J) = +50.0 J', 300, 316, { s: 40, a: 'center' }).c('g').w(1.2).r4(44, 286, 512, 62).w(1) }
  ];

  L.raises['unit-7'] = [
    { id: 'kelvin', q: 'Why does the temperature have to be in kelvin?', ways: [zero, table], check: { q: 'You warm up the air in a closed glass bottle. When does its pressure double?', a: [['From 200 K to 400 K', 'Exactly. In kelvins, twice as hot really means twice the pressure.'], ['From 30.0 \u00b0C to 60.0 \u00b0C', 'In kelvins, that is from 303 to 333. So the pressure grows by only about 10 percent.'], ['Both times', 'Only the first time. 60 degrees Celsius is not twice as hot as 30.']] } },
    { id: 'waste', q: 'Why can\u2019t an engine use all of the heat?', ways: [back, wheel], check: { q: 'A river cools a power plant. In winter, the river is colder. What does that change?', a: [['More heat becomes work', 'Exactly. The colder the cold side is, the less heat is wasted.'], ['Less heat becomes work', 'It is the other way around. Colder gas pushes back less, so the way back costs less work.'], ['Nothing', 'The fire is the same. But the cold side counts, too.']] } },
    { id: 'sign', q: 'When is the work of a gas negative?', ways: [pushes, bank], check: { q: 'You close an empty plastic bottle and squeeze it. What is the work of the air in it?', a: [['Negative', 'Exactly. You push the air together, so its work is negative.'], ['Positive', 'Your work is positive. But W is the work of the air, and the air gets squeezed.'], ['Zero', 'It is zero when the volume stays the same. But here it gets smaller.']] } }
  ];
})();
