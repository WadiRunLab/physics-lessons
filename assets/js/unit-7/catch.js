/* Unit 7, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const { PI, sin, cos } = Math, lim = (v, a, b) => Math.max(a, Math.min(b, v)), slow = u => .5 - .5 * cos(PI * lim(u, 0, 1));

  /* a hose, a neck: both sides of a middle line. r: half of the thickness at each point */
  const tube = (p, m, r, w) => { const at = s => m.map(([x, y], i) => { const a = m[Math.max(0, i - 1)], b = m[Math.min(m.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - s * r[i] * (b[1] - a[1]) / n, y + s * r[i] * (b[0] - a[0]) / n]; }); return p.cv(at(1), false, w).cv(at(-1), false, w); };
  /* a penguin that stands at 0,0. a: angle of the right flipper */
  const penguin = (z, a) => { z.cv([[0, -54], [-10, -49], [-12, -38], [-18, -21], [-14, -4], [0, -1], [14, -4], [18, -21], [12, -38], [10, -49], [0, -54]], false, 1.5).cv([[-5, -38], [-10, -22], [-8, -7], [0, -5], [8, -7], [10, -22], [5, -38], [0, -41], [-5, -38]], false, .7).dot(-4, -46, 1.5).dot(4, -46, 1.5).cv([[-13, -36], [-22, -24], [-21, -15]], false, 1.4).at(13, -36, q => q.cv([[0, 0], [9, 12], [8, 21]], false, 1.4), a).c('o').pl([[-3, -42.5], [3, -42.5], [0, -37.5]], true, .9).l(-9, 0, -2, 0, 1.6).l(2, 0, 9, 0, 1.6).c('k'); };
  /* a crocodile that lies at 0,0 and looks to the left. a: how far the tail is up */
  const croc = (z, a) => { z.c('g').cv([[-62, -9], [-60, -15], [-46, -15], [-33, -18], [-26, -28], [-15, -28], [-9, -21], [6, -25], [26, -25], [44, -17], [58, -11], [70, -13 - a], [79, -25 - a]]).cv([[79, -25 - a], [76, -9 - a], [62, -1], [42, 0], [6, 0], [-14, -1], [-36, -2], [-57, -3], [-62, -9]]).pl([[-5, -22], [1, -30], [6, -25], [12, -33], [18, -26], [24, -32], [29, -25], [35, -28], [40, -19]], false, .9).cv([[-6, -5], [-10, 1], [-17, 1]], false, 1.2).cv([[30, -5], [27, 1], [20, 1]], false, 1.2).c('k').cv([[-60, -9], [-44, -9], [-30, -8], [-20, -12]], false, .9).pl([[-54, -9], [-52, -5.5], [-50, -9]], false, .7).pl([[-45, -9], [-43, -5.5], [-41, -9]], false, .7).dot(-57, -14, .9).l(-30, -23.5, -10, -23.5, 1).el(-25, -21.5, 3.6, 2.6, 2.2).el(-15.5, -21.5, 3.6, 2.6, 2.2); };

  L.catches['unit-7'] = [
    { id: 'flamingo', level: 1, title: 'The flamingo in the sun',
      ask: 'In the morning, a rubber flamingo for the pool holds 120 L of air at 15.0 \u00b0C. Then the sun warms the air to 30.0 \u00b0C. The rubber gives way easily, so the pressure stays the same. No air gets out. What is the volume then?',
      sketch: { w: 400, h: 208, still: 4, pool: p => { p.sun(40, 34, 13).l(8, 128, 46, 128, 1.5).l(46, 128, 46, 200, 1.4).l(332, 128, 392, 128, 1.5).l(332, 128, 332, 200, 1.4).l(46, 200, 332, 200, 1.4).c('s').w(.8).l(312, 200, 312, 118).l(296, 200, 296, 118).cv([[312, 118], [314, 108], [326, 108], [330, 126]]).cv([[296, 118], [299, 101], [324, 100], [338, 126]]).l(296, 164, 312, 164).l(296, 180, 312, 180).w(1).c('k'); },
        bird: (p, t) => { p.at(176, 150 + 2.4 * sin(t * 1.5), z => { z.c('r').cv([[-74, 0], [-70, -16], [-44, -24], [0, -26], [44, -24], [70, -16], [74, 0], [66, 14], [30, 21], [-30, 21], [-66, 14], [-74, 0]], false, 1.2).cv([[-34, -17], [-20, -11], [8, -10], [38, -12], [48, -18]], false, .9).cv([[66, -18], [78, -34], [90, -38], [84, -26], [93, -24], [82, -14], [74, -4]], false, 1.1).cv([[-18, 2], [2, -4], [26, -2], [42, 6], [22, 9], [30, 14], [8, 13]], false, .9); tube(z, [[-56, -14], [-68, -36], [-62, -62], [-48, -80], [-52, -98], [-66, -102]], [11, 9, 7.5, 7, 7, 8], 1.2); z.cv([[-64, -110], [-75, -115], [-87, -110], [-91, -99], [-84, -90], [-68, -94]], false, 1.2).c('k').cv([[-90, -105], [-101, -101], [-108, -90], [-106, -80]], false, 1.1).cv([[-88, -93], [-96, -93], [-101, -88], [-106, -80]], false, 1.1).cv([[-107, -93], [-107.4, -88], [-105.6, -83]], false, 2.8).cv([[-104, -88], [-104.6, -85]], false, 2.4).l(-88, -105, -60, -104, 1.2).cv([[-86, -104], [-85, -98], [-79, -96.6], [-73.6, -99], [-73, -104], [-86, -104]], false, 1.8).cv([[-83, -101], [-79, -100], [-76, -101]], false, 3.4); }, .03 * sin(t * 1.1)); },
        water: (p, t) => { p.c('b').wave(48, 330, 152, 2.6, 34, -t * 1.6).wave(60, 318, 172, 1.8, 40, -t * 1.2 + 1, .7).c('k'); },
        thermo: (p, t) => { p.thermo(368, 127, 114, .3 + .45 * (t ? slow((t % 10) / 3.6) - slow((t % 10 - 6.2) / 3) : 0)); },
        marks: p => { p.l(352, 85, 361, 85).l(352, 47.5, 361, 47.5).t('15.0 #oC', 347, 85, { a: 'right', s: 16 }).c('r').t('30.0 #oC', 347, 48, { a: 'right', s: 16 }).c('k'); } },
      steps: [
        { say: 'A rubber flamingo floats in a pool, and the sun warms the air in it. What is its volume then?', draw: ['pool', 'bird', 'water', 'thermo'] },
        { say: 'In the morning, it holds 120 liters at 15 degrees Celsius. At noon, the air is at 30. The rubber gives way, so the pressure stays the same.', given: ['V_1 = 120 L', 'T_1 = 15.0 #oC', 'T_2 = 30.0 #oC'], draw: 'marks' },
        { say: 'At a steady pressure, the volume grows in step with the temperature.', w: '[V_2 | V_1] = [T_2 | T_1]', c: 'b', fine: 'No, that line is right. The law holds here, because no air gets out and the pressure stays the same.' },
        { say: '30 degrees is twice as warm as 15.', w: '[T_2 | T_1] = [30.0 #oC | 15.0 #oC] = 2.00' }
      ],
      after: [
        { say: 'So the volume is twice as big, too. That is 240 liters.', box: 'V_2 = 2.00 * 120 L = 240 L' },
        { say: 'The flamingo is now twice as big as this morning. I need a bigger pool.', note: '"I need a bigger pool"' }
      ],
      hint: 'Would 2 degrees be twice as warm as 1 degree?',
      caught: 'I almost got away with it. Almost.',
      fix: [
        ['[T_2 | T_1] = [303 K | 288 K]', 'Right. A gas law counts from absolute zero. So I need kelvins.'],
        ['[T_2 | T_1] = [15.0 #oC | 30.0 #oC]', 'That is upside down. Then the flamingo would shrink in the sun.'],
        ['[T_2 | T_1] = [86.0 #oF | 59.0 #oF]', 'Fahrenheit has the same problem. Its zero is not absolute zero.']
      ],
      right: [
        { say: 'For that, I add 273 to both temperatures. Counted from absolute zero, the air is only 5 percent warmer.', w: '[T_2 | T_1] = [303 K | 288 K] = 1.05' },
        { say: '1.05 times 120 is 126. So the volume is 126 liters.', box: 'V_2 = 1.05 * 120 L = 126 L', face: 'open' },
        { say: 'With degrees Celsius, the flamingo would be completely flat at zero degrees, although no air got out. So in every gas law, use kelvins.', note: '"at" 0 #oC", it is still a flamingo"' }
      ],
      check: ['Kelvins in every gas law', 'A gas law counts from absolute zero. So first add 273 to every temperature in degrees Celsius.'],
      tell: { model: 'The professor used degrees Celsius, but they do not start at absolute zero. A gas law needs kelvins, and then the volume grows by only 5 percent and does not double. I would change every temperature to kelvins before I do anything else.',
        keys: ['A gas law needs kelvins, because they start at absolute zero', 'A way to notice it, for example changing every temperature to kelvins first'] } },

    { id: 'pogo', level: 2, title: 'The pogo stick full of air',
      ask: 'A pogo stick has a cylinder full of air instead of a spring. When you land, you do 80.0 J of work on the air. At the same time, 5.00 J of heat goes out of the air. By how much does the internal energy of the air change?',
      sketch: (() => {
        /* one hop: in the air, then on the ground. up: height of the hop, in: how far the air is squeezed, from 0 to 1 */
        const fold = u => 1 - Math.abs(((u % 2) + 2) % 2 - 1), hop = t => { const k = t % 1.9; return k < .62 ? { up: 0, in: sin(PI * k / .62) } : { up: 4 * (k - .62) / 1.28 * (1 - (k - .62) / 1.28), in: 0 }; };
        return { w: 400, h: 214, still: .3, ground: p => { p.ground(8, 196, 198); },
          stick: (p, t) => { const q = hop(t), y = 164 - 50 * q.up + 19 * q.in, f = q.up ? y + 34 : 198; p.r4(120, y - 50, 9, 60, 1.1).l(124.5, y + 10, 124.5, f - 5, 1.6).r4(120, f - 5, 9, 5, 1.6).l(98, y + 1, 129, y + 1, 2).l(118, y - 50, 131, y - 50, 1.8).man(104, y, 94, { arms: [40, 43], step: .3 }).dot(125, y - 47, 3); },
          zoom: (p, t) => { const q = hop(t), y = 142 - 62 * q.in, h = 164 - 50 * q.up + 19 * q.in; p.c('s').l(131, h - 50, 253, 25, .7).l(131, h + 9, 253, 177, .7).c('k').pl([[256, 176], [256, 26], [332, 26], [332, 176]], false, 1.5).l(258, y, 330, y, 2).l(258, y + 8, 330, y + 8, 1.1).l(294, y + 9, 294, 194, 1.8).c('b'); for (let i = 0; i < 15; i++) p.dot(265 + 58 * fold(1 + i * 1.5098 + t * (.5 + .4 * (i * .37 % 1)) * (i % 2 ? 1 : -1)), 35 + (y - 45) * fold(1 + i * 1.1397 + t * (.45 + .4 * (i * .53 % 1)) * (i % 3 ? 1 : -1)), 2); p.c('k'); },
          names: p => { p.c('b').a(275, 204, 275, 158, { w: 1.5 }).t('80.0 J', 262, 198, { a: 'right', s: 18 }).c('r').a(318, 56, 364, 56, { w: 1.5 }).t('5.00 J', 368, 38, { a: 'center', s: 18 }).c('k'); } };
      })(),
      steps: [
        { say: 'This pogo stick has air in it instead of a spring. You land on it and squeeze the air. By how much does the internal energy of the air change?', draw: ['ground', 'stick', 'zoom'] },
        { say: 'You do 80 joules of work on the air. At the same time, 5 joules of heat goes out into the metal.', given: ['"work on the air:" 80.0 J', '"heat out of the air:" 5.00 J'], draw: 'names' },
        { say: 'The first law. Delta U is the heat Q that comes in, minus the work W that the air does.', w: '#DU = Q - W', c: 'b', fine: 'No, that line is right. It is the first law of thermodynamics, with the letters as I explained them.' },
        { say: 'The heat goes out of the air. So Q is minus 5 joules.', w: 'Q = -5.00 J', fine: 'No, that line is right. Q is only positive when heat comes in.' },
        { say: 'The work goes into the air. So W is plus 80 joules.', w: 'W = +80.0 J' }
      ],
      after: [
        { say: 'Minus 5 minus 80 is minus 85. So the air loses 85 joules.', box: '#DU = -5.00 J - 80.0 J = -85.0 J' },
        { say: 'So the air gets colder every time you land. After an hour, you have a freezer.', note: '"a freezer with a handle"' }
      ],
      hint: 'When you land, who does the work, the air or you?',
      caught: 'That is the one. The point goes to you.',
      fix: [
        ['W = -80.0 J', 'Right. W is the work that the air does. Here you do work on the air, so W is negative.'],
        ['W = 0 J', 'Then the piston would not move at all. But you squeeze the air.'],
        ['W = 80.0 J - 5.00 J', 'The heat has its own letter, Q. It does not belong to the work.']
      ],
      right: [
        { say: 'Subtracting minus 80 is the same as adding 80. So the internal energy goes up by 75 joules.', box: '#DU = -5.00 J - (-80.0 J) = +75.0 J', face: 'open' },
        { say: '80 joules went in, and 5 went out. So there has to be more energy in the air than before, and it gets warmer. Count that first, then look at the signs.', note: '"80 J in, 5 J out"' }
      ],
      check: ['Who does the work?', 'In the first law, as we write it, W is the work that the gas does. When something squeezes the gas, W is negative.'],
      tell: { model: 'The work got the wrong sign. *W* stands for the work that the air does, but here I squeeze the air, so *W* is negative. Before I choose a sign, I would ask whether the gas expands or gets squeezed.',
        keys: ['The work is done on the air, not by the air, so *W* is negative', 'A way to notice it, for example asking whether the gas gets squeezed'] } },

    { id: 'zoo', level: 2, title: 'Penguins and crocodiles',
      ask: 'In a zoo, one machine cools the penguin house and heats the crocodile house. In every minute, it takes 300 kJ of heat out of the penguin house and uses 100 kJ of electric energy. Nothing gets lost on the way. How much heat does the crocodile house get in every minute?',
      sketch: { w: 400, h: 206, still: 1.2, rooms: p => { p.l(8, 190, 392, 190, 1.5).pl([[12, 190], [12, 44], [132, 44], [132, 190]]).pl([[252, 190], [252, 44], [390, 44], [390, 190]]).c('b').pl([[14, 172], [30, 166], [52, 174], [80, 167], [104, 173], [130, 168]], false, 1).l(24, 46, 27, 60, .9).l(27, 60, 31, 46, .9).l(58, 46, 60, 57, .9).l(60, 57, 64, 46, .9).l(108, 46, 111, 62, .9).l(111, 62, 115, 46, .9).c('k').cv([[349, 175], [347, 150], [352, 122], [348, 96]], false, 1.3).cv([[357, 178], [355, 150], [359, 122], [354, 96]], false, 1.3).c('g').cv([[351, 94], [334, 80], [312, 86], [306, 101]]).cv([[351, 94], [334, 92], [324, 102], [323, 115]]).cv([[351, 94], [366, 83], [380, 90], [384, 103]]).cv([[351, 94], [344, 72], [324, 63], [311, 67]]).cv([[351, 94], [358, 72], [374, 65], [384, 71]]).c('k'); },
        birds: (p, t) => { p.at(48, 186, z => penguin(z, -.5 - .5 * sin(t * 2.4)), .05 * sin(t * 1.7)).at(96, 187, z => penguin(z, -.1), .06 * sin(t * 2.1 + 1), .72); },
        croc: (p, t) => { p.at(312, 189, z => croc(z, 3 + 3 * sin(t * 1.5)), 0, .78); },
        machine: (p, t) => { p.r4(162, 104, 60, 60, 1.4).o(192, 134, 21); for (let i = 0; i < 4; i++) p.at(192, 134, z => z.cv([[0, 0], [8, -7], [17, -5]]).cv([[17, -5], [10, 2], [0, 0]], false, .7), t * 2.2 + i * PI / 2); p.dot(192, 134, 2.6).l(170, 164, 170, 190).l(214, 164, 214, 190); },
        flow: (p, t) => { const go = (x, y, X, Y, c, o) => { const u = (t * .5 + o) % 1, n = .42 + .58 * lim(u * 1.6, 0, 1); p.c(c).a(x + (X - x) * (n - .42), y + (Y - y) * (n - .42), x + (X - x) * n, y + (Y - y) * n, { w: 1.6, h: 9 }); }; go(118, 118, 158, 118, 'r', 0); go(226, 118, 272, 118, 'r', .3); go(192, 62, 192, 100, 'o', .6); p.c('o').cv([[192, 58], [192, 40], [180, 30]], false, 1).r4(170, 20, 12, 13, 1).l(164, 23, 170, 23, 1.2).l(164, 30, 170, 30, 1.2).c('k').r4(150, 16, 14, 21, 1.1).c('r').t('Q_c', 145, 99, { a: 'center', s: 18 }).t('Q_h', 238, 99, { a: 'center', s: 18 }).c('o').t('W', 206, 76, { s: 18 }).c('k'); } },
      steps: [
        { say: 'In this zoo, one machine cools the penguins and warms the crocodiles. How much heat do the crocodiles get?', draw: ['rooms', 'birds', 'croc', 'machine'] },
        { say: 'In every minute, the machine takes 300 kilojoules of heat out of the penguin house. And it uses 100 kilojoules of electric energy.', given: ['Q_c = 300 kJ', 'W = 100 kJ'], draw: 'flow' },
        { say: 'Energy never gets lost. What goes into the machine has to come out again.', w: '"energy in" = "energy out"', c: 'b', fine: 'No, that line is right. The machine cannot keep the energy for itself.' },
        { say: 'To run, the machine uses up 100 kilojoules. The rest of the heat goes to the crocodiles.', w: 'Q_h = Q_c - W', c: 'b' }
      ],
      after: [
        { say: '300 minus 100 is 200. So the crocodiles get 200 kilojoules.', box: 'Q_h = 300 kJ - 100 kJ = 200 kJ' },
        { say: '400 kilojoules go in, and 200 come out. The rest is a secret of the zoo.', note: '"400 kJ in, 200 kJ out"' }
      ],
      hint: 'What happens to the electric energy in the machine? Is it gone?',
      caught: 'Well, I tried. You found my mistake.',
      fix: [
        ['Q_h = Q_c + W', 'Right. The electric energy turns into heat, too. So it comes on top.'],
        ['Q_h = Q_c', 'Then the electric energy would be gone. But energy never gets lost.'],
        ['Q_h = W', 'Then the heat from the penguins would be gone. But it has to go somewhere.']
      ],
      right: [
        { say: '300 plus 100 is 400. So the crocodiles get 400 kilojoules in every minute.', box: 'Q_h = 300 kJ + 100 kJ = 400 kJ', face: 'open' },
        { say: 'The machine moves heat from the cold side to the warm side. And what it takes from the outlet ends up there, too. So count everything that goes in.', note: '"400 kJ in, 400 kJ out"' }
      ],
      check: ['Count what goes in', 'Energy never gets lost. What goes into a machine comes out again somewhere, or it is still inside.'],
      tell: { model: 'The electric energy does not disappear in the machine. It turns into heat and goes to the crocodiles, too, so the 100 kJ has to be added, not subtracted. I would list what goes in and what comes out, and compare the two sums.',
        keys: ['The electric energy also turns into heat, so it has to be added', 'A way to notice it, for example comparing what goes in with what comes out'] } },

    { id: 'basketball', level: 3, title: 'The air in a basketball',
      ask: 'A basketball has a volume of 7.10 L. A pressure gauge on the ball shows 55.0 kPa. The air in the ball is at 20.0 \u00b0C. The pressure of the air outside is 101 kPa. How many moles of air are in the ball?',
      /* the ball lies in front, the hoop is on the wall at the far end: a person of 1.75 m, a rim at 3.05 m */
      sketch: { w: 400, h: 208, still: 2.4, court: p => { p.l(8, 199, 392, 199, 1.5).c('s').l(8, 152, 30, 152, .9).l(138, 152, 392, 152, .9).c('k').r4(284, 8, 68, 39, 1).r4(307, 22, 22, 17, .7); },
        ball: p => { const s = (q, w) => p.cv(q.map(([a, b]) => [84 + (a - 98) * .825, 146 + (b - 130) * .825]), false, w); p.c('o').o(84, 146, 52, 1.5); s([[36, 122], [66, 134], [102, 136], [140, 128], [160, 118]]); s([[92, 68], [98, 100], [98, 150], [88, 192]]); s([[54, 86], [72, 106], [74, 144], [58, 178]]); s([[136, 80], [124, 106], [128, 148], [146, 170]]); p.c('k'); },
        net: (p, t) => { const e = 1.2 * sin(t * 1.3); p.c('s').w(.6); [[309, 312.5], [314, 315], [318, 318], [322, 321], [327, 323.5]].forEach(([a, b]) => p.cv([[a, 42], [(a + b) / 2 + e * .4, 50], [b + e, 58]])); p.cv([[310 + e * .3, 48], [318 + e * .3, 50.5], [326 + e * .3, 48]]).cv([[311.5 + e * .7, 54], [318 + e * .7, 56], [324.5 + e * .7, 54]]).w(1).c('r').el(318, 41, 9.5, 2.4, 1.2).c('k'); },
        gauge: (p, t) => { const v = t ? 55 * slow(t / 1.3) + .9 * sin(t * 7) * Math.exp(-Math.abs(t - 1.5) * .9) + .3 * sin(t * 3) : 55, A = u => PI * (1.2 - 1.4 * u / 100); p.l(84, 97, 84, 82, 1.7).l(78, 88, 90, 88, 1.8).o(84, 45, 37, 1.5); for (let i = 0; i <= 10; i++) { const a = A(i * 10), r = i % 5 ? 31.5 : 28; p.l(84 + 35 * cos(a), 45 - 35 * sin(a), 84 + r * cos(a), 45 - r * sin(a), .8); } p.t('0', 66, 60, { a: 'center', s: 16 }).t('100', 94, 61, { a: 'center', s: 16 }).c('r').l(84, 45, 84 + 25 * cos(A(v)), 45 - 25 * sin(A(v)), 1.7).dot(84, 45, 3).c('k'); },
        who: (p, t) => { const a = 116 + 10 * sin(t * 3.1); p.man(318, 155, 66, { arms: [-a, a] }); },
        names: p => { p.c('r').t('55.0 kPa', 130, 42, { s: 18 }).c('b').t('"outside: 101 kPa"', 150, 112, { s: 17 }).c('k'); } },
      steps: [
        { say: 'You put a pressure gauge on a basketball. How many moles of air are in the ball?', draw: ['court', 'net', 'ball', 'gauge', 'who'] },
        { say: 'The gauge shows 55 kilopascals. The ball has a volume of 7.1 liters, and its air is at 20 degrees Celsius. The pressure outside is 101 kilopascals.', given: ['"gauge:" 55.0 kPa', '"outside:" 101 kPa', 'V = 7.10 L', 'T = 20.0 #oC'], draw: 'names' },
        { say: 'I use the ideal gas law, and I want n, the number of moles.', w: 'P V = n R T "  so  " n = [P V | R T]', c: 'b', fine: 'No, that line is right. It is the ideal gas law, solved for n.' },
        { say: 'The temperature has to be in kelvins. 20 plus 273 is 293.', w: 'T = (20.0 + 273) K = 293 K', fine: 'No, that line is right. In kelvins, zero is absolute zero.' },
        { say: 'The volume has to be in cubic meters. One cubic meter is a thousand liters.', w: 'V = 7.10 L = 0.00710 m^3', fine: 'No, that line is right. I divided by a thousand.' },
        { say: 'And the pressure has to be in pascals. The gauge shows 55 kilopascals, so that is 55,000 pascals.', w: 'P = 55.0 kPa = 55,000 Pa' }
      ],
      after: [
        { say: 'I put everything in. The ball holds 0.16 moles of air.', box: 'n = [(55,000 Pa)(0.00710 m^3) | (8.31 J/(mol#.K))(293 K)] = 0.160 mol' },
        { say: 'An open bucket of the same size holds almost twice as much air. What a modest ball.', note: '"what a modest ball"' }
      ],
      hint: 'What does the gauge show when the ball is flat?',
      caught: 'Exactly. You do not believe everything that I write.',
      fix: [
        ['P = 55.0 kPa + 101 kPa', 'Right. The gauge only shows how much more pressure there is than outside.'],
        ['P = 101 kPa - 55.0 kPa', 'Then the pressure would be lower than outside. The ball would collapse.'],
        ['P = 101 kPa', 'That is the pressure of the air outside. With that, the ball would be flat.']
      ],
      right: [
        { say: 'Together, that is 156 kilopascals, or 156,000 pascals.', w: 'P = 55.0 kPa + 101 kPa = 156 kPa' },
        { say: 'Now the ball holds 0.455 moles of air. That is almost three times as much as before.', box: 'n = [(156,000 Pa)(0.00710 m^3) | (8.31 J/(mol#.K))(293 K)] = 0.455 mol', face: 'open' },
        { say: 'When the gauge shows zero, the ball is flat, but it is not empty. The air in it pushes as hard as the air outside.', note: '"gauge at 0: still 101 kPa inside"' }
      ],
      check: ['What does zero mean here?', 'A pressure gauge counts from the pressure of the air outside. For a gas law, add that pressure first.'],
      tell: { model: 'The professor put the gauge pressure into the gas law. But a gauge shows only how much higher the pressure is than outside, so the 101 kPa has to be added. When I see the word \u201cgauge\u201d in a problem, I would ask what zero on the gauge means.',
        keys: ['The gauge leaves out the outside pressure, so 101 kPa has to be added', 'A way to notice it, for example asking what zero on the gauge means'] } }
  ];
})();
