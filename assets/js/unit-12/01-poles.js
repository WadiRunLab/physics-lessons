/* Stop 1. Every magnet has two poles: a painted magnet under the saw, and a nail whose tiny magnets line up. OpenStax 22.1 and 22.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u12, TAU = D.TAU, PAINT = [U.BLUE, U.RED];

  /* a workbench seen from above, in the light of one lamp */
  const bench = (g, w, h, x, y) => {
    const q = g.createRadialGradient(x, y, 10, x, y, Math.max(w * .62, h)), r = L.rng(12); q.addColorStop(0, '#5d4230'); q.addColorStop(.42, '#38271b'); q.addColorStop(1, '#0d0806'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const a = r() * w, b = r() * h, l = 50 + r() * 190; D.line(g, a, b, a + l, b + (r() - .5) * 3, 'rgba(0,0,0,' + (.07 + .16 * r()).toFixed(2) + ')', 1); } for (let i = 1; i < 4; i++) { D.line(g, 0, h * i / 4, w, h * i / 4, 'rgba(0,0,0,.5)', 1.6); D.line(g, 0, h * i / 4 + 1.4, w, h * i / 4 + 1.4, 'rgba(255,220,180,.07)', 1); }
  };
  /* tiny magnets in line, inside a piece from x to x + w */
  const tiny = (g, x, y, l, c) => { const t = Math.max(2.2, l * .34); g.fillStyle = c ? D.shade(U.RED, .15) : '#7fa6ff'; g.fillRect(x, y - t / 2, l, t); };

  /* ---------- experiment 1: cut it ---------- lengths in cm. Every end counts as one pole, and all poles push and pull on each other. PP is the force in newtons between two of them that are 1 cm apart. */
  const LONG = 13, HALF = .8, GAP = { 1: 0, 2: 2.2, 4: 1.5, 8: 1 }, TEST = 4, TW = 1.6, NEAR = .3, FAR = 3, WAY = 10.2, PP = 1.7, left = (n, j) => (j - n / 2) * (LONG / n + GAP[n]) + GAP[n] / 2;
  L.sims.cut = lab => {
    let n = 1, u = 1, known = [0, 0], paint = [0, 1], tone = [0, 0], flip = false, turn = 0, hold = null, last = null, at = null;
    const ease = q => q * q * (3 - 2 * q), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), found = () => known.filter(Boolean).length;
    const edge = j => { if (u >= 1 || n === 1) return left(n, j); const a = left(n / 2, j >> 1) + (j & 1) * LONG / n; return a + (left(n, j) - a) * ease(clamp((u - .5) * 2, 0, 1)); };
    const ends = () => paint.map((_, k) => ({ x: edge(k >> 1) + (k & 1 ? LONG / n : 0), q: k & 1 ? 1 : -1 }));
    /* the force on the small magnet, in newtons. y points down, so a push is positive. */
    const force = (x, d) => { let fx = 0, fy = 0; ends().forEach(e => [[HALF + d, flip ? -1 : 1], [HALF + d + TEST, flip ? 1 : -1]].forEach(([y, q]) => { const r = Math.hypot(x - e.x, y) ** 3 / PP; fx += q * e.q * (x - e.x) / r; fy += q * e.q * y / r; })); return [fx, fy]; };
    /* an end shows its pole once the small magnet has been held close to it, or has passed close by */
    const feel = (a, b) => { if (u < 1 || lab.v.d > 1.3) return; let any = false; ends().forEach((e, k) => { if (!known[k] && e.x > Math.min(a, b) - .3 && e.x < Math.max(a, b) + .3 && Math.abs(force(e.x, lab.v.d)[1]) > .06) { known[k] = 1; any = true; } }); if (any) lab.drawTasks(); };
    const saw = () => { if (u < 1) return; if (n === 8) { lab.note('The pieces are now as small as this saw can make them.'); return; } paint = known.flatMap((k, i) => { const c = k ? i & 1 : paint[i]; return [c, c]; }); n *= 2; known = paint.map(() => 0); tone = paint.map(() => 0); u = L.calm() ? 1 : 0; last = null; lab.note(''); lab.drawTasks(); };
    const F = () => Math.hypot(...force(lab.v.x, lab.v.d)), way = k => { const f = force(lab.v.x, lab.v.d), y = f[1] * k; return Math.abs(f[1]) < .03 ? '' : y < 0 ? ', up' : ', down'; };
    return {
      controls: [
        { k: 'x', name: 'Your magnet, left and right', min: -WAY, max: WAY, step: .1, jump: .5, def: -9, show: v => L.fix(v, 1) + '\u00a0cm' },
        { k: 'd', name: 'Distance', min: NEAR, max: FAR, step: .05, jump: .1, def: 2.6, unit: 'cm', dec: 1 },
        { k: 'cut', type: 'button', name: 'Cut in half', main: true, press: saw },
        { k: 'turn', type: 'button', name: 'Flip yours', press() { flip = !flip; if (L.calm()) turn = flip ? 1 : 0; } },
        { k: 'new', type: 'button', name: 'New one', press() { n = 1; u = 1; known = [0, 0]; paint = [0, 1]; tone = [0, 0]; last = null; lab.note(''); lab.drawTasks(); } },
        { k: 'in', type: 'check', name: 'Look inside', def: false }],
      change(k) { if (k !== 'x' && k !== 'd') return; const x = lab.v.x; feel(last == null || Math.abs(x - last) > 4 ? x : last, x); last = x; },
      meters: [{ name: 'Force on yours', val: () => L.fix(F(), 2) + '\u00a0N' + way(1) }, { name: 'Force on the other', val: () => L.fix(F(), 2) + '\u00a0N' + way(-1) }, { name: 'Pieces', val: () => String(n) }],
      tasks: [
        { id: 'ends', ask: 'Your magnet has its north pole on top. Hold it close to each end of the long magnet.', count: () => n > 1 ? '' : found() + ' of 2 ends', when: () => n === 1 && found() === 2, hold: .3, say: 'The blue end pulls your north pole, the red end pushes it away. So blue is a south pole here, and red is a north pole.' },
        { id: 'equal', ask: 'The long magnet is much bigger than yours. Hold yours so that it is pushed away with about 0.50 N. How hard is the big one pushed?', when: () => { const f = force(lab.v.x, lab.v.d); return !!lab.memo.t.ends && f[1] > 0 && Math.abs(F() - .5) < .04; }, hold: .9, say: 'Just as hard, the other way. The two arrows are always equally long.', hint: 'Stay under a red end with your own red end on top. Then change the distance until the reading is close to 0.50 N.' },
        { id: 'half', ask: 'Now press \u201cCut in half\u201d. The saw goes through where blue meets red. Test all four ends.', count: () => n === 2 ? found() + ' of 4 ends' : '', when: () => n === 2 && found() === 4, hold: .3, say: 'Each half has two poles again. The blue piece got a north pole, the red piece a south pole. The paint was only paint.' },
        { id: 'eight', ask: 'Cut all pieces again, and then once more. Is there a piece with only one pole?', count: () => n === 8 ? found() + ' of 16 ends' : n === 1 ? '' : n + ' of 8 pieces', when: () => n === 8 && found() === 16, hold: .3, say: 'There is none. Eight pieces, eight north poles and eight south poles.', hint: 'You can test all ends in one go. Drag your magnet along the whole row, very close to it. Farther away the many poles cancel each other.' },
        { id: 'in', ask: 'Look inside. What is left and right of a cut?', when: () => lab.v.in && n > 1, hold: 1.4, say: 'A north end on one side, a south end on the other. The magnet is made of tiny magnets in line, so every cut goes between two of them.' }],
      height: w => w < 600 ? 290 : 390,
      describe: () => 'A workbench from above. ' + (n === 1 ? 'A long magnet lies there, its left half painted blue and its right half red.' : n + ' pieces of the long magnet lie in a row.') + ' Ends tested so far: ' + (found() ? ends().map((e, k) => known[k] ? 'end ' + (k + 1) + (k & 1 ? ' north' : ' south') : '').filter(Boolean).join(', ') : 'none') + '. Your small magnet stands below the row with its ' + (flip ? 'south' : 'north') + ' pole on top. It is ' + (F() < .09 ? 'hardly pushed or pulled.' : (force(lab.v.x, lab.v.d)[1] < 0 ? 'pulled' : 'pushed away') + ' with ' + L.fix(F(), 2) + ' newtons, and the row feels the same force the other way.'),
      tick(dt) {
        let go = false; if (u < 1) { u = Math.min(1, u + dt / 1.3); go = true; if (u >= 1) feel(lab.v.x, lab.v.x); } const t = flip ? 1 : 0; if (turn !== t) { turn = t > turn ? Math.min(t, turn + dt * 3) : Math.max(t, turn - dt * 3); go = true; }
        known.forEach((k, i) => { if (k && tone[i] < 1) { tone[i] = Math.min(1, tone[i] + dt * 3); go = true; } }); return go;
      },
      grab(x, y, w, h, r) { if (!at) return null; const q = at(lab.v.x, lab.v.d); return Math.abs(x - q.x) < q.w / 2 + r && y > q.y - r / 2 && y < q.y + q.l + 16 + r / 2 ? 'm' : null; },
      drag(q, x, y) { const p = at(lab.v.x, lab.v.d); if (!hold) hold = [x - p.x, y - p.y]; const v = at.back(x - hold[0], y - hold[1]); lab.set('x', clamp(+v[0].toFixed(2), -WAY, WAY), true); lab.set('d', clamp(+v[1].toFixed(2), NEAR, FAR), true); }, drop() { hold = null; },
      draw(g, w, h) {
        const sm = w < 600, S = Math.min((w - 34) / 21, (h - 40) / 10.8), cx = w / 2, y0 = (h - 40 - 10.8 * S) / 2 + 8 + 3 * S, X = x => cx + x * S, Y = y => y0 + y * S, inside = lab.v.in, kA = S * 2.7;
        at = (x, d) => ({ x: X(x), y: Y(HALF + d), w: TW * S, l: TEST * S }); at.back = (x, y) => [(x - cx) / S, (y - y0) / S - HALF]; bench(g, w, h, cx, y0 + S);
        /* the long magnet or its pieces */
        const l = LONG / n, col = k => U.mix(PAINT[paint[k]], PAINT[k & 1], tone[k]), py = Y(-HALF), ph = 2 * HALF * S; for (let j = 0; j < n; j++) {
          const x = X(edge(j)), pw = l * S; U.lift(g, () => { g.fillStyle = '#000'; g.fillRect(x + 1.5, py + 1.5, pw - 3, ph - 3); }, 9, 4);
          if (inside) { D.box(g, x, py, pw, ph, 3, 'rgba(12,15,28,.94)'); [0, 1].forEach(s => { const c = col(2 * j + s), a = x + s * pw / 2; g.save(); g.beginPath(); g.rect(a - 1, py - 2, pw / 2 + 2, ph + 4); g.clip(); D.box(g, x, py, pw, ph, 3, null, c, 2); g.restore(); }); const m = Math.round(l / .54), q = pw / m; for (let i = 0; i < m; i++) [-1, 0, 1].forEach(r => { const tl = q * .8, tx = x + q * i + q * .1, ty = y0 + r * ph * .29; tiny(g, tx, ty, tl / 2, 0); tiny(g, tx + tl / 2, ty, tl / 2, 1); }); }
          else { U.half(g, x, py, pw / 2 + .5, ph, col(2 * j), -1); U.half(g, x + pw / 2, py, pw / 2, ph, col(2 * j + 1), 1); }
        }
        const E = ends(), lq = Math.min(l / 4, .55) * S; E.forEach((e, k) => { const s = known[k] ? (k & 1 ? 'N' : 'S') : '?', x = X(e.x) + (k & 1 ? -lq : lq); D.text(g, s, x, inside ? py - 10 : y0 + 1, { a: 'center', s: n === 8 && sm ? 13 : 16, b: 700, c: known[k] ? '#fff' : 'rgba(255,255,255,.75)', halo: inside ? '#0a0705' : null }); });
        /* the saw */
        if (u < .5) { const p = ease(u * 2), y2 = py - 14 + (ph + 24) * p; for (let j = 1; j < n; j += 2) { const x = X(edge(j)); D.line(g, x, py - 1, x, Math.min(y2, py + ph), '#0a0605', 2.4); D.line(g, x, y2 - 26, x, y2, '#e8ecf8', 2.6); D.glow(g, x, Math.min(y2, py + ph), 14, [255, 214, 150], .8); } }
        /* your magnet, and the two forces: one starts on the nearest pole of the row, the other one on yours */
        const p = at(lab.v.x, lab.v.d), f = force(lab.v.x, lab.v.d), fn = Math.hypot(...f), mid = p.y + p.l / 2; U.stick(g, p.x, mid, p.l, p.w, -Math.PI / 2 + Math.PI * ease(turn), { s: Math.min(17, p.w * .6) }); D.handle(g, p.x, p.y + p.l + 4, 'xy', { r: sm ? 10 : 11 });
        let k = 0; E.forEach((e, i) => { if (Math.abs(e.x - lab.v.x) < Math.abs(E[k].x - lab.v.x)) k = i; }); const show = u >= 1 && fn > .09, inw = k & 1 ? -1 : 1, side = p.x < cx ? 1 : -1, x1 = X(E[k].x) + inw * Math.min(1.25, l * .42) * S, x2 = p.x - inw * (p.w / 2 + 9), a = side > 0 ? 'left' : 'right', say = (s, x, y) => D.text(g, s, x, y, { a, s: 13.5, b: 650, c: show ? D.c.force : '#fff', halo: '#0a0705' }), lx = p.x + side * (p.w / 2 + 9 + (side === -inw && show ? 14 : 0));
        if (show) { U.pull(g, x1, y0, -f[0] * kA, -f[1] * kA); U.pull(g, x2, mid, f[0] * kA, f[1] * kA); const up = py - (inside ? 29 : 13), lean = f[1] > 0 ? Math.max(0, -side * f[0] / f[1] * (y0 - up)) : 0; say(L.fix(fn, 2) + ' N on the ' + (n === 1 ? 'long one' : 'pieces'), x1 + side * (13 + Math.min(40, lean)), up); say(L.fix(fn, 2) + ' N on yours', lx, mid); } else say('your magnet', lx, mid);
      }
    };
  };

  /* ---------- experiment 2: a nail ----------
     name, share of the tiny magnets that follow in one stroke, share that a blow knocks loose, temperature in degrees C above which nothing stays in line, color */
  const METAL = { Fe: ['Iron', .46, .72, 770, '#9aa0b6'], St: ['Steel', .3, .32, 770, '#b3bad0'], Cu: ['Copper', 0, 0, 0, '#c8794b'], Al: ['Aluminum', 0, 0, 0, '#d3d9e8'] }, COLS = 18, BEST = 6;
  const clip = (g, x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-.07 * s, .2 * s); g.lineTo(-.07 * s, -.28 * s); g.arc(.03 * s, -.28 * s, .1 * s, Math.PI, 0); g.lineTo(.13 * s, .33 * s); g.arc(-.01 * s, .33 * s, .14 * s, 0, Math.PI); g.lineTo(-.15 * s, -.34 * s); g.arc(.02 * s, -.34 * s, .17 * s, Math.PI, 0); g.lineTo(.19 * s, .22 * s); g.strokeStyle = '#4b5067'; g.lineWidth = Math.max(2.4, s * .1); g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#dfe4f4'; g.lineWidth = Math.max(1.3, s * .055); g.stroke(); g.lineCap = 'butt'; g.restore(); };
  /* the color of glowing metal: dark red from about 500 degrees C on, orange at 1000 */
  const glow = T => { const P = [[480, 0, 0, 0], [600, 90, 8, 0], [700, 175, 24, 4], [800, 232, 62, 10], [900, 255, 112, 26], [1000, 255, 158, 60]]; if (T <= 480) return null; for (let i = 1; i < P.length; i++) if (T <= P[i][0]) { const a = P[i - 1], b = P[i], q = (T - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * q)); } return [255, 158, 60]; };

  L.sims.nail = lab => {
    const R = L.rng(77), dom = Array.from({ length: COLS * 3 }, (_, i) => ({ u: (Math.floor(i / 3) + .5) / COLS, r: i % 3 - 1, a: 0, to: 0, go: false, near: false, w: (R() < .5 ? -1 : 1) * (1.6 + 2.4 * R()) })), up = Array(BEST).fill(0);
    let P = null, pole = null, touch = false, auto = -1, blow = -1, shake = 0, had = 0, count = 0, hold = null, box = null; const M = () => METAL[lab.v.m], magnetic = () => M()[3] > 0, hot = () => magnetic() && lab.v.T >= M()[3], tried = () => lab.memo.tried = lab.memo.tried || {};
    /* loosen a share of the tiny magnets; they turn in pairs that cancel each other */
    const loosen = share => { const q = dom.filter(() => lab.rnd() < share); for (let i = 0; i + 1 < q.length; i += 2) { const a = lab.rnd() * TAU; q[i].to = a; q[i + 1].to = a + Math.PI; } };
    dom.forEach((q, i) => { if (i % 2) return; q.a = q.to = R() * TAU; const p = dom[(i + 1) % dom.length]; p.a = p.to = q.a + Math.PI; });
    const line = () => { if (!magnetic() || hot()) return 0; let x = 0, y = 0; dom.forEach(q => { x += Math.cos(q.a); y += Math.sin(q.a); }); return Math.hypot(x, y) / dom.length; }, north = () => dom.reduce((s, q) => s + Math.cos(q.a), 0) < 0 ? -1 : 1;
    /* how much of the magnetism is left at this temperature */
    const left = () => magnetic() && !hot() ? Math.sqrt(1 - ((lab.v.T + 273) / (M()[3] + 273)) ** 3) : 0, lifts = () => Math.max(0, Math.min(BEST, Math.floor(7.4 * line() * left() - .35)));
    /* the pole of the hand magnet moves along the nail from a to b (0 = head, 1 = tip). The north ends turn away from it, and stay the way it leaves them. */
    const rub = (a, b) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / .02)); for (let i = 1; i <= n; i++) { const x = a + (b - a) * i / n; dom.forEach(q => { const d = q.u - x; if (q.go && Math.abs(d) < .075) { q.near = true; q.to = Math.atan2(.03 + .012 * q.r, d); } else if (q.near) { q.near = false; q.to = d < 0 ? Math.PI : 0; } }); } };
    const land = () => { touch = true; tried()[lab.v.m] = 1; lab.save(); lab.drawTasks(); dom.forEach(q => { q.go = magnetic() && !hot() && lab.rnd() < M()[1]; q.near = false; }); }, leave = () => { touch = false; dom.forEach(q => { if (q.near) { q.near = false; q.to = q.u < pole ? Math.PI : 0; } }); };
    const blank = () => { dom.forEach(q => { q.near = q.go = false; }); loosen(2); had = 0; };
    return {
      controls: [
        { k: 'm', type: 'pick', name: 'The nail is made of', def: 'Fe', options: Object.entries(METAL).map(([k, v]) => [k, v[0]]) },
        { k: 'T', name: 'Temperature', min: 20, max: 1000, step: 10, jump: 50, def: 20, show: v => U.th(v) + '\u00a0\u00b0C' },
        { k: 'rub', type: 'button', name: 'Stroke it once', main: true, press() { if (auto < 0 && !hold) { auto = 0; lab.note(''); } } },
        { k: 'hit', type: 'button', name: 'Hit it', press() { if (blow < 0) blow = 0; } }],
      change(k) { if (k === 'm') { lab.v.T = 20; lab.ctl.T.put(20); lab.enable('T', magnetic()); blank(); up.fill(0); count = 0; auto = -1; touch = false; lab.note(''); } if (k === 'T' && hot() && !dom.hot) { dom.hot = true; if (had >= 3) lab.hit('heat'); had = 0; } if (k === 'T' && !hot() && dom.hot) { dom.hot = false; loosen(2); } },
      meters: [{ name: 'Paper clips', val: () => String(count) }, { name: 'Magnets in line', val: () => magnetic() ? Math.round(100 * line()) + '%' : 'none' }, { name: 'Temperature', val: () => U.th(lab.v.T) + '\u00a0\u00b0C' }],
      tasks: [
        { id: 'four', ask: 'Turn the iron nail into a magnet that lifts 4 paper clips.', when: () => lab.v.m === 'Fe' && count >= 4, hold: .5, say: 'Now most of the tiny magnets in the iron point the same way. Together they make the nail a magnet.', hint: 'Put the hand magnet on the head of the nail and pull it along to the tip. Lift it off, go back, and stroke again. Always go the same way.' },
        { id: 'hit', ask: 'Take the magnetism away again with the hammer.', say: 'Gone. The blows shook the tiny magnets out of line. Dropping a magnet can weaken it in the same way.', hint: 'It may take more than one blow.' },
        { id: 'heat', ask: 'Make the nail a magnet again. Then heat it slowly. At which temperature is everything gone?', say: 'At 770 \u00b0C. Above it the atoms in the iron move so wildly that the tiny magnets cannot stay in line.', hint: 'First stroke the cold nail until it holds at least 3 clips. Then raise the temperature step by step.' },
        { id: 'all', ask: 'Stroke all four metals. Which ones never become magnets?', count: () => Object.keys(tried()).length + ' of 4', when: () => Object.keys(tried()).length === 4 && !touch && auto < 0, hold: .6, say: 'Copper and aluminum. They have no tiny magnets that stay in line. Steel is mostly iron, so it works.' }],
      height: w => w < 600 ? 340 : 390,
      describe: () => 'A nail made of ' + M()[0].toLowerCase() + ', cut open so that you can see inside, at ' + lab.v.T + ' degrees Celsius. ' + (magnetic() ? Math.round(100 * line()) + ' percent of the tiny magnets in it are in line.' : 'There are no tiny magnets in it.') + ' It holds ' + count + ' paper clips.',
      tick(dt) {
        let go = false; if (auto >= 0) { const b = auto; auto += dt / 1.1; const a = -.05 + 1.12 * Math.min(1, b), e = -.05 + 1.12 * Math.min(1, auto); if (!touch) { pole = a; land(); if (hot()) lab.note('Too hot. Above ' + M()[3] + ' \u00b0C nothing stays in line. Let it cool down first.', 'no'); } rub(a, e); pole = e; go = true; if (auto >= 1) { leave(); auto = -1; pole = null; } }
        if (blow >= 0) { const b = blow; blow += dt / .8; go = true; if (b < .45 && blow >= .45) { loosen(M()[2]); shake = 1; dom.hit = .35; } if (blow >= 1) blow = -1; } if (shake > 0) { shake = Math.max(0, shake - dt * 2.4); go = true; }
        const wild = hot() && !L.calm(); dom.forEach(q => { if (wild) { q.a += q.w * dt * 1.6; q.to = q.a; go = true; return; } let d = (q.to - q.a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (Math.abs(d) < .01) { q.a = q.to; return; } q.a += d * Math.min(1, dt * 11); go = true; });
        if (!touch) count = lifts(); had = Math.max(had, count); if (dom.hit > 0) { dom.hit -= dt; go = true; if (dom.hit <= 0 && !count && had) { if (had >= 3) lab.hit('hit'); had = 0; } }
        up.forEach((v, i) => { const on = i < count; if (on && v < 1 && (!i || up[i - 1] > .6)) { up[i] = Math.min(1, v + dt * 3.2); go = true; } if (!on && v > 0) { up[i] = Math.max(0, v - dt * 3.6); go = true; } }); return go;
      },
      grab(x, y, w, h, r) { if (!box || auto >= 0) return null; const q = box.hand(); return Math.abs(x - q[0]) < 14 + r && y > q[1] - box.ml - r / 2 && y < q[1] + r / 2 ? 'm' : null; },
      drag(q, x, y, w, h) {
        const b = box, p = b.hand(); if (!hold) hold = [x - p[0], y - p[1]]; let hx = Math.max(12, Math.min(w - 12, x - hold[0])), hy = Math.max(b.ml + 4, Math.min(h - 30, y - hold[1])); const v = (hx - b.x0) / (b.x1 - b.x0), on = v > -.07 && v < 1.06 && hy > b.top - 20; if (on || (v > -.07 && v < 1.06 && hy > b.top)) hy = b.top; P = [hx / w, hy / h];
        if (on && !touch) { pole = v; land(); if (hot()) lab.note('Too hot. Above ' + M()[3] + ' \u00b0C nothing stays in line. Let it cool down first.', 'no'); } else if (on) { if (v < pole - .15 && !dom.back && magnetic()) { dom.back = true; lab.note('Going back while it touches undoes your work. Lift the magnet on the way back.', 'no'); } rub(pole, v); pole = v; } else if (touch) { leave(); pole = null; dom.back = false; if (!hot()) lab.note(''); }
      },
      drop() { hold = null; P = null; if (touch) leave(); pole = null; dom.back = false; },
      draw(g, w, h) {
        const sm = w < 600, y = Math.round(h * (sm ? .43 : .42)), T = sm ? 40 : Math.min(62, h * .16), x0 = w * (sm ? .085 : .12), x1 = w * (sm ? .74 : .7), tip = T * 1.5, top = y - T / 2, ml = sm ? 62 : Math.min(92, top - 14), c = M()[4], fire = glow(lab.v.T), table = h - 22, js = shake ? Math.sin(shake * 40) * shake * 3 : 0;
        box = { x0, x1, top, ml, hand: () => pole != null && auto >= 0 ? [x0 + (x1 - x0) * pole, top] : P ? [P[0] * w, P[1] * h] : [x0 + (sm ? 16 : 30), Math.max(ml + 6, top - (sm ? 16 : 26))] };
        g.fillStyle = D.fade(g, 0, 0, 0, h, ['#07080f', '#0d0f1b']); g.fillRect(0, 0, w, h); D.glow(g, (x0 + x1) / 2, y, w * .5, [120, 140, 200], .13); D.ground(g, 0, w, table, { depth: 22 });
        /* burner and flame */
        const bx = x0 + (x1 - x0) * .42, by = Math.min(table - 24, y + T / 2 + (sm ? 74 : 96)), q = magnetic() ? (lab.v.T - 20) / 980 : 0; D.box(g, bx - 22, table - 7, 44, 7, 2, D.fade(g, bx - 22, 0, bx + 22, 0, ['#3b4056', '#8c93ad', '#2d3145'])); D.box(g, bx - 5, by, 10, table - 7 - by, 1, D.fade(g, bx - 5, 0, bx + 5, 0, ['#5a5f77', '#d3d8e8', '#3f4358'])); if (q > 0) D.flame(g, bx, by, 14 + (by - y - T / 2 + 4) * Math.sqrt(q), lab.v.T / 97); 
        g.save(); g.translate(js, js * .6);
        /* the nail: head, shaft and tip, glowing when it is hot, and a window into it */
        if (fire) { g.globalCompositeOperation = 'lighter'; D.glow(g, bx, y, (x1 - x0) * .62, fire, .55); g.globalCompositeOperation = 'source-over'; } const body = fire ? '#' + fire.map((v, i) => Math.min(255, Math.round(v + parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16) * .35)).toString(16).padStart(2, '0')).join('') : c, skin = D.fade(g, 0, top, 0, top + T, [[0, D.shade(body, .1)], [.18, D.shade(body, .55)], [.55, body], [1, D.shade(body, -.6)]]);
        U.lift(g, () => { g.beginPath(); g.moveTo(x0 - 2, top); g.lineTo(x1 - tip, top); g.lineTo(x1, y); g.lineTo(x1 - tip, top + T); g.lineTo(x0 - 2, top + T); g.closePath(); g.fillStyle = skin; g.fill(); D.box(g, x0 - 9, y - T * .82, 9, T * 1.64, 2, skin); }, 12, 5);
        g.beginPath(); const e = T * .17; g.moveTo(x0 + 6, top + e); g.lineTo(x1 - tip - 2, top + e); g.lineTo(x1 - tip * .42, y); g.lineTo(x1 - tip - 2, top + T - e); g.lineTo(x0 + 6, top + T - e); g.closePath(); g.fillStyle = 'rgba(8,10,20,.93)'; g.fill(); if (fire) { g.fillStyle = 'rgba(' + fire.join(',') + ',.2)'; g.fill(); } g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.stroke();
        const wx = x0 + 10, wl = x1 - tip - x0 - 8, dl = Math.min(wl / COLS * .82, T * .3), dy = (T - 2 * e) * .3; dom.forEach(k => { const a = wx + wl * k.u, b = y + k.r * dy; if (!magnetic()) { D.dot(g, a, b, Math.max(1.6, dl * .2), D.shade(c, -.35)); return; } const m = Math.cos(k.a) * dl / 2, n = Math.sin(k.a) * dl / 2, t = Math.max(2.2, dl * .26); D.line(g, a - m, b - n, a, b, '#7fa6ff', t); D.line(g, a, b, a + m, b + n, '#ff6a5e', t); });
        const s = line(); if (s > .3 && !touch) { const k = north(); D.text(g, k < 0 ? 'N' : 'S', x0 - 9 - (sm ? 10 : 14), y, { a: 'center', s: sm ? 15 : 18, b: 700, c: k < 0 ? '#ff8d84' : '#8fb2ff' }); D.text(g, k < 0 ? 'S' : 'N', x1 + (sm ? 10 : 14), y - 8, { a: 'center', s: sm ? 15 : 18, b: 700, c: k < 0 ? '#8fb2ff' : '#ff8d84' }); }
        g.restore();
        /* paper clips: on the table, or hanging one below the other from the tip */
        const cs = Math.min(sm ? 25 : 36, (table - y - 8) / (BEST * .74 + .3)), px = x1 - 3, r = L.rng(31), pile = i => [Math.min(w - 16, px + (r() - .42) * (sm ? 78 : 130)), table - 5 - r() * (sm ? 9 : 12), 1.1 + r() * 1.1]; const spots = Array.from({ length: BEST + 5 }, (_, i) => pile(i)); for (let i = BEST; i < BEST + 5; i++) clip(g, ...spots[i], cs * .92);
        up.forEach((v, i) => { const z = v * v * (3 - 2 * v), a = spots[i], b = [px + (i % 2 ? 1.5 : -1.5) + js, y + 5 + cs * (.42 + .74 * i), i % 2 ? .12 : -.1]; clip(g, a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z, a[2] + (b[2] - a[2]) * z, cs * .92); });
        /* the hammer hangs at the top right and comes down when it is needed */
        const k = blow < 0 ? 0 : blow < .45 ? (blow / .45) ** 2 : 1 - (blow - .45) / .55, hs = sm ? 58 : 84, hx = w - (sm ? 34 : 60) + (x0 + (x1 - x0) * .6 - w + (sm ? 34 : 60)) * k, hy = (sm ? 26 : 34) + (top - hs * .17 - (sm ? 26 : 34)) * k; g.save(); g.translate(hx, hy); g.rotate(.5 * (1 - k)); D.box(g, 0, -hs * .05, hs * 1, hs * .1, 3, D.fade(g, 0, -hs * .05, 0, hs * .05, ['#d29a62', '#9a6536', '#5d3a1a'])); D.box(g, -hs * .1, -hs * .2, hs * .2, hs * .38, 3, D.fade(g, -hs * .1, 0, hs * .1, 0, ['#6a7088', '#d9deec', '#7a8098', '#3f4459'])); g.restore();
        /* the hand magnet: its north pole touches the nail */
        const m = box.hand(); U.stick(g, m[0], m[1] - ml / 2 - 1, ml, sm ? 22 : 28, Math.PI / 2, { s: 15 }); if (auto < 0 && !hold) D.handle(g, m[0] + (sm ? 24 : 29), m[1] - ml / 2 - 1, 'xy', { r: 10 });
      }
    };
  };

  /* ---------- pictures for questions ---------- two bar magnets a and b: [x, y, angle], places from -1 to 1 */
  const two = (list, label) => L.pic(() => 124, (g, w, h) => { const l = Math.min(104, w * .27); list.forEach(([x, y, a]) => U.stick(g, w / 2 + x * l, h / 2 + y * l, l * (a % Math.PI ? .5 : 1), 26, a)); }, label);
  /* the pieces for the guess: pairs of colors */
  const halves = (cols, label) => L.pic(w => Math.round(w * .62), (g, w, h) => { const l = w * .37, t = Math.max(15, w * .13); cols.forEach((c, i) => { const x = w / 2 + (i ? w * .045 : -w * .045 - l), y = h / 2 - t / 2; [0, 1].forEach(k => { U.half(g, x + k * l / 2, y, l / 2 + (k ? 0 : .5), t, c[k][0], k ? 1 : -1); if (c[k][1]) D.text(g, c[k][1], x + (k + .5) * l / 2, h / 2 + 1, { a: 'center', s: Math.max(12.5, t * .6), b: 700, c: '#fff' }); }); }); }, label), B = [U.BLUE, 'S'], N = [U.RED, 'N'], G = ['#878da3', ''];

  L.stop({
    id: 'poles', n: 1, title: 'Cut a magnet in half', why: 'What do you get when you saw a magnet through the middle?', secs: ['22.1', '22.2'], min: 25,
    gist: 'Every magnet has a north pole and a south pole, however small it is. Equal poles push each other away, different poles pull each other. A piece of iron is a magnet when the tiny magnets inside it are in line.',
    blocks: [
      { t: 'recall', from: 'From unit 11', q: { ask: 'A lamp glows on a battery. In the wire to the lamp the current is 0.50 A. How big is it in the wire back to the battery?', a: 0, options: [['0.50 A', 'Right. The lamp takes energy, but it does not use up any current. You will need this in stop 3, where one wire goes around many times.'], ['Less than 0.50 A', 'The lamp takes energy. But every charge that goes in also comes out.'], ['0 A', 'Then the circuit would be open, and the lamp would be dark.']] } },

      { t: 'guess', ask: 'You saw a bar magnet through the middle, exactly between its two poles. What do you have now?', a: 1, options: [
        { t: 'One north piece and one south piece', pic: halves([[[B[0], ''], B], [N, [N[0], '']]], 'A blue piece with an S and a red piece with an N'), say: 'Most people think so, and the paint seemed to say so too. But the test showed two poles on each half. A north pole or a south pole never comes alone.' },
        { t: 'Two complete magnets', pic: halves([[B, N], [B, N]], 'Two small magnets, each with an S and an N'), say: 'Yes. Each half has a north pole and a south pole. A pole never comes alone.' },
        { t: 'Two pieces of plain iron', pic: halves([[G, G], [G, G]], 'Two gray pieces without poles'), say: 'The magnetism does not leak out at the cut. Each half pulled and pushed as before, and it had two poles.' }] },

      { t: 'lab', sim: 'cut', title: 'The painted magnet', nav: 'Cut the magnet', intro: 'The long magnet is painted, but nobody has written its poles on it. Find them with your own small magnet: drag it close to the ends. Then take the saw.' },

      { t: 'text', title: 'Never alone', verdict: true, body: [
        '<p>People have known magnets for more than 2,000 years: black stones that pull on iron. A bar magnet is strongest at its two ends, its <b>poles</b>. If it can turn freely, the same end always swings to the north. That end is called its <b>north pole</b>, the other one its <b>south pole</b>.</p>',
        '<div class="eq">north and north: push<br>south and south: push<br>north and south: pull <small>The book says: like poles <b>repel</b>, unlike poles <b>attract</b>. The force is always equally strong on both magnets, however big they are. That is Newton\u2019s third law, from unit 3.</small></div>',
        '<p>This reminds you of plus and minus charges. But there is a big difference. You can have a plus charge without a minus charge. Nobody has ever found a north pole without a south pole. And poles are not charges: for a charged balloon that hangs still, a magnet is just another piece of metal.</p>'] },

      { t: 'lab', sim: 'nail', title: 'Make a magnet', nav: 'The nail', intro: 'An iron nail is full of tiny magnets, but they point everywhere. Here you can see inside. Drag the hand magnet along the nail and watch them.' },

      { t: 'text', title: 'Tiny magnets in line', body: [
        '<p>In iron, every atom is a tiny magnet. Billions of neighbors hold together in small regions, called <b>domains</b>, in which all of them point the same way. In an ordinary nail the domains point in all directions, so their effects cancel. In a magnet most of them are in line.</p>',
        '<p>That also explains why a magnet pulls on a nail or a paper clip that is <i>not</i> a magnet. It lines up some of the domains in it. As long as the magnet is near, the clip is a magnet itself. And the pole that forms in front is always the one that is pulled.</p>',
        '<p>Of the common metals, only iron, nickel and cobalt have such domains, and so do many mixtures with them, such as most kinds of steel. Above a certain temperature, the <b>Curie temperature</b>, even they lose their magnetism:</p>',
        host => host.append(L.table('Curie temperatures', ['Metal', 'Loses its magnetism at'], [['Iron', '770 \u00b0C'], ['Nickel', '358 \u00b0C'], ['Cobalt', '1,120 \u00b0C']])),
        '<p>Soft iron is easy to magnetize, but it forgets quickly. Hard steel is stubborn, and it keeps what it has. Permanent magnets are made of stubborn materials.</p>',
        '<p><b>Be careful with strong magnets.</b> Two of them can snap together and pinch your fingers. Keep them away from anyone with a pacemaker or another medical device in the body. Keep small ones away from children: swallowed magnets pull on each other inside the body, and that can kill.</p>'] },

      { t: 'sort', title: 'Does a magnet pull it?', ask: 'You walk through a workshop with a strong magnet in your hand. What does it pull on?', cats: ['Pulled', 'Not pulled'], miss: 'Not this one. Being a metal is not enough. Is there iron in it?', items: [
        ['A steel wrench', 0, 'Right. Tool steel is mostly iron.'],
        ['A copper water pipe', 1, 'Right. Copper has no domains that could line up.'],
        ['An aluminum car wheel', 1, 'Right. Aluminum is a metal, but not a magnetic one.'],
        ['A cast-iron pan', 0, 'Right. Iron is the best-known magnetic metal.'],
        ['A US five-cent coin, the \u201cnickel\u201d', 1, 'Right, and surprising. The coin is three quarters copper, and this mixture is not magnetic.'],
        ['A \u201ctin\u201d can of soup', 0, 'Right. The can is made of steel, with a very thin layer of tin or plastic on it.'],
        ['A brass key', 1, 'Right. Brass is copper and zinc. Neither of them is magnetic.']] },

      { t: 'practice', make: U.fresh((r, k) => {
        if (k % 3 === 0) {
          const where = r.pick(['Two bar magnets lie on a table', 'Two magnets sit on two toy cars', 'Two magnets float on pieces of cork in a bowl of water', 'Two magnets are glued into two small wooden boxes', 'Two magnets lie on a sheet of ice']), kind = r.pick([0, 1, 2]), a = r.pick([0, 1]), b = r.pick([0, 1]), pull = kind === 1 ? a !== b : a === b, P = Math.PI;
          const pic = kind === 0 ? two([[-.62, 0, a ? P : 0], [.62, 0, b ? P : 0]], 'Two magnets in one line. The left one has its ' + (a ? 'south' : 'north') + ' pole on the right side, the right one has its ' + (b ? 'north' : 'south') + ' pole on the left side.') : kind === 1 ? two([[0, -.27, a ? P : 0], [0, .27, b ? P : 0]], 'Two magnets side by side. The upper one has its north pole on the ' + (a ? 'left' : 'right') + ', the lower one on the ' + (b ? 'left' : 'right') + '.') : two([[0, -.32, a ? -P / 2 : P / 2], [0, .32, b ? -P / 2 : P / 2]], 'Two magnets, one above the other. The upper one has its ' + (a ? 'south' : 'north') + ' pole at the bottom, the lower one has its ' + (b ? 'north' : 'south') + ' pole on top.');
          const faces = kind === 1 ? (a === b ? 'Here equal poles lie next to each other.' : 'Here each north pole lies next to a south pole.') : pull ? 'A north pole faces a south pole here.' : 'Two equal poles face each other here.';
          return { ask: where + [', end to end.', ', side by side.', ', end to end.'][kind] + ' What do they do?', pic, a: pull ? 0 : 1, options: [['They pull each other.', pull ? 'Right. ' + faces : 'Look at the two poles that are closest to each other. ' + faces], ['They push each other away.', pull ? 'Look at the two poles that are closest to each other. ' + faces : 'Right. ' + faces], ['Nothing, because they do not touch.', 'Magnets act across a gap. They pull or push before they touch.']], fixed: true };
        }
        if (k % 3 === 1) {
          const t = r.pick([0, 1, 2]);
          if (t === 0) { const n = r.step(3, 14, 1); return { ask: 'A bar magnet falls on the floor and breaks into ' + n + ' pieces. How many north poles are there now?', ans: n, abs: .2, unit: 'north poles', traps: [[1, 'The other pieces are complete magnets too.'], [2 * n, 'That is the number of all poles together. The question asks only for the north poles.']], hint: 'Every piece is a complete magnet.', steps: ['Every piece has one north pole and one south pole.', n + ' pieces have ' + n + ' north poles.'] }; }
          if (t === 1) { const c = r.step(2, 12, 1); return { ask: 'You cut a long bar magnet straight across ' + c + ' times, at ' + c + ' different places. How many poles do all the pieces have together?', ans: 2 * (c + 1), abs: .2, unit: 'poles', traps: [[2 * c, 'Count the pieces again. One cut makes two pieces, two cuts make three.'], [c + 1, 'That is the number of pieces. Each one has two poles.']], hint: 'First find the number of pieces. One cut makes two pieces.', steps: [c + ' cuts make ' + (c + 1) + ' pieces.', '2 \u00d7 ' + (c + 1) + ' = ' + 2 * (c + 1) + ' poles'] }; }
          const l = r.pick([1.5, 2, 2.5, 3, 4]), n = r.step(3, 9, 1); return { ask: 'A bar magnet is ' + L.fix(l * n, l * n % 1 ? 1 : 0) + ' cm long. It is cut into pieces of ' + L.fix(l, l % 1 ? 1 : 0) + ' cm. How many poles do all the pieces have together?', ans: 2 * n, abs: .2, unit: 'poles', traps: [[n, 'That is the number of pieces. Each one has two poles.'], [2, 'That was so before the cuts. Now every piece has its own two poles.']], hint: 'How many pieces are there? Each one is a complete magnet.', steps: [L.fix(l * n, l * n % 1 ? 1 : 0) + ' / ' + L.fix(l, l % 1 ? 1 : 0) + ' = ' + n + ' pieces', '2 \u00d7 ' + n + ' = ' + 2 * n + ' poles'] };
        }
        const [name, Tc] = r.pick([['iron', 770], ['nickel', 358], ['cobalt', 1120], ['iron', 770], ['nickel', 358], ['copper', 0], ['aluminum', 0]]), T = Tc ? Math.max(20, 10 * Math.round((r() < .5 ? Tc * r.pick([.2, .45, .7, .88]) : Tc + r.pick([20, 40, 90, 150, 260])) / 10)) : r.pick([20, 50, 100, 150, 200, 250]), yes = Tc && T < Tc;
        return { ask: 'A piece of ' + name + ' has a temperature of ' + U.th(T) + ' \u00b0C. A strong magnet comes close. What happens? (Iron loses its magnetism at 770 \u00b0C, nickel at 358 \u00b0C, cobalt at 1,120 \u00b0C.)', fixed: true, a: yes ? 0 : Tc ? 1 : 2, options: [
          ['The magnet pulls it.', yes ? 'Right. It is below its Curie temperature, so its domains can line up.' : Tc ? 'Compare the two temperatures again. ' + U.th(T) + ' \u00b0C is above its Curie temperature.' : 'Only iron, nickel, cobalt and some mixtures with them are pulled.'],
          ['The magnet does not pull it, because it is too hot.', yes ? 'It is still below its Curie temperature of ' + U.th(Tc) + ' \u00b0C.' : Tc ? 'Right. Above ' + U.th(Tc) + ' \u00b0C its atoms move too wildly to stay in line.' : 'The magnet does not pull it, but not because of the heat. What about this metal when it is cold?'],
          ['The magnet does not pull it, at any temperature.', Tc ? (name[0].toUpperCase() + name.slice(1)) + ' is one of the magnetic metals. The temperature decides.' : 'Right. ' + name[0].toUpperCase() + name.slice(1) + ' has no domains, hot or cold.']] };
      }) },

      { t: 'check', qs: [
        { ask: 'A bar magnet is cut into three equal pieces. Which poles does the piece from the middle have?', a: 1, options: [['It has no poles, because the poles were at the ends.', 'The poles show at the ends, but the tiny magnets are everywhere in the bar.'], ['It has a north pole and a south pole.', 'Right. Its tiny magnets are in line, as in the other two pieces.'], ['It is weaker on one side, so it has only one pole.', 'No piece of a magnet ever has only one pole.']] },
        { ask: 'A heavy magnet from a loudspeaker pulls on a small fridge magnet with 2 N. How hard does the small one pull on the big one?', a: 2, options: [['Less than 2 N, because it is weaker', 'The big one is stronger, but a force always acts on both. What does Newton\u2019s third law say about the two forces?'], ['Not at all, only the strong one pulls', 'Hold a magnet in each hand. You feel the pull in both.'], ['With 2 N as well', 'Right. Each one pulls the other equally hard. The small one only gets moving more easily.']] },
        { ask: 'A steel paper clip is not a magnet. Why does a magnet pull it anyway?', a: 0, options: [['It turns the clip into a magnet for a while.', 'Right. It lines up domains in the clip. And the pole that forms in front is always the one that is pulled.'], ['It gives the clip an electric charge.', 'Poles are not charges. A magnet at rest does not move any charge onto the clip.'], ['It pulls on every kind of metal.', 'Try a copper wire or an aluminum can. Nothing happens.']] },
        { ask: 'Why should you not drop a good magnet or leave it in a fire?', a: 1, options: [['The magnetism flows out through tiny cracks in the metal.', 'Nothing flows out. Even a broken piece is a complete magnet.'], ['Shaking and heat bring its tiny magnets out of line.', 'Right. The iron is still there, but it is not in order anymore.'], ['It becomes heavier and loses its pull.', 'Its mass stays the same.']] }] },

      { t: 'book', secs: ['22.1', '22.2'], look: ['The picture of a magnet that is cut again and again.', 'How the domains look in a piece of iron before and after it becomes a magnet.', 'What the Curie temperature is.'], q: { ask: 'Above which temperature does iron lose its magnetism? Give it in \u00b0C.', ans: 770, unit: '\u00b0C', traps: [[1043, 'That is the temperature in kelvins. Subtract 273.'], [1418, 'That is in degrees Fahrenheit.'], [358, 'That is the value for nickel.']], hint: 'Look for the Curie temperature in section 22.2.', steps: ['The Curie temperature of iron is 770 \u00b0C, or 1,043 K.'] } },

      { t: 'tell', ask: 'A friend wants a magnet that has only a north pole. The plan is to saw off the south end. What do you tell your friend?', model: 'It will not work. The magnet is full of tiny magnets that all point the same way. Wherever you cut, there is a north end on one side of the cut and a south end on the other. So the piece with the north pole gets a new south pole right at the cut. You end up with two smaller magnets.', points: ['Every piece of a magnet has both poles.', 'The magnet consists of tiny magnets in line.', 'At the cut, a new north pole and a new south pole appear.'] }
    ]
  });
})();
