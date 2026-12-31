/* Chapter 23, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const TAU = Math.PI * 2, { sin, cos, PI } = Math;

  /* an owl from the front, its feet at 0,0, about 66 high. look: where its eyes go, [x, y] from -1 to 1. tilt: its head */
  const owl = (p, look, tilt) => {
    p.c('o').cv([[-17, -30], [-21, -16], [-16, -4], [0, -1], [16, -4], [21, -16], [17, -30]]).cv([[-17, -28], [-25, -18], [-22, -6], [-15, -8]], false, .9).cv([[17, -28], [25, -18], [22, -6], [15, -8]], false, .9);
    [[-7, -20], [0, -20], [7, -20], [-4, -13], [4, -13]].forEach(([x, y]) => p.cv([[x - 3, y], [x, y + 3], [x + 3, y]], false, .6)); [-7, 7].forEach(x => p.cv([[x - 4, 1], [x - 3, -3], [x, -1], [x + 3, -3], [x + 4, 1]], false, .9));
    p.at(0, -40, z => { z.cv([[-17, 10], [-21, -4], [-20, -22], [-11, -15], [0, -17], [11, -15], [20, -22], [21, -4], [17, 10], [0, 15], [-17, 10]]).c('k'); [-8.6, 8.6].forEach(x => { z.o(x, -3, 7.6, 1).dot(x + look[0] * 3.2, -3 + look[1] * 3.2, 2.9); }); z.c('o').pl([[-3, 3], [3, 3], [0, 9]], true, 1).c('k'); }, tilt || 0);
  };
  /* a raccoon that looks out of a window: only the head, its middle at 0,0 */
  const raccoon = (p, blink) => {
    p.c('s').cv([[-15, -2], [-14, -13], [-17, -22], [-7, -16], [0, -17], [7, -16], [17, -22], [14, -13], [15, -2], [8, 8], [0, 11], [-8, 8], [-15, -2]]); [-1, 1].forEach(k => p.cv([[k * 3, -4], [k * 8, -8], [k * 13, -4], [k * 10, 2], [k * 4, 1], [k * 3, -4]], false, 1.3)); p.shade(-13, -7, 9, 8, 3).shade(4, -7, 9, 8, 3);
    p.c('k'); [-7, 7].forEach(x => blink ? p.l(x - 2.4, -3, x + 2.4, -3, 1) : p.dot(x, -3, 2.1)); p.dot(0, 4, 2).cv([[-4, 7], [-1.6, 8.6], [0, 6.6], [1.6, 8.6], [4, 7]], false, .8);
  };
  /* a penguin in front of an audience, its feet at 0,0, about 80 high. o: how far its beak is open, w: its wings, from 0 down to 1 up */
  const penguin = (p, o, w) => {
    p.c('k').cv([[-11, -58], [-20, -42], [-23, -22], [-17, -5], [0, -2], [17, -5], [23, -22], [20, -42], [11, -58]]).cv([[-8, -50], [-13, -32], [-13, -14], [0, -8], [13, -14], [13, -32], [8, -50]], false, .8).cv([[-12, -56], [-16, -68], [-9, -79], [0, -82], [9, -79], [16, -68], [12, -56], [0, -52], [-12, -56]]);
    p.cv([[-9, -61], [-11, -70], [-5, -75], [0, -71], [5, -75], [11, -70], [9, -61], [0, -57], [-9, -61]], false, .7).dot(-4.6, -68, 1.8).dot(4.6, -68, 1.8);
    [-1, 1].forEach(k => { const a = .35 + 1.5 * w, x = k * 19, y = -44; p.cv([[x, y], [x + k * 15 * sin(a), y + 15 * cos(a)], [x + k * 27 * sin(a * 1.1), y + 27 * cos(a * 1.1)], [x + k * 16 * sin(a * .72), y + 21 * cos(a * .72)], [x + k * 1, y + 16]], false, 1.1); });
    p.c('o').pl([[-4, -64], [0, -66.5], [4, -64], [0, -63 + o * .4], [-4, -64]]); if (o > 1) p.cv([[-3.4, -63], [0, -61.5 + o], [3.4, -63]], false, 1); [-8, 8].forEach(x => p.cv([[x - 6, 0], [x - 4, -4], [x, -5], [x + 4, -4], [x + 6, 0], [x - 6, 0]], false, 1)); p.c('r').pl([[-7, -54], [-7, -47], [7, -54], [7, -47]], true, 1).c('k');
  };
  const note = (p, x, y, k) => p.el(x, y, 3.4 * k, 2.6 * k, 1).dot(x, y, 2 * k).l(x + 3.2 * k, y, x + 3.8 * k, y - 13 * k, .9).cv([[x + 3.8 * k, y - 13 * k], [x + 8 * k, y - 10 * k], [x + 8 * k, y - 6 * k]], false, .9);

  L.catches['chapter-23'] = [
    { id: 'globe', level: 1, title: 'The floating globe',
      ask: 'A small globe floats in the air under an electromagnet. When it sinks a little, the current in the coil rises from 0.300 A to 0.500 A in 0.0100 s and pulls it up again. The coil has an inductance of 0.200 H. How big is the average voltage that the coil makes against this change?',
      sketch: { w: 400, h: 214, still: 1.1,
        stand: p => { p.w(1.3).pl([[122, 196], [278, 196], [270, 184], [130, 184]], true).cv([[250, 184], [276, 150], [286, 110], [280, 62], [256, 26], [218, 18]]).cv([[262, 184], [288, 152], [298, 110], [292, 56], [264, 16], [218, 10]]).w(1).r4(182, 10, 36, 50, 1.3); p.c('o'); for (let i = 0; i < 7; i++) p.l(173, 17 + i * 5.6, 227, 20 + i * 5.6, 1.3); p.c('k').l(8, 196, 392, 196, 1.2); },
        floating: (p, t) => { const b = 5 * sin(t * 1.9), y = 126 + b, k = .5 + .065 * (b + 5); p.c('v'); [-12, -4, 4, 12].forEach(x => p.cv([[200 + x, 64], [200 + x * 1.25, 74 + b * .5], [200 + x, 86 + b]], false, k)); p.c('b').o(200, y, 37, 1.3).c('g').cv([[176, y - 18], [186, y - 27], [197, y - 24], [193, y - 14], [198, y - 6], [190, y + 2], [184, y - 6], [176, y - 18]]).cv([[191, y + 6], [201, y + 5], [205, y + 14], [198, y + 28], [193, y + 18], [191, y + 6]]).cv([[210, y - 26], [222, y - 22], [231, y - 10], [226, y - 2], [231, y + 8], [221, y + 20], [214, y + 8], [209, y - 2], [214, y - 12], [210, y - 26]]).c('k');
          p.c('s').r4(40, 186, 62, 10, 1).r4(46, 176, 54, 10, 1).l(50, 176, 50, 186, .8).l(46, 186, 46, 196, .8).c('k'); p.at(72, 175, z => owl(z, [.95, .5 + .09 * b], .05 * sin(t * .8))); },
        names: p => { p.c('o').t('"coil"', 148, 36, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'This globe floats in the air. A coil holds it from above. When the current in the coil grows, the coil works against that. With how many volts?', draw: ['stand', 'floating'] },
        { say: 'What do we know? The current rises from 0.3 to 0.5 amps. That takes a hundredth of a second. And the inductance of the coil is 0.2 henries.', given: ['I_1 = 0.300 A', 'I_2 = 0.500 A', '#Dt = 0.0100 s', 'L = 0.200 H'], draw: 'names' },
        { say: 'This is the rule for a coil. The voltage is the inductance, times delta I, divided by the time.', w: 'V = L [#DI | #Dt]', c: 'b', fine: 'No, that line is right. With less time for the same change, the voltage is higher.' },
        { say: 'Delta I is the current that flows now. That is 0.5 amps.', w: '#DI = 0.500 A' }
      ],
      after: [
        { say: '0.2 times 0.5 is 0.1. I divide by 0.01, and that is 10 volts.', box: 'V = (0.200 H) [0.500 A | 0.0100 s] = 10.0 V' },
        { say: '10 volts, because the Earth went down a little. That sounds fair.', note: '"the Earth went down a little"' }
      ],
      hint: 'What would this coil do if the current stayed at 0.5 amps all day?',
      caught: 'Yes, right there. I could not hide it from you.',
      fix: [
        ['#DI = 0.500 A - 0.300 A', 'Right. Delta means change. That is the new current minus the old one.'],
        ['#DI = 0.500 A + 0.300 A', 'You added the old current and the new one. A change is a difference.'],
        ['#DI = 0.300 A', 'That is the current from before. How much does it grow?']
      ],
      right: [
        { say: '0.5 minus 0.3 is 0.2 amps.', w: '#DI = 0.500 A - 0.300 A = 0.200 A' },
        { say: '0.2 times 0.2 is 0.04. I divide by 0.01, and that is 4 volts.', box: 'V = (0.200 H) [0.200 A | 0.0100 s] = 4.00 V', face: 'open' },
        { say: 'Half an amp that stays the same makes no voltage at all in this coil. It only works against a change.', note: '#D "asks: how much does it change?"' }
      ],
      check: ['How much, or how much more?', 'A delta asks for a change. So take the new value minus the old one, not the new value alone.'],
      tell: { model: 'The professor used the new current, not how much it grew. A coil only works against a change, so delta *I* is the new current minus the old one, 0.200 A. Whenever I see a delta, I would look for two values and subtract them.',
        keys: ['Only the change in the current counts, the new value minus the old one', 'A way to notice it, for example looking for two values at every delta'] } },

    { id: 'podcast', level: 2, title: 'The podcast by the street',
      ask: 'You record a podcast next to a street. In front of your window, a truck waits at a red light, and its engine rumbles at 20.0 Hz. A capacitor in the wire of the microphone should keep the rumble out. For the rumble, its reactance is 10,000 \u03a9. How big is it for a tone of 2,000 Hz in your voice?',
      sketch: { w: 400, h: 210, still: .5,
        room: p => { p.l(8, 192, 392, 192, 1.3).l(222, 192, 222, 150, 1.5).l(230, 192, 230, 150, 1.5).l(218, 150, 234, 150, 1.3).l(222, 60, 222, 12, 1.5).l(230, 60, 230, 12, 1.5).l(218, 60, 234, 60, 1.3).l(70, 142, 210, 142, 1.5).l(80, 142, 78, 192).l(202, 142, 204, 192); p.r4(24, 162, 30, 4, 1).l(28, 166, 26, 192).l(50, 166, 52, 192).l(24, 162, 20, 126); p.man(40, 207, 116, { sit: 1, arms: [58, 67] }).l(69, 191, 76, 191, 1); p.arc(40, 105, 17, PI + .1, TAU - .1, 1.2).r4(20, 99, 7, 14, 1).r4(53, 99, 7, 14, 1); },
        gear: p => { p.c('b').l(98, 141, 98, 118, 1.2).l(90, 141, 106, 141, 1.6).r4(91, 92, 14, 25, 1.3).l(91, 100, 105, 100, .7).l(91, 107, 105, 107, .7).c('k').cv([[105, 112], [118, 114], [124, 124], [134, 126]], false, 1).l(134, 126, 141, 126).l(141, 117, 141, 135, 1.6).l(147, 117, 147, 135, 1.6).l(147, 126, 166, 126).r4(166, 112, 36, 29, 1.2).o(176, 126, 5, .9).o(192, 126, 5, .9); },
        truck: (p, t) => { const s = 1.5 * sin(t * 13); p.at(0, s, z => { z.c('o').r4(246, 96, 86, 70, 1.4).pl([[332, 166], [332, 112], [356, 112], [372, 136], [384, 140], [384, 166], [332, 166]]).pl([[338, 134], [338, 118], [353, 118], [364, 134], [338, 134]], false, .8).c('k').dot(379, 150, 2.6).l(246, 172, 384, 172, 1).t('"fruit"', 288, 130, { a: 'center', s: 20 }); }); [268, 312, 364].forEach(x => p.o(x, 180, 12, 1.4).o(x, 180, 4, .8)); p.l(340, 111, 340, 90, 1.2).l(346, 111, 346, 90, 1.2).c('s'); for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; p.el(344 + u * 10, 82 - u * 52, 2.5 + u * 6, 2 + u * 5, .7); } p.c('k'); },
        sound: (p, t) => { p.c('b'); for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1, r = 8 + 20 * u; p.arc(56, 109, r, -.42, .42, .8); } p.c('k'); },
        names: p => { p.c('k').t('"capacitor"', 146, 72, { a: 'center', s: 17 }).l(145, 82, 144, 111, .7); } },
      steps: [
        { say: 'You record a podcast next to a street. A capacitor in the wire should keep the rumble of a truck out, but let your voice through. Does it?', draw: ['room', 'gear', 'truck', 'sound'] },
        { say: 'What do we know? The rumble has 20 hertz, and for it, the reactance is 10,000 ohms. In your voice, there is a tone of 2,000 hertz.', given: ['f_1 = 20.0 Hz', 'X_1 = 10,000 #O', 'f_2 = 2,000 Hz'], draw: 'names' },
        { say: 'The reactance depends on the frequency. The faster the current changes, the more it is held back.', w: '[X_2 | X_1] = [f_2 | f_1]', c: 'b' }
      ],
      after: [
        { say: 'This tone has 100 times the frequency of the rumble.', w: '[f_2 | f_1] = [2,000 Hz | 20.0 Hz] = 100', fine: 'No, that line is right. 2,000 divided by 20 is 100.' },
        { say: 'So the reactance is 100 times as big. That is a million ohms.', box: 'X_2 = (100)(10,000 #O) = 1,000,000 #O' },
        { say: 'So the truck gets through, and your voice does not. It will be a podcast about trucks.', note: '"a podcast about trucks"' }
      ],
      hint: 'Who should get through here, the truck or your voice?',
      caught: 'Right in the middle of my best line. You are right.',
      fix: [
        ['[X_2 | X_1] = [f_1 | f_2]', 'Right. A capacitor holds slow changes back and lets fast ones through.'],
        ['X_2 = X_1', 'That would be a resistor. It treats every tone the same.'],
        ['[X_2 | X_1] = [f_1^2 | f_2^2]', 'The direction is right now. But there is no square in the rule for a capacitor.']
      ],
      right: [
        { say: 'The rumble has only a hundredth of the frequency of this tone.', w: '[f_1 | f_2] = [20.0 Hz | 2,000 Hz] = 0.0100' },
        { say: 'A hundredth of 10,000 ohms is 100 ohms. Your voice gets through, and the truck stays outside.', box: 'X_2 = (0.0100)(10,000 #O) = 100 #O', face: 'open' },
        { say: 'My line was not nonsense. It is the rule for a coil. I only had the wrong part in mind.', note: '"coil: X grows with f.  capacitor: X shrinks"' }
      ],
      check: ['Coil or capacitor?', 'Say first which part it is. A coil holds fast changes back, a capacitor holds slow ones back.'],
      tell: { model: 'That was the rule for a coil, but the part in the wire is a capacitor. A capacitor lets fast changes through more easily, so for the higher tone, its reactance gets smaller, down to 100 \u03a9. I would write the name of the part next to every reactance.',
        keys: ['A capacitor lets fast changes through, so its reactance gets smaller at a higher frequency', 'A way to notice it, for example asking whether it is a coil or a capacitor'] } },

    { id: 'creek', level: 2, title: 'Power from the creek',
      ask: 'A water wheel in a creek drives a small generator. From this generator, the first coil of a transformer gets an alternating voltage of 12.0 V and a current of 5.00 A. The second coil has 120 V for the lamps in a tree house. Nothing gets lost in the transformer. How big is the current in the second coil?',
      sketch: { w: 400, h: 216, still: .4,
        /* the creek runs to the right, in front of the land, and a little faster than the paddles that it pushes */
        wheel: (p, t) => { p.c('b').wave(8, 392, 187, 2.2, 30, -t * 7.8, 1.2).wave(8, 392, 199, 2, 34, -t * 6.9 + 1, .8); const a0 = -t * .6; p.c('o').o(68, 136, 45, 1.5).o(68, 136, 37, .8).c('k'); for (let i = 0; i < 8; i++) { const a = a0 + i * TAU / 8; p.l(68 + 8 * cos(a), 136 + 8 * sin(a), 68 + 37 * cos(a), 136 + 37 * sin(a), .9).c('o').l(68 + 37 * cos(a), 136 + 37 * sin(a), 68 + 54 * cos(a), 136 + 54 * sin(a), 1.8).c('k'); } p.o(68, 136, 8, 1.3); },
        land: p => { p.cv([[131, 184], [136, 177], [148, 174], [230, 176], [392, 174]], false, 1.3); p.c('g'); [172, 214, 250, 276, 352, 380].forEach((x, i) => p.l(x, 174, x - 3, 167, .8).l(x + 3, 174, x + 5, 166 - i % 2 * 2, .8)); p.c('k'); },
        tree: p => { p.l(306, 174, 312, 112, 1.3).l(332, 174, 326, 112, 1.3).c('g').cv([[282, 60], [270, 44], [280, 24], [302, 20], [318, 10], [342, 14], [354, 26], [374, 32], [384, 52], [378, 72], [386, 90], [374, 104]], false, 1.3).cv([[270, 104], [260, 90], [266, 72], [282, 60]], false, 1.3).c('o').l(268, 112, 384, 112, 1.6).pl([[286, 112], [286, 74], [322, 48], [358, 74], [358, 112]], false, 1.3).l(278, 80, 322, 48, 1.3).l(366, 80, 322, 48, 1.3).r4(303, 74, 38, 30, 1.1).c('k').l(292, 112, 296, 174, .8).l(302, 112, 304, 174, .8); for (let i = 0; i < 5; i++) p.l(293.5 + i * .8, 122 + i * 11, 302.5 + i * .4, 122 + i * 11, .8); },
        guest: (p, t) => { p.at(322, 91, z => raccoon(z, t % 3.4 > 3.2), .05 * sin(t * 1.3), .8); p.c('o'); [[345, 122], [361, 125], [377, 121]].forEach(([x, y], i) => { p.l(x, 112, x, y - 5, .7).o(x, y, 4.4, 1); [.5, 1.57, 2.64].forEach(a => p.l(x + 7 * cos(a), y + 7 * sin(a), x + 10.5 * cos(a), y + 10.5 * sin(a), .7)); }); p.c('k'); },
        trafo: p => { p.o(150, 126, 14, 1.3).t('"G"', 150, 127, { a: 'center', s: 18 }).l(68, 128, 149, 112, .9).l(68, 144, 149, 140, .9).l(143, 139, 140, 175, 1).l(157, 139, 160, 175, 1); p.r4(186, 92, 54, 46, 1.2).r4(199, 104, 28, 22, 1).l(202, 138, 200, 175, 1.2).l(224, 138, 226, 175, 1.2).c('r').l(163, 121, 180, 108).l(163, 131, 186, 124); [0, 1].forEach(i => p.l(180, 108 + i * 7, 205, 110 + i * 7, 1.3)); p.c('b'); for (let i = 0; i < 5; i++) p.l(221, 104 + i * 4.8, 246, 106 + i * 4.8, 1.2); p.cv([[246, 106], [257, 104], [268, 111], [284, 116]], false, 1).cv([[240, 127], [256, 127], [268, 119], [284, 120]], false, 1).c('k'); },
        names: p => { p.c('r').t('12.0 V', 164, 82, { a: 'center', s: 18 }).c('b').t('120 V', 226, 80, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'A water wheel in a creek makes electricity for a tree house. A transformer turns 12 volts into 120. How big is the current for the lamps?', draw: ['wheel', 'land', 'tree', 'trafo', 'guest'] },
        { say: 'What do we know? The generator gives the first coil 12 volts and 5 amps. The second coil has 120 volts. And nothing gets lost.', given: ['V_p = 12.0 V', 'I_p = 5.00 A', 'V_s = 120 V'], draw: 'names' },
        { say: 'First the voltages. The second one is 10 times the first one.', w: '[V_s | V_p] = [120 V | 12.0 V] = 10.0', fine: 'No, that line is right. 10 times 12 is 120.' },
        { say: 'Next, the power from the generator. Voltage times current is 60 watts.', w: 'P = V_p I_p = (12.0 V)(5.00 A) = 60.0 W', fine: 'No, that line is right. This much power goes into the first coil.' },
        { say: 'The transformer makes everything 10 times as big. So the current is 10 times as big, too.', w: 'I_s = 10.0 * I_p' }
      ],
      after: [
        { say: '10 times 5 is 50. So the second coil gives 50 amps.', box: 'I_s = (10.0)(5.00 A) = 50.0 A' },
        { say: '120 volts times 50 amps is 6,000 watts. I put in 60. I will never pay for electricity again.', note: '(120 V)(50.0 A) = 6,000 W' }
      ],
      hint: 'How much power goes in? And how much comes out?',
      caught: 'Well done. That is exactly the line.',
      fix: [
        ['I_s = [P | V_s]', 'Right. The same power comes out again. With more voltage, it needs less current.'],
        ['I_s = I_p', 'Then 600 watts would come out. But only 60 go in.'],
        ['I_s = P V_s', 'Power is voltage times current. So for the current, I have to divide.']
      ],
      right: [
        { say: '60 watts divided by 120 volts is half an amp.', box: 'I_s = [60.0 W | 120 V] = 0.500 A', face: 'open' },
        { say: 'A transformer only trades. 10 times the voltage, a tenth of the current. 10 times both would be energy out of nothing.', note: '"power in = power out"' }
      ],
      check: ['Power in, power out', 'No machine gives more energy than it gets. If your result says so, go back and look for the mistake.'],
      tell: { model: 'The current cannot also get 10 times as big, or power would come out of nothing. With no losses, as much power comes out as goes in, so at 10 times the voltage, the current is only a tenth. I would multiply voltage and current on both sides and compare.',
        keys: ['The same power goes in and comes out, so more voltage means less current', 'A way to notice it, for example comparing the power of both coils'] } },

    { id: 'theater', level: 3, title: 'The light in the old theater',
      ask: 'An old theater dims its stage light with a big coil. The lamp has a resistance of 30.0 \u03a9. The coil is in series with it and has an inductance of 0.106 H. The voltage is 120 V, at 60.0 Hz. How big is the current? Leave out the resistance of the coil.',
      sketch: { w: 400, h: 216, still: .9,
        circuit: p => { p.o(30, 104, 17, 1.4).wave(21, 39, 104, 6, 18, 0, 1.2).pl([[30, 87], [30, 26], [52, 26]]).c('b').coil(54, 122, 26, 13, 7).c('k').pl([[120, 26], [262, 26], [262, 32]]).pl([[30, 121], [30, 148], [116, 148], [116, 44], [249, 44]]); },
        stage: p => { p.c('r').cv([[146, 52], [152, 62], [166, 66], [180, 62], [186, 52]]).cv([[186, 52], [192, 62], [206, 66], [220, 62], [226, 52]]).cv([[306, 52], [312, 62], [326, 66], [340, 62], [346, 52]]).cv([[346, 52], [352, 62], [366, 66], [380, 62], [388, 52]]).l(146, 52, 240, 52, 1.2).l(294, 52, 388, 52, 1.2); [[150, 1], [384, -1]].forEach(([x, k]) => { p.cv([[x, 64], [x + 1 * k, 120], [x - 2 * k, 188]], false, 1.2).cv([[x + 14 * k, 66], [x + 15 * k, 118], [x + 12 * k, 188]], false, .8).cv([[x + 28 * k, 66], [x + 26 * k, 110], [x + 18 * k, 138], [x + 27 * k, 160], [x + 28 * k, 188]], false, 1.2); }); p.c('k').l(138, 189, 394, 189, 1.5).l(138, 201, 394, 201, 1).l(138, 189, 138, 201).l(394, 189, 394, 201); },
        lamp: p => { p.pl([[252, 34], [282, 34], [290, 56], [244, 56]], true, 1.3).c('o').arc(267, 57, 13, .1, PI - .1, 1.3).dash(248, 66, 216, 186, 11).dash(286, 66, 318, 186, 11).c('k'); },
        singer: (p, t) => { const s = sin(t * 2.2), o = 5 * Math.max(0, sin(t * 4.4)); p.at(267, 189, z => penguin(z, o, .28 + .22 * s), .05 * s); p.c('v'); for (let i = 0; i < 2; i++) { const u = (t * .3 + i * .5) % 1; if (t) note(p, 300 + 22 * u + 3 * sin(u * 9), 128 - 46 * u, .95); } p.c('k'); },
        names: p => { p.c('b').t('L', 88, 56, { a: 'center' }).c('k').t('R', 300, 35, { a: 'center' }); } },
      steps: [
        { say: 'In this old theater, a big coil dims the light on the stage. The same current flows through the coil and the lamp. How big is it?', draw: ['circuit', 'stage', 'lamp', 'singer'] },
        { say: 'What do we know? The lamp has a resistance of 30 ohms. The coil has an inductance of 0.106 henries. And the voltage is 120 volts, at 60 hertz.', given: ['R = 30.0 #O', 'L = 0.106 H', 'V = 120 V', 'f = 60.0 Hz'], draw: 'names' },
        { say: 'The current is the voltage, divided by everything that is in its way. This whole obstacle is called Z, the impedance.', w: 'I = [V | Z]', c: 'b', fine: 'No, that line is right. It is Ohm\u2019s law, with the whole obstacle in it.' },
        { say: 'Now the coil. Its reactance is 2 pi, times the frequency, times the inductance.', w: 'X_L = 2 #p f L', c: 'b', fine: 'No, that line is right. A coil holds the current back more when the frequency is higher.' },
        { say: 'With the numbers, that is 40 ohms.', w: 'X_L = 2 #p (60.0 Hz)(0.106 H) = 40.0 #O', fine: 'No, that line is right. Your calculator says the same.' },
        { say: 'The lamp and the coil are in a row. So I add them up, 30 plus 40. That is 70 ohms.', w: 'Z = R + X_L = 30.0 #O + 40.0 #O = 70.0 #O' }
      ],
      after: [
        { say: 'And 120 divided by 70 is 1.71 amps.', box: 'I = [120 V | 70.0 #O] = 1.71 A' },
        { say: 'That is not much light. I hope it is a sad song.', note: '"a dark stage, for a sad song"' }
      ],
      hint: 'Lamp and coil both hold the current back. But do they do it at the same moment?',
      caught: 'Somebody did the reading. This is the line.',
      fix: [
        ['Z = sqrt{R^2 + X_L^2}', 'Right. The two are a quarter of a wave apart. So they add like the sides of a right triangle.'],
        ['Z = X_L - R', 'I may subtract a capacitor from a coil, because they work against each other. A lamp does not do that.'],
        ['Z = sqrt{R + X_L}', 'The root is a good idea. But first, I have to square both of them.']
      ],
      right: [
        { say: '30 squared is 900, and 40 squared is 1,600. That is 2,500 together, and its square root is 50.', w: 'Z = sqrt{(30.0 #O)^2 + (40.0 #O)^2} = 50.0 #O' },
        { say: '120 divided by 50 is 2.4 amps. Now I can see who is singing.', box: 'I = [120 V | 50.0 #O] = 2.40 A', face: 'open' },
        { say: 'When the voltage at the lamp is at its highest, the voltage at the coil is zero. They take turns. So 30 and 40 is less than 70.', note: '"30 and 40 is 50, as in a triangle"' }
      ],
      check: ['Can I add them?', 'Before you add two numbers, ask whether they have the same direction and the same moment. If not, think of a triangle.'],
      tell: { model: 'The professor added the lamp and the coil like two resistors. But their voltages peak a quarter of a cycle apart, so they add like the sides of a right triangle, and *Z* is only 50.0 \u03a9. Before adding, I would ask whether both voltages peak at the same moment.',
        keys: ['The lamp and coil add like the sides of a right triangle, not like two resistors', 'A way to notice it, for example asking whether both voltages peak at the same moment'] } }
  ];
})();
