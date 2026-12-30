/* Stop 1. Angular velocity: two lamps on a turning platform, and a speedometer that does not know about the new tires. OpenStax 6.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c6, F = L.frac, TAU = D.TAU, BLUE = [96, 196, 255], GOLD = [255, 200, 87], css = c => 'rgb(' + c.join(',') + ')', two = x => L.fix(x, 2), one = x => L.fix(x, 1), same = (a, b) => Math.abs(a - b) < .005;

  /* ---------- a turning platform with two lamps ----------
     The camera keeps its shutter open for one second. So the length of a trail in meters is the speed in m/s, and its angle in radians is the angular velocity in rad/s. */
  L.sims.disk = lab => {
    let on = false, begun = false, a = .5, since = 0, late = false; const W = () => lab.v.w, plan = (w, h) => { const sm = w < 600, R = Math.min(h / 2 - 11, sm ? w * .335 : w * .3); return { sm, R, x: R + (sm ? 9 : 30), y: h / 2, m: R / 3.3 }; }, both = f => f(lab.v.a) && f(lab.v.b), name = s => { if (lab.ctl.go) lab.ctl.go.b.textContent = s; };
    return {
      controls: [
        { k: 'go', type: 'button', name: 'Let it turn', main: true, press() { on = !on; begun = true; name(on ? 'Freeze the picture' : 'Go on'); } },
        { k: 'w', name: 'Turning speed', min: 0, max: 2, step: .1, def: .5, unit: 'rad/s', dec: 1 },
        { k: 'a', name: 'Blue lamp, from the middle', min: .5, max: 3, step: .1, def: 1, unit: 'm', dec: 1 },
        { k: 'b', name: 'Gold lamp, from the middle', min: .5, max: 3, step: .1, def: 1.8, unit: 'm', dec: 1 }],
      meters: [{ name: 'Turning speed', val: () => one(begun ? W() : 0) + '\u00a0rad/s' }, { name: 'Speed, blue lamp', val: () => two(begun ? lab.v.a * W() : 0) + '\u00a0m/s' }, { name: 'Speed, gold lamp', val: () => two(begun ? lab.v.b * W() : 0) + '\u00a0m/s' }],
      tasks: [
        { id: 'out', ask: 'Let it turn. Then drag the gold lamp all the way out, to 3.0 m. What happens to its speed?', hint: 'Take the round handle on the right side of the platform, or use the slider.', when: () => { const ok = begun && W() > .05 && lab.v.b > 2.95; if (ok) lab.memo.far = 3 * W(); return ok; }, hold: .8, say: () => 'It rises to ' + two(lab.memo.far || 1.5) + ' m/s. The platform turns as before, but the lamp has a longer arc to cover in every second.' },
        { id: 'double', ask: 'Place the lamps so that the gold one moves exactly twice as fast as the blue one.', hint: 'Compare the two trails, or the two speeds below the picture.', when: () => begun && W() > .05 && same(lab.v.b, 2 * lab.v.a), hold: .8, say: 'Twice as fast means twice as far from the middle. The angle is the same for both.' },
        { id: 'rad', ask: 'Now the turning speed. Find the one at which each trail is exactly as long as the <b>radius</b>, the distance of its lamp from the middle.', hint: 'Compare the thick bar with the thin bar below it.', when: () => begun && late && same(W(), 1), hold: 1, say: 'At 1.0 rad/s, and it works for both lamps at once. The arc is then as long as the radius. This angle is called one <b>radian</b>. It is about 57\u00b0.' },
        { id: 'three', ask: 'Set the turning speed to 1.5 rad/s. Where does a lamp have to sit to move at exactly 3.0 m/s? Say it before you try it.', hint: 'At 1.0 m from the middle it moves at 1.5 m/s.', when: () => begun && lab.memo.t.rad && same(W(), 1.5) && !both(r => !same(r, 2)), hold: 1, say: 'At 2.0 m from the middle: 2.0 m \u00d7 1.5 rad/s = 3.0 m/s. The distance from the middle times the turning speed gives the speed.' }],
      height: w => w < 600 ? 300 : 380,
      describe: () => 'A round platform seen from above. A blue lamp sits ' + one(lab.v.a) + ' meters from the middle and a gold lamp ' + one(lab.v.b) + ' meters. ' + (begun ? 'It turns at ' + one(W()) + ' radians per second. In one second the blue lamp leaves a trail of ' + two(lab.v.a * W()) + ' meters and the gold lamp one of ' + two(lab.v.b * W()) + ' meters. Both trails have the same angle.' : 'It stands still.'),
      change(k) { if (k === 'w' && lab.memo.t.double) late = true; }, tick(dt) { if (!on) return false; a = (a + W() * dt) % TAU; since += dt; return true; },
      grab(x, y, w, h, reach) { const p = plan(w, h), d = 12 + reach / 2; let best = null, far = d; [['b', 1], ['a', -1]].forEach(([k, s]) => { const q = Math.hypot(x - p.x - s * lab.v[k] * p.m, y - p.y); if (q < far) { far = q; best = k; } }); return best; },
      drag(k, x, y, w, h) { const p = plan(w, h), v = U.lim(Math.round((k === 'b' ? x - p.x : p.x - x) / p.m * 10) / 10, .5, 3); if (v !== lab.v[k]) lab.set(k, v, true); },
      draw(g, w, h) {
        const { sm, R, x, y, m } = plan(w, h), ang = W() * Math.min(1, since), lamps = [[lab.v.a, BLUE, 'a', -1], [lab.v.b, GOLD, 'b', 1]], at = (r, q) => [x + Math.cos(q) * r * m, y - Math.sin(q) * r * m]; U.deck(g, x, y, R, a, { m });
        /* the angle of the last second, the same for both lamps */
        const far = Math.max(lab.v.a, lab.v.b); if (ang > .01) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, far * m, -a, -(a - ang)); g.closePath(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fill(); D.line(g, x, y, ...at(far, a - ang), 'rgba(255,255,255,.4)', 1, [4, 4]); } D.line(g, x, y, ...at(far, a), 'rgba(255,255,255,.75)', 1.6);
        /* the rails for the two handles do not turn */
        lamps.forEach(([r, c, k, s]) => { D.ring(g, x, y, r * m, 'rgba(' + c.join(',') + ',.3)', 1, [3, 5]); D.line(g, x, y, x + s * 3 * m, y, 'rgba(210,218,250,.5)', 1.2); [1, 2, 3].forEach(q => { D.line(g, x + s * q * m, y - 4, x + s * q * m, y + 4, 'rgba(210,218,250,.8)', 1.2); D.text(g, String(q), x + s * q * m, y + 24, { a: 'center', s: 12.5, c: '#dfe3f6', halo: '#1a2040' }); }); });
        lamps.slice().sort((p, q) => q[0] - p[0]).forEach(([r, c], i) => { if (ang > .01) { const p = [], n = Math.max(6, Math.ceil(ang * 24)); for (let j = 0; j <= n; j++) p.push(at(r, a - ang + ang * j / n)); U.trail(g, p, c, 5); } const [px, py] = at(r, a), big = same(lab.v.a, lab.v.b) && !i ? 1.6 : 1; D.glow(g, px, py, 24, c, .9); D.dot(g, px, py, 6 * big, css(c)); D.dot(g, px, py, 2.6 * big, '#fff'); });
        lamps.forEach(([r, c, k, s]) => { D.handle(g, x + s * r * m, y, 'x', { c: 'rgba(' + c.map(v => Math.round(v * .32)).join(',') + ',.95)' }); D.ring(g, x + s * r * m, y, 13.5, css(c), 1.8); });
        /* the trails of one second, laid out straight, with the distance from the middle below */
        const x0 = x + R + (sm ? 13 : 42), room = w - x0 - (sm ? 8 : 26), k = Math.min(m, (room - (sm ? 0 : 92)) / 6.05), S = sm ? 12.5 : 14; D.text(g, sm ? 'in 1 second' : 'The light of one second, laid out straight', x0, sm ? 20 : h * .1, { s: S, b: 650, c: '#fff', max: room });
        lamps.forEach(([r, c, n], i) => {
          const v = r * ang, yy = sm ? 47 + i * 88 : h * (.24 + .31 * i), end = x0 + Math.max(2, v * k); if (v > .01) { D.box(g, x0 - 4, yy - 8, v * k + 8, 16, 8, 'rgba(' + c.join(',') + ',.2)'); D.box(g, x0, yy - 4, v * k, 8, 3, css(c)); }
          /* as long as the radius: two lines show it */
          const y2 = yy + (sm ? 15 : 25); if (same(v, r)) [0, r * k].forEach(q => D.line(g, x0 + q, yy - 12, x0 + q, y2 + 7, D.c.mint, 1.4, [3, 3]));
          const t1 = 'trail ' + two(v) + ' m', t2 = 'radius ' + two(r) + ' m'; D.line(g, x0, y2, x0 + r * k, y2, '#dfe3f6', 2.4); if (sm) { D.text(g, t1, x0, yy + 34, { s: S, b: 600, c: css(c) }); D.text(g, t2, x0, yy + 51, { s: S, c: '#dfe3f6', max: room }); }
          else { D.text(g, t1, end + 10, yy, { s: S, b: 650, c: css(c) }); D.text(g, t2, x0 + r * k + 10, y2, { s: S, c: '#dfe3f6' }); }
        });
        const ya = sm ? 236 : h * .86; if (sm) { D.text(g, 'both: ' + two(ang) + ' rad', x0, ya, { s: S, b: 650, c: '#fff', max: room }); D.text(g, 'or ' + Math.round(ang * 180 / Math.PI) + '\u00b0', x0, ya + 17, { s: S, c: '#dfe3f6' }); } else D.text(g, 'angle of both: ' + two(ang) + ' rad, or ' + Math.round(ang * 180 / Math.PI) + '\u00b0', x0, ya, { s: S, b: 650, c: '#fff' });
        if (!begun && !sm) D.text(g, 'no light yet: press \u201cLet it turn\u201d', x0, h * .72, { s: 13, c: '#9aa0bc' });
      }
    };
  };

  /* ---------- bigger tires ----------
     The speedometer counts how fast the wheels turn and multiplies by the radius it was made for. The sign at the road measures the real speed. */
  const R0 = .36, SLOW = 12, near = (a, b, k) => Math.abs(a / b - 1) < (k || .008);
  /* an off-road car from the side. (x, y) is on the road below its rear axle, m = pixels for one meter, r = radius of its tires, turn = how far the wheels have turned, spot: the wet paint on the rear tire */
  const rover = (g, x, y, m, r, turn, spot) => {
    const P = (u, v) => [x + u * m, y - v * m], poly = (p, c) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...P(...q)) : g.moveTo(...P(...q))); g.closePath(); g.fillStyle = c; g.fill(); }, b = r + .06, c = '#e08a2e';
    D.box(g, x - .98 * m, y - (b + .8) * m, .17 * m, .68 * m, .08 * m, '#1c1e29', '#3a3e52', 1);
    poly([[-.76, b + .7], [-.7, b + 1.2], [1.1, b + 1.2], [1.42, b + .7]], '#2a2e3f'); poly([[-.6, b + .74], [-.56, b + 1.1], [.2, b + 1.1], [.2, b + .74]], 'rgba(130,170,220,.38)'); poly([[.3, b + .74], [.3, b + 1.1], [1.03, b + 1.1], [1.28, b + .74]], 'rgba(130,170,220,.38)');
    poly([[-.82, b + .04], [-.8, b + .72], [1.46, b + .72], [1.56, b + .64], [3.02, b + .57], [3.1, b + .34], [3.08, b + .04]], D.fade(g, 0, y - (b + .74) * m, 0, y - b * m, [D.shade(c, .32), c, D.shade(c, -.38)])); D.box(g, ...P(.56, b + .04), 1.38 * m, .1 * m, 2, '#23252f'); D.line(g, ...P(.24, b + .68), ...P(.24, b + .08), 'rgba(60,30,0,.45)', 1.2); D.line(g, ...P(1.4, b + .66), ...P(1.4, b + .08), 'rgba(60,30,0,.45)', 1.2); D.line(g, ...P(-.78, b + .46), ...P(3.08, b + .42), 'rgba(255,255,255,.16)', 1);
    D.box(g, ...P(3.04, b + .16), .2 * m, .13 * m, 2, '#4a4f66'); D.dot(g, ...P(3.03, b + .43), .085 * m, '#fff4cf'); D.glow(g, ...P(3.08, b + .43), .5 * m, [255, 240, 190], .5); D.box(g, ...P(-.86, b + .4), .07 * m, .16 * m, 1, '#c8323c');
    [0, 2.5].forEach((u, i) => {
      const cx = x + u * m, cy = y - r * m, R = r * m; g.beginPath(); g.arc(cx, cy, (r + .09) * m, Math.PI, 0); g.lineTo(cx + (r + .09) * m, y - (b - .02) * m); g.lineTo(cx - (r + .09) * m, y - (b - .02) * m); g.closePath(); g.fillStyle = '#0c0e16'; g.fill(); D.dot(g, cx, cy, R, '#1b1d27'); for (let k = 0; k < 20; k++) { const q = turn + k * TAU / 20; D.line(g, cx + Math.cos(q) * R * .87, cy + Math.sin(q) * R * .87, cx + Math.cos(q) * R, cy + Math.sin(q) * R, '#565b73', Math.max(1, m * .022)); } D.ring(g, cx, cy, R * .98, '#3a3d50', 1.2);
      const q = .215 * m; D.dot(g, cx, cy, q, '#b4b9cd'); for (let k = 0; k < 5; k++) { const e = turn + k * TAU / 5; D.dot(g, cx + Math.cos(e) * q * .6, cy + Math.sin(e) * q * .6, q * .2, '#4a4f66'); } D.dot(g, cx, cy, q * .24, '#5b607a');
      if (!i && spot) { const e = Math.PI / 2 + turn; D.dot(g, cx + Math.cos(e) * R * .93, cy + Math.sin(e) * R * .93, Math.max(3.6, m * .065), '#fff'); }
    });
  };
  L.sims.tires = lab => {
    let s = 0, sign = null, seen = null; const r = () => +lab.v.r, w = () => lab.v.w, v = () => r() * w(), dial = () => R0 * w(), rate = () => sign ? 2 : 1, scale = q => q < 600 ? 42 : 62, rear = q => q * (q < 600 ? .49 : .5);
    /* where the pass counts: the sign is beside the front of the car */
    const read = () => {
      seen = v(); const big = lab.v.r === '0.450', y = lab.v.said, T = lab.memo.t, no = t => lab.note(t, 'no'); lab.note('The sign says ' + one(seen) + '\u00a0m/s, the speedometer ' + one(dial()) + '\u00a0m/s.', 'ok'); if (lab.v.r === '0.360' && same(w(), 50)) lab.hit('fit');
      if (big && T.fit && !T.big) {
        if (!same(w(), 50)) return no('Keep the wheels at 50.0 rad/s for this one.'); if (Math.abs(y - 22.5) < .16) return lab.hit('big'); if (!y) return no('The sign says 22.5\u00a0m/s. Now work it out: how do you get this number? Type it in and drive past once more.');
        no(near(y, 18) ? 'You typed what the speedometer says. It still counts with the old radius, 0.360 m.' : near(y, 14.4) ? 'You got less than before. But a bigger wheel covers more road in each turn.' : near(y, 45) ? 'You used the diameter. The distance from the middle is the radius, 0.450 m.' : near(y, 22.5 * TAU, .012) ? 'No 2\u03c0 here. The 50.0 rad/s are radians already.' : near(y, 50 / .45, .012) ? 'You divided. Speed is radius times angular velocity.' : 'The sign says 22.5\u00a0m/s. Compare: 0.450 m times 50.0 rad/s.');
      } else if (big && T.big && !T.limit) { if (Math.abs(seen - 18) < .12) lab.hit('limit'); else no('The sign says ' + one(seen) + '\u00a0m/s. That is too ' + (seen > 18 ? 'fast' : 'slow') + '. It should say 18.0.'); }
    };
    return {
      controls: [
        { k: 'r', type: 'pick', name: 'Radius of the tires', def: '0.360', options: [['0.360', '0.360 m'], ['0.400', '0.400 m'], ['0.450', '0.450 m']] },
        { k: 'w', name: 'The wheels turn at', min: 0, max: 70, step: .5, def: 30, unit: 'rad/s', dec: 1 },
        { k: 'said', name: 'Your result', min: 0, max: 200, step: .1, jump: .5, def: 0, unit: 'm/s', dec: 1, typed: true },
        { k: 'go', type: 'button', name: 'Drive past the sign', main: true, press() { if (w() < 5) { lab.note('The car hardly moves. Let the wheels turn faster.', 'no'); return; } if (lab.v.r === '0.450' && lab.memo.t.fit && !lab.memo.t.big && same(w(), 50) && !(lab.v.said > 0)) { lab.note('Work it out first and type your result. Then drive past the sign.', 'no'); return; } seen = null; sign = 1; lab.note(''); } }],
      change(k) { if (k !== 'said') { seen = sign = null; lab.note(''); if (k === 'r') s = 0; } },
      meters: [{ name: 'Speedometer', val: () => one(dial()) + '\u00a0m/s' }, { name: 'Sign at the road', val: () => seen == null ? '?' : one(seen) + '\u00a0m/s' }, { name: 'One turn of a wheel', val: () => two(TAU * r()) + '\u00a0m' }],
      tasks: [
        { id: 'fit', ask: 'Keep the factory tires, with a radius of 0.360 m. Let the wheels turn at 50.0 rad/s and drive past the sign.', say: 'The speedometer and the sign both say 18.0 m/s. The speedometer measures how fast the wheels turn, and it multiplies by the radius of the factory tires.' },
        { id: 'big', ask: 'Put on the tires with a radius of 0.450 m. The wheels still turn at 50.0 rad/s. How fast is the car now? Work it out, type it in, and drive past the sign.', hint: 'The speed is the radius times the angular velocity.', say: '22.5 m/s, and the speedometer still says 18.0. Each turn of a bigger wheel covers more road, but the speedometer only counts the turning.' },
        { id: 'limit', ask: 'The speed limit is 18.0 m/s. Keep the big tires, and drive so that the sign says exactly 18.0. What does your speedometer say then?', hint: 'Which angular velocity gives 18.0 m/s with a radius of 0.450 m?', say: 'Only 14.4 m/s, with the wheels at 40.0 rad/s. With these tires the car is always 25% faster than its speedometer says. So a workshop has to tell the car about the new tires.' }],
      height: q => q < 600 ? 300 : 340,
      describe: () => 'A car seen from the side with tires of ' + lab.v.r + ' meters radius. The wheels turn at ' + one(w()) + ' radians per second. A spot of wet paint on the rear tire leaves a mark on the road every ' + two(TAU * r()) + ' meters. The speedometer says ' + one(dial()) + ' meters per second.' + (seen == null ? '' : ' The sign at the road says ' + one(seen) + '.'),
      tick(dt) { if (w() < .1) return false; s += v() * dt / SLOW * rate(); if (sign != null) { const Q = lab.view.w, before = sign; sign -= v() * dt / SLOW * rate() * scale(Q) / Q; const at = (rear(Q) + 3.5 * scale(Q)) / Q; if (before > at && sign <= at) read(); if (sign < -.2) sign = null; } return !L.calm() || sign != null; },
      draw(g, W, h) {
        const sm = W < 600, m = scale(W), y = h - (sm ? 56 : 64), x = rear(W), far = q => ((q % 1) + 1) % 1, C = TAU * r();
        g.fillStyle = D.fade(g, 0, 0, 0, y, ['#060814', '#121a34']); g.fillRect(0, 0, W, y); D.stars(g, W, y * .6, sm ? 24 : 60, 'tires'); const q = L.rng(23); for (let i = 0; i < 26; i++) { const tx = far((q() * 40 - s * .25) / 40) * (W + 120) - 60, th = 14 + q() * (sm ? 22 : 34); g.beginPath(); g.moveTo(tx - th * .5, y); g.quadraticCurveTo(tx, y - th * 1.7, tx + th * .5, y); g.fillStyle = 'rgba(24,38,56,.9)'; g.fill(); }
        g.fillStyle = '#23252f'; g.fillRect(0, y, W, h - y); D.line(g, 0, y, W, y, '#8b90a8', 1.8); for (let i = -1; i < W / m / 2 + 2; i++) { const px = (i * 2 - s % 2) * m; D.box(g, px, h - 9, m * .9, 3, 1, 'rgba(255,255,255,.16)'); }
        /* the marks of the paint: one for every turn of the wheel */
        const marks = []; for (let k = 0; (s % C + k * C) * m < x + 20; k++) if (s >= k * C + s % C - 1e-9) marks.push(x - (s % C + k * C) * m); marks.forEach(px => { D.box(g, px - 7, y + 2, 14, 5, 2.5, '#fff'); }); if (marks.length > 1) { const [b, a] = marks; D.line(g, a, y + 20, b, y + 20, D.c.gold, 1.6); [a, b].forEach(px => D.line(g, px, y + 14, px, y + 26, D.c.gold, 1.6)); } D.text(g, 'from mark to mark: one turn, ' + two(C) + ' m', 12, h - 20, { s: 13, b: 600, c: D.c.gold, halo: '#23252f' });
        if (sign != null) { const sx = sign * W, sy = y - (sm ? 2.5 : 2.15) * m - 12; D.line(g, sx, sy, sx, y, '#9aa0b8', 3.5); D.box(g, sx - 49, sy - 33, 98, 64, 6, '#f4f5fa', '#11131c', 2); if (sx > 48 && sx < W - 48) D.text(g, 'YOUR SPEED', sx, sy - 19, { a: 'center', s: 12.5, b: 800, c: '#11131c' }); D.box(g, sx - 38, sy - 7, 76, 31, 3, '#0b0c12'); if (sx > 38 && sx < W - 38) D.text(g, seen == null ? '- -' : one(seen), sx, sy + 10, { a: 'center', s: 22, b: 700, f: D.HEAD, c: '#ffb52e' }); }
        rover(g, x, y, m, r(), s / r(), true);
        /* the dashboard and what the sign said */
        const R = sm ? 34 : 42, dx = sm ? 48 : 76, dy = R + 12; D.dial(g, dx, dy, R, dial() / 36, { ticks: 6 }); D.text(g, one(dial()), dx, dy + R * .52, { a: 'center', s: sm ? 13 : 15, b: 700, c: '#fff' }); D.text(g, 'speedometer (m/s)', dx + R + 9, dy - (sm ? 9 : 10), { s: 13, c: '#dfe3f6' }); D.text(g, 'counts with 0.360 m', dx + R + 9, dy + 9, { s: 13, c: '#9aa0bc' });
        D.text(g, SLOW / rate() + ' times slower than real', W - 10, sm ? h - 38 : 20, { a: 'right', s: 12.5, c: '#9aa0bc', halo: sm ? '#23252f' : '#0a0e20' });
      }
    };
  };

  /* An arc as long as the radius */
  const radian = host => L.figure(host, {
    dark: true, height: w => w < 520 ? 178 : 200, label: 'A circle with a radius. An arc that is as long as the radius covers an angle of one radian, 57.3 degrees. The whole circle is 6.28 radians.', cap: 'One radian: the arc is as long as the radius. A full turn has room for 6.28 of them.',
    draw(g, w, h) {
      const R = h * .4, x = w * .5, y = h * .5, at = q => [x + Math.cos(q) * R, y - Math.sin(q) * R]; D.dot(g, x, y, R, '#161b34'); D.ring(g, x, y, R, 'rgba(170,185,255,.4)', 1.5); g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, 0, -1, true); g.closePath(); g.fillStyle = 'rgba(255,200,87,.2)'; g.fill();
      for (let i = 1; i <= 6; i++) D.line(g, x, y, ...at(i), i === 1 ? D.c.gold : 'rgba(170,185,255,.28)', i === 1 ? 3 : 1); D.line(g, x, y, ...at(0), D.c.gold, 3); g.beginPath(); g.arc(x, y, R, 0, -1, true); g.strokeStyle = D.c.beam; g.lineWidth = 5; g.stroke(); D.dot(g, x, y, 3.5, '#fff');
      D.text(g, 'arc', x + Math.cos(.5) * (R + 12), y - Math.sin(.5) * (R + 10), { s: 14, b: 650, c: D.c.beam }); D.text(g, 'radius', x + R * .52, y + 13, { a: 'center', s: 14, b: 650, c: D.c.gold, halo: '#161b34' }); D.text(g, '1 rad', x + R * .56, y - R * .24, { a: 'center', s: 14, b: 700, c: '#fff', halo: '#2a2a3c' });
    }
  });

  const MOVE = [['The tip of a ceiling fan blade', 'The fan', [.6, .75, .01], [10, 22, .5], 'the tip'], ['The tip of a wind turbine blade', 'The turbine', [40, 55, 1], [1.2, 1.6, .05], 'the tip'], ['The edge of a grinding wheel', 'The wheel', [.075, .1, .005], [300, 480, 10], 'the edge'], ['A wet towel in a spin dryer', 'The drum', [.2, .26, .01], [95, 140, 5], 'the towel'], ['A child on a merry-go-round', 'The merry-go-round', [1.2, 2.4, .1], [.5, 1.1, .1], 'the child'], ['The outer seat of a swing ride', 'The ride', [8, 12, .5], [.8, 1.1, .05], 'the seat']],
    RPM = [['The engine of a car', [650, 4200, 50]], ['The drum of a washing machine', [1000, 1400, 50]], ['A ceiling fan', [90, 210, 10]], ['A power drill', [500, 1500, 50]], ['The rotor of a helicopter', [250, 400, 10]], ['A record player', [45, 78, 33]]],
    ROLL = [['A bicycle wheel', [.33, .36, .005], [100, 600, 50], [200, 1500, 100]], ['A car tire', [.3, .36, .01], [200, 900, 50], [500, 3000, 250]], ['The big wheel of a wheelchair', [.28, .31, .005], [20, 90, 5], [40, 250, 10]], ['A wheel of a suitcase', [.03, .045, .005], [100, 500, 50], [20, 150, 10]]];

  L.stop({
    id: 'spin', n: 1, title: 'Same turn, different speed', why: 'Two children sit on a merry-go-round. Do they move equally fast?', secs: ['6.1'], min: 20,
    gist: 'All parts of a turning thing have the same angular velocity *\u03c9*. How fast a part moves depends on its distance from the middle: *v* = *r\u03c9*.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'A car drives at a steady speed. It covers 60 m in 4.0 s. How fast is it?', ans: 15, unit: 'm/s', traps: [[240, 'You multiplied. Speed is distance divided by time.'], [.0667, 'That is upside down. Divide the distance by the time.']], hint: 'How many meters does it cover in one second?', steps: ['*v* = 60 m / 4.0 s = 15 m/s'] } },

      { t: 'guess', ask: 'Two children sit on a merry-go-round, one near the middle and one at the edge. Which one moves faster?', a: 1, options: [
        { t: 'The one near the middle', say: 'It is the one at the edge. In the time of one turn it has a much longer path to cover.' },
        { t: 'The one at the edge', say: 'Yes. In the time of one turn it has a longer path to cover.' },
        { t: 'Both move equally fast', say: 'They do turn equally fast: the same angle in the same time. But the child at the edge has a longer path to cover in that time, so it moves faster.' }] },

      { t: 'lab', sim: 'disk', title: 'Light from a turning platform', nav: 'Two lamps', intro: 'Two lamps sit on a platform in a dark hall. A camera above keeps its shutter open for one second, so each lamp draws a trail of light. The turning speed is given in radians per second (rad/s). What a radian is, you will find out here.' },

      { t: 'text', title: 'One number for the whole platform', verdict: true, body: [
        '<p>All parts of the platform turn through the same angle in the same time. So one number is enough for all of them. In the experiment it was called the turning speed. Its real name is <b>angular velocity</b>, and its letter is the Greek *\u03c9* (\u201comega\u201d).</p><div class="eq">*\u03c9* = ' + F('\u0394*\u03b8*', '\u0394*t*') + ' <small>The angle \u0394*\u03b8* (\u201cdelta theta\u201d) divided by the time it takes. The unit is rad/s.</small></div>',
        radian,
        '<p>The <b>radian</b> makes the angle and the path fit together. An angle in radians is the arc divided by the radius. The edge of a full circle is 2\u03c0 times as long as the radius, so a full turn is 2\u03c0 = 6.28 rad. One radian is 360\u00b0 / 6.28 = 57.3\u00b0.</p>',
        '<div class="eq">*v* = *r\u03c9* <small>Speed is the distance from the middle times the angular velocity. This works only with *\u03c9* in rad/s.</small></div>',
        '<p>Workshops count turns per minute (<b>rpm</b>, revolutions per minute). One turn is 2\u03c0 rad and one minute is 60 s. So multiply by 2\u03c0 and divide by 60: 3,000 rpm is 314 rad/s.</p>'] },

      { t: 'sort', title: 'The same for all, or not?', ask: 'A wheel turns at a steady rate. Which of these are the same for every point of the wheel?', cats: ['The same everywhere', 'Greater farther out'], miss: 'Not that one. Think of the two lamps. What was equal for both?', items: [
        ['The angle it turns through in one second', 0, 'The wheel turns as one piece.'],
        ['The distance it covers in one second', 1, 'Farther out, the arc is longer.'],
        ['The time for one full turn', 0, 'All points are back at the same moment.'],
        ['The speed in meters per second', 1, 'It is the distance from the middle times the angular velocity.'],
        ['The number of turns in a minute', 0, 'It is another way to give the angular velocity.']] },

      { t: 'lab', sim: 'tires', title: 'The speedometer that is wrong', nav: 'Bigger tires', intro: 'When a wheel rolls without slipping, the car moves on by as much as the edge of the wheel turns. So the speed of the car is the radius of the tire times its angular velocity. Somebody puts bigger tires on this car. A spot of wet paint on the rear tire marks the road once in every turn.' },

      { t: 'example', title: 'How fast is the tip of the blade?', ask: 'The blades of a wind turbine are 52.0 m long. They make 14.0 turns per minute (14.0 rpm). How fast does the tip of a blade move?', steps: [
        ['Change the turns into radians. One turn is 2\u03c0 rad, and one minute is 60 s.', '*\u03c9* = 14.0 \u00d7 2\u03c0 / 60 = 1.466 rad/s'],
        ['Multiply by the distance from the middle.', '*v* = *r\u03c9* = 52.0 m \u00d7 1.466 rad/s = 76.2 m/s'],
        ['Does it make sense? That is about 170 mi/h. From far away the blades look slow, because you see the angle and not the meters.', ''],
        ['A point halfway along the blade has the same angular velocity, and half the speed.', '*v* = 26.0 m \u00d7 1.466 rad/s = 38.1 m/s']] },

      { t: 'faded', ask: 'A bicycle wheel has a radius of 0.340 m. It makes 150 turns per minute (150 rpm) and does not slip.', lines: [
        { line: 'Its angular velocity:', ans: 150 * TAU / 60, unit: 'rad/s', traps: [[2.5, 'That is the number of turns in one second. Each turn is 2\u03c0 rad.'], [150 * TAU, 'That is the angle of a whole minute. Divide by 60 s.'], [900, 'That is in degrees per second. One turn is 2\u03c0 rad.']], hint: 'Multiply the turns by 2\u03c0, then divide by 60 s.', steps: ['*\u03c9* = 150 \u00d7 2\u03c0 / 60 = 15.7 rad/s'] },
        { line: 'The speed of the bicycle:', ans: .34 * 150 * TAU / 60, unit: 'm/s', traps: [[150 * TAU / 60 / .34, 'You divided. Multiply the radius by the angular velocity.'], [.68 * 150 * TAU / 60, 'You used the diameter. Take the radius, 0.340 m.'], [.85, 'It looks as if you used turns per second. *v* = *r\u03c9* needs radians per second.']], hint: 'Radius times angular velocity.', steps: ['*v* = 0.340 m \u00d7 15.7 rad/s = 5.34 m/s'] },
        { line: 'How far it rolls in 10.0 s:', ans: 3.4 * 150 * TAU / 60, unit: 'm', traps: [[.034 * 150 * TAU / 60, 'You divided. In each second it covers 5.34 m.'], [150 * TAU / 6, 'That is the angle in radians. Multiply it by the radius.']], hint: 'It covers 5.34 m in every second.', steps: ['5.34 m/s \u00d7 10.0 s = 53.4 m'] }] },

      { t: 'practice', make: U.clean((r, k) => {
        if (k % 3 === 0) { const [a, t, R, W, it] = r.pick(MOVE), q = r.step(...R), w = r.step(...W), v = q * w; return { ask: a + ' is ' + L.num(q) + ' m from the middle. ' + t + ' turns at ' + L.num(w) + ' rad/s. How fast does ' + it + ' move?', ans: v, unit: 'm/s', traps: [[w / q, 'You divided. Farther from the middle means faster, so multiply.'], [q / w, 'You divided. Multiply the distance from the middle by the angular velocity.'], [TAU * v, 'No 2\u03c0 here. The angular velocity is already in radians.'], [v * w, 'You used the angular velocity twice. It is *v* = *r\u03c9*.']], hint: 'The speed is the distance from the middle times the angular velocity.', steps: ['*v* = *r\u03c9*', '*v* = ' + L.num(q) + ' m \u00d7 ' + L.num(w) + ' rad/s = ' + L.num(v) + ' m/s'] }; }
        if (k % 3 === 1) {
          const [a, N] = r.pick(RPM), n = r.step(...N), w = n * TAU / 60; if (r() < .6) return { ask: a + ' turns at ' + L.num(n) + ' rpm (turns per minute). What is its angular velocity in rad/s?', ans: w, unit: 'rad/s', traps: [[n / 60, 'That is the number of turns per second. Each turn is 2\u03c0 rad.'], [n * TAU, 'That is the angle of a whole minute. Divide by 60 s.'], [n * 6, 'That is in degrees per second. One turn is 2\u03c0 rad.'], [n * 60 / TAU, 'The fraction is upside down. Multiply by 2\u03c0 and divide by 60.'], [n * Math.PI / 60, 'You took only \u03c0 for one turn. A full turn is 2\u03c0 rad.']], hint: 'One turn is 2\u03c0 rad, and one minute is 60 s.', steps: ['*\u03c9* = ' + L.num(n) + ' \u00d7 2\u03c0 / 60 = ' + L.num(w) + ' rad/s'] };
          const q = +w.toPrecision(3), m = q * 60 / TAU; return { ask: a + ' has an angular velocity of ' + L.num(q) + ' rad/s. How many turns per minute (rpm) is that?', ans: m, unit: 'rpm', traps: [[q / TAU, 'That is the number of turns per second. A minute has 60 of them.'], [q * 60, 'That is the angle of a minute in radians. One turn is 2\u03c0 rad.'], [q * TAU / 60, 'The fraction is upside down. Here you go from radians to turns, and from seconds to a minute.'], [q * 60 / Math.PI, 'You took only \u03c0 for one turn. A full turn is 2\u03c0 rad.']], hint: 'First find the angle of one minute. Then see how often 2\u03c0 rad fits into it.', steps: ['In one minute: ' + L.num(q) + ' \u00d7 60 = ' + L.num(q * 60, 4) + ' rad', L.num(q * 60, 4) + ' / (2\u03c0) = ' + L.num(m) + ' turns'] };
        }
        const [a, R, N, X] = r.pick(ROLL), q = r.step(...R); if (r() < .6) { const n = r.step(...N), d = TAU * q * n; return { ask: a + ' has a radius of ' + L.num(q) + ' m. It rolls without slipping and makes ' + n + ' full turns. How far does it roll?', ans: d, unit: 'm', traps: [[d / 2, 'You took \u03c0 times the radius for one turn. The edge of a circle is 2\u03c0 times the radius.'], [q * n, 'That would be one radius for each turn. One turn is 2\u03c0 radii.'], [TAU * q, 'That is only one turn.'], [n / TAU / q, 'You divided. Each turn adds more distance, so multiply.']], hint: 'In one turn it rolls 2\u03c0 times its radius.', steps: ['one turn: 2\u03c0 \u00d7 ' + L.num(q) + ' m = ' + L.num(TAU * q, 5) + ' m', n + ' \u00d7 ' + L.num(TAU * q, 5) + ' m = ' + L.num(d) + ' m'] }; }
        const d = r.step(...X), n = d / TAU / q; return { ask: a + ' has a radius of ' + L.num(q) + ' m. It rolls ' + L.num(d) + ' m without slipping. How many times does it turn?', ans: n, unit: 'turns', traps: [[d / q, 'That is the angle in radians. One turn is 2\u03c0 rad.'], [2 * n, 'You took \u03c0 times the radius for one turn. The edge of a circle is 2\u03c0 times the radius.'], [d * TAU * q, 'You multiplied. How often does one turn fit into the distance?']], hint: 'How far does it roll in one turn? How often does this fit into the distance?', steps: ['one turn: 2\u03c0 \u00d7 ' + L.num(q) + ' m = ' + L.num(TAU * q, 5) + ' m', L.num(d) + ' m / ' + L.num(TAU * q, 5) + ' m = ' + L.num(n) + ' turns'] };
      }) },

      { t: 'check', qs: [
        { ask: 'The minute hand of a big clock turns. Compare its tip with a point halfway along the hand.', a: 0, options: [['Both have the same angular velocity, but the tip moves faster.', 'Right. Both go around once in an hour, and the tip has the longer path.'], ['The tip has the greater angular velocity.', 'Both turn through the same angle in the same time. What is different is the path.'], ['Both move equally fast, because they are on the same hand.', 'They turn together. But which one draws the bigger circle in an hour?']] },
        { ask: 'A wheel rolls without slipping and turns through exactly one radian. How far does it get?', a: 1, options: [['One full turn of its edge', 'That would be 2\u03c0 radians, about six times as much.'], ['As far as its radius', 'Right. One radian is the angle whose arc is as long as the radius.'], ['As far as its diameter', 'That would take two radians.']] },
        { ask: 'You put <b>smaller</b> tires on a car. The speedometer still counts with the old radius. What does it show?', a: 2, options: [['Less than the real speed', 'Small wheels have to turn faster to keep up. What does the speedometer count?'], ['The real speed', 'It only knows how fast the wheels turn. Do small wheels turn as fast as big ones at the same speed?'], ['More than the real speed', 'Right. Small wheels turn faster at the same speed, and the speedometer counts the turning.']] },
        { ask: 'A belt runs around a small pulley and a big one without slipping. Which pulley has the greater angular velocity?', a: 0, options: [['The small one', 'Right. The belt moves both edges equally fast. With a smaller *r*, the same *v* = *r\u03c9* needs a greater *\u03c9*.'], ['The big one', 'Its edge moves as fast as the belt, but it is a long path around. Does it take more time or less for one turn?'], ['Both have the same', 'That holds for two points on one wheel. Here the belt gives both edges the same speed, not the same angle.']] }] },

      { t: 'book', secs: ['6.1'], look: ['How the book defines the angle in radians, with an arc and a radius.', 'The table with degrees and radians.', 'What it says about a car tire: how the speed of the car and the turning of the tire belong together.'], q: { ask: 'A car tire has a radius of 0.300 m. It turns at 50.0 rad/s without slipping. How fast is the car?', ans: 15, unit: 'm/s', traps: [[50 / .3, 'You divided. Multiply the radius by the angular velocity.'], [.006, 'That is upside down. Multiply the radius by the angular velocity.'], [30, 'You used the diameter. The question gives the radius.'], [15 * TAU, 'No 2\u03c0 here. The 50.0 rad/s are already in radians.']], hint: 'Use *v* = *r\u03c9*.', steps: ['*v* = *r\u03c9* = 0.300 m \u00d7 50.0 rad/s = 15.0 m/s'] } },

      { t: 'tell', ask: 'Two children ride on the same merry-go-round, one near the middle and one at the edge. One of them says: \u201cWe turn together, so we are equally fast.\u201d What is right about this, and what is wrong?', model: 'They do turn together: both go through the same angle in the same time, so their angular velocity is the same. But the child at the edge has a longer arc to cover in this time. So it moves faster in meters per second. Twice as far from the middle means twice the speed.', points: ['Right: both have the same angular velocity.', 'Wrong: the child at the edge covers a longer path in the same time.', 'The speed is the distance from the middle times the angular velocity.'] }
    ]
  });
})();
