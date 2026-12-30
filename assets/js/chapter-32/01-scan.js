/* Stop 1. Pictures with rays that come out of the body: a gamma camera and a tracer for bones, then a PET scanner with its pairs of photons. OpenStax 32.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c32, F = L.frac, TAU = D.TAU, lim = U.lim;

  /* ---------- the skeleton, as the camera sees it ----------
     Each part: a line through points (u, v) in body heights, how much it is blurred, and how much of the tracer it collects. Parts of the second list are there on both sides. */
  const MID = [[[[.125, 0], [.175, 0]], .007, 2.4], [[[.175, 0], [.36, 0]], .0075, 8.5], [[[.36, 0], [.47, 0]], .0105, 8], [[[.205, 0], [.3, 0]], .007, 2], [[[.104, -.014], [.104, .014]], .009, 2], [[[.47, 0], [.505, 0]], .011, 3]];
  const SIDE = [[[[.178, .012], [.183, .1]], .0045, 1.3], [[[.193, .108], [.2, .112]], .01, 2.4], [[[.2, .08], [.255, .066]], .008, 1.3], [[[.205, .114], [.36, .146]], .0045, 2], [[[.363, .147], [.37, .149]], .007, .9], [[[.375, .15], [.495, .166]], .0055, 1.6], [[[.5, .167], [.51, .169]], .007, .7], [[[.51, .169], [.555, .176]], .0075, .8],
    [[[.468, .022], [.452, .055], [.468, .084], [.5, .08], [.522, .062]], .008, 4.6], [[[.475, .022], [.495, .02]], .006, 1.6], [[[.525, .07], [.53, .066]], .01, 1.6], [[[.538, .012], [.548, .03]], .006, .9], [[[.53, .074], [.548, .078], [.72, .058]], .006, 3.2], [[[.735, .056], [.745, .056]], .0105, 2], [[[.755, .054], [.925, .055]], .0055, 2.4], [[[.93, .056], [.94, .058]], .008, 1.2], [[[.945, .06], [.972, .076]], .007, 1.2], [[[.398, .044], [.404, .045]], .01, 1.2]]
    .concat(Array.from({ length: 9 }, (_, i) => { const u = .212 + .0165 * i, s = .066 + .0034 * i; return [[[u, .012], [u + .005, s * .62], [u + .02, s], [u + .037, s * .93]], .0036, .72]; }));
  /* one long list of short straight pieces: [u1, v1, u2, v2, blur, sum of the weights up to here] */
  const PIECES = (() => { const r = []; let sum = 0; const add = (p, b, w, s) => { const n = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) + 1e-6), all = n.reduce((a, x) => a + x, 0); n.forEach((l, i) => { sum += w * l / all; r.push([p[i][0], s * p[i][1], p[i + 1][0], s * p[i + 1][1], b, sum]); }); }; MID.forEach(q => add(...q, 1)); SIDE.forEach(q => { add(...q, 1); add(...q, -1); }); return r; })(), ALL = PIECES[PIECES.length - 1][5], SKULL = 8, HOT = 7;
  /* where the healing fracture can be */
  const SITE = [['the upper arm', .29, .1316], ['the forearm', .44, .1587], ['a rib', .314, .0862], ['the thigh bone', .64, .0673], ['the shin bone', .84, .0545], ['the foot', .96, .0688], ['the collarbone', .181, .062]], BLADDER = [.517, 0];

  /* ---------- the tracer in the body ----------
     A rough model, times in hours. The tracer leaves the blood, half of it goes into the bones, and the rest leaves the body through the bladder. */
  const HALF = { m: .1, h: U.TC, y: 5 * 8766 }, soft = t => Math.exp(-t / .9), bone = t => .5 * (1 - Math.exp(-t / 1.1)), bag = t => .06 * (1 - Math.exp(-t / 1.1)), MANY = 18000;
  const dot = (t, site, r) => {
    const a = soft(t), b = bone(t), c = bag(t), z = r() * (a + b + c), n = s => L.gauss(r) * s;
    if (z < c) return [BLADDER[0] + n(.011), BLADDER[1] + n(.013)];
    if (z < c + b) { let q = r() * (ALL + SKULL + HOT); if (q < HOT) return [site[0] + n(.0075), site[1] + n(.0065)]; q -= HOT; if (q < SKULL) { const f = r() * TAU, k = r() < .3 ? Math.sqrt(r()) : 1; return [.062 + .052 * k * Math.cos(f) + n(.005), .038 * k * Math.sin(f) + n(.005)]; } q -= SKULL; let lo = 0, hi = PIECES.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (PIECES[m][5] < q) lo = m + 1; else hi = m; } const p = PIECES[lo], x = r(); return [p[0] + (p[2] - p[0]) * x + n(p[4]), p[1] + (p[3] - p[1]) * x + n(p[4])]; }
    return r() < .1 ? [.27 + n(.028), .012 + n(.024)] : U.inBody(r); /* in the blood: everywhere, and a little more in the heart */
  };

  L.sims.camera = lab => {
    const v = lab.v, M = lab.memo, sheet = U.sheet(), T = () => HALF[v.q]; let state = 'idle', clock = 0, pos = 0, dots = [], shown = 0, drawn = 0, geo = null, clear = false, t0 = 0;
    const site = () => { const [n, s] = M.site || [4, 1]; return [SITE[n][1], s * SITE[n][2]]; }, act = t => U.left(t, T());
    const wipe = () => { state = 'idle'; clock = 0; dots = []; shown = drawn = 0; clear = false; sheet.clear(); };
    const take = () => { wipe(); state = v.t > 0 ? 'wait' : 'scan'; pos = 0; t0 = v.t; const n = Math.round(MANY * act(t0) * (soft(t0) + bone(t0) + bag(t0))), s = site(); dots = Array.from({ length: n }, () => dot(t0, s, lab.rnd)).sort((a, b) => a[0] - b[0]); lab.note(''); };
    const done = () => {
      state = 'done'; const n = dots.length, haze = soft(t0) / (soft(t0) + bone(t0) + bag(t0)) > .25, few = n < .21 * MANY; clear = !haze && !few; shown = n;
      const says = clear ? ['Clear. Now you can see single bones.', 'ok'] : n < 12 ? ['Dark. ' + (n ? 'Almost no' : 'No') + ' gamma rays came out of the patient.', 'no'] : haze ? ['The whole body glows. The tracer is still in the blood, and the bones have not collected it yet.', 'no'] : ['Only ' + L.fix(n, 0) + ' dots. That is too few for a clear picture. Too much of the tracer has already decayed.', 'no'];
      if (v.q === 'h' && clear) { M.clear = M.clear || t0; lab.hit('clear'); } if (v.q === 'm') { if (t0 >= 3) { M.short = M.short || t0; lab.hit('short'); } else if (n >= 12) says[0] = 'There are gamma rays, but the tracer is still in the blood. The bones need a few hours.'; } if (v.q === 'y' && clear) lab.hit('long'); lab.note(...says);
    };
    const mark = () => {
      if (state !== 'done' || !clear) return lab.note('First you need a clear picture, one in which single bones show.', 'no'); const [a, b] = site(), u = v.ru / 100, y = v.rv / 100;
      if (Math.hypot(u - a, y - b) <= .031) { lab.note('Yes. This is the place.', 'ok'); lab.hit('spot'); return; }
      lab.note(Math.hypot(u - BLADDER[0], y) < .035 ? 'This is the bladder. The body gets rid of the rest of the tracer there. Look for a bone.' : Math.hypot(u - a, y + b) < .035 ? 'Right bone, wrong side. Compare the two sides: one is brighter.' : 'Not there. Compare the two sides of the body. One place is brighter than its partner on the other side.', 'no');
    };
    return {
      controls: [
        { k: 'q', type: 'pick', name: 'Half-life of the tracer', def: 'h', options: [['m', '6 minutes'], ['h', '6 hours'], ['y', '5 years']] },
        { k: 't', name: 'Wait before the picture', min: 0, max: 24, step: .5, def: 0, unit: 'h', dec: 1 },
        { k: 'ru', name: 'Ring: from head to feet', min: 0, max: 100, step: .5, jump: 1, def: 20, show: x => L.fix(x, 1) + '%' },
        { k: 'rv', name: 'Ring: up or down', min: -20, max: 20, step: .5, def: -17, show: x => x ? L.fix(Math.abs(x), 1) + '% ' + (x < 0 ? 'up' : 'down') : 'middle' },
        { k: 'go', type: 'button', name: 'Take the picture', main: true, press: take },
        { k: 'here', type: 'button', name: 'This is the place', press: mark }],
      start() { if (!M.site) { M.site = [Math.floor(lab.rnd() * SITE.length), lab.rnd() < .5 ? -1 : 1]; lab.save(); } },
      change(k) { if (k === 'q' || k === 't') { if (state !== 'idle') lab.note(''); wipe(); } },
      meters: [{ name: 'Time', val: () => L.fix(state === 'idle' ? v.t : clock, 1) + '\u00a0h' }, { name: 'Still active', val: () => { const a = 100 * act(state === 'idle' ? v.t : clock); return a < .1 ? 'below 0.1%' : L.fix(a, a < 10 ? 1 : 0) + '%'; } }, { name: 'Dots', val: () => L.fix(shown, 0) }],
      tasks: [
        { id: 'clear', ask: 'Take the tracer with a half-life of 6 hours. How long do you have to wait until single bones show in the picture?', hint: 'Without waiting, the tracer is still in the blood. But if you wait for a whole day, most of it has decayed. Try something in between.', say: () => 'After ' + L.fix(M.clear || 3, 1) + ' hours the bones show. They have collected the tracer, and enough of it is still active.' },
        { id: 'spot', ask: 'One bone was broken and is healing. A bone that is being built up collects more of the tracer than the others. Put the ring on this place.', hint: 'Take a clear picture first. Then compare the left and the right side of the body, bone by bone.', say: () => 'It is in ' + SITE[(M.site || [4])[0]][0] + '. An X-ray picture shows what a bone looks like. This picture shows that it is busy.' },
        { id: 'short', ask: 'Now take the tracer with a half-life of 6 minutes, and wait for 3 hours. What does the camera see?', say: () => 'The camera sees nothing at all. In ' + L.fix(M.short || 3, 1) + ' hours, ' + L.fix((M.short || 3) * 10, 0) + ' half-lives have passed, and each one takes half of what is left.' },
        { id: 'long', ask: 'And the one with a half-life of 5 years? Get a clear picture again. Then look at the curve below it.', say: 'The picture is fine, but the curve stays up. The tracer in the bones would go on sending out rays for years after the picture.' }],
      height: w => w < 600 ? 330 : 390,
      describe: () => 'A person lies on a table under a gamma camera. ' + (state === 'done' ? 'The picture was taken ' + L.fix(t0, 1) + ' hours after the injection. It has ' + dots.length + ' dots. ' + (clear ? 'Single bones can be seen, and one place is brighter than its partner on the other side.' : dots.length < 12 ? 'It is dark.' : 'Single bones cannot be seen.') : 'There is no picture yet.') + ' A curve shows how the activity falls in 24 hours.',
      tick(dt) { if (state === 'wait') { clock = Math.min(t0, clock + dt * t0 / 1.3); if (clock >= t0) { state = 'scan'; pos = 0; } } else if (state === 'scan') { clock = t0; pos += dt / 2.8; while (shown < dots.length && dots[shown][0] < pos * 1.12 - .06) shown++; if (pos >= 1) done(); } return state === 'wait' || state === 'scan'; },
      spot: () => geo, /* for the tests */
      grab: (x, y, w, h, r) => geo && Math.hypot(x - geo.X(v.ru / 100), y - geo.Y(v.rv / 100)) < geo.r + r * .7 ? 'ring' : null,
      drag: (q, x, y) => { const s = z => Math.round(z * 2) / 2, a = lim(s((x - geo.x0) / geo.k * 100), 0, 100), b = lim(s((y - geo.yc) / geo.k * 100), -20, 20); if (a !== v.ru) lab.set('ru', a, true); if (b !== v.rv) lab.set('rv', b, true); },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, k = Math.min(w - (sm ? 14 : 44), (h - 134) / .39), x0 = (w - k) / 2, top = 24, yc = top + k * .195, X = u => x0 + u * k, Y = y => yc + y * k, now = state === 'idle' ? 0 : clock, a = act(now), r = Math.max(10, .034 * k); geo = { x0, yc, k, X, Y, r }; U.room(g, w, h, w / 2, yc, [70, 100, 190], .2);
        /* the table and the person */
        D.box(g, x0 - 4, yc - k * .2, k + 8, k * .4, 14, 'rgba(120,140,200,.07)', 'rgba(170,190,240,.16)', 1); g.drawImage(U.body(k, '#5a678f', '#161d33'), x0, yc - k * U.WIDE / 2, k, k * U.WIDE);
        const haze = state === 'done' || state === 'scan' ? 0 : state === 'idle' ? .55 : (soft(now) + bone(now)) * Math.min(1, a) * .55; if (haze > .01) { g.save(); g.globalAlpha = haze; g.drawImage(U.body(k, '#7ec4ff', '#3f86d8'), x0, yc - k * U.WIDE / 2, k, k * U.WIDE); g.restore(); }
        /* the dots, kept on their own sheet */
        if (sheet.fit(k, k * U.WIDE)) drawn = 0; const p = sheet.g, s = Math.max(.72, k / 600); if (drawn < shown) { p.globalCompositeOperation = 'lighter'; p.fillStyle = 'rgba(74,140,255,.5)'; for (; drawn < shown; drawn++) { const q = dots[drawn]; p.beginPath(); p.arc(q[0] * k, k * U.WIDE / 2 + q[1] * k, dots.length < 700 ? s * 1.5 : s, 0, TAU); p.fill(); } } if (shown) g.drawImage(sheet.cv, x0, yc - k * U.WIDE / 2, k, k * U.WIDE);
        /* the camera on its way */
        if (state === 'scan') { const cx = X(lim(pos * 1.12 - .06, 0, 1)), cw = Math.max(26, k * .075); D.box(g, cx - cw / 2, yc - k * .195, cw, k * .39, 7, 'rgba(150,185,255,.13)', 'rgba(200,220,255,.75)', 1.6); D.line(g, cx, yc - k * .185, cx, yc + k * .185, 'rgba(160,220,255,.85)', 1.6); U.word(g, 'camera', cx, 12, w, { a: 'center', s: 13, b: 600, c: '#fff' }); } else D.text(g, state === 'done' ? (sm ? 'one dot: about 50 gamma rays' : 'one dot stands for about 50 gamma rays') : state === 'wait' ? 'waiting' : 'the tracer has just been injected', w / 2, 12, { a: 'center', s: 13, c: '#c9d3f2' });
        const mx = X(v.ru / 100), my = Y(v.rv / 100); D.ring(g, mx, my, r + 1.5, 'rgba(0,0,0,.7)', 5); D.ring(g, mx, my, r, D.c.gold, 2.4); [0, 1, 2, 3].forEach(i => { const f = i * TAU / 4; D.line(g, mx + Math.cos(f) * (r - 3), my + Math.sin(f) * (r - 3), mx + Math.cos(f) * (r + 5), my + Math.sin(f) * (r + 5), D.c.gold, 2.4); });
        /* how the activity falls in one day */
        const gy = yc + k * .2 + 30, gh = h - gy - 34, gx = sm ? 44 : x0 + 40, gw = w - gx - (sm ? 16 : x0 + 6), A = D.axes(g, { x: gx, y: gy, w: gw, h: gh, xr: [0, 24], yr: [0, 100], xt: [0, 6, 12, 18, 24], yt: [0, 50, 100], fy: z => z + '%', fx: z => z === 24 ? '24 h' : String(z), yl: 'still active', yo: sm ? 38 : 40, s: 12.5 }), pts = []; for (let i = 0; i <= 160; i++) { const t = 24 * (i / 160) ** 2; pts.push([A.X(t), A.Y(100 * act(t))]); }
        g.save(); g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineTo(A.X(24), A.Y(0)); g.lineTo(A.X(0), A.Y(0)); g.closePath(); g.fillStyle = 'rgba(111,227,255,.12)'; g.fill(); g.restore(); D.path(g, pts, D.c.beam, 2.6); const m = A.X(state === 'idle' ? v.t : clock); D.line(g, m, gy - 4, m, gy + gh, D.c.gold, 1.5, [4, 3]); D.dot(g, m, A.Y(100 * act(state === 'idle' ? v.t : clock)), 4.5, D.c.gold);
      }
    };
  };

  /* ---------- the PET scanner ---------- a ring of detectors around a head, seen from above. Lengths in cm. */
  const RING = 20, HEAD = [7.6, 9.6], ONE = [[-3.4, 2.6], [3.6, -3.2], [2.8, 4.2], [-3, -4.2], [4.2, .8], [-4.4, -.8]], TWO = [[[-3.8, -3.4], [3.6, 3.4]], [[3.8, -3.6], [-3.4, 3.6]], [[-3.6, 4], [3.8, -2.2]], [[4, 2.8], [-3.6, -3.8]]];
  L.sims.pet = lab => {
    const v = lab.v, M = lab.memo, sheet = U.sheet(), sum = U.sheet(); let queue = 0, wait = 0, fly = [], lines = [], lit = [], drawn = 0, geo = null, seen = 0, pairs = 0, alone = false;
    const two = () => v.p === 'two', set = () => M.set || [0, 0, 1], spots = () => two() ? TWO[set()[1]] : [ONE[set()[0]]], strong = () => set()[2], half = () => v.d === 'half', found = () => two() ? lab.memo.t.two : lab.memo.t.cross;
    const wipe = () => { queue = 0; fly = []; lines = []; lit = []; drawn = seen = pairs = 0; sheet.clear(); sum.clear(); };
    const born = slow => { const s = spots(), p = s.length < 2 ? s[0] : s[lab.rnd() < .75 ? strong() : 1 - strong()], a = lab.rnd() * TAU, hit = f => { const c = Math.cos(f), d = Math.sin(f), b = p[0] * c + p[1] * d; return -b + Math.sqrt(b * b - p[0] * p[0] - p[1] * p[1] + RING * RING); }; fly.push({ p, a, n: [hit(a), hit(a + Math.PI)], t: 0, v: slow ? 24 : 70 }); };
    const landed = q => { const e = q.n.map((n, i) => [q.p[0] + Math.cos(q.a + i * Math.PI) * n, q.p[1] + Math.sin(q.a + i * Math.PI) * n]), ok = e.map(z => !half() || z[1] < 0); seen++; if (ok[0] && ok[1]) { lines.push([...e[0], ...e[1]]); pairs++; } if (!half()) { if (q.v < 30) lab.hit('one'); } else if (seen === 20) { if (M.half == null) M.half = pairs; lab.hit('half'); lab.note(pairs + ' of 20 pairs were caught.'); } };
    const mark = () => {
      const s = spots(), n = s.map(p => Math.hypot(p[0] - v.x, p[1] - v.y)), i = n[0] <= (n[1] == null ? 99 : n[1]) ? 0 : 1; if (half()) return lab.note('First put the whole ring back.', 'no'); if (lines.length < (two() ? 40 : 10)) return lab.note('Only ' + lines.length + (lines.length === 1 ? ' line' : ' lines') + ' so far. Collect at least ' + (two() ? 40 : 10) + ' first.', 'no');
      if (n[i] > 1.3) return lab.note('Not there. Look for the place where most of the lines cross.', 'no'); if (two() && i !== strong()) return lab.note('This is one of the two. But more lines cross in the other one.', 'no'); lab.note(two() ? 'Yes. About three out of four lines cross here.' : 'Yes. All lines cross here.', 'ok'); lab.hit(two() ? 'two' : 'cross');
    };
    return {
      controls: [
        { k: 'p', type: 'pick', name: 'Patient', def: 'one', options: [['one', 'One spot'], ['two', 'Two spots']] },
        { k: 'd', type: 'pick', name: 'Detectors', def: 'full', options: [['full', 'Whole ring'], ['half', 'Upper half only']] },
        { k: 'x', name: 'Marker: left or right', min: -9, max: 9, step: .2, def: 0, show: x => x ? L.fix(Math.abs(x), 1) + '\u00a0cm ' + (x < 0 ? 'left' : 'right') : 'middle' },
        { k: 'y', name: 'Marker: front or back', min: -10, max: 10, step: .2, def: 0, show: x => x ? L.fix(Math.abs(x), 1) + '\u00a0cm ' + (x < 0 ? 'front' : 'back') : 'middle' },
        { k: 'go', type: 'button', name: 'One decay', main: true, press: () => { queue = 1; alone = true; lab.note(''); } },
        { k: 'many', type: 'button', name: '20 decays', press: () => { queue = Math.min(60, queue + 20); alone = false; if (half()) { fly = []; seen = pairs = 0; queue = 20; } lab.note(''); } },
        { k: 'here', type: 'button', name: 'This is the place', press: mark }],
      start() { if (!M.set) { M.set = [Math.floor(lab.rnd() * ONE.length), Math.floor(lab.rnd() * TWO.length), lab.rnd() < .5 ? 0 : 1]; lab.save(); } },
      change(k) { if (k === 'p' || k === 'd') { wipe(); lab.note(''); } },
      meters: [{ name: 'Decays', val: () => String(seen) }, { name: 'Pairs caught', val: () => String(pairs) }],
      tasks: [
        { id: 'one', ask: 'Let one decay happen. How do the two photons fly?', say: 'In exactly opposite directions. Two detectors light up at almost the same moment, and the decay was somewhere on the line between them.' },
        { id: 'cross', ask: 'One line alone does not tell the place. Collect at least ten lines, and put the marker where the tracer sits.', hint: 'Press \u201c20 decays\u201d. All lines have one point in common.', say: 'All lines cross in one point. There the tracer has collected, and the scanner found it without looking inside.' },
        { id: 'two', ask: 'The second patient has two spots. Which one takes up more of the tracer? Put the marker on it.', hint: 'Collect 40 lines or more. Both spots are crossings. Which one is brighter?', say: 'The brighter spot takes up more. More lines cross there, because more of the tracer decays there. So a PET scan shows how much each place takes up.' },
        { id: 'half', ask: 'Do you really need the whole ring? Take away the lower half of the detectors, and let 20 decays happen. How many pairs do you catch? Guess before you try.', say: () => (M.half ? 'Only ' + M.half : 'Not one') + ' of the 20 pairs, not half of them. The photons fly in opposite directions, so one of the two almost always leaves through the open side.' }],
      height: w => w < 600 ? 350 : 390,
      describe: () => 'A ring of detectors around a head, seen from above. ' + (half() ? 'The lower half of the ring is missing. ' : '') + seen + ' decays so far, ' + lines.length + ' lines. ' + (lines.length > 9 ? (two() ? 'The lines cross in two places, and one is brighter.' : 'All lines cross in one point.') : ''),
      tick(dt) { wait -= dt; if (queue > 0 && wait <= 0) { queue--; born(alone); wait = .1; } fly = fly.filter(q => { q.t += dt; const m = Math.max(...q.n); if (!q.a1 && q.t * q.v >= Math.min(...q.n)) { q.a1 = 1; const i = q.n[0] <= q.n[1] ? 0 : 1; lit.push([q.a + i * Math.PI, 1, q.p, q.n[i]]); } if (q.t * q.v < m) return true; const i = q.n[0] > q.n[1] ? 0 : 1; lit.push([q.a + i * Math.PI, 1, q.p, q.n[i]]); landed(q); return false; }); lit = lit.filter(q => (q[1] -= dt * (alone ? .9 : 2.4)) > 0); return queue > 0 || fly.length > 0 || lit.length > 0; },
      spot: () => geo,
      grab: (x, y, w, h, r) => geo && Math.hypot(x - geo.X(v.x), y - geo.Y(v.y)) < 14 + r * .8 ? 'mark' : null,
      drag: (q, x, y) => { const s = z => Math.round(z * 5) / 5, a = lim(s((x - geo.cx) / geo.k), -9, 9), b = lim(s((y - geo.cy) / geo.k), -10, 10); if (a !== v.x) lab.set('x', a, true); if (b !== v.y) lab.set('y', b, true); },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, R = Math.min(h / 2 - 17, w * (sm ? .46 : .3)), k = R / (RING + 1.6), cx = sm ? w / 2 : Math.max(R + 26, w * .29), cy = h / 2 + 5, X = x => cx + x * k, Y = y => cy + y * k; geo = { cx, cy, k, X, Y }; U.room(g, w, h, cx, cy, [80, 90, 190], .2);
        /* the head: nose at the top, ears, the two halves of the brain */
        const head = (X, Y, k, a) => { g.save(); g.globalAlpha = a; g.fillStyle = '#1a2138'; g.strokeStyle = '#7684b4'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(-1.1), Y(-HEAD[1] * .97)); g.lineTo(X(0), Y(-HEAD[1] - 1.5)); g.lineTo(X(1.1), Y(-HEAD[1] * .97)); g.fill(); g.stroke(); [-1, 1].forEach(s => U.oval(g, X(s * (HEAD[0] + .1)), Y(.4), .75 * k, 1.7 * k, '#1a2138', '#7684b4', 1.4)); U.oval(g, X(0), Y(0), HEAD[0] * k, HEAD[1] * k, '#1a2138', '#7684b4', 1.6); U.oval(g, X(0), Y(.2), HEAD[0] * .84 * k, HEAD[1] * .84 * k, '#222b48', 'rgba(150,165,215,.35)', 1); D.line(g, X(0), Y(-HEAD[1] * .8), X(0), Y(HEAD[1] * .84), 'rgba(150,165,215,.3)', 1.2); g.restore(); }; head(X, Y, k, 1);
        /* the lines of all pairs, on their own sheet; the second sheet adds them up as broad soft stripes */
        const S = 2 * R + 6, big = sheet.fit(S, S), rs = sm ? 0 : Math.min(h * .33, (w - cx - R - 40) / 2), soft = rs > 40 && sum.fit(2 * rs, 2 * rs); if (big || soft) { sheet.clear(); sum.clear(); drawn = 0; } for (; drawn < lines.length; drawn++) { const q = lines[drawn], one = (p, m, c, n) => { p.globalCompositeOperation = 'lighter'; p.beginPath(); p.moveTo(m(q[0]), m(q[1])); p.lineTo(m(q[2]), m(q[3])); p.strokeStyle = c; p.lineWidth = n; p.stroke(); }; one(sheet.g, z => S / 2 + z * k, 'rgba(111,227,255,.34)', 1.3); if (rs > 40) { const m = z => rs + z * rs / 10.8; one(sum.g, m, 'rgba(255,150,60,.05)', rs * .13); one(sum.g, m, 'rgba(255,190,120,.07)', rs * .06); } }
        if (lines.length) g.drawImage(sheet.cv, cx - S / 2, cy - S / 2, S, S);
        /* the detectors */
        const N = 48; for (let i = 0; i < N; i++) { const a = TAU * (i + .5) / N; if (half() && Math.sin(a) > 0) continue; g.save(); g.translate(cx, cy); g.rotate(a); D.box(g, RING * k, -Math.PI * RING * k / N * .82, 1.5 * k, 2 * Math.PI * RING * k / N * .82, 2, '#46527c', '#7f8cbd', 1); g.restore(); }
        lit.forEach(([a, z, p, n]) => { const x = p[0] + Math.cos(a) * n, y = p[1] + Math.sin(a) * n; if (half() && y > 0) return; const b = Math.atan2(y, x), i = Math.floor(((b + TAU) % TAU) / TAU * N), m = TAU * (i + .5) / N; g.save(); g.translate(cx, cy); g.rotate(m); D.box(g, RING * k, -Math.PI * RING * k / N * .82, 1.5 * k, 2 * Math.PI * RING * k / N * .82, 2, 'rgba(255,226,140,' + Math.min(1, z * 1.5) + ')'); g.restore(); U.shine(g, X(Math.cos(m) * (RING + .7)), Y(Math.sin(m) * (RING + .7)), 20, [255, 214, 110], Math.min(1, z)); });
        /* photons on their way */
        fly.forEach(q => q.n.forEach((n, i) => { const f = q.a + i * Math.PI, d = Math.min(q.t * q.v, n), x = X(q.p[0] + Math.cos(f) * d), y = Y(q.p[1] + Math.sin(f) * d); if (d < n) { U.shine(g, x, y, 15, [140, 230, 255], .7); D.photon(g, x, y, f, { len: sm ? 26 : 32, wave: 7, amp: sm ? 4 : 5, c: '#c9f6ff', w: 1.9 }); } }));
        if (found()) spots().forEach((p, i) => U.shine(g, X(p[0]), Y(p[1]), (two() && i !== strong() ? 1.5 : 2.6) * k, [255, 200, 110], .95));
        const mx = X(v.x), my = Y(v.y), r = sm ? 12 : 13; D.ring(g, mx, my, r + 1, 'rgba(0,0,0,.6)', 5); D.ring(g, mx, my, r, D.c.gold, 2.4); D.line(g, mx - r - 5, my, mx - r + 4, my, D.c.gold, 2.4); D.line(g, mx + r - 4, my, mx + r + 5, my, D.c.gold, 2.4); D.line(g, mx, my - r - 5, mx, my - r + 4, D.c.gold, 2.4); D.line(g, mx, my + r - 4, mx, my + r + 5, D.c.gold, 2.4);
        if (rs > 40) { const x1 = (cx + R + w) / 2 + 4, y1 = h / 2 + 8, m = rs / 10.8; g.save(); g.beginPath(); g.arc(x1, y1, rs, 0, TAU); g.clip(); g.fillStyle = '#050509'; g.fillRect(x1 - rs, y1 - rs, 2 * rs, 2 * rs); if (lines.length) g.drawImage(sum.cv, x1 - rs, y1 - rs, 2 * rs, 2 * rs); g.restore(); U.oval(g, x1, y1, HEAD[0] * m, HEAD[1] * m, null, 'rgba(150,165,215,.5)', 1.2); D.ring(g, x1, y1, rs, '#7f8cbd', 2); D.text(g, 'what the computer adds up', x1, y1 - rs - 13, { a: 'center', s: 13, b: 600, c: '#fff', max: w - cx - R - 14 }); if (!lines.length) D.text(g, 'no lines yet', x1, y1, { a: 'center', s: 13 }); }
        D.text(g, 'seen from above', 8, h - 11, { s: 12.5 });
      }
    };
  };

  const KIND = [['technetium-99m', U.TC, 'h', '6.01 h'], ['fluorine-18', U.F18, 'min', '110 min'], ['iodine-131', U.I131, 'days', '8.02 days']];

  L.stop({
    id: 'scan', n: 1, title: 'See what the body is doing', why: 'An X-ray picture shows your bones. How can a doctor see which of them are busy?', secs: ['32.1'], min: 25,
    gist: 'A tracer collects where the body is busy and sends out rays from there. A good tracer lives just long enough for the picture.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'A radioactive substance decays little by little. After each <b>half-life</b>, only half of what was there is left. One substance has a half-life of 6 hours. What part of it is left after 12 hours?', a: 1, options: [['Nothing at all', 'After 6 hours, half is left. In the next 6 hours, only half of <i>that</i> half decays.'], ['A quarter', 'Right. Half after 6 hours, and half of that half after 12 hours.'], ['Half of it', 'That is what is left after 6 hours. Now another half-life goes by.']] } },

      { t: 'guess', ask: 'Doctors can give a patient a tiny amount of a radioactive substance, a <b>tracer</b>. Then a camera takes a picture with the rays that come out of the body. What can such a picture show that an X-ray picture cannot?', a: 1, options: [
        { t: 'The colors of the organs', say: 'No. The camera only counts gamma rays, and they have no color. What it shows is where the body has collected the tracer, and that is where the body is busy.' },
        { t: 'Where the body is busy', say: 'Yes. The body carries the tracer to the places where it is needed, and the picture shows how much each place has collected.' },
        { t: 'How warm each part of the body is', say: 'No. That is what an infrared camera shows, and only for the skin. This picture shows where the body has collected the tracer, and that is where it is busy.' }] },

      { t: 'lab', sim: 'camera', title: 'Under the gamma camera', nav: 'The gamma camera', intro: 'The patient gets a tracer for bones. Its <b>gamma rays</b>, a kind of light that nobody can see, come out of the body, and the camera notes where. You decide which tracer to take and how long to wait. (The patient is a computer model, and the camera is sped up.)' },

      { t: 'text', title: 'A lamp inside the body', verdict: true, body: [
        '<p>A tracer is a substance that the body collects in certain places, with a radioactive atom built in. Every atom has a tiny core of protons and neutrons, the <b>nucleus</b>. When the nucleus of the radioactive atom changes, we say that it <b>decays</b>. Then it sends out a ray. A gamma ray is a kind of light. But each of its photons (its packets of light) carries tens of thousands of times as much energy as one of visible light. That is why a large part of them gets out of the body, and a camera can catch them.</p>',
        '<p>How many nuclei decay in each second is called the <b>activity</b>. Its unit is the becquerel: 1 Bq is one decay per second, and 1 MBq is a million. After each half-life, half of the activity is left:</p><div class="eq">*A* = *A*_{0} \u00d7 (\u00bd)^{*n*} <small>*A*_{0} is the activity at the start, *A* the activity after *n* half-lives.</small></div>',
        '<p>Most tracers for this kind of picture contain technetium-99m. (The number tells how many protons and neutrons the nucleus has. The m means that it still holds extra energy, which leaves as a gamma ray.) Its half-life is 6.01 h. That is long enough for the picture. And it is short enough for the patient: after one day, about four half-lives, only a sixteenth is left. The body also gets rid of a part of it, so it goes even faster.</p>'] },

      { t: 'lab', sim: 'pet', title: 'Two photons and a ring', nav: 'The PET scanner', intro: 'Another kind of tracer gives two photons with each decay. A ring of detectors notes every photon that arrives. The tracer sits somewhere in this head, and you can\u2019t see where. (Only photons that fly in the plane of the ring are shown.)' },

      { t: 'text', title: 'Two photons tell the place', body: [
        '<p>This is a <b>PET scan</b>. The P stands for <b>positron</b>, the twin of the electron with a plus charge. The tracer sends out positrons. As soon as one of them meets an electron, both disappear. Two photons fly apart in opposite directions, so two detectors light up, and the decay was somewhere on the line between them. Many such lines show the place.</p>',
        '<p>The usual tracer is a kind of sugar with fluorine-18, which has a half-life of 110 min. The brain uses a lot of sugar, and so do most tumors. That is why they light up.</p>',
        '<p>Not every look into the body needs such rays. Ultrasound uses sound. An MRI scanner uses strong magnets and radio waves.</p>'] },

      { t: 'example', title: 'How much must be made in the morning?', ask: 'A patient should get 400 MBq of fluorine-18 at 11:00 a.m. It is made in another town at 5:30 a.m. How much must be made for this patient?', steps: [
        ['Find the time between the two, in minutes.', '5 h 30 min = 330 min'],
        ['How many half-lives is that?', '*n* = ' + F('330 min', '110 min') + ' = 3'],
        ['Going back in time, the activity doubles with each half-life.', '400 MBq \u00d7 2 \u00d7 2 \u00d7 2 = 3,200 MBq'],
        ['Check it forward: 3,200, then 1,600, then 800, then 400 MBq. Seven eighths are gone before the patient gets anything. That is why it cannot be kept in stock.', '']] },

      { t: 'faded', ask: 'At 7:00 a.m. a hospital has 1,200 MBq of technetium-99m. Its half-life is 6.01 h.', lines: [
        { line: 'How many half-lives go by until 7:00 p.m.?', ans: 12 / U.TC, unit: '', traps: [[72.1, 'You multiplied. How many times does 6.01 h fit into 12 h?'], [.5008, 'That is upside down.']], hint: 'From 7:00 a.m. to 7:00 p.m. is 12.0 h. Divide by the half-life.', steps: ['*n* = 12.0 / 6.01 = 2.00'] },
        { line: 'The activity at 7:00 p.m.:', ans: 300, unit: 'MBq', traps: [[600, 'That is right after one half-life. Two have gone by.'], [150, 'That is after three half-lives.']], hint: 'Take half of 1,200 MBq, and then half of the result.', steps: ['1,200 \u00d7 \u00bd \u00d7 \u00bd = 300 MBq'] },
        { line: 'How many nuclei decay in each second then?', ans: 3e8, unit: '', sci: true, traps: [[300, 'One MBq is a million decays in each second.'], [3e11, 'One MBq is a million Bq, not a billion.']], hint: '1 MBq = 10^{6} Bq, and 1 Bq is one decay per second.', steps: ['300 MBq = 300 \u00d7 10^{6} Bq = 3.00 \u00d7 10^{8} decays in each second'] }] },

      { t: 'practice', make: U.fresh((r, k) => {
        const [name, T, u, long] = r.pick(KIND), n = r.pick([2, 3, 3, 4, 4, 5]), t = L.num(n * T), end = r.pick([10, 12, 15, 20, 25, 30, 40, 50]), A0 = end * 2 ** n, who = r.pick(['A hospital has ', 'A flask contains ', 'A clinic gets ']);
        if (k % 3 === 0) return { ask: who + L.fix(A0, 0) + ' MBq of ' + name + '. Its half-life is ' + long + '. How much is left after ' + t + ' ' + u + '?', ans: end, unit: 'MBq', traps: [[A0 / 2, 'That is after one half-life. More of them have gone by.']].concat(n > 2 ? [[A0 / n, 'You divided by the number of half-lives. But each half-life takes half of what is left.'], [end * 2, 'One half-life is missing.']] : [], [[end / 2, 'You took half once too often.']]), hint: 'How many half-lives fit into ' + t + ' ' + u + '? Halve the activity once for each of them.', steps: ['*n* = ' + t + ' / ' + L.num(T) + ' = ' + n, L.fix(A0, 0) + ' \u00d7 (\u00bd)^{' + n + '} = ' + L.fix(A0, 0) + ' / ' + 2 ** n + ' = ' + end + ' MBq'] };
        if (k % 3 === 1) return { ask: who + L.fix(A0, 0) + ' MBq of ' + name + ' (half-life ' + long + '). How long does it take until only ' + end + ' MBq is left?', ans: n * T, unit: u, traps: [[n, 'That is the number of half-lives. How long do they take together?'], [2 ** n * T, 'It has to become ' + 2 ** n + ' times smaller. How many times do you have to take half for that?'], [2 ** n, 'That is how many times smaller it gets. How many half-lives does that take?']], hint: 'Take half of ' + L.fix(A0, 0) + ' again and again until you arrive at ' + end + '. Count the steps.', steps: ['From ' + L.fix(A0, 0) + ' to ' + end + ' MBq you take half ' + n + ' times', n + ' \u00d7 ' + L.num(T) + ' = ' + t + ' ' + u] };
        const w = r.pick([2, 3, 4, 5]), m = r.pick([2, 3, 4, 5, 8]), h = r.pick([3, 4, 6, 8]), y = r.pick([2, 5, 12, 29, 30]), part = r.pick(['the bones', 'the heart muscle', 'the kidneys', 'the lungs', 'the liver']); return { ask: 'A picture of ' + part + ' has to be taken ' + w + ' hours after the injection. Which half-life of the tracer fits best?', a: 1, options: [[m + ' minutes', 'After ' + w + ' hours, that is ' + L.fix(w * 60 / m, 0) + ' half-lives. Nothing would be left for the camera.'], [h + ' hours', 'Right. Enough is left for the picture, and after a day or two it is almost gone.'], [y + ' years', 'The picture would be fine. But the tracer would still be active long after it.']] };
      }) },

      { t: 'check', qs: [
        { ask: 'In a picture with a tracer for bones, one place in a hip is much brighter than the same place on the other side. What does the picture itself show?', a: 0, options: [['The bone is busier there than on the other side.', 'Right. Why it is busy is another question. The doctor has to find that out.'], ['The bone is broken there, and nothing else is possible.', 'That can be the reason. But an inflammation or a tumor also makes a bone busy.'], ['The bone is thicker there and stops more rays.', 'That is how an X-ray picture works. Here the rays come from inside the bone.']] },
        { ask: 'In a PET scanner, two detectors light up at almost the same moment. What does the computer know then?', a: 2, options: [['The decay was exactly halfway between them.', 'Only if both photons arrived at exactly the same moment. One path can be longer than the other.'], ['The decay was in the middle of the ring.', 'Only if the tracer happens to sit there. The line can pass far from the middle.'], ['The decay was somewhere on the line between them.', 'Right. The two photons fly apart in opposite directions. A second line then shows where on the first one.']] },
        { ask: 'In the morning, Ana had an X-ray picture of her chest, and Ben had a PET scan with fluorine-18. Who sends out a few rays at noon?', a: 1, options: [['Both of them', 'X-rays pass through and are gone, like light when the lamp is off.'], ['Only Ben', 'Right. He still has some of the tracer in his body. After a day it is practically gone.'], ['Neither of them', 'Fluorine-18 has a half-life of 110 min. By noon, a part of it is still there.']] }] },

      { t: 'book', secs: ['32.1'], look: ['How the book explains what a radioactive tracer is, and why technetium-99m is used so often.', 'The part about PET. How do the two photons show the place?', 'If you see the unit mCi: it is older than the becquerel. 1 mCi is 37 MBq.'], q: { ask: 'A patient gets 620 MBq of technetium-99m for a picture. How much of it is still active 18.0 h later? (Leave out what the body gets rid of.)', ans: 77.5, unit: 'MBq', traps: [[310, 'That is after one half-life.'], [155, 'That is after two half-lives.'], [206.7, 'You divided by 3. But each half-life takes half of what is left.']], hint: 'The half-life is 6.01 h, so 18.0 h is three half-lives.', steps: ['18.0 / 6.01 = 3.00 half-lives', '620 \u00d7 \u00bd \u00d7 \u00bd \u00d7 \u00bd = 77.5 MBq'] } },

      { t: 'tell', ask: 'A friend is shocked: \u201cThey gave my uncle something radioactive, just for a picture?\u201d Explain what it is good for, and why it does not stay in his body for long.', model: 'The tracer collects where the body is busy, for example in a bone that is healing. It sends out gamma rays from there, and a camera turns them into a picture. An X-ray picture cannot show that. The amount is small, and the half-life is only about six hours. So after one day only about a sixteenth is still active, and after two days almost nothing.', points: ['The tracer collects where the body is busy.', 'Its rays come out of the body, and a camera makes a picture of them.', 'The half-life is only some hours, so it is soon gone.'] }
    ]
  });
})();
