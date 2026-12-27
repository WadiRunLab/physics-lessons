/* Stop 3. Potential energy and the conservation of energy: the student builds a roller coaster. OpenStax 7.3, 7.4 and 7.6 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u4, el = L.el, G = U.G, KE = U.c.ke, PE = U.c.pe;
  const CAR = 300, NAME = ['A', 'B', 'C', 'D', 'E'], TOP = 30; /* the empty car has 300 kg, and four riders have as much again */
  const m1 = x => L.fix(x, Math.abs(x % 1) > .01 ? 1 : 0), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- drawings ---------- */
  /* the night over the park, dim, so that it does not get in the way */
  const park = (g, w, y, k) => {
    g.fillStyle = D.fade(g, 0, 0, 0, y, ['#04050c', '#0a0e24', '#1c1a42']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .75, Math.round(w / 11), 'park'); D.glow(g, w * .66, y, Math.min(w * .42, 260), [150, 90, 200], .2);
    const x = w * .7, r = 7.6 * k, cy = y - 9.4 * k, c = 'rgba(150,150,215,.2)'; D.line(g, x, cy, x - r * .62, y, c, 2); D.line(g, x, cy, x + r * .62, y, c, 2); D.ring(g, x, cy, r, c, 2); D.ring(g, x, cy, r * .9, c, 1);
    for (let i = 0; i < 12; i++) { const a = i * D.TAU / 12 + .1, X = x + Math.cos(a) * r, Y = cy + Math.sin(a) * r; D.line(g, x, cy, X, Y, 'rgba(150,150,215,.13)', 1); D.dot(g, X, Y, Math.max(1.6, k * .28), ['rgba(255,200,87,.5)', 'rgba(255,122,128,.5)', 'rgba(111,227,255,.45)'][i % 3]); D.dot(g, x + Math.cos(a + .26) * r, cy + Math.sin(a + .26) * r, 1, 'rgba(255,240,210,.5)'); }
    const q = L.rng(41); for (let i = 0; i < w / 15; i++) { const s = (.9 + q() * 1.9) * k, X = q() * w; g.beginPath(); g.moveTo(X - s * .4, y); g.quadraticCurveTo(X - s * .3, y - s * .8, X, y - s); g.quadraticCurveTo(X + s * .3, y - s * .8, X + s * .4, y); g.fillStyle = 'rgba(9,11,26,.95)'; g.fill(); }
  };
  /* The track: a rail on a tube, carried by a lattice of beams. H(px) = height of the rail in page pixels, from x0 to x1, base = the ground, u = 5 m in pixels */
  const rail = (g, H, x0, x1, from, base, u, gap) => {
    const posts = []; for (let x = from; x < x1; x += gap) posts.push([x, H(x) + 8]); const c = 'rgba(134,146,196,.3)';
    posts.forEach(([x, y], i) => { if (base - y > 3) D.line(g, x, y, x, base, c, 1.4); const q = posts[i + 1]; if (!q) return; for (let b = base; b > Math.max(y, q[1]) + 5; b -= u) { if (b < base) D.line(g, x, b, q[0], b, c, 1); if (b - u > Math.max(y, q[1]) - 4) D.line(g, i % 2 ? x : q[0], b, i % 2 ? q[0] : x, b - u, 'rgba(134,146,196,.18)', 1); } });
    const up = [], low = []; let far = 0, old = null; for (let x = x0; x <= x1 + 2; x += 2) { const y = H(x), a = Math.atan2(H(x + 1) - H(x - 1), 2), p = [x - Math.sin(a) * 5, y + Math.cos(a) * 5]; up.push([x, y]); low.push(p); if (old) far += Math.hypot(x - old[0], y - old[1]); old = [x, y]; if (far > 10) { far = 0; D.line(g, x, y, ...p, '#7c86ad', 1.4); } }
    D.path(g, low, '#56608a', 3.4); D.path(g, up, '#cdd5ec', 2.2);
  };

  /* ---------- the experiment ---------- */
  L.sims.track = lab => {
    let run = '', x = 0, v = 0, upto = null, turn = null, seen = {}, t = 0; const empty = {}, hs = () => lab.memo.hs = lab.memo.hs || [24, 6, 16, 2, 9], at = () => NAME.indexOf(lab.v.p), mass = () => CAR * (lab.v.full ? 2 : 1);
    /* the same scale to the right and up, so the slopes are real. On a wide screen the track is longer. */
    const lay = (w, h) => { const sm = w < 600, base = h - 46, k = (base - 42) / TOP, A = sm ? 94 : 142; return { sm, base, k, A, col: sm ? 50 : 78, l: Math.max(sm ? 34 : 38, 4.2 * k), X: (w - (sm ? 30 : 44) - A) / k }; };
    const now = () => lay(lab.view.w, lab.view.h), curve = q => U.curve([0, .25, .5, .75, 1].map(u => u * q.X), hs()), rest = q => (q.col - q.A) / q.k;
    const reset = () => { run = ''; x = null; v = 0; upto = null; turn = null; seen = {}; t = 0; }, out = () => run === 'end' && x == null, high = () => out() ? hs()[4] : x == null || !lab.view ? hs()[0] : curve(now()).y(x);
    const go = () => { reset(); lab.save(); if (hs()[1] > hs()[0] - 1) { lab.note('From A the track has to go down first. Lower B, or raise A.', 'no'); return; } lab.note(''); run = 'go'; x = rest(now()); v = .5; };
    /* the car has passed E */
    const through = () => {
      const H = hs(), i = [1, 2, 3, 4].reduce((a, b) => H[b] < H[a] ? b : a), top = seen[i], key = H.join(); lab.note('The car is through. It was fastest at ' + NAME[i] + ', with ' + L.fix(top, 1) + '\u00a0m/s.', 'ok');
      if (!lab.memo.t.run) { lab.memo.low = NAME[i]; lab.hit('run'); } if (H[2] > H[1] && H[2] > H[3] && H[2] < H[0]) { if (H[2] >= H[0] - .5) lab.hit('brink'); else if (H[2] >= H[0] - 4 && !lab.memo.t.brink) lab.note('It gets over the hill. Would it still get over, if C were a little higher?', 'ok'); } if (Math.abs(top - 14) < .15) lab.hit('ten'); if (!lab.v.full) empty[key] = 1; else if (empty[key]) lab.hit('full');
    };
    return {
      spot: i => { const q = now(); return [q.A + i * q.X * q.k / 4, q.base - hs()[i] * q.k]; },
      controls: [
        { k: 'p', type: 'pick', name: 'Point of the track', def: 'C', options: NAME.map(n => [n, n]) },
        { k: 'h', name: 'Height of this point', min: 0, max: TOP, step: .5, def: hs()[2], unit: 'm', dec: 1 },
        { k: 'go', type: 'button', name: 'Let the car go', main: true, press: go },
        { k: 'full', type: 'check', name: 'Four riders get in', def: false }],
      change(k) { if (k === 'p') lab.set('h', hs()[at()]); else if (k === 'full') reset(); else { if (at() === 0 && lab.v.h < 5) { lab.set('h', 5); return; } if (hs()[at()] !== lab.v.h) { hs()[at()] = lab.v.h; reset(); } } }, start() { reset(); },
      meters: [{ name: 'Speed', val: () => L.fix(out() ? Math.sqrt(2 * G * Math.max(0, hs()[0] - hs()[4])) : Math.abs(v), 1) + '\u00a0m/s' }, { name: '<span style="color:' + KE + '">Kinetic energy</span>', val: () => L.fix(mass() * (run && x > 0 || out() ? G * Math.max(0, hs()[0] - high()) : 0) / 1000, 1) + '\u00a0kJ' }, { name: '<span style="color:' + PE + '">Potential energy</span>', val: () => L.fix(mass() * G * high() / 1000, 1) + '\u00a0kJ' }],
      tasks: [
        { id: 'run', ask: 'Let the car go. At which point is it fastest?', say: () => 'At ' + (lab.memo.low || 'D') + ', the lowest point. Going down makes the car faster, going up makes it slower again.' },
        { id: 'brink', ask: 'Make C a hill that is as high as possible. The car still has to get over it.', hint: 'Compare the height of C with the height of A.', say: 'The hill has to be a little lower than the start. On top the car has almost no kinetic energy left.' },
        { id: 'wall', ask: 'Now make C too high. How far up does the car get?', say: 'Exactly as high as it started. Then it rolls back. It has no energy to go higher.' },
        { id: 'ten', ask: 'Build a track on which the car is going 14.0 m/s at its lowest point.', hint: 'Only one length counts. Measure from A straight down to the lowest point.', say: 'The lowest point has to be 10 m below the start. From rest and without friction, a drop of 10 m always gives 14.0 m/s, whatever the track looks like.' },
        { id: 'full', ask: 'Let four riders get in. They double the mass. How much faster is the car now on the same track?', hint: 'Run the same track twice, once without riders and once with them.', say: 'Not faster at all. The car has twice the energy, but it also has twice the mass to move.' }
      ],
      height: w => w < 600 ? 330 : 390,
      describe: () => 'A roller coaster track through five points. ' + NAME.map((n, i) => n + ' is ' + m1(hs()[i]) + ' meters high').join(', ') + '. ' + (run === 'go' ? 'The car is at a height of ' + L.fix(high(), 1) + ' meters and moves at ' + L.fix(Math.abs(v), 1) + ' meters per second.' : run ? 'The run is over.' : 'The car waits at the start, next to A.'),
      tick(dt) {
        if (run !== 'go') return false; const q = now(), c = curve(q), h0 = hs()[0], n = Math.max(1, Math.ceil(dt / .003)); t += dt;
        for (let i = 0; i < n && run === 'go'; i++) {
          /* on the first meters, where it hardly moves, the clock runs faster. Then: along the slope the car speeds up with g times the sine of the angle. The energy keeps the speed exact. */
          const s = c.s(x), cos = 1 / Math.hypot(1, s), d = dt / n * (x < 0 ? 5 : turn == null && x < q.X / 8 ? 1 + 1.6 * Math.exp(-v * v / 4) : 1), was = v, y = c.y(x);
          v -= G * s * cos * d; if (y < h0 - .05 && v) v = Math.sign(v) * Math.sqrt(2 * G * (h0 - .02 - y)); const x1 = x + v * cos * d;
          for (let j = 1; j < 5; j++) { const k = j * q.X / 4; if (x < k && x1 >= k) { seen[j] = Math.sqrt(Math.max(0, 2 * G * (h0 - hs()[j]))); if (j === 4) through(); } } x = x1; upto = Math.max(upto == null ? x : upto, x);
          if (was > 0 && v <= 0) { turn = x; lab.note('The car turned around at a height of ' + L.fix(y, 1) + '\u00a0m. It started at ' + L.fix(h0, 1) + '\u00a0m.', 'no'); lab.hit('wall'); } else if (was < 0 && v >= 0) { run = 'end'; v = 0; }
          if (q.A + x * q.k > lab.view.w + q.l) { run = 'end'; v = 0; x = null; }
        }
        return true;
      },
      grab(px, py, w, h, reach) { let best = null, d = reach + 8; NAME.forEach((_, i) => { const q = lay(w, h), n = Math.hypot(px - q.A - i * q.X * q.k / 4, py - q.base + hs()[i] * q.k); if (n < d) { d = n; best = i; } }); return best; },
      drag(i, px, py, w, h) { const q = lay(w, h); if (at() !== i) lab.set('p', NAME[i], true); const y = clamp(Math.round((q.base - py) / q.k * 2) / 2, i ? 0 : 5, TOP); if (y !== lab.v.h) lab.set('h', y, true); },
      draw(g, w, h) {
        const q = lay(w, h), { sm, base, k, A, col, l } = q, c = curve(q), H = hs(), h0 = H[0], Y = u => base - u * k, X = u => A + u * k, high = px => Y(c.y((px - A) / k)), go = run === 'go', cw = (sm ? 19 : 25) * mass() / CAR;
        park(g, w, base, k); for (let u = 10; u <= TOP; u += 10) { D.line(g, sm ? 20 : 36, Y(u), w, Y(u), 'rgba(170,180,230,.1)', 1); D.text(g, sm ? String(u) : u + ' m', sm ? 18 : 34, Y(u), { a: 'right', s: 12.5, c: '#8f94b0' }); }
        D.ground(g, 0, w, base, { depth: 40, c: 'rgba(58,60,104,.6)', line: '#7d84ac' }); D.text(g, '0', sm ? 18 : 34, base + 12, { a: 'right', s: 12.5, c: '#8f94b0' });
        rail(g, high, col - (sm ? 27 : 38), w, A, base, 5 * k, sm ? 17 : 24);
        /* where the car has been, the rail glows. Without friction the speed depends only on the height, so one gradient from top to bottom gives the color: violet where it was slow, bright blue where it was fast. */
        if (upto != null) { const end = Math.min(w, X(upto)), p = []; for (let px = A; px < end; px += 2) p.push([px, high(px)]); p.push([end, high(end)]); const light = (a, b) => D.fade(g, 0, Y(h0), 0, Y(0), ['rgba(165,141,255,' + a + ')', 'rgba(138,184,255,' + (a + b) / 2 + ')', 'rgba(111,227,255,' + b + ')']), lay = (wide, a, b) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.strokeStyle = light(a, b); g.lineWidth = wide; g.lineJoin = 'round'; g.stroke(); }; if (end > A) { g.globalCompositeOperation = 'lighter'; lay(30, .02, .1); lay(20, .03, .14); lay(12, .06, .24); g.globalCompositeOperation = 'source-over'; lay(4.4, 1, 1); } }

        /* the energy: a column as high as the start. It carries the start, and the height of the car divides it. */
        const car = x == null ? rest(q) : x, y = run === 'go' || run === 'end' && x != null ? c.y(car) : h0, gone = x == null && run === 'end', e = gone ? H[4] : y; U.stack(g, col - cw / 2, base, cw, [[e * k, PE, 'potential'], [(h0 - e) * k, KE, 'kinetic']], h0 * k);
        if (go && X(car) > A) D.line(g, col + cw / 2 + 5, Y(y), Math.min(w, X(car) - l * .5), Y(y), 'rgba(255,255,255,.5)', 1, [2, 5]);
        /* turned around: as high as the start */
        if (turn != null) { D.line(g, col + 8, Y(h0), X(turn) + (sm ? 24 : 60), Y(h0), D.c.gold, 1.4, [6, 5]); D.dot(g, X(turn), Y(h0), 5, D.c.gold); if (sm) D.text(g, 'start height', (A + X(turn)) / 2 + 4, Y(h0) + 14, { a: 'center', s: 13, b: 600, c: D.c.gold, halo: '#070a16' }); else D.text(g, 'as high as the start', X(turn) - 12, Y(h0) - 15, { a: 'right', s: 13, b: 600, c: D.c.gold, halo: '#070a16' }); }

        /* the five points */
        H.forEach((u, i) => {
          const px = X(i * q.X / 4), py = Y(u), on = lab.v.p === NAME[i] && !go, left = i ? H[i - 1] : u + 1, right = i < 4 ? H[i + 1] : u, top = u >= left && u >= right && i > 0, down = i > 0 && u <= left && u <= right && !top; if (go) D.dot(g, px, py, 3.5, '#fff'); else { if (on) D.ring(g, px, py, 15.5, D.c.gold, 2); D.handle(g, px, py, 'y'); }
          const s = seen[i] != null && !(turn != null && i > 1 && X(i * q.X / 4) > X(turn)) ? L.fix(seen[i], 1) + ' m/s' : '', n = NAME[i] + '  ' + m1(u) + ' m', side = !top && !down, a = side ? (left > right ? 'left' : 'right') : 'center', tx = side ? px + (left > right ? 15 : -15) : px, y1 = down ? py + 23 : side ? py - (s ? 27 : 12) : py - (s ? 39 : 24);
          D.text(g, n, tx, y1, { a, s: 13, b: 700, c: '#fff', halo: '#070a16' }); if (s) D.text(g, s, tx, y1 + 14.5, { a, s: 13, b: 600, c: KE, halo: '#070a16' });
        });
        /* the car */
        if (!gone) { const px = X(car), r = l * .3, a = Math.atan2(high(px + r) - high(px - r), 2 * r), my = (high(px + r) + high(px - r)) / 2; if (go && v > 6) D.glow(g, px, my - l * .2, l * (.7 + v / 30), [111, 227, 255], .28); U.wagon(g, px, my - 1, a, l, lab.v.full ? 4 : 0, L.calm() ? 0 : clamp(Math.abs(v) / 14, 0, 1)); }
      }
    };
  };

  /* ---------- three slides of the same height ---------- */
  const SLIDES = [{ n: 'Steep', w: .26, p: [1, 0] }, { n: 'Gentle', w: .84, p: [1, 0] }, { n: 'With waves', w: .84, p: [1, .34, .6, .12, .3, 0] }, { w: .9, p: [1, .24, .52, 0] }]; /* the last one: the waves in a very small picture */
  /* the slide number i in the space (x, y, w, h): y(u) and the slope, u in meters, k pixels for a meter, high = its height in meters */
  const slide = (i, w, k, high) => { const s = SLIDES[i], X = s.w * w / k, n = s.p.length - 1, c = i > 1 ? U.curve(s.p.map((_, j) => X * j / n), s.p.map(v => v * high)) : { y: x => high * (1 - clamp(x / X, 0, 1)), s: x => x < 0 || x > X ? 0 : -high / X }; return { X, y: c.y, s: c.s }; };
  const drawSlide = (g, s, x, y, k, w) => { const p = [[x - 13, y - s.y(0) * k]]; for (let u = 0; u <= s.X; u += 2 / k) p.push([x + u * k, y - s.y(u) * k]); p.push([x + s.X * k, y], [x + w, y]); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.lineTo(x + w, y + 3); g.lineTo(x - 13, y + 3); g.closePath(); g.fillStyle = D.fade(g, 0, y - s.y(0) * k, 0, y, ['rgba(165,141,255,.34)', 'rgba(111,227,255,.1)']); g.fill(); D.path(g, p, '#dfe5f8', 2.6); };
  const pic = i => L.pic(w => 92, (g, w, h) => { const y = h - 12, k = (h - 32) / 5, W = Math.min(w - 40, 150), x = (w - W) / 2 + 6; D.ground(g, 0, w, y, { depth: 12 }); const s = slide(i, W, k, 5); drawSlide(g, s, x, y, k, W); D.dot(g, x - 5, y - s.y(0) * k - 6, 5, D.c.gold); }, 'A slide, ' + ['steep', 'gentle and long', 'with waves on the way down'][i] + '. It is as high as the others.');
  const allPic = L.pic(w => 92, (g, w, h) => { const y = h - 12, k = (h - 32) / 5, W = Math.min((w - 60) / 3, 90); D.ground(g, 0, w, y, { depth: 12 }); [0, 1, 2].forEach(i => { const x = w / 2 + (i - 1) * (W + 18) - W / 2 + 4, s = slide(i === 2 && W < 45 ? 3 : i, W, k, 5); drawSlide(g, s, x, y, k, W); D.dot(g, x - 5, y - s.y(0) * k - 6, 4, D.c.gold); }); }, 'All three slides next to each other.');

  /* three sliders start together. Each one feels the slope it is on. */
  const race = host => {
    const HIGH = 5, wrap = el('div', {}); host.append(wrap); let t = 0, raf = 0, last = 0, b = [0, 1, 2].map(() => ({ x: 0, v: 0, end: 0 })), on = false;
    const lay = (w, h) => { const gap = w < 520 ? 26 : 44, W = (w - gap * 3 - 8) / 3, y = h - 50; return { W, y, k: (y - 34) / HIGH, at: i => gap + 2 + i * (W + gap) }; };
    const f = L.figure(wrap, {
      dark: true, height: w => w < 520 ? 210 : 240, label: 'Three slides, all 5 meters high: steep, gentle and with waves. All three sliders have 9.9 meters per second at the bottom. The one on the steep slide arrives first.', cap: 'Three slides, 5 m high, no friction. Watch the speed at the bottom, and who is there first.',
      draw(g, w, h) { const q = lay(w, h); D.ground(g, 0, w, q.y, { depth: 14 }); [0, 1, 2].forEach(i => { const s = slide(i, q.W, q.k, HIGH), x = q.at(i), p = b[i], y = s.y(p.x); drawSlide(g, s, x, q.y, q.k, q.W); const px = x + (p.x > 0 ? p.x * q.k : -5), py = q.y - y * q.k - 6; if (p.v > 3) D.glow(g, px, py, 20, [111, 227, 255], .4); D.dot(g, px, py, 6, D.c.gold); D.text(g, SLIDES[i].n, x + q.W / 2 - 6, 15, { a: 'center', s: 13, b: 600, c: '#fff' }); D.text(g, p.end ? L.fix(Math.sqrt(2 * G * HIGH), 1) + ' m/s' : L.fix(p.v, 1) + ' m/s', x + q.W / 2 - 6, q.y + 20, { a: 'center', s: 14, b: 700, c: p.end ? KE : '#fff' }); if (p.end) D.text(g, 'after ' + L.fix(p.end, 1) + ' s', x + q.W / 2 - 6, q.y + 38, { a: 'center', s: 12.5 }); }); }
    });
    const step = now => {
      raf = 0; if (!f.view.cv.isConnected) return; const dt = Math.min(.04, last ? (now - last) / 1000 : .016) * L.speed; last = now; t += dt; const q = lay(f.view.w, f.view.h);
      b.forEach((p, i) => { const s = slide(i, q.W, q.k, HIGH); for (let j = 0; j < 12; j++) { const z = s.s(p.x), c = 1 / Math.hypot(1, z), d = dt / 12; if (!p.end) { p.v -= G * z * c * d; const y = s.y(p.x); if (p.x > .05) p.v = Math.sqrt(2 * G * (HIGH - y)); } p.x += p.v * c * d; if (!p.end && p.x >= s.X) { p.end = t - dt + d * j; p.v = Math.sqrt(2 * G * HIGH); } } p.x = Math.min(p.x, (q.W - 7) / q.k); if (p.x >= (q.W - 7) / q.k) p.stop = 1; }); f.view.paint(); if (b.some(p => !p.stop)) raf = requestAnimationFrame(step); else on = false;
    };
    const go = el('button', { type: 'button', class: 'btn', onclick: () => { if (on) return; on = true; t = 0; last = 0; b = [0, 1, 2].map(() => ({ x: .012, v: .05, end: 0 })); raf = requestAnimationFrame(step); } }, 'Let them go'); wrap.append(el('div', { class: 'fig-ctl' }, go));
  };

  const near = (list, a) => list.filter(t => Math.abs(t[0] - a) > .03 * Math.abs(a) && t[0] > 0);
  L.stop({
    id: 'coaster', n: 3, title: 'Up and down for free', why: 'A roller coaster car has no engine on board. What carries it up the next hill?', secs: ['7.3', '7.4', '7.6'], min: 25,
    gist: 'Height stores energy: *mgh*. On the way down it turns into kinetic energy, and on the way up it turns back. Without friction the sum never changes.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'A crane lifts a pallet of bricks that weighs 5,000 N by 6 m. How much work does it do on the pallet?', ans: 30000, unit: 'J', traps: [[833, 'You divided. Work is force <i>times</i> distance.'], [5006, 'You added. Work is force <i>times</i> distance.'], [294000, 'The 5,000 N are already the weight, so there is no need for 9.80.']], hint: 'The force points up, along the motion. So multiply the force by the distance.', steps: ['*W* = *Fd*', '*W* = 5,000 N \u00d7 6 m = 30,000 J'] } },

      { t: 'guess', ask: 'Three slides are equally high, and there is no friction. On which one are you fastest at the bottom?', a: 3, options: [
        { t: 'On the steep one', pic: pic(0), say: 'The steep slide is over sooner. But at the bottom the speed is the same on all three, because they are equally high.' },
        { t: 'On the long, gentle one', pic: pic(1), say: 'The gentle slide takes longer. But at the bottom the speed is the same on all three, because they are equally high.' },
        { t: 'On the one with waves', pic: pic(2), say: 'The waves take some speed on the way up and give it back on the way down. At the bottom the speed is the same on all three.' },
        { t: 'On all three the same', pic: allPic, say: 'Yes. Only the height counts, not the shape. The steep slide is over sooner, but the speed at the bottom is the same.' }] },

      { t: 'lab', sim: 'track', title: 'Build a roller coaster', intro: 'Drag the points up or down to shape the track. The car starts from rest next to A and then rolls without a motor and without friction. The column under the start shows its energy.' },

      { t: 'text', title: 'Energy stored in height', verdict: true, body: [
        '<p>To bring the car up to the start took work: its weight times the height. As long as the car is up there, this energy is stored. It is called <b>potential energy</b>.</p><div class="eq">*PE* = *mgh* <small>Potential energy: mass times 9.80 m/s^{2} times the height. In joules.</small></div>',
        '<p>On the way down it turns into kinetic energy. On the way up it turns back. If there is no friction, the sum of the two stays the same all the time. This is the <b>conservation of mechanical energy</b>. Mechanical energy is kinetic plus potential energy.</p><div class="eq">\u00bd*mv*^{2} + *mgh* = the same everywhere <small>What one part loses, the other part gains.</small></div>',
        race,
        '<p>The mass is in both parts, so it cancels. Something that starts from rest and comes down by a height *h* is this fast, whether it is light or heavy:</p><div class="eq">*v* = \u221a(2*gh*) <small>Speed after a drop *h*, starting from rest, without friction.</small></div>',
        '<p>You may count the height from any level you like, the floor or the street. Only the difference matters.</p><p>Springs store energy, too. Squeeze one, and it gives the energy back when you let go. That is <b>elastic potential energy</b>.</p>'] },

      { t: 'example', title: 'Down a hill on a sled', ask: 'A child on a sled starts from rest at the top of an icy hill. The hill is 12 m high. How fast is the sled at the bottom if friction does not matter?', steps: [
        ['At the top there is only potential energy, at the bottom only kinetic energy. Both have to be equal.', '\u00bd*mv*^{2} = *mgh*'],
        ['The mass cancels. Solve for the speed squared.', '*v*^{2} = 2*gh* = 2 \u00d7 9.80 m/s^{2} \u00d7 12 m = 235 m^{2}/s^{2}'],
        ['Take the square root.', '*v* = \u221a235 = 15.3 m/s'],
        ['That is 34 mi/h. On a real hill some friction makes it slower. That is the next stop.', '']] },

      { t: 'faded', ask: 'A skateboarder with a mass of 50 kg stands at the top of a ramp that is 3.0 m high. They roll down from rest, without friction.', lines: [
        { line: 'Their potential energy at the top:', ans: 1470, unit: 'J', traps: [[150, 'The factor *g* is missing. The energy is *mgh*, and *g* is 9.80 m/s^{2}.'], [490, 'That is their weight in newtons. Now multiply it by the height.']], hint: 'Multiply the mass, 9.80 m/s^{2} and the height.', steps: ['*PE* = *mgh*', '*PE* = 50 kg \u00d7 9.80 m/s^{2} \u00d7 3.0 m = 1,470 J'] },
        { line: 'Their kinetic energy halfway down, 1.5 m above the ground:', ans: 735, unit: 'J', traps: [[1470, 'Halfway down, a part of the energy is still potential energy.'], [0, 'They have come down by 1.5 m, so some potential energy has turned into kinetic energy.']], hint: 'At half the height they still have half of the potential energy. The rest is kinetic.', steps: ['*PE* = 50 kg \u00d7 9.80 m/s^{2} \u00d7 1.5 m = 735 J', '*KE* = 1,470 J \u2212 735 J = 735 J'] },
        { line: 'Their speed at the bottom:', ans: 7.67, unit: 'm/s', traps: [[58.8, 'That is the speed squared. Take the square root.'], [5.42, 'You used the height of 1.5 m, or you forgot the factor 2. From the top it is *v* = \u221a(2 \u00d7 9.80 \u00d7 3.0).']], hint: 'At the bottom all 1,470 J are kinetic energy. Or use *v* = \u221a(2*gh*).', steps: ['*v*^{2} = 2 \u00d7 9.80 m/s^{2} \u00d7 3.0 m = 58.8 m^{2}/s^{2}', '*v* = \u221a58.8 = 7.67 m/s'], say: 'Right. The mass of 50 kg was not needed for this.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [a, m, h] = r.pick([['A roofer carries a bundle of shingles with a mass of', r.step(20, 36, 2), r.step(3, 9, 1)], ['A forklift raises a crate with a mass of', r.step(200, 900, 50), r.pick([1.5, 2.5, 3, 3.5, 4, 4.5])], ['A lift in a garage raises a car with a mass of', r.step(1000, 2000, 100), r.step(1.2, 1.9, .1)], ['A climber has a mass of', r.step(50, 90, 5), r.step(8, 30, 2)]]), E = m * G * h, H = L.fix(h, h % 1 ? 1 : 0), climb = a.startsWith('A climber'); return { ask: a + ' ' + U.n(m) + ' kg' + (climb ? ' and climbs ' + H + ' m up a wall. How much potential energy does the climber gain?' : a.startsWith('A roofer') ? ' up to a roof ' + H + ' m high. How much potential energy does the bundle gain?' : ' by ' + H + ' m. How much potential energy does it gain?'), ans: E, unit: 'J', traps: near([[m * h, 'The factor *g* is missing. The energy is *mgh*, and *g* is 9.80 m/s^{2}.'], [m * G, 'That is the weight in newtons. Now multiply it by the height.'], [.5 * E, 'There is no \u00bd in *mgh*. The \u00bd belongs to the kinetic energy.']], E), hint: 'Multiply the mass, 9.80 m/s^{2} and the height.', steps: ['*PE* = *mgh*', '*PE* = ' + U.n(m) + ' kg \u00d7 9.80 m/s^{2} \u00d7 ' + H + ' m = ' + U.s(E, 7) + ' J'] }; }
        if (k % 3 === 1) { const s = r.pick(['A sled starts from rest and slides down an icy hill that is ', 'A roller coaster car starts from rest and rolls down into a valley that is ', 'A skier starts from rest and glides down a slope that is ', 'A toy car starts from rest and rolls down a track that is ']); const q = s.includes('toy') ? r.step(.4, 2, .1) : s.includes('sled') ? r.step(2, 14, 1) : s.includes('skier') ? r.step(5, 40, 1) : r.step(8, 40, 1), V = Math.sqrt(2 * G * q); return { ask: s + L.fix(q, q % 1 ? 1 : 0) + ' m ' + (s.includes('valley') ? 'below the start' : 'high') + '. How fast ' + (s.includes('skier') ? 'are they' : 'is it') + ' at the bottom without friction?', ans: V, unit: 'm/s', traps: near([[2 * G * q, 'That is the speed squared. Take the square root.'], [Math.sqrt(G * q), 'The factor 2 is missing: *v* = \u221a(2*gh*).'], [G * q, 'From \u00bd*mv*^{2} = *mgh* you get *v*^{2} = 2*gh*. Then take the square root.']], V), hint: 'All the potential energy turns into kinetic energy: *v* = \u221a(2*gh*).', steps: ['*v*^{2} = 2*gh* = 2 \u00d7 9.80 m/s^{2} \u00d7 ' + L.fix(q, q % 1 ? 1 : 0) + ' m = ' + U.s(2 * G * q) + ' m^{2}/s^{2}', '*v* = ' + U.root(2 * G * q) + ' m/s'] }; }
        if (r() < .5) { const [s, v] = r.pick([['A bicycle rolls toward a hill at ', r.step(4, 14, 1)], ['A skateboarder reaches the foot of a ramp at ', r.step(3, 9, .5)], ['A cart on a smooth track moves toward a hill at ', r.step(2, 10, .5)], ['A ball is thrown straight up at ', r.step(5, 24, 1)]]), h = v * v / (2 * G); return { ask: s + U.s(v) + ' m/s. How high ' + (s.includes('boarder') ? 'do they' : 'does it') + ' get without friction' + (s.includes('ball') ? ' from the air' : ' and without a push') + '?', ans: h, unit: 'm', traps: near([[v / (2 * G), 'You did not square the speed. It is *h* = *v*^{2}/(2*g*).'], [v * v / G, 'The factor \u00bd is missing: *mgh* = \u00bd*mv*^{2}.'], [v * v / 2, 'You forgot to divide by *g*, 9.80 m/s^{2}.']], h), hint: 'At the highest point all the kinetic energy has turned into potential energy: *mgh* = \u00bd*mv*^{2}.', steps: ['*mgh* = \u00bd*mv*^{2}, so *h* = *v*^{2}/(2*g*)', '*h* = ' + U.s(v) + '^{2} \u00f7 (2 \u00d7 9.80) = ' + U.s(v * v) + ' \u00f7 19.6 = ' + L.num(h) + ' m'] }; }
        const u = r.step(3, 12, 1), h = r.step(4, 30, 1), v = Math.sqrt(u * u + 2 * G * h); return { ask: 'A roller coaster car goes over the top of a hill at ' + u + ' m/s. Then it drops by ' + h + ' m. How fast is it at the bottom without friction?', ans: v, unit: 'm/s', traps: near([[Math.sqrt(2 * G * h), 'That would be right from rest. But the car already has some kinetic energy on top.'], [u + Math.sqrt(2 * G * h), 'Speeds do not add up, energies do. Add *v*_{0}^{2} and 2*gh*, then take the square root.'], [u * u + 2 * G * h, 'That is the speed squared. Take the square root.']], v), hint: 'Add what it has already: *v*^{2} = *v*_{0}^{2} + 2*gh*.', steps: ['*v*^{2} = *v*_{0}^{2} + 2*gh* = ' + u * u + ' + ' + U.s(2 * G * h) + ' = ' + U.s(u * u + 2 * G * h) + ' m^{2}/s^{2}', '*v* = ' + U.root(u * u + 2 * G * h) + ' m/s'] };
      } },

      { t: 'check', qs: [
        { ask: 'A flowerpot falls from the second floor and another one from twice that height. How fast does the second one hit the ground? (No air.)', a: 1, options: [['Twice as fast', 'Twice the height gives twice the energy. But the speed is squared in the energy.'], ['About 1.4 times as fast', 'Right. Twice the energy means that the speed <i>squared</i> doubles, so the speed grows by \u221a2, about 1.4.'], ['Four times as fast', 'Then it would have sixteen times the energy, but it had only twice as much.']] },
        { ask: 'A ball drops from 20 m above the ground. Count the height from the ground. At which height does it have as much kinetic as potential energy? (No air.)', a: 0, options: [['At 10 m', 'Right. Halfway down, half of the energy has turned into kinetic energy.'], ['At 5 m', 'There, three quarters of the energy have already turned into kinetic energy.'], ['Just above the ground', 'There, almost all of the energy is kinetic.']] },
        { ask: 'A pendulum swings without friction. Where is it fastest?', a: 2, options: [['At the highest points, because it has the most energy there', 'It has the same total energy everywhere. At the top, all of it is potential energy.'], ['Halfway between the top and the middle', 'It is still going down there, so it is still gaining speed.'], ['At the lowest point', 'Right. There, the potential energy is smallest, so the kinetic energy is biggest.']] },
        { ask: 'You hike up a mountain. One trail is short and steep, the other one long and gentle. On which one do you gain more potential energy?', a: 2, options: [['On the steep one, because it is harder', 'It feels harder, because you do the work in less time. How do the two heights compare?'], ['On the long one, because you walk farther', 'The extra distance is mostly sideways. Your weight pulls straight down.'], ['On both the same', 'Right. The top is equally high. Only the height counts.']] }] },

      { t: 'book', secs: ['7.3', '7.6'], look: ['In 7.3: why only the difference in height counts, and not the path.', 'In 7.3: the roller coaster that already has some speed at the start.', 'In 7.6: the law of conservation of energy, in one sentence.'], q: { ask: 'A roller coaster car is going 5.00 m/s when it starts a drop of 20.0 m. How fast is it at the bottom without friction?', ans: 20.4, unit: 'm/s', abs: .15, traps: [[19.8, 'That is the speed from rest. This car is already going 5.00 m/s at the start.'], [24.8, 'Speeds do not add up, energies do. Add 5.00^{2} and 2*gh*, then take the square root.'], [417, 'That is the speed squared. Take the square root.']], hint: 'Add what it has already: *v*^{2} = *v*_{0}^{2} + 2*gh*.', steps: ['*v*^{2} = 5.00^{2} + 2 \u00d7 9.80 \u00d7 20.0 = 25 + 392 = 417 m^{2}/s^{2}', '*v* = \u221a417 = 20.4 m/s'], say: 'Right. From rest it would be 19.8 m/s. So the 5 m/s at the start hardly matter at the bottom.' } },

      { t: 'tell', ask: 'A friend builds a marble run. The second hill is higher than the start, and the marble never gets over it. What do you tell your friend?', model: 'The marble gets all its energy from the height of the start. On the way down this energy turns into kinetic energy, and on the way up it turns back. To get over a higher hill it would need more energy than it has. So it turns around at the height of the start, or a bit lower, because there is some friction. The second hill has to be lower than the start.', points: ['The energy comes from the height of the start.', 'Potential energy turns into kinetic energy and back, and the sum does not grow.', 'So no hill can be higher than the start.'] }
    ]
  });
})();
