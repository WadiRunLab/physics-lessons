/* Stop 3. Rolling down a slope: which shape wins, and where the energy goes. Two cans of soup. OpenStax 10.4 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, C = L.c10, TAU = D.TAU, G = C.G, F = L.frac, WOOD = '#c08a4e', IRON = '#8089a6';
  /* k in I = k M R^2; the ice block slides without friction and does not turn */
  const K = { ball: .4, disk: .5, shell: 2 / 3, ring: 1, ice: 0 }, NAME = { ball: 'ball', disk: 'disk', shell: 'hollow ball', ring: 'ring', ice: 'ice block' };

  L.sims.ramp = lab => {
    let t = 0, run = false; const how = () => lab.v.how, lanes = () => [{ kind: lab.v.a, k: K[lab.v.a], R: .2, c: WOOD, name: NAME[lab.v.a] }, { kind: lab.v.b, k: K[lab.v.b], R: how() === 'small' ? .1 : .2, c: how() === 'heavy' ? IRON : WOOD, name: NAME[lab.v.b] }], T = i => C.rolling(lanes()[i].k, 0).T, end = () => Math.max(T(0), T(1)) + .1, over = i => t >= T(i), beat = () => lab.memo.beat = lab.memo.beat || {};
    const done = () => {
      run = false; const { a, b } = lab.v, tie = a === b, first = K[a] < K[b] ? a : b, s = i => L.fix(T(i), 2) + ' s'; let more = '';
      if (tie && a !== 'ice') { if (how() === 'heavy' && a === 'disk') lab.hit('mass'); if (how() === 'small') lab.hit('size'); } const o = a === 'ball' ? b : b === 'ball' ? a : ''; if (['disk', 'ring', 'shell'].includes(o)) { beat()[o] = 1; lab.save(); lab.drawTasks(); if (Object.keys(beat()).length === 3) lab.hit('best'); }
      if ((a === 'ice' || b === 'ice') && !tie) { const q = a === 'ice' ? b : a; if (q === 'ring') lab.hit('half'); else if (lab.memo.t.best && !lab.memo.t.half) more = ' The ' + NAME[q] + ' has put ' + Math.round(100 * K[q] / (1 + K[q])) + '% of its energy into turning.'; }
      lab.note((tie ? 'A tie. Both need ' + s(0) + '.' : 'The ' + NAME[first] + ' wins, ' + s(first === a ? 0 : 1) + ' against ' + s(first === a ? 1 : 0) + '.') + more, tie ? '' : 'ok');
    };
    const shape = [['ball', 'Ball'], ['disk', 'Disk'], ['shell', 'Hollow ball'], ['ring', 'Ring'], ['ice', 'Ice block']];
    return {
      controls: [
        { k: 'a', type: 'pick', name: 'Lane 1', def: 'disk', options: shape }, { k: 'b', type: 'pick', name: 'Lane 2', def: 'disk', options: shape },
        { k: 'how', type: 'pick', name: 'The one in lane 2 is', def: 'same', options: [['same', 'as big, as heavy'], ['heavy', '10 times as heavy'], ['small', 'half as big']] },
        { k: 'go', type: 'button', name: 'Start the race', main: true, press() { t = 0; run = true; lab.note(''); } }],
      change() { t = 0; run = false; lab.note(''); },
      meters: [{ name: 'Lane 1', val: () => L.fix(Math.min(t, T(0)), 2) + '\u00a0s' }, { name: 'Lane 2', val: () => L.fix(Math.min(t, T(1)), 2) + '\u00a0s' }],
      tasks: [
        { id: 'mass', ask: 'Put two disks on the ramp. Make the one in lane 2 ten times as heavy. Which one wins?', say: 'It is a tie: 1.88 s for both. The heavy disk is pulled ten times as hard, but it is also ten times as hard to get moving.' },
        { id: 'size', ask: 'Two of the same shape again, but now the one in lane 2 is half as big.', say: 'It is a tie again, so the size does not matter either. What does?' },
        { id: 'best', ask: 'Which of the four things that roll is the fastest? Find it, and let it beat the other three.', count: () => Object.keys(beat()).length + ' of 3', hint: 'Race two different shapes. Keep the winner and try the next one.', say: 'The solid ball beats the disk, the hollow ball and the ring. Look at the bars: it puts the smallest part of its energy into turning.' },
        { id: 'half', ask: 'The ice block slides without any friction and does not turn. Race it against the shape that puts exactly half of its energy into turning.', hint: 'Look at the bars after a race. Where are the two parts equally long?', say: 'It is the ring: 50% moving along, 50% turning. The ice block puts nothing into turning, so it is faster than everything that rolls.' }],
      height: w => w < 600 ? 330 : 380,
      describe: () => { const q = lanes(); return 'Two lanes on a ramp, 3 meters long and 15 degrees steep. In lane 1 a ' + q[0].name + ', in lane 2 a ' + q[1].name + (how() === 'heavy' ? ', ten times as heavy.' : how() === 'small' ? ', half as big.' : '.') + (over(0) && over(1) ? ' Lane 1 needed ' + L.fix(T(0), 2) + ' seconds, lane 2 needed ' + L.fix(T(1), 2) + ' seconds.' + q.map((e, i) => ' In lane ' + (i + 1) + ', ' + Math.round(100 * e.k / (1 + e.k)) + ' percent of the energy went into turning.').join('') : ''); },
      tick(dt) { if (!run) return false; t += dt / 2; if (t >= end()) done(); return run; },
      draw(g, w, h) { C.race(g, w, h, lanes(), t); }
    };
  };

  /* Two cans on the same ramp: 0.05 kg of steel and 0.35 kg of soup each. Frozen soup turns with the can like a solid disk. Liquid soup is taken as a liquid without inner friction: it does not turn at all. */
  L.sims.cans = lab => {
    let t = 0, run = false; const none = () => lab.v.fill === 'none', lanes = () => [none() ? { kind: 'can', empty: true, k: 1, R: .25, name: 'empty can' } : { kind: 'can', frozen: true, k: (.05 + .5 * .35) / .4, R: .25, name: 'frozen soup' }, { kind: 'can', k: .05 / .4, R: .25, name: 'liquid soup' }], T = i => C.rolling(lanes()[i].k, 0).T, end = () => Math.max(T(0), T(1)) + .1, over = () => t >= end();
    const done = () => { run = false; const b = lab.v.bet; lab.note('Can 2 wins, ' + L.fix(T(1), 2) + ' s against ' + L.fix(T(0), 2) + ' s.' + (none() || lab.memo.t.bet ? '' : b === 'b' ? ' You were right.' : ' Look inside both cans while they roll.'), 'ok'); if (!none() && b) lab.hit('bet'); if (none()) lab.hit('slow'); };
    return {
      controls: [
        { k: 'bet', type: 'pick', name: 'Which can will win?', def: '', options: [['a', 'Can 1'], ['b', 'Can 2'], ['tie', 'It is a tie']] },
        { k: 'fill', type: 'pick', name: 'Can 1 holds', def: 'frozen', options: [['frozen', 'frozen soup'], ['none', 'nothing']] },
        { k: 'go', type: 'button', name: 'Let them roll', main: true, press() { if (!lab.v.bet && !lab.memo.t.bet) { lab.note('First choose which can will win.', 'no'); return; } t = 0; run = true; lab.note(''); } }],
      change(k) { if (k === 'fill') { t = 0; run = false; lab.note(''); } },
      meters: [{ name: 'Can 1', val: () => L.fix(Math.min(t, T(0)), 2) + '\u00a0s' }, { name: 'Can 2, liquid soup', val: () => L.fix(Math.min(t, T(1)), 2) + '\u00a0s' }],
      tasks: [
        { id: 'bet', ask: 'Two cans of soup with the same mass. In can 1 the soup is frozen, in can 2 it is liquid. Which one will win? Choose, then let them roll and look inside.', say: 'The liquid soup wins. The can turns around it, but the soup itself only slides along. So almost all of the energy goes into moving.' },
        { id: 'slow', ask: 'Can 1 should be even slower. Which is worse for it, frozen soup or nothing at all?', say: 'The empty can is slower: 2.18 s instead of 1.92 s. All of the mass is now in the wall, so the can rolls like the ring. (We leave out its two ends.)' }],
      height: w => w < 600 ? 330 : 380, describe: () => 'Two cans on a ramp, cut open so that you can see inside. In lane 1 ' + (none() ? 'the can is empty.' : 'the soup is frozen and turns with the can.') + ' In lane 2 the soup is liquid and does not turn.' + (over() ? ' Can 2 arrived after ' + L.fix(T(1), 2) + ' seconds, can 1 after ' + L.fix(T(0), 2) + ' seconds.' : ''),
      tick(dt) { if (!run) return false; t += dt / 2; if (over()) done(); return run; }, draw(g, w, h) { C.race(g, w, h, lanes(), t); }
    };
  };

  const SH = [['A solid ball', .4, '\u2156'], ['A solid disk', .5, '\u00bd'], ['A hollow ball', 2 / 3, '\u2154'], ['A thin ring', 1, '1']], kt = k => k === 1 ? '1' : k === .5 ? '0.5' : k === .4 ? '0.4' : '0.6667', one = k => k === 1 ? '2' : k === .5 ? '1.5' : k === .4 ? '1.4' : '1.6667';
  L.stop({
    id: 'race', n: 3, title: 'Ring, disk or ball?', why: 'Heavy or light, big or small, ring or ball: which one is the first at the bottom of the ramp?', secs: ['10.4'], min: 25,
    gist: 'A thing that rolls splits its energy between moving along and turning. The more of its mass sits far from the axis, the more goes into turning, and the slower it rolls. Mass and size cancel.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A ring and a solid disk have the same mass and the same radius. How do their rotational inertias compare?', a: 0, options: [['The ring has twice as much.', 'Right. *MR*^{2} for the ring, \u00bd*MR*^{2} for the disk.'], ['The disk has twice as much.', 'Where does the mass of the disk sit? Much of it is close to the axis.'], ['They are equal.', 'Their masses are equal. But the mass of the ring is farther from the axis.']] } },

      { t: 'guess', ask: 'A big, heavy metal disk and a small, light wooden disk roll down the same ramp. They start at the same moment. Leave out the air. Which one is first at the bottom?', a: 2, options: [
        { t: 'The big, heavy one', say: 'It is pulled harder, that is true. But it is also harder to get moving and turning, and by the same factor. So the two arrive together.' },
        { t: 'The small, light one', say: 'It is easier to get moving, that is true. But it is also pulled less, and by the same factor. So the two arrive together.' },
        { t: 'Both arrive together', say: 'Yes. The heavy one is pulled harder, but it is also harder to get moving. Both effects cancel, as they do for falling.' }] },

      { t: 'lab', sim: 'ramp', title: 'A race down the ramp', nav: 'The race', intro: 'The ramp is 3.00 m long and 15\u00b0 steep, so its start is 0.776 m higher than its finish. The round racers roll without slipping. (The ring and the hollow ball are drawn thicker than they are.) Each racer has a mass of 2.0 kg and a radius of 20 cm, but you can change the one in lane 2. The bars show what becomes of the energy that they have at the start.' },

      { t: 'text', title: 'Two places for the energy', verdict: true, body: [
        '<p>At the start, a racer at the height *h* has the energy *mgh*. On the way down, one part of it goes into moving along, the other part into turning. The energy of turning is the twin of \u00bd*mv*^{2}:</p><div class="eq">*KE* = \u00bd*I\u03c9*^{2} <small>Kinetic energy of turning, in joules, with *\u03c9* in rad/s. For something that rolls down: *mgh* = \u00bd*mv*^{2} + \u00bd*I\u03c9*^{2}.</small></div>',
        '<p>In a ring, all of the mass sits far from the axis. So it needs a big part of the energy for turning, and less is left for moving along. In a solid ball it is the other way around.</p><p>A heavier racer has more energy, but it also needs more. So the mass cancels, and so does the radius. Only the shape is left:</p>',
        '<div class="eq">*v*^{2} = ' + F('2*gh*', '1 + *k*') + ' <small>The speed *v* at the bottom, from rest, without slipping. Take the square root at the end. *k* is the number in front of *MR*^{2}: \u2156 for a solid ball, \u00bd for a disk, \u2154 for a hollow ball, 1 for a ring. For something that slides without friction, *k* is 0.</small></div><p>Check it with the ring from your race. Its start was 0.776 m higher than its finish: *v*^{2} = 2 \u00d7 9.80 \u00d7 0.776 / 2 = 7.60, so *v* = 2.76 m/s, as in the picture.</p>',
        '<p>To get a wheel turning, a torque has to do work. This, too, has a twin, *W* = *Fd*:</p><div class="eq">*W* = *\u03c4\u03b8* <small>Work of a steady torque *\u03c4* over the angle *\u03b8*, in radians.</small></div>',
        C.showTwins(3)] },

      { t: 'lab', sim: 'cans', title: 'Two cans of soup', nav: 'Soup cans', intro: 'You see both cans cut open, and larger than they are. We make it simple: the liquid soup slides along the wall without friction.' },

      { t: 'example', title: 'Kick a potter\u2019s wheel', ask: 'An old potter\u2019s wheel has a heavy stone disk at the bottom that you kick with your foot. Its rotational inertia is 9.00 kg\u00b7m^{2}. You turn it with a steady torque of 45.0 N\u00b7m through exactly 2 turns. How fast does it turn then? It starts from rest.', steps: [
        ['Change the angle to radians.', '*\u03b8* = 2 \u00d7 6.283 = 12.57 rad'],
        ['Find the work that your foot does.', '*W* = *\u03c4\u03b8* = 45.0 \u00d7 12.57 = 566 J'],
        ['Without friction, all of it becomes energy of turning, \u00bd*I\u03c9*^{2}. Solve this for *\u03c9*^{2}, then take the square root.', '*\u03c9*^{2} = ' + F('2 \u00d7 566', '9.00') + ' = 125.8, so *\u03c9* = 11.2 rad/s'],
        ['In turns per minute this is 11.2 / 0.1047 = 107 rpm. That is about right for making a bowl.', '']] },

      { t: 'faded', title: 'A bus without an engine', ask: 'When a city bus brakes, its energy can go into a flywheel instead of heating the brakes. This flywheel is a solid steel disk with a mass of 240 kg and a radius of 0.500 m.', lines: [
        { line: 'Its rotational inertia:', ans: 30, unit: 'kg\u00b7m^{2}', traps: [[60, 'That would be a ring. A solid disk has \u00bd*MR*^{2}.'], [120, 'Square the radius, and mind the \u00bd.'], [24, 'The number \u2156 belongs to a solid ball. A disk has \u00bd.']], hint: 'A solid disk: \u00bd*MR*^{2}.', steps: ['*I* = \u00bd \u00d7 240 \u00d7 0.500^{2} = 30.0 kg\u00b7m^{2}'] },
        { line: 'The energy in it at 150 rad/s, in kJ (1\u00a0kJ\u00a0=\u00a01,000\u00a0J):', ans: 337.5, unit: 'kJ', traps: [[675, 'You forgot the \u00bd in \u00bd*I\u03c9*^{2}.'], [2.25, 'Square the angular velocity: 150 times 150.'], [337500, 'That is in joules. The question asks for kJ.']], hint: 'Use \u00bd*I\u03c9*^{2}, then divide by 1,000.', steps: ['*KE* = \u00bd \u00d7 30.0 \u00d7 150^{2} = 337,500 J', 'That is 338 kJ.'] },
        { line: 'The energy in it at twice this angular velocity, 300 rad/s, in kJ:', ans: 1350, unit: 'kJ', traps: [[675, 'That is twice as much. But the angular velocity counts squared.']], hint: 'You don\u2019t need the whole calculation. Twice the angular velocity gives four times the energy.', steps: ['4 \u00d7 337.5 = 1,350 kJ'] },
        { line: 'The speed that this energy can give to a bus with a mass of 12,000 kg:', ans: 15, unit: 'm/s', traps: [[225, 'That is *v*^{2}. Take the square root.'], [Math.sqrt(1350 * 2 / 12000), 'You put in the energy in kJ. The formula needs joules: 1,350,000 J.'], [Math.sqrt(1350000 / 12000), 'You forgot the \u00bd in \u00bd*mv*^{2}.']], hint: 'Set \u00bd*mv*^{2} equal to 1,350,000 J.', steps: ['*v*^{2} = 2 \u00d7 1,350,000 / 12,000 = 225', '*v* = 15.0 m/s'], say: 'Right. That is 54 km/h or 34 mi/h, without a drop of fuel. A real one loses some of it as heat.' }] },

      { t: 'practice', make: C.clean((r, k) => {
        if (k % 3 === 0) {
          if (r() < .35) { const [n, t, q] = r.pick([['A motor turns a grindstone', r.step(4, 12, .5), r.step(5, 30, 1)], ['You wind up a well rope and turn the handle', r.step(10, 30, 1), r.step(4, 15, 1)], ['A mechanic tightens a bolt', r.step(20, 90, 5), r.pick([.5, 1, 1.5, 2])]]), a = q * TAU, W = t * a; return { ask: n + ' with a steady torque of ' + L.num(t) + ' N\u00b7m through ' + (q === .5 ? 'half a turn' : q === 1 ? 'exactly 1 turn' : q % 1 ? '1\u00bd turns' : 'exactly ' + q + ' turns') + '. How much work is that?', ans: W, unit: 'J', traps: [[t * q, 'You used turns. The angle has to be in radians: 6.28 rad for each turn.'], [t / a, 'You divided. Work is torque times angle.'], [t * q * Math.PI, 'One turn is 2\u03c0 rad, not \u03c0.']], hint: 'First change the turns to radians. Then *W* = *\u03c4\u03b8*.', steps: ['*\u03b8* = ' + q + ' \u00d7 6.2832 = ' + L.num(a, 5) + ' rad', '*W* = *\u03c4\u03b8* = ' + L.num(t) + ' \u00d7 ' + L.num(a, 5) + ' = ' + L.num(W) + ' J'] }; }
          const [n, I, w] = r.pick([['The wheel of a truck', r.step(8, 16, 1), r.step(20, 50, 1)], ['The rotor of a wind turbine for one house', r.step(60, 240, 10), r.step(6, 16, 1)], ['The flywheel of a small engine', r.step(.05, .3, .01), r.step(100, 300, 10)], ['A bicycle wheel', r.step(.1, .18, .01), r.step(12, 36, 1)], ['The drum of a washing machine', r.step(.3, .8, .05), r.step(60, 130, 5)]]), E = .5 * I * w * w; return { ask: n + ' has a rotational inertia of ' + L.num(I) + ' kg\u00b7m^{2}. It turns at ' + L.num(w) + ' rad/s. What is its kinetic energy of turning?', ans: E, unit: 'J', traps: [[2 * E, 'You forgot the \u00bd in \u00bd*I\u03c9*^{2}.'], [.5 * I * w, 'Square the angular velocity.'], [I * w, 'Use \u00bd*I\u03c9*^{2}: there is a \u00bd, and the angular velocity counts squared.']], hint: 'Use *KE* = \u00bd*I\u03c9*^{2}.', steps: ['*KE* = \u00bd*I\u03c9*^{2}', '*KE* = \u00bd \u00d7 ' + L.num(I) + ' \u00d7 ' + L.num(w) + '^{2} = ' + L.num(E) + ' J'] };
        }
        if (k % 3 === 1) {
          const [n, q, s] = r.pick(SH), E = r.step(20, 90, 2), turn = r() < .5, a = E * q / (1 + q), b = E / (1 + q), ans = turn ? a : b; return { ask: n + ' has rolled down a ramp without slipping. At the bottom it has ' + L.num(E) + ' J of kinetic energy, all together. How much of it is in ' + (turn ? 'turning' : 'moving along') + '? (*I* = ' + (s === '1' ? '' : s) + '*MR*^{2})', ans, unit: 'J', traps: q === 1 ? [[E, 'That is all of it. It is split between moving along and turning.']] : [[turn ? b : a, 'That is the other part, for ' + (turn ? 'moving along' : 'turning') + '.'], [E * q, 'For every 1 J of moving there are ' + kt(q) + ' J of turning. So divide the whole by 1 + ' + kt(q) + ' first.'], [E, 'That is all of it. It is split between moving along and turning.']], hint: 'For every 1 J of moving along there ' + (q === 1 ? 'is 1 J' : 'are ' + kt(q) + ' J') + ' of turning. So the whole is 1 + ' + kt(q) + ' parts.', steps: ['The whole has 1 + ' + kt(q) + ' = ' + one(q) + ' parts.', 'moving along: ' + L.num(E) + ' / ' + one(q) + ' = ' + L.num(b, turn ? 4 : 3) + ' J', turn ? 'turning: ' + L.num(E) + ' \u2212 ' + L.num(b, 4) + ' = ' + L.num(a) + ' J' : 'The rest, ' + L.num(a) + ' J, is in turning.'] };
        }
        const [n, q, s] = r.pick(SH), h = r.step(.4, 3, .1), v = Math.sqrt(2 * G * h / (1 + q)); return { ask: n + ' starts from rest and rolls down a ramp without slipping. The start is ' + L.num(h) + ' m higher than the bottom. How fast is it at the bottom? (*I* = ' + (s === '1' ? '' : s) + '*MR*^{2})', ans: v, unit: 'm/s', traps: [[Math.sqrt(2 * G * h), 'That is for something that slides without friction. A part of the energy goes into turning: divide by 1 + *k*.'], [2 * G * h / (1 + q), 'That is *v*^{2}. Take the square root.'], [Math.sqrt(G * h / (1 + q)), 'You forgot the 2 in 2*gh*.']], hint: 'Use *v*^{2} = 2*gh* / (1 + *k*), and then take the square root. Here *k* is ' + kt(q) + '.', steps: ['*v*^{2} = 2*gh* / (1 + *k*) = 2 \u00d7 9.80 \u00d7 ' + L.num(h) + ' / ' + one(q) + ' = ' + L.num(v * v, 4), '*v* = ' + L.num(v) + ' m/s'] };
      }) },

      { t: 'check', qs: [
        { ask: 'A ring and a disk have the same mass. Why does the ring roll down the ramp more slowly?', a: 1, options: [['Gravity pulls less on the ring.', 'They have the same mass, so they are pulled equally hard.'], ['More of its energy goes into turning.', 'Right. So less is left for moving along.'], ['The ring has a hole, so it loses energy.', 'It loses nothing. Both arrive with the same total energy. How is it split?']] },
        { ask: 'A flywheel turns three times as fast as before. How much energy does it store now?', a: 2, options: [['3 times as much', 'In \u00bd*I\u03c9*^{2}, the angular velocity counts squared.'], ['6 times as much', 'What is 3 squared?'], ['9 times as much', 'Right. That is why builders of flywheels care so much about speed.']] },
        { ask: 'You build a car without a motor that should roll down a ramp as fast as possible. The rules fix the mass of the whole car. Where do you put this mass?', a: 0, options: [['In the body, with wheels as light as possible', 'Right. The body does not turn. Light wheels take only a little energy for turning, so more is left for moving along.'], ['In the rims of the wheels', 'Then the wheels would take a lot of the energy for turning.'], ['It makes no difference, because the mass cancels', 'It cancels for things of the same shape. Here you decide how much of the mass has to turn.']] },
        { ask: 'A solid ball and a hollow ball have the same mass and the same radius. They roll along the floor side by side, at the same speed, and then up a ramp. Which one gets higher?', a: 1, options: [['The solid ball', 'It was the faster one on the way down. But here both start with the same speed. Which one has more energy?'], ['The hollow ball', 'Right. At the same speed, it has more energy in its turning, and it can climb higher with it.'], ['Both get equally high', 'They have the same energy of moving along. But what about the turning?']] }] },

      { t: 'book', secs: ['10.4'], look: ['How the work of a torque leads to \u00bd*I\u03c9*^{2}.', 'Where the mass and the radius cancel when a cylinder rolls down a slope.', 'What the book says about cans of soup.'], q: { ask: 'A solid cylinder starts from rest and rolls down a slope without slipping. The start is 1.25 m higher than the end. How fast is it at the end?', ans: Math.sqrt(2.5 * G / 1.5), unit: 'm/s', traps: [[Math.sqrt(2.5 * G), 'That is for something that slides without friction. The cylinder also has to turn.'], [2.5 * G / 1.5, 'That is *v*^{2}. Take the square root.'], [Math.sqrt(1.25 * G), 'That is for a thin ring. A solid cylinder has *k* = \u00bd.']], hint: 'A solid cylinder is a thick disk: *I* = \u00bd*MR*^{2}.', steps: ['*v*^{2} = 2 \u00d7 9.80 \u00d7 1.25 / 1.5 = 16.33', '*v* = 4.04 m/s'] } },

      { t: 'tell', ask: 'A heavy steel ring and a light wooden ball will roll down the same ramp. A friend bets on the ring, \u201cbecause it is heavier\u201d. What do you say?', model: 'The mass does not help. The heavy ring is pulled harder, but it is also harder to get moving, so the mass cancels. What counts is the shape. In a ring all of the mass is far from the axis, so half of its energy goes into turning. The solid ball needs less for turning and keeps more for moving along. The ball will win.', points: ['The mass cancels: more pull, but also more to get moving.', 'The energy is split between moving along and turning.', 'The ring puts more into turning than the ball, so the ball wins.'] }
    ]
  });
})();
