/* Raise your hand, Chapter 13: Phase Changes, Humidity and Weather. Three questions that students often have, each one with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, loop = I.loop, part = x => x - Math.floor(x); L.raises = L.raises || {};
  /* a number between 0 and 1 that belongs to i, always the same */
  const any = i => part(Math.sin(i * 127.1 + 31.7) * 43758.5);

  /* ---------- 1: boiling ---------- a pot on a stove. Bubbles start at the bottom, grow on the way up, and leave as vapor */
  const boil = (p, t) => {
    p.pl([[32, 112], [32, 254], [200, 254], [200, 112]], false, 1.5).l(200, 134, 232, 134, 1.5).l(12, 324, 220, 324, 1.3).pl([[44, 322], [44, 262], [188, 262], [188, 322]], false, .8);
    p.c('b').wave(36, 196, 158, 2.6, 21, t * 7); for (let i = 0; i < 11; i++) { const u = part(t * (.42 + .16 * any(i)) + any(i + 30)), x = 48 + 136 * any(i + 60) + 5 * Math.sin(u * 9 + i); p.o(x, 244 - 76 * u, 2.6 + 5.6 * u, .9); }
    p.c('s'); for (let i = 0; i < 3; i++) { const q = [], s = (t * 22 + i * 30) % 90; for (let j = 0; j <= 12; j++) q.push([66 + i * 48 + 7 * Math.sin(j * .62 + t * 1.6 + i), 138 - s * .5 - j * 4.6]); p.add(q, 1); } p.flame(92, 322, 44, t).flame(138, 322, 44, t + .5).c('k');
  };
  const kettle = [
    { say: 'The stove gives off heat all the time. But the thermometer stays at 100 degrees Celsius.', at: [.42, .96], first: 1, draw: p => { p.at(178, 232, z => z.thermo(0, 0, 160, .74)); p.c('r').t('100 #oC', 196, 84, { s: 36 }); }, live: boil },
    { say: 'In the water, the molecules hold on to each other. To get free, they need energy.', at: [.1, .95], draw: p => { const m = [[348, 120], [384, 142], [352, 166], [394, 102], [424, 136], [402, 178]]; p.c('s'); [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [1, 4], [3, 4], [1, 5], [2, 5], [4, 5]].forEach(([a, b]) => p.l(...m[a], ...m[b], .9)); p.c('b'); m.forEach(([x, y]) => p.dot(x, y, 6)); p.c('k').t('"held together"', 318, 50, { s: 33 }).c('b').dot(540, 70, 6).c('k').t('"free"', 530, 38, { s: 33 }).c('o').a(442, 122, 524, 78, { h: 14, w: 1.7 }).t('"energy"', 490, 134, { s: 33 }); } },
    { say: 'In every bubble are molecules that got free, and they take this energy along. So all the new heat leaves with the vapor.', at: [.5, .97], draw: p => p.c('o').t('"new heat" -> {b:"vapor"}', 262, 234, { s: 41 }) },
    { say: 'Turn up the stove, and you get more bubbles. But the water does not get hotter.', at: [.05, .9], draw: p => p.t('"more bubbles,"', 262, 288, { s: 38 }).t('"but not hotter"', 262, 330, { s: 38 }) }
  ];
  /* a bathtub that runs over. The level rises for 7 seconds, as long as the professor talks about it, and then it stays at the edge */
  const EDGE = 146, FULL = 7.8, tub = (p, t) => {
    p.w(1.5).cv([[36, 124], [48, 132], [52, 200], [64, 292], [84, 302], [290, 302], [310, 292], [320, 210], [325, 148], [336, 144]]).w(1).l(92, 303, 88, 318, 1.4).l(282, 303, 286, 318, 1.4).l(10, 319, 400, 319, 1.2).cv([[38, 40], [84, 38], [98, 46], [98, 66]], false, 1.8).l(56, 38, 56, 24, 1.5).l(44, 23, 68, 23, 1.8);
    if (t < .3) return; const s0 = Math.min(1, Math.max(0, t - .8) / (FULL - .8)), y = 292 - (292 - EDGE) * s0, fall = Math.min(y - 2, 70 + 900 * (t - .3) ** 2); p.c('b').w(1.5).l(94, 70, 94, fall).l(101, 70, 101, fall).w(1); if (t < .8) return; const x1 = 46 + (y - 130) * .1, x2 = 326 - (y - EDGE) * .1; p.c('b').wave(x1 + 2, x2 - 2, y, 1.8, 26, t * 2.4, 1.2); for (let h = y + 15; h < 296; h += 17) p.l(50 + (h - 130) * .11, h, 322 - (h - EDGE) * .11, h, .45); if (t > FULL) for (let i = 0; i < 2; i++) { const s = t * 4 + i; p.cv([[322, EDGE - 1], [334 + i * 5, EDGE + 5], [340 + i * 6, 196], [341 + i * 6 + Math.sin(s), 252], [342 + i * 6, 308]], false, 1.3); } if (t > FULL) p.cv([[330, 313], [346, 309], [364, 312], [384, 314]], false, 1.2); p.c('k');
  };
  const over = [
    { say: 'Think of a bathtub that gets fuller and fuller. The water is like the heat, and its level is like the temperature.', at: [.42, .97], first: 1, draw: p => p.c('o').t('"water = heat"', 124, 62, { s: 36 }).c('r').t('"level = temperature"', 124, 104, { s: 36 }), live: tub },
    { say: 'When it is full, it runs over. You can open the faucet more, but the level does not rise.', at: [.05, .9], draw: p => p.c('r').dash(330, EDGE, 404, EDGE, 10).t('100 #oC', 414, EDGE, { s: 38 }) },
    { say: 'It is the same with boiling. What runs over is the vapor, and it takes the heat along.', at: [.35, .8], draw: p => p.c('b').t('"runs over ="', 372, 197, { s: 36 }).t('"vapor"', 372, 235, { s: 36 }) },
    { say: 'On a high mountain, the edge is lower. At 3,000 meters, water already boils at 90 degrees.', at: [.1, .97], draw: p => p.pl([[408, 319], [444, 262], [456, 278], [466, 268], [498, 319]], false, 1.4).pl([[431, 282], [438, 278], [446, 284], [455, 277]], false, .9).c('r').t('90 #oC', 500, 286, { s: 36 }) }
  ];

  /* ---------- 2: humidity ---------- the bars: 210 high for 17.2 grams */
  const H = g => g * 210 / 17.2, mist = x => (p, t) => { p.c('b'); for (let i = 0; i < 8; i++) p.dot(x + 12 + 52 * any(i) + 5 * Math.sin(t * (1.1 + any(i + 9)) + i), 289 - 84 * any(i + 20) + 5 * Math.cos(t * (1.3 + any(i + 5)) + i * 2), 2.6); };
  const dew = (p, t) => { mist(344)(p, t); const u = loop(t, 1.1, 2.2), y = 142 + 46 * u * u; if (u < 1) p.c('b').drop(492, y, 7); };
  const half = [
    { say: 'It does not mean that half of the air is water. Even damp air is mostly other gases.', at: [.1, .7], draw: p => p.t('!{"half of the air is water"}', 300, 32, { s: 38, a: 'center' }) },
    { say: 'At 20 degrees Celsius, up to 17.2 grams of water vapor fit into every cubic meter.', at: [0, .9], draw: p => p.t('20 #oC', 72, 328, { s: 36, a: 'center' }).r4(34, 300 - H(17.2), 76, H(17.2), 1.5).t('"fits:"', 124, 104, { s: 34 }).t('17.2 g', 124, 141, { s: 36 }) },
    { say: '50 percent means that half of this is there. That is 8.6 grams.', at: [0, .97], draw: p => p.c('b').shade(36, 302 - H(8.6), 72, H(8.6) - 4, 11).l(36, 300 - H(8.6), 108, 300 - H(8.6), 1.4).t('"is there:"', 124, 200, { s: 34 }).t('8.6 g', 124, 237, { s: 36 }).c('r').t('50%', 124, 284, { s: 48 }), live: mist(34) },
    { say: 'When it gets colder, less fits. At about 9 degrees, the same 8.6 grams fill it up, and drops form.', at: [.03, .97], draw: p => p.r4(344, 300 - H(8.6), 76, H(8.6), 1.5).t('9 #oC', 382, 328, { s: 36, a: 'center' }).t('"fits:"', 434, 200, { s: 34 }).t('8.6 g', 434, 237, { s: 36 }).c('b').shade(346, 302 - H(8.6), 72, H(8.6) - 4, 11).c('r').t('100%', 434, 284, { s: 48 }).c('g').cv([[400, 106], [430, 84], [474, 78], [520, 94], [548, 122], [506, 130], [456, 128], [420, 116], [400, 106]], false, 1.4).cv([[372, 100], [400, 106], [452, 104], [508, 114]], false, .9).c('b').drop(452, 140, 7).drop(528, 138, 6), live: dew }
  ];
  /* a bus with n seats, its upper left corner at x, y. Heads that look out of the windows. With a time t, they nod a little */
  const coach = (p, x, y, n) => { const w = n * 31 + 22; p.c('k').pl([[x, y + 58], [x, y + 7], [x + 6, y], [x + w - 10, y], [x + w, y + 7], [x + w + 5, y + 36], [x + w + 5, y + 58]], true, 1.5); for (let i = 0; i < n; i++) p.r4(x + 9 + i * 31, y + 9, 25, 26, .9); [.17, .8].forEach(k => p.o(x + w * k, y + 60, 10, 1.4).dot(x + w * k, y + 60, 2)); };
  const face = (p, x, y) => p.c('o').o(x, y, 9.5, 1.2).c('k').dot(x - 3, y - 2, 1).dot(x + 3.4, y - 2, 1).arc(x, y, 4.6, .5, 2.6, .8), heads = (p, x, y, list, t) => list.forEach(i => face(p, x + 21.5 + i * 31, y + 23.5 + (t == null ? 0 : 1.3 * Math.sin(t * 2.6 + i * 1.7))));
  const off = (p, t) => { coach(p, 18, 254, 4); p.l(8, 324, 330, 324, 1.1); heads(p, 18, 254, [0, 1, 2, 3], t); if (t < 2) return; const u = loop(t - 2, 1.3, 3.2), x = 186 + 40 * u, y = 286 + 14 * u - 46 * u * (1 - u); p.c('b').drop(x, y, 15).c('k').dot(x - 4, y + 1, 1).dot(x + 4, y + 1, 1).arc(x, y + 2, 5, .5, 2.6, .8); };
  const bus = [
    { say: 'Think of a bus with 10 seats, and 5 people in it. So it is 50 percent full.', at: [0, .97], draw: p => { coach(p, 18, 26, 10); heads(p, 18, 26, [0, 2, 3, 6, 8]); p.c('r').t('50%', 378, 58, { s: 54 }); } },
    { say: 'Now they change to a small bus. It has only 5 seats. The same people, and it is 100 percent full.', at: [.15, .97], draw: p => { coach(p, 18, 140, 5); heads(p, 18, 140, [0, 1, 2, 3, 4]); p.c('r').t('100%', 222, 172, { s: 54 }); } },
    { say: 'The seats are like the room for water vapor. When it is warm, there are many. When it is cold, there are few.', at: [.02, .9], draw: p => p.t('"seat = room"', 360, 252, { s: 35 }).t('"person = vapor"', 360, 296, { s: 35 }).c('o').t('"warm"', 486, 60, { s: 38 }).c('b').t('"cold"', 360, 174, { s: 38 }) },
    { say: 'And in an even smaller bus, somebody has to get off. In the air, that is the dew.', at: [.76, .98], first: 1, draw: p => p.c('b').t('"dew"', 252, 298, { s: 40 }), live: off }
  ];

  /* ---------- 3: evaporation ---------- a thin layer of water on the skin. The slow molecules stay, the fast ones fly away one after the other */
  const SLOW = Array.from({ length: 14 }, (_, i) => [38 + (i % 7) * 44 + 12 * any(i), 200 + Math.floor(i / 7) * 42 + 10 * any(i + 40)]);
  const crowd = (p, t) => {
    p.c('b').wave(16, 334, 178, 2, 26, t * 1.6); SLOW.forEach(([x, y], i) => p.dot(x + 7 * Math.sin(t * (1 + .6 * any(i + 3)) + i * 2), y + 6 * Math.cos(t * (1.1 + .5 * any(i + 6)) + i), 4.2));
    p.c('r'); [0, 1, 2].forEach(i => { const n = t / 4.2 + i / 3, u = part(n), k = Math.floor(n) * 3 + i, x0 = 70 + 200 * any(k + 70), dx = 90 * any(k + 90) - 45, s = Math.pow(u, 1.15), x = x0 + dx * s, y = 262 - 248 * s, d = Math.hypot(dx, 248); [0, 1].forEach(j => p.l(x - dx / d * (11 + 9 * j), y + 248 / d * (11 + 9 * j), x - dx / d * (16 + 9 * j), y + 248 / d * (16 + 9 * j), 1 - .3 * j)); p.dot(x, y, 4.4); }); p.c('k');
  };
  const quick = [
    { say: 'The molecules in water are not all equally fast. Most are slow, and a few are very fast.', at: [.3, .97], first: 1, draw: p => p.l(12, 294, 340, 294, 1.5).shade(14, 296, 324, 12, 12).c('b').t('"most: slow"', 362, 46, { s: 38 }).c('r').t('"a few: fast"', 362, 92, { s: 38 }), live: crowd },
    { say: 'They hold on to each other. So only the fastest ones can get away.', at: [.45, .97], draw: p => p.c('r').t('"fast: they leave"', 362, 158, { s: 33 }) },
    { say: 'The slow ones stay behind. And slower molecules mean colder water.', at: [0, .97], draw: p => p.c('b').t('"slow: they stay"', 362, 200, { s: 33 }).c('g').t('-> "colder"', 362, 254, { s: 44 }) },
    { say: 'Now heat flows from your skin into the colder water. That is what you feel.', at: [.05, .7], draw: p => { p.c('o'); [60, 176, 292].forEach(x => p.a(x, 348, x, 300, { h: 13, w: 1.8 })); p.t('"heat from the skin"', 352, 326, { s: 31 }); } }
  ];
  /* 2,430 J from 199 g of water: 2.9 degrees. The glass begins to cool down when the professor says it, and reaches the end together with the last sentence */
  const steam = (p, x0, w, y0, n, v, t) => { p.c('b'); for (let i = 0; i < n; i++) { const u = part(t * v + any(i + 11)); p.dot(x0 + w * any(i + 50) + 4 * Math.sin(t * 2 + i), y0 - 58 * u, 2.5); } };
  const stove = (p, t) => { p.pl([[50, 112], [50, 200], [170, 200], [170, 112]], false, 1.5).l(170, 130, 200, 130, 1.5).l(20, 241, 210, 241, 1.3).pl([[58, 240], [58, 206], [162, 206], [162, 240]], false, .8); p.c('b').wave(54, 166, 142, 2.2, 20, t * 6); for (let i = 0; i < 6; i++) { const u = part(t * .6 + any(i)); p.o(64 + 92 * any(i + 30), 192 - 42 * u, 2 + 4 * u, .8); } steam(p, 62, 96, 130, 9, .5, t); p.flame(92, 238, 34, t).flame(128, 238, 34, t + .4).c('k'); };
  const glass = (p, t) => { const d = 2.9 * loop(Math.max(0, t - 2.5), 7.5, 4); p.c('b').wave(394, 482, 132, 1.6, 20, t); steam(p, 398, 78, 120, 5, .22, t); p.c('k'); p.at(438, 222, z => z.thermo(0, 0, 138, .62 - .045 * d)); p.t(Math.round(20 - d) + ' #oC', 498, 168, { s: 40 }); };
  const pays = [
    { say: 'It costs energy to turn water into vapor. For 1 gram of water, that is about 2,400 joules.', at: [.05, .97], draw: p => p.t('1 g "of water" -> {b:"vapor"}":" {r:2,400 J}', 300, 32, { s: 38, a: 'center' }) },
    { say: 'On a stove, the flame pays for it. But in a glass on the table, there is no flame.', at: [.12, .76], first: 1, draw: p => p.c('o').t('"The flame pays."', 126, 274, { s: 35, a: 'center' }).c('k').pl([[386, 96], [394, 234], [482, 234], [490, 96]], false, 1.5).l(350, 237, 576, 237, 1.3), live: stove },
    { say: 'So the water pays with its own heat, and it gets colder.', at: [.05, .6], first: 1, draw: p => p.c('b').t('"The water pays."', 450, 274, { s: 35, a: 'center' }), live: glass },
    { say: 'Take a glass with 200 grams of water and no heat from outside. When 1 gram leaves, the rest gets almost 3 degrees colder.', at: [.02, .97], draw: p => p.c('g').t('"1 g leaves:  200 g get 3" #oC "colder"', 300, 330, { s: 37, a: 'center' }) }
  ];

  L.raises['chapter-13'] = [
    { id: 'boil', q: 'Why does boiling water not get hotter?', ways: [kettle, over], check: { q: 'The water for your pasta is boiling in an open pot. You turn the stove up. What do you get?', a: [['More vapor', 'Exactly. The extra heat leaves with the vapor.'], ['Hotter water', 'Then the heat would have to stay in the water. But it leaves with the vapor.'], ['More vapor and hotter water', 'More vapor is right. But the water stays at the same temperature.']] } },
    { id: 'humid', q: 'What does 50 percent humidity mean?', ways: [half, bus], check: { q: 'At night, the air in a garden gets colder. It contains as much vapor as before. What happens to the humidity?', a: [['It goes up', 'Exactly. Less vapor fits in now. So with the same vapor, the air is fuller.'], ['It goes down', 'The vapor is still there. But now less of it would fit in.'], ['It stays the same', 'The vapor stays the same. But the room for it gets smaller.']] } },
    { id: 'cool', q: 'Why does evaporating water cool things?', ways: [quick, pays], check: { q: 'Two bottles of juice stand in the sun. One of them is wrapped in a wet cloth. Which one stays cooler?', a: [['The one in the wet cloth', 'Exactly. The water evaporates, and that takes heat away from the bottle.'], ['The dry one', 'Nothing evaporates from a dry bottle. So nothing takes its heat away.'], ['Both are equally warm', 'They get the same sun. But only the wet cloth loses heat with its vapor.']] } }
  ];
})();
