/* Stop 1. A pendulum: ask nature one question at a time and find the rule. OpenStax 1.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u1, GOLD = D.c.gold;
  const NAME = { L: 'length', m: 'mass', a: 'pull' }, one = r => r.t / 10, sec = x => L.fix(x, 2) + '\u00a0s', lens = q => new Set(q.map(r => r.L)).size;

  /* The notebook, also for the report. The curve goes only as far as the student has measured, so it does not give away the last task. */
  const curve = q => { if (lens(q) < 3) return []; const l = q.map(r => r.L), k = q.reduce((s, r) => s + one(r) * Math.sqrt(r.L), 0) / l.reduce((s, x) => s + x, 0); return [{ f: x => k * Math.sqrt(x), from: Math.min(...l), to: Math.max(...l) }]; };
  U.swings = {
    title: 'Your measurements', max: 14, same: (p, q) => p.L === q.L && p.m === q.m && p.a === q.a, x: r => r.L, y: one,
    cols: [['Length', r => L.fix(r.L, 2) + '\u00a0m'], ['Mass', r => L.fix(r.m, 1) + '\u00a0kg'], ['Pull', r => r.a + '\u00b0'], ['10 swings', r => L.fix(r.t, 1) + '\u00a0s'], ['1 swing', r => sec(one(r))]],
    axes: q => ({ xr: [0, 4.3], yr: [0, 5], xt: [0, 1, 2, 3, 4], yt: [0, 1, 2, 3, 4, 5], xl: 'length (m)', yl: 'time for one swing (s)', curves: curve(q) }),
    about: (f, q) => q.some(r => r.t > 39) && q.some(r => r.t > 19 && r.t < 21) ? 'The curve gets flatter and flatter. For twice the time you need four times the length.' : lens(q) > 2 ? 'A longer string takes more time, but the points don\u2019t lie on a straight line.' : lens(q) === 1 && q.length > 2 ? 'Three measurements, and all the points lie almost on one spot. So the mass and the pull hardly count.' : ''
  };

  /* Where things are. Everything has the same scale, k pixels for a meter, except the ball. */
  const place = (w, h) => {
    const sm = w < 600, top = 28, floor = h - (sm ? 18 : 24), R = sm ? 33 : Math.min(56, h * .185), k = Math.min((floor - top - (sm ? 14 : 18)) / 4.02, (w / 2 - 44) / 2.58), fan = 2.58 * k, x0 = sm ? 12 : Math.max(24, (w - (2 * fan + 2 * R + 134)) / 2), px = sm ? w / 2 : x0 + 62 + fan;
    return { sm, top, floor, R, k, x0, px, man: sm ? w - 17 : px + fan + 26 + .34 * k, wx: sm ? w - R - 11 : px + fan + 58 + R, wy: R + (sm ? 15 : 22) };
  };
  const watch = (g, x, y, R, s) => {
    D.box(g, x - 4.5, y - R - 11, 9, 10, 2, D.fade(g, x - 4, 0, x + 4, 0, ['#5a5f77', '#dfe3f0', '#4a4f66'])); D.dot(g, x, y, R + 3, D.fade(g, x - R, y - R, x + R, y + R, ['#eef1fa', '#7b82a0', '#2d3146'])); D.dot(g, x, y, R, '#0b0c15');
    for (let i = 0; i < 60; i += R > 45 ? 1 : 5) { const q = i * Math.PI / 30, n = i % 15 ? i % 5 ? 3 : 6 : 9; D.line(g, x + Math.sin(q) * (R - 3), y - Math.cos(q) * (R - 3), x + Math.sin(q) * (R - 3 - n), y - Math.cos(q) * (R - 3 - n), i % 5 ? '#565b72' : '#c4c9da', i % 15 ? 1.2 : 2); }
    const q = s * Math.PI / 30; D.line(g, x - Math.sin(q) * R * .16, y + Math.cos(q) * R * .16, x + Math.sin(q) * R * .76, y - Math.cos(q) * R * .76, D.c.beam, 2.2); D.dot(g, x, y, 3, '#fff'); D.text(g, L.fix(s, 1) + '\u00a0s', x, y + R * .47, { a: 'center', s: R > 45 ? 16 : 13, b: 700, f: D.HEAD, c: '#fff', halo: '#0b0c15' });
  };

  L.sims.pendulum = lab => {
    let run = null, side = -1, clock = 0, swings = 0, trail = [], rest = null; const book = L.notebook(lab, U.swings), pts = book.pts;
    const angle = () => side * lab.v.a * Math.PI / 180 * (run ? Math.cos(2 * Math.PI * run.t / run.T) : 1), diff = (p, q) => Object.keys(NAME).filter(k => p[k] !== q[k]), done = id => lab.memo.t[id];
    /* Which question is the student asking now, and do the settings fit it? If two things changed at once, nobody can tell which one did it. */
    const fair = v => {
      const k = !done('ten') ? null : !done('mass') ? 'm' : !done('pull') ? 'a' : null, last = lab.memo.last; if (!k || !last) return ''; const d = diff(v, last), far = q => k === 'm' ? Math.max(q.m, v.m) / Math.min(q.m, v.m) > 2.99 : Math.abs(q.a - v.a) > 14.9;
      if (pts().some(q => diff(q, v).join() === k && far(q))) return ''; if (d.length > 1) return 'you changed the ' + d.map(q => NAME[q]).join(' and the ').replace(/ and the (?=.* and )/, ', the ') + ' at the same time. If the time is different now, which one did it? Change one thing and leave the rest alone.';
      return !d.length ? '' : d[0] !== k ? 'the ' + NAME[k] + ' is still the same. Put the ' + NAME[d[0]] + ' back, and change only the ' + NAME[k] + '.' : k === 'm' ? 'make the difference bigger, so that you would see it: at least three times the mass.' : 'make the difference bigger, so that you would see it: at least 15\u00b0.';
    };
    const start = () => { if (run) return; const { L: len, m, a } = lab.v, T = U.period(len, a); trail = []; clock = swings = 0; run = { t: 0, T, rate: 1, end: 10 * T + Math.max(-.2, Math.min(.2, L.gauss(lab.rnd) * .08)), v: { L: len, m, a } }; rest = fair(run.v); lab.note(rest ? 'Wait: ' + rest : '', 'no'); };
    const finish = () => {
      const r = { ...run.v, t: +run.end.toFixed(1) }; run = null; clock = r.t; swings = 10; book.add(r); lab.memo.last = { L: r.L, m: r.m, a: r.a }; lab.save(); lab.note(rest ? 'One swing took ' + sec(one(r)) + '. But ' + rest : 'Ten swings took ' + L.fix(r.t, 1) + '\u00a0s, so one swing takes ' + sec(one(r)) + '.', rest ? 'no' : 'ok');
      const was = done('ten'); lab.hit('ten'); if (!was) return; const pair = (k, far) => pts().some(q => diff(q, r).join() === k && far(q)); if (pair('m', q => Math.max(q.m, r.m) / Math.min(q.m, r.m) > 2.99)) lab.hit('mass'); if (pair('a', q => Math.abs(q.a - r.a) > 14.9)) lab.hit('pull'); if (!done('pull')) return; if (Math.abs(one(r) - 2) < .0501) lab.hit('two'); if (Math.abs(one(r) - 4) < .0501) lab.hit('four');
    };
    /* two measurements that differ in one thing only, the most different pair, for the messages */
    const pair = k => { let b = null; pts().forEach(p => pts().forEach(q => { if (p[k] < q[k] && diff(p, q).join() === k && (!b || q[k] / p[k] > b[1][k] / b[0][k])) b = [p, q]; })); return b; };
    return {
      controls: [
        { k: 'L', name: 'Length of the string', min: .25, max: 4, step: .01, def: 2, unit: 'm', dec: 2, typed: true },
        { k: 'm', name: 'Mass of the ball', min: .5, max: 10, step: .5, def: 1, unit: 'kg', dec: 1 },
        { k: 'a', name: 'How far you pull it', min: 5, max: 40, step: 1, jump: 5, def: 15, unit: '\u00b0' },
        { k: 'go', type: 'button', name: 'Time 10 swings', main: true, press: start }],
      meters: [{ name: 'Stopwatch', val: () => L.fix(clock, 1) + '\u00a0s' }, { name: 'Swings', val: () => swings + ' of 10' }, { name: 'Time for one swing', val: () => run || swings < 10 ? '\u2013' : sec(clock / 10) }],
      tasks: [
        { id: 'ten', ask: 'Press \u201cTime 10 swings\u201d. How long does one swing take?', say: () => 'One swing takes ' + sec(pts().length ? one(pts()[0]) : 2.85) + ': the time for ten swings, divided by ten. Your thumb is always a little early or late. Shared by ten swings, that hardly matters.' },
        { id: 'mass', ask: 'Does a heavy ball swing faster? Change only the mass, to at least three times as much, and time it again.', hint: 'Leave the length and the pull exactly as they were. Then the mass is the only thing that can make a difference.', say: () => { const b = pair('m'); return 'No difference' + (b ? ': ' + L.fix(b[0].m, 1) + ' kg took ' + sec(one(b[0])) + ', and ' + L.fix(b[1].m, 1) + ' kg took ' + sec(one(b[1])) : '') + '. A tiny gap is only your thumb on the stopwatch. The mass does not count.'; } },
        { id: 'pull', ask: 'Does a wide swing take longer? Change only the pull, by at least 15\u00b0.', hint: 'Set the length and the mass to values you have already used, and keep them.', say: () => { const b = pair('a'); return 'Hardly any difference' + (b ? ': ' + b[0].a + '\u00b0 took ' + sec(one(b[0])) + ', and ' + b[1].a + '\u00b0 took ' + sec(one(b[1])) : '') + '. The ball has farther to go, but it is also faster. Only a very wide swing takes a little more time.'; } },
        { id: 'two', ask: 'Only the length is left. Find the length for which one swing takes 2.0 s.', hint: 'Try another length and look at the time. Too long or too short? The graph shows you which way to go.', say: () => { const b = pts().find(r => Math.abs(one(r) - 2) < .0501); return 'With ' + L.fix(b ? b.L : .99, 2) + ' m, one swing takes about 2 s. One second to swing over, one second to come back.'; } },
        { id: 'four', ask: 'Now one swing should take twice as long, 4.0 s. Guess the length before you try.', hint: 'About 1 m gave you 2 s. Did 2 m give you twice that? Look at your first measurement, and at the way the curve bends.', say: () => 'It takes about 4 m: four times the length for twice the time. Twice the length is not enough.' }
      ],
      height: w => w < 600 ? 340 : 400,
      describe: () => 'A ball of ' + L.fix(lab.v.m, 1) + ' kilograms on a string of ' + L.fix(lab.v.L, 2) + ' meters, ' + (run ? 'swinging. ' : 'pulled ' + lab.v.a + ' degrees to the side. ') + (swings === 10 ? 'Ten swings took ' + L.fix(clock, 1) + ' seconds.' : 'A person with a stopwatch stands next to it.'),
      extra: book.extra,
      change(k) { if (k === 'go') return; if (run) lab.note('The ball was still swinging when you changed something, so this run does not count.', 'no'); run = null; trail = []; clock = swings = 0; },
      tick(dt) {
        if (!run) { if (trail.length) trail.shift(); return trail.length > 0; }
        /* real time for the first swing or two, then faster, so that nobody has to watch ten slow swings */
        const slow = done('ten') ? Math.min(run.T, 2.2) : run.T * Math.ceil(1.5 / run.T); if (run.t > slow) run.rate += (Math.max(1, run.T / .45) - run.rate) * Math.min(1, dt * 2.4); run.t = Math.min(10 * run.T, run.t + dt * run.rate); clock = run.end * run.t / (10 * run.T); swings = Math.min(10, Math.floor(run.t / run.T + 1e-9)); trail.push(angle()); if (trail.length > 9) trail.shift(); if (run.t >= 10 * run.T) finish(); return true;
      },
      grab: (x, y, w, h, reach) => { if (run) return null; const q = place(w, h), l = lab.v.L * q.k, a = angle(); return Math.hypot(x - q.px - Math.sin(a) * l, y - q.top - Math.cos(a) * l) < 16 + reach ? 'ball' : null; },
      drag: (what, x, y, w, h) => { const q = place(w, h), a = Math.atan2(x - q.px, Math.max(1, y - q.top)) * 180 / Math.PI; if (Math.abs(a) > 1) side = Math.sign(a); const v = Math.max(5, Math.min(40, Math.round(Math.abs(a)))); if (v !== lab.v.a) lab.set('a', v, true); },
      draw(g, w, h) {
        const { sm, top, floor, R, k, x0, px, man, wx, wy } = place(w, h), v = lab.v, l = v.L * k, a = angle(), a0 = v.a * Math.PI / 180, X = q => px + Math.sin(q) * l, Y = q => top + Math.cos(q) * l, r = (sm ? 5.6 : 7.8) * Math.cbrt(v.m), WOOD = '#cfa766';
        /* light from above, the floor, the shadow of the ball */
        const fan = 2.58 * k + 34; D.glow(g, px, top, h, [120, 145, 255], .2); g.fillStyle = D.fade(g, 0, top - 4, 0, floor, ['rgba(165,185,255,.17)', 'rgba(165,185,255,.03)']); g.beginPath(); g.moveTo(px - 18, top - 4); g.lineTo(px + 18, top - 4); g.lineTo(px + fan, floor); g.lineTo(px - fan, floor); g.fill(); D.ground(g, 0, w, floor, { depth: h - floor }); g.save(); g.translate(px, floor + 5); g.scale(1, .07); D.glow(g, 0, 0, fan * 1.05, [175, 192, 255], .75); g.restore(); g.save(); g.translate(X(a), floor + 6); g.scale(1, .22); D.dot(g, 0, 0, r * 1.5, 'rgba(0,0,0,.55)'); g.restore();
        /* ruler with the length of the string */
        D.line(g, x0, top, x0, top + 4 * k, WOOD, 2.4); for (let i = 0; i <= 16; i++) { const y = top + i * k / 4, big = i % 4 === 0; D.line(g, x0, y, x0 + (big ? 11 : 6), y, WOOD, big ? 2 : 1); if (big && i && Math.abs(i / 4 - v.L) * k > 16 && !(X(a) < x0 + 46 + r && Math.abs(Y(a) - y) < r + 9)) D.text(g, i / 4 + ' m', x0 + 16, y, { s: 12.5 }); }
        const tw = D.text(g, L.fix(v.L, 2) + ' m', x0 + 16, top + l, { s: 14, b: 700, c: GOLD }); D.line(g, x0 + 24 + tw, top + l, px, top + l, 'rgba(255,200,87,.35)', 1, [2, 5]);
        /* how it can swing */
        D.line(g, px, top, px, top + l, 'rgba(180,190,225,.3)', 1, [3, 5]); g.beginPath(); g.arc(px, top, l, Math.PI / 2 - a0, Math.PI / 2 + a0); g.strokeStyle = 'rgba(180,190,225,.32)'; g.lineWidth = 1; g.setLineDash([3, 5]); g.stroke(); g.setLineDash([]);
        if (!run) { const ra = Math.min(54, l * .55); if (ra > 24) { g.beginPath(); g.arc(px, top, ra, side < 0 ? Math.PI / 2 : Math.PI / 2 - a0, side < 0 ? Math.PI / 2 + a0 : Math.PI / 2); g.strokeStyle = D.c.beam; g.lineWidth = 1.6; g.stroke(); } D.text(g, v.a + '\u00b0', px - side * (l < 62 ? r + 20 : 9), top + 22, { a: side < 0 ? 'left' : 'right', s: 13.5, b: 600, c: D.c.beam }); }
        /* the person with the stopwatch */
        D.person(g, man, floor, 1.7 * k, { face: -1, arms: [-7, 36] }); D.dot(g, man - .45 * k, floor - .9 * k, Math.max(3, .06 * k), '#dfe3f0'); D.dot(g, man - .45 * k, floor - .9 * k, Math.max(1.6, .035 * k), '#0b0c15'); watch(g, wx, wy, R, clock);
        const dy = wy + R + 15, sp = sm ? 7 : 10; for (let i = 0; i < 10; i++) D.dot(g, wx + (i - 4.5) * sp, dy, sm ? 2.6 : 3.4, i < swings ? GOLD : '#34374c'); if (run && run.rate > 1.4) D.text(g, Math.round(run.rate) + ' \u00d7 faster', wx, dy + 18, { a: 'center', s: 12.5 });
        /* beam, string, ball */
        trail.forEach((q, i) => D.dot(g, X(q), Y(q), r * (.6 + .4 * i / trail.length), 'rgba(150,175,255,' + (.03 + .13 * i / trail.length) + ')'));
        D.box(g, px - (sm ? 46 : 80), top - 16, sm ? 92 : 160, 12, 2, D.fade(g, 0, top - 16, 0, top - 4, ['#5a5f77', '#c4c9da', '#3f4358'])); D.line(g, px, top - 6, px, top, '#c4c9da', 3); D.line(g, px, top, X(a), Y(a), '#e6e9f5', 1.4); D.dot(g, px, top, 2.6, '#fff'); U.ball(g, X(a), Y(a), r);
        /* small arrows: the ball can be dragged */
        if (!run) [-1, 1].forEach(s => { g.save(); g.translate(X(a), Y(a)); g.rotate(-a); g.beginPath(); g.moveTo(s * (r + 13), 0); g.lineTo(s * (r + 6), -4.5); g.lineTo(s * (r + 6), 4.5); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.restore(); });
      }
    };
  };

  /* Three pendulums in step: 1, 4 and 9 times the length, 1, 2 and 3 times the time. In real time and to scale. */
  const trio = d => U.film(d, {
    pauseLeft: true, height: () => 226, label: 'Three pendulums side by side. The first is 0.25 meters long and takes 1 second for one swing. The second is 1 meter long and takes 2 seconds. The third is 2.25 meters long and takes 3 seconds.', cap: 'Four times the length, twice the time. Nine times the length, three times the time.',
    draw(g, w, h, t) {
      const k = (h - 14 - 58) / 2.25, top = 14; D.box(g, w * .06, top - 9, w * .88, 8, 2, D.fade(g, 0, top - 9, 0, top - 1, ['#5a5f77', '#c4c9da', '#3f4358']));
      [[.25, 1], [1, 2], [2.25, 3]].forEach(([len, T], i) => { const x = w * (.18 + .32 * i), a = -.26 * Math.cos(2 * Math.PI * t / T), l = len * k, bx = x + Math.sin(a) * l, by = top + Math.cos(a) * l; D.glow(g, x, top + l, 60, [110, 140, 255], .16); D.line(g, x, top, bx, by, '#e6e9f5', 1.3); U.ball(g, bx, by, 9); D.text(g, L.fix(len, 2) + ' m', x, top + l + 27, { a: 'center', s: 13.5, b: 600, c: GOLD }); D.text(g, T + (w < 420 ? ' s' : T > 1 ? ' seconds' : ' second'), x, top + l + 45, { a: 'center', s: 13.5, b: 600, c: '#fff' }); });
    }
  });

  L.stop({
    id: 'rule', n: 1, title: 'Find the rule', why: 'Nature follows rules, but it doesn\u2019t tell you which ones. How do you find out?', secs: ['1.1'], min: 25,
    gist: 'Physics finds the rules of nature by asking one question at a time. For a pendulum, the mass does not count and the width of the swing hardly does. The length counts: four times the length gives twice the time.',
    blocks: [
      { t: 'recall', from: 'No physics needed yet', q: { ask: 'A swing goes back and forth 10 times in 25 s. How long does it take to go back and forth once?', ans: 2.5, unit: 's', traps: [[250, 'You multiplied. One swing takes less time than ten of them.'], [.4, 'That is upside down. Divide the time by the number of swings.']], hint: 'Share the 25 s among the ten swings.', steps: ['25 s \u00f7 10 = 2.5 s'], say: 'Right. You will use this trick in a moment.' } },

      { t: 'guess', ask: 'A child on a swing needs 3 seconds to go back and forth once. Then an adult, three times as heavy, sits on the same swing. How long does it take now?', a: 1, options: [
        { t: 'Less than 3 seconds', say: 'Many people expect heavy things to move faster. But your heavy ball needed the same time as the light one.' },
        { t: 'About 3 seconds', say: 'Yes. Your heavy ball needed the same time as the light one. The mass does not count.' },
        { t: 'More than 3 seconds', say: 'It is true that a heavy person is harder to get moving. But gravity also pulls harder on them, and the two cancel. Your heavy ball needed the same time as the light one.' }] },

      { t: 'lab', sim: 'pendulum', title: 'Ask the pendulum', nav: 'The pendulum', intro: 'A ball hangs on a string. One swing means there and back. You time ten of them with a stopwatch, and after the first one or two the film runs faster than real life. Everything is to scale except the ball.' },

      { t: 'text', title: 'One question at a time', verdict: true, body: [
        '<p>You asked nature three questions. Does the mass count? No. Does the pull count? Hardly. Does the length count? Yes, and it follows a rule:</p>',
        '<div class="eq">4 \u00d7 length \u2192 2 \u00d7 time <small>To double the time of one swing, make the string four times as long.</small></div>', trio,
        '<p>You could find this rule because you <b>changed one thing at a time</b>. If you change two things at once and the time changes, you can\u2019t tell which one did it.</p><p>One condition: the air must hardly matter, as for your metal ball. A balloon on a string would not follow this rule.</p>',
        '<p><b>Physics</b> looks for rules like this one, for swings and for stars, and tests them. Three words you will meet:</p><ul><li>A <b>law</b> says what happens, often in one short formula.</li><li>A <b>theory</b> explains why it happens. It has passed many tests, so it is much more than a guess.</li><li>A <b>model</b> is a simple picture of something complicated. A ball on a string is a model of a child on a swing.</li></ul>'] },

      { t: 'sort', title: 'Can an experiment decide it?', ask: 'Physics can only answer questions that can be tested. Which of these statements could you test?', cats: ['Yes, test it', 'No'], miss: 'Ask yourself: could you measure something, so that everybody has to accept the result?', items: [
        ['A heavy pendulum swings faster than a light one.', 0, 'Right. You tested it, and it is false. An experiment can also show that a statement is wrong.'],
        ['Blue is the most beautiful color.', 1, 'Right. That is a matter of taste. No instrument can decide it.'],
        ['A car with worn tires needs a longer distance to stop on a wet road.', 0, 'Right. Same car, same speed, same road, other tires. Then measure the distance.'],
        ['It is wrong to break a promise.', 1, 'Right. An experiment tells you what happens. It cannot tell you what you should do.'],
        ['Plants grow faster when you play music to them.', 0, 'Right. It may sound odd, but you can test it: two groups of plants, and only the music is different.']] },

      { t: 'example', title: 'The clock in the hall', ask: 'The pendulum of a tall clock swings back and forth 10 times in 19.9 s. How long does one swing take, and how many swings are there in one minute?', steps: [
        ['Divide the time by the number of swings.', 'time for one swing = ' + L.frac('19.9 s', '10') + ' = 1.99 s'],
        ['One minute has 60 s. How many times does 1.99 s fit into it?', L.frac('60 s', '1.99 s') + ' = 30.2 swings'],
        ['The clock needs a pendulum of about 1 m, as you found out. That is why these clocks are so tall.', '']] },

      { t: 'faded', ask: 'A short pendulum of 0.25 m takes 1.0 s for one swing. You want a pendulum that takes 3 times as long.', lines: [
        { line: 'How many times as long must the string be?', ans: 9, unit: 'times', traps: [[3, 'Three times the length gives less than three times the time. Look at the three pendulums in the picture above.'], [6, 'You doubled the 3. Think of the rule: for 2 times the time you need 2 \u00d7 2 times the length.']], hint: 'For 2 times the time you need 2 \u00d7 2 = 4 times the length. What about 3 times the time?', steps: ['3 \u00d7 3 = 9 times'], say: 'Right. 3 \u00d7 3 = 9.' },
        { line: 'So how long is the string?', ans: 2.25, unit: 'm', traps: [[.75, 'That is 3 times the length. You need 9 times.'], [9.25, 'You added 9. Nine <i>times</i> as long means multiply.']], hint: 'Multiply the 0.25 m by the number you just found.', steps: ['9 \u00d7 0.25 m = 2.25 m'] },
        { line: 'How long do ten swings of the new pendulum take?', ans: 30, unit: 's', traps: [[3, 'That is one swing. The question asks for ten.'], [90, 'The string is 9 times as long, but the time is only 3 times as long.']], hint: 'One swing takes 3 times as long as before. Then take ten of them.', steps: ['One swing: 3 \u00d7 1.0 s = 3.0 s', 'Ten swings: 10 \u00d7 3.0 s = 30 s'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [who, lo, hi] = r.pick([['A lamp on a long cord', 1.2, 2.8], ['A child on a swing', 2.2, 3.2], ['The hook of a crane', 4, 7.6], ['A tire on a rope', 2.4, 3.6], ['A wrench on a string', 1.2, 1.9], ['A hanging flower pot', 1.3, 2.2]]), n = r.pick([5, 8, 10, 20]), T = r.step(lo, hi, .1), t = +(n * T).toFixed(1); return { ask: who + ' swings back and forth ' + n + ' times in ' + L.fix(t, 1) + ' s. How long does one swing take?', ans: t / n, unit: 's', traps: [[n / t, 'That is upside down. It tells you how many swings fit into one second. Divide the time by the number of swings.'], [t * n, 'You multiplied. One swing takes less time than ' + n + ' of them.'], [t / n / 2, 'One swing is there <i>and</i> back, so don\u2019t halve it again.']], hint: 'Divide the time by the number of swings.', steps: ['time for one swing = ' + L.fix(t, 1) + ' s \u00f7 ' + n + ' = ' + L.num(t / n) + ' s'] }; }
        if (k % 3 === 1) { if (r() < .5) { const T = r.step(1.2, 4.8, .1); return { ask: 'One swing of a pendulum takes ' + L.fix(T, 1) + ' s. How many swings are there in one minute?', ans: 60 / T, unit: 'swings', traps: [[60 * T, 'You multiplied. Ask how many times ' + L.fix(T, 1) + ' s fits into 60 s.'], [1 / T, 'That is the number of swings in one <i>second</i>. A minute has 60 of them.'], [T / 60, 'That is upside down. Divide the 60 s by the time for one swing.']], hint: 'One minute has 60 s. How many times does one swing fit into it?', steps: ['60 s \u00f7 ' + L.fix(T, 1) + ' s = ' + L.num(60 / T) + ' swings'] }; } const [who, lo, hi, what] = r.pick([['A wiper blade goes back and forth', 25, 55, 'does it take to go back and forth once'], ['A metronome swings back and forth', 24, 90, 'does one swing take'], ['The pedal of an old sewing machine goes down and up', 70, 160, 'does it take to go down and up once'], ['A porch swing goes back and forth', 18, 28, 'does one swing take'], ['A saw goes back and forth', 65, 130, 'does it take to go back and forth once']]), n = r.step(lo, hi, 1); if (n === 60) return { ask: who + ' 60 times in one minute. How long ' + what + '?', ans: 1, unit: 's', traps: [[60, 'That is the number of times. Share the 60 s of the minute among them.']], hint: 'One minute has 60 s. Share them among the 60 times.', steps: ['60 s \u00f7 60 = 1.0 s'] }; return { ask: who + ' ' + n + ' times in one minute. How long ' + what + '?', ans: 60 / n, unit: 's', traps: [[n / 60, 'That is upside down. It tells you how often it happens in one second.'], [1 / n, 'That is in minutes. One minute has 60 s.'], [60 * n, 'You multiplied. Share the 60 s among the ' + n + ' times.']], hint: 'One minute has 60 s. Share them among the ' + n + ' times.', steps: ['60 s \u00f7 ' + n + ' = ' + L.num(60 / n) + ' s'] }; }
        const same = r() < .6, q = r.pick(same ? [2, 3, 4] : [3, 4]), f = q * q, [len, T] = r.pick([[.2, .9], [.25, 1], [.3, 1.1], [.36, 1.2], [.5, 1.42], [.6, 1.55], [.8, 1.79]]); if (same) return { ask: 'A pendulum of ' + L.fix(len, 2) + ' m takes ' + L.fix(T, 2) + ' s for one swing. How long does one swing take when the string is ' + f + ' times as long?', ans: T * q, unit: 's', traps: [[T * f, 'The time does not grow as fast as the length. Four times the length gives only twice the time.'], [T, 'A longer string does take more time.'], [T / q, 'A longer string takes more time, not less.'], [T * f / 2, 'Halving is right only for 4 times the length. Which number times itself gives ' + f + '?']].filter(x => Math.abs(x[0] / (T * q) - 1) > .03), hint: 'Which number times itself gives ' + f + '? The time grows by that number.', steps: [q + ' \u00d7 ' + q + ' = ' + f + ', so the time is ' + q + ' times as long', q + ' \u00d7 ' + L.fix(T, 2) + ' s = ' + L.num(T * q) + ' s'] };
        return { ask: 'A pendulum of ' + L.fix(len, 2) + ' m takes ' + L.fix(T, 2) + ' s for one swing. How long must the string be if one swing should take ' + q + ' times as long?', ans: len * f, unit: 'm', traps: [[len * q, 'That would be right if time and length grew together. Twice the time takes four times the length.'], [len / f, 'For a longer time the string has to get longer, not shorter.'], [len * q * 2, 'Doubling is right only for 2 times the time. Use ' + q + ' \u00d7 ' + q + '.']].filter(x => Math.abs(x[0] / (len * f) - 1) > .03), hint: 'For 2 times the time you need 2 \u00d7 2 times the length. What do you need for ' + q + ' times?', steps: [q + ' \u00d7 ' + q + ' = ' + f + ', so the string is ' + f + ' times as long', f + ' \u00d7 ' + L.fix(len, 2) + ' m = ' + L.num(len * f) + ' m'] };
      } },

      { t: 'check', qs: [
        { ask: 'You want to know whether a steeper ramp makes a ball roll down faster. What do you do?', a: 1, options: [['Use a steeper ramp and a heavier ball, so that the effect is easy to see.', 'Then two things change. If the ball is faster, was it the slope or the mass?'], ['Use the same ball and the same length of ramp, and change only the slope.', 'Right. Whatever changes now must come from the slope.'], ['Try the steep ramp once and see if it looks fast.', 'Fast compared with what? You need two measurements that differ only in the slope.']] },
        { ask: 'You use a stopwatch to find out how long one swing of a pendulum takes. Why do you time ten swings and not just one?', a: 0, options: [['Because the error of your thumb on the button is then shared by ten swings', 'Right. If you are 0.1 s off, each swing is only 0.01 s off.'], ['Because the pendulum swings more evenly after a while', 'It swings evenly from the start. What is uneven is how you press the button.'], ['Because one swing is too fast to see', 'You can see one swing well. But can you press the button at exactly the right moment?']] },
        { ask: 'Someone says: \u201cThat is only a theory, so nobody knows if it is true.\u201d What is wrong with that?', a: 2, options: [['Nothing. In science, a theory is a guess.', 'In everyday talk it is. In science, a guess that has not been tested yet is not called a theory.'], ['A theory becomes a law when it has been proved.', 'They are two different things. A law says what happens, a theory explains why.'], ['In science, a theory has already passed many tests.', 'Right. It is an explanation that fits everything that has been measured so far.']] }] },

      { t: 'book', secs: ['1.1'], look: ['The difference between a model, a theory and a law.', 'The parts of physics, and which of them you use in your own job or field.'], q: { ask: 'Which part of physics describes things that are bigger than atoms and move much more slowly than light?', a: 1, options: [['Relativity', 'You need relativity when something is almost as fast as light, or when gravity is extremely strong.'], ['Classical physics', 'Right. It covers cars, pumps, buildings and planets, and most of this course.'], ['Quantum mechanics', 'You need quantum mechanics for very small things, such as atoms.']] } },

      { t: 'tell', ask: 'A friend wants to find out what makes plants grow faster. They give one plant more water, more light and a bigger pot. Why is that a bad experiment, and what should they do?', model: 'Three things change at once: the water, the light and the pot. If the plant grows faster, nobody can tell which of the three did it. It is better to take several plants, treat them all in the same way, and change only one thing, for example the water. After that they can do the same with the light and with the pot.', points: ['Several things change at the same time, so you can\u2019t tell which one matters.', 'Change only one thing and keep everything else the same.', 'Compare with a plant that did not get the change.'] }
    ]
  });
})();
