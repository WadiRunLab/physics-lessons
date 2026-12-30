/* Stop 1. Momentum: a robot stops a ball, a cyclist and a car with a steady force. Force times time is always mass times velocity. OpenStax 8.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c8, F = L.frac, clamp = U.clamp;
  const THING = { ball: ['bowling ball', 6], bike: ['cyclist', 90], car: ['car', 1200] }, END = 9, LEFT = 3.2, WIDE = 13.8, LEAD = 1.1; /* the robot can go back for 9 m; the picture shows 13.8 m */

  /* ---------- drawings ---------- */
  /* A person on a bicycle. The front wheel ends at x, the wheels stand on y, k = pixels for one meter, a = how far the wheels have turned */
  const bike = (g, x, y, k, a) => {
    const R = .34, w = Math.max(1.5, .045 * k), f = [x - R * k, y - R * k], b = [f[0] - 1.02 * k, f[1]], P = (u, v) => [b[0] + u * k, y - v * k], tube = (p, q, c, t) => U.limb(g, [p, q], t || w, c);
    const two = (p, q, l, s) => { const d = Math.min(Math.hypot(q[0] - p[0], q[1] - p[1]), 1.99 * l), e = Math.atan2(q[1] - p[1], q[0] - p[0]) + s * Math.acos(d / 2 / l); return [p[0] + Math.cos(e) * l, p[1] + Math.sin(e) * l]; };
    const bb = P(.43, .28), st = P(.3, .86), hd = P(.9, .84), br = P(.88, 1.02), hip = P(.27, .98), sh = P(.62, 1.47), foot = s => [bb[0] + s * .17 * k, bb[1]], leg = (s, c) => { const q = foot(s), kn = two(hip, q, .43 * k, -1); U.limb(g, [hip, kn, q], .115 * k, c); U.limb(g, [[q[0] - .05 * k, q[1] + .03 * k], [q[0] + .12 * k, q[1] + .03 * k]], .075 * k, '#e8ebf5'); };
    leg(-1, '#3c4870'); [b, f].forEach(c => { for (let i = 0; i < 5; i++) { const e = a + i * Math.PI / 5; D.line(g, c[0] - Math.cos(e) * R * k, c[1] - Math.sin(e) * R * k, c[0] + Math.cos(e) * R * k, c[1] + Math.sin(e) * R * k, 'rgba(214,220,240,.3)', .9); } D.ring(g, c[0], c[1], R * k - w * .5, '#cfd5e8', w * 1.15); D.dot(g, c[0], c[1], w, '#cfd5e8'); });
    [[b, bb], [b, st], [bb, st], [bb, hd], [st, hd], [hd, f]].forEach(([p, q]) => tube(p, q, '#ffb347')); tube(hd, br, '#dfe3f0'); tube(P(.2, .9), P(.38, .9), '#20263c', w * 1.5); D.dot(g, bb[0], bb[1], w * 1.4, '#dfe3f0');
    leg(1, '#55649a'); U.limb(g, [hip, sh], .2 * k, '#2fae8b'); U.limb(g, [sh, two(sh, br, .32 * k, 1), br], .085 * k, '#d9ddec'); U.limb(g, [sh, two(sh, br, .32 * k, 1)].map((p, i, l) => i ? [(l[0][0] + p[0]) / 2, (l[0][1] + p[1]) / 2] : p), .115 * k, '#2fae8b');
    const hx = P(.77, 1.69); D.dot(g, hx[0], hx[1], .115 * k, '#d9ddec'); g.beginPath(); g.ellipse(hx[0] - .015 * k, hx[1] - .025 * k, .155 * k, .135 * k, .22, Math.PI, 0); g.closePath(); g.fillStyle = '#ff7b6b'; g.fill();
  };
  /* a bowling ball with its three holes */
  const bowl = (g, x, y, r, a) => { const f = g.createRadialGradient(x - r * .4, y - r * .45, r * .05, x, y, r); f.addColorStop(0, '#d9ccff'); f.addColorStop(.3, '#7a5cf0'); f.addColorStop(1, '#22125c'); D.dot(g, x, y, r, f); [-.32, 0, .32].forEach((q, i) => D.dot(g, x + Math.cos(a + q) * r * (i === 1 ? .62 : .42), y + Math.sin(a + q) * r * (i === 1 ? .62 : .42), Math.max(1, r * .11), '#140a38')); };
  /* the thing whose front end is at x */
  const thing = (g, who, x, y, k, way) => { if (who === 'ball') { const r = Math.max(.22 * k, 8); bowl(g, x - r, y - r, r, way * k / r); } else if (who === 'bike') bike(g, x, y, k, way / .34); else D.car(g, x - 2.08 * k, y, 4.2 * k, { c: '#e5485a', turn: way / .34, lamp: 0 }); };
  /* The robot. Its pad touches the thing at x, k = pixels for one meter, text = what its display says */
  const robot = (g, x, y, k, text, on) => {
    const q = (a, b, w, h, r, c, s) => D.box(g, x + a * k, y - b * k, w * k, h * k, r * k, c, s, 1.1), wheel = a => { D.dot(g, x + a * k, y - .13 * k, .13 * k, '#171a28'); D.ring(g, x + a * k, y - .13 * k, .13 * k, '#8d94b0', Math.max(1, .025 * k)); D.dot(g, x + a * k, y - .13 * k, .045 * k, '#cfd5e8'); };
    if (on) D.glow(g, x + .05 * k, y - .34 * k, .7 * k, [255, 154, 98], .5); q(.1, .4, .42, .1, .03, '#8d94b0'); q(.1, .27, .42, .07, .03, '#5b617c'); q(0, .62, .11, .55, .05, D.fade(g, x, 0, x + .11 * k, 0, ['#ffb98f', '#e8743a'])); q(.44, .68, .78, .53, .13, D.fade(g, 0, y - .68 * k, 0, y - .15 * k, ['#f7f9ff', '#c5cbe0', '#7b829f']), 'rgba(255,255,255,.55)'); q(.44, .33, .78, .06, 0, '#e8743a'); wheel(.62); wheel(1.04);
    if (text) { D.line(g, x + .83 * k, y - .68 * k, x + .83 * k, y - .68 * k - 6, '#8d94b0', 3); D.lcd(g, x + .83 * k, y - .68 * k - 16, text, { s: 13, w: Math.max(56, 16 + text.length * 7.6), c: '#ffb07c' }); }
  };

  /* Everything about one run. at(q): how far and how fast, q seconds after the robot has begun to push. A long run ends at the wall. */
  const ride = r => { const m = THING[r.who][1], a = r.F / m, p = m * r.v, T = p / r.F, far = r.v * T / 2, out = far > END + 1e-6, stop = out ? (r.v - Math.sqrt(r.v ** 2 - 2 * a * END)) / a : T; return { ...r, m, p, T, far, out, stop, at: q => { if (q <= 0) return [r.v * q, r.v]; q = Math.min(q, stop); return [r.v * q - a * q * q / 2, r.v - a * q]; } }; };
  const lead = r => Math.min(LEFT, LEAD * r.v), sec = t => Math.abs(t * 100 - Math.round(t * 100)) < .02 ? L.fix(t, 2) : L.fix(t, 3);

  L.sims.stop = lab => {
    let run = '', q = 0, u = 0; const runs = [], M = lab.memo, now = () => ride({ who: lab.v.who, v: lab.v.v, F: Math.round(lab.v.F) }), other = () => { const r = runs.slice().reverse().find(o => o.who !== lab.v.who); return r && ride(r); };
    const done = () => {
      const r = now(), { who, v, F: f } = r, is = (w, s, n) => who === w && v === s && f === n; run = 'end'; runs.push({ who, v, F: f }); if (r.out) return lab.note('The track of the robot ends after 9 m, and the ' + THING[who][0] + ' was still moving at ' + L.fix(r.at(q)[1], 1) + ' m/s. Push harder.', 'no');
      if (is('bike', 5, 200)) M.a = 1; if (is('bike', 5, 400)) M.b = 1; if (is('bike', 1, 90)) M.c = 1; if (is('ball', 15, 90)) M.d = 1; lab.save(); lab.drawTasks();
      if (who === 'bike' && v === 5 && f !== 150 && Math.abs(r.T - 3) < .06) lab.note('Very close. It took ' + sec(r.T) + ' s, and it should be exactly 3.00 s.', 'no'); else lab.note(L.fix(f, 0) + ' N \u00d7 ' + sec(r.T) + ' s = ' + L.fix(r.p, 0) + ' N\u00b7s', 'ok');
      if (M.a && M.b) lab.hit('double'); if (is('bike', 5, 150)) lab.hit('three'); if (M.c && M.d) lab.hit('same'); if (is('car', 5, 2000)) lab.hit('car');
    };
    return {
      controls: [
        { k: 'who', type: 'pick', name: 'What rolls in?', def: 'bike', options: [['ball', 'Ball, 6.0 kg'], ['bike', 'Cyclist, 90 kg'], ['car', 'Car, 1,200 kg']] },
        { k: 'v', name: 'Speed', min: .5, max: 16, step: .5, def: 4, unit: 'm/s', dec: 1 },
        { k: 'F', name: 'Force of the robot', min: 10, max: 10000, log: true, jump: 5, def: 150, unit: 'N', dec: 0, typed: true },
        { k: 'go', type: 'button', name: 'Let it roll', main: true, press() { run = 'back'; u = 0; q = -lead(now()) / lab.v.v; lab.note(''); } }],
      change() { run = ''; q = u = 0; lab.note(''); },
      meters: [{ name: 'Speed', val: () => L.fix(run === 'go' || run === 'end' ? now().at(q)[1] * (run === 'end' && !now().out ? 0 : 1) : lab.v.v, 1) + '\u00a0m/s' }, { name: 'Time of the push', val: () => L.fix(run === 'go' || run === 'end' ? Math.max(0, q) : 0, 2) + '\u00a0s' }, { name: 'Distance', val: () => L.fix(run === 'go' || run === 'end' ? Math.max(0, now().at(q)[0]) : 0, 1) + '\u00a0m' }],
      tasks: [
        { id: 'double', ask: 'Let the cyclist roll in at 5.0 m/s. Stop them with 200 N, and then with 400 N. What does it do to the time?', count: () => (M.a ? 1 : 0) + (M.b ? 1 : 0) + ' of 2', say: 'Half the time: 1.125 s instead of 2.25 s. Force times time is 450 in both runs.', hint: 'You can type the force into the field.' },
        { id: 'three', ask: 'Now stop the same cyclist in exactly 3.00 s.', hint: 'Force times time was 450 in both runs. It will be 450 again.', say: '150 N stops the cyclist in 3.00 s. And where does the 450 come from? It is the mass times the speed: 90 kg \u00d7 5.0 m/s.' },
        { id: 'same', ask: 'Let the cyclist roll in at 1.0 m/s and stop them with 90 N. Then take the ball and the same 90 N. At which speed does the ball need just as long?', count: () => M.c || M.d ? '1 of 2' : '0 of 2', hint: 'The cyclist needs 1.00 s. What do you get for the mass times the speed? The ball has to have just as much.', say: 'At 15 m/s the ball needs just as long. It has only a fifteenth of the mass, but 15 times the speed. It rolls farther than the cyclist, but in the same time.' },
        { id: 'car', ask: 'The car rolls in at 5.0 m/s, as fast as the cyclist did. Which force stops it in 3.00 s? Work it out first.', hint: 'Mass times speed is 1,200 kg \u00d7 5.0 m/s. Force times time has to be just as much.', say: '2,000 N stops the car in 3.00 s. Mass times speed is 6,000 for the car, and 2,000 N \u00d7 3.00 s is 6,000 too.' }],
      height: w => w < 600 ? 330 : 380,
      describe: () => { const r = now(); return 'A dark hall. ' + (r.who === 'bike' ? 'A cyclist' : 'A ' + THING[r.who][0]) + ' with a mass of ' + L.fix(r.m, 0) + ' kilograms rolls in at ' + L.fix(r.v, 1) + ' meters per second, and a robot pushes back with ' + L.fix(r.F, 0) + ' newtons. Mass times speed is ' + L.fix(r.p, 0) + '.' + (run === 'end' ? r.out ? ' The track was too short.' : ' It stood still after ' + sec(r.T) + ' seconds and ' + L.fix(r.far, 1) + ' meters.' : ''); },
      tick(dt) {
        if (run === 'back') { u += dt / .55; if (u >= 1) { run = 'go'; u = 1; } return true; } if (run !== 'go') return false;
        q += dt; const r = now(); if (q >= r.stop) { q = r.stop; done(); return false; } return true;
      },
      draw(g, w, h) {
        const sm = w < 600, S = w / WIDE, X = x => (x + LEFT) * S, k = S * (sm ? 1.3 : h > 340 ? 1.2 : 1), y1 = h - (h < 320 ? 104 : 118), y0 = Math.max(46, y1 - 1.86 * k - (sm ? 26 : 14)), r = now(), o = other(), READY = .4;
        U.hall(g, w, y0, sm ? 3 : 5); g.fillStyle = D.fade(g, 0, y0, 0, y1 + 8, ['#0c101d', '#1a2036', '#222945']); g.fillRect(0, y0, w, y1 + 8 - y0); D.line(g, 0, y0, w, y0, '#4a5170', 1.2);
        /* where a run is: while it goes back to its start, everything glides there */
        const place = z => { const [x, v] = z.at(q), e = U.ease(u), s = -lead(z); if (run === 'go' || run === 'end') return [x, v, Math.max(0, x)]; if (run === 'back') { const from = z === r ? -READY : Math.min(z.far, END); return [from + (s - from) * e, z.v, Math.max(0, z === r ? 0 : z.far * (1 - e))]; } return z === r ? [-READY, z.v, 0] : [Math.min(z.far, END), 0, Math.min(z.far, END)]; };
        const lane = (z, y, kk, main) => {
          const [x, , rx] = place(z), on = run === 'go' && q > 0 && q < z.stop, d = clamp(x, 0, END); if (d > .01 && run !== 'back') D.box(g, X(0), y + 2.5, d * S, main ? 5 : 3.5, 2, main ? D.c.gold : 'rgba(255,200,87,.7)');
          D.line(g, X(0), y - (main ? 1.86 : 1.5) * kk, X(0), y + (main ? 9 : 5), 'rgba(255,255,255,.8)', main ? 1.8 : 1.2); D.box(g, X(END) + 1.36 * k, y - .95 * kk, w, .95 * kk, 2, D.fade(g, X(END) + 1.36 * k, 0, X(END) + 1.36 * k + 14, 0, ['#5d7ad0', '#33467f']));
          g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(X(x) - .9 * kk, y + 1, 1.1 * kk, 3, 0, 0, D.TAU); g.fill(); thing(g, z.who, X(x), y, kk, x); robot(g, X(rx), y, kk, main ? L.fix(z.F, 0) + ' N' : '', on);
          if (on) { const l = 14 + 17 * Math.log10(z.F / 10) * (main ? 1 : .7) * (sm ? 1 : 1.35), ay = y - (z.who === 'ball' ? 2 * Math.max(.22 * kk, 8) + 7 : .36 * kk); D.arrow(g, X(rx) - 1, ay, X(rx) - 1 - l - 3, ay, '#0a0d18', main ? 7.5 : 5); D.arrow(g, X(rx) - 1, ay, X(rx) - 1 - l, ay, D.c.force, main ? 4.5 : 3); }
        };
        if (o) { g.save(); g.globalAlpha = .62; lane(o, y0, k * .62, false); g.restore(); D.text(g, (sm ? 'before: ' : 'the run before: ') + THING[o.who][0] + ', ' + L.fix(o.v, 1) + ' m/s, ' + L.fix(o.F, 0) + ' N', w - (sm ? 74 : 104), 14, { a: 'right', s: 12.5, c: '#d5d9ea', halo: '#04050b' }); }
        /* meters on the floor */
        D.line(g, 0, y1, w, y1, '#9aa1bd', 1.8); for (let m = 0; m <= END; m++) { D.line(g, X(m), y1 + 8, X(m), y1 + (m % 3 ? 11 : 14), '#8b90a8', 1.2); if (m % 3 === 0) D.text(g, m + (m === END ? ' m' : ''), X(m), y1 + 23, { a: 'center', s: 12.5 }); } lane(r, y1, k, true);
        D.lcd(g, w - (sm ? 36 : 50), sm ? 17 : 22, L.fix(run === 'go' || run === 'end' ? Math.max(0, q) : 0, 2) + ' s', { s: sm ? 14 : 18, w: sm ? 62 : 84 });

        /* mass times speed as a bar. The robot takes away an equal piece in every second. */
        const p0 = r.p, x0 = 12, W = w - 24, full = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].find(z => z >= Math.max(p0, o ? o.p : 0)), P = z => x0 + W * z / full, ty = h - (h < 320 ? 64 : 74), by = ty + 11, bh = h < 320 ? 17 : 21, t = run === 'go' || run === 'end' ? Math.max(0, q) : 0, left = p0 - r.F * t, over = run === 'end' && !r.out;
        D.text(g, t ? 'still there: ' + L.fix(over ? 0 : left, 0) + ' kg\u00b7m/s' : (r.who === 'ball' ? '6.0' : L.fix(r.m, 0)) + ' kg \u00d7 ' + L.fix(r.v, 1) + ' m/s = ' + L.fix(p0, 0) + ' kg\u00b7m/s', x0, ty, { s: 13.5, b: 650, c: '#a9cbff' }); if (t) D.text(g, over ? L.fix(r.F, 0) + ' N \u00d7 ' + sec(r.T) + ' s = ' + L.fix(p0, 0) + ' N\u00b7s' : 'taken: ' + L.fix(r.F * t, 0) + ' N\u00b7s', w - 12, ty, { a: 'right', s: 13.5, b: 650, c: D.c.force });
        D.box(g, x0, by, W, bh, 3, '#0b0e18', '#262b40', 1); if (left > 0 && !over) D.box(g, x0, by, Math.max(1.5, P(left) - x0), bh, 3, D.fade(g, 0, by, 0, by + bh, ['#a9cbff', U.A, '#3b6cc0']));
        for (let i = 0; i < Math.min(t, 60) - 1e-9; i++) { const a = p0 - r.F * i, b = Math.max(p0 - r.F * t, a - r.F), wd = P(a) - P(b); if (r.F * W / full < 5) { D.box(g, P(p0 - r.F * t), by, P(p0) - P(p0 - r.F * t), bh, 3, 'rgba(255,154,98,.28)', D.c.force, 1.2); break; } D.box(g, P(b) + .6, by + .6, Math.max(1, wd - 1.2), bh - 1.2, 3, 'rgba(255,154,98,.26)', D.c.force, 1.2); const all = t - i >= 1 - 1e-6; if (wd > (all ? 24 : 46)) D.text(g, all ? '1 s' : L.fix(t - i, 2) + ' s', (P(a) + P(b)) / 2, by + bh / 2 + 1, { a: 'center', s: 12.5, b: 650, c: '#ffd9c2' }); }
        if (o) { const oy = by + bh + 5; D.box(g, x0, oy, P(o.p) - x0, 6, 2, 'rgba(169,203,255,.5)'); D.text(g, THING[o.who][0] + ': ' + L.fix(o.p, 0), P(o.p) + 7 > w - 110 ? P(o.p) - 4 : P(o.p) + 7, oy + (P(o.p) + 7 > w - 110 ? 14 : 4), { s: 12.5, a: P(o.p) + 7 > w - 110 ? 'right' : 'left' }); }
      }
    };
  };

  /* Two very different things with equally much momentum, in opposite directions */
  const equal = host => L.figure(host, {
    dark: true, height: w => w < 520 ? 212 : 224, label: 'A car of 1,500 kilograms drives to the right at 30 meters per second. A truck of 30,000 kilograms rolls to the left at 1.5 meters per second. Their momentum arrows are equally long and point in opposite directions: plus and minus 45,000 kilogram meters per second.',
    cap: 'A car on the highway, and a loaded truck at walking speed. Right is plus, left is minus.',
    draw(g, w, h) {
      const sm = w < 520, x0 = w / 2, l = w * (sm ? .4 : .36), y1 = h * .36, y2 = h * .86, lab = (s, t, x, y, a, c) => { D.text(g, s, x, y, { a, s: sm ? 14 : 15, b: 700, c, halo: '#05060c' }); D.text(g, t, x, y + 19, { a, s: 12.5, c: '#c6cade', halo: '#05060c' }); };
      [[y1, 0], [y2, 1]].forEach(([y]) => D.ground(g, 0, w, y, { depth: 10 })); D.line(g, x0, 12, x0, h - 8, 'rgba(255,255,255,.28)', 1, [3, 4]);
      D.car(g, x0 * (sm ? .46 : .54), y1, sm ? 62 : 84, { lamp: .7 }); U.fat(g, x0, y1 - 20, x0 + l, y1 - 20, 17, U.A); lab('+45,000 kg\u00b7m/s', '1,500 kg at 30 m/s', x0 + 8, y1 - (sm ? 60 : 62), 'left', '#a9cbff');
      U.truck(g, x0 + w * (sm ? .24 : .25), y2, sm ? 158 : 226, { face: -1, c: '#e0684f' }); U.fat(g, x0, y2 - 20, x0 - l, y2 - 20, 17, U.B); lab('\u221245,000 kg\u00b7m/s', '30,000 kg at 1.5 m/s', x0 - 8, y2 - (sm ? 60 : 62), 'right', '#ffc0b6');
    }
  });

  /* ---------- problems ---------- [what, mass from, to, step, digits, speed from, to, step, digits] */
  const HEAVY = [['A delivery van', 2200, 3400, 50, 0, 8, 20, .5, 1], ['A swimmer', 55, 95, 1, 1, 1.2, 1.9, .05, 2], ['A flying goose', 4.2, 6, .1, 2, 14, 20, .5, 1], ['A child on a scooter', 28, 46, 1, 1, 2.1, 4, .1, 2], ['A forklift with its load', 3000, 6500, 100, 0, 1.5, 4, .1, 2], ['A cow', 500, 750, 10, 0, 1.1, 1.8, .1, 2]];
  const LIGHT = [['A baseball', 142, 149, 1, 0, 30, 44, .5, 1], ['A tennis ball', 56.5, 59, .5, 1, 30, 60, 1, 1], ['A soccer ball', 410, 450, 5, 0, 15, 30, .5, 1], ['A hockey puck', 156, 170, 1, 0, 25, 45, .5, 1]];
  /* [the first thing, mass, speed], [the second thing, mass]: both speeds are possible in real life. A * stands for the mass of the second one. */
  const PAIRS = [['A car', 1200, 1600, 50, 18, 28, 1, 'a delivery truck with a mass of *', 3000, 5000, 100], ['A cyclist with the bicycle', 80, 100, 1, 8, 12, .5, 'a motorcycle with its rider, * together,', 250, 320, 5], ['A soccer ball', .41, .45, .01, 20, 30, 1, 'a basketball with a mass of *', .6, .64, .01], ['A tennis ball', .057, .059, .001, 40, 60, 1, 'a baseball with a mass of *', .142, .149, .001], ['A bowling ball', 6, 7.2, .1, 6, 9, .5, 'a child on a sled, * together,', 30, 40, 1], ['A delivery truck', 3000, 5000, 100, 5, 8, .5, 'a car with a mass of *', 1200, 1600, 50]];
  const kgm = U.kg;

  L.stop({
    id: 'push', n: 1, title: 'What makes it hard to stop?', why: 'A fast ball or a slow cyclist: which one takes longer to stop?', secs: ['8.1'], min: 20,
    gist: 'Momentum is mass times velocity. A net force changes it, and the change in momentum is the force times the time.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'A puck slides over very smooth ice. What does it take to change its velocity?', a: 0, options: [['A net force on the puck', 'Right. Without a net force it would keep its speed and its direction.'], ['Nothing. It gets slower by itself.', 'On real ice a little friction slows it down, and friction is a force. Without any force the puck would keep going.'], ['A net force, but only if it has to get faster', 'Getting slower or turning is a change too, and it also takes a force.']] } },

      { t: 'guess', ask: 'A bowling ball comes rolling fast: 6.0 kg at 15 m/s. A cyclist comes slowly: 90 kg with the bicycle, at 1.0 m/s. A robot pushes back on each of them with the same force. Which one comes to a stop first?', a: 2, options: [
        { t: 'The bowling ball, because it is so light', say: 'It has only a fifteenth of the mass. But it also has 15 times the speed. The two make up for each other, and both need the same time.' },
        { t: 'The cyclist, because they are so slow', say: 'They have only a fifteenth of the speed. But they also have 15 times the mass. The two make up for each other, and both need the same time.' },
        { t: 'Both need the same time', say: 'Yes. The ball has a fifteenth of the mass, but 15 times the speed. Neither the mass nor the speed decides alone.' }] },

      { t: 'lab', sim: 'stop', title: 'The braking robot', intro: 'Something rolls into the hall. At the white line a robot starts to push against it, always with the same force, until it stands still. You choose the force. The blue bar shows mass times speed. (Things are drawn a little larger than they are, and the spinning of the ball and of the wheels is left out.)' },

      { t: 'text', title: 'Momentum', verdict: true, body: [
        '<p>In every run, force times time was equal to mass times speed. This product of mass and velocity is so useful that it has its own name, <b>momentum</b>, and its own letter, *p*:</p><div class="eq">*p* = *mv* <small>Momentum is mass times velocity. Its unit is kg\u00b7m/s, a \u201ckilogram meter per second\u201d.</small></div>',
        '<p>(With 90 N the ball and the cyclist needed the same time, but not the same distance: 7.5 m and 0.5 m. The distance depends on the kinetic energy, \u00bd*mv*^{2}, and the fast ball has 15 times as much of it.)</p>',
        '<p>Momentum has a direction. It points the way the thing moves. On a line, a plus or a minus sign tells which way that is.</p>', equal,
        '<p>Your robot took away the same amount of momentum in every second. With 150 N it was 150 kg\u00b7m/s in every second. That is what a force does:</p><div class="eq">*F*_{net} = ' + F('\u0394*p*', '\u0394*t*') + ' <small>The net force is the change in momentum divided by the time it takes. \u0394 (delta) means \u201cchange in\u201d. If the force is not steady, this gives its average.</small></div>',
        '<p>Newton put his second law this way. As long as the mass stays the same, it says the same as *F*\u00a0=\u00a0*ma*. It also shows that 1 N\u00b7s and 1 kg\u00b7m/s are the same unit.</p>'] },

      { t: 'sort', title: 'More than the bowling ball?', ask: 'A bowling ball with a mass of 6.0 kg that rolls at 5.0 m/s has a momentum of 30 kg\u00b7m/s. Which of these has more, and which has less?', cats: ['Less', 'Just as much', 'More'], miss: 'Not that one. Multiply the mass by the speed and compare.', items: [
        ['A parked truck with a mass of 12,000 kg', 0, 'Its velocity is zero, so its momentum is zero too.'],
        ['A child with a mass of 30 kg who walks at 1.0 m/s', 1, '30 \u00d7 1.0 = 30 kg\u00b7m/s.'],
        ['A tennis ball with a mass of 0.060 kg after a serve, at 50 m/s', 0, '0.060 \u00d7 50 = 3.0 kg\u00b7m/s. It is very fast, but also very light.'],
        ['A shopping cart with a mass of 40 kg that rolls at 1.5 m/s', 2, '40 \u00d7 1.5 = 60 kg\u00b7m/s.'],
        ['A goose with a mass of 5.0 kg that flies at 20 m/s', 2, '5.0 \u00d7 20 = 100 kg\u00b7m/s.']] },

      { t: 'example', title: 'The end of the track', ask: 'A railroad car with a mass of 60,000 kg rolls at 2.00 m/s to the end of the track. A buffer stops it in 4.00 s. How big is the average force of the buffer?', steps: [
        ['Find the momentum before.', '*p* = *mv* = 60,000 kg \u00d7 2.00 m/s = 120,000 kg\u00b7m/s'],
        ['Afterward the car stands still, so its momentum is zero. The change is the final value minus the first one.', '\u0394*p* = 0 \u2212 120,000 = \u2212120,000 kg\u00b7m/s'],
        ['Divide the change by the time.', '*F* = ' + F('\u0394*p*', '\u0394*t*') + ' = ' + F('\u2212120,000 kg\u00b7m/s', '4.00 s') + ' = \u221230,000 N'],
        ['The minus sign says that the force points backward, against the motion. Its size is 30,000 N. That is about the weight of two cars.', '']] },

      { t: 'faded', ask: 'A nurse brings a rolling hospital bed to a stop. The bed and the patient have a mass of 240 kg together, and they move at 1.50 m/s.', lines: [
        { line: 'The momentum at the start:', ans: 360, unit: kgm, traps: [[160, 'You divided. Momentum is mass times velocity.'], [270, 'That is the kinetic energy, \u00bd*mv*^{2}. Momentum has no \u00bd and no square.']], hint: 'Multiply the mass by the velocity.', steps: ['*p* = 240 \u00d7 1.50 = 360 kg\u00b7m/s'] },
        { line: 'The average force that stops the bed in 2.00 s:', ans: 180, unit: 'N', traps: [[720, 'You multiplied by the time. Which part of the momentum has to go in each second?'], [-180, 'The size is right, and the force does point backward. Here only the size is asked.']], hint: 'All 360 kg\u00b7m/s have to go within 2.00 s. How much is that in each second?', steps: ['*F* = 360 / 2.00 = 180 N'] },
        { line: 'Somebody steps into the hallway, and the bed has to stop in 0.500 s. The average force is now:', ans: 720, unit: 'N', traps: [[180, 'That was for 2.00 s. Now there is less time.'], [45, 'With less time the force has to be bigger, not smaller.'], [-720, 'The size is right, and the force does point backward. Here only the size is asked.']], hint: 'The momentum is the same as before, but there is only a quarter of the time.', steps: ['*F* = 360 / 0.500 = 720 N'], say: 'Right. A quarter of the time takes four times the force. So it helps to slow down early.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        if (k % 3 === 0) {
          const small = r() < .5, [n, a, b, s, dm, c, d, e, dv] = r.pick(small ? LIGHT : HEAVY), m = r.step(a, b, s), v = r.step(c, d, e), kg = small ? m / 1000 : m, p = kg * v;
          return { ask: n + ' has a mass of ' + L.fix(m, dm) + (small ? ' g' : ' kg') + ' and moves at ' + L.num(v) + ' m/s. What is its momentum?', ans: p, unit: kgm, traps: [[small ? m * v : null, 'You used the mass in grams. Change it to kilograms first: divide by 1,000.'], [.5 * kg * v * v, 'That is the kinetic energy, \u00bd*mv*^{2}. Momentum has no \u00bd and no square.'], [v / kg, 'You divided. Momentum is mass times velocity.'], [kg / v, 'You divided. Momentum is mass times velocity.']], hint: 'Momentum is mass times velocity' + (small ? ', with the mass in kilograms.' : '.'), steps: (small ? ['*m* = ' + L.fix(m, dm) + ' / 1,000 = ' + U.exact(kg, 5) + ' kg'] : []).concat('*p* = *mv* = ' + (small ? U.exact(kg, 5) : L.fix(m, dm)) + ' \u00d7 ' + L.num(v) + ' = ' + L.num(p) + ' kg\u00b7m/s') };
        }
        if (k % 3 === 1) {
          const stop = r() < .4, [n, a, b, s, lo, hi, vs, ts] = r.pick(stop ? [['A car', 1100, 1800, 50, 12, 28, 1, [4, 5, 6, 8]], ['A cyclist with the bicycle', 80, 100, 1, 6, 11, .5, [3, 4, 5]], ['A streetcar', 30000, 42000, 1000, 9, 15, .5, [10, 12, 15]], ['A runner', 55, 85, 1, 5, 8, .5, [2, 2.5, 4]]] : [['A car', 1100, 1800, 50, 15, 28, 1, [6, 8, 10, 12]], ['A sprinter', 60, 85, 1, 7, 9, .5, [2.5, 3, 4]], ['A subway train', 180000, 260000, 10000, 10, 18, 1, [15, 20, 25]], ['A motorcycle with its rider', 240, 320, 10, 18, 28, 1, [5, 6, 8]]]);
          const m = r.step(a, b, s), v2 = r.step(lo, hi, vs), v1 = stop || n === 'A sprinter' ? 0 : r.step(3, 9, 1), t = r.pick(ts), dp = m * (v2 - v1), f = dp / t, dm = m < 100 ? 1 : 0, T = L.num(t);
          return { ask: n + ' with a mass of ' + L.fix(m, dm) + ' kg ' + (stop ? 'comes to a stop from ' + L.num(v2) + ' m/s in ' + T + ' s. How big is the average net force?' : v1 ? 'speeds up from ' + L.num(v1) + ' m/s to ' + L.num(v2) + ' m/s in ' + T + ' s. How big is the average net force?' : 'speeds up from rest to ' + L.num(v2) + ' m/s in ' + T + ' s. How big is the average net force?'), ans: f, unit: 'N', traps: [[dp, 'That is the change in momentum. Divide it by the time.'], [dp * t, 'You multiplied by the time. The change in momentum has to be divided by it.'], [v1 ? m * v2 / t : null, 'You used only the final velocity. What counts is how much the velocity changes.'], [v1 ? m * (v1 + v2) / t : null, 'You added the two velocities. The change is the final velocity minus the first one.'], [(v2 - v1) / t, 'That is the acceleration. The mass is missing.'], [stop ? -f : null, 'The size is right, and the force does point backward. Here only the size is asked.']], hint: 'First find the change in momentum, then divide it by the time.', steps: [(stop ? 'size of the change: ' : '\u0394*p* = ') + L.fix(m, dm) + ' \u00d7 ' + (v1 ? '(' + L.num(v2) + ' \u2212 ' + L.num(v1) + ')' : L.num(v2)) + ' = ' + U.exact(dp) + ' kg\u00b7m/s', '*F* = ' + U.exact(dp) + ' / ' + T + ' = ' + L.num(f) + ' N'] };
        }
        const [n1, a, b, s, c, d, e, n2, x, y, z] = r.pick(PAIRS), m1 = r.step(a, b, s), v1 = r.step(c, d, e), m2 = r.step(x, y, z), p = m1 * v1, v = p / m2;
        return { ask: n1 + ' has a mass of ' + L.num(m1) + ' kg and moves at ' + L.num(v1) + ' m/s. How fast must ' + n2.replace('*', L.num(m2) + ' kg') + ' be to have the same momentum?', ans: v, unit: 'm/s', traps: [[m2 * v1 / m1, 'That is the wrong way around. The one with more mass needs less speed.'], [p, 'That is the momentum. Now divide it by the mass of the second one.'], [v1, 'At the same speed, the one with more mass would have more momentum.'], [m1 * v1 * m2, 'You multiplied by the second mass. Divide by it.']], hint: 'Find the momentum of the first one. The second one needs just as much, so divide by its mass.', steps: ['*p* = ' + L.num(m1) + ' \u00d7 ' + L.num(v1) + ' = ' + U.exact(p, 5) + ' kg\u00b7m/s', '*v* = ' + U.exact(p, 5) + ' / ' + L.num(m2) + ' = ' + L.num(v) + ' m/s'] };
      }) },

      { t: 'check', qs: [
        { ask: 'A loaded truck stands in a parking lot. How big is its momentum?', a: 1, options: [['Very big, because the truck is so heavy', 'What is mass times velocity when the velocity is zero?'], ['Zero', 'Right. Without velocity there is no momentum, however big the mass is.'], ['As big as its weight', 'Weight is a force. The truck has it when it is parked, too. Momentum needs motion.']] },
        { ask: 'You push an empty cart and a loaded cart with the same net force for 3 seconds. Both start from rest. Which one has more momentum afterward?', a: 2, options: [['The loaded one, because it has more mass', 'It has more mass, but it also ends up slower. What do force and time tell you?'], ['The empty one, because it gets faster', 'It ends up faster, but it has less mass. What do force and time tell you?'], ['Both have the same amount of momentum', 'Right. The change in momentum is force times time, and both are the same for the two carts.']] },
        { ask: 'You throw a ball. After it has left your hand, what does it still have from the throw?', a: 0, options: [['Momentum', 'Right. Your hand gave it momentum. A force acts from outside. Momentum belongs to the moving ball.'], ['The force of your hand', 'The force ended when the ball left your hand. What it gave to the ball is still there.'], ['Nothing. It only has its weight.', 'Then it would not move forward. What does the ball have because it moves?']] },
        { ask: 'Two boats have the same momentum. Boat A has three times the mass of boat B. What else do you know?', a: 1, options: [['Both are equally fast.', 'Then boat A would have three times the momentum.'], ['Boat B is three times as fast.', 'Right. A third of the mass needs three times the speed.'], ['Boat A is three times as fast.', 'Then it would have nine times the momentum: three times the mass and three times the speed.']] }] },

      { t: 'book', secs: ['8.1'], look: ['How the book explains in words what momentum is, and which way it points.', 'Newton\u2019s second law written with momentum. When does it turn into *F*\u00a0=\u00a0*ma*?', 'The example with a football player and a football. Which one has more momentum?'], q: { ask: 'Now with other numbers: a football player with a mass of 105 kg runs at 7.00 m/s. What is their momentum?', ans: 735, unit: kgm, traps: [[15, 'You divided. Momentum is mass times velocity.'], [2572.5, 'That is the kinetic energy, \u00bd*mv*^{2}. Momentum has no \u00bd and no square.']], hint: 'Multiply the mass by the velocity.', steps: ['*p* = *mv* = 105 \u00d7 7.00 = 735 kg\u00b7m/s'] } },

      { t: 'tell', ask: 'A friend says: \u201cA heavy thing is always harder to stop than a light one.\u201d What is right about that, and what is missing?', model: 'The mass does matter, but the speed matters just as much. What has to be taken away is the momentum, which is mass times velocity. A light ball that is fast enough has as much momentum as a slow cyclist, and with the same force both need the same time to stop. A parked truck has no momentum at all.', points: ['What counts is momentum: mass times velocity.', 'A light thing can have as much momentum as a heavy one, if it is faster.', 'The time to stop it is the momentum divided by the force.'] }
    ]
  });
})();
