/* Chapter 17, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const { PI, sin, cos } = Math, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), slow = u => .5 - .5 * cos(PI * lim(u, 0, 1)), dots = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  /* a giraffe that stands at 0,0 and looks to the right; its horns end 131 above the ground */
  const giraffe = (z, t) => { const c = 1.5 * Math.max(0, sin(t * 5)); z.c('o').cv([[-27, -45], [-31, -57], [-23, -66], [-6, -67], [6, -70], [15, -84], [23, -106], [27, -118]], false, 1.4).cv([[21, -47], [28, -66], [33, -88], [37, -105]], false, 1.4).cv([[-20, -43], [0, -41], [21, -47]], false, 1.4).cv([[27, -118], [32, -124], [41, -124.5], [51, -118], [62, -110], [63, -105], [56, -103 + c], [46, -105 + c * .5], [37, -105]], false, 1.4).l(33, -124, 31.6, -130, 1.3).l(39.5, -124.5, 40, -130, 1.3).dot(31.5, -130, 2).dot(40, -130, 2).cv([[28, -118], [19, -124 - 1.5 * sin(t * 2.3)], [17, -118], [26, -113]], false, 1); [[-27, -45, -26, 0], [-20, -43, -19.5, 0], [14, -44, 15.5, 0], [21, -47, 22, 0]].forEach(q => z.l(...q, 1.4)); [[-14, -42, -10.5, 0], [-9, -42, -5.5, 0], [4, -42, 3.5, 0], [9, -43, 9, 0]].forEach(q => z.l(...q, 1.1)); [[-26, -19.5], [15.5, 22], [-10.5, -5.5], [3.5, 9]].forEach(([a, b]) => z.l(a, 0, b, 0, 1.7)); [[-22, -57, 1.2], [-11, -50, 1.1], [-10, -61, 1.2], [1, -54, 1.2], [3, -65, 1], [12, -53, 1.1], [14, -67, 1.2], [21, -58, 1], [20, -78, 1.1], [28, -78, .9], [25, -90, 1], [29, -100, 1], [33, -110, .8], [-21, -48, .9]].forEach(([x, y, k]) => z.pl([[x - 3 * k, y - 2 * k], [x, y - 3.6 * k], [x + 3.2 * k, y - 1 * k], [x + 1.7 * k, y + 2.8 * k], [x - 2.3 * k, y + 2.4 * k]], true, 1.4)); z.at(-30, -56, q => q.cv([[0, 0], [-7, 11], [-8, 24]], false, 1.2).l(-8, 24, -9.5, 32, 2.6), .22 * sin(t * 1.7)).c('k').dot(43, -118, 1.8).dot(60, -109.5, .9); };
  /* a spider with a friendly face. tip: where its front leg ends, below the middle of the body */
  const spider = (z, tip) => { [[-1, .15], [-1, .75], [-1, 1.35], [1, -.5], [1, .15], [1, .75], [1, 1.35]].forEach(([s, a], i) => { const x = s * 18 * cos(a), y = 20 * sin(a), X = s * (38 + 3 * (i % 3)) * cos(a * .8), Y = 34 * sin(a * .9) - 13; z.cv([[x, y], [X, Y], [X + s * 8, Y + 19]], false, 1.2); }); z.cv([[-17, -9], [-40, -20 + tip * .3], [-54, tip]], false, 1.4).c('v').o(0, 0, 21, 1.5).cv([[-10, -18.5], [-4, -27], [0, -20], [5, -27], [10, -18.5]], false, 1).c('k').o(-7.5, -5, 5.6, 1).o(7.5, -5, 5.6, 1).dot(-9.4, -3.6, 2.6).dot(5.6, -3.6, 2.6).arc(0, 4, 7.5, .35, PI - .35, 1.1); };
  /* a cat that sits at 0,0 and plays the clarinet */
  const cat = (z, t) => { const b = 1.2 * sin(t * 2.6), blink = t % 4.4 > 4.2; z.c('o').cv([[25, -6], [42, -4], [48, -18], [40, -30], [47, -40 + 3 * sin(t * 1.5)]], false, 1.6).cv([[-14, -58], [-25, -40], [-29, -16], [-23, -1], [0, 1], [23, -1], [29, -16], [25, -40], [14, -58]], false, 1.4).cv([[-20, 0], [-26, 5], [-12, 5], [-9, -1]], false, 1.2).cv([[20, 0], [26, 5], [12, 5], [9, -1]], false, 1.2); z.at(0, b, q => { q.cv([[-21, -68], [-25, -82], [-18, -96], [0, -101], [18, -96], [25, -82], [21, -68], [10, -60], [-10, -60], [-21, -68]], false, 1.4).pl([[-21, -91], [-23, -112], [-8, -100]], false, 1.2).pl([[21, -91], [23, -112], [8, -100]], false, 1.2).l(-4, -100, -3, -93, .7).l(4, -100, 3, -93, .7).c('k'); [-9, 9].forEach(x => q.arc(x, -80, 5, blink ? .3 : PI + .3, blink ? PI - .3 : TAU - .3, 1.3)); q.c('r').pl([[-2.4, -75], [2.4, -75], [0, -72.4]], true, .9).c('k'); [-1, 1].forEach(e => q.l(e * 10, -72, e * 32, -75, .5).l(e * 10, -70, e * 32, -68, .5)); }); z.c('r').pl([[-9, -61], [-9, -53], [9, -61], [9, -53]], true, 1.2).c('k').at(0, -69 + b, q => { q.pl([[-1.6, 0], [1.6, 0], [2.6, 10], [-2.6, 10]], true, 1).r4(-3, 10, 6, 46, 1.3).pl([[-3, 56], [-8, 66], [8, 66], [3, 56]], false, 1.3); [18, 25, 32, 39, 46].forEach(y => q.dot(0, y, 1.3)); }, -.34).c('o').cv([[-24, -42], [-16, -34], [2, -41 + b]], false, 1.4).cv([[27, -34], [24, -24], [13, -21 + b]], false, 1.4).o(5, -42 + b, 4.4, 1.3).o(11, -21 + b, 4.4, 1.3).c('k'); };

  /* the thread of the web: the spider lets go of it, it swings, and then the spider pulls it down again */
  const pluck = t => { const k = t % 5; return k < 4.4 ? cos(k * 7) * Math.exp(-k * .62) : slow((k - 4.4) / .6); };

  L.catches['chapter-17'] = [
    { id: 'giraffe', level: 1, title: 'How tall is the giraffe?',
      ask: 'A sensor hangs on the ceiling of a giraffe house, 7.00 m above the floor. It sends a short pulse of ultrasound straight down. The echo from the top of the giraffe\u2019s head comes back after 14.0 ms. The speed of sound is 343 m/s. How tall is the giraffe?',
      sketch: { w: 400, h: 230, still: .62, house: p => { p.l(20, 16, 380, 16, 1.6).l(20, 216, 380, 216, 1.6).l(20, 16, 20, 216, 1.2).c('s').w(.8); for (let x = 34; x < 380; x += 24) p.l(x, 14, x - 8, 6); p.w(1).c('k').r4(44, 60, 62, 52, 1).l(75, 60, 75, 112, .7).l(44, 86, 106, 86, .7).c('g').cv([[280, 16], [282, 60], [279, 94]], false, 1); [[-1, 98], [1, 92], [-1, 110], [1, 104], [-1, 121], [1, 116]].forEach(([s, y]) => p.cv([[279, y], [279 + s * 11, y - 7], [279 + s * 20, y + 2], [279 + s * 9, y + 5], [279, y]], false, .9)); p.c('k').r4(209, 16, 22, 9, 1.4).dot(220, 27, 2.2); },
        giraffe: (p, t) => { p.at(184, 216, z => giraffe(z, t)); },
        pulse: (p, t) => { p.c('b'); const u = (t % 1.9) / .85; if (u < 1) [0, 6, 12].forEach((d, i) => { const r = 6 + 52 * u - d; if (r > 3) p.arc(220, 26, r, PI / 2 - .34, PI / 2 + .34, 1.3 - .25 * i); }); p.c('k'); },
        high: p => { p.a(356, 19, 356, 213, { both: 1, h: 9, w: .9 }).t('7.00 m', 347, 160, { a: 'right', s: 18 }); },
        echo: (p, t) => { p.c('r'); const u = (t % 1.9 - .85) / .85; if (u > 0 && u < 1) [0, 6, 12].forEach((d, i) => { const r = 6 + 50 * u - d; if (r > 3) p.arc(220, 84, r, -PI / 2 - .34, -PI / 2 + .34, 1.3 - .25 * i); }); p.c('k'); } },
      steps: [
        { say: 'It is hard to measure a giraffe. So a sensor on the ceiling does it, with ultrasound. How tall is the giraffe?', draw: ['house', 'giraffe', 'pulse'] },
        { say: 'The sensor hangs 7 meters above the floor. The echo from the top of the giraffe\u2019s head comes back after 14 milliseconds. Sound travels at 343 meters per second.', given: ['"sensor:" H = 7.00 m', 't = 14.0 ms', 'v = 343 m/s'], draw: 'high' },
        { say: 'In 14 milliseconds, the sound travels 4.8 meters.', w: 'v t = (343 m/s)(0.0140 s) = 4.80 m', fine: 'No, that line is right. The sound does travel 4.8 meters in that time.' },
        { say: 'So the head of the giraffe is 4.8 meters below the sensor.', w: 'd = 4.80 m' }
      ],
      after: [
        { say: '7 minus 4.8 is 2.2. So the giraffe is 2.2 meters tall.', box: 'h = 7.00 m - 4.80 m = 2.20 m' },
        { say: 'There are basketball players who are taller than that.', note: '"smaller than some basketball players"' }
      ],
      hint: 'Follow the sound from the sensor until the sensor hears it again. Which way does it go?',
      caught: 'Oh no. I was almost done.',
      fix: [
        ['d = [4.80 m | 2]', 'Right. The sound goes down and comes back up. So the head is only half as far away.'],
        ['d = 2 * 4.80 m', 'That is 9.6 meters. Then the head of the giraffe would be below the floor.'],
        ['d = 7.00 m', 'Then the sound would have gone all the way to the floor. But the head sent it back.']
      ],
      right: [
        { say: 'Half of 4.8 is 2.4 meters.', w: 'd = [4.80 m | 2] = 2.40 m', draw: 'echo' },
        { say: '7 minus 2.4 is 4.6. The giraffe is 4.6 meters tall, about 15 feet. That looks more like a giraffe.', box: 'h = 7.00 m - 2.40 m = 4.60 m', face: 'open' },
        { say: 'When you measure with an echo, the time is always for both ways. Bats know that, too.', note: '"echo: there and back"' }
      ],
      check: ['There and back?', 'The time of an echo is for the way there and the way back. So the distance is half of speed times time.'],
      tell: { model: 'The professor used the whole path of the sound as the distance to the head. But the sound goes down and comes back up, so the distance is only half of that. With an echo, I would first draw the path of the sound with two arrows.',
        keys: ['The sound travels there and back, so the distance is only half of speed times time', 'A way to notice it, for example drawing the path of the sound with arrows'] } },

    { id: 'spider', level: 2, title: 'The spider tunes its web',
      ask: 'A spider plucks a thread of its web. The thread swings in one loop, with a frequency of 160 Hz. Then the spider tightens the thread until its tension is twice as big. The length of the thread and the mass of one meter stay the same. What is the frequency now?',
      sketch: { w: 400, h: 212, still: 0, web: p => { p.cv([[24, 206], [32, 140], [26, 80], [36, 8]], false, 1.7).cv([[42, 206], [47, 140], [41, 82], [50, 8]], false, 1.7).cv([[40, 92], [58, 78], [66, 56]], false, 1.4).cv([[36, 40], [18, 26], [12, 10]], false, 1.4).cv([[382, 206], [374, 140], [380, 70], [366, 8]], false, 1.7).c('g').cv([[66, 56], [58, 44], [66, 32], [74, 44], [66, 56]], false, 1).l(66, 56, 66, 40, .6).cv([[43, 192], [57, 183], [70, 188], [58, 197], [43, 192]], false, 1).c('s').w(.8); const c = [373, 26], ray = [PI * .5, PI * .62, PI * .74, PI * .86, PI * .98].map((a, i) => [a, [92, 84, 80, 76, 80][i]]); ray.forEach(([a, r]) => p.l(c[0], c[1], c[0] + r * cos(a), c[1] + r * sin(a))); [.24, .4, .56, .72, .88].forEach(k => p.cv(ray.flatMap(([a, r], i) => i < ray.length - 1 ? [[c[0] + r * k * cos(a), c[1] + r * k * sin(a)], [c[0] + (r + ray[i + 1][1]) / 2 * k * .9 * cos(a + PI * .06), c[1] + (r + ray[i + 1][1]) / 2 * k * .9 * sin(a + PI * .06)]] : [[c[0] + r * k * cos(a), c[1] + r * k * sin(a)]]))); p.w(1).c('k'); },
        thread: (p, t) => { p.c('b').cv(dots(24, u => [44 + 334 * u, 158 + 15 * pluck(t) * sin(PI * u)]), false, 1.5).c('k'); },
        spider: (p, t) => { const k = t % 5, on = 158 + 15 * pluck(t) * sin(PI * (212 - 44) / 334), up = k < .35 ? slow(k / .35) : k < 3.7 ? 1 : 1 - slow((k - 3.7) / .7); p.c('s').l(266, 8, 266, 75, .9).c('k').at(266, 97, z => spider(z, on - 97 - 26 * up - (k < .35 ? 15 * (pluck(t) - 1) * (1 - up) : 0))); const u = (t * .4) % 1, v = (t * .4 + .5) % 1; p.c('v'); [u, v].forEach(w => { const x = 184 - 66 * w, y = 132 - 62 * w; p.dot(x, y, 3).l(x + 3, y, x + 3, y - 13, 1).cv([[x + 3, y - 13], [x + 9, y - 10], [x + 8, y - 5]], false, 1); }); p.c('k'); },
        names: p => { p.c('b').t('160 Hz', 212, 192, { a: 'center', s: 19 }).c('k'); } },
      steps: [
        { say: 'This spider tunes its web. It tightens a thread until the tension is twice as big. What is the frequency then?', draw: ['web', 'thread', 'spider'] },
        { say: 'Before that, the thread swings at 160 hertz. Its length and the mass of one meter stay the same.', given: ['f_1 = 160 Hz', 'F_T "twice as big"'], draw: 'names' },
        { say: 'The thread swings in one loop. So the frequency is the speed of the wave, divided by twice the length.', w: 'f = [v | 2 L]', c: 'b', fine: 'No, that line is right. In one loop, half a wave fits on the thread.' },
        { say: 'And how fast is the wave? For that, I need the tension and the mass of one meter.', w: 'v = sqrt{[F_T | #m]}', c: 'b', fine: 'No, that line is right. On a tight thread, the wave is fast. On a heavy one, it is slow.' },
        { say: 'With twice the tension, the wave is twice as fast. So the frequency is twice as high.', w: '[f_2 | f_1] = 2.00' }
      ],
      after: [
        { say: 'Twice 160 is 320 hertz.', box: 'f_2 = 2.00 * 160 Hz = 320 Hz' },
        { say: 'That is exactly one octave higher. What a musical spider.', note: '"one octave higher"' }
      ],
      hint: 'Look for the tension in my rules. What is written around it?',
      caught: 'So you were paying attention. That is the line.',
      fix: [
        ['[f_2 | f_1] = sqrt{2.00}', 'Right. The tension is under the root. So the speed and the frequency grow only with the root.'],
        ['[f_2 | f_1] = 2.00^2', 'Then the frequency would be four times as high. Look at the rule again. There is no square in it.'],
        ['[f_2 | f_1] = 1.00', 'Then the tension would not matter. But when you tighten a string, its note gets higher.']
      ],
      right: [
        { say: 'The square root of 2 is about 1.41.', w: '[f_2 | f_1] = sqrt{2.00} = 1.41' },
        { say: '1.41 times 160 is 226 hertz.', box: 'f_2 = 1.41 * 160 Hz = 226 Hz', face: 'open' },
        { say: 'For one octave, the spider has to pull four times as hard, because the square root of 4 is 2.', note: '"4 times the tension, 2 times the frequency"' }
      ],
      check: ['What is under the root?', 'When something under a square root gets twice as big, the result does not. It is only 1.41 times as big.'],
      tell: { model: 'When the tension doubles, the wave does not get twice as fast. The tension is under a square root, so the speed and the frequency are only 1.41 times as high. In the formula, I would circle the quantity that changes and check whether it is under a square root.',
        keys: ['The tension is under a square root, so twice the tension does not double the frequency', 'A way to notice it, for example circling the tension and looking for a root'] } },

    { id: 'hammock', level: 2, title: 'The hammock calms down',
      ask: 'A hammock chair hangs from a branch and makes small swings, 20.0 cm to each side. The energy of this swing is 8.00 J. After a while, it swings only 10.0 cm to each side. How much energy is left?',
      sketch: { w: 400, h: 230, still: .4, tree: p => { p.l(8, 222, 392, 222, 1.5).cv([[30, 222], [42, 160], [38, 100], [22, 50], [14, 8]], false, 1.6).cv([[78, 222], [68, 160], [68, 96], [76, 58], [110, 38], [200, 27], [300, 22], [390, 25]], false, 1.6).cv([[62, 8], [82, 24], [140, 16], [240, 9], [390, 12]], false, 1.6).c('g'); [[120, 37], [276, 23], [330, 23], [372, 24]].forEach(([x, y], i) => p.cv([[x, y], [x - 11, y + 9], [x - 9, y + 22 + 4 * (i % 2)], [x + 2, y + 11], [x, y]], false, .9).l(x, y, x - 7, y + 18, .6)); [[104, 222], [120, 222], [384, 222]].forEach(([x, y]) => p.cv([[x, y], [x - 7, y - 11], [x - 12, y - 14]], false, .9).cv([[x, y], [x, y - 13], [x + 2, y - 19]], false, .9).cv([[x, y], [x + 7, y - 10], [x + 12, y - 13]], false, .9)); p.c('k'); },
        chair: (p, t) => { const k = t % 15, s = k < 11 ? 1 - .5 * slow(k / 11) : .5 + .5 * slow((k - 11) / 4), a = .24 * s * cos(t / 2.7 * TAU + 2.2); p.at(222, 25, z => { z.l(0, 0, 0, 36, 1.2).l(-44, 47, 44, 47, 2.4).l(0, 36, -42, 46, 1).l(0, 36, 42, 46, 1).c('r').cv([[-42, 48], [-50, 86], [-42, 121], [-16, 139], [16, 138], [42, 119], [50, 86], [42, 48]], false, 1.5).cv([[-28, 48], [-34, 88], [-28, 118], [-13, 138]], false, .7).cv([[28, 48], [34, 88], [28, 118], [14, 137]], false, .7).cv([[-49, 92], [-20, 106], [20, 106], [49, 92]], false, .7).c('k').o(-4, 84, 13, 1.2).dot(-8, 83, 1.5).dot(2, 83, 1.5).arc(-3, 86, 5.5, .5, PI - .5, .9).l(-5, 97, -9, 133, 1.3).cv([[-9, 133], [14, 126], [32, 134], [42, 153]], false, 1.3).cv([[-8, 134], [10, 131], [24, 141], [31, 160]], false, 1.3).l(42, 153, 49, 151, 1.2).l(31, 160, 38, 159, 1.2).cv([[-5, 104], [6, 116], [19, 110]], false, 1.2).c('b').pl([[13, 94], [21, 112], [31, 108], [23, 90]], true, 1.1).l(22, 111, 14, 93, .6).c('k'); }, a); },
        marks: p => { p.c('s').dash(222, 193, 222, 219, 7).c('b').a(224, 212, 264, 212, { w: 1.3, h: 9 }).t('20.0 cm', 273, 213, { s: 17 }).c('g').a(224, 196, 245, 196, { w: 1.3, h: 9 }).t('10.0 cm', 273, 195, { s: 17 }).c('k'); } },
      steps: [
        { say: 'A hammock chair swings from side to side, and the swings get smaller and smaller. How much energy is left?', draw: ['tree', 'chair'] },
        { say: 'At first, it swings 20 centimeters to each side, with an energy of 8 joules. Later, it is only 10 centimeters.', given: ['X_1 = 20.0 cm', 'E_1 = 8.00 J', 'X_2 = 10.0 cm'], draw: 'marks' },
        { say: 'It swings half as far. So half of the energy is left.', w: '[E_2 | E_1] = [X_2 | X_1] = [10.0 cm | 20.0 cm] = 0.500' }
      ],
      after: [
        { say: 'Half of 8 is 4 joules.', box: 'E_2 = 0.500 * 8.00 J = 4.00 J' },
        { say: 'And the rest is not gone. Friction has turned it into heat.', w: '"energy of the swing" -> "heat"', c: 'b', fine: 'No, that line is right. The air and the ropes take a little energy out of every swing.' },
        { say: 'Half as far, half the energy. In a hammock, even physics is relaxed.', note: '"half as far, half the energy"' }
      ],
      hint: 'When the chair is only half as far out, how hard is it pulled back to the middle?',
      caught: 'My secret is out. This line is wrong.',
      fix: [
        ['[E_2 | E_1] = ([X_2 | X_1])^2', 'Right. The energy of a swing grows with the square of the amplitude.'],
        ['[E_2 | E_1] = sqrt{[X_2 | X_1]}', 'Then 71 percent of the energy would still be there. But the energy falls faster than the distance.'],
        ['[E_2 | E_1] = [X_1 | X_2]', 'That is upside down. Then the chair would have more energy than before.']
      ],
      right: [
        { say: '0.5 squared is 0.25. So only a quarter of the energy is left.', w: '[E_2 | E_1] = (0.500)^2 = 0.250' },
        { say: 'A quarter of 8 is 2 joules.', box: 'E_2 = 0.250 * 8.00 J = 2.00 J', face: 'open' },
        { say: 'Why the square? Half as far out means half the way to the middle, and also half the force. Half times half is a quarter.', note: '"half the way, half the force"' }
      ],
      check: ['Does it come with a square?', 'The energy of a swing does: half as far out, a quarter of the energy. Twice as far out, four times the energy.'],
      tell: { model: 'The professor cut the energy in half, because the chair swings half as far. But at half the distance, the force back to the middle is also half as big, so only a quarter of the energy is left. I would check whether the amplitude is squared in the formula.',
        keys: ['The energy goes with the square of the amplitude, so only a quarter is left', 'A way to notice it, for example asking whether the amplitude is squared in the formula'] } },

    { id: 'clarinet', level: 3, title: 'The cat plays the clarinet',
      ask: 'A clarinet works like a tube that is closed at the mouthpiece and open at the other end. With all holes covered, the air in it is 0.580 m long. The speed of sound is 343 m/s. A cat plays the lowest note. What is the next higher frequency at which the air in the tube can swing?',
      sketch: (() => {
        const tube = (p, y) => { p.pl([[372, y - 17], [196, y - 17], [196, y + 17], [372, y + 17]], false, 1.5).l(196, y - 17, 196, y + 17, 2.6); }, air = (p, y, n, w, t) => { const f = s => dots(30, u => [197 + 175 * u, y + 13 * s * sin(n * PI / 2 * u)]); p.c('s').cv(f(1), false, .7).cv(f(-1), false, .7).c('r').cv(f(cos(t * w)), false, 1.6).c('k'); };
        return { w: 400, h: 206, still: .3, stage: p => { p.l(12, 196, 160, 196, 1.6).l(12, 196, 20, 204, 1).l(160, 196, 152, 204, 1).l(20, 204, 152, 204, 1); },
          cat: (p, t) => { p.at(82, 190, z => cat(z, t), 0, 1.08); const u = (t * .38) % 1, v = (t * .38 + .5) % 1; p.c('v'); [u, v].forEach(w => { const x = 134 + 22 * w, y = 150 - 60 * w; p.dot(x, y, 3).l(x + 3, y, x + 3, y - 13, 1).cv([[x + 3, y - 13], [x + 9, y - 10], [x + 8, y - 5]], false, 1); }); p.c('k'); },
          tube: p => { tube(p, 54); p.t('"closed"', 196, 24, { a: 'center', s: 17 }).t('"open"', 368, 24, { a: 'center', s: 17 }).dim(198, 88, 370, 88, 'L', { side: 1, s: 19 }); },
          one: (p, t) => air(p, 54, 1, 2.2, t),
          three: (p, t) => { tube(p, 158); air(p, 158, 3, 6.6, t); } };
      })(),
      steps: [
        { say: 'This cat covers all the holes and plays the lowest note of its clarinet. No paw moves. What is the next higher note that the tube can play?', draw: ['stage', 'cat'] },
        { say: 'The air in the tube is 0.58 meters long, closed at the mouthpiece and open at the other end. The speed of sound is 343 meters per second.', given: ['L = 0.580 m', 'v = 343 m/s'], draw: 'tube' },
        { say: 'For the lowest note, a quarter of a wave fits into the tube. So the whole wave is four times as long.', w: '#l_1 = 4 L = 4 (0.580 m) = 2.32 m', fine: 'No, that line is right. At the closed end, the air stands still. At the open end, it moves the most.', draw: 'one' },
        { say: 'The frequency is the speed of sound, divided by the wavelength.', w: 'f_1 = [v | #l_1] = [343 m/s | 2.32 m] = 148 Hz', fine: 'No, that line is right. Speed is frequency times wavelength.' },
        { say: 'The next note is twice as high, as on a guitar string.', w: 'f_2 = 2 f_1', c: 'b' }
      ],
      after: [
        { say: 'Twice 148 is 296 hertz.', box: 'f_2 = 2 * 148 Hz = 296 Hz' },
        { say: 'The cat says that its clarinet jumps much higher than that. But cats like to exaggerate.', note: '"the cat says: much higher"' }
      ],
      hint: 'Look at the two ends of the tube. Which waves fit in between?',
      caught: 'I admit it. This line is wrong.',
      fix: [
        ['f_2 = 3 f_1', 'Right. After one quarter of a wave, the next thing that fits is three quarters.'],
        ['f_2 = 4 f_1', 'Then one whole wave is in the tube, and the air stands still at both ends. But one end is open.'],
        ['f_2 = [1 | 2] f_1', 'That is a lower note. But the wave of the lowest note is already the longest one that fits.']
      ],
      right: [
        { say: 'Now the tube holds three quarters of a wave.', w: 'L = [3 | 4] #l_2', draw: 'three' },
        { say: '3 times 148 is 444 hertz.', box: 'f_2 = 3 * 148 Hz = 444 Hz', face: 'open' },
        { say: 'A guitar string is held at both ends, so every step fits, 1, 2, 3 and so on. With one closed end, only the odd steps fit. So a clarinet skips the octave.', note: '"one closed end: 1, 3, 5"' }
      ],
      check: ['Open or closed?', 'Look at the two ends and draw the wave first. Two equal ends: every step fits. One closed end: only the odd steps fit.'],
      tell: { model: 'Twice the frequency is right for a guitar string, but not for this clarinet. The tube is closed at only one end, so first a quarter of a wave fits, then three quarters, and that is three times the frequency. I would draw the waves in the tube first.',
        keys: ['With one closed end, the next frequency is three times the lowest one, not twice', 'A way to notice it, for example drawing the waves that fit into the tube'] } }
  ];
})();
