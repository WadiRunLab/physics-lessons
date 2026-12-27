/* The finale. Reaction and braking together, with the student's own reaction time; reading a data recorder; looking back. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u2, GAP = 45, FOOT = .5, LOOK = 2, GRIP = { dry: 7, wet: 5 }, PRE = 14, END = 112; /* the deer stands 45 m ahead; half a second for the foot, 2 s for a look at the phone */

  /* a deer cut out of cardboard */
  const deer = (g, x, y, s, down) => {
    g.save(); g.translate(x, y); if (down) { g.translate(s * .1, -2); g.rotate(1.5); } D.line(g, 0, -s * .1, 0, 0, '#8d93ad', 3); D.line(g, -s * .24, 0, s * .24, 0, '#8d93ad', 3); g.translate(0, -s * .08); g.scale(-1, 1);
    const P = q => { g.beginPath(); q.forEach(([a, b], i) => i ? g.lineTo(a * s, -b * s) : g.moveTo(a * s, -b * s)); g.closePath(); g.fill(); g.stroke(); }; g.fillStyle = '#c98f52'; g.strokeStyle = '#f3d3a4'; g.lineWidth = 1.2; g.lineJoin = 'round';
    P([[-.36, 0], [-.31, 0], [-.28, .3], [.16, .28], [.18, 0], [.23, 0], [.25, .32], [.3, .5], [.36, .66], [.5, .62], [.52, .68], [.4, .8], [.33, .82], [.27, .76], [.2, .54], [-.28, .54], [-.36, .5], [-.34, .3]]); g.strokeStyle = '#f3d3a4'; g.lineWidth = Math.max(1.5, s * .03);
    [[[.33, .8], [.26, .98], [.16, 1.04]], [[.28, .92], [.3, 1.06]], [[.37, .81], [.4, 1], [.5, 1.06]], [[.395, .93], [.36, 1.07]]].forEach(q => { g.beginPath(); q.forEach(([a, b], i) => i ? g.lineTo(a * s, -b * s) : g.moveTo(a * s, -b * s)); g.stroke(); }); g.restore();
  };

  L.sims.street = lab => {
    let run = false, over = false, t = 0; const own = () => U.reaction(L.work ? L.work() : { stops: {} }).mean, late = () => own() + FOOT + (lab.v.phone ? LOOK : 0), v0 = () => lab.v.v, a = () => GRIP[lab.v.road], s1 = () => v0() * late(), s2 = () => v0() ** 2 / (2 * a()), all = (v, r, p) => v * (own() + FOOT + (p ? LOOK : 0)) + v * v / (2 * GRIP[r]), T0 = () => PRE / v0();
    const X = () => { if (t < T0() + late()) return -PRE + v0() * t; const q = Math.min(t - T0() - late(), v0() / a()); return s1() + v0() * q - .5 * a() * q * q; }, V = () => t < T0() + late() ? v0() : Math.max(0, v0() - a() * (t - T0() - late())), hitV = () => { const d = GAP - s1(); return d <= 0 ? v0() : Math.sqrt(Math.max(0, v0() ** 2 - 2 * a() * d)); }, total = () => s1() + s2();
    const near = (x, y, k) => Math.abs(x - y) <= (k || .03) * y, best = (r, p) => { let v = 5; while (all(v + 1, r, p) <= GAP) v++; return v; };
    const done = () => {
      run = false; over = true; const d = total(), v = v0(), r = lab.v.road, p = lab.v.phone, y = lab.v.said, safe = d <= GAP, M = lab.memo.t; lab.note(L.fix(s1(), 1) + ' m before the brakes work, ' + L.fix(s2(), 1) + ' m of braking: ' + L.fix(d, 1) + ' m in all. ' + (safe ? 'The deer still stands.' : 'The car reached the deer at ' + L.fix(hitV(), 0) + ' m/s.'), safe ? 'ok' : 'no');
      if (!M.work) { if (v === 20 && r === 'dry' && !p) { if (near(y, d)) lab.hit('work'); else if (y > 0) lab.note(near(y, s2()) ? 'You typed only the braking distance. The car also moves while you react.' : near(y, s1()) ? 'You typed only the distance before the brakes work. Add the braking distance.' : near(y, v * own() + s2()) ? 'Almost. Add the half second that your foot needs.' : near(y, s1() + 2 * s2()) ? 'You forgot the 2 in *v*_{0}^{2} / (2*a*).' : near(y, all(v, 'wet')) ? 'That is right for a wet road, with 5.00 m/s^{2}. This one is dry: 7.00 m/s^{2}.' : 'The car needed ' + L.fix(d, 1) + ' m. Compare: ' + L.fix(s1(), 1) + ' m before the brakes work, and ' + L.fix(s2(), 1) + ' m of braking.', 'no'); } return; }
      if (r === 'wet' && !p && v === best('wet')) lab.hit('wet'); if (p && v === 20 && near(y, v * LOOK, .02)) lab.hit('phone'); else if (p && v === 20 && !M.phone && M.wet && y > 0) lab.note('Not yet. The car drives on at 20 m/s for another 2.0 s. How many meters is that?', 'no'); if (p && r === 'dry' && v === best('dry', true)) lab.hit('slow');
    };
    return {
      controls: [
        { k: 'v', name: 'Speed', min: 5, max: 30, step: 1, def: 20, show: v => v + '\u00a0m/s (' + Math.round(v * 2.237) + '\u00a0mi/h)' },
        { k: 'said', name: 'Your result', min: 0, max: 200, step: .1, jump: 1, def: 0, unit: 'm', dec: 1, typed: true },
        { k: 'road', type: 'pick', name: 'Road', def: 'dry', options: [['dry', 'Dry, 7.00 m/s^{2}'], ['wet', 'Wet, 5.00 m/s^{2}']] },
        { k: 'phone', type: 'check', name: 'First look at the phone for 2.0 s', def: false },
        { k: 'go', type: 'button', name: 'Drive', main: true, press() { if (!lab.memo.t.work && !(lab.v.said > 0)) { lab.note('Work it out first and type your result. Then drive.', 'no'); return; } t = 0; over = false; run = true; lab.note(''); } }],
      change(k) { if (k !== 'said') { run = over = false; t = 0; lab.note(''); } },
      meters: [{ name: 'Before the brakes work', val: () => L.fix(late(), 2) + '\u00a0s' }, { name: 'Speed', val: () => L.fix(V(), 1) + '\u00a0m/s' }, { name: 'Distance to the deer', val: () => L.fix(Math.max(0, GAP - X()), 1) + '\u00a0m' }],
      tasks: [
        { id: 'work', ask: () => '', say: () => 'You stop after ' + L.fix(all(20, 'dry'), 1) + ' m. ' + (all(20, 'dry') <= GAP ? 'That is ' + L.fix(GAP - all(20, 'dry'), 1) + ' m before the deer, and it is not much.' : 'That is too far. With your time, 20 m/s is too fast even on a dry road.') },
        { id: 'wet', ask: 'Now the road is wet. What is the highest whole speed at which you still stop in time?', hint: 'Try speeds, or solve it on paper. Every speed has two parts: the distance before the brakes work, and the braking distance with 5.00 m/s^{2}.', say: () => best('wet') + ' m/s. One step faster and the car reaches the deer. On the dry road ' + best('dry') + ' m/s is still slow enough.' },
        { id: 'phone', ask: 'You look at your phone for 2.0 s and only then see the deer. At 20 m/s, how many meters farther does the car go? Type it in and drive.', hint: 'During this look nothing slows the car down. It covers 20 m in every second.', say: '40 m farther. That alone is almost the whole way to the deer, before you even begin to react.' },
        { id: 'slow', ask: 'With the phone, on the dry road: what is the highest whole speed at which you still stop in time?', hint: 'Go down step by step. The deer is 45 m away.', say: () => 'Only ' + best('dry', true) + ' m/s, about ' + Math.round(best('dry', true) * 2.237) + ' mi/h. That is hardly faster than a car in a school zone.' }].map(t => t.id === 'work' ? { ...t, get ask() { return 'Your own time: ' + L.fix(own(), 2) + ' s to see it and react, plus 0.50 s to move your foot. You drive at 20 m/s on the dry road. After how many meters do you stand still? Work it out, type it in, and drive.'; }, hint: () => 'First the distance before the brakes work: 20 m/s times ' + L.fix(own() + FOOT, 2) + ' s. Then the braking distance: 20^{2} / (2 \u00d7 7.00). Add them.' } : t),
      height: w => w < 600 ? 320 : 360,
      describe: () => 'A cardboard deer stands 45 meters ahead. The car drives at ' + v0() + ' meters per second on a ' + lab.v.road + ' road.' + (over ? ' It covered ' + L.fix(s1(), 1) + ' meters before the brakes worked and ' + L.fix(s2(), 1) + ' meters while braking.' : ''),
      tick(dt) { if (!run) return false; t += dt; if (t >= T0() + late() + v0() / a() + .2) done(); return run; },
      draw(g, w, h) {
        const sm = w < 600, PX = x => (x + PRE) / (PRE + END) * w, y = Math.round(h * .5), l = sm ? 50 : 84, x = X(), wet = lab.v.road === 'wet', d1 = Math.max(0, Math.min(x, s1())), d2 = Math.max(0, x - s1()), r = L.rng(11);
        g.fillStyle = D.fade(g, 0, 0, 0, y, ['#05070f', '#141b31']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .55, sm ? 26 : 60, 'road'); for (let i = 0; i < (sm ? 16 : 34); i++) { const tx = r() * w, th = 16 + r() * (sm ? 26 : 44); g.beginPath(); g.moveTo(tx - th * .28, y); g.lineTo(tx, y - th); g.lineTo(tx + th * .28, y); g.closePath(); g.fillStyle = 'rgba(28,46,58,.75)'; g.fill(); }
        if (wet) for (let i = 0; i < (sm ? 34 : 70); i++) { const rx = r() * w, ry = r() * (y - 14); D.line(g, rx, ry, rx - 2.5, ry + 9, 'rgba(140,190,240,.28)', 1); }
        g.fillStyle = wet ? '#1b2436' : '#24262f'; g.fillRect(0, y, w, 12); D.line(g, 0, y, w, y, '#8b90a8', 1.6); for (let q = 0; q <= 110; q += 10) { D.line(g, PX(q), y + 12, PX(q), y + (q % 20 ? 16 : 20), '#8b90a8', 1.2); if (q % (sm ? 40 : 20) === 0) D.text(g, q + (q === 100 || (sm && q === 80) ? ' m' : ''), PX(q), y + 30, { a: 'center', s: 13 }); }
        D.line(g, PX(0), y - (sm ? 50 : 66), PX(0), y + 12, '#fff', 1.6, [4, 4]); D.text(g, 'the driver could see it here', PX(0) + 6, y - (sm ? 56 : 72), { s: 13, c: '#fff', halo: '#000' });
        const down = (run || over) && x > GAP - .3; deer(g, PX(GAP) + (down ? 6 : 0), y, sm ? 34 : 50, down); D.car(g, PX(x) - l / 2, y, l, { c: '#4d8df0', turn: x * .9, brake: t > T0() + late() && (run || over) ? 1 : 0, lamp: 1 });
        /* the two parts of the way */
        const yb = y + 58, bar = (p, q, c, s) => { if (PX(q) - PX(p) < 1) return; D.box(g, PX(p), yb, PX(q) - PX(p), 14, 2, c); g.font = '600 13px ' + D.FONT; const tw = g.measureText(s).width / 2, mx = Math.max(PX(p) + tw, Math.min(w - tw - 6, (PX(p) + PX(q)) / 2)); return [mx, s, c]; };
        const b1 = bar(0, Math.min(d1, END), '#6fe3ff', sm ? 'reacting ' + L.fix(d1, 1) + ' m' : 'before the brakes work: ' + L.fix(d1, 1) + ' m'), b2 = bar(Math.min(d1, END), Math.min(d1 + d2, END), D.c.gold, 'braking' + (sm ? ' ' : ': ') + L.fix(d2, 1) + ' m'); if (b1) D.text(g, b1[1], b1[0], yb + 27, { a: 'center', s: 13, b: 600, c: b1[2], halo: '#000' }); if (b2) D.text(g, b2[1], b2[0], yb + 46, { a: 'center', s: 13, b: 600, c: b2[2], halo: '#000' }); if (!b1) D.text(g, 'the two parts of the distance will show here', PX(0), yb + 8, { s: 13, c: '#8f93aa' });
        D.line(g, PX(GAP), y + 34, PX(GAP), yb + 18, D.c.rose, 1.6, [3, 3]);
      }
    };
  };

  L.stop({
    id: 'finale', title: 'Will it stop in time?', why: 'A deer stands on the road, and you have 45 meters. Work out with your own reaction time what happens.', min: 35, last: true,
    gist: 'You can now describe a motion in words, with equations and with graphs, and you know why a little more speed needs a lot more road.',
    blocks: [
      { t: 'lab', sim: 'street', title: 'Forty-five meters', intro: 'You drive at night, and a deer stands on the road. You can see it from 45 m away. It is made of cardboard, so nobody gets hurt. Calculate first, then drive.' },

      { t: 'text', title: 'Two parts, two rules', body: [
        '<p>The way to a full stop has two parts, and each one follows its own rule:</p><ul><li><b>Before the brakes work</b>, the car moves at a steady velocity. This part grows in step with the speed: twice as fast, twice as far.</li><li><b>While it brakes</b>, the velocity drops steadily. This part grows with the square of the speed: twice as fast, four times as far.</li></ul>',
        '<div class="eq">\u0394*x* = *v*_{0}*t*_{r} + ' + L.frac('*v*_{0}^{2}', '2*a*') + ' <small>*t*_{r} is the time from seeing the danger to the moment the brakes work.</small></div>',
        '<p>In this test you knew that something would happen. In real traffic people are surprised, and most need 1 to 1.5 seconds before the brakes work.</p>'] },

      { t: 'faded', title: 'The data recorder', ask: 'A delivery truck keeps a record of its velocity. This is one minute from the middle of its day.', lines: [
        { line: 'How big is its acceleration during the first 10 s?', pic: U.plot({ xr: [0, 60], yr: [0, 25], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 5, 10, 15, 20, 25], xl: 'time (s)', yl: 'velocity (m/s)', pts: [[0, 0], [10, 20], [40, 20], [44, 0], [60, 0]], marks: [[10, 20], [40, 20], [44, 0]], area: true }, 'The velocity rises from 0 to 20 meters per second in 10 seconds, stays at 20 until 40 seconds, falls to 0 at 44 seconds, and stays 0 until 60 seconds.'), ans: 2, unit: 'm/s^{2}', traps: [[200, 'You multiplied. Take the slope: up divided by across.'], [.5, 'That is upside down.'], [100, 'That is the area, so it is the distance. The acceleration is the slope.']], hint: 'The line climbs 20 m/s in 10 s.', steps: ['*a* = 20 m/s / 10 s = 2.0 m/s^{2}'] },
        { line: 'It brakes from 40 s to 44 s. What is its acceleration during this time? Include the sign.', ans: -5, unit: 'm/s^{2}', traps: [[5, 'The line goes down, so the slope is negative.'], [-.2, 'That is upside down.'], [-20, 'That is the change of velocity. How long did it take?']], hint: 'From 20 m/s to 0, between 40 s and 44 s.', steps: ['*a* = (0 \u2212 20) / 4 = \u22125.0 m/s^{2}'], say: 'Right. That is as much as a wet road allows, so the driver braked hard. Something must have happened.' },
        { line: 'How far did it get in the whole minute?', ans: 740, unit: 'm', traps: [[1200, 'It did not drive at 20 m/s for the whole minute. Cut the area into a triangle, a rectangle and a triangle.'], [600, 'That is only the flat part. Add the two triangles.'], [880, 'Two parts of the area are triangles. Each is only half of width times height.'], [700, 'Add the last triangle, while the truck brakes.']], hint: 'A triangle of 10 s, a rectangle of 30 s, and a triangle of 4 s, all 20 m/s high.', steps: ['\u00bd \u00d7 10 \u00d7 20 = 100 m', '30 \u00d7 20 = 600 m', '\u00bd \u00d7 4 \u00d7 20 = 40 m', '100 + 600 + 40 = 740 m'] }] },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is this unit in five sentences.', items: [
        ['A position tells where something is on a line.', 'stop 1'],
        ['Velocity tells how the position changes in each second.', 'stop 2'],
        ['Acceleration tells how the velocity changes in each second.', 'stop 3'],
        ['If the acceleration is steady, four equations tell how far and how fast.', 'stop 4'],
        ['For a falling thing the same equations hold, with *g* as the acceleration.', 'stop 5']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['distance', 'velocity', 'acceleration', 'stopping', 'falling', 'graphs']) },

      { t: 'tell', ask: 'A friend is learning to drive and asks: \u201cWhy do I need so much more distance to the car ahead when I go faster?\u201d Explain it with the two parts of the distance.', model: 'First you have to react. During that time the car keeps going at full speed, so this part grows in step with the speed. Then the brakes take the speed away. At twice the speed that takes twice as long, and the car is also twice as fast while it does, so this part becomes four times as long. Together you need much more than twice the distance.', points: ['While you react, the car keeps going at full speed.', 'The braking distance grows with the square of the speed.', 'So at twice the speed you need more than twice the distance.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
