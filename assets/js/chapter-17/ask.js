/* Raise your hand, Chapter 17: Resonance and Hearing. Three questions that students often have, each with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, { PI } = Math, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), part = x => x - Math.floor(x), range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); L.raises = L.raises || {};

  /* ---------- 1: small pushes ---------- */
  /* a child on a swing that hangs at 150, 30. It starts from rest. Every push comes at the left end and gives the same energy, and friction takes a part of it, so the swing grows less and less */
  const P = { x: 150, y: 28, R: 166, T: 2.7 }, wide = t => .74 * (1 - Math.exp(-t / 7)), back = q => [P.x + (P.R - 34) * Math.sin(q), P.y + (P.R - 34) * Math.cos(q)];
  const child = (z, R) => z.c('s').l(0, 0, 0, R, 1.2).c('o').l(-8, R + 2, 28, R + 2, 2).c('k').o(15, R - 72, 14, 1.1).dot(13, R - 75, 1.3).dot(21, R - 75, 1.3).arc(16, R - 71, 7, .3, PI - .7, .9).l(15, R - 58, 14, R - 1, 1.1).pl([[15, R - 46], [9, R - 34], [0, R - 46]], false, 1.1).pl([[14, R - 2], [40, R - 1], [45, R + 27], [53, R + 25]], false, 1.1);
  const swing = (p, t) => {
    const A = wide(t), u = part(t / P.T), q = -A * Math.cos(TAU * u), e = -A * Math.cos(TAU * .2), k = u < .2 ? 0 : ease(lim((u - .2) / .5, 0, 1)), [hx, hy] = u < .2 ? back(q) : [0, 1].map(i => back(e)[i] + (back(-A)[i] - back(e)[i]) * k), h = u < .2 ? q : e + (-A - e) * k;
    p.at(P.x, P.y, z => child(z, P.R), -q); p.c('g').palm(hx - 53 * Math.cos(h), hy + 53 * Math.sin(h), 1.02, PI / 2 - h).c('k');
  };
  /* the energy after n pushes: three quarters of the old energy and the new push */
  const bars = (p, a, b) => { let old = 0; for (let n = 1; n <= b; n++) { const keep = .75 * old; if (n >= a) { const x = 300 + 32 * n; if (keep) p.c('b').r4(x, 246 - keep, 23, keep).shade(x, 246 - keep, 23, keep, 7); p.c('g').r4(x, 246 - keep - 36, 23, 35, 1.2); } old = keep + 36; } p.c('k'); };
  const pushes = [
    { say: 'Give a swing one small push, and it hardly moves.', at: [0, .95], first: 1, draw: p => { p.l(36, 24, 266, 24, 2.2).ground(20, 286, 266).l(318, 247, 586, 247, 1.3).t('"energy"', 312, 34, { s: 38 }); bars(p, 1, 1); }, live: swing },
    { say: 'But it comes back. If you push again just then, the new energy is added to the old energy.', at: [.5, .98], draw: p => { bars(p, 2, 2); p.t('= {b:"old"} + {g:"new"}', 428, 34, { s: 34 }); } },
    { say: 'So every small push counts, and the swing goes higher and higher. That is resonance.', at: [.1, .97], draw: p => { bars(p, 3, 8); p.t('"Many small pushes, one big swing."', 300, 320, { s: 37, a: 'center' }); } },
    { say: 'It stops growing when friction takes out as much in every swing as you put in.', at: [.2, .9], draw: p => p.c('r').dash(322, 100, 584, 100, 15).t('"in = out"', 400, 78, { s: 36, a: 'center' }) }
  ];
  /* the water in a bathtub goes up at one end while it goes down at the other. One push in every round, and each one adds 1 cm, that is 6.2 units. wall: where the left wall is at the height y */
  const TUB = { a: 74, b: 526, y: 162, T: 2.89 }, wall = y => 67 + lim((y - 180) / 46, 0, 1) * 10 + lim((y - 226) / 20, 0, 1) * 34, level = (x, t) => TUB.y - 6.2 * Math.min(10, .4 + t / TUB.T) * Math.cos(PI * (x - TUB.a) / (TUB.b - TUB.a)) * Math.cos(TAU * t / TUB.T);
  const bath = [
    { say: 'Sit in a bathtub and push the water with your open hand. The wave runs to the other end and comes back.', at: [0, .5], first: 1, draw: p => p.w(1.4).cv([[30, 88], [52, 90], [62, 108], [68, 180], [78, 226], [112, 246], [300, 248], [488, 246], [522, 226], [532, 180], [538, 108], [548, 90], [570, 88]]).w(1).cv([[122, 250], [112, 262], [128, 266]]).cv([[478, 250], [488, 262], [472, 266]]).l(16, 268, 586, 268), live: (p, t) => { const l = wall(level(TUB.a, t)), r = 600 - wall(level(TUB.b, t)); p.c('b').add(range(60, u => { const x = l + (r - l) * u; return [x, level(lim(x, TUB.a, TUB.b), t)]; }), 1.6); const x = 360, y = level(x, t); p.c('o').at(x, y + 2, z => z.boat(0, 0, 54).l(0, -5, 0, -46).pl([[0, -46], [22, -14], [0, -12]]), Math.atan((level(x + 8, t) - level(x - 8, t)) / 16)); const h = 122 - 14 * Math.cos(TAU * t / TUB.T); p.c('k').palm(h, 92, 1.62, PI).cv([[h - 13, 92], [h - 20, 62], [h - 30, 34]]).cv([[h + 11, 92], [h + 6, 58], [h - 4, 30]]); } },
    { say: 'Push again just when it comes back, and it gets a little higher. Say, 1 centimeter for every push.', at: [.5, .98], draw: p => p.t('"1 push:"', 30, 298, { s: 38 }).c('g').t('+1 cm', 146, 298, { s: 38 }) },
    { say: 'After 10 pushes, the wave is 10 centimeters high, and the floor is wet. You never pushed hard.', at: [0, .7], draw: p => { p.t('"10 pushes:"', 312, 298, { s: 38 }).c('g').t('+10 cm', 478, 298, { s: 38 }).c('b').drop(562, 128, 6).drop(578, 166, 7).drop(560, 204, 6).el(564, 260, 26, 5); } },
    { say: 'Too early or too late, your hand works against the wave. Then it gets lower again.', at: [0, .9], draw: p => p.t('"wrong moment:"', 150, 336, { s: 37 }).c('r').t('-1 cm', 380, 336, { s: 37 }) }
  ];

  /* ---------- 2: the closed pipe ---------- n quarters of a wave in a pipe from 112 (closed) to 452 (open). S: how fast the lowest tone swings, slowed down a lot */
  const S = TAU * .239, ROW = { 1: 84, 3: 166, 5: 248 }, air = (p, n, k, w) => p.add(range(50, u => [114 + 338 * u, ROW[n] - 19 * k * Math.sin(n * PI / 2 * u)]), w);
  const fits = (p, n) => { p.c('s'); air(p, n, 1, .5); air(p, n, -1, .5); p.c('b').t('[' + n + ' | 4] #l', 472, ROW[n], { s: 36 }).c('k').t((n > 1 ? n : '') + 'f', 592, ROW[n], { s: 40, a: 'right' }); };
  const pipes = [
    { say: 'At the closed end, the air cannot move. At the open end, it moves the most. Every tone has to fit both ends.', at: [0, .9], draw: p => { const one = y => p.l(112, y - 25, 112, y + 25, 3).l(112, y - 25, 452, y - 25, 1.3).l(112, y + 25, 452, y + 25, 1.3); one(84); p.t('"stands still"', 112, 28, { s: 34, a: 'center' }).t('"moves the most"', 452, 28, { s: 34, a: 'center' }); one(166); one(248); } },
    { say: 'The lowest tone does that with a quarter of a wave.', at: [0, .9], draw: p => fits(p, 1), live: (p, t) => { p.c('r'); air(p, 1, Math.cos(S * t), 1.5); } },
    { say: 'The next tone needs half a wave more. That is three quarters, with three times the frequency. Then come five quarters.', at: [.3, .98], draw: p => { fits(p, 3); fits(p, 5); }, live: (p, t) => { p.c('r'); air(p, 3, Math.cos(3 * S * t), 1.5); air(p, 5, Math.cos(5 * S * t), 1.5); } },
    { say: 'Two or four quarters do not fit. Then the air would stand still at the open end.', at: [0, .6], draw: p => p.c('r').t('"2 or 4 quarters do not fit."', 300, 322, { s: 42, a: 'center' }) }
  ];
  /* footprints of somebody who walks to the right, seen from above. n steps from the closed end to the open end */
  const foot = (p, x, y, left) => p.at(x, y + (left ? -9 : 9), z => { z.c(left ? 'b' : 'o').cv([[-16, 0], [-13, -5], [-5, -4], [4, -7], [10, -4], [10, 4], [3, 6], [-6, 4], [-13, 5], [-16, 0]], false, 1.2); [[16.5, 4, 1.9], [17, -1, 1.3], [15.5, -4.6, 1.2], [13, -7.6, 1.1], [9.6, -10, 1]].forEach(d => z.dot(...d)); }, 0, 1, left ? 1 : -1), LANE = n => 58 + 48 * n;
  const lane = (p, n) => { const y = LANE(n); for (let i = 1; i <= n; i++) foot(p, 134 + 318 * i / n, y, i % 2 === 0); p.c('k').t(String(n), 514, y, { s: 38, a: 'center' }); if (n % 2) p.c('g').t('#v', 540, y, { s: 38 }); else p.c('r').l(544, y - 11, 566, y + 11, 1.4).l(566, y - 11, 544, y + 11, 1.4); p.c('k'); };
  const feet = [
    { say: 'Walk from the closed end to the open end. Left foot means the air stands still. Right foot means it moves the most.', at: [0, .95], draw: p => { p.l(98, 84, 98, 326, 2.8).shade(82, 84, 16, 242, 9).c('s').dash(482, 84, 482, 326, 13).c('k').t('"closed"', 90, 62, { s: 34, a: 'center' }).t('"open"', 482, 62, { s: 34, a: 'center' }); foot(p, 164, 37, 1); p.t('"= still"', 190, 28, { s: 34 }); foot(p, 338, 19, 0); p.t('"= moves most"', 364, 28, { s: 34 }); } },
    { say: 'Every step is a quarter of a wave. At the closed end the air stands still, so you start with the left foot.', at: [.5, .98], draw: p => [1, 2, 3, 4, 5].forEach(n => foot(p, 134, LANE(n), 1)) },
    { say: 'At the open end it moves the most. So you have to arrive with the right foot.', at: [.4, .98], draw: p => lane(p, 1) },
    { say: 'That works with 1 step, with 3 steps, and with 5. With 2 or 4 steps, you arrive with the wrong foot.', at: [.05, .9], draw: p => [3, 5, 2, 4].forEach(n => lane(p, n)) }
  ];

  /* ---------- 3: 60 dB and 60 dB ---------- */
  const zeros = [
    { say: 'Decibels count zeros, 10 for each zero. 60 decibels is a million times the faintest sound. That is 6 zeros.', at: [.34, .99], draw: p => p.t('60 dB', 20, 46, { s: 42 }).t('1,{r:000,000}', 440, 46, { s: 42, a: 'right' }).c('r').t('"6 zeros"', 466, 46, { s: 34 }) },
    { say: 'Two such sounds bring two million. Look at it. There are still 6 zeros, not 12.', at: [0, .9], draw: p => p.t('60 dB', 20, 102, { s: 42 }).t('+', 212, 102, { s: 42 }).t('1,{r:000,000}', 440, 102, { s: 42, a: 'right' }).l(204, 132, 446, 132, 1.3).t('2,{r:000,000}', 440, 168, { s: 42, a: 'right' }).c('r').t('"6 zeros"', 466, 168, { s: 34 }) },
    { say: 'Only the first digit has changed, from 1 to 2. That makes 3 decibels more, so it is 63.', at: [.05, .97], draw: p => p.c('g').w(1.2).o(277, 169, 20).w(1).t('63 dB', 20, 168, { s: 42 }).w(1.1).r4(10, 142, 124, 54).w(1) },
    { say: 'For 120 decibels, you need 12 zeros. That is a million times as much sound energy.', at: [0, .97], draw: p => p.t('120 dB', 20, 258, { s: 42 }).t('1,{r:000,000,000,000}', 452, 258, { s: 40, a: 'right' }).c('r').t('"12 zeros"', 466, 258, { s: 34 }).c('k').t('"a million times as much as" 60 dB', 300, 322, { s: 38, a: 'center' }) }
  ];
  /* sound that comes out of an open mouth and runs to the right */
  const talk = (p, x, y, t) => [0, 1, 2].forEach(i => { const r = 12 + 30 * part(t * .5 + i / 3); p.arc(x + 4, y, r, -.55, .55, 1); });
  const people = [
    { say: 'One person talks to you with 60 decibels. Now a second one joins in, just as loud.', at: [0, .9], draw: p => p.man(50, 82, 64, { oh: 1, arms: [-24, 50] }).a(300, 50, 436, 50, { h: 14, w: 1.2 }).t('60 dB', 462, 50, { s: 42 }).man(50, 160, 64, { oh: 1, arms: [-24, 50] }).man(134, 160, 64, { oh: 1, arms: [-24, 50] }), live: (p, t) => { p.c('b'); talk(p, 62, 29, t); talk(p, 62, 107, t); talk(p, 146, 107, t + .2); } },
    { say: 'That is twice the sound energy, and it adds only 3 decibels. So now it is 63.', at: [.1, .95], draw: p => p.a(300, 128, 436, 128, { h: 14, w: 1.2 }).c('g').t('63 dB', 462, 128, { s: 42 }).w(1.1).r4(452, 102, 126, 54).w(1) },
    { say: 'For 70 decibels you need 10 people. For 80 you need 100, and so on.', at: [0, .9], draw: p => { for (let i = 0; i < 10; i++) p.man(34 + 29 * i, 226, 46, { arms: [-24, 24] }); p.a(330, 204, 436, 204, { h: 14, w: 1.2 }).t('70 dB', 462, 204, { s: 42 }).t('"100 people"', 24, 264, { s: 40 }).a(330, 264, 436, 264, { h: 14, w: 1.2 }).t('80 dB', 462, 264, { s: 42 }); } },
    { say: 'For 120 decibels, a million people would have to talk to you at once. One more person is not enough.', at: [0, .65], draw: p => p.c('r').t('"1,000,000 people"', 24, 328, { s: 40 }).c('k').a(346, 328, 430, 328, { h: 14, w: 1.2 }).c('r').t('120 dB', 448, 328, { s: 42 }) }
  ];

  L.raises['chapter-17'] = [
    { id: 'pushes', q: 'Why can small pushes make a big swing?', ways: [pushes, bath], check: { q: 'You pull the rope of a big, heavy bell, but you are not very strong. How do you get it to ring?', a: [['Pull in its own rhythm', 'Exactly. Every pull adds a little energy, until the big bell swings.'], ['Pull once, very hard', 'One pull hardly moves it. Many small ones at the right moment add up.'], ['Pull as fast as you can', 'Then many pulls come at the wrong moment, and they slow the bell down.']] } },
    { id: 'skip', q: 'Why does a closed pipe skip every second tone?', ways: [pipes, feet], check: { q: 'A tube is closed at the bottom. Its lowest tone has 200 Hz. You blow harder. How many hertz does the next tone have?', a: [['600 Hz', 'Exactly. After 1 comes 3, and 3 times 200 is 600.'], ['400 Hz', 'That would be 2 times 200. But in a closed tube, only 1, 3, 5 and so on fit.'], ['1,000 Hz', 'That is 5 times 200. But 3 times 200 comes first.']] } },
    { id: 'decibels', q: 'Why are 60 dB and 60 dB not 120 dB?', ways: [zeros, people], check: { q: 'One twin cries with 80.0 dB. Then the other twin joins in, just as loud. What do you measure now?', a: [['83.0 dB', 'Exactly. Twice the sound energy adds 3 decibels.'], ['160 dB', 'That would be a hundred million times as much sound energy, not twice as much.'], ['80.0 dB', 'Now there is twice as much sound energy. So it does get a little louder.']] } }
  ];
})();
