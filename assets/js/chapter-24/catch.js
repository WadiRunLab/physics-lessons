/* Chapter 24, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const TAU = Math.PI * 2, { sin, cos, PI } = Math;

  /* headphones on a head with its middle at x, y */
  const phones = (p, x, y, r, c) => p.c(c).arc(x, y - 1, r + 3, PI + .15, TAU - .15, 1.3).r4(x - r - 5, y - 4, 5, 10, 1.2).r4(x + r, y - 4, 5, 10, 1.2).c('k');
  /* somebody who dances with headphones on, the feet at x, y */
  const dancer = (p, x, y, h, c, t, k) => { const s = sin(t * 4.2 + k), b = 3.4 * Math.abs(sin(t * 4.2 + k)); p.at(x, y - b, z => { z.man(0, 0, h, { arms: [-102 + 20 * s, 102 + 20 * s], step: .5 + .35 * s }); phones(z, 0, -h * .875, h * .125, c); }, .05 * s); };
  /* a moose that looks to the left, its feet at 0,0, about 128 high. n: how far it nods, e: how far its ear is turned */
  const moose = (p, n, e) => {
    p.c('o').cv([[-39, -58], [-36, -74], [-24, -86], [-8, -80], [14, -76], [36, -73], [46, -62], [45, -47], [34, -40], [8, -37], [-18, -36], [-34, -43], [-39, -58]]).cv([[46, -62], [52, -58], [51, -50]], false, 1.1);
    [[-32, -44, -35, 0], [-22, -37, -21, 0], [30, -40, 28, 0], [41, -46, 43, 0]].forEach(([a, b, c, d]) => p.l(a, b, c, d - 5).l(a + 8, b + 1, c + 7, d - 5).pl([[c - 2, d], [c, d - 6], [c + 7, d - 6], [c + 8, d], [c - 2, d]], false, 1.1));
    p.at(-36, -70, z => { z.cv([[2, -10], [-10, -18], [-20, -22], [-32, -16], [-44, -4], [-53, 4], [-55, 13], [-48, 18], [-38, 15], [-26, 10], [-14, 12], [-2, 16]]).cv([[-24, 11], [-23, 20], [-19, 21], [-18, 12]], false, 1);
      z.c('o').cv([[-14, -20], [-5 + e, -30], [-3 + e, -20], [-9, -16]], false, 1); z.c('k').cv([[-22, -22], [-30, -32], [-46, -34], [-54, -42], [-44, -43], [-50, -54], [-37, -48], [-36, -59], [-27, -48], [-22, -36], [-19, -23]], false, 1.2).cv([[-17, -22], [-15, -35], [-8, -46], [2, -56], [3, -46], [14, -51], [9, -41], [19, -40], [8, -32], [-6, -30], [-14, -21]], false, 1.2); z.dot(-28, -9, 2.1).dot(-50, 6, 1.5).cv([[-49, 13], [-42, 12], [-37, 9]], false, .9); }, n);
    p.c('k');
  };
  /* a hedgehog that sits and looks to the right, at 0,0 on the ground, about 48 high */
  const hedgehog = (p, b) => {
    p.c('k'); for (let i = 0; i < 11; i++) { const a = PI * .98 + i * PI * .068, r = 27 + 3 * (i % 2); p.l(24 * cos(a), -18 + 24 * sin(a), r * 1.2 * cos(a - .12), -18 + r * 1.2 * sin(a - .12), 1.1); } for (let i = 0; i < 7; i++) { const a = PI * 1.02 + i * PI * .09; p.l(15 * cos(a), -17 + 15 * sin(a), 20 * cos(a - .1), -17 + 20 * sin(a - .1), .8); }
    p.c('o').cv([[8, -42], [15, -38], [20, -32], [28, -28], [31, -25], [27, -22], [20, -21], [14, -17], [16, -8], [12, -1], [-6, 0], [-19, -2], [-25, -10], [-24, -19]]).cv([[14, -16], [22, -14], [28, -16]], false, 1.1).el(16, -1.5, 6, 2.6, 1).cv([[7, -41], [3, -36], [7, -32]], false, .9).c('k').dot(31, -26, 2.3).cv([[25, -23], [21, -22.4], [18, -24]], false, .8);
    if (b) p.l(14, -30, 19, -30, 1); else p.dot(17, -30, 1.7); p.o(17, -30, 4.6, .9).l(12.6, -31, 6, -34, .8);
  };
  /* a firefly, its light at 0,0. t: its wings */
  const firefly = (p, t, k) => {
    const s = k || 1, w = .35 * sin(t * 30); p.c('o').dot(0, 0, 4.2 * s); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2; p.l(8 * s * cos(a), 8 * s * sin(a), 13 * s * cos(a), 13 * s * sin(a), .8); }
    p.c('k').cv([[3 * s, -3 * s], [8 * s, -7 * s], [14 * s, -8 * s], [15 * s, -4 * s], [9 * s, -1 * s], [3 * s, 2 * s]], false, 1).o(18 * s, -8 * s, 3.8 * s, 1).dot(19.4 * s, -8.6 * s, 1.1).l(19 * s, -12 * s, 22 * s, -17 * s, .7).l(17 * s, -12 * s, 18 * s, -18 * s, .7); p.at(9 * s, -7 * s, z => z.c('b').el(-3 * s, -8 * s, 4 * s, 8 * s, .8).el(5 * s, -8 * s, 3.4 * s, 7 * s, .8).c('k'), w);
  };
  /* an owl from the front, its feet at 0,0, about 68 high. look: where its eyes go, blink, tilt: its head */
  const owl = (p, look, blink, tilt) => {
    p.c('o').cv([[-17, -30], [-21, -16], [-16, -4], [0, -1], [16, -4], [21, -16], [17, -30]]).cv([[-17, -28], [-25, -18], [-22, -6], [-15, -8]], false, .9).cv([[17, -28], [25, -18], [22, -6], [15, -8]], false, .9); [[-7, -21], [0, -21], [7, -21], [-4, -14], [4, -14]].forEach(([x, y]) => p.cv([[x - 3, y], [x, y + 3], [x + 3, y]], false, .7)); [-7, 7].forEach(x => p.cv([[x - 4, 1.5], [x - 3, -3], [x, -.6], [x + 3, -3], [x + 4, 1.5]], false, 1));
    p.at(0, -40, z => { z.cv([[-18, 10], [-22, -4], [-21, -23], [-12, -16], [0, -18], [12, -16], [21, -23], [22, -4], [18, 10], [0, 15], [-18, 10]]); [-9.2, 9.2].forEach(x => { z.c('k').o(x, -3, 8.4, 1); if (blink) z.cv([[x - 6, -3], [x, -.4], [x + 6, -3]], false, 1.1); else z.dot(x + look[0] * 1.8, -3 + look[1] * 1.8, 5.2); }); z.c('o').pl([[-3, 4], [3, 4], [0, 10]], true, 1).c('k'); }, tilt || 0);
  };
  const star = (p, x, y, r) => { for (let i = 0; i < 3; i++) { const a = i * PI / 3 + .3; p.l(x - r * cos(a), y - r * sin(a), x + r * cos(a), y + r * sin(a), .6); } };
  const note = (p, x, y, k) => p.el(x, y, 3.4 * k, 2.6 * k, 1).dot(x, y, 2 * k).l(x + 3.2 * k, y, x + 3.8 * k, y - 13 * k, .9).cv([[x + 3.8 * k, y - 13 * k], [x + 8 * k, y - 10 * k], [x + 8 * k, y - 6 * k]], false, .9);
  /* the place of the firefly: u = 0 is 0.2 m from the book, u = 1 is 1 m (260 px are 1 m, the book is at 88, 162) */
  const fly = u => { const r = 260 * (.2 + .8 * u), a = .72 - .55 * Math.min(1, u * 1.3); return [88 + r * cos(a), 162 - r * sin(a)]; };

  L.catches['chapter-24'] = [
    { id: 'disco', level: 1, title: 'The silent disco',
      ask: 'At a silent disco, everybody dances with headphones on. The DJ sends the music to them with a radio wave of 2.40 GHz. You dance 20.0 m away from the DJ. How many waves are between the two of you? (*c* = 3.00 \u00d7 10^{8} m/s)',
      sketch: { w: 400, h: 226, still: .35,
        room: p => { p.l(8, 188, 392, 188, 1.4).l(232, 6, 232, 20, .8).c('v').o(232, 37, 17, 1.2).el(232, 37, 7, 17, .6).l(216, 31, 248, 31, .6).l(215, 40, 249, 40, .6).l(220, 49, 244, 49, .6).c('k'); p.r4(12, 136, 80, 52, 1.4).el(34, 131, 14, 4, 1.1).el(70, 131, 14, 4, 1.1).t('"DJ"', 52, 163, { a: 'center', s: 22 }); },
        dj: (p, t) => { const s = sin(t * 4.2), y = 1.6 * s; p.o(52, 78 + y, 13).dot(48.5, 76 + y, 1.5).dot(56, 76 + y, 1.5).arc(52, 80 + y, 6, .5, PI - .5, .8).l(52, 91 + y, 52, 126).cv([[52, 100 + y], [40, 112 + y], [34 + 2 * s, 128]]).cv([[52, 100 + y], [65, 112 + y], [70 - 2 * s, 128]]); phones(p, 52, 78 + y, 13, 'r'); },
        antenna: (p, t) => { p.l(98, 188, 98, 112, 1.5).dot(98, 110, 3.4).c('b'); for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; p.arc(98, 110, 11 + 27 * u, -.62, .62, .95); } p.c('k'); },
        crowd: (p, t) => { dancer(p, 186, 188, 94, 'g', t, 0); dancer(p, 260, 188, 84, 'v', t, 2.1); dancer(p, 340, 188, 98, 'b', t, 1); p.c('v'); [[196, 26], [268, 20], [280, 58], [186, 60], [312, 34], [152, 34]].forEach(([x, y], i) => { if (sin(t * 3 + i * 1.9) > -.2) star(p, x, y, 4); }); p.c('k'); },
        names: p => { p.c('g').dim(98, 202, 340, 202, '20.0 m', { s: 18 }).c('k').t('"you"', 376, 164, { a: 'center', s: 18 }); } },
      steps: [
        { say: 'At a silent disco, everybody dances with headphones on. The DJ sends the music with a radio wave. How many waves are on the way to you?', draw: ['room', 'dj', 'antenna', 'crowd'] },
        { say: 'What do we know? The wave has a frequency of 2.4 gigahertz. You are 20 meters away. And a radio wave travels at the speed of light.', given: ['f = 2.40 GHz', 'd = 20.0 m', 'c = 3.00 * 10^8 m/s'], draw: 'names' },
        { say: 'Giga means a billion. So the frequency is 2.4 times 10 to the 9 hertz.', w: 'f = 2.40 GHz = 2.40 * 10^9 Hz', fine: 'No, that line is right. A gigahertz is a billion hertz.' },
        { say: 'Now lambda, the length of one wave. I divide the frequency by the speed of light, and that is 8 meters.', w: '#l = [f | c] = [2.40 * 10^9 Hz | 3.00 * 10^8 m/s] = 8.00 m' }
      ],
      after: [
        { say: 'How many of them fit into 20 meters? 20 divided by 8 is 2.5.', box: 'N = [20.0 m | 8.00 m] = 2.50' },
        { say: 'Two and a half waves between the DJ and you. It must be a slow song.', note: '"two and a half waves"' }
      ],
      hint: 'Read the units in every line. Do they fit?',
      caught: 'That is the line. I should have checked it.',
      fix: [
        ['#l = [c | f]', 'Right. Meters per second, divided by hertz, is meters.'],
        ['#l = f c', 'Then a higher frequency would mean a longer wave. It is the other way around.'],
        ['#l = [c | 4 f]', 'That is a quarter of a wave. It is good for an antenna, but here I need the whole wave.']
      ],
      right: [
        { say: 'The speed of light, divided by the frequency, is 0.125 meters. That is an eighth of a meter.', w: '#l = [3.00 * 10^8 m/s | 2.40 * 10^9 Hz] = 0.125 m' },
        { say: 'So 8 waves fit into every meter. In 20 meters, that is 160 waves.', box: 'N = [20.0 m | 0.125 m] = 160', face: 'open' },
        { say: 'Behind my wrong 8, I wrote meters, because I wanted meters. The units on the board said something else.', note: '"let the units decide"' }
      ],
      check: ['Let the units do the work', 'Put the units into your formula, too. If they do not fit, the formula cannot be right.'],
      tell: { model: 'The professor divided the frequency by the speed. But the wavelength is the speed divided by the frequency, because a higher frequency means shorter waves. I would put the units into the formula and see whether meters come out.',
        keys: ['The wavelength is the speed divided by the frequency, not the other way around', 'A way to notice it, for example checking whether the units give meters'] } },

    { id: 'moose', level: 2, title: 'The moose and the radio',
      ask: 'A small radio station sends with a power of 50.0 W. At a lake in the woods, its wave has an electric field of only 0.500 mV/m. A moose at the lake wants to hear the show, but its radio needs 2.00 mV/m. The station stays where it is, and so does the moose. How much power does the station need?',
      sketch: { w: 400, h: 214, still: .6,
        land: p => { p.cv([[8, 160], [30, 146], [52, 142], [76, 152], [100, 176], [124, 189]], false, 1.3).l(124, 189, 146, 191, 1.2).l(200, 190, 392, 190, 1.4); p.pl([[38, 144], [48, 66], [58, 143]], false, 1.2).l(41, 122, 55, 122, .8).l(43, 104, 53, 104, .8).l(45, 88, 51, 88, .8).l(41, 122, 53, 104, .7).l(43, 104, 51, 88, .7).l(48, 66, 48, 52, 1.4).dot(48, 51, 3); p.tree(94, 172, 48).tree(134, 190, 76).tree(112, 183, 58); p.c('g'); [214, 256, 318, 346, 384].forEach((x, i) => p.l(x, 190, x - 3, 183, .8).l(x + 3, 190, x + 5, 182 - i % 2 * 2, .8)); p.c('k'); },
        waves: (p, t) => { p.c('b'); for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1, r = 10 + 31 * u; p.arc(48, 51, r, -.5, .5, .9).arc(48, 51, r, PI - .5, PI + .5, .9); } p.wave(146, 200, 194, 1.7, 22, -t * 1.6, 1).wave(152, 194, 202, 1.4, 20, -t * 1.3, .7).c('k'); },
        guest: (p, t) => { p.at(322, 190, z => moose(z, .035 + .05 * sin(t * 1.6), 2.4 * Math.max(0, sin(t * 2.3)) ** 6)); p.r4(214, 172, 26, 18, 1.1).el(227, 172, 13, 3, .8); p.c('r').r4(209, 144, 36, 25, 1.3).o(219, 157, 6.4, 1).l(230, 151, 241, 151, 1).l(230, 156, 241, 156, .8).o(236, 163, 2.6, .9).l(215, 144, 204, 112, 1).c('k'); },
        names: p => { p.t('50.0 W', 52, 172, { a: 'center', s: 18 }).c('b').t('E', 188, 158, { a: 'center' }).a(174, 180, 174, 136, { w: 1.2, h: 9, both: 1 }).c('k'); },
        music: (p, t) => { p.c('v'); for (let i = 0; i < 3; i++) { const u = (t * .32 + i / 3) % 1; note(p, 202 - 18 * u + 3 * sin(u * 9), 104 - 62 * u, .95); } p.c('k'); } },
      steps: [
        { say: 'A moose wants to hear a radio show. But at its lake, the electric field of the wave is too weak. How much power does the station need?', draw: ['land', 'waves', 'guest'] },
        { say: 'With 50 watts, the field at the lake is 0.5 millivolts per meter. But the radio of the moose needs 2.', given: ['P_1 = 50.0 W', 'E_1 = 0.500 mV/m', 'E_2 = 2.00 mV/m'], draw: 'names' },
        { say: 'The field comes from the power of the station. More power, more field. So the two grow in step.', w: '[P_2 | P_1] = [E_2 | E_1]', c: 'b' }
      ],
      after: [
        { say: 'The field has to be 4 times as strong.', w: '[E_2 | E_1] = [2.00 mV/m | 0.500 mV/m] = 4.00', fine: 'No, that line is right. 4 times 0.5 is 2.' },
        { say: 'So the station needs 4 times the power. That is 200 watts.', box: 'P_2 = (4.00)(50.0 W) = 200 W' },
        { say: 'That is two old light bulbs of 100 watts each. The moose should be worth it.', note: '"two light bulbs, for a moose"' }
      ],
      hint: 'How does the intensity of a wave depend on its electric field?',
      caught: 'I can see that you studied. That line is wrong.',
      fix: [
        ['[P_2 | P_1] = [E_2^2 | E_1^2]', 'Right. The power goes with the intensity, and the intensity goes with the square of the field.'],
        ['[P_2 | P_1] = sqrt{[E_2 | E_1]}', 'There is a square in this rule. But you put it on the wrong side.'],
        ['[P_2 | P_1] = [E_1 | E_2]', 'That is upside down. Then less power would make a stronger field.']
      ],
      right: [
        { say: 'The field has to be 4 times as strong. So I need 4 squared, and that is 16 times the power.', w: '[P_2 | P_1] = [(2.00 mV/m)^2 | (0.500 mV/m)^2] = 16.0' },
        { say: '16 times 50 is 800 watts. That moose is an expensive listener.', box: 'P_2 = (16.0)(50.0 W) = 800 W', face: 'open', draw: 'music' },
        { say: 'Why a square? A wave has an electric field and a magnetic field. Both have to get 4 times as strong, and 4 times 4 is 16.', note: '"4 times the field: 16 times the power"' }
      ],
      check: ['Is there a square in it?', 'Look at the rule before you say how much something grows. With a square, 4 times as much becomes 16 times as much.'],
      tell: { model: 'The power goes with the square of the electric field, not with the field itself. The magnetic field grows, too, so for 4 times the field, the station needs 4 times 4, or 16 times the power. I would look for a square in the rule before comparing two cases.',
        keys: ['The power goes with the square of the field, so 4 times becomes 16 times', 'A way to notice it, for example looking for a square in the rule first'] } },

    { id: 'firefly', level: 2, title: 'The firefly flies away',
      ask: 'At night, a hedgehog reads a book by the light of a firefly. The firefly shines evenly in all directions. It is 0.200 m away from the book, and there, its light has an intensity of 150 \u00b5W/m^{2}. Then the firefly moves to a distance of 1.00 m and goes on shining as before. How big is the intensity at the book now?',
      sketch: { w: 400, h: 206, still: 2.2,
        night: p => { p.l(8, 184, 392, 184, 1.4).c('g'); [112, 150, 196, 232, 280, 318, 362, 384].forEach((x, i) => p.l(x, 184, x - 3, 176, .8).l(x + 3, 184, x + 5, 175 - i % 3 * 2, .8)); p.c('o').cv([[44, 18], [30, 24], [26, 40], [36, 54], [52, 55], [42, 46], [38, 34], [44, 18]], false, 1.2).c('s'); [[84, 34], [140, 22], [206, 40], [262, 18], [322, 34], [378, 22]].forEach(([x, y]) => star(p, x, y, 3.6)); p.c('k'); },
        reader: (p, t) => { p.at(42, 184, z => hedgehog(z, t % 3.7 > 3.5), .03 * sin(t * 1.1)); p.c('b').cv([[71, 157], [80, 157], [88, 163], [96, 157], [105, 157]], false, 1.5).cv([[71, 157], [73, 165], [80, 165], [88, 171], [96, 165], [103, 165], [105, 157]], false, 1.1).l(88, 163, 88, 171, 1).c('s').cv([[74, 184], [77, 173], [88, 171], [100, 173], [104, 184]], false, 1.1).c('k'); },
        flight: (p, t) => { const u = .5 - .5 * cos(t * .7), [x, y] = fly(u); p.at(x + 1.5 * sin(t * 5), y + 3 * sin(t * 2.7) * u, z => firefly(z, t)); },
        names: p => { const [a, b] = fly(0), [c, d] = fly(1); p.c('g').dash(88, 156, a - 3, b + 8, 8).t('0.200 m', 80, 122, { a: 'center', s: 17 }).dash(98, 160, c - 8, d + 5, 11).t('1.00 m', 236, 154, { a: 'center', s: 17 }).c('k'); },
        swarm: p => { const [x, y] = fly(1); p.c('o'); for (let i = 0; i < 25; i++) { const a = i * 2.4, r = 6.6 * Math.sqrt(i + .5), X = x + 4 + r * cos(a) * 1.15, Y = y - 14 + r * sin(a); p.dot(X, Y, 2.1).l(X - 4, Y, X - 6, Y, .6).l(X + 4, Y, X + 6, Y, .6).l(X, Y - 4, X, Y - 6, .6).l(X, Y + 4, X, Y + 6, .6); } p.c('k'); } },
      steps: [
        { say: 'A hedgehog reads a book by the light of a firefly. Then the firefly moves away. How much light is left at the book?', draw: ['night', 'reader', 'flight'] },
        { say: 'What do we know? At 0.2 meters, the intensity is 150 microwatts per square meter. And now the firefly is 1 meter away.', given: ['r_1 = 0.200 m', 'I_1 = 150 #mW/m^2', 'r_2 = 1.00 m'], draw: 'names' },
        { say: 'The light goes out in all directions. So the power of the firefly spreads over a sphere around it.', w: 'I = [P | 4 #p r^2]', c: 'b', fine: 'No, that line is right. The area of a sphere is 4 pi r squared.' },
        { say: 'Now the firefly is 5 times as far away.', w: '[r_2 | r_1] = [1.00 m | 0.200 m] = 5.00', fine: 'No, that line is right. 5 times 0.2 is 1.' },
        { say: 'The firefly shines as before. 5 times as far away means a fifth of the light.', w: 'I_2 = [I_1 | 5.00]' }
      ],
      after: [
        { say: '150 divided by 5 is 30. So 30 microwatts per square meter are left.', box: 'I_2 = [150 #mW/m^2 | 5.00] = 30.0 #mW/m^2' },
        { say: 'So 5 fireflies over there are as good as one that is close. That can be arranged.', note: '"5 fireflies will do"' }
      ],
      hint: 'On its way, does the light spread only to the sides?',
      caught: 'All right, you win. This is the line.',
      fix: [
        ['I_2 = [I_1 | 5.00^2]', 'Right. The light spreads to the sides, and also up and down.'],
        ['I_2 = I_1', 'That would be a laser beam. The light of a firefly spreads.'],
        ['I_2 = [I_1 | 4 #p (5.00)^2]', 'The square is right. But 4 pi is in the area of both spheres. So it cancels.']
      ],
      right: [
        { say: '5 times as wide, and 5 times as high. The light has to cover 25 times the area.', w: '5.00^2 = 25.0' },
        { say: '150 divided by 25 is 6. So only 6 microwatts per square meter are left.', box: 'I_2 = [150 #mW/m^2 | 25.0] = 6.00 #mW/m^2', face: 'open' },
        { say: 'So this hedgehog needs 25 fireflies over there. Let us invite the whole family.', note: '"5 times as far: 25 times the area"', draw: 'swarm' }
      ],
      check: ['Light covers an area', 'Twice as far from a small lamp does not mean half as much light. It covers four times the area, so only a quarter is left.'],
      tell: { model: 'Five times as far does not mean a fifth of the light. It spreads up and down, too, not only to the sides, so it has to cover 25 times the area. When light goes out in all directions, I would ask how big an area it covers.',
        keys: ['The light spreads over 25 times the area, so the intensity is divided by 25', 'A way to notice it, for example asking how big an area the light covers'] } },

    { id: 'owl', level: 3, title: 'The eye of the owl',
      ask: 'An owl looks at the full moon. The moonlight has an intensity of 2.00 \u00d7 10^{\u22123} W/m^{2}. The pupil of the owl is a circle with a radius of 6.00 mm. How much power gets into one eye?',
      sketch: { w: 400, h: 214, still: 1,
        tree: p => { p.cv([[8, 176], [70, 172], [150, 176], [226, 170], [252, 158]], false, 1.4).cv([[8, 188], [80, 183], [160, 187], [230, 181], [252, 158]], false, 1.4).cv([[186, 173], [204, 156], [212, 140]], false, 1.1); p.c('g'); [[212, 140, -.7], [204, 154, .5], [34, 174, -.9], [252, 158, -.3], [170, 186, 2.2]].forEach(([x, y, a]) => p.at(x, y, z => z.cv([[0, 0], [7, -5], [15, 0], [7, 5], [0, 0]], false, 1).l(0, 0, 12, 0, .6), a)); p.c('k'); },
        moon: p => { p.c('o').o(254, 46, 32, 1.4).c('s').o(243, 38, 6, .8).o(262, 56, 7.5, .8).o(266, 32, 4, .8).o(246, 58, 3, .8).c('s'); [[30, 26], [64, 52], [150, 20], [196, 40], [30, 92], [384, 24], [328, 30], [198, 118]].forEach(([x, y]) => star(p, x, y, 3.8)); p.c('k'); },
        bird: (p, t) => { p.at(100, 173, z => owl(z, [.8, -.7], t % 4 > 3.75, .07 * sin(t * .9) + .06), 0, 1.62); },
        light: (p, t) => { p.c('o'); [[218, 52, 0], [220, 63, .16], [226, 73, .08]].forEach(([x, y, q]) => { for (let i = 0; i < 3; i++) { const u = ((t * .4 + i / 3 + q) % 1) * 62; p.l(x - .94 * u, y + .34 * u, x - .94 * (u + 12), y + .34 * (u + 12), .9); } }); p.c('k'); },
        eye: p => { p.c('s').dash(126, 98, 304, 92, 9).dash(124, 120, 304, 176, 9); p.c('k').o(334, 134, 52, 1.5).c('o').o(334, 134, 45, .8).c('s'); for (let i = 0; i < 10; i++) { const y = -28 + i * 6.2, w = Math.sqrt(Math.max(0, 31 * 31 - y * y)); p.l(334 - w, 134 + y + 2, 334 + w, 134 + y - 2, .5); } p.c('k').o(334, 134, 33, 1.6); },
        names: p => { p.dot(334, 134, 3).c('g').l(334, 134, 366, 130, 2).t('r', 349, 119, { a: 'center', s: 26, w: 1.3 }).c('k'); } },
      steps: [
        { say: 'An owl looks at the full moon, with its eyes wide open. How much light gets into one eye, in watts?', draw: ['tree', 'moon', 'bird', 'light', 'eye'] },
        { say: 'The intensity of the moonlight is 2 times 10 to the minus 3 watts per square meter. And the pupil has a radius of 6 millimeters.', given: ['I = 2.00 * 10^{-3} W/m^2', 'r = 6.00 mm'], draw: 'names' },
        { say: 'The power is the intensity, times the area that catches the light.', w: 'P = I A', c: 'b', fine: 'No, that line is right. A wide pupil catches more light than a narrow one.' },
        { say: 'The pupil is a circle. Its area is pi, times the radius squared.', w: 'A = #p r^2', c: 'b', fine: 'No, that line is right. That is the area of a circle.' },
        { say: 'I need meters. A millimeter is a thousandth of a meter.', w: 'r = 6.00 mm = 6.00 * 10^{-3} m', fine: 'No, that line is right. Milli means 10 to the minus 3.' },
        { say: '6 squared is 36, and pi times 36 is 113. So the area is 113 times 10 to the minus 3 square meters.', w: 'A = #p (6.00 * 10^{-3} m)^2 = 113 * 10^{-3} m^2' }
      ],
      after: [
        { say: 'Times the intensity, that is 2.26 times 10 to the minus 4 watts.', box: 'P = (2.00 * 10^{-3} W/m^2)(0.113 m^2) = 2.26 * 10^{-4} W' },
        { say: 'By the way, 0.113 square meters is a large pizza. No wonder that owls see so well at night.', note: '"pupils like pizzas"' }
      ],
      hint: 'Something on this board gets squared. What belongs to it?',
      caught: 'Yes, right there. I could not hide it from you.',
      fix: [
        ['A = #p (36.0 * 10^{-6} m^2)', 'Right. The 10 to the minus 3 gets squared, too.'],
        ['A = #p (12.0 * 10^{-6} m^2)', 'The power of ten is right now. But 6 squared is 6 times 6.'],
        ['A = 2 #p (6.00 * 10^{-3} m)', 'That is the way around the pupil. It is a length, not an area.']
      ],
      right: [
        { say: 'Pi times 36 is 113, as before. But this time, it is 113 millionths of a square meter.', w: 'A = #p (36.0 * 10^{-6} m^2) = 1.13 * 10^{-4} m^2' },
        { say: 'Times the intensity, that is 2.26 times 10 to the minus 7 watts. For an owl, this is enough.', box: 'P = (2.00 * 10^{-3} W/m^2)(1.13 * 10^{-4} m^2) = 2.26 * 10^{-7} W', face: 'open' },
        { say: 'A square millimeter is not a thousandth of a square meter. It is a thousandth of a thousandth, and that is a millionth.', note: '1 mm^2 = 10^{-6} m^2' }
      ],
      check: ['Square all of it', 'A square belongs to the number, to the power of ten and to the unit. Do them one by one, and ask whether the area can be that big.'],
      tell: { model: 'The professor squared the 6.00 but not the 10^{\u22123}. A square millimeter is only a millionth of a square meter, so it has to be 10^{\u22126}. I would ask whether the size makes sense, because 0.113 m^{2} is a large pizza, not a pupil.',
        keys: ['The power of ten has to be squared, too, so it is 10^{\u22126}', 'A way to notice it, for example asking whether a pupil can be that big'] } }
  ];
})();
