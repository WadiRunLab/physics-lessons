/* Raise your hand, Unit 5: Fluids. Three questions that students often have, each one with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }; L.raises = L.raises || {};

  /* ---------- 1: the ship ----------
     It is set into the water and goes up and down until the push of the water is as strong as its weight. The push grows with the depth of its keel, DEEP in the end */
  const SEA = 170, SX = 152, DEEP = 46, WEIGHT = 76, deep = t => DEEP * (1 - .86 * Math.exp(-.8 * t) * Math.cos(2.1 * t));
  const ship = (p, t) => {
    const d = deep(t), y = SEA + d, s = t * 1.3;
    p.c('b').wave(12, SX - 96 - d * .2, SEA, 2.2, 34, s).wave(SX + 82 + d * .38, 588, SEA, 2.2, 34, s).shade(SX - 89, SEA, 172, d, 10);
    p.at(SX, y, z => { z.c('k').pl([[-106, -84], [-92, -8], [-82, 0], [80, 0], [114, -92]], false, 1.3).l(-106, -84, 114, -92, 1.2).r4(-86, -118, 66, 33).r4(-76, -139, 42, 21).pl([[-62, -139], [-62, -157], [-46, -157], [-46, -139]], false, 1.1).l(-62, -151, -46, -151, 2); [-74, -58, -42].forEach(x => z.o(x, -102, 4.6, .8)); [-78, -52, -26, 40, 66].forEach(x => z.o(x, -64, 5, .8)); });
    p.c('r').a(SX + 8, y - 50, SX + 8, y - 50 + WEIGHT, { h: 14, w: 1.8 }).c('b').a(SX + 8, y - 50, SX + 8, y - 50 - WEIGHT * d / DEEP, { h: 14, w: 1.8 }).c('k').dot(SX + 8, y - 50, 3.4);
  };
  const room = [
    { say: 'A ship in the water needs room. All of this water here had to get out of the way.', at: [.35, .95], first: 1, draw: p => p.c('b').t('"This water had"', 322, 224, { s: 34 }).t('"to make room."', 322, 264, { s: 34 }).a(312, 232, 256, 202, { h: 13, w: 1.3 }), live: ship },
    { say: 'Before the ship came, the rest of the water held this water up. Now it pushes the ship up, just as hard.', at: [.5, .98], draw: p => p.t('{b:"push"} = "weight of"', 322, 44, { s: 36 }).t('{b:"this water"}', 322, 86, { s: 36 }) },
    { say: 'So the ship goes down until the push is as strong as the weight of the ship. Then it floats.', at: [.2, .9], draw: p => p.t('{b:"push"} = {r:"weight of the ship"}', 300, 328, { s: 40, a: 'center' }).c('r').t('"weight"', SX + 24, 240, { s: 31 }).c('b').t('"push"', SX + 24, 98, { s: 31 }) },
    { say: 'A heavy ship needs a lot of room for that. It has a lot, because it is full of air.', at: [.5, .95], draw: p => p.c('g').t('"full of air"', 388, 136, { s: 36 }).a(380, 138, 274, 146, { h: 13, w: 1.3 }) }
  ];
  /* the same clay twice: a ball of 1,257 square units, and a bowl with just as much. Clay is 1.8 times as dense as water, so the bowl floats 20 deep, and the ball gets 1 / 1.8 of the push that it needs */
  const pool = (p, a, b, t) => p.c('b').wave(a, b, 118, 2, 28, t * 1.4);
  const sink = (p, t) => { const u = Math.max(0, t - .5), y = Math.min(217, 96 + 18 * u + 36 * u * u); pool(p, 43, 237, t); p.c('o').o(140, y, 20, 1.3); for (let i = -2; i <= 2; i++) p.l(140 + i * 7 - 6, y + 17 - Math.abs(i) * 3, 140 + i * 7 + 6, y - 17 + Math.abs(i) * 3, .8); };
  const bowl = (p, t) => { pool(p, 363, 401, t); pool(p, 519, 557, t); p.at(460, 138 + 1.2 * Math.sin(t * 1.7), z => { z.c('o'); [[58, 0, 1.1], [54.5, 3.5, 2.2], [51, 7, 1.1]].forEach(([w, h, k]) => z.cv([[-w, -41], [-w + 4, -14 - h * .5], [-w + 18, -h], [0, -h], [w - 18, -h], [w - 4, -14 - h * .5], [w, -41]], false, k)); }); };
  const clay = [
    { say: 'Try this with modeling clay. Roll it into a ball, and it sinks.', at: [0, .6], draw: p => p.tank(40, 90, 200, 150).t('"the same clay"', 300, 40, { s: 38, a: 'center' }), live: sink },
    { say: 'Now shape the same clay into a bowl. It weighs as much as before, but it floats.', at: [0, .4], draw: p => p.tank(360, 90, 200, 150), live: bowl },
    { say: 'The bowl has air in it. So it takes more room in the water, and it gets a bigger push.', at: [.05, .97], draw: p => p.c('g').t('"air"', 485, 110, { s: 30, a: 'center' }).c('b').a(140, 217, 140, 183, { h: 13, w: 1.8 }).a(460, 128, 460, 67, { h: 14, w: 1.8 }).t('"small push"', 140, 270, { s: 34, a: 'center' }).t('"big push"', 460, 270, { s: 34, a: 'center' }) },
    { say: 'A ship is a bowl of steel. Together with its air, it is less dense than water.', at: [.1, .9], draw: p => p.c('g').t('"steel + air: less dense than water"', 300, 330, { s: 37, a: 'center' }) }
  ];

  /* ---------- 2: the shape of the bottle ---------- */
  const TOP = 60, LOW = 226, jars = [[64, 44, 44], [214, 156, 156], [396, 44, 136]];
  const shapes = [
    { say: 'No. At the same depth in water, the pressure is the same, in every bottle.', at: [0, .9], draw: p => { jars.forEach(([x, w, W]) => p.pl([[x - W / 2, 24], [x - w / 2, LOW], [x + w / 2, LOW], [x + W / 2, 24]], false, 1.3)); p.c('s').dash(22, TOP, 540, TOP, 12).c('k').dim(524, TOP + 2, 524, LOW, 'h', { s: 46 }); }, live: (p, t) => { p.c('b'); jars.forEach(([x, w, W], i) => { const q = w / 2 + (W - w) / 2 * (LOW - TOP) / (LOW - 24) - 3; p.wave(x - q, x + q, TOP, 1.7, 22, t * 1.5 + i); }); } },
    { say: 'Look at one small piece of the bottom. Of all the water, it only carries the column right above it.', at: [.1, .95], draw: p => jars.forEach(([x]) => p.c('b').shade(x - 14, TOP + 3, 28, LOW - TOP - 4, 9).l(x - 14, TOP + 4, x - 14, LOW - 2, .7).l(x + 14, TOP + 4, x + 14, LOW - 2, .7).c('r').l(x - 14, LOW, x + 14, LOW, 3)) },
    { say: 'A wide bottle holds more water. But the rest of it stands on the rest of the bottom, or on the walls.', at: [.42, .99], draw: p => { p.c('s'); [-60, -37, 37, 60].forEach(d => p.a(214 + d, TOP + 12, 214 + d, LOW - 6, { h: 9, w: .9 })); [[-45, 117], [-31, 179], [31, 179], [45, 117]].forEach(([d, y]) => p.a(396 + d, TOP + 12, 396 + d, y, { h: 9, w: .9 })); } },
    { say: 'So only the depth counts, and the kind of liquid. The width is not in the formula.', at: [.02, .95], draw: p => { jars.forEach(([x]) => p.c('r').t('P', x, 258, { s: 46, a: 'center' })); p.c('k').t('=', 139, 260, { s: 42, a: 'center' }).t('=', 305, 260, { s: 42, a: 'center' }).t('P = h#rg', 214, 320, { s: 50, a: 'center' }).c('g').w(1.2).r4(126, 289, 176, 65).w(1).c('s').t('"no width in it"', 330, 322, { s: 34 }); } }
  ];
  /* a teapot, cut open. x on a wall at the height y */
  const WL = I.smooth([[116, 88], [82, 140], [84, 204], [128, 246]]), WR = I.smooth([[262, 88], [298, 134], [304, 182]]), SU = I.smooth([[304, 182], [362, 166], [402, 112], [422, 66]]), SD = I.smooth([[128, 246], [274, 246], [346, 224], [412, 158], [452, 72]]);
  const on = (c, y) => { for (let i = 1; i < c.length; i++) { const [a, b] = c[i - 1], [d, e] = c[i]; if ((b - y) * (e - y) <= 0 && b !== e) return a + (d - a) * (y - b) / (e - b); } return c[c.length - 1][0]; };
  const tea = (p, t) => { const y = 242 - 122 * Math.min(1, t / 4.6), lines = []; p.c('o'); const row = (h, w) => { const a = h > 182 ? [[on(WL, h), on(SD, h)]] : [[on(WL, h), on(WR, h)], [on(SU, h), on(SD, h)]]; a.forEach(([b, c]) => lines.push([b + 4, c - 4, h, w])); }; for (let h = 238; h > y + 7; h -= 11) row(h, .45); row(y, 0); lines.forEach(([a, b, h, w]) => w ? p.add([[a, h], [b, h]], w) : p.wave(a, b, h, 1.5, 24, t * 2, 1.4)); if (t < 4.6) p.l(190, 6, 190, y - 2, 1.6); };
  const pot = [
    { say: 'Think of a teapot. The pot is wide, the spout is thin, and they are joined at the bottom.', at: [.05, .9], draw: p => { p.w(1.3).add(WL).add(SD).add(WR).add(SU).w(1).cv([[90, 118], [50, 112], [28, 142], [38, 188], [84, 198]], false, 1.3).cv([[85, 133], [62, 130], [45, 148], [52, 174], [79, 182]], false, .9); } },
    { say: 'Now pour in some tea. How high does it stand in the spout? Just as high as in the pot.', at: [.5, .98], first: 1, draw: p => p.c('s').dash(90, 120, 460, 120, 12).c('k').t('"the same"', 470, 104, { s: 31 }).t('"height"', 470, 138, { s: 31 }), live: tea },
    { say: 'If the big pot pressed harder at the bottom, it would push the tea up the spout. But nothing moves.', at: [.1, .9], draw: p => p.c('k').dash(304, 184, 304, 240, 9).c('r').a(230, 214, 296, 214, { h: 15, w: 2 }).a(379, 200, 313, 212, { h: 15, w: 2 }) },
    { say: 'So both press equally hard down there. At the same depth, the shape does not matter.', at: [.3, .95], draw: p => p.c('g').t('"same depth, same pressure"', 300, 306, { s: 42, a: 'center' }).cv([[86, 334], [300, 329], [516, 335]]) }
  ];

  /* ---------- 3: fast water, low pressure ---------- a pipe with a wide and a narrow part. Dots that started one after the other: where the pipe is narrow, they are faster, and farther apart */
  const pipe = (y, R, r, v) => { const half = x => R - (R - r) * soft((x - 250) / 100), T = [14]; while (T[T.length - 1] < 586) { const x = T[T.length - 1]; T.push(x + v * (R / half(x)) ** 2 * .04); } const x = s => T[Math.min(T.length - 1, Math.floor(s / .04))], all = (T.length - 1) * .04;
    return { half, walls: p => [-1, 1].forEach(k => { const a = []; for (let q = 14; q <= 586; q += 13) a.push([q, y + k * half(q)]); p.add(a, 1.5); }), dots: (p, t) => { p.c('b'); [-.72, -.25, .25, .72].forEach((k, j) => { for (let s = (t + j * .55) % 1.1; s < all; s += 1.1) { const q = x(s); if (q < 584) p.dot(q, y + k * half(q), 2.4); } }); } }; };
  const P1 = pipe(122, 56, 32, 42), P2 = pipe(74, 44, 31, 52);
  const shove = [
    { say: 'In the narrow part, the water has less room. So it has to flow faster.', at: [0, .55], draw: p => { P1.walls(p); p.c('b').t('"slow"', 110, 204, { s: 36, a: 'center' }).t('"fast"', 480, 204, { s: 36, a: 'center' }); }, live: P1.dots },
    { say: 'But it does not get faster by itself. Something has to push it forward.', at: [.1, .85], draw: p => p.c('o').cv([[256, 68], [262, 122], [256, 176]], false, 1.3).cv([[344, 91], [348, 122], [344, 153]], false, 1.3).t('"speeds up"', 300, 24, { s: 34, a: 'center' }).a(258, 50, 344, 50, { h: 13, w: 1.6 }) },
    { say: 'That push comes from the pressure. Behind this water it has to be higher than in front of it.', at: [.3, .95], draw: p => p.c('r').a(158, 122, 254, 122, { h: 19, w: 2.6 }).a(394, 122, 356, 122, { h: 15, w: 2.6 }) },
    { say: 'So the pressure is high in the wide part, and low in the narrow part, where the water is fast.', at: [.08, .98], draw: p => p.c('r').t('"high pressure"', 126, 252, { s: 38, a: 'center' }).t('"low pressure"', 474, 252, { s: 38, a: 'center' }).c('g').t('"faster water, lower pressure"', 300, 322, { s: 42, a: 'center' }) }
  ];
  const coins = (p, x, y, n, c, dir) => { p.c(c); for (let i = 0; i < n; i++) p.o(x + dir * 23 * i, y, 9.5, 1.1).dot(x + dir * 23 * i, y, 3.4); };
  const purse = [
    { say: 'Think of energy as coins. In a level pipe without friction, every liter of water keeps its 10 coins.', at: [0, .9], draw: p => { P2.walls(p); p.t('"10 coins for every liter"', 300, 150, { s: 36, a: 'center' }); }, live: P2.dots },
    { say: 'Where the water is slow, it needs only 1 coin for its motion. The other 9 are its pressure.', at: [.2, .97], draw: p => { p.c('b').t('"slow"', 52, 150, { s: 34, a: 'center' }).t('"motion"', 306, 266, { s: 34, a: 'center' }); coins(p, 224, 266, 1, 'b', -1); p.c('r').t('"pressure"', 306, 212, { s: 34, a: 'center' }); coins(p, 224, 212, 9, 'r', -1); } },
    { say: 'In the narrow part, it is twice as fast. That takes 4 coins for the motion.', at: [.4, .9], draw: p => { p.c('b').t('"fast"', 548, 150, { s: 34, a: 'center' }); coins(p, 390, 266, 4, 'b', 1); } },
    { say: 'So only 6 coins are left for the pressure. Where the water is faster, the pressure is lower.', at: [.05, .9], draw: p => { coins(p, 390, 212, 6, 'r', 1); p.c('g').t('"faster water, lower pressure"', 300, 326, { s: 42, a: 'center' }); } }
  ];

  L.raises['unit-5'] = [
    { id: 'ship', q: 'Why does a heavy ship float?', ways: [room, clay], check: { q: 'Ten elephants walk onto a big ship. What does the ship do?', a: [['It goes a little deeper', 'Exactly. It pushes more water away, until the push is strong enough again.'], ['It floats just as high', 'It is heavier now. So it needs a stronger push from the water.'], ['It sinks to the bottom', 'Not so fast. When it goes deeper, the water also pushes harder.']] } },
    { id: 'bottle', q: 'Does the shape of the bottle change the pressure?', ways: [shapes, pot], check: { q: 'In a bathtub and in a thin vase, the water is 40.0 cm deep. Where is the pressure at the bottom higher?', a: [['It is the same in both', 'Exactly. The depth is the same, and it is the same liquid.'], ['In the bathtub', 'There is more water in it. But there is also more bottom to carry it.'], ['In the vase', 'The vase is thin, but it also holds very little water. Only the depth counts.']] } },
    { id: 'fast', q: 'Why is the pressure lower where the water is faster?', ways: [shove, purse], check: { q: 'In a level pipe, the water flows at 1.00 m/s at A and at 3.00 m/s at B. Where is the pressure higher?', note: 'No friction.', a: [['At A', 'Exactly. At A the water is slower, so the pressure is higher.'], ['At B', 'Many people think so. But where the water is faster, the pressure is lower.'], ['The same at both', 'That would be right if the water were equally fast at both places.']] } }
  ];
})();
