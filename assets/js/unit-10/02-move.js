/* Stop 2. An electroscope, and why a neutral wall pulls a rubbed balloon: conductors, insulators, induction, polarization. OpenStax 18.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u10, F = L.frac, TAU = D.TAU, lim = U.lim;

  /* ---------- the electroscope ----------
     A metal knob, a short metal neck and two thin metal leaves. Numbers are drawn charges. Q is the charge of all the metal. A charged rod shifts s of it: the leaves get Q/2 + s and the knob gets Q/2 - s.
     A finger on the knob leads to the ground: then the leaves are neutral, and the knob holds the opposite charge that the rod holds in place. */
  L.sims.scope = lab => {
    const NAMES = ['plastic rod', 'glass rod', 'mystery rod'], NECK = 3, HOME = 8, SHIFT = 4, GIVE = 6, FAR = 30, near = d => lim((1 / (1 + (d / 8) ** 2) - .0664) / .9336, 0, 1);
    const KNOB = [[0, .86], [.46, .5], [-.44, .46], [.06, .1], [.64, .02], [-.62, -.06], [.36, -.42], [-.26, -.5], [0, -.84]];
    let Q = 0, q = 0, d = FAR, held = false, mine = false, finger = false, fin = 0, flow = 0, way = 1, how = '', by = 0, met = false, ang = 0, va = 0, open = 1, tested = false, secret = false, rod = 0; const M = lab.memo; if (!M.sign) M.sign = lab.rnd() < .5 ? -1 : 1;
    const sign = () => [-1, 1, M.sign][lab.v.rod], shift = () => sign() * SHIFT * near(d), leaves = () => q / 2 + shift(), lean = x => .74 * (1 - Math.exp(-Math.abs(x) / 3.4)), hidden = () => !M.t.mystery && (lab.v.rod === 2 || secret);
    const geo = (w, h) => { const sm = w < 600, cx = sm ? w * .35 : w * .37, rs = sm ? 4 : Math.min(5.6, h * .0145), R = rs * 6.1, yk = h * .03 + R + 5, yn = h * .485, len = h * .275; return { sm, cx, rs, R, yk, yn, len, rb: h * .315, yb: h * .625, S: (w - cx - R - (sm ? 52 : 112)) / FAR }; };
    const tip = (z, x) => z.cx + z.R + x * z.S;
    /* a place on the metal: u from 0 (tips of the leaves) over the neck to the top of the knob, side -1 or 1 for the two leaves */
    const leaf = (z, side, t) => { const w = z.rs * 2.2, x0 = z.cx + side * (w + .6), b = .1, s = side * ang, k = Math.max(0, t - b); return [x0 + Math.sin(s) * k * z.len, z.yn + (Math.min(t, b) + Math.cos(s) * k) * z.len, Math.cos(s), -Math.sin(s)]; };
    const knob = (z, v) => { const i = lim(Math.floor(v * 8), 0, 7), f = v * 8 - i, a = KNOB[i], b = KNOB[i + 1]; return [z.cx + (a[0] + (b[0] - a[0]) * f) * z.R * .8, z.yk + (a[1] + (b[1] - a[1]) * f) * z.R * .8]; };
    const reset = () => { Q = 0; how = ''; finger = false; met = false; tested = secret = false; lab.ctl.hand.b.textContent = 'Touch the knob with a finger'; };
    const answer = x => { if (!tested) return lab.note('How do you know? Charge the electroscope with a rod whose sign you know. Then bring the mystery rod closer.', 'no'); if (x === M.sign) { lab.note(''); lab.hit('mystery'); lab.enable('plus', false); lab.enable('minus', false); lab.save(); return; } M.sign = lab.rnd() < .5 ? -1 : 1; reset(); d = 40; lab.set('d', FAR); lab.note('No. Here is a new mystery rod, and the electroscope is neutral again. Charge it with a rod you know, and watch what the leaves do first.', 'no'); lab.save(); };
    return {
      controls: [
        { k: 'rod', type: 'pick', name: 'Rod', options: [[0, 'Plastic \u2212'], [1, 'Glass +'], [2, 'Mystery']], def: 0 },
        { k: 'd', name: 'Rod to the knob', min: 0, max: FAR, step: 1, jump: 3, def: FAR, unit: 'cm', dec: 0 },
        { k: 'hand', type: 'button', name: 'Touch the knob with a finger', press() { finger = !finger; if (finger) lab.note('Your finger connects the metal to your body and to the ground.'); else { Q = -2 * shift(); if (Math.abs(Q) < .5) Q = 0; how = Q ? 'far' : ''; by = sign(); secret = !!Q && lab.v.rod === 2; tested = false; lab.note(''); } lab.ctl.hand.b.textContent = finger ? 'Take the finger away' : 'Touch the knob with a finger'; } },
        { k: 'zero', type: 'button', name: 'Start again', press() { reset(); lab.set('d', FAR); lab.note('Everything is neutral again.'); } },
        { k: 'plus', type: 'button', name: 'It is plus', press: () => answer(1) },
        { k: 'minus', type: 'button', name: 'It is minus', press: () => answer(-1) }],
      start() { lab.enable('plus', false); lab.enable('minus', false); },
      change(k) { if (k !== 'rod' || rod === lab.v.rod) return; rod = lab.v.rod; d = FAR + 8; held = false; met = false; lab.set('d', FAR); const on = rod === 2 && !M.t.mystery; lab.enable('plus', on); lab.enable('minus', on); lab.note(on ? 'Nobody has marked the charges of this rod. So from now on they are hidden everywhere, as in real life.' : ''); },
      meters: [
        { name: 'Knob', val: () => hidden() ? '?' : U.sign(Math.round(Q) - Math.round(Q / 2 + shift()), 0) },
        { name: 'Leaves', val: () => hidden() ? '?' : U.sign(Math.round(Q / 2 + shift()), 0) },
        { name: 'Together', val: () => hidden() ? '?' : U.sign(Q, 0) }],
      tasks: [
        { id: 'near', ask: 'Bring the plastic rod close to the knob, but do not touch it. What do the leaves do?', hint: 'Drag the rod, or use the slider. A few centimeters are close enough.', when: () => lab.v.rod === 0 && !Q && !finger && d > .5 && d < 8 && ang > .3, hold: .7, say: 'They spread apart. The rod pushes electrons down into both leaves, and like charges repel.' },
        { id: 'away', ask: 'Take the rod away again.', when: () => M.t.near && !Q && !finger && d > 24 && ang < .06, hold: .5, say: 'They fall together. Nothing moved over from the rod, so the metal is as neutral as before.' },
        { id: 'touch', ask: 'Now charge the electroscope: touch the knob with the rod, then take the rod away.', when: () => how === 'touch' && !finger && d > 15 && lab.v.rod !== 2, hold: .7, say: 'The leaves stay apart. The metal keeps some charge, and it has the same sign as the rod.' },
        { id: 'far', ask: 'Give the electroscope the opposite sign of the rod. The rod must not touch it.', hint: 'First start again. Hold the rod close to the knob, and touch the knob with a finger. Then take the finger away first, and the rod last.', when: () => how === 'far' && !finger && d > 15 && Q * by < 0 && Math.abs(Q) > 2 && lab.v.rod !== 2, hold: .7, say: 'It has the opposite sign, and the rod never touched it. Charges moved through your finger, and then they could not come back.' },
        { id: 'mystery', ask: 'What sign does the mystery rod have? Find out and press the button.', hint: 'A neutral electroscope reacts the same way to plus and minus. So charge it first with a rod you know. When the mystery rod comes closer, do the leaves spread more, or do they fall together?', say: 'Right. The same sign spreads the leaves more. The opposite sign lets them fall together first.' }],
      height: w => w < 600 ? 350 : 400,
      angle: () => ang,
      describe: () => 'An electroscope: a metal knob on a metal neck that ends in two thin metal leaves inside a glass flask. The leaves are ' + Math.round(ang * 2 * 57.3) + ' degrees apart. A ' + NAMES[lab.v.rod] + ' is ' + Math.round(d) + ' centimeters from the knob.' + (finger ? ' A finger touches the knob.' : ''),
      tick(dt) {
        const go = held ? d : lab.v.d; d = Math.abs(go - d) < .05 ? go : d + (go - d) * (1 - Math.exp(-dt * 9)); fin = lim(fin + (finger ? dt : -dt) * 3.2, 0, 1); open = lim(open + (hidden() ? -dt : dt) * 3, 0, 1);
        if (finger && fin > .97) { Q = -2 * shift(); way = -1; how = ''; secret = false; }
        else if (!finger && d < .3 && !met) { met = true; if (Q * sign() < GIVE) { Q = GIVE * sign(); way = 1; how = 'touch'; by = sign(); secret = lab.v.rod === 2; tested = false; lab.note('The rod touched the knob. ' + (lab.v.rod === 2 ? 'Electrons moved between the two.' : sign() < 0 ? 'Some of its extra electrons moved over to the metal.' : 'It took some electrons from the metal.')); } }
        if (d > 1.5) met = false; if (Math.abs(Q) > 2 && !finger && d < 13 && (lab.v.rod === 2) !== secret) tested = true;
        /* the electrons need a moment to move, and the leaves swing a little */
        const dq = Q - q; q = Math.abs(dq) < .01 ? Q : q + dq * (1 - Math.exp(-dt * 4.2)); flow = lim(flow + (Math.abs(dq) > .25 ? dt * 6 : -dt * 2.4), 0, 1); const to = lean(leaves()); for (let i = 0; i < 2; i++) { va += ((to - ang) * 95 - va * 8) * dt / 2; ang = Math.max(0, ang + va * dt / 2); }
        const still = Math.abs(to - ang) < .0015 && Math.abs(va) < .004; if (still) { ang = to; va = 0; } return !still || d !== go || q !== Q || flow > 0 || (fin > 0 && fin < 1) || (open > 0 && open < 1) || (finger && fin < 1);
      },
      grab: (x, y, w, h, reach) => { const z = geo(w, h), x0 = tip(z, d); return x > x0 - reach * .7 && y > z.yk - 14 - reach - (x - x0) * .1 && y < z.yk + 14 + reach * .8 ? { dx: x0 - x } : null; },
      drag(g, x, y, w, h) { const z = geo(w, h); held = true; d = lim((x + g.dx - z.cx - z.R) / z.S, 0, FAR); if (d < .35) d = 0; mine = true; lab.set('d', Math.round(d), true); mine = false; },
      drop() { held = false; if (Math.round(d) !== lab.v.d) lab.set('d', Math.round(d), true); void mine; },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, cx, rs, R, yk, yn, rb, yb } = z, sg = sign(), S = leaves(), top = yb - rb, wd = rs * 4.4, gold = (x1, y1, x2, y2) => D.fade(g, x1, y1, x2, y2, ['#7d5f22', '#e8c777', '#fff1c4', '#c9a04a', '#6b4f1b']);
        g.globalCompositeOperation = 'lighter'; D.glow(g, cx, yb - 10, rb * 2.1, [110, 120, 170], .22); g.globalCompositeOperation = 'source-over';
        /* a table, the flask with its stopper, and light on the glass */
        const yt = h * .925; g.fillStyle = D.fade(g, 0, yt, 0, h, ['#3b2a1d', '#1c130c']); g.fillRect(0, yt, w, h - yt); g.fillStyle = 'rgba(255,220,180,.2)'; g.fillRect(0, yt, w, 1.2); g.beginPath(); g.ellipse(cx, yt + 5, rb * .86, 7, 0, 0, TAU); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
        const nw = wd * .5 + 13, yc = top - h * .055, flask = () => { g.beginPath(); g.moveTo(cx - nw, yc); g.lineTo(cx - nw, top + 9); g.bezierCurveTo(cx - rb * 1.02, top + rb * .28, cx - rb * 1.12, yt - 4, cx - rb * .62, yt); g.lineTo(cx + rb * .62, yt); g.bezierCurveTo(cx + rb * 1.12, yt - 4, cx + rb * 1.02, top + rb * .28, cx + nw, top + 9); g.lineTo(cx + nw, yc); };
        flask(); const f = g.createRadialGradient(cx - rb * .3, yb - rb * .3, rb * .1, cx, yb, rb * 1.1); f.addColorStop(0, 'rgba(150,175,225,.1)'); f.addColorStop(.75, 'rgba(120,150,210,.07)'); f.addColorStop(1, 'rgba(170,200,255,.26)'); g.fillStyle = f; g.fill();
        /* neck and leaves of metal */
        g.fillStyle = gold(cx - wd / 2, 0, cx + wd / 2, 0); g.fillRect(cx - wd / 2, yk, wd, yn - yk + 3); D.box(g, cx - nw + 2, yc - h * .022, 2 * nw - 4, h * .07, 4, D.fade(g, cx - nw, 0, cx + nw, 0, ['#5a3d24', '#a87b4e', '#6b482b']));
        [-1, 1].forEach(s => { const e = wd / 2, a = [0, .1, 1].map(t => leaf(z, s, t)), l = a.map(p => [p[0] - e * p[2], p[1] - e * p[3]]), r = a.map(p => [p[0] + e * p[2], p[1] + e * p[3]]); g.beginPath(); [...l, ...r.reverse()].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = gold(l[2][0], l[2][1], r[0][0], r[0][1]); g.fill(); g.strokeStyle = 'rgba(255,244,205,.65)'; g.lineWidth = 1; g.stroke(); });
        const kf = g.createRadialGradient(cx - R * .35, yk - R * .4, R * .08, cx, yk, R); kf.addColorStop(0, '#fff6d8'); kf.addColorStop(.4, '#e3bd68'); kf.addColorStop(1, '#6d501c'); D.dot(g, cx, yk, R, kf);
        /* how much extra charge sits where */
        const glow = (x, y, r, c) => { const a = lim(Math.abs(c) / 7, 0, 1) * open; if (a > .04) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r, c > 0 ? [255, 80, 66] : [70, 145, 255], .62 * a); g.globalCompositeOperation = 'source-over'; } }; glow(cx, yk, R * 2.3, q / 2 - shift()); [-1, 1].forEach(s => { const p = leaf(z, s, .62); glow(p[0], p[1], z.len * .52, S); });
        /* the plus charges stay in their places, the free electrons move */
        for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { const p = leaf(z, s, (i + .5) / 4); U.sig(g, p[0] - s * rs * p[2], p[1] - s * rs * p[3], rs, 1, .62 * open); }); for (let i = 0; i < NECK; i++) U.sig(g, cx - rs, yn + (yk + R - yn) * (i + .5) / NECK, rs, 1, .62 * open); for (let i = 0; i < 8; i++) { const p = knob(z, (i + .5) / 8); U.sig(g, p[0] - rs, p[1], rs, 1, .62 * open); }
        const eL = Math.max(.01, HOME - S), eK = Math.max(.01, HOME - (q / 2 - shift())), all = eL + NECK + eK; for (let i = 0; i < 30; i++) {
          const r = i + .5; let x, y, a = 1; if (r < eL) { const s = i % 2 ? 1 : -1, p = leaf(z, s, 1 - r / eL); x = p[0] + s * rs * p[2]; y = p[1] + s * rs * p[3]; } else if (r < eL + NECK) { x = cx + rs; y = yn + (yk + R - yn) * (r - eL) / NECK; } else if (r < all) { [x, y] = knob(z, (r - eL - NECK) / eK); x += rs; } else { const t = r - all; if (flow < .02 || t > 9) continue; x = cx + way * (R + t * rs * 4.6); y = yk + (way > 0 ? -t * rs * .46 : 0); a = flow; if (way < 0 && x < cx - R - 260) continue; } U.sig(g, x, y, rs, -1, a * open, .16);
        }
        flask(); g.strokeStyle = 'rgba(190,212,255,.55)'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.ellipse(cx - rb * .74, yb + rb * .06, rb * .075, rb * .42, .16, 0, TAU); g.fillStyle = 'rgba(220,235,255,.2)'; g.fill();
        /* the rod in front, and the finger */
        const x0 = tip(z, d), y1 = yk - (w + 40 - x0) * .1, rw = sm ? 17 : 21, cs = [['#8fa0c4', '#46536f', '#1b2233'], ['#f3fbff', '#8fc3d8', '#3c6a80'], ['#b9a3d6', '#6f5b93', '#352a4c']][lab.v.rod]; g.save(); if (lab.v.rod === 1) g.globalAlpha = .82; U.rod(g, x0, yk, w + 40, y1, rw, cs); g.restore();
        const dx = w + 40 - x0, slope = (y1 - yk) / dx; for (let i = 0; i < 9; i++) { const x = x0 + 12 + i * (sm ? 21 : 27); if (x > w - 8) break; const y = yk + slope * (x - x0); if (lab.v.rod === 2 && !M.t.mystery) { D.text(g, '?', x, y + .5, { a: 'center', s: sm ? 13 : 15, b: 700, c: '#efe6ff' }); } else U.sig(g, x, y, rs * 1.1, sg, 1, .3); }
        if (d > 1.5) { const x = Math.min(x0 + 14, w - 88); D.text(g, NAMES[lab.v.rod], x, yk + rw / 2 + 15 + slope * (x - x0), { s: sm ? 13 : 14, c: '#c9cde0', halo: '#000' }); }
        if (fin > 0) { const e = 1 - (1 - fin) ** 3; U.hand(g, cx - R * .97 - (1 - e) * (cx + 40), yk + 1, sm ? .86 : 1.12); if (fin > .9 && flow > .02 && open > .5) for (let i = 0; i < 9; i++) { const t = (Math.ceil(all) + i + .5) - all, x = cx - R - t * rs * 4.6; if (x > 6) U.sig(g, x, yk, rs, -1, flow * lim((x - 6) / 30, 0, 1), .4); } }
        if (!sm) { const p = leaf(z, 1, .55), x = cx + rb * 1.12 + 26, y = yb + rb * .34; D.line(g, p[0] + rs * 2.4 + 3, p[1] + 2, x - 6, y, 'rgba(154,158,181,.6)', 1); D.text(g, 'metal leaves', x, y, { s: 13.5, c: '#b4b8cc', halo: '#000' }); }
        const cap = sm ? ['one sign stands', 'for many charges'] : ['one sign stands for many charges']; cap.forEach((t, i) => D.text(g, t, w - 10, yt - 13 - (cap.length - 1 - i) * 16, { a: 'right', s: 12.5, c: '#9a9eb5', halo: '#000' }));
        if (!Object.keys(M.t).length && !held && d > FAR - 3) D.handle(g, x0 - 22, yk, 'x');
      }
    };
  };

  /* ---------- a charged balloon in front of a neutral wall ----------
     The wall is an insulator. Its electrons cannot leave their atoms, but each cloud shifts a little. The pull and the push follow from image charges for a slab that is 12 cm thick. */
  L.sims.wall = lab => {
    const Q = 20 * 1e11 * U.E0, M = .002, LONG = .45, THICK = .12, RB = .10, B = .5, SLOT = U.spread(20, .84), mx = .4; let hx = .35, s = 0, v = 0, up = 0, held = false, mine = false, show = 1, pol = -1;
    const pull = a => [B * U.K * Q * Q / (2 * a) ** 2, B * (1 - B * B) * U.K * Q * Q / (2 * (a + THICK)) ** 2], charged = () => lab.v.q !== 1, gap = () => Math.max(0, hx - s), two = () => charged() ? pull(RB + gap()) : [0, 0];
    const geo = (w, h) => { const sm = w < 600, nx = sm ? 4 : 5, ny = 6, a = Math.min((h - 26) / ny, sm ? w * .102 : 60), R = sm ? Math.min(30, w * .084) : Math.min(46, h * .14), xw = w - nx * a - (sm ? 12 : 22); return { sm, nx, ny, a, R, xw, yb: h * .5, S: (xw - 2 * R - (sm ? 8 : 40)) / mx }; };
    const at = (z, h) => [z.xw - z.R - (hx - s) * z.S, z.yb + up * h];
    return {
      controls: [
        { k: 'q', type: 'pick', name: 'Balloon', options: [[0, 'Negative'], [1, 'Neutral'], [2, 'Positive']], def: 0 },
        { k: 'x', name: 'Balloon to the wall', min: 0, max: 40, step: 1, jump: 5, def: 35, unit: 'cm', dec: 0 }],
      change(k) { if (k === 'x' && !mine) { hx = lab.v.x / 100; up = 0; held = false; } if (k === 'q') { show = 0; hx = Math.max(hx, .3); s = v = 0; up = 0; pol = lab.v.q - 1; if (!mine) { mine = true; lab.set('x', Math.round(hx * 100)); mine = false; } } },
      meters: [{ name: 'Pull of the near side', val: () => L.fix(two()[0] * 1000, 1) + ' mN' }, { name: 'Push of the far side', val: () => L.fix(two()[1] * 1000, 1) + ' mN' }, { name: 'Left over', val: () => { const [a, b] = two(); return charged() ? L.fix(a * 1000, 1) === '0.0' ? '0.0 mN' : L.fix(+(a * 1000).toFixed(1) - +(b * 1000).toFixed(1), 1) + ' mN, a pull' : '0.0 mN'; } }],
      tasks: [
        { id: 'shift', ask: 'Bring the negative balloon close to the wall. What do the electron clouds do?', hint: '10 cm or closer. Hold it there, or let it hang.', when: () => lab.v.q === 0 && gap() < .1, hold: .8, say: 'They shift away from the balloon. The near side of the wall is now a little positive, and the far side a little negative.' },
        { id: 'stick', ask: 'Let the balloon hang about 10 cm from the wall. Does it stay there?', when: () => lab.v.q === 0 && !held && hx > .03 && gap() < .002, hold: 1, say: 'It swings to the wall and sticks. The plus side is nearer than the minus side, so the pull is stronger than the push.' },
        { id: 'plus', ask: 'What would the wall do to a positive balloon? Decide first. Then try it.', hint: 'Let it hang about 10 cm from the wall, like the first one.', when: () => lab.v.q === 2 && !held && hx > .03 && gap() < .002, hold: 1, say: 'The wall pulls again. The clouds shift toward this balloon, so now the near side is negative.' },
        { id: 'zero', ask: 'And a balloon that nobody has rubbed?', hint: 'Let this one hang about 10 cm from the wall, too, and wait a moment.', when: () => lab.v.q === 1 && !held && hx < .11 && show >= 1 && Math.abs(v) < .002, hold: 1.2, say: 'Nothing happens. Without extra charge there is nothing that could shift the clouds.' }],
      height: w => w < 600 ? 320 : 370,
      describe: () => 'A ' + ['negative', 'neutral', 'positive'][lab.v.q] + ' balloon hangs ' + Math.round(gap() * 100) + ' centimeters from a neutral wall. The electron clouds of the atoms in the wall ' + (charged() ? 'are shifted ' + (pol < 0 ? 'away from' : 'toward') + ' the balloon.' : 'sit in the middle of their atoms.'),
      tick(dt) {
        let busy = false; show = Math.min(1, show + dt * 2.5); if (up && !held) { up *= Math.exp(-dt * 5); if (Math.abs(up) < .002) up = 0; busy = true; }
        if (!held) for (let i = 0, k = Math.max(1, Math.ceil(dt / .006)); i < k; i++) { const d = dt / k, [a, b] = two(), f = (a - b) * show, c = -9.8 / LONG * s / Math.sqrt(Math.max(.03, 1 - (s / LONG) ** 2)) + f / M - 2.4 * v; v += c * d; s += v * d; if (s >= hx) { s = hx; v = Math.min(0, v); if (c < 0) busy = true; } else if (Math.abs(c) > .02) busy = true; } else s = v = 0;
        return busy || held || show < 1 || Math.abs(v) > .002;
      },
      grab: (x, y, w, h, reach) => { const z = geo(w, h), [a, b] = at(z, h), k = reach / 2; return ((x - a) / (z.R + k)) ** 2 + ((y - b) / (z.R * 1.17 + k)) ** 2 < 1 ? { dx: a - x, dy: b - y } : null; },
      drag(q, x, y, w, h) { const z = geo(w, h); held = true; s = v = 0; hx = lim((z.xw - z.R - x - q.dx) / z.S, 0, mx); up = (lim(y + q.dy, z.R * 1.45, h - z.R * 1.3) - z.yb) / h; mine = true; lab.set('x', Math.round(hx * 100), true); mine = false; },
      drop() { held = false; },
      draw(g, w, h) {
        if (w < 150) return;
        const z = geo(w, h), { sm, R, a, xw } = z, [bx, by] = at(z, h), rs = sm ? 3.9 : Math.min(6, R * .13), y0 = (h - z.ny * a) / 2, ra = a * .42, base = 1 / (R + a * .5) ** 2;
        /* the wall, atom by atom. Clouds shift along the line to the balloon */
        D.box(g, xw, 0, w - xw + 4, h, 0, D.fade(g, xw, 0, w, 0, ['#26232b', '#19171d', '#121016'])); g.fillStyle = 'rgba(255,240,225,.32)'; g.fillRect(xw, 0, 1.5, h);
        const soft = charged() ? show : 0, power = soft * lim(((RB + .02) / (RB + gap())) ** 2, 0, 1); [[xw, 34, -pol], [w, -34, pol]].forEach(([x, k, c]) => { if (power < .03) return; g.fillStyle = D.fade(g, x, 0, x + k * (sm ? 1 : 1.6), 0, [c > 0 ? 'rgba(255,84,70,' + .5 * power + ')' : 'rgba(80,150,255,' + .5 * power + ')', 'rgba(0,0,0,0)']); g.fillRect(Math.min(x, x + k * (sm ? 1 : 1.6)), 0, Math.abs(k * (sm ? 1 : 1.6)), h); });
        g.save(); g.beginPath(); g.rect(xw, 0, w, h); g.clip(); for (let i = 0; i < z.nx; i++) for (let j = 0; j < z.ny; j++) {
          const x = xw + (sm ? 9 : 15) + (i + .5) * a, y = y0 + (j + .5) * a, dx = x - bx, dy = y - by, n = Math.hypot(dx, dy), k = soft * -pol * Math.min(1, 2 / (n * n) / base) * ra * .56, cx = x + dx / n * k, cy = y + dy / n * k, f = g.createRadialGradient(cx - ra * .2, cy - ra * .25, 0, cx, cy, ra); f.addColorStop(0, 'rgba(120,175,255,.62)'); f.addColorStop(.7, 'rgba(70,130,235,.42)'); f.addColorStop(1, 'rgba(70,130,235,.05)');
          D.dot(g, cx, cy, ra, f); D.ring(g, cx, cy, ra, 'rgba(140,185,255,.4)', 1); U.sig(g, x, y, ra * .3, 1, 1); [-1, 1].forEach(q => { D.line(g, cx - ra * .15, cy + q * ra * .66, cx + ra * .15, cy + q * ra * .66, '#eaf2ff', 1.6); });
        } g.restore();
        g.globalCompositeOperation = 'lighter'; D.glow(g, bx, by, R * 2.4, pol < 0 ? [70, 140, 255] : pol > 0 ? [255, 90, 76] : [90, 110, 120], .2); g.globalCompositeOperation = 'source-over'; U.rail(g, xw); U.hang(g, z.xw - z.R - hx * z.S, bx, by, R, { c: [58, 196, 160], list: charged() ? SLOT : [], q: pol, a: show, rs });
        /* pull and push, one below the other, with their names on the left */
        if (charged() && show >= 1) { const [p, u] = two(), k = sm ? 6.6 : 9, y = by + R * 1.17 + 14, name = (t, x, y, c) => D.text(g, t, x, y, { a: 'right', s: sm ? 13 : 14, b: 700, c, halo: '#000' }), one = (n, y, t, c) => { if (Math.abs(n) < 7) return; D.dot(g, bx, y, sm ? 2.6 : 3.2, c); D.arrow(g, bx, y, bx + n, y, c, sm ? 3 : 3.8); name(t, Math.min(bx, bx + n) - 9, y, c); }; if (y + 30 < h - 22) { one(p * 1000 * k, y, 'pull', D.c.force); one(-u * 1000 * k, y + 23, 'push', '#d59a70'); } }
        D.text(g, 'atoms and shift drawn much too large', 10, h - 13, { s: 12.5, c: '#9a9eb5', halo: '#000', max: xw - 20 });
      }
    };
  };

  const sides = r => { const neg = r() < .5; return { neg, rod: neg ? r.pick(['a negative plastic rod', 'a rubbed balloon, which is negative,', 'a comb with extra electrons']) : r.pick(['a positive glass rod', 'a glass tube that has lost electrons', 'a plastic sheet with a positive charge']), rodSign: neg ? 'negative' : 'positive', far: neg ? 'Negative' : 'Positive', near: neg ? 'Positive' : 'Negative' }; };

  L.stop({
    id: 'move', n: 2, title: 'Why does it stick to the wall?', why: 'Nobody has rubbed the wall, and still it holds the balloon. Look at what the electrons do.', secs: ['18.2'], min: 25,
    gist: 'In a metal, some electrons move freely. In an insulator, they only shift a little. Either way, the side near a charged thing gets the opposite sign, so neutral things are pulled.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'You comb your hair. The comb takes up electrons and now has \u22128.0 nC. Both were neutral before. What is the charge of your hair?', ans: 8, unit: 'nC', traps: [[-8, 'That is the charge of the comb. Your hair is missing these electrons.'], [0, 'Zero is the sum of both. Your hair alone is missing the electrons that went to the comb.']], hint: 'Before, the sum was zero. It has not changed.', steps: ['before: 0', 'after: \u22128.0 nC + *q* = 0, so *q* = +8.0 nC'] } },

      { t: 'guess', ask: 'A charged comb comes near small pieces of paper. The paper is neutral. What happens to it?', a: 1, options: [
        { t: 'It stays where it is.', say: 'The paper jumps up to the comb. It is neutral, but it is full of charges, and they shift a little when a charged thing comes near.' },
        { t: 'It is pulled toward the comb.', say: 'Yes. The paper is neutral, but it is full of charges. When the comb comes near, they shift a little.' },
        { t: 'It is pushed away from the comb.', say: 'The paper jumps up to the comb. Its charges shift a little, so that the opposite sign ends up on the near side, and that side wins.' }] },

      { t: 'lab', sim: 'scope', title: 'The electroscope', intro: 'Two thin metal leaves hang in a glass flask. In metal, some electrons can move freely. Bring a charged rod near the knob, and watch them.' },

      { t: 'text', title: 'Three ways to charge something', body: [
        '<p>In a metal, some electrons belong to no single atom. They move through the whole piece as soon as something pushes or pulls them. Such a material is a <b>conductor</b>. In rubber, glass and plastic, the electrons stay with their atoms. Only rubbing pulls some off at the surface, and those stay where they land. Such a material is an <b>insulator</b>. This is why the charge of a rubbed balloon stays where you rubbed it.</p><p>Your body is a conductor, too. Through your finger, charges could move into you and into the ground. The ground is so large that it can take or give any amount. This is called <b>grounding</b>.</p>',
        host => host.append(L.table('How things get their charge', ['What you do', 'What you get'], [['Rub two things together', 'opposite signs on the two'], ['Touch a metal with something charged', 'the same sign on the metal'], ['Hold something charged near a metal, and ground it for a moment', 'the opposite sign on the metal. This is called <b>induction</b>.']]))] },

      { t: 'sort', title: 'Conductor or insulator?', ask: 'Can charge move through it easily?', cats: ['Conductor', 'Insulator'], miss: 'No. Are there charges in it that can move from one end to the other?', items: [
        ['Copper wire', 0, 'It is a metal, so it has free electrons. That is why wires are made of it.'],
        ['The rubber of a balloon', 1, 'Its electrons stay with their atoms. The charge stays where you rubbed it.'],
        ['Salt water', 0, 'The salt breaks up into charged atoms, and they can swim.'],
        ['Glass', 1, 'That is why the leaves hang in a glass flask. Their charge can\u2019t leave through it.'],
        ['Your own body', 0, 'It is mostly salty water. So a finger is enough to ground something.'],
        ['The graphite in a pencil', 0, 'It is not a metal, but it does have electrons that can move.'],
        ['Dry air', 1, 'If air were a conductor, no balloon could keep its charge.'],
        ['A dry wooden spoon', 1, 'Dry wood has almost no charges that can move. When it is wet, it conducts a little.']] },

      { t: 'lab', sim: 'wall', title: 'A balloon and a neutral wall', intro: 'A wall is an insulator, so its electrons can\u2019t leave their atoms. Each atom has a positive middle and a cloud of electrons around it. Bring the balloon near, and watch the clouds. The forces are given in mN, thousandths of a newton.' },

      { t: 'text', title: 'Why neutral things are pulled', verdict: true, body: [
        '<p>The clouds shift by a tiny bit, and that is enough. The side near the balloon gets the opposite sign, and the far side gets the same sign. The near side is closer, so its pull is stronger than the push of the far side. What is left over is always a pull. This shift is called <b>polarization</b>.</p>',
        '<p>In reality, each cloud moves by far less than the width of the nucleus in the middle of the atom. But a wall has an enormous number of atoms, and all of them do it.</p><p>The same thing happens to the paper and the comb. It is also the reason why dust sticks to plastic.</p>'] },

      { t: 'example', title: 'Two metal balls touch', ask: 'Two equal metal balls hang on threads. Ball A has +6.0 nC, and ball B has \u22122.0 nC. They touch, and you pull them apart again. What is the charge of each ball? How many electrons moved?', steps: [
        ['Charge is never lost. Add the two charges, with their signs.', '+6.0 nC + (\u22122.0 nC) = +4.0 nC'],
        ['The balls are equal and conduct, so the charge spreads evenly over both. Each gets half.', '*q* = ' + F('+4.0 nC', '2') + ' = +2.0 nC'],
        ['Look at ball B. It went from \u22122.0 nC to +2.0 nC, so electrons with a charge of 4.0 nC left it. They moved to ball A.', '*N* = ' + F('4.0 \u00d7 10^{\u22129} C', '1.60 \u00d7 10^{\u221219} C') + ' = 2.5 \u00d7 10^{10}']] },

      { t: 'faded', ask: 'Two other equal metal balls touch. Before, ball A has \u22129.0 nC and ball B has +3.0 nC.', lines: [
        { line: 'The charge of both together:', ans: -6, unit: 'nC', traps: [[-12, 'That is what you get by taking away the 3.0. The charge of ball B is positive, so add it.'], [12, 'You added the sizes. The two charges have different signs.'], [6, 'The size is right. Which ball has more charge, and what sign does it have?']], hint: 'Add them with their signs.', steps: ['\u22129.0 nC + 3.0 nC = \u22126.0 nC'] },
        { line: 'The charge of each ball after they touched:', ans: -3, unit: 'nC', traps: [[-6, 'That is the charge of both together. The balls are equal, so they share it.'], [3, 'The size is right. What sign did the sum have?']], hint: 'The balls are equal, so each gets half.', steps: ['*q* = \u22126.0 nC / 2 = \u22123.0 nC'] },
        { line: 'The number of electrons that moved from A to B:', ans: 3.75e10, unit: 'electrons', sci: true, traps: [[1.875e10, 'That is for 3.0 nC, the charge that is left. How much did the charge of ball A change?'], [5.625e10, 'That is for 9.0 nC. But ball A kept some of its charge.'], [7.5e10, 'That is for 12 nC. How much did the charge of <b>one</b> ball change?']], hint: 'Ball A went from \u22129.0 nC to \u22123.0 nC. Change that difference to coulombs, and divide by the charge of one electron.', steps: ['ball A lost 9.0 nC \u2212 3.0 nC = 6.0 nC of electrons', '*N* = 6.0 \u00d7 10^{\u22129} / (1.60 \u00d7 10^{\u221219}) = 3.75 \u00d7 10^{10}'] }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 2) {
          const s = sides(r), m = r.pick(['aluminum can', 'steel spoon', 'copper ball', 'brass doorknob', 'ball of aluminum foil']), kind = Math.floor(r() * 4), cap = x => x[0].toUpperCase() + x.slice(1), tool = ['balloon', 'comb', 'sheet', 'tube'].find(t => s.rod.includes(t)) || 'rod';
          if (kind === 0) return { ask: cap(s.rod) + ' comes close to a neutral ' + m + ', but does not touch it. What sign does the near side of the ' + m + ' have?', a: 0, options: [[s.near, 'Right. ' + (s.neg ? 'Electrons are pushed to the far side. Plus charges are left over on the near side.' : 'Electrons are pulled to the near side.')], [s.far, 'That is the sign of the far side. ' + (s.neg ? 'Electrons are pushed away from a negative thing.' : 'Electrons are pulled toward a positive thing.')], ['Still neutral', 'The ' + m + ' as a whole is still neutral. But its electrons can move, and they feel a force.']] };
          if (kind === 1) return { ask: 'You hold ' + s.rod + ' near a neutral ' + m + ' that stands on glass. You touch the ' + m + ' for a moment with a finger. Then you take the finger away, and finally the ' + tool + '. What is the charge of the ' + m + ' now?', a: 0, options: [[s.near, 'Right. ' + (s.neg ? 'Electrons left through your finger and could not come back.' : 'Electrons came in through your finger and could not go back.')], [s.far, 'That would be right if the charged thing had touched the metal. Here it only came near.'], ['Neutral', 'Charges moved through your finger while it was there. Then they could not come back.']] };
          if (kind === 2) return { ask: 'A neutral ' + m + ' stands on glass. You touch it with ' + s.rod + ' and take the ' + tool + ' away again. What is the charge of the ' + m + ' now?', a: 0, options: [[s.far, 'Right. ' + (s.neg ? 'Some of the extra electrons moved over to the metal.' : 'Some electrons left the metal, so now it is missing electrons, too.')], [s.near, 'That is what you get when you only hold the ' + tool + ' near and ground the metal for a moment. Here the two touched.'], ['Neutral', 'The metal stands on glass, so it keeps the charge that it got.']] };
          const o = r.pick(['a small piece of paper', 'a flake of dry cereal', 'a small ball of cork', 'a feather', 'a thin stream of water']); return { ask: 'You hold ' + s.rod + ' next to ' + o + ', which is neutral. What does the electric force do?', a: 0, options: [['It pulls.', 'Right. The charges inside shift, and the near side gets the opposite sign.'], ['It pushes.', 'The side near the charged thing always gets the opposite sign. So what is left over is a pull.'], ['Nothing, because one of the two is neutral.', 'Neutral things are full of charges, and these shift when a charged thing is near.']] };
        }
        let a, b, m; do { a = r.step(-12, 12, .5); b = r.step(-12, 12, .5); m = (a + b) / 2; } while (Math.abs(a) < 1 || Math.abs(b) < 1 || a * b > 0 && r() < .7 || Math.abs(a - b) < 2 || Math.abs(m) < .5 || Math.abs(a) === Math.abs(b));
        const A = U.sign(a), B = U.sign(b), what = r.pick(['Two equal metal balls hang on threads.', 'Two equal steel balls stand on glass feet.', 'Two equal balls of aluminum foil hang on silk threads.', 'Two equal copper balls stand on plastic feet.']);
        if (k % 3 === 0) return { ask: what + ' One has ' + A + ' nC, the other ' + B + ' nC. They touch, and you pull them apart. What is the charge of each ball?', ans: m, unit: 'nC', abs: .06, traps: [[a + b, 'That is the charge of both together. The balls are equal, so each gets half.'], [(Math.abs(a) + Math.abs(b)) / 2, 'You added the sizes. Count the signs, too.'], [(a - b) / 2, 'You took one charge away from the other. Add them, with their signs.'], [(b - a) / 2, 'You took one charge away from the other. Add them, with their signs.']].filter((q, i, l) => Math.abs(q[0] - m) > .2 && l.findIndex(p => Math.abs(p[0] - q[0]) < .1) === i), hint: 'Add the two charges with their signs. Then share the sum between the two balls.', steps: ['together: ' + A + ' nC ' + (b < 0 ? '\u2212 ' : '+ ') + L.fix(Math.abs(b), 1) + ' nC = ' + U.sign(a + b) + ' nC', 'each: ' + U.sign(a + b) + ' nC / 2 = ' + U.sign(m, 2) + ' nC'] };
        const c = Math.abs(a - m), n = c * 1e-9 / U.E0; return { ask: what + ' One has ' + A + ' nC, the other ' + B + ' nC. They touch, and after that each has ' + U.sign(m, 2) + ' nC. How many electrons moved from one ball to the other?', ans: n, unit: 'electrons', sci: true, traps: [[2 * n, 'That is for the whole difference between the two balls. How much did the charge of <b>one</b> ball change?'], [Math.abs(m) * 1e-9 / U.E0, 'You used the charge at the end. Use the change: before and after, for one ball.'], [c / U.E0, 'You left out the n. Nano means 10^{\u22129}.']].filter((q, i, l) => Math.abs(q[0] / n - 1) > .06 && l.findIndex(p => Math.abs(p[0] / q[0] - 1) < .05) === i), hint: 'How much did the charge of one ball change? Change that to coulombs and divide by 1.60 \u00d7 10^{\u221219} C.', steps: ['one ball: from ' + A + ' nC to ' + U.sign(m, 2) + ' nC, a change of ' + L.fix(c, 2) + ' nC', '*N* = ' + L.fix(c, 2) + ' \u00d7 10^{\u22129} / (1.60 \u00d7 10^{\u221219}) = ' + L.sci(n)] };
      } },

      { t: 'check', qs: [
        { ask: 'You hold a metal rod in your bare hand and rub it with wool. It stays neutral. Why?', a: 1, options: [['Metal can\u2019t take up or lose electrons.', 'It can. If you hold the rod with a plastic handle, rubbing does charge it.'], ['Its extra charge leaves through your hand at once.', 'Right. Metal and your body both conduct, so the rod is grounded all the time.'], ['Wool gives electrons only to rubber and plastic.', 'Wool and metal do trade electrons. But what can they do next, in a metal rod that you hold in your hand?']] },
        { ask: 'An electroscope (a metal knob with two thin metal leaves below it) is charged and negative. A rod comes near the knob, and the leaves spread even more. Is the rod negative, positive or neutral?', a: 0, options: [['Negative', 'Right. It pushes still more electrons down into the leaves.'], ['Positive', 'A positive rod would pull electrons up, out of the leaves. They would fall together.'], ['Neutral', 'A neutral rod can\u2019t push electrons down into the leaves.']] },
        { ask: 'A negative comb pulls up small pieces of paper. What does a <b>positive</b> glass rod do to them?', a: 2, options: [['It pushes them away.', 'Then the near side of the paper would have to be positive, too. Which way do the electrons in the paper shift?'], ['It does nothing to them.', 'The paper is neutral, but its electron clouds feel the plus charges of the rod.'], ['It pulls them up, too.', 'Right. The electron clouds shift toward the rod, so the near side of the paper becomes negative.']] },
        { ask: 'Why do you get small shocks from doorknobs mostly on dry winter days?', a: 1, options: [['Cold metal holds more charge than warm metal.', 'The temperature of the knob hardly matters. The charge is on you, not on the knob.'], ['Dry air lets you keep your charge until you touch something.', 'Right. In damp air, a thin film of water forms on everything, and the charge leaks away.'], ['In winter, more electrons are in the air.', 'The electrons come from the carpet or from your clothes. What keeps them on you?']] }] },

      { t: 'book', secs: ['18.2'], look: ['The difference between a conductor and an insulator.', 'The pictures of charging by touching and by induction. Follow the electrons in each step.', 'What polarization means.'], q: { ask: 'You hold a negative rod near a neutral metal ball and ground the ball. First you remove the ground, then the rod. What is the ball now?', a: 0, options: [['Positive', 'Right. The rod pushed electrons into the ground, and after that they could not come back.'], ['Negative', 'That would take extra electrons. But the rod pushed electrons out of the ball.'], ['Neutral', 'It would be neutral if you took the rod away first. Then the electrons could come back through the ground.']] } },

      { t: 'tell', ask: 'You have a negative rod and a metal ball on a glass foot. How can you make the ball positive without touching it with the rod?', model: 'Hold the negative rod close to the ball. It pushes electrons in the ball to the far side. Now touch the ball with a finger. The electrons leave through your body into the ground. Take the finger away while the rod is still there, so that they can\u2019t come back. Then take the rod away. The ball is missing electrons, so it is positive.', points: ['The rod pushes electrons away, without touching the ball.', 'They leave through a finger, or through a wire into the ground.', 'The finger goes first, and the rod goes last.'] }
    ]
  });
})();
