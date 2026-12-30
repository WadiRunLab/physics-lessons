/* Stop 1. A box on a board that is tilted: it slides when tan(angle) = coefficient of static friction, whatever its mass. OpenStax 5.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c5, G = U.G, el = L.el, MAX = 50, LEN = 1.2; /* the board is 1.2 m long and goes up to 50 degrees */

  /* the pairs of surfaces: name, coefficients (static, kinetic), color on black and on paper */
  const PAIR = { wood: ['Wood on wood', .5, .3, '#ffc857', '#9a5b00'], dry: ['Rubber on dry concrete', 1, .7, '#ff8fa3', '#b3273f'], snow: ['Waxed wood on wet snow', .14, .1, '#8fd8ff', '#0f6aa8'], x: ['Mystery pair', .7, .5, '#b9f27c', '#3f7a12'] };
  const tone = p => PAIR[p][D.c.ink === '#f3f3f8' ? 3 : 4], angle = p => U.atan(PAIR[p][1]);

  /* the notebook: the angle where the box slid, against its mass. For each pair a level line. open: the student has found the coefficient of the mystery pair */
  U.slopeBook = {
    cols: [['Surfaces', r => PAIR[r.p][0]], ['Mass', r => r.m + ' kg'], ['Slid at', r => L.fix(r.a, 1) + '\u00b0'], ['*\u03bc*_{s}', r => r.p === 'x' && !U.slopeBook.open ? '?' : L.fix(PAIR[r.p][1], 2)], ['tan of the angle', r => r.p === 'x' && !U.slopeBook.open ? '?' : L.fix(U.tan(r.a), 2)]], open: false, x: r => r.m, y: r => r.a, color: r => tone(r.p), same: (a, b) => a.p === b.p && a.m === b.m, max: 10, title: 'Where the box slid',
    axes: pts => ({ xr: [0, 21], yr: [0, 50], xt: [0, 5, 10, 15, 20], yt: [0, 10, 20, 30, 40, 50], xl: 'mass of the box (kg)', yl: 'angle where it slid (\u00b0)', curves: Object.keys(PAIR).filter(p => pts.filter(r => r.p === p).length > 1).map(p => ({ f: () => +angle(p).toFixed(1), c: tone(p) })) }),
    about: (f, pts) => Object.keys(PAIR).some(p => pts.filter(r => r.p === p).length > 1) ? 'The line is level. For the same two surfaces, the mass makes no difference.' : ''
  };

  /* ---------- drawings ---------- in the system of the board: x runs up along its surface, y points into it */
  const board = (g, n, kind) => {
    const T = 13, C = { wood: ['#c08a52', '#7c4f27'], dry: ['#8d92a3', '#474b5a'], snow: ['#8a5f3a', '#5a3a20'], x: ['#5b5f86', '#2c2f4c'] }[kind]; D.box(g, -10, 0, n + 10, T, 2, D.fade(g, 0, 0, 0, T, C));
    if (kind === 'wood') { for (let i = 0; i < 9; i++) { const a = U.dust(i) * n; D.line(g, a, 4 + 6 * U.dust(i + 30), Math.min(n - 4, a + n * .22), 4 + 6 * U.dust(i + 30), 'rgba(60,32,10,.4)', 1); } D.line(g, -10, .6, n, .6, '#e2b27a', 1.4); }
    if (kind === 'dry') { for (let i = 0; i < n / 4; i++) D.dot(g, U.dust(i) * n, 2 + 10 * U.dust(i + 200), .7 + .7 * U.dust(i + 90), U.dust(i + 50) > .5 ? 'rgba(20,22,32,.45)' : 'rgba(225,230,245,.4)'); D.line(g, -10, .6, n, .6, '#b8bdcd', 1.4); }
    if (kind === 'snow') { g.beginPath(); g.moveTo(-10, 6); for (let i = 0; i <= 40; i++) g.lineTo(-10 + (n + 10) * i / 40, 5 + 1.6 * Math.sin(i * 1.7) + U.dust(i)); g.lineTo(n, 0); g.lineTo(-10, 0); g.closePath(); g.fillStyle = '#eef6ff'; g.fill(); D.line(g, -10, .4, n, .4, '#ffffff', 1.6); }
    if (kind === 'x') { for (let i = 0; i * 34 < n - 20; i++) D.dot(g, 16 + i * 34, T / 2 + .5, 2.2, 'rgba(185,242,124,.8)'); D.line(g, -10, .6, n, .6, '#9aa0cf', 1.4); }
    D.box(g, n * .09 - 6, -15, 6, 15, 1.5, '#aab0c8'); /* the stop at the lower end */
  };
  const crate = (g, x, e, kind, m) => {
    const sole = Math.max(3, e * .09), C = { wood: ['#d8a263', '#9c6a38', '#f0c48c'], dry: ['#d8a263', '#9c6a38', '#f0c48c'], snow: ['#d8a263', '#9c6a38', '#f0c48c'], x: ['#8f96bb', '#4b5078', '#c3c9e8'] }[kind], y = -e, q = kind === 'dry' || kind === 'snow' ? sole : 0; D.box(g, x - e / 2, y, e, e - q, 2, D.fade(g, 0, y, 0, 0, [C[0], C[1]]), C[2], 1.2);
    if (kind !== 'x') { const b = e * .15; D.line(g, x - e / 2 + b, y + 1, x - e / 2 + b, -q - 1, 'rgba(70,38,12,.45)', 1); D.line(g, x + e / 2 - b, y + 1, x + e / 2 - b, -q - 1, 'rgba(70,38,12,.45)', 1); } if (q) D.box(g, x - e / 2, -q, e, q, 1, kind === 'dry' ? '#1b1d27' : '#5fb4ff');
    if (e > 46) D.text(g, m + ' kg', x, y + e * .2, { a: 'center', s: 13, b: 700, c: kind === 'x' ? '#fff' : '#2a1708' });
  };

  L.sims.board = lab => {
    const B = U.slopeBook, book = L.notebook(lab, B); let A = 0, st = 'rest', t = 0, holding = false, stuck = false, geo = null; const pair = () => PAIR[lab.v.p], crit = () => angle(lab.v.p), W = () => lab.v.m * G, pull = () => W() * U.sin(A), press = () => W() * U.cos(A), most = () => pair()[1] * press();
    const e = () => Math.cbrt(lab.v.m / 600), S = () => .57 * LEN - e() / 2, acc = () => G * (U.sin(A) - pair()[2] * U.cos(A)), slid = q => Math.min(S(), .5 * acc() * q * q); /* the edge of a wooden cube in m, how far it can slide, how far it has slid */
    const hidden = () => lab.v.p === 'x' && !B.open, back = () => { st = 'rest'; t = 0; lab.note(''); }, has = (p, m) => book.pts().some(r => r.p === p && (!m || r.m === m));
    const loose = () => {
      const p = lab.v.p, a = +crit().toFixed(1); A = crit(); st = 'slide'; t = 0; stuck = holding; lab.set('a', a); book.add({ p, m: lab.v.m, a }); lab.note('It broke loose at ' + L.fix(a, 1) + '\u00b0.' + (p === 'wood' && lab.v.m === 20 && !book.pts().some(r => r.p === 'wood' && r.m <= 10) ? ' Now try a light box, too, with 10 kg or less.' : ''), 'ok');
      if (p === 'wood') lab.hit('wood'); if (has('wood', 20) && book.pts().some(r => r.p === 'wood' && r.m <= 10)) lab.hit('mass'); if (has('dry') && has('snow') && has('wood')) lab.hit('best');
    };
    const check = () => {
      const v = lab.v.mu; if (lab.v.p !== 'x') { lab.note('This is about the mystery pair. Choose it first.', 'no'); return; } if (!has('x')) { lab.note('First find out at which angle the mystery pair slides.', 'no'); return; } if (!(v > 0)) { lab.note('Type your number first.', 'no'); return; }
      if (Math.abs(v - .7) < .0051) { B.open = true; book.show(); lab.note(''); lab.hit('x'); return; } const near = q => Math.abs(v - q) < .0061;
      lab.note(near(.574) ? 'You pressed sin. The last column of your notebook uses another key.' : near(.819) ? 'You pressed cos. The last column of your notebook uses another key.' : near(.778) || near(.35) ? 'The coefficient does not grow in step with the angle. Look at the last column of your notebook.' : near(.474) ? 'Your calculator is set to radians. Switch it to degrees: tan 45\u00b0 must give 1.' : near(1.428) || near(1.43) ? 'That is upside down.' : 'Not yet. Compare the last two columns of your notebook, for the pairs that you know.', 'no');
    };
    return {
      controls: [
        { k: 'p', type: 'pick', name: 'Box on board', def: 'wood', options: [['wood', 'Wood on wood'], ['dry', 'Rubber on concrete'], ['snow', 'Waxed wood on snow'], ['x', 'Mystery pair']] },
        { k: 'a', name: 'Angle of the board', min: 0, max: MAX, step: .1, jump: 1, def: 0, unit: '\u00b0', dec: 1 },
        { k: 'm', name: 'Mass of the box', min: 1, max: 20, step: 1, def: 2, unit: 'kg', dec: 0 },
        { k: 'mu', name: 'Your coefficient', min: 0, max: 1.5, step: .01, def: 0, unit: '', dec: 2, typed: true },
        { k: 'put', type: 'button', name: 'Put it back', press() { back(); lab.set('a', 0); } }, { k: 'go', type: 'button', name: 'Check my number', main: true, press: check }],
      change(k, hand) {
        if (k === 'p' || k === 'm') { back(); A = 0; if (lab.v.a) lab.set('a', 0); const x = lab.v.p === 'x'; lab.enable('mu', x); lab.enable('go', x); }
        if (k === 'a' && hand && st !== 'rest' && lab.v.a < crit() - .06) back();
      },
      meters: [{ name: 'Angle', val: () => L.fix(A, 1) + '\u00b0' }, { name: 'Pull along the board', val: () => L.num(pull()) + '\u00a0N' }, { name: 'Friction can hold', val: () => hidden() ? '?' : L.num(most()) + '\u00a0N' }],
      tasks: [
        { id: 'wood', ask: 'Tilt the board until the wooden box slides.', say: 'Wood on wood slides at 26.6\u00b0. Up to there, friction was just as big as the pull. At 26.6\u00b0 it reached its limit.' },
        { id: 'mass', ask: 'Now a box with a mass of 20 kg on the same board, ten times as heavy. Does it slide sooner?', hint: 'Set the mass to 20 kg and tilt the board again.', say: 'Again at 26.6\u00b0. The heavy box is pulled ten times as hard, and friction can also hold ten times as much.' },
        { id: 'best', ask: 'Test the other two known pairs. Which one holds on the steepest board?', count: () => ['wood', 'dry', 'snow'].filter(p => has(p)).length + ' of 3', say: 'Rubber on dry concrete holds best, up to 45.0\u00b0. Waxed wood on wet snow already slides at 8.0\u00b0.' },
        { id: 'x', ask: 'Find the coefficient of the mystery pair. Tilt the board, work it out, type it in and check it.', hint: 'Look at the last two columns of your notebook, for the pairs that you know. Your calculator has the key for it.', say: '0.70, the tangent of 35.0\u00b0. This pair is rubber on wet concrete. For every pair, the tangent of the angle is the coefficient.' }],
      height: w => w < 600 ? 304 : 390, start: () => { lab.ctl.p.box.classList.add('full'); lab.enable('mu', false); lab.enable('go', false); B.open = !!lab.memo.t.x; book.show(); }, extra: side => book.extra(side),
      describe: () => 'A box with a mass of ' + lab.v.m + ' kilograms lies on a board that is tilted by ' + L.fix(A, 1) + ' degrees: ' + pair()[0].toLowerCase() + '. The pull along the board is ' + L.num(pull()) + ' newtons' + (hidden() ? '. ' : ', and friction can hold up to ' + L.num(most()) + ' newtons. ') + (st === 'rest' ? 'The box rests.' : st === 'slide' ? 'The box slides down.' : 'The box has slid down to the lower end.'),
      tick(dt) {
        const to = lab.v.a, live = st === 'slide', up = to > A; /* a box breaks loose only while the board goes up */ if (Math.abs(A - to) > 1e-6 && !live) { const step = 130 * dt; A = Math.abs(to - A) <= step ? to : A + Math.sign(to - A) * step; }
        if (st === 'rest' && up && A >= crit() - .049) loose(); else if (live) { t += dt / 2; if (slid(t) >= S()) st = 'end'; } return st === 'slide' || Math.abs(A - lab.v.a) > .051;
      },
      grab: (x, y, w, h, r) => geo && Math.hypot(x - geo.hx, y - geo.hy) < 15 + r ? 'end' : null, drop: () => { holding = stuck = false; },
      drag: (q, x, y) => { holding = true; if (stuck) return; const v = Math.max(0, Math.min(MAX, Math.round(U.atan((geo.py - y) / Math.max(1, x - geo.px)) * 10) / 10)); if (v !== lab.v.a) lab.set('a', v, true); },
      draw(g, w, h) {
        const sm = w < 600, kind = lab.v.p, bw = sm ? 112 : 240, n = Math.min(w - bw - (sm ? 64 : 114), (h - (sm ? 58 : 66)) / 1.026), px = sm ? 22 : Math.max(54, (w - bw - n - 44) / 2), lw = n * .26, py = h - lw - (sm ? 26 : 30), k = n / LEN, ed = e() * k, x0 = n * .66, x = x0 - slid(st === 'end' ? 1e3 : t) * k, a = A * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a), P = (s, d) => [px + ux * s - uy * -d * 1, py + uy * s - ux * d]; geo = { px, py, hx: px + ux * (n + 2), hy: py + uy * (n + 2) }; /* P(s, d): a point s along the board and d above its surface */
        U.room(g, w, h, h - 12, { x: px + n * .5 });
        /* a scale for the angle */
        const R = n + (sm ? 17 : 21); g.beginPath(); g.arc(px, py, R, -MAX * Math.PI / 180, 0); g.strokeStyle = '#5d6480'; g.lineWidth = 1.3; g.stroke(); for (let q = 0; q <= MAX; q += 5) { const c = U.cos(q), s = U.sin(q), b = q % 10 === 0; D.line(g, px + c * R, py - s * R, px + c * (R + (b ? 7 : 4)), py - s * (R + (b ? 7 : 4)), '#8b90a8', 1.3); if (b) D.text(g, q + '\u00b0', px + c * (R + 10), py - s * (R + 11), { s: 12.5, a: 'left' }); }
        /* the stand, the board and the box */
        D.box(g, px - 5, py + 4, 10, h - 12 - py - 4, 2, D.fade(g, px - 5, 0, px + 5, 0, ['#4b5069', '#9aa0b8', '#3a3f56'])); D.box(g, px - 20, h - 17, 40, 6, 2, '#5b6079');
        g.save(); g.translate(px, py); g.rotate(-a); board(g, n, kind); if (st !== 'rest') for (let i = 0; i * .1 <= t + 1e-9; i++) D.dot(g, x0 - slid(i * .1) * k, 6.5, 2.7, D.c.gold); crate(g, x, ed, kind, lab.v.m); g.restore(); D.dot(g, px, py + 5, 4, '#dfe2ee');
        /* the forces: the weight is always drawn equally long */
        if (st !== 'end') {
          const [cx, cy] = P(x, ed / 2), f = (st === 'slide' ? pair()[2] * U.cos(A) : U.sin(A)) * lw, s = 13, al = U.sin(A) * lw, nl = U.cos(A) * lw, [ax, ay] = P(x - al, ed / 2), [nx, ny] = P(x, ed / 2 + nl);
          D.arrow(g, cx, cy, nx, ny, U.PALE, 3); D.arrow(g, cx, cy, cx, cy + lw, D.c.force, 3.4); if (al > 5) D.arrow(g, cx, cy, ax, ay, '#ffd0b4', 3.4); const [fx, fy] = P(x + ed / 2 + 2, 6), [gx, gy] = P(x + ed / 2 + 2 + f, 6); if (f > 5) D.arrow(g, fx, fy, gx, gy, U.HOLD, 3.6); D.dot(g, cx, cy, 3.6, '#fff');
          U.word(g, 'weight', cx + 7, Math.min(h - 9, cy + lw + 2), w - bw, { s, b: 600, c: D.c.force, halo: '#0b0e1a' }); U.word(g, sm ? 'normal' : 'normal force', nx, ny - 10, w - bw, { s, a: 'center', b: 600, c: U.PALE, halo: '#0b0e1a' });
          if (al > 17) U.word(g, 'pull', ax - 5, ay + 11, w - bw, { s, a: 'right', b: 600, c: '#ffd0b4', halo: '#0b0e1a' }); if (f > 13) { const [qx, qy] = P(x + ed / 2 + f * .5, -27); U.word(g, 'friction', qx - 8, qy, w - bw + 20, { s, b: 600, c: U.HOLD, halo: '#0b0e1a' }); }
        }
        D.handle(g, geo.hx, geo.hy, 'y');
        /* two bars: what pulls, and what friction can hold. They are compared with the weight, so a heavy box gives the same picture */
        const bx = w - bw + (sm ? 8 : 34), y1 = h - (sm ? 44 : 64), H = y1 - (sm ? 40 : 44), c1 = bx + (sm ? 20 : 34), c2 = bx + (sm ? 74 : 132), b = sm ? 32 : 46, Y = q => y1 - H * q / W(), lim = most(), pu = pull(), fr = st === 'slide' ? pair()[2] * press() : st === 'rest' ? pu : 0;
        D.line(g, bx - 4, y1, w - (sm ? 6 : 22), y1, '#6d7089', 1.3); D.box(g, c1 - b / 2, Y(pu), b, y1 - Y(pu), 2, D.fade(g, 0, Y(pu), 0, y1, ['#ffd0b4', '#c9774c'])); D.box(g, c2 - b / 2, Y(fr), b, y1 - Y(fr), 2, D.fade(g, 0, Y(fr), 0, y1, [U.HOLD, '#6d5fc4'])); if (!hidden()) { D.box(g, c2 - b / 2, Y(lim), b, y1 - Y(lim), 2, null, U.HOLD, 1.4); D.line(g, c2 - b / 2 - 6, Y(lim), c2 + b / 2 + 6, Y(lim), '#e4ddff', 3); D.text(g, 'limit', c2, Y(lim) - 11, { a: 'center', s: 13, b: 600, c: '#e4ddff' }); } else D.text(g, 'limit ?', c2, Y(Math.max(fr, pu)) - 14, { a: 'center', s: 13, b: 600, c: '#e4ddff' });
        D.line(g, c1 + b / 2 + 2, Y(pu), c2 - b / 2 - 2, Y(pu), 'rgba(255,208,180,.75)', 1.3, [4, 4]); D.text(g, 'pull', c1, y1 + 14, { a: 'center', s: 13, b: 600, c: '#ffd0b4' }); D.text(g, 'friction', c2, y1 + 14, { a: 'center', s: 13, b: 600, c: U.HOLD });
        if (!sm) { D.text(g, L.num(pu) + ' N', c1, y1 + 32, { a: 'center', s: 13, c: '#fff' }); D.text(g, st === 'end' ? '\u2013' : L.num(fr) + ' N', c2, y1 + 32, { a: 'center', s: 13, c: '#fff' }); }
        if (st !== 'rest') D.text(g, sm ? 'half speed' : 'half speed, a mark every 0.1 s', sm ? 8 : 16, 15, { s: 12.5, c: D.c.gold }); else { const X = sm ? 8 : 16, n = D.text(g, pair()[0].toLowerCase() + ': \u03bc', X, 15, { s: 13.5, b: 650, c: '#fff' }), q = D.text(g, 's', X + n + .5, 19, { s: 11, b: 650, c: '#fff' }); D.text(g, ' = ' + (hidden() ? '?' : L.fix(pair()[1], 2)), X + n + q + 1, 15, { s: 13.5, b: 650, c: '#fff' }); if (!sm || h > 300) D.text(g, 'weight not to scale', X, 34, { s: 12.5, c: '#9aa1bd' }); }
      }
    };
  };

  /* The weight on a slope, split into its two parts. The student turns the slope. */
  const split = d => {
    let a = 25; const M = 10, W = M * G, wrap = el('div', {}); d.append(wrap);
    const f = L.figure(wrap, {
      dark: true, height: w => w < 520 ? 230 : 262, label: 'A box with a mass of 10 kilograms on a slope. Its weight of 98 newtons is split into a part along the slope and a part into the slope.', cap: 'A box with a mass of 10.0 kg. Turn the slope with the slider. At 0\u00b0 all of the weight presses, and nothing pulls.',
      draw(g, w, h) {
        const sm = w < 520, n = Math.min(w * (sm ? .5 : .48), (h - 64) / .78), px = sm ? 16 : 40, py = h - 46, q = a * Math.PI / 180, ux = Math.cos(q), uy = -Math.sin(q), s = n * .52, e = 34, cx = px + ux * s + uy * e / 2, cy = py + uy * s - ux * e / 2, k = (sm ? 74 : 84) / W;
        U.poly(g, [[px, py], [px + n * ux, py], [px + n * ux, py + n * uy]], D.fade(g, 0, py + n * uy, 0, py, ['#59607f', '#2a2f45']), '#8b90a8', 1.3); if (a > 13) { g.beginPath(); g.arc(px, py, 40, -q, 0); g.strokeStyle = '#fff'; g.lineWidth = 1.3; g.stroke(); D.text(g, '\u03b8', px + 50 * Math.cos(q / 2), py - 50 * Math.sin(q / 2), { a: 'center', s: 14, i: 1, b: 600, c: '#fff' }); }
        g.save(); g.translate(cx, cy); g.rotate(-q); D.block(g, -e / 2, -e / 2, e, e, { c: '#a8763f' }); g.restore();
        const al = W * U.sin(a) * k, in_ = W * U.cos(a) * k, A = [cx - ux * al, cy - uy * al], I = [cx + Math.sin(q) * in_, cy + ux * in_]; D.line(g, A[0], A[1], cx, cy + W * k, '#7d829b', 1.2, [4, 4]); D.line(g, I[0], I[1], cx, cy + W * k, '#7d829b', 1.2, [4, 4]);
        D.arrow(g, cx, cy, I[0], I[1], '#8fc9ff', 3.6); if (al > 3) D.arrow(g, cx, cy, A[0], A[1], '#ffd0b4', 3.6); D.arrow(g, cx, cy, cx, cy + W * k, D.c.force, 3.6); D.dot(g, cx, cy, 3.6, '#fff');
        const tx = sm ? w * .6 : w * .56, row = (i, c, s1, s2) => { const y = (sm ? 40 : 50) + i * (sm ? 56 : 54); D.line(g, tx, y, tx + 20, y, c, 4); D.text(g, s1, tx, y + 17, { s: 13, c: D.c.soft }); D.text(g, s2, tx + 28, y, { s: 14, b: 700, c: '#fff' }); };
        row(0, D.c.force, 'the whole weight', L.fix(W, 1) + ' N'); row(1, '#ffd0b4', sm ? 'pulls: mg sin \u03b8' : 'pulls along the slope: mg sin \u03b8', L.fix(W * U.sin(a), 1) + ' N'); row(2, '#8fc9ff', sm ? 'presses: mg cos \u03b8' : 'presses into the slope: mg cos \u03b8', L.fix(W * U.cos(a), 1) + ' N');
      }
    });
    const out = el('output', {}), r = el('input', { type: 'range', min: 0, max: 50, step: 1, value: a, 'aria-label': 'Angle of the slope', oninput: () => { a = +r.value; put(); } }), put = () => { r.style.setProperty('--at', a * 2 + '%'); out.textContent = '\u03b8 = ' + a + '\u00b0'; r.setAttribute('aria-valuetext', a + ' degrees'); f.view.paint(); };
    wrap.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  /* for the problems: what lies on what, and at which angles it can break loose */
  const START = [['A phone lies on a book. You tilt the book slowly', 'the phone', 16, 30], ['A wooden crate stands on a ramp. The movers raise the ramp slowly', 'the crate', 20, 31], ['A plate stands on a tray. The waiter tilts the tray slowly', 'the plate', 16, 25], ['A toolbox stands on the bed of a truck. The bed goes up slowly', 'the toolbox', 20, 34], ['A rubber eraser lies on a ruler. You tilt the ruler slowly', 'the eraser', 28, 41], ['You pour dry sand onto a pile. The pile gets steeper and steeper', 'the sand on its side', 30, 36]];
  const HOLD = [['A wooden crate stands on a wooden ramp', 'the ramp', .4, .6], ['A rubber mat lies on a painted wooden ramp', 'the ramp', .55, .8], ['A roofer stands on a wooden roof in dry work shoes', 'the roof', .7, .95], ['A steel toolbox stands on the steel bed of a dump truck', 'the bed', .45, .65], ['A stack of plywood lies on a flatbed trailer that is parked on a slope', 'the slope', .35, .55]];
  const STAY = [['A car stands on an icy street with its brakes on', 'The car', .15, 4, 14], ['A car stands on the wet concrete ramp of a test track with its brakes on', 'The car', .7, 18, 45], ['A crate full of tools stands on a wooden ramp', 'The crate', .5, 15, 38], ['A sled with waxed wooden runners stands on wet snow', 'The sled', .14, 3, 14], ['A roofer stands on a wooden roof in dry shoes', 'The roofer', .9, 25, 52], ['A metal ladder lies on a wooden roof', 'The ladder', .5, 15, 38]];

  L.stop({
    id: 'slope', n: 1, title: 'How steep before it slides?', why: 'You tilt a board, and at some angle the box on it lets go. Does a heavy box let go sooner?', secs: ['5.1'], min: 20,
    gist: 'A thing on a slope slides when the tangent of the angle reaches the coefficient of static friction. Its mass makes no difference.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'A heavy box stands on the floor. You push it gently from the side, and it does not move. How big is the friction on the box?', a: 1, options: [['Zero, because nothing moves', 'Then your push would be the only force along the floor, and the box would start to move.'], ['As big as your push', 'Right. The box stays at rest, so the two forces cancel. Friction is just as big as it has to be.'], ['Bigger than your push', 'Then the box would start to move toward you.']] } },

      { t: 'guess', ask: 'A light box and a heavy box of the same wood stand on a board. You tilt the board slowly. Which one slides first?', a: 2, options: [
        { t: 'The light one', say: 'A light box is easier to push, but here both slide at the same angle. The light box is pulled less, and friction can also hold less.' },
        { t: 'The heavy one', say: 'The heavy box is pulled harder, that is true. But it also presses harder on the board, so friction can hold more. Both slide at the same angle.' },
        { t: 'Both at the same angle', say: 'Yes. The heavy box is pulled harder, but it also presses harder on the board. So friction can hold more, in the same proportion.' }] },

      { t: 'text', title: 'Friction has a limit', body: [
        '<p>As long as nothing slides, <b>static friction</b> is just as big as it has to be. But it has a limit. The limit depends on how hard the two surfaces are pressed together, and on what they are made of:</p>',
        '<div class="eq">*f*_{s} \u2264 *\u03bc*_{s}*N* <small>*N* is the <b>normal force</b>, the push of the surface against the thing on it, straight out of the surface. (Here *N* does not stand for newtons.) *\u03bc*_{s} (say \u201cmew\u201d) is the <b>coefficient of static friction</b>, a number without a unit that belongs to the two surfaces.</small></div>',
        '<p>Once things slide, <b>kinetic friction</b> takes over:</p><div class="eq">*f*_{k} = *\u03bc*_{k}*N* <small>For most surfaces *\u03bc*_{k} is smaller than *\u03bc*_{s}. So it takes more to start a slide than to keep it going.</small></div>'] },

      { t: 'lab', sim: 'board', title: 'Tilt the board', intro: 'Drag the end of the board up until the box slides. The picture shows the coefficient of static friction for each pair of surfaces. Your notebook also shows the tangent of the angle. That is what your calculator gives when you press tan.' },

      { t: 'text', title: 'The mass drops out', verdict: true, body: [
        '<p>On a slope the weight does two jobs at once. One part pulls the box down along the slope. The other part presses it into the slope.</p><p>How big the parts are depends on the angle of the slope, *\u03b8* (say \u201ctheta\u201d). The keys sin and cos of your calculator turn this angle into two numbers from 0 to 1. The weight is *mg*, the mass times *g* = 9.80 m/s^{2}. So the pull is *mg* sin *\u03b8*, and the pressing part is *mg* cos *\u03b8*.</p>', split,
        '<p>The normal force is as big as the pressing part, *mg* cos *\u03b8*. So friction can hold up to *\u03bc*_{s}*mg* cos *\u03b8*. The box slides when the pull reaches this limit:</p><div class="eq">*mg* sin *\u03b8* = *\u03bc*_{s}*mg* cos *\u03b8* <small>*mg* is on both sides, so it cancels. That is why the mass makes no difference.</small></div><div class="eq">tan *\u03b8* = *\u03bc*_{s} <small>Because sin *\u03b8* divided by cos *\u03b8* is tan *\u03b8*, the <b>tangent</b> of the angle.</small></div>',
        '<p><b>Check your calculator:</b> tan 45\u00b0 must give 1. If it does not, it is not set to degrees. The key tan^{\u22121} goes the other way, from the number back to the angle: tan^{\u22121} 0.50 = 26.6\u00b0.</p>',
        '<p>Why did the box get faster and faster? Once it slides, only kinetic friction is left. It is smaller than the pull. What is left over is the <b>net force</b>, and it makes the box faster.</p>'] },

      { t: 'sort', title: 'Does it hold?', ask: 'Press tan for the angle and compare it with the coefficient of static friction.', cats: ['It stays', 'It slides'], miss: 'Compare again. It slides when the tangent of the angle is bigger than the coefficient.', items: [
        ['A wooden crate on a wooden ramp of 20\u00b0, *\u03bc*_{s} = 0.50', 0, 'Right. tan 20\u00b0 is 0.36, less than 0.50.'],
        ['Skis on wet snow, straight down a slope of 10\u00b0, *\u03bc*_{s} = 0.14', 1, 'Right. tan 10\u00b0 is 0.18, more than 0.14.'],
        ['A steel toolbox on a wooden ramp of 30\u00b0, *\u03bc*_{s} = 0.50', 1, 'Right. tan 30\u00b0 is 0.58, more than 0.50.'],
        ['The same toolbox with twice as many tools in it, on a ramp of 25\u00b0', 0, 'Right. tan 25\u00b0 is 0.47, less than 0.50. The tools make no difference.'],
        ['A car with its brakes on, on a dry concrete street of 19\u00b0, *\u03bc*_{s} = 1.0', 0, 'Right. tan 19\u00b0 is 0.34. Streets are hardly ever steeper than that, so a dry one leaves a lot in reserve.']] },

      { t: 'example', title: 'When does the load slide?', ask: 'A steel block lies on the steel bed of a dump truck, with *\u03bc*_{s} = 0.60 and *\u03bc*_{k} = 0.30. The driver tilts the bed slowly. At which angle does the block slide, and how quickly does it speed up then?', steps: [
        ['It slides when the tangent of the angle reaches the coefficient of static friction.', 'tan *\u03b8* = 0.60'],
        ['Go from the number back to the angle.', '*\u03b8* = tan^{\u22121} 0.60 = 31.0\u00b0'],
        ['Now it slides, so kinetic friction counts. Pull minus friction is the net force. The acceleration is the net force divided by the mass (Newton\u2019s second law), and *m* cancels again.', '*a* = *g* sin *\u03b8* \u2212 *\u03bc*_{k}*g* cos *\u03b8*'],
        ['Put in sin 31.0\u00b0 = 0.515 and cos 31.0\u00b0 = 0.857.', '*a* = 9.80 \u00d7 0.515 \u2212 0.30 \u00d7 9.80 \u00d7 0.857 = 2.5 m/s^{2}'],
        ['That is as much as a car that speeds up briskly. Nobody should stand behind the truck.', '']] },

      { t: 'faded', ask: 'A wooden crate with a mass of 40.0 kg stands on a wooden loading ramp at 20.0\u00b0. The coefficient of static friction is 0.500. You need sin 20.0\u00b0 = 0.342 and cos 20.0\u00b0 = 0.940.', lines: [
        { line: 'The part of the weight that pulls the crate down along the ramp:', ans: 392 * .342, unit: 'N', traps: [[392, 'That is the whole weight. Only the part *mg* sin *\u03b8* pulls along the ramp.'], [392 * .94, 'That is the part that presses into the ramp. For the pull, take sin *\u03b8*.'], [40 * .342, 'You used the mass. First find the weight in newtons.']], hint: 'First the weight *mg*. Then multiply by sin *\u03b8*.', steps: ['*mg* = 40.0 \u00d7 9.80 = 392 N', '*mg* sin *\u03b8* = 392 \u00d7 0.342 = 134 N'] },
        { line: 'The most that static friction can hold:', ans: 392 * .94 * .5, unit: 'N', traps: [[196, 'That is 0.500 times the whole weight. On a slope, only the part *mg* cos *\u03b8* presses on the ramp.'], [392 * .94, 'That is the normal force. Multiply it by *\u03bc*_{s}.'], [392 * .342 * .5, 'You took the pull along the ramp. Friction depends on the part that presses into the ramp.']], hint: 'The normal force is *mg* cos *\u03b8*. Multiply it by *\u03bc*_{s}.', steps: ['*N* = 392 \u00d7 0.940 = 368.5 N', '*\u03bc*_{s}*N* = 0.500 \u00d7 368.5 = 184 N'], say: 'Right. That is more than the pull, so the crate stays.' },
        { line: 'The crate stays where it is. How big is the friction on it?', ans: 392 * .342, unit: 'N', traps: [[392 * .94 * .5, 'That is the most it <i>could</i> be. The crate rests, so how big does friction have to be?'], [392 * .94 * .5 - 392 * .342, 'That is how much is still in reserve.'], [0, 'Without friction, the pull would set the crate in motion.']], hint: 'The crate is at rest, so the forces along the ramp cancel.', steps: ['The crate is at rest, so friction = pull = 134 N'], say: 'Right. Friction is as big as it has to be, and not bigger.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        if (k % 3 === 0) { const [s, who, lo, hi] = r.pick(START), a = r.step(lo, hi, .5), m = U.tan(a), at = L.fix(a, 1) + '\u00b0'; return { ask: s + ', and at ' + at + ' ' + who + ' starts to slide. What is the coefficient of static friction?', ans: m, unit: '', traps: [[U.sin(a), 'You pressed sin. The rule is tan *\u03b8* = *\u03bc*_{s}.'], [1 / m, 'That is upside down.'], [a / 45, 'The coefficient does not grow in step with the angle. Press tan.'], [Math.tan(a), 'Your calculator is set to radians. Switch it to degrees: tan 45\u00b0 must give 1.'], [U.atan(a), 'You pressed tan^{\u22121}. That key goes from the coefficient to the angle. Here you have the angle.']], hint: 'At the angle where it starts to slide, tan *\u03b8* = *\u03bc*_{s}.', steps: ['*\u03bc*_{s} = tan *\u03b8*', '*\u03bc*_{s} = tan ' + at + ' = ' + L.num(m)] }; }
        if (k % 3 === 1) { const [s, what, lo, hi] = r.pick(HOLD), m = r.step(lo, hi, .005), a = U.atan(m), mt = L.fix(m, 3); return { ask: s + '. The coefficient of static friction is ' + mt + '. How steep can ' + what + ' get before the slide begins?', ans: a, unit: '\u00b0', traps: [[Math.asin(m) * 180 / Math.PI, 'You pressed sin^{\u22121}. The rule is tan *\u03b8* = *\u03bc*_{s}.'], [Math.atan(m), 'That is the angle in radians. Set your calculator to degrees: tan 45\u00b0 must give 1.'], [45 * m, 'The angle does not grow in step with the coefficient. Press tan^{\u22121}.'], [U.tan(m), 'You pressed tan. To go from the coefficient back to the angle, press tan^{\u22121}.']], hint: 'The slide begins when tan *\u03b8* = *\u03bc*_{s}. The key tan^{\u22121} leads back to the angle.', steps: ['tan *\u03b8* = ' + mt, '*\u03b8* = tan^{\u22121} ' + mt + ' = ' + L.fix(a, 1) + '\u00b0'] }; }
        let s, who, m, lo, hi, a, t; do { [s, who, m, lo, hi] = r.pick(STAY); a = r.step(lo, hi, 1); t = U.tan(a); } while (Math.abs(t - m) < .024); const goes = t > m, T = L.fix(t, 2), M = L.fix(m, 2), tan = 'tan ' + a + '\u00b0 is ' + T;
        return { ask: s + '. The slope is ' + a + '\u00b0, and *\u03bc*_{s} is ' + M + '. What happens?', a: goes ? 0 : 1, options: [
          [who + ' slides.', goes ? 'Right. ' + tan + ', and that is more than ' + M + '.' : 'Compare the numbers: ' + tan + '. Is that more than ' + M + '?'],
          [who + ' stays.', goes ? 'Compare the numbers: ' + tan + '. Can friction hold that?' : 'Right. ' + tan + ', and that is less than ' + M + '.'],
          ['That depends on the mass.', 'A bigger mass means a stronger pull, but friction can also hold more. The mass cancels. Compare tan ' + a + '\u00b0 with ' + M + '.']] };
      }) },

      { t: 'check', qs: [
        { ask: 'A parked car, with all four wheels locked, just barely holds on a sloping, icy street. Four people get in very carefully. What happens?', a: 0, options: [['It still just holds.', 'Right. The pull down the street grows, and what friction can hold grows just as much.'], ['It slides, because it is heavier now.', 'It is pulled harder, yes. But what does the extra weight do to the grip of the tires?'], ['It now has more grip in reserve.', 'The tires are pressed on harder, yes. But the pull down the street has grown, too.']] },
        { ask: 'A box rests on a tilted board. The pull along the board is 20 N, and friction could hold up to 45 N. How big is the friction?', a: 1, options: [['45 N', 'Then friction would win, and the box would start to move up the board.'], ['20 N', 'Right. The box is at rest, so friction is just as big as the pull.'], ['25 N', 'That is what is left in reserve.']] },
        { ask: 'You tilt the board more and more. What happens to the normal force on the box?', a: 2, options: [['It stays as big as the weight.', 'That is true only while the board is level.'], ['It gets bigger.', 'Think of a board that is almost upright. How hard does the box press against it?'], ['It gets smaller.', 'Right. Less of the weight presses into the board. So friction can hold less and less while the pull grows.']] },
        { ask: 'A wooden box breaks loose on a wooden board at 26.6\u00b0, and the board stays at this angle. What does the box do now?', a: 0, options: [['It gets faster and faster.', 'Right. Kinetic friction is smaller than the pull, so a net force is left over.'], ['It slides at a steady speed.', 'Then friction would be as big as the pull. Which coefficient counts while it slides?'], ['It stops again after a moment.', 'For that, friction would have to be bigger than the pull.']] }] },

      { t: 'book', secs: ['5.1'], look: ['The table with the coefficients of friction. Each pair of surfaces has two numbers. Which of the two is bigger?', 'What the book says about surfaces that look smooth but are rough up close.'], q: { ask: 'The table has a line for shoes on wood. How steep can a wooden ramp be before your shoes start to slip?', ans: U.atan(.9), unit: '\u00b0', traps: [[U.atan(.7), 'You used the coefficient of kinetic friction. Your shoes should not start to slide, so take the static one.'], [U.atan(.1), 'That is for shoes on ice.'], [Math.asin(.9) * 180 / Math.PI, 'You pressed sin^{\u22121}. The rule is tan *\u03b8* = *\u03bc*_{s}.'], [.9, 'That is the coefficient. Which angle belongs to it?']], hint: 'Take the coefficient of static friction for shoes on wood. Then press tan^{\u22121}.', steps: ['The table gives *\u03bc*_{s} = 0.9 for shoes on wood.', '*\u03b8* = tan^{\u22121} 0.9 = 42.0\u00b0'], say: 'Right. On ice, with a coefficient of 0.1, they slip at less than 6\u00b0.' } },

      { t: 'tell', ask: 'A mover says: \u201cFor the heavy crate we can make the ramp steeper. It presses down harder, so it won\u2019t slide.\u201d What do you answer?', model: 'The heavy crate does press harder on the ramp, so friction can hold more. But its weight also pulls harder down the ramp, and both grow in step. So it slides at the same angle as a light crate of the same material. What counts is the coefficient of static friction, because the slide begins when the tangent of the angle reaches it.', points: ['More weight means more friction, but also a stronger pull down the ramp.', 'Both grow in step, so the mass cancels.', 'The slide begins when tan *\u03b8* = *\u03bc*_{s}.'] }
    ]
  });
})();
