/* Stop 2. What a circle needs: cut the string and see where the puck goes, then measure how hard the string has to pull. OpenStax 6.2 and 6.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c6, F = L.frac, TAU = D.TAU, RAD = Math.PI / 180, one = x => L.fix(x, 1), two = x => L.fix(x, 2), same = (a, b) => Math.abs(a - b) < .005;

  /* an air table: the tiny holes let out air, so a puck glides almost without friction */
  const table = (g, w, h, x, y, k) => {
    const f = g.createRadialGradient(x, y - k * .4, k * .2, x, y, Math.max(k * 2.9, 260)); f.addColorStop(0, '#2b3769'); f.addColorStop(.4, '#1b2449'); f.addColorStop(1, '#0a0d1c'); g.fillStyle = f; g.fillRect(0, 0, w, h);
    const s = k * .22; for (let i = -Math.floor(x / s); x + i * s < w; i++) for (let j = -Math.floor(y / s); y + j * s < h; j++) { const q = Math.hypot(i, j) * .22; g.fillStyle = 'rgba(176,194,255,' + Math.max(.07, .34 - q * .11) + ')'; g.fillRect(x + i * s - .9, y + j * s - .9, 1.8, 1.8); }
  };
  const puck = (g, x, y, r) => { D.dot(g, x + r * .12, y + r * .2, r * 1.05, 'rgba(0,0,0,.5)'); const f = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); f.addColorStop(0, '#ffd3c9'); f.addColorStop(.35, '#f0624f'); f.addColorStop(1, '#8e231a'); D.dot(g, x, y, r, f); D.ring(g, x, y, r * .62, 'rgba(255,255,255,.35)', 1.3); D.dot(g, x, y, r * .16, '#fff'); };
  const hole = (g, x, y) => { D.dot(g, x, y, 6.5, '#05060c'); D.ring(g, x, y, 6.5, '#8f98c4', 2); };
  /* scissors that point along a (radians, as in the picture), s = their length */
  const scissors = (g, x, y, s, a, open) => { g.save(); g.translate(x, y); g.rotate(a); [-1, 1].forEach(k => { g.save(); g.rotate(k * (open ? .3 : .1)); D.line(g, -s * .1, 0, s * .5, 0, '#fff', Math.max(1.8, s * .12)); g.restore(); D.line(g, -s * .05, 0, -s * .3, k * s * .2, '#ffd98a', Math.max(1.6, s * .1)); D.ring(g, -s * .4, k * s * .22, s * .12, '#ffd98a', Math.max(1.6, s * .09)); }); g.restore(); };

  /* ---------- cut the string ---------- everything in units of the radius of the circle. The gate stands at x = 2.62 */
  const GX = 2.62, HALF = .33, SPEED = 1.6;
  L.sims.cut = lab => {
    let mode = 'on', a = 2.4, p = null, v = null, from = null, passed = false; const dir = () => lab.v.dir === 'left' ? 1 : -1, plan = (w, h) => { const k = Math.min((w - 6) / 4.45, (h - 10) / 2.95), x = (w - 4.45 * k) / 2 + 1.5 * k; return { sm: w < 600, k, x, y: h / 2, X: q => x + q * k, Y: q => h / 2 - q * k }; }, name = s => { if (lab.ctl.go) lab.ctl.go.b.textContent = s; };
    const again = () => { mode = 'on'; p = from = null; passed = false; name('Cut the string'); };
    const end = () => {
      mode = 'done'; name('Tie it on again'); const T = lab.memo.t, near = Math.abs(((lab.v.at + 180) % 360) - 180) <= 25; if (!T.any) { lab.note('It flew straight on.', 'ok'); lab.hit('any'); return; }
      if (passed) { lab.note('Through the gate.', 'ok'); if (!T.gate) { lab.memo.side = lab.v.dir; lab.hit('gate'); } else if (lab.v.dir !== lab.memo.side) lab.hit('other'); return; }
      const y = v[0] > .05 ? p[1] - (p[0] - GX) * v[1] / v[0] : null; lab.note(near ? 'Here the puck is closest to the gate. But it moves past the gate, not toward it.' : y == null || Math.abs(y) > 1.4 ? 'It flew somewhere else. Look at the direction in which it was moving.' : 'It passed ' + (y > 0 ? 'above' : 'below') + ' the gate.', 'no');
    };
    return {
      controls: [
        { k: 'at', name: 'Place of the scissors', min: 0, max: 355, step: 5, def: 0, show: q => q + '\u00b0' },
        { k: 'dir', type: 'pick', name: 'The puck circles', def: 'left', options: [['left', 'Counterclockwise'], ['right', 'Clockwise']] },
        { k: 'go', type: 'button', name: 'Cut the string', main: true, press() { if (mode === 'done') { again(); lab.note(''); } else if (mode === 'on') { mode = 'armed'; lab.note(''); } } }],
      change() { again(); lab.note(''); },
      tasks: [
        { id: 'any', ask: 'The string is cut when the puck passes the scissors. Try it anywhere. Which way does the puck fly?', say: 'Straight on, in the direction in which it was moving at that moment. Not straight outward, and not on a curve.' },
        { id: 'gate', ask: 'Now send the puck through the gate. Drag the scissors to the right place.', hint: 'Think backward. The puck flies along a straight line that just touches the circle. Which line of this kind leads to the gate?', say: 'The puck went through the gate, because you cut the string where it was heading for the gate. The place closest to the gate is the wrong one.' },
        { id: 'other', ask: () => '', say: 'The right place is on the other side now. Only the direction of motion at the moment of the cut counts.' }].map(t => t.id === 'other' ? { ...t, ask: 'Let the puck circle the other way around, and hit the gate once more.' } : t),
      height: w => w < 600 ? 300 : 360,
      describe: () => 'An air table seen from above. A puck on a string circles ' + (dir() > 0 ? 'counterclockwise' : 'clockwise') + '. Scissors stand at ' + lab.v.at + ' degrees, counted counterclockwise from the right. On the right side of the table is a gate. ' + ({ on: 'The string holds the puck on its circle.', armed: 'The scissors are ready.', free: 'The string is cut, and the puck flies straight on.', done: 'The puck flew straight on' + (passed ? ', through the gate.' : ', and it missed the gate.') })[mode],
      tick(dt) {
        if (mode === 'on' && L.calm()) return false; if (mode === 'on' || mode === 'armed') { const step = dir() * SPEED * dt, target = lab.v.at * RAD, before = a; a += step; if (mode === 'armed') { const d = ((target - before) * dir() % TAU + TAU) % TAU; if (d <= SPEED * dt + 1e-9) { a = target; mode = 'free'; p = from = [Math.cos(a), Math.sin(a)]; v = [-Math.sin(a) * dir() * SPEED, Math.cos(a) * dir() * SPEED]; } } a %= TAU; return true; }
        if (mode === 'free') { const q = [p[0] + v[0] * dt, p[1] + v[1] * dt]; if (p[0] < GX && q[0] >= GX && Math.abs(p[1] + (GX - p[0]) * v[1] / v[0]) < HALF - .1) passed = true; p = q; if (p[0] > 3.12 || p[0] < -1.65 || Math.abs(p[1]) > 1.62) end(); return true; } return false;
      },
      grab(x, y, w, h, reach) { const q = plan(w, h), e = lab.v.at * RAD; return Math.hypot(x - q.X(1.27 * Math.cos(e)), y - q.Y(1.27 * Math.sin(e))) < 14 + reach ? 'cut' : null; },
      drag(_, x, y, w, h) { const q = plan(w, h), e = Math.atan2(q.y - y, x - q.x) / RAD, at = (Math.round(((e % 360) + 360) % 360 / 5) * 5) % 360; if (at !== lab.v.at) lab.set('at', at, true); },
      draw(g, w, h) {
        const { sm, k, x, y, X, Y } = plan(w, h), e = lab.v.at * RAD, flying = mode === 'free' || mode === 'done', P = p || [Math.cos(a), Math.sin(a)]; table(g, w, h, x, y, k); D.ring(g, x, y, k, flying ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.2)', 1.4, [5, 6]);
        /* the gate */
        const lit = passed ? .9 : .4; [-1, 1].forEach(s => { D.glow(g, X(GX), Y(s * HALF), 22, [125, 240, 178], lit); D.dot(g, X(GX), Y(s * HALF), 6, '#c9ffe2'); }); D.line(g, X(GX), Y(HALF) + 7, X(GX), Y(-HALF) - 7, 'rgba(125,240,178,' + (passed ? .9 : .45) + ')', 2, [3, 5]); D.text(g, 'gate', X(GX), Y(-HALF) + 19, { a: 'center', s: 13.5, b: 650, c: D.c.mint });
        /* the scissors with their handle, outside the circle */
        const sx = X(1.27 * Math.cos(e)), sy = Y(1.27 * Math.sin(e)); g.globalAlpha = flying ? .38 : 1; D.line(g, X(1.02 * Math.cos(e)), Y(1.02 * Math.sin(e)), sx, sy, D.c.gold, 1.6); D.dot(g, sx, sy, 17, '#141931'); D.ring(g, sx, sy, 17, mode === 'armed' ? D.c.gold : '#fff', mode === 'armed' ? 3 : 1.8); scissors(g, sx, sy, 23, Math.PI - e, !flying); g.globalAlpha = 1;
        if (flying) {
          /* what many people expect, and what happens */
          const out = [from[0] * 1.75, from[1] * 1.75], lim = q => [U.lim(q[0], 30, w - 34), U.lim(q[1], 12, h - 12)]; D.line(g, X(from[0]), Y(from[1]), X(out[0]), Y(out[1]), 'rgba(255,122,128,.9)', 2.4, [6, 5]); D.path(g, [[X(from[0]), Y(from[1])], [X(P[0]), Y(P[1])]], D.c.vel, 3); if (mode === 'done') { const q = lim([X(out[0]), Y(out[1]) + (from[1] < -.6 ? 10 : from[1] > .6 ? -10 : -12)]); D.text(g, 'not outward', q[0], q[1], { a: from[0] > .3 ? 'left' : from[0] < -.3 ? 'left' : 'center', s: 13, b: 600, c: D.c.rose, halo: '#0a0d1b', max: 90 }); }
        } else { D.line(g, x, y, X(P[0]), Y(P[1]), '#e8ecff', 1.8); }
        hole(g, x, y);
        puck(g, X(P[0]), Y(P[1]), k * .105);
        if (lab.memo.t.any && !flying) { const c = -Math.sin(a) * dir(), s = Math.cos(a) * dir(); D.vec(g, X(P[0]), Y(P[1]), c * k * .52, -s * k * .52, D.c.vel, { w: 3.4 }); if (!sm) D.text(g, 'velocity', U.lim(X(P[0] + c * .66), 34, w - 34), U.lim(Y(P[1] + s * .66) + (s < -.7 ? 8 : -6), 12, h - 12), { a: 'center', s: 13, b: 600, c: D.c.vel, halo: '#0a0d1b' }); }
      }
    };
  };

  /* ---------- how hard does the string have to pull? ---------- */
  const HOLDS = 30, key = r => r.m.toFixed(2) + '|' + r.r.toFixed(2), main = r => same(r.m, .5) && same(r.r, .5), groups = pts => { const q = {}; (pts || []).forEach(r => (q[key(r)] = q[key(r)] || []).push(r)); return Object.values(q).filter(g => g.length > 1); };
  U.pullBook = {
    sq: false, cols: [['Speed (m/s)', r => one(r.v)], ['Radius (m)', r => two(r.r)], ['Mass (kg)', r => two(r.m)], ['Pull (N)', r => one(r.F)]], x: r => U.pullBook.sq ? r.v * r.v : r.v, y: r => r.F, max: 14, same: (a, b) => same(a.v, b.v) && key(a) === key(b), title: 'The pull of the string', color: r => main(r) ? D.c.gold : D.c.rose,
    axes: pts => { const s = U.pullBook.sq, c = groups(pts).map(q => { const k = q[0].m / q[0].r; return { f: x => k * (s ? x : x * x), c: main(q[0]) ? D.c.beam : D.c.dim }; }); return s ? { xr: [0, 25], yr: [0, 30], xt: [0, 5, 10, 15, 20, 25], yt: [0, 10, 20, 30], xl: 'speed squared (m' + L.up(2) + '/s' + L.up(2) + ')', yl: 'pull of the string (N)', curves: c } : { xr: [0, 5], yr: [0, 30], xt: [0, 1, 2, 3, 4, 5], yt: [0, 10, 20, 30], xl: 'speed (m/s)', yl: 'pull of the string (N)', curves: c }; },
    about: (f, pts) => { const q = groups(pts).find(p => main(p[0])) || groups(pts)[0]; if (!q || !U.pullBook.sq) return ''; const { m, r } = q[0]; return 'With a mass of ' + two(m) + ' kg and a radius of ' + two(r) + ' m, the points lie on a straight line through zero. Its slope is <b>' + two(m / r) + ' kg/m</b>, the mass divided by the radius.'; }
  };
  L.sims.string = lab => {
    const B = U.pullBook, book = L.notebook(lab, B); let a = .8, snap = null, t = 0; const V = () => lab.v.v, R = () => lab.v.r, M = () => lab.v.m, pull = () => M() * V() ** 2 / R(), F1 = () => +pull().toFixed(1), did = (v, r, m) => book.pts().some(q => same(q.v, v) && same(q.r, r) && same(q.m, m)), line = () => new Set(book.pts().filter(main).map(q => q.v)).size;
    const plan = (w, h) => { const sm = w < 600, k = Math.min(h / 2 - 17, sm ? w * .335 : w * .29); return { sm, k, x: k + (sm ? 15 : 34), y: h / 2 }; };
    const record = () => {
      if (snap) return lab.note('The string has snapped. Choose a lower speed, a larger circle or a lighter puck. Then it gets a new string.', 'no'); const r = { m: M(), r: R(), v: V(), F: F1() }, T = lab.memo.t, was = { ...T }; book.add(r); lab.note('Recorded: ' + one(V()) + '\u00a0m/s needs a pull of ' + one(F1()) + '\u00a0N.', 'ok');
      if (main(r) && same(V(), 2)) lab.hit('first'); if (T.first && main(r) && same(V(), 4)) lab.hit('twice'); if (T.twice && same(V(), 4) && same(R(), 1) && same(M(), .5)) lab.hit('wide');
      if (was.first && !T.twice) lab.note('Recorded. For this task keep 0.50 kg and 0.50 m, and set 4.0 m/s.'); else if (was.twice && !T.wide) lab.note('Recorded. For this task set 4.0 m/s, 1.00 m and 0.50 kg.'); else if (!T.first) lab.note('Recorded. For this task set 2.0 m/s, 0.50 m and 0.50 kg.');
    };
    return {
      controls: [
        { k: 'v', name: 'Speed', min: .5, max: 5, step: .1, def: 2, unit: 'm/s', dec: 1 },
        { k: 'r', name: 'Radius of the circle', min: .2, max: 1, step: .05, def: .5, unit: 'm', dec: 2 },
        { k: 'm', name: 'Mass of the puck', min: .1, max: 1, step: .05, def: .5, unit: 'kg', dec: 2 },
        { k: 'sq', type: 'check', name: 'Graph against speed squared', def: false },
        { k: 'rec', type: 'button', name: 'Record', main: true, press: record }],
      start() { B.sq = false; book.show(); }, extra: book.extra,
      change(k) {
        if (k === 'sq') { B.sq = lab.v.sq; book.show(); return; } const F = pull(); if (snap) { snap = null; lab.note(''); } if (F > HOLDS + .001) { snap = { p: [Math.cos(a) * R(), Math.sin(a) * R()], v: [-Math.sin(a) * V(), Math.cos(a) * V()] }; lab.note('This would need ' + one(F) + '\u00a0N. The string holds only 30\u00a0N, so it snapped, and the puck flies straight on.', 'no'); }
      },
      meters: [{ name: 'Pull of the string', val: () => snap ? 'snapped' : one(F1()) + '\u00a0N' }, { name: 'Time for one turn', val: () => snap ? '\u2013' : two(TAU * R() / V()) + '\u00a0s' }],
      tasks: [
        { id: 'first', ask: 'Record the pull at 2.0 m/s, with a radius of 0.50 m and a mass of 0.50 kg.', say: 'The string pulls with 4.0 N. Without this pull the puck would fly straight on.' },
        { id: 'twice', ask: 'Now twice the speed, 4.0 m/s. Change nothing else. How hard will the string pull? Guess, then record.', say: '16.0 N, four times as much. Twice the speed needs four times the pull.' },
        { id: 'wide', ask: 'Stay at 4.0 m/s and make the circle twice as large, 1.00 m. More pull or less? Record it.', say: '8.0 N, only half as much. A larger circle is a gentler curve.' },
        { id: 'line', ask: 'Go back to 0.50 m and 0.50 kg. Record five different speeds there. Then set the graph to speed squared.', count: () => Math.min(5, line()) + ' of 5', when: () => lab.memo.t.wide && line() >= 5 && lab.v.sq, hold: .5, hint: 'You already have 2.0 and 4.0 m/s. Take speeds that are far apart, up to 5.0 m/s.', say: 'The curve turns into a straight line through zero. The pull grows with the square of the speed.' }],
      height: w => w < 600 ? 300 : 370,
      describe: () => 'An air table seen from above. A puck of ' + two(M()) + ' kilograms moves at ' + one(V()) + ' meters per second on a circle of ' + two(R()) + ' meters. ' + (snap ? 'The string has snapped, and the puck flies straight on.' : 'A string through a hole in the middle pulls it with ' + one(F1()) + ' newtons toward the middle. The velocity points along the circle.'),
      tick(dt) { t += dt; if (snap) { const q = snap.p; if (Math.hypot(...q) > 6) return false; q[0] += snap.v[0] * dt / 2; q[1] += snap.v[1] * dt / 2; return true; } if (L.calm()) return false; a = (a + V() / R() * dt / 2) % TAU; return true; },
      draw(g, w, h) {
        const { sm, k, x, y } = plan(w, h), X = q => x + q * k, Y = q => y - q * k, P = snap ? snap.p : [Math.cos(a) * R(), Math.sin(a) * R()], cut = sm ? w - 96 : w - Math.max(190, w * .3); g.save(); g.beginPath(); g.rect(0, 0, cut, h); g.clip(); table(g, w, h, x, y, k); [.5, 1].forEach(q => D.ring(g, x, y, q * k, 'rgba(170,185,255,.16)', 1)); D.ring(g, x, y, R() * k, 'rgba(255,255,255,.34)', 1.4, [5, 6]);
        [.5, 1].forEach(q => D.text(g, two(q) + ' m', x, y + q * k - 10, { a: 'center', s: 12.5, c: '#9aa0bc', halo: '#0c1020' })); if (!snap) D.line(g, x, y, X(P[0]), Y(P[1]), '#e8ecff', 1.8); hole(g, x, y); const c = -Math.sin(a), s = Math.cos(a), size = k * (.05 + .045 * Math.cbrt(M() / .5)), lv = V() * (sm ? 15 : 20), lf = F1() * (sm ? 3.3 : 4.4), vec = (ux, uy, l, q, wide) => D.arrow(g, X(P[0]) + ux * size, Y(P[1]) + uy * size, X(P[0]) + ux * (size + l), Y(P[1]) + uy * (size + l), q, wide);
        puck(g, X(P[0]), Y(P[1]), size); if (!snap) vec(-Math.cos(a), Math.sin(a), lf, D.c.force, 4.8); vec(c, -s, lv, D.c.vel, 3.8);
        D.dot(g, 13, h - 31, 4, D.c.vel); D.text(g, 'velocity', 22, h - 31, { s: 12.5, b: 600, c: D.c.vel, halo: '#0a0d1b' }); D.dot(g, 13, h - 14, 4, D.c.force); D.text(g, 'pull', 22, h - 14, { s: 12.5, b: 600, c: D.c.force, halo: '#0a0d1b' }); D.text(g, 'half speed', 10, 15, { s: 12.5, c: '#9aa0bc', halo: '#0a0d1b' }); g.restore();
        /* below the table: the string pulls on a spring scale */
        g.fillStyle = '#0b0d18'; g.fillRect(cut, 0, w - cut, h); D.line(g, cut, 0, cut, h, '#2b2e42', 1.5); const mx = cut + (w - cut) * (sm ? .36 : .4), top = sm ? 46 : 52, H = h - top - (sm ? 62 : 72), Fs = snap ? 0 : F1(), yy = top + 26 + (H - 26) * Fs / HOLDS; D.text(g, sm ? 'below' : 'below the table', cut + (w - cut) / 2, 16, { a: 'center', s: 12.5, c: '#9aa0bc' }); D.box(g, cut + 8, 27, w - cut - 16, 7, 2, '#3b4268'); D.dot(g, mx, 30.5, 3, '#05060c'); if (!snap) D.line(g, mx, 32, mx, top, '#e8ecff', 1.8);
        D.box(g, mx - 13, top, 26, H + 8, 7, 'rgba(160,190,255,.09)', 'rgba(190,205,255,.55)', 1.4); D.spring(g, mx, top + 3, mx, yy, { n: 8, r: 7, w: 1.8 }); D.box(g, mx - 13, yy - 2, 26, 4, 1, D.c.force); for (let q = 0; q <= HOLDS; q += 5) { const v = top + 26 + (H - 26) * q / HOLDS; D.line(g, mx + 13, v, mx + (q % 10 ? 18 : 22), v, '#8b90a8', 1.4); if (q % 10 === 0) D.text(g, q + (q === 30 ? ' N' : ''), mx + 26, v, { s: 12.5 }); }
        D.lcd(g, cut + (w - cut) / 2, h - (sm ? 24 : 28), one(Fs) + ' N', { s: sm ? 16 : 20, w: sm ? 80 : 110 });
      }
    };
  };

  /* ---------- pictures ---------- where does the ball fly? */
  const fly = (kind, label) => L.pic(w => Math.round(w * .84), (g, w, h) => {
    const R = Math.min(w, h) * .29, x = w * .36, y = h * .44, e = -.62, bx = x + Math.cos(e) * R, by = y - Math.sin(e) * R, c = -Math.sin(e), s = Math.cos(e), W = Math.max(2.6, w * .024), p = [[bx, by]]; D.ring(g, x, y, R, 'rgba(255,255,255,.42)', Math.max(1.4, w * .012), [4, 4]); D.dot(g, x, y, Math.max(2.4, w * .02), '#aab4e0'); D.line(g, x, y, x + Math.cos(e) * R * .45, y - Math.sin(e) * R * .45, '#e8ecff', Math.max(1.4, w * .012));
    const len = Math.min(w, h) * .56; for (let i = 1; i <= 20; i++) { const u = i / 20; if (kind === 'out') p.push([bx + Math.cos(e) * len * .9 * u, by - Math.sin(e) * len * .9 * u]); else if (kind === 'on') p.push([bx + c * len * u, by - s * len * u]); else { const q = e + 1.4 * u, r = R * (1 + .75 * u); p.push([x + Math.cos(q) * r, y - Math.sin(q) * r]); } }
    D.path(g, p.slice(0, -2), D.c.gold, W); const [m, n] = [p[p.length - 4], p[p.length - 1]]; D.arrow(g, m[0], m[1], n[0], n[1], D.c.gold, W); D.dot(g, bx, by, Math.max(5, w * .05), '#f0624f');
  }, label);

  /* why turning is an acceleration: the two velocities, and the difference between them */
  const change = host => L.figure(host, {
    dark: true, height: w => w < 520 ? 196 : 210, label: 'On the left a circle with a puck at two moments. The velocity arrow has the same length both times, but it has turned. On the right the two arrows start at the same point. The change from the first to the second points toward the middle of the circle.', cap: 'Same speed, new direction. The change in velocity points to the middle of the circle.',
    draw(g, w, h) {
      const sm = w < 520, R = h * .34, x = w * (sm ? .27 : .28), y = h * .5, l = R * .86, q = [112, 68].map(v => v * RAD), V = q.map(e => [Math.sin(e) * l, Math.cos(e) * l]); D.ring(g, x, y, R, 'rgba(255,255,255,.4)', 1.5, [5, 6]); D.dot(g, x, y, 3.4, '#aab4e0'); q.forEach((e, i) => { const px = x + Math.cos(e) * R, py = y - Math.sin(e) * R; puck(g, px, py, 8); D.arrow(g, px, py, px + V[i][0], py + V[i][1], D.c.vel, 3); });
      const mx = x, my = y - R; D.arrow(g, mx, my + 6, mx, y - 12, D.c.acc, 4);
      const ox = w * .6, oy = h * .45, k = Math.min(sm ? 1.5 : 1.75, (w - ox - 62) / V[0][0]); V.forEach((v, i) => D.arrow(g, ox, oy, ox + v[0] * k, oy + v[1] * k, D.c.vel, 3)); D.arrow(g, ox + V[0][0] * k, oy + V[0][1] * k, ox + V[1][0] * k, oy + V[1][1] * k, D.c.acc, 4); D.dot(g, ox, oy, 3, '#fff');
      D.text(g, 'before', ox + V[0][0] * k * .5 - 4, oy + V[0][1] * k * .5 - 13, { a: 'center', s: 13, b: 600, c: D.c.vel }); D.text(g, 'after', ox + V[1][0] * k * .5 - 6, oy + V[1][1] * k * .5 + 15, { a: 'center', s: 13, b: 600, c: D.c.vel }); D.text(g, 'change', ox + V[0][0] * k + 9, oy, { s: 13, b: 650, c: D.c.acc }); D.text(g, 'two moments', x, h - 12, { a: 'center', s: 12.5 }); D.text(g, 'their velocities compared', ox + l * k * .5, h - 12, { a: 'center', s: 12.5, max: w * .46 });
    }
  });

  /* who moves how fast on which radius, and the greatest acceleration in m/s^2 that is still realistic */
  const TURNS = [['A car drives', [8, 22, 1], [30, 150, 5], 7], ['A city bus drives', [5, 12, .5], [20, 80, 2], 2.6], ['A cyclist rides', [5, 13, .5], [15, 70, 1], 5], ['A speed skater glides', [10, 14, .2], [26, 40, 1], 7.6], ['An express train goes', [40, 80, 1], [2000, 6000, 200], 1.2], ['An airliner flies', [110, 220, 5], [4000, 14000, 500], 5.6]],
    HOLD = [['An athlete swings a hammer with a mass of 7.26 kg on a wire. It moves', 7.26, [1.7, 1.9, .02], [24, 28, .2]], ['A child with a mass of {m} kg rides on a merry-go-round. The child moves', [22, 40, 1], [1.5, 4, .1], [1.2, 3, .1]], ['A car with a mass of {m} kg drives around a curve. It moves', [900, 1900, 50], [40, 120, 5], [8, 18, .5], 6.5], ['A ball with a mass of {m} kg is swung on a string over a smooth table. It moves', [.15, .6, .05], [.5, 1.2, .05], [2, 5, .1]], ['A wet towel with a mass of {m} kg lies at the wall of a spin dryer. It moves', [.3, .8, .05], [.2, .26, .01], [18, 30, 1]]],
    GRIP = [['a dry road', 1.0], ['a wet road', .7], ['packed snow', .3], ['an icy road', .1]];

  L.stop({
    id: 'curve', n: 2, title: 'What pulls you around?', why: 'You swing a ball on a string in a circle, and the string breaks. Where does the ball go?', secs: ['6.2', '6.3'], min: 25,
    gist: 'A circle needs a force toward the middle, all the time: *F* = *mv*^{2}/*r*. Something real has to provide it, such as a string, the grip of a tire, or gravity.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'A puck moves on a circle with a radius of 0.50 m. Its angular velocity is 4.0 rad/s. How fast is it?', ans: 2, unit: 'm/s', traps: [[8, 'You divided. Multiply the radius by the angular velocity.'], [.125, 'You divided. Multiply the radius by the angular velocity.'], [4 * Math.PI, 'No 2\u03c0 here. The angular velocity is already in radians.']], hint: 'Speed is radius times angular velocity.', steps: ['*v* = *r\u03c9* = 0.50 m \u00d7 4.0 rad/s = 2.0 m/s'] } },

      { t: 'guess', ask: 'You swing a ball on a string in a circle. Seen from above, it moves counterclockwise. The string breaks. Which way does the ball fly, seen from above?', a: 1, options: [
        { t: 'Straight outward', pic: fly('out', 'The ball flies straight away from the middle of the circle.'), say: 'That is what most people expect. But the ball was not moving outward when the string broke. It was moving along the circle, and it goes straight on in this direction.' },
        { t: 'Straight ahead', pic: fly('on', 'The ball flies straight on, along a line that touches the circle.'), say: 'Yes. It goes straight on in the direction in which it was moving at that moment.' },
        { t: 'On along a curve', pic: fly('curve', 'The ball flies on along a curve that gets wider.'), say: 'The ball does not remember the circle. As soon as nothing pulls it around, it goes straight on.' }] },

      { t: 'lab', sim: 'cut', title: 'Cut the string', intro: 'A puck glides on a table with a cushion of air, so there is almost no friction. A string holds it on a circle. You look down from above. Drag the scissors around the circle to choose where the string is cut.' },

      { t: 'text', title: 'Nothing pulls outward', verdict: true, body: [
        '<p>Without the string, nothing changes the direction of the puck. So it moves on in a straight line, with the velocity it had at the moment of the cut. This line touches the circle at one point. It is called a <b>tangent</b>.</p>',
        '<p>Why do so many people expect it to fly outward? When you swing a ball, you feel a pull at your hand, away from the middle. But that is the string pulling on <b>your hand</b>. The string pulls the ball the other way: inward. On the ball, nothing pulls outward.</p>',
        '<p>So a circle is a path that is bent all the time. Without a pull toward the middle there is no circle. The next question is how strong this pull has to be.</p>'] },

      { t: 'lab', sim: 'string', title: 'How hard must the string pull?', nav: 'Measure the pull', intro: 'The string goes through a hole in the table and ends at a spring scale. The scale shows in newtons (N), the unit of force, how hard the string pulls the puck toward the middle. The string holds up to 30 N.' },

      { t: 'text', title: 'Turning is accelerating', body: [
        '<p>A velocity has a size and a direction. On a circle at a steady speed the size stays the same, but the direction changes all the time. A change of direction is a change in velocity, so it is an <b>acceleration</b>.</p>', change,
        '<div class="eq">*a*_{c} = ' + F('*v*^{2}', '*r*') + ' <small>Centripetal acceleration. Centripetal means \u201ctoward the center\u201d. With *v* = *r\u03c9* it can also be written *a*_{c} = *r\u03c9*^{2}.</small></div>',
        '<p>By Newton\u2019s second law, *F* = *ma*, an acceleration toward the middle needs a net force toward the middle:</p><div class="eq">*F*_{c} = *m*' + F('*v*^{2}', '*r*') + ' <small>Centripetal force. Twice the speed needs four times the force. At the same speed, twice the radius needs half the force.</small></div>',
        '<p>The <b>centripetal force</b> is not a new kind of force. It is a job that some real force has to do. When nothing does the job, there is no circle.</p>'] },

      { t: 'sort', title: 'Who does the job?', ask: 'Each of these moves in a circle. Which force pulls or pushes it toward the middle?', cats: ['Pull of a rope or wire', 'Push of a wall', 'Grip on the ground', 'Gravity'], miss: 'Not that one. What touches it? And if nothing touches it, what else can pull?', items: [
        ['The Moon goes around the Earth.', 3, 'Nothing touches the Moon. Gravity reaches that far.'],
        ['A car drives around a flat curve.', 2, 'The road pushes sideways on the tires. This is static friction, because the tires roll and do not slide.'],
        ['A towel goes around in a spin dryer.', 1, 'The wall of the drum pushes the towel toward the middle.'],
        ['An athlete swings a heavy ball on a wire.', 0, 'The wire pulls the ball inward. The athlete holds the other end.'],
        ['A soccer player runs in a curve.', 2, 'The shoes push outward on the grass, and the grass pushes the player inward.'],
        ['A space station goes around the Earth.', 3, 'The same as for the Moon.']] },

      { t: 'example', title: 'How fast through the curve?', ask: 'A flat curve has a radius of 50.0 m. The road is wet, and the tires can hold the car with a force of up to 0.700 times its weight. What is the highest speed at which it gets through?', steps: [
        ['The grip of the tires does the job. Its limit is the coefficient of friction *\u03bc*_{s} (the Greek letter \u201cmew\u201d, here 0.700) times the weight *mg*, the mass times *g* = 9.80 m/s^{2}.', '*F*_{max} = *\u03bc*_{s}*mg*'],
        ['At the highest speed, the curve needs exactly this force.', '*m*' + F('*v*^{2}', '*r*') + ' = *\u03bc*_{s}*mg*'],
        ['The mass is on both sides, so it drops out. Solve for the speed.', '*v* = \u221a(*\u03bc*_{s}*gr*)'],
        ['Put in the numbers.', '*v* = \u221a(0.700 \u00d7 9.80 \u00d7 50.0) = \u221a343 = 18.5 m/s'],
        ['That is about 41 mi/h. With equally good tires, a heavy car and a light one have the same limit. (A tall truck can tip over even earlier.)', '']] },

      { t: 'faded', ask: 'A motorcycle and its rider have a mass of 250 kg together. They go around a flat curve with a radius of 40.0 m at a steady 12.0 m/s.', lines: [
        { line: 'Their acceleration toward the middle:', ans: 3.6, unit: 'm/s^{2}', traps: [[.3, 'Square the speed first: 12.0 times 12.0.'], [5760, 'You multiplied by the radius. Divide by it.'], [.2778, 'That is upside down. The speed squared goes on top.'], [0, 'The speed is steady, but the direction changes. So there is an acceleration: *v*^{2}/*r*.']], hint: 'Speed squared, divided by the radius.', steps: ['*a*_{c} = 12.0^{2} / 40.0 = 144 / 40.0 = 3.60 m/s^{2}'] },
        { line: 'The force toward the middle that they need:', ans: 900, unit: 'N', traps: [[250 / 3.6, 'You divided. Force is mass times acceleration.'], [2450, 'That is their weight. How much force does the acceleration of 3.60 m/s^{2} need?'], [75, 'It looks as if you did not square the speed.']], hint: 'Mass times acceleration.', steps: ['*F*_{c} = 250 kg \u00d7 3.60 m/s^{2} = 900 N'] },
        { line: 'The force they would need at 24.0 m/s:', ans: 3600, unit: 'N', traps: [[1800, 'That would be right if the force grew in step with the speed. It grows with the square.'], [450, 'More speed needs more force, not less.']], hint: 'Twice the speed. The force grows with the square of the speed.', steps: ['2 \u00d7 2 \u00d7 900 N = 3,600 N'], say: 'Right. That is much more than their weight, 2,450 N. Ordinary tires cannot grip that hard, so they would slide off the road.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        if (k % 3 === 0) { let s, V, R, most, v, q, a; do { [s, V, R, most] = r.pick(TURNS); v = r.step(...V); q = r.step(...R); a = v * v / q; } while (a > most); return { ask: s + ' at a steady ' + L.num(v) + ' m/s around a curve with a radius of ' + L.num(q) + ' m. How big is the acceleration toward the middle?', ans: a, unit: 'm/s^{2}', traps: [[v / q, 'Square the speed.'], [q / v / v, 'That is upside down. The speed squared goes on top.'], [v * v * q, 'You multiplied by the radius. Divide by it.'], [2 * v / q, 'You doubled the speed. Squared means the speed times itself.']], hint: 'Use *a*_{c} = *v*^{2}/*r*.', steps: ['*a*_{c} = *v*^{2} / *r*', '*a*_{c} = ' + L.num(v) + '^{2} / ' + L.num(q) + ' = ' + U.exact(v * v) + ' / ' + L.num(q) + ' = ' + L.num(a) + ' m/s^{2}'] }; }
        if (k % 3 === 1) { const [s, M, R, V, most] = r.pick(HOLD), m = Array.isArray(M) ? r.step(...M) : M; let q, v; do { q = r.step(...R); v = r.step(...V); } while (most && v * v / q > most); const f = m * v * v / q; return { ask: s.replace('{m}', L.num(m)) + ' at ' + L.num(v) + ' m/s on a circle with a radius of ' + L.num(q) + ' m. Which force toward the middle does this need?', ans: f, unit: 'N', traps: [[m * v / q, 'Square the speed.'], [v * v / q, 'That is the acceleration. Multiply it by the mass.'], [m * v * v * q, 'You multiplied by the radius. Divide by it.'], [m * U.G, 'That is the weight. The circle needs *mv*^{2}/*r*.'], [m * v * v / 2, 'That is the kinetic energy. The force is *mv*^{2}/*r*.']], hint: 'Use *F*_{c} = *mv*^{2}/*r*.', steps: ['*a*_{c} = ' + L.num(v) + '^{2} / ' + L.num(q) + ' = ' + L.num(v * v / q, 5) + ' m/s^{2}', '*F*_{c} = ' + L.num(m) + ' kg \u00d7 ' + L.num(v * v / q, 5) + ' m/s^{2} = ' + L.num(f) + ' N'] }; }
        const [road, mu] = r.pick(GRIP), q = r.step(25, 150, 5), v = Math.sqrt(mu * U.G * q); if (r() < .65) return { ask: 'A flat curve has a radius of ' + L.num(q) + ' m. On ' + road + ' the tires hold with up to ' + L.num(mu) + ' times the weight of the car (*\u03bc*_{s} = ' + L.num(mu) + '). What is the highest speed at which the car gets through the curve?', ans: v, unit: 'm/s', traps: [[v * v, 'That is *v*^{2}. Take the square root.'], [Math.sqrt(mu * q), 'You left out *g* = 9.80 m/s^{2}.'], [mu * U.G * q / 2, 'Take the square root, not half.'], [Math.sqrt(U.G * q), 'You left out the grip. The force is *\u03bc*_{s} times the weight.']], hint: 'The mass drops out: *v* = \u221a(*\u03bc*_{s}*gr*).', steps: ['*v*^{2} = *\u03bc*_{s}*gr* = ' + L.num(mu) + ' \u00d7 9.80 \u00d7 ' + L.num(q) + ' = ' + L.num(v * v, 4), '*v* = \u221a' + L.num(v * v, 4) + ' = ' + L.num(v) + ' m/s'] };
        let s; do s = r.step(8, 26, 1); while (s * s / U.G / q > .95 || s * s / U.G / q < .08); const f = s * s / U.G / q; return { ask: 'A car drives around a flat curve with a radius of ' + L.num(q) + ' m at ' + L.num(s) + ' m/s. Which coefficient of friction *\u03bc*_{s} do its tires need at least?', ans: f, unit: '', traps: [[s * s / q, 'That is the acceleration in m/s^{2}. Divide it by *g*.'], [s / U.G / q, 'Square the speed.'], [1 / f, 'That is upside down.'], [f * U.G * U.G, 'You multiplied by *g*. Divide by it.']], hint: 'The grip *\u03bc*_{s}*mg* has to be at least *mv*^{2}/*r*. The mass drops out.', steps: ['*\u03bc*_{s} = *v*^{2} / (*gr*)', '*\u03bc*_{s} = ' + L.num(s) + '^{2} / (9.80 \u00d7 ' + L.num(q) + ') = ' + s * s + ' / ' + L.num(U.G * q, 4) + ' = ' + L.num(f)], say: 'Right. A coefficient has no unit.' };
      }) },

      { t: 'check', qs: [
        { ask: 'A car drives around a curve at a steady 15 m/s. Is it accelerating?', a: 0, options: [['Yes, because the direction of its velocity changes.', 'Right. The acceleration points to the middle of the curve.'], ['No, because its speed stays the same all through the curve.', 'The speed does. But a velocity also has a direction.'], ['Only when the driver steps on the gas or on the brake.', 'That changes the speed. The steering wheel changes the direction, and that counts too.']] },
        { ask: 'A ball on a string circles on a smooth table. Which horizontal forces act on the ball? Leave out friction.', a: 2, options: [['The string pulls inward, and an equal force pushes outward.', 'Two equal, opposite forces cancel. Then the ball would move in a straight line.'], ['Only a force that pushes it outward', 'Then it would move away from the middle. What bends its path inward?'], ['Only the pull of the string, toward the middle', 'Right. This one force bends the path into a circle.']] },
        { ask: 'A car is in a curve to the left when it reaches a patch of ice. The tires lose all their grip. Which way does the car move on the ice?', a: 1, options: [['Straight to the right, away from the middle of the curve', 'No force pushes it to the right. What did it do just before the ice?'], ['Straight on, in the direction it had when it reached the ice', 'Right. Without grip nothing bends its path. The road turns left, and the car does not.'], ['On around the curve, because the wheels point to the left', 'Turned wheels need grip to change the direction.']] },
        { ask: 'You take the same curve at three times the speed. How much force toward the middle do you need?', a: 2, options: [['Three times as much', 'The speed comes in as a square.'], ['The same, because the curve is the same', 'The faster you are, the more quickly your velocity has to turn.'], ['Nine times as much', 'Right. Three times three.']] }] },

      { t: 'book', secs: ['6.2', '6.3'], look: ['How the book gets *v*^{2}/*r* from two velocity arrows.', 'How many times *g* a centrifuge can reach.', 'The example with a car in a flat curve. Which force does the job there?'], q: { ask: 'A car with a mass of 1,200 kg drives around a flat curve with a radius of 60.0 m at 12.0 m/s. Which force toward the middle does it need?', ans: 2880, unit: 'N', traps: [[240, 'Square the speed.'], [2.4, 'That is the acceleration. Multiply it by the mass.'], [11760, 'That is the weight of the car.']], hint: 'Use *F*_{c} = *mv*^{2}/*r*.', steps: ['*a*_{c} = 12.0^{2} / 60.0 = 2.40 m/s^{2}', '*F*_{c} = 1,200 kg \u00d7 2.40 m/s^{2} = 2,880 N'] } },

      { t: 'tell', ask: 'A friend says: \u201cI drive around the curve at a steady 30 miles per hour, so there is no acceleration.\u201d What do you answer?', model: 'The speed is steady, but the direction of the velocity changes all the time. A change in velocity is an acceleration, and here it points to the middle of the curve. It needs a force toward the middle. The road gives this force through the grip of the tires. Without grip the car would go straight on.', points: ['The direction changes, so the velocity changes.', 'The acceleration points to the middle of the curve.', 'The grip of the tires provides the force.'] }
    ]
  });
})();
