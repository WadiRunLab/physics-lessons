/* Stop 5. The buoyant force, Archimedes' principle, floating and sinking. OpenStax 11.7 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u5, F = L.frac;

  /* ---------- a block on a scale, a full tank, and a cup for what spills over ----------
     The block is a cube of 10 cm, so its volume is 1,000 cm^3. Depths in cm below the spout. The tank holds 420 cm^2 of surface. */
  const E = 10, AREA = 420, MAX = 16, DEEP = 18, N2 = x => (Math.round(x * 100) / 100).toFixed(2), BLOCKS = { pine: 'Pine', ice: 'Ice', aluminum: 'Aluminum', iron: 'Iron' }, LIQS = { water: 'Fresh water', sea: 'Sea water', mercury: 'Mercury' }, SHORT = { water: 'water', sea: 'sea water', mercury: 'mercury' };
  const weight = m => U.RHO[m] * .001 * U.g, full = f => U.RHO[f] * .001 * U.g, swims = (m, f) => Math.min(1, U.RHO[m] / U.RHO[f]);

  L.sims.bath = lab => {
    /* dd: how far the thread has been let down. b: where the block is. S: what has spilled over, q: what has arrived in the cup (cm^3) */
    let G = null, t = 0, dd = 0, b = 0, v = 0, S = 0, q = 0, out = 0, calm = 0, low = 0, slack = false, off = null, was = false;
    const m = () => lab.v.m, f = () => lab.v.f, fl = () => swims(m(), f()), rest = d => Math.min(d, fl() < 1 ? fl() * E : 1e9), part = (d, l) => Math.max(0, Math.min(1, (d - l) / E));
    const level = d => { let a = 0, c = S / AREA; for (let i = 0; i < 30; i++) { const l = (a + c) / 2; if (AREA * l > S - 1000 * part(d, l)) c = l; else a = l; } return a; };
    const u = () => part(b, low), W = () => +N2(weight(m())), B = () => slack && Math.abs(v) < 1 ? W() : +N2(full(f()) * u()), T = () => slack ? 0 : Math.max(0, W() - B()), cup = () => q * U.RHO[f()] / 1e6 * U.g, still = () => calm > .35 && dd === lab.v.d;
    const fresh = () => { dd = 0; b = 0; v = 0; S = 0; q = 0; low = 0; slack = false; calm = 0; };
    return {
      controls: [{ k: 'm', type: 'pick', name: 'Block, 10 cm on each side', def: 'aluminum', options: Object.entries(BLOCKS) }, { k: 'f', type: 'pick', name: 'Liquid', def: 'water', options: Object.entries(LIQS) }, { k: 'd', name: 'Lower the block by', min: 0, max: MAX, step: .5, jump: 2, def: 0, unit: 'cm', dec: 1 }],
      change(k) { if (k !== 'd') { fresh(); lab.note(''); } calm = 0; },
      meters: [{ name: 'Scale above', val: () => N2(T()) + '\u00a0N' }, { name: 'The liquid pushes up with', val: () => N2(B()) + '\u00a0N' }, { name: 'Spilled liquid weighs', val: () => N2(cup()) + '\u00a0N' }],
      tasks: [
        { id: 'dip', ask: 'Lower the aluminum block until it is all under water. How much less does the scale above show? How much does the spilled water weigh?', hint: 'Drag the block down by 10 cm or more. The scale showed 26.46 N in the air.', when: () => m() === 'aluminum' && f() === 'water' && u() >= .999 && still(), say: 'The scale shows 9.80 N less, and the spilled water weighs 9.80 N. The water pushes the block up with the weight of the water that had to make room for it.' },
        { id: 'deep', ask: 'Lower it to the end. Does the water push harder down there?', when: () => m() !== 'pine' && m() !== 'ice' && f() === 'water' && lab.v.d === MAX && still(), say: 'The water still pushes with 9.80 N. Deep down the pressure is greater, but it grows by the same amount above the block and below it.' },
        { id: 'iron', ask: 'Take the iron block. It has the same size, but almost three times the weight. Does the water push harder?', hint: 'Lower the iron block until it is all under water.', when: () => m() === 'iron' && f() === 'water' && u() >= .999 && still(), say: 'The water pushes with 9.80 N again. What counts is how much water has to make room, not what the block is made of.' },
        { id: 'ice', ask: 'Let the ice float in sea water, like an iceberg. How much of it is under water?', hint: 'Lower the block until the thread hangs loose.', when: () => m() === 'ice' && f() === 'sea' && slack && still(), say: 'About 89% of the ice is under water. It sinks in until the water that makes room weighs as much as the whole block.' },
        { id: 'merc', ask: 'Now make the iron block float.', hint: 'Which liquid has a greater density than iron?', when: () => m() === 'iron' && f() === 'mercury' && slack && still(), say: 'Iron floats in mercury, with 57% of it under the surface. Mercury has a greater density than iron, so the iron does not have to go all the way in.' }
      ],
      height: w => w < 600 ? 380 : 405,
      describe: () => 'A block of ' + BLOCKS[m()].toLowerCase() + ' hangs on a scale over a full tank of ' + SHORT[f()] + '. ' + Math.round(u() * 100) + ' percent of it is under the surface. The scale shows ' + N2(T()) + ' newtons. The liquid pushes up with ' + N2(B()) + ' newtons, and the liquid in the cup weighs ' + N2(cup()) + ' newtons.' + (slack ? ' The block floats, and the thread is loose.' : ''),
      start() { ['m', 'f', 'd'].forEach(k => lab.ctl[k].box.classList.add('full')); },
      block: () => [G.cx + G.e / 2, G.y0 + rest(lab.v.d) * G.k - G.e / 2], /* for the automatic student */
      grab: (x, y, w, h, r) => G && Math.abs(x - G.cx - G.e * .6) < G.e * .62 + r * .5 && y > G.top - r * .4 && y < G.top + G.e * 1.2 + r * .6 ? 'block' : null,
      drag(what, x, y) { const d0 = (y - G.y0) / G.k; if (off == null) off = d0 - lab.v.d; const d = Math.max(0, Math.min(MAX, Math.round((d0 - off) * 2) / 2)); if (d !== lab.v.d) lab.set('d', d, true); }, drop() { off = null; },
      tick(dt) {
        t += dt; const to = lab.v.d, c = L.calm(), a = dd; dd = c ? to : dd + Math.sign(to - dd) * Math.min(Math.abs(to - dd), dt * (Math.abs(to - dd) > 5 ? 15 : 9));
        S = Math.max(S, 1000 * part(rest(dd), 0)); const dq = c ? S - q : (S - q) * (1 - Math.exp(-dt / .22)); q = S - q < .4 ? S : q + dq; low = level(rest(dd)) - (S - q) / AREA;
        /* the thread holds the block, or the liquid does */
        if (fl() < 1 && dd > fl() * E + low) { if (c) { b = fl() * E + low; v = 0; } else { const n = 6, h = dt / n, w2 = U.g * 100 / (fl() * E) * .5; for (let i = 0; i < n; i++) { v += (-(b - fl() * E - low) * w2 - v * 2.6) * h; b += v * h; if (b > dd) { b = dd; v = 0; } } } } else { b = dd; v = 0; } slack = fl() < 1 && dd > fl() * E + Math.max(0, low) + .02;
        if (slack !== was) { was = slack; lab.note(slack ? 'The thread is loose. The ' + SHORT[f()] + ' carries the whole block. It floats.' : '', slack ? 'ok' : ''); }
        /* pulled out again: the tank is filled up, the cup is emptied */
        if (to === 0 && dd === 0 && S > 0 && a === 0) { out += dt; if (out > .5) { const k = c ? 0 : Math.max(0, 1 - dt * 5); S *= k; q *= k; if (S < 3) { S = q = 0; out = 0; } } } else out = 0;
        const busy = dd !== to || S !== q || Math.abs(v) > .15 || out > 0; if (busy) calm = 0; else calm += dt; return busy || calm < .5;
      },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, lo = h < 330, R = lo ? 25 : sm ? 28 : 33, yB = h - (sm ? 14 : 18), head = R * 2 + (lo ? 8 : 14), pw = sm ? 154 : 250, k = Math.min((yB - 6 - head) / (E + DEEP + 1.4), (w - pw - 8) / 28.6), e = E * k, tw = 14 * k, dz = 13.5 * k, [sx, sy] = U.slant, x0 = pw + Math.max(0, w - pw - 28.6 * k) * (sm ? .3 : .46), tub = { x: x0, y: yB - 5, w: tw, h: (DEEP + 2.2) * k, d: dz }, ys = tub.y - DEEP * k, z = (dz - e) / 2, y0 = ys - z * sy, cx = x0 + (tw - e) / 2 + z * sx, cy = y0 + b * k, tx = cx + e / 2 + e * sx / 2, kind = f();
        G = { k, e, cx, y0, top: cy - e * 1.17 };
        /* the room and the table */
        D.glow(g, x0 + tw, h * .5, w * .42, [84, 118, 196], .3); g.fillStyle = D.fade(g, 0, yB - 8, 0, h, ['#3a3247', '#191522']); g.fillRect(0, yB - 6, w, h); D.line(g, 0, yB - 6, w, yB - 6, '#6b5f80', 1.4);
        /* the scale at the top and its thread */
        const hy = R + (lo ? 3 : 6), end = cy - e - e * sy / 2; U.tubBack(g, tub, (DEEP - low) * k, { kind, t, rays: 4 });
        const cw = 11.3 * k, sx1 = x0 + tw + dz * sx / 2, sp = ys - dz * sy / 2, ex = sx1 + 2.4 * k, cupx = ex + cw * .31, bw = Math.max(cw * 1.2, 84), bal = yB - 3, pan = U.panTop(bal, bw) - 1, lvl = q / 100 * k, ch = 11.9 * k; /* the cup has a base of 100 cm^2, so 1 L stands 10 cm high */
        U.cube(g, cx, cy, e, m()); for (let i = 1; i < 10; i++) D.line(g, cx, cy - i * k, cx + (i === 5 ? 9 : 5), cy - i * k, m() === 'ice' || m() === 'pine' ? 'rgba(30,20,10,.55)' : 'rgba(0,0,0,.45)', 1.2); U.sunk(g, cx, cy, e, u(), { kind });
        const th = Math.max(4, end - hy - R), more = slack ? Math.max(0, dd - b) * k : 0, bulge = Math.min(k * 3.4, Math.sqrt(more * th) * .62); g.beginPath(); g.moveTo(tx, hy + R); g.quadraticCurveTo(tx + bulge * 2, (hy + R + end) / 2 + more * .2, tx, end); g.strokeStyle = '#e8ecf8'; g.lineWidth = 1.5; g.stroke(); D.ring(g, tx, end - 1, 3, '#e8ecf8', 1.6); U.tubFront(g, tub);
        D.line(g, tx, 0, tx, hy - R, '#8a90a8', 5); D.dial(g, tx, hy, R, T() / 80, { ticks: 8 }); D.lcd(g, tx + R + (sm ? 37 : 46), hy, N2(T()) + ' N', { w: sm ? 66 : 78, s: sm ? 15 : 17 });
        /* spout, stream, cup on its own scale */
        const r = S - q; D.box(g, sx1 - 2, sp + 1, ex - sx1 + 2, 6, 2, 'rgba(190,212,255,.3)', 'rgba(205,222,255,.7)', 1.2); U.balance(g, cupx, bal, bw, N2(cup()) + ' N'); U.jarBack(g, cupx, pan, cw, ch); U.jarWater(g, cupx, pan, cw, lvl, { kind });
        if (r > .5) { const c = { water: 'rgba(120,214,250,.85)', sea: 'rgba(104,222,206,.85)', mercury: '#d5d9e4' }[kind], a = Math.min(1, r / 60), y1 = pan - lvl; g.beginPath(); g.moveTo(ex, sp + 3); g.quadraticCurveTo(ex + 5, sp + 4, ex + 6 + a * 4, y1); g.strokeStyle = c; g.lineWidth = 1.5 + 4 * a; g.lineCap = 'round'; g.stroke(); }
        U.jarWater(g, cupx, pan, cw, lvl, { kind, front: 1 }); U.jarFront(g, cupx, pan, cw, ch);
        if (u() > .004 && (slack || u() < .996)) D.text(g, Math.round(u() * 100) + '%', cx + e * .5, cy - e * u() / 2 + (u() > .2 ? 0 : -1), { a: 'center', s: sm ? 14 : 16, b: 700, c: '#fff', halo: '#0b1626' });
        /* the balance of the forces: down on the left, up on the right, the same scale for all blocks */
        const kn = (yB - 44 - (lo ? 8 : 16)) / 78, wN = W(), bN = B(), tN = T(), H = wN * kn, mid = (yB + 22) / 2, y1 = mid - H / 2, y2 = mid + H / 2, a1 = sm ? 69 : 100, a2 = a1 + (sm ? 16 : 30), blue = '#6cc4ff', gray = '#dfe4f0', big = sm ? 6 : 9;
        const lab2 = (name, val, x, y, c, right) => { D.text(g, name, x, y - 8, { a: right ? 'right' : 'left', s: 13, b: 500, c: '#e6e9f4', halo: '#000' }); D.text(g, val, x, y + 8, { a: right ? 'right' : 'left', s: 14, b: 700, c, halo: '#000' }); };
        D.line(g, a1 - 8, y1, a2 + 8, y1, 'rgba(255,255,255,.28)', 1); D.line(g, a1 - 8, y2, a2 + 8, y2, 'rgba(255,255,255,.28)', 1);
        const bar = (x, p0, p1, c) => { const l = Math.abs(p1 - p0); if (l < 1.5) return; const s = Math.sign(p1 - p0), hd = Math.min(l * .75, big * 1.5); g.beginPath(); g.moveTo(x - big * .42, p0); g.lineTo(x + big * .42, p0); g.lineTo(x + big * .42, p1 - s * hd); g.lineTo(x + big, p1 - s * hd); g.lineTo(x, p1); g.lineTo(x - big, p1 - s * hd); g.lineTo(x - big * .42, p1 - s * hd); g.closePath(); g.fillStyle = c; g.fill(); };
        bar(a1, y1, y2, D.c.force); const yb = y2 - bN * kn; bar(a2, y2, yb, blue); bar(a2, yb, y1, gray); lab2('weight', N2(wN) + ' N', a1 - big - 4, mid, D.c.force, true);
        let p = (y2 + yb) / 2, o = (yb + y1) / 2; if (bN > .004 && tN > .004 && p - o < 38) { const c = (p + o) / 2; p = c + 19; o = c - 19; } if (bN > .004) lab2(SHORT[kind], N2(bN) + ' N', a2 + big + 4, p, blue); if (tN > .004) lab2('scale', N2(tN) + ' N', a2 + big + 4, o, gray); D.text(g, 'forces on the block', (a1 + a2) / 2, Math.max(13, Math.min(y1 - 24, tN > .004 ? o - 34 : 1e4)), { a: 'center', s: 13, b: 600, c: '#c9cde0', halo: '#000' });
      }
    };
  };

  /* ---------- a sheet of steel becomes a ship ----------
     1.00 kg of steel, 20 cm long, 16 cm wide: a base of 320 cm^2. H: height of the walls in cm. As a flat sheet it is 0.4 cm high. Each kilogram needs 3.125 cm of depth. */
  const BASE = 320, FLAT = .4, TANK = 16, need = M => M * 1000 / BASE;
  L.sims.boat = lab => {
    let G = null, t = 0, H = FLAT, b = -1.5, v = 0, fill = 0, wait = 0, mode = 'up', calm = 0, off = null, foam = [], told = ''; const M = () => 1 + lab.v.c, swims = () => need(M()) <= lab.v.H + 1e-9, afloat = () => mode === 'down' && !fill && swims() && calm > .4, sunk = () => mode === 'down' && fill >= 1 && b >= TANK - .5, aside = () => sunk() ? .128 + lab.v.c * .118 : afloat() ? M() : 0;
    const dens = () => M() * 1000 / (BASE * lab.v.H);
    return {
      controls: [{ k: 'H', name: 'Height of the walls', min: FLAT, max: 12, step: .1, jump: .1, def: FLAT, unit: 'cm', dec: 1 }, { k: 'c', name: 'Cargo', min: 0, max: 3, step: .5, def: 0, unit: 'kg', dec: 1 }],
      change() { mode = 'up'; wait = 0; calm = 0; told = ''; lab.note(''); },
      meters: [{ name: 'Mass of ship and cargo', val: () => M().toFixed(2) + '\u00a0kg' }, { name: 'Average density, air included', val: () => dens().toFixed(2) + '\u00a0g/cm^{3}' }, { name: 'Under water', val: () => afloat() ? L.fix(need(M()), 1) + ' of ' + L.fix(lab.v.H, 1) + '\u00a0cm' : sunk() ? 'all of it' : '\u2013' }],
      tasks: [
        { id: 'swim', ask: 'The sheet has a mass of 1.00 kg. Pull up its walls until it floats. What is the smallest height that works?', hint: 'It sinks as long as the water can run in over the walls. Go in small steps.', when: () => afloat() && lab.v.c === 0 && lab.v.H < 3.25, say: 'From a height of 3.2 cm on, the ship floats. Now it can push aside 1.00 kg of water, as much as it has itself.' },
        { id: 'half', ask: 'Now shape it so that half of its height is under water.', hint: 'It always goes 3.1 cm deep. How high must it be, so that this is half?', when: () => afloat() && Math.abs(need(M()) / lab.v.H - .5) < .008, say: 'Half of the ship is under water. Steel and air together now have half the density of water: 0.50 g in each cm^{3}.' },
        { id: 'load', ask: 'Load 2.0 kg of cargo. How high must the walls be now, at least? Work it out first.', hint: 'Ship and cargo together have a mass of 3.0 kg. Every kilogram pushes the ship 3.125 cm deeper.', when: () => afloat() && lab.v.c === 2 && lab.v.H < 9.45, say: 'Walls of 9.4 cm are enough for 3.0 kg. Ship and cargo push aside 3.0 kg of water.' }
      ],
      height: w => w < 600 ? 350 : 405,
      describe: () => 'A ship made of 1.00 kilogram of steel, with walls ' + L.fix(lab.v.H, 1) + ' centimeters high and ' + L.fix(lab.v.c, 1) + ' kilograms of cargo. Its average density is ' + dens().toFixed(2) + ' grams per cubic centimeter. ' + (swims() ? 'It floats, ' + L.fix(need(M()), 1) + ' centimeters deep.' : 'Water runs in over the walls, and it sinks.'),
      wall: () => [G.x, G.y - H * G.k], /* for the automatic student */
      grab: (x, y, w, h, r) => { if (!G) return null; const a = G.y - H * G.k; return y > a - 14 - r && y < Math.max(G.y, a + 24) + r * .6 && x > G.x - 20 - r * .6 && x < G.x + G.L + G.dx + 20 + r * .6 ? 'wall' : null; },
      drag(what, x, y) { if (off == null) off = lab.v.H + y / G.k; const q = Math.max(FLAT, Math.min(12, Math.round((off - y / G.k) * 10) / 10)); if (q !== lab.v.H) lab.set('H', q, true); }, drop() { off = null; },
      tick(dt) {
        t += dt; const c = L.calm(), to = lab.v.H; H = c ? to : H + (to - H) * Math.min(1, dt * 16); if (Math.abs(to - H) < .02) H = to; foam = foam.filter(q => (q.y -= dt * q.v) > 0); if (off != null) wait = 0;
        if (mode === 'up') { fill = Math.max(0, fill - dt * 5); b = c ? -1.5 : Math.max(-1.5, b - dt * 46); v = 0; if (b <= -1.5 && H === to) { wait += dt; if (wait > .38) { mode = 'down'; v = 9; } } return true; }
        const im = need(M()); if (!fill && swims()) { if (c) { b = im; v = 0; } else if (b < im - .8 && v > 0 && calm === 0) b += Math.min(9, 3 + (im - b) * 5) * dt; else { const n = 4, h = dt / n; for (let i = 0; i < n; i++) { v += (-(b - im) * 60 - v * 5) * h; b += v * h; } calm = Math.abs(b - im) < .05 && Math.abs(v) < .4 ? calm + dt : 1e-6; } if (Math.abs(b - im) < .015 && Math.abs(v) < .1) { b = im; v = 0; calm = Math.max(calm, .5); } }
        else if (b < lab.v.H && !fill) b += dt * 9; else if (b < TANK || fill < 1) { fill = Math.min(1, fill + dt * 1.7); if (c) { fill = 1; b = TANK; } v = Math.min(26, Math.max(3, v) + dt * 26); b = Math.min(TANK, b + v * dt * (.35 + .65 * fill)); if (!c && foam.length < 40 && Math.random() < dt * 40) foam.push({ x: Math.random(), y: b - 1, v: 7 + Math.random() * 8, r: .12 + Math.random() * .3 }); if (b >= TANK) v = 0; }
        if (!told && (calm > .4 || sunk())) { told = swims() ? 'swim' : 'sink'; lab.note(swims() ? 'It floats. It pushes aside ' + M().toFixed(2) + ' kg of water, as much as ship and cargo have.' + (lab.v.c === 0 && lab.v.H > 3.25 && !(lab.memo.t || {}).swim ? ' Would lower walls do, too?' : '') : lab.v.H <= .5 ? 'It sinks. The flat steel pushes aside only 0.13 kg of water.' : 'It sinks. It would need a depth of ' + L.fix(im, 2) + ' cm, but its walls are only ' + L.fix(lab.v.H, 1) + ' cm high.', swims() ? 'ok' : 'no'); }
        return foam.length > 0 || (swims() ? calm < .6 : !sunk());
      },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, yB = h - (sm ? 12 : 16), [sx, sy] = U.slant, D0 = 24, k = Math.min((yB - 8) / 35.4, (w - 16) / (42 + D0 * sx)), tub = { w: 42 * k, h: (TANK + 1.6) * k, d: D0 * k }, x0 = (w - tub.w - tub.d * sx) / 2; tub.x = x0; tub.y = yB - 4; const ys = tub.y - TANK * k, z = 4 * k, LEN = 20 * k, dx = 16 * k * sx, dy = 16 * k * sy, x = x0 + (tub.w - LEN) / 2 + z * sx, y = ys - z * sy + b * k, Hp = Math.max(3, H * k), top = y - Hp, wl = ys - z * sy; G = { x, y, k, L: LEN, dx };
        D.glow(g, w / 2, h * .42, w * .5, [84, 118, 196], .32); g.fillStyle = D.fade(g, 0, yB - 8, 0, h, ['#3a3247', '#191522']); g.fillRect(0, yB - 6, w, h); D.line(g, 0, yB - 6, w, yB - 6, '#6b5f80', 1.4);
        const amp = L.calm() || mode !== 'down' ? 0 : Math.min(1.6, Math.abs(v) * .3); void amp; U.tubBack(g, tub, TANK * k, { t, rays: 7 });
        const face = (pts, f, ln) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = f; g.fill(); if (ln) { g.strokeStyle = ln; g.lineWidth = 1; g.stroke(); } };
        /* inside: floor, back wall, left wall */
        face([[x, y], [x + dx, y - dy], [x + dx + LEN, y - dy], [x + LEN, y]], '#566079'); face([[x + dx, y - dy], [x + dx, y - dy - Hp], [x + dx + LEN, y - dy - Hp], [x + dx + LEN, y - dy]], D.fade(g, x, 0, x + LEN, 0, ['#a7afc6', '#6d768f'])); face([[x, y], [x, top], [x + dx, top - dy], [x + dx, y - dy]], D.fade(g, 0, top, 0, y, ['#7b849d', '#4d556c']));
        for (let i = 0, n = Math.round(lab.v.c / .5); i < n; i++) { const back = i % 2, j = Math.floor(i / 2), bw = 3.4 * k, bh = 6.6 * k, bx = x + (3.4 + j * 5.2) * k + (back ? dx * .66 : dx * .26), by = y - (back ? dy * .66 : dy * .26) - 1; if (!back) continue; U.bar(g, bx, by, bw, bh, 'gold'); }
        for (let i = 0, n = Math.round(lab.v.c / .5); i < n; i++) { const back = i % 2, j = Math.floor(i / 2); if (back) continue; U.bar(g, x + (3.4 + j * 5.2) * k + dx * .26, y - dy * .26 - 1, 3.4 * k, 6.6 * k, 'gold'); }
        if (fill > .02) { const fy = y - Hp * fill; g.fillStyle = 'rgba(20,108,176,.62)'; g.fillRect(x, fy, LEN, Hp * fill); face([[x, fy], [x + dx, fy - dy], [x + dx + LEN, fy - dy], [x + LEN, fy]], 'rgba(120,214,250,.35)'); }
        /* outside: right wall, and the front wall like glass so that one can look in */
        face([[x + LEN, y], [x + LEN, top], [x + LEN + dx, top - dy], [x + LEN + dx, y - dy]], D.fade(g, 0, top, 0, y, ['#c4cbdd', '#6a7390'])); face([[x, y], [x, top], [x + LEN, top], [x + LEN, y]], H < .8 ? '#aab2c8' : 'rgba(190,200,225,.2)'); D.line(g, x, y, x + LEN, y, '#e4e8f4', 3);
        D.path(g, [[x, top], [x + dx, top - dy], [x + LEN + dx, top - dy], [x + LEN, top], [x, top]], '#f2f5fc', 2); D.path(g, [[x, top], [x, y], [x + LEN, y], [x + LEN, top]], '#f2f5fc', 2);
        /* the water in front of it */
        if (b > 0) { const st = Math.min(b, H) * k, a = y - st, veil = [[x, y], [x, a], [x + LEN, a], [x + LEN + dx, a - dy], [x + LEN + dx, y - dy], [x + LEN, y]]; if (b > H) veil.splice(1, 2, [x, a], [x + dx, a - dy]); face(veil, D.fade(g, 0, a, 0, y, ['rgba(30,120,190,.2)', 'rgba(6,40,90,.34)'])); if (b < H + .05) D.path(g, [[x, wl], [x + LEN, wl], [x + LEN + dx, wl - dy]], '#dcf6ff', 2); }
        foam.forEach(q => U.bubble(g, x + q.x * (LEN + dx * .6), ys + q.y * k, Math.max(1.4, q.r * k))); U.tubFront(g, tub);
        /* what it pushes aside */
        if (mode === 'down' && b > 0 && !fill) { const st = Math.min(b, H) * k; g.setLineDash([5, 4]); D.path(g, [[x, y - st], [x, y], [x + LEN, y], [x + LEN, y - st], [x, y - st]], '#6cc4ff', 1.8); g.setLineDash([]); }
        const m1 = (lab.v.H <= .5 ? 'sheet' : 'ship') + (lab.v.c ? ' and cargo' : '') + ': ' + M().toFixed(2) + ' kg', low = ys + TANK * k * .9; if (afloat() || sunk()) { const s1 = 'pushes aside ' + aside().toFixed(2) + ' kg of water', yy = sunk() ? Math.min(top - 22, ys + 5 * k) : Math.max(y + 18, ys + 5 * k); D.text(g, s1, x + LEN / 2, Math.min(low, yy), { a: 'center', s: 14, b: 700, c: '#8fd4ff', halo: '#04182e' }); }
        D.text(g, m1, x + (LEN + dx) / 2, Math.max(14, top - dy - (lab.v.c && Hp < 6.6 * k ? 6.6 * k - Hp : 0) - 16), { a: 'center', s: 14, b: 700, c: '#fff', halo: '#000' });
        const nu = y - top; if (nu > 26) { D.line(g, x - 12, y, x - 12, top, D.c.gold, 2); D.line(g, x - 17, y, x - 7, y, D.c.gold, 2); D.line(g, x - 17, top, x - 7, top, D.c.gold, 2); } D.text(g, L.fix(H, 1) + ' cm', x - (nu > 26 ? 20 : 16), (y + top) / 2, { a: 'right', s: 14, b: 700, c: D.c.gold, halo: '#000' }); D.handle(g, x, top, 'y'); D.handle(g, x + LEN, top, 'y');
      }
    };
  };

  /* ---------- pictures ---------- */
  /* two boxes of 1 m under water: the pressure from above and from below */
  const push = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 262 : 300, label: 'Two boxes of one meter under water. The first one has its top at a depth of 1 meter: 9.8 kilopascals press on its top and 19.6 kilopascals on its bottom. The second one has its top at 2 meters: 19.6 kilopascals press on its top and 29.4 kilopascals on its bottom. The difference is 9.8 kilopascals for both.', cap: 'Two boxes, 1 m on each side. Deeper down the water presses harder from above and from below. The difference stays the same: 9.8 kPa. The pushes from the left and from the right cancel. (Gauge pressure)',
    draw(g, w, h) {
      const y0 = 22, k = (h - y0 - 6) / 4.15, a = k * .036; U.water(g, 0, y0, w, h - y0, { rays: 6 }); for (let i = 1; i < 5; i++) { if (i < 4.1) { g.setLineDash([3, 6]); D.line(g, 44, y0 + i * k, w, y0 + i * k, 'rgba(220,240,255,.22)', 1); g.setLineDash([]); D.text(g, i + ' m', 10, y0 + i * k, { s: 13, b: 600, c: '#dcefff', halo: '#04182e' }); } }
      const box = (cx, top, left) => { const s = k, x = cx - s / 2 - s * .13, y = y0 + (top + 1) * k, P = q => q * 9.8, num = q => P(q).toFixed(1) + ' kPa'; U.cube(g, x, y, s, 'aluminum'); U.sunk(g, x, y, s, 1); const c = D.c.force, m = x + s / 2 + s * .13, l = P(top + .5) * a * (w < 300 ? .55 : 1); D.arrow(g, m, y - s * 1.085 - P(top) * a, m, y - s * 1.085, c, 4.5); D.arrow(g, x + s / 2, y + P(top + 1) * a, x + s / 2, y + 2, c, 4.5); D.arrow(g, x - l, y - s * .45, x - 2, y - s * .45, D.shade(c, -.25), 3); D.arrow(g, x + s * 1.26 + l, y - s * .55, x + s * 1.26 + 2, y - s * .55, D.shade(c, -.25), 3); D.text(g, num(top), m + (left > 1 ? -9 : 9), y - s * 1.085 - Math.max(12, P(top) * a * .62), { a: left > 1 ? 'right' : 'left', s: 13.5, b: 700, c, halo: '#04182e' }); D.text(g, num(top + 1), x + s / 2 + (left ? -10 : 10), y + P(top + 1) * a * .62, { a: left ? 'right' : 'left', s: 13.5, b: 700, c, halo: '#04182e' }); };
      const u = w - 44, tiny = w < 300; /* on very narrow phones the numbers stand on the free side */ box(44 + u * (tiny ? .235 : .27), 1, tiny ? 1 : 0); box(44 + u * (tiny ? .76 : .75), 2, tiny ? 2 : 0);
    }
  });
  const pair = list => L.pic(104, (g, w, h) => { U.water(g, 0, 10, w, h - 10, { rays: 3 }); const s = list.length > 1 ? Math.min(30, w * .27) : 34; list.forEach((m, i) => { const cx = w * (list.length > 1 ? .27 + .44 * i : .47), x = cx - s * .63; U.cube(g, x, h - 24, s, m); U.sunk(g, x, h - 24, s, 1); D.arrow(g, cx, h - 24 - s * 1.17 - 2, cx, h - 24 - s * 1.17 - 26, D.c.force, 4); D.text(g, m === 'iron' ? 'iron' : w < 130 && list.length > 1 ? 'alum.' : 'aluminum', cx, h - 12, { a: 'center', s: 12.5, b: 600, c: '#fff', halo: '#04182e' }); }); }, list.length > 1 ? 'An aluminum block and an iron block under water with arrows of the same length.' : 'A block of ' + list[0] + ' under water with an arrow that points up.');

  L.stop({
    id: 'float', n: 5, title: 'Sink or float', why: 'A small steel nail sinks. A ship of steel floats. What decides?', secs: ['11.7'], min: 25,
    gist: 'A liquid pushes a thing up with the weight of the liquid that had to make room.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A box hangs under water. Where does the water press harder, on its top or on its bottom?', a: 1, options: [['On its top, because all the water lies on it', 'There is water above the bottom too, and even more of it. Which of the two is deeper?'], ['On its bottom, because it is deeper', 'Right. The pressure grows with the depth. Keep this in mind for the next experiment.'], ['Equally hard on both', 'The pressure grows with the depth. The bottom of the box is deeper than its top.']] } },

      { t: 'guess', ask: 'Two blocks of the same size hang under water. One is aluminum, the other one is iron and almost three times as heavy. Which one does the water push up harder?', a: 2, options: [
        { t: 'The aluminum', pic: pair(['aluminum']), say: 'It is easy to think so, because light things float. But the water does not know what the block is made of. It gives both the same push: 9.80 N. Iron is only harder to carry.' },
        { t: 'The iron', pic: pair(['iron']), say: 'The iron block weighs more, but the push does not come from its weight. It comes from the water around it, and that is the same for both blocks: 9.80 N.' },
        { t: 'Both the same', pic: pair(['aluminum', 'iron']), say: 'Yes. Both blocks need the same room in the water, so the water pushes them with the same 9.80 N.' }] },

      { t: 'lab', sim: 'bath', title: 'What the water gives back', intro: 'Drag the block down into the full tank. Watch both scales.' },

      { t: 'text', title: 'Where the push comes from', verdict: true, body: [
        '<p>The water presses harder on the bottom of the block than on its top. What is left over is a push upward. It is called the <b>buoyant force</b>.</p>',
        push,
        '<p>How strong is it? As strong as the weight of the liquid that had to make room. This is <b>Archimedes\u2019 principle</b>:</p>',
        '<div class="eq">*F*_{B} = *\u03c1*_{liquid} *V*_{under} *g* <small>The density of the liquid, and the volume that is under its surface.</small></div>',
        '<p>The block weighs as much as before. The water only carries a part of the weight. If it can carry all of it, the block floats.</p>'] },

      { t: 'lab', sim: 'boat', title: 'A sheet of steel becomes a ship', intro: 'Drag the walls up. (The front wall is drawn like glass, so that you can look in.)' },

      { t: 'text', title: 'Compare the densities', body: [
        '<p>You can tell in advance what will happen. Compare the density of the thing with the density of the liquid. For a ship, take the average density, with all the air inside.</p>',
        '<ul><li><b>Greater</b> than the liquid: it sinks.</li><li><b>The same</b>: it hovers at any depth.</li><li><b>Smaller</b>: it rises, until only a part of it is under the surface.</li></ul>',
        '<div class="eq">' + F('*V*_{under}', '*V*') + ' = ' + F('*\u03c1*_{thing}', '*\u03c1*_{liquid}') + ' <small>For things that float. Ice in sea water: 917\u00a0\u00f7\u00a01,025\u00a0=\u00a00.89, so 89% is under water.</small></div>',
        '<p>Air is a fluid too. It pushes you up with about 1 N, and you do not notice it. But a balloon with helium has a smaller density than air, so it rises.</p>'] },

      { t: 'sort', title: 'A stone in a lake', ask: 'A stone hangs on a rope, completely under water. Which of these changes the buoyant force on it?', cats: ['Changes it', 'Does not change it'], miss: 'Not yet. Which liquid makes room, and how much of it?', items: [
        ['You take a stone twice as large.', 0, 'Twice as much water makes room.'], ['You lower it to twice the depth.', 1, 'The pressure grows above and below by the same amount.'], ['You pull it halfway out of the water.', 0, 'Only the part under water counts.'], ['You take a piece of lead of the same size.', 1, 'The same amount of water makes room.'], ['You do it in the sea instead of the lake.', 0, 'Sea water has a greater density.']] },

      { t: 'example', title: 'Lifting a stone in a lake', ask: 'A stone has a mass of 10.8 kg and a volume of 4.0 L. You lift it under water. How hard must you pull?', steps: [
        ['The weight of the stone.', '*mg* = 10.8 \u00d7 9.80 = 105.8 N'],
        ['4.0 L of water have to make room. They have a mass of 4.0 kg.', '*F*_{B} = 4.0 \u00d7 9.80 = 39.2 N'],
        ['The water carries this part. You carry the rest.', '105.8 N \u2212 39.2 N = 66.6 N'],
        ['When the stone comes out of the water, the help is gone. Then you need all of the 105.8 N.', '']] },

      { t: 'faded', ask: 'A dock floats on plastic barrels. Each barrel has a volume of 0.220 m^{3} and a mass of 9.0 kg. How much can one barrel carry?', lines: [
        { line: 'The buoyant force when the barrel is all under water:', ans: 2156, unit: 'N', traps: [[88.2, 'That is the weight of the barrel. Here you need the weight of the water that makes room.'], [220, 'That is the mass of the water in kg. Its weight is *mg*.']], hint: '*F*_{B} = *\u03c1*_{liquid} *V*_{under} *g*. Water has 1,000 kg in each m^{3}.', steps: ['*F*_{B} = 1,000 \u00d7 0.220 \u00d7 9.80 = 2,156 N'] },
        { line: 'The weight of the barrel:', ans: 88.2, unit: 'N', traps: [[9, 'That is the mass in kilograms. The weight is *mg*.']], hint: 'The weight is *mg*.', steps: ['9.0 \u00d7 9.80 = 88.2 N'] },
        { line: 'The weight that it can carry before it goes under:', ans: 2067.8, unit: 'N', traps: [[2244.2, 'The barrel must also carry itself. So its own weight is subtracted.'], [2156, 'The barrel must also carry itself. What is left for the dock?']], hint: 'The water carries the barrel and the load.', steps: ['2,156 N \u2212 88.2 N = 2,068 N'], say: 'Right. That is the weight of about 211 kg, so three people.' }] },

      { t: 'practice', make: U.fair((r, k) => {
        const g = U.g, LQ = r.pick([['fresh water', 1000], ['fresh water', 1000], ['sea water', 1025]]);
        if (k % 3 === 0) { const [s, m, V, of, is = 'It is', it = 'it'] = r.pick([['An anchor has a mass of ', r.step(20, 60, 5), null, 7800], ['A lead weight of a diver has a mass of ', r.step(2, 8, 1), null, 11300], ['A stone has a mass of ', r.step(5, 40, 1), null, 2700], ['A soccer ball has a mass of 0.43 kg and a volume of 5.6 L. You push it', .43, 5.6, 0], ['A diver with her gear has a mass of ', r.step(80, 110, 5), null, 1010, 'She is', 'her'], ['A sunken statue has a mass of ', r.step(100, 400, 20), null, 8800]]), v = V || +(m / of * 1000).toPrecision(2), F = LQ[1] * v / 1000 * g, mass = +(LQ[1] * v / 1000).toPrecision(6); return { ask: (V ? s : s + m + ' kg and a volume of ' + L.num(v) + ' L. ' + is) + ' completely under ' + LQ[0] + (LQ[1] === 1025 ? ' (1,025 kg/m^{3})' : '') + '. How big is the buoyant force on ' + it + '?', ans: F, unit: 'N', traps: [Math.abs(m / (LQ[1] * v / 1000) - 1) > .04 ? [m * g, 'That is the weight of the thing itself. The buoyant force is the weight of the liquid that makes room.'] : null, LQ[1] === 1025 ? [v * g, 'You used the density of fresh water. Look at the density in the problem.', .021] : null, [LQ[1] * v / 1000, 'That is the mass of the liquid in kg. Its weight is *mg*.']].filter(Boolean), hint: 'How many kilograms of liquid have to make room? 1 L is 0.001 m^{3}. Then take the weight of that liquid.', steps: ['Mass of the liquid: ' + U.fix(LQ[1]) + ' kg/m^{3} \u00d7 ' + L.num(v / 1000) + ' m^{3} = ' + mass + ' kg', '*F*_{B} = ' + mass + ' \u00d7 9.80 = ' + U.num(F, F < 1000 ? 3 : 4) + ' N'] }; }
        if (k % 3 === 1) { const [s, of, lo, hi, st] = r.pick([['a block of granite', 2700, 20, 90, 5], ['a bronze bell', 8800, 40, 200, 10], ['an iron cannon', 7800, 100, 400, 20], ['a concrete block', 2400, 30, 120, 10], ['a marble statue', 2700, 60, 180, 10]]), m = r.step(lo, hi, st), v = +(m / of * 1000).toPrecision(2), W = m * g, B = v * g, T = W - B; return { ask: 'A rope slowly lifts ' + s + ' from the bottom of a lake. The mass is ' + m + ' kg and the volume ' + L.num(v) + ' L. How big is the pull of the rope while everything is still under water?', ans: T, unit: 'N', traps: [B / W > .03 ? [W, 'That is the pull in the air. Under water the buoyant force helps.'] : null, [W + B, 'The water pushes up and helps the rope. So subtract the buoyant force.'], Math.abs(B / T - 1) > .03 ? [B, 'That is the buoyant force, the part that the water carries. The rope carries the rest.'] : null, [m - v, 'That is in kilograms. Multiply by *g*.']].filter(Boolean), hint: 'The water carries a part: the weight of ' + L.num(v) + ' L of water. The rope carries the rest.', steps: ['Weight: ' + m + ' \u00d7 9.80 = ' + U.num(W, 4) + ' N', 'Buoyant force: ' + L.num(v) + ' kg of water \u00d7 9.80 = ' + U.num(B) + ' N', 'Pull of the rope: ' + U.num(W, 4) + ' N \u2212 ' + U.num(B) + ' N = ' + U.num(T, T < 1000 ? 3 : 4) + ' N'] }; }
        const [s, of, liq, l] = r.pick([['A beam of oak', r.step(680, 780, 10), 'fresh water', 1000], ['A log of spruce', r.step(420, 520, 10), 'fresh water', 1000], ['A block of plastic', r.step(880, 960, 10), 'sea water', 1025], ['A piece of cork', r.step(200, 280, 10), 'fresh water', 1000], ['An ice cube', 917, 'orange juice', r.step(1040, 1060, 5)], ['A ball of steel', 7800, 'mercury', 13600], ['A block of pine', r.step(460, 560, 10), 'cooking oil', 920]]), q = of / l * 100; return { ask: s + ' has a density of ' + U.fix(of) + ' kg/m^{3}. It floats in ' + liq + ' (' + U.fix(l) + ' kg/m^{3}). What percentage of it is under the surface?', ans: q, unit: '%', traps: [Math.abs(q - 50) > 1.5 ? [100 - q, 'That is the part above the surface. The question asks for the part below.'] : null, [l / of * 100, 'You divided the other way around. More than 100% cannot be under the surface.'], [of / l, 'That is the part as a decimal number. In percent it is 100 times as large.']].filter(Boolean), hint: 'For things that float, the part under the surface is the density of the thing divided by the density of the liquid.', steps: [U.fix(of) + ' \u00f7 ' + U.fix(l) + ' = ' + L.num(q / 100) + ' = ' + L.num(q) + '%'] };
      }) },

      { t: 'check', qs: [
        { ask: 'A submarine dives from 20 m to 100 m. Its volume stays the same. What happens to the buoyant force?', a: 2, options: [['It grows, because the pressure is much greater there', 'The pressure grows below the submarine. What does it do above the submarine?'], ['It gets smaller, because more water lies on top', 'The water above presses down harder. What does the water below do?'], ['It stays the same', 'Right. The same amount of water makes room at every depth.']] },
        { ask: 'A ship sails from a river into the sea. Sea water is a little denser. What happens?', a: 0, options: [['The ship rises a little.', 'Right. It still needs a push as strong as its weight, and fewer liters of the denser water give it.'], ['The ship sinks in a little deeper.', 'One liter of sea water weighs more. Does the ship need more liters or fewer to be carried?'], ['Nothing changes, because the ship weighs the same.', 'Right about the weight. So the push must be the same too. Does that take as many liters of the denser water?']] },
        { ask: 'An ice cube floats in a glass of water that is full to the brim. What happens when the ice melts?', a: 1, options: [['The glass runs over.', 'A part of the ice stands above the water, but water needs less room than ice. How much water did the ice push aside?'], ['The water stays exactly at the brim.', 'Right. The ice pushed aside as much water as it weighs. That is just the water it turns into.'], ['The water level falls.', 'Ice shrinks when it melts. But a part of it was above the water. How much water did it push aside?']] },
        { ask: 'An empty soda can floats. You crush it into a small lump, and the lump sinks. What has changed?', a: 1, options: [['Its weight', 'It is still the same aluminum, with the same mass. What did you squeeze out?'], ['How much water it can push aside', 'Right. Without the air inside it is small, so the push is too weak to carry it.'], ['The density of the aluminum', 'Aluminum keeps its density of 2.7 g/cm^{3}. What about the can as a whole, with the air inside?']] }] },

      { t: 'book', secs: ['11.7'], look: ['Archimedes\u2019 principle in the words of the book.', 'Why a ship of steel floats, and what its shape has to do with it.', 'How density tells you whether something floats.'], q: { ask: 'A solid block of steel has a volume of 1.0 m^{3}. It is completely under fresh water. How big is the buoyant force on it?', ans: 9800, unit: 'N', traps: [[76440, 'You used the density of steel. What counts is the liquid that makes room: 1,000 kg in each m^{3}.'], [1000, 'That is the mass of the water in kg. Its weight is *mg*.'], [66640, 'That is the pull you need to hold the block. The question asks for the push of the water.']], hint: '1.0 m^{3} of water has to make room. How much does it weigh?', steps: ['*F*_{B} = *\u03c1*_{liquid} *V*_{under} *g* = 1,000 \u00d7 1.0 \u00d7 9.80 = 9,800 N'] } },

      { t: 'tell', ask: 'You lift a big stone in a lake. Under water it is easier. As it comes out of the water, it seems to get heavier and heavier. Explain why.', model: 'The weight of the stone is always the same. But under water, the water pushes the stone up. This push is as strong as the weight of the water that had to make room for the stone, so you only carry the rest. When the stone comes out, less and less of it is under water. Less water makes room, the push gets smaller, and you must carry more of the weight yourself.', points: ['The weight of the stone does not change.', 'The water pushes up with the weight of the water that had to make room.', 'As the stone comes out, less water makes room, so the push gets smaller.'] }
    ]
  });
})();
