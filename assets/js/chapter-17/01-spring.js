/* Stop 1. A spring as a scale, and a chair that finds a mass without any weight. OpenStax 16.1, 16.3 and 16.6 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c17, F = L.frac, TAU = D.TAU, G = U.G, lim = U.lim, period = (m, k) => TAU * Math.sqrt(m / k), sec = x => L.fix(x, 2) + '\u00a0s';

  /* ---------- three springs on one beam ----------
     The third one has no label. Every student gets another one: its stiffness is kept with the work. */
  const SPR = { a: ['Soft spring', 20], b: ['Stiff spring', 50], c: ['No label', 0] }, HID = [25, 28, 32, 35, 40], INK = s => ({ a: D.c.gold, b: D.c.beam, c: D.c.rose })[s], slope = (p, s) => { const q = p.filter(r => r.s === s), b = q.reduce((n, r) => n + r.x * r.x, 0); return b ? q.reduce((n, r) => n + r.x * r.m * G, 0) / b : 0; }, many = (p, s) => new Set(p.filter(r => r.s === s).map(r => r.m)).size;
  U.hangBook = {
    open: false, title: 'Pull and stretch', max: 14, same: (a, b) => a.s === b.s && a.m === b.m, x: r => r.x, y: r => r.m * G, color: r => INK(r.s),
    cols: [['Spring', r => SPR[r.s][0]], ['Pull (N)', r => L.fix(r.m * G, 2)], ['Stretch (m)', r => L.fix(r.x, 3)]],
    axes: p => ({ xr: [0, .5], yr: [0, 10], xt: [0, .1, .2, .3, .4, .5], yt: [0, 2, 4, 6, 8, 10], fx: v => v ? L.fix(v, 1) : '0', xl: 'stretch (m)', yl: 'pull (N)', vgrid: true, curves: ['a', 'b', 'c'].filter(s => many(p, s) > 1).map(s => ({ f: x => slope(p, s) * x, to: Math.min(.5, 10 / slope(p, s)), c: INK(s) })) }),
    about: (f, p) => { const s = ['a', 'b'].concat(U.hangBook.open ? 'c' : []).filter(q => many(p, q) > (q === 'c' ? 0 : 1)).map(q => (q === 'c' ? 'spring without a label' : SPR[q][0].toLowerCase()) + ': ' + L.fix(slope(p, q), 0) + ' N/m'); return s.length ? 'Slope of the line, in newtons for each meter. ' + s.join(', ').replace(/^./, c => c.toUpperCase()) + '.' : 'Two weights on the same spring make a line.'; }
  };
  L.sims.hang = lab => {
    const v = lab.v, B = U.hangBook, book = L.notebook(lab, B), done = id => lab.memo.t[id], K = s => s === 'c' ? lab.memo.hid || 32 : SPR[s][1], S = { a: { m: 0, x: 0, v: 0 }, b: { m: 0, x: 0, v: 0 }, c: { m: 0, x: 0, v: 0 } }, now = () => S[v.sp], rest = s => S[s].m * G / K(s), still = s => Math.abs(S[s].v) < .002 && Math.abs(S[s].x - rest(s)) < .0004; let box = null, off = 0, asked = false;
    /* one spring: m a = weight - k x - friction. The hook alone counts as 0.03 kg. */
    const step = (s, dt) => { const q = S[s], m = q.m + .03, k = K(s), c = .5 * Math.sqrt(k * m); q.v += (q.m * G - k * q.x - c * q.v) / m * dt; q.x += q.v * dt; if (still(s)) { q.x = rest(s); q.v = 0; } };
    const cm = s => +(rest(s) * 100).toFixed(1), tell = () => { if (v.sp !== 'a' || Math.abs(v.m - .4) > .01 || !done('one') || done('twice') || !asked) return; asked = false; Math.abs(v.mark - 19.6) <= 1.01 ? lab.hit('twice') : lab.note('The pointer stands at 19.6 cm, and your marker at ' + L.fix(v.mark, 1) + ' cm. Compare it with the 9.8 cm for half the weight. Then move the marker to the pointer.', 'no'); };
    const record = () => {
      const s = v.sp; if (!now().m) return lab.note('Hang a weight on this spring first.', 'no'); if (!still(s)) return lab.note('Wait until it hangs still.', 'no'); const x = +(cm(s) / 100).toFixed(3); book.add({ s, m: now().m, x }); lab.note(SPR[s][0] + ': ' + L.fix(now().m * G, 2) + ' N stretch it by ' + L.fix(cm(s), 1) + ' cm.', 'ok');
      if (s === 'a' && Math.abs(now().m - .2) < .01) lab.hit('one'); if (many(book.pts(), 'a') >= 4) lab.hit('four'); if (many(book.pts(), 'b') >= 2) lab.hit('stiff');
    };
    const check = () => {
      const k = lab.memo.hid, q = v.k, p = book.pts().filter(r => r.s === 'c'), near = (a, b) => Math.abs(a - b) <= .035 * b + .05; if (!p.length) return lab.note('Hang a weight on the spring without a label first, and record the stretch.', 'no'); if (!q) return lab.note('Type your number first.', 'no');
      if (near(q, k)) { B.open = true; lab.note('Right: ' + k + ' N/m.', 'ok'); lab.hit('hidden'); book.show(); return; }
      lab.note(q < 1 ? 'Too small. If you divided by the stretch in centimeters, change it to meters first. Or your fraction is upside down.' : near(q, k / G) ? 'You divided the kilograms. Take the pull in newtons: it is in the notebook.' : near(q, 20) || near(q, 50) ? 'That is the stiffness of one of the other two springs.' : 'Not yet. Take one line of the notebook for this spring, and divide the pull by the stretch in meters.', 'no');
    };
    const place = (w, h) => { const sm = w < 600, y0 = 30, dh = sm ? 4.6 : 5.4, k = (h - y0 - 10 * dh - (sm ? 34 : 36)) / 60; return { sm, y0, dh, k, x0: sm ? 46 : 78, X: s => w * (sm ? { a: .3, b: .525, c: .75 } : { a: .26, b: .47, c: .68 })[s], Y: x => y0 + (10 + x) * k }; };
    return {
      controls: [
        { k: 'sp', type: 'pick', name: 'Spring', def: 'a', options: Object.entries(SPR).map(([s, q]) => [s, q[0]]) },
        { k: 'm', name: 'Weight on the hook', min: 0, max: 1, step: .1, def: 0, unit: 'kg', dec: 2 },
        { k: 'mark', name: 'Your marker', min: 0, max: 50, step: .5, def: 5, unit: 'cm', dec: 1 },
        { k: 'k', name: 'Stiffness that you found', min: 0, max: 100, step: 1, def: 0, unit: 'N/m', dec: 1, typed: true },
        { k: 'rec', type: 'button', name: 'Record', main: true, press: record }, { k: 'chk', type: 'button', name: 'Check the stiffness', press: check }],
      start() { if (!lab.memo.hid) { lab.memo.hid = HID[Math.floor(lab.rnd() * HID.length)]; } B.open = !!done('hidden'); book.show(); },
      change(k, hand) { if (k === 'sp') lab.set('m', now().m); if (k === 'm') { now().m = +v.m.toFixed(1); if (hand) lab.note(''); asked = true; } if (k === 'mark' && hand) asked = true; },
      meters: [{ name: 'Pull of the weight', val: () => L.fix(now().m * G, 2) + '\u00a0N' }, { name: 'Stretch', val: () => L.fix(Math.max(0, now().x * 100), 1) + '\u00a0cm' }],
      tasks: [
        { id: 'one', ask: 'Hang 0.20 kg on the soft spring. Wait until it hangs still, and record the stretch.', say: 'It gets 9.8 cm longer. The weight pulls down with 1.96 N, and the spring pulls up just as hard.' },
        { id: 'twice', ask: 'Now twice the weight, 0.40 kg. Where will the pointer stand? Drag the marker there first, then hang the weight on the hook.', hint: 'With 0.20 kg the pointer stood at 9.8 cm.', say: 'Twice the pull gives twice the stretch: the pointer stands at 19.6 cm.' },
        { id: 'four', ask: 'Record four different weights on the soft spring. What kind of line do the points make?', count: () => Math.min(4, many(book.pts(), 'a')) + ' of 4', say: 'The points make a straight line through zero. Each newton stretches this spring by 5 cm more, whatever already hangs on it.' },
        { id: 'stiff', ask: 'Record two weights on the stiff spring. Which line is steeper?', count: () => Math.min(2, many(book.pts(), 'b')) + ' of 2', say: 'The line of the stiff spring is steeper: 50 newtons for each meter, instead of 20. This number is called the stiffness of the spring.' },
        { id: 'hidden', ask: 'The third spring has no label. How stiff is it? Measure it, work it out, type your number and check it.', hint: 'How many newtons are needed for one whole meter? Divide the pull in newtons by the stretch in meters.', say: () => 'Right, its stiffness is ' + (lab.memo.hid || 32) + ' N/m. One weight and one length are enough to know a spring.' }],
      height: w => w < 600 ? 350 : 390, extra: book.extra,
      describe: () => 'Three springs hang from a beam next to a scale in centimeters. ' + ['a', 'b', 'c'].map(s => SPR[s][0] + ': ' + (S[s].m ? L.fix(S[s].m, 2) + ' kilograms, stretched by ' + L.fix(cm(s), 1) + ' centimeters' : 'empty')).join('. ') + '. Your marker stands at ' + L.fix(v.mark, 1) + ' centimeters.',
      tick(dt) { let live = false; for (const s of ['a', 'b', 'c']) if (!still(s)) { for (let i = 0; i < 6; i++) step(s, dt / 6); live = true; } if (!live && box === null) tell(); return live; },
      grab: (x, y, w, h, r) => { const p = place(w, h), my = p.Y(v.mark); if (Math.abs(y - my) < 13 + r / 2 && x < p.X('a') + 66 && x > p.x0) return 'mark'; for (const s of ['a', 'b', 'c']) if (s !== v.sp && Math.abs(x - p.X(s)) < 26 + r / 2 && Math.abs(y - p.Y(S[s].x * 100) - 20) < 34) return s; return null; },
      drag: (what, x, y, w, h) => { const p = place(w, h); if (what !== 'mark') { if (v.sp !== what) lab.set('sp', what, true); return; } if (box === null) { off = y - p.Y(v.mark); box = 1; } const c = lim(Math.round(((y - off - p.y0) / p.k - 10) * 2) / 2, 0, 50); if (c !== v.mark) lab.set('mark', c, true); },
      drop: () => { box = null; asked = true; },
      draw(g, w, h) {
        const { sm, dh, x0, X, Y } = place(w, h), x1 = w - (sm ? 8 : 30), rw = sm ? 15 : 22, dw = sm ? 46 : 66, tip = sm ? 33 : 47, tag = (t, x, y, o) => D.text(g, t, x, y, { s: 13, b: 600, halo: '#0b0f1c', ...o });
        /* the board behind the springs, lit from above, and the ruler on it */
        D.box(g, x0, 14, x1 - x0, h - 22, 6, D.fade(g, 0, 14, 0, h, ['#1d2540', '#121829', '#0a0d17'])); D.glow(g, w * .5, 20, w * .5, [255, 226, 180], .2);
        for (let c = 10; c <= 50; c += 10) D.line(g, x0 + rw, Y(c), x1 - 6, Y(c), 'rgba(160,178,230,.17)', 1); D.line(g, x0 + rw, Y(0), x1 - 6, Y(0), 'rgba(190,205,250,.5)', 1, [4, 5]);
        D.box(g, x0, Y(0) - 7, rw, Y(50) - Y(0) + 14, 2, D.fade(g, x0, 0, x0 + rw, 0, ['#d9c79b', '#fff4d2', '#d6c08c'])); for (let c = 0; c <= 50; c++) { const big = c % 10 === 0, l = big ? rw * .74 : c % 5 ? rw * .3 : rw * .5; D.line(g, x0 + rw - l, Y(c), x0 + rw, Y(c), '#2a2110', big ? 1.7 : .9); if (big) tag(String(c), x0 - 7, Y(c), { a: 'right', c: '#d5d9ea', halo: null }); } tag('cm', x0 + rw / 2, Y(50) + 17, { a: 'center', c: '#d5d9ea' });
        /* marker of the student, next to the first spring */
        if (!done('twice')) { const y = Y(v.mark), q = x0 + rw + (sm ? 15 : 26); D.line(g, x0 + rw, y, X('a') + tip, y, D.c.mint, 2, [6, 4]); D.handle(g, q, y, 'y', { r: 10 }); if (!sm) tag('your marker', q - 13, y + (y < Y(S.a.x * 100) + 2 ? -17 : 18), { c: D.c.mint }); }
        D.box(g, x0 - 12, 5, x1 - x0 + 18, 22, 4, D.fade(g, 0, 5, 0, 27, ['#e6eaf6', '#a2a9c2', '#5b627d']));
        ['a', 'b', 'c'].forEach(s => {
          const q = S[s], x = X(s), y = Y(q.x * 100), on = s === v.sp, n = Math.round(q.m * 10), c = INK(s), y1 = y + 9; D.text(g, sm ? (s === 'c' ? 'no label' : SPR[s][0].split(' ')[0].toLowerCase()) : SPR[s][0].toLowerCase(), x, 16.5, { a: 'center', s: 13, b: 700, c: '#141829' }); if (on) D.glow(g, x, (30 + y) / 2, sm ? 54 : 84, [120, 160, 255], .16);
          g.save(); g.globalAlpha = on ? 1 : .55; U.coil(g, x, 27, x, y - 6, sm ? 11 : 16, s === 'b' ? 12 : 10, s === 'b' ? 3.8 : s === 'a' ? 2.2 : 3); D.line(g, x, y - 6, x, y1 + n * dh, '#d3d8ea', 2.8);
          /* the pointer, and brass disks of 0.1 kg */
          D.line(g, x - tip + 8, y, x + tip - 8, y, c, 3); g.beginPath(); g.moveTo(x - tip + 9, y - 5.5); g.lineTo(x - tip - 2, y); g.lineTo(x - tip + 9, y + 5.5); g.fillStyle = c; g.fill();
          for (let i = 0; i < n; i++) D.box(g, x - dw / 2, y1 + i * dh, dw, dh - .8, 1.8, D.fade(g, x - dw / 2, 0, x + dw / 2, 0, ['#6e4d15', '#e8bd62', '#fff3cc', '#c5923a', '#5f420f'])); D.box(g, x - dw * .34, y1 + n * dh, dw * .68, 4.4, 2, D.fade(g, x - dw * .34, 0, x + dw * .34, 0, ['#4a4f66', '#eef1fb', '#4a4f66'])); g.restore();
          if (on) D.line(g, x0 + rw, y, x - tip - 4, y, c, 1.3, [2, 4]); if (n) tag(L.fix(q.m, 2) + ' kg', x, y1 + n * dh + 14, { a: 'center', c: on ? '#fff' : D.c.soft });
          /* the two pulls on the hook: equal when it hangs still */
          if (on && n) { const ax = x + tip + (sm ? 4 : 10), kf = sm ? 5 : 7, up = K(s) * q.x * kf, dn = q.m * G * kf, one = sm ? ['spring', 'weight'] : ['the spring pulls up', 'the weight pulls down'], far = Math.max(dn / 2, 8), top = Math.max(up / 2, 8); if (up > 2) D.arrow(g, ax, y, ax, y - up, D.c.mint, 3.4); D.arrow(g, ax, y, ax, y + dn, D.c.force, 3.4); D.dot(g, ax, y, 3, '#fff'); tag(one[0], ax + 8, y - top, { c: D.c.mint }); tag(one[1], ax + 8, y + far, { c: D.c.force }); }
        });
      }
    };
  };

  /* ---------- the astronaut chair ----------
     A chair of 20.0 kg between springs with 600 N/m together. Nothing slows it down. Above it a glass wheel turns, and a lamp from above throws the shadow of its pin on a bar.
     The pin goes around in a circle as wide as the swing of the chair, so its shadow moves like the chair when one turn takes as long as one swing. */
  const KC = 600, CHAIR = 20, ENG = [66, 71, 74, 79, 85, 91];
  L.sims.chair = lab => {
    const v = lab.v, done = id => lab.memo.t[id], mass = () => CHAIR + (v.who === 'pilot' ? 60 : v.who === 'eng' ? lab.memo.eng || 74 : 0), T = () => period(mass(), KC), five = () => +(5 * T()).toFixed(2); let run = false, t = 0, p = .85, hand = null, off = 0, turn = 0, from = 0, same = 0, light = 0; /* p: how far it was pulled (1 = as far as the wheel is wide), turn: angle of the wheel, same: how long both have kept together */
    const pos = () => hand !== null ? hand : run ? p * Math.cos(TAU * t / T()) : 0, laps = () => Math.min(5, Math.floor(t / T() + 1e-6)), meas = {};
    const go = () => { run = true; t = 0; turn = p < 0 ? Math.PI : 0; same = 0; lab.note(''); };
    const check = () => {
      const q = v.m, who = v.who, near = (a, b, d) => Math.abs(a - b) <= d; if (who === 'none') return lab.note('Nobody sits in the chair. Choose the pilot or the engineer.', 'no'); if (!meas[who] && !done(who === 'pilot' ? 'pilot' : 'eng')) return lab.note('First pull the chair, let it go, and wait for five swings.', 'no'); if (!q) return lab.note('Type your number first.', 'no');
      const m = mass() - CHAIR, t1 = five() / 5; if (near(q, m, m * .03)) { lab.note('Right: ' + m + ' kg.', 'ok'); lab.hit(who === 'pilot' ? 'mass' : 'eng'); return; }
      lab.note(near(q, m + CHAIR, 2) ? 'That is everything that swings. Take away the 20.0 kg of the chair.' : who === 'pilot' && (near(q, 20, 1) || near(q, 40, 1)) ? 'Twice the time does not mean twice the mass. It means four times the mass.' : who === 'eng' && (near(q, 15.2 * t1 - 20, 2) || near(q, 15.2 * t1, 2)) ? 'Square the time first: multiply it by itself.' : who === 'eng' && q > 149 ? 'Far too much. Did you put in the time for five swings? Divide it by 5 first.' : 'Not yet. ' + (who === 'pilot' ? 'Four times 20.0 kg is the mass of the chair and the pilot together.' : 'First the time for one swing. Then 15.2 times this time squared. Then take away the chair.'), 'no');
    };
    const place = (w, h) => { const sm = w < 600, rail = h - (sm ? 22 : 24), H = Math.min(sm ? 128 : 176, h * .45), bar = rail - H - 14, R = Math.min(w * .16, (bar - 34) / 2), hw = H * .27; return { sm, rail, H, bar, R, hw, x0: w / 2, xm: w / 2 - hw * .62, yc: bar - 12 - R }; };
    return {
      controls: [
        { k: 'who', type: 'pick', name: 'In the chair', def: 'none', options: [['none', 'Nobody'], ['pilot', 'The pilot'], ['eng', 'The engineer']] },
        { k: 'm', name: 'Mass of the astronaut', min: 0, max: 150, step: 1, def: 0, unit: 'kg', dec: 1, typed: true },
        { k: 'w', name: 'One turn of the wheel takes', min: .5, max: 4, step: .01, def: 3.2, unit: 's', dec: 2 },
        { k: 'go', type: 'button', name: 'Pull and let go', main: true, press() { p = .85; go(); } }, { k: 'chk', type: 'button', name: 'Check the mass', press: check }],
      start() { if (!lab.memo.eng) lab.memo.eng = ENG[Math.floor(lab.rnd() * ENG.length)]; },
      change(k, byHand) { if (k === 'who') { run = false; t = 0; if (byHand) { lab.note(''); lab.set('m', 0); } } if (k === 'w') { same = 0; light = 1; turn = run ? TAU * t / T() + (p < 0 ? Math.PI : 0) : turn; } },
      meters: [{ name: 'Stopwatch', val: () => run ? sec(Math.min(t, five())) : '\u2013' }, { name: 'Full swings', val: () => run ? laps() + ' of 5' : '\u2013' }],
      tasks: [
        { id: 'empty', ask: 'First the empty chair. Pull it to the side and let go. How long do five swings take?', say: 'Five swings take 5.74 s, so one takes 1.15 s. The empty chair has a mass of 20.0 kg.' },
        { id: 'pilot', ask: 'Now the pilot sits down. Does the chair swing faster or slower?', say: 'Slower: five swings take 11.47 s now, twice as long as with the empty chair.' },
        { id: 'mass', ask: 'On springs, twice the time means four times the mass. So what is the mass of the pilot without the chair? Type it and check.', hint: 'The empty chair has a mass of 20.0 kg. Take it four times. That is the chair and the pilot together.', say: 'The pilot has a mass of 60 kg. Four times 20.0 kg is 80.0 kg, and 20.0 kg of that is the chair. Nobody needed gravity for it.' },
        { id: 'eng', ask: 'Now the engineer. This time the numbers are not so round. For this chair, the mass that swings is 15.2 \u00d7 *T*^{2}, with the time *T* for one swing in seconds.', hint: 'Divide the time for five swings by 5. Multiply the result by itself, then by 15.2. Take away the chair.', say: () => 'Right, the engineer has a mass of ' + (lab.memo.eng || 74) + ' kg. More mass swings more slowly, and the time tells how much it is.' },
        { id: 'wheel', ask: 'Look at the glass wheel above the chair. A lamp throws the shadow of its red pin on the bar. Set the wheel so that the shadow stays right above the chair.', hint: 'How long should one turn take? As long as one swing. The stopwatch tells you the time for five.', say: 'One turn takes just as long as one swing. The chair moves like the shadow of something that goes around in a circle.' }],
      height: w => w < 600 ? 350 : 390,
      describe: () => 'A chair on a rail between two springs in a space station. ' + { none: 'It is empty.', pilot: 'The pilot sits in it.', eng: 'The engineer sits in it.' }[v.who] + (run ? ' It swings back and forth. ' + laps() + ' swings done' + (laps() === 5 ? ', they took ' + L.fix(five(), 2) + ' seconds.' : '.') : ' It is at rest.') + ' Above it a wheel turns once in ' + L.fix(v.w, 2) + ' seconds.' + (run ? ' The shadow of its pin ' + (same > 3 ? 'stays above the chair.' : 'moves along a bar.') : ''),
      tick(dt) {
        light = Math.max(0, light - dt * .1); if (!run) return light > 0; const was = laps(); t += dt; turn += TAU * dt / v.w; const n = laps();
        if (n === 5 && was < 5) { meas[v.who] = 1; if (v.who === 'none') lab.hit('empty'); if (v.who === 'pilot') lab.hit('pilot'); lab.note('Five swings took ' + sec(five()) + '.', 'ok'); }
        same = Math.abs(v.w / T() - 1) < .0065 ? same + dt : 0; if (same > 4.5 && done('mass')) lab.hit('wheel'); return true;
      },
      grab: (x, y, w, h, r) => { const q = place(w, h); return Math.abs(x - q.x0 - pos() * q.R) < 40 + r / 2 && y > q.bar + 4 ? 'chair' : null; },
      drag: (what, x, y, w, h) => { const q = place(w, h), at = x - q.x0; if (hand === null) { off = at - pos() * q.R; run = false; t = 0; } hand = lim((at - off) / q.R, -1, 1); },
      drop: () => { const a = hand; hand = null; if (Math.abs(a) < .25) { run = false; lab.note('Pull it a little farther to the side.', 'no'); return; } p = a; go(); },
      draw(g, w, h) {
        const { sm, rail, H, bar, R, hw, x0, xm, yc } = place(w, h), x = x0 + pos() * R, cw = 2 * hw, seat = rail - H * .34, on = !!(done('mass') || light > 0), dim = on ? 1 : .4;
        /* the room in the space station, with a window */
        g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0a0d17', '#121728', '#0c0f1a']); g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const px = w * (i + .5) / 9; D.line(g, px, 0, px, h, 'rgba(120,140,200,.07)', 1); } [.3, .62].forEach(q => D.line(g, 0, h * q, w, h * q, 'rgba(120,140,200,.07)', 1));
        const wr = sm ? 30 : 52, wx = w - wr - (sm ? 12 : 34), wy = wr + (sm ? 12 : 22); g.save(); g.beginPath(); g.arc(wx, wy, wr, 0, TAU); g.clip(); g.fillStyle = '#01020a'; g.fillRect(wx - wr, wy - wr, 2 * wr, 2 * wr); g.translate(wx - wr, wy - wr); D.stars(g, 2 * wr, 2 * wr, 26, 'orbit'); D.planet(g, wr * .7, wr * 2.35, wr * 1.45, 'earth'); g.restore(); D.ring(g, wx, wy, wr + 2, '#4d546f', 5); D.ring(g, wx, wy, wr - 1, '#9aa2be', 1.2);
        /* light from above, the glass wheel with its pin, the bar with the shadow. All of it hangs above the mast of the chair. */
        const px = xm + Math.cos(turn) * R * Math.abs(p), py = yc - Math.sin(turn) * R * Math.abs(p), bw = R * 1.26; g.save(); g.globalAlpha = dim; g.globalCompositeOperation = 'lighter'; g.fillStyle = D.fade(g, 0, 8, 0, bar, ['rgba(255,226,160,.3)', 'rgba(255,226,160,.12)']); g.fillRect(xm - bw, 8, 2 * bw, bar - 8); g.globalCompositeOperation = 'source-over'; D.box(g, xm - bw, 0, 2 * bw, 8, 2, '#ffe9b8');
        D.dot(g, xm, yc, R, 'rgba(150,190,255,.07)'); D.ring(g, xm, yc, R, 'rgba(200,220,255,.75)', 1.8); for (let i = 0; i < 6; i++) { const a = turn + i * TAU / 6; D.line(g, xm, yc, xm + Math.cos(a) * R, yc - Math.sin(a) * R, 'rgba(200,220,255,' + (i ? .16 : .5) + ')', i ? 1 : 1.8); } D.dot(g, xm, yc, 3.4, '#c9d4f0');
        D.line(g, px, py + 7, px, bar, 'rgba(8,10,20,.8)', 5); D.dot(g, px, py, 7, '#ff6257'); D.dot(g, px - 2, py - 2, 2.2, '#ffd6d1'); D.box(g, xm - bw, bar, 2 * bw, 8, 2, D.fade(g, 0, bar, 0, bar + 8, ['#fff0c4', '#c79f55'])); D.box(g, px - 8, bar - .5, 16, 9, 2, '#0a0b12'); g.restore();
        if (on) { D.text(g, 'shadow', xm + bw + 8, bar + 4, { s: 13, b: 600, c: '#ffe9b8', halo: '#0a0d17' }); if (!sm) D.text(g, 'lamp', xm + bw + 8, 7, { s: 13, b: 600, c: '#ffe9b8', halo: '#0a0d17' }); }
        /* rail, walls and springs */
        D.box(g, 0, rail, w, 5, 1, D.fade(g, 0, rail, 0, rail + 5, ['#c4c9da', '#4a5068'])); D.ground(g, 0, w, rail + 5, { depth: h - rail - 5, line: '#2c3146' }); const sy = rail - H * .17; [[0, 1], [w, -1]].forEach(([a, d]) => { D.box(g, d > 0 ? 0 : w - 9, sy - 20, 9, 40, 2, '#5a607a'); U.coil(g, a + d * 9, sy, x - d * hw, sy, sm ? 8 : 11, sm ? 10 : 15, 2.3); });
        /* the chair and the person in it. A mast on its back carries the white mark under the bar. */
        const lit = v.who === 'pilot' ? '#e8627a' : '#5f7cff', xb = x - hw * .62, top = bar + 12; D.line(g, xb, top + 8, xb, seat, '#dfe3f0', 2); g.beginPath(); g.moveTo(xb, top - 1); g.lineTo(xb - 7, top + 11); g.lineTo(xb + 7, top + 11); g.closePath(); g.fillStyle = '#fff'; g.fill();
        D.box(g, x - hw, rail - H * .22, cw, H * .1, 3, D.fade(g, 0, rail - H * .22, 0, rail - H * .12, ['#8a91ad', '#3a4058'])); [-.32, .32].forEach(q => { D.line(g, x + q * cw, rail - H * .13, x + q * cw, rail - 9, '#767c96', 3); D.dot(g, x + q * cw, rail - 5, 5, '#20242f'); D.ring(g, x + q * cw, rail - 5, 5, '#aeb4ca', 1.4); });
        D.box(g, xb - 4, seat - H * .4, 8, H * .44, 3, D.fade(g, xb - 4, 0, xb + 4, 0, ['#767d98', '#e3e7f5', '#8a91ab'])); D.box(g, xb - 4, seat, cw * .74, 7, 3, D.fade(g, 0, seat, 0, seat + 7, ['#d3d8ea', '#666c86'])); D.line(g, x, seat + 7, x, rail - H * .2, '#767c96', 5);
        if (v.who !== 'none') { const ph = H * 1.02, hx = xb + ph * .075, fy = seat + ph * .465; D.person(g, hx, fy, ph, { sit: 1, arms: [40, 52], c: lit }); D.line(g, hx - ph * .07, seat - ph * .11, hx + ph * .08, seat - ph * .07, '#ffd98a', 3); }
        if (hand === null && !run) D.handle(g, x, rail - H * .17, 'x');
        /* the stopwatch: five lamps, one for each swing */
        const lx = sm ? 52 : 86, ly = sm ? 26 : 38; D.lcd(g, lx, ly, run ? L.fix(Math.min(t, five()), 2) + ' s' : '0.00 s', { s: sm ? 16 : 22, w: sm ? 84 : 122 }); for (let i = 0; i < 5; i++) { const q = lx + (i - 2) * (sm ? 15 : 21), ok = run && laps() > i; if (ok) D.glow(g, q, ly + (sm ? 24 : 34), 11, [125, 240, 178], .7); D.dot(g, q, ly + (sm ? 24 : 34), sm ? 4 : 5, ok ? D.c.mint : '#2b3047'); }
      }
    };
  };

  L.stop({
    id: 'spring', n: 1, title: 'How do you weigh an astronaut?', why: 'In orbit a bathroom scale shows zero for everybody. Is there another way to find a mass?', secs: ['16.1', '16.3', '16.6'], min: 30,
    gist: 'A spring pulls back in step with its stretch. So a mass on springs swings in a rhythm that depends only on the mass and the stiffness, and the time for one swing tells you the mass.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'You stand still on a bathroom scale. What does it really measure?', a: 1, options: [
        ['How much matter you are made of', 'On the Moon the same scale would show much less, and you would still be made of the same matter.'],
        ['How hard you press on it', 'Right. It measures a force. On the ground, that force is as big as your weight, so the scale can turn it into kilograms or pounds.'],
        ['How much room you take up', 'A big pillow takes up more room than a small dumbbell. Which one gives the higher reading?']] } },

      { t: 'guess', ask: 'In a space station, the astronauts and the scale fall around the Earth together. Nobody presses on the scale, so it shows zero. How can the astronauts still find their mass?', a: 1, options: [
        { t: 'They can\u2019t. Without weight on the scale there is no mass.', say: 'The scale shows zero, but the mass is still there. You notice it when you shake something: it is hard to get a heavy thing moving back and forth, in orbit just as on the ground.' },
        { t: 'They sit in a chair between springs. The more mass, the slower it swings.', say: 'Yes. The mass is still there in orbit, and it makes the swings slow. The time for one swing tells how big it is.' },
        { t: 'They jump off the floor and measure how high they get.', say: 'In orbit nobody comes back down after a jump. They would just float to the ceiling. But a swinging chair works, because springs do not need gravity.' }] },

      { t: 'lab', sim: 'hang', title: 'Three springs', intro: 'First find out how a spring works. Hang weights on it and see how much longer it gets. The scale is set to zero with the empty hook. The pull of the weight is given in newtons (N).' },

      { t: 'text', title: 'The law of the spring', body: [
        '<p>When the weight hangs still, the spring pulls up just as hard as the weight pulls down. Your points lie on a straight line: twice the pull, twice the stretch. This is <b>Hooke\u2019s law</b>.</p>',
        '<div class="eq">*F* = \u2212*kx* <small>*F* is the pull of the spring in newtons, *x* is its stretch in meters, and *k* is its <b>stiffness</b> in N/m. The minus sign says that the spring pulls back, against the stretch.</small></div>',
        '<p>If you only want to know how big *k* is, leave out the sign:</p><div class="eq">*k* = ' + F('*F*', '*x*') + ' <small>How many newtons are needed for one meter. The spring in a ballpoint pen has a few hundred N/m, one spring of a car about 20,000 N/m.</small></div>',
        '<p>Some people think that a spring gets stiffer when a heavier weight hangs on it. Look at your notebook: the stretch changes, but *F* divided by *x* stays the same. The stiffness belongs to the spring.</p><p>All this holds as long as you don\u2019t pull too hard. A spring that is pulled too far stays long.</p>'] },

      { t: 'lab', sim: 'chair', title: 'The chair between springs', nav: 'The astronaut chair', intro: 'You are in a space station. The chair can move to the left and right on a rail, and two springs pull it back to the middle. Together they have a stiffness of 600 N/m. Drag the chair to the side, or press the button.' },

      { t: 'text', title: 'A swing is the shadow of a circle', verdict: true, body: [
        '<p>The springs always pull the chair back to the middle, and the force grows in step with the distance: twice as far out, twice the pull. A motion with such a force is called <b>simple harmonic motion</b>. The time for one full swing, there and back, is the <b>period</b> *T*.</p>',
        '<div class="eq">*T* = 2\u03c0\u221a(*m*/*k*) <small>More mass makes it slower, stiffer springs make it faster. Because of the root, four times the mass gives twice the time.</small></div>',
        '<p>There is no *g* in this formula. So it is as good in orbit as it is on Earth. Solved for the mass it says:</p><div class="eq">*m* = ' + F('*kT*^{2}', '4\u03c0^{2}') + ' <small>4\u03c0^{2} is 39.5. For the chair, 600 divided by 39.5 gives the 15.2 that you used.</small></div>',
        '<p>Why is the number \u03c0 in there, when nothing is round? Think of the wheel. If you look at it exactly from the side, you see the pin only go back and forth. It is fast in the middle and turns around slowly at the ends, just like the chair. One turn of the wheel is one swing.</p>',
        '<p>In the middle, the shadow is as fast as the pin itself. The pin runs once around the circle, 2\u03c0*X*, in the time *T*:</p><div class="eq">*v*_{max} = ' + F('2\u03c0*X*', '*T*') + ' <small>The top speed of a swing that goes out to a distance *X* on each side.</small></div>'] },

      { t: 'sort', title: 'What does it do to the rhythm?', ask: 'The chair swings with an astronaut in it. Then one thing is changed. Is each swing slower than before, faster, or the same?', cats: ['Slower', 'The same', 'Faster'], miss: 'Look at *T* = 2\u03c0\u221a(*m*/*k*). Is it the mass that changes, the stiffness, or neither?', items: [
        ['The astronaut takes a heavy tool box on their lap.', 0, 'More mass is harder to turn around, so each swing takes longer.'],
        ['You put in stiffer springs.', 2, 'Stiffer springs pull harder at every place, so everything goes faster.'],
        ['You pull the chair twice as far before you let go.', 1, 'It has twice as far to go, but it is also pulled back twice as hard and gets twice as fast.'],
        ['The chair is taken back to Earth, to a level rail without friction.', 1, 'Gravity pulls down, not along the rail. The mass and the springs are the same as before.'],
        ['The astronaut takes off a thick space suit.', 2, 'Less mass, so each swing takes less time.']] },

      { t: 'example', title: 'What is inside a luggage scale?', ask: 'You hang a bag with a mass of 20.0 kg on a luggage scale. The spring inside gets 4.00 cm longer. How stiff is the spring? And how much longer does it get with a bag of only 15.0 kg?', steps: [
        ['Find the force first. The bag pulls with its weight.', '*F* = *mg* = 20.0 kg \u00d7 9.80 m/s^{2} = 196 N'],
        ['Change the centimeters to meters, because the stiffness is in newtons per meter.', '*x* = 4.00 cm = 0.0400 m'],
        ['Divide the force by the stretch.', '*k* = ' + F('*F*', '*x*') + ' = ' + F('196 N', '0.0400 m') + ' = 4,900 N/m'],
        ['For the second bag you don\u2019t need the stiffness. The stretch grows in step with the load.', '*x* = 4.00 cm \u00d7 ' + F('15.0', '20.0') + ' = 3.00 cm']] },

      { t: 'faded', ask: 'An astronaut sits in the chair of the space station. Ten full swings take 24.0 s. The springs have a stiffness of 600 N/m, and the empty chair has a mass of 20.0 kg.', lines: [
        { line: 'The time for one swing:', ans: 2.4, unit: 's', traps: [[240, 'You multiplied. Ten swings take 24.0 s, so one takes less.'], [10 / 24, 'That is upside down. How many seconds does one swing take?']], hint: 'Share the 24.0 s among ten swings.', steps: ['*T* = 24.0 s / 10 = 2.40 s'] },
        { line: 'The mass that swings, chair and astronaut together:', ans: 600 * 2.4 * 2.4 / (4 * Math.PI ** 2), unit: 'kg', traps: [[600 * 2.4 / (4 * Math.PI ** 2), 'Square the time: 2.40 times 2.40.'], [600 * 2.4 * 2.4 / TAU, 'You divided by 2\u03c0. It has to be 4\u03c0^{2}, which is 39.5.'], [600 * 2.4 * 2.4, 'Now divide by 4\u03c0^{2}, which is 39.5.']], hint: 'Use *m* = *kT*^{2} / (4\u03c0^{2}), and 4\u03c0^{2} is 39.5.', steps: ['*T*^{2} = 2.40 \u00d7 2.40 = 5.76', '*m* = 600 \u00d7 5.76 / 39.5 = 87.5 kg'] },
        { line: 'The mass of the astronaut alone:', ans: 600 * 2.4 * 2.4 / (4 * Math.PI ** 2) - 20, unit: 'kg', traps: [[600 * 2.4 * 2.4 / (4 * Math.PI ** 2) + 20, 'You added the chair. It is already in the 87.5 kg, so take it away.'], [600 * 2.4 * 2.4 / (4 * Math.PI ** 2), 'The chair swings, too. Take away its 20.0 kg.']], hint: 'The chair swings together with the astronaut.', steps: ['87.5 kg \u2212 20.0 kg = 67.5 kg'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const [what, u, f1, f2, fs, x1, x2, xs, more] = r.pick([['You open a screen door and pull on its spring with', 'cm', 20, 60, .5, 8, 20, .5, 'longer'], ['You press the button of a ballpoint pen with', 'mm', 2, 5, .1, 5, 9, .1, 'shorter'], ['A bag pulls on the spring of a luggage scale with', 'cm', 100, 240, 5, 2, 5, .1, 'longer'], ['A driver presses on the spring under the seat of a truck with', 'cm', 600, 950, 10, 3, 6, .1, 'shorter'], ['A mechanic presses on a valve spring with', 'mm', 210, 400, 5, 7, 14, .1, 'shorter']]);
          let N, x; do { N = r.step(f1, f2, fs); x = r.step(x1, x2, xs); } while (x === 10 || N === 100); const m = u === 'cm' ? 100 : 1000, n = L.num(N), K = N / (x / m); return { ask: what + ' ' + n + ' N. ' + (/button/.test(what) ? 'The spring inside' : 'It') + ' gets ' + L.num(x) + ' ' + u + ' ' + more + '. How stiff is the spring?', ans: K, unit: 'N/m', traps: [[N / x, 'You left the ' + (u === 'cm' ? 'centi' : 'milli') + 'meters as they are. Change them to meters first.'], [x / m / N, 'That is upside down. How many newtons are needed for one meter?'], [N * x / m, 'You multiplied. Divide the force by the length.']], hint: 'Divide the force by the change of length, in meters.', steps: ['*x* = ' + L.num(x) + ' ' + u + ' = ' + L.num(x / m) + ' m', '*k* = *F*/*x* = ' + n + ' / ' + L.num(x / m) + ' = ' + L.num(K) + ' N/m'] };
        }
        if (k % 3 === 1) {
          const K = r.step(120, 860, 20), back = r() < .5; if (back) { let x; do x = r.step(2.5, 14, .5); while (x === 10); const N = K * x / 100; return { ask: 'A spring has a stiffness of ' + K + ' N/m. How hard do you have to pull to make it ' + L.num(x) + ' cm longer?', ans: N, unit: 'N', traps: [[K * x, 'You left the stretch in centimeters. Change it to meters first.'], [K / x, 'You divided. From *k* = *F*/*x* you get *F* = *kx*.'], [K / (x / 100), 'You divided. From *k* = *F*/*x* you get *F* = *kx*.']], hint: 'The force is stiffness times stretch, with the stretch in meters.', steps: ['*x* = ' + L.num(x) + ' cm = ' + L.num(x / 100) + ' m', '*F* = *kx* = ' + K + ' \u00d7 ' + L.num(x / 100) + ' = ' + L.num(N) + ' N'] }; }
          let m, x; do { m = r.step(.5, 4, .1); x = m * G / K * 100; } while (Math.abs(x - 10) < .7 || x > 25); const N = m * G; return { ask: 'You hang ' + r.pick(['a pot', 'a drill', 'a bag of apples', 'a plant']) + ' with a mass of ' + L.num(m) + ' kg on a spring with a stiffness of ' + K + ' N/m. How much longer does the spring get, in centimeters?', ans: x, unit: 'cm', traps: [[N / K, 'That is in meters. The question asks for centimeters.'], [m / K * 100, 'You put in the kilograms. The spring feels the weight, *mg*, in newtons.'], [K / N, 'That is upside down. Divide the force by the stiffness.']], hint: 'First the weight, *mg*. Then divide it by the stiffness. That gives meters.', steps: ['*F* = *mg* = ' + L.num(m) + ' \u00d7 9.80 = ' + L.num(N, 4) + ' N', '*x* = *F*/*k* = ' + L.num(N, 4) + ' / ' + K + ' = ' + L.num(x / 100) + ' m', 'In centimeters: ' + L.num(x) + ' cm'] };
        }
        let m, K, T; do { m = r.step(1.2, 9.8, .1); K = r.step(40, 480, 5); T = period(m, K); } while (T < .4 || Math.abs(T - 1) < .06 || Math.abs(Math.sqrt(m / K) - m / K) < .02); if (r() < .5) return { ask: 'A cart with a mass of ' + L.num(m) + ' kg is fastened to a spring with a stiffness of ' + L.num(K) + ' N/m. It rolls back and forth on a level table. How long does one full swing take?', ans: T, unit: 's', traps: [[Math.sqrt(m / K), 'You left out the 2\u03c0 in front of the root.'], [TAU * m / K, 'Take the square root of *m*/*k* before you multiply by 2\u03c0.'], [TAU * Math.sqrt(K / m), 'That is upside down. The mass goes on top.'], [TAU * Math.sqrt(m) / K, 'The root goes over the whole fraction. Divide first, then take the root.']], hint: 'First *m*/*k*, then the square root, then times 2\u03c0, which is 6.28.', steps: ['*T* = 2\u03c0\u221a(*m*/*k*)', '*T* = 2\u03c0 \u00d7 \u221a(' + L.num(m) + ' / ' + L.num(K) + ') = ' + L.num(T) + ' s'] };
        const t = +T.toFixed(2), M = K * t * t / 39.5; return { ask: 'A box sits between two springs on a level rail. Together they have a stiffness of ' + L.num(K) + ' N/m. One full swing takes ' + L.fix(t, 2) + ' s. How big is the mass of the box?', ans: M, unit: 'kg', traps: [[K * t / (4 * Math.PI ** 2), 'Square the time: multiply it by itself.'], [K * t * t / TAU, 'You divided by 2\u03c0. It has to be 4\u03c0^{2}, which is 39.5.'], [K * t * t, 'Now divide by 4\u03c0^{2}, which is 39.5.']], hint: 'Use *m* = *kT*^{2} / (4\u03c0^{2}), and 4\u03c0^{2} is 39.5.', steps: ['*T*^{2} = ' + L.fix(t, 2) + ' \u00d7 ' + L.fix(t, 2) + ' = ' + L.num(t * t, 4), '*m* = ' + L.num(K) + ' \u00d7 ' + L.num(t * t, 4) + ' / 39.5 = ' + L.num(M) + ' kg'] };
      } },

      { t: 'check', qs: [
        { ask: 'A heavy bag stretches a spring by 10 cm. A light bag stretches the same spring by 5 cm. With which bag is the stiffness *k* of the spring greater?', a: 2, options: [['With the heavy bag', 'The heavy bag gives more stretch. But it also pulls harder. What happens to *F* divided by *x*?'], ['With the light bag', 'It stretches the spring less, because it pulls less. That does not make the spring stiffer.'], ['The same with both', 'Right. Half the pull gives half the stretch, so *F*/*x* stays the same.']] },
        { ask: 'The chair and the same astronaut are taken to a laboratory on the Moon. The chair swings on a level rail there. How long does one swing take?', a: 0, options: [['Just as long as in the space station', 'Right. Only the mass and the stiffness count, and both are the same.'], ['Longer, because gravity is weak there', 'Look at *T* = 2\u03c0\u221a(*m*/*k*). Is there a *g* in it?'], ['Shorter, because the astronaut is lighter there', 'Their weight is smaller on the Moon. Their mass is not.']] },
        { ask: 'The chair swings back and forth. Where is the force of the springs on it the greatest?', a: 1, options: [['In the middle, because it is fastest there', 'In the middle the two springs pull equally hard to the left and to the right. The chair goes on because it is already moving.'], ['Where it turns around', 'Right. There it is farthest from the middle, and the force grows in step with the distance.'], ['It is the same everywhere.', 'Then the springs would pull with the same force at 1 cm and at 30 cm.']] },
        { ask: 'A pin goes around on a wheel once in 4 s. A lamp from above throws its shadow on a bar. How long does the shadow need from the left end to the right end?', a: 1, options: [['1 s', 'In 1 s the wheel makes a quarter of a turn. The shadow gets from the end to the middle.'], ['2 s', 'Right. From one end to the other is half a turn.'], ['4 s', 'After 4 s the shadow is back where it began.']] }] },

      { t: 'book', secs: ['16.1', '16.3', '16.6'], look: ['In 16.1: the graph of force against stretch, and what its slope tells.', 'In 16.3: what the period of a weight on a spring depends on, and what does not matter.', 'In 16.6: the picture of a wheel and the shadow of a ball on it. Compare it with your chair.'], q: { ask: 'The needle of a sewing machine moves up and down like the shadow of a pin on a wheel. It goes 1.50 cm up and 1.50 cm down from the middle, and it needs 0.100 s for one full stitch. How fast is it in the middle, in meters per second?', ans: TAU * .015 / .1, unit: 'm/s', traps: [[.06 / .1, 'That is the average speed. In the middle it is faster than that. Use the circle: 2\u03c0*X* / *T*.'], [TAU * 1.5 / .1, 'You left the 1.50 cm in centimeters. Change them to meters.'], [TAU * .03 / .1, 'Take the distance from the middle, 1.50 cm, not from the lowest to the highest point.'], [.15, 'You left out the 2\u03c0. The pin runs along the whole circle.']], hint: 'The top speed is the speed of the pin: once around the circle, 2\u03c0*X*, in the time *T*.', steps: ['*X* = 1.50 cm = 0.0150 m', '*v*_{max} = 2\u03c0*X* / *T* = 2\u03c0 \u00d7 0.0150 m / 0.100 s = 0.942 m/s'], say: 'Right. The pin itself has this speed all the time. The needle has it only in the middle.' } },

      { t: 'tell', ask: 'A friend says: \u201cAstronauts in orbit have no weight on the scale, so they have no mass either.\u201d What do you answer, and how could you show it?', model: 'A scale measures how hard somebody presses on it. In orbit the astronaut and the scale fall around the Earth together, so nobody presses, and it shows zero. The mass is still there. On a chair between springs, a person with a lot of mass swings slowly and a person with little mass swings fast. From the time for one swing and the stiffness of the springs you can work out the mass.', points: ['A scale measures a force, not the mass.', 'The mass is the same in orbit and on Earth.', 'On springs, more mass means slower swings, and the time tells you the mass.'] }
    ]
  });
})();
