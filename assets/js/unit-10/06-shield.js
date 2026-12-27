/* Stop 6. A can in an even field, and how much charge fits on a metal ball. OpenStax 18.7, 18.8 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u10, F = L.frac, TAU = D.TAU, lim = U.lim, A = 10, HIGH = 56;

  /* A tall round can stands in the even field between two plates and is seen from above. Everything is in centimeters from its middle, y upward, its radius is A.
     Metal: the exact answer for a long round conductor. The charges that have moved make a field of the strength made inside, against the outer one, until nothing is left. Plastic: the exact answer for a thin wall (2.5 times easier to polarize than air). */
  L.sims.cage = lab => {
    const v = () => lab.v, M = () => lab.memo.t; let made = 0, from = 0, p = 1, held = false, moved = false, spots = [];
    const metal = () => v().can === 'metal', E0 = () => v().E, dip = () => metal() ? made / E0() : v().can === 'plastic' ? .0501 : 0, rest = () => metal() ? 1 - made / E0() : v().can === 'plastic' ? .9785 : 1, calm = () => p >= 1;
    const E = (x, y) => { const q = x * x + y * y, f = E0(); if (q < A * A - 1e-6) return [f * rest(), 0]; const k = dip() * A * A / (q * q); return [f * (1 + k * (x * x - y * y)), f * k * 2 * x * y]; }, size = () => Math.hypot(...E(v().x, v().y)), R = () => Math.hypot(v().x, v().y);
    const again = () => { from = metal() ? made : 0; made = from; p = metal() && Math.abs(from - E0()) > .5 ? 0 : 1; spots = []; if (L.calm() && metal()) { p = 1; made = E0(); } };
    const geo = (w, h) => { const S = h / HIGH; return { sm: w < 600, S, X: x => w / 2 + x * S, Y: y => h / 2 - y * S, W: (w / 2 - (w < 600 ? 13 : 20)) / S, xm: Math.min(26, (w / 2 - 34) / S), ym: Math.min(22, HIGH / 2 - 4) }; };
    return {
      controls: [
        { k: 'can', type: 'pick', name: 'Can', options: [['none', 'None'], ['plastic', 'Plastic'], ['metal', 'Metal']], def: 'none' },
        { k: 'E', name: 'Field between the plates', min: 500, max: 2000, step: 100, jump: 500, def: 1000, unit: 'N/C', dec: 0 },
        { k: 'x', name: 'Sensor, left and right', min: -26, max: 26, step: 1, jump: 1, def: -20, unit: 'cm', dec: 0 },
        { k: 'y', name: 'Sensor, down and up', min: -22, max: 22, step: 1, jump: 1, def: 12, unit: 'cm', dec: 0 }],
      change(k) { if (k === 'can' || k === 'E') again(); else moved = true; },
      meters: [{ name: '<span style="color:' + D.c.field + '">Field at the sensor</span>', val: () => (size() < .5 ? '0' : L.num(size(), 4)) + ' N/C' }, { name: 'Without the can', val: () => L.num(E0(), 4) + ' N/C' }],
      tasks: [
        { id: 'plastic', ask: 'Put the plastic can into the field. Then move the sensor into the can. How much of the field is left in there?', when: () => v().can === 'plastic' && R() < 7.5 && !held, hold: .7, say: 'Nearly all of it. Plastic does not keep an electric field out.' },
        { id: 'metal', ask: 'Now take the metal can. Measure at three places inside.', count: () => Math.min(3, spots.length) + ' of 3', when: () => metal() && calm() && spots.length > 2, hold: .4, say: 'It is zero everywhere inside. The field pushed electrons to one side of the metal. They stopped when their own field canceled the outer one in there.' },
        { id: 'more', ask: 'Leave the sensor inside, and turn the field up to 2,000 N/C. Does some of it get in now?', when: () => metal() && calm() && E0() === 2000 && R() < 8.5, hold: .9, say: 'No, it is still zero. More electrons move, and they stop only when nothing pushes them anymore.' },
        { id: 'max', ask: 'Now look outside. Where is the field near the metal can strongest? Move the sensor along the metal.', hint: 'Where are the lines closest together? Put the sensor right on the metal there.', when: () => metal() && calm() && !held && size() > 1.97 * E0(), hold: .7, say: 'At the two ends, left and right. The charges crowd together there, and the field is twice as strong as without the can.' }],
      height: w => w < 600 ? 350 : 400,
      describe: () => 'Two charged plates, plus on the left and minus on the right, with a field of ' + L.num(E0(), 4) + ' newtons per coulomb between them. ' + ({ none: 'There is no can between them. ', plastic: 'A plastic can stands in the middle. The lines go through it. ', metal: 'A metal can stands in the middle. Lines end on its left side, where electrons have gathered, and begin again on its right side. ' })[v().can] + 'The sensor is ' + (R() < A && v().can !== 'none' ? 'inside the can' : Math.abs(v().x) + ' centimeters ' + (v().x < 0 ? 'left' : 'right') + ' of the middle') + '. It shows ' + (size() < .5 ? 'zero' : L.num(size(), 4) + ' newtons per coulomb') + '.',
      tick(dt) {
        if (metal() && p < 1) { p = Math.min(1, p + dt / 1.5); const u = 1 - (1 - p) ** 2; made = p >= 1 ? E0() : from + (E0() - from) * u; }
        if (metal() && calm() && R() < 8.6 && !spots.some(q => Math.hypot(q[0] - v().x, q[1] - v().y) < 4.5)) { spots.push([v().x, v().y]); lab.drawTasks(); } return held || p < 1;
      },
      grab: (x, y, w, h, reach) => { const z = geo(w, h), a = z.X(v().x), b = z.Y(v().y); return Math.hypot(x - a, y - b) < 14 + reach * .8 ? { dx: a - x, dy: b - y } : null; },
      drag(g, x, y, w, h) { held = true; const z = geo(w, h); let X = lim((x + g.dx - w / 2) / z.S, -z.xm, z.xm), Y = lim((h / 2 - y - g.dy) / z.S, -z.ym, z.ym); const r = Math.hypot(X, Y); if (v().can !== 'none' && Math.abs(r - A) < 1.3) { X *= A / r; Y *= A / r; if (Math.abs(Y) < 1.2) { X = Math.sign(X) * A; Y = 0; } } lab.set('x', +X.toFixed(2), true); lab.set('y', +Y.toFixed(2), true); },
      drop() { held = false; if (Math.abs(R() - A) > .02) { lab.set('x', Math.round(v().x), true); lab.set('y', Math.round(v().y), true); } },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, S, X, Y, W } = z, n = Math.round(E0() / 100), gap = HIGH / n, kind = v().can, d = dip(), a = A * S, x = X(v().x), y = Y(v().y), lab2 = U.labels(g, w, h), { busy, put } = lab2, rs = Math.min(sm ? 6 : 7, gap * S * .36), plate = D.fade(g, X(-W), 0, X(W), 0, ['rgba(255,112,92,1)', 'rgba(255,112,92,0)', 'rgba(255,112,92,0)', 'rgba(255,112,92,0)', 'rgba(92,150,255,0)', 'rgba(92,150,255,0)', 'rgba(92,150,255,0)', 'rgba(92,150,255,1)']), stroke = (q, c) => { g.beginPath(); q.forEach((t, i) => i ? g.lineTo(t[0], t[1]) : g.moveTo(t[0], t[1])); g.strokeStyle = c; g.lineWidth = sm ? 1.7 : 2.1; g.stroke(); };
        /* Field lines, one for each charge that is drawn. The picture is the same on both sides, so only the left half is worked out. */
        const near = D.fade(g, X(-A) - 42, 0, X(-A), 0, ['rgba(92,150,255,0)', 'rgba(92,150,255,.95)']), ends = [], feet = [];
        for (let i = 0; i < n; i++) {
          const b = (i + .5 - n / 2) * gap, y0 = b / (1 + d * A * A / (W * W + b * b)); let px = -W, py = y0, q = [[px, py]], into = false; feet.push(y0);
          while (px < 0) { const e = E(px, py), m = Math.hypot(e[0], e[1]) || 1, st = Math.min(.8, Math.max(.12, -px)), nx = px + st * e[0] / m, ny = py + st * e[1] / m; if (kind !== 'none' && nx * nx + ny * ny < A * A) { into = true; break; } if (nx <= px + 1e-4) break; px = nx; py = ny; q.push([Math.min(0, px), py]); }
          if (into) { py = lim(b / (1 + d), -A * .999, A * .999); q.push([-Math.sqrt(A * A - py * py), py]); ends.push(py); }
          const l = q.map(t => [X(t[0]), Y(t[1])]), r = q.map(t => [X(-t[0]), Y(t[1])]).reverse(), tip = (t, u) => { let j = t.findIndex(c => c[0] >= u); if (j > 0 && t.length > 3) U.tip(g, t, j / (t.length - 1), 'rgba(226,218,255,.92)', sm ? 8 : 9.5); };
          (into ? [l, r] : [l.concat(r.slice(1))]).forEach(t => { U.line(g, t, { w: sm ? 1.3 : 1.6, a: .82 }); stroke(t, plate); }); if (into && kind === 'metal') { g.save(); g.globalAlpha = d; stroke(l, near); g.translate(w, 0); g.scale(-1, 1); stroke(l, D.fade(g, X(-A) - 42, 0, X(-A), 0, ['rgba(255,112,92,0)', 'rgba(255,112,92,.95)'])); g.restore(); }
          tip(l, X(-W * .66)); tip(r, X(W * .66)); if (into && rest() > .02) { const e = Math.sqrt(A * A - py * py); U.line(g, [[X(-e), Y(py)], [X(0), Y(py)], [X(e), Y(py)]], { w: sm ? 1.3 : 1.6, a: .82 * rest() }); }
        }
        /* the two plates */
        [[-W, 1], [W, -1]].forEach(([k, q]) => { D.box(g, X(k) - 5, -4, 10, h + 8, 3, D.fade(g, X(k) - 5, 0, X(k) + 5, 0, q > 0 ? ['#5b3a3e', '#a06a6a', '#4b2c31'] : ['#33456b', '#6c8bc4', '#2a3757'])); feet.forEach(b => U.sig(g, X(k), Y(b), rs, q, 1, .4)); });
        if (kind !== 'none') {
          const t = sm ? 8 : 10, cx = X(0), cy = Y(0), m = kind === 'metal', c = m ? ['#7d8397', '#e4e8f4', '#8a90a6', '#565b70', '#aab0c4'] : ['rgba(70,150,140,.75)', 'rgba(150,235,215,.85)', 'rgba(80,165,150,.7)', 'rgba(45,110,105,.7)', 'rgba(110,205,185,.75)'];
          D.ring(g, cx, cy, a - t / 2, D.fade(g, cx - a, cy - a, cx + a, cy + a, c), t); D.ring(g, cx, cy, a, m ? 'rgba(255,255,255,.5)' : 'rgba(190,255,240,.6)', 1); D.ring(g, cx, cy, a - t, m ? 'rgba(20,22,32,.9)' : 'rgba(20,60,55,.8)', 1);
          if (m) {
            /* The electrons that have moved started where the plus signs are now, and ran along the metal to the other side. */
            const u = p >= 1 ? 1 : p * p * (3 - 2 * p), old = from / E0(), order = ends.map((b, i) => [Math.abs(b), i]).sort((q, r) => q[0] - r[0]).map(q => q[1]), r0 = a - t / 2, r1 = Math.min(sm ? 5.4 : 6.2, rs * 1.05); ends.forEach((b, i) => { const f = Math.asin(b / A), over = order.indexOf(i) < old * ends.length ? 1 : u, k = f + (b >= 0 ? 1 : -1) * (Math.PI - 2 * Math.abs(f)) * over; U.sig(g, cx + Math.cos(f) * r0, cy - Math.sin(f) * r0, r1, 1, .35 + .65 * over, .5 * over); U.sig(g, cx + Math.cos(k) * r0, cy - Math.sin(k) * r0, r1, -1, 1, .5); });
          } else for (let i = 0; i < 14; i++) { const f = (i + .5) * TAU / 14, X1 = cx + Math.cos(f) * (a - t / 2), Y1 = cy + Math.sin(f) * (a - t / 2), s = 2.4 + E0() / 1000; U.sig(g, X1 - s, Y1, 3.6, -1, .75); U.sig(g, X1 + s, Y1, 3.6, 1, .75); }
          D.text(g, 'a tall ' + (m ? 'metal' : 'plastic') + ' can from above, arrow not to scale', w / 2, h - 12, { a: 'center', s: 12.5, c: '#c3c8df', halo: '#000' }); busy.push([w / 2 - 145, h - 22, w / 2 + 145, h]);
        }
        /* the sensor */
        const e = E(v().x, v().y), k = Math.hypot(e[0], e[1]), l = Math.min(sm ? 84 : 110, (18 + 110 * (k / 9000) ** .45) * (sm ? .86 : 1)), ux = k ? e[0] / k : 1, uy = k ? -e[1] / k : 0; U.probe(g, x, y); busy.push([x - 17, y - 17, x + 17, y + 17]); if (kind !== 'none') for (let i = 0; i < 24; i++) { const f = i * TAU / 24, q = [X(0) + Math.cos(f) * a, Y(0) + Math.sin(f) * a]; busy.push([q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6]); }
        if (k > 1) { g.globalCompositeOperation = 'lighter'; D.glow(g, x + ux * l / 2, y + uy * l / 2, l * .75, [150, 130, 255], .36); g.globalCompositeOperation = 'source-over'; D.arrow(g, x, y, x + ux * l, y + uy * l, D.c.field, sm ? 4.6 : 5.8); for (let i = 1; i < 6; i++) busy.push([x + ux * l * i / 5 - 5, y + uy * l * i / 5 - 5, x + ux * l * i / 5 + 5, y + uy * l * i / 5 + 5]); }
        put((k < .5 ? '0' : L.num(k, 4)) + ' N/C', [[x + 20, y - 30], [x - 20, y - 30], [x + 20, y + 30], [x - 20, y + 30], [x, y - a - 20], [x, y - 32]], '#d3c8ff', sm ? 15 : 16.5, true); D.dot(g, x, y, 3.2, '#fff'); if (!moved && !held) D.handle(g, x + 27, y + 24, 'xy');
      }
    };
  };

  /* A metal ball gets charge from a machine until sparks jump into the air. R in cm, the charge q in nC. */
  const most = R => U.AIR * R * R * 1e-4 / U.K * 1e9;
  L.sims.spark = lab => {
    const v = () => lab.v, M = () => lab.memo.t; let q = 0, run = 0, glow = 0, bolts = [], fresh = false, seen = {};
    const Es = () => U.K * q * 1e-9 / (v().R * v().R * 1e-4), stop = () => { run = 0; q = 0; };
    /* what went wrong, if the number does not fit */
    const judge = () => {
      const R = v().R, m = most(R), s = v().said, f = s / m, fits = c => Math.abs(f / c - 1) < .05, had = 'The spark came at ' + L.num(m, m < 1000 ? 2 : 3) + ' nC. '; if (Math.abs(f - 1) < .045) { lab.note(had + 'Your number fits.', 'ok'); seen[R] = 2; return; } seen[R] = Math.max(seen[R] || 0, 1); if (!s) { lab.note(had, 'ok'); return; }
      const line = s / (most(15) * R / 15); lab.note(had + 'You had ' + (s >= 2e5 ? '200,000 nC or more' : L.fix(s, 0) + ' nC') + '. ' + (R !== 15 && Math.abs(line - 1) < .06 ? 'You changed the charge in step with the radius. But the radius is squared in *E* = *kQ*/*R*^{2}.' : fits(4) ? 'It looks as if you used the diameter, not the radius.' : s >= 2e5 ? 'That is far too much. Did you leave the radius in centimeters? Or is your number not in nC?' : fits(1e-3) || fits(1e3) ? 'The digits are right, but not the unit. 1 \u00b5C is 1,000 nC.' : 'Turn *E* = *kQ*/*R*^{2} around: *Q* = *ER*^{2}/*k*, with *E* = 3.0 \u00d7 10^{6} N/C and the radius in meters. Then try again.'), 'no');
    };
    const press = () => { if (run || glow > .5) return; if (v().R !== 15 && !fresh) { lab.note('First type your own number for this ball. Then charge it up.', 'no'); return; } lab.note(''); q = 0; run = 1; lab.wake(); };
    /* one branch of a spark, always the same for the same number k */
    const branch = (a, k) => { const r = L.rng(k * 977 + 5), out = []; let t = a, x = 0, y = 0; for (let i = 0; i < 9; i++) { t = a + (r() - .5) * 1.5; x += Math.cos(t) / 9; y += Math.sin(t) / 9; out.push([x, y]); } return out; };
    return {
      controls: [
        { k: 'R', name: 'Radius of the ball', min: 1, max: 30, step: 1, jump: 1, def: 15, unit: 'cm', dec: 0 },
        { k: 'said', name: 'Your number: the most it can hold', min: 0, max: 200000, step: 1, jump: 100, def: 0, unit: 'nC', dec: 0, typed: true },
        { k: 'go', type: 'button', name: 'Charge it up', main: true, press }],
      change(k) { if (k === 'R') { stop(); glow = 0; lab.note(''); } if (k === 'said') { fresh = v().said > 0; if (!run) q = 0; } },
      meters: [{ name: 'Charge on the ball', val: () => L.fix(q, 0) + ' nC' }, { name: 'Field at its surface', val: () => L.num(Es(), 3) === '0.00' || !q ? '0 N/C' : L.fix(Math.round(Es() / 1e4) * 1e4, 0) + ' N/C' }],
      tasks: [
        { id: 'see', ask: 'Leave the radius at 15 cm and charge up the ball. What happens when the field at its surface reaches 3,000,000 N/C?', when: () => seen[15] && glow < .6, hold: .1, say: 'Sparks jump into the air and carry the charge away. This ball cannot hold more than about 7,500 nC, or 7.5 \u00b5C.' },
        { id: 'big', ask: 'Now a ball with twice the radius, 30 cm. How much charge can it hold? Type your number first, then charge it up.', hint: 'The limit for *E* = *kQ*/*R*^{2} is the same. How many times as big is *R*^{2} now?', when: () => seen[30] === 2 && glow < .6, hold: .1, say: 'About 30,000 nC, four times as much. Twice the radius makes *R*^{2} four times as big.' },
        { id: 'tiny', ask: 'And a tiny ball with a radius of 1 cm? Type your number first, then charge it up.', hint: 'The radius is 15 times smaller than at first. So *R*^{2} is 15 \u00d7 15 = 225 times smaller.', when: () => seen[1] === 2 && glow < .6, hold: .1, say: 'Only about 33 nC, hardly anything. On a thin tip, even less stays. So charge leaks from points.' }],
      height: w => w < 600 ? 340 : 380,
      describe: () => 'A metal ball with a radius of ' + v().R + ' centimeters on a stand. Its charge is ' + L.fix(q, 0) + ' nanocoulombs. A gauge shows the field at its surface, up to the limit of 3 million newtons per coulomb.',
      tick(dt) {
        const top = most(v().R); if (run) { q += top * dt / (L.calm() ? .4 : 2.8); if (q >= top) { q = top; run = 0; glow = 1; fresh = false; bolts = Array.from({ length: 7 }, (_, i) => [TAU / 4 + (i + .5) * TAU / 7, i + v().R]); judge(); } }
        if (glow) { glow = Math.max(0, glow - dt / 1.7); if (glow < .75) q = Math.max(0, q - top * dt * 1.6); if (!glow) q = 0; } return !!(run || glow);
      },
      draw(g, w, h) {
        if (w < 150) return;
        const sm = w < 600, S = Math.min((h - 118) / 62, w * .5 / 78), R = v().R * S, x = sm ? w * .37 : w * .4, floor = h - 34, y = floor - 40 - 32 * S, part = Math.min(1, Es() / U.AIR);
        D.ground(g, 0, w, floor);
        /* the stand does not conduct. A wire comes from the machine. */
        const sw = sm ? 9 : 12; D.box(g, x - sw / 2, y + R * .9, sw, floor - y - R * .9, 2, D.fade(g, x - sw / 2, 0, x + sw / 2, 0, ['#2f4d57', '#a9d6dd', '#3d6570'])); D.box(g, x - 34, floor - 7, 68, 8, 3, D.fade(g, 0, floor - 7, 0, floor, ['#8d93a8', '#3c4052']));
        if (run) { g.globalCompositeOperation = 'lighter'; D.glow(g, x - R, y, 20 + 10 * part, [255, 150, 120], .5); g.globalCompositeOperation = 'source-over'; } D.line(g, 0, y, x - R - 2, y, '#5b6076', 4); D.line(g, 0, y - 1, x - R - 2, y - 1, '#a7adc4', 1.3); if (run) for (let i = 0; i < 6; i++) { const t = (1 - (q / most(v().R) * 9 + i / 6) % 1) * (x - R - 8); if (t > 4) U.sig(g, t, y, 5.5, -1, 1, .8); }
        /* the ball. One sign stands for 500 nC. All of them are drawn on the side that we see. */
        g.globalCompositeOperation = 'lighter'; if (part > .02) D.glow(g, x, y, R + 34 + 26 * part, [255, 110, 90], .1 + .32 * part); g.globalCompositeOperation = 'source-over'; const s = g.createRadialGradient(x - R * .35, y - R * .4, R * .05, x, y, R); s.addColorStop(0, '#ffffff'); s.addColorStop(.25, '#ccd2e4'); s.addColorStop(.7, '#6d7388'); s.addColorStop(1, '#343848'); D.dot(g, x, y, R, s); D.ring(g, x, y, R, 'rgba(230,235,250,.5)', 1);
        const n = Math.floor(q / 500 + 1e-6); if (n) U.spread(n, .9).forEach(t => U.sig(g, x + t[0] * R, y + t[1] / 1.12 * R, sm ? 4.6 : 5.6, 1, 1, .25));
        if (part > .02) for (let i = 0; i < 16; i++) { const a = (i + .5) * TAU / 16, c = Math.cos(a), k = Math.sin(a), l = (sm ? 26 : 38) * part; if (Math.abs(a - TAU / 4) < .25 || Math.abs(a - TAU / 2) < .25) continue; D.arrow(g, x + c * (R + 3), y + k * (R + 3), x + c * (R + 9 + l), y + k * (R + 9 + l), 'rgba(186,172,255,' + (.35 + .6 * part) + ')', sm ? 1.8 : 2.2); }
        if (glow) { const o = Math.min(1, glow * 1.5); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, R + 90, [170, 150, 255], .35 * o); bolts.forEach(([a, k]) => { const far = (sm ? 34 : 50) + R * .45, p = [[x + Math.cos(a) * R, y + Math.sin(a) * R]].concat(branch(a, k).map(t => [x + Math.cos(a) * R + t[0] * far, y + Math.sin(a) * R + t[1] * far])), side = branch(a + .7, k + 50).slice(0, 5).map(t => [p[4][0] + t[0] * far * .6, p[4][1] + t[1] * far * .6]); U.line(g, p, { c: '205,195,255', w: 1.9, a: o }); U.line(g, [p[4]].concat(side), { c: '205,195,255', w: 1.3, a: o * .8 }); }); g.globalCompositeOperation = 'source-over'; }
        D.text(g, 'radius ' + v().R + ' cm', x + (sm ? 14 : 18), floor - 20, { s: 14, b: 700, c: '#e6e9f7', halo: '#000' }); D.text(g, 'one sign = 500 nC, all on the surface', 10, h - 13, { s: 12.5, c: '#a9aec8' });
        /* the gauge */
        const gx = sm ? w - 118 : w - 196, gy = sm ? 46 : 52, gh = h - gy - (sm ? 74 : 80), at = u => gy + gh * (1 - u); D.text(g, 'field at the surface', sm ? w - 10 : gx + 72, gy - 24, { a: sm ? 'right' : 'center', s: 13, c: '#cfc3ff' }); D.box(g, gx, gy, 20, gh, 5, '#10131f'); D.box(g, gx + 3, at(part) + 1, 14, Math.max(0, gy + gh - at(part) - 4), 3, D.fade(g, 0, gy, 0, gy + gh, ['#ffffff', '#c9b8ff', '#6d5bd8'])); g.strokeStyle = 'rgba(200,206,230,.5)'; g.lineWidth = 1; g.strokeRect(gx + .5, gy + .5, 19, gh - 1);
        for (let i = 0; i <= 3; i++) { D.line(g, gx + 20, at(i / 3), gx + 27, at(i / 3), i === 3 ? '#ffd27a' : '#8f97b8', i === 3 ? 2 : 1.2); D.text(g, i ? i + ' million' : '0 N/C', gx + 32, at(i / 3), { s: 13.5, b: i === 3 ? 700 : 500, c: i === 3 ? '#ffd27a' : '#c6cbe0' }); } D.text(g, 'sparks begin', gx + 32, at(1) + 17, { s: 12.5, c: '#ffd27a' });
      }
    };
  };

  L.stop({
    id: 'shield', n: 6, title: 'Safe inside a metal car', why: 'In a thunderstorm, a car can save your life. Find out what metal does to an electric field.', secs: ['18.7', '18.8'], min: 20,
    gist: 'Charges in metal move until nothing pushes them anymore. So the field inside is zero, and extra charge sits on the outside.',
    blocks: [
      { t: 'recall', from: 'From stop 5', q: { ask: 'At one place, a charge makes a field of 300 N/C to the right. Another charge makes 200 N/C to the left at the same place. How strong is the field there?', ans: 100, unit: 'N/C', traps: [[500, 'The two point in opposite directions. So subtract their sizes.'], [250, 'Fields are not averaged. They add up like arrows.'], [-100, 'The size is right. The stronger one wins, so the field points to the right.']], hint: 'Draw two arrows from one point. They point in opposite directions.', steps: ['300 N/C to the right and 200 N/C to the left', '300 N/C \u2212 200 N/C = 100 N/C, to the right'] } },

      { t: 'guess', ask: 'A thunderstorm comes up while you are outdoors, far from any building. Where are you safest?', a: 1, options: [
        { t: 'Under a tall tree', say: 'Lightning often strikes tall trees, and it can jump from the tree to you. The car is the safest place, if it has a metal roof and closed windows.' },
        { t: 'In a car with a metal roof and closed windows', say: 'Yes. If lightning strikes the car, the current runs along the metal on the outside and into the ground. You sit inside, where there is almost no field.' },
        { t: 'Flat on the ground in an open field', say: 'You are lower there, but the current of a lightning strike also spreads through the ground. The car is the safest place, if it has a metal roof and closed windows.' }] },

      { t: 'lab', sim: 'cage', title: 'A can in the field', intro: 'Two charged plates make an even field from left to right, as in stop 5. Put a can between them, and measure inside and outside.' },

      { t: 'text', title: 'Why it is quiet inside metal', verdict: true, body: [
        '<p>In metal, many electrons can move freely. When a field pushes them, they move, and they go on until nothing pushes them anymore. In metal this takes far less than a millionth of a second. Then the field inside is zero:</p>',
        '<div class="eq">*E* = 0 <small>inside metal in which the charges have come to rest, and also in an empty hollow space inside it</small></div>',
        '<p>If the metal gets extra charge, these charges push each other as far apart as they can. So all the extra charge sits on the <b>outer surface</b>.</p><p>Look at the metal can once more: every field line meets the metal at a right angle. If a line came in at a slant, the field would push electrons along the surface, and they would move until the slant was gone.</p>',
        '<p>That is how a metal car protects you, and it also works for cables: around the wire of an antenna cable, there is a mesh of metal. It keeps fields from outside away from the signal.</p>',
        '<p>Outside a charged ball that stands alone, the field is the same as if all its charge were at its center. So right at its surface, you know the field, too:</p>',
        '<div class="eq">*E* = *k* ' + F('|*Q*|', '*R*^{2}') + ' <small>*R* is the radius of the ball in m. If *E* reaches about 3.0 \u00d7 10^{6} N/C, air begins to conduct, and a spark jumps. This is a rough number. It changes with the air, and it is higher for thin tips.</small></div>'] },

      { t: 'lab', sim: 'spark', title: 'How much charge fits on a ball?', intro: 'A machine pulls electrons out of a metal ball, so the ball becomes more and more positive. The gauge shows the field at its surface.' },

      { t: 'text', title: 'What this is good for', body: [
        '<p>A thin metal tip is like a very small ball: a little charge is enough for a strong field. A <b>lightning rod</b> uses this. It is a tall metal rod on the roof with a thick cable into the ground. The field is strongest at its tip. So the lightning strikes there, and not the roof, and the cable leads the current into the ground.</p>',
        '<ul><li>Paint for cars is sprayed with a charge. The droplets push each other apart into a fine mist, and the metal of the car pulls them in, even around corners.</li><li>Some air cleaners put charge on dust. Then plates with the opposite charge catch it.</li><li>Printers and copiers put black powder on paper with charge.</li></ul>'] },

      { t: 'order', title: 'How a laser printer prints', ask: 'Tap the five steps in the right order.', items: [
        ['In the dark, a smooth roller, called the drum, gets charge all over its surface.', 'charge'],
        ['A laser draws the page on the charged drum. Where its light falls, charge flows away.', 'light'],
        ['The drum now carries the page as a pattern of charge. Charged black powder sticks to this pattern.', 'powder'],
        ['Charged paper rolls along the drum and pulls the powder over.', 'paper'],
        ['Hot rollers melt the powder that lies on the paper.', 'heat']], miss: 'Not yet. What must have happened before this step?', say: 'Right. Except for the light and the heat, electric forces do all of this.' },

      { t: 'example', title: 'The most a ball can hold', ask: 'A metal ball on a stand has a radius of 12.0 cm. What is the greatest charge that it can hold in air?', steps: [
        ['At the limit, the field at the surface is 3.0 \u00d7 10^{6} N/C. Turn the equation around, so that the charge stands alone.', '*E* = *k* ' + F('*Q*', '*R*^{2}') + ' \u2192 *Q* = ' + F('*ER*^{2}', '*k*')],
        ['Change the radius to meters and square it.', '*R*^{2} = (0.120 m)^{2} = 0.0144 m^{2}'],
        ['Put the numbers in.', '*Q* = ' + F('3.0 \u00d7 10^{6} \u00d7 0.0144', '8.99 \u00d7 10^{9}') + ' C = 4.8 \u00d7 10^{\u22126} C = 4.8 \u00b5C'],
        ['That is very little. A ball that can hold 1 C would have to be about 110 m wide. That is as long as a football field with its end zones.', '']] },

      { t: 'faded', ask: 'A metal ball has a diameter of 40 cm and a charge of 2.0 \u00b5C.', lines: [
        { line: 'Its radius, in m:', ans: .2, unit: 'm', traps: [[.4, 'That is the diameter. The radius is half of it.'], [20, 'That is in centimeters.'], [40, 'That is the diameter in centimeters.']], hint: 'The radius is half the diameter. 100 cm are 1 m.', steps: ['40 cm / 2 = 20 cm = 0.20 m'] },
        { line: 'The field at its surface, in N/C:', ans: 449500, unit: 'N/C', traps: [[112375, 'That is the result with the diameter. Use the radius.'], [89900, 'You divided by the radius once. It is squared in the law.'], [.4495, 'That would be in millions of N/C. The question asks for N/C.'], [4.495e11, 'You left out the \u00b5. Micro means 10^{\u22126}.']], hint: '*E* = *kQ*/*R*^{2} with 2.0 \u00d7 10^{\u22126} C and 0.20 m.', steps: ['*E* = 8.99 \u00d7 10^{9} \u00d7 2.0 \u00d7 10^{\u22126} / 0.20^{2}', '*E* = 17,980 / 0.040 = 449,500 N/C'] },
        { line: 'Sparks begin at 3.0 \u00d7 10^{6} N/C. How many times as much charge could the ball hold?', ans: 3e6 / 449500, unit: 'times', traps: [[449500 / 3e6, 'That is upside down. Divide the limit by the field that you have.'], [(3e6 / 449500) ** .5, 'No root is needed. The field grows in step with the charge.']], hint: 'The field grows in step with the charge. How many times does your field fit into 3.0 \u00d7 10^{6}?', steps: ['3,000,000 / 449,500 = 6.67', 'So it could hold 6.67 times 2.0 \u00b5C, about 13 \u00b5C.'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          let R, Q, e; do { R = r.step(4, 30, 1); Q = +(most(R) / 1000 * r.step(.15, .9, .05)).toPrecision(2); e = U.K * Q * 1e-6 / (R / 100) ** 2; } while (R === 25 || e < 3e5 || e > 2.8e6); const small = Q < 1, s = r() < .4 ? -1 : 1, dia = r() < .4, val = small ? L.fix(Q * 1000, 0) + ' nC' : L.num(Q, 2) + ' \u00b5C';
          return { ask: 'A metal ball has a ' + (dia ? 'diameter of ' + 2 * R : 'radius of ' + R) + ' cm and a charge of ' + (s < 0 ? '\u2212' : '+') + val + '. How strong is the electric field right at its surface? Give the size, without a sign.', ans: e, unit: 'N/C', sci: true, traps: [[-e, s > 0 ? 'The size is right. The question asks for the size only, without a minus.' : 'The size is right. The minus only tells you that the field points toward the ball.'], [dia ? e / 4 : e * 4, dia ? 'That is the result with the diameter. Use the radius.' : 'You cut the radius in half. It is already the radius.'], [e * R / 100, 'You divided by the radius once. It is squared in the law.'], [e / 1e4, 'Change the radius to meters before you square it.']], hint: '*E* = *k*|*Q*|/*R*^{2}. ' + (dia ? 'The radius is half the diameter. ' : '') + 'Change ' + (small ? 'nC' : '\u00b5C') + ' to C, and cm to m.', steps: [(dia ? 'half of ' + 2 * R + ' cm: ' : '') + '*R* = ' + L.fix(R / 100, 2) + ' m', '*E* = 8.99 \u00d7 10^{9} \u00d7 ' + (small ? L.fix(Q * 1000, 0) + ' \u00d7 10^{\u22129}' : L.num(Q, 2) + ' \u00d7 10^{\u22126}') + ' / ' + L.fix(R / 100, 2) + '^{2} = ' + L.sci(e) + ' N/C'] };
        }
        if (k % 3 === 1) {
          if (r() < .6) { let R; do R = r.step(6, 45, 1); while (R === 25); const Q = most(R) / 1000; return { ask: 'What is the greatest charge that a metal ball with a radius of ' + R + ' cm can hold in air? Sparks begin at 3.0 \u00d7 10^{6} N/C.', ans: Q, unit: '\u00b5C', traps: [[Q * 100 / R, 'You multiplied by the radius once. It is squared.'], [Q * 1e4, 'Change the radius to meters before you square it.'], [Q * 4, 'It looks as if you used the diameter. The ' + R + ' cm are already the radius.'], [Q / 1e6, 'That is in coulombs. The question asks for \u00b5C, millionths.'], [1e6 / Q, 'That is upside down. *Q* = *ER*^{2}/*k*.'], [1e12 / Q, 'That is upside down. *Q* = *ER*^{2}/*k*.']].filter((t, i, l) => Math.abs(t[0] / Q - 1) > .05 && l.findIndex(p => Math.abs(p[0] / t[0] - 1) < .05) === i), hint: 'Turn *E* = *kQ*/*R*^{2} around: *Q* = *ER*^{2}/*k*. Then change C to \u00b5C.', steps: ['*R*^{2} = (' + L.fix(R / 100, 2) + ' m)^{2} = ' + L.fix(R * R / 1e4, 4) + ' m^{2}', '*Q* = 3.0 \u00d7 10^{6} \u00d7 ' + L.fix(R * R / 1e4, 4) + ' / (8.99 \u00d7 10^{9}) = ' + L.sci(Q * 1e-6) + ' C = ' + L.num(Q) + ' \u00b5C'] }; }
          const Q = r.step(1, 40, 1), R = Math.sqrt(U.K * Q * 1e-6 / U.AIR) * 100; return { ask: 'A metal ball has to hold ' + Q + ' \u00b5C in air without a spark. What is the smallest radius that it can have, in cm? Sparks begin at 3.0 \u00d7 10^{6} N/C.', ans: R, unit: 'cm', traps: [[R / 100, 'That is in meters. The question asks for centimeters.'], [R * R / 100, 'You forgot the root. The equation gives *R*^{2}.'], [R * R / 1e4, 'You forgot the root. The equation gives *R*^{2}, in m^{2}.'], [2 * R, 'That is the diameter. The question asks for the radius.']].filter(t => Math.abs(t[0] / R - 1) > .05), hint: 'Turn *E* = *kQ*/*R*^{2} around: *R*^{2} = *kQ*/*E*. Then take the root, and change m to cm.', steps: ['*R*^{2} = 8.99 \u00d7 10^{9} \u00d7 ' + Q + ' \u00d7 10^{\u22126} / (3.0 \u00d7 10^{6}) = ' + L.num(R * R / 1e4, 4) + ' m^{2}', '*R* = ' + L.num(R / 100) + ' m = ' + L.num(R) + ' cm'] };
        }
        let m, q, e, f, W; do { m = r.step(.6, 5, .2); q = r.step(.6, 5, .2); e = r.pick([.6, .8, 1, 1.2, 1.5, 2]); f = q * 1e-13 * e * 1e5; W = m * 1e-10 * 9.8; } while (f / W < 3 || f / W > 40 || q / m < .4 || q / m > 3); const x = f / W, ten = (v, p) => { const u = v < .999 ? 1 : 0; return L.fix(v * 10 ** u, 1) + ' \u00d7 10^{' + String(p - u).replace('-', '\u2212') + '}'; }, M = ten(m, -10), C = ten(q, -13), B = ten(e, 5), what = r.pick(['A droplet of paint', 'A droplet of car paint', 'A tiny drop of paint']);
        return { ask: what + ' has a mass of ' + M + ' kg and a charge of ' + C + ' C. The field between the sprayer and the car is ' + B + ' N/C. The electric force on the ' + (/droplet/.test(what) ? 'droplet' : 'drop') + ' is how many times its weight?', ans: x, unit: 'times', traps: [[1 / x, 'That is upside down. Divide the electric force by the weight.'], [x * 9.8, 'You divided by the mass. The weight is *mg*, so divide by 9.80 m/s^{2}, too.'], [f, 'The electric force alone is not the answer. Divide it by the weight.']].filter((t, i, l) => Math.abs(t[0] / x - 1) > .05 && l.findIndex(p => Math.abs(p[0] / t[0] - 1) < .05) === i), hint: 'The electric force is *qE*, and the weight is *mg*, with *g* = 9.80 m/s^{2} (unit 3). Then divide.', steps: ['force: *qE* = ' + C + ' \u00d7 ' + B + ' = ' + L.sci(f) + ' N', 'weight: *mg* = ' + M + ' \u00d7 9.80 = ' + L.sci(W, 4) + ' N', L.sci(f) + ' N / (' + L.sci(W, 4) + ' N) = ' + L.num(x)] };
      } },

      { t: 'check', qs: [
        { ask: 'Radio signals are electric and magnetic fields that travel. Why does a phone often lose its signal in an elevator with metal walls?', a: 1, options: [['The elevator is too fast for the signal.', 'Signals travel at the speed of light. The elevator could stand still, and it would be the same.'], ['Charges in the walls move and cancel the field inside.', 'Right. A closed metal box shields what is inside. Gaps at the doors let some of the signal in.'], ['The metal pulls the signal in and stores it.', 'Metal does not store a field. Think of what the electrons in the walls do.']] },
        { ask: 'A big metal ball and a thin metal tip get the same charge. Where will charge leak into the air first?', a: 2, options: [['At the big ball, because there is more space', 'More space means the charge is spread out, and the field is weaker there.'], ['At both at the same time, because the charge is the same', 'The charge is the same, but not the field at the surface. What does the radius do to it?'], ['At the tip, because the field is stronger there', 'Right. The charge is crowded together on the tip. The smaller the radius, the stronger the field at the surface.']] },
        { ask: 'You sit in a car with a metal roof, and a thunderstorm is right above you. What should you do?', a: 0, options: [['Stay inside, close the windows, and touch no metal parts', 'Right. The current stays on the outside, so keep away from the metal until the storm is over.'], ['Get out quickly, because metal attracts lightning', 'Outside you have no protection at all. The metal around you is what protects you.'], ['Open a window and hold on to the door frame', 'Then your hand is where the current runs. Keep away from the metal, and close the windows.']] }] },

      { t: 'book', secs: ['18.7', '18.8'], look: ['Why the electric field inside a conductor is zero.', 'The picture of a conductor with a point, and what a lightning rod does.', 'How the book explains copiers, laser printers and air cleaners.'], q: { ask: 'A metal ball gets extra charge. Where is this charge when everything has come to rest?', a: 0, options: [['All of it is on the outer surface.', 'Right. The charges push each other as far apart as they can.'], ['It is spread evenly through the metal.', 'Then the charges inside would still be pushed outward. They stop only where they can go no farther.'], ['It is all in the center.', 'That would be as close together as possible. But like charges push each other apart.']] } },

      { t: 'tell', ask: 'A friend says: \u201cIn a car you are safe from lightning because of the rubber tires.\u201d What do you answer?', model: 'It is not the tires. The lightning has already jumped through a kilometer of air or more, so a few centimeters of rubber do not stop it. The metal body protects you. The current runs along its outside and jumps to the ground. Inside the metal there is almost no field. That is why the car needs a metal roof, and why you should not touch metal parts inside.', points: ['It is not the tires.', 'The current runs along the outside of the metal body.', 'Inside, there is almost no field.'] }
    ]
  });
})();
