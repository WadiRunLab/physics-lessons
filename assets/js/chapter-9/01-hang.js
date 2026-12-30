/* Stop 1. The first condition for equilibrium: a traffic light on a cable, and a ring that three cords pull at. OpenStax 9.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c9, F = L.frac;

  /* ---------- a traffic light on a cable ----------
     Weight 120 N, poles 10.0 m apart, s: the sag in meters. Each half of the cable pulls along its own line. The upward part of this pull is always 60 N,
     so the sideways part is 60 N x 5.00 m / s, because the pull has the slope of the cable. The weight of the cable is left out. */
  const W = 120, HALF = 5, LIMIT = 1000, LINE = 4.2, flat = s => W / 2 * HALF / s, pull = s => Math.hypot(W / 2, flat(s)); /* LINE: how deep the safety line hangs when it holds the light */

  const signal = (g, x, y, s, on) => {
    D.line(g, x, y, x, y + s * .14, '#c4c9da', 2.4); D.box(g, x - s * .2, y + s * .1, s * .4, s * .9, s * .07, D.fade(g, x - s * .2, 0, x + s * .2, 0, ['#e7bb48', '#bd8e22', '#6f5012']), '#f6d988', 1);
    [['r', '#ff5a4e', [255, 80, 70]], ['y', '#ffcf45', [255, 200, 70]], ['g', '#58f295', [80, 240, 145]]].forEach(([k, c, q], i) => { const cy = y + s * (.265 + .285 * i), r = s * .108, lit = on === k; D.dot(g, x, cy, r * 1.16, '#231b0a'); D.dot(g, x, cy, r, lit ? c : '#3a3018'); if (lit) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, cy, s * .62, q, .75); g.globalCompositeOperation = 'source-over'; } g.beginPath(); g.arc(x, cy, r * 1.2, Math.PI * 1.02, Math.PI * 1.98); g.strokeStyle = '#2a2008'; g.lineWidth = Math.max(1.6, s * .036); g.stroke(); });
  };
  /* a street at night: sky, houses with a few lit windows, the road */
  const street = (g, w, h, y) => {
    g.fillStyle = D.fade(g, 0, 0, 0, y, ['#060a1a', '#0f1833', '#22305a']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .42, w < 600 ? 26 : 60, 'cable'); const r = L.rng(21); let x = -14;
    while (x < w) { const a = 34 + r() * 46, b = y * (.16 + .3 * r()); g.fillStyle = D.fade(g, 0, y - b, 0, y, ['#0b1227', '#111a35']); g.fillRect(x, y - b, a, b); for (let q = x + 7; q < x + a - 8; q += 11) for (let p = y - b + 8; p < y - 12; p += 14) if (r() < .2) { g.fillStyle = r() < .7 ? 'rgba(255,214,130,.5)' : 'rgba(150,190,255,.34)'; g.fillRect(q, p, 4.6, 6.4); } x += a + 1 + r() * 5; }
    g.fillStyle = D.fade(g, 0, y, 0, h, ['#2a2e3f', '#151823']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#7c84a3', 1.4);
  };
  /* The three arrows head to tail: the weight down, then the right half, then the left half. With H newtons sideways. They always close. */
  const closed = (g, x, y, w, h, H, names) => {
    const k = Math.min(w / H, h / W), a = W * k, x0 = x + (w - H * k) / 2, y0 = y + (h - a) / 2, x1 = x0 + H * k, lw = names ? 3.4 : 2.8; D.arrow(g, x0, y0, x0, y0 + a, D.c.force, lw); D.arrow(g, x0, y0 + a, x1, y0 + a / 2, D.c.gold, lw); D.arrow(g, x1, y0 + a / 2, x0, y0, D.c.gold, lw); return { x0, y0, a, x1 };
  };

  L.sims.cable = lab => {
    let G = null, off = null, fall = null, from = 0, y = 2, still = 0; const s = () => lab.v.s, T = () => fall == null ? pull(s()) : pull(LINE), side = () => fall == null ? flat(s()) : flat(LINE), one = () => !!lab.memo.one;
    const snap = () => { fall = 0; from = s(); lab.enable('s', false); lab.note('The cable broke. With this sag it would have to pull with ' + L.fix(pull(from), 0) + ' N, but it can take only 1,000 N. The safety line catches the light.', 'no'); };
    return {
      controls: [{ k: 's', name: 'Sag', min: .25, max: 4, step: .01, def: 2, unit: 'm', dec: 2 }],
      change(k, byHand) { still = 0; if (fall == null && pull(s()) > LIMIT) snap(); else if (byHand && fall == null) lab.note(''); },
      meters: [{ name: 'Tension in each half', val: () => L.fix(T(), 0) + '\u00a0N' }, { name: 'Its upward part', val: () => '60\u00a0N' }, { name: 'Its sideways part', val: () => L.fix(side(), 0) + '\u00a0N' }],
      tasks: [
        { id: 'equal', ask: 'Find the sag at which each half of the cable pulls just as hard as the light weighs: with 120 N.', when: () => fall == null && Math.round(pull(s())) === W, say: 'At a sag of about 2.9 m each half pulls with 120 N. Now all three forces are equal, and each half of the cable slopes at 30\u00b0.', hint: 'Let the light hang lower or higher, and watch the tension. The buttons \u2212 and + move it by one centimeter.' },
        { id: 'hundred', ask: 'Can it be less than the weight? Find the sag at which each half pulls with only 100 N.', when: () => fall == null && Math.round(pull(s())) === 100, say: 'At a sag of about 3.75 m each half pulls with only 100 N. The lower the light hangs, the more the cable points upward. But the tension never gets below 60 N, because each half has to carry half of the weight.', hint: 'When the tension was 120 N, the sag was 2.9 m. Which way did the tension go down?' },
        { id: 'halve', ask: 'Now pull the cable tighter. Set the sag to 1.00 m and note the tension. Then halve the sag.', count: () => (one() ? 1 : 0) + ' of 2', when: () => one() && Math.abs(s() - .5) < .001, say: 'The tension went from 306 N to 603 N. Half the sag, about twice the tension.', hint: 'First stay at 1.00 m for a moment, then go to 0.50 m. The buttons \u2212 and + move by one centimeter.' },
        { id: 'flat', ask: 'This cable breaks at 1,000 N. How flat can you hang the light? Go slowly.', when: () => fall == null && Math.abs(s() - .31) < .001, hold: 1, say: 'At a sag of 0.31 m each half pulls with 970 N. One centimeter flatter, and it breaks. That is about eight times the weight of the light.', hint: 'Make the sag smaller, one centimeter at a time, and stop just before 1,000 N.' }],
      height: w => w < 600 ? 360 : 380,
      describe: () => 'A traffic light with a weight of 120 newtons hangs in the middle of a cable between two poles, 10 meters apart. ' + (fall != null ? 'The cable is broken. The light hangs on a safety line.' : 'The sag is ' + L.fix(s(), 2) + ' meters. Each half of the cable pulls with ' + L.fix(T(), 0) + ' newtons: 60 newtons upward and ' + L.fix(side(), 0) + ' newtons sideways. The three arrows, put head to tail, make a closed triangle.'),
      hand: () => G && [G.cx, G.y(y) + G.size * .55], /* for the automatic student */
      grab: (px, py, w, h, r) => G && fall == null && Math.abs(px - G.cx) < 20 + r && py > G.y(y) - r && py < G.y(y) + G.size + r ? 'light' : null,
      drag: (q, px, py) => { if (fall != null) return; if (off == null) off = py - G.y(s()); const v = +U.lim((py - off - G.ya) / G.S, .25, 4).toFixed(2); if (v !== s()) lab.set('s', v, true); }, drop() { off = null; },
      tick(dt) {
        if (fall != null) { fall += dt; y = LINE - (LINE - from) * (1 + 3.4 * fall) * Math.exp(-3.4 * fall); if (fall > 3.4) { fall = null; off = null; lab.enable('s', true); lab.set('s', .6); lab.note('Here is a new cable. It breaks at 1,000 N, too.'); } return true; }
        y = s(); if (!one() && Math.abs(s() - 1) < .001 && lab.memo.t.hundred) { still += dt; if (still > .6) { lab.memo.one = 1; lab.save(); lab.drawTasks(); } return true; } return false;
      },
      draw(g, w, h) {
        const sm = w < 600, sw = sm ? w : w * .64, road = h - (sm ? 15 : h < 300 ? 13 : 22), ya = sm ? 32 : h < 300 ? 34 : 46, S = Math.min((sw - (sm ? 34 : 48)) / 10, (road - ya - (sm ? 62 : 70)) / (LINE + .15)), cx = sw / 2, x1 = cx - HALF * S, x2 = cx + HALF * S, size = Math.max(46, 1.45 * S), Y = v => ya + v * S, broke = fall != null, hy = Y(y), k = .95 * HALF * S / LIMIT; G = { cx, ya, S, size, y: Y };
        street(g, w, h, road); D.car(g, x2 - S * 1.35, road + 5, S * 2.1, { face: -1, c: '#4d7fe0', lamp: .8 });
        /* poles */
        [x1, x2].forEach(x => { D.box(g, x - 3.5, ya - 14, 7, road - ya + 16, 2, D.fade(g, x - 3.5, 0, x + 3.5, 0, ['#525a76', '#cbd1e4', '#4a516c'])); D.box(g, x - 7, road - 5, 14, 8, 2, '#5f6786'); D.dot(g, x, ya, 4, '#e8ecf8'); });
        /* the safety line: it hangs loose as long as the cable holds. Its half is as long as from a pole to the light at 4.2 m */
        const len = Math.hypot(HALF, LINE); [x1, x2].forEach(x => { const c = Math.hypot(HALF, y), droop = c * Math.sqrt(Math.max(0, .375 * (len / c - 1))) * S, mx = (x + cx) / 2, my = (ya + hy) / 2 + droop * 2; g.beginPath(); g.moveTo(x, ya); g.quadraticCurveTo(mx, my, cx, hy); g.strokeStyle = broke ? '#dfe5f6' : 'rgba(190,200,230,.3)'; g.lineWidth = broke ? 1.8 : 1.1; g.stroke(); });
        /* the cable, or what is left of it */
        const hot = D.mixed('#d5daea', '#ff6a4c', (T() - 600) / 420); if (!broke) { D.line(g, x1, ya, cx, hy, hot, 2.6); D.line(g, cx, hy, x2, ya, hot, 2.6); } else { const q = Math.min(1, fall * 1.6); [[x1, 1], [x2, -1]].forEach(([x, d]) => { const l = 3.6 * S; g.beginPath(); g.moveTo(x, ya); g.bezierCurveTo(x + d * l * .4 * (1 - q), ya + l * .3 * q, x + d * (l * .7 * (1 - q) + 6), ya + l * .7 * q, x + d * (l * (1 - q) + 13), ya + l * q); g.strokeStyle = '#d5daea'; g.lineWidth = 2.4; g.stroke(); }); }
        if (!sm && !broke && h > 330) { const c = Math.hypot(HALF, y); D.text(g, 'loose safety line', x1 + HALF * S * .5, (ya + hy) / 2 + c * Math.sqrt(Math.max(0, .375 * (len / c - 1))) * S + 14, { a: 'center', s: 12.5, c: 'rgba(200,210,238,.75)', halo: '#0b1022' }); } signal(g, cx, hy, size, broke ? 'r' : T() > 700 ? 'y' : 'g');
        /* the three forces on the light, all to the same scale */
        const t = T(), c = Math.hypot(HALF, y), ux = HALF / c, uy = y / c, n = t * k, low = hy + size + 2; D.arrow(g, cx, low, cx, low + W * k, D.c.force, 4); D.text(g, '120 N', cx + 11, low + W * k * .62, { s: 14, b: 700, c: D.c.force, halo: '#0b1022' });
        [1, -1].forEach(d => { D.arrow(g, cx, hy, cx + d * ux * n, hy - uy * n, D.c.gold, 4.2); D.text(g, L.fix(t, 0) + ' N', cx + d * Math.max(size * .2 + 9, ux * n * .55 + uy * 15), Math.min(hy + 17, hy - uy * n * .55 + ux * 16), { a: d > 0 ? 'left' : 'right', s: 14, b: 700, c: D.c.gold, halo: '#0b1022' }); });
        if (!broke) { D.line(g, x1, ya, x2, ya, 'rgba(255,255,255,.25)', 1, [4, 4]); D.handle(g, cx - size * .2 - 14, hy + size * .68, 'y', { r: 9.5 }); }
        /* head to tail */
        const H = flat(broke ? LINE : y); if (sm) { const bw = 116, bh = Math.min(104, road - Y(2.5) - 6), bx = 8, by = road - bh - 5; D.box(g, bx, by, bw, bh, 6, 'rgba(6,9,20,.82)', '#36406a', 1); D.text(g, 'head to tail', bx + bw / 2, by + 13, { a: 'center', s: 12.5, c: '#c6cbe0' }); closed(g, bx + 10, by + 25, bw - 20, bh - 34, H); } else {
          const bx = sw + 8, bw = w - bx - 14, by = h < 300 ? 14 : 26, bh = road - by - (h < 300 ? 14 : 26); D.box(g, bx, by, bw, bh, 7, 'rgba(6,9,20,.8)', '#36406a', 1); D.text(g, 'the three arrows, head to tail', bx + bw / 2, by + 18, { a: 'center', s: 13, c: '#dfe3f2', max: bw - 12 }); const q = closed(g, bx + 58, by + 40, bw - 76, bh - 86, H, true); D.text(g, 'weight', q.x0 - 9, q.y0 + q.a / 2, { a: 'right', s: 13, b: 600, c: D.c.force }); const mx = (q.x0 + q.x1) / 2, z = Math.hypot(q.x1 - q.x0, q.a / 2), nx = q.a / 2 / z, ny = (q.x1 - q.x0) / z, al = nx > .3 ? 'left' : 'center', name = (t, d) => D.text(g, t, mx + nx * 11, q.y0 + q.a * (.5 + d * .25) + d * ny * 14, { s: 13, a: al, b: 600, c: D.c.gold, halo: '#070a16' }); name('left half', -1); name('right half', 1); D.text(g, 'They close: the sum is zero.', bx + bw / 2, by + bh - 17, { a: 'center', s: 13, c: '#dfe3f2', max: bw - 12 }); }
      }
    };
  };

  /* ---------- a ring on a round table ----------
     Cords run from the ring over pulleys at the rim, with a weight at each end, so every cord pulls with a steady force along its own line. Forces are [x, y] in newtons, y is away from you.
     When the pin is out, the ring is moved by the sum of the pulls, until they cancel or it reaches the rim. */
  const DEAL = { one: [[30, 40], [40, 30]], two: [[25, 60], [60, 25], [45, 60], [60, 45]], three: [[70, 30, 30], [55, 30, 60], [80, 20, 25], [70, 25, 60]] }, FULL = 95;
  const words = (x, y) => [x ? L.fix(Math.abs(x), 0) + ' N ' + (x > 0 ? 'to the right' : 'to the left') : '', y ? L.fix(Math.abs(y), 0) + ' N ' + (y > 0 ? 'up' : 'down') : ''].filter(Boolean).join(' and ');
  L.sims.ring = lab => {
    let G = null, out = false, r = [0, 0], v = [0, 0], time = 0, tested = false, off = null, done = false;
    const deal = () => lab.memo.deal = lab.memo.deal || (() => { const q = a => a[Math.floor(lab.rnd() * a.length)], s = () => lab.rnd() < .5 ? -1 : 1, a = q(DEAL.one), b = q(DEAL.two), c = q(DEAL.three), d = s(); return [[[a[0], 0], [0, a[1]]], [[b[0] * s(), 0], [0, b[1] * s()]], [[c[0] * d, 0], [-c[1] * d, 0], [0, c[2] * s()]]]; })();
    const given = () => deal()[+lab.v.n - 1], mine = () => [lab.v.x, lab.v.y], all = () => given().concat([mine()]), net = () => all().reduce((a, f) => [a[0] + f[0], a[1] + f[1]], [0, 0]), size = () => Math.hypot(lab.v.x, lab.v.y), other = () => given().length + 1 === 4 ? 'fourth' : 'third';
    const back = () => { out = done = false; time = 0; v = [0, 0]; if (lab.ctl.go) lab.ctl.go.b.textContent = 'Pull out the pin'; };
    const end = () => { done = true; const [x, y] = net(); if (!x && !y) { lab.note('The ring stays in the middle. All pulls cancel.', 'ok'); lab.hit('n' + lab.v.n); } else lab.note('The ring did not stay. In the middle there was too much pull: ' + words(x, y) + '.', 'no'); };
    const show = d => (v2 => v2 ? L.fix(Math.abs(v2), 0) + '\u00a0N ' + (v2 > 0 ? d[0] : d[1]) : '0\u00a0N');
    return {
      controls: [
        { k: 'n', type: 'pick', name: 'Weights on the given cords', def: '1', options: [['1', 'Set 1'], ['2', 'Set 2'], ['3', 'Set 3']] },
        { k: 'x', name: 'Your cord, sideways', min: -90, max: 90, step: 5, def: -20, show: show(['right', 'left']) },
        { k: 'y', name: 'Your cord, up and down', min: -90, max: 90, step: 5, def: -10, show: show(['up', 'down']) },
        { k: 'go', type: 'button', name: 'Pull out the pin', main: true, press() { if (out) { back(); tested = false; lab.note(''); return; } if (!size()) { lab.note('Your cord does not pull yet. Drag its arrow first.', 'no'); return; } out = true; tested = true; time = 0; lab.note(''); lab.ctl.go.b.textContent = 'Put the pin back'; } }],
      change(k) { tested = false; if (out) back(); lab.note(''); if (k === 'n' && !done) { r = [0, 0]; } },
      meters: [{ name: 'Your cord pulls with', val: () => L.fix(size(), Math.abs(size() - Math.round(size())) < .01 ? 0 : 1) + '\u00a0N' }, { name: 'Sum, sideways', val: () => tested ? show(['right', 'left'])(net()[0]) : '?' }, { name: 'Sum, up and down', val: () => tested ? show(['up', 'down'])(net()[1]) : '?' }],
      tasks: [
        { id: 'n1', ask: 'Two cords pull on the ring. Set your own cord so that the ring stays in the middle. Then pull out the pin.', say: () => 'The ring stays with a pull of 50 N, not with 70 N. Your cord pulls exactly against the other two together.', hint: 'Your cord has to cancel two things: the pull to the right and the pull up. Drag the tip of its arrow.' },
        { id: 'n2', ask: 'Take set 2, and find the right pull again. How big will it be? Guess first.', say: () => { const q = deal()[1], x = Math.abs(q[0][0]), y = Math.abs(q[1][1]); return 'The other two pull with ' + x + ' N and ' + y + ' N, and yours with ' + L.fix(Math.hypot(x, y), 0) + ' N. It cancels each direction for itself.'; }, hint: 'Sideways: your cord must pull as hard as the given one, but the other way. Then do the same for up and down.' },
        { id: 'n3', ask: 'Set 3 has three cords. Where must the fourth one pull?', say: () => { const q = deal()[2], a = Math.abs(q[0][0]), b = Math.abs(q[1][0]); return 'Your cord pulls with ' + L.fix(Math.hypot(a - b, q[2][1]), 0) + ' N. Sideways there were ' + a + ' N against ' + b + ' N, so ' + (a - b) + ' N were missing. Up and down it was ' + Math.abs(q[2][1]) + ' N. This works with any number of cords.'; }, hint: 'Two of the cords pull against each other. How much is left over?' }],
      height: w => w < 600 ? 360 : 380,
      describe: () => 'A ring on a round table, seen from above. A pin holds it in the middle. The given cords pull with ' + given().map(f => words(f[0], f[1])).join(', and ') + '. Your cord pulls with ' + (words(lab.v.x, lab.v.y) || 'nothing') + ', together ' + L.fix(size(), 0) + ' newtons. ' + (out ? 'The pin is out. ' + (Math.hypot(...r) < .01 ? 'The ring is in the middle.' : 'The ring has moved away from the middle.') : 'The pin is in.'),
      tip: q => { const [x, y] = q || mine(); return [G.cx + x * G.k, G.cy - y * G.k]; }, /* for the automatic student */
      grab: (px, py, w, h, q) => { if (!G) return null; const x = G.cx + (out ? r[0] * G.R : 0) + lab.v.x * G.k, y = G.cy - (out ? r[1] * G.R : 0) - lab.v.y * G.k; return Math.hypot(px - x, py - y) < 13 + q * .7 ? 'tip' : null; },
      drag(q, px, py) { if (off == null) off = [px - (G.cx + lab.v.x * G.k), py - (G.cy - lab.v.y * G.k)]; if (Math.hypot(...off) > 40) off = [0, 0]; let x = (px - off[0] - G.cx) / G.k, y = -(py - off[1] - G.cy) / G.k; const n = Math.hypot(x, y); if (n > 90) { x *= 90 / n; y *= 90 / n; } const f = a => U.lim(Math.round(a / 5) * 5, -90, 90); if (f(x) !== lab.v.x) lab.set('x', f(x) || 0, true); if (f(y) !== lab.v.y) lab.set('y', f(y) || 0, true); }, drop() { off = null; },
      tick(dt) {
        if (!out) { const n = Math.hypot(...r); if (n < .003) { r = [0, 0]; return false; } r = r.map(a => a * Math.max(0, 1 - dt * 11)); return true; }
        if (done) return false; time += dt; let ax = 0, ay = 0; all().forEach(([fx, fy]) => { const n = Math.hypot(fx, fy); if (!n) return; const dx = fx / n - r[0], dy = fy / n - r[1], d = Math.hypot(dx, dy) || 1; ax += n * dx / d; ay += n * dy / d; });
        v = [v[0] + (ax * .06 - v[0] * 2.4) * dt, v[1] + (ay * .06 - v[1] * 2.4) * dt]; r = [r[0] + v[0] * dt, r[1] + v[1] * dt]; const n = Math.hypot(...r); if (n > .8) { r = r.map(a => a * .8 / n); end(); return false; } if (time > 1.3 && Math.hypot(...v) < .004 && Math.hypot(ax, ay) < .6) { end(); return false; } return true;
      },
      draw(g, w, h) {
        const sm = w < 600, R = Math.min(h / 2 - (sm ? 42 : 46), w * (sm ? .31 : .24)), cx = sm ? w / 2 : w * .31, cy = h / 2 + 3, k = (R - 6) / FULL, X = cx + r[0] * R, Y = cy - r[1] * R; G = { cx, cy, R, k };
        g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0a0e1b', '#0d1224']); g.fillRect(0, 0, w, h); D.glow(g, cx - R * .3, cy - R * .5, R * 2, [110, 140, 230], .22);
        /* the table with a grid: one square is 10 N */
        const f = g.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); f.addColorStop(0, '#2b3558'); f.addColorStop(1, '#151b32'); D.dot(g, cx, cy, R + 6, '#6b4e1c'); D.ring(g, cx, cy, R + 3, '#d9ab54', 5); for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, e = i % 6 ? 1.5 : 0; D.line(g, cx + Math.cos(a) * (R + 1), cy + Math.sin(a) * (R + 1), cx + Math.cos(a) * (R + 5.5 - e), cy + Math.sin(a) * (R + 5.5 - e), 'rgba(60,40,8,.75)', i % 6 ? .8 : 1.4); } D.dot(g, cx, cy, R, f); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, D.TAU); g.clip(); for (let i = -9; i <= 9; i++) { const q = i * 10 * k; D.line(g, cx + q, cy - R, cx + q, cy + R, i ? 'rgba(170,190,250,.09)' : 'rgba(200,215,255,.3)', 1); D.line(g, cx - R, cy + q, cx + R, cy + q, i ? 'rgba(170,190,250,.09)' : 'rgba(200,215,255,.3)', 1); } g.restore();
        const clash = (a, b) => { const p = Math.hypot(...a), q = Math.hypot(...b); return p && q && (a[0] * b[0] + a[1] * b[1]) / p / q > .93; };
        const cord = ([fx, fy], own) => {
          const n = Math.hypot(fx, fy); if (!n) return; const a = fx / n, b = -fy / n, px = cx + a * (R + 2), py = cy + b * (R + 2), dx = px - X, dy = py - Y, d = Math.hypot(dx, dy) || 1, wr = 8 + n * .05, qx = px + a * (wr + 7), qy = py + b * (wr + 7), hide = own && given().some(q => clash(q, [fx, fy])); D.line(g, X, Y, px, py, own ? '#aeefff' : '#dfe4f4', 1.8); D.line(g, px, py, qx, qy, '#dfe4f4', 1.6);
          D.dot(g, px, py, 6, '#5c6484'); D.ring(g, px, py, 6, '#cfd5ea', 1.6); const q = g.createRadialGradient(qx - wr * .3, qy - wr * .3, 1, qx, qy, wr); q.addColorStop(0, '#ffe7ae'); q.addColorStop(1, '#9a6d1e'); D.dot(g, qx, qy, wr, q); D.ring(g, qx, qy, wr, '#ffe3a2', 1);
          D.arrow(g, X, Y, X + dx / d * n * k, Y + dy / d * n * k, own ? D.c.beam : D.c.force, own ? 4.4 : 4); if (hide) return; const up = Math.abs(a) < .5, tx = up ? qx + wr + 7 : qx + Math.sign(a) * (wr + 6), s = L.fix(n, Math.abs(n - Math.round(n)) < .01 ? 0 : 1) + ' N'; D.text(g, s, up && !own ? tx : U.lim(tx, a < 0 && !up ? 40 : 4, w - 42), U.lim(up ? qy : qy + (Math.abs(b) > .5 ? b * 4 : 0), 10, h - 10), { a: up || a > 0 ? 'left' : 'right', s: 14, b: 700, c: own ? D.c.beam : D.c.force, halo: '#0a0e1b' });
        };
        /* the parts of your own pull */
        const tx = X + lab.v.x * k, ty = Y - lab.v.y * k; if (!out && lab.v.x && lab.v.y) { D.line(g, tx, ty, tx, Y, 'rgba(111,227,255,.6)', 1.3, [4, 4]); D.line(g, tx, ty, X, ty, 'rgba(111,227,255,.6)', 1.3, [4, 4]); }
        given().forEach(q => cord(q)); cord(mine(), true); if (!out) D.dot(g, cx, cy, 3.4, '#fff'); D.ring(g, X, Y, 9, '#05070f', 6); D.ring(g, X, Y, 9, '#eef1fa', 3); if (out) D.dot(g, cx, cy, 2, 'rgba(255,255,255,.55)'); else U.grip(g, tx, ty, 12);
        D.text(g, 'seen from above', sm ? 8 : 14, sm ? 13 : 17, { s: 12.5 }); D.text(g, 'one square is 10 N', sm ? 8 : 14, h - (sm ? 11 : 14), { s: 12.5 }); if (sm) return;
        /* head to tail: where do the arrows end? */
        const bx = w * .62, bw = w - bx - 16, bh = h - 40, q3 = given(), list = (q3.length === 3 ? [q3[0], q3[2], q3[1]] : q3.slice()).concat([mine()]).filter(q => q[0] || q[1]), P = [[0, 0]]; /* right, up, left: then no arrow lies on another one */ list.forEach(q => P.push([P[P.length - 1][0] + q[0], P[P.length - 1][1] + q[1]])); D.box(g, bx, 20, bw, bh, 7, 'rgba(6,9,20,.7)', '#36406a', 1); D.text(g, 'the same arrows, head to tail', bx + bw / 2, 38, { a: 'center', s: 13, c: '#dfe3f2', max: bw - 12 });
        const xs = P.map(q => q[0]), ys = P.map(q => q[1]), span = Math.max(70, Math.max(...xs) - Math.min(...xs)), tall = Math.max(70, Math.max(...ys) - Math.min(...ys)), z = Math.min((bw - 50) / span, (bh - 86) / tall), ox = bx + bw / 2 - z * (Math.max(...xs) + Math.min(...xs)) / 2, oy = 20 + bh / 2 + z * (Math.max(...ys) + Math.min(...ys)) / 2; list.forEach((q, i) => { const own = i === list.length - 1 && size(); D.arrow(g, ox + P[i][0] * z, oy - P[i][1] * z, ox + P[i + 1][0] * z, oy - P[i + 1][1] * z, own ? D.c.beam : D.c.force, 3.6); }); D.dot(g, ox, oy, 4, '#fff');
        const e = P[P.length - 1], gap = Math.hypot(...e); if (gap) D.line(g, ox + e[0] * z, oy - e[1] * z, ox, oy, D.c.rose, 1.8, [5, 4]); D.text(g, gap ? 'They do not close yet.' : 'They close: the sum is zero.', bx + bw / 2, 20 + bh - 17, { a: 'center', s: 13, b: 600, c: gap ? D.c.rose : D.c.mint, max: bw - 12 });
      }
    };
  };

  /* the cable and its pull have the same slope, so the two triangles have the same shape */
  const twins = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 210 : 220, label: 'Two triangles of the same shape. Left, half of the cable at a sag of 3.75 meters: 5.00 meters across, 3.75 meters down, 6.25 meters long. Right, its pull: 80 newtons sideways, 60 newtons upward, 100 newtons along the cable.', cap: 'Your light at a sag of 3.75 m: half of the cable, and its pull. The cable is 6.25/3.75 = 1.67 times as long as the sag. The pull is 100/60 = 1.67 times as big as its upward part.',
    draw(g, w, h) {
      const k = Math.min((w * .5 - 64) / 4, (h - 96) / 3), y = h / 2 + 1.5 * k + 6, tri = (x, c, n, arrows) => { const A = [x, y], B = [x + 4 * k, y], C = [x + 4 * k, y - 3 * k]; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.closePath(); g.fillStyle = arrows ? 'rgba(255,200,87,.1)' : 'rgba(160,190,255,.1)'; g.fill(); if (arrows) { D.line(g, ...A, ...B, D.c.gold, 1.6, [5, 4]); D.line(g, ...B, ...C, D.c.gold, 1.6, [5, 4]); D.arrow(g, ...A, ...C, D.c.gold, 4); } else { D.line(g, ...A, ...B, 'rgba(220,228,250,.6)', 1.4, [5, 4]); D.line(g, ...B, ...C, 'rgba(220,228,250,.6)', 1.4, [5, 4]); D.line(g, ...A, ...C, '#dfe5f6', 3.4); } const t = (s, X, Y, a) => D.text(g, s, X, Y, { a, s: w < 520 ? 12.5 : 14, b: 650, c, halo: '#07070d' }); t(n[0], x + 2 * k, y + 15, 'center'); t(n[1], x + 4 * k + 7, y - 1.5 * k, 'left'); t(n[2], x + 2 * k - 9, y - 1.5 * k - 11, 'right'); };
      const gap = w * .5; tri((gap - 4 * k - 34) / 2, '#dfe5f6', ['5.00 m', w < 520 ? '3.75 m' : '3.75 m sag', '6.25 m']); tri(gap + (gap - 4 * k - 34) / 2, D.c.gold, [w < 520 ? '80 N' : '80 N sideways', w < 520 ? '60 N' : '60 N up', '100 N'], true); D.text(g, 'half of the cable', gap / 2, 18, { a: 'center', s: 13.5, b: 600, c: '#fff' }); D.text(g, 'its pull', gap * 1.5, 18, { a: 'center', s: 13.5, b: 600, c: '#fff' });
    }
  });

  /* the same picture frame on three wires: steep, slanted, flat */
  const frames = L.pic(w => w < 460 ? 118 : 138, (g, w, h) => {
    [[.62, 'A'], [.3, 'B'], [.1, 'C']].forEach(([d, n], i) => { const cx = w * (i + .5) / 3, a = Math.min(34, w * .1), y1 = h * .58, y0 = y1 - 2 * a * d, bh = h * .28; D.dot(g, cx, y0, 3.4, '#fff'); D.line(g, cx, y0, cx - a, y1, '#dfe5f6', 2); D.line(g, cx, y0, cx + a, y1, '#dfe5f6', 2); D.box(g, cx - a - 5, y1, 2 * a + 10, bh, 2, '#b98240', '#efc88c', 1); D.box(g, cx - a, y1 + 5, 2 * a, bh - 10, 1, D.fade(g, 0, y1, 0, y1 + bh, ['#7fb4e8', '#dfe9d8', '#4f8a5b'])); D.text(g, n, cx, h - 10, { a: 'center', s: 14, b: 700, c: '#fff' }); });
  }, 'The same picture hangs on a nail in three ways. The wire of A is steep, the wire of B is slanted, and the wire of C is almost flat.');

  const THINGS = [['sign', 12, 40], ['piano', 200, 300], ['stage lamp', 14, 38], ['car engine', 110, 190], ['steel beam', 80, 240], ['swing with a child on it', 24, 38]], TRI = [[3, 4, 5], [4, 3, 5], [.6, .8, 1], [.9, 1.2, 1.5], [1.5, 2, 2.5], [.5, 1.2, 1.3], [1, 2.4, 2.6], [.8, 1.5, 1.7], [1.2, 1.6, 2], [.7, 2.4, 2.5]];
  const making = U.clean((r, k) => {
    if (k % 3 === 0) {
      const a = r.step(60, 240, 5), b = r.step(35, 190, 5), q = r.pick(['crate', 'lamp', 'boat']);
      if (q === 'crate') return { ask: 'A crate stands on smooth ice and does not move. Two people pull it to the right, with ' + L.num(a) + ' N and with ' + L.num(b) + ' N. A third person pulls it to the left. How hard?', ans: a + b, unit: 'N', traps: [[Math.abs(a - b), 'The first two pull in the same direction, so their pulls add up.'], [Math.max(a, b), 'Then the other pull to the right would be left over, and the crate would start to move.']], hint: 'The crate stays at rest. So the pull to the left is as big as everything that pulls to the right.', steps: ['left = right', '*F* = ' + a + ' + ' + b + ' = ' + L.num(a + b) + ' N'] };
      const w = Math.max(a, b) + r.step(20, 90, 5), p = Math.min(a, b); if (q === 'lamp') return { ask: 'A heavy lamp with a weight of ' + L.num(w) + ' N hangs still on two vertical cords. One of them pulls with ' + L.num(p) + ' N. How hard does the other one pull?', ans: w - p, unit: 'N', traps: [[w + p, 'You added. Both cords pull up, and together they have to be as strong as the weight.'], [w / 2, 'The cords do not have to share the weight equally. One pull is given.'], [p, 'Then both cords together would pull with ' + 2 * p + ' N. Compare that with the weight.']], hint: 'Both cords together pull up as hard as the weight pulls down.', steps: ['up = down', p + ' + *F* = ' + w, '*F* = ' + w + ' \u2212 ' + p + ' = ' + L.num(w - p) + ' N'] };
      return { ask: 'A boat lies still, held by a rope. The wind pushes it to the east with ' + L.num(w) + ' N. The current pushes it to the west with ' + L.num(p) + ' N. The rope pulls to the west. How hard?', ans: w - p, unit: 'N', traps: [[w + p, 'You added. But the current already pushes against the wind and helps the rope.'], [w, 'That would be right without the current. It helps the rope.']], hint: 'East and west have to cancel. The current and the rope together are as strong as the wind.', steps: ['west = east', p + ' + *F* = ' + w, '*F* = ' + w + ' \u2212 ' + p + ' = ' + L.num(w - p) + ' N'] };
    }
    if (k % 3 === 1) { const [name, lo, hi] = r.pick(THINGS), n = name.startsWith('swing') ? 2 : r.pick([2, 3, 4, 5]), m = r.step(lo, hi, 2), M = L.num(m), T = m * U.G / n; return { ask: 'A ' + name + ' has a mass of ' + M + ' kg. It hangs still on ' + U.word(n) + ' vertical ' + r.pick(['ropes', 'chains', 'cables']) + ' that share the load equally. How big is the tension in each of them?', ans: T, unit: 'N', traps: [[m * U.G, 'That is the whole weight. ' + U.word(n, true) + ' of them share it.'], [m / n, 'That is in kilograms. Multiply by 9.80 to get newtons.'], [m * U.G * n, 'You multiplied by ' + n + '. They share the weight, so divide.']], hint: 'First the weight: mass times 9.80. Then divide it by the number of ropes, chains or cables.', steps: ['weight = ' + M + ' \u00d7 9.80 = ' + U.exact(m * U.G) + ' N', '*T* = ' + U.exact(m * U.G) + ' / ' + n + ' = ' + L.num(T) + ' N'] }; }
    const [s, , l] = r.pick(TRI), [name, lo, hi] = r.pick([['lantern', 30, 60], ['bird feeder', 20, 50], ['wet blanket', 60, 120], ['street lamp', 120, 240], ['basket of flowers', 60, 140]]), w = r.step(lo, hi, 10), T = w / 2 * l / s, S = L.num(s), N = L.num(l); return { ask: 'A ' + name + ' with a weight of ' + L.num(w) + ' N hangs in the middle of a rope. Each half of the rope is ' + N + ' m long, and the sag is ' + S + ' m. How big is the tension in the rope?', ans: T, unit: 'N', traps: [[2 * T, 'You used the whole weight. Each half of the rope carries only half of it.'], [w / 2, 'That is only the upward part of the pull. The rope also pulls sideways.'], [w / 2 * s / l, 'That is upside down. The rope is longer than its sag, so the tension is bigger than its upward part.']], hint: 'The upward part is half of the weight. Now divide half of the rope by the sag. The tension is that many times as big as its upward part.', steps: ['upward part = ' + w + ' / 2 = ' + w / 2 + ' N', '*T* = ' + w / 2 + ' \u00d7 ' + N + ' / ' + S + ' = ' + L.num(T) + ' N'] };
  });

  L.stop({
    id: 'hang', n: 1, title: 'Can you pull a rope perfectly straight?', why: 'A light hangs on a cable. How flat can the cable be?', secs: ['9.1'], min: 25,
    gist: 'When something stays at rest, all forces on it cancel, sideways and up and down, each for itself. A flat rope has to pull very hard, because only a small part of its pull goes up.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'A book lies still on a table. What do you know about the forces on it?', a: 2, options: [['There are none.', 'Gravity pulls on the book all the time. What keeps it from falling?'], ['The table pushes up harder than gravity pulls down.', 'Then the book would start to move upward.'], ['They add up to zero.', 'Right. The table pushes up exactly as hard as gravity pulls down.']] } },

      { t: 'guess', ask: 'A wet jacket hangs in the middle of a rope between two trees. You pull the rope tighter and tighter. Can you make it perfectly straight?', a: 2, options: [
        { t: 'Yes, if I pull hard enough', say: 'It gets flatter and flatter, but never straight. You saw it with the light: the last bit of sag costs an enormous force, and with no sag at all nothing would hold the light up.' },
        { t: 'Yes, but only with a very thin rope', say: 'The thickness does not matter for this. Thick or thin, a straight rope pulls only sideways, and then nothing holds the jacket up.' },
        { t: 'No, not with any force in the world', say: 'Yes. A perfectly straight rope pulls only sideways. Then nothing would hold the jacket up.' }] },

      { t: 'lab', sim: 'cable', title: 'A traffic light on a cable', intro: 'Drag the light up and down. The <b>sag</b> is how far it hangs below the ends of the cable. The <b>tension</b> is the pull in the cable, in newtons (N). A small apple weighs about 1 N, and this light weighs 120 N. The poles are 10.0 m apart. The weight of the cable itself is left out.' },

      { t: 'text', title: 'Only a small part pulls up', verdict: true, body: [
        '<p>The light hangs still, so all forces on it cancel. Its weight pulls down with 120 N. So the two halves of the cable must pull up with 120 N together, 60 N each.</p><p>But a cable pulls only along its own line. In a flat cable, most of the pull goes sideways and only a small part goes up. To make this small part 60 N, the whole pull must be huge. In a perfectly straight cable no part of the pull would go up at all.</p>',
        '<div class="eq">*F*_{net} = 0 <small>First condition for <b>equilibrium</b>, which means balance. All forces on a thing add up to zero: sideways, and up and down, each for itself.</small></div>',
        '<p>A thing that stays at rest is in equilibrium. So is a thing that moves in a straight line at a steady speed. In both cases the motion does not change.</p><p>How big is the tension? The pull has the same slope as the cable. So the cable and its pull make two triangles of the same shape:</p>',
        twins,
        '<div class="eq">*T* = ' + F('*W*', '2') + ' \u00d7 ' + F('*L*', '*s*') + ' <small>Tension *T* in a rope with a weight *W* in the middle. *L* is the length of half of the rope, *s* is the sag.</small></div>'] },

      { t: 'example', title: 'A jacket on a clothesline', ask: 'A wet jacket with a weight of 30.0 N hangs in the middle of a clothesline. Each half of the line is 3.00 m long, and the sag is only 0.100 m. How big is the tension in the line?', steps: [
        ['The jacket is at rest. So each half of the line pulls up with half of the weight.', '30.0 N / 2 = 15.0 N'],
        ['The pull has the same slope as the line. So divide half of the line by the sag.', F('*L*', '*s*') + ' = ' + F('3.00 m', '0.100 m') + ' = 30.0'],
        ['The tension is that many times as big as its upward part.', '*T* = 15.0 N \u00d7 30.0 = 450 N'],
        ['That is 15 times the weight of the jacket. It is why a very tight clothesline can pull its hooks out of the wall.', '']] },

      { t: 'faded', ask: 'A tightrope walker with a weight of 700 N stands in the middle of a steel rope. Each half of the rope is 10.0 m long, and the sag is 0.500 m.', lines: [
        { line: 'The upward part of the pull of each half:', ans: 350, unit: 'N', traps: [[700, 'That is the whole weight. Two halves share it.'], [1400, 'You multiplied by 2. The two halves share the weight.']], hint: 'Both halves together carry 700 N.', steps: ['700 / 2 = 350 N'] },
        { line: 'Half of the rope, divided by the sag:', ans: 20, unit: 'times', traps: [[.05, 'That is upside down.'], [40, 'You used the whole rope. Take one half: 10.0 m.']], hint: 'Divide 10.0 m by 0.500 m.', steps: ['10.0 / 0.500 = 20.0'] },
        { line: 'The tension in the rope:', ans: 7000, unit: 'N', traps: [[14000, 'You used the whole weight. Each half carries only half of it.'], [17.5, 'You divided. The tension is bigger than its upward part.']], hint: 'The tension is 20.0 times as big as its upward part.', steps: ['*T* = 350 \u00d7 20.0 = 7,000 N'], say: 'Right. Ten times the weight of the person. That is why these ropes are made of steel.' }] },

      { t: 'lab', sim: 'ring', title: 'Hold the ring in the middle', nav: 'The ring', intro: 'Cords run from a ring over pulleys to weights at the edge of the table. A pin holds the ring. You see the table from above, so \u201cup\u201d means away from you. The blue cord is yours: drag the tip of its arrow. What must it do so that the ring stays when the pin is gone?' },

      { t: 'text', title: 'Each direction for itself', body: [
        '<p>Two cords pull with 30 N and 40 N, and one cord that pulls with 50 N holds against both. You can\u2019t just add 30 and 40, because these two cords don\u2019t pull in the same direction.</p><p>What you can add are the parts. Everything that pulls to the right must cancel everything that pulls to the left. Everything that pulls up must cancel everything that pulls down.</p><p>Some problems give you a mass in kilograms, but you need the weight in newtons. Multiply the mass by *g* = 9.80 m/s^{2}. A thing with a mass of 10.0 kg weighs 98.0 N.</p><div class="eq">*w* = *mg* <small>*w* is the weight in N (called *W* in the rope formula), *m* the mass in kg.</small></div>'] },

      { t: 'practice', make: making },

      { t: 'check', qs: [
        { ask: 'A lamp hangs in the middle of a rope that is almost flat. You tighten the rope, so that the sag is only half as big. What happens to the tension?', a: 1, options: [['It stays the same, because the lamp still has the same weight.', 'The upward part stays the same. But the rope is flatter now, so more of its pull goes sideways.'], ['It gets about twice as big.', 'Right. The rope is twice as flat, so it has to pull about twice as hard to get the same part upward.'], ['It gets half as big.', 'Think of the clothesline. Was it easy or hard to pull it flat?']] },
        { ask: 'A crane lifts a steel beam straight up at a steady 2 m/s. How big is the pull of the cable, compared with the weight of the beam?', a: 0, options: [['Just as big', 'Right. The speed is steady, so the beam is in equilibrium, and the forces cancel.'], ['Bigger, because the beam goes up', 'It has to be bigger only while the beam speeds up. Here the speed stays the same.'], ['Smaller, because the beam is already moving', 'Then the net force would point down, and the beam would slow down.']] },
        { ask: 'The same picture hangs on a nail in three ways. In which wire is the tension the biggest?', pic: frames, a: 2, options: [['A', 'This wire is steep. Most of its pull goes up, so it does not have to pull hard.'], ['B', 'Look for the wire that pulls the most to the side.'], ['C', 'Right. The flat wire pulls mostly sideways, so it needs a big tension to hold the picture up.']], fixed: true },
        { ask: 'One rope pulls a ring to the right with 3 N. Another one pulls it up with 4 N. A third rope keeps the ring at rest. How hard does it pull?', a: 1, options: [['With 7 N', 'The first two would add up to 7 N only if they pulled in the same direction.'], ['With 5 N', 'Right. It pulls 3 N to the left and 4 N down at the same time, and that makes 5 N along the rope.'], ['With 1 N', 'You subtracted. That would be right if the first two pulled against each other.']] }] },

      { t: 'book', secs: ['9.1'], look: ['Static equilibrium and dynamic equilibrium. What is the difference?', 'A thing on which all forces cancel, and which begins to turn anyway. Why is the first condition alone not enough?'], q: { ask: 'A car drives along a straight, level road at a steady 25 m/s. Is it in equilibrium?', a: 0, options: [['Yes, because its velocity does not change', 'Right. The book calls this dynamic equilibrium.'], ['No, because it is moving', 'Moving is fine, as long as the velocity stays the same.'], ['No, because its engine is running', 'The engine is needed to cancel the drag of the air and the friction. What is the sum of all forces?']] } },

      { t: 'tell', ask: 'Somebody wants to hang a heavy wet blanket on a clothesline. They want to pull the line so tight that it hardly sags. What do you tell them, and why?', model: 'Let the line sag. The blanket is held only by the part of the pull that goes up. In a flat line only a small share of the pull goes up, so the whole pull has to be very big, many times the weight of the blanket. The line or its hooks may break. If the line sags more, it points more upward, and a smaller pull is enough.', points: ['Only the upward part of the pull holds the blanket.', 'In a flat line only a small share of the pull goes up, so the tension must be big.', 'With more sag the tension is smaller.'] }
    ]
  });
})();
