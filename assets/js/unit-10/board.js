/* Unit 10 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, K = 8.99e9, E0 = 1.6e-19, lim = (v, a, b) => Math.max(a, Math.min(b, v)), sg = (x, d) => (x > 0 ? '+' : '') + f(x, d), us = x => String(x).replace('-', '\u2212'), sayq = x => (x > 0 ? 'plus ' : x < 0 ? 'minus ' : '') + Math.abs(x), big = t => t[0].toUpperCase() + t.slice(1);
  /* arms of a figure that depends on the size of a charge */
  const ball = (p, x, y, r, q, txt) => { p.o(x, y, r); if (txt) p.t(txt, x, y, { a: 'center', s: 17 }); return p; };

  L.boards['unit-10'] = [
    /* ---------- easy ---------- */
    { id: 'lightning', stop: 'rub', level: 1, title: 'Electrons in a lightning bolt', v: { Q: 15 },
      own: r => ({ Q: r.pick([5, 6, 8, 10, 12, 20, 24, 30, 40]) }),
      make: q => {
        const N = q.Q / E0, y = N / 1e9 / 3.156e7, Y = Math.round(y / 100) * 100;
        return { ask: 'A lightning bolt brings a charge of \u2212' + f(q.Q, 1) + ' C to the ground. How many electrons is that? (One electron carries \u22121.60 \u00d7 10^{\u221219} C.)', ans: N, unit: 'electrons', sci: true, hint: 'Every electron brings the same small charge. How many of them make up the whole charge?', traps: [[q.Q * E0, 'You multiplied. How many times does the small charge fit into the big one? Divide.'], [E0 / q.Q, 'That is upside down.']],
          sketch: { w: 400, h: 205, still: .35, sky: p => { p.cloud(200, 66, 160).ground(8, 392, 186).house(286, 185, 60, 56).tree(70, 186, 58).c('b'); [140, 164, 188, 212, 236, 258].forEach((x, i) => p.l(x - 5, 64 + (i % 2) * 7, x + 5, 64 + (i % 2) * 7, 1.2)); p.c('k'); },
            bolt: (p, t) => { const k = t % 3.2; if (t && k > .9) return; p.c('o').pl([[194, 86], [178, 112], [200, 114], [180, 144], [198, 146], [186, 184]], false, 2.1); if (k > .06) p.pl([[184, 122], [158, 138], [164, 142], [146, 160]], false, 1); p.c('k'); } },
          steps: [
            { say: 'A lightning bolt. For a tiny moment, electrons rush from the cloud down to the ground. This one brings ' + q.Q + ' coulombs. How many electrons is that?', draw: ['sky', 'bolt'] },
            { say: 'Charge comes in small pieces. Every electron carries the same amount, and it is incredibly small.', given: ['Q = -' + f(q.Q, 1) + ' C', 'e = 1.60 * 10^{-19} C'] },
            { say: 'The whole charge is the number of electrons times the charge of one. Both charges are negative, so the minus signs cancel, and I leave them out.', w: 'Q = N e "  so  " N = [Q | e]', c: 'b' },
            { ask: { q: 'I divide by 10 to the minus 19. Does my result get very small, or very big?', a: 1, options: [['Very small', 'The number that I divide by is tiny. How many times does something tiny fit into ' + q.Q + '?'], ['Very big', 'Right. Something tiny fits in very many times. The minus 19 becomes plus 19.'], ['It stays about the same', 'Something tiny fits into ' + q.Q + ' very many times.']] } },
            { say: q.Q + ' divided by 1.6, and the exponent changes its sign. That makes ' + I.nE(N) + ' electrons.', box: 'N = [' + f(q.Q, 1) + ' C | 1.60 * 10^{-19} C] = ' + I.e(N, 3), face: 'open' },
            { say: 'Can you imagine such a number? Count one billion of them every second, day and night. You would be busy for about ' + f(Y) + ' years.', note: '[' + I.e(N, 3) + ' | 10^9 /s] ~= ' + I.e(N / 1e9, 2) + ' s ~= ' + f(Y) + ' years' }
          ] };
      } },

    { id: 'dust', stop: 'field', level: 1, title: 'How an air cleaner works', v: { q: 3.2, E: 2 },
      own: r => ({ q: r.pick([1.6, 2.4, 4.8, 6.4, 8]), E: r.pick([1.5, 2.5, 3, 4]) }),
      make: q => {
        const F = q.q * 1e-16 * q.E * 1e5, W = 9.8e-14, n = F / W, C = I.e(q.q * 1e-16, 3), E = I.e(q.E * 1e5, 3);
        return { ask: 'In an air cleaner, a grain of dust carries a charge of \u2212' + f(q.q, 2) + ' \u00d7 10^{\u221216} C. The electric field there is ' + f(q.E, 2) + ' \u00d7 10^{5} N/C. How big is the force on the grain? Give the size, without a sign.', ans: F, unit: 'N', sci: true, hint: 'The field is the force on each coulomb. So the force is charge times field.', traps: [[q.E * 1e5 / (q.q * 1e-16), 'You divided. The field is the force on each coulomb, so multiply by the charge.'], [-F, 'The size is right. The question asks only how big it is.']],
          sketch: { w: 400, h: 200, still: 1.4, plates: p => { p.c('b').r4(70, 14, 10, 172).c('r').r4(320, 14, 10, 172); [32, 68, 104, 140, 172].forEach(y => { p.c('b').l(54, y, 64, y, 1.2).c('r').l(337, y, 347, y, 1.2).l(342, y - 5, 342, y + 5, 1.2); }); p.c('k'); }, field: p => { p.c('s'); [42, 86, 130, 172].forEach(y => p.a(312, y, 90, y, { w: .7 })); p.c('k').t('E', 200, 28, { a: 'center' }); },
            dust: (p, t) => { [[0, 58, 0], [1, 108, .35], [2, 150, .7]].forEach(([i, y, o]) => { const u = ((t * .24 + o) % 1), x = 112 + 188 * u * u, Y = y + 5 * Math.sin(t * 2 + i * 2) * (1 - u); p.c('k').cv([[x - 9, Y - 2], [x - 3, Y - 9], [x + 7, Y - 7], [x + 9, Y + 3], [x, Y + 9], [x - 8, Y + 6], [x - 9, Y - 2]]).c('b').l(x - 4, Y, x + 4, Y, 1.2); }); p.c('k'); },
            force: p => { p.c('r').a(208, 108, 256, 108, { w: 1.5 }).t('F', 236, 126, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'The air in your room is full of dust. An air cleaner first puts some extra electrons on each grain. Then the grains fly between two charged plates.', draw: ['plates', 'dust'] },
            { say: 'Between the plates there is an electric field. We know how strong it is, and we know the charge of one grain.', draw: 'field', given: ['q = -' + C + ' C', 'E = ' + E + ' N/C'] },
            { ask: { q: 'The field points from plus to minus. Which way is a grain with extra electrons pushed?', a: 0, options: [['Toward the plus plate', 'Right. A minus charge is pushed against the field.'], ['Toward the minus plate', 'The grain is negative. Like charges repel each other.'], ['It is not pushed at all', 'A field pushes on every charge. And the grain has extra electrons.']] } },
            { say: 'The field is the force on each coulomb. So the force is charge times field.', draw: 'force', w: 'F = q E', c: 'b' },
            { say: 'I multiply the numbers, and I add the exponents. Minus 16 plus 5 is minus 11. That is ' + I.n(q.q * q.E) + ' times 10 to the minus 11' + (q.q * q.E > 9.99 ? ', or ' + I.nE(F) : '') + ' newtons.', box: 'F = (' + C + ' C)(' + E + ' N/C) = ' + I.e(F, 3) + ' N', face: 'open' },
            { say: 'That is almost nothing. But the grain is almost nothing, too. Its weight is only about ' + I.sayE(W, 2) + ' newtons. So the electric force is about ' + Math.round(n / 10) * 10 + ' times as strong. The dust has no chance.', note: '[' + I.e(F, 3) + ' N | 9.8 * 10^{-14} N] ~= ' + f(Math.round(n / 10) * 10) }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'balloons', stop: 'coulomb', level: 2, title: 'Two balloons', v: { a: .1, b: .12, r: 30 },
      own: r => { let q; do q = { a: r.pick([.05, .08, .1, .15, .2]), b: r.pick([.06, .08, .1, .12, .25]), r: r.pick([20, 25, 40, 50]) }; while (q.a === q.b); return q; },
      make: q => {
        const m = q.r / 100, F = K * q.a * q.b * 1e-12 / m / m, A = s(q.a, 3), B = s(q.b, 3), R = f(q.r, 1), mN = F * 1e3;
        return { ask: 'You rub two balloons on your hair. They now have the charges \u2212' + A + ' \u00b5C and \u2212' + B + ' \u00b5C. Their centers are ' + R + ' cm apart. How strongly do they push each other away, in mN?', ans: mN, unit: 'mN', hint: 'Coulomb\u2019s law: *F* = *k*|*q*_{1}*q*_{2}|/*r*^{2}. Change \u00b5C to C and cm to m first.', traps: [[mN * m, 'Don\u2019t forget to square the distance.'], [F, 'That is in newtons. The question asks for millinewtons.'], [mN / 1e4, 'The distance has to be in meters.'], [K * (q.a + q.b) * 1e-6 / m / m * 1e3, 'Multiply the two charges. Don\u2019t add them.']].filter(z => Math.abs(z[0] - mN) > .03 * mN),
          sketch: { w: 400, h: 215, still: .8, hang: p => { p.l(120, 12, 280, 12, 1.8); }, pair: (p, t) => { const u = t ? 1 + .12 * Math.sin(t * 2.2) * Math.exp(-t * .15) : 1, a = .43 * u; [[-1, 'b'], [1, 'b']].forEach(([d, c]) => p.at(200, 13, z => { z.l(0, 0, 0, 98, .7).c(d < 0 ? 'r' : 'g').cv([[0, 98], [-22, 112], [-29, 136], [-19, 160], [0, 170], [19, 160], [29, 136], [22, 112], [0, 98]]).pl([[0, 98], [-4, 92], [4, 92]], true, .8).c('b'); [[-10, 124], [9, 120], [-13, 142], [2, 138], [13, 146], [-2, 156]].forEach(m => z.l(m[0] - 4, m[1], m[0] + 4, m[1], 1.1)); z.c('k'); }, d * -a)); },
            dist: p => { p.dim(142, 200, 258, 200, '').t(R + ' cm', 200, 188, { a: 'center', s: 18 }); }, push: p => { p.c('r').a(98, 122, 44, 122, { w: 1.4 }).a(302, 122, 356, 122, { w: 1.4 }).t('F', 62, 104, { a: 'center' }).t('F', 338, 104, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'I rub two balloons on my sweater and hang them from one point. They do not want to touch each other. How strongly do they push?', draw: ['hang', 'pair', 'dist'] },
            { say: 'First the units. Micro means a millionth, and the distance has to be in meters.', given: ['q_1 = -' + A + ' * 10^{-6} C', 'q_2 = -' + B + ' * 10^{-6} C', 'r = ' + f(m, 3) + ' m'] },
            { say: 'Coulomb\u2019s law. The two charges on top, and the distance squared at the bottom.', w: 'F = k [q_1 q_2 | r^2]', c: 'b' },
            { ask: { q: 'Which of the two balloons is pushed harder?', a: 2, options: [['The one with the smaller charge', 'Think of Newton\u2019s third law. Each one pushes the other.'], ['The one with the bigger charge', 'Think of Newton\u2019s third law. Each one pushes the other.'], ['Both equally hard', 'Right. It is one pair of forces, and those are always equal.']] } },
            { say: 'Now the numbers, with 8.99 times 10 to the 9 for k. That makes ' + I.n(F * 1e3) + ' thousandths of a newton.', draw: 'push', w: ['q_1 q_2 = (' + A + ' * 10^{-6} C)(' + B + ' * 10^{-6} C) = ' + I.e(q.a * q.b * 1e-12, 3) + ' C^2', 'F = [(8.99 * 10^9 N#.m^2/C^2)(' + I.e(q.a * q.b * 1e-12, 3) + ' C^2) | (' + f(m, 3) + ' m)^2] = ' + I.e(F, 3) + ' N'] },
            { say: 'We call them millinewtons.', box: 'F = ' + s(mN, 3) + ' mN', face: 'open' },
            { ask: { q: 'Now I pull the balloons twice as far apart. What is left of the force?', a: 1, options: [['Half of it', 'The distance is squared in the formula. What is 2 squared?'], ['A quarter of it', 'Right. Twice the distance, squared, is four at the bottom.'], ['All of it', 'The charges stay the same. But look at the r in the formula.']] } },
            { say: 'It works the other way, too. Half the distance, four times the force. That is why it gets harder and harder to push them together.', note: '"2 times as far:" ' + s(mN, 3) + ' mN / 4 = ' + s(mN / 4, 3) + ' mN' }
          ] };
      } },

    { id: 'share', stop: 'move', level: 2, title: 'Pass it on', v: { a: 8, b: 0, c: -2 },
      own: r => { let q; do q = { a: r.pick([6, 8, 10, 12, 16, -8, -12]), b: r.pick([0, 2, -2, 4]), c: r.pick([-4, -2, 0, 2, 4, 6]) }; while (((q.a + q.b) / 2 + q.c) / 2 === 0 || (q.a + q.b) / 2 === q.c || q.a === q.b || Math.abs(((q.a + q.b) / 2 + q.c) / 2) < .5 || Math.abs((q.a + q.b + q.c) / 3 - ((q.a + q.b) / 2 + q.c) / 2) < .2); return q; },
      make: q => {
        const m = (q.a + q.b) / 2, z = (m + q.c) / 2, moved = Math.abs(m - z), N = moved * 1e-9 / E0, n = k => sg(k, 1), P = v => '(' + f(v, 1) + ')';
        return { ask: 'Three equal metal balls stand on glass feet. Their charges are ' + us(n(q.a)) + ' nC (ball A), ' + us(n(q.b)) + ' nC (ball B) and ' + us(n(q.c)) + ' nC (ball C). Ball A touches ball B, and after that ball C. What is the charge of ball A in the end?', ans: z, abs: .03, unit: 'nC', hint: 'When two equal balls touch, they share their charge equally. Do it twice, one after the other.', traps: [[(q.a + q.b + q.c) / 3, Math.abs((q.a + q.b + q.c) / 3 - m - q.c) < .05 ? 'Did you divide by 2 at the end? A and C have ' + us(n(m + q.c)) + ' nC together, and they share it. All three at once would also give ' + us(m + q.c) + ', but A touches B first, and then C.' : 'That would be right if all three touched at the same time. Here A touches B first, and then C.'], [m, 'That is its charge after it touched B. Then it touches C.'], [m + q.c, 'That is the charge of A and C together. They share it.']].filter((y, i, l) => Math.abs(y[0] - z) > .05 && l.every((o, j) => j >= i || Math.abs(o[0] - y[0]) > .05)),
          sketch: { w: 400, h: 200, still: 0, feet: p => { p.l(8, 182, 392, 182, 1.3); [[212, 'B'], [344, 'C']].forEach(([x, n2]) => p.l(x - 4, 120, x - 4, 172, .8).l(x + 4, 120, x + 4, 172, .8).r4(x - 20, 172, 40, 9).t('"' + n2 + '"', x + 34, 134, { a: 'center' })); p.o(212, 96, 25).o(344, 96, 25); },
            a: (p, t) => { const k = t % 9, go = (a, b) => { const u = lim((k - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, x = 74 + 88 * go(1, 2.4) + 44 * go(4, 5.2) * 0 + 132 * go(4, 5.6), y = 96 - 34 * Math.sin(Math.PI * go(4, 5.6)) * .0 - 62 * (go(3.6, 4.2) - go(5.2, 5.6)), val = k < 2.4 ? q.a : k < 5.6 ? m : z; p.o(x, y, 25).l(x - 4, y + 25, x - 4, y + 60, .8).l(x + 4, y + 25, x + 4, y + 60, .8).r4(x - 12, y + 60, 24, 14).t('"A"', x - 34, y + 28, { a: 'center' }); p.c(val > 0 ? 'r' : 'b').t(n(val), x, y, { a: 'center', s: 18 }); p.c(k < 2.4 || !t ? (q.b > 0 ? 'r' : q.b < 0 ? 'b' : 'k') : m > 0 ? 'r' : 'b').t(q.b === 0 && (k < 2.4 || !t) ? '0' : n(k < 2.4 || !t ? q.b : m), 212, 96, { a: 'center', s: 18 }); const c = k < 5.6 || !t ? q.c : z; p.c(c > 0 ? 'r' : c < 0 ? 'b' : 'k').t(c === 0 ? '0' : n(c), 344, 96, { a: 'center', s: 18 }).c('k'); },
            unit: p => { p.t('"all in nC"', 60, 20, { a: 'center', s: 17 }); } },
          steps: [
            { say: 'Three metal balls of the same size, on feet of glass. I take ball A and let it touch ball B. After that, it touches ball C. What charge is left on ball A?', draw: ['feet', 'a', 'unit'] },
            { say: 'In metal, electrons move freely. When two equal balls touch, the charge spreads out until both have the same. So I add, and divide by two.', w: 'q = [q_1 + q_2 | 2]', c: 'b' },
            { say: 'First A and B. Together ' + sayq(q.a + q.b) + ' nanocoulombs. So each gets ' + sayq(m) + '.', w: '"A and B:" [' + P(q.a) + ' nC + ' + P(q.b) + ' nC | 2] = ' + n(m) + ' nC' },
            { ask: { q: 'Ball B stays behind and keeps its half. With what charge does A go on to ball C?', a: 0, options: [[us(n(m)) + ' nC', 'Right. The rest stays on ball B.'], [us(n(q.a)) + ' nC', 'That was at the start. A has shared its charge with B.'], ['0', 'A shares its charge, but it does not give all of it away.']] } },
            { say: 'Now A and C. Watch the signs. ' + big(sayq(m)) + ', and ' + sayq(q.c) + '. Together that is ' + (m + q.c === 0 ? 'zero' : sayq(m + q.c)) + ', and half of it is ' + sayq(z) + '.', box: '"A and C:" [' + P(m) + ' nC + ' + P(q.c) + ' nC | 2] = ' + n(z) + ' nC', face: 'open' },
            { say: 'And how many electrons moved in this last step? The charge of ball A changed by ' + s(moved, moved % 1 ? 2 : 1) + ' nanocoulombs.', w: 'N = [' + f(moved, 2) + ' * 10^{-9} C | 1.60 * 10^{-19} C] = ' + I.e(N, 3) },
            { say: 'Billions of electrons, in less than a millionth of a second, and nobody sees anything. But no charge is lost. All three charges together are the same as at the start.', note: ['"start:  "' + n(q.a) + ' ' + (q.b < 0 ? '- ' + f(-q.b, 1) : '+ ' + f(q.b, 1)) + ' ' + (q.c < 0 ? '- ' + f(-q.c, 1) : '+ ' + f(q.c, 1)) + ' = ' + n(q.a + q.b + q.c), '"end:  "' + n(m) + ' ' + (z < 0 ? '- ' + f(-z, 1) : '+ ' + f(z, 1)) + ' ' + (z < 0 ? '- ' + f(-z, 1) : '+ ' + f(z, 1)) + ' = ' + n(m + 2 * z) + ' {g:#v}'] }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'beyond', stop: 'lines', level: 3, title: 'The spot with no field', v: { Q: 4, q: -1, d: 30 },
      own: r => { const [n, d] = r.pick([[4, 20], [4, 25], [4, 40], [9, 30], [9, 40], [9, 50], [16, 30], [16, 45], [16, 60]]), k = r.pick([1, 2]); return { Q: n * k, q: -k, d }; },
      make: q => {
        const n = q.Q / -q.q, w = Math.sqrt(n), x = q.d / (w - 1), d = f(q.d, 1), X1 = 92, X2 = 222, k = (X2 - X1) / q.d, XP = Math.min(376, X2 + x * k), Y = 104;
        return { ask: 'A charge of +' + f(q.Q, 1) + ' nC is on the left, and a charge of ' + us(f(q.q, 1)) + ' nC is ' + d + ' cm to the right of it. On the line through both, there is one place where the electric field is zero. How far is it from the smaller charge?', ans: x, unit: 'cm', hint: 'It cannot be between them. It must be beyond the smaller charge. There, both fields are equally strong: *Q*/(*d* + *r*)^{2} = *q*/*r*^{2}.', traps: [[q.d / (w + 1), w === 2 ? 'Did you square the distances? And did you look beyond the small charge? Between the charges, both fields point the same way, so they can\u2019t cancel.' : 'That place is between the charges. There, both fields point the same way, so they can\u2019t cancel.'], [q.d / (n - 1), 'The distances are squared. So take the square root of the ratio first.'], [q.d + x, 'That is the distance from the bigger charge.'], [q.d / n, 'You divided the distance by ' + n + '. But the field gets weaker with the square of the distance. Set the two fields equal first.']].filter((z, i, l) => Math.abs(z[0] - x) > .03 * x && l.every((y, j) => j >= i || Math.abs(y[0] - z[0]) > .02 * z[0])),
          sketch: { w: 400, h: 200, still: 0, charges: p => { p.c('s').l(8, Y, 392, Y, .7).c('k').charge(X1, Y, 21, true).charge(X2, Y, 14, false).t('+' + f(q.Q, 1) + ' nC', X1, Y - 40, { a: 'center', s: 18 }).t(f(q.q, 1) + ' nC', X2, Y - 32, { a: 'center', s: 18 }).dim(X1, 148, X2, 148, d + ' cm', { s: 17 }); },
            probe: (p, t) => { const span = [16, 390], u = .5 - .5 * Math.cos(t * .55), x0 = t ? 128 + (384 - 128) * u : 157; if (Math.abs(x0 - X2) < 18 || Math.abs(x0 - X1) < 24) return; const E = (c, Z) => { const r = (x0 - Z) / 40; return c * Math.sign(r) / (r * r); }, a = E(q.Q / -q.q, X1), b = E(-1, X2), len = v => Math.sign(v) * Math.min(60, 13 * Math.abs(v) + (Math.abs(v) > .06 ? 4 : 0)); p.c('o').dot(x0, Y, 5).c('r').a(x0, Y - 14, x0 + len(a), Y - 14, { w: 1.3, h: 8 }).c('b').a(x0, Y + 14, x0 + len(b), Y + 14, { w: 1.3, h: 8 }).c('k'); },
            zero: p => { p.c('g').o(XP, Y, 9, 1.4).t('E = 0', Math.min(362, XP), Y - (XP - X2 < 84 ? 60 : 30), { a: 'center' }).dim(X2, 174, XP, 174, '').t('r = ?', (X2 + XP) / 2, 189, { a: 'center', s: 17 }).c('k'); } },
          steps: [
            { say: 'A big plus charge, and a smaller minus charge. Around both of them there is an electric field. But at one single place, there is nothing. No field at all. Where is it?', draw: ['charges', 'probe'] },
            { ask: { q: 'I put a small plus charge between the two. Can the field be zero there?', a: 1, options: [['Yes, somewhere in the middle', 'The plus charge pushes it to the right. And which way does the minus charge pull it?'], ['No, never', 'Right. The plus charge pushes it to the right, and the minus charge pulls it to the right, too. Two arrows in the same direction can\u2019t cancel.']] } },
            { say: 'To the left of the big charge, the two arrows are opposite. But there, the big charge is also the closer one. It always wins.' },
            { say: 'So the place must be on the right side, beyond the small charge. It is r away from the small charge, and d plus r away from the big one. The small one is close, and the big one is far away. So their fields can be equal.', draw: 'zero', w: 'k [Q | (d + r)^2] = k [q | r^2]', c: 'b' },
            { say: 'The k cancels. Then I bring the charges to one side, and the distances to the other. The big charge is ' + n + ' times as big.', w: '([d + r | r])^2 = [Q | q] = [' + f(q.Q, 1) + ' nC | ' + f(-q.q, 1) + ' nC] = ' + n },
            { ask: { q: 'How do I get rid of the square?', a: 0, options: [['Take the square root of both sides', 'Right. The square root of ' + n + ' is ' + w + '.'], ['Divide both sides by 2', 'A square is not a factor of 2. What undoes a square?'], ['Square both sides again', 'Then it would only get worse. What undoes a square?']] } },
            { say: 'So d plus r is ' + w + ' times r. Then d alone is ' + (w - 1 === 1 ? 'just as long as r.' : w - 1 + ' times r.'), w: 'd + r = ' + w + ' r "  so  " d = ' + (w - 1 === 1 ? 'r' : w - 1 + ' r') },
            { say: 'The spot with no field is ' + I.n(x) + ' centimeters beyond the small charge.', box: 'r = ' + (w - 1 === 1 ? 'd' : '[' + d + ' cm | ' + (w - 1) + ']') + ' = ' + s(x, 3) + ' cm', face: 'open' },
            { say: 'Check it. The big charge is ' + w + ' times as far away as the small one. That makes its field ' + n + ' times weaker. But the charge is ' + n + ' times as big. So both fields are equally strong.', note: '[' + n + ' | ' + w + '^2] = 1 {g:#v}' }
          ] };
      } },

    { id: 'tinsel', stop: 'coulomb', level: 3, title: 'Make it float', v: { m: .1, r: 30 },
      own: r => ({ m: r.pick([.05, .08, .12, .15, .2]), r: r.pick([15, 20, 25, 40]) }),
      make: q => {
        const kg = q.m / 1000, w = kg * 9.8, m = q.r / 100, Q = m * Math.sqrt(w / K), nC = Q * 1e9, N = Q / E0, M = s(q.m, 3), R = f(q.r, 1);
        return { ask: 'A thin loop of tinsel has a mass of ' + M + ' g. It floats ' + R + ' cm above a rubbed plastic pipe. Both carry the same charge *q*. Treat them as two small charged balls. How big is *q*, in nC?', ans: nC, unit: 'nC', hint: 'It floats, so the electric force is as big as the weight: *kq*^{2}/*r*^{2} = *mg*. Solve for *q*.', traps: [[Q * Q * 1e9, 'That is *q*^{2}. Take the square root.'], [nC * Math.sqrt(1000), 'The mass has to be in kilograms.'], [nC * 100, 'The distance has to be in meters.'], [m * m * w / K * 1e18, 'You get *q*^{2} here. Take the square root at the end.']].filter(z => Math.abs(z[0] - nC) > .03 * nC),
          sketch: { w: 400, h: 220, still: .7, who: p => { p.ground(8, 392, 204).man(92, 203, 128, { arms: [20, 104] }).w(1.6).l(128, 132, 262, 150, 2.6).w(1).c('b'); [150, 176, 202, 228, 252].forEach((x, i) => p.l(x - 5, 120 + (x - 128) * .134, x + 5, 120 + (x - 128) * .134, 1.1)); p.c('k'); },
            loop: (p, t) => { const y = 52 + 5 * Math.sin(t * 2), k = Math.sin(t * 3.1) * 4; p.c('o').cv([[206, y], [186, y - 12 + k], [178, y + 6], [192, y + 22 - k], [214, y + 18], [234, y + 20 + k], [242, y + 2], [228, y - 14 - k], [206, y]]).cv([[196, y + 4], [208, y - 8 + k], [222, y + 4], [210, y + 13 - k], [196, y + 4]], false, .8).c('b').l(170, y - 8, 178, y - 8, 1.1).l(244, y - 8, 252, y - 8, 1.1).l(206, y + 32, 214, y + 32, 1.1).c('k'); },
            dist: p => { p.dim(286, 60, 286, 144, R + ' cm', { s: 18 }); }, forces: p => { p.c('r').a(210, 32, 210, 2, { w: 1.4 }).t('F', 228, 12, { a: 'center' }).c('g').a(210, 82, 210, 112, { w: 1.4 }).t('m g', 236, 102, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'Here is a trick that looks like magic. Rub a plastic pipe. Then drop a thin loop of tinsel on it. Tinsel is the shiny stuff on a Christmas tree. The loop takes some of the charge, jumps off, and floats in the air. How much charge does that take?', draw: ['who', 'loop', 'dist'] },
            { say: 'What acts on the loop? Its weight pulls it down. The charge on the pipe pushes it up, because both have the same sign.', draw: 'forces', given: ['m = ' + M + ' g = ' + I.e(kg, 3) + ' kg', 'r = ' + R + ' cm = ' + f(m, 3) + ' m'] },
            { ask: { q: 'The loop hangs still in the air. What does that tell you about the two forces?', a: 2, options: [['The electric force is bigger', 'Then the loop would shoot up, faster and faster. But it hangs still.'], ['The weight is bigger', 'Then the loop would fall. But it hangs still.'], ['They are equally big', 'Right. The velocity stays zero, so the net force is zero. That is Newton again.']] } },
            { say: 'So the electric force equals the weight. The two charges are the same, so I write q squared.', w: 'k [q^2 | r^2] = m g', c: 'b' },
            { say: 'The weight first. It is tiny, less than two thousandths of a newton.', w: 'm g = (' + I.e(kg, 3) + ' kg)(9.80 m/s^2) = ' + I.e(w, 3) + ' N' },
            { say: 'Now I solve for the charge. Multiply by r squared, divide by k, and take the square root of everything. Then r comes out in front of the square root.', w: 'q = r sqrt{[m g | k]}', c: 'b' },
            { say: 'That gives ' + I.n(nC) + ' billionths of a coulomb, or nanocoulombs.', box: 'q = (' + f(m, 3) + ' m) sqrt{[' + I.e(w, 3) + ' N | 8.99 * 10^9 N#.m^2/C^2]} = ' + s(nC, 3) + ' nC', face: 'open' },
            { say: 'How many extra electrons is that? About ' + I.n(N / 1e9, 2) + ' billion. It sounds like a lot. But the loop has billions of times as many electrons anyway.', note: '[' + s(nC, 3) + ' * 10^{-9} C | 1.60 * 10^{-19} C] ~= ' + I.e(N, 2) }
          ] };
      } }
  ];
})();
