/* Raise your hand, Chapter 26: Eyes, Microscopes and Telescopes. Three questions that students often have. Each one has two answers, so that the professor can explain it another way, and a small question at the end.
   { id, q: the question, ways: [[step, ...], [step, ...]], check: { q, note, a: [[answer, what the professor says], ...] } }, the first answer is right.
   A step: { say: the sentence, at: [from, to] the part of the sentence in which the drawing appears, draw: p => what is written on the board, live: (p, t) => what keeps moving from then on, first: 1 when it moves from the beginning }. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, PI = Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), soft = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }; L.raises = L.raises || {};

  /* an eye, cut open, that looks to the left: x, y = its middle, r = how big */
  const eye = (p, x, y, r) => p.c('k').arc(x, y, r, -2.6, 2.6, 1.2).arc(x - .433 * r, y, .65 * r, PI - .87, PI + .87).c('b').el(x - .642 * r, y, .125 * r, .383 * r).c('r').arc(x, y, r - 5, -.8, .8, 1.4).c('k');
  /* light in this eye: it comes in at the height h, meets at the distance m from the middle of the eye, and ends on the retina */
  const inside = (x, y, r, h, m) => { const a = .88 * h, l = -.642 * r, k = -a / (m - l); let e = r - 6; for (let i = 0; i < 5; i++) e = Math.sqrt((r - 6) ** 2 - (a + k * (e - l)) ** 2); return [[x - .433 * r - Math.sqrt((.65 * r) ** 2 - h * h), y + h], [x + l, y + a], [x + e, y + a + k * (e - l)]]; };
  const ray = (p, q) => p.c('o').pl(q, false, .8).c('k');
  /* light that runs along such a line */
  const run = (p, q, t, gap) => { const d = q.map((a, i) => i ? Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]) : 0), all = d.reduce((a, b) => a + b, 0); p.c('o'); for (let s = (t * 42) % gap; s < all; s += gap) { let k = s, i = 1; while (i < q.length - 1 && k > d[i]) k -= d[i++]; const u = k / d[i]; p.dot(q[i - 1][0] + (q[i][0] - q[i - 1][0]) * u, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * u, 3.3); } p.c('k'); };
  const minus = (p, x, y, h, w) => p.c('b').cv([[x - w, y - h / 2], [x - w * .3, y], [x - w, y + h / 2]]).cv([[x + w, y - h / 2], [x + w * .3, y], [x + w, y + h / 2]]).l(x - w, y - h / 2, x + w, y - h / 2).l(x - w, y + h / 2, x + w, y + h / 2).c('k');
  const star = (p, x, y, r, c) => p.c(c || 'o').pl([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [x + (i % 2 ? .42 : 1) * r * Math.sin(i * PI / 5), y - (i % 2 ? .42 : 1) * r * Math.cos(i * PI / 5)]), true).c('k');
  const moon = (p, x, y, r) => { p.c('o').o(x, y, r, 1.1); if (r > 15) [[-.35, -.3, .2], [.34, .05, .25], [-.2, .42, .16], [.15, -.58, .12]].forEach(q => p.o(x + q[0] * r, y + q[1] * r, q[2] * r, .7)); p.c('k'); };

  /* ---------- 1: minus 2 on my glasses ---------- */
  const E1 = [196, 234, 64], E2 = [512, 234, 64], H = [-23, 0, 23], A1 = H.map(h => [[14, E1[1] + h], ...inside(...E1, h, 26)]), A2 = H.map(h => [[308, E2[1] + h * .86], [392, E2[1] + h * .86], ...inside(...E2, h, 57)]);
  const strong = [
    { say: 'The 2 tells you how strong the lens is, in diopters. The minus tells you that it spreads the light.', at: [0, .95], draw: p => { p.t('{r:-}2.00 D', 100, 62, { s: 52, a: 'center' }); minus(p, 258, 62, 92, 13); [-1, 0, 1].forEach(s => ray(p, [[206, 62 + 24 * s], [258, 62 + 24 * s], [326, 62 + 45 * s]])); } },
    { say: 'Your eye is a little too strong. So light from a star meets too early, in front of the retina.', at: [.1, .95], draw: p => { eye(p, ...E1); A1.forEach(q => ray(p, q)); p.c('r').dot(E1[0] + 26, E1[1], 5).t('"too early"', 196, 332, { s: 35, a: 'center' }); }, live: (p, t) => A1.forEach(q => run(p, q, t, 60)) },
    { say: 'The minus lens takes 2 diopters away. Now the light meets right on the retina.', at: [.05, .95], draw: p => { eye(p, ...E2); minus(p, 392, E2[1], 92, 11); A2.forEach(q => ray(p, q)); p.c('g').dot(E2[0] + 56, E2[1], 5).t('"on the retina"', 484, 332, { s: 35, a: 'center' }); }, live: (p, t) => A2.forEach(q => run(p, q, t, 60)) },
    { say: 'And 1 divided by 2 is 0.5. So without glasses, you see clearly up to half a meter.', at: [0, .9], draw: p => p.c('b').t('"clear up to"', 470, 26, { s: 33, a: 'center' }).t('[1 | 2.00 D] = 0.500 m', 470, 84, { s: 35, a: 'center' }) }
  ];
  /* the hand: near for 5 s, then away from the eye and back again. d: its distance in meters. k: how far its image is smeared, it grows with the diopters that are too much */
  const M = d => 72 + 410 * d, FAR = M(.5), hand = (p, t) => { const z = t < 5 ? 7 : (t - 5) % 8.7, d = .2 + .62 * (z < 3 ? soft(z / 2.4) : soft((6.4 - z) / 1.6)), x = M(d), k = Math.max(0, 2 - 1 / d) * 7; if (k < .3) p.palm(x, 152, 1.45); else { p.c('rgba(35,39,51,.2)'); for (let i = 0; i < 9; i++) p.palm(x + k * Math.sqrt(i / 9) * Math.cos(i * 2.4), 152 + k * Math.sqrt(i / 9) * Math.sin(i * 2.4), 1.45); p.c('k'); } };
  const palm = [
    { say: 'Take off your glasses and look at your open hand. Up close, it is clear.', at: [.1, .9], first: 1, draw: p => p.eye(46, 112, 36).c('g').t('"clear"', 148, 36, { s: 36, a: 'center' }), live: hand },
    { say: 'Now move it away. After about half a meter, it gets blurry. That is your far point.', at: [.2, .95], draw: p => p.c('b').dash(FAR, 60, FAR, 272, 12).t('0.500 m', FAR, 36, { s: 34, a: 'center' }).c('r').t('"blurry"', 424, 36, { s: 36, a: 'center' }) },
    { say: 'A star is much farther away. But your lens makes it look only half a meter away.', at: [0, .95], draw: p => { const y = 226; p.eye(46, y + 4, 36); star(p, 566, y, 17); minus(p, 92, y, 62, 7); [-1, 1].forEach(s => ray(p, [[540, y + 20 * s], [92, y + 20 * s], [66, y + 22.6 * s]])); [-1, 1].forEach(s => p.c('s').dash(98, y + 19.4 * s, FAR - 14, y + 1.4 * s, 10)); star(p, FAR, y, 12, 's'); } },
    { say: 'And 1 divided by 0.5 is 2. That is the 2 on your glasses.', at: [0, .9], draw: p => p.c('b').t('[1 | 0.500 m] = 2.00 D', 300, 314, { s: 38, a: 'center' }) }
  ];

  /* ---------- 2: two lenses in a telescope ---------- the horns of the oryx send parallel light to the first lens. Worked out for thin lenses with the focal lengths 202 and 48 */
  const Y = 98, X1 = 190, X2 = 392, X3 = 440, TIP = 20, B = [-46, 0, 46].map(a => [[92, Y + a - 98 * TIP / 202], [X1, Y + a], [X2, Y + TIP]]), C = [-46, 0, 46].map(a => { const y = Y + TIP + (TIP - a) * 48 / 202; return [[X2, Y + TIP], [X3, y], [524, y - 84 * TIP / 48]]; });
  const tube = [
    { say: 'You look at an oryx far away. The big lens in front makes an image of it, inside the telescope and upside down.', at: [0, .98], draw: p => { p.oryx(48, 142, .6).l(8, 143, 98, 143); p.c('b').lens(X1, Y, 136, 13); B.forEach(q => ray(p, q)); p.w(.62).at(X2, Y, z => z.oryx(-3, 20, .36), 0, 1, -1).w(1).c('b').t('1. "makes an image"', 24, 250, { s: 34 }); }, live: (p, t) => B.forEach(q => run(p, q, t, 64)) },
    { say: 'But this image is tiny. With a focal length of 1 meter, an oryx 500 meters away is only 2 millimeters tall in it.', at: [0, .96], draw: p => p.c('b').dim(X1, 176, X2 - 2, 176, '', {}).t('1.00 m', 291, 196, { s: 31, a: 'center' }).c('s').t('500 m', 52, 172, { s: 31, a: 'center' }).c('r').t('2.00 mm', 470, 176, { s: 31, a: 'center' }).cv([[412, 172], [402, 160], [398, 134]]).pl([[391, 143], [398, 133], [406, 142]]) },
    { say: 'So you need a second lens. It is a magnifying glass for the tiny image.', at: [.1, .95], draw: p => { p.c('g').lens(X3, Y, 88, 9); C.forEach(q => ray(p, q)); p.eye(556, 84, -30).c('g').t('2. "enlarges it"', 24, 306, { s: 34 }); }, live: (p, t) => C.forEach(q => run(p, q, t, 64)) },
    { say: 'Now you see the oryx big. One lens makes the image, and the other one enlarges it.', at: [0, .4], draw: p => { p.c('s').o(488, 276, 75, 1.4).c('k').at(488, 276, z => z.oryx(-4, 50, .93), PI); } }
  ];
  /* a photo of the Moon on a phone, and how you zoom in */
  const SKY = [[-44, -88], [38, -104], [-30, 62], [46, 48], [-52, -12], [20, 96], [56, -34], [-14, -50], [-50, 112], [14, -118]], zoom = (p, t) => { const z = (t + .8) % 7.6, k = 1 + 5.6 * soft((z - 1.3) / 2.2) * soft((7.6 - z) / 1.2); moon(p, 112, 176, 8.6 * k); p.c('s'); SKY.forEach(([x, y]) => { const X = x * k, Z = y * k; if (Math.abs(X) < 64 && Math.abs(Z) < 124) p.l(108 + X, 176 + Z, 116 + X, 176 + Z, .8).l(112 + X, 172 + Z, 112 + X, 180 + Z, .8); }); p.c('k'); };
  const phone = [
    { say: 'Think of your phone. You take a photo of the Moon, and then you zoom in. A telescope does the same.', at: [0, .5], draw: p => { const q = []; [[170, 38, -PI / 2], [170, 322, 0], [54, 322, PI / 2], [54, 38, PI]].forEach(([x, y, a]) => { for (let i = 0; i <= 5; i++) q.push([x + 18 * Math.cos(a + i * PI / 10), y + 18 * Math.sin(a + i * PI / 10)]); }); p.add(q.concat([q[0]]), 1.5).l(96, 329, 128, 329, 1.3); }, live: zoom },
    { say: 'The first lens takes the picture. Without it, you have nothing to zoom into.', at: [0, .6], draw: p => p.c('b').lens(252, 82, 124, 12).t('1. "takes the"', 292, 62, { s: 38 }).t('"picture"', 327, 106, { s: 38 }) },
    { say: 'The second lens zooms in. Without it, the Moon is only as big as a pea.', at: [0, .6], draw: p => p.c('g').lens(252, 198, 70, 8).t('2. "zooms in"', 292, 198, { s: 38 }) },
    { say: 'And a magnifying glass alone? It needs things right in front of it. The Moon does not come that close.', at: [0, .9], draw: p => { p.c('k').o(256, 296, 27, 1.4).l(238, 316, 218, 340, 2); moon(p, 560, 296, 24); p.c('r').a(302, 296, 524, 296, { both: 1, h: 13 }).t('"too far away"', 414, 326, { s: 34, a: 'center' }); } }
  ];

  /* ---------- 3: the magnifying glass ---------- seen from the side: the eye looks down at an ant */
  const ant = (p, x, y, s) => p.at(x, y, z => { z.c('k'); [[-15, 9.5, 7], [0, 6, 4.6], [12, 6.5, 5.4]].forEach(([X, a, b]) => z.el(X, -11, a * .9, b, 1).el(X, -11, a * .45, b * .45, 1.2)); [[-4, -12], [0, 0], [4, 11]].forEach(([a, b]) => z.pl([[a, -9], [a + b * .5, -5], [a + b, 0]], false, .8)); z.cv([[15, -15], [20, -21], [25, -20]], false, .8); }, 0, s, s);
  const down = (p, x, y, f) => p.at(x, y, f, -PI / 2), G = 296, R = 46; /* f: drawn as if the eye looked to the left; its middle is at 0, 0. The ground is at G */
  const eye2 = (p, x, y) => down(p, x, y, z => eye(z, 0, 0, R)), near = [-19, 19].map(h => [[134 + 22 - G, 0], ...inside(0, 0, R, h, 66)]), help = [-19, 19].map(h => [[134 + 22 - G, 0], [-90, h], ...inside(0, 0, R, h, 41)]); /* light from the ant, without the glass and with it */
  const close = [
    { say: 'The closer an ant is, the bigger its image on your retina. So go closer, and you see it bigger.', at: [0, .55], first: 1, draw: p => { ant(p, 101, G, 1.15); p.ground(16, 186, G); p.c('b').t('"closer: bigger"', 102, 336, { s: 30, a: 'center' }); }, live: (p, t) => { const y = 66 + 88 * (.5 - .5 * Math.cos(t * .52)), l = y + .642 * R, k = (l - y + R - 6) / (G - 12 - l); eye2(p, 101, y); [-1, 1].forEach(s => p.c('o').l(101 + 26 * s, G - 12, 101 - 26 * s * k, y - R + 8, .8)); p.c('o').arc(101, y, R - 5, -PI / 2 - 26 * k / R, -PI / 2 + 26 * k / R, 2.6).c('k'); } },
    { say: 'But very close, it gets blurry. Your eye is too weak to bring this light together on the retina.', at: [0, .8], draw: p => { ant(p, 304, G, 1.15); p.ground(222, 386, G); down(p, 304, 134, z => { eye(z, 0, 0, R); near.forEach(q => { ray(z, q); z.c('o').dash(q[3][0] + 4, q[3][1] * .8, 66, 0, 7); }); z.c('r').dot(68, 0, 5); }); p.c('r').t('"blurry"', 304, 336, { s: 32, a: 'center' }); }, live: (p, t) => down(p, 304, 134, z => near.forEach(q => run(z, q, t, 52))) },
    { say: 'The magnifying glass does a part of the bending for your eye. Now the ant is clear.', at: [0, .85], draw: p => { ant(p, 504, G, 1.15); p.ground(422, 586, G); down(p, 504, 134, z => { eye(z, 0, 0, R); z.c('g').lens(-90, 0, 86, 8); help.forEach(q => ray(z, q)); z.c('g').dot(41, 0, 5); }); p.c('g').t('"clear"', 504, 336, { s: 32, a: 'center' }); }, live: (p, t) => down(p, 504, 134, z => help.forEach(q => run(z, q, t, 52))) },
    { say: 'So the glass does not make the ant bigger. It lets you get closer.', at: [.45, .98], draw: p => p.c('b').t('"It lets you get closer."', 404, 30, { s: 34, a: 'center' }).cv([[250, 52], [404, 48], [558, 53]]) }
  ];
  /* a ladybug from above, r = how big */
  const bug = (p, x, y, r) => { p.c('k'); if (r > 16) [-1, 1].forEach(s => [-.5, .05, .6].forEach(d => p.l(x + s * r * .8, y + d * r, x + s * r * 1.22, y + d * r * 1.2, .8))); p.arc(x, y - r * .78, r * .48, PI * .98, PI * 2.02, 1.1).c('r').o(x, y, r, r > 16 ? 1.3 : 1.1); if (r > 16) { p.l(x, y - r * .95, x, y + r).c('k'); [[-.45, -.3], [.45, -.3], [-.4, .38], [.4, .38]].forEach(q => p.dot(x + q[0] * r, y + q[1] * r, r * .13)); } else p.dot(x, y, r * .5); p.c('k'); };
  /* it stays 25 cm away until the professor talks about the glass, then it comes as close as 5 cm, again and again. In the round view it is as big as you see it */
  const S = c => 66 + 11 * c, visit = (p, t) => { const z = t < 7.4 ? 0 : (t - 7.4) % 13, c = 25 - 20 * soft((z - .6) / 2) * soft((11.7 - z) / 1.3); bug(p, S(c), 262, 9); bug(p, 498, 276, 10 * 25 / c); };
  const house = [
    { say: 'Hold your open hand in front of your face. It hides a whole house. Your hand is not bigger, it is just closer.', at: [0, .8], first: 1, draw: p => { p.eye(40, 104, 30); p.house(494, 150, 82, 96).l(440, 150, 592, 150); p.c('o').dash(62, 102, 586, 14, 14).dash(62, 106, 586, 190, 14).c('k'); }, live: (p, t) => p.palm(210, 134 + 76 * (1 - soft((t - .8) / 1.6)), 1.18) },
    { say: 'You can do the same with a ladybug. But closer than about 25 centimeters, it gets blurry for many eyes.', at: [0, .9], first: 1, draw: p => { p.eye(40, 258, 30).o(498, 272, 74, 1.4).c('s').l(66, 306, 372, 306); [5, 25].forEach(c => p.l(S(c), 299, S(c), 313)); p.c('b').t('25.0 cm', S(25), 334, { s: 31, a: 'center' }); }, live: visit },
    { say: 'With this magnifying glass, you can go down to 5 centimeters. That is a fifth of the distance, so it looks 5 times as big.', at: [0, .45], draw: p => p.c('b').lens(92, 258, 66, 7).t('5.00 cm', S(5) + 8, 334, { s: 31, a: 'center' }) },
    { say: 'So that is what 5 times on a magnifying glass means.', at: [.25, .8], draw: p => p.c('g').t('5\u00d7', 392, 226, { s: 44, a: 'center' }) }
  ];

  L.raises['chapter-26'] = [
    { id: 'minus', q: 'What does minus 2 on my glasses mean?', ways: [strong, palm], check: { q: 'Your friend\u2019s glasses say \u22124.00 D. Up to where does your friend see clearly without them?', a: [['0.250 m', 'Exactly. 1 divided by 4 is a quarter of a meter.'], ['1.00 m', 'It goes the other way. The bigger the number, the shorter the distance.'], ['4.00 m', 'That is the number on the glasses. Divide 1 by it, and you get meters.']] } },
    { id: 'telescope', q: 'Why does a telescope need two lenses?', ways: [tube, phone], check: { q: 'A telescope points at the Moon. You take out the lens at your eye and hold paper where the light meets. What is on it?', a: [['A tiny Moon', 'Exactly. The first lens makes this image alone. The second one only enlarges it.'], ['A big Moon', 'For a big one, you need the second lens. Without it, the image stays tiny.'], ['Nothing at all', 'The first lens still does its job. So there is an image, only a tiny one.']] } },
    { id: 'magnifier', q: 'How does a magnifying glass make things big?', ways: [close, house], check: { q: 'With glass A you can go down to 10.0 cm, with glass B down to 5.00 cm. Which one shows an ant bigger?', a: [['Glass B', 'Exactly. Half the distance, so the ant looks twice as big.'], ['Glass A', 'Farther away means smaller. With glass B, you get closer.'], ['Both the same', 'The real ant is the same. But from 5 centimeters, it looks bigger.']] } }
  ];
})();
