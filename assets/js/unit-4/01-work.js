/* Stop 1. Work: only the part of a force that points along the motion counts. OpenStax 7.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u4, RAD = Math.PI / 180, cos = a => a === 90 ? 0 : Math.cos(a * RAD), sin = a => Math.sin(a * RAD);
  const FAR = 10, MASS = 100, V0 = 1.5, RUN = .7; /* the pull acts over 10 m on a sled of 100 kg that glides at 1.5 m/s; it glides .7 m before and after */

  /* ---------- the frozen lake at night, seen from the side. s = how far the sled has come (m), k = pixels per meter ---------- */
  const lake = (g, w, iy, bot, s, k, hx) => {
    const far = iy - 13, hill = (x, a, b, c) => a + b * Math.sin(x / 71 + c) + b * .55 * Math.sin(x / 29 + c * 2.3) + b * .25 * Math.sin(x / 11 + c);
    g.fillStyle = D.fade(g, 0, 0, 0, far, ['#02030a', '#0a1226', '#1a2c50']); g.fillRect(0, 0, w, far); D.stars(g, w, far * .62, w < 600 ? 34 : 70, 'lake'); D.glow(g, w * .86, far * .2, far * .8, [190, 210, 255], .2); D.planet(g, w * .86, far * .2, w < 600 ? 9 : 13, 'moon');
    [[.02, .3, .1, 2, '#1b2b4d', '#101a31'], [.05, .15, .07, 5, '#13203b', '#0a1122']].forEach(([p, a, b, c, top, low]) => { g.beginPath(); g.moveTo(0, far); for (let x = 0; x <= w + 6; x += 6) g.lineTo(x, far - far * hill(x + s * k * p, a, b, c)); g.lineTo(w, far); g.fillStyle = D.fade(g, 0, far * .55, 0, far, [top, low]); g.fill(); });
    /* the shore: trees and a cabin with light in its windows */
    const step = 13, off = s * k * .16, i0 = Math.floor(off / step) - 1; for (let i = i0; i * step - off < w + 20; i++) { const q = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, x = i * step - off + q * 7, t = 9 + q * 13; g.beginPath(); g.moveTo(x - 5 - q * 2, far + 1); g.lineTo(x, far - t); g.lineTo(x + 5 + q * 2, far + 1); g.fillStyle = '#070d1b'; g.fill(); }
    const cx = w * .7 - off; D.box(g, cx, far - 11, 26, 12, 1, '#0b0f1c'); g.beginPath(); g.moveTo(cx - 3, far - 11); g.lineTo(cx + 13, far - 21); g.lineTo(cx + 29, far - 11); g.fillStyle = '#121a2e'; g.fill(); D.glow(g, cx + 13, far - 5, 24, [255, 190, 100], .35); [5, 15].forEach(q => D.box(g, cx + q, far - 8, 5, 5, .5, '#ffcf87'));
    /* the ice */
    g.fillStyle = D.fade(g, 0, far, 0, bot, ['#3a5583', '#1d3054', 'rgba(8,12,24,0)']); g.fillRect(0, far, w, bot - far); g.fillStyle = D.fade(g, w * .7, 0, w, 0, ['rgba(200,220,255,0)', 'rgba(200,220,255,.12)', 'rgba(200,220,255,0)']); g.fillRect(w * .7, far, w * .3, bot - far);
    for (let i = Math.ceil(s - hx / k) - 1; i < s + (w - hx) / k + 1; i++) { const x = hx + (i - s) * k; D.line(g, x + 5, far + 4, x - 9, bot - 6, 'rgba(190,215,255,' + (i % 5 ? .16 : .34) + ')', 1.2); }
  };
  /* start and finish: a line across the ice with a small flag at its far end */
  const gate = (g, x, far, bot, c) => { D.line(g, x + 5, far + 2, x - 9, bot - 5, c, 3.4); D.line(g, x + 5, far + 3, x + 5, far - 21, '#e8ebf6', 1.8); g.beginPath(); g.moveTo(x + 5, far - 21); g.lineTo(x + 18, far - 16); g.lineTo(x + 5, far - 11); g.fillStyle = c; g.fill(); };

  /* the sled; (x, y) is the point on the ice below its front end */
  const sled = (g, x, y, k) => {
    const p = (a, b) => [x + a * k, y - b * k], wood = '#c98f55'; D.path(g, [p(-1.95, .02), p(-.4, .02), p(-.16, .07), p(-.03, .2), p(0, .36)], '#aab4cf', Math.max(2, k * .05)); [-1.7, -1.05, -.45].forEach(q => D.line(g, ...p(q, .03), ...p(q, .25), wood, Math.max(2, k * .05))); D.box(g, ...p(-1.98, .31), 1.86 * k, .08 * k, 2, D.fade(g, 0, y - .31 * k, 0, y - .22 * k, ['#e8b27a', '#8a5a2e'])); D.line(g, ...p(-.2, .26), ...p(0, .36), wood, Math.max(2, k * .05));
    [[-1.9, .72, .56, '#a9794a'], [-1.12, .56, .42, '#5d78b8'], [-1.72, .5, .36, '#b98a58', .56]].forEach(([a, bw, bh, c, b0]) => { const y0 = .31 + (b0 || 0); D.block(g, ...p(a, y0 + bh), bw * k, bh * k, { c, r: 2 }); D.line(g, ...p(a + bw / 2, y0 + bh), ...p(a + bw / 2, y0), 'rgba(255,240,215,.5)', Math.max(2, k * .06)); });
  };
  /* the drone; (x, y) is its middle, r half its width, lean how far it tips toward the pull */
  const drone = (g, x, y, r, lean) => {
    g.save(); g.translate(x, y); g.rotate(lean); [-1, 1].forEach(q => { D.line(g, 0, -r * .04, q * r * .74, -r * .2, '#8f97b3', r * .11); D.box(g, q * r * .74 - r * .06, -r * .36, r * .12, r * .22, 1.5, '#c6cbdd'); g.beginPath(); g.ellipse(q * r * .74, -r * .38, r * .5, r * .075, 0, 0, D.TAU); g.fillStyle = D.fade(g, q * r * .74 - r * .5, 0, q * r * .74 + r * .5, 0, ['rgba(200,220,255,.12)', 'rgba(225,236,255,.5)', 'rgba(200,220,255,.12)']); g.fill(); D.line(g, q * r * .22, r * .16, q * r * .34, r * .42, '#8f97b3', 2); const c = q < 0 ? [255, 92, 84] : [110, 240, 160]; D.glow(g, q * r * .74, -r * .1, r * .4, c, .6); D.dot(g, q * r * .74, -r * .1, r * .07, 'rgb(' + c + ')'); });
    D.box(g, -r * .4, -r * .2, r * .8, r * .4, r * .16, D.fade(g, 0, -r * .2, 0, r * .2, ['#dfe4f2', '#8a93b2', '#4a5170'])); g.restore();
  };

  L.sims.sled = lab => {
    let s = -RUN, v = V0, W = 0, on = false, path = [], mixed = false, old = null, spot = null; const along = () => lab.v.F * cos(lab.v.a), up = () => lab.v.F * sin(lab.v.a), ended = () => !on && s > 0;
    const back = () => { if (ended()) old = { path, W }; s = -RUN; v = V0; W = 0; path = []; mixed = false; };
    const finish = () => {
      const f = along(), a = lab.v.a; if (mixed) { lab.note('You changed the pull along the way. The work of each piece adds up to ' + U.n(W) + '\u00a0J.', 'ok'); return; }
      lab.note(!lab.v.F ? 'No pull, no work. The sled glides on as fast as before.' : !f ? 'The cable pulls straight up. No part of the pull points along the motion, so the work is 0\u00a0J.' : U.n(f, Math.abs(f - Math.round(f)) > .05 ? 1 : 0) + '\u00a0N along the motion \u00d7 10\u00a0m = ' + U.n(W) + '\u00a0J', 'ok');
      if (a === 0 && lab.v.F === 100) lab.hit('flat'); if (a === 60 && Math.abs(W - 1000) < 12) lab.hit('sixty'); if (a === 90 && lab.v.F >= 150) lab.hit('zero');
    };
    return {
      controls: [
        { k: 'F', name: 'Pull of the cable', min: 0, max: 200, step: 10, def: 60, unit: 'N' },
        { k: 'a', name: 'Angle of the cable', min: 0, max: 90, step: 5, def: 30, unit: '\u00b0' },
        { k: 'go', type: 'button', name: 'Pull for 10 m', main: true, press: () => { back(); on = true; lab.note(''); } }],
      change() { if (on) mixed = s > 0; else if (s > 0) back(); },
      meters: [{ name: 'Pull along the motion', val: () => U.n(along()) + '\u00a0N' }, { name: 'Work done on the sled', val: () => U.n(W) + '\u00a0J' }, { name: 'Speed of the sled', val: () => L.fix(v, 1) + '\u00a0m/s' }],
      tasks: [
        { id: 'flat', ask: 'Pull straight ahead with 100 N, for the whole 10 m. How much work is that?', say: '100 N times 10 m is 1,000 J of work. The sled got this energy, so it is faster now than before.', hint: 'Straight ahead means an angle of 0\u00b0.' },
        { id: 'sixty', ask: 'Now pull at an angle of 60\u00b0. Which force does the same work, 1,000 J?', say: 'It takes 200 N. At 60\u00b0 only half of the pull points along the motion, so you need twice the pull for the same work.', hint: 'Look at the number for the pull along the motion. It has to be 100 N again.' },
        { id: 'half', ask: 'Go back to a pull of 100 N. At which angle do only 71 N of it count?', when: () => lab.v.F === 100 && lab.v.a === 45 && !on, hold: .8, say: 'At 45\u00b0. The pull is still 100 N, but a part of it only pulls up. The sled does not move up, so that part does no work.' },
        { id: 'zero', ask: 'Pull with 150 N or more over the whole 10 m, and do no work at all.', say: 'At 90\u00b0 the work is zero. The pull is strong and the sled moves, but no part of the pull points along the motion. The sled is no faster than before.', hint: 'No part of the pull may point along the motion.' }
      ],
      height: w => w < 600 ? 330 : 390,
      describe: () => 'A drone pulls a sled over ice with ' + lab.v.F + ' newtons, at an angle of ' + lab.v.a + ' degrees. ' + U.n(along()) + ' newtons of the pull point along the motion and ' + U.n(up()) + ' newtons point up. The sled has moved ' + L.fix(Math.max(0, Math.min(FAR, s)), 1) + ' of 10 meters. Work so far: ' + U.n(W) + ' joules.',
      grab: (x, y, w, h, r) => spot && Math.hypot(x - spot.dx, y - spot.dy) < spot.r + r ? 'drone' : null,
      drag: (q, x, y) => { const a = Math.max(0, Math.min(90, Math.round(Math.atan2(spot.hy - y, x - spot.hx) / RAD / 5) * 5)); if (a !== lab.v.a) lab.set('a', a, true); },
      tick(dt) {
        if (!on) return false; const f = along(), a = Math.max(0, s); if (s >= 0 && s < FAR) v += f / MASS * dt; s += v * dt; const b = Math.min(FAR, s);
        if (b > a) { W += f * (b - a); const l = path[path.length - 1]; if (l && l.f === f) l.b = b; else path.push({ a, b, f }); }
        if (s < FAR + RUN) return true; on = false; finish(); return false;
      },
      draw(g, w, h) {
        const sm = w < 600, iy = Math.round(h - Math.max(132, h * .36)), k = sm ? 42 : h < 300 ? 46 : 62, hx = w * (sm ? .39 : .4), hy = iy - .36 * k, dr = sm ? 27 : h < 300 ? 30 : 40, R = Math.min(hy - dr * .55 - 8, 2.9 * k), fk = (R - dr * .55) / 200, F = lab.v.F, a = lab.v.a, c = cos(a), z = sin(a), ax = along(), dx = hx + R * c, dy = hy - R * z; spot = { hx, hy, dx, dy, r: dr * .7 };
        lake(g, w, iy, iy + 34, s, k, hx); [[0, D.c.gold], [FAR, D.c.mint]].forEach(([q, col]) => { const x = hx + (q - s) * k; if (x > -30 && x < w + 20) gate(g, x, iy - 13, iy + 34, col); });
        g.save(); g.beginPath(); g.rect(0, iy, w, 34); g.clip(); g.translate(0, 2 * iy); g.scale(1, -1); g.globalAlpha = .16; sled(g, hx, iy, k); g.restore(); sled(g, hx, iy, k);
        /* cable, drone, and the pull with its two parts */
        if (F) D.line(g, hx, hy, dx, dy, '#cfd6ea', 1.6); else { g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo((hx + dx) / 2 + 8, Math.min(iy - 1, (hy + dy) / 2 + 26), dx, dy); g.strokeStyle = '#cfd6ea'; g.lineWidth = 1.6; g.stroke(); }
        const tx = hx + F * fk * c, ty = hy - F * fk * z, O = D.c.force, ay = iy + 7; if (F && a) { D.line(g, tx, Math.min(hy, ay), tx, ay, 'rgba(255,255,255,.5)', 1.3, [4, 4]); if (a < 90) D.arrow(g, tx, hy, tx, ty, '#b4bbd2', 2); }
        const q = Math.max(30, Math.min(R * .62, 9 / Math.max(.05, sin(a / 2)) + 4)) + 7, lx = hx + q * Math.cos(a * RAD / 2), ly = hy - q * sin(a / 2) + 1; /* the angle and its place */
        if (a >= 10) { D.line(g, hx, hy, hx + Math.max(44, F * fk * c), hy, 'rgba(255,255,255,.35)', 1, [3, 4]); g.beginPath(); g.arc(hx, hy, 22, -a * RAD, 0); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; g.stroke(); D.text(g, a + '\u00b0', lx, ly, { a: 'center', s: 13, b: 600, c: '#fff', halo: '#0a1226' }); }
        drone(g, dx, dy, dr, on ? .16 * c : 0); D.handle(g, dx, dy, 'xy', { r: sm ? 10 : 11 });
        if (F) { D.arrow(g, hx, hy, tx, ty, O, 3.4); D.text(g, F + ' N', (hx + tx) / 2 - z * 11, (hy + ty) / 2 - c * 14 - 1, { a: a > 35 ? 'right' : 'center', s: 14, b: 700, c: O, halo: '#0a1226' }); if (a >= 15 && up() * fk > 14) { const y = Math.min(ty + (hy - ty) * .5, a > 40 ? hy - 40 : hy); D.text(g, U.n(up()) + ' N up', Math.max(tx + 9, Math.abs(y - ly) < 17 ? lx + 19 : 0), y, { s: 13, b: 600, c: '#c3c9dc', halo: '#0a1226' }); } }
        if (ax > .5) D.arrow(g, hx, ay, hx + ax * fk, ay, O, 6); else D.dot(g, hx, ay, 4, O); D.text(g, F ? U.n(ax) + ' N along the motion' : 'no pull', hx - 2, ay + 18, { s: 14, b: 700, c: O, halo: '#050913' });

        /* the strip: as long as the way, as high as the part of the pull along the motion. Its area is the work. */
        const x0 = 50, x1 = w - 18, bot = h - 23, top = iy + 62, X = q => x0 + (x1 - x0) * q / FAR, Y = f => bot - (bot - top) * f / 200; D.text(g, 'pull along the motion', x0, top - 13, { s: 12.5 }); D.line(g, x0, top, x1, top, D.c.grid, 1); D.text(g, '200 N', x0 - 7, top, { s: 12.5, a: 'right' }); D.text(g, '0', x0 - 7, bot, { s: 12.5, a: 'right' }); for (let q = 0; q <= FAR; q += 2) { D.line(g, X(q), bot, X(q), bot + 4, D.c.dim, 1); D.text(g, q === FAR ? '10 m' : String(q), q === FAR ? x1 + 4 : X(q), bot + 14, { s: 12.5, a: q === FAR ? 'right' : 'center' }); }
        const area = (list, fill, line, dash) => U.area(g, X, Y, list, fill, line, dash); if (old && old.path.length) { area(old.path, 'rgba(169,172,194,.1)', '#7e839d', [5, 4]); D.text(g, 'last pull: ' + U.n(old.W) + ' J', x1, top - 13, { s: 12.5, a: 'right' }); } area(path, D.fade(g, 0, top, 0, bot, ['#ffb489', '#e8794a']), O); D.line(g, x0, bot, x1, bot, D.c.dim, 1.4);
        const e = path.length ? path[path.length - 1].b : 0, big = path.length && X(e) - x0 > 78 && Y(0) - Y(Math.min(...path.map(q => q.f))) > 19; if (path.length) D.text(g, U.n(W) + ' J', big ? (x0 + X(e)) / 2 : Math.min(X(e) + 8, x1 - 60), big ? bot - (bot - Y(Math.min(...path.map(q => q.f)))) / 2 + 1 : bot - 13, { a: big ? 'center' : 'left', s: 16, b: 700, c: big ? '#1b0c02' : '#fff' });
        const py = Y(ax); if (ax > 1) D.line(g, x0, py, x1, py, 'rgba(255,154,98,.6)', 1.3, [3, 5]); g.beginPath(); g.moveTo(x0 - 1, py); g.lineTo(x0 - 8, py - 5); g.lineTo(x0 - 8, py + 5); g.fillStyle = O; if (py > top + 9 && py < bot - 9) g.fill();
      }
    };
  };

  /* The part that counts is the shadow of the force on the ground. */
  const shadows = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 176 : 200, label: 'Five arrows of the same length, at 0, 30, 45, 60 and 90 degrees. Light falls on them from straight above. Their shadows on the ground are 1.00, 0.87, 0.71, 0.50 and 0 times as long as the arrows.', cap: 'Light from straight above. The shadow of the force on the ground is the part that counts, and cos *\u03b8* says how long it is.',
    draw(g, w, h) {
      const A = [0, 30, 45, 60, 90], sm = w < 520, m = sm ? 10 : 26, cell = (w - 2 * m) / 5, len = Math.min(cell * .8, h - 92), y = h - 52, O = D.c.force; A.forEach((a, i) => {
        const x = m + cell * i + (cell - len * Math.max(.0, cos(a))) / 2, tx = x + len * cos(a), ty = y - 9 - len * sin(a); g.fillStyle = D.fade(g, 0, 8, 0, y, ['rgba(255,240,200,0)', 'rgba(255,240,200,.13)']); const lx = a === 90 ? x - 4 : x, lw = Math.max(8, tx - x); g.fillRect(lx, 8, lw, y - 8); D.line(g, tx, ty, tx, y, 'rgba(255,255,255,.4)', 1, [3, 4]);
        D.arrow(g, x, y - 9, tx, ty, O, 3); D.line(g, m + cell * i + 5, y, m + cell * (i + 1) - 5, y, '#4a4e66', 1.4); if (a < 90) D.line(g, x, y, tx, y, O, 6); else D.dot(g, x, y, 3.4, O); D.text(g, a + '\u00b0', m + cell * (i + .5), y + 18, { a: 'center', s: 13 }); D.text(g, a === 90 ? '0' : cos(a).toFixed(2), m + cell * (i + .5), y + 36, { a: 'center', s: 15, b: 700, c: '#fff' });
      });
    }
  });

  /* mistakes that happen to give the right number (45\u00b0: sine and cosine are equal) are left out */
  const traps = (ans, list) => list.filter(t => Math.abs(t[0] - ans) > .03 * Math.abs(ans));

  L.stop({
    id: 'work', n: 1, title: 'What counts as work', why: 'You hold a heavy box until your arms shake. Why does a physicist say that you did no work on it?', secs: ['7.1'], min: 20,
    gist: 'Work is force times distance, and only the part of the force along the motion counts. If nothing moves, or if the force is at a right angle to the motion, the work is zero.',
    blocks: [
      { t: 'recall', from: 'From unit 3', q: { ask: 'You pull a sled over snow at a steady speed. Friction holds it back with 50 N. How hard do you pull it along the snow?', a: 1, options: [['With more than 50 N', 'Then your pull would win, and the sled would get faster and faster.'], ['With exactly 50 N', 'Right. A steady speed means that the forces cancel.'], ['With less than 50 N', 'Then friction would win, and the sled would slow down.']] } },

      { t: 'guess', ask: 'You hold a heavy box still for one minute, until your arms hurt. How much work do you do on the box?', a: 2, options: [
        { t: 'A lot, because it is heavy', say: 'Your arms do get tired. But the box does not move, so your force does no work on it, however heavy it is.' },
        { t: 'A little, because it is only a minute', say: 'The time does not matter here. The box did not move, so the work on it is zero, after a minute and after an hour.' },
        { t: 'None at all', say: 'Yes. The box does not move, so your force does no work on it. Your arms get tired for another reason.' }] },

      { t: 'lab', sim: 'sled', title: 'Pull the sled', intro: 'A loaded sled glides over smooth ice, with almost no friction. It comes to the gold flag at 1.5 m/s, and from there a drone pulls it for 10 m. Drag the drone to change the direction of the pull, and watch which part of the pull does the work. Work is measured in joules (J).' },

      { t: 'text', title: 'Force times distance, with a catch', verdict: true, body: [
        '<p>A force does <b>work</b> on a thing when the thing moves, unless the force is at a right angle to the motion. Work hands over energy: that is why the sled got faster.</p>',
        '<div class="eq">*W* = *Fd* cos *\u03b8* <small>Force times distance, times cos *\u03b8*. The cosine tells which share of the force counts. *\u03b8* is the angle between the force and the motion.</small></div>',
        shadows,
        '<p>Work is measured in <b>joules</b> (J). One joule is one newton times one meter. Lift a small apple by one meter, and you have done about 1 J of work.</p>',
        '<p>Why do your arms get tired when you only hold a box? Your muscles use energy just to keep pulling. It turns into heat inside you, and none of it goes to the box. The drone has the same problem: at 90\u00b0 its battery runs down, and the sled gets nothing.</p>',
        '<p>Work can also be <b>negative</b>. Friction points against the motion. It takes energy away from a sliding box, so the box slows down.</p>'] },

      { t: 'sort', title: 'Plus, minus or zero?', ask: 'Look at the force in <b>bold</b> and at the motion. What kind of work does this force do?', cats: ['Positive', 'Zero', 'Negative'], miss: 'Which way does the force point, and which way does the thing move? The same way means positive, the opposite way means negative.', items: [
        ['<b>A mechanic\u2019s push</b> from below on a wheel that goes up onto the car.', 0, 'Right. The force points up and the wheel goes up, so the wheel gains energy.'],
        ['<b>Your push</b> on a wall that stays where it is.', 1, 'Right. Nothing moves, so there is no work, however hard you push.'],
        ['<b>Friction</b> on a box that slides across the floor and comes to rest.', 2, 'Right. Friction points against the motion and takes energy away.'],
        ['<b>A waiter\u2019s hand</b> under a tray, on a walk across the room at a steady speed.', 1, 'Right. The hand pushes up and the tray moves sideways. That is a right angle.'],
        ['<b>Your arms</b> that lower a heavy bag slowly to the floor.', 2, 'Right. Your arms pull up while the bag goes down. They take energy from the bag, or else it would crash.']] },

      { t: 'example', title: 'A wagon with a handle', ask: 'A child pulls a wagon with a force of 60 N. The handle makes an angle of 30\u00b0 with the ground, and the wagon rolls 20 m. How much work does the child do on the wagon?', steps: [
        ['Find the part of the force that points along the ground.', '*F* cos *\u03b8* = 60 N \u00d7 cos 30\u00b0 = 60 N \u00d7 0.866 = 52.0 N'],
        ['Multiply it by the distance.', '*W* = 52.0 N \u00d7 20 m = 1,040 J'],
        ['Check it. With a flat pull it would be 60 N \u00d7 20 m = 1,200 J. The tilted pull does a little less, and that makes sense.', '']] },

      { t: 'faded', ask: 'A traveler pulls a suitcase with 25 N. The strap makes an angle of 60\u00b0 with the floor. The walk to the gate is 90 m.', lines: [
        { line: 'The part of the pull that points along the floor:', ans: 12.5, unit: 'N', traps: [[25 * sin(60), 'That is the part that pulls up. For the part along the floor, use the cosine.'], [25, 'That is the whole pull. Only a part of it points along the floor.'], [25 * Math.cos(60), 'Your calculator is set to radians. Switch it to degrees.']], hint: 'Multiply the pull by cos 60\u00b0.', steps: ['*F* cos *\u03b8* = 25 N \u00d7 cos 60\u00b0 = 25 N \u00d7 0.500 = 12.5 N'] },
        { line: 'The work done on the suitcase by the traveler:', ans: 1125, unit: 'J', traps: [[2250, 'You used the whole pull. Only the part along the floor does work.'], [12.5 / 90, 'You divided. Work is force <i>times</i> distance.'], [90 / 12.5, 'You divided. Work is force <i>times</i> distance.']], hint: 'Multiply the part along the floor by the distance.', steps: ['*W* = 12.5 N \u00d7 90 m = 1,125 J'] },
        { line: 'The speed stays the same, so the suitcase gains no energy in the end. The work of the traveler and the work of friction add up to zero. The work done by friction (with its sign):', ans: -1125, unit: 'J', traps: [[1125, 'The size is right. But friction points against the motion. Which sign does its work have?'], [0, '<i>Together</i>, the work of the traveler and the work of friction are zero. So how much is the work of friction?']], hint: 'The traveler puts in 1,125 J, and in the end nothing is left over. Friction must have taken it.', steps: ['1,125 J + *W*_{friction} = 0', '*W*_{friction} = \u22121,125 J'], say: 'Right. Friction takes away what the traveler puts in, and it ends up as heat.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [who, F, d] = r.pick([['A forklift pushes a pallet across the floor with a force of', r.step(300, 900, 50), r.step(4, 15, 1)], ['A tow truck pulls a car along the road with a force of', r.step(1200, 2400, 100), r.step(20, 90, 10)], ['A nurse pushes a bed along the hallway with a force of', r.step(40, 90, 5), r.step(12, 60, 4)], ['You push a shopping cart straight ahead with a force of', r.step(15, 40, 5), r.step(10, 80, 5)]]), W = F * d; return { ask: who + ' ' + U.n(F) + ' N over a distance of ' + d + ' m. How much work is that?', ans: W, unit: 'J', traps: traps(W, [[F / d, 'You divided. Work is force <i>times</i> distance.'], [d / F, 'You divided. Work is force <i>times</i> distance.'], [F + d, 'You added. Work is force <i>times</i> distance.']]), hint: 'The force points along the motion, so all of it counts. Multiply it by the distance.', steps: ['*W* = *Fd*', '*W* = ' + U.n(F) + ' N \u00d7 ' + d + ' m = ' + U.n(W) + ' J'] }; }
        if (k % 3 === 1) { const a = r.pick([20, 30, 35, 40, 45, 50, 60]) /* not 25: there the wrong setting of the calculator gives nearly the whole force */, F = r.step(40, 180, 10), d = r.step(5, 40, 5), W = F * d * cos(a), [what, how] = r.pick([['a sled by a rope', 'The rope makes'], ['a wagon by its handle', 'The handle makes'], ['a cart by a strap', 'The strap makes'], ['a boat trailer by a rope', 'The rope makes']]); return { ask: 'You pull ' + what + ' with ' + F + ' N over ' + d + ' m of level ground. ' + how + ' an angle of ' + a + '\u00b0 with the ground. How much work do you do?', ans: W, unit: 'J', traps: traps(W, [[F * d, 'You used the whole force. Only the part along the ground counts: multiply by cos ' + a + '\u00b0.'], [F * d * sin(a), 'You used the sine. That is the part that pulls up, and the thing does not move up. Use the cosine.'], [F * d * Math.cos(a), 'Your calculator is set to radians. Switch it to degrees.'], [F * cos(a), 'That is the part of the force along the ground. Now multiply it by the distance.']]), hint: 'Multiply force, distance and cos ' + a + '\u00b0, which is ' + cos(a).toFixed(3) + '.', steps: ['*W* = *Fd* cos *\u03b8*', '*W* = ' + F + ' N \u00d7 ' + d + ' m \u00d7 cos ' + a + '\u00b0', '*W* = ' + F + ' \u00d7 ' + d + ' \u00d7 ' + cos(a).toFixed(3) + ' = ' + U.s(F * d * +cos(a).toFixed(3)) + ' J'] }; }
        const F = r.step(25, 400, 25), d = r.step(2, 25, 1), W = F * d; if (r() < .5) return { ask: 'It takes ' + U.n(W) + ' J of work to push a crate straight ahead over ' + d + ' m. How big is the force?', ans: F, unit: 'N', traps: traps(F, [[W * d, 'You multiplied. From *W* = *Fd* you get *F* = *W*/*d*.'], [d / W, 'That is upside down. Divide the work by the distance.']]), hint: 'Turn *W* = *Fd* around: *F* = *W*/*d*.', steps: ['*F* = *W*/*d*', '*F* = ' + U.n(W) + ' J \u00f7 ' + d + ' m = ' + F + ' N'] };
        return { ask: 'You push a box straight ahead with ' + F + ' N and do ' + U.n(W) + ' J of work on it. How far does the box move?', ans: d, unit: 'm', traps: traps(d, [[W * F, 'You multiplied. From *W* = *Fd* you get *d* = *W*/*F*.'], [F / W, 'That is upside down. Divide the work by the force.']]), hint: 'Turn *W* = *Fd* around: *d* = *W*/*F*.', steps: ['*d* = *W*/*F*', '*d* = ' + U.n(W) + ' J \u00f7 ' + F + ' N = ' + d + ' m'] };
      } },

      { t: 'check', qs: [
        { ask: 'You carry a box that weighs 200 N up some stairs at a steady speed. The stairs go 4 m forward and 3 m up, and the slanted path is 5 m long. How much work does your upward force do on the box?', a: 0, options: [['600 J', 'Right. The force points up, so only the 3 m up count. Going forward is free.'], ['800 J', 'That counts the 4 m forward. Your force points up, so which part of the path is along it?'], ['1,000 J', 'That counts the whole slanted path of 5 m. Your force points up, so only a part of this path is along it.']] },
        { ask: 'Which takes more work: lifting 10 kg by 2 m, or lifting 20 kg by 1 m?', a: 2, options: [['Lifting 10 kg by 2 m', 'It goes twice as high. But look at the force: it is only half as big.'], ['Lifting 20 kg by 1 m', 'The force is twice as big. But look at the distance: it is only half as long.'], ['Both take the same work', 'Right. Twice the force over half the distance gives the same product.']] },
        { ask: 'You pull a wagon with a rope that is parallel to the ground. Then you pull just as hard, but the rope makes an angle of 60\u00b0 with the ground. The distance is the same. What happens to your work?', a: 1, options: [['It stays the same, because the force is the same.', 'The force is the same, but not all of it points along the ground now.'], ['It drops to half.', 'Right. The cosine of 60\u00b0 is 0.5, so only half of the force counts.'], ['It drops to zero.', 'That would happen at 90\u00b0. At 60\u00b0 there is still a part along the ground.']] },
        { ask: 'A hockey puck slides over rough ice and slows down. What can you say about the work of friction?', a: 2, options: [['It is zero, because nobody pushes the puck.', 'Friction is a force too, and the puck moves while it acts.'], ['It is positive, because the puck moves.', 'Look at the direction. Friction points backward while the puck moves forward.'], ['It is negative, because friction points against the motion.', 'Right. Friction takes energy away, so the puck slows down.']] }] },

      { t: 'book', secs: ['7.1'], look: ['The examples in which a force acts and still no work is done. Compare them with your sled at 90\u00b0.', 'The worked example with a lawn mower. There the push points down and forward, but the rule is the same.'], q: { ask: 'Someone pushes a lawn mower with 75.0 N over 25.0 m of level ground. The push points 35\u00b0 below the horizontal. How much work is that?', ans: 75 * 25 * cos(35), unit: 'J', traps: [[1875, 'You used the whole push. Only the part along the ground counts.'], [75 * 25 * sin(35), 'You used the sine. That is the part that pushes the mower into the ground.'], [75 * 25 * Math.cos(35), 'Your calculator is set to radians. Switch it to degrees.']], hint: 'Below or above the horizontal makes no difference: multiply by cos 35\u00b0.', steps: ['*W* = *Fd* cos *\u03b8*', '*W* = 75.0 \u00d7 25.0 \u00d7 cos 35\u00b0 = 75.0 \u00d7 25.0 \u00d7 0.819 = 1,536 J'], say: 'Right. That is not much: one small cookie gives you about 100 times as much energy.' } },

      { t: 'tell', ask: 'A friend held a heavy box for ten minutes and says: \u201cThat was hard work.\u201d What would you say, as a physicist?', model: 'It was hard for your arms, but you did no work on the box. A force does work only when the thing moves, and the box stayed where it was. Your muscles used energy from your food just to keep pulling, and that energy turned into heat in your body. The box got none of it.', points: ['Work needs a force and a motion along that force.', 'The box did not move, so the work on it is zero.', 'The muscles still use energy, but it does not go to the box.'] }
    ]
  });
})();
