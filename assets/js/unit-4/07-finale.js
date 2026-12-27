/* The finale. Water behind a dam lights a town, and a truck without brakes has to be stopped. Both times: calculate first, then test. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u4, G = U.G, C = U.c, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), near = (y, a, k) => Math.abs(y - a) <= (k || .012) * a;

  /* ---------- 1: the dam ---------- */
  const FALL = 40, FLOW = 50, GOOD = .9, HOME = 1.2, ONE = 1000 * G * FALL, POWER = FLOW * ONE * GOOD / 1e6, HOMES = POWER * 1000 / HOME; /* m, m^3 in a second, share, kW, J, MW */
  L.sims.dam = lab => {
    let run = false, t = 0, spin = 0, glow = 0; const M = lab.memo.t, job = () => !M.one ? 1 : !M.power ? 2 : !M.homes ? 3 : 4, goal = () => [0, .012, .3, .96][job() - 1], open = () => ['P', 'N'].forEach((k, i) => lab.enable(k, job() > i + 1));
    const test = () => {
      const j = job(), y = lab.v[['E', 'P', 'N', 'N'][j - 1]], no = s => lab.note(s, 'no'); if (j < 4 && !y) return no('The water runs, but nothing happens. Type your result first.');
      if (j === 1) { if (near(y, ONE)) { lab.hit('one'); open(); } else no(near(y, ONE / G) ? 'You multiplied mass and height. The factor *g* is missing: *PE* = *mgh*.' : near(y, ONE / 1000) ? 'That is for 1 kg. One cubic meter of water is 1,000 kg.' : near(y, 1000 * G) ? 'That is the weight in newtons. Multiply it by the height.' : near(y, ONE / 10) || near(y, ONE / 100) ? 'The digits are right. Count the zeros again.' : y < ONE ? 'The water gives more than that. Use *PE* = *mgh* with 1,000 kg and 40 m.' : 'The water gives less than that. Use *PE* = *mgh* with 1,000 kg and 40 m.'); }
      else if (j === 2) { if (near(y, POWER, .006)) { lab.hit('power'); open(); } else no(y >= 40 ? 'Type it in megawatts. One megawatt is 1,000,000 W.' : near(y, POWER / GOOD) ? 'That is all the energy of the water. Only 90% of it goes into the wires.' : near(y, POWER / GOOD / GOOD) ? 'You divided by 0.90. A part is lost, so the power has to get smaller.' : near(y, POWER / 9, .03) ? 'That is the part that is lost. How much is left?' : near(y, POWER / FLOW, .16) ? 'That is for 1 m^{3} in every second. Here 50 m^{3} fall in every second.' : 'Not yet. Multiply the energy of 1 m^{3} by 50, and take 90% of it. That is the energy in every second.'); }
      else if (j === 3) { if (near(y, HOMES)) lab.hit('homes'); else no(y < 100 ? 'You divided megawatts by kilowatts. One megawatt is 1,000 kilowatts.' : near(y, HOMES / GOOD) ? 'You used all the energy of the water. Only 90% of it goes into the wires.' : near(y, HOMES * HOME * HOME) ? 'You multiplied by 1.2. How many times does 1.2 kW fit into the power of the plant?' : near(y, HOMES * HOME) ? 'That would be 1.0 kW for each home. Here it is 1.2 kW.' : near(y, HOMES / 10) || near(y, HOMES / 100) ? 'The digits are right. Count the zeros again.' : 'Not yet. Write the power in kilowatts and divide it by 1.2 kW.'); }
    };
    return {
      controls: [
        { k: 'E', name: 'Energy of 1 m^{3} of water', min: 0, max: 1000000, step: 1000, jump: 10000, def: 0, unit: 'J', dec: 0, typed: true },
        { k: 'P', name: 'Electric power of the plant', min: 0, max: 40, step: .1, def: 0, unit: 'MW', dec: 1, typed: true },
        { k: 'N', name: 'Number of homes', min: 0, max: 40000, step: 100, def: 0, unit: 'homes', dec: 0, typed: true },
        { k: 'go', type: 'button', name: 'Open the gate', main: true, press() { if (run) return; t = 0; run = true; lab.note(''); } }],
      start() { open(); glow = goal(); },
      meters: [{ name: 'Water', val: () => job() === 1 ? '1\u00a0m^{3}' : '50\u00a0m^{3}/s' }, { name: 'It falls', val: () => '40\u00a0m' }, { name: 'One home uses', val: () => '1.2\u00a0kW' }].map(m => ({ ...m, val: () => L.mk(m.val()) })),
      tasks: [
        { id: 'one', ask: 'The gate lets 1 m^{3} of water fall. That is 1,000 kg, and it falls 40 m. How much energy does it give? Work it out on paper, type it in, and open the gate.', hint: 'High water has potential energy: *PE* = *mgh*.', say: '392,000 J, and the first house has light. This one cubic meter keeps it going for about five minutes.' },
        { id: 'power', ask: 'Now 50 m^{3} fall in <i>every second</i>, and 90% of their energy goes into the wires. What is the electric power in megawatts?', hint: 'How many joules fall in every second? Take 90% of them. A joule in every second is a watt, and 1,000,000 W are 1 MW.', say: '17.6 MW. The water gives 19.6 million joules in every second. The rest warms the generator, the pipe and the water.' },
        { id: 'homes', ask: 'One home uses 1.2 kW on average. How many homes can this plant supply?', hint: 'Write the power in kilowatts first. Then find how many times 1.2 kW fits into it.', say: '14,700 homes. The whole valley has light, and it began with the Sun that lifted the water.' }
      ],
      height: w => w < 600 ? 350 : 390,
      describe: () => 'A dam at night. The lake lies 40 meters above the turbine. In the valley stands a town. ' + ['It is dark.', 'One house has light.', 'The streets and some houses have light.', 'All windows have light.'][job() - 1],
      /* The water needs about 2.9 s for the 40 m, here as well. */
      tick(dt) { if (run) { t += dt; spin += dt * clamp((t - 1.6) * 5, 0, 9) * (job() === 1 ? clamp(3.6 - t, 0, 1) : 1); if (t > 3.4) { run = false; test(); } } const q = goal(); if (Math.abs(q - glow) > .002) glow += Math.sign(q - glow) * Math.min(Math.abs(q - glow), dt * .28); return run || Math.abs(q - glow) > .002; },
      draw(g, w, h) {
        const sm = w < 600, yb = h - (h < 300 ? 44 : 54), yt = Math.round(h * .22), k = (yb - yt) / FALL, dx = Math.round(w * (sm ? .23 : .2)), wide = (sm ? .72 : .85) * (yb - yt) * .42, tx = dx + wide + (sm ? 17 : 30), x0 = tx + (sm ? 46 : 84), live = run || job() > 2, r = Math.min(sm ? 13 : 19, k * 4.2);
        g.fillStyle = D.fade(g, 0, 0, 0, yb, ['#03050d', '#0a1230', '#1b2a5c']); g.fillRect(0, 0, w, h); D.stars(g, w, yb * .7, sm ? 50 : 110, 'dam'); D.planet(g, w - (sm ? 34 : 70), sm ? 32 : 44, sm ? 11 : 16, 'moon');
        const cut = (u, f, p) => .6 * (1 - Math.abs(Math.sin(u * 5.2 * f + p))) + .27 * (1 - Math.abs(Math.sin(u * 12.7 * f + p * 2))) + .13 * (1 - Math.abs(Math.sin(u * 29 * f + p * 3))); [[.74, ['#4a5a9e', '#1c2759'], 1, 1.9], [.45, ['#24306a', '#0f1740'], 1.5, .4]].forEach(([q, c, f, p]) => { g.beginPath(); g.moveTo(0, yb); for (let i = 0; i <= 160; i++) g.lineTo(w * i / 160, yb - (yb - 24) * q * (.18 + .7 * cut(i / 160, f * (sm ? .62 : 1), p))); g.lineTo(w, yb); g.fillStyle = D.fade(g, 0, yb - (yb - 24) * q * .8, 0, yb, c); g.fill(); });
        if (glow > .02) D.glow(g, (x0 + w) / 2, yb - 10, (w - x0) * .8, [255, 190, 100], .5 * glow);

        /* the town, first dark, and its light in the river */
        const town = () => { U.town(g, x0 + 26, w - 6, yb - (sm ? 11 : 16), sm ? 32 : 46, { small: true, lit: glow > .02 ? glow : 0, key: 'back' }); U.town(g, x0 + 26, w - 6, yb, sm ? 25 : 34, { small: true, lit: glow > .02 ? glow : 0, key: 'front' }); const s = sm ? 20 : 27; g.fillStyle = '#26305e'; g.fillRect(x0 - 2, yb - s * .62, s * .9, s * .62); g.beginPath(); g.moveTo(x0 - 5, yb - s * .6); g.lineTo(x0 - 2 + s * .45, yb - s); g.lineTo(x0 + s * .9 + 1, yb - s * .6); g.fill(); [.14, .54].forEach(q => { const on = job() > 1; if (on) D.glow(g, x0 - 2 + s * (q + .1), yb - s * .33, s * .5, [255, 210, 120], .55); D.box(g, x0 - 2 + s * q, yb - s * .44, s * .22, s * .24, .5, on ? '#ffe09a' : 'rgba(120,134,190,.2)'); }); };
        g.fillStyle = D.fade(g, 0, yb, 0, h, ['#16285c', '#070c20']); g.fillRect(dx, yb, w - dx, h - yb); g.save(); g.beginPath(); g.rect(dx, yb + 3, w - dx, h - yb); g.clip(); g.translate(0, 2 * yb + 3); g.scale(1, -1); g.globalAlpha = .28; town(); g.restore(); D.line(g, dx, yb + 1.5, w, yb + 1.5, '#39497f', 3); town(); if (live) D.glow(g, tx + r * 2.3, yb + 7, r * 1.5, [190, 220, 255], .4);
        /* the river moves while water falls */
        for (let i = 0; i < (sm ? 12 : 24); i++) { const f = (i * .377 + (live ? spin * .012 : 0)) % 1, y = yb + 9 + ((i * 7) % Math.max(8, h - yb - 14)); D.line(g, tx + (w - tx) * f, y, tx + (w - tx) * f + 9 + (i % 4) * 5, y, 'rgba(150,190,255,.28)', 1.3); }

        /* lake, dam and pipe, cut open */
        g.fillStyle = D.fade(g, 0, yt, 0, yb, ['#4a9be8', '#1b4a96', '#0c2350']); g.beginPath(); g.moveTo(0, yt); g.lineTo(dx, yt); g.lineTo(dx, h); g.lineTo(0, h); g.fill(); D.line(g, 0, yt, dx, yt, '#bfe3ff', 1.8); g.beginPath(); g.moveTo(0, h); g.lineTo(0, yb - k * 9); g.quadraticCurveTo(dx * .5, yb - k * 3, dx, yb + 2); g.lineTo(dx, h); g.fillStyle = '#141b36'; g.fill();
        g.beginPath(); g.moveTo(dx, h); g.lineTo(dx, yt - 9); g.lineTo(dx + (sm ? 9 : 14), yt - 9); g.quadraticCurveTo(dx + wide * .38, yt + (yb - yt) * .45, dx + wide, yb + 3); g.lineTo(dx + wide, h); g.closePath(); g.fillStyle = D.fade(g, dx, 0, dx + wide, 0, ['#9aa3bf', '#6d7699', '#474f70']); g.fill(); g.strokeStyle = 'rgba(220,226,245,.5)'; g.lineWidth = 1; g.stroke(); g.save(); g.clip(); for (let q = 0; q < 14; q++) D.line(g, dx, yt + 6 + q * k * 4, w, yt + 6 + q * k * 4, 'rgba(30,38,70,.22)', 1); g.restore(); if (job() > 2) { D.glow(g, dx + (sm ? 5 : 7), yt - 15, sm ? 16 : 22, [255, 214, 130], .8); } D.line(g, dx + (sm ? 5 : 7), yt - 9, dx + (sm ? 5 : 7), yt - 16, '#c3cae2', 1.4); D.dot(g, dx + (sm ? 5 : 7), yt - 16, 2, job() > 2 ? '#fff3cf' : '#5c6690');
        const p0 = [dx - 1, yt + k * 6], p1 = [dx + wide * .42, yt + k * 13], p2 = [tx - r * .4, yb - r * 1.1], P = f => [(1 - f) ** 2 * p0[0] + 2 * f * (1 - f) * p1[0] + f * f * p2[0], (1 - f) ** 2 * p0[1] + 2 * f * (1 - f) * p1[1] + f * f * p2[1]], pipe = Array.from({ length: 21 }, (_, i) => P(i / 20)), pw = clamp(k * 2.6, 9, 15); D.path(g, pipe, '#c3cae2', pw + 3.5); D.path(g, pipe, '#0c1430', pw); if (live && job() > 1) { D.path(g, pipe, '#3f8fe6', pw - 2); for (let i = 0; i < 9; i++) { const f = ((i / 9 + spin * .035) % 1) ** 1.6, [a, b] = P(f), [c, d] = P(Math.min(1, f + .05)); D.line(g, a, b, c, d, 'rgba(225,240,255,.85)', 2); } }
        /* one cubic meter, drawn larger than it is */
        if (job() === 1 || (M.one && !M.power && !run)) { const s = sm ? 11 : 15, f = run ? clamp(t / 2.6, 0, 1) ** 2 : 0, [a, b] = run ? P(f) : [dx - s * 1.5, yt + k * 6]; if (!run || f < 1) { D.glow(g, a, b, s * 1.9, [130, 200, 255], .7); g.save(); g.translate(a, b); g.rotate(run ? .5 * f : 0); D.box(g, -s / 2, -s / 2, s, s, 2, '#a9dcff', '#fff', 1.4); g.restore(); if (!run && job() === 1) D.text(g, '1 m\u00b3', a - s * .2, b + s + 5, { a: 'center', s: 13, b: 700, c: '#fff', halo: '#0c2350' }); } }
        /* turbine and generator */
        const bx = tx - r * 1.5, bw = r * 3.4; D.box(g, bx, yb - r * 2.7, bw, r * 2.7 + 3, 3, 'rgba(20,27,56,.95)', '#8b94b8', 1.5); D.box(g, bx - 3, yb - r * 2.9, bw + 6, r * .42, 2, '#8b94b8'); if (live) D.glow(g, tx, yb - r * 1.1, r * 2, [120, 190, 255], .45); D.dot(g, tx, yb - r * 1.1, r, '#0a1026'); D.ring(g, tx, yb - r * 1.1, r, '#dfe5f6', 1.8); for (let i = 0; i < 8; i++) { const a = spin + i * Math.PI / 4; D.line(g, tx, yb - r * 1.1, tx + Math.cos(a) * r * .85, yb - r * 1.1 + Math.sin(a) * r * .85, i % 2 ? '#8fc6ff' : '#dfe5f6', 2.2); } D.dot(g, tx, yb - r * 1.1, r * .24, '#fff'); D.text(g, 'turbine', tx + (sm ? 4 : 0), yb + (h < 300 ? 14 : 17), { a: 'center', s: 12.5, b: 600, c: '#fff', halo: '#0a1026' });
        /* the wires to the town */
        const y1 = yb - r * 3.6, a0 = [bx + bw * .7, yb - r * 2.9], a1 = [(bx + bw + x0) / 2 + 2, y1 - r * .8], a2 = [x0 + 6, yb - (sm ? 20 : 27)]; D.line(g, a1[0], a1[1] - 4, a1[0] - 4, yb, '#7a83aa', 1.4); D.line(g, a1[0], a1[1] - 4, a1[0] + 4, yb, '#7a83aa', 1.4); D.line(g, a1[0] - 6, a1[1], a1[0] + 6, a1[1], '#7a83aa', 1.6); [[a0, a1], [a1, a2]].forEach(([p, q]) => { g.beginPath(); g.moveTo(...p); g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 7, ...q); g.strokeStyle = job() > 1 && glow > .005 ? '#ffd98a' : '#5c6690'; g.lineWidth = 1.5; g.stroke(); });
        /* 40 m, from the lake down to the turbine */
        const mx = sm ? 23 : 34, low = yb - r * 1.1, mid = (yt + low) / 2; D.line(g, mx - 9, low, tx - r - 3, low, 'rgba(255,255,255,.55)', 1.2, [4, 4]); D.arrow(g, mx, mid - 12, mx, yt + 2, '#fff', 1.8); D.arrow(g, mx, mid + 12, mx, low - 1, '#fff', 1.8); D.text(g, '40 m', mx, mid, { a: 'center', s: 14, b: 700, c: '#fff', halo: '#123a7c' });
      }
    };
  };

  /* ---------- 2: a truck without brakes ---------- */
  const V0 = 30, HOLD = .4, START = 30, LEN = 18, ANG = Math.atan(1 / 2), HIGH = V0 * V0 / 2 / G, LONG = HIGH / HOLD, MASS = { empty: 15000, full: 36000 }; /* m/s, share of the weight, m of road before it, length of the truck, slope of the ramp, m, m, kg */
  /* (x, y) is on the road below the middle of the truck, l its length, a the slope */
  const truck = (g, x, y, l, a, full, turn) => {
    const p = (u, v) => [u * l, v * l]; g.save(); g.translate(x, y); g.rotate(-a); if (full) { g.beginPath(); g.moveTo(...p(-.46, -.21)); g.quadraticCurveTo(...p(-.33, -.31), ...p(-.2, -.27)); g.quadraticCurveTo(...p(-.05, -.34), ...p(.1, -.27)); g.quadraticCurveTo(...p(.17, -.27), ...p(.2, -.21)); g.closePath(); g.fillStyle = '#c39a5e'; g.fill(); }
    g.beginPath(); g.moveTo(...p(-.49, -.23)); g.lineTo(...p(.215, -.23)); g.lineTo(...p(.2, -.075)); g.lineTo(...p(-.47, -.075)); g.closePath(); g.fillStyle = D.fade(g, 0, -l * .23, 0, -l * .07, ['#dfe5f6', '#8b94b8']); g.fill(); [-.35, -.2, -.05, .1].forEach(u => D.line(g, ...p(u, -.225), ...p(u, -.08), 'rgba(40,48,80,.35)', 1)); D.box(g, -l * .48, -l * .08, l * .96, l * .025, 0, '#2b3150');
    g.beginPath(); g.moveTo(...p(.24, -.06)); g.lineTo(...p(.24, -.25)); g.quadraticCurveTo(...p(.25, -.285), ...p(.29, -.285)); g.lineTo(...p(.36, -.285)); g.quadraticCurveTo(...p(.39, -.28), ...p(.41, -.18)); g.lineTo(...p(.48, -.165)); g.quadraticCurveTo(...p(.5, -.155), ...p(.5, -.06)); g.closePath(); g.fillStyle = D.fade(g, 0, -l * .28, 0, -l * .05, ['#ff8a6a', '#d9402f', '#7d1f22']); g.fill(); g.beginPath(); g.moveTo(...p(.3, -.255)); g.lineTo(...p(.355, -.255)); g.lineTo(...p(.385, -.18)); g.lineTo(...p(.3, -.18)); g.closePath(); g.fillStyle = '#10162c'; g.fill(); D.dot(g, l * .485, -l * .1, l * .016, '#fff2c4');
    [-.4, -.31, .17, .3, .43].forEach(u => { const r = l * .043; D.dot(g, u * l, -r, r, '#10131f'); D.ring(g, u * l, -r, r, '#565e80', Math.max(1, l * .008)); D.line(g, u * l - Math.cos(turn) * r * .6, -r - Math.sin(turn) * r * .6, u * l + Math.cos(turn) * r * .6, -r + Math.sin(turn) * r * .6, '#aeb6d2', Math.max(1, l * .01)); }); g.restore();
  };

  L.sims.ramp = lab => {
    let run = false, over = false, t = 0; const bed = () => lab.v.kind === 'bed', want = () => bed() ? LONG : HIGH, brake = () => bed() ? HOLD * G : G * Math.sin(ANG), size = () => lab.v.said, fits = () => Math.abs(size() - want()) < want() * .013, path = () => { const q = fits() ? want() : size(); return bed() ? q : q / Math.sin(ANG); };
    /* how far the front of the truck is along the road at the time q, and how fast. 0 is where the ramp or the gravel begins. */
    const far = q => { const T = START / V0; if (q < T) return [-START + V0 * q, V0]; const a = brake(), z = q - T, end = path(), s = V0 * z - a * z * z / 2, stop = V0 / a; if (V0 * V0 / 2 / a <= end + 1e-6) return z >= stop ? [V0 * V0 / 2 / a, 0] : [s, V0 - a * z]; const v = Math.sqrt(V0 * V0 - 2 * a * end), ze = (V0 - v) / a; return z < ze ? [s, V0 - a * z] : [end + v * (z - ze), v]; };
    const done = () => {
      run = false; over = true; const y = size(), w = want(), no = s => lab.note(s, 'no'), high = !bed(), v = far(99)[1];
      if (fits()) { lab.note(high ? 'It stops exactly at the end of the ramp. Without friction it would now roll back down.' : 'It stops exactly at the end of the gravel, and it stays there.', 'ok'); lab.hit(high ? 'high' : 'bed'); if (lab.v.load === 'full' && lab.memo.t.high && lab.memo.t.bed) lab.hit('full'); return; }
      if (near(y, V0 * V0 / G / (high ? 1 : HOLD))) return no('You forgot the \u00bd in \u00bd*mv*^{2}. That made it twice as ' + (high ? 'high' : 'long') + ' as it has to be.'); if (high && (near(y, V0 / 2 / G, .05) || near(y, V0 / G, .04))) return no('The speed counts squared: \u00bd*mv*^{2} = *mgh*.'); if (!high && near(y, HIGH)) return no('That would be right if the gravel held the truck back with its whole weight. It is only 40% of that.'); if (!high && near(y, HIGH * HOLD)) return no('You multiplied by 0.40. But a weaker force needs a longer distance.');
      no(v > 0 ? 'The truck comes out at the end with ' + L.fix(v, 0) + ' m/s. The ' + (high ? 'ramp is too low.' : 'gravel is too short.') : 'The truck stops, but the ' + (high ? 'ramp is higher' : 'gravel is longer') + ' than it has to be. Work out where it stops.');
    };
    return {
      controls: [
        { k: 'kind', type: 'pick', name: 'What stops it', def: 'ramp', options: [['ramp', 'Smooth ramp'], ['bed', 'Level gravel']] },
        { k: 'said', name: 'Your result', min: 1, max: 250, step: .1, jump: 1, def: 20, unit: 'm', dec: 1, typed: true },
        { k: 'load', type: 'pick', name: 'Truck', def: 'empty', options: [['empty', 'Empty, 15,000 kg'], ['full', 'Full, 36,000 kg']] },
        { k: 'go', type: 'button', name: 'Let it roll', main: true, press() { t = 0; over = false; run = true; lab.note(''); } }],
      change() { run = over = false; t = 0; lab.note(''); },
      meters: [{ name: 'Speed', val: () => L.fix(run || over ? far(t)[1] : V0, 1) + '\u00a0m/s' }, { name: '<span style="color:' + C.ke + '">Kinetic energy</span>', val: () => U.n(MASS[lab.v.load] * (run || over ? far(t)[1] : V0) ** 2 / 2e6, 2) + '\u00a0MJ' }],
      tasks: [
        { id: 'high', ask: 'The brakes fail at 30 m/s. How high must a ramp without friction be, so that the truck stops just at its end? Work it out on paper, type it in, and let it roll.', hint: 'At the end all the kinetic energy has become potential energy: \u00bd*mv*^{2} = *mgh*. The mass cancels.', say: '45.9 m. That is as high as a house with 15 floors. So real escape ramps hardly ever use height alone.' },
        { id: 'bed', ask: 'Now a level bed of deep gravel. It holds the truck back with 40% of its weight. How long must the bed be?', hint: 'The gravel has to take away all the kinetic energy: \u00bd*mv*^{2} = 0.40 \u00d7 *mg* \u00d7 *d*.', say: '114.8 m. The gravel turns all the kinetic energy into heat, so the truck stays where it is. Real beds are often longer, to be safe.' },
        { id: 'full', ask: 'Now load the truck. It is more than twice as heavy. Will the same ramp or the same gravel still stop it? Decide first, then test it.', hint: 'Choose the full truck, leave your result as it is, and let it roll.', say: 'Yes, at the same place. The full truck has 2.4 times the energy, but also 2.4 times the weight that stops it.' }
      ],
      height: w => w < 600 ? 330 : 370,
      describe: () => 'A test truck without a driver rolls at 30 meters per second toward ' + (bed() ? 'a level bed of gravel, ' + L.fix(size(), 1) + ' meters long' : 'a smooth ramp, ' + L.fix(size(), 1) + ' meters high') + '. The truck is ' + lab.v.load + '.' + (over ? far(99)[1] > 0 ? ' It came out at the end.' : ' It stopped.' : ''),
      /* shown twice as fast as it is */
      tick(dt) { if (!run) return false; t += dt * 2; const [s, v] = far(t); if (v === 0 || s > path() + 26) done(); return run; },
      draw(g, w, h) {
        const sm = w < 600, full = lab.v.load === 'full', S = size(), y0 = h - (sm ? 44 : 50), left = sm ? 58 : 108, span = bed() ? S : S / Math.tan(ANG), k = Math.min((w - left - 8) / (START + span + (sm ? 8 : 12)), (y0 - (sm ? 62 : 56)) / (bed() ? 14 : S + 8), sm ? 2.9 : 4.6), X = s => left + (START + s) * k, [s, v] = run || over ? far(t) : [-START + LEN + 1, V0], end = path(), l = LEN * k;
        g.fillStyle = D.fade(g, 0, 0, 0, y0, ['#0a0d22', '#2b2a5c', '#8a4a6a', '#f0a070']); g.fillRect(0, 0, w, y0); D.stars(g, w, h * .3, sm ? 18 : 40, 'ramp'); [[.62, '#3b315f', 1, 2], [.44, '#2a2550', 1.7, 0], [.25, '#1a1a3a', 2.7, 4]].forEach(([a, c, f, p]) => { g.beginPath(); g.moveTo(0, y0); for (let i = 0; i <= 80; i++) { const u = i / 80; g.lineTo(w * u, y0 - y0 * a * (.62 + .24 * Math.sin(u * 6 * f + p) + .1 * Math.sin(u * 17 * f + p * 2) + .04 * Math.sin(u * 41 * f))); } g.lineTo(w, y0); g.fillStyle = c; g.fill(); }); g.fillStyle = '#12142a'; g.fillRect(0, y0, w, h - y0); D.line(g, 0, y0, X(0), y0, '#aab0cc', 2.4);
        const yy = q => bed() ? 0 : q <= 0 ? 0 : Math.min(q, end) * Math.sin(ANG), xx = q => bed() || q <= 0 ? q : q * Math.cos(ANG), r = L.rng(7);
        if (bed()) { const d = Math.max(9, 2.2 * k); g.fillStyle = D.fade(g, 0, y0, 0, y0 + d, ['#8d7f70', '#4c443f']); g.beginPath(); g.moveTo(X(0), y0); g.lineTo(X(S), y0); g.lineTo(X(S) - d * .6, y0 + d); g.lineTo(X(0) + d * .6, y0 + d); g.fill(); for (let i = 0; i < S * (sm ? 1.6 : 2.4); i++) { const a = r(), b = r(); D.dot(g, X(0) + 3 + (X(S) - X(0) - 6) * a, y0 + 1 + (d - 4) * b, 1 + r() * 1.3, ['#c9b8a2', '#a08f7c', '#e6d9c6'][i % 3]); } const q = clamp(s, 0, S); if ((run || over) && q > 0) { g.fillStyle = D.fade(g, X(0), 0, X(q), 0, ['rgba(255,125,77,.75)', 'rgba(255,125,77,.35)']); g.fillRect(X(0), y0, X(q) - X(0), d * .8); } D.line(g, X(S), y0, w, y0, '#aab0cc', 2.4); }
        else { g.beginPath(); g.moveTo(X(0), y0); g.lineTo(X(span), y0 - S * k); g.lineTo(X(span), y0); g.closePath(); g.fillStyle = D.fade(g, 0, y0 - S * k, 0, y0, ['#4c5a86', '#20284a']); g.fill(); D.line(g, X(0), y0, X(span), y0 - S * k, '#cfe6ff', 2.6); }
        /* how high, how long */
        if (bed()) { const y = y0 + Math.max(9, 2.2 * k) + (h < 300 ? 11 : 13); const m = (X(0) + X(S)) / 2, side = (X(S) - X(0)) / 2 < 38; /* the number stands in a gap of the line, or to the right of a short one */ D.line(g, X(0), y, side ? X(S) : m - 31, y, '#fff', 1.4); if (!side) D.line(g, m + 31, y, X(S), y, '#fff', 1.4); [0, S].forEach(q => D.line(g, X(q), y - 5, X(q), y + 5, '#fff', 1.4)); D.text(g, L.fix(S, 1) + ' m', side ? X(S) + 10 : m, y, { a: side ? 'left' : 'center', s: 14, b: 700, c: '#fff' }); }
        else { const x = Math.min(w - 9, X(span) + 9); D.line(g, x, y0, x, y0 - S * k, '#fff', 1.4); [0, S].forEach(q => D.line(g, x - 5, y0 - q * k, x + 5, y0 - q * k, '#fff', 1.4)); D.text(g, L.fix(S, 1) + ' m', x - 10, y0 - Math.min(S * k * .32, S * k - 12) + 4, { a: 'right', s: 14, b: 700, c: '#fff', halo: '#20284a' }); }
        /* a sign for the drivers */
        const sx = X(-7), sy = y0 - (sm ? 34 : 50), sr = sm ? 9 : 13; D.line(g, sx, y0, sx, sy, '#aab0cc', 1.8); g.save(); g.translate(sx, sy); g.rotate(Math.PI / 4); D.box(g, -sr, -sr, 2 * sr, 2 * sr, 2, '#ffd21f', '#2b2410', 1.4); g.restore(); g.beginPath(); g.moveTo(sx - sr * .75, sy + sr * .55); g.lineTo(sx + sr * .75, sy + sr * .55); g.lineTo(sx + sr * .75, sy - sr * .15); g.closePath(); g.fillStyle = '#2b2410'; g.fill(); g.save(); g.translate(sx - sr * .1, sy + sr * .02); g.rotate(-.43); g.fillRect(-sr * .5, -sr * .42, sr * .7, sr * .34); g.fillRect(sr * .24, -sr * .32, sr * .26, sr * .24); g.restore();
        /* The truck: its back and its front are on the road. Beyond the end of the ramp it flies on. */
        const fly = !bed() && s > end + .01, q = fly ? (s - end) / v : 0, at = q => [xx(q), yy(q)], F = fly ? [xx(end) + v * Math.cos(ANG) * q, yy(end) + v * Math.sin(ANG) * q - G * q * q / 2] : at(s), B = at(s - LEN), a = fly ? Math.atan2(v * Math.sin(ANG) - G * q, v * Math.cos(ANG)) : Math.atan2(F[1] - B[1], F[0] - B[0]), tx = X(F[0]) - Math.cos(a) * l / 2, ty = y0 - F[1] * k + Math.sin(a) * l / 2, sink = bed() ? clamp(s / LEN, 0, 1) * clamp((S + LEN - s) / LEN, 0, 1) * .5 * k : 0; if (bed() && run && v > 1 && s > 0 && s < S + LEN) for (let i = 0; i < 18; i++) { const f = (i * .37 + t * 1.7) % 1; D.dot(g, X(Math.min(S, s) - 2 - (i % 5) * 3.4) - f * 16, y0 - Math.sin(f * Math.PI) * (6 + (i % 4) * 4) * v / V0, 1.6, '#e6d9c6'); }
        D.glow(g, tx, ty - l * .15, l * .62, [255, 220, 170], .25); truck(g, tx, ty + sink, l, a, full, s * 2.2);
        /* the energy: as wide as the truck is heavy */
        const cw = (full ? 36 : 15) * (sm ? 1.05 : 1.3), cx = sm ? 27 : 50, H = (y0 - 40) * (sm ? .6 : .64), f = (v / V0) ** 2, moved = 1 - f; U.stack(g, cx - cw / 2, y0 - 3, cw, bed() ? [[H * moved, C.heat, 'heat'], [H * f, C.ke, 'kinetic']] : [[H * moved, C.pe, 'potential'], [H * f, C.ke, 'kinetic']], H); D.text(g, 'energy', cx, y0 - H - 17, { a: 'center', s: 12.5, c: '#fff', halo: '#1a1a3a' }); D.text(g, L.num(MASS[lab.v.load] * V0 * V0 / 2e6) + ' MJ', cx + (sm ? 3 : 0), y0 + 15, { a: 'center', s: 12.5, b: 700, c: '#fff' }); if (run) D.text(g, 'shown twice as fast', w / 2, 15, { a: 'center', s: 12.5, halo: '#0a0d22' });
      }
    };
  };

  L.stop({
    id: 'finale', title: 'Light up a town', why: 'A dark valley, a lake 40 meters above it, and all your knowledge about energy. Can you light every window?', min: 35, last: true,
    gist: 'You can now follow energy from the Sun to a lamp, and you can say how much of it there is at every step. That often gives the answer without knowing any detail in between.',
    blocks: [
      { t: 'lab', sim: 'dam', title: 'The dark valley', intro: 'A town has no electricity. But above it lies a lake behind a dam. The falling water can turn a turbine, and a generator makes electricity from that. Your three results switch on the lights. The cube of water is drawn larger than it is.' },

      { t: 'text', title: 'From the lake to the lamp', body: [
        '<p>You needed only three ideas from this unit:</p><ul><li>High water has <b>potential energy</b>: *mgh*. For 1 m^{3} and 40 m that is 392,000 J.</li><li>Some of it turns into heat on the way. The <b>efficiency</b> tells how much is left.</li><li><b>Power</b> is energy in every second. It tells how many homes have light at the same time.</li></ul>',
        '<p>Real plants work like this one. The biggest ones let thousands of cubic meters fall in every second and supply millions of homes.</p>'] },

      { t: 'lab', sim: 'ramp', title: 'No brakes', intro: 'On a mountain road the brakes of a truck can get so hot that they stop working. For this case there are escape ramps. You plan one. The test truck has no driver. One megajoule (MJ) is 1,000,000 J.' },

      { t: 'text', title: 'Compare the start and the end', body: [
        '<p>You never had to ask how the truck moves in between, or how long it takes. It is enough to compare the energy at the start with the energy at the end:</p><div class="eq">\u00bd*mv*^{2} = *mgh* <small>Smooth ramp: all the kinetic energy becomes potential energy.</small></div><div class="eq">\u00bd*mv*^{2} = *fd* <small>Gravel: the friction force turns all of it into heat.</small></div>',
        '<p>The mass is on both sides, so it cancels. In the gravel it hides in the friction force, because *f* is 0.40 \u00d7 *mg*. But on a smooth ramp the truck would roll back down again. That is why real escape ramps are filled with gravel. It turns the energy into heat, and heat does not push the truck back.</p>'] },

      { t: 'order', title: 'Put the story together', ask: 'How does sunlight get into a lamp? Tap the sentences in the right order.', miss: 'Not yet. Something else has to happen before this.', say: 'That is this unit in six sentences. The energy changed its form again and again, and nothing of it was lost.', items: [
        ['The Sun lifts water into the clouds, and rain fills a lake in the mountains.', 6],
        ['High up behind the dam, the water has potential energy.', 3],
        ['It falls and gets faster. Now it has kinetic energy.', 2],
        ['The fast water pushes the turbine around. It does work.', 1],
        ['The generator turns this work into electric energy, and a small part into heat.', 4],
        ['A lamp in the town uses 10 joules of it in every second.', 5]].map(([s, n]) => [U.row(s), 'stop\u00a0' + n]) },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['work', 'motion', 'coaster', 'losses', 'power', 'sources']) },

      { t: 'tell', ask: 'A friend says: \u201cEnergy is used up when you switch on a lamp.\u201d What do you say?', model: 'Energy is never used up. It only changes its form. The lamp turns electric energy into light and heat. The light falls on the walls and turns into heat as well. In the end all of it is in the room, which is a tiny bit warmer. The energy is still there, but it is spread out, and nobody can use it for a lamp again.', points: ['Energy is not used up. It changes its form.', 'The lamp makes light and heat, and the light turns into heat too.', 'In the end the energy is spread out, so it is hard to use again.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
