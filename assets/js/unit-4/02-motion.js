/* Stop 2. Kinetic energy: a crash test shows that speed counts twice. The student collects the crashes in a notebook. OpenStax 7.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u4, el = L.el;
  const PUSH = 300, LONG = 4.4, PACK = .18; /* the barrier pushes back with 300 kN all the way, it is 4.4 m long, and crushed metal keeps 18% of its length */
  const energy = (m, v) => .5 * m * v * v / 1000, dent = (m, v) => energy(m, v) / PUSH, size = m => 4.3 * Math.cbrt(m / 1200), deep = d => d.toFixed(3).replace(/(\.\d\d)0$/, '$1'), did = d => U.n(PUSH * +d.toFixed(3)); /* kJ, m, length of the car in m, the depth and the work as text: 300 kN times this depth is this work, on paper too */

  /* ---------- the notebook: depth against speed, one color and one name for each mass ---------- */
  const TINT = [['#6fe3ff', '#1f63d6'], ['#ffc857', '#b06a00'], ['#ff9a9f', '#c02f3a'], ['#b9aaff', '#6b4fd0']], masses = pts => [...new Set(pts.map(p => p.m))].sort((a, b) => a - b);
  U.crash = { title: 'My crashes', max: 14, x: r => r.v, y: r => r.d, cols: [['Mass', r => U.n(r.m) + '\u00a0kg'], ['Speed', r => L.fix(r.v, 1) + '\u00a0m/s'], ['Dent', r => deep(r.d) + '\u00a0m'], ['Work', r => did(r.d) + '\u00a0kJ']], same: (a, b) => a.m === b.m && Math.abs(a.v - b.v) < .05,
    about: (f, pts) => { for (const m of masses(pts)) { const q = pts.filter(p => p.m === m); for (const a of q) for (const b of q) if (Math.abs(b.v / a.v - 2) < .02) return U.n(m) + ' kg: from ' + L.fix(a.v, 0) + ' to ' + L.fix(b.v, 0) + ' m/s the speed doubles, and the dent gets <b>' + L.fix(b.d / a.d, 1) + ' times</b> as deep.'; } return ''; } };
  U.crashGraph = (g, w, h, pts, sq, paper) => {
    const top = Math.max(.1, ...pts.map(p => p.d)), fast = Math.max(8, ...pts.map(p => p.v)), Y = [.2, .4, .8, 1.6, 4].find(q => q >= top * 1.02) || 4, V = [10, 20, 30].find(q => q >= fast) || 30, X = sq ? V * V : V;
    const list = masses(pts).map((m, i) => { const q = pts.filter(p => p.m === m), c = TINT[i % 4][paper ? 1 : 0], n = q.reduce((s, p) => s + p.v ** 4, 0), k = q.reduce((s, p) => s + p.d * p.v * p.v, 0) / n; return { m, q, c, k }; });
    const a = D.graph(g, w, h, { xr: [0, X], yr: [0, Y], xt: [0, .25, .5, .75, 1].map(u => u * X), yt: [0, .25, .5, .75, 1].map(u => +(u * Y).toFixed(2)), xl: sq ? 'speed squared (m\u00b2/s\u00b2)' : 'speed (m/s)', yl: 'depth of the dent (m)', curves: list.filter(r => r.q.length > 1).map(r => ({ f: x => r.k * (sq ? x : x * x), to: Math.min(X, 1.06 * Math.max(...r.q.map(p => sq ? p.v * p.v : p.v))), c: r.c })), dots: list.flatMap(r => r.q.map(p => [sq ? p.v * p.v : p.v, p.d, r.c])) });
    /* each car gets its name at its deepest dent, in the place where it covers the least */
    const at = r => q => [a.X(sq ? q * q : q), a.Y(r.k * q * q)], stuff = list.flatMap(r => [...r.q.map(p => [...at(r)(p.v), 3]), ...(r.q.length > 1 ? Array.from({ length: 41 }, (_, i) => [...at(r)(i / 40 * Math.max(...r.q.map(p => p.v))), 1]) : [])]), used = [];
    list.forEach(r => {
      const p = r.q.reduce((u, v) => v.v > u.v ? v : u), [x, y] = at(r)(p.v), t = U.n(r.m) + ' kg', W = 52;
      const best = [[-8, -12, 'right'], [0, -15, 'center'], [11, 1, 'left'], [-11, 1, 'right'], [8, 14, 'left'], [0, 17, 'center']].map(([dx, dy, al], i) => { const l = x + dx - (al === 'right' ? W : al === 'center' ? W / 2 : 0), u = y + dy - 8, hits = (X0, Y0) => X0 > l - 3 && X0 < l + W + 3 && Y0 > u - 1 && Y0 < u + 17; return { dx, dy, al, l, u, cost: i * .3 + stuff.filter(q => hits(q[0], q[1])).reduce((s, q) => s + q[2], 0) + (used.some(q => Math.abs(q[0] - l) < W + 4 && Math.abs(q[1] - u) < 16) ? 50 : 0) + (l < a.X(0) + 2 || l + W > w - 2 || u < 20 || u + 16 > a.Y(0) ? 50 : 0) }; }).sort((q, z) => q.cost - z.cost)[0];
      used.push([best.l, best.u]); D.text(g, t, x + best.dx, y + best.dy, { a: best.al, s: 12.5, b: 600, c: r.c, halo: paper ? '#fff' : '#07070d' });
    });
  };

  /* ---------- drawings ---------- */
  /* aluminum honeycomb. (x, y) = foot of its front when it is new, k = pixels per meter, tall = its height in m, d = how far the front has been pushed in */
  const comb = (g, x, y, k, tall, d) => {
    const c = .128, W = Math.sqrt(3) * c, deep = d / (1 - PACK), X = u => x + k * (u < deep ? d + u * PACK : u), Y = v => y - k * v; g.save(); g.beginPath(); g.rect(x + k * d, Y(tall), k * (LONG - d), k * tall); g.clip(); g.fillStyle = D.fade(g, 0, Y(tall), 0, y, ['#1d2740', '#101728']); g.fillRect(x, Y(tall), k * LONG, k * tall);
    if (d > 0) { g.fillStyle = D.fade(g, X(0), 0, X(deep) + 14, 0, ['rgba(255,140,70,.75)', 'rgba(255,125,77,.6)', 'rgba(255,125,77,0)']); g.fillRect(X(0), Y(tall), X(deep) - X(0) + 14, k * tall); }
    g.beginPath(); for (let j = 0; j * 1.5 * c < tall + c; j++) for (let i = -1; i * W < LONG + W; i++) { const u = i * W + (j % 2 ? W / 2 : 0), v = j * 1.5 * c; g.moveTo(X(u - W / 2), Y(v + c / 2)); g.lineTo(X(u), Y(v + c)); g.lineTo(X(u + W / 2), Y(v + c / 2)); g.lineTo(X(u + W / 2), Y(v - c / 2)); } g.strokeStyle = 'rgba(178,196,232,.72)'; g.lineWidth = Math.max(.8, k * .018); g.stroke(); g.restore(); D.line(g, x + k * d, Y(tall), x + k * LONG, Y(tall), '#aab6d3', 1.6);
  };
  /* the round marks on a test car, which make its motion easy to measure on film */
  const mark = (g, x, y, r) => { D.dot(g, x, y, r, '#ffd23f'); [0, Math.PI].forEach(a => { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a, a + Math.PI / 2); g.closePath(); g.fillStyle = '#14151f'; g.fill(); }); };

  L.sims.crash = lab => {
    let run = '', at = 0, v = 0, d = 0, m = 1200, v0 = 10, old = null, hit = 0, bits = []; const pts = () => lab.memo.pts = lab.memo.pts || [], many = () => Math.max(0, ...masses(pts()).map(q => pts().filter(p => p.m === q).length)); let view, graph = () => {};
    const book = L.notebook(lab, { ...U.crash, title: 'Your crashes' }), gap = () => 11.2 - LONG - size(m);
    const reset = () => { if (run === 'end') old = { d, m, v: v0 }; run = ''; at = 0; d = 0; hit = 0; bits = []; m = lab.v.m; v0 = v = lab.v.v; };
    const go = () => { reset(); run = 'go'; lab.note(''); };
    const finish = () => {
      d = dent(m, v0); v = 0; run = 'end'; const r = { m, v: v0, d: +d.toFixed(3) }; book.add(r); graph(); lab.note('300\u00a0kN \u00d7 ' + deep(d) + '\u00a0m = ' + did(d) + '\u00a0kJ of work, and the car stands still.', 'ok');
      if (m === 1200 && v0 === 10) lab.hit('ten'); if (m === 1200 && v0 === 20) lab.hit('twice'); if (m === 2400 && v0 === 10) lab.hit('heavy'); if (m === 800 && Math.abs(d - .4) < .005) lab.hit('match');
    };
    return {
      controls: [
        { k: 'm', name: 'Mass of the car', min: 800, max: 2400, step: 100, jump: 200, def: 1200, show: q => U.n(q) + '\u00a0kg' },
        { k: 'v', name: 'Speed at the barrier', min: 5, max: 30, step: .1, jump: 1, def: 8, unit: 'm/s', dec: 1, typed: true },
        { k: 'go', type: 'button', name: 'Crash', main: true, press: go },
        { k: 'sq', type: 'check', name: 'Graph with the speed squared', def: false }],
      change(k) { if (k === 'sq') graph(); else if (run !== 'go') reset(); }, start() { reset(); },
      meters: [{ name: 'Depth of the dent', val: () => (run === 'go' ? L.fix(d, 2) : deep(d)) + '\u00a0m' }, { name: 'Work done by the barrier', val: () => did(d) + '\u00a0kJ' }],
      tasks: [
        { id: 'ten', ask: 'Crash a car of 1,200 kg at 10 m/s. How deep is the dent?', say: '0.20 m. The barrier pushed with 300 kN over 0.20 m, so it did 60 kJ of work to stop the car. That is 60,000 J.' },
        { id: 'twice', ask: 'Take the same car at twice the speed. First write down how deep you think the dent will be, then crash.', say: '0.80 m. That is four times as deep, not twice.', hint: 'Twice 10 m/s is 20 m/s. Leave the mass at 1,200 kg.' },
        { id: 'heavy', ask: 'Go back to 10 m/s, but with twice the mass, 2,400 kg.', say: '0.40 m. Twice the mass makes the dent only twice as deep.' },
        { id: 'match', ask: 'Now a light car of 800 kg has to make the same dent, 0.40 m. How fast must it go?', say: 'About 17.3 m/s. It has a third of the mass, so its speed <i>squared</i> has to be three times as big.', hint: 'The speed squared was 10 \u00d7 10 = 100. Now it has to be three times as much. Which number times itself gives 300?' },
        { id: 'line', ask: 'Crash one car at four different speeds. Then switch the graph to the speed squared. What happens to the curve?', count: () => Math.min(4, many()) + ' of 4', when: () => many() >= 4 && lab.v.sq, hold: .8, say: 'It turns into a straight line. So the depth, and the energy, grow with the <i>square</i> of the speed.' }
      ],
      height: w => w < 600 ? 300 : 340,
      describe: () => 'A test car of ' + m + ' kilograms ' + (run === 'end' ? 'has hit a barrier of metal honeycomb at ' + L.fix(v0, 1) + ' meters per second. The dent is ' + L.fix(d, 2) + ' meters deep. The barrier did ' + L.fix(PUSH * d, 0) + ' kilojoules of work.' : 'is ready to hit a barrier of metal honeycomb at ' + L.fix(v0, 1) + ' meters per second.'),
      /* the graph has one curve for each mass. It is drawn again when a crash is removed from the table. */
      extra(side) { const gb = el('div', {}), box = el('div', { class: 'data' }, gb), again = () => { box.hidden = !pts().length; view.fit(); view.paint(); }; side.append(box); view = L.canvas(gb, () => 236, (g, w, h) => U.crashGraph(g, w, h, pts(), lab.v.sq), 'Graph of the depth of the dent against the speed of the car, with one line for each mass.'); book.extra(side); side.addEventListener('click', () => requestAnimationFrame(again)); graph = again; again(); },
      tick(dt) {
        bits = bits.filter(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 5 * dt; return b.t < 1.1; }); if (run !== 'go') return bits.length > 0;
        if (at < gap()) { at += v0 * dt / 6; if (at >= gap()) { at = gap(); hit = 0; if (!L.calm()) for (let i = 0; i < 18; i++) bits.push({ t: 0, x: 0, y: .3 + lab.rnd() * 1.1, vx: -.4 - lab.rnd() * 1.6, vy: -1.6 * lab.rnd(), s: .6 + lab.rnd() }); } return true; }
        /* the barrier slows the car down evenly: a = F/m. Shown 15 times slower than it is. */
        hit += dt / 15; const a = PUSH * 1000 / m, stop = v0 / a; if (hit >= stop) { finish(); return true; } v = v0 - a * hit; d = v0 * hit - .5 * a * hit * hit; return true;
      },
      draw(g, w, h) {
        const sm = w < 600, k = (w - 8) / 11.75, bx = 8 + (11.2 - LONG) * k, y = h - (sm ? 96 : 104), tall = sm ? 1.75 : 1.5, wall = bx + LONG * k, l = size(m) * k, nose = 8 + l + at * k + d * k, tint = D.c.force;
        /* the hall: three lamps under the roof */
        g.fillStyle = D.fade(g, 0, 0, 0, y, ['#04050b', '#0b0f1c', '#161d33']); g.fillRect(0, 0, w, y); for (let i = 1; i < 8; i++) D.line(g, w * i / 8, 0, w * i / 8, y, 'rgba(255,255,255,.025)', 1); [.16, .5, .84].forEach(u => { const x = w * u; g.fillStyle = D.fade(g, 0, 6, 0, y, ['rgba(255,244,214,.2)', 'rgba(255,244,214,.015)']); g.beginPath(); g.moveTo(x - 12, 7); g.lineTo(x + 12, 7); g.lineTo(x + (sm ? 58 : 110), y); g.lineTo(x - (sm ? 58 : 110), y); g.fill(); D.glow(g, x, 6, 32, [255, 240, 200], .5); D.box(g, x - 16, -2, 32, 8, 3, '#fff3d2'); });
        D.ground(g, 0, w, y, { depth: 15, c: 'rgba(120,132,170,.6)' });
        /* wall and barrier */
        D.box(g, wall, y - (tall + .55) * k, w - wall + 4, (tall + .55) * k, 0, D.fade(g, wall, 0, w, 0, ['#8a90a8', '#5a6078'])); comb(g, bx, y, k, tall, d); D.box(g, bx + d * k - 5, y - tall * k - 2, 6, tall * k + 2, 1.5, D.fade(g, bx + d * k - 5, 0, bx + d * k + 1, 0, ['#ffd23f', '#a87c14']));
        /* the car */
        g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(nose - l * .5, y + 2, l * .48, 4, 0, 0, D.TAU); g.fill(); D.car(g, nose - l * .5, y, l, { turn: (at + d) * k / (l * .082), c: '#dfe4f0', lamp: 0 }); mark(g, nose - l * .56, y - l * .11, l * .036); mark(g, nose - l * .13, y - l * .122, l * .026); mark(g, nose - l * .9, y - l * .132, l * .026);
        bits.forEach(b => D.box(g, bx + b.x * k, y - b.y * k < y ? y - b.y * k + b.t * b.t * 30 : y - 2, 3 * b.s, 3 * b.s, 1, 'rgba(200,214,245,' + (1 - b.t / 1.1) * .9 + ')'));
        /* the push of the barrier on the car: always the same */
        if (at >= gap() && run === 'go') { const ay = y - tall * k - 17; D.arrow(g, bx + d * k, ay, bx + d * k - (sm ? 62 : 104), ay, tint, 5); D.text(g, '300 kN', bx + d * k + 8, ay, { s: 14, b: 700, c: tint, halo: '#0b0f1c' }); }
        D.lcd(g, w * (sm ? .235 : .2), sm ? 40 : 44, L.fix(v, 1) + ' m/s', { s: sm ? 17 : 21, w: sm ? 104 : 126 }); D.text(g, 'speed of the car', w * (sm ? .235 : .2), sm ? 65 : 74, { a: 'center', s: 12.5, halo: '#0b0f1c' }); if (run === 'go') D.text(g, at < gap() ? '6 times slower than real' : '15 times slower than real', w - 14, 24, { a: 'right', s: 12.5, halo: '#0b0f1c' });

        /* right below the barrier: its push times the depth, painted as an area */
        const top = y + 20, bot = h - 23, X = q => bx + q * k, Y = f => bot - (bot - top) * f / PUSH; D.line(g, bx, top, X(LONG), top, D.c.grid, 1); for (let q = 0; q <= 4; q++) { D.line(g, X(q), bot, X(q), bot + 4, D.c.dim, 1); D.text(g, q === 4 ? '4 m' : String(q), X(q), bot + 14, { s: 12.5, a: 'center' }); } D.text(g, '300 kN', bx - 8, top + 2, { s: 12.5, a: 'right' }); D.text(g, '0', bx - 8, bot, { s: 12.5, a: 'right' });
        if (sm) { D.text(g, 'push of the barrier', 12, top + 21, { s: 12.5 }); D.text(g, 'over its depth', 12, top + 37, { s: 12.5 }); } else D.text(g, 'push of the barrier over the depth of the dent', bx - 64, (top + bot) / 2 + 1, { s: 13, a: 'right' });
        if (old) { U.area(g, X, Y, [{ a: 0, b: old.d, f: PUSH }], 'rgba(169,172,194,.1)', '#7e839d', [5, 4]); } if (d > 0) U.area(g, X, Y, [{ a: 0, b: d, f: PUSH }], D.fade(g, 0, top, 0, bot, ['#ffb489', '#e8794a']), tint); D.line(g, bx, bot, X(LONG), bot, D.c.dim, 1.4);
        if (d > 0) { const s = did(d) + ' kJ', big = d * k > 66; D.text(g, s, big ? X(d / 2) : X(Math.max(d, old && old.d * k < 90 ? old.d : 0)) + 8, (top + bot) / 2 + 1, { a: big ? 'center' : 'left', s: 16, b: 700, c: big ? '#1b0c02' : '#fff', halo: big ? null : '#000' }); }
      }
    };
  };

  /* ---------- how high would you have to drop the car? v squared = 2gh ---------- */
  const fall = host => {
    let mph = 30; const wrap = el('div', {}); host.append(wrap); const MPH = .44704, high = () => (mph * MPH) ** 2 / (2 * U.G);
    const f = L.figure(wrap, {
      dark: true, height: w => w < 520 ? 270 : 300, label: 'A tall building at night. A car hangs in front of it, at the height from which it would fall to reach the chosen speed. At 30 miles per hour that is 9 meters, at 60 miles per hour 37 meters.', cap: 'To hit a wall at this speed is like falling from this height, if there were no air. Move the slider. (The car is drawn larger than it is.)',
      draw(g, w, h) {
        const sm = w < 520, y = h - 20, k = (y - 26) / 58, bx = sm ? 56 : w * .28, bw = w * (sm ? .27 : .24), H = high(), Y = q => y - q * k; g.fillStyle = D.fade(g, 0, 0, 0, y, ['#050710', '#101a33']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .7, sm ? 26 : 50, 'fall'); D.ground(g, 0, w, y, { depth: 16 });
        /* 19 floors of 3 m each */
        D.box(g, bx, Y(57), bw, 57 * k, 2, D.fade(g, bx, 0, bx + bw, 0, ['#232b45', '#38446a', '#1b2238'])); const n = sm ? 5 : 7, r = L.rng(77); for (let i = 0; i < 19; i++) for (let j = 0; j < n; j++) { const on = r() < .4, x = bx + bw * (j + .5) / n - bw * .28 / n; D.box(g, x, Y(i * 3 + 2.4), bw * .56 / n, 1.6 * k, .5, on ? 'rgba(255,210,130,.85)' : 'rgba(10,14,28,.7)'); }
        for (let q = 10; q <= 50; q += 10) { D.line(g, bx - 9, Y(q), bx - 2, Y(q), '#9fa4bd', 1.3); D.text(g, q + ' m', bx - 13, Y(q), { a: 'right', s: 12.5 }); }
        const cx = bx + bw + (sm ? 30 : 46), l = 4.3 * k * 1.9; D.line(g, cx, Y(H), cx, y, D.c.gold, 1.6, [4, 4]); D.line(g, cx - 14, Y(H), cx + 14, Y(H), D.c.gold, 1.6); g.save(); g.translate(cx, Y(H)); g.rotate(Math.PI / 2 * .9); D.car(g, 0, l * .17, l, {}); g.restore();
        const tx = cx + (sm ? 24 : 40), ty = y * .32; D.text(g, 'like a fall from', tx, ty, { s: sm ? 14 : 15 }); D.text(g, L.fix(H, H < 9.95 ? 1 : 0) + ' m', tx, ty + 27, { s: sm ? 26 : 32, b: 700, f: D.HEAD, c: '#fff' }); const fl = Math.round(H / 3); D.text(g, fl < 1 ? 'less than one floor' : 'about ' + fl + (fl === 1 ? ' floor' : ' floors'), tx, ty + 54, { s: sm ? 14 : 15 });
      }
    });
    const out = el('output', {}), r = el('input', { type: 'range', min: 5, max: 75, step: 5, value: mph, 'aria-label': 'Speed of the car', oninput: () => { mph = +r.value; put(); } }), put = () => { r.style.setProperty('--at', (mph - 5) / .7 + '%'); out.textContent = mph + ' mi/h (' + L.fix(mph * MPH, 1) + ' m/s)'; r.setAttribute('aria-valuetext', out.textContent + ', like a fall from ' + L.fix(high(), 0) + ' meters'); f.view.paint(); };
    wrap.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  /* the student's own crash, compared with m times v squared */
  const own = (d, c) => { const all = ((c.st.b.lab1 || {}).lab || {}).pts || [], p = all.find(r => r.m === 1200 && r.v === 20) || all[all.length - 1] || { m: 1200, v: 20 }, q = Math.round(p.m * p.v * p.v), v = L.fix(p.v, p.v % 1 ? 1 : 0); d.append(el('div', { class: 'prose', html: L.mk('<p>How much is it? Take one of your crashes: ' + U.n(p.m) + ' kg at ' + v + ' m/s. The barrier did ' + U.n(q / 2) + ' J of work. Mass times speed squared is ' + U.n(p.m) + ' \u00d7 ' + v + ' \u00d7 ' + v + ' = ' + U.n(q) + '. The work is <b>half</b> of that. Try it with any crash in your notebook.</p>') })); };
  const kJ = x => U.s(x, 6);

  L.stop({
    id: 'motion', n: 2, title: 'Energy of motion', why: 'Twice as fast sounds twice as bad. Why is a crash at double speed so much worse than that?', secs: ['7.2'], min: 25,
    gist: 'A moving thing has kinetic energy, \u00bd*mv*^{2}. Twice the mass means twice the energy, but twice the speed means four times the energy. Work is what changes it.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'A force points against the motion of a cart. What does the work of this force do to the cart?', a: 2, options: [['It makes the cart faster, because every force gives energy.', 'Only a force along the motion gives energy. Here the force points the other way.'], ['Nothing, because the work is zero.', 'The work is zero at a right angle. Here the force points straight back.'], ['It takes energy away, so the cart slows down.', 'Right. The work is negative.']] } },

      { t: 'guess', ask: 'Which change makes a crash worse?', a: 1, options: [
        { t: 'Twice the mass', say: 'Twice the mass made the dent twice as deep. But twice the speed made it four times as deep.' },
        { t: 'Twice the speed', say: 'Yes. Twice the speed made the dent four times as deep, and twice the mass only twice as deep.' },
        { t: 'Both are equally bad', say: 'They are not equal. Twice the mass made the dent twice as deep, but twice the speed made it four times as deep.' }] },

      { t: 'lab', sim: 'crash', title: 'The crash test', intro: 'An empty test car runs into a block of metal honeycomb. The block pushes back with the same force all the way, 300 kN (300,000 N), until the car stands still. So the deeper the dent, the more energy the car had. Every crash goes into your notebook.' },

      { t: 'text', title: 'Kinetic energy', verdict: true, body: [
        '<p>Something had to stop the car, and that took work. So the moving car had energy. The energy of motion is called <b>kinetic energy</b>.</p>',
        own,
        '<div class="eq">*KE* = \u00bd*mv*^{2} <small>Kinetic energy: half the mass times the speed squared. In joules, with kg and m/s.</small></div><p>The speed is squared, the mass is not. That is why speed is the more dangerous of the two.</p>',
        fall,
        '<p>Work changes the kinetic energy, up or down. Physicists call this the <b>work-energy theorem</b>:</p><div class="eq">*W*_{net} = \u00bd*mv*^{2} \u2212 \u00bd*mv*_{0}^{2} <small>The work of all forces together is the kinetic energy at the end minus the kinetic energy at the start.</small></div>',
        '<p>In unit 2 the braking distance grew with the square of the speed. Now you know why. At twice the speed the brakes have to take away four times the energy with the same force, and that takes four times the distance.</p>'] },

      { t: 'example', title: 'Stopping a bicycle', ask: 'A cyclist and the bicycle have a mass of 90 kg together. They ride at 8.0 m/s. Then the brakes hold them back with 240 N. How far do they roll until they stop?', steps: [
        ['Find the kinetic energy.', '*KE* = \u00bd*mv*^{2} = \u00bd \u00d7 90 kg \u00d7 (8.0 m/s)^{2} = 2,880 J'],
        ['The brakes have to take away all of it, so they do 2,880 J of work.', '*Fd* = 2,880 J'],
        ['Divide by the force to get the distance.', '*d* = 2,880 J \u00f7 240 N = 12 m'],
        ['Compare: at half the speed the energy is only a quarter, 720 J. Then 3 m is enough.', '']] },

      { t: 'faded', ask: 'A delivery van has a mass of 2,000 kg and drives at 15 m/s. Its brakes hold it back with 9,000 N.', lines: [
        { line: 'Its kinetic energy:', ans: 225000, unit: 'J', traps: [[450000, 'The factor \u00bd is missing.'], [15000, 'You did not square the speed. It is 15 times 15.'], [30000, 'You left out the square. It is \u00bd times the mass times 15 times 15.']], hint: 'Square the speed first: 15 \u00d7 15 = 225. Then multiply by the mass and by \u00bd.', steps: ['*KE* = \u00bd \u00d7 2,000 kg \u00d7 (15 m/s)^{2}', '*KE* = \u00bd \u00d7 2,000 \u00d7 225 = 225,000 J'] },
        { line: 'The distance it needs to stop:', ans: 25, unit: 'm', traps: [[225000 * 9000, 'You multiplied. The work of the brakes, *Fd*, equals the energy. So divide.'], [.04, 'That is upside down. Divide the energy by the force.']], hint: 'The work of the brakes, *Fd*, has to equal the kinetic energy.', steps: ['*Fd* = 225,000 J', '*d* = 225,000 J \u00f7 9,000 N = 25 m'] },
        { line: 'The distance it needs at 30 m/s, with the same brakes:', ans: 100, unit: 'm', traps: [[50, 'Twice the speed is not twice the energy. Think of your crashes.'], [25, 'It needs more than before, because it has more energy.']], hint: 'Twice the speed means four times the energy.', steps: ['*KE* = \u00bd \u00d7 2,000 \u00d7 900 = 900,000 J', '*d* = 900,000 J \u00f7 9,000 N = 100 m'], say: 'Right. Four times the distance, for twice the speed.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [who, m, v] = r.pick([['A runner of', r.step(50, 90, 5), r.step(3, 8, .5)], ['A car of', r.step(900, 2000, 100), r.step(10, 30, 1)], ['A forklift of', r.step(2000, 4500, 100), r.step(1.5, 4.5, .5)], ['A bowling ball of', r.step(4.5, 7, .5), r.step(5, 9, .5)], ['A skater of', r.step(45, 85, 5), r.step(4, 12, .5)]]), E = .5 * m * v * v, V = L.fix(v, v % 1 ? 1 : 0); return { ask: who + ' ' + U.n(m, m % 1 ? 1 : 0) + ' kg moves at ' + V + ' m/s. What is ' + (/runner|skater/.test(who) ? 'their' : 'its') + ' kinetic energy?', ans: E, unit: 'J', traps: [[2 * E, 'The factor \u00bd is missing.'], [.5 * m * v, 'You did not square the speed. It is ' + V + ' times ' + V + '.'], [m * v, 'You left out the \u00bd and the square.'], [(.5 * m * v) ** 2, 'You squared everything. Only the speed is squared.']].filter(t => Math.abs(t[0] - E) > .03 * E), hint: 'Square the speed first. Then multiply by the mass and by \u00bd.', steps: ['*KE* = \u00bd*mv*^{2}', '*KE* = \u00bd \u00d7 ' + U.n(m, m % 1 ? 1 : 0) + ' \u00d7 ' + V + '^{2} = ' + kJ(E) + ' J'] }; }
        if (k % 3 === 1) { const [what, m, v] = r.pick([['A dog of', r.step(10, 40, 2), r.step(4, 12, 1)], ['A car of', r.step(1000, 2000, 100), r.step(8, 28, 2)], ['A cart of', r.step(20, 90, 10), r.step(2, 6, .5)], ['A soccer ball of', .43, r.step(10, 28, 1)]]), E = +(.5 * m * v * v).toPrecision(3), a = Math.sqrt(2 * E / m), M = m < 1 ? '0.43' : U.n(m); return { ask: what + ' ' + M + ' kg has a kinetic energy of ' + kJ(E) + ' J. How fast is it?', ans: a, unit: 'm/s', traps: [[2 * E / m, 'That is the speed squared. Take the square root.'], [Math.sqrt(E / m), 'The factor 2 is missing: *v*^{2} = 2*KE*/*m*.'], [Math.sqrt(E / (2 * m)), 'The 2 belongs on top: *v*^{2} = 2*KE*/*m*.'], [E / m, 'From *KE* = \u00bd*mv*^{2} you get *v*^{2} = 2*KE*/*m*. Then take the square root.']].filter(t => Math.abs(t[0] - a) > .03 * a), hint: 'Turn *KE* = \u00bd*mv*^{2} around: *v*^{2} = 2*KE*/*m*. Then take the square root.', steps: ['*v*^{2} = 2 \u00d7 ' + kJ(E) + ' \u00f7 ' + M + ' = ' + U.s(2 * E / m), '*v* = ' + U.root(2 * E / m) + ' m/s'] }; }
        const m = r.step(800, 2400, 100), v = r.step(8, 24, 2), E = .5 * m * v * v; if (r() < .5) { const F = 500 * Math.round(m * r.step(3, 8, .5) / 500) /* no car brakes harder than about 8 m/s^2 */, d = E / F; return { ask: 'A car of ' + U.n(m) + ' kg drives at ' + v + ' m/s. Its brakes hold it back with ' + U.n(F) + ' N. How far does it roll until it stops?', ans: d, unit: 'm', traps: [[2 * d, 'The factor \u00bd of the kinetic energy is missing.'], [d / v, 'You did not square the speed.'], [F / E, 'That is upside down. Divide the energy by the force.']].filter(t => Math.abs(t[0] - d) > .03 * d), hint: 'First find the kinetic energy. The work of the brakes, *Fd*, has to be just as big.', steps: ['*KE* = \u00bd \u00d7 ' + U.n(m) + ' \u00d7 ' + v + '^{2} = ' + U.n(E) + ' J', '*d* = ' + U.n(E) + ' J \u00f7 ' + U.n(F) + ' N = ' + L.num(d) + ' m'] }; }
        const u = v + r.step(4, v > 22 ? 8 : 10, 2), W = .5 * m * (u * u - v * v); return { ask: 'A car of ' + U.n(m) + ' kg speeds up from ' + v + ' m/s to ' + u + ' m/s. How much net work does that take?', ans: W, unit: 'J', traps: [[.5 * m * (u - v) ** 2, 'You squared the difference of the speeds. Find both kinetic energies first, then subtract.'], [.5 * m * u * u, 'That is all of its kinetic energy at the end. It already had some at the start.'], [2 * W, 'The factor \u00bd is missing.']].filter(t => Math.abs(t[0] - W) > .03 * W), hint: 'Find the kinetic energy at the end and at the start. The net work is the difference.', steps: ['At the end: \u00bd \u00d7 ' + U.n(m) + ' \u00d7 ' + u + '^{2} = ' + U.n(.5 * m * u * u) + ' J', 'At the start: \u00bd \u00d7 ' + U.n(m) + ' \u00d7 ' + v + '^{2} = ' + U.n(E) + ' J', '*W*_{net} = ' + U.n(.5 * m * u * u) + ' \u2212 ' + U.n(E) + ' = ' + U.n(W) + ' J'] };
      } },

      { t: 'check', qs: [
        { ask: 'A car speeds up from 0 to 10 m/s, and then from 10 to 20 m/s. Which part takes more energy?', a: 1, options: [['The first one, because getting started is the hardest', 'Getting started feels hard. But compare 10 \u00d7 10 with 20 \u00d7 20.'], ['The second one', 'Right. It takes three times as much: from 100 to 400 in *v*^{2}, instead of from 0 to 100.'], ['Both take the same, because each time the speed grows by 10 m/s', 'The speed grows by the same amount. But the energy grows with the speed squared.']] },
        { ask: 'A truck has four times the mass of a car. Both have the same kinetic energy. How fast is the truck?', a: 1, options: [['A quarter as fast as the car', 'Then its energy would be four times a sixteenth. That is too little.'], ['Half as fast as the car', 'Right. Half the speed, squared, is a quarter, and four times the mass makes up for it.'], ['Just as fast as the car', 'Then the truck would have four times the energy.']] },
        { ask: 'Can kinetic energy be negative?', a: 2, options: [['Yes, when the thing moves to the left', 'Then the velocity may be negative. But what is a negative number times itself?'], ['Yes, when the thing slows down', 'Then the energy gets smaller, but it does not go below zero.'], ['No, never', 'Right. A square is never negative. A thing at rest has zero, and that is the least there is.']] },
        { ask: 'All the forces on a rolling cart together do zero work. What do you know about its speed?', a: 0, options: [['It stays the same.', 'Right. No net work means no change of the kinetic energy.'], ['It is zero.', 'Zero is the <i>change</i>. The cart can keep rolling with the energy it already has.'], ['It goes down slowly.', 'For that, something would have to take energy away. The work would be negative.']] }] },

      { t: 'book', secs: ['7.2'], look: ['How the book gets from the work of a force to \u00bd*mv*^{2}.', 'The worked example with a package on a roller belt. Several forces act, but only their net work counts.'], q: { ask: 'A package of 30.0 kg moves on a roller belt at 0.500 m/s. How much kinetic energy does it have?', ans: 3.75, unit: 'J', traps: [[7.5, 'Check two things. Is the factor \u00bd there? And did you square the speed? 0.500 squared is 0.250.'], [15, 'You left out the \u00bd and the square. It is \u00bd times 30.0 times 0.500 squared, and 0.500 squared is 0.250.']], hint: '0.500 squared is 0.250.', steps: ['*KE* = \u00bd \u00d7 30.0 \u00d7 0.500^{2} = \u00bd \u00d7 30.0 \u00d7 0.250 = 3.75 J'], say: 'Right. That is about as much as it takes to lift four small apples by one meter.' } },

      { t: 'tell', ask: 'A driver says: \u201cI drove 60 mi/h instead of 30. That is only twice as fast.\u201d What would you answer?', model: 'Twice the speed means four times the kinetic energy, because the speed is squared. The brakes hold it back with the same force, so the braking distance is four times as long. And in a crash four times the energy has to go somewhere. It is like a fall from 37 meters instead of 9.', points: ['The kinetic energy grows with the square of the speed.', 'Twice the speed means four times the energy.', 'So the braking distance is four times as long, and in a crash four times the energy has to go somewhere.'] }
    ]
  });
})();
