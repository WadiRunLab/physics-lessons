/* The finale. A rope that has to catch a fall: soft enough for the body, stiff enough to stop in time. Then a van on an icy hill, and looking back. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c5, G = U.G, F = L.frac, TAU = D.TAU;
  const FALL = 4, ROOM = 2, LIMIT = 8000; /* the dummy falls 4 m until the rope is tight, 2 m below that comes the ground; 8,000 N is the limit in the U.S. safety rules for people who work at heights */
  const largest = (m, k) => { const w = m * G; return w + Math.sqrt(w * w + 2 * k * w * FALL); }; /* from mg(h + x) = kx^2/2 with F = kx */
  const ROPES = [[200, 'bungee cord', 'bungee'], [2500, 'climbing rope', 'climbing'], [10000, 'static rope', 'static'], [300000, 'steel cable', 'steel']];

  L.sims.rope = lab => {
    const M = lab.memo, m = () => M.m || 75, W = () => m() * G, want = () => 2 * W() * (FALL + ROOM) / ROOM, top = () => largest(m(), lab.v.k), xm = () => top() / lab.v.k, lands = () => xm() > ROOM + .03, near = (a, b) => Math.abs(a - b) <= .013 * b, digits = q => Math.abs(q - LIMIT) < 90 ? 4 : 3; /* close to the limit every newton counts */ let st = 'up', y = 0, v = 0, t = 0, low = 0, after = 0, best = 0;
    const back = () => { st = 'up'; y = v = t = low = after = 0; }, runs = () => M.runs = M.runs || [];
    const done = () => {
      const x = xm(), P = top(), k = lab.v.k, over = P > LIMIT * 1.0001; best = lands() ? k * ROOM : P; if (!lands()) { runs().push([k, +x.toFixed(3), Math.round(P)]); while (runs().length > 4) runs().shift(); lab.save(); }
      lab.note(lands() ? 'Too soft. The rope would have to stretch by ' + L.fix(x, 2) + ' m, but the ground comes after 2.00 m. The mat caught the dummy.' : 'Largest force: ' + L.num(P, digits(P)) + ' N. The rope stretched by ' + L.num(x) + ' m. ' + (over ? 'That is too much for a body. The limit is 8,000 N.' : P > 6000 ? 'That is a hard stop, but within the limit of 8,000 N.' : 'That is a soft catch.'), over || lands() ? 'no' : 'ok');
      if (!lands() && Math.abs(x - ROOM) <= .0251) { M.k = k; lab.hit('stiff'); } if (k > 285000) lab.hit('cable'); if (!lands() && P <= LIMIT * 1.0001 && P >= 7700) { M.kmax = k; lab.hit('limit'); }
    };
    const check = () => {
      const s = lab.v.said, w = W(), T = M.t; if (T.force) { lab.note('You already have it: ' + L.num(want()) + ' N.', 'ok'); return; } if (!(s > 0)) { lab.note('Work it out first and type your force.', 'no'); return; } if (near(s, want())) { lab.note(''); lab.hit('force'); return; }
      lab.note(near(s, want() / 2) ? 'That is the average force. The largest force is twice as big, because the pull of the rope grows evenly from zero.' : near(s, 2 * w * FALL / ROOM) ? 'The dummy also comes down while the rope stretches. Take the whole distance, *h* + *x* = 6.00 m.' : near(s, w * FALL / ROOM) ? 'Take the whole distance, *h* + *x*, and mind the 2 in front.' : near(s, w) ? 'That is only the weight. The rope also has to take up the energy of the fall.' : near(s, want() / G) ? 'You used the mass. Take the weight, *mg*, in newtons.' : near(s, 2 * w * (FALL + ROOM)) ? 'Now divide by the stretch *x*.' : 'Not yet. Put your numbers into *F* = 2*mg*(*h* + *x*)/*x*, with *h* = 4.00 m and *x* = 2.00 m.', 'no');
    };
    return {
      controls: [
        { k: 'said', name: 'Your largest force', min: 0, max: 60000, step: 10, jump: 100, def: 0, unit: 'N', dec: 0, typed: true }, { k: 'k', name: 'Stiffness *k* of the rope', min: 200, max: 300000, log: true, def: 15000, unit: 'N/m', dec: 0, typed: true },
        { k: 'chk', type: 'button', name: 'Check my force', press: check }, { k: 'go', type: 'button', name: 'Let it fall', main: true, press() { back(); lab.note(''); st = 'fall'; } }],
      change(k) { if (k === 'k') { back(); lab.note(''); } },
      meters: [{ name: 'Mass of the dummy', val: () => m() + '.0\u00a0kg' }, { name: 'Stretch', val: () => L.fix(st === 'up' ? 0 : Math.max(0, low), 2) + '\u00a0m' }, { name: 'Largest force', val: () => st === 'up' || !low ? '\u2013' : st === 'mat' ? 'on the mat' : L.num(low * lab.v.k, digits(low * lab.v.k)) + '\u00a0N' }],
      tasks: [
        { id: 'force', ask: 'The rope should stop the dummy after stretching by exactly 2.00 m. How big is the largest force then? Work it out, type it in and check it.', hint: () => 'The weight is ' + m() + '.0 \u00d7 9.80 = ' + U.exact(W()) + ' N. Then *F* = 2 \u00d7 ' + U.exact(W()) + ' \u00d7 (4.00 + 2.00) / 2.00.', say: () => L.num(want()) + ' N, six times the weight of the dummy. That is well below the limit of 8,000 N.' },
        { id: 'stiff', ask: 'Which stiffness *k* does this rope need? Work it out, set it, and let the dummy fall.', hint: 'Hooke\u2019s law says *F* = *kx*. You know the largest force, and the stretch is 2.00 m.', say: () => 'It stops just above the ground, with *k* = ' + L.num(M.k || want() / 2) + ' N/m. That is about as soft as 10 m of a real climbing rope.' },
        { id: 'cable', ask: 'Now a steel cable instead, with *k* = 300,000 N/m. What does the dummy feel?', say: () => L.num(largest(m(), 300000)) + ' N, about ' + (m() > 80 ? 'six' : 'five') + ' times the limit. The cable stretches by only ' + Math.round(100 * largest(m(), 300000) / 300000) + ' cm, so the fall stops much too suddenly.' },
        { id: 'limit', ask: 'Find the stiffest rope that still keeps the force at 8,000 N or less. Come within 300 N of the limit.', hint: 'The force must be between 7,700 N and 8,000 N. Try values between 5,000 and 12,000 N/m.', say: () => 'About ' + L.num(M.kmax || 9000, 2) + ' N/m. A stiffer rope hurts the climber, and one below about ' + L.num(want() / 2, 2) + ' N/m lets them hit the ground. A good rope lies in between.' }],
      height: w => w < 600 ? 360 : 400, start() { if (!M.m) { M.m = [62, 65, 68, 72, 75, 78, 82, 85, 88][Math.floor(lab.rnd() * 9)]; lab.save(); } },
      describe: () => 'A test tower. A dummy of ' + m() + ' kilograms falls 4 meters until its rope is tight. The ground is 2 meters lower. The rope has a stiffness of ' + L.fix(lab.v.k, 0) + ' newtons per meter. ' + (st === 'up' ? 'The dummy hangs at the top.' : low ? 'The rope stretched by ' + L.fix(low, 2) + ' meters.' : 'The dummy falls.'),
      tick(dt) {
        if (st === 'up' || st === 'rest' || st === 'mat') return false; let T = dt / 2; const n = Math.max(1, Math.ceil(T / .0004)), q = T / n; for (let i = 0; i < n; i++) {
          const s = y - FALL, a = G - (s > 0 ? lab.v.k * s / m() : 0) - (after ? v * (s > 0 ? 3.2 : .4) : 0); v += a * q; y += v * q; t += q; if (after && s > 0 && y <= FALL && v < 0) v *= .3; /* a real rope swallows most of the swing back */ if (s > 0 && !after) low = Math.max(low, Math.min(xm(), s)); if (!after && s > 0 && y - FALL >= ROOM + .03) { st = 'mat'; y = FALL + ROOM + .03; low = ROOM; done(); return false; }
          if (!after && s > 0 && v <= 0) { low = xm(); after = 1e-6; done(); } if (after) after += q; } if (after > 3.4) { st = 'rest'; } return st !== 'rest';
      },
      draw(g, w, h) {
        const sm = w < 600, tw = sm ? w * .43 : w * .4, bh = 46, H = h - bh, S = (H - 46) / 7.65, x = tw * (sm ? .62 : .56), y0 = 38, Y = q => y0 + q * S, hot = lab.v.k * Math.max(0, y - FALL) > LIMIT; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0a1024', '#1a2140']); g.fillRect(0, 0, w, h); D.stars(g, tw, H * .6, sm ? 16 : 34, 'rope');
        /* the tower, with marks for the distances */
        const px = sm ? 20 : 40; for (let i = 0; i < 8; i++) { D.line(g, px - 8, Y(i * .93 - .2), px + 8, Y(i * .93 + .73), 'rgba(140,150,190,.5)', 1.4); D.line(g, px + 8, Y(i * .93 - .2), px - 8, Y(i * .93 + .73), 'rgba(140,150,190,.5)', 1.4); } [px - 8, px + 8].forEach(q => D.line(g, q, Y(-.4), q, Y(7.3), '#9aa4c6', 2.4)); D.box(g, px - 12, Y(-.45), x - px + 24, 6, 2, D.fade(g, 0, Y(-.45), 0, Y(-.45) + 6, ['#c9d1ea', '#5c658a'])); 
        D.ground(g, 0, tw, Y(7.31), { depth: H - Y(7.31) }); D.box(g, x - S * 1.1, Y(7.05), S * 2.2, S * .26, 4, D.fade(g, 0, Y(7.05), 0, Y(7.31), ['#6f8fd8', '#3a4f8f'])); /* the feet touch the mat when the rope has stretched by 2 m */
        const mark = (q, s) => { D.line(g, px + 22, Y(q), tw - 4, Y(q), 'rgba(255,200,87,.6)', 1.2, [4, 4]); if (sm) D.text(g, s, px + 25, Y(q) - 9, { s: 12.5, b: 600, c: D.c.gold, halo: '#0f1630' }); else U.word(g, s, tw - 5, Y(q) - 9, tw + 6, { a: 'right', s: 12.5, b: 600, c: D.c.gold, halo: '#0f1630' }); }; mark(FALL, sm ? 'tight' : 'rope is tight');
        /* rope and dummy: y is how far the point where the rope is tied has come down. The feet are 1.5 m below it */
        const hy = Y(y), slack = Math.max(0, FALL - y), c = hot ? '#ff6a6a' : U.HOLD; g.beginPath(); g.moveTo(x, Y(-.2)); if (slack > .02) g.bezierCurveTo(x + S * 1.7, Y(-.2) + slack * S * .62, x + S * .3, hy + slack * S * .62, x, hy); else g.lineTo(x, hy); g.strokeStyle = c; g.lineWidth = slack > .02 ? 3 : Math.max(2, 3 - .5 * (y - FALL)); g.stroke(); /* the rest of the rope runs over two wheels and down the tower to its anchor, about 10 m in all */ const wx = px + 15; D.path(g, [[x, Y(-.2) - 3], [wx, Y(-.2) - 3], [wx - 4, Y(-.2)], [wx - 4, Y(7.1)]], c, 2.2); [x, wx].forEach(q => { D.dot(g, q, Y(-.2) + 1, 4.4, '#0d1330'); D.ring(g, q, Y(-.2) + 1, 4.4, '#dfe5f5', 1.6); }); D.box(g, wx - 9, Y(7.0), 10, Y(7.3) - Y(7.0), 1.5, '#c9d1ea'); if (hot) D.glow(g, x, (Y(0) + hy) / 2, 60, [255, 90, 90], .35);
        const fh = 1.72 * S; D.person(g, x, hy + S * .75 + fh * .16, fh, { arms: [-24, 26], c: '#f2a52c' }); D.box(g, x - fh * .07, hy + S * .75 - fh * .43, fh * .14, fh * .035, 1, '#1a1c28');
        if (st !== 'up' && st !== 'rest') D.text(g, 'half speed', (px + tw) / 2, H - 7, { a: 'center', s: 12.5, c: D.c.gold, halo: '#121832' });
        /* force against stretch. The area of the triangle is the energy that the rope takes up */
        const P = low * lab.v.k, seen = runs().filter(r => r[0] !== lab.v.k), big = Math.max(P, ...seen.map(r => r[2])) > 10000 ? 50000 : 10000, gx = tw + (sm ? 46 : 78), A = D.axes(g, { x: gx, y: 34, w: w - gx - (sm ? 16 : 34), h: H - 34 - (sm ? 44 : 46), xr: [0, 2.5], yr: [0, big], xt: sm ? [0, 1, 2] : [0, .5, 1, 1.5, 2, 2.5], yt: [0, .2, .4, .6, .8, 1].map(q => q * big), fy: q => L.fix(q, 0), fx: q => q % 1 ? L.fix(q, 1) : String(q), xl: 'stretch (m)', yl: 'pull of the rope (N)', yo: sm ? 40 : 52, s: 12.5 });
        seen.forEach(r => { const a = [A.X(0), A.Y(0)], b = [A.X(r[1]), A.Y(Math.min(big, r[2]))], e = [A.X(r[1]), A.Y(0)]; U.poly(g, [a, b, e], 'rgba(185,170,255,.1)', 'rgba(185,170,255,.45)', 1.2); });
        D.line(g, A.X(ROOM), A.Y(0), A.X(ROOM), A.Y(big), 'rgba(255,255,255,.4)', 1.2, [3, 4]); D.text(g, 'ground', A.X(ROOM) - 5, A.Y(big) + 9, { a: 'right', s: 12.5, c: '#dfe5f5', halo: '#121935' });
        if (P > 0) { const b = [A.X(low), A.Y(Math.min(big, P))]; U.poly(g, [[A.X(0), A.Y(0)], b, [A.X(low), A.Y(0)]], P > LIMIT ? 'rgba(255,110,110,.3)' : 'rgba(125,240,178,.24)', P > LIMIT ? '#ff7a80' : '#7df0b2', 2.4); D.dot(g, b[0], b[1], 4.6, '#fff'); if (after || st === 'rest') { const s = L.num(P, digits(P)) + ' N', y1 = Math.max(A.Y(big) + 26, Math.min(b[1] - 13, big > 1e4 ? A.Y(LIMIT) - 13 : 1e3)), left = b[0] + 76 > w || (big > 1e4 && low > 1.4); D.text(g, s, b[0] + (left ? -7 : 9), y1, { a: left ? 'right' : 'left', s: 14, b: 700, c: '#fff', halo: '#121935' }); } }
        D.line(g, A.X(0), A.Y(LIMIT), A.X(2.5), A.Y(LIMIT), '#ff7a80', 1.8, [7, 4]); D.text(g, 'limit', A.X(0) + (sm ? 4 : 26), A.Y(LIMIT) - 10, { s: 12.5, b: 650, c: '#ff9a9f', halo: '#121935' });
        /* where real ropes lie */
        const ax = sm ? 16 : 34, aw = w - 2 * ax, X = k => ax + aw * (Math.log10(k) - 2) / 4, ay = H + 13; g.fillStyle = 'rgba(8,12,28,.6)'; g.fillRect(0, H, w, bh); D.line(g, ax, ay, ax + aw, ay, '#6f789a', 2); ROPES.forEach(([k, s, q]) => { D.line(g, X(k), ay - 5, X(k), ay + 5, '#dfe5f5', 1.8); U.word(g, sm ? q : s, X(k), ay + 19, w, { a: 'center', s: 12.5, c: '#c3cbe2' }); }); const kx = X(lab.v.k); U.poly(g, [[kx, ay - 1], [kx - 7, ay - 12], [kx + 7, ay - 12]], D.c.gold);
      }
    };
  };

  /* ---------- the icy hill ---------- */
  const HILL = .1, LINE = 30, END = 62, MU = { ice: ['bare ice', .15, .1], sand: ['ice with sand', .35, .25] }; /* 10% grade, stop line 30 m after the brakes, a bank of snow at 62 m */
  /* A delivery van. (x, y) is on the road below its middle, l its length. o: turn, brake, lock */
  const van = (g, x, y, l, a, o) => {
    g.save(); g.translate(x, y); g.rotate(a); const p = (u, v) => [u * l, v * l], c = '#f0b429'; g.fillStyle = D.fade(g, l * .48, 0, l * 1.1, 0, ['rgba(255,240,190,.35)', 'rgba(255,240,190,0)']); g.beginPath(); [[.48, -.17], [1.1, -.24], [1.1, 0], [.48, -.1]].forEach((q, i) => i ? g.lineTo(...p(...q)) : g.moveTo(...p(...q))); g.fill();
    g.beginPath(); g.moveTo(...p(-.49, -.07)); g.lineTo(...p(-.49, -.4)); g.quadraticCurveTo(...p(-.49, -.435), ...p(-.45, -.435)); g.lineTo(...p(.16, -.435)); g.quadraticCurveTo(...p(.24, -.43), ...p(.3, -.35)); g.lineTo(...p(.37, -.235)); g.quadraticCurveTo(...p(.49, -.215), ...p(.49, -.12)); g.lineTo(...p(.49, -.07)); g.closePath(); g.fillStyle = D.fade(g, 0, -.435 * l, 0, -.05 * l, [D.shade(c, .4), c, D.shade(c, -.45)]); g.fill(); U.poly(g, [p(.12, -.385), p(.19, -.385), p(.25, -.34), p(.315, -.235), p(.12, -.235)], 'rgba(14,18,34,.9)'); D.line(g, ...p(.09, -.41), ...p(.09, -.08), 'rgba(0,0,0,.3)', 1); D.box(g, ...p(-.42, -.33), .4 * l, .11 * l, 2, 'rgba(255,255,255,.75)');
    if (o.brake) D.glow(g, ...p(-.49, -.15), l * .14, [255, 60, 50], .9); D.box(g, ...p(-.495, -.19), .018 * l, .06 * l, 1, o.brake ? '#ff5a4a' : '#8c2630'); [-.29, .31].forEach(k => { const r = l * .075; D.dot(g, k * l, -r, r, '#15161f'); D.dot(g, k * l, -r, r * .56, '#aeb3c8'); for (let i = 0; i < 5; i++) { const q = (o.turn || 0) + i * TAU / 5; D.line(g, k * l, -r, k * l + Math.cos(q) * r * .54, -r + Math.sin(q) * r * .54, '#565b72', Math.max(1, l * .012)); } }); g.restore();
  };
  L.sims.van = lab => {
    let st = 'idle', t = 0, turn = 0, show = 0; const M = lab.memo, PRE = 7, mu = () => MU[lab.v.road][lab.v.abs ? 1 : 2], a = () => Math.max(0, (mu() - HILL) * G), v0 = () => lab.v.v, d = () => a() > 1e-6 ? v0() ** 2 / (2 * a()) : Infinity, T0 = () => PRE / v0(), full = () => d() > END, T = () => full() ? (a() > 1e-6 ? (v0() - Math.sqrt(v0() ** 2 - 2 * a() * END)) / a() : END / v0()) : v0() / a(), film = () => Math.max(1, T() / 5), tb = () => Math.max(0, Math.min(T(), t - T0()));
    const X = () => st === 'idle' ? -PRE : t < T0() ? -PRE + v0() * t : v0() * tb() - .5 * a() * tb() ** 2, V = () => st === 'idle' ? v0() : st === 'end' ? 0 : v0() - a() * tb(), near = (x, y) => Math.abs(x - y) <= .02 * y, reset = () => { st = 'idle'; t = 0; };
    const done = () => {
      st = 'end'; const { road, abs, v, said } = lab.v; lab.note(full() ? (a() > 1e-6 ? 'The van did not stop on the hill. The snow bank caught it.' : 'The van slid on without getting slower. The snow bank caught it.') : 'The van stopped after ' + L.fix(d(), 1) + ' m, ' + L.fix(Math.abs(LINE - d()), 1) + ' m ' + (d() <= LINE ? 'before' : 'past') + ' the stop line.', d() <= LINE ? 'ok' : 'no');
      if (road === 'ice' && abs && v === 7 && !M.t.ice) { const q = v * v; if (near(said, d())) lab.hit('ice'); else lab.note(near(said, q / (2 * .15 * G)) ? 'You left out the hill. The pull down the hill takes away a part of the friction: 0.15 \u2212 0.10.' : near(said, q / (2 * .25 * G)) ? 'You added the hill. It pulls the van forward, so subtract: 0.15 \u2212 0.10.' : near(said, 2 * d()) ? 'You forgot the 2 in *v*^{2}/(2*a*).' : near(said, v / (2 * a())) || near(said, v / a()) ? 'Square the speed.' : 'The van needed ' + L.fix(d(), 1) + ' m. Compare: *a* = (0.15 \u2212 0.10) \u00d7 9.80 m/s^{2}, and then *v*^{2}/(2*a*).', 'no'); }
      if (road === 'ice' && !abs) lab.hit('lock'); if (road === 'sand' && abs && v === 12) lab.hit('sand'); else if (road === 'sand' && abs && !M.t.sand && d() <= LINE) lab.note('It stopped after ' + L.fix(d(), 1) + ' m. The van could go faster and still stop in time.', 'ok');
    };
    return {
      controls: [
        { k: 'v', name: 'Speed', min: 4, max: 20, step: 1, def: 7, unit: 'm/s', dec: 0 }, { k: 'said', name: 'Your braking distance', min: 0, max: 200, step: .1, jump: 1, def: 0, unit: 'm', dec: 1, typed: true },
        { k: 'road', type: 'pick', name: 'Road', def: 'ice', options: [['ice', 'Bare ice'], ['sand', 'With sand']] }, { k: 'abs', type: 'check', name: 'ABS', def: true },
        { k: 'go', type: 'button', name: 'Drive and brake', main: true, press() { if (!M.t.ice && lab.v.road === 'ice' && lab.v.abs && lab.v.v === 7 && !(lab.v.said > 0)) { lab.note('Work it out first and type your result. Then drive.', 'no'); return; } t = 0; st = 'run'; lab.note(''); } }],
      change(k) { if (k !== 'said') { reset(); lab.note(''); } },
      meters: [{ name: 'Speed', val: () => L.fix(V(), 1) + '\u00a0m/s' }, { name: 'Friction', val: () => L.fix(mu(), 2) + '\u00a0*mg*' }, { name: 'Braking distance', val: () => L.fix(Math.max(0, X()), 1) + '\u00a0m' }],
      tasks: [
        { id: 'ice', ask: 'Bare ice, with ABS: *\u03bc*_{s} = 0.15. The van comes at 7.0 m/s. How far does it go after the brakes start to work? Work it out, type it in, and drive.', hint: 'Friction holds back with 0.15 *mg*, the hill pulls forward with 0.10 *mg*. What is left is 0.05 *mg*, so *a* = 0.05 \u00d7 9.80 m/s^{2}. Then use *v*^{2}/(2*a*).', say: '50.0 m, 20 m too far. On ice the hill eats up two thirds of the grip, and only 0.49 m/s^{2} is left.' },
        { id: 'lock', ask: 'Now switch ABS off. The wheels lock, and *\u03bc*_{k} = 0.10 counts. What does the van do?', say: 'It slides on and does not get any slower. Kinetic friction is just as big as the pull of the hill, so the net force is zero.' },
        { id: 'sand', ask: 'A truck spreads sand: *\u03bc*_{s} = 0.35. With ABS, what is the highest whole speed at which the van stops before the line, 30 m after the brakes start to work?', hint: 'Now *a* = (0.35 \u2212 0.10) \u00d7 9.80 m/s^{2}. Solve 30 = *v*^{2}/(2*a*) for *v*, or try.', say: '12 m/s. The van stops after 29.4 m. At 13 m/s it would need 34.5 m. On bare ice, even 6 m/s would be too fast.' }],
      height: w => w < 600 ? 300 : 330,
      describe: () => 'A van drives down a hill at ' + v0() + ' meters per second on ' + MU[lab.v.road][0] + (lab.v.abs ? ', with ABS.' : ', without ABS.') + ' The stop line is 30 meters after the point where it brakes. ' + (st === 'end' ? full() ? 'It ended in the snow bank.' : 'It stopped after ' + L.fix(d(), 1) + ' meters.' : ''),
      tick(dt) { show += dt; if (st !== 'run') return !L.calm(); const x = X(); t += dt * (t < T0() ? 1 : film()); if (lab.v.abs || t < T0()) turn += (X() - x) * 1.1; if (t >= T0() + T()) done(); return true; },
      draw(g, w, h) {
        const sm = w < 600, S = w / (PRE + END + 9), th = Math.atan(HILL), l = sm ? 46 : 74, x0 = (PRE + 5) * S, yT = h * (sm ? .58 : .53), P = q => [x0 + q * S * Math.cos(th), yT + q * S * Math.sin(th)], Yx = x => yT + (x - x0) * Math.tan(th), ice = lab.v.road === 'ice'; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0a1228', '#1c2b52']); g.fillRect(0, 0, w, h); D.stars(g, w, yT * .5, sm ? 20 : 46, 'van');
        g.fillStyle = '#16213f'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= w + 12; i += 12) g.lineTo(i, Yx(i) - 14 - 26 * Math.abs(Math.sin(i * .011 + 1)) - 9 * Math.sin(i * .031)); g.lineTo(w + 12, h); g.fill(); for (let i = 0; i < (sm ? 10 : 20); i++) { const tx = U.dust(i + 11) * w, H = 22 + 26 * U.dust(i + 31), ty = Yx(tx) - 4; U.poly(g, [[tx - H * .3, ty], [tx, ty - H], [tx + H * .3, ty]], '#22345c'); U.poly(g, [[tx - H * .16, ty - H * .48], [tx, ty - H], [tx + H * .16, ty - H * .48]], 'rgba(230,240,255,.55)'); }
        for (let i = 0; i < 40; i++) { const u = (U.dust(i) + (L.calm() ? 0 : show * .06)) % 1; D.dot(g, (U.dust(i + 60) * w + Math.sin(show * .7 + i) * 8 + w) % w, u * h, 1 + U.dust(i + 9), 'rgba(235,243,255,.5)'); }
        /* the road */
        U.poly(g, [[0, Yx(0)], [w, Yx(w)], [w, h], [0, h]], D.fade(g, 0, yT, 0, h, ['#dfeafc', '#6f8bb8'])); U.poly(g, [[0, Yx(0)], [w, Yx(w)], [w, Yx(w) + 13], [0, Yx(0) + 13]], ice ? '#9fc6ee' : '#b7a98a'); D.line(g, 0, Yx(0), w, Yx(w), '#f4f9ff', 2); if (!ice) for (let i = 0; i < 170; i++) { const q = U.dust(i) * w; D.dot(g, q, Yx(q) + 2 + 9 * U.dust(i + 300), 1.1, 'rgba(70,52,24,.75)'); }
        for (let q = 0; q <= 60; q += 10) { const [px, py] = P(q); D.line(g, px, py + 13, px, py + (q % 20 ? 18 : 22), '#26355a', 1.5); if (q % 20 === 0) D.text(g, q + (q === 60 ? ' m' : ''), px, py + 32, { a: 'center', s: 13, b: 600, c: '#16213f' }); }
        const [bx, by] = P(0), [lx, ly] = P(LINE); D.line(g, bx, by - (sm ? 34 : 50), bx, by + 12, '#fff', 1.6, [4, 4]); U.word(g, 'brakes on', bx - 4, by - (sm ? 42 : 58), w, { s: 13, c: '#fff', halo: '#14203c' }); D.box(g, lx - 2.5, ly, 5, 13, 0, '#d2323f'); D.line(g, lx, ly, lx, ly - (sm ? 44 : 60), '#c9d3ea', 2.6); D.dot(g, lx, ly - (sm ? 50 : 68), sm ? 9 : 11, '#d2323f'); D.ring(g, lx, ly - (sm ? 50 : 68), sm ? 9 : 11, '#fff', 1.6); U.word(g, 'stop line', lx + (sm ? 13 : 16), ly - (sm ? 50 : 68), w, { s: 13, c: '#fff', halo: '#14203c' });
        const [ex, ey] = P(END + 2.6); g.beginPath(); g.moveTo(ex - 6 * S * .5, ey + 2); g.quadraticCurveTo(ex + 2 * S, ey - 5.5 * S, ex + 14 * S, ey - 4 * S); g.lineTo(ex + 14 * S, ey + 30); g.lineTo(ex, ey + 12); g.closePath(); g.fillStyle = D.fade(g, 0, ey - 5 * S, 0, ey + 12, ['#ffffff', '#b9cdee']); g.fill();
        const x = Math.min(END, X()), [vx, vy] = P(x), on = st === 'run' && t >= T0(), mx = vx - l * .49 * Math.cos(th), my = vy - l * .49 * Math.sin(th); if (x > 0 && (st !== 'idle')) { const [sx, sy] = P(0); D.line(g, sx, sy + 7, vx, vy + 7, lab.v.abs ? 'rgba(210,150,20,.95)' : 'rgba(200,40,60,.9)', 4); } van(g, mx, my, l, th, { turn, brake: on ? 1 : 0 });
        if (on) { const q = sm ? 150 : 240, u = [Math.cos(th), Math.sin(th)], ar = (p, n, c) => { const a = [vx + u[0] * p, vy + u[1] * p - l * .16]; D.arrow(g, a[0], a[1], a[0] + u[0] * n, a[1] + u[1] * n, c, 4.5); }; ar(5, HILL * q, '#ffb48a'); ar(-l - 5, -mu() * q, U.HOLD); }
        if (st === 'end' && !full()) { const right = Math.abs(mx - lx) < 70 ? lx - 15 : w; U.word(g, L.fix(d(), 1) + ' m', Math.min(mx + 26, right), my - l * .5 - 14, w, { a: 'right', s: 15, b: 700, c: D.c.gold, halo: '#14203c' }); }
        /* the two forces, as parts of the weight */
        const gx = sm ? 12 : w - 340, gy = sm ? 14 : 20, k = sm ? 300 : 440, bar = (i, s, q, c) => { const y = gy + i * 21; D.text(g, s, gx, y, { s: 13, b: 600, c }); D.box(g, gx + (sm ? 92 : 104), y - 5, k * q, 10, 2, c); D.text(g, L.fix(q, 2) + ' mg', gx + (sm ? 92 : 104) + k * q + 7, y, { s: 13, b: 650, c: '#fff' }); }; bar(0, 'hill pulls', HILL, '#ffb48a'); bar(1, 'friction', mu(), U.HOLD);
        if (st === 'run' && film() > 1.05) D.text(g, 'film: ' + L.fix(film(), 1) + ' times faster', sm ? w - 8 : 14, sm ? h - 11 : 16, { a: sm ? 'right' : 'left', s: 12.5, b: 600, c: sm ? '#16213f' : D.c.gold });
      }
    };
  };

  L.stop({
    id: 'finale', title: 'The climber\u2019s rope', why: 'A climber falls, and a rope has to catch them. A steel cable is the strongest. Would you take it?', min: 35, last: true,
    gist: 'You can now say what holds things back and what holds them up: friction up to its limit, drag that grows with the speed, and solids that give way a little.',
    blocks: [
      { t: 'text', title: 'What a rope has to do', body: [
        '<p>From the start of a fall to its lowest point, a climber comes down by *h* + *x*: first *h* through the air, then *x* while the rope stretches. On the way down, gravity gives the climber energy: weight times height, here *mg*(*h* + *x*). The rope has to take up all of it.</p>',
        '<p>A rope pulls like a spring. Its force grows evenly from zero to its largest value *F*, so on average it is half of *F*. Average force times stretch is the energy that the rope takes up. In the graph of the next experiment it is the area of the colored triangle:</p>',
        '<div class="eq">\u00bd*Fx* = *mg*(*h* + *x*), so *F* = ' + F('2*mg*(*h* + *x*)', '*x*') + ' <small>The largest force in a fall. The more the rope stretches, the smaller it is.</small></div>',
        '<p>And *F* = *kx* gives the stiffness that the rope needs. (A real rope also turns some energy into heat, which makes the force a little smaller. We leave that out.)</p>'] },

      { t: 'lab', sim: 'rope', title: 'The test tower', nav: 'Choose the rope', intro: 'In the tower of a rope maker, a dummy falls 4.00 m until its rope is tight. Then it has 2.00 m left until its feet touch the ground. In the U.S., the safety rules for work at heights allow at most 8,000 N on the body. (The scale at the bottom shows roughly how stiff 10 m of four kinds of rope are. Other students have dummies with other masses.)' },

      { t: 'text', title: 'Brakes on a hill', body: [
        '<p>Traffic signs give the slope of a street in percent. 10% means that it goes down 1 m for every 10 m along the level. So tan *\u03b8* = 0.10.</p>',
        '<p>On such a gentle slope sin *\u03b8* is practically as big as tan *\u03b8*, and the road still carries almost the whole weight. So the hill pulls a car forward with 0.10 *mg*, and friction can hold back with *\u03bcmg*. What is left over slows the car down. The mass cancels once more:</p>',
        '<div class="eq">*a* = (*\u03bc* \u2212 tan *\u03b8*)*g* <small>Deceleration of a car on its way down a gentle slope. If *\u03bc* is not bigger than tan *\u03b8*, the car does not stop.</small></div>'] },

      { t: 'lab', sim: 'van', title: 'The icy hill', nav: 'The icy hill', intro: 'On a winter night, a delivery van comes down an icy street with a slope of 10%. Its brakes start to work at the dashed line. (The van is drawn larger than life, and its front end counts.)' },

      { t: 'order', title: 'Put the story together', ask: 'A skier on a steep slope. Tap the sentences in an order in which each one follows from the one before.', miss: 'Not yet. What has to happen before this?', say: 'That is this chapter in six sentences.', items: [
        ['The slope is so steep that its pull is bigger than static friction can hold, and the skier starts to slide.', 'stop 1'],
        ['Now only kinetic friction is left. It is weaker, so the skier gets faster and faster.', 'stop 2'],
        ['With this growing speed, the drag of the air grows, too.', 'stop 3'],
        ['At last drag and friction together are as big as the pull, and the speed stays the same.', 'stop 4'],
        ['At this steady speed the skier reaches a safety net. It stretches, and that makes the stop soft.', 'stop 5'],
        ['The net pulls hard on its posts. They are steel tubes, so they hardly bend.', 'stop 6']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['slope', 'brake', 'drag', 'fall', 'stretch', 'beam']) },

      { t: 'tell', ask: 'A beginner asks: \u201cWhy do climbers use a rope that stretches? A steel cable is much stronger.\u201d Explain it.', model: 'When a climber falls, the rope has to take up the energy of the fall. The energy is force times distance. A steel cable hardly stretches, so the distance is very short, and the force gets huge, far more than a body can take. A climbing rope stretches by one or two meters. It takes up the energy over a much longer distance, so the force is much smaller. But it must not stretch too far, or the climber hits the ground.', points: ['The rope has to take up the energy of the fall.', 'More stretch means a smaller force.', 'A steel cable hardly stretches, so its pull gets much too big.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
