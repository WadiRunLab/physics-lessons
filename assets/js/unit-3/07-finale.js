/* The finale. Thrust against weight on the Moon: first on paper, then by hand. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u3, M = 7000, G = U.MOON, W = M * G, TOP = 30000, BRAKE = TOP / M - G;

  /* ---------- the Moon, the lander above it, and its forces ----------
     o: H height in meters, far the greatest height, T thrust, v velocity (up is plus), t time, stand (it has landed), tilt */
  const CRATERS = []; [[1.2, 3.4, 40], [4, 11, 150], [12, 34, 560]].forEach(([a, b, far], j) => { for (let i = 0; i < 26; i++) CRATERS.push([(U.dust(i * 3 + j * 97) * 2 - 1) * far, U.dust(i * 5 + j * 61 + 7), a + (b - a) * U.dust(i * 7 + j * 31)]); });
  const scene = (g, w, h, o) => {
    const y = h - 34, big = Math.max(58, Math.min(92, h * .24)), up = y - big - 42, S = up * (o.far + 25) / o.far / (o.H + 25), s = Math.max(17.5, 4.4 * S), cx = w * .5, ly = y + 8 - o.H * S, mid = ly - s * .8, len = F => Math.min(big, F * big / TOP);
    D.stars(g, w, y, Math.round(w / 5), 'moonsky'); D.planet(g, w * .87, h * .15, Math.max(11, h * .05), 'earth');
    /* hills far away, then the ground with its craters; they grow as the lander comes down */
    [[.013, 15, '#585c72', 2], [.024, 8, '#73778d', 5]].forEach(([k, a, c, p]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y + 4); for (let i = 0; i <= w + 8; i += 8) g.lineTo(i, y - a * (.55 + .45 * Math.sin(i * k + p) * Math.sin(i * k * 2.7 + 1))); g.lineTo(w + 8, y + 4); g.fill(); });
    g.fillStyle = D.fade(g, 0, y, 0, h, ['#b4b8c8', '#83879b', '#5a5e74']); g.fillRect(0, y, w, h - y); g.save(); g.beginPath(); g.rect(0, y, w, h - y); g.clip();
    CRATERS.forEach(([x, v, r]) => { const q = r * S * (.7 + .6 * v), px = cx + x * S, py = y + 4 + v * (h - y); if (q < .9 || px + q < 0 || px - q > w || Math.abs(x) < 14 + r) return; g.beginPath(); g.ellipse(px, py, q, Math.max(.8, q * .2), 0, 0, D.TAU); g.fillStyle = 'rgba(34,36,54,.42)'; g.fill(); g.beginPath(); g.ellipse(px + q * .1, py + q * .06, q * .86, Math.max(.6, q * .14), 0, 0, D.TAU); g.fillStyle = 'rgba(232,235,245,.3)'; g.fill(); });
    const pr = 11 * S; g.beginPath(); g.ellipse(cx, y + 8, pr, Math.max(2.4, pr * .085), 0, 0, D.TAU); g.fillStyle = 'rgba(60,64,84,.55)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, Math.min(2.4, S * .3)); g.stroke(); g.restore(); [-1, 1].forEach(k => { D.glow(g, cx + k * pr, y + 7, 9, [125, 240, 176], .8); D.dot(g, cx + k * pr, y + 7, 2, '#d6ffe6'); });
    /* a small Moon base far enough away */
    [[47, 6], [58, 4]].forEach(([x, r]) => { const px = cx + x * S, q = r * S; if (px - q > w || q < 2) return; g.beginPath(); g.arc(px, y + 3, q, Math.PI, 0); g.closePath(); g.fillStyle = D.fade(g, px - q, 0, px + q, 0, ['#f1f3fa', '#b8bdcf', '#6a6f88']); g.fill(); [-.45, 0, .45].forEach(k => D.dot(g, px + k * q, y + 3 - q * .42, Math.max(.8, q * .11), '#ffd98a')); if (r > 5) { D.line(g, px, y + 3 - q, px, y + 3 - q * 1.7, '#c4c9da', 1.4); D.dot(g, px, y + 3 - q * 1.7, 1.6, '#ff8f8f'); } });
    if (1.9 * S > 6) D.person(g, cx - 15.5 * S, y + 7, 1.9 * S, { arms: o.stand && !o.tilt ? [-20, 160 + (L.calm() ? 0 : 18 * Math.sin(o.t * 7))] : [-10, 12], c: '#eef1fa' });
    /* dust: without air it flies off flat and straight */
    U.blow(g, cx, y + 8, s, S, o.fire ? Math.max(0, 1 - o.H / 16) * Math.min(1, o.T / 14000) : 0, o.t);
    if (o.fire && o.H * S < s) D.glow(g, cx, y + 8, s * (.5 + o.T / TOP), [170, 205, 255], .5 * (1 - o.H * S / s)); g.save(); g.beginPath(); g.rect(0, 0, w, y + 13); g.clip(); g.translate(cx, ly); if (o.tilt) g.rotate(o.tilt); if (o.H < 40) { g.save(); g.globalAlpha = .5 * (1 - o.H / 40); g.beginPath(); g.ellipse(s * .5, y + 9 - ly, s * 1.15, 3.4, 0, 0, D.TAU); g.fillStyle = '#1c1e2c'; g.fill(); g.restore(); } U.lander(g, 0, 0, s, { flame: o.fire ? Math.min(1, o.T / TOP) : 0, t: o.t }); g.restore();
    /* the dot stands for the lander, as in stop 6 */
    const dx = cx + 1.08 * s + (w < 195 ? 29 : 22), word = (t, x, q, c) => D.text(g, t, x, q, { a: 'center', s: 13, b: 650, c, halo: '#05060c' }), lift = o.stand ? W : o.T; if (lift > 200) { D.arrow(g, dx, mid - 4, dx, mid - 4 - Math.max(9, len(lift)), D.c.force, 4.6); } if (lift > 200) word(o.stand ? 'support' : 'thrust', dx, mid - 15 - Math.max(9, len(lift)), D.c.force); D.arrow(g, dx, mid + 4, dx, mid + 4 + len(W), D.c.force, 4.6); word('weight', dx, mid + 15 + len(W), D.c.force); D.dot(g, dx, mid, 5, '#fff');
    let low = 0; if (Math.abs(o.v) > .15 && !o.stand) { const vx = cx - 1.08 * s - 18, l = Math.min(52, Math.max(7, Math.abs(o.v) * 2.3)), k = o.v > 0 ? -1 : 1; low = mid + l + 24 > h ? mid - 12 : mid + k * (l + 11); D.arrow(g, vx, mid, vx, mid + k * l, D.c.vel, 3.4); word('velocity', Math.max(31, vx), low, D.c.vel); }
    /* far up it would be too small to see, so it is drawn larger than the ground below it; the note goes before the word velocity comes down to it */
    const tall = Math.min(1, (s - 4.4 * S) / 3, (y - 40 - low) / 8); if (tall > .2) { g.save(); g.globalAlpha = tall; D.text(g, 'lander enlarged', 11, y - 25, { s: 12.5, c: D.c.soft, halo: '#000' }); g.restore(); }
  };

  /* ---------- first on paper ---------- */
  const JOBS = { hover: { name: 'Hover', H: 60, v: 0, want: W, sec: 6, yr: [-10, 10], yt: [-10, -5, 0, 5, 10], xt: [0, 2, 4, 6] }, sink: { name: 'Sink steadily', H: 60, v: -5, want: W, sec: 6, yr: [-10, 10], yt: [-10, -5, 0, 5, 10], xt: [0, 2, 4, 6] }, brake: { name: 'Brake', H: 100, v: -20, want: M * (G + 2), sec: 12, yr: [-30, 10], yt: [-30, -20, -10, 0, 10], xt: [0, 4, 8, 12] } };
  const EARTH = 'It looks as if you used 9.80 m/s^{2}. That is *g* on Earth. Here it is 1.62 m/s^{2}.', SLIPS = {
    hover: [[M * U.G, EARTH], [M, '7,000 is the mass in kilograms. The weight is a force: multiply the mass by *g*.'], [M / G, 'It looks as if you divided. The weight is mass times *g*.']],
    sink: [[M * U.G, EARTH], [M, '7,000 is the mass in kilograms. The weight is a force: multiply the mass by *g*.'], [M * 5, 'It looks as if you multiplied the mass by the speed. A force changes a speed. Here nothing should change.'], [M * (G + 5), 'The 5 m/s is a speed, not an acceleration. The speed should stay the same, so how big is the acceleration?']],
    brake: [[M * 2, '14,000 N is the net force you need. The engine has to carry the weight on top of that.'], [M * (2 - G), 'It looks as if you subtracted the weight. The engine has to carry it, so add it.'], [M * (U.G + 2), EARTH], [W, 'This thrust only carries the weight, so the lander keeps its speed.'], [M * (G + 4), 'It looks as if you forgot the 2 in *v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*.'], [M * 4, 'It looks as if you forgot the 2 in *v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*. The engine also has to carry the weight.'], [M * (G + .2), '20 divided by 100 is not the acceleration. Use *v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*.']] };
  L.sims.plan = lab => {
    let on = false, H = 60, v = 0, t = 0, trace = [], over = ''; const J = () => JOBS[lab.v.job], T = () => lab.v.T, zero = () => { on = false; over = ''; H = J().H; v = J().v; t = 0; trace = [[0, v]]; };
    const end = how => {
      on = false; over = how; const j = lab.v.job, good = Math.abs(T() / J().want - 1) < .02, slip = (SLIPS[j].find(q => Math.abs(T() / q[0] - 1) < .012) || [])[1], sp = Math.abs(v), tip = slip ? ' ' + slip : '';
      if (good) { lab.note(j === 'hover' ? 'It stays where it is.' : j === 'sink' ? 'It keeps sinking at 5 m/s.' : how === 'ground' ? sp > 2 ? 'Close enough, so it counts. But it still touches the ground at ' + U.fix(sp, 1) + ' m/s. With the exact thrust it stops just above the ground.' : 'It touches the ground at only ' + U.fix(sp, 1) + ' m/s. That is close enough.' : H < .15 ? 'It comes to rest just above the ground.' : 'It comes to rest ' + U.fix(H, 1) + ' m above the ground. That is close enough.', 'ok'); lab.hit(j); return; }
      if (j === 'brake') lab.note((how === 'ground' ? 'It hits the ground at ' + U.fix(sp, sp < 10 ? 1 : 0) + ' m/s. You need more thrust.' + (T() ? '' : ' Did you get a negative number? Up is plus, so \u0394*x* is \u2212100 m, and the acceleration comes out positive.') : 'It comes to rest ' + U.fix(H, H < 10 ? 1 : 0) + ' m above the ground. That is too early, so you need less thrust.') + tip, 'no');
      else lab.note((T() < W ? 'It sinks faster and faster. Your thrust is smaller than the weight.' : (j === 'hover' ? 'It rises faster and faster.' : 'It slows down and then rises.') + ' Your thrust is bigger than the weight.') + tip, 'no');
    };
    return {
      controls: [{ k: 'job', type: 'pick', name: 'What should the lander do?', def: 'hover', options: Object.entries(JOBS).map(([k, q]) => [k, q.name]) }, { k: 'T', name: 'Thrust', min: 0, max: 90000, step: 10, jump: 100, def: 5000, unit: 'N', dec: 0, typed: true }, { k: 'go', type: 'button', name: 'Test it', main: true, press: () => { zero(); lab.note(''); on = true; } }],
      change(k, byHand) { if (k === 'job' || k === 'T') { zero(); if (k === 'job') { lab.note(''); if (byHand) lab.set('T', 5000); /* or the answer of the last job would solve the next one with a click */ } } },
      meters: [{ name: 'Height', val: () => U.fix(H, H < 10 ? 1 : 0) + '\u00a0m' }, { name: 'Velocity', val: () => U.sign(v, 1) + '\u00a0m/s' }, { name: 'Time', val: () => U.fix(t, 1) + '\u00a0s' }],
      tasks: [
        { id: 'hover', ask: 'Hover: the lander should stay at rest, 60 m above the ground. Its mass is 7,000 kg, and on the Moon *g* is 1.62 m/s^{2}. How much thrust does it need?', hint: 'It stays at rest, so the net force is zero. How big is its weight on the Moon?', say: 'Thrust and weight cancel: 7,000 kg \u00d7 1.62 m/s^{2} = 11,340 N.' },
        { id: 'sink', ask: 'Sink steadily: it already sinks at 5 m/s, and this speed should not change. How much thrust now?', hint: 'What does Newton\u2019s first law say about a steady speed?', say: 'The same thrust as before. A steady speed needs no net force either.' },
        { id: 'brake', ask: 'Brake: it sinks at 20 m/s, 100 m above the ground. Which thrust brings it to rest just above the ground?', hint: 'First find the acceleration with *v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*. Up is plus, so \u0394*x* is \u2212100 m. The acceleration tells you the net force. Then remember that the engine also has to carry the weight.', say: '25,340 N: 14,000 N to brake, and 11,340 N to carry the weight.' }],
      height: w => w < 600 ? 320 : 340,
      describe: () => 'A lander of 7,000 kilograms above the Moon, ' + U.fix(H) + ' meters high, with a velocity of ' + U.sign(v, 1) + ' meters per second. Thrust ' + U.fix(T()) + ' newtons up, weight down. A graph shows the velocity over time.',
      tick(dt) {
        if (!on) return false; const a = T() / M - G; for (let r = dt; r > 1e-9 && on; r -= .01) { const q = Math.min(.01, r); t += q; H += v * q + a * q * q / 2; v += a * q; if (H <= 0) { H = 0; end('ground'); } else if (lab.v.job === 'brake' && v >= 0) { v = 0; end('rest'); } else if (lab.v.job !== 'brake' && (t >= J().sec || H > 170)) end('time'); } trace.push([t, v]); return on;
      },
      draw(g, w, h) {
        if (!trace.length) zero(); const sm = w < 600, sw = Math.round(w * (sm ? .56 : .6)), j = J(); g.save(); g.beginPath(); g.rect(0, 0, sw, h); g.clip(); scene(g, sw, h, { H, v, t, T: T(), far: 110, fire: T() > 0 && over !== 'ground', stand: false, tilt: over === 'ground' && v < -4.5 ? -.09 : 0 }); g.restore();
        g.fillStyle = '#0a0b14'; g.fillRect(sw, 0, w - sw, h); D.line(g, sw, 0, sw, h, '#2b2e42', 1.5); const a = D.axes(g, { x: sw + 44, y: 30, w: w - sw - 58, h: h - 72, xr: [0, j.sec], yr: j.yr, xt: j.xt, yt: j.yt, xl: 'time (s)', yl: 'velocity (m/s)', yo: 36, s: 12.5, fy: q => U.fix(q) });
        D.line(g, a.X(0), a.Y(0), a.X(j.sec), a.Y(0), 'rgba(255,255,255,.4)', 1.2); if (lab.v.job !== 'brake') { D.line(g, a.X(0), a.Y(j.v), a.X(j.sec), a.Y(j.v), D.c.mint, 1.6, [5, 5]); D.text(g, 'the goal', a.X(j.sec) - 2, a.Y(j.v) - 11, { a: 'right', s: 13, c: D.c.mint, halo: '#0a0b14' }); }
        g.save(); g.beginPath(); g.rect(a.X(0) - 4, a.Y(j.yr[1]) - 4, a.X(j.sec) - a.X(0) + 10, a.Y(j.yr[0]) - a.Y(j.yr[1]) + 8); g.clip(); if (trace.length > 1) D.path(g, trace.map(q => [a.X(q[0]), a.Y(q[1])]), D.c.vel, 3); D.glow(g, a.X(t), a.Y(v), 12, [111, 227, 255], .8); D.dot(g, a.X(t), a.Y(v), 4.4, '#fff'); g.restore();
      }
    };
  };

  /* ---------- by hand ---------- */
  const TANK = 700000, SOFT = 2, gentle = s => s < 0 || +U.fix(s, 1) <= SOFT; /* what counts is the speed that the display shows */
  L.sims.fly = lab => {
    let st = 'ready', H = 250, v = -15, used = 0, t = 0, seen = 0, trail = [[15, 250]], tilt = 0, said = '', hit = 0; const fuel = () => Math.max(0, 100 * (1 - used / TANK)), down = () => st === 'down' || st === 'crash';
    const name = s => { const b = lab.ctl && lab.ctl.go && lab.ctl.go.b; if (b) b.textContent = s; }, tell = (k, s) => { if (said !== k) { said = k; lab.note(s); } }, go = s => { st = s; seen = 0; name({ ready: 'Start', fly: 'Pause', pause: 'Go on' }[s] || 'Fly again'); lab.wake(); };
    const press = () => { if (st === 'fly') return go('pause'); if (st !== 'pause') { if (down()) { H = 250; v = -15; used = 0; t = 0; tilt = 0; trail = [[15, 250]]; lab.set('T', W); } said = ''; lab.note(''); } go('fly'); };
    const land = () => {
      const sp = -v, f = fuel(), m = lab.memo; H = 0; v = 0; hit = sp; trail.push([sp, 0]); m.tries = (m.tries || 0) + 1; go(gentle(sp) ? 'down' : 'crash'); lab.set('T', 0);
      if (!gentle(sp)) { tilt = sp > 12 ? -.17 : sp > 5 ? -.1 : -.05; lab.save(); return lab.note('Too fast: ' + U.fix(sp, 1) + ' m/s. Up to 2 m/s is soft. Fly again.', 'no'); }
      if (!m.best || f > m.best.f) m.best = { v: +sp.toFixed(2), f: Math.round(f), n: m.tries }; lab.save(); lab.note('Touchdown at ' + U.fix(sp, 1) + ' m/s, with ' + U.fix(f) + '% of the fuel left.', 'ok'); lab.hit('land'); if (Math.round(f) >= 40) lab.hit('fuel');
    };
    const put = F => () => { if (!down()) lab.set('T', F, true); };
    return {
      controls: [
        { k: 'go', type: 'button', name: 'Start', main: true, press }, { k: 'off', type: 'button', name: 'Engine off', press: put(0) }, { k: 'hold', type: 'button', name: 'Carry the weight', press: put(W) }, { k: 'full', type: 'button', name: 'Full thrust', press: put(TOP) },
        { k: 'T', name: 'Thrust', min: 0, max: TOP, step: 500, jump: 1000, def: W, unit: 'N', dec: 0, show: q => U.fix(q) + ' N' }],
      change(k, byHand) { if (k === 'T' && byHand && down()) lab.set('T', 0); },
      meters: [{ name: 'Height', val: () => U.fix(H, H < 10 ? 1 : 0) + '\u00a0m' }, { name: 'Velocity', val: () => U.sign(v, 1) + '\u00a0m/s' }, { name: 'Net force', val: () => U.sign(down() ? 0 : lab.v.T - W, 0) + '\u00a0N' }, { name: 'Fuel', val: () => U.fix(fuel()) + '%' }],
      tasks: [
        { id: 'land', ask: 'Land softly. Touch down at 2 m/s or slower.', hint: 'Carry the weight, and the speed stays the same. At about 60 m, give full thrust until you sink at only 1 or 2 m/s. Then carry the weight again.', say: 'A soft landing. More thrust than weight slows the lander down, and equal thrust keeps its speed.' },
        { id: 'fuel', ask: 'Land softly again, now with at least 40% of the fuel left.', hint: 'Stay fast for a long time and brake late. But start before your dot reaches the red zone.', say: 'Well flown. A shorter flight burns less fuel just to carry the weight.' }],
      height: w => w < 600 ? 320 : 350,
      describe: () => ({ ready: 'The lander is ready.', fly: 'The lander is flying.', pause: 'The flight is paused.', down: 'The lander stands softly on the Moon.', crash: 'The lander came down too fast.' })[st] + ' Height ' + U.fix(H) + ' meters, velocity ' + U.sign(v, 1) + ' meters per second, thrust ' + U.fix(lab.v.T) + ' newtons, fuel ' + U.fix(fuel()) + ' percent.',
      tick(dt) {
        const now = performance.now(), away = st === 'fly' && seen && now - seen > 1200; seen = now; if (away) { lab.note('Paused while you were away.'); go('pause'); return false; } if (st !== 'fly') { if (st === 'down' && !L.calm()) { t += dt; return true; } return false; }
        for (let r = dt; r > 1e-9 && st === 'fly'; r -= .01) { const q = Math.min(.01, r); if (used >= TANK && lab.v.T) { lab.set('T', 0); tell('dry', 'The fuel is used up. Now only the Moon pulls.'); } const a = lab.v.T / M - G; t += q; used += lab.v.T * q; H += v * q + a * q * q / 2; v += a * q; if (H <= 0) land(); }
        if (st === 'fly') { if (v > .6) tell('up', 'You are rising again. Give less thrust than the weight.'); else if (said === 'up' && v < 0) { said = ''; lab.note(''); } if (used >= TANK && lab.v.T) lab.set('T', 0); const q = trail[trail.length - 1]; if (Math.abs(q[0] + v) > .15 || Math.abs(q[1] - H) > .8) trail.push([-v, H]); } return true;
      },
      draw(g, w, h) {
        const sm = w < 600, sw = Math.round(w * (sm ? .58 : .62)), T = down() ? 0 : lab.v.T; g.save(); g.beginPath(); g.rect(0, 0, sw, h); g.clip(); scene(g, sw, h, { H, v, t, T, far: 250, fire: T > 0, stand: down(), tilt });
        /* height, speed and fuel, large enough to read while flying */
        const sp = -v, soft = gentle(sp); if (!down()) D.text(g, U.fix(H, H < 10 ? 1 : 0) + ' m', 11, 20, { s: 17, b: 700, c: '#fff', halo: '#000' }); else D.text(g, st === 'down' ? 'soft landing' : 'too fast', 11, 20, { s: 17, b: 700, c: st === 'down' ? D.c.mint : '#ffd98a', halo: '#000' }); if (down()) D.text(g, U.fix(hit, 1) + ' m/s', 11, 42, { s: 15, b: 650, c: '#fff', halo: '#000' }); else D.text(g, U.fix(Math.abs(v), 1) + ' m/s ' + (v > .05 ? 'up' : 'down'), 11, 42, { s: 15, b: 650, c: soft && v <= .05 ? D.c.mint : '#ffd98a', halo: '#000' }); const f = fuel(), fw = Math.min(120, sw * .36); D.box(g, 8, h - 25, fw + 52, 19, 9, 'rgba(8,9,18,.82)'); D.text(g, 'fuel', 16, h - 15, { s: 12.5, b: 600, c: '#fff' }); D.box(g, 46, h - 19, fw, 7, 3.5, '#2f3348'); if (f > .5) D.box(g, 46, h - 19, fw * f / 100, 7, 3.5, f < 15 ? '#ff7a86' : D.c.mint); D.line(g, 46 + fw * .4, h - 22, 46 + fw * .4, h - 9, '#fff', 1.4);
        if (st === 'ready') D.text(g, 'press Start', sw / 2, h * .66, { a: 'center', s: 14, b: 600, c: '#fff', halo: '#000' }); if (st === 'pause') { D.box(g, fw + 65, h - 25, 53, 19, 9, 'rgba(8,9,18,.82)'); D.text(g, 'paused', fw + 91.5, h - 15, { a: 'center', s: 12.5, b: 650, c: '#fff' }); } g.restore();
        /* height against speed, with the zone where even full thrust comes too late. A free fall from the start ends at 32 m/s, so the axis goes to 35. */
        g.fillStyle = '#0a0b14'; g.fillRect(sw, 0, w - sw, h); D.line(g, sw, 0, sw, h, '#2b2e42', 1.5); const VX = 35, a = D.axes(g, { x: sw + 42, y: 30, w: w - sw - 56, h: h - 72, xr: [0, VX], yr: [0, 270], xt: [0, 10, 20, 30], yt: [0, 50, 100, 150, 200, 250], xl: sm ? 'down (m/s)' : 'speed down (m/s)', yl: 'height (m)', yo: 34, s: 12.5 }), zone = Array.from({ length: VX + 1 }, (_, q) => [a.X(q), a.Y(q * q / 2 / BRAKE)]);
        g.save(); g.beginPath(); g.rect(a.X(0), a.Y(270), a.X(VX) - a.X(0) + 1, a.Y(0) - a.Y(270)); g.clip(); g.beginPath(); g.moveTo(a.X(0), a.Y(0)); zone.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(a.X(VX), a.Y(0)); g.closePath(); g.fillStyle = 'rgba(255,90,106,.26)'; g.fill(); D.path(g, zone, '#ff7a86', 1.8); g.restore(); ['too late', 'to brake'].forEach((q, i) => D.text(g, q, a.X(VX) - 3, a.Y(43) + i * 15, { a: 'right', s: 13, b: 600, c: '#ffc2c8', halo: '#2a0d14' }));
        /* the way so far may leave the graph, the dot stays at its edge */
        g.save(); g.beginPath(); g.rect(a.X(0) - 6, a.Y(270) - 6, a.X(VX) - a.X(0) + 12, a.Y(0) - a.Y(270) + 12); g.clip(); const now = down() ? trail[trail.length - 1] : [-v, H], p = trail.concat([now]).map(q => [a.X(q[0]), a.Y(q[1])]), here = [a.X(Math.max(0, Math.min(VX, now[0]))), a.Y(Math.min(270, now[1]))]; if (trail.length > 1) D.path(g, p, D.c.vel, 2.6); D.line(g, a.X(0), a.Y(0), a.X(SOFT), a.Y(0), D.c.mint, 5); D.glow(g, here[0], here[1], 12, [111, 227, 255], .8); D.dot(g, here[0], here[1], 4.6, '#fff'); g.restore();
      }
    };
  };

  L.stop({
    id: 'finale', last: true, title: 'Land on the Moon', why: 'You have 7,000 kilograms to bring down, and fuel for about a minute. First you calculate, then you fly.', min: 35,
    gist: 'The net force decides how a velocity changes. If you can name the forces and add them up, you can land on the Moon.',
    blocks: [
      { t: 'lab', sim: 'plan', title: 'First on paper', nav: 'First on paper', intro: 'Before you fly, you work out the <b>thrust</b>, the push of the engine, for three jobs. Draw the lander as a dot with its two forces, calculate, type your number, and test it. Up is plus.' },

      { t: 'lab', sim: 'fly', title: 'Now fly it yourself', nav: 'Fly it yourself', intro: 'In 1969 Neil Armstrong flew the last part by hand and touched down with less than a minute of fuel left. Now it is your turn. You start 250 m up and sink at 15 m/s. Your engine can push with up to 30,000 N. (Our numbers are simplified. The real engine was stronger, and a real lander gets a little lighter while it burns fuel.)' },

      { t: 'order', title: 'Put the story together', ask: 'Why can a lander come down softly? Tap the sentences in the right order. Each one follows from the one before.', miss: 'Something else has to come first. What does this sentence follow from?', say: 'That is a landing in five sentences. And once the lander stands, static friction from stop 5 keeps its feet from slipping.', items: [
        ['Without a net force, the lander would keep its velocity.', 'stop 1'],
        ['But the Moon pulls on it, so it sinks faster and faster.', 'stop 4'],
        ['So the engine pushes gas down, and the gas pushes the lander up.', 'stop 3'],
        ['This thrust is bigger than the weight, so the net force points up.', 'stop 6'],
        ['The net force slows the lander down, with *a* = *F*_{net}/*m*.', 'stop 2']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['inertia', 'force', 'pairs', 'weight', 'friction', 'diagrams']) },

      { t: 'tell', ask: 'A friend says: \u201cIn space there is nothing to push against. So how can a rocket speed up?\u201d What do you answer?', model: 'The rocket pushes against its own gas. It throws the gas out at the back, and the gas pushes the rocket forward just as hard. It is like two skaters who push each other away: they need no wall for that. The gas gets very fast, and the rocket gains speed more slowly, because it has much more mass.', points: ['The rocket pushes its gas backward.', 'The gas pushes the rocket forward, just as hard.', 'It needs no air and no ground for that.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
