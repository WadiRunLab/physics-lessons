/* The finale. The student runs a heart: flow, pressure and the width of the small vessels. Then the drops of an infusion; looking back. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c12, TAU = D.TAU, lim = U.clamp;

  /* ---------- the heart ----------
     Flow = beats x blood per beat. Mean pressure = flow x resistance, and the resistance goes with 1 / radius^4 of the small vessels. Normal: 5.0 L/min and 93 mmHg. b in beats per minute, m in mL, s in percent of the normal radius. The flow is rounded to 0.1 L, so that the gauge agrees with the number that the student sees. */
  const REST = 93, flow = (b, m) => Math.round(b * m / 100) / 10, press = (b, m, s) => REST * flow(b, m) / 5 / (s / 100) ** 4, GOAL = REST / .9 ** 4;
  U.heartPress = press; /* for the tests */
  /* a heart, seen from the front. (x, y) its middle, s its size, q = 0 to 1 how far it is squeezed */
  const heart = (g, x, y, s, q) => {
    g.save(); g.translate(x, y); g.scale(s * (1 - .1 * q), s * (1 - .07 * q)); const body = () => { g.beginPath(); g.moveTo(-.06, -.4); g.bezierCurveTo(-.44, -.52, -.66, -.18, -.52, .12); g.bezierCurveTo(-.4, .4, -.06, .6, .2, .74); g.bezierCurveTo(.46, .58, .64, .2, .54, -.08); g.bezierCurveTo(.46, -.38, .2, -.48, -.06, -.4); g.closePath(); };
    const f = g.createRadialGradient(-.16, -.18, .04, .02, .1, .8); f.addColorStop(0, '#ff8f86'); f.addColorStop(.35, '#e23a46'); f.addColorStop(.8, '#96131f'); f.addColorStop(1, '#560a12'); body(); g.fillStyle = f; g.fill(); g.save(); body(); g.clip(); g.lineCap = 'round'; const l = (p, c, w) => { g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
    l([.02, -.42, .16, -.1, .06, .3, .2, .7], 'rgba(255,190,120,.55)', .035); l([.08, -.12, .26, -.06, .36, .12, .4, .34], 'rgba(255,190,120,.45)', .026); l([.1, .1, -.04, .2, -.1, .3, -.1, .46], 'rgba(255,190,120,.4)', .022); l([-.4, -.3, -.5, -.1, -.46, .06, -.36, .22], 'rgba(255,225,215,.34)', .07); g.restore(); body(); g.strokeStyle = 'rgba(255,170,160,.5)'; g.lineWidth = .02; g.stroke(); g.restore();
  };

  L.sims.heart = lab => {
    const v = lab.v, M = lab.memo, T = M.t, Q = () => flow(v.b, v.m), P = () => press(v.b, v.m, v.s), rnd = L.rng(41), cells = Array.from({ length: 58 }, (_, i) => [i / 58, Math.floor(rnd() * 5), rnd() * 2 - 1, rnd() * TAU, rnd()]); let t = 0, ph = 0, S = 100, needle = 0; const LANES = 5;
    /* the third task: first the student's own number, then the gauge */
    const secret = () => !!(T.run && !T.narrow && v.s < 96 && !(Math.abs(v.x - GOAL) <= 2.5)), near = (a, b) => Math.abs(a - b) < .02 * b;
    const advise = () => {
      if (T.narrow || !T.run) return; if (secret() && !(v.x > 0)) { lab.note('First type your own result. Then the gauge shows the pressure.', 'no'); return; } if (!(v.x > 0)) { lab.note(''); return; } if (Math.abs(v.x - GOAL) <= 2.5) { lab.note(v.s === 90 && Q() === 5 ? '' : 'Now set the flow to 5.0 L and the small vessels to 90%, and look at the gauge.'); return; }
      const s = near(v.x, REST / .9) ? 'You divided by 0.90 only once. The radius counts with its fourth power.' : near(v.x, REST / .81) ? 'You took the square. The radius counts with its fourth power.' : near(v.x, REST / .729) ? 'You took the third power. The radius counts with its fourth power.' : near(v.x, REST * .9 ** 4) ? 'You multiplied by 0.656. But narrower vessels need more pressure, so divide.' : near(v.x, REST * 1.1 ** 4) ? 'You took 1.10 to the fourth power. The vessels have 90% of their radius: divide 93 by 0.90 to the fourth power.' : 'Not yet. Take 0.90 to the fourth power, and divide 93 by it.'; lab.note(s, 'no');
    };
    return {
      controls: [
        { k: 'b', name: 'Beats in a minute', min: 50, max: 180, step: 1, def: 110 },
        { k: 'm', name: 'Blood with each beat', min: 50, max: 110, step: 1, def: 80, unit: 'mL' },
        { k: 's', name: 'Radius of the small vessels', min: 80, max: 130, step: 1, def: 100, show: x => x + '% of normal' },
        { k: 'x', name: 'Your result', min: 0, max: 300, step: .1, jump: 1, def: 0, unit: 'mmHg', dec: 1, typed: true }],
      start() { needle = P(); }, change(k) { advise(); },
      meters: [{ name: 'Flow', val: () => L.fix(Q(), 1) + '\u00a0L/min' }, { name: 'Average pressure', val: () => secret() ? '?' : L.fix(P(), 0) + '\u00a0mmHg' }],
      tasks: [
        { id: 'rest', ask: 'Set the heart of a person at rest: a flow of 5.0 L each minute. Leave the small vessels at 100%. What does the gauge show?', hint: 'Flow is beats times blood per beat. 5.0 L is 5,000 mL. How many beats of 70 mL is that?', when: () => { const ok = Q() === 5 && v.s === 100; if (ok) M.rest = [v.b, v.m]; return ok; }, hold: 1, say: () => (M.rest || [71, 70])[0] + ' beats of ' + (M.rest || [71, 70])[1] + ' mL make 5.0 L each minute, at an average pressure of about 93 mmHg. That is about all the blood you have, once around every minute.' },
        { id: 'run', ask: 'Now this person runs. The muscles need 15 L each minute, but the pressure must not rise above 120 mmHg.', hint: 'Get the flow first, for example with 150 beats of 100 mL. Then the pressure is far too high. What else can the body change?', when: () => { const ok = Q() >= 15 && Q() < 15.6 && P() <= 120.4; if (ok) M.run = v.s; return ok; }, hold: 1, say: () => 'The small vessels had to open to ' + (M.run || 124) + '% of their radius. About a quarter more radius makes room for more than twice the flow.' },
        { id: 'narrow', ask: 'Back to rest, 5.0 L each minute. But now the small vessels are 10% narrower than normal. Which average pressure does it take? Work it out and type it in. Then set the vessels to 90%.', hint: 'At 100% it took 93 mmHg. The flow stays the same, so divide 93 by 0.90 \u00d7 0.90 \u00d7 0.90 \u00d7 0.90.', when: () => !!T.run && Math.abs(v.x - GOAL) <= 2.5 && v.s === 90 && Q() === 5, hold: .8, say: '142 mmHg instead of 93. For the same amount of blood the heart has to press 52% harder, day and night.' }],
      height: w => w < 600 ? 330 : 380,
      describe: () => 'A heart pumps blood through a large artery, a bed of small vessels and a vein back to itself. ' + v.b + ' beats each minute, ' + v.m + ' milliliters with each beat, a flow of ' + L.fix(Q(), 1) + ' liters each minute. The small vessels have ' + v.s + ' percent of their normal radius. ' + (secret() ? 'The gauge is covered.' : 'The average pressure is ' + L.fix(P(), 0) + ' millimeters of mercury.'),
      tick(dt) { if (L.calm()) dt *= .5; t += dt; ph = (ph + dt * v.b / 60) % 1; const f = 1 - Math.exp(-dt * 6); S += (v.s - S) * f; needle += (P() - needle) * f; const go = Q() * dt * .0135 * (.55 + .9 * Math.exp(-ph * 3.4)); cells.forEach(c => { c[0] = (c[0] + go) % 1; c[3] += dt * .5; }); return true; },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, hs = Math.min(sm ? 82 : 118, h * .33), hx = sm ? hs * .56 + 6 : w * .16, yt = sm ? 36 : 40, yb = h - (sm ? 36 : 42), hy = (yt + yb) / 2 + 4, xb = w * (sm ? .74 : .72), dx = (w - xb - (sm ? 22 : 54)) / (LANES - 1), A = sm ? 21 : 28, z = S / 100, thin = (sm ? 7 : 9.5) * z * z, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0, hot = '#6f1220', cold = '#2d2868'; U.light(g, w, h, hx, hy, [190, 40, 60], .2);
        /* the muscle around the small vessels */
        const mx = xb - (sm ? 16 : 26), my = yt + (sm ? 24 : 32), mw = w - mx - 3, mh = yb - yt - 2 * (sm ? 24 : 32); D.box(g, mx, my, mw, mh, 16, D.fade(g, mx, 0, mx + mw, 0, ['#4a1d22', '#7a3236', '#4a1d22'])); g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip(); for (let i = 0; i < 9; i++) D.line(g, mx + mw * (i + .5) / 9, my + 5, mx + mw * (i + .5) / 9 + 4, my + mh - 5, 'rgba(255,190,170,.09)', 3); g.restore();
        const tube = (pts, r, c, edge) => { g.save(); g.lineJoin = g.lineCap = 'round'; [[edge, 2 * r + 5], [c, 2 * r]].forEach(([q, W]) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = q; g.lineWidth = W; g.stroke(); }); g.restore(); }, xr = xb + dx * (LANES - 1); tube([[hx + hs * .02, hy - hs * .3], [hx + hs * .02, yt], [xr + 3, yt]], A / 2, hot, '#ff8d8d'); tube([[xr + 3, yb], [hx + hs * .02, yb], [hx + hs * .02, hy + hs * .4]], A / 2, cold, '#aaa2e2');
        for (let i = 0; i < LANES; i++) { const x = xb + i * dx, c = D.fade(g, 0, yt, 0, yb, [hot, '#521c44', cold]); D.line(g, x, yt + A / 2 - 1, x, yb - A / 2 + 1, 'rgba(255,214,210,.75)', thin + 3.4); D.line(g, x, yt + A / 2 - 3, x, yb - A / 2 + 3, c, thin); }
        /* the blood cells on their way around */
        const up = hy - hs * .3 - yt, bed = yb - yt, down = yb - hy - hs * .4; cells.forEach(([u, j, o, a, e]) => { const xl = xb + j * dx, l1 = up, l2 = l1 + xl - hx, l3 = l2 + bed, l4 = l3 + xl - hx, all = l4 + down, k = [.3, .4, .3], q = u < k[0] ? u / k[0] * l2 : u < k[0] + k[1] ? l2 + (u - k[0]) / k[1] * bed : l3 + (u - k[0] - k[1]) / k[2] * (all - l3); let x, y, r = A * .36, al = 1; if (q < l1) { x = hx + hs * .02 + o * A * .26; y = hy - hs * .3 - q; } else if (q < l2) { x = hx + q - l1; y = yt + o * A * .26; } else if (q < l3) { x = xl; y = yt + q - l2; r = Math.min(A * .3, thin * .5 + 1.6); al = 1 - .35 * (q - l2) / bed; } else if (q < l4) { x = xl - q + l3; y = yb + o * A * .26; al = .65; } else { x = hx + hs * .02 + o * A * .26; y = yb - q + l4; al = .65; } U.cell(g, x, y, r, a, .4 + .6 * e, al); });
        heart(g, hx, hy, hs, sq);
        /* the gauge and the flow in the middle */
        const x0 = hx + hs * .58, gm = (x0 + mx) / 2, gx = sm ? gm : x0 + (mx - x0) * .3, fx = sm ? gm : x0 + (mx - x0) * .73, gr = Math.min(sm ? 38 : 64, h * (sm ? .15 : .19)), gy = sm ? yt + A + gr + 4 : (yt + yb) / 2 - 8, fy = sm ? gy + gr + 41 : gy, A0 = u => Math.PI * (.8 + 1.4 * u); g.beginPath(); g.arc(gx, gy, gr + 3, A0(.6), A0(1)); g.strokeStyle = '#ff6f63'; g.lineWidth = 4; g.stroke(); D.dial(g, gx, gy, gr, secret() ? 0 : lim(needle / 200, 0, 1), { ticks: 10, c: secret() ? '#0d0e17' : null }); D.text(g, secret() ? '?' : L.fix(P(), 0), gx, gy + gr * .52, { a: 'center', s: sm ? 20 : 27, b: 700, f: D.HEAD, c: P() > 120.4 && !secret() ? '#ff8f86' : '#fff' }); D.text(g, 'mmHg', gx, gy + gr + 13, { a: 'center', s: 13 });
        D.text(g, L.fix(Q(), 1), fx, fy, { a: 'center', s: sm ? 26 : 42, b: 700, f: D.HEAD, c: D.c.vel }); D.text(g, 'L each minute', fx, fy + (sm ? 21 : 32), { a: 'center', s: 13 }); D.text(g, v.s + '%', (xb + xr) / 2, (yt + yb) / 2, { a: 'center', s: sm ? 17 : 21, b: 700, f: D.HEAD, c: '#fff', halo: 'rgba(40,8,14,.9)' }); D.text(g, 'small vessels', (xb + xr) / 2, my + mh - (sm ? 10 : 13), { a: 'center', s: 12.5, b: 600, c: '#ffd9d2', halo: 'rgba(40,8,14,.9)' }); D.text(g, 'artery', gm, yt - A / 2 - 11, { a: 'center', s: 13, c: '#ffb3ae' }); D.text(g, 'vein (drawn blue)', gm, yb + A / 2 + 11, { a: 'center', s: 13, c: '#bfb8f2' });
      }
    };
  };

  /* ---------- the drops of an infusion ----------
     Every student gets an order: so many mL in so many hours. 20 drops make 1 mL. The clamp is a plain number from 0 to 100, so the drops have to be counted. */
  const ORDERS = [[1000, 3], [1000, 4], [1000, 5], [1000, 6], [1000, 8], [750, 3], [750, 4], [750, 5], [600, 3], [600, 4], [500, 3], [500, 4]], rateOf = c => 175 * (c / 100) ** 1.6, need = o => o[0] * 20 / (o[1] * 60);
  L.sims.drip = lab => {
    const v = lab.v, M = lab.memo, T = M.t, order = () => M.order || ORDERS[1], goal = () => need(order()); let ph = 0, fall = [], count = -1, clock = 0, last = null, ring = 0, loud = false, beep = 0; const tone = L.tone('sine');
    const says = (a, b) => Math.abs(a - b) <= .015 * b, advise = () => {
      const x = v.x, [ml, h] = order(); if (!(x > 0)) { lab.note(''); return; } const want = T.set ? goal() * 3 : goal(); if (T.child || says(x, want) || (T.calc && !T.set)) { lab.note(''); return; }
      lab.note(says(x, ml / h) ? 'That is mL each hour. Now go on: how many mL each minute, and how many drops?' : says(x, ml / h / 60) ? 'That is mL each minute. Each mL is ' + (T.set ? 60 : 20) + ' drops.' : says(x, want * 60) ? 'That is the number of drops in one hour. How many is that each minute?' : says(x, want / 60) ? 'That is the number of drops in one second. The question asks for a minute.' : T.set && says(x, goal() / 3) ? 'You divided by 3. Smaller drops mean more drops.' : T.set && says(x, goal()) ? 'That is with 20 drops for each mL. Now it is 60.' : 'Not yet. Find the drops for the whole bag, then divide by the minutes.', 'no');
    };
    return {
      controls: [
        { k: 'x', name: 'Your result, drops each minute', min: 0, max: 400, step: .1, jump: 1, def: 0, dec: 1, unit: '', typed: true },
        { k: 'c', name: 'Clamp', min: 0, max: 100, step: 1, def: 30, show: x => x + '% open' },
        { k: 'go', type: 'button', name: 'Count for 15 seconds', main: true, press() { if (!T.calc) { lab.note('First work out how many drops you need, and type it in.', 'no'); return; } count = 0; clock = 0; last = null; lab.note('Counting.'); } },
        { k: 'snd', type: 'button', name: 'Sound on', press() { loud = !loud; tone.off(); lab.ctl.snd.b.textContent = loud ? 'Sound off' : 'Sound on'; } }],
      start() { if (!M.order) { M.order = ORDERS[Math.floor(lab.rnd() * ORDERS.length)]; lab.save(); lab.drawTasks(); } }, close: () => tone.off(),
      change(k) { if (k === 'x') { M.old = null; advise(); } if (k === 'c') { if (count >= 0) lab.note(''); count = -1; last = null; } },
      meters: [{ name: 'Clock', val: () => L.fix(clock, 1) + '\u00a0s' }, { name: 'Drops counted', val: () => count < 0 ? (last == null ? '\u2013' : String(last)) : String(count) }],
      tasks: [
        { id: 'calc', get ask() { return 'The order says: <b>' + L.fix(order()[0], 0) + ' mL in ' + order()[1] + ' hours</b>. In this set, 20 drops make 1 mL. How many drops must fall each minute? Work it out and type it in.'; }, hint: () => 'How many drops are in the whole bag? How many minutes are ' + order()[1] + ' hours?', when: () => says(v.x, goal()), hold: .4, say: () => 'That makes ' + L.fix(goal(), 1) + ' drops each minute. ' + L.fix(order()[0], 0) + ' mL is ' + L.fix(order()[0] * 20, 0) + ' drops, and ' + order()[1] + ' hours is ' + order()[1] * 60 + ' minutes.' },
        { id: 'set', ask: 'Now set the clamp. Count the drops for 15 seconds, and change the clamp until the number is right.', hint: () => '15 seconds are a quarter of a minute. So about ' + L.fix(goal() / 4, 0) + ' drops should fall.', say: () => (M.got || Math.round(goal() / 4)) + ' drops in 15 seconds are ' + 4 * (M.got || Math.round(goal() / 4)) + ' each minute. The bag will be empty after about ' + order()[1] + ' hours.' },
        { id: 'child', ask: 'Sets for small children make much smaller drops: 60 of them are 1 mL. How many drops each minute would the same order need with such a set? (A small child would get far less liquid. This is only about counting.)', hint: 'Each drop holds only a third as much.', when: () => !!T.set && v.x !== M.old && says(v.x, goal() * 3), hold: .4, say: () => L.fix(goal() * 3, 0) + ' drops each minute, three times as many. The liquid is the same, only the drops are smaller.' }],
      height: w => w < 600 ? 310 : 340,
      describe: () => 'A drip chamber under an infusion bag. The order says ' + order()[0] + ' milliliters in ' + order()[1] + ' hours. The clamp is ' + v.c + ' percent open. ' + (count >= 0 ? count + ' drops so far, after ' + L.fix(clock, 0) + ' seconds.' : last == null ? '' : last + ' drops fell in 15 seconds.'),
      tick(dt) {
        const f = rateOf(v.c) / 60; ph += dt * f; ring = Math.max(0, ring - dt * 2.4); if (beep > 0 && (beep -= dt) <= 0) tone.off(); if (ph >= 1) { ph -= 1; fall.push(0); if (count >= 0) count++; if (loud) { tone.on(880, .5); beep = .035; } }
        fall = fall.map(q => q + dt).filter(q => { if (q < .24) return true; ring = 1; return false; });
        if (count >= 0) { clock += dt; if (clock >= 15) { clock = 15; last = count; count = -1; const a = 4 * last, ok = Math.abs(a - goal()) <= 4.6; lab.note(last + ' drops in 15 seconds, so ' + a + ' each minute. ' + (ok ? 'That fits the order.' : a < goal() ? 'You need ' + L.fix(goal(), 0) + '. Open the clamp a little more.' : 'You need ' + L.fix(goal(), 0) + '. Close the clamp a little.'), ok ? 'ok' : 'no'); if (ok && T.calc) { if (!T.set) M.old = v.x; M.got = last; lab.hit('set'); } } } return f > 0 || fall.length > 0 || ring > 0 || count >= 0;
      },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, cx = w * (sm ? .54 : .5), cw = sm ? 78 : 96, y0 = sm ? 46 : 44, y1 = h - (sm ? 70 : 70), pool = y1 - (y1 - y0) * .3, nz = y0 + 24, BL = ['rgba(150,214,250,.85)', 'rgba(60,140,200,.85)']; U.light(g, w, h, cx, h * .45, [90, 140, 210], .26);
        /* tube from the bag, chamber, liquid in it */
        D.box(g, cx - 8, -4, 16, y0 + 6, 2, 'rgba(120,196,240,.45)', 'rgba(214,228,255,.75)', 1.6); D.box(g, cx - cw / 2, y0, cw, y1 - y0, 18, 'rgba(150,190,240,.08)', 'rgba(214,228,255,.85)', 2.4); g.save(); g.beginPath(); if (g.roundRect) g.roundRect(cx - cw / 2 + 2, y0 + 2, cw - 4, y1 - y0 - 4, 16); else g.rect(cx - cw / 2 + 2, y0 + 2, cw - 4, y1 - y0 - 4); g.clip(); g.fillStyle = D.fade(g, 0, pool, 0, y1, BL); g.fillRect(cx - cw / 2, pool, cw, y1 - pool); g.beginPath(); g.ellipse(cx, pool, cw / 2 - 2, 6, 0, 0, TAU); g.fillStyle = 'rgba(200,236,255,.75)'; g.fill(); if (ring > 0) { g.beginPath(); g.ellipse(cx, pool, 6 + (1 - ring) * cw * .38, 1.5 + (1 - ring) * 4, 0, 0, TAU); g.strokeStyle = 'rgba(255,255,255,' + ring + ')'; g.lineWidth = 2; g.stroke(); } g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(cx - cw * .38, y0, cw * .1, y1 - y0); g.restore();
        D.box(g, cx - 5, y0 - 2, 10, nz - y0 + 2, 1, '#c9d2ea'); const dr = (x, y, r, k) => { g.beginPath(); g.moveTo(x, y - r * (1 + k)); g.bezierCurveTo(x + r * .55, y - r * .7, x + r, y - r * .25, x + r, y + r * .1); g.arc(x, y + r * .1, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * .25, x - r * .55, y - r * .7, x, y - r * (1 + k)); g.closePath(); const f = g.createRadialGradient(x - r * .35, y - r * .2, r * .1, x, y, r * 1.2); f.addColorStop(0, '#fff'); f.addColorStop(.4, '#a9dcfa'); f.addColorStop(1, '#3f94cf'); g.fillStyle = f; g.fill(); }; const R = sm ? 7.5 : 9; if (rateOf(v.c) > 0) dr(cx, nz + R * .5 + 3 * ph, R * (.35 + .65 * Math.sqrt(lim(ph, 0, 1))), .5); fall.forEach(q => dr(cx, nz + R + (pool - nz - R) * (q / .24) ** 2, R, .9));
        /* the tube below with its roller clamp */
        D.line(g, cx, y1, cx, h + 4, 'rgba(214,228,255,.75)', 9); D.line(g, cx, y1, cx, h + 4, '#5da9d8', 5.4); const ky = y1 + 17, kh = Math.min(42, h - y1 - 24); D.box(g, cx - 15, ky - 4, 30, kh + 8, 5, 'rgba(210,220,245,.28)', 'rgba(225,234,255,.8)', 1.6); D.dot(g, cx, ky + 7 + (kh - 14) * (1 - v.c / 100), 9, '#4d8df0'); D.ring(g, cx, ky + 7 + (kh - 14) * (1 - v.c / 100), 9, '#dbe6ff', 1.6); D.text(g, 'clamp', cx + 24, ky + kh / 2, { s: 13 });
        /* the order, and the clock with the count */
        const ox = sm ? 8 : w * .5 - cw / 2 - 200, oy = sm ? 10 : 58, ow = sm ? cx - cw / 2 - 18 : 168, [ml, hr] = order(), li = [['order', D.c.soft, 13, 500], [L.fix(ml, 0) + ' mL', '#fff', sm ? 17 : 20, 700], ['in ' + hr + ' hours', '#fff', sm ? 17 : 20, 700], [sm ? '20 drops' : '20 drops = 1 mL', D.c.gold, 13.5, 600]].concat(sm ? [['= 1 mL', D.c.gold, 13.5, 600]] : []); D.box(g, ox, oy, ow, sm ? 112 : 104, 8, 'rgba(236,240,255,.08)', 'rgba(220,228,255,.4)', 1.2); let yy = oy + 16; li.forEach(([s, c, z, b]) => { D.text(g, s, ox + 10, yy, { s: z, b, c, max: ow - 16 }); yy += z + (sm ? 6 : 7); });
        const tx = sm ? w - 48 : cx + cw / 2 + 110, ty = sm ? 66 : 108, tr = sm ? 36 : 50, on = count >= 0, frac = on || last != null ? clock / 15 : 0; D.dot(g, tx, ty, tr, '#0d1120'); D.ring(g, tx, ty, tr, 'rgba(200,214,250,.45)', 5); if (frac > 0) { g.beginPath(); g.arc(tx, ty, tr, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(.9999, frac)); g.strokeStyle = D.c.gold; g.lineWidth = 5; g.stroke(); } D.text(g, on ? String(count) : last != null ? String(last) : '15 s', tx, ty - (on || last != null ? 4 : 0), { a: 'center', s: on || last != null ? (sm ? 26 : 34) : (sm ? 18 : 22), b: 700, f: D.HEAD, c: '#fff' }); if (on || last != null) D.text(g, 'drops', tx, ty + (sm ? 16 : 22), { a: 'center', s: 12.5 }); if (last != null) D.text(g, '\u00d7 4 = ' + 4 * last, tx, ty + tr + 17, { a: 'center', s: 14.5, b: 700, c: D.c.gold });
      }
    };
  };

  L.stop({
    id: 'finale', title: 'Run a heart', why: 'You know how pressure, friction and narrow vessels work together. Now you are in charge of a human heart.', min: 35, last: true,
    gist: 'You can now explain how a body moves its liquids: what holds them together, what pushes them, what slows them down, and what spreads by itself.',
    blocks: [
      { t: 'lab', sim: 'heart', title: 'A heart in your hands', nav: 'The heart', intro: 'The heart pumps blood through a large artery into the small vessels, and it comes back through a vein. You set how often it beats, how much blood it moves with each beat, and how wide the small vessels are. The gauge shows the average pressure in the artery. (A simple model: all small vessels are equal, and the lungs are left out.)' },

      { t: 'text', title: 'Three rules for one heart', body: [
        '<p>Everything that you just did follows from three short rules:</p>',
        '<div class="eq">flow = beats per minute \u00d7 blood per beat</div><div class="eq">pressure = flow \u00d7 resistance <small>The same as *Q* = \u0394*P*/*R*, solved for the pressure. The resistance goes with 1/*r*^{4} of the small vessels.</small></div><div class="eq">power = pressure \u00d7 flow <small>In pascals and m^{3}/s. This is how much energy the heart gives to the blood in each second.</small></div>',
        '<p>When you run, your heart pumps three times as much blood or more. If the vessels stayed as they are, the pressure would be three times as high. They open instead, so it rises only a little.</p><p>When the small vessels stay narrow for years, the heart has to press harder with every single beat. That is one reason why doctors take high blood pressure seriously.</p>'] },

      { t: 'faded', title: 'The power of your heart', ask: 'A heart at rest pumps 5.0 L each minute at an average pressure of 93 mmHg. How much power does it deliver?', lines: [
        { line: 'The pressure in pascals (1\u00a0mmHg = 133 Pa):', ans: 12369, unit: 'Pa', traps: [[.699, 'You divided. One mmHg is 133 Pa, so multiply.']], hint: 'Multiply by 133.', steps: ['93 \u00d7 133 = 12,369 Pa'] },
        { line: 'The flow in m^{3} per second (1 L = 0.001 m^{3}):', ans: 5e-3 / 60, unit: 'm^{3}/s', sci: true, traps: [[5e-3, 'That is for one minute. One minute has 60 s.'], [5 / 60, 'That is in liters per second. 1 L is 0.001 m^{3}.'], [.3, 'You multiplied by 60. In one second less blood flows than in one minute.']], hint: '5.0 L is 0.0050 m^{3}. Divide by 60 s.', steps: ['5.0 L = 0.0050 m^{3}', '0.0050 / 60 = 8.33 \u00d7 10^{\u22125} m^{3}/s'] },
        { line: 'The power:', ans: 12369 * 5e-3 / 60, unit: 'W', traps: [[12369 / (5e-3 / 60), 'You divided. Power is pressure times flow.'], [12369 * 5e-3, 'You used the flow of one minute. Take the flow of one second.']], hint: 'Multiply the pressure by the flow.', steps: ['12,369 \u00d7 (8.33 \u00d7 10^{\u22125}) = 1.03 W'], say: 'Right, about 1 watt. In one day that adds up to 89,000 J. That is enough to lift a small car of 900 kg ten meters high.' }] },

      { t: 'lab', sim: 'drip', title: 'Drop by drop', nav: 'The infusion', intro: 'A nurse has to set an infusion by hand. The order says how much liquid should run in, and in how many hours. Your numbers are your own. Calculate first, then set the clamp. (This is an exercise. In many hospitals a second person checks the numbers, and often a pump does the work.)' },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is this lesson in five sentences.', items: [
        ['A liquid sticks to the wall of its tube.', 'stop 1'],
        ['So the layer at the wall stands still, and every layer rubs on the next one.', 'stop 3'],
        ['Because of this friction it takes pressure to push the liquid through, and far more in a narrow tube.', 'stop 4'],
        ['So when the small vessels of the body get narrower, the heart has to press harder.', 'the heart'],
        ['A cuff at the height of the heart shows how hard it presses.', 'stop 2']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['skin', 'cuff', 'honey', 'artery', 'swirl', 'spread']) },

      { t: 'tell', ask: 'A friend says: \u201cWhen I run, my heart pumps three times as much blood. So my blood pressure must be three times as high.\u201d Explain why that does not happen.', model: 'The pressure depends on two things: the flow and the resistance of the vessels. When you run, the flow gets three times as large. But at the same time the small vessels in the muscles open. The resistance goes with 1 over the fourth power of their radius, so about a quarter more radius is enough to cut it to less than half. That is why the pressure rises only a little.', points: ['Pressure is flow times resistance.', 'During a run the small vessels in the muscles open.', 'Because of the fourth power, a little more radius lowers the resistance a lot.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
