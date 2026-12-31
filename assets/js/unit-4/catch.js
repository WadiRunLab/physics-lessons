/* Unit 4, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const RAD = Math.PI / 180, TAU = 2 * Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), glide = u => u - Math.sin(TAU * u) / TAU, walk = u => { const r = .1, v = 1 / (1 - r); return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2); };

  /* ---- the cake: three tiers on a tray, the middle of the tray at 0,0 ---- */
  const cake = z => { z.l(-27, 0, 27, 0, 1.7).r4(-23, -15, 46, 14).r4(-16, -28, 32, 13).r4(-9.5, -40, 19, 12).c('r'); [[-23, -15, 5, 9.2], [-16, -28, 4, 8], [-9.5, -40, 3, 6.33]].forEach(([x, y, n, w]) => { for (let i = 0; i < n; i++) z.arc(x + w * (i + .5), y + 1, w / 2, 0, Math.PI, .8, 4.4); }); z.cv([[0, -42], [-5, -47.5], [-3.4, -51], [0, -48.6], [3.4, -51], [5, -47.5], [0, -42]], false, 1.1).c('o'); [-15, -5, 5, 15].forEach(x => z.dot(x, -4.6, 1.2)); [-8, 0, 8].forEach(x => z.dot(x, -18.6, 1.2)); z.c('k'); };

  /* ---- the seal: level ice, a rounded foot of the slope, then 20 degrees. 30 px are 1 m. SLIP: place on the way and time, worked out from its energy ---- */
  const TH = 20 * RAD, FY = 158, FX = 142, RO = 130, X1 = FX - RO * Math.tan(TH / 2), ice = s => s < X1 ? [s, FY, 0] : s < X1 + RO * TH ? [X1 + RO * Math.sin((s - X1) / RO), FY - RO * (1 - Math.cos((s - X1) / RO)), (s - X1) / RO] : (() => { const q = s - X1 - RO * TH; return [X1 + RO * Math.sin(TH) + q * Math.cos(TH), FY - RO * (1 - Math.cos(TH)) - q * Math.sin(TH), TH]; })();
  const SLIP = (() => { const l = [[0, 80]]; let t = 0, s = 80; while (l.length < 4000) { const h = (FY - ice(s)[1]) / 30, v = Math.sqrt(Math.max(0, 36 - 19.6 * h)); if (v < .12) break; t += .01; s += 30 * v * .01; l.push([t, s]); } return l; })(), UP = SLIP[SLIP.length - 1][0], slip = t => SLIP[Math.round(lim(t, 0, UP) * 100)][1];
  const seal = z => { z.cv([[-33, -4], [-20, -12.5], [-2, -18.5], [13, -20], [21, -28], [30, -32.5], [39, -29.5], [43.5, -23.5], [40, -18.5], [32, -15.5], [27, -8], [15, -1.5], [-2, 0], [-20, -.5], [-33, -4]]).cv([[-32, -5], [-41, -13], [-46, -13], [-41.5, -6], [-47, -1.5], [-40, -1], [-32, -3]], false, .9).cv([[9, -8], [5, -1.5], [-5, 1.5], [-9, .5], [-2, -5.5]], false, .9).dot(33, -25, 1.9).dot(43.3, -24.6, 2.4).cv([[41.4, -20.4], [37.5, -19.8], [35, -22]], false, .7).c('s').l(37, -22.6, 28, -20, .5).l(37, -21.4, 29, -17, .5).dot(-8, -13, 1.3).dot(-15, -9, 1.1).dot(-2, -9, 1.1).dot(4, -14.5, 1.3).c('k'); };

  L.catches['unit-4'] = [
    { id: 'cake', level: 1, title: 'Carry the wedding cake',
      ask: 'You carry a wedding cake 40.0 m across a level floor, at a steady speed. To hold it, you need a force of 150 N, as much as it weighs. How much work do you do on the cake?',
      sketch: { w: 400, h: 206, still: 1.65, hall: p => { p.l(8, 182, 392, 182, 1.3).c('s').cv([[8, 7], [100, 16], [200, 19], [300, 16], [392, 7]], false, .8); for (let i = 0; i < 12; i++) { const x = 24 + 32 * i, y = 7 + 12 * (1 - Math.pow((x - 200) / 192, 2)); p.c('rbgo'[i % 4]).pl([[x - 6.5, y], [x + 6.5, y - (x - 200) / 192 * .8], [x, y + 13]], true, .8); } p.c('k').l(318, 132, 392, 132, 1.5).cv([[320, 133], [318, 150], [323, 163], [319, 181]], false, .9).cv([[390, 133], [391, 150], [387, 163], [390, 181]], false, .9).c('s').cv([[334, 134], [337, 152], [334, 172]], false, .6).cv([[355, 134], [352, 154], [356, 174]], false, .6).cv([[374, 134], [376, 152], [373, 172]], false, .6).c('k'); [0, 3.4, 6.8].forEach(k => p.l(342, 129 - k, 368, 129 - k, .9)); },
        you: (p, t) => { const T = 5.6, R = .9, q = t % (2 * (T + R)), on = q % (T + R), u = on < T ? walk(on / T) : 1, far = q < T + R ? u : 1 - u, x = 68 + 164 * far, turn = on < T ? 1 : Math.cos(Math.PI * (on - T) / R), k = (q < T + R ? 1 : -1) * turn; p.at(x, 181, z => { z.man(0, 0, 116, { arms: [67, 72], step: .35 + x / 15 }); z.at(40, -76.4, cake); }, 0, Math.abs(k) < .06 ? .06 : k, 1); },
        way: p => { p.c('g').dim(108, 197, 272, 197, '').t('d', 284, 197, { s: 19 }).c('k'); },
        force: p => { p.dot(330, 108, 2.6).c('b').a(330, 105, 330, 60, { w: 1.5 }).t('F', 318, 80, { a: 'right' }).c('g').a(333, 108, 384, 108, { w: 1.5 }).t('"motion"', 366, 92, { a: 'center', s: 17 }).c('k').pl([[330, 99], [339, 99], [339, 108]], false, .7); } },
      steps: [
        { say: 'You carry a wedding cake across a big hall, at a steady speed. How much work do you do on the cake?', draw: ['hall', 'you'] },
        { say: 'What do we know? You hold the cake with a force of 150 newtons, as much as it weighs. And you carry it 40 meters across the hall.', given: ['F = 150 N', 'd = 40.0 m'], draw: 'way' },
        { say: 'Work is force times distance, times the cosine of theta. Theta is the angle between the force and the motion.', w: 'W = F d cos #t', c: 'b', fine: 'No, that line is right. The cosine tells how much of the force counts.' },
        { say: 'You walk straight ahead, and the floor is level. So theta is 0 degrees.', w: '#t = 0#o' }
      ],
      after: [
        { say: 'The cosine of 0 is 1. And 150 times 40 is 6,000. So the work is 6,000 joules.', box: 'W = (150 N)(40.0 m) cos 0#o = 6,000 J' },
        { say: 'With that energy, the cake could rise 40 meters into the air. Better hold on to it.', note: '"enough to rise 40 m"' }
      ],
      hint: 'You keep the cake from falling. Which way does your force point?',
      caught: 'Busted. That line is wrong.',
      fix: [
        ['#t = 90.0#o', 'Right. Your force points up, and you move forward. That is a right angle.'],
        ['#t = 180#o', 'Then your force would point backward, against the motion.'],
        ['#t = 45.0#o', 'Then a part of your force would push the cake forward, and it would get faster and faster.']
      ],
      right: [
        { say: 'The cosine of 90 degrees is zero. So you do no work on the cake at all.', box: 'W = (150 N)(40.0 m) cos 90.0#o = 0 J', face: 'open', draw: 'force' },
        { say: 'Your arms get tired. But the cake is no higher and no faster than before. Where would it keep 6,000 joules?', note: '"force up, motion forward: "W = 0 J' }
      ],
      check: ['Which way does the force point?', 'Only the part of a force along the motion does work. A force at a right angle to the motion does none.'],
      tell: { model: 'The force that holds the cake points up, but you walk forward. So the angle between the two is 90.0\u00b0, not 0\u00b0, and the force does no work. In my homework, I would draw both arrows before I choose the angle.',
        keys: ['The force points up and the motion is forward, so the force does no work', 'A way to notice it, for example drawing the force and the motion as arrows'] } },

    { id: 'toast', level: 2, title: 'Toast for breakfast',
      ask: 'A toaster uses 900 W. It needs 4.00 min for two slices of toast. How much electric energy is that, in kilowatt-hours?',
      sketch: { w: 400, h: 200, still: 3.6, kitchen: p => { p.l(8, 162, 392, 162, 1.4).l(8, 170, 392, 170, .7); p.r4(24, 74, 24, 32, .9).dot(32, 86, 1.6).dot(40, 86, 1.6).c('s').r4(30, 92, 12, 9, 1).cv([[36, 101], [38, 128], [54, 150], [84, 152]], false, 1).c('k'); p.c('r').r4(304, 122, 34, 39).c('k').r4(301, 113, 40, 9).c('r').t('"jam"', 321, 142, { a: 'center', s: 18 }).c('k').cv([[232, 158], [240, 161.5], [284, 161.5], [292, 158]]).l(228, 157.5, 296, 157.5); },
        toaster: (p, t) => { const q = t % 6.4, up = q < 3 ? 0 : q < 3.22 ? (q - 3) / .22 : q < 5.2 ? 1 + .12 * Math.exp(-5 * (q - 3.22)) * Math.sin(16 * (q - 3.22)) : 1 - glide((q - 5.2) / 1.2), hot = q < 3;
          p.cv([[86, 158], [84, 130], [86, 112], [96, 103], [150, 102], [204, 103], [214, 112], [216, 130], [214, 158]]).l(86, 158, 214, 158).l(96, 162, 96, 158, 1.8).l(204, 162, 204, 158, 1.8).l(216, 126 - 14 * up + 14, 226, 126 - 14 * up + 14, 2.4).l(216, 116, 216, 150, .7);
          [[102, 146], [154, 198]].forEach(([a, b], i) => { const y = 102 - 34 * up, m = (a + b) / 2; p.c('o').cv([[a + 3, 101], [a + 3, y - 8], [a - 1, y - 15], [a + 3, y - 23], [m, y - 25.5], [b - 3, y - 23], [b + 1, y - 15], [b - 3, y - 8], [b - 3, 101]]); if (up > .45) p.c('k').dot(m - 6, y - 8, 1.5).dot(m + 6, y - 8, 1.5).arc(m, y - 5, 5.5, .35, Math.PI - .35, .8); p.c('k'); });
          if (hot) { p.c('r'); [106, 124, 142, 158, 176, 194].forEach((x, i) => { const a = 1.8 * Math.sin(5 * t + i * 2); p.cv([[x, 150], [x + 2.4 + a, 142], [x - 2.4 + a, 134], [x + 1, 126]], false, .8); }); p.c('k'); } },
        clock: (p, t) => { p.o(262, 52, 34, 1.2); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, k = i % 3 ? 30 : 27; p.l(262 + k * Math.sin(a), 52 - k * Math.cos(a), 262 + 32.5 * Math.sin(a), 52 - 32.5 * Math.cos(a), .8); } const a = .5 * t; p.c('r').l(262, 52, 262 + 25 * Math.sin(a), 52 - 25 * Math.cos(a), .9).c('k').l(262, 52, 262 - 14.5, 52 + 7.6, 1.6).l(262, 52, 262 + 7, 52 - 22, 1.3).dot(262, 52, 2.4).t('4.00 min', 306, 52, { s: 20 }); },
        watts: p => { p.c('b').t('900 W', 150, 184, { a: 'center', s: 19 }).c('k'); } },
      steps: [
        { say: 'Two slices of bread are in the toaster. How much electric energy does that take, in kilowatt-hours?', draw: ['kitchen', 'toaster'] },
        { say: 'The toaster uses 900 watts, and it runs for 4 minutes.', given: ['P = 900 W', 't = 4.00 min'], draw: ['watts', 'clock'] },
        { say: 'Energy is power times time. And 900 times 4 is 3,600.', w: 'E = P t = (900 W)(4.00 min) = 3,600 J' }
      ],
      after: [
        { say: 'I want kilowatt-hours. One of them is 3.6 million joules.', w: '1 kWh = 3,600,000 J', fine: 'No, that line is right. It is 1,000 joules in every second, for 3,600 seconds.' },
        { say: 'I divide by that. It is one thousandth of a kilowatt-hour.', box: 'E = [3,600 J | 3,600,000 J/kWh] = 0.00100 kWh' },
        { say: 'That is almost nothing. I should eat more toast.', note: '"almost nothing"' }
      ],
      hint: 'What is a watt? Say it with joules.',
      caught: 'Nothing gets past you. This is the line.',
      fix: [
        ['E = (900 W)(240 s)', 'Right. A watt is a joule in every second. So the minutes have to become seconds first.'],
        ['E = (900 W)(400 s)', 'Seconds are a good idea. But a minute has 60 of them, not 100.'],
        ['E = [900 W | 240 s]', 'Then a longer time would take less energy. Power has to be multiplied by the time.']
      ],
      right: [
        { say: '900 joules in each of 240 seconds. That is 216,000 joules.', w: 'E = (900 W)(240 s) = 216,000 J' },
        { say: 'One kilowatt-hour is 3.6 million joules. So the toast needs 0.06 kilowatt-hours.', box: 'E = [216,000 J | 3,600,000 J/kWh] = 0.0600 kWh', face: 'open' },
        { say: 'With 3,600 joules, this toaster would be done after 4 seconds. I have never seen toast that fast.', note: '3,600 J / (900 W) = 4.00 s' }
      ],
      check: ['Watts go with seconds', 'Watts times seconds are joules. When the time is in minutes, change it into seconds first.'],
      tell: { model: 'The professor multiplied watts by minutes. But a watt is one joule in each second, so 4.00 min has to become 240 s first. When I see watts in my homework, I would always look at the unit of the time.',
        keys: ['A watt is one joule in each second, so the time has to be in seconds', 'A way to notice it, for example looking at the unit of the time'] } },

    { id: 'hamster', level: 2, title: 'The hamster and the lamp',
      ask: 'A hamster runs in its wheel and does 50.0 J of work. The energy goes through a generator, a charger and a battery, one after the other, and then to a lamp. Each of the three loses 20.0% of the energy that it takes in. How much energy gets to the lamp?',
      sketch: { w: 400, h: 206, still: .3, room: p => { p.l(8, 186, 392, 186, 1.3).l(74, 111, 50, 183, 1.2).l(34, 183, 126, 183, 2).c('s').r4(196, 12, 70, 58, .9).l(231, 12, 231, 70, .6).l(196, 41, 266, 41, .6).c('o').cv([[218, 19], [208, 23], [207, 33], [216, 38], [211, 30], [218, 19]], false, .9).c('s').dot(243, 23, 1.3).dot(257, 31, 1.3).dot(249, 57, 1.3).dot(212, 58, 1.3).c('k');
          [[150, 76, '"generator"'], [240, 66, '"charger"'], [320, 66, '"battery"']].forEach(([x, w, n]) => p.r4(x, 142, w, 43).t(n, x + w / 2, 155, { a: 'center', s: 16 })); p.l(166, 111, 166, 142, 1.8).r4(345, 136, 16, 6, .9).l(226, 164, 240, 164).l(306, 164, 320, 164).l(353, 136, 353, 104).r4(346, 94, 14, 10, .9).l(346, 99, 360, 99, .6).cv([[346, 94], [344, 85], [335, 75], [336, 60], [353, 52], [370, 60], [371, 75], [362, 85], [360, 94]]).cv([[349, 94], [347, 78], [351, 73], [353, 79], [355, 73], [359, 78], [357, 94]], false, .7); },
        wheel: (p, t) => { const a = 2.4 * t, at = (r, b) => [78 + r * Math.cos(b), 104 + r * Math.sin(b)]; p.o(78, 104, 68, 1.3).o(78, 104, 63, .8); for (let i = 0; i < 6; i++) { const b = (a + i * TAU / 6) % TAU, end = b > .42 && b < 2.1 ? 20 : 63; p.l(...at(8, b), ...at(end, b), .7); } p.o(78, 104, 8);
          /* the hamster runs a little in front of the lowest point, so its weight turns the wheel */
          p.at(78, 104, z => z.at(0, 62, h => { const run = k => 6 * Math.sin(8 * t + k), leg = (x, k, w) => { const f = x + run(k); h.pl([[x, -8], [(x + f) / 2 + 2, -4], [f, -.6], [f + 4, -.6]], false, w); }; h.c('o'); leg(-10, 0, 1); leg(-5, 2.6, .8); leg(11, 1.6, 1); leg(15, 4.2, .8);
            h.cv([[17, -9], [6, -6], [-8, -6], [-19, -10], [-23, -19], [-18, -29], [-6, -34], [7, -33.5], [13, -36], [21, -37], [30, -31], [34, -23.5], [31, -17], [24, -12.5], [17, -9]]).o(12.5, -37.5, 4.6, .9).l(-23, -18, -27, -19.5, 1.4).cv([[31, -17.5], [25, -17], [20, -21], [22, -27]], false, .7).cv([[-15, -14], [-6, -10.5], [5, -11.5], [12, -15]], false, .6).c('k').dot(24, -30, 2).c('r').dot(34, -24.5, 2).c('s').l(30, -20.5, 40, -20, .5).l(30, -19.2, 39, -16, .5).c('k'); }), -17 * RAD);
          p.o(166, 104, 7); p.l(78, 96, 166, 97, .8).l(78, 112, 166, 111, .8); for (let i = 0; i < 3; i++) { const b = 1.14 * a + i * TAU / 3; p.l(166, 104, 166 + 6 * Math.cos(b), 104 + 6 * Math.sin(b), .6); } },
        glow: (p, t) => { p.c('o'); for (let i = 0; i < 9; i++) { const b = -Math.PI / 2 + (i - 4) * .52, k = 33 + 2.5 * Math.sin(4 * t + i * 1.7); p.l(353 + 25 * Math.cos(b), 70 + 25 * Math.sin(b), 353 + k * Math.cos(b), 70 + k * Math.sin(b), 1); } p.c('k'); },
        loss: p => { p.c('b').t('50.0 J', 172, 84, { s: 18, a: 'center' }).c('r'); [188, 273, 353].forEach(x => p.t('-20.0%', x, 173, { a: 'center', s: 16 })); p.c('k'); },
        left: p => { p.c('g').t('40.0 J', 233, 128, { a: 'center', s: 18 }).t('32.0 J', 307, 128, { a: 'center', s: 18 }).t('25.6 J', 316, 102, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'This hamster runs for its night light. How much of its energy gets to the lamp?', draw: ['room', 'wheel', 'glow'] },
        { say: 'The hamster does 50 joules of work. The generator, the charger and the battery each lose 20 percent of the energy that they take in.', given: ['W = 50.0 J', '"each one loses" 20.0%'], draw: 'loss' },
        { say: 'First the generator. It takes in 50 joules and loses 20 percent. That is 10 joules.', w: '"generator loses" (0.200)(50.0 J) = 10.0 J', fine: 'No, that line is right. The generator takes in all of the 50 joules.' },
        { say: 'The charger and the battery lose 20 percent, too. So all in all, that is 3 times 10 joules.', w: '"all three lose" 3 * 10.0 J = 30.0 J' }
      ],
      after: [
        { say: '50 minus 30 is 20. So 20 joules get to the lamp.', box: 'E = 50.0 J - 30.0 J = 20.0 J' },
        { say: 'More than half of the work was for nothing. The hamster has a few questions.', note: '"more than half is lost"' }
      ],
      hint: 'How much energy does the charger take in?',
      caught: 'You found it. Now help me to fix it.',
      fix: [
        ['E = (0.800)(0.800)(0.800)(50.0 J)', 'Right. Each of them passes on 80 percent of what it takes in.'],
        ['E = (0.200)(0.200)(0.200)(50.0 J)', '20 percent is the part that gets lost. I need the part that goes on.'],
        ['E = 50.0 J - 10.0 J', 'Then the charger and the battery would lose nothing.']
      ],
      right: [
        { say: 'After the generator, there are 40 joules. The charger loses 20 percent of these 40, and 32 go on.', w: '"charger:" (0.800)(40.0 J) = 32.0 J', draw: 'left' },
        { say: 'The battery passes on 80 percent of that. So the lamp gets 25.6 joules.', box: 'E = (0.800)(32.0 J) = 25.6 J', face: 'open' },
        { say: 'The way I did it, nothing would be left after five of them. And with a sixth one, the lamp would have to give something back.', note: '"20% of 40 J, not of 50 J"' }
      ],
      check: ['Percent of what?', 'A percentage always belongs to an amount. When the amount changes on the way, use the new amount.'],
      tell: { model: 'The professor took 20.0% of 50.0 J three times. But the charger and the battery take in less than that, so they also lose less. I would write down how much energy goes into each step before I take a percentage.',
        keys: ['Each one loses 20.0% of what it takes in, and that is less every time', 'A way to notice it, for example writing down how much goes into each step'] } },

    { id: 'seal', level: 3, title: 'The sliding seal',
      ask: 'A seal slides on its belly over smooth, level ice at 6.00 m/s. Then it slides up a slope of smooth ice that is tilted by 20.0\u00b0. How far along the slope does it get? There is no friction.',
      sketch: { w: 400, h: 196, still: 1.4, ice: p => { p.cv([[8, FY], [60, FY], [X1, FY], ...[.25, .5, .75, 1].map(k => ice(X1 + RO * TH * k).slice(0, 2)), ice(290).slice(0, 2), ice(400).slice(0, 2)], false, 1.4).c('s'); [[30, 166, 54, 166], [80, 172, 112, 172], [16, 178, 40, 178], [128, 167, 150, 166]].forEach(q => p.l(...q, .7)); [250, 300, 350].forEach(s => { const [x, y] = ice(s); p.at(x, y, z => z.l(-8, 8, 12, 8, .7), -TH); }); p.cv([[8, FY - 1], [10, 140], [18, 133], [27, 139], [30, 150], [33, FY - 1]], false, 1).pl([[60, 92], [88, 52], [102, 70], [120, 38], [152, 92]], false, .7).pl([[82, 61], [89, 66], [94, 60]], false, .6).pl([[111, 53], [119, 59], [128, 53]], false, .6).c('k').sun(40, 40, 12); },
        seal: (p, t) => { const S = 1.7, T = UP * S, R = .9, q = t % (2 * T + 2 * R), s = slip((q < T ? q : q < T + R ? T : q < 2 * T + R ? 2 * T + R - q : 0) / S), [x, y, a] = ice(s); p.at(x, y - .6, seal, -a); },
        angle: p => { p.c('s').dash(FX - 4, FY, 262, FY).c('k').arc(FX, FY, 66, -TH, 0, .9).t('#t', FX + 82, FY - 14, { a: 'center' }); },
        tri: p => { const h = 36 / 19.6 * 30, x = FX + h / Math.tan(TH), n = [-Math.sin(TH), -Math.cos(TH)], o = 44; p.c('b').dim(x, FY, x, FY - h + 1, 'h', { side: 1, s: 19 }).c('g').a(FX + o * n[0], FY + o * n[1], x + o * n[0], FY - h + o * n[1], { both: 1, h: 8, w: .9 }).t('d', (FX + x) / 2 + (o + 13) * n[0], FY - h / 2 + (o + 13) * n[1], { a: 'center', s: 19 }).c('k'); } },
      steps: [
        { say: 'This seal slides over smooth ice, and then up an icy slope. How far along the slope does it get?', draw: ['ice', 'seal'] },
        { say: 'What do we know? The seal slides at 6 meters per second. The slope is tilted by 20 degrees, and there is no friction.', given: ['v = 6.00 m/s', '#t = 20.0#o'], draw: 'angle' },
        { say: 'On the way up, all of the kinetic energy turns into potential energy.', w: '#h m v^2 = m g h', c: 'b', fine: 'No, that line is right. At the highest point, the seal stops for a moment.' },
        { say: 'The mass cancels, and I solve for h. So the seal gets up to a height of 1.84 meters.', w: 'h = [v^2 | 2 g] = [(6.00 m/s)^2 | 2 (9.80 m/s^2)] = 1.84 m', fine: 'No, that line is right. Without friction, the height depends only on the speed.' },
        { say: 'But the path is slanted, so the angle has to come in. I multiply the height by the sine of 20 degrees.', w: 'd = h sin #t' }
      ],
      after: [
        { say: 'That is 0.629 meters along the slope.', box: 'd = (1.84 m) sin 20.0#o = 0.629 m' },
        { say: 'So the seal slides 63 centimeters, and then it is 1.84 meters higher. It is a talented seal.', note: '0.629 m "along the slope, but" 1.84 m "up"' }
      ],
      hint: 'Think of the triangle. Which side has to be the longest?',
      caught: 'You see everything. This is the line.',
      fix: [
        ['d = [h | sin #t]', 'Right. The sine of the angle is the height, divided by the path along the slope.'],
        ['d = [h | cos #t]', 'The cosine belongs to the level side of the triangle. But I know the height.'],
        ['d = h', 'That would be right for a wall that goes straight up.']
      ],
      right: [
        { say: '1.84, divided by the sine of 20 degrees. That is 5.38 meters along the slope.', box: 'd = [1.84 m | sin 20.0#o] = 5.38 m', face: 'open', draw: 'tri' },
        { say: 'Now the path is longer than the height, as it has to be. The gentler the slope, the longer the path.', note: '"path along the slope > height"' }
      ],
      check: ['The slanted side is the longest', 'In a triangle with a right angle, the slanted side is always the longest one. Compare the sides after every sine and cosine.'],
      tell: { model: 'The sine is the height divided by the path, so the professor should have divided the height by the sine, not multiplied. The path is the slanted side of the triangle. I would make a sketch and check that the path comes out longer than the height.',
        keys: ['The sine is the height divided by the path, so you divide by the sine', 'A way to notice it, for example checking that the path is longer than the height'] } }
  ];
})();
