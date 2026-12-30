/* Unit 9 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, R = Math.PI / 180, sin = a => Math.sin(a * R), asin = x => Math.asin(x) / R, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /* a flash of light that runs along a path */
  const pulse = (p, pts, u, c) => { const n = pts.map((q, i) => i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), all = n.reduce((a, b) => a + b, 0); let d = u * all, i = 1; while (i < pts.length - 1 && d > n[i]) d -= n[i++]; const k = lim(d / (n[i] || 1), 0, 1), x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k; p.c(c || 'o').dot(x, y, 5).c('k'); };

  L.boards['unit-9'] = [
    /* ---------- easy ---------- */
    { id: 'sunlight', stop: 'shadow', level: 1, title: 'Old light', v: { d: 1.5e11, n: 'the Earth' },
      own: r => { const [n, d] = r.pick([['Mercury', 5.79e10], ['Venus', 1.08e11], ['Mars', 2.28e11], ['Jupiter', 7.78e11], ['Saturn', 1.43e12]]); return { d, n }; },
      make: q => {
        const t = q.d / 3e8, m = t / 60, D = I.e(q.d, 3), p10 = q.d.toExponential(2).split('e')[1].replace('+', ''), D2 = q.d.toExponential(2).split('e')[0];
        return { ask: 'The distance from the Sun to ' + q.n + ' is ' + D2 + ' \u00d7 10^{' + p10 + '} m. How long does light take to travel this distance, in minutes? (*c* = 3.00 \u00d7 10^{8} m/s)', ans: m, unit: 'min', hint: 'Time is distance divided by speed. Then change the seconds to minutes.', traps: [[t, 'That is in seconds. Divide by 60 to get minutes.'], [t / 3600, 'You divided by 3,600. That gives hours.']],
          sketch: { w: 400, h: 170, still: 2.1, sky: p => { p.sun(46, 82, 25); if (q.n === 'the Earth') p.c('b').o(346, 82, 17).c('g').cv([[336, 76], [344, 70], [352, 76], [346, 86], [338, 84]]); else { p.c('o').o(346, 82, 17); if (q.n === 'Saturn') p.el(346, 82, 32, 7); else if (q.n === 'Jupiter') p.l(332, 75, 360, 75, .8).l(330, 83, 362, 83, .8).l(333, 90, 359, 90, .8).el(352, 87, 4, 2); else p.o(341, 77, 3, .8).o(351, 86, 4, .8).o(343, 90, 2, .8); } p.c('k'); [[110, 128], [180, 122], [262, 132], [300, 148], [388, 34], [150, 146]].forEach(([x, y]) => p.dot(x, y, 1.3)); p.t('"not to scale"', 200, 160, { a: 'center', s: 15 }); },
            light: (p, t) => { const u = loop(t, 5, .8); p.c('o'); [-9, 0, 9].forEach((d, i) => { const x = 82 + 240 * u; p.l(Math.max(80, x - 46 + Math.abs(d)), 82 + d, x, 82 + d, 1.2); }); p.c('k'); }, far: p => { p.dim(74, 44, 326, 44, '').t(D + ' m', 200, 28, { a: 'center' }); }, who: p => { p.c('k').man(346, 66, 34, { arms: [-24, 140] }); } },
          steps: [
            { say: (q.n === 'the Earth' ? 'The sunlight on your skin did not start just now. It has come a long way. How long did the trip take?' : 'Sunlight on its way to ' + q.n + '. That is a long trip, even for light. How long does it take?'), draw: ['sky', 'light', ...(q.n === 'the Earth' ? ['who'] : [])] },
            { say: 'We need the distance and the speed of light.', draw: 'far', given: ['d = ' + D + ' m', 'c = 3.00 * 10^8 m/s'] },
            { say: 'Light always moves at the same speed in empty space. So time is distance divided by speed.', w: 't = [d | c]', c: 'b' },
            { ask: { q: 'The powers of ten first. What is 10 to the ' + p10 + ', divided by 10 to the 8?', a: 0, options: [['10^{' + (p10 - 8) + '}', 'Right. When you divide, you subtract the exponents.'], ['10^{' + (+p10 + 8) + '}', 'That is for multiplying. When you divide, subtract the exponents.'], ['10^{' + (p10 / 8).toFixed(1) + '}', 'You divided the exponents. You have to subtract them.']] } },
            { say: I.n(+D2) + ' divided by 3 is ' + I.n(D2 / 3) + '. And ' + I.n(D2 / 3) + ' times ' + f(Math.pow(10, p10 - 8)) + ' is ' + I.n(t) + ' seconds.', w: 't = [' + D + ' m | 3.00 * 10^8 m/s] = ' + s(t, 3) + ' s' },
            { say: 'And with 60 seconds in a minute, that is ' + I.n(m) + ' minutes.', box: 't = [' + s(t, 3) + ' s | 60 s/min] = ' + s(m, 3) + ' min', face: 'open' },
            { say: q.n === 'the Earth' ? 'So if the Sun went out right now, we would still have sunshine for more than 8 minutes. You never see the Sun as it is. You see it as it was.' : 'So if the Sun went out right now, ' + q.n + ' would still be in sunlight for ' + Math.round(m) + ' more minutes. You never see the Sun as it is. You see it as it was.' }
          ] };
      } },

    { id: 'twin', stop: 'mirror', level: 1, title: 'A photo in the mirror', v: { a: 1.5, b: 1 },
      own: r => { let q; do q = { a: r.pick([.8, 1, 1.2, 1.8, 2]), b: r.pick([.5, .8, 1.2, 1.5, 2]) }; while (q.a === q.b); return q; },
      make: q => {
        const c = q.a + q.b, x = q.a + c, A = f(q.a, 1), B = f(q.b, 1), C = f(c, 1), M = 206, k = Math.min(48, 158 / c), X = d => M - d * k, Y = d => M + d * k;
        return { ask: 'You stand ' + A + ' m in front of a mirror, and a friend stands ' + B + ' m behind you. You take a photo of your friend in the mirror. At what distance must the camera focus?', ans: x, unit: 'm', hint: 'How far behind the mirror is the image of your friend? Add your own distance from the mirror.', traps: [[q.a, 'That is the distance to the mirror. But the image is behind the mirror.'], [c, 'That is how far behind the mirror the image of your friend is. You are in front of the mirror, so add your distance.'], [2 * q.a, 'That is the distance to your own image. Your friend stands farther back.'], [q.b, 'That is the distance to your friend, not to the image in the mirror.']].filter((z, i, l) => Math.abs(z[0] - x) > .03 * x && l.every((y, j) => j >= i || Math.abs(y[0] - z[0]) > .01)),
          sketch: { w: 412, h: 205, still: 1.8, room: p => { p.l(8, 168, 404, 168).w(2).l(M, 34, M, 168).w(1).c('s'); for (let y = 44; y < 168; y += 14) p.l(M + 2, y, M + 9, y - 7, .7); p.c('k').t('"mirror"', M, 20, { a: 'center', s: 17 }); },
            people: p => { p.man(X(q.a), 167, 84, { arms: [20, 84] }).r4(X(q.a) + 22, 101, 9, 14).c('g').man(X(c), 167, 84, { arms: [-24, 150] }).c('k'); }, images: p => { p.c('s').man(Y(q.a), 167, 84, { face: -1, arms: [20, 84] }).man(Y(c), 167, 84, { face: -1, arms: [-24, 150] }).c('k'); },
            dist: p => { p.dim(X(q.a), 184, M, 184, '').t(A + ' m', (X(q.a) + M) / 2, 199, { a: 'center', s: 17 }).dim(X(c), 184, X(q.a), 184, '').t(B + ' m', (X(c) + X(q.a)) / 2, 199, { a: 'center', s: 17 }); }, far: p => { p.c('r').dim(M, 184, Y(c), 184, '').t(C + ' m', (M + Y(c)) / 2, 199, { a: 'center', s: 17 }).c('k'); },
            ray: (p, t) => { const y0 = 92, y1 = 106, yh = y0 + (y1 - y0) * c / (c + q.a), A0 = [X(c) + 6, y0], H = [M, yh], E = [X(q.a) + 26, y1]; p.c('o').l(...A0, ...H, .9).l(...H, ...E, .9).c('s').dash(...H, Y(c), y0, 9); pulse(p, [A0, H, E], loop(t, 2.6, .5), 'o'); } },
          steps: [
            { say: 'You take a photo of your friend in a mirror. You stand ' + s(q.a, q.a % 1 ? 2 : 1) + ' meters in front of it, and your friend stands ' + s(q.b, q.b % 1 ? 2 : 1) + (q.b === 1 ? ' meter' : ' meters') + ' behind you. At what distance does the camera have to focus?', draw: ['room', 'people', 'dist'] },
            { ask: { q: 'The mirror is ' + s(q.a, q.a % 1 ? 2 : 1) + ' meters away. So do I focus at ' + s(q.a, q.a % 1 ? 2 : 1) + ' meters?', a: 1, options: [['Yes, the picture is on the mirror', 'Then dust on the glass would be sharp, and your friend a blur. The image is not on the glass.'], ['No, the image is behind the mirror', 'Right. For the camera, the light seems to come from a place behind the mirror.']] } },
            { say: 'A flat mirror makes an image just as far behind it as the thing is in front of it.', draw: 'images', w: '"distance behind" = "distance in front"', c: 'b' },
            { say: 'How far is your friend from the mirror? ' + I.n(q.a) + ' plus ' + I.n(q.b) + ', that is ' + I.n(c) + ' meters. So the image is ' + I.n(c) + ' meters behind the mirror.', draw: 'far', w: '"behind:  "' + A + ' m + ' + B + ' m = ' + C + ' m' },
            { say: 'Follow the light. It goes from your friend to the mirror, and back to the camera. For the camera, it seems to come straight from the image.', draw: 'ray' },
            { say: 'So the camera has to look across your ' + I.n(q.a) + ' meters, and then ' + I.n(c) + ' meters more. ' + I.n(x) + ' meters in all.', box: 'd = ' + A + ' m + ' + C + ' m = ' + f(x, 1) + ' m', face: 'open' },
            { say: 'Try it with your phone tonight. Tap on the frame of the mirror, and then on the face in the mirror. You can see how the focus jumps.' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'heron', stop: 'bend', level: 2, title: 'The heron and the fish', v: { a: 35 },
      own: r => ({ a: r.pick([20, 22, 25, 28, 30, 32, 38, 40, 42]) }),
      make: q => {
        const x = 1.33 * sin(q.a), b = asin(x), a = f(q.a, 1), S = [206, 112], FY = 186, fx = S[0] + (FY - S[1]) * Math.tan(q.a * R), ex = S[0] - 92 * Math.min(1.35, Math.tan(b * R)), ey = S[1] - (S[0] - ex) / Math.tan(b * R), im = [fx, S[1] + (fx - S[0]) / Math.tan(b * R)];
        return { ask: 'Light from a fish reaches the surface of a lake at ' + a + '\u00b0 from the normal. At what angle from the normal does it go on in the air? (Water: *n* = 1.33)', ans: b, unit: '\u00b0', hint: 'Snell\u2019s law: *n*_{1} sin *\u03b8*_{1} = *n*_{2} sin *\u03b8*_{2}. The light begins in the water, so the water is side 1.', traps: [[asin(sin(q.a) / 1.33), 'You divided by 1.33. The light comes out of the water, so it turns away from the normal, and the angle gets bigger.'], [q.a * 1.33, 'You multiplied the angle. Multiply the sine of the angle.'], [x, 'That is the sine of the angle. Use the key sin^{\u22121}.']].filter(z => Math.abs(z[0] - b) > .03 * b),
          sketch: { w: 400, h: 215, still: 1.2, lake: p => { p.c('b').wave(8, 392, 112, 2.2, 36).c('k').cv([[8, 206], [110, 200], [250, 208], [392, 202]]); }, normal: p => { p.c('s').dash(S[0], 36, S[0], 190, 12).t('"normal"', S[0], 24, { a: 'center', s: 16 }).c('k'); },
            bird: p => { const hx = ex - 6, hy = ey - 2, d = Math.atan2(S[1] - hy, S[0] - hx); p.o(hx, hy, 8).dot(hx + 2.5, hy - 1.5, 1.6).pl([[hx + 7, hy - 3], [hx + 8 + 30 * Math.cos(d), hy + 30 * Math.sin(d)], [hx + 4, hy + 6]]).cv([[hx - 6, hy + 5], [hx - 16, hy + 20], [hx - 6, hy + 34], [hx - 20, hy + 48]]).cv([[hx - 20, hy + 48], [hx - 44, hy + 40], [hx - 66, hy + 60], [hx - 40, hy + 72], [hx - 16, hy + 62], [hx - 20, hy + 48]]).l(hx - 38, hy + 72, hx - 36, 186, .9).l(hx - 28, hy + 70, hx - 26, 190, .9).cv([[hx - 8, hy - 5], [hx - 20, hy - 9], [hx - 27, hy - 4]]); },
            fish: (p, t) => { const w = Math.sin(t * 5) * 3; p.c('o').at(fx, FY, z => z.cv([[-17, 0], [-7, -8], [7, -7], [15, 0], [7, 7], [-7, 8], [-17, 0]]).pl([[15, 0], [25, -7 + w], [24, 8 + w], [15, 0]]).dot(-9, -2, 1.5)).c('k'); },
            ray: (p, t) => { p.c('r').l(fx - 9, FY - 6, ...S).l(...S, ex, ey).c('k'); pulse(p, [[fx - 9, FY - 6], S, [ex, ey]], loop(t, 2.4, .4), 'r'); }, angles: p => { p.c('r').arc(S[0], S[1], 40, Math.PI / 2, Math.PI / 2 - q.a * R, .9).t(a.replace('.0', '') + '#o', S[0] + 24, S[1] + 56, { a: 'center', s: 17 }).arc(S[0], S[1], 40, -Math.PI / 2, -Math.PI / 2 - b * R, .9).t('?', S[0] - 20, S[1] - 52, { a: 'center', s: 19 }).c('k'); },
            ghost: p => { p.c('s').dash(...S, ...im, 9).at(im[0], im[1], z => z.cv([[-17, 0], [-7, -8], [7, -7], [15, 0], [7, 7], [-7, 8], [-17, 0]]).pl([[15, 0], [25, -7], [24, 8], [15, 0]])).c('k'); } },
          steps: [
            { say: 'A heron stands in a lake and sees a fish. It wants to catch it with one quick strike. But the fish is not where the heron sees it. Why?', draw: ['lake', 'bird', 'fish'] },
            { say: 'The light from the fish comes up to the surface, at ' + s(q.a, 2) + ' degrees from the normal. There it bends, and then it goes to the eye.', draw: ['normal', 'ray', 'angles'] },
            { ask: { q: 'It goes from water into air. Which way does it bend?', a: 0, options: [['Away from the normal', 'Right. In air the light is faster, so it turns away from the normal. The angle gets bigger.'], ['Toward the normal', 'That happens when it gets slower, from air into water. Here it comes out of the water.'], ['It goes straight on', 'Only if it hits the surface straight from below.']] } },
            { say: 'How much? For that we have Snell\u2019s law. n is the index of refraction. Side 1 is the water, because the light comes from there.', w: 'n_1 "sin" #t_1 = n_2 "sin" #t_2', c: 'b', given: ['n_1 = 1.33', 'n_2 = 1.00', '#t_1 = ' + a + '#o'] },
            { say: 'For air, n is just one. So the sine of the new angle is 1.33 times the sine of ' + s(q.a, 2) + ' degrees. That is ' + s(x, 3) + '.', w: '"sin" #t_2 = [1.33 sin ' + a + '#o | 1.00] = ' + f(x, 4) },
            { say: 'Then the key for the inverse sine gives me the angle: ' + s(b, 3) + ' degrees.', box: '#t_2 = sin^{-1} (' + f(x, 4) + ') = ' + f(b, 1) + '#o', face: 'open' },
            { say: 'A young heron does not know that. It sees the fish straight along this line, higher up than it really is. An old heron has learned to strike below the place where it sees the fish.', draw: 'ghost', note: '"the fish is deeper than it looks"' }
          ] };
      } },

    { id: 'diamond', stop: 'trap', level: 2, title: 'Why a diamond sparkles', v: { k: 'diamond', n: 2.42 },
      own: r => { const [k, n] = r.pick([['sapphire', 1.77], ['zirconia', 2.16], ['ruby', 1.76], ['topaz', 1.62], ['quartz', 1.54], ['moissanite', 2.65]]); return { k, n }; },
      make: q => {
        const x = 1 / q.n, c = asin(x), g = asin(1 / 1.52), n = f(q.n, 2), dia = q.k === 'diamond', in35 = c < 35, N = q.k[0].toUpperCase() + q.k.slice(1);
        return { ask: 'A gem is made of ' + q.k + ', with *n* = ' + n + '. What is the critical angle for light that wants to get out into the air?', ans: c, unit: '\u00b0', hint: 'sin *\u03b8*_{c} = *n*_{2}/*n*_{1}. The light is inside the gem, so the gem is side 1.', traps: [[x, 'That is the sine of the angle. Use the key sin^{\u22121}.'], [90 - c, 'Did you use the cosine key? Angles are measured from the normal, so you need the sine.'], [90 / q.n, 'Don\u2019t divide the angle. The sine of the angle is 1.00 divided by *n*.']],
          sketch: { w: 400, h: 205, still: 1.1, gems: p => { const gem = (x, c, name) => { p.c(c).pl([[x - 74, 74], [x - 46, 38], [x + 46, 38], [x + 74, 74], [x, 164]], true, 1.2).l(x - 74, 74, x + 74, 74, .7).pl([[x - 46, 38], [x - 24, 74], [x, 38], [x + 24, 74], [x + 46, 38]], false, .6).c('k').t(name, x, 187, { a: 'center' }); }; gem(104, 'b', '"glass"'); gem(296, 'k', '"' + q.k + '"'); },
            rays: (p, t) => { const u = loop(t, 3.4, .5), G = [[112, 6], [97, 38], [72, 124], [78, 164]], D = in35 ? [[316, 6], [287, 38], [262, 122], [336, 115], [328, 38], [320, 8]] : [[302, 6], [287, 38], [262, 122], [270, 161]]; p.c('o'); [G, D].forEach(l => p.pl(l, false, .9)); pulse(p, G, u, 'o'); pulse(p, D, u, 'o'); },
            spark: (p, t) => { if (!in35) return; const k = .6 + .4 * Math.sin(t * 6); p.c('o'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.l(320 + Math.cos(a) * 6, 8 + Math.sin(a) * 6, 320 + Math.cos(a) * (9 + 7 * k), 8 + Math.sin(a) * (9 + 7 * k), .8); } p.c('k'); } },
          steps: [
            { say: 'Two stones with exactly the same shape. One is glass, the other is ' + q.k + '. ' + (dia ? 'The diamond sparkles, and the glass looks dull. Why?' : 'Which one sends back more light?'), draw: ['gems', 'rays'] },
            { say: 'The light goes in at the top. What counts is what happens at the back. Does it get out there, or is it trapped?' },
            { say: 'It is trapped when it hits the surface at more than the critical angle.', w: '"sin" #t_c = [n_2 | n_1]', c: 'b' },
            { ask: { q: 'The light is inside the stone and wants to get out. What is n 1?', a: 1, options: [['The n of the air, 1.00', 'Side 1 is where the light comes from.'], ['The n of the stone', 'Right. Side 1 is where the light is. Side 2 is the air outside.']] } },
            { say: 'First the glass. 1 divided by 1.52, and then the inverse sine. ' + f(g, 1) + ' degrees.', w: '"glass:" #t_c = sin^{-1} ([1.00 | 1.52]) = ' + f(g, 1) + '#o' },
            { say: 'And now ' + (dia ? 'the diamond' : q.k) + ', with ' + n + '. Only ' + f(c, 1) + ' degrees.', box: '#t_c = sin^{-1} ([1.00 | ' + n + ']) = ' + f(c, 1) + '#o', face: 'open' },
            { ask: { q: 'A ray hits the back of both stones at 35 degrees from the normal. What happens?', a: in35 ? 0 : 1, options: [['It leaves the glass, but it stays in the ' + q.k, in35 ? 'Right. 35 is less than the critical angle of glass, but more than that of ' + q.k + '.' : 'Compare 35 with both critical angles. A ray is trapped only when its angle is bigger.'], ['It leaves both stones', in35 ? 'Compare 35 with the ' + f(c, 1) + ' degrees of ' + q.k + '. Light beyond the critical angle can\u2019t get out.' : 'Right. 35 is less than both critical angles. So ' + q.k + ' of this shape does not sparkle much more than glass.'], ['It is trapped in both stones', 'Compare 35 with the ' + f(g, 1) + ' degrees of glass.']] } },
            { say: in35 ? 'In the glass, the light gets out at the back and is lost. In the ' + q.k + ' it bounces around until it comes out at the top again, right into your eye. That is the sparkle.' : 'People like such a stone for its color, and because it is harder than glass. For real sparkle, a stone needs a much bigger n.', draw: 'spark', note: in35 ? '"35"#o > ' + f(c, 1) + '#o "  trapped"' : '"35"#o < ' + f(c, 1) + '#o "  gets out"' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'magnifier', stop: 'lens', level: 3, title: 'The tiny print', v: { f: 10, o: 6 },
      own: r => { const [a, o] = r.pick([[10, 5], [10, 7.5], [10, 8], [12, 8], [12, 9], [15, 10], [15, 9], [8, 6], [8, 5]]); return { f: a, o }; },
      make: q => {
        const v = 1 / q.f - 1 / q.o, i = 1 / v, m = -i / q.o, F = f(q.f, q.f < 10 ? 2 : 1), O = f(q.o, q.o < 10 ? 2 : 1), LX = 250, k = Math.min(15, 205 / -i), ox = LX - q.o * k, ix = LX + i * k, h = Math.min(26, 74 / m);
        return { ask: 'A magnifying glass has a focal length of ' + F + ' cm. You hold it ' + O + ' cm above the tiny print on a medicine bottle. How many times as big does the print look?', ans: m, unit: 'times', hint: 'Find the image distance first: 1/*d*_{i} = 1/*f* \u2212 1/*d*_{o}. It comes out negative here. Then *m* = \u2212*d*_{i}/*d*_{o}.', traps: [[-i, 'That is how far away the image is, in cm. Divide it by the distance of the print.'], [q.f / q.o, 'You divided the focal length by the distance of the print. You need the image distance on top. Find it with the lens equation.'], [1 / (1 / q.f + 1 / q.o) / q.o, 'You added 1/*d*_{o}. Solve the lens equation for 1/*d*_{i}: subtract it.']].filter(z => Math.abs(z[0] - m) > .03 * m),
          sketch: { w: 400, h: 210, still: .5, axis: p => { p.c('s').l(8, 150, 392, 150, .8).c('k').lens(LX, 150, 96, 12).l(LX, 199, LX, 212, 3); },
            thing: p => { p.w(1.3).l(ox, 150, ox, 150 - h).l(ox - 5, 150 - h + 8, ox, 150 - h).l(ox + 5, 150 - h + 8, ox, 150 - h).w(1).t('"print"', ox + 2, 168, { a: 'center', s: 16 }).dot(LX - q.f * k, 150, 2.4).t('F', LX - q.f * k, 166, { a: 'center', s: 15 }); }, eye: (p, t) => { const b = t % 3.4 < .13 ? .15 : 1; p.at(364, 142, z => z.eye(0, 0, -20), 0, 1, b); },
            rays: p => { const y = 150 - h, H = h * m, Y = 150 - H; p.c('r').l(ox, y, LX, y, .9).l(LX, y, 344, y + (344 - LX) * (150 - y) / (q.f * k), .9).c('b').l(ox, y, 344, y + (344 - ox) * (150 - y) / (LX - ox), .9).c('k'); },
            image: p => { const y = 150 - h, Y = 150 - h * m; p.c('s').dash(LX, y, ix, Y, 9).dash(ox, y, ix, Y, 9).c('g').w(1.4).l(ix, 150, ix, Y).l(ix - 7, Y + 10, ix, Y).l(ix + 7, Y + 10, ix, Y).w(1).t('"image"', ix, 168, { a: 'center', s: 16 }).c('k'); } },
          steps: [
            { say: 'You can\u2019t read the tiny print on a medicine bottle. So you take a magnifying glass and hold it close, ' + s(q.o, q.o % 1 ? 2 : 1) + ' centimeters above the print. How much bigger does it look?', draw: ['axis', 'thing', 'eye'], given: ['f = ' + F + ' cm', 'd_o = ' + O + ' cm'] },
            { say: 'First we need the place of the image. For that I take the lens equation, solved for the image distance. d o is the distance from the lens to the print, and d i is the distance from the lens to the image.', w: '[1 | d_i] = [1 | f] - [1 | d_o]', c: 'b' },
            { say: 'One over ' + s(q.f, q.f > 9 ? 2 : 1) + ', minus one over ' + s(q.o, q.o % 1 ? 2 : q.o > 9 ? 2 : 1) + '. Look, that is negative.', w: '[1 | d_i] = [1 | ' + F + ' cm] - [1 | ' + O + ' cm] = -' + f(-v, 5) + ' /cm' },
            { ask: { q: 'A negative result. Did I make a mistake?', a: 2, options: [['Yes, a distance can\u2019t be negative', 'In this formula it can. The sign tells you on which side the image is.'], ['Yes, I mixed up the two fractions', 'They are in the right order. The sign tells you on which side the image is.'], ['No, the sign means something', 'Right. The print is closer than the focus, so the light only seems to come from an image. It is a virtual image, on the same side as the print.']] } },
            { say: 'Now I flip the fraction. The image is ' + I.n(-i) + ' centimeters from the lens, on the side of the print. That is where your eye sees it.', draw: ['rays', 'image'], w: 'd_i = [1 | -' + f(-v, 5) + ' /cm] = -' + f(-i, 1) + ' cm' },
            { say: 'Now the magnification: minus the image distance, over the distance of the print.', w: 'm = -[d_i | d_o]', c: 'b' },
            { say: 'Minus and minus makes plus. The print looks ' + I.n(m) + ' times as big.', box: 'm = -[-' + f(-i, 1) + ' cm | ' + O + ' cm] = +' + f(m, 2), face: 'open' },
            { say: 'And the plus sign is good news: the image is upright, so you can read it. A camera makes its image upside down. There, the thing is farther away from the lens than the focus.', note: '"plus: upright, minus: upside down"' }
          ] };
      } },

    { id: 'ping', stop: 'bend', level: 3, title: 'Why your game lags', v: { d: 11000 },
      own: r => ({ d: r.pick([1200, 2500, 4000, 6000, 7500, 9000, 14000, 16000]) }),
      make: q => {
        const v = 3e8 / 1.47, t = 2 * q.d * 1e3 / v, ms = t * 1000, d = f(q.d), D = I.e(2 * q.d * 1e3, 3), T = s(ms, 3);
        return { ask: 'You play online against somebody ' + d + ' km away. The signal is light in a glass fiber with *n* = 1.47. How long does it take there and back, in milliseconds?', ans: ms, unit: 'ms', hint: 'How fast is light in the glass? Then think of the whole distance: there and back.', traps: [[ms / 2, 'That is only one way. The signal has to come back, too.'], [2 * q.d * 1e3 / 3e8 * 1e3, 'That would be right in empty space. In glass, light is slower.'], [ms / 1.47 / 1.47, 'In glass, light is slower: divide *c* by *n*.'], [ms / 1000, 'That is in seconds. The question asks for milliseconds.']],
          sketch: { w: 400, h: 205, still: 1.3, globe: p => { p.c('b').arc(200, 330, 250, -2.38, -.76, 1).c('g').cv([[70, 122], [104, 100], [132, 96], [140, 108], [116, 118], [84, 138]]).cv([[262, 100], [290, 100], [322, 122], [316, 138], [286, 122], [262, 110]]).c('k'); },
            players: p => { p.man(56, 118, 66, { sit: 1, arms: [50, 76] }).r4(84, 68, 30, 22).l(99, 90, 99, 108, .9).l(82, 108, 118, 108, .9).man(344, 118, 66, { face: -1, sit: 1, arms: [50, 76] }).r4(286, 68, 30, 22).l(301, 90, 301, 108, .9).l(282, 108, 318, 108, .9); },
            fiber: (p, t) => { const c = I.smooth([[102, 112], [140, 88], [200, 78], [260, 88], [298, 112]]).map(z => [z[0], z[1] + 12]); p.c('o').add(c, 1.2); const u = (t % 3) / 2.6, k = u > 1 ? 0 : u < .5 ? u * 2 : 2 - 2 * u, i = Math.round(k * (c.length - 1)); if (u <= 1) p.c('r').dot(c[i][0], c[i][1], 5.4); p.c('k').t(d + ' km', 200, 58, { a: 'center' }); },
            zoom: p => { p.cv([[104, 160], [160, 152], [240, 152], [298, 160]]).cv([[104, 186], [160, 178], [240, 178], [298, 186]]).c('r').pl([[112, 172], [142, 157], [178, 178], [214, 153], [250, 178], [288, 164]], false, .9).c('k').t('"glass, " n = 1.47', 200, 197, { a: 'center', s: 17 }); } },
          steps: [
            { say: 'You play an online game. You press the button, but your shot comes too late. Your opponent is ' + d + ' kilometers away. Is it the router? Or is it physics?', draw: ['globe', 'players', 'fiber'] },
            { say: 'The signal is a flash of light in a glass fiber. And in glass, light is slower than in empty space. The number n tells you how many times slower.', draw: 'zoom', w: 'n = [c | v] "  so  " v = [c | n]', c: 'b' },
            { say: 'Glass fiber has an n of 1.47. So the light travels about 204,000 kilometers every second.', w: 'v = [3.00 * 10^8 m/s | 1.47] = 2.041 * 10^8 m/s' },
            { ask: { q: 'You press the button, and you want to see on your screen that you hit. How far does the signal have to go?', a: 1, options: [[d + ' km', 'That is how it gets there. But you want to see the result on your own screen.'], [f(2 * q.d) + ' km', 'Right. There and back.'], ['No distance, it is there at once', 'Light is fast, but not that fast.']] } },
            { say: d + ' kilometers is ' + I.nE(q.d * 1e3) + ' meters. There and back, that is twice as much.', w: '2 d = 2 (' + I.e(q.d * 1e3, 3) + ' m) = ' + D + ' m' },
            { say: 'Time is distance divided by speed. That makes ' + I.n(t) + ' seconds.', w: 't = [' + D + ' m | 2.041 * 10^8 m/s] = ' + s(t, 3) + ' s' },
            { say: 'Or ' + T + ' milliseconds.', box: 't = ' + T + ' ms', face: 'open' },
            { say: ms > 45 ? (ms > 90 ? 'You notice that.' : 'Good players notice that.') + ' And a better router does not help much. Even in empty space, light needs ' + Math.round(2 * q.d / 300) + ' milliseconds, and nothing is faster than that. In a real network, it takes even longer. So play against people who live nearby.' : 'That is so short that hardly anybody notices it. So here, physics is not the problem. Look at your router.', note: ms > 45 ? '"in empty space: "' + Math.round(2 * q.d / 300) + ' ms' : '"physics is not the problem"' }
          ] };
      } }
  ];
})();
