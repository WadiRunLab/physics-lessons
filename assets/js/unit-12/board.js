/* Unit 12 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, MU = 4e-7 * Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const needle = (p, x, y, r, a) => { p.o(x, y, r + 7).at(x, y, z => { z.c('r').pl([[0, -r], [5, 0], [-5, 0]], true).c('b').pl([[0, r], [5, 0], [-5, 0]], true).c('k'); }, a); };

  L.boards['unit-12'] = [
    /* ---------- easy ---------- */
    { id: 'needle', stop: 'coil', level: 1, title: 'The needle that moved', v: { i: 5, r: 2 },
      own: r => { const [i, d] = r.pick([[2, 1], [3, 1], [4, 1], [6, 2], [8, 2], [3, 2], [2, 2], [1, 2], [12, 4], [6, 3], [10, 2.5]]); return { i, r: d }; },
      make: q => {
        const B = 2e-7 * q.i / (q.r / 100), u = B * 1e6, i = s(q.i, 3), k = u / 20, ang = Math.atan(k), R = s(q.r / 100, 3), rc = s(q.r, 3);
        return { ask: 'A long, straight wire carries a current of ' + i + ' A. How strong is its magnetic field at a distance of ' + rc + ' cm, in \u00b5T?', ans: u, unit: '\u00b5T', hint: 'For a straight wire, *B* = 2.0 \u00d7 10^{\u22127} \u00d7 *I*/*r*, with the distance in meters.', traps: [[u / 100, 'The distance has to be in meters.'], [2e-7 * q.i * (q.r / 100) * 1e6, 'You multiplied by the distance. Farther away, the field gets weaker, so divide.'], [B, 'That is in tesla. 1 T is a million \u00b5T.']].filter(z => Math.abs(z[0] - u) > .03 * u),
          sketch: { w: 400, h: 205, still: 3.2, side: p => { p.l(10, 152, 184, 152, 1.3).r4(62, 130, 68, 21).el(96, 130, 28, 4, .8).w(1.4).l(14, 66, 180, 66).w(1).t('"wire"', 34, 50, { a: 'center', s: 17 }).c('s').t('"from the side"', 97, 182, { a: 'center', s: 17 }).c('k'); },
            top: p => { p.w(1.4).l(300, 12, 300, 172).w(1).c('s').t('"from above"', 300, 190, { a: 'center', s: 17 }).c('k').a(376, 84, 376, 44, { h: 9 }).t('"north"', 372, 98, { a: 'center', s: 16 }); },
            compass: (p, t) => { const z = t % 5.4, on = t && z > 1.2 && z < 4.3, k0 = z - 1.2, a = !t ? 0 : on ? ang * (1 - Math.exp(-k0 * 2.4) * Math.cos(k0 * 7)) : z >= 4.3 ? ang * Math.max(0, 1 - (z - 4.3) * 2) : 0; needle(p, 300, 94, 30, -a); if (on) { p.c('o'); for (let i = 0; i < 5; i++) p.dot(20 + ((t * 46 + i * 32) % 158), 66, 2.8); for (let i = 0; i < 5; i++) { const y = 170 - ((t * 46 + i * 32) % 156); if (Math.abs(y - 94) > 40) p.dot(300, y, 2.8); } p.c('k'); } },
            dist: p => { p.c('g').dim(96, 71, 96, 124, rc + ' cm', { s: 17 }).c('k'); } },
          steps: [
            { say: 'In 1820, the Danish scientist Hans Christian Oersted gives a lecture. On the table, there is a compass next to a wire. He switches on the current, and the needle moves. Nobody has touched it.', draw: ['side', 'top', 'compass'] },
            { say: 'A current makes a magnetic field around the wire. How strong is it? Let us take ' + s(q.i, q.i > 9 ? 2 : 1) + (q.i === 1 ? ' amp' : ' amps') + ', and a wire that runs from south to north, ' + I.n(q.r) + (q.r === 1 ? ' centimeter' : ' centimeters') + ' above the needle.', draw: 'dist', given: ['I = ' + i + ' A', 'r = ' + rc + ' cm = ' + R + ' m'] },
            { say: 'More current makes it stronger. More distance makes it weaker.', w: 'B = 2.0 * 10^{-7} T#.m/A * [I | r]', c: 'b' },
            { say: 'I put in the numbers. That makes ' + I.n(u) + ' millionths of a tesla.', w: 'B = 2.0 * 10^{-7} T#.m/A * [' + i + ' A | ' + R + ' m] = ' + I.e(B, 3) + ' T' },
            { say: 'We say: ' + I.n(u) + ' microtesla.', box: 'B = ' + s(u, 3) + ' #mT', face: 'open' },
            { ask: { q: 'Before the current was on, the needle pointed north. The part of the Earth\u2019s field that turns a compass is about 20 microtesla. What does the needle do now?', a: 0, options: [['It turns a part of the way', 'Right. Both fields pull on it, at a right angle to each other. So it stops somewhere in between.'], ['It turns all the way to the field of the wire', 'The field of the Earth is still there, and it pulls, too.'], ['Nothing, the Earth holds it in place', 'Compare the two numbers. ' + I.n(u) + ' and 20. Both of them count.']] } },
            { say: Math.abs(k - 1) < .02 ? 'Here, both are equally strong. So the needle stops exactly halfway, at 45 degrees. This small turn showed that electricity and magnetism belong together.' : k > 1 ? 'Here, the wire is stronger than the Earth. So the needle turns more than halfway. This small turn showed that electricity and magnetism belong together.' : 'Here, the Earth is still stronger than the wire. So the needle turns less than halfway. This small turn showed that electricity and magnetism belong together.', note: s(u, 3) + ' #mT "from the wire, 20" #mT "from the Earth"' }
          ] };
      } },

    { id: 'jump', stop: 'push', level: 1, title: 'The jumping wire', v: { i: 3, l: 10, B: .5 },
      own: r => { let q; do q = { i: r.pick([2, 2.5, 4, 5, 6]), l: r.pick([5, 6, 8, 10, 12]), B: r.pick([.2, .3, .4, .6, .8]) }; while (q.i * q.l / 100 * q.B < .06); return q; },
      make: q => {
        const F = q.i * q.l / 100 * q.B, w = .002 * q.l, n = F / w, i = s(q.i, 3), B = s(q.B, 3), l = s(q.l, 3), lm = s(q.l / 100, 3);
        return { ask: 'A wire lies between the poles of a magnet, at right angles to a field of ' + B + ' T. ' + l + ' cm of it is in the field. How strong is the push on it when the current is ' + i + ' A?', ans: F, unit: 'N', hint: '*F* = *ILB*, with the length in meters.', traps: [[F * 100, 'The length has to be in meters.'], [q.i * q.B, 'You left out the length of the wire.'], [q.i * q.B / (q.l / 100), 'You divided by the length. A longer wire gets a stronger push, so multiply.']].filter((z, i, l) => l.every((y, j) => j >= i || Math.abs(y[0] - z[0]) > .02 * z[0])),
          sketch: { w: 400, h: 205, still: 1.3, magnet: p => { p.pl([[60, 34], [250, 34], [250, 74], [100, 74], [100, 138], [250, 138], [250, 178], [60, 178], [60, 34]]).c('r').t('"N"', 228, 54, { a: 'center', s: 24 }).c('b').t('"S"', 228, 158, { a: 'center', s: 24 }).c('s'); [124, 156, 188, 220].forEach(x => p.a(x, 80, x, 132, { w: .8 })); p.c('k').t('B', 142, 106, { a: 'center', s: 19 }); },
            wire: (p, t) => { const k = t % 4, on = t && k > .8 && k < 2.6, u = on ? Math.min(1, (k - .8) * 4) : k >= 2.6 ? Math.max(0, 1 - (k - 2.6) * 2) : 0, x = 188 + 92 * u, y = 112 - 14 * Math.sin(u * Math.PI / 2); p.w(1.8).c(on ? 'o' : 'k').o(x, y, 8).w(1).dot(x, y, 3).c('s').cv([[x, y - 9], [(x + 306) / 2, 40], [318, 16]], false, .8).c('k'); },
            force: p => { p.c('r').a(214, 112, 276, 112, { w: 1.7 }).t('F', 262, 94, { a: 'center' }).c('k').t('"current toward you"', 334, 192, { a: 'center', s: 15 }); } },
          steps: [
            { say: 'A wire hangs between the poles of a strong magnet. You see its end, as a small circle. I switch on the current, and the wire jumps out, as if somebody had kicked it.', draw: ['magnet', 'wire'] },
            { say: 'What do we know? The current, the piece of the wire that is in the field, and the field itself.', given: ['I = ' + i + ' A', 'L = ' + l + ' cm = ' + lm + ' m', 'B = ' + B + ' T'] },
            { ask: { q: 'The field points down, from N to S. The current comes straight toward you. Which way is the wire pushed?', a: 1, options: [['Up or down, along the field', 'The push is never along the field. It always comes from the side.'], ['Sideways, out of the magnet or into it', 'Right. The push is always at right angles to the current, and to the field.'], ['Toward you, along the current', 'The push is never along the current. It always comes from the side.']] } },
            { say: 'Always from the side. The right-hand rule tells you which side. Here it is out of the magnet. And the size of the push is current times length times field.', draw: 'force', w: 'F = I L B', c: 'b' },
            { say: 'Multiply all three. ' + I.n(F) + ' newtons.', box: 'F = (' + i + ' A)(' + lm + ' m)(' + B + ' T) = ' + s(F, 3) + ' N', face: 'open' },
            { say: 'Is that a lot? This piece of wire has a weight of about ' + I.n(w, 2) + ' newtons. So the push is about ' + I.n(n, 2) + ' times as strong. No wonder that it jumps. And in every electric motor, exactly this push does the work.', note: '[' + s(F, 3) + ' N | ' + s(w, 2) + ' N] ~= ' + s(n, 2) }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'magnet', stop: 'coil', level: 2, title: 'Build your own magnet', v: { B: 20, l: 10, i: 3 },
      own: r => ({ B: r.pick([5, 8, 10, 15, 25]), l: r.pick([5, 6, 8, 12, 15]), i: r.pick([1.5, 2, 2.5, 4]) }),
      make: q => {
        const N = q.B / 1000 * q.l / 100 / (MU * q.i), i = s(q.i, 3), l = s(q.l / 100, 3), lc = s(q.l, 3), Bm = s(q.B, 3), Bt = s(q.B / 1000, 3), n = Math.round(N), len = n * Math.PI * .02;
        return { ask: 'You want to wind a coil without iron that is ' + lc + ' cm long. With a current of ' + i + ' A, the field inside should be ' + Bm + ' mT. How many turns do you need? (*\u03bc*_{0} = 1.257 \u00d7 10^{\u22126} T\u00b7m/A)', ans: N, unit: 'turns', tol: .012, hint: 'Start with *B* = *\u03bc*_{0}*NI*/*L*, and solve it for *N*.', traps: [[N * 1000, 'The field has to be in tesla: 1 mT is 0.001 T.'], [N * 100, 'The length has to be in meters.'], [q.B / 1000 / (MU * q.i), 'You left out the length of the coil.'], [1 / N, 'That is upside down. Solve for *N* once more.']].filter(z => Math.abs(z[0] - N) > .03 * N),
          sketch: { w: 400, h: 200, still: 1.7, nail: p => { p.r4(76, 76, 226, 18).l(302, 76, 322, 85).l(302, 94, 322, 85).r4(64, 68, 12, 34); }, coil: p => { p.c('o').coil(98, 286, 85, 26, 12).cv([[98, 59], [84, 40], [84, 26], [150, 20]]).cv([[286, 59], [296, 40], [290, 26], [226, 20]]).c('k').r4(150, 8, 76, 26).c('r').t('+', 164, 20, { a: 'center', s: 18 }).c('b').t('-', 212, 21, { a: 'center', s: 18 }).c('k'); },
            clips: (p, t) => { const u = t ? lim((t % 5 - .6) * 2.2, 0, 1) - lim((t % 5 - 3.8) * 2.5, 0, 1) : 0; [[322, 0], [346, 1], [366, 2]].forEach(([x, i]) => { const y = 178 - (178 - 104 - i * 17) * u, X = x - (x - 326 - i * 3) * u; p.at(X, y, z => z.pl([[-4, 7], [-4, -7], [4, -7], [4, 6], [-1, 6], [-1, -4]], false, .8), .5 + i * .7 - u * (.4 + i * .5)); }); p.l(296, 188, 392, 188); },
            len: p => { p.c('g').dim(98, 128, 286, 128, lc + ' cm', { s: 18 }).c('k'); } },
          steps: [
            { say: 'I want to build a magnet that I can switch on and off. For that I need wire, and I have to wind it into a coil. But how many turns?', draw: ['coil', 'len'] },
            { say: 'I want a field of ' + q.B + ' millitesla, and my battery can give ' + s(q.i, q.i % 1 ? 2 : 1) + ' amps.', given: ['B = ' + Bm + ' mT = ' + Bt + ' T', 'I = ' + i + ' A', 'L = ' + l + ' m'] },
            { say: 'This is the field inside a long coil. N is the number of turns, L is the length of the coil, and mu zero is a constant.', w: 'B = [#m_0 N I | L]', c: 'b' },
            { ask: { q: 'I am looking for N. What do I do?', a: 0, options: [['Multiply by L, then divide by mu zero and I', 'Right. Then N stands alone.'], ['Multiply by mu zero and I, then divide by L', 'That is what the formula does already. You have to do the opposite.'], ['Take the square root', 'There is no square in this formula.']] } },
            { say: 'So this is the number of turns.', w: 'N = [B L | #m_0 I]', c: 'b' },
            { say: 'With the numbers, I need about ' + f(n) + ' turns.', box: 'N = [(' + Bt + ' T)(' + l + ' m) | (1.257 * 10^{-6} T#.m/A)(' + i + ' A)] = ' + f(n) + ' turns', face: 'open' },
            { say: 'If each turn is 2 centimeters wide, that takes ' + s(len, 2) + ' meters of wire. A lot of patience. But there is a better idea.', w: f(n) + ' * #p * (0.020 m) = ' + s(len, 2) + ' m "of wire"' },
            { say: 'I put an iron nail into the coil. Its tiny magnets line up and help. The field gets many times stronger, and now it can pick up paper clips.', draw: ['nail', 'clips'], note: '"iron inside: many times stronger"' }
          ] };
      } },

    { id: 'drill', stop: 'motor', level: 2, title: 'The motor in a drill', v: { N: 60, i: 8, a: 5, b: 3, B: .4 },
      own: r => { let q; do q = { N: r.pick([40, 50, 80, 100]), i: r.pick([4, 5, 6, 10]), a: r.pick([4, 5, 6]), b: r.pick([2, 2.5, 3]), B: r.pick([.3, .5, .6]) }; while (q.N * q.i * q.a * q.b * 1e-4 * q.B < .2); return q; },
      make: q => {
        const A = q.a * q.b * 1e-4, T = q.N * q.i * A * q.B, a = s(q.a / 100, 3), b = s(q.b / 100, 3), i = s(q.i, 3), B = s(q.B, 3);
        return { ask: 'The coil in the motor of a drill has ' + q.N + ' turns. It is ' + s(q.a, 3) + ' cm long and ' + s(q.b, 3) + ' cm wide. The current is ' + i + ' A, the field ' + B + ' T. How big is the greatest torque?', ans: T, unit: 'N\u00b7m', hint: 'First the area in square meters. Then *\u03c4* = *NIAB*.', traps: [[T * 1e4, 'Change the centimeters to meters before you multiply. 1 m^{2} is 10,000 cm^{2}.'], [T / q.N, 'That is for a single turn. Every turn helps.'], [T * 100, 'Both sides of the coil have to be in meters.']],
          sketch: { w: 400, h: 205, still: .35, poles: p => { p.r4(18, 48, 72, 104).c('r').t('"N"', 54, 100, { a: 'center', s: 32 }).c('k').r4(310, 48, 72, 104).c('b').t('"S"', 346, 100, { a: 'center', s: 32 }).c('s'); [66, 100, 134].forEach(y => p.a(96, y, 304, y, { w: .6, h: 8 })); p.c('k'); },
            coil: (p, t) => { const a = t * 2.2, c = Math.cos(a), w = 82 * c, d = 20 * Math.sin(a); p.c('o').w(1.6).pl([[200 - w, 60 + d], [200 + w, 60 - d], [200 + w, 140 - d], [200 - w, 140 + d]], true).w(1).c('k').l(200, 18, 200, 60).l(200, 140, 200, 178, 1).c('g').arc(200, 22, 24, .5, 2.7, 1, 7).a(223, 25, 221, 20, { h: 7 }).c('k'); },
            parts: p => { p.r4(188, 170, 10, 15).r4(202, 170, 10, 15).l(176, 178, 188, 178, 1.8).l(212, 178, 224, 178, 1.8).t('"split ring"', 274, 184, { a: 'center', s: 16 }); } },
          steps: [
            { say: 'Inside a drill, a coil of wire sits between the poles of a magnet. When the current flows, it wants to turn. How strong is this turning, the torque?', draw: ['poles', 'coil', 'parts'] },
            { say: 'Four things count: the number of turns, the current, the area of the coil, and the field. All four make it stronger. This is the greatest torque. The coil has it when it lies along the field lines.', w: '#T = N I A B', c: 'b' },
            { say: 'First the area. ' + s(q.a, 1) + ' times ' + s(q.b, q.b % 1 ? 2 : 1) + ' centimeters, but in meters.', w: 'A = (' + a + ' m)(' + b + ' m) = ' + I.e(A, 3) + ' m^2' },
            { say: 'Now multiply all four. That makes ' + I.n(T) + ' newton meters.', w: '#T = (' + q.N + ')(' + i + ' A)(' + I.e(A, 3) + ' m^2)(' + B + ' T)', box: '#T = ' + s(T, 3) + ' N#.m', face: 'open' },
            { ask: { q: 'I want twice the torque. Which of these does not help?', a: 2, options: [['Twice as many turns', 'That helps. N is in the formula.'], ['Twice the current', 'That helps. I is in the formula.'], ['Turning the battery around', 'Right. Then the drill only turns the other way. That is how you get a screw out again.']] } },
            { say: I.n(T) + ' newton meters is not much. You need more than that to open a jar. So there are gears between the motor and the bit. If the bit turns 40 times slower, its torque is about 40 times bigger.', w: '40 * ' + s(T, 3) + ' N#.m = ' + s(40 * T, 3) + ' N#.m' },
            { say: 'That is enough to twist your wrist badly, if the bit gets stuck. So always hold a drill with both hands.', note: '"slower, but stronger"' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'aurora', stop: 'push', level: 3, title: 'Why the northern lights glow', v: { v: 4, B: 5 },
      own: r => ({ v: r.pick([3, 3.5, 4.5, 5, 6, 8]), B: r.pick([3, 4, 5, 6]) }),
      make: q => {
        const m = 1.67e-27, e = 1.6e-19, v = q.v * 1e5, B = q.B * 1e-5, r = m * v / e / B, T = 2 * Math.PI * r / v, re = 9.11e-31 * v / e / B;
        return { ask: 'A proton from the Sun flies at ' + f(q.v, 2) + ' \u00d7 10^{5} m/s at right angles into the magnetic field of the Earth, ' + f(q.B, 2) + ' \u00d7 10^{\u22125} T. What is the radius of its circle? (*m* = 1.67 \u00d7 10^{\u221227} kg, *q* = 1.60 \u00d7 10^{\u221219} C)', ans: r, unit: 'm', hint: '*r* = *mv*/(*qB*). Work out the top and the bottom first, then divide.', traps: [[1 / r, 'That is upside down: *r* = *mv*/(*qB*).'], [2 * r, 'That is how wide the circle is. The radius is half of it.'], [re, 'You took the mass of an electron.']],
          sketch: { w: 400, h: 220, still: 4.4, earth: p => { p.c('b').o(120, 118, 52).c('g').cv([[92, 92], [112, 84], [124, 96], [112, 112], [96, 106], [92, 92]]).cv([[126, 124], [142, 118], [150, 134], [138, 150], [128, 140], [126, 124]]).c('s'); [[96, 1], [150, 1.2]].forEach(([w]) => p.cv([[120 + 14, 66], [120 + w * .7, 36], [120 + w, 118], [120 + w * .7, 200], [120 + 14, 170]], false, .9)); p.cv([[106, 66], [60, 34], [34, 118], [60, 202], [106, 170]], false, .9).c('k').t('"Earth"', 120, 118, { a: 'center', s: 17 }); },
            glow: (p, t) => { p.c('g'); for (let i = 0; i < 6; i++) { const x = 92 + i * 11, h = 13 + 6 * Math.sin(t * 2.4 + i); p.l(x, 60 - Math.abs(i - 2.5) * -2.4, x - 1, 60 + Math.abs(i - 2.5) * 2.4 - h, 1.3); } p.c('k'); },
            proton: (p, t) => { const pts = [], end = t ? (t % 6.4) / 6.4 : .02, A = [[270, 118], [246, 62], [196, 34], [150, 46], [134, 64]], c = I.smooth(A), n = c.length - 1, M = 170; for (let i = 0; i <= M * end; i++) { const u = i / M * n, a = Math.floor(u), q0 = c[a], q1 = c[Math.min(n, a + 1)], x = q0[0] + (q1[0] - q0[0]) * (u - a), y = q0[1] + (q1[1] - q0[1]) * (u - a), w = i * .62, R = 12 * (1 - i / M * .45); pts.push([x + Math.cos(w) * R, y + Math.sin(w) * R * .75]); } if (pts.length > 2) p.c('r').add(pts, .9); const z = pts[pts.length - 1]; p.c('r').dot(z[0], z[1], 4.6).c('k'); },
            wind: (p, t) => { p.c('o'); for (let i = 0; i < 4; i++) { const u = (t * .3 + i * .25) % 1, x = 392 - 92 * u; p.a(x, 60 + i * 38, x - 24, 60 + i * 38, { w: .9, h: 8 }); } p.c('k').t('"from the Sun"', 338, 208, { a: 'center', s: 17 }); } },
          steps: [
            { say: 'The Sun blows charged particles into space, all the time. When they reach the Earth, something strange happens. They do not simply hit us. They start to run in circles.', draw: ['earth', 'wind', 'proton'] },
            { ask: { q: 'The magnetic field pushes the proton. Why does it not get faster?', a: 1, options: [['The push is too weak', 'Even a weak push along the motion would make it faster. But which way does this push point?'], ['The push always comes from the side', 'Right. A push from the side only changes the direction. So the path becomes a circle.'], ['Protons are too heavy', 'A proton is one of the lightest things there are. Which way does the push point?']] } },
            { say: 'And this is how big the circle is.', w: 'r = [m v | q B]', c: 'b', given: ['m = 1.67 * 10^{-27} kg', 'v = ' + f(q.v, 2) + ' * 10^5 m/s', 'q = 1.60 * 10^{-19} C', 'B = ' + f(q.B, 2) + ' * 10^{-5} T'] },
            { say: 'With such powers of ten, I do the top first, and then the bottom.', w: ['m v = ' + I.e(m * v, 4) + ' kg#.m/s', 'q B = ' + I.e(e * B, 4) + ' C#.T'] },
            { say: 'And now divide. The circle has a radius of ' + I.n(r) + ' meters.', box: 'r = [' + I.e(m * v, 4) + ' kg#.m/s | ' + I.e(e * B, 4) + ' C#.T] = ' + s(r, 3) + ' m', face: 'open' },
            { say: 'So the circle is about ' + s(2 * r, 2) + ' meters wide. Compared with the Earth, that is nothing. The proton is caught. It winds around the field lines, and they lead it to the poles.' },
            { say: 'One turn takes only about ' + s(T * 1000, 1).replace(/\.0$/, '') + (+s(T * 1000, 1) === 1 ? ' thousandth' : ' thousandths') + ' of a second. Near the poles, the particles crash into the air, and the air begins to glow. Those are the northern lights. Most of the light comes from electrons. The field catches them in the same way.', draw: 'glow', w: 'T = [2 #p r | v] = [2 #p (' + s(r, 3) + ' m) | ' + f(q.v, 2) + ' * 10^5 m/s] = ' + I.e(T, 2) + ' s', note: '"near the poles, the field lines come down to us"' }
          ] };
      } },

    { id: 'line', stop: 'induce', level: 3, title: 'The high-voltage trick', v: { P: 2, V: 200, R: 5 },
      own: r => ({ P: r.pick([1, 1.5, 2, 2.5, 3]), V: r.pick([100, 200, 250, 400]), R: r.pick([4, 6, 8]) }),
      make: q => {
        const P = q.P * 1e6, i1 = P / 1e4, i2 = P / (q.V * 1e3), a = i1 * i1 * q.R, b = i2 * i2 * q.R, k = q.V / 10, pc = 100 * a / P, R = s(q.R, 3), n2 = 500 * k, Bs = s(b, 3), same = Math.abs(a / +Bs.replace(/,/g, '') / k / k - 1) < 1e-6 ? '=' : '~=';
        return { ask: 'A small power plant sends ' + f(q.P, 2) + ' MW to a town. The power line has a resistance of ' + R + ' \u03a9. A transformer raises the voltage to ' + q.V + ' kV. How much power is lost as heat in the line?', ans: b, unit: 'W', hint: 'First the current in the line: *I* = *P*/*V*. Then the heat: *P*_{lost} = *I*^{2}*R*.', traps: [[a, 'That is what gets lost at 10 kV, without the transformer.'], [i2 * q.R, 'The current has to be squared: *P* = *I*^{2}*R*.'], [Math.pow(q.V * 1e3, 2) / q.R, 'That would be right if all of the voltage were across the line. Most of it is across the town. Use *I*^{2}*R*.']].filter(z => Math.abs(z[0] - b) > .03 * b),
          sketch: { w: 400, h: 204, still: 1.2, plant: p => { p.ground(8, 392, 170).r4(14, 118, 52, 52).cv([[24, 118], [28, 92], [26, 66]]).cv([[50, 118], [46, 92], [48, 66]]).c('s').cv([[30, 58], [24, 46], [34, 36], [46, 42], [54, 34]], false, .8).c('k').house(354, 169, 22, 27).house(380, 169, 20, 32).r4(312, 138, 22, 21).l(315, 159, 315, 169).l(331, 159, 331, 169).c('b').coil(316, 330, 145, 3.4, 4).c('r').coil(318, 328, 153, 3.4, 2).c('k').l(334, 148, 343, 150); },
            line: (p, t) => { [138, 216, 294].forEach(x => p.l(x - 12, 169, x, 66).l(x + 12, 169, x, 66).l(x - 9, 140, x + 9, 140, .7).l(x - 6, 112, x + 6, 112, .7).l(x - 18, 78, x + 18, 78)); const c = [[104, 104], [120, 78], [156, 78], [177, 90], [198, 78], [234, 78], [255, 90], [276, 78], [312, 78], [323, 137]]; p.add(I.smooth(c)); p.c('o'); const z = I.smooth(c), n = z.length - 1; for (let i = 0; i < 5; i++) { const q0 = z[Math.floor(((t * .3 + i / 5) % 1) * n)]; p.dot(q0[0], q0[1], 3); } p.c('k'); },
            trafo: p => { p.r4(76, 122, 40, 32).c('r').coil(80, 92, 138, 9, 3).c('b').coil(98, 113, 138, 9, 5).c('k').l(66, 138, 76, 138).l(104, 122, 104, 104).t('"transformer"', 98, 194, { a: 'center', s: 16 }); },
            heat: (p, t) => { p.c('r'); [178, 256].forEach((x, i) => p.cv([[x, 74], [x + 5 * Math.sin(t * 3 + i), 64], [x - 5 * Math.sin(t * 3 + i), 54], [x + 2, 44]], false, .9)); p.t('"heat"', 217, 34, { a: 'center', s: 18 }).c('k'); } },
          steps: [
            { say: 'A small power plant makes ' + s(q.P, q.P % 1 ? 2 : 1) + ' megawatts of electric power at 10 kilovolts. The town is far away, and the line has a resistance of ' + q.R + ' ohms. How much gets lost on the way?', draw: ['plant', 'line', 'heat'], given: ['P = ' + f(q.P, 2) + ' MW = ' + I.e(P, 3) + ' W', 'R = ' + R + ' #O'] },
            { say: 'First without any tricks, at 10 kilovolts. Power is current times voltage. So ' + f(i1) + ' amps have to flow.', w: 'I = [P | V] = [' + I.e(P, 3) + ' W | 1.00 * 10^4 V] = ' + f(i1) + ' A' },
            { say: 'They heat the line. Current squared times resistance. ' + f(a / 1000) + ' kilowatts is lost, and that is ' + I.n(pc, 2) + ' percent of everything.', w: 'P_{lost} = I^2 R = (' + f(i1) + ' A)^2 (' + R + ' #O) = ' + f(a) + ' W' },
            { say: 'So we put a transformer at the beginning. The small p means the first coil, and the small s means the second. If the second coil has ' + f(k) + ' times as many turns, the voltage gets ' + f(k) + ' times as high.', draw: 'trafo', w: 'V_s = V_p [N_s | N_p] = (10 kV) [' + f(n2) + ' | 500] = ' + q.V + ' kV' },
            { ask: { q: 'The power stays the same. What happens to the current when the voltage is ' + f(k) + ' times as high?', a: 2, options: [['It gets ' + f(k) + ' times as big', 'Then the power would grow, out of nothing. Current times voltage has to stay the same.'], ['It stays the same', 'Then the power would grow, out of nothing. Current times voltage has to stay the same.'], ['It gets ' + f(k) + ' times smaller', 'Right. Current times voltage has to stay the same.']] } },
            { say: 'Now only ' + I.n(i2) + ' amps flow through the line.', w: 'I = [' + I.e(P, 3) + ' W | ' + I.e(q.V * 1e3, 3) + ' V] = ' + s(i2, 3) + ' A' },
            { say: 'And how much do we lose now? ' + I.n(b) + ' watts. That is all.', box: 'P_{lost} = (' + s(i2, 3) + ' A)^2 (' + R + ' #O) = ' + s(b, 3) + ' W', face: 'open' },
            { say: 'The current is ' + f(k) + ' times smaller. In the formula it is squared, and ' + f(k) + ' squared is ' + f(k * k) + '. So the loss is ' + f(k * k) + ' times smaller. That is why long power lines use such a high voltage. In the town, a second transformer brings it down again.', note: '[' + f(a) + ' W | ' + Bs + ' W] ' + same + ' ' + f(k) + '^2 = ' + f(k * k) }
          ] };
      } }
  ];
})();
