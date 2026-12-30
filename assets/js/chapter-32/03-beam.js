/* Stop 3. Treating a tumor: beams that cross in one place, and protons that stop inside the body. OpenStax 32.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c32, F = L.frac, TAU = D.TAU, lim = U.lim;

  /* ---------- beams that cross ----------
     A head seen from above, lengths in cm, front at the top. Every shot leaves 10 Gy at its strongest place, 1.5 cm under the skin, and less and less behind it (U.xray). The machine turns around the tumor.
     Places of the tumor: far enough behind the eyes, so that every student can find a way around them. */
  const A = 7.6, B = 9.6, RT = 1.1, SAFE = 3, EYES = [[-3.2, -7.4], [3.2, -7.4]], RE = 1.2, SPOTS = [[-2.6, 1.8], [2.8, 2.4], [2.2, 3.6], [-1.8, 3.6], [2.4, 1.2], [-3, 2.8]], CELL = .2, NX = 78, NY = 98;
  /* how far behind the skin a point lies when the beam comes along (ux, uy) */
  const depth = (x, y, ux, uy) => { const a = ux * ux / A / A + uy * uy / B / B, b = 2 * (x * ux / A / A + y * uy / B / B), c = x * x / A / A + y * y / B / B - 1, d = b * b - 4 * a * c; return d <= 0 ? -1 : (b + Math.sqrt(d)) / 2 / a; };
  const GRID = Array.from({ length: NX * NY }, (_, i) => { const x = (i % NX - NX / 2 + .5) * CELL, y = (Math.floor(i / NX) - NY / 2 + .5) * CELL; return [x, y, x * x / A / A + y * y / B / B <= 1]; });
  /* one shot from the direction deg (0 = from the front, clockwise) with the width b, added to the map. Its edges are a little soft. */
  const shoot = (map, T, deg, b) => { const r = deg * Math.PI / 180, ux = -Math.sin(r), uy = Math.cos(r); GRID.forEach(([x, y, inside], i) => { if (!inside) return; const q = Math.abs((x - T[0]) * uy - (y - T[1]) * ux), e = 1 / (1 + Math.exp((q - b / 2) / .15)); if (e > .003) map[i] += 10 * e * U.xray(depth(x, y, ux, uy)); }); };
  /* the least dose in the tumor, the highest outside the safety ring and where it is, the highest in the eyes */
  const judge = (map, T) => { let t = 1e9, o = 0, e = 0, at = null; GRID.forEach(([x, y, inside], i) => { if (!inside) return; const r = Math.hypot(x - T[0], y - T[1]), d = map[i]; if (r <= RT) t = Math.min(t, d); if (r > SAFE && d > o) { o = d; at = [x, y]; } if (EYES.some(([a, b]) => Math.hypot(x - a, y - b) <= RE)) e = Math.max(e, d); }); return { t, o, e, at }; };
  U.crossTest = (T, shots) => { const m = new Float32Array(NX * NY); shots.forEach(([a, b]) => shoot(m, T, a, b)); return judge(m, T); }; /* for the tests */
  /* color of a dose in Gy: blue is little, white is a lot */
  const HEAT = [[0, 18, 40, 110, 0], [4, 24, 66, 170, .55], [14, 40, 120, 235, .82], [28, 140, 90, 225, .92], [42, 240, 110, 110, .96], [60, 255, 206, 100, 1], [85, 255, 255, 240, 1]];
  const heat = d => { let i = 1; while (i < HEAT.length - 1 && d > HEAT[i][0]) i++; const a = HEAT[i - 1], b = HEAT[i], u = lim((d - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3, 4].map(k => a[k] + (b[k] - a[k]) * u); };

  L.sims.cross = lab => {
    const v = lab.v, M = lab.memo, map = new Float32Array(NX * NY), pic = document.createElement('canvas'); pic.width = NX; pic.height = NY; let shots = [], res = { t: 0, o: 0, e: 0, at: null }, flash = 0, geo = null, fresh = true;
    const T = () => SPOTS[M.spot == null ? 0 : M.spot], r0 = x => Math.round(x);
    const paint = () => { const g = pic.getContext('2d'), im = g.createImageData(NX, NY); for (let i = 0; i < map.length; i++) { const c = heat(map[i]); for (let k = 0; k < 3; k++) im.data[4 * i + k] = c[k]; im.data[4 * i + 3] = GRID[i][2] ? 255 * c[3] : 0; } g.putImageData(im, 0, 0); fresh = false; };
    const redo = () => { map.fill(0); shots.forEach(([a, b]) => shoot(map, T(), a, b)); res = shots.length ? judge(map, T()) : { t: 0, o: 0, e: 0, at: null }; fresh = true; };
    const fire = () => {
      if (res.t >= 75) return lab.note('The tumor has more than enough. Take some beams back, or start again.', 'no'); shots.push([v.a, v.b]); redo(); flash = 1; const { t, o, e } = res, one = shots.every(q => q[0] === shots[0][0]);
      /* what counts is the rounded number that the student sees */
      if (r0(t) < 60) return lab.note(v.b < 2.2 ? 'The beam is too narrow. The edge of the tumor gets hardly anything.' : '');
      if (one) { if (!M.one) M.one = [r0(o), r0(t)]; lab.hit('one'); } if (r0(o) <= 30) { if (!M.many) M.many = [new Set(shots.map(q => q[0])).size, r0(o)]; lab.hit('many'); } if (r0(o) <= 40 && r0(e) <= 5) { if (!M.eyes) M.eyes = [r0(o), r0(e)]; lab.hit('eyes'); }
      const next = !M.t.one ? 'one' : !M.t.many ? 'many' : !M.t.eyes ? 'eyes' : ''; lab.note('The tumor has ' + r0(t) + ' Gy. ' + (next === 'many' ? 'But one place outside the ring got ' + r0(o) + ' Gy. The limit is 30.' : next === 'eyes' ? r0(e) > 5 ? 'But an eye got ' + r0(e) + ' Gy.' : 'The eyes are safe, but one place outside the ring got ' + r0(o) + ' Gy. The limit is 40.' : next === 'one' ? 'For this task, all shots must come from the same direction.' : 'The highest dose outside the ring is ' + r0(o) + ' Gy.'), next ? 'no' : 'ok');
    };
    return {
      controls: [
        { k: 'a', name: 'Direction of the machine', min: 0, max: 350, step: 10, def: 90, show: x => x + '\u00b0 ' + (x < 45 || x > 315 ? '(front)' : x < 135 ? '(right)' : x <= 225 ? '(back)' : '(left)') },
        { k: 'b', name: 'Width of the beam', min: 1, max: 5, step: .2, def: 4, unit: 'cm', dec: 1 },
        { k: 'go', type: 'button', name: 'Beam on', main: true, press: fire },
        { k: 'back', type: 'button', name: 'Take one back', press() { shots.pop(); redo(); lab.note(''); } },
        { k: 'new', type: 'button', name: 'Start again', press() { shots = []; redo(); lab.note(''); } }],
      start() { if (M.spot == null) { M.spot = Math.floor(lab.rnd() * SPOTS.length); lab.save(); } redo(); },
      change() { if (flash < .1) flash = 0; },
      meters: [{ name: 'Tumor', val: () => r0(res.t) + '\u00a0Gy' }, { name: 'Highest outside', val: () => r0(res.o) + '\u00a0Gy' }, { name: 'Eyes', val: () => r0(res.e) + '\u00a0Gy' }],
      tasks: [
        { id: 'one', ask: 'Give the tumor 60 Gy, and take all the shots from the same direction. What does the healthy tissue in front of it get?', hint: 'Do not turn the machine. Press \u201cBeam on\u201d until the tumor has 60 Gy.', say: () => 'It gets ' + (M.one ? M.one[0] : 'more') + ' Gy, more than the tumor with its ' + (M.one ? M.one[1] : 60) + ' Gy. On the way in, every centimeter of tissue takes out a part of the rays. No doctor would do it like this.' },
        { id: 'many', ask: 'Start again. Give the tumor 60 Gy, but no place outside the dashed ring may get more than 30 Gy.', hint: 'Turn the machine a little after each shot, all the way around. And make the beam only a little wider than the tumor.', say: () => 'Done with ' + (M.many ? M.many[0] : 'many') + ' directions, and at most ' + (M.many ? M.many[1] : 30) + ' Gy outside the ring. Each beam alone is weak. Only where all of them cross do they add up.' },
        { id: 'eyes', ask: 'Now the eyes, too. They are very sensitive. 60 Gy for the tumor, at most 5 Gy for each eye, and at most 40 Gy anywhere outside the ring.', hint: 'The dashed lines show which way the beam goes. It must not pass through an eye, neither on the way in nor on the way out.', say: () => { const e = M.eyes || [40, 5], m = M.many || [9, 30]; return 'The eyes got ' + (e[1] ? 'only ' + e[1] : 'nothing, 0') + ' Gy, and no place outside the ring more than ' + e[0] + ' Gy. ' + (e[0] > m[1] ? 'That is more than before, because fewer directions are left. Every plan is a compromise like this one.' : 'With fewer directions left, that takes good planning.'); } }],
      height: w => w < 600 ? 350 : 410,
      describe: () => 'A head seen from above with a tumor in it. A machine stands at ' + v.a + ' degrees and points at the tumor. ' + shots.length + ' shots so far from ' + new Set(shots.map(q => q[0])).size + ' directions. The tumor has ' + r0(res.t) + ' gray, the highest dose outside is ' + r0(res.o) + ' gray, the eyes have ' + r0(res.e) + '.',
      tick(dt) { if (flash > 0) flash = Math.max(0, flash - dt * 1.6); return flash > 0; },
      spot: () => geo, grab: (x, y, w, h, r) => { if (!geo) return null; const m = geo.at(v.a); return Math.hypot(x - m[0], y - m[1]) < 26 + r * .5 ? 'machine' : null; },
      drag: (q, x, y) => { const a = (Math.round(Math.atan2(x - geo.cx, geo.cy - y) * 18 / Math.PI) * 10 + 360) % 360; if (a !== v.a) lab.set('a', a, true); },
      draw(g, w, h) {
        if (w < 120) return; if (fresh) paint(); const sm = w < 600, RM = 15.6, k = Math.min((h - 30) / 2 / (RM + .9), (w * (sm ? 1 : .62) - 14) / 2 / (RM + .9)), cx = sm ? w / 2 : w * .33, cy = h / 2, [tx, ty] = T(), X = x => cx + (x - tx) * k, Y = y => cy + (y - ty) * k, at = a => { const r = a * Math.PI / 180; return [cx + Math.sin(r) * RM * k, cy - Math.cos(r) * RM * k]; }; geo = { cx, cy, k, at }; U.room(g, w, h, cx, cy, [70, 90, 190], .2);
        D.ring(g, cx, cy, RM * k, 'rgba(150,165,215,.28)', 7); [['front', 0], ['back', 180]].forEach(([s, a]) => { const p = at(a), d = Math.min(Math.abs(v.a - a), 360 - Math.abs(v.a - a)); if (d > 22 && !shots.some(q => q[0] === a)) D.text(g, s, p[0], p[1], { a: 'center', s: 12.5, c: '#dfe5fb', halo: '#0a0d1a' }); });
        /* directions that were used already */
        const n = {}; shots.forEach(q => { n[q[0]] = (n[q[0]] || 0) + 1; }); Object.keys(n).forEach(a => { const p = at(+a); if (+a === v.a) return; D.dot(g, p[0], p[1], 5 + Math.min(4, n[a]), D.c.gold); if (n[a] > 1) D.text(g, '\u00d7' + n[a], p[0], p[1] + (p[1] < cy ? 16 : -16), { a: 'center', s: 12.5, b: 700, c: D.c.gold, halo: '#04050b' }); });
        /* the head: nose, ears, eyes */
        g.fillStyle = '#1b2239'; g.strokeStyle = '#8290c2'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(-1.1), Y(-B * .975)); g.lineTo(X(0), Y(-B - 1.5)); g.lineTo(X(1.1), Y(-B * .975)); g.fill(); g.stroke(); [-1, 1].forEach(s => U.oval(g, X(s * (A + .1)), Y(.2), .75 * k, 1.7 * k, '#1b2239', '#8290c2', 1.4)); U.oval(g, X(0), Y(0), A * k, B * k, '#1b2239', '#8290c2', 1.6); U.oval(g, X(0), Y(.5), A * .84 * k, B * .82 * k, null, 'rgba(150,165,215,.22)', 1);
        g.imageSmoothingEnabled = true; g.drawImage(pic, X(-NX * CELL / 2), Y(-NY * CELL / 2), NX * CELL * k, NY * CELL * k); EYES.forEach(([x, y]) => { U.oval(g, X(x), Y(y), RE * k, RE * k, res.e > .5 ? null : 'rgba(225,235,255,.16)', '#eef3ff', 1.6); D.dot(g, X(x), Y(y - .55), .42 * k, '#0a0d1a'); });
        /* the beam: dashed while it is off, bright for a moment when it is on */
        const p = at(v.a), r = v.a * Math.PI / 180, ux = -Math.sin(r), uy = Math.cos(r), b = v.b / 2 * k, side = s => [[p[0] - uy * b * s, p[1] + ux * b * s], [p[0] - uy * b * s + ux * RM * 2 * k, p[1] + ux * b * s + uy * RM * 2 * k]]; g.save(); g.beginPath(); g.arc(cx, cy, RM * k - 4, 0, TAU); g.clip(); if (flash > 0) { g.globalCompositeOperation = 'lighter'; const q = side(1), z = side(-1); g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.lineTo(...z[1]); g.lineTo(...z[0]); g.closePath(); g.fillStyle = D.fade(g, p[0], p[1], p[0] + ux * RM * 2 * k, p[1] + uy * RM * 2 * k, ['rgba(190,230,255,' + .75 * flash + ')', 'rgba(120,180,255,' + .2 * flash + ')']); g.fill(); g.globalCompositeOperation = 'source-over'; } [1, -1].forEach(s => D.line(g, ...side(s)[0], ...side(s)[1], 'rgba(190,225,255,.6)', 1.2, [5, 5])); g.restore();
        /* the tumor, its safety ring, and the worst place outside */
        D.ring(g, cx, cy, RT * k, '#ffffff', 1.8); D.ring(g, cx, cy, SAFE * k, '#ffffff', 1.4, [4, 4]); if (res.at && res.o > 1) { const q = [X(res.at[0]), Y(res.at[1])], s = r0(res.o) + ' Gy'; D.ring(g, q[0], q[1], 5, '#ff9aa0', 2.2); D.text(g, s, lim(q[0], 30, w - 30), q[1] + (q[1] < cy ? -14 : 15), { a: 'center', s: 13, b: 700, c: '#ffd9da', halo: '#04050b' }); }
        g.save(); g.translate(p[0], p[1]); g.rotate(r); D.box(g, -19, -15, 38, 22, 5, D.fade(g, 0, -15, 0, 7, ['#eef1fa', '#99a2bd', '#4d5572'])); U.poly(g, [[-12, 7], [12, 7], [7, 14], [-7, 14]], '#5d6684', '#c9d1e6', 1); g.restore(); D.handle(g, p[0] + Math.sin(r) * 3, p[1] - Math.cos(r) * 3, 'x', { r: 8.5 });
        if (sm) { D.text(g, 'from above', 8, h - 11, { s: 12.5 }); return; }
        /* on a wide screen: what each part has, against what is planned */
        const x0 = w * .69, bw = w - x0 - 26, o = M.t.one && !M.t.many ? 30 : M.t.many ? 40 : 0, rows = [['tumor', res.t, 60, 'should get 60 Gy', 1], ['highest outside the ring', res.o, o, o ? 'at most ' + o + ' Gy' : '', 0], ['eyes', res.e, M.t.many ? 5 : 0, M.t.many ? 'at most 5 Gy' : '', 0]]; D.text(g, 'dose in Gy', x0, 34, { s: 13 }); rows.forEach(([s, d, goal, say], i) => { const y = 74 + i * Math.min(82, (h - 116) / 2), S = z => x0 + bw * lim(z / 100, 0, 1); D.text(g, s, x0, y - 13, { s: 14, b: 600, c: '#fff' }); D.box(g, x0, y, bw, 18, 3, 'rgba(255,255,255,.07)'); if (d > .4) { g.save(); g.beginPath(); g.rect(x0, y, S(d) - x0, 18); g.clip(); D.box(g, x0, y, bw, 18, 3, D.fade(g, x0, 0, x0 + bw, 0, ['#2f6fdc', '#8d5ae0', '#ee6d6d', '#ffce64', '#fffbe8'])); g.restore(); } if (goal) { D.line(g, S(goal), y - 5, S(goal), y + 23, '#fff', 2); D.text(g, say, lim(S(goal), x0 + 46, x0 + bw - 50), y + 33, { a: 'center', s: 12.5, c: '#dfe5fb' }); } D.text(g, String(r0(d)), Math.min(S(d) + 7, w - 24), y + 9.5, { s: 13.5, b: 700, c: '#fff', halo: '#0a0d1a' }); });
        D.text(g, 'seen from above', 12, h - 13, { s: 12.5 });
      }
    };
  };

  /* ---------- how deep do they go? ----------
     Protons: range R = 0.0022 x E^1.77 cm (E in MeV). The slower a proton gets, the more energy it leaves in each millimeter. The end is blurred: not all protons are stopped alike, the beam has a small spread of energies, and a filter makes the peak a few millimeters wider. */
  const reach = E => .0022 * E ** 1.77, need = d => (d / .0022) ** (1 / 1.77), STEP = .1, MAX = 30, curves = {};
  const proton = E => {
    if (curves[E]) return curves[E]; const R = reach(E), s = Math.hypot(.012 * R ** .935, .0177 * R, .35), f = z => z >= R ? 0 : (R - z) ** .565, h = .02, y = []; for (let i = 0; i <= MAX / STEP; i++) { const z = i * STEP; let sum = 0; for (let q = z - 4 * s; q < Math.min(R, z + 4 * s); q += h) sum += (f(q) - f(q + h)) * Math.exp(-((q + h / 2 - z) ** 2) / 2 / s / s); y.push(sum); }
    let top = 0; y.forEach((q, i) => { if (q > y[top]) top = i; }); const c = { y: y.map(q => q / y[top]), top: top * STEP }; if (Object.keys(curves).length > 40) Object.keys(curves).forEach(k => delete curves[k]); return curves[E] = c;
  };
  const level = (kind, E, z) => { if (kind === 'x') return U.xray(z); const y = proton(E).y, i = lim(z / STEP, 0, y.length - 1), j = Math.floor(i); return y[j] + ((y[j + 1] == null ? y[j] : y[j + 1]) - y[j]) * (i - j); };
  U.protonTest = { reach, need, proton, level };

  L.sims.proton = lab => {
    const v = lab.v, M = lab.memo; let geo = null, t = 0, stay = 0; const deep = w => (M.deep || 9) * ((w || v.w) === 'b' ? 2 : 1), hit = () => Math.abs(proton(v.E).top - deep()) <= .45, pct = x => { const p = 100 * x; return p < .5 ? '0%' : L.fix(p, 0) + '%'; }, now = z => level(v.k, v.E, z), seen = () => M.seen = M.seen || {};
    return {
      controls: [
        { k: 'k', type: 'pick', name: 'Rays', def: 'x', options: [['x', 'X-rays'], ['p', 'Protons']] },
        { k: 'w', type: 'pick', name: 'Patient', def: 'a', options: [['a', 'A'], ['b', 'B']] },
        { k: 'E', name: 'Energy of the protons', min: 70, max: 210, step: 1, def: 200, unit: 'MeV', dec: 0 },
        { k: 'z', name: 'Probe at a depth of', min: 0, max: 30, step: .1, jump: .5, def: 15, unit: 'cm', dec: 1 }],
      start() { if (!M.deep) { M.deep = [7, 8, 9, 10][Math.floor(lab.rnd() * 4)]; lab.save(); } lab.enable('E', v.k === 'p'); },
      change(k) { if (k === 'k') lab.enable('E', v.k === 'p'); },
      meters: [{ name: 'At the probe', val: () => pct(now(v.z)) }, { name: 'In the tumor', val: () => pct(now(deep())) }, { name: 'In the nerves', val: () => pct(now(deep() + 4)) }],
      tasks: [
        { id: 'xray', ask: 'X-rays first. Move the probe to the depth where they leave the most energy.', hint: 'Look at the curve. Where is its highest point?', when: () => v.k === 'x' && v.z >= 1.3 && v.z <= 1.8, hold: .5, say: () => 'The highest dose is at 1.5 cm, just under the skin. From there on it only falls. The tumor of patient A, ' + deep('a') + ' cm deep, gets only ' + pct(U.xray(deep('a'))) + ' of it.' },
        { id: 'hit', ask: 'Now protons. Find the energy that puts the peak right into the tumor of patient A.', when: () => { const ok = v.k === 'p' && v.w === 'a' && hit(); if (ok) M.Ea = v.E; return ok; }, hold: .8, hint: 'More energy means deeper. The curve below the picture shows where the peak is.', say: () => 'With ' + (M.Ea || Math.round(need(deep('a')))) + ' MeV the tumor gets the highest dose. The slower the protons get, the more energy they leave in each millimeter. So the dose is highest just before they stop.' },
        { id: 'behind', ask: 'Behind the tumor of patient A there are nerves. Put the probe on them, first with the protons, and then with X-rays.', count: () => Object.keys(seen()).length + ' of 2', hint: () => 'The nerves are ' + (deep('a') + 4) + ' cm deep. The energy of the protons must stay as it was.', when: () => Object.keys(seen()).length === 2, hold: .3, say: () => 'X-rays leave ' + pct(seen().x || 0) + ' there, protons ' + pct(seen().p || 0) + '. Behind the place where the protons stop, almost nothing is left that could do harm.' },
        { id: 'deep', ask: 'In patient B the tumor lies twice as deep. Does it take twice the energy? Guess, then find out.', when: () => { const ok = v.k === 'p' && v.w === 'b' && hit(); if (ok) M.Eb = v.E; return ok; }, hold: .8, say: () => (M.Eb || Math.round(need(deep('b')))) + ' MeV is enough, only about 1.5 times as much. Fast protons leave less energy in each centimeter, so they get much farther.' }],
      height: w => w < 600 ? 340 : 390,
      describe: () => (v.k === 'x' ? 'X-rays' : 'Protons with ' + v.E + ' MeV') + ' enter a body from the left. The tumor lies ' + deep() + ' centimeters deep, nerves ' + (deep() + 4) + ' centimeters. ' + (v.k === 'x' ? 'The dose is highest just under the skin and falls from there on.' : 'The dose is low at first and has a high peak at ' + L.fix(proton(v.E).top, 1) + ' centimeters. Behind it there is almost nothing.'),
      /* the nerves count only when the probe has rested on them for a moment, not when it passes by */
      tick(dt) { t += dt; const on = v.w === 'a' && Math.abs(v.z - deep() - 4) <= .4 && (v.k === 'x' || hit()) && seen()[v.k] == null; stay = on ? stay + dt : 0; if (stay > .7) { stay = 0; seen()[v.k] = now(deep() + 4); lab.save(); lab.drawTasks(); } return on || !L.calm(); },
      spot: () => geo, grab: (x, y, w, h, r) => geo && Math.abs(x - geo.X(v.z)) < 10 + r * .7 ? 'probe' : null, drag: (q, x) => { const z = lim(Math.round((x - geo.x0) / geo.k * 10) / 10, 0, 30); if (z !== v.z) lab.set('z', z, true); },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, x0 = sm ? 46 : 76, k = (w - x0 - (sm ? 12 : 26)) / MAX, X = z => x0 + z * k, y0 = 30, hb = (h - 96) * (sm ? .42 : .45), ym = y0 + hb / 2, d = deep(), px = v.k === 'p', c = px ? '255,150,110' : '130,196,255'; geo = { X, x0, k }; g.fillStyle = '#04050b'; g.fillRect(0, 0, w, h);
        /* the body, cut open from the side */
        D.box(g, x0, y0, w - x0 + 10, hb, 10, D.fade(g, 0, y0, 0, y0 + hb, ['#2a1a2b', '#45283a', '#2a1a2b'])); D.line(g, x0 + 1.5, y0 + 8, x0 + 1.5, y0 + hb - 8, '#e9b79f', 3.4); const r = L.rng(5); for (let i = 0; i < 46; i++) U.oval(g, x0 + 12 + r() * (w - x0 - 16), y0 + 7 + r() * (hb - 14), 5 + r() * 9, 2.5 + r() * 3, 'rgba(255,190,190,.05)');
        /* the beam, as bright as the dose at each depth */
        const bh = hb * .4; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + c + ',.42)'; g.fillRect(0, ym - bh / 2, x0, bh); for (let x = x0; x < w; x += 2) { const q = now((x - x0) / k); if (q > .004) { g.fillStyle = 'rgba(' + c + ',' + ((px ? .92 : .8) * q).toFixed(3) + ')'; g.fillRect(x, ym - bh / 2, 2, bh); if (q > .8) { g.fillStyle = 'rgba(255,240,210,' + (q - .8) * (px ? 2.4 : .7) + ')'; g.fillRect(x, ym - bh / 2, 2, bh); } } } for (let i = 0; i < 12; i++) { const z = ((i / 12 + t * .22) % 1) * (px ? proton(v.E).top : MAX), y = ym + (((i * .618) % 1) - .5) * bh * .8, x = X(z); if (px) D.dot(g, x, y, 2, 'rgba(255,240,225,.9)'); else D.photon(g, x, y, 0, { len: 22, wave: 6, amp: 3, c: 'rgba(225,242,255,' + (.25 + .7 * now(z)) + ')', w: 1.5 }); } g.restore();
        U.oval(g, X(d), ym, 1.15 * k + 1, hb * .29, 'rgba(255,255,255,.07)', '#ffffff', 2); U.oval(g, X(d + 4), ym, .5 * k + 1.5, hb * .4, 'rgba(255,226,130,.5)', '#ffe08a', 1.6); D.text(g, 'tumor', X(d), y0 - 12, { a: 'center', s: 13, b: 600, c: '#fff' }); D.text(g, 'nerves', X(d + 4) + (sm ? 16 : 4), y0 - 12, { a: sm ? 'left' : 'left', s: 13, b: 600, c: '#ffe08a' }); D.text(g, 'skin', x0 - 5, y0 - 12, { a: 'right', s: 13, c: '#f0c8b4' });
        /* dose against depth, on the same scale */
        const gy = y0 + hb + 32, gh = h - gy - 38, ax = D.axes(g, { x: x0, y: gy, w: MAX * k, h: gh, xr: [0, MAX], yr: [0, 100], xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 50, 100], fy: q => q + '%', xl: 'depth in the body (cm)', yl: 'dose', yo: x0 - 8, s: 12.5 }), line = kind => Array.from({ length: 301 }, (_, i) => [ax.X(i * STEP), ax.Y(100 * level(kind, v.E, i * STEP))]);
        g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(X(d - 1), gy, 2 * k, gh); g.fillStyle = 'rgba(255,224,138,.12)'; g.fillRect(X(d + 3.5), gy, k, gh); if (px) D.path(g, line('x'), 'rgba(130,196,255,.55)', 1.6, [5, 5]); D.path(g, line(v.k), 'rgb(' + c + ')', 3); if (px) { const top = proton(v.E).top; D.text(g, 'protons', lim(X(top) - 8, x0 + 62, w - 8), gy + 8, { a: 'right', s: 13, b: 600, c: 'rgb(' + c + ')', halo: '#04050b' }); U.word(g, 'X-rays', X(27), ax.Y(100 * U.xray(27)) - 12, w, { a: 'center', s: 12.5, c: '#a9d3ff', halo: '#04050b' }); }
        const z = X(v.z), q = now(v.z); D.line(g, z, y0 - 4, z, gy + gh, D.c.gold, 1.6, [4, 3]); D.dot(g, z, ax.Y(100 * q), 5, D.c.gold); D.handle(g, z, y0 + hb + 11, 'x', { r: 9.5 }); D.text(g, pct(q), z + (z > w - 60 ? -10 : 10), lim(ax.Y(100 * q) - 13, gy + 6, gy + gh - 10), { a: z > w - 60 ? 'right' : 'left', s: 14, b: 700, c: D.c.gold, halo: '#04050b' });
      }
    };
  };

  L.stop({
    id: 'beam', n: 3, title: 'Hit the tumor, spare the rest', why: 'The rays have to go through healthy tissue to reach a tumor. How can they harm only the tumor?', secs: ['32.3'], min: 25,
    gist: 'Many weak beams cross in the tumor and add up only there. Many small sessions give the healthy cells time to repair.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A tumor with a mass of 0.150 kg absorbs 0.300 J of energy from X-rays. How big is the dose, in gray?', ans: 2, unit: 'Gy', traps: [[.045, 'You multiplied. One gray is one joule for <i>each</i> kilogram, so divide.'], [.5, 'That is upside down. Divide the energy by the mass.']], hint: '1 Gy = 1 J/kg.', steps: ['0.300 J / 0.150 kg = 2.00 Gy'] } },

      { t: 'guess', ask: 'X-rays should destroy a tumor deep inside the head. On their way they have to pass through healthy tissue. How can doctors spare it?', a: 1, options: [
        { t: 'With one weaker beam that stays on for longer', say: 'That does not help. The tissue in front of the tumor gets more than the tumor, however weak the beam is. What helps is many beams from different directions.' },
        { t: 'With many beams that cross in the tumor', say: 'Yes. Each beam alone is weak. Only in the tumor do all of them add up.' },
        { t: 'With one very strong beam that is over quickly', say: 'No. Then the tissue in front of the tumor gets even more than the tumor, all at once. What helps is many beams from different directions.' }] },

      { t: 'lab', sim: 'cross', title: 'Aim from many sides', nav: 'Crossing beams', intro: 'You see a head from above, and a tumor in it. A machine turns around it and always points at the tumor. Drag the machine, or use the slider. Each shot leaves 10 Gy at its strongest place, just under the skin. The colors show how the dose adds up. (The head is a model. A real treatment is spread over many days.)' },

      { t: 'text', title: 'Weak alone, strong together', verdict: true, body: [
        '<p>One beam of X-rays from one side gives the healthy tissue in front of a deep tumor more than the tumor itself. If you share the dose among many directions, most of the healthy tissue gets only one or two of the beams. The tumor gets all of them.</p>',
        '<p>Doctors also share it in time. 60 Gy is not given at once, but for example in 30 sessions of 2 Gy, on five days a week. Rays break the DNA in all cells. Between two sessions, healthy cells repair more of this damage than most tumor cells can.</p>',
        '<div class="eq">whole dose = sessions \u00d7 dose in each session</div><div class="eq">dose from each beam = ' + F('dose in this session', 'number of beams') + ' <small>If all beams leave the same dose in the tumor.</small></div>'] },

      { t: 'lab', sim: 'proton', title: 'Where do they stop?', nav: 'X-rays and protons', intro: 'Now you look at a body from the side. The rays come in from the left, and the curve shows the dose at each depth, in percent of the highest one. Compare X-rays with fast protons. (1 MeV is a million electron volts, a unit of energy for tiny particles.)' },

      { t: 'text', title: 'A peak at the end, and a source inside', body: [
        '<p>X-rays never really stop. They only become fewer. A proton has a definite range. It slows down, leaves more and more energy in each millimeter, and stops. With many energies one after the other, doctors fill the whole tumor. The machines are huge and expensive, so most treatments still use X-rays.</p>',
        '<p>There is also a way from the inside. The <b>thyroid</b>, a gland in the neck, collects iodine. So some patients with cancer of the thyroid swallow iodine-131. It goes to the right place by itself, and its beta rays reach only about 1 mm.</p>',
        '<p>Does a treatment make the patient radioactive? X-rays from outside do not. They are gone when the machine is off. A source inside the body does, until it has decayed.</p>'] },

      { t: 'sort', title: 'Is the patient a source afterward?', ask: 'After which of these does the patient send out rays for a while?', cats: ['No', 'For a while'], miss: 'Ask yourself: is anything radioactive left inside the body?', items: [
        ['A treatment of the lung with X-rays from a machine', 0, 'Right. When the machine is off, no rays are left.'],
        ['A capsule with iodine-131 for the thyroid', 1, 'Right. It takes some weeks until almost all of it has decayed.'],
        ['A CT scan of the head', 0, 'Right. The X-rays pass through, and then they are gone.'],
        ['A tracer with technetium-99m for a picture of the heart', 1, 'Right, but only for a day or two. The half-life is 6 hours.'],
        ['Gamma rays from a machine with a cobalt source in it', 0, 'Right. The source stays in the machine. Only its rays reach the patient.'],
        ['Small radioactive grains that are put into a tumor and stay there', 1, 'Right. They shine from inside until they have decayed.']] },

      { t: 'example', title: 'How strong must each beam be?', ask: 'Today a tumor should get 2.10 Gy, from 7 beams. Because of the tissue in front of it, only 70% of the highest dose of each beam arrives at the tumor. What is the highest dose of each beam, just under the skin?', steps: [
        ['Share the dose among the beams.', '2.10 Gy / 7 = 0.300 Gy in the tumor from each beam'],
        ['These 0.300 Gy are 70% of the highest dose of the beam.', '0.300 Gy / 0.70 = 0.429 Gy'],
        ['Under the skin, each place gets about 0.43 Gy from its own beam. The tumor gets 2.10 Gy, about five times as much.', '']] },

      { t: 'faded', ask: 'A plan says: 54.0 Gy for the tumor, in sessions of 1.80 Gy, five sessions each week, with 6 beams in each session.', lines: [
        { line: 'How many sessions does it take?', ans: 30, unit: 'sessions', traps: [[97.2, 'You multiplied. How many times does 1.80 Gy fit into 54.0 Gy?']], hint: 'Divide the whole dose by the dose of one session.', steps: ['54.0 / 1.80 = 30 sessions'] },
        { line: 'How many weeks is that?', ans: 6, unit: 'weeks', traps: [[150, 'You multiplied. In each week, five sessions are done.'], [4.286, 'You divided by seven. There are only five sessions in a week.']], hint: 'Five sessions are done in each week.', steps: ['30 / 5 = 6 weeks'] },
        { line: 'How much does each beam leave in the tumor in one session?', ans: .3, unit: 'Gy', traps: [[9, 'That is one sixth of the whole dose. The question asks for one session.'], [10.8, 'You multiplied. The beams share the dose of the session.']], hint: 'Six beams share 1.80 Gy.', steps: ['1.80 / 6 = 0.300 Gy'] }] },

      { t: 'practice', make: U.fresh((r, k) => {
        const place = r.pick(['the lung', 'the head', 'the liver', 'the neck', 'the hip']);
        if (k % 3 === 0) { const n = r.pick([5, 6, 7, 8, 9]), d = r.pick([1.8, 2, 2.1, 2.4, 2.5, 3]), p = r.pick([55, 60, 65, 70, 75, 80]), x = d / n / (p / 100); return { ask: 'A tumor in ' + place + ' should get ' + L.fix(d, 2) + ' Gy today, from ' + n + ' beams. Only ' + p + '% of the highest dose of each beam arrives at the tumor. What is the highest dose of each beam?', ans: x, unit: 'Gy', traps: [[d / n, 'That is what each beam leaves in the tumor. Under the skin it is more.'], [d / n * p / 100, 'You took ' + p + '% of it. But the dose under the skin is larger than the one in the tumor, so divide by ' + L.fix(p / 100, 2) + '.'], [d / (p / 100), 'That is for one beam alone. ' + n + ' beams share the dose.']], hint: 'First share the dose among the beams. Then divide by ' + L.fix(p / 100, 2) + '.', steps: [L.fix(d, 2) + ' / ' + n + ' = ' + L.num(d / n) + ' Gy from each beam in the tumor', L.fix(d, 2) + ' / (' + n + ' \u00d7 ' + L.fix(p / 100, 2) + ') = ' + L.num(x) + ' Gy'] }; }
        if (k % 3 === 1) { let s, w, D0; do { s = r.pick([1.5, 1.8, 2, 2.1, 2.2, 2.4, 2.5, 3]); w = r.pick([3, 4, 5, 6, 7]); D0 = +(s * w * 5).toFixed(1); } while (D0 < 40 || D0 > (s > 2.2 ? 63 : 78)); /* large doses in one session only for a smaller sum, as in real plans */ return { ask: 'A tumor in ' + place + ' should get ' + L.fix(D0, 1) + ' Gy altogether, in sessions of ' + L.fix(s, 2) + ' Gy, five sessions each week. How many weeks does the treatment take?', ans: w, unit: 'weeks', traps: [[w * 5, 'That is the number of sessions. Five of them are done in each week.'], [w * 5 / 7, 'You divided by seven days. There are only five sessions in a week.'], [D0 / 5, 'You divided the dose by 5. First find the number of sessions.']], hint: 'First find how many sessions it takes. Then divide by five.', steps: [L.fix(D0, 1) + ' / ' + L.fix(s, 2) + ' = ' + w * 5 + ' sessions', w * 5 + ' / 5 = ' + w + ' weeks'] }; }
        const n = r.pick([5, 6, 7, 8, 9]), s = r.pick([25, 28, 30, 32, 35]), all = 2 * s; return { ask: 'A tumor in ' + place + ' should get ' + all + ' Gy. Which plan spares the healthy tissue the most?', a: 1, options: [[s + ' sessions, always from the same direction', 'The healthy cells get time to repair. But the tissue in front of the tumor gets more than the tumor.'], [s + ' sessions, each from ' + n + ' directions', 'Right. The dose is shared among many directions and among many days.'], ['One session from ' + n + ' directions', 'The directions are good. But the healthy cells get no time to repair in between.']] };
      }) },

      { t: 'check', qs: [
        { ask: 'Nine beams cross in a tumor. Each of them leaves 0.2 Gy there. A piece of healthy tissue is hit by only one of them. What does it get?', a: 2, options: [['As much as the tumor, so 1.8 Gy in all', 'Then crossing the beams would be of no use. How many of the nine pass through this piece?'], ['Nothing at all', 'One of the beams does pass through it.'], ['Roughly 0.2 Gy, a little more or less', 'Right. More in front of the tumor, less behind it. But it is far below 1.8 Gy.']] },
        { ask: 'Why do patients get 30 small doses instead of one large one?', a: 0, options: [['Healthy cells can repair a part of the damage in between.', 'Right. Most tumor cells are worse at it, so with every session the difference grows.'], ['The machine is too weak to give the whole dose at once.', 'It could give the dose within minutes. But too many healthy cells would not survive it.'], ['The rays need some weeks to reach the tumor.', 'X-rays move at the speed of light. They are there at once.']] },
        { ask: 'Protons with 150 MeV stop about 15 cm deep in the body. What does the tissue at a depth of 20 cm get from them?', a: 1, options: [['More than the skin, because it is deeper', 'The dose rises only up to the place where the protons stop.'], ['Almost nothing', 'Right. Where no proton arrives, no energy is left.'], ['About half of the highest dose', 'That is what X-rays would leave there. Protons have a definite end.']] }] },

      { t: 'book', secs: ['32.3'], look: ['How the book explains that rays harm a tumor more than the tissue around it.', 'Which kinds of rays are used for treatments, and where their sources are.'], q: { ask: 'For a tumor in the neck, a doctor plans 28 sessions of 2.15 Gy each. How big is the whole dose?', ans: 60.2, unit: 'Gy', traps: [[13.02, 'You divided. Every session adds another 2.15 Gy.']], hint: 'Whole dose = sessions \u00d7 dose in each session.', steps: ['28 \u00d7 2.15 = 60.2 Gy'] } },

      { t: 'tell', ask: 'A friend asks: \u201cIf the rays kill the tumor, why don\u2019t they kill everything on the way to it?\u201d Explain it with two ideas.', model: 'First, the rays do not come from one side only. The machine turns around the patient, and many weak beams cross in the tumor. Most of the healthy tissue gets only one or two of them, but the tumor gets them all. Second, the dose is split into many small sessions. Healthy cells repair most of the damage until the next day, and most tumor cells are worse at that.', points: ['Many beams from different directions cross in the tumor.', 'Most of the healthy tissue gets only one or two of them.', 'Many small sessions give healthy cells time to repair.'] }
    ]
  });
})();
