/* Stop 1. Rubbing a balloon on a sweater: electrons move over, nothing is made. OpenStax 18.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u10, F = L.frac, TAU = D.TAU, lim = U.lim;

  /* A knitted sweater on a hanger, in the box (x, y, w, h). Its right sleeve is the side that the balloon meets. */
  const shape = (g, x, y, w, h) => {
    const p = (a, b) => [x + a * w, y + b * h]; g.beginPath(); g.moveTo(...p(.37, .035)); g.quadraticCurveTo(...p(.5, .13), ...p(.63, .035)); g.lineTo(...p(.76, .085)); g.bezierCurveTo(...p(.88, .13), ...p(.96, .4), ...p(.985, .7)); g.lineTo(...p(.845, .735)); g.quadraticCurveTo(...p(.8, .5), ...p(.765, .36)); g.lineTo(...p(.765, .965)); g.quadraticCurveTo(...p(.5, 1.01), ...p(.235, .965));
    g.lineTo(...p(.235, .36)); g.quadraticCurveTo(...p(.2, .5), ...p(.155, .735)); g.lineTo(...p(.015, .7)); g.bezierCurveTo(...p(.04, .4), ...p(.12, .13), ...p(.24, .085)); g.closePath();
  };
  U.sweater = (g, x, y, w, h) => {
    D.path(g, [[x + w * .5, 8], [x + w * .5, y - h * .02], [x + w * .27, y + h * .085], [x + w * .73, y + h * .085], [x + w * .5, y - h * .02]], '#8b90a8', 2); g.save(); shape(g, x, y, w, h); g.fillStyle = D.fade(g, x, y, x + w, y + h * .5, ['#cdbd98', '#9b8b69', '#665940']); g.fill(); g.clip();
    /* the stitches: rows of small V, dark ones below light ones */
    const a = w / 34, b = a * .92; [['rgba(44,34,18,.46)', 1.2], ['rgba(255,243,216,.3)', 0]].forEach(([c, o]) => { g.beginPath(); for (let j = 0; j * b < h + b; j++) for (let i = 0; i * a < w + a; i++) { const u = x + i * a, v = y + j * b + o; g.moveTo(u - a * .42, v - b * .3); g.lineTo(u, v + b * .34); g.lineTo(u + a * .42, v - b * .3); } g.strokeStyle = c; g.lineWidth = Math.max(1, a * .2); g.stroke(); });
    /* ribs at the hem and at the cuffs, a shadow under the arms, light from the left */
    g.fillStyle = 'rgba(30,24,14,.4)'; g.fillRect(x, y + h * .9, w, h * .12); g.beginPath(); for (let i = 0; i < 60; i++) { g.moveTo(x + i * w / 60, y + h * .905); g.lineTo(x + i * w / 60, y + h); } g.strokeStyle = 'rgba(255,240,210,.22)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = D.fade(g, x + w * .18, 0, x + w * .3, 0, ['rgba(0,0,0,0)', 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)']); g.fillRect(x + w * .18, y + h * .33, w * .12, h); g.fillStyle = D.fade(g, x + w * .7, 0, x + w * .84, 0, ['rgba(0,0,0,0)', 'rgba(0,0,0,.36)', 'rgba(0,0,0,0)']); g.fillRect(x + w * .7, y + h * .33, w * .14, h); g.restore();
    shape(g, x, y, w, h); g.strokeStyle = 'rgba(255,240,214,.3)'; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.moveTo(x + w * .37, y + h * .035); g.quadraticCurveTo(x + w * .5, y + h * .13, x + w * .63, y + h * .035); g.strokeStyle = '#b8aa8e'; g.lineWidth = Math.max(3, w * .03); g.stroke();
  };

  /* One drawn sign stands for 100 billion electrons. The balloon has a mass of 2 g and hangs on 45 cm of thread, so its lean follows from Coulomb's law. */
  L.sims.balloon = lab => {
    const MAX = 22, Q = 1e11 * U.E0, M = .002, LONG = .45, back = z => 9.8 / LONG * z / Math.sqrt(Math.max(.03, 1 - (z / LONG) ** 2)), SECOND = 20, r = L.rng(4), SLOT = U.spread(MAX, .84);
    const P = [[.87, .3], [.9, .44], [.915, .58]]; for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) P.push([.302 + i * .132 + (r() - .5) * .05, .2 + j * .102 + (r() - .5) * .036]);
    /* n: extra electrons on the balloon. hx: where its hook is, in meters from the place where it just touches the wool. s: how far it leans away from its hook. The same with a 2 for the second balloon. */
    let n = 0, hx = .35, up = 0, s = 0, v = 0, s2 = 0, v2 = 0, m2 = 0, shown = 0, held = false, stay = false, rub = null, way = 0, fly = [], mine = false, f1 = 0, f2 = 0; const gone = P.map(() => false), have = [];
    const geo = (w, h) => { const sm = w < 600, W = Math.min(sm ? w * .45 : 240, (h - 34) / 1.24), H = W * 1.24, x = sm ? -W * .08 : 22, y = (h - H) / 2 + 8, R = sm ? Math.min(30, w * .084) : Math.min(46, h * .145), XA = x + W * .975 + R, X2 = w - R - (sm ? 14 : 84); return { sm, x, y, W, H, R, XA, X2, yb: h * .53, S: (X2 - 2 * R - 4 - XA) / .5 }; };
    const at = (z, h) => [z.XA + (hx + s) * z.S, z.yb + up * h], over = (z, x, y) => x < z.XA - z.R * .45 && y > z.y - z.R * .6 && y < z.y + z.H + z.R * .6;
    const take = (z, x, y) => { let b = -1, d = 1e9; P.forEach((p, i) => { if (gone[i]) return; const q = Math.hypot(z.x + p[0] * z.W - x, z.y + p[1] * z.H - y); if (q < d) { d = q; b = i; } }); if (b < 0) return; gone[b] = true; have.push(b); fly.push({ i: b, j: n, u: 0 }); n++; };
    const move = (z, x0, y0, x, y) => { if (!over(z, x, y)) return; way += Math.hypot(x - x0, y - y0); const need = z.W * .105 * (1 + 1.8 * (n / MAX) ** 2); while (way > need && n < MAX) { way -= need; take(z, x, y); } };
    const wipe = () => { have.forEach((i, j) => fly.push({ i, j, u: -j * .035, back: true })); have.length = 0; n = 0; m2 = 0; stay = false; lab.note('The damp cloth lets the electrons flow back. Everything is neutral again.'); };
    return {
      controls: [
        { k: 'x', name: 'Balloon to sweater', min: 0, max: 50, step: 1, jump: 5, def: 35, unit: 'cm', dec: 0 },
        { k: 'two', type: 'check', name: 'Second balloon, rubbed on another sweater', def: false },
        { k: 'rub', type: 'button', name: 'Rub', main: true, press() { if (!rub) { rub = { t: 0, x0: hx, u0: up }; held = false; stay = false; s = v = 0; lab.note(''); } } },
        { k: 'wipe', type: 'button', name: 'Wipe with a damp cloth', press: wipe }],
      change(k) { if (k === 'x' && !mine) { hx = lab.v.x / 100; up = 0; stay = false; rub = null; held = false; } else if (k === 'two') { m2 = lab.v.two ? SECOND : 0; s2 = v2 = 0; if (lab.v.two && hx > .5) hx = .5; lab.note(''); } },
      meters: [{ name: 'Balloon', val: () => U.sign(-n, 0) }, { name: 'Sweater', val: () => U.sign(n, 0) }, { name: 'Together', val: () => '0' }],
      tasks: [
        { id: 'rub', ask: 'Drag the balloon back and forth over the sweater until it has at least 10 extra minus charges.', count: () => Math.min(10, n) + ' of 10', when: () => n >= 10, hold: .3, say: 'Only minus charges moved, from the wool to the balloon. The plus charges stayed where they were.' },
        { id: 'sum', ask: 'Now look at the sweater. Keep rubbing until it reads +16 or more. What does the balloon read then?', when: () => n >= 16 && lab.memo.t.rub, hold: .3, say: 'It reads the same number with a minus sign. Each minus charge that the wool is missing is now on the balloon, so together they still have 0.' },
        { id: 'pull', ask: 'Hold the balloon about 20 cm from the sweater and let it go. What does the sweater do to it?', hint: 'It needs its extra charges. If you wiped them off, rub again.', when: () => !held && !rub && !lab.v.two && n >= 8 && hx > .03 && hx < .28 && s < -.018, hold: .6, say: 'It pulls the balloon toward itself. The sweater is positive now, the balloon is negative, and unlike charges attract.' },
        { id: 'push', ask: 'Hang up the second balloon. Bring yours close to it and let go.', hint: 'The switch for the second balloon is below the picture. Your own balloon has to be rubbed, too. If you have wiped them, rub yours again, and switch the second one off and on again.', when: () => lab.v.two && m2 > 0 && n >= 8 && !held && !rub && hx > .38 && s2 > .028 && s < -.015, hold: .7, say: 'They push each other away. Both are negative, and like charges repel.' },
        { id: 'none', ask: 'Leave the balloons where they are and wipe everything with a damp cloth. Do they still push?', hint: 'Both balloons have to hang close together when you press the button.', when: () => lab.v.two && !m2 && !n && !held && !rub && hx > .28 && !fly.length && Math.abs(s2) < .006 && Math.abs(s) < .006 && lab.memo.t.push, hold: .8, say: 'No push and no pull. All the charges inside are still there, but plus and minus are equal again. That is what neutral means.' }],
      height: w => w < 600 ? 340 : 390,
      describe: () => 'A wool sweater hangs on the left and a balloon on a thread to the right of it. The balloon has ' + n + ' extra minus signs, and the sweater is missing ' + n + '. One sign stands for 100 billion electrons.' + (lab.v.two ? ' A second balloon hangs on the right, ' + (m2 ? 'rubbed in the same way.' : 'and it is neutral.') : '') + (held || rub ? '' : s < -.015 ? ' Your balloon leans toward the left.' : ' Your balloon hangs straight down.'),
      tick(dt) {
        const z = geo(lab.view.w, lab.view.h), h = lab.view.h, Rm = z.R / z.S, X2 = (z.X2 - z.XA) / z.S;
        /* the button "Rub": the balloon goes to the wool, back and forth, and home again */
        if (rub) { const a = at(z, h); rub.t += dt; const T = rub.t, c = (z.x + z.W * .56 - z.XA) / z.S, e = u => u * u * (3 - 2 * u), k = e(lim(T / .4, 0, 1)) * (1 - e(lim((T - 1.15) / .45, 0, 1))), q = lim(T - .4, 0, .75) * TAU / .75; hx = rub.x0 + (c - rub.x0) * k + Math.sin(q) * k * z.W * .24 / z.S; up = k * (-.02 + .1 * Math.sin(q * .5)); move(z, ...a, ...at(z, h)); if (T > 1.6) { hx = rub.x0; up = 0; rub = null; } }
        fly = fly.filter(f => { f.u += dt * 2.6; if (f.u < 1) return true; if (f.back) gone[f.i] = false; return false; }); shown += lim((m2 ? 1 : 0) - shown, -dt * 3, dt * 3);
        /* the forces between the charges, and two pendulums that follow them */
        const q1 = n * Q, q2 = m2 * Q; let busy = false; for (let i = 0, k = Math.max(1, Math.ceil(dt / .008)); i < k; i++) {
          const d = dt / k, x = hx + s, d0 = Math.max(0, x) + Rm + .12, d2 = Math.max(Rm, X2 + s2 - x), p = lab.v.two ? U.K * q1 * q2 / (d2 * d2) : 0; f1 = -U.K * q1 * q1 / (d0 * d0) - p; f2 = lab.v.two ? p - U.K * q1 * q2 / (X2 + s2 + Rm + .12) ** 2 : 0;
          if (!held && !rub && hx >= 0) { const a = -back(s) + f1 / M - 2.4 * v; v += a * d; s += v * d; if (hx + s < 0) { s = -hx; v = 0; } if (Math.abs(a) > .03 && hx + s > 0) busy = true; } else { s = v = 0; }
          if (lab.v.two) { const a = -back(s2) + f2 / M - 2.4 * v2; v2 += a * d; s2 += v2 * d; if (Math.abs(a) > .03) busy = true; const gap = X2 + s2 - hx - s - 2 * Rm; if (gap < 0) { if (held || rub) s2 -= gap; else { s2 -= gap / 2; s += gap / 2; } v = Math.min(v, 0); v2 = Math.max(v2, 0); } s2 = Math.min(s2, (lab.view.w - z.R * 1.03 - z.X2) / z.S); }
        }
        if (!held && !rub && up && !stay) { up *= Math.exp(-dt * 5); if (Math.abs(up) < .002) up = 0; busy = true; }
        return busy || held || !!rub || fly.length > 0 || Math.abs(v) + Math.abs(v2) > .003 || (shown > 0 && shown < 1);
      },
      grab: (x, y, w, h, reach) => { if (rub) return null; const z = geo(w, h), [a, b] = at(z, h), k = reach / 2; return ((x - a) / (z.R + k)) ** 2 + ((y - b) / (z.R * 1.17 + k)) ** 2 < 1 ? { dx: a - x, dy: b - y } : null; },
      drag(q, x, y, w, h) {
        const z = geo(w, h), a = at(z, h), nx = lim(x + q.dx, z.x + z.R * .7, lab.v.two ? Math.min(w - 3.1 * z.R, z.XA + .5 * z.S + z.R * .6) : w - z.R * 1.1), ny = lim(y + q.dy, z.R * 1.45, h - z.R * 1.25); held = true; stay = false; s = v = 0; hx = (nx - z.XA) / z.S; up = (ny - z.yb) / h; move(z, ...a, nx, ny);
        mine = true; lab.set('x', Math.round(lim(hx * 100, 0, 50)), true); mine = false;
      },
      drop() { held = false; if (hx < -.01) stay = n > 3; else if (hx > .5) hx = .5; },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, R } = z, rs = sm ? 3.9 : Math.min(6.2, R * .135), [bx, by] = at(z, h), b2 = z.X2 + s2 * z.S; g.globalCompositeOperation = 'lighter'; D.glow(g, z.x + z.W * .5, z.y + z.H * .45, z.W * 1.3, [128, 112, 86], .26); g.globalCompositeOperation = 'source-over';
        U.rail(g, w); U.sweater(g, z.x, z.y, z.W, z.H);
        P.forEach((p, i) => { const x = z.x + p[0] * z.W, y = z.y + p[1] * z.H; if (gone[i]) U.sig(g, x - rs, y, rs * 1.12, 1, 1, .9); else { U.sig(g, x - rs * 1.02, y, rs, 1, .5); U.sig(g, x + rs * 1.02, y, rs, -1, .5); } });
        if (lab.v.two) U.hang(g, z.X2, b2, z.yb, R, { c: [236, 176, 74], list: U.spread(SECOND, .84), a: shown, rs });
        const away = new Set(fly.filter(f => !f.back).map(f => f.j)); U.hang(g, z.XA + hx * z.S, bx, by, R, { c: [58, 196, 160], list: SLOT.slice(0, n).filter((_, j) => !away.has(j)), rs });
        fly.forEach(f => { const u = lim(f.u, 0, 1), e = f.back ? 1 - u : u, q = e * e * (3 - 2 * e), p = P[f.i], x0 = z.x + p[0] * z.W + rs, y0 = z.y + p[1] * z.H, x1 = bx + SLOT[f.j][0] * R, y1 = by + SLOT[f.j][1] * R; U.sig(g, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 16, rs * 1.25, -1, 1, 1); });
        /* the electric force on each balloon: longer means stronger */
        const arrow = (x, y, f) => U.pull(g, x, y + R * 1.17 + 15, Math.sign(f) * lim(Math.abs(f) / (M * 9.8) * 150, 0, sm ? 62 : 110), 'force', w);
        if (!held && !rub && hx + s > .004 && hx >= 0) arrow(bx, by, f1); if (lab.v.two) arrow(b2, z.yb, f2);
        D.text(g, 'one sign stands for 100 billion charges', w - 10, h - 13, { a: 'right', s: 12.5, c: '#9a9eb5', halo: '#000' });
      }
    };
  };

  L.stop({
    id: 'rub', n: 1, title: 'What rubbing really does', why: 'A rubbed balloon sticks to your sweater. Where does its charge come from?', secs: ['18.1'], min: 20,
    gist: 'Charge is not made, it moves. Rubbing takes electrons from one thing and leaves them on the other. Like charges repel, and unlike charges attract.',
    blocks: [
      { t: 'recall', from: 'From unit 9', q: { ask: 'You stand 2 m in front of a flat mirror. Where is your image?', a: 1, options: [['On the surface of the mirror', 'It looks that way at first. But your eyes have to focus on something farther away than the glass.'], ['2 m behind the mirror', 'Right. The image is as far behind the mirror as you are in front of it.'], ['4 m behind the mirror', 'That is how far the image is from you. How far is it from the mirror?']] } },

      { t: 'guess', ask: 'You rub a balloon on a wool sweater. The balloon becomes negative. What is the sweater now?', a: 2, options: [
        { t: 'Neutral: it has no extra charge', say: 'The sweater does not stay neutral. The extra electrons on the balloon came from the wool. The wool is now missing them, so it is positive.' },
        { t: 'Negative, like the balloon', say: 'Then both would have too many electrons, and these would have to come from nowhere. They came from the wool. The wool is now missing them, so it is positive.' },
        { t: 'Positive', say: 'Yes. The extra electrons on the balloon came from the wool. The wool is now missing them, so it is positive.' }] },

      { t: 'lab', sim: 'balloon', title: 'Rub a balloon', intro: 'Wool and rubber are full of charges, as many plus as minus. Drag the balloon back and forth over the sweater, and watch which ones move.' },

      { t: 'text', title: 'Charge moves, it is not made', verdict: true, body: [
        '<p>Everything is made of atoms. The <b>protons</b> in the middle of an atom are positive, and they stay where they are. The <b>electrons</b> around them are negative, and some of them can move to another thing.</p><p>That is all that rubbing does. One thing gets electrons and becomes negative. The other one is missing them and becomes positive. If you add both charges, the sum has not changed. This rule is called <b>conservation of charge</b>.</p>',
        '<div class="eq">*q* = *Ne* <small>The charge of *N* extra or missing electrons. *e* = 1.60 \u00d7 10^{\u221219} C is the size of the charge of one electron or one proton. C stands for coulomb, the unit of charge.</small></div>',
        '<p>Which of the two gets the electrons depends on the materials. Rubber and plastic take them from wool. Glass loses them to silk, so it becomes positive.</p><p>One thing is still strange. A rubbed balloon also sticks to a wall that nobody has rubbed. That is the question of stop 2.</p>'] },

      { t: 'sort', title: 'Pull or push?', ask: 'Two things come close to each other. What does the electric force do?', cats: ['It pulls', 'It pushes', 'No force'], miss: 'Not that one. Which sign does each of the two have?', items: [
        ['A rubbed balloon and the sweater it was rubbed on', 0, 'One has the electrons that the other one is missing. Unlike charges attract.'],
        ['Two protons in the middle of an atom', 1, 'Both are positive. They stay together only because another force, a much stronger one, holds them.'],
        ['A glass rod rubbed with silk, and a plastic rod rubbed with wool', 0, 'The glass is positive and the plastic is negative.'],
        ['Two balloons that nobody has rubbed', 2, 'Each of them has as many plus as minus charges, so from outside nothing shows.'],
        ['Two of your hairs after you pull off a wool hat', 1, 'Both have the same kind of charge. So they push each other away and stand up.']] },

      { t: 'example', title: 'How many electrons is that?', ask: 'You comb dry hair with a plastic comb. Now the comb has a charge of \u221224.0 nC. How many extra electrons are on it?', steps: [
        ['Change the unit first. The n means nano, a billionth, or 10^{\u22129}. In other problems you will meet \u00b5, micro, a millionth, or 10^{\u22126}.', '24.0 nC = 24.0 \u00d7 10^{\u22129} C = 2.40 \u00d7 10^{\u22128} C'],
        ['Each electron brings 1.60 \u00d7 10^{\u221219} C. How many times does that fit into the whole charge? Divide.', '*N* = ' + F('*q*', '*e*') + ' = ' + F('2.40 \u00d7 10^{\u22128} C', '1.60 \u00d7 10^{\u221219} C') + ' = 1.50 \u00d7 10^{11}'],
        ['That is 150 billion. It sounds like a lot. But for each new electron, the comb already had more than ten trillion old ones.', '']] },

      { t: 'faded', ask: 'You walk over a carpet in socks. Your body takes 5.00 \u00d7 10^{11} electrons from the carpet.', lines: [
        { line: 'The size of your charge, in coulombs:', ans: 8e-8, unit: 'C', sci: true, traps: [[5e11 / 1.6e-19, 'You divided. Every electron brings 1.60 \u00d7 10^{\u221219} C, so multiply.'], [1.6e-19, 'That is the charge of only one electron.']], hint: 'Multiply the number of electrons by the charge of one electron.', steps: ['*q* = 5.00 \u00d7 10^{11} \u00d7 1.60 \u00d7 10^{\u221219} C = 8.00 \u00d7 10^{\u22128} C'] },
        { line: 'The same in nanocoulombs, now with its sign:', ans: -80, unit: 'nC', traps: [[80, 'The size is right. But which sign do electrons have?'], [-.08, 'That is in \u00b5C, millionths. One nC is a billionth of a coulomb.']], hint: '1 nC is 10^{\u22129} C. And which sign do electrons have?', steps: ['8.00 \u00d7 10^{\u22128} C = 80.0 \u00d7 10^{\u22129} C = 80.0 nC', 'Extra electrons make it negative: \u221280.0 nC'] },
        { line: 'The charge of the carpet, if both of you were neutral before:', ans: 80, unit: 'nC', traps: [[-80, 'That is your own charge. The carpet is missing these electrons.'], [0, 'The sum is zero. The carpet alone is missing the electrons that you took.']], hint: 'The two charges have to add up to zero, as before.', steps: ['before: 0', 'after: \u221280.0 nC + *q* = 0, so *q* = +80.0 nC'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const [what, sg] = r.pick([['A balloon', -1], ['A plastic ruler', -1], ['A comb', -1], ['A glass rod', 1], ['A wool sock', 1], ['A piece of fur', 1]]), mic = r() < .35, x = mic ? r.step(.11, .3, .01) : r.step(1.5, 60, .5), q = x * (mic ? 1e-6 : 1e-9), n = q / U.E0, u = mic ? '\u00b5C' : 'nC', p = mic ? '10^{\u22126}' : '10^{\u22129}', s = mic ? L.fix(x, 2) : L.fix(x, 1);
          return { ask: what + ' has a charge of ' + (sg > 0 ? '+' : '\u2212') + s + ' ' + u + '. How many ' + (sg > 0 ? 'electrons is it missing' : 'extra electrons does it have') + '?', ans: n, unit: 'electrons', sci: true, traps: [[x / U.E0, 'You left out the ' + (mic ? '\u00b5. Micro' : 'n. Nano') + ' means ' + p + ', so change the charge to coulombs first.'], [q * U.E0, 'You multiplied. How many times does the charge of one electron fit into the whole charge? Divide.'], [U.E0 / q, 'That is upside down. Divide the whole charge by the charge of one electron.']], hint: 'Change ' + u + ' to C first. Then divide by 1.60 \u00d7 10^{\u221219} C.', steps: ['*q* = ' + s + ' \u00d7 ' + p + ' C = ' + L.sci(q) + ' C', '*N* = *q*/*e* = ' + L.sci(q) + ' / (1.60 \u00d7 10^{\u221219}) = ' + L.sci(n)] };
        }
        if (k % 3 === 1) {
          const n = r.step(1.2, 9.6, .1), [s, sg] = r.pick([['You slide out of a car seat, and your body takes up N electrons.', -1], ['A glass rod loses N electrons to a silk cloth.', 1], ['A plastic lid takes N electrons from a wool cloth.', -1], ['A sheet of plastic wrap loses N electrons when you pull it off the roll.', 1], ['A child on a plastic slide loses N electrons.', 1], ['A rubber glove takes up N electrons.', -1]]), q = n * 1e11 * U.E0 * 1e9;
          return { ask: s.replace('N', L.fix(n, 1) + ' \u00d7 10^{11}') + ' What is the charge ' + (sg > 0 ? 'that is left' : 'of these electrons') + ', in nC? Include the sign.', ans: sg * q, unit: 'nC', traps: [[-sg * q, 'The size is right. ' + (sg > 0 ? 'But something that loses electrons is left with too many plus charges.' : 'But extra electrons make the charge negative.')], [sg * q / 1000, 'That is in \u00b5C. One nC is a billionth of a coulomb, 10^{\u22129} C.']], hint: 'Multiply the number by 1.60 \u00d7 10^{\u221219} C. Then change C to nC: one nC is 10^{\u22129} C.', steps: ['size: ' + L.fix(n, 1) + ' \u00d7 10^{11} \u00d7 1.60 \u00d7 10^{\u221219} C = ' + L.sci(q * 1e-9) + ' C = ' + L.num(q) + ' nC', (sg > 0 ? 'Electrons are missing, so it is positive: +' : 'Extra electrons are negative: \u2212') + L.num(q) + ' nC'] };
        }
        let a, b, c, d; const [A, one, B] = r.pick([['plastic rod', 'a piece of fur', 'the fur'], ['comb', 'your hair', 'your hair'], ['balloon', 'a sweater', 'the sweater'], ['shoe', 'a carpet', 'the carpet'], ['plastic bag', 'a wool scarf', 'the scarf']]); do { a = r.step(-6, 4, 1); b = r.step(-3, 7, 1); c = r.step(-15, -5, 1); d = a + b - c; } while (!a || !b || c >= a || d === -c || d === b || d === 0 || Math.abs(d + c) < 1 || d === b - (c - a) - 2 * b || a + b === -c || a + b === -2 * c);
        return { ask: 'A ' + A + ' has a charge of ' + U.sign(a, 0) + ' nC, and ' + one + ' has ' + U.sign(b, 0) + ' nC. You rub them together. Now the ' + A + ' has ' + U.sign(c, 0) + ' nC. What is the charge of ' + B + '?', ans: d, unit: 'nC', abs: .05, traps: [[-c, 'That would be right if both had been neutral before. Add their charges from before first.'], [a + b + c, 'You added the new charge. The sum from before has to be the same after: what is missing?'], [a + b, 'That is the sum of both. The ' + A + ' already has ' + U.sign(c, 0) + ' nC of it.']].filter(q => Math.abs(q[0] - d) > .4), hint: 'The sum before and the sum after are the same.', steps: ['sum before: ' + U.sign(a, 0) + ' nC ' + (b < 0 ? '\u2212 ' : '+ ') + Math.abs(b) + ' nC = ' + U.sign(a + b, 0) + ' nC', 'sum after: ' + U.sign(c, 0) + ' nC + *q* = ' + U.sign(a + b, 0) + ' nC', '*q* = ' + U.sign(a + b, 0) + ' nC + ' + -c + ' nC = ' + U.sign(d, 0) + ' nC'] };
      } },

      { t: 'check', qs: [
        { ask: 'You rub a glass rod with a silk cloth, and the glass becomes positive. What has happened?', a: 1, options: [['Protons moved from the silk to the glass.', 'Protons sit in the middle of the atoms. Rubbing can\u2019t pull them out.'], ['Electrons moved from the glass to the silk.', 'Right. The glass is missing electrons, so its plus charges are in the majority.'], ['The rubbing made new plus charges.', 'Nothing was made. The silk is now just as negative as the glass is positive. So what has moved?']] },
        { ask: 'A spoon is electrically neutral. What does that mean?', a: 2, options: [['There are no charges in it.', 'It is made of atoms, and every atom has protons and electrons.'], ['Its charges can\u2019t move.', 'In a metal spoon, some electrons move very easily. It can still be neutral.'], ['It has as many plus as minus charges.', 'Right. They are all there, but their effects cancel.']] },
        { ask: 'Which of these charges <b>cannot</b> exist on a speck of dust?', a: 0, options: [['2.4 \u00d7 10^{\u221219} C', 'Right. That would be one and a half electrons. Charge comes only in whole steps of 1.60 \u00d7 10^{\u221219} C.'], ['3.2 \u00d7 10^{\u221219} C', 'Divide it by 1.60 \u00d7 10^{\u221219} C. That gives two missing electrons, and this is possible.'], ['8.0 \u00d7 10^{\u221219} C', 'Divide it by 1.60 \u00d7 10^{\u221219} C. That gives five missing electrons, and this is possible.']] }] },

      { t: 'book', secs: ['18.1'], look: ['How many kinds of charge there are, and what they do to each other.', 'Which particles carry the smallest charge, and how big it is.', 'What the book says about the sum of all charges.'], q: { ask: 'How many electrons make up a charge of \u22121.00 C?', ans: 6.25e18, unit: 'electrons', sci: true, traps: [[1.6e-19, 'That is the charge of one electron, in coulombs. How many of them make 1.00 C?'], [6.25e9, 'That many make one nanocoulomb. Here it is a whole coulomb.'], [1.6e19, 'Divide 1.00 by 1.60 \u00d7 10^{\u221219}. The 1.60 is below the line, too.']], hint: 'Divide the whole charge by the charge of one electron.', steps: ['*N* = *q*/*e* = 1.00 / (1.60 \u00d7 10^{\u221219}) = 6.25 \u00d7 10^{18}'], say: 'Right. A rubbed balloon has less than a millionth of that.' } },

      { t: 'tell', ask: 'A friend says: \u201cRubbing a balloon makes electricity.\u201d What really happens to the balloon and to the sweater?', model: 'Rubbing makes nothing new. The balloon and the sweater are full of plus and minus charges from the start. Where they touch, some electrons move from the wool to the balloon. Then the balloon has too many electrons and is negative. The sweater is missing them and is positive. The sum of both charges is still zero.', points: ['Nothing is made. Electrons move from the wool to the balloon.', 'The balloon becomes negative, and the sweater becomes positive.', 'The sum of all charges stays the same.'] }
    ]
  });
})();
