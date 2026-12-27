/* Stop 3. The resistance of a wire: length, thickness and metal, and what a long cord does to the voltage. OpenStax 20.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u11, F = L.frac, FIX = { m: 'Cu', len: 20, d: 1 }, R0 = U.ohms('Cu', 20, U.area(1)); /* the wire to compare with: copper, 20 m, 1.0 mm, 0.438 ohms */
  const SPREAD = (() => { const r = L.rng(11), a = []; for (let i = 0; i < 640; i++) a.push(Math.sin(r() * D.TAU) * Math.sqrt(r())); return a; })(); /* where in the round cut each electron sits, seen from the side */
  const ohm = R => L.num(R) + ' \u03a9', near = (a, b) => Math.abs(a - b) < 1e-6;

  /* ---------- two wires on a bench, the lower one belongs to the student ----------
     Each wire is drawn as a thick rod, its length and its thickness on two different scales. The electrons inside are as many as the volume asks for, and with the same push
     on both wires they drift with a speed that goes like 1 / (resistivity x length). So the picture shows both reasons for a small resistance: more lanes, and a faster drift. */
  L.sims.ohmmeter = lab => {
    let G = null, held = null; const go = { fix: 0, own: 0 }, R = () => U.ohms(lab.v.m, lab.v.len, U.area(lab.v.d)), own = () => ({ m: lab.v.m, len: lab.v.len, d: lab.v.d }), is = (m, len, d) => (!m || lab.v.m === m) && (!len || near(lab.v.len, len)) && (!d || near(lab.v.d, d)), same = () => Math.abs(R() / R0 - 1) < .02;
    const drift = o => 34 * (20 / o.len) * (U.METAL.Cu[1] / U.METAL[o.m][1]);
    const geo = (w, h) => { if (G && G.w === w && G.h === h) return G; const sm = w < 600, rm = Math.min(sm ? 35 : 60, h * .131), x0 = sm ? 22 : 40, x1 = w - (sm ? 44 : 74), f = (h - 290) / 110, y1 = 43 + 15 * f, t2 = y1 + 62 + 22 * f, y2 = t2 + 20 + rm + 4 * f; G = { w, h, sm, rm, x0, x1, y1, t2, y2, b1: y1 + 32 + 12 * f, b2: y2 + rm + 23 + 6 * f, yr: h - 25, X: q => x0 + (x1 - x0) * q / 100, r: d => rm * d / 4 }; return G; };
    const rod = (g, y, by, o, shift, mine) => {
      const { x0, X, r } = G, c = U.METAL[o.m][2], xe = X(o.len), q = r(o.d), rx = q * .3 + 1.6, len = xe - x0, n = Math.round(.44 * U.area(o.d) * o.len), bw = 84, lead = (x, yy, bx, col) => { g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x, by - 6, bx, yy + 6, bx, by - 11); g.strokeStyle = col; g.lineWidth = 2; g.stroke(); };
      const body = () => { g.beginPath(); g.moveTo(x0, y - q); g.lineTo(xe, y - q); g.ellipse(xe, y, rx, q, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(x0, y + q); g.ellipse(x0, y, rx, q, 0, Math.PI / 2, Math.PI * 1.5); g.closePath(); };
      lead(x0 + 2, y + q * .8, x0 + 14, D.c.minus); lead(xe, y + q * .8, x0 + bw - 16, D.c.plus); body(); g.fillStyle = D.fade(g, 0, y - q, 0, y + q, [[0, D.shade(c, .1)], [.22, D.shade(c, .55)], [.5, c], [1, D.shade(c, -.55)]]); g.fill();
      g.save(); body(); g.clip(); for (let i = 0; i < n; i++) { const y0 = y + q * .84 * SPREAD[i % 640], x = x0 + ((i * .6180340 % 1) * len + shift) % len; D.dot(g, x, y0, 2.7, 'rgba(6,14,46,.7)'); D.dot(g, x, y0, 1.75, '#a9ccff'); } g.restore();
      g.beginPath(); g.ellipse(xe, y, rx, q, 0, 0, D.TAU); g.fillStyle = D.fade(g, xe - rx, y - q, xe + rx, y + q, [D.shade(c, .5), D.shade(c, -.1)]); g.fill(); g.strokeStyle = D.shade(c, .65); g.lineWidth = 1.2; g.stroke(); D.lcd(g, x0 + bw / 2 - 2, by, ohm(U.ohms(o.m, o.len, U.area(o.d))), { w: bw, s: 15, c: mine ? '#8ff5c8' : '#7fbfa6' });
    };
    return {
      controls: [
        { k: 'm', type: 'pick', name: 'Metal', def: 'Cu', options: Object.keys(U.METAL).map(m => [m, U.METAL[m][0]]) },
        { k: 'len', name: 'Length', min: 10, max: 100, step: 5, jump: 5, def: 60, unit: 'm', dec: 0 },
        { k: 'd', name: 'Diameter', min: .5, max: 4, step: .05, jump: .05, def: 1, unit: 'mm', dec: 2 }],
      meters: [{ name: 'Fixed wire', val: () => ohm(R0) }, { name: 'Your wire', val: () => ohm(R()) }, { name: 'Yours / fixed', val: () => L.num(R() / R0) }],
      tasks: [
        { id: 'long', ask: 'The upper wire stays as it is. Make your wire twice as long, with the same metal and thickness. What happens to its resistance?', when: () => is('Cu', 40, 1), hold: .9, say: 'Twice the length, twice the resistance. The same push has to move the charge through twice as much metal.' },
        { id: 'thick', ask: 'Back to 20 m. Now make your wire twice as <b>thick</b> as the fixed one.', hint: 'Twice as thick means twice the diameter: 2.00 mm.', when: () => is('Cu', 20, 2), hold: .9, say: 'A quarter, not half. Twice the diameter gives four times the area, and that is room for four times as many electrons side by side.' },
        { id: 'both', ask: 'You need 80 m of copper wire, but its resistance must be the same as that of the fixed wire. How thick must it be?', hint: 'It is four times as long, so it needs four times the area. Which diameter gives that?', when: () => is('Cu', 80) && same(), hold: .9, say: '2.00 mm, only twice the diameter. Four times the length needs four times the area, and twice the diameter gives just that.' },
        { id: 'alu', ask: 'Most power lines are made of aluminum. Build a 20 m aluminum wire with the same resistance as the copper one.', hint: 'Aluminum resists more than copper. Make the wire a little thicker until the two meters show almost the same.', when: () => is('Al', 20) && same(), hold: .9, say: '1.25 mm instead of 1.00 mm. It is thicker, but still only half as heavy, and much cheaper.' },
        { id: 'hot', ask: 'Which metal belongs in the glowing part of a toaster? Find the one that gives the most resistance with 20 m and 1.00 mm.', hint: 'Set 20 m and 1.00 mm. Then try the metals one after the other.', when: () => is('Ni', 20, 1), hold: .9, say: 'Nichrome, with 58 times the resistance of copper. A short piece is enough, and it does not burn up when it glows.' }],
      height: w => w < 600 ? 330 : 400,
      describe: () => 'Two wires with an ohmmeter each. The fixed wire is copper, 20 meters long and 1 millimeter thick, with ' + L.num(R0) + ' ohms. Your wire is ' + U.METAL[lab.v.m][0].toLowerCase() + ', ' + lab.v.len + ' meters long and ' + L.fix(lab.v.d, 2) + ' millimeters thick, with ' + L.num(R()) + ' ohms.',
      tick(dt) { if (L.calm()) return false; go.fix += drift(FIX) * dt; go.own += drift(own()) * dt; return true; },
      grab(x, y, w, h, reach) { geo(w, h); const xe = G.X(lab.v.len), q = G.r(lab.v.d), m = reach * .45; if (Math.hypot(x - xe - q * .3 - 15, y - G.y2) < 13 + m) return 'len'; return Math.hypot(x - (G.x0 + xe) / 2, y - G.y2 + q) < 12 + m ? 'd' : null; },
      drag(q, x, y, w, h) {
        geo(w, h); if (!held) { held = q === 'len' ? G.X(lab.v.len) - x : G.r(lab.v.d) - (G.y2 - y); return; }
        if (q === 'len') { const v = Math.max(10, Math.min(100, Math.round((x + held - G.x0) / (G.x1 - G.x0) * 20) * 5)); if (v !== lab.v.len) lab.set('len', v, true); } else { const v = +(Math.max(.5, Math.min(4, Math.round((G.y2 - y + held) / G.rm * 80) / 20))).toFixed(2); if (v !== lab.v.d) lab.set('d', v, true); }
      },
      drop() { held = null; },
      draw(g, w, h) {
        geo(w, h); const { sm, x0, X, y1, y2, t2, yr, r } = G, o = own(), xe = X(o.len), name = q => U.METAL[q.m][0].toLowerCase() + ', ' + q.len + ' m, ' + L.fix(q.d, 2) + ' mm', f = sm ? 13 : 14, cut = q => (sm ? 'area ' : 'cross section: ') + L.num(U.area(q.d)) + ' mm\u00b2';
        D.text(g, 'Fixed: ' + name(FIX), x0 - 6, y1 - 27, { s: f, b: 600 }); D.text(g, cut(FIX), w - 12, y1 - 27, { s: f, a: 'right' }); D.text(g, 'Yours: ' + name(o), x0 - 6, t2, { s: f, b: 600, c: '#fff' }); D.text(g, cut(o), w - 12, t2, { s: f, a: 'right', c: '#fff' });
        D.line(g, X(20), y1 + 14, X(20), t2 - 12, 'rgba(255,255,255,.2)', 1, [3, 4]); D.line(g, xe, y2 + r(o.d), xe, yr, 'rgba(255,255,255,.3)', 1, [3, 4]); rod(g, y1, G.b1, FIX, go.fix, false); rod(g, y2, G.b2, o, go.own, true);
        D.handle(g, xe + r(o.d) * .3 + 15, y2, 'x', { r: 10.5 }); D.handle(g, (x0 + xe) / 2, y2 - r(o.d), 'y', { r: 10.5 });
        D.line(g, X(0), yr, X(100), yr, '#8b90a8', 1.4); for (let q = 0; q <= 100; q += 10) { D.line(g, X(q), yr, X(q), yr + (q % 20 ? 4 : 7), '#8b90a8', 1.2); if (q % 20 === 0) D.text(g, q + (q === 100 ? ' m' : ''), X(q), yr + 16, { a: 'center', s: 12.5 }); }
      }
    };
  };

  /* ---------- a heater at the end of an extension cord ---------- */
  const AMP = 10, WALL = 120, MELT = 110;
  L.sims.cord = lab => {
    let on = false, T = 20, t = 0, wait = 0; const R = () => U.ohms('Cu', 2 * lab.v.len, U.area(U.GAUGE[lab.v.g])), lost = () => AMP * R(), open = () => !!lab.memo.t.lost;
    /* warmth: watts in each meter of cord. In the open air a meter loses its heat easily, on a full reel it hardly can. Rough values. */
    const end = () => on ? 20 + AMP * AMP * R() / lab.v.len * (lab.v.reel ? 30 : 6) : 20;
    const off = say => { on = false; lab.ctl.go.b.textContent = 'Switch on'; if (say) lab.note(say, 'no'); };
    const press = () => {
      if (on) { off(); lab.note(''); return; } const q = lab.v.said, x = lost();
      if (!open()) {
        if (lab.v.g !== '18' || lab.v.len !== 30) { lab.note('For the first task, take gauge 18 and 30 m.', 'no'); return; } if (!q) { lab.note('First work out how many volts get lost in the cord, and type them in.', 'no'); return; }
        if (Math.abs(q - x) > .35) { lab.note(Math.abs(q - AMP / R()) < .3 ? 'You divided the current by the resistance. Ohm\u2019s law says *V* = *I* *R*.' : Math.abs(q - x / 2) < .3 ? 'That is the loss in one wire only. The current goes there and back, through both wires.' : Math.abs(q - (WALL - x)) < .6 ? 'That is what is left for the heater. How much is lost on the way?' : q < .2 ? 'You divided. The bigger the resistance, the more volts get lost.' : 'Not yet. The cord is a resistor of 1.26 \u03a9, and 10 A flow through it. Use *V* = *I* *R*.', 'no'); return; }
      }
      on = true; lab.ctl.go.b.textContent = 'Switch off'; wait = .8; lab.note('');
    };
    return {
      controls: [
        { k: 'g', type: 'pick', name: 'Gauge of the wires in the cord', def: '18', options: [['18', '18'], ['16', '16'], ['14', '14'], ['12', '12']] },
        { k: 'len', name: 'Length of the cord', min: 5, max: 50, step: 5, jump: 5, def: 30, unit: 'm', dec: 0 },
        { k: 'said', name: 'Volts lost, your result', min: 0, max: 120, step: .1, jump: .5, def: 0, unit: 'V', dec: 1, typed: true },
        { k: 'reel', type: 'check', name: 'Leave the cord on its reel', def: false },
        { k: 'go', type: 'button', name: 'Switch on', main: true, press }],
      change(k) { if (k === 'g' || k === 'len' || k === 'reel') { if (on) off(); lab.note(''); if (T > 60) T = 60; } },
      meters: [{ name: 'Lost in cord', val: () => open() ? L.fix(on ? lost() : 0, 1) + '\u00a0V' : '?' }, { name: 'At the heater', val: () => open() ? on ? L.fix(WALL - lost(), 1) + '\u00a0V' : '0\u00a0V' : '?' }, { name: 'Cord', val: () => Math.round(T) + '\u00a0\u00b0C' }],
      tasks: [
        { id: 'lost', ask: 'The two wires of this 30 m cord have a resistance of 1.26 \u03a9 together. The heater draws 10 A. How many volts get lost in the cord? Type your result, then switch on.', hint: 'The cord is a resistor like any other: *V* = *I* *R*.', say: '12.6 V get lost, so only 107.4 V reach the heater. The cord itself becomes a weak heater.' },
        { id: 'best', ask: 'Now find the <b>thinnest</b> cord of 30 m that loses no more than 5 V, and switch on.', hint: 'Keep 30 m and try one gauge after the other. A smaller number means a thicker wire.', say: 'Gauge 14 loses only 4.9 V. Gauge 16 would lose 7.9 V. With 40 m even gauge 14 would lose 6.6 V: a longer cord needs a thicker wire.' },
        { id: 'reel', ask: 'Take 30 m of gauge 18 again, but leave the cord on its reel. Switch on and watch the cord.', hint: 'The temperature is shown below the picture. Give it a few seconds. The clock runs faster here.', say: 'The plastic melts. On the reel the heat cannot get out. Always unroll a cord before a big tool runs on it.' }],
      height: w => w < 600 ? 330 : 390,
      describe: () => 'An outlet with 120 volts, a cord of ' + lab.v.len + ' meters with gauge ' + lab.v.g + (lab.v.reel ? ', rolled up on its reel,' : '') + ' and a heater that is ' + (on ? 'on' : 'off') + '.' + (open() && on ? ' The cord loses ' + L.fix(lost(), 1) + ' volts.' : '') + ' The cord has ' + Math.round(T) + ' degrees Celsius.',
      tick(dt) {
        const e = end(); T += (e - T) * Math.min(1, dt * (on ? .55 : .8)); if (on) { t += dt; if (wait > 0 && (wait -= dt) <= 0) { if (!open()) lab.hit('lost'); else if (lab.v.len === 30 && !lab.v.reel && !lab.memo.t.best) { if (lab.v.g === '14') lab.hit('best'); else lab.note(lab.v.g === '12' ? 'Only 3.1 V get lost. That works, but a thinner cord is good enough too.' : L.fix(lost(), 1) + ' V get lost with gauge ' + lab.v.g + '. That is more than 5 V.', 'no'); } } if (T > MELT) { off(); lab.memo.melt = 1; if (lab.v.g === '18') lab.hit('reel'); } }
        return on || Math.abs(e - T) > .3;
      },
      draw(g, w, h) {
        const sm = w < 600, k = Math.min(1.3, h / 300), y = Math.round(h * .69), xw = sm ? 58 : 110, len = lab.v.len, hs = 34 * k, xh = xw + 34 + (w - xw - 34 - hs - (sm ? 14 : 40)) * (lab.v.reel ? .62 : len / 50), V = on ? lost() : 0, show = open() && on, heat = q => D.mixed('#59607c', '#ff5a2a', (q - 28) / 75), cc = heat(T), out = lab.v.reel ? heat(20 + (T - 20) / 5) : cc, gd = U.GAUGE[lab.v.g];
        D.stars(g, w, y * .8, sm ? 26 : 60, 'cord'); D.ground(g, 0, w, y, { depth: h * .3 });
        /* the house with its outlet */
        D.box(g, -12, y - 128 * k, xw + 12, 128 * k, 3, D.fade(g, 0, y - 128 * k, 0, y, ['#3a3042', '#231d2b']), '#5d5068', 1.2); const ww = Math.min(34, xw * .55); D.glow(g, xw * .45, y - 92 * k, 60 * k, [255, 200, 110], .35); D.box(g, xw * .45 - ww / 2, y - 112 * k, ww, 36 * k, 2, '#ffd98a'); D.line(g, xw * .45, y - 112 * k, xw * .45, y - 76 * k, '#7a5d33', 2); D.line(g, xw * .45 - ww / 2, y - 94 * k, xw * .45 + ww / 2, y - 94 * k, '#7a5d33', 2);
        const ox = xw - 15 * k, oy = y - 34 * k; D.box(g, ox - 9 * k, oy - 12 * k, 18 * k, 24 * k, 3, '#e6e9f4', '#8b90a8', 1); [-4, 4].forEach(q => D.line(g, ox + q * k * .7, oy - 6 * k, ox + q * k * .7, oy, '#2a2d3f', 2));
        /* the cord: loops on the ground, or wound on its reel */
        const th = 2.6 + gd * 1.9, pts = [[ox, oy + 3], [ox + 4, oy + 14 * k], [xw + 12, y - 3]], x2 = xh - hs * .5, rx = xw + (xh - xw) * .5, rr = 26 * k; if (T > 60) D.glow(g, lab.v.reel ? rx : (xw + xh) / 2, lab.v.reel ? y - rr : y, lab.v.reel ? rr * 2.6 : (xh - xw) * .6, [255, 90, 40], Math.min(.55, (T - 60) / 100));
        if (lab.v.reel) { pts.push([rx - rr * .4, y - 3]); D.path(g, pts, out, th); D.path(g, [[rx + rr * .4, y - 3], [x2, y - 3], [x2 + 8, y - 12 * k]], out, th); D.dot(g, rx, y - rr, rr, '#262a3f'); for (let i = 0; i < 6; i++) D.ring(g, rx, y - rr, rr * (.42 + .1 * i), D.shade(cc.startsWith('rgb') ? '#' + cc.match(/\d+/g).map(q => (+q).toString(16).padStart(2, '0')).join('') : cc, i % 2 ? .16 : -.2), rr * .1); D.ring(g, rx, y - rr, rr, '#aab0c8', 2.4); D.dot(g, rx, y - rr, rr * .3, '#aab0c8'); if (T > 85) for (let i = 0; i < 5; i++) { const u = (t * .35 + i / 5) % 1; D.glow(g, rx + Math.sin(i * 2 + u * 5) * 9, y - rr * 2 - u * 60 * k, 9 + 16 * u, [190, 190, 200], .32 * (1 - u)); } }
        else { const n = Math.max(1, Math.round((x2 - xw - 12) / 26)); for (let i = 1; i < n * 8; i++) { const u = i / (n * 8); pts.push([xw + 12 + (x2 - xw - 12) * u, y - 3 - Math.abs(Math.sin(u * n * Math.PI)) * 5]); } pts.push([x2, y - 3], [x2 + 8, y - 12 * k]); D.path(g, pts, '#0c0e18', th + 2.4); D.path(g, pts, cc, th); }
        /* the heater */
        if (on) D.glow(g, xh + hs * .45, y - hs * .6, hs * 2.4, [255, 120, 50], .6); D.box(g, xh - hs * .42, y - hs * 1.25, hs * 1.7 > w - xh ? w - xh + hs * .3 : hs * 1.7, hs * 1.2, 5, '#2b2f45', '#8a90ab', 1.4); for (let i = 0; i < 4; i++) D.line(g, xh - hs * .22, y - hs * (1.02 - .24 * i), xh + hs * 1.06, y - hs * (1.02 - .24 * i), on ? '#ffb27a' : '#5b607a', on ? 3.4 : 2.4);
        /* the voltage between the two wires, all along the cord. The scale is stretched: it starts at 95 V. */
        const yt = sm ? 26 : 34, S = (y - hs * 1.25 - 26 - yt) / 26, xa = xw + 8, xb = xh + hs * .4; if (!on) D.text(g, 'the heater is off', Math.max(xa + 62, (xa + xb) / 2), yt + 26, { a: 'center', s: 13 }); else if (!show) D.text(g, 'the voltmeters are covered', (xw + w) / 2, yt + 20, { a: 'center', s: 13 });
        if (show) { D.line(g, xa, yt, xb + 8, yt, 'rgba(111,227,255,.45)', 1.2, [4, 5]); D.path(g, lab.v.reel ? [[xa, yt], [rx - 12, yt + V * S * .08], [rx + 12, yt + V * S * .92], [xb, yt + V * S]] : [[xa, yt], [xb, yt + V * S]], D.c.beam, 3); D.dot(g, xa, yt, 4, D.c.beam); D.dot(g, xb, yt + V * S, 4, D.c.beam); D.text(g, '120 V', xa, yt - 13, { s: 14, b: 700, c: '#fff' }); if (xb > xa + 130) D.text(g, 'stretched scale', xa, yt + V * S + 15, { s: 12.5 }); if (V * S > 20) D.arrow(g, xb, yt + 2, xb, yt + V * S - 6, D.c.rose, 2); D.text(g, L.fix(WALL - V, 1) + ' V', Math.min(w - 8, xb + 26), yt + V * S + 15, { a: 'right', s: 14, b: 700, c: '#fff', halo: '#000' }); const near = xb < xa + 110; D.text(g, L.fix(V, 1) + ' V lost', near ? xb + 14 : Math.min(w - 8, xb + 26), yt - (near ? 0 : 13), { a: near ? 'left' : 'right', s: 13.5, b: 600, c: D.c.rose, halo: '#000' }); }
        /* the cord cut open */
        const qx = sm ? w * .5 : w * .5, qy = (y + h) / 2 + 5, s = 9.5 * k, dw = gd * s; D.box(g, qx - 34 * k, qy - 17 * k, 68 * k, 34 * k, 17 * k, '#1c2033', cc, 3); [-1, 1].forEach(q => { D.dot(g, qx + q * 15 * k, qy, dw / 2 + 3, '#3a4061'); D.dot(g, qx + q * 15 * k, qy, dw / 2, D.fade(g, 0, qy - dw / 2, 0, qy + dw / 2, ['#eab086', '#9a5429'])); }); D.text(g, 'there', qx - 40 * k, qy, { a: 'right', s: 13 }); D.text(g, 'and back', qx + 40 * k, qy, { s: 13 }); D.text(g, len + ' m', w - 10, h - 14, { a: 'right', s: 13, b: 600, c: '#fff' }); D.text(g, 'gauge ' + lab.v.g, 10, h - 14, { s: 13, b: 600, c: '#fff' });
      }
    };
  };

  L.stop({
    id: 'wire', n: 3, title: 'Long, thin and hot', why: 'Why does a long thin cord get warm, while a short thick one stays cool?', secs: ['20.3'], min: 25,
    gist: 'A wire resists more when it is long, thin, or made of a poor conductor. A long thin cord takes part of the voltage and gets warm.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A heater draws 5.0 A from 120 V. What is its resistance?', ans: 24, unit: '\u03a9', traps: [[600, 'You multiplied. Resistance is volts for each ampere.'], [5 / 120, 'That is upside down.']], hint: '*R* = *V* / *I*', steps: ['*R* = 120 V / 5.0 A = 24 \u03a9'] } },

      { t: 'guess', ask: 'Two copper wires are equally long. One is twice as thick as the other: it has twice the diameter. The resistance of the thick wire is', a: 1, options: [
        { t: 'half as big', say: 'The thick wire does resist less. But it is a quarter, not half. Twice the diameter gives four times the area, and the area counts.' },
        { t: 'a quarter as big', say: 'Yes. Twice the diameter gives four times the area, so four times as many electrons can move side by side.' },
        { t: 'twice as big', say: 'It is the other way around. More metal side by side means more room for the electrons, so a thick wire resists less: only a quarter as much.' }] },

      { t: 'lab', sim: 'ohmmeter', title: 'What makes a wire resist?', intro: 'Two wires, each with a meter that reads its resistance. Both get the same push, so you can watch the electrons get through. Drag the round handles, or use the sliders. The <b>cross section</b> is the round face you see when you cut the wire. The thickness is drawn much larger than the length.' },

      { t: 'text', title: 'Length, area, metal', verdict: true, body: [
        '<p>Think of a crowd that walks through a hallway. A longer hallway holds it back more. A wider one lets more people walk side by side. A wire works the same way:</p><div class="eq">*R* = ' + F('*\u03c1* *L*', '*A*') + ' <small>Resistance is the resistivity of the metal times the length, divided by the area of its cross section.</small></div><p>In unit 5 the Greek letter *\u03c1* (rho) was the density. Here it is the <b>resistivity</b>. It belongs to the metal, not to the piece of wire.</p>',
        host => host.append(L.table('Resistivity of some metals', ['Metal', 'Resistivity in \u03a9\u00b7m', '1 m of wire with 1 mm^{2}'], [['Silver', '1.59 \u00d7 10^{\u22128}', '0.0159 \u03a9'], ['Copper', '1.72 \u00d7 10^{\u22128}', '0.0172 \u03a9'], ['Aluminum', '2.65 \u00d7 10^{\u22128}', '0.0265 \u03a9'], ['Tungsten', '5.6 \u00d7 10^{\u22128}', '0.056 \u03a9'], ['Iron', '9.71 \u00d7 10^{\u22128}', '0.0971 \u03a9'], ['Nichrome', '100 \u00d7 10^{\u22128}', '1.00 \u03a9']])),
        '<p>These values hold at room temperature. A hot metal wire resists more, as you saw with the lamp.</p>'] },

      { t: 'lab', sim: 'cord', title: 'The heater at the end of the cord', nav: 'The cord', intro: 'Fire departments say: never plug a heater into an extension cord. Find out why. The current goes out in one copper wire and comes back in the other. The <b>gauge</b> tells how thick they are: a smaller number means a thicker wire. The line in the sky shows the voltage between the two wires, all along the cord. Its scale is stretched: it starts at about 95 V, not at zero.' },

      { t: 'text', title: 'Lost on the way', body: ['<p>A cord is a resistor too, only a small one. To push 10 A through it takes some of the volts, and they are missing at the end:</p><div class="eq">lost voltage = *I* \u00d7 *R*_{cord}</div><p>The energy that is lost turns into heat in the cord. If the cord lies open, the air carries this heat away. On a reel, layer on layer, the heat stays inside until the plastic gets soft.</p><p>So take a thick cord for a long distance, and unroll it all the way. For a heater at home, do not use a cord at all: plug it straight into the wall. It draws a big current for hours. A machine that gets too few volts also suffers: a drill turns weakly, and its motor can get too hot.</p>'] },

      { t: 'example', title: 'Power for a shed', ask: 'A shed stands 25 m from the house. The copper wires to it have a cross section of 2.5 mm^{2}. A machine in the shed draws 8.0 A. How many volts get lost on the way?', steps: [
        ['The current goes there and back. So the wire is twice as long as the distance.', '*L* = 2 \u00d7 25 m = 50 m'],
        ['Change the area to square meters. 1 mm^{2} is 10^{\u22126} m^{2}.', '*A* = 2.5 \u00d7 10^{\u22126} m^{2}'],
        ['Put everything into the formula for a wire.', '*R* = ' + F('1.72 \u00d7 10^{\u22128} \u00d7 50', '2.5 \u00d7 10^{\u22126}') + ' \u03a9 = 0.344 \u03a9'],
        ['Now Ohm\u2019s law gives the lost voltage.', '*V* = *I* *R* = 8.0 A \u00d7 0.344 \u03a9 = 2.75 V']] },

      { t: 'faded', ask: 'An aluminum wire is 300 m long and has a cross section of 6.0 mm^{2}. The resistivity of aluminum is 2.65 \u00d7 10^{\u22128} \u03a9\u00b7m.', lines: [
        { line: 'Its resistance:', ans: 2.65e-8 * 300 / 6e-6, unit: '\u03a9', traps: [[2.65e-8 * 6e-6 / 300, 'You turned length and area around. A long wire must resist more.'], [2.65e-8 * 300 / 6, 'The area is still in square millimeters. 6.0 mm^{2} is 6.0 \u00d7 10^{\u22126} m^{2}.']], hint: '*R* = *\u03c1* *L* / *A*, with the area in m^{2}.', steps: ['*R* = 2.65 \u00d7 10^{\u22128} \u00d7 300 / (6.0 \u00d7 10^{\u22126}) \u03a9 = 1.325 \u03a9'] },
        { line: 'A current of 4.0 A flows through it. The voltage lost in the wire is:', ans: 4 * 1.325, unit: 'V', traps: [[4 / 1.325, 'You divided. Every ampere takes 1.325 V, so multiply.'], [1.325 / 4, 'You divided. More current loses more volts.']], hint: '*V* = *I* *R*', steps: ['*V* = 4.0 A \u00d7 1.325 \u03a9 = 5.30 V'] },
        { line: 'A new wire of the same length and metal has twice the diameter. Its resistance is:', ans: 1.325 / 4, unit: '\u03a9', traps: [[1.325 / 2, 'You halved it. How many times bigger is the area when the diameter doubles?'], [1.325 * 4, 'A thicker wire resists less, not more.'], [1.325 * 2, 'A thicker wire resists less, not more.']], hint: 'Twice the diameter gives four times the area.', steps: ['*R* = 1.325 \u03a9 / 4 = 0.331 \u03a9'] }] },

      { t: 'practice', make(r, k) {
        if (k % 3 === 0) {
          const [m, rho, Ls] = r.pick([['copper', 1.72, [20, 30, 40, 50, 60, 80]], ['aluminum', 2.65, [100, 150, 200, 250, 400]], ['iron', 9.71, [10, 20, 30, 40]]]), l = r.pick(Ls), A = r.pick([1.5, 2.5, 4, 6]), R = rho * 1e-8 * l / (A * 1e-6), a = L.num(A, 2);
          return { ask: 'A wire made of ' + m + ' is ' + l + ' m long. Its cross section is ' + a + ' mm^{2}. The resistivity of ' + m + ' is ' + rho + ' \u00d7 10^{\u22128} \u03a9\u00b7m. What is the resistance of the wire?', ans: R, unit: '\u03a9', traps: [[rho * 1e-8 * l / A, 'The area is still in mm^{2}. Use ' + a + ' \u00d7 10^{\u22126} m^{2}.'], [rho * 1e-8 * A * 1e-6 / l, 'You turned length and area around. A long wire resists more.'], [rho * 1e-8 * l * A * 1e-6, 'You multiplied by the area. A thick wire resists less, so divide by it.']], hint: '*R* = *\u03c1* *L* / *A*. Change the area to m^{2} first: 1 mm^{2} is 10^{\u22126} m^{2}.', steps: ['*R* = *\u03c1* *L* / *A*', '*R* = ' + rho + ' \u00d7 10^{\u22128} \u00d7 ' + l + ' / (' + a + ' \u00d7 10^{\u22126}) \u03a9 = ' + L.num(R) + ' \u03a9'] };
        }
        if (k % 3 === 1) {
          const R = r.pick([.4, .6, .8, 1.2, 1.6, 2.4]), d = r.pick([2, 3]), thin = r() < .4, n = r.pick([2, 3, 5, 6].filter(q => !thin || q !== d)), f = n * (thin ? d * d : 1 / (d * d)), a = R * f, times = { 2: 'twice', 3: 'three times', 5: 'five times', 6: 'six times' }; if (Math.abs(n * (thin ? d : 1 / d) - 1) < .01 || Math.abs(f - 1) < .01) return { ask: 'A wire has a resistance of ' + L.num(R, 2) + ' \u03a9. Another wire of the same metal and length has twice its diameter. What is the resistance of the other wire?', ans: R / 4, unit: '\u03a9', traps: [[R / 2, 'Twice the diameter gives <b>four</b> times the area.'], [R * 4, 'A thicker wire resists less.'], [R * 2, 'A thicker wire resists less.']], hint: 'How much bigger is its area?', steps: ['four times the area, so a quarter of the resistance', '*R* = ' + L.num(R, 2) + ' \u03a9 / 4 = ' + L.num(R / 4) + ' \u03a9'] };
          return { ask: 'A wire has a resistance of ' + L.num(R, 2) + ' \u03a9. Another wire of the same metal is ' + times[n] + ' as long and has ' + (thin ? 'only ' + (d === 2 ? 'half' : 'a third of') + ' the diameter' : times[d] + ' the diameter') + '. What is its resistance?', ans: a, unit: '\u03a9', traps: [[R * n * (thin ? d : 1 / d), 'You used the diameter as it is. The <b>area</b> counts, and it changes by ' + d + ' \u00d7 ' + d + '.'], [R * n * (thin ? 1 / (d * d) : d * d), thin ? 'A thinner wire resists more, not less.' : 'A thicker wire resists less, not more.'], [R * n, 'You used only the length. What does the diameter do?'], [R * (thin ? d * d : 1 / (d * d)), 'You used only the diameter. What does the length do?']], hint: 'Do it in two steps: first the length, then the area.', steps: ['length: ' + L.num(R, 2) + ' \u03a9 \u00d7 ' + n + ' = ' + L.num(R * n) + ' \u03a9', 'area: ' + d + ' \u00d7 ' + d + ' = ' + d * d + ' times ' + (thin ? 'smaller' : 'bigger') + ', so ' + (thin ? 'multiply' : 'divide') + ' by ' + d * d, '*R* = ' + L.num(a) + ' \u03a9'] };
        }
        const [what, U0, lo, hi] = r.pick([['A saw', 120, 8, 15], ['A vacuum cleaner', 120, 6, 12], ['A water pump', 120, 6, 12], ['A welding machine', 240, 20, 30]]), R = r.pick(U0 > 200 ? [.08, .12, .18] : [.12, .18, .25, .32, .4, .55]), I = r.step(lo, hi, 1), V = I * R, left = r() < .5;
        return left ? { ask: what + ' draws ' + I + ' A through a cord. The two wires of the cord have ' + L.num(R, 2) + ' \u03a9 together. The outlet gives ' + U0 + ' V. How many volts reach the machine?', ans: U0 - V, unit: 'V', abs: .55, traps: [[V, 'That is what gets lost in the cord. How much is left?'], [U0 + V, 'The cord takes volts away. It does not add any.']], hint: 'First the lost volts, *V* = *I* *R*. Then take them away from ' + U0 + ' V.', steps: ['lost: *V* = ' + I + ' A \u00d7 ' + L.num(R, 2) + ' \u03a9 = ' + L.num(V) + ' V', 'left: ' + U0 + ' V \u2212 ' + L.num(V) + ' V = ' + L.fix(U0 - V, 1) + ' V'] }
          : { ask: what + ' draws ' + I + ' A through a cord. The two wires of the cord have ' + L.num(R, 2) + ' \u03a9 together. How many volts get lost in the cord?', ans: V, unit: 'V', traps: [[I / R, 'You divided. Every ampere takes ' + L.num(R, 2) + ' V, so multiply.'], [2 * V, 'The ' + L.num(R, 2) + ' \u03a9 already count both wires.'], [R / I, 'You divided. More current loses more volts.']], hint: '*V* = *I* *R*, with the resistance of the cord.', steps: ['*V* = *I* *R* = ' + I + ' A \u00d7 ' + L.num(R, 2) + ' \u03a9 = ' + L.num(V) + ' V'] };
      } },

      { t: 'check', qs: [
        { ask: 'Which change makes the resistance of a wire four times as big?', a: 2, options: [['Half the length', 'A shorter wire resists less. And half the length changes it by a factor of two only.'], ['Twice the diameter', 'That gives four times the area, so a quarter of the resistance. You need the opposite.'], ['Half the diameter', 'Right. The area is only a quarter, so the electrons have a quarter of the room.']] },
        { ask: 'You cut a wire in the middle and lay the two halves side by side, so that they work as one thick wire. Its resistance is now', a: 0, options: [['a quarter of what it was', 'Right. Half the length halves it, and twice the area halves it again.'], ['half of what it was', 'That is only the length. Now two wires share the current. What does this do?'], ['the same, because it is the same metal', 'The metal is the same, but its shape has changed: shorter and thicker.']] },
        { ask: 'The wires in a toaster glow, but its cord hardly gets warm. The same current flows through both. Why?', a: 1, options: [['The current is used up in the toaster.', 'The current is the same all the way around. Compare the wires themselves.'], ['The wires in the toaster have a much bigger resistance.', 'Right. They are thin and made of nichrome, so they take nearly all the volts, and the heat appears there.'], ['The cord is covered with plastic, and plastic keeps the heat out.', 'Plastic keeps heat in, not out. Look for a difference in resistance.']] },
        { ask: 'An extension cord is rolled up on a reel. Why should you unroll it before you run a powerful tool with it?', a: 1, options: [['A rolled up wire has more resistance.', 'Rolling does not change length, area or metal. So the resistance stays the same.'], ['On the reel the heat cannot get out, and the plastic can melt.', 'Right. The cord makes the same heat either way. In the open, the air carries it away.'], ['The electrons get stuck in the turns.', 'Electrons drift around any bend. Think of the heat.']] }] },

      { t: 'book', secs: ['20.3'], look: ['the table of resistivities: which materials conduct best, and which hardly at all', 'how length and area enter the formula', 'what temperature does to the resistance of a metal'],
        q: { ask: 'Use the table of resistivities. A copper wire is 100 m long, and its cross section is 2.00 mm^{2}. What is its resistance?', ans: .86, unit: '\u03a9', traps: [[1.72e-8 * 100 / 2, 'The area must be in m^{2}: 2.00 mm^{2} is 2.00 \u00d7 10^{\u22126} m^{2}.'], [1.72e-8 * 2e-6 / 100, 'You turned length and area around.']], hint: 'Look up copper. Then *R* = *\u03c1* *L* / *A*.', steps: ['*\u03c1* = 1.72 \u00d7 10^{\u22128} \u03a9\u00b7m', '*R* = 1.72 \u00d7 10^{\u22128} \u00d7 100 / (2.00 \u00d7 10^{\u22126}) \u03a9 = 0.860 \u03a9'] } },

      { t: 'tell', ask: 'An electrician says: \u201cFor a long cable I take a thicker wire.\u201d Explain why. What goes wrong with a long thin cable?', model: 'The resistance of a wire grows with its length and shrinks with its area. A long thin cable has a big resistance. It takes away part of the voltage, so the machine at the end gets too little, and the lost energy heats the cable. A thicker wire has more area, and that makes up for the length.', points: ['More length means more resistance.', 'More area means less resistance.', 'The lost voltage is missing at the end and heats the cable.'] }]
  });
})();
