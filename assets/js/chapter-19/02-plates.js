/* Stop 2. Two plates and a spark: the field is the slope of the voltage. OpenStax 19.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c19, F = L.frac, lim = U.lim;

  /* ---------- the spark gap ----------
     Two flat plates in dry air, the left one at 0 V. Voltage in kV, distance in mm, so the field in kV/mm is the same number as in million V/m. A spark jumps at 3 million V/m, which is a rule of thumb. */
  const MOST = U.AIR / 1e6;
  L.sims.spark = lab => {
    const v = () => lab.v, M = () => lab.memo.t, E = () => v().V / v().d, marks = () => lab.memo.marks = lab.memo.marks || [], snap = L.tone('sawtooth'); let bolt = 0, lock = 0, tone = 0, quiet = false, moved = false, last = 0, seed = 1, base = 0;
    /* the spark jumps when the slope is reached, also when a slider was moved past it in one step */
    const strike = k => {
      const { V, d } = v(), at = k === 'V' ? [d, MOST * d] : [V / MOST, V], held = last; bolt = 1; lock = 1.1; tone = .05; seed++; snap.on(1300, .3); const i = marks().findIndex(m => Math.abs(m[0] - at[0]) < .05); if (i >= 0) marks().splice(i, 1); marks().push(at.map(a => +a.toFixed(2))); while (marks().length > 8) marks().shift(); lab.save();
      quiet = true; lab.set('V', 0); quiet = false; lab.enable('V', false);
      if (k === 'V') { lab.note('Spark at ' + L.fix(MOST * d, 1) + ' kV. The supply has switched itself off.', 'ok'); if (d === 1) lab.hit('one'); if (d === 5) lab.hit('five'); return; }
      if (V === 20 && held === 7 && d === 6) { lab.note('It held at 7 mm. On the way to 6 mm, a spark jumped.', 'ok'); return lab.hit('hold'); }
      lab.note('A spark jumped on the way from ' + held + ' mm to ' + d + ' mm.' + (V === 20 && !M().hold ? ' Where exactly is the limit? Set 20 kV again and go in steps of 1 mm.' : ''), 'no');
    };
    const geo = (w, h) => { const sm = w < 600, low = h < 320, x0 = sm ? 44 : 70, S = (w - x0 - (sm ? 14 : 34)) / 31, half = low ? 27 : sm ? 34 : 42, ye = half + (low ? 25 : 31), bench = ye + half + (low ? 9 : 14); return { sm, low, x0, S, half, ye, bench, base: h - 36, top: bench + (low ? 24 : 34), X: d => x0 + d * S }; };
    return {
      controls: [
        { k: 'd', name: 'Distance', min: 1, max: 30, step: 1, def: 20, unit: 'mm', dec: 0 },
        { k: 'V', name: 'Voltage', min: 0, max: 60, step: .5, def: 0, unit: 'kV', dec: 1 }],
      change(k, hand) { if (quiet) return; if (lock > 0 && k === 'V') { quiet = true; lab.set('V', 0); quiet = false; return; } if (hand) { moved = true; if (!lock) lab.note(''); } if (v().V > 0 && v().V >= MOST * v().d - 1e-6) strike(k); last = v().d; },
      start() { last = v().d; },
      meters: [{ name: '<span style="color:' + D.c.field + '">Field between them</span>', val: () => L.fix(E(), 2) + ' million V/m' }, { name: 'For each millimeter', val: () => L.fix(E() * 1000, 0) + ' V' }],
      tasks: [
        { id: 'one', ask: 'Set the distance to 1 mm. Then raise the voltage slowly. When does a spark jump?', say: 'It jumps at 3 kV, that is 3,000 V. This experiment uses a rule of thumb for dry air: 3,000 V for each millimeter.' },
        { id: 'five', ask: 'Now the door knob: a gap of 5 mm. How many volts does this spark take? Say a number before you try.', say: 'A gap of 5 mm takes about 15 kV. Five times the distance needs five times the voltage.' },
        { id: 'hold', ask: 'Put the plates 20 mm apart and set 20 kV. Then bring them closer, millimeter by millimeter. What is the smallest whole distance without a spark?', hint: 'Go on until a spark jumps. Then you know that the distance before it was the last safe one.', say: 'The smallest safe distance is 7 mm. Look at your sparks in the graph: they lie on one straight line, with 3 kV for each millimeter.' },
        { id: 'double', ask: 'Set 5 mm and 10 kV, and read the field. Then double both. What happens to the field?', hint: 'Which one do you have to change first, so that no spark jumps?', when: () => base > .5 && v().V === 20 && v().d === 10, hold: .7, say: 'It stays at 2 million V/m. The hill is twice as high and twice as long, so it is just as steep.' },
        { id: 'aim', ask: 'Make a field of exactly 1.50 million V/m with 24 kV. Work out the distance first.', hint: '1.50 million V/m is 1.5 kV for each millimeter. How many millimeters does it take to get to 24 kV?', when: () => v().V === 24 && v().d === 16, hold: 1, say: 'The plates must be 16 mm apart, because 24 kV / 16 mm = 1.5 kV for each millimeter.' }],
      height: w => w < 600 ? 370 : 410,
      describe: () => 'Two metal plates face each other in dry air, ' + v().d + ' millimeters apart. The voltage between them is ' + L.fix(v().V, 1) + ' kilovolts, so the field is ' + L.fix(E(), 2) + ' million volts per meter. Below them the voltage is drawn as a hill with this slope.' + (bolt ? ' A spark jumps from plate to plate.' : '') + (marks().length ? ' There were sparks at ' + marks().map(m => L.fix(m[0], 1) + ' millimeters and ' + L.fix(m[1], 1) + ' kilovolts').join(', ') + '.' : ''),
      tick(dt) { if (tone) { tone -= dt; if (tone <= 0) { tone = 0; snap.off(); } } bolt = Math.max(0, bolt - dt * 1.05); if (lock) { lock -= dt; if (lock <= 0) { lock = 0; lab.enable('V', true); } } const at = v().V === 10 && v().d === 5; if (at && base <= .5) base += dt; return bolt > 0 || lock > 0 || tone > 0 || (at && base <= .5); },
      grab: (x, y, w, h, reach) => { const z = geo(w, h), a = z.X(v().d); return y < z.bench + 8 && x > a - reach * .6 && x < a + 44 + reach * .5 ? { dx: a - x } : null; },
      drag(p, x, y, w, h) { const z = geo(w, h), d = lim(Math.round((x + p.dx - z.x0) / z.S), 1, 30); if (d !== v().d) lab.set('d', d, true); },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, low, x0, half, ye, bench, base: yb, top, X } = z, { V, d } = v(), e = E() / MOST, xr = X(d), hot = U.hue(V / 60), zero = U.hue(0), n = Math.round(e * (sm ? 5 : 7) + (V ? .5 : 0)), Y = a => yb - (yb - top) * a / 60;
        /* the bench, and the two plates on posts of glass. The right one slides. */
        D.ground(g, 0, w, bench, { depth: 12 }); const plate = (x, s, c) => {
          const x1 = s < 0 ? x - 15 : x, px = x + s * 8; D.box(g, px - 4, ye + half - 6, 8, bench - ye - half + 6, 2, D.fade(g, px - 4, 0, px + 4, 0, ['#2f4d57', '#a9d6dd', '#3d6570'])); D.box(g, px - 15, bench - 5, 30, 6, 2, '#767c96'); D.box(g, s < 0 ? -4 : x + 13, ye - 5, s < 0 ? x - 9 : 26, 10, 3, D.fade(g, 0, ye - 5, 0, ye + 5, ['#6b7190', '#dfe3f0', '#525873']));
          D.box(g, x1, ye - half, 15, 2 * half, 7, D.fade(g, 0, ye - half, 0, ye + half, ['#8d94b2', '#5a607c', '#2f3448'])); g.save(); g.beginPath(); g.ellipse(x - s * -4, ye, 4.6, half - .5, 0, 0, D.TAU); g.fillStyle = D.fade(g, 0, ye - half, 0, ye + half, ['#ffffff', '#c9cee2', '#7d84a2']); g.fill(); g.globalAlpha = .4; g.fillStyle = U.css(c); g.fill(); g.restore();
        }; if (V) U.light(g, () => D.glow(g, xr + 4, ye, half * 1.9, hot, .5 * V / 60 + .12)); plate(x0, -1, zero); plate(xr, 1, hot);
        /* the field: from plus to minus. More lines, stronger field. */
        for (let i = 0; i < n; i++) { const y = ye + (half - 8) * (n > 1 ? 2 * i / (n - 1) - 1 : 0); D.line(g, x0 + 2, y, xr - 2, y, 'rgba(186,172,255,' + (.3 + .5 * e) + ')', 1.5); if (xr - x0 > 26) { const m = (x0 + xr) / 2 + (i % 2 ? 8 : -8) * (xr - x0 > 60 ? 1 : 0); g.beginPath(); g.moveTo(m - 6, y); g.lineTo(m + 4, y - 4); g.lineTo(m + 4, y + 4); g.closePath(); g.fillStyle = 'rgba(206,196,255,' + (.5 + .5 * e) + ')'; g.fill(); } if (!low) { U.sig(g, xr + 5, y, sm ? 3.6 : 4.4, 1); U.sig(g, x0 - 5, y, sm ? 3.6 : 4.4, -1); } }
        if (e > .75) U.light(g, () => D.glow(g, (x0 + xr) / 2, ye, (xr - x0) / 2 + 26, [150, 140, 255], (e - .75) * .9));
        U.bolt(g, xr, ye - half * .3, x0, ye + half * .25, seed, bolt);
        D.text(g, '0 V', x0 - 8, ye - half - 12, { a: 'center', s: 13.5, b: 700, c: '#c9cde0' }); D.text(g, V ? L.fix(V, 1) + ' kV' : '0 V', lim(xr + 8, x0 + 52, w - 34), ye - half - 12, { a: 'center', s: 13.5, b: 700, c: U.css(hot.map(k => Math.round(k + (255 - k) * .25))) }); if (!moved) D.handle(g, xr + 27, ye, 'x');
        /* the voltage as a hill, with the same scale from left to right as the plates */
        const a = D.axes(g, { x: x0, y: top, w: 31 * z.S, h: yb - top, xr: [0, 31], yr: [0, 60], xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 20, 40, 60], fx: q => q === 30 ? '30 mm' : String(q), yl: 'voltage (kV)', yo: sm ? 38 : 40, s: 12.5 }); void a;
        [x0, xr].forEach(q => D.line(g, q, bench + 3, q, q === x0 ? top : Y(V), 'rgba(200,206,230,.3)', 1, [3, 4]));
        if (V) { g.beginPath(); g.moveTo(x0, yb); g.lineTo(xr, Y(V)); g.lineTo(xr, yb); g.closePath(); g.fillStyle = D.fade(g, 0, Y(60), 0, yb, [U.css(U.hue(1), .95), U.css(U.hue(.62), .8), U.css(U.hue(.4), .55), U.css(U.hue(.1), .2)]); g.fill(); U.thread(g, [[x0, yb], [xr, Y(V)]], hot, 2.6); U.light(g, () => D.glow(g, xr, Y(V), 18, hot, .7)); D.dot(g, xr, Y(V), 4.5, '#fff'); }
        /* the sparks so far. When there are three of them, the line that they lie on. */
        const m = marks(); if (m.length > 2) { D.line(g, x0, yb, X(20), Y(60), 'rgba(255,122,128,.9)', 1.8, [7, 5]); D.text(g, sm ? 'too steep: spark' : 'too steep: a spark jumps', X(sm ? 15.4 : 16.4), Y(sm ? 55 : 54), { a: 'right', s: 13, b: 600, c: '#ff9ea2', halo: '#000' }); D.text(g, '3 kV for each mm', X(20) + 8, Y(56), { s: 13, c: '#ff9ea2', halo: '#000' }); }
        m.forEach(([q, p]) => { U.light(g, () => D.glow(g, X(q), Y(p), 12, [255, 210, 110], .6)); g.save(); g.translate(X(q), Y(p)); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.4 : 6.5, t = i * Math.PI / 4; g.lineTo(r * Math.sin(t), -r * Math.cos(t)); } g.closePath(); g.fillStyle = D.c.gold; g.fill(); g.restore(); }); if (!m.length) D.text(g, sm ? 'sparks leave stars here' : 'every spark will leave a star here', X(1), Y(sm ? 50 : 50), { s: 13, c: '#8f93aa', halo: '#000' });
      }
    };
  };

  /* ---------- the printer that writes the date on a milk carton ----------
     Every drop gets its own charge. The field between the plates is the same for all, so a drop with more charge is pushed up more. Letters of 5 by 7 dots: one number for each column, its lowest bit is the top dot.
     The carton moves to the right, so the last column is printed first. Every column takes the same time, STEP, with room for 7 drops. */
  const FONT = { M: [127, 2, 12, 2, 127], A: [126, 17, 17, 17, 126], Y: [7, 8, 112, 8, 7], ' ': [0, 0, 0], 1: [0, 66, 127, 64, 0], 2: [66, 97, 81, 73, 70] }, COLS = [...'MAY 12'].flatMap(c => FONT[c].concat(0)).slice(0, -1), LAST = COLS.length - 1, STEP = .15, FLY = 1.1, ALL = COLS.length * STEP + FLY + 2.8;
  const DOTS = COLS.flatMap((b, c) => [1, 2, 3, 4, 5, 6, 7].filter(r => b >> (7 - r) & 1).map(r => ({ c, r, t: (LAST - c + (r - 1) / 7) * STEP }))); /* column, row from below, and when the drop leaves the nozzle */
  const printer = host => {
    let kV = 3; U.movie(host, {
      cap: 'Every ink drop is negative, and each one gets its own amount of charge. Lower the voltage, and the letters get flat.', knob: { min: 0, max: 3, step: .25, at: 3, label: 'Voltage between the plates', show: x => L.fix(x, 2) + ' kV', set: x => { kV = x; } },
      at: ALL - 1.4, height: w => w < 520 ? 196 : 226, label: 'Ink drops fly from a nozzle between two charged plates to a milk carton. Drops with more charge are pushed up more. Dot by dot, they write MAY 12.',
      draw(g, w, h, time) {
        const sm = w < 520, t = time % ALL, y0 = h * .74, xn = sm ? 34 : 58, a = xn + (sm ? 30 : 66), b = a + w * .2, xc = w * (sm ? .59 : .6), p = Math.min(6.2, (w - xc - 22) / COLS.length), k = kV / 3, gap = p * 7.4 + 8, top = y0 - gap - 10, bot = y0 + 12, high = r => r * p * k;
        /* straight, then a parabola between the plates, then straight again */
        const path = (x, r) => { const l = b - a, q = high(r) / (l * l / 2 + l * (xc - b)); return y0 - (x < a ? 0 : x < b ? q * (x - a) ** 2 / 2 : q * l * (l / 2 + x - b)); };
        D.box(g, xc - 10, 12, w - xc + 2, h - 24, 5, D.fade(g, xc, 0, w, 0, ['#cfe0f2', '#ffffff', '#c3d6ea'])); g.fillStyle = '#3f86d8'; g.fillRect(xc - 10, 20, w - xc + 2, sm ? 30 : 38); D.text(g, 'MILK', (xc + w) / 2 - 4, sm ? 36 : 40, { a: 'center', s: sm ? 16 : 20, b: 800, c: '#fff' });
        const gone = Math.min(LAST, (t - FLY) / STEP); DOTS.forEach(q => { if (q.t + FLY < t) D.dot(g, xc + (gone - LAST + q.c) * p, y0 - high(q.r), p * .47, '#1c2340'); });
        /* the nozzle, the ring that charges the drops, the two plates */
        D.box(g, xn - 36, y0 - 11, 38, 22, 4, D.fade(g, 0, y0 - 11, 0, y0 + 11, ['#7d84a8', '#dfe3f0', '#4b5170'])); const hot = U.hue(k); U.plate(g, a, top - 9, b - a, 9, hot); U.plate(g, a, bot, b - a, 9, U.hue(0)); for (let i = 0; i < 5; i++) { const x = a + (b - a) * (i + .5) / 5; D.line(g, x, top, x, bot, 'rgba(186,172,255,' + (.1 + .4 * k) + ')', 1.2); if (kV) { U.sig(g, x, top - 4.5, 3.8, 1); U.sig(g, x, bot + 4.5, 3.8, -1); } }
        D.text(g, kV ? '+' + L.fix(kV, 2) + ' kV' : '0 V', (a + b) / 2, top - 20, { a: 'center', s: 13.5, b: 700, c: U.css(hot) }); D.text(g, '0 V', (a + b) / 2, bot + 21, { a: 'center', s: 13.5, b: 700, c: '#c9cde0' }); D.text(g, 'nozzle', Math.max(xn - 17, 25), y0 - 22, { a: 'center', s: 13 });
        DOTS.forEach(q => { const u = (t - q.t) / FLY; if (u <= 0 || u >= 1) return; const x = xn + 2 + (xc - xn - 2) * u, y = path(x, q.r); U.light(g, () => D.glow(g, x, y, 6, [111, 200, 255], .5)); D.dot(g, x, y, sm ? 1.7 : 2.2, '#d8f0ff'); });
      }
    });
  };

  L.stop({
    id: 'plates', n: 2, title: 'How big is the spark?', why: 'You touch a door knob, and a small spark jumps. How many volts was that?', secs: ['19.2'], min: 20,
    gist: 'The field between two plates is the voltage divided by the distance. It is the slope of the voltage. At about 3 million volts per meter, a spark jumps through dry air.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'A bead with a charge of +5.00 nC falls from the plus plate to the minus plate of a 9.00 V battery. How much energy does it get, in nJ?', ans: 45, unit: 'nJ', traps: [[1.8, 'You divided. Each nC gets 9.00 nJ, and there are 5.00 of them.'], [5 / 9, 'You divided. Each nC gets 9.00 nJ, and there are 5.00 of them.']], hint: 'A volt is a joule for each coulomb. So each nC gets 9.00 nJ.', steps: ['energy = *qV* = 5.00 nC \u00d7 9.00 V = 45.0 nJ'] } },

      { t: 'guess', ask: 'You walk across a carpet and reach for a metal door knob. A spark jumps over the last 5 mm. About how many volts were there between your hand and the knob?', a: 2, options: [
        { t: '15 V', say: 'That is far too little. In dry air, a spark needs about 3,000 V for each millimeter. For 5 mm that makes 15,000 V.' },
        { t: '150 V', say: 'That is still far too little. In dry air, a spark needs about 3,000 V for each millimeter. For 5 mm that makes 15,000 V.' },
        { t: '15,000 V', say: 'Yes. In dry air, a spark needs about 3,000 V for each millimeter. Below you find out why it still does not harm you.' }] },

      { t: 'lab', sim: 'spark', title: 'When does it spark?', intro: 'Two metal plates face each other in dry air. Change their voltage and their distance. You can also drag the right plate. Below them, the voltage is drawn as a hill from one plate to the other. The <b>field</b> tells you how steep this hill is. (1 kV is 1,000 V.)' },

      { t: 'text', title: 'Not how high, but how steep', verdict: true, body: [
        '<p>A long hill can be high and still gentle. A short one can be low and steep. For the air, only the steepness of the voltage counts. It is the <b>electric field</b>, *E*:</p>',
        '<div class="eq">*E* = ' + F('*V*', '*d*') + ' <small>The field between two flat plates at the distance *d*, in volts per meter, V/m.</small></div>',
        '<p>Air is full of molecules, with a few loose electrons between them. When the field reaches about 3 million V/m, it makes these electrons so fast that they knock out more electrons, and those knock out even more. For a moment, the air conducts. That is the spark. (3 million V/m is a rule of thumb. It fits best for gaps of about 1 cm. Over only 1 mm, real air stands about 4 million V/m.)</p>',
        '<p>The field also tells you the <b>force</b> on a charge. To carry a charge *q* from plate to plate, you push with the force *F* over the distance *d*. This work is *Fd*, and it is also *qV*. So *F* = *qV*/*d*:</p><div class="eq">*F* = *qE* <small>The field is the force on each coulomb. 1 V/m is the same as 1 N/C.</small></div>'] },

      { t: 'sort', title: 'Stronger, weaker or the same?', ask: 'Two plates are connected to a power supply. What happens to the field between them?', cats: ['Stronger', 'Weaker', 'The same'], miss: 'Not that. Think of the hill: how high is it now, and how long?', items: [
        ['You double the voltage.', 0, 'Right. The hill is twice as high on the same length, so it is twice as steep.'],
        ['You double the distance.', 1, 'Right. The same height on twice the length: half as steep.'],
        ['You double both.', 2, 'Right. Twice as high and twice as long is just as steep.'],
        ['You take plates that are twice as large.', 2, 'Right. The size of the plates is not in *V*/*d*.'],
        ['You halve the distance and leave the voltage alone.', 0, 'Right. The same height on half the length is twice as steep.']] },

      { t: 'text', title: 'Why the door knob does not harm you', body: [
        '<p>15,000 V sounds deadly. But only a tiny charge jumps, and then it is all gone. The energy of the spark is only about 0.01\u00a0J. A paper clip gets as much when it falls from your hand to the floor.</p>',
        '<p>What harms a body is the current through it, and how much energy it brings. A wall outlet has only 120 V, but it never runs out of charge. It can drive a deadly current through a person for as long as they touch it. A power line has both: a high voltage, and charge without end.</p>',
        '<p>The force *F* = *qE* is useful, too. This printer writes the date on a milk carton without touching it:</p>', printer] },

      { t: 'example', title: 'An air cleaner in the furnace', ask: 'Some heating systems clean the air with charged plates. The plates are 6.00 mm apart, with 4,500 V between them. A speck of dust has a charge of 3.20 \u00d7 10^{\u221217}\u00a0C. How strong is the field, and how hard does it pull on the speck?', steps: [
        ['Change the distance to meters, then divide the voltage by it.', '*E* = ' + F('*V*', '*d*') + ' = ' + F('4,500 V', '0.00600 m') + ' = 7.50 \u00d7 10^{5}\u00a0V/m'],
        ['Is there a spark? Dry air can stand about 30 \u00d7 10^{5}\u00a0V/m. That is four times as much, so no spark jumps.', ''],
        ['The field is the force on each coulomb. Multiply it by the charge.', '*F* = *qE* = 3.20 \u00d7 10^{\u221217}\u00a0C \u00d7 7.50 \u00d7 10^{5}\u00a0V/m = 2.40 \u00d7 10^{\u221211}\u00a0N'],
        ['That sounds like nothing. But such a speck weighs only about 10^{\u221213}\u00a0N. The force is more than 200 times its weight, so it flies to the plate and sticks there.', '']] },

      { t: 'faded', ask: 'In a printer, two plates are 3.00 mm apart. The voltage between them is 2,400 V.', lines: [
        { line: 'The field between the plates:', ans: 8e5, unit: 'V/m', sci: true, traps: [[800, 'That is the voltage for each millimeter. Change 3.00 mm to meters first.'], [7.2, 'You multiplied. The field is the voltage divided by the distance.'], [1.25e-6, 'That is upside down.']], hint: '3.00 mm is 0.00300 m. *E* = *V*/*d*.', steps: ['*E* = 2,400 V / 0.00300 m = 8.00 \u00d7 10^{5}\u00a0V/m'] },
        { line: 'The force on a drop with a charge of 5.00 \u00d7 10^{\u221213}\u00a0C:', ans: 4e-7, unit: 'N', sci: true, traps: [[1.2e-9, 'You multiplied the charge by the voltage. That is an energy. Use the field.'], [6.25e-19, 'You divided. The field is the force on each coulomb, so multiply.']], hint: '*F* = *qE*, with the field from the first line.', steps: ['*F* = 5.00 \u00d7 10^{\u221213}\u00a0C \u00d7 8.00 \u00d7 10^{5}\u00a0V/m = 4.00 \u00d7 10^{\u22127}\u00a0N'] },
        { line: 'The voltage at which a spark would jump. Take 3.00 \u00d7 10^{6}\u00a0V/m for the air.', ans: 9000, unit: 'V', traps: [[9e6, 'The distance has to be in meters: 0.00300 m.'], [1e9, 'You divided. Turn *E* = *V*/*d* around: *V* = *Ed*.']], hint: '*V* = *Ed*. Or count 3,000 V for each millimeter.', steps: ['*V* = *Ed* = 3.00 \u00d7 10^{6}\u00a0V/m \u00d7 0.00300 m = 9,000 V'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const cm = r() < .3, d = cm ? r.pick([1.2, 1.5, 2, 2.5, 4, 5]) : r.pick([.5, .8, 1.5, 2, 2.5, 4, 5, 8]), m = d * (cm ? .01 : .001), V = r.pick(cm ? [3000, 4500, 6000, 9000, 12000] : [120, 240, 600, 900, 1200]), E = V / m, s = L.num(d) + (cm ? ' cm' : ' mm'), M = m.toPrecision(3); return { ask: r.pick(['Two flat metal plates are ' + s + ' apart, with ' + L.num(V) + ' V between them.', 'A power supply holds a voltage of ' + L.num(V) + ' V between two plates. They are ' + s + ' apart.', 'In a dust filter, two plates are ' + s + ' apart. The voltage between them is ' + L.num(V) + ' V.']) + ' How strong is the field between them?', ans: E, unit: 'V/m', sci: true, traps: [[V / d, 'That is the voltage for each ' + (cm ? 'centimeter' : 'millimeter') + '. Change the distance to meters first.'], [V * m, 'You multiplied. The field is the voltage divided by the distance.'], [m / V, 'That is upside down. Divide the voltage by the distance.'], [V * d, 'You multiplied. The field is the voltage divided by the distance.']], hint: '*E* = *V*/*d*, with the distance in meters.', steps: ['*d* = ' + M + ' m', '*E* = ' + L.num(V) + ' V / ' + M + ' m = ' + L.sci(E) + ' V/m'] };
        }
        if (k % 3 === 1) {
          if (r() < .5) { const d = r.pick([.5, .8, 1.2, 1.5, 2, 2.5, 3.5, 4, 6, 8, 12]), V = 3000 * d; return { ask: r.pick(['A spark jumps over ' + L.num(d) + ' mm from a finger to a car door.', 'A spark jumps over a gap of ' + L.num(d) + ' mm between two flat plates.', 'Someone pulls off a sweater, and a spark jumps over ' + L.num(d) + ' mm.']) + ' Dry air lets a spark through at 3.00 \u00d7 10^{6}\u00a0V/m. How high was the voltage?', ans: V, unit: 'V', traps: [[3e6 * d, 'The distance has to be in meters. ' + L.num(d) + ' mm is ' + (d / 1000).toPrecision(3) + ' m.'], [3e6 / (d / 1000), 'You divided. Turn *E* = *V*/*d* around: *V* = *Ed*.'], [3e6 / d, 'You divided. Turn *E* = *V*/*d* around: *V* = *Ed*.'], [3000 / d, 'You divided. Every millimeter needs 3,000 V.']].filter(t => Math.abs(t[0] / V - 1) > .05), hint: '*V* = *Ed*, with the distance in meters. Or count 3,000 V for each millimeter.', steps: ['*V* = *Ed* = 3.00 \u00d7 10^{6}\u00a0V/m \u00d7 ' + (d / 1000).toPrecision(3) + ' m = ' + L.fix(V, 0) + ' V'] }; }
          const V = r.pick([4.5, 7.5, 9, 12, 13.5, 18, 21, 24, 36, 45]), d = V / 3; return { ask: r.pick(['The spark plug tester in a garage makes ', 'A generator for experiments makes ', 'A gas lighter for the kitchen makes ']).replace('A gas lighter for the kitchen makes ', V > 20 ? 'A generator for experiments makes ' : 'A gas lighter for the kitchen makes ') + L.num(V) + ' kV. Dry air lets a spark through at 3.00 \u00d7 10^{6}\u00a0V/m. How far can the spark jump between two flat plates, in mm?', ans: d, unit: 'mm', traps: [[V * 3, 'You multiplied. How many times does 3 kV fit into ' + L.num(V) + ' kV?'], [3 / V, 'That is upside down.'], [d / 1000, 'That is in meters. The question asks for millimeters.']], hint: 'Every millimeter takes 3.00 kV. How many millimeters does ' + L.num(V) + ' kV make?', steps: ['*d* = *V* / *E* = ' + L.fix(V * 1000, 0) + ' V / (3.00 \u00d7 10^{6}\u00a0V/m) = ' + L.sci(d / 1000) + ' m', 'That is ' + L.num(d) + ' mm.'] };
        }
        const q = r.pick([2, 2.5, 4, 5, 6, 8]), d = r.pick([2, 4, 5, 8, 10]), V = r.pick([200, 300, 400, 500, 600, 800]), E = V / d * 1000, f = q * E / 1000, neg = r() < .4; return { ask: 'Two plates are ' + L.num(d) + ' mm apart, with ' + V + ' V between them. A bead between them has a charge of ' + (neg ? '\u2212' : '+') + L.num(q) + ' pC. How strong is the electric force on it, in nN? Give the size, without a sign.', ans: f, unit: 'nN', traps: [[-f, 'The size is right. The question asks for the size only, without a minus.'], [q * V, 'That is *qV*, an energy in pJ. For the force you need the field, *V*/*d*.'], [q * V / d, 'Almost. You left the distance in millimeters.'], [E / q / 1000, 'You divided. The field is the force on each coulomb, so multiply.'], [f * 1000, 'That is in piconewtons. 1 nN is 1,000 pN.']].filter((t, i, l) => Math.abs(Math.abs(t[0] / f) - 1) > .05 || t[0] < 0).filter((t, i, l) => l.findIndex(p => Math.abs(p[0] / t[0] - 1) < .03) === i), hint: 'First the field: *E* = *V*/*d*, with meters. Then *F* = *qE*. A pC is 10^{\u221212}\u00a0C, and a nN is 10^{\u22129}\u00a0N.', steps: ['*E* = ' + V + ' V / ' + (d / 1000).toPrecision(3) + ' m = ' + L.sci(E) + ' V/m', '*F* = *qE* = ' + L.num(q) + ' \u00d7 10^{\u221212}\u00a0C \u00d7 ' + L.sci(E) + ' V/m = ' + L.sci(f * 1e-9) + ' N', 'That is ' + L.num(f) + ' nN, toward the ' + (neg ? 'plus' : 'minus') + ' plate.'] };
      } },

      { t: 'check', qs: [
        { ask: 'How can a small battery of 9 V make a stronger field than a supply of 900 V?', a: 1, options: [['It never can. More volts always make a stronger field.', 'More volts make a higher hill. But is a high hill always a steep one?'], ['It acts over a distance that is much shorter.', 'Right. 9 V over 0.01 mm is as steep as 900 V over 1 mm. Over an even shorter distance, it is steeper.'], ['It is connected to plates that are much larger.', 'The size of the plates does not change *V*/*d*.']] },
        { ask: 'Two large metal plates face each other and are connected to a battery. One electron is close to the plus plate, another one is close to the minus plate. Which one feels the stronger force?', a: 2, options: [['The one close to the plus plate', 'It is pulled by plus, but it is also pushed by minus from farther away. Between large plates, the two together are the same everywhere.'], ['The one close to the minus plate', 'It is pushed by minus, but it is also pulled by plus from farther away. Between large plates, the two together are the same everywhere.'], ['Both feel the same force', 'Right. The hill has the same slope everywhere, so the field is the same everywhere.']] },
        { ask: 'A spark at a door knob takes about 15,000\u00a0V. Why does it not harm you?', a: 0, options: [['Only a tiny charge jumps, so there is very little energy.', 'Right. High voltage means much energy for each coulomb. But here only about a millionth of a coulomb moves.'], ['Static electricity is a different kind of electricity.', 'It is the same charge as in an outlet, only much less of it.'], ['The spark goes into the knob and not into you.', 'The charge flows through your hand, too. That is why you feel it.']] }] },

      { t: 'book', secs: ['19.2'], look: ['How the book gets *E* = *V*/*d* from the work on a charge.', 'Why V/m and N/C are the same unit.', 'The example about the highest voltage between two plates in dry air.'], q: { ask: 'Two large metal plates are 4.00 cm apart in dry air. The air lets a spark through at 3.00 \u00d7 10^{6}\u00a0V/m. What is the highest voltage that they can hold, in kV?', ans: 120, unit: 'kV', traps: [[1.2e5, 'That is in volts. 1 kV is 1,000 V.'], [12000, 'The distance has to be in meters: 4.00 cm is 0.0400 m. Then change V to kV.'], [75000, 'You divided. Turn *E* = *V*/*d* around: *V* = *Ed*.']], hint: '*V* = *Ed*, with the distance in meters. Then change V to kV.', steps: ['*V* = *Ed* = 3.00 \u00d7 10^{6}\u00a0V/m \u00d7 0.0400 m = 120,000 V', 'That is 120 kV.'] } },

      { t: 'tell', ask: 'A friend says: \u201cHigh voltage always means danger.\u201d What do you answer? Use the spark at the door knob.', model: 'The spark at a door knob takes about 15,000\u00a0V, and it only startles you. The voltage only tells you the energy for each coulomb. In this spark, so little charge jumps that the energy is tiny. An outlet has only 120 V, but it can drive a current through a body for a long time, and that can kill. So look at the current and at the energy, not only at the voltage.', points: ['The door knob spark has thousands of volts, but very little charge and energy.', 'Voltage is the energy for each coulomb, not the whole energy.', 'An outlet has fewer volts but can drive a deadly current.'] }
    ]
  });
})();
