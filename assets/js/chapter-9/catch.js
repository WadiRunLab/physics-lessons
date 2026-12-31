/* Chapter 9, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const RAD = Math.PI / 180, TAU = 2 * Math.PI, glide = u => u - Math.sin(TAU * u) / TAU;
  /* there and back again: 0 to 1 in a seconds, a rest of b, and the same way back. way: 1 or -1 */
  const pace = (t, a, b) => { const q = t % (2 * (a + b)), on = q < a + b, k = Math.min(1, (q % (a + b)) / a); return { u: on ? glide(k) : 1 - glide(k), way: (q > a + b / 2 && q < 2 * a + 1.5 * b) ? -1 : 1 }; };

  /* ---- the market: 8 px are 1 cm. The hook at 150, 70 ---- */
  const weight = (p, x, y, s) => p.pl([[x - 9 * s, y], [x - 7.4 * s, y - 17 * s], [x + 7.4 * s, y - 17 * s], [x + 9 * s, y]], true).o(x, y - 20.6 * s, 3.7 * s);

  /* ---- the castle: 39.5 px are 1 m. The hinges at 134, 139, the chain pulls at 292, 139 ---- */
  const HX = 134, HY = 139, EX = 292, AN = 30 * RAD, chain = d => [EX - d * Math.cos(AN), HY - d * Math.sin(AN)];

  /* ---- the frog in its bucket, the middle of the bottom at 0,0 ---- */
  const bucket = (z, t) => { const w = (t + 1) % 3.7 < .16; z.c('k').cv([[-15, -22], [-9, -34], [0, -38], [9, -34], [15, -22]], false, .9).pl([[-16, -22], [-12.5, 0], [12.5, 0], [16, -22]], true).l(-14.6, -13, 14.6, -13, .7).c('g').cv([[-11, -23], [-12.5, -29], [-9, -33.5], [-4, -32.4], [0, -32], [4, -32.4], [9, -33.5], [12.5, -29], [11, -23]], false, 1.1).o(-7, -34.6, 4.2, 1).o(7, -34.6, 4.2, 1).cv([[-8.6, -28], [-4, -25.2], [0, -24.6], [4, -25.2], [8.6, -28]], false, .9); [-1, 1].forEach(k => { z.cv([[k * 15, -21], [k * 11.4, -24.4], [k * 8, -21]], false, .9); if (w) z.l(k * 7 - 2.4, -34.6, k * 7 + 2.4, -34.6, .9); else z.c('k').dot(k * 7, -34.8, 1.8).c('g'); }); z.c('k'); };
  /* an arm with an elbow, from the shoulder a to the hand b. l: half of its length */
  const arm = (p, [ax, ay], [bx, by], l) => { const d = Math.hypot(bx - ax, by - ay), k = Math.sqrt(Math.max(0, l * l - d * d / 4)), mx = (ax + bx) / 2, my = (ay + by) / 2; p.cv([[ax, ay], [mx + k * (by - ay) / d * .8, my - k * (bx - ax) / d * .8], [bx, by]]); };

  const duck = (z, c, step) => { z.c('o'); [-1, 1].forEach(k => { const a = 4 * Math.sin(step + (k > 0 ? Math.PI : 0)); z.l(k * 2, -4, k * 2 + a, -.6, .9).l(k * 2 + a, -.6, k * 2 + a + 4.4, -.6, .9); }); z.c(c).cv([[8, -20], [4, -15], [-6, -15.5], [-16, -20], [-17, -13], [-12, -6], [-2, -3.4], [8, -5], [13, -11], [13, -20]], false, 1.1).o(11.6, -25.5, 6, 1.1).cv([[-8, -12], [-2, -8], [5, -11]], false, .8).c('o').pl([[17, -26.5], [25, -24], [17, -22]], true, 1).c('k').dot(13, -27, 1.4); };

  L.catches['chapter-9'] = [
    { id: 'scale', level: 1, title: 'The old market scale',
      ask: 'An old scale from a market is a light bar that hangs on a hook. A melon with a mass of 1.50 kg hangs 4.00 cm to the left of the hook. On the other side, you hang a small weight with a mass of 0.300 kg. How far from the hook does it have to be, so that the bar stays level?',
      sketch: { w: 400, h: 204, still: 1, stall: p => { p.l(22, 190, 22, 34, 1.2).l(272, 190, 272, 34, 1.2).c('g').pl([[10, 32], [30, 8], [264, 8], [284, 32]], true); for (let i = 0; i < 10; i++) { p.arc(23.7 + 27.4 * i, 32, 13.7, Math.PI, 0, .9, 8); if (i) p.l(10 + 27.4 * i, 32, 30 + 23.4 * i, 8, .7); } p.c('k').l(16, 162, 278, 162, 1.5).l(22, 169, 272, 169, .7).l(8, 190, 392, 190, 1.2).pl([[34, 162], [31, 146], [84, 146], [81, 162]]).c('r'); [[40, 141], [52, 140.5], [64, 141], [75, 141], [46, 131], [58, 131], [69, 131]].forEach(([x, y]) => p.o(x, y, 5.8, .9)); p.c('k'); weight(p, 196, 161, .8); weight(p, 217, 161, 1); weight(p, 242, 161, 1.25); },
        scale: p => { p.l(150, 32, 150, 60, 1.2).o(150, 65, 4.4).l(102, 70, 340, 70, 2).l(102, 66, 102, 74, 1.2); for (let i = 1; i < 12; i++) p.l(150 + 16 * i, 66.4, 150 + 16 * i, 70, .8); p.l(118, 70, 118, 84, .9).cv([[118, 84], [104, 92], [93, 110]], false, .7).cv([[118, 84], [132, 92], [143, 110]], false, .7).c('g').el(118, 113, 25, 23, 1.2).cv([[118, 90], [104, 100], [102, 116], [112, 135]], false, .8).cv([[118, 90], [117, 104], [118, 120], [118, 136]], false, .8).cv([[118, 90], [132, 100], [134, 116], [124, 135]], false, .8).c('k'); },
        you: p => p.man(365, 189, 128, { arms: [-120, 22] }),
        bee: (p, t) => { const x = 214 + 40 * Math.sin(.8 * t), y = 108 + 11 * Math.sin(1.9 * t + .6), f = Math.cos(.8 * t) >= 0 ? 1 : -1, w = 2.4 * Math.sin(26 * t); p.at(x, y, z => { z.c('s').cv([[0, -4], [-6, -12 - w], [-1, -14 - w], [2, -4]], false, .7).cv([[2, -4], [3, -13 + w], [8, -11 + w], [4, -4]], false, .7).c('o').el(0, 0, 8, 5, 1.1).c('k').l(-3, -4, -3, 4, 1.2).l(1.5, -4.6, 1.5, 4.6, 1.2).dot(5.4, -1.2, 1.1).cv([[7, -4], [10, -8], [11.5, -7]], false, .6); }, 0, f, 1); },
        names: p => { p.c('b').t('m_1', 76, 104, { a: 'center', s: 19 }).c('r').a(118, 54, 149, 54, { both: 1, h: 7, w: .9 }).t('r_1', 98, 53, { a: 'center', s: 19 }).c('k'); },
        hang: p => { p.l(310, 70, 310, 82, 1.2); weight(p, 310, 105, 1); p.c('g').a(151, 54, 310, 54, { both: 1, h: 8, w: .9 }).t('r_2', 294, 41, { a: 'center', s: 19 }).c('k'); } },
      steps: [
        { say: 'This is an old scale from a market. A melon hangs on the left. Where do I hang the small weight, so that the bar stays level?', draw: ['stall', 'scale', 'you', 'bee'] },
        { say: 'What do we know? The melon has a mass of 1.5 kilograms and hangs 4 centimeters from the hook. The small weight has a mass of 0.3 kilograms.', given: ['m_1 = 1.50 kg', 'r_1 = 4.00 cm', 'm_2 = 0.300 kg'], draw: 'names' },
        { say: 'The bar should not turn. So around the hook, the two torques have to be equally big. Each one is a weight, times its lever arm.', w: 'm_1 g r_1 = m_2 g r_2', c: 'b', fine: 'No, that line is right. When nothing turns, the two torques cancel.' },
        { say: 'I cross out g. And the small weight is lighter, so it has to hang closer to the hook.', w: 'r_2 = r_1 [m_2 | m_1]' }
      ],
      after: [
        { say: '4 times 0.3, divided by 1.5. That is 0.8 centimeters.', box: 'r_2 = (4.00 cm) [0.300 kg | 1.50 kg] = 0.800 cm' },
        { say: 'So the small weight hangs right next to the hook and holds a whole melon. It is stronger than it looks.', note: '"very small, very close, very strong"' }
      ],
      hint: 'Think of a seesaw. Where does the lighter child have to sit?',
      caught: 'There it is. You watched very closely.',
      fix: [
        ['r_2 = r_1 [m_1 | m_2]', 'Right. The small weight is lighter, so it needs the longer lever arm.'],
        ['r_2 = r_1', 'Then the melon would pull its side down, because it is heavier.'],
        ['r_2 = [m_1 | m_2]', 'That is a number without centimeters. It cannot be a distance.']
      ],
      right: [
        { say: 'The melon has 5 times the mass. So the lever arm of the small weight is 5 times as long. That is 20 centimeters.', box: 'r_2 = (4.00 cm) [1.50 kg | 0.300 kg] = 20.0 cm', face: 'open', draw: 'hang' },
        { say: 'And now I compare both sides. 1.5 times 4 is 6. And 0.3 times 20 is 6, too. With my mistake, that would not fit.', note: '(1.50 kg)(4.00 cm) = (0.300 kg)(20.0 cm)' }
      ],
      check: ['The lighter one sits farther out', 'When two weights balance, the lighter one has the longer lever arm. Put your result into both sides and compare.'],
      tell: { model: 'The professor hung the lighter weight closer to the hook. But the two torques have to cancel, so the lighter weight needs the longer lever arm. To check, I would compare mass times distance on both sides.',
        keys: ['The lighter weight needs the longer lever arm, so that the two torques cancel', 'A way to notice it, for example comparing mass times distance on both sides'] } },

    { id: 'bridge', level: 2, title: 'The drawbridge of the castle',
      ask: 'The drawbridge of a castle is 4.00 m long and lies level. A chain pulls at its far end with 2,000 N. The angle between the chain and the bridge is 30.0\u00b0. How big is the torque of the chain around the hinges?',
      sketch: { w: 400, h: 206, still: 1.6, castle: p => { p.pl([[134, 192], [134, 40], [124, 40], [124, 48], [114, 48], [114, 40], [102, 40], [102, 48], [92, 48], [92, 40], [80, 40], [80, 48], [66, 48]]).pl([[66, 192], [66, 30], [60, 30], [60, 37], [50, 37], [50, 30], [40, 30], [40, 37], [30, 37], [30, 30], [20, 30], [20, 37], [14, 37], [14, 192]]).pl([[36, 86], [36, 74], [40, 68], [44, 74], [44, 86]], true, .9).pl([[36, 130], [36, 118], [40, 112], [44, 118], [44, 130]], true, .9).pl([[94, 92], [94, 80], [99, 73], [104, 80], [104, 92]], true, .9).c('s'); [[20, 54], [48, 60], [22, 100], [47, 104], [20, 146], [44, 160], [74, 66], [110, 62], [76, 112], [112, 116], [90, 138], [72, 166], [112, 170]].forEach(([x, y]) => p.r4(x, y, 12, 6.5, .6)); p.c('b').wave(136, 288, 178, 1.8, 24, 0, .9).wave(140, 284, 188, 1.6, 30, 1, .8).c('k').pl([[290, 192], [295, 148], [392, 148]], false, 1.2).o(HX, HY, 3.2, 1.2).r4(HX + 3, HY - 3, EX - HX - 3, 6); for (let i = 1; i < 10; i++) p.l(HX + 15.8 * i, HY - 3, HX + 15.8 * i, HY + 3, .7);
          for (let i = 0; i < 18; i++) { const [x, y] = chain(5 + 10.2 * i); if (i % 2) p.at(x, y, z => z.l(-5.2, 0, 5.2, 0, 1), AN); else p.at(x, y, z => z.el(0, 0, 5.6, 2.8, .9), AN); } p.man(352, 147, 72, { arms: [-30, 128] }).c('r').l(365, 56, 365, 112, .9).pl([[365, 57], [386, 63.5], [365, 71]], true, .9).c('k'); },
        flag: (p, t) => { const y = k => 15 + 1.8 * Math.sin(k * 2 - 4 * t) * k / 2; p.l(40, 30, 40, 8, 1).c('r').cv([[40, 9], [49, 9 + y(1) - 15], [59, 9 + y(2) - 15]]).cv([[59, 9 + y(2) - 15], [59, 20 + y(2) - 15]]).cv([[59, 20 + y(2) - 15], [49, 20 + y(1) - 15], [40, 20]]).c('k'); },
        croc: (p, t) => { const { u, way } = pace(t, 6, 1.4), x = 183 + 24 * u, y = 176 + .8 * Math.sin(2 * t); p.c('g').at(x, y, z => { z.cv([[-30, 2], [-22, -3], [-10, -5], [-4, -11], [2, -12.4], [7, -10], [10, -5.4], [22, -4.6], [32, -7.4], [36, -4], [34, 1]], false, 1.1).cv([[34, 1], [22, 0], [11, 1.4]], false, .8).o(1.6, -8.4, 2.6, .8).pl([[24, .2], [26, 3.2], [28, .4]], false, .7).pl([[16, .8], [18, 3.6], [20, .4]], false, .7).cv([[-30, 2], [-40, -1], [-47, -6]], false, .9); z.c('k').dot(2.2, -8.4, 1.2).dot(33, -5.6, .9); }, 0, way, 1); p.c('k'); },
        names: p => { p.arc(EX, HY, 48, Math.PI, Math.PI + AN, .9).t('#t', EX - 62 * Math.cos(15 * RAD), HY - 62 * Math.sin(15 * RAD), { a: 'center', s: 19 }).c('b').a(EX - 14, HY - 24, EX - 14 - 64 * Math.cos(AN), HY - 24 - 64 * Math.sin(AN), { w: 1.6 }).t('F', EX - 32, HY - 54, { a: 'center' }).c('r').dim(HX + 2, HY + 14, EX, HY + 14, '').t('L', 266, HY + 25, { a: 'center', s: 17 }).c('k'); },
        arm: p => { const d = (EX - HX) * Math.cos(AN), [x, y] = chain(d), u = [Math.cos(AN), Math.sin(AN)], n = [(HX - x) / ((EX - HX) * Math.sin(AN)), (HY - y) / ((EX - HX) * Math.sin(AN))]; p.c('g').l(HX, HY, x, y, 1.6).pl([[x + 8 * u[0], y + 8 * u[1]], [x + 8 * u[0] + 8 * n[0], y + 8 * u[1] + 8 * n[1]], [x + 8 * n[0], y + 8 * n[1]]], false, .9).t('r', 166, 116, { a: 'center' }).c('k'); } },
      steps: [
        { say: 'In this castle, a chain lifts the drawbridge. How big is the torque of the chain around the hinges?', draw: ['castle', 'flag', 'croc'] },
        { say: 'The bridge is 4 meters long. The chain pulls at its end with 2,000 newtons, at an angle of 30 degrees to the bridge.', given: ['L = 4.00 m', 'F = 2,000 N', '#t = 30.0#o'], draw: 'names' },
        { say: 'The chain pulls at a slant. So the lever arm, r, is shorter than the bridge. I take the cosine.', w: 'r = L cos #t = (4.00 m) cos 30.0#o = 3.46 m' }
      ],
      after: [
        { say: 'The torque is the force, times its lever arm.', w: '#T = r F', c: 'b', fine: 'No, that line is right. A longer lever arm means more torque.' },
        { say: '3.46 times 2,000 is 6,920 newton meters.', box: '#T = (3.46 m)(2,000 N) = 6,920 N#.m' },
        { say: 'So the flatter the chain, the better it lifts. This castle does not even need its towers.', note: '"flat chain, strong lift"' }
      ],
      hint: 'What if the chain lay flat on the bridge? Could it lift anything?',
      caught: 'You are good at this. Yes, this line is wrong.',
      fix: [
        ['r = L sin #t', 'Right. The lever arm is the shortest distance from the hinges to the chain. That is the side across from the angle.'],
        ['r = L', 'That would be right for a chain that goes straight up.'],
        ['r = [L | sin #t]', 'Then the lever arm would be longer than the bridge. That cannot be.']
      ],
      right: [
        { say: 'The sine of 30 degrees is one half. So the lever arm is 2 meters.', w: 'r = (4.00 m) sin 30.0#o = 2.00 m', draw: 'arm' },
        { say: '2 times 2,000 is 4,000 newton meters.', box: '#T = (2.00 m)(2,000 N) = 4,000 N#.m', face: 'open' },
        { say: 'With the cosine, a chain that lies flat on the bridge would lift best. But that one would only pull at the hinges.', note: '"angle 0: no torque"' }
      ],
      check: ['What if the angle were zero?', 'Try 0 degrees and 90 degrees. When the answer is strange there, you may have mixed up sine and cosine.'],
      tell: { model: 'The lever arm needs the sine, not the cosine. It is the shortest distance from the hinges to the chain, and when the chain lies flat, this distance is zero. So I would try an angle of zero and see if my torque is zero, too.',
        keys: ['The lever arm needs the sine, because it is the shortest distance to the chain', 'A way to notice it, for example trying it with a chain that lies flat'] } },

    { id: 'well', level: 2, title: 'The frog in the well',
      ask: 'A frog sits in the bucket of an old well. You turn the crank and bring the bucket up by 6.00 m, at a steady speed. The bucket, the water and the frog have a mass of 10.0 kg together. The handle of the crank is 0.400 m from the axle, and the rope is 0.100 m from it. How much work do you do? Leave out friction and the mass of the rope.',
      sketch: { w: 400, h: 214, still: 3.4, well: p => { p.ground(8, 92, 146).ground(220, 392, 146).l(106, 120, 106, 208, 1.2).l(206, 120, 206, 208, 1.2).r4(92, 120, 14, 26).r4(206, 120, 14, 26).l(92, 133, 106, 133, .7).l(206, 133, 220, 133, .7).c('s'); [[108, 158], [108, 176], [108, 192]].forEach(([x, y], i) => p.l(98 - i % 2 * 3, y, 105, y, .7).l(207, y + 6, 214 + i % 2 * 3, y + 6, .7)); p.c('k').l(99, 120, 99, 40, 1.4).l(213, 120, 213, 40, 1.4).pl([[80, 42], [156, 10], [232, 42]], true, 1.1).c('s').l(104, 35.6, 208, 35.6, .6).l(125, 27, 187, 27, .6).c('b').wave(108, 204, 205, 1.6, 20, 0, .9).c('k'); },
        turn: (p, t) => { const { u } = pace(t, 5.2, 1.2), f = 8 * u, yb = 199 - 7 * f, hy = 60 + 28 * Math.cos(f + .5), S = [276, 62]; p.l(99, 60, 236, 60, 1.6).r4(130, 53, 52, 14); for (let i = 0; i < 9; i++) p.l(134 + 5.4 * i, 53.4, 131.6 + 5.4 * i, 66.6, .6); p.c('o').l(156, 60, 156, yb - 38, 1).c('k'); p.at(156, yb, z => bucket(z, t)); p.l(236, 60, 236, hy, 1.6).l(236, hy, 254, hy, 2); p.man(S[0], 145, 118.6, { face: -1, arms: [-14] }); arm(p, S, [252, hy], 20.5); },
        names: p => { p.c('b').a(126, 199, 126, 143, { both: 1, h: 8, w: .9 }).t('h', 115.5, 172, { a: 'center', s: 18 }).c('s').t('"the axle from the side"', 392, 14, { a: 'right', s: 15 }).c('k').o(350, 70, 9.5, 1.1).dot(350, 70, 2); for (let i = 0; i < 20; i++) { const a = i * TAU / 20; p.add([0, 1, 2].map(j => [350 + 38 * Math.cos(a + j * .085), 70 + 38 * Math.sin(a + j * .085)]), .7); } p.c('o').l(340.5, 70, 340.5, 124, 1).c('g').a(350, 70, 350 + 38 * Math.cos(-.7), 70 - 38 * Math.sin(.7), { w: 1.3, h: 8 }).t('R', 356, 47, { a: 'center', s: 18 }).c('r').t('r', 364, 84, { a: 'center', s: 18 }).l(350, 70, 359.5, 70, 1.5).c('k'); },
        ways: p => { p.c('g').t('24.0 m', 370, 125, { a: 'center', s: 16 }).c('r').t('6.00 m', 311, 125, { a: 'center', s: 16 }).c('k'); } },
      steps: [
        { say: 'A frog sits in the bucket of this old well. You turn the crank and bring it up. How much work do you do?', draw: ['well', 'turn'] },
        { say: 'What do we know? With the frog, the bucket has a mass of 10 kilograms. It goes up by 6 meters. The handle is 0.4 meters from the axle, and the rope only 0.1.', given: ['m = 10.0 kg', 'h = 6.00 m', 'R = 0.400 m', 'r = 0.100 m'], draw: 'names' },
        { say: 'First the weight. 10 times 9.8 is 98 newtons.', w: 'w = m g = (10.0 kg)(9.80 m/s^2) = 98.0 N', fine: 'No, that line is right. The weight is mass times g.' },
        { say: 'Your hand has 4 times the lever arm of the rope. So you need only a quarter of the weight. That is 24.5 newtons.', w: 'F = w [r | R] = (98.0 N) [0.100 m | 0.400 m] = 24.5 N', fine: 'No, that line is right. Around the axle, the two torques are equally big.' },
        { say: 'Work is force times distance. And the bucket goes up by 6 meters.', w: 'W = F h' }
      ],
      after: [
        { say: '24.5 times 6 is 147. So you do 147 joules of work.', box: 'W = (24.5 N)(6.00 m) = 147 J' },
        { say: 'You put in 147 joules, and the bucket gets 588. I should sell this well.', note: '"in: "147 J", out: "588 J' }
      ],
      hint: 'The force is at the handle. How far does the handle move?',
      caught: 'You deserve a point for that. This is the line.',
      fix: [
        ['W = F h [R | r]', 'Right. The handle goes around on a bigger circle. So your hand moves 4 times as far as the bucket.'],
        ['W = F R', 'That is the torque of your hand. For the work, I need the distance that your hand moves.'],
        ['W = w h [R | r]', 'Your hand does move that far. But it does not push with the whole weight.']
      ],
      right: [
        { say: 'So for these 6 meters, your hand moves 24 meters.', w: 'd = (6.00 m) [0.400 m | 0.100 m] = 24.0 m', draw: 'ways' },
        { say: '24.5 times 24 is 588 joules.', box: 'W = (24.5 N)(24.0 m) = 588 J', face: 'open' },
        { say: 'That is exactly what the bucket gets. A machine can save force, but it never saves work.', note: 'w h = (98.0 N)(6.00 m) = 588 J' }
      ],
      check: ['No machine gives work for free', 'A machine never puts out more work than you put in. So compare the two at the end.'],
      tell: { model: 'The force acts at the handle, but the professor used the distance that the bucket moves. The hand moves on a bigger circle, so it goes 4 times as far. At the end, I would check that the bucket does not get more energy than I put in.',
        keys: ['The hand moves farther than the bucket, so its own distance counts for the work', 'A way to notice it, for example comparing the work in with the work out'] } },

    { id: 'gate', level: 3, title: 'The gate at the parking lot',
      ask: 'The gate at a parking lot is an even beam, 5.00 m long, with a mass of 20.0 kg. It turns around a post that is 1.00 m from its left end. On the left end hangs a counterweight. How heavy does it have to be, in newtons, so that the beam is in balance?',
      sketch: { w: 400, h: 206, still: 2.2, gate: p => { p.ground(8, 392, 188).l(101, 188, 101, 112, 1.2).l(119, 188, 119, 112, 1.2).l(97, 188, 123, 188, 1.6).pl([[101, 112], [110, 98], [119, 112]]).r4(48, 91, 310, 10).c('r'); for (let i = 0; i < 15; i++) p.l(58 + 20 * i, 100.4, 64 + 20 * i, 91.6, 2.4); p.c('k').dot(110, 96, 3.2).o(110, 96, 6, .9).l(50, 101, 50, 110, 1.4).r4(35, 110, 30, 32, 1.2).l(358, 188, 358, 107, 1.2).pl([[350, 92], [350, 107], [366, 107], [366, 92]], false, 1.2).l(382, 188, 382, 54, 1).c('b').r4(366, 24, 28, 30, 1.1).t('"P"', 380, 39, { a: 'center', s: 25 }).c('k'); },
        ducks: (p, t) => { const { u, way } = pace(t, 6.5, 1.2), x = 216 + 108 * u; [[0, 1, 'k', 0], [-37, .56, 'o', 1], [-63, .56, 'o', 2.4], [-89, .56, 'o', 4]].forEach(([d, s, c, k]) => p.at(x + d, 187.4, z => duck(z, c, u * 42 / (.4 + .6 * s) + k), 0, way * s, s)); p.c('k'); },
        names: p => { p.c('g').dim(48, 46, 358, 46, '').t('L', 204, 32, { a: 'center', s: 19 }).c('b').dim(48, 78, 110, 78, '').t('r_2', 80, 63, { a: 'center', s: 18 }).c('k').t('w_2', 50, 127, { a: 'center', s: 19 }); },
        middle: p => { p.c('r').dot(203, 96, 3).a(203, 102, 203, 146, { w: 1.6 }).t('w_1', 220, 134, { a: 'center', s: 19 }).c('k'); },
        lever: p => { p.c('v').dim(110, 116, 203, 116, '').t('r_1', 156, 130, { a: 'center', s: 19 }).c('k'); } },
      steps: [
        { say: 'This is the gate at a parking lot. A counterweight hangs on its left end. How heavy does it have to be, so that the beam is in balance?', draw: ['gate', 'ducks'] },
        { say: 'The beam is 5 meters long and has a mass of 20 kilograms. It turns around a post, 1 meter from the left end.', given: ['L = 5.00 m', 'm = 20.0 kg', 'r_2 = 1.00 m'], draw: 'names' },
        { say: 'I look at the torques around the post. The weight of the beam pulls on the right, the counterweight on the left. The two have to cancel.', w: 'w_1 r_1 = w_2 r_2', c: 'b', fine: 'No, that line is right. When nothing turns, the two torques are equally big.' },
        { say: 'The weight of the beam is 196 newtons.', w: 'w_1 = m g = (20.0 kg)(9.80 m/s^2) = 196 N', fine: 'No, that line is right. That is the weight of the whole beam.', draw: 'middle' },
        { say: 'Now I solve for the counterweight.', w: 'w_2 = w_1 [r_1 | r_2]', c: 'b', fine: 'No, that line is right. I only divided both sides by r 2.' },
        { say: 'I still need r 1. The weight of the beam pulls at its middle, and half of 5 meters is 2.5.', w: 'r_1 = [5.00 m | 2] = 2.50 m' }
      ],
      after: [
        { say: '196 times 2.5, divided by 1. That is 490 newtons.', box: 'w_2 = (196 N) [2.50 m | 1.00 m] = 490 N' },
        { say: 'I hang that on, and the gate opens by itself. What a polite gate.', note: '"it opens by itself"' }
      ],
      hint: 'The beam turns around the post. So where does a lever arm start?',
      caught: 'I almost got away with it. Almost.',
      fix: [
        ['r_1 = 2.50 m - 1.00 m', 'Right. The middle is 2.5 meters from the left end. But a lever arm starts at the post.'],
        ['r_1 = 2.50 m + 1.00 m', 'The post stands between the left end and the middle. So the middle is closer to the post.'],
        ['r_1 = 5.00 m - 1.00 m', 'That is the distance from the post to the tip. But the weight pulls at the middle of the beam.']
      ],
      right: [
        { say: 'So the lever arm of the beam is 1.5 meters.', w: 'r_1 = 2.50 m - 1.00 m = 1.50 m', draw: 'lever' },
        { say: '196 times 1.5, divided by 1. The counterweight has to be 294 newtons.', box: 'w_2 = (196 N) [1.50 m | 1.00 m] = 294 N', face: 'open' },
        { say: 'Imagine the post in the middle of the beam. There it needs no counterweight at all. But my line would still ask for one.', note: '"post in the middle: "r_1 = 0 m' }
      ],
      check: ['Measure from the pivot', 'Every lever arm starts at the pivot, the point around which the thing turns. Find this point first.'],
      tell: { model: 'The 2.50 m was measured from the left end. But the gate turns around the post, so the lever arm starts there and is only 1.50 m. In my own drawing, I would mark the pivot first and measure every distance from it.',
        keys: ['The lever arm of the beam starts at the post, not at the left end', 'A way to notice it, for example marking the pivot in the drawing first'] } }
  ];
})();
