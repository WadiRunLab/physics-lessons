/* Unit 12, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, TAU = Math.PI * 2;

  /* a llama that looks to the right, the feet at 0,0, about 104 high. t: it chews and moves its tail */
  const llama = (p, t) => {
    const j = 1.6 * Math.sin(t * 5), a = .16 * Math.sin(t * 2.1);
    p.c('o').cv([[25, -58], [16, -64], [2, -61], [-12, -65], [-26, -60], [-37, -52], [-38, -40], [-33, -31], [-20, -27], [-6, -30], [8, -26], [22, -30], [31, -38]]);
    p.cv([[25, -58], [28, -70], [28, -84], [31, -94], [39, -99], [47, -97], [57, -92], [62, -87], [60, -82], [51, -80], [43, -79], [41, -70], [41, -56], [38, -45], [31, -38]]);
    p.cv([[33, -96], [31, -105], [34, -110], [38, -99]], false, .9).cv([[40, -99], [41, -108], [45, -112], [46, -98]], false, .9).cv([[34, -88], [32, -80], [34, -72], [32, -62]], false, .6).cv([[-24, -50], [-15, -46], [-7, -50]], false, .6).cv([[0, -44], [9, -40], [17, -44]], false, .6);
    [[-30, -30, -32], [-22, -27, -20], [17, -28, 16], [25, -33, 27]].forEach(([x, y, z]) => p.pl([[x, y], [z, -2], [z + 7, -2]]));
    p.at(-37, -50, z => z.cv([[0, 0], [-9, -5], [-14, 1], [-10, 7]], false, 1), a);
    p.c('k').dot(48, -90, 1.9).cv([[52, -83.5 + j * .3], [56, -82.5 + j], [60, -84.5 + j * .3]], false, .8).dot(60, -88, 1).c('k');
  };
  /* a proton with a friendly face, its plus in the middle */
  const proton = (p, x, y, r) => p.c('r').o(x, y, r, 1.2).l(x - r * .42, y + r * .22, x + r * .42, y + r * .22, 1).l(x, y - r * .2, x, y + r * .64, 1).dot(x - r * .4, y - r * .34, r * .15).dot(x + r * .4, y - r * .34, r * .15).c('k');
  /* the electric guitar: the neck runs to the right, the pickup in the middle of the body at 0,0. y: how far the swinging string is out */
  const guitar = (p, y) => {
    p.c('r').cv([[40, -8], [47, -17], [60, -30], [56, -40], [40, -39], [22, -30], [2, -28], [-20, -35], [-42, -40], [-60, -26], [-65, 0], [-60, 25], [-42, 39], [-20, 34], [2, 26], [20, 29], [34, 37], [46, 33], [46, 20], [40, 8]], false, 1.4).c('k');
    p.r4(40, -7, 108, 14); [56, 71, 85, 98, 110, 121, 131, 140].forEach(x => p.l(x, -7, x, 7, .6)); [78, 104, 126].forEach(x => p.dot(x, 0, 1.4));
    p.cv([[148, -7], [157, -13], [176, -17], [190, -14], [190, -4], [178, 4], [160, 7], [148, 7]]); [158, 168, 178].forEach(x => p.o(x, -20 - (x - 158) * .12, 2.6, .8));
    p.r4(-44, -11, 7, 22).r4(-5, -12, 10, 24, 1.2).o(-34, 24, 4, .9).o(-20, 22, 4, .9);
    p.c('s'); [-5.4, -1.8, 5.4].forEach(q => p.l(-40, q, 152, q * .9, .5)); p.c('b').cv([[-40, 1.8], [8, 1.8 + y * .8], [56, 1.8 + y], [104, 1.8 + y * .8], [152, 1.6]], false, .9).c('k');
  };

  L.catches['unit-12'] = [
    { id: 'charger', level: 1, title: 'The transformer in a charger',
      ask: 'An old phone charger has a transformer inside. The first coil, at the outlet, has 480 turns. The second coil, for the phone, has 20 turns. The outlet has 120 V. Leave out all losses. How big is the voltage of the second coil?',
      sketch: { w: 400, h: 200, still: 3.4,
        outlet: p => { p.r4(10, 66, 34, 50, 1.4).l(20, 79, 20, 92, 1.6).l(34, 79, 34, 92, 1.6).arc(27, 105, 4, Math.PI, TAU + .2, 1).l(23, 107, 31, 107, .9); },
        inside: p => { p.c('s').cv([[82, 40], [90, 30], [170, 28], [254, 30], [262, 40], [263, 96], [262, 150], [254, 160], [170, 162], [90, 160], [82, 150], [81, 96], [82, 40]], false, .9).c('k'); p.r4(112, 46, 102, 98, 1.3).r4(136, 70, 54, 50, 1.1);
          p.c('r').pl([[44, 78], [92, 78], [104, 70]]); for (let q = 0; q < 9; q++) p.l(104, 70 + q * 5.6, 144, 73 + q * 5.6, 1.1); p.pl([[112, 121], [64, 121], [64, 104], [44, 104]]);
          p.c('b'); for (let q = 0; q < 2; q++) p.l(182, 84 + q * 9, 222, 87 + q * 9, 1.4); p.l(222, 87, 230, 87).l(214, 104, 230, 104).c('k').r4(230, 79, 24, 33).wave(235, 249, 90, 3.4, 14, 0, 1).l(235, 102, 249, 102, 1).cv([[254, 96], [271, 98], [277, 130], [285, 178], [312, 188], [340, 184], [341, 170]], false, 1.2); },
        flux: (p, t) => { const k = 34 * Math.sin(t * 2.2 + .6); p.c('v'); if (Math.abs(k) > 4) p.a(163 - k, 58, 163 + k, 58, { h: 8 }).a(163 + k, 132, 163 - k, 132, { h: 8 }); p.c('k'); },
        phone: (p, t) => { const u = t ? loop(t, 5, 1.6) : .15; p.cv([[308, 34], [314, 26], [341, 25], [368, 26], [374, 34], [375, 98], [374, 160], [368, 168], [341, 170], [314, 168], [308, 160], [307, 98], [308, 34]], false, 1.4).l(334, 33, 348, 33, 1); p.r4(320, 128, 38, 18, 1.1).r4(358, 133, 4, 8, 1); p.c('g'); for (let i = 0; i < 4; i++) if (u > .06 + i * .27) p.l(325.5 + i * 9, 132, 325.5 + i * 9, 142, 2.6);
          p.c('k'); const e = 1.4 + 2.2 * u; [328, 354].forEach(x => { p.dot(x, 76, 2.3); p.l(x - 6, 76 - e - 2, x + 6, 76 - e - 2, .9); }); p.cv([[329, 95 - 2 * u], [335, 95 + 3.4 * u], [341, 95 + 5 * u], [347, 95 + 3.4 * u], [353, 95 - 2 * u]], false, 1.1); },
        names: p => { p.t('120 V', 28, 46, { a: 'center', s: 19 }).c('r').t('N_p', 122, 180, { a: 'center' }).c('b').t('N_s', 208, 180, { a: 'center' }).c('k'); } },
      steps: [
        { say: 'An old phone charger has a transformer inside. Two coils share a ring of iron. How big is the voltage of the second coil?', draw: ['outlet', 'inside', 'flux', 'phone'] },
        { say: 'What do we know? The outlet has 120 volts. The first coil, with the small p, has 480 turns. The second coil, with the small s, has only 20.', given: ['V_p = 120 V', 'N_p = 480 turns', 'N_s = 20 turns'], draw: 'names' },
        { say: 'First I compare the coils. 480 divided by 20 is 24. So the first coil has 24 times as many turns.', w: '[N_p | N_s] = [480 | 20] = 24.0', fine: 'No, that line is right. The first coil really has 24 times as many turns.' },
        { say: 'The same number holds for the voltages. So the second coil has 24 times the voltage of the outlet.', w: 'V_s = 24.0 * V_p' }
      ],
      after: [
        { say: '24 times 120 volts is 2,880 volts.', box: 'V_s = (24.0)(120 V) = 2,880 V' },
        { say: 'That is a lot for a phone. It should be full in no time.', note: '"full in no time"' }
      ],
      hint: 'Does a phone need more voltage than the outlet has?',
      caught: 'I was so proud of that line. But you are right.',
      fix: [
        ['V_s = [V_p | 24.0]', 'Right. The second coil has fewer turns, so its voltage is lower.'],
        ['V_s = V_p - 24.0 V', '24 is a ratio. It says how many times, not how many volts.'],
        ['V_s = V_p', 'That is true only when both coils have the same number of turns.']
      ],
      right: [
        { say: '120 divided by 24 is 5. The second coil has 5 volts. That sounds more like a phone.', box: 'V_s = [120 V | 24.0] = 5.00 V', face: 'open' },
        { say: 'The 24 was right. I only used it in the wrong direction. One look at the two coils would have told me.', note: '"fewer turns: the voltage goes down"' }
      ],
      check: ['Up or down?', 'Decide first whether the answer has to be bigger or smaller. Then choose whether you multiply or divide.'],
      tell: { model: 'The professor multiplied the 120 V by 24 instead of dividing. Every turn has the same voltage, so the second coil, with fewer turns, has less, only 5.00 V. I would first check which coil has more turns, because that one has the higher voltage.',
        keys: ['The second coil has fewer turns, so its voltage is lower, not higher', 'A way to notice it, for example comparing the turns of both coils first'] } },

    { id: 'north', level: 2, title: 'The wire that points north',
      ask: 'At a place near the equator, the magnetic field of the Earth is level and points exactly north, with 3.00 \u00d7 10^{\u22125} T. A straight power line runs exactly north, too, and carries a steady current of 800 A to the north. How strong is the force of this field on 100 m of the wire?',
      sketch: { w: 400, h: 210, still: 1.2,
        line: p => { p.ground(8, 392, 190); [46, 354].forEach(x => { p.l(x - 17, 190, x - 3, 62).l(x + 17, 190, x + 3, 62).l(x - 13, 154, x + 9, 118, .7).l(x + 13, 154, x - 9, 118, .7).l(x - 9, 118, x + 6, 88, .7).l(x + 9, 118, x - 6, 88, .7).l(x - 13, 154, x + 13, 154, .7).l(x - 9, 118, x + 9, 118, .7).l(x - 6, 88, x + 6, 88, .7).l(x - 3, 62, x + 3, 62).l(x, 62, x, 54, 1.6); }); p.w(1.7).l(8, 52, 392, 52).w(1); },
        llama: (p, t) => { p.at(130, 190, z => llama(z, t), 0, .86); },
        current: (p, t) => { p.c('o'); for (let i = 0; i < 6; i++) p.dot(14 + ((t * 42 + i * 63) % 374), 52, 3.1); p.a(176, 34, 232, 34, { w: 1.3 }).t('I', 246, 34, { a: 'center' }).c('k'); },
        field: p => { p.c('v'); [[206, 82, 304, 82], [206, 104, 304, 104]].forEach(q => p.a(...q, { w: 1.2 })); p.t('B', 320, 93, { a: 'center' }).c('k'); },
        compass: p => { p.o(238, 152, 27, 1.3).o(238, 152, 22, .5).c('r').pl([[258, 152], [238, 146], [238, 158]], true).l(240, 149, 252, 152, .8).l(240, 155, 252, 152, .8).l(241, 152, 254, 152, .8).c('b').pl([[218, 152], [238, 146], [238, 158]], true).c('k').dot(238, 152, 1.6).t('"north"', 294, 146, { a: 'center', s: 18 }).a(274, 163, 314, 163, { w: 1.1, h: 9 }); } },
      steps: [
        { say: 'This power line runs exactly north. How hard does the magnetic field of the Earth push on the wire?', draw: ['line', 'llama', 'current'] },
        { say: 'What do we know? The field, which also points north. The current. And 100 meters of wire.', given: ['B = 3.00 * 10^{-5} T', 'I = 800 A', 'L = 100 m'], draw: ['field', 'compass'] },
        { say: 'The force is current times length times field. But the direction counts, too. So there is also the sine of the angle theta.', w: 'F = I L B sin #t', c: 'b', fine: 'No, that line is right. This rule works for a wire in any direction.' },
        { say: 'First I multiply these three. That is 2.4 newtons.', w: 'I L B = (800 A)(100 m)(3.00 * 10^{-5} T) = 2.40 N', fine: 'No, that line is right. The numbers and the units fit.' },
        { say: 'Now the angle. A magnetic force is always at a right angle to the field. So theta is 90 degrees.', w: '#t = 90.0#o' }
      ],
      after: [
        { say: 'The sine of 90 degrees is 1. So the force is 2.4 newtons.', box: 'F = (2.40 N) sin 90.0#o = 2.40 N' },
        { say: 'That is about the weight of a cup of coffee. I expected more from a planet.', note: '"a cup of coffee, on 100 meters"' }
      ],
      hint: 'Which way does the current run? And which way does the field point?',
      caught: 'Oh no. I was almost done.',
      fix: [
        ['#t = 0#o', 'Right. Theta is the angle between the current and the field, and here both point north.'],
        ['#t = 45.0#o', 'That would fit a wire that runs northeast.'],
        ['B = 0 T', 'Then a compass would not work at the equator. But it does.']
      ],
      right: [
        { say: 'The sine of zero is zero. So the field does not push on this wire at all.', box: 'F = (2.40 N) sin 0#o = 0 N', face: 'open' },
        { say: 'If the line ran east, 2.4 newtons would be right. The force is always at a right angle to the field. But a wire can run any way it likes.', note: '"along the field: no push"' }
      ],
      check: ['Which angle is it?', 'Before you use a sine or a cosine, say in words between which two things the angle lies.'],
      tell: { model: 'The professor used the 90.0\u00b0 between the force and the field. But theta is between the current and the field, and both point north, so it is zero and there is no magnetic force. Before I use a sine, I would draw both arrows and mark the angle between them.',
        keys: ['Theta is the angle between current and field, and here it is zero', 'A way to notice it, for example drawing the current and the field as arrows'] } },

    { id: 'guitar', level: 2, title: 'The voice of a guitar',
      ask: 'Under the strings of an electric guitar sits a coil with 7,000 turns of thin wire, with small magnets in it. A steel string vibrates, and the flux through every turn of the coil changes by 2.00 \u00d7 10^{\u22128} T\u00b7m^{2} in 1.00 ms. How big is the average voltage of the coil during this time?',
      sketch: { w: 400, h: 206, still: .3,
        all: (p, t) => { const y = 5 * Math.sin(t * 9) * (.35 + .65 * Math.exp(-(t % 5) * .5)); p.at(66, 148, z => guitar(z, y), -1.7, .72); p.at(262, 102, z => { z.c('s').o(0, 0, 94, .9).c('k'); z.r4(-15, -22, 30, 98, 1.2).l(-15, 27, 15, 27).c('r').t('"N"', 0, -7, { a: 'center', s: 22 }).c('b').t('"S"', 0, 62, { a: 'center', s: 22 }); z.c('s'); [[1, 8], [-1, 8], [1, 21], [-1, 21]].forEach(([k, x]) => z.cv([[k * 6, -24], [k * x, -40], [k * x * 1.7, -58 - y * .5]], false, .7)); z.c('b').l(-80, -44 - y * 1.7, 80, -44 - y * 1.7, 2.2).c('k'); }); },
        zoom: p => { p.c('s').o(66, 148, 16, .8).dash(70, 132, 212, 23, 9).dash(74, 163, 206, 178, 9).c('o'); for (let q = 0; q < 7; q++) p.l(234, 110 + q * 6, 290, 113 + q * 6, 1.3); p.cv([[290, 149], [318, 151], [346, 150], [378, 150]]).cv([[277, 107], [310, 105], [346, 106], [378, 106]]).o(382, 150, 3.6).o(382, 106, 3.6).c('k'); },
        names: p => { p.c('b').t('"steel string"', 262, 33, { a: 'center', s: 16 }).c('o').t('"7,000"', 136, 118, { a: 'center', s: 18 }).t('"turns"', 136, 136, { a: 'center', s: 18 }).l(163, 128, 230, 128, .7).c('k'); } },
      steps: [
        { say: 'An electric guitar has a coil under its strings, with small magnets in it. When a steel string vibrates, the coil makes a voltage. How big is it?', draw: ['all', 'zoom'] },
        { say: 'What do we know? The coil has 7,000 turns. And in one millisecond, the flux through every turn changes a tiny bit.', given: ['N = 7,000 turns', '#D#F = 2.00 * 10^{-8} T#.m^2', '#Dt = 1.00 ms'], draw: 'names' },
        { say: 'A flux that changes makes a voltage. It is the change of the flux, divided by the time.', w: '"voltage" = [#D#F | #Dt]', c: 'b' }
      ],
      after: [
        { say: 'I need the time in seconds. One millisecond is a thousandth of a second.', w: '#Dt = 1.00 ms = 0.00100 s', fine: 'No, that line is right. A second has a thousand milliseconds.' },
        { say: 'I divide, and the voltage is 2 times 10 to the minus 5 volts.', box: '"voltage" = [2.00 * 10^{-8} T#.m^2 | 0.00100 s] = 2.00 * 10^{-5} V' },
        { say: 'That is 20 millionths of a volt. The neighbors will love this guitar.', note: '"a very quiet guitar"' }
      ],
      hint: 'The problem tells me three things. Did I use all of them?',
      caught: 'So you were paying attention. That is the line.',
      fix: [
        ['"voltage" = N [#D#F | #Dt]', 'Right. Every turn makes this voltage. They are all in a row, so they add up.'],
        ['"voltage" = [1 | N] [#D#F | #Dt]', 'Then more turns would mean less voltage. Nobody would wind 7,000 of them.'],
        ['"voltage" = N [#Dt | #D#F]', 'That is upside down. Then a slow change would make a high voltage.']
      ],
      right: [
        { say: 'First one turn. I divide by a thousandth of a second. That is 2 times 10 to the minus 5 volts.', w: '[#D#F | #Dt] = [2.00 * 10^{-8} T#.m^2 | 0.00100 s] = 2.00 * 10^{-5} V' },
        { say: 'And now all 7,000 of them. That is 0.14 volts. An amplifier does the rest.', box: '"voltage" = (7,000)(2.00 * 10^{-5} V) = 0.140 V', face: 'open' },
        { say: 'I read the 7,000 out loud, and then I never used it. A number that is left over is a warning.', note: '"a number left over? look again"' }
      ],
      check: ['Is a number left over?', 'At the end, look at the given values again. If you did not use one of them, ask yourself why.'],
      tell: { model: 'Only one turn was counted, but the coil has 7,000 of them. Each turn makes this voltage, and they are all in a row, so the voltages add up. When I am done, I would mark every given number that I used and see whether one is left.',
        keys: ['Every one of the 7,000 turns makes this voltage, so the voltages add up', 'A way to notice it, for example looking for a given number that was not used'] } },

    { id: 'circle', level: 3, title: 'Twice as fast in the magnet',
      ask: 'Between the poles of a magnet, the field is the same everywhere. A proton flies at a right angle to this field, on a circle with a radius of 5.00 cm. A second proton flies at a right angle to the same field, twice as fast. What is the radius of its circle?',
      sketch: { w: 400, h: 216, still: .55,
        magnet: p => { p.w(1.2).l(20, 10, 20, 40).l(260, 10, 260, 40).arc(140, 40, 120, Math.PI, 0, 1, 29).arc(140, 10, 120, Math.PI, 0, .7, 29).el(140, 156, 120, 29).l(20, 156, 20, 178).l(260, 156, 260, 178).arc(140, 178, 120, Math.PI, 0, 1, 29).w(1); p.c('r').t('"N"', 140, 54, { a: 'center', s: 24 }).c('b').t('"S"', 140, 197, { a: 'center', s: 19 }).c('v'); [34, 66, 214, 246].forEach(x => { const y = 29 * Math.sqrt(1 - Math.pow((x - 140) / 120, 2)); p.a(x, 47 + y, x, 148 + y * .4, { w: .8, h: 9 }); }); p.t('B', 262, 104).c('k'); },
        one: (p, t) => { const a = t * 1.7 + .9; p.c('s').el(140, 108, 45, 13, .8); proton(p, 140 + 45 * Math.cos(a), 108 - 13 * Math.sin(a), 9); },
        names: p => { p.dot(140, 108, 2).c('g').l(140, 108, 185, 108, .9).t('r_1', 197, 108, { a: 'center', s: 18 }); proton(p, 300, 82, 9); p.c('b').a(313, 82, 341, 82, { w: 1.3 }).t('v_1', 356, 80, { a: 'center', s: 19 }); proton(p, 300, 130, 9); p.c('b').a(313, 130, 369, 130, { w: 1.3 }).t('v_2', 384, 128, { a: 'center', s: 19 }).c('k'); },
        two: (p, t) => { const a = t * 1.7 + 3.6; p.c('s').el(140, 108, 90, 26, .8); proton(p, 140 + 90 * Math.cos(a), 108 - 26 * Math.sin(a), 9); } },
      steps: [
        { say: 'In the field of a magnet, a proton flies in a circle. Now there is a second one, twice as fast. How big is its circle?', draw: ['magnet', 'one'] },
        { say: 'What do we know? The radius of the first circle is 5 centimeters. And the second proton has twice the speed of the first one.', given: ['r_1 = 5.00 cm', 'v_2 = 2 v_1'], draw: 'names' },
        { say: 'The field pushes a proton from the side. This force is charge times speed times field.', w: 'F = q v B', c: 'b', fine: 'No, that line is right. The protons fly at a right angle to the field, so I do not need a sine.' },
        { say: 'Twice the speed, twice the force.', w: 'F_2 = 2 F_1', fine: 'No, that line is right. Both protons have the same charge, and the field is the same.' },
        { say: 'The force keeps the proton on its circle. So the radius is mass times speed squared, divided by the force.', w: 'r = [m v^2 | F]', c: 'b', fine: 'No, that line is right. The push of the field points to the center, and that is what a circle needs.' },
        { say: 'The force is below the line, and it is twice as big. So the radius is half as big.', w: 'r_2 = [r_1 | 2]' }
      ],
      after: [
        { say: 'Half of 5 centimeters is 2.5 centimeters.', box: 'r_2 = [5.00 cm | 2] = 2.50 cm' },
        { say: 'So the faster it flies, the tighter it turns. I wish my car could do that.', note: '"faster, and a smaller circle"' }
      ],
      hint: 'What is different for the second proton? Look for it in every line.',
      caught: 'My secret is out. This line is wrong.',
      fix: [
        ['r_2 = 2 r_1', 'Right. The speed is above the line, too, and it is squared. That is four times as much, divided by two.'],
        ['r_2 = 4 r_1', 'You saw that the speed is squared. But now the force is missing. It is twice as big.'],
        ['r_2 = r_1', 'Then the two changes would cancel. But the speed is squared, and the force is not.']
      ],
      right: [
        { say: 'I put in the force, and one speed cancels. Now the speed is there only once, above the line.', w: 'r = [m v^2 | q v B] = [m v | q B]', c: 'b' },
        { say: 'Twice the speed, twice the radius. That is 10 centimeters.', box: 'r_2 = 2 (5.00 cm) = 10.0 cm', face: 'open', draw: 'two' },
        { say: 'I doubled the speed in one place and forgot it in the other. And look, both protons need the same time for one round.', note: '"v is in two places"' }
      ],
      check: ['What else changes?', 'When you double something, look for it in the whole formula. It may be there more than once.'],
      tell: { model: 'The professor doubled the force but forgot the speed squared on top. For the same circle, a proton twice as fast needs four times the force but gets only twice as much, so its circle is twice as big. I would mark the speed everywhere in the formula.',
        keys: ['The speed is also on top, squared, so the radius is twice as big', 'A way to notice it, for example looking for the speed in the whole formula'] } }
  ];
})();
