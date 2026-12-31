/* Chapter 27, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, blink = (t, a, b) => t % a > b && t % a < b + .16;

  /* draws f, but only the parts for which keep(x, y) is true */
  const only = (p, keep, f) => { const q = new I.Pen('only'), c = p.k, w = p.th; f(q); q.out.forEach(a => { let s = []; const end = () => { if (s.length > 1) p.c(a.c).w(a.w).add(s); s = []; }; a.p.forEach((b, i) => { const d = i ? a.p[i - 1] : b, n = Math.max(1, Math.ceil(Math.hypot(b[0] - d[0], b[1] - d[1]) / 2)); for (let k = i ? 1 : n; k <= n; k++) { const x = d[0] + (b[0] - d[0]) * k / n, y = d[1] + (b[1] - d[1]) * k / n; if (keep(x, y)) s.push([x, y]); else end(); } }); end(); }); return p.c(c).w(w); };
  /* a line of round bumps around an ellipse: wool, a cloud */
  const wool = (x, y, rx, ry, n) => { const q = [], r = 1.12 * PI * (rx + ry) / 2 / n; for (let i = 0; i < n; i++) { const a = i * TAU / n; for (let k = -75; k <= 75; k += 25) q.push([x + rx * Math.cos(a) + r * Math.cos(a + k * PI / 180), y + ry * Math.sin(a) + r * Math.sin(a + k * PI / 180)]); } return q; };
  /* laser light on a wall behind a hair: a bright place in the middle, weaker ones beside it. d: from the middle to the first dark place, w: half the width of the picture */
  const spots = (p, x, y, d, w) => { const one = (a, b, k) => { const h = Math.min(11, b - a) / 2; p.c('rgba(207,37,49,' + k + ')').add([[x + a + h, y], [x + b - h + .1, y]], h * 2 / 2.75); }; one(-.8 * d, .8 * d, .9); [[1, .5], [2, .3], [3, .2], [4, .14]].forEach(([n, k]) => [-1, 1].forEach(s => { const a = (n + .16) * d, b = Math.min(w, (n + .84) * d); if (b - a > 4) one(...(s > 0 ? [a, b] : [-b, -a]), k); })); p.c('k'); };

  L.catches['chapter-27'] = [
    { id: 'sheep', level: 1, title: 'A hair from a sheep',
      ask: 'You put one of your hairs into the beam of a laser. The hair is 0.0800 mm thick. On the wall, the first dark place is 1.60 cm from the middle. Then you replace it with a hair from a sheep. This one is only 0.0200 mm thick. How far from the middle is the first dark place now?',
      sketch: { w: 400, h: 208, still: .8,
        sheep: (p, t) => {
          p.c('g').l(8, 197, 392, 197, 1.3).c('k'); [[32, 140], [46, 146], [76, 146], [90, 140]].forEach(([x, y], i) => p.pl([[x, y], [x + (i % 2 ? 1 : -1), 195], [x + (i % 2 ? 8 : 6), 195], [x + 7, y]], false, 1.2));
          only(p, (x, y) => ((x - 110) / 17) ** 2 + ((y - 90) / 25) ** 2 > 1, z => { z.cv(wool(62, 110, 45, 29, 12), true, 1.4); [[36, 100], [57, 91], [76, 103], [46, 118], [68, 122], [30, 120], [86, 120]].forEach(([x, y]) => z.arc(x, y, 6, .3, 2.7, .7)); });
          const w = 1.4 * Math.sin(t * 3); p.at(111, 88, z => { z.cv([[-13, -10], [-14, 6], [-8, 20], [3, 24], [12, 18], [14, 2], [13, -10]], false, 1.4).cv(wool(0, -15, 11, 5.5, 7), true, 1.2).cv([[-14, -5], [-24, -7], [-31, 1], [-23, 6], [-14, 1]]).cv([[14, -5], [24, -7], [31, 1], [23, 6], [14, 1]]); if (blink(t, 4, 2.4)) z.l(-7, 2, -2, 2, 1).l(4, 2, 9, 2, 1); else z.dot(-4.5, 2, 2.3).dot(6.5, 2, 2.3); z.dot(-1, 12, 1.1).dot(4, 12, 1.1).cv([[-4 + w, 16.5], [1.5 + w, 19], [7 + w, 16.5]], false, .9); });
        },
        laser: p => { p.r4(152, 84, 34, 17, 1.4).c('r').dot(160, 92.5, 2.2).c('k').l(168, 101, 168, 196, 1.3).l(157, 196, 179, 196, 1.6).l(230, 66, 230, 87, 1.3).l(230, 98, 230, 196, 1.3).l(219, 196, 241, 196, 1.6).l(230, 66, 208, 66, 1.3).c('o').cv([[208, 66], [207, 92], [209, 122], [208, 146]], false, .8).c('k').dot(208, 149, 3.2); },
        wall: p => { p.pl([[252, 20], [394, 40], [394, 180], [252, 196]], true, 1.4); spots(p, 326, 92, 11, 58); p.t('"you"', 259, 68, { s: 18 }); },
        beam: (p, t) => { p.c('r').l(187, 92.5, 318, 92.5, .7); for (let k = (t * 40) % 24; k < 128; k += 24) if (Math.abs(187 + k - 208) > 4) p.dot(187 + k, 92.5, 1.9); p.c('k'); },
        size: p => { p.c('b').l(326, 64, 326, 79, .8).l(337, 64, 337, 79, .8).a(326, 71.5, 337, 71.5, { w: .8, h: 5, both: 1 }).t('1.60 cm', 342, 70, { s: 16 }).c('k'); },
        wide: p => { spots(p, 326, 140, 44, 62); p.t('"sheep"', 259, 117, { s: 18 }).c('b').l(326, 149, 326, 161, .8).l(370, 149, 370, 161, .8).a(326, 155, 370, 155, { w: .8, h: 7, both: 1 }).t('6.40 cm', 349, 171, { s: 16, a: 'center' }).c('k'); } },
      steps: [
        { say: 'This sheep has given us one of its hairs. We put it into the beam of a laser, in place of one of yours. What changes on the wall?', draw: ['sheep', 'laser', 'wall', 'beam'] },
        { say: 'Your hair is 0.08 millimeters thick, and the first dark place is 1.6 centimeters from the middle. The hair of the sheep is only 0.02 millimeters thick.', given: ['D_{you} = 0.0800 mm', 'y_{you} = 1.60 cm', 'D_{sheep} = 0.0200 mm'], draw: 'size' },
        { say: 'The hair of the sheep is only a quarter as thick as yours. So the pattern on the wall is only a quarter as wide, too.', w: '[y_{sheep} | y_{you}] = [0.0200 mm | 0.0800 mm] = 0.250' }
      ],
      after: [
        { say: 'Everything else stays the same, the laser and the wall.', w: '"same laser, same wall"', fine: 'No, that line is right. Only the hair is new.' },
        { say: 'A quarter of 1.6 centimeters is 0.4 centimeters.', box: 'y_{sheep} = 0.250 * 1.60 cm = 0.400 cm' },
        { say: 'A thinner hair throws a smaller shadow. That sounds so reasonable.', note: '"a smaller shadow?"' }
      ],
      hint: 'What does light do behind a very narrow slit? A hair does the same.',
      caught: 'Well done. That is exactly the line.',
      fix: [
        ['[y_{sheep} | y_{you}] = [0.0800 mm | 0.0200 mm]', 'Right. The thickness is in the bottom of the rule. So with a thinner hair, the pattern gets wider.'],
        ['[y_{sheep} | y_{you}] = 1', 'Then every hair would give the same pattern. And no laser could measure a hair.'],
        ['[y_{sheep} | y_{you}] = ([0.0800 mm | 0.0200 mm])^2', 'There is no square in this rule. The thickness counts only once.']
      ],
      right: [
        { say: 'This is the rule. The wavelength, times the distance to the wall, divided by the thickness of the hair.', w: 'y = [#l L | D]', c: 'b' },
        { say: 'So a quarter of the thickness means 4 times the width. That is 6.4 centimeters.', box: 'y_{sheep} = 4.00 * 1.60 cm = 6.40 cm', face: 'open' },
        { say: 'A shadow would get smaller. But light is a wave. The thinner the hair, the more the light spreads.', draw: 'wide', note: '"thinner hair, wider pattern"' }
      ],
      check: ['Top or bottom of the fraction?', 'Look where the quantity is in the rule. When it is on top, more gives more. When it is in the bottom, more gives less.'],
      tell: { model: 'The professor made the pattern narrower for the thinner hair. But light spreads more behind a thinner hair, so the pattern gets 4 times as wide. I would look at the rule first: the thickness is at the bottom, so less gives more.',
        keys: ['Light spreads more behind a thinner hair, so the pattern gets wider', 'A way to notice it, for example checking where the thickness is in the rule'] } },

    { id: 'monster', level: 2, title: 'A night-light for a monster',
      ask: 'The night-light of a little monster has two polarizing sheets, one behind the other. At first their axes point in the same direction, and all the light from the first sheet gets through the second one, too. Then you turn the second sheet by 60.0\u00b0. What percentage of this light still gets through?',
      sketch: { w: 400, h: 208, still: 5,
        room: p => { p.l(8, 198, 392, 198, 1.2).r4(28, 142, 84, 56, 1.3).l(28, 162, 112, 162, .8).dot(70, 152, 2.4).l(58, 141, 82, 141, 1.8).l(70, 141, 70, 128, 1.6).l(140, 198, 140, 84, 2).l(391, 198, 391, 124, 2).l(140, 164, 391, 164, 1.4).cv([[144, 162], [142, 144], [158, 134], [194, 134], [213, 140], [215, 162]], false, 1.1); },
        night: p => { p.r4(300, 16, 74, 58, 1.2).l(337, 16, 337, 74, .8).l(300, 45, 374, 45, .8).c('o').cv([[320, 23], [310, 28], [310, 37], [320, 41], [314, 34], [315, 28], [320, 23]], false, 1).c('s'); [[357, 31], [322, 60]].forEach(([x, y]) => p.l(x - 3.5, y, x + 3.5, y, .8).l(x, y - 3.5, x, y + 3.5, .8)); p.c('r'); [[244, 144], [278, 136], [308, 150], [342, 139], [370, 152]].forEach(([x, y]) => p.o(x, y, 4, .9)); p.c('k'); },
        lamp: (p, t) => {
          const z = t % 10, a = PI / 3 * soft((z - 1.2) / 2.4) * soft((9.4 - z) / 1.8), b = Math.cos(a) ** 2, X = 70, Y = 88, R = 38;
          p.c('k').o(X, Y, R, 1.7); only(p, (x, y) => Math.hypot(x - X, y - Y) < R - 4, q => { q.c('s'); for (let k = -3; k <= 3; k++) q.l(X + k * 10, Y - R, X + k * 10, Y + R, .6); }); p.at(X, Y, q => { only(q, (x, y) => Math.hypot(x, y) < R - 4, g => { g.c('b'); for (let k = -3; k <= 2; k++) g.l(k * 10 + 5, -R, k * 10 + 5, R, .9); }); q.c('b').l(0, -R, 0, -R - 11, 2.2).dot(0, -R - 12, 3.6); }, a);
          p.c('o'); for (let i = 0; i < 9; i++) { const u = -PI * 1.12 + i * PI * 1.24 / 8, c = Math.cos(u), s = Math.sin(u), r = 54; p.l(X + r * c, Y + r * s, X + (r + 2 + 10 * b) * c, Y + (r + 2 + 10 * b) * s, .5 + 1.1 * b); } p.c('k');
        },
        monster: (p, t) => p.at(8, 0, m => {
          const z = t % 10, a = PI / 3 * soft((z - 1.2) / 2.4) * soft((9.4 - z) / 1.8), c = soft((1 - Math.cos(a) ** 2) / .7), up = 1.2 * Math.sin(t * 1.5), q = [];
          m.c('v'); for (let i = 0; i < 34; i++) { const u = i * TAU / 34, k = i % 2 ? 31 : 27; q.push([178 + k * Math.cos(u), 112 + k * .95 * Math.sin(u)]); } m.cv(q, true, 1.3);
          m.c('o').cv([[162, 88], [156, 78], [158, 66], [164, 76], [171, 84]], false, 1.2).cv([[186, 84], [193, 76], [199, 66], [201, 78], [195, 88]], false, 1.2).c('k');
          /* the eye gets tired when the light gets weaker */
          if (c > .86) m.arc(178, 103, 12, .35, PI - .35, 1.4).l(170, 114, 168, 118, .8).l(178, 116, 178, 120, .8).l(186, 114, 188, 118, .8); else { only(m, (x, y) => y > 93 + 20 * c, g => g.o(178, 105, 12.5, 1.2).dot(174, 106, 4.6)); if (c > .06) m.l(166 + 2 * Math.abs(c - .5), 93 + 20 * c, 190 - 2 * Math.abs(c - .5), 93 + 20 * c, 1.2); }
          m.arc(178, 121, 8, .3, PI - .3, 1).pl([[173, 128], [175, 132], [177, 129]], false, .8);
          m.c('b').cv([[204, 162], [206, 144 - up * .4], [224, 128 - up], [264, 122 - up], [320, 124 - up * .6], [366, 134], [382, 146]], false, 1.5);
          m.c('v').cv([[200, 142 - up * .4], [208, 134 - up * .4], [218, 136 - up * .6], [218, 144 - up * .5], [206, 148 - up * .4], [200, 142 - up * .4]]).c('k');
        }),
        angle: p => { p.c('s').dash(70, 88, 70 + 58 * Math.sin(PI / 3), 88 - 58 * Math.cos(PI / 3), 9).c('b').t('60.0#o', 126, 40, { s: 17 }).c('k'); },
        sleep: (p, t) => { p.c('v'); [[230, 92, 17], [248, 74, 21], [268, 54, 26]].forEach(([x, y, s], i) => p.t('"z"', x + 2 * Math.sin(t * 1.4 + i), y - 3 * Math.sin(t * 1.1 + i * .8), { s })); p.c('k'); } },
      steps: [
        { say: 'This little monster is afraid of the dark. Its night-light has two polarizing sheets. When you turn one of them, it gets darker.', draw: ['room', 'lamp', 'monster'] },
        { say: 'At first, all the light from the first sheet gets through the second one. Then you turn the second one by 60 degrees.', given: ['"at first:" 100%', '"then:" #t = 60.0#o'], draw: ['angle', 'night'] },
        { say: 'The electric field of the light swings, and the sheet lets only the part along its axis through. The cosine of 60 degrees is one half.', w: 'E = E_0 cos 60.0#o = 0.500 E_0', fine: 'No, that line is right. Only the part of the field along the axis gets through.' },
        { say: 'Half of the field gets through. So the intensity is half as big, too.', w: 'I = 0.500 I_0' }
      ],
      after: [
        { say: 'That is 50 percent. The night-light is still half as bright as before.', box: '[I | I_0] = 0.500 = 50.0%' },
        { say: 'The monster says that it looks much darker. But monsters do not know much about physics.', note: '"the monster does not agree"' }
      ],
      hint: 'What happens to the energy of a wave when it swings half as far?',
      caught: 'Somebody did the reading. This is the line.',
      fix: [
        ['I = (0.500)^2 I_0', 'Right. The intensity goes with the square of the field.'],
        ['I = 2 (0.500) I_0', 'That is all the light again. But when you turn the sheet, it gets darker.'],
        ['I = sqrt{0.500} I_0', 'The root leads from the intensity back to the field. We go the other way.']
      ],
      right: [
        { say: 'One half times one half is one quarter.', w: 'I = (0.500)^2 I_0 = 0.250 I_0' },
        { say: 'So only 25 percent of the light gets through. The monster was right. And now it can sleep.', box: '[I | I_0] = 0.250 = 25.0%', face: 'open', draw: 'sleep' },
        { say: 'In the rule for the brightness, the cosine is squared. The cosine alone is for the field.', note: 'I = I_0 cos^2 #t' }
      ],
      check: ['Field or brightness?', 'Half of the field is only a quarter of the brightness. When you go from one to the other, think of the square.'],
      tell: { model: 'One half was right for the field, but not for the intensity. The intensity depends on the field squared, and one half squared is only one quarter. Next to every number, I would write whether it belongs to the field or to the intensity.',
        keys: ['The intensity goes with the square of the field, so half becomes a quarter', 'A way to notice it, for example marking each number as field or intensity'] } },

    { id: 'unicorn', level: 2, title: 'A rainbow for a unicorn',
      ask: 'A unicorn wants a rainbow. White light falls straight onto a grating with 800 lines in every millimeter. How many degrees away from straight ahead is the red light (650 nm) of the first rainbow?',
      sketch: { w: 400, h: 212, still: 1,
        unicorn: (p, t) => {
          p.c('g').l(8, 202, 392, 202, 1.3).c('k');
          const w = Math.sin(t * 1.7), y = 200; p.at(84, y, z => {
            z.pl([[12, -46], [14, -2], [22, -2], [24, -52]], false, 1.2).pl([[-2, -44], [-1, -2], [7, -2], [8, -44]], false, 1.2).pl([[-30, -44], [-33, -24], [-31, -2], [-23, -2], [-24, -24], [-18, -42]], false, 1.2).pl([[-45, -54], [-46, -26], [-46, -2], [-38, -2], [-37, -26], [-32, -44]], false, 1.2);
            z.cv([[60, -98], [57, -107], [45, -122], [35, -126], [22, -116], [10, -96], [-8, -84], [-28, -84], [-43, -76], [-47, -58], [-42, -46], [-22, -40], [4, -42], [20, -50], [27, -66], [32, -84], [43, -90], [54, -89], [60, -98]], false, 1.4);
            z.cv([[33, -126], [33, -139], [41, -127]], false, 1.2).c('o').pl([[43, -124], [66, -152], [50, -118]], false, 1.3).l(47.5, -129, 53, -123, .8).l(53, -136, 57.5, -130, .8).c('k');
            if (blink(t, 4.6, 2)) z.l(41, -109, 47, -108, 1.1); else z.dot(44, -109, 2.6); z.l(46, -113, 49, -115.5, .7).l(43, -114, 44.5, -117, .7).dot(55.5, -101, 1.1).cv([[57, -94], [51, -93], [48, -96.5]], false, .8);
            z.c('v'); [[0, 0], [5, 3], [10, 5]].forEach(([a, b]) => z.cv([[34 - a * 1.6, -127 + a * .9], [22 - a, -128 + a * 1.2 + w], [18 - a * .7, -112 + b + w * 1.5], [6 - a * .2, -104 + b * 2.4 + w * 2], [8 - a, -88 + b * 2 + w * 2]], false, 1.1)); [[0, 0], [4, 6]].forEach(([a, b]) => z.cv([[-46, -70 + a], [-60 - a, -72 + b], [-68 - a + w * 2, -52 + b], [-62 + a + w * 4, -34], [-70 + w * 6, -16 + b]], false, 1.2)); z.c('k'); });
        },
        lamp: p => { p.r4(168, 96, 34, 18, 1.4).pl([[202, 98], [212, 93], [212, 117], [202, 112]], false, 1.4).l(184, 114, 184, 200, 1.3).l(173, 200, 195, 200, 1.6); p.l(238, 72, 238, 138, 2).l(238, 138, 238, 200, 1.3).l(227, 200, 249, 200, 1.6).c('s'); for (let y = 76; y < 137; y += 5) p.l(238, y, 243, y, .6); p.c('k').l(378, 8, 378, 201, 1.8).l(386, 12, 386, 201, .8); },
        light: (p, t) => { p.c('s').l(214, 105, 234, 105, 1.1).l(246, 105, 374, 105, 1.1); for (let k = (t * 44) % 26; k < 156; k += 26) if (Math.abs(216 + k - 238) > 6) p.dot(216 + k, 105, 2); p.c('k'); },
        rainbow: p => { [['v', 400], ['b', 450], ['g', 530], ['o', 610], ['r', 650]].forEach(([c, n]) => { const a = Math.asin(n / 1250), y = 138 * Math.tan(a); p.c(c); p.pl([[374, 105 + y], [240, 105], [374, 105 - y]], false, .8); [-1, 1].forEach(s => p.l(377, 105 + s * y - 2.6, 377, 105 + s * y + 2.6, 2.4)); }); const a = Math.asin(.52); p.c('k').arc(238, 105, 62, 0, -a, 1).t('31.3#o', 306, 89, { s: 16 }); } },
      steps: [
        { say: 'Every unicorn needs a rainbow. This one has a lamp with white light, and a grating. At what angle does the red light appear?', draw: ['unicorn', 'lamp', 'light'] },
        { say: 'The grating has 800 lines in every millimeter. The red light has a wavelength of 650 nanometers. For the first rainbow, m is 1.', given: ['"800 lines in every millimeter"', '#l = 650 nm', 'm = 1'] },
        { say: 'This is the rule of the grating. d is the distance from one line to the next.', w: 'd sin #t = m #l', c: 'b', fine: 'No, that line is right. At this angle, the light from all the lines is in step.' },
        { say: 'There are 800 lines. So from one line to the next, it is 1 divided by 800. That is 0.00125 meters.', w: 'd = [1 m | 800] = 0.00125 m' }
      ],
      after: [
        { say: 'Now I divide the wavelength by d. The sine of theta is 0.00052.', w: 'sin #t = [650 * 10^{-9} m | 0.00125 m] = 0.000520' },
        { say: 'And the angle is 0.0298 degrees.', box: '#t = sin^{-1} 0.000520 = 0.0298#o' },
        { say: 'On a wall 1 meter away, the red light is half a millimeter from the middle. That is a rainbow for ants.', note: '"a rainbow for ants"' }
      ],
      hint: 'How far apart are the lines of my grating? Compare that with a ruler.',
      caught: 'That is the line. I should have checked it.',
      fix: [
        ['d = [1 mm | 800]', 'Right. The 800 lines share one millimeter, not a whole meter.'],
        ['d = [1 cm | 800]', '800 lines are in one millimeter. A centimeter has 10 times as many.'],
        ['d = 800 mm', 'Then the lines would be 80 centimeters apart. That is a fence.']
      ],
      right: [
        { say: '1 millimeter divided by 800 is 1.25 millionths of a meter.', w: 'd = [1 mm | 800] = 1.25 * 10^{-6} m' },
        { say: 'Now the sine of theta is 0.52.', w: 'sin #t = [650 * 10^{-9} m | 1.25 * 10^{-6} m] = 0.520' },
        { say: 'So the red light appears at 31.3 degrees.', box: '#t = sin^{-1} 0.520 = 31.3#o', face: 'open' },
        { say: 'Now the unicorn has its rainbow. With my mistake, the lines would be more than a millimeter apart. That is a comb, not a grating.', draw: 'rainbow', note: '"1.25 mm apart: a comb"' }
      ],
      check: ['800 lines in what?', 'When a number belongs to a length, write down to which one. Then divide this length by the number.'],
      tell: { model: 'The professor divided a whole meter by 800. But the 800 lines are in one millimeter, so the distance between two lines is a thousand times smaller. I would look at a ruler and see that 1.25 mm from line to line is far too much.',
        keys: ['The 800 lines share one millimeter, so *d* is 1 mm divided by 800', 'A way to notice it, for example comparing the distance between the lines with a ruler'] } },

    { id: 'confetti', level: 3, title: 'Confetti in green light',
      ask: 'At a party, confetti falls through green light with a wavelength of 540 nm in air. It is made of a thin clear film (*n* = 1.50), with air on both sides. The light falls straight onto a piece. How thin can the film be and still throw back this light as strongly as possible?',
      sketch: { w: 400, h: 208, still: 1.3,
        party: (p, t) => {
          p.l(8, 198, 392, 198, 1.3).at(28, 24, z => z.r4(-17, -10, 26, 20, 1.4).pl([[9, -10], [17, -14], [17, 14], [9, 10]], false, 1.4), .72); p.c('g').l(50, 30, 248, 58, .5).l(32, 48, 62, 195, .5).c('k');
          [[92, 104, 1, 0], [196, 92, -1, 1.7]].forEach(([x, h, d, k]) => { const u = Math.sin(t * 3.2 + k), y = 197 - 5 * Math.abs(u); p.man(x, y, h, { face: d, arms: [-112 - 15 * u, 112 - 15 * u], step: .5 + .35 * u }); p.c(d > 0 ? 'r' : 'v').pl([[x - h * .1, y - h * .965], [x + 2 * d, y - h * 1.2], [x + h * .1, y - h * .965]], true, 1.1).dot(x + 2 * d, y - h * 1.225, 2.6).c('k'); });
          /* a piece shines when its flat side meets the light */
          for (let i = 0; i < 17; i++) { const v = 13 + 5 * Math.sin(i * 7.3), y = (i * 47.7 + t * v) % 178 + 8, x = 62 + (i * 61.3) % 184 + 6 * Math.sin(t * 1.1 + i * 2), a = i * 1.9 + t * (1.2 + .25 * Math.sin(i * 3.1)), k = Math.cos(a), b = Math.atan2(y - 24, x - 28), lit = Math.abs(k) > .72 && b > .15 && b < 1.36; p.at(x, y, z => { z.c(lit ? 'g' : 's').pl([[-5, -3.4 * k], [3, -5.2 * k], [5, 3.4 * k], [-3, 5.2 * k]], true, lit ? 1.4 : .7); if (lit) z.l(-1.5, -2 * k, 1.5, 2 * k, 1.2); }, i * .9 + .3 * Math.sin(t + i)); } p.c('k');
        },
        zoom: p => { p.c('s').dash(252, 92, 278, 78, 8).dash(252, 98, 278, 132, 8).c('k').l(278, 82, 392, 82, 1.4).l(278, 128, 392, 128, 1.4).c('g').a(294, 26, 312, 80, { w: 1.1, h: 8 }).a(312, 80, 330, 26, { w: 1.1, h: 8 }).l(312, 83, 323, 126, 1).l(323, 126, 334, 84, 1).a(334, 81, 352, 26, { w: 1.1, h: 8 }).c('k').t('1', 326, 15, { s: 18, a: 'center' }).t('2', 357, 15, { s: 18, a: 'center' }).t('"air"', 278, 66, { s: 16 }).t('"film"', 280, 106, { s: 16 }).t('"air"', 278, 145, { s: 16 }).c('b').a(376, 84, 376, 126, { w: .9, h: 7, both: 1 }).t('t', 362, 105, { s: 19 }).c('k'); },
        turned: p => { p.c('r').dot(312, 81, 4.6).t('"wave 1: turned"', 335, 170, { s: 17, a: 'center' }).c('k'); } },
      steps: [
        { say: 'This confetti is a clear film, but in green light it shines. The thinner it is, the longer it floats. How thin can it be, and still shine brightly?', draw: 'party' },
        { say: 'The film has an index of refraction of 1.5. And in air, the green light has a wavelength of 540 nanometers.', given: ['n = 1.50', '#l = 540 nm'], draw: 'zoom' },
        { say: 'In the film, the waves are shorter. 540 divided by 1.5 is 360 nanometers.', w: '#l_n = [#l | n] = [540 nm | 1.50] = 360 nm', fine: 'No, that line is right. Light is slower in the film, so its waves are shorter.' },
        { say: 'Wave 1 bounces off the front. Wave 2 goes in, bounces off the back and comes out again. So its path is longer by 2 times t.', w: '"longer path" = 2 t', fine: 'No, that line is right. Wave 2 goes through the film twice, in and out.' },
        { say: 'The light is strongest when the two waves come out in step. So the path has to be longer by one whole wave.', w: '2 t = #l_n' }
      ],
      after: [
        { say: 'Half of 360 is 180. So the film is 180 nanometers thick.', box: 't = [360 nm | 2] = 180 nm' },
        { say: 'I have tried it. In green light, this confetti stays completely dark. But my calculation is so beautiful.', note: '"dark, but beautiful"' }
      ],
      hint: 'What happens to a wave when it bounces off something with a larger n?',
      caught: 'I can see that you studied. That line is wrong.',
      fix: [
        ['2 t = [#l_n | 2]', 'Right. Wave 1 comes back upside down, and wave 2 does not. So a path of half a wave puts them in step.'],
        ['2 t = [#l_n | 4]', 'That is good for t, a quarter of a wave. But the light goes in and out again.'],
        ['2 t = 0', 'A film without any thickness? That is air.']
      ],
      right: [
        { say: 'Half of 360 is 180. That is the whole path in the film.', w: '2 t = [360 nm | 2] = 180 nm', draw: 'turned' },
        { say: 'And the film is half as thick, 90 nanometers.', box: 't = [180 nm | 2] = 90.0 nm', face: 'open' },
        { say: 'Now I know why my confetti stayed dark. At 180 nanometers, the two waves cancel.', note: '"180 nm: dark,   90 nm: bright"' }
      ],
      check: ['Is one of the waves turned?', 'A wave that bounces off a larger n comes back upside down. That counts as half a wave. So count the turns first.'],
      tell: { model: 'Only one of the two waves comes back upside down, and that already counts as half a wave. So the longer path has to add only the other half, not a whole wave. At every surface, I would check whether the wave comes back upside down.',
        keys: ['Only one wave comes back upside down, so the extra path is half a wave', 'A way to notice it, for example checking which waves come back upside down'] } }
  ];
})();
