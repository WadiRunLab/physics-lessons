/* The finale: guide the light through three rooms to a door. Two mirrors, a tank of water, a block that traps light, and a lens. Then the story of the unit and six mixed problems. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u9, TAU = D.TAU, RAD = Math.PI / 180, BEAM = [255, 238, 196], CY = [120, 235, 255];

  /* ---------- the rooms ---------- one unit is one meter, every room is 3.6 m high and at least 6.4 m wide (e = extra width on each side), so all angles are the same on every screen */
  const plan = (w, h) => { const k = Math.min((w - 8) / 6.4, (h - 8) / 3.6), x = (w - 6.4 * k) / 2, y = (h - 3.6 * k) / 2; return { k, sm: w < 600, e: x / k, X: q => x + q * k, Y: q => y + q * k, at: (a, b) => [x + a * k, y + b * k] }; };
  /* stones: 'floor' = seen from above, 'wall' = seen from the side */
  const stones = (g, w, h, R, kind) => {
    const x = 0, y = 0, W = w, H = h, r = L.rng(kind === 'floor' ? 4 : 11); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = D.fade(g, 0, y, 0, y + H, kind === 'floor' ? ['#221f2c', '#1a1823'] : ['#1b1924', '#262230']); g.fillRect(x, y, W, H); const s = .6 * R.k, b = kind === 'floor' ? s : s * .56;
    for (let j = 0; j * b < H; j++) for (let i = -1; i * s < W; i++) { const q = i * s + (kind !== 'floor' && j % 2 ? s / 2 : 0); g.fillStyle = 'rgba(' + (r() < .5 ? '255,240,255' : '0,0,0') + ',' + (.05 * r()) + ')'; g.fillRect(x + q + 1, y + j * b + 1, s - 2, b - 2); } g.restore(); D.box(g, x + 1.5, y + 1.5, W - 3, H - 3, 2, 'rgba(0,0,0,0)', '#5d5670', 3);
  };
  /* a crystal that lights up when enough light falls on it: on = 0 to 1 */
  const gem = (g, x, y, r, on) => { if (on > .01) { U.halo(g, x, y, r * 5.5, CY, .75 * on); U.halo(g, x, y, r * 2.4, [255, 255, 255], .5 * on); } const p = k => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; g.lineTo(x + Math.cos(a) * r * k * .82, y + Math.sin(a) * r * k); } g.closePath(); }; p(1); g.fillStyle = D.fade(g, x - r, y - r, x + r, y + r, on > .5 ? ['#ffffff', '#8df0ff', '#2fa9d0'] : ['#5f7f92', '#2f4656', '#1a2833']); g.fill(); g.strokeStyle = on > .5 ? '#e9fcff' : '#8fb0c2'; g.lineWidth = 1.6; g.stroke(); p(.46); g.strokeStyle = on > .5 ? 'rgba(255,255,255,.9)' : 'rgba(190,225,240,.45)'; g.lineWidth = 1.1; g.stroke(); };
  /* a part of a way, from its start to the length l */
  const upTo = (pts, l) => { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], q = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l <= 0) break; out.push(l >= q ? b : [a[0] + (b[0] - a[0]) * l / q, a[1] + (b[1] - a[1]) * l / q]); l -= q; } return out; }, long = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
  const typed = (k, name, max, unit, o) => ({ k, name, min: 0, max, step: .1, jump: 1, def: 0, unit, dec: 1, typed: true, ...o });

  /* ---------- room 1 ---------- the wall, two mirrors that turn (angles of the mirror to the first beam) and the sensor */
  const M = [[1.9, 2.95], [1.9 + 2.25 / Math.tan(50 * RAD), .7]], S1 = [M[1][0] + 2.25 / Math.tan(60 * RAD), 2.95], WALL = [3.05, 1.75, .16, 1.85];
  const way1 = (a, b, e = 0, d = 0) => {
    const seg = (x1, y1, x2, y2, id) => [x1, y1, x2, y2, id], mir = (i, t) => { const [x, y] = M[i], c = Math.cos(t * RAD) * .34, s = Math.sin(t * RAD) * .34; return seg(x - c, y + s, x + c, y - s, 'm' + (i + 1)); }, [wx, wy, ww, wh] = WALL, list = [mir(0, a), mir(1, b), seg(wx, wy, wx, wy + wh, 'wall'), seg(wx, wy, wx + ww, wy, 'wall'), seg(wx + ww, wy, wx + ww, wy + wh, 'wall'), seg(-e, -d, 6.4 + e, -d, 'room'), seg(6.4 + e, -d, 6.4 + e, 3.6 + d, 'room'), seg(6.4 + e, 3.6 + d, -e, 3.6 + d, 'room'), seg(-e, 3.6 + d, -e, -d, 'room'), seg(.615, 2.88, .615, 3.02, 'lamp'), seg(.12, 2.88, .615, 2.88, 'lamp'), seg(.12, 3.02, .615, 3.02, 'lamp')];
    let p = [.62, 2.95], u = [1, 0]; const pts = [p], met = []; for (let n = 0; n < 6; n++) {
      let t = 99, hit = null; list.forEach(q => { const ex = q[2] - q[0], ey = q[3] - q[1], d = u[0] * ey - u[1] * ex; if (Math.abs(d) < 1e-9) return; const s = ((q[0] - p[0]) * ey - (q[1] - p[1]) * ex) / d, m = ((q[0] - p[0]) * u[1] - (q[1] - p[1]) * u[0]) / d; if (s > 1e-4 && s < t && m >= 0 && m <= 1) { t = s; hit = q; } });
      const g = (S1[0] - p[0]) * u[0] + (S1[1] - p[1]) * u[1], far = Math.abs((S1[0] - p[0]) * u[1] - (S1[1] - p[1]) * u[0]); if (g > 0 && g < t && far < .19) { pts.push([p[0] + u[0] * g, p[1] + u[1] * g]); return { pts, met, end: 'gem' }; }
      const was = u; p = [p[0] + u[0] * t, p[1] + u[1] * t]; pts.push(p); if (hit[4][0] !== 'm') return { pts, met, end: hit[4] }; const l = Math.hypot(hit[2] - hit[0], hit[3] - hit[1]), tx = (hit[2] - hit[0]) / l, ty = (hit[3] - hit[1]) / l, c = u[0] * tx + u[1] * ty; u = [2 * c * tx - u[0], 2 * c * ty - u[1]]; met.push({ m: hit[4], at: p, was, u });
    } return { pts, met, end: 'room' };
  };
  const mirror = (g, x, y, l, t, sm, dir) => { const c = Math.cos(t * RAD), s = -Math.sin(t * RAD); D.dot(g, x, y, 8, '#4a4660'); D.line(g, x - c * l, y - s * l, x + c * l, y + s * l, '#565b74', 8); D.line(g, x - c * l, y - s * l, x + c * l, y + s * l, '#e6f3ff', 3.4); D.handle(g, x + dir * c * (l + 13), y + dir * s * (l + 13), 'xy', { r: sm ? 9 : 10 }); };
  L.sims.room1 = lab => {
    let P = null, off = null, on = 0; const way = () => way1(lab.v.a, lab.v.b), sees = w => w.met.length && w.met[0].m === 'm1' && w.met[1] && w.met[1].m === 'm2', done = () => !!lab.memo.t.out;
    return {
      controls: [{ k: 'a', name: 'Mirror 1', min: 0, max: 90, step: 1, jump: 1, def: 72, unit: '\u00b0' }, { k: 'b', name: 'Mirror 2', min: -45, max: 45, step: 1, jump: 1, def: 28, show: v => (v < 0 ? '\u2212' : '') + Math.abs(v) + '\u00b0' }],
      meters: [{ name: 'The light turns by', val: () => { const m = way().met[0]; return m && m.m === 'm1' ? L.fix(2 * lab.v.a, 0) + '\u00b0 at mirror 1' : '\u2013'; } }, { name: 'The light ends at', val: () => { const w = way(); return w.end === 'gem' ? 'the sensor' : w.end === 'wall' ? 'the middle wall' : w.end === 'lamp' ? 'the lamp' : 'the outer wall'; } }],
      tasks: [
        { id: 'one', ask: 'The light has to turn by 50\u00b0 to reach mirror 2. How far must mirror 1 be turned? Think first, then set it.', hint: 'At 0\u00b0 the mirror lies along the beam and turns nothing. From stop 2 you know: when a mirror turns by 10\u00b0, the light turns by 20\u00b0.', when: () => sees(way()), say: 'Mirror 1 stands at about 25\u00b0, half of 50\u00b0. The light leaves it at the same angle at which it comes.' },
        { id: 'out', ask: 'Now turn mirror 2 so that the light hits the sensor.', when: () => way().end === 'gem', say: 'Sensor on. It switches on the lamp in room 2.' }],
      height: w => w < 600 ? 236 : 360,
      describe: () => { const w = way(); return 'A room from above. A beam of light comes from the left. Mirror 1 is turned by ' + lab.v.a + ' degrees, mirror 2 by ' + lab.v.b + ' degrees. A wall blocks the direct path to the sensor. ' + (w.end === 'gem' ? 'The light goes over both mirrors to the sensor.' : sees(w) ? 'The light reaches mirror 2, but not the sensor.' : 'The light does not reach mirror 2.'); },
      grab(x, y, w, h, r) { if (!P) return null; const d = M.map(m => Math.hypot(x - P.X(m[0]), y - P.Y(m[1]))), i = d[0] < d[1] ? 0 : 1; return d[i] < .34 * P.k + 24 + r * .6 ? i : null; },
      drag(i, x, y) { const k = 'ab'[i], n = Math.atan2(P.Y(M[i][1]) - y, x - P.X(M[i][0])) / RAD; if (off === null) off = n - lab.v[k]; const d = ((n - off - lab.v[k] + 630) % 180) - 90, v = Math.round(U.lim(lab.v[k] + d, i ? -45 : 0, i ? 45 : 90)); if (v !== lab.v[k]) { lab.set(k, v, true); } },
      drop() { off = null; },
      tick(dt) { const to = way().end === 'gem' ? 1 : 0; if (Math.abs(to - on) < .01) { on = to; return false; } on += (to - on) * Math.min(1, dt * 6); return true; },
      draw(g, w, h) {
        const R = P = plan(w, h), { X, Y, k, sm } = R, W = way1(lab.v.a, lab.v.b, R.e - 3 / k, Y(0) / k - 3 / k), q = p => [X(p[0]), Y(p[1])]; stones(g, w, h, R, 'floor'); D.box(g, X(WALL[0]), Y(WALL[1]), WALL[2] * k, WALL[3] * k, 2, D.fade(g, X(WALL[0]), 0, X(WALL[0] + WALL[2]), 0, ['#8a829c', '#544d66']), '#a49cb8', 1.2);
        if (!lab.memo.t.one) { const [x, y] = q(M[0]), t = q(M[1]); D.line(g, x, y, x + .95 * k, y, 'rgba(255,211,107,.55)', 1.4, [5, 5]); D.line(g, x, y, ...t, 'rgba(255,211,107,.55)', 1.4, [5, 5]); U.arc(g, x, y, .62 * k, -50 * RAD, 0, '#ffd36b', '50\u00b0', { out: sm ? 14 : 20 }); }
        else if (!done()) D.line(g, ...q(M[1]), ...q(S1), 'rgba(255,211,107,.4)', 1.4, [5, 5]);
        U.ray(g, W.pts.map(q), { c: BEAM, w: sm ? 2.2 : 2.8 }); W.pts.slice(1).forEach((p, i) => { const a = W.pts[i]; if (Math.hypot(p[0] - a[0], p[1] - a[1]) > .7) U.tip(g, ...q(a), ...q(p), '#fff6df', .5, sm ? 8 : 10); });
        /* the equal angles at the mirrors, measured from the normal */
        W.met.slice(0, 2).forEach(m => { const [x, y] = q(m.at), a1 = Math.atan2(-m.was[1], -m.was[0]), a2 = Math.atan2(m.u[1], m.u[0]); let d = a2 - a1; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const n = a1 + d / 2, r = .4 * k; if (Math.abs(d) < .12 || Math.abs(d) > 3.05) return; D.line(g, x, y, x + Math.cos(n) * r * 1.5, y + Math.sin(n) * r * 1.5, 'rgba(255,255,255,.6)', 1.2, [4, 3]); U.arc(g, x, y, r, a1, n, '#9fe0ff', '', { w: 1.6 }); U.arc(g, x, y, r * .88, n, a1 + d, '#9fe0ff', '', { w: 1.6 }); if (!sm && Math.abs(d) > .7) [a1 + d * .25, a1 + d * .75].forEach(t => D.text(g, L.fix(Math.abs(d) / 2 / RAD, 0) + '\u00b0', x + Math.cos(t) * (r + 17), y + Math.sin(t) * (r + 17), { a: 'center', s: 13, c: '#9fe0ff', halo: '#15131d' })); });
        mirror(g, ...q(M[0]), .34 * k, lab.v.a, sm, 1); mirror(g, ...q(M[1]), .34 * k, lab.v.b, sm, 1); gem(g, ...q(S1), .17 * k, on); U.laser(g, X(.62), Y(2.95), 0, { l: .5 * k });
        const T = (t, x, y, o) => D.text(g, t, X(x), Y(y), { a: 'center', s: 13, halo: '#15131d', ...o }); T('mirror 1', 1.9, 3.36); T('mirror 2', M[1][0] - .1, .28); T('sensor', S1[0] + .1, 3.36); T('wall', 3.32, 2.7, { s: 12.5, a: 'left' }); if (!sm) T('seen from above', 6.1 + R.e, 3.36, { s: 12.5, a: 'right' });
      }
    };
  };

  /* ---------- room 2 ---------- the sensor lies in the water, 32 degrees from the normal */
  const TOP2 = 1.75, P2 = [2.9, TOP2], DEEP = 1.5, WANT = 32, NW = 1.33, S2 = [P2[0] + DEEP * Math.tan(WANT * RAD), TOP2 + DEEP], RAIL = 1.14;
  L.sims.room2 = lab => {
    let l = 0, sent = null, run = false, off = null, on = lab.memo.t && lab.memo.t.sink ? 1 : 0; const inside = a => U.after(1, NW, a), lamp = a => [P2[0] - Math.sin(a * RAD) * RAIL, P2[1] - Math.cos(a * RAD) * RAIL], path = a => { const b = inside(a) * RAD; return [lamp(a), P2, [P2[0] + Math.tan(b) * DEEP, TOP2 + DEEP]]; };
    const judge = () => {
      const b = inside(sent), cm = Math.round(DEEP * (Math.tan(b * RAD) - Math.tan(WANT * RAD)) * 100), near = (x, e) => Math.abs(sent - x) <= (e || .35); if (Math.abs(b - WANT) <= .45) { lab.note('Right on the sensor.', 'ok'); return lab.hit('sink'); }
      if (near(WANT, .06)) lab.hit('try'); lab.note(near(WANT) ? 'That is the angle in the water. The light bends at the surface, so it lands ' + -cm + ' cm short of the sensor.' : near(U.after(1, NW, WANT)) || near(WANT / NW) ? 'You divided by 1.33. In the air the angle is bigger than in the water, not smaller.' : near(WANT * NW) ? 'Close. You multiplied the angle by 1.33. Multiply the sine of the angle, then find the angle that belongs to it.' : cm < 0 ? 'Too steep. The light lands ' + -cm + ' cm short of the sensor.' : 'Too flat. The light lands ' + cm + ' cm behind the sensor.', 'no');
    };
    return {
      controls: [typed('a', 'Angle in the air', 85, '\u00b0', { def: 15 }), { k: 'go', type: 'button', name: 'Send the light', main: true, press() { sent = lab.v.a; l = 0; run = true; lab.note(''); if (L.calm()) l = 9; } }],
      change(k, hand) { if (k === 'a' && hand) { sent = null; run = false; if (!lab.memo.t.sink) on = 0; } },
      grab(x, y, w, h, r) { const R = plan(w, h), a = lab.v.a * RAD, q = RAIL + .2; return Math.hypot(x - R.X(P2[0] - Math.sin(a) * q), y - R.Y(P2[1] - Math.cos(a) * q)) < .34 * R.k + r ? 'lamp' : null; },
      drag(_, x, y, w, h) { const R = plan(w, h), n = Math.atan2(R.X(P2[0]) - x, R.Y(P2[1]) - y) / RAD; if (off === null) off = n - lab.v.a; const v = U.lim(Math.round((n - off) * 2) / 2, 0, 85); if (v !== lab.v.a) lab.set('a', v, true); },
      drop() { off = null; },
      tasks: [
        { id: 'try', ask: 'To reach the sensor, the light has to run at 32.0\u00b0 in the water. Send it at 32.0\u00b0 and see where it lands.', say: () => 'Too short, by ' + Math.round(DEEP * (Math.tan(WANT * RAD) - Math.tan(inside(WANT) * RAD)) * 100) + ' cm. At the surface the light bends toward the normal, so it runs too steeply in the water.' },
        { id: 'sink', ask: 'Now work out the right angle in the air. Type it in and send the light.', hint: '1.00 \u00b7 sin(angle in the air) = 1.33 \u00b7 sin 32.0\u00b0', say: 'Sensor on. 1.33 \u00d7 sin 32.0\u00b0 = 0.705, and that is the sine of 44.8\u00b0. The lamp in room 3 lights up.' }],
      height: w => w < 600 ? 236 : 360,
      describe: () => 'A tank of water from the side. A lamp on a round rail shines on one point of the surface, ' + lab.v.a + ' degrees from the normal. A sensor lies at the bottom, 32 degrees from the normal in the water. ' + (sent == null ? 'The lamp is off.' : 'The light runs at ' + L.fix(inside(sent), 1) + ' degrees in the water.'),
      tick(dt) { let live = false; if (run) { const w = path(sent), all = long(w); l += dt * 2.6; live = true; if (l >= all) { l = all; run = false; judge(); } } const to = lab.memo.t.sink ? 1 : 0; if (Math.abs(to - on) > .01) { on += (to - on) * Math.min(1, dt * 4); live = true; } else on = to; return live; },
      draw(g, w, h) {
        const R = plan(w, h), { X, Y, k, sm } = R, q = p => [X(p[0]), Y(p[1])], a = lab.v.a, [px, py] = q(P2); stones(g, w, h, R, 'wall');
        /* the tank */
        const x0 = X(1), x1 = X(5.4), yb = Y(TOP2 + DEEP + .1); g.fillStyle = D.fade(g, 0, py, 0, yb, ['rgba(40,140,200,.5)', 'rgba(16,60,120,.62)']); g.fillRect(x0, py, x1 - x0, yb - py); D.line(g, x0, py, x1, py, 'rgba(190,235,255,.85)', 1.8); D.path(g, [[x0, Y(TOP2 - .28)], [x0, yb], [x1, yb], [x1, Y(TOP2 - .28)]], '#b9d4e6', 3); D.box(g, 3, yb + 1, w - 6, h - yb - 4, 1, '#3a3548');
        /* rail, normal, the way that the light has to take in the water */
        g.beginPath(); g.arc(px, py, RAIL * k, Math.PI, Math.PI * 1.5); g.strokeStyle = '#6b6680'; g.lineWidth = 4; g.stroke(); D.line(g, px, py - 1.3 * k, px, yb, 'rgba(255,255,255,.55)', 1.2, [6, 5]); if (!lab.memo.t.sink) { D.line(g, px, py, ...q(S2), 'rgba(255,211,107,.55)', 1.4, [5, 5]); U.arc(g, px, py, .72 * k, Math.PI / 2 - WANT * RAD, Math.PI / 2, '#ffd36b', ''); D.text(g, '32.0\u00b0', px + .72 * k * Math.sin(WANT * RAD) + 7, py + .72 * k * Math.cos(WANT * RAD) - 4, { s: 13.5, b: 700, c: '#ffd36b', halo: '#143a5c' }); }
        const from = lamp(a), dir = Math.atan2(P2[1] - from[1], P2[0] - from[0]); if (sent != null) { const p = upTo(path(sent), l), z = p.map(q); U.ray(g, z.slice(0, 2), { c: BEAM, w: sm ? 2.2 : 2.8 }); if (z.length > 2) U.ray(g, z.slice(1), { c: BEAM, w: sm ? 2.2 : 2.8 }); if (l >= long(path(sent)) - .01 && !lab.memo.t.sink) U.halo(g, ...z[z.length - 1], .3 * k, BEAM, .7); } else D.line(g, X(from[0]), Y(from[1]), px, py, 'rgba(255,238,196,.22)', 1.2, [2, 5]);
        if (a > 4) U.arc(g, px, py, .56 * k, Math.PI * 1.5 - a * RAD, Math.PI * 1.5, '#9fe0ff', '', { w: 1.8 }); D.text(g, L.fix(a, 1) + '\u00b0', px + 7, py - .72 * k, { s: 13.5, b: 700, c: '#9fe0ff', halo: '#1b1924' }); gem(g, ...q(S2), .15 * k, on); U.laser(g, X(from[0]), Y(from[1]), dir, { l: .5 * k }); { const t = (a + (a > 66 ? -17 : 17)) * RAD; D.handle(g, X(P2[0] - Math.sin(t) * RAIL), Y(P2[1] - Math.cos(t) * RAIL), 'xy', { r: sm ? 9 : 10 }); }
        const T = (t, x, y, o) => D.text(g, t, X(x), Y(y), { s: 13, halo: '#1b1924', ...o }); T(sm ? 'air, 1.00' : 'air, n = 1.00', 5.3, TOP2 - .2, { a: 'right' }); T(sm ? 'water, 1.33' : 'water, n = 1.33', 5.3, TOP2 + .22, { a: 'right', halo: '#12405f' }); T('sensor', S2[0] + .26, S2[1] - .02, { halo: '#12304f' }); if (!sm) T('normal', P2[0] + .08, .52, { s: 12.5 });
      }
    };
  };

  /* ---------- room 3 ---------- a right-angled block. The light meets its slanted side at 45 degrees from the normal */
  const BLOCK = { ice: ['Ice', 1.31, [205, 232, 255]], water: ['Water', 1.33, [70, 165, 235]], plexi: ['Plexiglass', 1.51, [180, 215, 200]] }, B3 = [[2.6, .3], [2.6, 2.5], [4.8, 2.5]], Y3 = 1.4, HIT = [2.6 + Y3 - .3, Y3], S3 = [HIT[0], 3.2], edge = n => U.asin(1 / n), part = n => { const f = 1 - Math.pow((n - 1) / (n + 1), 2); return U.back(n, 1, 45) * f * f; };
  L.sims.room3 = lab => {
    let l = 0, sent = null, run = false, on = lab.memo.t && lab.memo.t.corner ? 1 : 0; const path = [[.62, Y3], HIT, S3], ALL = long(path) + 1.4, n = m => BLOCK[m][1];
    const judge = () => { const f = part(n(sent)); if (sent === 'ice') lab.hit('ice'); if (sent === 'plexi') { lab.note('At the slanted side nothing gets out. The missing ' + L.fix(100 - f * 100, 0) + '% bounces off where the light enters and leaves the block.', 'ok'); return lab.hit('corner'); } lab.note('Your critical angle is right. But the light comes in at 45\u00b0, and that is less. Most of it gets out, and only ' + L.fix(f * 100, 0) + '% gets to the sensor.', 'no'); };
    return {
      controls: [{ k: 'm', type: 'pick', name: 'Block', def: 'ice', options: Object.keys(BLOCK).map(q => [q, BLOCK[q][0]]) }, typed('c', 'Its critical angle', 90, '\u00b0'),
        { k: 'go', type: 'button', name: 'Send the light', main: true, press() { const c = lab.v.c, right = edge(n(lab.v.m)); sent = null; run = false; if (Math.abs(c - right) > .55) return lab.note(!c ? 'First work out the critical angle of this block and type it in.' : Math.abs(c - 1 / n(lab.v.m)) < .06 ? 'That is the sine of the angle. Find the angle that belongs to it.' : Math.abs(c - 90 + right) < .4 ? 'That is the angle from the surface. Angles of light count from the normal.' : 'Check the critical angle again: its sine is 1 \u00f7 *n*.', 'no'); lab.note(''); sent = lab.v.m; l = L.calm() ? 9 : 0; run = true; } }],
      change(k, hand) { if (hand) { sent = null; run = false; if (k === 'm') lab.set('c', 0); } },
      meters: [{ name: 'Light at the sensor', val: () => sent && !run ? L.fix(part(n(sent)) * 100, 0) + '%' : '\u2013' }, { name: 'Angle at the slanted side', val: () => '45.0\u00b0' }],
      tasks: [
        { id: 'ice', ask: 'Start with the block of ice. Work out its critical angle, type it in and send the light.', hint: 'sin(critical angle) = 1.00 \u00f7 1.31', say: () => 'Its critical angle is 49.8\u00b0. The light comes in at 45\u00b0, and that is less. So most of it gets out, and only ' + L.fix(part(1.31) * 100, 0) + '% gets to the sensor.' },
        { id: 'corner', ask: 'Which block sends almost all the light down to the sensor? Do the same with it.', hint: 'The light is trapped only if 45\u00b0 is more than the critical angle.', say: 'Sensor on. The critical angle of plexiglass is 41.5\u00b0, so light at 45\u00b0 is trapped. Only the door is left.' }],
      height: w => w < 600 ? 236 : 360,
      describe: () => 'A room from the side. A beam goes flat into a triangular block of ' + BLOCK[lab.v.m][0].toLowerCase() + ' with n = ' + n(lab.v.m) + ' and meets its slanted side at 45 degrees. The sensor is straight below. ' + (sent ? (sent === 'plexi' ? 'All the light turns down to the sensor.' : 'Most of the light gets out through the slanted side.') : 'The lamp is off.'),
      tick(dt) { let live = false; if (run) { l += dt * 2.8; live = true; if (l >= ALL) { l = ALL; run = false; judge(); } } const to = lab.memo.t.corner ? 1 : sent && !run ? part(n(sent)) * .8 : 0; if (Math.abs(to - on) > .01) { on += (to - on) * Math.min(1, dt * 4); live = true; } else on = to; return live; },
      draw(g, w, h) {
        const R = plan(w, h), { X, Y, k, sm } = R, q = p => [X(p[0]), Y(p[1])], m = lab.v.m, [name, nn, c] = BLOCK[m], out = b => { b.beginPath(); B3.forEach((p, i) => i ? b.lineTo(...q(p)) : b.moveTo(...q(p))); b.closePath(); }; stones(g, w, h, R, 'wall'); D.box(g, X(2.48), Y(2.5), 2.44 * k, .1 * k, 1, '#4a4459'); D.box(g, X(HIT[0] - .16), Y(2.5) - 1, .32 * k, .1 * k + 2, 0, '#14121a');
        U.glass(g, out, c, X(2.6), Y(2.5), X(4.8), Y(.3), { a: 1.1 }); const N = [Math.SQRT1_2, -Math.SQRT1_2], [hx, hy] = q(HIT); D.line(g, hx - N[0] * .75 * k, hy - N[1] * .75 * k, hx + N[0] * .8 * k, hy + N[1] * .8 * k, 'rgba(255,255,255,.55)', 1.2, [5, 4]);
        if (sent) { const f = part(n(sent)), p = upTo(path, l), a = U.after(n(sent), 1, 45), first = long(path.slice(0, 2)); U.ray(g, p.slice(0, 2).map(q), { c: BEAM, w: sm ? 2.2 : 2.8 }); if (p.length > 2) U.ray(g, p.slice(1).map(q), { c: BEAM, w: sm ? 2.2 : 2.8, a: U.seen(f) }); if (a !== null && l > first) { const t = a * RAD, d = [(Math.cos(t) + Math.sin(t)) * Math.SQRT1_2, (Math.sin(t) - Math.cos(t)) * Math.SQRT1_2], r = (l - first) / (ALL - first) * Math.min((6.4 + R.e - 3 / k - HIT[0]) / d[0], (3.6 - HIT[1]) / Math.max(.01, d[1])); U.ray(g, [HIT, [HIT[0] + d[0] * r, HIT[1] + d[1] * r]].map(q), { c: BEAM, w: sm ? 2.2 : 2.8, a: U.seen(1 - f) }); } } else D.line(g, X(.62), Y(Y3), hx, hy, 'rgba(255,238,196,.22)', 1.2, [2, 5]);
        U.arc(g, hx, hy, .46 * k, 135 * RAD, 180 * RAD, '#ffd36b', '45\u00b0', { out: sm ? 14 : 18 }); gem(g, ...q(S3), .16 * k, on); U.laser(g, X(.62), Y(Y3), 0, { l: .5 * k }); const T = (t, x, y, o) => D.text(g, t, X(x), Y(y), { s: 13, halo: '#1b1924', ...o }); T('sensor', S3[0] + .28, S3[1]); T(name + (sm ? '' : ', n = ' + L.fix(nn, 2)), HIT[0] + .74, Y3 - (sm ? .62 : .36), { c: '#fff', b: 600 }); if (sm) T('n = ' + L.fix(nn, 2), HIT[0] + .74, Y3 - .3, { c: '#fff', b: 600 }); T('normal', HIT[0] + (sm ? .5 : .6), Y3 - (sm ? .98 : .76), { s: 12.5 });
      }
    };
  };

  /* ---------- the door ---------- a hole in the shape of a key, a lens with f = 20 cm, and the image of the key on the lock */
  const KEY = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = .16; g.beginPath(); g.arc(0, -.62, .27, 0, TAU); g.stroke(); g.beginPath(); g.rect(-.075, -.36, .15, 1.28); g.rect(.05, .6, .32, .13); g.rect(.05, .8, .24, .13); g.fill(); g.restore(); };
  /* The morning outside: hills, a low Sun, and a calm lake that shows both once more upside down, like every mirror */
  const morning = (g, w, h) => {
    const hy = h * .6, sx = w * .53, sy = hy - h * .235, r = L.rng(8), wave = (u, k) => Math.sin(u * 5.1 + k * 2.4) * .5 + Math.sin(u * 11.7 + k * 5.2) * .27 + Math.sin(u * 27 + k) * .1, TREES = Array.from({ length: 46 }, (_, i) => { const u = i < 25 ? r() ** 1.5 * .34 : 1 - r() ** 1.5 * .27; return [u, .025 + .05 * r()]; });
    const land = () => {
      g.fillStyle = D.fade(g, 0, 0, 0, hy, ['#2b4a80', '#6f7fae', '#d9a3a0', '#ffc98a', '#ffe7b0']); g.fillRect(0, 0, w, hy + 1); U.halo(g, sx, sy, h * .62, [255, 196, 110], .62); U.halo(g, sx, sy, h * .2, [255, 236, 180], .8); D.dot(g, sx, sy, h * .058, '#fffbe8');
      [['#a58ea6', .2, .075], ['#6f6c94', .115, .06], ['#40486f', .05, .032]].forEach(([c, a, b], k) => { g.beginPath(); g.moveTo(0, hy + 1); for (let i = 0; i <= 90; i++) { const u = i / 90, side = Math.abs(u - .53) * 1.5; g.lineTo(u * w, hy - h * Math.max(.004, a * (.35 + side) + b * wave(u, k))); } g.lineTo(w, hy + 1); g.closePath(); g.fillStyle = D.fade(g, 0, hy - h * .3, 0, hy, [c, k < 2 ? '#d9a694' : '#4d4f72']); g.fill(); });
      TREES.forEach(([u, t]) => { const x = u * w, H = h * t * (1.25 - Math.abs(u - .5)), b = H * .2; g.beginPath(); g.moveTo(x, hy - H); g.lineTo(x + b, hy); g.lineTo(x - b, hy); g.closePath(); g.fillStyle = '#1f2947'; g.fill(); }); D.box(g, 0, hy - h * .006, w, h * .008, 0, '#1f2947');
    };
    land(); g.save(); g.beginPath(); g.rect(0, hy, w, h - hy); g.clip(); g.translate(0, 2 * hy); g.scale(1, -1); land(); g.restore(); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = D.fade(g, 0, hy, 0, h, ['#e0d4e2', '#a596bd', '#5c5a90']); g.fillRect(0, hy, w, h - hy); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 190; i++) { const u = r(), y = hy + (h - hy) * (.015 + .985 * u ** 1.25), v = (y - hy) / (h - hy), q = (r() + r() + r()) / 1.5 - 1, l = h * (.006 + .034 * v) * (.5 + r()); g.beginPath(); g.ellipse(sx + q * h * (.05 + .17 * v), y, l, Math.max(.5, l * .1), 0, 0, TAU); g.fillStyle = 'rgba(255,226,160,' + (.85 - .5 * v) * (1 - .75 * Math.abs(q)) + ')'; g.fill(); } g.restore();
  };
  /* two leaves with iron bands; open = 0 to 1 */
  const leaves = (g, x, y, w, h, open) => { const lw = w / 2 * (1 - .86 * open); [0, 1].forEach(s => { const a = s ? x + w - lw : x; g.save(); g.beginPath(); g.rect(a, y, lw, h); g.clip(); g.fillStyle = D.fade(g, a, 0, a + lw, 0, s ? ['#6a4a34', '#4b3222', '#2c1c13'] : ['#2c1c13', '#4b3222', '#6a4a34']); g.fillRect(a, y, lw, h); for (let i = 1; i < 4; i++) D.line(g, a + lw * i / 4, y, a + lw * i / 4, y + h, 'rgba(0,0,0,.4)', 1.4); [.16, .84].forEach(q => { g.fillStyle = D.fade(g, 0, y + h * q - h * .03, 0, y + h * q + h * .03, ['#8b90a4', '#3b3f50']); g.fillRect(a, y + h * q - h * .03, lw, h * .06); for (let i = 0; i < 4; i++) D.dot(g, a + lw * (i + .5) / 4, y + h * q, Math.max(1.4, h * .009), '#c9cede'); }); g.restore(); D.box(g, a, y, lw, h, 0, 'rgba(0,0,0,0)', '#1a110b', 1.6); }); };
  L.sims.door = lab => {
    const FOC = 20, OBJ = 30, WIDE = 9; let sent = lab.memo.t && lab.memo.t.key ? 60 : null, light = sent ? 1 : 0, open = sent ? 1 : 0, was = '', pic = null, out = null, off = null; const near = (a, b, e) => Math.abs(a - b) <= (e || .3);
    /* where things stand on the bench, in pixels */
    const bench = (w, h) => { const sm = w < 600, bw = sm ? w : w * .56, by = sm ? h * .19 : h * .47, k = (bw - 40) / 136, R = sm ? h * .125 : h * .17, xl = 26 + OBJ * k; return { bw, by, k, R, x0: 26, xl, xd: xl + lab.v.s * k, rail: by + R + (sm ? 11 : 26) }; }, shut = () => { lab.enable('s', false); lab.enable('go', false); };
    const judge = () => { const s = sent; if (near(s, 60, 1.2)) { lab.note('Sharp. The lock turns.', 'ok'); lab.memo.t.look = 1; return lab.hit('key'); } lab.hit('look'); lab.note(near(s, 10) ? 'You subtracted the distances. First divide 1 by each of them, then subtract.' : near(s, 12) ? 'You added 1/*f* and 1/*d*_{o}. Subtract them.' : near(s, 50) ? 'You added the distances. First divide 1 by each of them, then subtract.' : s < 60 ? 'Blurry. The light would only meet behind the door.' : 'Blurry. The light meets in front of the door and spreads again.', 'no'); };
    return {
      controls: [typed('s', 'Lens to door', 100, 'cm', { def: 20, step: .5, min: 5 }), { k: 'go', type: 'button', name: 'Open the shutter', main: true, press() { if (open >= 1) return; sent = lab.v.s; light = L.calm() ? 1 : 0; lab.note(''); if (L.calm()) judge(); } }],
      change(k, hand) { if (k === 's' && hand && !lab.memo.t.key) { sent = null; light = 0; } },
      tasks: [
        { id: 'look', ask: 'Open the shutter and look at the lock.', say: 'The key is blurry, so the lock stays shut. The door is not at the right distance from the lens.' },
        { id: 'key', ask: 'At which distance is the key sharp? Work it out, type it in and open the shutter again.', hint: '1/*d*_{i} = 1/20.0 \u2212 1/30.0', say: 'The door opens. The light bounced, bent, was trapped and made an image, and you guided it all the way.' }],
      height: w => w < 600 ? 300 : 360,
      describe: () => open > .5 ? 'The door is open. Behind it the Sun rises over a lake.' : 'A lamp shines through a hole in the shape of a key. A lens with a focal length of 20 centimeters stands 30 centimeters behind it, the door ' + lab.v.s + ' centimeters behind the lens. ' + (sent == null ? 'The shutter is closed.' : near(sent, 60, 1.2) ? 'A sharp key of light falls on the lock.' : 'A blurry patch of light falls on the lock.'),
      tick(dt) { let live = false; if (sent != null && light < 1) { light = Math.min(1, light + dt * 1.6); live = true; if (light >= 1) judge(); } if (lab.memo.t.key && open < 1) { open = L.calm() ? 1 : Math.min(1, open + dt / 3.2); live = true; if (open >= 1) { lab.describe(); shut(); } } return live; },
      start() { if (open >= 1) shut(); },
      grab(x, y, w, h, r) { if (open > 0) return null; const B = bench(w, h); return Math.abs(x - B.xd - 3) < 10 + r && y > B.by - B.R * 1.5 && y < B.rail + 26 ? 'door' : null; },
      drag(_, x, y, w, h) { const B = bench(w, h); if (off === null) off = x - B.xd; const v = U.lim(Math.round((x - off - B.xl) / B.k * 2) / 2, 5, 100); if (v !== lab.v.s) lab.set('s', v, true); },
      drop() { off = null; },
      draw(g, w, h) {
        const sm = w < 600, u = U.lim(open * 2.2, 0, 1), z = u * u * (3 - 2 * u), v = U.lim(open * 1.7 - .5, 0, 1), o = v * v * (3 - 2 * v), mix = (a, b) => a + (b - a) * z; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#17151f', '#221f2b']); g.fillRect(0, 0, w, h);
        /* the bench from the side */
        const s = lab.v.s, { bw, by, k, R, x0, xl, xd, rail } = bench(w, h), ky = R / (WIDE / 2), lit = sent != null ? light : 0;
        if (z < 1) {
          g.save(); g.globalAlpha = 1 - z; D.box(g, 10, rail, bw - 20, 5, 2, '#555b73'); [x0, xl].forEach(x => D.line(g, x, by + R * .8, x, rail, '#5b617a', 3)); D.box(g, xd, by - R * 1.25, 6, R * 1.25 + rail - by, 1, '#7a5538', '#b08a66', 1);
          /* tip of the key: 2 cm above and below the axis */
          if (lit) { const im = x => [xl + 60 * k, by + x * 2 * ky], xe = xl + (xd - xl) * Math.min(1, lit * 1.4), cone = (y0, c) => { const p = im(y0), at = (yl, X) => by - yl * ky + (p[1] - (by - yl * ky)) * (X - xl) / (p[0] - xl); g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.moveTo(x0, by - y0 * ky); g.lineTo(xl, by - 4.5 * ky); g.lineTo(xe, at(4.5, xe)); g.lineTo(xe, at(-4.5, xe)); g.lineTo(xl, by + 4.5 * ky); g.closePath(); g.fillStyle = U.css(c, .13); g.fill(); g.restore(); [4, 0, -4].forEach(yl => U.ray(g, [[x0, by - y0 * ky], [xl, by - yl * ky], [xe, at(yl, xe)]], { c, w: 1.4, a: .8 })); }; cone(1.6, [255, 206, 110]); cone(-1.6, [150, 205, 255]); U.halo(g, x0 - 8, by, R * 1.1, BEAM, .6); }
          D.box(g, x0 - 22, by - R * .42, 14, R * .84, 3, lit ? '#fff0c8' : '#4b4f63', '#8a8fa8', 1.2); D.box(g, x0 - 3, by - R * .95, 5, R * 1.9, 1, '#8f95ad'); if (!lit) D.box(g, x0 + 4, by - R * .7, 4, R * 1.4, 1, '#6d3438', '#e79a92', 1); U.lens(g, xl, by, R, R * .16, 1.2);
          if (!open) D.handle(g, xd + 3, rail + 2.5, 'x', { r: sm ? 9 : 10 }); const dy = rail + (sm ? 20 : 24), T = (t, x, y, q) => D.text(g, t, x, y, { a: 'center', s: 13, halo: '#17151f', ...q }); T('30.0 cm', (x0 + xl) / 2, dy, { c: '#ffd36b' }); T(L.fix(s, 1) + ' cm', Math.max((xl + xd) / 2, xl + 40), dy, { c: '#9fe0ff' }); if (!sm) { T('hole in the shape of a key', x0 - 22, by - R - 43, { a: 'left' }); D.line(g, x0, by - R - 32, x0, by - R - 4, '#6b7088', 1); T('lens, f = 20.0 cm', xl + 6, by - R - 24); T('door', xd + 14, by, { a: 'left' }); } else { T('f = 20.0 cm', xl, by - R - 11, { s: 12.5 }); if (xd < w - 48) T('door', xd + 12, by, { a: 'left' }); } g.restore();
        }
        /* the door from the front; in the end it fills the picture */
        const ph = sm ? h * .53 : h * .86, pw = sm ? ph * 1.12 : Math.min(w * .36, ph * .86), qx = mix(sm ? (w - pw) / 2 : w - pw - 18, 0), qy = mix(sm ? h - ph - 6 : (h - ph) / 2 + 6, 0), qw = mix(pw, w), qh = mix(ph, h), cx = qx + qw / 2, cy = qy + qh / 2; g.save(); g.beginPath(); g.rect(qx, qy, qw, qh); g.clip(); if (o > 0) { const k = Math.min(2, window.devicePixelRatio || 1), id = w + '|' + h; if (!out || out.id !== id) { out = document.createElement('canvas'); out.id = id; out.width = w * k; out.height = h * k; const q = out.getContext('2d'); q.scale(k, k); morning(q, w, h); } g.drawImage(out, 0, 0, w, h); } leaves(g, qx, qy, qw, qh, o);
        if (o < .02) {
          const r = Math.min(qw, qh) * .36, f = r / 4.6; /* f = pixels for one cm on the lock; the key of light is 3.9 cm long there when it is sharp */ D.dot(g, cx, cy, r, D.fade(g, cx - r, cy - r, cx + r, cy + r, ['#8a7a4a', '#5a4d2c', '#2f2817'])); D.ring(g, cx, cy, r, '#c9b274', 2.4); g.save(); g.translate(cx, cy); g.rotate(Math.PI); KEY(g, 0, 0, 3.3 * f, 'rgba(0,0,0,.62)'); g.restore();
          if (lit > .4) { const id = Math.round(f * 100); if (was !== id) { was = id; pic = document.createElement('canvas'); pic.width = pic.height = 220; KEY(pic.getContext('2d'), 110, 110, 100, '#ffe9b0'); } const size = 2.2 * 1.65 * f * sent / OBJ, c = WIDE / 2 * (sent / 60 - 1); g.save(); g.globalAlpha = (lit - .4) / .6; U.soft(g, pic, cx, cy, size, size, { r: near(sent, 60, 1.2) ? 0 : c * f * .8, a: 1, hot: (60 / sent) ** 2, turned: true, fine: 9 }); g.restore(); if (near(sent, 60, 1.2)) U.halo(g, cx, cy, r * 1.5, BEAM, .35 * lit); }
        } else U.halo(g, cx, qy + qh * .5, qh * 1.1, [255, 206, 130], .55 * (1 - o)); /* the light that streams in through the gap */
        g.restore(); if (z < .02) { D.box(g, qx, qy, qw, qh, 2, 'rgba(0,0,0,0)', '#6d6680', 3); if (!sm) D.text(g, 'the door, from the front', cx, qy - 11, { a: 'center', s: 12.5, halo: '#17151f' }); }
      }
    };
  };

  L.stop({
    id: 'finale', title: 'Guide the light', why: 'Three dark rooms and a locked door. Can you bring the light all the way through?', min: 35, last: true,
    gist: 'Light goes straight on until something turns it: a mirror, the surface of water or glass, or a lens. With a few short rules you can say where it will go.',
    blocks: [
      { t: 'lab', sim: 'room1', title: 'Room 1: around the wall', intro: 'You look down on the room from above. The light of the lamp would run into the wall, but two mirrors can lead it around. Drag a mirror to turn it.', nav: 'Room 1' },
      { t: 'lab', sim: 'room2', title: 'Room 2: the sunken sensor', intro: 'The next sensor lies in a tank of water. The lamp runs on a round rail and always shines on the same point of the surface. Calculate the angle first, then send the light.', nav: 'Room 2' },
      { t: 'lab', sim: 'room3', title: 'Room 3: a corner without a mirror', intro: 'The light has to turn down by 90\u00b0, and there is no mirror. You have three clear blocks. A block turns the light only if it traps it.', nav: 'Room 3' },
      { t: 'lab', sim: 'door', title: 'The door: a key of light', intro: 'The lock opens for a sharp key of light. A lamp shines through a hole in the shape of a key. A lens with a focal length of 20.0 cm stands 30.0 cm behind the hole. It turns the key upside down, so the lock is upside down too.', nav: 'The door' },

      { t: 'text', title: 'Four rules were enough', body: [
        '<p>Every time the light had to turn, one short rule told you where it would go:</p><ul><li><b>The mirrors:</b> *\u03b8*_{r} = *\u03b8*_{i}</li><li><b>The water:</b> *n*_{1} sin *\u03b8*_{1} = *n*_{2} sin *\u03b8*_{2}</li><li><b>The clear block:</b> sin *\u03b8*_{c} = ' + L.frac('*n*_{2}', '*n*_{1}') + '</li><li><b>The lens:</b> ' + L.frac('1', '*f*') + ' = ' + L.frac('1', '*d*_{o}') + ' + ' + L.frac('1', '*d*_{i}') + '</li></ul><p>Cameras, binoculars and glass fibers are built with the same four rules.</p>'] },

      { t: 'order', title: 'Put the story together', ask: 'How do you see an apple in the sunshine? Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to happen before this.', say: 'That is this unit in five sentences.', items: [
        ['White light leaves the Sun and travels straight to an apple.', 'stop 1'],
        ['The skin of the apple absorbs a part of it and sends only the red light back.', 'stop 5'],
        ['Some of this red light gets to your eye and bends where it enters.', 'stop 3'],
        ['All the bent light from one point of the apple meets again in one point of the retina.', 'stop 6'],
        ['These points together make a small upside-down image, and your brain sees an apple.', 'stop 6']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['shadow', 'mirror', 'bend', 'trap', 'color', 'lens']) },

      { t: 'tell', ask: 'A child stands at a pool and asks: \u201cWhy does the water look so shallow?\u201d Explain it, so that nobody jumps in without knowing how deep it is.', model: 'I see the bottom because light from it comes to my eye. When this light leaves the water, it gets faster and bends away from the normal. But my brain thinks that light always travels straight. So it looks back along a straight line, and there the bottom seems to be higher than it is. The water is deeper than it looks, about one third deeper even when you look straight down.', points: ['Light from the bottom bends when it leaves the water.', 'The brain thinks that the light came straight.', 'So the bottom seems higher, and the water is deeper than it looks.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
