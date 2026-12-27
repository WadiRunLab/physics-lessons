/* Stop 3. Pressure under water. OpenStax 11.4 and 11.6 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u5, F = L.frac;

  /* ---------- a sensor in a lake, a slanted cave and a thin pipe ----------
     The water is connected at the bottom, so it stands equally high in all three. Depths in m, pressures in kPa. */
  const MAX = 30, abs = d => U.atm + d * U.g, WHERE = { lake: 'Lake', cave: 'Slanted cave', pipe: 'Thin pipe' };

  U.depthBook = {
    title: 'Pressure at different depths', max: 10, fit: 'line', same: (a, b) => a.d === b.d && a.p === b.p, x: p => p.d, y: p => p.P, cols: [['Depth', p => p.d.toFixed(1) + ' m'], ['Where', p => WHERE[p.p]], ['Absolute pressure', p => '<b>' + p.P + '</b> kPa']],
    axes: { xr: [0, 30], yr: [0, 400], xt: [0, 10, 20, 30], yt: [0, 100, 200, 300, 400], xl: 'depth (m)', yl: 'absolute pressure (kPa)' },
    about: (f, q) => f && new Set(q.map(p => p.d)).size > 2 ? 'Your line: each meter of water adds <b>' + L.fix(f.m, 1) + ' kPa</b>. At the surface it starts at <b>' + L.fix(f.b, 0) + ' kPa</b>.' : 'Record the pressure at other depths too.'
  };

  L.sims.dive = lab => {
    let t = 0, G = null, ping = 0, lx = .2; const seen = () => lab.memo.at = lab.memo.at || {}, d = () => lab.v.d, P = () => Math.round(abs(d())), book = L.notebook(lab, U.depthBook), depths = () => new Set(book.pts().map(p => p.d));
    /* the middle of the slanted cave at a depth, as a part of the width */
    const cave = q => .455 + .3 * q / MAX, side = q => (.34 - .13 * (q / MAX) ** 1.6), spot = () => { const p = lab.v.p; return [G.w * (p === 'pipe' ? .9 : p === 'cave' ? cave(d()) : Math.min(lx, side(d()) - 14 / G.w)), G.y + d() * G.k]; };
    const lay = (w, h) => {
      const T = Math.max(34, h * .115), k = (h - T - 12) / 31.4, y = T, Y = q => y + q * k, B = Y(31), X = q => q * w, p = new Path2D(), bore = 13.5; p.moveTo(-20, y - 30); p.lineTo(X(side(0)), y - 30); for (let q = 0; q <= 31; q += 1) p.lineTo(X(side(q)), Y(q)); p.lineTo(-20, B); p.closePath(); const c = Math.max(15, w * .036); p.moveTo(X(cave(-3)) - c, Y(-3)); p.lineTo(X(cave(-3)) + c, Y(-3)); p.lineTo(X(cave(31)) + c, B); p.lineTo(X(cave(31)) - c, B); p.closePath();
      p.moveTo(X(.9) - bore, y - 30); p.lineTo(X(.9) + bore, y - 30); p.lineTo(X(.9) + bore, B); p.lineTo(X(.9) - bore, B); p.closePath(); p.moveTo(X(.12), Y(28.4)); p.lineTo(X(.9) + bore, Y(28.4)); p.lineTo(X(.9) + bore, B); p.lineTo(X(.12), B); p.closePath(); return { w, h, k, y, B, Y, p, bore, c };
    };
    return {
      controls: [{ k: 'd', name: 'Depth', min: 0, max: MAX, step: .1, jump: .1, def: 5, unit: 'm', dec: 1, typed: true }, { k: 'p', type: 'pick', name: 'Where is the sensor?', def: 'lake', options: Object.entries(WHERE) }, { k: 'rec', type: 'button', name: 'Record', main: true, press: () => { const now = P(), n = book.add({ d: d(), p: lab.v.p, P: now }); lab.note((n ? 'Written down: ' : 'You already have ') + d().toFixed(1) + ' m, ' + now + ' kPa.', 'ok'); const q = [...depths()]; if (q.length > 3) { if (Math.max(...q) - Math.min(...q) >= 10) lab.hit('four'); else lab.note('Your depths are close together. Go at least 10 m deeper or higher for the next one.'); } } }],
      change(k, byHand) { if (k === 'p' && byHand) ping = 1; },
      meters: [{ name: 'Gauge pressure (water)', val: () => L.fix(d() * U.g, 0) + '\u00a0kPa' }, { name: 'Absolute pressure (water and air)', val: () => P() + '\u00a0kPa' }, { name: 'Volume of the balloon', val: () => Math.round(100 * U.atm / abs(d())) + '%' }],
      tasks: [
        { id: 'same', ask: 'Go to a depth of 20 m in the lake, in the slanted cave and in the thin pipe. Where is the pressure greatest?', hint: 'Set the depth to 20 m. Then change only the place.', count: () => Object.keys(seen()).length + ' of 3', say: 'The pressure is the same in all three: 297 kPa. Only the depth counts. It does not matter how wide the water is, or that there is rock right above the sensor.' },
        { id: 'four', ask: 'Record the pressure at four different depths. What does the graph look like?', hint: 'Use the button \u201cRecord\u201d. Choose depths that are far apart.', count: () => Math.min(4, depths().size) + ' of 4', say: 'The points lie on a straight line. Every meter of water adds 9.8 kPa, near the surface and far down.' },
        { id: 'top', ask: 'The line does not start at zero. Go up to the surface and look at the two pressures.', when: () => d() === 0, say: 'At the surface the gauge pressure is 0, but the absolute pressure is 101 kPa. No water presses here yet, only the air.' },
        { id: 'half', ask: 'How deep must you go until the absolute pressure is twice as large as at the surface? Watch the balloon.', hint: 'At the surface it is 101 kPa. Look for 202 kPa. You can also type a depth.', when: () => P() === 2 * U.atm, say: 'At 10.3 m the water presses as hard as all the air above it. Together that makes 202 kPa, and the balloon has shrunk to half its volume.' }
      ],
      height: w => w < 600 ? 380 : 405,
      describe: () => 'A cut through the ground with a wide lake, a slanted cave and a thin pipe. They are joined at the bottom and filled with water. The sensor is in the ' + WHERE[lab.v.p].toLowerCase() + ', ' + d().toFixed(1) + ' meters deep. Gauge pressure ' + Math.round(d() * U.g) + ' kilopascals, absolute pressure ' + P() + ' kilopascals. A balloon next to it has ' + Math.round(100 * U.atm / abs(d())) + ' percent of its volume at the surface.',
      extra: book.extra, start() { lab.ctl.d.box.classList.add('full'); lab.ctl.p.box.classList.add('full'); },
      spot: () => spot(), at: (p, q) => [G.w * (p === 'pipe' ? .9 : p === 'cave' ? cave(q) : .2), G.y + q * G.k], /* for the automatic student */
      grab: (x, y, w, h, r) => { if (!G) return null; const [a, b] = spot(); return Math.hypot(x - a, y - b) < 14 + r ? 'sensor' : null; },
      drag(what, x, y) { let q = Math.max(0, Math.min(MAX, Math.round((y - G.y) / G.k * 10) / 10)); if (Math.abs(q - Math.round(q)) < .25) q = Math.round(q); /* whole meters are easy to hit */ const u = x / G.w, a = side(q), all = [['lake', Math.max(0, u - a)], ['cave', Math.abs(u - cave(q))], ['pipe', Math.abs(u - .9)]].sort((m, n) => m[1] - n[1]); if (all[0][0] === 'lake') lx = Math.max(.05, Math.min(u, a - 14 / G.w)); if (lab.v.p !== all[0][0]) lab.set('p', all[0][0]); lab.set('d', q, true); },
      tick(dt) { t += dt; ping = Math.max(0, ping - dt * 1.6); if (Math.abs(d() - 20) < .05 && !seen()[lab.v.p]) { lab.stay = (lab.stay || 0) + dt; if (lab.stay > .45) { lab.stay = 0; seen()[lab.v.p] = 1; lab.save(); lab.drawTasks(); if (Object.keys(seen()).length === 3) lab.hit('same'); } } else lab.stay = 0; return !L.calm() || ping > 0 || lab.stay > 0; },
      draw(g, w, h) {
        if (w < 120) return; if (!G || G.w !== w || G.h !== h) G = lay(w, h); const { k, y, Y, B, p } = G, sm = w < 600, X = q => q * w, [sx, sy] = spot(), rho = P();
        /* night sky and rock */
        g.fillStyle = D.fade(g, 0, 0, 0, y, ['#050813', '#1b2a52']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .8, 26, 'lake'); g.fillStyle = D.fade(g, 0, y, 0, h, ['#4a4453', '#2c2935', '#17161f']); g.fillRect(0, y - 5, w, h - y + 5); const r = L.rng(31); for (let i = 0; i < 9; i++) { const q = y + 14 + i * (h - y) / 9, pts = []; for (let j = 0; j <= 14; j++) pts.push([w * j / 14, q + 5 * Math.sin(j * .9 + i * 1.7)]); D.path(g, pts, 'rgba(180,170,200,.07)', 2 + 2 * r()); } for (let i = 0; i < 90; i++) D.dot(g, r() * w, y + r() * (h - y), .7 + 1.6 * r(), r() < .5 ? 'rgba(200,190,220,.13)' : 'rgba(0,0,0,.25)');
        for (let a = X(side(0)) + 2; a < w; a += 3) D.line(g, a, y - 4, a + (r() - .5) * 4, y - 6 - r() * 4, r() < .5 ? '#3d8a4a' : '#2a6336', 1.4); [.375, .6, .68, .775, .97].forEach((q, i) => { const s = Math.min(y * .62, 26) * (.8 + .4 * r()), b = y - 5, a = X(q); g.fillStyle = i % 2 ? '#1c3a33' : '#16302c'; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(a, b - s * (1 - j * .24)); g.lineTo(a - s * (.16 + .08 * j), b - s * (.5 - j * .25)); g.lineTo(a + s * (.16 + .08 * j), b - s * (.5 - j * .25)); g.fill(); } });
        /* the hollows and the water in them. The rim is drawn first, so that it shows only on the outside. */
        g.save(); g.beginPath(); g.rect(0, y - 5, w, h); g.clip(); g.strokeStyle = 'rgba(214,208,236,.6)'; g.lineWidth = 3.4; g.stroke(p); g.clip(p); g.fillStyle = D.fade(g, 0, y - 6, 0, h, ['#0b1226', '#05070f']); g.fillRect(0, y - 5, w, h - y + 5); g.restore(); U.water(g, -4, y, w + 8, B - y, { t, amp: 1.6, rays: sm ? 6 : 9, clip: p });
        /* a few fish */
        [[.05, 13, 1], [.115, 14.6, .8], [.07, 16.4, .9]].forEach(([a, q, s], i) => { const m = L.calm() ? 0 : t * .1 + i * 1.9, x = X(a) + Math.sin(m) * w * .03, f = Math.cos(m) >= 0 ? 1 : -1, l = 1.3 * k * s, Q = Y(q) + Math.sin(m * 2.3) * 2; g.beginPath(); g.ellipse(x, Q, l * .5, l * .2, 0, 0, D.TAU); g.moveTo(x - f * l * .4, Q); g.lineTo(x - f * l * .8, Q - l * .24); g.lineTo(x - f * l * .8, Q + l * .24); g.closePath(); g.fillStyle = 'rgba(176,222,246,.55)'; g.fill(); });
        [-1, 1].forEach(s => D.box(g, X(.9) + s * (G.bore + 2) - 2, y - 16, 4, Y(28.4) - y + 16, 1, D.fade(g, 0, y - 16, 0, Y(28.4), ['#d5daea', '#8d93ad', '#4d5268'])));
        /* a boat for the size: 4 m long */
        const bx = X(sm ? .085 : .08), bl = 4.4 * k, by = y + U.wave(bx, t, 1.6); D.person(g, bx - bl * .05, by + bl * .1, 1.75 * k * 1.1, { c: '#ffb04c', sit: true, arms: [30, 40] }); g.beginPath(); g.moveTo(bx - bl / 2, by - bl * .13); g.lineTo(bx + bl / 2, by - bl * .15); g.quadraticCurveTo(bx + bl * .4, by + bl * .09, bx + bl * .28, by + bl * .09); g.lineTo(bx - bl * .34, by + bl * .09); g.closePath(); g.fillStyle = D.fade(g, 0, by - bl * .15, 0, by + bl * .09, ['#d08a4a', '#6d3f1a']); g.fill();
        /* depth scale */
        [10, 20, 30].forEach(q => { D.line(g, 0, Y(q), 8, Y(q), '#dcecff', 1.6); D.text(g, q + ' m', 12, Y(q), { s: 13, c: '#dcecff', halo: '#0a2238' }); }); if (d() > .4) { g.save(); g.clip(p); D.line(g, 0, sy, w, sy, 'rgba(255,255,255,.34)', 1.2, [5, 5]); g.restore(); }
        /* the balloon at the sensor, close up */
        const R = Math.min(w * .112, 5.7 * k), cx = X(.735), cy = Y(7.3), Rb = R * .76, v = U.atm / abs(d()), rb = Rb * Math.cbrt(v); D.line(g, sx, sy, cx, cy, 'rgba(190,205,240,.42)', 1.2); D.dot(g, cx, cy, R, '#081a2c'); D.ring(g, cx, cy, R, '#c4cde6', 2); D.ring(g, cx, cy, Rb, 'rgba(255,255,255,.55)', 1.2, [4, 4]); const gr = g.createRadialGradient(cx - rb * .35, cy - rb * .4, rb * .08, cx, cy, rb); gr.addColorStop(0, '#ffe3e6'); gr.addColorStop(.25, '#ff8f99'); gr.addColorStop(1, '#a61e30'); D.dot(g, cx, cy, rb, gr); g.beginPath(); g.moveTo(cx, cy + rb - 1); g.lineTo(cx - 4, cy + rb + 5); g.lineTo(cx + 4, cy + rb + 5); g.closePath(); g.fillStyle = '#c93344'; g.fill(); D.text(g, Math.round(v * 100) + '%', cx, cy + 1, { a: 'center', s: 15, b: 700, c: '#fff', halo: '#7a1422' });
        /* the sensor with the pressure from all sides */
        const n = 5 + 21 * abs(d()) / abs(MAX); if (ping > 0) D.ring(g, sx, sy, 14 + 40 * (1 - ping), 'rgba(111,227,255,' + ping + ')', 3); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, c = Math.cos(a), s = Math.sin(a); if (d() < .15 && s < 0 || sy + s * (14 + n) > h) continue; D.arrow(g, sx + c * (14 + n), sy + s * (14 + n), sx + c * 14, sy + s * 14, D.c.force, 2.4); } D.handle(g, sx, sy, 'xy', { c: '#123a5c' });
        const left = lab.v.p !== 'lake', tx = sx + (left ? -1 : 1) * (20 + n), ty = Math.max(20, Math.min(h - 26, sy)); D.text(g, rho + ' kPa', tx, ty - 8, { a: left ? 'right' : 'left', s: 16, b: 700, c: '#fff', halo: '#06182a' }); D.text(g, d() ? d().toFixed(1) + ' m deep' : 'at the surface', tx, ty + 9, { a: left ? 'right' : 'left', s: 13, b: 600, c: '#dcecff', halo: '#06182a' });
      }
    };
  };

  /* the two shapes of the guess, both 5 m deep */
  const hole = (g, x, y, w, d) => { g.fillStyle = '#04070f'; g.fillRect(x - w / 2, y - 6, w, d + 6); U.water(g, x - w / 2, y, w, d, { line: true }); D.path(g, [[x - w / 2, y - 6], [x - w / 2, y + d], [x + w / 2, y + d], [x + w / 2, y - 6]], 'rgba(214,208,236,.7)', 2); };
  const basin = (lake, pipe) => L.pic(118, (g, w, h) => {
    const y = 24, d = h - y - 20, both = lake && pipe, mark = x => { D.dot(g, x, y + d - 6, 5, D.c.gold); D.ring(g, x, y + d - 6, 8.5, D.c.gold, 1.4); }; g.fillStyle = D.fade(g, 0, y, 0, h, ['#4a4453', '#1d1b26']); g.fillRect(0, y - 6, w, h); const a = both ? w * .36 : w * .5, W = Math.min(w * (both ? .52 : .78), 210), b = both ? w * .82 : w * .62;
    if (lake) { hole(g, a, y, W, d); mark(a); } if (pipe) { hole(g, b, y, 20, d); mark(b); } const m = lake ? a - W / 2 + 14 : b - 44; D.line(g, m, y + 3, m, y + d - 3, '#fff', 1.4); [y + 3, y + d - 3].forEach(q => D.line(g, m - 4, q, m + 4, q, '#fff', 1.4)); D.text(g, '5 m', m + 7, y + d / 2, { s: 13, b: 600, c: '#fff', halo: '#0a1a2c' });
  }, name(lake, pipe));
  function name(a, b) { return a && b ? 'A wide lake and a thin pipe, both 5 meters deep, with a mark at the bottom of each.' : a ? 'A wide lake, 5 meters deep, with a mark at the bottom.' : 'A thin pipe, 5 meters deep, with a mark at the bottom.'; }

  /* why depth counts: a deeper column of water is heavier */
  const column = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 210 : 236, label: 'Two columns of water on squares of one square meter. The one that is 10 meters high weighs 98,000 newtons, the one that is 20 meters high weighs 196,000 newtons.', cap: 'Each column stands on 1 m^{2}. Twice the depth is twice the weight on the same area, so the pressure is twice as high. (The columns are drawn too wide.)',
    draw(g, w, h) {
      const y = 26, B = h - 34, k = (B - y) / 21, one = (x, q, s) => { const W = Math.max(26, 2.4 * k); g.fillStyle = D.fade(g, 0, y, 0, y + q * k, ['rgba(190,238,255,.5)', 'rgba(120,200,250,.28)']); g.fillRect(x - W / 2, y, W, q * k); D.path(g, [[x - W / 2, y], [x - W / 2, y + q * k], [x + W / 2, y + q * k], [x + W / 2, y]], '#d6f1ff', 1.6); D.arrow(g, x, y + q * k * .32, x, y + q * k - 5, D.c.force, 3.4); D.box(g, x - W / 2 - 3, y + q * k, W + 6, 5, 1, D.c.gold); D.text(g, q + ' m', x + W / 2 + 9, y + q * k * .34, { s: 14, b: 700, c: '#fff', halo: '#0a2a48' }); D.text(g, s, x + W / 2 + 9, y + q * k - 9, { s: 14, b: 700, c: D.c.force, halo: '#0a2a48' }); };
      U.water(g, 0, y, w, B - y, { rays: 6 }); g.fillStyle = D.fade(g, 0, B, 0, h, ['#57503f', '#1c1a14']); g.fillRect(0, B, w, h - B); one(w * .2, 10, '98,000 N'); one(w * .62, 20, '196,000 N');
    }
  });
  /* a dam: thin where the water presses little, thick where it presses hard */
  const dam = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 220 : 250, label: 'A dam seen from the side. Arrows show how hard the water presses against it: 98 kilopascals at 10 meters, 196 at 20 meters and 294 at 30 meters. The dam is thickest at the bottom.', cap: 'The deeper the water, the harder it presses against the dam. That is why a dam is thickest at the bottom. (Gauge pressure at 10 m, 20 m and 30 m)',
    draw(g, w, h) {
      const sm = w < 520, y = 34, B = h - 26, k = (B - y) / 32, x = w * (sm ? .6 : .56), foot = Math.min(w - 14, x + (B - y) * .78); U.water(g, 0, y, x + 2, B - y, { rays: sm ? 4 : 6 }); g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 18, y - 14); g.lineTo(x + 22, y + 12); g.lineTo(foot, B); g.lineTo(x, B); g.closePath(); g.fillStyle = D.fade(g, x, 0, foot, 0, ['#c9ccd8', '#8d91a3', '#585c6e']); g.fill(); g.strokeStyle = '#e8eaf2'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = D.fade(g, 0, B, 0, h, ['#57503f', '#1c1a14']); g.fillRect(0, B, w, h - B);
      for (let q = 2.5; q <= 30; q += 2.5) { const l = w * (w < 300 ? .36 : sm ? .4 : .34) * q / 30, main = q % 10 === 0; D.arrow(g, x - 3 - l, y + q * k, x - 3, y + q * k, main ? D.c.force : 'rgba(255,154,98,.5)', main ? 3.4 : 2); if (main) D.text(g, (sm ? '' : q + ' m: ') + Math.round(q * U.g) + ' kPa', x - l - 11, y + q * k, { a: 'right', s: 13, b: 700, c: '#fff', halo: '#0a2a48' }); }
    }
  });

  const SEA = ' (Sea water has a density of 1,025 kg/m^{3}.)', DIESEL = ' (Diesel has a density of 840 kg/m^{3}.)';

  L.stop({
    id: 'depth', n: 3, title: 'Pressure under water', why: 'A wide lake and a thin pipe, both 5 m deep. Which one presses harder at the bottom?', secs: ['11.4', '11.6'], min: 25,
    gist: 'In a liquid, the pressure grows with the depth and with the density. How wide the water is does not matter.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A box weighs 200 N. It stands on an area of 0.50 m^{2}. What is the pressure under it?', ans: 400, unit: 'Pa', traps: [[100, 'You multiplied. Pressure is force divided by area.'], [.0025, 'That is upside down. Divide the force by the area.']], hint: 'Divide the force by the area: *P* = *F*/*A*.', steps: ['*P* = *F*/*A* = 200 N \u00f7 0.50 m^{2} = 400 Pa'], say: 'Right. In this stop, the box will be a column of water.' } },

      { t: 'guess', ask: 'A wide lake and a thin pipe are both filled with water, 5 m deep. Where is the pressure at the bottom greater?', a: 2, options: [
        { t: 'In the lake', pic: basin(1, 0), say: 'The lake holds far more water, but that water stands on a far larger bottom. On each square meter it presses just as hard as in the pipe. Your sensor showed the same number at the same depth.' },
        { t: 'In the pipe', pic: basin(0, 1), say: 'The pipe is thin, so its water stands on a small area. But there is also little water in it. On each square meter it presses just as hard as in the lake. Your sensor showed the same number at the same depth.' },
        { t: 'The same in both', pic: basin(1, 1), say: 'Yes. More water stands on more area, so each square meter carries the same. Your sensor showed the same number at the same depth, even in the slanted cave.' }] },

      { t: 'lab', sim: 'dive', title: 'Take a sensor down', intro: 'Drag the sensor through the water. <b>Gauge pressure</b> counts only the water. <b>Absolute pressure</b> counts the water and the air above it. The round window shows a balloon next to the sensor. (The water is equally warm everywhere.)' },

      { t: 'text', title: 'Only the depth counts', verdict: true, body: [
        '<p>Picture a column of water that stands on 1 m^{2} of the bottom. Its weight is what presses there. A column twice as deep weighs twice as much. A denser liquid weighs more too.</p>',
        '<div class="eq">*P* = *h\u03c1g* <small>Pressure of a liquid: depth times density times *g*.</small></div>',
        column,
        '<p>The width is not in the formula. Your thin pipe shows why. It is joined to the lake at the bottom. If the lake pressed harder there, it would push water into the pipe until both press the same.</p>'] },

      { t: 'sort', title: 'A tank full of water', ask: 'You want to change the pressure at the bottom of a tank. What helps, and what does not matter?', cats: ['Changes it', 'Does not matter'], miss: 'Look at *P* = *h\u03c1g*. Is it in there?', items: [
        ['Fill it higher', 0, 'Right. More depth, more pressure.'],
        ['Take a wider tank and fill it to the same height', 1, 'Right. More water, but on more area.'],
        ['Take oil instead of water, equally high', 0, 'Right. Oil is less dense, so it presses less.'],
        ['Take a slanted tank, equally deep', 1, 'Right. The shape is not in the formula.'],
        ['Take the tank to the Moon', 0, 'Right. There *g* is smaller, so the same water weighs less.']] },

      { t: 'text', title: 'With the air or without it', body: [
        '<p>Many meters show only how much the pressure is above that of the air. This is the gauge pressure. A tire gauge shows it, and so does the meter for your blood pressure. For the absolute pressure you add the air.</p>',
        '<div class="eq">*P*_{absolute} = *P*_{gauge} + 101 kPa <small>At sea level, the air adds 101 kPa.</small></div>',
        '<p>Your ears notice the water quickly. At a depth of only 3 m it presses with 29 kPa, and that already hurts. At 30 m it is ten times as much. Water presses in every direction, also sideways against a wall:</p>',
        dam] },

      { t: 'example', title: 'Why the bag hangs above the bed', ask: 'A nurse wants a salt solution to flow into a vein. The blood in the vein has a gauge pressure of 2.0 kPa. How high above the arm must the liquid stand at least? Its density is 1,000 kg/m^{3}.', steps: [
        ['The liquid must press at least as hard as the blood.', '*P* = 2.0 kPa = 2,000 Pa'],
        ['The height is asked. Solve *P* = *h\u03c1g* for *h*.', '*h* = ' + F('*P*', '*\u03c1g*')],
        ['Put in the numbers.', '*h* = 2,000 Pa \u00f7 (1,000 kg/m^{3} \u00d7 9.80 m/s^{2}) = 0.20 m'],
        ['The bag usually hangs about 1 m above the arm. Then the liquid presses with 9.8 kPa and flows in steadily.', '']] },

      { t: 'faded', ask: 'A blood pressure of \u201c120 over 80\u201d is given in millimeters of mercury. The 120 means: the blood presses as hard as a column of mercury that is 0.120 m high. Mercury has a density of 13,600 kg/m^{3}.', lines: [
        { line: 'The gauge pressure of the blood in Pa:', ans: 15993.6, unit: 'Pa', traps: [[1176, 'You used the density of water. The column is mercury.'], [1632, 'The factor *g* is missing.'], [15993600, 'You used 120 for the height. In meters it is 0.120.']], hint: '*P* = *h\u03c1g*, with the height in meters.', steps: ['*P* = *h\u03c1g* = 0.120 \u00d7 13,600 \u00d7 9.80 = 16,000 Pa'] },
        { line: 'The height of a column of water that presses just as hard, in m:', ans: 1.632, unit: 'm', traps: [[.12, 'That is the height of the mercury. Water is less dense, so its column must be higher.'], [16, 'The factor *g* is missing. Divide by 1,000 and by 9.80.'], [.12 / 13.6, 'You divided. Water is less dense, so its column must be higher.']], hint: 'Take the pressure from above and solve *P* = *h\u03c1g* for *h*, now with the density of water.', steps: ['*h* = *P*/(*\u03c1g*) = 16,000 \u00f7 (1,000 \u00d7 9.80) = 1.63 m'], say: 'Right. A blood pressure meter with water would be about as tall as a person. That is why mercury was used.' },
        { line: 'The absolute pressure in the artery in kPa:', ans: 117, unit: 'kPa', traps: [[16, 'That is the gauge pressure. Add the air.'], [85, 'You subtracted. The air presses in addition.'], [16101, 'Change 16,000 Pa to kPa first.']], hint: 'Change the gauge pressure to kPa. Then add 101 kPa for the air.', steps: ['16,000 Pa = 16 kPa', '16 + 101 = 117 kPa'] }] },

      { t: 'practice', make: U.fair((r, k) => {
        if (k % 3 === 0) {
          const [s, h, rho, end] = r.pick([() => ['A swimming pool is ', r.step(1.4, 4.8, .2), 1000, ' m deep. What is the gauge pressure at the bottom in kPa?'], () => ['A diver is ', r.step(8, 38, 1), 1025, ' m below the surface of the sea. What gauge pressure in kPa does the diver feel?' + SEA], () => ['In a tank, diesel stands ', r.step(2.5, 9, .5), 840, ' m high. What is the gauge pressure at the bottom in kPa?' + DIESEL], () => ['The water in a water tower stands ', r.step(18, 45, 1), 1000, ' m above the faucet in a kitchen. The faucet is closed. What is the gauge pressure there in kPa?']])(), p = h * rho * U.g / 1000;
          return { ask: s + h + end, ans: p, unit: 'kPa', traps: [[h * rho / 1000, 'The factor *g* is missing: *P* = *h\u03c1g*.'], [p + U.atm, 'That is the absolute pressure. Gauge pressure is the liquid alone, without the air.'], rho !== 1000 ? [h * U.g, 'You used the density of ' + (rho === 1025 ? 'fresh ' : '') + 'water. Look at the density in the problem.', .021] : null, [p * 1000, 'That is the pressure in Pa. 1 kPa is 1,000 Pa.']].filter(Boolean), hint: 'Use *P* = *h\u03c1g*. The result is in Pa. Divide by 1,000 for kPa.' + (rho === 1000 ? ' Water has 1,000 kg/m^{3}.' : ''), steps: ['*P* = *h\u03c1g* = ' + h + ' \u00d7 ' + U.fix(rho) + ' \u00d7 9.80 = ' + U.num(p * 1000) + ' Pa', 'In kPa: ' + U.num(p) + ' kPa'] };
        }
        if (k % 3 === 1) {
          const [s, P, rho, end] = r.pick([() => ['A meter on the wrist of a diver in the sea shows a gauge pressure of ', r.step(60, 380, 10), 1025, ' kPa. How deep is the diver?' + SEA], () => ['At a closed faucet in a house, the gauge pressure is ', r.step(180, 450, 10), 1000, ' kPa. How high above the faucet does the water stand in the water tower?'], () => ['A sensor at the bottom of a diesel tank shows a gauge pressure of ', r.step(16, 74, 2), 840, ' kPa. How high does the diesel stand in the tank?' + DIESEL], () => ['A sensor at the bottom of a well shows a gauge pressure of ', r.step(30, 280, 10), 1000, ' kPa. How deep is the water in the well?']])(), h = P * 1000 / rho / U.g;
          return { ask: s + P + end, ans: h, unit: 'm', traps: [[P * 1000 / rho, 'You divided by the density, but not by *g*.'], [P / rho / U.g, 'You used the number of kPa as if it were Pa. 1 kPa is 1,000 Pa.'], P > 115 ? [(P - U.atm) * 1000 / rho / U.g, 'You took away the pressure of the air. A gauge pressure is already without it.'] : null, rho !== 1000 ? [P / U.g, 'You used the density of ' + (rho === 1025 ? 'fresh ' : '') + 'water. Look at the density in the problem.', .021] : null, [rho * U.g / P / 1000, 'That is upside down. Divide the pressure by *\u03c1g*.']].filter(Boolean), hint: 'Solve *P* = *h\u03c1g* for the height: *h* = *P*/(*\u03c1g*), with *P* in Pa.', steps: ['*P* = ' + P + ' kPa = ' + U.fix(P * 1000) + ' Pa', '*h* = ' + U.fix(P * 1000) + ' \u00f7 (' + U.fix(rho) + ' \u00d7 9.80) = ' + L.num(h) + ' m'] };
        }
        if (r() < .5) { const [s, g] = r.pick([['a car tire', r.step(200, 260, 5)], ['a truck tire', r.step(560, 800, 10)], ['a bicycle tire', r.step(350, 600, 10)], ['the tank of an air compressor', r.step(700, 950, 10)]]); return { ask: 'The gauge at ' + s + ' shows ' + g + ' kPa. What is the absolute pressure of the air inside, in kPa?', ans: g + U.atm, unit: 'kPa', abs: 1.5, traps: [[g, 'That is what the gauge shows. It leaves out the pressure of the air outside.'], [g - U.atm, 'You subtracted. The gauge shows only what is above the pressure of the air, so add it.']], hint: 'A gauge starts at zero in open air. For the absolute pressure, add 101 kPa.', steps: [g + ' + 101 = ' + (g + U.atm) + ' kPa'] }; }
        const [s, h, A, rho] = r.pick([() => ['A submarine is ', r.step(20, 90, 5), r.step(.3, .9, .1), 1025], () => ['The bottom of a swimming pool is ', r.step(1.6, 4.8, .2), r.step(.01, .03, .002), 1000]])(), p = h * rho * U.g, f = p * A, a = +A.toPrecision(3);
        return { ask: s + h + (rho === 1025 ? ' m deep in the sea. A hatch in its hull has an area of ' : ' m deep. The plug of the drain has an area of ') + a + ' m^{2}. How big is the force of the water on it, without the air?' + (rho === 1025 ? SEA : ''), ans: f, unit: 'N', traps: [[p, 'That is the pressure in Pa. For the force, multiply it by the area.'], [p / A, 'You divided by the area. *F* = *PA*.'], [f / U.g, 'The factor *g* is missing in the pressure: *P* = *h\u03c1g*.'], [f + U.atm * 1000 * A, 'You counted the air too. The question asks for the water alone.'], rho === 1025 ? [f / 1.025, 'You used the density of fresh water. Look at the density in the problem.', .021] : null].filter(Boolean), hint: 'First the pressure: *P* = *h\u03c1g*. Then the force: *F* = *PA*.', steps: ['*P* = ' + h + ' \u00d7 ' + U.fix(rho) + ' \u00d7 9.80 = ' + U.fix(p) + ' Pa', '*F* = *PA* = ' + U.fix(p) + ' \u00d7 ' + a + ' = ' + U.num(f) + ' N'] };
      }) },

      { t: 'check', qs: [
        { ask: 'Two dams are equally wide, and at both the water is 30 m deep. One lake is 1 km long, the other 50 km. Which dam must be stronger?', a: 2, options: [['The one with the long lake', 'There is much more water, but does it press harder at the dam? Is the length of the lake in *P* = *h\u03c1g*?'], ['The one with the short lake', 'Is the pressure at the dam any different? Look at what is in *P* = *h\u03c1g*.'], ['Both equally strong', 'Right. The water is equally deep, so it presses equally hard.']] },
        { ask: 'You dive in a flooded cave, 10 m below the surface of the lake outside. Right above your head there is only 1 m of water, then rock. How hard does the water press on you?', a: 1, options: [['As at a depth of 1 m', 'Then water from the lake would rush into the cave until the pressure is the same. How far are you below the surface of the lake?'], ['As at a depth of 10 m', 'Right. The depth below the surface counts, not what is right above you.'], ['Harder than at 10 m, because the rock presses too', 'The rock carries itself. It does not rest on the water.']] },
        { ask: 'A tire is flat, and the gauge shows 0. What is inside the tire?', a: 0, options: [['Air with the same pressure as outside', 'Right. The gauge shows only what is above the pressure of the air.'], ['Nothing at all', 'If it were empty, the absolute pressure would be 0. The gauge shows the pressure above that of the air.'], ['Air that does not press at all', 'Air always presses. It presses from outside too, so the gauge shows no difference.']] },
        { ask: 'A diver lets out a bubble, 20 m deep. What happens to the bubble on its way up?', a: 0, options: [['It grows, because the pressure gets smaller.', 'Right. At the surface it has about three times the volume.'], ['It shrinks, because it loses air to the water.', 'It hardly loses any on the way. Does the water press more or less when the bubble gets higher?'], ['It keeps its size, because no air gets in.', 'No air gets in, that is true. But the water presses less and less on the way up. What does that do to the air?']] }] },

      { t: 'book', secs: ['11.4', '11.6'], look: ['How the book gets *P* = *h\u03c1g* from the weight of the liquid.', 'What the difference is between gauge pressure and absolute pressure.'], q: { ask: 'At which depth in fresh water does the water alone make a pressure of 1.00 atm? Give the answer in meters. (1.00 atm = 101,000 Pa)', ans: 10.3, unit: 'm', traps: [[101, 'You divided by the density, but not by *g*.'], [20.6, 'That is twice as much. The question counts only the water.'], [10300, 'You left out the density of water, 1,000 kg/m^{3}.']], hint: 'Solve *P* = *h\u03c1g* for *h*.', steps: ['*h* = *P*/(*\u03c1g*) = 101,000 \u00f7 (1,000 \u00d7 9.80) = 10.3 m'], say: 'Right. You found the same depth with the balloon.' } },

      { t: 'tell', ask: 'A friend has dived to the bottom of a small pool, 4 m deep. Now they want to dive 4 m deep in a big lake. They are afraid that so much water will press much harder. What do you tell them, and why?', model: 'The water presses equally hard. The pressure depends on how deep you are and on the density of the water, not on how much water there is. The lake holds more water, but it also has a larger bottom that carries it. On each square meter stands the same weight of water, 4 m high, in the pool and in the lake.', points: ['The pressure is the same at the same depth.', 'It depends on the depth and the density, not on the amount of water.', 'A wide lake has more water, but also more area that carries it.'] }
    ]
  });
})();
