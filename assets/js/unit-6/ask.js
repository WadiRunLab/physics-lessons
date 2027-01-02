/* Raise your hand, Unit 6: Temperature and Heat. Three questions that students often have, each with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, { PI } = Math, lim = (v, a, b) => Math.max(a, Math.min(b, v)), part = x => x - Math.floor(x); L.raises = L.raises || {};

  /* an arrow of the length n that runs from x1, y1 to x2, y2 again and again. u: where it is, 0..1 */
  const run = (p, x1, y1, x2, y2, n, u, o) => { const d = Math.hypot(x2 - x1, y2 - y1), f = s => lim(s, 0, d), a = f(u * (d + n) - n), b = f(u * (d + n)), ex = (x2 - x1) / d, ey = (y2 - y1) / d; if (b - a > 9) p.a(x1 + ex * a, y1 + ey * a, x1 + ex * b, y1 + ey * b, o); };

  /* ---------- 1: heat and temperature ---------- */
  /* twelve atoms that hold on to each other. x, y: the first one, k: how strongly they jiggle */
  const atoms = (p, x, y, k, c, t) => { const P = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const n = i * 5 + j * 3; P.push([x + 34 * i + k * Math.sin(t * 5.2 + n * 1.9), y + 36 * j + k * Math.cos(t * 4.4 + n * 2.7)]); } p.c('s'); P.forEach((q, n) => { if (n % 4 < 3) p.l(...q, ...P[n + 1], .6); if (n < 8) p.l(...q, ...P[n + 4], .6); }); p.c(c); P.forEach(q => p.dot(...q, 5)); };
  const jiggle = [
    { say: 'Temperature tells you how strongly the atoms of a thing jiggle.', at: [0, .9], first: 1, draw: p => p.r4(36, 56, 150, 120).r4(414, 56, 150, 120).c('r').t('"hot"', 111, 30, { s: 36, a: 'center' }).c('b').t('"cold"', 489, 30, { s: 36, a: 'center' }), live: (p, t) => { atoms(p, 60, 80, 8.5, 'r', t); atoms(p, 438, 80, 1.6, 'b', t); } },
    { say: 'Heat is something else. It is energy on its way from the hot thing to the cold one.', at: [.06, .8], draw: p => p.c('r').t('"heat"', 300, 84, { s: 40, a: 'center' }).a(206, 118, 394, 118, { h: 17, w: 1.7 }), live: (p, t) => { p.c('r'); [0, 1, 2, 3, 4].forEach(i => { const u = part(t * .22 + i / 5); p.dot(200 + 200 * u, 148 + 5 * Math.sin(u * 14 + i), 2.8); }); } },
    { say: 'So a thing has a temperature. But it does not have heat. It can only take it up or give it off.', at: [0, .4], draw: p => p.t('80.0 #oC', 111, 206, { s: 34, a: 'center' }).t('20.0 #oC', 489, 206, { s: 34, a: 'center' }) },
    { say: 'That is why we measure temperature in degrees, and heat in joules, like every other energy.', at: [.1, .9], draw: p => p.c('s').l(300, 244, 300, 344).c('k').t('"temperature" T', 154, 268, { s: 36, a: 'center' }).t('"in" #oC', 154, 320, { s: 36, a: 'center' }).c('r').t('"heat" Q', 446, 268, { s: 36, a: 'center' }).t('"in" J', 446, 320, { s: 36, a: 'center' }) }
  ];
  /* a round vase and a round bowl, 3 times as wide. The same water stands 9 times as high in the vase */
  const V = { x: 104, r: 34 }, B = { x: 444, r: 102 }, FLOOR = 282, FULL = 162;
  const fill = (p, q, h) => { const y = FLOOR - h; p.c('b'); if (h > 3) p.shade(q.x - q.r, y, 2 * q.r, h, 9); p.el(q.x, y, q.r, q.r * .1, .9); };
  const pour = [
    { say: 'Pour one glass of water into a narrow vase, and one glass into a wide bowl.', at: [0, .9], first: 1, draw: p => { [[V, 212], [B, 62]].forEach(([q, h]) => p.l(q.x - q.r - 2, FLOOR - h, q.x - q.r - 2, FLOOR).l(q.x + q.r + 2, FLOOR - h, q.x + q.r + 2, FLOOR).el(q.x, FLOOR - h, q.r + 2, q.r * .12, .8)); p.l(30, FLOOR + 2, 574, FLOOR + 2, 1.2); }, live: (p, t) => { const u = lim((t - .6) / 3, 0, 1), a = FULL * u, b = FULL * u / 9; fill(p, V, a); fill(p, B, b); if (u > 0 && u < 1) p.l(V.x, 16, V.x, FLOOR - a, 1.5).l(B.x, 166, B.x, FLOOR - b, 1.5); } },
    { say: 'It is the same amount of water. But in the vase, the level is much higher.', at: [.45, .95], draw: p => p.c('g').a(158, FLOOR - 1, 158, FLOOR - FULL, { both: 1, h: 12, w: 1.2 }).t('"level"', 172, 204, { s: 34 }).a(566, FLOOR, 566, FLOOR - FULL / 9 - 2, { both: 1, h: 6, w: 1.1 }) },
    { say: 'Heat is like the water that you pour in. Temperature is like the level.', at: [0, .95], draw: p => p.c('b').t('"water"', 196, 44, { s: 38 }).c('k').a(302, 46, 344, 46, { h: 13 }).c('r').t('"heat" Q', 362, 44, { s: 38 }).c('g').t('"level"', 196, 104, { s: 38 }).c('k').a(302, 106, 344, 106, { h: 13 }).t('"temperature" T', 362, 104, { s: 36 }) },
    { say: 'So the same heat makes a cup of tea hot, but a swimming pool hardly notices it.', at: [.2, .85], draw: p => p.t('"cup of tea"', V.x, 320, { s: 34, a: 'center' }).t('"swimming pool"', B.x, 320, { s: 34, a: 'center' }) }
  ];

  /* ---------- 2: metal and wood ---------- */
  const grain = (p, x, y, w, h) => { p.c('o'); for (let i = 1; i < 5; i++) { const Y = y + h * i / 5; p.cv([[x + 5, Y], [x + w * .3, Y - 4], [x + w * .6, Y + 4], [x + w - 5, Y - 1]], false, .5); } p.c('k'); };
  const plates = [
    { say: 'Metal and wood in the same room end up at the same temperature. A thermometer shows no difference.', at: [0, .95], draw: p => { p.t('"metal"', 154, 36, { s: 38, a: 'center' }).c('o').t('"wood"', 446, 36, { s: 38, a: 'center' }).c('k').r4(36, 66, 236, 218).c('o').r4(328, 66, 236, 218); grain(p, 328, 66, 236, 218); p.t('20.0 #oC', 154, 318, { s: 36, a: 'center' }).t('20.0 #oC', 446, 318, { s: 36, a: 'center' }); } },
    { say: 'But your hand is warmer. So heat flows out of it, and you feel how fast it leaves.', at: [0, .5], draw: p => p.w(1.1).palm(154, 246, 2.5).palm(446, 246, 2.5).w(1) },
    { say: 'Metal carries the heat away quickly. So your skin gets cold.', at: [0, .6], draw: p => p.t('"fast"', 74, 90, { s: 32, a: 'center' }), live: (p, t) => { p.c('r'); [[92, 160, 42, 148], [92, 206, 42, 218], [214, 160, 266, 148], [214, 206, 266, 218], [136, 114, 128, 72], [176, 116, 190, 72], [110, 250, 74, 278], [198, 250, 234, 278]].forEach(([a, b, c, d], i) => run(p, a, b, c, d, 30, part(t * .55 + i * .29), { h: 11, w: 1.3 })); } },
    { say: 'Wood does not. The spot under your hand gets warm, and then only a little heat leaves.', at: [.25, .7], draw: p => p.c('r').cv([[412, 258], [392, 228], [368, 186], [364, 150], [384, 124], [418, 106], [456, 102], [492, 116], [514, 142], [510, 178], [490, 222], [478, 258]], false, 1.1).c('k').t('"slow"', 366, 90, { s: 32, a: 'center' }), live: (p, t) => { p.c('r'); [[364, 166, 336, 160], [514, 158, 544, 152], [500, 206, 530, 214], [384, 216, 356, 224]].forEach(([a, b, c, d], i) => run(p, a, b, c, d, 15, part(t * .13 + i * .27), { h: 8 })); } }
  ];
  /* three rooms. c: the middle of a column. f: heat flows out of the hand (1) or into it (-1), a lot of it in the metal and a little in the wood */
  const room = (p, c, T) => { p.t(T + ' #oC', c, 28, { s: 36, a: 'center' }).r4(c - 84, 132, 80, 88).c('o').r4(c + 4, 132, 80, 88).c('k').t('"metal"', c - 44, 242, { s: 30, a: 'center' }).c('o').t('"wood"', c + 44, 242, { s: 30, a: 'center' }).c('k').palm(c, 54, 1.48, PI); };
  const arrows = (p, c, f) => { const a = f > 0 ? 138 : 212, b = f > 0 ? 138 : 164; p.c('r').a(c - 44, a, c - 44, a + 74 * f, { h: 16, w: 1.7 }).a(c + 44, b, c + 44, b + 26 * f, { h: 9, w: 1.1 }); };
  const flow = (p, c, f, t) => { const dot = (x, n, u) => p.dot(x, f > 0 ? 139 + n * u : 139 + n * (1 - u), 2.6); p.c('r'); [0, 1, 2, 3].forEach(i => { dot(c - 64, 72, part(t * .6 + i / 4)); dot(c - 24, 72, part(t * .6 + i / 4 + .12)); }); [30, 58].forEach((x, i) => dot(c + x, 24, part(t * .16 + i / 2))); };
  const rooms = [
    { say: 'Let me change the temperature of the room. At 20 degrees, heat leaves your hand, and metal feels colder than wood.', at: [0, .95], draw: p => { room(p, 104, '20.0'); arrows(p, 104, 1); p.c('b').t('"colder"', 60, 280, { s: 32, a: 'center' }); }, live: (p, t) => flow(p, 104, 1, t) },
    { say: 'At 33 degrees, the room is as warm as your skin. No heat flows, and both feel the same.', at: [0, .95], draw: p => { room(p, 300, '33.0'); p.t('"the same"', 300, 280, { s: 32, a: 'center' }); } },
    { say: 'And at 45 degrees? Now heat flows into your hand, and metal feels hotter than wood.', at: [0, .95], draw: p => { room(p, 496, '45.0'); arrows(p, 496, -1); p.t('"hotter"', 452, 280, { s: 32, a: 'center' }); }, live: (p, t) => flow(p, 496, -1, t) },
    { say: 'So metal is not cold. It is only faster, in both directions.', at: [0, .9], draw: p => p.c('g').t('"Metal is not cold. It is fast."', 300, 330, { s: 40, a: 'center' }) }
  ];

  /* ---------- 3: two formulas ---------- one kilogram of ice from -18 to the first steam, to scale: 37.6 kJ, 334 kJ, 419 kJ, then 330 kJ of the 2,256 kJ */
  const X = q => 100 + .42 * q, Y = T => 254 - 1.72 * T, CURVE = [[0, -18], [37.6, 0], [371.6, 0], [790.2, 100], [1120, 100]];
  const where = q => { let i = 1; while (i < 4 && q > CURVE[i][0]) i++; const [a, b] = CURVE[i - 1], [c, d] = CURVE[i]; return [X(q), Y(b + (d - b) * (q - a) / (c - a))]; };
  const curve = [
    { say: 'Ask yourself what the heat does. Here I heat some ice, and I watch its temperature.', at: [.38, .95], draw: p => p.a(100, 292, 584, 292, { h: 14 }).a(100, 292, 100, 20, { h: 14 }).t('0 #oC', 90, Y(0), { s: 29, a: 'right' }).t('100 #oC', 90, Y(100), { s: 29, a: 'right' }).t('"heat"', 578, 318, { s: 34, a: 'right' }).t('"temperature"', 116, 30, { s: 34 }).c('r').w(1.6).pl(CURVE.map(([q, T]) => [X(q), Y(T)])).w(1), live: (p, t) => { const [x, y] = where(1120 * lim((t % 9) / 7.4, 0, 1)); p.c('o').dot(x, y, 7.5); } },
    { say: 'Where the line goes up, something gets warmer. There it is mass times c times delta T.', at: [.5, .97], draw: p => p.c('g').t('mc#DT', 384, 190, { s: 42 }).a(376, 186, 350, 178, { h: 12 }) },
    { say: 'Where the line is flat, something melts or boils, and the temperature stays the same. There it is mass times L.', at: [.2, .98], draw: p => p.c('b').t('"melts"', 184, 228, { s: 34, a: 'center' }).t('"boils"', 502, 108, { s: 34, a: 'center' }).t('mL', 184, 188, { s: 42, a: 'center' }).t('mL', 502, 148, { s: 42, a: 'center' }) },
    { say: 'If both happen, work out every part by itself. Then add them.', at: [.02, .9], draw: p => p.t('Q = {b:mL} + {g:mc#DT}', 268, 332, { s: 40, a: 'center' }) }
  ];
  /* nine molecules, in the pattern of the ice, and in the water, where they move past each other. They jiggle equally strongly, because both are at 0 degrees. The water needs 8 percent less room */
  const shake = (i, t) => [2.4 * Math.sin(t * 4.6 + i * 2.3), 2.4 * Math.cos(t * 4.1 + i * 3.1)], SPOT = [[394, 88], [440, 86], [486, 90], [408, 111], [454, 109], [490, 113], [392, 134], [432, 133], [474, 135]];
  const free = [
    { say: 'An ice cube at 0 degrees melts. Then it is water, and it is still at 0 degrees.', at: [0, .95], first: 1, draw: p => p.r4(62, 34, 118, 118).t('0 #oC', 121, 184, { s: 36, a: 'center' }).c('r').t('"heat"', 273, 62, { s: 36, a: 'center' }).a(206, 94, 340, 94, { h: 16, w: 1.5 }).c('k').pl([[366, 34], [366, 154], [516, 154], [516, 34]]).c('b').wave(369, 513, 66, 1.8, 24).c('k').t('0 #oC', 441, 184, { s: 36, a: 'center' }), live: (p, t) => { const P = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const q = shake(i, t); return [86 + 35 * (i % 3) + q[0], 58 + 35 * Math.floor(i / 3) + q[1]]; }); p.c('s'); P.forEach((q, n) => { if (n % 3 < 2) p.l(...q, ...P[n + 1], .7); if (n < 6) p.l(...q, ...P[n + 3], .7); }); p.c('b'); P.forEach(q => p.dot(...q, 4.6)); SPOT.forEach(([x, y], i) => { const q = shake(i + 9, t); p.dot(x + q[0] + 10 * Math.sin(t * (.5 + .07 * (i % 4)) + i * 2), y + q[1] + 4 * Math.sin(t * (.43 + .06 * (i % 3)) + i * 4.4), 4.6); }); } },
    { say: 'With mass times c times delta T, the heat would be zero, because delta T is zero. Ice would melt for free.', at: [.02, .7], draw: p => p.t('Q = mc#DT = 0', 166, 272, { s: 44, a: 'center' }) },
    { say: 'But melting takes a lot of heat. This heat does not make the molecules faster. It loosens their hold on each other.', at: [0, .28], draw: p => p.c('r').cv([[34, 292], [150, 274], [300, 250]], false, 1.5).c('k') },
    { say: 'So melting has its own formula, without delta T. The other one is for things that get warmer or colder.', at: [.02, .6], draw: p => p.t('Q = mL', 444, 272, { s: 54, a: 'center' }).c('g').w(1.2).r4(340, 226, 208, 92).w(1) }
  ];

  L.raises['unit-6'] = [
    { id: 'heat', q: 'What is the difference between heat and temperature?', ways: [jiggle, pour], check: { q: 'You warm a cup of water and a full bucket, each with the same kind of candle for five minutes. What is the same for both?', note: 'No heat gets lost.', a: [['The heat that they take up', 'Exactly. The same candle gives the same heat. But the cup gets much warmer.'], ['Their final temperature', 'There is much more water in the bucket. So the same heat makes it only a little warmer.'], ['Nothing', 'Both candles are the same, and they burn for the same time. So they give the same heat.']] } },
    { id: 'metal', q: 'Why does metal feel colder than wood?', ways: [plates, rooms], check: { q: 'In the same room, a tile floor feels colder than a carpet. Why?', a: [['Tiles carry heat away faster', 'Exactly. Your feet lose heat faster, and that is what you feel.'], ['Tiles are colder', 'Both are in the same room. So both are at the same temperature.'], ['Cold flows into your feet', 'There is no cold that flows. Only heat flows, and it leaves your feet.']] } },
    { id: 'formula', q: 'When do I use *mc*\u0394*T*, and when *mL*?', ways: [curve, free], check: { q: 'A puddle at 0 \u00b0C turns into ice at 0 \u00b0C. Which formula gives the heat?', a: [['*Q* = *mL*', 'Exactly. It freezes, and the temperature stays the same.'], ['*Q* = *mc*\u0394*T*', 'It is at 0 degrees before and after. So delta T would be zero.'], ['Both, one after the other', 'Only one thing happens here. It freezes, but it does not get colder.']] } }
  ];
})();
