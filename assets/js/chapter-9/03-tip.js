/* Stop 3. Center of gravity and stability: a truck on a platform that tilts, and bricks at the edge of a table. OpenStax 9.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c9, F = L.frac, RAD = Math.PI / 180;

  /* ---------- the truck ----------
     All lengths in meters. The empty truck has 3,000 kg with its center of gravity 0.80 m above the ground, the load has 6,000 kg. b: half of the width between the outer edges of the tires. */
  const TRUCK = [3000, .8], LOAD = 6000, height = hl => hl == null ? TRUCK[1] : (TRUCK[0] * TRUCK[1] + LOAD * hl) / (TRUCK[0] + LOAD), limit = (b, h) => Math.atan(b / h) / RAD;
  /* The truck from behind, with open doors. The origin is on the ground in the middle between the wheels, S: pixels for one meter, hl: height of the middle of the load, or null */
  const rear = (g, S, b, hl, o) => {
    o = o || {}; const B = (x, y, w, h, r, f, s, lw) => D.box(g, x * S, -(y + h) * S, w * S, h * S, r * S, f, s, lw); B(-b + .3, .37, 2 * b - .6, .1, .02, '#454b64'); D.dot(g, 0, -.42 * S, .16 * S, '#3a4058'); D.ring(g, 0, -.42 * S, .16 * S, '#6b728f', 1);
    [-1, 1].forEach(k => [0, 1].forEach(i => { const x = k > 0 ? b - .25 * (i + 1) : -b + .25 * i; B(x + .008, 0, .234, .86, .07, D.fade(g, x * S, 0, (x + .25) * S, 0, ['#171821', '#363948', '#14151d']), 'rgba(150,156,180,.45)', 1); for (let q = .12; q < .8; q += .13) D.line(g, (x + .05) * S, -q * S, (x + .19) * S, -q * S, 'rgba(0,0,0,.5)', 1); }));
    B(-.92, .61, 1.84, .14, .02, '#2c3145', '#59607c', 1); B(-.98, .75, 1.96, 3.05, .05, o.body || 'rgba(17,23,42,.94)', '#e3e8f6', Math.max(1.6, S * .035)); [-.92, .84].forEach(x => B(x, .82, .08, 2.9, .01, 'rgba(140,152,190,.4)')); B(-.98, 3.62, 1.96, .18, .05, D.fade(g, 0, -3.8 * S, 0, -3.62 * S, ['#5b86e6', '#3458b8'])); [-.88, .62].forEach(x => { B(x, .63, .26, .1, .02, '#ff5b4c'); }); B(-.2, .62, .4, .11, .01, '#e9ecf5');
    if (hl != null) { B(-.84, hl - .4, 1.68, .05, 0, '#9aa2be'); B(-.66, hl - .35, 1.32, .7, .03, D.fade(g, 0, -(hl + .35) * S, 0, -(hl - .35) * S, ['#e0a04c', '#b8742a', '#7a4817']), '#ffd9a0', 1.2); [-.33, 0, .33].forEach(x => D.line(g, x * S, -(hl + .33) * S, x * S, -(hl - .33) * S, 'rgba(60,32,8,.45)', 1.2)); }
  };

  L.sims.truck = lab => {
    let A = 0, lean = 0, v = 0, run = 'flat', G = null, last = null; const STRAP = .15, hl = () => lab.v.load ? lab.v.hl : null, h = () => height(hl()), b = () => lab.v.w / 2, T = () => limit(b(), h()), name = { flat: 'Tilt the platform', up: 'Hold', hold: 'Go on', tip: 'Hold', done: 'Level again', down: 'Tilt the platform' };
    const to = s => { run = s; if (lab.ctl.go) lab.ctl.go.b.textContent = name[s]; };
    const end = () => { to('done'); last = T(); const r = b() / h(); lab.note('It tipped at ' + L.fix(last, 1) + '\u00b0. There the platform rises ' + L.fix(r, 2) + ' m for every meter across. Compare: half of the width / height of the center of gravity = ' + L.fix(b(), Math.abs(b() * 100 - Math.round(b() * 100)) > 1e-6 ? 3 : 2) + ' / ' + L.fix(h(), 2) + ' = ' + L.fix(b() / h(), 2) + '.', 'ok'); if (!lab.memo.t.tip) { lab.memo.first = +last.toFixed(1); lab.hit('tip'); } if (!lab.v.load && lab.v.w === 1.8) lab.hit('empty'); };
    return {
      controls: [
        { k: 'load', type: 'check', name: 'Heavy load on the truck (6,000 kg)', def: true },
        { k: 'hl', name: 'Height of the load', min: 1.1, max: 3.35, step: .05, def: 1.85, unit: 'm', dec: 2 },
        { k: 'w', name: 'Distance between the wheels, outside', min: 1.6, max: 2.4, step: .05, def: 1.8, unit: 'm', dec: 2 },
        { k: 'go', type: 'button', name: 'Tilt the platform', main: true, press() { if (run === 'flat' || run === 'hold') { if (run === 'flat') lab.note(''); to('up'); } else if (run === 'up') to('hold'); else if (run === 'done') to('down'); } }],
      change(k) { if (k === 'load') lab.enable('hl', lab.v.load); if (run !== 'flat') to('down'); lab.note(''); },
      meters: [{ name: 'Slope', val: () => L.fix(A, 1) + '\u00b0' }, { name: 'Center of gravity', val: () => L.fix(h(), 2) + '\u00a0m high' }, { name: 'Last time it tipped at', val: () => last ? L.fix(last, 1) + '\u00b0' : '\u2013' }],
      tasks: [
        { id: 'tip', ask: 'Tilt the platform until the truck tips. Watch the line that hangs from the center of gravity.', say: () => 'It tips at ' + L.fix(lab.memo.first || 31, 1) + '\u00b0. That is the moment when the line passes the outer edge of the lower wheel.' },
        { id: 'low', ask: 'Now load the truck so that it still stands at 35\u00b0. Leave the wheels at 1.80 m.', say: 'With the load at 1.50 m or lower, the truck still stands at 35\u00b0. The center of gravity is lower now, so it takes a steeper slope to bring the line to the wheel.', hint: 'Move the load, then tilt again. Which way does the center of gravity have to go?' },
        { id: 'empty', ask: 'Take the load off, and leave the wheels at 1.80 m. Does the light, empty truck tip on a gentler slope or on a steeper one?', say: 'The empty truck tips on a steeper slope, at 48.4\u00b0. It has only a third of the mass, but its center of gravity is low. A thing does not tip because it is light.', hint: 'Switch the load off and tilt.' },
        { id: 'wide', ask: 'Put the load back, all the way up. How far apart must the wheels be so that the truck stands at 25\u00b0?', say: 'The wheels must be at least 2.35 m apart. A wide stance helps, too: the line has to move farther before it passes the wheel.', hint: 'The load must be at 3.35 m. Then make the distance between the wheels bigger and tilt again.' }],
      height: w => w < 600 ? 350 : 380, state: () => run, /* for the automatic student */
      describe: () => 'A truck seen from behind stands on a platform that can tilt. ' + (lab.v.load ? 'Its load is ' + L.fix(lab.v.hl, 2) + ' meters above the ground. ' : 'It is empty. ') + 'The wheels are ' + L.fix(lab.v.w, 2) + ' meters apart, and the center of gravity is ' + L.fix(h(), 2) + ' meters high. The slope is ' + L.fix(A, 1) + ' degrees. ' + (run === 'done' ? 'The truck has tipped over its lower wheel and hangs in a safety strap.' : 'The line from the center of gravity ends between the wheels.'),
      tick(dt) {
        if (run === 'up') { const a = A; A += 6 * dt; if (A >= T()) { A = T(); to('tip'); lean = .012; v = 0; } if (a < 35 && A >= 35 && run === 'up' && lab.v.load && lab.v.w === 1.8 && lab.memo.t.tip) lab.hit('low'); if (a < 25 && A >= 25 && run === 'up' && lab.v.load && lab.v.hl > 3.33 && lab.memo.t.low) lab.hit('wide'); return true; }
        if (run === 'tip') { v += 3.4 * Math.sin(lean) * dt; lean += v * dt; if (lean > STRAP) { lean = STRAP; end(); return false; } return true; }
        if (run === 'down') { A = Math.max(0, A - 60 * dt); lean = Math.max(0, lean - .8 * dt); if (!A && !lean) { to('flat'); return false; } return true; } return false;
      },
      draw(g, w, ph) {
        const sm = w < 600, S = Math.min((ph - 30) / 4.85, w / 6.7), hx = sm ? 3.42 * S + 4 : w * .5, hy = ph - (sm ? 20 : 24), a = A * RAD, q = a + lean, c = Math.cos(a), s = Math.sin(a), e = .3, on = (u, y) => [hx + (-u * c + y * s) * S, hy - (u * s + y * c) * S], C = on(e, 0), at = (x, y) => [C[0] + (x * Math.cos(q) + y * Math.sin(q)) * S, C[1] + (x * Math.sin(q) - y * Math.cos(q)) * S]; G = { S, hx, hy };
        U.hall(g, w, hy, sm ? [.62] : [.2, .8], { y: sm ? 6 : 10, r: sm ? w * .4 : w * .2 }); U.floor(g, w, ph, hy);
        /* the lift under the platform, the platform, a post for the strap */
        if (A > 1.5) { const p = on(2.55, -.12), x = hx - 2.05 * S, d = [p[0] - x, p[1] - hy], z = (k, r, col) => { g.lineCap = 'round'; D.line(g, x, hy, x + d[0] * k, hy + d[1] * k, col, r); g.lineCap = 'butt'; }; z(1, S * .07, '#dfe4f2'); z(.55, S * .15, '#6d7592'); }
        const P0 = on(3.4, 0); g.save(); g.translate(...P0); g.rotate(a); D.box(g, 0, 0, 3.4 * S, .13 * S, 2, D.fade(g, 0, 0, 0, .13 * S, ['#9aa3c2', '#565d7a']), '#c8cfe6', 1); for (let i = 1; i < 14; i++) D.line(g, i * 3.4 * S / 14, 2, i * 3.4 * S / 14, .13 * S - 1, 'rgba(20,24,40,.45)', 1); g.restore(); { const q = [on(e - .12, 0), on(e - .12, .13), on(e - .03, .13), on(e - .03, 0)]; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = '#e8ecf8'; g.fill(); } /* a ledge: without it the truck would slide before it tips */ D.dot(g, hx, hy, .1 * S, '#c8cfe6'); D.dot(g, hx, hy, .04 * S, '#20243a');
        const p1 = on(3.3, 0), p2 = on(3.3, 1.5); D.line(g, ...p1, ...p2, '#8d95b4', Math.max(3, .07 * S)); const far = b() + .98, len = (() => { const z = a + STRAP, u = [C[0] + (-far * Math.cos(z) + 3.2 * Math.sin(z)) * S, C[1] + (-far * Math.sin(z) - 3.2 * Math.cos(z)) * S]; return Math.hypot(u[0] - p2[0], u[1] - p2[1]); })(), k = at(-far, 3.2), n = Math.hypot(k[0] - p2[0], k[1] - p2[1]), droop = n * Math.sqrt(Math.max(0, .375 * (len / n - 1))); g.beginPath(); g.moveTo(...p2); g.quadraticCurveTo((p2[0] + k[0]) / 2, (p2[1] + k[1]) / 2 + 2 * droop, ...k); g.strokeStyle = '#ffb457'; g.lineWidth = 2; g.stroke();
        /* where the truck stands: from one outer edge of the tires to the other */
        const E = on(e + 2 * b(), 0), out = lean > .013; D.line(g, C[0], C[1], E[0], E[1], out ? D.c.rose : D.c.mint, 4); g.save(); g.translate(...C); g.rotate(q); g.translate(-b() * S, 0); rear(g, S, b(), hl()); if (lab.v.load && !sm) D.text(g, '6,000 kg', 0, -(lab.v.hl - .19) * S, { a: 'center', s: 13, b: 700, c: '#2a1604', max: 1.25 * S }); g.restore();
        /* the centers of gravity: small ones of the truck and of the load, the big one of both together */
        const M = at(-b(), h()); if (lab.v.load) { const m1 = at(-b(), TRUCK[1]), m2 = at(-b(), lab.v.hl); D.line(g, ...m1, ...m2, 'rgba(255,255,255,.55)', 1.2, [3, 3]); [m1, m2].forEach(m => { D.dot(g, m[0], m[1], 4.6, '#0b0e18'); D.ring(g, m[0], m[1], 4.6, '#fff', 1.4); }); }
        const u = (hx - M[0]) / c / S, foot = u > 0 ? hy - u * s * S : hy; D.line(g, M[0], M[1], M[0], foot, out ? D.c.rose : '#fff', 2.2, [6, 4]); g.beginPath(); g.moveTo(M[0] - 5, foot - 12); g.lineTo(M[0] + 5, foot - 12); g.lineTo(M[0], foot - 1); g.closePath(); g.fillStyle = out ? D.c.rose : '#fff'; g.fill(); U.cog(g, M[0], M[1], sm ? 9 : 11);
        if (!sm) D.text(g, 'center of gravity', M[0] + 1.35 * S, M[1] + 4, { s: 13.5, b: 600, c: '#fff', halo: '#0b0f1c' });
        /* the slope */
        if (A > .5) { const r = 1.05 * S; g.beginPath(); g.arc(hx, hy, r, Math.PI, Math.PI + a); g.strokeStyle = D.c.gold; g.lineWidth = 2; g.stroke(); if (A > 10) D.text(g, L.fix(A, 1) + '\u00b0', hx - 1.5 * S * Math.cos(a * .45), hy - 1.5 * S * Math.sin(a * .45), { a: 'center', s: 15, b: 700, c: D.c.gold, halo: '#0b0f1c' }); }
        if (run === 'done') D.text(g, 'It tips.', sm ? w - 12 : w - 24, 22, { a: 'right', s: 17, b: 750, c: D.c.rose, halo: '#0b0f1c' });
      }
    };
  };

  /* ---------- bricks at the edge of a table ----------
     Every brick is 24 cm long. s[i]: how far brick i sticks out over the thing below it, in cm; brick 0 is the top one. The bricks 0..j stay up as long as their common center of gravity is not beyond the edge they rest on. */
  const LEN = 24, reach = s => s.map((_, i) => s.slice(i).reduce((a, b) => a + b, 0)) /* right end of each brick, from the edge of the table */, spare = (s, j) => { const R = reach(s); return (j + 1 < s.length ? R[j + 1] : 0) - (R.slice(0, j + 1).reduce((a, b) => a + b, 0) / (j + 1) - LEN / 2); }, weak = s => s.findIndex((_, j) => spare(s, j) < -1e-9);
  L.sims.stack = lab => {
    let s = [0], G = null, fall = null, off = null, good = [0]; const n = () => +lab.v.n, j = () => Math.min(n() - 1, +lab.v.i), total = () => s.reduce((a, b) => a + b, 0), says = q => L.fix(q, q % 1 ? 1 : 0) + '\u00a0cm', which = i => n() === 1 ? 'The brick' : i ? 'Brick ' + (i + 1) + ' and everything on it' : 'The top brick';
    const drop = i => { fall = { t: 0, i, s: s.slice() }; off = null; lab.note(which(i) + ' fell. The center of gravity was beyond the edge below.', 'no'); };
    return {
      controls: [
        { k: 'n', type: 'pick', name: 'How many bricks?', def: '1', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']] },
        { k: 'i', type: 'pick', name: 'Which one do you move? (Bricks on it move along.)', def: '0', options: [['0', 'Top'], ['1', '2nd'], ['2', '3rd'], ['3', '4th']] },
        { k: 's', name: 'It sticks out over what is below by', min: 0, max: 14, step: .5, def: 0, unit: 'cm', dec: 1 },
        { k: 'clr', type: 'button', name: 'Put them straight again', press() { s = s.map(() => 0); good = s.slice(); fall = null; lab.set('s', 0); lab.note(''); } }],
      change(k, byHand) {
        if (k === 'n') { s = Array(n()).fill(0); good = s.slice(); fall = null; if (+lab.v.i >= n()) lab.set('i', String(n() - 1)); lab.set('s', 0); lab.note(''); return; } if (k === 'i') { if (+lab.v.i >= n()) { lab.note('There is no such brick yet. Take more bricks first.', 'no'); lab.set('i', String(n() - 1)); return; } lab.set('s', s[j()]); return; }
        if (k === 's' && byHand) { if (fall) { lab.v.s = s[j()]; return; } s[j()] = lab.v.s; const w = weak(s); if (w >= 0) drop(w); else { good = s.slice(); lab.note(''); } }
      },
      meters: [{ name: 'The top brick reaches out', val: () => says(total()) }, { name: 'You can still move it by', val: () => fall ? '\u2013' : (() => { let q = 0; const t = s.slice(); for (;;) { t[j()] += .5; if (weak(t) >= 0 || t[j()] > 24) break; q += .5; } return says(q); })() }],
      tasks: [
        { id: 'one', ask: 'Take one brick, 24 cm long. How far can it stick out over the edge of the table?', when: () => n() === 1 && s[0] === 12 && !fall, hold: .6, say: 'The brick can stick out by 12 cm, half of its length. Then its center of gravity is exactly above the edge.', hint: 'Go on until it falls. It comes back by itself.' },
        { id: 'two', ask: 'Take two bricks. How far can the top one reach beyond the table now?', when: () => n() === 2 && total() >= 18 && !fall, hold: .6, say: 'The top brick can reach 18 cm beyond the table. That is 12 cm over the brick below, and then 6 cm with both together. The common center of gravity of the two is above the edge.', hint: 'First push the top brick out as far as it goes. Then push the lower one. The top brick moves along.' },
        { id: 'out', ask: 'Take four bricks. Bring the top brick so far out that no part of it is above the table.', when: () => n() === 4 && total() >= 24 && !fall, hold: .6, say: 'The top brick is completely past the edge. The farthest you can get is 12 + 6 + 4 + 3 = 25 cm, and the brick is 24 cm long. If you try it with books, stay a little below half of their length.', hint: 'Begin at the top. Push each brick out as far as it goes, then take the one below it.' }],
      height: w => w < 600 ? 320 : 340,
      describe: () => n() + (n() === 1 ? ' brick lies' : ' bricks lie') + ' at the edge of a table. ' + s.map((q, i) => (i ? 'Brick ' + (i + 1) : 'The top brick') + ' sticks out by ' + L.fix(q, 1) + ' centimeters over what is below.').join(' ') + ' The top brick reaches ' + L.fix(total(), 1) + ' centimeters beyond the table.' + (fall ? ' The bricks are falling.' : ''),
      spot: i => [G.x(reach(s)[i] - 6), G.y(i) + G.H / 2], px: () => G.k, /* for the automatic student */
      grab: (x, y, w, h, r) => { if (!G || fall) return null; const R = reach(s); let best = null; s.forEach((_, i) => { if (x > G.x(R[i] - LEN) - 6 && x < G.x(R[i]) + 6 + r * .4 && y > G.y(i) - (i ? 0 : r) && y < G.y(i) + G.H + (i === n() - 1 ? r * .3 : 0)) best = i; }); return best; },
      drag(i, x) { if (fall) return; if (off == null) { off = x - G.x(s[i]); if (j() !== i) lab.set('i', String(i), true); return; } const v = U.lim(Math.round((x - off - G.x(0)) / G.k * 2) / 2, 0, 14); if (v !== s[i]) lab.set('s', v, true); }, drop() { off = null; },
      tick(dt) { if (!fall) return false; fall.t += dt; if (fall.t > 1.9) { s = good.slice(); fall = null; lab.set('s', s[j()]); return false; } return true; },
      draw(g, w, h) {
        const sm = w < 600, ty = h - (sm ? 74 : h < 300 ? 68 : 88), k = Math.min(w * (sm ? .0115 : .0098), (ty - 42) / 28.4), H = 7.1 * k, ex = w * (sm ? .52 : .5), X = v => ex + v * k, Y = i => ty - (n() - i) * H; G = { k, H, x: X, y: Y };
        U.hall(g, w, h, sm ? [.4] : [.22, .7], { y: sm ? 6 : 10, r: sm ? w * .5 : w * .24, wall: ['#05070d', '#0c1120', '#121930'] });
        /* the table, and a soft mat below */
        D.box(g, X(4), h - 16, w - X(4) + 20, 30, 8, D.fade(g, 0, h - 16, 0, h, ['#5b78c9', '#2d3f7a']), '#8fa8ee', 1); D.box(g, -10, ty, ex + 10, 15, 2, D.fade(g, 0, ty, 0, ty + 15, ['#d9a86c', '#8d5c2c']), '#f0cd9a', 1); D.box(g, ex - 46, ty + 15, 16, h, 1, D.fade(g, ex - 46, 0, ex - 30, 0, ['#8d5c2c', '#5b3816']));
        D.line(g, ex, 26, ex, ty, 'rgba(255,255,255,.4)', 1.2, [5, 5]);
        const st = fall ? fall.s : s, R = reach(st), brick = (i, x, y) => { D.box(g, x, y, LEN * k, H, 2, D.fade(g, 0, y, 0, y + H, i === j() && !fall ? ['#e98a5c', '#c25a30', '#8a3a1a'] : ['#cf7a52', '#a64f2c', '#743018']), '#f2b08c', 1.2); [.2, .5, .8].forEach(u => { g.beginPath(); g.ellipse(x + LEN * k * u, y + H * .5, LEN * k * .055, H * .2, 0, 0, D.TAU); g.fillStyle = 'rgba(40,14,4,.55)'; g.fill(); }); };
        st.forEach((_, i) => { if (!fall || i > fall.i) brick(i, X(R[i] - LEN), Y(i)); }); if (fall) { const t = fall.t, turn = Math.min(1.25, .5 * 7 * t * t * (.25 + t)), slide = Math.max(0, t - .42); g.save(); g.globalAlpha = Math.max(0, Math.min(1, (1.5 - t) * 2.2)); const e = X(fall.i + 1 < st.length ? R[fall.i + 1] : 0), y0 = Y(fall.i) + H; g.translate(e + slide * 40, y0 + slide * slide * 620); g.rotate(turn); for (let i = 0; i <= fall.i; i++) brick(i, X(R[i] - LEN) - e, Y(i) - y0); g.restore(); return; }
        /* the common center of gravity of the chosen brick and everything on it, and the edge that carries them */
        const q = j(), cx = R.slice(0, q + 1).reduce((a, b) => a + b, 0) / (q + 1) - LEN / 2, edge = q + 1 < st.length ? R[q + 1] : 0, y1 = Y(q) + H, cy = (Y(0) + y1) / 2, tight = edge - cx < .3; D.line(g, X(cx), cy, X(cx), y1 + 9, tight ? D.c.gold : '#fff', 2, [5, 4]); U.cog(g, X(cx), cy, sm ? 8 : 10); g.beginPath(); g.moveTo(X(edge), y1); g.lineTo(X(edge) + 7, y1 + 12); g.lineTo(X(edge) - 7, y1 + 12); g.closePath(); g.fillStyle = tight ? D.c.gold : D.c.mint; g.fill();
        /* how far the top brick reaches */
        const yt = Y(0) - 17, t = total(); if (t) U.span(g, ex, yt, X(t), yt, '', {}); D.text(g, t ? says(t) + (t >= LEN ? ', all of it' : '') : sm ? 'edge of the table' : 'the edge of the table', t ? Math.max(ex + 4, X(t / 2)) : ex + 7, t ? yt - 13 : 34, { a: t ? (X(t / 2) < ex + 34 ? 'left' : 'center') : 'left', s: t ? 15 : 13, b: t ? 700 : 500, c: t ? D.c.gold : D.c.soft, halo: '#0b0f1c' }); D.handle(g, X(R[q]) + 1, Y(q) + H / 2, 'x', { r: 10 });
        if (!sm) D.text(g, ['center of gravity', 'center of gravity of both', 'center of gravity of all three', 'center of gravity of all four'][q], X(cx) - 16, y1 + 34 > h - 6 ? h - 10 : Math.max(y1 + 30, ty + 34), { a: 'right', s: 13, c: '#fff', halo: '#0b0f1c' });
      }
    };
  };

  /* ---------- figures ---------- */
  /* A bent piece of cardboard, hung up twice. Its center of gravity lies in the open corner, outside of the cardboard. Length of an arm 1, its width .2 */
  const twice = d => {
    const t = .2, area = 2 * t - t * t, c = (t * .5 + (1 - t) * t * t / 2) / area, C = [c, c], A = [.92, t / 2], B = [t / 2, .92];
    L.figure(d, {
      dark: true, height: w => w < 520 ? 172 : 212, label: 'Three pictures. A bent piece of cardboard hangs from a nail near one end, and a line runs straight down from the nail. Then it hangs from its other end, with a second line. The two lines cross in the open corner, outside of the cardboard. That point is the center of gravity.', cap: 'Hang it from one point and draw a line straight down. Hang it from another point and draw a second line. The center of gravity is where they cross. Here it is not even inside the cardboard.',
      draw(g, w, h) {
        const s = Math.min(w / 3 * .74, (h * .73 - 10) / 1.18), piece = (P, x, y, lines) => { /* rotated so that C is right below P */
          const a = P ? Math.PI / 2 - Math.atan2(C[1] - P[1], C[0] - P[0]) : 0, O = P || C; g.save(); g.translate(x, y); g.rotate(a); const p = (u, v) => [(u - O[0]) * s, (v - O[1]) * s]; g.beginPath(); [[0, 0], [1, 0], [1, t], [t, t], [t, 1], [0, 1]].forEach((q, i) => i ? g.lineTo(...p(...q)) : g.moveTo(...p(...q))); g.closePath(); g.fillStyle = D.fade(g, ...p(0, 0), ...p(1, 1), ['#e0b07a', '#a8743f']); g.fill(); g.strokeStyle = '#f5d6ab'; g.lineWidth = 1.2; g.stroke();
          lines.forEach(([q, col]) => { const u = [C[0] - q[0], C[1] - q[1]], n = Math.hypot(...u), z = 1 + .3 / n; D.line(g, ...p(...q), ...p(q[0] + u[0] * z, q[1] + u[1] * z), col, 2, [6, 4]); }); [A, B].forEach(q => D.dot(g, ...p(...q), 3, '#20140a')); g.restore(); if (P) D.dot(g, x, y, 4.4, '#fff'); };
        const top = h * .27, e = (.5 - c) * s, x3 = w * 5 / 6 - e, y3 = h * .56 - e; piece(A, w / 6, top, [[A, D.c.beam]]); piece(B, w / 2, top, [[A, 'rgba(111,227,255,.55)'], [B, D.c.gold]]); piece(null, x3, y3, [[A, D.c.beam], [B, D.c.gold]]); U.cog(g, x3, y3, 8); ['hang it once', 'hang it again', 'the lines cross'].forEach((q, i) => D.text(g, q, w * (i + .5) / 3, 15, { a: 'center', s: 13, b: 600, c: '#fff' }));
      }
    });
  };
  /* a ball in a bowl, on a hill and on the flat */
  const balls = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 138 : 158, label: 'Three balls. In a bowl, a ball that is pushed rolls back: stable. On top of a hill it rolls away: unstable. On flat ground it stays where you put it: neutral.', cap: 'Push each ball a little. In the bowl it comes back, on the hill it runs away, and on flat ground it stays where you left it.',
    draw(g, w, h) {
      const R = Math.min(13, w * .032), y = h * .62, W = Math.min(w / 3 * .8, 170); [['stable', x => -.3 * (1 - (2 * x) ** 2)], ['unstable', x => .3 * (1 - (2 * x) ** 2)], ['neutral', () => 0]].forEach(([n, f], i) => {
        const cx = w * (i + .5) / 3, fx = u => cx + u * W, fy = u => y - f(u) * W * .72 - (i === 0 ? 18 : i === 1 ? -14 : 0), p = []; for (let u = -.5; u <= .501; u += .05) p.push([fx(u), fy(u)]); g.beginPath(); p.forEach((q, m) => m ? g.lineTo(...q) : g.moveTo(...q)); g.lineTo(fx(.5), h); g.lineTo(fx(-.5), h); g.closePath(); g.fillStyle = D.fade(g, 0, y - 40, 0, h, ['rgba(120,140,220,.5)', 'rgba(70,84,150,.05)']); g.fill(); D.path(g, p, '#b9c4ea', 2.2);
        const ball = (u, a) => { const s = (f(u + .01) - f(u - .01)) * .72 / .02, n2 = Math.hypot(1, s), x = fx(u) - s / n2 * R, yy = fy(u) - R / n2; g.save(); g.globalAlpha = a; const q = g.createRadialGradient(x - R * .4, yy - R * .4, 1, x, yy, R); q.addColorStop(0, '#fff'); q.addColorStop(1, '#f0a53a'); D.dot(g, x, yy, R, q); g.restore(); return [x, yy]; };
        const a = ball(.27, .42); ball(0, 1); if (i === 0) D.arrow(g, a[0] - R * .4, a[1] - R - 6, a[0] - R * 2.4, a[1] - R + 4, '#fff', 2.4); if (i === 1) D.arrow(g, a[0] + R * .3, a[1] - R - 6, a[0] + R * 2.1, a[1] - R + 7, '#fff', 2.4); D.text(g, n, cx, 15, { a: 'center', s: 13.5, b: 650, c: '#fff' });
      });
    }
  });
  /* small pictures of the truck for the guess */
  const back = (hl, label) => L.pic(w => Math.max(104, w * .98), (g, w, h) => { D.ground(g, 0, w, h - 12, { depth: 12 }); g.save(); g.translate(w / 2, h - 12); rear(g, (h - 24) / 3.95, .9, hl); g.restore(); }, label);

  /* Three blocks on a slope, each with its center of gravity: [width of the base, height of the block, height of the center]. Only one of them tips. A small ledge keeps them from sliding. */
  const slope = (deg, list) => L.pic(w => w < 460 ? 178 : 220, (g, w, h) => {
    const a = deg * RAD, W = w / 3 * .88, rise = W * Math.tan(a), y0 = h - 9, S = Math.min(W * .62, (h - 40 - rise / 2) / 1.4), c = Math.cos(a), s = Math.sin(a);
    list.forEach(([b, H, hc], i) => {
      const x0 = w * (i + .5) / 3 - W / 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + W, y0 - rise); g.lineTo(x0 + W, y0); g.closePath(); g.fillStyle = D.fade(g, 0, y0 - rise, 0, y0, ['#5a638a', '#2a3049']); g.fill(); D.line(g, x0, y0, x0 + W, y0 - rise, '#aab3d2', 2); const p = [x0 + W * .56, y0 - rise * .56]; g.save(); g.translate(...p); g.rotate(-a); D.box(g, -b / 2 * S - 5, -6, 5, 6, 0, '#e8ecf8');
      D.box(g, -b / 2 * S, -H * S, b * S, H * S, 2, D.fade(g, 0, -H * S, 0, 0, [['#7fa3f5', '#3b5fc0'], ['#f2b35a', '#b06f1e'], ['#6fd0a8', '#2c8a64']][i]), 'rgba(255,255,255,.7)', 1.2); g.restore(); U.cog(g, p[0] - hc * S * s, p[1] - hc * S * c, w < 460 ? 6 : 8); D.text(g, 'ABC'[i], p[0] - (H * S + 14) * s, p[1] - (H * S + 14) * c, { a: 'center', s: 15, b: 750, c: '#fff', halo: '#04060b' });
    });
  }, 'Three blocks A, B and C stand on equally steep slopes of ' + deg + ' degrees. Each one has a mark for its center of gravity. ' + list.map(([b, , hc], i) => 'ABC'[i] + ': base ' + L.fix(b, 2) + ', center ' + L.fix(hc, 2) + ' high.').join(' '));

  const making = U.clean((r, k) => {
    if (k % 3 === 0) {
      const deg = r.pick([16, 18, 20, 22]), t = Math.tan(deg * RAD), bad = r.pick([0, 1, 2]), list = [0, 1, 2].map(i => { let b, hc; do { b = r.step(.36, .78, .02); hc = r.step(.36, 1.0, .02); } while (i === bad ? !(b / 2 / hc < t * .72) : !(b / 2 / hc > t * 1.3)); return [b, Math.min(1.36, hc + r.step(.16, .36, .04)), hc]; }), N = 'ABC';
      return { ask: 'Three blocks stand on equally steep slopes. The mark on each block is its center of gravity. Small ledges keep the blocks from sliding. Which one tips over?', pic: slope(deg, list), a: bad, fixed: true, options: [0, 1, 2].map(i => [N[i], i === bad ? 'Right. A line straight down from the center of gravity of ' + N[i] + ' passes outside of its base.' : 'Draw a line straight down from the mark on ' + N[i] + '. It still ends inside the base, so ' + N[i] + ' stands.']) };
    }
    if (k % 3 === 1) { const l = r.step(3, 6, .2), o = r.step(1, l / 2 - .3, .1), m = r.step(20, 60, 2), M = r.step(45, 95, 5), x = m * (l / 2 - o) / M; if (x > o * .9 || x < .12 || l / 2 - o < .25) return { ask: '', ans: 1, traps: [[1, '']] }; return { ask: 'A plank with a mass of ' + L.num(m) + ' kg is ' + L.num(l) + ' m long. It lies on a dock and sticks out ' + L.num(o) + ' m over the water. A person with a mass of ' + L.num(M) + ' kg walks out on it. How far past the edge of the dock can they go before the plank tips?', ans: x, unit: 'm', traps: [[m * l / 2 / M, 'You used half of the plank. Take the distance from the edge of the dock to the middle of the plank.'], [M * (l / 2 - o) / m, 'That is upside down. Of the two, plank and person, the heavier one has the shorter distance to the edge.'], [l / 2 - o, 'That is how far the middle of the plank is behind the edge. Now balance: mass \u00d7 distance must be the same on both sides.'], [o, 'That is the end of the plank. It tips before that.']], hint: 'The edge of the dock is the pivot. The middle of the plank is on one side of it, and the person is on the other side.', steps: ['middle of the plank: ' + L.num(l) + ' / 2 \u2212 ' + L.num(o) + ' = ' + U.exact(l / 2 - o) + ' m behind the edge', L.num(M) + ' \u00d7 *x* = ' + L.num(m) + ' \u00d7 ' + U.exact(l / 2 - o), '*x* = ' + U.exact(m * (l / 2 - o)) + ' / ' + L.num(M) + ' = ' + L.num(x) + ' m'] }; }
    const [what, load, m1a, m1b, h1a, h1b, m2a, m2b, h2a, h2b] = r.pick([['A small truck', 'It carries a machine', 2000, 3500, .7, .9, 500, 1500, 1.5, 2.4], ['A hand cart', 'It carries a stack of boxes', 20, 40, .3, .4, 60, 120, .8, 1.3], ['A forklift', 'High up it holds a pallet', 2500, 4000, .5, .7, 600, 1400, 2, 3.2]]), st = m1b > 100 ? 100 : 5, m1 = r.step(m1a, m1b, st), m2 = r.step(m2a, m2b, st), h1 = r.step(h1a, h1b, .05), h2 = r.step(h2a, h2b, .1), H = (m1 * h1 + m2 * h2) / (m1 + m2), n = v => v >= 100 ? L.fix(v, 0) : L.num(v);
    return { ask: what + ' has a mass of ' + n(m1) + ' kg, and its center of gravity is ' + L.num(h1) + ' m above the ground. ' + load + ' with a mass of ' + n(m2) + ' kg, whose center of gravity is ' + L.num(h2) + ' m above the ground. How high is the center of gravity of both together?', ans: H, unit: 'm', traps: [[(h1 + h2) / 2, 'That is the middle between the two points. The heavier one counts more: multiply each height by its mass.'], [(m1 * h2 + m2 * h1) / (m1 + m2), 'You mixed up the masses. Each height goes with its own mass.'], [h1 + h2, 'You added the heights. The common center lies between the two points.']], hint: 'Multiply each height by its mass, add the two, and divide by the total mass.', steps: ['*m*_{1}*h*_{1} + *m*_{2}*h*_{2} = ' + n(m1) + ' \u00d7 ' + L.num(h1) + ' + ' + n(m2) + ' \u00d7 ' + L.num(h2) + ' = ' + U.exact(m1 * h1 + m2 * h2) + ' kg\u00b7m', '*h* = ' + U.exact(m1 * h1 + m2 * h2) + ' / ' + n(m1 + m2) + ' = ' + L.num(H) + ' m'] };
  });

  L.stop({
    id: 'tip', n: 3, title: 'When does it fall over?', why: 'Two trucks stand on the same slope. One stays up, the other one tips. What makes the difference?', secs: ['9.3'], min: 30,
    gist: 'A thing stays up as long as a line straight down from its center of gravity ends inside its base. A low center and a wide base make it stable.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A bag with a mass of 30.0 kg lies on a plank, 1.20 m to the left of the pivot. How far to the right of the pivot must a bag with a mass of 40.0 kg lie, so that the plank is level?', ans: .9, unit: 'm', traps: [[1.6, 'That is the wrong way around. The heavier bag has to lie closer to the pivot.'], [1.2, 'Equal distances work only for equal masses.'], [36, 'That is mass \u00d7 distance on the left. Divide it by the mass on the right.']], hint: 'Mass \u00d7 distance must be the same on both sides.', steps: ['*d* = 30.0 \u00d7 1.20 / 40.0 = 0.900 m'] } },

      { t: 'guess', ask: 'Three trucks of the same size stand sideways on a slope that gets steeper and steeper. Which one tips over first?', a: 2, options: [
        { t: 'The empty one', pic: back(null, 'An empty truck from behind.'), say: 'The empty truck is the lightest, but it stands the longest, up to 48\u00b0. What counts is not how heavy it is, but how high its center of gravity is.' },
        { t: 'Heavy load at the bottom', pic: back(1.1, 'A truck from behind with a heavy box at the bottom.'), say: 'A heavy load at the bottom keeps the center of gravity low. This truck stands up to 42\u00b0. With the load at the top it is only 20\u00b0.' },
        { t: 'Heavy load at the top', pic: back(3.35, 'A truck from behind with a heavy box at the top.'), say: 'Yes. With the load at the top it tips at only 20\u00b0. The same load at the bottom gives 42\u00b0, and the empty truck stands up to 48\u00b0.' }] },

      { t: 'lab', sim: 'truck', title: 'The tilting platform', nav: 'The truck', intro: 'Truck makers test their trucks on a platform like this. A ledge keeps the wheels from sliding. The black and white mark is the center of gravity of the truck and its load together. A line hangs straight down from it. The strap catches the truck.' },

      { t: 'text', title: 'Follow the line', verdict: true, body: [
        '<p>Gravity pulls on every part of the truck. For its balance you may act as if all of the weight pulled at one single point. This point is the <b>center of gravity</b>. Now draw a line straight down from it.</p><ul><li>If the line ends <b>between the wheels</b>, the weight turns the truck back onto its wheels.</li><li>If the line ends <b>outside</b>, the weight has a lever arm on the wrong side of the lower wheel. It turns the truck over.</li></ul>',
        '<p>The truck is just about to tip when the line passes exactly through the outer edge of the lower wheel. Then the slope is:</p><div class="eq">' + F('rise', 'run') + ' = ' + F('half of the width', 'height of the center of gravity') + ' <small>The slope at which a thing tips. Rise is how much the ground climbs, run is how far it goes along the horizontal.</small></div>',
        '<p>So a wide base helps, and a low center of gravity helps. The mass does not appear in this rule at all. A light box and a heavy box of the same shape tip on the same slope, if their centers of gravity are in the same place.</p>'] },

      { t: 'example', title: 'Only one drawer at a time', ask: 'A file cabinet has two heavy drawers full of paper, 25.0 kg each. Without these two, its mass is 40.0 kg, and its center of gravity is 0.300 m behind the front edge. The center of an open drawer is 0.350 m in front of the edge. Does the cabinet tip forward with one drawer open? And with both?', steps: [
        ['If it tips, it turns around its front edge. So take this edge as the pivot.', ''],
        ['The weight of the cabinet turns it back.', '*\u03c4* = 40.0 \u00d7 9.80 \u00d7 0.300 = 118 N\u00b7m'],
        ['One open drawer turns it forward. That is less than 118 N\u00b7m, so the cabinet stands. The closed drawer even helps to hold it.', '*\u03c4* = 25.0 \u00d7 9.80 \u00d7 0.350 = 85.8 N\u00b7m'],
        ['Two open drawers turn it forward twice as strongly. Now the cabinet tips.', '2 \u00d7 85.8 N\u00b7m = 172 N\u00b7m'],
        ['Many cabinets lock all other drawers when one is open. Now you know why.', '']] },

      { t: 'lab', sim: 'stack', title: 'Out over the edge', nav: 'The bricks', intro: 'Drag the bricks to the right, out over the edge of the table. The mark shows the center of gravity of the brick you move, together with everything on it. The small triangle is the edge that carries them. Falling bricks land on a mat and come back.' },

      { t: 'text', title: 'Where is the center of gravity?', body: [
        '<p>For a brick it is in the middle. For other things you can find it with a nail and a string:</p>',
        twice,
        '<p>When a thing hangs still, its center of gravity is straight below the nail. Otherwise the weight would have a lever arm and turn it.</p><p>For two things together, the common center lies on the line between their centers, closer to the heavier one:</p><div class="eq">*h* = ' + F('*m*_{1}*h*_{1} + *m*_{2}*h*_{2}', '*m*_{1} + *m*_{2}') + ' <small>Height of the common center of gravity. *h*_{1} and *h*_{2} are the heights of the two centers.</small></div>',
        '<p>Being in balance is not enough to be safe. What happens after a little push?</p>',
        balls,
        '<p>A thing is <b>stable</b> if it comes back after a small push. Then its center of gravity had to rise a little when you pushed. It is <b>unstable</b> if a small push makes it go farther and farther away. It is <b>neutral</b> if it stays where you put it.</p>'] },

      { t: 'faded', ask: 'A small truck has a mass of 2,000 kg, and its center of gravity is 0.700 m above the road. It carries a load with a mass of 500 kg, whose center of gravity is 2.20 m above the road. The wheels are 1.70 m apart, measured outside.', lines: [
        { line: 'Mass \u00d7 height, added for truck and load:', ans: 2500, unit: 'kg\u00b7m', traps: [[1400, 'That is only the truck. Add the load.'], [1100, 'That is only the load. Add the truck.'], [7250, 'You added first and multiplied then. Each mass goes with its own height.']], hint: 'Work out 2,000 \u00d7 0.700 and 500 \u00d7 2.20. Then add.', steps: ['2,000 \u00d7 0.700 + 500 \u00d7 2.20 = 1,400 + 1,100 = 2,500 kg\u00b7m'] },
        { line: 'The height of the common center of gravity:', ans: 1, unit: 'm', traps: [[1.45, 'That is the middle between the two heights. The truck is heavier, so it counts more.'], [1.25, 'Divide by the mass of both together: 2,500 kg.'], [5, 'Divide by the mass of both together: 2,500 kg.']], hint: 'Divide by the mass of truck and load together.', steps: ['*h* = 2,500 / 2,500 = 1.00 m'] },
        { line: 'The slope at which it tips, as rise per meter of run:', ans: .85, unit: 'm', traps: [[1.7, 'Take half of the width.'], [1.1765, 'That is upside down.'], [1.2143, 'That was the slope for the empty truck. Use the new height.']], hint: 'Half of the width, divided by the height of the center of gravity.', steps: ['half of the width = 1.70 / 2 = 0.850 m', 'rise / run = 0.850 / 1.00 = 0.850'], say: 'Right. Without the load it was 0.850 / 0.700 = 1.21. The load on top makes the truck much less stable.' }] },

      { t: 'practice', make: making },

      { t: 'check', qs: [
        { ask: 'Where is the center of gravity of a bicycle tire?', a: 1, options: [['In the rubber, at the lowest point', 'Then the tire would always want to turn this point down. Hang the tire up in your mind. Where do the lines cross?'], ['In the middle, where there is only air', 'Right. The center of gravity can lie outside of the material.'], ['It has none, because its middle is empty', 'Everything that has weight has a center of gravity.']] },
        { ask: 'Two boxes have the same size and shape. One is filled evenly with 5 kg of foam, the other one evenly with 50 kg of sand. They stand on the same board, and you slowly lift one side of it. The boxes don\u2019t slide. Which one tips first?', a: 2, options: [['The box with foam, because it is light', 'A light box is easier to push over. But here only its own weight acts. Where does the line from its center of gravity end?'], ['The box with sand, because it is heavy', 'Its weight is bigger, but it has the same lever arm on the safe side, too.'], ['Both at the same slope', 'Right. Both have the same width and the center of gravity at the same height. The mass does not matter.']] },
        { ask: 'You stand in a bus that brakes and turns. Why does it help to spread your feet and bend your knees?', a: 0, options: [['Your base gets wider, and your center of gravity gets lower.', 'Right. With a wide base and a low center of gravity you are harder to tip over, just like the truck.'], ['Your weight gets bigger, so you press harder on the floor.', 'You weigh the same in every position.'], ['Your center of gravity moves out of your body, toward the floor.', 'It stays about where it was, only a little lower. What happens to the base?']] },
        { ask: 'You carry a heavy suitcase in your right hand, and you lean to the left. Why?', a: 1, options: [['To make the suitcase lighter', 'It pulls down just as hard, whichever way you lean.'], ['To keep the common center of gravity above your feet', 'Right. The suitcase moves it to the right, and by leaning you move it back.'], ['To move the center of gravity outside of your feet', 'Then you would fall over.']] }] },

      { t: 'book', secs: ['9.3'], look: ['Stable, unstable and neutral equilibrium. Which example does the book give for each of them?', 'Where must the center of gravity be, so that a thing does not fall over?'], q: { ask: 'You balance a pencil on its tip for a moment. What kind of equilibrium is that?', a: 1, options: [['Stable', 'Then the pencil would come back by itself after a small push.'], ['Unstable', 'Right. The forces and torques cancel, but the smallest push makes the pencil fall.'], ['Neutral', 'Then it would stay at every slant you give it, like a ball on flat ground.']] } },

      { t: 'tell', ask: 'A forklift driver never drives around with a heavy pallet held high. The load stays just above the floor. Explain why.', model: 'The heavy pallet moves the common center of gravity of forklift and load. When the pallet is high, the center of gravity is high, too. Then a small slope is enough to bring the line from the center of gravity outside of the wheels, and the forklift tips. In a sharp turn it tips more easily, too. With the pallet near the floor, the center of gravity is low, and the forklift is much more stable.', points: ['A high load moves the common center of gravity up.', 'With a high center, a small slope is enough to bring the line outside of the wheels.', 'Low load, low center of gravity: more stable.'] }
    ]
  });
})();
