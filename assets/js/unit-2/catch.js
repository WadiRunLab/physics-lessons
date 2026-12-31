/* Unit 2, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, R = Math.PI / 180, lim = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => { const x = lim(u, 0, 1); return x * x * (3 - 2 * x); };

  /* a swan that runs over the water, its feet at 0,0, the beak to the right. w: the wings, 1 is up, -.4 is down at the water. s: the stride, air: how far it has taken off (0..1) */
  const swan = (p, w, s, air) => {
    const wing = (dx, k, th) => { const Y = d => -39 - d * w * k, n = 6, e = []; for (let i = 0; i <= 2 * n; i++) { const f = i / (2 * n), o = i % 2 ? 5 : 0; e.push([-19 - 25 * Math.sin(f * 2.4) - o + dx, Y(82 * (1 - f)) + (i % 2 ? 2 * w : 0)]); } p.cv([[15 + dx, -38], [21 + dx, Y(26)], [15 + dx, Y(56)], [1 + dx, Y(77)], [-19 + dx, Y(82)]], false, th).cv(e, false, th); };
    p.c('s'); wing(9, .9, .7); p.c('k').cv([[-46, -40], [-30, -40], [-12, -42], [8, -41], [23, -36], [29, -27], [23, -18], [9, -13], [-9, -13], [-27, -19], [-40, -30], [-46, -40]]).l(-42, -34, -52, -36, .9).cv([[15, -39], [30, -46], [41, -58], [50, -72], [59, -80]]).cv([[28, -31], [39, -41], [49, -54], [57, -66], [62, -71]]).cv([[59, -80], [66, -84], [75, -82], [79, -77], [75, -72], [67, -70], [61, -71]]).dot(71, -78, 1.8).l(75, -79, 80, -79, 1.8).c('o').pl([[79, -80], [93, -75], [78, -72]], true, 1.2).c('k');
    wing(0, 1, 1.1); p.cv([[-14, -39 - 14 * w], [-10, -39 - 34 * w], [-13, -39 - 54 * w]], false, .6).cv([[-3, -39 - 14 * w], [1, -39 - 32 * w], [-1, -39 - 50 * w]], false, .6);
    [0, Math.PI].forEach((q, i) => { const hx = -9 + 9 * i, a = s + q, fx = (hx + 13 * Math.cos(a)) * (1 - air) - 40 * air, fy = -8 * Math.max(0, Math.sin(a)) * (1 - air) - (20 - 5 * i) * air; p.pl([[hx, -14], [(hx + fx) / 2 + 5 * (1 - air), (fy - 14) / 2 - 1], [fx, fy]], false, .9).l(fx - 3, fy, fx + 6 - 11 * air, fy - 1, 1.3); });
  };
  /* the swan on its way: it runs for 3.4 s, steadily faster, then up and away. gives x, height above the water, stride, take-off, time */
  const RUN = 3.4, way = t => { const z = t % 5.3; if (z < RUN) { const u = z / RUN; return [82 + 156 * u * u, 0, 24 * u * u, 0, z]; } const q = Math.min(1, (z - RUN) / 1.2); return [238 + 55 * (1 - (1 - q) ** 2), 26 * ease(q), 24, ease(q * 2), z]; };

  /* a curling stone, its bottom at x, y */
  const stone = (p, x, y, c) => p.at(x, y, z => z.c('k').cv([[-9, 0], [-15, -4], [-15, -10], [-9, -15], [9, -15], [15, -10], [15, -4], [9, 0], [-9, 0]], false, 1.2).l(-15, -7, 15, -7, .7).c(c).pl([[-7, -15], [-7, -21], [9, -21], [10, -18]], false, 1.8).c('k'));

  L.catches['unit-2'] = [
    { id: 'swan', level: 1, title: 'The runway of a swan',
      ask: 'A swan starts from rest and runs over the water. It speeds up steadily, and after 6.00 s it takes off at 12.0 m/s. How long is its runway?',
      sketch: { w: 400, h: 216, still: 2.72,
        lake: p => { p.sun(352, 28, 11).c('g').cv([[8, 104], [50, 92], [104, 99], [160, 88], [226, 97], [290, 90], [350, 98], [392, 92]], false, .8); [[56, 92], [68, 94], [312, 93], [324, 94], [336, 96]].forEach(([x, y]) => p.l(x, y, x, y - 7, .8).cv([[x - 5, y - 6], [x - 4, y - 15], [x, y - 19], [x + 4, y - 15], [x + 5, y - 6]], true, .8)); p.c('b').wave(8, 392, 152, 1.8, 30, .5).wave(24, 380, 166, 2, 36, 2, .8).wave(44, 352, 179, 2, 40, 1, .6).c('k'); },
        reeds: p => { [[12, 104], [20, 88], [29, 112], [374, 108], [383, 94], [391, 114]].forEach(([x, y], i) => { p.c('g').cv([[x + (i % 2 ? 3 : -2), 182], [x, (182 + y) / 2], [x + (i % 2 ? -1 : 1), y]], false, 1).c('o').l(x + (i % 2 ? -1 : 1), y + 4, x, y + 17, 3); }); p.c('k'); },
        swan: (p, t) => { const [x, h, s, air, z] = way(t); p.c('b'); for (let k = 0; k < 4; k++) { const n = Math.floor((x - 82) / 21) - k, a = 82 + 21 * n; if (n >= 0 && a < 239) p.el(a - 4, 153, 6 + 3.2 * k, 1.8, .8 - .13 * k); } if (!air && z > .3) p.cv([[x - 16, 150], [x - 22, 143], [x - 20, 137]], false, .8).cv([[x - 10, 149], [x - 13, 141], [x - 9, 135]], false, .8); p.c('k').at(x, 151 - h, q => swan(q, .3 + .7 * Math.sin(z * 9.5 + .6), s, air)); },
        way: p => { p.c('b').dim(82, 192, 238, 192, 'x = ?', { s: 20 }).c('k'); } },
      steps: [
        { say: 'This swan wants to fly. It runs over the water, faster and faster, until it takes off. How long is its runway?', draw: ['lake', 'reeds', 'swan'] },
        { say: 'It starts from rest, and it speeds up steadily. After 6 seconds it takes off, at 12 meters per second.', given: ['v_0 = 0 m/s', 'v_f = 12.0 m/s', 't = 6.00 s'], draw: 'way' },
        { say: 'The length of the runway is the average velocity, times the time.', w: 'x = v_{avg} t', c: 'b', fine: 'No, that line is right. The swan runs straight ahead and never turns back, so this is how far it gets.' },
        { say: 'It takes off at 12 meters per second. So that is the velocity I need.', w: 'v_{avg} = 12.0 m/s' }
      ],
      after: [
        { say: '12 times 6 is 72. So the runway is 72 meters long.', box: 'x = (12.0 m/s)(6.00 s) = 72.0 m' },
        { say: 'That is about as long as a jumbo jet. This swan needs a big lake.', note: '"as long as a jumbo jet"' }
      ],
      hint: 'How fast is the swan one second after the start?',
      caught: 'And I thought that nobody was looking.',
      fix: [
        ['v_{avg} = [0 m/s + 12.0 m/s | 2]', 'Right. It speeds up steadily, so the average is halfway between the start and the end.'],
        ['v_{avg} = 0 m/s', 'That is its velocity at the start. With that, it would never get anywhere.'],
        ['v_{avg} = [12.0 m/s | 6.00 s]', 'That is the acceleration. Look at the unit. It is meters per second squared.']
      ],
      right: [
        { say: '0 plus 12, divided by 2, is 6 meters per second.', w: 'v_{avg} = [0 m/s + 12.0 m/s | 2] = 6.00 m/s' },
        { say: '6 times 6 is 36. So the runway is 36 meters long.', box: 'x = (6.00 m/s)(6.00 s) = 36.0 m', face: 'open' },
        { say: 'It reaches 12 meters per second only at the very end. Before that, it is always slower. So 72 meters had to be too much.', note: '"12.0 m/s only at the end"' }
      ],
      check: ['Start, end or average?', 'When a velocity changes, one number is not enough. Ask which one you have, and which one the formula needs.'],
      tell: { model: 'The professor used the velocity at the end for the whole run. But the swan starts from rest and speeds up steadily, so its average velocity is halfway between 0 m/s and 12.0 m/s. In my homework, I would label every velocity: start, end or average.',
        keys: ['The swan speeds up steadily, so the average velocity is halfway between start and end', 'A way to notice it, for example labeling every velocity as start, end or average'] } },

    { id: 'pancake', level: 2, title: 'The pancake at the top',
      ask: 'You flip a pancake straight up. It leaves the pan at 4.00 m/s. Leave out the air, and use *g* = 9.80 m/s^{2}. What is the acceleration of the pancake at its highest point?',
      sketch: { w: 400, h: 206, still: 2,
        kitchen: p => { p.l(8, 196, 392, 196, 1.3).l(8, 14, 392, 14, 1.3).l(76, 14, 76, 34, .9).pl([[62, 50], [69, 34], [83, 34], [90, 50]], true).c('o').arc(76, 50, 6, 0, Math.PI, 1).c('k').r4(198, 146, 62, 50).r4(206, 162, 46, 25, .8).o(208, 154, 2.6, .8).o(218, 154, 2.6, .8).o(228, 154, 2.6, .8).l(204, 146, 204, 141, .9).l(254, 146, 254, 141, .9).l(202, 141, 256, 141, .9);
          p.r4(316, 34, 62, 50, 1).l(347, 34, 347, 84, .7).l(316, 59, 378, 59, .7).c('o').o(362, 47, 6, .9).c('g').cv([[316, 34], [320, 52], [310, 66]], false, .9).cv([[378, 34], [374, 52], [384, 66]], false, .9).c('k').l(296, 148, 392, 148, 1.4).l(304, 149, 304, 195).l(386, 149, 386, 195).el(338, 145, 25, 3.4, .9).c('o'); [0, 1, 2, 3].forEach(i => p.el(338 + (i % 2 ? 1 : -1), 140 - 5 * i, 18, 3.4, 1.1)); p.c('k').pl([[372, 147], [372, 128], [376, 122], [376, 116], [382, 116], [382, 122], [386, 128], [386, 147]], false, .9).l(372, 134, 386, 134, .7); },
        cook: (p, t) => { const z = t % 4.6, o = z < .3 ? 0 : z < .9 ? 8 * Math.sin((z - .3) / .6 * Math.PI) : z < 3.1 ? 0 : 6 * Math.exp(-(z - 3.1) * 4) * Math.cos((z - 3.1) * 9 - 1.57), g = Math.acos(lim((7 + o) / 33.6, -1, 1)), X = 142, sh = 195 - 78.4, hx = X + 33.6 * Math.sin(g), hy = sh + 33.6 * Math.cos(g), u = lim((z - .9) / 2.2, 0, 1), up = 52 * 4 * u * (1 - u);
          p.man(X, 195, 112, { arms: [-28, g / R / 1.12] }).c('s').pl([[X - 13, 86], [X - 15, 72], [X - 6, 69], [X + 6, 69], [X + 15, 72], [X + 13, 86]], false, 1).c('k').l(hx, hy, hx + 27, hy + 5, 1.8).pl([[hx + 26, hy + 3], [hx + 32, hy + 13], [hx + 70, hy + 13], [hx + 76, hy + 3]], false, 1.5).c('o').at(hx + 51, hy + 7 - up, q => q.el(0, 0, 17, 4.4, 1.5).l(-9, -1, -2, -1.6, .7).l(4, 1, 11, .4, .7), u * 2 * Math.PI).c('k'); },
        cat: (p, t) => { const z = t % 4.6, u = lim((z - .9) / 2.2, 0, 1), a = -.12 - 1.5 * u * (1 - u), w = 4 * Math.sin(t * 1.9); p.at(282, 195, q => { q.cv([[-12, 0], [-14, -13], [-9, -25], [0, -29], [8, -24], [12, -11], [11, 0]]).l(-12, 0, 11, 0).l(-4, 0, -4, -12, .7).cv([[11, -3], [20, -3], [25, -12 - w * .3], [21 + w * .6, -22]], false, 1.3).at(-1, -36, h => { h.o(0, 0, 10).pl([[-9, -5], [-9, -16], [-2, -10]]).pl([[2, -10], [9, -16], [9, -5]]).dot(-4, -1, 1.5).dot(4, -1, 1.5).l(-1.5, 3, 1.5, 3, .9).l(-6, 3, -15, 1, .5).l(-6, 5, -14, 6, .5).l(6, 3, 15, 1, .5).l(6, 5, 14, 6, .5); }, a); }); },
        up: p => { p.c('b').a(266, 134, 266, 102, { w: 1.5 }).t('v_0', 275, 114, { s: 20 }).c('k'); },
        around: p => { p.c('g').a(200, 82, 200, 60, { w: 1.4, h: 9 }).t('"before"', 194, 50, { a: 'center', s: 17 }).a(254, 60, 254, 82, { w: 1.4, h: 9 }).t('"after"', 264, 50, { a: 'center', s: 17 }).c('k'); } },
      steps: [
        { say: 'You flip a pancake, straight up. What is its acceleration at the highest point?', draw: ['kitchen', 'cook', 'cat'] },
        { say: 'It leaves the pan at 4 meters per second. After that, only gravity acts on it. I leave out the air.', given: ['v_0 = 4.00 m/s', 'g = 9.80 m/s^2'], draw: 'up' },
        { say: 'Up is plus. In every second, gravity takes away 9.8 meters per second.', w: 'v = v_0 - g t', c: 'b', fine: 'No, that line is right. And it is true for the whole flight.' },
        { say: 'At the highest point, the pancake stops going up. So its velocity is zero.', w: '"at the top:" v = 0 m/s', fine: 'No, that line is right. It has stopped going up, and it has not started to come down.' },
        { say: 'When is that? 4 divided by 9.8, that is after 0.408 seconds.', w: 't = [v_0 | g] = [4.00 m/s | 9.80 m/s^2] = 0.408 s', fine: 'No, that line is right. By then, gravity has taken away all of the 4 meters per second.' },
        { say: 'Up there, the pancake stands still for a moment. So its velocity does not change.', w: '"at the top:" #Dv = 0 m/s' }
      ],
      after: [
        { say: 'And without a change in velocity, there is no acceleration. So it is zero.', box: 'a = [#Dv | t] = 0 m/s^2' },
        { say: 'Then the pancake can stay up there. Breakfast is served under the ceiling.', note: '"breakfast under the ceiling"' }
      ],
      hint: 'What does the pancake do right before the top? And right after it?',
      caught: 'Caught in the act. That line is wrong.',
      fix: [
        ['#Dv = 0 m/s - 4.00 m/s', 'Right. On the way to the top, the velocity goes from 4 down to zero. That is a change.'],
        ['#Dv = 4.00 m/s - 0 m/s', 'That is the start minus the end. A change is always the end minus the start.'],
        ['#Dv = 0 m/s - 0 m/s', 'Zero is the velocity at the top. But at the start, the pancake was moving at 4 meters per second.']
      ],
      right: [
        { say: '0 minus 4 is minus 4 meters per second.', w: '#Dv = 0 m/s - 4.00 m/s = -4.00 m/s' },
        { say: 'Divided by 0.408 seconds, that is minus 9.8. Gravity does not take a break, not even at the top.', box: 'a = [-4.00 m/s | 0.408 s] = -9.80 m/s^2', face: 'open' },
        { say: 'Right before the top, the pancake goes up. Right after it, it comes down. So even at the top, its velocity is changing.', draw: 'around', note: '"v = 0, but it is changing"' }
      ],
      check: ['Zero can still change', 'A velocity can be zero and still be changing. For the acceleration, look at how the velocity changes, not at how big it is.'],
      tell: { model: 'At the top, the velocity is zero for a moment, but it is still changing. Gravity never stops pulling, so the acceleration there is 9.80 m/s^{2} down, and not zero. I would compare the velocity right before and right after that moment.',
        keys: ['At the top, the velocity is zero, but it is still changing, because gravity keeps pulling', 'A way to notice it, for example looking right before and right after the top'] } },

    { id: 'curling', level: 2, title: 'A faster curling stone',
      ask: 'You let go of a curling stone at 2.00 m/s. It slides 20.0 m until it stops. The second time, you let go of it at 3.00 m/s. The ice slows it down as hard as before. How far does it slide now?',
      sketch: { w: 400, h: 226, still: 2.2,
        rink: p => { p.c('s').pl([[104, 118], [150, 62], [176, 90], [214, 34], [258, 88], [276, 70], [302, 118]], false, .9).pl([[200, 55], [208, 62], [215, 54], [223, 62], [229, 55]], false, .7).pl([[140, 74], [147, 80], [153, 72], [160, 78]], false, .7).c('k').l(8, 118, 392, 118, 1.2).l(8, 184, 392, 184, 1.2).c('b').el(208, 151, 58, 20, 1.2).c('r').el(208, 151, 32, 11, 1.2).l(84, 119, 74, 183, 1.4).c('k').dot(208, 151, 2.2); },
        you: p => { p.man(28, 150, 104, { arms: [-20, 48], step: .7 }); const g = 48 * 1.12 * R; p.l(28 + 31.2 * Math.sin(g), 150 - 72.8 + 31.2 * Math.cos(g), 70, 129, 1.3); },
        fan: (p, t) => { const d = lim((78 + 130 * (1 - (1 - loop(t, 4, 1.6)) ** 2) - 334) / 70, -1, 1), w = 5 * Math.max(0, Math.sin(t * 2.3)); p.at(334, 117, z => { z.cv([[-14, 0], [-20, -16], [-18, -36], [-10, -52], [0, -57], [10, -52], [18, -36], [20, -16], [14, 0]]).cv([[-8, -1], [-13, -14], [-11, -29], [0, -34], [11, -29], [13, -14], [8, -1]], false, .8).cv([[-18, -36], [-28 - w, -26 - w], [-30 - w, -14 - 2 * w]], false, 1.2).cv([[18, -36], [28 + w, -26 - w], [30 + w, -14 - 2 * w]], false, 1.2).dot(-4 + 1.8 * d, -47, 1.7).dot(5 + 1.8 * d, -47, 1.7).c('o').pl([[-4 + 2 * d, -44], [5 + 2 * d, -44], [.5 + 4 * d, -38]], true).el(-7, 1, 7, 2.6).el(8, 1, 7, 2.6).c('r').cv([[-13, -37], [0, -33], [13, -37]], false, 2.2).cv([[8, -35], [12, -27], [9, -21]], false, 2).c('k'); }); },
        first: (p, t) => stone(p, 78 + 130 * (1 - (1 - loop(t, 4, 1.6)) ** 2), 150, 'r'),
        far: p => { p.c('r').a(78, 197, 208, 197, { both: 1, h: 8, w: .9 }).t('x_1 = 20.0 m', 218, 197, { s: 18 }).c('k'); },
        second: (p, t) => { stone(p, 78 + 292.5 * (1 - (1 - loop(t, 6, 1.6)) ** 2), 177, 'b'); p.c('b').a(78, 216, 370, 216, { both: 1, h: 8, w: .9 }).t('x_2', 384, 216, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'You let go of a curling stone, and it slides over the ice until it stops. How far does it get when it starts faster?', draw: ['rink', 'you', 'fan', 'first'] },
        { say: 'At 2 meters per second, it slides 20 meters. The second time, it starts at 3, and the ice slows it down as hard as before.', given: ['v_1 = 2.00 m/s', 'x_1 = 20.0 m', 'v_2 = 3.00 m/s'], draw: 'far' },
        { say: 'The second time, it is one and a half times as fast. So it slides one and a half times as far.', w: '[x_2 | x_1] = [3.00 m/s | 2.00 m/s] = 1.50' }
      ],
      after: [
        { say: 'And here is the rule for something that slows down to a stop. More speed, more distance. It fits.', w: 'x = [v^2 | 2 a]', c: 'b', fine: 'No, that line is right. It is how far something slides when it slows down steadily, and a is the size of the acceleration, without its sign.' },
        { say: '1.5 times 20 is 30. So now the stone slides 30 meters.', box: 'x_2 = 1.50 * 20.0 m = 30.0 m' }
      ],
      hint: 'Read the blue formula out loud. What does it do with the speed?',
      caught: 'Busted. That line is wrong.',
      fix: [
        ['[x_2 | x_1] = ([3.00 m/s | 2.00 m/s])^2', 'Right. In the rule, the speed is squared. So the factor is squared, too.'],
        ['[x_2 | x_1] = sqrt{[3.00 m/s | 2.00 m/s]}', 'That is the square root. It goes the wrong way. In the rule, the speed is squared.'],
        ['[x_2 | x_1] = [2.00 m/s | 3.00 m/s]', 'That is upside down. Then the fast stone would not even get as far as the slow one.']
      ],
      right: [
        { say: '1.5 squared is 2.25. So it slides more than twice as far.', w: '[x_2 | x_1] = ([3.00 m/s | 2.00 m/s])^2 = 2.25' },
        { say: '2.25 times 20 is 45. So the stone slides 45 meters.', box: 'x_2 = 2.25 * 20.0 m = 45.0 m', face: 'open', draw: 'second' },
        { say: 'Why squared? The fast stone has one and a half times the speed, and it also needs one and a half times the time to stop. Both count.', note: '1.5 * 1.5 = 2.25' }
      ],
      check: ['Is it squared?', 'Look at the formula before you compare two cases. When the result goes with the speed squared, twice the speed means four times the result.'],
      tell: { model: 'The professor let the distance grow by the same factor as the speed. But a faster stone also needs more time to stop, so the distance goes with the speed squared. When a problem compares two speeds, I would check first whether the formula squares them.',
        keys: ['The stopping distance goes with the speed squared, not with the speed itself', 'A way to notice it, for example checking whether the formula squares the speed'] } },

    { id: 'apple', level: 3, title: 'An apple from the balloon',
      ask: 'A hot-air balloon rises at a steady 5.00 m/s over an empty field. Somebody in the basket holds out an apple and lets go of it, 30.0 m above the ground. How long does it take until the apple is on the ground? Leave out the air.',
      sketch: { w: 400, h: 232, still: 6,
        field: p => { p.c('g').cv([[8, 217], [100, 215], [210, 218], [320, 215], [392, 217]], false, 1.4); [26, 62, 102, 262, 306, 352, 382].forEach((x, i) => p.l(x, 215, x - 4, 207, .8).l(x + 3, 215, x + 6, 206, .8).c(i % 2 ? 'r' : 'o').o(x + 1, 201 - (i % 3), 3.4, 1).c('g').l(x + 1, 215, x + 1, 205 - (i % 3), .8)); p.c('s').cloud(330, 52, 76).cloud(56, 40, 58).c('k'); },
        balloon: (p, t) => { const d = 42 * (1 - loop(t, 5, 2.2)); p.at(166, d, z => { z.c('r').cv([[-13, 94], [-30, 76], [-44, 48], [-38, 20], [-18, 6], [0, 3], [18, 6], [38, 20], [44, 48], [30, 76], [13, 94]]).c('o').cv([[-6, 94], [-15, 74], [-22, 46], [-18, 20], [0, 3]], false, .9).cv([[6, 94], [15, 74], [22, 46], [18, 20], [0, 3]], false, .9).c('k').l(-13, 94, 13, 94).l(-12, 95, -16, 129, .7).l(12, 95, 16, 129, .7); z.l(-4.5, 97.5, 4.5, 97.5, 1.4); if (t % 2.6 < 1.5) z.flame(0, 96, 19, t); z.r4(-17, 129, 34, 22); [135, 141, 147].forEach(y => z.l(-16, y, 16, y, .5)); [-9, 0, 9].forEach(x => z.l(x, 130, x, 150, .5)); z.man(7, 150, 46, { arms: [-30, 84] }).dot(5, 108.8, 1.2).dot(9.3, 108.8, 1.2).arc(7.1, 110.6, 2.6, .4, Math.PI - .4, .7).c('r').o(24.5, 117.5, 4.4, 1.3).c('g').l(24.5, 113, 26.5, 110, 1).c('k'); }); },
        given: p => { p.c('b').a(100, 126, 100, 88, { w: 1.5 }).t('v_{balloon}', 92, 108, { a: 'right', s: 19 }).c('s').dash(198, 117, 246, 117, 7).c('k').dim(242, 118, 242, 216, 'h = 30.0 m', { s: 18 }); },
        speeds: p => { p.c('b').a(206, 111, 206, 97, { w: 1.5, h: 8 }).t('v_0', 214, 98, { s: 18 }).c('r').a(206, 143, 206, 211, { w: 1.5 }).t('v', 214, 184, { s: 19 }).o(190, 212, 4.4, 1.3).c('g').l(190, 207, 192, 204, 1).c('k'); } },
      steps: [
        { say: 'A balloon rises over an empty field. Somebody in the basket lets go of an apple. How long does it take to reach the ground?', draw: ['field', 'balloon'] },
        { say: 'The balloon rises at a steady 5 meters per second. They let go of the apple 30 meters above the ground.', given: ['v_{balloon} = 5.00 m/s', 'h = 30.0 m'], draw: 'given' },
        { say: 'Up is plus. So the acceleration of the apple is minus 9.8 meters per second squared.', w: 'a = -9.80 m/s^2', fine: 'No, that line is right. Gravity pulls down, and down is minus.' },
        { say: 'How fast is it at the ground? That depends on its velocity at the start, and on the height.', w: 'v^2 = v_0^2 + 2 g h', c: 'b', fine: 'No, that line is right. The faster it starts and the farther it falls, the faster it arrives.' },
        { say: 'Nobody throws the apple. They only let go of it. So it starts at zero.', w: 'v_0 = 0 m/s' }
      ],
      after: [
        { say: 'So at the ground, it moves down at 24.2 meters per second.', w: 'v = -sqrt{2 (9.80 m/s^2)(30.0 m)} = -24.2 m/s' },
        { say: 'The time is the change in velocity, divided by the acceleration. That is 2.47 seconds.', box: 't = [-24.2 m/s - 0 m/s | -9.80 m/s^2] = 2.47 s' },
        { say: 'I did not even need the 5 meters per second of the balloon. But it was nice to know.' }
      ],
      hint: 'Watch from the ground. What does the apple do right before they let go?',
      caught: 'Nothing gets past you. This is the line.',
      fix: [
        ['v_0 = 5.00 m/s', 'Right. The apple was going up with the balloon. So it starts with the same velocity.'],
        ['v_0 = -5.00 m/s', 'Minus means down. But the balloon carries the apple up.'],
        ['v_0 = 9.80 m/s', 'That is what gravity changes in one whole second. At the start, no time has passed yet.']
      ],
      right: [
        { say: 'Now the start counts, too. At the ground, the apple moves down at 24.8 meters per second.', w: 'v = -sqrt{(5.00 m/s)^2 + 2 (9.80 m/s^2)(30.0 m)} = -24.8 m/s' },
        { say: 'From plus 5 to minus 24.8, the velocity changes by 29.8. That takes 3.04 seconds.', box: 't = [-24.8 m/s - 5.00 m/s | -9.80 m/s^2] = 3.04 s', face: 'open' },
        { say: 'So at first, the apple even rises a little. Let go does not mean at rest. It means that from now on, only gravity acts.', draw: 'speeds', note: '"first a little up, then down"' }
      ],
      check: ['Let go is not at rest', 'When you let go of something that moves, it starts with the velocity that it had. So ask what it was doing right before.'],
      tell: { model: 'The apple does not start from rest. It was rising with the balloon, so its velocity at the start is 5.00 m/s upward. In my own work, I would imagine the object right before somebody lets go, and write down its velocity.',
        keys: ['The apple was rising with the balloon, so it starts with 5.00 m/s upward', 'A way to notice it, for example asking how the apple moved before somebody let go'] } }
  ];
})();
