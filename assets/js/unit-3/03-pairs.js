/* Stop 3. Newton's third law. Two people push each other on the ice, then a truck and a car collide with springs between them. OpenStax 4.4 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u3, el = L.el;

  /* ---------- a frozen lake at night ---------- y is the edge of the ice, seen from the side */
  const hill = (g, w, y, h, c, a, b) => { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y - h * (.55 + .28 * Math.sin(x * a + b) + .17 * Math.sin(x * a * 2.3 + b * 2))); g.lineTo(w + 8, y); g.closePath(); g.fillStyle = c; g.fill(); };
  const lake = (g, w, h, y) => {
    const e = y - 9; g.fillStyle = D.fade(g, 0, 0, 0, e, ['#03040c', '#0a1430', '#1b3157']); g.fillRect(0, 0, w, e); D.stars(g, w, e * .6, w < 500 ? 40 : 80, 'lake'); const mx = w * .84, my = Math.min(46, h * .15); D.glow(g, mx, my, 60, [200, 215, 255], .35); D.dot(g, mx, my, 11, '#f3f1e2'); D.dot(g, mx - 3, my - 2, 2.4, '#d9d6c4'); D.dot(g, mx + 4, my + 3, 1.7, '#d9d6c4');
    hill(g, w, e, h * .2, '#101d3b', .012, 1); hill(g, w, e, h * .12, '#0b1428', .021, 4); for (let i = 0; i < w / 15; i++) { const x = i * 15 + U.dust(i) * 11, q = 12 + 17 * U.dust(i + 60); g.fillStyle = i % 3 ? '#070d1c' : '#0a1326'; g.beginPath(); g.moveTo(x, e - q); g.lineTo(x + q * .27, e + 1); g.lineTo(x - q * .27, e + 1); g.fill(); }
    g.fillStyle = '#dfe9ff'; g.fillRect(0, e, w, 1.4); g.fillStyle = D.fade(g, 0, e, 0, h, ['#a9c6ee', '#5b83bd', '#243d6b', '#0f1c38']); g.fillRect(0, e + 1.4, w, h - e); g.fillStyle = D.fade(g, mx - 30, 0, mx + 30, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,.3)', 'rgba(255,255,255,0)']); g.fillRect(mx - 30, e + 2, 60, h - e);
    for (let i = 0; i < 13; i++) { const x = U.dust(i + 200) * w, q = e + 5 + U.dust(i + 230) * (h - e - 8), l = 20 + 50 * U.dust(i + 260); D.line(g, x, q, x + l, q + (U.dust(i + 290) - .5) * 4, 'rgba(235,244,255,.26)', 1); }
  };

  /* ---------- experiment 1 ---------- */
  const PUSH = .25; /* s, how long the push lasts */
  L.sims.skaters = lab => {
    let t = 0, on = false, done = null, wait = 0, edge = false; /* edge: one of them has reached the end of the picture */
    const m = () => [lab.v.mA, lab.v.mB], tall = q => 1.75 * Math.pow(q / 75, .3), speed = () => m().map(q => lab.v.F * PUSH / q), reset = () => { t = wait = 0; on = edge = false; };
    /* how far each of them has moved, always apart */
    const way = i => { const a = lab.v.F / m()[i], q = Math.min(t, PUSH); return a * q * q / 2 + a * PUSH * Math.max(0, t - PUSH); };
    const judge = () => { const [a, b] = m(), one = lab.v.who !== 'both'; if (a === b) lab.hit('same'); if (one && done) lab.hit('one'); if (a === 3 * b) lab.hit('three'); if (a === 2 * b) lab.hit('twice'); };
    return {
      controls: [
        { k: 'mA', name: 'Mass of A', min: 40, max: 120, step: 5, def: 90, unit: 'kg', dec: 0 },
        { k: 'mB', name: 'Mass of B', min: 40, max: 120, step: 5, def: 60, unit: 'kg', dec: 0 },
        { k: 'F', name: 'How hard they push', min: 40, max: 240, step: 20, def: 120, unit: 'N', dec: 0 },
        { k: 'who', type: 'pick', name: 'Who pushes?', def: 'both', options: [['both', 'Both'], ['A', 'Only A'], ['B', 'Only B']] },
        { k: 'go', type: 'button', name: 'Push', main: true, press: () => { reset(); on = true; lab.note(''); } }],
      change() { reset(); done = null; },
      meters: [['Push on A', () => done ? U.fix(done.F) + '\u00a0N' : '\u2013'], ['Push on B', () => done ? U.fix(done.F) + '\u00a0N' : '\u2013'], ['Speed of A', () => done ? U.fix(done.v[0], 2) + '\u00a0m/s' : '\u2013'], ['Speed of B', () => done ? U.fix(done.v[1], 2) + '\u00a0m/s' : '\u2013']].map(([name, val]) => ({ name, val })),
      tasks: [
        { id: 'same', ask: 'Give A and B the same mass and let them push each other.', say: 'Both leave at the same speed. The two pushes are equally big and point in opposite directions.' },
        { id: 'one', ask: 'Now let only one of them push. The other one just holds still. What changes?', say: 'Nothing changes. Whoever pushes gets pushed back just as hard, wanted or not.' },
        { id: 'three', ask: 'Make A three times as heavy as B and push again. Compare the pushes, then the speeds.', say: 'The pushes are still equal, but A gets only a third of the speed. More mass, less change.', hint: 'Both masses must lie between 40 and 120 kg. Only one pair fits.' },
        { id: 'twice', ask: 'Find two masses with which B leaves exactly twice as fast as A.', say: 'B needs half the mass of A. The push is the same for both, so only the masses decide.', hint: 'The push is always the same for both. What decides who gets faster?' }
      ],
      height: w => w < 600 ? 320 : 330,
      describe: () => 'Two people on the ice of a lake at night. A has a mass of ' + lab.v.mA + ' kilograms, B ' + lab.v.mB + ' kilograms. ' + (done ? 'Both were pushed with ' + lab.v.F + ' newtons in opposite directions. A moves off to the left at ' + U.fix(done.v[0], 2) + ' meters per second and B to the right at ' + U.fix(done.v[1], 2) + '.' : 'They stand still, palm to palm.'),
      tick(dt) {
        if (!on) return false; t += t < PUSH ? Math.min(dt * .1, PUSH - t + 1e-9) : dt; if (t >= PUSH && !done) done = { F: lab.v.F, v: speed() };
        if (t > PUSH) { wait += dt; if (wait > .55 && wait - dt <= .55) judge(); } if (wait > .7 && edge || wait > 5) on = false; return on;
      },
      draw(g, w, h) {
        const sm = w < 600, S = Math.min(w / 5.4, h / 3.02), y = h - (sm ? 38 : 40), cx = w / 2, H = m().map(q => tall(q) * S), push = on && t < PUSH, reach = .37 * .98, v = speed(), kF = sm ? .27 : .4, kV = sm ? 52 : 84;
        lake(g, w, h, y);
        /* where the hands meet, and how far away from it each one stands */
        const hy = y - (H[0] + H[1]) / 2 * .7, room = H.map(q => Math.sqrt(Math.max(0, (reach * q) ** 2 - (y - .76 * q - hy) ** 2)) + .012 * q), who = lab.v.who, start = who === 'both' ? [room[0] * .5, room[1] * .5] : who === 'A' ? [room[0] * .28, room[1] * .98] : [room[0] * .98, room[1] * .28], d = [way(0) * S, way(1) * S], q0 = Math.min(t, PUSH), dp = m().map(q => lab.v.F / q * q0 * q0 / 2 * S), sum = dp[0] + dp[1], hand = who === 'both' ? [start[0] + sum / 2, start[1] + sum / 2] : who === 'A' ? [start[0] + sum, start[1]] : [start[0], start[1] + sum];
        const mid = cx + (who === 'both' ? 0 : who === 'A' ? -(start[1] - start[0]) / 2 : (start[0] - start[1]) / 2), xs = [mid - start[0] - d[0], mid + start[1] + d[1]], low = Math.max(0, Math.min(1, (t - PUSH) / .7)), ease = low * low * (3 - 2 * low);
        const bodies = [0, 1].map(i => { const k = i ? -1 : 1, x = xs[i], q = H[i], up = [x + k * hand[i], hy], dn = [x + k * q * .13, y - q * .47]; return { x, h: q, o: { face: k, c: i ? '#c0479a' : '#3f62e0', name: i ? 'B' : 'A', skates: true, hand: [up[0] + (dn[0] - up[0]) * ease, up[1] + (dn[1] - up[1]) * ease], lean: (push && (who === 'both' || who === 'AB'[i]) ? 3 : 0) * (1 - ease) } }; });
        /* their pictures in the ice, then they themselves */
        g.save(); g.beginPath(); g.rect(0, y, w, h - y); g.clip(); g.translate(0, 2 * y); g.scale(1, -1); g.globalAlpha = .2; bodies.forEach(b => U.skater(g, b.x, y, b.h, { ...b.o, name: '' })); g.restore(); bodies.forEach(b => { g.fillStyle = 'rgba(8,16,40,.35)'; g.beginPath(); g.ellipse(b.x, y + 1.5, b.h * .17, 3.5, 0, 0, D.TAU); g.fill(); U.skater(g, b.x, y, b.h, b.o); });
        [0, 1].forEach(i => {
          const k = i ? 1 : -1, b = bodies[i], ay = y - b.h * .64, ax = b.x + k * b.h * .11, len = lab.v.F * kF; if (push) { D.arrow(g, ax, ay, ax + k * len, ay, D.c.force, 5); D.text(g, i ? 'A on B' : 'B on A', ax + k * Math.max(len / 2, 26), ay - 15, { a: 'center', s: 13.5, b: 650, c: D.c.force, halo: '#04060e' }); }
          if (done && t >= PUSH) { const vy = y - b.h - 15, l = v[i] * kV; D.arrow(g, b.x - k * l / 2, vy, b.x + k * l / 2, vy, D.c.vel, 3.4); D.text(g, U.fix(v[i], 2) + ' m/s', b.x, vy - 15, { a: 'center', s: 13.5, b: 650, c: D.c.vel, halo: '#04060e' }); if (k * (b.x - cx) > cx - Math.max(l / 2, 34) - 14) edge = true;
            /* how far each of them got in the same time */
            const x0 = xs[i] - k * d[i], ly = y + 15; if (d[i] > 6) { D.line(g, x0, ly, b.x, ly, 'rgba(255,255,255,.75)', 1.6); [x0, b.x].forEach(q => D.line(g, q, ly - 4, q, ly + 4, 'rgba(255,255,255,.75)', 1.6)); D.text(g, U.fix(way(i), 2) + ' m', (x0 + b.x) / 2, ly + 13, { a: 'center', s: 13, b: 600, c: '#fff', halo: '#0a1630' }); } }
          if (!on && !done) D.text(g, m()[i] + ' kg', b.x + k * 4, y - b.h - 14, { a: 'center', s: 13.5, b: 650, c: '#fff', halo: '#04060e' });
        });
        if (push) { D.text(g, 'slow motion', 12, 18, { s: 13, b: 600, c: '#fff', halo: '#000' }); D.text(g, U.fix(t, 2) + ' s', 12, 36, { s: 13, c: D.c.soft, halo: '#000' }); }
        else if (t >= PUSH) D.text(g, (on ? 'after ' : 'picture stopped after ') + U.fix(t, 1) + ' s', 12, 18, { s: 13, b: 600, c: '#fff', halo: '#000' });
      }
    };
  };

  /* ---------- experiment 2 ---------- spring between the bumpers: K in N/m, R its length at rest in m */
  const M = 10000, m = 1000, K = 40000, R = 1.2, MU = M * m / (M + m), W = Math.sqrt(K / MU), T = Math.PI / W, TL = 6.4, CL = 4.1; /* T: how long they touch, 0.47 s */
  L.sims.crash = lab => {
    let t = -1, on = false, done = null; const v0 = () => lab.v.v, truck = () => lab.v.who === 'truck', force = q => q > 0 && q < T ? v0() * Math.sqrt(K * MU) * Math.sin(W * q) : 0;
    /* positions while and after they touch: the common center goes on steadily, the distance follows the spring */
    const at = q => { const s = truck() ? 1 : -1, c = s * v0() * (truck() ? M : m) / (M + m), u = q < 0 ? s * v0() * q : 0, squeeze = q < 0 ? 0 : q < T ? v0() / W * Math.sin(W * q) : -v0() * (q - T); if (q < 0) return truck() ? [u, 0, 0] : [0, u, 0]; return [c * q + squeeze * (m / (M + m)) * 1, c * q - squeeze * (M / (M + m)), Math.max(0, squeeze)]; };
    const vel = q => { const s = truck() ? 1 : -1, c = s * v0() * (truck() ? M : m) / (M + m), r = q <= 0 ? v0() : q < T ? v0() * Math.cos(W * q) : -v0(); return [c + r * m / (M + m), c - r * M / (M + m)]; };
    const START = () => -1.3 / v0(), AFTER = () => 1.5 / v0(), reset = () => { t = START(); on = false; done = null; };
    return {
      controls: [
        { k: 'who', type: 'pick', name: 'Who is moving?', def: 'truck', options: [['truck', 'The truck'], ['car', 'The car']] },
        { k: 'v', name: 'Speed', min: 1, max: 4, step: .5, def: 3, unit: 'm/s', dec: 1 },
        { k: 'go', type: 'button', name: 'Let it roll', main: true, press: () => { reset(); on = true; lab.note(''); } },
        { k: 'r', name: 'Car\u2019s change \u00f7 truck\u2019s change', min: 0, max: 20, step: .5, def: 0, unit: '', dec: 1, typed: true },
        { k: 'ok', type: 'button', name: 'Check this number', press: () => { if (!done) return lab.note('Let them collide first. Then read the two changes of velocity.', 'no'); const q = lab.v.r; if (q >= 9.5 && q <= 10.5) { lab.note('Right. The change of the car is ten times as big.', 'ok'); return lab.hit('ratio'); } lab.note(q > .05 && q < .2 ? 'You divided the truck\u2019s change by the car\u2019s. Do it the other way around.' : q === 0 ? 'Type your number first, without a minus sign. Only the sizes count here.' : 'Not yet. Divide the change of the car\u2019s velocity by the change of the truck\u2019s velocity. The signs do not matter here.', 'no'); } }],
      start() { t = START(); },
      change(k) { if (k === 'who' || k === 'v') reset(); },
      meters: [['Biggest push on the car', () => done ? U.fix(done.F / 1000, 1) + '\u00a0kN' : '\u2013'], ['Biggest push on the truck', () => done ? U.fix(done.F / 1000, 1) + '\u00a0kN' : '\u2013'], ['Change of the car\u2019s velocity', () => done ? U.sign(done.c, 2) + '\u00a0m/s' : '\u2013'], ['Change of the truck\u2019s velocity', () => done ? U.sign(done.t, 2) + '\u00a0m/s' : '\u2013']].map(([name, val]) => ({ name, val })),
      tasks: [
        { id: 'first', ask: 'Let the truck roll into the parked car. Which one gets the bigger push?', say: 'Neither. The two curves are mirror images. At every moment the pushes are equally big.' },
        { id: 'swap', ask: 'Now the car rolls into the parked truck, at the same speed. What changes in the graph?', say: 'Nothing, if the speed is the same. It makes no difference who moves or who is heavier.' },
        { id: 'ratio', ask: 'How many times as much does the velocity of the car change? Read both changes and divide.', say: 'Ten times. The car has a tenth of the mass, so the same push does ten times as much to it.', hint: 'A change of \u22120.55 m/s is as big as one of +0.55 m/s. Only the direction differs.' }
      ],
      height: w => w < 600 ? 340 : 350,
      describe: () => 'A truck of 10,000 kilograms and a car of 1,000 kilograms with a spring between their bumpers. Above, a graph of the force on each of them against time. ' + (done ? 'They collided. The biggest force was ' + U.fix(done.F / 1000, 1) + ' kilonewtons on each, in opposite directions. The velocity of the car changed by ' + U.fix(Math.abs(done.c), 2) + ' meters per second, that of the truck by ' + U.fix(Math.abs(done.t), 2) + '.' : (truck() ? 'The truck' : 'The car') + ' will move at ' + U.fix(v0(), 1) + ' meters per second.'),
      tick(dt) {
        if (!on) return false; const f = t > -.05 && t < T ? .14 : t < 0 ? .9 : .55, t0 = t; t += dt * f; if (t0 < T && t >= T) { const a = vel(-1), b = vel(T + 1); done = { F: v0() * Math.sqrt(K * MU), c: b[1] - a[1], t: b[0] - a[0] }; }
        if (t > T + AFTER()) { on = false; lab.hit(truck() ? 'first' : 'swap'); } return on;
      },
      draw(g, w, h) {
        const sm = w < 600, gh = Math.min(h * .47, 172), y = h - 52, S = Math.min(w / (sm ? 15.2 : 16.4), (y - gh - 6) / 2.62), kF = sm ? 3 : 5.2, cx = w * (sm ? .585 : .56), q = Math.max(t, START()), [xt, xc, sq] = at(q), v = vel(q), F = force(q) / 1000, c = (truck() ? M : -m) * v0() / (M + m), cam = q <= 0 ? 0 : q < T ? c * q * q / 2 / T : c * (q - T / 2), X = z => cx + (z - cam) * S;
        /* graph of the two forces */
        const x0 = 46, x1 = w - 16, y0 = 14 + (gh - 14) / 2, gx = z => x0 + (x1 - x0) * z / .52, gy = f => y0 - (gh - 22) / 2 * f / 31; D.text(g, 'force (kN)', 10, 12, { s: 12.5 }); [20, 0, -20].forEach(f => { D.line(g, x0, gy(f), x1, gy(f), f ? D.c.grid : 'rgba(200,206,230,.6)', f ? 1 : 1.3); D.text(g, U.fix(f), x0 - 8, gy(f), { a: 'right', s: 12.5 }); }); D.text(g, 'time', x1, y0 + 12, { a: 'right', s: 12.5 });
        const upto = done ? T : Math.max(0, Math.min(q, T)), name = (z, f) => [1, -1].forEach(k => D.text(g, k > 0 ? 'force on the car' : 'force on the truck', z, gy(k * f), { a: done || q > T / 2 ? 'center' : 'left', s: 13, b: 650, c: D.c.force, halo: '#000' })); [1, -1].forEach(k => { if (upto <= 0) return; const p = []; for (let i = 0; i <= 80; i++) { const z = upto * i / 80; p.push([gx(z), gy(k * force(Math.min(z, T - 1e-9)) / 1000)]); } g.save(); g.globalAlpha = .16; g.beginPath(); p.forEach((r, i) => i ? g.lineTo(...r) : g.moveTo(...r)); g.lineTo(p[80][0], y0); g.lineTo(p[0][0], y0); g.fillStyle = D.c.force; g.fill(); g.restore(); D.path(g, p, D.c.force, 2.6); if (!done && F) D.dot(g, p[80][0], p[80][1], 4.4, '#fff'); });
        if (!done && !F && !on) D.text(g, 'the two forces appear here', (x0 + x1) / 2, gy(10), { a: 'center', s: 13 }); else if (done || q > T / 2) name(gx(T / 2), v0() * Math.sqrt(K * MU) / 1000 + 6); else if (F) name(gx(upto) + 10, Math.max(7, F));
        /* the street */
        g.save(); g.beginPath(); g.rect(0, gh + 2, w, h - gh - 2); g.clip(); D.ground(g, 0, w, y, { depth: 44 }); U.each(cam - cx / S - 1, cam + (w - cx) / S + 1, 1.8, z => D.line(g, X(z), y + 9, X(z + .8), y + 9, 'rgba(140,146,176,.4)', 1.6));
        const front = X(xt) - R * S, rear = X(xc), by = y - .62 * S; U.truck(g, front - TL * S / 2 + .02 * TL * S, y, TL * S, { c: '#3f6fd8', turn: xt / .4 }); D.car(g, rear + CL * S / 2 - .01 * CL * S, y, CL * S, { c: '#d9455c', turn: xc / .35 });
        D.box(g, front - 2, by - .28 * S, .09 * S + 2, .56 * S, 1, '#b9c0d8'); const tip = front + (R - sq) * S; D.spring(g, front + .09 * S, by, tip - 3, by, { n: 6, r: .2 * S, w: 2.2, c: F ? '#ffe3c8' : '#c4c9da' }); D.box(g, tip - 4, by - .24 * S, 4, .48 * S, 1, '#dfe3f2');
        /* names and velocities: on the side of the truck, above the roof of the car */
        const kV = sm ? 9 : 15, move = on || done, bx = front - TL * S * .64, tx = rear + CL * S * .5, roof = y - .355 * CL * S, line = (u, x, yy, up, c, halo) => { if (!move || Math.abs(u) < .02) return; D.arrow(g, x - u * kV / 2, yy, x + u * kV / 2, yy, c, 3.4); D.text(g, U.fix(Math.abs(u), 2) + ' m/s', x, yy - up, { a: 'center', s: 13, b: 650, c, halo }); }, still = !move || Math.abs(v[1]) < .02;
        D.text(g, '10,000 kg', bx, y - (move ? .4 : .285) * TL * S, { a: 'center', s: 13, b: 750, c: '#2a3150' }); line(v[0], bx, y - .175 * TL * S, sm ? 14 : 17, '#0a6f96'); D.text(g, '1,000 kg', tx, roof - (still ? 2 : 32), { a: 'center', s: 13, b: 650, c: '#fff', halo: '#000' }); line(v[1], tx, roof, 15, D.c.vel, '#000');
        /* the two forces, each below the thing it acts on */
        if (F > .3) { const yy = y + 19; [[front, -1, 'car on truck'], [tip, 1, 'truck on car']].forEach(([x, k, s]) => { const l = F * kF; D.line(g, x, by + .3 * S, x, yy + 5, 'rgba(255,154,98,.5)', 1.2, [3, 3]); D.arrow(g, x, yy, x + k * l, yy, D.c.force, 5); D.text(g, s, x + k * 4, yy + 18, { a: k > 0 ? 'left' : 'right', s: 13, b: 650, c: D.c.force, halo: '#000' }); }); } g.restore();
        if (on ? q > -.05 && q < T : done) D.text(g, on ? 'slow motion' : 'picture stopped', w - 14, gh + 14, { a: 'right', s: 13, b: 600, c: '#fff', halo: '#000' });
      }
    };
  };

  /* ---------- everything that moves itself pushes something else away ---------- */
  const CAPS = { walk: 'Your foot pushes the ground backward. The ground pushes your foot forward, and that is what moves you.', car: 'The tires push the road backward. The road pushes the tires forward, and that is what moves the car.', rocket: 'The rocket pushes the hot gas backward. The gas pushes the rocket forward. That works without any air or ground.' };
  const drive = host => {
    let kind = 'walk'; const cap = el('figcaption', { text: CAPS.walk }), fig = el('figure', { class: 'fig dark' }), box = el('div', { style: 'position:relative' }); let view; U.choose(host, 'What moves?', [['walk', 'Walking'], ['car', 'Driving'], ['rocket', 'Flying in space']], k => { kind = k; cap.textContent = CAPS[k]; view.cv.setAttribute('aria-label', CAPS[k]); view.paint(); }); fig.append(box, cap); host.append(fig);
    const pair = (g, x, y1, y2, l, a, b) => { D.arrow(g, x, y1, x + l, y1, D.c.force, 4.6); D.text(g, a, x + l + 8, y1, { s: 13.5, b: 650, c: D.c.force, halo: '#000' }); D.arrow(g, x, y2, x - l, y2, D.c.force, 4.6); D.text(g, b, Math.max(101, x - l - 8), y2, { a: 'right', s: 13.5, b: 650, c: D.c.force, halo: '#000' }); };
    view = L.scene(box, {
      at: 1.2, height: w => w < 520 ? 210 : 230, label: CAPS.walk,
      draw(g, w, h, t) {
        const sm = w < 520, cx = w * .5, y = h - 58, l = w < 380 ? 40 : sm ? 50 : 92;
        if (kind === 'rocket') {
          D.stars(g, w, h, 90, 'far'); const s = sm ? 1.05 : 1.3, x = cx + 20 * s, yy = h * .5; const f = L.calm() ? 1 : 1 + .06 * Math.sin(t * 33) + .05 * Math.sin(t * 51);
          g.save(); g.translate(x, yy); g.scale(s, s); g.globalCompositeOperation = 'lighter'; [[1, .3], [.6, .5], [.3, .9]].forEach(([k, a]) => { g.fillStyle = D.fade(g, -40, 0, -40 - 95 * f, 0, ['rgba(255,214,140,' + a + ')', 'rgba(255,120,40,' + a * .5 + ')', 'rgba(255,80,20,0)']); g.beginPath(); g.moveTo(-40, -9 * k); g.quadraticCurveTo(-80, -24 * k, -40 - 95 * f, -20 * k); g.lineTo(-40 - 95 * f, 20 * k); g.quadraticCurveTo(-80, 24 * k, -40, 9 * k); g.fill(); }); g.globalCompositeOperation = 'source-over';
          [[-26, 1], [-26, -1]].forEach(([q, k]) => { g.fillStyle = '#c23b4e'; g.beginPath(); g.moveTo(q + 14, k * 13); g.lineTo(q - 14, k * 28); g.lineTo(q - 12, k * 12); g.fill(); }); g.beginPath(); g.moveTo(-36, -13); g.lineTo(22, -13); g.quadraticCurveTo(50, -10, 66, 0); g.quadraticCurveTo(50, 10, 22, 13); g.lineTo(-36, 13); g.closePath(); g.fillStyle = D.fade(g, 0, -13, 0, 13, ['#ffffff', '#cfd4e6', '#7d84a2']); g.fill(); g.beginPath(); g.moveTo(-36, -8); g.lineTo(-43, -11); g.lineTo(-43, 11); g.lineTo(-36, 8); g.fillStyle = '#5a6078'; g.fill(); D.dot(g, 24, -2, 6, '#1b2f58'); D.ring(g, 24, -2, 6, '#8b90a8', 1.6); g.restore();
          pair(g, x, yy - 48 * s, yy + 48 * s, l, 'gas on rocket', 'rocket on gas'); return;
        }
        D.ground(g, 0, w, y, { depth: 52 });
        if (kind === 'walk') { /* the foot on the ground goes backward under the body; once it is behind, it pushes off */
          const H = Math.min(150, y - 14), st = t * 3.4, x0 = t * .34 * H * 3.4 / Math.PI, foot = Math.cos(st) < 0 ? Math.sin(st) : -Math.sin(st), u = Math.min(1, -foot * 1.5); U.each((x0 - cx) / 60 - 1, (x0 + w - cx) / 60 + 1, 1, q => D.line(g, cx + q * 60 - x0, y + 5, cx + q * 60 - x0 - 7, y + 11, 'rgba(150,156,186,.6)', 1.4)); D.person(g, cx, y, H, { step: st, lean: 3 }); if (u > .2) pair(g, cx + foot * .17 * H, y - 9, y + 25, l * u, 'ground on foot', 'foot on ground'); }
        else { const s = sm ? 190 : 250, x0 = t * 150; U.each((x0 - cx) / 70 - 1, (x0 + w - cx) / 70 + 1, 1, q => D.line(g, cx + q * 70 - x0, y + 9, cx + q * 70 - x0 + 30, y + 9, 'rgba(150,156,186,.5)', 1.6)); D.car(g, cx - s * .12, y, s, { c: '#2f8fd8', turn: x0 / (s * .082), lamp: .5 }); pair(g, cx - s * .12 + s * .3, y - 7, y + 27, l, 'road on tire', 'tire on road'); }
      }
    }); L.pauseButton(box);
  };

  /* ---------- questions ---------- */
  /* [who pushes, mass range], [what is pushed, mass range], acceleration of the second, the story] */
  const KICKS = [
    ['An astronaut', 'the astronaut', [120, 220, 10], 'a toolbox', 'the toolbox', [10, 25, 1], [1, 6, .5], 'floats in space and pushes away'],
    ['A child', 'the child', [28, 44, 2], 'a heavy ball', 'the ball', [3, 6, .5], [3, 9, .5], 'stands on smooth ice and throws'],
    ['A dog', 'the dog', [18, 34, 2], 'a sled', 'the sled', [40, 90, 5], [.4, 1.6, .1], 'jumps off', ' on smooth ice'],
    ['A cart with a magnet', 'the first cart', [.2, .6, .05], 'a second cart', 'the second cart', [.3, .9, .05], [.5, 3, .1], 'pushes away', ' on the same air track'],
    ['A space capsule', 'the capsule', [5000, 9000, 500], 'an empty fuel tank', 'the tank', [1200, 3000, 100], [.4, 2.4, .2], 'pushes away'],
    ['A person on inline skates', 'the person', [50, 95, 5], 'a full trash bin on wheels', 'the bin', [20, 45, 5], [.5, 2.5, .1], 'pushes away']
  ];
  const DUOS = [['Two skaters', 'on the ice', [40, 95, 5], [40, 95, 5], [.4, 1.8, .1]], ['Two students', 'on office chairs that roll easily', [45, 100, 5], [45, 100, 5], [.3, 1.2, .1]], ['A parent and a child', 'on the ice', [60, 95, 5], [18, 40, 2], [.6, 2.4, .1]], ['Two astronauts', 'in space', [120, 220, 10], [120, 220, 10], [.2, .9, .1]], ['Two carts with a spring between them', 'on an air track', [.2, .9, .1], [.2, .9, .1], [.2, 1, .1]]];
  /* [the force, its partner, another force on the same thing, a force from a third thing] */
  const FORCES = [
    ['A racket pushes a ball forward.', 'The ball pushes the racket backward.', 'The Earth pulls the ball down.', 'The hand pushes the racket forward.'],
    ['Your foot pushes the ground backward.', 'The ground pushes your foot forward.', 'Your other foot presses the ground down.', 'The wind pushes you backward.'],
    ['The Earth pulls the Moon.', 'The Moon pulls the Earth.', 'The Sun pulls the Moon.', 'The Sun pulls the Earth.'],
    ['The tires of a car push the road backward.', 'The road pushes the tires forward.', 'A bus presses the road down.', 'The air pushes the car backward.'],
    ['A swimmer\u2019s hands push the water backward.', 'The water pushes the hands forward.', 'The wind pushes the water forward.', 'The Earth pulls the swimmer down.'],
    ['A rocket pushes hot gas down.', 'The hot gas pushes the rocket up.', 'The Earth pulls the gas down.', 'The Earth pulls the rocket down.'],
    ['A hammer pushes a nail into the wood.', 'The nail pushes the hammer back.', 'The wood holds the nail back.', 'The hand pushes the hammer down.'],
    ['A book presses down on a table.', 'The table pushes the book up.', 'The floor pushes the table up.', 'The Earth pulls the book down.'],
    ['A dog pulls its leash forward.', 'The leash pulls the dog backward.', 'Your hand pulls the leash backward.', 'The ground pushes the dog forward.'],
    ['A glove pushes a punching bag forward.', 'The bag pushes the glove backward.', 'The chain pulls the bag up.', 'The arm pushes the glove forward.'],
    ['A diver pushes the board down.', 'The board pushes the diver up.', 'The Earth pulls the board down.', 'The Earth pulls the diver down.'],
    ['A magnet pulls a paper clip up.', 'The paper clip pulls the magnet down.', 'The Earth pulls the paper clip down.', 'A hand holds the magnet up.'],
    ['The wings of a bird push the air down.', 'The air pushes the wings up.', 'The Earth pulls the air down.', 'The Earth pulls the bird down.'],
    ['A climber pulls a rope down.', 'The rope pulls the climber up.', 'The hook pulls the rope up.', 'The Earth pulls the climber down.'],
    ['The Earth pulls an apple down.', 'The apple pulls the Earth up.', 'The branch holds the apple up.', 'The Moon pulls the Earth.'],
    ['A truck pulls a trailer forward.', 'The trailer pulls the truck backward.', 'Friction holds the trailer back.', 'The road pushes the truck forward.'],
    ['A player\u2019s head pushes the ball up.', 'The ball pushes the head down.', 'The Earth pulls the ball down.', 'The neck holds the head up.'],
    ['An oar pushes the water backward.', 'The water pushes the oar forward.', 'The boat pushes the water aside.', 'The rower pulls the oar.'],
    ['A suitcase pulls your hand down.', 'Your hand pulls the suitcase up.', 'Your arm pulls your hand up.', 'The Earth pulls the suitcase down.'],
    ['A person leans on a wall and pushes it to the left.', 'The wall pushes the person to the right.', 'The ground holds the wall in place.', 'The floor pushes the person up.']
  ];

  L.stop({
    id: 'pairs', n: 3, title: 'Every push has a partner', why: 'A truck hits a parked car. Does the truck push harder than the car?', secs: ['4.4'], min: 20,
    gist: 'You can\u2019t push anything without being pushed back, just as hard and in the opposite direction.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A net force of 600 N acts on a car of 1,200 kg. What is its acceleration?', a: 1, options: [['2.0 m/s^{2}', 'That is upside down. Divide the force by the mass.'], ['0.50 m/s^{2}', 'Right. The acceleration is the net force divided by the mass.'], ['720,000 m/s^{2}', 'You multiplied. From *F* = *ma* you get *a* = *F*/*m*.']] } },

      { t: 'guess', ask: 'A heavy truck runs into a small parked car. Which push is bigger?', a: 2, options: [
        { t: 'The push of the truck on the car', say: 'It surely looks that way. But the two curves were mirror images: equally big at every moment.' },
        { t: 'The push of the car on the truck', say: 'The two curves were mirror images: equally big at every moment.' },
        { t: 'Both are equally big', say: 'Yes. The two curves were mirror images. What differs is what the push does.' }] },

      { t: 'lab', sim: 'skaters', title: 'Push off', intro: 'The truck comes later. Start with two people on smooth ice. They stand palm to palm, and the push lasts 0.25 s.' },

      { t: 'lab', sim: 'crash', title: 'Truck against car', intro: 'A spring on the bumper of the truck keeps both from getting damaged. Sensors measure the push on the car and the push on the truck at every moment, in kilonewtons (1 kN is 1,000 N). Right is plus, left is minus.' },

      { t: 'text', title: 'Forces come in pairs', verdict: true, body: [
        '<p>Whenever one thing pushes or pulls another, the other one pushes or pulls back. Always just as hard, always in the opposite direction, always at the same time.</p>',
        '<div class="eq">*F*_{A on B} = \u2212*F*_{B on A} <small><b>Newton\u2019s third law.</b> The minus sign says: same size, opposite direction.</small></div>',
        '<p>So why does the car fly off while the truck hardly notices? The same push acts on both, but the truck has ten times the mass. By <span style="white-space:nowrap">*a* = *F*/*m*</span>, it gets a tenth of the acceleration. Both pushes last equally long, so its speed also changes only a tenth as much. In short: mass times change of speed is the same for both.</p>',
        '<p>The two partners act on <b>two different things</b>. That is why they never cancel each other. The car feels only one of them, and the truck feels only the other.</p>',
        '<p>This is also how you get around. Everything that moves itself pushes something else away:</p>', drive] },

      { t: 'sort', title: 'Partners or not?', ask: 'Partners always act between the same two things. Swap the two names in the first sentence. Do you get the second?', cats: ['Partners', 'Not partners'], miss: 'Which two things does the first force connect? The partner connects the same two.', items: [
        ['Your hand pushes a door. The door pushes your hand.', 0, 'Right. Hand on door, door on hand.'],
        ['The Earth pulls a book down. The table pushes the book up.', 1, 'Right. Both act on the book. They cancel, but they are not partners.'],
        ['The Earth pulls an apple. The apple pulls the Earth.', 0, 'Right. The Earth has so much mass that nobody sees it move.'],
        ['A horse pulls a cart. Friction holds the cart back.', 1, 'Right. Both act on the cart. The partner of the first one is the cart pulling on the horse.'],
        ['A foot kicks a ball. The ball pushes against the foot.', 0, 'Right. You feel that partner in your toes.'],
        ['A cord pulls a lamp up. The Earth pulls the lamp down.', 1, 'Right. Three things are involved, and both forces act on the lamp.']] },

      { t: 'example', title: 'Working in space', ask: 'An astronaut pushes a big part of a space station with 100 N. The part has a mass of 500 kg. The astronaut has a mass of 200 kg, with the suit. What does the push do?', steps: [
        ['Name both forces.', '<span style="font-style:normal">Astronaut on part: 100 N. Part on astronaut: also 100 N, the other way.</span>'],
        ['The part gets a small acceleration.', '*a* = ' + L.frac('100 N', '500 kg') + ' = 0.20 m/s^{2}'],
        ['The astronaut gets a bigger one, backward.', '*a* = ' + L.frac('100 N', '200 kg') + ' = 0.50 m/s^{2}'],
        ['The astronaut drifts off faster than the part. So astronauts hold on to something before they push.', '']] },

      { t: 'faded', ask: 'A boat of 300 kg and a raft of 120 kg float on a calm lake. Someone on the boat pulls the raft closer with a rope. The pull is 90 N. Forget the drag of the water.', lines: [
        { line: 'The rope pulls the boat toward the raft with:', ans: 90, unit: 'N', traps: [[0, 'The boat gets pulled too. Nobody can pull without being pulled.'], [225, 'The masses do not change the forces. Partners are equally big.'], [36, 'The masses do not change the forces. Partners are equally big.']], hint: 'Forces come in pairs.', steps: ['The pull on the boat is the partner: 90 N, toward the raft.'], say: 'Right. The pull on the raft and the pull on the boat are equally big.' },
        { line: 'The acceleration of the raft:', ans: .75, unit: 'm/s^{2}', traps: [[.3, 'That is the acceleration of the boat. The raft has a mass of 120 kg.'], [120 / 90, 'That is upside down. Divide the force by the mass.']], hint: 'Divide the force on the raft by the mass of the raft.', steps: ['*a* = 90 N \u00f7 120 kg = 0.75 m/s^{2}'] },
        { line: 'The acceleration of the boat:', ans: .3, unit: 'm/s^{2}', traps: [[.75, 'Same force, but the boat has more mass than the raft.'], [300 / 90, 'That is upside down. Divide the force by the mass.'], [0, 'A force of 90 N acts on the boat too.']], hint: 'The same force acts on the boat, but the boat has a mass of 300 kg.', steps: ['*a* = 90 N \u00f7 300 kg = 0.30 m/s^{2}'], say: 'Right. They move toward each other, the raft faster than the boat.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        const n = (q, d) => U.fix(q, d == null ? (Math.abs(q % 1) > 1e-6 ? Math.abs(q * 10 % 1) > 1e-6 && Math.abs(q * 10 % 1) < 1 - 1e-6 ? 2 : 1 : 0) : d);
        if (k % 3 === 0) { const [A, a, MA, B, b, MB, AA, verb, where = ''] = r.pick(KICKS); let m1, m2, a2; do { m1 = r.step(...MA); m2 = r.step(...MB); a2 = r.step(...AA); } while (Math.abs(m1 / m2 - 1) < .15 || m2 * a2 / m1 > 8); const F = m2 * a2, a1 = F / m1;
          return { ask: A + ' (' + n(m1) + ' kg) ' + verb + ' ' + B + ' (' + n(m2) + ' kg)' + where + '. ' + b[0].toUpperCase() + b.slice(1) + ' gets an acceleration of ' + n(a2) + ' m/s^{2}. How big is the acceleration of ' + a + '?', ans: a1, unit: 'm/s^{2}', traps: [[a2, 'The forces are equal, not the accelerations. The masses differ.'], [F, 'That is the force. Divide it by the mass of ' + a + '.'], [a2 * m1 / m2, 'It is the other way around. The one with more mass gets the smaller acceleration.'], [m1 * a2, 'Use the mass of ' + b + ' to find the force.'], [-a1, 'The size is right, and it does point the other way. Type only the size here, without a minus sign.']], hint: 'Find the force on ' + b + ' first. The same force pushes ' + a + ' back.', steps: ['Force on ' + b + ': ' + n(m2) + ' kg \u00d7 ' + n(a2) + ' m/s^{2} = ' + U.exact(F) + ' N', a[0].toUpperCase() + a.slice(1) + ' gets the same force: *a* = ' + U.exact(F) + ' N \u00f7 ' + n(m1) + ' kg = ' + U.num(a1) + ' m/s^{2}'], say: 'Right. It points the other way.' }; }
        if (k % 3 === 1) { const [who, where, MA, MB, V] = r.pick(DUOS); let m1, m2, v2; do { m1 = r.step(...MA); m2 = r.step(...MB); v2 = r.step(...V); } while (Math.abs(m1 / m2 - 1) < .12 || m2 * v2 / m1 > 2.4 || m2 * v2 / m1 < .1); const v1 = m2 * v2 / m1, pc = who.startsWith('A parent'), one = pc ? 'the parent' : who.startsWith('Two carts') ? 'the first cart' : 'the first one', two = pc ? 'the child' : who.startsWith('Two carts') ? 'the second cart' : 'the second one';
          return { ask: who + ' ' + where + ' push each other away. Both are at rest at first. ' + one[0].toUpperCase() + one.slice(1) + ' has a mass of ' + n(m1) + ' kg, ' + two + ' ' + n(m2) + ' kg. ' + two[0].toUpperCase() + two.slice(1) + ' leaves at ' + n(v2, 1) + ' m/s. How fast does ' + one + ' leave?', ans: v1, unit: 'm/s', traps: [[v2, 'They get the same push, but not the same speed. The masses differ.'], [v2 * m1 / m2, 'It is the other way around. The one with more mass gets the smaller speed.'], [-v1, 'The size is right, and it does move the other way. A speed has no sign, so leave out the minus.']], hint: 'Both get the same push for the same time. So mass times speed is the same for both.', steps: ['Same push, same time: mass \u00d7 speed is the same for both.', '*v* = ' + n(m2) + ' kg \u00d7 ' + n(v2, 1) + ' m/s \u00f7 ' + n(m1) + ' kg = ' + U.num(v1) + ' m/s'] }; }
        const [f, yes, same, third] = r.pick(FORCES); return { ask: f + ' Which force is the partner of this force in Newton\u2019s third law?', a: 0, options: [[yes, 'Right. The same two things, the other way around.'], [same, 'Swap the two names in the sentence. The partner acts between the same two things.'], [third, 'Here another thing comes into play. The partner acts between the same two things.']] };
      }) },

      { t: 'check', qs: [
        { ask: 'A bug hits the windshield of a bus. What is true about the push on the bug and the push on the bus?', a: 2, options: [['The bus pushes harder.', 'The bug gets hurt more, but not because the push on it is bigger.'], ['Only the bus pushes.', 'Forces always come in pairs. The bug pushes too.'], ['They are equally big.', 'Right. The bug has so little mass that this push gives it a huge acceleration.']] },
        { ask: 'In Newton\u2019s third law, the two forces are equally big and point in opposite directions. Why do they not cancel?', a: 1, options: [['They act one after the other.', 'They act at the same time, from the first moment to the last.'], ['They act on two different things.', 'Right. Only forces on the same thing can cancel each other.'], ['One of them is always a little bigger.', 'They are equally big at every moment. What else is different about them?']] },
        { ask: 'You stand on a skateboard and throw a heavy ball forward. What happens to you?', a: 0, options: [['You roll backward.', 'Right. You push the ball forward, and the ball pushes you backward.'], ['You roll forward, behind the ball.', 'Which way does the ball push you?'], ['You stay where you are.', 'You pushed the ball. Can you do that without being pushed?']] },
        { ask: 'A book lies on a table. The Earth pulls the book down. Which force is the partner of this force in Newton\u2019s third law?', a: 2, options: [['The table pushes the book up.', 'That force acts on the book too. The partner has to act on the Earth.'], ['The book presses on the table.', 'That connects the book and the table. You need the book and the Earth.'], ['The book pulls the Earth up.', 'Right. Swap the two names, and turn the direction around.']] }] },

      { t: 'book', secs: ['4.4'], look: ['The picture of the swimmer who pushes off from the wall. Which arrow acts on the swimmer, and which one on the wall?', 'The word the book uses for the forward force on a rocket or a car.'], q: { ask: 'Which force moves the swimmer in the picture forward?', a: 1, options: [['The push of the feet on the wall', 'That force acts on the wall. What acts on the swimmer?'], ['The push of the wall on the feet', 'Right. The swimmer pushes the wall one way, and the wall pushes the swimmer the other way.'], ['The push of the water behind the swimmer', 'The swimmer pushes against the wall here, not against the water.']] } },

      { t: 'tell', ask: 'A friend says: \u201cIf the cart pulls the horse back just as hard as the horse pulls the cart, nothing can ever move.\u201d What do you answer?', model: 'The two pulls act on different things, so they do not cancel. The horse\u2019s pull acts on the cart. If it is bigger than the friction on the cart, the cart gets faster. The cart\u2019s pull acts on the horse. The horse gets faster too, because its hooves push the ground backward, and the ground pushes the horse forward harder than the cart pulls it back.', points: ['The two pulls act on two different things.', 'For the cart, only the forces on the cart count.', 'The ground pushes the horse forward.'] }
    ]
  });
})();
