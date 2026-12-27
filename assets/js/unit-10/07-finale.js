/* Finale. A charged puck that only other charges can steer, and counting electrons with a kitchen scale */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u10, F = L.frac, TAU = D.TAU, lim = U.lim;

  /* ---------- the air table ----------
     Seen from above, in meters: x to the right, y upward, from the lower left corner. The puck has the charge q, the mass m and the radius r. It starts at rest at (sx, sy).
     The charged balls lie under the glass, so the puck can float across them. deep = from the puck down to the middle of a ball. Each of the four own balls has the charge Q or -Q, and the ball at the goal has -G.
     All of this fits stop 6: a ball with the radius R = 7.5 cm can hold 1.9 uC, one of 11 cm can hold 4.0 uC. */
  const T = { w: 2, h: 1, sx: .22, sy: .5, gy: .5, gate: .15, q: .5e-6, m: .1, r: .04, Q: 1.5e-6, G: 4e-6, deep: .1, R: .075 }, SIGN = [1, 1, -1, -1], NAME = ['A', 'B', 'C', 'D'], REST = [[50, 20], [50, 80], [120, 20], [120, 80]],
    WALLS = { free: [], one: [[1, .34, 1, .66]], two: [[.7, 0, .7, .47], [1.4, .53, 1.4, 1]] }, STEP = .004, EACH = 5;
  /* how far (x, y) is from the middle line of a wall */
  const near = (x, y, q) => { const u = q[2] - q[0], v = q[3] - q[1], t = lim(((x - q[0]) * u + (y - q[1]) * v) / (u * u + v * v), 0, 1); return Math.hypot(x - q[0] - t * u, y - q[1] - t * v); };
  /* the part of the field that lies in the table top, in N/C */
  const field = (list, x, y) => { let a = 0, b = 0; for (const c of list) { const u = x - c.x, v = y - c.y, r2 = u * u + v * v + T.deep * T.deep, f = U.K * c.q / (r2 * Math.sqrt(r2)); a += f * u; b += f * v; } return [a, b]; };
  /* The whole way of the puck, without friction, in small steps. p: a point [x, y, speed] every 0.02 s; t: how long it took; end: goal, wall, edge, or time (12 s are over) */
  const fly = (walls, list) => {
    let x = T.sx, y = T.sy, vx = 0, vy = 0, e = field(list, x, y), n = 0; const p = [[x, y, 0]], k = T.q / T.m * STEP / 2, done = end => { p.push([x, y, Math.hypot(vx, vy)]); return { p, t: n * STEP, end }; };
    while (n * STEP < 12) {
      vx += k * e[0]; vy += k * e[1]; x += vx * STEP; y += vy * STEP; e = field(list, x, y); vx += k * e[0]; vy += k * e[1]; if (++n % EACH === 0) p.push([x, y, Math.hypot(vx, vy)]);
      if (x > T.w - T.r && Math.abs(y - T.gy) <= T.gate - T.r) { if (x >= T.w) return done('goal'); continue; }
      if (x < T.r || x > T.w - T.r || y < T.r || y > T.h - T.r) return done('edge'); if (walls.some(q => near(x, y, q) < T.r + .01)) return done('wall');
    } return done('time');
  };
  U.airTable = { T, WALLS, fly, field };
  /* A table with one way into the goal, for the report on white paper. (x, y) is its upper left corner, w its width with the goal, k the table, q the own charges as [number, x, y] */
  U.tablePic = (g, x, y, w, k, q) => {
    const S = w / 2.12, X = a => x + a * S, Y = b => y + (1 - b) * S, f = fly(WALLS[k], q.map(c => ({ x: c[1], y: c[2], q: SIGN[c[0]] * T.Q })).concat([{ x: T.w, y: T.gy, q: -T.G }])), p = f.p.map(c => [X(c[0]), Y(c[1])]);
    D.box(g, X(T.w) - 2, Y(T.gy + T.gate), .12 * S + 2, 2 * T.gate * S, 3, '#dfe8ff', '#3a6fd8', 1.4); D.box(g, X(0), Y(1), 2 * S, S, 4, '#f5f6fb', '#4c4f63', 1.5); D.line(g, X(T.w), Y(T.gy + T.gate) + 1, X(T.w), Y(T.gy - T.gate) - 1, '#f5f6fb', 3); WALLS[k].forEach(c => D.box(g, X(c[0]) - 2.5, Y(c[3]), 5, (c[3] - c[1]) * S, 1, '#a8702a'));
    U.sig(g, X(T.w), Y(T.gy), Math.max(9, .08 * S), -1, 1); q.forEach(c => U.sig(g, X(c[1]), Y(c[2]), Math.max(7, .06 * S), SIGN[c[0]], 1)); D.path(g, p, D.c.beam, 2); for (let i = 0; i < p.length; i += 10) D.dot(g, p[i][0], p[i][1], 2.1, D.c.ink); D.ring(g, p[0][0], p[0][1], 6, D.c.ink, 1.4);
  };

  L.sims.hockey = lab => {
    const v = () => lab.v, did = {}; let now = null, olds = [], way = null, thread = null, hand = null, quiet = false, see = false, moved = false, glow = 0;
    const put = () => { const q = lab.memo.put = lab.memo.put || {}; return q[v().table] = q[v().table] || [0, 0, 0, 0]; }, miss = () => lab.memo.miss = lab.memo.miss || {}, whole = () => (miss()[v().table] || 0) > 2;
    const all = () => put().map((p, i) => p && { x: p[0], y: p[1], q: SIGN[i] * T.Q }).filter(Boolean).concat([{ x: T.w, y: T.gy, q: -T.G }]), plan = () => way || (way = fly(WALLS[v().table], all()));
    /* the field line on which the puck starts */
    const line = () => { if (!thread) { const c = all(); thread = U.trace(c, T.sx, T.sy, 1, { box: [0, 0, T.w, T.h], step: .01, r: .025, far: .02, max: 700, E: (x, y) => field(c, x, y) }).p; } return thread; };
    const apart = f => { const q = line(); let m = 0; for (let i = 0; i < f.p.length; i += 2) { const p = f.p[i]; let d = 9; for (const t of q) d = Math.min(d, (p[0] - t[0]) ** 2 + (p[1] - t[1]) ** 2); m = Math.max(m, d); } return Math.sqrt(m); };
    /* where the puck is now: [x, y, speed] */
    const here = () => { if (!now) return [T.sx, T.sy, 0]; const p = now.f.p, h = STEP * EACH, j = Math.min(Math.floor(now.t / h + 1e-9), p.length - 2), u = lim((now.t - j * h) / Math.max(1e-6, Math.min(h, now.f.t - j * h)), 0, 1), a = p[j], b = p[j + 1]; return a.map((c, i) => c + (b[i] - c) * u); };
    /* A charge has moved: the puck goes back to its start. The last two tracks stay as a memory. */
    const fresh = () => { if (now && now.t > .3) olds = [now.f].concat(olds).slice(0, 2); now = null; way = thread = null; };
    /* Places that are not allowed: too close to the start, to the goal and to the other charges */
    const zones = i => [[T.sx, T.sy, .13], [T.w, T.gy, .25]].concat(put().map((p, j) => p && j !== i ? [p[0], p[1], .165] : 0).filter(Boolean)), clash = (i, x, y) => zones(i).find(t => Math.hypot(x - t[0], y - t[1]) < t[2] - 1e-4), X1 = x => lim(x, .08, 1.92), Y1 = y => lim(y, .08, .92);
    const room = (i, x, y) => { let a = X1(x), b = Y1(y); for (let k = 0; k < 12; k++) { const t = clash(i, a, b); if (!t) return [a, b]; const u = a - t[0] || 1e-4, w = b - t[1], n = Math.hypot(u, w); a = X1(t[0] + u / n * t[2]); b = Y1(t[1] + w / n * t[2]); } return null; };
    const name = () => { const i = +v().c, b = lab.ctl.off && lab.ctl.off.b; if (b) b.textContent = 'Take ' + NAME[i] + ' off'; lab.enable('off', !!put()[i]); };
    /* the sliders show where the chosen charge is */
    const sync = () => { const i = +v().c, p = put()[i], q = p ? [p[0] * 100, p[1] * 100] : REST[i]; quiet = true; lab.set('x', +q[0].toFixed(1)); lab.set('y', +q[1].toFixed(1)); quiet = false; name(); };
    /* A slider moves the chosen charge. It jumps across places that are not allowed. */
    const slide = k => { const i = +v().c, p = put()[i]; let q = [v().x / 100, v().y / 100]; if (clash(i, q[0], q[1])) { if (!p) q = room(i, q[0], q[1]); else { const j = k === 'x' ? 0 : 1, d = Math.sign(q[j] - p[j]) / 100, end = j ? [.08, .92] : [.08, 1.92]; let n = 0; while (d && n++ < 90 && clash(i, q[0], q[1])) q[j] += d; if (!d || clash(i, q[0], q[1]) || q[j] < end[0] - 1e-6 || q[j] > end[1] + 1e-6) q = p.slice(); } } if (q) put()[i] = q.map(c => +c.toFixed(4)); fresh(); sync(); lab.save(); };
    const finish = () => {
      const f = now.f, k = v().table; now.done = true; if (see && apart(f) > .05) did.line = 1;
      if (f.end === 'goal') { const won = lab.memo.won = lab.memo.won || {}; if (!won[k] || f.t < won[k].t) won[k] = { t: +f.t.toFixed(2), q: put().map((p, i) => p && [i, p[0], p[1]]).filter(Boolean) }; lab.save(); glow = 1; lab.note('In the goal after ' + L.fix(f.t, 1) + ' s, with a speed of ' + L.fix(f.p[f.p.length - 1][2], 2) + ' m/s.', 'ok'); if (k !== 'free') did[k] = 1; else { if (!put().some(Boolean)) did.free = 1; if (f.t < 4) did.fast = 1; } return; }
      const n = miss()[k] = (miss()[k] || 0) + 1; lab.save(); lab.note({ wall: 'The puck hit the wall.', edge: 'The puck hit the edge of the table.', time: 'After 12 seconds, the puck is still on its way.' }[f.end] + (n === 3 ? ' From now on, the dotted line shows the whole path. Move a charge and watch it.' : ' Move a charge and try again.'), 'no');
    };
    const caught = () => !!now && !!now.done && now.f.end === 'goal';
    const geo = (w, h) => {
      const sm = w < 600, side = w / h > 2.3, net = .12, mx = sm ? 9 : 20, my = sm ? 10 : 15, bar = side ? 118 : sm ? 50 : 62, S = side ? Math.min(h - 2 * my, (w - bar - 2 * mx) / (T.w + net)) : Math.min((w - 2 * mx) / (T.w + net), h - 2 * my - bar - 4), W = (T.w + net) * S, x0 = side ? bar + mx + (w - bar - 2 * mx - W) / 2 : (w - W) / 2, y0 = side ? (h + S) / 2 : (h - S - bar - 4) / 2 + S, R = T.R * S;
      return { sm, side, S, R, X: x => x0 + x * S, Y: y => y0 - y * S, bar, slot: i => side ? [bar / 2 + 6 + (i % 2 ? 1 : -1) * (R + 7), y0 - S + R + 12 + (i > 1 ? 2 * R + 18 : 0)] : [x0 + R + 4 + i * (2 * R + (sm ? 13 : 20)), y0 + (sm ? 6 : 9) + bar / 2] };
    };
    return {
      controls: [
        { k: 'table', type: 'pick', name: 'Table', options: [['free', 'No walls'], ['one', 'One wall'], ['two', 'Two walls']], def: 'free' },
        { k: 'c', type: 'pick', name: 'Charge to move', options: [['0', 'A +'], ['1', 'B +'], ['2', 'C \u2212'], ['3', 'D \u2212']], def: '0' },
        { k: 'x', name: 'Its place, left and right', min: 8, max: 192, step: 1, jump: 1, def: 50, unit: 'cm', dec: 0 },
        { k: 'y', name: 'Its place, down and up', min: 8, max: 92, step: 1, jump: 1, def: 20, unit: 'cm', dec: 0 },
        { k: 'go', type: 'button', name: 'Let go', main: true, press() { if (hand) return; now = { f: plan(), t: 0 }; lab.note(''); lab.wake(); } },
        { k: 'off', type: 'button', name: 'Take A off', press() { put()[+v().c] = 0; fresh(); lab.note(''); sync(); lab.save(); } },
        { k: 'see', type: 'button', name: 'Show the field', press() { see = !see; lab.ctl.see.b.textContent = see ? 'Hide the field' : 'Show the field'; lab.wake(); } }],
      start() { sync(); },
      change(k) { if (quiet) return; if (k === 'table') { now = way = thread = null; olds = []; lab.note(''); sync(); } if (k === 'c') sync(); if (k === 'x' || k === 'y') { moved = true; lab.note(''); slide(k); } },
      meters: [{ name: 'Time', val: () => L.fix(now ? now.t : 0, 1) + ' s' }, { name: 'Speed', val: () => L.fix(now && now.done && now.f.end !== 'time' ? 0 : here()[2], 2) + ' m/s' }, { name: '<span style="color:' + D.c.force + '">Force on the puck</span>', val: () => { const p = here(); return caught() ? '\u2013' : L.num(1000 * T.q * Math.hypot(...field(all(), p[0], p[1])), 3) + ' mN'; } }],
      tasks: [
        { id: 'free', ask: 'The puck has a plus charge, and the goal has a minus charge. Change nothing and press \u201cLet go\u201d. What does the puck do?', when: () => did.free, hold: .1, say: 'It slides straight into the goal, faster and faster. The minus charge pulls it all the way.' },
        { id: 'fast', ask: 'That took about 6 seconds. Can you do it in less than 4? Drag one of your charges onto the table. The dotted line shows how its path begins.', hint: 'The puck is plus. Which of your charges pulls it? Put that one near the middle of the table, on the line between the puck and the goal. Too close to the puck, it would catch the puck and not let it go again.', when: () => did.fast, hold: .1, say: 'The forces of all charges add up. With your charge, the puck gets going much sooner.' },
        { id: 'one', ask: 'Now choose \u201cOne wall\u201d. Steer the puck around the wall and into the goal.', hint: 'Bend its path to one side first: push from the other side, or pull. After the wall, the goal pulls the puck back.', when: () => did.one, hold: .1, say: 'You bent its path without touching it. Every bend comes from the force of a charge.' },
        { id: 'two', ask: 'And now two walls. The puck has to pass above the first one and below the second one.', hint: 'A minus charge can lie between the two walls. The puck may float right across it.', when: () => did.two, hold: .1, say: 'Two bends, and all of it with charges at rest. There are many ways to do it.' },
        { id: 'line', ask: 'Take a table with walls and press \u201cShow the field\u201d. The bright line is the field line on which the puck starts. Let go again. Does the puck stay on this line?', hint: 'It must be a line with a bend. Your last solution is fine.', when: () => did.line, hold: .1, say: 'No. It starts along the line, but then it leaves it. The force follows the field, but the puck also keeps the velocity it already has.' }],
      height: w => w < 600 ? Math.round(w * .468 + 80) : 404, calm: () => !now || !!now.done, end: () => now && now.done ? now.f.end : '',
      describe: () => { const on = put().map((p, i) => p ? 'charge ' + NAME[i] + ', ' + (SIGN[i] > 0 ? 'plus' : 'minus') + ', at ' + Math.round(p[0] * 100) + ' and ' + Math.round(p[1] * 100) + ' centimeters' : '').filter(Boolean); return 'An air table seen from above, 2 meters long and 1 meter wide. The puck starts on the left, and the goal is in the middle of the right side. ' + { free: 'There are no walls. ', one: 'A wall stands in the middle, from 34 to 66 centimeters above the lower edge. ', two: 'The first wall is 70 centimeters from the left and reaches from the lower edge to 47 centimeters. The second is 140 centimeters from the left and reaches from the upper edge down to 53 centimeters. ' }[v().table] + (on.length ? 'Under the glass: ' + on.join('; ') + '. ' : 'None of your charges is on the table. ') + (!now ? 'The puck waits at its start.' : !now.done ? 'The puck is moving.' : { goal: 'The puck is in the goal.', wall: 'The puck hit the wall.', edge: 'The puck hit the edge.', time: 'The puck is still on its way.' }[now.f.end]); },
      tick(dt) { if (glow) glow = Math.max(0, glow - dt / 1.6); if (now && !now.done) { now.t = Math.min(now.f.t, now.t + dt); if (now.t >= now.f.t - 1e-9) finish(); return true; } return !!hand || glow > 0; },
      grab: (x, y, w, h, reach) => { const z = geo(w, h); let best = null; put().forEach((p, i) => { const q = p ? [z.X(p[0]), z.Y(p[1])] : z.slot(i), d = Math.hypot(x - q[0], y - q[1]); if (d < z.R + 3 + reach * .5 && (!best || d < best.d)) best = { i, d, dx: q[0] - x, dy: q[1] - y }; }); return best; },
      drag(t, x, y, w, h) {
        const z = geo(w, h), a = x + t.dx, b = y + t.dy, mx = (a - z.X(0)) / z.S, my = (z.Y(0) - b) / z.S, inside = mx > -.02 && mx < T.w + .02 && my > -.02 && my < T.h + .02; if (!hand) { moved = true; lab.note(''); } hand = { i: t.i, x: a, y: b, out: !inside }; if (v().c !== String(t.i)) { quiet = true; lab.set('c', String(t.i), true); quiet = false; }
        const q = inside ? room(t.i, mx, my) : 0; if (q) put()[t.i] = q.map(c => +c.toFixed(4)); else if (!inside) put()[t.i] = 0; fresh(); sync();
      },
      drop() { hand = null; lab.save(); },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, side, S, X, Y, R } = z, list = all(), P = here(), px = X(P[0]), py = Y(P[1]), pr = Math.max(8.5, T.r * S), fr = sm ? 5 : 7, x0 = X(0), y1 = Y(1), y0 = Y(0), tw = T.w * S, gp = T.gate * S, gx = X(T.w), gy = Y(T.gy), lb = U.labels(g, w, h), E = (x, y) => { const e = field(list, (x - x0) / S, (y0 - y) / S); return [e[0], -e[1]]; }, map = p => p.map(q => [X(q[0]), Y(q[1])]);
        const ball = (x, y, r, q, n, a, on) => { g.save(); g.globalAlpha = a; D.charge(g, x, y, r, q); g.restore(); if (on) D.ring(g, x, y, r + 3.5, 'rgba(255,255,255,.6)', 1.3); if (n) { const u = r * .8, k = sm ? 7.6 : 8.6; D.dot(g, x + u, y - u, k, 'rgba(9,11,21,.94)'); D.text(g, n, x + u, y - u + .5, { a: 'center', s: 12.5, b: 700, c: '#fff' }); lb.busy.push([x - r, y - r, x + r, y + r], [x + u - k, y - u - k, x + u + k, y - u + k]); } };
        /* the frame, the goal and the glass */
        D.box(g, x0 - fr, y1 - fr, tw + 2 * fr, S + 2 * fr, fr + 4, D.fade(g, 0, y1 - fr, 0, y0 + fr, ['#9aa2bd', '#565d78', '#2c3044'])); D.box(g, gx - 5, gy - gp, .12 * S + 5, 2 * gp, 7, '#0a1226', '#7ea6ff', 1.8); D.box(g, x0, y1, tw, S, 5, D.fade(g, x0, y1, x0 + tw, y0, ['#161d33', '#0b0f1c', '#121a2e'])); g.fillStyle = '#0b1122'; g.fillRect(gx - 5, gy - gp + 1, fr + 6, 2 * gp - 2);
        for (let i = 1; i < 5; i++) D.line(g, gx + i * .024 * S, gy - gp + 2, gx + i * .024 * S, gy + gp - 2, 'rgba(126,166,255,.2)', 1); for (let i = 1; i < 12; i++) D.line(g, gx, gy - gp + i * gp / 6, gx + .12 * S - 1, gy - gp + i * gp / 6, 'rgba(126,166,255,.2)', 1);
        g.fillStyle = 'rgba(150,170,220,.22)'; for (let i = 1; i < 20; i++) for (let j = 1; j < 10; j++) g.fillRect(X(i * .1) - .7, Y(j * .1) - .7, 1.4, 1.4); if (glow) { g.globalCompositeOperation = 'lighter'; D.glow(g, gx, gy, S * .5, [125, 240, 178], .75 * glow); g.globalCompositeOperation = 'source-over'; }
        /* the balls under the glass, and a shine on the glass */
        ball(gx, gy, .11 * S, -1, '', .85); put().forEach((p, i) => { if (p) ball(X(p[0]), Y(p[1]), R, SIGN[i], NAME[i], .85, +v().c === i); });
        g.save(); g.beginPath(); g.rect(x0, y1, tw, S); g.clip(); g.fillStyle = 'rgba(200,215,255,.032)'; [[.18, .2], [.46, .07], [1.36, .26]].forEach(([a, b]) => { g.beginPath(); g.moveTo(X(a), y1); g.lineTo(X(a + b), y1); g.lineTo(X(a + b - .42), y0); g.lineTo(X(a - .42), y0); g.closePath(); g.fill(); });
        if (see) { U.arrows(g, w, h, { E, gap: sm ? 24 : 31, l: sm ? 11 : 14, lo: 4e3, hi: 4e5, a: .8, skip: (x, y) => x < x0 + 4 || x > gx - 2 || y < y1 + 4 || y > y0 - 4 || Math.hypot(x - px, y - py) < pr + 7 || Math.hypot(x - gx, y - gy) < .12 * S || put().some(p => p && Math.hypot(x - X(p[0]), y - Y(p[1])) < R + 5) }); const q = map(line()); U.line(g, q, { w: sm ? 2 : 2.6, tips: U.mids(q, (x, y) => x > x0 && x < gx && y > y1 && y < y0, 20), s: sm ? 9 : 11 }); }
        g.restore();
        /* walls */
        WALLS[v().table].forEach(q => { const t = Math.max(6, .024 * S), x = X(q[0]) - t / 2, y = Y(q[3]), l = (q[3] - q[1]) * S; D.box(g, x + 3, y + 4, t, l, 2, 'rgba(0,0,0,.45)'); D.box(g, x, y, t, l, 2, D.fade(g, x, 0, x + t, 0, ['#ffdca3', '#d39a55', '#8c5a2a'])); lb.busy.push([x - 2, y, x + t + 2, y + l]); });
        /* the way: earlier tracks, the track of this run with a dot every 0.2 s, and the dotted line before the start */
        olds.forEach((f, i) => U.line(g, map(f.p), { c: '111,227,255', w: 1.3, a: i ? .13 : .22 }));
        if (now) { const n = Math.min(now.f.p.length - 1, Math.floor(now.t / (STEP * EACH) + 1e-9)), q = map(now.f.p.slice(0, n + 1)).concat([[px, py]]); U.line(g, q, { c: '111,227,255', w: sm ? 1.8 : 2.2, a: .95 }); for (let i = 0; i <= n; i += 10) D.dot(g, q[i][0], q[i][1], sm ? 1.9 : 2.5, '#eafcff'); D.ring(g, X(T.sx), Y(T.sy), pr + 1.5, 'rgba(255,255,255,.3)', 1.2); }
        else if (lab.memo.t.free && !see) { const q = map(plan().p), end = whole() ? 1e9 : .6 * S, gap = sm ? 7 : 9; let s = 0, next = pr + 6; for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); s += d; if (s > end) break; if (s >= next) { D.dot(g, q[i][0], q[i][1], sm ? 1.5 : 1.9, 'rgba(255,255,255,' + (whole() ? .85 : .95 - .6 * s / end) + ')'); next = s + gap; } } if (whole()) { const e = q[q.length - 1]; D.ring(g, e[0], e[1], pr, plan().end === 'goal' ? D.c.mint : 'rgba(255,255,255,.7)', 1.6); } }
        /* the note beside the tray keeps its place free of labels */
        const say = side ? ['1.5 \u00b5C each,', '10 cm under', 'the glass.', 'A dot every', '0.2 s. Arrow', 'not to scale.'] : sm ? ['1.5 \u00b5C each, 10 cm deep.', 'The track: a dot every 0.2 s.', 'The arrow: not to scale.'] : ['Your charges: 1.5 \u00b5C each, 10 cm under the glass.', 'The track has a dot every 0.2 s. The arrow is not to scale.'], violet = side ? ['1.5 \u00b5C each,', '10 cm under', 'the glass.', 'Violet: the', 'field along', 'the table top.'] : sm ? ['1.5 \u00b5C each, 10 cm deep.', 'The track: a dot every 0.2 s.', 'Violet: field along the top.'] : ['Your charges: 1.5 \u00b5C each, 10 cm under the glass.', 'Violet: the field along the table top. The arrows are not to scale.'], tx = side ? 14 : z.slot(3)[0] + R + (sm ? 15 : 26), ty = side ? z.slot(3)[1] + R + 24 : z.slot(0)[1] - (say.length - 1) * (sm ? 7.7 : 9.5); say.forEach((t, i) => { const b = ty + i * (sm ? 15.4 : side ? 16 : 19); lb.busy.push([tx - 4, b - 9, side ? tx + 96 : w, b + 9]); });
        /* the puck, and the force on it */
        D.dot(g, px + 2, py + 3.5, pr + 1, 'rgba(0,0,0,.5)'); const m = g.createRadialGradient(px - pr * .4, py - pr * .4, pr * .1, px, py, pr); m.addColorStop(0, '#ffffff'); m.addColorStop(.6, '#c5cbdf'); m.addColorStop(1, '#7d849c'); D.dot(g, px, py, pr, m); D.ring(g, px, py, pr, '#f4f6ff', 1.1); U.sig(g, px, py, pr * .62, 1, 1, .8); lb.busy.push([px - pr, py - pr, px + pr, py + pr]);
        const e = E(px, py), k = Math.hypot(e[0], e[1]), n = k && !caught() ? lim((sm ? 112 : 172) * (T.q * k) ** .4, sm ? 17 : 21, sm ? 70 : 104) : 0, ux = e[0] / (k || 1), uy = e[1] / (k || 1); if (n) { const ax = px + ux * (pr + 1), ay = py + uy * (pr + 1); D.arrow(g, ax, ay, ax + ux * n, ay + uy * n, D.c.force, sm ? 3 : 3.8); for (let i = 1; i < 6; i++) lb.busy.push([ax + ux * n * i / 5 - 5, ay + uy * n * i / 5 - 5, ax + ux * n * i / 5 + 5, ay + uy * n * i / 5 + 5]); const c = ax + ux * n / 2, d = ay + uy * n / 2; if (!now || now.done) lb.put('force', [[c - uy * 17, d + Math.abs(ux) * 17 + 4], [c + uy * 17, d - Math.abs(ux) * 17 - 4], [c - 34, d], [c + 34, d], [px, py - pr - 13], [px, py + pr + 13]], D.c.force, 13); }
        if (see) { const q = map(line()), t = q[Math.min(q.length - 1, Math.round(Math.min(q.length * .55, 60)))]; lb.put('field line', [[t[0], t[1] - 17], [t[0], t[1] + 17], [t[0] + 44, t[1] - 12], [t[0] - 44, t[1] - 12]], '#cfc3ff', 13); }
        D.text(g, 'goal', gx + .06 * S, gy - gp - 11, { a: 'center', s: 13, b: 700, c: '#a9c4ff', halo: '#000' });
        /* the tray with the charges that are not on the table */
        put().forEach((p, i) => { const s = z.slot(i); if (p || (hand && hand.i === i)) { D.ring(g, s[0], s[1], R - 1, 'rgba(170,178,205,.4)', 1.2); D.text(g, NAME[i], s[0], s[1] + .5, { a: 'center', s: 13, b: 700, c: 'rgba(190,197,222,.75)' }); } else ball(s[0], s[1], R, SIGN[i], NAME[i], 1, +v().c === i); }); if (hand && hand.out) ball(hand.x, hand.y, R, SIGN[hand.i], NAME[hand.i], 1);
        (see ? violet : say).forEach((s, i) => D.text(g, s, tx, ty + i * (sm ? 15.4 : side ? 16 : 19), { s: sm ? 12.5 : 13.5, c: '#a9aec8' }));
        if (!moved && lab.memo.t.free) { const s = z.slot(0); D.handle(g, s[0], s[1] - R - (sm ? 13 : 16), 'xy'); }
      }
    };
  };

  /* ---------- the kitchen scale ----------
     Two balloons with the same charge q (in uC, another one for each student). r = the distance between their middles in cm. The scale stands at zero with the lower balloon on it, so it shows only the push of the upper one. */
  const EL = 1.6e-19, near1 = (a, b, tol) => Math.abs(a / b - 1) < (tol || .04);
  L.sims.weigh = lab => {
    const v = () => lab.v, M = () => { const m = lab.memo; if (!m.q) m.q = +(.15 + .01 * Math.floor(lab.rnd() * 21)).toFixed(2); m.got = m.got || {}; return m; }, push = () => U.K * (M().q * 1e-6) ** 2 / (v().r / 100) ** 2, grams = () => push() / 9.8 * 1000;
    let shown = null, far = false, held = false, moved = false; const calm = () => shown != null && Math.abs(shown - grams()) < .002, show = () => L.fix(shown == null ? grams() : shown, 2);
    const say = (s, ok) => lab.note(s, ok ? 'ok' : 'no');
    const check = () => {
      const m = M(), got = m.got, k = ['f', 'c', 'n'].find(k => !got[k] && v()[k] > 0), s = v()[k], all = got.f && got.c && got.n; if (!k) { say(all ? 'All three numbers are right.' : 'Type your number first, without a minus sign. Then check it.', all); return; }
      if (k === 'f') {
        const t = push() * 1000, w = grams(); if (near1(s, t)) { got.f = [s, v().r]; say('Your force fits.', true); }
        else say(near1(s, w, .05) ? 'That is the number on the scale, in grams. Change it to kilograms and multiply by 9.80 m/s^{2}. That gives newtons.' : s >= 100 ? 'That is much too big. Did you leave the mass in grams? 1 g is 0.001 kg.' : near1(s, w / 9.8, .06) ? 'You divided by *g*. A weight is mass times *g*.' : s < t / 90 ? 'That is much too small. Did you give it in newtons? 1 N is 1,000 mN.' : 'Not yet. Change the grams to kilograms, multiply by 9.80 m/s^{2}, and then change N to mN.');
      } else if (k === 'c') {
        const t = m.q, d = [v().r, (got.f || [0, 20])[1]].map(r => r / 100); if (near1(s, t, .05)) { got.c = s; say('Your charge fits.', true); }
        else say(near1(s, t * 100, .05) ? 'It looks as if you left the distance in cm. The equation needs meters.' : near1(s, t * 31.623, .05) ? 'It looks as if you put in the force in mN. The equation needs newtons.' : s >= 50 ? 'That is much too big. The equation needs newtons and meters, not mN and cm.' : near1(s, t * t, .07) ? 'That is *q*^{2}. You still have to take the root.' : near1(s, 2 * t, .05) ? 'That is the charge of both balloons together. Give the charge of one.' : d.some(r => near1(s, t / r, .05)) ? 'The distance is missing. The root of *F*/*k* gives *q*/*r*. So multiply by *r*.' : 'Not yet. Solve *F* = *kq*^{2}/*r*^{2} for *q*: multiply by *r*^{2}, divide by *k*, then take the root.');
      } else {
        const t = m.q * 1e-6 / EL / 1e12, p = Math.log10(s / t); if (near1(s, t, .05)) { got.n = s; say('Your number of electrons fits.', true); }
        else say(near1(s, 2 * t, .05) ? 'Those are the electrons on both balloons. Count one of them.' : near1(s, 1 / t, .05) ? 'That is upside down. Divide the charge of the balloon by the charge of one electron.' : s >= 50 ? 'That is too much. The field already says \u201c\u00d7 10^{12}\u201d, so type only the number in front.' : Math.abs(p - Math.round(p)) < .02 && Math.round(p) ? 'The digits are right, but not the power of ten. 1 \u00b5C is 10^{\u22126} C.' : 'Not yet. Divide the charge in C by 1.60 \u00d7 10^{\u221219} C.');
      } lab.save(); lab.wake();
    };
    const RB = 5.8, geo = (w, h) => { const sm = w < 600, bh = h < 300 ? 33 : 38, floor = h - 14, S = (floor - bh - 32) / (40 + 2.54 * RB), pan = floor - bh - 5; return { sm, S, R: RB * S, floor, bh, pan, x: sm ? w * .37 : w * .4, y2: pan - 7 - 1.17 * RB * S }; };
    return {
      controls: [
        { k: 'r', name: 'Distance between the centers', min: 15, max: 40, step: 1, jump: 1, def: 40, unit: 'cm', dec: 0 },
        { k: 'f', name: 'Force on each', min: 0, max: 100, step: .01, jump: .1, def: 0, unit: 'mN', dec: 2, typed: true },
        { k: 'c', name: 'Charge of each', min: 0, max: 50, step: .001, jump: .01, def: 0, unit: '\u00b5C', dec: 3, typed: true },
        { k: 'n', name: 'Extra electrons', min: 0, max: 50, step: .01, jump: .1, def: 0, unit: '\u00d7 10\u00b9\u00b2', dec: 2, typed: true },
        { k: 'ok', type: 'button', name: 'Check my number', main: true, press: check }],
      change(k) { if (k === 'r') moved = true; },
      meters: [{ name: 'The scale shows', val: () => show() + ' g' }, { name: 'Distance', val: () => L.fix(v().r, 0) + ' cm' }],
      tasks: [
        { id: 'four', ask: 'Read the scale at 40 cm. Then bring the upper balloon down to 20 cm. How many times as much does it show now?', when: () => far && v().r === 20 && calm() && !held, hold: .5, say: 'About four times as much. Half the distance makes the force four times as big, as Coulomb\u2019s law says.' },
        { id: 'force', ask: 'Choose a distance. The scale shows how many extra grams it feels. How big is the force, in mN? Type it in and check it.', hint: 'Change the grams to kilograms. Then *F* = *mg*, with *g* = 9.80 m/s^{2} (unit 3). At the end, change N to mN: 1 N is 1,000 mN.', when: () => !!M().got.f, hold: .1, say: 'Right. The upper balloon is pushed up just as hard, and the stand holds it.' },
        { id: 'charge', ask: 'Both balloons have the same charge *q*. How big is it, without the minus sign?', hint: 'In *F* = *kq*^{2}/*r*^{2} you know everything but *q*. So *q* is *r* times the root of *F*/*k*. Use newtons and meters.', when: () => !!M().got.c, hold: .1, say: 'Right. A fraction of a microcoulomb is enough for a force that you can weigh.' },
        { id: 'count', ask: 'How many extra electrons does each balloon have?', hint: 'Change \u00b5C to C. Then divide by the charge of one electron, 1.60 \u00d7 10^{\u221219} C.', when: () => !!M().got.n, hold: .1, say: 'You have counted electrons with a kitchen scale and a ruler. That is how many moved onto each balloon when it was rubbed.' }],
      height: w => w < 600 ? 366 : 404, calm,
      describe: () => 'A balloon lies on a kitchen scale. A second balloon is fixed on a stand ' + L.fix(v().r, 0) + ' centimeters above it, measured from center to center. Both have minus charge and push each other apart. The scale shows ' + show() + ' grams.',
      tick(dt) { const t = grams(); if (shown == null) shown = t; const d = t - shown; shown = Math.abs(d) < .0015 ? t : shown + d * (1 - Math.exp(-dt * 8)); if (calm() && v().r === 40 && !held) far = true; return held || shown !== t; },
      grab: (x, y, w, h, reach) => { const z = geo(w, h), b = z.y2 - v().r * z.S; return Math.abs(x - z.x) < z.R + reach * .6 && Math.abs(y - b) < z.R * 1.17 + reach * .6 ? { dy: b - y } : null; },
      drag(t, x, y, w, h) { held = true; const z = geo(w, h); lab.set('r', Math.round(lim((z.y2 - y - t.dy) / z.S, 15, 40)), true); },
      drop() { held = false; },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, S, R, floor, bh, pan, x, y2 } = z, r = v().r, y1 = y2 - r * S, got = M().got, W = Math.min(sm ? 158 : 210, 34 * S), pole = x + Math.max(W / 2 + (sm ? 12 : 22), R + 52), arm = y1 - R * 1.17 * 1.17 - 5, q = U.spread(13, .78), wood = ['#e7c28d', '#b98549', '#7a5027'];
        D.ground(g, 0, w, floor);
        /* the stand: a pole and an arm that slides on it, made of plastic */
        const grey = D.fade(g, pole - 4, 0, pole + 4, 0, ['#5a6a78', '#cfe0e8', '#5f7280']); D.box(g, pole - 34, floor - 7, 68, 7, 3, '#4c5a68'); D.box(g, pole - 4, 5, 8, floor - 10, 3, grey); D.box(g, x - 7, arm - 4, pole - x + 16, 8, 3, D.fade(g, 0, arm - 4, 0, arm + 4, ['#cfe0e8', '#7f93a2', '#4f5f6c'])); D.box(g, pole - 9, arm - 9, 18, 18, 4, D.fade(g, 0, arm - 9, 0, arm + 9, ['#8b9cac', '#3e4c58'])); D.line(g, x, arm + 3, x, y1 - R * 1.1, '#9fb2c0', 4); D.line(g, x - .8, arm + 3, x - .8, y1 - R * 1.1, '#e4ebf2', 1.3);
        /* the scale with the lower balloon in a ring */
        D.box(g, x - W / 2, floor - bh, W, bh, 7, D.fade(g, 0, floor - bh, 0, floor, ['#e9edf7', '#aab1c5', '#6d748b'])); D.box(g, x - W * .42, pan, W * .84, 6, 3, D.fade(g, 0, pan, 0, pan + 6, ['#ffffff', '#9aa1b6'])); D.lcd(g, x, floor - bh / 2 + 1, show() + ' g', { w: sm ? 92 : 108, s: h < 300 ? 15.5 : 18 });
        U.balloon(g, x, y2, R, { c: [226, 96, 130] }); D.box(g, x - R * .56, pan - 8, R * 1.12, 8, 3, D.fade(g, 0, pan - 8, 0, pan, wood)); U.balloon(g, x, y1, R, { c: [64, 170, 226] }); const rs = lim(R * .125, 3.2, 5); [y1, y2].forEach(b => q.forEach(p => U.sig(g, x + p[0] * R, b + p[1] * R, rs, -1, 1, .25)));
        /* the two forces are equal, and their length is to scale */
        const n = (h < 300 ? 46 : sm ? 58 : 72) * (15 / r) ** 2, ax = x + R + (sm ? 13 : 17); D.dot(g, ax, y1, 2.6, D.c.force); D.dot(g, ax, y2, 2.6, D.c.force); D.arrow(g, ax, y1, ax, y1 - n, D.c.force, sm ? 3 : 3.6); D.arrow(g, ax, y2, ax, y2 + n, D.c.force, sm ? 3 : 3.6); [[y1, -1], [y2, 1]].forEach(([b, d]) => D.text(g, 'F', ax + 13, b + d * Math.max(9, n * .55), { i: true, a: 'center', s: 16, b: 700, f: 'Georgia, serif', c: D.c.force, halo: '#000' }));
        /* the distance between the middles */
        const dx = x - R - (sm ? 21 : 34), c = '#d7dcf0'; [y1, y2].forEach(b => { D.line(g, dx - 7, b, x - 4, b, 'rgba(215,220,240,.55)', 1.1, [4, 4]); D.dot(g, x, b, 2.3, '#fff'); }); D.arrow(g, dx, (y1 + y2) / 2 - 12, dx, y1 + 1, c, 1.7); D.arrow(g, dx, (y1 + y2) / 2 + 12, dx, y2 - 1, c, 1.7); D.text(g, L.fix(r, 0) + ' cm', Math.max(dx, 28), (y1 + y2) / 2, { a: 'center', s: sm ? 14 : 16, b: 700, c: '#fff', halo: '#000' });
        /* what is known so far */
        const cw = sm ? w - pole - 26 : 214, cx = sm ? w - cw - 8 : w - cw - 22, rows = [['Force' + (got.f ? ' at ' + got.f[1] + ' cm' : ''), got.f && L.num(got.f[0], 3) + ' mN'], ['Charge of each', got.c && L.num(got.c, 3) + ' \u00b5C'], ['Extra electrons', got.n && (sm ? L.num(got.n, 3) + ' trillion' : L.fix(got.n * 1e12, 0))]], rh = h < 300 ? 44 : sm ? 50 : 54, cy = h < 300 ? 22 : sm ? 30 : 46;
        D.box(g, cx, cy, cw, rh * 3 + 12, 9, 'rgba(20,24,40,.86)', 'rgba(150,160,200,.4)', 1.2); rows.forEach(([t, u], i) => { const y = cy + 8 + rh * i; if (i) D.line(g, cx + 12, y, cx + cw - 12, y, 'rgba(150,160,200,.22)', 1); D.text(g, t, cx + 12, y + rh * .3, { s: 13, c: '#a9aec8' }); D.text(g, u || '?', cx + 12, y + rh * .7, { s: sm ? 16 : i === 2 && u ? 18 : 19, b: 700, c: u ? D.c.mint : '#666c88' }); });
        if (!moved && !held) D.handle(g, x - R - 4, y1 + R * .9, 'y');
      }
    };
  };

  /* ---------- three pictures for the guess ----------
     The field between two plates that stand at an angle: its lines are arcs, and it is weaker farther out. The way of the puck in the second picture is worked out from this field. */
  const curve = kind => (g, w, h) => {
    const R = Math.min(w / 1.75, h / 1.6), sx = w / 2 - R * .52, sy = h / 2 + R * .62, cx = sx + R, cy = sy, arc = k => Array.from({ length: 41 }, (_, i) => { const a = Math.PI + TAU / 4 * i / 40; return [cx + k * R * Math.cos(a), cy + k * R * Math.sin(a)]; }); [.52, .76, 1.24, 1.46].forEach(k => U.line(g, arc(k), { a: .32, w: 1.2, tips: [.5], s: 7 })); U.line(g, arc(1), { a: .95, w: 2, tips: [.62], s: 9 });
    let p = arc(1); if (kind === 'wide') { let x = sx, y = sy, a = 0, b = 0; p = [[x, y]]; for (let i = 0; i < 1500 && x < cx + .1 * R && y > sy - 1.16 * R; i++) { const u = x - cx, v = y - cy, r2 = u * u + v * v, k = R * R / r2 * .002; a += -v * k; b += u * k; x += a * .05; y += b * .05; if (i % 6 === 0) p.push([x, y]); } } if (kind === 'in') p = Array.from({ length: 31 }, (_, i) => { const t = i / 30, q = 1 - t; return [q * q * sx + 2 * q * t * (sx + .2 * R) + t * t * cx, q * q * sy + 2 * q * t * (sy - .42 * R) + t * t * (cy - .62 * R)]; });
    g.setLineDash([5, 7]); D.path(g, p, D.c.beam, 2.6); g.setLineDash([]); const e = p[p.length - 1], f = p[Math.max(0, p.length - 4)], n = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1; D.arrow(g, e[0] - 3 * (e[0] - f[0]) / n, e[1] - 3 * (e[1] - f[1]) / n, e[0] + 10 * (e[0] - f[0]) / n, e[1] + 10 * (e[1] - f[1]) / n, D.c.beam, 2.6); D.dot(g, sx, sy, 10, '#d8ddec'); U.sig(g, sx, sy, 6.4, 1, 1, .8);
  }, tall = w => Math.round(lim(w * .78, 118, 168));

  L.stop({
    id: 'finale', title: 'Steer a charge', why: 'You get a puck that you may not touch, and four charges. Steer it around walls. Then count electrons with a kitchen scale.', min: 40, last: true,
    gist: 'You can now say where charge comes from, how strongly two charges push or pull, and what a field does with a charge at any place.',
    blocks: [
      { t: 'guess', ask: 'A puck with a plus charge floats on a table without friction. It starts from rest on a field line that bends (bright violet). Which way does it go (blue dashes)?', a: 1, options: [
        { t: 'Along the line, all the way', pic: L.pic(tall, curve('on'), 'The puck stays exactly on the curved field line'), say: 'It only begins that way. As soon as it has some speed, it can no longer follow the bend. It leaves the line on the outside of the curve.' },
        { t: 'Off the line, to the outside of the curve', pic: L.pic(tall, curve('wide'), 'The puck starts along the field line and then leaves it on the outside of the bend'), say: 'Yes. It starts along the line, and then it leaves it on the outside of the curve.' },
        { t: 'Off the line, to the inside of the curve', pic: L.pic(tall, curve('in'), 'The puck cuts the corner on the inside of the bend'), say: 'It does leave the line, but on the other side. The puck keeps the velocity it has, and that carries it to the outside of the curve.' }] },

      { t: 'lab', sim: 'hockey', title: 'The air table', intro: 'Air flows out of small holes, so the puck floats without friction. You may not touch it. But you have four charged balls, and you can put them under the glass top.' },

      { t: 'text', title: 'A field line is not a path', verdict: true, body: [
        '<p>The field gives the force on the puck at each place, and the force gives its acceleration (unit 3):</p>',
        '<div class="eq">*a* = ' + F('*F*', '*m*') + ' = ' + F('*qE*', '*m*') + ' <small>*q* and *m* are the charge and the mass of the puck, *E* is the field at its place.</small></div>',
        '<p>At rest, the puck starts exactly along the field line. But then it has a velocity, and the force can only change this velocity bit by bit. Where the line bends, the puck goes wide, like a car that takes a curve too fast.</p>'] },

      { t: 'faded', title: 'Your turn', ask: 'The puck has a charge of +0.50 \u00b5C and a mass of 0.100 kg. At the start, it is 1.8 m away from the goal, which has a charge of \u22124.0 \u00b5C.', lines: [
        { line: 'How hard is it pulled? Give the size of the force in mN.', ans: 5.549, unit: 'mN', traps: [[9.989, 'You divided by the distance once. In Coulomb\u2019s law it is squared.'], [.005549, 'That is in newtons. The question asks for mN.'], [-5.549, 'The size is right. A size has no minus sign.']], hint: '*F* = *k*|*q*_{1}*q*_{2}|/*r*^{2}. Change \u00b5C to C first. 1 N is 1,000 mN.', steps: ['*F* = 8.99 \u00d7 10^{9} \u00d7 0.50 \u00d7 10^{\u22126} \u00d7 4.0 \u00d7 10^{\u22126} / 1.8^{2} = 5.549 \u00d7 10^{\u22123} N', '5.549 \u00d7 10^{\u22123} N = 5.549 mN'], say: 'Right. The meter at the air table shows almost the same at the start, 5.65 mN. There, the distance is a little less than 1.8 m.' },
        { line: 'What is its acceleration at the start?', ans: .05549, unit: 'm/s^{2}', traps: [[55.49, 'You used mN. Change the force to newtons first.'], [.0005549, 'You multiplied. Divide the force by the mass.']], hint: '*a* = *F*/*m*, with the force in newtons.', steps: ['*a* = 5.549 \u00d7 10^{\u22123} N / (0.100 kg) = 0.0555 m/s^{2}'], say: 'Right. That is very little, so the puck starts slowly.' },
        { line: 'Now you bring a charge of 1.5 \u00b5C close to it, 0.20 m away. How many times as big is this force as the pull of the goal?', ans: 30.375, unit: 'times', traps: [[3.375, 'You compared the distances once. In Coulomb\u2019s law they are squared.'], [81, 'That is the distance alone. The charge is smaller, too: 1.5 \u00b5C instead of 4.0 \u00b5C.'], [168.56, 'That is the force in mN. Divide it by the pull of the goal.'], [.0329, 'That is upside down.']], hint: 'Work out the new force in the same way. Then divide it by the first one.', steps: ['*F* = 8.99 \u00d7 10^{9} \u00d7 0.50 \u00d7 10^{\u22126} \u00d7 1.5 \u00d7 10^{\u22126} / 0.20^{2} = 0.1686 N = 168.6 mN', '168.6 mN / (5.549 mN) = 30.4'], say: 'Right. The charge is smaller, but it is 9 times closer, and that counts 9 \u00d7 9 = 81 times.' }] },

      { t: 'lab', sim: 'weigh', title: 'Count the electrons', intro: 'Two balloons were rubbed in the same way, so we take their charges as equal. One lies on a plastic kitchen scale, and the scale was set to zero. After that, the other one was fixed above it on a stand. Nobody can see the extra electrons on them, but you can count them. Calculate on paper first.' },

      { t: 'text', title: 'Is that a lot?', body: [
        '<p>More electrons moved than there are people on Earth, more than a hundred times as many. And still, on the balloon they are hardly anything: even a small balloon of 1 g has more than 10^{23} electrons. Not even one in 100 billion is new.</p>',
        '<p>That tells you how strong electric forces are. A tiny bit of extra charge is enough to move a scale.</p>'] },

      { t: 'order', title: 'Put the story together', ask: 'A rubbed balloon comes near a metal can. Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to happen before this one.', say: 'Right. That is this unit in five sentences.', items: [
        ['Rubbing moves electrons from the sweater to the balloon.', 'stop 1'],
        ['With these extra electrons, the balloon makes a force on every other charge near it.', 'stop 3'],
        ['This force on each coulomb is the electric field of the balloon.', 'stop 4'],
        ['The field reaches the metal can and pushes the free electrons in it.', 'stop 2'],
        ['They move until the field inside the metal is zero.', 'stop 6']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['rub', 'move', 'coulomb', 'field', 'lines', 'shield']) },

      { t: 'tell', ask: 'A child rubs a balloon and sticks it to the wall. Then the child asks you: \u201cWhy does it stay there? The wall has no charge.\u201d What do you answer?', model: 'The wall has charges, but just as many plus as minus, so together they are zero. The balloon has extra electrons. They push the electrons in the wall a tiny bit away. Now the plus charges in the wall are a little closer to the balloon than the minus charges. And what is closer is pulled or pushed harder. So the pull is stronger than the push, and the balloon stays.', points: ['The wall has just as many plus charges as minus charges.', 'The balloon pushes the electrons in the wall a little away.', 'The plus charges are closer now, so the pull is stronger than the push.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
