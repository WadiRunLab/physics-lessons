/* Unit 5, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, soft = u => u * u * (3 - 2 * u), lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* where the hand of a person is who stands at x, y, is h tall and leans by a; d: the angle of the arm, as for p.man */
  const hand = (x, y, h, a, d) => { const q = 1.12 * d * PI / 180, u = .3 * h * Math.sin(q), v = -.7 * h + .3 * h * Math.cos(q); return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; };
  /* a swim ring with a neck and a head, 0,0 is the middle of its top */
  const flamingo = p => p.c('r').el(0, 7, 27, 9, 1.2).el(0, 4, 13, 3.4, .8).cv([[17, 2], [25, -3], [26, -10], [20, -15], [17, -20], [21, -26], [29, -25], [31, -20]], false, 1.5).cv([[31, -20], [37, -17], [35, -11], [31, -15], [28, -19]], false, 1.1).cv([[-24, 3], [-33, -3], [-31, -8], [-23, -4]]).c('k').dot(25, -22.5, 1.6).cv([[36, -15], [35, -11], [32, -14]], false, 1.4);
  const fish = p => p.c('o').cv([[-13, 0], [-6, -6], [4, -6], [12, 0], [4, 6], [-6, 6], [-13, 0]]).pl([[-12, 0], [-20, -6], [-19, 6], [-12, 0]]).cv([[-1, -5], [2, 0], [-1, 5]], false, .7).c('k').dot(7, -1.5, 1.5);

  /* the lift: ten strokes, then the valve opens and the platform sinks. The big piston has 40 times the area, so with each stroke it rises by a fortieth of the way */
  const STROKE = 22, ONE = 1.3, PUMPS = 10, pump = t => { const s = t % (PUMPS * ONE + 2.6), n = Math.floor(s / ONE), u = s / ONE - n; if (n >= PUMPS) { const k = lim((s - PUMPS * ONE) / 1.8, 0, 1); return { plate: 0, cat: 0, up: PUMPS * STROKE / 40 * (1 - soft(k)) }; } const a = lim(u / .45, 0, 1), b = lim((u - .45) / .55, 0, 1); return { plate: STROKE * (soft(a) - soft(lim(b / .6, 0, 1))), cat: b ? STROKE * (1 - b) - 104 * b * (1 - b) : STROKE * soft(a), up: (n + soft(a)) * STROKE / 40 }; };
  const cat = (p, w) => p.c('s').cv([[-9, 0], [-13, -10], [-9, -20], [-2, -25], [6, -24], [10, -16], [10, -6], [9, 0], [-9, 0]]).o(5, -33, 9.5).pl([[-3, -38], [-3, -48], [3, -42]]).pl([[7, -42], [13, -47], [13, -37]]).cv([[-10, -3], [-19, -4], [-23 - w, -12], [-18 - 2 * w, -21]]).l(4, -9, 4, 0, .8).c('k').dot(3, -34, 1.6).dot(9.5, -34, 1.6).dot(6.8, -30.5, 1.3).cv([[3.2, -28.6], [5, -27.2], [6.8, -28.6], [8.6, -27.2], [10.2, -28.6]], false, .7).l(12, -31, 20, -33, .5).l(12, -30, 20, -29, .5);
  const lion = (p, w) => { p.c('o').cv([[8, -58], [24, -48], [35, -30], [37, -11], [30, 0]]).cv([[30, 0], [13, 0], [5, -10], [12, -23], [26, -24]], false, .9).el(9, -3.4, 10, 3.8).l(-17, -44, -18, -4).l(-5, -42, -6, -4).l(-11, -30, -11, -5, .7).el(-22, -3.4, 8, 3.8).el(-9, -3.4, 7, 3.8).cv([[-4, -24], [2, -20], [6, -16]], false, .8).cv([[35, -6], [48, -3], [57 + w, -13], [54 + 2 * w, -28]], false, 1.2).cv([[54 + 2 * w, -26], [48 + 2 * w, -34], [55 + 2 * w, -43], [61 + 2 * w, -34], [54 + 2 * w, -26]]); const m = []; for (let i = 0; i < 26; i++) { const a = i * TAU / 26, r = i % 2 ? 23.5 : 29.5; m.push([-13 + r * Math.cos(a), -73 + r * Math.sin(a)]); } p.cv(m, true, 1.2).o(-13, -72, 16.5).arc(-26, -86, 5.5, 2.3, 6.4).arc(0, -86, 5.5, 3, 7.1).c('k').dot(-19, -75, 2).dot(-7, -75, 2).pl([[-16, -69.5], [-10, -69.5], [-13, -66], [-16, -69.5]], false, 1.2).cv([[-13, -66], [-16, -62], [-20, -63.5]], false, .9).cv([[-13, -66], [-10, -62], [-6, -63.5]], false, .9); };

  /* one floor of the cake, with frosting that hangs over the edge */
  const tier = (p, x, y, w, h) => { p.c('o').l(x, y, x, y + h).l(x + w, y, x + w, y + h).l(x, y + h, x + w, y + h).c('r'); const q = [[x, y]], n = Math.round(w / 9); for (let i = 0; i <= n; i++) q.push([x + w * i / n, y + (i % 2 ? 9 : 4.5)]); q.push([x + w, y]); p.cv(q, false, 1.1).l(x, y, x + w, y, 1.1); };
  const dog = (p, w) => p.c('k').cv([[-12, 0], [-20, -12], [-17, -28], [-7, -41], [1, -48]]).cv([[14, -40], [15, -26], [13, -12], [14, 0]]).l(5, -20, 5, -3, .8).el(10, -3, 9, 3.6).el(-8, -3, 10, 3.8).cv([[-1, -50], [-1, -61], [8, -68], [18, -66], [22, -61], [32, -60], [34, -54], [28, -50], [18, -49], [13, -42], [4, -44], [-1, -50]]).c('o').cv([[3, -65], [-6, -60], [-9, -48], [-3, -43], [3, -50], [6, -60]], false, 1.2).c('k').dot(16, -61, 1.9).dot(33, -58, 2.4).c('r').cv([[24, -50], [25, -44], [29, -45], [29, -50]], false, .9).c('k').cv([[-15, -5], [-26, -8], [-32 - 5 * w, -18], [-31 - 10 * w, -28]], false, 1.2);

  /* the whale: the line of its back, where the drops land, and how far it is squeezed, 0 to 1 */
  const BACK = x => [[122, 134], [130, 95], [154, 79], [184, 73], [216, 80], [240, 98], [262, 112], [276, 100], [300, 80], [306, 134]].reduce((y, [u, v], i, all) => i && x >= all[i - 1][0] && x < u ? all[i - 1][1] + (v - all[i - 1][1]) * (x - all[i - 1][0]) / (u - all[i - 1][0]) : y, 134) - 3;
  const squeeze = t => { const s = t % 4.2; return s < 2.4 ? soft(lim(s / 2.4, 0, 1)) : s < 3 ? 1 - soft((s - 2.4) / .6) : 0; };

  L.catches['unit-5'] = [
    { id: 'flamingo', level: 1, title: 'The flamingo in the lake',
      ask: 'You push an inflatable flamingo completely under the water of a lake. It has a volume of 0.0200 m^{3}. How strong is the buoyant force on it? Water has a density of 1,000 kg/m^{3}, and air has 1.20 kg/m^{3}.',
      sketch: { w: 400, h: 206, still: 1, lake: (p, t) => { p.c('b').wave(8, 392, 108, 2, 44, t * 1.6).c('o').cv([[8, 192], [70, 189], [150, 191], [240, 188], [320, 191], [392, 187]], false, 1.2).c('g'); [[346, 190, 34], [358, 189, 46], [369, 189, 28], [28, 191, 30], [40, 190, 40]].forEach(([x, y, h], i) => { const s = 3 * Math.sin(t * 1.1 + i); p.cv([[x, y], [x - 3, y - h * .35], [x + 3 + s * .5, y - h * .7], [x + s, y - h]], false, 1.2); }); p.c('k').sun(352, 36, 13).c('s').cloud(66, 44, 76).c('k'); },
        push: (p, t) => { const x = 122, y = 189, h = 138, a = .46 + .012 * Math.sin(t * 1.7), d = [39, 55], q = hand(x, y, h, a, 47); p.at(x, y, z => z.man(0, 0, h, { arms: d, step: .3 }), a); p.at(q[0] + 2, q[1] + 1, flamingo); p.c('b'); [[66, 150, 0], [76, 160, 1.3], [60, 172, 2.6]].forEach(([u, v, k]) => p.o(u, v - 8 * ((t * .5 + k) % 2), 2.2, .7)); p.c('k'); },
        fish: (p, t) => { const k = t * .55, s = Math.cos(k); p.at(316 + 24 * Math.sin(k), 144 + 4 * Math.sin(k * 2), fish, 0, Math.abs(s) < .12 ? (s < 0 ? -.12 : .12) : s, 1); p.c('k'); },
        up: p => { p.c('b').a(252, 166, 252, 126, { w: 1.4 }).t('F_B', 261, 148).c('k'); } },
      steps: [
        { say: 'You push an inflatable flamingo under water. It wants to come up again. How strong is the buoyant force?', draw: ['lake', 'push', 'fish'] },
        { say: 'What do we know? The volume of the flamingo, the density of water, and the density of air.', given: ['V = 0.0200 m^3', '#r_{water} = 1,000 kg/m^3', '#r_{air} = 1.20 kg/m^3'], draw: 'up' },
        { say: 'The buoyant force is a density, rho, times the volume, times g.', w: 'F_B = #r V g', c: 'b', fine: 'No, that line is right. For example, twice the volume is twice the push.' },
        { say: 'The flamingo is full of air. So rho is the density of air, 1.2 kilograms per cubic meter.', w: '#r = #r_{air} = 1.20 kg/m^3' }
      ],
      after: [
        { say: 'Rho times the volume, that is 0.024 kilograms of air.', w: '#r V = (1.20 kg/m^3)(0.0200 m^3) = 0.0240 kg' },
        { say: 'Times g, the buoyant force is 0.235 newtons.', box: 'F_B = (0.0240 kg)(9.80 m/s^2) = 0.235 N' },
        { say: 'That is the weight of one strawberry. A small fish could hold the flamingo down.', note: '"the weight of one strawberry"' }
      ],
      hint: 'Have you ever pushed a ball under water? What pushed it up again?',
      caught: 'You are good at this. Yes, this line is wrong.',
      fix: [
        ['#r = #r_{water} = 1,000 kg/m^3', 'Right. The buoyant force is the weight of the water that has to make room.'],
        ['#r = [m_{flamingo} | V]', 'That is the density of the whole flamingo. It does not tell me how hard the water pushes.'],
        ['#r = #r_{water} + #r_{air}', 'Two densities do not add up like that. Ask yourself what pushes the flamingo up.']
      ],
      right: [
        { say: 'Rho times the volume, that is 20 kilograms of water.', w: '#r V = (1,000 kg/m^3)(0.0200 m^3) = 20.0 kg' },
        { say: 'Times g, the buoyant force is 196 newtons.', box: 'F_B = (20.0 kg)(9.80 m/s^2) = 196 N', face: 'open' },
        { say: 'What is inside the flamingo does not matter. Full of sand, it would get exactly the same push.', note: '"what counts: the water that makes room"' }
      ],
      check: ['Whose density?', 'The buoyant force comes from the fluid around the object. So take the density of the fluid, not the density of the object.'],
      tell: { model: 'The professor used the density of the air in the flamingo. But the buoyant force is as big as the weight of the water that makes room, so the density of water counts. In my own work, I would first ask what pushes the object up.',
        keys: ['The water pushes the flamingo up, so the density of the water counts', 'A way to notice it, for example asking what pushes the object up'] } },

    { id: 'lion', level: 2, title: 'The cat lifts the lion',
      ask: 'A lion sits on a platform, and a cat lifts it with a pump. Again and again, the cat pushes a small piston down with 40.0 N. The small piston has an area of 2.00 cm^{2}. The big one under the lion has 80.0 cm^{2}. The lion should rise by 10.0 cm. How far does the cat have to push the small piston down, all strokes together?',
      sketch: { w: 400, h: 218, still: .3, works: p => { p.l(8, 156, 91, 156, 1.3).l(104, 156, 231, 156, 1.3).l(301, 156, 392, 156, 1.3).pl([[92, 156], [92, 210], [300, 210], [300, 156]]).pl([[103, 156], [103, 199], [232, 199], [232, 156]]).c('s').shade(104, 200, 128, 9, 7).c('k'); },
        lift: (p, t) => { const s = pump(t), y = 130 + s.plate, w = Math.sin(t * 1.5); p.c('s').shade(233, 186, 66, 23, 9).shade(93, y + 43, 10, 166 - y, 8).c('k').l(94, y + 40, 101, y + 40, 2).l(97.5, y + 39, 97.5, y + 2).l(80, y + 1, 115, y + 1, 1.8).l(234, 182 - s.up, 298, 182 - s.up, 2.2).r4(260, 126 - s.up, 12, 55).r4(208, 117 - s.up, 118, 8); p.at(97, 129 + s.cat, z => cat(z, w)); p.at(262, 116 - s.up, z => lion(z, w)); p.c('k'); },
        names: p => { p.c('b').a(48, 84, 48, 124, { w: 1.4 }).t('F_1', 29, 104, { a: 'center' }).c('k').t('A_1', 73, 184, { a: 'center' }).t('A_2', 322, 184, { a: 'center' }).c('g').a(350, 134, 350, 104, { w: 1.3 }).t('d_2', 360, 120).c('k'); } },
      steps: [
        { say: 'This cat lifts a lion with a pump. How far does the cat have to push the small piston down, all strokes together?', draw: ['works', 'lift'] },
        { say: 'What do we know? The push of the cat, the two areas, and how far the lion goes up.', given: ['F_1 = 40.0 N', 'A_1 = 2.00 cm^2', 'A_2 = 80.0 cm^2', 'd_2 = 10.0 cm'], draw: 'names' },
        { say: 'The oil passes the pressure on. So force divided by area is the same for both pistons.', w: '[F_1 | A_1] = [F_2 | A_2]', c: 'b', fine: 'No, that line is right. Both pistons press on the same oil.' },
        { say: 'The big piston has 40 times the area. So it pushes 40 times as hard, with 1,600 newtons.', w: 'F_2 = [80.0 cm^2 | 2.00 cm^2] (40.0 N) = 1,600 N', fine: 'No, that line is right. 40 times the area is 40 times the force.' },
        { say: 'And oil cannot be squeezed together. So both pistons go equally far.', w: 'd_1 = d_2' }
      ],
      after: [
        { say: 'So when the lion goes up by 10 centimeters, the small piston goes down by 10.', box: 'd_1 = 10.0 cm' },
        { say: 'The cat puts in 4 joules, and the lion gets 160. Cats are full of surprises.', note: '"in: 4 J,   out: 160 J"' }
      ],
      hint: 'Work is force times distance. Compare the work of the cat with the work on the lion.',
      caught: 'You deserve a point for that. This is the line.',
      fix: [
        ['A_1 d_1 = A_2 d_2', 'Right. The oil that leaves the small cylinder goes into the big one. It is the same volume.'],
        ['[d_1 | A_1] = [d_2 | A_2]', 'It works like that for the forces. But here, the lion would go up for almost nothing.'],
        ['A_1^2 d_1 = A_2^2 d_2', 'Area times distance is already a volume. There is nothing to square.']
      ],
      right: [
        { say: 'So the small piston has to go 40 times as far as the lion. That is 400 centimeters, or 4 meters.', box: 'd_1 = [80.0 cm^2 | 2.00 cm^2] (10.0 cm) = 400 cm = 4.00 m', face: 'open' },
        { say: 'Now the cat puts in 160 joules, and the lion gets 160. You can save force, but you pay for it with distance.', note: '"in: 160 J,   out: 160 J"' }
      ],
      check: ['Energy in, energy out', 'No machine gives out more energy than you put in. When it saves you force, it costs you distance.'],
      tell: { model: 'The two pistons do not go equally far. They move the same volume of oil, so the small one has to go 40 times as far. I would compare force times distance on both sides, because the lion cannot get more energy than the cat puts in.',
        keys: ['The volume of the oil is the same, so the small piston goes much farther', 'A way to notice it, for example comparing the energy in and out'] } },

    { id: 'cake', level: 2, title: 'The big birthday cake',
      ask: 'A birthday cake for a whole school has a mass of 30.0 kg. It stands in the middle of a table with a mass of 20.0 kg. The table has four legs, and each leg touches the floor with 4.00 cm^{2}. How big is the pressure under the legs?',
      sketch: { w: 400, h: 218, still: .5, cake: p => { p.c('k').l(8, 206, 392, 206, 1.3).r4(138, 140, 132, 8).l(148, 149, 146, 205, 1.4).l(260, 149, 262, 205, 1.4).l(168, 149, 168, 198, .9).l(240, 149, 240, 198, .9); tier(p, 150, 106, 108, 34); tier(p, 168, 77, 72, 29); tier(p, 185, 52, 38, 25); p.c('r'); [[160, 122], [182, 126], [204, 122], [226, 126], [248, 122]].forEach(([x, y]) => p.cv([[x, y + 6], [x - 4, y + 1], [x - 2, y - 2], [x + 2, y - 2], [x + 4, y + 1], [x, y + 6]], false, .9)); p.c('b'); [176, 190, 204, 218, 232].forEach((x, i) => p.dot(x, 94 + (i % 2) * 3, 2)); [193, 204, 215].forEach(x => p.l(x, 51, x, 37, 1.6)); p.c('k'); },
        party: (p, t) => { [193, 204, 215].forEach((x, i) => p.flame(x, 36, 13, t + i)); p.at(82, 205, z => dog(z, Math.sin(t * 7))); const s = 3 * Math.sin(t * .9), z = [326 - 98 * .3 * Math.sin(1.12 * 118 * PI / 180), 205 - .7 * 98 + 98 * .3 * Math.cos(1.12 * 118 * PI / 180)]; p.man(326, 205, 98, { face: -1, arms: [-20, 118] }); p.c('g').pl([[317, 109], [326, 88], [335, 109]], true).dot(326, 86, 2.4); p.c('s').cv([[z[0], z[1]], [z[0] - 6, z[1] - 24], [z[0] - 12 + s, 62]], false, .7).cv([[z[0], z[1]], [z[0] + 10, z[1] - 28], [348 + s, 54]], false, .7); [[z[0] - 12 + s, 44, 'r'], [348 + s, 36, 'b']].forEach(([x, y, c]) => p.c(c).el(x, y, 14, 17).pl([[x - 3, y + 20], [x, y + 17], [x + 3, y + 20]], true, .8)); p.c('k'); },
        legs: p => { p.c('b'); [[146, 205], [262, 205]].forEach(([x, y]) => p.l(x - 9, y + 5, x + 9, y + 5, 2)); p.t('A_{leg}', 274, 182).c('k'); } },
      steps: [
        { say: 'This birthday cake for a whole school stands on a small table. How big is the pressure under the legs?', draw: ['cake', 'party'] },
        { say: 'What do we know? The mass of the cake, the mass of the table, and the area under each of the four legs.', given: ['m_{cake} = 30.0 kg', 'm_{table} = 20.0 kg', 'A_{leg} = 4.00 cm^2'], draw: 'legs' },
        { say: 'Pressure needs a force. What presses on the floor? The cake does, with its weight. 30 times 9.8 is 294 newtons.', w: 'F_{floor} = m_{cake} g = 294 N' }
      ],
      after: [
        { say: 'Now the area. Four times 4 square centimeters is 16. That is 0.0016 square meters.', w: 'A = 4 (4.00 cm^2) = 16.0 cm^2 = 0.00160 m^2', fine: 'No, that line is right. A square meter has 10,000 square centimeters.' },
        { say: 'Pressure is force divided by area. That is 184 kilopascals.', box: 'P = [294 N | 0.00160 m^2] = 184 kPa' },
        { say: 'I did not even need the mass of the table. It must have been there for decoration.', note: '"20.0 kg: not needed"' }
      ],
      hint: 'Think of the floor. What does it have to carry?',
      caught: 'I almost got away with it. Almost.',
      fix: [
        ['F_{floor} = (m_{cake} + m_{table}) g', 'Right. The floor carries the cake and the table.'],
        ['F_{floor} = (m_{cake} - m_{table}) g', 'Then the table would make the cake lighter. But it presses down, too.'],
        ['F_{floor} = m_{cake} + m_{table}', 'That is a mass, in kilograms. For a force, I have to multiply it by g.']
      ],
      right: [
        { say: 'Together, the two have a mass of 50 kilograms. Times 9.8, that is 490 newtons.', w: 'F_{floor} = (50.0 kg)(9.80 m/s^2) = 490 N' },
        { say: 'The area is still 0.0016 square meters.', w: 'A = 4 (4.00 cm^2) = 0.00160 m^2' },
        { say: 'So the pressure is 306 kilopascals, about three times the pressure of the air.', box: 'P = [490 N | 0.00160 m^2] = 306 kPa', face: 'open' },
        { say: 'So the table was not there for decoration. A number that is left over is a good reason to look again.', note: '"30.0 kg + 20.0 kg: both count"' }
      ],
      check: ['Is a number left over?', 'If you never used one of the given numbers, ask yourself why. Sometimes you do not need it. But often, something is missing.'],
      tell: { model: 'The weight of the table was missing. The table presses on the floor, too, so its mass has to be added to the mass of the cake. At the end, I would cross out every given number that I used, and see if one is left.',
        keys: ['The floor carries the cake and the table, so both weights count', 'A way to notice it, for example looking for a number that was never used'] } },

    { id: 'whale', level: 3, title: 'The whale in the bathtub',
      ask: 'A toy whale is full of water. You squeeze it, and the water shoots out of a small hole at 6.00 m/s. Inside the whale, the water hardly moves. How big is the pressure inside? The air has a pressure of 101 kPa, and water has a density of 1,000 kg/m^{3}. Leave out friction and the height.',
      sketch: { w: 400, h: 218, still: 1.7, tub: p => { p.l(34, 140, 372, 140, 1.6).cv([[40, 141], [46, 176], [72, 198], [120, 203], [200, 204], [280, 203], [328, 198], [354, 176], [360, 141]], false, 1.2).l(92, 202, 86, 213).l(308, 202, 314, 213).pl([[368, 139], [368, 106], [347, 106], [347, 114]], false, 1.5).l(361, 101, 375, 101, 1.4).l(368, 101, 368, 106).c('s'); [[52, 131, 8], [65, 124, 10], [82, 130, 9], [96, 132, 7], [74, 111, 5], [312, 132, 7], [325, 125, 10], [342, 130, 9]].forEach(q => p.o(...q, .8)); p.c('k'); },
        whale: (p, t) => { const c = t % 4.2, k = 1 - .07 * squeeze(t), X = 196, Y = 139, q = X - 15 * k; p.at(X, Y, z => { z.c('b').cv([[-70, 0], [-76, -20], [-66, -44], [-42, -60], [-12, -65], [20, -58], [44, -40], [62, -26], [78, -34], [86, -50]], false, 1.3).cv([[86, -50], [74, -60], [62, -58], [70, -48], [82, -44]], false, 1.1).cv([[86, -50], [96, -62], [110, -60], [102, -48], [90, -44]], false, 1.1).cv([[88, -46], [84, -24], [66, -6], [54, 0]], false, 1.3).cv([[-73, -14], [-56, -8], [-40, -12], [-30, -20]], false, .9).cv([[-12, -9], [-2, -1], [12, -2], [9, -12], [-2, -17]], false, .9).c('k').dot(-50, -32, 3).arc(-50, -37, 7, 3.6, 5.6, .8).c('b').l(-23, -67, -7, -67, 1.8); }, 0, k, 1);
          p.c('b'); if (c > .1 && c < 2.45) p.l(q, 69, q, 69 - 36 * lim((c - .1) / .25, 0, 1), 2.2); for (let i = 0; i < 46; i++) { const v = c - .1 - i * .05, w = (i % 2 ? 1 : -1) * (9 + (i * 13) % 37), x = q + w * v, y = 70 - 262 * v + 312 * v * v; if (v > .04 && y < Math.min(134, BACK(x))) p.dot(x, y, 2.2); } p.c('k'); },
        press: p => { p.c('o').a(88, 96, 117, 101, { w: 1.6 }).a(254, 62, 236, 86, { w: 1.6 }).c('k').t('P_1', 203, 102, { a: 'center' }).t('P_2', 292, 40, { a: 'center' }).c('r').a(136, 64, 136, 26, { w: 1.4 }).t('v_2', 118, 44, { a: 'center' }).c('k'); } },
      steps: [
        { say: 'You squeeze this toy whale, and water shoots out of the hole on its back. How big is the pressure inside?', draw: ['tub', 'whale'] },
        { say: 'What do we know? The water comes out at 6 meters per second. Outside, it has the pressure of the air, 101 kilopascals.', given: ['v_2 = 6.00 m/s', 'P_2 = 101 kPa', '#r = 1,000 kg/m^3'], draw: 'press' },
        { say: 'Bernoulli\u2019s equation compares the water inside with the water outside. Pressure plus one half rho v squared is the same.', w: 'P_1 + #h #r v_1^2 = P_2 + #h #r v_2^2', c: 'b', fine: 'No, that line is right. It is Bernoulli\u2019s equation, and I left out friction and the height.' },
        { say: 'Inside, the water hardly moves. So I can leave this part out.', w: '#h #r v_1^2 ~= 0 kPa', fine: 'No, that line is right. The hole is tiny, so the water inside moves very slowly.' },
        { say: 'Outside, it is fast. One half times 1,000 times 6 squared is 18,000 pascals, or 18 kilopascals.', w: '#h #r v_2^2 = #h (1,000 kg/m^3)(6.00 m/s)^2 = 18.0 kPa', fine: 'No, that line is right. 6 squared is 36, and half of 36,000 is 18,000.' },
        { say: 'Fast water has a high pressure. Inside, the water is slow, so the pressure is 18 kilopascals lower.', w: 'P_1 = P_2 - 18.0 kPa' }
      ],
      after: [
        { say: '101 minus 18 is 83. So the pressure inside is 83 kilopascals.', box: 'P_1 = 101 kPa - 18.0 kPa = 83 kPa' },
        { say: 'That is less than outside. So the whale sucks in air, and no water comes out. What a shy whale.', note: '83 kPa < 101 kPa' }
      ],
      hint: 'What makes the water shoot out?',
      caught: 'That is the one. The point goes to you.',
      fix: [
        ['P_1 = P_2 + 18.0 kPa', 'Right. Where the water is slow, the pressure is higher. And that is what pushes the water out.'],
        ['P_1 = P_2', 'With the same pressure inside and outside, nothing would push the water out.'],
        ['P_1 = P_2 + 18,000 kPa', 'That mixes up pascals and kilopascals. 18,000 pascals are only 18 kilopascals.']
      ],
      right: [
        { say: '101 plus 18 is 119. So the pressure inside is 119 kilopascals.', box: 'P_1 = 101 kPa + 18.0 kPa = 119 kPa', face: 'open' },
        { say: 'I put that back into the first line. 119 on the left, 101 plus 18 on the right. It fits. My first answer did not.', note: '"left: 119 kPa,   right: 101 kPa + 18 kPa"' }
      ],
      check: ['Put your answer back', 'Put your answer into the equation that you started with. If the two sides are not equal, something went wrong on the way.'],
      tell: { model: 'The water shoots out because the pressure is higher inside, where the water is slow. So the 18.0 kPa has to be added, not subtracted. I would put my answer back into the first equation and compare both sides.',
        keys: ['The pressure is higher inside, where the water is slow, so the 18.0 kPa is added', 'A way to notice it, for example putting the answer back into the equation'] } }
  ];
})();
