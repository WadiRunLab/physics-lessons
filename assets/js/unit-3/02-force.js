/* Stop 2. Newton's second law. The student measures force and acceleration on an air track. OpenStax 4.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u3, el = L.el;
  const CART = .5, BLOCK = .5, BOX = 1.6, LEN = 2, MARK = .2; /* kg, kg, kg (the mystery box), length of the track in m, s between two marks */

  /* ---------- what the runs say ---------- a run is { m: '1.0' or 'x' for the mystery box, F in N, a in m/s^2 } */
  const groups = pts => [...new Set((pts || []).map(p => p.m))].map(m => { const q = pts.filter(p => p.m === m); return { m, n: q.length, slope: q.reduce((s, p) => s + p.F * p.a, 0) / q.reduce((s, p) => s + p.a * p.a, 0) }; });
  const massName = m => m === 'x' ? 'cart and box' : m + ' kg';
  /* Force against acceleration in the space x, y, w, h. Every mass has its own line through zero, and the slope of the line is the mass. */
  U.cartGraph = (g, x, y, w, h, pts, now) => {
    const sm = w < 330, a = D.axes(g, { x: x + 36, y: y + 28, w: w - 36 - 16, h: h - 28 - 24, xr: [0, 12], yr: [0, 6], xt: sm ? [0, 3, 6, 9, 12] : [0, 2, 4, 6, 8, 10, 12], yt: [0, 2, 4, 6], xl: '', yl: '', s: 12.5 }), taken = []; D.text(g, 'force (N)', x + 8, y + 10, { s: 12.5, c: D.c.soft }); D.text(g, 'acceleration (m/s\u00b2)', x + w - 14, a.Y(0) - 10, { a: 'right', s: 12.5, c: D.c.soft });
    groups(pts).filter(q => q.n > 1).sort((p, q) => (q.m === now) - (p.m === now) || p.slope - q.slope).forEach(q => { const on = !now || q.m === now, e = Math.min(12, 6 / q.slope), lx = a.X(e); D.line(g, a.X(0), a.Y(0), lx, a.Y(e * q.slope), on ? D.c.beam : 'rgba(111,227,255,.38)', on ? 2.2 : 1.5); if (taken.every(t => Math.abs(t - lx) > 46)) { taken.push(lx); D.text(g, q.m === 'x' ? '?' : q.m + ' kg', Math.min(lx, x + w - 22), a.Y(6) - 9, { a: 'center', s: 12.5, b: 600, c: on ? D.c.beam : D.c.soft, halo: D.c.ink === '#f3f3f8' ? '#000' : '#fff' }); } });
    (pts || []).forEach(p => { const on = !now || p.m === now; D.dot(g, a.X(p.a), a.Y(p.F), 4.6, on ? D.c.gold : D.mixed('#000000', '#ffc857', .5)); D.ring(g, a.X(p.a), a.Y(p.F), 4.6, D.c.ink === '#f3f3f8' ? '#000' : '#fff', 1.2); }); return a;
  };
  U.cartAbout = pts => { const q = groups(pts).filter(r => r.n > 1); return q.length ? 'Force divided by acceleration: ' + q.map(r => '<b>' + U.fix(r.slope, 2) + '</b> with ' + (r.m === 'x' ? 'the cart and the box' : r.m + ' kg')).join(', ') + '.' : ''; };
  U.cartCols = [['Mass', r => massName(r.m)], ['Force', r => U.fix(r.F, 1) + ' N'], ['Acceleration', r => U.fix(r.a, 2) + ' m/s^{2}']];

  L.sims.cart = lab => {
    let x = 0, v = 0, t = 0, on = false, end = false, marks = [], old = [], hop = null, spin = 0, clock = 0;
    const book = L.notebook(lab, { cols: U.cartCols, x: r => r.a, y: r => r.F, same: (p, q) => p.m === q.m && p.F === q.F, max: 16, title: 'Your runs', about: (f, pts) => U.cartAbout(pts) }), pts = book.pts;
    const box = () => lab.v.load === 'x', m = () => CART + (box() ? BOX : +lab.v.load * BLOCK), key = () => box() ? 'x' : m().toFixed(1), acc = () => lab.v.F / m();
    const back = () => { if (marks.length > 2) old = marks; marks = []; x = v = t = 0; on = end = false; };
    const finish = () => {
      const r = { m: key(), F: lab.v.F, a: +acc().toFixed(2) }; hop = { r, u: 0 }; book.add(r); const p = pts();
      if (r.m !== 'x' && new Set(p.filter(q => q.m === r.m).map(q => q.F)).size >= 3) lab.hit('three');
      if (r.m !== 'x' && p.some(q => q.F === r.F && q.m !== 'x' && (Math.abs(q.m - 2 * r.m) < .01 || Math.abs(r.m - 2 * q.m) < .01))) lab.hit('double');
      if (r.m === '1.5') { if (Math.abs(r.a - 2) < .01) lab.hit('two'); else if (!lab.memo.t.two && lab.memo.t.double) lab.note('That gave 1.5 kg an acceleration of ' + U.fix(r.a, 2) + ' m/s^{2}. You want 2.00.'); }
    };
    const weigh = () => {
      const q = lab.v.guess, run = pts().filter(p => p.m === 'x').pop(); if (!box()) return lab.note('Put the mystery box on the cart first.', 'no'); if (!run) return lab.note('Let the cart go with the box first. Then you have a force and an acceleration to work with.', 'no'); if (!q) return lab.note('Set the mass you found first.', 'no');
      const near = b => Math.abs(q - b) <= .06; if (near(BOX)) { lab.memo.box = 1; lab.save(); lab.note('Right. The box has a mass of 1.6 kg.', 'ok'); return lab.hit('box'); }
      if (near(BOX + CART)) return lab.note('That is everything that moves, so the box <i>and</i> the cart. The cart alone has a mass of 0.5 kg.', 'no'); if (pts().some(p => p.m === 'x' && p.F === 1 && near(p.a))) return lab.note('You get this number when you multiply, and also when you divide the wrong way around. Which number has to be divided by which?', 'no'); if (pts().some(p => p.m === 'x' && (near(p.F * p.a) || near(p.F * p.a - CART)))) return lab.note('It looks as if you multiplied. How do you get the mass from the force and the acceleration?', 'no'); if (pts().some(p => p.m === 'x' && near(p.a / p.F))) return lab.note('That is upside down. Which number has to be divided by which?', 'no');
      lab.note('Not yet. The force divided by the acceleration gives the mass of everything that moves. Your last run: ' + U.fix(run.F, 1) + ' N and ' + U.fix(run.a, 2) + ' m/s^{2}.', 'no');
    };
    return {
      controls: [
        { k: 'F', name: 'Pull', min: .5, max: 6, step: .5, def: 1, unit: 'N', dec: 1 },
        { k: 'load', type: 'pick', name: 'Blocks on the cart (0.5 kg each)', def: '1', options: [['0', '0'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['x', 'Mystery box']] },
        { k: 'go', type: 'button', name: 'Let go', main: true, press: () => { back(); on = true; marks = [0]; lab.note(''); } },
        { k: 'guess', name: 'Mass of the box', min: 0, max: 4, step: .1, def: 0, unit: 'kg', dec: 1, typed: true },
        { k: 'ok', type: 'button', name: 'Check this mass', press: weigh }],
      start() { ['guess', 'ok'].forEach(k => lab.enable(k, box())); },
      change(k) { if (k === 'F' || k === 'load') back(); if (k === 'load') ['guess', 'ok'].forEach(q => lab.enable(q, box())); },
      meters: [{ name: 'Mass that moves', val: () => box() && !lab.memo.box ? '0.5\u00a0kg + ?' : U.fix(m(), 1) + '\u00a0kg' }, { name: 'Acceleration', val: () => end ? U.fix(acc(), 2) + '\u00a0m/s^{2}' : '\u2013' }],
      tasks: [
        { id: 'three', ask: 'Keep one block on the cart. Let it go with three different pulls. What pattern do you see?', count: () => Math.min(3, Math.max(0, ...groups(pts()).filter(q => q.m !== 'x').map(q => q.n))) + ' of 3', say: 'Twice the pull gives twice the acceleration. The points lie on a straight line through zero.' },
        { id: 'double', ask: 'Now double the mass that moves, and pull as hard as in one of your runs before.', say: 'Half the acceleration. The same pull has twice as much mass to speed up.', hint: 'With one block, 1.0 kg moves. How many blocks make 2.0 kg? Don\u2019t forget the cart.' },
        { id: 'two', ask: 'Which pull gives 1.5 kg an acceleration of exactly 2.0 m/s^{2}? Work it out on paper, then test it.', say: 'It takes 3.0 N. One newton gives 1 kg an acceleration of 1 m/s^{2}. For 1.5 kg and 2 m/s^{2} you need 1.5 \u00d7 2 = 3.', hint: 'Look at your line for 1.0 kg: 2 N gives 2 m/s^{2}. With more mass you need more.' },
        { id: 'box', ask: 'Put the mystery box on the cart and find its mass.', say: 'The box has a mass of 1.6 kg. You found it without a scale, just by pulling the box.', hint: 'Force divided by acceleration gives the mass of everything that moves. 0.5 kg of it is the cart.' }
      ],
      height: w => w < 600 ? 350 : 340,
      describe: () => 'A cart on an air track with ' + (box() ? 'a mystery box' : lab.v.load + ' blocks') + ' on it is pulled with ' + U.fix(lab.v.F, 1) + ' newtons. ' + (on ? 'It is running.' : end ? 'It reached the end. Its acceleration was ' + U.fix(acc(), 2) + ' meters per second squared.' : 'It waits at the start.') + ' ' + pts().length + ' runs are on the graph of force against acceleration.',
      extra: book.extra,
      tick(dt) {
        clock += dt; if (hop) { hop.u += dt * 1.5; if (hop.u >= 1) hop = null; }
        if (on) { const a = acc(), n = Math.floor((t + dt) / MARK + 1e-9); t += dt; while (marks.length <= n && a * (marks.length * MARK) ** 2 / 2 <= LEN) marks.push(a * (marks.length * MARK) ** 2 / 2); x = a * t * t / 2; v = a * t; if (x >= LEN) { x = LEN; v = 0; on = false; end = true; finish(); } spin = x * 26; }
        return on || !!hop || !L.calm();
      },
      draw(g, w, h) {
        const sm = w < 600, gw = sm ? w : Math.min(320, w * .4), gh = sm ? Math.max(144, h * .5) : h - 8, gx = sm ? 0 : w - gw, y = h - (sm ? 46 : 58), cl = sm ? 58 : 84, ch = sm ? 17 : 22, bh = sm ? 15 : 20, kF = 13, x0 = (sm ? 24 : 26) + cl / 2, x1 = (sm ? w : gx) - 86 - cl / 2, X = q => x0 + (x1 - x0) * q / LEN, cx = X(x), front = cx + cl / 2, mx = x1 + cl / 2 + 22;
        if (!sm) { g.save(); g.beginPath(); g.rect(0, 0, gx - 4, h); g.clip(); U.lamps(g, gx, 12, y - 2, gx / 8.8, gx * .24); g.restore(); } else D.glow(g, w * .4, y - 30, w * .5, [90, 110, 190], .22);
        /* the graph; the newest point flies to its place */
        const shown = hop ? pts().filter(p => !(p.m === hop.r.m && p.F === hop.r.F)) : pts(), a = U.cartGraph(g, gx, sm ? 0 : 4, gw, gh, shown, key()); if (!pts().length) D.text(g, 'every run adds a point', gx + gw * .54, (sm ? 0 : 4) + gh * .46, { a: 'center', s: 13 });
        /* track: a hollow beam with small holes, air comes out of them */
        const tx = x0 - cl / 2 - 8, tw = mx - 12 - tx; D.box(g, tx, y, tw, 9, 2, D.fade(g, 0, y, 0, y + 9, ['#c9d3ee', '#7c87b0', '#454d70'])); for (let px = tx + 7, i = 0; px < tx + tw - 4; px += 9, i++) { const u = L.calm() ? .5 : (clock * 1.7 + U.dust(i)) % 1; D.line(g, px, y - 1 - 3 * u, px, y - 2 - 4 * u, 'rgba(150,220,255,' + .7 * (1 - u) + ')', 1.2); } [tx + 14, tx + tw - 16].forEach(px => D.box(g, px - 3, y + 9, 6, sm ? 4 : 7, 1, '#4a4f68'));
        /* motor: a box with a display and a drum that winds up the string */
        const by = y - 5, cy = by - ch / 2 + 1, dr = sm ? 9 : 11, bxw = 62; D.box(g, mx - 8, y - (sm ? 44 : 50), bxw, sm ? 53 : 59, 5, D.fade(g, 0, y - 50, 0, y + 9, ['#646b8a', '#3a3f58']), 'rgba(200,208,240,.35)', 1); D.lcd(g, mx - 8 + bxw / 2, y - (sm ? 32 : 36), U.fix(lab.v.F, 1) + ' N', { s: 13.5 });
        D.line(g, front - 2, cy, mx, cy, '#dfe2ee', 1.3); D.dot(g, mx, cy + dr - 1, dr, '#1a1c28'); D.ring(g, mx, cy + dr - 1, dr, '#c4c9da', 2); for (let i = 0; i < 3; i++) { const q = spin + i * D.TAU / 3; D.line(g, mx, cy + dr - 1, mx + Math.cos(q) * dr * .8, cy + dr - 1 + Math.sin(q) * dr * .8, '#8b90a8', 1.6); }
        /* cart with its load */
        const bw = sm ? 46 : 60, fs = sm ? 12.5 : 13; let top = by - ch; D.glow(g, cx, y - 2, cl * .5, [120, 210, 255], .25); D.box(g, cx - cl / 2, top, cl, ch, 4, D.fade(g, 0, top, 0, by, ['#8fa6ff', '#4d64d8', '#2b3a8c']), 'rgba(220,228,255,.6)', 1); D.text(g, '0.5 kg', cx, by - ch / 2 + .5, { a: 'center', s: fs, b: 700, c: '#fff' });
        if (box()) { const q = sm ? 40 : 52; top -= q; D.box(g, cx - bw / 2, top, bw, q, 3, D.fade(g, 0, top, 0, top + q, ['#c07ad8', '#8a4fb0', '#54306e']), '#e0b4f2', 1.2); g.fillStyle = 'rgba(255,220,130,.85)'; g.fillRect(cx - 4, top, 8, q); g.fillRect(cx - bw / 2, top + q * .42, bw, 7); D.box(g, cx - 21, top + q / 2 - 12, 42, 23, 3, 'rgba(30,12,40,.86)'); D.text(g, lab.memo.box ? '1.6 kg' : '?', cx, top + q / 2, { a: 'center', s: lab.memo.box ? 12.5 : 17, b: 700, c: '#fff' }); }
        else for (let i = 0; i < +lab.v.load; i++) { top -= bh; D.box(g, cx - bw / 2, top, bw, bh - 1, 2, D.fade(g, 0, top, 0, top + bh, ['#ffd98a', '#d99f3a', '#8f5f16']), 'rgba(255,240,200,.7)', 1); D.text(g, '0.5 kg', cx, top + bh / 2, { a: 'center', s: fs, b: 700, c: '#2a1b05' }); }
        /* the pull is as long at the end as at the start; the speed grows */
        if (!end) { D.arrow(g, front, cy, front + lab.v.F * kF, cy, D.c.force, 4.4); if (front + 40 < mx - 8) D.text(g, 'pull', front + 5, cy - 14, { s: 13, b: 600, c: D.c.force, halo: '#000' }); }
        if (v > .1) { const q = v * 11, ay = top - 10; D.arrow(g, cx - q / 2, ay, cx + q / 2, ay, D.c.vel, 3); if (!sm || ay - 22 > gh) D.text(g, 'speed', cx, ay - 13, { a: 'center', s: 13, b: 600, c: D.c.vel, halo: '#000' }); }
        /* marks of this run and of the one before */
        const r1 = y + (sm ? 20 : 27), r2 = r1 + (sm ? 15 : 17); [[marks, r1, 'now', D.c.gold], [old, r2, 'before', D.mixed('#000000', '#ffc857', .55)]].forEach(([q, yy, s, c], i) => { if (!q.length || (i && q.length < 2)) return; D.text(g, s, 5, yy, { s: 12.5, c: i ? D.c.soft : '#fff' }); q.forEach(z => D.dot(g, X(z), yy, sm ? 3 : 3.6, c)); });
        if (hop) { const u = hop.u * hop.u * (3 - 2 * hop.u), ex = a.X(hop.r.a), ey = a.Y(hop.r.F), px = X(LEN) + (ex - X(LEN)) * u, py = top + (ey - top) * u - Math.sin(u * Math.PI) * 26; D.glow(g, px, py, 22, [255, 200, 87], .9); D.dot(g, px, py, 5, '#fff3d0'); }
      }
    };
  };

  /* Push against friction: only what is left over makes the acceleration. */
  const left = d => {
    const M = 20, F = 40; let P = 100; const wrap = el('div', {}); d.append(wrap);
    const f = L.figure(wrap, {
      dark: true, height: w => w < 520 ? 176 : 172, label: 'A crate of 20 kilograms is pushed to the right. Friction of up to 40 newtons pushes to the left. Below, the net force and the acceleration are drawn.', cap: 'A crate of 20 kg. Friction can hold it back with up to 40 N. Move the slider to change the push.',
      draw(g, w, h) {
        const fr = Math.min(P, F), n = P - fr, a = n / M, bw = 58, bh = 46, y = 86, tiny = w < 335, cx = w * (tiny ? .44 : .4), k = Math.min(1.35, (w - cx - bw / 2 - 92) / 160); void h; D.ground(g, 0, w, y, { depth: 14 }); D.block(g, cx - bw / 2, y - bh, bw, bh, { c: '#a9743c', name: '20 kg' });
        if (P) D.vec(g, cx + bw / 2 + 2, y - bh * .55, P * k, 0, D.c.force, { name: 'push ' + P + ' N', w: 4 }); if (fr) { D.arrow(g, cx - bw / 2 - 2, y - 8, cx - bw / 2 - 2 - fr * k, y - 8, D.c.force, 4); D.text(g, 'friction ' + fr + ' N', cx - bw / 2 - 6, y - 25, { a: 'right', s: 13, b: 600, c: D.c.force, halo: '#000' }); }
        const y1 = 118, y2 = 148, tx = tiny ? 96 : w < 520 ? 104 : cx - bw / 2 - 20; D.text(g, 'net force', tx, y1, { a: 'right', s: 13, b: 600, c: '#fff' }); D.text(g, 'acceleration', tx, y2, { a: 'right', s: 13, b: 600, c: '#fff' }); const row = (yy, len, c, s) => { if (len > 3) D.arrow(g, tx + 12, yy, tx + 12 + len, yy, c, 4); else D.dot(g, tx + 14, yy, 3, c); D.text(g, s, tx + 24 + Math.max(4, len), yy, { s: 13.5, b: 600, c }); };
        row(y1, n * k, D.c.force, n ? P + ' \u2212 ' + fr + ' = ' + n + ' N' : 'zero'); row(y2, a * 16 * Math.min(1, k), D.c.acc, n ? n + (tiny ? ' \u00f7 20 = ' : ' N \u00f7 20 kg = ') + U.fix(a, 1) + ' m/s\u00b2' : 'zero');
      }
    });
    const out = el('output', {}), r = el('input', { type: 'range', min: 0, max: 160, step: 10, value: P, 'aria-label': 'Push', oninput: () => { P = +r.value; put(); } }), put = () => { r.style.setProperty('--at', P / 1.6 + '%'); const n = Math.max(0, P - F); out.textContent = 'push ' + P + ' N'; r.setAttribute('aria-valuetext', 'push ' + P + ' newtons, net force ' + n + ' newtons, acceleration ' + U.fix(n / M, 1) + ' meters per second squared'); f.view.paint(); };
    wrap.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  /* [what, mass range, force range] */
  const THINGS = [['a shopping cart', [15, 40, 1], [20, 60, 5]], ['a hospital bed with a patient', [140, 240, 10], [60, 180, 10]], ['a motorcycle with its rider', [220, 320, 10], [400, 1300, 50]], ['a car', [900, 1800, 50], [1200, 3600, 100]], ['a pallet jack with its load', [300, 700, 20], [150, 400, 10]], ['a bike with its rider', [70, 105, 1], [40, 160, 5]], ['a drone', [1.2, 3.8, .2], [2, 7, .5]]];
  /* what moves, its mass, its greatest speed in m/s, and the greatest acceleration in m/s^2 when it speeds up and when it brakes */
  const MOVES = [['A car', [900, 1800, 50], 28, 3.5, 7], ['A loaded van', [2400, 3400, 100], 25, 2, 6], ['A motorcycle with its rider', [220, 320, 10], 28, 5, 7], ['A bus', [9000, 14000, 500], 20, 1.3, 4], ['A forklift', [2800, 4600, 100], 6, 1.2, 2.5], ['A cyclist with the bike', [70, 105, 1], 10, 1.4, 4]];

  L.stop({
    id: 'force', n: 2, title: 'Force, mass and acceleration', why: 'The same push makes an empty cart shoot off and a full one crawl. What is the rule?', secs: ['4.3'], min: 25,
    gist: 'The net force on a thing equals its mass times its acceleration. More force, more acceleration. More mass, less.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'You push a box over the floor with 60 N, and it moves at a steady speed. How big is the friction?', a: 1, options: [['Less than 60 N, or the box would not move', 'Then a net force would be left over, and the box would get faster. Is it getting faster?'], ['Exactly 60 N', 'Right. The speed is steady, so the net force is zero, and friction cancels your push.'], ['More than 60 N', 'Then the net force would point backward, and the box would get slower.']] } },

      { t: 'guess', ask: 'You push an empty shopping cart. Then you push a full one that has twice the mass, just as hard. Both roll almost without friction. How big is the acceleration of the full cart?', a: 1, options: [
        { t: 'The same', say: 'The push was the same, but the acceleration was not. Twice the mass got only half of it.' },
        { t: 'Half as big', say: 'Yes. The same force on twice the mass gives half the acceleration.' },
        { t: 'A quarter as big', say: 'It is not that bad. Twice the mass means half the acceleration, not a quarter.' }] },

      { t: 'lab', sim: 'cart', title: 'Find the rule', intro: 'A cart floats on a cushion of air, so there is almost no friction. A motor pulls it with a force that stays the same all the way. A catch holds the cart until you press Let go. The cart leaves a mark every 0.2 s, and a sensor measures its acceleration.' },

      { t: 'text', title: 'One rule for everything that moves', verdict: true, body: [
        '<p>Twice the force gives twice the acceleration. Twice the mass gives half the acceleration. One short formula says both:</p>',
        '<div class="eq">*F*_{net} = *ma* <small><b>Newton\u2019s second law.</b> Net force equals mass times acceleration. The acceleration points in the same direction as the net force.</small></div>',
        (d, c) => { const p = ((c.st.b.lab1 || {}).lab || {}).pts, q = groups(p).filter(r => r.n > 1 && r.m !== 'x').sort((a, b) => b.n - a.n)[0]; d.append(el('div', { class: 'prose', html: L.mk('<p>On your graph, every mass has its own line, and the slope of the line is the mass. ' + (q ? 'With ' + q.m + ' kg on the track, your runs gave a slope of <b>' + U.fix(q.slope, 2) + ' kg</b>.' : 'A heavier cart gives a steeper line.') + '</p>') })); },
        '<p>Force is measured in <b>newtons</b> (N). One newton gives a mass of 1 kg an acceleration of 1 m/s^{2}. You need about 1 N to hold up a small apple.</p>',
        '<p>What counts is the <b>net</b> force. On your track there was almost no friction, so the net force was simply the pull. In real life, friction takes its part first, and only the rest speeds things up:</p>', left] },

      { t: 'sort', title: 'Half, the same or double?', ask: 'A force pulls a cart that rolls without friction. Then something changes. What becomes of the acceleration?', cats: ['Half', 'The same', 'Double'], miss: 'Divide force by mass, before and after. You can use simple numbers, such as 4 N and 2 kg.', items: [
        ['Twice the force, same mass', 2, 'Right. Force and acceleration grow together.'],
        ['Same force, twice the mass', 0, 'Right. The force has to speed up twice as much.'],
        ['Twice the force, twice the mass', 1, 'Right. Each kilogram still gets as much force as before.'],
        ['Same force, half the mass', 2, 'Right. Less mass, so the same force does more.'],
        ['Half the force, same mass', 0, 'Right. Half the force, half the acceleration.']] },

      { t: 'example', title: 'A car pulls away', ask: 'A car of 1,200 kg speeds up from 5.0 m/s to 20.0 m/s in 6.0 s. How big is the net force on it?', steps: [
        ['Find the change of the velocity.', '\u0394*v* = 20.0 m/s \u2212 5.0 m/s = 15.0 m/s'],
        ['Divide it by the time. That is the acceleration, as in unit 2.', '*a* = ' + L.frac('15.0 m/s', '6.0 s') + ' = 2.5 m/s^{2}'],
        ['Multiply by the mass.', '*F*_{net} = *ma* = 1,200 kg \u00d7 2.5 m/s^{2} = 3,000 N'],
        ['The push forward must be bigger than that, because air and friction hold the car back.', '']] },

      { t: 'faded', ask: 'A worker pushes a cart of 40 kg with 90 N. Friction holds it back with 30 N. It starts from rest.', lines: [
        { line: 'The net force:', ans: 60, unit: 'N', traps: [[120, 'You added them. Friction points the other way, so subtract it.'], [90, 'That is the push alone. Friction takes a part of it away.']], hint: 'Forward is plus, backward is minus.', steps: ['*F*_{net} = 90 N \u2212 30 N = 60 N'] },
        { line: 'The acceleration:', ans: 1.5, unit: 'm/s^{2}', traps: [[2.25, 'You used the push alone. Use the net force.'], [40 / 60, 'That is upside down. Divide the force by the mass.'], [2400, 'You multiplied. From *F* = *ma* you get *a* = *F*/*m*.'], [3, 'You added the two forces. Friction points the other way.']], hint: 'Divide the net force by the mass.', steps: ['*a* = *F*_{net}/*m* = 60 N \u00f7 40 kg = 1.5 m/s^{2}'] },
        { line: 'The speed after 2.0 s:', ans: 3, unit: 'm/s', traps: [[.75, 'You divided. In each second the speed grows by 1.5 m/s.'], [1.5, 'That is the speed after one second.']], hint: 'In each second the speed grows by 1.5 m/s.', steps: ['*v* = *at* = 1.5 m/s^{2} \u00d7 2.0 s = 3.0 m/s'], say: 'Right. That is a slow jog, so the worker should ease off soon.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        const n = (q, d) => U.fix(q, d == null ? (q % 1 ? 1 : 0) : d);
        if (k % 3 === 0) { const [what, M, F] = r.pick(THINGS); let m, f; do { m = r.step(...M); f = r.step(...F); } while (Math.abs(f / m - m / f) < .1 * f / m || Math.abs(m - 1) < .1); const a = f / m; return { ask: 'A net force of ' + n(f) + ' N acts on ' + what + '. The mass is ' + n(m) + ' kg. What is the acceleration?', ans: a, unit: 'm/s^{2}', traps: [[m / f, 'That is upside down. Divide the force by the mass.'], [m * f, 'You multiplied. From *F* = *ma* you get *a* = *F*/*m*.']], hint: 'From *F* = *ma* you get *a* = *F*/*m*.', steps: ['*a* = *F*_{net}/*m*', '*a* = ' + n(f) + ' N \u00f7 ' + n(m) + ' kg = ' + U.num(a) + ' m/s^{2}'] }; }
        if (k % 3 === 1) { const [what, M, top, up, down] = r.pick(MOVES), m = r.step(...M), stop = r() < .4; let v0, dv, t; do { v0 = stop ? r.step(3, top, 1) : r.step(0, top - 2, 1); dv = stop ? v0 : r.step(2, top - v0, 1); t = r.step(1, 16, .5); } while (dv / t > (stop ? down : up) || dv / t < .4 || Math.abs(dv / t - 1) < .05 || +(dv / t).toFixed(2) !== dv / t); /* two decimals at most, so the steps add up on paper */
          const a = dv / t, f = m * a;
          return { ask: what + ' (' + n(m) + ' kg) ' + (stop ? 'brakes from ' + v0 + ' m/s to a stop' : v0 ? 'speeds up from ' + v0 + ' m/s to ' + (v0 + dv) + ' m/s' : 'speeds up from rest to ' + dv + ' m/s') + ' in ' + n(t, 1) + ' s. How big is the net force on it?', ans: f, unit: 'N', traps: [[m * dv, 'You left out the time. Divide the change of the velocity by the time first.'], [!stop && v0 ? m * (v0 + dv) / t : null, 'You used the final velocity. What counts is the change of the velocity.'], [a, 'That is the acceleration. Multiply it by the mass to get the force.'], [m * dv * t, 'You multiplied by the time. Divide by it.'], [stop ? -f : null, 'The size is right, and the force does point backward. The question asks only how big it is, so leave out the minus sign.']], hint: 'First find the acceleration: change of velocity divided by time. Then multiply by the mass.', steps: ['*a* = \u0394*v*/\u0394*t* = ' + dv + ' m/s \u00f7 ' + n(t, 1) + ' s = ' + U.exact(a) + ' m/s^{2}', '*F*_{net} = *ma* = ' + n(m) + ' kg \u00d7 ' + U.exact(a) + ' m/s^{2} = ' + U.num(f) + ' N'], say: stop ? 'Right. The force points backward, against the motion.' : 'Right. It points forward, in the direction of the motion.' }; }
        const [what, M, P, R] = r.pick([['a crate', [30, 80, 2], [160, 320, 10], [90, 220, 10]], ['a sled with a child on it', [25, 45, 1], [50, 110, 5], [20, 60, 5]], ['a stalled car', [1000, 1600, 50], [300, 560, 10], [150, 280, 10]], ['a laundry cart', [30, 80, 2], [30, 110, 5], [10, 40, 5]], ['a wheelbarrow', [40, 90, 2], [60, 160, 5], [20, 70, 5]]]), q = { m: 0, p: 0, f: 0 }; do { q.m = r.step(...M); q.p = r.step(...P); q.f = r.step(...R); } while (q.p < q.f * 1.25 || (q.p - q.f) / q.m > 3 || Math.abs((q.p - q.f) / q.m - 1) < .1); const { m, p, f } = q, a = (p - f) / m;
        return { ask: 'You push ' + what + ' with ' + p + ' N. Friction holds it back with ' + f + ' N. The mass is ' + n(m) + ' kg. What is the acceleration?', ans: a, unit: 'm/s^{2}', pic: U.pushPic({ right: [['push', p]], left: [['friction', f]], v: 0, label: 'A block with a push of ' + p + ' newtons to the right and friction of ' + f + ' newtons to the left.' }), traps: [[p / m, 'You used the push alone. Subtract the friction first.'], [(p + f) / m, 'You added the friction. It points the other way, so subtract it.'], [p - f, 'That is the net force. Divide it by the mass.'], [m / (p - f), 'That is upside down. Divide the net force by the mass.']], hint: 'First find the net force: push minus friction. Then divide by the mass.', steps: ['*F*_{net} = ' + p + ' N \u2212 ' + f + ' N = ' + (p - f) + ' N', '*a* = ' + (p - f) + ' N \u00f7 ' + n(m) + ' kg = ' + U.num(a) + ' m/s^{2}'] };
      }) },

      { t: 'check', qs: [
        { ask: 'A net force gives an empty trailer an acceleration of 4 m/s^{2}. Loaded, the trailer has four times the mass. What does the same net force give it now?', a: 0, options: [['1 m/s^{2}', 'Right. Four times the mass means a quarter of the acceleration.'], ['4 m/s^{2}', 'The force is the same, but it has to speed up four times as much mass.'], ['16 m/s^{2}', 'More mass makes it harder to speed up, not easier.']] },
        { ask: 'A truck drives to the east. The net force on it points to the west. What do you know?', a: 2, options: [['The truck moves to the west.', 'A force does not tell where something is going. It tells how the velocity changes.'], ['The truck stands still.', 'It drives to the east. The question is how its velocity changes.'], ['The truck gets slower.', 'Right. Its acceleration points to the west, against its motion.']] },
        { ask: 'You sit in a car that hits a wall. Why does an airbag help?', a: 1, options: [['It takes away your inertia.', 'Your inertia comes with your mass, and an airbag does not change that.'], ['It gives you more time to stop.', 'Right. The same change of velocity in more time means less acceleration, and so less force on you.'], ['It keeps your velocity from changing.', 'Your velocity has to drop to zero in any case. But how quickly?']] },
        { ask: 'You keep pushing a cart so that the net force on it is always 20 N forward. What does the cart do?', a: 1, options: [['It moves at a steady speed.', 'That happens when the net force is zero. Here some force is left over all the time.'], ['It gets faster and faster.', 'Right. A steady net force gives a steady acceleration, so the speed keeps growing.'], ['It speeds up at first and then keeps its speed.', 'In real life that happens because the drag of the air grows until the net force is zero. Here the net force stays the same.']] }] },

      { t: 'book', secs: ['4.3'], look: ['The example with the lawn mower. Which forces are on the drawing, and which of them count for the acceleration?', 'What the book calls a system, and how it decides which forces come from outside.'], q: { ask: 'In the lawn mower example, the net force on the mower is 51 N and its mass is 24 kg. What is its acceleration?', ans: 2.125, abs: .04, unit: 'm/s^{2}', traps: [[24 / 51, 'That is upside down. Divide the force by the mass.'], [51 * 24, 'You multiplied. Divide the force by the mass.']], hint: 'Find the example with the lawn mower, or work it out: *a* = *F*/*m*.', steps: ['*a* = 51 N \u00f7 24 kg = 2.1 m/s^{2}'], say: 'Right. The book rounds it to 2.1 m/s^{2}.' } },

      { t: 'tell', ask: 'The same truck, with the same engine, needs much longer to get up to speed when it is loaded. Explain why.', model: 'The engine gives the truck about the same net force, loaded or empty. The loaded truck has more mass. Acceleration is net force divided by mass, so more mass means less acceleration. With less acceleration it takes longer to reach the same speed.', points: ['The net force is about the same.', 'More mass means less acceleration.', 'Less acceleration means more time to reach the speed.'] }
    ]
  });
})();
