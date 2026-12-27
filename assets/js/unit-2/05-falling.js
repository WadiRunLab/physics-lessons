/* Stop 5. Falling: hammer and feather, a ball thrown up, and a falling stick that measures your reaction time. OpenStax 2.7 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u2, F = L.frac, G = U.G, VT = 1.5; /* a feather in air soon falls at a steady 1.5 m/s */

  const hammer = (g, x, y, s) => { g.save(); g.translate(x, y); D.box(g, -s * .07, -s, s * .14, s * .8, 2, D.fade(g, -s * .07, 0, s * .07, 0, ['#8a5a30', '#c99058', '#6d431f'])); D.box(g, -s * .32, -s * .26, s * .64, s * .26, 3, D.fade(g, 0, -s * .26, 0, 0, ['#e4e7f2', '#8f94ab', '#4c5068'])); g.restore(); };
  const feather = (g, x, y, s, a) => { g.save(); g.translate(x, y - s * .3); g.rotate(a); g.beginPath(); g.moveTo(-s * .5, s * .04); g.bezierCurveTo(-s * .3, -s * .3, s * .3, -s * .3, s * .56, -s * .08); g.bezierCurveTo(s * .3, s * .16, -s * .2, s * .2, -s * .5, s * .04); g.fillStyle = D.fade(g, 0, -s * .3, 0, s * .2, ['#ffffff', '#b9c0dc']); g.fill(); g.beginPath(); g.moveTo(-s * .68, s * .12); g.quadraticCurveTo(0, -s * .06, s * .54, -s * .08); g.strokeStyle = '#7f86a6'; g.lineWidth = 1.4; g.stroke(); g.restore(); };

  L.sims.drop = lab => {
    let run = false, t = 0; const gg = () => lab.v.at === 'moon' ? 1.62 : G, air = () => lab.v.at === 'air', H = () => lab.v.h, T1 = () => Math.sqrt(2 * H() / gg()), y1 = q => Math.min(H(), .5 * gg() * q * q), y2 = q => air() ? Math.min(H(), VT * VT / G * Math.log(Math.cosh(G * q / VT))) : y1(q);
    const T2 = () => air() ? VT / G * Math.acosh(Math.exp(H() * G / VT / VT)) : T1(), last = () => Math.max(T1(), T2()), step = () => T1() > 2.2 ? .5 : .2;
    const landed = () => { const T = T1(), at = lab.v.at; if (at === 'air') lab.hit('air'); else if (at === 'moon') lab.hit('moon'); else { lab.hit('vac'); if (Math.abs(T - 1) < .006) lab.hit('one'); if (Math.abs(T - 2) < .004) lab.hit('two'); } };
    return {
      controls: [
        { k: 'at', type: 'pick', name: 'Where', def: 'air', options: [['air', 'Earth, with air'], ['vac', 'Earth, no air'], ['moon', 'Moon']] },
        { k: 'h', name: 'Height', min: 1, max: 20, step: .1, def: 5, unit: 'm', dec: 1 },
        { k: 'go', type: 'button', name: 'Drop both', main: true, press() { t = 0; run = true; } }],
      change() { run = false; t = 0; },
      meters: [{ name: 'Time', val: () => L.fix(Math.min(t, last()), 2) + '\u00a0s' }, { name: 'Hammer has fallen', val: () => L.fix(y1(t), 1) + '\u00a0m' }, { name: 'Speed of the hammer', val: () => L.fix(gg() * Math.min(t, T1()), 1) + '\u00a0m/s' }],
      tasks: [
        { id: 'air', ask: 'Drop both on Earth, with air.', say: 'The hammer lands first. Is that because it is heavier, or because the air holds the feather up?' },
        { id: 'vac', ask: 'Take the air away and drop them again.', say: 'They land together. Without air, heavy and light things fall in exactly the same way.' },
        { id: 'moon', ask: 'Now do it on the Moon.', say: 'Together again, only slower. Things on the Moon speed up about six times more slowly.' },
        { id: 'one', ask: 'Back on Earth, without air: from which height does the fall take exactly 1.00 s?', hint: 'From 5.0 m it takes a little too long.', say: 'From 4.9 m. In the first second everything falls 4.9 m, whatever it weighs.' },
        { id: 'two', ask: 'And from which height does it take 2.00 s? Guess before you try.', hint: 'Twice the time is not twice the height. Think of the braking car.', say: 'From 19.6 m. Twice the time gives four times the height, because it gets faster all the time.' }],
      height: w => w < 600 ? 370 : 400,
      describe: () => 'A hammer and a feather hang ' + L.fix(H(), 1) + ' meters above the ground, ' + { air: 'on Earth with air', vac: 'on Earth without air', moon: 'on the Moon' }[lab.v.at] + '.' + (t ? ' After ' + L.fix(Math.min(t, last()), 2) + ' seconds the hammer has fallen ' + L.fix(y1(t), 1) + ' and the feather ' + L.fix(y2(t), 1) + ' meters.' : ''),
      tick(dt) { if (!run) return false; t += dt; if (t >= last()) { t = last(); run = false; landed(); } return run; },
      draw(g, w, h) {
        const sm = w < 600, moon = lab.v.at === 'moon', y0 = h - 44, top = 62, Y = m => top + (y0 - top) * m / H(), xa = w * (sm ? .4 : .42), xb = w * (sm ? .76 : .68), s = sm ? 38 : 46, r = L.rng(5);
        if (moon) { D.stars(g, w, y0, sm ? 60 : 130, 'moon'); D.planet(g, w - (sm ? 34 : 70), 40, sm ? 14 : 20, 'earth'); } else if (air()) { g.fillStyle = D.fade(g, 0, 0, 0, y0, ['rgba(40,84,150,.42)', 'rgba(70,120,190,.12)']); g.fillRect(0, 0, w, y0); for (let i = 0; i < (sm ? 40 : 90); i++) D.dot(g, r() * w, r() * y0, 1.1, 'rgba(200,220,255,.28)'); }
        D.ground(g, 0, w, y0, { depth: 26, c: moon ? '#8d8f9b' : null }); if (moon) for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(r() * w, y0 + 8 + r() * 20, 8 + r() * 22, 2.5, 0, 0, D.TAU); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(); }
        /* a ruler for the height */
        const rx = sm ? 40 : 64, e = H() > 12 ? 5 : H() > 5 ? 2 : 1; D.line(g, rx, top, rx, y0, '#8b90a8', 1.4); for (let m = 0; m <= H() + 1e-6; m += e) { const q = y0 - (y0 - top) * m / H(); D.line(g, rx - 6, q, rx, q, '#8b90a8', 1.4); if (q > top + 12 || Math.abs(m - H()) < .01) D.text(g, String(m), rx - 11, q, { a: 'right', s: 13 }); } D.text(g, L.fix(H(), 1) + ' m', rx + 7, top - 2, { s: 13.5, b: 700, c: '#fff' });
        /* pictures taken every 0.2 s or 0.5 s */
        const q = step(); [[xa, y1], [xb, y2]].forEach(([x, f]) => { D.line(g, x - 30, top + 8, x + 30, top + 8, '#8b90a8', 2); for (let i = 1; i * q <= t + 1e-6; i++) if (f(i * q) < H()) { D.dot(g, x - s * .62, Y(f(i * q)) - 6, 3.4, D.c.gold); } }); if (t) D.text(g, 'one dot every ' + L.fix(q, 1) + ' s', w / 2 + (sm ? 12 : 40), 18, { a: 'center', s: 13, c: D.c.gold, halo: '#000' });
        const at = Math.min(t, last()), sway = air() && t && y2(at) < H() ? Math.sin(at * 3.4) : 0; hammer(g, xa, Y(y1(at)) + (t ? 0 : 0), s); feather(g, xb + sway * 15, Y(y2(at)), s, sway * .35);
        D.text(g, 'hammer', xa, y0 + 20, { a: 'center', s: 13.5 }); D.text(g, 'feather', xb, y0 + 20, { a: 'center', s: 13.5 }); [[xa, T1()], [xb, T2()]].forEach(([x, T]) => { if (t) D.lcd(g, x + (sm ? 50 : 74), y0 - 18, L.fix(Math.min(t, T), 2) + ' s', { s: sm ? 13 : 16, w: sm ? 54 : 74, c: t >= T ? '#8ff5c8' : '#ffd98a' }); });
      }
    };
  };

  L.sims.toss = lab => {
    let state = 'hand', t = 0, froze = false; const v0 = () => lab.v.v, T = () => 2 * v0() / G, Y = q => v0() * q - .5 * G * q * q, V = q => v0() - G * q, TOP = 18;
    return {
      controls: [
        { k: 'v', name: 'Speed of the throw', min: 5, max: 18, step: .1, def: 12, unit: 'm/s', dec: 1 },
        { k: 'go', type: 'button', name: 'Throw', main: true, press() { state = 'fly'; t = 0; froze = false; lab.ctl.stop.b.textContent = 'Freeze'; } },
        { k: 'stop', type: 'button', name: 'Freeze', press() { if (state !== 'fly') return; froze = !froze; lab.ctl.stop.b.textContent = froze ? 'Go on' : 'Freeze'; if (froze) { if (Math.abs(V(t)) <= 1.3) { t = v0() / G; lab.note(''); lab.hit('top'); } else lab.note(V(t) > 0 ? 'It is still going up here.' : 'It is already coming down here.', 'no'); } else lab.note(''); } }],
      change() { state = 'hand'; t = 0; froze = false; if (lab.ctl.stop) lab.ctl.stop.b.textContent = 'Freeze'; },
      meters: [{ name: 'Time', val: () => L.fix(t, 2) + '\u00a0s' }, { name: 'Height', val: () => L.fix(Math.max(0, Y(t)), 1) + '\u00a0m' }, { name: 'Velocity', val: () => U.sign(state === 'hand' ? 0 : V(t)) + '\u00a0m/s' }],
      tasks: [
        { id: 'up', ask: 'Throw the ball at 9.8 m/s. For how long does it go up?', say: 'For 1.0 s. It loses 9.8 m/s in every second, so after one second nothing is left.' },
        { id: 'top', ask: 'Throw again and freeze the ball at its highest point. Look at the two arrows.', hint: 'Press Freeze when the velocity arrow is almost gone.', say: 'The velocity is zero, but the acceleration is not. It is still 9.8 m/s^{2}, downward. Without it, the ball would stay up there.' },
        { id: 'three', ask: 'How fast must you throw so that the ball is back in your hand after 3.0 s?', hint: 'It needs as long for the way up as for the way down. So how long does it go up?', say: 'At 14.7 m/s. It goes up for 1.5 s and comes down for 1.5 s. It returns with the speed you gave it.' }],
      height: w => w < 600 ? 370 : 400,
      describe: () => 'A ball is thrown straight up at ' + L.fix(v0(), 1) + ' meters per second. After ' + L.fix(t, 2) + ' seconds it is ' + L.fix(Math.max(0, Y(t)), 1) + ' meters high and its velocity is ' + U.sign(state === 'hand' ? 0 : V(t)) + ' meters per second. The acceleration is always 9.8 meters per second squared, downward. Beside it the graph of velocity against time is a straight line that falls.',
      tick(dt) { if (state !== 'fly' || froze) return false; const b = t; t += dt / 2; if (Math.abs(v0() - 9.8) < .06 && b < 1 && t >= 1) lab.hit('up'); if (t >= T()) { t = T(); state = 'back'; if (Math.abs(T() - 3) < .015) lab.hit('three'); } return state === 'fly'; },
      draw(g, w, h) {
        const sm = w < 600, y0 = h - 40, top = 26, PY = m => y0 - (y0 - top) * m / TOP, x = w * (sm ? .2 : .2), R = sm ? 9 : 12, y = Math.max(0, Y(t)), v = state === 'hand' ? 0 : V(t), rx = sm ? 26 : 50;
        D.line(g, rx, top, rx, y0, '#8b90a8', 1.4); for (let m = 0; m <= 15; m += 5) { D.line(g, rx - 5, PY(m), rx, PY(m), '#8b90a8', 1.4); D.text(g, m + (m === 15 && !sm ? ' m' : ''), rx - 9, PY(m), { a: 'right', s: 12.5 }); } if (sm) D.text(g, 'm', rx - 9, PY(15) - 15, { a: 'right', s: 12.5 });
        D.ground(g, 0, w * (sm ? .46 : .42), y0, { depth: 14 }); if (state !== 'hand') for (let i = 0; i * .2 <= t + 1e-6; i++) D.dot(g, x, PY(Math.max(0, Y(i * .2))), 2.6, 'rgba(255,200,87,.7)');
        const cy = PY(y) - R, up = x + R + (sm ? 12 : 20), k = sm ? 3.6 : 4.6; const f = g.createRadialGradient(x - R * .4, cy - R * .4, 1, x, cy, R); f.addColorStop(0, '#fff'); f.addColorStop(1, '#e0524a'); D.dot(g, x, cy, R, f);
        if (state !== 'hand') { if (Math.abs(v) > .3) D.arrow(g, up, cy, up, cy - v * k, D.c.vel, 3.5); else D.dot(g, up, cy, 3.6, D.c.vel); const x2 = up + (sm ? 16 : 24), yb = Math.min(cy + 9.8 * k, y0 + 10); D.arrow(g, x2, yb - 9.8 * k, x2, yb, D.c.acc, 3.5); D.text(g, 'v', up, Math.max(10, Math.min(h - 10, cy - v * k + (v > 0 ? -11 : 11) - (Math.abs(v) <= .3 ? 22 : 0))), { a: 'center', s: 14, b: 700, i: 1, c: D.c.vel, halo: '#000' }); D.text(g, 'a', x2 + 9, yb - 9.8 * k / 2, { s: 14, b: 700, i: 1, c: D.c.acc, halo: '#000' }); }
        /* velocity against time */
        const gx = w * (sm ? .56 : .53), a = D.axes(g, { x: gx, y: 40, w: w - gx - (sm ? 14 : 30), h: h - 40 - 44, xr: [0, 3.8], yr: [-20, 20], xt: [0, 1, 2, 3], yt: [-20, -10, 0, 10, 20], fy: q => U.sign(q, 0), fx: q => q === 3 ? '3 s' : String(q), yl: 'velocity (m/s)', yo: sm ? 26 : 28, s: 13 }); D.line(g, gx, a.Y(0), w - (sm ? 14 : 30), a.Y(0), D.c.dim, 1.4);
        if (state !== 'hand') { D.line(g, a.X(0), a.Y(v0()), a.X(t), a.Y(v), D.c.vel, 3); D.glow(g, a.X(t), a.Y(v), 14, [111, 227, 255], .7); D.dot(g, a.X(t), a.Y(v), 4.5, '#e6fbff'); if (Math.abs(v) < .3) D.text(g, 'highest point', a.X(t) + 8, a.Y(0) - 14, { s: 13, c: '#fff', halo: '#000', a: a.X(t) > w - 110 ? 'right' : 'left' }); } D.text(g, 'half speed', x, 14, { a: 'center', s: 12.5, c: '#8f93aa' });
      }
    };
  };

  /* The falling stick. Real time counts here, so the clock of the browser is used and not the time between two pictures. */
  L.sims.catch = lab => {
    let state = 'idle', from = 0, d = 0, got = 0; const M = lab.memo, times = () => M.times = M.times || [], clock = () => performance.now() / 1000 * L.speed, mean = () => times().reduce((s, x) => s + x, 0) / Math.max(1, times().length);
    const grip = () => {
      if (state === 'wait') { state = 'idle'; lab.note('Too early. It had not moved yet. Press \u201cGet ready\u201d again.', 'no'); return; } if (state !== 'fall') return; const t = clock() - from; if (t < .1) { state = 'idle'; lab.note('That was a guess. Nobody can react in less than a tenth of a second.', 'no'); return; }
      got = t; d = .5 * G * t * t; if (d > 1) { miss(); return; } state = 'held'; times().push(+t.toFixed(3)); while (times().length > 9) times().shift(); lab.save(); lab.drawTasks(); lab.note('It fell ' + Math.round(d * 100) + ' cm. That took ' + L.fix(t, 2) + ' s.', 'ok'); lab.hit('one'); if (times().length >= 5) lab.hit('five');
    }, miss = () => { state = 'gone'; lab.note('It fell all the way through. Try again.', 'no'); };
    return {
      controls: [
        { k: 'ready', type: 'button', name: 'Get ready', press() { if (state === 'wait' || state === 'fall') return; state = 'wait'; d = 0; from = clock() + 1.3 + 2.4 * lab.rnd(); lab.note('Watch the stick.'); } },
        { k: 'grab', type: 'button', name: 'Catch', main: true, press: grip },
        { k: 'usual', type: 'button', name: 'Use a typical value', press() { if (times().length) { lab.note('You already have your own.'); return; } M.usual = 1; lab.note('Good. You go on with 0.25 s, which is typical for an adult.', 'ok'); lab.hit('one'); lab.hit('five'); } }],
      meters: [{ name: 'This time', val: () => state === 'held' ? L.fix(got, 2) + '\u00a0s' : '\u2013' }, { name: 'Your average', val: () => times().length ? L.fix(mean(), 2) + '\u00a0s' : '\u2013' }],
      tasks: [
        { id: 'one', ask: 'Press \u201cGet ready\u201d and keep your eyes on the stick. When it falls, tap the picture or press \u201cCatch\u201d.', say: () => (times().length ? 'You needed about ' + L.fix(times()[0], 2) + ' s.' : 'You use 0.25 s.') + ' The stick falls the same way every time, so the length that slipped through is a clock.' },
        { id: 'five', ask: 'Catch it five times. One try alone can be luck.', count: () => Math.min(5, times().length) + ' of 5', say: () => (times().length ? 'Your average is ' + L.fix(mean(), 2) + ' s.' : 'You use 0.25 s.') + ' You will need this number at the end of the unit, when a car has to stop.' }],
      height: w => w < 600 ? 360 : 380,
      describe: () => 'A one meter stick hangs above an open hand. ' + { idle: 'Press get ready.', wait: 'Wait until it falls.', fall: 'It falls.', held: 'You caught it after ' + Math.round(d * 100) + ' centimeters.', gone: 'It fell through.' }[state],
      tick() { if (state === 'wait' && clock() >= from) { from = clock(); state = 'fall'; } if (state === 'fall') { d = .5 * G * (clock() - from) ** 2; if (d > 1.15) miss(); } return state === 'wait' || state === 'fall'; },
      grab: () => state === 'wait' || state === 'fall' ? 'hand' : null, drag: () => { if (state === 'wait' || state === 'fall') { grip(); lab.wake(); } },
      draw(g, w, h) {
        const sm = w < 600, y0 = h - 62, S = y0 - 18, x = w * (sm ? .36 : .34), b = sm ? 34 : 42, y = y0 + (state === 'gone' ? 1.4 : d) * S; /* S pixels are one meter; y is where the zero of the stick is */
        g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); D.box(g, x - b / 2, y - S, b, S + 8, 3, D.fade(g, x - b / 2, 0, x + b / 2, 0, ['#8d6b3a', '#e6c486', '#a8824a']), '#5f4520', 1); for (let c = 0; c <= 100; c += 2) { const q = y - S * c / 100, big = c % 10 === 0; D.line(g, x - b / 2, q, x - b / 2 + (big ? 11 : 6), q, '#2a1c08', big ? 1.6 : 1); if (big && c && c < (S < 240 ? 90 : 100) && q > 8 && q < h - 8) D.text(g, String(c), x + b / 2 - 4, q, { a: 'right', s: 12.5, b: 700, c: '#2a1c08' }); } D.text(g, 'cm', x, y - S + 11, { a: 'center', s: 12.5, b: 700, c: '#2a1c08' });
        g.restore();
        /* the hand: a thumb and a finger, open or closed */
        const o = state === 'held' ? 0 : 13; [[-1, 1], [1, -1]].forEach(([k]) => { const hx = x + k * (b / 2 + o); g.beginPath(); g.moveTo(hx, y0 - 9); g.quadraticCurveTo(hx + k * 4, y0 - 12, hx + k * 16, y0 - 10); g.lineTo(hx + k * 58, y0 + 8); g.lineTo(hx + k * 52, y0 + 38); g.lineTo(hx + k * 18, y0 + 14); g.quadraticCurveTo(hx + k * 2, y0 + 11, hx, y0 + 6); g.closePath(); g.fillStyle = D.fade(g, 0, y0 - 12, 0, y0 + 38, ['#d9b79a', '#9c7458']); g.fill(); });
        [.1, .2, .3, .4].forEach(t => { const q = y - S * .5 * G * t * t; if (q > 8 && q < h - 8) { D.line(g, x + b / 2, q, x + b / 2 + 14, q, D.c.gold, 2); D.text(g, L.fix(t, 1) + ' s', x + b / 2 + 19, q, { s: 13, b: 600, c: D.c.gold, halo: '#000' }); } });
        D.line(g, x - b / 2 - (sm ? 34 : 60), y0, x - b / 2 - o - 2, y0, 'rgba(255,255,255,.5)', 1, [3, 3]);
        /* what was measured so far */
        const gx = w * (sm ? .64 : .6), gw = w - gx - (sm ? 14 : 40), ts = times(), X = t => gx + gw * Math.min(.45, t) / .45; D.text(g, 'your times', gx, 22, { s: 13.5, b: 600, c: '#fff' }); if (!ts.length) D.text(g, 'none yet', gx, 44, { s: 13 }); ts.forEach((t, i) => { const q = 44 + i * Math.min(20, (h - 130) / 9); D.line(g, gx, q, X(t), q, i === ts.length - 1 ? D.c.beam : 'rgba(111,227,255,.45)', 6); D.text(g, L.fix(t, 2), X(t) + 7, q, { s: 12.5, c: i === ts.length - 1 ? '#fff' : D.c.soft }); });
        if (state === 'wait') D.text(g, 'wait for it', x, 20, { a: 'center', s: 15, b: 700, c: '#fff', halo: '#000' });
      }
    };
  };
  /* for the finale and the report: { n: how often caught, mean } */
  U.reaction = W => { const m = ((((W.stops.falling || {}).b || {}).lab3 || {}).lab) || {}, t = m.times || []; return { n: t.length, mean: t.length ? t.reduce((s, x) => s + x, 0) / t.length : .25 }; };

  L.stop({
    id: 'falling', n: 5, title: 'Falling', why: 'Does a heavy thing fall faster than a light one? And what does a ball do at the very top?', secs: ['2.7'], min: 30,
    gist: 'Without air, everything falls with the same acceleration, 9.80 m/s^{2} downward. That holds on the way up, at the top and on the way down.',
    blocks: [
      { t: 'recall', from: 'From stop 4', q: { ask: 'A bus starts from rest and speeds up at 2.0 m/s^{2}. How far does it get in 3.0 s?', ans: 9, unit: 'm', traps: [[18, 'You forgot the \u00bd in \u00bd*at*^{2}.'], [6, 'That is its velocity after 3.0 s, in m/s.'], [3, 'Square the time: 3.0 times 3.0.']], hint: 'The time is given and a distance is asked: \u00bd*at*^{2}.', steps: ['\u0394*x* = \u00bd \u00d7 2.0 \u00d7 3.0^{2} = 9.0 m'] } },

      { t: 'guess', ask: 'In a room without any air, you drop a hammer and a feather at the same time. What happens?', a: 1, options: [
        { t: 'The hammer lands first', say: 'With air it does. But without air nothing holds the feather back, and both land together. Without air, the weight makes no difference.' },
        { t: 'They land together', say: 'Yes. Without air nothing holds the feather back. Without air, the weight makes no difference.' },
        { t: 'Both float, because there is no air', say: 'Air does not make things heavy. Gravity pulls with or without air, as on the Moon, which has no air at all. Both fall, and they land together.' }] },

      { t: 'lab', sim: 'drop', title: 'Hammer and feather', intro: 'Drop both from the same height. Change the place, and take the air away.' },

      { t: 'text', title: 'Free fall', verdict: true, body: [
        '<p>When only gravity acts, a thing is in <b>free fall</b>. Then it does not matter how heavy it is. Near the ground every thing in free fall has the same acceleration, called *g*:</p><div class="eq">*g* = 9.80 m/s^{2}, downward <small>Every second, the velocity changes by 9.80 m/s. On the Moon it is 1.62 m/s^{2}.</small></div>',
        '<p>So you already know the equations. They are the ones for steady acceleration, with *g* in the place of *a*. For up and down the letter is *y* instead of *x*. For something that is dropped from rest, with down as positive:</p>',
        host => host.append(L.table('Falling from rest', ['After', 'Speed, *gt*', 'Fallen, \u00bd*gt*^{2}'], [['1 s', '9.8 m/s', '4.9 m'], ['2 s', '19.6 m/s', '19.6 m'], ['3 s', '29.4 m/s', '44.1 m']])),
        '<p>In real life the air pushes back. It matters for a feather or a sheet of paper, which are light and have a large surface. For a stone or a key that falls a few meters, you can leave it out.</p>'] },

      { t: 'example', title: 'How deep is the well?', ask: 'You drop a stone into a dry well and hear it land 2.50 s later. How deep is the well? Leave out the short time that the sound needs.', steps: [
        ['The stone starts from rest and falls freely. The time is given, and a distance is asked.', '*v*_{0} = 0, *a* = *g* = 9.80 m/s^{2}, *t* = 2.50 s'],
        ['Take the equation with time and distance.', '\u0394*y* = \u00bd*gt*^{2} = \u00bd \u00d7 9.80 \u00d7 2.50^{2} = 30.6 m'],
        ['How fast is it when it lands?', '*v* = *gt* = 9.80 \u00d7 2.50 = 24.5 m/s'],
        ['The well is about as deep as a ten-story building is high, and the stone lands at highway speed.', '']] },

      { t: 'lab', sim: 'toss', title: 'Up and down again', nav: 'Throw a ball', intro: 'Throw the ball straight up. On the right you see its velocity, moment by moment. Up is positive, and the air is left out.' },

      { t: 'text', title: 'One motion, not two', body: [
        '<p>From the moment the ball leaves your hand until it is back, the acceleration is the same: 9.80 m/s^{2} downward. That is why the graph is one straight line without a bend.</p><ul><li>On the way <b>up</b>, the acceleration points against the velocity, so the ball gets slower.</li><li>At the <b>top</b>, the velocity is zero for a moment. The acceleration is not.</li><li>On the way <b>down</b>, both point the same way, so it gets faster.</li></ul>',
        '<div class="eq">*v* = *v*_{0} \u2212 *gt* <small>With up as the positive direction. The ball is at the top when *v* = 0.</small></div>',
        '<p>Without air, the way down is the way up played backward. It takes the same time, and the ball comes back with the speed it was thrown with.</p>'] },

      { t: 'faded', ask: 'You throw a set of keys straight up to a friend on a balcony. They leave your hand at 12.0 m/s. Leave out the air.', lines: [
        { line: 'The time until they reach their highest point:', ans: 12 / G, unit: 's', traps: [[117.6, 'You multiplied. The keys lose 9.80 m/s in every second. How many seconds until nothing is left?'], [.8167, 'That is upside down.'], [24 / G, 'That is the whole flight, up and down.']], hint: 'They lose 9.80 m/s in every second, until nothing is left of 12.0 m/s.', steps: ['0 = 12.0 \u2212 9.80 \u00d7 *t*', '*t* = 12.0 / 9.80 = 1.22 s'] },
        { line: 'The height they reach above your hand:', ans: 144 / (2 * G), unit: 'm', traps: [[144 / G, 'You forgot the 2 in 2*g*. Or you used the full speed for the whole time: the keys get slower.'], [12 / (2 * G), 'Square the velocity first.']], hint: 'As for a braking car: *v*_{0}^{2} / (2*g*).', steps: ['\u0394*y* = 12.0^{2} / (2 \u00d7 9.80) = 144 / 19.6 = 7.35 m'] },
        { line: 'If nobody catches them, they are back at your hand after:', ans: 24 / G, unit: 's', traps: [[12 / G, 'That is only the way up.'], [36 / G, 'The way down takes as long as the way up, not longer.']], hint: 'The way down takes as long as the way up.', steps: ['2 \u00d7 12.0 / 9.80 = 2.45 s'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { let t; do t = r.step(1.1, 4.5, .1); while (t === 2); const d = .5 * G * t * t; /* at 2.0 s the square and the double are the same */ return { ask: r.pick(['A stone falls from a cliff.', 'A wrench falls from a crane.', 'A coin falls down an elevator shaft.', 'An apple falls from a hot-air balloon that hangs still in the air.']) + ' It lands ' + L.fix(t, 1) + ' s later. From what height did it fall? Leave out the air.', ans: d, unit: 'm', traps: [[2 * d, 'You forgot the \u00bd.'], [G * t, 'That is its speed when it lands, in m/s.'], [.5 * G * t, 'Square the time.']], hint: 'It starts from rest: \u0394*y* = \u00bd*gt*^{2}.', steps: ['\u0394*y* = \u00bd \u00d7 9.80 \u00d7 ' + L.fix(t, 1) + '^{2}', '\u0394*y* = ' + L.num(d) + ' m'] }; }
        if (k % 3 === 1) { const h = r.step(6, 60, 1), v = Math.sqrt(2 * G * h), t = Math.sqrt(2 * h / G); return r() < .5 ? { ask: 'A ' + r.pick(['flowerpot', 'hammer', 'pine cone', 'paint can']) + ' falls from a height of ' + h + ' m. How fast is it when it reaches the ground? Leave out the air.', ans: v, unit: 'm/s', traps: [[2 * G * h, 'That is *v*^{2}. Take the square root.'], [Math.sqrt(G * h), 'You forgot the 2 in 2*g*\u0394*y*.'], [t, 'That is the time of the fall, in seconds.']], hint: 'No time is given: *v*^{2} = 2*g*\u0394*y*.', steps: ['*v*^{2} = 2 \u00d7 9.80 \u00d7 ' + h + ' = ' + L.num(2 * G * h, 4), '*v* = ' + L.num(v) + ' m/s'] } : { ask: 'A roofer drops a ' + r.pick(['nail', 'shingle hook', 'tape measure', 'glove']) + ' from a height of ' + h + ' m. How long does the fall take? Leave out the air.', ans: t, unit: 's', traps: [[2 * h / G, 'That is *t*^{2}. Take the square root.'], [Math.sqrt(h / G), 'You forgot the \u00bd in \u00bd*gt*^{2}.'], [v, 'That is its speed when it lands, in m/s.']], hint: 'Solve \u0394*y* = \u00bd*gt*^{2} for the time: *t*^{2} = 2\u0394*y* / *g*.', steps: ['*t*^{2} = 2 \u00d7 ' + h + ' / 9.80 = ' + L.num(2 * h / G), '*t* = ' + L.num(t) + ' s'] }; }
        const v = r.step(8, 30, 1), h = v * v / (2 * G), T = 2 * v / G; return r() < .5 ? { ask: 'You throw a ball straight up at ' + v + ' m/s. How high does it get above your hand? Leave out the air.', ans: h, unit: 'm', traps: [[2 * h, 'You forgot the 2 in 2*g*.'], [v / G, 'That is the time to the top, in seconds.'], [v / (2 * G), 'Square the velocity first.']], hint: 'At the top *v* is zero. Use *v*_{0}^{2} / (2*g*), as for a braking car.', steps: ['\u0394*y* = *v*_{0}^{2} / (2*g*)', '\u0394*y* = ' + v + '^{2} / 19.6 = ' + L.num(h) + ' m'] } : { ask: 'You throw a ball straight up at ' + v + ' m/s. After what time is it back in your hand? Leave out the air.', ans: T, unit: 's', traps: [[T / 2, 'That is only the way up. It also has to come down.'], [v * G, 'You multiplied. Divide the velocity by *g* for the way up.'], [G / v, 'That is upside down.']], hint: 'How long until it has lost all its speed? The way down takes as long.', steps: ['up: ' + v + ' / 9.80 = ' + L.num(v / G) + ' s', 'up and down: 2 \u00d7 ' + v + ' / 9.80 = ' + L.num(T) + ' s'] };
      } },

      { t: 'lab', sim: 'catch', title: 'How fast can you react?', nav: 'Your reaction time', intro: 'A stick hangs between your fingers. It falls when you don\u2019t expect it. How much of it slips through before you close your hand?' },

      { t: 'check', qs: [
        { ask: 'You throw a ball straight up. What is its acceleration at the highest point?', a: 1, options: [['Zero, because it stands still', 'Then its velocity would stay zero, and the ball would hang there.'], ['9.80 m/s^{2}, downward', 'Right. Its velocity is just changing from up to down.'], ['9.80 m/s^{2}, upward', 'Then it would fly up again.']] },
        { ask: 'You drop one ball and throw another one straight down. Once they have left your hand, which one has the greater acceleration? Leave out the air.', a: 2, options: [['The one you threw', 'It has the greater velocity. But how much does its velocity change in each second?'], ['The one you dropped', 'It starts slower, but it does not speed up more.'], ['Both the same', 'Right. After it leaves your hand, only gravity acts on each of them.']] },
        { ask: 'One stone falls from rest for 1 s, another one for 3 s. How many times as far does the second one fall? Leave out the air.', a: 0, options: [['9 times', 'Right. Three times three, because it falls longer and is also faster.'], ['3 times', 'It falls for three times as long. But it is also faster on average.'], ['6 times', 'The distance grows with the square of the time.']] },
        { ask: 'Why does a sheet of paper fall more slowly than a key?', a: 1, options: [['Light things have a smaller *g*.', 'Crumple the paper into a tight ball and drop it again. It weighs the same, but it falls much faster.'], ['The air holds it back more.', 'Right. The paper has a large surface and little weight.'], ['Gravity pulls only on heavy things.', 'Then paper would stay in the air.']] }] },

      { t: 'book', secs: ['2.7'], look: ['What the book says about a hammer and a feather on the Moon.', 'Why *g* is a positive number, and when the acceleration is \u2212*g*.', 'The rock that is thrown up from a cliff. Follow its position and its velocity in the table.'], q: { ask: 'A rock is thrown straight up at 13.0 m/s. What is its velocity 1.00 s later? Up is positive.', ans: 13 - G, unit: 'm/s', traps: [[22.8, 'You added. On the way up the rock gets slower.'], [-3.2, 'The size is right. Is the rock already on its way down?'], [8.1, 'That is its height, in meters.']], hint: 'In one second it loses 9.80 m/s.', steps: ['*v* = 13.0 \u2212 9.80 \u00d7 1.00 = +3.20 m/s'] } },

      { t: 'tell', ask: 'A classmate says: \u201cAt the top the ball stands still, so its acceleration is zero there.\u201d What do you answer?', model: 'The ball does have zero velocity at the top, but only for a moment. Acceleration tells how the velocity changes, and it is changing at that moment from upward to downward. If the acceleration were zero, the velocity would stay zero and the ball would hang in the air. The acceleration is 9.80 m/s^{2} downward the whole time.', points: ['Velocity zero does not mean acceleration zero.', 'At the top the velocity changes from up to down.', 'The acceleration is 9.80 m/s^{2} downward during the whole flight.'] }
    ]
  });
})();
