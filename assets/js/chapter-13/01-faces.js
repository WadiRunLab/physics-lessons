/* Stop 1. The map of a substance: solid, liquid, gas, and why dry ice leaves no puddle. OpenStax 13.5 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c13, F = L.frac, TAU = D.TAU, lim = U.lim, lg = Math.log10;

  /* ---------- two substances ---------- temperatures in °C, pressures in atm. tp: triple point, cp: critical point.
     ice(T): the pressure on the line between solid and gas, vap(T): between liquid and gas, melt(p): the temperature on the line between solid and liquid (IAPWS for water, Span and Wagner for carbon dioxide). */
  const SUB = {
    w: { name: 'water', T: [-40, 140], tp: [.01, .00603], ice: T => { const q = (T + 273.15) / 273.16; return .006031 * Math.exp((-21.2144006 * q ** .00333333 + 27.3203819 * q ** 1.20666667 - 6.1059813 * q ** 1.70333333) / q); }, vap: U.vap, melt: p => .01 - .0075 * (p - .006), say: { s: 'ice', l: 'water', v: 'vapor' }, sol: 1.09 },
    c: { name: 'carbon dioxide', T: [-120, 60], tp: [-56.6, 5.11], cp: [31, 72.8], ice: T => { const k = T + 273.15, q = 1 - k / 216.592; return 5.112 * Math.exp(216.592 / k * (-14.740846 * q + 2.4327015 * Math.max(0, q) ** 1.9 - 5.3061778 * Math.max(0, q) ** 2.9)); }, vap: T => { const k = T + 273.15, q = Math.max(0, 1 - k / 304.128); return 72.81 * Math.exp(304.128 / k * (-7.0602087 * q + 1.9391218 * q ** 1.5 - 1.6463597 * q ** 2 - 3.2995634 * q ** 4)); }, melt: p => { const c = 1 - p / 5.112, b = 1955.539, a = 2055.4593; return 216.592 * (1 + (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)) - 273.15; }, say: { s: 'dry ice', l: 'liquid', v: 'gas' }, sol: .64 }
  };
  const P0 = .001, P1 = 1000, edge = (S, T) => T < S.tp[0] ? S.ice(T) : S.vap(T);
  const state = (k, T, p) => { const S = SUB[k]; if (S.cp && T > S.cp[0]) return p > S.cp[1] ? 'f' : 'v'; if (p < edge(S, T)) return 'v'; return p > S.tp[1] ? (T < S.melt(p) ? 's' : 'l') : 's'; };
  /* which states are there side by side? On a line two of them, at the triple point all three */
  const both = (k, T, p) => { const S = SUB[k]; if (Math.abs(T - S.tp[0]) < 2.1 && Math.abs(lg(p / S.tp[1])) < .1) return 'slv'; if (!(S.cp && T > S.cp[0]) && Math.abs(lg(p / edge(S, T))) < .015) return T < S.tp[0] ? 'sv' : 'lv'; if (p > S.tp[1] && Math.abs(T - S.melt(p)) < .8) return 'sl'; return state(k, T, p); };
  /* the room for 1 g in mL. Gas of water: ideal. Carbon dioxide: the equation of Peng and Robinson, because close to the critical point it needs much less room than an ideal gas. */
  const space = (k, T, p, liquid) => {
    const K = T + 273.15, R = 82.057; if (k === 'w') return liquid ? 1 : R * K / (p * 18.02); const a = .45724 * (R * 304.13) ** 2 / 72.8 * (1 + .7065 * (1 - Math.sqrt(K / 304.13))) ** 2, b = .0778 * R * 304.13 / 72.8, A = a * p / (R * K) ** 2, B = b * p / (R * K), c2 = -(1 - B), c1 = A - 3 * B * B - 2 * B, c0 = -(A * B - B * B - B * B * B);
    const q = (3 * c1 - c2 * c2) / 9, r = (9 * c2 * c1 - 27 * c0 - 2 * c2 ** 3) / 54, d = q ** 3 + r * r; let Z; if (d > 0) { const s = Math.cbrt(r + Math.sqrt(d)), t = Math.cbrt(r - Math.sqrt(d)); Z = s + t - c2 / 3; } else { const o = Math.acos(lim(r / Math.sqrt(-q * q * q), -1, 1)), z = [0, 2, 4].map(n => 2 * Math.sqrt(-q) * Math.cos((o + n * Math.PI) / 3) - c2 / 3); Z = liquid ? Math.min(...z.filter(v => v > B)) : Math.max(...z); } return Z * R * K / (p * 44.01);
  };
  const volume = (k, T, p, s) => s === 's' ? SUB[k].sol : space(k, T, p, s === 'l');
  const mL = v => v < 1000 ? L.num(v, 2) + ' mL' : L.num(v / 1000, 2) + ' L', atm = p => p >= 9.95 ? L.fix(p, p < 99.5 ? 1 : 0) : L.num(p, p < .1 ? 2 : 3);

  /* ---------- the map itself ---------- also used as a picture in the practice problems. b = { x, y, w, h } */
  const map = (g, k, b, o) => {
    const S = SUB[k], [T0, T1] = S.T, X = T => b.x + b.w * (T - T0) / (T1 - T0), Y = p => b.y + b.h * (1 - (lg(p) + 3) / 6), low = [], sm = b.w < 330; for (let T = T0; T <= (S.cp ? S.cp[0] : T1) + .01; T += 2) low.push([X(T), Y(lim(edge(S, T), P0, P1))]); const tri = [X(S.tp[0]), Y(S.tp[1])], melt = [tri]; for (let e = lg(S.tp[1]) + .1; e <= 3.001; e += .1) melt.push([X(S.melt(10 ** e)), Y(10 ** e)]); melt.push([X(S.melt(1000)), Y(1000) - 1]);
    const left = low.filter(q => q[0] < tri[0]).concat([tri]), right = [tri].concat(low.filter(q => q[0] > tri[0])), crit = S.cp && [X(S.cp[0]), Y(S.cp[1])]; if (crit) right.push(crit); g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
    const area = (p, c) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); };
    g.fillStyle = D.fade(g, b.x, b.y + b.h, b.x + b.w, b.y, ['#1c1f36', '#2a2e4e']); g.fillRect(b.x, b.y, b.w, b.h); const r = L.rng(4); for (let i = 0; i < b.w * b.h / 420; i++) D.dot(g, b.x + r() * b.w, b.y + r() * b.h, 1, 'rgba(206,214,255,.2)');
    area([[b.x, b.y], ...left, ...melt], D.fade(g, 0, b.y, 0, b.y + b.h, ['#bfdcf2', '#7fa9cd', '#4e7399']));
    area(crit ? [...right, [b.x + b.w, crit[1] - 6], [b.x + b.w, b.y], ...melt.slice().reverse()] : [...right, [b.x + b.w, b.y], ...melt.slice().reverse()], crit ? D.fade(g, tri[0], 0, b.x + b.w, 0, [[0, '#1f66b4'], [Math.min(.9, (crit[0] - tri[0]) / (b.x + b.w - tri[0]) * .8), '#1b5aa2'], [1, 'rgba(38,46,84,0)']]) : D.fade(g, 0, b.y, 0, tri[1], ['#2a7fd0', '#1b5298']));
    [[9, .1], [5, .2], [2.4, .95]].forEach(([lw, a]) => [left, right, melt].forEach(p => D.path(g, p, 'rgba(255,255,255,' + a + ')', lw))); g.restore();
    /* names */
    const big = o.s || (sm ? 14 : 19), at = k === 'w' ? { s: [-21, 40], l: [58, 40], v: [82, .008] } : { s: [-91, 60], l: [-17, 260], v: [2, .02] }; if (o.names !== false) Object.entries(at).forEach(([s, [T, p]]) => { if (o.point && Math.abs(X(T) - X(o.point[0])) < 48 && Math.abs(Y(p) - Y(o.point[1])) < 22) return; D.text(g, S.say[s], X(T), Y(p), { a: 'center', s: big, b: 700, c: s === 's' ? '#0d2236' : '#fff', halo: s === 's' ? 'rgba(210,232,248,.5)' : 'rgba(10,14,30,.5)' }); });
    /* axes */
    const near = (a, c, d) => c != null && Math.abs(a - c) < d; for (let e = -3; e <= 3; e++) { const y = Y(10 ** e); D.line(g, b.x - 4, y, b.x, y, '#9aa0ba', 1.2); if (o.grid) D.line(g, b.x, y, b.x + b.w, y, 'rgba(255,255,255,.17)', 1); if (!near(y, o.tagY, 15)) D.text(g, L.fix(10 ** e, Math.max(0, -e)), b.x - 7, y, { a: 'right', s: 12.5 }); }
    const st = sm ? 40 : 20; for (let T = Math.ceil(T0 / st) * st; T <= T1; T += st) { const x = X(T); D.line(g, x, b.y + b.h, x, b.y + b.h + 4, '#9aa0ba', 1.2); if (o.grid) D.line(g, x, b.y, x, b.y + b.h, 'rgba(255,255,255,.17)', 1); if (!near(x, o.tagX, 34)) D.text(g, L.fix(T, 0), x, b.y + b.h + 13, { a: 'center', s: 12.5 }); }
    D.box(g, b.x, b.y, b.w, b.h, 0, null, '#9aa0ba', 1.2); D.text(g, 'pressure (atm)', b.x - (sm ? 34 : 40), b.y - 13, { s: 12.5 }); D.text(g, 'temperature (\u00b0C)', b.x + b.w / 2, b.y + b.h + 29, { a: 'center', s: 12.5 });
    return { X, Y, T: x => T0 + (x - b.x) / b.w * (T1 - T0), P: y => 10 ** (6 * (1 - (y - b.y) / b.h) - 3), tri, crit };
  };

  /* ---------- the glass cell under a piston ---------- q: s, l, v = how much is solid, liquid, gas (0..1), T, p, up = how far the piston is lifted (0..1) */
  const cell = (g, x, top, base, w, q, k, dots, t) => {
    const a = x - w / 2, H = base - top, Hc = H * .27, room = H - Hc - 12, py = base - Hc - 6 - room * q.up, c = U.rgb(q.T), con = q.s + q.l, hc = Hc * Math.min(1, con * 1.02), ice = k === 'w' ? ['#f3fbff', '#a9d3ef', '#6fa8d2'] : ['#ffffff', '#e2ebf5', '#a9bcd2'];
    D.glow(g, x, base + 8, w * 1.1, c, .55); g.fillStyle = 'rgba(12,15,30,.85)'; g.fillRect(a, top - 6, w, H + 6);
    /* gas: small dots that fly around under the piston */
    const y0 = py + 7, hh = base - hc - y0 - 3; g.save(); g.beginPath(); g.rect(a, y0 - 2, w, base - y0 + 2); g.clip(); dots.forEach((d, i) => { if (i < q.v * dots.length) D.dot(g, a + 4 + d.u * (w - 8), y0 + 3 + d.v * Math.max(0, hh - 4), 1.9, 'rgba(190,226,255,.9)'); });
    if (q.f) { g.fillStyle = 'rgba(70,130,210,' + .5 * q.f * lim(1.15 - q.up * 2.2, .1, 1) + ')'; g.fillRect(a, y0, w, base - y0); }
    if (q.l > .01) { const y = base - hc; g.fillStyle = D.fade(g, a, 0, a + w, 0, k === 'w' ? ['rgba(18,74,142,.95)', 'rgba(58,140,220,.88)', 'rgba(18,74,142,.95)'] : ['rgba(60,86,130,.8)', 'rgba(140,176,220,.7)', 'rgba(60,86,130,.8)']); g.fillRect(a, y, w, hc); g.fillStyle = 'rgba(190,226,255,.35)'; g.fillRect(a, y, w, 2); if (q.boil > .02) U.bubbles(g, x, base, w * .8, hc, t, q.boil); }
    if (q.s > .03) {
      if (q.l > .02) { /* pieces in the liquid: ice floats, dry ice sinks */ const s = Math.min(w * .52, Hc * .74) * Math.cbrt(2 * q.s / con), two = w > 90, y = k === 'w' ? base - hc + s * .24 : base - s * .46; (two ? [-.23, .23] : [0]).forEach((u, i) => U.cube(g, x + u * w, y + (L.calm() ? 0 : Math.sin(t * 1.4 + i * 2) * 1.2 * (k === 'w')), Math.min(s, w * (two ? .46 : .7)), i ? .16 : -.12)); }
      else { const y = base - hc, n = 9, p = []; for (let i = 0; i <= n; i++) p.push([a + w * i / n, y + (i % 2 ? 3.5 : 0) * (.6 + U.any(i + 3)) * (q.s < .98 ? 1.6 : 1)]); g.beginPath(); g.moveTo(a, base); p.forEach(u => g.lineTo(...u)); g.lineTo(a + w, base); g.closePath(); g.fillStyle = D.fade(g, a, y, a + w * .6, base, ice); g.fill(); g.save(); g.clip(); const r = L.rng(8); for (let i = 0; i < 13; i++) { const u = a + r() * w, v = y + r() * hc, z = 6 + r() * w * .24, o = r() * 6.3; D.line(g, u, v, u + Math.cos(o) * z, v + Math.sin(o) * z, 'rgba(255,255,255,' + (.35 + .4 * r()) + ')', 1); D.line(g, u + 1, v + 1.4, u + Math.cos(o) * z + 1, v + Math.sin(o) * z + 1.4, 'rgba(40,90,140,.25)', 1); } g.restore(); D.path(g, p, 'rgba(255,255,255,.9)', 1.4); }
    }
    g.restore();
    /* piston and glass */
    D.box(g, a + 1, py - 9, w - 2, 15, 2, D.fade(g, a, 0, a + w, 0, ['#4d526b', '#c9cede', '#7f859f', '#3d4259'])); D.box(g, a + 1, py - 3, w - 2, 3, 0, '#22253a'); D.box(g, x - 4, top - 14, 8, py - top + 6, 1, D.fade(g, x - 4, 0, x + 4, 0, ['#5a5f77', '#d5d9e8', '#4d526b']));
    [[a, 1], [a + w, -1]].forEach(([u, s]) => { D.line(g, u, top - 8, u, base, 'rgba(214,228,252,.75)', 2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(s > 0 ? u + 4 : u - 9, top, s > 0 ? 5 : 3, H - 8); });
    D.box(g, a - 7, base, w + 14, 11, 3, D.fade(g, 0, base, 0, base + 11, [D.shade(U.mix('#5a6078', U.warm(q.T), .75), .2), D.shade(U.mix('#5a6078', U.warm(q.T), .6), -.45)]), 'rgba(255,255,255,.35)', 1);
  };

  const plan = (w, h) => { const sm = w < 600, x = sm ? 134 : 300, y = 32; return { sm, cx: sm ? 47 : 118, cw: sm ? 60 : 118, top: sm ? 74 : 84, base: h - (sm ? 40 : 42), b: { x, y, w: w - x - (sm ? 12 : 20), h: h - y - 42 } }; };

  L.sims.map = lab => {
    let t = 0, m = null, off = null, cold = false, trail = []; const q = { s: 1, l: 0, v: 0, f: 0, up: 0, boil: 0, T: -20, p: 1 }, r = L.rng(3), dots = [...Array(64)].map(() => { const a = r() * TAU, z = .6 + r() * .8; return { u: r(), v: r(), x: Math.cos(a) * z, y: Math.sin(a) * z }; });
    const k = () => lab.v.k, now = () => both(k(), lab.v.T, lab.v.p), is = s => now() === s, lift = s => lim(lg(volume(k(), lab.v.T, lab.v.p, s) / 1.1) / 5.6, 0, 1);
    const goal = () => { const n = now(), z = { s: 0, l: 0, v: 0, f: 0 }; [...n].forEach(c => { z[c] = 1 / n.length; }); z.up = n === 'f' ? lift('v') : z.v ? lift('v') * (n.length > 1 ? .5 : 1) : 0; z.boil = n === 'lv' ? .8 : n === 'slv' ? .4 : 0; return z; };
    const NAME = () => { const S = SUB[k()].say, n = now(); return n === 'f' ? 'one dense fluid' : n === 'slv' ? 'all three' : [...n].map(c => S[c]).join(' and '); };
    return {
      controls: [
        { k: 'k', type: 'pick', name: 'Substance', def: 'w', options: [['w', 'Water'], ['c', 'Carbon dioxide']] },
        { k: 'T', name: 'Temperature', min: -120, max: 140, step: 1, jump: 1, def: -20, unit: '\u00b0C', dec: 0 },
        { k: 'p', name: 'Pressure', min: P0, max: P1, log: true, jump: 4, def: 1, show: p => atm(p) + ' atm' }],
      change(c) {
        if (c === 'k') { const [T, p] = k() === 'w' ? [-20, 1] : [-100, 1]; const R = lab.ctl.T.box.querySelector('input[type=range]'); if (R) { R.min = SUB[k()].T[0]; R.max = SUB[k()].T[1]; } trail = []; lab.set('T', T); lab.set('p', p); lab.note(''); return; }
        const [a, b] = SUB[k()].T; if (lab.v.T < a || lab.v.T > b) { lab.set('T', lim(lab.v.T, a, b)); return; } trail.push([lab.v.T, lab.v.p]); if (trail.length > 90) trail.shift();
        /* dry ice: warmed all the way at normal pressure */
        const n1 = lab.v.p > .8 && lab.v.p < 1.25; if (k() === 'c') { if (!n1) cold = false; else if (lab.v.T <= -90) cold = true; if (cold && lab.v.T >= 0) lab.hit('dry'); }
      },
      start() { const R = lab.ctl.T.box.querySelector('input[type=range]'); R.min = -40; R.max = 140; lab.ctl.T.put(lab.v.T); cold = false; },
      meters: [{ name: 'In the cell', val: () => NAME() }, { name: '1 g takes up', val: () => { const n = now(); return n.length > 1 ? 'depends' : 'about ' + mL(volume(k(), lab.v.T, lab.v.p, n)); } }],
      tasks: [
        { id: 'melt', ask: 'The point stands on ice: \u221220 \u00b0C and 1 atm, the normal pressure of the air. Warm the ice until it is water.', when: () => k() === 'w' && is('l') && lab.v.p > .5 && lab.v.p < 2, hold: .5, say: 'At 0 \u00b0C it melts. On the map the point crossed a line, from one country into the next.' },
        { id: 'cold', ask: 'Now turn the water into vapor at 20 \u00b0C. It must not get any warmer than that.', hint: 'Go to 20 \u00b0C first. If you may not go to the right, which way can you leave the country of water?', when: () => k() === 'w' && is('v') && Math.abs(lab.v.T - 20) <= 1, hold: .4, say: 'Below 0.023 atm it boils at 20 \u00b0C. That is only 1/43 of the normal pressure.' },
        { id: 'tri', ask: 'Find the one spot on the map where ice, water and vapor stay side by side.', hint: 'It is where the three lines meet. Close to it, use the buttons with + and \u2212.', when: () => k() === 'w' && is('slv'), hold: .6, say: 'The triple point is at 0.01 \u00b0C and 0.006 atm. Below this pressure there is no liquid water.' },
        { id: 'dry', ask: 'Change to carbon dioxide. Its solid form is called dry ice. Keep the pressure at 1 atm and warm it from \u2212100 \u00b0C to 0 \u00b0C. When does it become liquid?', hint: 'Set the pressure to 1 atm and start at \u2212100 \u00b0C. Then change only the temperature.', say: 'Never: at \u221278 \u00b0C it turns straight into gas. This is called sublimation. The point does not pass through the country of the liquid.' },
        { id: 'liq', ask: 'In a fire extinguisher, the carbon dioxide is liquid at 20 \u00b0C. How much pressure does that take? Stop as soon as it turns liquid.', hint: 'Set 20 \u00b0C, then raise the pressure step by step until the line is crossed.', when: () => k() === 'c' && Math.abs(lab.v.T - 20) <= 1 && (is('l') || is('lv')) && lab.v.p < 63, hold: .5, say: 'At about 57 atm it turns liquid. That is why such a bottle has thick steel walls.' }],
      height: w => w < 600 ? 340 : 400,
      describe: () => { const S = SUB[k()]; return 'A map of ' + S.name + ' with the temperature across and the pressure upward. It has three areas: ' + S.say.s + ' at the upper left, ' + S.say.l + ' at the upper right, ' + S.say.v + ' below. The point is at ' + L.fix(lab.v.T, 0) + ' degrees Celsius and ' + atm(lab.v.p) + ' atmospheres. In the glass cell: ' + NAME() + '.'; },
      tick(dt) {
        t += dt; const z = goal(), e = 1 - Math.exp(-dt * 4.5); ['s', 'l', 'v', 'f', 'up', 'boil'].forEach(c => { q[c] += (z[c] - q[c]) * e; if (Math.abs(q[c] - z[c]) < .003) q[c] = z[c]; }); q.T = lab.v.T; q.p = lab.v.p; if (L.calm()) return ['s', 'l', 'v', 'f', 'up', 'boil'].some(c => q[c] !== z[c]);
        const v = .42 * Math.sqrt((lab.v.T + 273) / 293); dots.forEach(d => { d.u += d.x * v * dt * 1.5; d.v += d.y * v * dt / (.35 + q.up); if (d.u < 0 || d.u > 1) { d.x = -d.x; d.u = lim(d.u, 0, 1); } if (d.v < 0 || d.v > 1) { d.y = -d.y; d.v = lim(d.v, 0, 1); } }); return true;
      },
      grab: (x, y, w, h, R) => { if (!m) return null; const a = m.X(lab.v.T), b = m.Y(lab.v.p); return Math.hypot(x - a, y - b) < 14 + R / 2 ? 'pt' : null; },
      drag(o, x, y) { const a = m.X(lab.v.T), b = m.Y(lab.v.p); if (!off) off = [a - x, b - y, x, y, 0, 0]; if (Math.abs(x - off[2]) > 5) off[4] = 1; if (Math.abs(y - off[3]) > 5) off[5] = 1; /* a straight pull to the side changes only the temperature */ const S = SUB[k()].T, T = lim(Math.round(m.T(x + off[0])), S[0], S[1]), p = lim(+m.P(y + off[1]).toPrecision(3), P0, P1); if (off[4] && T !== lab.v.T) lab.set('T', T, true); if (off[5] && p !== lab.v.p) lab.set('p', p, true); }, drop() { off = null; },
      draw(g, w, h) {
        const P = plan(w, h), { sm, b } = P, S = SUB[k()], T = lab.v.T, p = lab.v.p; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#090b17', '#10142a']); g.fillRect(0, 0, w, h);
        const tagX = b.x + b.w * (T - S.T[0]) / (S.T[1] - S.T[0]), tagY = b.y + b.h * (1 - (lg(p) + 3) / 6); m = map(g, k(), b, { tagX, tagY, point: [T, p] });
        /* normal pressure */
        const y1 = m.Y(1); D.line(g, b.x, y1, b.x + b.w, y1, 'rgba(255,212,120,.95)', 1.5, [6, 5]); { const s = 'normal pressure', x = m.X(k() === 'w' ? 52 : 8), hide = Math.abs(tagX - x) < 66 && Math.abs(tagY - (y1 + 11)) < 20; if (!hide) D.text(g, s, x, y1 + 11, { a: 'center', s: 12.5, b: 600, c: '#ffdf9a', halo: 'rgba(12,16,34,.75)' }); }
        D.ring(g, ...m.tri, 5, '#fff', 2); D.dot(g, ...m.tri, 2.4, '#fff'); if (m.crit) { D.dot(g, ...m.crit, 4, '#fff'); if (Math.hypot(tagX - m.crit[0], tagY - m.crit[1]) > 40) D.text(g, 'critical point', Math.min(m.crit[0] + 2, b.x + b.w - 40), m.crit[1] + 15, { a: 'center', s: 12.5, c: '#fff', halo: 'rgba(12,16,34,.8)' }); } if (Math.hypot(tagX - m.tri[0], tagY - m.tri[1]) > 46 && (k() === 'w' || !sm)) D.text(g, 'triple point', m.tri[0] + 10, m.tri[1] + 13, { s: 12.5, c: '#fff', halo: 'rgba(12,16,34,.8)' });
        /* the path so far, the point and its two numbers */
        if (trail.length > 1) for (let i = 1; i < trail.length; i++) D.line(g, m.X(trail[i - 1][0]), m.Y(trail[i - 1][1]), m.X(trail[i][0]), m.Y(trail[i][1]), 'rgba(255,224,130,' + .75 * i / trail.length + ')', 3);
        D.line(g, tagX, tagY, tagX, b.y + b.h, 'rgba(255,255,255,.55)', 1, [3, 3]); D.line(g, b.x, tagY, tagX, tagY, 'rgba(255,255,255,.55)', 1, [3, 3]); D.glow(g, tagX, tagY, 26, [255, 224, 130], .7); D.handle(g, tagX, tagY, 'xy', { r: sm ? 11 : 12 });
        D.text(g, L.fix(T, 0) + ' \u00b0C', lim(tagX, b.x + 18, b.x + b.w - 18), b.y + b.h + 13, { a: 'center', s: 13, b: 700, c: '#ffe6a6' }); D.text(g, atm(p), b.x - 7, lim(tagY, b.y + 4, b.y + b.h - 4), { a: 'right', s: 13, b: 700, c: '#ffe6a6' });
        /* the cell, and the push on its piston */
        cell(g, P.cx, P.top, P.base, P.cw, q, k(), dots, t); const len = 8 + 5.5 * (lg(p) + 3), px = P.cx; D.arrow(g, px, P.top - 18 - len, px, P.top - 16, D.c.gold, 4); D.text(g, atm(p) + ' atm', px, P.top - 28 - len, { a: 'center', s: 13, b: 700, c: '#ffe6a6' }); D.text(g, L.fix(T, 0) + ' \u00b0C', px, P.base + 24, { a: 'center', s: 13, b: 700, c: D.shade(U.warm(T), .3) });
      }
    };
  };

  /* ---------- small pictures ---------- */
  /* a plate an hour later: a puddle, nothing, or a lump of ice */
  const plate = (kind, label) => L.pic(w => w < 120 ? 66 : 112, (g, w, h) => {
    const x = w / 2, y = h * .62, a = Math.min(w * .43, 96), b = a * .36; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0d1122', '#1b2138']); g.fillRect(0, 0, w, h); U.oval(g, x, y + b * .3, a * 1.02, b, 'rgba(0,0,8,.5)'); U.oval(g, x, y, a, b, D.fade(g, 0, y - b, 0, y + b, ['#cfd6e8', '#f7f9ff']), 'rgba(255,255,255,.8)', 1.2); U.oval(g, x, y + b * .06, a * .68, b * .62, D.fade(g, 0, y - b, 0, y + b, ['#e9eefa', '#cbd3e6']), 'rgba(130,145,180,.5)', 1);
    if (kind === 'water') { g.beginPath(); g.ellipse(x - a * .05, y + b * .08, a * .5, b * .4, 0, 0, TAU); g.ellipse(x + a * .28, y + b * .18, a * .22, b * .2, 0, 0, TAU); g.fillStyle = 'rgba(58,140,220,.72)'; g.fill(); U.oval(g, x - a * .2, y - b * .04, a * .16, b * .07, 'rgba(255,255,255,.75)'); }
    if (kind === 'ice') U.cube(g, x, y - a * .1, a * .72, 0);
  }, label);

  /* A real little model of molecules that pull on each other when they are close (Lennard-Jones forces). Slow ones stay together and form a drop, fast ones do not. */
  const sticky = d => {
    const R = 6, P = [], el = L.el; let N = 60, temp = 1.25, W = 0, H = 0, last = 0, view = null; const r = L.rng(11);
    const init = (w, h) => { W = w / 12; H = h / 12; N = Math.round(.085 * W * H); P.length = 0; const cols = Math.ceil(Math.sqrt(N * W / H)); for (let i = 0; i < N; i++) P.push({ x: (i % cols + .7) * W / cols, y: (Math.floor(i / cols) + .7) * H / Math.ceil(N / cols), u: (r() - .5) * 2, v: (r() - .5) * 2, a: 0, b: 0 }); };
    const force = () => { P.forEach(p => { p.a = 0; p.b = .07; }); for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const p = P[i], q = P[j], x = p.x - q.x, y = p.y - q.y, d2 = Math.max(.7, x * x + y * y); if (d2 > 7) continue; const s = 1 / (d2 * d2 * d2), f = lim(24 * (2 * s * s - s) / d2, -60, 60); p.a += f * x; p.b += f * y; q.a -= f * x; q.b -= f * y; } };
    const step = n => { const dt = .006; for (let k = 0; k < n; k++) { P.forEach(p => { p.u += p.a * dt / 2; p.v += p.b * dt / 2; p.x += p.u * dt; p.y += p.v * dt; if (p.x < .5) { p.x = .5; p.u = Math.abs(p.u); } if (p.x > W - .5) { p.x = W - .5; p.u = -Math.abs(p.u); } if (p.y < .5) { p.y = .5; p.v = Math.abs(p.v); } if (p.y > H - .5) { p.y = H - .5; p.v = -Math.abs(p.v); } }); force(); let e = 0; P.forEach(p => { p.u += p.a * dt / 2; p.v += p.b * dt / 2; e += p.u * p.u + p.v * p.v; }); const z = Math.sqrt(1 + .02 * (temp / Math.max(.02, e / 2 / N) - 1)); P.forEach(p => { p.u *= z; p.v *= z; }); } };
    const wrap = el('figure', { class: 'fig' }), box = el('div', { style: 'background:#05060c;border-radius:9px' }); d.append(wrap); wrap.append(box);
    view = L.scene(box, { height: w => w < 500 ? 190 : 216, label: 'Molecules in a box. When they are fast, they fly past each other. When they are slow, they stay together and form a small pool of liquid.', draw(g, w, h, t) {
      if (Math.abs(w / 12 - W) > .1 || Math.abs(h / 12 - H) > .1) { init(w, h); force(); step(700); } if (t > last) step(Math.min(26, Math.round((t - last) * 900))); last = t; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0b0e1b', '#05060c']); g.fillRect(0, 0, w, h); const c = U.mix('#5fb4ff', '#ff8a4c', (temp - .3) / 1); 
      for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const q = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y); if (q < 1.45) D.line(g, P[i].x * 12, P[i].y * 12, P[j].x * 12, P[j].y * 12, 'rgba(210,228,255,.5)', 2); } P.forEach(p => { D.dot(g, p.x * 12, p.y * 12, R, c); D.dot(g, p.x * 12 - 1.8, p.y * 12 - 2, 1.9, 'rgba(255,255,255,.65)'); });
    } });
    const out = el('output', {}), inp = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 88, 'aria-label': 'How fast the molecules are', oninput: () => put(true) }), put = hand => { const v = +inp.value; temp = .28 + 1.1 * v / 100; inp.style.setProperty('--at', v + '%'); out.textContent = v < 25 ? 'slow (cold)' : v < 60 ? 'medium' : 'fast (hot)'; inp.setAttribute('aria-valuetext', out.textContent); if (hand && L.calm()) { step(2500); view.paint(); } };
    wrap.append(el('div', { class: 'fig-ctl' }, inp, out), el('figcaption', { text: 'Cool the molecules with the slider and give them a few seconds. Lines show which ones hold on to each other.' })); put();
  };

  /* ---------- practice ---------- */
  const mapPic = k => L.pic(() => 262, (g, w, h) => { const x = 50; g.fillStyle = '#0c0f1e'; g.fillRect(0, 0, w, h); map(g, k, { x, y: 32, w: w - x - 14, h: h - 32 - 42 }, { grid: true, s: 15 }); }, 'A map of ' + SUB[k].name + ' with the temperature across and the pressure upward.');
  const clear = (k, T, p) => { const a = both(k, T, p); return a.length === 1 && a !== 'f' && [[7, 1], [-7, 1], [0, 1.9], [0, .53]].every(([d, f]) => T + d > SUB[k].T[1] || both(k, T + d, p * f) === a) ? a : null; }, spots = k => { const o = []; for (let T = SUB[k].T[0] + 20; T < SUB[k].T[1]; T += 20) for (let e = -2; e <= 2; e++) if (clear(k, T, 10 ** e)) o.push([T, 10 ** e]); return o; };
  const at = (T, p) => L.fix(T, 0) + ' \u00b0C and ' + atm1(p) + ' atm', atm1 = p => L.fix(p, Math.max(0, -Math.round(lg(p))));
  /* which countries does a path at constant pressure cross? */
  const walk = (k, p, a, b) => { let o = ''; for (let T = a; T <= b; T += .25) { const c = state(k, T, p); if (o[o.length - 1] !== c) o += c; } return o; };
  const PATHS = []; ['w', 'c'].forEach(k => { const S = SUB[k]; for (let e = -3; e <= 2; e++) for (let a = S.T[0] + (k === 'c' ? 20 : 0); a < S.tp[0] - 9; a += 10) for (let b = S.tp[0] + 20 - (S.tp[0] + 20) % 10; b <= S.T[1] - 10; b += 10) { const p = 10 ** e, w = walk(k, p, a, b); if (['slv', 'sv', 'sl'].includes(w) && clear(k, a, p) && clear(k, b, p)) PATHS.push([k, p, a, b, w]); } });
  const TANKS = [['A bottle of carbon dioxide for a soda machine has', 4.2e6, 6.2e6, 1e5, 'inside'], ['The oxygen bottle of a welder has', 1.05e7, 1.95e7, 5e5, 'inside'], ['The air bottle of a diver has', 1.55e7, 2.25e7, 5e5, 'inside'], ['The steam pipe of a power plant has', 1.62e7, 2.4e7, 2e5, 'inside'], ['The propane tank of a grill has', 6.5e5, 9.5e5, 1e4, 'inside']];

  L.stop({
    id: 'faces', n: 1, title: 'Why does dry ice leave no puddle?', why: 'Ordinary ice melts into water. Dry ice just disappears. What is different?', secs: ['13.5'], min: 20,
    gist: 'Temperature and pressure together decide whether something is solid, liquid or gas. Where the pressure is too low, there is no liquid, and the solid turns straight into gas.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'Ice cubes are melting in a glass of water. You stir all the time. What does a thermometer in the glass show?', a: 1, options: [['It rises slowly, because heat comes in.', 'Heat does come in. But as long as there is ice, all of it goes into melting.'], ['It stays at 0 \u00b0C until the ice is gone.', 'Right. Melting takes heat, but the temperature stays the same.'], ['It falls, because ice is cold.', 'The melting ice is at 0 \u00b0C, and so is the water around it. Nothing in the glass is colder than that.']] } },

      { t: 'guess', ask: 'A piece of dry ice lies on a plate in a warm room. Dry ice is frozen carbon dioxide. What is on the plate when it is gone?', a: 1, options: [
        { t: 'A puddle', pic: plate('water', 'A plate with a puddle.'), say: 'That is what ordinary ice leaves behind. But at the pressure of our air there is no liquid carbon dioxide. Dry ice turns straight into gas, and the plate is empty.' },
        { t: 'Nothing', pic: plate('', 'An empty plate.'), say: 'Yes. At the pressure of our air there is no liquid carbon dioxide. Dry ice turns straight into gas. (The cold plate may get a little wet from water in the air. You will see why in stop 3.)' },
        { t: 'Ordinary ice', pic: plate('ice', 'A plate with a lump of ice.'), say: 'A little frost from the air can sit on dry ice. But the dry ice itself turns straight into gas, because at the pressure of our air there is no liquid carbon dioxide. The plate is empty.' }] },

      { t: 'lab', sim: 'map', title: 'A map with three countries', intro: 'The glass cell holds a little water and nothing else, not even air. Drag the point on the map to change the temperature and the pressure, and watch the cell. The pressure is given in atm: 1 atm is the normal pressure of the air. How high the piston stands is not to scale.' },

      { t: 'text', title: 'How to read the map', verdict: true, body: [
        '<p>Inside a country, nothing much happens when you move the point. When it <b>crosses a line</b>, the substance changes its state: it melts, boils, or turns from solid straight into gas. On a line, both states stay side by side.</p>',
        '<p>All three lines meet in the <b>triple point</b>. Below its pressure there is no liquid. (The map is for a closed cell without air. In the open air, a puddle also dries up at 20 \u00b0C. More about this in stop 4.)</p>',
        host => host.append(L.table('Triple points', ['Substance', 'Triple point', 'At 1 atm, its solid'], [['Water', '0.01 \u00b0C and 0.006 atm', 'melts at 0 \u00b0C'], ['Carbon dioxide', '\u221256.6 \u00b0C and 5.11 atm', 'turns into gas at \u221278 \u00b0C']])),
        '<p>The air around us has a pressure of 1 atm. That is far above the triple point of water, so ice can melt. For carbon dioxide it is too low, so its ice stays dry. (Dry ice is at \u221278 \u00b0C and freezes your skin. Never touch it with bare hands, and use it only where fresh air comes in.)</p>',
        '<div class="eq">1 atm = 1.01 \u00d7 10^{5} Pa <small>Pa stands for pascal: 1 Pa is a push of 1 N on each square meter. A pressure in pascals, divided by 1.01 \u00d7 10^{5}, tells how many times normal pressure it is.</small></div>'] },

      { t: 'order', title: 'How coffee becomes instant', ask: 'Freeze-drying uses the lowest part of the map. Tap the steps in the right order. Each one needs the one before it.', miss: 'Not yet. Something else has to be done first.', say: 'Right. The coffee never got hot on the way, so it keeps much of its taste. Fruit, soup and some medicines are dried in the same way.', items: [
        ['Strong coffee is frozen.', '\u221240 \u00b0C'], ['The frozen coffee goes into a chamber, and a pump takes the air out.', 'below 0.006 atm'], ['At this low pressure, the frozen coffee is warmed gently.', 'no melting'], ['Its ice turns straight into vapor.', 'no liquid'], ['Grains full of tiny holes are left.', 'very light'], ['Hot water runs into the holes, and the coffee dissolves at once.', 'your cup']] },

      { t: 'text', title: 'Why there are liquids at all', body: [
        '<p>Molecules pull on each other when they are close together. Fast molecules fly past each other anyway. When they are slow enough, they stay together, and a liquid forms.</p>', sticky,
        '<p>High pressure helps, because it brings the molecules close together. But above a certain temperature they are too fast, and no pressure can make a liquid with a surface. On the map, the line between liquid and gas ends there. This is the <b>critical point</b>.</p>',
        host => host.append(L.table('Critical temperatures', ['Substance', 'No liquid above'], [['Oxygen', '\u2212118 \u00b0C'], ['Carbon dioxide', '31 \u00b0C'], ['Propane', '97 \u00b0C'], ['Water', '374 \u00b0C']])),
        '<p>That is why bottles of carbon dioxide and propane hold a liquid at room temperature. A bottle of oxygen holds only gas, however high its pressure is.</p>'] },

      { t: 'example', title: 'Is the pump strong enough?', ask: 'A company dries frozen strawberries in a steel chamber. The pump brings the pressure down to 60.0 Pa. Can the ice in the berries melt?', steps: [
        ['Liquid water needs at least the pressure of the triple point. That is 0.006 atm, or 611 Pa.', ''],
        ['Compare. The pressure in the chamber is much lower.', '60.0 Pa is less than 611 Pa'],
        ['So the ice cannot melt. When it takes in heat, it turns straight into vapor, and the pump takes the vapor away.', ''],
        ['How good is this pump? Compare. How many times as high is normal pressure?', F('1.01 \u00d7 10^{5} Pa', '60.0 Pa') + ' = 1,680']] },

      { t: 'faded', title: 'Your turn: the fire extinguisher', ask: 'A fire extinguisher holds liquid carbon dioxide and gas. At 20 \u00b0C the pressure inside is 5.73 \u00d7 10^{6} Pa.', lines: [
        { line: 'How many atm is that?', ans: 56.73, unit: 'atm', traps: [[.01763, 'That is upside down. Divide the pressure by 1.01 \u00d7 10^{5} Pa.'], [5.787e11, 'You multiplied. Ask how many times 1.01 \u00d7 10^{5} Pa fits into it.']], hint: '1 atm = 1.01 \u00d7 10^{5} Pa. How many times does it fit?', steps: ['5.73 \u00d7 10^{6} / (1.01 \u00d7 10^{5}) = 56.7 atm'] },
        { line: 'Pressure is force divided by area, so the force is pressure times area. How hard does the gas push on 1.00 cm^{2} of the wall? (1.00 cm^{2} = 1.00 \u00d7 10^{\u22124} m^{2})', ans: 573, unit: 'N', traps: [[5.73e10, 'You divided by the area. Multiply the pressure by it.'], [5.73e6, 'That is the force on a whole square meter.'], [57300, 'One cm^{2} is not a hundredth of a square meter. It is 0.01 m times 0.01 m.']], hint: 'Multiply the pressure in pascals by the area in m^{2}.', steps: ['*F* = *P* *A* = 5.73 \u00d7 10^{6} Pa \u00d7 1.00 \u00d7 10^{\u22124} m^{2} = 573 N'] },
        { line: 'What mass weighs this much? (*g* = 9.80 m/s^{2})', ans: 58.47, unit: 'kg', traps: [[5615, 'You multiplied. Weight is *mg*, so divide the force by *g*.']], hint: 'Weight is mass times *g*. Divide the force by *g*.', steps: ['*m* = 573 / 9.80 = 58.5 kg'], say: 'Right. It is as if a grown person stood on every square centimeter of the wall. That is why the bottle is made of thick steel.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const s = r.pick(['w', 'c']), [T, p] = r.pick(spots(s)), a = state(s, T, p), go = ' Go straight up from ' + L.fix(T, 0) + ' \u00b0C and straight across from ' + atm1(p) + ' atm. In which country do you meet?';
          return { ask: 'Use the map of ' + SUB[s].name + '. Its state at ' + at(T, p) + ' is', pic: mapPic(s), fixed: true, a: 'slv'.indexOf(a), options: [['solid', a === 's' ? 'Right. The point lies in the country on the cold side.' : 'The solid is on the cold side of the map.' + go], ['liquid', a === 'l' ? 'Right. It is warm enough to melt, and the pressure is high enough to keep it from boiling.' : 'A liquid needs enough pressure and the right temperature.' + go], ['gas', a === 'v' ? 'Right. The point lies below the lines, where the pressure is low.' : 'The gas is at the bottom of the map, where the pressure is low.' + go]] };
        }
        if (k % 3 === 1) {
          const w = r.pick(['slv', 'sv', 'sl']), [s, p, a, b] = r.pick(PATHS.filter(q => q[4] === w)), S = SUB[s], tp = s === 'w' ? '0.006 atm' : '5.11 atm', T1 = L.fix(b, 0) + ' \u00b0C';
          return { ask: 'Use the map of ' + S.name + '. ' + (s === 'w' ? 'Ice' : 'Dry ice') + ' is warmed from ' + L.fix(a, 0) + ' \u00b0C to ' + T1 + ', always at ' + atm1(p) + ' atm. What happens to it?', pic: mapPic(s), a: ['slv', 'sv', 'sl'].indexOf(w), options: [
            ['It melts, and later it boils.', w === 'slv' ? 'Right. The path crosses two lines.' : w === 'sv' ? 'To melt, it would have to pass through the country of the liquid. Does your path do that at ' + atm1(p) + ' atm?' : 'It does melt. But does the path cross a second line before ' + T1 + '?'],
            ['It turns straight into gas.', w === 'sv' ? 'Right. The pressure is below the triple point, so there is no liquid.' : 'That happens only below the pressure of the triple point, ' + tp + '. Your pressure is higher.'],
            ['It melts and stays liquid.', w === 'sl' ? 'Right. The path crosses only the line between solid and liquid.' : w === 'sv' ? 'There is no liquid below the triple point. For ' + S.name + ' that is ' + tp + '.' : 'It does melt. But the path goes on to ' + T1 + '. Which line comes next?']] };
        }
        if (r() < .7) { const [who, a, b, st] = r.pick(TANKS), p = r.step(a, b, st), n = p / 1.01e5; return { ask: who + ' a pressure of ' + L.sci(p) + ' Pa inside. How many times normal pressure is that? (1 atm = 1.01 \u00d7 10^{5} Pa)', ans: n, unit: 'times', traps: [[1 / n, 'That is upside down. Divide the pressure by the normal pressure.'], [p / 611, 'You divided by 611 Pa, the triple point of water. Divide by the normal pressure.']], hint: 'Divide it by 1.01 \u00d7 10^{5} Pa.', steps: [L.sci(p) + ' / (1.01 \u00d7 10^{5}) = ' + L.num(n)] }; }
        const p = r.step(15, 150, 5), who = r.pick(['The pump of a freeze dryer for soup', 'The pump of a freeze dryer for vaccines', 'The pump of a freeze dryer for flowers']), up = r() < .5, n = up ? 1.01e5 / p : 611 / p; return { ask: who + ' brings the pressure down to ' + L.fix(p, 1) + ' Pa. How many times as high is ' + (up ? 'normal pressure? (1 atm = 1.01 \u00d7 10^{5} Pa)' : 'the pressure of the triple point of water, 611 Pa?'), ans: n, unit: 'times', traps: [[1 / n, 'That is upside down. The larger pressure goes on top.'], [up ? 611 / p : 1.01e5 / p, up ? 'You used the triple point of water. The question asks about normal pressure.' : 'You used normal pressure. The question asks about the triple point, 611 Pa.']], hint: 'Divide the larger pressure by the smaller one.', steps: [(up ? '1.01 \u00d7 10^{5}' : '611') + ' / ' + L.fix(p, 1) + ' = ' + L.num(n)] };
      } },

      { t: 'check', qs: [
        { ask: 'In many places on Mars, the pressure of the air is below 0.006 atm. Sunlight warms some water ice there. What becomes of it?', a: 2, options: [['A puddle', 'A puddle needs liquid water. Look at the lowest part of the map of water. Is there any?'], ['Nothing, because ice cannot change without air', 'It does not need air for that. Go to the right at the bottom of the map. What comes after ice?'], ['Vapor, straight from the ice', 'Right. Below the pressure of the triple point there is no liquid water. This is one reason why there are no lakes on Mars today.']] },
        { ask: 'A bottle of carbon dioxide stands at 20 \u00b0C, and there is liquid in it. The pressure inside is 57 atm. Later half of the liquid has been used up, and the bottle is at 20 \u00b0C again. What is the pressure now?', a: 0, options: [['Still 57 atm', 'Right. As long as liquid and gas are together, the point stays on the line. So the pressure does not tell how much is left. That is why people weigh these bottles.'], ['About 28 atm', 'That would be so for a bottle with only gas in it. Here liquid boils and replaces the gas. Which pressure goes with 20 \u00b0C on the line?'], ['Almost nothing', 'There is still liquid in the bottle. At 20 \u00b0C, how much pressure does it take to keep it liquid?']] },
        { ask: 'A welder has a bottle of oxygen at 20 \u00b0C, filled to 150 atm. What is in it?', a: 1, options: [['Liquid oxygen, because the pressure is so high', 'High pressure is not enough. Above its critical temperature, \u2212118 \u00b0C, no pressure can turn oxygen into a liquid.'], ['Only oxygen gas', 'Right. 20 \u00b0C is far above its critical temperature, \u2212118 \u00b0C.'], ['Liquid at the bottom and gas above it', 'That is so for carbon dioxide and for propane. Look at the critical temperature of oxygen.']] }] },

      { t: 'book', secs: ['13.5'], look: ['The map of water. The book calls such a map a phase diagram.', 'The two tables with critical points and triple points. Find water and carbon dioxide in both.', 'What the book says about real gases, whose molecules pull on each other.'], q: { ask: 'At which pressure is the triple point of carbon dioxide? Give it in atm.', ans: 5.11, abs: .06, unit: 'atm', traps: [[73, 'That is the critical point. Look in the table of the triple points.'], [.006, 'That is the triple point of water.'], [516000, 'That is in pascals. The table also has a column with atm.']], hint: 'Look for the table with triple points. It gives the pressure in Pa and in atm.', steps: ['The table of triple points gives \u221256.6 \u00b0C and 5.11 atm for carbon dioxide.'] } },

      { t: 'tell', ask: 'A friend asks: \u201cWhy is it called dry ice, and why does it not melt like normal ice?\u201d Explain it. Use the words pressure and liquid.', model: 'Dry ice is frozen carbon dioxide. Carbon dioxide can only be liquid when the pressure is at least 5.11 atm. The air around us has only 1 atm. So when dry ice gets warmer, it cannot melt. It turns straight from a solid into a gas, and nothing gets wet. For water, 1 atm is high enough, so normal ice melts.', points: ['Dry ice is frozen carbon dioxide.', 'At 1 atm the pressure is too low for liquid carbon dioxide.', 'The solid turns straight into gas, so nothing gets wet.'] }
    ]
  });
})();
