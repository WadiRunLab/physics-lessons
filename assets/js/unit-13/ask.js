/* Raise your hand, Unit 13: Modern Physics and the Hydrogen Atom. Three questions that students often have. Each one has two answers, so that the professor can explain it another way, and a small question at the end.
   { id, q: the question, ways: [[step, ...], [step, ...]], check: { q, note, a: [[answer, what the professor says], ...] } }, the first answer is right.
   A step: { say: the sentence, at: [from, to] the part of the sentence in which the drawing appears, draw: p => what is written on the board, live: (p, t) => what keeps moving from then on, first: 1 when it moves from the beginning }. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, PI = Math.PI, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), soft = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }; L.raises = L.raises || {};

  /* a photon: a short piece of a wave, its middle at x, y. a: where it flies, wl: length of a wave, c: color */
  const photon = (p, x, y, a, wl, c) => { const q = []; for (let i = 0; i <= 50; i++) { const s = -28 + i * 56 / 50; q.push([s, 10 * Math.cos(PI * s / 60) * Math.sin(TAU * s / wl)]); } p.c(c).at(x, y, z => z.add(q, 1.2), a).c('k'); };

  /* ---------- 1: brighter, but not faster ---------- a metal plate, the light comes from a lamp at the left, the electrons fly off to the right */
  const TOP = 236, AIM = Math.atan2(150, 54), plate = (p, x, name, c, k) => { p.c('s').shade(x - 82, TOP, 164, 28, 15).c('k').r4(x - 82, TOP, 164, 28, 1.4).at(x - 62, 50, z => z.r4(-34, -8, 20, 16, 1.2).pl([[-14, -8], [0, -13], [0, 13], [-14, 8]], true, 1.2), AIM, k || 1).c(c).t(name, x, 290, { s: 34, a: 'center' }).c('k'); };
  /* photons, one every 2.48 s, and their electrons. Each electron waits in the metal until its photon comes, then it flies off. d: where it is hit, v: how fast the electron is */
  const hit = (p, x, d, t, v, wl, c) => { const T = 1.2, P = 2.48, z = t < 0 ? -1 : t % P, b = Math.atan2(-170, 62), x0 = x - 54 + .5 * d, x1 = x - 8 + d, fly = s => { const m = 14 + v * s; if (s > 0 && m < 196) p.charge(x1 + m * Math.cos(b), TOP + m * Math.sin(b), 10, 0); }; if (t > P) fly(z + P - T); if (z < T || z > T + .9) p.charge(x1, TOP + 14, 10, 0); if (z > T) fly(z - T); else if (z > 0) photon(p, x0 + (x1 - x0) * z / T, 74 + (TOP - 92) * z / T, Math.atan2(TOP - 92, x1 - x0), wl, c); };
  const light = [
    { say: 'Light comes in packets, the photons. One photon hits one electron, and gives it all of its energy.', at: [0, .4], draw: p => plate(p, 100, '"dim"', 'g'), live: (p, t) => hit(p, 100, 0, t, 88, 15, 'g') },
    { say: 'Brighter light has more photons. But each one is just as strong as before.', at: [0, .4], draw: p => plate(p, 300, '"bright"', 'g', 1.25), live: (p, t) => [-40, 0, 40].forEach((d, i) => hit(p, 300, d, t - .16 * i, 88, 15, 'g')) },
    { say: 'So more electrons come out. But none of them is faster than before.', at: [0, .9], draw: p => p.c('b').t('"more"', 300, 332, { s: 38, a: 'center' }) },
    { say: 'For faster electrons, every photon needs more energy. So take another color, with shorter waves.', at: [0, .5], draw: p => { plate(p, 500, '"violet"', 'v'); p.c('b').t('"faster"', 500, 332, { s: 38, a: 'center' }); }, live: (p, t) => hit(p, 500, 0, t, 190, 8.5, 'v') }
  ];
  /* a can, its bottom at x, y, turned by a */
  const can = (p, x, y, a) => p.at(x, y - 13, z => z.c('b').el(0, -11, 9, 3.4, 1).l(-9, -11, -9, 11, 1.1).l(9, -11, 9, 11, 1.1).arc(0, 11, 9, 0, PI, 1.1, 3.4), a || 0).c('k');
  /* somebody throws a ball at a can on a shelf. f: where the feet are, w: height of the shelf, z: seconds since the throw, up: how high the ball flies, so that it passes above the friends in front */
  const shot = (p, x, f, h, w, z, up) => { const hand = [x + .3 * h * Math.sin(2.5), f - .7 * h + .3 * h * Math.cos(2.5)], u = z / .8, X = 330; if (z > 0 && u < 1) { const k = u; p.c('g').ball(hand[0] + (X - 14 - hand[0]) * k, hand[1] + (w - 13 - hand[1]) * k - up * k * (1 - k), 6).c('k'); } if (z <= .8) can(p, X, w); else { const d = z - .8; if (d < 1.15) can(p, X + 205 * d, w - 30 * d + 40 * d * d, 5 * d); } };
  /* seconds since the last throw. The first one comes w seconds after the start */
  const since = (t, w) => t < w ? -.9 * Math.min(1, w - t) : (t - w) % 3.4 < 2.5 ? (t - w) % 3.4 : (t - w) % 3.4 - 3.4;
  const man = (p, x, f, h, z) => p.c('k').man(x, f, h, { arms: [-24, z < 0 ? 128 + 31 * Math.max(-1, z) : lim(128 - 260 * z, 97, 128)] }), shelf = (p, w) => p.c('k').l(308, w + 2, 352, w + 2, 2);
  const game = [
    { say: 'Think of a game with cans. You throw a ball, it hits one can, and the can flies off.', at: [0, .4], first: 1, draw: p => { shelf(p, 92); p.l(330, 96, 330, 134, 1.4); p.ground(14, 586, 136); }, live: (p, t) => { const z = since(t, 2.6); man(p, 52, 136, 104, z); shot(p, 52, 136, 104, 92, z, 40); } },
    { say: 'Now three friends throw at the same time, as hard as you. More cans fly off, but none of them is faster.', at: [0, .4], first: 1, draw: p => { [224, 258, 292].forEach(w => shelf(p, w)); p.l(310, 226, 310, 314, 1.2).l(350, 226, 350, 314, 1.2).ground(14, 586, 316); }, live: (p, t) => { const z = since(t, 2.2); [[38, 224, 150], [98, 258, 175], [158, 292, 60]].forEach(([x, w, up]) => { man(p, x, 316, 104, z); shot(p, x, 316, 104, w, z, up); }); } },
    { say: 'The balls are photons, and the cans are electrons. More friends, that is brighter light.', at: [0, .9], draw: p => p.c('g').t('"photon"', 206, 24, { s: 33, a: 'center' }).c('b').t('"electron"', 466, 24, { s: 33, a: 'center' }).c('k').t('"bright: more, not faster"', 372, 171, { s: 33, a: 'center' }) },
    { say: 'For a faster can, somebody has to throw harder. That is light with shorter waves.', at: [0, .9], draw: p => p.c('v').t('"Harder throw: shorter waves"', 300, 344, { s: 34, a: 'center' }) }
  ];

  /* ---------- 2: particle or wave ---------- electrons fly through a thin sheet of graphite, which is made of many tiny crystals, and make rings on a screen. The two rings are in the right proportion, 1 to 1.73. Where each one lands is drawn by chance, but always the same */
  const R1 = 52, R2 = 90, SX = 452, SY = 142, LAND = (() => { const r = L.rng(2929); return Array.from({ length: 900 }, () => { const u = r(), m = u < .16 ? 0 : u < .58 ? R1 : u < .93 ? R2 : 125 * Math.sqrt(r()), k = Math.abs(m + L.gauss(r) * (m ? 4.2 : 8)), a = TAU * r(); return [Math.min(122, k), a]; }); })();
  /* how many have landed after t seconds: first one by one, then faster and faster */
  const landed = t => t < 8 ? Math.floor(1.3 * t) : Math.min(900, Math.floor(10 + 46 * (t - 8) + 12 * (t - 8) ** 2));
  const rings = (p, t) => { const n = landed(t); p.c('b'); for (let i = 0; i < n; i++) { const [k, a] = LAND[i]; p.dot(SX + k * Math.cos(a), SY + k * Math.sin(a), 1.35); } /* the flight of the next one: to the graphite and on to its place on the screen */ const u = t < 8 ? (1.3 * t) % 1 : (2.6 * t) % 1, [k, a] = LAND[Math.min(899, n)], y = k * Math.sin(a) * .58; p.dot(...(u < .55 ? [74 + 84 * u / .55, 100] : [158 + 128 * (u - .55) / .45, 100 + y * (u - .55) / .45]), 3); p.c('k'); };
  const graphite = [
    { say: 'Shoot electrons through a thin sheet of graphite, one at a time. Each one lands as a single dot, like a particle.', at: [0, .6], first: 1, draw: p => { p.r4(16, 84, 50, 32, 1.3).l(66, 94, 74, 94, 1.3).l(66, 106, 74, 106, 1.3).c('g').r4(154, 46, 8, 108, 1.2).shade(154, 46, 8, 108, 7).c('k').l(290, 22, 290, 178, 2).c('g').t('"graphite"', 158, 182, { s: 31, a: 'center' }).c('k').o(SX, SY, 129, 1.4); }, live: rings },
    { say: 'But thousands of dots together make rings. Only waves do that.', at: [.4, .9], draw: p => p.t('"screen"', SX, 292, { s: 31, a: 'center' }) },
    { say: 'So it travels like a wave, and it arrives like a particle.', at: [.1, .95], draw: p => p.c('o').t('"travels: wave"', 24, 244, { s: 36 }).c('b').t('"arrives: particle"', 24, 290, { s: 36 }) },
    { say: 'It is not a small ball, and it is not a water wave. It is something new.', at: [.55, .98], draw: p => p.c('r').t('"something new"', 24, 337, { s: 36 }) }
  ];
  /* a can that turns: from the side you see a rectangle, from above a circle. a: 0 to PI / 2 */
  const turn = (p, x, y, r, h, a) => { const c = Math.cos(a) * h / 2, e = Math.max(.02, Math.sin(a)) * r; p.c('k').l(x - r, y - c, x - r, y + c, 1.4).l(x + r, y - c, x + r, y + c, 1.4).arc(x, y + c, r, 0, PI, 1.4, e); const q = []; for (let i = 0; i <= 40; i++) q.push([x + r * Math.cos(i * TAU / 40), y - c + e * Math.sin(i * TAU / 40)]); p.c('o').add(q, 1.5).c('k'); };
  const views = [
    { say: 'Turn a can in your hand. From the side, you see a rectangle. From above, you see a circle.', at: [.25, .95], first: 1, draw: p => p.c('k').r4(282, 32, 44, 52, 1.4).c('b').t('"from the side"', 352, 58, { s: 34 }).c('k').o(304, 130, 25, 1.4).c('b').t('"from above"', 352, 130, { s: 34 }), live: (p, t) => turn(p, 112, 77, 46, 104, PI / 2 * lim(.5 - .62 * Math.cos(1.164 * (t - 2.7)), 0, 1)) },
    { say: 'Is the can a rectangle or a circle? Neither. What you see depends on how you look at it.', at: [.4, .9], draw: p => p.t('"a can"', 112, 172, { s: 34, a: 'center' }) },
    { say: 'An electron is like that. On its way, it acts like a wave. When it lands, it acts like a particle.', at: [.1, .98], first: 1, draw: p => p.c('s').l(20, 196, 580, 196, .8).c('b').t('"on its way"', 372, 242, { s: 34 }).dot(310, 302, 6).t('"when it lands"', 372, 302, { s: 34 }).c('k').o(112, 262, 42, 1.4), live: (p, t) => p.c('o').wave(256, 256 + 100 * lim(.5 * t, .08, 1), 242, 14, 25, -4 * t, 1.2).c('k') },
    { say: 'We have no everyday word for such a thing. So we call it an electron.', at: [.45, .98], draw: p => p.t('?', 112, 262, { s: 60, a: 'center' }).c('b').t('"an electron"', 112, 332, { s: 34, a: 'center' }) }
  ];

  /* ---------- 3: the colors of hydrogen ---------- the levels 2 to 6, to scale: 85 for 1 eV. Each drop to level 2 gives one color */
  const Y = n => 306 - 85 * (3.4 - 13.6 / n / n), DROP = [[3, 'r', 656, 268], [4, '#00808f', 486, 222], [5, '#4338ca', 434, 176], [6, 'v', 410, 130]];
  const levels = (p, t) => { const k = Math.floor(t / 3.1) % 4, z = t % 3.1, [n, c, nm, y] = DROP[k], X = 84 + 32 * k, e = z < .7 ? Y(n) : Y(n) + (Y(2) - Y(n)) * soft((z - .7) / .5); p.charge(X, e - 12, 10, 0); if (z > 1.15) { const u = (z - 1.15) / 1.2, x0 = X + 40, y0 = (Y(n) + Y(2)) / 2; if (u < 1) photon(p, x0 + (372 - x0) * u, y0 + (y - y0) * u, Math.atan2(y - y0, 372 - x0), nm / 32, c); } };
  const ladder = [
    { say: 'In an atom, the electron cannot have just any energy. It can only be on certain levels.', at: [0, .95], draw: p => { [2, 3, 4, 5, 6].forEach(n => p.l(54, Y(n), 232, Y(n), 1.5)); p.t('2', 32, Y(2), { s: 32, a: 'center' }).t('3', 32, Y(3), { s: 32, a: 'center' }).t('4', 32, Y(4) + 4, { s: 28, a: 'center' }).t('5', 32, Y(5) + 3, { s: 28, a: 'center' }).t('6', 32, Y(6) - 10, { s: 28, a: 'center' }).t('"levels"', 146, 338, { s: 33, a: 'center' }); } },
    { say: 'When it drops to a lower level, a photon flies away. It gets exactly the difference in energy.', at: [.3, .9], first: 1, draw: p => p.c('k').t('"hydrogen"', 484, 34, { s: 40, a: 'center' }), live: (p, t) => levels(p, Math.max(0, t - .6)) },
    { say: 'There are only certain drops. So there are only certain energies, and only certain colors.', at: [.2, .95], draw: p => DROP.forEach(([n, c, nm, y]) => p.c(c).l(398, y, 462, y, 2.6).t(nm + ' nm', 482, y, { s: 33 })) },
    { say: 'In hydrogen, you can see four of them. They are like a fingerprint of this atom.', at: [.3, .95], draw: p => p.c('k').t('"its fingerprint"', 484, 84, { s: 34, a: 'center' }).r4(384, 106, 206, 186, 1.2) }
  ];
  /* a string that swings in n parts */
  const string = (p, y, n, t) => { const q = k => { const s = []; for (let i = 0; i <= 48; i++) s.push([36 + 220 * i / 48, y - 17 * k * Math.sin(n * PI * i / 48)]); return s; }; p.c('s').add(q(1), .5).add(q(-1), .5).c('o').add(q(Math.cos(2.1 * n * t)), 1.4).c('k'); };
  /* a wave around a nucleus. With a whole number of waves it closes, otherwise it does not meet itself */
  const ring = (p, x, y, r, n, t, c) => { p.c('r').dot(x, y, 5).c('s').o(x, y, r, .5).c(c); const q = [], e = n % 1 ? 1.14 : 1; for (let i = 0; i <= 110; i++) { const a = -PI / 2 + TAU * e * i / 110, k = r + 10 * Math.sin(n * (a + PI / 2) - 2.4 * t); q.push([x + k * Math.cos(a), y + k * Math.sin(a)]); } p.add(q, 1.4).c('k'); };
  const fits = [
    { say: 'Think of a guitar string. It is fixed at both ends. So only certain waves fit on it, and it has certain tones.', at: [0, .5], first: 1, draw: p => { [[34, 1], [88, 2], [142, 3]].forEach(([y]) => p.dot(36, y, 4).dot(256, y, 4)); p.c('o').t('"certain tones"', 146, 190, { s: 33, a: 'center' }); }, live: (p, t) => [[34, 1], [88, 2], [142, 3]].forEach(([y, n]) => string(p, y, n, t)) },
    { say: 'The electron acts like a wave, too, and it is locked in the atom. Only certain waves fit around the nucleus.', at: [.5, .95], first: 1, draw: p => p.c('g').t('"fits"', 378, 160, { s: 33, a: 'center' }).c('r').t('"does not fit"', 508, 160, { s: 33, a: 'center' }), live: (p, t) => { ring(p, 378, 76, 46, 4, t, 'g'); ring(p, 508, 76, 46, 4.5, t, 'r'); } },
    { say: 'Each wave that fits has its own energy. In between, there is nothing.', at: [0, .9], draw: p => { [0, 1, 2, 3].forEach(i => p.l(40, 336 - [0, 56, 76, 86][i], 150, 336 - [0, 56, 76, 86][i], 1.6)); p.t('"certain"', 170, 268, { s: 33 }).t('"energies"', 170, 308, { s: 33 }); } },
    { say: 'When the electron drops to a lower one, you get light. So there are only certain colors.', at: [.35, .98], draw: p => { p.c('k').a(304, 288, 346, 288, { h: 12 }).t('"certain colors"', 474, 224, { s: 33, a: 'center' }).r4(366, 250, 216, 84, 1.2); DROP.forEach(([, c, nm]) => p.c(c).l(384 + 178 * (nm - 410) / 246, 258, 384 + 178 * (nm - 410) / 246, 326, 2.6)); } }
  ];

  L.raises['unit-13'] = [
    { id: 'bright', q: 'Why does brighter light not make faster electrons?', ways: [light, game], check: { q: 'You want faster electrons from a metal. What do you do?', a: [['Take light with shorter waves', 'Exactly. Then every photon brings more energy.'], ['Take a brighter lamp', 'That gives you more electrons, but no faster ones.'], ['Wait longer', 'Then you get more electrons, one after the other. But none of them is faster.']] } },
    { id: 'wave', q: 'Is an electron a particle or a wave?', ways: [graphite, views], check: { q: 'You shoot only ten electrons through the graphite. What is on the screen then?', a: [['Ten small dots', 'Exactly. Each one lands at one place. For rings, you need thousands of them.'], ['Ten faint rings', 'One electron does not make a ring. It lands as one dot.'], ['Nothing at all', 'Each electron leaves one dot. So there are ten.']] } },
    { id: 'colors', q: 'Why does hydrogen glow only in certain colors?', ways: [ladder, fits], check: { q: 'An atom has only two energy levels. How many colors can its light have?', a: [['One', 'Exactly. There is only one drop, so there is only one color.'], ['Two', 'There are two levels, but only one drop between them. And each drop gives one color.'], ['All colors', 'The electron can only be on its levels. So it cannot make all colors.']] } }
  ];
})();
