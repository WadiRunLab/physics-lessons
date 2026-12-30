/* Unit 3 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, G = 9.8;

  L.boards['unit-3'] = [
    /* ---------- easy ---------- */
    { id: 'piano', stop: 'inertia', level: 1, title: 'Keep the piano rolling', v: { a: 300, b: 250 },
      own: r => { const a = r.step(180, 340, 10); let b; do b = r.step(120, 320, 10); while (b === a); return { a, b }; },
      make: q => {
        const F = q.a + q.b;
        return { ask: 'Two movers push a piano across a stage, one with ' + q.a + ' N and the other with ' + q.b + ' N, both to the right. The piano rolls at a steady speed. How big is the friction force?', ans: F, unit: 'N', hint: 'A steady velocity means that the net force is zero.', traps: [[Math.abs(q.a - q.b), 'Both push the same way, so their forces add up.'], [F / 2, 'Friction has to hold against both movers together.'], [-F, 'The size is right, and the force does point backward. The question asks only how big it is.']],
          sketch: { w: 400, h: 190, still: 1.2, stage: p => { p.ground(8, 392, 166); },
            piano: (p, t) => { const x = 34 * loop(t, 6, .6), k = t * 4.2; [[96, 0], [134, 1.4]].forEach(([m, h], i) => p.c(i ? 'k' : 'k').man(m + x, 165, 84, { arms: [66, 72], step: t ? k + h : .5 + h })); p.at(172 + x, 165, z => { z.r4(0, -56, 128, 20).r4(-15, -50, 15, 9).l(12, -36, 12, -8).l(62, -36, 62, -8).l(116, -36, 116, -8).o(12, -4, 4).o(62, -4, 4).o(116, -4, 4).cv([[6, -57], [22, -88], [52, -107], [92, -104], [121, -84], [127, -57]]).l(118, -57, 104, -98); }); },
            push: p => { p.c('b').a(150, 30, 262, 30, { w: 1.3 }).t(q.a + ' N + ' + q.b + ' N', 206, 14, { a: 'center' }); }, fric: p => { p.c('r').a(392, 30, 280, 30, { w: 1.3 }).t('f', 336, 14, { a: 'center' }); } },
          steps: [
            { say: 'Two movers push a piano across a stage. One pushes with ' + q.a + ' newtons, the other with ' + q.b + '. The piano rolls along at a steady speed. How strongly does friction hold it back?', draw: ['stage', 'piano'] },
            { ask: { q: 'The piano moves to the right. So is the net force to the right, too?', a: 0, options: [['No, the net force is zero', 'Right. A steady velocity means that all the forces together cancel.'], ['Yes, or it would stop', 'With a net force to the right, it would get faster and faster. But its speed stays the same.'], ['Yes, but only a small one', 'Even a small net force would make it faster and faster. Its speed stays the same.']] } },
            { say: 'That is Newton\u2019s first law. The velocity does not change, so the net force is zero.', w: 'F_{net} = 0', c: 'b' },
            { say: 'To the right we have both pushes. To the left, friction. Together they make zero.', draw: ['push', 'fric'], w: q.a + ' N + ' + q.b + ' N - f = 0' },
            { say: 'So friction is exactly as strong as both movers together: ' + F + ' newtons.', box: 'f = ' + q.a + ' N + ' + q.b + ' N = ' + F + ' N', face: 'open' },
            { say: 'And if they stop pushing? Then only friction is left, and it slows the piano down. Without friction, the piano would keep rolling with no push at all. The push is only needed to balance the friction.', note: '"no friction, no push needed"' }
          ] };
      } },

    { id: 'moonbag', stop: 'weight', level: 1, title: 'A toolbox on the Moon', v: { m: 12 },
      own: r => ({ m: r.pick([5, 8, 9, 10, 14, 15, 16, 18, 20, 25]) }),
      make: q => {
        const e = q.m * G, w = q.m * 1.62, m = f(q.m, 1);
        return { ask: 'A toolbox has a mass of ' + m + ' kg. What does it weigh on the Moon, where *g* is 1.62 m/s^{2}?', ans: w, unit: 'N', hint: 'Weight is mass times *g*. Take the *g* of the Moon.', traps: [[e, 'That is its weight on Earth. On the Moon, *g* is 1.62 m/s^{2}.'], [q.m, 'That is the mass. The weight is a force, in newtons.'], [q.m / 6, 'You divided the mass by 6. But the mass does not change. The weight is mass times *g*: use 1.62 m/s^{2}.'], [q.m / 1.62, 'You divided. Weight is mass times *g*.']],
          sketch: { w: 400, h: 215, still: .5, worlds: p => { p.c('b').arc(100, 330, 150, -2.25, -.89).c('g').cv([[52, 196], [66, 191], [80, 197], [72, 206]]).cv([[118, 188], [138, 190], [140, 200], [124, 204]]).c('s').arc(300, 330, 150, -2.25, -.89).o(262, 199, 6).o(312, 193, 9).o(343, 205, 5).c('k').t('"Earth"', 28, 172, { s: 18 }).t('"Moon"', 352, 172, { s: 18, a: 'center' }); [100, 300].forEach(x => p.l(x - 34, 14, x + 34, 14, 1.6)); },
            bags: (p, t) => { [[100, 62, 1.9], [300, 16, 1.2]].forEach(([x, d, w]) => { const y = 14 + 30 + d + (t ? 4 * Math.exp(-t * .35) * Math.sin(t * 6 / w) : 0); p.zig(x, 14, x, y, 7, 7); p.r4(x - 24, y + 11, 48, 28).pl([[x - 9, y + 11], [x - 9, y + 3], [x + 9, y + 3], [x + 9, y + 11]]).l(x, y, x, y + 3).l(x - 24, y + 21, x + 24, y + 21, .7).c('r').c('k'); }); },
            pull: p => { p.c('r').a(144, 96, 144, 160, { w: 1.3 }).a(344, 60, 344, 73, { w: 1.3, h: 8 }).c('k'); } },
          steps: [
            { say: 'An astronaut packs a toolbox with a mass of ' + q.m + ' kilograms. How heavy is it on Earth? And how heavy is it on the Moon?', draw: ['worlds', 'bags'] },
            { say: 'The mass tells you how much stuff is in the box. That does not change on the trip. But the Moon pulls less than the Earth.', given: ['m = ' + m + ' kg', 'g_{Earth} = 9.80 m/s^2', 'g_{Moon} = 1.62 m/s^2'], draw: 'pull' },
            { say: 'Weight is the pull of gravity on the box: mass times g.', w: 'w = m g', c: 'b' },
            { say: 'First on Earth. ' + q.m + ' times 9.80 makes ' + s(e, 3) + ' newtons.', w: 'w_{Earth} = (' + m + ' kg)(9.80 m/s^2) = ' + s(e, 3) + ' N' },
            { ask: { q: 'And on the Moon? What do I change?', a: 1, options: [['The mass', 'The box is the same. Nobody took anything out of it.'], ['Only g', 'Right. The mass stays, and g is smaller.'], ['Both, the mass and g', 'The mass stays the same everywhere. Only the pull is different.']] } },
            { say: q.m + ' times 1.62 makes ' + s(w, 3) + ' newtons.', box: 'w_{Moon} = (' + m + ' kg)(1.62 m/s^2) = ' + s(w, 3) + ' N', face: 'open' },
            { say: 'On the Moon, it weighs only one sixth as much. But be careful. If you kick the box there, your toe hurts just as much as on Earth. Its mass is still ' + q.m + ' kilograms.', note: '9.80 / 1.62 ~= 6' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'kick', stop: 'force', level: 2, title: 'The penalty kick', v: { v: 24, t: .012 },
      own: r => ({ v: r.pick([18, 20, 21, 25, 27, 28, 30]), t: r.pick([.01, .012, .015]) }),
      make: q => {
        const m = .43, a = q.v / q.t, F = m * a, v = f(q.v, 1), t = f(q.t, 4), kg = Math.round(F / G);
        return { ask: 'A soccer ball with a mass of 0.430 kg lies still. A foot kicks it for ' + t + ' s, and it leaves at ' + v + ' m/s. How strong is the average push of the foot?', ans: F, unit: 'N', hint: 'Find the acceleration first: change in velocity divided by time.', traps: [[a, 'That is the acceleration in m/s^{2}. Now multiply by the mass.'], [m * q.v, 'You left out the time. The foot has only ' + t + ' s for this.'], [m * q.v * q.t, 'You multiplied by the time. Acceleration is the change in velocity divided by the time.']],
          sketch: { w: 400, h: 190, still: .75, field: p => { p.ground(8, 392, 168).l(330, 167, 330, 74, 1.5).l(330, 74, 372, 84).l(372, 84, 384, 167).c('s'); for (let i = 1; i < 5; i++) p.l(330 + i * 10, 76 + i * 2.6, 330 + i * 12.5, 167, .6); for (let i = 1; i < 5; i++) p.l(330, 74 + i * 19, 373 + i * 2.6, 84 + i * 17, .6); p.c('k'); },
            shot: (p, t0) => { const u = (t0 % 3.4) / 1.1, k = Math.min(1, Math.max(0, u - .5) / 1.1), swing = u < .5 ? -1.1 + 1.9 * u * 2 : .8 - .6 * Math.min(1, u - .5), a0 = t0 ? swing : -.7; p.at(74, 166, z => { z.o(0, -92, 11).l(0, -81, 4, -44).l(1, -73, -20, -58).l(1, -73, 24, -64).pl([[4, -44], [-6, -22], [-10, 0], [0, 0]]); z.at(4, -44, w => w.pl([[0, 0], [2, 23], [0, 44], [12, 46]]), -a0); }); const x = 100 + 246 * k, y = 156 - 150 * k * (1 - k) * .9 - 30 * k; p.o(x, y, 10); p.at(x, y, z => { z.pl([[-4, -3], [0, -6], [4, -3], [3, 2], [-3, 2]], true, .7); }, k * 9); },
            arrow: p => { p.c('r').a(116, 120, 184, 100, { w: 1.4 }).t('F = ?', 168, 80, { a: 'center' }); } },
          steps: [
            { say: 'A penalty kick. The ball lies still. The foot touches it for only ' + f(q.t * 1000) + ' thousandths of a second, and then the ball flies off at ' + q.v + ' meters per second. How hard did the foot push?', draw: ['field', 'shot'] },
            { say: 'What do we know?', given: ['m = 0.430 kg', '#Dv = ' + v + ' m/s', '#Dt = ' + t + ' s'], draw: 'arrow' },
            { ask: { q: 'I want to use Newton\u2019s second law: force is mass times acceleration. What is still missing?', a: 2, options: [['The mass', 'We know it: 0.43 kilograms.'], ['The distance to the goal', 'The foot does not care how far away the goal is.'], ['The acceleration', 'Right. But we can get it: we know the change in velocity and the time.']] } },
            { say: 'Acceleration is the change in velocity, divided by the time. That gives ' + f(+s(a, 3).replace(/,/g, '')) + ' meters per second squared.', w: 'a = [#Dv | #Dt] = [' + v + ' m/s | ' + t + ' s] = ' + s(a, 3) + ' m/s^2' },
            { say: 'That is an enormous number, about ' + Math.round(a / G / 10) * 10 + ' times as much as in free fall. But it lasts only a moment.', note: s(a, 3) + ' / 9.80 ~= ' + Math.round(a / G / 10) * 10 },
            { say: 'Force is mass times acceleration. So I multiply by the mass of the ball. That makes ' + f(+s(F, 3).replace(/,/g, '')) + ' newtons.', box: 'F = m a = (0.430 kg)(' + s(a, 3) + ' m/s^2) = ' + s(F, 3) + ' N', face: 'open' },
            { say: 'For this short moment, the push is as big as the weight of a person with a mass of ' + kg + ' kilograms.', note: f(+s(F, 3).replace(/,/g, '')) + ' N / (9.80 m/s^2) ~= ' + kg + ' kg' },
            { ask: { q: 'And how hard does the ball push back on the foot?', a: 0, options: [['Exactly as hard', 'Yes. Newton\u2019s third law. And the foot can feel it.'], ['Less, because it is light', 'The mass doesn\u2019t matter for this. Think of Newton\u2019s third law.'], ['Not at all', 'Anyone who has kicked a ball barefoot knows better. Think of Newton\u2019s third law.']] } }
          ] };
      } },

    { id: 'skaters', stop: 'pairs', level: 2, title: 'Two skaters', v: { m: 80, n: 50, F: 100, t: .6 },
      own: r => { const [m, n, F, t] = r.pick([[75, 50, 150, .4], [90, 45, 90, .6], [80, 40, 120, .6], [60, 40, 90, .4], [80, 50, 120, .5], [75, 60, 90, .5], [90, 60, 90, .6], [80, 60, 120, .6], [75, 40, 120, .5], [80, 50, 80, .6]]); return { m, n, F, t }; },
      make: q => {
        const a = q.F / q.m, b = q.F / q.n, u = a * q.t, w = b * q.t, t = f(q.t, 3);
        return { ask: 'Two skaters stand still on smooth ice. The ' + q.m + '-kg skater pushes the ' + q.n + '-kg skater with ' + q.F + ' N for ' + t + ' s. How fast does the heavier one glide away?', ans: u, unit: 'm/s', hint: 'The heavier skater is pushed back with the same force. Find their acceleration, then the velocity after ' + t + ' s.', traps: [[w, 'That is the speed of the lighter skater. Use the mass of the heavier one.'], [a, 'That is the acceleration. It lasts for only ' + t + ' s.'], [0, 'Whoever pushes is pushed back just as hard. So the heavier skater moves, too.']].filter(z => z[0] !== 0),
          sketch: { w: 400, h: 175, still: 1.3, ice: p => { p.c('b').l(10, 150, 390, 150).c('s').l(60, 160, 96, 160, .7).l(210, 164, 262, 164, .7).l(320, 158, 350, 158, .7).c('k'); },
            pair: (p, z) => { const k = z % 4.6, d = Math.max(0, k - .9), x1 = Math.max(30, 176 - 58 * u * d), x2 = Math.min(372, 222 + 58 * w * d), on = z > 0 && d > 0; p.man(x1, 146, 104, { arms: on ? [40, 60] : [78, 84] }).man(x2, 146, 88, { face: -1, arms: on ? [40, 60] : [76, 84] }).c('s').l(x1 - 12, 149, x1 + 26, 149, 1.5).l(x2 - 24, 149, x2 + 12, 149, 1.5).c('k'); },
            names: p => { p.t(q.m + ' kg', 128, 24, { a: 'center' }).t(q.n + ' kg', 268, 24, { a: 'center' }); }, push: p => { p.c('r').a(248, 100, 318, 100, { w: 1.4 }).t(q.F + ' N', 350, 100, { a: 'center' }).a(150, 100, 80, 100, { w: 1.4 }).t(q.F + ' N', 46, 100, { a: 'center' }); } },
          steps: [
            { say: 'Two skaters stand still on smooth ice. The heavier one pushes the lighter one, with ' + q.F + ' newtons, for ' + f(q.t, 1) + ' seconds. I call the heavier one number 1, and the lighter one number 2.', draw: ['ice', 'pair', 'names'] },
            { ask: { q: 'Who gets pushed?', a: 1, options: [['Only the lighter one', 'Nobody can push without being pushed. That is Newton\u2019s third law.'], ['Both, equally hard', 'Right. The same ' + q.F + ' newtons act on both, in opposite directions.'], ['Both, but the lighter one harder', 'The two forces are always equal. What will be different is something else.']] } },
            { say: 'Every force has a partner of the same size. ' + q.F + ' newtons to the right, and ' + q.F + ' newtons to the left.', draw: 'push', w: 'F_{"on 1"} = -F_{"on 2"}', c: 'b' },
            { say: 'But the masses are different. So the same force makes two different accelerations.', w: ['a_1 = [' + q.F + ' N | ' + q.m + ' kg] = ' + s(a, 3) + ' m/s^2', 'a_2 = [' + q.F + ' N | ' + q.n + ' kg] = ' + s(b, 3) + ' m/s^2'] },
            { say: 'They start from rest. So the speed is acceleration times time. The lighter one glides away at ' + s(w, 3) + ' meters per second.', w: 'v_2 = a_2 t = (' + s(b, 3) + ' m/s^2)(' + t + ' s) = ' + s(w, 3) + ' m/s' },
            { say: 'And the heavier one glides the other way, at ' + s(u, 3) + ' meters per second.', box: 'v_1 = (' + s(a, 3) + ' m/s^2)(' + t + ' s) = ' + s(u, 3) + ' m/s', face: 'open' },
            { say: 'Here is a quick check. Both got the same force for the same time, so mass times speed has to be the same for both. ' + s(q.m * u, 2) + ' on one side, ' + s(q.n * w, 2) + ' on the other. It is.', note: q.m + ' * ' + s(u, 3) + ' ~= ' + q.n + ' * ' + s(w, 3) + ' ~= ' + s(q.m * u, 2) + ' {g:#v}' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'sleds', stop: 'diagrams', level: 3, title: 'Two sleds, two ropes', v: { A: 40, B: 20, a: 3 },
      own: r => { let q; do q = { A: r.pick([30, 40, 50, 60]), B: r.pick([20, 30, 45, 50]), a: r.pick([1.5, 2, 2.5, 3]) }; while (q.A === q.B || q.A * q.a % 1 || q.B * q.a % 1); return q; },
      make: q => {
        const F = (q.A + q.B) * q.a, T = q.B * q.a, N = q.A * q.a, a = f(q.a, 2);
        return { ask: 'A snowmobile pulls two sleds in a row, with ' + f(F) + ' N. The front sled has a mass of ' + q.A + ' kg, the rear one ' + q.B + ' kg. There is hardly any friction. How big is the tension in the rope between the two sleds?', ans: T, unit: 'N', hint: 'Look at both sleds together first, and find the acceleration. Then look only at the rear sled.', traps: [[F, 'That is the pull on both sleds together. The rope in between only has to pull the rear one.'], [N, 'That is the net force on the front sled. Look at the rear sled.'], [F / 2, 'The tension does not split in half. It depends on the masses.']].filter(z => Math.abs(z[0] - T) > .02 * T),
          sketch: { w: 400, h: 195, still: .8, snow: p => { p.cv([[8, 152], [120, 149], [260, 153], [392, 150]]).c('s').l(40, 166, 66, 166, .7).l(150, 170, 186, 170, .7).l(290, 164, 330, 164, .7).c('k'); },
            train: (p, t) => { const u = loop(t, 3.2, .5), x = 34 * u * u; const sled = (sx, w, h, n) => p.r4(sx, 141 - h, w, h).t(n, sx + w / 2, 141 - h / 2, { a: 'center', s: 19 }).cv([[sx - 6, 148], [sx + w, 148], [sx + w + 10, 144], [sx + w + 13, 136]]).l(sx + 8, 141, sx + 8, 148).l(sx + w - 8, 141, sx + w - 8, 148); sled(16 + x, 62, 36, 'B'); sled(130 + x, 62, 36, 'A'); p.c('o').l(91 + x, 137, 130 + x, 126).l(205 + x, 137, 262 + x, 126).c('k'); p.at(262 + x, 148, z => { z.cv([[0, -8], [2, -28], [22, -32], [34, -30], [48, -44], [58, -28], [80, -20], [86, -8]]).l(0, -8, 86, -8).cv([[4, -6], [10, 0], [48, 0], [56, -7]]).cv([[60, -8], [70, 0], [96, 0], [102, -8]]).man(22, -24, 56, { sit: 1, arms: [70, 74] }); }); },
            both: p => { p.c('g').add(I.smooth([[4, 128], [10, 96], [60, 84], [150, 80], [212, 92], [222, 128], [212, 162], [110, 170], [20, 164], [4, 128]])).t('A + B', 112, 62, { a: 'center' }); }, rear: p => { p.c('r').add(I.smooth([[6, 126], [16, 100], [50, 91], [86, 98], [98, 126], [87, 154], [48, 163], [14, 155], [6, 126]])).a(86, 192, 148, 192, { w: 1.3 }).t('T = ?', 166, 190); } },
          steps: [
            { say: 'A snowmobile pulls two sleds in a row, with ' + f(F) + ' newtons. The snow is smooth, so we ignore friction. I call the front sled A, and the rear sled B. How strong must the rope between them be?', draw: ['snow', 'train'], given: ['F = ' + f(F) + ' N', 'm_A = ' + q.A + ' kg', 'm_B = ' + q.B + ' kg'] },
            { ask: { q: 'There are two ropes. Which one is pulled harder?', a: 0, options: [['The front one', 'Yes. It has to pull both sleds. The rope in between only pulls the rear one.'], ['The one in between', 'How many sleds does each rope have to pull?'], ['Both the same', 'How many sleds does each rope have to pull?']] } },
            { say: 'The trick is to choose what I look at. First I take both sleds together, as if they were one thing. The only pull from outside is the front rope.', draw: 'both', w: 'F = (m_A + m_B) a', c: 'b' },
            { say: f(F) + ' newtons, for ' + (q.A + q.B) + ' kilograms. That gives an acceleration of ' + s(q.a, q.a % 1 ? 2 : 1) + ' meters per second squared.', w: 'a = [' + f(F) + ' N | ' + q.A + ' kg + ' + q.B + ' kg] = ' + a + ' m/s^2' },
            { say: 'Both sleds have this acceleration. Now I look only at the rear sled. What pulls it? Only the rope in between.', draw: 'rear', w: 'T = m_B a', c: 'b' },
            { say: q.B + ' kilograms, times ' + s(q.a, q.a % 1 ? 2 : 1) + '. That rope has a tension of ' + f(T) + ' newtons.', box: 'T = (' + q.B + ' kg)(' + a + ' m/s^2) = ' + f(T) + ' N', face: 'open' },
            { ask: { q: 'Let\u2019s test it with the front sled. The front rope pulls it forward, and the rope in between pulls it back. What is the net force on it, in newtons?', ans: N, unit: 'N', hint: 'Take the pull of the front rope, and subtract the tension that you just found.', word: f(N) + ' newtons', say: 'Right.' } },
            { say: 'And ' + f(N) + ' newtons, for ' + q.A + ' kilograms, is again ' + s(q.a, q.a % 1 ? 2 : 1) + '. All parts fit together.', note: '[' + f(F) + ' N - ' + f(T) + ' N | ' + q.A + ' kg] = ' + a + ' m/s^2 {g:#v}' }
          ] };
      } },

    { id: 'skid', stop: 'friction', level: 3, title: 'Skid marks don\u2019t lie', v: { d: 36, k: .7 },
      own: r => ({ d: r.pick([12, 16, 20, 25, 30, 40, 45, 50]), k: r.pick([.6, .65, .7, .75, .8]) }),
      make: q => {
        const a = q.k * G, v = Math.sqrt(2 * a * q.d), mph = v * 2.237, d = f(q.d, 1), k = f(q.k, 3), A = s(a, 3), fast = mph > 37;
        return { ask: 'A car skids to a stop on a flat, dry road. Its skid marks are ' + d + ' m long. The coefficient of kinetic friction is ' + k + '. How fast was it when the wheels locked?', ans: v, unit: 'm/s', hint: 'Only friction slows the car down: \u03bc_{k}*mg* = *ma*. Then use *v*^{2} = 2*ad*.', traps: [[2 * a * q.d, 'Don\u2019t forget the square root.'], [a, 'That is how fast the car slows down, in m/s^{2}. Now find the speed.'], [Math.sqrt(2 * G * q.d), 'You left out the coefficient of friction.'], [Math.sqrt(a * q.d), 'The 2 under the root is missing: *v*^{2} = 2*ad*.']],
          sketch: { w: 400, h: 180, still: 3, road: p => { p.l(8, 86, 392, 86).l(8, 140, 392, 140).c('s').dash(12, 113, 390, 113, 26).c('k'); },
            car: (p, t) => { const u = t % 5 < 3 ? (t % 5) / 3 : 1, x = 70 + 254 * (1 - (1 - u) * (1 - u)); p.c('s'); if (x > 72) p.l(48, 134, x - 24, 134, 2.4).l(66, 138, x + 18, 138, 2.4); p.c('k').car(x, 139, 84); }, marks: p => { p.dim(48, 164, 300, 164, ''); p.t(d + ' m', 330, 164, { a: 'center' }); },
            fr: p => { p.c('r').a(278, 60, 208, 60, { w: 1.4 }).t('f = #m_k N', 242, 40, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'There was an accident. The driver says: I was doing 35 miles per hour. The police measure the skid marks. ' + s(q.d, 2) + ' meters. Did the driver tell the truth?', draw: ['road', 'car', 'marks'] },
            { say: 'For dry rubber on a dry road, the coefficient of friction is about ' + q.k + '.', given: ['d = ' + d + ' m', '#m_k = ' + k, 'g = 9.80 m/s^2'] },
            { say: 'The wheels are locked, so only friction slows the car down. Friction is the coefficient times the normal force. On a flat road, the normal force is the weight, m times g. And by Newton\u2019s second law, this force is mass times acceleration.', draw: 'fr', w: 'm a = #m_k m g', c: 'b' },
            { ask: { q: 'Nobody told us the mass of the car. Is that a problem?', a: 0, options: [['No, the mass cancels', 'Right. It is on both sides. With the same tires, a full car would slide just as far as an empty one.'], ['Yes, we have to ask for it', 'Look at the equation again. Where do you see the mass?'], ['No, all cars have about the same mass', 'They don\u2019t. But look at the equation. Where do you see the mass?']] } },
            { say: 'So I cross it out on both sides. The car slows down by ' + A + ' meters per second, every second.', w: ['!{m} a = #m_k !{m} g', 'a = (' + k + ')(9.80 m/s^2) = ' + A + ' m/s^2'] },
            { say: 'Now I need an equation from unit 2. No time is given, only the distance. The car ends at rest, so v squared is 2 a d.', w: 'v^2 = 2 a d', c: 'b' },
            { say: 'I put in the numbers and take the square root. ' + s(v, 3) + ' meters per second.', box: 'v = sqrt{2 (' + A + ' m/s^2)(' + d + ' m)} = ' + s(v, 3) + ' m/s', face: 'open' },
            { say: 'That is ' + Math.round(mph) + ' miles per hour. ' + (fast ? 'Not 35. The road remembers.' : mph < 33 ? 'Even less than 35. So the driver was not too fast.' : 'So the driver told the truth.'), note: s(v, 3) + ' m/s ~= ' + Math.round(mph) + ' mi/h' },
            { say: 'One more surprise. At 35 miles per hour, the marks would have been ' + Math.round(Math.pow(35 / 2.237, 2) / 2 / a) + ' meters long. The distance grows with the square of the speed. Twice as fast means 4 times as far.', note: '35 mi/h -> ' + Math.round(Math.pow(35 / 2.237, 2) / 2 / a) + ' m' }
          ] };
      } }
  ];
})();
