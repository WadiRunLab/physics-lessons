/* Stop 5. Power, and energy as power times time: climbing a tower, and a month of electricity. OpenStax 7.7 and 7.8 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u4, G = U.G, PE = U.c.pe, HP = 746;
  const watt = p => U.n(+p.toPrecision(3)) + '\u00a0W', dollar = x => '$' + x.toFixed(2), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- 1: climbing a tower ---------- */
  const THINGS = [[100000, 'Car engine'], [1500, 'Hair dryer'], [HP, '1 horsepower'], [100, 'Body at rest'], [10, 'LED lamp'], [5, 'Phone charger']], MOST = 2500; /* more than that nobody can do on stairs */
  const FLIGHT = 2, HALF = 1.35, POST = 2.15; /* each flight of stairs goes up 2 m, and 1.35 m to each side of the middle. The posts of the tower stand 2.15 m from the middle. */

  /* the lookout tower. lit: up to this height the lamps are on */
  const tower = (g, x, y, k, H, lit) => {
    const post = POST * k, n = H / FLIGHT, Y = m => y - m * k; [-1, 1].forEach(s => D.line(g, x + s * post, y, x + s * post, Y(H), '#6d7699', Math.max(1.6, k * .1)));
    for (let i = 0; i < n; i++) {
      const a = i % 2 ? 1 : -1, x0 = x + a * HALF * k, x1 = x - a * HALF * k, y0 = Y(i * FLIGHT), y1 = Y((i + 1) * FLIGHT), st = 7, on = (i + 1) * FLIGHT <= lit + .01; D.line(g, x - post, y0, x + post, y1, 'rgba(120,132,176,.2)', 1); D.line(g, x + post, y0, x - post, y1, 'rgba(120,132,176,.2)', 1);
      g.beginPath(); g.moveTo(x0, y0); for (let j = 0; j < st; j++) { g.lineTo(x0 + (x1 - x0) * j / st, y0 + (y1 - y0) * (j + 1) / st); g.lineTo(x0 + (x1 - x0) * (j + 1) / st, y0 + (y1 - y0) * (j + 1) / st); } g.strokeStyle = on ? '#ffdf9e' : '#a9b3d6'; g.lineWidth = Math.max(1.3, k * .06); g.stroke(); D.line(g, x0, y0 - k, x1, y1 - k, 'rgba(169,179,214,.4)', 1); D.line(g, x1, y1, x - a * post, y1, on ? '#ffdf9e' : '#a9b3d6', Math.max(1.6, k * .08));
      if (i < n - 1) { const lx = x - a * (post - .16 * k), ly = y1 - .95 * k; if (on) D.glow(g, lx, ly, Math.max(11, k * 1.7), [255, 206, 120], .75); D.dot(g, lx, ly, Math.max(1.4, k * .11), on ? '#fff3cf' : '#4c5478'); }
    }
    const w = 2.75 * k; if (lit >= H) { g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, Y(H + .9), Math.max(34, k * 4), [255, 206, 120], .42); g.restore(); } D.box(g, x - w, Y(H) - 1, 2 * w, Math.max(3, k * .16), 1, '#c9d1ea'); [-1, 1].forEach(s => { D.line(g, x + s * w * .97, Y(H), x + s * w * .97, Y(H + 1), '#a9b3d6', 1.4); D.line(g, x + s * w * .97, Y(H + 1), x + s * w * .2, Y(H + 1), '#a9b3d6', 1.4); });
  };
  const pines = (g, x0, x1, y, c, key, big) => { const r = L.rng(L.hash(key)); g.fillStyle = c; for (let x = x0; x < x1;) { const h = big * (.55 + .6 * r()), b = h * .3; g.beginPath(); for (let i = 0; i < 3; i++) { const t = y - h * (1 - i * .26), q = b * (.5 + i * .25); g.moveTo(x, t); g.lineTo(x + q, t + h * .42); g.lineTo(x - q, t + h * .42); } g.fill(); g.fillRect(x - 1, y - h * .1, 2, h * .1); x += b * (.9 + 1.5 * r()); } };

  L.sims.stairs = lab => {
    let run = '', u = 0, step = 0, last = null, ghost = null; const work = () => lab.v.m * G * lab.v.h, power = () => work() / lab.v.s;
    const lay = (w, h) => { const sm = w < 600, W = sm ? Math.min(w * .5, w - 178) : w * .53, base = h - 26, k = Math.min((base - 50) / (lab.v.h + 2.1), (W - (sm ? 62 : 110)) / 5.5); return { sm, W, base, k, x: (sm ? 44 : 78) + (W - (sm ? 44 : 78)) / 2, col: sm ? 24 : 44, tube: W + (sm ? 20 : 98), top: 34 }; }; /* on the narrowest phones the scale keeps its 178 pixels */
    /* where somebody is on the stairs who has done the part f of the climb: [sideways, up, face] in meters */
    const place = f => { const H = lab.v.h, y = f * H, i = Math.min(H / FLIGHT - 1, Math.floor(y / FLIGHT)), a = i % 2 ? 1 : -1; return f >= 1 ? [0, H, 1] : [a * HALF * (1 - 2 * (y / FLIGHT - i)), y, -a]; };
    const go = () => { run = ''; u = 0; const p = power(); if (p > MOST) { lab.note('That would take ' + watt(p) + '. Nobody can run up stairs with that much power. Allow more time.', 'no'); return; } ghost = last && last.h === lab.v.h && last.s !== lab.v.s ? last.s : null; run = 'go'; lab.note(''); };
    const done = () => {
      const { m, h, s } = lab.v, p = power(); run = 'end'; u = 1; lab.note(U.n(work()) + '\u00a0J in ' + L.fix(s, 1) + '\u00a0s. That is ' + watt(p) + '.', 'ok');
      if (last && last.m === m && last.h === h && Math.abs(last.s / s - 2) < .04) lab.hit('twice'); if (m === 70 && h === 10 && Math.abs(p - 1500) < 20) lab.hit('dryer'); if (m === 70 && h === 10 && Math.abs(p - 100) < 1.05) lab.hit('rest'); last = { m, h, s };
    };
    return {
      controls: [
        { k: 'm', name: 'Mass of the person', min: 40, max: 110, step: 5, def: 70, unit: 'kg' },
        { k: 'h', name: 'Height of the tower', min: 4, max: 30, step: 2, def: 10, unit: 'm' },
        { k: 's', name: 'Time for the climb', min: 2, max: 120, log: true, jump: 17, def: 30, unit: 's', dec: 1, typed: true },
        { k: 'go', type: 'button', name: 'Climb', main: true, press: go }],
      change() { run = ''; u = 0; },
      meters: [{ name: '<span style="color:' + PE + '">Work against gravity</span>', val: () => U.n(work() * (run ? u : 1)) + '\u00a0J' }, { name: 'Power', val: () => watt(power()) }],
      tasks: [
        { id: 'twice', ask: 'Climb the tower. Then climb it again in <i>half</i> the time. What changes, and what does not?', hint: 'Leave the mass and the height as they are, and type in half the time.', say: 'The power is twice as big, but the work is the same. Power tells how fast the work is done.' },
        { id: 'dryer', ask: 'A person of 70 kg climbs 10 m with 1,500 W, as much power as a hair dryer uses. How much time is that?', hint: 'The work is 6,860 J. How many seconds do you need if it is 1,500 J in every second?', say: 'About 4.6 s. Only a top athlete can do that, and only for a few seconds.' },
        { id: 'rest', ask: 'Now the same climb with only 100 W. How long does it take?', hint: 'The work is still 6,860 J, but now it is only 100 J in every second.', say: 'About 69 s. It is the same work as before, spread over a much longer time.' }
      ],
      height: w => w < 600 ? 320 : 370,
      describe: () => 'A person of ' + lab.v.m + ' kilograms and a tower with stairs, ' + lab.v.h + ' meters high. The climb takes ' + L.fix(lab.v.s, 1) + ' seconds. The work against gravity is ' + L.fix(work(), 0) + ' joules, the power is ' + L.fix(power(), 0) + ' watts. Next to it a scale of powers: phone charger 5, LED lamp 10, a body at rest 100, one horsepower 746, hair dryer 1,500, car engine 100,000 watts.',
      /* a long climb is shown faster than it is, so that it lasts no more than 5 seconds */
      tick(dt) { if (run !== 'go') return false; const T = Math.min(5, lab.v.s); u = Math.min(1, u + dt / T); step += dt * clamp(3 + 26 * power() / MOST, 4, 17); if (u >= 1) done(); return true; },
      draw(g, w, h) {
        const { sm, W, base, k, x, col, tube, top } = lay(w, h), H = lab.v.h, p = power(), at = run ? u : 0, Y = m => base - m * k, T = Math.min(5, lab.v.s), fast = lab.v.s / T, size = Math.max(17, 1.75 * k);
        g.fillStyle = D.fade(g, 0, 0, 0, base, ['#04060e', '#0b1330', '#26356f', '#4a4a86']); g.fillRect(0, 0, w, base); D.stars(g, W + 20, base * .62, sm ? 26 : 54, 'tower'); D.planet(g, W - (sm ? 22 : 44), sm ? 60 : 50, sm ? 8 : 13, 'moon');
        g.beginPath(); g.moveTo(0, base); for (let i = 0; i <= 30; i++) g.lineTo(w * i / 30, base - 34 - 12 * Math.sin(i * .55 + 1) - 5 * Math.sin(i * 1.3)); g.lineTo(w, base); g.fillStyle = 'rgba(24,30,72,.85)'; g.fill(); pines(g, 4, W, base, '#111a3c', 'far', 34); pines(g, 0, W, base, '#090e22', 'near', 22); D.ground(g, 0, w, base, { depth: 24, c: 'rgba(40,62,84,.7)' });
        /* on the right a panel with the scale of powers */
        g.fillStyle = 'rgba(5,6,13,.9)'; g.fillRect(W, 0, w - W, h); D.line(g, W, 0, W, h, 'rgba(150,160,210,.2)', 1);
        const [px, py, face] = place(at); tower(g, x, base, k, H, run ? py : -1);
        /* gray: the last climb, at its own pace */
        if (run && ghost) { const [gx, gy, gf] = place(Math.min(1, at * lab.v.s / ghost)); g.save(); g.globalAlpha = .5; D.person(g, x + gx * k + (gy >= H ? -.9 * k : 0), Y(gy), size, { face: gf, step: run === 'go' && gy < H ? step * lab.v.s / ghost : null, c: '#8f97b8' }); g.restore(); }
        D.glow(g, x + px * k, Y(py) - k * .9, Math.max(16, k * 1.5), [255, 214, 140], .3); D.person(g, x + px * k, Y(py), size, { face, step: run === 'go' ? step : null, c: '#5f7cff', arms: py >= H ? [-150, 150] : null, lean: run === 'go' ? clamp(p / 90, 2, 14) : 0 });
        /* the work: weight times height */
        const cw = clamp(lab.v.m * (sm ? .28 : .4), 12, 44); U.stack(g, col - cw / 2, base, cw, [[(run ? py : H) * k, run ? PE : '#4a4470', 'work']], H * k); D.text(g, H + ' m', col, Y(H) - 15, { a: 'center', s: 13, b: 700, c: '#fff', halo: '#070a16' });
        D.lcd(g, x, 23, L.fix(run ? at * lab.v.s : lab.v.s, 1) + ' s', { s: sm ? 15 : 18, w: sm ? 78 : 94 }); if (run === 'go' && fast > 1.05) D.text(g, 'shown ' + (+fast.toFixed(fast < 9.5 ? 1 : 0)) + ' times faster', W / 2, base + 14, { a: 'center', s: 12.5, max: W - 12 });

        /* every step on this scale is ten times the one before */
        const P = q => base - 6 - (base - 6 - top) * Math.log10(Math.max(1, q)) / 5; D.box(g, tube - 7, top - 5, 14, base - top + 4, 7, '#0b0d18', 'rgba(200,208,240,.6)', 1.3); const yp = P(p), hot = p > MOST; D.box(g, tube - 4.5, yp, 9, base - 3.5 - yp, 4, D.fade(g, 0, base, 0, top, ['#4fd6a0', '#ffc857', '#ff6a4a', '#ff4a4a'])); for (let q = 0; q <= 5; q++) D.line(g, tube + 7, P(10 ** q), tube + 12, P(10 ** q), '#8f94b0', 1.2);
        const n = tube + (sm ? 15 : 24), r = w - (sm ? 5 : 26); THINGS.forEach(([q, s]) => { const near = Math.abs(P(q) - yp) < 6; D.line(g, tube + 7, P(q), n - 4, P(q), near ? '#fff' : 'rgba(200,208,240,.45)', near ? 2 : 1); D.text(g, s, n, P(q), { s: 12.5, b: near ? 700 : 500, c: near ? '#fff' : D.c.soft }); D.text(g, U.n(q) + ' W', r, P(q), { a: 'right', s: 12.5, b: 600, c: near ? '#fff' : '#c9cde4' }); });
        g.beginPath(); g.moveTo(tube - 9, yp); g.lineTo(tube - 19, yp - 7); g.lineTo(tube - 19, yp + 7); g.closePath(); g.fillStyle = hot ? '#ff5a4a' : '#fff'; g.fill(); if (!sm) D.text(g, watt(p), tube - 24, yp, { a: 'right', s: 14, b: 700, c: hot ? '#ff8a7a' : '#fff', halo: '#05060d' }); D.text(g, 'power', tube, 15, { a: sm ? 'left' : 'center', s: 12.5 });
      }
    };
  };

  /* ---------- 2: the electric bill of one month ---------- */
  const PRICE = .15, DAYS = 30, STACK = ['ac', 'dryer', 'tv', 'laptop', 'lamp', 'fridge'], ROOMS = ['lamp', 'laptop', 'ac', 'tv', 'fridge', 'dryer'], USE = { /* w: watts, h: hours a day at the start, at: the middle of the time it runs, c: color */
    lamp: { n: 'LED lamp', w: 10, h: 6, at: 20.5, c: '#ffe07a' }, laptop: { n: 'Laptop', w: 60, h: 4, at: 14, c: '#7df0b2' }, tv: { n: 'Television', w: 120, h: 3, at: 20, c: '#b9aaff' }, ac: { n: 'Air conditioner', w: 3000, h: 4, at: 15.5, c: '#6fe3ff' }, dryer: { n: 'Clothes dryer', w: 3000, h: 1, at: 10, c: '#ff9a62' }, fridge: { n: 'Refrigerator', w: 150, h: 10, at: 12, c: '#8fb8ff' } };
  const mix = (a, b, k) => 'rgb(' + a.map((q, i) => Math.round(q + (b[i] - q) * k)).join(',') + ')';

  /* Each device: x is its middle, y the floor, s the height of the room. on: it runs. t counts on while the day runs. */
  const DEVICE = {
    lamp(g, x, y, s, on) { if (on) { D.glow(g, x, y - s * .74, s * .95, [255, 220, 130], .75); g.fillStyle = 'rgba(255,226,150,.16)'; g.beginPath(); g.moveTo(x - s * .2, y - s * .62); g.lineTo(x + s * .2, y - s * .62); g.lineTo(x + s * .42, y); g.lineTo(x - s * .42, y); g.fill(); } D.line(g, x, y - 1, x, y - s * .64, '#b9c0da', 1.6); D.line(g, x - s * .15, y - 1, x + s * .15, y - 1, '#b9c0da', 2.2); g.beginPath(); g.moveTo(x - s * .22, y - s * .6); g.lineTo(x + s * .22, y - s * .6); g.lineTo(x + s * .13, y - s * .9); g.lineTo(x - s * .13, y - s * .9); g.closePath(); g.fillStyle = on ? '#fff0b8' : '#6b7090'; g.fill(); },
    laptop(g, x, y, s, on, t) { const q = y - s * .4; D.line(g, x - s * .46, q, x + s * .46, q, '#a98f74', 3); [-.38, .38].forEach(u => D.line(g, x + u * s, q, x + u * s, y, '#8a735c', 1.8)); if (on) D.glow(g, x, q - s * .24, s * .6, [125, 240, 178], .45); D.box(g, x - s * .23, q - s * .42, s * .46, s * .33, 2, on ? D.fade(g, 0, q - s * .42, 0, q - s * .09, ['#c9ffe2', '#4fb98a']) : '#2a3050', '#c5cbe2', 1.4); D.box(g, x - s * .29, q - s * .085, s * .58, s * .06, 1.5, '#c5cbe2'); if (on) for (let i = 0; i < 3; i++) D.line(g, x - s * .16, q - s * (.34 - i * .08), x - s * .16 + s * (.14 + .16 * Math.abs(Math.sin(t * 3 + i * 1.7))), q - s * (.34 - i * .08), 'rgba(6,50,34,.6)', 1.2); },
    tv(g, x, y, s, on, t) { if (on) D.glow(g, x, y - s * .56, s * (.8 + .06 * Math.sin(t * 7)), [170, 150, 255], .6); D.box(g, x - s * .5, y - s * .16, s, s * .16, 1.5, '#6a5a4c'); D.box(g, x - s * .1, y - s * .24, s * .2, s * .09, 1, '#4c5270'); D.box(g, x - s * .46, y - s * .82, s * .92, s * .58, 2, on ? D.fade(g, x - s * .46, y - s * .82, x + s * .46, y - s * .24, [mix([255, 170, 120], [120, 190, 255], .5 + .5 * Math.sin(t * 5)), '#8f7bff', mix([90, 80, 200], [60, 190, 190], .5 + .5 * Math.sin(t * 3 + 1))]) : '#141830', '#b9c0da', 1.5); },
    ac(g, x, y, s, on, t) { D.box(g, x - s * .5, y - s * .94, s, s * .3, 3, on ? '#eefaff' : '#8b92b0'); D.line(g, x - s * .4, y - s * .71, x + s * .4, y - s * .71, on ? '#3aa9d0' : '#5a6182', 1.8); D.dot(g, x + s * .4, y - s * .86, 1.4, on ? '#2fd68a' : '#5a6182'); if (on) for (let i = 0; i < 4; i++) { const f = (t * .9 + i * .25) % 1, a = Math.sin(f * Math.PI); g.globalAlpha = a; D.path(g, Array.from({ length: 13 }, (_, j) => [x - s * .4 + s * .8 * j / 12, y - s * (.58 - f * .5) + Math.sin(j * .9 + i * 2) * s * .035]), '#6fe3ff', 1.7); g.globalAlpha = 1; } },
    fridge(g, x, y, s, on) { if (on) D.glow(g, x, y - s * .5, s * .75, [143, 184, 255], .5); D.box(g, x - s * .26, y - s * .94, s * .52, s * .94, 3, on ? '#e4ecff' : '#8b92b0'); D.line(g, x - s * .26, y - s * .62, x + s * .26, y - s * .62, '#4c5478', 1.4); D.line(g, x + s * .17, y - s * .84, x + s * .17, y - s * .7, '#4c5478', 1.8); D.line(g, x + s * .17, y - s * .54, x + s * .17, y - s * .3, '#4c5478', 1.8); },
    dryer(g, x, y, s, on, t) { if (on) D.glow(g, x, y - s * .38, s * .8, [255, 140, 80], .6); D.box(g, x - s * .36, y - s * .84, s * .72, s * .84, 3, on ? '#f2efff' : '#8b92b0'); D.line(g, x - s * .36, y - s * .67, x + s * .36, y - s * .67, '#4c5478', 1.2); D.dot(g, x + s * .22, y - s * .755, Math.max(1.4, s * .045), '#4c5478'); D.dot(g, x, y - s * .34, s * .24, on ? '#ff8a4e' : '#2a3050'); if (on) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; D.dot(g, x + Math.cos(a) * s * .12, y - s * .34 + Math.sin(a) * s * .12, s * .075, ['#fff', '#6fe3ff', '#ffe07a'][i]); } D.ring(g, x, y - s * .34, s * .24, '#4c5478', 1.8); }
  };
  L.sims.bill = lab => {
    let u = 0, tap = null; const hrs = () => lab.memo.h = lab.memo.h || Object.fromEntries(STACK.map(k => [k, USE[k].h])), kwh = k => USE[k].w / 1000 * hrs()[k] * DAYS, cost = k => kwh(k) * PRICE, all = () => STACK.reduce((s, k) => s + cost(k), 0), runs = k => hrs()[k] >= .5, few = x => String(+x.toFixed(3));
    /* From when does the device k run? The refrigerator switches itself on and off all day. */
    const from = k => clamp(USE[k].at - hrs()[k] / 2, 0, 24 - hrs()[k]), on = (k, t) => k === 'fridge' ? (t + .3) % 1 < hrs().fridge / 24 : t >= from(k) && t < from(k) + hrs()[k];
    /* A day goes by, from the middle of the time of the chosen device around to the same time again. */
    const clock = () => (from(lab.v.d) + hrs()[lab.v.d] / 2 + 24 * u) % 24;
    const lay = (w, h) => { const sm = w < 600, roof = sm ? 26 : Math.min(46, h * .13), hx = sm ? 8 : 22, hw = sm ? w - 16 : w * .55 - 22, hy = (sm ? 4 : 14) + roof, rh = sm ? (h * .47 - hy) / 2 : (h - 24 - hy) / 2, rw = hw / 3, gx = sm ? 42 : hx + hw + 74, gy = sm ? hy + 2 * rh + 36 : 62; return { sm, roof, hx, hw, hy, rh, rw, x0: gx, x1: w - (sm ? 14 : 24), y0: gy, y1: h - (sm ? 24 : 42), base: hy + 2 * rh }; };
    const room = (x, y, w, h) => { const q = lay(w, h), i = Math.floor((x - q.hx) / q.rw), j = Math.floor((y - q.hy) / q.rh); return i >= 0 && i < 3 && j >= 0 && j < 2 ? ROOMS[j * 3 + i] : null; };
    const spot = e => { const r = lab.view.cv.getBoundingClientRect(); return room((e.clientX - r.left) * lab.view.w / r.width, (e.clientY - r.top) * lab.view.h / r.height, lab.view.w, lab.view.h); };
    return {
      controls: [
        { k: 'd', type: 'pick', name: 'Device', def: 'ac', options: ['lamp', 'laptop', 'tv', 'ac', 'dryer'].map(k => [k, USE[k].n]) },
        { k: 'h', name: 'Hours a day', min: 0, max: 24, step: .5, def: hrs().ac, unit: 'h', dec: 1 }],
      change(k) { u = L.calm() ? 1 : 0; if (k === 'd') lab.set('h', hrs()[lab.v.d]); else if (hrs()[lab.v.d] !== lab.v.h) { hrs()[lab.v.d] = lab.v.h; lab.save(); } },
      /* a tap on a room picks its device */
      start() { if (L.calm()) u = 1; const cv = lab.view.cv; tap = e => { const k = spot(e); if (k === 'fridge') lab.note('The refrigerator has to stay on. It switches itself on and off, about 10 hours a day.'); else if (k) { lab.note(''); lab.set('d', k, true); } }; cv.addEventListener('click', tap); cv.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') cv.style.cursor = spot(e) ? 'pointer' : ''; }); },
      meters: [{ name: 'Energy in a month', val: () => { const e = kwh(lab.v.d); return L.fix(e, e < 100 ? 1 : 0) + '\u00a0kWh'; } }, { name: 'What it costs', val: () => dollar(cost(lab.v.d)) }, { name: 'The whole bill', val: () => dollar(all()) }],
      tasks: [
        { id: 'ac', ask: 'The air conditioner costs $54 a month. Bring it below $40.', when: () => cost('ac') < 40 && runs('ac'), say: 'In steps of half an hour, 2.5 hours a day is the most. Each hour a day costs $13.50 a month.' },
        { id: 'lamp', ask: 'Let the LED lamp burn day and night. Does it cost as much as one hour of the clothes dryer a day?', when: () => hrs().lamp === 24, say: 'Not even close: $1.08 against $13.50. The dryer uses as much in one hour as the lamp does in 300 hours.' },
        { id: 'bill', ask: 'Get the whole bill below $30. Every device has to run at least half an hour a day.', hint: 'Which devices have a tall block in the picture? The others hardly matter.', when: () => all() < 30 && STACK.every(runs), say: 'Most of the bill comes from the powerful devices. The lamp, the laptop and the television are cheap even together, so saving there hardly helps.' }
      ],
      height: w => w < 600 ? 350 : 350,
      describe: () => 'A house with six devices, and a graph of one day. The height of each block in the graph is the power, its width the time, so its area is the energy. ' + STACK.map(k => USE[k].n + ': ' + USE[k].w + ' watts, ' + hrs()[k] + ' hours a day, ' + dollar(cost(k)) + ' a month').join('. ') + '. The whole bill is ' + dollar(all()) + '.',
      tick(dt) { if (u >= 1) return false; u = Math.min(1, u + dt / 7); return u < 1; },
      draw(g, w, h) {
        const { sm, roof, hx, hw, hy, rh, rw, x0, x1, y0, y1, base } = lay(w, h), t = clock(), now = lab.v.d, W = sm ? w : hx + hw + 20, sun = clamp(.5 + 1.1 * Math.cos((t - 13) * Math.PI / 12), 0, 1);
        /* the sky over the house at this time of the day */
        g.fillStyle = D.fade(g, 0, 0, 0, base, [mix([4, 6, 16], [38, 96, 164], sun), mix([20, 28, 68], [150, 200, 236], sun)]); g.fillRect(0, 0, W, base); if (sun < .7) { g.save(); g.globalAlpha = 1 - sun / .7; D.stars(g, W, base * .5, sm ? 26 : 60, 'house'); g.restore(); } g.fillStyle = '#05060d'; if (!sm) g.fillRect(W, 0, w - W, h); g.fillRect(0, base, W, h - base); D.ground(g, 0, W, base, { depth: sm ? 8 : 22, c: 'rgba(60,92,84,.8)' });
        /* the roof carries the whole bill */
        g.beginPath(); g.moveTo(hx - (sm ? 5 : 12), hy); g.lineTo(hx + hw * .1, hy - roof); g.lineTo(hx + hw * .9, hy - roof); g.lineTo(hx + hw + (sm ? 5 : 12), hy); g.closePath(); g.fillStyle = D.fade(g, 0, hy - roof, 0, hy, ['#5a4470', '#33294e']); g.fill(); D.text(g, 'whole bill for a month: ' + dollar(all()), hx + hw / 2, hy - roof / 2 + 1, { a: 'center', s: sm ? 14 : 16, b: 700, c: '#ffe07a' }); D.box(g, hx - 2, hy, hw + 4, 2 * rh, 2, '#565f8c');
        ROOMS.forEach((k, i) => {
          const x = hx + (i % 3) * rw + 2, y = hy + Math.floor(i / 3) * rh + 2, a = rw - 4, b = rh - 4, q = USE[k], lit = on(k, t), pick = k === now, s = Math.min(b - (sm ? 21 : 46), a * .62); g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); g.fillStyle = '#12172e'; g.fillRect(x, y, a, b); if (lit) { g.globalAlpha = .17; g.fillStyle = q.c; g.fillRect(x, y, a, b); g.globalAlpha = 1; } D.box(g, x, y + b - 3, a, 3, 0, '#3a3350');
          DEVICE[k](g, x + a - s * .5 - (sm ? 9 : 14), y + b - 3, s, lit, u * 7); g.restore(); if (pick) D.box(g, x, y, a, b, 2, null, '#fff', 2.4); D.text(g, q.n, x + 7, y + (sm ? 11 : 14), { s: 12.5, b: pick ? 700 : 500, c: pick ? '#fff' : '#cfd4ea', max: a - 12 }); D.text(g, dollar(cost(k)), x + 7, sm ? y + b - 14 : y + 33, { s: sm ? 13.5 : 15, b: 700, c: '#fff', halo: '#12172e' });
        });

        /* One block for each device, on top of each other: height power, width time, area energy. */
        const X = q => x0 + (x1 - x0) * q / 24, Y = q => y1 - (y1 - y0) * q / 6500, n = 480, sum = new Array(n).fill(0), c = USE[now], e = c.w / 1000 * hrs()[now]; for (let q = 0; q <= 6000; q += 2000) { D.line(g, x0, Y(q), x1, Y(q), q ? 'rgba(200,210,250,.13)' : D.c.dim, 1); D.text(g, q / 1000 + (q === 6000 ? ' kW' : ''), x0 - 7, Y(q), { a: 'right', s: 12.5 }); }
        D.box(g, x0, y1 + 1, x1 - x0, 4, 0, D.fade(g, x0, 0, x1, 0, [[0, '#1a2352'], [.22, '#1a2352'], [.36, '#ffd98a'], [.7, '#ffd98a'], [.84, '#1a2352'], [1, '#1a2352']])); [[6, '6 am'], [12, 'noon'], [18, '6 pm']].forEach(([q, s]) => D.text(g, s, X(q), y1 + 15, { a: 'center', s: 12.5 }));
        /* The chosen one stands on the axis, the others on top of it. */
        const pile = [now].concat(STACK.filter(k => k !== now)), shape = {}; pile.forEach(k => { shape[k] = []; for (let i = 0; i < n;) { if (!on(k, (i + .5) / 20)) { i++; continue; } const up = [], down = []; while (i < n && on(k, (i + .5) / 20)) { const xa = X(i / 20), xb = X((i + 1) / 20); down.push([xa, sum[i]], [xb, sum[i]]); sum[i] += USE[k].w; up.push([xa, sum[i]], [xb, sum[i]]); i++; } shape[k].push([up, down.reverse()]); } });
        pile.reverse().forEach(k => { const pick = k === now, H = Y(0) - Y(USE[k].w), more = pick ? Math.max(0, 2.6 - H) : 0; shape[k].forEach(([up, down]) => { g.beginPath(); up.forEach(([x, q], j) => j ? g.lineTo(x, Y(q) - more) : g.moveTo(x, Y(q) - more)); down.forEach(([x, q]) => g.lineTo(x, Y(q))); g.closePath(); g.globalAlpha = pick ? 1 : .55; g.fillStyle = USE[k].c; g.fill(); g.globalAlpha = 1; if (pick && H > 6) { g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke(); } }); });
        if (c.w < 1000 && hrs()[now]) { const xm = clamp(X(from(now) + hrs()[now] / 2), x0 + 40, x1 - 34); D.text(g, c.n, xm, y1 - 34, { a: 'center', s: 12.5, b: 700, c: c.c, halo: '#05060d' }); D.arrow(g, xm, y1 - 25, xm, y1 - 6, c.c, 1.8); }
        D.line(g, X(t), y0 - 4, X(t), y1 + 5, 'rgba(255,255,255,.75)', 1.3, [3, 3]); D.dot(g, X(t), y1 + 3, 4, '#fff');
        D.text(g, few(c.w / 1000) + ' kW \u00d7 ' + few(hrs()[now]) + ' h = ' + few(e) + ' kWh a day', (x0 + x1) / 2 - (sm ? 10 : 8), y0 - (sm ? 16 : 28), { a: 'center', s: sm ? 13.5 : 14.5, b: 700, c: c.c, max: x1 - x0 + 34 });
      }
    };
  };

  const near = (list, a) => list.filter(t => Math.abs(t[0] - a) > .03 * Math.abs(a) && t[0] > 0);
  L.stop({
    id: 'power', n: 5, title: 'How fast, not how much', why: 'You pay for electricity by the kilowatt-hour. What is that, and which device costs the most?', secs: ['7.7', '7.8'], min: 30,
    gist: 'Power is work divided by time. One watt is one joule in every second. Turned around, energy is power times time, and that is what the electric bill counts.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A person of 60 kg climbs stairs that are 5.0 m high. How much potential energy do they gain?', ans: 2940, unit: 'J', traps: [[300, 'The factor *g* is missing. The energy is *mgh*, and *g* is 9.80 m/s^{2}.'], [588, 'That is the weight in newtons. Now multiply it by the height.']], hint: 'Potential energy is *mgh*.', steps: ['*PE* = *mgh*', '*PE* = 60 kg \u00d7 9.80 m/s^{2} \u00d7 5.0 m = 2,940 J'] } },

      { t: 'guess', ask: 'First you walk up some stairs. Then you run up the same stairs. When do you do more work against gravity?', a: 2, options: [
        { t: 'When I run', say: 'Running feels harder. But your weight and the height are the same, so the work against gravity is the same. The difference is the time.' },
        { t: 'When I walk, because it takes longer', say: 'Walking takes longer. But time is not a part of the work. Your weight and the height are the same, so the work is the same.' },
        { t: 'The same both times', say: 'Yes. Your weight and the height are the same. Running only does the same work in less time.' }] },

      { t: 'lab', sim: 'stairs', title: 'Up the tower', intro: 'A person climbs a lookout tower. You choose the mass, the height and the time. Power tells how much work is done in every second. One watt (W) is one joule in every second. The scale on the right compares the power with things you know. On it, ten times the power is always the same step up. The gray person repeats your last climb.' },

      { t: 'text', title: 'Power', verdict: true, body: [
        '<p><b>Power</b> is how fast work is done, or how fast energy is used:</p><div class="eq">*P* = ' + L.frac('*W*', '*t*') + ' <small>Power: work divided by time. One <b>watt</b> (W) is one joule in every second. The slanted *W* in the formula is work. The upright W behind a number means watts.</small></div>',
        '<p>So power and energy are not the same. The runner and the walker gain the same potential energy. The runner only gains it in less time.</p>',
        '<p>For engines people often use <b>horsepower</b>: 1 hp is 746 W. A car engine with 134 hp can do 100,000 J of work in every second. Nobody can keep up with that. A trained person can do about 200 W for hours.</p>',
        '<p>Even when you sit still, your body turns about 100 J of food energy into heat in every second. In a day that adds up to 8.6 million joules, about 2,000 kilocalories. That is about what you eat.</p>'] },

      { t: 'lab', sim: 'bill', title: 'A month of electricity', intro: 'A kilowatt (kW) is 1,000 W. Run a device with 1 kW for one hour, and it has used one kilowatt-hour (kWh) of energy. Here that costs $0.15. In the graph the energy is the area of a block. Tap a room to pick a device. After every change one day goes by.' },

      { t: 'text', title: 'What you pay for', body: [
        '<p>You do not pay for watts. You pay for energy, and that is power <i>times</i> time:</p><div class="eq">*E* = *Pt* <small>Energy: power times time. With kilowatts and hours you get kilowatt-hours.</small></div>',
        '<p>One kilowatt-hour is a lot: 1,000 W for 3,600 s, so 3,600,000 J. That is enough to lift a car of 1,200 kg by about 300 m. And in this house it costs 15 cents.</p>'] },

      { t: 'example', title: 'A hoist on a construction site', ask: 'A hoist lifts a pallet of 500 kg by 12 m in 20 s. How much power does it need for that?', steps: [
        ['Find the work. It is the weight times the height.', '*W* = *mgh* = 500 kg \u00d7 9.80 m/s^{2} \u00d7 12 m = 58,800 J'],
        ['Divide by the time.', '*P* = 58,800 J \u00f7 20 s = 2,940 W'],
        ['Compare: 2,940 W \u00f7 746 W is about 4. So the motor needs at least 4 hp.', '']] },

      { t: 'faded', ask: 'An electric heater uses 1,500 W. It runs 8.0 hours a day for 30 days, and 1 kWh costs $0.15.', lines: [
        { line: 'Its power in kilowatts:', ans: 1.5, unit: 'kW', traps: [[1500000, 'You multiplied by 1,000. One kilowatt is 1,000 watts, so divide.'], [15, 'One kilowatt is 1,000 watts, not 100.'], [150, 'One kilowatt is 1,000 watts, not 10.']], hint: 'One kilowatt is 1,000 watts.', steps: ['1,500 W \u00f7 1,000 = 1.5 kW'] },
        { line: 'The energy for the whole month:', ans: 360, unit: 'kWh', traps: [[12, 'That is the energy of one day. The month has 30 days.'], [45, 'You left out the 8 hours a day.'], [360000, 'That is with the power in watts. Use kilowatts.']], hint: 'How many hours does it run in 30 days? Multiply them by the kilowatts.', steps: ['*t* = 8.0 h \u00d7 30 = 240 h', '*E* = *Pt* = 1.5 kW \u00d7 240 h = 360 kWh'] },
        { line: 'What the month costs:', ans: 54, unit: 'dollars', traps: [[2400, 'You divided. Every kilowatt-hour costs $0.15, so multiply.'], [1.8, 'That is the cost of one day.']], hint: 'Every kilowatt-hour costs $0.15.', steps: ['360 kWh \u00d7 $0.15 per kWh = $54.00'], say: 'Right. Making heat with electricity is expensive, because it takes a lot of energy.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [a, m, h, t] = r.pick([['A person of', r.step(50, 95, 5), r.step(3, 15, 1), r.step(6, 30, 2)], ['A forklift lifts a pallet of', r.step(200, 1200, 100), r.step(1.5, 4.5, .5), r.step(8, 16, 1)], ['A winch lifts an engine of', r.step(100, 250, 10), r.step(1, 3, .5), r.step(8, 30, 2)], ['An elevator lifts a load of', r.step(300, 900, 50), r.step(9, 36, 3), r.step(10, 40, 5)]]), W = m * G * h, P = W / t, H = L.fix(h, h % 1 ? 1 : 0), who = a.startsWith('A person'); if (who && P > 700) return { ask: 'A person of ' + m + ' kg climbs stairs that are 6 m high in 12 s. How much power is that against gravity?', ans: m * G / 2, unit: 'W', traps: near([[m * G * 6, 'That is the work in joules. Now divide by the time.'], [m / 2, 'The factor *g* is missing in the work. It is *mgh*.'], [m * G * 72, 'You multiplied by the time. Power is work <i>divided</i> by time.']], m * G / 2), hint: 'First the work *mgh*, then divide by the time.', steps: ['*W* = *mgh* = ' + m + ' \u00d7 9.80 \u00d7 6 = ' + U.s(m * G * 6, 7) + ' J', '*P* = ' + U.s(m * G * 6, 7) + ' J \u00f7 12 s = ' + L.num(m * G / 2) + ' W'] };
          return { ask: a + ' ' + U.n(m) + ' kg ' + (who ? 'climbs stairs that are ' + H + ' m high' : 'by ' + H + ' m') + ' in ' + t + ' s. How much power is that against gravity?', ans: P, unit: 'W', traps: near([[W, 'That is the work in joules. Now divide by the time.'], [m * h / t, 'The factor *g* is missing in the work. It is *mgh*.'], [W * t, 'You multiplied by the time. Power is work <i>divided</i> by time.']], P), hint: 'First the work *mgh*, then divide by the time.', steps: ['*W* = *mgh* = ' + U.n(m) + ' \u00d7 9.80 \u00d7 ' + H + ' = ' + U.s(W, 7) + ' J', '*P* = ' + U.s(W, 7) + ' J \u00f7 ' + t + ' s = ' + U.s(P) + ' W'] }; }
        if (k % 3 === 1) { const [a, w, h] = r.pick([['A television uses', r.step(80, 200, 20), r.step(2, 6, 1)], ['A dehumidifier uses', r.step(300, 600, 50), r.step(4, 12, 2)], ['A space heater uses', r.step(1000, 2000, 250), r.step(2, 8, 1)], ['A computer uses', r.step(150, 400, 50), r.step(3, 10, 1)], ['An electric oven uses', r.step(2000, 3000, 250), r.step(.5, 1.5, .5)]]), c = r.step(.12, .3, .02), E = w / 1000 * h * 30, C = E * c, H = L.fix(h, h % 1 ? 1 : 0); return { ask: a + ' ' + U.n(w) + ' W and runs ' + H + (h === 1 ? ' hour' : ' hours') + ' a day. One kWh costs $' + c.toFixed(2) + '. What does it cost in 30 days?', ans: C, unit: 'dollars', traps: near([[E, 'That is the energy in kilowatt-hours. Now multiply it by the price.'], [C / 30, 'That is the cost of one day.'], [C * 1000, 'You used watts. Divide by 1,000 to get kilowatts.'], [E / c, 'You divided by the price. Every kilowatt-hour costs $' + c.toFixed(2) + ', so multiply.']], C), hint: 'Power in kilowatts, times all the hours, gives kilowatt-hours. Then multiply by the price.', steps: ['*E* = ' + L.fix(w / 1000, 3).replace(/0+$/, '').replace(/\.$/, '') + ' kW \u00d7 ' + H + ' h \u00d7 30 = ' + U.s(E, 6) + ' kWh', U.s(E, 6) + ' kWh \u00d7 $' + c.toFixed(2) + ' = $' + (Math.round(C * 100 + 1e-6) / 100).toFixed(2)] }; }
        if (r() < .5) { const [a, P, m, h] = r.pick([['A pump has a useful power of', r.step(200, 800, 50), r.step(500, 3000, 250), r.step(3, 12, 1)], ['The motor of a hoist has a useful power of', r.step(400, 1500, 100), r.step(100, 400, 50), r.step(4, 16, 2)]]), W = m * G * h, t = W / P; return { ask: a + ' ' + U.n(P) + ' W. How long does it take to lift ' + U.n(m) + ' kg ' + (a.includes('pump') ? 'of water ' : 'of steel ') + 'by ' + h + ' m?', ans: t, unit: 's', traps: near([[P / W, 'That is upside down. Time is work divided by power.'], [m * h / P, 'The factor *g* is missing in the work. It is *mgh*.'], [W, 'That is the work in joules. Now divide it by the power.']], t), hint: 'Turn *P* = *W*/*t* around: *t* = *W*/*P*. The work is *mgh*.', steps: ['*W* = *mgh* = ' + U.n(m) + ' \u00d7 9.80 \u00d7 ' + h + ' = ' + U.s(W, 7) + ' J', '*t* = ' + U.s(W, 7) + ' J \u00f7 ' + U.n(P) + ' W = ' + L.num(t) + ' s'] }; }
        const [a, E, p, s] = r.pick([['The battery of a laptop stores', r.step(40, 90, 10), r.step(8, 25, 1), 'The laptop uses'], ['A camping battery stores', r.step(200, 600, 50), r.step(20, 60, 5), 'A small refrigerator uses'], ['The battery of a flashlight stores', r.step(6, 18, 2), r.step(1.5, 5, .5), 'The lamp uses'], ['The battery of a drill stores', r.step(50, 100, 10), r.step(150, 400, 50), 'The drill uses']]), t = E / p; return { ask: a + ' ' + E + ' Wh (watt-hours) of energy. ' + s + ' ' + L.fix(p, p % 1 ? 1 : 0) + ' W. How many hours does the battery last?', ans: t, unit: 'h', traps: near([[E * p, 'You multiplied. Energy is power times time, so divide by the power.'], [p / E, 'That is upside down. Time is energy divided by power.']], t), hint: 'Energy is power times time. So time is energy divided by power.', steps: ['*t* = *E*/*P*', '*t* = ' + E + ' Wh \u00f7 ' + L.fix(p, p % 1 ? 1 : 0) + ' W = ' + L.num(t) + ' h'] };
      } },

      { t: 'check', qs: [
        { ask: 'Two cranes lift equal loads to the same height. Crane A needs 30 s, crane B needs 60 s. What is true?', a: 0, options: [['Both do the same work, and A has twice the power.', 'Right. Same load, same height, same work. A does it in half the time.'], ['A does twice the work.', 'The load and the height are the same. Does the time belong to the work?'], ['Both do the same work with the same power.', 'The work is the same. But A needs only half the time.']] },
        { ask: 'Which of these is an amount of energy?', a: 1, options: [['1 kilowatt', 'That is a power. It says how fast energy is used, not how much.'], ['1 kilowatt-hour', 'Right. It is power <i>times</i> time, so it is an energy: 3,600,000 J.'], ['1 kilowatt per hour', 'That would be a power that grows. The hour has to be multiplied, not divided.']] },
        { ask: 'A kettle of 1,500 W runs for 4 minutes. An LED lamp of 10 W burns for 5 hours. Which one uses more energy?', a: 0, options: [['The kettle', 'Right. 1,500 W \u00d7 4 min = 6,000 W\u00b7min, but 10 W \u00d7 300 min = 3,000 W\u00b7min.'], ['The lamp, because it burns much longer', 'It burns 75 times longer. But how many times stronger is the kettle?'], ['Both the same', 'Multiply power and time for both. Use minutes for both.']] },
        { ask: 'An engine of 100 hp and an engine of 200 hp push the same car up the same hill. What is different?', a: 1, options: [['The stronger engine does twice the work.', 'The car and the hill are the same, so the work against gravity is the same.'], ['The stronger engine can be at the top in half the time.', 'Right, if air and friction do not matter. The work is the same, but it can be done twice as fast.'], ['The stronger engine gives the car more potential energy.', 'The car is equally high at the top, so its potential energy is the same.']] }] },

      { t: 'book', secs: ['7.7', '7.8'], look: ['In 7.7: the table with powers, from an exploding star down to a pocket calculator.', 'In 7.7: how an electric bill is calculated.', 'In 7.8: how much power your body needs when you sleep, sit or run.'], q: { ask: 'A computer uses 0.200 kW. It runs 6.00 h a day for 30.0 days, and one kWh costs $0.120. What does that cost?', ans: 4.32, unit: 'dollars', traps: [[36, 'That is the energy in kilowatt-hours. Now multiply it by the price.'], [.144, 'That is the cost of one day.'], [4320, 'The power is already in kilowatts. There is no need for a factor of 1,000.']], hint: 'First find all the hours. Then multiply by the power and by the price.', steps: ['*E* = 0.200 kW \u00d7 6.00 h \u00d7 30.0 = 36.0 kWh', '36.0 kWh \u00d7 $0.120 = $4.32'] } },

      { t: 'tell', ask: 'A friend wants to save money and switches off every LED lamp. But the clothes dryer runs every day. What do you tell your friend?', model: 'The bill counts energy, and energy is power times time. An LED lamp uses only 10 W, so even many hours cost just a few cents. The dryer uses about 3,000 W. That is 300 times as much. One hour of the dryer costs as much as 300 hours of the lamp. Hanging the laundry up to dry saves much more.', points: ['The bill counts energy: power times time.', 'The dryer has about 300 times the power of the lamp.', 'So saving pays off most with the powerful devices.'] }
    ]
  });
})();
