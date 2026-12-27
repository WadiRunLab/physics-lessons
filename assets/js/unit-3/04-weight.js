/* Stop 4. Weight, mass and the support force. A person on a scale in an elevator. OpenStax 4.3 and 4.5 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u3, el = L.el;
  const G = { earth: U.G, moon: U.MOON, mars: U.MARS }, NAME = { earth: 'Earth', moon: 'the Moon', mars: 'Mars' }, FLOOR = 4, TOP = 40, WIN = 9; /* m between two floors, m/s at most, s on the chart */

  /* What you see out of the elevator, or behind the jumping people. y is the horizon. */
  U.world = (g, x, w, h, y, kind) => {
    g.save(); g.beginPath(); g.rect(x, 0, w, h); g.clip(); g.translate(x, 0);
    if (kind === 'moon') { g.fillStyle = '#04050a'; g.fillRect(0, 0, w, h); D.stars(g, w, y, Math.round(w / 6), 'moonsky'); D.planet(g, w * .2, h * .17, Math.max(9, h * .055), 'earth'); U.moonGround(g, w, h, y); }
    else if (kind === 'mars') { g.fillStyle = D.fade(g, 0, 0, 0, y, ['#160b0c', '#54281d', '#a8613a', '#d79a63']); g.fillRect(0, 0, w, h); D.dot(g, w * .22, h * .2, 5, '#ffe9cf'); D.glow(g, w * .22, h * .2, 34, [255, 226, 190], .5); [['#7b3f27', .1, .016, 2, h * .1], ['#54281a', .17, .027, 5, h * .06]].forEach(([c, a, q, b, d]) => { g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= w + 6; i += 6) g.lineTo(i, y + 4 - d * (.5 + .5 * Math.sin(i * q + b)) * (.7 + .3 * Math.sin(i * q * 3.1 + a * 40))); g.lineTo(w + 6, h); g.closePath(); g.fillStyle = c; g.fill(); }); g.fillStyle = D.fade(g, 0, y, 0, h, ['#6b3420', '#2b130c']); g.fillRect(0, y + 2, w, h); }
    else { g.fillStyle = D.fade(g, 0, 0, 0, y, ['#04060f', '#0d1734', '#2a3b6c', '#6f5a7c']); g.fillRect(0, 0, w, h); D.stars(g, w, y * .6, Math.round(w / 7), 'earthsky'); [['#141d3d', .75, 31], ['#0b1127', 1, 17]].forEach(([c, k, s]) => { let i = 0; for (let q = -6; q < w; i++) { const b = 14 + 16 * U.dust(i + s), t = (12 + 46 * U.dust(i + s * 3)) * k * h / 300; g.fillStyle = c; g.fillRect(q, y - t + (1 - k) * -8, b, h); if (k === 1) for (let r = 0; r < t - 6; r += 7) for (let n = 4; n < b - 3; n += 6) if (U.dust(i * 71 + r * 13 + n) > .58) { g.fillStyle = 'rgba(255,214,130,.65)'; g.fillRect(q + n, y - t + 4 + r, 2, 2.6); } q += b + 1; } }); g.fillStyle = D.fade(g, 0, y, 0, h, ['#0b1127', '#05070f']); g.fillRect(0, y, w, h); }
    g.restore();
  };

  L.sims.lift = lab => {
    let v = 0, y = 0, clock = 0, hist = [], fl = 0, stop = false;
    const g0 = () => G[lab.v.place], W = () => lab.v.m * g0(), N = () => Math.max(0, lab.v.m * (g0() + lab.v.a)), still = () => !v && !lab.v.a, fresh = () => { hist = [[clock, N()]]; }, earth = () => lab.v.place === 'earth';
    return {
      controls: [
        { k: 'a', name: 'Acceleration (up is +)', min: -9.8, max: 5, step: .1, def: 0, unit: 'm/s^{2}', dec: 1, show: x => U.sign(x, 1) + '\u00a0m/s<sup>2</sup>' },
        { k: 'stop', type: 'button', name: 'Stop the elevator', press: () => { if (v || lab.v.a) { stop = true; lab.note('It brakes. Watch the scale.'); lab.wake(); } } },
        { k: 'm', name: 'Mass of the person', min: 40, max: 110, step: 5, def: 75, unit: 'kg', dec: 0 },
        { k: 'place', type: 'pick', name: 'Where is the elevator?', def: 'earth', options: [['earth', 'Earth'], ['moon', 'Moon'], ['mars', 'Mars']] }],
      start: fresh,
      change(k, byHand) {
        if (k === 'a' && !lab.v.a && Math.abs(v) < .05) v = 0; /* what reads 0.0 m/s stands still */
        if (k === 'a' && byHand) { stop = false; lab.note(''); if (lab.v.a < -g0() - .001) { lab.note('On ' + NAME[lab.v.place] + ' everything falls with ' + U.fix(g0(), 2) + ' m/s^{2}. The elevator can\u2019t fall any faster.'); return lab.set('a', -g0()); } if (earth() && lab.v.a <= -9.79) lab.note('Free fall. The cable is slack.'); }
        if (k === 'place') { v = 0; stop = false; if (lab.v.a) lab.set('a', 0); fresh(); lab.note(''); } if (k === 'm') fresh();
      },
      meters: [{ name: 'Mass', val: () => U.fix(lab.v.m) + '\u00a0kg' }, { name: 'Weight', val: () => U.fix(W()) + '\u00a0N' }, { name: 'The scale shows', val: () => U.fix(N()) + '\u00a0N' }, { name: 'Velocity (up is +)', val: () => U.sign(v, 1) + '\u00a0m/s' }],
      tasks: [
        { id: 'rest', ask: 'Put 60 kg on the scale, on Earth, with the elevator standing still. What does the scale show?', when: () => lab.v.m === 60 && earth() && still(), say: 'It shows 588 N. That is 60 kg times 9.80 m/s^{2}, the pull of the Earth. This pull is called weight.' },
        { id: 'moon', ask: 'Take the same person to the Moon. What changes, and what does not?', when: () => lab.v.m === 60 && lab.v.place === 'moon' && still(), hold: 1.2, say: 'The scale shows only 97 N, about a sixth. The mass is still 60 kg.' },
        { id: 'steady', ask: 'Back on Earth, get the elevator moving. Then let it go at a steady speed and watch the scale.', when: () => earth() && Math.abs(v) >= .45 && !lab.v.a, hold: 1.6, say: 'At a steady speed the scale shows the weight again. Only a change of speed makes a difference.', hint: 'Give it an acceleration for a few seconds. Then set the acceleration back to zero.' },
        { id: 'half', ask: 'On Earth, make the scale show 1.5 times the weight.', when: () => earth() && Math.abs(lab.v.a - 4.9) < .06, hold: .5, say: 'It takes an acceleration of 4.9 m/s^{2} upward, half of 9.80. The scale has to push extra to speed you up.', hint: 'Up or down? And how much? 1.5 times the weight means half a weight is left over. Drag the slider close to your number. The buttons \u2212 and + do the rest.' },
        { id: 'zero', ask: 'Now make the scale show zero.', when: () => N() < .5 && !stop, hold: .8, say: 'The elevator falls freely, and you fall with it. Your weight is still there, but nothing holds you up.', hint: 'Then the scale does not push at all. How does something move when nothing holds it up?' }
      ],
      height: w => w < 600 ? 330 : 350,
      describe: () => 'A person of ' + lab.v.m + ' kilograms on a scale in a glass elevator on ' + NAME[lab.v.place] + '. The weight is ' + U.fix(W()) + ' newtons, the scale shows ' + U.fix(N()) + ' newtons. The acceleration is ' + U.sign(lab.v.a, 1) + ' meters per second squared, the velocity ' + U.sign(v, 1) + ' meters per second, up is plus.',
      tick(dt) {
        if (stop) { const b = v > 0 ? -Math.min(4, .8 * g0()) : 4; if (Math.abs(v) <= Math.abs(b) * dt || !v) { v = 0; stop = false; lab.set('a', 0); lab.note(''); } else if (lab.v.a !== b) lab.set('a', +b.toFixed(2)); }
        const a = lab.v.a; if (a) { v += a * dt; if (Math.abs(v) >= TOP) { v = TOP * Math.sign(v); lab.set('a', 0); lab.note('That is its top speed, 40 m/s. From here on the speed is steady.'); } } y += v * dt;
        const on = a || v; if (on) { clock += dt; hist.push([clock, N()]); while (hist.length > 2 && hist[1][0] < clock - WIN) hist.shift(); } const f = N() < 1 ? 1 : 0, d = f - fl; fl = Math.abs(d) < .01 ? f : fl + d * Math.min(1, dt * 2.6); return !!(on || Math.abs(d) >= .01 || fl > 0);
      },
      draw(g, w, h) {
        if (!hist.length) fresh(); const sm = w < 600, sw = sm ? 208 : w * .55, S = Math.min((h - 38) / 3.0, sm ? 87 : 104), cw = 1.88 * S, ch = 2.5 * S, cx = sw - cw / 2 - (sm ? 6 : 26), y0 = h - 22, H = 1.7 * S, n = N(), wt = W(), a = lab.v.a, L0 = cx - cw / 2, R0 = cx + cw / 2, m = lab.v.m, kind = lab.v.place;
        U.world(g, 0, sw, h, h * .8, kind); g.fillStyle = D.fade(g, sw - 34, 0, sw + 1, 0, ['rgba(0,0,0,0)', '#000']); g.fillRect(sw - 34, 0, 36, h);
        /* the tower: two rails, and a beam at every floor. Fast beams are blurred. */
        [L0 - 7, R0 + 3].forEach(x => D.box(g, x, 0, 4, h, 0, D.fade(g, x, 0, x + 4, 0, ['#9aa3c4', '#4a5170']))); const blur = Math.min(26, Math.abs(v) * S / 60 * .9); U.each(y - 1, y + h / S + 1, FLOOR, (q, i) => { const by = y0 + 6 - (q - y) * S; D.box(g, L0 - 16, by - blur / 2, Math.min(cw + 32, sw - 2 - L0 + 16), 6 + blur, 2, 'rgba(150,160,196,' + .85 * 6 / (6 + blur * .8) + ')'); if (!sm && Math.abs(v) < 16 && by > 12 && by < h - 16) { D.box(g, L0 - 62, by - 9, 42, 22, 3, '#141a30', '#7d87ac', 1); D.text(g, String((i + 100000) % 200 + 20), L0 - 41, by + 2.5, { a: 'center', s: 13, b: 650, c: '#fff' }); } });
        /* cable */
        const top = y0 - ch, slack = kind === 'earth' && a <= -9.79 && !stop; if (slack) { const p = [], q = []; for (let i = 0; i <= 16; i++) { const z = top - 8 - (top + 10) * i / 16, s = Math.sin(i * .9 + clock * 5) * 6 * Math.sin(Math.PI * i / 16); p.push([cx - 5 + s, z]); q.push([cx + 5 + s * .8, z]); } D.path(g, p, '#8b93b5', 1.6); D.path(g, q, '#8b93b5', 1.6); } else [-5, 5].forEach(q => D.line(g, cx + q, 0, cx + q, top - 6, '#aab2d2', 1.8)); D.box(g, cx - 16, top - 9, 32, 10, 2, '#4d5474', '#8b93b5', 1);
        /* cabin */
        D.box(g, L0, top, cw, ch + 7, 6, D.fade(g, 0, top, 0, y0, ['rgba(38,46,78,.93)', 'rgba(22,27,48,.93)']), '#aab2d2', 2); g.fillStyle = D.fade(g, 0, top, 0, y0, ['rgba(255,236,200,.24)', 'rgba(255,236,200,.02)']); g.beginPath(); g.moveTo(cx - cw * .3, top + 4); g.lineTo(cx + cw * .3, top + 4); g.lineTo(R0 - 2, y0); g.lineTo(L0 + 2, y0); g.fill(); D.box(g, cx - cw * .3, top + 2, cw * .6, 3.4, 1, '#fff3d6'); D.box(g, L0 + 1, y0, cw - 2, 6, 1, '#6a7296'); D.line(g, L0 + 4, y0 - S, R0 - 4, y0 - S, 'rgba(190,200,230,.35)', 2.4);
        D.path(g, [[cx - 24, y0 - 5], [L0 + 7, y0 - 5], [L0 + 7, top + 24], [cx - 20, top + 24]], '#59628a', 1.6); D.lcd(g, cx, top + 25, U.fix(n) + ' N', { s: sm ? 17 : 19 }); D.box(g, cx - .36 * S, y0 - 9, .72 * S, 9, 2, D.fade(g, 0, y0 - 9, 0, y0, ['#e6e9f4', '#8f96b2']), '#fff', .8);
        /* the person with an apple; both float when nothing holds them up */
        const wob = L.calm() ? 0 : Math.sin(clock * 1.9) * fl, up = fl * (.07 * S + wob * 2), fy = y0 - 9 - up, arm = 74 + 16 * fl, hd = U.hand(H, arm, wob * 2); g.save(); g.translate(cx, fy); g.rotate(wob * 2 * Math.PI / 180); g.translate(-cx, -fy); D.person(g, cx, fy, H, { arms: [-7 - 40 * fl, arm], c: '#4f7be8' }); g.restore(); const ax = cx + hd[0] + 1, ay = fy + hd[1] - .055 * S - fl * (.24 * S + wob * 3); D.dot(g, ax, ay, .05 * S, D.fade(g, ax, ay - .05 * S, ax, ay + .05 * S, ['#ff8d7a', '#d8332c'])); D.line(g, ax, ay - .045 * S, ax + 2, ay - .08 * S, '#8a5a2a', 1.6);
        /* the two forces on the person, to scale */
        const kF = .085 * S / 87, dx = .27 * S, name = (s, x, yy, k) => D.text(g, s, x, yy, { a: k < 0 ? 'right' : 'left', s: sm ? 12.5 : 13.5, b: 650, c: D.c.force, halo: '#0b0e1a' }); D.arrow(g, cx + dx, fy - .52 * H, cx + dx, fy - .52 * H + Math.max(7, wt * kF), D.c.force, 4.6); name('weight', cx + dx + 8, fy - .52 * H + Math.max(9, wt * kF * .5), 1); if (n > .5) { D.arrow(g, cx - dx, fy, cx - dx, fy - Math.max(7, n * kF), D.c.force, 4.6); name('support', cx - dx - 8, fy - Math.max(9, n * kF * .5), -1); } else name('no support', cx - .16 * S, fy - 12, -1);
        /* velocity and acceleration of the elevator, beside it */
        const my = h * .5, x1 = sm ? 9 : 38, x2 = sm ? 24 : 84; [[x1, v * (sm ? 2.6 : 3), D.c.vel, sm ? 'v' : 'velocity', h - 14], [x2, a * (sm ? 9 : 10), D.c.acc, sm ? 'a' : 'acceleration', sm ? h - 14 : h - 33]].forEach(([x, l, c, s, ly]) => { if (Math.abs(l) > 1) D.arrow(g, x, my + l / 2, x, my - l / 2, c, 4); else D.dot(g, x, my, 3, c); D.text(g, s, x, ly, { a: 'center', s: 13, b: 650, c, halo: '#05070f' }); });
        /* what the scale has shown in the last seconds */
        const gx = sw + (sm ? 41 : 48), gr = w - 12, gt = 34, gb = Math.round(h * (sm ? .54 : .6)), max = m * 15, step = [100, 200, 300, 500].find(q => max / q <= 4.05), Y = f => gb - (gb - gt) * f / max, X = c => gr - 6 - (clock - c) / WIN * (gr - 6 - gx); D.text(g, w < 345 ? 'scale (N)' : sm ? 'the scale shows (N)' : 'what the scale shows (N)', sm ? sw + 6 : gx - 36, 14, { s: 13, c: D.c.soft }); for (let f = 0; f <= max; f += step) { D.line(g, gx, Y(f), gr, Y(f), f ? D.c.grid : '#8b90a8', f ? 1 : 1.3); D.text(g, U.fix(f), gx - 6, Y(f), { a: 'right', s: 12.5 }); } D.text(g, 'time', gr, gb + 13, { a: 'right', s: 12.5 });
        g.save(); g.beginPath(); g.rect(gx, gt - 8, gr - gx + 3, gb - gt + 9); g.clip(); const p = []; hist.forEach(([c, f], i) => { if (i && Math.abs(hist[i - 1][1] - f) > 12) p.push([X(c), Y(hist[i - 1][1])]); p.push([X(c), Y(f)]); }); p.unshift([gx - 4, p[0][1]]); p.push([gr - 6, Y(n)]); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.lineTo(gr - 6, Y(wt)); g.lineTo(gx - 4, Y(wt)); g.closePath(); g.fillStyle = 'rgba(255,154,98,.2)'; g.fill(); D.line(g, gx, Y(wt), gr, Y(wt), '#fff', 1.4, [5, 4]); D.path(g, p, D.c.force, 2.6); g.restore(); D.dot(g, gr - 6, Y(n), 4, '#fff'); const seen = hist.filter(q => X(q[0]) < gx + 56), over = seen.reduce((s, q) => s + q[1] - wt, 0) > 0; D.text(g, 'weight', gx + 5, Y(wt) + (over ? 11 : -10), { s: 12.5, b: 600, c: '#fff', halo: '#000' });
        /* the same in numbers */
        const net = Math.round(n) - Math.round(wt), sg = q => (q > 0 ? '+' : '') + U.fix(q), r = gb + (sm ? 34 : 40), rx = sm ? sw + 6 : gx - 34, gap = sm ? 17 : 19; [['support \u2212 weight', D.c.soft, 12.5], [U.fix(n) + ' \u2212 ' + U.fix(wt) + ' = ' + sg(net) + ' N', D.c.force, sm ? 13.5 : 15], ['divided by ' + m + ' kg', D.c.soft, 12.5], ['= ' + U.sign(a, 1) + ' m/s\u00b2', D.c.acc, sm ? 13.5 : 15]].forEach(([s, c, z], i) => D.text(g, s, rx, r + i * gap + (i > 1 ? 5 : 0), { s: z, b: i % 2 ? 650 : 500, c, max: w - rx - 4 }));
      }
    };
  };

  /* ---------- the same jump on three worlds ---------- */
  const jump = host => {
    const V = 3, LOOP = 4.6, list = [['earth', 'Earth', U.G], ['mars', 'Mars', U.MARS], ['moon', 'Moon', U.MOON]], fig = el('figure', { class: 'fig dark' }), box = el('div', { style: 'position:relative' }); fig.append(box, el('figcaption', { text: 'The same person jumps off at 3 m/s on three worlds. The mass is the same everywhere. The pull back down is not.' })); host.append(fig);
    L.scene(box, {
      at: 1.25, height: w => w < 520 ? 236 : 262, label: 'Three people jump at the same moment, on Earth, on Mars and on the Moon. On Earth the jump reaches 0.46 meters, on Mars 1.2 meters, on the Moon 2.8 meters.',
      draw(g, w, h, t) {
        const q = t % LOOP - .35, y = h - 28, S = (y - 6) / 4.75, pw = w / 3; list.forEach(([k, name, a], i) => {
          const x = pw * i, cx = x + pw * .5, T = 2 * V / a, u = Math.max(0, Math.min(T, q)), z = V * u - a * u * u / 2, best = V * V / 2 / a; U.world(g, x, pw, h, y - 2, k); if (i) D.line(g, x, 0, x, h, '#000', 3);
          const my = y - best * S; if (q > T / 2) { D.line(g, cx - 40, my, cx + 52, my, '#fff', 1.2, [4, 4]); D.text(g, U.num(best, 2) + ' m', Math.min(cx + 60, x + pw - 5), my - 10, { a: 'right', s: 13, b: 650, c: '#fff', halo: '#000' }); }
          const air = u > 0 && u < T; D.person(g, cx, y - z * S, 1.75 * S, { arms: air ? [-60, 118] : q < 0 ? [-30, 30] : [-8, 8], c: '#5f7cff' }); D.text(g, name, cx, 17, { a: 'center', s: 14, b: 700, c: '#fff', halo: '#000' });
        });
      }
    }); L.pauseButton(box);
  };

  /* what lies on the scale: name, mass, and \u201ctheir\u201d for people. The second list travels to the Moon and to Mars. */
  const HOME = [['A bag of potatoes', [2, 12, .5]], ['A dog', [6, 40, 1]], ['A bike', [8, 16, .5]], ['A suitcase', [9, 23, 1]], ['A newborn baby', [2.6, 4.4, .2], 'their'], ['A washing machine', [55, 90, 5]], ['A laptop', [1.1, 2.6, .1]], ['A small car', [900, 1300, 50]], ['A bowling ball', [4, 7, .5]], ['A student', [50, 95, 1], 'their'], ['A refrigerator', [60, 120, 5]], ['A bucket of water', [7, 12, .5]], ['A horse', [380, 560, 10]]];
  const SPACE = [['A rock', [1.5, 9, .5]], ['A robot', [150, 260, 10]], ['A tool kit', [4, 15, 1]], ['An astronaut in a spacesuit', [140, 200, 5], 'their'], ['An oxygen tank', [5, 14, .5]], ['A rover', [180, 900, 20]], ['A camera', [1.2, 4, .2]], ['A battery', [3, 20, 1]], ['A drill', [4, 12, .5]], ['A box of food', [5, 20, 1]]];
  const RIDES = [['goes up and speeds up', 1], ['starts to go up', 1], ['goes down and slows down', 1], ['goes up and slows down', -1], ['starts to go down', -1], ['goes down and speeds up', -1]];

  L.stop({
    id: 'weight', n: 4, title: 'Your weight is not your mass', why: 'Fly to the Moon and you weigh a sixth. Did you lose anything?', secs: ['4.3', '4.5'], min: 20,
    gist: 'Mass is how much of you there is. Weight is how hard a planet pulls on you. A scale shows only how hard it has to push you up.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'You stand on the floor and press it down with 600 N. What does the floor do?', a: 2, options: [['Nothing, it just lies there.', 'Forces come in pairs. If you push the floor, the floor pushes you.'], ['It pushes you up, but less than 600 N.', 'The partners of a pair are always equally big.'], ['It pushes you up with 600 N.', 'Right. That push from below is what this stop is about.']] } },

      { t: 'guess', ask: 'You stand on a scale in an elevator that goes up at a steady speed. What does the scale show?', a: 1, options: [
        { t: 'More than usual', say: 'That happens only while it speeds up on the way up, or brakes on the way down. At a steady speed, the scale showed the same as at rest.' },
        { t: 'The same as usual', say: 'Yes. The velocity does not change, so the net force on you is zero, just as at rest.' },
        { t: 'Less than usual', say: 'At a steady speed, the scale showed the same as at rest. Less shows up while the elevator speeds up downward, or slows down on its way up.' }] },

      { t: 'lab', sim: 'lift', title: 'Ride with a scale', intro: 'You control a glass elevator in a very tall tower. The person inside stands on a scale. The arrows are the two forces on the person: the scale pushes up (support), and gravity pulls down (weight).' },

      { t: 'text', title: 'Two numbers that people mix up', verdict: true, body: [
        '<p>Your <b>mass</b> tells how much of you there is, in kilograms. You take it with you wherever you go. Your <b>weight</b> is a force: the pull of the planet or moon you stand on, in newtons.</p>',
        '<div class="eq">*w* = *mg* <small><b>Weight</b> is mass times *g*, the acceleration of free fall: 9.80 m/s^{2} on Earth, 3.71 m/s^{2} on Mars, 1.62 m/s^{2} on the Moon.</small></div>', jump,
        '<p>A scale does not measure your weight. It shows how hard it has to push you up. This push is called the <b>support force</b> or <b>normal force</b>, *N*. (The slanted *N* is the force, the upright N is the unit newton.) So two forces act on you, *N* up and *w* down. What is left over changes your velocity:</p>',
        '<div class="eq">*N* \u2212 *w* = *ma* <small>Up is plus here. At a steady speed *a* is zero, and *N* equals *w*.</small></div>',
        '<p>Astronauts on the space station have weight, too, almost nine tenths of their weight on the ground. They float because they and the station fall around the Earth together, all the time.</p>'] },

      { t: 'sort', title: 'Mass or weight?', ask: 'Which of the two does each sentence describe?', cats: ['Mass', 'Weight'], miss: 'One of them is a force and depends on the place. The other one stays with you.', items: [
        ['It is measured in newtons.', 1, 'Right. Weight is a force.'],
        ['It is the same on every planet.', 0, 'Right. You take your mass along.'],
        ['It gets smaller when you fly to Mars.', 1, 'Right. Mars pulls less than the Earth.'],
        ['It tells how hard something is to speed up.', 0, 'Right. That is inertia, and it works far away from any planet, too.'],
        ['The label on a bag of flour says 2 kg.', 0, 'Right. Kilograms measure mass.'],
        ['It pulls you back down after a jump.', 1, 'Right. That is the pull of the Earth.']] },

      { t: 'example', title: 'Going up, faster and faster', ask: 'A person of 80 kg stands on a scale in an elevator. It speeds up at 1.5 m/s^{2}, upward. What does the scale show?', steps: [
        ['Find the weight.', '*w* = *mg* = 80 kg \u00d7 9.80 m/s^{2} = 784 N'],
        ['Find the net force that this acceleration takes. It points up.', '*ma* = 80 kg \u00d7 1.5 m/s^{2} = 120 N'],
        ['The support force has to carry the weight and give this extra push.', '*N* = 784 N + 120 N = 904 N'],
        ['The person feels heavier. But the weight is still 784 N.', '']] },

      { t: 'faded', ask: 'A crate of 50 kg stands on the floor of an elevator. The elevator starts to go down, with an acceleration of 1.2 m/s^{2} downward.', lines: [
        { line: 'The weight of the crate:', ans: 490, unit: 'N', traps: [[50, 'That is the mass in kilograms. Multiply it by *g*.'], [430, 'That will be the support force. The weight does not depend on the motion.'], [60, 'That is *ma*. The weight is *mg*.']], hint: 'Multiply the mass by 9.80 m/s^{2}.', steps: ['*w* = 50 kg \u00d7 9.80 m/s^{2} = 490 N'] },
        { line: 'The size of the net force on it:', ans: 60, unit: 'N', traps: [[490, 'That is the weight alone. The net force is mass times acceleration.'], [550, 'The net force is mass times acceleration, *ma*.']], hint: 'Net force is mass times acceleration.', steps: ['*F*_{net} = *ma* = 50 kg \u00d7 1.2 m/s^{2} = 60 N, downward'] },
        { line: 'The support force of the floor:', ans: 430, unit: 'N', traps: [[550, 'That would speed the crate up upward. Here the net force points down, so the weight has to win.'], [490, 'Then the net force would be zero. But the crate speeds up.']], hint: 'The net force points down, so the weight is 60 N bigger than the support force.', steps: ['*N* = 490 N \u2212 60 N = 430 N'], say: 'Right. The floor pushes less, so you would feel lighter in there.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        const n = q => U.fix(q, q % 1 ? 1 : 0), where = [['on Earth', U.G, '9.80'], ['on the Moon', U.MOON, '1.62'], ['on Mars', U.MARS, '3.71']];
        const world = () => { const [at, a, s] = r.pick(where), [what, M, its] = r.pick(a === U.G ? HOME : SPACE); return { at, a, s, what, m: r.step(...M), its: its || 'its' }; };
        if (k % 3 === 0) { const { at, a, s, what, m, its } = world(); return { ask: what + ' has a mass of ' + n(m) + ' kg. What is ' + its + ' weight ' + at + '?', ans: m * a, unit: 'N', traps: [[a !== U.G ? m * U.G : null, 'That is the weight on Earth. Use ' + s + ' m/s^{2} here.'], [m, 'That is the mass. Multiply it by *g* to get the weight.'], [m / a, 'You divided. Weight is mass times *g*.']], hint: 'Weight is mass times *g*. ' + at[0].toUpperCase() + at.slice(1) + ', *g* is ' + s + ' m/s^{2}.', steps: ['*w* = *mg* = ' + n(m) + ' kg \u00d7 ' + s + ' m/s^{2} = ' + U.num(m * a) + ' N'] }; }
        if (k % 3 === 1) { const { at, a, s, what, m, its } = world(), W = +(m * a).toPrecision(3); return { ask: what + ' weighs ' + U.num(W) + ' N ' + at + '. What is ' + its + ' mass?', ans: W / a, unit: 'kg', traps: [[W * a, 'You multiplied. From *w* = *mg* you get *m* = *w*/*g*.'], [a !== U.G ? W / U.G : null, 'You used *g* of the Earth. ' + at[0].toUpperCase() + at.slice(1) + ', *g* is ' + s + ' m/s^{2}.'], [W, 'That is the weight. The mass is in kilograms.']], hint: 'From *w* = *mg* you get *m* = *w*/*g*.', steps: ['*m* = *w*/*g* = ' + U.num(W) + ' N \u00f7 ' + s + ' m/s^{2} = ' + U.num(W / a) + ' kg'], say: a === U.G ? 'Right. The mass is the same everywhere else, too.' : 'Right. The mass on Earth is the same.' }; }
        const [who, M] = r.pick([['A person', [50, 100, 1]], ['A crate', [20, 90, 5]], ['A dog', [8, 40, 1]], ['A suitcase', [10, 24, 1]], ['A box of books', [12, 28, 1]], ['A child', [22, 45, 1]]]), m = r.step(...M), a = r.step(.6, 1.6, .1), [ride, d] = r.pick(RIDES), w = m * U.G, N = w + d * m * a;
        return { ask: who + ' of ' + m + ' kg stands on a scale in an elevator. The elevator ' + ride + ', with an acceleration of ' + U.fix(a, 1) + ' m/s^{2}. What does the scale show?', ans: N, unit: 'N', traps: [[w - d * m * a, d > 0 ? 'The acceleration points up here, so the scale has to push harder than the weight.' : 'The acceleration points down here, so the scale pushes less than the weight.'], [w, 'That is the weight. It is right only at a steady speed.'], [m * a, 'That is the net force. The scale also has to carry the weight.']], hint: 'Does the acceleration point up or down? The elevator ' + ride + ', so the acceleration points ' + (d > 0 ? 'up' : 'down') + '.', steps: ['*w* = ' + m + ' kg \u00d7 9.80 m/s^{2} = ' + U.exact(w) + ' N', 'The acceleration points ' + (d > 0 ? 'up' : 'down') + ': *ma* = ' + m + ' kg \u00d7 ' + U.fix(a, 1) + ' m/s^{2} = ' + U.exact(m * a) + ' N', '*N* = ' + U.exact(w) + ' N ' + (d > 0 ? '+' : '\u2212') + ' ' + U.exact(m * a) + ' N = ' + U.exact(N) + ' N'] };
      }) },

      { t: 'check', qs: [
        { ask: 'You fly from the Earth to Mars. What happens to your mass and your weight?', a: 1, options: [['Both get smaller.', 'You are still made of the same stuff. Which of the two depends on the planet?'], ['Only the weight gets smaller.', 'Right. Mars pulls less on the same mass.'], ['Only the mass gets smaller.', 'It is the other way around. Mass is how much of you there is.']] },
        { ask: 'You stand on a scale in an elevator. The elevator goes down at a steady 3 m/s. What does the scale show?', a: 0, options: [['Exactly your weight', 'Right. The velocity is steady, so the net force is zero.'], ['Less than your weight', 'Going down is not enough for that. Does the velocity change?'], ['More than your weight', 'The direction does not matter. Does the velocity change?']] },
        { ask: 'You stand on a scale in an elevator. When does the scale show more than your weight?', a: 2, options: [['While you go up at a steady speed', 'At a steady speed the net force is zero.'], ['When the elevator starts to go down', 'Then the net force points down, and the scale pushes less.'], ['When the elevator comes down and brakes', 'Right. To take away a downward velocity, the net force has to point up.']] },
        { ask: 'Why do astronauts float in the space station?', a: 1, options: [['There is no gravity that far up.', 'The Earth still pulls almost nine tenths as hard up there. Something has to keep the station from flying off.'], ['They fall together with the station.', 'Right. Nothing has to hold them up, just as in an elevator that falls freely.'], ['They have no mass out in space.', 'Mass goes wherever you go.']] }] },

      { t: 'book', secs: ['4.3', '4.5'], look: ['What the book calls the support force, and what that name says about its direction.', 'What tension is. You will need it two stops from now.'], q: { ask: 'About how much does a mass of 1.0 kg weigh on the Moon, in newtons?', ans: 1.65, abs: .1, unit: 'N', traps: [[9.8, 'That is on Earth. The Moon pulls about six times less.'], [1, 'One kilogram is the mass. Its weight is a different number.']], hint: 'Look for the Moon in section 4.3, or multiply 1.0 kg by *g* on the Moon.', steps: ['*w* = 1.0 kg \u00d7 1.62 m/s^{2} = 1.62 N. With the value in the book it is 1.67 N. Both are close to 1.65 N.'], say: 'Right. The book takes 1.67 m/s^{2} for *g* on the Moon, and this page takes 1.62 m/s^{2}. So 1.6 N and 1.7 N are both fine.' } },

      { t: 'tell', ask: 'A friend steps on a scale in an elevator and says: \u201cWhen it starts to go up, I gain weight.\u201d What really happens?', model: 'The weight stays the same, because the mass and *g* do not change. But the elevator speeds up upward, and your friend has to speed up with it. For that, the scale must push up harder than the weight pulls down. The scale shows this bigger push. As soon as the speed is steady, it shows the normal weight again.', points: ['Mass and *g* stay the same, so the weight does, too.', 'To speed up upward, the scale must push harder than the weight.', 'At a steady speed the scale shows the weight again.'] }
    ]
  });
})();
