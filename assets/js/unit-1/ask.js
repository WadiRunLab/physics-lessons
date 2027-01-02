/* Raise your hand, Unit 1: Physics, Units and Measurement. Three questions that students often have. The form is explained in assets/js/unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, lim = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), loop = I.loop; L.raises = L.raises || {};

  /* ---------- 1: how many digits ---------- a bar of chocolate, to scale, and what the calculator shows when it is measured again: 12.2 to 12.4 cm times 4.4 to 4.6 cm */
  const SHOWS = ['54.12', '55.80', '54.90', '56.12', '54.56', '55.35'];
  const again = [
    { say: 'This chocolate is 12.3 centimeters long and 4.5 centimeters wide.', at: [0, .9], draw: p => { p.c('o').w(1.3).r4(28, 62, 197, 72).w(.9); for (let i = 1; i < 8; i++) p.l(28 + 197 * i / 8, 64, 28 + 197 * i / 8, 132); p.l(30, 86, 223, 86).l(30, 110, 223, 110).w(1).c('k').dim(28, 46, 225, 46).t('12.3 cm', 126, 22, { s: 34, a: 'center' }).dim(241, 62, 241, 134).t('4.5 cm', 254, 98, { s: 34 }); } },
    { say: 'My calculator says 55.35 for the area. It shows every digit it can find, but it does not know how well I measured.', at: [0, .33], draw: p => { p.w(1.2).r4(394, 14, 186, 330).w(1).r4(410, 32, 154, 66); [0, 1, 2, 3].forEach(j => [0, 1, 2].forEach(i => { p.c(i === 2 && j === 3 ? 'o' : 's').r4(412 + 54 * i, 120 + 54 * j, 42, 38); })); p.c('o').l(531, 296, 543, 296).l(531, 305, 543, 305); },
      live: (p, t) => { const i = Math.floor((t - 6.3) / 1.1), s = i < 0 ? '55.35' : SHOWS[i % 6]; p.t(i < 0 ? s : '{g:' + s[0] + '}{b:' + s[1] + '}{s:' + s.slice(2) + '}', 486, 65, { s: 58, a: 'center' }); } },
    { say: 'So I measure again and again. The first digit stands still, the second one moves a little, and the rest jump around.', at: [.25, .95], draw: p => p.c('g').t('5', 40, 178, { s: 40 }).t('"stands still"', 106, 178, { s: 34 }).c('b').t('5', 40, 220, { s: 40 }).t('"moves a little"', 106, 220, { s: 34 }).c('s').t('.35', 36, 262, { s: 40 }).t('"jump around"', 106, 262, { s: 34 }) },
    { say: 'I keep the digits that stand still, and the first one that moves. That makes two, as many as my 4.5 has.', at: [.06, .62], draw: p => p.t('55 cm^2', 186, 322, { s: 48, a: 'center' }).c('g').w(1.2).r4(96, 292, 180, 56).w(1) }
  ];
  /* a rope cut in three. What each digit stands for */
  const DX = [70, 190, 288, 386, 484];
  const rope = [
    { say: 'I cut a rope of ten point zero meters into three equal pieces. The calculator says 3.333 and so on.', at: [0, .95], draw: p => { p.c('k').dim(22, 44, 578, 44).t('10.0 m', 300, 22, { s: 34, a: 'center' }).c('o'); [22, 212, 402].forEach(x => p.wave(x, x + 176, 68, 5, 26, 0, 1.2).wave(x, x + 176, 68, 5, 26, Math.PI, 1.2)); p.c('k'); DX.forEach(x => p.t('3', x, 142, { s: 78, a: 'center' })); p.dot(130, 166, 5); [528, 544, 560].forEach(x => p.dot(x, 166, 3.4)); } },
    { say: 'Every digit stands for something real. 1 meter, 10 centimeters, 1 centimeter, 1 millimeter, and the last one is just a hair.', at: [.28, .97], first: 1, draw: p => { p.c('b'); ['1 m', '10 cm', '1 cm', '1 mm', '"a hair"'].forEach((s, i) => p.t(s, DX[i], 206, { s: 32, a: 'center' })); }, live: (p, t) => { /* a magnifying glass goes from digit to digit, as they are named */ const T = [3.1, 4.2, 5.2, 6.3], i = T.filter(q => t > q).length, x = i ? DX[i - 1] + (DX[i] - DX[i - 1]) * ease(lim((t - T[i - 1]) / .7, 0, 1)) : DX[0]; p.c('o').w(1.3).o(x, 140, 42).l(x + 28, 172, x + 48, 196, 1.7).w(1); } },
    { say: 'Did I measure my rope to the width of a hair? No. I know three digits of it, ten point zero.', at: [0, .9], draw: p => p.c('r').w(1.5).cv([[362, 150], [400, 134], [452, 148], [500, 134], [566, 146]]).w(1).c('k').t('10.0 m', 130, 276, { s: 46, a: 'center' }).t('"three digits"', 130, 322, { s: 34, a: 'center' }) },
    { say: 'So I write three digits. Every digit is a promise, and I only promise what I know.', at: [0, .5], draw: p => p.a(238, 290, 318, 290, { h: 14 }).c('g').t('3.33 m', 436, 276, { s: 46, a: 'center' }).t('"three digits"', 436, 322, { s: 34, a: 'center' }).w(1.2).r4(336, 246, 200, 98).w(1) }
  ];

  /* ---------- 2: multiply or divide ---------- */
  const byOne = [
    { say: 'You never have to guess. You always multiply, and you multiply by one.', at: [.36, .95], draw: p => p.t('"always"  * {g:1}', 300, 38, { s: 60, a: 'center' }) },
    { say: '1 meter and 100 centimeters are the same length. So this fraction is one.', at: [0, .95], draw: p => { p.r4(28, 88, 236, 24).t('1 m', 276, 100, { s: 32 }).r4(28, 124, 236, 24).t('100 cm', 276, 136, { s: 32 }).c('s').w(.7); for (let i = 1; i < 20; i++) p.l(28 + 11.8 * i, 125, 28 + 11.8 * i, i % 5 ? 132 : 138); p.w(1).c('k').t('[1 m | 100 cm] = {g:1}', 488, 118, { s: 44, a: 'center' }); } },
    { say: 'I have 250 centimeters, and I want meters. So the centimeters go to the bottom, and they cancel.', at: [0, .95], draw: p => p.t('250 !{cm} * [1 m | 100 !{cm}] = 2.50 m', 300, 216, { s: 48, a: 'center' }) },
    { say: 'Nothing cancels? Then turn the fraction over. It is still one.', at: [0, .9], first: 1, draw: p => p.c('b').t('"turn it over"', 150, 316, { s: 36, a: 'center' }).a(258, 318, 306, 318, { h: 13 }).c('k').t('= {g:1}', 484, 318, { s: 44 }), live: (p, t) => { const q = t % 5.2, a = q < 1.5 ? 0 : q < 2.6 ? ease((q - 1.5) / 1.1) * Math.PI : q < 4.1 ? Math.PI : Math.PI * (1 + ease((q - 4.1) / 1.1)), up = Math.cos(a), k = Math.max(.04, Math.abs(up)); p.at(396, 318, z => { z.c('b').r4(-74, -35, 148, 70, .8).c('k').t(up > 0 ? '[100 cm | 1 m]' : '[1 m | 100 cm]', 0, 0, { s: 36, a: 'center' }); }, 0, 1, k); } }
  ];
  /* a duck that looks to the right, its feet at x, y, 44 high with s = 1 */
  const duck = (p, x, y, s, step) => p.at(x, y, z => { const a = Math.sin(step || 0) * 6, leg = k => z.pl([[-1, -11], [k - 1, -1], [k + 6, 0]], false, .9); z.c('o'); leg(a); leg(-a); z.pl([[20, -37], [30, -33], [20, -31]], true, .9).c('k').cv([[-25, -27], [-17, -12], [-2, -9], [12, -14], [13, -26], [9, -36], [14, -42], [21, -38], [20, -31], [15, -26], [13, -22]]).cv([[9, -30], [0, -26], [-12, -25], [-25, -27]]).cv([[-13, -20], [-3, -14], [6, -20]], false, .8).dot(15.5, -37, 1.6); }, 0, s);
  const X0 = 46, WAY = 370;
  const steps = [
    { say: 'An oryx and a duck walk the same path. The oryx takes 5 big steps. The duck takes 25 small ones.', at: [.05, .97], first: 1, draw: p => { p.l(16, 106, 452, 106).l(16, 190, 452, 190); for (let i = 0; i <= 5; i++) p.l(X0 + WAY * i / 5, 99, X0 + WAY * i / 5, 118, 1.2); p.c('k').t('5 "steps"', 466, 86, { s: 36 }); for (let i = 0; i <= 25; i++) p.l(X0 + WAY * i / 25, 185, X0 + WAY * i / 25, 197, .8); p.t('25 "steps"', 466, 170, { s: 36 }); },
      live: (p, t) => { const u = loop(t, 7.5, 1.5), x = X0 + WAY * u; p.oryx(x - 2, 105, .7, { step: u < 1 ? Math.PI * 5 * u : null }); duck(p, x, 189, 1, Math.PI * 25 * u); } },
    { say: 'Small steps, big number. Big steps, small number. With units it is the same.', at: [0, .6], draw: p => p.c('b').t('"small unit,"', 148, 236, { s: 34, a: 'center' }).t('"big number"', 148, 272, { s: 34, a: 'center' }).c('r').t('"big unit,"', 452, 236, { s: 34, a: 'center' }).t('"small number"', 452, 272, { s: 34, a: 'center' }).c('s').l(300, 220, 300, 346) },
    { say: 'A centimeter is a small step. From meters to centimeters, the number must get bigger, so I multiply.', at: [.3, .95], draw: p => p.t('m -> cm  {b:* 100}', 148, 324, { s: 40, a: 'center' }) },
    { say: 'Back to meters, it must get smaller, so I divide.', at: [0, .9], draw: p => p.t('cm -> m', 394, 324, { s: 40, a: 'center' }).c('r').l(478, 324, 500, 324).dot(489, 315, 2.8).dot(489, 333, 2.8).t('100', 512, 324, { s: 40 }) }
  ];

  /* ---------- 3: accurate and precise ---------- two scales. A hand on the dial: 0 at the lower left, 1 at the top, 2 at the lower right */
  const turn = v => (v - 1) * 135 * Math.PI / 180, WRONG = [1.27, 1.33, 1.28, 1.32, 1.3], LOOSE = [.7, 1.22, .92, 1.32, .84];
  const scale = (p, x, list) => { p.w(1.2).o(x, 92, 60).w(1).t('1', x, 50, { s: 26, a: 'center' }).t('0', x - 31, 122, { s: 26, a: 'center' }).t('2', x + 31, 122, { s: 26, a: 'center' }).l(x, 153, x, 166).c('b'); list.forEach((v, i) => { const R = list === WRONG ? [71, 71, 81, 81, 91][i] : 71; p.dot(x + R * Math.sin(turn(v)), 92 - R * Math.cos(turn(v)), 4.2); }); p.c('k'); };
  /* the sugar is hung up, the hand turns, and the sugar is taken away again. off: what the scale shows when nothing hangs on it */
  const weigh = (p, t, x, list, off) => { const P = 3.5, q = t % P, v = list[Math.floor(t / P) % list.length], on = q < .5 ? 0 : q < 1.6 ? 1 - Math.exp(-4.5 * (q - .5)) * Math.cos(9 * (q - .5)) : q < 2.7 ? 1 : 1 - ease(lim((q - 2.7) / .5, 0, 1)), low = 14 * (1 - ease(lim(q / .5, 0, 1)) + ease(lim((q - 2.7) / .5, 0, 1))), a = turn(off + (v - off) * on); p.at(x, 168 + low, z => z.cv([[-9, 0], [-28, 12], [-27, 44], [27, 44], [28, 12], [9, 0]]).l(-10, 1, 10, 1, 1.4).t('1 kg', 0, 28, { s: 23, a: 'center' })); p.c('r').l(x, 92, x + 33 * Math.sin(a), 92 - 33 * Math.cos(a), 1.5).dot(x, 92, 4); };
  const scales = [
    { say: 'I hang 1 kilogram of sugar on this scale, again and again. It shows almost the same every time, and it is always wrong.', at: [0, .9], first: 1, draw: p => scale(p, 150, WRONG), live: (p, t) => weigh(p, t, 150, WRONG, .3) },
    { say: 'That is precise, but not accurate. Precise means that the readings lie close together.', at: [0, .9], draw: p => p.c('g').t('"precise"', 150, 252, { s: 42, a: 'center' }).c('r').t('"not accurate"', 150, 290, { s: 32, a: 'center' }) },
    { say: 'This other scale jumps around. But on average it is right. That is accurate, but not precise.', at: [0, .95], first: 1, draw: p => { scale(p, 450, LOOSE); p.c('g').t('"accurate"', 450, 252, { s: 42, a: 'center' }).c('r').t('"not precise"', 450, 290, { s: 32, a: 'center' }); }, live: (p, t) => weigh(p, t, 450, LOOSE, 0) },
    { say: 'So ask two questions. Do the readings agree with each other? And do they agree with the truth?', at: [.2, .97], draw: p => p.c('s').l(300, 20, 300, 346).c('b').t('"with each other?"', 150, 332, { s: 34, a: 'center' }).t('"with the truth?"', 450, 332, { s: 34, a: 'center' }) }
  ];
  /* somebody sings. The dashed line is the right note */
  const Y = 120, SONG = [[-40, -40, -40, -40, -40], [-34, 30, -14, 40, -22], [0, 0, 0, 0, 0]].map((g, i) => g.map((d, j) => [158 + 150 * i + 27 * j, Y + d])), note = (p, [x, y]) => p.at(x, y, z => z.el(0, 0, 9, 6.5).el(0, 0, 5, 3, 1.6), -.3).l(x + 8, y - 3, x + 8, y - 34, .9), tick = (p, x, y) => p.c('g').t('#v', x, y, { s: 46, a: 'center' }), cross = (p, x, y) => p.c('r').w(1.2).l(x - 12, y - 12, x + 12, y + 12).l(x + 12, y - 12, x - 12, y + 12).w(1);
  const song = [
    { say: 'I sing the same note five times. This line is the right note.', at: [0, .9], draw: p => p.man(66, 226, 196, { arms: [-62, 128], oh: 1 }).c('g').w(1.2).dash(128, Y, 586, Y, 15).w(1) },
    { say: 'First I hit the same wrong note every time. I am precise, but not accurate.', at: [0, .97], draw: p => { SONG[0].forEach(n => note(p, n)); p.t('"precise"', 14, 278, { s: 34 }).t('"accurate"', 14, 326, { s: 34 }); tick(p, 212, 278); cross(p, 212, 326); } },
    { say: 'Now I sing too high and too low, but on average I am right. I am accurate, but not precise.', at: [0, .97], draw: p => { SONG[1].forEach(n => note(p, n)); tick(p, 362, 326); cross(p, 362, 278); } },
    { say: 'A good singer does both. I am still practicing.', at: [0, .6], draw: p => { SONG[2].forEach(n => note(p, n)); tick(p, 512, 278); tick(p, 512, 326); },
      live: (p, t) => { /* a ball jumps from note to note */ const all = SONG.flat(), q = t % (15 * .5 + 1) / .5, i = Math.min(14, Math.floor(q)), u = Math.min(1, q - i), a = all[i], b = all[Math.min(14, i + 1)], top = ([x, y]) => [x + 3, y - 46], A = top(a), B = top(b); p.c('o').ball(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - (i < 14 ? 56 * u * (1 - u) : 0), 6); } }
  ];

  L.raises['unit-1'] = [
    { id: 'digits', q: 'How many digits do I write down?', ways: [again, rope], check: { q: 'A toy car rolls 5.0 m in 3.0 s. The calculator shows 1.6666667 m/s. What do you write?', a: [['1.7 m/s', 'Exactly. Two digits went in, so two digits come out.'], ['1.67 m/s', 'Close. But your distance and your time have only two digits each.'], ['1.6666667 m/s', 'The calculator knows all of these. Your ruler and your watch do not.']] } },
    { id: 'convert', q: 'To convert, do I multiply or divide?', ways: [byOne, steps], check: { q: 'A cat naps for 1.50 h. How many minutes is that?', a: [['90.0 min', 'Exactly. A minute is shorter than an hour, so you need more of them.'], ['0.0250 min', 'That nap would be over in less than two seconds. You need more minutes than hours, not fewer.'], ['150 min', 'The idea is right. But an hour has 60 minutes, not 100.']] } },
    { id: 'precise', q: 'What is the difference between accurate and precise?', ways: [scales, song], check: { q: 'A jar holds 100 candies. Four friends guess 60, 80, 120 and 140. What are these guesses?', a: [['Accurate, but not precise', 'Exactly. On average they are right, but they lie far apart.'], ['Precise, but not accurate', 'It is the other way around. They lie far apart, but on average they are right.'], ['Precise and accurate', 'On average they are right. But guesses that lie so far apart are not precise.']] } }
  ];
})();
