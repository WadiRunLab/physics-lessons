/* Raise your hand, Unit 12: Magnetism. Three questions that students often have. Each one has two answers, so that the professor can explain it another way, and a small question at the end.
   { id, q: the question, ways: [[step, ...], [step, ...]], check: { q, note, a: [[answer, what the professor says], ...] } }, the first answer is right.
   A step: { say: the sentence, at: [from, to] the part of the sentence in which the drawing appears, draw: p => what is written on the board, live: (p, t) => what keeps moving from then on, first: 1 when it moves from the beginning }. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, { sin, cos, atan2, PI, max, min, abs } = Math; L.raises = L.raises || {};
  /* a smooth trip that begins at the time a and takes d seconds: [how far it has come, 0 to 1, how fast it is, 1 at most] */
  const trip = (t, a, d) => { const u = max(0, min(1, (t - a) / d)); return [u * u * (3 - 2 * u), 4 * u * (1 - u)]; };
  /* A scene that follows the sentences: every step of it is scene(number, what is written), and the newest step shows f(p, number, seconds since this sentence began) */
  const film = f => { let now = 0; return (k, draw) => ({ first: 1, draw: p => { now = k; draw(p); }, live: (p, t) => { if (now === k) f(p, k, t); } }); };
  /* a magnet goes in, rests, comes out, rests: { x: how far in, v: how fast }. The current is biggest in the middle of the trip, when a pole goes through the end of the coil */
  const inOut = t => { const z = t % 7.4, [a, v] = trip(z, .6, 1.4), [b, w] = trip(z, 3.8, 1.4); return { x: a - b, v: v - w }; };
  /* a field that points away from you */
  const crosses = (p, list) => { p.c('s'); list.forEach(([x, y]) => p.l(x - 5, y - 5, x + 5, y + 5, .8).l(x - 5, y + 5, x + 5, y - 5, .8)); return p.c('k'); };

  /* ---------- 1: a charge that stands still ---------- plus charges, and the field points away from you, so they fly counterclockwise */
  const LOOP = [84, 122, 162, 200];
  const charges = [
    { say: 'Magnetism is something between moving charges. In a magnet, the electrons in the atoms act like tiny currents.', at: [.36, .96], draw: p => { p.r4(52, 44, 180, 76, 1.2).c('b').t('"S"', 28, 82, { s: 40, a: 'center' }).c('r').t('"N"', 258, 82, { s: 40, a: 'center' }); LOOP.forEach(x => p.c('s').arc(x, 82, 9, -PI / 2, PI / 2, .6, 25).c('o').arc(x, 82, 9, PI / 2, PI * 1.5, 1.1, 25)); p.t('"tiny currents"', 142, 154, { s: 34, a: 'center' }); }, live: (p, t) => LOOP.forEach((x, i) => { /* arrowheads run around. In front the currents go down, so the north pole is at the right */ const q = i - t * 2.6, X = x + 9 * cos(q), Y = 82 + 25 * sin(q), a = atan2(-25 * cos(q), 9 * sin(q)); p.c(cos(q) > 0 ? 's' : 'o').add([[X - 11 * cos(a - .6), Y - 11 * sin(a - .6)], [X, Y], [X - 11 * cos(a + .6), Y - 11 * sin(a + .6)]], 1.4); }) },
    { say: 'Their field pushes only on other charges that move. This one flies across it, so it is pushed from the side.', at: [0, .5], draw: p => crosses(p, [330, 382, 434, 486, 538, 588].flatMap(x => [30, 80, 130, 180].map(y => [x, y]))).c('s').t('"field of the magnet"', 459, 216, { s: 32, a: 'center' }), live: (p, t) => { const q = 1.2 - t * 1.5, c = cos(q), s = sin(q), x = 498 + 62 * c, y = 105 + 62 * s; p.charge(x, y, 13, true).c('b').a(x + 16 * s, y - 16 * c, x + 54 * s, y - 54 * c, { h: 13, w: 1.3 }).c('r').a(x - 16 * c, y - 16 * s, x - 52 * c, y - 52 * s, { h: 13, w: 1.3 }); } },
    { say: 'This one stands still. So the field does nothing to it.', at: [0, .8], draw: p => p.charge(356, 105, 13, true).c('b').t('v = 0', 356, 155, { s: 32, a: 'center' }) },
    { say: 'You see it in the equation, too. When the speed is zero, the push is zero.', at: [.1, .95], draw: p => p.t('{r:F} = q{b:v}B', 44, 286, { s: 58 }).a(238, 288, 286, 288, { h: 14 }).t('{b:v = 0:}  {r:F = 0}', 312, 286, { s: 50 }).c('g').w(1.2).r4(298, 246, 276, 80).w(1) }
  ];
  /* the spoon rests. Then it goes slowly to the right and fast to the left: twice the speed, twice the push */
  const spoon = film((p, k, t) => { const z = k ? t % 4.8 : 0, [a, v] = trip(z, .3, 2), [b, w] = trip(z, 2.5, 1), x = 94 + 80 * (a - b), f = 26 * v - 52 * w, d = f < 0 ? -1 : 1; p.w(1.3).l(x, 18, x, 186).el(x, 208, 14, 23).w(1); if (abs(f) > 5) p.c('b').a(x + d * 7, 42, x + d * 7 + f, 42, { h: 13, w: 1.4 }).c('r').a(x - d * 18, 208, x - d * 18 - f, 208, { h: 13, w: 1.4 }); });
  const honey = [
    { say: 'Hold a spoon still in a jar of honey. The honey does not push it to any side.', at: [0, .8], ...spoon(0, p => p.cv([[46, 68], [50, 78], [44, 92], [42, 190], [44, 284], [60, 300], [134, 302], [208, 300], [224, 284], [226, 190], [224, 92], [218, 78], [222, 68]], false, 1.3).l(46, 68, 222, 68).c('o').wave(45, 223, 112, 2, 44, 0, 1.2).r4(80, 244, 108, 42).t('"honey"', 134, 265, { s: 34, a: 'center' })) },
    { say: 'Stir, and it pushes at once. Stir faster, and it pushes harder.', at: [.05, .9], ...spoon(1, p => p.c('b').t('"speed"', 84, 330, { s: 34, a: 'center' }).c('r').t('"push"', 186, 330, { s: 34, a: 'center' })) },
    { say: 'A magnetic field works like that, too. No speed, no push. Twice the speed, twice the push.', at: [.1, .97], draw: p => { crosses(p, [[300, 24], [300, 92], [402, 92], [476, 92], [550, 92], [402, 196], [476, 196], [550, 196], [402, 254], [476, 254], [550, 254]]); p.c('s').t('"field"', 516, 152, { s: 30 }).charge(340, 46, 14, true).c('k').t('{b:v = 0}   {r:F = 0}', 384, 46, { s: 36 }); p.charge(340, 152, 14, true).c('b').a(357, 152, 427, 152, { h: 14, w: 1.5 }).t('v', 446, 150, { s: 36, a: 'center' }).c('r').a(340, 135, 340, 93, { h: 14, w: 1.5 }).t('F', 318, 114, { s: 36, a: 'center' }); p.charge(340, 316, 14, true).c('b').a(357, 316, 497, 316, { h: 14, w: 1.5 }).t('2v', 526, 314, { s: 36, a: 'center' }).c('r').a(340, 299, 340, 215, { h: 14, w: 1.5 }).t('2F', 312, 256, { s: 36, a: 'center' }); } },
    { say: 'One thing is different. Honey slows the spoon down. The field pushes from the side, so the charge turns.', at: [.5, .96], draw: p => { const q = []; for (let i = 0; i <= 12; i++) { const a = .12 + i * .09; q.push([340 + 120 * sin(a), 316 - 120 * (1 - cos(a))]); } p.c('g').w(1.3).cv(q).w(1); const [x, y] = q[12]; p.pl([[x - 15, y + 3], [x, y], [x - 1, y + 15]]); } }
  ];

  /* ---------- 2: cut a magnet in two ---------- the tiny magnets point from S to N */
  const S = (p, x, y, s) => p.c('b').t('"S"', x, y, { s: s || 46, a: 'center' }).c('k'), N = (p, x, y, s) => p.c('r').t('"N"', x, y, { s: s || 46, a: 'center' }).c('k');
  const tiny = (p, x, y) => { p.c('g'); [22, 66, 110].forEach(q => [-14, 14].forEach(d => p.a(x + q, y + d, x + q + 29, y + d, { h: 9 }))); return p.c('k'); }, half = (p, x, y) => tiny(p.r4(x, y - 36, 160, 72, 1.3), x, y);
  let apart = 0;
  const cut = [
    { say: 'You get two smaller magnets. Each one has a north pole and a south pole.', draw: p => N(S(p.r4(140, 26, 320, 72, 1.3), 110, 62), 490, 62) },
    { say: 'A magnet is full of tiny magnets, and they point the same way.', at: [.1, .95], draw: p => tiny(tiny(p, 140, 62), 300, 62) },
    { say: 'Now I cut it. On one side of the cut there are only north ends, on the other side only south ends.', at: [0, .22], draw: p => { apart = 0; p.c('r').w(1.3).dash(300, 8, 300, 118, 15).w(1); }, live: (p, t) => { const d = apart ? 76 : 76 * trip(t, .3, 1.8)[0]; half(p, 140 - d, 212); half(p, 300 + d, 212); S(p, 110 - d, 212); N(p, 490 + d, 212); } },
    { say: 'So each piece has both poles again. A pole never comes alone.', at: [.08, .95], draw: p => { apart = 1; S(N(p, 260, 212), 340, 212).c('g').w(1.2).el(260, 212, 25, 30).el(340, 212, 25, 30).w(1).c('k').t('"never alone"', 300, 314, { s: 46, a: 'center' }); } }
  ];
  /* n oryxes in a line, and under them a magnet of the same length: N is in front, S at the back */
  const line = (p, x, y, n, step) => { for (let i = 0; i < n; i++) p.oryx(x + 31 + i * 80, y, .78, { step }); return p; }, bar = (p, x, y, n) => N(S(p.r4(x, y, n * 80 - 5, 32, 1.2), x + 17, y + 16, 29), x + n * 80 - 23, y + 16, 29);
  const parade = [
    { say: 'Picture four oryxes in a line. They all look to the right.', draw: p => line(p, 20, 100, 4) },
    { say: 'In front there is a head, and at the back there is a tail. A magnet is like that, with north and south.', at: [.55, .97], draw: p => bar(p, 20, 108, 4) },
    { say: 'Two of them walk ahead. Now there are two lines, and each one has a head and a tail.', at: [0, .2], first: 1, draw: p => bar(line(p, 20, 250, 2), 20, 258, 2), live: (p, t) => { const x = 180 + 240 * trip(t, .9, 4)[0]; bar(line(p, x, 250, 2, .25 + (x - 180) / 6), x, 258, 2); } },
    { say: 'You can go on until one oryx is left. Even that one has both ends. So does the smallest magnet.', at: [.05, .95], draw: p => bar(line(p, 460, 100, 1), 460, 108, 1).t('"always both ends"', 300, 328, { s: 42, a: 'center' }) }
  ];

  /* ---------- 3: only a moving magnet makes a current ---------- */
  /* 0: the strong magnet lies in the coil and comes out. 1: it goes in. 2: it rests. 3: the coil goes off the magnet and back.
     x: how far the magnet is in, c: how far the coil is away, v: how fast the field in the coil grows. A slow trip moves the needle less */
  const induce = film((p, k, t) => {
    let x = 1, c = 0, v = 0; if (!k) { const [a, w] = trip(t, 3.4, 2.1); x = 1 - a; v = -w; } else if (k === 1) { [x, v] = trip(t, 1.6, 3.5); v *= .6; } else if (k === 3) { const z = t % 6.8, [a, w] = trip(z, .8, 2.3), [b, u] = trip(z, 3.7, 2.3); c = a - b; v = .9 * (u - w); }
    const X = 232 - 200 * c, a = -PI / 2 + .9 * v * min(1, max(0, 5 * (x - c) - .2)); p.magnet(20 + 208 * x, 97, 150, 42, { s: 30 }).c('o').coil(X, X + 140, 118, 52, 6).pl([[X + 140, 66], [X + 140, 42], [472, 42], [472, 56]]).pl([[X, 66], [X, 20], [546, 20], [546, 56]]); if (k || t > 1.8) p.c('r').w(1.5).l(509, 166, 509 + 62 * cos(a), 166 + 62 * sin(a));
  });
  const coil = [
    { say: 'The coil does not notice how strong the field in it is. It notices only when the field changes.', at: [0, .3], ...induce(0, p => p.r4(434, 56, 150, 122, 1.2).arc(509, 166, 72, -2.5, -.64).l(509, 94, 509, 104, 1.3).t('0', 509, 76, { s: 26, a: 'center' }).t('"A"', 562, 156, { s: 26, a: 'center' }).dot(509, 166, 5)) },
    { say: 'Push the magnet in, and the field in the coil grows. Now the needle moves. There is a current.', at: [.25, .97], ...induce(1, p => p.t('"the field changes"', 24, 236, { s: 36 }).a(398, 238, 440, 238, { h: 14 }).c('r').t('"current"', 458, 236, { s: 36 })) },
    { say: 'Hold it still. The field is strong, but it stays the same. So the needle is back at zero.', at: [.2, .96], ...induce(2, p => p.t('"the field stays the same"', 24, 284, { s: 36 }).a(398, 286, 440, 286, { h: 14 }).c('r').t('0 A', 458, 284, { s: 36 })) },
    { say: 'You can also hold the magnet and move the coil. It is the change that counts.', at: [.1, .7], ...induce(3, p => p.c('g').a(92, 190, 312, 190, { h: 14, w: 1.4, both: 1 }).t('"Moving the coil works, too."', 24, 334, { s: 36 })) }
  ];
  /* a coil on a table, and a lamp above it */
  const station = (p, x) => p.l(x - 10, 197, x + 102, 197, 1.3).l(x + 4, 197, x + 2, 250).l(x + 88, 197, x + 90, 250).c('o').coil(x, x + 92, 159, 36, 5).pl([[x, 123], [x, 58], [x + 26, 58]]).pl([[x + 92, 123], [x + 92, 58], [x + 66, 58]]).c('k').lamp(x + 46, 58, 20);
  const work = [
    { say: 'Think of the energy. A current that lights a lamp needs energy, all the time.', draw: p => station(p, 92).ground(30, 246, 250) },
    { say: 'A magnet that lies still does no work. If it could light the lamp, you would have free light forever.', at: [.02, .95], draw: p => p.magnet(92, 144, 92, 30, { s: 24 }).t('"no work,"', 138, 292, { s: 38, a: 'center' }).t('"no light"', 138, 332, { s: 38, a: 'center' }) },
    { say: 'Now push the magnet in. The coil pushes back, and you feel it. You do work.', at: [0, .35], draw: p => station(p.c('s').l(264, 20, 264, 346, .8).c('k'), 470).ground(282, 584, 250), live: (p, t) => { const q = inOut(t), x = 298 + 126 * q.x, g = q.v * q.v; p.man(x, 250, 130, { arms: [77, 83], step: .35 + 126 * q.x / 52 * PI }).magnet(x + 39, 144, 92, 30, { s: 24 }); if (g > .08) { p.c('o'); [-1, -.5, 0, .5, 1, PI - 1, PI - .5, PI, PI + .5, PI + 1].forEach(a => p.l(516 + 26 * sin(a), 58 - 26 * cos(a), 516 + (28 + 17 * g) * sin(a), 58 - (28 + 17 * g) * cos(a), 1.5)); } } },
    { say: 'And this work comes out of the lamp as light and heat.', at: [.05, .8], draw: p => p.t('{b:"your work"}  ->  {o:"light"}', 428, 312, { s: 42, a: 'center' }) }
  ];

  L.raises['unit-12'] = [
    { id: 'still', q: 'Why does a magnet not push a charge that stands still?', ways: [charges, honey], check: { q: 'Two equal charges cross the same field at a right angle. One is twice as fast. Which one is pushed harder?', a: [['The fast one', 'Exactly. Twice the speed, twice the push.'], ['Both equally', 'Then the speed would not matter. But a magnetic push grows with the speed.'], ['The slow one', 'It is the other way around. Less speed means less push.']] } },
    { id: 'cut', q: 'What do I get when I cut a magnet in two?', ways: [cut, parade], check: { q: 'You cut a bar magnet into 4 pieces. How many poles do you have now?', a: [['8 poles', 'Exactly. Each of the 4 pieces has a north pole and a south pole.'], ['2 poles', 'That was before the cuts. Every cut makes two new poles.'], ['4 poles', 'Count again. Every piece has two poles, not only one.']] } },
    { id: 'moving', q: 'Why does only a moving magnet make a current?', ways: [coil, work], check: { q: 'A strong magnet lies in coil A. You pull a weak magnet out of coil B. In which coil does a current flow?', note: 'The two ends of each coil are connected.', a: [['Coil B', 'Exactly. The magnet is weak, but its field in the coil changes.'], ['Coil A', 'That magnet is strong. But it lies still, so nothing changes.'], ['Both coils', 'In coil A nothing changes. So there is no current.']] } }
  ];
})();
