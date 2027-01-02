/* Raise your hand, Chapter 23: Induction and AC Circuits. Three questions that students often have. Each one has two answers, so that the professor can explain it another way, and a small question at the end.
   { id, q: the question, ways: [[step, ...], [step, ...]], check: { q, note, a: [[answer, what the professor says], ...] } }, the first answer is right.
   A step: { say: the sentence, at: [from, to] the part of the sentence in which the drawing appears, draw: p => what is written on the board, live: (p, t) => what keeps moving from then on, first: 1 when it moves from the beginning }. The board is 600 wide and 360 high. */
(function () {
  'use strict';
  const L = window.L, { sin, cos, PI, max, min, abs } = Math; L.raises = L.raises || {};
  /* a smooth trip that begins at the time a and takes d seconds: [how far it has come, 0 to 1, how fast it is, 1 at most] */
  const trip = (t, a, d) => { const u = max(0, min(1, (t - a) / d)); return [u * u * (3 - 2 * u), 4 * u * (1 - u)]; };
  /* A scene that follows the sentences: every step of it is scene(number, what is written), and the newest step shows f(p, number, seconds since this sentence began) */
  const film = f => { let now = 0; return (k, draw) => ({ first: 1, draw: p => { now = k; draw(p); }, live: (p, t) => { if (now === k) f(p, k, t); } }); };
  const crosses = (p, list) => { p.c('s'); list.forEach(([x, y]) => p.l(x - 5, y - 5, x + 5, y + 5, .8).l(x - 5, y + 5, x + 5, y - 5, .8)); return p.c('k'); };
  /* a round arrow. d: 1 clockwise, -1 counterclockwise */
  const round = (p, x, y, r, d) => { const a = -PI / 2 + d * .5, b = a + d * 5.3, X = x + r * cos(b), Y = y + r * sin(b), q = b + d * PI / 2 - d * .12; return p.arc(x, y, r, a, b, 1.5).add([[X - 15 * cos(q - .5), Y - 15 * sin(q - .5)], [X, Y], [X - 15 * cos(q + .5), Y - 15 * sin(q + .5)]], 1.5); };

  /* ---------- 1: which way does the current flow ---------- the field points away from you. In: more of it, so the current runs counterclockwise. Out: less of it, so it runs clockwise */
  const slide = film((p, k, t) => { /* 0: it begins to slide in. 1: farther in. 2: out, and after a rest in again. v: how fast, 1 at most */
    const z = t % 19, [a, w] = k > 1 ? trip(z, .4, 8) : trip(t, k ? .3 : 1.2, k ? 5.6 : 4.8), [b, u] = k > 1 ? trip(z, 9.8, 8) : [0, 0], x = k > 1 ? 202 - 140 * (a - b) : (k ? 127 + 75 * a : 62 + 65 * a), v = k > 1 ? u - w : .77 * w, d = v < 0 ? -1 : 1, q = abs(v);
    p.c('o').w(1.4).r4(x, 48, 150, 94).w(1); if (q < .05) return; p.c('b').a(x + 75 - d * 34 * q, 95, x + 75 + d * 34 * q, 95, { h: 13, w: 1.4 }); if (x + 150 < 226) return; /* still outside: no field in the loop, no current */
    const h = 12 + 16 * q; p.c('r'); [[x + 75, 48, -1, 0], [x, 95, 0, 1], [x + 75, 142, 1, 0], [x + 150, 95, 0, -1]].forEach(([X, Y, a, b]) => p.a(X - d * a * h, Y - d * b * h, X + d * a * h, Y + d * b * h, { h: 15, w: 1.9 }));
  });
  const loop = [
    { say: 'The current always works against the change. So first ask yourself what changes.', at: [.3, .95], draw: p => crosses(p, [250, 298, 346, 394, 442, 490, 538, 586].flatMap(x => [24, 64, 126, 166].map(y => [x, y]))).c('s').dash(224, 12, 224, 178, 12).t('"away from you"', 482, 95, { s: 32, a: 'center' }) },
    { say: 'This loop slides into a field that points away from you. More and more field goes through it.', at: [.55, .95], ...slide(0, p => p.t('"in: more field"', 20, 216, { s: 36 })) },
    { say: 'The current works against that. It makes a field toward you, so it runs counterclockwise.', at: [.1, .95], ...slide(1, p => round(p.c('r'), 62, 290, 38, -1).c('b').o(62, 290, 11).dot(62, 290, 4).t('"its own field:"', 114, 270, { s: 30 }).t('"toward you"', 114, 310, { s: 30 })) },
    { say: 'On the way out, less and less field goes through the loop. So the current runs the other way, clockwise.', at: [.05, .95], ...slide(2, p => round(p.c('k').t('"out: less field"', 318, 216, { s: 36 }).c('r'), 358, 290, 38, 1).c('b').o(358, 290, 11).l(351, 283, 365, 297).l(351, 297, 365, 283).t('"its own field:"', 410, 270, { s: 30 }).t('"away from you"', 410, 310, { s: 30 })) }
  ];
  /* a cat that looks to the left, the paws at x, y */
  const cat = (p, x, y, s) => p.at(x, y, z => { z.c('k').cv([[-18, -40], [0, -45], [20, -43], [36, -32], [40, -14], [38, 0], [27, 0], [25, -12], [18, -19], [2, -16], [-10, -19]]).pl([[-10, -19], [-22, 0], [-31, 0]]).pl([[-20, -28], [-35, -3], [-44, -3]]).o(-32, -52, 15).pl([[-44, -61], [-46, -77], [-35, -67]]).pl([[-29, -67], [-20, -77], [-19, -60]]).dot(-38, -54, 2).dot(-28, -54, 2).dot(-33, -48, 1.4).l(-37, -43, -29, -43, .8).l(-46, -49, -57, -52, .6).l(-46, -46, -57, -45, .6).l(-18, -49, -8, -52, .6).l(-18, -46, -8, -45, .6).cv([[39, -26], [53, -33], [51, -52], [59, -66]]); }, 0, s, s);
  const pet = film((p, k, t) => { /* 0 and 1: you push the cat in, then you pull it out. 2: the cat rests, and the south pole comes closer, again and again */
    const [a, v] = k > 1 ? [0, 0] : trip(t, .6, 2.6), [b, w] = k > 1 ? [0, 0] : trip(t, 3.5, 2.1), x = 76 + 142 * (a - b), d = w ? -1 : 1, h = 34 * (v + w); cat(p, x, 196, 1.06); if (h > 5) p.c('b').a(x - d * h, 56, x + d * h, 56, { h: 14, w: 1.6 }).c('r').a(x + d * h, 78, x - d * h, 78, { h: 14, w: 1.6 }); if (k < 2) return;
    const [u, q] = trip(t % 6.6, .2, 4.9), m = 316 + 62 * u; p.magnet(m, 55, 88, 34, { flip: 1, s: 28 }); if (q > .1) p.c('b').t('"S"', 486, 72, { s: 40, a: 'center' }).a(m + 20, 32, m + 20 + 50 * q, 32, { h: 13, w: 1.5 }).c('r').a(m + 70, 112, m + 70 - 50 * q, 112, { h: 13, w: 1.5 });
  });
  const stubborn = [
    { say: 'Try to put a cat into a box. It pushes against you. Try to pull it out, and it holds on.', at: [0, .35], ...pet(0, p => p.l(12, 198, 300, 198).pl([[150, 88], [172, 106], [294, 106], [294, 198]], false, 1.3).c('b').t('"you"', 96, 24, { s: 36 }).c('r').t('"cat"', 172, 24, { s: 36 })) },
    { say: 'An induced current is like that cat. Whatever you do with the magnet, it works against you.', at: [.05, .9], ...pet(1, p => p.c('o').coil(516, 574, 72, 38, 4).pl([[516, 34], [516, 16], [574, 16], [574, 34]]).c('k').t('"always"', 152, 256, { s: 44, a: 'center' }).t('"against you"', 152, 310, { s: 44, a: 'center' })) },
    { say: 'Here comes a south pole. So the coil answers with a south pole, too, and pushes it back.', at: [.3, .7], ...pet(2, p => p.t('{b:S} "pushes" {b:S}', 458, 146, { s: 34, a: 'center' })) },
    { say: 'Now write an S on this side of the coil, with arrows at both ends. That is how the current runs. It works with an N, too.', at: [.05, .9], draw: p => { const S = [[18, -24], [8, -35], [-10, -34], [-19, -20], [-8, -5], [10, 6], [19, 21], [9, 35], [-9, 34], [-19, 23]].map(([x, y]) => [458 + x, 244 + y]), tip = ([x, y], [u, v]) => { const q = Math.atan2(y - v, x - u); p.add([[x - 14 * cos(q - .5), y - 14 * sin(q - .5)], [x, y], [x - 14 * cos(q + .5), y - 14 * sin(q + .5)]], 1.6); }; p.c('b').cv(S, false, 1.7); tip(S[0], S[1]); tip(S[9], S[8]); round(p.c('r'), 458, 244, 62, 1).c('k').t('"seen from the magnet"', 458, 338, { s: 30, a: 'center' }); } }
  ];

  /* ---------- 2: what does 120 V mean ---------- 170 V is 68 high, so 120 V is 48 high */
  const rays = (p, x, y) => { p.c('o'); [0, .7, -.7, PI, PI - .7, PI + .7].forEach(a => p.l(x + 27 * cos(a), y + 27 * sin(a), x + 38 * cos(a), y + 38 * sin(a), 1.2)); return p.c('k'); };
  /* a place on the wire from x to x + 156, y 236 to 326, s along it. Nothing is drawn inside the lamp and the source */
  const wire = (p, x, s) => { const w = 156, h = 90, q = ((s % 492) + 492) % 492, [X, Y] = q < w ? [x + q, 236] : q < w + h ? [x + w, 236 + q - w] : q < 2 * w + h ? [x + w - (q - w - h), 326] : [x, 326 - (q - 2 * w - h)]; if (abs(Y - 281) > 25) p.dot(X, Y, 4.4); };
  let beat = 0; /* where the wave is. The charges are fastest when the voltage is highest. 16.6 * 2.88 is the peak of their speed, 34 the effective value, as fast as beside the battery */
  const same = [
    { say: 'The voltage of an outlet goes up and down like a wave, between 170 volts and minus 170.', at: [.1, .95], draw: p => p.a(104, 190, 104, 14, { h: 12 }).a(104, 104, 306, 104, { h: 12 }).c('r').w(1.3).wave(104, 296, 104, 68, 96).w(1).c('k').t('170 V', 92, 38, { s: 30, a: 'right' }).t('-170 V', 92, 172, { s: 30, a: 'right' }), live: (p, t) => { beat = t * 2.88; const u = beat / 2 / PI * 96 % 192; p.c('r').dot(104 + u, 104 - 68 * sin(beat), 8); } },
    { say: 'Now I take a battery and the same lamp. Which battery makes it just as bright?', at: [0, .8], draw: p => { p.pl([[104, 261], [104, 236], [260, 236], [260, 261]]).pl([[104, 301], [104, 326], [260, 326], [260, 301]]).o(104, 281, 20).wave(92, 116, 281, 7, 24).lamp(260, 281, 20); rays(p, 260, 281); p.pl([[398, 277], [398, 236], [554, 236], [554, 261]]).pl([[398, 286], [398, 326], [554, 326], [554, 301]]).cell(398, 281).lamp(554, 281, 20); rays(p, 554, 281); }, live: (p, t) => { p.c('b'); for (let i = 0; i < 12; i++) { wire(p, 104, i * 41 - 16.6 * cos(beat)); wire(p, 398, i * 41 + t * 34); } } },
    { say: 'One with 120 volts. That is what the 120 means. We call it the effective value.', at: [0, .9], draw: p => p.a(398, 124, 398, 16, { h: 12 }).a(398, 104, 590, 104, { h: 12 }).c('b').l(398, 56, 582, 56, 1.5).t('120 V', 390, 56, { s: 30, a: 'right' }).c('g').dash(106, 56, 316, 56, 13) },
    { say: 'So 120 volts of AC give a lamp as much energy every second as 120 volts from a battery.', at: [.1, .6], draw: p => p.c('g').t('=', 338, 281, { s: 76, a: 'center' }) }
  ];
  const square = [
    { say: 'Look at one wave at four moments. 0, 170, 0, minus 170. The average is zero. But the lamp glows anyway.', at: [0, .84], draw: p => { p.a(110, 66, 584, 66, { h: 12 }).c('r').w(1.3).wave(150, 550, 66, 44, 400).w(1); [[150, 66], [250, 22], [350, 66], [450, 110]].forEach(([x, y]) => p.dot(x, y, 6)); p.c('k').t('V', 50, 164, { s: 40, a: 'center' }); ['0', '170', '0', '-170'].forEach((s, i) => p.t(s, 148 + 100 * i, 164, { s: 31, a: 'center' })); p.c('s').l(500, 118, 500, 244).c('b').t('"average"', 551, 128, { s: 28, a: 'center' }).t('0', 551, 164, { s: 31, a: 'center' }); }, live: (p, t) => { const u = (t * 70) % 400; p.c('o').o(150 + u, 66 - 44 * sin(u / 400 * 2 * PI), 9, 1.3); } },
    { say: 'The lamp does not care about the minus sign. Its power goes with the square of the voltage. So I square all four.', at: [.5, .97], draw: p => { p.t('V^2', 50, 222, { s: 40, a: 'center' }); ['0', '28,900', '0', '28,900'].forEach((s, i) => p.t(s, 148 + 100 * i, 222, { s: 31, a: 'center' })); } },
    { say: 'The average of the squares is 14,450, and the square root of that is 120. That is the effective value.', at: [.1, .8], draw: p => p.c('b').t('14,450', 551, 222, { s: 31, a: 'center' }).c('k').t('sqrt{14,450 V^2} = 120 V', 300, 306, { s: 50, a: 'center' }).c('g').w(1.2).r4(90, 264, 420, 80).w(1) }
  ];

  /* ---------- 3: how does a radio pick one station ---------- */
  const AT = [322, 412, 502];
  /* where the radio is tuned: a rest at A, at B and at C, then back */
  const tune = t => { const z = t % 10.6; return AT[0] + 90 * (trip(z, 2.4, 1)[0] + trip(z, 5.8, 1)[0] - 2 * trip(z, 9.2, 1.4)[0]); }, much = (x, x0) => 1 / Math.sqrt(1 + Math.pow((x - x0) / 9, 2));
  /* how the charge swings: pace: how fast, wide: how far. The knob changes both in the third step. turn: where the charge is in its swing, was: the time before */
  let pace = 1, wide = 1, turn = 0, was = 0;
  /* a place on the wire between the two plates: up from the upper plate, through the coil, to the lower plate */
  const swing = (p, s) => { const q = [[190, 150], [190, 90], [60, 90], [60, 110], [60, 210], [60, 230], [190, 230], [190, 172]]; let i = 1; for (; i < q.length - 1; i++) { const n = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (s < n) break; s -= n; } const n = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), u = s / n; if (i !== 4) p.dot(q[i - 1][0] + (q[i][0] - q[i - 1][0]) * u, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * u, 4.4); };
  const tuned = [
    { say: 'All stations reach the antenna at the same time. Each one pushes the charge in your radio in its own rhythm.', at: [0, .95], draw: p => { pace = wide = 1; p.l(125, 90, 125, 48, 1.3).pl([[101, 20], [125, 48], [149, 20]], false, 1.3).a(262, 232, 590, 232, { h: 12 }).a(262, 232, 262, 30, { h: 12 }).t('"current"', 276, 30, { s: 30 }).t('"frequency"', 588, 290, { s: 30, a: 'right' }); AT.forEach((x, i) => p.c('s').dash(x, 228, x, 92, 12).c('b').t('ABC'[i], x, 256, { s: 34, a: 'center' })); } },
    { say: 'Inside are a coil and a capacitor. Between them, charge swings back and forth, in a rhythm of its own.', at: [0, .4], draw: p => p.pl([[190, 150], [190, 90], [60, 90], [60, 110]]).pl([[60, 210], [60, 230], [190, 230], [190, 172]]).l(162, 150, 218, 150, 1.8).l(162, 172, 218, 172, 1.8).c('o').at(44, 110, q => q.coil(0, 100, 0, 16, 5), PI / 2), live: (p, t) => { turn += 2.4 * pace * max(0, min(.1, t - was)); was = t; const k = wide * cos(turn); p.c('b'); for (let i = 0; i < 12; i++) swing(p, 24 + i * 43 - 20 * k); if (abs(k) > .45) p.c('r').t(k > 0 ? '+' : '-', 176, 130, { s: 32, a: 'center' }).t(k > 0 ? '-' : '+', 176, 192, { s: 32, a: 'center' }); } },
    { say: 'If a station has the same rhythm, every push comes at the right moment, and the current grows.', at: [.2, .9], first: 1, draw: p => p.t('"same rhythm: big current"', 424, 334, { s: 30, a: 'center' }), live: (p, t) => { const x0 = tune(t), q = []; pace = 1 + (x0 - AT[1]) / 260; wide = max(...AT.map(x => much(x, x0))); for (let x = 268; x <= 576; x += 4) q.push([x, 226 - 140 * much(x, x0)]); p.c('b'); AT.forEach(x => p.l(x, 230, x, 230 - 136 * much(x, x0), 2.6)); p.c('r').add(q, 1.3).c('k').o(66, 302, 28, 1.3); const a = (x0 - AT[1]) / 90; p.l(66 + 8 * sin(a), 302 - 8 * cos(a), 66 + 26 * sin(a), 302 - 26 * cos(a), 1.8); } },
    { say: 'All others push at the wrong moments. With the knob, you choose whose rhythm fits.', at: [.4, .8], draw: p => p.t('"knob"', 108, 302, { s: 34 }) }
  ];
  const STR = [206, 246, 286, 326, 366], low = x => 250 - (x - 190) * .64;
  const sing = film((p, k, t) => { /* z: seconds since the singing began. It lasts 2 s, then the string rings on and fades */
    const z = k ? t < 7 ? t + 3.8 : (t - 7) % 10 : t - 2.4, on = z > 0 && z < 2, A = z < 0 ? 0 : on ? 12 * (1 - Math.exp(-z / .6)) : 11.6 * Math.exp((2 - z) / 4), y = low(286), q = a => { const w = []; for (let i = 0; i <= 14; i++) w.push([286 + a * sin(PI * i / 14), 44 + (y - 44) * i / 14]); return w; };
    p.man(62, 264, 176, { oh: on ? 1 : 0, arms: on ? [-30, 62] : [-24, 24] }); const arcs = (x, a, m) => [0, 1, 2].forEach(i => p.arc(x, 122, 24 + (t * 62 + i * m / 3) % m, a - .5, a + .5, 1.2)); if (on) { p.c('b'); arcs(66, 0, 87); } else if (A > 1.2) { p.c('r'); arcs(184, PI, 66); }
    if (k || t > 2) p.c('r').add(q(A * sin(t * 19)), 1.6).w(.5).add(q(A)).add(q(-A)).w(1);
  });
  const piano = [
    { say: 'Open a piano, hold down the right pedal, and sing one tone into it. Then stop and listen.', at: [0, .34], ...sing(0, p => { p.l(190, 44, 386, 44, 1.8).l(190, 250, 386, 124.6, 1.8); STR.forEach((x, i) => { if (i !== 2) p.l(x, 44, x, low(x)); }); }) },
    { say: 'The piano sings back. The strings that fit your tone have started to move, and the others stay quiet.', at: [.25, .7], ...sing(1, p => p.c('r').a(286, 278, 286, 204, { h: 14, w: 1.3 }).t('"your tone"', 286, 302, { s: 36, a: 'center' })) },
    { say: 'Every string has its own rhythm, and only a tone that fits can move it.', at: [0, .8], draw: p => p.t('"slow"', 206, 22, { s: 30, a: 'center' }).t('"fast"', 366, 22, { s: 30, a: 'center' }) },
    { say: 'The circuit in a radio is like one string. With the knob you tune it, until it answers to your station.', at: [0, .9], draw: p => p.r4(424, 96, 156, 96, 1.4).r4(438, 108, 84, 30).l(560, 96, 582, 36).o(470, 166, 17).o(470, 166, 7).o(552, 124, 15, 1.2).t('"one string"', 502, 226, { s: 34, a: 'center' }).t('"that you tune"', 502, 264, { s: 34, a: 'center' }), live: (p, t) => { const a = .9 * sin(t * .9); p.c('r').l(480 + 32 * sin(a), 112, 480 + 32 * sin(a), 134, 1.5).c('k').l(552, 124, 552 + 13 * sin(a), 124 - 13 * cos(a), 1.5); } }
  ];

  L.raises['chapter-23'] = [
    { id: 'direction', q: 'Which way does the induced current flow?', ways: [loop, stubborn], check: { q: 'You pull a south pole away from a coil. Which pole does the coil show it?', note: 'The two ends of the coil are connected.', a: [['A north pole', 'Exactly. North pulls on south, so the coil holds the magnet back.'], ['A south pole', 'That would push it away even faster. But the current works against you.'], ['No pole at all', 'The magnet moves, so a current flows. And a coil with a current has poles.']] } },
    { id: 'effective', q: 'What does 120 V mean if the voltage changes all the time?', ways: [same, square], check: { q: 'The AC of a toy train has an effective value of 12.0 V. Which battery lights its lamp just as brightly?', a: [['One with 12.0 V', 'Exactly. That is what the effective value means.'], ['One with 17.0 V', 'That is the peak. The voltage is that high only for moments.'], ['One with 0 V', 'The average is zero. But the lamp does not care about the sign.']] } },
    { id: 'station', q: 'How does a radio pick one station?', ways: [tuned, piano], check: { q: 'The station you want has a higher frequency. What do you have to change?', a: [['The rhythm of my circuit', 'Exactly. You tune it until both rhythms fit.'], ['The volume', 'Louder does not help. The wrong rhythm stays wrong.'], ['The frequency of the station', 'The station does not hear you. You can only change your own radio.']] } }
  ];
})();
