/* Stop 6: parts side by side. Every branch gets the full voltage, and the currents add up. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u11, F = L.frac, V12 = 12;

  /* ---------- a board with three rows ----------
     The rows lie between two rails. The left rail is connected to plus (12 V), the right one to minus (0 V). Each row has a switch and two places.
     Places 0 and 1 belong to row 1, places 2 and 3 to row 2, places 4 and 5 to row 3. */
  const NAME = ['1a', '1b', '2a', '2b', '3a', '3b'];
  L.sims.branches = lab => {
    let at = 0, tapped = false; const parts = ['L', 'w', 'n', 'w', 'n', 'w'], volts = [12, 0, 0, 0, 0, 0], lever = [1, 1, 1], mv = [0, 0, 0, 0, 0], shut = i => !!lab.v.sw[i + 1], S = () => U.solve(V12, [0, 1, 2].map(i => [shut(i) ? 0 : Infinity, U.PART[parts[2 * i]][1], U.PART[parts[2 * i + 1]][1]]));
    /* what a row holds when a current flows through it, for example "Lw" for one lamp and wire */
    const row = i => { const p = parts.slice(2 * i, 2 * i + 2); return shut(i) && !p.includes('n') ? p.sort().join('') : ''; }, rows = () => [0, 1, 2].map(row).filter(Boolean).sort().join(' ');
    const geo = (w, h) => {
      const sm = w < 600, k = h / 330, r = Math.min(17, 12.4 * k), xl = sm ? 19 : 64, xr = w - xl, W = xr - xl, ty = U.tray.y(h), yb = ty - 31, y1 = 2.78 * r + 16, dy = (yb - Math.max(44, 50 * k) - y1) / 2;
      return { sm, k, r, xl, xr, W, ty, yb, b: sm ? 23 : 34, pw: W * .235, sx: xl + W * .13, sl: sm ? 30 : 42, am: xl + W * .85, dy, R: i => y1 + dy * i, X: i => xl + W * (i % 2 ? .605 : .365) };
    };
    const put = (i, id) => { parts[i] = id; lab.set('at', NAME[i], true); lab.set('part', id, true); };
    const hand = U.hands({ place(x, y, w, h, loose) { const G = geo(w, h); for (let i = 0; i < 6; i++) { const q = y - G.R(i >> 1); if (Math.abs(x - G.X(i)) < G.pw * .5 && (loose ? Math.abs(q + G.r) < G.dy * .55 : q > -2.78 * G.r - 8 && q < 18)) return i; } return -1; }, get: i => parts[i], put, choose: i => lab.set('at', NAME[i], true), at: () => at });
    const name = p => ({ L: 'a lamp', a: '12 ohms', b: '24 ohms', c: '48 ohms', w: 'wire', n: 'a gap' }[p]);
    return {
      controls: [
        { k: 'at', type: 'pick', name: 'Place (row and side)', def: '1a', options: NAME.map(q => [q, q]) },
        { k: 'part', type: 'pick', name: 'What sits there', def: 'L', options: [...U.tray.list, 'n'].map(p => [p, U.PART[p][0]]) },
        { k: 'sw', type: 'many', name: 'Closed switches', def: { 1: 1, 2: 1, 3: 1 }, options: [['1', 'Row 1'], ['2', 'Row 2'], ['3', 'Row 3']] }],
      meters: [{ name: 'The battery gives', val: () => { const s = S(); return s.short ? 'fuse open' : L.num(s.total) + '\u00a0A'; } }, { name: 'Whole circuit', val: () => { const s = S(); return s.short ? '0\u00a0\u03a9' : isFinite(s.R) ? L.num(s.R) + '\u00a0\u03a9' : 'open'; } }],
      change(k) { if (k === 'at') { at = NAME.indexOf(lab.v.at); lab.v.part = parts[at]; lab.ctl.part.put(parts[at]); } else if (k === 'part') parts[at] = lab.v.part; lab.note(S().short ? 'One row has nothing but wire: a <b>short circuit</b>. The current would be huge, so a fuse has switched the board off.' : '', 'no'); },
      tasks: [
        { id: 'two', ask: 'One lamp glows. Give a second lamp a row of its own. Does the first one get dimmer?', hint: 'Drag a lamp from the tray into the gap of row 2.', when: () => rows() === 'Lw Lw', hold: 1.2, say: 'No, the first one stays as bright. It still gets its full 12 V and its 0.50 A. But the battery now gives twice as much: 1.00 A.' },
        { id: 'off', ask: 'Open the switch of row 1. What does the other lamp do?', hint: 'Tap the switch in the picture, or use the buttons below it.', when: () => !!lab.memo.t.two && !row(0) && rows() === 'Lw', hold: 1.2, say: 'It keeps glowing as if nothing had happened. Each row has its own path from plus to minus.' },
        { id: 'third', ask: 'Put one 24 \u03a9 resistor into each of the three rows, and close all switches. How big is the resistance of the whole circuit?', hint: 'Every row needs one 24 \u03a9 resistor and wire in the other place.', when: () => rows() === 'bw bw bw', hold: 1.2, say: '8.00 \u03a9, only a third of one alone. There are three paths now, so three times as much current gets through.' },
        { id: 'amp', ask: 'Now use only <b>two</b> rows, and make the battery give exactly 1.50 A.', hint: 'How much current does 12 \u03a9 let through at 12 V? How much is still missing?', when: () => rows().split(' ').length === 2 && Math.abs(S().total - 1.5) < 1e-6, hold: 1.2, say: '12 \u03a9 lets 1.00 A through, and 24 \u03a9 lets 0.50 A through. The currents add up.' },
        { id: 'puz', ask: 'A puzzle with four lamps, all glowing: <b>two bright, two dim</b>.', hint: 'Two lamps in one row have to share the 12 V.', when: () => rows() === 'LL Lw Lw', hold: 1.2, say: 'Two bright, two dim. One lamp alone in a row gets all 12 V. The two in one row share them, 6 V for each.' }],
      height: w => w < 600 ? 335 : 410,
      describe: () => { const s = S(); return 'A 12 volt battery with three rows side by side. ' + [0, 1, 2].map(i => 'Row ' + (i + 1) + ': switch ' + (shut(i) ? 'closed' : 'open') + ', ' + name(parts[2 * i]) + ' and ' + name(parts[2 * i + 1]) + ', ' + L.num(s.I[i]) + ' amperes').join('. ') + '. ' + (s.short ? 'A short circuit, the fuse is open.' : 'The battery gives ' + L.num(s.total) + ' amperes.'); },
      tick(dt) {
        const s = S(), calm = L.calm(); let busy = false; const go = (a, i, to, f) => { a[i] += (to - a[i]) * Math.min(1, dt * f); if (Math.abs(to - a[i]) > .005) busy = true; };
        for (let i = 0; i < 6; i++) go(volts, i, s.v[i >> 1][1 + i % 2], 10); for (let i = 0; i < 3; i++) go(lever, i, shut(i) ? 1 : 0, 16); if (!calm) [...s.I, s.I[0] + s.I[1], s.total].forEach((I, i) => { mv[i] += 64 * I * dt; }); return busy || (s.total > 0 && !calm);
      },
      grab(x, y, w, h) { const G = geo(w, h); for (let i = 0; i < 3; i++) if (Math.abs(x - G.sx) < 27 && y > G.R(i) - 30 && y < G.R(i) + 17) return { sw: i }; return hand.grab(x, y, w, h); },
      drag(q, x, y, w, h) { if (q.sw == null) return hand.drag(q, x, y, w, h); if (tapped) return; tapped = true; const v = Object.assign({}, lab.v.sw); if (v[q.sw + 1]) delete v[q.sw + 1]; else v[q.sw + 1] = 1; lab.set('sw', v, true); },
      drop(q) { if (q.sw == null) hand.drop(q); tapped = false; },
      draw(g, w, h) {
        const { sm, r, xl, xr, W, ty, yb, b, pw, sx, sl, am, dy, R, X } = geo(w, h), s = S(), fly = hand.fly, over = fly ? [0, 1, 2, 3, 4, 5].find(i => Math.abs(fly.x - X(i)) < pw * .5 && Math.abs(fly.y - R(i >> 1) + r) < dy * .55) : null;
        D.box(g, 3, 3, w - 6, ty - 12, 10, D.fade(g, 0, 0, 0, ty, ['#121627', '#0c0f1a']), '#2a3048', 1); parts.forEach((p, i) => { if (p === 'L') U.light(g, X(i), R(i >> 1) - r * 1.8, 80, volts[i] / 12); });
        /* wires: each row with its gaps, the rails, the path through the battery */
        const cw = sm ? 15 : Math.min(26, W * .034), bx = xl + W * .4, bl = bx - 4 * cw, br = bx + 4 * cw, way = [U.way([[xl, R(1)], [xl, R(0)], [xr, R(0)], [xr, R(1)]], 10), U.way([[xl, R(1)], [xr, R(1)]]), U.way([[xl, R(2)], [xr, R(2)]])], rail = [U.way([[xl, R(2)], [xl, R(1)]]), U.way([[xr, R(1)], [xr, R(2)]])], main = [U.way([[bl, yb], [xl, yb], [xl, R(2)]], 10), U.way([[xr, R(2)], [xr, yb], [br, yb]], 10)];
        const cuts = way.map((q, i) => { const gap = shut(i) ? [] : [[sx - sl / 2, sx + sl / 2]]; [2 * i, 2 * i + 1].forEach(j => { if (parts[j] === 'n') gap.push([X(j) - b, X(j) + b]); }); let a = 0; const out = gap.map(([p, e]) => { const d = [a, q.near(p, R(i))]; a = q.near(e, R(i)); return d; }); out.push([a, q.len]); return out; });
        U.wires(g, [...cuts.flatMap((c, i) => c.map(d => way[i].cut(...d))), ...[...rail, ...main].map(q => q.pts)], { open: true, w: sm ? 10 : 12, tint: s.short ? 'rgba(255,90,60,.45)' : null }); const o = I => ({ gap: 16, r: sm ? 2.7 : 3.2, c: I ? U.GOLD : U.STILL }); cuts.forEach((c, i) => c.forEach(([p, e]) => U.flow(g, way[i], mv[i], { ...o(s.I[i]), from: p, to: e }))); rail.forEach(q => U.flow(g, q, mv[3], o(s.I[0] + s.I[1]))); main.forEach(q => U.flow(g, q, mv[4], o(s.total)));
        U.cells(g, bx, yb, 8, cw, sm ? 22 : 26); D.text(g, '+', bl - 9, yb - 17, { a: 'center', s: 16, b: 700, c: D.c.plus }); D.text(g, '\u2212', br + 9, yb - 17, { a: 'center', s: 16, b: 700, c: D.c.minus }); D.text(g, '12 V', xl - (sm ? 10 : 14), R(0) - 18, { s: 13, b: 700, c: D.c.plus }); D.text(g, '0 V', xr + (sm ? 10 : 14), R(0) - 18, { a: 'right', s: 13, b: 700, c: D.c.minus });
        for (let i = 0; i < 3; i++) { U.knife(g, sx, R(i), sl, lever[i]); D.text(g, 'row ' + (i + 1), xl + (sm ? 11 : 16), R(i) + (i ? -14 : 17), { s: 12.5 }); D.lcd(g, am, R(i), L.fix(s.I[i], 2) + ' A', { w: sm ? 60 : 78, s: sm ? 14 : 17, c: s.I[i] ? null : '#5f7a70' }); }
        D.line(g, am - (sm ? 30 : 39), yb - 19, am + (sm ? 30 : 39), yb - 19, '#a9acc2', 1.3); D.lcd(g, am, yb, s.short ? 'fuse' : L.fix(s.total, 2) + ' A', { w: sm ? 60 : 78, s: sm ? 14 : 17, c: s.short ? '#ff9a7a' : U.GOLD }); if (s.total) for (let i = 1; i < 3; i++) D.text(g, '+', am, R(i) - dy / 2, { a: 'center', s: 15, b: 600 });
        parts.forEach((p, i) => {
          const x = X(i), y = R(i >> 1), v = s.v[i >> 1][1 + i % 2]; if (i === at || i === over) { g.setLineDash([4, 4]); D.box(g, x - pw / 2 + 3, y - 2.78 * r - 6, pw - 6, 2.78 * r + 19, 7, i === over ? 'rgba(255,255,255,.1)' : null, i === over ? '#fff' : 'rgba(255,255,255,.35)', 1.2); g.setLineDash([]); }
          g.globalAlpha = fly && fly.q.row === i ? .3 : 1; U.part(g, p, x, y, 2 * b, r, p === 'L' ? volts[i] / 12 : 0); g.globalAlpha = 1; if (v > .005 && p !== 'n') D.text(g, L.fix(v, 1) + ' V', x, y + (p === 'L' ? 17 : 21), { a: 'center', s: 13, b: 600, c: '#fff', halo: '#0c0f1a' });
        });
        U.tray.draw(g, w, h); hand.draw(g, b, r);
      }
    };
  };

  /* One open register against three: every register is as slow as before, but three times as many people get through. */
  const store = host => {
    const div = L.el('div', {}); host.append(L.el('figure', { class: 'fig dark' }, div, L.el('figcaption', { html: 'Every register is equally slow. Still, three of them let three times as many people through.' })));
    L.scene(div, { height: w => w < 480 ? 186 : 236, at: 2, label: 'Left: people pass one open store register. Right: people pass three open registers, three times as many in the same time.', draw(g, w, h, t) {
      const z = w < 480 ? 1.2 : 1.6, gap = 21 * z, row = (h - 40) / 3.15;   // size of a person, distance between two of them, distance of two rows
      [1, 3].forEach((n, p) => {
        const x0 = p * w / 2 + 8, x1 = (p + 1) * w / 2 - 8, gx = (x0 + x1) / 2, Y = i => (h - 40) / 2 + 3 + (i - (n - 1) / 2) * row; D.box(g, x0, 6, x1 - x0, h - 40, 8, D.fade(g, 0, 6, 0, h - 34, ['#1a1f36', '#10131f']), '#2f3652', 1); g.save(); g.beginPath(); g.rect(x0 + 1, 6, x1 - x0 - 2, h - 40); g.clip();
        for (let i = 0; i < n; i++) {
          const y = Y(i), go = t * 13 * z + i * gap * .4, s = go % gap, turn = Math.floor(go / gap);
          for (let k = -1, x = x0 - gap + s; x < x1 + gap; k++, x += gap) { const c = ['#8bb8f5', '#ffcf5c', '#7fd8a6', '#c9a2f7'][(((k - turn) * 3 + i) % 4 + 4) % 4]; D.box(g, x - 4.8 * z, y - 1.6 * z, 9.6 * z, 10 * z, 4.4 * z, c); D.dot(g, x, y - 5 * z, 3.7 * z, '#e6d3bd'); }
          D.box(g, gx - 15 * z, y + 6 * z, 30 * z, 7 * z, 2, D.fade(g, 0, y + 6 * z, 0, y + 13 * z, ['#aab0c8', '#4c526a'])); D.box(g, gx - 6 * z, y - .5 * z, 12 * z, 7 * z, 1.5, '#2b3152', '#a6b0dc', 1);
        }
        g.restore(); D.text(g, n === 1 ? '1 register' : '3 registers', (x0 + x1) / 2, h - 17, { a: 'center', s: 14, b: 600, c: '#fff' });
      });
    } });
  };

  L.stop({
    id: 'parallel', n: 6, title: 'Side by side', why: 'At home you switch on one lamp after another, and none of them gets dimmer. How are they connected?', secs: ['21.1'], min: 25,
    gist: 'Side by side, every branch gets the full voltage. The currents add up, and the whole circuit resists less than its smallest part.',
    blocks: [
      { t: 'recall', from: 'From stop 5', q: { ask: 'Two equal lamps are in a row on 12 V. How much voltage does each one get?', ans: 6, unit: 'V', traps: [[12, 'In a row the lamps share the voltage. All steps together make 12 V.'], [24, 'The steps cannot be higher than the battery.']], hint: 'Two equal steps make 12 V.', steps: ['12 V / 2 = 6.0 V'], say: 'Right. In a row they share the voltage. Today each lamp gets a row of its own.' } },

      { t: 'guess', ask: 'A lamp glows on a battery. Now you add a second equal lamp <b>beside</b> it, with its own two wires to the battery. What does the first lamp do?', a: 1, options: [
        { t: 'It gets dimmer', say: 'Most people think so, because the battery now has two lamps to feed. But the first lamp still gets its full 12 V, so its current stays the same. The battery just gives more.' },
        { t: 'It stays as bright as before', say: 'Yes. It still gets its full 12 V, so its current stays the same. The battery gives more current than before.' },
        { t: 'It gets brighter', say: 'Nothing new pushes on the first lamp: it still gets 12 V, so its current stays the same. What does get bigger is the current from the battery.' }] },

      { t: 'lab', sim: 'branches', title: 'Three rows, two rails', intro: 'Each row leads from the left rail (plus) to the right rail (minus). The meters on the right show the current in every row and, below the line, in the battery. The resistance of a lamp is always 24 \u03a9 here.' },

      { t: 'text', title: 'More paths, more current', verdict: true, body: [
        '<p>Parts that lie side by side are connected <b>in parallel</b>. Each row is called a <b>branch</b>. Every branch reaches from plus to minus, so each one gets the full voltage, and Ohm\u2019s law gives its current. The battery has to deliver all of them together:</p><div class="eq">*I* = *I*_{1} + *I*_{2} + *I*_{3} <small>Side by side, the currents add up.</small></div><p>Every new branch opens one more path for the charge. So the whole circuit resists <b>less</b>, not more.</p>',
        store,
        '<p>The rule for the resistance looks a little strange, because the paths add up, not the resistances:</p><div class="eq">' + F('1', '*R*_{p}') + ' = ' + F('1', '*R*_{1}') + ' + ' + F('1', '*R*_{2}') + ' + ' + F('1', '*R*_{3}') + ' <small>*R*_{p} is the resistance of all branches together. The p stands for parallel. For equal branches: divide one resistance by their number.</small></div><p>Homes and cars are wired this way. Every machine gets its full voltage and works without the others. But each one adds its current in the main wire, and that is what trips the breaker in stop 4.</p><p>One more thing: a real battery has some resistance inside. If you add very many lamps, its voltage sinks a little, and they all get a bit dimmer.</p>'] },

      { t: 'sort', title: 'In a row, side by side, or both?', ask: 'Where is this true?', cats: ['In a row (series)', 'Side by side (parallel)', 'Both'], miss: 'Think of your two boards. What was the same everywhere in the row? What was the same for all branches?', items: [
        ['The current is the same in every part.', 0, 'Right. In a row there is only one path for the charge.'],
        ['Every part gets the full voltage of the battery.', 1, 'Right. Each branch reaches from plus to minus.'],
        ['One lamp burns out, and all the others go dark.', 0, 'Right. One gap in the row stops everything.'],
        ['All the charge that leaves the battery comes back to it.', 2, 'Right. No charge gets lost, however the parts are connected.'],
        ['The more parts you add, the less the whole circuit resists.', 1, 'Right. Every new branch is one more path.'],
        ['For each part, the current is its own voltage divided by its own resistance.', 2, 'Right. Ohm\u2019s law works for each single part, wherever it sits.']] },

      { t: 'example', title: 'One circuit, three machines', ask: 'A lamp with 240 \u03a9, a television with 100 \u03a9 and a heater with 12 \u03a9 are plugged into three outlets of the same circuit. It has 120 V, and its breaker is made for 15 A. Is that all right?', steps: [
        ['On one circuit everything is side by side, so each machine gets 120 V. Ohm\u2019s law gives each current.', 'lamp: 120 V / 240 \u03a9 = 0.50 A<br>television: 120 V / 100 \u03a9 = 1.2 A<br>heater: 120 V / 12 \u03a9 = 10 A'],
        ['The wires in the wall carry all three.', '*I* = 0.50 A + 1.2 A + 10 A = 11.7 A'],
        ['That is less than 15 A, so the breaker stays closed. A second heater would be too much. Always plug a heater straight into the wall, never into a power strip.', '11.7 A + 10 A = 21.7 A'],
        ['All together resist less than the heater alone.', '*R*_{p} = ' + F('*V*', '*I*') + ' = ' + F('120 V', '11.7 A') + ' = 10.3 \u03a9']] },

      { t: 'faded', ask: 'In a car, a fan with 6.0 \u03a9 and a seat heater with 4.0 \u03a9 are side by side on the 12 V battery.', lines: [
        { line: 'The current through the fan:', ans: 2, unit: 'A', traps: [[72, 'You multiplied. *I* = *V* / *R*'], [.5, 'That is upside down.'], [1.2, 'You added the resistances, as in a row. But the fan has its own path and gets the full 12 V.']], hint: 'The fan gets the full 12 V. *I* = *V* / *R*', steps: ['*I* = 12 V / 6.0 \u03a9 = 2.0 A'] },
        { line: 'The current that the battery gives:', ans: 5, unit: 'A', traps: [[3, 'That is the seat heater alone. The battery feeds both.'], [1.2, 'You added the resistances, as in a row. Side by side, the currents add up.'], [2.5, 'That is the average. The battery has to give both currents together.']], hint: 'First the current of the seat heater. Then add both.', steps: ['seat heater: *I* = 12 V / 4.0 \u03a9 = 3.0 A', 'together: 2.0 A + 3.0 A = 5.0 A'] },
        { line: 'The resistance of both together:', ans: 2.4, unit: '\u03a9', traps: [[10, 'That would be in a row. Side by side, together they must resist less than the 4.0 \u03a9 alone.'], [5, 'That is the average. Together they must resist less than the 4.0 \u03a9 alone.'], [5 / 12, 'That is 1 / *R*_{p}. Turn it over.']], hint: '*R*_{p} = *V* / *I*, with the whole current.', steps: ['*R*_{p} = 12 V / 5.0 A = 2.4 \u03a9'], say: 'Right. 1 / 6.0 + 1 / 4.0 gives the same: 5 / 12, and turned over that is 2.4.' }] },

      { t: 'practice', make(r, k) {
        if (k % 3 === 0) {
          if (r() < .35) { const [where, V, A] = r.pick([['In a camper van', 12, [[4, 'the fridge'], [2, 'the fan'], [.8, 'a lamp'], [1.5, 'the radio'], [3.5, 'the water pump']]], ['In a workshop', 120, [[9, 'a table saw'], [1.2, 'the lights'], [6, 'a vacuum cleaner'], [.6, 'a radio'], [4.5, 'a grinder']]]]), m = r.mix(A).slice(0, 3), I = m.reduce((s, q) => s + q[0], 0), n = q => L.num(q, 2); return { ask: where + ', three things are side by side (in parallel) on the same ' + V + ' V: ' + m[0][1] + ' with ' + n(m[0][0]) + ' A, ' + m[1][1] + ' with ' + n(m[1][0]) + ' A and ' + m[2][1] + ' with ' + n(m[2][0]) + ' A. How much current flows in the main wire?', ans: I, unit: 'A', traps: U.traps([[I / 3, 'That is the average. The main wire carries all three currents together.'], [Math.max(...m.map(q => q[0])), 'That is only the biggest one. The main wire carries all three.'], [V * I, 'You multiplied by the voltage. That is the power.']]), hint: 'Side by side, the currents add up.', steps: ['*I* = ' + m.map(q => n(q[0]) + ' A').join(' + ') + ' = ' + L.num(I) + ' A'] }; }
          const [V, R] = r.pick([[12, r.mix([4, 6, 8, 10, 15, 24, 30]).slice(0, 2)], [120, r.mix([15, 20, 24, 40, 60, 80, 240]).slice(0, 2)], [6, r.mix([5, 10, 12, 20, 30]).slice(0, 2)]]), [a, c] = R, i1 = V / a, i2 = V / c, I = i1 + i2;
          return { ask: 'Two resistors of ' + a + ' \u03a9 and ' + c + ' \u03a9 are side by side (in parallel) on ' + V + ' V. How much current does the source give?', ans: I, unit: 'A', traps: U.traps([[V / (a + c), 'You added the resistances, as in a row. Side by side, each one gets the full ' + V + ' V.'], [i1, 'That is the ' + a + ' \u03a9 branch alone. Add the other one.'], [i2, 'That is the ' + c + ' \u03a9 branch alone. Add the other one.'], [I / 2, 'That is the average. The source has to give both currents together.']]), hint: 'Find the current of each branch with *I* = *V* / *R*. Then add them.', steps: ['*I*_{1} = ' + V + ' V / ' + a + ' \u03a9 = ' + L.num(i1) + ' A', '*I*_{2} = ' + V + ' V / ' + c + ' \u03a9 = ' + L.num(i2) + ' A', '*I* = *I*_{1} + *I*_{2} = ' + L.num(I) + ' A'] };
        }
        if (k % 3 === 1) {
          if (r() < .35) { const [n, R] = r.pick([[2, 48], [3, 60], [4, 100], [5, 50], [3, 45], [4, 12], [3, 36], [2, 15], [4, 60], [5, 120], [3, 150], [6, 90]]), t = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' }[n]; return { ask: t + ' resistors of ' + R + ' \u03a9 each are side by side (in parallel). How big is their resistance together?', ans: R / n, unit: '\u03a9', traps: [[R * n, 'That would be in a row. Side by side there are more paths, so the resistance gets smaller.'], [n / R, 'That is 1 / *R*_{p}. Turn it over.'], [R, 'One of them has ' + R + ' \u03a9. With more paths the charge gets through more easily.']], hint: 'Equal branches: divide one resistance by their number.', steps: ['1 / *R*_{p} = ' + n + ' / ' + R + ' \u03a9', '*R*_{p} = ' + R + ' \u03a9 / ' + n + ' = ' + L.num(R / n) + ' \u03a9'] }; }
          const [a, c] = r.mix(r.pick([[6, 3], [12, 4], [20, 30], [10, 15], [10, 40], [60, 40], [12, 6], [30, 15], [100, 25], [90, 45], [24, 8], [36, 18], [20, 5], [50, 75], [60, 30], [15, 60], [120, 40], [28, 21]])), p = a * c / (a + c);
          return { ask: 'A ' + a + ' \u03a9 resistor and a ' + c + ' \u03a9 resistor are side by side (in parallel). How big is their resistance together?', ans: p, unit: '\u03a9', traps: [[a + c, 'That would be in a row. Side by side, together they resist less than the smaller one alone.'], [(a + c) / 2, 'That is the average. Side by side, together they resist less than the smaller one alone.'], [1 / p, 'That is 1 / *R*_{p}. Turn it over.']], hint: '1 / *R*_{p} = 1 / *R*_{1} + 1 / *R*_{2}. At the end, turn it over.', steps: ['1 / *R*_{p} = 1 / ' + a + ' \u03a9 + 1 / ' + c + ' \u03a9 = ' + L.num(1 / p, 4) + ' / \u03a9', '*R*_{p} = 1 \u03a9 / ' + L.num(1 / p, 4) + ' = ' + L.num(p) + ' \u03a9'] };
        }
        if (r() < .5) { const B = r.pick([15, 20]), P = r.pick([12, 15, 40, 60, 75, 100]), W = B * 120, n = W / P; return { ask: 'Lamps of ' + P + ' W each are side by side (in parallel) on one 120 V circuit with a ' + B + ' A breaker. How many of them can be on before the current goes above ' + B + ' A?', ans: n, unit: 'lamps', abs: .4, traps: [[W, 'That is the power the circuit can deliver, in watts. How many lamps is that?'], [B / P, 'You divided amperes by watts. First find the current of one lamp, *I* = *P* / *V*.'], [120 / P, 'You divided volts by watts. First find the current of one lamp, *I* = *P* / *V*.']], hint: 'How many watts can the circuit deliver at ' + B + ' A? *P* = *I* *V*', steps: ['*P* = *I* *V* = ' + B + ' A \u00d7 120 V = ' + L.fix(W, 0) + ' W', L.fix(W, 0) + ' W / ' + P + ' W = ' + L.fix(n, 0) + ' lamps'], say: 'Right. That is the limit. For lamps that burn for hours, electricians stop at 80 percent of it.' }; }
        const V = r.pick([6, 12, 24]), R1 = r.pick([4, 6, 8, 12]), i1 = V / R1, i2 = r.pick([.5, 1.5, 2, 2.5].filter(q => Math.abs(q - i1) > .01)), I = i1 + i2, want = r() < .5;
        return want ? { ask: 'A battery gives ' + L.num(I) + ' A to two branches. The first branch takes ' + L.num(i1) + ' A. How much flows through the second one?', ans: i2, unit: 'A', traps: U.traps([[I + i1, 'You added. The ' + L.num(I) + ' A are already both branches together.'], [I / 2, 'They do not have to be equal. Take the first branch away.']]), hint: 'Both branches together make ' + L.num(I) + ' A.', steps: ['*I*_{2} = ' + L.num(I) + ' A \u2212 ' + L.num(i1) + ' A = ' + L.num(i2) + ' A'] }
          : { ask: 'A ' + V + ' V battery gives ' + L.num(I) + ' A to two branches. The first branch takes ' + L.num(i1) + ' A. What is the resistance of the second one?', ans: V / i2, unit: '\u03a9', traps: U.traps([[V / I, 'That is the resistance of both branches together. How much current is left for the second one?'], [V / i1, 'That is the first branch.'], [i2 / V, 'That is upside down.'], [V * i2, 'You multiplied. *R* = *V* / *I*']]), hint: 'First the current of the second branch. It gets the full ' + V + ' V.', steps: ['*I*_{2} = ' + L.num(I) + ' A \u2212 ' + L.num(i1) + ' A = ' + L.num(i2) + ' A', '*R*_{2} = ' + V + ' V / ' + L.num(i2) + ' A = ' + L.num(V / i2) + ' \u03a9'] };
      } },

      { t: 'check', qs: [
        { ask: 'A 10 \u03a9 and a 1,000 \u03a9 resistor are side by side (in parallel). Their resistance together is', a: 0, options: [['a little less than 10 \u03a9', 'Right. The 10 \u03a9 path was there before. The second path helps a tiny bit.'], ['505 \u03a9, halfway between them', 'That is the average. Could adding a path make it harder than the 10 \u03a9 alone?'], ['1,010 \u03a9', 'That would be in a row. Side by side the charge has two paths to choose from.']] },
        { ask: 'A lamp with 24 \u03a9 and a lamp with 48 \u03a9 are <b>side by side</b> (in parallel) on 12 V. Which one is brighter?', a: 1, options: [['The 48 \u03a9 lamp, because it takes more of the voltage', 'That is true in a row. Side by side, both get the full 12 V. Which one draws more current?'], ['The 24 \u03a9 lamp', 'Right. Both get 12 V, and the smaller resistance draws more current. In a row it would be the other way around.'], ['Both the same, because both get 12 V', 'The voltage is the same, but the power is current times voltage. Compare the currents.']] },
        { ask: 'A circuit splits into two equal branches (in parallel). The meter in the main wire reads 2.0 A. What does a meter in one branch read?', a: 2, options: [['2.0 A, because current is the same everywhere', 'That is true in one single row. Here the current splits in two.'], ['4.0 A', 'A branch cannot carry more than the main wire brings.'], ['1.0 A', 'Right. The current splits into two equal parts, and they meet again on the other side.']] },
        { ask: 'You unplug one of three lamps on a power strip. What happens to the current in the cord of the strip?', a: 0, options: [['It gets smaller.', 'Right. One branch less, so one current less in the main wire. The other lamps do not change.'], ['It stays the same, and the other two lamps share it.', 'The other lamps still get their 120 V, so their currents do not change. What happens to the sum?'], ['It stops, because the circuit is open.', 'Only one branch is open. The other two still reach from one side to the other.']] }] },

      { t: 'book', secs: ['21.1'], look: ['In the second part: what is the same for all branches of a parallel circuit, and what adds up.', 'Why the resistance together is smaller than the smallest one.', 'How to handle a circuit that has both kinds: first one group, then the rest.'],
        q: { ask: 'Use what you read. Resistors of 1.00 \u03a9, 6.00 \u03a9 and 13.0 \u03a9 are side by side. How big is their resistance together?', ans: 1 / (1 + 1 / 6 + 1 / 13), unit: '\u03a9', traps: [[20, 'That would be in a row. Side by side it must be less than 1.00 \u03a9.'], [1 + 1 / 6 + 1 / 13, 'That is 1 / *R*_{p}. Turn it over.'], [20 / 3, 'That is the average. Side by side it must be less than 1.00 \u03a9.']], hint: 'Add 1 / 1.00, 1 / 6.00 and 1 / 13.0. Then turn the result over.', steps: ['1 / *R*_{p} = (1.000 + 0.1667 + 0.0769) / \u03a9 = 1.2436 / \u03a9', '*R*_{p} = 1 \u03a9 / 1.2436 = 0.804 \u03a9'] } },

      { t: 'tell', ask: 'Someone says: \u201cThe more lamps I plug in at home, the bigger the resistance gets. So less and less current flows.\u201d What do you answer?', model: 'At home, lamps are side by side. Each one gets the full 120 V and opens its own path for the current. More paths mean less resistance for the whole circuit, not more. So with every lamp, more current flows in the main wire. That is why a breaker can open when too much is plugged in.', points: ['Lamps at home are side by side, and each gets the full voltage.', 'Every new branch is one more path, so the whole resistance gets smaller.', 'The currents add up in the main wire.'] }]
  });
})();
