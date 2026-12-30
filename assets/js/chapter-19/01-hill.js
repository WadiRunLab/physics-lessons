/* Stop 1. Voltage is the energy for each coulomb: carry a charge from plate to plate, then let an electron fall. OpenStax 19.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c19, F = L.frac, lim = U.lim;

  /* ---------- the notebook: energy against charge, one straight line for each battery ---------- */
  const INK = { 6: ['#7fd4ff', '#1f63d6'], 12: ['#ffc857', '#a86400'], 24: ['#ff8a63', '#c2371c'], x: ['#7df0b2', '#0a7a4c'] }, name = b => b === 'x' ? 'No label' : b + ' V';
  const sheet = paper => ({ /* paper = 1: colors for the white page of the report */
    cols: [['Battery', r => name(r.b)], ['Charge (nC)', r => String(r.q)], ['Energy (nJ)', r => String(r.W)], ['For each nC (nJ)', r => r.b === 'x' && !r.ok ? '?' : L.fix(r.W / r.q, 0)]],
    x: r => r.q, y: r => r.W, color: r => INK[r.b][paper], max: 12, same: (a, b) => a.b === b.b && a.q === b.q, title: 'Energy from the minus plate to the plus plate',
    axes: pts => ({ xr: [0, 5], yr: [0, 100], xt: [0, 1, 2, 3, 4, 5], yt: [0, 25, 50, 75, 100], xl: 'charge (nC)', yl: 'energy (nJ)', curves: Object.keys(INK).filter(b => pts.filter(r => r.b === b).length > 1).map(b => { const r = pts.find(p => p.b === b), k = r.W / r.q; return { f: x => k * x, to: Math.min(5, 100 / k), c: INK[b][paper] }; }) }),
    about: (f, pts) => { const k = ['6', '12', '24'].filter(b => pts.filter(r => r.b === b).length > 1); return k.length ? 'Each battery gives its own straight line. ' + k.map(b => 'With ' + b + ' V, every nC takes ' + b + ' nJ.').join(' ') : ''; }
  });
  U.liftBook = sheet(0); U.liftPaper = sheet(1);

  /* The plates are 10 cm apart, and the foam bead has a mass of 3 mg. The laboratory flies around the Earth, so everything in it floats. Charge in nC, energy in nJ, height c in cm above the minus plate. */
  const GAP = .1, MASS = 3e-6;
  L.sims.lift = lab => {
    const book = L.notebook(lab, U.liftBook), v = () => lab.v, M = () => lab.memo.t, q = () => +v().q, V = () => v().b === 'x' ? (lab.memo.hid = lab.memo.hid || [9, 15, 18][Math.floor(lab.rnd() * 3)]) : +v().b;
    let c = 0, u = .5, state = 'rod', speed = 0, from = 0, low = true, flash = 0, moved = false;
    const stored = a => q() > 0 ? q() * V() * a / 10 : -q() * V() * (1 - a / 10), motion = () => state === 'free' ? stored(from) - stored(c) : 0, acc = () => Math.abs(q()) * 1e-9 * V() / GAP / MASS * 100; /* in cm/s^2 */
    const best = () => Math.max(0, ...['6', '12', '24'].map(b => book.pts().filter(r => r.b === b).length)), full = () => ['12', '6', '24'].find(b => book.pts().filter(r => r.b === b).length > 2);
    const reset = () => { state = 'rod'; speed = 0; flash = 0; low = q() > 0; c = q() > 0 ? 0 : 5; u = .5; lab.set('y', c); }, show = () => { const x = v().b === 'x'; lab.ctl.said.box.hidden = lab.ctl.ok.box.hidden = !x; };
    /* the bead has come all the way up from the minus plate */
    const arrive = () => { if (q() < 0 || !low) return; low = false; const W = q() * V(); lab.memo.first = lab.memo.first || W; book.add({ b: v().b, q: q(), W, ok: M().label ? 1 : 0 }); lab.note(q() + ' nC took ' + W + ' nJ.' + (v().b === 'x' && !M().label ? ' How many volts is that?' : ''), 'ok'); lab.hit('up'); };
    const landed = () => {
      state = 'rest'; flash = 1; c = q() > 0 ? 0 : 10; lab.set('y', c); low = q() > 0; const K = L.fix(stored(from), 0); lab.note('It lands with ' + K + ' nJ of motion. The plate stops it, and this energy turns into heat.', 'ok');
      if (q() > 0) from > 9.9 ? lab.hit('fall') : !M().fall && lab.note('It falls toward minus. Now let it go right at the plus plate, to see all of the energy.'); else from > 2 && from < 8 ? lab.hit('minus') : lab.note('It falls to the plus plate. Let it go in the middle, to be sure.');
    };
    const judge = () => {
      const y = v().said, T = V(), last = book.pts().filter(r => r.b === 'x').pop(), near = a => Math.abs(y - a) < .06; if (!last) return lab.note('First carry a bead up to the plus plate with this battery.', 'no'); if (!y) return lab.note('Type your number first.', 'no');
      if (near(T)) { book.pts().forEach(r => { if (r.b === 'x') r.ok = 1; }); lab.save(); book.show(); lab.note(last.W + ' nJ for ' + last.q + ' nC. That makes ' + T + ' nJ for each nC.', 'ok'); return lab.hit('label'); }
      lab.note(book.pts().some(r => r.b === 'x' && r.q > 1 && near(r.W)) ? 'That is the whole energy. How much is it for each nC?' : near(+(last.q / last.W).toFixed(1)) ? 'That is upside down. Divide the energy by the charge.' : 'That does not fit. Look at your table: divide the energy by the charge.', 'no');
    };
    const geo = (w, h) => { const sm = w < 600, x0 = sm ? 62 : 146, x1 = w - (sm ? 138 : 228), yt = sm ? 38 : 48, yb = h - (sm ? 36 : 44), R = sm ? 10 : 12; return { sm, x0, x1, yt, yb, R, t: sm ? 11 : 13, bx: sm ? 27 : 86, rail: x1 + (sm ? 13 : 26), X: a => x0 + R + 8 + (x1 - x0 - 2 * R - 16) * a, Y: a => yb - R - 1 - (yb - yt - 2 * R - 2) * a / 10, C: y => (yb - R - 1 - y) / (yb - yt - 2 * R - 2) * 10 }; };
    return {
      controls: [
        { k: 'b', type: 'pick', name: 'Battery', def: '12', options: [['6', '6 V'], ['12', '12 V'], ['24', '24 V'], ['x', 'No label']] },
        { k: 'q', type: 'pick', name: 'Charge on the bead (nC)', def: '1', options: [['1', '+1'], ['2', '+2'], ['3', '+3'], ['4', '+4'], ['-2', '\u22122']] },
        { k: 'y', name: 'Bead above the minus plate', min: 0, max: 10, step: .1, jump: .5, def: 0, unit: 'cm', dec: 1 },
        { k: 'said', name: 'Your result: its voltage', min: 0, max: 100, step: .1, jump: 1, def: 0, unit: 'V', dec: 1, typed: true },
        { k: 'go', type: 'button', name: 'Let go', main: true, press() { if (state === 'free') return; if (q() > 0 ? c < .1 : c > 9.9) return lab.note(q() > 0 ? 'It already sits on the minus plate. Carry it up first.' : 'It already sits on the plus plate. Carry it down first.', 'no'); lab.note(''); state = 'free'; from = c; speed = 0; moved = true; } },
        { k: 'ok', type: 'button', name: 'Check my number', press: judge }],
      start() { show(); }, extra: side => book.extra(side),
      change(k, hand) { if (k === 'b' || k === 'q') { if (hand) lab.note(''); reset(); show(); } else if (k === 'y' && hand) { if (state !== 'rod') { state = 'rod'; lab.note(''); } c = v().y; moved = moved || c > 1; if (q() > 0 && c < .05) low = true; if (c > 9.95) arrive(); } },
      meters: [{ name: 'Stored energy', val: () => L.fix(stored(c), 1) + ' nJ' }, { name: 'For each nC', val: () => v().b === 'x' && !M().label ? '?' : L.fix(stored(c) / Math.abs(q()), 1) + ' nJ' }],
      tasks: [
        { id: 'up', ask: 'Drag the bead from the minus plate up to the plus plate. How much energy do you have to put in?', say: () => 'It takes ' + (lab.memo.first || 12) + ' nJ. Plus pushes the bead away and minus pulls it back, so you have to work.' },
        { id: 'ratio', ask: 'Do the same with other plus charges, until you have three. Keep the battery. Then compare the last column of your table.', count: () => Math.min(3, best()) + ' of 3', when: () => best() > 2, hold: .3, say: () => { const b = lab.memo.full = lab.memo.full || full() || 12; return 'Each nC takes ' + b + ' nJ, every time. That is the number on the battery: ' + b + ' V. Now the rail shows this number for every height.'; } },
        { id: 'fall', ask: 'Let go of a plus bead at the plus plate. What becomes of the stored energy?', say: 'It turns into energy of motion. The bead falls from plus to minus, like a stone to the ground.' },
        { id: 'minus', ask: 'Give the bead a charge of \u22122 nC and let go of it in the middle. Where does it fall?', say: 'It falls to the plus plate. For a minus charge, everything is the other way around.' },
        { id: 'label', ask: 'One battery has lost its label. Choose it, and find out how many volts it has.', hint: 'Carry a bead up to the plus plate. Then divide the energy by the charge.', say: () => 'It is ' + (lab.memo.hid === 18 ? 'an ' : 'a ') + (lab.memo.hid || 9) + '\u00a0V battery. Every nC takes ' + (lab.memo.hid || 9) + '\u00a0nJ with it.' }],
      height: w => w < 600 ? 360 : 400,
      describe: () => 'Two metal plates, plus on top and minus below, on a ' + (v().b === 'x' ? 'battery without a label' : v().b + ' volt battery') + '. A bead with a charge of ' + U.sign(q(), 0) + ' nanocoulombs is ' + L.fix(c, 1) + ' of 10 centimeters above the minus plate. ' + (state === 'free' ? 'It falls.' : state === 'rod' ? 'A glass rod holds it.' : 'It lies on the plate.') + ' Its stored energy is ' + L.fix(stored(c), 1) + ' nanojoules.',
      tick(dt) { flash = Math.max(0, flash - dt * 1.1); if (state === 'free') { const a = acc(), d = q() > 0 ? -1 : 1; c += d * (speed * dt + a * dt * dt / 2); speed += a * dt; if (d < 0 ? c <= 0 : c >= 10) landed(); } return state === 'free' || flash > 0; },
      grab: (x, y, w, h, reach) => { const z = geo(w, h), a = z.X(u), b = z.Y(c); return Math.hypot(x - a, y - b) < z.R + reach * .9 ? { dx: a - x, dy: b - y } : null; },
      drag(p, x, y, w, h) { const z = geo(w, h); u = lim((x + p.dx - z.X(0)) / (z.X(1) - z.X(0)), 0, 1); let a = lim(z.C(y + p.dy), 0, 10); a = a > 9.75 ? 10 : a < .25 ? 0 : a; lab.set('y', +a.toFixed(1), true); },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, x0, x1, yt, yb, t, R, bx, rail, X, Y } = z, V0 = V(), hid = v().b === 'x' && !M().label, hot = U.hue(V0 / 24), zero = U.hue(0), Q = q(), x = X(u), y = Y(c), mid = (yt + yb) / 2, n = Math.round(V0 / 1.5), rs = sm ? 4.6 : 6, free = state === 'free';
        /* a round window: we are in orbit */
        if (!sm) { g.save(); g.beginPath(); g.arc(37, 42, 27, 0, D.TAU); g.clip(); g.fillStyle = '#02040b'; g.fillRect(8, 12, 60, 60); g.translate(8, 14); D.stars(g, 58, 56, 22, 'window'); D.planet(g, 45, 58, 33, 'earth'); g.restore(); D.ring(g, 37, 42, 28, '#7f86a4', 4); D.ring(g, 37, 42, 31, '#2b3048', 2); }
        /* the space between the plates: the higher the voltage, the warmer. One line of the field for each pair of charges. */
        g.fillStyle = D.fade(g, 0, yt, 0, yb, [U.css(hot, .2 + V0 / 70), U.css(U.hue(V0 / 40), .1 + V0 / 300), U.css(zero, .05)]); g.fillRect(x0, yt, x1 - x0, yb - yt);
        for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * (i + .5) / n; D.line(g, a, yt + 2, a, yb - 2, 'rgba(186,172,255,.3)', 1.2); [.3, .72].forEach(k => { const b = yt + (yb - yt) * k + (i % 2) * 9; g.beginPath(); g.moveTo(a, b + 5); g.lineTo(a - 3.4, b - 3); g.lineTo(a + 3.4, b - 3); g.closePath(); g.fillStyle = 'rgba(196,184,255,.6)'; g.fill(); }); }
        /* battery and wires */
        const bh = Math.min(sm ? 96 : 138, (yb - yt) * .55), bw = sm ? 38 : 56; U.wire(g, [[bx, mid - bh / 2 + 3], [bx, yt - t / 2], [x0 + 4, yt - t / 2]], hot, sm ? 2.6 : 3.2); U.wire(g, [[bx, mid + bh / 2 - 2], [bx, yb + t / 2], [x0 + 4, yb + t / 2]], zero, sm ? 2.6 : 3.2); U.cell(g, bx, mid + bh / 2, bw, bh, hid ? '?' : V0 + ' V');
        U.plate(g, x0, yt - t, x1 - x0, t, hot); U.plate(g, x0, yb, x1 - x0, t, zero); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * (i + .5) / n; U.sig(g, a, yt - t / 2, rs, 1, 1, .5); U.sig(g, a, yb + t / 2, rs, -1, 1, .5); }
        D.text(g, 'plus plate', (x0 + x1) / 2, yt - t - 11, { a: 'center', s: 13, b: 600, c: '#ffb3a8' }); D.text(g, 'minus plate', (x0 + x1) / 2, yb + t + 12, { a: 'center', s: 13, b: 600, c: '#a9cbff' });
        /* the rail with the glass rod. After the second task it carries the voltage of every height. */
        D.box(g, rail - 2, yt - 4, 4, yb - yt + 8, 2, D.fade(g, rail - 2, 0, rail + 2, 0, ['#565c78', '#c4c9da', '#4b5068'])); const known = M().ratio && !hid, YV = a => Y(10 * a / V0); if (known) (sm ? [0, .5, 1] : [0, .25, .5, .75, 1]).forEach(k => { const a = k * V0; D.line(g, rail + 2, YV(a), rail + 8, YV(a), '#c4c9da', 1.4); D.text(g, L.fix(a, a % 1 ? 1 : 0) + ' V', rail + 12, YV(a), { s: 13, b: 700, c: U.css(U.hue(a / 24)) }); });
        if (state !== 'rest') { const end = free ? x + R + (sm ? 16 : 26) : x + R - 1, cy = free ? Y(from) : y; if (end < rail - 2) { D.line(g, end, cy, rail, cy, 'rgba(190,226,255,.75)', sm ? 3 : 4); D.line(g, end, cy - 1, rail, cy - 1, 'rgba(255,255,255,.7)', 1); } D.box(g, rail - 7, cy - 9, 14, 18, 3, D.fade(g, rail - 7, 0, rail + 7, 0, ['#5d6486', '#aab1cc', '#4c5270']), '#c4c9da', 1); if (!free) D.ring(g, x, y, R + 2.5, 'rgba(200,232,255,.85)', 2); }
        /* the bead, and the forces on it: equally long while you carry it slowly */
        if (flash) U.light(g, () => D.glow(g, x, y, 46 * (1.4 - flash * .4), [255, 214, 140], .75 * flash)); D.charge(g, x, y, R, Q);
        const d = Q > 0 ? 1 : -1, l = 14 + 8 * Math.sqrt(Math.abs(Q) * V0), arrow = (dx, k, col, s, a) => { const y1 = k > 0 ? Math.min(y, yb - 3 - l) : Math.max(y, yt + 3 + l), at = dx < 0 ? .62 : Math.abs(y1 - y) > 8 ? -.03 : .45; D.arrow(g, x + dx, y1, x + dx, y1 + k * l, col, sm ? 3.2 : 4); D.text(g, s, x + dx + (a === 'right' ? -8 : 8), y1 + k * l * at, { a, s: 13, b: 700, c: col, halo: '#0b0c16' }); };
        if (state !== 'rest' && (moved || c > .3)) { const wide = x - x0 > (sm ? 58 : 118); arrow(-R - 6, d, D.c.force, sm ? 'force' : 'electric force', wide ? 'right' : 'left'); if (!free) arrow(R + 7, -d, D.c.mint, sm ? 'you' : 'your push', 'left'); }
        const near = x > x1 - (sm ? 66 : 74); D.text(g, U.sign(Q, 0) + ' nC', x + (near ? -R - 14 : R + 14), lim(y + (near ? -d : d) * (R + 11), yt + 10, yb - 10), { a: near ? 'right' : 'left', s: 13.5, b: 700, c: '#fff', halo: '#0b0c16' }); if (!moved && state === 'rod') D.handle(g, x + (sm ? 26 : 32), y - 2, 'y');
        /* the two energies */
        const E = stored(c), K = motion(), nJ = a => a < .5 ? '' : L.fix(a, 0) + ' nJ'; D.bars(g, w - (sm ? 88 : 150), yt + 12, sm ? 86 : 132, yb - yt - 12, [['stored', E, D.c.gold, nJ(E)], ['motion', K, D.c.vel, nJ(K)]], 100);
        if (moved) D.text(g, 'arrows not to scale', w - 8, sm ? 13 : h - 10, { a: 'right', s: 12.5, c: '#8f93aa' });
      }
    };
  };

  /* ---------- an electron gun ----------
     4 cm from the hot wire to the plate with the hole, then free flight to a screen. Shown 100 million times slower than it is. */
  const LONG = .04, SLOW = 1e8, fast = V => Math.sqrt(2 * U.E0 * V / U.ME), mio = V => L.num(fast(V) / 1e6, 3);
  L.sims.gun = lab => {
    const v = () => lab.v, M = () => lab.memo.t, V = () => v().V, shots = () => lab.memo.shots = lab.memo.shots || []; let run = false, t = 0, glow = 0, far = .06, done = '';
    const T1 = () => 2 * LONG / fast(V()), at = q => { if (v().swap) return .0016 * Math.sin(Math.PI * lim(q * SLOW / .9, 0, 1)); const a = T1(); return q < a ? LONG * (q / a) ** 2 : LONG + fast(V()) * (q - a); }, vel = q => v().swap ? 0 : fast(V()) * Math.min(1, q / T1());
    const over = () => {
      run = false; done = v().swap ? 'back' : 'hit'; if (v().swap) { lab.note('The electron does not get away from the wire.', 'ok'); return lab.hit('swap'); }
      glow = 1; const U0 = V(), k = fast(U0) / fast(100), s = shots(), i = s.indexOf(U0); if (i >= 0) s.splice(i, 1); s.push(U0); while (s.length > 4) s.shift(); lab.save(); lab.note(L.fix(U0, 0) + ' eV, that is ' + L.sci(U0 * U.E0) + ' J, and ' + mio(U0) + ' million m/s.', 'ok');
      if (!M().go) { if (U0 === 100) lab.hit('go'); return; } if (Math.abs(U0 - 400) < 5) lab.hit('twice'); else if (Math.abs(U0 - 900) < 10 && M().twice) lab.hit('three'); else if (!M().three && U0 !== 100) lab.note(mio(U0) + ' million m/s. That is ' + L.num(k, 3) + ' times as fast as with 100 V.', 'no');
    };
    return {
      controls: [
        { k: 'V', name: 'Voltage', min: 10, max: 1000, step: 10, jump: 10, def: 100, unit: 'V', dec: 0, typed: true },
        { k: 'swap', type: 'check', name: 'Swap plus and minus', def: false },
        { k: 'go', type: 'button', name: 'Fire an electron', main: true, press() { t = 0; run = true; done = ''; glow = 0; lab.note(''); } }],
      change() { run = false; t = 0; done = ''; glow = 0; lab.note(''); },
      meters: [{ name: 'Energy of motion', val: () => L.fix(v().swap ? 0 : V() * Math.min(1, at(t) / LONG), 0) + ' eV' }, { name: 'Speed', val: () => t && !v().swap ? L.sci(vel(t)) + ' m/s' : '0 m/s' }],
      tasks: [
        { id: 'go', ask: 'Leave the voltage at 100 V and fire. How fast is the electron when it flies through the hole?', say: 'It flies through the hole at 5.93 million m/s. It fell through 100 V, so it has an energy of 100 eV.' },
        { id: 'twice', ask: 'Now make it twice as fast. How many volts does that take? Guess before you try.', hint: 'The energy of motion grows with the square of the speed. How many times as much energy does twice the speed need?', say: 'It takes 400 V. Twice the speed needs four times the energy, so it needs four times the voltage.' },
        { id: 'three', ask: 'And three times as fast as with 100 V?', hint: 'Twice as fast took 2 \u00d7 2 = 4 times the voltage.', say: 'That takes 900 V. Three times the speed needs nine times the energy.' },
        { id: 'swap', ask: 'Swap plus and minus, and fire again. What does the electron do?', say: 'It stays at the wire. A minus charge falls toward plus, and now plus is behind it.' }],
      height: w => w < 600 ? 360 : 400,
      describe: () => 'An electron gun: a hot wire at the ' + (v().swap ? 'plus' : 'minus') + ' plate on the left, a ' + (v().swap ? 'minus' : 'plus') + ' plate with a hole, and a screen on the right. The voltage is ' + V() + ' volts. Below, the energy of the electron is drawn as a hill that goes ' + (v().swap ? 'up' : 'down') + ' toward the plate with the hole.' + (done === 'hit' ? ' The electron has reached the screen at ' + mio(V()) + ' million meters per second.' : done === 'back' ? ' The electron has stayed at the wire.' : ''),
      tick(dt) { glow = Math.max(0, glow - dt * .7); if (run) { t += dt / SLOW; if (v().swap ? t * SLOW > .9 : at(t) >= LONG + far) over(); } return run || glow > 0; },
      draw(g, w, h) {
        if (w < 150) return;
        const sm = w < 600, xa = sm ? 56 : 92, xb = xa + (w - xa) * (sm ? .42 : .4), S = (xb - xa) / LONG, xs = w - (sm ? 20 : 44), ty = 14, th = Math.round(h * (sm ? .37 : .4)), my = ty + th / 2, ph = th * .36, U0 = V(), sw = v().swap, base = h - 24, top = ty + th + (sm ? 46 : 52), H = base - top, el = [111, 200, 255]; far = (xs - xb) / S;
        /* the glass tube, the hot wire, the plate with the hole, the screen */
        D.box(g, xa - (sm ? 34 : 50), ty, xs - xa + (sm ? 48 : 78), th, th * .3, 'rgba(150,180,255,.05)', 'rgba(190,210,255,.45)', 1.5); D.line(g, xb - 60, ty + 5, xs - 80, ty + 5, 'rgba(255,255,255,.13)', 3);
        const n = sm ? 3 : 5; for (let i = 0; i < n; i++) { const y = my + ph * 1.7 * ((i + .5) / n - .5), a = sw ? 1 : -1, m = (xa + xb) / 2, k = (.25 + .55 * U0 / 1000); if (Math.abs(y - my) < 5) continue; D.line(g, xa + 12, y, xb - 8, y, 'rgba(186,172,255,' + k + ')', 1.2); g.beginPath(); g.moveTo(m + 6 * a, y); g.lineTo(m - 4 * a, y - 4); g.lineTo(m - 4 * a, y + 4); g.closePath(); g.fillStyle = 'rgba(196,184,255,' + Math.min(1, k + .3) + ')'; g.fill(); }
        const warm = U.hue(U0 / 1000 * .8 + .2), cold = U.hue(0), lc = sw ? warm : cold, rc = sw ? cold : warm, plate = (x, y, l, c) => { D.box(g, x - 4, y, 8, l, 2, D.fade(g, x - 4, 0, x + 4, 0, ['#676d88', '#dfe3f0', '#5b6079'])); g.save(); g.globalAlpha = .3; D.box(g, x - 4, y, 8, l, 2, U.css(c)); g.restore(); };
        /* the supply hangs below, with one wire to each plate */
        const by = ty + th + (sm ? 15 : 17), bm = (xa + xb) / 2; U.wire(g, [[bm, by], [xa, by], [xa, my + ph]], lc, 2.4); U.wire(g, [[bm, by], [xb, by], [xb, my + ph]], rc, 2.4); D.lcd(g, bm, by, L.fix(U0, 0) + ' V', { s: 14, w: sm ? 62 : 76 });
        plate(xa, my - ph, 2 * ph, lc); plate(xb, my - ph, ph - 9, rc); plate(xb, my + 9, ph - 9, rc); [-.72, .72].forEach(k => { U.sig(g, xa, my + ph * k, sm ? 6 : 7, sw ? 1 : -1, 1, .5); U.sig(g, xb, my + ph * k, sm ? 6 : 7, sw ? -1 : 1, 1, .5); });
        U.light(g, () => D.glow(g, xa + 11, my, 26, [255, 150, 60], .8)); D.path(g, [[xa + 4, my - 10], [xa + 13, my - 7], [xa + 7, my - 2.5], [xa + 13, my + 2], [xa + 7, my + 6.5], [xa + 4, my + 10]], '#ffd9a0', 2);
        D.box(g, xs, my - ph, 7, 2 * ph, 3, D.fade(g, xs, 0, xs + 7, 0, ['#8ff5c8', '#1f5a48'])); if (glow) U.light(g, () => { D.glow(g, xs + 2, my, 44, [130, 255, 200], .9 * glow); D.dot(g, xs + 2, my, 5, 'rgba(230,255,244,' + glow + ')'); });
        D.text(g, sm ? 'wire' : 'hot wire', xa + 14, my - ph - 9, { a: 'center', s: 13, halo: '#07070d' }); D.text(g, 'screen', xs - 4, my - ph - 9, { a: 'right', s: 13, halo: '#07070d' });
        /* the hill below: how much energy the electron can still lose, to scale */
        const Y = E => base - H * E / 1000, hl = sw ? 0 : U0, hr = sw ? U0 : 0, x0 = sm ? 6 : 20; g.beginPath(); g.moveTo(x0, base); g.lineTo(x0, Y(hl)); g.lineTo(xa + 8, Y(hl)); g.lineTo(xb, Y(hr)); g.lineTo(sw ? xs : xb, Y(hr)); g.lineTo(sw ? xs : xb, base); g.closePath(); g.fillStyle = D.fade(g, 0, Y(1000), 0, base, ['rgba(120,190,255,.55)', 'rgba(60,110,220,.16)']); g.fill();
        D.path(g, [[x0, Y(hl)], [xa + 8, Y(hl)], [xb, Y(hr)], [xs, Y(hr)]], '#8fd0ff', 2.4); D.line(g, x0, base, w - x0, base, '#5d6380', 1.2);
        D.text(g, L.fix(U0, 0) + ' eV', sw ? xb + 8 : x0 + 2, Y(U0) - 13, { s: 14, b: 700, c: '#bfe3ff', halo: '#07070d' }); D.text(g, 'stored energy of the electron, as a hill', x0, base + 13, { s: 12.5, c: '#a9acc2' });
        /* the electron, once in the tube and once on its hill. A dot stays behind every nanosecond. */
        const q = done === 'hit' ? null : at(t), T = done === 'hit' ? 1 : t, end = LONG + far; if (!sw) for (let k = 1; k * 1e-9 <= T && k < 60; k++) { const a = at(k * 1e-9); if (a > end) break; D.dot(g, xa + 8 + a * (S - 8 / LONG * (a < LONG ? 1 : 0)) - (a < LONG ? 0 : 8), my, 2.3, D.c.gold); }
        if (q != null) { const x = q < LONG ? xa + 8 + (xb - xa - 8) * q / LONG : xb + (q - LONG) * S, e = sw ? 0 : U0 * (1 - Math.min(1, q / LONG)), yh = sw ? Y(U0 * q / LONG) : Y(e); U.light(g, () => D.glow(g, x, my, 20, el, .8)); U.sig(g, x, my, sm ? 6 : 7, -1); U.light(g, () => D.glow(g, x, yh - 8, 18, el, .7)); U.sig(g, x, yh - (sm ? 7 : 8), sm ? 6 : 7, -1); }
        if (!sw && T) D.text(g, sm ? 'a dot every nanosecond' : 'one dot every nanosecond', w - (sm ? 8 : 20), ty + th + 14, { a: 'right', s: 12.5, c: D.c.gold });
        /* earlier shots, for comparing */
        const s = shots().slice().sort((a, b) => a - b), gx = xb + (sm ? 26 : 60), gw = w - gx - (sm ? 44 : 76), row = Math.min(20, (H - 14) / 4), up = Math.max(0, 39 + 3 * row - H); if (s.length && !sw) { D.text(g, sm ? 'million m/s' : 'speed at the hole, in million m/s', gx - (sm ? 14 : 0), top - 4 - up, { s: 13, b: 600, c: '#dfe2f0' }); s.forEach((a, i) => { const y = top + 16 - up + i * row; D.text(g, L.fix(a, 0) + ' V', gx + (sm ? 18 : 30), y, { a: 'right', s: 12.5, c: '#dfe2f0' }); const bl = (gw - (sm ? 26 : 40)) * fast(a) / fast(1000); D.box(g, gx + (sm ? 24 : 38), y - 5, bl, 10, 2, a === U0 ? D.c.vel : 'rgba(111,227,255,.45)'); D.text(g, mio(a), gx + (sm ? 24 : 38) + bl + 6, y, { s: 12.5, b: 600, c: '#fff' }); }); }
      }
    };
  };

  /* a bird on a power line in the evening: both feet have the same voltage */
  const bird = host => L.figure(host, {
    dark: true, height: w => w < 520 ? 176 : 190, label: 'A bird sits on a power line in the evening. Under both of its feet the voltage is 7,200 volts, so there is no difference between them. On the ground the voltage is zero.', cap: 'Both feet of the bird are at 7,200 V. The difference between them is almost zero, so nothing drives a current through the bird. If it touched the pole at the same time, that would be deadly.',
    draw(g, w, h) {
      const sm = w < 520; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#171b3a', '#4a3560', '#c4684a', '#f0a45c']); g.fillRect(0, 0, w, h); g.beginPath(); g.moveTo(0, h); g.lineTo(0, h - 22); for (let i = 0; i <= 12; i++) g.lineTo(w * i / 12, h - 20 - 9 * Math.sin(i * 1.7) - 5 * Math.sin(i * 3.1)); g.lineTo(w, h); g.closePath(); g.fillStyle = '#140d1c'; g.fill();
      const px = w * .11; D.box(g, px - 5, 26, 10, h, 1, '#150e1e'); D.box(g, px - 38, 40, 76, 7, 1, '#150e1e'); [-30, 30].forEach(k => D.box(g, px + k - 4, 29, 8, 12, 2, '#6d5a7c')); const x0 = px + 30, m = w * .62, Y = x => 29 + 50 * (1 - ((x - m) / (m - x0)) ** 2), line = []; for (let x = x0; x <= w + 6; x += 6) line.push([x, Y(x)]); D.path(g, line, '#120b1a', 2.6);
      /* the bird */
      const bx = w * (sm ? .52 : .5), by = Y(bx), s = sm ? 21 : 25; g.save(); g.translate(bx, by); g.fillStyle = '#0d0815'; g.strokeStyle = '#0d0815'; g.lineWidth = 2; [-.24, .26].forEach(k => { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s + 1, -s * .5); g.stroke(); }); g.beginPath(); g.ellipse(0, -s * .95, s * .82, s * .55, -.32, 0, D.TAU); g.fill(); g.beginPath(); g.arc(s * .62, -s * 1.5, s * .36, 0, D.TAU); g.fill(); g.beginPath(); g.moveTo(s * .9, -s * 1.62); g.lineTo(s * 1.32, -s * 1.47); g.lineTo(s * .92, -s * 1.36); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-s * .55, -s * .95); g.lineTo(-s * 1.75, -s * .35); g.lineTo(-s * 1.55, -s * .7); g.lineTo(-s * .4, -s * 1.3); g.closePath(); g.fill(); g.beginPath(); g.ellipse(-s * .12, -s * .98, s * .5, s * .26, -.35, 0, D.TAU); g.fillStyle = '#2a1c36'; g.fill(); D.dot(g, s * .7, -s * 1.56, 2, '#ffd9a0'); g.restore();
      [[-1, 'right'], [1, 'left']].forEach(([k, a]) => { const fx = bx + k * s * .25, tx = bx + k * (sm ? 34 : 46), ty = by + 32; D.dot(g, fx, by, 3.4, D.c.gold); D.line(g, fx, by, tx - k * 4, ty - 7, D.c.gold, 1.2); D.text(g, '7,200 V', tx, ty, { a, s: 14, b: 700, c: '#ffe1a8', halo: '#2a1626' }); }); D.text(g, 'ground: 0 V', w - 12, h - 11, { a: 'right', s: 13.5, b: 700, c: '#d9dcec', halo: '#140d1c' });
    }
  });

  L.stop({
    id: 'hill', n: 1, title: 'What is a volt?', why: 'Every battery has a number of volts on it. What does this number tell you?', secs: ['19.1'], min: 25,
    gist: 'A voltage is the energy for each coulomb of charge. A battery lifts charges, and when they fall, they give this energy back.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'You lift a book from the floor to a shelf. Then you lift it to another shelf, twice as high above the floor. How much energy has it stored there, compared with the first shelf?', a: 1, options: [['The same', 'Lifting takes work. Where would the extra work go?'], ['Twice as much', 'Right. Twice as high takes twice the work, and the book stores it.'], ['Four times as much', 'Four times is right for the energy of motion at twice the speed. For the height, nothing is squared.']] } },

      { t: 'text', title: 'Before you start', body: ['<p>Four facts are all you need for this chapter:</p><ul><li>There are two kinds of electric charge, <b>plus</b> and <b>minus</b>. Unlike charges attract each other. Like charges push each other away.</li><li>Charge is measured in <b>coulombs</b>, C. In one second, about one coulomb flows through a small 12 W lamp in a car.</li><li>In metal, only the <b>electrons</b> can move. They are tiny, and their charge is minus. A thing with too many electrons has a minus charge. With too few, it has a plus charge.</li><li>Energy is measured in <b>joules</b>, J. Lifting an apple by one meter takes about 1\u00a0J.</li></ul>'] },

      { t: 'guess', ask: 'A car battery gives 12 V. Eight small AA cells, one behind the other, also give 12 V. What is the difference?', a: 2, options: [
        { t: 'There is none: 12 V is 12 V', say: 'For one coulomb that is true. Both give it 12 J. But the car battery can do this for about 200,000 coulombs before it is empty, and the small cells for about 9,000.' },
        { t: 'The car battery gives each charge a harder push', say: 'Each coulomb gets 12 J from the car battery, and 12 J from the small cells, too. The difference is how many coulombs they can lift.' },
        { t: 'The car battery can lift much more charge', say: 'Yes. Both give 12 J to each coulomb. But the car battery can do it for about 200,000 coulombs before it is empty, and the small cells for about 9,000.' }] },

      { t: 'lab', sim: 'lift', title: 'Carry a charge uphill', intro: 'A battery charges two metal plates. Drag the foam bead from the minus plate to the plus plate. You are on a space station, where everything floats, and there is no air between the plates. So only the electric force counts. (The units nC and nJ are a billionth of a coulomb and a billionth of a joule.)' },

      { t: 'text', title: 'Voltage is height for charges', verdict: true, body: [
        '<p>To carry a plus charge to the plus plate, you have to put in energy, as if you carried a stone up a hill. When you let go, you get the energy back.</p><p>Twice the charge needs twice the energy. But with the same battery, the energy for <b>each coulomb</b> is always the same. This number is the <b>voltage</b>:</p>',
        '<div class="eq">*V* = ' + F('energy', '*q*') + ' <small>One volt is one joule for each coulomb: 1 V = 1 J/C. For a charge *q*, the energy is *qV*. The slanted *V* is the voltage, the upright V is its unit, the volt.</small></div>',
        '<p>So a battery works like an elevator for charges. Plus is the high side, minus is the low side.</p><ul><li>A <b>plus charge</b> falls from high voltage to low voltage.</li><li>A <b>minus charge</b> falls the other way, from low voltage to high voltage.</li></ul><p>A voltage is always a difference between two places, like a height. Your book calls it <b>potential difference</b>, \u0394*V*.</p>',
        bird] },

      { t: 'sort', title: 'Charge, voltage or energy?', ask: 'People mix up these three words. Which one is each sentence about?', cats: ['Charge', 'Voltage', 'Energy'], miss: 'Not that one. What would you count here: coulombs, joules, or joules for each coulomb?', items: [
        ['It flows through the wire when a lamp is on.', 0, 'Right. Charge flows. Voltage does not flow, it is a difference between two places.'],
        ['A thin AAA cell and a thick D cell have the same: 1.5.', 1, 'Right. The chemistry inside is the same, so each coulomb gets 1.5 J. The thick cell can do it for more coulombs.'],
        ['In the lamp, it turns into light and heat.', 2, 'Right. The charge flows on and returns to the battery. Its energy stays in the lamp.'],
        ['It tells you how many joules each coulomb gets.', 1, 'Right. That is what a volt is.'],
        ['When the battery is empty, this is used up.', 2, 'Right. As much charge goes into the battery as comes out of it. What is used up is the energy.']] },

      { t: 'lab', sim: 'gun', title: 'An electron falls', intro: 'A hot wire sets electrons free. One of them falls toward the plus plate and flies out through a hole. Its energy is given in <b>electron volts</b>: 1 eV is what one electron gets from one volt. Everything is shown 100 million times slower than it is: the gold dots are only a billionth of a second apart.' },

      { t: 'text', title: 'A small unit for small charges', body: [
        '<p>The electron loses the stored energy *qV*. The same amount appears as energy of motion:</p><div class="eq">*qV* = \u00bd*mv*^{2} <small>The speed is squared. That is why twice the speed needs four times the voltage.</small></div>',
        '<p>One electron has a charge of only 1.60 \u00d7 10^{\u221219}\u00a0C, so its energies are tiny numbers in joules. That is what the electron volt is for: the energy that one electron gets from one volt.</p><div class="eq">1 eV = 1.60 \u00d7 10^{\u221219}\u00a0J <small>An electron that falls through 100 V gets 100 eV.</small></div>',
        '<p>In a battery, a chemical reaction gives each electron only a few eV. That is why one single cell has between about 1 V and 4 V, no matter how big it is. For 12 V you need several cells in a row.</p>'] },

      { t: 'example', title: 'What is in a phone battery?', ask: 'A phone battery has a voltage of 3.85 V. Fully charged, it can move 14,400 C. How much energy does it hold, and how long can it feed a phone that uses 2.00 W?', steps: [
        ['The voltage tells you the energy for each coulomb.', '3.85 V = 3.85 J/C'],
        ['Multiply by the number of coulombs.', 'energy = *qV* = 14,400 C \u00d7 3.85 V = 55,440 J'],
        ['The phone uses 2.00 J in each second.', 'time = ' + F('55,440 J', '2.00 J/s') + ' = 27,720 s = 7.70 h'],
        ['Is that much energy? One teaspoon of sugar holds more, about 67,000\u00a0J.', '']] },

      { t: 'faded', ask: 'A cordless drill has an 18.0 V battery. To drill one hole, it needs 2,700 J.', lines: [
        { line: 'The charge that has to move for one hole:', ans: 150, unit: 'C', traps: [[48600, 'You multiplied. Each coulomb brings 18.0 J. How many of them make 2,700 J?'], [18 / 2700, 'That is upside down.']], hint: 'Each coulomb brings 18.0 J. How many coulombs make 2,700 J?', steps: ['*q* = energy / *V* = 2,700 / 18.0 = 150 C'] },
        { line: 'The energy in the full battery, which can move 14,400 C, in kJ:', ans: 259.2, unit: 'kJ', traps: [[800, 'You divided. Every one of the 14,400 coulombs gets 18.0 J.'], [259200, 'That is in joules. 1 kJ is 1,000 J.'], [.8, 'You divided. Every one of the 14,400 coulombs gets 18.0 J.']], hint: 'energy = *qV*. Then divide by 1,000 to get kJ.', steps: ['energy = *qV* = 14,400 \u00d7 18.0 = 259,200 J', 'That is 259 kJ.'] },
        { line: 'The number of holes until the battery is empty:', ans: 96, unit: 'holes', traps: [[.0104167, 'That is upside down.'], [96000, 'Use the same unit for both energies: 259,200 J and 2,700 J.'], [.096, 'Use the same unit for both energies: 259,200 J and 2,700 J.']], hint: 'How many times does one hole fit into the full battery? You can use the coulombs or the joules.', steps: ['259,200 J / 2,700 J = 96 holes', 'Or with the charge: 14,400 C / 150 C = 96'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const q = r.pick([2, 2.5, 3, 4, 5, 6, 8]), V = r.pick([1.5, 6, 9, 24, 48]), W = q * V, Q = L.num(q) + ' nC', v = L.num(V), up = r() < .5; if (r() < .5) return { ask: 'A battery of ' + v + ' V charges two plates. You ' + (up ? 'carry a charge of +' + Q + ' from the minus plate to the plus plate. How much energy do you put in, in nJ?' : 'let a charge of +' + Q + ' fall from the plus plate to the minus plate. How much energy does it get, in nJ?'), ans: W, unit: 'nJ', traps: [[V / q, 'You divided. Each nC takes ' + v + ' nJ. How much does ' + Q + ' take?'], [q / V, 'You divided. Multiply the charge by the voltage.']].slice(0, q === V ? 1 : 2), hint: 'The voltage is the energy for each coulomb. So energy = *qV*, and nC times V gives nJ.', steps: ['energy = *qV* = ' + Q + ' \u00d7 ' + v + ' V = ' + L.num(W) + ' nJ'] };
          return { ask: 'It takes ' + L.num(W) + ' nJ to carry a charge of +' + Q + ' from one metal plate to another. What is the voltage between the plates?', ans: W / q, unit: 'V', traps: [[W * q, 'You multiplied. A volt is a joule for <b>each</b> coulomb, so divide.'], [q / W, 'That is upside down. Divide the energy by the charge.']], hint: 'How much energy is it for each nC?', steps: ['*V* = energy / *q* = ' + L.num(W) + ' nJ / ' + Q + ' = ' + L.num(W / q) + ' V'] };
        }
        if (k % 3 === 1) {
          const [what, V, lo, hi, st] = r.pick([['A flashlight cell', 1.5, 3000, 9900, 100], ['The battery of a camera', 7.2, 4000, 9500, 100], ['The battery of a scooter', 48, 36000, 72000, 1000], ['A car battery', 12, 90000, 250000, 5000], ['The battery of a cordless saw', 36, 9000, 22000, 500]]), q = r.step(lo, hi, st), E = +(q * V / 1000).toFixed(3), kJ = +E.toPrecision(3) === E ? L.num(E) : L.num(E, 5).replace(/\.?0+$/, ''); if (r() < .6) return { ask: what + ' has a voltage of ' + L.fix(V, V < 10 ? 2 : 1) + ' V and can move ' + L.fix(q, 0) + ' C before it is empty. How much energy does it hold, in kJ?', ans: E, unit: 'kJ', traps: [[q * V, 'That is in joules. 1 kJ is 1,000 J.'], [q / V, 'You divided. Every coulomb gets ' + L.fix(V, V < 10 ? 2 : 1) + ' J, so multiply.'], [q / V / 1000, 'You divided. Every coulomb gets ' + L.fix(V, V < 10 ? 2 : 1) + ' J, so multiply.']], hint: 'energy = *qV*. Then change J to kJ.', steps: ['energy = *qV* = ' + L.fix(q, 0) + ' C \u00d7 ' + L.fix(V, V < 10 ? 2 : 1) + ' V = ' + L.fix(q * V, 0) + ' J', 'That is ' + kJ + ' kJ.'] };
          const e = kJ, J = L.fix(q * V, 0), v = L.fix(V, V < 10 ? 2 : 1); return { ask: what + ' has a voltage of ' + v + ' V. So far it has given off ' + e + ' kJ of energy. How much charge has it moved?', ans: q, unit: 'C', traps: [[E * 1000 * V, 'You multiplied. Each coulomb brings ' + v + ' J. How many of them make ' + J + ' J?'], [E / V, 'Change kJ to J first: ' + e + ' kJ is ' + J + ' J.'], [V / E / 1000, 'That is upside down.']], hint: 'Each coulomb brings ' + v + ' J. Change kJ to J first.', steps: [e + ' kJ = ' + J + ' J', '*q* = energy / *V* = ' + J + ' J / ' + v + ' V = ' + L.fix(q, 0) + ' C'] };
        }
        const V = r.pick([25, 40, 60, 75, 150, 250, 400, 650, 800, 1500, 2500, 5000]), v = L.num(V), J = V * U.E0; if (r() < .55) return { ask: r.pick(['An electron falls from the minus plate to the plus plate. The voltage between them is ', 'In a tube, an electron falls through a voltage of ', 'An electron starts at rest and falls through a voltage of ']) + v + ' V. How much energy does it get, in joules?', ans: J, unit: 'J', sci: true, traps: [[V, 'That is its energy in eV. Multiply by 1.60 \u00d7 10^{\u221219} to get joules.'], [V / U.E0, 'You divided. One eV is a tiny part of a joule, so multiply by 1.60 \u00d7 10^{\u221219}.'], [U.E0 / V, 'You divided. Multiply the charge of the electron by the voltage.']], hint: 'It gets ' + v + ' eV. One eV is 1.60 \u00d7 10^{\u221219}\u00a0J.', steps: ['energy = ' + v + ' eV', '= ' + v + ' \u00d7 1.60 \u00d7 10^{\u221219}\u00a0J = ' + L.sci(J) + ' J'] };
        const [ion, n] = r.pick([['A calcium ion', 2], ['A magnesium ion', 2], ['An aluminum ion', 3], ['A helium nucleus', 2]]); return { ask: ion + ' has a charge of +' + n + '*e*: ' + (n === 2 ? 'twice' : 'three times') + ' the charge of a proton. It falls through a voltage of ' + v + ' V. How much energy does it get, in eV?', ans: n * V, unit: 'eV', traps: [[V, 'That would be right for a charge of one *e*. This one has ' + n + '.'], [V / n, 'More charge gets more energy, not less.']], hint: 'A charge of one *e* would get ' + v + ' eV. And ' + n + '*e*?', steps: ['one *e*: ' + v + ' eV', n + '*e*: ' + n + ' \u00d7 ' + v + ' eV = ' + L.num(n * V) + ' eV'] };
      } },

      { t: 'check', qs: [
        { ask: 'You let go of an electron halfway between a plus plate and a minus plate. Where does it go?', a: 1, options: [['To the minus plate', 'A plus charge would do that. But an electron is negative.'], ['To the plus plate', 'Right. A minus charge falls from low voltage to high voltage.'], ['It stays in the middle', 'Halfway up a hill, a stone does not stay either. There is a force on it.']] },
        { ask: 'Someone says: \u201c12 volts flow through this lamp.\u201d What would you answer?', a: 0, options: [['Charge flows through the lamp. The 12 V is between its two ends.', 'Right. Each coulomb that flows through leaves 12 J in the lamp.'], ['That is right, volts flow from plus to minus.', 'A volt is a joule for each coulomb. It is a difference between two places, like a height, and a height does not flow.'], ['No charge flows either, because the lamp uses it up.', 'As much charge comes out of the lamp as goes into it. What it leaves behind is energy.']] },
        { ask: 'Why can a bird sit on a wire at 7,200 V?', a: 2, options: [['Its feet are so dry that nothing gets through them.', 'Dry skin would not stop 7,200 V. If the bird touches the wire and the pole at the same time, it is killed.'], ['It is too small for a current.', 'Small animals are killed when they touch the wire and the pole at the same time.'], ['Both of its feet have nearly the same voltage.', 'Right. What counts is the difference between two places, and here there is almost none.']] },
        { ask: 'Two electrons start at rest. One falls through 100 V, the other one through 400 V. The second one ends up', a: 1, options: [['four times as fast', 'It has four times the energy. But the energy goes with the square of the speed.'], ['twice as fast', 'Right. Four times the energy is twice the speed, because 2 \u00d7 2 = 4.'], ['just as fast, because they are the same kind of particle', 'They have the same mass. But the second one gets more energy.']] }] },

      { t: 'book', secs: ['19.1'], look: ['How the book defines potential difference, and why it writes \u0394*V*.', 'The comparison of a small battery and a large one with the same voltage.', 'The electron volt, and the picture of the electron gun.'], q: { ask: 'A 12.0 V battery runs the lights and a small fan in a parked van. Overnight it moves 45,000 C. How much energy does it give off, in kJ?', ans: 540, unit: 'kJ', traps: [[540000, 'That is in joules. 1 kJ is 1,000 J.'], [3750, 'You divided. Each coulomb gets 12.0 J, so multiply.'], [3.75, 'You divided. Each coulomb gets 12.0 J, so multiply.']], hint: 'energy = *qV*, and then change J to kJ.', steps: ['energy = *qV* = 45,000 C \u00d7 12.0 V = 540,000 J', 'That is 540 kJ.'] } },

      { t: 'tell', ask: 'A friend asks: \u201cIt says 1.5 V on my battery. What does that mean?\u201d Explain it, and use the word energy.', model: 'It means that every coulomb of charge gets 1.5 joules of energy. The battery lifts charges from its low side to its high side. In a flashlight they fall back through the lamp and leave this energy there, as light and heat. The number does not tell you how many coulombs the battery can lift before it is empty. For that, look at its size.', points: ['1.5 V means 1.5 joules for each coulomb.', 'The battery lifts charges, and in the lamp they give the energy back.', 'The voltage says nothing about how long the battery lasts.'] }
    ]
  });
})();
