/* The finale. A package falls from a plane next to a life raft, and a boat reaches the raft across a current: first on paper, then for real. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c3, G = U.G, TAU = D.TAU, m0 = x => L.fix(x, 0) + '\u00a0m';

  /* a life raft from the side, with somebody in it. (x, y): the middle of its water line, l its length */
  const raft = (g, x, y, l, t, wave) => { const b = L.calm() ? 0 : Math.sin(t * 1.7) * 1.2; g.save(); g.translate(x, y + b); D.person(g, 0, -l * .1, l * .62, { arms: wave ? [150 + 8 * Math.sin(t * 5), 165 + 8 * Math.cos(t * 5)] : [-14, 20], c: '#ffd166' }); [[0, .5], [-.17, .47]].forEach(([dy, q], i) => D.box(g, -l * q, l * dy - l * .06, 2 * l * q, l * .2, l * .1, D.fade(g, 0, l * dy - l * .06, 0, l * dy + l * .14, ['#ffb066', '#f2701d', '#a83e08']), i ? '#ffd0a0' : null, 1)); g.restore(); };
  /* the sea at night. y: its surface */
  const sea = (g, w, h, y, t) => {
    g.fillStyle = D.fade(g, 0, 0, 0, y, ['#050a1c', '#0e1c44', '#28406f', '#5b6a90']); g.fillRect(0, 0, w, y + 2); D.stars(g, w, y * .7, w < 600 ? 50 : 110, 'rescue'); const mx = w * .82, my = Math.max(24, y * .17), r = w < 600 ? 11 : 16; D.glow(g, mx, my, r * 5, [220, 230, 255], .35); D.planet(g, mx, my, r, 'moon');
    g.fillStyle = D.fade(g, 0, y, 0, h, ['#1c4a78', '#0d2a4f', '#061630']); g.fillRect(0, y, w, h - y); const q = L.rng(44); for (let i = 0; i < w / 5; i++) { const x = q() * w, d = q() * (h - y - 3), a = Math.abs(x - mx) < 16 + d * .9 && (d < 12 || d > 33) ? .55 : .13, /* not behind the numbers */ s = (4 + q() * 13) * (.5 + d / (h - y)); D.line(g, x - s + (L.calm() ? 0 : 3 * Math.sin(t * .8 + i)), y + 3 + d, x + s + (L.calm() ? 0 : 3 * Math.sin(t * .8 + i)), y + 3 + d, 'rgba(200,225,255,' + a + ')', 1.4); }
    const p = []; for (let x = 0; x <= w + 6; x += 6) p.push([x, y + (L.calm() ? 0 : 1.1 * Math.sin(x * .07 + t * 1.6))]); D.path(g, p, 'rgba(190,222,255,.75)', 1.8);
  };
  const crate = (g, x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a || 0); D.box(g, -s / 2, -s / 2, s, s, 2, D.fade(g, 0, -s / 2, 0, s / 2, ['#ffd9a0', '#d99a4c', '#9c6428']), '#fff0d2', 1); D.line(g, -s / 2, 0, s / 2, 0, '#e5485a', Math.max(2, s * .2)); D.line(g, 0, -s / 2, 0, s / 2, '#e5485a', Math.max(2, s * .2)); g.restore(); };

  /* ---------- the package ----------
     The heights are chosen so that the fall takes exactly 3, 4 or 5 seconds. x = 0 is the water right in front of the raft. */
  const JOBS = [[78.4, 50, 4], [44.1, 60, 3], [122.5, 40, 5], [78.4, 60, 4], [122.5, 50, 5], [44.1, 50, 3], [78.4, 45, 4], [122.5, 55, 5]], NEAR = 8;
  L.sims.package = lab => {
    const v = lab.v, M = lab.memo; let on = false, t = 0, clock = 0, end = null, x0 = 0, room = 0; const job = () => JOBS[(M.job || 0) % JOBS.length], H = () => job()[0], V = () => job()[1], T = () => job()[2], far = () => Math.max(4.6, T() + 1.2) * V() + 30, back = () => { on = false; t = 0; end = null; room = 0; };
    const plane = () => -far() + V() * t, gone = () => t - (far() - x0) / V(); /* how long ago the package was let go; x0: how far before the raft */
    const checkT = () => {
      const x = v.t, near = q => Math.abs(x / q - 1) < .02, h = H(); if (!x) { lab.note('Work it out on paper first, and type your time.', 'no'); return; } if (near(T())) { M.time = M.job || 0; M.knows = 1; lab.save(); lab.note('Right, ' + L.fix(T(), 2) + ' s. Now the distance.', 'ok'); lab.hit('time'); return; }
      lab.note(near(Math.sqrt(h / G)) ? 'You forgot the 2 in *t* = \u221a(2*h* / *g*).' : near(2 * h / G) ? 'That is *t*^{2}. Take the square root.' : near(h / V()) ? 'You divided the height by the speed of the plane. That speed points forward and has nothing to do with the fall.' : near(h / G) ? 'Falling things get faster and faster. Use *t* = \u221a(2*h* / *g*).' : 'Not yet. The package starts exactly sideways, so *t* = \u221a(2*h* / *g*), with *h* = ' + h + ' m.', 'no');
    };
    const landed = () => {
      const miss = -x0 + V() * T(); end = { miss }; M.tries = M.tries || {}; const j = M.job || 0; M.tries[j] = (M.tries[j] || 0) + 1; const near = q => Math.abs(x0 / q - 1) < .02;
      if (Math.abs(miss) <= NEAR) { M.log = M.log || []; const was = M.log.find(r => r.j === j); if (!was) M.log.push({ j, h: H(), v: V(), d: x0, miss: Math.round(miss), n: M.tries[j] }); else if (Math.abs(miss) < Math.abs(was.miss) - .5) { was.d = x0; was.miss = Math.round(miss); } lab.note(Math.abs(miss) < .6 ? 'Splash. The package lands right next to the raft.' : 'Splash. It lands ' + m0(Math.abs(miss)) + (miss < 0 ? ' before' : ' past') + ' the raft. That is close enough.', 'ok'); lab.hit('hit'); if (j > 0) lab.hit('again'); }
      else lab.note('It landed ' + m0(Math.abs(miss)) + (miss < 0 ? ' before' : ' past') + ' the raft. ' + (x0 < 3 ? 'The package kept the speed of the plane while it fell. So it has to be released earlier.' : near(V() * Math.sqrt(H() / G)) ? 'It looks as if you forgot the 2 in the time of the fall.' : near(V() * T() / 2) ? 'It looks as if you took half of the distance. The package does not get slower on its way forward.' : near(V() * 2 * H() / G) ? 'It looks as if you forgot the square root in the time of the fall.' : miss < 0 ? 'You released it too early.' : 'You released it too late.'), 'no');
      lab.save(); lab.drawTasks();
    };
    const news = () => { M.job = ((M.job || 0) + 1) % JOBS.length; back(); lab.set('t', 0); lab.set('d', 0); lab.save(); lab.note('A new flight: ' + H() + ' m above the water, at ' + L.fix(V(), 1) + ' m/s.'); };
    return {
      controls: [
        { k: 't', name: 'Time of the fall', min: 0, max: 12, step: .05, jump: .1, def: 0, unit: 's', dec: 2, typed: true },
        { k: 'd', name: 'Release before the raft', min: 0, max: 400, step: 1, jump: 5, def: 0, unit: 'm', dec: 0, typed: true },
        { k: 'chk', type: 'button', name: 'Check the time', press: checkT },
        { k: 'go', type: 'button', name: 'Fly', main: true, press() { if (!M.t.time) { lab.note('First the clock. Type the time of the fall and check it.', 'no'); return; } if (v.d > far() - 12) { lab.note('The plane is only ' + m0(far()) + ' away from the raft at the start. Type a smaller number.', 'no'); return; } back(); x0 = v.d; room = Math.max(0, V() * T() - x0 + 25); on = true; lab.note(''); } },
        { k: 'new', type: 'button', name: 'New flight', press() { if (!M.t.over) { lab.note('First finish this flight.', 'no'); return; } news(); } },
        { k: 'over', type: 'pick', name: 'At the splash, the plane is', def: '', options: [['back', 'behind it'], ['over', 'right above it'], ['front', 'ahead of it']] }],
      change(k, hand) { if (k === 't' && hand || k === 'd') { back(); if (hand) lab.note(''); } if (k === 'over' && hand) { if (!M.t.hit) { lab.note('First let the package land next to the raft. Then watch the plane.', 'no'); return; } if (v.over === 'over') { lab.note('Right.', 'ok'); lab.hit('over'); } else lab.note('Fly once more and look at the lines between the plane and the package.', 'no'); } },
      start() { if (M.t.over) { v.over = 'over'; lab.ctl.over.put('over'); } },
      meters: [{ name: 'Plane\u2019s height', val: () => L.fix(H(), 1) + '\u00a0m' }, { name: 'Plane\u2019s speed', val: () => L.fix(V(), 1) + '\u00a0m/s' }, { name: 'Package falls for', val: () => L.fix(Math.max(0, Math.min(T(), t ? gone() : 0)), 2) + '\u00a0s' }],
      tasks: [
        { id: 'time', get ask() { return 'The plane flies level, ' + L.fix(M.t.time ? JOBS[0][0] : H(), 1) + ' m above the water. How long does a package fall from there? Work it out, type the time, and check it.'; }, hint: '*t* = \u221a(2*h* / *g*). The speed of the plane does not matter for the fall.', say: 'The fall takes 4.00 s: \u221a(2 \u00d7 78.4 / 9.80) = \u221a16.0.' },
        { id: 'hit', ask: 'The plane flies at 50.0 m/s. How far before the raft must the crew let the package go? Type it, then fly.', hint: 'When the crew lets go, the package keeps the speed of the plane. How far does it get in 4.00 s?', say: '200 m before the raft: 50.0 m/s \u00d7 4.00 s. During the fall the package moves forward as fast as the plane.' },
        { id: 'over', ask: 'Fly once more and watch the plane. Where is it when the package hits the water? Choose below.', say: 'The plane is right above the package. Both move forward at the same speed all the time. Seen from the plane, the package falls straight down.' },
        { id: 'again', ask: 'Press \u201cNew flight\u201d. The height and the speed are different now. Work out the new distance, and hit again.', hint: 'The same two steps: first the time of the fall from the new height, then the new speed times this time.', say: () => { const r = (M.log || []).filter(q => q.j > 0).pop(); return r ? 'Hit' + (r.n === 1 ? ' with the first try' : ' after ' + r.n + ' tries') + ': ' + m0(r.d) + ' before the raft. The height gives the time, and the time gives the distance.' : 'Hit again, with new numbers. The height gives the time, and the time gives the distance.'; } }],
      height: w => w < 600 ? 340 : 400,
      describe: () => 'A plane flies level over the sea at night, ' + H() + ' meters high, at ' + V() + ' meters per second, toward a life raft. ' + (t ? 'It is ' + L.fix(Math.abs(plane()), 0) + ' meters ' + (plane() < 0 ? 'before' : 'past') + ' the raft. ' + (gone() > 0 ? 'The package has been falling for ' + L.fix(Math.min(T(), gone()), 1) + ' seconds. It is right below the plane.' : 'The package is still on board.') : 'It has not started yet.') + (end ? ' The package landed ' + L.fix(Math.abs(end.miss), 0) + ' meters ' + (end.miss < 0 ? 'before' : 'past') + ' the raft.' : ''),
      tick(dt) { clock += dt; if (on) { const a = gone(); t += dt * 1.4; if (a < T() && gone() >= T()) landed(); if (t > (far() - x0) / V() + T() + 1.6) on = false; return true; } return !L.calm(); },
      draw(g, w, h) {
        const sm = w < 600, y0 = h - (sm ? 46 : 54), rl = sm ? 30 : 42, k = Math.min((w - (sm ? 56 : 104) - rl * 1.5) / (far() + room), (y0 - (sm ? 60 : 66)) / H()), rx = w - rl * 1.5 - room * k, X = m => rx + m * k, Y = m => y0 - m * k, px = X(plane()), py = Y(H()), f = gone(), fall = f > 0, q = Math.min(T(), Math.max(0, f)), PX = z => X(-x0 + V() * z), PY = z => Y(Math.max(0, H() - G * z * z / 2)), l = sm ? 60 : 88, s = sm ? 11 : 15; sea(g, w, h, y0, clock);
        /* height and distances */
        const hx = sm ? 13 : 24; D.arrow(g, hx, (py + y0) / 2, hx, py, U.Y, 2.2); D.arrow(g, hx, (py + y0) / 2, hx, y0, U.Y, 2.2); D.line(g, hx - 6, py, hx + 6, py, U.Y, 2); const step = far() * k / 6 > (sm ? 62 : 70) ? 50 : 100; for (let m = 0; X(-m) > 34; m += step / 2) { const big = m % step === 0; D.line(g, X(-m), y0 + 7, X(-m), y0 + (big ? 15 : 11), '#d7e6ff', big ? 1.6 : 1); if (big && X(-m) > 44 && X(-m) < w - 16) D.text(g, m + (X(-m - step) <= 44 ? ' m' : ''), X(-m), y0 + 26, { a: 'center', s: 12.5, b: 600, c: '#d7e6ff', halo: '#0b2447' }); }
        /* the path of the package, and a line to the plane at every second */
        if (fall) { const p = []; for (let i = 0; i <= 50; i++) p.push([PX(q * i / 50), PY(q * i / 50)]); D.path(g, p, 'rgba(255,220,150,.22)', 7); D.path(g, p, 'rgba(255,226,165,.85)', 1.8); for (let i = 0; i <= q + .001; i++) { D.line(g, PX(i), py + 6, PX(i), PY(i) - s * .5, 'rgba(255,255,255,.42)', 1.2, [3, 4]); crate(g, PX(i), PY(i), s * .8, 0); } }
        if (t && f > -.4) { const x = X(-x0), y = y0 - (sm ? 8 : 10); if (rx - x > 24) { D.line(g, x, y - 5, x, y + 5, U.X, 2); D.arrow(g, x, y, rx, y, U.X, 2.8); } }
        raft(g, rx + rl * .5 + s * .6, y0 + 1, rl, clock, !!end && Math.abs(end.miss) <= NEAR); D.glow(g, rx + rl * .5 + s * .6, y0 - (sm ? 6 : 8), sm ? 34 : 48, [255, 190, 110], .3);
        const past = px > w + l; if (!past) U.plane(g, px, py - 3, l, { t: clock + t, c: '#ff8a3c', hatch: fall ? 1 : 0 }); if (fall && f < T()) { D.line(g, px, py + 8, PX(q), PY(q) - s * .6, 'rgba(255,255,255,.6)', 1.3, [3, 4]); crate(g, PX(q), PY(q), s, 0); }
        if (f >= T()) { const x = PX(T()), z = f - T(), b = L.calm() ? 0 : 1.3 * Math.sin(clock * 2); if (z < 1.1 && !L.calm()) { for (let i = 0; i < 12; i++) { const a = -Math.PI * (.12 + .76 * i / 11), d = 30 * z * (1.5 - z) * (.7 + .3 * (i % 3)); D.dot(g, x + Math.cos(a) * d * 1.2, y0 + Math.sin(a) * d * 1.3, 2.4 * (1.2 - z), 'rgba(225,242,255,.9)'); } g.beginPath(); g.ellipse(x, y0 + 3, 8 + 34 * z, 2.5 + 5 * z, 0, 0, TAU); g.strokeStyle = 'rgba(225,242,255,' + (1 - z / 1.1) + ')'; g.lineWidth = 1.6; g.stroke(); } crate(g, x, y0 + b, s, .12 * Math.sin(clock * 1.3)); }
        U.names(g, w, h, [{ s: L.fix(H(), 1) + ' m', c: U.Y, z: sm ? 13 : 14.5, at: [[hx + 8, (py + y0) / 2, 'left']] }, !past && px + l * .6 < w && { s: L.fix(V(), 1) + ' m/s', c: D.c.vel, at: [[px + (sm ? 0 : 4), py - (sm ? 21 : 28), 'center']] }, t && f > -.4 && rx - X(-x0) > 24 && { s: m0(x0), c: U.X, z: sm ? 14 : 15.5, at: [x0 < .72 * V() * T() ? [X(-x0) - 8, y0 - (sm ? 9 : 11), 'right'] : [X(-x0) + .3 * (rx - X(-x0)), y0 - (sm ? 21 : 26), 'center'], [(X(-x0) + rx) / 2, y0 - 44, 'center']] }, end && Math.abs(end.miss) > NEAR && { s: m0(Math.abs(end.miss)) + (end.miss < 0 ? ' too early' : ' too late'), z: 14, at: [[PX(T()), y0 - 44, 'center'], [PX(T()), y0 - 64, 'center'], [PX(T()) - 40, y0 - 84, 'center']] }], [], '#07132c');
        if (!sm) D.text(g, 'plane, package and raft drawn larger', w - 10, h - 9, { a: 'right', s: 12.5, c: '#a9c2e6', halo: '#07132c' });
      }
    };
  };

  /* ---------- the boat ----------
     The raft is 200 m from the shore. The boat does 5.0 m/s and always points straight away from the shore. Ten times faster than in real life. */
  const WIDE = 200, BOAT = 5, FAST = 10, CURRENT = [1.5, 1.2, 1.8, 1.4, 1.6];
  L.sims.tow = lab => {
    const v = lab.v, M = lab.memo; let on = false, t = 0, flow = 0, end = null, S = null, off = null, from = 0; const c = () => { if (M.c == null) M.c = Math.floor(lab.rnd() * CURRENT.length); return CURRENT[M.c]; }, T = WIDE / BOAT, loose = () => v.raft === 'loose', need = () => loose() ? 0 : c() * T, raftX = () => loose() ? c() * t : 0, boatX = () => -from + c() * t, back = () => { on = false; t = 0; end = null; from = v.s; };
    const landed = () => {
      on = false; t = T; const miss = boatX() - raftX(), x = from, near = q => Math.abs(x / q - 1) < .02; end = { miss }; if (Math.abs(miss) <= 3) { lab.note(loose() ? 'The boat reaches the raft. Both have drifted ' + m0(c() * T) + '.' + (M.t.tied ? '' : ' But the first task is about the raft that is tied to its buoy.') : 'The boat reaches the raft.', 'ok'); if (loose()) { if (M.t.tied) lab.hit('loose'); } else { M.start = Math.round(x); lab.hit('tied'); } lab.save(); return; }
      lab.note('The boat passes ' + m0(Math.abs(miss)) + (miss > 0 ? ' downstream' : ' upstream') + ' of the raft. ' + (loose() ? 'Think of the falling can: what does the current do to the raft in the same time?' : x < 1 ? 'During the crossing the current carries it away. So it must start upstream.' : near(BOAT * T / c()) || near(WIDE / c()) ? 'The time comes from the speed of the boat, not from the current.' : near(c() * WIDE) ? 'You multiplied the current by the distance. You need the time first.' : miss > 0 ? 'Start farther upstream.' : 'You started too far upstream.'), 'no');
    };
    return {
      controls: [
        { k: 'raft', type: 'pick', name: 'The raft', def: 'tied', options: [['tied', 'is tied to a buoy'], ['loose', 'drifts with the water']] },
        { k: 's', name: 'Start upstream by', min: 0, max: 140, step: 1, jump: 5, def: 20, unit: 'm', dec: 0, typed: true },
        { k: 'go', type: 'button', name: 'Send the boat', main: true, press() { back(); on = true; lab.note(''); } }],
      change(k, hand) { back(); if (hand) lab.note(k === 's' && v.s === 140 ? 'The beach in the picture ends 140 m upstream. The right place is closer than that.' : ''); }, start() { c(); from = v.s; lab.drawTasks(); },
      meters: [{ name: 'Speed of the boat', val: () => '5.0\u00a0m/s' }, { name: 'Current', val: () => L.fix(c(), 1) + '\u00a0m/s' }, { name: 'Time', val: () => L.fix(t, 1) + '\u00a0s' }],
      tasks: [
        { id: 'tied', get ask() { return 'The raft is tied to a buoy, 200 m from the shore. A current of ' + L.fix(M.c == null ? 1.5 : c(), 1) + ' m/s flows along the shore. The boat does 5.0 m/s through the water and always points straight out. How far upstream must it start? Work it out, then send it.'; }, hint: 'First the time: 200 m at 5.0 m/s. Then ask how far the current carries the boat in this time.', say: () => 'It must start ' + m0(c() * T) + ' upstream. The boat needs 40 s, and in this time the current carries it ' + m0(c() * T) + '. It is the same calculation as for the package.' },
        { id: 'loose', ask: 'The rope breaks, and the raft drifts with the water. Where must the boat start now, so that it reaches the raft?', hint: 'Boat and raft are in the same water. How far does the current carry each of them in 40 s?', say: 'It must start at 0 m, exactly opposite the raft. The current carries both of them by the same distance, just as gravity did with the ball and the falling can.' }],
      height: w => w < 600 ? 340 : 390,
      describe: () => 'The sea near the shore, seen from above. A current of ' + c() + ' meters per second flows to the right. A raft is 200 meters away from the shore and ' + (loose() ? 'drifts with the water' : 'is tied to a buoy') + '. The boat starts ' + from + ' meters upstream and points straight out. ' + (t ? 'After ' + L.fix(t, 0) + ' seconds it is ' + L.fix(BOAT * t, 0) + ' meters from the shore, ' + L.fix(Math.abs(boatX() - raftX()), 0) + ' meters to the side of the raft.' : ''),
      grab(x, y, w, h, r) { return !on && S && Math.hypot(x - S.X(-v.s), y - S.y) < 22 + r * .5 ? 'boat' : null; },
      drag(q, x) { if (off == null) off = S.X(-v.s) - x; const z = U.lim(Math.round((S.X(0) - x - off) / S.k), 0, 140); if (z !== v.s) lab.set('s', z, true); }, drop() { off = null; },
      tick(dt) { let live = !L.calm(); if (on) { t += dt * FAST; if (t >= T) landed(); live = true; } if (!L.calm() || on) flow += c() * dt * (on ? FAST : 3); return live; },
      draw(g, w, h) {
        const sm = w < 600, sh = sm ? 62 : 52, y0 = h - sh, k = Math.min((y0 - 44) / WIDE, w / 318), x0 = w * .53, X = m => x0 + m * k, Y = m => y0 - m * k; S = { X, y: y0, k }; U.stream(g, 0, 0, w, y0 + 9, flow * k, 'tow', .4);
        g.fillStyle = D.fade(g, 0, y0, 0, h, ['#c9b07c', '#8f7748', '#4c3e24']); g.beginPath(); g.moveTo(0, h); g.lineTo(0, y0 + 5); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y0 + 5 + 2.4 * Math.sin(x * .05)); g.lineTo(w, h); g.fill(); g.strokeStyle = 'rgba(235,248,255,.65)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= w + 8; x += 8) g[x ? 'lineTo' : 'moveTo'](x, y0 + 3.5 + 2.4 * Math.sin(x * .05)); g.stroke(); 
        for (let m = -160; m <= 160; m += 20) { const x = X(m), big = m % 40 === 0; if (x < 5 || x > w - 5 || m > 0) continue; D.line(g, x, y0 + 12, x, y0 + (big ? 21 : 17), '#2c2210', big ? 1.8 : 1.2); if (big && x > 27) D.text(g, L.fix(-m, 0) + (m === -160 || m && X(m - 40) <= 27 ? ' m' : ''), x, y0 + 32, { a: 'center', s: 12.5, b: 700, c: '#241b0b' }); }
        /* across: 200 m */
        const ax = X(0) + (sm ? 74 : 104) + (loose() ? c() * T * k : 0); if (ax < w - 12) { D.arrow(g, ax, (y0 + Y(WIDE)) / 2, ax, Y(WIDE), U.Y, 2.2); D.arrow(g, ax, (y0 + Y(WIDE)) / 2, ax, y0, U.Y, 2.2); }
        /* the raft from above, with its buoy or adrift */
        const rx = X(raftX()), ry = Y(WIDE), l = sm ? 23 : 30; if (loose() && t) D.line(g, X(0), ry, rx, ry, 'rgba(255,200,140,.55)', 1.6, [4, 5]); if (!loose()) { D.line(g, rx - l * .5, ry, rx - l * 1.15, ry - l * .3, '#e9ecf7', 1.6); D.dot(g, rx - l * 1.25, ry - l * .35, l * .2, '#e5485a'); D.ring(g, rx - l * 1.25, ry - l * .35, l * .2, '#fff', 1.4); } D.glow(g, rx, ry, l * 1.7, [255, 180, 100], .4); g.beginPath(); g.ellipse(rx, ry, l * .56, l * .42, 0, 0, TAU); g.fillStyle = '#f2701d'; g.fill(); g.strokeStyle = '#ffc392'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.ellipse(rx, ry, l * .36, l * .25, 0, 0, TAU); g.fillStyle = '#7a2c06'; g.fill(); D.dot(g, rx - l * .08, ry, l * .11, '#ffd166'); D.dot(g, rx + l * .14, ry + l * .04, l * .1, '#9fd0ff');
        /* the boat, its path, its way downstream */
        const bx = X(boatX()), by = Y(BOAT * t); if (t) { D.line(g, X(-from), y0, bx, by, 'rgba(225,244,255,.32)', 7); D.line(g, X(-from), y0, bx, by, 'rgba(235,248,255,.85)', 1.6); for (let i = 0; i * 5 <= t; i++) D.dot(g, X(-from + c() * i * 5), Y(BOAT * i * 5), 2.4, '#fff'); D.arrow(g, X(-from), y0 - 5, bx, y0 - 5, U.X, 3); } U.boat(g, bx, by - (t ? 0 : 6), sm ? 28 : 36, 0, on ? 1 : 0, '#e5485a'); if (end) { g.save(); g.globalAlpha = .55; U.boat(g, X(-v.s), y0 - 6, sm ? 28 : 36, 0, 0, '#e5485a'); g.restore(); } if (!on) D.handle(g, X(-v.s) + (sm ? -23 : -28), y0 - 8, 'x', { r: 10 });
        if (end && Math.abs(end.miss) <= 3) D.ring(g, rx, ry, l * 1.05, D.c.mint, 2.4);
        U.names(g, w, h, [!(end && Math.abs(end.miss) <= 3) && { s: loose() ? 'raft adrift' : 'raft, tied', c: '#ffd0a0', at: [[rx, ry - l * .95, 'center'], [rx + l * .8, ry - 14, 'left']] }, ax < w - 12 && { s: '200 m', c: U.Y, at: [[ax - 8, (y0 + ry) / 2, 'right'], [ax + 8, (y0 + ry) / 2, 'left']] }, t && { s: m0(c() * t), c: U.X, at: [[(X(-from) + bx) / 2, y0 - 18, 'center'], [(X(-from) + bx) / 2, y0 - 34, 'center']] }, { s: 'current', z: 12.5, c: '#bfe0ff', at: [[14, 15, 'left']] }], [], '#0b2340'); D.text(g, 'boat and raft drawn larger', w - 8, h - 10, { a: 'right', s: 12.5, b: 600, c: '#efe2c4', halo: '#4c3e24' }); D.arrow(g, 68, 15, 98 + c() * 8, 15, '#bfe0ff', 3);
      }
    };
  };

  /* the two problems side by side */
  const twins = d => d.append(L.table('Two problems with the same solution', ['', 'The package', 'The boat'], [['First the time', 'from the height: \u221a(2*h* / *g*)', 'from the distance: 200 m \u00f7 5.0 m/s'], ['Meanwhile', 'it moves forward with the speed of the plane', 'it drifts with the speed of the current'], ['Then the distance', 'speed of the plane \u00d7 time', 'speed of the current \u00d7 time'], ['So', 'let it go that far before the raft', 'start that far upstream']]));

  L.stop({
    id: 'finale', last: true, title: 'The rescue flight', why: 'A life raft floats on the sea, and your plane has a package for it. When do you let it go?', min: 30,
    gist: 'Two motions that do not disturb each other, joined by one clock. With this idea you can say in advance where a package lands and where a boat arrives.',
    blocks: [
      { t: 'guess', ask: 'A plane flies level over the sea, straight toward a life raft. A package has to land next to the raft. When must the crew let it go?', a: 1, options: [
        { t: 'When the plane is right above the raft', say: 'Then it would land far past the raft. When the crew lets go, the package has the speed of the plane, and it keeps moving forward while it falls. So it has to be released some distance before the raft.' },
        { t: 'Some distance before the raft', say: 'Yes. When the crew lets go, the package has the speed of the plane, and it keeps moving forward while it falls.' },
        { t: 'A little after the raft', say: 'That would be right if the package moved backward. But it leaves the plane with the speed of the plane, forward. So it has to be released some distance before the raft.' }] },

      { t: 'lab', sim: 'package', title: 'A package for the raft', intro: 'First on paper, then in the air. You need two steps: how long the package falls, and how far it gets forward in this time. A real package would also be slowed down by the air. Here we leave the air out.' },

      { t: 'text', title: 'One clock for both motions', verdict: true, body: [
        '<p>You solved it in two steps. The height alone decides how long the package falls. The speed of the plane alone decides how far it gets forward in this time.</p>',
        '<div class="eq">*t* = \u221a(2*h* / *g*) &nbsp;then&nbsp; *d* = *v* *t* <small>*h*: the height of the plane. *v*: its speed. *d*: how far before the raft the package is released. Without air, and for a plane that flies level.</small></div>',
        '<p>And did you see where the plane was? It stayed right above the package until the splash, because both moved forward at the same speed. For the crew, looking down through the hatch, the package fell straight down.</p>'] },

      { t: 'lab', sim: 'tow', title: 'The boat goes out', nav: 'The boat goes out', intro: 'The package has arrived. Now a boat has to bring the people back. You see the water from above, and a current flows along the shore. The boat points straight away from the shore all the time. Drag it to its starting point, or type the number. Everything runs ten times faster than in real life.' },

      { t: 'text', title: 'The same idea twice', body: [
        '<p>A package in the air and a boat in a current look very different. On paper they are the same problem:</p>', twins,
        '<p>And when the raft drifts too, the current no longer matters. It carries boat and raft by the same distance. Seen from the raft, the boat comes straight toward it.</p>'] },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before. It is the story of the package.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is the whole flight in five sentences.', items: [
        ['As long as the package is on board, it moves forward with the plane.', 'stop 6'],
        ['So it still has this forward speed when the crew lets it go.', 'stop 6'],
        ['While it keeps moving forward like this, it also falls, and the height sets how long.', 'stop 3'],
        ['In this time, it gets as far forward as its speed times the time.', 'stop 3'],
        ['So the crew has to let it go exactly this distance before the raft.', 'your flight']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['arrows', 'parts', 'drop', 'throw', 'river', 'view']) },

      { t: 'tell', ask: 'A friend watches a film about a sea rescue and asks: \u201cWhy do they drop the package so early? The raft is still far ahead.\u201d What do you answer?', model: 'The package moves with the plane before it is dropped, so it leaves the plane with the same forward speed. While it falls, it keeps moving forward, right below the plane if you forget the air. The height decides how long it falls, and in this time it covers a long distance over the water. If they dropped it right above the raft, it would land far past it.', points: ['When it is dropped, the package has the forward speed of the plane.', 'It keeps moving forward while it falls.', 'The time of the fall times the speed is the distance before the raft.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
