/* The finale of unit 8: the sea floor from echoes, a storm from thunder. Echoes go there and back, thunder comes only one way. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u8, V = U.V, F = L.frac, TAU = D.TAU, SEA = 1540, near = (a, b, tol) => Math.abs(a - b) <= tol * Math.abs(b);

  /* ---------- the sea floor ----------
     [place in km, depth in m], joined by a smooth line that never swings past the points. A big freighter lies on the flat part: 300 m long, up to 62 m high. */
  const PTS = [[0, 430], [.5, 600], [1, 1155], [1.7, 1800], [2.4, 2240], [3, 2310], [5.4, 2310], [5.9, 2640], [6.4, 3003], [6.9, 2600], [7.4, 1800], [7.9, 1000], [8.3, 770], [8.8, 1050], [9.4, 1750], [10, 2050]];
  const TILT = PTS.map((p, i) => { if (!i || i === PTS.length - 1) return 0; const a = (p[1] - PTS[i - 1][1]) / (p[0] - PTS[i - 1][0]), b = (PTS[i + 1][1] - p[1]) / (PTS[i + 1][0] - p[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  const ground = x => { let i = PTS.findIndex(p => p[0] >= x); i = i < 0 ? PTS.length - 1 : Math.max(1, i); const [x0, y0] = PTS[i - 1], [x1, y1] = PTS[i], h = x1 - x0, t = (x - x0) / h, u = 1 - t; return y0 * (1 + 2 * t) * u * u + TILT[i - 1] * h * t * u * u + y1 * t * t * (3 - 2 * t) - TILT[i] * h * t * t * u; };
  const depth = x => ground(x) - (x > 4.15 && x < 4.45 ? x > 4.25 && x < 4.35 ? 62 : 45 : 0), KM = i => i / 10, echo = x => 2 * depth(x) / SEA, DEEP = 3350;
  /* The part of the floor that is already known. map: { index of the place in steps of 0.1 km: 1 }, fresh: how much each place still glows */
  U.floor = (g, X, Y, bottom, map, fresh) => {
    const parts = []; let p = null; for (let i = 0; i <= 100; i++) { if (map[i]) { if (!p) parts.push(p = []); p.push(i); } else p = null; }
    parts.forEach(q => {
      const a = q.map(i => [X(KM(i)), Y(depth(KM(i)))]); if (a.length === 1) { a.unshift([a[0][0] - 3, a[0][1]]); a.push([a[1][0] + 3, a[1][1]]); }
      g.beginPath(); g.moveTo(a[0][0], bottom); a.forEach(r => g.lineTo(...r)); g.lineTo(a[a.length - 1][0], bottom); g.closePath(); g.fillStyle = D.fade(g, 0, Y(600), 0, bottom, ['#54708a', '#2c4257', '#101a28']); g.fill();
      g.save(); g.clip(); [16, 36, 62, 94].forEach((k, j) => D.path(g, a.map(r => [r[0], r[1] + k + 3 * Math.sin(r[0] * .03 + j)]), 'rgba(175,215,240,' + (.13 - .025 * j) + ')', 1.3)); g.restore();
      g.lineJoin = 'round'; D.path(g, a, 'rgba(120,235,255,.28)', 7); D.path(g, a, '#a8f1ff', 2.2); if (fresh) q.forEach((i, k) => { if (fresh[i] > .02) D.glow(g, a[Math.min(k, a.length - 1)][0], a[Math.min(k, a.length - 1)][1], 16, [150, 245, 255], .8 * fresh[i]); });
    });
  };
  /* the map for the report */
  U.map = (g, w, h, map, wreck) => {
    const top = 14, X = k => 12 + (w - 24) * k / 10, Y = d => top + (h - top) * d / DEEP; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#1a7aa5', '#0b3f63', '#04101f']); g.fillRect(0, 0, w, h); [1000, 2000, 3000].forEach(d => D.line(g, 0, Y(d), w, Y(d), 'rgba(190,225,250,.3)', 1, [2, 5])); U.floor(g, X, Y, h, map);
    [1000, 2000, 3000].forEach(d => D.text(g, L.fix(d, 0) + ' m', 6, Y(d) - 9, { s: 12.5, c: '#fff', halo: '#04121f' })); (w < 480 ? [0, 5, 10] : [0, 2, 4, 6, 8, 10]).forEach(k => { D.line(g, X(k), h - 5, X(k), h, '#fff', 1.4); D.text(g, k + ' km', Math.max(20, Math.min(w - 22, X(k))), h - 14, { s: 12.5, a: 'center', c: '#fff', halo: '#04121f' }); });
    if (wreck) { D.arrow(g, X(4.3), Y(1550), X(4.3), Y(depth(4.3)) - 7, D.c.gold, 2.2); D.text(g, 'wreck', X(4.3), Y(1550) - 11, { s: 13, b: 700, a: 'center', c: D.c.gold, halo: '#04121f' }); }
  };
  /* a research ship, seen from the side. (x, y) is the middle of its water line, l its length. */
  const vessel = (g, x, y, l) => {
    const p = (a, b) => [x + a * l, y + b * l], poly = (a, c) => { g.beginPath(); a.forEach((q, i) => i ? g.lineTo(...p(...q)) : g.moveTo(...p(...q))); g.closePath(); g.fillStyle = c; g.fill(); };
    poly([[-.48, -.02], [.44, -.02], [.36, .09], [-.42, .09]], '#8e2f3a'); poly([[-.5, -.13], [.52, -.17], [.44, -.01], [-.48, -.01]], '#e9edf8'); poly([[-.5, -.13], [.52, -.17], [.51, -.145], [-.497, -.105]], '#5f7cff'); poly([[-.12, -.13], [-.12, -.33], [.2, -.33], [.25, -.15]], '#cfd6e8'); poly([[-.05, -.33], [-.05, -.42], [.13, -.42], [.17, -.33]], '#eef2fc'); for (let i = 0; i < 4; i++) D.box(g, ...p(-.08 + i * .075, -.27), l * .04, l * .055, 1, '#ffd98a'); D.box(g, ...p(-.02, -.395), l * .15, l * .04, 1, '#2b3d63');
    D.line(g, ...p(.02, -.42), ...p(.02, -.6), '#c4cbdf', Math.max(1.2, l * .018)); D.line(g, ...p(-.34, -.13), ...p(-.34, -.36), '#ffb347', Math.max(1.5, l * .025)); D.line(g, ...p(-.34, -.36), ...p(-.5, -.25), '#ffb347', Math.max(1.5, l * .025)); D.glow(g, ...p(.02, -.61), l * .13, [255, 90, 90], .9);
  };
  /* the wreck as a camera would show it, inside a round window */
  const lens = (g, x, y, r) => {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = D.fade(g, 0, y - r, 0, y + r, ['#0d3a55', '#0a2438', '#06131f']); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.fillStyle = '#31475a'; g.beginPath(); g.moveTo(x - r, y + r * .42); g.quadraticCurveTo(x, y + r * .3, x + r, y + r * .46); g.lineTo(x + r, y + r); g.lineTo(x - r, y + r); g.fill();
    g.translate(x, y + r * .34); g.rotate(-.1); const s = r / 60, q = (a, c) => { g.beginPath(); a.forEach((p, i) => i ? g.lineTo(p[0] * s, p[1] * s) : g.moveTo(p[0] * s, p[1] * s)); g.closePath(); g.fillStyle = c; g.fill(); }; q([[-46, -3], [-41, -17], [30, -14], [44, -20], [37, 0], [-40, 2]], '#7a5a4e'); q([[-46, -3], [-41, -17], [30, -14], [44, -20], [43, -16], [30, -10], [-42, -13]], '#a27a66'); q([[-6, -16], [-6, -33], [12, -32], [13, -15]], '#8c6a5b'); q([[-2, -33], [-1, -41], [8, -40], [8, -32]], '#76574b'); [[-1, -28], [5, -28], [-1, -22], [5, -22]].forEach(([a, b]) => { g.fillStyle = '#122636'; g.fillRect(a * s, b * s, 4 * s, 3 * s); }); D.line(g, 24 * s, -14 * s, 30 * s, -38 * s, '#8c6a5b', 2 * s); D.line(g, -26 * s, -15 * s, -33 * s, -34 * s, '#8c6a5b', 2 * s); q([[14, 0], [18, -12], [23, -4], [27, -13], [30, 0]], '#0a1a27'); g.restore(); D.ring(g, x, y, r, '#d9f6ff', 2.4);
  };

  L.sims.sonar = lab => {
    const v = lab.v, m = lab.memo, done = id => m.t[id], sound = U.sound(lab, 'snd'); m.map = m.map || {}; let ping = null, last = null, t = 0, off = null; const fresh = {}, at = () => Math.round(v.x * 10), auto = () => !!done('two'), know = i => { for (let k = i - 1; k <= i + 1; k++) if (k >= 0 && k <= 100 && !m.map[k]) { m.map[k] = 1; fresh[k] = 1; } }, found = () => !!done('wreck');
    const check = () => {
      const x = KM(at()), d = depth(x); if (!last) { lab.note('Send a ping first. You need the time of the echo.', 'no'); return; } if (!v.d) { lab.note('Work out the depth on paper, and type it.', 'no'); return; }
      if (near(v.d, d, .02)) { know(at()); m.d = m.d || Math.round(d); if (!done('one')) lab.hit('one'); else if (x > 8.15 && x < 8.45) { m.top = Math.round(d); m.at = at(); lab.hit('two'); lab.enable('ok', false); lab.enable('d', false); } lab.note('Right. It is ' + L.fix(d, 0) + ' m deep here.', 'ok'); lab.save(); return; }
      lab.note(near(v.d, 2 * d, .025) ? 'That is the distance down and up together. The sound had to go there and back, so the floor is only half as far away.' : near(v.d, d / 2, .025) ? 'You halved once too often. Speed times time is the distance down and up. Half of it is the depth.' : near(v.d, d * V / SEA, .03) || near(v.d, 2 * d * V / SEA, .03) ? '343 m/s is the speed in air. In sea water sound runs 1,540 m every second.' : near(v.d, d * 1480 / SEA, .013) ? '1,480 m/s is for fresh water. This is sea water: 1,540 m/s.' : 'Not yet. First multiply 1,540 m/s by the time of the echo. Then remember: the sound goes down and comes up again.', 'no');
    };
    return {
      controls: [
        { k: 'x', name: 'Place of the ship', min: 0, max: 10, step: .1, dec: 1, def: 1, unit: 'km' },
        { k: 'ping', type: 'button', name: 'Send a ping', main: true, press: () => { ping = { t: 0, x: KM(at()), T: echo(KM(at())) }; last = null; lab.note(''); } },
        { k: 'snd', type: 'button', name: 'Sound on', press: () => sound.flip(1300, 0) },
        { k: 'd', name: 'Depth you calculated', min: 0, max: 7000, step: 5, def: 0, unit: 'm', typed: true },
        { k: 'ok', type: 'button', name: 'Check the depth', press: check }],
      change(k) { if (k !== 'x') return; v.x = KM(at()); ping = null; last = null; lab.note(''); if (!auto()) return; const a = m.at == null ? at() : m.at, b = at(); for (let i = Math.min(a, b); i <= Math.max(a, b); i++) know(i); m.at = b; last = echo(v.x); },
      meters: [{ name: 'Speed of sound', val: () => '1,540\u00a0m/s' }, { name: 'Echo after', val: () => ping ? L.fix(Math.min(ping.t, ping.T), 2) + '\u00a0s' : last ? L.fix(last, 2) + '\u00a0s' : '?' }, { name: 'Depth', val: () => (auto() && (last || !ping)) || (m.map[at()] && last) ? L.fix(depth(KM(at())), 0) + '\u00a0m' : '?' }],
      tasks: [
        { id: 'one', ask: 'Send a ping and read the time of the echo. How deep is the sea here? Work it out on paper, type it, and check.', hint: 'Speed times time is the whole distance the sound has traveled. But it went down and came up again.', say: () => 'Right: ' + L.fix(m.d || 1155, 0) + ' m. The sound went down and up, so only half of the distance counts.' },
        { id: 'two', ask: 'Sail to 8.3 km and measure the depth there in the same way.', hint: 'Move the ship, send a ping, and calculate again: 1,540 m/s times the time, then half of it.', say: () => 'Only ' + L.fix(m.top || 770, 0) + ' m. A whole mountain stands here, and nobody on board can see it.' },
        { id: 'map', ask: 'From now on the computer calculates, and the ship pings all the time. Sail along the whole route and draw the map.', hint: 'Drag the ship slowly from one end to the other.', when: () => auto() && Object.keys(m.map).length >= 99, hold: .3, say: 'There it is: a slope, a plain, a deep trench and a mountain. All of it only from echoes.' },
        { id: 'deep', ask: 'Go to the deepest place. How long does the echo take there?', when: () => done('map') && at() === 64, hold: .9, say: '3.90 s. The sound runs 3,003 m down and 3,003 m up again.' },
        { id: 'wreck', ask: 'Somewhere on the flat part lies the wreck of a big freighter. Stop right above it.', hint: 'Over the flat part each echo takes 3.00 s. In one place it comes back a little sooner.', when: () => { const ok = done('map') && at() >= 42 && at() <= 44; if (ok) m.w = 3 - echo(KM(at())); return ok; }, hold: 1.2, say: () => 'Found. The top of the ship is closer to you than the floor, so the echo comes back ' + L.fix(m.w || .08, 2) + ' s sooner.' }],
      start() { if (auto()) { lab.enable('ok', false); lab.enable('d', false); last = echo(v.x); m.at = at(); } },
      height: w => w < 600 ? 340 : 400,
      describe: () => 'A ship on the sea at ' + L.fix(v.x, 1) + ' kilometers on a route of 10 kilometers. ' + (ping && !last ? 'A ping is on its way.' : last ? 'The echo took ' + L.fix(last, 2) + ' seconds.' : 'No echo yet.') + ' ' + (auto() ? 'The sea is ' + L.fix(depth(KM(at())), 0) + ' meters deep here. ' + Object.keys(m.map).length + ' of 101 places are on the map.' : 'The sea floor is hidden.') + (found() ? ' The wreck lies at 4.3 kilometers.' : ''),
      tick(dt) {
        t += dt; let glow = false; Object.keys(fresh).forEach(k => { fresh[k] *= Math.exp(-dt * 2.6); if (fresh[k] > .02) glow = true; else delete fresh[k]; });
        if (ping) { ping.t += dt; if (ping.t >= ping.T && !last) { last = ping.T; if (auto()) know(at()); else lab.note('The echo is back after ' + L.fix(last, 2) + ' s.', 'ok'); } if (ping.t > ping.T + .5) ping = null; }
        sound.play(1300, ping ? ping.t < .14 ? .35 : Math.abs(ping.t - ping.T - .07) < .07 ? .15 : 0 : 0); return !!ping || glow || !L.calm() || sound.on;
      },
      close: () => sound.off(),
      grab: (x, y, w, h, r) => { const sm = w < 600, x0 = sm ? 20 : 60, x1 = w - 20; return Math.abs(x - (x0 + (x1 - x0) * v.x / 10)) < (sm ? 32 : 46) + r && y < (sm ? 62 : 72) + 30 ? 'ship' : null; },
      drag: (q, x, y, w) => { const sm = w < 600, x0 = sm ? 20 : 60, x1 = w - 20; if (off === null) off = x - (x0 + (x1 - x0) * v.x / 10); const k = Math.round(Math.max(0, Math.min(10, (x - off - x0) / (x1 - x0) * 10)) * 10) / 10; if (k !== v.x) lab.set('x', k, true); }, drop: () => { off = null; },
      draw(g, w, h) {
        const sm = w < 600, x0 = sm ? 20 : 60, x1 = w - 20, top = sm ? 62 : 72, X = k => x0 + (x1 - x0) * k / 10, Y = d => top + (h - top) * d / DEEP, sx = X(v.x), l = sm ? 58 : 84, wave = x => L.calm() ? 0 : 1.6 * Math.sin(x * .05 + t * 1.3) + .9 * Math.sin(x * .13 - t * 1.9);
        g.fillStyle = D.fade(g, 0, 0, 0, top, ['#0a1030', '#27295a', '#8a5a78']); g.fillRect(0, 0, w, top + 4); D.stars(g, w, top * .7, sm ? 18 : 40, 'sonar'); g.fillStyle = D.fade(g, 0, top, 0, h, ['#12688f', '#0b3f63', '#062038', '#030d1a']); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, top + wave(x)); g.lineTo(w, h); g.fill(); { const p = []; for (let x = 0; x <= w; x += 6) p.push([x, top + wave(x)]); D.path(g, p, 'rgba(190,240,255,.65)', 1.6); }
        if (done('one')) [1000, 2000, 3000].forEach(d => { D.line(g, sm ? 0 : x0 - 8, Y(d), w, Y(d), 'rgba(170,215,245,.14)', 1, [2, 5]); });
        U.floor(g, X, Y, h, m.map, fresh);
        if (done('one')) [1000, 2000, 3000].forEach(d => D.text(g, L.fix(d, 0) + ' m', 5, Y(d) - (sm || h - Y(3000) < 34 ? 9 : 0), { s: 12.5, c: '#cfe8fb', halo: '#04121f' })); else if (!v.d) D.text(g, 'Nobody can see down there.', w / 2, Y(2100), { s: sm ? 14 : 16, a: 'center', c: 'rgba(170,205,235,.75)' });
        (sm ? [0, 5, 10] : [0, 2, 4, 6, 8, 10]).forEach(k => { D.line(g, X(k), h - 5, X(k), h, '#cfe8fb', 1.4); D.text(g, k + ' km', Math.max(sm ? 18 : 22, Math.min(w - (sm ? 21 : 24), X(k))), h - 14, { s: 12.5, a: 'center', c: '#cfe8fb', halo: '#04121f' }); });
        /* the ping: a piece of a wave on its way down, and its echo on the way up. As long as the floor is unknown, both get lost in the dark. */
        if (ping) { const D0 = depth(ping.x), way = Math.min(ping.t, ping.T) * SEA, down = way < D0, open = !!done('one'), px = X(ping.x), kx = (x1 - x0) / 10000, ky = (h - top) / DEEP; for (let i = 0; i < 4; i++) { const s = way - i * 62; if (s < 0) continue; const under = s < D0 ? s : 2 * D0 - s, dark = open ? 1 : Math.max(0, 1 - under / 520), a = (s < D0 ? .95 : .7) * (1 - i * .22) * dark; if (a < .02 || under < 0) continue; const R = s < D0 ? under : D0 - under, yy = s < D0 ? top : Y(D0), rx = Math.max(8, R * kx * 1.6), ry = R * ky; g.strokeStyle = 'rgba(' + (s < D0 ? '150,240,255,' : '255,214,120,') + a.toFixed(3) + ')'; g.lineWidth = 2.6 - i * .4; g.beginPath(); g.ellipse(px, yy, rx, Math.max(3, ry), 0, s < D0 ? Math.PI * .32 : Math.PI * 1.32, s < D0 ? Math.PI * .68 : Math.PI * 1.68); g.stroke(); } if (!down && ping.t >= ping.T) D.glow(g, px, top, 40, [255, 214, 120], .8 * Math.max(0, 1 - (ping.t - ping.T) * 2)); }
        if (auto() && !ping) { const y = Y(depth(KM(at()))); g.fillStyle = D.fade(g, 0, top, 0, y, ['rgba(120,240,255,.34)', 'rgba(120,240,255,.05)']); g.beginPath(); g.moveTo(sx - 3, top + 6); g.lineTo(sx + 3, top + 6); g.lineTo(sx + 9, y); g.lineTo(sx - 9, y); g.fill(); D.dot(g, sx, y, 4, '#fff'); }
        /* the depth that the student has typed */
        if (!auto() && v.d > 0) { const y = Math.min(h - 6, Y(v.d)), left = sx > w - 170; D.line(g, sx, top + 10, sx, y, D.c.gold, 1.6, [5, 5]); D.line(g, sx - 16, y, sx + 16, y, D.c.gold, 2.6); D.text(g, 'your depth: ' + L.fix(v.d, 0) + ' m', sx + (left ? -22 : 22), Math.max(top + 22, Math.min(h - 34, y - 2)), { s: 13, b: 700, a: left ? 'right' : 'left', c: D.c.gold, halo: '#04121f' }); }
        vessel(g, sx, top + wave(sx) * .6 + 2, l); D.handle(g, sx, top + (sm ? 15 : 19), 'x', { r: sm ? 9 : 10 });
        D.lcd(g, w - (sm ? 46 : 58), sm ? 20 : 24, ping ? L.fix(Math.min(ping.t, ping.T), 2) + ' s' : last ? L.fix(last, 2) + ' s' : '0.00 s', { s: sm ? 16 : 20 });
        if (found()) { const r = Math.min(sm ? 40 : 66, (h - top) * .2), lx = X(5.95), ly = Y(1330); D.line(g, lx - r * .7, ly + r * .7, X(4.3), Y(depth(4.3)) - 3, '#d9f6ff', 1.6); lens(g, lx, ly, r); D.text(g, sm ? 'freighter, 300 m' : 'freighter, 300 m long', lx, ly - r - 11, { s: 13, b: 600, a: 'center', c: '#fff', halo: '#04121f' }); }
      }
    };
  };

  /* ---------- the storm ----------
     Three flashes, two minutes apart. The thunder needs 12, 9 and 6 seconds. So the storm comes 1,029 m closer in 2 minutes: 31 km/h. Four minutes later it is here. */
  const STORM = [['8:00', 12, .33], ['8:02', 9, .63], ['8:04', 6, .4], ['8:08', .12, .6]], MOVE = 3 * V / 120 * 3.6;
  L.sims.storm = lab => {
    const v = lab.v, m = lab.memo, done = id => m.t[id], sound = U.sound(lab, 'snd', 'sawtooth'); m.n = m.n || 0; let flash = null, clock = 0, seen = -1; const i = () => done('speed') ? 3 : Math.min(2, m.n), bolts = {}, hour = () => done('speed') && !done('over') && !flash ? '?' : STORM[flash ? flash.k : i()][0] + '\u00a0pm';
    const bolt = k => bolts[k] = bolts[k] || (() => { const r = L.rng(L.hash('bolt' + k)), a = [[0, 0]], b = []; let x = 0; for (let j = 1; j <= 12; j++) { x += (r() - .5) * .16; a.push([x, j / 12]); if (r() < .4 && j > 2 && j < 11) { const s = r() < .5 ? -1 : 1, c = [[x, j / 12]]; let q = x; for (let n = 1; n < 4; n++) { q += s * (.03 + r() * .06); c.push([q, j / 12 + n * .05]); } b.push(c); } } return { a, b }; })();
    const check = () => {
      const k = m.n; if (k < 3) {
        const T = STORM[k][1], d = V * T; if (seen !== k) { lab.note('Wait for the lightning and count until the thunder. Then you can calculate.', 'no'); return; } if (!v.d) { lab.note('Work out the distance on paper, and type it.', 'no'); return; }
        if (near(v.d, d, .035)) { m.n = k + 1; if (k === 0) lab.hit('near'); if (k === 2) lab.hit('closer'); lab.note('Right. At ' + STORM[k][0] + ' the lightning struck ' + L.fix(d, 0) + ' m away.' + (k < 2 ? ' The next one comes two minutes later.' : ''), 'ok'); lab.set('d', 0); if (m.n === 3) { lab.enable('d', false); lab.enable('s', true); lab.enable('go', false); } lab.save(); return; }
        lab.note(near(v.d, d / 2, .035) ? 'You halved it. That is right for an echo, which goes there and back. Thunder comes only one way.' : near(v.d, SEA * T, .035) ? '1,540 m/s is for sea water. Thunder comes through the air at 343 m/s.' : near(v.d, T / V, .1) || near(v.d, V / T, .05) ? 'You divided. Every second the sound moves 343 m, so multiply.' : 'Not yet. The sound moves 343 m every second. How far does it get in ' + T + ' s?', 'no'); return;
      }
      if (near(v.s, MOVE, .04)) { lab.hit('speed'); lab.enable('go', true); lab.enable('w', true); lab.enable('ok', false); lab.enable('s', false); lab.note('Right. That is about 514 m in every minute.', 'ok'); lab.save(); return; }
      lab.note(!v.s ? 'Work out the speed on paper, and type it.' : near(v.s, MOVE / 3.6, .09) ? 'That is the speed in m/s. Multiply it by 3.6 to get km/h.' : near(v.s, 2 * MOVE, .04) ? 'That would be right for one minute between two flashes. But it was two minutes.' : near(v.s, MOVE / 2, .05) ? 'That is only half of it. Between two flashes the storm came 1,029 m closer, and that took 2 minutes.' : 'Not yet. How much closer did it come from one flash to the next, and how long did that take?', 'no');
    };
    const ready = () => { lab.enable('s', m.n === 3 && !done('speed')); lab.enable('d', m.n < 3); lab.enable('go', m.n < 3 || !!done('speed')); lab.enable('ok', !done('speed')); lab.enable('w', !!done('speed') && !done('over')); };
    return {
      controls: [
        { k: 'go', type: 'button', name: 'Wait for lightning', main: true, press: () => { if (i() === 3 && !done('over')) { if (!v.w) { lab.note('First work out how many minutes it needs from 8:04 on, and type them.', 'no'); return; } if (v.w !== 4) { lab.note('In ' + v.w + ' min it moves ' + v.w + ' \u00d7 514 m = ' + L.fix(514 * v.w, 0) + ' m. But at 8:04 it is 2,058 m away.', 'no'); return; } } flash = { t: 0, k: i() }; lab.note(''); } },
        { k: 'snd', type: 'button', name: 'Sound on', press: () => sound.flip(70, 0) },
        { k: 'd', name: 'Distance you calculated', min: 0, max: 6000, step: 10, def: 0, unit: 'm', typed: true },
        { k: 's', name: 'Speed of the storm', min: 0, max: 100, step: 1, dec: 0, def: 0, unit: 'km/h', typed: true },
        { k: 'w', name: 'Minutes until it is here', min: 0, max: 15, step: 1, dec: 0, def: 0, unit: 'min', typed: true },
        { k: 'ok', type: 'button', name: 'Check', press: check }],
      start: ready,
      meters: [{ name: 'Time of day', val: hour }, { name: 'Since the flash', val: () => flash ? L.fix(Math.min(flash.t, STORM[flash.k][1]), 1) + '\u00a0s' : seen === i() && seen >= 0 ? L.fix(STORM[seen][1], 1) + '\u00a0s' : '?' }, { name: 'Sound in air', val: () => '343\u00a0m/s' }],
      tasks: [
        { id: 'near', ask: 'Wait for the lightning. The clock stops when the thunder arrives. How far away did it strike? Type it and check.', hint: 'Light is here at once. The sound needs the whole time, and it moves 343 m every second. No need to halve: it comes only one way.', say: '4,116 m. The quick way in your head: divide the seconds by 3, and you have the kilometers.' },
        { id: 'closer', ask: 'Do the same for the next two flashes. Is the storm coming closer?', hint: 'Press \u201cWait for lightning\u201d again, calculate the distance, and check it.', say: 'Yes: 3,087 m, and then 2,058 m. Each time it is 1,029 m closer.' },
        { id: 'speed', ask: 'How fast does the storm move, in km/h? There are 2 minutes from one flash to the next.', hint: 'It came 1,029 m closer in 120 s. Divide, and you have the speed in m/s. Then multiply by 3.6.', say: 'About 31 km/h. You can\u2019t outrun it on foot, and even on a bike it would be hard.' },
        { id: 'over', ask: 'When will the storm be right above your house? Work out how many minutes it still needs, and type them. Then wait for the lightning.', hint: 'At 8:04 it is 2,058 m away, and it moves about 514 m every minute.', say: 'At 8:08. It needed 4 minutes for the last 2,058 m. Flash and thunder come together now.' }],
      height: w => w < 600 ? 340 : 390,
      describe: () => 'You look out of a window at night. ' + (hour() === '?' ? '' : 'It is ' + hour() + '. ') + (flash ? 'Lightning struck. ' + (flash.t < STORM[flash.k][1] ? 'The clock is running.' : 'The thunder arrived after ' + L.fix(STORM[flash.k][1], 1) + ' seconds.') : seen === i() ? 'The thunder took ' + L.fix(STORM[seen][1], 1) + ' seconds.' : 'A storm is somewhere out there.') + ' Below is a line with the distance from your house. ' + STORM.slice(0, m.n).map(q => 'At ' + q[0] + ' the storm was ' + L.fix(V * q[1], 0) + ' meters away.').join(' '),
      tick(dt) {
        clock += dt; if (flash) { const T = STORM[flash.k][1]; flash.t += dt; if (flash.t >= T && seen !== flash.k) { seen = flash.k; if (flash.k === 3) lab.hit('over'); else lab.note('The thunder is here: ' + L.fix(T, 1) + ' s after the flash.', 'ok'); } if (flash.t > T + 3) flash = null; }
        const a = flash ? flash.t - STORM[flash.k][1] : -1; sound.play(48 + 34 * Math.abs(Math.sin(clock * 7.3) * Math.sin(clock * 2.9)) + 22 * Math.random(), a > 0 && a < 2.6 ? Math.min(1, .25 + 1.6 / (1 + STORM[flash.k][1])) * Math.min(1, a * 12) * Math.pow(1 - a / 2.6, 1.4) : 0); return !!flash || !L.calm() || sound.on;
      },
      close: () => sound.off(),
      draw(g, w, h) {
        const sm = w < 600, strip = sm ? 98 : 106, H = h - strip, k = flash ? flash.k : i(), T = STORM[k][1], a = flash ? flash.t - T : -1, shake = a > 0 && a < 1 && !L.calm() ? Math.sin(a * 46) * 1.8 * (1 - a) : 0, lit = flash ? Math.exp(-flash.t * 3.4) * Math.min(1, flash.t * 14) : 0;
        g.save(); g.beginPath(); g.rect(0, 0, w, H); g.clip(); g.translate(shake, shake * .5); g.fillStyle = D.fade(g, 0, 0, 0, H, ['#0a0f22', '#1b2140', '#3a3350']); g.fillRect(-4, -4, w + 8, H + 8);
        /* the storm: its cloud is larger the closer it is */
        const near1 = k === 3 ? 1 : [.26, .38, .56][k], bx = w * STORM[k][2], base = H * (.2 + .1 * (1 - near1)), r = L.rng(L.hash('cloudbank')); if (lit > .01) D.glow(g, bx, base, w * (.35 + .5 * near1), [190, 205, 255], Math.min(.95, .75 * lit)); for (let j = 0; j < 46; j++) { const x = (r() * 1.2 - .1) * w + (L.calm() ? 0 : Math.sin(clock * .12 + j) * 6), y = r() * H * .26, R = (.05 + .07 * r()) * w * (sm ? 1.5 : 1), c = Math.round(26 + 14 * r() + 110 * lit * Math.exp(-Math.pow((x - bx) / (w * .3), 2))); g.fillStyle = 'rgba(' + c + ',' + (c + 4) + ',' + (c + 26) + ',.62)'; g.beginPath(); g.ellipse(x, y, R, R * .42, 0, 0, TAU); g.fill(); }
        const hor = H * .72, len = (hor - base) * (k === 3 ? 1.3 : 1), wide = len * (.55 + .5 * near1), thick = (sm ? .8 : 1) * (1.1 + 3.6 * near1); g.strokeStyle = 'rgba(170,190,230,.07)'; g.lineWidth = 1; for (let j = 0; j < 40; j++) { const x = bx + (r() - .5) * w * (.3 + .5 * near1), y = base + r() * (hor - base); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 24); g.stroke(); }
        if (flash && flash.t < .9) { const q = bolt(k), al = Math.max(0, 1 - flash.t / .9), P = p => [bx + p[0] * wide, base + p[1] * len]; g.lineJoin = 'round'; g.save(); g.globalCompositeOperation = 'lighter'; [[11, .07], [6, .12], [2.8, .4]].forEach(([k, o]) => { D.path(g, q.a.map(P), 'rgba(140,165,255,' + o * al + ')', thick * k); q.b.forEach(c => D.path(g, c.map(P), 'rgba(140,165,255,' + o * al + ')', thick * k * .5)); }); q.b.forEach(c => D.path(g, c.map(P), 'rgba(225,232,255,' + .85 * al + ')', thick * .55)); D.path(g, q.a.map(P), 'rgba(255,255,255,' + al + ')', thick); g.restore(); }
        /* hills and a village between you and the storm */
        [[.72, 26, .011, '#141a33'], [.8, 20, .017, '#0e1328'], [.9, 14, .023, '#080c1b']].forEach(([y, s, f, c], j) => { const L1 = Math.round(60 * lit / (j + 1)); g.fillStyle = L1 > 1 ? D.mixed(c, '#8f9fe0', Math.min(.5, lit * .5 / (j + 1))) : c; g.beginPath(); g.moveTo(-6, H + 6); for (let x = -6; x <= w + 6; x += 6) g.lineTo(x, H * y - s * (.6 * Math.sin(x * f + j * 2) + .4 * Math.sin(x * f * 2.3 + j)) * (sm ? .8 : 1)); g.lineTo(w + 6, H + 6); g.fill(); }); for (let j = 0; j < (sm ? 9 : 16); j++) { const x = (.04 + .92 * (j + .7 * r()) / (sm ? 9 : 16)) * w, q = (sm ? 7 : 9) + 5 * r(), y = H - (sm ? 9 : 15) - 3 - 6 * r(); g.fillStyle = D.mixed('#0b1020', '#7683b8', Math.min(.4, lit * .4)); g.fillRect(x - q, y - q * .9, q * 2, q * 2); g.beginPath(); g.moveTo(x - q * 1.25, y - q * .85); g.lineTo(x, y - q * 1.75); g.lineTo(x + q * 1.25, y - q * .85); g.fill(); [-.5, .3].forEach(k => { if (r() < .7) { g.fillStyle = 'rgba(255,205,120,' + (.6 + .35 * r()) + ')'; g.fillRect(x + k * q, y - q * .4, q * .32, q * .38); } }); }
        g.restore();
        /* the window */
        const f = sm ? 9 : 15; g.save(); g.translate(shake, shake * .5); g.fillStyle = '#3b2a25'; [[-4, -4, w + 8, f + 4], [-4, -4, f + 4, H + 4], [w - f, -4, f + 4, H + 4], [-4, H - f, w + 8, f]].forEach(q => g.fillRect(...q)); if (!sm) g.fillRect(w / 2 - 4, 0, 8, H); D.box(g, f, f, w - 2 * f, H - 2 * f, 0, null, '#6d5046', 1.5); g.fillStyle = D.fade(g, 0, H - f, 0, H + 3, ['#7a594c', '#4b352d']); g.fillRect(-4, H - f, w + 8, f); g.restore();
        D.lcd(g, w / 2 + (sm ? 0 : w * .25), f + (sm ? 22 : 26), flash ? L.fix(Math.min(flash.t, T), 1) + ' s' : seen === i() && seen >= 0 ? L.fix(STORM[seen][1], 1) + ' s' : '0.0 s', { s: sm ? 19 : 23, c: a >= 0 || (!flash && seen === i()) ? '#8ff5c8' : '#ffe08a' }); D.text(g, hour(), f + 12, f + 18, { s: sm ? 15 : 17, b: 700, c: '#fff', halo: '#000' }); if (a >= 0 && a < 2.2) D.text(g, 'thunder', w * (sm ? .28 : .25), H * .5, { s: sm ? 24 : 30, b: 700, a: 'center', c: 'rgba(255,224,150,' + Math.min(1, 2.2 - a).toFixed(2) + ')', halo: '#000' });
        /* the line with the distances */
        const x0 = sm ? 26 : 44, x1 = w - (sm ? 18 : 34), X = d => x0 + (x1 - x0) * d / 5000, y = h - 34; g.fillStyle = '#0b0f1f'; g.fillRect(0, H, w, strip); D.line(g, x0, y, x1, y, '#dfe6ff', 2); [0, 1, 2, 3, 4, 5].forEach(q => { D.line(g, X(q * 1000), y - 4, X(q * 1000), y + 5, '#dfe6ff', 1.6); D.text(g, q ? q + ' km' : 'you', Math.min(X(q * 1000), w - 19), y + 18, { s: 12.5, b: q ? 400 : 700, a: 'center', c: q ? D.c.soft : '#fff' }); });
        const hx = x0, s = sm ? .85 : 1; g.fillStyle = '#e9edf8'; g.fillRect(hx - 11 * s, y - 17 * s, 22 * s, 17 * s); g.beginPath(); g.moveTo(hx - 15 * s, y - 16 * s); g.lineTo(hx, y - 31 * s); g.lineTo(hx + 15 * s, y - 16 * s); g.fillStyle = '#c9564f'; g.fill(); D.box(g, hx - 3.5 * s, y - 12 * s, 7 * s, 7 * s, 1, '#ffd98a');
        const cloud = (d, name, al, up) => { const x = X(d), yy = y - 19 - (up || 0); g.globalAlpha = al; [[-9, 1, 7], [0, -3, 9], [9, 1, 7]].forEach(([p, q, R]) => D.dot(g, x + p, yy + q, R, '#97a3cc')); D.box(g, x - 15, yy, 30, 8, 4, '#97a3cc'); g.beginPath(); g.moveTo(x + 2, yy + 5); g.lineTo(x - 4, yy + 13); g.lineTo(x, yy + 13); g.lineTo(x - 2, yy + 19); g.lineTo(x + 5, yy + 10); g.lineTo(x + 1, yy + 10); g.closePath(); g.fillStyle = D.c.gold; g.fill(); g.globalAlpha = 1; D.text(g, name, up ? x + 21 : x, up ? yy : yy - 21, { s: 12.5, b: 700, a: up ? 'left' : 'center', c: '#fff' }); };
        for (let j = 0; j < m.n; j++) cloud(V * STORM[j][1], STORM[j][0], done('over') ? .45 : .6 + .4 * (j === m.n - 1)); if (done('over')) cloud(0, '8:08', 1, 25); if (m.n < 3 && v.d > 0) { const x = X(Math.min(5000, v.d)); D.line(g, x, y - 34, x, y + 4, D.c.gold, 2, [4, 4]); D.dot(g, x, y, 4.5, D.c.gold); }
      }
    };
  };

  L.stop({
    id: 'finale', title: 'Seeing with echoes', why: 'Light does not reach the bottom of the sea. How can you still draw a map of it?', min: 35, last: true,
    gist: 'If you know how fast a wave runs, its time tells you the distance. An echo goes there and back, so only half of the distance counts.',
    blocks: [
      { t: 'lab', sim: 'sonar', title: 'What lies below?', intro: 'You are on a research ship. The ship sends a short sound down, a ping, and waits for the echo from the sea floor. The pings take as long as in real life. In sea water sound runs at 1,540 m/s, and heights are drawn larger than they are.' },

      { t: 'text', title: 'Time becomes distance', body: [
        '<p>As long as the material stays the same, sound runs at a steady speed. So every time you measure is also a distance:</p><div class="eq">*d* = *vt* <small>when the sound comes one way, like thunder</small></div><div class="eq">*d* = ' + F('*vt*', '2') + ' <small>when it goes there and back, like an echo. *v* is the speed of sound in that material, and *t* is the time.</small></div>',
        '<p>Finding things with echoes under water is called <b>sonar</b>. So far, ships have mapped only about a quarter of the sea floor with it. Dolphins hunt like this, hospitals look into the body with echoes, and mechanics find cracks inside steel parts.</p><p>Next comes a sound that runs only one way.</p>'] },

      { t: 'lab', sim: 'storm', title: 'How close is the storm?', intro: 'A storm is out there in the dark, and you sit safely inside at the window. A flash is here at once. The thunder takes its time. The air is at 20 \u00b0C. You can count along: \u201cone Mississippi, two Mississippi\u201d.' },

      { t: 'text', title: 'When to go inside', body: [
        '<p>Lightning can strike 10 km and more away from its storm. If you can hear the thunder, you are close enough to be hit. Go into a building, or into a car with a metal roof and closed windows, and stay there until 30 minutes after the last thunder.</p>'] },

      { t: 'faded', title: 'A look into the body', ask: 'A scanner in a hospital sends ultrasound of 3,500,000 Hz into the body. Your body is mostly salt water, so sound runs in it about as fast as in the sea: at 1,540 m/s.', lines: [
        { line: 'How long is one wave, in millimeters?', ans: .44, unit: 'mm', traps: [[.098, '343 m/s is the speed in air. In the body it is 1,540 m/s.'], [.00044, 'That is the length in meters. One meter is 1,000 mm.'], [2272.7, 'You divided the wrong way around. Divide the speed by the frequency.']], hint: '*\u03bb* = *v* / *f*. That gives meters, and one meter is 1,000 mm.', steps: ['*\u03bb* = 1,540 m/s / 3,500,000 Hz = 0.00044 m', 'One meter is 1,000 mm, so that is 0.44 mm.'], say: 'Right. The scanner can only show things that are larger than about one wave. That is why it needs such a high frequency.' },
        { line: 'An echo comes back after 0.00013 s. How deep is the place it comes from, in centimeters?', ans: 10.01, unit: 'cm', traps: [[20.02, 'That is the distance in and out. The place is only half as deep.'], [.1001, 'That is the depth in meters. One meter is 100 cm.'], [2.2295, '343 m/s is the speed in air. In the body it is 1,540 m/s.']], hint: 'Speed times time is the distance in and out. Take half of it, and change meters to centimeters.', steps: ['1,540 m/s \u00d7 0.00013 s = 0.2002 m, in and out', '0.2002 m / 2 = 0.1001 m = 10 cm'], say: 'Right. From thousands of such echoes the scanner draws a picture, many times per second.' }] },

      { t: 'order', title: 'Put the story together', ask: 'A scanner looks at the blood in an artery, a large blood vessel. Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to happen before this.', say: 'That is almost the whole unit in five sentences.', items: [
        ['A small plate in the scanner vibrates 3,500,000 times per second.', 'stop 1'],
        ['It passes this vibration on to the skin, and a wave runs into the body.', 'stop 2'],
        ['The wave meets the blood in an artery, and a small part of it bounces back.', 'stop 3'],
        ['The echo gets back to the scanner, and its time tells how deep the artery lies.', 'stop 4'],
        ['This echo also has a slightly higher frequency than the wave that was sent, so the blood flows toward the scanner.', 'stop 6']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['swing', 'wave', 'ripple', 'hear', 'loud', 'doppler']) },

      { t: 'tell', ask: 'A bat hunts in complete darkness. How does it know where a moth is, and whether the moth is flying away?', model: 'The bat calls, and its call bounces off the moth and comes back as an echo. Sound runs at about 343 m/s in air. So the time of the echo tells the bat how far away the moth is: the longer it takes, the farther away. If the moth flies away, the echo has a lower note than the call. That is the Doppler effect.', points: ['The call bounces off the moth and comes back as an echo.', 'The time of the echo tells how far away the moth is.', 'If the moth flies away, the note of the echo is lower (Doppler effect).'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
