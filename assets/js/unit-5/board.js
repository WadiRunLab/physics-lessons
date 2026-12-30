/* Unit 5 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, G = 9.8, lim = (v, a, b) => Math.max(a, Math.min(b, v)), big = x => f(+x.toPrecision(3));

  L.boards['unit-5'] = [
    /* ---------- easy ---------- */
    { id: 'gold', stop: 'density', level: 1, title: 'The bank robbery', v: { V: 30, k: 'gold' },
      own: r => ({ V: r.pick([20, 25, 35, 40, 45]), k: r.pick(['gold', 'silver']) }),
      make: q => {
        const R = { gold: 19300, silver: 10500 }[q.k], v = q.V / 1000, m = R * v, V = f(q.V, 1), c = 30 / R * 1000;
        return { ask: 'In a movie, a thief has a bag that holds ' + V + ' L, fills it to the top with solid ' + q.k + ', and runs away. The density of ' + q.k + ' is ' + f(R) + ' kg/m^{3}. What is the mass of the ' + q.k + '?', ans: m, unit: 'kg', hint: 'Mass is density times volume. Change the liters to cubic meters first: 1 L = 0.001 m^{3}.', traps: [[R * q.V, 'You used liters. 1 L is 0.001 m^{3}.'], [q.V, 'That would be the mass of ' + q.V + ' liters of water. ' + q.k[0].toUpperCase() + q.k.slice(1) + ' is much denser.'], [R / v, 'You divided. Mass is density times volume.']],
          sketch: { w: 400, h: 190, still: .3, bank: p => { p.ground(8, 392, 168).pl([[24, 166], [24, 74], [132, 74], [132, 166]]).pl([[14, 74], [78, 34], [142, 74], [14, 74]]).t('"BANK"', 78, 62, { a: 'center', s: 17 }); [40, 64, 92, 116].forEach(x => p.l(x, 78, x, 164, .8)); },
            thief: (p, t) => { const k = Math.sin(t * 9), pull = Math.max(0, Math.sin(t * 1.9)), lean = .08 + .3 * pull; p.at(226, 166, z => { z.man(0, 0, 96, { arms: [58 + 4 * k * pull, 66 + 4 * k * pull], step: .6 }); z.w(1.6).l(-11, -86, 11, -86).w(1); }, -lean); const hx = 226 + Math.sin(-lean) * 66 + 27, hy = 166 - Math.cos(lean) * 62 + 30; p.c('b').cv([[286, 126], [292, 112 - 3 * pull], [hx + 4, hy]]).cv([[318, 126], [306, 108 - 3 * pull], [hx + 4, hy]]); p.cv([[276, 166], [272, 140], [284, 126], [350, 126], [364, 140], [360, 166], [276, 166]]).c('o').r4(292, 114, 24, 11).r4(320, 114, 24, 11).r4(306, 103, 24, 11).c('k'); } },
          steps: [
            { say: 'You know this scene from the movies. The thief fills a bag with ' + q.k + ', throws it over their shoulder, and runs. Could that really happen?', draw: ['bank', 'thief'] },
            { say: 'The bag holds ' + q.V + ' liters. And ' + q.k + ' has a density of ' + f(R) + ' kilograms for each cubic meter.', given: ['V = ' + V + ' L', '#r = ' + f(R) + ' kg/m^3'] },
            { ask: { q: 'Liters and cubic meters do not fit together. How many cubic meters is ' + q.V + ' liters?', a: 1, options: [[f(q.V / 100, 3) + ' m^{3}', 'That is ten times too much. One cubic meter holds 1,000 liters.'], [f(v, 3) + ' m^{3}', 'Right. One cubic meter holds 1,000 liters, so I divide by 1,000.'], [f(q.V * 1000) + ' m^{3}', 'That would fill several Olympic swimming pools. One cubic meter holds 1,000 liters.']] } },
            { say: 'Good. Now mass is density times volume.', w: ['V = ' + V + ' L = ' + f(v, 4) + ' m^3', 'm = #r V'], c: 'b' },
            { say: f(R) + ' times ' + f(v, 3) + '. The bag has a mass of ' + big(m) + ' kilograms.', box: 'm = (' + f(R) + ' kg/m^3)(' + f(v, 4) + ' m^3) = ' + big(m) + ' kg', face: 'open' },
            { say: 'That is ' + (m > 650 ? 'more than a horse.' : m > 430 ? 'as much as a horse.' : 'as much as ' + ['', '', 'two', 'three', 'four', 'five'][Math.round(m / 80)] + ' grown people.') + ' Nobody runs with that. A real thief could carry about ' + s(c, 2) + ' liters. That is already 30 kilograms.', note: '[30 kg | ' + f(R) + ' kg/m^3] = ' + f(c / 1000, 4) + ' m^3' }
          ] };
      } },

    { id: 'heel', stop: 'pressure', level: 1, title: 'High heel or elephant?', v: { m: 60, A: 1 },
      own: r => ({ m: r.pick([50, 55, 60, 65, 70]), A: r.pick([.8, 1.2, 1.5, 2, 2.5]) }),
      make: q => {
        const F = q.m * G, P = F / (q.A * 1e-4), E = 4000 * G / .4, A = f(q.A, q.A < 1 ? 3 : 2), m = f(q.m, 1), n = P / E;
        return { ask: 'A person with a mass of ' + m + ' kg stands for a moment on one heel, with their whole weight. The heel has an area of ' + A + ' cm^{2}. What is the pressure on the floor, in kPa?', ans: P / 1000, unit: 'kPa', hint: 'The force is the weight. 1 cm^{2} is 0.0001 m^{2}.', traps: [[q.m / (q.A * 1e-4) / 1000, 'That is mass divided by area. The force is the weight: multiply the mass by 9.80.'], [F / q.A / 1000, 'You divided by square centimeters. 1 cm^{2} is 0.0001 m^{2}.'], [F / (q.A * 1e-2) / 1000, '1 m is 100 cm. So 1 m^{2} is 100 \u00d7 100 cm^{2}.']],
          sketch: { w: 400, h: 205, still: .5, floor: p => { p.l(8, 178, 392, 178, 1.3).l(8, 190, 392, 190, .7); for (let x = 30; x < 390; x += 62) p.l(x, 178, x, 190, .7); },
            shoe: p => { p.c('r').cv([[34, 96], [38, 128], [66, 150], [92, 160], [118, 164], [128, 172], [122, 177], [86, 177], [62, 158], [46, 146]]).cv([[34, 96], [30, 118], [36, 140], [40, 158], [40, 177], [46, 177], [48, 152]]).c('k').l(30, 98, 30, 40).cv([[66, 146], [58, 118], [56, 40]]); }, tip: p => { p.c('b').a(66, 200, 47, 182, { h: 7 }).t(A + ' cm^2', 100, 202, { a: 'center', s: 17 }).c('k'); },
            elephant: (p, t) => { const w = Math.sin(t * 1.7) * 7, e = Math.sin(t * 2.3) * 3; p.cv([[236, 176], [234, 140], [230, 108], [244, 76], [284, 62], [320, 66], [334, 80]]).pl([[236, 176], [256, 176], [256, 140]]).cv([[256, 142], [280, 148], [302, 142]]).pl([[302, 142], [302, 176], [322, 176], [324, 138]]).cv([[330, 78], [350, 66], [366, 80], [368, 104], [364 + w * .4, 134], [372 + w, 156], [382 + w, 154]]).cv([[324, 138], [340, 134], [350, 118], [352 + w * .4, 142], [360 + w, 164], [376 + w, 166]]).cv([[322, 78], [306 + e, 84], [304 + e, 108], [320, 116], [330, 100], [326, 80]]).dot(350, 88, 2.6).cv([[350, 112], [362, 122], [376, 116]]).cv([[230, 104], [220, 118], [222, 132]]); } },
          steps: [
            { say: 'You have a new wooden floor. Two guests are at the door: a person in high heels, and an elephant. Who should stay outside?', draw: ['floor', 'shoe', 'elephant'] },
            { ask: { q: 'What do you think? Where is the pressure on the floor higher?', a: 0, options: [['Under the heel', 'Let\u2019s see if you are right. We need two numbers.'], ['Under the elephant', 'The elephant has the bigger weight. But it also has big feet. Think again.'], ['The same under both', 'That would be a strange coincidence. Think about the size of the feet.']] } },
            { say: 'Pressure is force divided by area. For a moment, the whole weight stands on this one heel. Its area is only ' + s(q.A, q.A % 1 ? 2 : 1) + (q.A === 1 ? ' square centimeter.' : ' square centimeters.'), draw: 'tip', w: 'P = [F | A]', c: 'b' },
            { say: 'The force is the weight of the person: ' + q.m + ' times 9.80.', w: 'F = (' + m + ' kg)(9.80 m/s^2) = ' + f(F) + ' N' },
            { say: 'The area has to be in square meters. One square centimeter is one ten thousandth of a square meter.', w: 'A = ' + A + ' cm^2 = ' + A + ' * 10^{-4} m^2' },
            { say: 'Divide, and you get ' + s(P / 1e6, 3) + ' million pascals, or ' + big(P / 1000) + ' kilopascals.', box: 'P = [' + f(F) + ' N | ' + A + ' * 10^{-4} m^2] = ' + big(P / 1000) + ' kPa', face: 'open' },
            { say: 'And the elephant? 4,000 kilograms, but on four feet of 0.10 square meters each. That is only 98 kilopascals.', w: 'P = [(4,000 kg)(9.80 m/s^2) | 4 (0.10 m^2)] = 98 kPa' },
            { say: 'So the pressure under the heel is about ' + Math.round(n / 5) * 5 + ' times as high as under the elephant. Let the elephant in.', note: '[' + big(P / 1000) + ' kPa | 98 kPa] ~= ' + Math.round(n / 5) * 5 }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'titanic', stop: 'depth', level: 2, title: 'A robot in the deep sea', v: { h: 3800, A: .03 },
      own: r => ({ h: r.pick([1000, 1500, 2000, 2500, 3000, 3500, 5000]), A: r.pick([.01, .02, .04, .05]) }),
      make: q => {
        const P = q.h * 1025 * G, F = P * q.A, h = f(q.h), A = f(q.A, 4), c0 = F / G / 1500, cars = c0 < 20 ? Math.round(c0) : Math.round(c0 / 10) * 10, big3 = F >= 1e6 ? s(F / 1e6, 3) + ' million' : big(F);
        return { ask: 'A robot with a camera dives ' + h + ' m deep into the sea. Its window has an area of ' + A + ' m^{2}. How big is the force of the water on this window? (Sea water has a density of 1,025 kg/m^{3}.)', ans: F, unit: 'N', sci: F >= 1e5, hint: 'First the pressure, *h\u03c1g*. Then multiply by the area.', traps: [[P, 'That is the pressure in pascals. Multiply it by the area of the window.'], [q.h * 1025 * q.A, 'You left out *g*. The pressure is *h\u03c1g*.'], [q.h * 1000 * G * q.A, 'You took fresh water. Sea water has 1,025 kg/m^{3}.']].filter(z => Math.abs(z[0] - F) > .021 * F),
          sketch: { w: 400, h: 230, still: 2.4, sea: p => { p.boat(150, 34, 92).pl([[132, 26], [132, 12], [160, 12], [160, 26]]).c('b').wave(8, 104, 38, 2, 26).wave(198, 392, 38, 2, 26).c('k').cv([[8, 214], [120, 208], [240, 216], [392, 210]]); },
            wreck: p => { p.at(292, 208, z => { z.cv([[-86, -22], [-74, -3], [60, -4], [80, -34]]).l(-86, -22, 80, -34).pl([[-40, -26], [-38, -42], [34, -46], [36, -30]]); [-22, 2].forEach(x => z.pl([[x, -44], [x + 2, -64], [x + 14, -65], [x + 13, -45]])); [-60, -44, -28, -12, 4, 20, 36].forEach(x => z.dot(x, -14, 1.5)); }, -.05); },
            robot: (p, t) => { const u = loop(t, 6, 2), y = 54 + 116 * u; p.c('s').cv([[150, 40], [146, (40 + y) / 2], [150, y - 16]], false, .8).c('o').cv([[130, y], [134, y - 13], [150, y - 17], [166, y - 13], [170, y], [166, y + 12], [150, y + 15], [134, y + 12], [130, y]]).c('b').o(160, y, 6).c('k').l(138, y + 13, 136, y + 21).l(162, y + 13, 164, y + 21).c('o'); if (t > 0) p.l(170, y - 2, 196, y - 9, .7).l(170, y + 3, 198, y + 4, .7).l(168, y + 8, 192, y + 17, .7); p.c('k'); },
            deep: p => { p.dim(66, 42, 66, 208, h + ' m', { s: 18, side: -1 }); } },
          steps: [
            { say: (q.h === 3800 ? 'The Titanic lies on the bottom of the Atlantic, 3,800 meters deep.' : 'We go down to the bottom of the sea, ' + h + ' meters deep.') + ' A robot with a camera dives down there. How hard does the water push on its window?', draw: ['sea', ...(q.h === 3800 ? ['wreck'] : []), 'robot', 'deep'] },
            { say: 'Sea water is a little denser than fresh water. And the window is about the size of a plate.', given: ['h = ' + h + ' m', '#r = 1,025 kg/m^3', 'A = ' + A + ' m^2'] },
            { say: 'The pressure of the water grows with the depth: h times rho times g.', w: 'P = h #r g', c: 'b' },
            { say: 'That makes ' + s(P / 1e6, 3) + ' million pascals. The air around us has only about a tenth of one million.', w: 'P = (' + h + ' m)(1,025 kg/m^3)(9.80 m/s^2) = ' + I.e(P, 4) + ' Pa' },
            { ask: { q: 'And at half the depth, how big would the pressure of the water be?', a: 1, options: [['A quarter of it', 'There is no square in the formula. Look at the h.'], ['Half of it', 'Right. The pressure grows in step with the depth.'], ['Just as big', 'Look at the h in the formula. There is less water on top.']] } },
            { say: 'Pressure is force on each square meter. So the force is pressure times area.', w: 'F = P A', c: 'b' },
            { say: 'For this small window that gives ' + big3 + ' newtons.', box: 'F = (' + I.e(P, 4) + ' Pa)(' + A + ' m^2) = ' + I.e(F, 3) + ' N', face: 'open' },
            { say: 'Can you picture that? It is the weight of about ' + s(F / G, 2) + ' kilograms, as if about ' + cars + ' cars stood on this one small window. So the window has to be very thick.', note: I.e(F, 3) + ' N / (9.80 m/s^2) ~= ' + s(F / G, 2) + ' kg' }
          ] };
      } },

    { id: 'lift', stop: 'lift', level: 2, title: 'A car in one hand', v: { m: 1400, a: 2, n: 15, h: 1.5 },
      own: r => ({ m: r.pick([900, 1000, 1200, 1500, 1600, 1800, 2000]), a: r.pick([1.5, 2, 2.5]), n: r.pick([8, 10, 12, 20]), h: 1.5 }),
      make: q => {
        const w = q.m * G, k = q.n * q.n, F = w / k, D = q.h * k, a = f(q.a, 2), b = f(q.a * q.n, 1);
        return { ask: 'A car with a mass of ' + f(q.m) + ' kg stands on the big piston of a lift. This piston is ' + b + ' cm wide, the small one ' + a + ' cm. Both press on the same oil. How big must the force on the small piston be to hold the car?', ans: F, unit: 'N', hint: 'The pressure is the same on both sides. The areas grow with the square of the widths.', traps: [[w / q.n, 'You compared the widths. The areas count, and they grow with the square of the width.'], [w, 'That is the force on the big piston.'], [q.m / k, 'Use the weight of the car, not its mass.'], [w * k, 'You multiplied. The small piston needs the smaller force.']],
          sketch: { w: 400, h: 215, still: 1.1, tank: p => { p.pl([[46, 74], [46, 196], [372, 196], [372, 116]]).pl([[78, 74], [78, 164], [196, 164], [196, 116]]); },
            move: (p, t) => { const u = .5 - .5 * Math.cos(t * 2.2), y1 = 88 + 34 * u, y2 = 134 - Math.min(16, t * .9); p.c('b').shade(48, y1 + 6, 28, 190 - y1, 12).shade(198, y2 + 6, 172, 188 - y2, 14).shade(78, 168, 120, 26, 14).c('k').l(48, y1, 76, y1, 2).l(62, y1, 62, y1 - 34, 1.5).l(50, y1 - 34, 74, y1 - 34, 1.5).l(198, y2, 370, y2, 2).l(284, y2, 284, y2 - 22, 2).l(222, y2 - 22, 346, y2 - 22, 1.5).car(284, y2 - 23, 128).c('r').a(62, y1 - 78, 62, y1 - 40, { w: 1.4 }).c('k'); },
            sizes: p => { p.t(a + ' cm', 62, 210, { a: 'center', s: 17 }).t(b + ' cm', 284, 210, { a: 'center', s: 17 }).c('r').t('F_1', 88, 26, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'This lift holds a car with a mass of ' + f(q.m) + ' kilograms. And all of it is held up by one small piston on the other side. How hard do we have to push there?', draw: ['tank', 'move', 'sizes'] },
            { say: 'The oil passes the pressure on. So the pressure is the same under both pistons.', w: '[F_1 | A_1] = [F_2 | A_2]', c: 'b' },
            { ask: { q: 'The big piston is ' + q.n + ' times as wide as the small one. How many times as large is its area?', a: 2, options: [[q.n + ' times', 'That is true for the width. But the area also grows in the other direction, ' + q.n + ' times again.'], [2 * q.n + ' times', 'Not twice as much. The width counts in both directions, so you have to square it.'], [f(k) + ' times', 'Right. ' + q.n + ' times as wide, in both directions. ' + q.n + ' squared is ' + f(k) + '.']] } },
            { say: 'I write that down. The ratio of the areas is ' + f(k) + '.', w: '[A_2 | A_1] = ([' + b + ' cm | ' + a + ' cm])^2 = ' + q.n + '.0^2 = ' + f(k) },
            { say: 'The weight of the car presses on the big piston.', w: 'F_2 = (' + f(q.m) + ' kg)(9.80 m/s^2) = ' + f(w) + ' N' },
            { say: 'The big area is ' + f(k) + ' times the small one, and the pressure is the same. So I divide the force by ' + f(k) + '. That gives ' + s(F, 3) + ' newtons.', box: 'F_1 = [' + f(w) + ' N | ' + f(k) + '] = ' + s(F, 3) + ' N', face: 'open' },
            { say: 'That is the weight of about ' + s(F / G, F / G < 10 ? 1 : 2) + ' kilograms. You could hold a car up with one hand.', note: s(F, 3) + ' N / (9.80 m/s^2) ~= ' + s(F / G, 2) + ' kg' },
            { say: 'But nothing is free. To raise the car by 1.5 meters, the small piston would have to move ' + f(D) + ' meters. So a real lift has a pump that makes many short strokes.', note: '1.5 m * ' + f(k) + ' ~= ' + f(D) + ' m' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'bear', stop: 'float', level: 3, title: 'Can the bear stand on the ice?', v: { m: 400, t: .5 },
      own: r => ({ m: r.pick([250, 300, 350, 450, 500]), t: r.pick([.3, .4, .6, .7, .8]) }),
      make: q => {
        const V = q.m / 108, A = V / q.t, t = f(q.t, 3), four = 108 * 4 * q.t, no = four < q.m;
        return { ask: 'A polar bear has a mass of ' + q.m + ' kg. An ice floe is ' + t + ' m thick. What is the smallest area that can carry the bear? (The density of ice is 917 kg/m^{3}, and the density of sea water is 1,025 kg/m^{3}.)', ans: A, unit: 'm^{2}', hint: 'Let the floe be just under the surface. Then each cubic meter pushes 1,025 kg of water away, and 917 kg of that carry the ice itself.', traps: [[V, 'That is the volume of the floe in m^{3}. Divide it by the thickness.'], [q.m / 1025 / q.t, 'You forgot that the water also has to carry the ice.'], [q.m / 917 / q.t, 'Take the difference of the two densities. The water has to carry the ice, too.'], [V * q.t, 'You multiplied by the thickness. Area is volume divided by thickness.']],
          sketch: { w: 400, h: 205, still: .8, sea: (p, t) => { p.c('b').wave(8, 78, 128, 2.6, 30, t * 1.4).wave(330, 392, 128, 2.6, 30, t * 1.4).wave(20, 380, 188, 2, 44, 1 - t).c('k'); },
            floe: (p, t) => { const y = 122 + Math.sin(t * 1.6) * 2.4, a = Math.sin(t * 1.1) * .015; p.at(204, y, z => { z.pl([[-124, 0], [-60, -4], [40, 1], [122, -3], [114, 40], [30, 46], [-70, 42], [-116, 36]], true).c('s').l(-80, 8, -58, 26, .7).l(20, 6, 6, 28, .7).l(80, 8, 92, 24, .7).c('k'); const n = Math.sin(t * 1.3) * 2; z.cv([[-52, -3], [-54, -30], [-40, -52], [-8, -60], [22, -58], [34, -66], [50, -70], [62, -62 + n], [76, -54 + n], [74, -46 + n], [54, -44], [44, -36], [40, -20], [40, -3]]).cv([[42, -68], [40, -76], [48, -74], [50, -70]]).dot(58, -60 + n, 2).dot(76, -52 + n, 2.6).l(40, -3, 28, -3).l(28, -3, 26, -22).cv([[26, -20], [4, -14], [-20, -20]]).l(-24, -3, -24, -20).l(-52, -3, -24, -3).cv([[-52, -34], [-59, -36], [-56, -28]]); }, a); },
            thick: p => { p.dim(66, 120, 66, 160, t + ' m', { s: 18, side: -1 }); }, up: p => { p.c('r').a(170, 200, 170, 172, { w: 1.4, h: 9 }).a(204, 200, 204, 172, { w: 1.4, h: 9 }).a(238, 200, 238, 172, { w: 1.4, h: 9 }).c('k'); } },
          steps: [
            { say: 'A polar bear looks for a place to rest. This ice floe is ' + s(q.t, q.t * 100 % 10 ? 2 : 1) + ' meters thick. How large must it be, so that the bear does not get wet feet?', draw: ['sea', 'floe', 'thick'], given: ['m = ' + q.m + ' kg', '#r_{ice} = 917 kg/m^3', '#r_{sea} = 1,025 kg/m^3'] },
            { say: 'Let me think of the worst moment: the floe is just about to go under. Then all of its volume pushes water away, and the water pushes up with a force as big as the weight of that water.', draw: 'up' },
            { say: 'The water has to carry two things: the ice itself, and the bear. There is a g in every part, so I leave it out.', w: '#r_{sea} V = #r_{ice} V + m', c: 'b' },
            { ask: { q: 'How many kilograms of bear can one cubic meter of ice carry?', ans: 108, unit: 'kg', hint: 'It pushes away 1,025 kilograms of water. How much of that is needed for the ice itself?', word: '108 kilograms', say: 'Right. 1,025 minus 917. That is not much.' } },
            { say: 'So each cubic meter of ice carries only 108 kilograms, on top of itself.', w: '1,025 kg/m^3 - 917 kg/m^3 = 108 kg/m^3' },
            { say: 'For ' + q.m + ' kilograms of bear, we need ' + s(V, 4) + ' cubic meters of ice.', w: 'V = [' + q.m + ' kg | 108 kg/m^3] = ' + s(V, 4) + ' m^3' },
            { say: 'And volume is area times thickness. So I divide by the thickness. The floe needs ' + s(A, 3) + ' square meters.', box: 'A = [' + s(V, 4) + ' m^3 | ' + t + ' m] = ' + s(A, 3) + ' m^2', face: 'open' },
            { say: 'A king-size bed covers about 4 square meters. A floe of that size carries ' + f(four) + ' kilograms. ' + (no ? 'Too little. The bear would go for a swim.' : 'That would be enough for this bear.'), note: '(108 kg/m^3)(4.0 m^2)(' + t + ' m) = ' + f(four) + ' kg' }
          ] };
      } },

    { id: 'hurricane', stop: 'flow', level: 3, title: 'When does the roof take off?', v: { m: 15000, A: 200 },
      own: r => { let q, x; do { q = { m: r.pick([8000, 9000, 10000, 12000, 16000, 18000]), A: r.pick([120, 150, 180, 220, 250]) }; x = Math.sqrt(2 * q.m * G / q.A / 1.2); } while (x < 24 || x > 45); return q; },
      make: q => {
        const w = q.m * G, d = w / q.A, v = Math.sqrt(2 * d / 1.2), mph = v * 2.237, m = f(q.m), V = s(v, 3);
        return { ask: 'A storm blows over a flat roof. The roof has an area of ' + q.A + ' m^{2} and a mass of ' + m + ' kg. Inside the house the air is still. At what wind speed does the lower pressure above the roof lift its whole weight? (The density of air is 1.20 kg/m^{3}.)', ans: v, unit: 'm/s', hint: 'The pressure difference is \u00bd*\u03c1v*^{2}. It lifts the roof when it equals the weight divided by the area.', traps: [[2 * d / 1.2, 'Don\u2019t forget the square root.'], [Math.sqrt(d / 1.2), 'The 2 is missing: \u0394*P* = \u00bd*\u03c1v*^{2}.'], [Math.sqrt(2 * q.m / q.A / 1.2), 'Use the weight of the roof, not its mass: multiply by 9.80.'], [d, 'That is the pressure difference in Pa. Now find the speed.']],
          sketch: { w: 400, h: 210, still: 1.2, house: p => { p.ground(8, 392, 194).l(112, 192, 112, 96).l(308, 192, 308, 96).r4(140, 124, 40, 32).l(160, 124, 160, 156, .7).r4(238, 132, 34, 60).tree(48, 194, 60); },
            roof: (p, t) => { const k = Math.max(0, Math.sin(t * 1.1)), y = 92 - 15 * k * k, a = -.03 * k - .006 * Math.sin(t * 13) * k; p.at(210, y, z => { z.pl([[-124, 0], [-124, -13], [124, -13], [124, 0]], true); }, a); },
            wind: (p, t) => { p.c('b'); [[12, 0], [28, 57]].forEach(([y, o], i) => { for (let j = 0; j < 3; j++) { const x = ((t * 120 + o + j * 140) % 420) - 20, a = Math.max(8, x), b = Math.min(392, x + 66); if (b > a + 14) p.cv([[a, y], [(a + b) / 2, y - 3], [b, y]]).a(b - 9, y - .5, b, y, { h: 7 }); } }); p.c('k'); },
            press: p => { p.t('"fast air: low pressure"', 210, 49, { a: 'center', s: 16 }).t('"still air: high pressure"', 210, 108, { a: 'center', s: 16 }).c('r').a(204, 176, 204, 122, { w: 1.5 }).c('k'); } },
          steps: [
            { say: 'A storm can lift a roof off a house. How fast must the wind be for that? Let\u2019s take a flat roof of ' + q.A + ' square meters. It has a mass of ' + m + ' kilograms.', draw: ['house', 'roof', 'wind'], given: ['m = ' + m + ' kg', 'A = ' + q.A + ' m^2', '#r_{air} = 1.20 kg/m^3'] },
            { ask: { q: 'The air above the roof is fast. The air in the house is still. Where is the pressure lower?', a: 0, options: [['Above the roof', 'Right. Where the air is faster, its pressure is lower. So the still air inside pushes the roof up.'], ['Inside the house', 'Remember the narrow pipe. Where the water was faster, was its pressure higher or lower?'], ['It is the same', 'Remember the narrow pipe. Where the water was faster, was its pressure higher or lower?']] } },
            { say: 'Bernoulli\u2019s equation tells us how big the difference is: one half rho v squared.', draw: 'press', w: '#DP = #h #r v^2', c: 'b' },
            { say: 'The roof lifts off when this difference, times the area, is as big as the weight of the roof.', w: '#DP A = m g', c: 'b' },
            { say: 'So how much do we need? The weight is ' + f(w) + ' newtons. On ' + q.A + ' square meters, that makes only ' + s(d, 3) + ' pascals.', w: '#DP = [(' + m + ' kg)(9.80 m/s^2) | ' + q.A + ' m^2] = ' + s(d, 3) + ' Pa' },
            { say: 'That is very little. The normal air pressure is about 100,000 pascals. And now the wind speed. I solve for v: 2 times the difference, over the density, and then the square root.', w: 'v = sqrt{[2 #DP | #r]}', c: 'b' },
            { say: V + ' meters per second.', box: 'v = sqrt{[2 (' + s(d, 3) + ' Pa) | 1.20 kg/m^3]} = ' + V + ' m/s', face: 'open' },
            { say: 'That is ' + Math.round(mph) + ' miles per hour. ' + 'If the roof only lies on the walls, ' + (mph < 74 ? 'that is enough, and it is not even a hurricane yet. Those begin at 74.' : mph < 96 ? 'a category 1 hurricane is already enough.' : 'it takes a category 2 hurricane.') + ' That is why builders fasten it with steel straps. In a real storm, the shape of the roof and the gusts count, too.', note: V + ' m/s ~= ' + Math.round(mph) + ' mi/h' }
          ] };
      } }
  ];
})();
