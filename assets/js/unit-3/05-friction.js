/* Stop 5. Static and kinetic friction. A tug pulls a crate until it breaks loose. OpenStax 5.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u3, el = L.el;

  /* the pairs of surfaces: name, coefficients (static, kinetic), color of the points on black and on paper */
  const PAIR = { wood: ['Wood on wood', .5, .3, '#ffc857', '#a86400'], dry: ['Rubber on dry concrete', 1, .7, '#ff8fa3', '#b3273f'], wet: ['Rubber on wet concrete', .7, .5, '#6fe3ff', '#1467b8'], ice: ['Shoes on ice', .1, .05, '#b9f27c', '#3f7a12'] };
  const tone = s => PAIR[s][D.c.ink === '#f3f3f8' ? 3 : 4];
  /* the notebook: how hard the floor pushes up, and the greatest static friction */
  const slopes = pts => Object.keys(PAIR).map(s => { const p = (pts || []).filter(r => r.s === s); return { s, n: new Set(p.map(r => r.N)).size, mu: p.reduce((q, r) => q + r.N * r.f, 0) / p.reduce((q, r) => q + r.N * r.N, 0) }; }).filter(q => q.n);
  U.frictionBook = {
    cols: [['Surfaces', r => PAIR[r.s][0].toLowerCase() + (r.small ? ', small side' : '')], ['Support force', r => U.fix(r.N) + ' N'], ['Greatest friction', r => U.num(r.f) + ' N']],
    x: r => r.N, y: r => r.f, color: r => tone(r.s), same: (a, b) => a.s === b.s && a.N === b.N && a.small === b.small, max: 14, title: 'When it broke loose',
    axes: pts => ({ xr: [0, 640], yr: [0, 640], xt: [0, 200, 400, 600], yt: [0, 200, 400, 600], xl: 'support force (N)', yl: 'greatest friction (N)', curves: slopes(pts).filter(q => q.n > 1).map(q => ({ f: x => q.mu * x, from: 0, to: Math.min(640, 640 / q.mu), c: tone(q.s) })) }),
    about: (f, pts) => { const q = slopes(pts); return q.length ? 'Greatest friction divided by support force: ' + q.map(r => '<b>' + U.fix(r.mu, 2) + '</b> for ' + PAIR[r.s][0].toLowerCase()).join(', ') + '.' : ''; }
  };

  /* ---------- drawings ---------- */
  const floor = (g, w, h, y, kind, x0, S) => {
    const C = { wood: ['#8a5b30', '#4a2d14', '#c08a52'], dry: ['#767b8a', '#3a3d49', '#a9aebf'], wet: ['#3f4a5e', '#1b212e', '#7f93b4'], ice: ['#a9cdf2', '#335a8c', '#eaf5ff'] }[kind]; g.fillStyle = D.fade(g, 0, y, 0, h, [C[0], C[1]]); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, C[2], 1.8);
    if (kind === 'wood') U.each(x0 / S - 1, (x0 + w) / S + 1, 1.2, (q, i) => { const px = q * S - x0; D.line(g, px, y + 1, px, y + 12, 'rgba(40,22,8,.7)', 1.4); D.line(g, px + S * (.25 + .4 * U.dust(i)), y + 6, px + S * (.5 + .5 * U.dust(i)), y + 6, 'rgba(40,22,8,.35)', 1); }); if (kind === 'wood') D.line(g, 0, y + 12, w, y + 12, 'rgba(30,16,6,.7)', 1.2);
    if (kind === 'dry' || kind === 'wet') U.each(x0 / S - 1, (x0 + w) / S + 1, .11, (q, i) => D.dot(g, q * S - x0, y + 4 + 26 * U.dust(i), .7 + U.dust(i + 9), U.dust(i + 4) > .5 ? 'rgba(20,22,32,.5)' : 'rgba(215,220,235,.28)')); if (kind === 'wet') U.each(x0 / S - 2, (x0 + w) / S + 2, 1.7, (q, i) => { g.fillStyle = 'rgba(150,190,240,.28)'; g.beginPath(); g.ellipse(q * S - x0, y + 7 + 8 * U.dust(i), S * (.3 + .4 * U.dust(i + 3)), 2.6, 0, 0, D.TAU); g.fill(); });
    if (kind === 'ice') U.each(x0 / S - 2, (x0 + w) / S + 2, .9, (q, i) => D.line(g, q * S - x0, y + 5 + 14 * U.dust(i), q * S - x0 + S * .6 * U.dust(i + 5), y + 4 + 16 * U.dust(i), 'rgba(255,255,255,.4)', 1.1));
  };
  /* a wooden crate, (x, y) is its lower right corner; the feet under it are made of what rubs on the floor */
  const crate = (g, x, y, w, h, kind, name) => {
    const f = 7, x0 = x - w, y0 = y - h; if (kind === 'ice') [x0 + 6, x - 24].forEach(q => { g.beginPath(); g.moveTo(q, y - f - 1); g.lineTo(q + 8, y - f - 1); g.quadraticCurveTo(q + 10, y - 5, q + 17, y - 4.4); g.quadraticCurveTo(q + 20, y - 3.6, q + 19.5, y - 1.6); g.lineTo(q, y - 1.6); g.fillStyle = '#e5485a'; g.fill(); D.line(g, q - .5, y - 1, q + 20, y - 1, '#fff', 2); }); else [x0 + 4, x - 20].forEach(q => D.box(g, q, y - f - 1, 16, f + 1, 1, kind === 'wood' ? '#7b4c22' : '#191a22', kind === 'wood' ? '#b27a42' : '#4b4e60', 1));
    D.box(g, x0, y0, w, h - f, 2, D.fade(g, 0, y0, 0, y - f, ['#d3a064', '#ac7839', '#845523']), '#e7bd86', 1.2); const n = Math.max(3, Math.round((h - f) / 15)); for (let i = 1; i < n; i++) D.line(g, x0 + 2, y0 + (h - f) * i / n, x - 2, y0 + (h - f) * i / n, 'rgba(66,38,12,.45)', 1.2); [x0 + 1, x - 9].forEach(q => D.box(g, q, y0 + 1, 8, h - f - 2, 1, 'rgba(122,78,34,.9)', 'rgba(235,196,146,.45)', .8)); [[x0 + 5, y0 + 6], [x - 5, y0 + 6], [x0 + 5, y - f - 6], [x - 5, y - f - 6]].forEach(q => D.dot(g, q[0], q[1], 1.3, '#3a2410'));
    if (!name) return; D.box(g, x0 + w / 2 - 24, y0 + (h - f) / 2 - 11, 48, 22, 2, 'rgba(58,34,10,.86)'); D.text(g, name, x0 + w / 2, y0 + (h - f) / 2 + .5, { a: 'center', s: 14, b: 750, c: '#fff' });
  };
  /* a small electric tug with a driver, (x, y) is on the floor at its rear end, l its length */
  const tug = (g, x, y, l, turn, lean) => {
    D.person(g, x + l * .36, y - l * .1, l * 1.12, { sit: true, arms: [52, 58], c: '#e8edf8', lean }); D.box(g, x, y - l * .44, l * .58, l * .26, 4, D.fade(g, 0, y - l * .44, 0, y - l * .16, ['#ffdc7a', '#f0ab2c', '#a86a10']), '#ffe9b4', 1); g.beginPath(); g.moveTo(x + l * .56, y - l * .16); g.lineTo(x + l * .56, y - l * .3); g.lineTo(x + l * .64, y - l * .62); g.lineTo(x + l * .76, y - l * .62); g.quadraticCurveTo(x + l * 1.0, y - l * .56, x + l, y - l * .16); g.closePath(); g.fillStyle = D.fade(g, 0, y - l * .62, 0, y - l * .16, ['#ffdc7a', '#f0ab2c', '#a86a10']); g.fill(); g.strokeStyle = '#ffe9b4'; g.lineWidth = 1; g.stroke();
    D.box(g, x, y - l * .2, l, l * .07, 2, '#2c3042'); D.line(g, x + l * .66, y - l * .62, x + l * .61, y - l * .7, '#c4c9da', 2); D.line(g, x + l * .57, y - l * .68, x + l * .65, y - l * .73, '#1c1e2a', 3); D.box(g, x + l * .95, y - l * .34, 3, l * .07, 1, '#fff2c4');
    [.2, .8].forEach(u => { const r = l * .14; D.dot(g, x + l * u, y - r, r, '#15161f'); D.ring(g, x + l * u, y - r, r, '#4a4e66', 1.6); D.dot(g, x + l * u, y - r, r * .5, '#aeb3c8'); for (let i = 0; i < 4; i++) { const a = turn + i * D.TAU / 4; D.line(g, x + l * u, y - r, x + l * u + Math.cos(a) * r * .5, y - r + Math.sin(a) * r * .5, '#565b72', 1.4); } });
  };

  U.floor = floor; U.crate = crate; /* stop 6 uses them too */

  L.sims.drag = lab => {
    let v = 0, x = 0, held = 0, seen = [], trail = null, clock = 0, last = -1, moved = false; const book = L.notebook(lab, U.frictionBook), pts = book.pts;
    const mu = () => PAIR[lab.v.pair], N = () => lab.v.m * U.G, fs = () => mu()[1] * N(), fk = () => mu()[2] * N(), P = () => lab.v.P, f = () => v > 0 ? fk() : Math.min(P(), fs()), span = () => [40, 80, 160, 200, 400, 600, 800].find(q => q >= 1.3 * fs()) || 800;
    const clear = () => { v = 0; trail = { up: 0, lo: null, hi: null, broke: false }; seen = []; held = 0; moved = false; }, loose = () => { trail.up = fs(); trail.broke = true; };
    clear();
    return {
      controls: [
        { k: 'P', name: 'Pull of the tug', min: 0, max: 600, step: 2, get jump() { return v > 0 && Math.abs(P() - fk()) < 20 ? 3 : 20; }, def: 0, unit: 'N', dec: 0, show: q => U.fix(q, q % 1 ? 1 : 0) + ' N' },
        { k: 'nudge', type: 'button', name: 'Nudge the crate', press: () => { if (v < 1.2) { v = 1.2; trail.broke = true; moved = true; lab.note('The nudge got it moving. Does it keep going?'); lab.wake(); } } },
        { k: 'pair', type: 'pick', name: 'The floor', def: 'wood', options: [['wood', 'Wood'], ['dry', 'Dry concrete'], ['wet', 'Wet concrete'], ['ice', 'Ice']] },
        { k: 'm', name: 'Mass of the crate', min: 20, max: 60, step: 5, def: 30, unit: 'kg', dec: 0 },
        { k: 'small', type: 'check', name: 'Stand it on its small side', def: false }],
      change(k, byHand) {
        if (k === 'P' && byHand) { if (v > 0 && P() !== fk() && Math.abs(P() - fk()) < 1.6) return lab.set('P', +fk().toFixed(2)); if (v > 0) lab.note(''); }
        if (k === 'pair' || k === 'm' || k === 'small') { clear(); lab.note(k === 'pair' && byHand ? { wood: 'Now it is wood on wood.', dry: 'The crate now has rubber feet: rubber on dry concrete.', wet: 'The crate now has rubber feet: rubber on wet concrete.', ice: 'The crate now stands on two shoes: shoes on ice.' }[lab.v.pair] : ''); if (P()) lab.set('P', 0); }
      },
      meters: [{ name: 'Pull', val: () => U.fix(P(), P() % 1 ? 1 : 0) + '\u00a0N' }, { name: 'Friction', val: () => { const q = f(); return U.fix(q, Math.abs(q - Math.round(q)) > .04 ? 1 : 0) + '\u00a0N'; } }, { name: 'Support force', val: () => U.fix(N()) + '\u00a0N' }, { name: 'Speed', val: () => U.fix(v, 1) + '\u00a0m/s' }],
      tasks: [
        { id: 'stuck', ask: 'Pull at the crate without moving it. Try two different pulls and compare the friction.', count: () => Math.min(2, seen.length) + ' of 2', say: 'As long as the crate stays put, friction is exactly as big as your pull. It gives back as much as it gets.', hint: 'Wait a second at each pull.' },
        { id: 'loose', ask: 'Now pull harder and harder. When does it break loose?', say: 'Friction can grow only up to a limit. On wood, a crate of 30 kg breaks loose at 147 N.', hint: 'Watch the curve. It shows the friction for every pull you have tried.' },
        { id: 'steady', ask: 'Keep it sliding at a steady speed. How hard do you have to pull now?', when: () => v > .25 && Math.abs(P() - fk()) < .5, hold: 1.3, say: 'It takes less than starting it. Friction is weaker while things slide.', hint: 'When it slides, lower the pull until the speed stays the same. If you are too slow, set the pull first and nudge the crate. The buttons \u2212 and + take small steps when you are close.' },
        { id: 'double', ask: 'Double the mass of the crate on the same floor. At which pull does it break loose?', say: 'It takes twice the pull. The crate presses on the floor twice as hard, so friction can hold twice as much.', hint: 'For example 30 kg first, then 60 kg.' },
        { id: 'side', ask: 'Stand the crate on its small side. Does that change when it breaks loose?', say: 'It changes nothing. Less area, but that area is pressed harder.', hint: 'Compare with a run of the same mass on the same floor.' }
      ],
      height: w => w < 600 ? 350 : 342,
      extra: book.extra,
      describe: () => 'A tug pulls a crate of ' + lab.v.m + ' kilograms, ' + mu()[0].toLowerCase() + '. The pull is ' + U.fix(P()) + ' newtons, the friction ' + U.fix(f()) + ' newtons. ' + (v > 0 ? 'The crate slides at ' + U.fix(v, 1) + ' meters per second.' : 'The crate does not move.') + ' A graph shows the friction for each pull.',
      grab: (px, py) => { const q = geo.tug; return q && px > q[0] - 14 && px < q[1] + 14 && py > q[2] - 14 && py < q[3] + 12 ? px - q[0] : null; },
      drag(off, px) { const q = Math.max(0, Math.min(600, Math.round((px - off - geo.x0) / geo.k / 2) * 2)); if (q !== P() && !(v > 0 && Math.abs(q - fk()) < 1.6 && Math.abs(P() - fk()) < .01)) lab.set('P', q, true); },
      tick(dt) {
        clock += dt; const p = P();
        if (!v && p > fs() + 1e-6) { loose(); v = 1e-4; if (!lab.memo.t.loose) lab.hit('loose'); const r = { s: lab.v.pair, N: Math.round(N()), f: +fs().toPrecision(3), small: !!lab.v.small }; book.add(r); const q = pts(); if (q.some(a => a.s === r.s && (Math.abs(a.N - 2 * r.N) < 2 || Math.abs(r.N - 2 * a.N) < 2))) lab.hit('double'); if (q.some(a => a.s === r.s && a.N === r.N && a.small !== r.small)) lab.hit('side'); }
        if (v > 0) {
          moved = true; v += (p - fk()) / lab.v.m * dt; if (v <= 0) v = 0; else { x += v * dt; trail.lo = trail.lo == null ? p : Math.min(trail.lo, p); trail.hi = trail.hi == null ? p : Math.max(trail.hi, p); }
          if (v > 6) { v = 6; lab.set('P', 0); lab.note('The tug switched off, because 6 m/s is its top speed. Once the crate slides, it needs less pull.'); }
        } else { trail.up = Math.max(trail.up, p); if (p !== last) held = 0; held += dt; if (held > .7 && p >= 10 && seen.every(q => Math.abs(q - p) >= 4)) { seen.push(p); lab.drawTasks(); if (seen.length > 1) lab.hit('stuck'); } }
        last = p; return v > 0 || p > 0 && (held < 1 || !L.calm() && p > .8 * fs());
      },
      draw(g, w, h) {
        const sm = w < 600, sw = sm ? w : w * .585, gh = sm ? Math.round(h * .5) : h, y = h - 30, S = sm ? Math.min(56, (h - gh - 34) / 1.75) : 66, R = span(), p = P(), F = f(), small = lab.v.small, W0 = 1.4, H0 = .92, cw = (small ? H0 : W0) * S, ch = (small ? W0 : H0) * S, stuck = !v;
        const shake = stuck && p > .8 * fs() && p > 0 && !L.calm() ? Math.sin(clock * 61) * 1.1 * (p / fs() - .8) * 5 : 0, xr = (sm ? 58 : 92) + W0 * S + shake, tl = sm ? 38 : 50, k = (sm ? 78 : 96) / R, ry = y - .3 * S, x0 = xr + 10 + tl + 10 - shake, tx = x0 + Math.min(p, R * 1.08) * k, l = 1.28 * S; geo.x0 = x0; geo.k = k; geo.tug = [tx, tx + l, y - l * .95, y];
        if (!sm) { g.save(); g.beginPath(); g.rect(0, 0, sw - 2, h); g.clip(); U.lamps(g, sw, 12, y, 62, sw * .22 - (x * 66 * .6) % (62 * 4.4)); g.restore(); } g.save(); g.beginPath(); g.rect(0, sm ? gh : 0, sw, h); g.clip(); floor(g, sw, h, y, lab.v.pair, x * S, S);
        if (lab.v.pair === 'ice' || lab.v.pair === 'wet') { g.save(); g.beginPath(); g.rect(0, y, sw, h); g.clip(); g.translate(0, 2 * y); g.scale(1, -1); g.globalAlpha = .16; crate(g, xr, y, cw, ch, lab.v.pair, ''); g.restore(); }
        /* the spring scale between crate and tug */
        D.line(g, xr - 2, ry, xr + 10, ry, '#d5d9ea', 2.4); D.line(g, xr + 10 + tl - 6, ry, tx, ry, '#d5d9ea', 2.4); D.box(g, xr + 10, ry - 6, tl, 12, 5, 'rgba(180,196,235,.24)', '#c4cbe4', 1.3); const sp = xr + 14 + (tl - 12) * (.45 + .5 * Math.min(1, p / R)); D.spring(g, xr + 12, ry, sp, ry, { n: 7, r: 3.4, w: 1.4 }); D.box(g, sp - 1, ry - 4.5, 3, 9, 1, '#ff5a6a'); D.line(g, sp, ry, xr + 10 + tl, ry, '#d5d9ea', 1.6);
        if (v > .05) { D.glow(g, xr - cw / 2, y, cw * .6, [255, 150, 70], Math.min(.5, F * v / 900)); if (!L.calm()) for (let i = 0; i < 7; i++) { const u = (clock * 1.6 + U.dust(i)) % 1; D.dot(g, xr - cw - u * 26 * Math.min(1, v), y - 2 - u * 9 * U.dust(i + 5), 1.5 * (1 - u) + .4, 'rgba(230,214,190,' + .5 * (1 - u) + ')'); } }
        crate(g, xr, y, cw, ch, lab.v.pair, lab.v.m + ' kg'); tug(g, tx, y, l, x / .15, Math.min(14, p / R * 12)); if (!moved && p === 0) D.handle(g, tx + l * .5, y - l * .31, 'x', { r: 10 });
        /* pull and friction, to the same scale; friction acts where crate and floor touch */
        const kF = .2, fy = y + 13, py = y - .66 * S; if (p > 0) { D.arrow(g, xr, py, xr + Math.max(8, p * kF), py, D.c.force, 4.6); D.text(g, 'pull', xr + 5, py - 14, { s: 13, b: 650, c: D.c.force, halo: '#000' }); } if (F > .5) { D.arrow(g, xr - 6, fy, xr - 6 - Math.max(8, F * kF), fy, D.c.force, 4.6); D.text(g, 'friction', xr + 2, fy + 1, { s: 13, b: 650, c: D.c.force, halo: '#1a0f08' }); } if (v > .1) D.vec(g, xr - cw / 2 - v * 5, y - ch - 12, v * 10, 0, D.c.vel, { name: 'speed', w: 3 }); g.restore();
        /* the graph draws itself */
        const bx = sm ? 0 : sw, bw = sm ? w : w - sw, a = D.axes(g, { x: bx + 40, y: 28, w: bw - 40 - 16, h: gh - 28 - (sm ? 22 : 40), xr: [0, R], yr: [0, R * (sm ? .9 : .95)], xt: [0, 1, 2, 3, 4].map(i => i * R / 4), yt: [0, 1, 2, 3].map(i => i * R / 4), xl: sm ? '' : 'pull (N)', yl: 'friction (N)', yo: 32, s: 12.5 }); if (sm) D.text(g, 'pull (N)', bx + bw - 14, a.Y(0) - 10, { a: 'right', s: 12.5 });
        g.save(); g.beginPath(); g.rect(a.X(0) - 2, 20, bw - 40 - 10, a.Y(0) - 18); g.clip(); D.line(g, a.X(0), a.Y(0), a.X(trail.up), a.Y(trail.up), D.c.force, 3); if (trail.broke && trail.up >= fs() - .01) D.line(g, a.X(fs()), a.Y(fs()), a.X(fs()), a.Y(fk()), D.c.force, 1.6, [3, 4]); if (trail.lo != null) D.line(g, a.X(Math.min(trail.lo, R)), a.Y(fk()), a.X(Math.min(trail.hi, R * 1.02)), a.Y(fk()), D.c.force, 3); g.restore();
        if (trail.broke && trail.up >= fs() - .01) D.text(g, 'up to ' + U.num(fs()) + ' N', a.X(fs()) - 8, a.Y(fs()) - 4, { a: 'right', s: 13, b: 650, c: '#fff', halo: '#000' }); if (trail.hi != null) D.text(g, 'sliding: ' + U.num(fk()) + ' N', a.X(Math.max(fs() * .62, Math.min(trail.lo, fs() * .7))) + 6, a.Y(fk()) + 13, { s: 13, b: 650, c: '#fff', halo: '#000' }); D.glow(g, a.X(Math.min(p, R)), a.Y(F), 13, [255, 200, 120], .8); D.dot(g, a.X(Math.min(p, R)), a.Y(F), 4.6, '#fff');
        if (!p && !trail.up && trail.hi == null) D.text(g, 'pull, and a curve appears', a.X(R * .52), a.Y(R * .45), { a: 'center', s: 13 });
      }
    };
  };
  const geo = { x0: 0, k: 1, tug: null };

  /* ---------- two surfaces under a magnifier ---------- they touch only at their highest spots, and more of them when they are pressed together */
  const rough = host => {
    let N = 300; const wrap = el('div', {}); host.append(wrap); const low = x => 9 * Math.sin(x * .071 + 1) + 6 * Math.sin(x * .173 + 4) + 4.5 * Math.sin(x * .39 + 2) + 2.5 * Math.sin(x * .83), up = x => 9 * Math.sin(x * .064 + 5) + 6 * Math.sin(x * .151 + .5) + 4.5 * Math.sin(x * .43 + 1) + 2.5 * Math.sin(x * .77 + 3); let spots = 0;
    const f = L.figure(wrap, {
      dark: true, height: () => 190, label: 'Two rough surfaces, much enlarged. They touch only at a few spots. When they are pressed together harder, they touch at more spots.', cap: 'Two surfaces under a strong magnifier, simplified. They touch only at the bright spots. Press harder, and they touch in more places.',
      draw(g, w, h) {
        const y = h * .54, n = Math.ceil(w), touch = d => { let c = 0; for (let x = 0; x < n; x += 2) if (up(x) + d > low(x)) c++; return c / (n / 2); }; let a = -60, b = 20; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (touch(c) < N / 1000 * .2) a = c; else b = c; } const d = b;
        g.fillStyle = D.fade(g, 0, y - 30, 0, h, ['#6f7c9c', '#2b3247']); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= n; x += 2) g.lineTo(x, y + low(x)); g.lineTo(n, h); g.fill(); g.fillStyle = D.fade(g, 0, 0, 0, y + 20, ['#5d3a18', '#b98146']); g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= n; x += 2) g.lineTo(x, Math.min(y + up(x) + d, y + low(x))); g.lineTo(n, 0); g.fill();
        spots = 0; let s = -1; for (let x = 0; x <= n + 2; x += 2) { const on = x <= n && up(x) + d > low(x); if (on && s < 0) s = x; if (!on && s >= 0) { const c = (s + x) / 2; spots++; D.glow(g, c, y + low(c), 17, [255, 190, 90], .95); const p = []; for (let q = s; q <= x; q += 2) p.push([q, y + low(q)]); if (p.length > 1) D.path(g, p, '#fff0cf', 3); s = -1; } }
        D.arrow(g, w - 30, 12, w - 30, 12 + 14 + N * .034, D.c.force, 4.6); D.text(g, 'crate', 12, 18, { s: 13.5, b: 650, c: '#fff', halo: '#000' }); D.text(g, 'floor', 12, h - 16, { s: 13.5, b: 650, c: '#fff', halo: '#000' }); D.text(g, spots + ' spots touch', w / 2, h - 16, { a: 'center', s: 13.5, b: 650, c: '#ffe0a6', halo: '#000' });
      }
    });
    const out = el('output', {}), r = el('input', { type: 'range', min: 100, max: 1000, step: 50, value: N, 'aria-label': 'How hard they are pressed together', oninput: () => { N = +r.value; put(); } }), put = () => { r.style.setProperty('--at', (N - 100) / 9 + '%'); f.view.paint(); out.textContent = 'pressed with ' + U.fix(N) + ' N'; r.setAttribute('aria-valuetext', N + ' newtons, ' + spots + ' spots touch'); }; wrap.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  /* [what is moved, mass range, static, kinetic] */
  const LOADS = [['a wooden crate on a wooden floor', [20, 70, 1], .5, .3], ['a sofa on a carpet', [40, 80, 5], .6, .45], ['a refrigerator on a kitchen floor', [60, 110, 5], .4, .3], ['a sled with a child on snow', [25, 50, 1], .14, .1], ['a steel box on a steel table', [5, 25, 1], .6, .3], ['a bookshelf on a wooden floor', [35, 90, 5], .45, .3], ['a box with rubber feet on wet concrete', [20, 60, 5], .7, .5], ['a washing machine on tiles', [60, 90, 5], .5, .35], ['a block of ice on ice', [10, 60, 5], .1, .03], ['a hay bale on a barn floor', [18, 40, 1], .55, .4], ['a desk on a wooden floor', [30, 60, 1], .42, .3], ['a metal locker on a wooden floor', [40, 75, 5], .5, .3]];

  L.stop({
    id: 'friction', n: 5, title: 'Stuck, then sliding', why: 'You push a heavy crate. Nothing. Nothing. And then it suddenly shoots off. Why?', secs: ['5.1'], min: 25,
    gist: 'Static friction matches your pull, but only up to a limit. Once things slide, friction is weaker.',
    blocks: [
      { t: 'recall', from: 'From stop 4', q: { ask: 'A crate of 30 kg stands on a flat floor. How hard does the floor push it up?', a: 1, options: [['With 30 N', '30 kg is the mass. How big is the weight that the floor has to hold up?'], ['With 294 N', 'Right. The crate rests, so the support force equals the weight: 30 kg \u00d7 9.80 m/s^{2}.'], ['Not at all', 'Something has to cancel the weight, or the crate would fall.']] } },

      { t: 'guess', ask: 'You pull a heavy crate with 100 N, and it does not move. How big is the friction on it?', a: 1, options: [
        { t: 'More than 100 N, because the crate stays put', say: 'If friction were bigger than the pull, the crate would start to move backward. It was exactly as big as the pull.' },
        { t: 'Exactly 100 N', say: 'Yes. The crate rests, so the net force is zero. Friction matches your pull.' },
        { t: 'Zero, because nothing moves', say: 'Then the pull would be the only force, and the crate would speed up. Friction was exactly as big as the pull.' }] },

      { t: 'lab', sim: 'drag', title: 'Until it breaks loose', intro: 'A small tug with very good grip pulls a crate over a floor. A spring scale between them measures the pull. Drag the tug to the right, or use the slider.' },

      { t: 'text', title: 'Two kinds of friction', verdict: true, body: [
        '<p>As long as nothing slides, <b>static friction</b> gives exactly what it takes to hold the crate. But it can grow only up to a limit:</p>',
        '<div class="eq">*f*_{s} \u2264 *\u03bc*_{s}*N* <small>The greatest static friction is *\u03bc*_{s} times the support force *N*. The Greek letter *\u03bc*, spoken \u201cmew\u201d, stands for the <b>coefficient of friction</b>, a number without a unit that belongs to the two surfaces. The small s means static.</small></div>',
        '<p>Once the crate slides, <b>kinetic friction</b> takes over. It is weaker. It stays about the same, no matter how hard you pull or how fast the crate slides:</p>',
        '<div class="eq">*f*_{k} = *\u03bc*_{k}*N* <small>The small k means kinetic. For most surfaces *\u03bc*_{k} is smaller than *\u03bc*_{s}.</small></div>',
        '<p>In stop 1 we left this difference out to keep things simple. There your box of 10 kg started on the wood with a little more than 29.4 N. A real one would need more than 49 N to start, and after that only 29.4 N to keep going.</p>',
        '<p>Why does friction grow with the support force? Even smooth surfaces are rough when you look closely:</p>', rough,
        '<p>While the surfaces slide, these spots have no time to settle into each other. So kinetic friction is weaker.</p>',
        '<p>A rolling tire does not slide over the road. It grips with static friction, the stronger kind. When a wheel locks, it stops turning. The tire slides, and only kinetic friction is left. That is why cars have antilock brakes: they keep the wheels rolling.</p>'] },

      { t: 'sort', title: 'Static or kinetic?', ask: 'Which kind of friction acts here? Ask yourself whether the two surfaces slide over each other.', cats: ['Static', 'Kinetic'], miss: 'Look at the place where the two things touch. Do they slide over each other there?', items: [
        ['A sled slides down a snowy hill.', 1, 'Right. The runners slide over the snow.'],
        ['A car is parked on a steep street.', 0, 'Right. The tires do not slide, so static friction holds the car.'],
        ['Your shoe pushes off the ground when you walk.', 0, 'Right. The shoe stays where it is while you push. It slides only when you slip.'],
        ['You rub your hands together to warm them.', 1, 'Right. Your palms slide over each other.'],
        ['A tire rolls along the road without slipping.', 0, 'Right. The spot that touches the road stands still for a moment. That surprises most people.'],
        ['A player slides into home base.', 1, 'Right. Kinetic friction slows the player down.']] },

      { t: 'example', title: 'Will the sofa move?', ask: 'A sofa of 45 kg stands on a floor. The coefficients are *\u03bc*_{s} = 0.40 and *\u03bc*_{k} = 0.25. You push it with 200 N. What happens?', steps: [
        ['Find the support force. The floor is flat, so it equals the weight.', '*N* = 45 kg \u00d7 9.80 m/s^{2} = 441 N'],
        ['Find the greatest static friction.', '*\u03bc*_{s}*N* = 0.40 \u00d7 441 N = 176 N'],
        ['Your push is bigger, so the sofa breaks loose. Now kinetic friction counts.', '*f*_{k} = *\u03bc*_{k}*N* = 0.25 \u00d7 441 N = 110 N'],
        ['What is left over speeds it up.', '*a* = ' + L.frac('200 N \u2212 110 N', '45 kg') + ' = 2.0 m/s^{2}'],
        ['With a push of 150 N the sofa would stay put, and friction would be 150 N.', '']] },

      { t: 'faded', ask: 'A wooden box of 20 kg stands on a wooden floor (*\u03bc*_{s} = 0.50, *\u03bc*_{k} = 0.30). You pull it with 110 N.', lines: [
        { line: 'The support force of the floor:', ans: 196, unit: 'N', traps: [[20, 'That is the mass. Multiply it by *g*.'], [98, 'You are one step ahead. First find how hard the floor pushes up.'], [110, 'That is your pull. The support force holds up the weight.']], hint: 'The floor is flat, so it equals the weight.', steps: ['*N* = 20 kg \u00d7 9.80 m/s^{2} = 196 N'] },
        { line: 'The greatest static friction:', ans: 98, unit: 'N', traps: [[58.8, 'That is the kinetic friction. For the start you need *\u03bc*_{s}.'], [110, 'That is your pull. How much can static friction take?'], [392, 'You divided. Multiply the support force by *\u03bc*_{s}.']], hint: 'Multiply the support force by *\u03bc*_{s}.', steps: ['*\u03bc*_{s}*N* = 0.50 \u00d7 196 N = 98 N'], say: 'Right. Your pull of 110 N is bigger, so the box starts to slide.' },
        { line: 'The acceleration while it slides:', ans: 2.56, unit: 'm/s^{2}', traps: [[.6, 'You used static friction. While the box slides, use *\u03bc*_{k}.'], [5.5, 'You left out the friction.'], [2.94, 'That is the friction divided by the mass. Use what is left over from your pull.'], [51.2, 'That is the net force. Divide it by the mass.']], hint: 'Kinetic friction is 0.30 \u00d7 196 N. Subtract it from your pull, then divide by the mass.', steps: ['*f*_{k} = 0.30 \u00d7 196 N = 58.8 N', '*a* = (110 N \u2212 58.8 N) \u00f7 20 kg = 2.56 m/s^{2}'] }] },

      { t: 'practice', make: U.clean((r, k) => {
        const [what, M, s, q] = r.pick(LOADS), m = r.step(...M), N = m * U.G, n = x => U.num(x), two = x => U.fix(x, 2), W = ['*N* = *mg* = ' + m + ' kg \u00d7 9.80 m/s^{2} = ' + U.exact(N) + ' N'], cap = what[0].toUpperCase() + what.slice(1), it = '*\u03bc*_{s}\u00a0=\u00a0' + two(s) + ', *\u03bc*_{k}\u00a0=\u00a0' + two(q);
        if (k % 3 === 0) {
          if (r() < .45) { const lim = s * N, P = Math.max(2, Math.round(lim * r.step(.35, .9, .05) / (lim > 60 ? 5 : 1)) * (lim > 60 ? 5 : 1)); if (P < lim * .95 && Math.abs(P / (q * N) - 1) > .08) return { ask: 'You push ' + what + ' (' + m + ' kg, ' + it + ') with ' + P + ' N. It does not move. How big is the friction?', ans: P, unit: 'N', traps: [[lim, 'That is the greatest static friction. The thing rests, so friction is only as big as your push.'], [q * N, 'Kinetic friction acts only while things slide. This thing rests.'], [0, 'Without friction, your push would get it moving.']], hint: 'It does not move. What does that tell you about the net force?', steps: ['It rests, so the net force is zero.', 'Friction = push = ' + P + ' N'] }; }
          return { ask: 'How hard do you have to push ' + what + ' to get it moving? Its mass is ' + m + ' kg, and ' + it + '.', ans: s * N, unit: 'N', traps: [[q * N, 'That is enough to keep it moving, but not to start it. Use *\u03bc*_{s}.'], [N, 'That is the support force. Multiply it by *\u03bc*_{s}.'], [s * m, 'You used the mass. First find the support force in newtons.']], hint: 'Your push has to beat the greatest static friction.', steps: W.concat(['*\u03bc*_{s}*N* = ' + two(s) + ' \u00d7 ' + U.exact(N) + ' N = ' + n(s * N) + ' N']) };
        }
        if (k % 3 === 1) { const lim = q * N, a0 = r.step(.4, 2.4, .1), P = Math.round((lim + m * a0) / (lim > 60 ? 5 : 1)) * (lim > 60 ? 5 : 1), a = (P - lim) / m, bad = [P / m, lim / m, P - lim].some(z => Math.abs(z / a - 1) < .06); if (!bad && a > .2 && r() < .7) return { ask: cap + ' is already sliding, and you push it with ' + P + ' N. Its mass is ' + m + ' kg, and ' + it + '. What is its acceleration?', ans: a, unit: 'm/s^{2}', tol: .03, traps: [[P / m, 'You left out the friction.'], [(P - s * N) / m, 'You used *\u03bc*_{s}. It slides, so use *\u03bc*_{k}.'], [lim / m, 'That is the friction divided by the mass. Use what is left over from your push.'], [P - lim, 'That is the net force. Divide it by the mass.']], hint: 'Find the kinetic friction. Subtract it from your push, then divide by the mass.', steps: W.concat(['*f*_{k} = ' + two(q) + ' \u00d7 ' + U.exact(N) + ' N = ' + U.exact(lim) + ' N', '*a* = (' + P + ' N \u2212 ' + U.exact(lim) + ' N) \u00f7 ' + m + ' kg = ' + n(a) + ' m/s^{2}']) };
          return { ask: cap + ' slides at a steady speed. Its mass is ' + m + ' kg, and ' + it + '. How hard do you push?', ans: lim, unit: 'N', traps: [[s * N, 'That is what it takes to start it. It slides already, so use *\u03bc*_{k}.'], [N, 'That is the support force. Multiply it by *\u03bc*_{k}.']], hint: 'At a steady speed your push only has to cancel the kinetic friction.', steps: W.concat(['Push = *\u03bc*_{k}*N* = ' + two(q) + ' \u00d7 ' + U.exact(N) + ' N = ' + n(lim) + ' N']) }; }
        const start = r() < .5, F = +((start ? s : q) * N * r.step(.85, 1.15, .05)).toPrecision(2), mu = F / N; return { ask: start ? 'You pull ' + what + ' harder and harder. Its mass is ' + m + ' kg, and it breaks loose at ' + n(F) + ' N. What is the coefficient of static friction?' : 'It takes ' + n(F) + ' N to keep ' + what + ' sliding at a steady speed. Its mass is ' + m + ' kg. What is the coefficient of kinetic friction?', ans: mu, unit: '', tol: .03, traps: [[F / m, 'You divided by the mass. Divide by the support force, in newtons.'], [N / F, 'That is upside down. Divide the friction by the support force.'], [N, 'That is the support force. Divide the friction by it.']], hint: 'Friction = *\u03bc* \u00d7 *N*. So *\u03bc* is the friction divided by the support force.', steps: W.concat(['*\u03bc* = ' + n(F) + ' N \u00f7 ' + U.exact(N) + ' N = ' + n(mu)]), say: 'Right. It has no unit, because the newtons cancel.' };
      }) },

      { t: 'check', qs: [
        { ask: 'You push a heavy desk with 200 N, and it does not move. How big is the friction?', a: 0, options: [['200 N', 'Right. The desk rests, so friction cancels your push.'], ['More than 200 N', 'Then the net force would point toward you, and the desk would move toward you.'], ['You can\u2019t tell without the coefficient.', 'The coefficient tells only how big friction can get. What does it take to keep the desk at rest?']] },
        { ask: 'Why is it harder to start a crate than to keep it sliding?', a: 2, options: [['A sliding crate has less mass.', 'The mass never changes.'], ['There is no friction while it slides.', 'Then it would slide on forever without a push. Does a crate on a floor do that?'], ['Static friction can get bigger than kinetic friction.', 'Right. Once the crate slides, a smaller push is enough to keep it going.']] },
        { ask: 'A brick lies on its big side. You stand it on its small side. What happens to the greatest static friction?', a: 1, options: [['It gets smaller, because less area touches.', 'Less area touches, but it is pressed harder. Is the area in *f*_{s} \u2264 *\u03bc*_{s}*N*?'], ['It stays the same.', 'Right. Only the two surfaces and the support force count.'], ['It gets bigger.', 'The support force is still the weight of the brick.']] },
        { ask: 'Why does a car on a paved road stop sooner when its wheels keep rolling than when they lock?', a: 0, options: [['Rolling tires use static friction.', 'Right. And static friction can get bigger than kinetic friction.'], ['Locked wheels make the car heavier.', 'The weight of the car does not change.'], ['Rolling tires have no friction.', 'Without friction the car could not stop at all.']] }] },

      { t: 'book', secs: ['5.1'], look: ['The table with coefficients of friction. Which pair of surfaces is the most slippery one?', 'What the book says about the area of contact.'], q: { ask: 'What is the coefficient of kinetic friction for rubber on dry concrete, according to the table in the book?', ans: .7, abs: .01, unit: '', traps: [[1, 'That is static friction. Look in the other column.'], [.5, 'That is for wet concrete. Look at dry concrete.'], [.3, 'That is for wood on wood. Look for rubber.']], hint: 'Find the table in section 5.1. There is one column for static and one for kinetic friction.', steps: ['The table gives 0.7 for rubber on dry concrete, kinetic.'], say: 'Right. On wet concrete it is smaller, 0.5 at most. That is one more reason to drive slower in the rain.' } },

      { t: 'tell', ask: 'You push a heavy shelf. Nothing happens, you push harder, and suddenly it shoots off. Explain what goes on.', model: 'As long as the shelf rests, static friction cancels your push. It grows together with your push, but only up to a limit. When you push harder than that, the shelf breaks loose. Now kinetic friction holds it back, and that is weaker. You are still pushing just as hard, so a net force is left over, and the shelf speeds up at once.', points: ['Static friction grows with your push, up to a limit.', 'Kinetic friction is weaker.', 'The net force that is left over speeds the shelf up.'] }
    ]
  });
})();
