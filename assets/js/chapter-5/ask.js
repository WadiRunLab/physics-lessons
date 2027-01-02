/* Raise your hand, Chapter 5: Friction, Drag and Elasticity. Three questions that students often have. The form is explained in assets/js/unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, lim = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u); L.raises = L.raises || {};

  /* ---------- 1: harder to start than to keep sliding ---------- two rough surfaces, seen from very close. The upper one fits into the lower one at rest. While it slides, it rides on the tips */
  const ROUGH = x => 9 * Math.sin(x * .118) + 6 * Math.sin(x * .231 + 1.1) + 4 * Math.sin(x * .397 + 2.3), line = (x0, w, f) => { const q = []; for (let i = 0; i <= 90; i++) q.push([x0 + w * i / 90, f(w * i / 90)]); return q; };
  const ride = s => { let m = 0; for (let x = 0; x <= 250; x += 2) m = Math.max(m, ROUGH(x) - ROUGH(x + s)); return m; };
  const panel = (p, x0, s) => { const up = s == null ? 2 : ride(s) + 2, y = 138; p.c('k').add(line(x0, 250, x => y - ROUGH(x)), 1.3).c('o').add(line(x0, 250, x => y - up - 3 - ROUGH(x + (s || 0))), 1.3).c('k'); };
  const fill = (p, x0) => { p.c('o').w(.6); for (let i = 0; i < 12; i++) p.l(x0 + 8 + 21 * i, 66, x0 + 22 + 21 * i, 82); p.c('s'); for (let i = 0; i < 12; i++) p.l(x0 + 4 + 21 * i, 188, x0 + 18 + 21 * i, 174); p.w(1).c('k'); };
  const tips = [
    { say: 'Even a smooth floor looks like mountains when you get very close. The bottom of a box does, too.', at: [0, .95], draw: p => { panel(p, 24); fill(p, 24); p.c('o').t('"box"', 36, 42, { s: 34 }).c('k').t('"floor"', 36, 212, { s: 34 }); } },
    { say: 'While the box stands still, the tips settle and stick to each other. That holds it well.', at: [.1, .97], draw: p => p.c('b').t('"at rest"', 190, 28, { s: 40, a: 'center' }).c('r').a(24, 262, 210, 262, { h: 18, w: 2 }).c('k').t('"big push to start"', 148, 310, { s: 36, a: 'center' }) },
    { say: 'Once it slides, the tips have no time to settle. They only touch for a moment.', at: [0, .9], first: 1, draw: p => { fill(p, 326); p.c('b').t('"sliding"', 452, 28, { s: 40, a: 'center' }); }, live: (p, t) => panel(p, 326, -34 * t % 5000) },
    { say: 'So friction gets weaker. A smaller push is enough to keep the box going.', at: [.1, .95], draw: p => p.c('r').a(326, 262, 438, 262, { h: 18, w: 2 }).c('k').t('"less to keep going"', 454, 310, { s: 36, a: 'center' }) }
  ];
  /* only the part of a drawing above the line y, so that feet can sink into the sand */
  const above = (p, y, f) => { const n = p.out.length; f(p); const list = p.out.splice(n); list.forEach(m => { const q = []; for (let i = 0; i < m.p.length; i++) { const a = m.p[i], b = m.p[i - 1]; if (b && (a[1] > y) !== (b[1] > y)) { const u = (y - b[1]) / (a[1] - b[1]); q.push([b[0] + (a[0] - b[0]) * u, y]); } if (a[1] <= y) q.push(a); } if (q.length) p.out.push(I.mark(q, m.c, m.w)); }); };
  const SAND = 236;
  const beach = [
    { say: 'You stand in wet sand at the beach. The longer you stand, the deeper your feet sink in.', at: [0, .8], first: 1, draw: p => { p.c('o').w(1.3).l(8, SAND, 592, SAND).w(1); for (let i = 0; i < 42; i++) p.dot(14 + (i * 83) % 574, SAND + 7 + (i * 29) % 20, 1); p.w(1.2).cv([[110, SAND], [119, SAND - 8], [128, SAND]]).cv([[133, SAND], [140, SAND - 6], [147, SAND]]).cv([[152, SAND], [161, SAND - 8], [170, SAND]]).w(1).sun(262, 50, 18).c('b').wave(214, 322, 132, 2.6, 27).wave(226, 310, 146, 2.2, 25, 1).c('k').boat(274, 124, 46).l(276, 120, 276, 92, .9).pl([[279, 116], [279, 92], [296, 116]], true, .9); },
      live: (p, t) => above(p, SAND, z => z.man(140, SAND + 24 * (1 - Math.exp(-t / 3.5)), 168)) },
    { say: 'So the first step is hard. You have to pull your foot out.', at: [0, .9], draw: p => p.c('r').a(192, SAND - 8, 192, SAND - 74, { h: 16, w: 1.8 }).t('"hard"', 210, 200, { s: 38 }) },
    { say: 'If you keep walking, your feet have no time to sink in. Every step takes less force.', at: [.5, .97], first: 1, draw: p => p.c('g').t('"less force"', 462, 38, { s: 38, a: 'center' }), live: (p, t) => { const u = t * 30 % 190; p.man(350 + u, SAND - 1, 168, { step: t * 3.1, arms: [-26 * Math.sin(t * 3.1), 26 * Math.sin(t * 3.1)] }); } },
    { say: 'Two surfaces do something like that with their tiny tips. Wood on wood has a coefficient of 0.5 at rest, and only 0.3 in motion.', at: [.4, .97], draw: p => p.t('#m_s = 0.5', 140, 312, { s: 50, a: 'center' }).a(252, 314, 330, 314, { h: 15 }).t('#m_k = 0.3', 448, 312, { s: 50, a: 'center' }) }
  ];

  /* ---------- 2: a bigger surface ---------- the same brick twice, 144 by 48, lying and standing. Below it, the pushes of the table: 9 small ones or 3 that are 3 times as big */
  const brick = (p, x, y, w, h) => { p.c('o').w(1.3).pl([[x, y], [x + w, y], [x + w, y - h], [x, y - h]], true).w(1).pl([[x, y - h], [x + 20, y - h - 16], [x + w + 20, y - h - 16], [x + w, y - h]]).pl([[x + w + 20, y - h - 16], [x + w + 20, y - 16], [x + w, y]]).c('k'); };
  const area = [
    { say: 'More area looks like more grip. But it is still the same brick, with the same weight.', at: [0, .9], draw: p => { brick(p, 58, 173, 144, 48); brick(p, 426, 173, 48, 144); p.l(14, 176, 274, 176, 1.3).l(334, 176, 586, 176, 1.3).c('r').a(130, 133, 130, 167, { h: 13, w: 1.6 }).a(450, 101, 450, 135, { h: 13, w: 1.6 }); } },
    { say: 'On its big side, the weight is spread out. Every spot is pressed only a little.', at: [0, .95], draw: p => { p.c('b'); for (let i = 0; i < 9; i++) p.a(66 + 16 * i, 201, 66 + 16 * i, 182, { h: 8, w: 1.2 }); p.t('"many, but small"', 130, 258, { s: 36, a: 'center' }); } },
    { say: 'On its small side, there are fewer spots, but each one is pressed harder.', at: [0, .95], draw: p => { p.c('b'); for (let i = 0; i < 3; i++) p.a(434 + 16 * i, 239, 434 + 16 * i, 182, { h: 12, w: 1.5 }); p.t('"few, but big"', 452, 258, { s: 36, a: 'center' }); } },
    { say: 'Many times a little, or a few times a lot. For most things, the friction comes out the same.', at: [.5, .97], draw: p => p.t('f = #mN', 166, 318, { s: 52, a: 'center' }).c('g').w(1.2).r4(76, 286, 180, 66).w(1).a(272, 318, 322, 318, { h: 14 }).t('"no area in it"', 444, 318, { s: 40, a: 'center' }) }
  ];
  /* one spoon of butter on two slices of bread, seen from the side. Both pieces of butter have the same area in the picture */
  const BUTTER = 78 * 42, slice = (p, x, w) => p.c('k').w(1.2).cv([[x, 172], [x - 6, 184], [x, 200], [x + w / 2, 202], [x + w, 200], [x + w + 6, 184], [x + w, 172], [x + w / 2, 170], [x, 172]]).w(1);
  const spread = (p, x, w) => { const h = BUTTER / w, y = 169; p.c('o').w(1.3).pl([[x, y], [x + 2, y - h], [x + w - 2, y - h], [x + w, y]], true).w(.6); for (let i = 1; i < w / 13; i++) p.l(x + 13 * i - Math.min(5, h * .4), y - 2, x + 13 * i, y - h + 2); p.w(1).c('k'); return y - h; };
  const butter = [
    { say: 'Take one spoon of butter. On a small slice of bread, you get a thick layer.', at: [0, .9], draw: p => { slice(p, 52, 84); spread(p, 55, 78); p.c('b').t('"thick"', 94, 78, { s: 38, a: 'center' }); } },
    { say: 'On a big slice, the layer is thin. But it is still one spoon of butter.', at: [0, .97], first: 1, draw: p => { slice(p, 260, 300); p.c('b').t('"thin"', 410, 78, { s: 38, a: 'center' }).c('r').t('"the same butter"', 300, 24, { s: 40, a: 'center' }); }, live: (p, t) => { /* the knife spreads it from 78 to 288 wide */ const q = t % 7.5, u = ease(lim((q - .4) / 3.6, 0, 1)), w = 78 + 210 * u, y = spread(p, 266, w), x = 266 + w; p.c('s').w(1.2).cv([[x - 4, y - 1], [x + 22, y - 16], [x + 30, y - 13], [x + 4, y + 2], [x - 4, y - 1]]).w(2.6).l(x + 28, y - 16, x + 40, y - 22).w(1).c('k'); } },
    { say: 'The weight of a box is like that butter. You can spread it over more area, but it does not get more.', at: [.02, .8], draw: p => p.t('"butter = weight"', 156, 252, { s: 40, a: 'center' }).t('"bread = area"', 436, 252, { s: 40, a: 'center' }) },
    { say: 'For most things, friction depends on how much weight presses, not on how it is spread. So the formula has no area in it.', at: [.62, .97], draw: p => p.t('f = #mN', 300, 318, { s: 52, a: 'center' }).c('g').w(1.2).r4(210, 286, 180, 64).w(1) }
  ];

  /* ---------- 3: why a fall stops getting faster ---------- the drag grows with the square of the speed until it is as big as the weight */
  const TAU = 5, speed = t => Math.tanh(Math.max(0, t) / TAU);
  const fall = [
    { say: 'At first, only the weight pulls. So the ball gets faster.', at: [0, .9], first: 1, draw: p => { p.c('r').a(118, 180, 118, 282, { h: 17, w: 1.9 }).t('"weight"', 136, 262, { s: 38 }).axes(300, 300, 284, 262, { x: 'time', y: 'speed', s: 32 }); },
      live: (p, t) => { /* the ball stays in the picture, and the air rushes past. At the right, its speed is drawn */ const v = speed(t), way = TAU * Math.log(Math.cosh(t / TAU)) * 190; p.c('s'); [[24, 0, 34], [52, 150, 26], [78, 60, 30], [264, 210, 34]].forEach(([x, k, l]) => { const y = 330 - (way + k) % 310, h = l * v; if (h > 3) p.l(x, Math.max(8, y - h), x, y, .8); }); p.c('o').o(118, 180, 22, 1.4); const d = 102 * v * v; if (d > 4) p.c('b').a(118, 180, 118, 180 - d, { h: 17, w: 1.9 }); const q = [], end = Math.min(t, 16); for (let i = 0; i <= 40; i++) { const s = end * i / 40; q.push([300 + 16.4 * s, 300 - 190 * speed(s)]); } p.c('g').add(q, 1.7).ball(q[40][0], q[40][1], 7); } },
    { say: 'But the faster it falls, the harder the air pushes back.', at: [0, .8], draw: p => p.c('b').t('"drag"', 136, 104, { s: 38 }) },
    { say: 'At some speed, the air pushes up as hard as the weight pulls down. Then nothing is left over.', at: [.2, .95], draw: p => p.c('k').t('{b:"drag"} = {r:"weight"}', 584, 184, { s: 36, a: 'right' }).t('F_{net} = 0', 584, 232, { s: 42, a: 'right' }) },
    { say: 'That does not mean that it stops. It means that its speed stays the same.', at: [.3, .95], draw: p => p.c('g').dash(304, 104, 584, 104, 14).t('"terminal speed"', 458, 78, { s: 36, a: 'center' }) }
  ];
  /* a tub with an open drain: the water rises until as much runs out as comes in */
  const level = t => 1 - Math.exp(-t / 3.4);
  const tub = [
    { say: 'Fill a tub, but leave the drain open. At first the water rises fast.', at: [0, .8], first: 1, draw: p => { p.w(1.5).pl([[54, 116], [62, 262], [196, 262]]).pl([[226, 262], [300, 262], [308, 116]]).w(1).l(196, 262, 196, 276).l(226, 262, 226, 276).w(1.3).pl([[20, 40], [100, 40], [112, 52], [112, 66]]).pl([[20, 62], [84, 62], [90, 66]]).l(88, 67, 114, 67).w(1).l(56, 40, 56, 26).l(42, 25, 70, 25, 1.6); },
      live: (p, t) => { const h = level(t), y = 256 - 112 * h, flow = (x, w, a, b) => { p.c('b'); for (let i = 0; i < 3; i++) { const X = x + w * (i - 1) / 2, q = []; for (let k = 0; k <= 8; k++) q.push([X + .8 * Math.sin(k * 1.5 - t * 9 + i), a + (b - a) * k / 8]); p.add(q, .5 + w * .07); } }; flow(101, 12, 70, y); p.c('b').wave(64 - 7 * h, 298 + 7 * h, y, 2.2, 34, -t * 2.4, 1.3); [.3, .6].forEach((k, i) => { if (112 * h * (1 - k) > 14) p.wave(92 + 60 * i, 142 + 76 * i, y + (256 - y) * k + 4, 1.6, 25, t * 1.5 + i, .7); }); flow(211, 1 + 11 * h, 266, 350); } },
    { say: 'The higher it stands, the faster it runs out. At some level, as much runs out as comes in.', at: [.45, .97], draw: p => p.c('k').t('"in = out"', 458, 44, { s: 44, a: 'center' }) },
    { say: 'Then the level stays the same, although the faucet is still running.', at: [0, .8], draw: p => p.c('g').dash(316, 144, 352, 144, 12).t('"steady"', 458, 108, { s: 44, a: 'center' }).a(384, 120, 350, 138, { h: 12 }) },
    { say: 'Falling is like that. The weight is the faucet, the air is the drain, and the speed is the level.', at: [.24, .97], draw: p => p.c('r').t('"weight = faucet"', 458, 206, { s: 40, a: 'center' }).c('b').t('"air = drain"', 458, 258, { s: 40, a: 'center' }).c('g').t('"speed = level"', 458, 310, { s: 40, a: 'center' }) }
  ];

  L.raises['chapter-5'] = [
    { id: 'start', q: 'Why is it harder to start than to keep sliding?', ways: [tips, beach], check: { q: 'It takes 60.0 N to get a box moving. You keep pushing with 60.0 N. What does the box do then?', a: [['It gets faster', 'Exactly. Friction is weaker now, so a part of your push is left over.'], ['It slides at a steady speed', 'For that, friction would have to be as big as your push. But it got weaker.'], ['It stops again', 'Friction got weaker when the box broke loose. So it cannot win against the same push.']] } },
    { id: 'area', q: 'Why does a bigger surface not give more friction?', ways: [area, butter], check: { q: 'You push a domino across the table, first lying flat, then standing up. How does the friction change?', a: [['It stays the same', 'Exactly. The same weight presses on less area, so every spot is pressed harder.'], ['It gets smaller', 'Less area touches. But every spot is pressed harder, and that makes up for it.'], ['It gets bigger', 'Every spot is pressed harder. But less area touches, and that makes up for it.']] } },
    { id: 'terminal', q: 'Why does a falling thing stop getting faster?', ways: [fall, tub], check: { q: 'A leaf falls from a tower and soon sinks at a steady 2.00 m/s. How fast does it land from a tower twice as high?', a: [['2.00 m/s', 'Exactly. Once its speed is steady, it stays the same all the way down.'], ['4.00 m/s', 'It falls for a longer time. But once the speed is steady, more time does not change it.'], ['2.83 m/s', 'That would fit a fall without air. But the air holds the leaf at its steady speed.']] } }
  ];
})();
