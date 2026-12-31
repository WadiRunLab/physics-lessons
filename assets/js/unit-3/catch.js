/* Unit 3, catch the professor: four rounds. In each one, one mistake is made on purpose. The form is explained in assets/js/catch.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.catches) return; const loop = I.loop, A = 35 * Math.PI / 180, co = Math.cos(A), si = Math.sin(A), LAW = 'No, that line is right. It is Newton\u2019s second law.';

  const pumpkin = (p, x, y) => p.c('o').el(x, y, 22, 17).el(x, y, 9, 17, .7).c('g').l(x, y - 17, x + 3, y - 24, 1.5).c('k');
  /* the belly on the ground at 0,0, the nose to the right */
  const otter = q => q.at(0, -3, p => p.c('o').cv([[-38, -2], [-41, -12], [-30, -22], [-8, -25], [14, -21], [27, -21], [35, -30], [48, -33], [60, -27], [67, -19], [64, -12], [50, -10], [38, -6], [18, -2], [-10, 0], [-38, -2]]).cv([[-38, -18], [-56, -20], [-76, -12], [-92, -2], [-74, -4], [-58, -7], [-41, -8]]).o(41, -34, 3.4).c('k').dot(54, -24, 2).dot(66, -20, 2.7).c('o').cv([[52, -14], [57, -13], [62, -15]], false, .8).l(60, -17, 69, -13, .5).l(59, -15.5, 67, -10, .5).cv([[24, -8], [36, -3], [50, -1], [54, -3]], false, 1.2).cv([[-28, -9], [-40, -3], [-54, 0], [-59, -2]], false, 1.2).cv([[-14, -4], [4, -7], [22, -10]], false, .5).c('k'));

  L.catches['unit-3'] = [
    { id: 'pumpkins', level: 1, title: 'The pumpkin wagon',
      ask: 'You push a wagon full of pumpkins forward with 60.0 N. Friction holds it back with 15.0 N. Together, the wagon and the pumpkins have a mass of 25.0 kg. What is the acceleration?',
      sketch: { w: 400, h: 205, still: 1.6, yard: p => { p.ground(8, 392, 186); },
        wagon: (p, t) => { const u = loop(t, 5, .8), x = 46 * u * u - 16, k = x / 14; p.man(122 + x, 185, 104, { arms: [66, 72], step: t ? x / 8 : .6 }); p.at(156 + x, 185, z => { [22, 69, 116].forEach(a => pumpkin(z, a, -77)); [45.5, 92.5].forEach(a => pumpkin(z, a, -106)); z.r4(0, -62, 138, 35); [26, 112].forEach(a => { z.o(a, -14, 14); [0, Math.PI / 2].forEach(b => z.l(a - 10 * Math.cos(k + b), -14 - 10 * Math.sin(k + b), a + 10 * Math.cos(k + b), -14 + 10 * Math.sin(k + b), .7)); }); }); },
        push: p => { p.dot(226, 29, 3).c('b').a(231, 29, 343, 29, { w: 1.4 }).t('F', 290, 11, { a: 'center' }).c('k'); }, fric: p => { p.c('r').a(221, 29, 193, 29, { w: 1.4 }).t('f', 205, 11, { a: 'center' }).c('k'); } },
      steps: [
        { say: 'You push a wagon full of pumpkins with 60 newtons. Friction holds it back with 15. How quickly does the wagon speed up?', draw: ['yard', 'wagon'] },
        { say: 'What do we know? Your push points forward. Friction points backward. And together, the wagon and the pumpkins have a mass of 25 kilograms.', given: ['F = 60.0 N', 'f = 15.0 N', 'm = 25.0 kg'], draw: ['push', 'fric'] },
        { say: 'Newton\u2019s second law gives me the acceleration. It is the net force, divided by the mass.', w: 'a = [F_{net} | m]', c: 'b', fine: LAW },
        { say: 'So I need the net force. That is all the forces together. 60 plus 15 is 75 newtons.', w: 'F_{net} = 60.0 N + 15.0 N = 75.0 N' }
      ],
      after: [
        { say: 'Now I divide by the mass. 75 divided by 25 is 3. So the acceleration is 3 meters per second squared.', box: 'a = [75.0 N | 25.0 kg] = 3.00 m/s^2' },
        { say: 'So every second, the wagon gets 3 meters per second faster.', note: '"3 m/s more, every second"' }
      ],
      hint: 'Look at the two arrows. Do they help each other?',
      caught: 'You got me. That line is wrong.',
      fix: [
        ['F_{net} = 60.0 N - 15.0 N', 'Right. Friction points the other way, so I have to subtract it.'],
        ['F_{net} = 60.0 N', 'Then friction would do nothing. But it holds the wagon back.'],
        ['F_{net} = 0', 'With a net force of zero, the wagon would not speed up at all.']
      ],
      right: [
        { say: '60 minus 15 is 45 newtons.', w: 'F_{net} = 60.0 N - 15.0 N = 45.0 N' },
        { say: '45 divided by 25 is 1.8. So the acceleration is 1.8 meters per second squared.', box: 'a = [45.0 N | 25.0 kg] = 1.80 m/s^2', face: 'open' },
        { say: 'With my mistake, friction would help you push. So look at the arrows first. The same direction means plus. Opposite directions mean minus.', note: '"same direction: +   opposite: -"' }
      ],
      check: ['Draw the arrows', 'Forces in the same direction add up. Forces in opposite directions work against each other.'],
      tell: { model: 'The professor added friction to the push. But friction points the other way, so it has to be subtracted. In my own work, I would draw both arrows first and check whether they help each other.',
        keys: ['Friction points against the push, so it has to be subtracted', 'A way to notice it, for example drawing the arrows first'] } },

    { id: 'robot', level: 2, title: 'The ping-pong robot',
      ask: 'A robot plays ping-pong. For 0.0400 s, the net force on the ball is 0.540 N. The ball has a mass of 2.70 g and starts from rest. How fast does it fly off?',
      sketch: { w: 400, h: 200, still: .42, table: p => { p.l(98, 152, 392, 152, 1.5).l(98, 159, 392, 159, .8).l(98, 152, 98, 159, .8).l(392, 152, 392, 159, .8).l(126, 159, 122, 192).l(366, 159, 370, 192).l(250, 152, 250, 124, 1.5).l(245, 124, 255, 124, 1.2); },
        robot: p => { p.r4(20, 92, 58, 80).r4(28, 50, 42, 34).l(49, 84, 49, 92).l(49, 50, 49, 37).c('r').o(49, 32, 4.5).c('k').dot(40, 64, 2.6).dot(58, 64, 2.6).arc(49, 68, 8, .35, Math.PI - .35, .9).o(34, 182, 9).o(64, 182, 9).r4(78, 100, 28, 17).c('b').r4(32, 106, 34, 20, .8).l(38, 116, 60, 116, .7).c('k'); },
        ball: (p, t) => { const u = (t % 2.8) / .95; let x = 118, y = 108; if (t && u < 1) { x = 118 + 198 * u; y = 108 + 36 * u - 132 * u * (1 - u); } else if (u >= 1 && u < 1.42) { const v = (u - 1) / .42; x = 316 + 62 * v; y = 144 - 60 * v + 18 * v * v; } p.c('o').o(x, y, 7.5).c('k'); },
        push: p => { p.c('r').a(112, 60, 172, 60, { w: 1.4 }).t('F_{net}', 180, 60).c('k'); } },
      steps: [
        { say: 'This robot plays ping-pong. For 0.04 seconds, the net force on the ball is 0.54 newtons. How fast does the ball fly off?', draw: ['table', 'robot', 'ball'] },
        { say: 'What do we know? The net force, the time, and the mass of the ball. That is 2.7 grams.', given: ['F_{net} = 0.540 N', 't = 0.0400 s', 'm = 2.70 g'], draw: 'push' },
        { say: 'The ball starts from rest. So its speed is the acceleration, times the time.', w: 'v = a t', c: 'b', fine: 'No, that line is right. The longer the push lasts, the faster the ball gets.' },
        { say: 'And the acceleration is the net force, divided by the mass.', w: 'a = [F_{net} | m]', c: 'b', fine: LAW },
        { say: '0.54 divided by 2.7 is 0.2. So the acceleration is 0.2 meters per second squared.', w: 'a = [0.540 N | 2.70 g] = 0.200 m/s^2' }
      ],
      after: [
        { say: 'Now the speed. 0.2 times 0.04 gives me 8 millimeters per second.', box: 'v = (0.200 m/s^2)(0.0400 s) = 0.00800 m/s' },
        { say: 'At that speed, the ball needs almost six minutes to cross the table. It is a very calm robot.', note: '"almost 6 minutes to cross the table"' }
      ],
      hint: 'Would a ping-pong ball fly that slowly? Look at the units.',
      caught: 'Good eye. I hoped you would not see that.',
      fix: [
        ['a = [0.540 N | 0.00270 kg]', 'Right. A newton goes with kilograms. So the grams have to become kilograms first.'],
        ['a = [0.540 N | 0.0270 kg]', 'The idea is right. But count the places again. A kilogram has a thousand grams.'],
        ['a = [2.70 g | 0.540 N]', 'That is upside down. It is the force, divided by the mass.']
      ],
      right: [
        { say: 'First I turn the grams into kilograms. For that, I divide by a thousand.', w: 'm = 2.70 g = 0.00270 kg' },
        { say: 'Now the acceleration is 200 meters per second squared. That is a thousand times as much as before.', w: 'a = [0.540 N | 0.00270 kg] = 200 m/s^2' },
        { say: 'And now the speed. 200 times 0.04 is 8 meters per second.', box: 'v = (200 m/s^2)(0.0400 s) = 8.00 m/s', face: 'open' },
        { say: 'That is about 18 miles per hour. Now it plays ping-pong. When an answer looks strange, check the units first.', note: '"strange answer? check the units"' }
      ],
      check: ['Is the answer possible?', 'A ball that needs almost six minutes to cross the table? When a result looks strange, check the units first.'],
      tell: { model: 'A newton has kilograms in it, so the mass has to be in kilograms, too. The professor left it in grams, and the acceleration came out a thousand times too small. I would ask whether a ball can be that slow, and then check the units.',
        keys: ['The mass has to be in kilograms, not in grams, when the force is in newtons', 'A way to notice it, for example asking whether a ball can be that slow'] } },

    { id: 'teddy', level: 2, title: 'The flying teddy bear',
      ask: 'A balloon lifts a teddy bear with a mass of 0.500 kg. The string pulls the bear up with 7.50 N. What is the acceleration of the bear?',
      sketch: { w: 400, h: 226, still: .9, sky: p => { p.c('s').cloud(76, 70, 88).cloud(336, 150, 76).c('k'); },
        bear: (p, t) => { const y = 4 * Math.sin(t * 1.3), x = 3 * Math.sin(t * .7); p.at(196 + x, 14 + y, z => { z.c('r').cv([[0, 90], [-28, 66], [-40, 34], [-25, 6], [0, -3], [25, 6], [40, 34], [28, 66], [0, 90]]).pl([[0, 90], [-6, 98], [6, 98]], true).cv([[-24, 36], [-20, 22], [-10, 12]], false, .8).c('k').cv([[0, 98], [2, 108], [-1, 118], [0, 127]], false, .8); z.c('o').o(0, 144, 15.5).o(-13, 131, 5.5).o(13, 131, 5.5).el(0, 150, 6.5, 5, .8).el(0, 176, 16, 18).el(0, 178, 9, 11, .7).cv([[-14, 166], [-25, 171], [-30, 181]], false, 1.5).cv([[14, 166], [25, 171], [30, 181]], false, 1.5).el(-10, 197, 6.5, 8.5).el(10, 197, 6.5, 8.5).c('k').dot(-5.5, 141, 1.8).dot(5.5, 141, 1.8).dot(0, 147.6, 2.1); }); },
        up: p => { p.c('b').a(256, 142, 256, 82, { w: 1.4 }).t('T', 275, 100, { a: 'center' }).c('k'); }, down: p => { p.c('r').a(256, 152, 256, 191, { w: 1.4 }).t('"Earth"', 270, 194, { s: 19 }).c('k'); } },
      steps: [
        { say: 'A balloon lifts a teddy bear. The string pulls it up with 7.5 newtons. How quickly does the bear speed up?', draw: ['sky', 'bear'] },
        { say: 'The bear has a mass of 0.5 kilograms. The string pulls it up, and the Earth pulls it down.', given: ['T = 7.50 N', 'm = 0.500 kg'], draw: ['up', 'down'] },
        { say: 'First the net force. Up, I have 7.5. Down, I have 0.5. The difference is 7 newtons, up.', w: 'F_{net} = 7.50 N - 0.500 kg = 7.00 N' }
      ],
      after: [
        { say: 'Newton\u2019s second law gives me the acceleration. It is the net force, divided by the mass.', w: 'a = [F_{net} | m]', c: 'b', fine: LAW },
        { say: '7 divided by 0.5 is 14. So the acceleration is 14 meters per second squared.', box: 'a = [7.00 N | 0.500 kg] = 14.0 m/s^2' },
        { say: 'So the bear speeds up more than a falling stone does. What a balloon.', note: '14.0 m/s^2 > 9.80 m/s^2' }
      ],
      hint: 'Read the units out loud, line by line.',
      caught: 'You caught me. Yes, this is the line.',
      fix: [
        ['F_{net} = T - m g', 'Right. The Earth\u2019s pull on the bear is its weight, and that is mass times g.'],
        ['F_{net} = T + m g', 'Now both are forces. But they point in opposite directions, so I have to subtract.'],
        ['F_{net} = T', 'Then the bear would weigh nothing at all.']
      ],
      right: [
        { say: 'So I need the weight first. 0.5 times 9.8 is 4.9 newtons.', w: 'm g = (0.500 kg)(9.80 m/s^2) = 4.90 N' },
        { say: '7.5 minus 4.9 is 2.6 newtons.', w: 'F_{net} = 7.50 N - 4.90 N = 2.60 N' },
        { say: 'The acceleration is the net force, divided by the mass. That is 5.2 meters per second squared.', box: 'a = [F_{net} | m] = [2.60 N | 0.500 kg] = 5.20 m/s^2', face: 'open' },
        { say: 'Newtons minus kilograms is like dollars minus apples. It cannot work. From a force, I can only subtract another force.', note: '"force - force, never force - mass"' }
      ],
      check: ['Compare the units', 'You can only add or subtract two numbers when they have the same unit.'],
      tell: { model: 'A mass is not a force, but the professor subtracted it from one. The bear is pulled down by its weight, and that is mass times *g*, 4.90 N. I would write the unit after every number, because only newtons can be subtracted from newtons.',
        keys: ['The weight has to be subtracted, and that is mass times *g*, not the mass', 'A way to notice it, for example comparing the units before you subtract'] } },

    { id: 'otter', level: 3, title: 'The otter slide',
      ask: 'An otter with a mass of 10.0 kg slides down a grassy hill on its belly. The hill is tilted by 35.0\u00b0. The coefficient of kinetic friction is 0.300. What is the acceleration of the otter?',
      sketch: { w: 400, h: 216, still: .9, hill: p => { p.l(22, 32, 266, 32 + 244 * si / co, 1.4).l(266, 32 + 244 * si / co, 392, 32 + 244 * si / co, 1.4).c('g'); for (let i = 0; i < 9; i++) { const d = 18 + i * 31; p.at(22 + d * co, 32 + d * si, z => z.l(0, 4, -4, 13, .8).l(5, 4, 5, 14, .8), A); } [292, 322, 352, 380].forEach((x, i) => { const y = 32 + 244 * si / co; p.c('g').l(x, y, x + 1, y - 17 - 5 * (i % 2)).c(i % 2 ? 'o' : 'r').o(x + 1, y - 22 - 5 * (i % 2), 4.5).c('g'); }); p.c('k'); },
        otter: (p, t) => { const u = loop(t, 3.6, 1), d = 96 + 122 * u * u; p.at(22 + d * co, 32 + d * si, otter, A); },
        angle: p => { const y = 32 + 244 * si / co; p.c('s').dash(262, y, 150, y).c('k').arc(266, y, 58, Math.PI, Math.PI + A).t('#t', 192, y - 23, { a: 'center' }); },
        along: p => { p.c('b').a(166, 62, 166 + 90 * co, 62 + 90 * si, { w: 1.4 }).t('56.2 N', 222, 68, { s: 19 }).c('k'); },
        fric1: p => { p.c('r').a(160, 58, 160 - 47 * co, 58 - 47 * si, { w: 1.4 }).t('29.4 N', 152, 22, { s: 19 }).c('k'); }, fric2: p => { p.c('r').a(160, 58, 160 - 39 * co, 58 - 39 * si, { w: 1.4 }).t('24.1 N', 152, 22, { s: 19 }).c('k'); } },
      steps: [
        { say: 'This otter slides down a grassy hill on its belly. There is friction. How quickly does the otter speed up?', draw: ['hill', 'otter'] },
        { say: 'What do we know? The mass, the angle of the hill, and the coefficient of friction.', given: ['m = 10.0 kg', '#t = 35.0#o', '#m_k = 0.300'], draw: 'angle' },
        { say: 'I want the acceleration. That is the net force, divided by the mass.', w: 'a = [F_{net} | m]', c: 'b', fine: LAW },
        { say: 'So I need the forces. First the weight. 10 times 9.8 is 98 newtons.', w: 'm g = (10.0 kg)(9.80 m/s^2) = 98.0 N', fine: 'No, that line is right. The weight is mass times g.' },
        { say: 'Only a part of the weight pulls the otter down along the hill. With the sine of 35 degrees, that part is 56.2 newtons.', w: 'm g sin #t = (98.0 N) sin 35.0#o = 56.2 N', fine: 'No, that line is right. The sine gives the part along the hill.', draw: 'along' },
        { say: 'Next, friction. For that, I need the normal force. The hill carries the otter, so it is the whole weight, 98 newtons.', w: 'N = m g = 98.0 N' }
      ],
      after: [
        { say: 'Friction is 0.3 times the normal force. That is 29.4 newtons, up the hill.', w: 'f = #m_k N = (0.300)(98.0 N) = 29.4 N', draw: 'fric1' },
        { say: '56.2 minus 29.4 is 26.8 newtons.', w: 'F_{net} = 56.2 N - 29.4 N = 26.8 N' },
        { say: 'I divide by the mass. The acceleration is 2.68 meters per second squared.', box: 'a = [26.8 N | 10.0 kg] = 2.68 m/s^2' }
      ],
      hint: 'How hard does the otter press on the hill? Think of a very steep hill.',
      caught: 'You are hard to fool. That is the line.',
      fix: [
        ['N = m g cos #t', 'Right. The hill only has to hold the part of the weight that points straight into it.'],
        ['N = m g sin #t', 'That is the part along the hill. It does not press on the hill.'],
        ['N = 0', 'Then the otter would not touch the hill at all.']
      ],
      right: [
        { say: 'With the cosine of 35 degrees, the normal force is only 80.3 newtons.', w: 'N = (98.0 N) cos 35.0#o = 80.3 N' },
        { say: 'So friction is smaller, too. 0.3 times 80.3 is 24.1 newtons.', w: 'f = #m_k N = (0.300)(80.3 N) = 24.1 N', draw: 'fric2' },
        { say: '56.2 minus 24.1 is 32.1 newtons.', w: 'F_{net} = 56.2 N - 24.1 N = 32.1 N' },
        { say: 'And the acceleration is 3.21 meters per second squared.', box: 'a = [32.1 N | 10.0 kg] = 3.21 m/s^2', face: 'open' },
        { say: 'On flat ground, I would have been right. But try the extremes. If the hill were a wall, the otter would not press on it at all.', note: '"flat: N = the weight,  wall: N = 0"' }
      ],
      check: ['Try the extremes', 'What if the hill were flat? What if it were a wall? A line that is right has to work for both.'],
      tell: { model: 'On a slope, the normal force is not as big as the weight. A part of the weight points along the hill, and only the part with the cosine presses on it. I would test my formula with a wall, where the otter would not press at all.',
        keys: ['The normal force balances only the part of the weight that points into the hill', 'A way to notice it, for example trying flat ground and a wall'] } }
  ];
})();
