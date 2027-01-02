/* Raise your hand, Chapter 10: Rotation and Angular Momentum. Three questions that students often have, each one with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, TAU = 2 * Math.PI, soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, loop = I.loop; L.raises = L.raises || {};

  /* ---------- 1: the skater ----------
     How far out the hands are (1 = far out, OUT = pulled in) and how far the skater has turned. The arms stay out until the professor talks about it, then they go in and out. I grows with the square of the distance, I times omega stays the same: with the arms in, the spin is three times as fast */
  const OUT = .385, FIRST = 9.2, CYC = 7.6, far = t => { if (t < FIRST) return 1; const u = (t - FIRST) % CYC; return 1 - (1 - OUT) * (soft(u / .9) - soft((u - 4.3) / .9)); }, rate = t => { const r = far(t); return 1.65 * 4.6 / (1 + 3.6 * r * r); };
  const DT = .02, TAB = (() => { const a = [0]; for (let i = 1; i <= CYC / DT; i++) a.push(a[i - 1] + rate(FIRST + (i - .5) * DT) * DT); return a; })(), ALL = TAB[TAB.length - 1];
  const turned = t => { if (t < FIRST) return rate(0) * t; const u = (t - FIRST) % CYC, n = Math.floor((t - FIRST) / CYC), i = Math.min(TAB.length - 2, Math.floor(u / DT)); return rate(0) * FIRST + n * ALL + TAB[i] + (TAB[i + 1] - TAB[i]) * (u / DT - i); };
  const ring = (p, x, y, r, ry, w) => { for (let i = 0, n = Math.round(r / 4.2); i < n; i++) p.arc(x, y, r, i * TAU / n, (i + .55) * TAU / n, w || .8, ry); };
  /* the skater from the side on the ice, the blade at x, y. The hands run on a flat circle. Here the arms go in 3.2 seconds later, when the professor says it */
  const skater = (p, t) => {
    p.l(14, 324, 232, 324, 1.2).l(36, 334, 66, 334, .6).l(160, 335, 206, 335, .6); t -= 3.2; const x = 122, y = 322, q = turned(t), r = far(t), R = 92 * r, h = y - 152, at = a => [x + R * Math.cos(a), h + R * .17 * Math.sin(a)], len = Math.min(2.5, rate(t) * .5);
    [[q, 'o'], [q + Math.PI, 'b']].forEach(([a, c]) => { const e = at(a), tail = []; for (let i = 0; i <= 14; i++) tail.push(at(a - len * i / 14)); p.c('s').add(tail, .8).c('k').cv([[x, h], [(x + e[0]) / 2, (h + e[1]) / 2 + 26 * (1 - r)], e], false, 1.1).c(c).dot(e[0], e[1], 5); });
    p.c('k').o(x, y - 183, 19).l(x, y - 164, x, y - 88, 1.1).pl([[x, y - 88], [x - 3, y - 44], [x, y - 7]], false, 1.1).pl([[x, y - 88], [x + 12 * Math.cos(q), y - 52], [x + 3, y - 20]], false, 1.1).l(x - 11, y - 5, x + 11, y - 5, 1.3);
    const f = q + Math.PI / 2; [-.42, .42].forEach(e => { const a = f + e; if (Math.sin(a) > .1) p.dot(x + 17 * Math.cos(a), y - 186, 1.5); }); const m = []; for (let i = -4; i <= 4; i++) { const a = f + i * .1; if (Math.sin(a) > .1) m.push([x + 17 * Math.cos(a), y - 173 - i * i * .22]); } if (m.length > 2) p.add(m, .8);
  };
  /* I times omega, each one as large as it is */
  const product = (p, name, y, i, w, c) => { if (name) p.c('s').t(name, 250, y + 3, { s: 31 }); if (i) p.c(c).t('I', 404, y, { s: i, a: 'center' }); if (w) p.c('k').t('*', 444, y, { s: 34, a: 'center' }).c(c).t('#w', 488, y, { s: w, a: 'center' }).c('k').t('=', 532, y + 2, { s: 34, a: 'center' }).c('b').t('L', 570, y, { s: 52, a: 'center' }).c('k'); };
  const skate = [
    { say: 'Ice is slippery, and nobody pushes the skater. So their angular momentum has to stay the same.', at: [.48, .97], first: 1, draw: p => p.t('L = I#w', 412, 46, { s: 56, a: 'center' }).c('b').t('"L stays the same"', 412, 100, { s: 38, a: 'center' }), live: skater },
    { say: 'It is a product. How hard it is to turn the skater, times how fast they turn.', at: [.2, .97], draw: p => product(p, '"arms out"', 190, 74, 36, 'k') },
    { say: 'With the arms in, the mass is closer to the axis. Now the skater is not so hard to turn.', at: [.1, .9], draw: p => product(p, '"arms in"', 292, 36, 0, 'r') },
    { say: 'The product has to stay the same. So the spin gets faster, and nobody had to push.', at: [.3, .9], draw: p => product(p, '', 292, 0, 74, 'r') }
  ];
  /* the skater from above, one hand in orange */
  const X = 156, Y = 184, BIG = 128;
  const above = (p, t) => { const q = turned(t), r = BIG * far(t), len = Math.min(2.3, rate(t) * .45), tail = []; for (let i = 0; i <= 16; i++) tail.push([X + r * Math.cos(q - len * i / 16), Y + r * Math.sin(q - len * i / 16)]); p.c('o').add(tail, .9).at(X, Y, z => { const b = 20 * (1 - far(t)) / (1 - OUT); z.c('k').el(0, 0, 30, 13, 1.1); [1, -1].forEach(k => z.cv([[29 * k, 1], [(r * .5 + 15 + b * .4) * k, b], [r * k, 0]], false, 1.2)); z.dot(-r, 0, 4.4).o(0, 0, 15, 1.2).pl([[-4, 14], [0, 21], [4, 14]]).c('o').dot(r, 0, 7); }, q).c('k'); };
  const hand = [
    { say: 'Look at the skater from above, and watch only one hand.', at: [0, .6], first: 1, draw: p => { p.c('s').t('"from above"', 156, 342, { s: 30, a: 'center' }); }, live: above },
    { say: 'With the arm out, it runs on a big circle. One turn is a long way.', at: [.2, .95], draw: p => { p.c('b'); ring(p, X, Y, BIG, BIG); p.t('"one turn, arm out:"', 318, 54, { s: 32 }).l(320, 92, 320 + 2 * BIG, 92, 1.7); } },
    { say: 'Now the arm pulls it in. The hand is still fast, but here one turn is a short way.', at: [.35, .97], draw: p => { p.c('r'); ring(p, X, Y, BIG * OUT, BIG * OUT); p.t('"one turn, arm in:"', 318, 158, { s: 32 }).l(320, 196, 320 + 2 * BIG * OUT, 196, 1.7); } },
    { say: 'So the hands get ahead, and they take the whole body along. That is the faster spin.', at: [.1, .9], draw: p => p.c('k').t('"The hands pull"', 444, 258, { s: 36, a: 'center' }).t('"the body along."', 444, 302, { s: 36, a: 'center' }).c('g').w(1.2).r4(320, 230, 250, 100).w(1) }
  ];

  /* ---------- 2: the race down the ramp ---------- a ring puts 1/2 of its energy into turning, a solid ball 2/7 */
  const TILT = Math.atan(.25), ramp = (p, x, y, l) => p.l(x, y, x + l, y + .25 * l, 1.3);
  /* mass, drawn as 20 dots: all of it at the rim, or spread out, so that the mean of the squared distance is 2/5 */
  const body = (p, x, y, r, solid, q, only) => p.at(x, y, z => { z.c('o'); if (only !== 'dots') { z.o(0, 0, r, 1.2); if (!solid) z.o(0, 0, r * .68, 1); } if (only !== 'rim') { const d = Math.max(1.5, r * .062), put = (R, n, k) => { for (let i = 0; i < n; i++) z.dot(R * r * Math.cos(k + i * TAU / n), R * r * Math.sin(k + i * TAU / n), d); }; if (solid) { z.dot(0, 0, d); put(.34, 5, 0); put(.62, 8, .3); put(.86, 6, .1); } else put(.84, 20, 0); } z.c('k'); }, q);
  const RR = 25, WAIT = 4.6, GO = [[22, 84, 1, false, 0], [22, 210, .4, true, 1.5]];
  /* they come one after the other when the professor names them, wait at the top, and start together */
  const rolling = (p, t) => { const u = Math.max(0, t - WAIT) % 4.6; GO.forEach(([x, y, k, solid, from]) => { if (t < from) return; /* a = g sin / (1 + k): the ball needs 2.3 s, the ring 2.75 s */ const s = Math.min(240, .5 * 90.7 * 1.4 / (1 + k) * u * u), d = RR + 2 + s, c = Math.cos(TILT), n = Math.sin(TILT); body(p, x + d * c + (RR + 2) * n, y + d * n - (RR + 2) * c, RR, solid, s / RR); }); };
  const bar = (p, y, part) => { const x = 336, W = 238, m = W * part; p.c('b').r4(x, y, m, 36, 1.1).shade(x, y, m, 36, 9).c('r').r4(x + m, y, W - m, 36, 1.1).shade(x + m, y, W - m, 36, 9); };
  const energy = [
    { say: 'A ring and a solid ball start at the same height, with the same mass. So they have the same energy.', at: [0, .5], first: 1, draw: p => GO.forEach(([x, y], i) => { ramp(p, x, y, 284); p.l(306, y + 71, 306 + 13, y + 71 - 52, 1.5).t(i ? '"solid ball"' : '"ring"', 336, y + 18, { s: 34 }); }), live: rolling },
    { say: 'This energy has two jobs. It moves the thing along, and it makes it turn.', at: [.1, .9], draw: p => p.t('"energy" = {b:"moving"} + {r:"turning"}', 320, 28, { s: 38, a: 'center' }) },
    { say: 'In the ring, all of the mass is at the rim. Half of the energy goes into turning.', at: [.4, .95], draw: p => bar(p, 126, .5) },
    { say: 'In the ball, a lot of mass is close to the middle. Turning takes less, so more is left for moving.', at: [.3, .95], draw: p => { bar(p, 256, 5 / 7); p.c('g').t('"more" {b:"moving"} -> "the ball wins"', 300, 334, { s: 38, a: 'center' }); } }
  ];
  /* the same race with forces: along the ramp, gravity pulls with 1, friction holds back with k / (1 + k) */
  const PULL = 118, SL = Math.atan(.36), two = [[18, 92, 1, false], [314, 92, .4, true]], con = (x, y) => [x + 128, y + .36 * 128], mid = (x, y) => [x + 128 + 48 * Math.sin(SL), y + .36 * 128 - 48 * Math.cos(SL)], along = (p, x, y, l, o) => p.a(x, y, x + l * Math.cos(SL), y + l * Math.sin(SL), o);
  const force = [
    { say: 'Look at the place where the ring and the ball touch the ramp. There, friction makes them turn.', at: [0, .96], draw: p => { two.forEach(([x, y, k, solid]) => { p.l(x, y, x + 266, y + .36 * 266, 1.3); body(p, ...mid(x, y), 46, solid, .2, 'rim'); p.c('r').dot(...con(x, y), 3.4).c('k'); }); two.forEach(([x, y]) => { const [X, Y] = mid(x, y), a = X + 62 * Math.cos(-.9), b = Y + 62 * Math.sin(-.9); p.arc(X, Y, 62, -2.5, -.9, 1.2).pl([[a - 14, b - 1], [a, b], [a + 1, b - 14]], false, 1.2); }); two.forEach(([x, y, k, solid]) => body(p, ...mid(x, y), 46, solid, .2, 'dots')); } },
    { say: 'But this friction points up the ramp. So it also holds them back.', at: [.05, .9], draw: p => two.forEach(([x, y, k], i) => { const [a, b] = con(x, y); p.c('r'); along(p, a - 4, b + 13, -PULL * k / (1 + k), { h: 13, w: 1.8 }); if (!i) p.t('"friction"', x - 2, y + 82, { s: 32 }); }) },
    { say: 'In the ring, all of the mass is at the rim. So it takes a lot of friction to turn it. The ball takes less.', at: [.1, .95], draw: p => p.t('"ring"', 150, 234, { s: 36, a: 'center' }).t('"solid ball"', 446, 234, { s: 36, a: 'center' }).c('r').t('"held back a lot"', 150, 278, { s: 34, a: 'center' }).t('"held back less"', 446, 278, { s: 34, a: 'center' }) },
    { say: 'Gravity pulls both down the ramp equally hard. The ball is held back less, so it wins.', at: [.05, .9], draw: p => { two.forEach(([x, y]) => { p.c('b'); along(p, ...mid(x, y), PULL, { h: 13, w: 1.8 }); }); p.t('"pull"', 232, 74, { s: 32 }).c('g').t('"The ball wins."', 300, 332, { s: 40, a: 'center' }); } }
  ];

  /* ---------- 3: the moment of inertia ---------- */
  /* two sticks with the same weights get the same torque, and later the same brake. Twice as far out: a quarter of the turning in the same time */
  const sticks = (p, t) => { const u = loop(t, 4.2, .9), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); [[136, 31, 2 * TAU * e], [460, 62, TAU / 2 * e]].forEach(([x, r, q]) => p.at(x, 234, z => z.c('k').l(-74, 0, 74, 0, 1.2).c('o').dot(r, 0, 8).dot(-r, 0, 8).c('k').o(0, 0, 5).dot(0, 0, 2), q)); };
  const plain = [
    { say: 'It is another name for rotational inertia. It tells you how hard it is to get something turning.', at: [.4, .97], draw: p => { p.c('r').t('I', 342, 40, { s: 56, a: 'center' }).t('"hard to turn"', 376, 42, { s: 36 }).c('k').o(450, 106, 30, 1.2).o(450, 106, 5); for (let i = 0; i < 6; i++) { const a = .3 + i * TAU / 6; p.l(450 + 6 * Math.cos(a), 106 + 6 * Math.sin(a), 450 + 29 * Math.cos(a), 106 + 29 * Math.sin(a), .8); } p.c('r').arc(450, 106, 42, -.9, .5, 1.3).pl([[476, 123], [487, 126], [493, 115]], false, 1.3); } },
    { say: 'So it is the twin of mass. Mass tells you how hard it is to get something moving.', at: [.1, .95], draw: p => p.c('b').t('m', 44, 42, { s: 56, a: 'center' }).t('"hard to move"', 80, 42, { s: 36 }).c('k').r4(144, 80, 64, 52, 1.2).ground(60, 262, 134, 15).c('b').a(76, 106, 138, 106, { h: 13, w: 1.6 }) },
    { say: 'But here it also counts where the mass sits. Look at these two. Both get the same twist.', at: [.62, .98], first: 1, draw: p => p.c('g').t('"same twist"', 300, 234, { s: 31, a: 'center' }), live: sticks },
    { say: 'Twice as far from the axis, the same weights count four times as much.', at: [.05, .9], draw: p => p.c('k').t('"close:"  {r:I}', 136, 334, { s: 36, a: 'center' }).t('"twice as far:"  {r:4I}', 454, 334, { s: 36, a: 'center' }) }
  ];
  /* somebody from above, the bottles at the angle a from the front and at the distance r. t: seconds since they began to twist */
  const twist = (p, x, r, a, t) => p.at(x, 160, z => { const k = r > 60, h = [Math.sin(a) * r, Math.cos(a) * r]; z.c('k').el(0, 0, 36, 15, 1.1); [1, -1].forEach(s => { z.c('k').cv([[34 * s, 2], [(k ? (34 + h[0]) / 2 : 42) * s, k ? 3 : 20], [h[0] * s, h[1]]], false, 1.2).c('b').o(h[0] * s, h[1], 10.5, 1.3).dot(h[0] * s, h[1], 2.6); }); z.c('k').o(0, 0, 17, 1.2).pl([[-4, 16], [0, 24], [4, 16]]); }, .42 * soft(t / .8) * Math.sin(Math.max(0, t) * 2.3));
  const way = (p, x, r, mid, half) => { const at = q => [x + r * Math.cos(q), 160 + r * Math.sin(q)]; p.c('r').arc(x, 160, r, mid - half, mid + half, 1.5); [1, -1].forEach(s => { const e = at(mid + half * s), d = mid + half * s + s * Math.PI / 2; p.pl([.5, 0, -.5].map(o => o ? [e[0] - 11 * Math.cos(d + o), e[1] - 11 * Math.sin(d + o)] : e), false, 1.5); }); };
  const bottles = [
    { say: 'Try this at home. Take a bottle of water in each hand, and hold both close to your chest.', at: [.25, .9], first: 1, draw: p => p.c('s').t('"from above"', 300, 26, { s: 30, a: 'center' }), live: (p, t) => twist(p, 128, 40, .5, t - 5.8) },
    { say: 'Now twist left and right. No problem. The bottles hardly have to move.', at: [.1, .9], draw: p => { way(p, 128, 64, Math.PI / 2, .262); p.t('"a short way"', 128, 274, { s: 34, a: 'center' }); } },
    { say: 'Then stretch out your arms, and twist again. The same bottles, but now it is hard work.', at: [.4, .9], first: 1, draw: p => p.c('k').t('"the same bottles"', 300, 66, { s: 36, a: 'center' }), live: (p, t) => twist(p, 424, 128, Math.PI / 2, t - 2.2) },
    { say: 'Each bottle has to move a long way, and fast. What you feel there is the moment of inertia.', at: [.05, .95], draw: p => { way(p, 424, 152, 0, .354); way(p, 424, 152, Math.PI, .354); p.t('"a long way, and fast"', 424, 274, { s: 34, a: 'center' }).c('k').t('"small"  {r:I}', 128, 328, { s: 40, a: 'center' }).t('"large"  {r:I}', 424, 328, { s: 40, a: 'center' }); } }
  ];

  L.raises['chapter-10'] = [
    { id: 'skater', q: 'Why does a skater spin faster with the arms in?', ways: [skate, hand], check: { q: 'You spin on a chair with your legs stretched out. Now you pull your legs in. What happens?', a: [['You spin faster', 'Exactly. The mass comes closer to the axis, and the spin gets faster.'], ['You spin more slowly', 'That happens when you stretch them out again.'], ['Nothing changes', 'The angular momentum stays the same. But now you are easier to turn.']] } },
    { id: 'ramp', q: 'Why does a solid ball win the race down a ramp?', ways: [energy, force], check: { q: 'A cookie and a bracelet roll down the same ramp. Which one wins?', note: 'Nothing slips.', a: [['The cookie', 'Exactly. A lot of its mass is close to the middle, so less of its energy goes into turning.'], ['The bracelet', 'All of its mass is at the rim. So turning takes a lot of its energy.'], ['They arrive together', 'The weight does not matter here. But the shape does, and these are two different shapes.']] } },
    { id: 'inertia', q: 'What is a moment of inertia, in plain words?', ways: [plain, bottles], check: { q: 'You twist a rod around its middle. Now you put a lump of clay on it. Where does the clay make twisting the hardest?', a: [['At one end', 'Exactly. There it is far from the axis, so it counts a lot.'], ['In the middle', 'There it sits right at the axis. It hardly has to move.'], ['It is the same everywhere', 'The mass is the same. But it also counts how far from the axis it sits.']] } }
  ];
})();
