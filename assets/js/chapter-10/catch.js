/* Chapter 10, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, PI = Math.PI, TAU = 2 * PI, soft = u => u * u * (3 - 2 * u), ring = (p, x, y, r, w) => p.cv(Array.from({ length: 20 }, (_, i) => [x + r * Math.cos(i * TAU / 20), y + r * Math.sin(i * TAU / 20)]), true, w);

  /* a bent arrow around an axis that stands upright: from angle a to b, flat by k */
  const around = (p, x, y, r, k, a, b, w) => { const e = [x + Math.cos(b) * r, y + Math.sin(b) * r * k], d = Math.atan2(Math.cos(b) * k, -Math.sin(b)) + (b < a ? PI : 0); p.arc(x, y, r, a, b, w, r * k); p.pl([[e[0] - Math.cos(d - .5) * 10, e[1] - Math.sin(d - .5) * 10], e, [e[0] - Math.cos(d + .5) * 10, e[1] - Math.sin(d + .5) * 10]], false, w); };

  /* sits on the ground at 0,0 and looks to the right */
  const hamster = p => p.c('o').cv([[-30, -4], [-38, -19], [-36, -37], [-27, -52], [-14, -62], [-3, -72], [9, -82], [24, -84], [36, -77], [43, -65], [40, -56], [33, -49], [31, -40], [34, -26], [31, -11], [23, -2], [4, 0], [-17, 0], [-30, -4]]).o(7, -85, 7).arc(8, -84, 3.4, 2.4, 5.6, .7).cv([[22, -46], [13, -33], [12, -16], [18, -4]], false, .7).arc(27, -59, 8, .4, 2.6, .7).cv([[-33, -8], [-41, -9], [-44, -4]]).el(20, -2.6, 11, 3.8).cv([[17, -40], [27, -37], [37, -41]]).cv([[21, -34], [30, -32], [38, -36]]).c('k').dot(27, -70, 2.7).dot(43, -65, 2.3).cv([[41, -57], [36, -55], [33, -58]], false, .8).l(35, -61, 50, -64, .5).l(35, -59, 50, -57, .5).cv([[39, -47], [36, -40], [39, -32], [43, -40], [39, -47]], false, .9).l(39.5, -45, 39.5, -35, .5);

  /* the star shrinks to a tenth: its radius, and its angle, which follows from the angular momentum */
  const SR = t => t < 2 ? 1 : t < 7.4 ? 1 - .9 * soft((t - 2) / 5.4) : .1, ST = (() => { const a = [-.69]; for (let i = 1; i <= 480; i++) a.push(a[i - 1] + .36 * .02 / Math.pow(SR(i * .02), 2)); return a; })();

  /* the hill of the cheese, and the way down: each moment is worked out from the height that it has lost */
  const HY = x => 62 + 116 * soft(Math.max(0, Math.min(1, (x - 84) / 240))), HD = x => (HY(x + .5) - HY(x - .5)), RC = 20, WAY = (() => { const out = []; let x = 92, s = 0; for (let i = 0; i < 700 && x < 342; i++) { out.push([x, s]); const v = Math.sqrt(120 * (HY(x) - 62) + 30), q = Math.hypot(1, HD(x)); x += v * .02 / q; s += v * .02; } return out; })();
  const mouse = p => p.c('s').cv([[-12, 0], [-17, -10], [-13, -21], [-3, -27], [7, -31], [16, -27], [22, -19], [14, -14], [11, -7], [12, 0], [-12, 0]]).o(1, -33, 6.5).o(11, -34, 5.5).cv([[-13, -2], [-24, -1], [-28, -9], [-36, -8]]).cv([[7, -14], [13, -11], [18, -13]], false, .8).l(17, -19, 28, -22, .5).l(17, -18, 28, -16, .5).c('k').dot(13, -24, 1.9).dot(22, -19, 2);

  L.catches['chapter-10'] = [
    { id: 'hamster', level: 1, title: 'The empty hamster wheel',
      ask: 'A hamster jumps out of its wheel. At this moment, the wheel turns at 12.0 rad/s. It slows down steadily, and after 4.00 s it stops. How many turns does it still make?',
      sketch: { w: 400, h: 200, still: 1.1, table: p => { p.l(8, 184, 392, 184, 1.3).cv([[30, 170], [34, 183], [66, 183], [70, 170]]).el(50, 170, 20, 4).c('o'); [[42, 169], [50, 168], [57, 170], [47, 171]].forEach(([x, y]) => p.dot(x, y, 1.7)); p.c('k'); },
        wheel: (p, t) => { /* 12 rad/s at first, 4 s later it stands still: 24 rad, as on the board */ const X = 262, Y = 94, u = 4 * loop(t, 4, 2.6), k = 12 * u - 1.5 * u * u; p.c('s').l(X, Y, X - 46, 183, 1.4).l(X, Y, X + 46, 183, 1.4).c('b'); ring(p, X, Y, 74, 1.3); ring(p, X, Y, 66, .8); for (let i = 0; i < 12; i++) { const a = k + i * TAU / 12; p.l(X + 66 * Math.cos(a), Y + 66 * Math.sin(a), X + 74 * Math.cos(a), Y + 74 * Math.sin(a), .7); } for (let i = 0; i < 6; i++) { const a = k + i * TAU / 6; p.l(X + 6 * Math.cos(a), Y + 6 * Math.sin(a), X + 66 * Math.cos(a), Y + 66 * Math.sin(a), .8); } p.c('k').o(X, Y, 6, 1.2); },
        pet: q => q.at(128, 183, hamster).c('k'),
        rad: p => { p.c('r').arc(262, 94, 84, -.5, .5, 1.7).dash(262, 94, 262 + 84 * Math.cos(.5), 94 - 84 * Math.sin(.5)).dash(262, 94, 262 + 84 * Math.cos(.5), 94 + 84 * Math.sin(.5)).t('1 "rad"', 353, 95, { s: 17 }).c('k'); } },
      steps: [
        { say: 'A hamster has jumped out of its wheel, but the wheel still turns. How many turns does it make before it stops?', draw: ['table', 'wheel', 'pet'] },
        { say: 'What do we know? At first, the wheel turns at 12 radians per second. It slows down steadily, and after 4 seconds it stops.', given: ['#w_0 = 12.0 rad/s', 't = 4.00 s'] },
        { say: 'It goes steadily from 12 down to 0. So on average, it turns at 6 radians per second.', w: '#w_{av} = [12.0 rad/s | 2] = 6.00 rad/s', fine: 'No, that line is right. The wheel slows down steadily, so the average is halfway between 12 and 0.' },
        { say: 'The angle is this average, times the time. 6 times 4 is 24 radians.', w: '#t = (6.00 rad/s)(4.00 s) = 24.0 rad', fine: 'No, that line is right. On average, it turns 6 radians in every second, and it takes 4 seconds.' },
        { say: 'The angle tells me how far it turns. So the wheel goes around 24 times.', w: '24.0 rad = 24.0 turns' }
      ],
      after: [
        { say: 'So that is 24 turns in 4 seconds. The hamster can hardly count them.', box: 'n = 24.0 turns', note: '"on average, 6 turns per second"' }
      ],
      hint: 'Which is bigger, a radian or a whole turn?',
      caught: 'That is the one. The point goes to you.',
      fix: [
        ['n = [24.0 rad | 6.28 rad]', 'Right. One whole turn is 2 pi radians, and that is about 6.28.'],
        ['n = 24.0 * 6.28', 'Then there would be more turns than radians. But a turn is bigger.'],
        ['n = [24.0 rad | 360#o]', 'A turn has 360 degrees. But my angle is in radians.']
      ],
      right: [
        { say: '24 divided by 6.28 is 3.82. So the wheel makes almost 4 turns.', box: 'n = [24.0 rad | 6.28 rad] = 3.82 turns', face: 'open' },
        { say: 'A radian is only a piece of a turn, about a sixth. So the number of turns has to be smaller than the number of radians.', note: '"1 turn" = 2 #p "rad" = 6.28 "rad"', draw: 'rad' }
      ],
      check: ['Did they ask for turns?', 'With radians per second, the angle comes out in radians. One turn is 6.28 radians, so the number of turns has to be smaller.'],
      tell: { model: 'The professor counted each radian as a whole turn. But a whole turn is about 6.28 radians, so 24.0 rad is only 3.82 turns. I would look at the unit of my angle, and I would expect fewer turns than radians.',
        keys: ['One turn is about 6.28 radians, so the angle has to be divided by 6.28', 'A way to notice it, for example checking that there are fewer turns than radians'] } },

    { id: 'dough', level: 2, title: 'The spinning pizza',
      ask: 'A pizza baker spins a flat, round piece of dough on one hand. It turns around its middle, like a record. It has a mass of 0.500 kg and a radius of 0.200 m, and it is equally thick everywhere. The net torque on it is 0.100 N\u00b7m. What is its angular acceleration?',
      sketch: { w: 400, h: 204, still: 1.4, oven: (p, t) => { p.l(8, 194, 392, 194, 1.3).l(148, 146, 236, 146, 1.3).l(148, 151, 236, 151, .7).l(155, 151, 153, 193).l(229, 151, 231, 193).c('r').el(168, 137, 10, 8.4).el(186, 138, 9, 7.6).c('g').l(168, 129, 164, 125, .9).l(168, 129, 173, 126, .9).l(186, 130, 183, 126, .9).l(186, 130, 191, 127, .9).cv([[217, 130], [207, 122], [208, 114], [216, 119], [217, 130]]).cv([[217, 130], [227, 122], [226, 113], [218, 119], [217, 130]]).cv([[217, 128], [213, 114], [217, 106], [221, 114], [217, 128]]).c('k').pl([[209, 130], [226, 130], [223, 145], [212, 145]], true).cv([[250, 193], [252, 152], [272, 118], [318, 102], [364, 118], [384, 152], [386, 193]]).cv([[286, 193], [287, 168], [299, 152], [318, 146], [337, 152], [349, 168], [350, 193]]).cv([[276, 193], [277, 164], [292, 143], [318, 135], [344, 143], [359, 164], [360, 193]], false, .7); [[287, 168, 277, 164], [299, 152, 292, 143], [318, 146, 318, 135], [337, 152, 344, 143], [349, 168, 359, 164]].forEach(q => p.l(...q, .7)); p.flame(306, 192, 26, t).flame(326, 192, 33, t + .3); },
        baker: p => { p.man(108, 193, 134, { arms: [-26] }).cv([[108, 99], [138, 94], [158, 78], [170, 63]]).c('s').pl([[98, 112], [118, 112], [125, 158], [91, 158]], true, .8).l(98, 112, 101, 101, .7).l(118, 112, 115, 101, .7).c('k').cv([[96, 63], [95, 52], [86, 44], [90, 32], [101, 33], [108, 25], [116, 33], [127, 32], [130, 44], [121, 52], [120, 63], [96, 63]]).l(96, 54, 120, 54, .7); },
        dough: (p, t) => { const X = 172, Y = 54, u = loop(t, 4.6, 0), k = 2 * TAU * u * u; p.c('o').el(X, Y, 38, 7.5).cv([[X - 38, Y + 1], [X - 30, Y + 7], [X, Y + 10.5], [X + 30, Y + 7], [X + 38, Y + 1]]); [[.62, 0], [.8, 1.4], [.5, 2.5], [.78, 3.5], [.35, 4.6], [.72, 5.3]].forEach(([r, a]) => p.dot(X + 38 * r * Math.cos(a + k), Y + 7.5 * r * Math.sin(a + k), 1.5)); p.c('k'); },
        twist: p => { p.c('b'); around(p, 172, 27, 27, .36, .8 * PI, 2.32 * PI, 1.3); p.t('#T_{net}', 208, 25).c('k'); },
        shapes: p => { p.c('r').o(272, 42, 27, 1.2); for (let i = 0; i < 12; i++) p.dot(272 + 22 * Math.cos(i * TAU / 12), 42 + 22 * Math.sin(i * TAU / 12), 2); p.o(272, 42, 17, 1).c('o').o(352, 42, 27, 1.2); [[0, 1], [9, 6], [18, 11]].forEach(([r, n]) => { for (let i = 0; i < n; i++) p.dot(352 + (r + 1) * Math.cos(i * TAU / n), 42 + (r + 1) * Math.sin(i * TAU / n), 2); }); p.c('k').t('"ring"', 272, 82, { s: 17, a: 'center' }).t('"disk"', 352, 82, { s: 17, a: 'center' }); } },
      steps: [
        { say: 'A pizza baker spins a round piece of dough. How quickly does it speed up?', draw: ['oven', 'baker', 'dough'] },
        { say: 'What do we know? The mass, the radius, and the net torque. The dough is flat, and it is equally thick everywhere.', given: ['m = 0.500 kg', 'R = 0.200 m', '#T_{net} = 0.100 N#.m'], draw: 'twist' },
        { say: 'First I need the rotational inertia. It is the mass, times the radius squared. That is 0.02 kilogram meters squared.', w: 'I = m R^2 = 0.0200 kg#.m^2' }
      ],
      after: [
        { say: 'The angular acceleration is the net torque, divided by the rotational inertia.', w: '#a = [#T_{net} | I]', c: 'b', fine: 'No, that line is right. It is Newton\u2019s second law, for things that turn.' },
        { say: '0.1 divided by 0.02 is 5. So the angular acceleration is 5 radians per second squared.', box: '#a = [0.100 N#.m | 0.0200 kg#.m^2] = 5.00 rad/s^2' },
        { say: 'So the dough is in no hurry. The pizza will be a little late.', note: '"5 rad/s more, every second"' }
      ],
      hint: 'Look at the dough. Is all of it equally far from the middle?',
      caught: 'Well, I tried. You found my mistake.',
      fix: [
        ['I = #h m R^2', 'Right. The dough is a flat disk. The rule for a disk has a one half in it.'],
        ['I = [2 | 5] m R^2', 'The two fifths belong to a solid ball. But the dough is flat.'],
        ['I = m R', 'The radius has to be squared. Twice as far out counts four times as much.']
      ],
      right: [
        { say: 'So the rotational inertia is only half as big, 0.01 kilogram meters squared.', w: 'I = #h m R^2 = 0.0100 kg#.m^2' },
        { say: '0.1 divided by 0.01 is 10. So the angular acceleration is 10 radians per second squared.', box: '#a = [0.100 N#.m | 0.0100 kg#.m^2] = 10.0 rad/s^2', face: 'open' },
        { say: 'My line belongs to a ring, with all its mass at the edge. In a disk, a lot of the mass is closer to the middle, and there it counts less.', note: '"ring:" m R^2,   "disk:" #h m R^2', draw: 'shapes' }
      ],
      check: ['Which shape is it?', 'Rotational inertia depends on where the mass sits. So compare the shape and the axis before you take a formula from the table.'],
      tell: { model: 'The dough is a disk, not a ring. A lot of its mass is closer to the middle, so the rotational inertia is only half of what the professor wrote. I would first name the shape and the axis, and only then look for the formula.',
        keys: ['The dough is a disk, not a ring, so the formula needs the one half', 'A way to notice it, for example asking which shape the formula is for'] } },

    { id: 'star', level: 2, title: 'A star pulls itself together',
      ask: 'A star turns once in 30.0 days. Then it shrinks to a tenth of its radius. It keeps all its mass, and the mass is spread out in the same way as before. No torque acts from outside. How long does one turn take now?',
      sketch: { w: 400, h: 206, still: 3.6, sky: p => { p.c('s'); [[26, 40], [58, 150], [84, 22], [38, 98], [318, 26], [366, 70], [340, 150], [380, 184], [300, 186], [96, 186]].forEach(([x, y], i) => i % 3 ? p.dot(x, y, 1.6) : p.l(x - 5, y, x + 5, y, .7).l(x, y - 5, x, y + 5, .7)); p.c('k'); },
        star: (p, t) => { const s = t % 9.6, r = 80 * SR(s), a = ST[Math.min(480, Math.round(s / .02))], X = 200, Y = 103, big = r > 20; p.c('o'); ring(p, X, Y, r, big ? 1.3 : 1); { const n = big ? 16 : 8, e = 1.06 + .35 * (1 - r / 80); for (let i = 0; i < n; i++) { const q = (i + .5) * TAU / n, k = e + (i % 2 ? .07 : .14) * (2 - r / 80); p.l(X + Math.cos(q) * r * e, Y + Math.sin(q) * r * e, X + Math.cos(q) * r * k, Y + Math.sin(q) * r * k, .8); } }
          const at = (n, m) => [X + r * Math.cos(m) * Math.sin(n + a), Y + r * Math.sin(m), Math.cos(n + a) * Math.cos(m)]; if (big) { [[2.1, .3, 5], [2.9, -.25, 7], [3.7, .15, 4], [4.3, -.4, 5], [3.3, .6, 4]].forEach(([n, m, d]) => { const q = at(n, m); if (q[2] > .1) p.el(q[0], q[1], d * r / 80 * q[2], d * r / 80, .8); }); p.c('k'); [-.34, .34].forEach(n => { const q = at(n, -.2); if (q[2] > .1) p.dot(q[0], q[1], 4 * r / 80); }); const m = []; for (let i = -5; i <= 5; i++) { const q = at(i * .09, .22 + .13 * (1 - i * i / 25)); if (q[2] > .1) m.push(q.slice(0, 2)); } if (m.length > 2) p.add(m, 1.1); p.c('r'); [-.62, .62].forEach(n => { const q = at(n, .14); if (q[2] > .1) p.el(q[0], q[1], 6 * r / 80 * q[2], 4 * r / 80, .7); }); } else p.arc(X, Y, r * .6, .3, PI - .3, .7, r * .22).arc(X, Y - r * .45, r * .6, .3, PI - .3, .7, r * .2); p.c('k'); },
        was: p => { p.c('b'); for (let i = 0; i < 40; i++) p.arc(200, 103, 80, i * TAU / 40, (i + .5) * TAU / 40, .8); p.t('"before"', 292, 48, { s: 18 }).c('k'); } },
      steps: [
        { say: 'This star turns once in 30 days. Then it pulls itself together, to a tenth of its radius. How long does one turn take now?', draw: ['sky', 'star'] },
        { say: 'What do we know? The time for one turn, and the new radius. The star keeps all its mass, and no torque acts from outside.', given: ['T_1 = 30.0 days', 'R_2 = [1 | 10] R_1'], draw: 'was' },
        { say: 'So its angular momentum stays the same. That is the rotational inertia, times omega.', w: 'I_1 #w_1 = I_2 #w_2', c: 'b', fine: 'No, that line is right. Without a torque from outside, the angular momentum cannot change.' },
        { say: 'The radius is a tenth of what it was. So the rotational inertia is a tenth, too.', w: 'I_2 = [1 | 10] I_1' }
      ],
      after: [
        { say: 'With a tenth of the rotational inertia, the star has to turn 10 times as fast.', w: '#w_2 = 10 #w_1' },
        { say: 'So one turn takes a tenth of the time. That is 3 days.', box: 'T_2 = [30.0 days | 10] = 3.00 days' },
        { say: 'A tenth of the size, a tenth of the time. That looks fair to me.' }
      ],
      hint: 'Somewhere on this board, a square is missing. Where does it belong?',
      caught: 'Exactly. You do not believe everything that I write.',
      fix: [
        ['I_2 = [1 | 100] I_1', 'Right. The rotational inertia goes with the radius squared. A tenth of a tenth is a hundredth.'],
        ['I_2 = 10 I_1', 'Then the star would be harder to turn. But now its mass is closer to the axis.'],
        ['I_2 = I_1', 'The mass is the same. But now it is closer to the axis, and that counts.']
      ],
      right: [
        { say: 'With a hundredth of the rotational inertia, the star turns 100 times as fast.', w: '#w_2 = 100 #w_1' },
        { say: 'So one turn takes 0.3 days. That is about 7 hours.', box: 'T_2 = [30.0 days | 100] = 0.300 days', face: 'open' },
        { say: 'The square makes a big difference. Some dead stars have shrunk even more, and they turn many times in every second.', note: 'R -> [1 | 10] R,   I -> [1 | 100] I' }
      ],
      check: ['Is there a square in it?', 'When one number changes, look at the rule first. With a square in it, twice as much becomes four times as much.'],
      tell: { model: 'The rotational inertia does not shrink like the radius. It goes with the radius squared, so it becomes a hundredth, not a tenth. In my homework, I would write down the formula before I change a number, and check whether something is squared.',
        keys: ['The rotational inertia goes with the radius squared, so it becomes a hundredth', 'A way to notice it, for example checking whether the radius is squared'] } },

    { id: 'cheese', level: 3, title: 'The cheese goes downhill',
      ask: 'A wheel of cheese is a solid disk with a mass of 4.00 kg. It starts from rest and rolls down a grassy hill that is 5.00 m high. It does not slip, and no energy is lost. How fast is it at the bottom?',
      sketch: { w: 400, h: 200, still: 3.3, hill: p => { const q = []; for (let x = 8; x <= 392; x += 12) q.push([x, HY(x)]); p.cv(q, false, 1.4).c('g'); for (let x = 20; x < 392; x += 22) { const y = HY(x); p.l(x, y + 4, x - 4, y + 13, .8).l(x + 4, y + 4, x + 4, y + 14, .8); } p.c('s').cloud(196, 34, 62).c('k').sun(306, 33, 12); },
        cheese: (p, t) => { const n = WAY.length, i = Math.min(n - 1, Math.floor((t % (n * .02 + 1.2)) / .02)), [x, s] = WAY[i], d = Math.atan(HD(x)), X = x + RC * Math.sin(d), Y = HY(x) - RC * Math.cos(d); p.at(X, Y, z => { z.c('o'); ring(z, 0, 0, RC, 1.5); ring(z, 0, 0, 16.2, .6); z.o(-6, -6, 4.2).o(6, -6, 2.6).o(5, 5, 5).o(-6, 7, 2.8).o(-12, 1, 1.4, .8).o(12, -1, 1.6, .8); }, s / RC); p.c('k'); },
        pet: q => q.at(40, 62, mouse).c('k'), high: p => { p.c('s').dash(116, 62, 384, 62).c('k').dim(370, 176, 370, 65, 'h', { side: -1 }); } },
      steps: [
        { say: 'This wheel of cheese starts from rest and rolls down a grassy hill. How fast is it at the bottom?', draw: ['hill', 'pet', 'cheese'] },
        { say: 'What do we know? The cheese is a solid disk, and the hill is 5 meters high. Nothing slips, and no energy is lost.', given: ['m = 4.00 kg', 'h = 5.00 m'], draw: 'high' },
        { say: 'At the top, the cheese has potential energy. 4 times 9.8 times 5 is 196 joules.', w: 'PE = m g h = (4.00 kg)(9.80 m/s^2)(5.00 m) = 196 J', fine: 'No, that line is right. The potential energy is the mass, times g, times the height.' },
        { say: 'No energy is lost. So at the bottom, the total kinetic energy is 196 joules, too.', w: 'KE_{total} = 196 J', fine: 'No, that line is right. All the energy from the top is still there.' },
        { say: 'And kinetic energy is one half m v squared.', w: '#h m v^2 = 196 J' }
      ],
      after: [
        { say: 'I solve that for v squared. It is 98.', w: 'v^2 = [2 (196 J) | 4.00 kg] = 98.0 m^2/s^2' },
        { say: 'The square root is 9.9. So at the bottom, the cheese is moving at 9.9 meters per second.', box: 'v = sqrt{98.0 m^2/s^2} = 9.90 m/s' },
        { say: 'A stone dropped from 5 meters is exactly as fast. What a cheese.', note: '"as fast as a falling stone"' }
      ],
      hint: 'Watch the cheese. What does it do on its way, besides moving forward?',
      caught: 'There it is. You watched very closely.',
      fix: [
        ['#h m v^2 + #h I #w^2 = 196 J', 'Right. The cheese also turns, and turning takes energy, too.'],
        ['#h I #w^2 = 196 J', 'That is only the energy of turning. But the cheese moves forward, too.'],
        ['#h m v = 196 J', 'The speed has to be squared. Twice the speed is four times the energy.']
      ],
      right: [
        { say: 'The rotational inertia of a disk is one half m R squared, and omega is v divided by R. So the radius cancels, and turning takes one quarter of m v squared.', w: '#h I #w^2 = #h (#h m R^2)([v | R])^2 = [1 | 4] m v^2' },
        { say: 'One half and one quarter together are three quarters.', w: '[3 | 4] m v^2 = 196 J' },
        { say: 'I solve that for v. The answer is 8.08 meters per second.', box: 'v = sqrt{[4 (196 J) | 3 (4.00 kg)]} = 8.08 m/s', face: 'open' },
        { say: 'A third of the energy goes into turning. So the cheese is slower than a falling stone.', note: '"it rolls: it moves and it turns"' }
      ],
      check: ['Does it spin, too?', 'Something that rolls moves forward and turns at the same time. So its kinetic energy has two parts.'],
      tell: { model: 'One part of the kinetic energy was missing. The cheese moves forward, but it also turns, and that takes a part of the energy. When I read that something rolls, I would write down both kinds of kinetic energy.',
        keys: ['The cheese also turns, and a part of the energy goes into that', 'A way to notice it, for example asking whether the object also turns'] } }
  ];
})();
