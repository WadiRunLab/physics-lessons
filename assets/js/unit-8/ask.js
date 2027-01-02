/* Raise your hand, Unit 8: Waves and Sound. Three questions that students often have, each with two answers and a small question at the end. The form is explained in assets/js/unit-2/ask.js. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, { PI } = Math, TAU = 2 * PI, part = x => x - Math.floor(x), range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); L.raises = L.raises || {};

  /* ---------- 1: does the water travel along ---------- */
  /* a wave of the height A and the length l that runs to the right, one length in T seconds. A bit of water at x goes around in a circle: [how far right, how far up] */
  const turn = (w, x, t) => { const q = TAU * (x / w.l - t / w.T); return [-w.A * Math.sin(q), w.A * Math.cos(q)]; }, up = (w, x, t) => w.A * Math.cos(TAU * (x / w.l - t / w.T));
  const duckling = (p, x, y, a) => p.at(x, y, z => z.c('o').w(1.2).cv([[-27, -9], [-24, 5], [-4, 11], [18, 8], [29, -12], [14, -9], [0, -14]]).o(-15, -24, 11).w(1).cv([[-2, -6], [8, -2], [16, -7]], false, .8).c('r').pl([[-25, -27], [-37, -22], [-25, -19]], false, 1.2).c('k').dot(-18, -27, 1.5), a);
  const SEA = { A: 22, l: 196, T: 3.4 }, shore = x => 262 - .8 * (x - 440);
  const duck = [
    { say: 'No. Look at a duck on the water. It goes up and down, and a little back and forth. But it stays there.', at: [.1, .6], first: 1, draw: p => p.c('o').l(12, 270, 430, 270).l(430, 270, 592, 141).l(548, 176, 556, 110, 1.2).arc(556, 112, 30, -PI - .1, .1, 1.2).l(526, 109, 586, 115).c('s').dash(250, 100, 250, 262, 12), live: (p, t) => { const s = []; for (let x = 12; x < 590; x += 5) { const y = 200 - up(SEA, x, t); if (y > shore(x) - 2) break; s.push([x, y]); } p.c('b').add(s, 1.5); const q = turn(SEA, 250, t), x = 250 + q[0]; duckling(p, x, 197 - up(SEA, x, t), Math.atan(SEA.A * TAU / SEA.l * Math.sin(TAU * (x / SEA.l - t / SEA.T)) * .8)); } },
    { say: 'If the water traveled along, every wave would bring the duck closer to the beach.', at: [.1, .95], draw: p => p.c('r').dash(326, 130, 440, 130, 16).pl([[428, 118], [442, 130], [428, 142]], false, 1.2).l(362, 108, 404, 152, 1.9).l(404, 108, 362, 152, 1.9) },
    { say: 'What travels is the motion. Each bit of water passes it on to the next one.', at: [0, .4], draw: p => p.t('"motion"', 28, 42, { s: 42 }).a(352, 45, 566, 45, { h: 17, w: 1.6 }) },
    { say: 'And with the motion goes the energy. The sea sends energy to the beach, not water.', at: [0, .97], draw: p => p.c('r').t('"+ energy"', 174, 42, { s: 42 }).t('"Energy"', 62, 320, { s: 42 }).c('k').t('"arrives."', 192, 320, { s: 42 }).c('b').t('"Water"', 354, 320, { s: 42 }).c('k').t('"stays."', 468, 320, { s: 42 }) }
  ];
  /* people behind a railing. The wave runs to the right: who it reaches gets up and puts the arms up */
  const fans = (p, t) => { const c = -90 + 132 * (t % 5.9); for (let i = 0; i < 9; i++) { const x = 44 + 64 * i, r = Math.exp(-Math.pow((x - c) / 60, 2)), y = 146 - 33 * r, a = .6 + 1.95 * r; p.c(i === 4 ? 'r' : 'k').o(x, y - 50, 12).dot(x - 4, y - 52, 1).dot(x + 4, y - 52, 1).arc(x, y - 49, 5, .4, PI - .4, .7).l(x, y - 38, x, 145).l(x, y - 29, x - 30 * Math.sin(a), y - 29 + 30 * Math.cos(a)).l(x, y - 29, x + 30 * Math.sin(a), y - 29 + 30 * Math.cos(a)); } };
  const POND = { A: 15, l: 192, T: 3.4 };
  const stadium = [
    { say: 'Think of the wave in a stadium. You stand up, you sit down, and a moment later your neighbor does the same.', at: [0, .3], first: 1, draw: p => p.l(14, 147, 586, 147, 1.9).l(14, 158, 586, 158), live: fans },
    { say: 'The wave runs all the way around the stadium. But you never left your place.', at: [0, .9], draw: p => p.t('"wave"', 26, 26, { s: 40 }).a(128, 29, 566, 29, { h: 16, w: 1.5 }).c('r').t('"you"', 300, 186, { s: 40, a: 'center' }) },
    { say: 'Every bit of water is like one of these people. It moves for a moment, and it comes back to its place.', at: [.1, .97], first: 1, draw: p => p.c('b').t('"Every bit of water comes back."', 300, 326, { s: 40, a: 'center' }), live: (p, t) => { p.c('b').add(range(126, u => { const x = -15 + 630 * u, q = turn(POND, x, t); return [x + q[0], 258 - q[1]]; }).filter(q => q[0] > 8 && q[0] < 592), 1.3); for (let i = 0; i < 9; i++) { const x = 44 + 64 * i, q = turn(POND, x, t); p.c('s').o(x, 258, POND.A, .5).c(i === 4 ? 'r' : 'b').dot(x + q[0], 258 - q[1], 4.6); } } }
  ];

  /* ---------- 2: frequency and wavelength ---------- */
  /* a rope of 4 m, 100 units for each meter, its hand on the left. l: length of one wave. Both run equally fast, 8 times slower than in real life */
  const rope = (p, y, l, t) => { const f = x => y - 17 * Math.sin(TAU * (t * 50 - (x - 150)) / l); p.c('r').add(range(96, u => [150 + 426 * u, f(150 + 426 * u)]), 1.4).c('k').palm(108, f(150) + 2, .8, PI / 2); };
  const ropes = [
    { say: 'It gets shorter. The rope sets the speed of the waves, and this speed stays the same.', at: [.2, .7], draw: p => p.t('v = f#l', 300, 30, { s: 50, a: 'center' }) },
    { say: 'Here I shake the rope twice in one second. In this time, the first wave runs 4 meters. So each wave is 2 meters long.', at: [0, .95], first: 1, draw: p => p.t('2.00 Hz', 16, 142, { s: 36 }).c('b').l(150, 130, 150, 154).l(350, 130, 350, 154).a(152, 142, 348, 142, { both: 1, h: 12, w: 1.2 }).t('2.00 m', 366, 142, { s: 36 }), live: (p, t) => rope(p, 90, 200, t) },
    { say: 'Now I shake it 4 times in one second. The first wave is not faster. So 4 waves share the 4 meters.', at: [0, .97], first: 1, draw: p => p.t('4.00 Hz', 16, 244, { s: 36 }).c('b').l(150, 232, 150, 256).l(250, 232, 250, 256).a(152, 244, 248, 244, { both: 1, h: 12, w: 1.2 }).t('1.00 m', 266, 244, { s: 36 }), live: (p, t) => rope(p, 192, 100, t) },
    { say: 'Twice the frequency, half the wavelength. Their product is always the speed.', at: [0, .97], draw: p => p.t('2.00 Hz * {b:2.00 m} = {g:4.00 m/s}', 300, 290, { s: 38, a: 'center' }).t('4.00 Hz * {b:1.00 m} = {g:4.00 m/s}', 300, 334, { s: 38, a: 'center' }) }
  ];
  /* a grown-up and a child go for a walk hand in hand. One step of the grown-up is 45 long, one of the child 22.5 */
  const walk = [
    { say: 'Go for a walk with a small child. You both walk equally fast.', at: [0, .5], first: 1, draw: p => p.l(14, 170, 586, 170, 1.4).sun(66, 31, 14).cloud(470, 39, 96), live: (p, t) => { const x = 50 + 42 * Math.min(11.4, t % 12.4); p.c('k').man(x, 169, 112.5, { arms: [-22, 35], step: PI * x / 45 }).c('o').man(x + 32, 169, 56.3, { arms: [-126, 24], step: PI * x / 22.5 }).dot(x + 29.4, 118.6, 1).dot(x + 34.6, 118.6, 1).arc(x + 32, 120.4, 3.2, .5, PI - .5, .6).c('k'); } },
    { say: 'But the child takes twice as many steps in every second. So each step is only half as long.', at: [.02, .95], draw: p => { for (let x = 30; x < 580; x += 45) p.el(x, 192, 9, 4, 1.2); p.c('o'); for (let x = 30; x < 580; x += 22.5) p.el(x, 214, 5, 2.6, 1.2); p.c('k'); } },
    { say: 'Waves do the same. All sounds run equally fast through the air, so more waves per second means shorter waves.', at: [0, .97], draw: p => p.t('"low note"', 20, 266, { s: 36 }).c('b').wave(176, 580, 266, 15, 104, 0, 1.3).c('k').t('"high note"', 20, 322, { s: 36 }).c('b').wave(176, 580, 322, 15, 52, 0, 1.3) }
  ];

  /* ---------- 3: the siren that drives past ---------- */
  /* the part of a circle that lies on the board */
  const ring = (p, x, y, r) => { const n = Math.ceil(24 + r / 3); let s = []; const end = () => { if (s.length > 1) p.add(s, .9); s = []; }; for (let i = 0; i <= n; i++) { const a = PI + TAU * i / n, X = x + r * Math.cos(a), Y = y + r * Math.sin(a); if (X > 8 && X < 592 && Y > 8 && Y < 256) s.push([X, Y]); else end(); } end(); };
  /* we drive along beside the car, so it stays in the middle and the road runs to the left. Sound: 66 in one second, the car 24, a new wave every 0.55 s */
  const rings = [
    { say: 'The siren sends out one wave after the other. And the car drives after them.', at: [0, .6], first: 1, draw: p => p.l(8, 158, 592, 158, 1.5).car(300, 158, 104, { c: 'o' }).c('r').r4(290, 104, 16, 11, 1.2).c('k'), live: (p, t) => { p.c('k'); for (let i = 0; i < 15; i++) { const x = 590 - part(i / 15 + t * 24 / 570) * 570; p.l(x, 163, x - 8, 172, .6); } p.c('b'); for (let i = 0; i < 13; i++) { const q = (part(t / .55) + i) * .55; ring(p, 300 - 24 * q, 132, 66 * q); } } },
    { say: 'So in front of the car, the waves are squeezed. More of them reach you in every second, and the note is high.', at: [.06, .97], draw: p => p.c('r').t('"short waves"', 474, 288, { s: 40, a: 'center' }).t('"high note"', 474, 334, { s: 40, a: 'center' }) },
    { say: 'Behind the car, the waves are stretched. Fewer of them reach you, and the note is low.', at: [.06, .97], draw: p => p.c('b').t('"long waves"', 126, 288, { s: 40, a: 'center' }).t('"low note"', 126, 334, { s: 40, a: 'center' }) },
    { say: 'When the car passes you, you change from the front to the back. That is when the note drops.', at: [.3, .97], draw: p => p.a(374, 336, 220, 336, { h: 16, w: 1.6 }).t('"drops"', 298, 306, { s: 36, a: 'center' }) }
  ];
  /* a friend drives past your house, 48 in one second, and sends a card every 0.8 s. The cards run at 125. Below: when they arrive. It runs slowly, so that the car passes the house when that is said */
  const env = (p, x, y, w) => { const h = w * .66; p.add([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2]]).add([[x - w / 2, y - h / 2], [x, y + h * .12], [x + w / 2, y - h / 2]], .8); };
  const cards = [
    { say: 'A friend drives toward your town and sends you a card every day.', at: [0, .9], first: 1, draw: p => p.l(14, 196, 586, 196, 1.5).house(274, 122, 52, 56).t('"you"', 338, 96, { s: 36 }).a(44, 294, 578, 294, { h: 13 }).t('"time"', 576, 322, { s: 34, a: 'right' }), live: (p, t) => { const s = t * .433 % 14.5; p.car(50 + 48 * Math.min(10.4, s), 196, 84, { c: 'o' }).c('v'); for (let n = 0; n * .8 <= s && n < 14; n++) { const q = n * .8, x = 50 + 48 * q, d = 300 - x, at = q + Math.abs(d) / 125; if (s < at) env(p, x + Math.sign(d) * 125 * (s - q), 141, 24); else env(p, 44 + 42 * at, 278, 18); } } },
    { say: 'Each card starts a little closer to you than the last one. So they arrive more often than once a day.', at: [.5, .97], draw: p => p.c('r').t('"more often"', 190, 240, { s: 36, a: 'center' }) },
    { say: 'Then your friend drives on. Now each card starts farther away, and they arrive less often.', at: [.6, .97], draw: p => p.c('b').t('"less often"', 428, 240, { s: 36, a: 'center' }) },
    { say: 'Your friend writes once a day the whole time. A siren does the same with its waves.', at: [.5, .98], draw: p => p.t('"car = siren,  cards = waves"', 300, 30, { s: 40, a: 'center' }) }
  ];

  L.raises['unit-8'] = [
    { id: 'travel', q: 'Does the water travel along with the wave?', ways: [duck, stadium], check: { q: 'You shake a long blanket, and a hump runs to the other end. What arrives there?', a: [['Only motion and energy', 'Exactly. Every bit of the cloth moves and comes back to its place.'], ['The cloth from your hand', 'The cloth in your hand stays in your hand. Only its motion is passed on.'], ['Nothing at all', 'Something does arrive. Whoever holds the other end can feel it.']] } },
    { id: 'shorter', q: 'If the frequency goes up, what happens to the wavelength?', ways: [ropes, walk], check: { q: 'You whistle a note, and then a higher one. What happens to the waves in the air?', a: [['They get shorter', 'Exactly. More waves per second, and the same speed. So each one is shorter.'], ['They get longer', 'It is the other way around. More waves have to share the same distance.'], ['They get faster', 'High and low notes are equally fast. The air sets the speed.']] } },
    { id: 'siren', q: 'Why does a siren sound lower after it has passed me?', ways: [rings, cards], check: { q: 'A bee flies past your ear. After that, its hum sounds a little lower. Why?', a: [['It came closer, now it leaves', 'Exactly. The bee itself hums the same note the whole time.'], ['Its wings beat more slowly', 'The bee does not change anything. It only flies past you.'], ['It is farther away now', 'The distance makes it softer, not lower. What counts is whether it comes or goes.']] } }
  ];
})();
