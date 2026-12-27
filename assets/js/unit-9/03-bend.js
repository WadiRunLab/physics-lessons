/* Stop 3. Refraction: the fish that is deeper than it looks, Snell's law from the student's own measurements. OpenStax 25.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u9, F = L.frac, el = L.el, TAU = D.TAU, N = U.N.water;

  /* ---------- a heron and a fish ----------
     Lengths in meters, the water surface is at height 0. The eye is H above the water, the fish h below it and d to the side.
     U.leave: where the light from the fish leaves the water on its way to the eye, found by halving. The two eyes of the heron see the fish
     on the line of sight, straight above the place where it really is. */
  U.leave = (d, H, h) => { if (d < 0) return -U.leave(-d, H, h); let a = 0, b = d; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (m / Math.hypot(m, H) < N * (d - m) / Math.hypot(d - m, h)) a = m; else b = m; } return (a + b) / 2; };
  U.looks = (d, H, h) => { if (Math.abs(d) < .002) return h / N; const m = U.leave(d, H, h); return (d - m) * H / m; };

  const fish = (g, x, y, l, o) => {
    o = o || {}; g.save(); g.translate(x, y); g.scale(o.face || -1, 1); g.globalAlpha = o.a == null ? 1 : o.a; const b = l * .2, body = () => { g.beginPath(); g.moveTo(l * .5, 0); g.bezierCurveTo(l * .3, -b * 1.5, -l * .1, -b * 1.35, -l * .3, 0); g.bezierCurveTo(-l * .1, b * 1.35, l * .3, b * 1.5, l * .5, 0); g.closePath(); }, tail = () => { g.beginPath(); g.moveTo(-l * .24, 0); g.lineTo(-l * .5, -b * .95); g.quadraticCurveTo(-l * .4, 0, -l * .5, b * .95); g.closePath(); };
    if (o.line) { g.strokeStyle = o.line; g.lineWidth = 1.6; g.setLineDash([4, 3]); tail(); g.stroke(); body(); g.stroke(); g.setLineDash([]); } else { tail(); g.fillStyle = '#e07a2c'; g.fill(); g.beginPath(); g.moveTo(l * .12, -b); g.quadraticCurveTo(-l * .02, -b * 1.9, -l * .16, -b * .8); g.closePath(); g.fill(); body(); g.fillStyle = D.fade(g, 0, -b, 0, b, ['#ffb45e', '#f08a38', '#ffe0b8']); g.fill(); D.dot(g, l * .33, -b * .2, l * .035, '#1a1206'); }
    g.restore();
  };

  L.sims.pond = lab => {
    const H = .42, DEEP = .62, LIST = [[1.2, .41], [1.28, .5], [1.1, .34], [1.32, .46], [1.16, .52]]; let P = null, off = null, i = 0, tries = 0, open = false, hit = false, t = -1;
    const f = () => LIST[i % LIST.length], xe = () => lab.v.x / 100, d = () => f()[0] - xe(), h = () => f()[1], seen = () => U.looks(d(), H, h()), aim = () => seen() + lab.v.a / 100, miss = () => Math.abs(d()) * (aim() - h()) / Math.hypot(d(), H + aim());
    return {
      controls: [
        { k: 'a', name: 'Aim', min: -20, max: 40, step: 1, def: 0, show: v => v ? Math.abs(v) + '\u00a0cm ' + (v > 0 ? 'below it' : 'above it') : 'at the fish you see' },
        { k: 'x', name: 'Place of the heron', min: 34, max: 132, step: 1, jump: 4, def: 38, unit: 'cm' },
        { k: 'go', type: 'button', name: 'Strike', main: true, press() { if (t >= 0) return; if (hit) return lab.note('This fish is caught. Press \u201cNext fish\u201d.', 'no'); t = 0; tries++; open = false; } },
        { k: 'new', type: 'button', name: 'Next fish', press() { if (t >= 0) return; i++; tries = 0; open = hit = false; lab.note(''); } }],
      change() { if (t < 0 && !hit) { open = false; lab.note(''); } },
      meters: [{ name: 'The fish looks', val: () => Math.round(100 * seen()) + '\u00a0cm deep' }, { name: 'It really is', val: () => open ? Math.round(100 * h()) + '\u00a0cm deep' : '?' }, { name: 'Tries', val: () => String(tries) }],
      tasks: [
        { id: 'catch', ask: 'Help the heron: catch the fish. The beak goes along the straight dashed line.', hint: 'Aim, then press \u201cStrike\u201d. After a miss you see where the fish really was.', say: 'The fish was deeper than it looked. From the side, the heron has to aim below the fish that it sees.' },
        { id: 'first', ask: 'Press \u201cNext fish\u201d. Now catch a fish with the first strike.', hint: 'From the left end, a fish is about three quarters deeper than it looks. If it looks 20 cm deep, aim 15 cm below it.', say: 'One strike was enough. The deeper the fish looks, the farther below it you have to aim.' },
        { id: 'above', ask: 'Find a place where the heron can aim straight at the fish it sees, and catches it.', hint: 'When does light come out of the water without bending?', say: 'From above it works. The closer the heron is to the place straight above the fish, the less the light bends to the side. Straight above, it doesn\u2019t bend at all.' }],
      height: w => w < 600 ? 300 : 390,
      describe: () => 'A heron on a floating log, a pond and a fish. The fish seems to be ' + Math.round(100 * seen()) + ' centimeters deep and ' + Math.round(100 * d()) + ' centimeters to the right of the heron. The heron aims ' + (lab.v.a ? Math.abs(lab.v.a) + ' centimeters ' + (lab.v.a > 0 ? 'below' : 'above') + ' the fish it sees' : 'at the fish it sees') + '.' + (open ? ' The fish really is ' + Math.round(100 * h()) + ' centimeters deep.' : ''),
      tick(dt) {
        if (t < 0) return false; const was = t; t += dt; if (was < .28 && t >= .28) { open = true; const m = miss(); hit = Math.abs(m) < .034; if (hit) { lab.hit('catch'); if (tries === 1 && i > 0) lab.hit('first'); if (lab.v.a === 0) lab.hit('above'); } lab.note(hit ? 'Caught.' : m < 0 ? 'Missed. The beak went above the fish. It is deeper than it looks.' : 'Missed. The beak went below the fish.', hit ? 'ok' : 'no'); }
        if (t > .85) { t = -1; return false; } return true;
      },
      grab(x, y, w, h0, r) { if (!P) return null; const q = Math.hypot(x - P.tx, y - P.ty), b = Math.hypot((x - P.X(xe() - .2)) * .8, y - P.Y(.24)); return q < 14 + r ? 'aim' : b < P.s * .19 + r * .5 ? 'heron' : null; },
      drag(q, x, y) {
        if (t >= 0 || hit) return; if (q === 'heron') { if (off === null) off = x - P.X(xe()); const v = U.lim(Math.round(P.V(x - off) * 100), 34, 132); if (v !== lab.v.x) lab.set('x', v, true); return; }
        if (off === null) off = y - P.ty; const v = U.lim(Math.round(((y - off - P.y0) / P.s - seen()) * 100), -20, 40); if (v !== lab.v.a) lab.set('a', v, true);
      },
      drop() { off = null; },
      draw(g, w, h0) {
        const sm = w < 600, W = sm ? 1.76 : 1.56, s = Math.min(w / W, h0 / 1.24), x0 = (w - W * s) / 2 + (sm ? .13 * s : 0), y0 = Math.round(s * .56 + (h0 - 1.24 * s) / 2), X = x => x0 + x * s, Y = y => y0 - y * s, V = x => (x - x0) / s, [fx, fh] = f(), E = [xe(), H], ap = seen(), T = [fx, -aim()], bed = Y(-DEEP); P = { s, X, Y, V, y0, tx: X(T[0]), ty: Y(T[1]) };
        g.fillStyle = D.fade(g, 0, 0, 0, y0, ['#03050b', '#0a1524']); g.fillRect(0, 0, w, y0);
        /* water, with light that falls in from above */
        g.fillStyle = D.fade(g, 0, y0, 0, h0, ['#1c6f9e', '#0d3f63', '#06223a']); g.fillRect(0, y0, w, h0 - y0); g.save(); g.beginPath(); g.rect(0, y0, w, h0 - y0); g.clip(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const a = w * (k + .3) / 7, b = w * (.035 + .02 * (k % 3)); g.beginPath(); g.moveTo(a, y0); g.lineTo(a + b, y0); g.lineTo(a + b * 1.7 - s * .16, h0); g.lineTo(a - s * .2, h0); g.fillStyle = D.fade(g, 0, y0, 0, h0, ['rgba(140,220,255,.12)', 'rgba(140,220,255,0)']); g.fill(); } g.globalCompositeOperation = 'source-over';
        g.beginPath(); g.moveTo(0, h0); for (let k = 0; k <= 40; k++) g.lineTo(w * k / 40, bed + Math.sin(k * .7) * 3 + Math.sin(k * .23) * 4); g.lineTo(w, h0); g.closePath(); g.fillStyle = D.fade(g, 0, bed, 0, h0, ['#6d6446', '#3a3424']); g.fill(); const q = L.rng(4); for (let k = 0; k < 9; k++) { const a = q() * w, n = 3 + Math.floor(q() * 3); for (let j = 0; j < n; j++) { g.beginPath(); g.moveTo(a + j * 4, bed + 5); g.quadraticCurveTo(a + j * 7 - 12, bed - s * .05, a + j * 9 - 10 + q() * 8, bed - s * (.05 + q() * .09)); g.strokeStyle = 'rgba(94,160,96,.6)'; g.lineWidth = 2; g.stroke(); } } g.restore();
        D.line(g, 0, y0, w, y0, 'rgba(190,232,255,.85)', 1.8);
        /* the fish as the heron sees it, the line of the beak, and after a strike the truth */
        fish(g, X(fx), Y(-ap), s * .15, { a: hit ? .35 : 1 }); if (!hit) { const over = Math.abs(d()) < .3; D.text(g, 'seen here', X(fx) + (sm ? over ? -s * .1 : -13 : s * .09), Y(-ap) - (sm && !over ? 19 : 0), { a: sm && over ? 'right' : 'left', s: 12.5, b: 600, c: '#fff', halo: '#0b3350' }); }
        const grow = t < 0 ? 0 : t < .28 ? t / .28 : Math.max(0, 1 - (t - .28) / .5), dir = Math.atan2(-(T[1] - H), T[0] - E[0]), full = (H + fh) / Math.max(.2, Math.sin(dir)) - .13, eh = [E[0] + Math.cos(dir) * full * grow, H - Math.sin(dir) * full * grow];
        if (!hit) { D.line(g, X(E[0]), Y(E[1]), P.tx, P.ty, 'rgba(255,255,255,.8)', 1.4, [6, 5]); D.ring(g, P.tx, P.ty, 8, '#fff', 1.8); D.line(g, P.tx - 13, P.ty, P.tx + 13, P.ty, '#fff', 1.4); D.line(g, P.tx, P.ty - 13, P.tx, P.ty + 13, '#fff', 1.4); }
        if (open && t < 0) { const m = E[0] + U.leave(d(), H, fh); U.ray(g, [[X(fx), Y(-fh)], [X(m), y0], [X(E[0]), Y(H)]], { c: [255, 214, 110], w: 2 }); U.tip(g, X(fx), Y(-fh), X(m), y0, '#ffe9b0', .55); U.tip(g, X(m), y0, X(E[0]), Y(H), '#ffe9b0', .4); D.line(g, X(m), y0, X(fx), Y(-ap), 'rgba(255,224,150,.8)', 1.3, [3, 5]); if (!hit) fish(g, X(fx), Y(-fh), s * .15, { line: '#ffd67a' }); D.text(g, hit ? 'it was here' : 'really here', X(fx) + (sm ? 0 : s * (hit ? .03 : .09)), Y(-fh) + (sm ? s * .04 + 12 : 0), { a: sm ? 'center' : 'left', s: 12.5, b: 600, c: '#ffdf9a', halo: '#0b3350' }); }
        const at = hit ? (t >= 0 ? [eh[0] + Math.cos(dir) * .13, eh[1] - Math.sin(dir) * .13] : [E[0] + Math.cos(dir) * .13, H - Math.sin(dir) * .13]) : null;
        /* the heron on its log */
        const bx = E[0] - .27, log = X(E[0] - .27); D.box(g, log - s * .19, y0 - s * .028, s * .36, s * .06, s * .03, D.fade(g, 0, y0 - s * .03, 0, y0 + s * .03, ['#9a7448', '#5c4226', '#38281a'])); [-.02, .03].forEach(k => D.path(g, [[X(bx + k), Y(.17)], [X(bx + k + .012), Y(.09)], [X(bx + k - .004), Y(.028)], [X(bx + k + .028), Y(.028)]], '#c79a52', Math.max(2, s * .009)));
        g.save(); g.translate(X(bx), Y(.215)); g.rotate(-.3); const bg = D.fade(g, 0, -s * .07, 0, s * .07, ['#b9c8dc', '#7f94b4', '#4d5f80']); g.beginPath(); g.ellipse(0, 0, s * .125, s * .062, 0, 0, TAU); g.fillStyle = bg; g.fill(); g.beginPath(); g.moveTo(-s * .06, -s * .035); g.quadraticCurveTo(-s * .17, s * .0, -s * .2, s * .075); g.quadraticCurveTo(-s * .1, s * .06, s * .02, s * .035); g.closePath(); g.fillStyle = '#5b6f92'; g.fill(); g.restore();
        const n0 = [bx + .1, .265], n3 = [eh[0] - Math.cos(dir) * .02, eh[1] + Math.sin(dir) * .01], bend = 1 - grow; g.beginPath(); g.moveTo(X(n0[0]), Y(n0[1])); g.bezierCurveTo(X(n0[0] + .17 * bend + grow * .1), Y(n0[1] + .03), X(n0[0] - .1 * bend + (n3[0] - n0[0]) * .6 * grow), Y(n0[1] + .13 * bend + (n3[1] - n0[1]) * .5 * grow + .03), X(n3[0]), Y(n3[1])); g.strokeStyle = '#a9bad2'; g.lineWidth = s * .032; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt';
        if (at) fish(g, X(at[0]), Y(at[1]), s * .15, { face: -1 }); g.save(); g.translate(X(eh[0]), Y(eh[1])); g.rotate(dir); g.beginPath(); g.moveTo(0, -s * .014); g.lineTo(s * .13, 0); g.lineTo(0, s * .013); g.closePath(); g.fillStyle = '#f2b84b'; g.fill(); D.dot(g, -s * .012, 0, s * .027, '#d5dfee'); g.beginPath(); g.moveTo(-s * .03, -s * .016); g.quadraticCurveTo(-s * .08, -s * .03, -s * .11, -s * .002); g.quadraticCurveTo(-s * .07, -s * .008, -s * .03, s * .002); g.fillStyle = '#39455f'; g.fill(); D.dot(g, 0, -s * .004, Math.max(1.6, s * .007), '#10131f'); g.restore();
        if (t < 0 && !hit) D.handle(g, X(bx), Y(.225), 'x', { r: sm ? 9 : 10 });
        D.text(g, 'air', w - 12, y0 - 13, { a: 'right', s: 13 }); D.text(g, 'water', w - 12, y0 + 15, { a: 'right', s: 13, c: '#cfeaff' });
      }
    };
  };

  /* ---------- a laser and a half-round block ----------
     The light hits the middle of the flat side. Through the round side it leaves along the radius, so it bends only once. */
  const BLOCK = { water: ['Water', N, [70, 160, 245]], plexi: ['Plexiglass', U.N.plexi, [160, 190, 225]], crown: ['Crown glass', U.N.crown, [110, 215, 180]], diamond: ['Diamond', U.N.diamond, [206, 226, 255]], x: ['Mystery block', U.N.flint, [186, 140, 255]] }, DOT = { water: '#5ab8ff', plexi: '#c9d2ea', crown: '#7df0b2', diamond: '#ffffff', x: '#c79bff' };
  U.BLOCK = BLOCK;
  const slope = (pts, m) => { const q = pts.filter(r => r.m === m && r.a > 0); return q.length < 2 ? null : q.reduce((s, r) => s + U.sin(r.a) * U.sin(r.b), 0) / q.reduce((s, r) => s + U.sin(r.b) ** 2, 0); };
  U.bendBook = {
    sines: false, slope, cols: [['Block', r => BLOCK[r.m][0].replace(' block', '')], ['In', r => r.a + '\u00b0'], ['Out', r => L.fix(r.b, 1) + '\u00b0'], ['sin in', r => L.fix(U.sin(r.a), 3)], ['sin out', r => L.fix(U.sin(r.b), 3)]],
    x: r => U.bendBook.sines ? U.sin(r.b) : r.b, y: r => U.bendBook.sines ? U.sin(r.a) : r.a, max: 14, same: (a, b) => a.m === b.m && a.a === b.a, title: 'Light into a block', color: r => D.c.ink === '#f3f3f8' ? DOT[r.m] : { plexi: '#8a93ad', diamond: '#444a63' }[r.m] || D.shade(DOT[r.m], -.35),
    axes: pts => U.bendBook.sines ? { xr: [0, .8], yr: [0, 1], xt: [0, .2, .4, .6, .8], yt: [0, .25, .5, .75, 1], fx: v => L.fix(v, 1), fy: v => L.fix(v, 2), xl: 'sine of the angle out', yl: 'sine of the angle in', left: 46, curves: Object.keys(BLOCK).map(m => [m, slope(pts, m)]).filter(q => q[1]).map(([, k]) => ({ f: x => k * x, from: 0, to: Math.min(.8, 1 / k), c: D.c.beam })) }
      : { xr: [0, 50], yr: [0, 90], xt: [0, 10, 20, 30, 40, 50], yt: [0, 30, 60, 90], xl: 'angle out (degrees)', yl: 'angle in (degrees)' },
    about: (f, pts) => !U.bendBook.sines ? '' : Object.keys(BLOCK).map(m => [m, slope(pts, m)]).filter(q => q[1]).map(([m, k]) => m === 'x' ? 'Mystery block: work out sin in \u00f7 sin out.' : BLOCK[m][0] + ': the slope is ' + L.fix(k, 2) + '.').join(' ')
  };
  L.sims.block = lab => {
    const book = L.notebook(lab, U.bendBook); let P = null; U.bendBook.sines = !!lab.memo.sines; const m = () => BLOCK[lab.v.m], a = () => lab.v.a, b = () => U.after(1, m()[1], a()), back = () => U.back(1, m()[1], a()), of = q => book.pts().filter(r => r.m === q), five = () => { const q = of('water'); return q.length >= 5 && q.some(r => r.a >= 70); };
    return {
      controls: [
        { k: 'm', type: 'pick', name: 'The block', def: 'water', options: [['water', 'Water'], ['plexi', 'Plexiglass'], ['crown', 'Crown glass'], ['diamond', 'Diamond'], ['x', 'Mystery']] },
        { k: 'a', name: 'Angle in', min: 0, max: 85, step: 1, jump: 5, def: 34, show: v => v + '\u00b0' },
        { k: 'rec', type: 'button', name: 'Record', main: true, press() { book.add({ m: lab.v.m, a: a(), b: +b().toFixed(1) }); lab.note('Recorded: ' + a() + '\u00b0 in, ' + L.fix(b(), 1) + '\u00b0 out.', 'ok'); if (five()) { lab.hit('five'); if (U.bendBook.sines) lab.hit('sines'); } } },
        { k: 'gr', type: 'button', name: 'Show sines', press() { U.bendBook.sines = !U.bendBook.sines; lab.memo.sines = U.bendBook.sines ? 1 : 0; lab.save(); label(); book.show(); if (U.bendBook.sines && five()) lab.hit('sines'); } },
        { k: 'n', name: '*n* of the mystery block', min: 1, max: 2.5, step: .01, jump: .01, def: 1, dec: 2, unit: '', typed: true }],
      change(k, hand) { if (k === 'm') { lab.enable('n', lab.v.m === 'x'); lab.note(''); } if (k === 'n' && hand) { const q = of('x').slice(-1)[0]; lab.memo.n = lab.v.n; lab.note(!q ? 'First measure the mystery block and press \u201cRecord\u201d.' : 'With *n* = ' + L.fix(lab.v.n, 2) + ', ' + q.a + '\u00b0 in would give ' + L.fix(U.after(1, lab.v.n, q.a) || 90, 1) + '\u00b0 out. You measured ' + L.fix(q.b, 1) + '\u00b0.', ''); } },
      start() { lab.enable('n', false); label(); book.show(); },
      meters: [{ name: 'Angle in', val: () => a() + '\u00b0' }, { name: 'Angle out', val: () => L.fix(b(), 1) + '\u00b0' }, { name: 'Bounces back', val: () => L.fix(100 * back(), back() < .1 ? 1 : 0) + '%' }],
      tasks: [
        { id: 'straight', ask: 'Let the light come straight down on the water. Which way does it go?', when: () => a() === 0, say: 'It goes straight on. Light that comes in along the normal doesn\u2019t bend.' },
        { id: 'five', ask: 'Take water. Record five different angles, and go up to 70\u00b0 or more.', count: () => of('water').length + ' of 5', hint: 'Set the angle, press \u201cRecord\u201d, then take the next angle.', say: 'The angle in the water is always smaller, so the light bends toward the normal. The points in your graph make a curve.' },
        { id: 'sines', ask: 'Press \u201cShow sines\u201d. The graph then takes the sine of each angle, like the key sin on a calculator. What do the points do?', say: 'Now they lie on a straight line. For water, sin in \u00f7 sin out is always 1.33. This number is the index of refraction *n*.' },
        { id: 'mystery', ask: 'What is *n* of the mystery block? Record two angles. Divide sin in by sin out, and set your result with the last slider.', count: () => Math.min(2, of('x').length) + ' of 2', hint: 'The table below the graph gives you both sines.', when: () => lab.v.m === 'x' && of('x').length >= 2 && Math.abs(lab.v.n - U.N.flint) < .021, hold: 1, say: 'It is 1.66, so this is flint glass. A few angles were enough to find out what the block is made of.' }],
      height: w => w < 600 ? 330 : 390, extra: side => book.extra(side),
      describe: () => 'A laser shines from the upper left on the flat side of a half-round block of ' + m()[0].toLowerCase() + '. The light comes in at ' + a() + ' degrees from the normal and goes on in the block at ' + L.fix(b(), 1) + ' degrees. ' + L.fix(100 * back(), 1) + ' percent of it bounces back.',
      grab: (x, y, w, h, r) => P && y < P.cy + 10 && Math.hypot(x - P.lx, y - P.ly) < 34 + r ? 'laser' : null,
      drag(q, x, y) { const v = U.lim(Math.round(Math.atan2(P.cx - x, P.cy - y) * 180 / Math.PI), 0, 85); if (v !== a()) lab.set('a', v, true); },
      draw(g, w, h) {
        const sm = w < 600, R = Math.min(w / 2 - 40, (h - 52) / 2), cx = Math.round(w / 2 - (sm ? 0 : 70)), cy = Math.round(h / 2), rb = R * .84, A = a() * Math.PI / 180, B = b() * Math.PI / 180, [name, n, c] = m(), pt = (q, r) => [cx + Math.sin(q) * r, cy - Math.cos(q) * r], red = [255, 58, 66]; P = { cx, cy, lx: pt(-A, R - 22)[0], ly: pt(-A, R - 22)[1] };
        /* the block */
        U.glass(g, q => { q.beginPath(); q.moveTo(cx - rb, cy); q.lineTo(cx + rb, cy); q.arc(cx, cy, rb, 0, Math.PI); q.closePath(); }, c, cx - rb, cy, cx + rb * .5, cy + rb); D.text(g, name === 'Mystery block' ? '?' : name.toLowerCase(), cx - rb * .44, cy + rb * .4, { a: 'center', s: 13.5, b: 600, c: U.css(c.map(v => v + (255 - v) * .55)), max: rb * .72 }); D.text(g, 'air', cx + (sm ? R * .74 : R * .8), cy - 14, { a: 'center', s: 13.5, b: 600 });
        U.round(g, cx, cy, R);
        /* the light: what bounces back, what goes in, and where it would go without the block */
        const t0 = pt(-A, R - 46); D.line(g, cx, cy, ...pt(Math.PI - A, R), 'rgba(255,140,146,.55)', 1.2, [3, 6]); U.ray(g, [t0, [cx, cy]], { c: red, w: 2.6 }); U.ray(g, [[cx, cy], pt(A, R)], { c: red, w: 2.4, a: U.seen(back()) }); U.ray(g, [[cx, cy], pt(Math.PI - B, R)], { c: red, w: 2.6, a: U.seen(1 - back()) });
        g.globalCompositeOperation = 'lighter'; D.glow(g, cx, cy, 18, [255, 100, 100], .8); D.glow(g, ...pt(Math.PI - B, R), 22, [255, 80, 80], .9 * U.seen(1 - back())); D.glow(g, ...pt(A, R), 22, [255, 80, 80], .9 * U.seen(back())); g.globalCompositeOperation = 'source-over'; U.tip(g, ...t0, cx, cy, '#ffc9cc', .5); U.tip(g, cx, cy, ...pt(Math.PI - B, R), '#ffc9cc', .62);
        const tag = (small, r, q0, q1, c, s, x, y) => { U.arc(g, cx, cy, r, q0, q1, c, small ? '' : s, { out: 21 }); if (small) D.text(g, s, x, y, { a: 'right', s: 13.5, b: 700, c, halo: '#000' }); }; if (a() > 3) tag(a() < 24, R * .36, -Math.PI / 2 - A, -Math.PI / 2, D.c.beam, a() + '\u00b0', cx - Math.tan(A) * R * .46 - 12, cy - R * .46); if (b() > 2) tag(b() < 33, R * .42, Math.PI / 2 - B, Math.PI / 2, D.c.gold, L.fix(b(), 1) + '\u00b0', cx - 8, cy + R * .47);
        U.laser(g, ...t0, Math.PI / 2 - A, { l: 46 }); D.handle(g, ...pt(-A, R - 2), 'xy', { r: sm ? 10 : 11 });
        const x = cx + R + 44; if (!sm && w - x > 110) U.fast(g, x, cy, name.toLowerCase(), name === 'Mystery block' ? 0 : n);
      }
    };
    function label() { const q = lab.ctl.gr; if (q) q.b.textContent = U.bendBook.sines ? 'Show angles' : 'Show sines'; }
  };

  /* a straw in a glass that you can fill: the part under water seems to be only 1/n as deep */
  const straw = host => {
    let v = 60; const f = L.figure(host, { dark: true, height: w => w < 480 ? 210 : 240, label: 'A straight straw stands in a glass. The part under water looks lifted, so the straw seems to be broken at the surface.', draw(g, w, h) {
      const s = h / 240, cx = w / 2, x0 = cx - 62 * s, x1 = cx + 62 * s, y0 = 44 * s, y1 = 218 * s, top = [cx + 96 * s, 10 * s], end = [cx - 40 * s, y1 - 6 * s], ys = y1 - (y1 - y0) * .9 * v / 100, k = (end[0] - top[0]) / (end[1] - top[1]), X = y => top[0] + (y - top[1]) * k, cut = Math.min(end[1], ys), pipe = (a, b, o) => { D.line(g, ...a, ...b, o.b, 9 * s); D.line(g, ...a, ...b, o.a, 5 * s); };
      if (v) { g.fillStyle = D.fade(g, 0, ys, 0, y1, ['rgba(60,150,220,.5)', 'rgba(20,70,130,.62)']); g.fillRect(x0, ys, x1 - x0, y1 - ys); }
      if (cut < end[1]) { g.save(); g.globalAlpha = .5; D.line(g, X(cut), cut, ...end, '#cfd6ea', 1.4, [4, 4]); g.restore(); pipe([X(cut), cut], [end[0], cut + (end[1] - cut) / N], { a: '#ff9a86', b: '#a8443a' }); }
      pipe(top, [X(cut), cut], { a: '#ffb3a2', b: '#c2503f' }); if (v) { g.beginPath(); g.ellipse(cx, ys, 62 * s, 7 * s, 0, 0, TAU); g.fillStyle = 'rgba(150,215,255,.22)'; g.fill(); g.strokeStyle = 'rgba(200,236,255,.8)'; g.lineWidth = 1.4; g.stroke(); }
      D.path(g, [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], 'rgba(210,222,250,.8)', 2.4); g.beginPath(); g.ellipse(cx, y0, 62 * s, 7 * s, 0, 0, TAU); g.strokeStyle = 'rgba(210,222,250,.7)'; g.lineWidth = 1.6; g.stroke();
      if (v > 12) { D.text(g, 'where the straw is', x0 - 12, end[1] - 4, { s: 12.5, a: 'right', max: x0 - 18 }); D.line(g, x0 - 8, end[1] - 4, end[0] - 5, end[1] - 2, 'rgba(180,188,215,.6)', 1); D.text(g, 'where you see it', x1 + 12, cut + (end[1] - cut) * .5, { s: 12.5, max: w - x1 - 16 }); D.line(g, x1 + 8, cut + (end[1] - cut) * .5, X(cut) + (end[0] - X(cut)) * .5 + 7, cut + (end[1] - cut) * .5 / N + 2, 'rgba(180,188,215,.6)', 1); }
    } });
    const out = el('output', {}), r = el('input', { type: 'range', min: 0, max: 100, step: 2, value: v, 'aria-label': 'Fill the glass', oninput: () => { v = +r.value; put(); } }), put = () => { r.style.setProperty('--at', v + '%'); f.view.paint(); const s = v ? 'glass ' + v + '% full' : 'empty glass'; out.textContent = s; r.setAttribute('aria-valuetext', s); }; host.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  /* A toy cart rolls from the floor onto a carpet, seen from above. Each wheel turns at the speed of its own ground, so the cart turns while only one wheel is on the carpet. */
  const TRACK = (() => { const b = 34, v1 = 1, v2 = .62, p = []; let x = -112, y = -84, a = 52 * Math.PI / 180; /* a: from the normal, which points down */ for (let i = 0; i < 420; i++) { const w = j => [x + j * Math.cos(a) * b / 2, y - j * Math.sin(a) * b / 2], q = [w(1), w(-1)], [r, l] = q.map(k => k[1] > 0 ? v2 : v1); p.push([x, y, a]); const v = (l + r) / 2; x += Math.sin(a) * v; y += Math.cos(a) * v; a += (l - r) / b; } return p; })(); /* the result is sin a (carpet) : sin a (floor) = v2 : v1, exactly Snell's law */
  const cart = host => L.figure(host, { dark: true, height: w => w < 480 ? 230 : 246, label: 'A toy cart rolls at an angle from a smooth floor onto a carpet. The wheel that reaches the carpet first gets slower first, so the cart turns toward the normal.', cap: 'A toy cart from above, drawn at equal times. Wheels on the carpet are slower. While only one wheel is on the carpet, the cart turns.', draw(g, w, h) {
    const cy = Math.round(h * .46), s = h / 230, cx = w / 2 - 6 * s, pts = TRACK.filter(p => p[1] < 112), X = p => cx + p[0] * s, Y = p => cy + p[1] * s, on = pts[133]; g.fillStyle = D.fade(g, 0, cy, 0, h, ['#3b2d50', '#251c36']); g.fillRect(0, cy, w, h - cy); const q = L.rng(3); g.strokeStyle = 'rgba(190,160,230,.2)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < w * .8; i++) { const x = q() * w, y = cy + 3 + q() * (h - cy); g.moveTo(x, y); g.lineTo(x + 2, y - 3); } g.stroke(); D.line(g, 0, cy, w, cy, '#8f7bb0', 1.6);
    D.line(g, X(on), cy - 78 * s, X(on), h - 10, 'rgba(255,255,255,.4)', 1.2, [6, 5]); D.text(g, 'normal', X(on) + 8, cy - 70 * s, { s: 12.5 }); D.text(g, 'smooth floor: fast', w - 12, cy - 14, { s: 13, a: 'right' }); D.text(g, 'carpet: slow', w - 12, cy + 16, { s: 13, a: 'right', c: '#d5c4f0' });
    D.path(g, pts.map(p => [X(p), Y(p)]), 'rgba(255,207,107,.55)', 1.5); for (let i = 1; i < pts.length; i += 44) { const p = pts[i]; g.save(); g.translate(X(p), Y(p)); g.rotate(-p[2]); g.scale(s, s); D.line(g, -17, 0, 17, 0, '#8d92aa', 2.2); g.beginPath(); g.moveTo(-7, -10); g.lineTo(7, -10); g.lineTo(7, 5); g.lineTo(0, 12); g.lineTo(-7, 5); g.closePath(); g.fillStyle = D.fade(g, -7, 0, 7, 0, ['#ffd98a', '#d8922e']); g.fill(); [-17, 17].forEach(k => { const deep = p[1] - Math.sin(p[2]) * k > 0; D.box(g, k - 3, -6, 6, 12, 2, deep ? '#b48bf0' : '#e8eaf4'); }); g.restore(); }
  } });

  /* three ways a ray could go from glass into air, for a question */
  const ways = L.pic(w => w < 420 ? 140 : 160, (g, w, h) => { const n = w / 3, cy = h * .56, l = Math.min(n * .52, h * .42), a = 32 * Math.PI / 180; [['A', 20], ['B', 32], ['C', 54]].forEach(([s, q], i) => { const cx = n * (i + .5), b = q * Math.PI / 180; g.fillStyle = D.fade(g, 0, cy, 0, h, ['rgba(120,215,185,.34)', 'rgba(120,215,185,.12)']); g.fillRect(n * i + 6, cy, n - 12, h - cy); D.line(g, n * i + 6, cy, n * (i + 1) - 6, cy, 'rgba(190,240,225,.9)', 1.6); D.line(g, cx, cy - l, cx, h - 4, 'rgba(255,255,255,.45)', 1.1, [5, 4]); const p = [cx - Math.sin(a) * l * .96, cy + Math.cos(a) * l * .96], e = [cx + Math.sin(b) * l, cy - Math.cos(b) * l]; U.ray(g, [p, [cx, cy], e], { c: [255, 80, 80] }); U.tip(g, ...p, cx, cy, '#ffc9cc', .55, 8); U.tip(g, cx, cy, ...e, '#ffc9cc', .65, 8); D.text(g, s, n * i + 16, 15, { s: 15, b: 700, c: '#fff' }); D.text(g, 'air', n * (i + 1) - 10, cy - 12, { s: 12.5, a: 'right' }); D.text(g, 'glass', n * (i + 1) - 10, cy + 14, { s: 12.5, a: 'right', c: '#c8f3e4' }); }); }, 'Light goes from glass up into air. In A it turns toward the normal, in B it goes straight on, in C it turns away from the normal.');

  const CLEAR = [['A clear plastic', 1.34, 1.7], ['The glass of a lens', 1.46, 1.9], ['A clear liquid', 1.34, 1.64], ['A clear crystal', 1.4, 1.95]]; /* with the range of n that such materials really have */
  L.stop({
    id: 'bend', n: 3, title: 'The broken straw', why: 'Why does a straight straw look broken in a glass of water?', secs: ['25.3'], min: 30,
    gist: 'Light is slower in water and glass than in air. When it enters at an angle, it turns toward the normal, and the index of refraction tells you how much.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A ray of light hits a flat mirror at 35\u00b0 from the normal. How big is the angle between the ray that comes in and the ray that goes out?', ans: 70, abs: .5, unit: '\u00b0', traps: [[35, 'That is only the angle in. The angle out lies on the other side of the normal. Add it.'], [55, 'That is the angle between the ray and the surface of the mirror.']], hint: 'The light leaves at the same angle, on the other side of the normal.', steps: ['35\u00b0 + 35\u00b0 = 70\u00b0'] } },

      { t: 'guess', ask: 'A heron stands over a pond and sees a fish. Its beak goes down in a straight line. To catch the fish, where must the heron aim?', a: 1, options: [
        { t: 'Straight at the fish it sees', say: 'Then the beak goes over the back of the fish. The fish is deeper than it looks.' },
        { t: 'Below the fish it sees', say: 'Yes. The fish is deeper than it looks. Herons learn this when they are young.' },
        { t: 'Above the fish it sees', say: 'That misses by even more. The fish is not higher than it looks, but deeper.' }] },

      { t: 'lab', sim: 'pond', title: 'Help the heron', intro: 'The heron sees the fish, but not exactly where it is. Drag the target to aim, then strike. You can also drag the heron.', nav: 'Heron' },

      { t: 'text', title: 'Where is the fish?', verdict: true, body: [
        '<p>Light from the fish changes its direction when it comes out of the water. The eye can\u2019t know that. It looks straight back along the light that arrives, so it sees the fish too high.</p><p>This change of direction is called <b>refraction</b>. It also lifts the bottom of a pool, and it breaks a straw. Fill the glass:</p>', straw] },

      { t: 'lab', sim: 'block', title: 'How much does light bend?', intro: 'A laser shines on a half-round block. Drag the laser. The angles are measured from the normal, the dashed line. Record what you find.', nav: 'Laser and block' },

      { t: 'text', title: 'Why light bends', body: [
        '<p>Light is slower in water and in glass than in air. The <b>index of refraction</b> *n* says how many times slower than in empty space.</p><div class="eq">*n* = ' + F('*c*', '*v*') + ' <small>*c* is the speed of light in empty space, *v* the speed in the material.</small></div><p>A toy cart shows why slower means bending:</p>', cart,
        '<p>Light does the same. Where it gets slower it turns toward the normal. Where it gets faster it turns away from it.</p><div class="eq">*n*_{1} sin *\u03b8*_{1} = *n*_{2} sin *\u03b8*_{2} <small>Snell\u2019s law. Side 1 is where the light comes from, side 2 is where it goes.</small></div><p>Your calculator does the sines. Set it to degrees and try sin 60: it must show 0.866. The key sin^{\u22121} goes back from the sine to the angle.</p>'] },

      { t: 'example', title: 'Light in a window', ask: 'Light from a street lamp hits a window at 40.0\u00b0 from the normal. The window is made of crown glass, *n* = 1.52. At which angle does the light go on in the glass?', steps: [
        ['Side 1 is air, side 2 is glass. In the glass, light is slower, so it turns toward the normal. The answer must be smaller than 40.0\u00b0.', '*n*_{1} = 1.00, *n*_{2} = 1.52'],
        ['Take the sine of the angle in the air.', 'sin 40.0\u00b0 = 0.643'],
        ['Solve Snell\u2019s law for the sine on side 2.', 'sin *\u03b8*_{2} = ' + F('1.00 \u00d7 0.643', '1.52') + ' = 0.423'],
        ['Go back to the angle with the key sin^{\u22121}.', '*\u03b8*_{2} = 25.0\u00b0']] },

      { t: 'faded', title: 'Up from the water', ask: 'Now the other way around. A diver shines a lamp up at the surface. In the water (*n* = 1.33) the light makes an angle of 30.0\u00b0 with the normal.', lines: [
        { line: 'sin 30.0\u00b0 is:', ans: .5, unit: '', abs: .004, traps: [[-.988, 'Your calculator is set to radians. Set it to degrees.']], hint: 'Type 30, then press sin. The calculator must be set to degrees.', steps: ['sin 30.0\u00b0 = 0.500'] },
        { line: 'The sine of the angle in the air is:', ans: .665, unit: '', traps: [[.376, 'You divided by 1.33. Side 1 is the water now, so 1.33 stands on top.'], [.5, 'Then the light would not bend at all. Multiply by *n* of the water.']], hint: 'sin *\u03b8*_{2} = *n*_{1} sin *\u03b8*_{1} \u00f7 *n*_{2}. Side 1 is the water, side 2 is the air.', steps: ['sin *\u03b8*_{2} = 1.33 \u00d7 0.500 \u00f7 1.00 = 0.665'] },
        { line: 'So the angle in the air is:', ans: U.asin(.665), unit: '\u00b0', traps: [[39.9, 'You multiplied the angle itself by 1.33. Snell\u2019s law works with sines.'], [22.1, 'That would be right for light that goes into the water. Here it comes out.']], hint: 'Use the key sin^{\u22121} with your last result.', steps: ['*\u03b8*_{2} = 41.7\u00b0'], say: 'Right. The light gets faster in the air, so it turns away from the normal.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          if (r() < .6) { const [what, lo, hi] = r.pick(CLEAR), n = r.step(lo, hi, .01), v = U.c / n; return { ask: what + ' has *n* = ' + L.fix(n, 2) + '. How fast is light in it, in m/s?', ans: v, sci: true, unit: 'm/s', traps: [[U.c * n, 'You multiplied. Then light would be faster than in empty space, and nothing is.'], [U.c, 'That is the speed in empty space. In a material light is slower.']], hint: 'Light is *n* times slower than in empty space. Divide *c* by *n*.', steps: ['*v* = *c* \u00f7 *n*', '*v* = (3.00 \u00d7 10^{8} m/s) \u00f7 ' + L.fix(n, 2) + ' = ' + L.sci(v) + ' m/s'] }; }
          const v = r.step(1.5, 2.3, .02) * 1e8, n = U.c / v; return { ask: 'In a clear material, light moves at ' + L.sci(v) + ' m/s. What is its index of refraction?', ans: n, unit: '', traps: [[1 / n, 'Upside down. The index is never smaller than 1.']], hint: 'How many times faster is light in empty space? Divide *c* by *v*.', steps: ['*n* = *c* \u00f7 *v*', '*n* = (3.00 \u00d7 10^{8}) \u00f7 (' + L.sci(v) + ') = ' + L.fix(n, 2)] };
        }
        const [what, n] = r.pick([['water', 1.33], ['ice', 1.31], ['plexiglass', 1.51], ['crown glass', 1.52], ['flint glass', 1.66], ['diamond', 2.42]]), a = r.step(42, 74, 1), sa = U.sin(a), b = U.asin(sa / n), out = U.mid(sa / n, 3, x => L.fix(U.asin(x), 1)), sin = U.mid(sa, 3, x => L.fix(x / n, U.places(out)));
        if (k % 3 === 1) return { ask: 'Light goes from air into ' + what + ' (*n* = ' + L.fix(n, 2) + '). In the air the angle from the normal is ' + a + '.0\u00b0. What is the angle in the ' + what + '?', ans: b, unit: '\u00b0', traps: [[a / n, 'You divided the angle itself by *n*. Snell\u2019s law works with sines: first the sine, then divide, then sin^{\u22121}.'], [sa / n, 'That is the sine of the angle. Use the key sin^{\u22121} to get the angle.'], [n * sa < 1 ? U.asin(n * sa) : null, 'You multiplied by *n*. Light gets slower here, so the angle gets smaller. Divide the sine by *n*.']], hint: 'sin ' + a + '\u00b0 = ' + sin + '. Divide it by *n*, then use the key sin^{\u22121}.', steps: ['sin *\u03b8*_{2} = ' + sin + ' \u00f7 ' + L.fix(n, 2) + ' = ' + out, '*\u03b8*_{2} = ' + L.fix(b, 1) + '\u00b0'] };
        const n2 = r.step(1.3, 1.9, .02), b2 = +U.asin(sa / n2).toFixed(1), got = sa / U.sin(b2), two = [3, 4, 5, 6].map(d => [L.fix(sa, d), L.fix(U.sin(b2), d)]).find(q => L.fix(q[0] / q[1], 2) === L.fix(got, 2)); return { ask: 'You shine a laser from air into a clear block. In the air the angle from the normal is ' + a + '.0\u00b0, in the block it is ' + L.fix(b2, 1) + '\u00b0. What is *n* of the block?', ans: got, unit: '', traps: [[a / b2, 'You divided the angles. Divide their sines.'], [1 / got, 'Upside down. Light is slower in the block, so *n* is bigger than 1.']], hint: 'sin ' + a + '\u00b0 = ' + two[0] + ' and sin ' + L.fix(b2, 1) + '\u00b0 = ' + two[1] + '. The index is sin in \u00f7 sin out.', steps: ['*n* = sin *\u03b8*_{1} \u00f7 sin *\u03b8*_{2}', '*n* = ' + two[0] + ' \u00f7 ' + two[1] + ' = ' + L.fix(got, 2)] };
      } },

      { t: 'check', qs: [
        { ask: 'Light goes from glass up into the air. Which picture is right?', pic: ways, a: 2, fixed: true, options: [['A', 'Light turns toward the normal where it gets slower. In the air, does it get slower or faster?'], ['B', 'It goes straight on only if it comes in along the normal, or if both sides have the same *n*.'], ['C', 'Right. Light is faster in the air, so it turns away from the normal.']] },
        { ask: 'At noon near the equator, sunlight falls on a lake from straight above. What happens to the light in the water?', a: 1, options: [['It gets slower and turns to the side.', 'Light turns only if one side of the beam gets slower before the other side. Does that happen when it comes in from straight above?'], ['It gets slower, but it goes straight on.', 'Right. Both sides of the beam get slower at the same moment, so it does not turn.'], ['Nothing changes. It only bends at an angle.', 'It is true that it doesn\u2019t bend. But light is slower in water, no matter how it comes in.']] },
        { ask: 'A glass rod has *n* = 1.47. You put it into oil that also has *n* = 1.47. What do you see?', a: 2, options: [['The rod looks broken at the surface of the oil.', 'It would, if light changed its speed between the oil and the glass. Compare the two numbers.'], ['The rod looks bigger.', 'Things look bigger when light bends on its way out. Compare the two numbers. Does it bend at the rod?'], ['The part of the rod in the oil is gone.', 'Right. Light passes from the oil into the glass without bending and without bouncing back. You see nothing of the rod.']] },
        { ask: 'You look straight down into a pool. The water is 2.0 m deep. How deep does it look?', a: 0, options: [['About 1.5 m', 'Right. From straight above, water looks about 1.33 times less deep than it is: 2.0 m \u00f7 1.33 = 1.5 m.'], ['About 2.7 m', 'You multiplied by 1.33. Does water look deeper than it is, or less deep?'], ['Exactly 2.0 m', 'Each of your two eyes looks down at a small angle, so the light to it bends a little. That is enough to lift the bottom.']] }] },

      { t: 'book', secs: ['25.3'], look: ['The table with the index of refraction of many materials. Which gas, which liquid and which solid bend light the most?', 'The drawings of light that gets slower and of light that gets faster. Which one turns toward the normal?'], q: { ask: 'For water the table gives *n* = 1.333. How fast is light in water, in m/s?', ans: U.c / 1.333, sci: true, unit: 'm/s', traps: [[U.c * 1.333, 'You multiplied. Light is slower in water, not faster.']], hint: 'The definition of the index of refraction, turned around: *v* = *c* \u00f7 *n*.', steps: ['*v* = *c* \u00f7 *n*', '*v* = (3.00 \u00d7 10^{8} m/s) \u00f7 1.333 = 2.25 \u00d7 10^{8} m/s'], say: 'Right. That is three quarters of the speed in empty space.' } },

      { t: 'tell', ask: 'A child asks you: \u201cWhy is my straw broken in the water?\u201d What do you say?', model: 'The straw is straight, but the light from it isn\u2019t. Light is slower in water than in air. When it comes out of the water at an angle, it changes its direction. Our eyes don\u2019t know that. They look straight back along the light, so we see the part under water higher than it is. That is why the straw seems to have a break right at the surface.', points: ['Light has different speeds in water and in air.', 'At the surface it changes its direction.', 'The eye looks straight back, so it sees the part under water in the wrong place.'] }
    ]
  });
})();
