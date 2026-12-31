/* Unit 11, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const TAU = 2 * Math.PI, OHM = 'No, that line is right. It is Ohm\u2019s law.';

  /* ---------- the row of lanterns ---------- the wire goes from the battery up, through all 20 of them, down and back along the ground */
  const sag = x => 34 + 34 * (1 - ((x - 200) / 178) ** 2), LAMPS = Array.from({ length: 20 }, (_, i) => 38 + i * 17.05);
  const WIRE = [[24, 166], [24, 34], ...Array.from({ length: 13 }, (_, i) => { const x = 24 + (i + .5) * 352 / 13; return [x, sag(x)]; }), [376, 34], [376, 196], [54, 196]], LONG = WIRE.slice(1).map((q, i) => Math.hypot(q[0] - WIRE[i][0], q[1] - WIRE[i][1])), ALL = LONG.reduce((a, b) => a + b, 0), along = s => { let k = 0; while (k < LONG.length - 1 && s > LONG[k]) s -= LONG[k++]; const a = WIRE[k], b = WIRE[k + 1], u = s / LONG[k]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };

  L.catches['unit-11'] = [
    { id: 'lanterns', level: 1, title: 'The last lantern in the row',
      ask: 'Twenty equal lanterns are connected in a row (in series) to one battery. A current of 0.200 A goes into the first lantern. How big is the current in the last one?',
      sketch: { w: 400, h: 212, still: .6, garden: p => { p.add([[8, 204], [392, 204]], 1.2).l(12, 24, 12, 204, 2).l(388, 24, 388, 204, 2).l(12, 34, 24, 34, .9).l(388, 34, 376, 34, .9).c('b').add([[24, 166], [24, 34]]).cv(WIRE.slice(1, 16)).add([[376, 34], [376, 196], [54, 196]]).c('k').r4(19, 166, 35, 34, 1.3).l(25, 176, 35, 176, 1.1).l(30, 171, 30, 181, 1.1).l(40, 191, 49, 191, 1.1); },
        lamps: (p, t) => { LAMPS.forEach((x, i) => p.at(x, sag(x), q => { q.r4(-3, -2, 6, 5, 1).c('rogv'[i % 4]).el(0, 11.6, 6.4, 8).l(-3.4, 19.6, 3.4, 19.6, .9).c('o').dot(0, 11.6, 2.2).c('k'); }, t ? .09 * Math.sin(t * 1.6 + i * .5) : 0)); },
        party: (p, t) => { [[172, 0], [246, 1.6]].forEach(([x, f], i) => { const s = t ? Math.sin(t * 2.4 + f) : .3; p.man(x + 3 * s, 203, 98, { arms: [-88 - 26 * s, 88 - 26 * s], step: .9 * s, face: i ? -1 : 1 }); }); },
        data: p => { p.c('r').a(37, 156, 37, 112, { w: 1.4 }).t('0.200 A', 47, 134).c('k'); },
        flow: (p, t) => { p.c('r'); for (let i = 0; i < 26; i++) { const [x, y] = along((t * 26 + i * ALL / 26) % ALL); p.dot(x, y, 2.9); } p.a(363, 98, 363, 142, { w: 1.4 }).t('0.200 A', 353, 120, { a: 'right' }).c('k'); } },
      steps: [
        { say: 'Twenty lanterns hang in a row on one battery. How big is the current in the last one?', draw: ['garden', 'lamps', 'party'] },
        { say: 'What do we know? All of the lanterns are equal. And a current of 0.2 amps goes into the first one.', given: ['"20 equal lanterns"', 'I_{first} = 0.200 A'], draw: 'data' },
        { say: 'They are in a row. So there is only one path. It goes from the battery through all of them, and back again.', w: '"in a row: only one path"', fine: 'No, that line is right. There are no side roads in this circuit.' },
        { say: 'Every lantern needs some of the current, or it would not glow. They are all equal. So each one uses up a twentieth of it.', w: '"each one uses up" [0.200 A | 20] = 0.0100 A' }
      ],
      after: [
        { say: 'After 19 lanterns, there is hardly anything left for the last one. It is only 0.01 amps.', box: 'I_{last} = 0.200 A - 19 (0.0100 A) = 0.0100 A' },
        { say: 'So the last lantern must be almost dark. But it looks as bright as the first one. I should clean my glasses.', note: '"the last one is almost dark"' }
      ],
      hint: 'And how much current comes back to the battery?',
      caught: 'You would be a good teacher. This is the line.',
      fix: [
        ['I_{last} = I_{first}', 'Right. The lanterns use up energy. But the charge moves on to the next one, all of it.'],
        ['I_{last} = 0 A', 'With no current at all, the last lantern would be dark.'],
        ['I_{last} = 20 * I_{first}', 'Then a lot of new charge would have to come from somewhere. A lantern does not create any.']
      ],
      right: [
        { say: 'So the current is the same in every lantern. In the last one, it is still 0.2 amps.', box: 'I_{last} = I_{first} = 0.200 A', face: 'open', draw: 'flow' },
        { say: 'Think of a bicycle chain. It brings energy to the wheel, and still, no piece of the chain gets lost.', note: '"what goes in comes out"' }
      ],
      check: ['Energy gets used, current does not', 'The current that goes into a lamp also comes out on the other side. What the lamp takes is energy, not charge.'],
      tell: { model: 'Lanterns do not use up current. They take energy from the charge, but all of the charge moves on, so the last lantern still has 0.200 A. I would follow the current around the circuit and check that all of it comes back to the battery.',
        keys: ['In a row, the current is the same everywhere, because lanterns take energy, not charge', 'A way to notice it, for example following the current back to the battery'] } },

    { id: 'popcorn', level: 2, title: 'Popcorn and cotton candy',
      ask: 'At a school fair, a popcorn machine (40.0 \u03a9) and a cotton candy machine (20.0 \u03a9) are plugged in side by side, both at 120 V. How big is the current that the two of them take together?',
      sketch: { w: 400, h: 218, still: 1.1, booth: p => { p.add([[10, 156], [390, 156]], 1.5).l(18, 32, 18, 210, 1.3).l(382, 32, 382, 210, 1.3).add([[8, 210], [392, 210]], 1.1); p.pl([[26, 8], [374, 8], [390, 32], [10, 32]], true, 1.2); for (let i = 0; i < 10; i++) { const x = 10 + i * 38; p.c(i % 2 ? 'k' : 'r').arc(x + 19, 32, 19, 0, Math.PI, 1.1, 10); if (i) p.c('r').l(26 + i * 34.8, 9, x, 31, .7); } p.c('k').r4(160, 184, 80, 16, 1.2).c('s'); [178, 222].forEach(x => p.o(x, 192, 4.5)); p.c('k'); },
        popcorn: (p, t) => { p.c('r').r4(56, 62, 92, 10, 1.3).c('k').r4(60, 72, 84, 84, 1.2).l(102, 72, 102, 82, .9).pl([[86, 82], [118, 82], [113, 98], [91, 98]], true, 1.1).c('o').cv([[62, 152], [66, 140], [76, 143], [82, 132], [92, 137], [101, 127], [111, 135], [121, 131], [127, 142], [137, 139], [142, 152]], false, 1.1); [[73, 150], [88, 146], [104, 142], [118, 146], [132, 150], [96, 152]].forEach(([x, y]) => p.o(x, y, 3.4, .8)); for (let i = 0; i < 6; i++) { const T = 1.25, k = (t + i * T / 6 + .1) % T / T, d = [-26, 20, -13, 30, 9, -34][i], x = 102 + d * k, y = 92 - 48 * k * (1 - k) * 2.2 + 48 * k * k; if (y > 75) p.o(Math.max(65, Math.min(139, x)), Math.min(y, 137), 3.2, .9); } p.c('k'); },
        candy: (p, t) => { const a = (t || 0) * 2.2; p.el(290, 122, 58, 10, 1.2).cv([[232, 123], [240, 142], [262, 150], [318, 150], [340, 142], [348, 123]]).r4(266, 150, 48, 6, 1).l(290, 124, 290, 84, 1.7).c('v'); for (let i = 0; i < 3; i++) p.el(290, 122, 46 - i * 12, 7.6 - i * 2, .6); for (let i = 0; i < 5; i++) { const q = a + i * TAU / 5; p.dot(290 + 40 * Math.cos(q), 122 + 6.4 * Math.sin(q), 1.6); } const r = []; for (let i = 0; i <= 72; i++) { const q = i * TAU / 72, k = 23.5 + 1.8 * Math.sin(2 * q - a) + (3.2 + 1.4 * Math.sin(3 * q + 1)) * Math.abs(Math.sin(5 * q + .7 * Math.sin(2 * q) + a / 2)); r.push([290 + 1.1 * k * Math.cos(q), 72 + k * Math.sin(q)]); } p.add(r, 1.3).cv([[277, 77], [282, 65], [294, 61], [303, 69], [299, 80], [290, 82]], false, .7).cv([[273, 67], [281, 57], [294, 55]], false, .7).c('k'); },
        cables: p => { p.c('b').cv([[102, 157], [104, 176], [130, 200], [158, 206], [178, 196]], false, 1.3).cv([[290, 157], [288, 176], [266, 200], [242, 206], [222, 196]], false, 1.3).c('k').t('120 V', 200, 173, { a: 'center', s: 18 }).t('40.0 #O', 58, 176, { a: 'center', s: 18 }).t('20.0 #O', 338, 176, { a: 'center', s: 18 }); } },
      steps: [
        { say: 'At the school fair, there is popcorn, and there is cotton candy. How much current do the two machines take together?', draw: ['booth', 'popcorn', 'candy'] },
        { say: 'What do we know? The two machines are plugged in side by side, at 120 volts. And I know the resistance of each one.', given: ['R_1 = 40.0 #O', 'R_2 = 20.0 #O', 'V = 120 V'], draw: 'cables' },
        { say: 'First I want the resistance of both together. There are two of them, so I add them up. That is 60 ohms.', w: 'R = 40.0 #O + 20.0 #O = 60.0 #O' }
      ],
      after: [
        { say: 'Now the current. It is the voltage, divided by the resistance.', w: 'I = [V | R]', c: 'b', fine: OHM },
        { say: '120 divided by 60 is 2. So together, they take 2 amps.', box: 'I = [120 V | 60.0 #O] = 2.00 A' },
        { say: 'The popcorn machine alone would take 3 amps. With the cotton candy next to it, it is only 2. What a practical couple.', note: '2.00 A < 3.00 A' }
      ],
      hint: 'How many paths are there for the current?',
      caught: 'I was so proud of that line. But you are right.',
      fix: [
        ['I = [V | R_1] + [V | R_2]', 'Right. Side by side means two paths. Each machine has the full 120 volts, and it takes its own current.'],
        ['I = [V | R_1 - R_2]', 'The two machines do not work against each other. Each one is one more path for the current.'],
        ['I = [V | R_2]', 'That is only the cotton candy. The popcorn machine takes some current, too.']
      ],
      right: [
        { say: 'For the popcorn, it is 120 divided by 40. That is 3 amps.', w: 'I_1 = [120 V | 40.0 #O] = 3.00 A' },
        { say: 'For the cotton candy, it is 120 divided by 20. That is 6 amps.', w: 'I_2 = [120 V | 20.0 #O] = 6.00 A' },
        { say: 'So together, they take 9 amps.', box: 'I = 3.00 A + 6.00 A = 9.00 A', face: 'open' },
        { say: 'My 2 amps could not be right. A second machine opens a second path, so the current has to get bigger, not smaller.', note: '"more paths, more current"' }
      ],
      check: ['More paths, more current', 'Everything that you plug in side by side is one more path. So all of them together take more current than each one alone.'],
      tell: { model: 'The professor added the two resistances, as if the machines were in a row. But side by side, each one has its own path with the full 120 V, so the currents add up. I would compare the total with one machine alone, because a second path brings more current.',
        keys: ['Side by side, each machine has the full voltage, so the currents add up', 'A way to notice it, for example comparing the total with one machine alone'] } },

    { id: 'lizard', level: 2, title: 'A warm stone for a lizard',
      ask: 'A lizard has a stone with a heating wire inside. At 120 V, the stone takes a power of 40.0 W. Today, it gets only 60.0 V. The resistance of the wire stays the same. How much power does the stone take now?',
      sketch: { w: 400, h: 208, still: .7, tank: p => { p.r4(14, 14, 316, 180, 1.2).c('o').cv([[16, 178], [40, 176], [70, 176], [96, 178]], false, 1).cv([[284, 178], [306, 175], [328, 178]], false, 1); [[40, 185], [92, 187], [262, 186], [300, 184], [118, 184], [66, 183]].forEach(([x, y]) => p.dot(x, y, 1.2)); p.c('g').cv([[42, 176], [38, 150], [37, 112], [46, 98], [55, 112], [54, 150], [51, 176]], false, 1.2).cv([[37, 138], [24, 136], [22, 118], [27, 112], [31, 119], [31, 128], [37, 129]], false, 1.1).cv([[54, 146], [68, 143], [70, 124], [65, 118], [61, 126], [61, 134], [54, 136]], false, 1.1).l(46, 110, 46, 168, .6).l(42, 120, 41, 160, .5).l(51, 122, 50, 160, .5).c('k'); },
        stone: p => { p.c('s').cv([[96, 178], [102, 156], [132, 142], [182, 138], [240, 141], [274, 154], [284, 178]], false, 1.4).cv([[108, 171], [113, 162], [123, 155]], false, .6).cv([[202, 150], [222, 148], [238, 151]], false, .6).c('r'); p.zig(142, 160, 246, 160, 7, 4.5, 1).pl([[142, 160], [138, 160], [138, 172], [246, 172]], false, 1).c('b').l(246, 160, 256, 167, 1.1).l(246, 172, 256, 169, 1.1).cv([[256, 168], [272, 171], [300, 186], [332, 188], [346, 170]], false, 1.4).c('k').r4(346, 132, 44, 48, 1.2).o(368, 150, 9).l(368, 150, 363, 143, 1.2); },
        lizard: (p, t) => p.at(188, 138, q => { const w = t ? Math.sin(t * 1.2) : 0, k = t % 5.2, lick = k > 3.4 && k < 3.75, up = k > 1.2 && k < 2.1; q.c('g').cv([[64, -13], [54, -24], [38, -25], [24, -17], [2, -21], [-26, -17], [-46, -9], [-70, -5], [-92, -12 - 3 * w], [-104, -28 - 5 * w], [-97, -40 - 6 * w], [-89, -34 - 5 * w]], false, 1.2).cv([[64, -13], [50, -7], [34, -5], [12, -3], [-22, -2], [-44, 0], [-72, 4], [-96, -4 - 3 * w], [-109, -24 - 5 * w], [-104, -44 - 6 * w], [-91, -45 - 6 * w], [-89, -34 - 5 * w]], false, 1.2).pl([[22, -6], [30, 3], [40, 3]], false, 1.2).pl([[8, -4], [2, 4], [10, 5]], false, .8).pl([[-24, -4], [-36, 3], [-26, 5]], false, 1.2).pl([[-12, -3], [-8, 4], [1, 4]], false, .8); [[14, -15], [-4, -16], [-22, -12], [-38, -7]].forEach(([x, y]) => q.o(x, y, 2.4, .7)); q.c('k').cv([[62, -12], [54, -11], [47, -14]], false, .8); if (up) q.dot(48, -19, 2.4); else q.arc(48, -19, 3.6, .2, Math.PI - .2, .9); if (lick) q.c('r').pl([[64, -13], [74, -13], [78, -16]], false, .9).l(74, -13, 78, -10, .9); q.c('k'); }),
        heat: (p, t) => { p.c('r'); [[112, 0], [158, 1.4], [214, .6], [278, 2.1]].forEach(([x, f]) => { const y0 = x > 130 && x < 250 ? 100 : 134, u = ((t || .5) * .35 + f) % 1, pts = []; for (let i = 0; i <= 30; i++) { const h = i * 1.04; pts.push([x + 3.4 * Math.sin(h * .42 + f * 3), y0 - 34 * u - h]); } if (y0 - 34 * u - 32 > 18) p.add(pts, .9); }); p.c('k'); },
        volts: p => { p.t('60.0 V', 340, 116, { s: 18 }); } },
      steps: [
        { say: 'This lizard loves its warm stone. A wire inside heats it. What happens to the power when I turn the voltage down?', draw: ['tank', 'stone', 'lizard', 'heat'] },
        { say: 'What do we know? At 120 volts, the stone takes 40 watts. Now there are only 60 volts. And the resistance of the wire stays the same.', given: ['V_1 = 120 V', 'P_1 = 40.0 W', 'V_2 = 60.0 V'], draw: 'volts' },
        { say: 'Power is current, times voltage.', w: 'P = I V', c: 'b', fine: 'No, that line is right. It is the power that the stone takes.' },
        { say: 'And the voltage? 60 is half of 120.', w: '[V_2 | V_1] = [60.0 V | 120 V] = 0.500', fine: 'No, that line is right. The new voltage is half of the old one.' },
        { say: 'So there is half of the voltage, and that means half of the power.', w: '[P_2 | P_1] = 0.500' }
      ],
      after: [
        { say: 'Half of 40 is 20. So now the stone takes 20 watts.', box: 'P_2 = 0.500 * 40.0 W = 20.0 W' },
        { say: 'And the lizard does not complain.' }
      ],
      hint: 'Look at my rule for the power. Is the voltage the only thing that changes?',
      caught: 'Oh no. I was almost done.',
      fix: [
        ['[P_2 | P_1] = 0.500 * 0.500', 'Right. Half of the voltage pushes only half of the current through the wire. So both of them are half.'],
        ['[P_2 | P_1] = 1.00', 'Then the stone would not notice any difference. But there are fewer volts now.'],
        ['[P_2 | P_1] = 2.00', 'With less voltage, the stone gets cooler, not warmer.']
      ],
      right: [
        { say: 'Half of a half is a quarter.', w: '[P_2 | P_1] = 0.500 * 0.500 = 0.250' },
        { say: 'And a quarter of 40 is 10. So now the stone takes only 10 watts.', box: 'P_2 = 0.250 * 40.0 W = 10.0 W', face: 'open' },
        { say: 'I turned down only one thing, the voltage. But it took the current down with it.', note: '"half the volts, half the amps"' }
      ],
      check: ['What else changes?', 'When you change one thing in a rule, look at all the others. With a new voltage, there is also a new current.'],
      tell: { model: 'The professor forgot that the current changes along with the voltage. With half the voltage, only half as much current flows through the same wire, so the power is half times half, which is a quarter. When one quantity changes, I would check every other one in the formula.',
        keys: ['With half the voltage, the current is also half, so the power is a quarter', 'A way to notice it, for example checking whether the current changes, too'] } },

    { id: 'doghouse', level: 3, title: 'The light in the doghouse',
      ask: 'A battery of 12.0 V feeds a lamp in a doghouse, far away in the yard. When the lamp glows, it has a resistance of 4.00 \u03a9. The long, thin cable has 2.00 \u03a9, there and back together. How much power does the lamp get?',
      sketch: { w: 400, h: 214, still: .5, yard: p => { p.add([[8, 200], [392, 200]], 1.3).c('g'); [100, 142, 186, 218, 376].forEach((x, i) => p.l(x, 199, x - 5, 190, .8).l(x + 2, 199, x + 3, 186 + i % 3, .8).l(x + 4, 199, x + 10, 191, .8)); p.c('o').cv([[60, 14], [46, 20], [42, 36], [50, 50], [66, 54]], false, 1.3).cv([[60, 14], [54, 28], [57, 44], [66, 54]], false, 1.1).c('s'); [[104, 26], [150, 52], [190, 20], [232, 44], [366, 24], [22, 78], [128, 84]].forEach(([x, y], i) => i % 2 ? p.dot(x, y, 1.6) : p.l(x - 4, y, x + 4, y, .7).l(x, y - 4, x, y + 4, .7)); p.c('k'); },
        house: p => { p.r4(248, 118, 106, 82, 1.3).pl([[236, 122], [301, 62], [366, 122]], false, 1.6).l(276, 200, 276, 164, 1.2).arc(301, 164, 25, Math.PI, TAU, 1.2).l(326, 164, 326, 200, 1.2).c('s'); [140, 162, 182].forEach(y => p.l(249, y, y < 150 ? 280 : 274, y, .6).l(y < 150 ? 322 : 328, y, 353, y, .6)); p.c('k'); },
        dog: (p, t) => p.at(301, 177, q => { const w = t ? Math.sin(t * 1.4) : 0, shut = t % 4.6 > 4.35; q.at(0, 0, z => { z.c('o').cv([[-12, -14], [0, -18], [12, -14], [15, -2], [9, 9], [0, 12], [-9, 9], [-15, -2], [-12, -14]], false, 1.2).cv([[-11, -14], [-20, -12], [-23, 0], [-18, 6], [-14, -2]], false, 1.2).cv([[11, -14], [20, -12], [23, 0], [18, 6], [14, -2]], false, 1.2).c('k'); if (shut) z.l(-8, -5, -3, -5, .9).l(3, -5, 8, -5, .9); else z.dot(-5.5, -5, 1.9).dot(5.5, -5, 1.9); z.dot(0, 1.5, 2.6).cv([[0, 3], [-3, 7], [-7, 5]], false, .8).cv([[0, 3], [3, 7], [7, 5]], false, .8); }, .06 * w); q.c('o').el(-12, 18.5, 7, 4.2, 1.1).el(12, 18.5, 7, 4.2, 1.1).c('k'); }),
        lamp: (p, t) => { const g = t ? .5 + .5 * Math.sin(t * 3) : .5; p.l(296, 91, 306, 91, 1.3).c('o').cv([[297, 92], [292, 102], [295, 110], [301, 113], [307, 110], [310, 102], [305, 92]], false, 1.2).l(301, 99, 301, 105, .9); [[-1, .1], [-.75, .7], [.75, .7], [1, .1]].forEach(([a, b]) => p.l(301 + a * 14, 103 + b * 13, 301 + a * (19 + 2 * g), 103 + b * (18 + 2 * g), .9)); p.c('k'); },
        cable: p => { p.c('b').cv([[62, 172], [82, 177], [96, 193], [130, 195], [166, 190], [204, 196], [230, 193], [239, 180], [240, 150]], false, 1.1).pl([[240, 150], [240, 124], [250, 114], [298, 70], [298.5, 90]], false, 1.1).cv([[62, 184], [78, 187], [92, 199], [130, 200], [168, 195], [206, 201], [236, 199], [244.5, 184], [244.5, 152]], false, 1.1).pl([[244.5, 152], [244.5, 125], [252, 118], [303.5, 72], [303.5, 90]], false, 1.1).c('k').r4(18, 158, 44, 42, 1.3).c('r').l(26, 170, 36, 170, 1.3).l(31, 165, 31, 175, 1.3).c('b').l(44, 170, 54, 170, 1.3).c('k'); },
        data: p => { p.t('12.0 V', 40, 143, { a: 'center', s: 19 }).t('2.00 #O', 152, 170, { a: 'center', s: 19 }).t('4.00 #O', 336, 80, { s: 18 }); },
        drops: p => { p.c('r').t('4.00 V', 152, 146, { a: 'center', s: 19 }).t('8.00 V', 336, 57, { s: 18 }).c('k'); } },
      steps: [
        { say: 'There is a light in the doghouse, far away from the battery. The cable is long and thin. How much power does the lamp get?', draw: ['yard', 'house', 'dog', 'lamp', 'cable'] },
        { say: 'What do we know? The battery has 12 volts. The cable has 2 ohms, there and back. And the lamp has 4 ohms.', given: ['V = 12.0 V', 'R_{cable} = 2.00 #O', 'R_{lamp} = 4.00 #O'], draw: 'data' },
        { say: 'The cable and the lamp are in a row. So here I can add them up. That is 6 ohms.', w: 'R = 2.00 #O + 4.00 #O = 6.00 #O', fine: 'No, that line is right. The same current goes through the cable and through the lamp, so they are in a row.' },
        { say: 'Now the current. 12 volts, divided by 6 ohms, is 2 amps.', w: 'I = [12.0 V | 6.00 #O] = 2.00 A', fine: 'No, that line is right. The battery has to push the current through both of them.' },
        { say: 'And the power of the lamp? I take voltage squared, divided by resistance.', w: 'P_{lamp} = [V_{lamp}^2 | R_{lamp}]', c: 'b', fine: 'No, that line is right. It is current times voltage, with Ohm\u2019s law put in.' },
        { say: 'The voltage is 12 volts, and the lamp has 4 ohms. I put both of them in.', w: 'P_{lamp} = [(12.0 V)^2 | 4.00 #O]' }
      ],
      after: [
        { say: '144 divided by 4 is 36. So the lamp gets 36 watts.', box: 'P_{lamp} = 36.0 W' },
        { say: 'The battery gives only 24 watts, 12 volts times 2 amps. And the lamp gets 36 of them. What a lamp.', note: '36.0 W > 24.0 W' }
      ],
      hint: 'Follow the current through the cable. What happens to the volts on the way?',
      caught: 'So you were paying attention. That is the line.',
      fix: [
        ['V_{lamp} = I R_{lamp}', 'Right. I need the voltage of the lamp alone. That is the current, times the resistance of the lamp.'],
        ['V_{lamp} = I R_{cable}', 'Those are the volts that get lost in the cable. The lamp has a different resistance.'],
        ['V_{lamp} = I R', 'That is 12 volts again. It is the voltage of the cable and the lamp together.']
      ],
      right: [
        { say: '2 amps times 4 ohms is 8 volts. The other 4 volts get lost in the cable.', w: 'V_{lamp} = (2.00 A)(4.00 #O) = 8.00 V', draw: 'drops' },
        { say: '64 divided by 4 is 16. So the lamp gets 16 watts.', box: 'P_{lamp} = [(8.00 V)^2 | 4.00 #O] = 16.0 W', face: 'open' },
        { say: 'The battery gives 24 watts. 16 of them reach the lamp, and the other 8 warm up the cable. Now it fits.', note: '16.0 W + 8.0 W = 24.0 W' }
      ],
      check: ['Whose voltage is it?', 'For one part of a circuit, take the voltage, the current and the resistance of this one part. Do not mix it with the whole.'],
      tell: { model: 'The professor gave the lamp all of the 12.0 V. But the cable is in series with it and takes 4.00 V, so the lamp gets only 8.00 V. In my own work, I would write next to every voltage which part it belongs to.',
        keys: ['The cable takes some of the voltage, so the lamp gets less than 12.0 V', 'A way to notice it, for example writing down which part each voltage belongs to'] } }
  ];
})();
