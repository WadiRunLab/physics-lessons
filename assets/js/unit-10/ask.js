/* Raise your hand, Unit 10: Electric Charge and Field. Three questions that students often have, each one with two answers and a small question at the end. The form is explained in unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, TAU = Math.PI * 2, part = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; L.raises = L.raises || {};
  /* which sentence is on. So two sentences can share one thing that moves, and it changes just when the professor says so */
  let on = 0;
  /* a small sign: s > 0 is plus */
  const sign = (p, x, y, k, s, w) => { p.c(s > 0 ? 'r' : 'b').l(x - k, y, x + k, y, w || 1.2); if (s > 0) p.l(x, y - k, x, y + k, w || 1.2); return p.c('k'); };
  /* a balloon with extra electrons, its middle at x, y, turned by a. Its thread ends above it */
  const balloon = (p, x, y, s, a) => p.at(x, y, z => { z.c('g').w(1.1).cv([[0, -40], [22, -25], [33, 1], [21, 28], [0, 36], [-21, 28], [-33, 1], [-22, -25], [0, -40]]).pl([[0, -40], [5, -47], [-5, -47]], true, .8).w(1); [[-16, -12], [6, -19], [19, -3], [-5, 3], [-18, 11], [9, 16]].forEach(([X, Y]) => z.c('b').l(X - 5, Y, X + 5, Y, 1.1)); z.c('k'); }, a || 0, s);

  /* ---------- 1: the balloon on the wall ---------- */
  const ATOMS = [[448, 84], [532, 84], [448, 182], [532, 182], [448, 280], [532, 280]];
  const wall = [
    { say: 'Neutral does not mean empty. The wall is full of charges, just as many plus as minus.', at: [0, .96], first: 1, draw: p => { on = 1; p.l(394, 10, 394, 350, 1.9).l(584, 10, 584, 350, .8).c('s').t('"wall"', 348, 36, { s: 34, a: 'center' }); ATOMS.forEach(([x, y]) => sign(p, x, y, 10, 1, 1.5)); p.c('s').t('"neutral:"', 26, 38, { s: 38 }).c('k').t('"as many"  {r:+}', 26, 90, { s: 38 }).t('"as"  {b:-}', 26, 138, { s: 38 }); }, live: (p, t) => { p.dot(394, 180, .1); if (on === 1) ATOMS.forEach(([x, y], i) => { const u = part(t, 2.1 + .2 * i, 2.8 + .2 * i); p.c('b'); if (u === 1) p.o(x, y, 33, 1.3); else if (u) p.arc(x, y, 33, -1.6, -1.6 + TAU * u, 1.3); }); p.c('k'); } },
    { say: 'Now comes the balloon, full of extra electrons. It pushes the electrons in every atom of the wall back a little.', at: [0, .13], first: 1, draw: p => { on = 2; p.l(198, 6, 266, 6, 1.8); }, live: (p, t) => { const u = part(t, 1.2, 4.6), a = .605 * u, R = 186; ATOMS.forEach(([x, y], i) => p.c('b').o(x + (i % 2 ? 9 : 12) * u * u, y, 33, 1.3)); p.c('k').l(232, 8, 232 + (R - 75) * Math.sin(a), 8 + (R - 75) * Math.cos(a), .7); balloon(p, 232 + R * Math.sin(a), 8 + R * Math.cos(a), 1.6, -a); } },
    { say: 'So the near side of the wall is now a bit plus, and the far side is a bit minus.', at: [.1, .95], draw: p => { [36, 133, 231, 328].forEach(y => sign(p, 411, y, 9, 1, 1.7)); [36, 133, 231, 328].forEach(y => sign(p, 569, y, 9, -1, 1.7)); } },
    { say: 'The plus is closer to the balloon. So the pull is stronger than the push, and the balloon sticks.', at: [.3, .8], draw: p => p.c('r').a(204, 324, 364, 324, { h: 15, w: 1.5 }).t('"pull"', 284, 297, { s: 34, a: 'center' }).c('b').a(196, 324, 92, 324, { h: 15, w: 1.5 }).t('"push"', 144, 297, { s: 34, a: 'center' }).c('k').dot(200, 324, 4) }
  ];
  const ROW = [236, 352, 468];
  /* the guests: three pairs, red and blue. loud: the music plays, red dances, and blue takes a step back */
  const guests = (p, t, loud) => { const u = loud ? part(t, 2.6, 4.6) : 0; p.c('s'); if (loud) [0, 1, 2].forEach(i => { const k = (t * .5 + i / 3) % 1; p.arc(112, 180, 12 + 50 * k, -.6, .6, .5 + .7 * (1 - k)); }); ROW.forEach((x, i) => p.c('r').man(x, 208 - loud * 6 * Math.abs(Math.sin(t * 4.4 + i)), 88, { arms: loud ? [-128, 128] : [-20, 20] }).c('b').man(x + 50 * u, 318, 88, { arms: [-20, 20], oh: loud, step: u > 0 && u < 1 ? t * 6 : null, face: -1 })); p.c('k'); };
  const concert = [
    { say: 'Think of a concert with a very loud speaker. The guests come in pairs.', at: [0, .6], draw: p => { on = 1; p.speaker(64, 222, 150).c('s').l(206, 210, 552, 210, .6).l(206, 320, 552, 320, .6).c('k'); }, live: (p, t) => { if (on === 1) guests(p, t, 0); } },
    { say: 'In every pair, one friend loves the noise, and the other one takes a step back.', at: [0, .45], first: 1, draw: p => { on = 2; p.dot(206, 210, .1); }, live: (p, t) => guests(p, t, 1) },
    { say: 'Nobody has left the room. But in every pair, the one who loves the noise is now closer to the speaker.', at: [.35, .95], draw: p => p.c('r').a(112, 222, 236, 222, { both: 1, h: 12, w: 1.2 }).c('b').a(112, 337, 286, 337, { both: 1, h: 12, w: 1.2 }) },
    { say: 'In the wall it is the same. The plus of every pair is closer to the balloon, so its pull wins.', at: [.1, .8], draw: p => { balloon(p, 64, 62, 1.15); ROW.forEach(x => { sign(p, x, 62, 13, 1, 1.8); sign(p, x + 50, 62, 13, -1, 1.8); }); } }
  ];

  /* ---------- 2: a quarter of the force ---------- a window at the distance r, and four of them at 2r. ax, ay and b: half of its width and height, seen from the side */
  const C = [56, 186], D = 176, ax = 25, ay = -17, b = 46, FOUR = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const at = (s, u, v) => [C[0] + s * D + u * ax, C[1] + u * ay + v * b]; /* a place in the picture: s: how many times r, u and v: across and down */
  const pane = (p, s, u, v, w) => p.pl(FOUR.map(([i, j]) => at(s, u + i, v + j)), true, w);
  const same = (p, u) => { p.c('o'); pane(p, 1 + u, u, -u, 2.6); }; /* the window from r moves to 2r, and it is as big as each of the four there */
  const spread = [
    { say: 'The field lines of a plus charge run out in all directions. Here I draw only four of them.', at: [0, .95], draw: p => { p.charge(C[0], C[1], 24, true).c('v'); FOUR.forEach(([i, j]) => { const q = at(.19, i * .095, j * .095), e = i < 0 ? 2.8 : 2.44, z = at(e, i * e / 2, j * e / 2); p.a(q[0], q[1], z[0], z[1], { h: 13 }); }); p.c('k'); } },
    { say: 'Close to the charge, all four go through one small window.', at: [.3, .95], draw: p => { on = 2; pane(p, 1, 0, 0, 1.4); FOUR.forEach(([i, j]) => { const q = at(1, i * .5, j * .5); p.c('v').dot(q[0], q[1], 4.5); }); p.c('k').t('r', C[0] + D, 290, { s: 40, a: 'center' }); }, live: p => { if (on === 2) same(p, 0); } },
    { say: 'Twice as far away, they have spread out. Now there is room for four of these windows, two across and two up.', at: [.3, .95], first: 1, draw: p => { on = 3; FOUR.forEach(([i, j]) => { pane(p, 2, i, j, 1.4); }); FOUR.forEach(([i, j]) => { const q = at(2, i, j); p.c('v').dot(q[0], q[1], 4.5); }); p.c('k').t('2r', C[0] + 2 * D, 338, { s: 40, a: 'center' }); }, live: (p, t) => { const k = t % 21; same(p, part(k, .8, 3.6) - part(k, 16, 18.6)); } },
    { say: 'Each window gets only one of the four lines. Fewer lines mean a weaker field. So only a quarter of the force is left.', at: [.6, .97], draw: p => p.c('o').t('[1 | 4]', 556, 186, { s: 66, a: 'center' }) }
  ];
  const X = s => 52 + 158 * s, pushed = (p, s) => { const x = X(s), f = 76 / s / s; p.charge(x, 104, 20, true).c('r').a(x + 24, 104, x + 24 + f, 104, { h: Math.min(13, 4 + f / 2), w: 1.5 }).c('k'); }; /* the second ball at the distance s, and the push on it */
  const measure = [
    { say: 'You do not have to believe me. Take two charged balls, and measure the force.', at: [0, .56], draw: p => { on = 1; p.charge(X(0), 104, 20, true).l(24, 128, 584, 128, .8); [1, 2, 3].forEach(s => p.l(X(s), 122, X(s), 134).t(['', 'r', '2r', '3r'][s], X(s), 158, { s: 34, a: 'center' })); }, live: p => { if (on === 1) pushed(p, 1); } },
    { say: 'Say the force is 36 millinewtons here. Twice as far away, it is 9. Three times as far away, it is 4.', at: [.1, .97], first: 1, draw: p => { on = 2; p.c('r').t('36.0 mN', X(1), 48, { s: 34, a: 'center' }).t('9.00 mN', X(2), 48, { s: 34, a: 'center' }).t('4.00 mN', X(3), 48, { s: 34, a: 'center' }).c('k'); }, live: (p, t) => { const k = t % 13.5; pushed(p, 1 + part(k, 2.5, 3.7) + part(k, 4.5, 5.7) - 2 * part(k, 9.6, 12)); } },
    { say: 'Do you see the pattern? I divide by 2, and then by 2 again. Or by 3, and then by 3 again.', at: [.25, .95], draw: p => p.t('[36.0 | 2 * 2] = 9.00', 34, 226, { s: 36 }).t('[36.0 | 3 * 3] = 4.00', 34, 312, { s: 36 }) },
    { say: 'The distance counts twice. That is what the small 2 in the formula means.', at: [.25, .95], draw: p => p.c('b').t('F = k [q_1 q_2 | r^2]', 424, 262, { s: 60, a: 'center' }).c('r').w(1.2).o(504, 282, 16).w(1) }
  ];

  /* ---------- 3: what a field is ---------- */
  const M = [172, 180], around = (p, n, R, l, turn, o) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + turn, c = Math.cos(a), s = Math.sin(a); p.a(M[0] + c * (R - l / 2), M[1] + s * (R - l / 2), M[0] + c * (R + l / 2), M[1] + s * (R + l / 2), o); } };
  const probe = (p, a, R) => { const c = Math.cos(a), s = Math.sin(a), x = M[0] + R * c, y = M[1] + R * s, l = 15 + 34 * Math.pow(92 / R, 2); p.charge(x, y, 12, true).c('r').a(x + 15 * c, y + 15 * s, x + l * c, y + l * s, { h: 11, w: 1.5 }).c('k'); };
  let way = 0; /* where the test charge is on its way around */
  const test = [
    { say: 'A charge changes the space around it. I cannot see that, but I can test it.', at: [0, .5], draw: p => p.w(1.3).charge(M[0], M[1], 30, true).w(1) },
    { say: 'I hold a tiny plus charge next to it. Wherever I go, something pushes it away.', at: [0, .2], first: 1, draw: p => { on = 2; p.dot(M[0], M[1], .1); }, live: (p, t) => { if (on !== 2) return; way = t < 999 ? -2.5 + .95 * t : -.8; probe(p, way, 92); } },
    { say: 'Now I take it away. But every place is still ready to push the next charge that comes.', at: [.3, .97], first: 1, draw: p => { on = 3; p.c('v'); around(p, 8, 74, 44, TAU / 16, { h: 11, w: 1.1 }); around(p, 8, 126, 15.2, 0, { h: 8, w: 1.1 }); p.c('k'); }, live: (p, t) => { p.dot(M[0], M[1], .1); if (t < 1.7) probe(p, way, 92 + 46 * part(t, .3, 1.6)); } },
    { say: 'That is the field. It tells me for every empty place how hard a charge would be pushed, and which way.', at: [0, .8], draw: p => p.c('v').t('"electric field"', 462, 76, { s: 40, a: 'center' }).cv([[344, 103], [460, 99], [580, 104]]).c('k').t('E = [F | q]', 462, 180, { s: 50, a: 'center' }).t('"the push on"', 462, 268, { s: 34, a: 'center' }).t('"each coulomb"', 462, 308, { s: 34, a: 'center' }) }
  ];
  const wind = [
    { say: 'Think of the wind. At every place it has a strength and a direction, even where no flag hangs.', at: [.1, .85], first: 1, draw: p => p.ground(20, 580, 168).l(150, 168, 150, 24, 1.5).l(430, 168, 430, 24, 1.5), live: (p, t) => { p.c('s'); [[0, 44, 262, 120], [.55, 78, 262, 130], [.2, 112, 20, 140], [.7, 112, 20, 120], [.45, 140, 20, 150], [.95, 140, 20, 130]].forEach(([o, y, x0, l]) => { const k = (t * (x0 > 20 ? .2 : .11) + o) % 1, x = x0 + k * (580 - l - x0); p.wave(x, x + l, y, 3.5, 62, t * 2, .1 + .7 * Math.sin(Math.PI * k)); }); p.c('k'); } },
    { say: 'A flag makes it visible. Take the flag away, and the wind is still there.', at: [0, .2], first: 1, draw: p => p.dot(150, 21, 5).dot(430, 21, 5), live: (p, t) => { const e = (k, y) => [150 + 98 * k, y + 11 * k * Math.sin(k * 6 - t * 4.5)], S = [0, .17, .33, .5, .67, .83, 1]; p.c('o').w(1.4).cv(S.map(k => e(k, 32))).cv(S.map(k => e(k, 88))).pl([e(1, 32), e(1, 88)]).w(1).c('k'); } },
    { say: 'The electric field is like that. A test charge is my flag.', at: [0, .84], draw: p => { p.c('v'); [216, 272, 328].forEach((y, i) => [88, 208, 328, 448].forEach((x, j) => { if (i !== 1 || j !== 1) p.a(x, y, x + 66, y, { h: 11, w: 1.1 }); })); p.charge(208, 272, 15, true).c('r').a(226, 272, 292, 272, { h: 14, w: 1.6 }).c('k'); } },
    { say: 'But here nothing blows. The space itself has changed, because there are charges nearby.', at: [.45, .98], draw: p => { p.c('r').l(54, 200, 54, 344, 2).c('b').l(546, 200, 546, 344, 2); [216, 254, 292, 330].forEach(y => { sign(p, 34, y, 8, 1, 1.5); sign(p, 568, y, 8, -1, 1.5); }); } }
  ];

  L.raises['unit-10'] = [
    { id: 'wall', q: 'Why does a charged balloon stick to a neutral wall?', ways: [wall, concert], check: { q: 'The balloon sticks to the wall. What is the charge of the whole wall now?', a: [['Still zero', 'Exactly. Its charges only shifted. Nothing was added, and nothing was taken away.'], ['Plus', 'Only its near side is plus. The far side is minus, and together that is zero.'], ['Minus', 'The extra electrons stay on the balloon. The wall got none of them.']] } },
    { id: 'quarter', q: 'Twice as far away, why only a quarter of the force?', ways: [spread, measure], check: { q: 'You move two charges ten times as far apart. What is left of the force?', a: [['One hundredth', 'Exactly. You divide by 10, and then by 10 again.'], ['One tenth', 'You divided only once. The distance counts twice.'], ['One twentieth', 'Do not add the two tens. Divide by 10, and then by 10 again.']] } },
    { id: 'field', q: 'What is a field, if nothing is there?', ways: [test, wind], check: { q: 'At an empty place, the electric field points up. What does that mean?', a: [['A plus charge is pushed up', 'Exactly. The field says what would happen to a plus charge at this place.'], ['Air flows up there', 'Nothing flows in a field. It only says which way a plus charge would be pushed.'], ['A charge sits there', 'The place is empty. The charge that makes the field sits somewhere else.']] } }
  ];
})();
