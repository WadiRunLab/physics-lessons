/* Unit 8, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, { PI, sin, cos } = Math, TAU = 2 * PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), dots = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  /* the dragon: the wave runs to the right, 120 px long, once up and down in 4 s */
  const body = (x, t) => 82 - 14 * cos((x - 90) / 120 * TAU - t / 4 * TAU);
  /* a frog that sits at 0,0 and looks at us. k: how far its throat is blown up, from 0 to 1 */
  const frog = (z, k) => { z.c('g').cv([[-21, -2], [-26, -14], [-18, -27], [0, -31], [18, -27], [26, -14], [21, -2]], false, 1.3).cv([[-23, -14], [-38, -13], [-37, -3], [-25, -1], [-42, 0]], false, 1.2).cv([[23, -14], [38, -13], [37, -3], [25, -1], [42, 0]], false, 1.2).o(-12, -33, 7, 1.2).o(12, -33, 7, 1.2).l(-10, -8, -12, 0, 1.1).l(-17, 0, -7, 0, 1.1).l(10, -8, 12, 0, 1.1).l(7, 0, 17, 0, 1.1).cv([[-16, -20], [-8, -16.5], [0, -15.5], [8, -16.5], [16, -20]], false, 1).c('k').dot(-11, -33, 2.7).dot(11, -33, 2.7).c('o'); if (k > .08) z.o(0, -9 + 2 * k, 4 + 8 * k, .9); z.c('k'); };
  /* a chimp that hangs with one hand at 0,0 */
  const chimp = z => { z.c('o').cv([[0, -2], [3, 14], [2, 30], [-1, 44]], false, 1.7).cv([[-11, 44], [-22, 48], [-26, 59], [-19, 66]], false, 1.5).el(-5, 57, 11, 15, 1.3).cv([[-11, 70], [-18, 79], [-14, 89], [-22, 90]], false, 1.5).cv([[1, 70], [8, 79], [5, 89], [13, 89]], false, 1.5).o(-27, 27, 4.6).o(-13, 28, 13, 1.3).cv([[-21, 22], [-17, 19.5], [-13, 22], [-9, 19.5], [-5, 22], [-4, 29], [-7, 36], [-19, 36], [-22, 29], [-21, 22]], false, .7).c('k').dot(-17, 26, 1.7).dot(-9, 26, 1.7).dot(-14.4, 30, .7).dot(-11.6, 30, .7).arc(-13, 30, 4.6, .5, PI - .5, .9); };
  /* a gorilla that sits at 0,0 */
  const gorilla = (z, a) => { z.cv([[-16, -78], [-34, -70], [-45, -50], [-46, -26], [-40, -6]], false, 1.6).cv([[-40, -6], [-43, 0], [-31, 1], [-28, -6], [-31, -24], [-27, -46]], false, 1.6).cv([[16, -78], [34, -70], [45, -50], [46, -26], [40, -6]], false, 1.6).cv([[40, -6], [43, 0], [31, 1], [28, -6], [31, -24], [27, -46]], false, 1.6).cv([[-26, -34], [-25, -14], [-14, -4], [0, -2], [14, -4], [25, -14], [26, -34]], false, 1.2).cv([[-15, -56], [-4, -51], [0, -56], [4, -51], [15, -56]], false, .8).cv([[-20, -8], [-24, 1], [-6, 1], [-8, -5]], false, 1.4).cv([[20, -8], [24, 1], [6, 1], [8, -5]], false, 1.4).at(0, -80, q => { q.cv([[-17, 4], [-19, -10], [-12, -24], [0, -31], [12, -24], [19, -10], [17, 4], [9, 13], [-9, 13], [-17, 4]], false, 1.5).cv([[-13, -8], [-6, -12], [0, -9], [6, -12], [13, -8]], false, 1.5).dot(-6, -5, 1.9).dot(6, -5, 1.9).cv([[-6, 3], [-3, .5], [0, 2], [3, .5], [6, 3]], false, 1).dot(-2.5, 3, .8).dot(2.5, 3, .8).arc(0, 4, 6, .4, PI - .4, 1).o(-20, -6, 3.4).o(20, -6, 3.4); }, a); };

  L.catches['unit-8'] = [
    { id: 'dragon', level: 1, title: 'The dragon dance',
      ask: 'In a dragon dance, people carry a long dragon on poles, and waves run along its body. Every dancer moves a pole up and down, once every 4.00 s. From crest to crest, it is 6.00 m. How fast do the waves run?',
      sketch: { w: 400, h: 206, still: 4, street: p => { p.ground(8, 392, 192); [[40, 0], [92, 1], [144, 2], [196, 0], [248, 1], [300, 2], [352, 0]].forEach(([x, k]) => p.c(['r', 'o', 'g'][k]).pl([[x - 9, 10], [x + 9, 10], [x, 25]], true, 1)); p.c('s').cv([[8, 13], [100, 9], [200, 11], [300, 9], [392, 13]], false, .8).c('k'); },
        dancers: (p, t) => { for (let i = 0; i < 7; i++) { const x = 40 + 40 * i, y = body(x + 14, t), h = y + 67, a = Math.acos(lim((h - 147.2) / 19.2, -.98, .98)), d = a / 1.12 * 180 / PI; p.l(x + 19.2 * sin(a), h + 7, x + 14, y + 8, 1.3).man(x, 192, 64, { arms: [d, d + 5] }); } },
        dragon: (p, t) => { const Y = x => body(x, t), up = 9; p.c('r').cv(dots(26, u => { const x = 26 + 296 * u; return [x, Y(x) - up * Math.min(1, .2 + u * 6)]; }), false, 1.4).cv(dots(26, u => { const x = 26 + 296 * u; return [x, Y(x) + up * Math.min(1, .2 + u * 6)]; }), false, 1.4); for (let i = 0; i < 16; i++) { const x = 54 + i * 16.5; p.arc(x, Y(x), 5, -1.2, 1.2, .7); } p.c('o'); for (let i = 0; i < 17; i++) { const x = 46 + i * 16; p.pl([[x - 5, Y(x - 5) - up], [x - 3, Y(x) - up - 8], [x + 5, Y(x + 5) - up]], false, .9); } p.cv([[27, Y(26)], [17, Y(26) - 10], [8, Y(26) - 12]], false, 1.2).cv([[27, Y(26)], [15, Y(26) - 1], [7, Y(26) + 3]], false, 1.2);
          p.at(322, Y(322), z => { z.c('r').cv([[0, -9], [9, -20], [24, -23], [35, -15], [52, -16], [58, -9], [50, -4], [32, -3]], false, 1.4).cv([[32, -2], [47, 5], [43, 11], [24, 11], [9, 13], [0, 9]], false, 1.4).c('o').cv([[13, -21], [6, -34], [-5, -39]], false, 1.5).cv([[21, -23], [17, -37], [8, -44]], false, 1.5).cv([[56, -5], [63, 2], [60, 10], [66, 14]], false, .9).cv([[40, 11], [44, 20], [38, 26]], false, .9).cv([[30, 12], [32, 21], [26, 27]], false, .9).c('k').pl([[38, -3.4], [40.5, 1], [43, -3.6]], false, .8).pl([[46, -4], [48, 0], [50.5, -4.6]], false, .8).o(26, -13, 5, 1).dot(27.5, -13, 2.2).dot(53, -11.5, 1.1); }, -.16 * sin((322 - 90) / 120 * TAU - t / 4 * TAU)); p.c('k'); },
        length: p => { p.c('b').dash(90, 40, 90, 62, 6).dash(210, 40, 210, 62, 6).a(92, 46, 208, 46, { both: 1, h: 8, w: 1 }).t('6.00 m', 150, 35, { a: 'center', s: 17 }).c('k'); } },
      steps: [
        { say: 'In a dragon dance, waves run along the body of the dragon. How fast do they run?', draw: ['street', 'dancers', 'dragon'] },
        { say: 'Every dancer moves a pole up and down, once every 4 seconds. From crest to crest, it is 6 meters.', given: ['"up and down:" 4.00 s', '"crest to crest:" 6.00 m'], draw: 'length' },
        { say: 'The speed of a wave is its frequency, times its wavelength.', w: 'v = f #l', c: 'b', fine: 'No, that line is right. In every second, f waves pass by, and each one is lambda long.' },
        { say: 'Up and down in 4 seconds. So the frequency is 4 hertz.', w: 'f = 4.00 Hz' }
      ],
      after: [
        { say: '4 times 6 is 24. So the waves run at 24 meters per second.', box: 'v = (4.00 Hz)(6.00 m) = 24.0 m/s' },
        { say: 'That is about 54 miles per hour. And the dancers look so relaxed.', note: '"about 54 mi/h"' }
      ],
      hint: 'How many times does one pole go up and down in a single second?',
      caught: 'I admit it. This line is wrong.',
      fix: [
        ['f = [1 | 4.00 s]', 'Right. 4 seconds is the time for one wave. The frequency is the number of waves in one second.'],
        ['f = 4.00 s', 'That is a time, not a frequency. Look at the unit.'],
        ['f = [1 | 6.00 m]', '6 meters is the length of a wave. For the frequency, you need its time.']
      ],
      right: [
        { say: '1 divided by 4 is 0.25. So it is a quarter of a wave in every second.', w: 'f = [1 | T] = [1 | 4.00 s] = 0.250 Hz' },
        { say: '0.25 times 6 is 1.5 meters per second. That is about as fast as people walk.', box: 'v = (0.250 Hz)(6.00 m) = 1.50 m/s', face: 'open' },
        { say: 'When something takes 4 seconds, it cannot happen 4 times in one second. A long period means a low frequency.', note: '"long period, low frequency"' }
      ],
      check: ['Period or frequency?', 'The period is the time for one wave. The frequency is the number of waves in one second. Each is 1 divided by the other.'],
      tell: { model: 'The 4.00 s is the period, not the frequency. One wave takes that long, so only a quarter of a wave passes in each second, and the frequency is 0.250 Hz. I would look at the unit, because seconds are a time and never a frequency.',
        keys: ['The 4.00 s is the period, and the frequency is 1 divided by it', 'A way to notice it, for example looking at the unit, seconds or hertz'] } },

    { id: 'frogs', level: 2, title: 'Two frogs at the pond',
      ask: 'A frog croaks at a pond, and you measure 70.0 dB. Then a second frog joins in. It is equally loud and equally far away from you. What do you measure now?',
      sketch: { w: 400, h: 206, still: .6, pond: p => { p.c('b').cv([[34, 160], [20, 170], [80, 191], [200, 198], [320, 191], [380, 170], [366, 160]], false, 1.2).cv([[132, 147], [150, 145], [168, 144]], false, 1.2).cv([[232, 144], [250, 145], [268, 147]], false, 1.2).c('g').arc(84, 166, 47, -.4, PI + .4, 1.2, 9).arc(316, 166, 47, -.4, PI + .4, 1.2, 9).c('k').l(170, 146, 190, 146, 1.6).l(213, 146, 230, 146, 1.6).l(170, 146, 164, 178, 1.2).l(230, 146, 236, 178, 1.2).l(164, 178, 236, 178, 1.6).l(187, 147, 184, 178, .8).l(218, 147, 221, 178, .8).c('g'); [[20, 0], [28, 1], [374, 1], [384, 0]].forEach(([x, k]) => { p.cv([[x, 162], [x + 2, 128], [x + (k ? -3 : 6), 98]], false, 1); if (k) p.c('o').el(x - 3, 90, 3, 10, 1.6).c('g'); }); p.c('s').arc(334, 34, 15, .95, 5.3, 1.1).arc(341, 31, 12.4, 1.45, 4.7, 1).dot(60, 30, 1.3).dot(118, 52, 1.3).dot(150, 22, 1.3).dot(262, 26, 1.3).dot(292, 58, 1.3).c('k'); },
        ripples: (p, t) => { p.c('b'); [0, .5].forEach(o => { const u = (t * .3 + o) % 1; p.arc(144, 172, 5 + 13 * u, .3, 1.5, .7, 2 + 5 * u).arc(256, 172, 5 + 13 * u, PI - 1.5, PI - .3, .7, 2 + 5 * u); }); p.c('k'); },
        frogs: (p, t) => { const k = Math.max(0, sin(t * 2.6)), q = Math.max(0, sin(t * 2.6 + .7)); p.at(84, 164, z => frog(z, k)).at(316, 164, z => frog(z, q)); p.c('v'); [[84, k, 1], [316, q, -1]].forEach(([x, v, s]) => { if (v > .3) [0, 1].forEach(i => { if (v > .3 + .3 * i) p.arc(x + s * 8, 142, 40 + 13 * i, s > 0 ? -.75 : PI - .5, s > 0 ? .5 : PI + .75, 1.1); }); }); p.c('k'); },
        who: p => { p.man(200, 162, 104, { arms: [-24, 62] }).c('k').at(229, 90, z => z.r4(-7, -15, 14, 24, 1.2).l(0, -15, 0, -21, 1.4).dot(0, -23, 2.6).c('g').r4(-4, -11, 8, 7, .8).c('k'), .15); },
        names: p => { p.c('g').t('70.0 dB', 84, 108, { a: 'center', s: 18 }).t('70.0 dB', 316, 108, { a: 'center', s: 18 }).c('k'); } },
      steps: [
        { say: 'A frog croaks at a pond. Then a second frog joins in. How loud is it now?', draw: ['pond', 'ripples', 'who', 'frogs'] },
        { say: 'One frog alone is 70 decibels. The second one is equally loud, and equally far away.', given: ['"one frog:" #b_1 = 70.0 dB', '"now: two equal frogs"'], draw: 'names' },
        { say: 'Now there are two frogs. So I add their levels.', w: '#b_2 = #b_1 + #b_1', c: 'b' }
      ],
      after: [
        { say: 'That fits. Two frogs bring twice the sound energy, so the intensity is twice as big.', w: 'I_2 = 2 I_1', c: 'b', fine: 'No, that line is right. The energy of the two frogs adds up.' },
        { say: '70 plus 70 is 140 decibels.', box: '#b_2 = 70.0 dB + 70.0 dB = 140 dB' },
        { say: 'That is as loud as a jet that takes off next to me. What a peaceful evening.', note: '"as loud as a jet"' }
      ],
      hint: 'What adds up when two frogs croak, the energy or the decibels?',
      caught: 'My pen was faster than my head. You are right.',
      fix: [
        ['#b_2 = #b_1 + 3.0 dB', 'Right. Twice the energy is always 3 decibels more.'],
        ['#b_2 = #b_1', 'Then the meter would not notice the second frog. But now twice as much energy arrives.'],
        ['#b_2 = #b_1 + 10.0 dB', '10 decibels more is ten times the energy. For that, you need ten frogs.']
      ],
      right: [
        { say: 'Where do the 3 decibels come from? The logarithm of 2 is 0.3. Times 10, that is 3.', w: '10 log 2 = 3.0 dB' },
        { say: 'So with two frogs, I measure 73 decibels.', box: '#b_2 = 70.0 dB + 3.0 dB = 73.0 dB', face: 'open' },
        { say: 'Every 10 decibels more is ten times the energy. So for 140 decibels, I would need ten million frogs.', note: '"140 dB: ten million frogs"' }
      ],
      check: ['Decibels do not add up', 'The energy of different sounds adds up. Their decibels do not. Twice the energy is 3 decibels more.'],
      tell: { model: 'The decibels of two sounds cannot be added. The second frog doubles the sound energy, and that is only 3 decibels more, not 70. I would ask whether my answer can be true, because two frogs are not as loud as a jet.',
        keys: ['The energy adds up, not the decibels, so it is only 3 decibels more', 'A way to notice it, for example asking whether two frogs can be that loud'] } },

    { id: 'gorilla', level: 2, title: 'The gorilla on the vine',
      ask: 'A chimp with a mass of 40.0 kg swings on a vine. One small swing, there and back, takes 3.00 s. Then a gorilla with a mass of 160 kg takes the same vine. Both hang equally far below the branch. How long does one small swing of the gorilla take?',
      sketch: { w: 400, h: 214, still: .55, jungle: p => { p.l(8, 206, 392, 206, 1.5).cv([[30, 206], [40, 150], [36, 90], [22, 40], [16, 8]], false, 1.5).cv([[74, 206], [64, 150], [66, 90], [72, 52], [104, 34], [190, 27], [290, 24], [388, 26]], false, 1.5).cv([[60, 8], [78, 24], [130, 17], [220, 11], [388, 13]], false, 1.5).c('g'); [[110, 34], [250, 25], [330, 24], [372, 25]].forEach(([x, y], i) => { p.cv([[x, y], [x - 12, y + 10], [x - 10, y + 24 + 4 * (i % 2)], [x + 2, y + 12], [x, y]], false, .9).l(x, y, x - 8, y + 19, .6); }); [[96, 206], [110, 206], [384, 206]].forEach(([x, y]) => p.cv([[x, y], [x - 7, y - 12], [x - 12, y - 16]], false, .9).cv([[x, y], [x, y - 14], [x + 2, y - 21]], false, .9).cv([[x, y], [x + 7, y - 11], [x + 12, y - 14]], false, .9)); p.c('k'); },
        swing: (p, t) => { const a = .3 * cos(t / 3 * TAU + .4); p.at(180, 27, z => { z.c('g').cv([[0, 0], [1.6, 26], [-1.4, 50], [0, 72], [1, 80]], false, 1.4).cv([[-1, 34], [-9, 31], [-13, 37], [-4, 39], [-1, 34]], false, .8).c('k').at(0, 70, chimp); z.c('k'); }, a); },
        gorilla: (p, t) => { p.at(318, 204, z => gorilla(z, .09 * sin(t / 3 * TAU + .4 - PI / 2))); } },
      steps: [
        { say: 'A chimp swings on a vine. Then a gorilla takes the same vine. How long does one swing take now?', draw: ['jungle', 'swing', 'gorilla'] },
        { say: 'The chimp has a mass of 40 kilograms, and one swing takes 3 seconds, there and back. The gorilla has a mass of 160 kilograms.', given: ['"chimp:" m_1 = 40.0 kg', 'T_1 = 3.00 s', '"gorilla:" m_2 = 160 kg'] },
        { say: 'So the gorilla has four times the mass of the chimp.', w: '[m_2 | m_1] = [160 kg | 40.0 kg] = 4.00', fine: 'No, that line is right. 4 times 40 is 160.' },
        { say: 'This is the rule for things that go back and forth. More mass takes more time.', w: 'T = 2 #p sqrt{[m | k]}', c: 'b' }
      ],
      after: [
        { say: 'Four times the mass, and the square root of 4 is 2. So it takes twice as long, 6 seconds.', box: 'T_2 = sqrt{4.00} * 3.00 s = 6.00 s' },
        { say: 'The gorilla swings in slow motion. It looks very elegant.', note: '"in slow motion"' }
      ],
      hint: 'What do you see in this picture, a spring or a pendulum?',
      caught: 'You would be a good teacher. This is the line.',
      fix: [
        ['T = 2 #p sqrt{[L | g]}', 'Right. Whoever hangs from a vine is a pendulum, and for a pendulum, the length counts.'],
        ['T = 2 #p sqrt{[g | L]}', 'That is upside down. Then a swing on a longer vine would take less time.'],
        ['T = 2 #p sqrt{[m | g]}', 'There is no length in it. Then a long vine and a short vine would swing equally fast.']
      ],
      right: [
        { say: 'There is no mass in this rule. And for both of them, the length is the same.', w: 'T = 2 #p sqrt{[L | g]}', c: 'b' },
        { say: 'So one swing takes 3 seconds, for the chimp and for the gorilla.', box: 'T_2 = T_1 = 3.00 s', face: 'open' },
        { say: 'The Earth pulls four times as hard on the gorilla, but it also has to move four times the mass. That evens out. A spring cannot do that.', note: '"spring: the mass counts, pendulum: the length"' }
      ],
      check: ['Which rule fits the picture?', 'Before you use a formula, ask what it was made for. A mass on a spring and a pendulum have different rules.'],
      tell: { model: 'The professor used the rule for a spring. But the gorilla on the vine is a pendulum, so the length counts, not the mass. In my own work, I would ask what each letter means, because without a spring, there is no *k*.',
        keys: ['The gorilla on the vine is a pendulum, so the mass does not count', 'A way to notice it, for example asking whether there is a spring at all'] } },

    { id: 'truck', level: 3, title: 'The ice cream truck leaves',
      ask: 'An ice cream truck drives away from you at 20.0 m/s and plays its song. One note of the song has a frequency of 440 Hz. The speed of sound is 343 m/s. What frequency do you hear for this note?',
      sketch: (() => {
        const X = t => 214 + 48 * loop(t, 6, .8), note = (p, x, y, s) => p.dot(x, y, 3).l(x + 3, y, x + 3, y - 13, 1).cv([[x + 3, y - 13], [x + 9, y - 10], [x + 8, y - 5]], false, 1);
        return { w: 400, h: 210, still: 2.4, road: p => { p.ground(8, 392, 192).c('s'); [[60, 44, 62], [340, 36, 74]].forEach(q => p.cloud(...q)); p.c('k'); },
          kid: (p, t) => { p.man(44, 191, 78, { arms: [-128 - 10 * sin(t * 5), 122 + 10 * sin(t * 5 + 1)] }); },
          dog: (p, t) => { p.at(92, 191, z => { z.c('o').cv([[-22, -16], [-10, -19], [8, -18], [16, -24], [20, -33], [31, -33], [40, -26], [38, -22], [27, -20], [22, -10], [12, -7], [-14, -7], [-22, -16]], false, 1.2).cv([[21, -33], [15, -31], [14, -22], [19, -21]], false, 1.2).l(-16, -8, -18, 0, 1.2).l(-11, -7, -11, 0, 1.2).l(12, -7, 11, 0, 1.2).l(17, -8, 19, 0, 1.2).at(-22, -16, q => q.cv([[0, 0], [-7, -7], [-8, -16]], false, 1.4), .5 * sin(t * 9)).c('k').dot(29, -28, 1.4).dot(40, -26, 2); }); },
          truck: (p, t) => { p.at(X(t), 191, z => { const a = (X(t) - 214) / 11; z.pl([[-66, -14], [-66, -78], [26, -78], [26, -14]], false, 1.4).cv([[26, -66], [44, -64], [56, -44], [68, -38], [70, -14]], false, 1.4).l(-66, -14, -52, -14, 1.4).l(-28, -14, 32, -14, 1.4).l(56, -14, 70, -14, 1.4).pl([[31, -60], [42, -58], [51, -42], [31, -42]], true, .9).r4(-52, -58, 50, 24, 1).c('r').pl([[-56, -60], [2, -60], [6, -50], [-60, -50]], true, 1); [-44, -32, -20, -8].forEach(x => z.l(x, -60, x - 1, -50, .8)); z.c('k'); [-40, 44].forEach(x => { z.o(x, -11, 11, 1.4); [0, PI / 2].forEach(b => z.l(x - 7 * cos(a + b), -11 - 7 * sin(a + b), x + 7 * cos(a + b), -11 + 7 * sin(a + b), .7)); }); z.c('o').pl([[-8, -79], [2, -108], [-18, -108]], true, 1.2).l(-13, -98, -4, -87, .6).l(-3, -98, -11, -89, .6).c('r').cv([[-19, -108], [-20, -118], [-8, -127], [4, -118], [3, -108]], false, 1.3).dot(-8, -129, 2.6).c('v').r4(-54, -90, 8, 11, 1.1).pl([[-54, -88], [-64, -95], [-64, -75], [-54, -82]], false, 1.2).c('k'); }).c('v'); const u = (t * .45) % 1, v = (t * .45 + .5) % 1; note(p, X(t) - 76 - 44 * u, 92 - 30 * u); note(p, X(t) - 76 - 44 * v, 92 - 30 * v); p.c('k'); },
          names: (p, t) => { p.c('b').a(X(t) + 18, 100, X(t) + 66, 100, { w: 1.5 }).t('20.0 m/s', X(t) + 46, 85, { a: 'center', s: 17 }).c('k'); },
          waves: (p, t) => { const x = X(t); p.c('r').wave(x - 144, x - 68, 107, 5, 25, t * 5, 1.2).wave(x + 78, x + 126, 130, 5, 12, -t * 5, 1.2).c('k'); } };
      })(),
      steps: [
        { say: 'The ice cream truck is in a hurry, but it still plays its song. Which note do you hear?', draw: ['road', 'kid', 'dog', 'truck'] },
        { say: 'The truck plays a note of 440 hertz and drives away from you at 20 meters per second. Sound travels at 343 meters per second.', given: ['f_s = 440 Hz', 'v_s = 20.0 m/s', 'v = 343 m/s'], draw: 'names' },
        { say: 'First, a parked truck. Each of its waves is 78 centimeters long.', w: '"at rest:" #l = [v | f_s] = [343 m/s | 440 Hz] = 0.780 m', fine: 'No, that line is right. It is only for a truck at rest.' },
        { say: 'But the truck moves. Then the frequency changes, and this is the rule. Plus or minus depends on the direction.', w: 'f = f_s [v | v +- v_s]', c: 'b', fine: 'No, that line is right. It is the rule for a source that moves.' },
        { say: 'The truck drives away. So I take its speed away.', w: 'v - v_s = 343 m/s - 20.0 m/s = 323 m/s' }
      ],
      after: [
        { say: '440 times 343, divided by 323, is 467 hertz.', box: 'f = (440 Hz) [343 m/s | 323 m/s] = 467 Hz' },
        { say: 'So the note gets higher when the truck leaves. It must be happy to go.', note: '"a happy truck"' }
      ],
      hint: 'An ambulance drives past you. What does the note of its siren do then?',
      caught: 'I was so proud of that line. But you are right.',
      fix: [
        ['v + v_s = 343 m/s + 20.0 m/s', 'Right. Each wave starts a little farther away from you than the one before. So the waves get longer.'],
        ['v = 343 m/s', 'That is right for a truck that stands still. But this one moves.'],
        ['v_s - v = 20.0 m/s - 343 m/s', 'Then the frequency would be less than zero. No note can do that.']
      ],
      right: [
        { say: '343 plus 20 is 363 meters per second.', w: 'v + v_s = 343 m/s + 20.0 m/s = 363 m/s', draw: 'waves' },
        { say: 'Now it is 416 hertz. So the note is lower than 440, as it should be.', box: 'f = (440 Hz) [343 m/s | 363 m/s] = 416 Hz', face: 'open' },
        { say: 'What comes closer sounds higher, and what drives away sounds lower. If you know that first, plus or minus is no longer a guess.', note: '"comes closer: higher, drives away: lower"' }
      ],
      check: ['Higher or lower?', 'Before you calculate, decide whether the answer has to be bigger or smaller. Then see if it is.'],
      tell: { model: 'The speed of the truck has to be added, not subtracted. When it drives away, the waves are longer, so the note has to be lower. I would think of an ambulance that drives away, and write down \u201chigher\u201d or \u201clower\u201d before I calculate.',
        keys: ['The note is lower when the truck drives away, so the speeds are added', 'A way to notice it, for example deciding between higher and lower first'] } }
  ];
})();
