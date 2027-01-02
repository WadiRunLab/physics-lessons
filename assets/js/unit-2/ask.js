/* Raise your hand, Unit 2: Motion Along a Line. Three questions that students often have. Each one has two answers, so that the professor can explain it another way, and a small question at the end.
   { id, q: the question, ways: [[step, ...], [step, ...]], check: { q, note, a: [[answer, what the professor says], ...] } }, the first answer is right.
   A step: { say: the sentence, at: [from, to] the part of the sentence in which the drawing appears, draw: p => what is written on the board, live: (p, t) => what keeps moving from then on, first: 1 when it moves from the beginning }. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, ease = u => u * u * (3 - 2 * u), loop = I.loop; L.raises = L.raises || {};

  /* ---------- 1: the minus sign ---------- */
  const X = m => 300 + 48 * m;
  const line = [
    { say: 'A minus sign does not mean that you did something wrong. It shows you a direction.', draw: p => p.t('{r:-}4.00 m', 300, 50, { s: 58, a: 'center' }) },
    { say: 'Here is a line. I decide that right is positive.', at: [0, .9], draw: p => { p.a(36, 236, 566, 236, { h: 15 }); [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].forEach(m => p.l(X(m), 229, X(m), 243)); p.t('0', X(0), 264, { s: 32, a: 'center' }).t('4', X(4), 264, { s: 32, a: 'center' }).t('-4', X(-4) - 6, 264, { s: 32, a: 'center' }).c('b').a(420, 186, 540, 186, { h: 15, w: 1.3 }).t('+', 480, 158, { s: 44, a: 'center' }); } },
    { say: 'Now an oryx walks 4 meters to the left. So its displacement is minus 4 meters.', at: [.5, .95], first: 1, draw: p => p.c('r').a(X(0), 300, X(-4) + 3, 300, { h: 16, w: 1.5 }).t('-4.00 m', X(-2), 330, { s: 36, a: 'center' }), live: (p, t) => { const u = Math.min(1, t / 3.4); p.oryx(X(0) - 192 * u, 228, .92, { left: true, step: u < 1 ? t * 7.4 : null }); } },
    { say: 'The 4 tells you how far. The minus tells you which way.', at: [.1, .95], draw: p => p.c('g').t('"how far"', 486, 50, { s: 34, a: 'center' }).a(424, 52, 400, 52, { h: 11 }).c('r').t('"which way"', 92, 50, { s: 34, a: 'center' }).a(178, 52, 202, 52, { h: 11 }) }
  ];
  const F = n => 32 + 50 * (3 - n); /* the upper edge of floor n */
  const lift = [
    { say: 'Think of an elevator. The ground floor is zero.', at: [0, .9], draw: p => { p.pl([[70, F(0) + 50], [70, 32], [236, 32], [236, F(0) + 50]]).l(70, 82, 236, 82).l(70, 132, 236, 132).l(70, 182, 236, 182).l(172, 32, 172, F(0) + 50); [3, 2, 1, 0].forEach(n => p.t(String(n), 120, F(n) + 25, { s: 34, a: 'center' })); p.ground(20, 69, 232, 14).ground(238, 292, 232, 14); } },
    { say: 'Floor minus 2 is a real floor, and nothing is wrong with it. It is just on the other side of zero.', at: [0, .4], draw: p => { p.l(70, 232, 236, 232).pl([[70, 232], [70, 332], [236, 332], [236, 232]]).l(70, 282, 236, 282).l(172, 232, 172, 332).t('-1', 118, F(-1) + 25, { s: 34, a: 'center' }).t('-2', 118, F(-2) + 25, { s: 34, a: 'center' }).c('r').w(1.2).el(119, F(-2) + 26, 38, 23).w(1); }, live: (p, t) => { const u = ease(Math.min(1, Math.max(0, t - .5) / 2.6)), y = F(0) + 5 + 100 * u; p.c('o').w(1.2).r4(180, y, 48, 40).w(1).l(204, y + 2, 204, y + 38, .7).c('s').l(204, 34, 204, y - 2, .7); } },
    { say: 'It is the same with motion. You choose where zero is, and you choose which way is positive.', at: [.25, .95], draw: p => p.t('"You choose:"', 326, 52, { s: 36 }).c('b').t('1. "where zero is"', 344, 106, { s: 34 }).t('2. "which way is" +', 344, 156, { s: 34 }) },
    { say: 'After that, the minus sign points the other way.', at: [.1, .9], draw: p => p.c('b').a(404, 268, 404, 206, { h: 15, w: 1.4 }).t('+', 440, 236, { s: 46, a: 'center' }).c('k').dot(404, 274, 5).c('r').a(404, 280, 404, 342, { h: 15, w: 1.4 }).t('-', 440, 312, { s: 46, a: 'center' }) }
  ];

  /* ---------- 2: where does 9.80 come from ---------- a fall of 3 s, to scale: 4.90 m, 19.6 m, 44.1 m */
  const Y = t => 26 + 302 * t * t / 9;
  const fall = [
    { say: 'Nobody invented that number. People measured it.', at: [0, .6], draw: p => p.t('g = 9.80 m/s^2', 474, 180, { s: 40, a: 'center' }) },
    { say: 'Drop a ball, and look at its speed after every second.', at: [0, .6], draw: p => { p.c('s').l(104, 14, 104, 346, .7).c('k'); [0, 1, 2, 3].forEach(t => p.o(104, Y(t), 10).t(t + ' s', 70, Y(t), { s: 29, a: 'right' })); }, live: (p, t) => { const u = loop(t, 3, 1.3) * 3; p.c('o').o(104, Y(u), 8).dot(104, Y(u), 7); } },
    { say: 'First 0, then 9.80, then 19.6, then 29.4 meters per second.', at: [.04, .96], draw: p => { p.c('b'); ['0', '9.80 m/s', '19.6 m/s', '29.4 m/s'].forEach((s, t) => p.t(s, 136, Y(t), { s: 32 })); } },
    { say: 'Every second it gains another 9.80 meters per second. That is where the number comes from.', at: [.02, .85], draw: p => { p.c('g'); [[0, 1], [1, 2], [2, 3]].forEach(([a, b]) => { const A = Y(a) + 3, B = Y(b) - 3, m = (A + B) / 2, d = Math.min(24, 8 + (B - A) * .2); p.cv([[276, A], [276 + d, m], [276, B]]).pl([[285, B - 7], [276, B], [287, B + 3]]).t('+ 9.80', 276 + d + 12, m, { s: 31 }); }); p.c('r').w(1.2).el(474, 181, 116, 37).w(1); } }
  ];
  const planets = [
    { say: 'Think of it as a number that belongs to our planet.', at: [0, .95], draw: p => p.c('b').o(112, 98, 66).cv([[66, 62], [82, 52], [104, 60], [98, 80], [110, 94], [92, 112], [78, 94], [60, 92]]).cv([[128, 50], [150, 58], [168, 84], [158, 104], [140, 96], [130, 74], [128, 50]]).cv([[112, 124], [132, 118], [146, 132], [132, 152], [118, 146], [112, 124]]).c('k').t('"Earth"', 112, 190, { s: 32, a: 'center' }).t('9.80 m/s^2', 112, 226, { s: 32, a: 'center' }) },
    { say: 'On the Moon it is only 1.62. There, the same ball gains speed much more slowly.', at: [0, .55], draw: p => p.c('s').o(372, 112, 34).o(362, 102, 7, .8).o(384, 120, 5, .8).o(374, 132, 4, .8).c('k').t('"Moon"', 372, 190, { s: 32, a: 'center' }).t('1.62 m/s^2', 372, 226, { s: 32, a: 'center' }).l(206, 164, 246, 164).l(428, 164, 468, 164), live: (p, t) => { /* both balls fall the same way. On the Moon it takes longer by the square root of 9.80 / 1.62 = 2.46 */ const q = t % 3.6, y = s => 32 + 122 * Math.min(1, Math.pow(q / s, 2)); [[226, y(1.2)], [448, y(1.2 * Math.sqrt(9.8 / 1.62))]].forEach(([x, h]) => p.c('o').o(x, h, 9).dot(x, h, 8)); } },
    { say: 'Even on the Earth it is not the same everywhere. At the equator it is 9.78, at the North Pole 9.83.', at: [.42, .96], draw: p => p.t('"equator"', 40, 286, { s: 32 }).t('9.78', 196, 286, { s: 32 }).t('"North Pole"', 40, 328, { s: 32 }).t('9.83', 196, 328, { s: 32 }) },
    { say: 'So we all use 9.80, and then we all get the same answers.', at: [.08, .8], draw: p => p.t('g = 9.80 m/s^2', 438, 308, { s: 38, a: 'center' }).c('g').w(1.2).r4(318, 278, 240, 60).w(1) }
  ];

  /* ---------- 3: which equation ---------- */
  const list = [
    { say: 'Do not start with the equations. Start with a list.', at: [.42, .96], draw: p => p.c('b').t('"I know"', 44, 36, { s: 38 }).cv([[42, 60], [90, 57], [148, 61]]).t('"I want"', 340, 36, { s: 38 }).cv([[338, 60], [390, 57], [446, 61]]).c('s').l(300, 16, 300, 214) },
    { say: 'A go-kart starts from rest. It speeds up with 3 meters per second squared, over 6 meters. How fast is it then?', at: [.04, .95], first: 1, draw: p => p.t('v_0 = 0', 48, 92, { s: 36 }).t('a = 3.00 m/s^2', 48, 142, { s: 36 }).t('#Dx = 6.00 m', 48, 192, { s: 36 }).t('v = ?', 344, 92, { s: 38 }), live: (p, t) => { const u = loop(t, 2, 1.1), x = 362 + 168 * u * u; p.l(330, 198, 578, 198); p.at(x, 196, z => { z.c('o').cv([[-32, -9], [-29, -17], [-10, -15], [4, -12], [26, -12], [33, -8]]).l(-32, -9, 33, -8).c('k').o(-20, -7, 7.5).o(21, -6, 6.5).o(-7, -34, 6.5).cv([[-8, -27], [-10, -17]]).l(-8, -23, 6, -20).l(8, -12, 5, -23); }); } },
    { say: 'Now look at what is missing. Nobody says anything about the time.', at: [.5, .95], draw: p => p.c('r').t('"no"  t', 92, 288, { s: 42, a: 'center' }).w(1.1).el(92, 290, 66, 34).w(1) },
    { say: 'So I take the equation that has no time in it.', at: [.1, .95], draw: p => p.c('k').a(172, 290, 216, 290, { h: 13 }).t('v^2 = v_0^2 + 2a#Dx', 396, 288, { s: 44, a: 'center' }).c('g').w(1.2).r4(236, 250, 322, 76).w(1) }
  ];
  const three = [
    { say: 'Look at these three equations. Each one leaves something out.', at: [0, .85], draw: p => p.t('v = v_0 + at', 40, 52, { s: 42 }).t('#Dx = v_0 t + #hat^2', 40, 142, { s: 42 }).t('v^2 = v_0^2 + 2a#Dx', 40, 232, { s: 42 }) },
    { say: 'The first one has no distance in it. The second one has no final velocity. The third one has no time.', at: [.05, .86], draw: p => p.c('r').a(376, 54, 412, 54, { h: 12 }).t('"no" #Dx', 430, 52, { s: 40 }).a(376, 144, 412, 144, { h: 12 }).t('"no" v', 430, 142, { s: 40 }).a(376, 234, 412, 234, { h: 12 }).t('"no" t', 430, 232, { s: 40 }) },
    { say: 'So ask yourself what your problem does not talk about. That picks your equation.', at: [.15, .9], draw: p => p.c('b').t('"What is"  {r:"not"}  "in my problem?"', 300, 318, { s: 38, a: 'center' }).cv([[74, 344], [300, 339], [528, 345]]) }
  ];

  L.raises['unit-2'] = [
    { id: 'minus', q: 'Why is the answer negative?', ways: [line, lift], check: { q: 'Up is positive. A ball falls 5.00 m. What is its displacement?', a: [['\u22125.00 m', 'Exactly. It moved 5 meters, and it moved down.'], ['5.00 m', 'The distance is right. But the ball went down, and up is positive.'], ['Zero', 'It is not where it started. So the displacement is not zero.']] } },
    { id: 'g', q: 'Where does 9.80 come from?', ways: [fall, planets], check: { q: 'A ball is falling at 10.0 m/s. How fast is it 1.00 s later?', note: 'No air resistance.', a: [['19.8 m/s', 'Exactly. It gained another 9.80 meters per second.'], ['9.80 m/s', 'That is what it gains. But it was already falling at 10 meters per second.'], ['98.0 m/s', 'Do not multiply. It gains 9.80, so you add.']] } },
    { id: 'equation', q: 'Which equation do I use?', ways: [list, three], check: { q: 'You know *v*_{0}, *a* and *t*. You want the distance. Which equation fits?', a: [['\u0394*x* = *v*_{0}*t* + \u00bd*at*^{2}', 'Exactly. That is the one without the final velocity.'], ['*v* = *v*_{0} + *at*', 'There is no distance in it. And the distance is what you want.'], ['*v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*', 'That one needs the final velocity. You do not know it.']] } }
  ];
})();
