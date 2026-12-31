/* Unit 6, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, { PI } = Math, lim = (v, a, b) => Math.max(a, Math.min(b, v)), slow = u => .5 - .5 * Math.cos(PI * lim(u, 0, 1)), once = u => u > 0 && u < 1 ? Math.sin(PI * u) ** 2 : 0;

  /* a pigeon that looks to the left, the feet at 0,0. k: 0 looks up, 1 picks up a crumb */
  const pigeon = (z, k) => { z.c('b').cv([[2, -19], [8, -27], [20, -27], [34, -17], [47, -10], [36, -9], [22, -8], [8, -10], [2, -19]]).cv([[11, -21], [22, -21], [34, -13]], false, .8).l(18, -8, 16, 0, .9).l(24, -8, 24, 0, .9).l(16, 0, 10, 0, .9).l(24, 0, 18, 0, .9).at(4, -19, q => q.cv([[0, 1], [-3, -9], [-3, -13]], false, 1.1).o(-5, -18, 5).pl([[-10, -19.5], [-15, -17], [-9.5, -15.5]], false, .9).dot(-6.5, -19, 1.1), -1.75 * k).c('k'); };
  /* the head of a cat behind the edge of a table at y = 0. t: time */
  const cat = (z, t) => { const u = 1.2 * Math.sin(t * .9), b = t % 4.3 > 4.1; z.c('o').cv([[44, 0], [54, -14], [50, -30], [56, -44 + 3 * Math.sin(t * 1.3)]], false, 1.6).at(0, u, q => { q.cv([[-22, -3], [-26, -20], [-19, -36], [0, -41], [19, -36], [26, -20], [22, -3]]).pl([[-22, -31], [-24, -53], [-8, -40]], false, 1.1).pl([[22, -31], [24, -53], [8, -40]], false, 1.1).l(-4, -40, -3, -33, .7).l(4, -40, 3, -33, .7).c('k'); [-10, 10].forEach(x => b ? q.arc(x, -23, 5, .3, 2.8, 1) : q.o(x, -23, 5.6, .9).dot(x - 2, -25, 2.9)); q.c('r').pl([[-2.5, -14], [2.5, -14], [0, -11.4]], true, .9).c('k').cv([[-5, -9], [-2.4, -7.6], [0, -10], [2.4, -7.6], [5, -9]], false, .8); [-1, 1].forEach(e => q.l(e * 9, -12, e * 31, -15, .5).l(e * 9, -10, e * 31, -8, .5)); }).c('o'); [-17, 17].forEach(x => z.arc(x, 0, 8, -PI, 0, 1.2).l(x - 2.6, -2, x - 2.6, 0, .6).l(x + 2.6, -2, x + 2.6, 0, .6)); z.c('k'); };

  L.catches['unit-6'] = [
    { id: 'warmer', level: 1, title: 'Ten degrees warmer',
      ask: 'A friend writes from Paris. Yesterday it was 15.0 \u00b0C there. Today it is 10.0 \u00b0C warmer. By how many degrees Fahrenheit is it warmer?',
      sketch: { w: 400, h: 212, still: 3.9, paris: p => { p.ground(8, 392, 194).c('s').w(.9).cv([[20, 193], [31, 152], [38, 116], [43, 76], [45, 46]]).cv([[72, 193], [61, 152], [54, 116], [49, 76], [47, 46]]).l(46, 46, 46, 36).l(28, 158, 64, 158).l(29, 153, 63, 153).l(37, 121, 55, 121).l(38, 116, 54, 116).arc(46, 194, 14, PI + .1, PI * 2 - .1).w(1).c('k').sun(358, 32, 11); },
        cafe: p => { p.l(182, 193, 182, 52, 1.3).c('r').cv([[112, 88], [132, 66], [158, 54], [182, 50], [206, 54], [232, 66], [252, 88]]); [[112, 140, 146], [140, 168, 164], [168, 196, 182], [196, 224, 200], [224, 252, 218]].forEach(([a, b, c], i) => { p.cv([[a, 88], [a + 14, 94], [b, 88]], false, 1); if (i) p.cv([[182, 50], [(a + 182) / 2 + (a - 182) * .12, 66], [a, 88]], false, .8); }); p.c('k').dot(182, 47, 3).l(150, 148, 214, 148, 1.6).l(166, 193, 198, 193, 1.6)
          .l(108, 167, 140, 167, 1.3).l(108, 167, 101, 128, 1.3).l(110, 167, 106, 193).l(138, 167, 141, 193).man(126, 207, 104, { sit: 1, arms: [20, 70] }).pl([[156, 135], [158, 147], [169, 147], [171, 135]], true).arc(171, 140, 4, -1.4, 1.5, .8).c('o').cv([[188, 146], [190, 138], [199, 134], [208, 138], [211, 146], [204, 143], [199, 142], [194, 143], [188, 146]]).l(195, 136, 196, 142, .7).l(203, 136, 202, 142, .7).c('k'); },
        bird: (p, t) => { const k = t % 4; p.at(222, 193, z => pigeon(z, once((k - .6) / .7) + once((k - 1.3) / .7))); },
        thermo: (p, t) => { p.thermo(296, 189, 160, .3 + .4 * (t ? slow((t % 9) / 3.2) - slow((t % 9 - 5.4) / 3) : 0)); },
        marks: p => { p.l(306, 129.5, 316, 129.5).t('"yesterday"', 321, 130, { s: 16 }).l(306, 83, 316, 83).t('"today"', 321, 83, { s: 16 }).c('r').a(332, 120, 332, 94, { w: 1.2, h: 9 }).t('10.0 #oC', 339, 107, { s: 16 }).c('k'); } },
      steps: [
        { say: 'A friend writes from Paris. Today it is 10 degrees Celsius warmer than yesterday. By how many degrees Fahrenheit is it warmer?', draw: ['paris', 'cafe', 'bird', 'thermo'] },
        { say: 'Yesterday it was 15 degrees Celsius. And today it is 10 degrees warmer.', given: ['"yesterday:" T_C = 15.0 #oC', '"warmer by:" #DT_C = 10.0 #oC'], draw: 'marks' },
        { say: 'First yesterday, in Fahrenheit. 9 fifths of 15 is 27. Plus 32, that is 59 degrees.', w: 'T_F = [9 | 5] T_C + 32 = 59.0 #oF', fine: 'No, that line is right. 15 degrees Celsius is 59 degrees Fahrenheit.' },
        { say: 'Now the 10 degrees. They are degrees Celsius, too, so I use the same rule.', w: '#DT_F = [9 | 5] #DT_C + 32', c: 'b' }
      ],
      after: [
        { say: '9 fifths of 10 is 18. Plus 32, that is 50. So it is 50 degrees Fahrenheit warmer.', box: '#DT_F = [9 | 5] * 10.0 + 32 = 50.0 #oF' },
        { say: 'Yesterday 59, today 109. I think I will visit another time.', note: '59.0 #oF + 50.0 #oF = 109 #oF' }
      ],
      hint: 'Suppose that it does not get warmer at all. What does my rule say then?',
      caught: 'Exactly. You do not believe everything that I write.',
      fix: [
        ['#DT_F = [9 | 5] #DT_C', 'Right. The 32 only moves the zero of the scale. A difference does not care where the zero is.'],
        ['#DT_F = [9 | 5] #DT_C - 32', 'Then the difference would be minus 14. But it got warmer, not colder.'],
        ['#DT_F = [5 | 9] #DT_C', 'Then one degree Fahrenheit would be a bigger step than one degree Celsius. It is the other way around.']
      ],
      right: [
        { say: 'So it is 18 degrees Fahrenheit warmer.', box: '#DT_F = [9 | 5] * 10.0 = 18.0 #oF', face: 'open' },
        { say: 'Let me check. Today it is 25 degrees Celsius. That is 77 in Fahrenheit, and 77 minus 59 is 18. The 32 is in both, so it drops out.', note: '77.0 #oF - 59.0 #oF = 18.0 #oF' }
      ],
      check: ['A temperature or a difference?', 'The 32 is only for a temperature. For a difference, all that counts is the size of the steps.'],
      tell: { model: 'The professor added 32, but that is only right for a temperature, not for a difference. The 32 is in yesterday\u2019s and in today\u2019s temperature, so it drops out. In my own work, I would convert both temperatures and subtract them.',
        keys: ['The 32 is only for a temperature, not for a difference', 'A way to notice it, for example converting both temperatures and subtracting them'] } },

    { id: 'cocoa', level: 2, title: 'Cold milk in hot cocoa',
      ask: 'You pour 0.100 kg of milk at 10.0 \u00b0C into 0.300 kg of cocoa at 90.0 \u00b0C. Treat both like water. No heat gets lost. What is the final temperature?',
      sketch: { w: 400, h: 184, still: 1.1, table: p => { p.l(8, 164, 392, 164, 1.6); },
        mug: (p, t) => { p.el(208, 92, 37, 7).cv([[171, 93], [173, 130], [177, 158], [208, 164], [239, 158], [243, 130], [245, 93]]).cv([[244, 104], [266, 102], [268, 134], [242, 140]]).cv([[244, 111], [259, 110], [260, 128], [243, 132]], false, .8).t('"cocoa"', 208, 128, { a: 'center', s: 18 }).c('o').el(208, 95.5, 31, 4, .9).c('s'); [215, 229].forEach((x, i) => p.add(Array.from({ length: 12 }, (_, n) => { const y = 80 - n * 5; return [x + 4 * Math.sin(y * .14 + t * 2.2 + i * 2), y]; }), .9)); p.c('k'); },
        pour: (p, t) => { p.man(65, 208, 176, { arms: [-20, 101] }); p.out.splice(-2); p.l(65, 137, 65, 163).at(145, 83, z => { z.cv([[-15, -26], [-13, -14], [-23, 1], [-22, 15], [-12, 23], [10, 23], [20, 15], [21, 1], [12, -13], [14, -23], [25, -33]]).cv([[25, -33], [8, -27], [-15, -26]]).cv([[-14, -20], [-34, -25], [-44, -12], [-36, 4], [-23, 3]], false, 1.2).c('s').cv([[-15, 1], [-8, -4], [-2, 1], [-5, 9], [-13, 9], [-15, 1]]).cv([[5, 13], [11, 9], [15, 13], [11, 18], [6, 18], [5, 13]]).cv([[2, -9], [7, -11], [9, -5], [4, -3], [2, -9]]).c('k'); }, .62).t('"milk"', 152, 33, { a: 'center', s: 18 });
          p.c('s').cv([[184, 71], [189, 75], [192, 84], [193, 94]], false, 1).cv([[183, 72], [186.6, 77], [187.8, 85], [188, 94]], false, 1); for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * .5) % 1; p.l(187.4 + 3.2 * u, 76 + 13 * u, 188.4 + 2.6 * u, 80 + 13 * u, .7); } p.c('k'); },
        cat: (p, t) => { p.at(328, 164, z => cat(z, t)); } },
      steps: [
        { say: 'Your cocoa is too hot, so you pour cold milk into it. How warm is it then?', draw: ['table', 'mug', 'pour', 'cat'] },
        { say: 'What do we know? 0.3 kilograms of cocoa at 90 degrees Celsius. 0.1 kilograms of milk at 10 degrees. And no heat gets lost.', given: ['"cocoa:" m_1 = 0.300 kg', 'T_1 = 90.0 #oC', '"milk:" m_2 = 0.100 kg', 'T_2 = 10.0 #oC'] },
        { say: 'Hot meets cold. So they meet in the middle.', w: 'T = [T_1 + T_2 | 2]', c: 'b' }
      ],
      after: [
        { say: '90 plus 10 is 100. Half of that is 50. So the cocoa is at 50 degrees Celsius.', box: 'T = [90.0 #oC + 10.0 #oC | 2] = 50.0 #oC' },
        { say: 'All of the heat that leaves the cocoa goes into the milk.', w: '"heat given off" = "heat taken up"', c: 'b', fine: 'No, that line is right. No heat gets lost on the way.' },
        { say: 'The cocoa gets 40 degrees colder, and the milk gets 40 degrees warmer. That sounds fair.', note: '"cocoa:" -40.0 #oC, "milk:" +40.0 #oC' }
      ],
      hint: 'There is three times as much cocoa as milk. Where do I use that?',
      caught: 'There it is. You watched very closely.',
      fix: [
        ['m_1 (T_1 - T) = m_2 (T - T_2)', 'Right. Now the masses count. Both are like water, so c is the same and drops out.'],
        ['m_2 (T_1 - T) = m_1 (T - T_2)', 'Now the masses are mixed up. That would be 30 degrees, closer to the milk.'],
        ['T = T_1 + T_2', 'That is 100 degrees. Then cold milk would heat up the cocoa.']
      ],
      right: [
        { say: 'I solve this for T. It is still an average. But now each temperature counts with its mass.', w: 'T = [m_1 T_1 + m_2 T_2 | m_1 + m_2]', c: 'b' },
        { say: '0.3 times 90 is 27, and 0.1 times 10 is 1. Together that is 28. Divided by the whole mass, it is 70 degrees Celsius.', box: 'T = [27.0 kg#.#oC + 1.00 kg#.#oC | 0.400 kg] = 70.0 #oC', face: 'open' },
        { say: 'The cocoa gets only 20 degrees colder, but the milk gets 60 degrees warmer. That is fair, because there is three times as much cocoa.', note: '"cocoa:" -20.0 #oC, "milk:" +60.0 #oC' }
      ],
      check: ['Closer to the bigger one', 'When hot and cold water mix, the middle is only right for equal amounts. Otherwise the result is closer to the temperature of the bigger amount.'],
      tell: { model: 'The result is not halfway between the two temperatures. The cocoa has three times the mass of the milk, so it cools down less than the milk warms up. I would ask which amount is bigger, because the result has to be closer to its temperature.',
        keys: ['The masses count, because there is three times as much cocoa as milk', 'A way to notice it, for example asking which of the two amounts is bigger'] } },

    { id: 'golf', level: 2, title: 'Mini golf in the sun',
      ask: 'A mini golf course is one big aluminum plate. The round hole in it is 108 mm wide. In the sun, the whole plate gets 40.0 \u00b0C warmer. Does the hole get wider or narrower, and by how much? (Aluminum: \u03b1 = 25.0 \u00d7 10^{\u22126} per \u00b0C)',
      sketch: { w: 400, h: 208, still: 1.35, plate: p => { p.pl([[12, 182], [84, 116], [390, 116], [356, 182]], true, 1.3).l(12, 182, 12, 190).l(12, 190, 356, 190).l(356, 190, 356, 182).l(356, 190, 390, 124).l(390, 124, 390, 116).c('s').w(.6).l(148, 174, 164, 160).l(160, 175, 172, 164).l(336, 132, 350, 120).l(348, 134, 360, 124).w(1).c('k').el(306, 146, 21, 7.5, 1.5).cv([[287, 148.5], [306, 144.5], [325, 148.5]], false, .7).sun(28, 32, 11); },
        mill: (p, t) => { p.pl([[176, 128], [183, 66], [211, 66], [218, 128]], true).pl([[179, 66], [197, 47], [215, 66]], false, 1.2).pl([[188, 128], [188, 117]]).arc(197, 117, 9, -PI, 0).l(206, 117, 206, 128).r4(192, 84, 10, 12, .7); for (let i = 0; i < 4; i++) p.at(197, 60, z => z.c('b').l(0, 0, 40, 0, 1.3).pl([[10, 0], [12, -9], [40, -9], [40, 0]], false, .9).l(20, 0, 21, -9, .6).l(30, 0, 30.5, -9, .6).c('k'), t * .7 + .4 + i * PI / 2); p.dot(197, 60, 3); },
        flag: (p, t) => { p.l(306, 146, 306, 52, 1.2).c('r').cv([[306, 53], [318, 55 + 2 * Math.sin(t * 2.6)], [336, 61 + 2 * Math.sin(t * 2.6 + 1)]]).cv([[336, 61 + 2 * Math.sin(t * 2.6 + 1)], [320, 68 + 1.5 * Math.sin(t * 2.6)], [306, 72]]).c('k'); },
        golfer: (p, t) => { const k = t % 5, a = k < .7 ? .5 * slow(k / .7) : k < .95 ? .5 - .9 * (k - .7) / .25 : -.4 + .4 * slow((k - 1.3) / .9); p.man(66, 172, 106, { arms: [27, 33] }).at(83, 126, z => z.l(0, -5, 0, 42, 1.3).l(-1, 42, 7, 42.5, 2.4), a - .27);
          const u = lim((k - .84) / 2.1, 0, 1), v = 1 - (1 - u) * (1 - u) * .8 - .2 * (1 - u), d = lim((k - 2.94) / .22, 0, 1); if (d < 1) p.c('o').o(111 + 185 * v + 8 * d, 163 - 19 * v + 5 * d, 5 - 2.6 * d).c('k'); },
        wide: p => { p.c('g').a(285, 161, 327, 161, { both: 1, h: 8, w: .9 }).t('108 mm', 306, 173, { a: 'center', s: 16 }).c('k'); } },
      steps: [
        { say: 'This mini golf course is one big aluminum plate with a hole in it. In the sun, it gets warm. Does the hole get wider or narrower?', draw: ['plate', 'mill', 'flag', 'golfer'] },
        { say: 'The hole is 108 millimeters wide. The plate gets 40 degrees Celsius warmer. And we know alpha for aluminum.', given: ['L = 108 mm', '#DT = 40.0 #oC', '#a = 25.0 * 10^{-6} /#oC'], draw: 'wide' },
        { say: 'How much something grows depends on alpha, on its length, and on the change in temperature.', w: '#DL = #a L #DT', c: 'b', fine: 'No, that line is right. The longer a piece is, the more it grows.' },
        { say: 'So a piece of aluminum as wide as the hole grows by 0.108 millimeters.', w: '#DL = (25.0 * 10^{-6} /#oC)(108 mm)(40.0 #oC) = 0.108 mm', fine: 'No, that line is right. That is how much 108 millimeters of aluminum grows.' },
        { say: 'The plate gets bigger on all sides. So the metal grows into the hole, and the hole gets smaller.', w: '"plate bigger" -> "hole smaller"' }
      ],
      after: [
        { say: 'So the hole gets 0.108 millimeters narrower.', box: '"hole:" #DL = -0.108 mm' },
        { say: 'On a hot day, it is harder to hit. That explains my score.', note: '"that explains my score"' }
      ],
      hint: 'The edge of the hole is metal, too. What does it do in the sun?',
      caught: 'You are good at this. Yes, this line is wrong.',
      fix: [
        ['"plate bigger" -> "hole bigger"', 'Right. The metal at the edge of the hole gets longer, too. And a longer edge means a wider hole.'],
        ['"plate bigger" -> "hole the same"', 'Then the metal at the edge would not grow. But the whole plate gets warm.'],
        ['"plate bigger" -> "hole an oval"', 'The plate grows equally in all directions. So a round hole stays round.']
      ],
      right: [
        { say: 'So the hole gets 0.108 millimeters wider.', box: '"hole:" #DL = +0.108 mm', face: 'open' },
        { say: 'Think of the piece that was cut out. In the sun, it grows, too, and it still fits into its hole. So I need another excuse for my score.', note: '"the hole grows like the piece that was cut out"' }
      ],
      check: ['Does a hole grow or shrink?', 'When a whole piece gets warm, the holes in it get wider, too. The gap in a bridge is different. There, two pieces grow toward each other.'],
      tell: { model: 'The hole gets wider, not narrower. The metal around it expands in every direction, so its edge gets longer, too. I would imagine the round piece that is missing, because it grows in the sun, too, and still fits.',
        keys: ['The edge of the hole is metal and gets longer, so the hole gets wider', 'A way to notice it, for example thinking of the piece that was cut out'] } },

    { id: 'snowball', level: 3, title: 'The snowball in the sock',
      ask: 'You hide a snowball with a mass of 0.200 kg in a thick wool sock. The snow is at 0 \u00b0C, the room at 20.0 \u00b0C. The wool has an area of 0.0500 m^{2}, is 8.00 mm thick, and has a conductivity of 0.0400 W/(m\u00b7\u00b0C). How long does it take until all of the snow is melted?',
      sketch: { w: 400, h: 215, still: 1.5, room: p => { p.r4(16, 22, 156, 166, 1.4).l(8, 193, 180, 193, 1.8).l(94, 22, 94, 188, .8).l(250, 14, 268, 14, 1.8).l(259, 14, 259, 24, 1.4); },
        snow: (p, t) => { p.c('s').cv([[18, 168], [48, 161], [94, 167], [136, 160], [170, 166]], false, 1.1).c('b').w(.8); for (let i = 0; i < 14; i++) { const y = 28 + ((t * 13 + i * 47) % 132), x = 25 + (i * 53) % 140 + 3 * Math.sin(t + i); if (Math.abs(x - 94) > 4 && !(x > 26 && x < 86 && y > 46)) p.dot(x, y, 1.6); } p.w(1).c('k'); },
        man: (p, t) => { const a = .04 * Math.sin(t * 1.1); p.at(56, 142, q => { q.o(0, 0, 19).at(0, -18, z => { z.o(0, -11, 13).dot(-3, -14, 1.2).dot(5, -14, 1.2).arc(1.5, -10, 6, .5, PI - .7, .9).c('o').pl([[2, -11], [16, -8.5], [2, -8]], false, 1.1).c('k').r4(-9, -38, 18, 15).l(-14, -23, 14, -23, 1.6).c('r').cv([[-11, 1], [0, 4], [11, 1]], false, 2.2).l(7, 3, 9, 13, 1.8).c('k'); }, a).dot(0, -6, 1.3).dot(0, 3, 1.3).cv([[-17, -8], [-25, -15], [-29, -25]], false, 1).cv([[17, -8], [23, -16], [27, -26]], false, 1); }, 0, 1.24); },
        sock: (p, t) => { const a = .035 * Math.sin(t * 1.4); p.at(259, 24, z => { z.c('g').cv([[0, 0], [-7, 8], [0, 18], [7, 8], [0, 0]], false, 1).c('k').cv([[-20, 24], [-15, 20], [-4, 19], [0, 21], [6, 19], [16, 20], [21, 24]]).cv([[-20, 24], [-10, 34], [-19, 46], [-20, 80], [-24, 104], [-14, 130], [14, 145], [48, 148], [74, 138], [84, 116], [74, 94], [48, 84], [28, 80], [21, 66], [20, 46], [11, 34], [21, 24]]).c('g').l(-11, 33, 12, 33, 1.8).cv([[12, 33], [24, 29], [22, 38], [12, 33]], false, 1).l(12, 34, 20, 45, 1).c('r').w(1.5); [50, 62, 74].forEach(y => z.cv([[-18, y], [0, y + 3], [19, y]])); z.cv([[-23, 98], [-6, 102], [-4, 122], [-15, 129]]).cv([[66, 89], [60, 112], [67, 142]]).w(1).c('k'); }, a); },
        ball: (p, t) => { const a = .035 * Math.sin(t * 1.4); p.at(259, 24, z => { z.c('b'); for (let i = 0; i < 14; i++) z.arc(31, 114, 24, i * PI / 7, i * PI / 7 + .27, .9); z.t('0 #oC', 31, 114, { a: 'center', s: 17 }).c('k'); }, a).t('20.0 #oC', 384, 60, { a: 'right', s: 18 }); },
        heat: (p, t) => { p.c('r'); [[196, 122, 233, 126], [236, 208, 252, 173], [318, 212, 310, 175], [394, 178, 352, 158], [366, 78, 334, 108]].forEach(([x, y, X, Y], i) => { const n = Math.hypot(X - x, Y - y), u = (t * .3 + i * .21) % 1 * (n + 20), b = Math.min(n, u), a = lim(u - 20, 0, n); if (b - a > 11) p.a(x + (X - x) * a / n, y + (Y - y) * a / n, x + (X - x) * b / n, y + (Y - y) * b / n, { h: 8, w: 1.2 }); }); p.c('k'); } },
      steps: [
        { say: 'You want to save a snowball for tomorrow. So you hide it in a thick wool sock. How long does it last?', draw: ['room', 'snow', 'man', 'sock'] },
        { say: 'We know the mass of the snow. And the area, the thickness, and the conductivity of the wool. Inside it is 0 degrees Celsius, outside 20.', given: ['m = 0.200 kg', 'A = 0.0500 m^2', 'd = 8.00 mm', 'k = 0.0400 W/(m#.#oC)'], draw: 'ball' },
        { say: 'Heat comes in through the wool. In every second, it is k times the area times the temperature difference, divided by the thickness.', w: '[Q | t] = [k A #DT | d]', c: 'b', fine: 'No, that line is right. A bigger area lets more heat through, thicker wool less.', draw: 'heat' },
        { say: 'That is 5 watts. So 5 joules come in every second.', w: '[Q | t] = [(0.0400 W/(m#.#oC))(0.0500 m^2)(20.0 #oC) | 0.00800 m] = 5.00 W', fine: 'No, that line is right. And 8 millimeters is 0.008 meters.' },
        { say: 'So the time is the heat that the snow needs, divided by 5 watts.', w: 't = [Q | 5.00 W]', fine: 'No, that line is right. 5 watts is 5 joules in every second.' },
        { say: 'The snow has to get as warm as the room. That takes mass times c times 20 degrees.', w: 'Q = m c #DT = (0.200 kg)(4,186 J/(kg#.#oC))(20.0 #oC) = 16,700 J' }
      ],
      after: [
        { say: '16,700 divided by 5 is 3,340 seconds. That is a little less than an hour.', box: 't = [16,700 J | 5.00 W] = 3,340 s' },
        { say: 'After that, you have a very wet sock.', note: '"a very wet sock"' }
      ],
      hint: 'What does the heat do first? Does it warm the snow, or does it melt it?',
      caught: 'You deserve a point for that. This is the line.',
      fix: [
        ['Q = m L', 'Right. While the snow melts, it stays at 0 degrees Celsius. All of the heat goes into the melting.'],
        ['Q = m L #DT', 'L is the heat for every kilogram, not for every degree.'],
        ['Q = 0 J', 'It is true that the temperature stays the same. But melting still takes heat.']
      ],
      right: [
        { say: 'It takes 334 kilojoules to melt one kilogram of snow. For this snowball, that is 66,800 joules.', w: 'Q = m L = (0.200 kg)(334,000 J/kg) = 66,800 J' },
        { say: 'Divided by 5, that is 13,400 seconds. So it lasts almost 4 hours. Not bad for a sock.', box: 't = [66,800 J | 5.00 W] = 13,400 s', face: 'open' },
        { say: 'Melting the snow takes four times as much heat as warming the water to 20 degrees afterward. So ask first: does it get warmer, or does it melt?', note: '"first it melts, then it gets warmer"' }
      ],
      check: ['Warmer or melting?', 'First ask what the heat does. While ice melts or water boils, the temperature stays the same, and the heat is mass times latent heat.'],
      tell: { model: 'The professor used the formula for warming, but the snow melts. While it melts, it stays at 0 \u00b0C, so the heat is its mass times the latent heat. Before I choose a formula, I would ask whether something gets warmer or melts.',
        keys: ['Melting snow stays at 0 \u00b0C, so the heat is mass times latent heat', 'A way to notice it, for example asking whether it gets warmer or melts'] } }
  ];
})();
