/* Raise your hand, Unit 9: Light. Three questions that students often have. Each one has two answers, so that the professor can explain it another way, and a small question at the end.
   { id, q: the question, ways: [[step, ...], [step, ...]], check: { q, note, a: [[answer, what the professor says], ...] } }, the first answer is right.
   A step: { say: the sentence, at: [from, to] the part of the sentence in which the drawing appears, draw: p => what is written on the board, live: (p, t) => what keeps moving from then on, first: 1 when it moves from the beginning }. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, { sin, cos, PI, max, min, hypot, atan2 } = Math; L.raises = L.raises || {};
  /* a smooth trip that begins at the time a and takes d seconds: [how far it has come, 0 to 1, how fast it is, 1 at most] */
  const trip = (t, a, d) => { const u = max(0, min(1, (t - a) / d)); return [u * u * (3 - 2 * u), 4 * u * (1 - u)]; };
  /* what f draws, all in gray */
  const gray = (p, f) => { const n = p.out.length; f(p); p.out.slice(n).forEach(m => { m.c = I.color.s; }); return p; };
  /* a ray of light from a to b with an arrowhead in the middle */
  const ray = (p, a, b, w) => { const m = [a[0] + (b[0] - a[0]) * .55, a[1] + (b[1] - a[1]) * .55], q = atan2(b[1] - a[1], b[0] - a[0]); return p.l(a[0], a[1], b[0], b[1], w || 1.2).add([[m[0] - 14 * cos(q - .5), m[1] - 14 * sin(q - .5)], m, [m[0] - 14 * cos(q + .5), m[1] - 14 * sin(q + .5)]], w || 1.2); };
  /* bits of light that run along a path. v: the speed on every piece */
  const bits = (p, t, path, v, n) => { const T = path.slice(1).map((b, i) => hypot(b[0] - path[i][0], b[1] - path[i][1]) / v[i]), all = T.reduce((a, b) => a + b, 0); p.c('o'); for (let k = 0; k < n; k++) { let s = (t + k * all / n) % all, i = 0; while (i < T.length - 1 && s > T[i]) s -= T[i++]; const u = min(1, s / T[i]), a = path[i], b = path[i + 1]; p.dot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 5); } };
  /* a straw from a to b */
  const straw = (p, a, b, w) => { const n = hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / n * w, y = (b[0] - a[0]) / n * w; return p.l(a[0] + x, a[1] + y, b[0] + x, b[1] + y, 1.2).l(a[0] - x, a[1] - y, b[0] - x, b[1] - y, 1.2); };
  /* an eye at x, y that looks to the left and down by the angle q */
  const eye = (p, x, y, q) => p.at(x, y, z => z.eye(0, 0, -27), -q);

  /* ---------- 1: the broken straw ---------- to scale: 31.0 degrees in the water, 43.2 in the air. The end is 150 deep and seems to be 96 deep */
  const S = [170, 150], T = [270, 300], U = [270, 246], W = [360, 150], E = [444, 60];
  const look = [
    { say: 'You see the straw because light comes from it to your eye. Follow the light from its lower end.', at: [0, .8], draw: p => { p.pl([[112, 138], [116, 334], [386, 334], [390, 138]], false, 1.4).c('b').wave(114, 388, 150, 1.6, 34, 0, 1.1).t('"water"', 142, 312, { s: 30 }).c('k'); straw(p, [90, 30], T, 5); eye(p, E[0] + 16, E[1] - 12, .82); } },
    { say: 'In water, light is slower than in air. So it changes its direction at the surface.', at: [.05, .8], draw: p => { p.c('o'); ray(ray(p, T, W), W, E).c('s').dash(W[0], 84, W[0], 222, 10); }, live: (p, t) => bits(p, t, [T, W, E], [75, 100], 4) },
    { say: 'Your eye does not know that. It looks straight back along the light, and it sees the end higher up.', at: [.3, .97], draw: p => p.c('b').dash(W[0], W[1], U[0], U[1], 11).a(408, 246, 288, 246, { h: 12 }).t('"what you see"', 418, 244, { s: 30 }) },
    { say: 'It is like that for every point in the water. So the lower part looks lifted, and the straw looks broken.', at: [.3, .97], draw: p => { p.c('b'); [-5, 5].forEach(d => p.dash(S[0] - d * .7, S[1] + d * .72, U[0] - d * .7, U[1] + d * .72, 12)); p.c('k').a(408, 300, 288, 300, { h: 12 }).t('"the real end"', 418, 298, { s: 30 }); } }
  ];
  /* a coin in a cup. Without water the eye just looks past it, at 45 degrees over the rim. With water, light leaves the coin at 35.5 degrees from the normal and goes on at 50.2 degrees in the air */
  const coin = [
    { say: 'Try it at home. Put a coin into a cup, and look over the rim until you just cannot see it anymore.', at: [0, .95], draw: p => { p.pl([[100, 128], [100, 310], [280, 310], [280, 128]], false, 1.5).cv([[100, 168], [62, 174], [52, 212], [66, 250], [100, 258]], false, 1.3).c('o').w(1.3).el(143, 302, 24, 6).w(1).c('k'); eye(p, 365, 46, .78); p.c('s').dash(348, 62, 282, 128, 11).dash(278, 132, 104, 306, 11); } },
    { say: 'Now pour in water, and keep your head still. The coin comes up, as if it were floating.', at: [.52, .95], first: 1, draw: p => p.c('b').w(1.2).el(143, 233, 24, 6).w(1).t('"Now you see it."', 322, 112, { s: 32 }), live: (p, t) => { const y = 304 - 170 * trip(t, .2, 3.2)[0]; p.c('b').wave(102, 278, y, 1.8, 30, -t * 2, 1.2).w(.6); [[112, 166, 138], [222, 184, 250], [186, 214, 210], [110, 222, 134], [238, 262, 268], [196, 284, 222]].forEach(([a, h, b]) => { if (h > y + 12) p.l(a, h, b, h); }); p.w(1); } },
    { say: 'The coin did not move. But light gets faster in the air. So it bends, and it gets over the rim to your eye.', at: [.25, .97], draw: p => { p.c('o'); ray(ray(p, [143, 300], [261.5, 134]), [261.5, 134], [349, 61]).c('b').dash(261, 134, 156, 222, 10); } },
    { say: 'It is the same with the straw. Water seems to lift everything in it, so the straw looks broken.', at: [0, .8], draw: p => { p.c('k').pl([[420, 182], [424, 336], [572, 336], [576, 182]], false, 1.4).c('b').wave(422, 574, 212, 1.6, 30, 0, 1.1).c('k'); straw(p, [432, 142], [470, 212], 5); straw(p, [470, 212], [536, 284], 5); } }
  ];

  /* ---------- 2: where is the picture in a mirror ---------- the mirror is at x = 300, so the image of x is at 600 - x */
  const horns = [175, 101], nose = [210, 171], glass = [300, 142], twin = [425, 101];
  const mirror = [
    { say: 'It seems to be behind the mirror, just as far behind it as you are in front.', at: [0, .97], draw: p => { p.c('k').l(300, 44, 300, 270, 2.4).oryx(150, 258, 1.4).l(40, 258, 298, 258); gray(p, z => z.oryx(450, 258, 1.4, { left: true })).c('s').dash(304, 258, 566, 258, 12).c('b').a(150, 284, 297, 284, { h: 11, both: 1 }).a(303, 284, 450, 284, { h: 11, both: 1 }).t('2 m', 224, 310, { s: 34, a: 'center' }).t('2 m', 376, 310, { s: 34, a: 'center' }); } },
    { say: 'Light goes from the horns of this oryx to the mirror. It bounces off and gets to its eye.', at: [0, .8], draw: p => ray(ray(p.c('o'), horns, glass), glass, nose), live: (p, t) => bits(p, t, [horns, glass, nose], [90, 90], 3) },
    { say: 'The eye looks straight back along this light. So it sees the horns behind the mirror.', at: [.1, .8], draw: p => p.c('o').dash(glass[0], glass[1], twin[0], twin[1], 11) },
    { say: 'But there is nothing behind the mirror, and no light gets there. That is what we call a virtual image.', at: [.6, .97], draw: p => p.c('k').t('"virtual image"', 452, 40, { s: 38, a: 'center' }) }
  ];
  const meet = [
    { say: 'Walk toward a mirror. Your image comes toward you, just as fast.', at: [0, .6], first: 1, draw: p => p.l(300, 52, 300, 244, 2.4).l(24, 238, 298, 238).c('s').dash(304, 238, 578, 238, 12).c('b').t('"you"', 150, 30, { s: 36, a: 'center' }), live: (p, t) => { const z = t % 9.8, d = 210 - 176 * (trip(z, .5, 4)[0] - trip(z, 5.5, 3.6)[0]), k = .35 + (d - 34) / 67 * PI; p.man(300 - d, 237, 168, { step: k }); gray(p, q => q.man(300 + d, 237, 168, { face: -1, step: k })); p.c('b').a(300 - d, 258, 297, 258, { h: 11, both: 1 }).a(303, 258, 300 + d, 258, { h: 11, both: 1 }); } },
    { say: 'At the glass, the two of you meet. So your image was always as far from the glass as you were.', at: [.45, .97], draw: p => p.c('b').t('"always equally far"', 300, 290, { s: 36, a: 'center' }) },
    { say: 'Now go and look behind the mirror. Nobody is there.', at: [.5, .97], draw: p => p.c('r').t('"behind the mirror: nobody"', 300, 334, { s: 36, a: 'center' }) },
    { say: 'The light only comes to you as if somebody stood there. That is what virtual means.', at: [.5, .97], draw: p => p.c('k').t('"virtual image"', 450, 30, { s: 36, a: 'center' }) }
  ];

  /* ---------- 3: what does the minus sign mean ---------- */
  const minus = [
    { say: 'It depends on the letter. For the image distance, plus is behind the lens, where the light goes. Minus is in front of it.', at: [.15, .95], draw: p => p.c('s').l(24, 112, 576, 112, .8).c('k').lens(300, 112, 122, 13).c('b').t('d_i > 0', 452, 30, { s: 40, a: 'center' }).c('r').t('d_i < 0', 110, 30, { s: 40, a: 'center' }) },
    { say: 'A magnifying glass does that. The image is on the same side as the thing itself, and no light really meets there.', at: [0, .9], draw: p => { /* f = 110, the object 60 in front: the image is 132 in front and 2.2 times as big */ p.c('k').a(240, 112, 240, 86, { h: 10, w: 1.7 }).c('o').l(240, 86, 300, 86).l(300, 86, 470, 126.2).l(240, 86, 420, 164).dash(300, 86, 168, 54.8, 10).dash(240, 86, 168, 54.8, 10).c('r').a(168, 112, 168, 54.8, { h: 13, w: 1.8 }).c('k').eye(520, 142, -25); } },
    { say: 'A minus sign on the focal length means that the lens spreads light. It is thinner in the middle.', at: [0, .9], draw: p => { const y = 262; p.c('s').l(20, 184, 580, 184, .8).l(300, 194, 300, 346, .8); p.c('k').pl([[138, y - 48], [164, y - 48]]).pl([[138, y + 48], [164, y + 48]]).cv([[138, y - 48], [147, y], [138, y + 48]]).cv([[164, y - 48], [155, y], [164, y + 48]]).c('o'); [-30, 0, 30].forEach(d => p.l(28, y + d, 151, y + d)); p.a(151, y - 30, 262, y - 66, { h: 11 }).a(151, y, 270, y, { h: 11 }).a(151, y + 30, 262, y + 66, { h: 11 }).c('r').t('f < 0', 74, 326, { s: 40, a: 'center' }); }, live: (p, t) => [-30, 0, 30].forEach(d => bits(p, t, [[28, 262 + d], [151, 262 + d], [256, 262 + d * 2.15]], [80, 80], 2)) },
    { say: 'And a minus sign on the magnification means upside down.', at: [.05, .9], draw: p => p.oryx(366, 292, .76).at(526, 208, z => z.oryx(0, 0, .76), PI).c('k').a(424, 250, 466, 250, { h: 13, w: 1.2 }).c('r').t('m < 0', 448, 326, { s: 40, a: 'center' }) }
  ];
  /* one lens with f = 10 cm, 7 dots for a centimeter. A candle 50 high, its foot on the axis */
  const body = q => q.c('k').r4(-6, -31, 12, 31), fire = (q, t) => q.flame(0, -31, 19, t);
  const twice = [
    { say: 'One lens, with a focal length of 10 centimeters. A candle stands 30 centimeters in front of it.', at: [0, .95], draw: p => p.c('s').l(14, 92, 392, 92, .8).c('k').lens(250, 92, 124, 12).t('f = 10 cm', 420, 30, { s: 32 }).at(40, 92, body).c('b').a(40, 118, 250, 118, { h: 10, both: 1, w: .8 }).t('30 cm', 130, 140, { s: 30, a: 'center' }), live: (p, t) => p.at(40, 92, q => fire(q, t)) },
    { say: 'The image is at plus 15, so behind the lens. The magnification is minus one half. So it stands upside down.', at: [0, .97], draw: p => p.c('o').l(40, 42, 250, 42, .8).l(250, 42, 355, 117, .8).l(40, 42, 355, 117, .8).at(355, 92, body, PI, .5).c('k').t('d_i = {b:+15 cm}', 420, 78, { s: 34 }).t('m = {r:-#h}', 420, 128, { s: 38 }), live: (p, t) => p.at(355, 92, q => fire(q, t), PI, .5) },
    { say: 'Now the candle moves to 5 centimeters. The image is at minus 10, so in front of the lens, and it is upright.', at: [0, .97], draw: p => gray(p.c('s').l(14, 178, 586, 178, .8).l(14, 292, 392, 292, .8).c('k').lens(250, 292, 124, 12).at(215, 292, body).c('o').l(215, 242, 250, 242, .8).l(250, 242, 372, 329, .8).l(215, 242, 286, 343.4, .8).dash(250, 242, 180, 192, 10).dash(215, 242, 180, 192, 10), z => z.at(180, 292, body, 0, 2)).c('k').t('d_i = {r:-10 cm}', 420, 240, { s: 34 }).t('m = {b:+2}', 420, 290, { s: 38 }).c('b').a(215, 308, 250, 308, { h: 8, both: 1, w: .8 }).t('5 cm', 234, 331, { s: 30, a: 'right' }), live: (p, t) => gray(p.at(215, 292, q => fire(q, t)), z => z.at(180, 292, q => fire(q, t), 0, 2)) }
  ];

  L.raises['unit-9'] = [
    { id: 'straw', q: 'Why does a straw in water look broken?', ways: [look, coin], check: { q: 'You see the end of a straw under water. Where is it really?', a: [['Deeper than it looks', 'Exactly. The light bends, and that lifts everything you see in the water.'], ['Higher than it looks', 'It is the other way around. The water lifts what you see, so the real end is deeper.'], ['Exactly where you see it', 'Your eye looks straight back. But the light did not come straight.']] } },
    { id: 'mirror', q: 'Where is the picture that I see in a mirror?', ways: [mirror, meet], check: { q: 'A cat sits 0.500 m in front of a mirror. How far is it from the cat to its image?', a: [['1.00 m', 'Exactly. Half a meter to the glass, and half a meter behind it.'], ['0.500 m', 'That is only the way to the glass. The image is just as far behind it.'], ['Zero, it is on the glass', 'The cat sees its image behind the glass, not on it.']] } },
    { id: 'minus', q: 'What does the minus sign mean for a lens?', ways: [minus, twice], check: { q: 'A lens gives *m* = \u22123.00. What do you know about the image?', a: [['It is upside down', 'Exactly. It is 3 times as big, and it stands upside down.'], ['It is smaller', 'The 3 says that it is bigger. The minus says how it stands.'], ['There is no image', 'There is one. A minus never means that something is missing.']] } }
  ];
})();
