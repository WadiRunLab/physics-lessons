/* The finale. A camper van gets light, and later one lamp in it stays dark. First calculate, then switch on. First measure, then repair. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u11, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- 1: wire the van ----------
     48 W + 24 W + 10 W + 10 W = 92 W on 12 V. Half of 100 Ah may be used. The blanket at the back takes 5.0 A through 16 m of copper. */
  const AMPS = 92 / 12, HOURS = 50 / AMPS, MAY = .45, FUSE = { 5: '#b98f5c', 10: '#d8403a', 15: '#2f7fd0', 20: '#d9b326' }, GAUGES = ['16', '14', '12', '10'], area = q => U.area(U.GAUGE[q]), lost = q => 5 * U.ohms('Cu', 16, area(q));
  /* A flat car fuse. The number and the color tell its current. (x, y): middle of the plastic, s: its width */
  const fuse = (g, x, y, s, a, dead) => {
    const h = s * .74, c = FUSE[a]; [-1, 1].forEach(k => D.box(g, x + k * s * .27 - s * .1, y + h * .3, s * .2, h * .62, 1.5, D.fade(g, 0, y + h * .3, 0, y + h * .9, ['#8a91ab', '#eef0f8', '#a9b0c8']))); D.box(g, x - s / 2, y - h / 2, s, h, s * .12, D.fade(g, 0, y - h / 2, 0, y + h / 2, [D.shade(c, .22), c, D.shade(c, -.35)]), D.shade(c, -.55), 1.2);
    D.box(g, x - s * .36, y + h * .1, s * .72, h * .28, 2, 'rgba(255,255,255,.22)'); const y1 = y + h * .24; if (dead) { D.path(g, [[x - s * .3, y1], [x - s * .1, y1 - 1]], '#2a1c14', 2.4); D.path(g, [[x + s * .3, y1], [x + s * .12, y1 + 1]], '#2a1c14', 2.4); D.dot(g, x, y1, s * .07, 'rgba(20,12,8,.6)'); } else D.path(g, [[x - s * .3, y1], [x - s * .12, y1 - 2], [x + s * .12, y1 + 2], [x + s * .3, y1]], '#f4f6ff', 2); D.text(g, String(a), x, y - h * .2, { a: 'center', s: Math.max(13, s * .36), b: 700, c: '#fff', halo: D.shade(c, -.5) });
  };
  const road = (w, h) => h < 300 ? 72 : w < 600 ? 80 : 92, cell = (w, n) => Math.min((w - 16) / n, 210);   // height of the strip below the road, width of one field in it
  L.sims.camper = lab => {
    const M = lab.memo.t, f = U.vanFlow(), k = [0, 0, 0, 0]; let mode = '', t = 0, warm = 0, party = 0, blown = false, left = 100, clock = 0, off = false, tested = {};
    const job = () => ['amp', 'fuse', 'time', 'wire'].findIndex(q => !M[q]), at = () => { const j = job(); return j < 0 ? 4 : j; }, light = () => !off && !blown && left > 0 && (at() > 1 || mode === 'fuse'), no = s => lab.note(s, 'no'), near = (y, a, q) => Math.abs(y - a) <= (q || .012) * a;
    /* only the control that is needed now, and what the button does */
    const show = () => { const j = at(); ['I', 'fuse', 'T', 'g'].forEach((q, i) => { lab.ctl[q].box.hidden = i !== j; }); lab.ctl.go.b.textContent = ['Check it', 'Switch on', 'Let the night pass', 'Warm the bed', off ? 'Lights on' : 'Lights off'][j]; };
    const judge = {
      amp() { const y = lab.v.I; if (!y) return no('Type your result first.'); if (Math.abs(y - AMPS) <= .05) { lab.hit('amp'); return show(); }
        no(near(y, 92) ? '92 W is the power. How many amperes is that at 12 V?' : near(y, 82 / 12) ? 'That is with only one lamp. There are two.' : near(y, 6) ? 'That is the fridge and the fan. The two lamps are missing.' : near(y, 152 / 12) ? 'The blanket is still off. Leave it out for now.' : near(y, 92 / 120, .02) ? 'You divided by 120 V. The battery has 12 V.' : near(y, 12 / 92, .05) ? 'That is upside down. *I* = *P* / *V*' : 'That does not fit. Find the current of each thing with *I* = *P* / *V*, or add up the watts first.'); },
      fuse() { const a = +lab.v.fuse; if (a < AMPS) return no('For a moment there was light. 7.67 A are too much for a 5 A fuse, so the thin wire in it has melted.'); if (a > 10) return no('It holds. But a smaller fuse would hold too, and it protects the wires better.'); lab.hit('fuse'); show(); },
      time() { const T = lab.v.T, ah = L.fix(left, 0) + ' Ah'; if (Math.abs(T - HOURS) <= .1) { lab.hit('time'); return show(); }
        no(near(T, 100 / AMPS) ? 'Now the battery is empty. Only half of it should be used.' : near(T, 5) ? ah + ' are left. Did you use the 10 A of the fuse? Only 7.67 A really flow.' : near(T, 50 / 12, .02) || near(T, 100 / 12) ? ah + ' are left. You divided by the volts. Divide the ampere-hours by the amperes.' : T < 1 ? ah + ' are left, so it is still almost full. How many times do 7.67 A fit into 50 Ah?' : T < HOURS ? ah + ' are left. It can run longer.' : left > 0 ? 'Only ' + ah + ' are left. That is less than half.' : 'The battery was empty long before that.'); },
      wire() { const q = lab.v.g, v = L.fix(lost(q), 2) + ' V'; tested[q] = 1; if (q === '12') { lab.hit('wire'); return show(); } no('Gauge ' + q + ' loses ' + v + '. ' + (q === '10' ? 'That works, but a thinner wire is good enough too.' : 'That is more than 0.45 V.' + (q === '14' ? ' Did you count only 8.0 m? The current has to come back too.' : ''))); }
    };
    return {
      controls: [
        { k: 'I', name: 'Your result', min: 0, max: 100, step: .01, jump: .1, def: 0, unit: 'A', dec: 2, typed: true },
        { k: 'fuse', type: 'pick', name: 'Fuse', def: '5', options: Object.keys(FUSE).map(a => [a, a + ' A']) },
        { k: 'T', name: 'Your result', min: 0, max: 24, step: .1, def: 0, unit: 'h', dec: 1, typed: true },
        { k: 'g', type: 'pick', name: 'Wire to the blanket', def: '16', options: GAUGES.map(q => [q, 'Gauge ' + q]) },
        { k: 'go', type: 'button', name: 'Check it', main: true, press() { if (mode) return; const j = at(); lab.note(''); t = 0; if (j === 0) return judge.amp(); if (j === 4) { off = !off; return show(); } if (j === 2 && !lab.v.T) return no('Type your result first.'); if (j === 2) { left = 100; clock = 0; } blown = false; mode = ['', 'fuse', 'time', 'wire'][j]; } }],
      start() { show(); if (at() > 1) k.fill(1); if (at() > 3) warm = party = 1; },
      change(q) { if (q === 'fuse') { blown = false; if (mode === 'fuse') mode = ''; } if (q === 'g' && mode === 'wire') mode = ''; lab.note(''); },
      tasks: [
        { id: 'amp', ask: 'The fridge (refrigerator), the fan and both lamps run together on 12 V. How much current does the battery have to give? Work it out on paper, type it in and check it.', hint: 'Side by side, the currents add up. For each thing, *I* = *P* / *V*.', say: 'The battery gives 7.67 A. That is 92 W / 12 V. One by one: 4.00 A + 2.00 A + 0.833 A + 0.833 A.' },
        { id: 'fuse', ask: 'The fuse is missing. Put in the <b>smallest</b> one that holds, and switch on.', hint: 'It has to carry a little more than the 7.67 A.', say: 'The 10 A fuse holds, and there is light. If plus ever touches minus directly (a short circuit), it melts at once and saves the wires.' },
        { id: 'time', ask: 'The battery is made for 100 Ah (ampere-hours). Before its energy is gone, it can drive 1 A for 100 hours, or 10 A for 10 hours. Only <b>half</b> of that should be used, or the battery wears out fast. How many hours can everything run?', hint: 'You may use 50 Ah. How many times do 7.67 A fit into that?', say: '6.5 hours, because 50 Ah / 7.67 A = 6.5 h. If you switch on at 10 in the evening, half of it is gone at 4:30.' },
        { id: 'wire', ask: 'Now the electric blanket at the back, with its own wire and its own fuse. It draws 5.0 A. The wire runs 8.0 m there and 8.0 m back. At most 0.45 V may get lost in it. Which is the <b>thinnest</b> gauge that is good enough?', hint: 'First the resistance that is allowed: *R* = 0.45 V / 5.0 A. Then the area: *A* = \u03c1*L* / *R*, with 1.72 \u00d7 10^{\u22128} \u03a9\u00b7m for copper and 16 m of wire.', say: 'Gauge 12 loses only 0.42 V, and the bed gets warm. The wire may have 0.45 V / 5.0 A = 0.090 \u03a9, so it needs at least 3.1 mm^{2}. With the blanket on, the battery gives 12.7 A in all, so half of it lasts only 3.9 hours.' }],
      height: w => w < 600 ? 330 : 420,
      describe: () => 'A camper van at night, cut open. ' + (light() && at() > 1 ? 'The lamps glow, the fan and the fridge run.' : 'It is dark inside.') + (at() === 4 ? ' The blanket is warm, and a string of lights hangs along the roof.' : '') + (at() === 2 ? ' The battery has ' + L.fix(left, 0) + ' ampere-hours left.' : ''),
      tick(dt) {
        const j = at(), calm = L.calm(); let busy = !!mode; if (mode) t += dt;
        if (mode === 'fuse') { if (+lab.v.fuse < AMPS && t > 1) { blown = true; mode = ''; judge.fuse(); } else if (t > 1.5) { mode = ''; judge.fuse(); } }
        else if (mode === 'time') { const T = lab.v.T, all = clamp(T * .5, .8, 6), u = Math.min(1, t / all); clock = Math.min(T * u, 100 / AMPS); left = Math.max(0, 100 - AMPS * clock); if (u >= 1 || left <= 0) { mode = ''; judge.time(); } }
        else if (mode === 'wire' && t > 1.6) { mode = ''; judge.wire(); }
        const to = light() ? 1 : 0; for (let i = 0; i < 4; i++) { const go = to && k[(i + 1) % 4] < .25 && i < 3 && !k[i] ? 0 : to; k[i] += clamp(go - k[i], -dt * 5, dt * 3); if (Math.abs(to - k[i]) > .004) busy = true; } const cosy = j === 4 && !off ? 1 : 0; [warm, party] = [warm, party].map((v, i) => v + clamp(cosy - v, -dt * 2, dt * (i ? .6 : .9))); if (Math.abs(cosy - party) > .004) busy = true;
        f.step(calm ? 0 : dt, k, mode === 'wire' || cosy ? 5 : 0); return busy || (!calm && (k[3] > .01 || cosy > 0));
      },
      /* a tap on one of the four wires chooses it */
      grab(x, y, w, h) { const cw = cell(w, 4), i = Math.floor((x - w / 2) / cw + 2); return at() === 3 && y > h - road(w, h) && i >= 0 && i < 4 ? { g: GAUGES[i] } : null; },
      drag(q) { if (lab.v.g !== q.g) lab.set('g', q.g, true); },
      draw(g, w, h) {
        const sm = w < 600, j = at(), ph = road(w, h), yr = h - ph, l = Math.min(w - (sm ? 12 : 60), (yr - 58) / .435), x = (w - l) / 2, m = clock / 13; f.on = k;
        U.night(g, w, h, yr, { moon: [w - (sm ? 62 : 130) + (sm ? 40 : 80) * m, (sm ? 24 : 36) + 22 * m * m, sm ? 10 : 15], firs: sm ? [[w * .985, 84]] : [[w * .035, 150], [w * .095, 92], [w * .955, 170], [w * .89, 105]] });
        const { X, Y } = U.van(g, x, yr, l, f, { warm, party, fuse: j && !blown ? FUSE[lab.v.fuse] : null, bed: j > 2 ? U.GAUGE[lab.v.g] * l * .0034 : 0, live: mode === 'wire' || (j > 3 && !off) });
        /* names above the roof, pushed apart where they would touch */
        const tags = [['blanket', j > 2 ? '5.0 A' : 'off', .168, .25], ['lamp', '10 W', .262, .35], ['fridge', '48 W', .32, .262], ['fan', '24 W', .405, .345], ['lamp', '10 W', .497, .35], ['battery', '12 V', .575, .19]], ws = tags.map(q => Math.max(q[0].length, q[1].length) * 6.9 + 3), xs = tags.map(q => X(q[2])); for (let n = 0; n < 30; n++) { for (let i = 1; i < 6; i++) { const d = (ws[i] + ws[i - 1]) / 2 + 7 - xs[i] + xs[i - 1]; if (d > 0) { xs[i - 1] -= d / 2; xs[i] += d / 2; } } xs[0] = Math.max(xs[0], 5 + ws[0] / 2); }
        if (party < .97) { g.globalAlpha = 1 - party; const y = Y(.42) - (sm ? 38 : 42); tags.forEach(([s, p, u, v], i) => { D.line(g, xs[i], y + 23, X(u), Y(v), 'rgba(255,255,255,.42)', 1); D.dot(g, X(u), Y(v), 2, '#fff'); D.text(g, s, xs[i], y, { a: 'center', s: 13, b: 600, c: '#fff', halo: '#070b1c' }); D.text(g, p, xs[i], y + 15, { a: 'center', s: 13, c: '#ffe2a8', halo: '#070b1c' }); }); g.globalAlpha = 1; }
        if (j === 2) { const min = Math.round(clock * 60), H = (22 + Math.floor(min / 60)) % 24; D.text(g, (H % 12 || 12) + ':' + String(min % 60).padStart(2, '0') + (H > 11 ? ' pm' : ' am'), w - (sm ? 12 : 40), sm ? 58 : 84, { a: 'right', s: sm ? 17 : 24, b: 700, f: D.HEAD, c: '#fff', halo: '#070b1c' }); }
        if (blown && t < 4) U.puffs(g, X(.59), Y(.31), l * .02, t * 1.6, .5, [170, 170, 180]);
        /* below the road: what is known so far, or the wires to choose from */
        const n = j > 2 ? 4 : 3, cw = cell(w, n), x0 = w / 2 - cw * n / 2, cx = i => x0 + cw * (i + .5), yc = yr + (ph - 20) * .5 + 2, yl = h - 12, name = (i, s) => D.text(g, s, cx(i), yl, { a: 'center', s: 13, c: D.c.soft }), wide = Math.min(cw - 14, 128);
        if (j === 3) GAUGES.forEach((q, i) => { const on = lab.v.g === q, r = U.GAUGE[q] * (sm ? 3 : 4), y = yr + ph / 2; D.box(g, cx(i) - cw / 2 + 3, yr + 6, cw - 6, ph - 12, 8, on ? 'rgba(255,211,107,.13)' : 'rgba(255,255,255,.04)', on ? U.GOLD : '#39415f', on ? 1.6 : 1); const xx = cx(i) - (sm ? 18 : 42); D.dot(g, xx, y - 17, r, D.fade(g, xx - r, y - 17 - r, xx + r, y - 17 + r, ['#ffc79c', '#c9794a', '#7c4223'])); D.text(g, sm ? q : 'gauge ' + q, xx + (sm ? 13 : 20), y - 17, { s: 14, b: 700, c: '#fff' }); D.text(g, L.num(area(q)) + ' mm\u00b2', cx(i), y + 2, { a: 'center', s: 13, c: '#fff' }); D.text(g, tested[q] ? '\u2212' + L.fix(lost(q), 2) + ' V' : '', cx(i), y + 20, { a: 'center', s: 13, b: 700, c: lost(q) <= MAY ? D.c.mint : D.c.rose }); });
        else {
          D.lcd(g, cx(0), yc, j ? '7.67 A' : '? A', { w: Math.min(wide, 100), s: sm ? 17 : 21, c: U.GOLD }); name(0, 'main wire'); if (j) fuse(g, cx(1), yc - 5, sm ? 34 : 42, lab.v.fuse, blown); else { g.setLineDash([4, 4]); D.box(g, cx(1) - 20, yc - 15, 40, 30, 5, null, '#7d86a8', 1.3); g.setLineDash([]); D.text(g, '?', cx(1), yc + 1, { a: 'center', s: 16, b: 700, c: '#fff' }); } name(1, 'fuse');
          if (j > 3) { D.text(g, '3.9 h', cx(2), yc, { a: 'center', s: sm ? 17 : 21, b: 700, f: D.HEAD, c: '#fff' }); name(2, 'battery lasts'); const r = U.GAUGE[12] * (sm ? 3 : 4); D.dot(g, cx(3) - 14, yc, r, D.fade(g, cx(3) - 14 - r, yc - r, cx(3) - 14 + r, yc + r, ['#ffc79c', '#c9794a', '#7c4223'])); D.text(g, '12', cx(3), yc, { s: sm ? 17 : 21, b: 700, f: D.HEAD, c: '#fff' }); name(3, 'gauge'); }
          else { const a = cx(2) - wide / 2, u = left / 100, low = left < 49.6; D.box(g, a + wide, yc - 5, 4, 10, 1, '#c3c9da'); D.box(g, a, yc - 13, wide, 26, 4, '#0b0f1c', '#c3c9da', 1.5); if (u > .01) D.box(g, a + 2.5, yc - 10.5, (wide - 5) * u, 21, 2.5, D.fade(g, 0, yc - 10, 0, yc + 10, low ? ['#ff9a8a', '#a8322c'] : ['#8fe3b4', '#2c8a5c'])); D.line(g, cx(2), yc - 17, cx(2), yc + 17, '#fff', 1.6, [3, 3]); D.text(g, L.fix(left, 0) + ' Ah', cx(2) + wide * .25, yc + .5, { a: 'center', s: 14, b: 700, c: '#fff', halo: '#0b1420' }); name(2, 'battery'); }
        }
      }
    };
  };

  /* ---------- 2: find the fault ----------
     One loop: battery, fuse, switch, wire, lamp, and the metal body of the van as the way back. Six places to touch. last: the last place that still has 12 V. */
  const FAULT = { fuse: [2, 'The fuse had melted.'], switch: [3, 'The contact in the switch was burned.'], wire: [4, 'The wire was broken inside its plastic.'], lamp: [5, 'The lamp had burned out.'], ground: [6, 'The ground screw was loose.'] }, NAMES = { fuse: 'fuse', switch: 'switch', wire: 'wire', lamp: 'lamp', ground: 'ground' };
  L.sims.fault = lab => {
    const M = lab.memo.t; let bad = 'fuse', old = '', fixed = false, seen = {}, wrong = 0, pin = 0, tip = null, rest = 0, moved = false, on = 0, off = 0, mark = 0;
    const count = () => Object.keys(seen).length, volt = i => fixed ? (i < 6 ? 12 : 0) : i <= FAULT[bad][0] ? 12 : 0;
    const next = () => { const list = !M.first ? ['fuse', 'switch', 'wire'] : !M.fast ? ['fuse', 'switch', 'wire', 'lamp'] : !M.ground ? ['ground'] : Object.keys(FAULT), q = list.filter(f => f !== old || list.length === 1); bad = q[Math.floor(lab.rnd() * q.length) % q.length]; fixed = false; seen = {}; wrong = 0; pin = 0; tip = null; mark = 0; };
    const repair = () => {
      const q = lab.v.part; if (!q) return lab.note('Choose first what is broken.', 'no'); if (q !== bad) { wrong++; const n = count(); return lab.note('You put in a new ' + { fuse: 'fuse', switch: 'switch', wire: 'wire', lamp: 'lamp', ground: 'ground screw' }[q] + ', but the lamp stays dark. ' + (n < 2 ? 'Measure first. It is cheaper.' : 'Where is the last place with 12 V?'), 'no'); }
      fixed = true; old = bad; mark = 1; const n = count(), s = FAULT[bad][1] + ' Now the lamp glows. ', times = n === 1 ? '1 measurement' : n + ' measurements'; if (n && (!lab.memo.best || n < lab.memo.best) && !wrong) { lab.memo.best = n; } lab.memo.found = (lab.memo.found || 0) + 1; lab.save();
      if (!n) lab.note(s + 'But that was luck. Next time, measure first.'); else if (!M.first) { lab.note(s, 'ok'); lab.hit('first'); } else if (!M.fast) { if (n <= 3 && !wrong) { lab.note(s, 'ok'); lab.hit('fast'); } else lab.note(s + (wrong ? 'But you also changed a good part.' : 'But that took ' + times + '.') + ' Try the next one.'); } else if (!M.ground) { if (seen[5] && seen[6]) { lab.note(s, 'ok'); lab.hit('ground'); } else lab.note(s + 'But look again: what do you read on both sides of the lamp?'); } else lab.note(s + 'That took ' + times + '.', 'ok');
    };
    const button = () => { lab.ctl.go.b.textContent = fixed ? 'Next fault' : 'Repair it'; };
    const geo = (w, h) => {
      const sm = w < 600, k = clamp((h - 60) / 270, .85, 1.35), xl = sm ? 30 : w * .14, xr = w - (sm ? 52 : w * .14), yt = sm ? 58 : 66, yb = h - (h < 300 ? 30 : 38), W = xr - xl, fx = xl + W * .26, sx = xl + W * (sm ? .54 : .52), d = sm ? 32 : 46, by = yb - 46 * k, ly = yt + (yb - yt) * .47;
      return { sm, k, xl, xr, yt, yb, fx, sx, d, by, ly, bm: xl + (sm ? 38 : 56), mx: (xl + xr) / 2 + (sm ? 14 : 0), my: (yt + yb) / 2 + (sm ? 22 : 20), pts: [null, [xl, by - 24 * k], [fx - d, yt], [fx + d, yt], [sx + d, yt], [xr, ly - 29 * k], [xr, ly + 33 * k]] };
    };
    const pos = G => tip || (pin ? G.pts[pin] : [G.sx, G.yt + (G.sm ? 36 : 44)]);   // at rest the probe hangs below the switch and touches nothing
    return {
      controls: [
        { k: 'p', type: 'pick', name: 'Red probe at', def: '', options: [1, 2, 3, 4, 5, 6].map(i => [String(i), String(i)]) },
        { k: 'part', type: 'pick', name: 'What is broken?', def: '', options: [['fuse', 'Fuse'], ['switch', 'Switch'], ['wire', 'Wire'], ['lamp', 'Lamp'], ['ground', 'Ground']] },
        { k: 'go', type: 'button', name: 'Repair it', main: true, press() { if (fixed) { next(); lab.set('p', '', true); lab.set('part', '', true); lab.note(''); } else repair(); button(); } }],
      start() { next(); },
      change(q) { if (q === 'p') { pin = +lab.v.p || 0; tip = null; rest = 0; } if (q === 'part' && !fixed) lab.note(''); },
      meters: [{ name: 'Voltmeter', val: () => pin && !tip ? L.fix(volt(pin), 1) + '\u00a0V' : 'no contact' }, { name: 'Places measured', val: () => String(count()) }],
      tasks: [
        { id: 'first', ask: 'The lamp stays dark. The black probe sits on minus. Touch the wire with the red probe. How far does the 12 V reach? Choose the broken part and repair it.', hint: 'Before the break you read 12 V, behind it 0 V. The broken part lies between the last 12 V and the first 0 V.', say: 'Found: it was between the last 12 V and the first 0 V. A voltmeter shows it without taking anything apart.' },
        { id: 'fast', ask: 'The next fault. Find it with <b>at most 3 measurements</b>, and do not change a good part. Where do you start?', hint: 'Start in the middle, at 4. If it has 12 V, the first half is fine.', say: 'Every measurement in the middle halves the search. Three are always enough here.' },
        { id: 'ground', ask: 'One more, and it is a strange one. Measure on both sides of the lamp, at 5 and at 6. What is broken?', hint: 'A good lamp with a current has 12 V before it and 0 V behind it. Here no current flows, so the lamp takes no volts, and the 12 V reach right through it. The break is behind it.', say: 'The ground was loose. Both sides of the lamp had 12 V, so there was no voltage across it, and no current.' }],
      height: w => w < 600 ? 330 : 390,
      describe: () => 'A lamp in the van, connected to a 12 volt battery through a fuse, a switch and a wire. ' + (fixed ? 'The lamp glows.' : 'The lamp is dark.') + ' The red probe ' + (pin ? 'touches place ' + pin + ', and the voltmeter reads ' + volt(pin) + ' volts.' : 'touches nothing.'),
      tick(dt) { const to = fixed ? 1 : 0, calm = L.calm(); on += clamp(to - on, -dt * 5, dt * 3); if (mark > 0) mark = Math.max(0, mark - dt * .35); if (fixed && !calm) off += dt * 42; let wait = false; if (pin && !tip && !fixed && !seen[pin]) { rest += dt; wait = true; if (rest > .35) { seen[pin] = 1; wait = false; } } return wait || Math.abs(to - on) > .004 || (fixed && !calm) || mark > 0; },
      grab(x, y, w, h, reach) { const G = geo(w, h), i = G.pts.findIndex((p, n) => n && Math.hypot(p[0] - x, p[1] - y) < Math.min(22, reach + 4)); if (i > 0 && i !== pin) return { to: i, x, y }; const [px, py] = pos(G), a = Math.atan2(G.my - py, G.mx - px), len = G.sm ? 50 : 66, u = clamp((x - px) * Math.cos(a) + (y - py) * Math.sin(a), 0, len); return Math.hypot(px + Math.cos(a) * u - x, py + Math.sin(a) * u - y) < reach ? { x, y, dx: px - x, dy: py - y } : null; },
      drag(q, x, y, w, h) { if (!moved && Math.hypot(x - q.x, y - q.y) < 5) return; moved = true; tip = [clamp(x + (q.dx || 0), 6, w - 6), clamp(y + (q.dy || 0), 6, h - 6)]; pin = 0; },
      drop(q) { const v = lab.view, G = geo(v.w, v.h); let i = 0; if (!moved) i = q.to || pin; else { let best = 26; G.pts.forEach((p, n) => { const d = n && Math.hypot(p[0] - tip[0], p[1] - tip[1]); if (n && d < best) { best = d; i = n; } }); } moved = false; if (i) lab.set('p', String(i), true); else { const free = tip; lab.set('p', '', true); tip = free; } },
      draw(g, w, h) {
        const G = geo(w, h), { sm, k, xl, xr, yt, yb, fx, sx, by, ly, bm, mx, my, pts } = G, [px, py] = pos(G), lamp = [xr - 27 * k, ly];
        /* a wall of wood, dark at first, with a spot of light where you work */
        g.fillStyle = D.mixed('#171019', '#6f4c33', on * .85); g.fillRect(0, 0, w, h); for (let x = 14; x < w; x += sm ? 27 : 44) D.line(g, x, 0, x, h, 'rgba(0,0,0,.3)', 1.2); D.glow(g, px, py, sm ? 120 : 190, [255, 236, 205], .2 * (1 - on * .6)); if (on > .02) D.glow(g, lamp[0], lamp[1], w * .75, [255, 205, 130], .42 * on);
        /* the metal floor and the wires */
        D.box(g, 8, yb, w - 16, 14, 2, D.fade(g, 0, yb, 0, yb + 14, ['#c6ccde', '#7b839f', '#434a64'])); D.text(g, 'metal body of the van: the way back', w / 2, yb + (h < 300 ? 21 : 25), { a: 'center', s: 13, c: '#e4e8f6', halo: '#171019' });
        const plus = U.way([[xl, by - 8], [xl, yt], [xr, yt], [xr, ly - 11 * k]], 12), minus = U.way([[xr, ly + 11 * k], [xr, yb]]), strap = U.way([[bm, by - 8], [bm + 22, by - 8], [bm + 22, yb]], 7), cable = (q, c, d) => { D.path(g, q.pts, 'rgba(0,0,0,.55)', 9.5); D.path(g, q.pts, c, 7); g.save(); g.translate(-1, -1.4); D.path(g, q.pts, d, 1.6); g.restore(); };
        cable(plus, '#b5342f', 'rgba(255,190,180,.6)'); cable(minus, '#3a4056', 'rgba(210,220,250,.5)'); cable(strap, '#3a4056', 'rgba(210,220,250,.5)'); if (on > .05) { g.globalAlpha = on; [plus, minus].forEach(q => U.flow(g, q, off, { gap: 17, r: 2.6, c: U.GOLD })); const back = U.way([[xr, yb + 7], [bm + 22, yb + 7]]); U.flow(g, back, off, { gap: 17, r: 2.6, c: U.GOLD }); g.globalAlpha = 1; }
        /* what was broken, for a moment after the repair */
        if (mark > 0) { const p = { fuse: [fx, yt], switch: [sx, yt], wire: [(sx + G.d + xr) / 2, yt], lamp, ground: [xr, yb] }[bad]; D.ring(g, p[0], p[1], 26 * k + 8 * (1 - mark), D.c.mint, 3 * Math.min(1, mark * 2)); }
        /* battery, fuse, switch, lamp, ground screw */
        const bw = bm - xl + (sm ? 26 : 36), bx = (xl + bm) / 2; D.box(g, bx - bw / 2, by, bw, yb - by, 5, D.fade(g, 0, by, 0, yb, ['#4d567a', '#232840']), '#97a1c4', 1.3); [[xl, '+', D.c.plus], [bm, '\u2212', D.c.minus]].forEach(([x, s, c]) => { D.box(g, x - 6, by - 9, 12, 11, 2, '#cfd4e4', '#565c78', 1); D.text(g, s, x, by + 14 * k, { a: 'center', s: 17, b: 700, c }); }); D.text(g, '12 V', bx, by + 32 * k, { a: 'center', s: 14, b: 700, c: '#fff' });
        const hw = sm ? 40 : 54; D.box(g, fx - hw / 2, yt - 12 * k, hw, 24 * k, 5, D.fade(g, 0, yt - 12, 0, yt + 12, ['#4a4f63', '#22252f']), '#8a90ab', 1.2); D.box(g, fx - hw * .28, yt - 7 * k, hw * .56, 14 * k, 3, D.fade(g, 0, yt - 8, 0, yt + 8, ['#ee6a5f', '#b52f2b']), '#5e1512', 1); D.text(g, '10', fx, yt + .5, { a: 'center', s: 13, b: 700, c: '#fff' });
        D.box(g, sx - hw / 2, yt - 12 * k, hw, 24 * k, 5, D.fade(g, 0, yt - 12, 0, yt + 12, ['#e8ebf4', '#aeb5c9']), '#565c78', 1.2); D.box(g, sx - hw * .34, yt - 7.5 * k, hw * .68, 15 * k, 3, D.fade(g, sx - hw * .34, 0, sx + hw * .34, 0, ['#8f97b0', '#f7f8fc']), '#565c78', 1); D.text(g, 'on', sx + hw * .12, yt + .5, { a: 'center', s: 12.5, b: 700, c: '#1b2136' });
        D.box(g, xr - 10 * k, ly - 12 * k, 20 * k, 24 * k, 4, D.fade(g, xr - 10 * k, 0, xr + 10 * k, 0, ['#8a90ab', '#3a4056']), '#a9b1cc', 1.2); g.save(); g.translate(xr - 7 * k, ly); g.rotate(-Math.PI / 2); D.bulb(g, 0, -22 * k, 13.5 * k, on); g.restore(); D.dot(g, xr, yb + 1, 7, '#d9deec'); D.ring(g, xr, yb + 1, 7, '#565c78', 1.4); D.line(g, xr - 4, yb + 1, xr + 4, yb + 1, '#565c78', 2);
        [['fuse', fx], ['switch', sx], ['wire', (sx + G.d + xr) / 2 + 4]].forEach(([s, x]) => D.text(g, s, x, yt - 12 * k - 12, { a: 'center', s: 13.5, b: 600, c: '#fff', halo: '#171019' })); D.text(g, 'lamp', xr + 10 * k + 4, ly, { s: 13.5, b: 600, c: '#fff', halo: '#171019' }); D.text(g, 'ground', xr - 14, yb - 12, { a: 'right', s: 13.5, b: 600, c: '#fff', halo: '#171019' });
        /* the voltmeter: black lead to minus, red lead to the probe */
        const mw = sm ? 92 : 132, mh = Math.min(sm ? 84 : 112, yb - yt - 74), top = my - mh / 2, rope = (a, b, sag, c) => { g.beginPath(); g.moveTo(...a); g.bezierCurveTo(a[0], a[1] + sag, b[0] + (a[0] - b[0]) * .25, b[1] + sag, ...b); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = c; g.lineWidth = 3; g.stroke(); };
        rope([mx - mw * .28, top + mh - 4], [bm, by - 12], 16, '#565e7c'); D.box(g, bm - 5, by - 22, 10, 14, 3, '#20242f', '#7b839f', 1);
        const a = Math.atan2(my - py, mx - px), len = sm ? 50 : 66, C = Math.cos(a), N = Math.sin(a), end = [px + C * len, py + N * len], far = Math.hypot(mx - px, my - py) > mh * .5 + 30; rope([mx + mw * .28, top + mh - 4], end, far ? 24 : 10, '#e0463e');
        D.box(g, mx - mw / 2, top, mw, mh, 10, D.fade(g, mx - mw / 2, top, mx + mw / 2, top + mh, ['#ffd166', '#e0a02a', '#9c6512']), '#5a3a08', 1.6); D.box(g, mx - mw * .41, top + mh * .11, mw * .82, mh * .4, 5, '#0a1613', '#3a2408', 1.4); D.text(g, pin && !tip ? L.fix(volt(pin), 1) + ' V' : '\u2212 \u2212 \u2212', mx, top + mh * .31 + 1, { a: 'center', s: sm ? 20 : 27, b: 700, f: D.HEAD, c: '#9dffd6' }); D.dot(g, mx, top + mh * .75, mh * .15, '#2b1c06'); D.ring(g, mx, top + mh * .75, mh * .15, '#ffe3a8', 1.2); D.line(g, mx, top + mh * .75, mx + mh * .08, top + mh * .65, '#ffe3b0', 2.4);
        /* places to touch, with what was read there */
        for (let i = 1; i < 7; i++) { const [x, y] = pts[i], v = volt(i), was = seen[i] || (fixed && i === pin); D.dot(g, x, y, 9.5, was ? (v ? '#1f7a4f' : '#8a2f35') : '#e9c583'); D.ring(g, x, y, 9.5, i === pin ? '#fff' : '#3a2408', i === pin ? 2.2 : 1.3); D.text(g, String(i), x, y + .5, { a: 'center', s: 13, b: 700, c: was ? '#fff' : '#2b1c06' }); if (was && !fixed) { const [tx, ty] = [0, [14, -19], [-5, 0], [2, 0], [9, 0], [14, 0], [14, 0]][i], q = { s: 14, b: 700, c: v ? D.c.mint : D.c.rose, halo: '#171019' }; if (ty || i > 4) D.text(g, v + ' V', x + tx, y + ty, q); else D.text(g, v + ' V', x + tx, yt - 12 * k - 12, { ...q, a: 'center' }); } }
        /* the red probe, its tip on the metal */
        D.line(g, px, py, px + C * 15, py + N * 15, '#f2f4fb', 3); D.line(g, px + C * 14, py + N * 14, end[0], end[1], '#6e1614', 13); D.line(g, px + C * 14, py + N * 14, end[0], end[1], '#e0463e', 10); D.line(g, px + C * 17 - N * 2, py + N * 17 + C * 2 - 2, end[0] - N * 2 - C * 3, end[1] + C * 2 - 2 - N * 3, 'rgba(255,205,195,.65)', 2);
      }
    };
  };

  L.stop({
    id: 'finale', title: 'Wire the camper van', why: 'An old van, a 12 V battery and a dark night. Can you make it warm and bright, and repair it when a lamp stays dark?', min: 40, last: true,
    gist: 'With *V* = *I* *R* and *P* = *I* *V* you can plan a circuit: the current, the fuse, the battery and the wire. With a voltmeter you can find where it is broken.',
    blocks: [
      { t: 'lab', sim: 'camper', title: 'Light for the van', intro: 'You have bought an old camper van. Everything in it is connected side by side to a 12 V battery, but nothing works yet. Everything you need is in the picture. Calculate first, then switch on.' },

      { t: 'text', title: 'Find the break without looking', body: [
        '<p>Months later, one lamp in the van stays dark. You cannot see inside a wire, but a voltmeter can show you how far the push of the battery reaches.</p><ul><li>Where the wire still has contact with plus, you read <b>12 V</b> against minus.</li><li>Behind a break you read <b>0 V</b>. No current flows, and that part touches only the minus side.</li></ul><p>In a car or a van the way back is often the metal body. This connection is called <b>ground</b>.</p><p>Search like this only at a battery. Never measure or repair the 120 V wires of a house. That is work for an electrician.</p>'] },

      { t: 'lab', sim: 'fault', title: 'Why is it dark?', intro: 'Drag the red probe to a numbered place, or use the buttons. The black probe stays on minus. Five parts can be broken: the fuse, the switch, the wire, the lamp and the ground.' },

      { t: 'order', title: 'Put the story together', ask: 'Each sentence comes from another stop, and each one needs the one before it. Start with the battery.', items: [
        ['A battery drives a current around a closed loop.', 'stop 1'],
        ['How big it gets depends on the voltage and on the resistance of this loop.', 'stop 2'],
        ['A part of that resistance sits in the wires, most of all in long and thin ones.', 'stop 3'],
        ['In these wires the current makes heat, so a fuse has to protect them.', 'stop 4'],
        ['Each thing you add side by side brings its own current, until this fuse melts.', 'stop 6']], miss: 'Look for the words \u201cit\u201d, \u201cthat\u201d, \u201cthese\u201d and \u201cthis\u201d. What do they point back to?', say: 'Right. And stop 5 explains why the fuse sits in a row with everything else: when it melts, all current stops.' },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['current', 'ohm', 'wire', 'power', 'series', 'parallel']) },

      { t: 'tell', ask: 'In an old string of lights, all lamps go dark when a single one burns out. In a house they do not. Explain why.', model: 'In the old string all lamps are in a row. There is only one path for the charge, so one burned-out lamp is a gap that stops the current everywhere. In a house every lamp has its own branch between the two wires and gets the full 120 V. When one burns out, only its own branch is open, and the current in the others does not change.', points: ['In the old string the lamps are in series, with only one path for the charge.', 'One gap stops the current in the whole row.', 'In a house each lamp has its own branch with the full voltage.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }]
  });
})();
