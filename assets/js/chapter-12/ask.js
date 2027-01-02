/* Raise your hand, Chapter 12: Fluids in the Body and in Machines. Three questions that students often have, each one with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, TAU = 2 * Math.PI, soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, loop = I.loop; L.raises = L.raises || {};

  /* ---------- 1: the narrow tube ----------
     Two tubes with the same push, the second one half as wide. The liquid stands still at the wall and is fastest in the middle. In the narrow tube it is four times slower */
  const TU = [[72, 48, 88, [-.86, -.58, -.29, 0, .29, .58, .86]], [224, 24, 22, [-.76, -.38, 0, .38, .76]]];
  const stream = (p, t) => { p.c('b'); TU.forEach(([y, R, v, ks]) => ks.forEach((k, j) => { for (let i = 0; i < 6; i++) p.dot(20 + (v * (1 - k * k) * t + i * 51 + j * 29) % 306, y + k * R, 2.1); })); };
  /* a round opening, filled with slanted strokes */
  const hole = (p, x, y, R) => { p.c('b').o(x, y, R, 1.4); for (let q = 4.5 - R; q < R; q += 9) { const h = Math.sqrt(R * R - q * q) - 2, n = .707; if (h > 2) p.add([[x + n * (q - h), y + n * (q + h)], [x + n * (q + h), y + n * (q - h)]], .6); } };
  const wall = [
    { say: 'There are two reasons. First, the opening is smaller, so the liquid has less room.', at: [0, .68], draw: p => { TU.forEach(([y, R]) => p.c('k').l(14, y - R, 332, y - R, 1.5).l(14, y + R, 332, y + R, 1.5));  TU.forEach(([y, R]) => hole(p, 388, y, R)); for (let i = 0; i < 16; i++) p.c('s').arc(388, 224, 48, i * TAU / 16, (i + .55) * TAU / 16, .8); }, live: stream },
    { say: 'Second, the liquid sticks to the wall, and that holds back the rest. In a narrow tube, all of it is close to a wall.', at: [.1, .6], draw: p => TU.forEach(([y, R, v]) => { p.c('o'); [-.75, -.5, -.25, 0, .25, .5, .75].forEach(k => p.a(150, y + k * R, 150 + v * (1 - k * k), y + k * R, { h: Math.min(9, v * .3), w: 1.1 })); p.l(150, y - R + 1, 150, y + R - 1, 1.1); }) },
    { say: 'Half as wide, at the same pressure, means a quarter of the opening and a quarter of the speed.', at: [.4, .98], draw: p => p.c('b').t('"opening"', 450, 50, { s: 32 }).t('1', 576, 50, { s: 34, a: 'center' }).t('"opening"', 450, 196, { s: 32 }).t('[1 | 4]', 576, 196, { s: 31, a: 'center' }).c('o').t('"speed"', 450, 96, { s: 32 }).t('1', 576, 96, { s: 34, a: 'center' }).t('"speed"', 450, 260, { s: 32 }).t('[1 | 4]', 576, 260, { s: 31, a: 'center' }) },
    { say: 'A quarter of a quarter is only one sixteenth. So a little less room means a lot less flow.', at: [.02, .6], draw: p => p.t('"flow" = {b:[1 | 4]} * {o:[1 | 4]} = [1 | 16]', 299, 320, { s: 33, a: 'center' }).c('g').w(1.2).r4(163, 288, 274, 64).w(1) }
  ];
  /* two glasses under two tubes. In the same time, the tube that is 10 percent narrower fills its glass only to 0.9^4 = 0.656 */
  const fill = (p, t) => { const u = loop(t, 6, 2.7); [[116, 20, 1], [330, 18, .656]].forEach(([x, r, k]) => { const h = 138 * k * u, y = 332 - h; p.c('b'); if (h > 4) p.shade(x - 52, y, 104, h - 2, 13); p.wave(x - 52, x + 52, y, 1.6, 21, t * 3); if (u < 1) for (let i = -1; i <= 1; i++) p.l(x + i * r * .55, 148, x + i * r * .5, y - 2, 1.1); }); };
  const WN = I.width('0.9 * 0.9') * .42, WA = I.width('0.9 * 0.9 * 0.9 * 0.9 = 0.66') * .42, WB = I.width('0.9 * 0.9 * ') * .42, X0 = 300 - WA / 2;
  const bites = [
    { say: 'Make a tube 10 percent narrower, at the same pressure. That does not sound like much.', at: [0, .8], draw: p => [[116, 20], [330, 18]].forEach(([x, r], i) => p.c('k').l(x - r, 106, x - r, 146, 1.5).l(x + r, 106, x + r, 146, 1.5).pl([[x - 54, 170], [x - 54, 334], [x + 54, 334], [x + 54, 170]], false, 1.3).t(i ? '"10% narrower"' : '"normal"', x + r + 12, 126, { s: 31 })), live: fill },
    { say: 'But the radius counts four times. Twice for the opening, and twice for the speed.', at: [.05, .97], draw: p => p.c('b').t('0.9 * 0.9', X0, 30, { s: 42 }).t('"opening"', X0 + WN / 2, 74, { s: 32, a: 'center' }).c('k').t('*', X0 + WN + (WB - WN) / 2, 31, { s: 42, a: 'center' }).c('o').t('0.9 * 0.9', X0 + WB, 30, { s: 42 }).t('"speed"', X0 + WB + WN / 2, 74, { s: 32, a: 'center' }) },
    { say: 'So you take 0.9 times 0.9 times 0.9 times 0.9. That gives 0.66.', at: [.6, .98], draw: p => p.t('= 0.66', X0 + WA, 30, { s: 42, a: 'right' }) },
    { say: 'About a third of the flow is gone. Your body uses that. Tiny muscles around small arteries steer the blood this way.', at: [.02, .4], draw: p => p.c('s').dash(172, 194, 404, 194, 11).c('r').a(398, 197, 398, 239, { h: 9, both: 1, w: 1.1 }).t('"one third"', 412, 204, { s: 35 }).t('"is missing"', 412, 244, { s: 35 }) }
  ];

  /* ---------- 2: water in a thin tube ---------- how high it climbs: 92 in a tube with the radius 38, so 205 in one with 17 */
  const SURF = 284, rise = (x, R, H) => (p, t) => { const y = SURF - H * (1 - Math.exp(-t / 1.3)), m = R * .42 * Math.min(1, t / .5), d = Math.max(1, SURF - y); p.c('b').cv([[x - R + 2, y - m], [x - R * .62, y - m * .3], [x, y], [x + R * .62, y - m * .3], [x + R - 2, y - m]], false, 1.5); if (d > 6) p.shade(x - R + 3, y + 1, 2 * R - 6, d, 9); };
  const tube = (p, x, R) => p.l(x - R, 26, x - R, 312, 1.4).l(x + R, 26, x + R, 312, 1.4);
  const skin = [
    { say: 'Water likes to hold on to glass. So at the wall, it creeps up a little.', at: [0, .7], draw: p => { tube(p, 84, 38); p.pl([[14, 262], [20, 332], [292, 332], [298, 262]], false, 1.4).c('b').wave(18, 44, SURF, 1.8, 24).wave(124, 212, SURF, 1.8, 24).wave(248, 294, SURF, 1.8, 24).c('r').t('"The wall pulls,"', 322, 46, { s: 37 }); }, live: (p, t) => { rise(84, 38, 92)(p, t); if (t < 13.7) p.wave(210, 250, SURF, 1.8, 24); /* until the thin tube stands there */ } },
    { say: 'The surface of the water is like a stretched skin. It lifts the rest of the water along.', at: [.35, .9], draw: p => p.c('r').a(46, 190, 46, 150, { h: 13, w: 1.9 }).a(122, 190, 122, 150, { h: 13, w: 1.9 }).t('"the skin lifts."', 322, 90, { s: 37 }) },
    { say: 'This goes on until the lifted water is as heavy as the skin can carry.', at: [.2, .9], draw: p => p.c('b').a(84, 226, 84, 306, { h: 15, w: 1.9 }).t('{r:"pull"} = {b:"weight"}', 322, 158, { s: 42 }) },
    { say: 'In a thin tube, there is a lot of wall for very little water. So the water climbs much higher.', at: [.05, .8], draw: p => { tube(p, 230, 17); p.c('g').t('"thin tube:"', 322, 236, { s: 37 }).t('"a lot of wall,"', 322, 278, { s: 37 }).t('"very little water"', 322, 320, { s: 37 }); }, live: rise(230, 17, 205) }
  ];
  /* a paper towel in a cup of tea. The tea climbs with the square root of the time. Up close: two gaps, 80 and 16 wide between the walls. Their walls carry the same amount of tea, 34 and 170 high */
  const soak = (p, t) => { const h = Math.min(150, 50 * Math.sqrt(t)); p.c('o').shade(70, 244 - h, 36, h + 22, 7).wave(70, 106, 244 - h, 1.6, 13, 0, 1.2); };
  const gap = (p, x, w, h) => { const y = 292 - h; p.c('s').l(x, 74, x, 306, 3).l(x + w, 74, x + w, 306, 3).c('o').shade(x + 4, y, w - 8, h, 8).cv([[x + 4, y - w * .14], [x + w / 2, y], [x + w - 4, y - w * .14]], false, 1.4).c('k'); };
  const towel = [
    { say: 'Dip the end of a paper towel into some tea. The tea climbs up all by itself.', at: [0, .6], draw: p => p.cv([[30, 214], [33, 290], [50, 326], [128, 326], [145, 290], [148, 214]], false, 1.4).cv([[147, 232], [172, 234], [176, 262], [164, 284], [143, 286]], false, 1.3).c('o').wave(34, 66, 240, 1.5, 16).wave(110, 144, 240, 1.5, 16).c('k').pl([[68, 268], [68, 34], [108, 34], [108, 268]], false, 1.2).l(20, 26, 178, 26, .8).r4(80, 16, 15, 30), live: soak },
    { say: 'The paper is full of tiny gaps. In each gap, the walls pull the tea up, and its weight pulls it down.', at: [.05, .9], draw: p => { p.c('s').o(88, 150, 14, 1.2).cv([[102, 142], [150, 96], [214, 84]], false, 1).pl([[202, 77], [215, 84], [204, 93]], false, 1).t('"up close"', 120, 62, { s: 29 }); p.c('o').wave(226, 246, 292, 1.5, 14).wave(345, 453, 292, 1.5, 18).wave(489, 562, 292, 1.5, 18); gap(p, 250, 90, 34); gap(p, 458, 26, 170); } },
    { say: 'The walls of a wide gap and a tiny gap pull equally hard. So they lift the same amount of tea.', at: [.1, .95], draw: p => { [[249, 255], [341, 255], [457, 120], [485, 120]].forEach(([x, y]) => p.c('r').a(x, y, x, y - 34, { h: 10, w: 1.8 })); p.c('o').t('"the same amount"', 382, 332, { s: 37, a: 'center' }); } },
    { say: 'In the wide gap, this tea lies low and flat. In the tiny gap, it has to stand tall.', at: [.1, .9], draw: p => p.c('k').t('"low"', 295, 44, { s: 37, a: 'center' }).t('"tall"', 471, 44, { s: 37, a: 'center' }) }
  ];

  /* ---------- 3: smooth or swirling ---------- the smooth flow is in a narrow pipe, the wild one in a wider pipe */
  const calm = (p, t) => { [-.8, -.4, 0, .4, .8].forEach((k, j) => { const v = 40 * (1 - k * k) + 4; p.c('b').l(18, 66 + k * 24, 284, 66 + k * 24, .5); for (let i = 0; i < 4; i++) p.dot(20 + (v * t + i * 66 + j * 31) % 262, 66 + k * 24, 2.2); }); };
  const eddy = (p, x, y, r, a, w) => { const q = []; for (let i = 0; i <= 22; i++) { const u = i / 22; q.push([x + r * u * Math.cos(a + 9 * u), y + r * u * Math.sin(a + 9 * u)]); } p.add(q, w || 1); };
  const wild = (p, t) => { p.c('b'); for (let i = 0; i < 5; i++) { const x = 18 + (t * 96 + i * 54) % 266, k = Math.min(1, (x - 18) / 24, (284 - x) / 24); if (k > .15) eddy(p, x, 200 + (i % 2 ? 13 : -13), 21 * k, (i % 2 ? 1 : -1) * t * 5 + i, 1.1); } };
  const order = [
    { say: 'In every flow, two things work against each other. Friction keeps the layers of the liquid in order.', at: [0, .75], draw: p => p.l(14, 37, 288, 37, 1.5).l(14, 95, 288, 95, 1.5).c('g').t('"friction: order"', 304, 46, { s: 37 }), live: calm },
    { say: 'Speed tears them apart. In a fast flow, every small disturbance grows, and the layers roll up.', at: [0, .45], draw: p => p.l(14, 160, 288, 160, 1.5).l(14, 240, 288, 240, 1.5).c('r').t('"speed: disorder"', 304, 180, { s: 37 }), live: wild },
    { say: 'So slow, thick liquids in narrow pipes flow smoothly. Fast, thin ones in wide pipes swirl.', at: [.03, .9], draw: p => p.t('"slow, thick, narrow"', 304, 90, { s: 31 }).t('"fast, thin, wide"', 304, 224, { s: 31 }) },
    { say: 'The Reynolds number puts this together. Below 2,000 a flow is smooth, and above 3,000 it swirls. That is turbulence.', at: [.02, .8], draw: p => p.t('N_R = [2#rvr | #n]', 42, 306, { s: 40 }).c('g').t('"below 2,000: smooth"', 262, 286, { s: 35 }).c('r').t('"above 3,000: it swirls"', 262, 328, { s: 35 }) }
  ];
  /* the smoke of a candle: a straight line at first, then its swings grow */
  const smoke = (p, t) => { p.c('s'); [0, 1, 2].forEach(s => { const q = []; for (let h = 0; h <= 226; h += 4) { const a = 30 * soft((h - 84) / 130), b = s - 1; q.push([104 + b * (1 + a * .16) + a * (.7 * Math.sin(h / 15 - t * 4.4 + b * .7) + .4 * Math.sin(h / 8.4 - t * 6.1 + b * 1.6)), 240 - h]); } p.add(q, 1.1); }); };
  const candle = [
    { say: 'Blow out a candle and watch the smoke. At first, it rises in a straight, smooth line.', at: [0, .55], draw: p => { p.pl([[86, 268], [86, 330], [122, 330], [122, 268]], false, 1.4).el(104, 268, 18, 4.5, 1.2).cv([[104, 266], [103, 256], [105, 248]], false, 1.5).l(24, 331, 206, 331, 1.3).c('o').dot(105, 247, 2.4).c('g').t('"slow: a smooth line"', 176, 210, { s: 36 }); }, live: smoke },
    { say: 'The warm air gets faster on its way up. At some height it is too fast, and the smoke begins to swirl.', at: [.1, .95], draw: p => p.c('o').a(160, 236, 160, 212, { h: 10, w: 1.6 }).a(160, 148, 160, 94, { h: 15, w: 1.6 }).c('r').t('"faster: it swirls"', 186, 110, { s: 36 }) },
    { say: 'So the speed decides. But it also counts how thick the liquid is, and how much room it has.', at: [.3, .95], draw: p => p.t('"speed, thickness, room"', 372, 40, { s: 36, a: 'center' }) },
    { say: 'Honey is so thick that it stays smooth when you pour it. There, friction always wins.', at: [0, .8], draw: p => { p.at(528, 260, z => { z.c('k').cv([[0, 0], [-16, 4], [-30, 1], [-36, -6], [-26, -11], [-8, -9], [0, 0]], false, 1.3).l(0, -2, 60, -18, 1.5).c('o').cv([[-35, -4], [-20, -2], [-4, -3]], false, 1.6).cv([[-33, -2], [-36, 10], [-36, 40], [-36, 56]], false, 2.4).cv([[-56, 64], [-36, 55], [-16, 64], [-36, 69], [-56, 64]], false, 1.6); }); p.c('k').l(440, 331, 586, 331, 1.3).t('"honey:"', 236, 276, { s: 36 }).t('"friction wins"', 236, 316, { s: 36 }); } }
  ];

  L.raises['chapter-12'] = [
    { id: 'narrow', q: 'Why does a slightly narrower tube carry so much less?', ways: [wall, bites], check: { q: 'You take a straw that is 10 percent wider. The pressure stays the same. How much more juice do you get?', a: [['Almost 50 percent more', 'Exactly. 1.1 times 1.1 times 1.1 times 1.1 is 1.46.'], ['About 20 percent more', 'That is only the bigger opening. But the juice is also faster now.'], ['10 percent more', 'The radius counts four times, not only once.']] } },
    { id: 'climb', q: 'Why does water climb up in a thin tube?', ways: [skin, towel], check: { q: 'Now the inside of the thin tube is covered with wax. Water does not hold on to wax. What does it do?', a: [['It does not climb', 'Exactly. The walls cannot pull it up, so it stays down.'], ['It climbs just as high', 'The pull comes from the walls. But water does not hold on to wax.'], ['It climbs even higher', 'Wax is smooth, but that does not help. The walls have to pull the water up.']] } },
    { id: 'swirl', q: 'When is a flow smooth, and when does it swirl?', ways: [order, candle], check: { q: 'A smooth flow has a Reynolds number of 500. You make it 3 times as fast. What does it do now?', a: [['It is still smooth', 'Exactly. Now the number is 1,500. That is still below 2,000.'], ['It swirls', 'It is faster now. But 3 times 500 is only 1,500.'], ['It gets even smoother', 'More speed never makes a flow smoother. But look at the number.']] } }
  ];
})();
