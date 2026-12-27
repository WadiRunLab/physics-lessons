/* Stop 4. The push on moving charges and on wires: a beam of electrons in a glass bulb, and a rod that hangs in a magnet. OpenStax 22.4, 22.5 and 22.7 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u12, F = L.frac, el = L.el, TAU = D.TAU, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rgba = (c, a) => 'rgba(' + c.join(',') + ',' + a + ')';

  /* ---------- experiment 1: a beam in a glass bulb ---------- lengths in cm, speeds in 10^7 m/s, fields in mT (plus is toward you). r = mv/(qB): an electron with 10^7 m/s turns with 5.69 cm in 1 mT. */
  const BULB = 12, R1 = U.me * 1e7 / (U.e * 1e-3) * 100, KIND = { e: { q: -1, m: 1, c: [120, 214, 255] }, p: { q: 1, m: 1, c: [255, 150, 190] }, H: { q: 1, m: U.mp / U.me, c: [255, 205, 130] } };
  /* the path from the muzzle (0, 0), at first to the right: radius, up or down, and where it ends: at the glass or back at the gun */
  const track = (v, B, who) => {
    const k = KIND[who], r = B ? R1 * v * k.m / Math.abs(B) : Infinity, up = k.q * B > 0 ? -1 : 1, at = d => r > 2e4 ? [d, up * d * d / 2 / r] : [r * Math.sin(d / r), up * r * (1 - Math.cos(d / r))]; let d = .5, ring = false;
    for (; d < 90; d += .05) { const [x, y] = at(d); if (Math.hypot(x, y) > BULB - .3) break; if (d > 3.3 * r && x > -1.6 && x <= .05 && Math.abs(y) < .42) { ring = true; break; } } return { r, up, at, end: d, ring };
  };
  L.sims.beam = lab => {
    let t = 0, far = 0, wait = 0, G = null, T = null, was = '', grip = 7, hold = null;
    const now = () => { const k = lab.v.v + '/' + lab.v.B + '/' + lab.v.who; if (k !== was) { was = k; T = track(lab.v.v, lab.v.B, lab.v.who); } return T; }, seen = () => lab.memo.s = lab.memo.s || {}, side = B => B > 0 ? 'toward you' : B < 0 ? 'away from you' : 'none', tip = () => Math.min(grip, now().end * .62), ready = () => lab.v.who === 'e' && Math.abs(Math.abs(lab.v.B) - 2.5) < .06;
    return {
      controls: [
        { k: 'v', name: 'Speed', min: .5, max: 3, step: .1, def: 2, show: v => L.fix(v, 1) + '\u00a0\u00d7\u00a010<sup>7</sup>\u00a0m/s' },
        { k: 'B', name: 'Field', min: -3, max: 3, step: .01, jump: .1, def: 0, show: v => L.fix(Math.abs(v), 2) + '\u00a0mT' + (v ? ' ' + side(v) : '') },
        { k: 'who', type: 'pick', name: 'Particles', def: 'e', options: [['e', 'Electrons'], ['p', 'Positrons'], ['H', 'Protons']] }],
      change() { if (ready() && Math.abs(lab.v.v - 1) < .06 && !lab.memo.one) { lab.memo.one = 1; lab.save(); } }, /* the small circle has been set, so the big one can be compared with it */
      meters: [
        { name: 'Speed at the end', val: () => L.fix(lab.v.v, 1) + ' \u00d7 10^{7} m/s' },
        { name: 'Radius', val: () => { const r = now().r; return r > 1e6 ? 'straight' : r < 100 ? L.fix(r, 1) + '\u00a0cm' : U.th(r / 100) + '\u00a0m'; } },
        { name: 'Push on each', val: () => lab.v.B ? L.sci(U.e * lab.v.v * 1e7 * Math.abs(lab.v.B) * 1e-3, 2) + ' N' : '0 N' }],
      tasks: [
        { id: 'bend', ask: 'Without a field, the electrons fly straight on. Bend the beam up, and then bend it down. Watch the bright dots: they show where an electron is after equal times.', count: () => (seen().up ? 1 : 0) + (seen().dn ? 1 : 0) + ' of 2', when: () => seen().up && seen().dn, hold: .1, say: 'The field pushes from the side. The dots keep their distance, so the speed has not changed.', hint: 'Move the slider of the field to the right and to the left, or drag the beam.' },
        { id: 'ring', ask: 'Let the electrons run in a full circle, back to the gun.', when: () => lab.v.who === 'e' && now().ring, hold: .8, say: 'The push always points to the middle of the circle.', hint: 'The circle has to fit into the glass. A stronger field makes it smaller.' },
        { id: 'twice', ask: 'Set the speed to 1.0 \u00d7 10^{7} m/s and the field to 2.5 mT. The circle has a radius of 2.3 cm. Make it twice as big, but do not touch the field.', when: () => ready() && !!lab.memo.one && Math.abs(lab.v.v - 2) < .06, hold: .9, say: 'Twice the speed makes the circle twice as big. Fast electrons are harder to turn.', hint: 'Only one other thing can be changed.' },
        { id: 'other', ask: 'Positrons are like electrons, but with a plus charge. Protons also have a plus charge. Send both through a field of 1 mT or more.', count: () => (seen().p ? 1 : 0) + (seen().H ? 1 : 0) + ' of 2', when: () => seen().p && seen().H, hold: .1, say: 'A plus charge turns the other way. And protons hardly turn at all: they have about 1,800 times the mass of an electron.' }],
      height: w => w < 600 ? 330 : 400,
      describe: () => { const q = now(), n = { e: 'electrons', p: 'positrons', H: 'protons' }[lab.v.who]; return 'A glass bulb between two coils. A gun in its middle shoots ' + n + ' to the right with ' + L.fix(lab.v.v, 1) + ' times ten to the seventh meters per second. The field is ' + L.fix(Math.abs(lab.v.B), 2) + ' millitesla' + (lab.v.B ? ', ' + side(lab.v.B) : '') + '. ' + (q.r > 200 ? 'The beam is straight, or almost straight.' : 'The beam bends ' + (q.up > 0 ? 'up' : 'down') + ' with a radius of ' + L.fix(q.r, 1) + ' cm' + (q.ring ? ' and closes to a full circle.' : ' and hits the glass.')); },
      tick(dt) {
        const q = now(); t += dt; far += dt * lab.v.v * 4.5; if (far > q.end) far = 0; const k = lab.v.who === 'e' ? lab.v.B && Math.abs(q.at(q.end)[1]) > 2 || q.ring ? q.up > 0 ? 'up' : 'dn' : '' : Math.abs(lab.v.B) >= .995 ? lab.v.who : '';
        if (k && !seen()[k]) { wait = wait && lab.key === k ? wait + dt : dt; lab.key = k; if (wait > .7) { seen()[k] = 1; wait = 0; lab.save(); lab.drawTasks(); } } else wait = 0; return !L.calm() || wait > 0;
      },
      grab(x, y, w, h, r) { if (!G) return null; const p = G.P(now().at(tip())); return Math.hypot(x - p[0], y - p[1]) < 15 + r ? 'b' : null; },
      drag(q, x, y) {
        const p = G.P(now().at(tip())); if (!hold) hold = [x - p[0], y - p[1]]; const a = (x - hold[0] - G.cx) / G.S, b = -(y - hold[1] - G.cy) / G.S, n = a * a + b * b, k = KIND[lab.v.who]; if (n < 1) return; const r = n / 2 / Math.max(1e-6, Math.abs(b)), B = -k.q * Math.sign(b) * R1 * lab.v.v * k.m / r; lab.set('B', +clamp(Math.abs(b) < .12 ? 0 : B, -3, 3).toFixed(2), true);
        const c = now().r; if (c < 2e4) { let g = Math.atan2(a, c - Math.abs(b)); if (g < 0) g += TAU; grip = Math.max(1.5, g * c); } else grip = clamp(a, 1.5, 11);
      }, drop() { hold = null; },
      draw(g, w, h) {
        const S = Math.min(w - 14, h - 14) / 29, cx = w / 2, cy = h / 2, P = ([x, y]) => [cx + x * S, cy - y * S], q = now(), B = lab.v.B, on = Math.abs(B) / 3, k = KIND[lab.v.who], sm = w < 600; G = { S, cx, cy, P };
        g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0c0b14', '#050409']); g.fillRect(0, 0, w, h); D.glow(g, cx, cy, 19 * S, [90, 100, 190], .2);
        /* the coils: two rings, one behind the other */
        [[-.45, '#4a2410', '#7c4322'], [0, '#7a3f1d', '#e09a63']].forEach(([d, a, b]) => { g.beginPath(); g.arc(cx + d * S, cy + d * S, 13.4 * S, 0, TAU); g.strokeStyle = a; g.lineWidth = 1.7 * S; g.stroke(); g.strokeStyle = b; g.lineWidth = .7 * S; g.stroke(); });
        if (B) for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + Math.PI / 4 - (L.calm() ? 0 : Math.sign(B) * (t * on * .5 % (TAU / 4))), z = Math.sign(B) * Math.PI / -2; g.save(); g.translate(cx + Math.cos(a) * 13.4 * S, cy + Math.sin(a) * 13.4 * S); g.rotate(a + z); g.beginPath(); g.moveTo(.75 * S, 0); g.lineTo(-.5 * S, -.55 * S); g.lineTo(-.5 * S, .55 * S); g.closePath(); g.fillStyle = U.CUR; g.fill(); g.restore(); }
        const f = g.createRadialGradient(cx - 3 * S, cy - 4 * S, S, cx, cy, BULB * S); f.addColorStop(0, '#141a30'); f.addColorStop(.75, '#0a0d1b'); f.addColorStop(1, '#1b2340'); D.dot(g, cx, cy, BULB * S, f); D.ring(g, cx, cy, BULB * S, 'rgba(190,210,255,.55)', 1.6);
        /* the field, seen along its lines */
        if (B) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = i * 3.3, y = j * 3.3 + 1.65; if (Math.hypot(x, y) > 10.6) continue; g.globalAlpha = .22 + .6 * on; (B > 0 ? U.toward : U.away)(g, ...P([x, y]), .42 * S, D.c.field); g.globalAlpha = 1; }
        /* the gun on its glass stem */
        const y0 = cy; D.box(g, cx - BULB * S, y0 - .16 * S, 10.6 * S, .32 * S, 1, D.fade(g, 0, y0 - .2 * S, 0, y0 + .2 * S, ['#c6d0ea', '#4b556f'])); D.box(g, cx - 1.75 * S, y0 - .5 * S, 1.6 * S, S, 2, D.fade(g, 0, y0 - .5 * S, 0, y0 + .5 * S, ['#f2f4fb', '#8a93ad', '#3b4257'])); D.glow(g, cx - .9 * S, y0, 1.6 * S, [255, 170, 90], .55);
        /* the beam */
        const pts = []; for (let d = 0; d < q.end; d += .2) pts.push(P(q.at(d))); pts.push(P(q.at(q.end))); g.save(); g.globalCompositeOperation = 'lighter'; [[13, .07], [7, .15], [3, .5], [1.3, .9]].forEach(([l, a]) => D.path(g, pts, rgba(k.c, a), l)); if (!q.ring) { const e = pts[pts.length - 1]; D.glow(g, e[0], e[1], 2.2 * S, k.c, .9); } g.restore();
        const gap = 1.7 * lab.v.v, s0 = L.calm() ? .5 : t * 1.7 % 1; for (let d = s0 * gap; d < q.end; d += gap) { const p = P(q.at(d)); D.glow(g, p[0], p[1], 8, k.c, .8); D.dot(g, p[0], p[1], 2.7, '#fff'); }
        /* one particle with its two arrows */
        const d = L.calm() ? q.end * .3 : far, p = q.at(d), a = q.r > 2e4 ? 0 : q.up * d / q.r, vl = (.7 + 1.2 * lab.v.v) * S, fl = Math.min(5, .85 * lab.v.v * Math.abs(B)) * S, [px, py] = P(p); if (d > .4) { if (fl > 5) U.pull(g, px, py, -Math.sin(a) * fl * q.up, -Math.cos(a) * fl * q.up, 3.6); U.pull(g, px, py, Math.cos(a) * vl, -Math.sin(a) * vl, 3.4, D.c.vel); D.dot(g, px, py, 6.4, '#0a0d1b'); D.dot(g, px, py, 5.4, k.q < 0 ? '#8fc0ff' : '#ff9a90'); D.line(g, px - 3, py, px + 3, py, '#0a0d1b', 1.7); if (k.q > 0) D.line(g, px, py - 3, px, py + 3, '#0a0d1b', 1.7); }
        /* reflections on the glass, then the handle */
        g.beginPath(); g.arc(cx, cy, 11.2 * S, Math.PI * 1.08, Math.PI * 1.38); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = .5 * S; g.lineCap = 'round'; g.stroke(); g.beginPath(); g.arc(cx, cy, 11.3 * S, Math.PI * .1, Math.PI * .2); g.strokeStyle = 'rgba(255,255,255,.12)'; g.stroke(); g.lineCap = 'butt';
        if (Math.abs(B) < 2.999 || hold) D.handle(g, ...P(q.at(tip())), 'y', { r: 10 });
        const x = 10, sg = B > 0 ? U.toward : U.away; if (B) sg(g, x + 6, 16, 6, D.c.field); D.text(g, B ? sm ? side(B) : 'field ' + side(B) : 'no field', x + (B ? 19 : 0), 16.5, { s: 13, b: 600, c: B ? D.c.field : D.c.soft }); [['motion', D.c.vel], ['push', D.c.force]].forEach(([n, c], i) => { const y = h - 31 + i * 18; D.arrow(g, x, y, x + 20, y, c, 3); D.text(g, n, x + 26, y + .5, { s: 13, b: 600, c }); });
      }
    };
  };

  /* ---------- experiment 2: a rod in a magnet ---------- lengths in cm. The copper rod (100 g) hangs from two wires, 13 cm long. x: right, out of the magnet; z: toward you, along the rod. One magnet is 5 cm deep. F = ILB. The back of the magnet stops the rod at the angle STOP. */
  const HANG = 13, ROD = .1, FIELD = .3, OPEN = 2.6, STOP = -.33;
  L.sims.swing = lab => {
    let a = 0, w0 = 0, pole = 1, to = 1, run = 0, wait = 0;
    const long = () => lab.v.n === '2' ? .1 : .05, push = () => lab.v.I * long() * FIELD * pole, seen = () => lab.memo.s = lab.memo.s || {}, way = v => v > 0 ? 'to the right' : 'to the left', north = () => to > 0 ? 'top' : 'bottom';
    return {
      controls: [
        { k: 'I', name: 'Current in the rod', min: -10, max: 10, step: .5, def: 0, show: v => L.fix(Math.abs(v), 1) + '\u00a0A' + (v > 0 ? ' toward you' : v < 0 ? ' away from you' : '') },
        { k: 'n', type: 'pick', name: 'Magnets', def: '1', options: [['1', 'One'], ['2', 'Two in a row']] },
        { k: 'turn', type: 'button', name: 'Turn the magnet over', press() { to = -to; lab.memo.to = to; } }],
      start() { if (lab.memo.to) to = pole = lab.memo.to; },
      meters: [{ name: 'Push on the rod', val: () => { const f = Math.abs(lab.v.I * long() * FIELD); return f ? L.fix(f, 3) + '\u00a0N ' + way(lab.v.I * to) : '0\u00a0N'; } }, { name: 'Rod in the field', val: () => (long() * 100) + '\u00a0cm' }],
      tasks: [
        { id: 'out', ask: 'Send a current through the rod so that it swings to the right, toward the open side of the magnet.', when: () => push() > .02 && a > .02, hold: .8, say: 'The rod is made of copper, and still the magnet pushes it. It pushes the moving electrons inside.' },
        { id: 'in', ask: 'Now make it swing to the left, deeper into the magnet. Find two ways.', count: () => ['+1', '-1', '1+', '1-'].filter(k => seen()[k]).length + ' of 2', when: () => seen()['+1'] && seen()['-1'], hold: .1, say: 'Reverse the current or the field, and the push turns around.', hint: 'One way is the slider. For the other way, run the current as you did at first, and do something with the magnet.' },
        { id: 'twice', ask: 'One magnet and 5.0 A give a push of 0.075 N. Make the push twice as strong. Again, find two ways.', count: () => (seen().d1 ? 1 : 0) + (seen().d2 ? 1 : 0) + ' of 2', when: () => seen().d1 && seen().d2, hold: .1, say: 'Twice the current, or twice the length of wire in the field: each one doubles the push.' }],
      height: w => w < 600 ? 310 : 390,
      describe: () => 'A horseshoe magnet lies on its side, open to the right. Its north pole is at the ' + north() + '. A copper rod hangs in the gap from two wires and carries ' + L.fix(Math.abs(lab.v.I), 1) + ' amperes' + (lab.v.I ? lab.v.I > 0 ? ' toward you' : ' away from you' : '') + '. ' + (lab.v.I ? 'It is pushed ' + way(lab.v.I * to) + ' with ' + L.fix(Math.abs(push()), 3) + ' newtons and hangs ' + L.fix(Math.abs(a) * 180 / Math.PI, 0) + ' degrees from straight down.' : 'It hangs straight down.'),
      tick(dt) {
        const g = 980 / HANG, f = push() / ROD * 100 / HANG; for (let i = 0; i < 5; i++) { w0 += (-g * Math.sin(a) + f * Math.cos(a) - 1.7 * w0) * dt / 5; a += w0 * dt / 5; if (a < STOP) { a = STOP; if (w0 < 0) w0 = w0 < -.4 ? -.3 * w0 : 0; } } if (pole !== to) { pole += Math.sign(to - pole) * dt * 4; if (Math.abs(pole) > 1 || L.calm()) pole = to; } if (lab.v.I && !L.calm()) run += lab.v.I * dt * 1.6;
        const keys = []; if (Math.abs(pole) === 1 && push() < -.02 && a < -.02) keys.push(lab.v.I > 0 ? '+1' : '-1'); if (Math.abs(pole) === 1 && Math.abs(Math.abs(push()) - .15) < .002) keys.push('d' + lab.v.n); const k = keys.find(q => !seen()[q]); if (k) { wait = lab.key === k ? wait + dt : dt; lab.key = k; if (wait > .8) { seen()[k] = 1; wait = 0; lab.save(); lab.drawTasks(); } } else wait = 0;
        const rest = Math.max(STOP, Math.atan(f / g)); if (Math.abs(a - rest) < .0008 && Math.abs(w0) < .004) { a = rest; w0 = 0; return pole !== to || wait > 0 || (!!lab.v.I && !L.calm()); } return true;
      },
      draw(g, w, h) {
        const S = Math.min((h - 14) / 22.8, (w - 20) / 25), P = U.cam(.3, -.5, w * .5, h - 10 - 7.2 * S, S), Z = long() * 50, x = HANG * Math.sin(a), y = HANG * (1 - Math.cos(a)), E = 6.6, I = lab.v.I, q = Math.abs(pole), nt = pole > 0, seg = (p, c, l) => D.line(g, ...P(...p[0]).slice(0, 2), ...P(...p[1]).slice(0, 2), c, l);
        g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0d0f1a', '#06070c']); g.fillRect(0, 0, w, h); const fl = P(0, -5.3, 0); D.glow(g, fl[0], fl[1] - 4 * S, 15 * S, [120, 130, 200], .26); g.save(); g.translate(fl[0], fl[1]); g.scale(1, .36); const sh = g.createRadialGradient(0, 0, 4 * S, 0, 0, 12 * S); sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); D.dot(g, 0, 0, 12 * S, sh); g.restore();
        /* the way of the current: down the far wire, along the rod, up the near wire (for a plus current) */
        const wire = z => { seg([[0, HANG, z], [x, y, z]], '#6f3b1b', 4); seg([[0, HANG, z], [x, y, z]], '#e2a06c', 1.8); }, road = [[0, HANG, -E], [x, y, -E], [x, y, E], [0, HANG, E]], marks = (from, till) => { if (!I) return; const len = [HANG, 2 * E, HANG], all = 2 * HANG + 2 * E, n = 12; for (let i = 0; i < n; i++) { let d = ((i / n * all + run) % all + all) % all; if (d < from || d >= till) continue; let k = 0; while (d > len[k]) { d -= len[k]; k++; } const u = d / len[k], A = road[k], C = road[k + 1], p = P(...[0, 1, 2].map(j => A[j] + (C[j] - A[j]) * u)), b = P(...C), o = P(...A), n2 = Math.hypot(b[0] - o[0], b[1] - o[1]), ux = Math.sign(I) * (b[0] - o[0]) / n2, uy = Math.sign(I) * (b[1] - o[1]) / n2; D.path(g, [[p[0] - ux * 4 - uy * 4.5, p[1] - uy * 4 + ux * 4.5], [p[0] + ux * 4, p[1] + uy * 4], [p[0] - ux * 4 + uy * 4.5, p[1] - uy * 4 - ux * 4.5]], '#fff0b0', 2.4); } };
        const rod = (z0, z1) => { const p = P(x, y, z0), e = P(x, y, z1); g.lineCap = 'round'; D.line(g, p[0], p[1], e[0], e[1], '#4b210c', .95 * S + 2); D.line(g, p[0], p[1], e[0], e[1], '#b8662f', .95 * S); D.line(g, p[0] - .1 * S, p[1] - .2 * S, e[0] - .1 * S, e[1] - .2 * S, '#f6bd8f', .3 * S); g.lineCap = 'butt'; };
        wire(-E); rod(-E, -Z); marks(0, HANG + E - Z);
        /* the magnet: the lower arm, the back, then the field and the rod, then the upper arm */
        const top = nt ? U.RED : U.BLUE, bot = nt ? U.BLUE : U.RED, A = OPEN * q, C = (OPEN + 2.7) * q, cut = c => { if (lab.v.n === '2') { const l = 'rgba(0,0,0,.5)'; c.forEach(p => seg(p, l, 1.6)); } };
        U.brick(g, P, [-7.4, -C, -Z], [5, -A, Z], bot); cut([[[-7.4 + 2.6, -A, 0], [5, -A, 0]], [[5, -A, 0], [5, -C, 0]]]); U.brick(g, P, [-7.4, -C, -Z], [-4.8, 0, Z], bot, { only: [0, 2], edge: 'rgba(0,0,0,0)' }); U.brick(g, P, [-7.4, 0, -Z], [-4.8, A, Z], top, { only: [0, 2], edge: 'rgba(0,0,0,0)' }); g.globalAlpha = 1;
        if (q > .7) for (let i = 0; i < 4; i++) [-.55, .45].forEach(k => { const e = P(-3.3 + 2.4 * i, nt ? A - .1 : .1 - A, k * Z), b = P(-3.3 + 2.4 * i, nt ? .5 - A : A - .5, k * Z); D.arrow(g, e[0], e[1], b[0], b[1], 'rgba(200,186,255,' + (k > 0 ? .85 : .5) + ')', 1.9); });
        rod(-Z, Z); marks(HANG + E - Z, HANG + E + Z); U.brick(g, P, [-7.4, A, -Z], [5, C, Z], top); cut([[[-7.4, C, 0], [5, C, 0]], [[5, A, 0], [5, C, 0]]]); rod(Z, E); wire(E); marks(HANG + E + Z, 1e9);
        /* the bar they hang from */
        U.brick(g, P, [-.55, HANG, -E - 1.2], [.55, HANG + 1, E + 1.2], '#8a5a34');
        const n1 = P(4.1, (A + C) / 2, Z), n2 = P(4.1, -(A + C) / 2, Z); if (q > .7) { D.text(g, nt ? 'N' : 'S', n1[0], n1[1] + 1, { a: 'center', s: 17, b: 800, c: '#fff' }); D.text(g, nt ? 'S' : 'N', n2[0], n2[1] + 1, { a: 'center', s: 17, b: 800, c: '#fff' }); }
        const f = push(), m = P(x, y, Z * .35), e = P(x + Math.sign(f) * (Math.abs(f) * 24), y, Z * .35); if (Math.abs(f) > .012) { U.pull(g, m[0], m[1], e[0] - m[0], e[1] - m[1], 5); D.text(g, 'push', f > 0 ? Math.min(w - 40, e[0] + 9) : Math.max(40, e[0] - 9), e[1] - 1, { a: f > 0 ? 'left' : 'right', s: 13.5, b: 700, c: D.c.force, halo: '#0a0b12' }); }
        const b = P(x, y, E); D.text(g, I ? L.fix(Math.abs(I), 1) + ' A' : 'no current', b[0] - 10, b[1] + 3 + .7 * S, { a: 'right', s: 13.5, b: 650, c: I ? U.CUR : D.c.soft, halo: '#0a0b12' }); D.arrow(g, 15, nt ? h - 27 : h - 9, 15, nt ? h - 9 : h - 27, '#c8baff', 2.4); D.text(g, 'field', 24, h - 17.5, { s: 13, b: 600, c: '#c8baff' });
      }
    };
  };

  /* ---------- pictures ---------- the flat right hand. The motion always goes to the right; the fingers turn to where the field points: 0 up, 90 toward you, 180 down, 270 away from you */
  const palm = host => {
    let a = 0, to = 0, q = 1, last = 0; const rad = Math.PI / 180, X = [1, 0, 0], CAM = [.34, -.42];
    const fig = L.figure(host, { dark: true, height: w => w < 480 ? 260 : 290, label: 'A flat right hand. The thumb points along the motion of the charge, the fingers along the field. The palm pushes a plus charge; a minus charge is pushed the opposite way.', draw(g, w, h) {
      const s = Math.min(w / 18.6, h / 14.6), B = [0, Math.cos(a * rad), Math.sin(a * rad)], N = U.cross(X, B), x = w * .5, y = h * .53, ar = (v, len, c, n) => { const e = U.tilt([v], ...CAM)[0], k = len * s / (.4 + .6 * Math.hypot(e[0], e[1])); return [e[2], () => { U.pull(g, x, y, e[0] * k, -e[1] * k, 4.4, c); const tx = x + e[0] * (k + 14), ty = clamp(y - e[1] * (k + 14), 12, h - 12), m = Math.abs(e[0]) < .3; g.font = '700 14px ' + D.FONT; const tw = g.measureText(n).width; D.text(g, n, clamp(tx, e[0] < -.3 ? tw + 6 : m ? tw / 2 + 6 : 6, e[0] > .3 ? w - tw - 6 : w - tw / 2 - 6), ty, { a: m ? 'center' : e[0] > 0 ? 'left' : 'right', s: 14, b: 700, c, halo: '#04060b' }); }]; };
      const all = [ar(X, 6.3, D.c.vel, 'motion'), ar(B, 6.1, D.c.field, 'field'), ar(N.map(v => v * q), 5, D.c.force, 'push')]; all.filter(e => e[0] < -.12).forEach(e => e[1]()); U.hand(g, 'flat', { x, y, s, M: U.tilt([X, B, N], ...CAM) }); all.filter(e => e[0] >= -.12).forEach(e => e[1]()); D.charge(g, x, y, .82 * s, q);
    } });
    const step = now => { const dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; let d = (to - a + 540) % 360 - 180; const m = 260 * dt; if (Math.abs(d) <= m) a = to; else a = (a + Math.sign(d) * m + 360) % 360; fig.view.paint(); if (a !== to && fig.view.cv.isConnected) requestAnimationFrame(step); else last = 0; };
    const row = (name, list, get, set) => { const bs = list.map(([n, v]) => el('button', { type: 'button', class: 'btn', style: 'padding-inline:12px', onclick() { set(v); show(); if (L.calm()) { a = to; fig.view.paint(); } else { last = 0; requestAnimationFrame(step); } } }, n)), show = () => bs.forEach((b, i) => { const on = get() === list[i][1]; b.classList.toggle('solid', on); b.setAttribute('aria-pressed', String(on)); }); show(); return el('div', { class: 'fig-ctl', role: 'group', 'aria-label': name, style: 'flex-wrap:wrap;gap:8px;margin:0 0 10px' }, el('span', { text: name, style: 'min-width:58px;font-weight:600' }), bs); };
    host.append(row('Field', [['Up', 0], ['Down', 180], ['Toward you', 90], ['Away', 270]], () => to, v => { to = v; }), row('Charge', [['Plus', 1], ['Minus', -1]], () => q, v => { q = v; }));
  };
  /* a loudspeaker, cut open: the coil sits in the gap of a round magnet and carries the paper cone */
  const speaker = host => { const box = el('div', {}); host.append(el('figure', { class: 'fig dark' }, box, el('figcaption', { text: 'A loudspeaker, cut open. A dot in the wire: the current comes toward you. A cross: it goes away from you.' }))); L.scene(box, { height: w => w < 480 ? 190 : 220, label: 'A loudspeaker, cut open. A coil sits in the gap of a round magnet and is fixed to a cone of paper. The current changes its direction all the time, so the coil and the cone move to the right and to the left.', draw(g, w, h, t) {
    const S = Math.min(w / 33, h / 17), x0 = w / 2 - (w < 480 ? 5.4 : 8.5) * S, y = h / 2, i = Math.sin(t * 3.4), p = -Math.cos(t * 3.4) * .75 * S, out = i > 0; g.fillStyle = '#07080f'; g.fillRect(0, 0, w, h); D.glow(g, x0 + 6 * S, y, 14 * S, [120, 120, 190], .2);
    for (let k = 0; k < 5; k++) { const r = ((t * .55 + k / 5) % 1) * 15; g.beginPath(); g.arc(x0 + 8 * S, y, (5 + r) * S, -.62, .62); g.strokeStyle = 'rgba(111,227,255,' + (.42 * (1 - r / 15)) + ')'; g.lineWidth = 2; g.stroke(); }
    const steel = '#8b93ab'; D.box(g, x0 - 4.4 * S, y - 6 * S, 1.4 * S, 12 * S, 1, D.fade(g, 0, y - 6 * S, 0, y + 6 * S, [D.shade(steel, .4), D.shade(steel, -.5)])); D.box(g, x0 - 3 * S, y - 1.5 * S, 5 * S, 3 * S, 1, D.fade(g, 0, y - 1.5 * S, 0, y + 1.5 * S, [D.shade(steel, .4), D.shade(steel, -.5)])); /* the round magnet, north in front, and a front plate that leads its field across the gap to the middle: inward everywhere */
    [-1, 1].forEach(s => { const b = s < 0 ? y - 6 * S : y + 3.4 * S, c = s < 0 ? y - 6 * S : y + 2.8 * S; U.half(g, x0 - 3 * S, b, 1.5 * S, 2.6 * S, U.BLUE, 0); U.half(g, x0 - 1.5 * S, b, 1.5 * S, 2.6 * S, U.RED, 0); D.box(g, x0, c, 2 * S, 3.2 * S, 1, D.fade(g, 0, c, 0, c + 3.2 * S, [D.shade(steel, .4), D.shade(steel, -.5)])); });
    const cx = x0 + 1 * S + p; [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const a = cx - .8 * S + k * .95 * S, b = y + s * 2.18 * S; D.dot(g, a, b, .5 * S, '#d98a4e'); if (Math.abs(i) > .15) (s * (out ? 1 : -1) < 0 ? U.toward : U.away)(g, a, b, .42 * S, '#ffe9a8'); } g.beginPath(); g.moveTo(cx + 1.7 * S, y + s * 2 * S); g.quadraticCurveTo(cx + 4 * S, y + s * 3 * S, x0 + 7.2 * S + p * .8, y + s * 6.6 * S); g.strokeStyle = '#e9e2cf'; g.lineWidth = .42 * S; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; }); D.line(g, cx + 1.7 * S, y - 2 * S, cx + 1.7 * S, y + 2 * S, '#e9e2cf', .42 * S); D.line(g, x0 + 7.2 * S + p * .8, y - 6.6 * S, x0 + 8.4 * S, y - 7.2 * S, '#56607a', 3); D.line(g, x0 + 7.2 * S + p * .8, y + 6.6 * S, x0 + 8.4 * S, y + 7.2 * S, '#56607a', 3);
    if (Math.abs(i) > .2) U.pull(g, cx + 1.9 * S, y, Math.sign(i) * Math.abs(i) * 4.2 * S, 0, 4.6);
    D.text(g, 'magnet', x0 - 5 * S, y - 4.4 * S, { a: 'right', s: 13, b: 600, c: '#fff' }); D.text(g, 'coil', x0 - 5 * S, y + 2.2 * S, { a: 'right', s: 13, b: 600, c: '#f0b98c' }); D.line(g, x0 - 4.7 * S, y + 2.2 * S, x0 - .4 * S, y + 2.18 * S, 'rgba(240,185,140,.8)', 1.2); D.text(g, 'cone', x0 + 9 * S, y + 6.3 * S, { s: 13, b: 600, c: '#e9e2cf', halo: '#07080f' });
  } }); };
  /* a charge that flies to the right through a field, for the questions */
  const enter = (q, away, label) => L.pic(() => 150, (g, w, h) => { const x = w / 2, y = h / 2; for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) if (i || j) (away ? U.away : U.toward)(g, x + 20 + i * 38, y + j * 44, 6, 'rgba(185,170,255,.75)'); D.charge(g, x - 76, y, 13, q); D.arrow(g, x - 58, y, x + 4, y, D.c.vel, 4); }, label);

  L.stop({
    id: 'push', n: 4, title: 'Always from the side', why: 'What does a magnet do to a charge that flies past?', secs: ['22.4', '22.5', '22.7'], min: 25,
    gist: 'A magnetic field pushes on moving charges, always from the side: at right angles to the motion and to the field. That turns them, but never makes them faster or slower. A wire with a current is pushed in the same way.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A wire stands upright. Seen from above, the field lines around it run clockwise. Which way does the current go?', a: 1, options: [['Up, toward you', 'Point your right thumb up. Seen from above, your fingers curl counterclockwise.'], ['Down, away from you', 'Right. With the thumb down, the fingers of the right hand curl clockwise as you look down on them.'], ['Around the wire, clockwise', 'The field runs around the wire. The current stays inside it.']] } },

      { t: 'guess', ask: 'An electron flies fast across the lines of a magnetic field. What does the field do to it?', a: 2, options: [
        { t: 'It makes the electron faster and faster.', say: 'Many people expect that. But the push comes exactly from the side. Only a push from behind makes something faster.' },
        { t: 'It slows the electron down, just like a brake does.', say: 'A brake pushes against the motion. This push comes exactly from the side, so it takes no speed away.' },
        { t: 'It turns the electron, but does not change its speed.', say: 'Yes. The push comes exactly from the side, and such a push can only turn.' }] },

      { t: 'lab', sim: 'beam', title: 'A beam in a glass bulb', nav: 'The beam', intro: 'In the middle of the bulb, a small gun shoots out electrons. A trace of gas makes their path glow. Two big coils make a field that points toward you or away from you. You can drag the beam.' },

      { t: 'text', title: 'A push that can only turn', verdict: true, body: [
        '<p>A magnetic field pushes on charges that move, and only on them.</p>',
        '<div class="eq">*F* = *qvB* <small>The push on a charge *q* that moves with the speed *v* at right angles to a field *B*. A charge at rest feels no push at all. A charge that flies along the field lines feels none either.</small></div>',
        '<p>The push is always at right angles to the motion. It does no work, so the kinetic energy stays the same. The path becomes a circle:</p>',
        '<div class="eq">*r* = ' + F('*mv*', '*qB*') + ' <small>The radius of the circle, for a charge that flies at right angles to the field. More mass *m* or more speed: a wider circle. A stronger field: a tighter one.</small></div>',
        '<p>Which way does it push? Hold your <b>right hand</b> flat. Your thumb points along the motion and your fingers along the field. The palm pushes a plus charge. A minus charge is pushed the opposite way.</p>',
        palm,
        '<p>Test it with the bulb: motion to the right, field toward you, minus charge. The beam went up.</p>',
        '<p>This is why the aurora glows near the poles. Particles that fly along the field lines feel no push. All others are turned in circles around the lines. So most of them reach the air only near the poles, where the lines go down to the ground.</p>'] },

      { t: 'lab', sim: 'swing', title: 'A push on a wire', nav: 'The rod', intro: 'A copper rod hangs in the gap of a horseshoe magnet. Copper is not magnetic, so nothing happens. Now send a current through it.' },

      { t: 'text', title: 'From one electron to a loudspeaker', body: [
        '<p>In a wire with a current, very many electrons move. The field pushes them all to the same side, and they take the wire along.</p>',
        '<div class="eq">*F* = *I* *L* *B* <small>The push on a wire that crosses the field at right angles. *L* is the length of the wire inside the field (the book writes *ℓ*). If the wire runs along the field, there is no push.</small></div>',
        '<p>For the direction, use the same flat hand. The thumb now points along the current.</p>',
        speaker,
        '<p>A <b>loudspeaker</b> works like this. Its coil sits in a magnet and is glued to a cone. The current changes direction hundreds of times each second. So does the push, and the cone shakes the air. That is the sound.</p>'] },

      { t: 'example', title: 'The coil of a loudspeaker', ask: 'The coil of a loudspeaker is wound from 5.0 m of wire. All of it sits in a field of 1.2 T. How strong is the push when 0.80 A flow through it?', steps: [
        ['The wire crosses the field at right angles everywhere. So this formula fits.', '*F* = *I* *L* *B*'],
        ['Put in the numbers. The whole wire counts, not the size of the coil.', '*F* = 0.80 A \u00d7 5.0 m \u00d7 1.2 T'],
        ['Multiply.', '*F* = 4.8 N'],
        ['That is the weight of half a kilogram. It acts on a coil and a cone of only about 20 grams, so they start to move very fast.', '']] },

      { t: 'faded', ask: 'Electrons leave a gun with 1.2 \u00d7 10^{7} m/s. A field turns them around in half a circle. They hit a target 8.0 cm straight above the gun. (Electron: *m* = 9.11 \u00d7 10^{\u221231} kg, *q* = 1.60 \u00d7 10^{\u221219} C, without the sign.)', lines: [
        { line: 'What is the radius of their path, in cm?', ans: 4, unit: 'cm', traps: [[8, '8.0 cm is the whole width of the half circle.'], [16, 'The radius is smaller than the distance, not bigger.']], hint: 'From the gun to the target it is once across the circle.', steps: ['Once across the circle is two radii.', '*r* = 8.0 cm / 2 = 4.0 cm'] },
        { line: 'How strong is the field, in mT? Use *B* = *mv*/(*qr*).', ans: U.me * 1.2e7 / (U.e * .04) * 1e3, unit: 'mT', traps: [[U.me * 1.2e7 / (U.e * .04), 'That is the field in tesla. 1 T = 1,000 mT.'], [U.me * 1.2e7 / (U.e * 4) * 1e3, 'You left the radius in centimeters. The formula needs meters.'], [U.me * 1.2e7 / (U.e * .08) * 1e3, 'You used 0.080 m. That is the distance to the target, not the radius.']], hint: 'The radius is 0.040 m. Multiply on top, multiply at the bottom, then divide.', steps: ['*B* = ' + F('9.11 \u00d7 10^{\u221231} \u00d7 1.2 \u00d7 10^{7}', '1.60 \u00d7 10^{\u221219} \u00d7 0.040') + ' = 1.71 \u00d7 10^{\u22123} T', '= 1.71 mT'] },
        { line: 'How strong is the push on one electron, in N?', ans: U.e * 1.2e7 * U.me * 1.2e7 / (U.e * .04), unit: 'N', sci: true, traps: [[U.e * 1.2e7 * 1.708e-3 * 1e3, 'You used the field in millitesla. The formula needs tesla.'], [U.e * 1.708e-3, 'The speed is missing. *F* = *qvB*.']], hint: '*F* = *qvB*, with the field in tesla.', steps: ['*F* = 1.60 \u00d7 10^{\u221219} \u00d7 1.2 \u00d7 10^{7} \u00d7 1.71 \u00d7 10^{\u22123}', '= 3.28 \u00d7 10^{\u221215} N'] }] },

      { t: 'practice', make: U.fresh((r, k) => {
        const E19 = '1.60 \u00d7 10^{\u221219}';
        if (k % 3 === 0) {
          if (r() < .5) { const I = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]), l = r.pick([4, 5, 6, 8, 10, 12, 20, 25]), B = r.pick([.2, .3, .4, .5, .6, .8, 1.2]), f = I * l / 100 * B; return { ask: 'A wire crosses a field of ' + L.fix(B, 2) + ' T at right angles. ' + l + ' cm of it lie in the field. The current is ' + I + ' A. How strong is the push, in N?', ans: f, unit: 'N', traps: [[f * 100, 'You left the length in centimeters. The formula needs meters.'], [I * l / 100 / B, 'You divided by the field. Multiply all three.'], [I * B, 'The length is missing.']], hint: '*F* = *ILB*, with the length in meters.', steps: [l + ' cm = ' + L.fix(l / 100, 2) + ' m', '*F* = ' + I + ' \u00d7 ' + L.fix(l / 100, 2) + ' \u00d7 ' + L.fix(B, 2) + ' = ' + L.num(f) + ' N'] }; }
          const l = r.pick([5, 10, 15, 20, 25, 30]), B = r.pick([.2, .3, .4, .5, .8]), I = r.pick([2, 4, 5, 6, 8, 10, 12]), f = +(I * l / 100 * B).toFixed(4), t = L.fix(f, f * 100 % 1 > .001 && f * 100 % 1 < .999 ? 3 : 2); return { ask: l + ' cm of a wire lie across a field of ' + L.fix(B, 2) + ' T. The push on it is ' + t + ' N. How big is the current, in A?', ans: I, unit: 'A', traps: [[I / 100, 'You left the length in centimeters. The formula needs meters.'], [f * l / 100 * B, 'You multiplied everything. Solve *F* = *ILB* for *I* first.'], [1 / I, 'That is upside down.']], hint: 'Solve *F* = *ILB* for the current: *I* = *F*/(*LB*).', steps: ['*I* = ' + F(t, L.fix(l / 100, 2) + ' \u00d7 ' + L.fix(B, 2)) + ' = ' + I + ' A'] };
        }
        if (k % 3 === 1) {
          const [n, q, lo, hi, p, B] = r.pick([['An electron', 1, 10, 90, 6, [.0005, .002, .005, .02]], ['A proton', 1, 10, 90, 5, [.2, .5, .8, 1.5]], ['A helium nucleus with two plus charges', 2, 10, 60, 5, [.2, .5, .8, 1.5]]]), v = r.step(lo, hi, 5) / 10, b = r.pick(B), f = q * U.e * v * 10 ** p * b, bt = b < .1 ? L.fix(b * 1e3, 1) + ' mT' : L.fix(b, 1) + ' T', traps = [[q * U.e * b, 'The speed is missing. *F* = *qvB*.']]; if (q > 1) traps.push([f / 2, 'It has two plus charges, so *q* is 2 \u00d7 ' + E19 + ' C.']); if (b < .1) traps.push([f * 1e3, 'You used millitesla. The formula needs tesla.']); else traps.push([f / b / b, 'You divided by the field. Multiply all three.']);
          return { ask: n + ' flies with ' + L.fix(v, 1) + ' \u00d7 10^{' + p + '} m/s at right angles through a field of ' + bt + '. How strong is the push on it, in N? (*e* = ' + E19 + ' C)', ans: f, unit: 'N', sci: true, traps, hint: '*F* = *qvB*, all in basic units' + (q > 1 ? '. Mind the two charges' : '') + '.', steps: ['*F* = ' + (q > 1 ? '2 \u00d7 ' : '') + E19 + ' \u00d7 ' + L.fix(v, 1) + ' \u00d7 10^{' + p + '} \u00d7 ' + (b < .1 ? L.fix(b, 4).replace(/0+$/, '') : L.fix(b, 1)), '= ' + L.sci(f) + ' N'] };
        }
        const e = r() < .5, v = e ? r.step(5, 40, 5) / 10 : r.step(5, 30, 5) / 10, p = e ? 7 : 6, b = e ? r.pick([1, 1.5, 2, 2.5, 4, 5]) : r.pick([.2, .25, .4, .5, .8]), m = e ? U.me : U.mp, R = m * v * 10 ** p / (U.e * (e ? b / 1e3 : b)) * 100;
        return { ask: (e ? 'An electron' : 'A proton') + ' flies with ' + L.sci(v * 10 ** p, 2) + ' m/s at right angles to a field of ' + (e ? L.fix(b, 1) + ' mT' : L.fix(b, 2) + ' T') + '. What is the radius of its circle, in cm? (*m* = ' + (e ? '9.11 \u00d7 10^{\u221231}' : '1.67 \u00d7 10^{\u221227}') + ' kg, *q* = ' + E19 + ' C' + (e ? ', without the sign' : '') + '.)', ans: R, unit: 'cm', traps: [[R / 100, 'That is the radius in meters. 1 m = 100 cm.'], [2 * R, 'That is once across the circle. The radius is half of it.'], e ? [R / 1e3, 'You used millitesla. The formula needs tesla.'] : [R * b * b, 'You multiplied by the field. It belongs below the line.']], hint: '*r* = *mv*/(*qB*) in meters. Then turn it into centimeters.', steps: ['*r* = ' + F((e ? '9.11 \u00d7 10^{\u221231}' : '1.67 \u00d7 10^{\u221227}') + ' \u00d7 ' + L.sci(v * 10 ** p, 2), E19 + ' \u00d7 ' + (e ? L.fix(b, 1) + ' \u00d7 10^{\u22123}' : L.fix(b, 2))) + ' = ' + L.fix(R / 100, R < 10 ? 4 : 3) + ' m', '= ' + L.num(R) + ' cm'] };
      }) },

      { t: 'check', qs: [
        { ask: 'A proton flies to the right. The magnetic field points away from you (crosses). Which way is the proton pushed?', pic: enter(1, true, 'A plus charge flies to the right. Crosses show a field that points away from you.'), a: 0, fixed: true, options: [['Up', 'Right. Thumb to the right, fingers away from you: the palm faces up.'], ['Down', 'So it would be for an electron, or with the field toward you. Hold your right hand flat and try again.'], ['Away from you, along the field', 'The push never points along the field. It is always at right angles to it.'], ['To the right, so it gets faster', 'The push never points along the motion. It comes from the side.']] },
        { ask: 'You hold a charged ball still in the strong field of a magnet. What does the field do to it?', a: 1, options: [['It pushes the ball toward the north pole.', 'Poles are not charges. An electric field would act on a charge at rest, a magnetic field does not.'], ['Nothing, as long as the ball does not move.', 'Right. *F* = *qvB*, and *v* is zero.'], ['It pushes the ball from the side.', 'That happens only to a charge that moves.']] },
        { ask: 'An electron runs in a circle in a magnetic field, without friction. What happens to its kinetic energy?', a: 2, options: [['It grows with every round, because a force acts all the time.', 'A force does work only if it has a part along the motion. This one has none.'], ['It shrinks, because the electron has to turn all the time.', 'Turning costs no energy if the push comes exactly from the side.'], ['It stays the same.', 'Right. The push is at right angles to the motion and does no work.']] },
        { ask: 'You reverse the current in a loudspeaker coil and also swap the poles of its magnet. What happens to the push?', a: 0, options: [['It points the same way as before.', 'Right. Each change turns the push around, and two turns bring it back.'], ['It turns around.', 'One change turns it around. What does the second change do?'], ['It becomes zero, because the two changes cancel.', 'They cancel in the direction, not in the strength. *I*, *L* and *B* are as big as before.']] }] },

      { t: 'book', secs: ['22.4', '22.7'], look: ['The rule of the right hand. The book uses the same flat hand.', 'Why the direction turns around for a minus charge.', 'What happens when a wire does not cross the field at right angles.'], q: { ask: 'A wire carries 20.0 A. A piece of it, 5.00 cm long, lies between the poles of a strong magnet, at right angles to a field of 1.50 T. How strong is the push, in N?', ans: 1.5, unit: 'N', traps: [[150, 'You left the length in centimeters.'], [30, 'The length is missing.']], hint: '*F* = *ILB*, with 0.0500 m.', steps: ['*F* = 20.0 \u00d7 0.0500 \u00d7 1.50 = 1.50 N'] } },

      { t: 'tell', ask: 'Your friend listens to music and asks: \u201cHow does an electric current become sound?\u201d Explain how a loudspeaker works.', model: 'In the loudspeaker, a coil sits in the field of a magnet. When a current runs through the coil, the field pushes it to one side. When the current turns around, the push turns around too. The music makes the current change its direction hundreds of times each second, so the coil shakes back and forth. It takes the cone along, the cone shakes the air, and we hear that as sound.', points: ['A field pushes on a wire with a current.', 'If the current turns around, the push turns around.', 'The coil moves the cone, and the cone moves the air.'] }
    ]
  });
})();
