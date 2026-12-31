/* Chapter 26, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const PI = Math.PI, TAU = 2 * PI, soft = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, blink = (t, a, b) => t % a > b && t % a < b + .16;

  /* draws f, but only the parts for which keep(x, y) is true: what is behind a lens, or in it */
  const only = (p, keep, f) => { const q = new I.Pen('only'), c = p.k, w = p.th; f(q); q.out.forEach(a => { let s = []; const end = () => { if (s.length > 1) p.c(a.c).w(a.w).add(s); s = []; }; a.p.forEach((b, i) => { const d = i ? a.p[i - 1] : b, n = Math.max(1, Math.ceil(Math.hypot(b[0] - d[0], b[1] - d[1]) / 2)); for (let k = i ? 1 : n; k <= n; k++) { const x = d[0] + (b[0] - d[0]) * k / n, y = d[1] + (b[1] - d[1]) * k / n; if (keep(x, y)) s.push([x, y]); else end(); } }); end(); }); return p.c(c).w(w); };

  /* a clover with n leaves, h tall, its foot at x, y */
  const clover = (p, x, y, h, lean, n, k) => { p.c('g').cv([[x, y], [x + lean * .3, y - h * .5], [x + lean, y - h]], false, .9 * Math.sqrt(k)); for (let i = 0; i < n; i++) p.at(x + lean, y - h, z => z.cv([[0, 0], [3, -3.6], [7.4, -4.6], [9, -1.8], [7.4, 0], [9, 1.8], [7.4, 4.6], [3, 3.6], [0, 0]], false, .8 * Math.sqrt(k)), -PI / 2 + (i + (n === 4 ? .5 : 0)) * TAU / n, k); };
  const FIELD = [[18, 188, 22, 3], [40, 195, 24, -3], [66, 190, 19, 2], [136, 194, 19, -2], [158, 189, 31, -2], [184, 191, 34, 2], [211, 189, 31, -2], [232, 194, 21, 3], [256, 189, 24, -2], [280, 194, 20, 2], [303, 189, 23, -3], [378, 190, 24, 2]];
  /* a magnifying glass that hangs from the hand at x, y. a: angle from straight down */
  const glass = (p, x, y, a, h, r) => p.at(x, y, z => { z.c('o').l(-2, 0, -2, h, 1.3).l(2, 0, 2, h, 1.3).l(-2, 0, 2, 0, 1.3).c('b').o(0, h + r, r, 1.5).c('k'); }, -a);

  /* the Moon with its craters. a: turned, as in the telescope */
  const moon = (p, x, y, r, a, k, near) => p.at(x, y, z => { z.c('o').o(0, 0, r, 1.2 * k); [[-.4, -.3, .24], [.3, -.52, .15], [.42, .06, .27], [-.2, .34, .2], [-.66, .14, .1], [.16, .66, .14], [.02, -.12, .09], [-.5, .6, .08]].concat(near ? [[.66, -.28, .07], [-.12, -.62, .1], [-.68, -.28, .06], [.5, .48, .06], [.1, .28, .05], [.7, .34, .07], [-.1, .8, .06], [-.42, .02, .05], [.02, -.86, .05], [.24, -.24, .05]] : []).forEach(q => z.o(q[0] * r, q[1] * r, q[2] * r, .75 * k)); z.c('k'); }, a);

  L.catches['chapter-26'] = [
    { id: 'grandma', level: 1, title: 'Grandma\u2019s magnifying glass',
      ask: 'Grandma looks for a four-leaf clover. Her old magnifying glass has a power of 2.50 diopters (D). The lens of her new one has a focal length of 20.0 cm. How many times as strong is the new one?',
      sketch: { w: 400, h: 208, still: .3,
        meadow: (p, t) => {
          const a = .4 + .19 * Math.sin(t * .8), X = 163, Y = 90, R = 39, H = 33, x = X + (H + R) * Math.sin(a), y = Y + (H + R) * Math.cos(a), all = (z, k) => { z.c('g').cv([[8, 191], [100, 187], [200, 190], [300, 187], [392, 190]], false, .9 * k); FIELD.forEach(q => clover(z, q[0], q[1], q[2], q[3] + 1.4 * Math.sin(t * 1.1 + q[0] * .03), 3, .95)); };
          only(p, (u, v) => Math.hypot(u - x, v - y) > R, z => all(z, 1)); only(p, (u, v) => Math.hypot(u - x, v - y) < R - 2, z => z.at(-x, -y, s => all(s, 1.2), 0, 2)); glass(p, X, Y, a, H, R);
        },
        grandma: p => {
          p.at(100, 189, z => { only(z, (x, y) => y < -58 || y > -15 || Math.abs(x) > 18, q => q.man(0, 0, 122, { arms: [-45, 75] })); z.c('v').cv([[-5, -62], [-12, -42], [-22, -20], [0, -17], [23, -20], [13, -42], [5, -62]], false, 1.2).c('s').o(-13, -120, 6.5, 1).arc(0, -107, 15.5, PI * .95, PI * 1.75, 1.3).arc(0, -107, 12.5, PI * 1.02, PI * 1.6, .7).c('b').o(-4.6, -109, 4.3, .7).o(5.6, -109, 4.3, .7).l(-.3, -109.5, 1.3, -109.5, .7).c('k'); }, .16, 1.3);
          glass(p, 76, 104, -.55, 22, 22);
        },
        sky: (p, t) => { p.c('s').cloud(318, 42, 84).c('k'); const x = 252 + 36 * Math.sin(t * .5), y = 76 + 12 * Math.sin(t * 1.1), k = .35 + .65 * Math.abs(Math.cos(t * 5)); p.at(x, y, z => { z.c('v'); [-1, 1].forEach(d => z.cv([[0, 0], [d * 9 * k, -11], [d * 14 * k, -5], [d * 9 * k, 1], [d * 10 * k, 8], [d * 4 * k, 9], [0, 0]], false, .9)); z.c('k').l(0, -6, 0, 8, 1.2).l(0, -6, -3, -11, .6).l(0, -6, 3, -11, .6); }, .25 * Math.cos(t * .5)); },
        names: p => { p.c('b').t('"new"', 252, 132, { s: 19 }).t('"old"', 20, 102, { s: 19 }).c('k'); },
        lucky: p => { clover(p, 340, 190, 66, 4, 4, 2.4); p.c('o'); [-1.2, -.6, 0, .6, 1.2].forEach(a => p.l(344 + 34 * Math.sin(a), 124 - 34 * Math.cos(a), 344 + 44 * Math.sin(a), 124 - 44 * Math.cos(a), .9)); p.c('k'); } },
      steps: [
        { say: 'Grandma looks for a four-leaf clover. She has a new magnifying glass. How strong is it, compared with her old one?', draw: ['grandma', 'meadow', 'sky'] },
        { say: 'The old one has a power of 2.5 diopters. The new one has a focal length of 20 centimeters.', given: ['P_{old} = 2.50 D', 'f_{new} = 20.0 cm'], draw: 'names' },
        { say: 'I want to compare the two powers. The power of a lens is 1 divided by its focal length.', w: 'P = [1 | f]', c: 'b', fine: 'No, that line is right. The shorter the focal length, the stronger the lens.' },
        { say: 'The focal length is 20. And 1 divided by 20 is 0.05. So the new one has 0.05 diopters.', w: 'P_{new} = [1 | 20.0 cm] = 0.0500 D' }
      ],
      after: [
        { say: '0.05 divided by 2.5 is 0.02. So the new one is 0.02 times as strong.', box: '[P_{new} | P_{old}] = [0.0500 D | 2.50 D] = 0.0200' },
        { say: 'That is 50 times weaker. Grandma could just as well look through a window.', note: '"50 times weaker"' }
      ],
      hint: 'Look at the units. What is a diopter?',
      caught: 'I can see that you studied. That line is wrong.',
      fix: [
        ['P_{new} = [1 | 0.200 m]', 'Right. A diopter means 1 over a meter. So the centimeters have to become meters first.'],
        ['P_{new} = [1 | 2.00 m]', 'Meters are right. But a meter has a hundred centimeters, not ten.'],
        ['P_{new} = 0.200 D', 'That is the focal length in meters. The power is 1 divided by it.']
      ],
      right: [
        { say: '1 divided by 0.2 is 5. So the new one has 5 diopters.', w: 'P_{new} = [1 | 0.200 m] = 5.00 D' },
        { say: '5 divided by 2.5 is 2. The new one is twice as strong. And look what Grandma has found.', box: '[P_{new} | P_{old}] = [5.00 D | 2.50 D] = 2.00', face: 'open', draw: 'lucky' },
        { say: '0.05 diopters is almost a window. When the power of a lens comes out that small, look for the centimeters.', note: '1 D = 1/m' }
      ],
      check: ['Meters for diopters', 'A diopter is 1 over a meter. So turn every focal length into meters before you divide.'],
      tell: { model: 'A diopter is one over a meter, but the professor divided by centimeters. So 20.0 cm has to become 0.200 m first. When a magnifying glass comes out almost as weak as a window, I would check my units.',
        keys: ['The focal length has to be in meters, because a diopter is one over a meter', 'A way to notice it, for example asking whether a magnifying glass can be that weak'] } },

    { id: 'flea', level: 2, title: 'Zoom in on a flea',
      ask: 'A microscope with a camera shows a flea on a screen, 30.0 times as long as it really is. Then you zoom in, and everything on the screen gets 4.00 times as long. The real flea is 2.00 mm long. How long is it on the screen now?',
      sketch: { w: 400, h: 206, still: 4.6,
        scope: p => {
          p.l(8, 184, 392, 184, 1.4).r4(54, 171, 76, 12).cv([[116, 171], [133, 150], [138, 116], [129, 84], [104, 70]], false, 1.5).l(108, 171, 118, 145, 1.2).r4(80, 54, 24, 60).r4(85, 114, 14, 15).l(66, 142, 124, 142, 1.8).c('b').l(74, 138.5, 110, 138.5, 1.2).c('k').r4(75, 32, 34, 22).c('r').dot(102, 38, 2).c('k').cv([[109, 44], [134, 34], [156, 52], [157, 88], [166, 106], [178, 102]], false, .9);
          p.c('o').dot(92, 135, 2.6).l(89, 136, 87, 138, .6).l(92, 136, 93, 138, .6).l(95, 136, 97, 138, .6).c('k');
        },
        screen: p => { p.r4(178, 18, 214, 144, 1.5).r4(186, 26, 198, 128, .6).l(275, 162, 271, 178, 1.2).l(295, 162, 299, 178, 1.2).l(256, 179, 314, 179, 1.8); },
        flea: (p, t) => {
          const z = t % 9, u = soft((z - 1.2) / 1.6) * soft((8.6 - z) / 1.6), k = .27 * (1 + 3 * u), w = .5 + .75 * u, wag = Math.sin(t * 3) * u;
          p.at(284, 92 - 4 * u, q => { q.c('s').l(-60, 41, 62, 41, .8 * w).c('o').w(w);
            q.cv([[47, -8], [40, -21], [25, -33], [0, -40], [-28, -34], [-46, -14], [-43, 6], [-24, 18], [4, 20], [30, 15], [45, 7], [50, -1], [47, -8]]).cv([[23, -33], [17, -14], [20, 4], [27, 15]], false, .8).cv([[2, -40], [-6, -20], [-6, 0], [0, 20]], false, .7).cv([[-20, -37], [-28, -20], [-28, -2], [-22, 18]], false, .7);
            q.cv([[-10, 15], [-26, -2], [-44, 2], [-50, 10]], false, 1.2).cv([[-50, 10], [-40, 24], [-42, 40], [-52, 41]], false, 1.2).cv([[8, 19], [16, 28], [6, 34], [8, 41], [16, 41]]).cv([[28, 16], [38, 25], [31, 33], [34, 41], [42, 41]]);
            q.cv([[38, -23], [44, -34], [54 + 2 * wag, -40]], false, .8).cv([[33, -28], [35, -40], [44 + 2 * wag, -48]], false, .8).c('k').arc(38, 1, 6, .1, 1.7, .9); if (blink(t, 2.6, 2.2)) q.l(32, -11, 39, -11, 1); else q.o(35.5, -11, 4.6, .8).dot(37, -11, 2.4 * k); q.w(1).c('k'); }, 0, k);
          p.c('s').l(324, 145, 370, 145, .9).c('b').dot(324 + 46 * u, 145, 4).c('k');
        },
        real: p => { p.c('o').t('2.00 mm', 64, 118, { s: 17, a: 'right' }).a(66, 122, 86, 132, { w: .8, h: 7 }).c('k'); } },
      steps: [
        { say: 'This flea has never looked so big. A microscope shows it on a screen, and then you zoom in. How long is it on the screen now?', draw: ['scope', 'screen', 'flea'] },
        { say: 'The microscope enlarges 30 times, and the zoom 4 times. The real flea is 2 millimeters long.', given: ['"microscope:" 30.0 "times"', '"zoom:" 4.00 "times"', '"flea:" 2.00 mm'], draw: 'real' },
        { say: 'First the total magnification. 30 times from the microscope, and another 4 times from the zoom. That is 34 times.', w: 'm = 30.0 + 4.00 = 34.0' }
      ],
      after: [
        { say: 'The size on the screen is the magnification, times the real size.', w: '"size on the screen" = m * "real size"', c: 'b', fine: 'No, that line is right. That is what a magnification means.' },
        { say: '34 times 2 is 68. So on the screen, the flea is 68 millimeters long.', box: '"size on the screen" = 34.0 * 2.00 mm = 68.0 mm' },
        { say: 'Before the zoom, it was 60. So zooming in has added only 8 millimeters. It is a very shy zoom.', note: '"only 8 mm more with the zoom"' }
      ],
      hint: 'How long was the flea on the screen before the zoom? Now zoom in yourself.',
      caught: 'All right, you win. This is the line.',
      fix: [
        ['m = 30.0 * 4.00', 'Right. The zoom enlarges a picture that is already 30 times as long. So I have to multiply.'],
        ['m = 4.00', 'Then the microscope would do nothing at all.'],
        ['m = [30.0 | 4.00]', 'That is what you get when you zoom out.']
      ],
      right: [
        { say: '30 times 4. So the total magnification is 120.', w: 'm = 30.0 * 4.00 = 120' },
        { say: '120 times 2 is 240. Now the flea is 240 millimeters long, as long as a shoe.', box: '"size on the screen" = 120 * 2.00 mm = 240 mm', face: 'open' },
        { say: 'A microscope with an eyepiece works the same way. The eyepiece enlarges a picture that is already enlarged. So you multiply the two numbers.', note: '"one after the other: times"' }
      ],
      check: ['One after the other means times', 'Does the second step enlarge the result of the first one? Then multiply the two numbers. Do not add them.'],
      tell: { model: 'The professor added the two magnifications. But the zoom works on the big picture from the microscope, not on the real flea, so the numbers have to be multiplied. I would work out the size after each step, first 60.0 mm and then 240 mm.',
        keys: ['The zoom enlarges a picture that is already enlarged, so the two numbers are multiplied', 'A way to notice it, for example working out the size after each step'] } },

    { id: 'mouse', level: 2, title: 'Is the Moon made of cheese?',
      ask: 'A mouse wants to know whether the Moon is made of cheese. So it builds a telescope. The objective has a focal length of 0.900 m, and the eyepiece has one of 15.0 mm. How many times does the telescope magnify? Leave out the sign.',
      sketch: { w: 400, h: 212, still: .8,
        night: (p, t) => { p.c('g').l(8, 200, 392, 200, 1.4).c('s'); [[50, 34], [104, 48], [160, 20], [228, 26], [290, 56], [386, 86], [22, 82], [304, 16]].forEach(([x, y], i) => { const r = 3.2 + 1.6 * Math.sin(t * 1.7 + i * 2.1); p.l(x - r, y, x + r, y, .8).l(x, y - r, x, y + r, .8); }); moon(p, 344, 42, 20, 0, 1); },
        mouse: (p, t) => {
          const w = Math.sin(t * 1.6), e = blink(t, 4.4, 2.6) ? 3 : 0;
          p.at(89, 141, z => { z.c('k').cv([[24, 13], [14, -2], [2, -13], [-12, -16], [-25, -8], [-29, 5], [-22, 17], [-5, 21], [11, 18], [24, 13]]).o(-20, -23 - e * .3, 11.5).o(-20, -23 - e * .3, 6.5, .7).cv([[-9, -20], [-6, -31], [4, -33], [9, -25], [5, -12]]).cv([[-23, 17], [-33, 33], [-34, 47], [-24, 57], [-2, 57], [9, 47], [6, 33], [-2, 21]]);
            z.el(-18, 57, 9, 3, 1).el(4, 57, 9, 3, 1).cv([[-33, 50], [-46, 55], [-57, 47], [-64 + 3 * w, 32], [-55 + 6 * w, 20]], false, 1.3).cv([[-8, 32], [6, 40], [20, 36]], false, 1.2).dot(25, 12.5, 3).cv([[17, 17.5], [12, 15.5], [10, 12]], false, .8).l(17, 11, 32, 5, .5).l(17, 12.5, 33, 11, .5).l(17, 14, 31, 18, .5).dot(3, 0, 2.2); });
          /* a piece of cheese for the night, in its paw */
          p.at(114, 175, z => { z.c('o').pl([[-6, 4], [14, 6], [12, -6], [-6, 4]], true, 1.1).pl([[-6, 4], [-6, 10], [13, 12], [14, 6]], false, 1.1).o(6, 1.5, 1.8, .7).dot(2, 8, 1.2).dot(8, 9.4, 1.2).c('k'); });
        },
        scope: p => {
          p.at(180, 106, z => { z.r4(-60, -11, 142, 22, 1.4).r4(82, -14, 9, 28, 1.3).r4(-79, -6, 19, 12, 1.2).r4(-86, -8, 7, 16, 1.2).c('b').cv([[84, -13], [89, 0], [84, 13]], false, 1).c('k'); }, Math.atan2(42 - 106, 344 - 180));
          p.l(184, 118, 146, 200, 1.6).l(184, 118, 190, 200, 1.6).l(184, 118, 226, 200, 1.6).l(164, 160, 206, 160, .7).o(184, 116, 4, 1.2);
        },
        names: p => { p.c('b').t('"objective"', 226, 58, { s: 18, a: 'right' }).l(230, 60, 250, 70, .7).t('"eyepiece"', 104, 76, { s: 18, a: 'center' }).l(108, 87, 105, 124, .7).c('k'); },
        view: p => { p.o(322, 142, 52, 1.6); moon(p, 322, 142, 40, PI, 1.2, 1); } },
      steps: [
        { say: 'This mouse wants to know whether the Moon is made of cheese. So it has built a telescope. How many times does it magnify?', draw: ['night', 'scope', 'mouse'] },
        { say: 'What do we know? The objective is the big lens in front. Its focal length is 0.9 meters. The eyepiece has one of 15 millimeters.', given: ['f_o = 0.900 m', 'f_e = 15.0 mm'], draw: 'names' },
        { say: 'Both lengths need the same unit. 0.9 meters is 900 millimeters.', w: 'f_o = 0.900 m = 900 mm', fine: 'No, that line is right. A meter has a thousand millimeters.' },
        { say: 'The magnification is one focal length, divided by the other. The mouse looks into the eyepiece, so the eyepiece goes on top.', w: 'M = [f_e | f_o]', c: 'b' }
      ],
      after: [
        { say: '15 divided by 900. So the telescope magnifies 0.0167 times.', box: 'M = [15.0 mm | 900 mm] = 0.0167' },
        { say: 'In this telescope, the Moon looks 60 times smaller than without it. That is not much cheese.', note: '"60 times smaller"' }
      ],
      hint: 'What should a telescope do to the Moon? And what does this one do?',
      caught: 'Yes, right there. I could not hide it from you.',
      fix: [
        ['M = [f_o | f_e]', 'Right. The objective goes on top. The longer its focal length, the bigger the Moon looks.'],
        ['M = f_o + f_e', 'That is how long the telescope is, from lens to lens. It does not tell how big the Moon looks.'],
        ['M = f_o f_e', 'A length times a length is an area. But a magnification has no unit.']
      ],
      right: [
        { say: '900 divided by 15 is 60. So the Moon looks 60 times as big.', box: 'M = [900 mm | 15.0 mm] = 60.0', face: 'open' },
        { say: 'Now the mouse sees craters everywhere. They look like the holes in a cheese. So it still does not know.', draw: 'view' },
        { say: 'A telescope has to give more than 1. If you get less, your fraction is upside down.', note: '"telescope: more than 1"' }
      ],
      check: ['Bigger or smaller?', 'Before you divide, decide whether the answer has to be more than 1 or less than 1. Then you notice a fraction that is upside down.'],
      tell: { model: 'The fraction was upside down. The focal length of the objective belongs on top, because the longer it is, the bigger the Moon looks. A telescope has to magnify, so I would go back when my answer is less than 1.',
        keys: ['The focal length of the objective goes on top, because a longer one magnifies more', 'A way to notice it, for example asking whether the telescope gives more than 1'] } },

    { id: 'owl', level: 3, title: 'Glasses for an owl',
      ask: 'An owl in a cartoon is nearsighted. It sees nothing clearly that is more than 40.0 cm away. What power do its glasses need, so that it sees a star clearly? The lenses sit right in front of its eyes.',
      sketch: { w: 400, h: 212, still: .8,
        night: (p, t) => {
          p.cv([[8, 178], [60, 172], [130, 176], [210, 170], [268, 174], [318, 162]], false, 2.2).cv([[210, 170], [238, 154], [262, 150]], false, 1.3); p.c('g'); [[318, 162, -.4], [292, 169, .5], [262, 150, -.2], [240, 153, -1.2], [34, 174, -2.2]].forEach(([x, y, a]) => p.at(x, y, z => z.cv([[0, 0], [8, -6], [19, -4], [25, 1], [17, 5], [7, 4], [0, 0]], false, 1).l(2, 0, 18, 0, .5), a));
          p.c('s'); [[262, 18], [282, 74], [384, 88], [250, 108], [368, 18], [30, 40], [322, 112], [54, 92]].forEach(([x, y], i) => { const r = 3.2 + 1.4 * Math.sin(t * 1.7 + i * 2.1); p.l(x - r, y, x + r, y, .8).l(x, y - r, x, y + r, .8); }); p.c('k');
        },
        star: (p, t) => { const r = 17 + 1.4 * Math.sin(t * 2.2), q = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, k = i % 2 ? r * .45 : r; q.push([328 + k * Math.cos(a), 48 + k * Math.sin(a)]); } p.c('o').pl(q, true, 1.3).c('k'); },
        owl: (p, t) => {
          p.at(130, 112, z => {
            const b = 1.4 * Math.sin(t * 1.8); z.c('o').cv([[-34, -52], [-38, -78], [-20, -68], [0, -70], [20, -68], [38, -78], [34, -52], [40, -24], [38 + b * .5, 14], [26, 46], [0, 56], [-26, 46], [-38 - b * .5, 14], [-40, -24], [-34, -52]], false, 1.4);
            z.cv([[-39, -16], [-52 - b, 10], [-46 - b, 34], [-30, 44]], false, 1.2).cv([[39, -16], [52 + b, 10], [46 + b, 34], [30, 44]], false, 1.2); [[-14, 4], [0, 4], [14, 4], [-20, 17], [-7, 17], [7, 17], [20, 17], [-13, 30], [0, 30], [13, 30]].forEach(([x, y]) => z.cv([[x - 5, y], [x, y + 5], [x + 5, y]], false, .8));
            z.c('k').o(-17, -40, 15, 1.3).o(17, -40, 15, 1.3).c('o').pl([[-5, -28], [5, -28], [0, -16]], true, 1.4).c('k'); if (blink(t, 4.2, 3)) z.cv([[-27, -39], [-17, -35], [-7, -39]], false, 1.2).cv([[7, -39], [17, -35], [27, -39]], false, 1.2); else { z.dot(-13, -42, 6).dot(21, -42, 6); }
            z.c('o'); [-14, 14].forEach(x => z.l(x, 54, x - 7, 64, 1.3).l(x, 54, x, 66, 1.3).l(x, 54, x + 7, 64, 1.3)); z.c('k'); });
        },
        near: p => { p.c('s'); for (let i = 0; i < 9; i++) p.arc(147, 70, 82, -.95 + i * .2, -.84 + i * .2, 1.1); p.c('b').a(163, 65, 226, 43, { w: 1, h: 9 }).t('40.0 cm', 236, 48, { s: 18 }).c('k'); },
        glasses: p => { p.c('b').o(113, 72, 19, 1.5).o(147, 72, 19, 1.5).l(130, 68, 130, 68, 1.4).cv([[95, 66], [90, 64], [88, 60]], false, 1.2).cv([[165, 66], [170, 64], [172, 60]], false, 1.2).c('k'); } },
      steps: [
        { say: 'This owl is nearsighted. It sees nothing clearly that is more than 40 centimeters away. Which glasses does it need for the stars?', draw: ['night', 'owl'] },
        { say: 'What do we know? The owl sees clearly up to 40 centimeters. And the star is very far away.', given: ['"clear up to" 40.0 cm', '"star: very far away"'], draw: ['star', 'near'] },
        { say: 'This is the rule for a lens. Its power is 1 over the distance of the object, plus 1 over the distance of the image.', w: 'P = [1 | d_o] + [1 | d_i]', c: 'b', fine: 'No, that line is right. It is the rule for a thin lens.' },
        { say: 'The object is the star. It is so far away that 1 over its distance is almost zero.', w: '[1 | d_o] ~= 0', fine: 'No, that line is right. 1 divided by a huge number is almost zero.' },
        { say: 'The glasses make an image of the star. It has to be 40 centimeters away, where the owl can see it. That is 0.4 meters.', w: 'd_i = 40.0 cm = 0.400 m' }
      ],
      after: [
        { say: '1 divided by 0.4 is 2.5. So the owl needs glasses with plus 2.5 diopters.', box: 'P = 0 + [1 | 0.400 m] = +2.50 D' },
        { say: 'Such a lens is a magnifying glass. So now its eyes look very big. The owl has never looked so wise.', note: '"very big eyes, very wise"' }
      ],
      hint: 'The owl looks through its glasses at the image. On which side of the glasses is it?',
      caught: 'Right in the middle of my best line. You are right.',
      fix: [
        ['d_i = -40.0 cm = -0.400 m', 'Right. The owl looks through the lens, and the image is on the same side as the star. Then its distance is negative.'],
        ['d_i = -40.0 m', 'The sign is right. But the owl sees 40 centimeters far, not 40 meters.'],
        ['[1 | d_i] ~= 0', 'Then the image would be as far away as the star. The owl sees nothing clearly there.']
      ],
      right: [
        { say: '1 divided by minus 0.4 is minus 2.5. So the owl needs glasses with minus 2.5 diopters.', box: 'P = 0 + [1 | -0.400 m] = -2.50 D', face: 'open', draw: 'glasses' },
        { say: 'With my plus, the image would be behind the owl. An owl can turn its head very far. But that does not help here.' },
        { say: 'A nearsighted eye is too strong. So its glasses have to take power away, and that is a minus.', note: '"nearsighted: minus"' }
      ],
      check: ['On which side is the image?', 'On the same side of the lens as the object, the distance of the image is negative. On the other side, it is positive.'],
      tell: { model: 'The glasses make the image in front of the owl, on the same side as the star. So its distance is negative, and the professor left out the minus sign. I would sketch the lens and mark which side the image is on.',
        keys: ['The image is on the same side as the star, so its distance is negative', 'A way to notice it, for example sketching the lens, the star and the image'] } }
  ];
})();
