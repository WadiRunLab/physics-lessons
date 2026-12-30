/* The finale. A trainer for restarting a heart needs the right capacitor, and a touch screen finds a finger with many small capacitors. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c19, F = L.frac, lim = U.lim, TAU = D.TAU;

  /* ---------- 1: the trainer ----------
     A practice device with a dummy. Every student gets another job: [energy in J, voltage in kV]. Not 2 kV: there the charge in mC would be the same number as the energy in J. The capacitor follows from C = 2E / V^2. A resistor of 50 ohms in the dummy stands for the chest, so the voltage falls as e^(-t/RC). */
  const JOBS = [[200, 4], [240, 4], [360, 4], [180, 3], [270, 3], [360, 3], [150, 2.5], [200, 2.5], [300, 2.5], [250, 2.5]], OHM = 50, cap = ([E, V]) => 2 * E / V / V, kV = v => L.fix(v, 2) + ' kV', uF = c => L.num(c) + '\u00a0\u00b5F';
  /* the line of the heart: chaos before the shock, then a pause, then a regular beat of 67 per minute */
  const chaos = t => (.62 * Math.sin(TAU * 4.1 * t + 1.6 * Math.sin(TAU * .61 * t)) * (.65 + .35 * Math.sin(TAU * .37 * t + 1)) + .34 * Math.sin(TAU * 6.3 * t + 2.2 * Math.sin(1.9 * t)) + .16 * Math.sin(TAU * 9.1 * t + 1.3 * Math.sin(3.1 * t))) * .62, hill = (t, m, s) => Math.exp(-(((t - m) / s) ** 2)), PULSE = .9, REST = 1.3;
  const beat = t => { const p = t % PULSE; return .13 * hill(p, .14, .03) - .12 * hill(p, .265, .009) + hill(p, .29, .012) - .24 * hill(p, .318, .011) + .26 * hill(p, .52, .05); };
  /* somebody seen from above, looking in the direction a. arms = how far the hands reach forward */
  const helper = (g, x, y, a, s, arms, c) => { g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; [-1, 1].forEach(k => { g.beginPath(); g.moveTo(s * .04, k * s * .42); g.lineTo(s * (.12 + arms), k * s * (.42 - .22 * Math.min(1, arms))); g.strokeStyle = D.shade(c, -.2); g.lineWidth = s * .17; g.stroke(); D.dot(g, s * (.16 + arms), k * s * (.42 - .22 * Math.min(1, arms)), s * .1, '#d7ab86'); }); g.lineCap = 'butt'; g.beginPath(); g.ellipse(0, 0, s * .2, s * .54, 0, 0, TAU); g.fillStyle = D.fade(g, -s * .2, 0, s * .2, 0, [D.shade(c, -.35), c, D.shade(c, .2)]); g.fill(); const f = g.createRadialGradient(-s * .04, -s * .06, 1, 0, 0, s * .2); f.addColorStop(0, '#7a5638'); f.addColorStop(1, '#2c1c10'); D.dot(g, s * .05, 0, s * .19, f); g.restore(); };

  L.sims.defib = lab => {
    const M = lab.memo, T = M.t, v = () => lab.v, job = () => M.job = M.job || JOBS[Math.floor(lab.rnd() * JOBS.length)], C0 = () => cap(job()), at = () => { const i = ['cap', 'charge', 'shock', 'small'].findIndex(q => !T[q]); return i < 0 ? 4 : i; };
    let V = 0, goal = 0, run = false, C = 0, clock = 3, hit = null, away = 0, to = 0, glow = 0, pulse = null, said = false; const near = (a, b, q) => Math.abs(a / b - 1) < (q || .015), E = () => .5 * C * V * V; /* \u00b5F times kV squared gives J */
    /* only the controls that are needed now */
    const show = () => { const j = at(); [['C', j === 0], ['Q', j === 1], ['U', j > 2]].forEach(([k, on]) => { lab.ctl[k].box.hidden = !on; }); lab.ctl.go.b.textContent = j === 1 ? 'Check it' : 'Charge'; lab.ctl.go.b.hidden = j === 2 && V > .1; lab.ctl.back.b.hidden = lab.ctl.shock.b.hidden = j < 2; };
    const charge = (c, u) => { C = c; V = 0; goal = u; run = true; pulse = null; hit = null; to = 0; said = false; lab.note(''); };
    const full = () => {
      run = false; const [E0, U0] = job(), c = C, e = E(), o = L.num(e) + ' J'; if (at() === 0) {
        if (near(c, C0())) { M.made = +C0().toPrecision(3); lab.save(); lab.note(uF(c) + ' at ' + kV(U0) + ' stores ' + o + '.', 'ok'); lab.hit('cap'); return show(); }
        const p = Math.round(Math.log10(c / C0())); return lab.note('With ' + uF(c) + ' it stores ' + o + ', not ' + E0 + ' J. ' + (near(c, C0() / 2) ? 'You left out the 2. From \u00bd*CV*^{2} follows *C* = 2 \u00d7 energy / *V*^{2}.' : near(c, C0() / 4) ? 'The \u00bd goes to the other side as a 2, not as a \u00bd: *C* = 2 \u00d7 energy / *V*^{2}.' : p && near(c, C0() * 10 ** p) ? 'The digits are right, but the power of ten is off. Use volts, and change F to \u00b5F at the end.' : near(c, 2 * E0 / U0) || near(c, 2 * E0 / U0 / 1000) ? 'Square the voltage: *C* = 2 \u00d7 energy / *V*^{2}.' : 'Turn \u00bd*CV*^{2} around: *C* = 2 \u00d7 energy / *V*^{2}, with volts.'), 'no');
      }
      if (at() === 3) { if (near(goal, U0 / 2)) { lab.note(kV(goal) + ' stores ' + o + '.', 'ok'); lab.hit('small'); return show(); } return lab.note('At ' + kV(goal) + ' it stores ' + o + '. It should be ' + L.num(E0 / 4) + ' J. ' + (near(goal, U0 / 4) ? 'A quarter of the voltage gives only a sixteenth of the energy. The voltage is squared.' : near(goal, U0 * .75) ? 'You took a quarter away. The energy should <b>be</b> a quarter.' : 'The energy goes with the square of the voltage. Which number, multiplied by itself, makes a quarter?'), 'no'); }
      lab.note('Ready: ' + kV(V) + ', ' + o + '.', 'ok');
    };
    const count = () => { const y = v().Q, q = C0() * job()[1]; if (!y) return lab.note('Work it out first and type your number.', 'no'); if (near(y, q)) { lab.note(uF(C0()) + ' \u00d7 ' + kV(job()[1]) + ' = ' + L.num(q) + ' mC.', 'ok'); lab.hit('charge'); return show(); } lab.note(near(y, q / 2) ? 'The \u00bd belongs to the energy. For the charge, take *Q* = *CV*.' : y > 998 || y < .5 ? 'Check the unit. The answer has to be in mC: 0.150 C is 150 mC.' : near(y, C0() / job()[1]) ? 'You divided. Every volt brings some charge, so multiply.' : near(y, 2 * job()[0]) || near(y, job()[0]) ? 'That looks like the energy. For the charge, take *Q* = *CV*.' : 'That does not fit. *Q* = *CV*. \u00b5F times kV gives mC.', 'no'); };
    const shock = () => {
      if (run || V < .1) return lab.note(run ? 'It is still charging.' : 'The capacitor is empty. Charge it first.', 'no'); if (away < .95) return lab.note('Somebody still touches the dummy. With a real device, a part of the current could go through them, too. Everybody has to stand back first.', 'no');
      pulse = { V, C, e: E(), t: 0 }; V = 0; glow = 1; hit = clock; said = true; lab.note(L.num(pulse.e) + ' J in a few thousandths of a second.', 'ok');
    };
    const geo = (w, h) => { const sm = w < 600, low = h < 330, mh = sm ? (low ? 70 : 92) : h * .4, x = sm ? 0 : w * .45; return { sm, mon: sm ? [6, 6, w - 12, mh] : [x + 8, 12, w - x - 22, mh], dum: sm ? [0, mh + 10, w * .5, h - mh - 10] : [0, 0, x, h], dev: sm ? [w * .5 + 4, mh + 14, w * .5 - 10, h - mh - 20] : [x + 8, mh + 24, w - x - 22, h - mh - 36] }; };
    return {
      controls: [
        { k: 'C', name: 'Your capacitor', min: 0, max: 999, step: .1, jump: 1, def: 0, unit: '\u00b5F', dec: 1, typed: true },
        { k: 'Q', name: 'Your result: the charge', min: 0, max: 999, step: .1, jump: 1, def: 0, unit: 'mC', dec: 1, typed: true },
        { k: 'U', name: 'Your voltage', min: 0, max: 5, step: .01, jump: .05, def: 0, unit: 'kV', dec: 2, typed: true },
        { k: 'go', type: 'button', name: 'Charge', main: true, press() { const j = at(); if (run) return; if (j === 1) return count(); if (j === 0) return v().C > 998 ? lab.note('This number is too large for the field. The answer has to be in \u00b5F, and it has at most three digits before the point.', 'no') : v().C ? charge(v().C, job()[1]) : lab.note('Work out the capacitor first and type it in, in \u00b5F. One F is a million \u00b5F, so 0.000020 F is 20.0\u00a0\u00b5F.', 'no'); if (j === 2) return charge(C0(), job()[1]); return v().U > 4.99 ? lab.note('Type the voltage in kV: 1,000 V is 1.00 kV.', 'no') : v().U ? charge(C0(), v().U) : lab.note('Work out the voltage first and type it in.', 'no'); } },
        { k: 'back', type: 'button', name: 'Everybody stand back', press() { to = 1; lab.note('Everybody has let go and stands back.', 'ok'); } },
        { k: 'shock', type: 'button', name: 'Shock', press: shock }],
      start() { if (at() > 0) { C = C0(); if (at() < 3) V = goal = job()[1]; } show(); },
      meters: [{ name: 'Voltage', val: () => kV(V) }, { name: 'Stored energy', val: () => (V < .01 ? '0' : L.num(E())) + ' J' }],
      tasks: [
        { id: 'cap', get ask() { return 'Your trainer has to give <b>' + job()[0] + ' J</b>. It can charge its capacitor to <b>' + kV(job()[1]) + '</b>. Which capacitance does it need? Work it out on paper, type it in, and charge.'; }, hint: 'energy = \u00bd*CV*^{2}. Solve it for *C*: twice the energy, divided by the square of the voltage. Use volts. One F is a million \u00b5F.', say: () => 'It needs ' + uF(C0()) + '. The capacitor is charged and holds ' + job()[0] + ' J.' },
        { id: 'charge', ask: 'All of the charge will flow from one pad to the other, through the chest of the dummy. How much is it, in mC?', hint: '*Q* = *CV*. If you multiply \u00b5F by kV, you get mC.', say: () => 'It is ' + L.num(C0() * job()[1]) + ' mC. That is not much: a small lamp on 12 V moves as much charge in less than a second. But here the voltage is more than a hundred times as high.' },
        { id: 'shock', ask: 'The line on the monitor is wild: this heart only trembles. Give the shock. But first make sure that nobody touches the dummy.', say: 'The chaos has ended, and a regular beat is back. The shock made all muscle fibers of the heart contract at once. After a short rest, the heart\u2019s own clock took over.' },
        { id: 'small', get ask() { return 'The dummy can also stand for a small child. Then the trainer gives only a quarter of the energy: ' + L.num(job()[0] / 4) + ' J. The capacitor is built in and stays the same. To what voltage must it be charged?'; }, hint: 'The energy goes with the square of the voltage. Which number, multiplied by itself, makes a quarter?', say: () => 'To ' + kV(job()[1] / 2) + ', half the voltage. Half the voltage gives a quarter of the energy.' }],
      height: w => w < 600 ? 390 : 410,
      describe: () => 'A training room. A dummy lies on a mat, with two pads on its chest. ' + (away > .9 ? 'The two helpers stand back.' : 'Two helpers touch it.') + ' The device is at ' + kV(V) + ' and holds ' + (V < .01 ? 0 : L.num(E())) + ' joules. ' + (hit != null && clock - hit > REST ? 'The line on the monitor shows a regular heartbeat.' : 'The line on the monitor is wild and irregular.'),
      tick(dt) {
        const calm = L.calm(); clock += dt; away = lim(away + (to - away > 0 ? 1 : -1) * dt * 1.6, Math.min(away, to), Math.max(away, to)); glow = Math.max(0, glow - dt * .9); if (pulse && pulse.t < 1) pulse.t = Math.min(1, pulse.t + dt / 1.2);
        if (run) { V = Math.min(goal, V + dt * goal / 2.4); if (V >= goal) full(); } if (hit != null && said && clock - hit > REST + 1.9) { said = false; if (at() === 2) { lab.hit('shock'); show(); } }
        return !calm || run || away !== to || glow > 0 || said || !!(pulse && pulse.t < 1);
      },
      draw(g, w, h) {
        if (w < 150) return; const { sm, mon, dum, dev } = geo(w, h), hot = U.hue(V / 4);
        /* the dummy on its mat, from above */
        const [dx, dy, dw, dh] = dum, S = Math.min((dh - 22) / 1.42, dw / (sm ? 1.32 : 1.55)), cx = dx + dw / 2, top = dy + (dh - S * 1.42) / 2 + S * .36, X = a => cx + a * S * .56, Y = b => top + b * S; D.box(g, cx - S * .56, dy + 6, S * 1.12, dh - 12, 12, D.fade(g, 0, dy, 0, dy + dh, ['#1b3a44', '#12262f']), '#2f5a66', 1.4);
        const skin = D.fade(g, X(-.6), 0, X(.6), 0, ['#77839f', '#c9d2e6', '#8791ad']); g.beginPath(); g.ellipse(cx, Y(-.17), S * .115, S * .15, 0, 0, TAU); g.fillStyle = skin; g.fill(); g.strokeStyle = '#eef2fb'; g.lineWidth = 1; g.stroke(); D.path(g, [[cx, Y(-.27)], [cx, Y(-.1)]], 'rgba(60,70,95,.35)', 1.2); U.torso(g, X, Y); g.fillStyle = skin; g.fill(); g.strokeStyle = '#eef2fb'; g.lineWidth = 1.4; g.stroke(); D.path(g, [[X(-.45), Y(.86)], [X(0), Y(.9)], [X(.45), Y(.86)]], 'rgba(60,70,95,.5)', 1.4); D.text(g, 'training', cx, Y(.68), { a: 'center', s: sm ? 12.5 : 14, b: 700, c: '#26304a' }); D.text(g, 'dummy', cx, Y(.68) + (sm ? 14 : 16), { a: 'center', s: sm ? 12.5 : 14, b: 700, c: '#26304a' });
        /* the two pads with their wires: one below the right collarbone, one on the left side of the chest */
        const P = [[-.26, .29, -.25], [.34, .52, .22]], jack = sm ? [dev[0] + 4, dev[1] + dev[3] * .3] : [dev[0] + 6, dev[1] + 30]; P.forEach(([a, b], i) => { g.beginPath(); g.moveTo(X(a), Y(b)); g.bezierCurveTo(X(a) + (i ? 30 : 10), Y(b) + (i ? 6 : -46), jack[0] - 40, jack[1] + i * 10 - 14, jack[0], jack[1] + i * 10); g.strokeStyle = i ? '#7fb2ff' : '#ff9a7a'; g.lineWidth = 2.4; g.stroke(); }); if (glow) U.light(g, () => { P.forEach(([a, b]) => D.glow(g, X(a), Y(b), S * .3, [255, 220, 140], .8 * glow)); D.glow(g, X(.04), Y(.4), S * .36, [255, 220, 140], .5 * glow); });
        P.forEach(([a, b, t]) => { g.save(); g.translate(X(a), Y(b)); g.rotate(t); const q = S * .085; D.box(g, -q, -q * 1.35, q * 2, q * 2.7, q * .5, '#f4f6fc', '#4c5a7c', 1.6); g.beginPath(); [[.12, -.8], [-.42, .12], [-.04, .12], [-.14, .8], [.42, -.16], [.02, -.16]].forEach((p, i) => i ? g.lineTo(p[0] * q, p[1] * q) : g.moveTo(p[0] * q, p[1] * q)); g.closePath(); g.fillStyle = '#e0762a'; g.fill(); g.restore(); });
        const s = S * (sm ? .36 : .34), go = away * away * (3 - 2 * away), mix = (a, b) => a + (b - a) * go, arms = (1 - go) * (sm ? .62 : .95); helper(g, mix(X(-.72) - s * (sm ? .2 : .5), dx + s * .32), mix(Y(.52), Y(.96)), -.45 * go, s, arms, '#3f8fd6'); helper(g, mix(X(.72) + s * (sm ? .2 : .5), dx + dw - s * (sm ? .26 : .32)), mix(Y(.3), Y(.96)), Math.PI + .45 * go, s, arms, '#4fae7c');
        /* the monitor */
        const [mx, my, mw, mh] = mon; D.box(g, mx, my, mw, mh, 8, '#05110d', '#4d6a62', 2); g.save(); g.beginPath(); g.rect(mx + 3, my + 3, mw - 6, mh - 6); g.clip(); for (let i = 1; i < 12; i++) D.line(g, mx + mw * i / 12, my, mx + mw * i / 12, my + mh, 'rgba(90,170,150,.13)', 1); for (let i = 1; i < 5; i++) D.line(g, mx, my + mh * i / 5, mx + mw, my + mh * i / 5, 'rgba(90,170,150,.13)', 1);
        const span = sm ? 3.2 : 4.4, y0 = my + mh * .68, H = mh * .48, f = t => { if (hit == null || t < hit) return chaos(t) * .7; const q = t - hit; return q < REST ? .5 * Math.exp(-q * 14) * Math.sin(q * 30) : beat(q - REST); }, q = []; for (let i = 0; i <= 260; i++) { const t = clock - span + span * i / 260; q.push([mx + 6 + (mw - 12) * i / 260, y0 - H * f(t) - (hit == null || t < hit ? H * .28 : 0)]); } D.path(g, q, '#8ff5c8', 2); const e = q[260]; U.light(g, () => D.glow(g, e[0], e[1], 12, [143, 245, 200], .8)); g.restore(); const ok = hit != null && clock - hit > REST + .4; D.text(g, 'heart of the dummy', mx + 10, my + 14, { s: 13, c: '#a9d8c9', halo: '#05110d' }); D.text(g, ok ? '67 per minute' : hit != null ? 'pause' : 'chaos: no pulse', mx + mw - 10, my + 14, { a: 'right', s: 13.5, b: 700, c: ok ? '#8ff5c8' : '#ffb08a', halo: '#05110d' });
        /* the device: its capacitor on the left, the curve of the shock on the right */
        const [ax, ay, aw, ah] = dev, cw = sm ? 52 : 74, ch = ah - (sm ? 60 : 52), kx = ax + (sm ? 14 : 34), ky = ay + 12, u = lim(V / 5, 0, 1); D.box(g, ax, ay, aw, ah, 10, D.fade(g, 0, ay, 0, ay + ah, ['#232a42', '#141828']), '#525c80', 1.6); if (u > .02) U.light(g, () => D.glow(g, kx + cw / 2, ky + ch * (1 - u / 2), cw, hot, .5 * u)); D.box(g, kx, ky, cw, ch, 8, D.fade(g, kx, 0, kx + cw, 0, ['#10131f', '#2c3350', '#12151f']), '#8f97b8', 1.5); if (u > .004) { const fh = (ch - 10) * u; D.box(g, kx + 5, ky + ch - 5 - fh, cw - 10, fh, 4, D.fade(g, 0, ky, 0, ky + ch, [U.css(U.hue(1), .95), U.css(U.hue(.6), .9), U.css(U.hue(.2), .7)])); }
        D.text(g, C ? uF(C) : '? \u00b5F', kx + cw / 2, ky + ch * .5, { a: 'center', s: sm ? 13 : 15, b: 700, c: '#fff', halo: '#0b0d16' }); const ly = ky + ch + (sm ? 15 : 20); D.text(g, kV(V), sm ? ax + 10 : kx + cw / 2, ly, { a: sm ? 'left' : 'center', s: sm ? 15 : 16, b: 800, f: D.HEAD, c: '#ffd884' }); D.text(g, (V < .01 ? '0' : L.num(E())) + ' J', sm ? ax + 10 : kx + cw + 22, sm ? ly + 18 : ly, { s: sm ? 15 : 16, b: 800, f: D.HEAD, c: '#fff' });
        const gx = kx + cw + (sm ? 24 : 46), gw = ax + aw - gx - (sm ? 9 : 20), gy = ky + (sm ? 20 : 22), gh = ch - (sm ? 32 : 40); if (gw > 40) {
          D.line(g, gx, gy, gx, gy + gh, '#7d86a8', 1.4); D.line(g, gx, gy + gh, gx + gw, gy + gh, '#7d86a8', 1.4); D.text(g, sm ? 'shock' : 'voltage during the shock', gx - (sm ? 2 : 8), gy - 13, { s: 12.5, c: '#b9bed6' }); if (pulse) { const tau = OHM * pulse.C / 1000, end = [10, 20, 50].find(a => a > 4.4 * tau) || 50, p = []; for (let i = 0; i <= 80 * pulse.t; i++) p.push([gx + gw * i / 80, gy + gh * (1 - .94 * Math.exp(-end * i / 80 / tau))]); if (p.length > 1) { g.beginPath(); g.moveTo(gx, gy + gh); p.forEach(a => g.lineTo(...a)); g.lineTo(p[p.length - 1][0], gy + gh); g.closePath(); g.fillStyle = 'rgba(255,200,87,.22)'; g.fill(); D.path(g, p, '#ffc857', 2.6); } D.text(g, kV(pulse.V), gx + 8, gy + 5, { s: 12.5, b: 700, c: '#ffd884', halo: '#141828' }); D.text(g, end + ' ms', gx + gw, gy + gh + 13, { a: 'right', s: 12.5, c: '#b9bed6' }); D.text(g, '0', gx, gy + gh + 13, { a: 'center', s: 12.5, c: '#b9bed6' }); } else D.text(g, sm ? 'not yet' : 'no shock yet', gx + gw / 2, gy + gh / 2, { a: 'center', s: 13, c: '#7d86a8' });
        }

      }
    };
  };

  /* ---------- 2: the touch screen ----------
     Thin wires cross in two layers of the glass. Each crossing is a small capacitor. A finger takes a part of the field away, so its capacitance drops, by 10% right under the finger and less farther away. Places are counted in crossings. */
  const NX = 6, NY = 4, drop = (p, i, j) => 10 * Math.exp(-((p[0] - i) ** 2 + (p[1] - j) ** 2) / .72);
  L.sims.touch = lab => {
    const T = lab.memo.t, v = () => lab.v, r = L.rng(Math.floor(lab.rnd() * 1e6) + 3), stage = () => ['on', 'half', 'any'].findIndex(q => !T[q]); let p = [3, 1], open = 0, was = null, wait = 0, held = false, moved = false, busy = 0; const snap = a => +(Math.round(a / .05) * .05).toFixed(2);
    const next = () => { const s = stage(), a = 1 + Math.floor(r() * (NX - 2)), b = 1 + Math.floor(r() * (NY - 2)); p = s === 0 ? [a, b] : s === 1 ? (r() < .5 ? [Math.min(a, NX - 3) + .5, b] : [a, 1.5]) : [1 + .25 * (1 + Math.floor(r() * 3)) + Math.floor(r() * (NX - 3)), 1 + (r() < .5 ? .25 : .75)]; open = 0; };
    const check = () => {
      if (open) return; const d = Math.hypot(v().x - p[0], v().y - p[1]), s = stage(); if (d < .2) { open = 1; wait = 1.6; was = null; lab.note('There it is.', 'ok'); if (s >= 0) lab.hit(['on', 'half', 'any'][s]); return; }
      const near = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) near.push([drop(p, i, j), i, j]); near.sort((a, b) => b[0] - a[0]); was = [v().x, v().y]; lab.note(d > 1.1 ? 'There is no finger here. Where are the largest numbers?' : Math.hypot(v().x - near[0][1], v().y - near[0][2]) < .15 ? 'This crossing has the largest number. But its neighbors on one side have large numbers, too. So the finger lies somewhere between them.' : 'Close. Compare the numbers on both sides. The finger is nearer to the larger ones.', 'no');
    };
    const geo = (w, h) => { const sm = w < 600, s = Math.min((w - (sm ? 40 : 110)) / (NX - 1 + .9), (h - 54) / (NY - 1 + .75)); return { sm, s, X: i => w / 2 + (i - (NX - 1) / 2) * s, Y: j => h / 2 - 8 + (j - (NY - 1) / 2) * s }; };
    return {
      controls: [
        { k: 'x', name: 'Ring, left and right', min: 0, max: NX - 1, step: .05, jump: .05, def: 0, show: a => L.fix(a, 2) },
        { k: 'y', name: 'Ring, up and down', min: 0, max: NY - 1, step: .05, jump: .05, def: 0, show: a => L.fix(a, 2) },
        { k: 'go', type: 'button', name: 'The finger is here', main: true, press: check }],
      /* a tap on the glass moves the ring there */
      start() { next(); lab.view.cv.addEventListener('click', e => { if (open || Date.now() - busy < 400) return; const r = lab.view.cv.getBoundingClientRect(), { w, h } = lab.view, z = geo(w, h); lab.set('x', snap(lim(((e.clientX - r.left) * w / r.width - z.X(0)) / z.s, 0, NX - 1)), true); lab.set('y', snap(lim(((e.clientY - r.top) * h / r.height - z.Y(0)) / z.s, 0, NY - 1)), true); }); },
      change(k, hand) { if (hand) moved = true; },
      tasks: [
        { id: 'on', ask: 'A finger touches the glass, but the screen shows you only its numbers. Put the ring where the finger is.', hint: 'Look for the largest number.', say: 'The largest number is right under the finger. The four numbers next to it are equal, so it is exactly on this crossing.' },
        { id: 'half', ask: 'Another finger. Where is it now?', hint: 'Two crossings have the same large number. Where must the finger be, so that it is equally close to both?', say: 'It is exactly between two crossings. That is why both have the same number.' },
        { id: 'any', ask: 'The last one lies anywhere. Compare the numbers and put the ring there.', hint: 'Look at the four largest numbers. The finger lies among them, closer to the larger ones.', say: 'You did what the chip of a phone does more than 60 times in a second. That is how it knows your finger to a fraction of a millimeter.' }],
      height: w => w < 600 ? 300 : 360,
      describe: () => { const l = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = drop(p, i, j); if (a > .95) l.push('column ' + (i + 1) + ', row ' + (j + 1) + ': ' + L.fix(a, 1)); } return 'A piece of glass with 6 columns and 4 rows of crossing wires. The capacitance has dropped, in percent, at ' + l.join('; ') + '. The ring is at column ' + L.fix(v().x + 1, 2) + ', row ' + L.fix(v().y + 1, 2) + '.'; },
      tick(dt) { if (open && wait) { wait -= dt; if (wait <= 0) { wait = 0; if (stage() >= 0) { next(); lab.note(''); } } } return wait > 0 || held; },
      grab: (x, y, w, h, reach) => { const z = geo(w, h), a = z.X(v().x) - x, b = z.Y(v().y) - y; return Math.hypot(a, b) < 20 + reach * .8 ? { dx: a, dy: b } : null; },
      drag(q, x, y, w, h) { busy = Date.now(); if (open) return; held = moved = true; const z = geo(w, h); lab.set('x', snap(lim((x + q.dx - z.X(0)) / z.s, 0, NX - 1)), true); lab.set('y', snap(lim((y + q.dy - z.Y(0)) / z.s, 0, NY - 1)), true); }, drop() { held = false; busy = Date.now(); },
      draw(g, w, h) {
        if (w < 150) return; const { sm, s, X, Y } = geo(w, h), x0 = X(0) - s * .45, x1 = X(NX - 1) + s * .45, y0 = Y(0) - s * .38, y1 = Y(NY - 1) + s * .38; D.box(g, x0 - 9, y0 - 9, x1 - x0 + 18, y1 - y0 + 18, 16, '#0a0c14', '#565e7e', 2); D.box(g, x0, y0, x1 - x0, y1 - y0, 9, D.fade(g, x0, y0, x1, y1, ['#16213c', '#0d1426', '#131c34'])); for (let i = 0; i < NX; i++) D.line(g, X(i), y0, X(i), y1, 'rgba(150,175,235,.3)', 1.6); for (let j = 0; j < NY; j++) D.line(g, x0, Y(j), x1, Y(j), 'rgba(150,175,235,.3)', 1.6);
        if (open) { const f = g.createRadialGradient(X(p[0]), Y(p[1]), 2, X(p[0]), Y(p[1]), s * .62); f.addColorStop(0, 'rgba(255,205,170,.85)'); f.addColorStop(.75, 'rgba(230,160,120,.5)'); f.addColorStop(1, 'rgba(230,160,120,0)'); g.beginPath(); g.ellipse(X(p[0]), Y(p[1]), s * .52, s * .6, 0, 0, TAU); g.fillStyle = f; g.fill(); }
        for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = drop(p, i, j), q = a / 10, b = s * .12 + s * .1 * q; if (q > .04) U.light(g, () => D.glow(g, X(i), Y(j), s * .62 * q ** .5, [255, 180, 90], .62 * q)); D.box(g, X(i) - b, Y(j) - b, 2 * b, 2 * b, 3, U.css(U.hue(q).map(c => Math.round(c * (.4 + .6 * q)))), 'rgba(255,255,255,.35)', 1); if (a >= .05) D.text(g, L.fix(a, 1), X(i) + s * .13, Y(j) - s * .3, { s: sm ? 12.5 : 14.5, b: a > 3 ? 800 : 600, c: a > 3 ? '#ffe2a8' : '#aab3cf', halo: '#0d1426' }); }
        if (was) D.ring(g, X(was[0]), Y(was[1]), 13, 'rgba(255,122,128,.8)', 1.6, [4, 4]); const rx = X(v().x), ry = Y(v().y); D.ring(g, rx, ry, 17, '#05060c', 5); D.ring(g, rx, ry, 17, open ? D.c.mint : '#fff', 2.6); D.line(g, rx - 6, ry, rx + 6, ry, '#fff', 1.6); D.line(g, rx, ry - 6, rx, ry + 6, '#fff', 1.6); if (!moved) D.handle(g, rx + 30, ry + 26, 'xy'); D.text(g, 'numbers: how many percent the capacitance has dropped', w / 2, h - 12, { a: 'center', s: 12.5, c: '#b9bed6', max: w - 12 });
      }
    };
  };

  L.stop({
    id: 'finale', title: 'Restart a heart', why: 'A few hundred joules in a few thousandths of a second can save a life. Work out what the device needs, and try it on a dummy.', min: 30, last: true,
    gist: 'Voltage is the height of charges, and a capacitor is a store that can empty itself in an instant. With these two ideas you can explain batteries, sparks, screens, nerves and a machine that saves lives.',
    blocks: [
      { t: 'lab', sim: 'defib', title: 'The trainer', intro: 'A <b>defibrillator</b> gives the heart an electric shock. In first-aid courses, people practice on a dummy, with a trainer that only pretends to give one. The trainer in this experiment does more: it charges a capacitor and sends the charge through two pads on the chest of the dummy. Every student gets different numbers.' },

      { t: 'text', title: 'What the shock does', body: [
        '<p>A healthy heart has its own clock. It makes all muscle fibers contract in the right order, about once a second. Sometimes this order gets lost. Then every fiber twitches at its own time, the heart only trembles, and no blood flows. Doctors call this fibrillation.</p>',
        '<p>The shock makes all fibers contract at the same moment. After that, they all rest for an instant. People say that the shock restarts the heart. What it really does is end the chaos, so that the heart\u2019s own clock has a chance to take over again. It does not always work, and it does not help a heart that stands completely still.</p>',
        '<p>Devices for everybody hang in schools, stations and stores. They are called AEDs, short for automated external defibrillators. They speak, they check the rhythm of the heart by themselves, and they give a shock only when it can help. The energy of the shock comes from a capacitor, just as in the trainer above.</p>'] },

      { t: 'lab', sim: 'touch', title: 'Where is the finger?', nav: 'The touch screen', intro: 'Two layers of thin wires cross in the glass of a phone. Every crossing is a small capacitor of about 1\u00a0pF. A finger conducts. It takes away a part of the field, and the capacitance drops a little.' },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is this chapter in five sentences.', items: [
        ['A battery gives energy to each coulomb of charge. That is its voltage.', 'stop 1'],
        ['Between two plates, this voltage makes a field: the voltage divided by the distance.', 'stop 2'],
        ['In this field every place has its own height, like on a map of mountains.', 'stop 3'],
        ['The two plates can keep this difference in height when the battery is gone: a capacitor.', 'stop 4'],
        ['When the capacitor empties itself, all of its energy comes out in an instant.', 'stop 6']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['hill', 'plates', 'map', 'store', 'pairs', 'flash']) },

      { t: 'tell', ask: 'A friend asks: \u201cThe device has a good battery. Why does it need a capacitor, too?\u201d Explain it.', model: 'The battery holds more than enough energy, but it cannot give it away fast enough. The shock needs about 200 joules within a few thousandths of a second, and it needs a high voltage. So the battery first charges a capacitor, and that takes some seconds. Then the capacitor gives back all of this energy at once.', points: ['The battery has enough energy, but it gives it away too slowly.', 'The capacitor collects the energy for some seconds.', 'Then it gives all of it back in a few thousandths of a second.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
