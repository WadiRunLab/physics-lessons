/* The finale. A scale for single atoms, a sorting line for scrap, what works with which kind of magnetism, looking back. OpenStax 22.5 and 22.11 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u12, F = L.frac, el = L.el, TAU = D.TAU, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- experiment 1: a scale for atoms ---------- lengths in cm. Ions with one plus charge come up through a slit at x = 0 with 2.0e5 m/s. The field points toward you, so they bend to the right and land at x = 2r.
     r = m v / (q B): 0.415 cm for each u at 0.50 T. The chamber is half a disc with the radius 22 around x = 20, so circles with r > 21 end at its wall. */
  const SPEED = 2e5, ONE = [20, 28, 32, 40, 44], TWO = [58, 64], GAS = {
    4: ['helium', ''], 20: ['neon', 'It is neon, the gas in signs that glow red.'], 28: ['nitrogen', 'It is nitrogen. Almost four fifths of the air is nitrogen.'], 32: ['oxygen', 'It is oxygen, the part of the air that keeps you alive.'], 40: ['argon', 'It is argon. Welders use it to keep the air away from hot metal.'],
    44: ['carbon dioxide', 'It is carbon dioxide, the gas in the bubbles of soda.'], 58: ['butane', 'It is butane, the fuel in lighters and camping stoves.'], 64: ['sulfur dioxide', 'It is sulfur dioxide. It keeps dried fruit from turning brown.'] };
  U.gas = m => m && m.a != null ? { A: ONE[m.a], name: GAS[ONE[m.a]][0], ok: !!(m.ok && m.ok.one), A2: TWO[m.b], name2: GAS[TWO[m.b]][0], ok2: !!(m.ok && m.ok.two) } : null;
  L.sims.spectro = lab => {
    let ions = [], n = {}, far = {}, sparks = [], emit = 0, acc = 0, lost = false, told = false;
    const own = () => { const m = lab.memo; if (m.a == null) { m.a = Math.floor(lab.rnd() * ONE.length) % ONE.length; m.b = Math.floor(lab.rnd() * TWO.length) % TWO.length; } return m; }, list = () => ({ he: [4], one: [ONE[own().a]], two: [TWO[own().b]], cl: [35, 37] })[lab.v.gas], goal = () => lab.v.gas === 'cl' ? 37 : list()[0], rad = A => A * U.u * SPEED / (U.e * lab.v.B) * 100, spots = () => list().filter(A => (n[A] || 0) > 2), solved = () => !!(own().ok && lab.memo.ok[lab.v.gas]), clear = () => { ions = []; n = {}; far = {}; sparks = []; emit = acc = 0; lost = told = false; };
    const near = (y, x, k) => Math.abs(y - x) <= (k || .025) * x;
    const why = (y, A) => {
      const B = lab.v.B; if (y >= 199.9) return 'That is far too much. Is the radius in meters?'; if (lab.v.gas === 'cl' && near(y, 35)) return 'That is the mass of the lighter ions. The heavier ones fly in the bigger circle.';
      if (near(y, 2 * A)) return 'That is twice too much. The ions fly half a circle, so you read its diameter. The radius is half of it.'; if (Math.abs(B - .5) > .01 && near(y, A * .5 / B)) return 'You used 0.50 T. But now the field is ' + L.fix(B, 2) + ' T.'; if (near(y, A / 2)) return 'That is half of the right mass. Take half of the distance only once.';
      if (near(y, A * 1.66) || near(y, A * .166)) return 'These are the kilograms, without the power of ten. Divide the mass by 1.66 \u00d7 10^{\u221227} kg, and you get it in u.'; return 'Not yet. Take half of the distance as the radius, in meters. *m* = *qBr*/*v* gives the mass in kilograms. Then divide it by 1.66 \u00d7 10^{\u221227} kg.';
    };
    return {
      controls: [
        { k: 'gas', type: 'pick', name: 'Bottle', def: 'he', options: [['he', 'Helium'], ['one', '1'], ['two', '2'], ['cl', 'Chlorine']] },
        { k: 'B', name: 'Magnetic field', min: .1, max: .9, step: .05, jump: .1, def: .5, unit: 'T', dec: 2 },
        { k: 'go', type: 'button', name: 'Send the ions', main: true, press() { clear(); emit = 2.2; lab.note(''); } },
        { k: 'm', name: 'Mass of one ion', min: 0, max: 200, step: .1, jump: 1, def: 0, unit: 'u', dec: 1, typed: true },
        { k: 'ok', type: 'button', name: 'Check my mass', press() {
          const y = lab.v.m, A = goal(), g = lab.v.gas; if (!spots().length) { lab.note(lost ? 'These ions hit the wall. They must land on the detector first.' : 'Send the ions first, and see where they land.', 'no'); return; } if (!(y > 0)) { lab.note('Work out the mass in u, type it in, and then check it.', 'no'); return; }
          if (Math.abs(y - A) <= A * (.018 + .05 / (2 * rad(A)))) { own().ok = Object.assign(lab.memo.ok || {}, { [g]: 1 }); lab.save(); lab.note(''); lab.hit(g); } else lab.note(why(y, A), 'no');
        } }],
      change(k) { if (k === 'gas' || k === 'B') { clear(); lab.note(''); } if (k === 'gas') lab.set('m', 0); },
      meters: [{ name: 'Speed', val: () => '2.0 \u00d7 10^{5}\u00a0m/s' }, { name: 'Charge of one', val: () => '1.60 \u00d7 10^{\u221219}\u00a0C' }, { name: 'Slit to spot', val: () => { const s = spots(); return s.length ? s.map(A => L.fix(2 * rad(A), 1)).join(' and ') + '\u00a0cm' : 'no spot'; } }],
      tasks: [
        { id: 'he', ask: 'Test the machine with helium. You know the right result: 4.0 u. Send the ions, read how far from the slit they land, and work out their mass. Type it in and check it.', say: 'The machine works, and your calculation too. Now you can weigh something that you do not know.', hint: 'The ions fly half a circle. So you read its diameter, not its radius. Then use *m* = *qBr*/*v* with the radius in meters, and divide by 1.66 \u00d7 10^{\u221227} kg.' },
        { id: 'one', ask: 'Bottle 1 has lost its label. What is the mass of one ion, in u?', say: () => { const A = ONE[own().a]; return GAS[A][1] + ' One particle has a mass of ' + A + ' u.'; }, hint: 'Take the same steps as with helium. Only the radius is different. Compare your result with the list above.' },
        { id: 'two', ask: 'The ions of bottle 2 do not land on the detector. Change that, and then find their mass.', say: () => { const A = TWO[own().b]; return GAS[A][1] + ' One particle has a mass of ' + A + ' u.'; }, hint: 'Their circle is too big for the chamber. A stronger field makes it smaller. Use the new field in your calculation.' },
        { id: 'cl', ask: 'The last bottle holds chlorine, split into single atoms. There are two spots. What is the mass of the heavier ions, in u?', say: 'It is 37 u. The lighter ions have a mass of 35 u, and yet both are chlorine. Such twins are called isotopes: the same kind of atom, but with a different mass. Many gases have rare heavier twins, neon for example. The machine leaves them out.', hint: 'The heavier ions fly in the bigger circle.' }],
      height: w => w < 600 ? 292 : 400,
      describe: () => 'A flat chamber, shaped like half a disc, in a magnetic field of ' + L.fix(lab.v.B, 2) + ' tesla that points toward you. Ions come up through a slit at its left end, fly half a circle to the right and come down on a detector. ' + (spots().length ? spots().map(A => 'A spot lies ' + L.fix(2 * rad(A), 1) + ' cm from the slit.').join(' ') : lost ? 'The ions hit the wall of the chamber.' : 'There is no spot yet.') + ' The gas bottle ' + (lab.v.gas === 'he' ? 'holds helium.' : lab.v.gas === 'cl' ? 'holds chlorine.' : solved() ? 'holds ' + GAS[goal()][0] + '.' : 'has no label.'),
      tick(dt) {
        if (emit > 0) { emit -= dt; acc += dt; while (acc > .07) { acc -= .07; const l = list(), A = l.length > 1 && lab.rnd() < .25 ? l[1] : l[0]; ions.push({ A, r: rad(A) * (1 + (lab.rnd() - .5) * .006), s: 0 }); } }
        ions.forEach(q => { q.s += 36 * dt; const a = q.s / q.r; if (a >= Math.PI) { n[q.A] = (n[q.A] || 0) + 1; far[q.A] = Math.PI; q.off = 1; } else { const x = q.r - q.r * Math.cos(a), y = q.r * Math.sin(a); far[q.A] = Math.max(far[q.A] || 0, a); if (Math.hypot(x - 20, y) >= 22) { sparks.push([x, y, 1]); q.off = 1; lost = true; } } }); ions = ions.filter(q => !q.off); sparks.forEach(s => { s[2] -= dt * 1.6; }); sparks = sparks.filter(s => s[2] > 0);
        if (lost && !told && emit <= 0) { told = true; lab.note('The ions hit the wall of the chamber. Nothing lands on the detector.', 'no'); } return emit > 0 || ions.length > 0 || sparks.length > 0;
      },
      draw(g, w, h) {
        const sm = w < 600, S = Math.min((w - 20) / 46.4, (h - 92) / 23.4), x0 = (w - 46.4 * S) / 2 + 3.2 * S, y0 = h - 84, X = v => x0 + v * S, Y = v => y0 - v * S, cx = X(20), b = lab.v.B / .9, half = (r, f) => { g.beginPath(); g.arc(cx, y0, r * S, Math.PI, TAU); g.closePath(); g.fillStyle = f; g.fill(); }, COL = { 35: '#a5ee8c', 37: '#ffd977' }, col = A => COL[A] || '#7fe0ff';
        g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0d0f1a', '#06070c']); g.fillRect(0, 0, w, h); D.glow(g, cx, y0 - 8 * S, 30 * S, [120, 120, 210], .2);
        /* the chamber and the field in it */
        half(23.2, D.fade(g, 0, Y(23.2), 0, y0, ['#c3cadd', '#6b738d', '#383d54'])); half(22.3, '#0b0c15'); const f = g.createRadialGradient(cx, y0, 2 * S, cx, y0, 22 * S); f.addColorStop(0, U.mix('#14162a', '#2b2560', b)); f.addColorStop(1, '#0c0d19'); half(22, f);
        for (let y = 1.9; y < 22; y += 3.5) for (let x = -1.2; x < 42; x += 3.5) if (Math.hypot(x - 20, y) < 21) U.toward(g, X(x), Y(y), sm ? 3.6 : 5.4, 'rgba(178,164,255,' + (.12 + .5 * b).toFixed(2) + ')');
        /* detector and slit */
        D.box(g, X(-3.2), y0, 2.5 * S, 7, 1, '#6b738d'); D.box(g, X(.7), y0, 42.5 * S, 7, 2, D.fade(g, 0, y0, 0, y0 + 7, ['#f4e6b8', '#a88b45'])); for (let i = 0; i <= 42; i++) D.line(g, X(i), y0 + 9, X(i), y0 + (i % 5 ? 12 : 16), '#aab1c8', 1); for (let i = 10; i <= 40; i += sm ? 10 : 5) D.text(g, i + (i === 40 ? ' cm' : ''), X(i), y0 + 25, { a: 'center', s: 13 });
        /* ways, ions, spots */
        list().forEach((A, i) => { const r = rad(A), e = far[A]; if (!e) return; g.beginPath(); g.arc(X(r), y0, r * S, Math.PI, Math.PI + e); g.strokeStyle = col(A); g.globalAlpha = .42; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; const k = n[A] || 0, d = X(2 * r); if (!k) return; D.glow(g, d, y0 + 2, 9 + Math.min(16, k * .8), [255, 244, 190], Math.min(1, .3 + k * .05)); D.box(g, d - 2.5, y0 - 1, 5, 9, 1, '#fffdf0');
          const y = y0 - 13 - i * 21, wide = d - X(0) > 84, t = L.fix(2 * r, 1) + ' cm'; D.line(g, X(0), y, d, y, '#fff', 1.4); [X(0), d].forEach(p => D.line(g, p, y - 5, p, y + 5, '#fff', 1.4)); const mx = (X(0) + d) / 2 + (i ? 34 : -34) * (list().length - 1); if (wide) D.box(g, mx - 34, y - 9, 68, 18, 4, '#17173a'); D.text(g, t, wide ? mx : d + 9, y + .5, { a: wide ? 'center' : 'left', s: 14, b: 700, c: col(A), halo: '#12132a' }); });
        ions.forEach(q => { const a = q.s / q.r, x = X(q.r - q.r * Math.cos(a)), y = Y(q.r * Math.sin(a)); D.glow(g, x, y, 9, [170, 235, 255], .55); D.dot(g, x, y, 2.8, '#fff'); }); sparks.forEach(s => D.glow(g, X(s[0]), Y(s[1]), 13, [255, 150, 90], s[2]));
        /* the box that makes the ions, and the bottle */
        const bx = X(0) + 50, bw = Math.min(226, w - bx - 12), by = y0 + 40, bh = 37, mid = by + bh / 2, body = { he: '#a8794f', cl: '#8ea53a' }[lab.v.gas] || '#6f7c96', ok = lab.v.gas === 'he' || lab.v.gas === 'cl' || solved(), name = lab.v.gas === 'cl' ? 'chlorine' : ok ? GAS[goal()][0] + ', ' + goal() + ' u' : '?'; D.path(g, [[X(0), y0 + 30], [X(0), mid], [bx, mid]], '#10121b', 7); D.path(g, [[X(0), y0 + 30], [X(0), mid], [bx, mid]], '#c98a55', 3.4); if (emit > 0) D.glow(g, X(0), y0 + 4, 16, [150, 230, 255], .8); D.line(g, X(0), y0 + 12, X(0), y0, 'rgba(160,235,255,' + (emit > 0 ? .9 : .25) + ')', 3);
        D.box(g, X(0) - 18, y0 + 10, 36, 22, 4, D.fade(g, 0, y0 + 10, 0, y0 + 32, ['#5d6684', '#2c3148']), '#8d96b3', 1); D.text(g, 'ions', X(0), y0 + 21.5, { a: 'center', s: 12.5, b: 650, c: '#fff' });
        D.box(g, bx - 1, mid - 7, 16, 14, 2, D.fade(g, 0, mid - 7, 0, mid + 7, ['#f1d489', '#8a6a24'])); D.box(g, bx + 5, mid - 15, 6, 9, 1, '#c33'); D.box(g, bx + 12, by, bw - 12, bh, 13, D.fade(g, 0, by, 0, by + bh, [D.shade(body, -.2), D.shade(body, .5), body, D.shade(body, -.6)])); const lw = bw * .74, lx = bx + 12 + (bw - 12 - lw) / 2 + 3; D.box(g, lx, by + 6, lw, bh - 12, 2, '#f3efe2', 'rgba(60,50,30,.5)', 1); D.text(g, name, lx + lw / 2, mid + .5, { a: 'center', s: ok ? 14 : 18, b: 700, c: '#2b2718' });
        U.toward(g, 15, 14, 6, '#c2b4ff'); D.text(g, 'field toward you', 27, 14.5, { s: 13, c: '#d6ccff' });
      }
    };
  };

  /* ---------- experiment 2: a sorting line ---------- lengths in m, seen from the side. The belt moves at 0.80 m/s. A steel can jumps up when the magnet pulls harder than its weight.
     The wheel in the end of the belt carries magnets. Its turning field makes currents in the metals and pushes them away. The push grows with the spin. For the same push of the field, aluminum gets about twice the speed of copper: copper conducts better, but it is 3.3 times as heavy. */
  const BELT = 1.12, END = 2.5, GOING = .8, MAG = [.98, 1.62], FACE = 1.68, NEED = 5, THROW = { al: 1, cu: .56 }, RISE = .6, BIN = { fe: [.9, 1.7], pl: [2.66, 3.36], me: [3.42, 4.6] }, RIM = .5, HOME = { fe: 'fe', pl: 'pl', al: 'me', cu: 'me' }, LOT = ['fe', 'pl', 'al', 'cu', 'al', 'fe', 'pl', 'cu', 'fe', 'al', 'pl', 'cu'], SIZE = .21;
  const item = (g, k, x, y, s, a) => {
    g.save(); g.translate(x, y); g.rotate(a || 0); const u = s / 2, can = (hw, hh, body, band, lid) => { D.box(g, -hw, -hh, 2 * hw, 2 * hh, s * .1, D.fade(g, -hw, 0, hw, 0, [D.shade(body, -.55), D.shade(body, .35), body, D.shade(body, -.6)]), 'rgba(0,0,0,.55)', 1); g.fillStyle = D.fade(g, -hw, 0, hw, 0, [D.shade(band, -.45), D.shade(band, .3), D.shade(band, -.5)]); g.fillRect(-hw + .5, -hh * .55, 2 * hw - 1, hh * 1.1); D.box(g, -hw + s * .04, -hh - s * .02, 2 * hw - s * .08, s * .1, s * .04, lid); };
    if (k === 'fe') can(u * .74, u * .82, '#aeb6c8', '#d8b04a', '#e6eaf4'); if (k === 'al') can(u * .56, u * .98, '#cfd6e4', '#35b56e', '#f4f7fd');
    if (k === 'cu') { g.lineJoin = 'round'; g.lineCap = 'round'; [[s * .36, '#5d2c10'], [s * .28, '#d5763a'], [s * .09, '#ffc496']].forEach(([l, c], i) => { g.beginPath(); g.moveTo(-u * .72, u * .62 - (i === 2 ? s * .06 : 0)); g.lineTo(u * .3, u * .62 - (i === 2 ? s * .06 : 0)); g.lineTo(u * .5 - (i === 2 ? s * .05 : 0), u * .3); g.lineTo(u * .5 - (i === 2 ? s * .05 : 0), -u * .8); g.strokeStyle = c; g.lineWidth = l; g.stroke(); }); g.lineJoin = 'miter'; g.lineCap = 'butt'; }
    if (k === 'pl') { D.box(g, -u * .22, -u * 1.08, u * .44, u * .3, 1, '#f4f6fb', 'rgba(0,0,0,.4)', 1); g.beginPath(); g.moveTo(-u * .2, -u * .8); g.quadraticCurveTo(-u * .6, -u * .5, -u * .56, -u * .1); g.lineTo(-u * .56, u * .95); g.lineTo(u * .56, u * .95); g.lineTo(u * .56, -u * .1); g.quadraticCurveTo(u * .6, -u * .5, u * .2, -u * .8); g.closePath(); g.fillStyle = D.fade(g, -u * .6, 0, u * .6, 0, ['rgba(90,160,235,.75)', 'rgba(200,232,255,.85)', 'rgba(80,140,225,.8)']); g.fill(); g.strokeStyle = 'rgba(10,30,70,.6)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-u * .56, u * .05, u * 1.12, u * .42); } g.restore();
  };
  L.sims.scrap = lab => {
    let P = [], t = 0, run = false, over = false, spin = 0, moved = 0;
    const right = k => P.filter(p => p.bin && p.bin === HOME[p.k] && (!k || p.k === k)).length, wrong = () => P.filter(p => p.bin && p.bin !== HOME[p.k]).length, pull = () => (lab.v.I / NEED) ** 2;
    const land = (p, bin) => { p.bin = bin; p.st = 'in'; p.slot = P.filter(q => q !== p && q.bin === bin).length; p.at = 0; };
    const slot = p => { if (p.bin === 'no') return [clamp(p.x, 1.9, 4.66), SIZE * .4]; const [a, b] = BIN[p.bin], m = Math.floor((b - a - .06) / (SIZE + .02)), j = p.slot; return [a + .03 + (SIZE + .02) * (j % m + .5) + (Math.floor(j / m) % 2) * .05, SIZE * .52 + Math.floor(j / m) * SIZE * .86]; };
    const finish = () => {
      run = false; over = true; const r = right(), M = lab.memo; if (r > (M.best || 0)) { M.best = r; lab.save(); lab.drawTasks(); } const bad = P.filter(p => p.bin !== HOME[p.k]).map(p => p.k + p.bin), has = q => bad.includes(q); if (r === LOT.length) { lab.note('12 of 12 sorted right.', 'ok'); return; }
      lab.note(r + ' of 12 sorted right. ' + (has('feno') || has('fepl') || has('feme') ? 'Steel cans passed under the magnet and stuck to the wheel. The magnet is too weak.' : has('alno') || has('cuno') ? 'Aluminum flew over the last bin. The wheel turns too fast.' : has('alpl') ? 'Aluminum and copper fell to the plastic. The wheel has to throw them farther.' : 'Copper fell to the plastic. It needs a stronger push.'), 'no');
    };
    return {
      controls: [
        { k: 'I', name: 'Current of the magnet', min: 0, max: 10, step: .5, jump: 1, def: 2, unit: 'A', dec: 1 },
        { k: 'n', name: 'Spin of the wheel', min: 0, max: 4000, step: 100, jump: 500, def: 0, show: v => U.th(v) + '\u00a0turns per minute' },
        { k: 'go', type: 'button', name: 'Start the belt', main: true, press() { P = LOT.map((k, i) => ({ k, i, x: .3, y: BELT + .42, vx: 0, vy: 0, a: 0, st: 'wait', t0: .2 + i * .72 })); t = 0; run = true; over = false; lab.note(''); } }],
      change() {},
      meters: [{ name: 'Sorted right', val: () => right() + ' of 12' }, { name: 'In the wrong place', val: () => String(wrong()) }],
      tasks: [
        { id: 'steel', ask: 'Get all three steel cans into the first bin.', count: () => right('fe') + ' of 3', when: () => right('fe') === 3, hold: .1, say: 'The magnet lifts only the steel. Aluminum, copper and plastic pass under it.', hint: 'More current makes a stronger magnet.' },
        { id: 'al', ask: 'There are magnets in the wheel at the end of the belt. Let it spin. Which pieces does it throw? Get an aluminum can into the last bin.', when: () => right('al') > 0, hold: .1, say: 'The spinning magnets make currents in the aluminum and push it away. Plastic just falls.', hint: 'The faster the wheel turns, the faster its field changes.' },
        { id: 'all', ask: 'Sort all 12 pieces right in one run.', count: () => 'best: ' + (lab.memo.best || 0) + ' of 12', when: () => over && right() === 12, hold: .1, say: 'Twelve of twelve. This is how recycling plants sort cans.', hint: 'Copper is heavier than aluminum and flies less far. Find a spin that is right for both.' }],
      height: w => w < 600 ? 262 : 405,
      describe: () => 'A belt carries steel cans, aluminum cans, copper pipes and plastic bottles to the right. An electromagnet with ' + L.fix(lab.v.I, 1) + ' amperes hangs above it. A wheel with magnets at the end of the belt makes ' + U.th(lab.v.n) + ' turns per minute. Three bins stand below: for steel, for plastic and for other metals. ' + (P.length ? right() + ' of 12 pieces are sorted right, ' + wrong() + ' are in the wrong place.' : 'The belt stands still.'),
      tick(dt) {
        if (lab.v.n && !L.calm()) spin += dt * 3 * lab.v.n / 4000; if (run) { t += dt; moved += GOING * dt; }
        P.forEach(p => {
          if (p.st === 'in') { p.at = Math.min(1, p.at + dt * 5); return; } if (p.st === 'wait') { if (t >= p.t0) p.st = 'chute'; else return; }
          if (p.st === 'chute') { p.vy -= 9.8 * dt; p.y += p.vy * dt; if (p.y <= BELT + SIZE / 2) { p.y = BELT + SIZE / 2; p.vy = 0; p.st = 'belt'; } return; }
          if (p.st === 'belt') { p.x += GOING * dt; if (p.k === 'fe' && p.x > MAG[0] + .06 && p.x < MAG[1] - .2 && pull() >= 1) { p.st = 'up'; p.vy = 0; } else if (p.x >= END) { if (p.k === 'fe') { p.st = 'stick'; p.at = 0; } else { const v = (THROW[p.k] || 0) * lab.v.n / 1000 * (1 + ((p.i * 7) % 5 - 2) * .012); p.st = 'fly'; p.vx = GOING + v * Math.cos(RISE); p.vy = v * Math.sin(RISE); p.w = v * 2.2; } } return; }
          if (p.st === 'up') { p.x += GOING * dt * .7; p.vy += 9.8 * (1.6 * pull() - 1) * dt; p.y += p.vy * dt; if (p.y >= FACE - SIZE / 2) { p.y = FACE - SIZE / 2; p.st = 'held'; p.at = 0; } return; }
          if (p.st === 'held') { p.at += dt; if (p.at > .6) { p.st = 'drop'; p.vy = 0; } return; }
          if (p.st === 'drop') { p.vy -= 9.8 * dt; p.y += p.vy * dt; if (p.y <= RIM) land(p, 'fe'); return; }
          if (p.st === 'stick') { p.at += dt; const a = Math.PI / 2 - Math.min(1, p.at / .8) * Math.PI, r = .17 + SIZE / 2; p.x = END + r * Math.cos(a); p.y = BELT - .17 + r * Math.sin(a); p.a = Math.PI / 2 - a; if (p.at > 1) { p.st = 'fly'; p.vx = -.25; p.vy = 0; p.w = 0; } return; }
          if (p.w > .5) (p.way = p.way || []).push([p.x, p.y]); p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.w || 0) * dt; if (p.y <= RIM && p.x > BIN.pl[0]) { if (p.x < 3.39) land(p, 'pl'); else if (p.x < BIN.me[1]) land(p, 'me'); } if (p.st === 'fly' && p.y <= SIZE * .4) land(p, 'no');
        });
        if (run && P.length && P.every(p => p.st === 'in' && p.at >= 1)) finish(); return run || (lab.v.n > 0 && !L.calm());
      },
      draw(g, w, h) {
        const sm = w < 600, S = Math.min((w - 6) / 4.66, (h - 56) / 2.06), fl = h - 24, x0 = (w - 4.66 * S) / 2, X = v => x0 + v * S, Y = v => fl - v * S, sz = Math.max(SIZE * S, 19), k = pull(), on = lab.v.I / 10;
        g.fillStyle = D.fade(g, 0, 0, 0, fl, ['#0b0e18', '#1b2133']); g.fillRect(0, 0, w, fl); g.fillStyle = D.fade(g, 0, fl, 0, h, ['#3a3e4e', '#171922']); g.fillRect(0, fl, w, h - fl); D.line(g, 0, fl, w, fl, '#7b8096', 1.4); D.glow(g, w * .5, 0, w * .5, [255, 226, 176], .16);
        /* the bins for plastic and for the other metals: back walls */
        const back = q => D.box(g, X(BIN[q][0]), Y(RIM), (BIN[q][1] - BIN[q][0]) * S, RIM * S, 2, 'rgba(10,12,20,.75)'), front = (q, c) => { const a = X(BIN[q][0]), b = (BIN[q][1] - BIN[q][0]) * S; D.box(g, a, Y(RIM), b, RIM * S, 2, c + '2e', c, 2); D.line(g, a, Y(RIM), a + b, Y(RIM), c, 3); }; back('pl'); back('me'); back('fe');
        /* frame and belt */
        [.55, 2.1].forEach(x => { D.line(g, X(x), Y(BELT - .3), X(x - .1), fl, '#555c75', 5); D.line(g, X(x), Y(BELT - .3), X(x + .1), fl, '#555c75', 5); }); const r = .17 * S, ya = Y(BELT - .17), xa = X(.22), xe = X(END); g.beginPath(); g.arc(xa, ya, r, Math.PI / 2, Math.PI * 1.5); g.lineTo(xe, ya - r); g.arc(xe, ya, r, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fillStyle = '#20232f'; g.fill(); g.strokeStyle = '#6d748c'; g.lineWidth = Math.max(3, S * .035); g.stroke(); for (let u = moved % .16; u < END - .22; u += .16) D.line(g, X(.22 + u), Y(BELT) - 1.5, X(.22 + u) - 3, Y(BELT) + 2, '#c5cbdd', 1.4); D.dot(g, xa, ya, r * .55, '#4d546c'); D.dot(g, xa, ya, r * .2, '#c5cbdd');
        /* the wheel with its magnets */
        for (let i = 0; i < 8; i++) { const a = spin + i * TAU / 8; g.beginPath(); g.moveTo(xe, ya); g.arc(xe, ya, r * .84, a, a + TAU / 8); g.closePath(); g.fillStyle = i % 2 ? U.RED : U.BLUE; g.fill(); } D.dot(g, xe, ya, r * .3, '#e4e8f4'); if (lab.v.n) D.glow(g, xe, ya - r * .4, r * (1.4 + lab.v.n / 2500), [190, 170, 255], .15 + .4 * lab.v.n / 4000);
        /* the electromagnet */
        const m0 = X(MAG[0]), mw = (MAG[1] - MAG[0]) * S, my = Y(FACE), mh = Math.min(.34 * S, my - 34); if (on) { g.save(); g.globalAlpha = .1 + .5 * on; g.fillStyle = D.fade(g, 0, my, 0, Y(BELT), ['rgba(170,150,255,.75)', 'rgba(170,150,255,.05)']); g.beginPath(); g.moveTo(m0 + mw * .08, my); g.lineTo(m0 + mw * .92, my); g.lineTo(m0 + mw * 1.02, Y(BELT)); g.lineTo(m0 - mw * .02, Y(BELT)); g.closePath(); g.fill(); g.restore(); }
        [.2, .8].forEach(q => D.line(g, m0 + mw * q, 26, m0 + mw * q, my - mh, '#8d95ac', 2.4)); D.box(g, m0, my - mh, mw, mh * .24, 2, D.fade(g, 0, my - mh, 0, my - mh * .7, ['#aeb6cb', '#565d76'])); D.box(g, m0, my - mh * .22, mw, mh * .22, 2, D.fade(g, 0, my - mh * .22, 0, my, ['#aeb6cb', '#565d76'])); const wn = sm ? 9 : 13; for (let i = 0; i < wn; i++) D.box(g, m0 + mw * (.04 + .92 * i / wn), my - mh * .76, mw * .92 / wn - 1, mh * .54, 2, D.fade(g, 0, my - mh * .76, 0, my - mh * .22, [D.shade('#e0925a', .1 + .4 * on), '#6a3212'])); if (on) D.glow(g, m0 + mw / 2, my - mh / 2, mw * .8, [255, 200, 120], .1 + .3 * on);
        /* the ways of the pieces that the wheel has thrown, and two names */
        P.forEach(p => { if (p.way) D.path(g, p.way.filter((_, i) => i % 2 === 0).map(q => [X(q[0]), Y(q[1])]), p.k === 'al' ? 'rgba(110,230,150,.38)' : 'rgba(255,170,100,.42)', 1.5, [2, 5]); });
        D.text(g, 'electromagnet', m0 + mw + 9, my - mh / 2, { s: 13, c: '#dfe3f2', halo: '#0d111d' }); const wy = Y(BELT + .47); D.line(g, xe, wy + 9, xe, ya - r - SIZE * S - 3, 'rgba(223,227,242,.45)', 1); D.text(g, 'wheel with magnets', xe, wy, { a: 'center', s: 13, c: '#dfe3f2', halo: '#0d111d' });
        /* the pieces: first those behind the glass of the bins, then the rest */
        const put = p => { if (p.st === 'wait') return; if (p.st === 'in') { const q = slot(p), u = p.at, s = u * u * (3 - 2 * u); item(g, p.k, X(p.x + (q[0] - p.x) * s), Y(p.y + (q[1] - p.y) * s), sz, p.a * (1 - s) + (p.k === 'pl' || p.bin === 'no' ? 1.57 : .15 * ((p.i * 5) % 3 - 1)) * s); return; } const c = p.st === 'held' ? Math.min(1, p.at / .5) : p.st === 'drop' ? 1 : 0; item(g, p.k, X(p.x + (1.3 - p.x) * .5 * c), Y(p.y) + (p.st === 'belt' || p.st === 'chute' ? (SIZE * S - sz) / 2 : 0), sz * (1 + .14 * c), p.a); };
        P.filter(p => p.st === 'in' && p.bin !== 'fe').forEach(put); front('pl', '#4d8df0'); front('me', '#e39a4a'); P.filter(p => p.st !== 'in' && p.st !== 'drop' && p.st !== 'held').forEach(put); P.filter(p => p.bin === 'fe' || p.st === 'drop' || p.st === 'held').forEach(put); front('fe', '#c5cbdd');
        /* the hopper */
        const hx = X(.3), hy = Y(BELT + .4), hw = .2 * S, ht = Math.min(.42 * S, hy - 34), left = P.length ? P.filter(p => p.st === 'wait').length : LOT.length; [['al', -.13, -.4], ['fe', .02, .3], ['pl', .15, .5], ['cu', -.05, .9]].slice(0, left).forEach(([q, dx, a], i) => item(g, q, hx + dx * S, hy - ht - (i === 3 ? .1 : .015) * S, sz * .92, a)); g.beginPath(); g.moveTo(hx - hw * 1.35, hy - ht); g.lineTo(hx + hw * 1.35, hy - ht); g.lineTo(hx + hw * .68, hy); g.lineTo(hx - hw * .68, hy); g.closePath(); g.fillStyle = D.fade(g, hx - hw, 0, hx + hw, 0, ['#39405a', '#7f88a6', '#2b3048']); g.fill(); g.strokeStyle = '#a5adc6'; g.lineWidth = 1.4; g.stroke();
        /* names */
        [['fe', 'steel'], ['al', 'aluminum'], ['cu', 'copper'], ['pl', 'plastic']].forEach(([q, n], i) => { const x = (sm ? [12, 92, 201, 290][i] : w / 2 - 250 + i * 132 + (i > 1 ? 14 : 0)); item(g, q, x + 4, 14, 18); D.text(g, n, x + 18, 14.5, { s: 13, c: '#eef1fa' }); });
        [['fe', 'steel'], ['pl', 'plastic'], ['me', 'other metals']].forEach(([q, n]) => D.text(g, n, X((BIN[q][0] + BIN[q][1]) / 2), fl + 12, { a: 'center', s: 13, b: 650, c: '#fff' }));
      }
    };
  };

  const GASES = () => L.table('Masses of some gas particles', ['Gas', 'Mass of one particle'], [['Helium', '4 u'], ['Methane', '16 u'], ['Neon', '20 u'], ['Nitrogen', '28 u'], ['Oxygen', '32 u'], ['Argon', '40 u'], ['Carbon dioxide', '44 u'], ['Butane', '58 u'], ['Sulfur dioxide', '64 u']]);

  L.stop({
    id: 'finale', title: 'Which gas is in the bottle?', why: 'A gas bottle has lost its label. You cannot see what is inside, and smelling it could be dangerous. Can a magnet tell you?', min: 35, last: true,
    gist: 'You can now explain what magnets do, where magnetism comes from, how a motor turns and how a generator makes electricity.',
    blocks: [
      { t: 'text', title: 'How to weigh an atom', body: [
        '<p>To find out what a gas is, you can weigh its particles, one by one. The machine for this is called a <b>mass spectrometer</b>. First it takes one electron away from each particle. What is left has one plus charge and is called an <b>ion</b>. Then the ions fly into a magnetic field, all with the same speed.</p>',
        '<p>In the field they fly in circles (stop 4). The heavier the ion, the bigger the circle:</p>',
        '<div class="eq">*r* = ' + F('*mv*', '*qB*') + ', so *m* = ' + F('*qBr*', '*v*') + ' <small>With *r* in meters, *m* comes out in kilograms.</small></div>',
        '<p>For atoms, a kilogram is much too big. So we use the <b>atomic mass unit</b>: 1\u00a0u = 1.66\u00a0\u00d7\u00a010^{\u221227}\u00a0kg. To get the mass in u, divide the kilograms by this number.</p>',
        host => host.append(GASES())] },

      { t: 'lab', sim: 'spectro', title: 'A scale for atoms', nav: 'The scale', intro: 'The ions come up through the slit on the left and land on the detector. A number shows how far away. Take a pocket calculator and paper: here you do the detective work yourself.' },

      { t: 'lab', sim: 'scrap', title: 'The sorting line', nav: 'The sorting line', intro: 'A recycling plant gets everything mixed: steel cans, aluminum cans, copper pipes and plastic bottles. An electromagnet and a wheel with magnets have to sort them. You set both.' },

      { t: 'text', title: 'Three ideas in one machine', body: [
        '<p>The sorting line uses half of this unit. Of all these pieces, only the steel cans stick to a magnet (stop 1). A current makes the magnet as strong as you need it (stop 3). And a field that changes fast makes currents in aluminum and copper, and pushes both away (stop 6).</p>',
        '<p>Why does aluminum fly farther than copper? The currents in copper are even stronger. But a piece of copper is more than three times as heavy as an aluminum piece of the same size.</p>'] },

      { t: 'sort', title: 'What kind of magnetism is at work?', ask: 'Put each thing in its box.', cats: ['A permanent magnet', 'A magnet made by a current', 'A changing field makes a voltage'], miss: 'Not this one. Ask: does it need a current to be a magnet? Or does it make a voltage?', items: [
        ['The needle of a compass', 0, 'The needle is a small magnet that can turn. It needs no battery.'],
        ['A crane that lifts old cars', 1, 'It has to let go again, so its magnet must have a switch.'],
        ['The pad that charges a phone', 2, 'The field of the pad changes all the time. That makes a voltage in the coil of the phone.'],
        ['The seal that keeps a refrigerator door closed', 0, 'It holds day and night, even when the power is out.'],
        ['The scanner in a hospital that makes pictures of the body (MRI)', 1, 'A strong current in a big coil makes a field of 1.5 to 3 T.'],
        ['The pickup of an electric guitar', 2, 'The steel string swings and changes the field in a coil.'],
        ['A door lock that opens when someone upstairs presses a button', 1, 'The button sends a current through a coil, and the coil pulls the bolt back.'],
        ['An induction stove', 2, 'Its fast changing field makes currents in the bottom of the pot. The pot itself gets hot.']] },

      { t: 'book', secs: ['22.11'], look: ['The mass spectrometer. An extra electric field in front of the slit lets only ions of one speed pass.', 'What the strong magnet of an MRI scanner does with the protons in your body.', 'The very weak fields that your heart and your brain make.'], q: { ask: 'Two ions fly into a mass spectrometer with the same charge and the same speed. One is twice as heavy as the other. How do their circles differ?', a: 0, options: [
        ['The circle of the heavier ion is twice as big.', 'Right. In *r* = *mv*/(*qB*) only the mass is different, and it stands on top.'],
        ['The circle of the heavier ion is half as big.', 'A heavy ion is harder to turn. So does it need more space or less?'],
        ['Both circles are equally big.', 'The magnet pushes both equally hard. But the same push turns a heavy ion less.']] } },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is this unit in six sentences.', items: [
        ['A magnet pushes and pulls without touching.', 'stop 1'],
        ['It can do that because it fills the space around it with a magnetic field.', 'stop 2'],
        ['A wire with a current has the same kind of field, so it is a magnet too.', 'stop 3'],
        ['That is why a magnet can push such a wire, always from the side.', 'stop 4'],
        ['Two of these pushes, one up and one down, turn a coil. That is a motor.', 'stop 5'],
        ['Turn this coil by hand, and it makes a voltage. Now it is a generator.', 'stop 6']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['poles', 'map', 'coil', 'push', 'motor', 'induce']) },

      { t: 'tell', ask: 'A child asks: \u201cHow can a spinning magnet in a power plant make the light in my room?\u201d Explain every step, from the magnet to the lamp.', model: 'In the power plant, water or steam turns a big magnet inside coils of wire. So the magnetic field in the coils changes all the time. A changing field makes a voltage, and the voltage drives an alternating current through the power lines. Transformers bring the voltage down before the current reaches your house. In the lamp, the electric energy becomes light. The energy comes from the water or the steam that keeps the magnet turning.', points: ['The magnet turns, so the field in the coils changes.', 'A changing field makes a voltage, and it drives the current through the wires.', 'The energy comes from the water or the steam that turns the magnet.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
