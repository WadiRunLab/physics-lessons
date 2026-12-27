/* Stop 4. Heat from friction, conservation of all energy, efficiency: a bouncing ball. OpenStax 7.5 and 7.6 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u4, el = L.el, G = U.G, KE = U.c.ke, PE = U.c.pe, HEAT = U.c.heat, TOP = 3;
  /* e = the part of its energy that a ball keeps at each bounce on a hard floor */
  const BALL = { rubber: { n: 'Rubber ball', e: .8, c: '#ff5570' }, tennis: { n: 'Tennis ball', e: .55, c: '#d2ea4a' }, clay: { n: 'Lump of clay', e: 0, c: '#c08e68' } };

  /* a ball with its lowest point at (x, y). flat: how much it is pressed, 0 to 1 */
  const ball = (g, x, y, r, kind, flat) => {
    const b = BALL[kind], sy = 1 - .5 * flat, sx = 1 + .32 * flat; g.save(); g.translate(x, y - r * sy); g.scale(sx, sy); const f = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); f.addColorStop(0, D.shade(b.c, .6)); f.addColorStop(.45, b.c); f.addColorStop(1, D.shade(b.c, -.55)); D.dot(g, 0, 0, r, f);
    if (kind === 'tennis') { g.save(); g.beginPath(); g.arc(0, 0, r, 0, D.TAU); g.clip(); D.ring(g, -r * 1.25, 0, r * .95, 'rgba(255,255,255,.85)', Math.max(1, r * .14)); D.ring(g, r * 1.25, 0, r * .95, 'rgba(255,255,255,.85)', Math.max(1, r * .14)); g.restore(); } g.restore();
  };

  /* A drop from the height h with a ball that keeps the part e at each bounce. hit(n) = time of bounce n, top(n) = time of the highest point after it, rest = when it lies still,
     at(s) = { n: bounces so far, y: height, left: the part of the energy that is not heat } at the time s */
  const drop = (h, e) => {
    const up = n => h * Math.pow(e, n), T = [0, Math.sqrt(2 * h / G)]; let n = 1; while (up(n) >= .015) { T[n + 1] = T[n] + 2 * Math.sqrt(2 * up(n) / G); n++; } const N = n, rest = T[N];
    return { h, up, N, rest, hit: i => T[i], top: i => T[i] + Math.sqrt(2 * up(i) / G), at: s => { if (s < T[1]) return { n: 0, y: h - G * s * s / 2, left: 1 }; if (s >= rest) return { n: N, y: 0, left: 0 }; let i = 1; while (s >= T[i + 1]) i++; const d = s - T[i]; return { n: i, y: Math.max(0, Math.sqrt(2 * G * up(i)) * d - G * d * d / 2), left: Math.pow(e, i) }; } };
  };

  L.sims.bounce = lab => {
    let t = null, seen = 0, moved = false, old = null, tried = {}; const now = () => drop(lab.v.h, BALL[lab.v.b].e), wide = () => lab.view.w >= 600;
    /* the last start (time 0) is at A. Time runs to the right, u pixels for a second. */
    const lay = (w, h) => { const sm = w < 600, base = h - 44, k = (base - 34) / TOP, A = sm ? 96 : 150; return { sm, base, k, A, col: sm ? 48 : 80, u: (w - A) / (sm ? 5.5 : 7), r: sm ? 9 : 11 }; };
    const end = () => Math.min(wide() ? 7 : 5.5, now().rest + .4), over = () => t != null && t >= end();
    const go = () => { t = 0; seen = 0; moved = false; lab.note(''); };
    const peak = n => {
      const h0 = lab.v.h, h = now().up(n), b = lab.v.b; if (n === 1 && b === 'rubber' && h0 === 2) lab.hit('first');
      if (n === 3 && b === 'rubber') {
        const near = Math.abs(lab.v.m - h) <= .05, good = near && !moved && !tried[h0]; if (good) { if (!lab.memo.t.third) lab.memo.h3 = h0; lab.hit('third'); }
        if (lab.memo.t.first) lab.note('The third bounce reached ' + L.fix(h, 2) + '\u00a0m, and your mark is at ' + L.fix(lab.v.m, 2) + '\u00a0m.' + (lab.memo.t.third ? '' : ' Take a new drop height and try again.'), near ? 'ok' : ''); tried[h0] = 1;
      }
      if (n === 2 && b === 'tennis') { const good = Math.abs(h - .76) < .005; lab.note('The second bounce reached ' + L.fix(h, 2) + '\u00a0m.', good ? 'ok' : ''); if (good) lab.hit('back'); }
    };
    let was = { b: 'rubber', h: 1.5 };
    return {
      controls: [
        { k: 'b', type: 'pick', name: 'What you drop', def: 'rubber', options: Object.keys(BALL).map(q => [q, BALL[q].n]) },
        { k: 'h', name: 'Drop height', min: .5, max: TOP, step: .05, jump: .05, def: 1.5, unit: 'm', dec: 2 },
        { k: 'm', name: 'Gold mark', min: 0, max: TOP, step: .02, jump: .02, def: .4, unit: 'm', dec: 2 },
        { k: 'go', type: 'button', name: 'Drop it', main: true, press: () => { if (t != null) old = { ...was, t }; go(); } }],
      change(k) { if (k === 'm') { moved = true; return; } if (t != null) old = { ...was, t }; was = { b: lab.v.b, h: lab.v.h }; t = null; seen = 0; },
      meters: [{ name: 'Height of the last bounce', val: () => seen ? L.fix(now().up(seen), 2) + '\u00a0m' : '\u2013' }, { name: '<span style="color:' + HEAT + '">Turned into heat</span>', val: () => L.fix(t == null ? 0 : 100 * (1 - now().at(t).left), 0) + '%' }],
      tasks: [
        { id: 'first', ask: 'Drop the rubber ball from 2.00 m. How high does it get after the first bounce?', say: '1.60 m. That is 80% of the height, so 80% of the energy is left. The other 20% is heat now.' },
        { id: 'third', ask: 'Choose a <i>new</i> drop height. Put the gold mark where the third bounce of the rubber ball will end. Only then drop it.', hint: 'Every bounce keeps 80% of what was left before it. So multiply the drop height by 0.8, three times.', say: () => { const h = lab.memo.h3 || 3; return 'You predicted it. ' + L.fix(h, 2) + ' m \u00d7 0.8 \u00d7 0.8 \u00d7 0.8 = ' + L.fix(h * .512, 2) + ' m. Every bounce keeps 80% of what is left.'; } },
        { id: 'clay', ask: 'Drop the lump of clay. Where is its energy now?', say: 'All of it is heat. The clay is a little warmer, but by less than four hundredths of a degree. That is too little to feel.' },
        { id: 'back', ask: 'The second bounce of the tennis ball has to reach 0.76 m. From which height must you drop it?', hint: 'First find out which part of its height the tennis ball keeps. Then go backward from 0.76 m, twice.', say: 'From 2.50 m. This ball keeps only 55% each time: first 1.38 m, then 0.76 m.' }
      ],
      height: w => w < 600 ? 330 : 390,
      describe: () => { const q = now(); return BALL[lab.v.b].n + (t == null ? ', held ' + L.fix(q.h, 2) + ' meters above the floor.' : ', dropped from ' + L.fix(q.h, 2) + ' meters. ' + (seen ? 'The last bounce reached ' + L.fix(q.up(seen), 2) + ' meters. ' : '') + L.fix(100 * (1 - q.at(t).left), 0) + ' percent of its energy has turned into heat.') + ' The gold mark is at ' + L.fix(lab.v.m, 2) + ' meters.'; },
      tick(dt) {
        if (t == null || over()) return false; const q = now(), z = end(); t = Math.min(z, t + dt); while (seen + 1 < q.N && t >= q.top(seen + 1)) peak(++seen);
        if (over() && lab.v.b === 'clay') { lab.note('The clay stays where it is. It does not bounce at all.', 'ok'); lab.hit('clay'); } return true;
      },
      grab(x, y, w, h, reach) { const q = lay(w, h); if (Math.abs(x - q.A) < reach + 10 && Math.abs(y - q.base + lab.v.h * q.k + q.r) < reach + 10) return 'h'; return Math.abs(y - q.base + lab.v.m * q.k) < reach && x > w - 90 ? 'm' : null; },
      drag(k, x, y, w, h) { const q = lay(w, h), c = lab.sim.controls.find(u => u.k === k), v = (q.base - y - (k === 'h' ? q.r : 0)) / q.k, z = +Math.max(c.min, Math.min(c.max, Math.round(v / c.step) * c.step)).toFixed(2); if (z !== lab.v[k]) lab.set(k, z, true); },
      draw(g, w, h) {
        const { sm, base, k, col, A, u, r } = lay(w, h), Y = m => base - m * k, X = s => A + s * u, q = now(), h0 = q.h, a = t == null ? { n: 0, y: h0, left: 1 } : q.at(t), kind = lab.v.b, z = t == null ? 0 : t, text = '#8f94b0';
        /* a dark studio with a polished floor */
        g.fillStyle = D.fade(g, 0, 0, 0, base, ['#030409', '#080b18', '#121630']); g.fillRect(0, 0, w, base); D.glow(g, A + (w - A) * .3, base, (w - A) * .6, [110, 100, 210], .13); for (let m = 1; m <= TOP; m++) { D.line(g, sm ? 27 : 38, Y(m), w, Y(m), 'rgba(170,180,230,.12)', 1); D.text(g, m + ' m', sm ? 24 : 34, Y(m), { a: 'right', s: 12.5, c: text }); } if (!sm) for (let m = .5; m < TOP; m++) D.line(g, 38, Y(m), w, Y(m), 'rgba(170,180,230,.06)', 1);
        g.fillStyle = D.fade(g, 0, base, 0, h, ['#2b2440', '#0b0a14']); g.fillRect(0, base, w, h - base);
        /* the run before this one, as a thin gray line */
        const way = (d, to) => { const p = []; for (let s = 0; s <= to; s += .015) p.push([X(s), Y(d.at(s).y) - r]); return p; }; if (old) { g.setLineDash([3, 5]); const d = drop(old.h, BALL[old.b].e); D.path(g, way(d, Math.min(old.t, d.rest)), 'rgba(190,196,225,.32)', 1.3); g.setLineDash([]); }

        /* every bounce leaves some heat in the ball and the floor */
        const used = []; for (let n = 1; n <= Math.min(a.n, q.N); n++) { const s = q.hit(n), part = (n === 1 ? 1 : q.up(n - 1) / h0) - (n === q.N ? 0 : q.up(n) / h0), x = X(s), f = Math.min(1, (z - s) * 5); if (x > w - 6) break; const R = (sm ? 42 : 62) * Math.sqrt(part * h0 / 1.2) + 5, W = n === 2 ? (sm ? 52 : 60) : 36; g.save(); g.beginPath(); g.rect(0, base - R * .5, w, h); g.clip(); g.translate(x, base + 2); g.scale(1, .42); D.glow(g, 0, 0, R * f, [255, 125, 77], .95); g.restore(); if (part >= .015 && used.every(p => x - p > W) && x < w - 20) { used.push(x); D.text(g, (n === 1 ? 'heat ' : '') + Math.round(part * 100) + '%', x, base + 30, { a: 'center', s: 13, b: 700, c: HEAT, halo: '#0b0a14' }); } }
        D.line(g, 0, base, w, base, '#8d88b4', 1.6);

        /* the picture of a camera that opens every 0.08 s */
        if (t != null) { const to = Math.min(z, q.rest); D.path(g, way(q, to), 'rgba(255,255,255,.14)', 1.2); g.globalAlpha = .34; for (let s = 0; s < to; s += .08) ball(g, X(s), Y(q.at(s).y), r * .92, kind, 0); g.globalAlpha = 1; }
        /* the mark */
        const my = Y(lab.v.m); D.line(g, A - 14, my, w - 30, my, D.c.gold, 1.5, [7, 5]); D.handle(g, w - 18, my, 'y'); D.ring(g, w - 18, my, 11, D.c.gold, 2);
        /* the highest points, as many as there is room for */
        const tags = []; for (let n = 1; n <= seen; n++) { const x = X(q.top(n)), y = Y(q.up(n)) - 2 * r - 12; if (x > w - 40 || q.up(n) < .06 || tags.some(p => Math.abs(p[0] - x) < 50 && Math.abs(p[1] - y) < 17)) continue; tags.push([x, y]); D.dot(g, x, Y(q.up(n)), 2.5, '#fff'); D.text(g, L.fix(q.up(n), 2) + ' m', x, y, { a: 'center', s: 13, b: 700, c: '#fff', halo: '#070a16' }); }

        /* the energy: the height of the ball, its motion, and the heat, which presses the ceiling for the ball down */
        const cw = sm ? 24 : 32, live = a.left * h0; U.stack(g, col - cw / 2, base, cw, [[a.y * k, PE, 'potential'], [(live - a.y) * k, KE, 'kinetic'], [(h0 - live) * k, HEAT, 'heat']], h0 * k); D.text(g, 'energy', col, Y(h0) - 15, { a: 'center', s: 12.5, halo: '#070a16' });
        if (t == null) { const y = Y(h0) - r; ball(g, A, Y(h0), r, kind, 0); D.ring(g, A, y, r + 8, 'rgba(255,255,255,.85)', 1.4); [-1, 1].forEach(d => { const e = y + d * (r + 15); D.path(g, [[A - 4, e - d * 3], [A, e + d * 2], [A + 4, e - d * 3]], '#fff', 2); }); D.text(g, L.fix(h0, 2) + ' m', A + r + 17, y, { s: 13, b: 700, c: '#fff', halo: '#070a16' }); }
        else if (over() && z < q.rest) D.text(g, 'and so on \u2192', w - 12, base - 13, { a: 'right', s: 13, b: 600, c: '#fff', halo: '#070a16' }); /* the ball has left the picture on the right */
        else if (X(z) < w + r) { const x = X(Math.min(z, q.rest)), y = Y(a.y), flat = kind === 'clay' ? (a.n ? Math.min(1, (t - q.rest) * 14) * .95 : 0) : a.n && a.left ? Math.max(0, 1 - a.y / .08) * .7 * Math.sqrt(a.left) : 0; if (z < q.rest) D.line(g, col + cw / 2 + 5, y, x - r - 5, y, 'rgba(255,255,255,.35)', 1, [2, 5]); D.glow(g, x, y - r, r * 3, [255, 255, 255], .16); ball(g, x, y, r, kind, flat); }
      }
    };
  };

  /* ---------- where the energy goes in four machines ---------- */
  const FLOW = [['Old light bulb', 5, ['electric', 'energy'], 'light', '#fff0b8'], ['Person on a bicycle', 20, ['energy', 'from food'], 'motion', KE], ['Gasoline engine', 30, ['energy in', 'gasoline'], 'motion', KE], ['Big electric motor', 95, ['electric', 'energy'], 'motion', KE]];
  const icon = (g, i, x, y, s) => {
    if (i === 0) D.bulb(g, x, y - s * .1, s * .3, .9);
    else if (i === 1) { [-.3, .3].forEach(u => { D.ring(g, x + u * s, y + s * .22, s * .2, '#c8cde0', 2); D.dot(g, x + u * s, y + s * .22, 2, '#c8cde0'); }); D.path(g, [[x - s * .3, y + s * .22], [x - s * .12, y - s * .06], [x + s * .2, y - s * .06], [x + s * .3, y + s * .22], [x + s * .2, y - s * .06], [x, y + s * .22], [x - s * .12, y - s * .06], [x, y + s * .22], [x - s * .3, y + s * .22]], '#c8cde0', 1.8); D.path(g, [[x - s * .12, y - s * .1], [x + s * .02, y - s * .3], [x + s * .2, y - s * .12]], '#7df0b2', 4); D.path(g, [[x - s * .12, y - s * .1], [x + s * .06, y + s * .02], [x + s * .02, y + s * .26]], '#e7eaf6', 3); D.dot(g, x + s * .08, y - s * .4, s * .075, '#e7eaf6'); }
    else if (i === 2) D.car(g, x, y + s * .24, s * .86, {});
    else { D.box(g, x - s * .32, y - s * .2, s * .5, s * .4, 5, D.fade(g, 0, y - s * .2, 0, y + s * .2, ['#8fa2d8', '#4f62a0', '#2a3560'])); for (let u = -.24; u < .16; u += .08) D.line(g, x + u * s, y - s * .17, x + u * s, y + s * .17, 'rgba(255,255,255,.25)', 1.4); D.box(g, x + s * .18, y - s * .05, s * .2, s * .1, 1, '#c8cde0'); D.box(g, x - s * .3, y + s * .2, s * .46, s * .06, 1, '#6d7089'); }
  };
  const flow = host => {
    let now = 0; const wrap = el('div', {}); host.append(wrap);
    const f = L.figure(wrap, {
      dark: true, height: w => w < 520 ? 236 : 250, label: 'A stream of energy that splits. Old light bulb: 5 of 100 joules become light. Person on a bicycle: 20 of 100 joules become motion. Gasoline engine: 30. Big electric motor: 95. The rest is heat.', cap: 'The width of each stream shows how much energy it carries. The numbers are typical values, so your book may differ a little.',
      draw(g, w, h) {
        const [name, p, from, to, c] = FLOW[now], sm = w < 520, H = 92, y = 52, m = sm ? 118 + .25 * Math.max(0, w - 284) : w * .42, a = H * p / 100, b = H - a, R = sm ? 26 : 34, cx = m + 34, head = 18 + a * .12, lx = sm ? w - 56 : w - 136 + a * .12, end = lx + 4 - head, gold = '#ffc857', deep = h - 34, x1 = cx + R + b;
        D.text(g, name, w / 2, 21, { a: 'center', s: 16, b: 700, c: '#fff' });
        /* in, from the left; the rest bends down; the useful part goes straight on */
        D.box(g, 0, y, cx + 1, H, 0, D.fade(g, 0, 0, cx, 0, ['rgba(255,200,87,.25)', gold])); g.beginPath(); g.moveTo(cx, y + a); g.arc(cx, y + a + b + R, b + R, -Math.PI / 2, 0); g.lineTo(cx + R + b, Math.max(deep, y + a + b + R)); g.lineTo(cx + R, Math.max(deep, y + a + b + R)); g.arc(cx, y + a + b + R, R, 0, -Math.PI / 2, true); g.closePath(); g.fillStyle = D.fade(g, cx, y, x1, deep, [gold, HEAT, HEAT]); g.fill();
        g.fillStyle = D.fade(g, cx, 0, cx + 60, 0, [gold, c]); g.fillRect(cx, y, end - cx - 14, a); g.beginPath(); g.moveTo(end - 14, y - 5); g.lineTo(end + 4 + a * .12, y + a / 2); g.lineTo(end - 14, y + a + 5); g.closePath(); g.fillStyle = c; g.fill();
        D.box(g, m - 32, y + H / 2 - 32, 64, 64, 10, '#0b0d18', 'rgba(255,255,255,.35)', 1.2); icon(g, now, m, y + H / 2, 60);
        const tx = 14, dark = 'rgba(20,14,4,.75)'; D.text(g, '100 J', tx, y + H / 2 - (sm ? 19 : 9), { s: 17, b: 700, c: '#fff', halo: dark }); (sm ? from : [from.join(' ')]).forEach((s, i) => D.text(g, s, tx, y + H / 2 + (sm ? 2 : 11) + 17 * i, { s: 13, b: 600, c: '#fff', halo: dark }));
        D.text(g, p + ' J', lx, y + a / 2 - 1, { s: 17, b: 700, c }); D.text(g, to, lx, y + a / 2 + 18, { s: 13, b: 600, c });
        /* on a phone the name of the heat stands to the left of its stream, where there is always room */
        const hx = sm ? cx + R - 12 : x1 + 12, al = sm ? 'right' : 'left'; D.text(g, 100 - p + ' J', hx, deep - 24, { s: 17, b: 700, c: HEAT, a: al }); D.text(g, 'heat', hx, deep - 5, { s: 13, b: 600, c: HEAT, a: al });
      }
    });
    const row = el('div', { class: 'fig-ctl', role: 'group', 'aria-label': 'Machine' }), bs = FLOW.map((q, i) => el('button', { type: 'button', class: 'btn', onclick: () => { now = i; put(); } }, q[0])), put = () => { bs.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === now)); b.classList.toggle('solid', i === now); }); f.view.paint(); };
    row.style.flexWrap = 'wrap'; row.append(...bs); wrap.append(row); put();
  };

  const near = (list, a) => list.filter(t => Math.abs(t[0] - a) > .03 * Math.abs(a) && t[0] > 0);
  L.stop({
    id: 'losses', n: 4, title: 'Where does the energy go?', why: 'Every ball stops bouncing, and every car rolls to a stop. If energy is never lost, where is it?', secs: ['7.5', '7.6'], min: 25,
    gist: 'Energy never disappears. Friction and bounces turn it into heat, which spreads out. The efficiency tells which part of the energy goes where you want it.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A roller coaster car starts from rest at a height of 20 m. There is no friction. How high can it get on the next hill?', a: 1, options: [['Higher than 20 m, because it has a lot of speed', 'The speed came from the height. It can only bring back what was there before.'], ['Up to 20 m', 'Right. All of its kinetic energy turns back into potential energy.'], ['Only up to 10 m, because half of the energy is kinetic', 'On the way up, the kinetic energy turns back into potential energy. Without friction all of it does.']] } },

      { t: 'guess', ask: 'A ball bounces a little lower each time. What happened to the missing energy?', a: 1, options: [
        { t: 'It is used up.', say: 'It looks like that. But the column never got shorter. The missing part only changed its form. It is heat now.' },
        { t: 'It turned into heat.', say: 'Yes. And a tiny part of it is the sound that you hear.' },
        { t: 'Gravity took it.', say: 'Gravity takes energy on the way up, but on the way down it gives all of it back. The energy went missing at the floor, as heat.' }] },

      { t: 'lab', sim: 'bounce', title: 'The missing energy', intro: 'Drop a ball and see how high it comes back. Time runs to the right. The column on the left shows where the energy is at every moment. (All heights are measured to the bottom of the ball. Air is left out.)' },

      { t: 'text', title: 'Nothing is lost', verdict: true, body: [
        '<p>At each bounce the ball and the floor are pressed together for a moment. Inside, the material rubs and gets a little warmer. So the ball comes up lower, but the column keeps its full height: the total has not changed.</p><div class="eq">energy at the start = energy later + heat <small>Energy changes its form. It is never made from nothing, and it never disappears.</small></div>',
        '<p>When people say that energy is \u201cused up\u201d, they mean that it has turned into heat and spread out. It is still there, but it is hard to use again.</p>',
        '<p>Friction makes heat all the time, not only at a bounce:</p><div class="eq">heat = *fd* <small>Heat from friction: the friction force times the distance. In joules.</small></div>',
        '<p>Gravity and a perfect spring give back all the energy they take. Such forces are called <b>conservative</b> forces. Friction never gives it back. It is a <b>nonconservative</b> force.</p>'] },

      { t: 'order', title: 'Follow the energy', ask: 'Energy has many forms. Here it goes from the Sun into the brakes of a bicycle. Tap the steps in the right order.', items: [
        ['The Sun shines on a field of wheat.', 'light'], ['The wheat grows, and you eat the bread.', 'chemical energy'], ['Your legs push the pedals, and the bicycle gets faster.', 'kinetic energy'], ['You roll up a hill without pedaling.', 'potential energy'], ['You brake on the way down, and the brakes get hot.', 'heat']].map(([s, form]) => [U.row(s), form]),
        miss: 'Not yet. Ask yourself where the energy for this step comes from.', say: 'Right. Nothing was lost on the way. The energy only changed its form again and again. Two more forms are electric energy, which comes next, and nuclear energy, which you will meet in stop 6.' },

      { t: 'text', title: 'Efficiency', body: [
        '<p>Unless you want heat, you never get all of the energy where you want it. A part always turns into heat. The <b>efficiency</b> says how big the useful part is:</p><div class="eq">efficiency = ' + L.frac('useful energy out', 'energy in') + ' <small>Multiply by 100 to get percent. It is never more than 100%.</small></div>',
        flow] },

      { t: 'example', title: 'A slide with friction', ask: 'A crate of 40 kg slides from rest down a ramp that is 3.0 m high. On the way, friction turns 500 J into heat. How fast is the crate at the bottom?', steps: [
        ['Find the energy at the start. It is all potential energy.', '*PE* = *mgh* = 40 kg \u00d7 9.80 m/s^{2} \u00d7 3.0 m = 1,176 J'],
        ['Take away the heat. The rest is kinetic energy.', '*KE* = 1,176 J \u2212 500 J = 676 J'],
        ['Turn it into a speed.', '*v*^{2} = 2*KE*/*m* = 2 \u00d7 676 J \u00f7 40 kg = 33.8 m^{2}/s^{2}, so *v* = 5.81 m/s'],
        ['Compare: without friction it would be \u221a(2 \u00d7 9.80 \u00d7 3.0) = 7.67 m/s.', '']] },

      { t: 'faded', ask: 'An electric hoist in a garage lifts an engine of 120 kg by 3.0 m. For this it uses 5,000 J of electric energy.', lines: [
        { line: 'The useful energy, which the engine now has as potential energy:', ans: 3528, unit: 'J', traps: [[360, 'The factor *g* is missing. The energy is *mgh*, and *g* is 9.80 m/s^{2}.'], [1176, 'That is the weight in newtons. Now multiply it by the height.'], [5000, 'That is what the hoist took in. How much of it is in the lifted engine?']], hint: 'It is the potential energy *mgh* of the engine.', steps: ['*PE* = *mgh*', '*PE* = 120 kg \u00d7 9.80 m/s^{2} \u00d7 3.0 m = 3,528 J'] },
        { line: 'The efficiency of the hoist:', ans: 70.6, unit: '%', traps: [[.7056, 'That is right as a fraction. Multiply by 100 to get percent.'], [142, 'That is upside down. The useful energy belongs on top. An efficiency is never more than 100%.']], hint: 'Divide the useful energy by the energy that went in.', steps: ['efficiency = 3,528 J \u00f7 5,000 J = 0.706', 'That is 70.6%.'] },
        { line: 'The energy that turned into heat:', ans: 1472, unit: 'J', traps: [[8528, 'You added. The heat is what is left of the 5,000 J.']], hint: 'Everything that is not useful turns into heat.', steps: ['heat = 5,000 J \u2212 3,528 J', 'heat = 1,472 J'], say: 'Right. That is why motors need cooling.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [a, f, d] = r.pick([['A box slides across a warehouse floor.', r.step(40, 180, 10), r.step(2, 12, 1)], ['A car slides with locked wheels.', r.step(5000, 9000, 500), r.step(10, 40, 5)], ['A sled glides over packed snow.', r.step(15, 45, 5), r.step(20, 90, 10)], ['You drag a heavy cabinet across the floor.', r.step(150, 400, 25), r.step(2, 8, 1)]]), Q = f * d; return { ask: a + ' The friction force is ' + U.n(f) + ' N. How much heat does it make over ' + d + ' m?', ans: Q, unit: 'J', traps: near([[f / d, 'You divided. The heat is the force <i>times</i> the distance.'], [f + d, 'You added. The heat is the force <i>times</i> the distance.'], [f * d * 9.8, 'The force is already in newtons, so there is no need for 9.80.']], Q), hint: 'The heat is the friction force times the distance.', steps: ['heat = *fd*', 'heat = ' + U.n(f) + ' N \u00d7 ' + d + ' m = ' + U.n(Q) + ' J'] }; }
        if (k % 3 === 1) {
          const [a, p, verb, what] = r.pick([['An LED lamp', r.step(30, 45, 5), 'light', 'takes in'], ['A drill', r.step(50, 75, 5), 'work', 'takes in'], ['A water pump', r.step(45, 80, 5), 'work', 'takes in'], ['A solar panel', r.step(16, 23, 1), 'electric energy', 'gets']]), In = r.pick([200, 400, 500, 800, 1000, 2000, 5000]), out = In * p / 100;
          if (r() < .5) return { ask: a + ' ' + what + ' ' + U.n(In) + ' J of energy and turns ' + U.n(out, out % 1 ? 1 : 0) + ' J of it into ' + verb + '. What is its efficiency?', ans: p, unit: '%', traps: near([[p / 100, 'That is right as a fraction. Multiply by 100 to get percent.'], [100 * In / out, 'That is upside down. The useful energy belongs on top.'], [100 - p, 'That is the part that turns into heat.']], p), hint: 'Divide the useful energy by the energy that went in. Then multiply by 100.', steps: ['efficiency = ' + U.n(out, out % 1 ? 1 : 0) + ' J \u00f7 ' + U.n(In) + ' J = ' + L.fix(p / 100, 2), 'That is ' + p + '%.'] };
          return { ask: a + ' has an efficiency of ' + p + '%. It ' + what + ' ' + U.n(In) + ' J of energy. How much of it turns into ' + verb + '?', ans: out, unit: 'J', traps: near([[In - out, 'That is the part that turns into heat.'], [In / (p / 100), 'You divided. The useful part is smaller than what went in.'], [In * p, 'Percent means divided by 100. Use ' + L.fix(p / 100, 2) + ' instead of ' + p + '.']], out), hint: 'Turn the percent into a decimal number, then multiply.', steps: [p + '% = ' + L.fix(p / 100, 2), L.fix(p / 100, 2) + ' \u00d7 ' + U.n(In) + ' J = ' + U.n(out, out % 1 ? 1 : 0) + ' J'] };
        }
        const [a, m, h] = r.pick([['A child on a slide has a mass of', r.step(20, 40, 2), r.step(2, 4, .5)], ['A skier has a mass of', r.step(55, 90, 5), r.step(8, 30, 2)], ['A suitcase on a ramp has a mass of', r.step(10, 24, 2), r.step(1.5, 3, .5)], ['A bobsled has a mass of', r.step(250, 600, 50), r.step(20, 60, 5)]]), E = m * G * h, q = r.pick([.2, .25, .3, .4, .45, .5, .55, .6]) /* not a third: there two different mistakes give the same number */, Q = +(E * q).toPrecision(2), K = E - Q, v = Math.sqrt(2 * K / m), H = L.fix(h, h % 1 ? 1 : 0);
        const they = /child|skier/.test(a), J = x => U.s(x, 7); return { ask: a + ' ' + m + ' kg. ' + (they ? 'They start from rest and slide' : 'It starts from rest and slides') + ' down from a height of ' + H + ' m. Friction turns ' + U.n(Q) + ' J into heat. How fast ' + (they ? 'are they' : 'is it') + ' at the bottom?', ans: v, unit: 'm/s', traps: near([[Math.sqrt(2 * G * h), 'That is the speed without friction. Take the heat away first.'], [2 * K / m, 'That is the speed squared. Take the square root.'], [Math.sqrt(2 * Q / m), 'You used the heat. The kinetic energy is what is left after the heat.'], [Math.sqrt(K / m), 'The factor 2 is missing: *v*^{2} = 2*KE*/*m*.']], v), hint: 'Start with *mgh* and take away the heat. The rest is the kinetic energy, \u00bd*mv*^{2}.', steps: ['*PE* = ' + m + ' \u00d7 9.80 \u00d7 ' + H + ' = ' + J(E) + ' J', '*KE* = ' + J(E) + ' \u2212 ' + U.n(Q) + ' = ' + J(K) + ' J', '*v* = \u221a(2 \u00d7 ' + J(K) + ' \u00f7 ' + m + ') = ' + L.num(v) + ' m/s'] };
      } },

      { t: 'check', qs: [
        { ask: 'A car brakes and comes to rest. Where is its kinetic energy now?', a: 2, options: [['Nowhere. It was used up by the brakes.', 'Energy does not disappear. What do you feel when you hold your hand near the wheel after a long braking?'], ['Back in the fuel tank', 'No car can put gasoline back. But an electric car really puts a part of the energy back into its battery.'], ['In the brakes, the tires and the air, as heat', 'Right. After hard braking the brakes can be hot enough to burn you.']] },
        { ask: 'An inventor sells a machine. It takes in 100 J of energy and delivers 120 J of work, without any other source. What do you think?', a: 0, options: [['That is impossible.', 'Right. Nobody has ever found a machine that makes energy from nothing.'], ['That is possible with very little friction.', 'Even without any friction it could deliver no more than the 100 J it got.'], ['That is possible, but the machine gets hot.', 'If it gets hot, even less than 100 J is left for the work.']] },
        { ask: 'A ball keeps 80% of its energy at each bounce. How much does it have after two bounces?', a: 1, options: [['60%', 'You took away 20% twice. But the second bounce takes 20% of what is <i>left</i>.'], ['64%', 'Right. 80% of 80% is 64%.'], ['80%', 'That is after the first bounce. The second one takes its share, too.']] },
        { ask: 'You rub your hands together, and they get warm. Where does the heat come from?', a: 0, options: [['From the work that your muscles do', 'Right. Your muscles push against friction, and that work turns into heat.'], ['From the friction, which makes new energy', 'Friction turns energy into heat, but it makes none. Who does the work?'], ['From the blood, which flows faster', 'That may help a little later. But your skin gets warm at once, right where it rubs.']] }] },

      { t: 'book', secs: ['7.5', '7.6'], look: ['In 7.5: what friction does to the mechanical energy, which is kinetic plus potential energy.', 'In 7.6: the other forms of energy.', 'In 7.6: the table with efficiencies. Is anything close to 100%?'], q: { ask: 'Look at the table with efficiencies. Which percentage of the energy in its coal does a coal power plant turn into electric energy?', ans: 42, unit: '%', abs: 3, traps: [[58, 'That is the part that turns into heat.'], [30, 'That is the gasoline engine. Look for the coal power plant.'], [35, 'That line belongs to another plant or engine. Look for coal.'], [98, 'That is the electric motor. Look for the coal power plant.']], hint: 'The table lists the human body first and machines after it. Look for coal.', steps: ['The table gives 42% for a coal power plant.', 'So 58% of the energy turns into heat, which goes into a river or into the air.'], say: 'Right. More than half of the energy leaves the plant as heat, for example through its cooling towers.' } },

      { t: 'tell', ask: 'Your phone gets warm while it charges. What does this tell you about the energy and about the efficiency?', model: 'Not all of the electric energy ends up in the battery. A part of it turns into heat in the phone and in the charger, and I can feel it. So the efficiency is less than 100%. The energy is not gone. It warms the phone, my hand and the air.', points: ['A part of the electric energy turns into heat.', 'So the efficiency is below 100%.', 'The energy has not disappeared. It has spread out as heat.'] }
    ]
  });
})();
