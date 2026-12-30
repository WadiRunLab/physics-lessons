/* Unit 1 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop;

  L.boards['unit-1'] = [
    /* ---------- easy ---------- */
    { id: 'pixels', stop: 'scale', level: 1, title: 'How many pixels?', v: { w: 7.2, p: 60 },
      own: r => { const [w, p] = r.pick([[6, 50], [6.6, 55], [6.3, 60], [7.5, 60], [7, 50], [6.5, 50], [7.5, 75], [6.6, 60], [7.8, 60], [6.9, 60], [7.7, 55]]); return { w, p }; },
      make: q => {
        const n = q.w * 1e4 / q.p, w = f(q.w, 1), hi = Math.round(n * 2.2 / 100) * 100;
        return { ask: 'The screen of a phone is ' + w + ' cm wide. One pixel is ' + q.p + ' \u00b5m wide. How many pixels fit side by side?', ans: n, unit: 'pixels', hint: 'Write both widths in meters. Then divide.', traps: [[q.w / q.p, 'You divided centimeters by micrometers. Write both in the same unit first.']],
          sketch: { w: 400, h: 210, still: .4,
            phone: p => { p.cv([[52, 22], [48, 34], [48, 176], [54, 190], [66, 194], [128, 194], [140, 189], [145, 177], [145, 34], [140, 23], [128, 18], [66, 18], [52, 22]]).l(84, 185, 110, 185).dim(48, 206, 145, 206, '', {}).t(w + ' cm', 168, 204, { s: 19 }); },
            zoom: p => { p.c('s').o(112, 70, 9).l(119, 64, 232, 26).l(118, 77, 226, 158).c('k').o(290, 92, 82); },
            grid: (p, t) => { const x0 = 246, y0 = 48, a = 30, on = Math.floor(t * 1.5) % 9; for (let i = 0; i < 4; i++) p.l(x0 + i * a, y0, x0 + i * a, y0 + 3 * a, .7).l(x0, y0 + i * a, x0 + 3 * a, y0 + i * a, .7); for (let i = 0; i < 9; i++) { p.c('rgb'[(i + Math.floor(i / 3)) % 3]); const x = x0 + (i % 3) * a, y = y0 + Math.floor(i / 3) * a; p.shade(x + 4, y + 4, a - 8, a - 8, i === on && t > 0 ? 4 : 8); } p.c('k').dim(246, 148, 276, 148, '').t(q.p + ' #mm', 284, 152, { s: 19 }); } },
          steps: [
            { say: 'The picture on your phone is made of tiny squares, called pixels. This screen is ' + s(q.w, 2) + ' centimeters wide, and one pixel is only ' + q.p + ' micrometers. How many of them stand side by side?', draw: ['phone', 'zoom', 'grid'] },
            { say: 'I write down the two widths.', given: ['w = ' + w + ' cm', 'p = ' + q.p + ' #mm'] },
            { ask: { q: 'What do I have to do before I divide?', a: 0, options: [['Write both widths in the same unit', 'Right. Centimeters and micrometers can\u2019t be compared directly.'], ['Round both numbers', 'Rounding does not help here. Look at the units.'], ['Multiply them first', 'That would give an area. We want to know how many times one fits into the other.']] } },
            { say: 'Centi means a hundredth. So ' + s(q.w, 2) + ' centimeters is ' + f(q.w / 100, 3) + ' meters.', w: 'w = ' + w + ' * 10^{-2} m = ' + f(q.w / 100, 3) + ' m' },
            { say: 'And micro means a millionth.', w: 'p = ' + q.p + ' * 10^{-6} m' },
            { say: 'How many times does one pixel fit into the whole width? That is a division. The meters cancel, and a plain number is left: ' + f(n) + '.', box: 'N = [w | p] = [' + f(q.w / 100, 3) + ' !{m} | ' + q.p + ' * 10^{-6} !{m}] = ' + f(n), face: 'open' },
            { say: 'The screen is about 2.2 times as tall as it is wide. So about ' + f(hi) + ' pixels fit from top to bottom, and there are around ' + s(n * hi / 1e6, 2) + ' million on the whole screen. Each one is ' + (q.p < 70 ? 'narrower than a hair.' : 'about as wide as a hair.'), note: f(n) + ' * ' + f(hi) + ' ~= ' + s(n * hi / 1e6, 2) + ' * 10^6 pixels' }
          ] };
      } },

    { id: 'floor', stop: 'digits', level: 1, title: 'Paint for the garage', v: { L: 6.35, w: 3.6 },
      own: r => { let a, b, x; do { a = r.step(4.05, 8.95, .05); b = r.step(2.4, 5.8, .1); x = a * b; } while (Math.round(b * 10) % 10 === 0 || Math.round(a * 100) % 10 === 0 || x < 11 || x > 48 || Math.abs(x % 1 - .5) < .1 || Math.abs(x - Math.round(x)) < .06 || Math.abs(2 * (a + b) - x) < 1 || a < b * 1.15); return { L: +a.toFixed(2), w: +b.toFixed(1) }; },
      make: q => {
        const x = +(q.L * q.w).toFixed(3), a = f(q.L, 2), b = f(q.w, 1), A = Math.round(x), show = String(x).length > 5 ? f(x, 3) : f(x, 2), off = f(q.L * .05, 2);
        return { ask: 'You want to paint the floor of a garage. With a laser you measure a length of ' + a + ' m, and with an old tape a width of ' + b + ' m. How large is the area? Give only the digits that you can trust.', ans: A, abs: .03, unit: 'm^{2}', hint: 'Multiply. Then count the significant figures of both numbers.', traps: [[x, 'That is what the calculator shows. How many of these digits can you trust? The width has only two significant figures.'], [2 * (q.L + q.w), 'That is the distance around the floor. The area is length times width.']],
          sketch: { w: 400, h: 200, still: 3, floor: p => { p.pl([[62, 40], [330, 40], [330, 164], [62, 164]], true).dim(62, 22, 330, 22, '').t(a + ' m', 196, 9, { a: 'center', s: 19 }).dim(344, 40, 344, 164, b + ' m', { s: 19 }).pl([[62, 74], [50, 74], [50, 132], [62, 132]]).t('"door"', 44, 103, { a: 'right', s: 16 }); },
            roll: (p, t) => { const u = loop(t, 7, 1.5) * 4, row = Math.min(3, Math.floor(u)), k = Math.min(1, u - row), H = 27, X = r => 66 + 258 * r; p.c('b'); for (let r = 0; r < row; r++) p.shade(67, 44 + r * (H + 2), 258, H, 11); const fwd = row % 2 === 0, x = fwd ? X(k) : X(1 - k), y = 44 + row * (H + 2); if (t > 0) p.shade(fwd ? 67 : x, y, Math.max(2, fwd ? x - 67 : 325 - x), H, 11); p.c('k').r4(x - 5, y, 10, H).l(x, y + H, x + 3, y + H + 9).l(x + 3, y + H + 9, x + 3, y + H + 26, 1.6); } },
          steps: [
            { say: 'You want to paint the floor of a garage. The length you measured with a laser: ' + a + ' meters. For the width you only had an old tape: ' + b + ' meters. How much floor is that?', draw: ['floor', 'roll'] },
            { say: 'The area of a rectangle is length times width.', w: 'A = L w', c: 'b' },
            { say: 'My calculator says ' + show + '. But do I believe all of these digits?', w: 'A = (' + a + ' m)({@w:' + b + ' m}) = ' + show + ' m^2' },
            { ask: { q: 'How many significant figures does ' + b + ' have?', a: 1, options: [['One', 'The second digit counts, too. It is uncertain, but it still tells you something.'], ['Two', 'Right. The first digit is sure, the second one is uncertain. After that, the old tape tells us nothing.'], ['Three', 'You mean the other number, ' + a + '. Look at the width.']] } },
            { say: 'When you multiply, the number with the fewest significant figures decides. That is the width, with two. So my result gets two as well.', ring: 'w' },
            { say: show + ', rounded to two figures, is ' + A + '.', box: 'A = ' + A + ' m^2', face: 'open' },
            { say: 'Why so strict? Suppose the tape is off by only 5 centimeters. That alone changes the area by ' + off + ' square meters. So you could never trust the digits after the decimal point.', note: '0.05 m * ' + a + ' m ~= ' + off + ' m^2' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'drip', stop: 'convert', level: 2, title: 'Drops per minute', v: { V: 1, t: 8 },
      own: r => { const [V, t] = r.pick([[1, 5], [1, 6], [1, 10], [1, 12], [.5, 2], [.5, 3], [.5, 4], [.5, 5], [1.5, 8], [1.5, 10], [2, 12], [2, 10]]); return { V, t }; },
      make: q => {
        const h = q.V / q.t, m = q.V * 1000 / (q.t * 60), n = m / .05, V = f(q.V, 1), t = f(q.t, 1), M = s(m, 4), k = Math.round(n);
        return { ask: 'A patient needs ' + V + ' L of salt solution, spread evenly over ' + t + ' h. One drop is 0.050 mL. How many drops must fall in one minute?', ans: n, unit: 'drops/min', hint: 'Turn L/h into mL/min first. Then ask how many drops that is.', traps: [[m, 'Those are the milliliters per minute. How many drops of 0.050 mL is that?'], [n * 60, 'Those are the drops in one hour.'], [n / 60, 'Those are the drops in one second.'], [m * .05, 'You multiplied by the size of a drop. Milliliters have to cancel, so divide by it.']],
          sketch: { w: 400, h: 230, still: .35, bag: p => { p.l(96, 226, 96, 14).l(96, 14, 150, 14).cv([[128, 30], [122, 60], [124, 98], [140, 112], [160, 112], [176, 98], [178, 60], [172, 30], [128, 30]]).l(150, 14, 150, 29).c('b').wave(126, 174, 58, 1.8, 24).c('k').t(V + ' L', 150, 82, { a: 'center', s: 20 }); },
            tube: (p, u) => { p.l(150, 112, 150, 122).r4(138, 122, 24, 50).c('b').l(140, 160, 160, 160, .8); const z = (u * .69) % 1, y = 128 + 28 * z * z; p.drop(150, y, 4.2); p.c('k').cv([[150, 172], [152, 200], [190, 214], [252, 206], [300, 208]]); },
            arm: p => { p.cv([[290, 192], [320, 196], [352, 192], [392, 190]]).cv([[290, 192], [280, 200], [284, 212], [300, 217], [344, 219], [392, 220]]).l(300, 208, 312, 207, 2); },
            zoom: p => { p.c('b').drop(290, 112, 19).c('k').t('1 drop = 0.050 mL', 290, 58, { a: 'center', s: 20 }); } },
          steps: [
            { say: 'A patient needs ' + s(q.V, q.V % 1 ? 2 : 1) + (q.V === 1 ? ' liter' : ' liters') + ' of salt solution, spread evenly over ' + q.t + ' hours. The nurse counts the drops to set the speed. How many drops must fall in one minute?', draw: ['bag', 'tube', 'arm'] },
            { say: 'One more thing we have to know: the size of a drop. This tube makes drops of 0.050 milliliters.', draw: 'zoom' },
            { say: 'I begin with what I have: liters for each hour.', w: '[' + V + ' L | ' + t + ' h] = ' + s(h, 3) + ' L/h' },
            { ask: { q: 'I want to get rid of the liters. Which fraction do I multiply by?', a: 0, options: [['1,000 mL over 1 L', 'Yes. It is equal to one, and the liters at the bottom cancel the liters on top.'], ['1 L over 1,000 mL', 'It is equal to one, but then you have liters on top twice. Nothing cancels.'], ['1,000 L over 1 mL', 'This fraction is not equal to one. A liter has 1,000 milliliters.']] } },
            { say: 'I do the same for the time: 1 hour over 60 minutes. Liters cancel. Hours cancel. What is left is milliliters for each minute: ' + M + '.', w: '[' + s(h, 3) + ' !{L} | 1 !{h}] * [1,000 mL | 1 !{L}] * [1 !{h} | 60 min] = ' + M + ' mL/min' },
            { say: 'Now the drops. The milliliters have to cancel, so the size of a drop goes to the bottom.', w: '[' + M + ' !{mL} | 1 min] * [1 drop | 0.050 !{mL}] = ' + s(n, 3) + ' drops/min' },
            { say: 'You can\u2019t count a part of a drop, so I round: ' + k + ' drops per minute.', box: 'n ~= ' + k + ' drops/min', face: 'open' },
            { say: 'At the bed, the nurse does not have to count for a whole minute. A quarter of a minute is enough. In 15 seconds, that is about ' + Math.round(n / 4) + ' drops.', note: '"in 15 s:" ' + s(n, 3) + ' / 4 ~= ' + Math.round(n / 4) + ' drops' }
          ] };
      } },

    { id: 'shaft', stop: 'sure', level: 2, title: 'Does the shaft fit?', v: { d: 25, e: [-3, 2, -1, 3, -1], g: 5 },
      own: r => { const [d, k] = r.pick([[15, 3], [20, 4], [24, 3], [25, 4], [28, 3], [30, 3], [32, 4], [35, 4], [40, 4], [50, 4]]); return { d, e: r.mix(k === 3 ? r.pick([[-3, 2, -1, 3, -1], [-3, 2, 2, -1, 0], [3, -2, -2, 0, 1]]) : r.pick([[-4, 2, 1, -1, 2], [-2, 4, -1, -2, 1], [-4, 3, 2, 0, -1]])), g: 5 }; },
      make: q => {
        const x = q.e.map(k => q.d + k / 100), far = Math.max(...q.e.map(Math.abs)) / 100, pc = 100 * far / q.d, PC = String(+pc.toPrecision(3)), P1 = String(+pc.toPrecision(1)), d = f(q.d, 2), F = f(far, 2), lo = f(q.d - q.g / 100, 2), hi = f(q.d + q.g / 100, 2), X = v => 200 + (v - q.d) * 100 * 27;
        return { ask: 'A machinist measures the diameter of a shaft five times: ' + x.slice(0, 4).map(v => f(v, 2)).join(', ') + ' and ' + f(x[4], 2) + ' mm. Take the largest distance from the mean as the uncertainty. How large is the percent uncertainty?', ans: pc, abs: Math.max(.02 * pc, 1.03 * Math.abs(pc - P1)), unit: '%', hint: 'First the mean. Then find the reading that is farthest away from it.', traps: [[pc / 100, 'Multiply by 100 to get percent.'], [far, 'That is the uncertainty in millimeters. Compare it with the diameter.']],
          sketch: { w: 400, h: 215, shaft: p => { p.r4(70, 26, 210, 44).el(280, 48, 9, 22).r4(20, 36, 50, 24).pl([[150, 88], [150, 14], [164, 14], [164, 25]]).pl([[150, 88], [150, 98], [164, 98], [164, 71]]).l(150, 98, 150, 110, 2).t('"must be between"', 298, 30, { s: 15 }).t(lo + ' mm "and"', 298, 50, { s: 15 }).t(hi + ' mm', 298, 70, { s: 15 }); },
            line: p => { p.a(40, 172, 372, 172, { h: 8 }).c('g').w(1.5).l(X(q.d - .05), 164, X(q.d - .05), 180).l(X(q.d + .05), 164, X(q.d + .05), 180).w(1).t(lo, X(q.d - .05), 195, { a: 'center', s: 16 }).t(hi, X(q.d + .05), 195, { a: 'center', s: 16 }).c('k').l(X(q.d), 167, X(q.d), 177).t(d, X(q.d), 195, { a: 'center', s: 16 }).t('mm', 384, 158, { a: 'center', s: 15 }); },
            dots: p => { p.c('b'); const seen = {}; x.forEach(v => { const k = v.toFixed(2); seen[k] = (seen[k] || 0) + 1; p.dot(X(v), 172 - 14 * seen[k] + 4, 4.4); }); }, mean: p => { p.c('r').a(X(q.d), 130, X(q.d), 160, { h: 8 }).t('"mean"', X(q.d), 119, { a: 'center', s: 17 }); } },
          steps: [
            { say: 'This shaft goes into a motor. Its diameter should be ' + s(q.d, 2) + ' millimeters, and it may be off by at most 0.05 millimeters. The machinist measures it five times, and gets five slightly different readings. Does it fit?', draw: 'shaft' },
            { say: 'I put the five readings on a line. The green marks show what is allowed.', draw: ['line', 'dots'] },
            { say: 'First the mean: add them all, and divide by five.', w: '[' + x.map(v => f(v, 2)).join(' + ') + ' | 5] mm = ' + d + ' mm', draw: 'mean' },
            { ask: { q: 'How far from the mean is the farthest reading, in millimeters?', ans: far, unit: 'mm', tol: .02, hint: 'Take ' + d + ' away from each reading, and look for the largest difference.', word: F + ' millimeters', say: 'Right. I take that as the uncertainty.' } },
            { say: 'So this is my result, with its uncertainty.', w: 'd = ' + d + ' mm +- ' + F + ' mm' },
            { say: 'Is that a lot? I compare it with the diameter itself.', w: '"percent uncertainty" = ["uncertainty" | "value"] * 100%', c: 'b' },
            { say: F + ' out of ' + s(q.d, 2) + '. That is only ' + (PC === P1 ? '' : 'about ') + P1 + ' percent.', box: '[' + F + ' mm | ' + d + ' mm] * 100% = ' + PC + '%' + (PC === P1 ? '' : ' ~= ' + P1 + '%'), face: 'open' },
            { ask: { q: 'Now the machinist\u2019s question. Does the shaft fit?', a: 0, options: [['Yes, even with the uncertainty', 'Yes. Even the readings that are farthest off lie between the green marks.'], ['Only the mean fits, the uncertainty reaches too far', 'Look at the readings that are farthest off. Are they still between the green marks?'], ['No', 'Look at the line again. Are any of the readings outside the green marks?']] } },
            { say: 'And that is why we write down the uncertainty. The mean alone could not have told us that.', note: '{g:#v} ' + f(q.d - far, 2) + ' mm "to" ' + f(q.d + far, 2) + ' mm "fits"' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'foucault', stop: 'rule', level: 3, title: 'A pendulum as tall as a building', v: { L: 67 },
      own: r => ({ L: r.pick([12, 18, 20, 24, 28, 30, 40, 45, 50, 60, 75]) }),
      make: q => {
        const k = Math.sqrt(q.L), t = 2 * k, K = s(k, 3), big = Math.min(1, .45 + q.L / 130);
        return { ask: 'A pendulum 1.00 m long takes 2.00 s to swing back and forth once. How long does that take when the wire is ' + q.L + '.0 m long?', ans: t, unit: 's', hint: '4 times the length gives 2 times the time. 9 times the length gives 3 times the time. What turns 4 into 2, and 9 into 3?', traps: [[2 * q.L, 'Four times the length gives only twice the time. So the time does not grow as fast as the length.'], [q.L, 'You took half of ' + q.L + ' as the factor. Test that with 9: half of 9 is 4.5, but the time gets only 3 times as long.'], [k, 'That is how many times as long the time gets. The short pendulum needs 2.00 s.']],
          sketch: { w: 400, h: 250, still: .5, hall: p => { p.l(30, 236, 285, 236).l(52, 236, 52, 92).l(262, 236, 262, 92).l(38, 92, 276, 92).cv([[66, 92], [78, 48], [118, 18], [157, 9], [196, 18], [236, 48], [248, 92]]).l(157, 9, 157, -4).pl([[72, 236], [72, 110]]).pl([[242, 236], [242, 110]]).man(222, 236, 30, { face: -1 }); },
            wire: (p, t0) => { const a = .3 * Math.cos(t0 * Math.PI * 2 / 6.5), l = 205 * big; p.at(157, 12, z => { z.l(0, 0, 0, l, .8).c('o').o(0, l + 7, 8).c('k'); }, a); }, high: p => { p.dim(284, 12, 284, 19 + 205 * big, q.L + '.0 m'); },
            small: (p, t0) => { p.l(338, 158, 392, 158, 1.5); p.at(365, 158, z => { z.l(0, 0, 0, 44, .8).c('o').o(0, 49, 5).c('k'); }, .3 * Math.cos(t0 * Math.PI * 2 / 1.1)); p.t('1.00 m', 365, 224, { a: 'center', s: 17 }).t('2.00 s', 365, 243, { a: 'center', s: 17 }); } },
          steps: [
            { say: (q.L === 67 ? 'In Paris, in 1851, L\u00e9on Foucault hung a heavy ball on a wire 67 meters long, inside a huge building. With it he showed that the Earth turns.' : 'Imagine a heavy ball on a wire ' + q.L + ' meters long, inside a huge building.') + ' How long does one swing take?', draw: ['hall', 'wire', 'high'] },
            { say: 'All we have is a small pendulum. It is 1 meter long, and it takes 2 seconds back and forth.', draw: 'small' },
            { say: 'What did you find in the experiment? 4 times the length, twice the time. And 9 times the length, 3 times the time.', w: ['"length" * 4 -> "time" * 2', '"length" * 9 -> "time" * 3'] },
            { ask: { q: 'Can you see the pattern? What turns 4 into 2, and 9 into 3?', a: 2, options: [['Take half of it', 'Half of 4 is 2. But half of 9 is 4.5, and not 3.'], ['Take away 2', '4 minus 2 is 2. But 9 minus 2 is 7.'], ['Take the square root', 'Yes. The square root of 4 is 2, and the square root of 9 is 3.']] } },
            { say: 'So this is the rule for every length: the time grows with the square root of the length. T is the time, and L is the length. Number 1 is the small pendulum, number 2 is the long one.', w: '[T_2 | T_1] = sqrt{[L_2 | L_1]}', c: 'b' },
            { say: 'The long wire is ' + q.L + ' times as long as our small one.', w: '[L_2 | L_1] = [' + q.L + '.0 m | 1.00 m] = ' + q.L + '.0' },
            { say: 'The square root of ' + q.L + ' is ' + K + '. That is how many times as long the swing takes.', w: 'sqrt{' + q.L + '.0} = ' + K },
            { say: K + ' times 2 seconds. That makes ' + s(t, 3) + ' seconds.', box: 'T_2 = ' + K + ' * 2.00 s = ' + s(t, 3) + ' s', face: 'open' },
            { say: 'Say it slowly: ' + Math.round(t) + ' seconds, back and forth, just once. ' + (q.L === 67 ? 'A copy of it swings in the same building today. ' : '') + 'In unit 8 you will get a formula for this, and it gives almost the same result.', note: '"' + q.L + ' times the length, but only ' + s(k, 2) + ' times the time"' }
          ] };
      } },

    { id: 'everybody', stop: 'estimate', level: 3, title: 'Everybody in one place', v: { N: 8e9, a: .5, first: 1 },
      own: r => ({ N: r.pick([8e9, 3.4e8, 7.5e8, 4e7]), a: r.pick([1, 2, 5, 10, 20]) }),
      make: q => {
        const A = q.N * q.a, km = A / 1e6, side = Math.sqrt(km), who = { 8e9: 'all 8 billion people on Earth', 3.4e8: 'all 340 million people in the United States', 7.5e8: 'all 750 million people in Europe', 4e7: 'all 40 million people in California' }[q.N], N = I.e(q.N, q.N === 8e9 || q.N === 4e7 ? 1 : 2), AA = I.e(A, String(+A.toPrecision(3)).replace(/0+$/, '').length || 1), a = q.a === .5 ? '0.5' : f(q.a, 1), am = q.a === .5 ? 'half a square meter' : q.a === 1 ? 'one square meter' : q.a + ' square meters', KM = f(km);
        return { ask: 'Imagine that ' + who + ' come to one place. Each person gets ' + (q.a === .5 ? 'half a square meter' : q.a + ' m^{2}') + ' of ground. How large an area do they need, in km^{2}?', ans: km, unit: 'km^{2}', tol: .06, hint: 'Multiply the number of people by the area for each one. Then change m^{2} to km^{2}: 1 km is 1,000 m, and that counts twice.', traps: [[A / 1e3, 'You divided by 1,000. But a square kilometer is 1,000 m long and 1,000 m wide.'], [A, 'That is the area in square meters.']],
          sketch: { w: 400, h: 195, still: .4, land: p => { p.cv([[14, 176], [120, 171], [260, 178], [390, 172]]).cloud(320, 40, 72).sun(48, 38, 13); },
            crowd: (p, t) => { const r = I.seed('crowd'); for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row; i++) { const x = 42 + row * 20 + i * 39, h = 40 + row * 3, w = Math.max(0, Math.sin(t * 3 - i * .7)); p.c(['k', 'b', 'g', 'o', 'v'][Math.floor(r() * 5)]).man(x, 118 + row * 27, h, { arms: t > 0 ? [-24 - 120 * w, 24 + 120 * w] : [-24, 24] }); } p.c('k'); } },
          steps: [
            { say: 'Here is a strange question. Imagine that ' + who + ' come to one party, and everybody gets ' + am + ' of ground. How much space does this party need?', draw: ['land', 'crowd'] },
            ...(q.first ? [{ ask: { q: 'Guess first. How big is the place?', a: 0, options: [['Like one large national park', 'That is a good guess. Let\u2019s find out.'], ['Like the state of Texas', 'Much less than that. Guess again.'], ['Like all of North America', 'Much, much less than that. Guess again.']] } }] : []),
            { say: 'I only need two numbers: how many people there are, and how much ground each of them gets.', given: ['N = ' + N, 'a = ' + a + ' m^2'] },
            { say: 'Now I multiply. For the powers of ten, I only have to keep track of the exponent.', w: 'A = N a = (' + N + ')(' + a + ' m^2) = ' + AA + ' m^2' },
            { ask: { q: 'Nobody can imagine so many square meters. How many of them are in one square kilometer?', a: 2, options: [['1,000', 'That is only one side. A square kilometer is also 1,000 meters wide.'], ['100,000', 'Not quite. Multiply 1,000 meters by 1,000 meters.'], ['1 million', 'Right. 1,000 meters long, times 1,000 meters wide.']] } },
            { say: 'A thousand times a thousand is a million, or 10 to the 6.', w: '1 km^2 = (10^3 m)(10^3 m) = 10^6 m^2' },
            { say: 'Divide by a million, and you get ' + KM + ' square kilometers.', box: 'A = [' + AA + ' m^2 | 10^6 m^2/km^2] = ' + KM + ' km^2', face: 'open' },
            { say: 'If this is a square, each side is the square root of that: about ' + s(side, 2) + ' kilometers.' + (q.first ? ' Everyone on Earth would fit into less than half of Yellowstone National Park. The Earth is big.' : side > 30 ? ' You could drive along one side in ' + (side > 95 ? 'a few hours.' : side > 62 ? 'about an hour.' : 'less than an hour.') : ' You could ride along one side on a bike.'), note: 'sqrt{' + KM + ' km^2} ~= ' + s(side, 2) + ' km' }
          ] };
      } }
  ];
})();
