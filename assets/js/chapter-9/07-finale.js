/* The finale. A crane that has to stay in balance while its load moves, and a mobile with three rods. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c9;

  /* ---------- the crane ----------
     On this crane the counterweight can move. Torques around the tower, written as mass x distance (g is the same for all of them):
     counterweight 10,000 kg x c on one side; the long arm, 2,000 kg x 15.0 m = 30,000 kg m, and the load m x d on the other side.
     The tower itself can take a difference of 3,000 kg m. With more than that a safety switch stops everything. */
  const CW = 10000, ARM = 30000, BAND = 3000, HOME = 6, OUT = 12, place = (m, d) => (ARM + m * d) / CW;
  const FIRST = [[2000, 20], [2500, 24], [3000, 15], [4000, 20], [5000, 12], [3000, 25], [4500, 14]], LAST = [[4500, 20], [3600, 25], [3750, 24], [5000, 18], [4000, 22.5]], kg = m => L.fix(m, 0) + ' kg', km = v => L.fix(v, 0) + ' kg\u00b7m';

  /* a beam made of thin steel bars: two long bars with a zigzag in between */
  const truss = (g, x1, y1, x2, y2, t, n, c) => { const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, nx = -uy * t / 2, ny = ux * t / 2, p = []; for (let i = 0; i <= n; i++) { const k = i % 2 ? 1 : -1, d = l * i / n; p.push([x1 + ux * d + nx * k, y1 + uy * d + ny * k]); } D.path(g, p, D.shade(c, -.25), 1.2); [-1, 1].forEach(k => D.line(g, x1 + nx * k, y1 + ny * k, x2 + nx * k, y2 + ny * k, c, 2)); };
  /* the building site in the evening */
  const site = (g, w, h, y) => {
    g.fillStyle = D.fade(g, 0, 0, 0, y, ['#0a1130', '#27305f', '#6a4a72', '#c97f62']); g.fillRect(0, 0, w, y); const r = L.rng(33); D.stars(g, w, y * .35, w < 600 ? 18 : 40, 'crane'); let x = -10; while (x < w) { const a = 18 + r() * 34, b = y * (.08 + .2 * r()); g.fillStyle = 'rgba(24,26,58,.85)'; g.fillRect(x, y - b, a, b); for (let q = x + 4; q < x + a - 5; q += 8) for (let p = y - b + 5; p < y - 8; p += 10) if (r() < .22) { g.fillStyle = 'rgba(255,214,140,.55)'; g.fillRect(q, p, 3.4, 4.6); } x += a + 1; }
    g.fillStyle = D.fade(g, 0, y, 0, h, ['#4a3a34', '#1d1614']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#a88a78', 1.5);
  };

  L.sims.crane = lab => {
    let P = null, ph = 'ready', t = 0, x = HOME, c = 3, u = 0, z = 0, from = [0, 0], shown = 0; const T = () => lab.memo.t, job = () => !T().out ? 1 : !T().down ? 2 : !T().far ? 3 : 4 /* free play */, deal = () => lab.memo.deal = lab.memo.deal || [FIRST[Math.floor(lab.rnd() * FIRST.length)], LAST[Math.floor(lab.rnd() * LAST.length)]], load = () => job() > 2 ? deal()[1] : deal()[0], net = () => CW * c - ARM - load()[0] * x * u, busy = () => ph === 'lift' || ph === 'drive' || ph === 'lower' || ph === 'stop' || ph === 'rest', near = (a, b, e) => Math.abs(a - b) <= (e || .051);
    const lock = on => ['c', 'd', 'go', 'low'].forEach(k => lab.enable(k, on && (k === 'c' ? job() !== 3 : k === 'd' ? job() > 2 : k === 'go' ? ph === 'ready' : ph === 'there')));
    /* everything back to the beginning of the job that is still to do */
    const reset = () => { const j = job(); u = z = 0; x = HOME; c = 3; ph = j === 2 ? 'there' : 'ready'; if (j === 2) { [, x] = deal()[0]; u = z = 1; c = place(...deal()[0]); } if (lab.ctl.c) { if (j < 3) lab.set('d', deal()[0][1]); if (j === 3) { lab.set('c', OUT); if (lab.v.d === deal()[0][1]) lab.set('d', HOME); } lock(true); } };
    const why = () => { /* the usual mistakes, and what they give */
      const [m, d] = load(), v = lab.v.c; if (job() === 1) return near(v, m * d / CW) ? 'You left out the long arm. It turns the crane, too: 2,000 kg \u00d7 15.0 m = 30,000 kg\u00b7m.' : near(v, (60000 + m * d) / CW) ? 'The weight of the long arm acts at its center, 15.0 m from the tower.' : near(v, 3) ? 'That holds only the empty arm. Add the load.' : 'On paper: 10,000 kg \u00d7 *c* = 30,000 kg\u00b7m + ' + kg(m) + ' \u00d7 ' + L.fix(d, 1) + ' m.';
      if (job() === 2) return near(v, place(m, d)) ? 'The counterweight stayed where it was. But without the load, nothing on the other side holds against it.' : 'When the hook is empty, only the long arm is left on the other side: 30,000 kg\u00b7m.';
      if (job() === 4) return 'On paper: 10,000 kg \u00d7 *c* = 30,000 kg\u00b7m + ' + kg(m) + ' \u00d7 *d*.';
      return near(lab.v.d, 120000 / m, .3) ? 'You left out the long arm. It takes 30,000 kg\u00b7m of the 120,000 kg\u00b7m.' : 'The counterweight gives 120,000 kg\u00b7m, and the long arm takes 30,000 of them. How much is left for ' + kg(m) + '?';
    };
    const stop = () => { ph = 'stop'; t = 0; lab.note('Safety stop. The crane would tip ' + (net() < 0 ? 'forward, to the side of the load. ' : 'backward, to the side of the counterweight. ') + why(), 'no'); };
    return {
      controls: [
        { k: 'c', name: 'Counterweight, distance from the tower', min: 2, max: OUT, step: .1, def: 3, unit: 'm', dec: 1, typed: true },
        { k: 'd', name: 'Load, distance from the tower', min: HOME, max: 30, step: .1, def: HOME, unit: 'm', dec: 1, typed: true },
        { k: 'go', type: 'button', name: 'Lift and drive', main: true, press() { if (ph !== 'ready') return; const [m, d] = load(); if (job() === 1 && near(lab.v.c, 3) && !shown) { shown = 1; lab.note('First work out where the counterweight has to be when the load is at ' + L.fix(d, 1) + ' m. Set it, then drive.', 'no'); return; } if (job() === 3 && lab.v.d < HOME + .1) { lab.note('First work out how far ' + kg(m) + ' can go. Set the distance of the load, then drive.', 'no'); return; } ph = 'lift'; t = 0; lab.note('The counterweight moves together with the load.'); lock(false); } },
        { k: 'low', type: 'button', name: 'Set it down', press() { if (ph !== 'there') return; ph = 'lower'; t = 0; from = [c, 1]; lab.note(''); lock(false); } }],
      change(k, byHand) { if (byHand && !busy()) lab.note(''); },
      meters: [{ name: 'Counterweight side', val: () => km(CW * c) }, { name: 'Arm and load', val: () => km(ARM + load()[0] * x * u) }, { name: 'Difference', val: () => { const n = Math.round(net() / 10) * 10; return L.fix(Math.abs(n), 0) + ' kg\u00b7m'; } }],
      tasks: [
        { id: 'out', get ask() { const [m, d] = deal()[0]; return 'A load with a mass of ' + kg(m) + ' has to go to ' + L.fix(d, 1) + ' m. How far from the tower must the counterweight (10,000 kg) be then? Don\u2019t forget the long arm: 2,000 kg, center at 15.0 m. Work it out, set it, and drive.'; }, say: () => { const [m, d] = deal()[0]; return 'The crane is in balance: 10,000 kg \u00d7 ' + L.fix(place(m, d), 1) + ' m on one side, 30,000 kg\u00b7m + ' + L.fix(m * d, 0) + ' kg\u00b7m on the other.'; }, hint: () => { const [m, d] = deal()[0]; return 'Both sides must be equal, as on the plank: 10,000 \u00d7 *c* = 2,000 \u00d7 15.0 + ' + L.fix(m, 0) + ' \u00d7 ' + L.fix(d, 1) + '. The tower allows a small difference of 3,000 kg\u00b7m.'; } },
        { id: 'down', ask: 'Now the load is set down, and the hook gets empty. Where must the counterweight be then? Set it, and press \u201cSet it down\u201d.', say: 'The counterweight is back at 3.0 m, where it holds just the long arm. If it stayed outside, the crane would tip backward, over its own counterweight.', hint: 'Only the long arm is left on the other side: 10,000 \u00d7 *c* = 30,000.' },
        { id: 'far', get ask() { return 'The next load has a mass of ' + kg(deal()[1][0]) + '. The counterweight goes all the way out, to 12.0 m. How far from the tower can this load go? Work it out, set it, and drive.'; }, say: () => { const [m, d] = deal()[1]; return 'This load can go to ' + L.fix(d, 1) + ' m. The counterweight gives 120,000 kg\u00b7m, the arm takes 30,000, and 90,000 are left for ' + kg(m) + '. Every crane has a table with such numbers.'; }, hint: () => '12.0 \u00d7 10,000 = 120,000 kg\u00b7m. Take away 30,000 for the arm. Then divide by ' + kg(deal()[1][0]) + '.' }],
      height: w => w < 600 ? 340 : 390, start() { reset(); }, state: () => ph, deal: () => deal(), /* for the automatic student */
      describe: () => 'A tower crane in the evening. Its counterweight of 10,000 kilograms is ' + L.fix(c, 1) + ' meters from the tower. ' + (u > .5 ? 'A load of ' + L.fix(load()[0], 0) + ' kilograms hangs ' + L.fix(x, 1) + ' meters from the tower on the other side. ' : 'The hook is empty. ') + (ph === 'stop' ? 'The safety switch has stopped the crane.' : 'The crane is in balance.'),
      tick(dt) {
        if (!busy()) return false; t += dt; const [m, d] = load(), goal = job() > 2 ? lab.v.d : d, e = q => q * q * (3 - 2 * q);
        if (ph === 'lift') { const q = Math.min(1, t / 1.1); u = q; z = Math.max(0, Math.min(1, (t - .8) / 1.4)); c = 3 + (place(m, HOME) - 3) * q; if (t > 2.2) { ph = 'drive'; t = 0; from = [c, HOME]; } return true; }
        if (ph === 'drive') { const q = e(Math.min(1, t / 3.4)); x = from[1] + (goal - from[1]) * q; c = from[0] + ((job() === 3 ? OUT : lab.v.c) - from[0]) * q; if (Math.abs(net()) > BAND) { stop(); return true; } if (t >= 3.4) { if (job() === 1) { ph = 'there'; lab.hit('out'); lab.note('The load hangs above its place, and the crane is in balance.', 'ok'); lock(true); return false; } const last = job() === 3; ph = 'rest'; t = 0; lab.hit('far'); lab.note(last ? 'Balance. Farther out, this load would tip the crane. Now you can try your own plans: set both distances and drive.' : 'The crane is in balance.', 'ok'); return true; } return true; }
        if (ph === 'rest') { if (t > 3) { reset(); return false; } return true; }
        if (ph === 'lower') { z = Math.max(0, 1 - t / 1.4); const q = Math.max(0, Math.min(1, (t - 1.4) / 1.6)); u = 1 - q; c = from[0] + (lab.v.c - from[0]) * q; if (Math.abs(net()) > BAND) { stop(); return true; } if (t > 3.1) { lab.hit('down'); lab.note('The load stands on the ground, and the empty crane is in balance.', 'ok'); ph = 'ready'; reset(); return false; } return true; }
        if (ph === 'stop') { if (t > 2.6) { reset(); return false; } return true; } return false;
      },
      draw(g, w, h) {
        const sm = w < 600, y = h - (sm ? 20 : 24), S = Math.min(w / 46.5, (y - 12) / 25.2), tx = (w - 43 * S) / 2 + 12.2 * S, X = d => tx + d * S, top = y - 20.5 * S, n = net(), tilt = U.lim(-n / 15000, -1, 1) * .02, [m, d0] = load(), pick = X(HOME); P = { S, X, y };
        site(g, w, h, y); /* the place where the load has to go */
        const goal = job() === 3 ? null : job() === 4 ? lab.v.d : d0; if (goal) { g.fillStyle = 'rgba(255,200,87,.25)'; g.fillRect(X(goal) - 2 * S, y - 3, 4 * S, 5); D.line(g, X(goal) - 2 * S, y, X(goal) + 2 * S, y, D.c.gold, 3); D.text(g, L.fix(goal, 1) + ' m', U.lim(X(goal), 22, w - 24), y + 12, { a: 'center', s: 13, b: 700, c: D.c.gold, halo: '#1d1614' }); }
        /* everything above the ground leans a little when the torques don't cancel (drawn larger than real) */
        g.save(); g.translate(tx, y); g.rotate(tilt); g.translate(-tx, -y); const steel = ph === 'stop' ? '#ff9a7a' : '#f2c14e', cw = 1.5 * S; D.box(g, tx - 2.2 * S, y - .7 * S, 4.4 * S, .9 * S, 2, '#8d93a8'); truss(g, tx, y - .6 * S, tx, top, cw, 18, steel); const ty = top - .5 * S, th = 1.1 * S; truss(g, X(-12.6), ty, X(30.8), ty, th, 58, steel);
        /* the mast on top with its two steel ropes, the cabin */
        const my = top - 4.1 * S; D.line(g, tx, my, X(24), ty - th / 2, '#d8cfae', 1.4); D.line(g, tx, my, X(-11.5), ty - th / 2, '#d8cfae', 1.4); D.path(g, [[tx - .7 * S, ty - th / 2], [tx, my], [tx + .7 * S, ty - th / 2]], steel, 2.2); D.box(g, tx + .8 * S, top - .2 * S, 1.7 * S, 1.7 * S, 2, '#dfe4f2', '#fff', 1); D.box(g, tx + 1.2 * S, top + .1 * S, 1.2 * S, .8 * S, 1, '#ffd98a'); D.dot(g, tx, my, 2.6, '#ff5a4e'); D.glow(g, tx, my, 12, [255, 90, 78], .6);
        /* distances along both arms */
        [10, 20, 30].forEach(q => { D.line(g, X(q), ty - th / 2 - 3, X(q), ty - th / 2, '#fff', 1.4); D.text(g, q + (q === 30 && !sm ? ' m' : ''), X(q), ty - th / 2 - 11, { a: 'center', s: 12.5, c: '#fff', halo: '#0a1130' }); }); [6, 12].forEach(q => { D.line(g, X(-q), ty - th / 2 - 3, X(-q), ty - th / 2, '#fff', 1.4); D.text(g, String(q), X(-q), ty - th / 2 - 11, { a: 'center', s: 12.5, c: '#fff', halo: '#0a1130' }); });
        /* counterweight */
        const bx = X(-c), bw = 2.5 * S, bh = 3 * S; D.line(g, bx, ty, bx, ty + th / 2 + 3, '#3a3f55', 3); D.box(g, bx - bw / 2, ty + th / 2 + 1, bw, bh, 2, D.fade(g, 0, ty, 0, ty + bh, ['#c5cad8', '#8b90a6', '#5a6078']), '#e9ecf5', 1); D.text(g, L.fix(c, 1) + ' m', Math.max(bx, 24), ty + th / 2 + bh + 13, { a: 'center', s: sm ? 13 : 14, b: 700, c: '#fff', halo: '#1a2048' }); if (!sm) D.text(g, '10,000 kg', Math.max(bx, 36), ty + th / 2 + bh + 30, { a: 'center', s: 12.5, c: '#e3e7f5', halo: '#1a2048' });
        /* trolley, rope and hook */
        const lx = X(x), lb = 2.7 * S, up = 8.5 * S * z, ly = y - up - lb * .82, hook = u > 0 || ph === 'ready' && job() !== 2 ? ly - 9 : ty + 5 * S; D.box(g, lx - .8 * S, ty + th / 2, 1.6 * S, .5 * S, 1, '#dfe4f2'); D.line(g, lx - .3 * S, ty + th / 2 + .4 * S, lx - .3 * S, hook, '#e8e4d2', 1.2); D.line(g, lx + .3 * S, ty + th / 2 + .4 * S, lx + .3 * S, hook, '#e8e4d2', 1.2); D.box(g, lx - 4, hook - 3, 8, 6, 2, D.c.gold);
        if (u > 0) { D.path(g, [[lx - lb / 2, ly], [lx, hook], [lx + lb / 2, ly]], '#e8e4d2', 1.4); } g.restore();
        const box = (cx, by, s) => { D.box(g, cx - lb / 2, by - lb * .82, lb, lb * .82, 2, D.fade(g, 0, by - lb * .82, 0, by, ['#6fb0ff', '#3b74d8', '#1f4796']), '#cfe2ff', 1); D.text(g, s, U.lim(cx, 34, w - 34), by - lb * .82 - (u > 0 ? 24 : 12), { a: 'center', s: 13, b: 700, c: '#fff', halo: '#1a2048' }); }; if (u > 0 || ph === 'ready') box(u > 0 ? lx : pick, y - up, kg(m)); if (T().down) { const [, q] = deal()[0]; if (!near(q, x, 3) || !u) D.box(g, X(q) - lb / 2, y - lb * .82, lb, lb * .82, 2, 'rgba(59,116,216,.55)', 'rgba(207,226,255,.5)', 1); }
        /* the gauge: difference of the torques, with the part that the tower can take */
        const r = sm ? 31 : 44, gx = sm ? 42 : X(-7.4), gy = y - (sm ? 16 : 22), A = v => Math.PI * (1.5 + .42 * U.lim(v / 12000, -1, 1)); D.dot(g, gx, gy, r + 7, 'rgba(8,12,32,.78)'); g.beginPath(); g.arc(gx, gy, r, A(-12000), A(12000)); g.strokeStyle = '#8d5a5a'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(gx, gy, r, A(-BAND), A(BAND)); g.strokeStyle = D.c.mint; g.lineWidth = 6; g.stroke(); const q = A(-n); D.line(g, gx, gy, gx + Math.cos(q) * (r - 6), gy + Math.sin(q) * (r - 6), ph === 'stop' ? D.c.rose : '#fff', 3); D.dot(g, gx, gy, 4, '#fff'); D.text(g, 'balance', gx, gy + 15 > h - 7 ? h - 9 : gy + 15, { a: 'center', s: 12.5, b: 600, c: '#fff', halo: '#1d1614' });
        if (ph === 'stop') D.text(g, 'Safety stop', Math.max(48, gx), gy - r - 17, { a: 'center', s: 16, b: 750, c: D.c.rose, halo: '#0a1130' });
      }
    };
  };

  /* ---------- the mobile ----------
     Three rods, 48, 40 and 30 cm long, and four shapes. a: distance from the left end of a rod to its thread. A rod with the masses l and r at its ends is level when l a = r b.
     Otherwise it hangs at a slant: tan(angle) = (r b - l a) / ((l + r) e), because the thread holds it e = 4 cm above the rod. The slants are drawn smaller than that, or the picture would not fit. What hangs below pulls only with its weight, whether it is level or not. */
  const LEN = [48, 40, 30], E = 4, SETS = [[40, 50, 20, 10], [40, 50, 10, 20], [40, 30, 30, 20], [40, 30, 40, 10], [50, 40, 40, 20], [50, 40, 20, 40], [60, 40, 40, 20], [60, 40, 20, 40]] /* masses in grams; every solution is a whole number of centimeters */, KEYS = ['a', 'b', 'c'], NAMES = ['top', 'middle', 'bottom'];
  L.sims.mobile = lab => {
    let P = null, q = [0, 0, 0], v = [0, 0, 0], off = null; const m = () => lab.memo.set = lab.memo.set || SETS[Math.floor(lab.rnd() * SETS.length)], ends = i => { const [A, B, C, F] = m(); return i === 0 ? [A, B + C + F] : i === 1 ? [C + F, B] : [C, F]; }, pull = i => { const [l, r] = ends(i), a = lab.v[KEYS[i]]; return r * (LEN[i] - a) - l * a; }, goal = i => { const [l, r] = ends(i); return .34 * Math.tanh(1.7 * Math.atan(pull(i) / (l + r) / E)); }, level = i => !pull(i) && Math.abs(q[i]) < .012;
    const task = (i, ask, say, hint) => ({ id: KEYS[i], ask, say, hint, when: () => level(i) && (i === 2 || lab.memo.t[KEYS[i + 1]]), hold: 1 });
    return {
      controls: [2, 1, 0].map(i => ({ k: KEYS[i], name: NAMES[i][0].toUpperCase() + NAMES[i].slice(1) + ' rod (' + LEN[i] + ' cm): thread, from its left end', min: 1, max: LEN[i] - 1, step: 1, def: LEN[i] / 2, unit: 'cm', dec: 0 })),
      meters: [2, 1, 0].map(i => ({ name: NAMES[i][0].toUpperCase() + NAMES[i].slice(1) + ' rod', val: () => level(i) ? 'level' : pull(i) > 0 ? 'right side down' : pull(i) < 0 ? 'left side down' : 'almost' })),
      tasks: [
        task(2, 'Begin at the bottom. Where does the thread of the bottom rod have to be, so that the rod hangs level?', () => { const [l, r] = ends(2); return 'Level: ' + l + ' g \u00d7 ' + 30 * r / (l + r) + ' cm = ' + r + ' g \u00d7 ' + 30 * l / (l + r) + ' cm. The heavier shape hangs closer to the thread.'; }, () => { const [l, r] = ends(2); return 'The two parts of the rod are 30 cm long together. ' + l + ' g on the left, ' + r + ' g on the right: the lengths must be the other way around, as ' + r + ' to ' + l + '.'; }),
        task(1, 'Now the middle rod. How much hangs at its left end?', () => { const [l, r] = ends(1); return 'Level: ' + l + ' g on the left, ' + r + ' g on the right. The whole bottom part acts like one single shape with a mass of ' + l + ' g, whether it is level or not.'; }, () => { const [l, r] = ends(1); return 'At its left end hang both shapes of the bottom rod, ' + l + ' g together. On the right there are ' + r + ' g. The two parts of the rod are 40 cm long together.'; }),
        task(0, 'And the top rod. It carries everything.', () => { const [l, r] = ends(0); return 'All three rods are level. The top rod holds ' + l + ' g on the left and ' + r + ' g on the right, and the thread at the very top carries all ' + (l + r) + ' g.'; }, () => { const [l, r] = ends(0); return 'On the left hang ' + l + ' g, on the right everything else: ' + r + ' g. The two parts of the rod are 48 cm long together.'; })],
      height: w => w < 600 ? 350 : 400,
      describe: () => { const [A, B, C, F] = m(); return 'A mobile with three rods in a dark museum. The top rod carries a shape of ' + A + ' grams on the left and the middle rod on the right. The middle rod carries the bottom rod on the left and ' + B + ' grams on the right. The bottom rod carries ' + C + ' grams on the left and ' + F + ' grams on the right. ' + [2, 1, 0].map(i => 'The ' + NAMES[i] + ' rod is ' + (level(i) ? 'level.' : 'not level.')).join(' '); },
      right: i => { const [l, r] = ends(i); return LEN[i] * r / (l + r); }, spot: i => P.mid[i], S: () => P.S, /* for the automatic student */
      grab: (x, y, w, h, r) => { if (!P) return null; let b = null, n = 1e9; P.mid.forEach((p, i) => { const s = Math.hypot(x - p[0], y - p[1]); if (s < 17 + r * .7 && s < n) { n = s; b = i; } }); return b; },
      drag(i, x) { if (!off) off = [x, lab.v[KEYS[i]]]; const a = U.lim(Math.round(off[1] - (x - off[0]) / P.S), 1, LEN[i] - 1); if (a !== lab.v[KEYS[i]]) lab.set(KEYS[i], a, true); }, drop() { off = null; },
      tick(dt) { let on = false; for (let i = 0; i < 3; i++) { const to = goal(i); if (L.calm()) { q[i] = to; continue; } v[i] += (18 * (to - q[i]) - 2.6 * v[i]) * dt; q[i] += v[i] * dt; if (Math.abs(to - q[i]) > .002 || Math.abs(v[i]) > .006) on = true; else { q[i] = to; v[i] = 0; } } return on; },
      draw(g, w, h) {
        const sm = w < 600, S = Math.min((w - (sm ? 2 : 50)) / 94, (h - 8) / 62), T = U.lim((h - 8) / 62 / S, 1, 1.5) * S /* threads get longer when there is room below */, x0 = (w - 94 * S) / 2 + 39 * S, y0 = 7.4 * T, C = U.paint, [A, B, Cc, F] = m(), G = sm ? 1.7 : 1.35, kinds = { A: { m: A * G, k: 'petal', c: C.RED, r: .5 }, B: { m: B * G, k: 'leaf', c: C.GOLD, r: -.45 }, C: { m: Cc * G, k: 'disc', c: C.BLUE }, F: { m: F * G, k: 'tri', c: C.MINT, r: 3.1 } }; U.gallery(g, w, h, w * .5, h * .93); P = { S, mid: [] };
        const all = shade => {
          const hang = (key, x, y, len, mass) => { D.line(g, x, y, x, y + len * T, shade || 'rgba(200,208,232,.65)', 1); const cy = U.shape(g, kinds[key], x, y + len * T, S, 0, shade); if (!shade) D.text(g, mass + ' g', x, cy + 1, { a: 'center', s: sm ? 12.5 : 14, b: 750, c: '#fff', halo: 'rgba(8,10,24,.75)' }); };
          const rod = (i, x, y) => {
            const a = lab.v[KEYS[i]], b = LEN[i] - a, c = Math.cos(q[i]), s = Math.sin(q[i]), at = (u, d) => [x + (u * c - d * s) * S, y + (u * s + d * c) * S], l = at(-a, E), r = at(b, E), col = shade || (level(i) ? '#8ff5c8' : '#dfe5f6'), e = Math.min(2.4, a, b); D.path(g, [at(-e, E), [x, y], at(e, E)], shade || 'rgba(214,220,240,.8)', 1.2); D.line(g, l[0], l[1], r[0], r[1], col, sm ? 2.6 : 3.4); if (!shade) { D.dot(g, x, y, 2.6, '#fff'); [l, r].forEach(p => D.dot(g, p[0], p[1], 2.4, '#fff')); const mid = at(LEN[i] / 2 - a, E); P.mid[i] = mid; }
            if (i === 0) { hang('A', l[0], l[1], 3.4, A); D.line(g, r[0], r[1], r[0], r[1] + 5 * T, shade || 'rgba(200,208,232,.65)', 1); rod(1, r[0], r[1] + 5 * T); } else if (i === 1) { hang('B', r[0], r[1], 4, B); D.line(g, l[0], l[1], l[0], l[1] + 6 * T, shade || 'rgba(200,208,232,.65)', 1); rod(2, l[0], l[1] + 6 * T); } else { hang('C', l[0], l[1], 3, Cc); hang('F', r[0], r[1], 3, F); }
            if (!shade) { /* the lengths of both parts */ const put = (u, t, d) => { const p = at(u, E - (sm ? 2.6 : 2.2)); if (d * S > 17) D.text(g, t, p[0], p[1], { a: 'center', s: sm ? 12.5 : 13.5, b: 700, c: D.c.gold, halo: '#0a0f22' }); }; const mu = LEN[i] / 2 - a, clear = u => Math.abs(u - mu) * S < 24 ? u + (u < mu ? -1 : 1) * 24 / S : u; put(clear(-a / 2 - e / 2), a + (sm ? '' : ' cm'), a); put(clear(b / 2 + e / 2), b + (sm ? '' : ' cm'), b); D.handle(g, P.mid[i][0], P.mid[i][1], 'x', { r: sm ? 8 : 9 }); }
          }; D.line(g, x0, 0, x0, y0, shade || 'rgba(200,208,232,.65)', 1.2); rod(0, x0, y0);
        };
        g.save(); g.translate(3.4 * S, 2 * S); g.globalAlpha = .3; all('#04060e'); g.restore(); all(null); D.text(g, sm ? 'slants drawn smaller' : 'slants are drawn smaller than real', 10, h - 11, { s: 12.5, c: '#aab2d0' }); if ([0, 1, 2].every(level)) D.text(g, 'in balance', w - 14, 20, { a: 'right', s: 16, b: 750, c: D.c.mint, halo: '#0a0f22' });
      }
    };
  };

  L.stop({
    id: 'finale', title: 'The crane that must not tip', why: 'A heavy load moves out along the arm of a crane. Plan it so that the crane stays in balance all the time.', min: 35, last: true,
    gist: 'A thing at rest stays at rest when all forces cancel and all torques cancel. With these two rules you can plan a crane, understand a ladder, and know what your own back has to do.',
    blocks: [
      { t: 'lab', sim: 'crane', title: 'Plan first, then lift', nav: 'The crane', intro: 'You run a crane whose counterweight can move. While the load moves out, the counterweight moves out, too. Calculate its place on paper, set it, and then drive. As on the plank, mass \u00d7 distance (in kg\u00b7m) must be the same on both sides. The tower can take a small difference, the green part of the gauge. If it gets bigger, a safety switch stops the crane.' },

      { t: 'text', title: 'Two rules hold up the crane', body: [
        '<p>The tower carries the weight of everything: arm, counterweight and load. That is the first condition, the forces. A tower can easily be made strong enough for that.</p><p>The torques are the danger. The load turns the crane forward, and the farther out it is, the stronger it turns. The counterweight must turn the crane back just as strongly. Each torque is a weight, *mg*, times its distance. The *g* is the same everywhere and drops out, as on the plank:</p>',
        '<div class="eq">10,000 kg \u00d7 *c* = 30,000 kg\u00b7m + *m* \u00d7 *d* <small>The balance of this crane. *c* is the distance of the counterweight, *m* and *d* are the mass and the distance of the load. 30,000 kg\u00b7m belong to the long arm.</small></div>',
        '<p>On most real cranes the counterweight stays in one place. Then the tower and its foundation have to take the difference. Every crane carries a table: the farther out, the lighter the load must be.</p>'] },

      { t: 'lab', sim: 'mobile', title: 'Hang a mobile', nav: 'The mobile', intro: 'Three very light rods and four shapes, and nothing is level yet. Drag the rods to the left or to the right, so that each thread sits at the right point. The gold numbers are the lengths of the two parts of a rod. You can find all three points on paper, too.' },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. This sentence speaks of something that has to be said before.', say: 'That is this chapter in six sentences.', items: [
        ['A thing stays at rest only if all forces on it cancel.', 'stop 1'],
        ['But equal forces can still turn it, so the torques have to cancel, too.', 'stop 2'],
        ['To find the torque of its weight, let all of the weight act at one point: the center of gravity.', 'stop 3'],
        ['With the torques of these weights and a clever pivot, you find how much each support carries.', 'stop 4'],
        ['Put your hand in the place of one support, far from the pivot, and you have a machine: a small force holds a big load.', 'stop 5'],
        ['Your arm is such a machine turned around: the muscle sits close to the pivot and pulls harder than the load.', 'stop 6']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['hang', 'lever', 'tip', 'carry', 'machines', 'muscles']) },

      { t: 'tell', ask: 'A friend sees a crane with a big block of concrete on its short arm and asks: \u201cWhat is that for? It only makes the crane heavier.\u201d Explain it. Also say why the load may be heavier close to the tower than far out.', model: 'The load turns the crane forward around its tower. The block of concrete on the other side turns it back. Without it, the crane would tip over as soon as it lifts something. A torque is force times lever arm. Far out, the load has a long lever arm, so even a light load gives a big torque. Close to the tower the lever arm is short, so the load may be heavier.', points: ['The load gives a torque that tips the crane forward.', 'The counterweight gives a torque in the other direction.', 'Farther out means a longer lever arm, so the load must be lighter.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
