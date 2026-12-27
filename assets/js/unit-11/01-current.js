/* Stop 1. Electric current: charge per second, the same before and after a lamp. OpenStax 20.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u11, F = L.frac, el = L.el, CELL = 1.5, OHM = 5; /* volts of one cell; the lamp counts as 5.0 ohms here, so each cell gives 0.30 A */

  L.sims.loop = lab => {
    let lever = 0, lit = 0, off = 0, rest = 0, ran = 0, run = null, G = null, held = null, tapped = false; const tag = {};
    const I = () => lab.v.sw ? lab.v.n * CELL / OHM : 0, side = () => lab.v.at < 50 ? 'before' : 'after';
    /* The loop, starting in the middle of the battery and following the current: up on the left, through the lamp, down on the right, through the switch. */
    const geo = (w, h) => {
      if (G && G.w === w && G.h === h) return G; const sm = w < 600, z = Math.max(.94, Math.min(1.4, h / 300)), r = 21 * z, x0 = sm ? 36 : Math.max(56, w * .5 - h * .98), x1 = w - x0, y0 = Math.round(r * 2.78 + 13), y1 = Math.round(h - 18 * z - 27), cx = w / 2, bx = x0 + (x1 - x0) * .4, sx = x0 + (x1 - x0) * .86, sl = 42 * z, cw = Math.min(70 * z, (bx - x0 - 18 * z - 5) / 2);
      const way = U.way([[bx, y1], [x0, y1], [x0, y0], [x1, y0], [x1, y1], [bx, y1]], 18 * z), low = y1 - 53 * z, free = r * .72 + 15 * z;
      G = { w, h, sm, z, r, x0, x1, y0, y1, cx, bx, sx, sl, cw, way, a0: way.near(x0, low), a1: way.near(cx - free, y0), b0: way.near(cx + free, y0), b1: way.near(x1, low), s1: way.near(sx + sl / 2, y1), s2: way.near(sx - sl / 2, y1), gap: U.gap(way.len, 23 * z) }; return G;
    };
    /* the slider runs from 0 to 100: up to 49 before the lamp, from 50 on after it */
    const place = q => q < 50 ? G.a0 + (G.a1 - G.a0) * q / 49 : G.b0 + (G.b1 - G.b0) * (q - 50) / 50, back = d => +(d < (G.a1 + G.b0) / 2 ? 49 * Math.max(0, Math.min(1, (d - G.a0) / (G.a1 - G.a0))) : 50 + 50 * Math.max(0, Math.min(1, (d - G.b0) / (G.b1 - G.b0)))).toFixed(1);
    const clear = () => { delete tag.before; delete tag.after; rest = 0; };
    const over = () => { run.end = true; const q = L.fix(run.q, 0) + ' C passed the meter in 60 s.'; if (run.ok) { lab.note(q, 'ok'); lab.hit('count'); } else lab.note(!run.q ? 'No current, so no charge passed. Close the switch first.' : run.same ? q + ' That was with ' + L.fix(run.I, 3) + ' A. Now make it 0.600 A.' : q + ' But the current changed on the way. Count once more.'); };
    return {
      controls: [
        { k: 'sw', type: 'check', name: 'Switch closed', def: false },
        { k: 'at', name: 'Place of the meter', min: 0, max: 100, step: 1, jump: 10, def: 12, show: v => v < 50 ? 'before the lamp' : 'after the lamp' },
        { k: 'n', type: 'pick', name: 'Cells in the battery', def: '1', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']] },
        { k: 'look', type: 'check', name: 'Look inside the wire', def: false },
        { k: 'go', type: 'button', name: 'Count for 60 s', press() { run = { t: 0, q: 0, I: I(), same: true, ok: Math.abs(I() - .6) < .001 }; lab.note('The clock runs ten times faster than a real one.'); } }],
      meters: [{ name: 'Current here', val: () => L.fix(I(), 3) + '\u00a0A' }, { name: 'Time', val: () => run ? Math.round(run.t) + '\u00a0s' : '\u2013' }, { name: 'Charge passed', val: () => run ? L.fix(run.q, 0) + '\u00a0C' : '\u2013' }],
      tasks: [
        { id: 'light', ask: 'Make the lamp glow.', hint: 'The path has a gap. Close the switch, below the picture or with a tap on it.', when: () => I() > 0, hold: .9, say: 'The lamp glows as soon as the path is closed. A closed path for charge is called a circuit.' },
        { id: 'both', ask: 'Measure the current before the lamp. Then drag the meter along the wire and measure after the lamp.', hint: 'Leave the meter still for a moment on each side. The first reading stays on the wire as a note.', say: () => { const i = L.fix(lab.memo.both || .3, 3); return i + ' A before the lamp and ' + i + ' A after it. Nothing is lost on the way through the lamp.'; } },
        { id: 'inside', ask: 'Look inside the wire. On which side do the electrons leave the battery?', when: () => lab.v.look && I() > 0, hold: 2.6, say: 'They leave at minus and come back at plus, evenly spaced all the way around. The current is said to point the other way, from plus to minus. That is an old agreement.' },
        { id: 'open', ask: 'Put the meter before the lamp. Now open the switch, which comes <b>after</b> the lamp, and watch the electrons before the lamp.', hint: 'Keep the look inside the wire. The switch is on the way back to the battery.', when: () => lab.v.look && !lab.v.sw && lab.v.at < 50 && ran > .8, hold: .9, say: 'They all stop at the same moment, also before the lamp. One gap anywhere in this loop stops the current everywhere.' },
        { id: 'count', ask: 'Double the current to 0.60 A. Then count how much charge passes the meter in 60 s.', hint: 'Twice the push gives twice the current here. How many cells is that?', say: '36 C passed in 60 s. A current of 0.60 A means that 0.60 C pass in every second, and 60 \u00d7 0.60 C is 36 C.' }],
      height: w => w < 600 ? 330 : 400,
      describe: () => 'A circuit in the shape of a rectangle: a battery with ' + lab.v.n + (lab.v.n === '1' ? ' cell' : ' cells') + ' at the bottom, a lamp at the top, and a switch between the lamp and the minus side of the battery. The switch is ' + (lab.v.sw ? 'closed and the lamp glows' : 'open and the lamp is dark') + '. The meter sits ' + side() + ' the lamp and reads ' + L.fix(I(), 3) + ' amperes.' + (lab.v.look ? (I() ? ' Electrons move all around the circuit, from minus to plus.' : ' The electrons in the wire stand still.') : ''),
      change(k) { if (k === 'at') rest = 0; if (k === 'n') clear(); if (k === 'n' || k === 'sw') { ran = k === 'sw' && !lab.v.sw ? ran : 0; if (run) { if (run.end) run = null; else run.same = run.ok = false; } } },
      tick(dt) {
        const i = I(), to = U.shine((i / 1.2) ** 2), want = lab.v.sw ? 1 : 0; lever += (want - lever) * Math.min(1, dt * 16); lit += (to - lit) * Math.min(1, dt * 10); if (lab.v.look && i) { off -= 95 * i * dt; ran += dt; }
        if (run && !run.end) { const q = Math.min(dt * 10, 60 - run.t); run.t += q; run.q += i * q; if (run.t >= 60 - 1e-6) over(); }
        /* a reading counts when the meter has been still for a moment */
        if (i && !held && rest < .6) { rest += dt; if (rest >= .6) { tag[side()] = { at: lab.v.at, i }; if (tag.before && tag.after && !lab.memo.t.both) { lab.memo.both = i; lab.hit('both'); } } }
        return (lab.v.look && i > 0) || (run && !run.end) || Math.abs(want - lever) > .004 || Math.abs(to - lit) > .004 || (i > 0 && !held && rest < .6);
      },
      grab(x, y, w, h, reach) {
        geo(w, h); const p = G.way.at(place(lab.v.at)), b = U.clampBox(p, 1, G.z * .92), m = reach * .4; if ((Math.abs(x - b.x) < b.w / 2 + m && Math.abs(y - b.y) < b.h / 2 + m) || Math.hypot(x - p[0], y - p[1]) < b.r + m) return 'meter';
        return Math.abs(x - G.sx) < G.sl / 2 + 12 && y > G.y1 - 40 * G.z && y < G.y1 + 24 ? 'switch' : null;
      },
      drag(what, x, y, w, h) {
        geo(w, h); if (what === 'switch') { if (!tapped) { tapped = true; lab.set('sw', !lab.v.sw, true); } return; }
        if (!held) { const p = G.way.at(place(lab.v.at)); held = [p[0] - x, p[1] - y]; } const q = back(G.way.near(x + held[0], y + held[1])); if (q !== lab.v.at) lab.set('at', q, true);
      },
      drop() { held = null; tapped = false; rest = 0; },
      draw(g, w, h) {
        geo(w, h); const { sm, z, r, x0, x1, y0, y1, cx, bx, sx, sl, cw, way } = G, i = I(), look = lab.v.look, n = +lab.v.n, end = n * cw / 2, p = way.at(place(lab.v.at)), s = z * .92, open = lever < .9;
        U.light(g, cx, y0 - r * 1.8, h * 1.15, lit); const parts = () => { U.cells(g, bx, y1, n, cw, 34 * z); U.lamp(g, cx, y0, r, lit); };
        if (look) parts(); U.clamp(g, p, 1, s, true);
        U.wires(g, look ? [way.cut(0, G.s1), way.cut(G.s2, way.len)] : [way.cut(end - 2, G.s1), way.cut(G.s2, way.len - end + 2)], { open: look, w: 13 * z }); if (!look) parts(); U.knife(g, sx, y1, sl, lever);
        if (look) { const o = { gap: G.gap, r: 4.3 * z, c: U.BLUE, minus: true }; if (open) { U.flow(g, way, off, { ...o, to: G.s1 }); U.flow(g, way, off, { ...o, from: G.s2 }); } else U.flow(g, way, off, o); }
        else if (i) [.12, .3, .7, .88].forEach(u => { const [x, y, a] = way.at(way.near(x0 + (x1 - x0) * u, y0)); g.save(); g.translate(x, y); g.rotate(a); D.path(g, [[-3 * z, -4.5 * z], [2.5 * z, 0], [-3 * z, 4.5 * z]], '#fff3c4', 2.2); g.restore(); });
        /* names, the note with the first reading, the stopwatch */
        const f = sm ? 13 : 14; D.text(g, 'before the lamp', (x0 + cx - r) / 2, y0 - 29 * z, { a: 'center', s: f }); D.text(g, 'after the lamp', (x1 + cx + r) / 2, y0 - 29 * z, { a: 'center', s: f }); D.text(g, 'switch', sx, y1 + 18 * z + 13, { a: 'center', s: f });
        D.text(g, '+', bx - end - 10, y1 + 16 * z, { a: 'center', s: 18, b: 700, c: D.c.plus }); D.text(g, '\u2212', bx + end + 10, y1 + 16 * z, { a: 'center', s: 18, b: 700, c: D.c.minus }); D.text(g, n > 1 ? n + ' \u00d7 1.5 V = ' + L.fix(n * CELL, 1) + ' V' : '1.5 V', bx, y1 + 18 * z + 13, { a: 'center', s: f, b: 600, c: '#fff' });
        const other = tag[side() === 'before' ? 'after' : 'before']; if (other) { const q = way.at(place(other.at)), b = U.clampBox(q, 1, .8); D.line(g, q[0], q[1], b.x, b.y, '#ffd36b', 1.4); D.box(g, b.x - 33, b.y - 12, 66, 24, 5, '#15130a', '#ffd36b', 1.3); D.text(g, L.fix(other.i, 3) + ' A', b.x, b.y + 1, { a: 'center', s: 13.5, b: 700, c: '#ffe7ab' }); }
        if (run) { const q = 24 * z, qx = cx - 34 * z, qy = y0 + (y1 - y0) * .6, a = L.draw.TAU * run.t / 60 - Math.PI / 2; D.box(g, qx - 4, qy - q - 8, 8, 8, 2, '#8a90ab'); D.dot(g, qx, qy, q, '#0d0e17'); g.beginPath(); g.moveTo(qx, qy); g.arc(qx, qy, q - 3, -Math.PI / 2, a); g.closePath(); g.fillStyle = 'rgba(255,211,107,.32)'; g.fill(); D.ring(g, qx, qy, q, '#b9bed3', 2.4); for (let j = 0; j < 12; j++) { const e = j * L.draw.TAU / 12; D.line(g, qx + Math.cos(e) * (q - 6), qy + Math.sin(e) * (q - 6), qx + Math.cos(e) * (q - 3), qy + Math.sin(e) * (q - 3), '#9fa4bd', 1.3); } D.line(g, qx, qy, qx + Math.cos(a) * (q - 7), qy + Math.sin(a) * (q - 7), '#fff', 2); D.text(g, Math.round(run.t) + ' s', qx + q + 10, qy - 10 * z, { s: 14 * z, c: '#fff' }); D.text(g, L.fix(run.q, 0) + ' C', qx + q + 10, qy + 11 * z, { s: 17 * z, b: 700, c: '#ffe7ab' }); }
        U.clamp(g, p, 1, s, false, L.fix(i, 3) + ' A');
      }
    };
  };

  /* A bicycle chain: turn the pedals, and every link moves at the same moment, though slowly. */
  const chain = host => {
    const box = el('div', {}); host.append(el('figure', { class: 'fig dark' }, box, el('figcaption', { html: 'Turn the pedals, and every link of the chain moves at once. Still, no single link moves fast.' })));
    L.scene(box, { height: w => Math.max(170, Math.min(210, w * .32)), at: 1, label: 'A bicycle chain runs around a large and a small gear wheel. All links move at the same time.', draw(g, w, h, t) {
      const k = Math.min(1, w / 620), A = 46 * (.7 + .3 * k), B = 22 * (.7 + .3 * k), ax = w * .3, bx = w * .72, y = h * .52, f = Math.acos((A - B) / (bx - ax)), p = [], v = 26; for (let i = 0; i <= 26; i++) { const a = f + (L.draw.TAU - 2 * f) * i / 26; p.push([ax + A * Math.cos(a), y + A * Math.sin(a)]); } for (let i = 0; i <= 14; i++) { const a = -f + 2 * f * i / 14; p.push([bx + B * Math.cos(a), y + B * Math.sin(a)]); } p.push(p[0]);
      const way = U.way(p), gap = U.gap(way.len, 13), wheel = (x, r, a, teeth) => { D.dot(g, x, y, r - 3, '#23263a'); D.ring(g, x, y, r - 3, '#6d7494', 2); for (let i = 0; i < 5; i++) D.line(g, x, y, x + Math.cos(a + i * L.draw.TAU / 5) * (r - 6), y + Math.sin(a + i * L.draw.TAU / 5) * (r - 6), '#6d7494', 3); for (let i = 0; i < teeth; i++) { const q = a + i * L.draw.TAU / teeth; D.dot(g, x + Math.cos(q) * (r - 2), y + Math.sin(q) * (r - 2), 2, '#6d7494'); } };
      D.ring(g, bx, y, h * .47, 'rgba(120,128,165,.35)', 5); for (let i = 0; i < 14; i++) { const q = v * t / B + i * L.draw.TAU / 14; D.line(g, bx, y, bx + Math.cos(q) * h * .46, y + Math.sin(q) * h * .46, 'rgba(120,128,165,.25)', 1); }
      wheel(ax, A, v * t / A, 22); wheel(bx, B, v * t / B, 11); D.path(g, way.pts, '#555b78', 5); for (let d = (v * t) % gap, i = 0; d < way.len; d += gap, i++) { const [x, z] = way.at(d); D.dot(g, x, z, 3.6, '#c9cee2'); }
      const m = way.at((v * t) % way.len); D.glow(g, m[0], m[1], 15, [255, 211, 107], .7); D.dot(g, m[0], m[1], 5, U.GOLD); const a = v * t / A, cr = A * 1.36; [0, Math.PI].forEach(q => { const px = ax + Math.cos(a + q) * cr, py = y + Math.sin(a + q) * cr; D.line(g, ax, y, px, py, q ? '#8f96b5' : '#dfe3f2', 5); D.box(g, px - 13, py - 4, 26, 8, 2, q ? '#8f96b5' : '#dfe3f2'); }); D.dot(g, ax, y, 6, '#dfe3f2');
    } });
  };

  const TIMES = [20, 25, 30, 40, 50];
  L.stop({
    id: 'current', n: 1, title: 'Is it used up?', why: 'A lamp glows. Does less current come out of it than went in?', secs: ['20.1'], min: 20,
    gist: 'Current is charge per second. It is the same everywhere around a simple circuit. A lamp takes energy from the charge, not charge.',
    blocks: [
      { t: 'recall', from: 'From unit 10', q: { ask: 'You rub a balloon on a wool sweater, and the balloon becomes negative. What moved from one to the other?', a: 1, options: [['Protons moved from the balloon to the sweater.', 'Protons sit deep inside the atoms and stay there. Which particles can leave an atom?'], ['Electrons moved from the sweater to the balloon.', 'Right. Electrons can move over, protons stay where they are. Today electrons move through a wire.'], ['Rubbing made new negative charge on the balloon.', 'Charge is never made by rubbing. It was there before and only moved. What carried it?']] } },

      { t: 'guess', ask: 'A lamp glows. One wire brings the current to the lamp, another wire leads it back to the battery. In which wire is the current bigger?', a: 2, options: [
        { t: 'In the wire before the lamp', say: 'Most people think so at first: the lamp uses something, so less should come out. But your meter showed the same current on both sides. What the lamp takes is energy, not charge.' },
        { t: 'In the wire after the lamp', say: 'Your meter showed the same current on both sides. Nothing adds charge in the lamp, and nothing takes charge away.' },
        { t: 'It is the same in both', say: 'Yes. All the charge that goes into the lamp also comes out again. What the lamp takes is energy, not charge.' }] },

      { t: 'lab', sim: 'loop', title: 'Follow the current', intro: 'The current runs from the plus side of the battery through the lamp and the switch to the minus side. The volts (V) on the battery tell how hard it pushes. The meter reads the current in the wire that passes through its ring, in amperes (A). Electricians call it a clamp meter.' },

      { t: 'text', title: 'Nothing gets lost', verdict: true, body: [
        '<p>Moving charge is called <b>current</b>. It tells you how much charge passes one place in each second.</p><div class="eq">*I* = ' + F('*Q*', '*t*') + ' <small>Current is charge divided by time. The unit is the <b>ampere</b>: 1 A is one coulomb in each second.</small></div><p>A lamp does not use up current. The charge goes in at one side and out at the other, as much as before. What it leaves in the lamp is <b>energy</b>.</p><p>So why does the lamp light at once? The wire was full of electrons before you closed the switch, as a chain is full of links. The battery pushes, and all of them start together.</p>',
        chain, '<p>Each electron only creeps along. In the copper wire of a lamp cord, with a current of 0.5 A, it moves about 16 cm in an hour.</p><p>From now on, gold dots show the current. They run from plus to minus, as everybody draws it, although the electrons move the other way.</p>'] },

      { t: 'sort', title: 'True or false?', ask: 'Think of the lamp, the battery and the electrons. Then decide.', cats: ['True', 'False'], miss: 'Go back to the picture in your mind: a closed loop, full of electrons, that moves as a whole.', items: [
        ['A battery is a box full of electrons, and it is empty when they are used up.', 1, 'Right, that is false. As many electrons come back into the battery as go out. What runs low is the energy stored in its chemicals.'],
        ['The electrons that make the lamp glow were in its wire before you closed the switch.', 0, 'Right. The first ones to move through the lamp were already there.'],
        ['An electron from the battery reaches the lamp in less than a second.', 1, 'Right, that is false. At about 16 cm in an hour it needs hours for a lamp cord. The push is fast, the electrons are slow.'],
        ['When the switch is open, the wire still contains electrons.', 0, 'Right. They are part of the metal. They only stop moving along.'],
        ['A switch works on either side of the lamp.', 0, 'Right. One gap anywhere in the loop stops the current. In a house, electricians always put it into the wire that brings the push, called the hot wire. That is safer.']] },

      { t: 'example', title: 'Charging a phone', ask: 'A phone charges for 30 minutes with a current of 2.0 A. How much charge moves through the cable?', steps: [
        ['An ampere counts coulombs in each <b>second</b>. So change the time to seconds first.', '*t* = 30 \u00d7 60 s = 1,800 s'],
        ['You look for the charge. Every second, 2.0 C pass. So multiply by the number of seconds.', '*Q* = *I* *t*'],
        ['Put in the numbers.', '*Q* = 2.0 A \u00d7 1,800 s = 3,600 C'],
        ['How many electrons is that? One electron carries 1.60 \u00d7 10^{\u221219} C, so divide.', F('3,600 C', '1.60 \u00d7 10^{\u221219} C') + ' = 2.25 \u00d7 10^{22} electrons']] },

      { t: 'faded', ask: 'The rear window heater of a car runs for 10 minutes. It draws 15 A.', lines: [
        { line: 'First the time in seconds.', ans: 600, unit: 's', traps: [[10, 'That is still minutes. How many seconds are in one minute?'], [36000, 'You used 3,600 s. That is one hour, not one minute.']], hint: 'One minute has 60 s.', steps: ['*t* = 10 \u00d7 60 s = 600 s'] },
        { line: 'How much charge moves through the heater?', ans: 9000, unit: 'C', traps: [[150, 'You multiplied by the minutes. An ampere counts coulombs in each second.'], [40, 'You divided. In every second 15 C pass, so more time means more charge.']], hint: '15 C in every second. How many seconds?', steps: ['*Q* = *I* *t* = 15 A \u00d7 600 s = 9,000 C'] },
        { line: 'How many electrons is that?', ans: 9000 / 1.6e-19, unit: 'electrons', sci: true, traps: [[9000 * 1.6e-19, 'You multiplied by the charge of one electron. How often does this tiny charge fit into 9,000 C?']], hint: 'Divide the charge by 1.60 \u00d7 10^{\u221219} C.', steps: ['9,000 C / (1.60 \u00d7 10^{\u221219} C) = 5.63 \u00d7 10^{22} electrons'], say: 'Right. A huge number, and they all go back to the battery.' }] },

      { t: 'practice', make(r, k) {
        if (k % 3 === 0) {
          const [what, lo, hi, st] = r.pick([['a flashlight', .2, .6, .05], ['the headlight of a car', 2.5, 5, .5], ['a cordless drill', 6, 20, 2], ['a fan', .3, .8, .1], ['a laptop cable', 2, 4.5, .5]]), i = r.step(lo, hi, st), t = r.pick(TIMES), Q = +(i * t).toPrecision(4), q = L.num(Q, +Q.toPrecision(3) === Q ? 3 : 4);   // all digits of the charge, so that the division gives the same on a calculator
          return { ask: 'In ' + t + ' s, a charge of ' + q + ' C moves through ' + what + '. How big is the current?', ans: Q / t, unit: 'A', traps: [[Q * t, 'You multiplied. Current is the charge in <b>one</b> second, so share the charge among the seconds.'], [t / Q, 'That is upside down. You want coulombs for each second.']], hint: 'How many coulombs pass in one second?', steps: ['*I* = *Q* / *t*', '*I* = ' + q + ' C / ' + t + ' s = ' + L.num(Q / t) + ' A'], say: 'Right. That many coulombs pass in each second.' };
        }
        if (k % 3 === 1) {
          const [what, lo, hi, st] = r.pick([['An electric blanket', .5, .9, .1], ['The motor of an e-bike', 6, 12, 1], ['A seat heater in a car', 3, 5, .5], ['A tablet on its charger', 1.5, 3, .5], ['A pump in a fish tank', .2, .4, .05]]), i = r.step(lo, hi, st), m = r.pick([5, 8, 12, 15, 20, 25]), Q = i * m * 60;
          return { ask: what + ' draws ' + L.num(i, 2) + ' A for ' + m + ' minutes. How much charge moves through it?', ans: Q, unit: 'C', traps: [[i * m, 'You multiplied by the minutes. An ampere counts coulombs in each <b>second</b>. Change the time first.'], [m * 60 / i, 'You divided the time by the current. Every second brings more charge, so multiply.'], [i * m * 3600, 'You used 3,600 s for a minute. That is an hour.']], hint: 'First the time in seconds, then *Q* = *I* *t*.', steps: ['*t* = ' + m + ' \u00d7 60 s = ' + L.fix(m * 60, 0) + ' s', '*Q* = *I* *t* = ' + L.num(i, 2) + ' A \u00d7 ' + L.fix(m * 60, 0) + ' s = ' + L.num(Q) + ' C'] };
        }
        if (r() < .5) { const i = r.step(1.5, 8, .5), t = r.step(20, 90, 5), Q = i * t; return { ask: 'A battery charger gives a steady ' + L.num(i, 2) + ' A. After how many seconds have ' + L.fix(Q, Q % 1 ? 1 : 0) + ' C moved through its cable?', ans: t, unit: 's', traps: [[Q * i, 'You multiplied. Each second brings ' + L.num(i, 2) + ' C. How many seconds do you need?'], [i / Q, 'That is upside down.']], hint: 'How many times does ' + L.num(i, 2) + ' C fit into ' + L.fix(Q, Q % 1 ? 1 : 0) + ' C?', steps: ['*Q* = *I* *t*, so *t* = *Q* / *I*', '*t* = ' + L.fix(Q, Q % 1 ? 1 : 0) + ' C / ' + L.num(i, 2) + ' A = ' + L.num(t) + ' s'] }; }
        const i = r.step(.2, 3, .2), t = r.pick([2, 4, 5, 8, 10]), n = i * t / 1.6e-19; return { ask: 'A current of ' + L.num(i, 2) + ' A flows for ' + t + ' s. How many electrons pass one place in the wire in this time? One electron carries 1.60 \u00d7 10^{\u221219} C.', ans: n, unit: 'electrons', sci: true, traps: [[i * t, 'That is the charge in coulombs. How many electrons does it take to make this charge?'], [i * t * 1.6e-19, 'You multiplied by the charge of one electron. How often does it fit into the whole charge?'], [i / 1.6e-19, 'That is the number for one second. How many seconds are there?']], hint: 'First the charge, *Q* = *I* *t*. Then divide it by the charge of one electron.', steps: ['*Q* = ' + L.num(i, 2) + ' A \u00d7 ' + t + ' s = ' + L.num(i * t) + ' C', L.num(i * t) + ' C / (1.60 \u00d7 10^{\u221219} C) = ' + L.sci(n) + ' electrons'] };
      } },

      { t: 'check', qs: [
        { ask: 'A clamp meter measures the current in a wire. Around the wire <b>before</b> a lamp it reads 0.45 A. What does it read around the wire <b>after</b> the lamp?', a: 1, options: [['A little less, because the lamp needs some of it.', 'The lamp needs energy, and it gets it. But no charge stays in the lamp. So how much comes out again?'], ['0.45 A', 'Right. The same charge passes both places in each second.'], ['Almost zero, because the lamp uses it up.', 'If the charge stayed in the lamp, it would pile up there. Where does it go?']] },
        { ask: 'You flip a switch, and a lamp at the other end of a long hall lights at once. Why?', a: 2, options: [['The electrons race through the wire at the speed of light.', 'They creep: only centimeters in an hour. So something else must be fast.'], ['The lamp has stored some electricity for the start.', 'A lamp stores nothing. Think of the electrons in the wire.'], ['The wire is full of electrons, and they all start to move together.', 'Right. The push travels through the wire very fast. The electrons themselves do not.']] },
        { ask: 'A battery drives 0.20 A through a lamp for one minute. How much charge comes <b>back</b> to the battery in this minute?', a: 0, options: [['12 C', 'Right. 0.20 C in each second, 60 times. All of it comes back.'], ['0.20 C', 'That is the charge in one second. A minute is longer.'], ['Nothing. It has turned into light.', 'Charge does not turn into light. Energy does. The charge goes around.']] },
        { ask: 'The old batteries in a flashlight no longer light its lamp. What has run out?', a: 1, options: [['The electrons in the battery', 'For each electron that left, one came back. So the number stayed the same.'], ['The stored chemical energy', 'Right. The battery has used it to push the charge around, and the lamp has turned it into light and heat.'], ['The current that was filled in at the factory', 'Current is not a thing that can be filled in. It is charge on the move, and the battery only pushes it.']] }] },

      { t: 'book', secs: ['20.1'], look: ['how the book defines current, and what an ampere is', 'which way the current points, and which way electrons move in a wire', 'why electrons drift so slowly although a lamp lights at once'],
        q: { ask: 'Use what you read. A truck battery moves 720 C of charge in 4.00 s while it starts the engine. How big is the current?', ans: 180, unit: 'A', traps: [[2880, 'You multiplied. How much charge moves in <b>one</b> second?'], [4 / 720, 'That is upside down.']], hint: '*I* = *Q* / *t*', steps: ['*I* = *Q* / *t* = 720 C / 4.00 s = 180 A'], say: 'Right. That is why the cables of a truck battery are as thick as a finger.' } },

      { t: 'tell', ask: 'A friend says: \u201cThe lamp uses up the electricity. That is why less of it comes back to the battery.\u201d What do you answer?', model: 'The current is the same before and after the lamp. A meter shows that. The charge flows in a closed circle through the battery, the wires and the lamp, and none of it gets lost. What the lamp takes from the charge is energy, and it turns this energy into light and heat.', points: ['The current is the same on both sides of the lamp.', 'The charge moves in a closed path and comes back.', 'What the lamp takes is energy.'] }]
  });
})();
