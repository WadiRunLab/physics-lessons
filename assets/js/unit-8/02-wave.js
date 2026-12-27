/* Stop 2. What a wave carries: a rope that lights a lamp at its far end, and three kinds of waves with one red dot in each. OpenStax 16.9 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u8, F = L.frac, TAU = D.TAU, LEN = 8, MU = .5, AMP = .4, MID = 4; /* a rope of 8 m with 0.5 kg per meter. The motor lifts its end by 0.4 m, the red bead sits at 4 m. */
  const fast = pull => Math.sqrt(pull / MU);

  U.ropeBook = {
    title: 'Your measurements', max: 10, same: (a, b) => a.f === b.f && a.F === b.F, x: r => r.f, y: r => r.l,
    cols: [['Pull (N)', r => L.fix(r.F, 0)], ['Frequency (Hz)', r => L.fix(r.f, 1)], ['Wavelength (m)', r => L.fix(r.l, 2)], ['Both multiplied', r => L.fix(r.f * r.l, 1) + '\u00a0m/s']],
    about: (f, q) => { const s = q.filter(r => r.F === q[0].F); return s.length > 1 ? 'With the same pull, frequency times wavelength gives the same number each time: about ' + L.fix(s.reduce((a, r) => a + r.f * r.l, 0) / s.length, 1) + ' m/s.' : 'Measure again with another frequency, and compare the last column.'; }
  };

  const place = (w, h) => { const sm = w < 600, x0 = sm ? 32 : 66, x1 = w - (sm ? 32 : 62), k = (x1 - x0) / LEN; return { sm, x0, x1, k, y0: h * .49, tape: h - 30, X: m => x0 + m * k }; };
  const lamp = (g, x, y, r, on) => { if (on > .02) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r * (4 + 9 * on), [255, 214, 130], .55 * on); g.globalCompositeOperation = 'source-over'; } D.bulb(g, x, y, r, on); };

  L.sims.rope = lab => {
    const v = lab.v, book = L.notebook(lab, U.ropeBook), done = id => lab.memo.t[id];
    /* The motion of the left end is written down (TT, YY). At the place x the rope does the same as the left end did a time x/v ago. The far end takes in the whole wave, nothing comes back. */
    let t = 0, y = 0, ph = 0, amp = 0, u = -1, aim = null, off = 0, cold = false, c1 = 0, c2 = 0, wait = 0, told = '', on = 0, t0 = null, calm = 1, came = null, up = false, still = 0; const TT = [0], YY = [0];
    const at = (x, s) => { const z = (s == null ? t : s) - x / fast(v.F); let a = 0, b = TT.length - 1; if (z <= TT[0]) return YY[0]; if (z >= TT[b]) return YY[b]; while (b - a > 1) { const m = a + b >> 1; TT[m] <= z ? a = m : b = m; } return YY[a] + (YY[b] - YY[a]) * (z - TT[a]) / (TT[b] - TT[a] || 1); };
    const crests = () => { const q = []; for (let i = 4; i < 796; i++) { const x = i / 100, b = at(x); if (b > .5 * AMP && b >= at(x - .01) && b > at(x + .01)) q.push(x); } return q; };
    const lambda = () => fast(v.F) / v.f, motor = () => v.who === 'motor';
    const freeze = q => { if (cold === q) return; cold = q; wait = 0; told = ''; lab.ctl.go.b.textContent = cold ? 'Go on' : 'Freeze'; lab.enable('r', cold); if (!cold) { lab.note(''); return; } const c = crests(); if (c.length > 1 && Math.abs((c[1] - c[0]) / lambda() - 1) < .05) { [c1, c2] = c; lab.note('Set the end of the ruler on the next crest.'); lab.set('r', Math.min(v.r, LEN - c1), true); } else { c1 = c[0] || 0; c2 = 0; lab.note(c.length > 1 ? 'The rope still carries older waves. Press Go on, and freeze it again a little later.' : lambda() > LEN - .1 ? 'These waves are as long as the whole rope or longer, so two crests never fit on it. Loosen the rope, or let the motor go faster.' : 'Only one crest is in the picture. Press Go on, and freeze it at another moment.', 'no'); } };
    const fits = () => { const r = v.r / (c2 - c1); return !c2 ? '' : Math.abs(r - 1) < .045 ? 'yes' : Math.abs(r - .5) < .05 ? 'half' : Math.abs(r - 2) < .09 ? 'two' : ''; };
    const measured = () => {
      const r = { F: v.F, f: v.f, l: v.r }, m = lab.memo; book.add(r); lab.note('');
      const long = L.fix(m.l || 4, 2) + ' m', now = 'Now each wave is ' + L.fix(r.l, 2) + ' m long. ';
      if (!done('long')) { if (r.f !== 1) { lab.note('Well measured. But for this step the motor has to go once per second: 1.0 Hz.', 'no'); return; } if (r.F > 10) { lab.note('Well measured. But for the next steps the rope has to be looser. Set the pull to 8 N and measure again.', 'no'); return; } m.l = r.l; m.F = r.F; lab.hit('long'); return; }
      if (!done('half')) { if (r.F === m.F && Math.abs(m.l / r.l - 2) < .16) lab.hit('half'); else lab.note(r.F === m.F ? now + 'Half of ' + long + ' would be ' + L.fix(m.l / 2, 2) + ' m.' : 'Set the pull back to ' + m.F + ' N. Only the frequency may change.', 'no'); return; }
      if (!done('tight')) { if (r.f > 1.85 && Math.abs(r.l / m.l - 1) < .06) lab.hit('tight'); else lab.note(r.f > 1.85 ? now + 'You want ' + long + ' again.' : 'Set the frequency back to 2.0 Hz. Only the pull may change.', 'no'); }
    };
    const press = () => { if (motor()) { freeze(!cold); return; } if (u < 0) u = 0; };
    return {
      controls: [
        { k: 'who', type: 'pick', name: 'Who moves the left end', def: 'you', options: [['you', 'You'], ['motor', 'A motor']] },
        { k: 'f', name: 'Frequency of the motor', min: .5, max: 3, step: .1, def: 1, unit: 'Hz', dec: 1 },
        { k: 'F', name: 'Pull on the rope', min: 4, max: 40, step: 1, jump: 2, def: 8, unit: 'N' },
        { k: 'r', name: 'Length of the ruler', min: .2, max: 8, step: .05, def: 1, unit: 'm', dec: 2 },
        { k: 'go', type: 'button', name: 'Flick', main: true, press }],
      start() { lab.enable('f', motor()); lab.enable('r', false); book.show(); },
      change(k) { if (k === 'r') { wait = 0; return; } if (cold) freeze(false); if (k === 'who') { lab.ctl.go.b.textContent = motor() ? 'Freeze' : 'Flick'; lab.enable('f', motor()); lab.note(''); u = -1; t0 = null; came = null; } },
      meters: [{ name: 'Frequency', val: () => motor() ? L.fix(v.f, 1) + '\u00a0Hz' : '\u2013' }, { name: 'Ruler', val: () => cold ? L.fix(v.r, 2) + '\u00a0m' : '\u2013' }, { name: 'Time to lamp', val: () => came ? L.fix(came, 1) + '\u00a0s' : '\u2013' }],
      tasks: [
        { id: 'send', ask: 'Flick the left end of the rope up and down once. What happens at the other end?', hint: 'Press the button, or drag the left end up and down quickly.', say: () => 'The lamp lights up after ' + L.fix(lab.memo.s || 2, 1) + ' s. The wave has brought energy through 8 m of rope.' },
        { id: 'bead', ask: 'Flick again. This time keep your eyes on the red bead. Where does it go?', say: 'It goes up and down, and ends where it began. The wave runs on, the rope stays.' },
        { id: 'long', ask: 'Let the motor shake the rope once per second. Freeze the picture. How far is it from one crest to the next?', hint: 'A crest is a highest point. The ruler begins at a crest. Drag its other end to the next crest.', say: () => 'From crest to crest it is ' + L.fix(lab.memo.l || 4, 1) + ' m. This distance is called the wavelength.' },
        { id: 'half', ask: 'Make waves that are half as long. Change only the frequency, then measure again.', hint: 'Try a slower and a faster motor, and look which one makes shorter waves. Then freeze the picture and measure.', say: 'Twice the frequency makes waves of half the length. The wave does not run faster. It takes the same time to the lamp.' },
        { id: 'tight', ask: 'Leave the frequency as it is now. Get the long waves from before back.', hint: 'A longer wave at the same frequency has to run faster. What makes a wave run faster on a rope? Twice the pull is not enough.', say: 'The rope needs four times the pull. Then the wave runs twice as fast, and each wave gets twice as long.' }],
      height: w => w < 600 ? 310 : 350, extra: book.extra,
      describe: () => 'A rope of 8 meters with beads on it. ' + (motor() ? 'A motor moves its left end up and down ' + L.fix(v.f, 1) + ' times per second. Waves run to the right. ' : 'You hold its left end. ') + (cold ? 'The picture is frozen. A ruler of ' + L.fix(v.r, 2) + ' meters begins at a crest.' + (c2 ? ' The next crest is ' + L.fix(c2 - c1, 2) + ' meters away.' : '') : 'At the right end the rope drives a lamp. The lamp is ' + (on > .15 ? 'lit.' : 'dark.')),
      tick(dt) {
        if (cold) { const q = fits(); wait += dt; if (!q || told === q || wait < .6) return !!q && told !== q; told = q; if (q === 'yes') measured(); else lab.note(q === 'half' ? 'That is a crest and the next trough, the lowest point. It is only half of the wave.' : 'You left out a crest. Go to the very next one.', 'no'); return false; }
        const n = Math.ceil(dt / .004), d = dt / n; for (let i = 0; i < n; i++) {
          t += d; if (motor()) { amp += (AMP - amp) * Math.min(1, d * 5); ph += TAU * v.f * d; y = amp * Math.sin(ph); }
          else { amp = 0; ph = 0; if (u >= 0) { u += d; y = u < .46 ? .55 * Math.pow(Math.sin(Math.PI * u / .46), 2) : 0; if (u >= .46) u = -1; } else y += ((aim === null ? 0 : aim) - y) * (1 - Math.exp(-d * 24)); if (Math.abs(y) < 1e-4) y = 0; }
          TT.push(t); YY.push(y);
        }
        while (TT.length > 2 && TT[1] < t - 5) { TT.splice(0, 200); YY.splice(0, 200); }
        /* What reaches the lamp is the power of the wave: (pull / speed) times the square of how fast the end moves up and down. */
        const end = at(LEN), rate = (end - at(LEN, t - .004)) / .004, bead = at(MID), glow = Math.min(1, Math.sqrt(v.F / fast(v.F)) * Math.abs(rate) / 4.4); on += (glow - on) * Math.min(1, dt * (glow > on ? 16 : 1.3)); /* it goes out slowly, so it never flickers */
        if (motor()) came = LEN / fast(v.F);
        else { if (calm > .3 && Math.abs(y) > .06) { t0 = t; } calm = Math.abs(y) < .03 ? calm + dt : 0; if (t0 !== null && Math.abs(end) > .06) { came = +(t - t0).toFixed(2); t0 = null; if (!done('send')) lab.memo.s = came; lab.hit('send'); } if (Math.abs(bead) > .2) { up = true; still = 0; } else if (up && Math.abs(bead) < .02 && (still += dt) > .4) { up = false; if (done('send')) lab.hit('bead'); } }
        return motor() || aim !== null || u >= 0 || y !== 0 || on > .01 || YY.some(q => q);
      },
      grab: (x, yy, w, h, r) => { const p = place(w, h); return cold ? (c2 && Math.abs(x - p.X(c1 + v.r)) < r + 8 && yy > p.y0 - p.k ? 'end' : null) : !motor() && Math.abs(x - p.x0) < 20 + r && Math.abs(yy - p.y0 + y * p.k) < 24 + r ? 'hand' : null; },
      drag: (q, x, yy, w, h) => { const p = place(w, h); if (q === 'hand') { if (aim === null) off = yy - p.y0 + y * p.k; aim = Math.max(-.9, Math.min(.9, -(yy - off - p.y0) / p.k)); u = -1; } else { if (aim === null) { off = x - p.X(c1 + v.r); aim = 0; } lab.set('r', Math.max(.2, Math.min(LEN - c1, Math.round(((x - off - p.x0) / p.k - c1) * 20) / 20)), true); } },
      drop: () => { aim = null; },
      draw(g, w, h) {
        const { sm, x0, x1, k, y0, tape, X } = place(w, h), Y = q => y0 - q * k, dot = (x, r, c) => { const yy = Y(at(x)); D.dot(g, X(x), yy, r, '#0a0b12'); D.dot(g, X(x), yy, r - 1, c); D.dot(g, X(x) - r * .28, yy - r * .3, r * .26, 'rgba(255,255,255,.85)'); };
        D.glow(g, w * .45, y0, w * .55, [70, 96, 170], .2); D.ground(g, 0, w, h - 14, { depth: 14 }); D.line(g, x0, y0, x1, y0, 'rgba(150,165,215,.16)', 1, [2, 6]);
        /* far end: a ring on a pole, a small generator, the lamp */
        const metal = D.fade(g, x1 - 3, 0, x1 + 3, 0, ['#5a5f77', '#e6e9f4', '#5a5f77']), top = Y(1) - 4; D.box(g, x1 - 2, top, 4, tape - 9 - top, 1, metal); D.box(g, x1 - 13, top - 12, 26, 14, 3, D.fade(g, 0, top - 12, 0, top + 2, ['#8a90ab', '#3b4058'])); lamp(g, x1, top - 27, sm ? 11 : 13, on);
        /* near end: your hand, or a wheel whose pin lifts the slide */
        if (motor()) { const r = AMP * k, yy = Y(y), q = Math.asin(Math.max(-1, Math.min(1, y / AMP))), px = x0 + Math.cos(q) * r * (Math.cos(ph) < 0 ? -1 : 1); D.box(g, x0 - r - 8, y0 - r - 8, 2 * r + 16, tape - 9 - y0 + r + 8, 6, D.fade(g, x0 - r - 8, 0, x0 + r + 8, 0, ['rgba(70,76,102,.9)', 'rgba(120,128,160,.9)', 'rgba(50,55,76,.9)'])); D.dot(g, x0, y0, r + 4, '#171a28'); D.ring(g, x0, y0, r + 4, '#c4c9da', 1.6); D.line(g, x0, y0, px, yy, '#7d84a3', 3); D.box(g, x0 - r - 5, yy - 4, 2 * r + 10, 8, 4, 'rgba(210,216,236,.9)'); D.dot(g, px, yy, 3.4, D.c.gold); D.dot(g, x0, yy, 4.5, '#f3d5a3'); D.text(g, 'motor', x0, tape - 24, { a: 'center', s: 13, b: 600, c: '#fff' }); }
        else D.box(g, x0 - 2, top, 4, tape - 9 - top, 1, D.fade(g, x0 - 3, 0, x0 + 3, 0, ['#5a5f77', '#e6e9f4', '#5a5f77']));
        /* tape measure on the floor */
        D.box(g, x0 - 10, tape - 9, x1 - x0 + (sm ? 20 : 30), 19, 3, D.fade(g, 0, tape - 9, 0, tape + 10, ['#f1c75a', '#c9962c'])); for (let i = 0; i <= LEN * 10; i++) { if (i % 5 && sm) continue; D.line(g, X(i / 10), tape - 9, X(i / 10), tape - (i % 10 ? i % 5 ? 6 : 4 : 1), '#3a2a08', 1); if (i % 10 === 0) { const end = i === LEN * 10; D.text(g, i / 10 + (end ? ' m' : ''), X(i / 10) + (end && sm ? 9 : 0), tape + 4.5, { s: 12.5, b: 700, a: end && sm ? 'right' : 'center', c: '#2b1f05' }); } }
        /* where the red bead has been in the last second and a half */
        const past = []; for (let i = 0; i < 30; i++) past.push(at(MID, t - i * .05)); const lo = Math.min(...past), hi = Math.max(...past); if (hi - lo > .02) D.line(g, X(MID), Y(lo), X(MID), Y(hi), 'rgba(255,90,104,.42)', 7);
        /* rope and beads */
        const p = []; for (let i = 0; i <= 260; i++) p.push([x0 + (x1 - x0) * i / 260, Y(at(LEN * i / 260))]); g.lineJoin = 'round'; D.path(g, p, '#2c1d0c', 7); D.path(g, p, '#b9854a', 4.6); D.path(g, p.map(q => [q[0], q[1] - 1]), '#f3d5a3', 1.6); for (let x = .5; x < LEN; x += .5) if (x !== MID) dot(x, sm ? 4 : 5, '#c9d2ee'); const by = Y(at(MID)); D.glow(g, X(MID), by, 26, [255, 90, 104], .5); dot(MID, sm ? 8 : 9.5, '#ff5a68');
        if (!motor()) { D.box(g, x0 - 9, Y(y) - 7, 18, 14, 5, '#e8b93c', '#6b4d10', 1); D.handle(g, x0, Y(y) - 23, 'y'); }
        /* the ruler, only while the picture stands still */
        if (cold && c2) { const a = X(c1), b = X(c1 + v.r), yr = tape - 27, crest = Y(at(c1)), ok = told === 'yes', c = ok ? D.c.mint : '#fff'; D.line(g, a, crest, a, tape - 9, c, 1.4, [4, 4]); D.line(g, b, Math.min(crest, Y(at(c1 + v.r))) - 8, b, tape - 9, c, 1.4, [4, 4]); D.line(g, a, yr, b, yr, c, 2); [a, b].forEach(x => D.line(g, x, yr - 6, x, yr + 6, c, 2)); D.text(g, L.fix(v.r, 2) + ' m', Math.max(x0 + 14, Math.min(x1 - 30, (a + b) / 2)), yr - 13, { a: 'center', s: 15, b: 700, c, halo: '#000' }); D.handle(g, b, crest - 26, 'x'); }
        if (cold) D.text(g, 'frozen', w / 2, sm ? 16 : 20, { a: 'center', s: 13, b: 600, c: D.c.soft });
      }
    };
  };

  /* Three waves, slowed down. All run to the right. The red dot belongs to the rope, to one turn of the spring, or floats on the water.
     In deep water every bit of water goes around in a circle. The circles get smaller with the depth: by the factor e^(-2 pi depth / wavelength). */
  L.sims.kinds = lab => {
    const v = lab.v, RIGHT = { rope: 'y', spring: 'x', water: 'o' }; let t = 0;
    return {
      controls: [
        { k: 'kind', type: 'pick', name: 'Wave', def: 'rope', options: [['rope', 'Rope'], ['spring', 'Long spring'], ['water', 'Water']] },
        { k: 'only', type: 'check', name: 'Hide everything but the red dot', def: false },
        { k: 'path', type: 'pick', name: 'The red dot moves', def: '', options: [['y', 'Up and down'], ['x', 'Back and forth'], ['o', 'In a circle']] }],
      change(k) { if (k === 'kind') { lab.set('path', '', true); lab.note(''); } if (k === 'path' && v.path) { if (v.path === RIGHT[v.kind]) { lab.note(''); lab.hit(v.kind); } else lab.note('Look again. Hide everything else, and follow the dot with your finger.', 'no'); } },
      tasks: [
        { id: 'rope', ask: 'Rope: how does the red dot move? Watch it, then choose.', hint: 'Hide everything else. Then nothing can fool your eye.', say: 'Up and down, across the direction of the wave. Such a wave is called transverse.' },
        { id: 'spring', ask: 'Long spring: how does the red dot move here?', hint: 'Hide everything else. Then nothing can fool your eye.', say: 'Back and forth, along the direction of the wave. Such a wave is called longitudinal. Sound is one.' },
        { id: 'water', ask: 'Water: how does the red dot move here?', hint: 'Hide everything else and follow the dot with your finger. Does it come back on the same line?', say: 'In a circle. Water moves up and down and back and forth at once. That is what the leaf does.' }],
      height: w => w < 600 ? 290 : 310,
      describe: () => (v.only ? 'Only the red dot can be seen. ' : { rope: 'A wave runs along a rope to the right. ', spring: 'A wave runs along a long spring to the right: places where the turns are close together. ', water: 'A wave runs over water to the right. Dots in the water show how it moves. ' }[v.kind]) + { rope: 'The dot goes straight up and down.', spring: 'The dot goes left and right on a level line.', water: 'The dot goes around in a circle.' }[v.kind],
      tick(dt) { t += dt; return true; },
      draw(g, w, h) {
        const sm = w < 600, lam = w * (sm ? .62 : .5), k = TAU / lam, a = lam * (sm ? .1 : .085), s = TAU * t / 3.2, xm = w * .5, ym = h * .53, seen = !v.only, ok = v.path === RIGHT[v.kind]; let rx = xm, ry = ym; const kind = v.kind;
        if (seen) { D.glow(g, w * .5, ym, w * .5, [70, 96, 170], .16); const ax = w / 2 - 42; D.arrow(g, ax - 34, 26, ax + 8, 26, D.c.soft, 2); D.text(g, 'the wave', ax + 18, 26, { s: 14, b: 600, c: D.c.soft }); }
        if (kind === 'rope') {
          const f = x => ym - a * 1.25 * Math.sin(k * (x - xm) - s); ry = f(xm); if (ok) D.line(g, xm, ym - a * 1.25, xm, ym + a * 1.25, 'rgba(255,90,104,.55)', 6);
          if (seen) { const p = []; for (let x = -4; x <= w + 4; x += 3) p.push([x, f(x)]); g.lineJoin = 'round'; D.path(g, p, '#2c1d0c', 8); D.path(g, p, '#b9854a', 5.4); D.path(g, p.map(q => [q[0], q[1] - 1.2]), '#f3d5a3', 1.8); for (let i = -20; i <= 20; i++) { const x = xm + i * lam / 12; if (i && x > -8 && x < w + 8) { D.dot(g, x, f(x), 6, '#0a0b12'); D.dot(g, x, f(x), 5, '#c9d2ee'); } } }
        } else if (kind === 'spring') {
          const A = a * .82, R = h * .2, gap = sm ? 9 : 11, n = Math.ceil(w / gap / 2) + 5, pos = q => { const x = q * gap; return xm + x - A * Math.sin(k * x - s) + 0; }; rx = pos(0); ry = ym - R; if (ok) D.line(g, xm - A, ry, xm + A, ry, 'rgba(255,90,104,.55)', 6);
          if (seen) { const half = (i, from, c, lw) => { const p = []; for (let j = 0; j <= 12; j++) { const q = i + from + j / 24; p.push([pos(q) + 6 * Math.sin(q * TAU), ym - R * Math.cos(q * TAU)]); } D.path(g, p, c, lw); }; for (let i = -n; i <= n; i++) half(i, .5, '#565c79', 2); for (let i = -n; i <= n; i++) half(i, 0, D.fade(g, 0, ym - R, 0, ym + R, ['#f4f6ff', '#a4aac3', '#7d84a3']), 2.6); }
        } else {
          const top = h * .42, A = a * .92, P = (x, z) => { const e = A * Math.exp(-k * z), q = k * (x - xm) - s; return [x - e * Math.sin(q), top + z - e * Math.cos(q)]; }; [rx, ry] = P(xm, 0); if (ok) D.ring(g, xm, top, A, 'rgba(255,90,104,.7)', 4);
          if (seen) { g.beginPath(); g.moveTo(-60, h + 5); for (let x = -60; x <= w + 60; x += 5) g.lineTo(...P(x, 0)); g.lineTo(w + 60, h + 5); g.closePath(); g.fillStyle = D.fade(g, 0, top - A, 0, h, ['rgba(64,160,230,.62)', 'rgba(28,86,158,.5)', 'rgba(8,24,60,.55)']); g.fill(); const p = []; for (let x = -60; x <= w + 60; x += 5) p.push(P(x, 0)); D.path(g, p, '#a8e2ff', 2.4); const step = lam / 12; for (let z = 0; z < h; z += sm ? 26 : 30) for (let i = -16; i <= 16; i++) { if (!z && !i) continue; const [x, y] = P(xm + i * step, z); if (x > -4 && x < w + 4 && y < h) D.dot(g, x, y, z ? 2.2 : 3, 'rgba(214,240,255,' + (z ? .6 : .95) + ')'); } if (ok) D.ring(g, xm, top, A, 'rgba(255,90,104,.85)', 4); }
        }
        D.glow(g, rx, ry, 30, [255, 90, 104], .5); D.dot(g, rx, ry, sm ? 9 : 10.5, '#0a0b12'); D.dot(g, rx, ry, sm ? 8 : 9.5, '#ff5a68'); D.dot(g, rx - 2.6, ry - 2.8, 2.4, 'rgba(255,255,255,.9)');
      }
    };
  };

  L.stop({
    id: 'wave', n: 2, title: 'What does a wave carry?', why: 'Waves roll toward the beach all day. Why does the lake not run dry in the middle?', secs: ['16.9'], min: 25,
    gist: 'A wave carries energy from one place to another. The rope, the water or the air stays where it is and only moves back and forth. For every wave, speed = frequency \u00d7 wavelength.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'A weight on a spring bounces 6 times in 3 s. What is its frequency?', a: 0, options: [['2 Hz', 'Right. Two bounces fit into each second.'], ['0.5 Hz', 'Half a second is the period, the time for one bounce. The frequency counts the bounces in one second.'], ['18 Hz', 'You multiplied. How many of the 6 bounces fit into one second?']] } },

      { t: 'guess', ask: 'A leaf floats on a pond. Someone throws a stone, and waves run over the pond and under the leaf. What does the leaf do?', a: 1, options: [
        { t: 'It travels to the shore with the waves.', say: 'It looks that way, because the waves run to the shore. But the water under the leaf does not go along, and so the leaf stays.' },
        { t: 'It bobs up and down and stays about where it is.', say: 'Yes. The waves run through under it. The water only moves a little and comes back, and the leaf with it.' },
        { t: 'It sinks.', say: 'The water goes down, but then it comes up again. The leaf rides on it the whole time.' }] },

      { t: 'lab', sim: 'rope', title: 'Light a lamp with a rope', intro: 'A rope with beads is stretched across the room. Its far end drives a small generator with a lamp. Your end is on the left.' },

      { t: 'text', title: 'The motion travels, the rope stays', verdict: true, body: [
        '<p>Not one bead has come closer to the lamp. Each one only went up and down. What ran along the rope was the motion, and with it the <b>energy</b> that lit the lamp.</p><p>The highest points of a wave are its <b>crests</b>, the lowest its <b>troughs</b>. From one crest to the next is one <b>wavelength</b>. Its sign is the Greek letter *\u03bb*, say \u201clambda\u201d.</p>',
        '<div class="eq">*v* = *f\u03bb* <small>speed = frequency \u00d7 wavelength. In one second, *f* waves leave your hand, and each of them is *\u03bb* long.</small></div>',
        '<p>How fast a wave runs is up to the rope, not up to you. A tighter rope is faster. Shake it more often, and the waves only get shorter. Shake it higher, and they carry more energy, but they do not arrive any sooner.</p>'] },

      { t: 'lab', sim: 'kinds', title: 'Follow the red dot', nav: 'The red dot', intro: 'Three waves, all running to the right, in slow motion. How does one small piece move while the wave passes? Your eye likes to follow the wave. Follow the dot.' },

      { t: 'text', title: 'Two ways to shake', body: [
        '<p>In a <b>transverse</b> wave the pieces move across the direction of the wave, like the rope. In a <b>longitudinal</b> wave they move back and forth along it, like the turns of the spring. Water does both at once.</p>',
        '<p>Rope waves, water waves and sound are <b>mechanical waves</b>. They need something that can move. We call it the <b>medium</b>: the rope, the water, the air. Light is different. It is a wave that needs no medium at all, and so it reaches us from the Sun through empty space.</p>'] },

      { t: 'sort', title: 'Across or along?', ask: 'Which way do the pieces move, compared with the direction of the wave?', cats: ['Across', 'Along'], items: [
        ['A guitar string is plucked.', 0, 'The string moves to the side, and the wave runs along the string. It is transverse.'],
        ['A locomotive starts, and the cars behind it are jerked one after the other.', 1, 'Each car is pulled forward, in line with the train. The jerk is longitudinal.'],
        ['Fans in a stadium stand up and sit down, one section after the other.', 0, 'Everyone goes up and down, and the wave runs around the stadium. It is transverse.'],
        ['A drum is beaten, and the sound runs through the air.', 1, 'The air shakes back and forth in the direction in which the sound runs. It is longitudinal.'],
        ['You hit one end of a long pipe with a hammer, and someone at the other end feels it.', 1, 'The metal is pushed along the pipe, and so is the wave. It is longitudinal.'],
        ['You shake a garden hose from side to side.', 0, 'The hose moves to the side, and the wave runs along the hose. It is transverse.']], miss: 'First ask where the wave is going. Then ask how one single piece moves.' },

      { t: 'example', title: 'How fast do these waves come in?', ask: 'You stand on a pier and count the waves. A crest passes the pier every 8.0 s. On an aerial photo the crests are 52 m apart. How fast do the waves run?', steps: [
        ['Write down what you know. The time from crest to crest is the period. The distance from crest to crest is the wavelength.', '*T* = 8.0 s, *\u03bb* = 52 m'],
        ['The formula needs the frequency. How many crests pass in one second?', '*f* = ' + F('1', '*T*') + ' = ' + F('1', '8.0 s') + ' = 0.125 Hz'],
        ['Multiply.', '*v* = *f\u03bb* = 0.125 Hz \u00d7 52 m = 6.5 m/s'],
        ['Does it make sense? In 8.0 s one wave moves on by its own length, 52 m. That is 6.5 m each second.', '']] },

      { t: 'faded', ask: 'A worker shakes the end of a long garden hose 3.0 times per second. The waves on the hose are 1.4 m long.', lines: [
        { line: 'The speed of the waves:', ans: 4.2, unit: 'm/s', traps: [[3 / 1.4, 'You divided. In one second 3 waves leave the hand, and each is 1.4 m long.'], [1.4 / 3, 'You divided. In one second 3 waves leave the hand, and each is 1.4 m long.']], hint: 'Speed is frequency times wavelength.', steps: ['*v* = *f\u03bb* = 3.0 Hz \u00d7 1.4 m = 4.2 m/s'] },
        { line: 'The faucet is 21 m away. A wave gets there after:', ans: 5, unit: 's', traps: [[21 * 4.2, 'You multiplied. How many times does 4.2 m fit into 21 m?'], [15, 'That is the number of waves that fit on the hose. How long does one crest need for 21 m at 4.2 m/s?']], hint: 'Time is distance divided by speed.', steps: ['*t* = 21 m / 4.2 m/s = 5.0 s'] },
        { line: 'Now the worker shakes 5.0 times per second. The waves are:', ans: .84, unit: 'm long', traps: [[1.4 * 5 / 3, 'More waves per second have to be shorter, not longer. The speed stays 4.2 m/s.'], [1.4, 'The speed stays the same, so the length has to change.'], [5 / 4.2, 'That is upside down. Divide the speed by the frequency.']], hint: 'It is the same hose, so the speed is still 4.2 m/s.', steps: ['*\u03bb* = *v*/*f* = 4.2 m/s / 5.0 Hz = 0.84 m'], say: 'Right. The hose sets the speed. The hand sets the frequency. The wavelength follows from both.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          if (r() < .5) { let T, l; do { T = r.step(4, 12, .5); l = r.step(20, 90, 2); } while (l > 1.5 * T * T || l < 2.4 * T); /* in deep water the speed is at most 1.56 m/s for each second of the period */ const who = r.pick(['a pier', 'a buoy', 'an anchored boat']); return { ask: 'A crest passes ' + who + ' every ' + L.fix(T, 1) + ' s. The crests are ' + l + ' m apart. How fast do the waves run?', ans: l / T, unit: 'm/s', traps: [[l * T, 'You multiplied. In ' + L.fix(T, 1) + ' s the wave moves on by ' + l + ' m. How far is that in one second?'], [T / l, 'That is upside down. Divide the distance by the time.']], hint: 'In one period, the wave moves on by one wavelength.', steps: ['In ' + L.fix(T, 1) + ' s the wave moves on by one wavelength, ' + l + ' m.', '*v* = *\u03bb*/*T* = ' + l + ' m / ' + L.fix(T, 1) + ' s = ' + L.num(l / T) + ' m/s'] }; }
          let l; const f = r.step(1.5, 4, .5); do l = r.step(.4, 2.8, .1); while (Math.abs(l - 1) < .05); const what = r.pick(['a rope', 'a garden hose', 'a long cable', 'a clothesline']); return { ask: 'You shake the end of ' + what + ' ' + L.fix(f, 1) + ' times per second. The waves on it are ' + L.fix(l, 1) + ' m long. How fast do they run?', ans: f * l, unit: 'm/s', traps: [[f / l, 'You divided. In one second ' + L.fix(f, 1) + ' waves leave your hand. How long are they all together?'], [l / f, 'You divided. In one second ' + L.fix(f, 1) + ' waves leave your hand. How long are they all together?']], hint: 'Speed is frequency times wavelength.', steps: ['*v* = *f\u03bb* = ' + L.fix(f, 1) + ' Hz \u00d7 ' + L.fix(l, 1) + ' m = ' + L.num(f * l) + ' m/s'] };
        }
        if (k % 3 === 1) {
          if (r() < .5) { const f = r.step(88.5, 107.5, .5); return { ask: 'A radio station sends at ' + L.fix(f, 1) + ' MHz, that is ' + L.fix(f, 1) + ' million hertz. Radio waves travel at 3.00 \u00d7 10^{8} m/s, like light. How long is one wave?', ans: 300 / f, unit: 'm', traps: [[f / 300, 'That is upside down. Divide the speed by the frequency.'], [3e8 / f, 'You forgot the mega. The frequency is ' + L.fix(f, 1) + ' \u00d7 10^{6} Hz.']], hint: 'Wavelength is speed divided by frequency. Mega means a million, 10^{6}.', steps: ['*\u03bb* = *v*/*f* = 3.00 \u00d7 10^{8} m/s / (' + L.fix(f, 1) + ' \u00d7 10^{6} Hz)', '*\u03bb* = ' + L.num(300 / f) + ' m'], say: 'Right. A car antenna for this station is about a quarter as long as the wave.' }; }
          const v = r.step(4.5, 7.5, .1), f = r.pick([.4, .5, .8, 1.2, 1.5, 1.6, 2, 2.5]); return { ask: 'An earthquake sends waves through the rock at ' + L.fix(v, 1) + ' km/s. They shake the ground ' + L.fix(f, 1) + ' times per second. How long is one wave, in km?', ans: v / f, unit: 'km', traps: [[v * f, 'You multiplied. That would give the speed from a wavelength. Here you know the speed.'], [f / v, 'That is upside down. Divide the speed by the frequency.']], hint: 'Wavelength is speed divided by frequency.', steps: ['*\u03bb* = *v*/*f* = ' + L.fix(v, 1) + ' km/s / ' + L.fix(f, 1) + ' Hz = ' + L.num(v / f) + ' km'] };
        }
        const l = r.step(3, 24, .5), v = Math.round(12.5 * Math.sqrt(l) * (.84 + .16 * r())) / 10, /* deep water: v = 1.25 times the root of the wavelength */ n = 60 * v / l, who = r.pick(['A duck sits', 'A buoy floats', 'A small boat lies at anchor', 'A swimmer rests']), it = 'on the lake. The waves are ' + L.fix(l, 1) + ' m long and run at ' + L.fix(v, 1) + ' m/s.'; return { ask: who + ' ' + it + ' How many times ' + (/swimmer/.test(who) ? 'does the swimmer' : 'does it') + ' go up and down in one minute?', ans: n, unit: 'times', traps: [[v / l, 'That is the number in one second. A minute has 60 of them.'], [60 * l / v, 'That is upside down. The frequency is the speed divided by the wavelength.'], [60 * v * l, 'You multiplied speed and wavelength. Divide the speed by the wavelength to get the frequency.']], hint: 'First the frequency, *f* = *v*/*\u03bb*. That is how often in one second.', steps: ['*f* = *v*/*\u03bb* = ' + L.fix(v, 1) + ' m/s / ' + L.fix(l, 1) + ' m = ' + L.num(v / l) + ' Hz', 'In 60 s: 60 \u00d7 ' + L.fix(v, 1) + ' / ' + L.fix(l, 1) + ' = ' + L.num(n) + ' times'] };
      } },

      { t: 'check', qs: [
        { ask: 'A ball has rolled into a lake. It floats 10 m from the shore. A child throws stones into the water behind it, so that waves run to the shore. Does this bring the ball back?', a: 1, options: [['Yes, the waves carry the ball with them.', 'The waves run to the shore, but the water does not. It lifts the ball and lets it down again.'], ['Almost not at all. The ball just goes up and down.', 'Right. The waves bring energy to the shore. The water and the ball stay about where they are.'], ['Yes, but only if the waves are high enough.', 'Higher waves lift the ball higher. They still do not take it along.']] },
        { ask: 'You flick a rope once. Then you flick it again, just as quickly but twice as high. Which wave needs less time to the other end?', a: 2, options: [['The higher one, because it is stronger.', 'It does carry more energy. But how fast it runs depends only on the rope.'], ['The lower one, because it has less far to go up and down.', 'The rope moves up and down, but the wave runs along it. Along the rope, both have equally far to go.'], ['Both need the same time.', 'Right. The rope sets the speed, not your hand.']] },
        { ask: 'You shake the end of a long rope up and down. Then you shake it three times as often. What is different about the waves?', a: 0, options: [['Each one is one third as long.', 'Right. The speed stays the same, so three times as many waves have to fit into the same length.'], ['They run three times as fast.', 'The speed depends on the rope and on how tight it is. You did not change either.'], ['Each one is three times as long.', 'More waves leave your hand each second. They have to be shorter to fit.']] },
        { ask: 'What can cross the empty space between the Sun and the Earth?', a: 1, options: [['Light and sound', 'Sound needs something that shakes. Between the Sun and us there is almost nothing.'], ['Light, but no sound', 'Right. Light needs no medium. Sound does.'], ['Sound, but no light', 'Then it would be dark all day.']] }] },

      { t: 'book', secs: ['16.9'], look: ['How the book uses the words wavelength, frequency and period for a wave.', 'The drawings of a transverse and a longitudinal wave. Find the arrow for the direction of the wave and the arrow for the motion of the pieces.'], q: { ask: 'A gull sits on the ocean and bobs up and down once every 5.00 s. The crests of the waves are 10.0 m apart. How fast do the waves run?', ans: 2, unit: 'm/s', traps: [[50, 'You multiplied. In 5.00 s the wave moves on by 10.0 m. How far in one second?'], [.5, 'That is upside down. Divide the distance by the time.']], hint: 'In one period the wave moves on by one wavelength.', steps: ['*f* = 1 / 5.00 s = 0.200 Hz', '*v* = *f\u03bb* = 0.200 Hz \u00d7 10.0 m = 2.00 m/s'] } },

      { t: 'tell', ask: 'A friend stands at the beach and says: \u201cThe sea pushes new water to the beach with every wave.\u201d What do you answer?', model: 'It looks like it, but the water out there stays about where it is. Each bit of water goes around in a small circle and comes back. What travels to the beach is the motion, and with it the energy. That is why a gull on the water only bobs up and down while the waves pass under it.', points: ['The water stays about where it is.', 'What travels is the motion and the energy.', 'Something that floats goes up and down (in a small circle) and does not come along.'] }
    ]
  });
})();
