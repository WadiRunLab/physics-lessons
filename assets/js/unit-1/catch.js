/* Unit 1, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, TAU = Math.PI * 2, lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* a pizza from above in its open box, the box is 2 r wide. salami: places, leaves: places with a direction */
  const pizza = (p, x, y, r, salami, leaves) => {
    p.r4(x - r, y - r, 2 * r, 2 * r, 1.1).pl([[x - r, y - r], [x - r * .9, y - r - r * .2 - 4], [x + r * .9, y - r - r * .2 - 4], [x + r, y - r]], false, .9).c('o').o(x, y, r * .95, 1.7).o(x, y, r * .95 - 7, .8).c('r');
    salami.forEach(([a, b]) => p.o(x + a, y + b, 8, 1.1).dot(x + a - 2.5, y + b - 1.5, 1).dot(x + a + 2.4, y + b + 2.3, 1)); p.c('g'); leaves.forEach(([a, b, q]) => p.at(x + a, y + b, z => z.cv([[-6, 0], [-1, -3.6], [6, 0], [-1, 3.6], [-6, 0]], false, .9).l(-6, 0, 3, 0, .6), q)); p.c('k');
  };
  const ring = (n, r, a) => Array.from({ length: n }, (_, i) => [r * Math.cos(a + i * TAU / n), r * Math.sin(a + i * TAU / n)]);
  /* a flat thing on the table, seen a little from above: its top at x, y (front left corner), w wide, th thick */
  const slab = (p, x, y, w, th) => p.pl([[x, y], [x + w, y], [x + w + 36, y - 42], [x + 36, y - 42]], true).pl([[x, y], [x, y + th], [x + w, y + th], [x + w, y]]).pl([[x + w, y + th], [x + w + 36, y - 42 + th], [x + w + 36, y - 42]]);
  const RAINBOW = ['r', 'b', 'o', 'g', 'v'];

  /* the toy train: it runs at a steady speed between the two marks (x = 132 and 352), exactly 4 seconds. X: where its nose is */
  const V = 55, T1 = 2 * 34 / V, T2 = 2 * 38 / V, ALL = T1 + 4 + T2, X = t => t < T1 ? 98 + 34 * (t / T1) ** 2 : t < T1 + 4 ? 132 + V * (t - T1) : t < ALL ? 390 - 38 * ((ALL - t) / T2) ** 2 : 390;

  L.catches['unit-1'] = [
    { id: 'pizza', level: 1, title: 'Two small or one big?',
      ask: 'A pizza place has two sizes. The big pizza has a diameter of 40.0 cm, and the small one has a diameter of 20.0 cm. Both are equally thick. How many small pizzas are as much as one big pizza?',
      sketch: { w: 400, h: 224, still: 1.1,
        big: p => pizza(p, 108, 110, 80, ring(3, 23, .4).concat(ring(9, 52, 0)), [[4, -4, .4], [38, 14, 1.2], [-37, 17, -.5], [-8, -36, 2], [12, 36, .2], [36, -20, 2.6], [-36, -19, .9], [-1, 60, .1]]),
        small: p => pizza(p, 296, 150, 40, ring(3, 16, -1.57), [[14, -14, .5], [-15, -13, 2.4]]),
        steam: (p, t) => { p.c('s'); [[-19, 40], [0, 54], [19, 36]].forEach(([d, h], i) => p.cv(Array.from({ length: 11 }, (_, k) => [296 + d + (2 + .32 * k) * Math.sin(k * .72 + i * 2.1 - t * 2), 92 - h * k / 10]), false, .8)); p.c('k'); },
        sizes: p => { p.c('b').dim(32, 200, 184, 200, 'D = 40.0 cm', { s: 18 }).dim(260, 200, 332, 200, 'd = 20.0 cm', { s: 18 }).c('k'); },
        two: p => { p.c('b').o(69, 110, 38, 1.7).o(147, 110, 38, 1.7).c('k'); },
        four: p => { p.c('g').w(1.35).r4(28, 30, 160, 160).l(108, 31, 108, 189).l(29, 110, 187, 110).r4(256, 110, 80, 80).w(1).c('k'); } },
      steps: [
        { say: 'This place has two sizes of pizza. How many small ones are as much as one big one?', draw: ['big', 'small', 'steam'] },
        { say: 'What do we know? The big one has a diameter of 40 centimeters, the small one of 20. And both are equally thick.', given: ['D = 40.0 cm', 'd = 20.0 cm'], draw: 'sizes' },
        { say: 'Equally thick means that only the area counts. So my number n is the area of the big one, divided by the area of a small one.', w: 'n = [A_{big} | A_{small}]', c: 'b', fine: 'No, that line is right. It tells how many times the small area fits into the big one.' },
        { say: 'The big one is twice as wide. So its area is twice as big, too.', w: 'n = [40.0 cm | 20.0 cm] = 2.00' }
      ],
      after: [
        { say: 'So two small pizzas are as much as one big one.', box: 'n = 2.00' },
        { say: 'I put the two small ones on top of the big one. A lot of the big one still shows. How strange.', draw: 'two' }
      ],
      hint: 'Look at the two boxes. How many of the small boxes fit on the big one?',
      caught: 'Nothing gets past you. This is the line.',
      fix: [
        ['n = [#p (20.0 cm)^2 | #p (10.0 cm)^2]', 'Right. The area of a circle is pi times the radius squared, and the radius is half of the diameter.'],
        ['n = [20.0 cm | 10.0 cm]', 'Now you compare the two radii. But a radius is still a length, not an area.'],
        ['n = [#p (40.0 cm)^2 | #p (10.0 cm)^2]', 'The idea is right. But 40 is a diameter, and 10 is a radius. Take the radius for both.']
      ],
      right: [
        { say: 'Pi cancels. 20 squared is 400, and 10 squared is 100.', w: 'n = [#p (20.0 cm)^2 | #p (10.0 cm)^2] = [400 cm^2 | 100 cm^2]' },
        { say: '400 divided by 100 is 4. So it takes four small pizzas.', box: 'n = 4.00', face: 'open' },
        { say: 'You can see it on the boxes. The big one is twice as wide, and also twice as long. So four small boxes cover it.', draw: 'four', note: '"twice as wide, twice as long: 4 times"' }
      ],
      check: ['Length or area?', 'Ask what the question is about: a length, an area or a volume. Twice as wide and twice as long means four times the area.'],
      tell: { model: 'The professor divided the two diameters, but how much pizza you get depends on the area. The area goes with the radius squared, so twice as wide means four times as much. Before I divide, I would ask whether the question is about a length or an area.',
        keys: ['Twice as wide means four times the area, because the area goes with the radius squared', 'A way to notice it, for example asking if the question is about length or area'] } },

    { id: 'gold', level: 2, title: 'A stack of gold leaf',
      ask: 'Gold leaf is gold that was hammered until it is extremely thin. One leaf is 0.125 \u00b5m thick. A plastic card is 0.750 mm thick. How many leaves of gold make a stack that is as thick as the card?',
      sketch: { w: 400, h: 194, still: 1.3,
        card: p => { const at = (u, v) => [30 + u * 132 + v * 36, 146 - v * 42]; p.c('b'); slab(p, 30, 146, 132, 12); p.pl([at(.1, .45), at(.27, .45), at(.27, .78), at(.1, .78)], true, .9).l(...at(.1, .61), ...at(.27, .61), .6).l(...at(.1, .2), ...at(.31, .2), 1.1).l(...at(.36, .2), ...at(.57, .2), 1.1).l(...at(.62, .2), ...at(.83, .2), 1.1).el(...at(.76, .66), 9, 5.5, .9).el(...at(.85, .66), 9, 5.5, .9).c('k'); },
        stack: p => { p.c('o'); slab(p, 226, 146, 106, 12); [2.4, 4.8, 7.2, 9.6].forEach(d => p.pl([[226, 146 + d], [332, 146 + d], [368, 104 + d]], false, .45)); p.c('k'); },
        leaf: (p, t) => { const u = loop(t, 4.6, .9), h = 1 - u, s = Math.sin(u * 11), y = 125 - 84 * h, a = .16 * h * Math.cos(u * 11), C = [[-71, 21], [35, 21], [71, -21], [-35, -21]], out = []; p.c('o').at(297 + 20 * h * s, y, z => { C.forEach((c, i) => { const d = C[(i + 1) % 4]; for (let k = 0; k < 8; k++) { const f = k / 8, m = Math.sin(f * TAU + i * 1.6 + t * 1.7) * 5 * Math.min(1, h * 3) * Math.sin(f * Math.PI); out.push([c[0] + (d[0] - c[0]) * f, c[1] + (d[1] - c[1]) * f + m]); } }); z.add(out.concat([out[0]]), 1.3).l(-34, 7, -6, 7, .5).l(4, -6, 30, -6, .5); }, a).c('k'); },
        names: p => { p.t('"plastic card"', 96, 176, { a: 'center', s: 17 }).t('"stack of gold"', 280, 176, { a: 'center', s: 17 }).c('s').dash(166, 146, 224, 146, 8).dash(166, 158, 224, 158, 8).c('b').a(210, 126, 210, 145, { h: 7 }).a(210, 178, 210, 159, { h: 7 }).t('D', 210, 113, { a: 'center', s: 19 }).c('k'); },
        shine: (p, t) => { p.c('o'); [[204, 66, 0], [385, 142, 2.1], [384, 60, 4.2]].forEach(([x, y, q]) => { const r = 3 + 5 * Math.abs(Math.sin(t * 1.1 + q)), k = r * .22; p.pl([[x, y - r], [x + k, y - k], [x + r * .8, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r * .8, y], [x - k, y - k]], true, .8); }); p.c('k'); } },
      steps: [
        { say: 'Gold leaf is so thin that your breath can blow it away. How many leaves make a stack as thick as a plastic card?', draw: ['card', 'stack', 'leaf', 'shine'] },
        { say: 'What do we know? The card is 0.75 millimeters thick. One leaf of gold is only 0.125 micrometers thick.', given: ['D = 0.750 mm "(card)"', 'd = 0.125 #mm "(leaf)"'], draw: 'names' },
        { say: 'First I need the same unit. A micrometer is only a thousandth of a millimeter. So the number gets smaller, too. I divide by a thousand.', w: 'D = 0.750 mm = 0.000750 #mm' }
      ],
      after: [
        { say: 'Now I divide the thickness of the card by the thickness of one leaf.', w: 'n = [D | d]', c: 'b', fine: 'No, that line is right. It tells how many leaves fit into the thickness of the card.' },
        { say: 'Now I divide the card by one leaf. The answer is only 0.006.', box: 'n = [0.000750 #mm | 0.125 #mm] = 0.00600' },
        { say: 'That is less than one leaf. So gold leaf is thicker than a plastic card. No wonder that it costs so much.', note: '"less than one leaf"' }
      ],
      hint: 'How many micrometers does it take to fill one millimeter?',
      caught: 'You found it. Now help me to fix it.',
      fix: [
        ['D = 0.750 mm = 750 #mm', 'Right. A micrometer is tiny, so it takes many of them. I have to multiply by a thousand.'],
        ['D = 0.750 mm = 75.0 #mm', 'The direction is right. But a hundred is for meters and centimeters. Here it is a thousand.'],
        ['D = 0.750 mm = 750,000 #mm', 'That is the number of nanometers. A millimeter has only a thousand micrometers.']
      ],
      right: [
        { say: 'So the card is 750 micrometers thick.', w: 'D = 0.750 mm = 750 #mm' },
        { say: '750 divided by 0.125 is 6,000. So the stack has 6,000 leaves of gold.', box: 'n = [750 #mm | 0.125 #mm] = 6,000', face: 'open' },
        { say: 'It is like money. One dollar is a hundred cents. The less a coin is worth, the more of them you need.', note: '"smaller unit: bigger number"' }
      ],
      check: ['Smaller unit, bigger number', 'When you change to a smaller unit, the number has to get bigger. If it got smaller, you went the wrong way.'],
      tell: { model: 'It takes 1,000 micrometers to fill one millimeter, so the professor should have multiplied by a thousand, not divided. In my own work, I would look at the number after every change of units. A smaller unit needs a bigger number.',
        keys: ['One millimeter is 1,000 micrometers, so you have to multiply by a thousand, not divide', 'A way to notice it, for example checking that the smaller unit has the bigger number'] } },

    { id: 'stickers', level: 2, title: 'A door full of stickers',
      ask: 'A door is 0.900 m wide and 2.00 m high. You want to cover one side of it with square stickers, side by side and without gaps. Each sticker is 5.00 cm wide and 5.00 cm high. How many stickers do you need?',
      sketch: { w: 400, h: 222, still: 4,
        door: p => { p.l(8, 212, 392, 212, 1.3).pl([[143, 212], [143, 29], [236, 29], [236, 212]], false, 1.1).r4(150, 36, 79, 176, 1.3).o(160, 138, 3.6).l(150, 208, 229, 208, .6); },
        zoom: p => { p.c('s').o(64, 104, 50, .9).l(112, 90, 149, 79.5, .7).l(105, 132, 149, 85, .7).c('b').r4(36, 76, 56, 56, 1.2).c('o').o(64, 104, 13, 1.3); ring(8, 18, .2).forEach(([a, b]) => p.l(64 + a, 104 + b, 64 + a * 1.36, 104 + b * 1.36, 1.2)); p.dot(60, 101, 1.5).dot(68.5, 101, 1.5).arc(64, 105, 6, .4, Math.PI - .4, .9).c('k'); },
        row: (p, t) => { const u = loop(t, 8, 1.5), n = Math.min(11, Math.floor(11 * u) + 1), y = 126 - 4.4 * lim(11 * u - .4, 0, 10), g = Math.acos((y - 106) / 45), x = 227 + 45 * Math.sin(g); for (let i = 0; i < 11; i++) { p.c(RAINBOW[(i * 2) % 5]).dot(152.2, 60 + 4.4 * i, 1.9); if (i < n) p.c(RAINBOW[(i * 2 + 3) % 5]).dot(226.8, 126 - 4.4 * i, 1.9); }
          p.c('k').man(x, 211, 150, { face: -1, arms: [g / 1.12 * 180 / Math.PI, -32], step: .5 }).c('s').pl([[x + 24, 134], [x + 36, 136], [x + 33, 157], [x + 21, 155]], true, .8).c('k'); },
        sizes: p => { p.c('b').dim(150, 20, 229, 20, '').t('0.900 m', 190, 9, { a: 'center', s: 17 }).dim(330, 36, 330, 212, '2.00 m', { s: 18 }).dim(36, 142, 92, 142, '').t('5.00 cm', 64, 170, { a: 'center', s: 17 }).c('k'); },
        grid: (p, t) => { const n = t ? Math.min(56, Math.ceil(t * 20)) : 1; p.c('b'); for (let i = 0; i < n; i++) { if (i < 17) p.l(150 + 4.39 * (i + 1), 36, 150 + 4.39 * (i + 1), 212, .32); else p.l(150, 36 + 4.4 * (i - 16), 229, 36 + 4.4 * (i - 16), .32); } p.c('k'); } },
      steps: [
        { say: 'You want to cover one side of a door with stickers, without any gaps. How many do you need?', draw: ['door', 'zoom', 'row'] },
        { say: 'The door is 0.9 meters wide and 2 meters high. A sticker is a square, with sides of 5 centimeters.', given: ['w = 0.900 m', 'h = 2.00 m', 'a = 5.00 cm'], draw: 'sizes' },
        { say: 'First the area of a sticker. 5 times 5 is 25 square centimeters.', w: 'A_s = (5.00 cm)(5.00 cm) = 25.0 cm^2', fine: 'No, that line is right. Centimeters times centimeters is square centimeters.' },
        { say: 'Then the area of the door. 0.9 times 2 is 1.8 square meters.', w: 'A_d = (0.900 m)(2.00 m) = 1.80 m^2', fine: 'No, that line is right. The area is the width, times the height.' },
        { say: 'Now I need the same unit for both. One meter is a hundred centimeters. So the door has 180 square centimeters.', w: 'A_d = 1.80 m^2 = 180 cm^2' }
      ],
      after: [
        { say: '180 divided by 25 is 7.2.', box: 'n = [180 cm^2 | 25.0 cm^2] = 7.20' },
        { say: 'So with seven stickers, the door is almost full. That was quick.', note: '"7 stickers, almost full"' }
      ],
      hint: 'Think of one square meter. How wide is it, and how high is it, in centimeters?',
      caught: 'You see everything. This is the line.',
      fix: [
        ['A_d = 1.80 m^2 = 18,000 cm^2', 'Right. A square meter is a hundred centimeters wide, and also a hundred centimeters high. So the hundred counts twice.'],
        ['A_d = 1.80 m^2 = 1,800 cm^2', 'That is times a thousand. But how many rows of a hundred does a square meter have?'],
        ['A_d = 1.80 m^2 = 0.0180 cm^2', 'Then the whole door would be smaller than one sticker.']
      ],
      right: [
        { say: 'A hundred times a hundred is 10,000. So the door has 18,000 square centimeters.', w: 'A_d = 1.80 * (100 cm)^2 = 18,000 cm^2' },
        { say: '18,000 divided by 25 is 720. So you need 720 stickers.', box: 'n = [18,000 cm^2 | 25.0 cm^2] = 720', face: 'open' },
        { say: 'Count them on the door. There is room for 18 stickers in a row, and there are 40 rows. 18 times 40 is 720. It fits.', draw: 'grid', note: '"18 in a row, 40 rows"' }
      ],
      check: ['Square the factor, too', 'When you change the unit of an area, the factor counts twice. When you change the unit of a volume, it counts three times.'],
      tell: { model: 'The professor used the factor of a hundred only once. But a square meter is 100 cm wide and also 100 cm high, so it has 10,000 square centimeters. When a unit is squared, I would square the factor, too.',
        keys: ['One square meter is 100 cm times 100 cm, so the hundred counts twice', 'A way to notice it, for example checking whether the unit is squared'] } },

    { id: 'train', level: 3, title: 'How fast is it, really?',
      ask: 'A toy train runs at a steady speed. It covers 3.00 m, give or take 0.03 m, in 4.00 s, give or take 0.20 s. How fast is it, and by how much can this speed be off in the worst case? Use percent uncertainties.',
      sketch: { w: 400, h: 206, still: 3.4,
        rails: p => { p.l(6, 158, 394, 158, 1.2).l(6, 162, 394, 162, .8); for (let x = 14; x < 392; x += 15) p.l(x, 164, x + 6, 164, 1.5); p.c('g').l(132, 156, 132, 84, 1.1).pl([[132, 84], [154, 91], [132, 98]], false, 1.1).c('r').l(352, 156, 352, 84, 1.1).pl([[352, 84], [374, 91], [352, 98]], false, 1.1).c('k'); },
        train: (p, t) => { const s = t % (ALL + 1.4), n = X(s), k = n / 8.5; p.c('s'); for (let i = 0; i < 5; i++) { const e = (Math.floor(s / .55) - i) * .55, q = (s - e) / 2.4; if (e < 0 || q > 1 || (s > ALL && e > ALL)) continue; p.o(X(e) - 13 - 5 * q, 103 - 40 * q, 3 + 7 * q, .9 - .4 * q); } p.c('r').at(n, 157, z => { z.pl([[-41, -10], [-41, -46], [-23, -46], [-23, -10]]).l(-45, -46, -19, -46, 1.4).r4(-37, -40, 10, 12, .8).cv([[-23, -31], [-8, -31], [-4, -25], [-4, -16], [-8, -10]]).l(-46, -10, -4, -10, 1.2).pl([[-4, -10], [1, -2], [-9, -2]], false, .9).pl([[-15, -31], [-16, -43], [-19, -48], [-7, -48], [-10, -43], [-10, -31]], false, 1).c('k'); [[-35, 9], [-14, 6.5]].forEach(([x, r]) => { z.o(x, -r, r); [0, 1, 2].forEach(j => z.l(x - r * .75 * Math.cos(k + j * 1.05), -r - r * .75 * Math.sin(k + j * 1.05), x + r * .75 * Math.cos(k + j * 1.05), -r + r * .75 * Math.sin(k + j * 1.05), .5)); });
            z.l(-46, -8, -54, -8, 1.1).c('b').pl([[-54, -7], [-56, -22], [-90, -22], [-88, -7]], true, 1.2).c('k').o(-63, -6, 5.5).o(-81, -6, 5.5).c('o').cv([[-84, -23], [-90, -33], [-80, -30], [-71, -31], [-69, -37], [-74, -44], [-68, -51], [-60, -47], [-60, -40], [-62, -34], [-60, -27], [-64, -23]]).cv([[-80, -26], [-74, -24], [-68, -28]], false, .7).c('r').pl([[-60, -46], [-53, -43], [-60, -42]], false, .9).c('k').dot(-65.5, -46, 1.4); }); },
        watch: (p, t) => { const s = t % (ALL + 1.4), a = -Math.PI / 2 + TAU / 10 * lim(s - T1, 0, 4); p.o(243, 48, 27, 1.2).r4(239, 11, 8, 7).l(236, 10, 250, 10, 1.3); ring(10, 1, -Math.PI / 2).forEach(([c, d], i) => p.l(243 + 23 * c, 48 + 23 * d, 243 + (i % 5 ? 19.5 : 17.5) * c, 48 + (i % 5 ? 19.5 : 17.5) * d, .8)); p.c('r').l(243, 48, 243 + 18 * Math.cos(a), 48 + 18 * Math.sin(a), 1.4).c('k').dot(243, 48, 2.2); },
        names: p => { p.c('b').dim(132, 178, 352, 178, 'd', { s: 20 }).t('t', 281, 48, { s: 20 }).c('k'); } },
      steps: [
        { say: 'This toy train runs at a steady speed. How fast is it? And how sure can I be?', draw: ['rails', 'watch', 'train'] },
        { say: 'I measured it. The distance can be off by 0.03 meters, and the time by 0.2 seconds.', given: ['d = 3.00 m +- 0.03 m', 't = 4.00 s +- 0.20 s'], draw: 'names' },
        { say: '3 meters in 4 seconds, that is 0.75 meters per second.', w: 'v = [3.00 m | 4.00 s] = 0.750 m/s', fine: 'No, that line is right. Speed is distance, divided by time.' },
        { say: 'Now the uncertainties. 0.03 meters out of 3 meters is 1 percent.', w: '"distance:" [0.03 m | 3.00 m] = 1%', fine: 'No, that line is right. I divide the uncertainty by the value.' },
        { say: 'And 0.2 seconds out of 4 seconds is 5 percent.', w: '"time:" [0.20 s | 4.00 s] = 5%', fine: 'No, that line is right. 0.2 is one twentieth of 4.' },
        { say: 'For the speed, I divide the distance by the time. And when I divide, the two uncertainties partly cancel.', w: '"speed:" 5% - 1% = 4%' }
      ],
      after: [
        { say: '4 percent of 0.75 is 0.03. So the speed can be off by 0.03 meters per second.', box: '"off by" = 4% * 0.750 m/s = 0.030 m/s' },
        { say: 'So I know the speed better than I know the time. It pays to divide.', note: 'v = 0.750 m/s +- 0.030 m/s' }
      ],
      hint: 'What if the train went a little farther, in a little less time? What do both do to the speed?',
      caught: 'Fair enough. That line does not hold.',
      fix: [
        ['"speed:" 5% + 1% = 6%', 'Right. Two doubts never make one certainty. In the worst case, they add up.'],
        ['"speed:" [5% + 1% | 2] = 3%', 'That is the average of the two. But the second uncertainty comes on top of the first one.'],
        ['"speed:" 5% * 1% = 0.05%', 'Then the speed would be almost perfect. My stopwatch is not.']
      ],
      right: [
        { say: 'Suppose the real distance is a little longer, and the real time a little shorter. Both make the speed higher. So I have to add.', w: '"speed:" 5% + 1% = 6%' },
        { say: '6 percent of 0.75 is 0.045. So the speed can be off by 0.045 meters per second.', box: '"off by" = 6% * 0.750 m/s = 0.045 m/s', face: 'open' },
        { say: 'So my honest answer is 0.75 meters per second, give or take 0.045. It is less certain than the distance, and less certain than the time.', note: 'v = 0.750 m/s +- 0.045 m/s' }
      ],
      check: ['Doubts add up', 'When you multiply or divide measured numbers, their percent uncertainties add up in the worst case. The result is less certain than each of them.'],
      tell: { model: 'The professor subtracted the two percentages. But a longer distance and a shorter time both make the speed higher, so in the worst case, the percentages add up. I would check that my result has the biggest percent uncertainty of all.',
        keys: ['The percent uncertainties add up in the worst case, even when you divide', 'A way to notice it, for example checking that the result has the biggest percent uncertainty'] } }
  ];
})();
