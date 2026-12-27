/* Stop 4. Total internal reflection: the angle where the way out closes, and a rod of plexiglass that leads light around a corner. OpenStax 25.4 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u9, F = L.frac, el = L.el, TAU = D.TAU, RAD = Math.PI / 180, GREEN = [84, 255, 150], TIP = '#d4ffe2';

  /* ---------- the laser is inside the block ----------
     It goes in through the round side along the radius, so it only bends at the flat side. */
  L.sims.edge = lab => {
    let P = null, still = 0; const m = () => U.BLOCK[lab.v.m], a = () => lab.v.a, limit = k => U.asin(1 / U.BLOCK[k || lab.v.m][1]), b = () => U.after(m()[1], 1, a()), back = () => U.back(m()[1], 1, a()), marks = () => lab.memo.m = lab.memo.m || {}, half = () => lab.memo.h = lab.memo.h || {};
    return {
      controls: [
        { k: 'm', type: 'pick', name: 'The laser is in', def: 'water', options: [['water', 'Water'], ['plexi', 'Plexiglass'], ['crown', 'Crown glass'], ['diamond', 'Diamond']] },
        { k: 'a', name: 'Angle inside', min: 0, max: 85, step: .2, jump: .2, def: 20, dec: 1, show: v => L.fix(v, 1) + '\u00b0' },
        { k: 'mark', type: 'button', name: 'Mark the limit', main: true, press() {
          const q = a() - limit(), name = m()[0].toLowerCase(); if (q < -.5) return lab.note('At ' + L.fix(a(), 1) + '\u00b0 light still gets out. Turn the laser a little further.', 'no'); if (q > .5) return lab.note('At ' + L.fix(a(), 1) + '\u00b0 all the light stays inside, but it already did before that. Go back a little.', 'no');
          marks()[lab.v.m] = 1; lab.save(); lab.note('Marked. The limit for ' + name + ' is ' + L.fix(limit(), 1) + '\u00b0.', 'ok'); if (lab.v.m === 'water') lab.hit('water'); if (lab.v.m === 'diamond') lab.hit('diamond');
        } }],
      change() { still = 0; },
      tick(dt) { if (Math.abs(a() - 45) > .31) return false; still += dt; const k = b() === null ? 'in' : 'out'; if (still > .6 && !half()[k]) { half()[k] = 1; lab.save(); lab.drawTasks(); } return still < .7; },
      meters: [{ name: 'Angle inside', val: () => L.fix(a(), 1) + '\u00b0' }, { name: 'Angle outside', val: () => b() === null ? 'none' : L.fix(b(), 1) + '\u00b0' }, { name: 'Gets out', val: () => L.fix(100 * (1 - back()), 0) + '%' }],
      tasks: [
        { id: 'flat', ask: 'Turn the laser until the light in the air runs almost flat along the water.', when: () => lab.v.m === 'water' && b() !== null && b() > 80, hint: 'Make the angle inside bigger, slowly.', say: 'At about 48\u00b0 inside, the light outside is almost flat. It can\u2019t bend much further than that.' },
        { id: 'water', ask: 'Find the exact limit for water: the angle where the way out closes. Then press \u201cMark the limit\u201d.', hint: 'Go up in small steps with the + button, and watch the reading \u201cGets out\u201d.', say: 'The limit for water is 48.6\u00b0. Beyond this angle the surface is a perfect mirror.' },
        { id: 'diamond', ask: 'Now take diamond. Where is its limit?', hint: 'In diamond light is slower than in water. It bends more on the way out, so the limit comes sooner.', say: 'For diamond it is 24.4\u00b0. The slower the light is in a material, the sooner it is trapped.' },
        { id: 'half', ask: 'Set the laser to 45\u00b0. Find one block that lets light out, and one that traps all of it.', count: () => Object.keys(half()).length + ' of 2', hint: 'Keep 45\u00b0 and change the material.', when: () => half().in && half().out, say: 'At 45\u00b0 water lets light out, but glass traps it. A piece of glass can work as a mirror. Binoculars use this.' }],
      height: w => w < 600 ? 330 : 390,
      describe: () => 'A laser shines from the lower left through a half-round block of ' + m()[0].toLowerCase() + ' up to its flat side, at ' + L.fix(a(), 1) + ' degrees from the normal. ' + (b() === null ? 'No light gets out. All of it bounces back into the block.' : L.fix(100 * (1 - back()), 0) + ' percent of the light gets out, at ' + L.fix(b(), 1) + ' degrees from the normal. The rest bounces back.'),
      grab: (x, y, w, h, r) => P && y > P.cy - 10 && Math.hypot(x - P.lx, y - P.ly) < 32 + r ? 'laser' : null,
      drag(q, x, y) { const v = U.lim(Math.round(Math.atan2(P.cx - x, y - P.cy) / RAD * 5) / 5, 0, 85); if (v !== a()) lab.set('a', v, true); },
      draw(g, w, h) {
        const sm = w < 600, R = Math.min(w / 2 - 40, (h - 52) / 2), cx = Math.round(w / 2 - (sm ? 0 : 70)), cy = Math.round(h / 2), rb = R - 38, A = a() * RAD, out = b(), B = (out || 0) * RAD, rf = back(), [name, n, c] = m(), pt = (q, r) => [cx + Math.sin(q) * r, cy - Math.cos(q) * r], from = pt(Math.PI + A, rb + 4); P = { cx, cy, lx: pt(Math.PI + A, R - 14)[0], ly: pt(Math.PI + A, R - 14)[1] };
        U.glass(g, q => { q.beginPath(); q.moveTo(cx - rb, cy); q.lineTo(cx + rb, cy); q.arc(cx, cy, rb, 0, Math.PI); q.closePath(); }, c, cx - rb, cy, cx + rb * .5, cy + rb); U.round(g, cx, cy, R);
        /* the marked limits: beyond them the way out is closed */
        Object.keys(marks()).forEach(k => { const v = limit(k) * RAD, on = k === lab.v.m, col = U.css(U.BLOCK[k][2].map(x => x + (255 - x) * .3), on ? 1 : .55), p = pt(Math.PI + v, R + 1), q = pt(Math.PI + v, R - 9); D.line(g, ...p, ...q, col, 3); if (on) { g.beginPath(); g.arc(cx, cy, rb - 5, Math.PI / 2 + v, Math.PI); g.strokeStyle = U.css(c.map(x => x + (255 - x) * .3), .5); g.lineWidth = 5; g.stroke(); } });
        /* the light: what gets out and what bounces back */
        U.ray(g, [from, [cx, cy]], { c: GREEN, w: 2.6 }); if (out !== null) U.ray(g, [[cx, cy], pt(B, R)], { c: GREEN, w: 2.6, a: U.seen(1 - rf) }); U.ray(g, [[cx, cy], pt(Math.PI - A, R)], { c: GREEN, w: 2.6, a: U.seen(rf) }); g.globalCompositeOperation = 'lighter'; D.glow(g, cx, cy, 18, GREEN, .7); if (out !== null) D.glow(g, ...pt(B, R), 24, GREEN, .9 * U.seen(1 - rf)); D.glow(g, ...pt(Math.PI - A, R), 24, GREEN, .9 * U.seen(rf)); g.globalCompositeOperation = 'source-over';
        U.tip(g, ...from, cx, cy, TIP, .5); if (out !== null && rf < .97) U.tip(g, cx, cy, ...pt(B, R), TIP, .62); if (rf > .1) U.tip(g, cx, cy, ...pt(Math.PI - A, R), TIP, .5);
        const tag = (small, r, q0, q1, col, s, x, y) => { U.arc(g, cx, cy, r, q0, q1, col, small ? '' : s, { out: 21 }); if (small) D.text(g, s, x, y, { a: 'right', s: 13.5, b: 700, c: col, halo: '#000' }); }, ra = Math.min(R * .36, rb - 34);
        if (a() > 3) tag(a() < 27, ra, Math.PI / 2, Math.PI / 2 + A, D.c.beam, L.fix(a(), 1) + '\u00b0', cx - Math.tan(A) * ra * 1.3 - 12, cy + ra * 1.3); if (out !== null && out > 2) tag(out < 33, R * .42, -Math.PI / 2, -Math.PI / 2 + B, D.c.gold, L.fix(out, 1) + '\u00b0', cx - 8, cy - R * .47);
        U.laser(g, ...from, -Math.PI / 2 + A, { l: 36 }); D.handle(g, ...pt(Math.PI + A, R + 3), 'xy', { r: sm ? 10 : 11 });
        const x = cx + R + 44, low = name.toLowerCase(); if (!sm && w - x > 110) U.fast(g, x, cy, low, n); else { D.text(g, 'air', w - 10, 16, { a: 'right', s: 13.5, b: 600 }); D.text(g, low, w - 10, h - 14, { a: 'right', s: 13.5, b: 600, c: U.css(c.map(v => v + (255 - v) * .5)) }); }
        const done = Object.keys(marks()); if (!sm && done.length) { D.text(g, 'limits', 16, h - 18 - done.length * 21, { s: 13 }); done.forEach((k, i) => D.text(g, U.BLOCK[k][0].toLowerCase() + ': ' + L.fix(limit(k), 1) + '\u00b0', 16, h - 18 - (done.length - 1 - i) * 21, { s: 13.5, b: k === lab.v.m ? 700 : 400, c: U.css(U.BLOCK[k][2].map(v => v + (255 - v) * .5)) })); }
      }
    };
  };

  /* ---------- a rod that can be bent ----------
     Lengths in millimeters. The rod comes from the left, d thick, bends downward by f degrees with the inner radius R and goes on straight.
     The start of the bend is at x = 0, the outer wall at y = 0. Every ray is followed from wall to wall; at each wall Fresnel's equations say how much gets out. N rays spread evenly over the rod. */
  const ROD = { d: 10, n: U.N.plexi, end: 28 }, LIM = U.asin(1 / ROD.n);
  U.follow = (R, f, before, N = 9) => {
    const d = ROD.d, T = f * RAD, C = [0, d + R], Ro = R + d, u2 = [Math.cos(T), Math.sin(T)], up = [Math.sin(T), -Math.cos(T)], B = [C[0] + R * up[0], C[1] + R * up[1]], rays = [], leaks = [], dot = (a, b) => a[0] * b[0] + a[1] * b[1]; let got = 0, low = null;
    for (let i = 0; i < N; i++) {
      let p = [-before, d * (N > 9 ? (i + .5) / N : .02 + .96 * i / 8)], u = [1, 0], w = 1; const line = [[p, w]];
      for (let k = 0; k < 80 && w > .004; k++) {
        let t = 1e9, nn = null; const see = (q, n) => { if (q > 1e-6 && q < t) { t = q; nn = n; } }, at = q => [p[0] + u[0] * q, p[1] + u[1] * q];
        if (u[1] < 0) { const q = -p[1] / u[1]; if (at(q)[0] <= 0) see(q, [0, -1]); } if (u[1] > 0) { const q = (d - p[1]) / u[1]; if (at(q)[0] <= 0) see(q, [0, 1]); }
        [[Ro, 1], [R, -1]].forEach(([r, s]) => { const v = [p[0] - C[0], p[1] - C[1]], b = dot(v, u), D2 = b * b - dot(v, v) + r * r; if (D2 > 0) [-b - Math.sqrt(D2), -b + Math.sqrt(D2)].forEach(q => { if (q < 1e-6) return; const e = at(q), y = [(e[0] - C[0]) / r, (e[1] - C[1]) / r], psi = Math.atan2(y[0], -y[1]); if (psi > -1e-9 && psi < T + 1e-9) see(q, [s * y[0], s * y[1]]); }); });
        const v = [p[0] - B[0], p[1] - B[1]], s0 = dot(v, u2), h0 = dot(v, up), vs = dot(u, u2), vh = dot(u, up), along = q => s0 + vs * q; let end = false; if (vh) [[0, -1], [d, 1]].forEach(([y, s]) => { const q = (y - h0) / vh; if (along(q) >= 0 && along(q) <= ROD.end) see(q, [s * up[0], s * up[1]]); }); if (vs > 0) { const q = (ROD.end - s0) / vs, y = h0 + vh * q; if (q > 1e-6 && q < t && y > -1e-6 && y < d + 1e-6) { t = q; end = true; } }
        if (t > 1e8) break; p = at(t); line.push([p, w]); if (end) { got += w / N; break; }
        const c = dot(u, nn), ang = Math.acos(Math.min(1, c)) / RAD, back = U.back(ROD.n, 1, ang), away = w * (1 - back); if (!low || ang < low.a - .01) low = { a: ang, p, n: nn, u };
        if (away > .003) { const s = Math.sqrt(1 - c * c), q = U.sin(U.after(ROD.n, 1, ang)), k2 = Math.sqrt(1 - q * q), tan = [(u[0] - c * nn[0]) / s, (u[1] - c * nn[1]) / s]; leaks.push([p, [k2 * nn[0] + q * tan[0], k2 * nn[1] + q * tan[1]], away]); }
        u = [u[0] - 2 * c * nn[0], u[1] - 2 * c * nn[1]]; w *= back; line[line.length - 1][1] = w;
      }
      rays.push(line);
    }
    return { rays, leaks, got, low, C, Ro, B, u2, up, end: [B[0] + ROD.end * u2[0] + d / 2 * up[0], B[1] + ROD.end * u2[1] + d / 2 * up[1]] };
  };
  L.sims.rod = lab => {
    let P = null, off = null, was = '', T = null; const R = () => lab.v.r, f = () => lab.v.f, now = (before = 60) => { const k = R() + '|' + f() + '|' + before; if (k !== was) { was = k; const all = U.follow(R(), f(), before, 401); T = { ...U.follow(R(), f(), before), got: all.got, least: all.low && all.low.a }; } return T; }, got = () => now(P ? P.before : 60).got, pct = v => (v > .9995 ? '100' : L.fix(Math.floor(v * 1000) / 10, v > .9 ? 1 : 0)) + '%', wide = () => lab.enable('r', f() >= 30);
    return {
      controls: [
        { k: 'f', name: 'Bend', min: 0, max: 180, step: 5, jump: 15, def: 0, show: v => v + '\u00b0' },
        { k: 'r', name: 'Radius of the bend', min: 6, max: 30, step: 1, jump: 1, def: 10, unit: 'mm' }],
      start: wide, change(k) { if (k === 'f') wide(); },
      meters: [{ name: 'Arrives', val: () => pct(got()) }, { name: 'Hits the wall at', val: () => now(P ? P.before : 60).least ? L.fix(T.least, 1) + '\u00b0' : 'no hit' }, { name: 'Limit', val: () => L.fix(LIM, 1) + '\u00b0' }],
      tasks: [
        { id: 'leak', ask: 'Bend the rod by 90\u00b0. Does all the light arrive at the end?', hint: 'Set the radius to 10 mm. In a tight bend you see it best.', when: () => f() >= 90 && got() < .95, say: 'No, a part gets lost. In the tight bend some light hits the wall below the limit of 41.5\u00b0 and gets out.' },
        { id: 'back', ask: 'Now lead all of the light around, back to the left side. Nothing may get out.', hint: 'Bend the rod by 180\u00b0 and make the bend wider.', when: () => f() >= 175 && got() > .9995, say: 'In a wide bend nothing gets out. The light always hits the wall above the limit, and bounces along.' },
        { id: 'tight', ask: 'How tight can the bend be? Find the smallest radius that still loses nothing.', hint: 'Make the radius smaller, one step at a time, and watch the reading \u201cArrives\u201d.', hold: 1.2, when: () => f() >= 90 && R() <= 21 && got() > .9995, say: 'About 20 mm, twice the thickness of the rod. A thinner fiber can go around a tighter corner.' }],
      height: w => w < 600 ? 330 : 380,
      describe: () => 'Light goes into a plexiglass rod from the left. The rod is bent by ' + f() + ' degrees' + (f() >= 30 ? ' with a radius of ' + R() + ' millimeters' : '') + '. ' + pct(got()) + ' of the light arrives at the end.' + (got() < .9995 ? ' The rest gets out in the bend.' : ''),
      grab(x, y, w, h, r) { if (!P) return null; const e = Math.hypot(x - P.ex, y - P.ey), b = f() >= 30 ? Math.hypot(x - P.bx, y - P.by) : 1e9; return Math.min(e, b) > 16 + r ? null : e < b ? 'end' : 'bend'; },
      drag(q, x, y) {
        if (q === 'end') { if (!off) off = [x - P.ex, y - P.ey]; let best = 0, d = 1e9; for (let v = 0; v <= 180; v += 5) { const t = v * RAD, k = P.s, e = [P.X((R() + 5) * Math.sin(t) + (ROD.end + P.more) * Math.cos(t)), P.Y(10 + R() - (R() + 5) * Math.cos(t) + (ROD.end + P.more) * Math.sin(t))], z = Math.hypot(e[0] - x + off[0], e[1] - y + off[1]) / k; if (z < d) { d = z; best = v; } } if (best !== f()) lab.set('f', best, true); return; }
        if (!off) off = [x - P.bx, y - P.by]; const n = U.lim(Math.round((y - off[1] - P.Y(0)) / P.s - ROD.d), 6, 30); if (n !== R()) lab.set('r', n, true);
      },
      drop() { off = null; },
      draw(g, w, h) {
        const sm = w < 600, s = (h - 58) / 91, y0 = 32, before = U.lim((w * .55 - 62) / s, 40, 150), x0 = Math.round(sm ? 58 + before * s : w * .55), X = x => x0 + x * s, Y = y => y0 + y * s, at = p => [X(p[0]), Y(p[1])], t = now(before), d = ROD.d, o = t.end, more = 14 / s, hx = [o[0] + t.u2[0] * more, o[1] + t.u2[1] * more], mid = f() / 2 * RAD; P = { s, X, Y, before, more, ex: X(hx[0]), ey: Y(hx[1]), bx: X(0), by: Y(t.C[1]) };
        /* the end of the rod is rough, so it glows */
        U.halo(g, ...at(o), h * .42, GREEN, .5 * t.got); U.halo(g, ...at(o), 44, GREEN, .8 * t.got);
        const a0 = -Math.PI / 2, a1 = a0 + f() * RAD, e2 = [t.B[0] + ROD.end * t.u2[0], t.B[1] + ROD.end * t.u2[1]], path = q => { q.beginPath(); q.moveTo(X(-before), Y(0)); q.lineTo(X(0), Y(0)); q.arc(X(0), Y(t.C[1]), t.Ro * s, a0, a1); q.lineTo(X(e2[0] + d * t.up[0]), Y(e2[1] + d * t.up[1])); q.lineTo(...at(e2)); q.lineTo(...at(t.B)); q.arc(X(0), Y(t.C[1]), R() * s, a1, a0, true); q.lineTo(X(-before), Y(d)); q.closePath(); };
        U.glass(g, path, [150, 205, 225], 0, 0, w * .7, h);
        t.rays.forEach(l => { for (let i = 1; i < l.length; i++) U.ray(g, [at(l[i - 1][0]), at(l[i][0])], { c: GREEN, w: 1.25, a: .85 * U.seen(l[i - 1][1]), cap: 'round' }); });
        t.leaks.forEach(([p, u, k]) => { const v = U.seen(k), l = 62 * (h / 330) + 26 * v, a = at(p), b = [a[0] + u[0] * l, a[1] + u[1] * l]; g.save(); const q = g.createLinearGradient(...a, ...b); q.addColorStop(0, U.css(GREEN, .95 * v)); q.addColorStop(1, U.css(GREEN, 0)); g.globalCompositeOperation = 'lighter'; [[7, .16], [1.6, 1]].forEach(([z, y]) => { g.globalAlpha = y; g.strokeStyle = q; g.lineWidth = z; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }); g.restore(); if (v > .5) U.tip(g, ...a, ...b, U.css([212, 255, 226], .9), .52, 8); });
        /* where the light hits the wall most directly */
        if (t.low && f() >= 30) { const bad = t.least < LIM, [x, y] = at(t.low.p), n = t.low.n, c = bad ? '#ff9c8a' : '#ffffff'; D.line(g, x - n[0] * 16, y - n[1] * 16, x + n[0] * 24, y + n[1] * 24, 'rgba(255,255,255,.8)', 1.3, [4, 3]); D.ring(g, x, y, 5, c, 1.8); D.text(g, L.fix(t.least, 0) + '\u00b0', U.lim(x + n[0] * 40, 20, w - 24), U.lim(y + n[1] * 36, 12, h - 12), { a: 'center', s: 14, b: 700, c, halo: '#000' }); }
        /* the lamp */
        const lx = X(-before), ly = Y(d / 2), lh = d * s / 2; g.globalCompositeOperation = 'lighter'; g.fillStyle = U.css(GREEN, .3); g.fillRect(lx - 12, ly - lh * .96, 12, lh * 1.92); g.globalCompositeOperation = 'source-over'; D.box(g, lx - 50, ly - lh - 5, 40, 2 * lh + 10, 5, D.fade(g, 0, ly - lh, 0, ly + lh, ['#8a90a8', '#3c4056', '#1d2030']), 'rgba(200,208,235,.45)', 1); D.box(g, lx - 14, ly - lh, 5, 2 * lh, 2, U.css([200, 255, 220])); D.text(g, 'lamp', lx - 30, ly + lh + 19, { a: 'center', s: 12.5 });
        D.text(g, 'plexiglass, 10 mm thick', lx + 6, Y(0) - 13, { s: 12.5, max: before * s - 4 }); D.handle(g, P.ex, P.ey, 'xy', { r: sm ? 10 : 11 }); if (f() >= 30) { D.line(g, P.bx, P.by, P.bx + Math.sin(mid) * R() * s, P.by - Math.cos(mid) * R() * s, D.c.gold, 1.4, [4, 3]); D.handle(g, P.bx, P.by, 'y', { r: 9, c: D.c.gold }); D.text(g, R() + ' mm', P.bx - 15, P.by, { a: 'right', s: 13, b: 700, c: D.c.gold, halo: '#000' }); }
      }
    };
  };

  /* A lamp at the bottom of a clear material. The slider changes the material: only light inside the cone gets out. */
  const IS = [[1, 'nothing, just empty space'], [1.31, 'ice'], [1.33, 'water'], [1.36, 'ethanol'], [1.51, 'plexiglass'], [1.52, 'crown glass'], [1.66, 'flint glass'], [2.42, 'diamond']], WHITE = [255, 240, 205];
  const cone = host => {
    let n = U.N.water, at = 1.33; const lim = () => n > 1.0001 ? U.asin(1 / n) : 90, f = L.figure(host, { dark: true, height: w => w < 480 ? 230 : 270, label: 'A lamp at the bottom of a clear material sends light up in all directions. Close to the normal the light gets out. Farther to the side all of it bounces back.', cap: 'Light takes the same path in both directions. So a diver who looks up sees the whole sky in one bright circle, and a mirror around it.', draw(g, w, h) {
      const y0 = Math.round(h * .4), lx = w / 2, ly = h - 24, dep = ly - y0, q = U.lim((n - 1) / 1.42, 0, 1), c = n < 1.001 ? [90, 90, 110] : [70 + 130 * q, 160 + 60 * q, 235 + 20 * q], z = Math.tan(lim() * RAD) * dep, a = Math.max(0, lx - z), b = Math.min(w, lx + z); g.fillStyle = D.fade(g, 0, y0, 0, h, [U.css(c, .3 * (n > 1.001)), U.css(c, .1 * (n > 1.001))]); g.fillRect(0, y0, w, h - y0); D.line(g, 0, y0, w, y0, U.css(c, .8), 1.6);
      g.save(); g.beginPath(); g.moveTo(lx, ly); g.lineTo(a, ly - (lx - a) / Math.tan(lim() * RAD)); g.lineTo(a, y0); g.lineTo(b, y0); g.lineTo(b, ly - (b - lx) / Math.tan(lim() * RAD)); g.closePath(); g.fillStyle = 'rgba(255,236,190,.09)'; if (n > 1.001) g.fill(); g.restore();
      for (let k = -84; k <= 84; k += 7) { const t = k * RAD, x = lx + Math.tan(t) * dep, out = U.after(n, 1, Math.abs(k)), r = n > 1.001 ? U.back(n, 1, Math.abs(k)) : 0; U.ray(g, [[lx, ly], [x, y0]], { c: WHITE, w: 1.4, a: .8 }); if (out !== null) { const o = out * RAD * Math.sign(k), l = Math.min(y0 / Math.max(.05, Math.cos(o)), w); U.ray(g, [[x, y0], [x + Math.sin(o) * l, y0 - Math.cos(o) * l]], { c: WHITE, w: 1.4, a: .8 * U.seen(1 - r) }); } if (r > .01) U.ray(g, [[x, y0], [x + Math.tan(t) * (h - y0), h]], { c: WHITE, w: 1.4, a: .8 * U.seen(r) }); }
      if (z < w * .6) { D.line(g, a, y0, b, y0, '#fff', 4); [a, b].forEach(x => D.line(g, x, y0 - 7, x, y0 + 7, '#fff', 2)); } g.globalCompositeOperation = 'lighter'; D.glow(g, lx, ly, 34, WHITE, .9); g.globalCompositeOperation = 'source-over'; D.dot(g, lx, ly, 5, '#fff'); const name = (IS.find(k => Math.abs(k[0] - at) < .006) || [0, ''])[1]; D.text(g, name || 'n = ' + L.fix(at, 2), 12, h - 14, { s: 13, b: 600, c: '#fff', halo: '#000' }); D.text(g, 'air', 12, 16, { s: 13, halo: '#000' });
    } });
    const out = el('output', {}), r = el('input', { type: 'range', min: 1, max: 2.42, step: .01, value: at, 'aria-label': 'Index of refraction', oninput: () => { at = +r.value; n = at === 1.33 ? U.N.water : at; put(); } }), put = () => { r.style.setProperty('--at', (n - 1) / 1.42 * 100 + '%'); f.view.paint(); const s = n > 1.001 ? 'n = ' + (at === 1.33 ? '1.333' : L.fix(at, 2)) + ', limit ' + L.fix(lim(), 1) + '\u00b0' : 'n = 1.00, no limit'; out.textContent = s; r.setAttribute('aria-valuetext', s); }; host.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  /* what could happen to a flashlight beam under water, for the guess */
  const beam = kind => L.pic(w => Math.round(w * .82), (g, w, h) => {
    const y0 = h * .46, x = w * .56, a = 62 * RAD, p = [x - Math.sin(a) * w * .5, y0 + Math.cos(a) * w * .5], c = [255, 232, 170]; g.fillStyle = D.fade(g, 0, y0, 0, h, ['#1c6f9e', '#0b3350']); g.fillRect(0, y0, w, h - y0); D.line(g, 0, y0, w, y0, 'rgba(190,232,255,.85)', 1.4); U.ray(g, [p, [x, y0]], { c, w: 2 }); if (kind === 1) U.ray(g, [[x, y0], [x + Math.sin(a) * w * .5, y0 + Math.cos(a) * w * .5]], { c, w: 2 }); if (kind === 0) U.ray(g, [[x, y0], [x + w * .45, y0 - w * .13]], { c, w: 1.6, a: .42 }); if (kind === 2) U.ray(g, [[x, y0], [x + Math.sin(a) * w * .5, y0 - Math.cos(a) * w * .5]], { c, w: 2 });
    g.save(); g.translate(...p); g.rotate(a - Math.PI / 2); D.box(g, -w * .16, -w * .035, w * .13, w * .07, 2, '#b9c0d6'); g.beginPath(); g.moveTo(-w * .04, -w * .035); g.lineTo(0, -w * .06); g.lineTo(0, w * .06); g.lineTo(-w * .04, w * .035); g.closePath(); g.fillStyle = '#e6eaf6'; g.fill(); g.restore();
  }, ['The beam gets out of the water, but it is weak.', 'The beam bounces back down into the water.', 'The beam goes straight on into the air.'][kind]);

  /* the back of a bike reflector: light goes in, meets two walls at 45 degrees and comes back */
  const prism = L.pic(w => w < 420 ? 150 : 170, (g, w, h) => {
    const s = h * .4, x = w * .52, y = h / 2, c = [255, 236, 190], k = s * .5; U.glass(g, q => { q.beginPath(); q.moveTo(x, y - s); q.lineTo(x + s, y); q.lineTo(x, y + s); q.closePath(); }, [255, 120, 110], x, y - s, x + s, y + s); const p = [[12, y - k], [x + s - k, y - k], [x + s - k, y + k], [12, y + k]]; U.ray(g, p, { c }); U.tip(g, ...p[0], ...p[1], '#fff2cf', .35); U.tip(g, ...p[1], ...p[2], '#fff2cf', .55); U.tip(g, ...p[2], ...p[3], '#fff2cf', .6);
    const q = p[1]; D.line(g, q[0] - 26, q[1] + 26, q[0] + 20, q[1] - 20, 'rgba(255,255,255,.7)', 1.2, [4, 3]); D.text(g, '45\u00b0', q[0] - 31, q[1] + 12, { s: 13, b: 700, a: 'center', c: D.c.beam, halo: '#000' }); D.text(g, 'from the car', 14, y - k - 14, { s: 12.5 }); D.text(g, 'back to the car', 14, y + k + 16, { s: 12.5 });
  }, 'Light goes into a wedge of plexiglass, bounces off two walls at 45 degrees and comes back.');

  L.stop({
    id: 'trap', n: 4, title: 'Light that can\u2019t get out', why: 'How can light follow a bent glass fiber around a corner?', secs: ['25.4'], min: 25,
    gist: 'Light on the slow side of a surface can only get out if it hits the surface steeply enough. Beyond the critical angle, all of it bounces back.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A beam of light comes up from the bottom of a pool and leaves the water at an angle. Which way does it turn?', a: 0, options: [['Away from the normal', 'Right. Light is faster in the air, so it turns away from the normal.'], ['Toward the normal', 'That happens on the way into the water, where light gets slower. Here it comes out.'], ['It doesn\u2019t turn', 'That is only true if it comes straight up, along the normal. This beam comes at an angle.']] } },

      { t: 'guess', ask: 'You are under water in a pool at night. You shine a flashlight up at the surface, at a flat angle. What happens to the light?', a: 1, options: [
        { t: 'It gets out, but weaker', pic: beam(0), say: 'Nothing gets out, not even a weak beam. At a flat angle, all of the light goes back into the water.' },
        { t: 'None of it gets out', pic: beam(1), say: 'Yes. At a flat angle the surface sends all of the light back down, like a perfect mirror.' },
        { t: 'It goes straight on', pic: beam(2), say: 'Light bends when it leaves the water. At a flat angle it would have to bend so far that it can\u2019t leave at all.' }] },

      { t: 'lab', sim: 'edge', title: 'Out or trapped?', intro: 'Now the light comes from inside. It goes in through the round side without bending, and wants to get out through the flat side. Drag the laser.', nav: 'Out or trapped' },

      { t: 'text', title: 'A perfect mirror without metal', verdict: true, body: [
        '<p>On the way out, light turns away from the normal. The bigger the angle inside, the flatter the light outside. At the <b>critical angle</b> *\u03b8*_{c} it would run exactly along the surface. Beyond that there is no way out, and all of the light bounces back. This is <b>total internal reflection</b>.</p><div class="eq">sin *\u03b8*_{c} = ' + F('*n*_{2}', '*n*_{1}') + ' <small>Side 1 is where the light is. Side 2 is the other side. For air, *n*_{2} = 1.00.</small></div><p>It is Snell\u2019s law with 90\u00b0 on the other side. Here is a lamp at the bottom of the water. Change what it stands in:</p>', cone] },

      { t: 'sort', title: 'Which way can light be trapped?', ask: 'Light comes to a flat surface at a very flat angle. Can the surface trap it?', cats: ['It can be trapped', 'A part always gets through'], items: [
        ['From water into air', 0, 'Light is slower in the water. On the way out it turns away from the normal, so there is a limit.'],
        ['From air into water', 1, 'Light gets slower in the water, so it turns toward the normal. There is always a way in.'],
        ['From glass (*n* = 1.52) into water (*n* = 1.33)', 0, 'Glass is the slow side here. The limit is 61\u00b0.'],
        ['From water into diamond', 1, 'Diamond is the slow side. Light can always go in.'],
        ['From diamond into glass', 0, 'Diamond is the slow side, so light in the diamond can be trapped.']], miss: 'Compare the two sides. Light can only be trapped where it is slower.' },

      { t: 'lab', sim: 'rod', title: 'Lead light around a corner', intro: 'Light goes into a rod of plexiglass on the left. Drag the end to bend the rod. Then drag the middle of the bend to make it wider or tighter.', nav: 'Bend a rod' },

      { t: 'text', title: 'Where this is used', body: [
        '<p>In the rod, light hits the wall at a flat angle and bounces back, again and again. Nothing gets lost at the wall. Only in a tight bend does it hit the wall too directly, and then a part gets out.</p><p>A glass fiber is such a rod, about as thin as a hair:</p><ul><li>The internet runs on flashes of laser light in glass fibers, under streets and across oceans.</li><li>Doctors look into a stomach or a knee through a bundle of fibers.</li></ul><p>A cut diamond traps light too. With a critical angle of only 24.4\u00b0, light bounces around inside until it leaves through the top. That is one reason why a diamond sparkles more than glass.</p>'] },

      { t: 'example', title: 'A lamp in the ice', ask: 'For a winter festival, a lamp is frozen into a clear block of ice, *n* = 1.31. What is the critical angle for light that wants to get out into the air?', steps: [
        ['Can the light be trapped at all? It is slower in ice than in air, so yes. The light is in the ice, so the ice is side 1.', '*n*_{1} = 1.31, *n*_{2} = 1.00'],
        ['Put the numbers in.', 'sin *\u03b8*_{c} = ' + F('1.00', '1.31') + ' = 0.7634'],
        ['Go back from the sine to the angle with the key sin^{\u22121}.', '*\u03b8*_{c} = 49.8\u00b0'],
        ['Light that hits the surface at more than 49.8\u00b0 from the normal stays in the ice.', '']] },

      { t: 'faded', title: 'A reflector on a bike', ask: 'The back of a bike reflector is made of small wedges of plexiglass, *n* = 1.51. Light from a car goes in and hits the back at 45.0\u00b0 from the normal.', lines: [
        { line: 'The sine of the critical angle is:', pic: prism, ans: 1 / 1.51, unit: '', abs: .004, traps: [[1.51, 'Upside down. A sine is never bigger than 1.']], hint: 'The light is in the plexiglass, so that is side 1. Divide 1.00 by 1.51.', steps: ['sin *\u03b8*_{c} = 1.00 \u00f7 1.51 = 0.662'] },
        { line: 'So the critical angle is:', ans: U.asin(1 / 1.51), unit: '\u00b0', traps: [[90 - U.asin(1 / 1.51), 'That is the angle from the surface. Angles of light count from the normal.'], [1 / 1.51, 'That is still the sine. Use the key sin^{\u22121}.']], hint: 'Use the key sin^{\u22121} with your last result.', steps: ['*\u03b8*_{c} = 41.5\u00b0'] },
        { line: 'By how many degrees is 45.0\u00b0 above this limit?', ans: 45 - U.asin(1 / 1.51), abs: .15, unit: '\u00b0', hint: 'Take the critical angle away from 45.0\u00b0.', steps: ['45.0\u00b0 \u2212 41.5\u00b0 = 3.5\u00b0'], say: 'Right. It is above the limit, so all of the light bounces back to the driver. No metal is needed.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const [what, lo, hi] = r.pick([['A clear plastic', 1.36, 1.7], ['A clear stone', 1.44, 2.4], ['A piece of glass', 1.46, 1.9], ['The glass of a lens', 1.5, 1.9]]); let n, wet, lim; do { wet = r() < .3; n = r.step(wet ? 1.5 : lo, hi, .02); lim = U.asin((wet ? 1.33 : 1) / n); } while (Math.abs(lim - 45) < 2 || (wet && Math.abs(U.asin(1 / n) - 90 + lim) < 2.5)); const n2 = wet ? 1.33 : 1; return { ask: what + ' has *n* = ' + L.fix(n, 2) + '. Light in it wants to get out into ' + (wet ? 'water (*n* = 1.33)' : 'air') + '. What is the critical angle?', ans: lim, unit: '\u00b0', traps: [[n2 / n, 'That is the sine of the critical angle. Use the key sin^{\u22121} to get the angle.'], [90 - lim, 'That is the angle from the surface. Angles of light count from the normal.'], ...(wet ? [[U.asin(1 / n), 'That is the limit for air outside. Here water is outside, so *n*_{2} = 1.33.']] : [])], hint: 'sin *\u03b8*_{c} = *n*_{2} \u00f7 *n*_{1}. Side 1 is where the light is. Then use sin^{\u22121}.', steps: ['sin *\u03b8*_{c} = ' + L.fix(n2, 2) + ' \u00f7 ' + L.fix(n, 2) + ' = ' + U.mid(n2 / n, 3, x => L.fix(U.asin(x), 1)), '*\u03b8*_{c} = ' + L.fix(lim, 1) + '\u00b0'] };
        }
        if (k % 3 === 1) {
          const [what, n] = r.pick([['water', 1.333], ['ice', 1.31], ['plexiglass', 1.51], ['crown glass', 1.52], ['flint glass', 1.66], ['diamond', 2.42]]), lim = U.asin(1 / n); let a; do { a = r.step(20, 70, 1); } while (Math.abs(a - lim) < 3 || Math.abs(a - lim) > 18); const all = a > lim, l = L.fix(lim, 1), way = 'Work out the critical angle first: sin *\u03b8*_{c} = 1.00 \u00f7 ' + L.fix(n, what === 'water' ? 3 : 2) + '. Is ' + a + '\u00b0 above it or below it?';
          return { ask: 'Light is inside ' + what + ' (*n* = ' + L.fix(n, what === 'water' ? 3 : 2) + '). It hits the surface at ' + a + '\u00b0 from the normal. Outside is air. What happens?', a: all ? 0 : 1, options: [['All of it bounces back inside.', all ? 'Right. The critical angle is ' + l + '\u00b0, and ' + a + '\u00b0 is above it.' : way], ['A part gets out, and a part bounces back.', all ? way : 'Right. The critical angle is ' + l + '\u00b0, and ' + a + '\u00b0 is still below it.'], ['All of it gets out without bending.', 'Light only goes on without bending if it comes along the normal, or if it has the same speed on both sides.']] };
        }
        let lim; do { lim = r.step(24.5, 50, .5); } while (Math.abs(lim - 45) < 1); const s = U.sin(lim), n = 1 / s, sin = U.mid(s, 3, x => L.fix(1 / x, 2)); return { ask: 'In a clear material, light is trapped when it hits the surface at more than ' + L.fix(lim, 1) + '\u00b0 from the normal. Outside is air. What is *n* of the material?', ans: n, unit: '', traps: [[s, 'Upside down. *n* is never smaller than 1.'], [1 / U.sin(90 - lim), 'You used the angle from the surface. ' + L.fix(lim, 1) + '\u00b0 already counts from the normal.']], hint: 'sin ' + L.fix(lim, 1) + '\u00b0 = ' + sin + '. Solve sin *\u03b8*_{c} = 1.00 \u00f7 *n* for *n*.', steps: ['*n* = 1.00 \u00f7 sin *\u03b8*_{c}', '*n* = 1.00 \u00f7 ' + sin + ' = ' + L.fix(n, 2)] };
      } },

      { t: 'check', qs: [
        { ask: 'A light on a boat shines onto a calm lake, at a very flat angle. Can the lake send back all of that light?', a: 1, options: [['Yes, if the angle is flat enough.', 'A flat angle makes the reflection stronger, but never total. On which side is light slower, in the air or in the water?'], ['No, a part always goes into the water.', 'Right. On the way in, light gets slower and turns toward the normal. There is always a way in.'], ['Yes, from 48.6\u00b0 on.', '48.6\u00b0 is the limit for light that is in the water and wants to get out. This light comes from the air.']] },
        { ask: 'A doctor looks into a stomach through a bent bundle of glass fibers. Why doesn\u2019t the light get out through the sides?', a: 2, options: [['The sides are covered with silver.', 'It would work, but it isn\u2019t needed. Bare glass can send back all of the light. When does it do that?'], ['Light can\u2019t pass from glass into the outside.', 'It can, if it hits the wall directly enough. In a very tight bend, some of the light gets out.'], ['It hits the sides at more than the critical angle.', 'Right. At each wall, all of it bounces back.']] },
        { ask: 'A diver looks up at the calm surface of a lake, far to the side, at 60\u00b0 from the normal. What does the diver see there?', a: 0, options: [['A mirror image of what is under water', 'Right. At 60\u00b0 the surface is a perfect mirror for light from below.'], ['The sky above the lake', 'Light from the sky reaches the diver only within 48.6\u00b0 of the normal. Is 60\u00b0 inside that circle?'], ['Nothing, it is black there', 'No light from above arrives at this angle. But what about light that comes from the bottom of the lake?']] },
        { ask: 'A diamond ring falls into a sink full of water. The diamond is under water now. What happens to its critical angle?', a: 0, options: [['It gets bigger, so less light is trapped.', 'Right. For water outside, *n*_{2} is 1.33 instead of 1.00. The limit goes up from 24.4\u00b0 to 33.3\u00b0, and the diamond sparkles less.'], ['It stays the same. Diamond is diamond.', 'The critical angle depends on both sides. What is *n*_{2} now?'], ['It gets smaller, so more light is trapped.', 'Put the numbers in: sin *\u03b8*_{c} = 1.33 \u00f7 2.42. Compare it with 1.00 \u00f7 2.42.']] }] },

      { t: 'book', secs: ['25.4'], look: ['The definition of the critical angle, and the two conditions for total internal reflection.', 'The part about fiber optics. What is the thin coat around each fiber good for?'], q: { ask: 'A pipe of clear plastic has *n* = 1.49. What is the critical angle for light in the plastic that wants to get out into the air?', ans: U.asin(1 / 1.49), unit: '\u00b0', traps: [[1 / 1.49, 'That is the sine of the angle. Use the key sin^{\u22121}.'], [90 - U.asin(1 / 1.49), 'That is the angle from the surface. Angles of light count from the normal.']], hint: 'sin *\u03b8*_{c} = *n*_{2} \u00f7 *n*_{1}, and the light is in the plastic.', steps: ['sin *\u03b8*_{c} = 1.00 \u00f7 1.49 = 0.6711', '*\u03b8*_{c} = 42.2\u00b0'], say: 'Right. Light that hits the wall at more than 42.2\u00b0 stays in the plastic.' } },

      { t: 'tell', ask: 'Somebody says: \u201cLight goes in straight lines, so it can\u2019t follow a bent fiber.\u201d What do you answer?', model: 'Between two walls the light in the fiber does go straight. But light is slower in the glass than outside. When it hits the wall at a flat angle, above the critical angle, it can\u2019t get out, and all of it bounces back into the glass. This happens again and again, so the light follows the fiber around the bend. Only in a very tight bend does it hit the wall too directly, and then a part gets out.', points: ['Between two bounces, the light goes straight.', 'It hits the wall above the critical angle, so all of it bounces back.', 'It works because light is slower inside the glass than outside.'] }
    ]
  });
})();
