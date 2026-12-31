/* Unit 9, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const TAU = Math.PI * 2, { sin, cos, tan, PI } = Math, RAD = PI / 180;

  /* light on its way: n dots from a to b, all equally far apart, moving on with t */
  const dots = (p, a, b, n, t, r) => { for (let i = 0; i < n; i++) { const u = (t + i / n) % 1; p.dot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r || 2.6); } };
  /* light goes straight, so its lines do not shake */
  const ray = (p, x1, y1, x2, y2, w) => p.add([[x1, y1], [(x1 + x2) / 2, (y1 + y2) / 2], [x2, y2]], w);
  /* a gummy bear that stands at 0,0, 46 high */
  const bear = p => { p.o(0, -33, 10.4, 1.3).o(-8.4, -42.4, 3.8, 1.1).o(8.4, -42.4, 3.8, 1.1).cv([[-8, -26], [-12.5, -16], [-11, -5], [0, -2], [11, -5], [12.5, -16], [8, -26]], false, 1.3).el(-14, -18, 3.4, 5.4, 1.1).el(14, -18, 3.4, 5.4, 1.1).el(-7.4, -3.4, 5.4, 3.6, 1.1).el(7.4, -3.4, 5.4, 3.6, 1.1).el(0, -13, 5.6, 6.6, .7).c('k').dot(-3.8, -35, 1.5).dot(3.8, -35, 1.5).dot(0, -31.4, 1.4).cv([[-3.4, -29], [0, -27.2], [3.4, -29]], false, .8); };
  /* a bee, its middle at 0,0. t: its wings */
  const bee = (p, t) => { const w = .5 * sin(t * 34); p.at(-1, -7, z => z.c('b').el(-5, -8, 5, 9, .8).el(4, -8, 4.4, 8, .8), w); p.c('o').el(0, 0, 14, 8.6, 1.3).c('k').cv([[-5, -7.6], [-7, 0], [-5, 7.6]], false, 1.6).cv([[1, -8.2], [-1, 0], [1, 8.2]], false, 1.6).l(-14, 0, -18, 0, 1).o(15, -1, 6.4, 1.2).dot(16.6, -2.4, 1.3).arc(16, -1, 3.6, .3, 1.5, .8).cv([[15, -7], [17, -12], [21, -14]], false, .8).cv([[18, -6], [21, -10], [25, -10]], false, .8); };
  /* a mermaid under water. The hand with the flashlight is at 153, 189. f: how far her fin has turned */
  const mermaid = (p, f) => {
    p.c('g').cv([[112, 170], [113, 185], [101, 201], [74, 208], [50, 199]], false, 1.3).cv([[91, 170], [89, 182], [78, 190], [62, 190], [50, 195]], false, 1.3); [[96, 180], [104, 180], [92, 189], [101, 190], [82, 196], [92, 198], [71, 198]].forEach(([x, y]) => p.arc(x, y, 4, .2, PI - .2, .7));
    p.at(50, 197, z => z.cv([[0, -1], [-10, -13], [-22, -17], [-25, -11], [-15, -1], [-24, 8], [-20, 14], [-8, 9], [0, 1]], false, 1.3).l(-3, -2, -17, -11, .7).l(-3, 1, -16, 8, .7), f);
    p.c('k').cv([[92, 143], [90, 157], [91, 170]], false, 1.1).cv([[110, 143], [109, 157], [112, 170]], false, 1.1).l(92, 143, 110, 143, 1.1).l(101, 143, 101, 137, 1.4).cv([[91, 170], [101, 174], [112, 170]], false, 1.1).c('v').cv([[91.5, 148], [101, 151], [109.6, 148]], false, 1.2).cv([[90.6, 157], [101, 160], [109.4, 157]], false, 1.2).c('k').cv([[110, 145], [130, 170], [153, 189]], false, 1.2).cv([[92, 145], [77, 157], [66, 145]], false, 1.2);
    p.o(101, 124, 13, 1.2).dot(100, 121, 1.6).dot(108, 119.5, 1.6).arc(103.5, 125, 5.4, .1, 2.2, .8).c('o').cv([[108, 111], [98, 107], [87, 113], [83, 126], [86, 140], [79, 152], [84, 163]], false, 1.4).cv([[104, 111], [94, 113], [90, 124], [92, 138], [87, 150]], false, 1).cv([[108, 111], [115, 116], [117, 126], [115, 138], [120, 147]], false, 1.4).c('k');
  };
  const star = (p, x, y, r) => { for (let i = 0; i < 3; i++) { const a = i * PI / 3 + .3; p.l(x - r * cos(a), y - r * sin(a), x + r * cos(a), y + r * sin(a), .6); } };
  const gull = (p, b) => { p.c('k').cv([[-17, -14], [-10, -8], [4, -7], [12, -12], [13, -20], [18, -24], [23, -21], [22, -15], [17, -8], [8, -1], [-6, -1], [-17, -14]], false, 1.2).cv([[-8, -8], [-2, -4], [8, -6]], false, .8).l(-1, -1, -2, 6, 1).l(5, -1, 5, 6, 1).c('o').pl([[23, -20], [30, -17.5], [23, -16]], false, 1.2).c('k'); if (b) p.l(17, -20, 20, -20, 1); else p.dot(18.6, -20, 1.4); };

  L.catches['unit-9'] = [
    { id: 'maze', level: 1, title: 'The maze of light',
      ask: 'In a game, you walk through a maze of light and must not touch any of the beams. One beam hits a flat mirror on the floor and goes up again on the other side. The angle between the beam and the mirror is 30.0\u00b0. You want to walk under this beam at a distance of 2.00 m, measured along the floor from the point where it hits the mirror. How high above the floor is the beam there?',
      sketch: { w: 400, h: 226, still: 1.4,
        hall: p => { p.l(8, 190, 392, 190, 1.4).c('b').l(64, 187, 178, 187, 2.8).c('s'); for (let x = 70; x < 180; x += 11) p.l(x, 192, x - 6, 200, .7); p.c('k').at(17, 128.5, z => z.r4(-10, -7, 20, 14, 1.2), 30 * RAD).l(13, 137, 13, 190, 1.2); ray(p.r4(8, 25, 12, 14, 1.1).r4(236, 25, 12, 14, 1.1).c('o'), 20, 32, 236, 32, 1); ray(p.c('k').r4(343, 6, 14, 10, 1.1).r4(325, 182, 14, 8, 1.1).c('o'), 350, 16, 332, 182, 1); p.c('k').r4(268, 22, 42, 34, 1.2).r4(272, 26, 34, 26, .6).o(289, 38, 7, .9).dot(286.6, 36.6, 1).dot(291.6, 36.6, 1).arc(289, 38.6, 3.6, .4, PI - .4, .7).l(283, 33, 282, 28.5, .8).l(282, 28.5, 286, 31.4, .8).l(295, 33, 296, 28.5, .8).l(296, 28.5, 292, 31.4, .8); },
        cup: p => { p.r4(358, 146, 30, 44, 1.2).c('o').cv([[362, 116], [364, 130], [373, 137], [382, 130], [384, 116]], false, 1.4).l(362, 116, 384, 116, 1.3).l(373, 137, 373, 143, 1.4).l(366, 145, 380, 145, 1.5).cv([[363, 119], [356, 121], [358, 129], [366, 130]], false, 1).cv([[383, 119], [390, 121], [388, 129], [380, 130]], false, 1).c('k'); },
        player: (p, t) => { const x = 287 - 9 * cos(t * .8), s = t * 1.6; p.at(x, 190, z => z.man(0, 0, 80, { arms: [-58 + 7 * sin(s), 58 + 7 * sin(s)], step: .45 + .4 * sin(s) })); },
        beam: (p, t) => { ray(p.c('r'), 26, 133.7, 120, 188, 1.3); dots(p, [26, 133.7], [120, 188], 4, t * .5); p.c('k'); },
        names: p => { p.c('g').arc(120, 188, 42, PI, PI + 30 * RAD, 1.2).t('#a', 64, 174, { a: 'center' }).dim(120, 203, 220, 203, '2.00 m', { s: 18 }).c('k').t('"mirror"', 38, 204, { a: 'center', s: 16 }); },
        normal: p => { p.c('s').dash(120, 186, 120, 70, 11).t('"normal"', 120, 58, { a: 'center', s: 17 }).c('g').arc(120, 188, 58, -PI + 30 * RAD, -PI / 2, 1).t('#t_i', 90, 116, { a: 'center' }).c('k'); },
        out: (p, t) => { const k = tan(30 * RAD); ray(p.c('r'), 120, 188, 390, 188 - 270 * k, 1.3); dots(p, [120, 188], [390, 188 - 270 * k], 11, t * .185); p.c('g').arc(120, 188, 58, -PI / 2, -30 * RAD, 1).t('#t_r', 152, 114, { a: 'center' }).a(220, 187, 220, 190 - 100 * k, { both: 1, h: 8, w: .9 }).t('h', 233, 162, { a: 'center' }).c('k'); } },
      steps: [
        { say: 'This is a maze of light, and nobody may touch a beam. One of the beams hits a mirror on the floor and goes up again. Can we walk under it?', draw: ['hall', 'cup', 'player', 'beam'] },
        { say: 'What do we know? Alpha, the angle between the beam and the mirror, is 30 degrees. And we want to walk through at a distance of 2 meters.', given: ['#a = 30.0#o', 'x = 2.00 m'], draw: 'names' },
        { say: 'A flat mirror sends light out at the same angle at which it comes in. Theta r is equal to theta i.', w: '#t_r = #t_i', c: 'b', fine: 'No, that line is right. It is the law of reflection.' },
        { say: 'And we know at which angle the beam comes in. Theta i is 30 degrees.', w: '#t_i = 30.0#o' }
      ],
      after: [
        { say: 'Now the height, h. Theta r is measured from the normal. So h is the distance, divided by the tangent of theta r.', w: 'h = [x | tan #t_r]', c: 'b', fine: 'No, that line is right. In this triangle, the tangent of theta r is x over h.' },
        { say: '2 meters, divided by the tangent of 30 degrees, is 3.46 meters.', box: 'h = [2.00 m | tan 30.0#o] = 3.46 m' },
        { say: 'So we can walk under it, even with a hat on. Please follow me.', note: '"please follow me"' }
      ],
      hint: 'From where do we count the angles of light?',
      caught: 'Right in the middle of my best line. You are right.',
      fix: [
        ['#t_i = 90.0#o - 30.0#o', 'Right. We count from the normal, and it stands at a right angle to the mirror.'],
        ['#t_i = 90.0#o', 'Then the beam would run along the mirror and never hit it.'],
        ['#t_i = 180#o - 30.0#o', 'That is more than 90 degrees. Such a beam would come from under the floor.']
      ],
      right: [
        { say: '90 minus 30 is 60 degrees.', w: '#t_i = 90.0#o - 30.0#o = 60.0#o', draw: 'normal' },
        { say: 'The height is the distance, divided by the tangent of theta r. That is only 1.15 meters.', box: 'h = [x | tan #t_r] = [2.00 m | tan 60.0#o] = 1.15 m', face: 'open', draw: 'out' },
        { say: 'With my number, we would have walked right into the beam. So draw the normal first, and then the angle.', note: '"first the normal, then the angle"' }
      ],
      check: ['From the normal', 'Angles of light count from the normal, not from the surface. If you know the other angle, subtract it from 90 degrees.'],
      tell: { model: 'The professor used the angle between the beam and the mirror, 30.0\u00b0. But the angle of incidence is measured from the normal, so it has to be 60.0\u00b0. In my own work, I would draw the normal first and measure every angle from it.',
        keys: ['The angle has to be measured from the normal, not from the mirror', 'A way to notice it, for example drawing the normal before marking any angle'] } },

    { id: 'honey', level: 2, title: 'Light in honey',
      ask: 'In the morning, the sun shines straight through a jar of honey. The honey is 6.00 cm wide and has an index of refraction of 1.50. How long does the light take to cross it? (*c* = 3.00 \u00d7 10^{8} m/s)',
      sketch: { w: 400, h: 220, still: .7,
        table: p => { p.l(8, 178, 392, 178, 1.5); p.sun(32, 108, 13); ray(p.c('r'), 62, 108, 392, 108, 1.3).c('k'); },
        jar: p => { p.w(1.3).cv([[152, 58], [150, 66], [141, 76], [140, 92], [140, 160], [146, 174], [160, 177], [260, 177], [274, 174], [280, 160], [280, 92], [279, 76], [270, 66], [268, 58]]).el(210, 56, 58, 7).w(1); p.c('o').el(210, 82, 68, 6, 1.1); p.shade(144, 90, 132, 32, 13).shade(144, 124, 22, 47, 13).shade(254, 124, 22, 47, 13).shade(168, 158, 84, 14, 13).c('k').r4(168, 124, 84, 32, 1.2).t('"honey"', 210, 140, { a: 'center', s: 22 }); p.c('o').w(1.2).l(262, 14, 238, 70).l(258, 12, 234, 68).w(1).l(258, 12, 262, 14, 1.2).el(232, 84, 12, 9, 1.1).l(221, 81, 243, 81, .8).l(221, 87, 243, 87, .8).c('k'); },
        guest: (p, t) => { p.at(334 + 22 * sin(t * 1.1), 52 + 11 * sin(t * 2.2), z => bee(z, t), .12 * sin(t * 1.7), .95); },
        names: p => { p.c('g').dim(140, 192, 280, 192, '6.00 cm', { s: 18 }).c('k'); },
        slow: (p, t) => { p.c('r'); const T = [78 / 1.5, 140, 112 / 1.5], all = T[0] + T[1] + T[2]; for (let i = 0; i < 10; i++) { const u = ((t * .16 + i / 10) % 1) * all; p.dot(u < T[0] ? 62 + 1.5 * u : u < T[0] + T[1] ? 140 + u - T[0] : 280 + 1.5 * (u - T[0] - T[1]), 108, 3.4); } p.c('k'); } },
      steps: [
        { say: 'Breakfast. The morning sun shines through a jar of honey. How long does the light take to cross it?', draw: ['table', 'jar', 'guest'] },
        { say: 'What do we know? The honey is 6 centimeters wide. Its index of refraction, n, is 1.5. And c is the speed of light in empty space.', given: ['d = 6.00 cm', 'n = 1.50', 'c = 3.00 * 10^8 m/s'], draw: 'names' },
        { say: 'First the speed in the honey. The index is 1.5. So it is 1.5 times the speed of light.', w: 'v = n c = 4.50 * 10^8 m/s' }
      ],
      after: [
        { say: 'Next, the width. 6 centimeters is 0.06 meters.', w: 'd = 6.00 cm = 0.0600 m', fine: 'No, that line is right. A meter has a hundred centimeters.' },
        { say: 'The time is the distance, divided by the speed. That is 1.33 times 10 to the minus 10 seconds.', box: 't = [d | v] = [0.0600 m | 4.50 * 10^8 m/s] = 1.33 * 10^{-10} s' },
        { say: 'So light is faster in honey than in empty space. It must be the sugar.', note: '"it must be the sugar"' }
      ],
      hint: 'Is there anything that is faster than light in empty space?',
      caught: 'Well done. That is exactly the line.',
      fix: [
        ['v = [c | n]', 'Right. The index says how many times slower the light is in the honey.'],
        ['v = c', 'That is for empty space. But this jar is full of honey.'],
        ['v = [n | c]', 'That is upside down. A number divided by a speed is not a speed.']
      ],
      right: [
        { say: '3 divided by 1.5 is 2. In the honey, light travels at 2 times 10 to the 8 meters per second.', w: 'v = [3.00 * 10^8 m/s | 1.50] = 2.00 * 10^8 m/s' },
        { say: '0.06 meters, divided by this speed, is 3 times 10 to the minus 10 seconds.', box: 't = [d | v] = [0.0600 m | 2.00 * 10^8 m/s] = 3.00 * 10^{-10} s', face: 'open', draw: 'slow' },
        { say: 'In honey, water, and glass, light is slower than in empty space. When I get more than c, I know that I have to go back.', note: '"in honey: v < c"' }
      ],
      check: ['Faster than light?', 'Compare every speed with c, the speed of light in empty space. If your result is bigger, there is a mistake.'],
      tell: { model: 'Light is slower in honey than in empty space. So *c* has to be divided by the index of refraction, not multiplied by it. Whenever light goes through water or glass, I would check that the speed I get is less than *c*.',
        keys: ['Light is slower in honey, so *c* has to be divided by the index', 'A way to notice it, for example checking that the speed is less than *c*'] } },

    { id: 'mermaid', level: 2, title: 'The mermaid\u2019s flashlight',
      ask: 'At night, a mermaid shines a flashlight up through the calm surface of the water. The beam reaches the surface at 30.0\u00b0 from the normal. At what angle from the normal does it go on in the air? (Water: *n* = 1.33, air: *n* = 1.00)',
      sketch: { w: 400, h: 222, still: 1.2,
        sea: (p, t) => { p.c('b').wave(8, 392, 92, 1.1, 34, -t * 1.1, 1.3); p.c('o').cv([[52, 14], [38, 20], [34, 36], [44, 50], [60, 51], [50, 42], [46, 30], [52, 14]], false, 1.2).c('s'); [[92, 26], [150, 50], [166, 16], [306, 20], [374, 34]].forEach(([x, y]) => star(p, x, y, 3.6)); p.c('g'); [[286, 210, 26], [298, 212, 40], [372, 212, 32]].forEach(([x, y, h], i) => { const s = 3 * sin(t * 1.2 + i); p.cv([[x, y], [x - 4 + s * .3, y - h * .35], [x + 3 + s * .7, y - h * .7], [x - 1 + s, y - h]], false, 1.3); }); p.c('o'); const u = 330 + 14 * sin(t * .5), k = cos(t * .5) >= 0 ? 1 : -1; p.at(u, 158 + 2 * sin(t * 1.3), z => z.cv([[-13, 0], [-3, -8], [9, -5], [14, 0], [9, 5], [-3, 8], [-13, 0]], false, 1.2).pl([[-12, 0], [-21, -7], [-20, 7], [-12, 0]], false, 1.2).dot(8, -1.6, 1.5), 0, k, 1); p.c('k'); },
        swimmer: (p, t) => { mermaid(p, .22 * sin(t * 1.9)); p.at(165, 170, z => z.r4(-28, -5, 20, 10, 1.3).pl([[-8, -5], [0, -9], [0, 9], [-8, 5]], true, 1.3), -60 * RAD); p.c('s'); for (let i = 0; i < 3; i++) { const u = (t * .22 + i / 3) % 1; p.o(126 + 5 * sin(u * 8 + i), 116 - 0 - 20 * u, 1.6 + 1.4 * u, .7); } p.c('k'); },
        bird: (p, t) => { p.at(338, 91 + 1.2 * sin(t * 1.1), z => { z.c('r').pl([[-15, 0], [-9, -22], [9, -22], [15, 0]], false, 1.3).l(-12, -10, 12, -10, 1.1).c('k'); z.at(0, -28, y => gull(y, t % 3.6 > 3.4)); }, .03 * sin(t * 1.1)); },
        beam: (p, t) => { ray(p.c('r'), 165, 170, 210, 92, 1.5); dots(p, [165, 170], [210, 92], 4, t * .42); p.c('k'); },
        names: p => { p.c('s').dash(210, 18, 210, 176, 11).c('g').arc(210, 92, 40, 90 * RAD, 120 * RAD, 1.2).t('#t_1', 197, 148, { a: 'center', s: 19 }).c('k'); },
        out: (p, t) => { const x = 210 + 74 * tan(41.7 * RAD); ray(p.c('r'), 210, 92, x, 18, 1.5); dots(p, [210, 92], [x, 18], 3, t * .505); p.c('g').arc(210, 92, 36, -90 * RAD, -48.3 * RAD, 1.2).t('#t_2', 227, 42, { a: 'center', s: 19 }).c('k'); } },
      steps: [
        { say: 'It is night, and a mermaid shines a flashlight up to the surface. In which direction does the light go on in the air?', draw: ['sea', 'swimmer', 'bird', 'beam'] },
        { say: 'The beam comes up at 30 degrees from the normal. Side 1 is the water, with an index of 1.33. Side 2 is the air, with 1.', given: ['#t_1 = 30.0#o', 'n_1 = 1.33', 'n_2 = 1.00'], draw: 'names' },
        { say: 'For this, there is Snell\u2019s law. n one times the sine of theta one is n two times the sine of theta two.', w: 'n_1 sin #t_1 = n_2 sin #t_2', c: 'b', fine: 'No, that line is right. The light comes from side 1 and goes on in side 2.' },
        { say: 'The sine of 30 degrees is 0.5.', w: 'sin 30.0#o = 0.500', fine: 'No, that line is right. Your calculator says so, too.' },
        { say: 'Water bends the light toward the normal. So the new sine is smaller, and I divide by 1.33.', w: 'sin #t_2 = [0.500 | 1.33] = 0.376' }
      ],
      after: [
        { say: 'The inverse sine of that is 22.1 degrees.', box: '#t_2 = sin^{-1} (0.376) = 22.1#o' },
        { say: 'So in the air, the beam goes up even more steeply than in the water.', note: '22.1#o < 30.0#o' }
      ],
      hint: 'Where is light faster, in the water or in the air?',
      caught: 'Somebody did the reading. This is the line.',
      fix: [
        ['sin #t_2 = [1.33 (0.500) | 1.00]', 'Right. The 1.33 belongs to the water, and so does the sine of 30 degrees.'],
        ['sin #t_2 = 0.500', 'Then the beam would go straight on, as if there were no surface.'],
        ['sin #t_2 = [1.33 | 0.500]', 'That is more than 2. But no sine is bigger than 1.']
      ],
      right: [
        { say: '1.33 times 0.5 is 0.665.', w: 'sin #t_2 = [1.33 (0.500) | 1.00] = 0.665' },
        { say: 'The inverse sine of that is 41.7 degrees.', box: '#t_2 = sin^{-1} (0.665) = 41.7#o', face: 'open', draw: 'out' },
        { say: 'My sentence was true for light that goes into the water. This light comes out, and there it is the other way around.', note: '"slower side: closer to the normal"' }
      ],
      check: ['Toward or away?', 'Decide first which side is slower for the light. On that side, the beam is closer to the normal.'],
      tell: { model: 'The professor divided by 1.33, as if the light were going into the water. But it comes out into the air, where it is faster, so it bends away from the normal. Before I calculate, I would decide which side has the bigger angle.',
        keys: ['Light is faster in the air, so it bends away from the normal there', 'A way to notice it, for example deciding first which side has the bigger angle'] } },

    { id: 'gummy', level: 3, title: 'The gummy bear and the lens',
      ask: 'A gummy bear stands 15.0 cm in front of a lens with a focal length of 10.0 cm. On the other side of the lens, you catch a sharp image of the bear on a sheet of paper. How many times as big as the bear is this image?',
      sketch: { w: 400, h: 212, still: .5,
        bench: p => { p.l(8, 74, 392, 74, .9).c('b').lens(140, 74, 124, 12).c('k'); [70, 210].forEach(x => p.l(x, 70, x, 78, 1.3)); p.t('F', 70, 90, { a: 'center', s: 17 }).t('F', 210, 90, { a: 'center', s: 17 }); },
        bear: p => { p.c('r').at(35, 74, z => bear(z)).c('k'); },
        light: (p, t) => { ray(ray(p.c('o'), 35, 28, 140, 28, .8), 35, 28, 140, 74, .8); dots(p, [35, 28], [140, 28], 4, t * .45, 2.2); dots(p, [35, 28], [140, 74], 4, t * .45, 2.2); p.c('k'); },
        names: p => { p.c('g').dim(35, 150, 140, 150, '15.0 cm', { s: 17 }).dim(140, 150, 210, 150, '10.0 cm', { s: 17 }).c('k'); },
        paper: p => { p.c('s').r4(308, 58, 84, 120, 1.2).c('g').dim(140, 196, 350, 196, '30.0 cm', { side: -1, s: 17 }).c('k'); },
        image: (p, t) => { ray(ray(p.c('o'), 140, 28, 350, 166, .8), 140, 74, 350, 166, .8); dots(p, [140, 28], [350, 166], 8, t * .225, 2.2); dots(p, [140, 74], [350, 166], 8, t * .225, 2.2); p.c('r').at(350, 74, z => bear(z), 0, 2, -2).c('k'); } },
      steps: [
        { say: 'A gummy bear stands in front of a lens. Behind the lens, you catch its image on a sheet of paper. How big is it, compared with the bear?', draw: ['bench', 'bear', 'light'] },
        { say: 'What do we know? The focal length of the lens is 10 centimeters. And the bear stands 15 centimeters in front of it.', given: ['f = 10.0 cm', 'd_o = 15.0 cm'], draw: 'names' },
        { say: 'First I want to know where the image is. d i is its distance from the lens. This is the lens equation.', w: '[1 | f] = [1 | d_o] + [1 | d_i]', c: 'b', fine: 'No, that line is right. It is the equation for a thin lens.' },
        { say: 'I solve it for the part with d i.', w: '[1 | d_i] = [1 | f] - [1 | d_o]', c: 'b', fine: 'No, that line is right. The part with the bear goes to the other side.' },
        { say: 'With the numbers, that is 0.1 minus 0.0667. So it is 0.0333.', w: '[1 | d_i] = [1 | 10.0 cm] - [1 | 15.0 cm] = 0.0333 /cm', fine: 'No, that line is right. The bear is farther away than the focus, so its part is smaller.' },
        { say: 'So the image is 0.0333 centimeters behind the lens.', w: 'd_i = 0.0333 cm' }
      ],
      after: [
        { say: 'The magnification, m, is minus d i, divided by d o. That is about minus 0.002.', box: 'm = -[d_i | d_o] = -[0.0333 cm | 15.0 cm] = -0.00222' },
        { say: 'So the image is 450 times smaller than the bear. I will need a very good microscope.', note: '"450 times smaller"' }
      ],
      hint: 'Read the units on the board. Is every distance really a distance?',
      caught: 'That is the line. I should have checked it.',
      fix: [
        ['d_i = [1 | 0.0333 /cm]', 'Right. That was one over d i. I have to turn it over.'],
        ['d_i = 15.0 cm - 10.0 cm', 'You subtracted the distances. But the lens equation is about one over each distance.'],
        ['d_i = 10.0 cm', 'Only light from very far away meets at the focus. This bear is close.']
      ],
      right: [
        { say: 'One divided by 0.0333 is 30. So the image is 30 centimeters behind the lens.', w: 'd_i = [1 | 0.0333 /cm] = 30.0 cm', draw: 'paper' },
        { say: 'The magnification is minus 30, divided by 15. That is minus 2.', box: 'm = -[d_i | d_o] = -[30.0 cm | 15.0 cm] = -2.00', face: 'open', draw: 'image' },
        { say: 'Twice as big, and the minus sign means upside down. Now that is a giant gummy bear.', note: '"one over d: turn it over"' }
      ],
      check: ['Turn it over at the end', 'When you solve for one over something, there is still one step to go. The unit shows it: 1/cm is not a length.'],
      tell: { model: 'The 0.0333 is not the distance of the image yet. It is one over the distance, so it has to be turned over, and that is 30.0 cm. I would look at the unit, because 1/cm means that one step is missing.',
        keys: ['The 0.0333 is one over the distance, so it has to be turned over', 'A way to notice it, for example seeing that the unit is 1/cm, not cm'] } }
  ];
})();
