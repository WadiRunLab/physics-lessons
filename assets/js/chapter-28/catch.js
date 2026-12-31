/* Chapter 28, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, PI = Math.PI, TAU = 2 * PI, blink = (t, a, b) => t % a > b && t % a < b + .16;

  /* draws f, but only the parts for which keep(x, y) is true */
  const only = (p, keep, f) => { const q = new I.Pen('only'), c = p.k, w = p.th; f(q); q.out.forEach(a => { let s = []; const end = () => { if (s.length > 1) p.c(a.c).w(a.w).add(s); s = []; }; a.p.forEach((b, i) => { const d = i ? a.p[i - 1] : b, n = Math.max(1, Math.ceil(Math.hypot(b[0] - d[0], b[1] - d[1]) / 2)); for (let k = i ? 1 : n; k <= n; k++) { const x = d[0] + (b[0] - d[0]) * k / n, y = d[1] + (b[1] - d[1]) * k / n; if (keep(x, y)) s.push([x, y]); else end(); } }); end(); }); return p.c(c).w(w); };
  const stars = (p, t, list) => { p.c('s'); list.forEach(([x, y], i) => { const r = 3.1 + 1.4 * Math.sin(t * 1.7 + i * 2.1); p.l(x - r, y, x + r, y, .8).l(x, y - r, x, y + r, .8); }); p.c('k'); };
  /* a spaceship, the nose to the right, its middle at 0,0. who draws the one under the glass dome */
  const ship = (p, who) => { p.c('k').cv([[-52, -15], [-20, -21], [18, -19], [44, -9], [58, 0], [44, 9], [18, 19], [-20, 21], [-52, 15]], false, 1.4).l(-52, -15, -52, 15, 1.4).pl([[-52, -9], [-61, -12], [-61, 12], [-52, 9]], false, 1.2).c('r').pl([[-28, -20], [-52, -38], [-54, -15]], false, 1.3).pl([[-28, 20], [-52, 38], [-54, 15]], false, 1.3).cv([[36, -13], [41, 0], [36, 13]], false, 1).c('b').arc(4, -19, 28, PI * 1.02, PI * 1.98, 1.2).c('k'); who(p); p.c('k'); };
  const cookie = (p, x, y, r) => { p.c('o').o(x, y, r, 1.3).c('k'); [[-.4, -.3], [.35, -.42], [.05, .1], [-.38, .42], [.46, .32]].forEach(([a, b]) => p.dot(x + a * r, y + b * r, 1.5)); };
  /* the face of a cat, r: half its width */
  const catFace = (p, x, y, r, c, shut) => p.at(x, y, z => { z.c(c).cv([[-1, .1], [-.9, -.5], [-.35, -.78], [.35, -.78], [.9, -.5], [1, .1], [.7, .72], [0, .95], [-.7, .72], [-1, .1]].map(q => [q[0] * r, q[1] * r]), false, 1.2).pl([[-.92 * r, -.45 * r], [-.88 * r, -1.35 * r], [-.3 * r, -.8 * r]], false, 1.2).pl([[.92 * r, -.45 * r], [.88 * r, -1.35 * r], [.3 * r, -.8 * r]], false, 1.2).c('k'); if (shut) z.arc(-.4 * r, -.12 * r, .18 * r, .2, PI - .2, .9).arc(.4 * r, -.12 * r, .18 * r, .2, PI - .2, .9); else z.dot(-.4 * r, -.08 * r, 1.7).dot(.4 * r, -.08 * r, 1.7); z.cv([[-.26 * r, .36 * r], [-.12 * r, .48 * r], [0, .32 * r], [.12 * r, .48 * r], [.26 * r, .36 * r]], false, .8); [-1, 1].forEach(s => z.l(s * .55 * r, .22 * r, s * 1.35 * r, .1 * r, .5).l(s * .55 * r, .36 * r, s * 1.35 * r, .42 * r, .5)); });

  /* a clock with one hand, turned by the part k */
  const dial = (p, x, y, k, text) => { p.c('k').o(x, y, 25, 1.4); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; p.l(x + 21 * Math.sin(a), y - 21 * Math.cos(a), x + 24 * Math.sin(a), y - 24 * Math.cos(a), .8); } const e = k * TAU - .001; p.c('o').arc(x, y, 14, -PI / 2, -PI / 2 + e, 2).c('k').l(x, y, x + 18 * Math.sin(e), y - 18 * Math.cos(e), 1.5).dot(x, y, 2).t(text, x, y + 42, { s: 16, a: 'center' }); };
  /* a carpet from above, w long and h wide */
  const rug = (p, x, y, w, h) => { const k = w / 85; p.c('r').r4(x, y, w, h, 1.4).r4(x + 6 * k, y + 6, w - 12 * k, h - 12, .7).c('o'); [.25, .5, .75].forEach(q => p.pl([[x + w * q - 8 * k, y + h / 2], [x + w * q, y + h / 2 - 13], [x + w * q + 8 * k, y + h / 2], [x + w * q, y + h / 2 + 13]], true, 1)); p.c('r'); for (let i = 0; i < 5; i++) { const v = y + 4 + i * (h - 8) / 4; p.l(x - 1, v, x - 1 - 6 * k, v, .8).l(x + w + 1, v, x + w + 1 + 6 * k, v, .8); } p.c('k'); };

  L.catches['chapter-28'] = [
    { id: 'cookie', level: 1, title: 'A cookie from a spaceship',
      ask: 'A spaceship flies past a space station at 0.700\u00a0*c*. The pilot throws a cookie forward, at 0.500\u00a0*c* measured on board. How fast is the cookie, measured from the station?',
      sketch: { w: 400, h: 208, still: 2.6,
        station: (p, t) => {
          stars(p, t, [[24, 28], [92, 62], [150, 24], [206, 74], [30, 98], [384, 124], [338, 194], [232, 22]]);
          p.r4(252, 36, 84, 58, 1.5).l(336, 50, 350, 50, 1.2).l(336, 78, 350, 78, 1.2).r4(350, 14, 36, 98, 1.2).l(350, 38, 386, 38, .7).l(350, 63, 386, 63, .7).l(350, 88, 386, 88, .7).l(368, 14, 368, 112, .7).l(274, 36, 274, 24, 1).arc(274, 15, 9, .2, PI - .2, 1.2).c('b').r4(260, 44, 68, 38, 1.1).c('k');
          [[273, 66], [315, 67]].forEach(([x, y], i) => { p.o(x, y, 9, 1.1); if (blink(t, 4 + i, 2 + i)) p.l(x - 5, y - 1, x - 2, y - 1, .8).l(x + 2, y - 1, x + 5, y - 1, .8); else p.dot(x - 3.2, y - 1, 1.3).dot(x + 3, y - 1, 1.3); p.arc(x, y + 1.6, 4, .4, PI - .4, .7); }); p.c('r').l(252, 88, 336, 88, 1.4).c('k');
        },
        /* the ship and the cookie, as measured from the station */
        flight: (p, t) => { const u = loop(t, 5, 1.2), x = 74 + 116 * u; cookie(p, 74 + 68 + 116 * u * .889 / .7, 148, 9); p.at(x, 148, z => ship(z, q => { [-34, -16, 2, 20].forEach(x => q.c('o').o(x, 2, 5, 1).c('k').dot(x - 1.6, .8, 1).dot(x + 1.4, 3, 1)); q.o(4, -28, 8, 1.1).dot(1.2, -29, 1.2).dot(7, -29, 1.2).arc(4.2, -27, 3.6, .4, PI - .4, .7).cv([[-3, -35], [-6, -40], [0, -44], [4, -42], [9, -44], [14, -40], [11, -35], [-3, -35]], false, 1); })); },
        names: p => { p.c('b').a(20, 198, 90, 198, { w: 1.3, h: 9 }).t('v', 98, 198, { s: 19 }).c('o').a(128, 198, 178, 198, { w: 1.3, h: 9 }).t('u\u2019', 186, 198, { s: 19 }).c('k'); },
        milk: p => { p.c('k').pl([[288, 60], [290, 80], [299, 80], [301, 60]], false, 1.1).c('s'); for (let y = 66; y < 79; y += 3.2) p.l(289.5, y, 299.5, y, 1); p.c('k'); } },
      steps: [
        { say: 'The pilot of this ship has baked too many cookies. So one of them flies out, straight ahead. How fast is it, measured from the station?', draw: ['station', 'flight'] },
        { say: 'Measured from the station, the ship moves at 0.7 times the speed of light. Measured on board, the cookie flies off at 0.5 times the speed of light.', given: ['v = 0.700 c', 'u\u2019 = 0.500 c'], draw: 'names' },
        { say: 'The ship carries the cookie along. So I add the two speeds.', w: 'u = v + u\u2019', c: 'b' }
      ],
      after: [
        { say: 'In a train, that works. 30 meters per second plus 10 is 40.', w: '"in a train:" 30 m/s + 10 m/s = 40 m/s', fine: 'No, that line is right. For slow things, the difference is too small to measure.' },
        { say: '0.7 plus 0.5 is 1.2. So the cookie flies at 1.2 times the speed of light.', box: 'u = 0.700 c + 0.500 c = 1.20 c' },
        { say: 'It is the fastest cookie in the universe. It arrives before you can see it coming.', note: '"faster than its own light"' }
      ],
      hint: 'Is there a speed that nothing can overtake?',
      caught: 'All right, you win. This is the line.',
      fix: [
        ['u = [v + u\u2019 | 1 + v u\u2019 / c^2]', 'Right. Close to the speed of light, the sum is divided by this number. That keeps the result below c.'],
        ['u = v - u\u2019', 'That is the old rule for a cookie that is thrown backward.'],
        ['u = c', 'That is the speed of light itself. A cookie has a mass, so it always stays slower.']
      ],
      right: [
        { say: '0.7 times 0.5 is 0.35. Plus 1, that is 1.35.', w: '1 + (0.700)(0.500) = 1.35' },
        { say: '1.2 divided by 1.35 is 0.889. So the cookie flies at 0.889 times the speed of light.', box: 'u = [0.700 c + 0.500 c | 1.35] = 0.889 c', face: 'open' },
        { say: 'That is faster than the ship, and still slower than light. Now they see it coming, and there is time to get some milk.', draw: 'milk', note: '0.700 c < 0.889 c < 1.00 c' }
      ],
      check: ['Nothing overtakes light', 'When a speed comes out larger than c, something is wrong. Often it is a rule that is only good for slow things.'],
      tell: { model: 'Adding the speeds only works for slow things like trains. Close to the speed of light, the sum is too big, so here it has to be divided by 1.35. In my homework, I would ask whether my answer is faster than light.',
        keys: ['Adding speeds is only good for slow things, not close to the speed of light', 'A way to notice it, for example seeing that the cookie is faster than light'] } },

    { id: 'cat', level: 2, title: 'A cat goes to space',
      ask: 'A cat flies out into space and back again, always at 0.800\u00a0*c*. On the clocks of the Earth, the trip takes 10.0 years. How much older is the cat when it comes home? Leave out the time for turning around.',
      sketch: { w: 400, h: 208, still: 2.4,
        earth: (p, t) => {
          stars(p, t, [[24, 30], [84, 20], [150, 32], [214, 18], [286, 26], [382, 118], [20, 92], [236, 118]]);
          p.c('b').arc(66, 194, 62, PI * 1.06, PI * 1.94, 1.5).c('g').cv([[22, 178], [30, 164], [44, 160], [50, 168], [42, 178], [44, 188], [32, 190], [22, 178]]).cv([[84, 154], [98, 162], [106, 176], [98, 180], [90, 170], [80, 166], [84, 154]]);
          /* the little sister stays at home */
          const w = Math.sin(t * 2.2); p.c('o').cv([[58, 131], [70, 128], [78 + w, 118], [74 + 3 * w, 108]], false, 1.4).cv([[42, 106], [36, 118], [36, 130], [58, 131], [60, 120], [55, 106]], false, 1.3).cv([[42, 131], [42, 122], [46, 118]], false, .8).cv([[52, 131], [53, 122], [50, 118]], false, .8); catFace(p, 48, 96, 11.5, 'o', blink(t, 4, 2.6)); p.c('v'); p.o(359, 56, 13, 1.3).el(359, 56, 23, 5, 1).c('k');
        },
        trip: (p, t) => {
          const z = t % 9, A = [134, 96], B = [312, 62], u = z < 4 ? z / 4 : z < 8 ? 2 - z / 4 : 0, back = z >= 4 && z < 8, a = Math.atan2(B[1] - A[1], B[0] - A[0]);
          const X = A[0] + (B[0] - A[0]) * u, Y = A[1] + (B[1] - A[1]) * u; only(p, (x, y) => Math.hypot(x - X, y - Y) > 39, q => q.c('s').dash(...A, ...B, 11)); p.at(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, q => q.at(0, 0, z => ship(z, h => { [-32, -10, 12].forEach(x => h.o(x, 2, 4, .9)); catFace(h, 4, -29, 12.5, 'o', blink(t, 3.4, 1.6)); }), 0, back ? -.62 : .62, .62), a);
        },
        home: p => dial(p, 200, 152, 1, '"Earth:" 10.0 "years"'), away: p => dial(p, 332, 152, .6, '"cat:" 6.00 "years"') },
      steps: [
        { say: 'This cat flies out into space and back again, extremely fast. How much older is it when it comes home?', draw: ['earth', 'trip'] },
        { say: 'What do we know? The cat flies at 0.8 times the speed of light. And on the clocks of the Earth, the trip takes 10 years.', given: ['v = 0.800 c', '#Dt_{Earth} = 10.0 years'], draw: 'home' },
        { say: 'Gamma tells how many times as slowly a moving clock ticks. Here, it is 1.667.', w: '#g = [1 | sqrt{1 - (0.800)^2}] = 1.667', fine: 'No, that line is right. The root is 0.6, and 1 divided by 0.6 is 1.667.' },
        { say: 'For the cat, time is stretched. So I multiply the 10 years by gamma.', w: '#Dt_{cat} = #g #Dt_{Earth}', c: 'b' }
      ],
      after: [
        { say: 'That is 16.7 years. So the cat comes home 16.7 years older.', box: '#Dt_{cat} = 1.667 * 10.0 years = 16.7 years' },
        { say: '16 birthdays in only 10 years. This cat knows how to celebrate.', note: '"16 birthdays in 10 years"' }
      ],
      hint: 'Which clock is the moving one? And what do moving clocks do?',
      caught: 'Yes, right there. I could not hide it from you.',
      fix: [
        ['#Dt_{cat} = [#Dt_{Earth} | #g]', 'Right. The clock of the cat is the one that travels. It ticks slowly, so it shows less time.'],
        ['#Dt_{cat} = #Dt_{Earth}', 'For a cat in a train, nobody would notice the difference. But this one is much too fast for that.'],
        ['#Dt_{cat} = 0.800 #Dt_{Earth}', '0.8 is the speed. The clocks go with gamma.']
      ],
      right: [
        { say: '10 divided by 1.667 is 6. So the cat is only 6 years older.', box: '#Dt_{cat} = [10.0 years | 1.667] = 6.00 years', face: 'open' },
        { say: 'At home, 10 years have passed. Now its little sister is the older one.', draw: 'away' },
        { say: 'Stretched time means that a moving clock needs longer for every tick. So it counts fewer years.', note: '"slow clock, fewer years"' }
      ],
      check: ['Whose clock shows less?', 'The clock that travels and comes back shows less time. So write down whose time you know, and whose time you look for.'],
      tell: { model: 'The cat travels, so its clock ticks slowly and shows less time than the clocks on Earth. That is why the 10.0 years have to be divided by gamma, not multiplied. I would first write down whose clock travels, and expect fewer years on that clock.',
        keys: ['The traveling clock shows less time, so the 10.0 years are divided by gamma', 'A way to notice it, for example asking whose clock travels and shows less time'] } },

    { id: 'carpet', level: 2, title: 'A flying carpet',
      ask: 'At rest, a carpet is 2.50 m long and 1.60 m wide. It can fly. It races past you at 0.600\u00a0*c*, in the direction of its length. How large is its area, measured by you?',
      sketch: { w: 400, h: 212, still: .2,
        sky: (p, t) => { p.c('s'); [[78, 24, 54], [196, 18, 42], [322, 30, 58], [6, 22, 46]].forEach(([x, y, w]) => { const u = ((x - t * 38) % 470 + 470) % 470 - 36; only(p, a => a > 4 && a < 396, q => q.c('s').cloud(u, y + 6, w)); }); p.c('k').l(6, 204, 66, 204, 1.2).man(26, 204, 74, { arms: [-24, 128 + 8 * Math.sin(t * 5)] }).t('"you"', 43, 184, { s: 16 }); },
        carpet: (p, t) => {
          const f = x => 4.5 * Math.sin(x / 15 - t * 4), X = 218, Y = 86, top = [], low = []; for (let x = -66; x <= 66; x += 6) { top.push([X + x, Y + f(x)]); low.push([X + x, Y + 6 + f(x)]); }
          p.c('r').cv(top, false, 1.5).cv(low, false, 1.2).l(...top[0], ...low[0], 1.2).l(...top[22], ...low[22], 1.2); [0, 3, 6].forEach(d => p.l(X - 67, Y + d + f(-66), X - 77, Y + d + f(-76), .9).l(X + 67, Y + d + f(66), X + 76, Y + d + f(76), .9)); p.c('o'); for (let i = 1; i < 22; i += 3) p.dot(top[i][0], top[i][1] + 3, 1.5);
          /* a hedgehog with goggles, and its scarf in the wind */
          p.at(X, Y - 1 + (f(-12) + f(12)) / 2, z => { const q = []; for (let i = 0; i <= 22; i++) { const a = -PI * .3 - i * PI * .72 / 22, k = i % 2 ? 1.2 : 1; q.push([-5 + 25 * k * Math.cos(a), -3 + 27 * k * Math.sin(a)]); }
            z.c('k').cv(q, false, 1.2).cv([[10, -25], [19, -20], [30, -11], [28, -5], [19, -1], [-26, -1], [-30, -5]], false, 1.3).dot(30.5, -11.5, 2.6).cv([[27, -7], [22, -6], [19, -9]], false, .8); if (blink(t, 3.6, 2)) z.l(14, -14, 19, -14, 1); else z.dot(16.5, -14, 2.2); z.c('b').o(16.5, -14, 5.6, 1.3).l(11, -15, -4, -21, 1).c('k');
            const w = i => 2.4 * Math.sin(i / 9 - t * 7) * i / 16; z.c('g').cv([[9, -6], [2, -9], [-8, -10 + w(10)], [-20, -13 + w(22)], [-34, -14 + w(36)], [-46, -17 + w(48)]], false, 2).c('k'); });
          p.c('s'); [[-8, 104], [-20, 116], [-6, 128]].forEach(([d, n], i) => p.l(X - n + 4 * Math.sin(t * 6 + i), Y + d + 10, X - n + 22 + 4 * Math.sin(t * 6 + i), Y + d + 10, .8)); p.c('k');
        },
        rest: p => { rug(p, 84, 132, 85, 54.4); p.t('"at rest"', 126, 119, { s: 16, a: 'center' }).c('b').dim(84, 193, 169, 193).t('2.50 m', 126, 204, { s: 15, a: 'center' }).dim(183, 132, 183, 186, '1.60 m', { s: 15 }).c('k'); },
        past: p => { rug(p, 256, 132, 68, 54.4); p.t('"past you"', 290, 119, { s: 16, a: 'center' }).c('b').dim(256, 193, 324, 193).t('2.00 m', 290, 204, { s: 15, a: 'center' }).dim(337, 132, 337, 186, '1.60 m', { s: 15 }).c('k'); } },
      steps: [
        { say: 'Look, a flying carpet. It races past you at more than half the speed of light. How large is it, measured by you?', draw: ['sky', 'carpet'] },
        { say: 'At rest, it is 2.5 meters long and 1.6 meters wide. It flies in the direction of its length, at 0.6 times the speed of light.', given: ['L_0 = 2.50 m', 'W_0 = 1.60 m', 'v = 0.600 c'], draw: 'rest' },
        { say: 'First I need the factor 1 over gamma. For 0.6 times the speed of light, it is 0.8.', w: '[1 | #g] = sqrt{1 - (0.600)^2} = 0.800', fine: 'No, that line is right. 0.6 squared is 0.36. That leaves 0.64, and its root is 0.8.' },
        { say: 'The length shrinks by this factor. 2.5 times 0.8 is 2 meters.', w: 'L = 0.800 * 2.50 m = 2.00 m', fine: 'No, that line is right. For you, the length is shorter than at rest.' },
        { say: 'The whole carpet races past you. So its width shrinks, too. 1.6 times 0.8 is 1.28 meters.', w: 'W = 0.800 * 1.60 m = 1.28 m' }
      ],
      after: [
        { say: 'Length times width, that is 2.56 square meters.', box: '"area" = (2.00 m)(1.28 m) = 2.56 m^2' },
        { say: 'It has the same shape as before, only smaller. Like a carpet that was washed too hot.', note: '"washed too hot?"' }
      ],
      hint: 'Which way does the carpet fly? And which way does its width go?',
      caught: 'Right in the middle of my best line. You are right.',
      fix: [
        ['W = 1.60 m', 'Right. The width goes across the motion, and there nothing changes.'],
        ['W = [1.60 m | 0.800] = 2.00 m', 'Then the carpet would get wider. But motion never makes a length longer.'],
        ['W = 0 m', 'A carpet without any width is a thread.']
      ],
      right: [
        { say: 'So the width is still 1.6 meters. 2 times 1.6 is 3.2 square meters.', box: '"area" = (2.00 m)(1.60 m) = 3.20 m^2', face: 'open' },
        { say: 'Only the length along the motion shrinks. So a fast ball is flat like a pancake. It is not a small ball.', draw: 'past', note: '"only along the motion"' }
      ],
      check: ['In which direction does it move?', 'Only the length along the motion gets shorter. Everything across the motion stays as it is.'],
      tell: { model: 'The professor made the width shorter, too. But the width goes across the motion, so it stays 1.60 m, and only the length along the motion shrinks. I would draw an arrow for the motion and shorten only what points along it.',
        keys: ['The width goes across the motion, so it does not get shorter', 'A way to notice it, for example drawing an arrow for the motion first'] } },

    { id: 'rice', level: 3, title: 'The fastest grain of rice',
      ask: 'A grain of rice has a mass of 2.00\u00a0\u00d7\u00a010^{\u22125}\u00a0kg. Suppose that you could bring it to 0.950\u00a0*c*. How much kinetic energy would it have then? (*c* = 3.00\u00a0\u00d7\u00a010^{8}\u00a0m/s)',
      sketch: { w: 400, h: 208, still: 2.5,
        /* a race: when the light is at the end, the grain has made 0.95 of the way */
        race: (p, t) => {
          const u = loop(t, 4, 1.4), x = 54 + 312 * u, r = 54 + 312 * .95 * u; p.c('s').dash(54, 12, 54, 112, 9).dash(384, 12, 384, 112, 9).l(12, 114, 392, 114, .7);
          p.c('o'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 2; p.l(x + 4 * Math.cos(a), 38 + 4 * Math.sin(a), x + (i % 2 ? 9 : 13) * Math.cos(a), 38 + (i % 2 ? 9 : 13) * Math.sin(a), 1.2); } if (u > .02) p.l(x - 14 - 60 * Math.min(1, u * 5), 38, x - 14, 38, 1.1); p.t('c', x + 6, 16, { s: 18, a: 'center' }).c('k').t('0.950 c', r, 102, { s: 16, a: 'center' });
          p.at(r, 76 - 2.5 * Math.abs(Math.sin(t * 9)) * (u < 1 ? 1 : 0), z => { const w = i => 2.6 * Math.sin(i / 8 - t * 9) * i / 14 * (u > 0 && u < 1 ? 1 : .35); z.c('r').pl([[-6, -7], [-18, -10 + w(12)], [-34, -13 + w(28)], [-36, 3 + w(30)], [-20, 3 + w(14)], [-9, 2]], false, 1.2).c('k').cv([[17, 0], [12, -8], [0, -10], [-13, -7], [-18, 1], [-12, 8], [1, 10], [13, 7], [17, 0]], false, 1.3); if (blink(t, 3, 1.8)) z.l(1, -2, 5, -2, 1).l(8, -2, 12, -2, 1); else z.dot(3, -2, 1.8).dot(10, -2, 1.8); z.arc(6.5, 1, 4.6, .3, PI - .3, .9); }); p.c('k');
        },
        bowl: (p, t) => {
          p.l(8, 201, 392, 201, 1.2).c('b').cv([[96, 158], [102, 176], [118, 192], [140, 198], [172, 198], [194, 192], [210, 176], [216, 158]], false, 1.5).l(93, 158, 219, 158, 1.5).l(134, 199, 178, 199, 2).cv([[108, 170], [122, 176], [136, 170], [150, 176], [164, 170], [178, 176], [192, 170], [204, 174]], false, .8).c('o').l(190, 156, 250, 122, 1.6).l(200, 157, 258, 128, 1.6).c('k');
          [[116, 152, .3], [178, 151, -.3], [198, 153, .2], [104, 154, -.2]].forEach(([x, y, a]) => p.at(x, y, z => z.el(0, 0, 8.5, 4.4, .9), a));
          /* its friends in the bowl */
          [[130, 141, 0], [156, 135, 1.3], [178, 141, 2.4]].forEach(([x, y, k]) => { const h = 3.5 * Math.abs(Math.sin(t * 4 + k)); p.at(x, y - h, z => { z.el(0, 0, 6.6, 11, 1.2).dot(-2.2, -3, 1.2).dot(2.6, -3, 1.2).arc(.2, -.5, 2.8, .3, PI - .3, .7).l(-6, -3, -12, -11 - h * .6, .9).l(6, -3, 12, -11 - h * .6, .9); }); });
        },
        /* to scale: KE is 2.2 times the rest energy */
        bars: p => { p.c('g').r4(294, 199 - 34, 26, 34, 1.2); p.shade(294, 199 - 34, 26, 34, 7).c('r').r4(348, 199 - 74.8, 26, 74.8, 1.2); p.shade(348, 199 - 74.8, 26, 74.8, 7).c('g').t('m c^2', 289, 172, { s: 16, a: 'right' }).c('r').t('KE', 343, 132, { s: 16, a: 'right' }).c('k'); } },
      steps: [
        { say: 'This grain of rice has a big dream. It wants to be almost as fast as light. How much kinetic energy would it have then?', draw: ['race', 'bowl'] },
        { say: 'It has a mass of 2 times 10 to the minus 5 kilograms. And it dreams of 0.95 times the speed of light.', given: ['m = 2.00 * 10^{-5} kg', 'v = 0.950 c', 'c = 3.00 * 10^8 m/s'] },
        { say: 'First its rest energy, m c squared. That is 1.8 times 10 to the 12 joules.', w: 'm c^2 = (2.00 * 10^{-5} kg)(3.00 * 10^8 m/s)^2 = 1.80 * 10^{12} J', fine: 'No, that line is right. Everything that has a mass has this energy, even at rest.' },
        { say: 'Then gamma. For 0.95 times the speed of light, it is 3.2.', w: '#g = [1 | sqrt{1 - (0.950)^2}] = 3.20', fine: 'No, that line is right. 1 minus 0.95 squared is 0.0975. Its root is 0.312, and 1 divided by that is 3.2.' },
        { say: 'And the kinetic energy is one half m v squared, as always.', w: 'KE = #h m v^2' }
      ],
      after: [
        { say: 'v is 2.85 times 10 to the 8 meters per second. So the kinetic energy is 8.12 times 10 to the 11 joules.', box: 'KE = #h (2.00 * 10^{-5} kg)(2.85 * 10^8 m/s)^2 = 8.12 * 10^{11} J' },
        { say: 'I have used this rule since high school. It has never let me down.', note: '"as always"' }
      ],
      hint: 'I have worked out gamma. What did I need it for?',
      caught: 'Well done. That is exactly the line.',
      fix: [
        ['KE = (#g - 1) m c^2', 'Right. Gamma times m c squared is the total energy. Take the rest energy away, and the energy of motion is left.'],
        ['KE = #g m c^2', 'That is the total energy. The rest energy is still in it.'],
        ['KE = m c^2', 'That is the rest energy. The grain has that without moving at all.']
      ],
      right: [
        { say: '3.2 minus 1 is 2.2, and that times 1.8 is 3.96. So it is 3.96 times 10 to the 12 joules.', box: 'KE = (3.20 - 1)(1.80 * 10^{12} J) = 3.96 * 10^{12} J', face: 'open' },
        { say: 'That is almost 5 times as much as before. Close to the speed of light, every bit of speed costs more and more energy.', draw: 'bars' },
        { say: 'One half m v squared is good for cars, trains and rockets. They are all slow. This grain of rice is not.', note: '"slow things:" KE = #h m v^2' }
      ],
      check: ['How close to the speed of light?', 'Below a tenth of c, the old rules are off by one percent at most. Above that, momentum and kinetic energy need gamma.'],
      tell: { model: 'The old formula \u00bd*mv*^{2} is only good for slow things. At 0.950 *c*, we need (*\u03b3*\u00a0\u2212\u00a01)*mc*^{2}, and that is almost 5 times as much. Before I choose a formula, I would compare the speed with *c*.',
        keys: ['The old formula \u00bd*mv*^{2} is only good for slow things, so we need gamma here', 'A way to notice it, for example comparing the speed with *c* before choosing a formula'] } }
  ];
})();
