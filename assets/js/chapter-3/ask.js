/* Raise your hand, Chapter 3: Motion in Two Dimensions. Three questions that students often have. The form is explained in assets/js/unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, lim = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), loop = I.loop; L.raises = L.raises || {};

  /* ---------- 1: does a thrown ball fall more slowly ---------- both balls at equal steps of time, to scale */
  const X = t => 130 + 138 * t, Y = t => 64 + 226 * t * t / 9;
  const both = [
    { say: 'I drop one ball. At the same moment, I throw another one from the same height, exactly sideways.', at: [0, .95], draw: p => { p.w(1.3).pl([[14, 78], [74, 78], [74, 300]]).w(1).c('o').o(92, Y(0), 11).c('k').ground(14, 252, 302).c('b').o(X(0), Y(0), 11).a(X(0) + 17, Y(0), X(0) + 86, Y(0), { h: 14, w: 1.4 }).c('k').ground(252, 586, 302); } },
    { say: 'Stop the clock whenever you like. Both balls are always at the same height.', at: [0, .9], draw: p => { [1, 2, 3].forEach(t => p.c('s').dash(108, Y(t), X(t) - 15, Y(t), 11).c('o').o(92, Y(t), 11).c('b').o(X(t), Y(t), 11)); }, live: (p, t) => { const u = 3 * loop(t, 2.4, 1.4); p.c('o').ball(92, Y(u), 10).c('b').ball(X(u), Y(u), 10); } },
    { say: 'Gravity pulls both straight down, in the same way. It never pulls sideways.', at: [0, .8], draw: p => p.c('r').a(92, Y(2) + 16, 92, Y(2) + 76, { h: 14, w: 1.5 }).a(X(2), Y(2) + 16, X(2), Y(2) + 76, { h: 14, w: 1.5 }) },
    { say: 'So the answer is no. Without air, both land at the same moment. The thrown one only gets farther.', at: [.2, .7], draw: p => p.c('g').t('"same height,"', 456, 46, { s: 38, a: 'center' }).t('"same moment"', 456, 88, { s: 38, a: 'center' }) }
  ];
  /* a cookie in a train. The second picture shows the same fall, seen from outside. Both share one clock, so that the two cookies fall together */
  let clock = 0; const cookie = (p, x, y) => p.c('o').o(x, y, 9, 1.2).dot(x - 3, y - 2, 1.7).dot(x + 3, y - 3, 1.7).dot(x + 1, y + 4, 1.7).c('k'), fallen = () => loop(clock, 1.9, 1.5), H = u => 142 + 54 * u * u;
  const car = (p, x) => { p.w(1.2).r4(x, 92, 156, 114).w(1).o(x + 32, 218, 11).o(x + 124, 218, 11).r4(x + 12, 104, 34, 30, .8).man(x + 62, 217, 92, { sit: 1, arms: [-28, 95] }); };
  const train = [
    { say: 'You ride a train at a steady speed and drop a cookie. For you, it falls straight down, just like at home.', at: [0, .8], draw: p => { car(p, 18); p.l(10, 230, 184, 230).c('r').dash(116, 142, 116, 196, 11).t('"you, inside"', 96, 48, { s: 36, a: 'center' }); }, live: (p, t) => { clock = t; cookie(p, 116, H(fallen())); } },
    { say: 'Somebody outside looks in. For them, the same cookie also moves sideways, as fast as the train.', at: [0, .9], first: 1, draw: p => { p.l(214, 230, 592, 230).c('b').t('"somebody outside"', 404, 48, { s: 36, a: 'center' }); for (let i = 0; i < 11; i++) { const c = u => [320 + 204 * u, H(u)], a = c(i / 11), b = c((i + .55) / 11); p.l(a[0], a[1], b[0], b[1], .9); } p.c('k'); }, live: p => { const u = fallen(); car(p, 222 + 204 * u); cookie(p, 320 + 204 * u, H(u)); } },
    { say: 'But it is one cookie and one fall. So it takes the same time for both of you.', at: [0, .9], draw: p => p.c('g').t('"one cookie, one fall, one time"', 300, 276, { s: 40, a: 'center' }) },
    { say: 'Moving sideways does not slow a fall. Otherwise, cookies in fast trains would fall in slow motion.', at: [0, .5], draw: p => p.t('"sideways"', 192, 328, { s: 36, a: 'center' }).a(266, 330, 330, 330, { h: 13 }).t('"down"', 398, 328, { s: 36, a: 'center' }).a(446, 312, 446, 348, { h: 13 }).c('r').w(1.3).l(292, 318, 308, 342).w(1) }
  ];

  /* ---------- 2: sine and cosine ---------- */
  const A0 = [26, 262], A1 = [286, 58], B0 = [474, 336], B1 = [576, 160];
  const right = (p, x, y, a, b) => p.pl([[x + a * 15, y], [x + a * 15, y + b * 15], [x, y + b * 15]], false, .7);
  const touch = [
    { say: 'Draw the arrow and its two parts. Together they make a right triangle.', at: [0, .9], draw: p => { p.a(A0[0], A0[1], A1[0], A1[1], { h: 17, w: 1.7 }).t('A', 136, 136, { s: 46, a: 'center' }).a(A0[0], A0[1], A1[0], A0[1], { h: 13 }).a(A1[0], A0[1], A1[0], A1[1] + 4, { h: 13 }); right(p, A1[0], A0[1], -1, -1); p.arc(A0[0], A0[1], 62, 0, -.665).t('#t', A0[0] + 86, A0[1] - 27, { s: 36, a: 'center' }); } },
    { say: 'One part touches the angle. It gets the cosine.', at: [0, .9], draw: p => p.c('b').l(A0[0], A0[1] + 2, A1[0] - 4, A0[1] + 2, 1.8).t('A "cos" #t', 156, 298, { s: 44, a: 'center' }) },
    { say: 'The other part lies across from the angle. It gets the sine.', at: [0, .9], draw: p => p.c('r').l(A1[0] + 2, A0[1], A1[0] + 2, A1[1] + 10, 1.8).t('A "sin" #t', 302, 164, { s: 44 }) },
    { say: 'Sideways is not always the cosine. If I measure the angle from straight up, the two change places.', at: [.3, .97], draw: p => { p.a(B0[0], B0[1], B1[0], B1[1], { h: 17, w: 1.7 }).arc(B0[0], B0[1], 62, -Math.PI / 2, -1.045).t('#t', B0[0] + 24, B0[1] - 82, { s: 34, a: 'center' }).c('b').a(B0[0], B0[1], B0[0], B1[1], { h: 13, w: 1.5 }).t('"cos"', B0[0] - 14, 252, { s: 44, a: 'right' }).c('r').a(B0[0], B1[1], B1[0] - 3, B1[1], { h: 13, w: 1.5 }).t('"sin"', 524, 128, { s: 44, a: 'center' }).c('k'); right(p, B0[0], B1[1], 1, 1); } }
  ];
  /* an arrow that gets flatter and flatter, with its two parts */
  const O = [40, 236], R = 214;
  const swing = (p, t) => { /* k = 1: almost flat. It stays like that while the professor talks about it, and later it goes up and down */ const q = t < 16 ? 0 : (t - 16) % 8.2, k = t < 16 ? ease(lim((t - .6) / 2.2, 0, 1)) : q < 2.4 ? 1 - ease(q / 2.4) : q < 3.2 ? 0 : q < 5.6 ? ease((q - 3.2) / 2.4) : 1, a = (52 - 47 * k) * Math.PI / 180, x = O[0] + R * Math.cos(a), y = O[1] - R * Math.sin(a); p.c('b').l(O[0], O[1] + 5, x, O[1] + 5, 2).c('r').l(x + 2, O[1], x + 2, y, 2).c('k').a(O[0], O[1], x, y, { h: 16, w: 1.6 }); if (a > .3) p.arc(O[0], O[1], 52, 0, -a, .8); };
  const tiny = [
    { say: 'Make the angle very small. Now the arrow lies almost flat.', at: [0, .8], first: 1, draw: p => { p.c('s').arc(O[0], O[1], R, 0, -1.25, .6).c('k').l(20, O[1] + 12, 290, O[1] + 12, .8); }, live: swing },
    { say: 'The part along the ground is almost as long as the arrow. The upward part has almost disappeared.', at: [0, .97], draw: p => p.c('b').t('"almost all of it"', 440, 66, { s: 36, a: 'center' }).c('r').t('"almost gone"', 440, 168, { s: 36, a: 'center' }) },
    { say: 'Your calculator knows that, too. The cosine of zero is one, and the sine of zero is zero.', at: [.34, .97], draw: p => p.c('b').t('"cos" 0#o = 1', 440, 108, { s: 42, a: 'center' }).c('r').t('"sin" 0#o = 0', 440, 210, { s: 42, a: 'center' }) },
    { say: 'So the part that disappears with the angle is the sine. The other one is the cosine.', at: [0, .9], draw: p => p.t('"Which part disappears?"  ->  {r:"sine"}', 300, 312, { s: 40, a: 'center' }).c('r').cv([[486, 339], [520, 335], [560, 340]]) }
  ];

  /* ---------- 3: why not just add the two speeds ---------- the river, 62 dots for 1 m/s */
  const P = [352, 312], T = [352, 64], Z = [538, 64];
  const ship = (p, x, y) => p.at(x, y, z => z.c('o').cv([[0, -24], [-10, -8], [-9, 14], [9, 14], [10, -8], [0, -24]], false, 1.2).l(-8, 3, 8, 3, .8).c('k'));
  const river = [
    { say: 'Sometimes you can. If both point the same way, 4 and 3 meters per second make 7.', at: [.25, .97], draw: p => p.c('b').a(20, 30, 156, 30, { h: 14, w: 1.5 }).c('r').a(160, 30, 262, 30, { h: 14, w: 1.5 }).c('k').t('4 + 3 = 7', 141, 70, { s: 42, a: 'center' }) },
    { say: 'If they point against each other, you subtract, and 1 is left.', at: [0, .95], draw: p => p.c('b').a(20, 126, 156, 126, { h: 14, w: 1.5 }).c('r').a(156, 142, 54, 142, { h: 14, w: 1.5 }).c('k').t('4 - 3 = 1', 141, 180, { s: 42, a: 'center' }) },
    { say: 'But my boat points across the river, and the water flows along it. That is a right angle, so the sum cuts the corner.', at: [0, .97], draw: p => { p.w(1.3).l(314, P[1], 590, P[1]).l(314, T[1], 590, T[1]).w(1).c('b').a(P[0], P[1], T[0], T[1] + 2, { h: 15, w: 1.5 }).t('4', P[0] - 20, 190, { s: 42, a: 'center' }).c('r').a(T[0], T[1] - 7, Z[0], Z[1] - 7, { h: 15, w: 1.5 }).t('3', 446, 30, { s: 42, a: 'center' }).c('g').a(P[0], P[1], Z[0], Z[1] + 2, { h: 17, w: 1.8 }).t('5', 474, 206, { s: 46, a: 'center' }); },
      live: (p, t) => { const u = loop(t, 5, 1.4); p.c('s'); [[120, 0], [184, 90], [248, 40]].forEach(([y, k]) => { const x = 322 + (k + 37 * t) % 210; p.wave(x, x + 46, y, 2.6, 23, 0, .8); }); ship(p, P[0] + 186 * u, P[1] - 14 - 220 * u); } },
    { say: 'So the boat moves at 5 meters per second, not at 7. The direction counts, not only the number.', at: [0, .6], draw: p => p.c('g').t('sqrt{4^2 + 3^2} = 5', 141, 256, { s: 44, a: 'center' }).c('r').t('"not" 7', 141, 316, { s: 42, a: 'center' }) }
  ];
  /* an ant on a belt, seen from above: 48 dots for 1 cm. It walks along one of the lines, and the line moves with the belt */
  const K = 48, S = [96, 262], ant = (p, x, y, t) => p.at(x, y, z => { z.c('k').dot(0, 9, 6).dot(0, -1, 4.2).dot(0, -9, 5).l(-2, -13, -6, -19, .7).l(2, -13, 6, -19, .7); [-3, 1, 5].forEach((b, i) => { const m = 2.4 * Math.sin(t * 16 + i * 2.1); z.l(-3, b - 2, -11, b - 3 + (i - 1) * 4 + m, .7).l(3, b - 2, 11, b - 3 + (i - 1) * 4 - m, .7); }); });
  const belt = [
    { say: 'An ant walks straight across a moving sushi belt.', at: [0, .5], first: 1, draw: p => p.w(1.5).l(8, S[1], 592, S[1]).l(8, S[1] - 4 * K, 592, S[1] - 4 * K).w(1),
      live: (p, t) => { /* 4 s for one second of the story. After 16/3 s the pattern of the belt looks the same again, and the ant starts once more */ const V = 3 * K / 4, q = t % (16 / 3), u = Math.min(1, q / 4), top = S[1] - 4 * K; for (let x = (S[0] + V * t) % K; x < 592; x += K) if (x > 10) p.c('s').l(x, top + 3, x, S[1] - 3, .5); for (let x = (S[0] + 2 * K + V * t) % (4 * K) - 4 * K; x < 590; x += 4 * K) { const k = lim((x - 12) / 20, 0, 1) * lim((588 - x) / 20, 0, 1); if (k > .1) { p.c('s').o(x, 232, 21 * k).c('o').el(x, 232, 11 * k, 7 * k, 1.5); } } ant(p, S[0] + 3 * K * u, S[1] - 4 * K * u, u < 1 ? t : 0); } },
    { say: 'In one second it walks 4 centimeters across. In the same second, the belt carries it 3 centimeters along.', at: [.1, .97], draw: p => p.c('b').a(S[0], S[1], S[0], S[1] - 4 * K + 2, { h: 16, w: 1.5 }).t('4 cm', S[0] - 10, 150, { s: 38, a: 'right' }).c('r').a(S[0], S[1] - 4 * K - 8, S[0] + 3 * K, S[1] - 4 * K - 8, { h: 16, w: 1.5 }).t('3 cm', S[0] + 1.5 * K, 34, { s: 38, a: 'center' }) },
    { say: 'How far is it now from its old place? Not 7 centimeters, but 5. The straight line cuts the corner.', at: [.36, .97], draw: p => p.c('g').a(S[0], S[1], S[0] + 3 * K, S[1] - 4 * K + 2, { h: 17, w: 1.8 }).t('5 cm', S[0] + 2.2 * K, 150, { s: 42 }) },
    { say: '5 centimeters in one second. That is its speed, seen from the kitchen.', at: [0, .8], draw: p => p.t('5 cm "in" 1 s', 216, 314, { s: 44, a: 'center' }).a(326, 314, 372, 314, { h: 13 }).c('g').t('5 cm/s', 476, 314, { s: 48, a: 'center' }).w(1.2).r4(396, 284, 160, 60).w(1) }
  ];

  L.raises['chapter-3'] = [
    { id: 'fall', q: 'Does a ball fall more slowly when I throw it sideways?', ways: [both, train], check: { q: 'A ball is thrown exactly sideways and lands after 0.500 s. Now you throw it twice as fast. When does it land?', note: 'From the same height, no air resistance.', a: [['After 0.500 s', 'Exactly. The height is the same, so the fall takes the same time.'], ['After 1.00 s', 'It does get twice as far. But it falls just as long as before.'], ['After 0.250 s', 'It is faster, but only sideways. That does not bring it down any sooner.']] } },
    { id: 'sine', q: 'When do I use sine, and when cosine?', ways: [touch, tiny], check: { q: 'The rope of a swing is 2.00 m long. You pull the swing aside, 30.0\u00b0 from straight down. How far is that to the side?', a: [['2.00 m \u00d7 sin 30.0\u00b0', 'Exactly. The way to the side lies across from the angle. With no angle, it would be gone.'], ['2.00 m \u00d7 cos 30.0\u00b0', 'The cosine gives the part that touches the angle. Here, that is the way down.'], ['2.00 m \u00d7 tan 30.0\u00b0', 'The tangent compares the two parts. But you know the rope, the long side.']] } },
    { id: 'speeds', q: 'Why can\u2019t I just add the two speeds?', ways: [river, belt], check: { q: 'A drone flies north at 6.00 m/s. A wind of 8.00 m/s blows to the east. How fast is the drone over the ground?', note: '6.00 m/s is its speed through the air.', a: [['10.0 m/s', 'Exactly. North and east make a right angle, so the sum cuts the corner.'], ['14.0 m/s', 'That would be right with the wind from behind. This wind comes from the side.'], ['2.00 m/s', 'That would be right with the wind from the front. This wind comes from the side.']] } }
  ];
})();
