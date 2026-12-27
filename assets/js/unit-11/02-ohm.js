/* Stop 2. Voltage, resistance and Ohm's law: a notebook of voltages and currents. OpenStax 20.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u11, F = L.frac;

  /* The four parts. The lamp is not ohmic: its wire gets hot, so its resistance grows from about 8 ohms at 1 V to 24 ohms at 12 V. */
  const PART = { a: { name: 'A', R: 24, c: '#ffc857' }, b: { name: 'B', R: 60, c: '#7df0b2' }, m: { name: '?', R: 33, c: '#b9aaff' }, l: { name: 'lamp', c: '#ff9a62' } };
  const flow = (p, v) => p === 'l' ? .5 * Math.pow(v / 12, .55) : v / PART[p].R;

  /* the notebook: voltage and current of each part. known: the mystery part is solved, so its resistance may be shown */
  const book = U.ohmBook = {
    known: false, max: 18, title: 'Voltage and current', x: r => r.v, y: r => r.i, color: r => PART[r.p].c, same: (a, b) => a.p === b.p && a.v === b.v,
    cols: [['Part', r => '<span style="color:' + PART[r.p].c + '">\u25cf</span> ' + { a: 'A', b: 'B', m: 'Mystery', l: 'Lamp' }[r.p]], ['Volts', r => L.fix(r.v, 1)], ['Amperes', r => L.fix(r.i, 3)], ['Volts per ampere', r => r.p === 'm' && !book.known ? '?' : L.fix(r.v / r.i, 1)]],
    empty: 'Set a voltage and press \u201cWrite it down\u201d. The pairs of numbers will be kept here.'
  };
  /* the graph of current against voltage, the same in the experiment and in the report */
  const curves = pts => Object.keys(PART).map(p => { const q = pts.filter(r => r.p === p); if (q.length < (p === 'l' ? 3 : 2)) return null; const m = q.reduce((s, r) => s + r.v * r.i, 0) / q.reduce((s, r) => s + r.v * r.v, 0); return { p, f: p === 'l' ? v => flow('l', v) : v => m * v, from: 0, to: 12, c: PART[p].c }; }).filter(Boolean);
  const AX = { xr: [0, 12], yr: [0, .6], xt: [0, 3, 6, 9, 12], yt: [0, .2, .4, .6], xl: 'voltage (V)', yl: 'current (A)', fy: v => L.fix(v, 1), left: 40 };
  /* on white paper the same four colors, but darker */
  const INK = { a: '#a86400', b: '#0a7a4c', m: '#6547c9', l: '#c4481a' };
  book.report = { ...book, color: r => INK[r.p], cols: [['Part', r => book.cols[0][1](r).replace(PART[r.p].c, INK[r.p])], ...book.cols.slice(1)], axes: pts => ({ ...AX, curves: curves(pts).map(q => ({ ...q, c: INK[q.p] })) }) };

  L.sims.bench = lab => {
    let off = 0, lit = 0, think = 0, G = null, turn = null; const kept = {}, my = () => lab.memo.said = lab.memo.said || {}, P = () => lab.v.part, V = () => lab.v.v, I = () => flow(P(), V());
    /* the current through B stays covered until the student has worked it out */
    const covered = () => P() === 'b' && !lab.memo.b;
    const note = L.notebook(lab, book), S = { k: 'said', name: 'Your number', min: 0, max: 5, step: .01, jump: .05, def: 0, unit: 'A', dec: 2, typed: true };
    const own = () => {
      const p = P(), box = lab.ctl.said.box, on = p === 'b' || p === 'm', r = box.querySelector('input[type=range]'); box.style.display = on ? '' : 'none'; if (!on) return; Object.assign(S, p === 'b' ? { max: 5, step: .01, jump: .05, dec: 2 } : { max: 100, step: 1, jump: 1, dec: 0 }); r.max = S.max; r.step = S.step;
      box.querySelector('label').textContent = p === 'b' ? 'Current of B at 12 V' : 'Mystery resistance'; box.querySelector('.ctl-typed span').textContent = p === 'b' ? 'A' : '\u03a9'; kept.quiet = true; lab.set('said', my()[p] || 0); kept.quiet = false; think = 0;
    };
    const judge = () => {
      const q = lab.v.said, p = P(); if (!q) { if (p === 'm' && !lab.memo.t.myst) lab.note('Too small. Divide the volts by the amperes, and not the other way around.', 'no'); return; } my()[p] = q; lab.save();
      if (p === 'b' && !lab.memo.b) {
        if (Math.abs(q - .2) < .0051) { lab.memo.b = 1; lab.save(); lab.note('0.20 A. The meter is open now. Turn the knob to 12 V and see whether you are right.', 'ok'); } else lab.note(Math.abs(q - .5) < .006 ? '0.50 A is what flows through A, with 24 \u03a9. B lets less through.' : q >= 4.9 ? 'That is far too much. Divide the volts by the ohms: 12 by 60. Do not multiply, and do not turn it around.' : Math.abs(q - 2) < .03 || Math.abs(q - .02) < .003 ? 'The digits are right. Look at the decimal point again: 12 divided by 60.' : 'Not yet. Every ampere through B needs 60 V. What part of an ampere can 12 V push through?', 'no');
      } else if (p === 'm' && !lab.memo.t.myst) {
        if (Math.abs(q - 33) <= 1.01) { if (!lab.memo.pts || !lab.memo.pts.some(r => r.p === 'm')) { lab.note('Write down at least one pair of numbers for it, so that your result has a reason.', 'no'); return; } lab.memo.mine = q; book.known = true; note.show(); lab.note(''); lab.hit('myst'); } else lab.note(q <= 6 ? 'Too small. Divide the volts by the amperes, and not the other way around.' : Math.abs(q - 24) < 1.1 ? 'That is resistor A. This part lets less through.' : Math.abs(q - 60) < 1.1 ? 'That is resistor B. This part lets more through.' : 'Not yet. Set any voltage, read the current, and divide volts by amperes.', 'no');
      }
    };
    const write = () => {
      const p = P(), v = V(); if (covered()) { lab.note('First type your result for 12 V. Then the meter opens.', 'no'); return; } if (!v) { lab.note('At 0 V nothing flows. Turn up the voltage first.', 'no'); return; }
      note.add({ p, v, i: I() }); const n = k => note.pts().filter(r => r.p === k), q = n('l').map(r => r.v); if (n('a').length >= 4) lab.hit('line'); if (q.length >= 4 && Math.min(...q) <= 1 && Math.max(...q) === 12) lab.hit('lamp');
      lab.note(p === 'l' || p === 'a' ? '' : 'Written down.');
    };
    const geo = (w, h) => {
      if (G && G.w === w && G.h === h) return G; const sm = w < 600, bw = sm ? w * .45 : Math.min(w * .47, 420), z = Math.max(.9, Math.min(1.28, h / 306, bw / 178)), r = 17 * z, x0 = sm ? 20 : Math.max(34, bw * .13), x1 = bw - (sm ? 14 : bw * .08), y0 = Math.round(r * 2.78 + 15), sh = 74 * z, ys = h - 10 - sh, cx = (x0 + x1) / 2;
      const way = U.way([[x0, ys], [x0, y0], [x1, y0], [x1, ys]], 15 * z); G = { w, h, sm, bw, z, r, x0, x1, y0, ys, sh, cx, kx: cx, ky: ys + 38 * z, kr: 21 * z, way }; return G;
    };
    const A = v => Math.PI * (.75 + 1.5 * v / 12); /* where the knob points at this voltage */
    return {
      controls: [
        { k: 'part', type: 'pick', name: 'Part on the bench', def: 'a', options: [['a', 'A'], ['b', 'B'], ['m', 'Mystery'], ['l', 'Lamp']] },
        { k: 'v', name: 'Voltage', min: 0, max: 12, step: .5, jump: .5, def: 0, unit: 'V', dec: 1 }, S,
        { k: 'go', type: 'button', name: 'Write it down', main: true, press: write }],
      meters: [{ name: 'Voltage', val: () => L.fix(V(), 1) + '\u00a0V' }, { name: 'Current', val: () => covered() ? '?' : L.fix(I(), 3) + '\u00a0A' }],
      tasks: [
        { id: 'line', ask: 'Resistor A: write down the current at four different voltages.', count: () => Math.min(4, note.pts().filter(r => r.p === 'a').length) + ' of 4', say: 'The points lie on a straight line through zero. Volts divided by amperes gives 24 every time. This number is the <b>resistance</b> of A: 24 ohms, written 24 \u03a9.' },
        { id: 'pred', ask: 'Resistor B has a resistance of 60 \u03a9, so it needs 60 V for each ampere. Work out its current at 12 V and type it in. Then turn up the voltage.', hint: 'Divide the volts by the ohms.', when: () => P() === 'b' && lab.memo.b && V() === 12, hold: .6, say: '0.200 A, as you said. The bigger the resistance, the smaller the current at the same voltage.' },
        { id: 'myst', ask: 'Find the resistance of the mystery part, and type it in.', hint: 'Take any voltage, write it down, and look at the numbers. How many volts are there for each ampere?', say: 'Its resistance is 33 \u03a9. That is volts divided by amperes, at any voltage you like.' },
        { id: 'lamp', ask: 'Now the lamp: write down its current at 1 V, at 12 V, and at two voltages in between. What is different?', count: () => { const q = note.pts().filter(r => r.p === 'l').map(r => r.v), e = q.some(v => v <= 1) + q.includes(12); return e + Math.min(2, q.length - e) + ' of 4'; }, hint: 'You need 1 V, 12 V and two voltages in between. Then look at the last column of the table.', say: 'The points bend. At 1 V the resistance of the lamp is about 8 \u03a9, at 12 V it is 24 \u03a9. Its thin wire gets white-hot, and a hot metal wire resists more.' }],
      height: w => w < 600 ? 330 : 400, extra: side => note.extra(side), start() { book.known = !!lab.memo.t.myst; note.show(); own(); },
      describe: () => 'An adjustable supply is connected to ' + { a: 'resistor A', b: 'resistor B', m: 'the mystery part', l: 'a lamp' }[P()] + '. The voltage is ' + L.fix(V(), 1) + ' volts' + (covered() ? ', the ammeter is covered.' : ' and the current is ' + L.fix(I(), 3) + ' amperes.') + ' Beside it is a graph of current against voltage with ' + note.pts().length + ' points.',
      change(k, byHand) { if (k === 'part') { lab.note(''); own(); } if (k === 'said' && !kept.quiet) think = .7; },
      tick(dt) { const i = I(), to = P() === 'l' ? U.shine(V() * i / 6) : 0; off += 165 * i * dt; lit += (to - lit) * Math.min(1, dt * 12); if (think > 0) { think -= dt; if (think <= 0) judge(); } return i > 0 || think > 0 || Math.abs(to - lit) > .004; },
      grab(x, y, w, h, reach) { geo(w, h); return Math.hypot(x - G.kx, y - G.ky) < G.kr + reach * .6 ? 'knob' : null; },
      /* the pointer of the knob follows the finger around */
      drag(q, x, y) { const a = Math.atan2(y - G.ky, x - G.kx); if (!turn) { turn = { a, v: V() }; return; } let d = a - turn.a; while (d > Math.PI) d -= D.TAU; while (d < -Math.PI) d += D.TAU; turn.a = a; turn.v = Math.max(0, Math.min(12, turn.v + d / (1.5 * Math.PI) * 12)); const v = Math.round(turn.v * 2) / 2; if (v !== V()) lab.set('v', v, true); },
      drop() { turn = null; },
      draw(g, w, h) {
        geo(w, h); const { sm, bw, z, r, x0, x1, y0, ys, sh, cx, kx, ky, kr, way } = G, p = P(), v = V(), i = I(), cov = covered(), pl = 62 * z, rh = 25 * z, m = way.at(ys - y0 - 104 * z < 26 ? 40 * z : ys - y0 - 106 * z);
        /* the circuit */
        if (p === 'l') U.light(g, cx, y0 - r * 1.8, h * .8, lit); U.clamp(g, m, 1, z * .88, true); U.wires(g, [way.pts], { open: true, w: 12 * z, tint: 'rgba(255,211,107,.1)' }); if (i && !cov) U.flow(g, way, off, { gap: U.gap(way.len, 21 * z), r: 3.8 * z, c: U.GOLD });
        if (p === 'l') U.lamp(g, cx, y0, r, lit); else U.res(g, cx, y0, pl, rh, { name: p === 'm' ? (book.known ? '33 \u03a9' : '?') : p === 'a' ? (lab.memo.t.line ? '24 \u03a9' : 'A') : lab.memo.t.line ? '60 \u03a9' : 'B', c: { a: '#e8cf94', b: '#a9dcc0', m: '#c4bbf0' }[p] });
        const e = p === 'l' ? r * .72 + 9 : pl / 2 + 7; U.volts(g, cx, y0 + 47 * z, Math.min(84 * z, x1 - x0 - 26), L.fix(v, 1) + ' V', [cx - e, y0 + 4], [cx + e, y0 + 4]); U.clamp(g, m, 1, z * .88, false, cov ? '?' : L.fix(i, 3) + ' A');
        /* the supply with its knob */
        const sx = x0 - 12, sw = x1 - x0 + 24; D.box(g, sx, ys, sw, sh, 9, D.fade(g, 0, ys, 0, ys + sh, ['#4b5273', '#2a2e47', '#1b1e30']), '#7a82a8', 1.3); [[x0, D.c.plus, '+'], [x1, D.c.minus, '\u2212']].forEach(([x, c, s]) => { D.box(g, x - 8, ys - 6, 16, 11, 3, c, 'rgba(0,0,0,.5)', 1); D.text(g, s, x, ys + 17 * z, { a: 'center', s: 17, b: 700, c }); });
        for (let q = 0; q <= 12; q += 1) { const a = A(q), k = q % 3 ? 4 : 7; D.line(g, kx + Math.cos(a) * (kr + 3), ky + Math.sin(a) * (kr + 3), kx + Math.cos(a) * (kr + 3 + k), ky + Math.sin(a) * (kr + 3 + k), q <= v ? U.GOLD : '#8a90ab', q % 3 ? 1.2 : 1.8); }
        const a = A(v); D.dot(g, kx, ky, kr, D.fade(g, kx, ky - kr, kx, ky + kr, ['#aeb4cd', '#5b617f', '#33374e'])); D.dot(g, kx, ky, kr * .78, D.fade(g, kx, ky - kr, kx, ky + kr, ['#3c4160', '#23263a'])); D.line(g, kx + Math.cos(a) * kr * .2, ky + Math.sin(a) * kr * .2, kx + Math.cos(a) * kr * .9, ky + Math.sin(a) * kr * .9, '#fff', 3); D.text(g, '0', kx - kr - 15, ky + kr * .9, { a: 'center', s: 12.5 }); D.text(g, '12 V', kx + kr + 21, ky + kr * .9, { a: 'center', s: 12.5 });
        /* the graph */
        const gx = Math.round(bw) + (sm ? 4 : 14), pts = note.pts(); g.save(); g.translate(gx, 0); const q = D.graph(g, w - gx, h - (sm ? 0 : 6), { ...AX, curves: curves(pts), dots: pts.map(r => [r.v, r.i, PART[r.p].c]), s: sm ? 12.5 : 13 });
        curves(pts).forEach(k => { const [x, y, dx, dy, al] = { a: [7.4, k.f(7.4), 5, 12, 'left'], b: [9, k.f(9), 4, 13, 'left'], m: [12, .245, -1, 0, 'right'], l: [3.1, k.f(3.1), -5, -11, 'right'] }[k.p]; D.text(g, k.p === 'm' && book.known ? '33 \u03a9' : PART[k.p].name, q.X(x) + dx, q.Y(y) + dy, { a: al, s: 13.5, b: 700, c: k.c, halo: '#000' }); });
        if (v) { const X = q.X(v), Y = q.Y(i), c = PART[p].c; D.line(g, X, q.Y(0), X, cov ? q.Y(.6) : Y, c, 1.2, [3, 4]); if (cov) D.text(g, '?', X + (v > 10 ? -11 : 11), q.Y(.3), { a: 'center', s: 17, b: 700, c }); else { D.line(g, q.X(0), Y, X, Y, c, 1.2, [3, 4]); D.glow(g, X, Y, 15, [255, 255, 255], .35); D.dot(g, X, Y, 5, '#fff'); D.ring(g, X, Y, 8.5, c, 2); } } g.restore();
      }
    };
  };

  /* two lines in a graph of current against voltage, for a question */
  const twoLines = L.pic(() => 216, (g, w, h) => { const a = D.graph(g, w, h, { ...AX, curves: [{ f: v => v / 24, c: D.c.beam }, { f: v => v / 48, c: D.c.gold }] }); D.text(g, 'P', a.X(9.6), a.Y(9.6 / 24) - 14, { a: 'center', s: 15, b: 700, c: D.c.beam }); D.text(g, 'Q', a.X(9.6), a.Y(9.6 / 48) - 13, { a: 'center', s: 15, b: 700, c: D.c.gold }); }, 'A graph of current against voltage with two straight lines through zero. Line P is steeper than line Q.');

  L.stop({
    id: 'ohm', n: 2, title: 'Push harder', why: 'The same battery can drive a clock or start a truck. What decides how much current flows?', secs: ['20.2'], min: 25,
    gist: 'Voltage is the push, resistance holds back. The current is voltage divided by resistance.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'In 20 s, a charge of 6.0 C moves through a lamp. How big is the current?', ans: .3, unit: 'A', traps: [[120, 'You multiplied. How much charge moves in <b>one</b> second?'], [20 / 6, 'That is upside down.']], hint: 'Current is charge divided by time.', steps: ['*I* = *Q* / *t* = 6.0 C / 20 s = 0.30 A'], say: 'Right. And 0.30 A flow back to the battery on the other side.' } },

      { t: 'guess', ask: 'A battery makes a lamp glow. You take the lamp out and connect a part that lets charge through less easily. What does the battery do now?', a: 1, options: [
        { t: 'It gives the same current as before', say: 'This is a very common idea. But a battery has no fixed current. What stays nearly the same is its push. How much flows depends on the part you connect, as you saw with A, B and the lamp.' },
        { t: 'It gives less current', say: 'Yes. The battery only sets the push. A part that resists more lets less current through.' },
        { t: 'It pushes harder, so more current flows', say: 'The push of the battery hardly changes, whatever you connect. So a part that resists more gets less current.' }] },

      { t: 'lab', sim: 'bench', title: 'Volts and amperes', intro: 'A and B are <b>resistors</b>: parts that are made to hold a current back. Turn the knob to push harder. The upper meter, a <b>voltmeter</b>, touches the part on both sides and reads the push in volts. The clamp meter reads the current. The white dot in the graph shows both at once.' },

      { t: 'text', title: 'The battery pushes, the part decides', verdict: true, body: [
        '<p><b>Voltage</b> is the push. More exactly, it is energy for each coulomb: a battery with 12 V gives 12 joules to every coulomb that it moves. In unit 5, water pushed harder the higher it stood. Voltage is that height for charge. And like a height, a voltage is always counted from one place to another. That is why a voltmeter touches a part on both sides: it reads the voltage <b>across</b> the part.</p><p><b>Resistance</b> tells how many volts a part needs for each ampere. Its unit is the <b>ohm</b>, written \u03a9.</p><div class="eq">*V* = *I* *R* <small>Ohm\u2019s law: voltage is current times resistance. So the current is *I* = *V* / *R*.</small></div><p>Many parts keep their resistance. Then twice the voltage gives twice the current, and the graph is a straight line. A lamp does not: its wire gets hot, its resistance grows, and the line bends. In stop 1 we left that out: there, twice the push gave exactly twice the current. A motor that turns is not so simple either: it draws less than *V* / *R*. In our problems we leave that out too.</p>'] },

      { t: 'order', title: 'Who draws the most?', ask: 'Think of volts and ohms together. Start with the <b>smallest</b> current.', miss: 'Not yet. Divide the volts by the ohms for the ones that are left, at least roughly.', say: 'Right. Even a small push drives a huge current when the resistance is tiny. That is how 12 V can start an engine.', items: [
        ['A wall clock: 1.5 V and 15,000 \u03a9', '0.0001 A'], ['A computer fan: 12 V and 60 \u03a9', '0.20 A'], ['A headlight: 12 V and 3.0 \u03a9', '4.0 A'], ['A toaster: 120 V and 15 \u03a9', '8.0 A'], ['A starter motor: 12 V and 0.080 \u03a9', '150 A']] },

      { t: 'example', title: 'A sensor under the hood', ask: 'A temperature sensor in a car engine has a resistance of 2.5 k\u03a9. The computer of the car puts 5.0 V across it. How big is the current?', steps: [
        ['The letter k means thousand.', '*R* = 2.5 k\u03a9 = 2,500 \u03a9'],
        ['You know the voltage and the resistance. Turn Ohm\u2019s law around.', '*V* = *I* *R*, so *I* = ' + F('*V*', '*R*')],
        ['Put in the numbers.', '*I* = ' + F('5.0 V', '2,500 \u03a9') + ' = 0.0020 A'],
        ['Small currents are easier to read in milliamperes. 1 mA is a thousandth of an ampere.', '*I* = 2.0 mA']] },

      { t: 'faded', ask: 'A seat heater in a car draws 4.0 A from the 12 V battery.', lines: [
        { line: 'Its resistance:', ans: 3, unit: '\u03a9', traps: [[48, 'You multiplied. How many volts does it need for each ampere?'], [1 / 3, 'That is upside down. Resistance is volts for each ampere.']], hint: '*R* = *V* / *I*', steps: ['*R* = 12 V / 4.0 A = 3.0 \u03a9'] },
        { line: 'With the engine running, the voltage in the car rises to 14 V. The current is now:', ans: 14 / 3, unit: 'A', traps: [[42, 'You multiplied. More resistance means less current, so divide by it.'], [3 / 14, 'That is upside down.']], hint: 'The heater keeps its 3.0 \u03a9.', steps: ['*I* = 14 V / 3.0 \u03a9 = 4.67 A'] },
        { line: 'On low, only 2.0 A may flow through it. That needs a voltage of:', ans: 6, unit: 'V', traps: [[1.5, 'You divided. Each ampere needs 3.0 V. How many volts do 2 amperes need?']], hint: '*V* = *I* *R*', steps: ['*V* = 2.0 A \u00d7 3.0 \u03a9 = 6.0 V'], say: 'Right. Half the current needs half the voltage.' }] },

      { t: 'practice', make(r, k) {
        if (k % 3 === 0) {
          const [what, V, lo, hi, st] = r.pick([['A coffee maker', 120, 12, 18, 1], ['A small signal lamp', 12, 40, 90, 5], ['The heater of a car seat', 12, 2, 5, .5], ['The bulb of a flashlight', 3, 4, 10, 1], ['An electric blanket', 120, 130, 240, 10]]), R = r.step(lo, hi, st), I = V / R;
          return { ask: what + ' with a resistance of ' + L.num(R, 2 + (R >= 100)) + ' \u03a9 is connected to ' + V + ' V. How big is the current?', ans: I, unit: 'A', traps: [[V * R, 'You multiplied. A bigger resistance must give <b>less</b> current, so divide by it.'], [R / V, 'That is upside down. Divide the volts by the ohms.']], hint: '*I* = *V* / *R*', steps: ['*V* = *I* *R*, so *I* = *V* / *R*', '*I* = ' + V + ' V / ' + L.num(R, 2 + (R >= 100)) + ' \u03a9 = ' + L.num(I) + ' A'] };
        }
        if (k % 3 === 1) {
          if (r() < .5) { const [what, V, lo, hi, st] = r.pick([['A hair dryer', 120, 8, 14, .5], ['A car headlight', 12, 3, 8, .5], ['A soldering iron', 24, 1.5, 4, .5]]), I = r.step(lo, hi, st), R = V / I; return { ask: what + ' draws ' + L.num(I, 2 + (I >= 10)) + ' A from ' + V + ' V. What is its resistance?', ans: R, unit: '\u03a9', traps: [[V * I, 'You multiplied. Resistance is volts for each ampere.'], [I / V, 'That is upside down. How many volts does one ampere need?']], hint: '*R* = *V* / *I*', steps: ['*R* = *V* / *I*', '*R* = ' + V + ' V / ' + L.num(I, 2 + (I >= 10)) + ' A = ' + L.num(R) + ' \u03a9'] }; }
          const V = r.pick([3, 5, 9]), m = r.step(2, 20, .5), R = V / (m / 1000); return { ask: 'A sensor draws ' + L.num(m, 2 + (m >= 10)) + ' mA from ' + V + ' V. What is its resistance in ohms?', ans: R, unit: '\u03a9', traps: [[V / m, 'You put in milliamperes as if they were amperes. ' + L.num(m, 2 + (m >= 10)) + ' mA is ' + L.num(m / 1000) + ' A.'], [V * m / 1000, 'You multiplied. Resistance is volts for each ampere.'], [m / 1000 / V, 'That is upside down.']], hint: 'First change the current to amperes: 1,000 mA are 1 A.', steps: ['*I* = ' + L.num(m, 2 + (m >= 10)) + ' mA = ' + L.num(m / 1000) + ' A', '*R* = *V* / *I* = ' + V + ' V / ' + L.num(m / 1000) + ' A = ' + L.num(R) + ' \u03a9'] };
        }
        if (r() < .5) { const [what, Is, Rs] = r.pick([['a heater wire', [2, 3, 4, 5, 8], [2.4, 4.8, 6, 12]], ['a lamp', [.4, .6, .8, 1.2, 1.5], [6, 9, 15]], ['a long cable', [5, 8, 10, 12, 15], [.2, .3, .4]]]), I = r.pick(Is), R = r.pick(Rs), V = I * R; return { ask: 'A current of ' + L.num(I, 2 + (I >= 10)) + ' A flows through ' + what + ' with ' + L.num(R, 2) + ' \u03a9. What voltage does that need?', ans: V, unit: 'V', traps: [[I / R, 'You divided. Every ampere needs ' + L.num(R, 2) + ' V, so multiply.'], [R / I, 'You divided. More current needs <b>more</b> voltage.']], hint: '*V* = *I* *R*', steps: ['*V* = *I* *R* = ' + L.num(I, 2 + (I >= 10)) + ' A \u00d7 ' + L.num(R, 2) + ' \u03a9 = ' + L.num(V) + ' V'] }; }
        const m = r.pick([.2, .3, .4, .6, .8, 1.2, 1.5, 2.5]), q = r.pick([2, 3, 4, 5, 8]), V = m * q; return { ask: 'A current of ' + L.num(m, 2) + ' mA flows through a resistor of ' + q + ' k\u03a9. What is the voltage across it?', ans: V, unit: 'V', traps: [[V * 1000, 'You changed the kilo-ohms, but not the milliamperes. ' + L.num(m, 2) + ' mA is ' + L.num(m / 1000, 2) + ' A.'], [V / 1000, 'You changed the milliamperes, but not the kilo-ohms. ' + q + ' k\u03a9 is ' + L.num(q * 1000, 1) + ' \u03a9.'], [q / m, 'You divided. More current needs more voltage.'], [m / q, 'You divided. More current needs more voltage.']], hint: 'Change to amperes and ohms first, then *V* = *I* *R*.', steps: ['*I* = ' + L.num(m / 1000, 2) + ' A and *R* = ' + L.num(q * 1000, 1) + ' \u03a9', '*V* = *I* *R* = ' + L.num(V) + ' V'], say: 'Right. Milli times kilo is one, so you may also multiply mA by k\u03a9 directly.' };
      } },

      { t: 'check', qs: [
        { ask: 'A small battery has \u201c9 V\u201d printed on it. What stays nearly the same, whatever you connect to it?', a: 0, options: [['Its push: 9 joules for each coulomb', 'Right. How many coulombs flow in each second depends on what is connected.'], ['Its current', 'Connect a small lamp to it, and then a strong motor. Do they draw the same current?'], ['The number of electrons in each second', 'That would be a fixed current. But the current depends on what you connect.']] },
        { ask: 'The graph shows two resistors. Which one has the greater resistance?', pic: twoLines, a: 1, fixed: true, options: [['P, because its line is steeper', 'Steeper means more current for the same voltage. Is that more or less resistance?'], ['Q, because its line is flatter', 'Right. At the same voltage, less current gets through Q.'], ['Both the same, because both lines are straight', 'Straight only means that the resistance does not change. Compare the currents at 12 V.']] },
        { ask: 'You double the voltage across a resistor that follows Ohm\u2019s law. What happens?', a: 2, options: [['The resistance doubles, and the current stays the same.', 'A resistor does not change when you push harder. What does Ohm\u2019s law say about the current?'], ['The current and the resistance both double.', 'The current does. But resistance is volts per ampere. Twice the volts with twice the amperes gives the same number.'], ['The current doubles, and the resistance stays the same.', 'Right. That is why the graph of current against voltage is a straight line.']] },
        { ask: 'Why does the resistance of a lamp grow when it glows?', a: 1, options: [['The current uses up the wire.', 'The wire stays there, and the current is not used up. What else changes when it glows?'], ['Its wire gets hot, and hot metal resists more.', 'Right. In hot metal the atoms shake more, and electrons bump into them more often.'], ['The battery pushes less when the lamp is bright.', 'The battery pushes about as hard as before. Something in the lamp itself changes.']] }] },

      { t: 'book', secs: ['20.2'], look: ['how the book explains voltage as the push that drives a current', 'what an ohm is, in volts and amperes', 'which materials do not follow Ohm\u2019s law'],
        q: { ask: 'Use what you read. A current of 2.50 A flows through a headlight at 12.0 V. What is its resistance?', ans: 4.8, unit: '\u03a9', traps: [[30, 'You multiplied. That gives the power, which comes in stop 4.'], [2.5 / 12, 'That is upside down. How many volts does one ampere need?']], hint: '*R* = *V* / *I*', steps: ['*R* = 12.0 V / 2.50 A = 4.80 \u03a9'] } },

      { t: 'tell', ask: 'Someone connects a small lamp to a car battery and measures 0.5 A. Then they connect a big heater to the same battery and measure 10 A. They ask: \u201cHow can the same battery give different currents?\u201d Explain it.', model: 'A battery does not give a fixed current. It gives a nearly fixed push, here 12 V. How much current flows depends on the resistance of the part. The heater has a small resistance, so the same push drives a big current. The small lamp resists more, so less current flows through it.', points: ['The battery sets the voltage, not the current.', 'The current depends on the resistance of the part.', 'Less resistance means more current at the same voltage.'] }]
  });
})();
