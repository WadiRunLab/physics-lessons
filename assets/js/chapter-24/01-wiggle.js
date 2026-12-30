/* Stop 1. Shake a charge: the bends in its field run outward at the speed of light. Then two antennas, one for each of the two fields. OpenStax 24.1 and 24.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c24, F = L.frac, TAU = D.TAU, RAD = Math.PI / 180, lim = U.lim;

  /* ---------- the shaken charge ----------
     Everything runs 100 million times slower than in reality: one second in the picture is 10 ns, and 100 MHz is one swing in a second. The antenna is 4.5 m away, so light needs 15 ns, here 1.5 s.
     Heights are counted in "reaches": the hand can move the charge one reach up or down, the motor a third of it. The second charge can only move along its antenna. It feels the sideways part of the field, which is as strong as
     the first charge changed its motion 15 ns before, and points against that change (both charges are positive). */
  const WAY = 4.5, CROSS = 1.5, DT = 1 / 120, KEEP = 400, SWING = .33, FAST = 4.4, LAG = .062;
  L.sims.shake = lab => {
    const past = Array.from({ length: KEEP }, () => [0, 0, 0]), M = lab.memo; let hand = 0, soft = [0, 0, 0], on = [0, 0], ph = 0, y = 0, v = 0, quiet = 9, watch = null, pulse = false, idle = 9, run = 0, off = null, second = 0, rest = 0, due = 0;
    const f = () => lab.v.f, wave = () => 300 / f();
    const step = () => {
      const goal = lab.v.y / 10; hand += lim(goal - hand, -FAST * DT, FAST * DT); let q = hand; soft = soft.map(s => q = s + (q - s) * DT / LAG); if (lab.v.motor && on[1] < .004) ph = 0; q = lab.v.motor ? 1 : 0; on = on.map(s => q = s + (q - s) * DT / .09); ph += DT * TAU * f() / 100;
      const n = soft[2] + SWING * on[1] * Math.sin(ph), u = (n - y) / DT, a = (u - v) / DT; y = n; v = u; past.unshift([y, v, a]); past.pop();
      const E = -past[Math.round(CROSS / DT)][2]; second += (Math.tanh(E / 34) - second) * DT / .03;
      /* the stopwatch starts with a movement after a rest, and stops when light has reached the antenna */
      if (Math.abs(v) > .15) { if (quiet > .8 && (!watch || watch.end)) watch = { t: 0 }; quiet = 0; } else quiet += DT; if (watch && !watch.end) { watch.t += DT; if (watch.t >= CROSS) { watch.t = CROSS; watch.end = 1; } }
      idle = lab.v.motor || on[1] > .02 ? 0 : idle + DT; if (idle > CROSS + .2 && Math.abs(second) > .16) pulse = true; if (pulse && quiet > .45 && Math.abs(second) < .04) { pulse = false; lab.hit('jerk'); } if (lab.v.motor) run += DT; if (off !== null) { off += DT; if (off > CROSS + .45) { off = null; if (M.t.twice) lab.hit('off'); } }
      rest = Math.abs(v) < .002 && Math.abs(a) < .02 && !lab.v.motor ? rest + DT : 0;
    };
    return {
      controls: [
        { k: 'y', name: 'Move the charge by hand', min: -10, max: 10, step: 1, jump: 5, def: 0, show: q => q ? (q > 0 ? 'up ' : 'down ') + Math.abs(q) : 'middle' },
        { k: 'f', name: 'Frequency of the motor', min: 50, max: 200, step: 5, def: 100, unit: 'MHz', dec: 0 },
        { k: 'motor', type: 'check', name: 'Motor', def: false }],
      change(k) { if (k === 'f') { run = 0; if (lab.v.motor && on[1] > .5) watch = { t: 0 }; } if (k === 'motor') { off = !lab.v.motor && run > .8 ? 0 : null; run = 0; } rest = 0; },
      meters: [{ name: 'Stopwatch', val: () => L.fix((watch ? watch.t : 0) * 10, 1) + '\u00a0ns' }, { name: 'Wavelength', val: () => on[1] > .3 && lab.v.motor ? L.fix(wave(), 2) + '\u00a0m' : 'no wave' }],
      tasks: [
        { id: 'jerk', ask: 'Give the charge one single jerk: drag it up or down, then hold it still. What does the second charge do, far away in the antenna?', hint: 'The jerk has to be quick. A slow push makes only a weak bend.', say: 'It jumps too, but 15 ns later. Your jerk made a bend in the field, and the bend had to get there first.' },
        { id: 'wave', ask: 'Switch on the motor. It shakes the charge 100 million times a second. What do the lines look like now?', when: () => lab.v.motor && Math.abs(f() - 100) < 3 && run > 2.7, hold: 0, hint: 'Set the motor to 100 MHz and give the wave a moment to spread out.', say: 'Bend follows bend, and from one high point to the next it is 3.00 m. That is a wave, and it runs outward.' },
        { id: 'twice', ask: 'Shake twice as fast. What changes, and what does not?', when: () => lab.v.motor && f() > 197 && run > 2.7, hold: 0, hint: 'Twice 100 MHz is 200 MHz.', say: 'The waves are half as long now, 1.50 m. But they don\u2019t run any faster. Every bend still needs 15 ns to the antenna.' },
        { id: 'off', ask: 'Switch the motor off, and keep your eyes on the wave. What becomes of the part that is already on its way?', say: 'The wave runs on alone. The charge has stopped, and the last bends still reach the antenna.' },
        { id: 'two', ask: 'Make waves that are exactly 2.00 m long. Which frequency do you need?', when: () => M.t.off && lab.v.motor && Math.abs(f() - 150) < 1 && run > 1.6, hold: 0, hint: '100 MHz gave 3.00 m, and 200 MHz gave 1.50 m. Multiply the two numbers each time.', say: 'With 150 MHz the waves are 2.00 m long. Frequency times wavelength is the same every time: 300 million meters per second.' }],
      height: w => w < 600 ? 330 : 380,
      describe: () => 'A positive charge on the left, with lines of its electric field in all directions. One line leads to an antenna 4.5 meters away, where a second charge can move up and down. ' + (lab.v.motor ? 'A motor shakes the first charge at ' + f() + ' megahertz. Waves run outward along the lines, ' + L.fix(wave(), 2) + ' meters long, and the second charge swings.' : rest > .5 ? 'Nothing moves, and all lines are straight.' : 'A bend runs outward along the lines.'),
      tick(dt) { due += dt; while (due >= DT) { due -= DT; step(); } return rest < 3.4; },
      grab: (x, yy, w, h, r) => { const G = this_(w, h); return Math.abs(x - G.x0 + 16) < 44 + r / 2 && Math.abs(yy - G.cy) < G.R + 30 + r / 2 ? 'q' : null; },
      drag: (q, x, yy, w, h) => { const G = this_(w, h), to = lim(Math.round((G.cy - yy) / G.R * 10), -10, 10); if (lab.v.motor) lab.set('motor', false, true); if (to !== lab.v.y) lab.set('y', to, true); },
      draw(g, w, h) {
        const G = this_(w, h), { sm, x0, x1, cy, R, c } = G; g.fillStyle = '#05060d'; g.fillRect(0, 0, w, h); D.glow(g, x0, cy, h * .8, [120, 90, 60], .2);
        U.lines(g, { x: x0, y: cy, c, past, dt: DT, k: R, hard: 26, step: 3, n: 16, far: w * 1.5, w: sm ? 1.3 : 1.5 });
        /* the antenna with the second charge */
        const len = h * .2, y2 = cy - second * h * .11; D.box(g, x1 - 4, cy - len, 8, 2 * len, 4, D.fade(g, x1 - 4, 0, x1 + 4, 0, ['#6d7590', '#e3e8f8', '#59607c'])); U.shine(g, x1, y2, 46, [255, 190, 120], Math.abs(second)); D.charge(g, x1, y2, sm ? 9 : 11, 1); D.text(g, 'antenna', x1, cy + len + 15, { a: 'center', s: 13, b: 600, c: '#dfe3f3', halo: '#05060d' });
        /* the charge on its stick, in the hand or on the wheel of the motor */
        const y1 = cy - y * R, hx = x0 - (sm ? 33 : 46), hy = cy - lab.v.y / 10 * R; if (on[1] > .05) { const r = sm ? 13 : 17; D.dot(g, hx, cy, r + 3, '#262b40'); D.ring(g, hx, cy, r + 3, '#8b93b4', 1.6); for (let i = 0; i < 3; i++) { const a = ph + i * TAU / 3; D.line(g, hx, cy, hx + Math.cos(a) * r, cy - Math.sin(a) * r, i ? '#5d6686' : '#ffd08a', 2.4); } D.line(g, hx + r + 3, y1, x0 - 8, y1, '#c4cbe2', 3.4); } else { D.line(g, hx, hy, x0 - 8, y1, '#c4cbe2', 3.4); D.handle(g, hx, hy, 'y', { r: 12 }); }
        D.charge(g, x0, y1, sm ? 11 : 13, 1);
        /* the distance */
        const yb = h - 17; D.line(g, x0, yb - 5, x0, yb + 5, '#9aa1bd', 1.4); D.line(g, x1, yb - 5, x1, yb + 5, '#9aa1bd', 1.4); const s = '4.50 m', mid = (x0 + x1) / 2; D.arrow(g, mid - 32, yb, x0 + 2, yb, '#9aa1bd', 1.4); D.arrow(g, mid + 32, yb, x1 - 2, yb, '#9aa1bd', 1.4); D.text(g, s, mid, yb, { a: 'center', s: 13.5, b: 650, c: '#fff', halo: '#05060d' });
        U.word(g, 'slowed down 100 million times', 10, 14, w, { s: 12.5, c: '#aab0ca', halo: '#05060d' });
      }
    };
  };
  /* where things stand: the charge, the antenna, the middle line, one reach in pixels, and the speed of light in pixels per second */
  const this_ = (w, h) => { const sm = w < 600, x0 = sm ? 60 : 94, x1 = w - (sm ? 36 : 66); return { sm, x0, x1, cy: h * .47, R: lim(h * .055, 14, 21), c: (x1 - x0) / CROSS }; };

  /* ---------- two kinds of receivers ----------
     The wave runs to the right. A rod works best along the electric field: the voltage in it goes with the cosine of the angle between them. A loop works best when the magnetic field goes straight through it, and that is
     when the loop itself stands along the electric field. So the same cosine holds for both. The lamp shows the power, which goes with the square. */
  L.sims.turn = lab => {
    let t = 0; const M = lab.memo, hid = () => M.hid = M.hid || [25, 35, 40, 50, 55, 65, 70, 110, 115, 125, 130, 140, 145, 155][Math.floor(lab.rnd() * 14)], tilt = () => ({ up: 0, flat: 90 }[lab.v.s] == null ? hid() : { up: 0, flat: 90 }[lab.v.s]), sig = () => Math.abs(Math.cos((lab.v.a - tilt()) * RAD)), apart = (a, b) => { const d = Math.abs(a - b) % 180; return Math.min(d, 180 - d); }, loop = () => lab.v.r === 'loop';
    const G = (w, h) => { const sm = w < 600; return { sm, x: w * (sm ? .14 : .12), y: h * .42, len: w * (sm ? .6 : .62), dip: sm ? .07 : .05, R: Math.min(h * .27, w * .2), a: h * (sm ? .15 : .18), lam: w * (sm ? .3 : .235) }; }, mid = q => [q.x + q.len, q.y + q.len * q.dip];
    const say = () => {
      if (lab.v.s !== 'hid') { lab.note('Choose the hidden sender first.', 'no'); return; } const d = apart(lab.v.a, hid());
      if (d <= 4) { lab.hit('hid'); lab.note('Right. The sender stands at ' + hid() + '\u00b0.', 'ok'); } else lab.note(d >= 86 ? 'At this angle nothing arrives. So how does the sender stand?' : 'Not yet. You get ' + Math.round(100 * sig()) + '% of the best signal here.', 'no');
    };
    return {
      controls: [
        { k: 'r', type: 'pick', name: 'Receiver', def: 'rod', options: [['rod', 'Rod'], ['loop', 'Loop']] }, { k: 's', type: 'pick', name: 'Sender', def: 'up', options: [['up', 'Upright'], ['flat', 'Lying'], ['hid', 'Hidden']] },
        { k: 'a', name: 'Turn the receiver', min: 0, max: 180, step: 1, jump: 1, def: 45, unit: '\u00b0', dec: 0 }, { k: 'go', type: 'button', name: 'The sender stands like this', press: say }],
      change(k) { lab.note(''); if (k === 's') lab.enable('go', lab.v.s === 'hid'); }, start() { lab.enable('go', lab.v.s === 'hid'); },
      meters: [{ name: 'Angle, 0\u00b0 is upright', val: () => lab.v.a + '\u00b0' }, { name: 'Signal', val: () => Math.round(100 * sig()) + '%' }],
      tasks: [
        { id: 'best', ask: 'Turn the rod until its lamp is as bright as possible.', when: () => lab.v.s === 'up' && !loop() && apart(lab.v.a, 0) <= 2, hold: .7, hint: 'Drag one end of the rod around, or use the slider.', say: 'Upright, just like the sender. The electric field swings up and down, so it can push the charges along the whole rod.' },
        { id: 'worst', ask: 'Now find the position in which nothing arrives.', when: () => lab.v.s === 'up' && !loop() && lab.v.a === 90, hold: .7, say: 'At 90\u00b0, lying across, nothing arrives. Now the electric field pushes the charges sideways, and in a thin rod they can\u2019t go anywhere.' },
        { id: 'loop', ask: 'Take the loop instead of the rod. Where does it work best, and which arrows go through it then?', when: () => lab.v.s === 'up' && loop() && apart(lab.v.a, 0) <= 2, hold: .9, hint: 'Leave the sender upright and turn the loop.', say: 'Upright, too, but for another reason. Now the magnetic arrows go right through the loop. When they change, they make a voltage in it, as in a generator.' },
        { id: 'hid', ask: 'Behind the curtain stands a sender that you can\u2019t see. Find out how its rod is turned. Set your receiver to the same angle and press the button.', hint: 'Near the best position the signal hardly changes. Near zero it changes fast, so this position is easier to find. The sender is at a right angle to it.', say: () => 'It stands at ' + hid() + '\u00b0. You found it without seeing it. The position without any signal tells you the direction best.' }],
      height: w => w < 600 ? 330 : 380,
      describe: () => 'A sender on the left, ' + { up: 'standing upright', flat: 'lying toward you', hid: 'hidden behind a curtain' }[lab.v.s] + '. A wave runs to the right. The receiver, a ' + (loop() ? 'loop' : 'rod') + ', is turned by ' + lab.v.a + ' degrees and gets ' + Math.round(100 * sig()) + ' percent of the best signal.',
      tick(dt) { t += dt; return !L.calm(); },
      grab: (x, y, w, h, r) => { const q = G(w, h), c = mid(q), e = U.dir(Math.cos(lab.v.a * RAD), Math.sin(lab.v.a * RAD)), n = q.R + 16; return [1, -1].some(k => Math.hypot(x - c[0] - k * e[0] * n, y - c[1] - k * e[1] * n) < 24 + r) || Math.hypot(x - c[0], y - c[1]) < q.R * .8 ? 'a' : null; },
      drag: (k, x, y, w, h) => { const q = G(w, h), c = mid(q); let best = 0, far = 1e9; if (Math.hypot(x - c[0], y - c[1]) < 12) return; const n = Math.hypot(x - c[0], y - c[1]); for (let a = 0; a < 180; a++) { const e = U.dir(Math.cos(a * RAD), Math.sin(a * RAD)), l = Math.hypot(...e), s = Math.abs((x - c[0]) * e[1] - (y - c[1]) * e[0]) / l / n; if (s < far) { far = s; best = a; } } if (best !== lab.v.a) lab.set('a', best, true); },
      draw(g, w, h) {
        const q = G(w, h), { sm, x, y, len, dip, R, a, lam } = q, [cx, cy] = mid(q), hidden = lab.v.s === 'hid', T = tilt(), ph = t * .55, fy = h * .8, s = sig(), th = lab.v.a * RAD, e = U.dir(Math.cos(th), Math.sin(th)); U.room(g, w, h, fy, w * .55);
        /* stands and shadows */
        [[x, y], [cx, cy]].forEach(([px, py], i) => { if (!i && hidden) return; g.beginPath(); g.ellipse(px, fy + (i ? 20 : 12), sm ? 20 : 28, sm ? 5 : 6, 0, 0, TAU); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); D.box(g, px - 2.5, py, 5, fy + (i ? 20 : 12) - py, 1, '#4a5172'); D.box(g, px - (sm ? 14 : 19), fy + (i ? 16 : 8), sm ? 28 : 38, 6, 3, '#59617f'); });
        const tail = w - cx - 2; if (!hidden) U.wave(g, { x: x + 8, y: y + 8 * dip, len: len - 8, dip, lam, a, b: a, ph, turn: T, n: sm ? 8 : 12 }); else D.line(g, x, y, cx, cy, 'rgba(225,230,250,.18)', 9);
        /* the sender: a rod with a gap, in which charge runs back and forth */
        const d = U.dir(Math.cos(T * RAD), Math.sin(T * RAD)), rs = R * .95, sw = Math.sin(TAU * (ph + .25)); const metal = (px, py, v, r, lw) => { [-1, 1].forEach(k => { D.line(g, px + k * v[0] * 6, py + k * v[1] * 6, px + k * v[0] * r, py + k * v[1] * r, '#565e7d', lw + 2); D.line(g, px + k * v[0] * 6, py + k * v[1] * 6, px + k * v[0] * r, py + k * v[1] * r, '#d5dcf0', lw); }); };
        if (!hidden) { metal(x, y, d, rs, sm ? 4 : 5); for (let i = -3; i <= 3; i++) { if (!i) continue; const k = (i / 3.6 + .13 * sw) * rs; D.dot(g, x + d[0] * k, y + d[1] * k, 2.3, '#ff8a5c'); } U.shine(g, x, y, R * .6, [255, 190, 120], .5); D.dot(g, x, y, sm ? 6 : 7, '#ffb765'); D.text(g, 'sender', x, fy + 33 - (sm ? 0 : 2), { a: 'center', s: 13, b: 600, c: '#dfe3f3' }); }
        /* the circle in which the receiver turns */
        const C = u => { const v = U.dir(Math.cos(u), Math.sin(u)); return [cx + v[0] * R, cy + v[1] * R]; }, ring = []; for (let i = 0; i <= 72; i++) ring.push(C(i / 72 * TAU)); D.path(g, ring, 'rgba(170,182,220,.4)', 1.2); for (let i = 0; i < 12; i++) { const v = U.dir(Math.cos(i * TAU / 12), Math.sin(i * TAU / 12)), k = i % 3 ? .94 : .87; D.line(g, cx + v[0] * R * k, cy + v[1] * R * k, cx + v[0] * R, cy + v[1] * R, 'rgba(190,200,235,.7)', 1.4); } if (lab.v.a > 9 && lab.v.a < 171) D.text(g, '0\u00b0', cx, cy - R - 11, { a: 'center', s: 12.5, c: '#c9d0ea', halo: '#0d1120' }); if (Math.abs(lab.v.a - 90) > 12) { const v = U.dir(0, 1); D.text(g, '90\u00b0', cx + v[0] * R - 12, cy + v[1] * R + 11, { a: 'center', s: 12.5, c: '#c9d0ea', halo: '#0d1120' }); }
        /* the receiver and its lamp */
        const E = Math.sin(TAU * (len / lam - ph)) * Math.cos((lab.v.a - T) * RAD), lit = s * s, lamp = (px, py) => { U.shine(g, px, py, R * (.5 + .8 * lit), [255, 214, 120], .95 * lit); D.dot(g, px, py, sm ? 7.5 : 9, lit > .02 ? D.mixed('#5a4a30', '#fff3c9', lit) : '#3a3f55'); D.ring(g, px, py, sm ? 7.5 : 9, '#cfd6ea', 1.5); };
        if (loop()) { const r = R * .66, P = u => [cx + Math.cos(u) * r + Math.sin(u) * r * e[0], cy + Math.cos(u) * r * dip + Math.sin(u) * r * e[1]], pts = []; for (let i = 0; i <= 60; i++) pts.push(P(i / 60 * TAU)); D.line(g, cx + e[0] * R, cy + e[1] * R, cx - e[0] * R, cy - e[1] * R, 'rgba(200,208,235,.45)', 2); D.path(g, pts, '#5b4632', sm ? 6.5 : 8); D.path(g, pts, '#e2a26a', sm ? 4 : 5); for (let i = 0; i < 12; i++) { const p = P(i / 12 * TAU + .35 * Math.cos(TAU * (len / lam - ph)) * Math.cos((lab.v.a - T) * RAD)); D.dot(g, p[0], p[1], 2.2, '#5a2a12'); } const b = P(-Math.PI / 2); lamp(b[0], b[1]); }
        else { metal(cx, cy, e, R, sm ? 4.5 : 5.5); for (let i = -3; i <= 3; i++) { if (!i) continue; const k = (i / 3.6 + .13 * E) * R; D.dot(g, cx + e[0] * k, cy + e[1] * k, 2.3, '#ff8a5c'); } lamp(cx, cy); }
        if (!hidden && tail > 24) { g.save(); g.globalAlpha = .55; U.wave(g, { x: cx + 12, y: cy + 12 * dip, len: tail, dip, lam, a: a * .9, b: a * .9, ph: ph - (len + 4) / lam, turn: T, n: sm ? 8 : 12 }); g.restore(); }
        const n = R + 16; D.handle(g, cx + e[0] * n, cy + e[1] * n, 'xy', { r: 11 }); D.text(g, 'receiver', cx, fy + 41 - (sm ? 0 : 2), { a: 'center', s: 13, b: 600, c: '#dfe3f3', halo: '#12162a' });
        if (hidden) { const x1 = w * (sm ? .5 : .52), n = sm ? 9 : 16; for (let i = 0; i < n; i++) { const a0 = x1 * i / n, b0 = x1 * (i + 1) / n; g.fillStyle = D.fade(g, a0, 0, b0, 0, ['#2a1030', '#7a2a55', '#2a1030']); g.beginPath(); g.moveTo(a0, 0); g.lineTo(b0 + .6, 0); g.lineTo(b0 + .6, fy + 12 + 3 * Math.sin(i * 2)); g.lineTo(a0, fy + 12 + 3 * Math.sin(i * 2 - 1)); g.fill(); } D.box(g, 0, 0, x1 + 6, 7, 2, '#b9925a'); D.text(g, 'How is the sender turned?', x1 / 2, h * .42, { a: 'center', s: sm ? 13.5 : 17, b: 700, c: '#fff', max: x1 - 16 }); }
        else { D.text(g, 'electric field', 10, 15, { s: 13, b: 650, c: U.E, halo: '#0a0d18' }); D.text(g, 'magnetic field', 10, 33, { s: 13, b: 650, c: U.B, halo: '#0a0d18' }); }
      }
    };
  };

  /* both fields of one wave, moving, for the text */
  const fields = host => {
    const box = L.el('div', {}); host.append(L.el('figure', { class: 'fig dark' }, box, L.el('figcaption', { text: 'The same wave, slowed down a lot. The magnetic field is drawn as if it came out of the screen and went back into it.' })));
    L.scene(box, {
      height: w => w < 480 ? 190 : 230, at: .2, label: 'A wave that runs to the right. The electric field, drawn in orange, swings up and down. The magnetic field, drawn in blue, swings toward you and away from you. Both are strongest at the same places.',
      draw(g, w, h, t) {
        const sm = w < 480, y = h * .47; g.fillStyle = '#070a14'; g.fillRect(0, 0, w, h); U.wave(g, { x: sm ? 34 : 50, y, len: w - (sm ? 64 : 100), lam: w * (sm ? .42 : .34), a: h * .32, b: h * .34, ph: t * .28, n: 14 });
        D.text(g, 'electric field E', 10, 15, { s: 13.5, b: 650, c: U.E, halo: '#070a14' }); D.text(g, 'magnetic field B', 10, h - 13, { s: 13.5, b: 650, c: U.B, halo: '#070a14' }); D.arrow(g, w - (sm ? 66 : 96), h - 13, w - 10, h - 13, '#e8ecfb', 2.4); U.word(g, 'runs this way', w - (sm ? 74 : 104), h - 13, w, { a: 'right', s: 13, b: 600, c: '#e8ecfb', halo: '#070a14' });
      }
    });
  };

  /* what sends out a wave, and what does not */
  const YES = [
    ['A charge that is shaken up and down', 'Right. Its motion changes all the time, so one bend after the other runs outward.'], ['An electron that is stopped suddenly', 'Right. Stopping is a change of motion, and every change of motion sends out a wave.'],
    ['A wire in which the current swings back and forth', 'Right. The charges in it are shaken. That is how an antenna works.'], ['A spark, in which charge jumps back and forth', 'Right. That is how Heinrich Hertz made the first radio waves.'], ['An electron that gets faster and faster', 'Right. Its motion changes, so its field gets bends.']];
  const NO = [
    ['A charged balloon that hangs still', 'Its field is there, but it does not change. Nothing runs outward.'], ['A charge that flies straight ahead through empty space at a steady speed', 'It takes its field along, and the lines stay straight. Only a change of motion makes a bend.'], ['A straight wire with a steady current from a battery', 'A steady current makes a steady magnetic field. Nothing changes, so no wave goes out.'],
    ['A magnet that lies on a table', 'Its field stands still, too.'], ['A new battery that is not connected to anything', 'It has a voltage, but nothing in it changes.'], ['A rubbed comb that lies in a drawer', 'It is charged, but it is at rest. A field that does not change sends out no wave.']];
  const MHZ = [['A walkie-talkie', 462, 467, .5], ['A radio in an airplane', 118, 136, .5], ['The remote key of a car', 312, 316, .5], ['A baby monitor', 902, 928, 1], ['An FM radio station', 88.1, 107.9, .2], ['A boat radio', 156, 162, .5], ['A TV station', 474, 602, 6]];

  L.stop({
    id: 'wiggle', n: 1, title: 'Shake a charge', why: 'You shake something here, and far away something begins to move. Nothing connects the two. How can that be?', secs: ['24.1', '24.2'], min: 25,
    gist: 'Every change in the motion of a charge sends out a wave. Its electric and its magnetic field keep each other going, at the speed of light, even through empty space.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'Two charges of the same sign sit next to each other. What do they do?', a: 1, options: [['They pull each other closer.', 'That is what a plus and a minus charge do. These two have the same sign.'], ['They push each other away.', 'Right. Each one sits in the electric field of the other, and this field pushes it.'], ['Nothing, as long as they don\u2019t touch.', 'Charges don\u2019t have to touch. The electric field of each one reaches out into the space around it.']] } },

      { t: 'guess', ask: 'A second charge is far away from the first one. Now you shake the first one. What does the second one do?', a: 2, options: [
        { t: 'It does not notice anything', say: 'It does notice. The field of the first charge reaches it. When you shake the first charge, a bend runs outward through this field, and it moves the second charge when it gets there.' },
        { t: 'It begins to move at the same moment', say: 'It does begin to move, but not at the same moment. The bend in the field has to travel first. That took 15 ns for 4.50 m.' },
        { t: 'It begins to move a little later', say: 'Yes. The bend in the field has to travel first. That took 15 ns for 4.50 m.' }] },

      { t: 'lab', sim: 'shake', title: 'One charge, and another one far away', intro: 'The orange lines show the electric field of the charge on the left. They show only its direction. (Far out they swing wider, but the field is weaker there.) A nanosecond (ns) is one billionth of a second, and 1 megahertz (MHz) is one million swings a second.' },

      { t: 'text', title: 'The news needs time', verdict: true, body: [
        '<p>The lines of a charge at rest are straight. When you move the charge, the lines far away don\u2019t know it yet. They still point to where it <b>was</b>. Between the old part and the new part there is a bend, and it runs outward.</p>',
        '<div class="eq">*c* = ' + F('4.50 m', '15.0 \u00d7 10^{\u22129} s') + ' = 3.00 \u00d7 10^{8} m/s <small>300 million meters in every second. That is the speed of light.</small></div>',
        '<p>Shake the charge without a break, and you get an <b>electromagnetic wave</b>. Its <b>frequency</b> *f* tells how many swings there are in a second. Its <b>wavelength</b> *\u03bb* (say \u201clambda\u201d) is the distance from one high point (a crest) to the next, with a low point in between. In every swing the wave moves on by one wavelength:</p>',
        '<div class="eq">*c* = *f\u03bb* <small>*f* in hertz (Hz), swings per second. A higher frequency means a shorter wave, not a faster one.</small></div>',
        '<p>Short names for large numbers: 1 <b>k</b>Hz is 10^{3} Hz, 1 <b>M</b>Hz is 10^{6} Hz, and 1 <b>G</b>Hz (gigahertz) is 10^{9} Hz.</p><p>Only a <b>change</b> of motion makes a bend. A charge at a steady speed takes its straight lines along and sends out nothing. A steady current sends out no waves either.</p>'] },

      { t: 'lab', sim: 'turn', title: 'Catch the wave', intro: 'In the sender (also called a transmitter), charge runs up and down and makes a wave. A lamp in the receiver shows how much of it arrives. This wave has a second part, a magnetic field. It is drawn in blue and swings toward you and away from you.' },

      { t: 'text', title: 'Two fields that keep each other going', body: [
        '<p>In the 1860s James Clerk Maxwell found out why such waves must exist. A changing magnetic field makes an electric field: every generator works like this. Maxwell added the other half: a changing <b>electric</b> field makes a <b>magnetic</b> field. So each one makes the other, again and again, and together they run off.</p>',
        fields,
        '<ul><li>The two fields are at right angles to each other and to the direction of travel.</li><li>They are in step: both are strongest at the same place.</li><li>They need no air. Nothing swings but the fields.</li></ul>',
        '<p>Maxwell could even work out the speed, from two constants that people had measured with charged plates and coils:</p><div class="eq">*c* = ' + F('1', '\u221a(*\u03b5*_{0}*\u03bc*_{0})') + ' = 3.00 \u00d7 10^{8} m/s <small>*\u03b5*_{0} (epsilon) belongs to electric fields, *\u03bc*_{0} (mu) to magnetic ones.</small></div>',
        '<p>That was the known speed of light. So light itself had to be such a wave. In 1887 Heinrich Hertz made the first radio waves, with sparks, and caught them with a loop of wire across the room.</p>',
        '<div class="eq">' + F('*E*', '*B*') + ' = *c* <small>Electric field in volts per meter (V/m), magnetic field in teslas (T), at the same place and time.</small></div>'] },

      { t: 'example', title: 'How long is the wave of a radio station?', ask: 'An FM station sends at 95.5 MHz. How long are its waves?', steps: [
        ['Write the frequency in hertz. Mega means a million.', '*f* = 95.5 MHz = 95.5 \u00d7 10^{6} Hz'],
        ['Solve *c* = *f\u03bb* for the wavelength.', '*\u03bb* = ' + F('*c*', '*f*')],
        ['Put in the numbers.', '*\u03bb* = ' + F('3.00 \u00d7 10^{8} m/s', '95.5 \u00d7 10^{6} Hz') + ' = 3.14 m'],
        ['Does it make sense? In one second, 95.5 million waves leave the antenna, and together they are 300 million meters long. So each one has about 3 m.', '']] },

      { t: 'faded', ask: 'The radar of an airport sends out waves with a frequency of 2.80 GHz. They bounce off an airplane 60.0 km away and come back.', lines: [
        { line: 'The wavelength:', ans: U.C / 2.8e9, unit: 'm', traps: [[2.8e9 / U.C, 'That is upside down. Divide the speed of light by the frequency.'], [U.C / 2.8e6, 'Giga means 10^{9}, not 10^{6}.']], hint: '*\u03bb* = *c*/*f*, with 2.80 GHz = 2.80 \u00d7 10^{9} Hz.', steps: ['*\u03bb* = 3.00 \u00d7 10^{8} / (2.80 \u00d7 10^{9}) = 0.107 m'], say: 'Right, about 11 cm.' },
        { line: 'The time until the echo is back, in milliseconds (ms):', ans: .4, unit: 'ms', traps: [[.2, 'That is only the time to the airplane. The echo also has to come back.'], [400, 'Those are microseconds. One millisecond is 10^{\u22123} s.']], hint: 'The wave goes there and back, so 120 km in all. *t* = *d*/*c*, and 1 ms is 10^{\u22123} s.', steps: ['*d* = 2 \u00d7 60.0 km = 120 \u00d7 10^{3} m', '*t* = 120 \u00d7 10^{3} / (3.00 \u00d7 10^{8}) = 4.00 \u00d7 10^{\u22124} s = 0.400 ms'] },
        { line: 'The electric field of the echo is only 0.000240 V/m strong. How strong is its magnetic field?', ans: 2.4e-4 / U.C, unit: 'T', sci: true, traps: [[2.4e-4 * U.C, 'You multiplied. From *E*/*B* = *c* you get *B* = *E*/*c*.'], [U.C / 2.4e-4, 'That is upside down. *B* = *E*/*c*.']], hint: 'From *E*/*B* = *c* you get *B* = *E*/*c*.', steps: ['*B* = 0.000240 / (3.00 \u00d7 10^{8}) = 8.00 \u00d7 10^{\u221213} T'] }] },

      { t: 'practice', make: U.fresh((r, k) => {
        if (k % 3 === 0) {
          const [who, lo, hi, st] = r.pick(MHZ), f = r.step(lo, hi, st), l = 300 / f, F1 = U.exact(f); if (r() < .55) return { ask: who + ' sends at ' + F1 + ' MHz. How long is one wave?', ans: l, unit: 'm', traps: [[f / 300, 'That is upside down. Divide the speed of light by the frequency.'], [300 * f, 'You multiplied. From *c* = *f\u03bb* you get *\u03bb* = *c*/*f*.']], hint: '*\u03bb* = *c*/*f*. Write the frequency in Hz: 1 MHz is 10^{6} Hz.', steps: ['*f* = ' + F1 + ' \u00d7 10^{6} Hz', '*\u03bb* = 3.00 \u00d7 10^{8} / (' + F1 + ' \u00d7 10^{6}) = ' + L.num(l) + ' m'] };
          const w = +l.toPrecision(3), g = 300 / w; return { ask: 'The waves of ' + who[0].toLowerCase() + who.slice(1).replace('TV', 'TV') + ' are ' + L.num(w) + ' m long. At which frequency does it send, in MHz?', ans: g, unit: 'MHz', traps: [[w / 300, 'That is upside down. Divide the speed of light by the wavelength.'], [300 * w, 'You multiplied. From *c* = *f\u03bb* you get *f* = *c*/*\u03bb*.']], hint: '*f* = *c*/*\u03bb*. Divide the result by 10^{6} to get MHz.', steps: ['*f* = 3.00 \u00d7 10^{8} / ' + L.num(w) + ' = ' + L.sci(g * 1e6) + ' Hz', 'In MHz: ' + L.num(g) + ' MHz'] };
        }
        if (k % 3 === 1) {
          if (r() < .5) { const [what, far] = r.pick([['an airplane', 240], ['a storm cloud', 240], ['a ship', 40], ['a flock of birds', 90]]), d = r.step(15, far, 5), t = 2 * d / 300; /* ships and birds are soon below the horizon */ return { ask: 'A radar wave bounces off ' + what + '. The echo is back after ' + L.num(t) + ' ms. How far away is it, in kilometers?', ans: L.read(L.num(t)) * 150, unit: 'km', traps: [[L.read(L.num(t)) * 300, 'That is the path there and back. The distance is half of it.'], [L.read(L.num(t)) * 600, 'The wave goes there and back, so divide by 2, don\u2019t multiply.']], hint: '*d* = *ct* is the path there and back. Take half of it. 1 ms is 10^{\u22123} s.', steps: ['There and back: *d* = 3.00 \u00d7 10^{8} \u00d7 ' + L.num(t) + ' \u00d7 10^{\u22123} = ' + L.sci(L.read(L.num(t)) * 3e5) + ' m', 'One way: ' + L.num(L.read(L.num(t)) * 300) + ' km / 2 = ' + L.num(L.read(L.num(t)) * 150) + ' km'] }; }
          const [who, lo, hi, st, u] = r.pick([['You listen to a ball game on the radio. The antenna of the station is', 12, 90, 1, 'km away'], ['A sailor calls for help. The station on the coast is', 25, 400, 5, 'km away'], ['A radio amateur talks to a friend in another country', 1200, 9800, 100, 'km away'], ['A phone call goes over a satellite. The path of the wave is', 71600, 78000, 100, 'km long']]), d = r.step(lo, hi, st), t = d / 300;
          return { ask: who + ' ' + L.fix(d, d < 100 ? 1 : 0) + ' ' + u + '. How long does it take the radio wave to cover this distance, in milliseconds (ms)?', ans: t, unit: 'ms', traps: [[300 / d, 'That is upside down. *t* = *d*/*c*.'], [t / 1000, 'Those are seconds. One second has 1,000 ms.'], [d / .343 * 1000, 'That is the time for sound. A radio wave moves at the speed of light.'], [d / .343, 'That is the time for sound, in seconds. A radio wave moves at the speed of light.']], hint: '*t* = *d*/*c*, with the distance in meters. 1 ms is 10^{\u22123} s.', steps: ['*d* = ' + L.fix(d, d < 100 ? 1 : 0) + ' \u00d7 10^{3} m', '*t* = ' + L.fix(d, d < 100 ? 1 : 0) + ' \u00d7 10^{3} / (3.00 \u00d7 10^{8}) = ' + L.sci(d / 3e5) + ' s = ' + L.num(t) + ' ms'] };
        }
        if (r() < .5) { const y = r.pick(YES), n = r.mix(NO).slice(0, 2), o = r.mix([y, ...n]); return { ask: 'Which one of these sends out an electromagnetic wave because of the way its charge moves?', a: o.indexOf(y), options: o }; }
        const q = r.pick([2, 3, 4, 5, 10]), f = r.pick([20, 30, 40, 50, 60]), up = r() < .5, a = up ? f : f * q, b = up ? f * q : f, N = { 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times', 10: 'ten times' }[q], P = { 2: 'half', 3: 'a third', 4: 'a quarter', 5: 'a fifth', 10: 'a tenth' }[q];
        return { ask: 'A sender is changed from ' + a + ' MHz to ' + b + ' MHz. What happens to its waves?', a: up ? 0 : 1, options: [['They get ' + (q === 2 ? 'half as long' : P + ' as long'), up ? 'Right. More waves leave the antenna in each second, and they all have the same speed. So each one is shorter.' : 'The other way around. Now fewer waves leave the antenna in each second. Is each one shorter or longer?'], ['They get ' + N + ' as long', up ? 'The other way around. Now more waves leave the antenna in each second. Is each one shorter or longer?' : 'Right. Fewer waves leave the antenna in each second, and they all have the same speed. So each one is longer.'], ['They get ' + N + ' as ' + (up ? 'fast' : 'slow'), 'The speed does not change. All electromagnetic waves run at 3.00 \u00d7 10^{8} m/s through empty space, and almost as fast through air.']] };
      }) },

      { t: 'check', qs: [
        { ask: 'A satellite sends a wave to your phone. Most of the space between them is empty. What does the wave need to get through?', a: 2, options: [['A little air. Space is never completely empty.', 'Sound needs air. In this wave nothing swings but the two fields.'], ['A beam of electrons that carries it', 'No particle has to come along. In the experiment the second charge moved, and nothing had flown from one charge to the other.'], ['Nothing. The two fields keep each other going.', 'Right. A changing electric field makes a magnetic field, and a changing magnetic field makes an electric field.']] },
        { ask: 'In the experiment, you shook the charge twice as fast. What was new about the waves?', a: 0, options: [['They were half as long.', 'Right. The speed stayed the same, so twice as many waves have to share the same distance.'], ['They reached the antenna in half the time.', 'The stopwatch showed 15 ns both times. The speed does not depend on the frequency.'], ['They were half as long and twice as fast.', 'The first part is right. But look at *c* = *f\u03bb*: twice the frequency times half the wavelength gives the same speed.']] },
        { ask: 'The mast of a radio station stands upright. How should you hold the rod antenna of your radio?', a: 1, options: [['Pointing at the station', 'Then the electric field of the wave swings across the rod, and nothing is pushed along it.'], ['Upright, like the mast', 'Right. The electric field swings up and down, along the rod.'], ['It makes no difference', 'In the experiment it did. At one position the lamp was bright, at another it was dark.']] },
        { ask: 'Look at the lines that go straight up and straight down from the shaken charge. They stay straight. What does that tell you?', a: 0, options: [['Along the direction of the shaking, no wave goes out.', 'Right. An upright mast sends its waves to the sides, and nothing straight up.'], ['Waves only run to the right.', 'On the left side there were waves, too. Only the lines straight up and down stayed straight.'], ['The wave is so fast there that you can\u2019t see it.', 'The speed is the same in every direction. But a motion along a line does not bend this line.']] }] },

      { t: 'book', secs: ['24.1', '24.2'], look: ['How Hertz made his waves, and how he noticed that they had arrived.', 'The drawing of a wave with both fields. Which way does *E* point, which way *B*, and which way does the wave go?'], q: { ask: 'Section 24.2 tells how the strengths of the two fields belong together. One meter away from a phone, the magnetic field of its wave reaches 1.80 \u00d7 10^{\u22128} T. How strong is the electric field there?', ans: 5.4, unit: 'V/m', traps: [[1.8e-8 / U.C, 'You divided. From *E*/*B* = *c* you get *E* = *cB*.'], [U.C / 1.8e-8, 'That is upside down. From *E*/*B* = *c* you get *E* = *cB*.']], hint: 'Solve *E*/*B* = *c* for *E*: *E* = *cB*.', steps: ['*E* = 3.00 \u00d7 10^{8} \u00d7 1.80 \u00d7 10^{\u22128} = 5.40 V/m'] } },

      { t: 'tell', ask: 'A friend says: \u201cRadio waves are a kind of sound, so they need air.\u201d What do you answer?', model: 'Sound is air that is pushed back and forth, so it needs air. A radio wave is something else. It is an electric and a magnetic field that swing, and each one makes the other. That works in empty space, too, or we could not talk to astronauts and satellites. It is also about a million times faster than sound.', points: ['In a radio wave, two fields swing, an electric and a magnetic one.', 'The fields keep each other going, so the wave needs no air.', 'It runs at the speed of light, much faster than sound.'] }
    ]
  });
})();
