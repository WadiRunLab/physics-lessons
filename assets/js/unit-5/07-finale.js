/* Finale. The king's crown and a raft full of people: density, Archimedes' principle and floating at work. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u5, F = L.frac, N2 = x => (Math.round(x * 100) / 100).toFixed(2);

  /* A golden crown. (cx, y) is the middle of its foot, w its width. kind a: five tall points. kind b: lower points with a cross in the middle */
  const crown = (g, cx, y, w, kind) => {
    const c = '#f2b936', e = w * .11, bh = w * .19, b = kind === 'b', H = w * (b ? .22 : .31), T = Math.PI / 180, at = (a, up, out) => [cx + w / 2 * (out || 1) * Math.sin(a * T), y - e - up + e * Math.cos(a * T)], shape = (a0, tips, up) => { const p = new Path2D(), s = 36, v = i => at(a0 + s * i, bh + w * .035); p.moveTo(...at(a0, up)); p.lineTo(...v(0)); for (let i = 0; i < tips; i++) { const q = at(a0 + s * (i + .5), bh + H * (b && i % 2 ? .72 : 1), 1.1), m = v(i), n = v(i + 1); p.quadraticCurveTo(m[0] + (q[0] - m[0]) * .62, m[1] - H * .12, ...q); p.quadraticCurveTo(n[0] + (q[0] - n[0]) * .62, n[1] - H * .12, ...n); } for (let i = 12; i >= 0; i--) p.lineTo(...at(a0 + s * tips * i / 12, up)); p.closePath(); return p; };
    const ball = (a, h, d) => { const q = at(a, bh + h, 1.1), r = w * .027; D.dot(g, q[0], q[1] - r * .4, r, D.shade(c, d ? -.35 : .1)); D.dot(g, q[0] - r * .3, q[1] - r * .8, r * .4, d ? D.shade(c, .1) : '#fff6d8'); };
    /* the back, then the front */
    g.fillStyle = D.fade(g, cx - w / 2, 0, cx + w / 2, 0, ['#5d3f0c', '#a97a1e', '#6d4a10', '#4a3208']); g.fill(shape(90, 5, bh * .25)); [108, 144, 180, 216, 252].forEach((a, i) => ball(a, H * (b && i % 2 ? .72 : 1), 1));
    g.fillStyle = D.fade(g, cx - w / 2, 0, cx + w / 2, 0, [[0, D.shade(c, -.55)], [.12, D.shade(c, -.1)], [.27, D.shade(c, .55)], [.42, D.shade(c, .05)], [.72, D.shade(c, -.28)], [.86, D.shade(c, .22)], [1, D.shade(c, -.55)]]); const f = shape(-90, 5, 0); g.fill(f); g.strokeStyle = D.shade(c, .5); g.lineWidth = 1; g.stroke(f); [-72, -36, 0, 36, 72].forEach((a, i) => ball(a, H * (b && i % 2 ? .72 : 1)));
    [.1, .9].forEach(q => { const p = []; for (let a = -90; a <= 90; a += 6) p.push(at(a, bh * q)); D.path(g, p, D.shade(c, .62), Math.max(1.2, w * .012)); D.path(g, p.map(k => [k[0], k[1] + w * .012]), 'rgba(80,48,0,.45)', 1); });
    ['#ff5470', '#4aa3ff', b ? '#ff5470' : '#3fd49a', '#4aa3ff', '#ff5470'].forEach((k, i) => { const a = -64 + 32 * i, q = at(a, bh * .5), r = w * (i === 2 ? .042 : .031); g.beginPath(); g.ellipse(q[0], q[1], r * Math.cos(a * T), r, 0, 0, D.TAU); g.fillStyle = k; g.fill(); g.strokeStyle = 'rgba(80,48,0,.7)'; g.lineWidth = 1; g.stroke(); D.dot(g, q[0] - r * .25 * Math.cos(a * T), q[1] - r * .35, r * .26, 'rgba(255,255,255,.85)'); });
  };

  /* ---------- the crown on the scale ----------
     Both crowns have 2.50 kg. The first one has 155 cm^3 (64% gold, 36% silver), the second one is pure gold, 129.5 cm^3. */
  const WEIGHT = 24.5, VOL = { a: 155, b: 2500 / 19.3 }, TOP = 16, FREE = 2, TALLC = 9.7, /* cm: how far down, the gap above the water, the height of the crown */ lostAt = c => +N2(VOL[c] / 1000 * U.g);
  L.sims.crown = lab => {
    let G = null, t = 0, y = 0, calm = 0, off = null, pend = null, O = null; const c = () => lab.v.c, seen = () => { const m = lab.memo.seen = lab.memo.seen || { a: {}, b: {} }; return m[c()]; }, share = d => { const q = Math.max(0, Math.min(1, (d - FREE) / TALLC)); return q < .3 ? q * 2 : .6 + .4 * (1 - ((1 - q) / .7) ** 2); }, read = () => WEIGHT - lostAt(c()) * share(y);
    const vol = () => { const v = lab.v.V, x = lostAt(c()) / U.g * 1000; if (!v) return; if (!seen().wet) return lab.note('Weigh the crown under water first. Then you know how much water makes room.', 'no'); if (Math.abs(v / x - 1) < .026) { seen().V = v; lab.save(); lab.note((c() === 'b' ? x.toFixed(1) : Math.round(x)) + ' cm^{3} of water weigh ' + N2(lostAt(c())) + ' N. So this is the volume of the crown.', 'ok'); if (c() === 'a') lab.hit('vol'); return; }
      lab.note(Math.abs(v / (x / 1000) - 1) < .35 && v < .3 ? 'That is in liters. 1 L has 1,000 cm^{3}.' : Math.abs(v - lostAt(c())) < .06 ? 'That is the lost weight in newtons. How many cm^{3} of water weigh that much?' : Math.abs(v / 2500 - 1) < .07 ? 'You used the weight of the crown. Use only what the scale shows less under water.' : Math.abs(v / (x * U.g) - 1) < .03 || Math.abs(v / (x / U.g) - 1) < .03 ? 'Something went wrong with *g*. 1 cm^{3} of water weighs 0.00980 N.' : v < x ? 'Too small. The scale shows ' + N2(lostAt(c())) + ' N less. How much water weighs that much?' : 'Too large. The scale shows ' + N2(lostAt(c())) + ' N less. How much water weighs that much?', 'no'); };
    const dens = () => { const v = lab.v.R, x = 2500 / (lostAt(c()) / U.g * 1000); if (!v) return; if (!seen().wet) return lab.note('You need the volume first. Weigh the crown under water.', 'no'); if (Math.abs(v / x - 1) < .026) { seen().R = v; lab.save(); lab.note('Right, ' + x.toFixed(1) + ' g in each cm^{3}. Now tell the king.', 'ok'); if (c() === 'a') lab.hit('dens'); return; } lab.note(v > 29 ? 'That is far too much. Divide 2,500 g by the volume in cm^{3}.' : v < .3 ? 'Too small. Divide the mass in grams, 2,500 g, by the volume in cm^{3}.' : 'Not quite. Divide 2,500 g by the volume of this crown, ' + (seen().V ? (lostAt(c()) / U.g * 1000).toFixed(c() === 'b' ? 1 : 0) + ' cm^{3}.' : 'in cm^{3}.'), 'no'); };
    const tell = () => { const v = lab.v.is; if (!v) return; if (!seen().R) { lab.note('The king wants proof. Find the density of this crown first.', 'no'); return; } const good = v === (c() === 'a' ? 'mix' : 'gold'); if (!good) { lab.note(c() === 'a' ? 'Pure gold has 19.3 g in each cm^{3}. This crown has only 16.1 g.' : 'This crown has 19.3 g in each cm^{3}, just like pure gold.', 'no'); return; } lab.note(c() === 'a' ? 'The king is angry. The goldsmith runs.' : 'The king smiles. He puts it on.', 'ok'); lab.hit(c() === 'a' ? 'judge' : 'two'); };
    return {
      controls: [{ k: 'c', type: 'pick', name: 'Crown', def: 'a', options: [['a', 'First crown'], ['b', 'Second crown']] }, { k: 'd', name: 'Lower the crown by', min: 0, max: TOP, step: 1, def: 0, unit: 'cm' }, { k: 'V', name: 'Its volume', min: 0, max: 3000, step: 1, def: 0, unit: 'cm\u00b3', dec: 1, show: v => L.fix(v, 0), typed: true }, { k: 'R', name: 'Its density', min: 0, max: 30, step: .1, def: 0, unit: 'g/cm\u00b3', dec: 1, typed: true }, { k: 'is', type: 'pick', name: 'You tell the king', def: '', options: [['gold', 'It is pure gold'], ['mix', 'It is not pure gold']] }],
      change(k, byHand) { calm = 0; if (k === 'c') { lab.set('d', 0); y = 0; lab.set('V', 0); lab.set('R', 0); lab.set('is', ''); lab.note(''); pend = null; } else if (byHand && k !== 'd') pend = { k, w: 0 }; },
      meters: [{ name: 'Scale', val: () => N2(read()) + '\u00a0N' }, { name: 'In the air', val: () => seen().air ? N2(WEIGHT) + '\u00a0N' : '\u2013' }, { name: 'Under water', val: () => seen().wet ? N2(WEIGHT - lostAt(c())) + '\u00a0N' : '\u2013' }],
      tasks: [
        { id: 'weigh', ask: 'Read the scale in the air. Then lower the crown until it is all under water, and read again.', hint: 'Drag the crown down into the tank.', say: 'The scale shows 24.50 N in the air and 22.98 N under water. The water carries the rest.' },
        { id: 'vol', ask: 'How big is the volume of the crown? Work it out on paper and type it in.', hint: 'How much less does the scale show under water? That is the weight of the water that makes room. 1 cm^{3} of water weighs 0.00980 N.', say: 'The volume of the crown is 155 cm^{3}. That much water weighs 1.52 N, and the scale shows exactly 1.52 N less.' },
        { id: 'dens', ask: 'The crown has a mass of 2.50 kg. Work out its density and type it in.', hint: '2.50 kg are 2,500 g. Divide by the volume.', say: 'The density of the crown is 16.1 g in each cm^{3}.' },
        { id: 'judge', ask: 'Pure gold has 19.3 g in each cm^{3}. What do you tell the king?', say: 'The first crown is not pure gold. Something lighter is mixed in, such as silver with 10.5 g in each cm^{3}.' },
        { id: 'two', ask: 'Another goldsmith brings a second crown with the same mass. Is this one pure gold?', hint: 'Choose the second crown and do the same again.', say: 'The second crown is pure gold. It loses only 1.27 N, so it has 129.6 cm^{3}, and that makes 19.3 g in each cm^{3}.' }
      ],
      height: w => w < 600 ? 352 : 405,
      describe: () => (c() === 'a' ? 'The first' : 'The second') + ' crown hangs on a scale' + (share(y) >= 1 ? ', all under water' : share(y) > 0 ? ', partly under water' : ' in the air') + '. The scale shows ' + N2(read()) + ' newtons.',
      start() { ['c', 'd', 'is'].forEach(k => lab.ctl[k].box.classList.add('full')); },
      spot: () => [G.x, G.y0 + lab.v.d * G.k - 2.5 * G.k], /* for the automatic student */
      grab: (x, q, w, h, r) => G && Math.abs(x - G.x) < G.w * .6 + r * .5 && q > G.y - G.w * .58 - r * .4 && q < G.y + r * .7 ? 'crown' : null,
      drag(what, x, q) { const a = (q - G.y0) / G.k; if (off == null) off = lab.v.d - a; const d = Math.max(0, Math.min(TOP, Math.round(a + off))); if (d !== lab.v.d) lab.set('d', d, true); }, drop() { off = null; },
      tick(dt) {
        t += dt; const to = lab.v.d, a = y; y = L.calm() ? to : y + Math.sign(to - y) * Math.min(Math.abs(to - y), dt * 15); if (a === y) calm += dt; else calm = 0;
        if (calm > .5) { if (y === 0 && !seen().air) { seen().air = 1; lab.save(); } if (share(y) >= 1 && !seen().wet) { seen().wet = 1; lab.save(); lab.note('Under water the scale shows ' + N2(read()) + ' N. In the air it was 24.50 N.', 'ok'); if (c() === 'a') lab.hit('weigh'); } }
        if (pend) { pend.w += dt; if (pend.w > .3) { const k = pend.k; pend = null; k === 'V' ? vol() : k === 'R' ? dens() : tell(); } } return calm < .7 || !!pend;
      },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, lo = h < 330, R = lo ? 25 : sm ? 28 : 34, yB = h - (sm ? 12 : 16), head = 2 * R + (lo ? 10 : 18), k = Math.min((yB - 4 - head) / 28.8, (w - (sm ? 20 : 40)) / 33), [sx, sy] = U.slant, tub = { w: 25 * k, h: 16.8 * k, d: 19 * k, y: yB - 4 }, wide = tub.w + tub.d * sx, x0 = sm ? w - wide - 14 : (w - wide) * .56; tub.x = x0; const lvl = 15.2 * k, zz = tub.d / 2, sf = tub.y - lvl - zz * sy, cx = x0 + tub.w / 2 + zz * sx, cw = 13.4 * k, y0 = sf - FREE * k, cy = y0 + y * k; G = { x: cx, y: cy, y0, k, w: cw };
        /* the hall: a warm lamp on a stone wall, a table */
        g.fillStyle = D.fade(g, 0, 0, 0, yB, ['#0a0911', '#15121d', '#211a24']); g.fillRect(0, 0, w, yB); const br = L.rng(6), bh = lo ? 26 : 34; for (let j = 0; j * bh < yB; j++) for (let x = -(j % 2) * 40; x < w; x += 80) { g.strokeStyle = 'rgba(255,230,200,' + (.03 + .03 * br()) + ')'; g.lineWidth = 1; g.strokeRect(x + .5, j * bh + .5, 80, bh); } D.glow(g, cx, h * .32, w * (sm ? .7 : .46), [255, 190, 100], .3); D.glow(g, cx, sf, cw * 1.5, [255, 200, 110], .2);
        g.fillStyle = D.fade(g, 0, yB - 8, 0, h, ['#5a3a22', '#23150b']); g.fillRect(0, yB - 6, w, h); D.line(g, 0, yB - 6, w, yB - 6, '#94663e', 1.4);
        const hy = R + (lo ? 4 : 8); U.tubBack(g, tub, lvl, { t, rays: 5 });
        /* the crown: drawn apart, so that the water can color the part that is under it */
        const ow = Math.ceil(cw * 1.3), oh = Math.ceil(cw * .76) + 8, q = Math.min(2.5, window.devicePixelRatio || 1); if (!O || O.w !== ow || O.q !== q) { const cv = document.createElement('canvas'); cv.width = ow * q; cv.height = oh * q; O = { cv, g: cv.getContext('2d'), w: ow, q }; } const og = O.g, top = cy - oh + 4; og.setTransform(q, 0, 0, q, 0, 0); og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, ow, oh); crown(og, ow / 2, oh - 4, cw, c()); const line = sf - top; if (line < oh) { og.globalCompositeOperation = 'source-atop'; og.fillStyle = D.fade(og, 0, line, 0, oh + 20, ['rgba(40,140,205,.26)', 'rgba(8,50,100,.36)']); og.fillRect(0, Math.max(0, line), ow, oh); }
        const knot = cy - cw * .66; D.line(g, cx, hy + R, cx, knot, '#e8ecf8', 1.5); [-1, 1].forEach(s => D.line(g, cx, knot, cx + s * cw * .43, cy - cw * .27, 'rgba(232,236,248,.8)', 1.2)); g.drawImage(O.cv, cx - ow / 2, top, ow, oh); if (line > 4 && line < oh - 8) { g.beginPath(); g.ellipse(cx, sf + cw * .01, cw * .5, cw * .1, 0, .15, Math.PI - .15); g.strokeStyle = 'rgba(222,246,255,.9)'; g.lineWidth = 2; g.stroke(); } U.tubFront(g, tub);
        D.line(g, cx, 0, cx, hy - R, '#8a90a8', 5); D.dial(g, cx, hy, R, read() / 30, { ticks: 6 }); D.lcd(g, cx + R + (sm ? 38 : 48), hy, N2(read()) + ' N', { w: sm ? 68 : 80, s: sm ? 15 : 17 });
        /* what has been written down */
        const nx = sm ? 9 : Math.max(18, w * .045), ny = sm ? (lo ? 16 : 20) : h * .32, row = (i, a, b) => { D.text(g, a, nx, ny + i * 43, { s: 13, b: 500, c: '#d9d3e4', halo: '#0a0911' }); D.text(g, b, nx, ny + 18 + i * 43, { s: sm ? 16 : 19, b: 700, c: b === '?' ? '#8d86a0' : '#8ff5c8', halo: '#0a0911' }); }; row(0, 'in the air', seen().air ? N2(WEIGHT) + ' N' : '?'); row(1, 'under water', seen().wet ? N2(WEIGHT - lostAt(c())) + ' N' : '?');
      }
    };
  };

  /* ---------- a raft full of people ----------
     Pine, 3.0 m x 2.0 m x 0.30 m, 900 kg. Every person has 70 kg. Depth = mass / (density of the water x 6.0 m^2). */
  const DECK = 6, THICK = .3, RAFT = 900, ONE = 70, SHIRT = ['#e5485a', '#4fa3ff', '#ffb04c', '#43c98f', '#b48cff', '#ff8fb3', '#5fd0e6', '#f2d14e'], deep = (n, r) => (RAFT + ONE * n) / r / DECK, most = r => Math.floor((r * DECK * THICK - RAFT) / ONE);
  L.sims.raft = lab => {
    let t = 0, run = null, im = deep(0, 1000), end = 0, G = null; const rho = () => U.RHO[lab.v.w], n = () => lab.v.n, clear = () => { run = null; end = 0; }, on = () => run ? run.p.filter(p => p.x > .02).length : 0;
    const go = () => { if (!n()) { lab.note('Type in how many people go on the raft.', 'no'); return; } const r = L.rng(77); end = 0; lab.note(''); run = { t: 0, n: n(), p: Array.from({ length: n() }, (_, i) => ({ to: n() === 1 ? 1.5 : 2.76 - i * 2.52 / Math.max(6, n() - 1), x: L.calm() ? null : -1.6 - i * .62, h: 1.55 + r() * .27, c: SHIRT[i % SHIRT.length], back: i % 2, st: r() * 6 })) }; run.p.forEach(p => { if (p.x == null) p.x = p.to; }); };
    const result = () => { const k = run.n, m = most(rho()), d = deep(k, rho()) * 100, key = lab.v.w === 'water' ? 'river' : 'sea'; (lab.memo.tries = lab.memo.tries || []).push([lab.v.w, k]); lab.save(); if (k === m) { lab.note(k + ' people, and all feet are dry. The raft is ' + d.toFixed(1) + ' cm deep in the water, and it is 30 cm thick.', 'ok'); lab.hit(key); } else if (k < m) lab.note('All feet are dry. The top is still ' + (30 - d).toFixed(1) + ' cm above the water, so there is room for more.', 'no'); else lab.note(k >= 24 && k <= 27 ? 'Wet feet. Did you forget that the raft itself has a mass of 900 kg?' : k === m + 1 ? 'Wet feet. With ' + k + ' people the raft would have to be ' + d.toFixed(1) + ' cm deep in the water. It is only 30 cm thick.' : 'Wet feet. Raft and people have a mass of ' + U.fix(RAFT + ONE * k) + ' kg, more than the water that can make room.', 'no'); };
    return {
      controls: [{ k: 'w', type: 'pick', name: 'Where?', def: 'water', options: [['water', 'River'], ['sea', 'Sea, 1,025 kg/m^{3}']] }, { k: 'n', name: 'People, 70 kg each', min: 0, max: 30, step: 1, def: 0, unit: 'people', dec: 0, typed: true }, { k: 'go', type: 'button', name: 'All aboard', main: true, press: go }],
      change() { clear(); lab.note(''); },
      meters: [{ name: 'On the raft', val: () => on() + ' people' }, { name: 'Raft and people', val: () => U.fix(RAFT + ONE * on()) + '\u00a0kg' }, { name: 'Deep in the water', val: () => run && end ? Math.min(30, deep(run.n, rho()) * 100).toFixed(1) + '\u00a0cm of 30' : '\u2013' }],
      tasks: [
        { id: 'river', ask: 'How many people can the raft carry on the river, with dry feet? Work it out on paper, type it in, then test it.', hint: 'When the top just reaches the water, 3.0 \u00d7 2.0 \u00d7 0.30 = 1.8 m^{3} of water make room. What is their mass? The raft itself has a mass of 900 kg. The rest is for people.', say: 'The raft carries 12 people. When the top reaches the water, 1,800 kg of water make room. The wood takes 900 kg of that. The other 900 kg are enough for 12 people, but not for 13.' },
        { id: 'sea', ask: 'Now the same raft on the sea. How many people?', hint: '1.8 m^{3} of sea water have a mass of 1.8 \u00d7 1,025 kg.', say: 'On the sea it carries 13 people. The same 1.8 m^{3} of sea water have a mass of 1,845 kg, so there are 945 kg left for people.' }
      ],
      height: w => w < 600 ? 340 : 390,
      describe: () => 'A raft of pine lies on ' + (lab.v.w === 'sea' ? 'the sea' : 'a river') + ' at night, 30 centimeters thick. ' + (run ? on() + ' people stand on it. ' + (end ? (run.n > most(rho()) ? 'Water runs over the top.' : 'All feet are dry.') : '') : 'Nobody is on it.'),
      start() { lab.ctl.w.box.classList.add('full'); },
      tick(dt) {
        t += dt; let moving = false; if (run) { run.t += dt; run.p.forEach(p => { if (p.x < p.to) { const s = Math.min(dt * 2.9, p.to - p.x); p.x += s; p.st += s * 4.6; moving = true; } else p.x = p.to; }); }
        const k = on(), want = deep(k, rho()), lim = THICK + Math.min(.42, Math.max(0, (want - THICK) * DECK / Math.max(1, k) / .02)); /* too heavy: it goes down until the legs of the people make up for the rest (about 0.02 m^2 each) */ const to = want > THICK ? lim : want; im += (to - im) * (L.calm() ? 1 : Math.min(1, dt * 4)); if (Math.abs(to - im) < .0004) im = to; if (run && !moving && im === to && !end) { end = 1e-6; result(); } if (end) end += dt; return true;
      },
      draw(g, w, h) {
        if (w < 120) return; const sm = w < 600, lo = h < 330, y0 = h * (lo ? .62 : .61), k = Math.min(w * (sm ? .205 : .17), (y0 - 14) / 1.98), LL = 3 * k, x0 = sm ? w * .5 - LL * .42 : w * .5 - LL * .5, kind = lab.v.w, W = x => y0 + U.wave(x, t, sm ? 1 : 1.4), top = y0 - (THICK - im) * k, wet = run && end && run.n > most(rho()); G = { x0, k };
        g.fillStyle = D.fade(g, 0, 0, 0, y0, ['#04060d', '#101c3a', '#2a3a66']); g.fillRect(0, 0, w, y0 + 4); D.stars(g, w, y0 * .7, sm ? 26 : 54, t); D.glow(g, w * .86, h * .13, 70, [220, 226, 255], .3); D.dot(g, w * .86, h * .13, sm ? 11 : 14, '#eef0ff'); D.dot(g, w * .86 - 5, h * .13 - 3, sm ? 9.5 : 12, '#17244a');
        if (kind === 'water') { const r = L.rng(12); for (let x = -10; x < w + 20; x += 13 + r() * 13) { const s = 16 + r() * 26; g.beginPath(); g.moveTo(x, y0 - s); g.lineTo(x + s * .24, y0 + 2); g.lineTo(x - s * .24, y0 + 2); g.closePath(); g.fillStyle = '#0a1628'; g.fill(); } } g.fillStyle = D.fade(g, 0, y0 - 6, 0, y0 + 4, ['rgba(120,170,220,0)', 'rgba(120,170,220,.2)']); g.fillRect(0, y0 - 6, w, 10);
        U.water(g, 0, y0, w, h - y0, { kind, t, amp: sm ? 1 : 1.4, rays: 7, line: false });
        /* people behind, the raft, people in front */
        const land = x0 - .07 * k, ly = y0 - .15 * k, who = b => run && run.p.filter(p => p.back === b).forEach(p => { const x = x0 + p.x * k, onb = p.x > 0, y = (onb ? top : ly) - (b ? .055 * k : 0), go = p.x < p.to; if (x < -20) return; D.person(g, x, y, p.h * k, { c: p.c, face: 1, step: go ? p.st : null, arms: wet && onb ? [150 + Math.sin(t * 7 + p.st) * 12, 165 + Math.cos(t * 6 + p.st) * 12] : undefined }); }); who(1);
        const dy = .07 * k, wood = (y, hh) => { D.box(g, x0, y, LL, hh, 2, D.fade(g, 0, y, 0, y + hh, ['#dba764', '#b27a3d', '#7d5024']), '#efc384', 1); }; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0 + dy * 1.6, top - dy); g.lineTo(x0 + LL + dy * 1.6, top - dy); g.lineTo(x0 + LL, top); g.closePath(); g.fillStyle = '#e6bd80'; g.fill(); g.beginPath(); g.moveTo(x0 + LL, top); g.lineTo(x0 + LL + dy * 1.6, top - dy); g.lineTo(x0 + LL + dy * 1.6, top - dy + THICK * k); g.lineTo(x0 + LL, top + THICK * k); g.closePath(); g.fillStyle = '#6d4520'; g.fill(); wood(top, THICK * k); for (let i = 1; i < 10; i++) D.line(g, x0 + LL * i / 10, top + 1, x0 + LL * i / 10, top + THICK * k - 1, 'rgba(70,40,12,.5)', 1.2); who(0);
        g.fillStyle = D.fade(g, 0, ly, 0, h, ['#4c3722', '#1b120a']); g.beginPath(); g.moveTo(-2, ly); g.lineTo(land - 6, ly); g.quadraticCurveTo(land, ly, land, ly + 8); g.lineTo(land - k * .22, h); g.lineTo(-2, h); g.fill(); const G2 = L.rng(3); for (let a = 0; a < land - 6; a += 4) D.line(g, a, ly + 1, a + (G2() - .5) * 4, ly - 3 - G2() * 4, G2() < .5 ? '#2e6b35' : '#3f8a45', 1.3);
        /* the water in front of the raft */
        g.save(); const veil = new Path2D(); veil.moveTo(land - 2, W(land)); for (let x = land; x <= w; x += 6) veil.lineTo(x, W(x)); veil.lineTo(w, h); veil.lineTo(land - k * .22, h); veil.closePath(); g.clip(veil); g.fillStyle = kind === 'sea' ? 'rgba(12,112,128,.32)' : 'rgba(20,108,176,.32)'; g.fillRect(0, y0 - 6, w, h); g.restore(); const ln = []; for (let x = land + 1; x <= w; x += 6) ln.push([x, W(x)]); D.path(g, ln, kind === 'sea' ? '#dcfff6' : '#dcf6ff', 2);
        if (wet && !L.calm()) for (let i = 0; i < 16; i++) { const q = (t * 1.5 + i / 16) % 1, a = x0 + LL * ((i * .37) % 1); D.dot(g, a + (i % 2 ? 9 : -9) * q, y0 - 40 * q * (1 - q) - 2, 1.9 * (1 - q * .4), 'rgba(200,238,255,' + (1 - q) + ')'); }
        /* a closer look at the edge of the raft */
        const R = lo ? 37 : sm ? 42 : 54, lx = w - R - (sm ? 12 : 26), lyy = Math.min(h - R - 8, y0 + (h - y0) * .52 + (sm ? 8 : 6)), z = R / 6.2, edge = lyy - z * 2.2, wl = edge + (THICK - im) * 100 * z; if (lx - R > x0 + LL * .3) D.line(g, x0 + LL, top + 4, lx - R * .75, lyy - R * .66, 'rgba(196,205,230,.6)', 1.2); g.save(); g.beginPath(); g.arc(lx, lyy, R, 0, D.TAU); g.clip(); g.fillStyle = '#0c1630'; g.fillRect(lx - R, lyy - R, 2 * R, 2 * R); g.fillStyle = D.fade(g, 0, edge, 0, lyy + R, ['#dba764', '#8d5c2b']); g.fillRect(lx - R, edge, R * 1.02, 2 * R); D.line(g, lx - R, edge, lx + R * .02, edge, '#f4d3a0', 2.4); if (wl < lyy + R) { g.fillStyle = kind === 'sea' ? 'rgba(20,150,160,.8)' : 'rgba(34,130,205,.8)'; g.fillRect(lx + R * .02, wl, R, lyy + R - wl); D.line(g, lx + R * .02, wl, lx + R, wl, '#e8fbff', 2.2); if (wl < edge) { g.fillRect(lx - R, wl, R * 1.02, edge - wl); D.line(g, lx - R, wl, lx + R * .02, wl, '#e8fbff', 2.2); } } for (let i = 1; i < 8; i++) D.line(g, lx + R * .02, edge + i * z, lx - R * (i % 5 ? .1 : .2), edge + i * z, 'rgba(60,34,10,.8)', 1.3); g.restore(); D.ring(g, lx, lyy, R, '#c4cde6', 2); D.text(g, 'cm', lx - R * .26, edge + z * 1.5, { a: 'right', s: 12.5, b: 700, c: '#3a2208' });
        const tx = sm ? land + 5 : x0 + LL * .42, ty = h - 32, o = { a: sm ? 'left' : 'center', s: 13.5, b: 600, halo: '#04182e' }; D.text(g, '3.0 m \u00d7 2.0 m \u00d7 0.30 m', tx, ty, { ...o, c: '#fff' }); D.text(g, 'pine, 500 kg/m\u00b3', tx, ty + 18, { ...o, c: '#d5e6f5' });
      }
    };
  };

  /* the crown and a bar of gold on a balance: the same mass */
  const same = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 205 : 250, label: 'A balance. On the left pan lies the crown, on the right pan a bar of pure gold. The beam is level: both have a mass of 2.50 kilograms. The crown looks much larger than the bar.', cap: 'The same mass. But is it the same metal?',
    draw(g, w, h) {
      const cx = w / 2, W = Math.min(w * .29, 178), yb = 26, pan = h - 46, cw = Math.min(W * .84, (pan - yb - 26) / .74), k = cw / 16; D.glow(g, cx, h * .5, w * .5, [255, 190, 100], .3); g.fillStyle = D.fade(g, 0, h - 16, 0, h, ['#5a3a22', '#23150b']); g.fillRect(0, h - 14, w, 14); const steel = (x, a) => D.fade(g, x - a / 2, 0, x + a / 2, 0, ['#5d6379', '#dfe4f0', '#6a7087']);
      D.box(g, cx - 4, yb, 8, h - yb - 18, 2, steel(cx, 8)); D.box(g, cx - 42, h - 24, 84, 11, 4, D.fade(g, 0, h - 24, 0, h - 13, ['#c5cbdc', '#5d6379'])); D.box(g, cx - W - 6, yb - 4, 2 * W + 12, 8, 4, D.fade(g, 0, yb - 4, 0, yb + 4, ['#e6eaf4', '#767d94'])); D.dot(g, cx, yb, 7, '#f0b83a'); D.ring(g, cx, yb, 7, '#6b4a12', 1.4);
      [-1, 1].forEach(s => { const x = cx + s * W, r = Math.min(W * .62, cw * .62 + 8); D.line(g, x, yb, x - r, pan, 'rgba(214,220,236,.65)', 1.2); D.line(g, x, yb, x + r, pan, 'rgba(214,220,236,.65)', 1.2); g.beginPath(); g.ellipse(x, pan, r + 5, 7, 0, 0, D.TAU); g.fillStyle = D.fade(g, x - r, 0, x + r, 0, ['#767d94', '#eef1f8', '#8b91a8', '#c9cfe0', '#6a7087']); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.stroke(); });
      crown(g, cx - W, pan + 2, cw, 'a'); const x = cx + W, a = 5.4 * k, b = 2.3 * k, dx = 1.5 * k, dy = 1.1 * k, y = pan + 2, face = (p, f) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = '#ffe3a0'; g.lineWidth = 1; g.stroke(); }; face([[x + a, y], [x + a * .86, y - b], [x + a * .86 + dx, y - b - dy], [x + a + dx, y - dy]], '#8a5f14'); face([[x - a * .86, y - b], [x - a * .86 + dx, y - b - dy], [x + a * .86 + dx, y - b - dy], [x + a * .86, y - b]], D.fade(g, x - a, 0, x + a, 0, ['#ffe7a8', '#f6c952', '#ffdf90'])); face([[x - a, y], [x - a * .86, y - b], [x + a * .86, y - b], [x + a, y]], D.fade(g, x - a, y - b, x + a, y, ['#f8cf62', '#e0a526', '#a8761a']));
      D.text(g, 'crown: 2.50 kg', cx - W, pan + 21, { a: 'center', s: 13.5, b: 600, c: '#fff', halo: '#000' }); D.text(g, 'pure gold: 2.50 kg', cx + W, pan + 21, { a: 'center', s: 13.5, b: 600, c: '#fff', halo: '#000' });
    }
  });

  L.stop({
    id: 'finale', last: true, title: 'Is the crown real gold?', why: 'A king thinks that his goldsmith has cheated him. You can find out without a scratch on the crown.', min: 30,
    gist: 'With a scale and a tank of water you can tell gold from a mix, and you can say in advance how much a raft will carry.',
    blocks: [
      { t: 'text', title: 'The king\u2019s question', body: [
        '<p>More than 2,000 years ago, a king gave his goldsmith 2.50 kg of pure gold. He got back a beautiful crown, and its mass was 2.50 kg too.</p>',
        same,
        '<p>But people said that the goldsmith had kept some of the gold and put in silver. The king asked Archimedes to find out, without harming the crown. Whether it really happened like this, nobody knows. But the method works, and now it is your turn.</p>'] },

      { t: 'lab', sim: 'crown', title: 'The crown under water', intro: 'Drag the crown down into the water. Have paper and a calculator ready.' },

      { t: 'text', title: 'Water measures what a ruler cannot', body: [
        '<p>Nobody can measure such a crown with a ruler. The water does it for you. Under water the scale shows less, by the weight of the water that has to make room. So the lost weight gives you the volume:</p>',
        '<div class="eq">*V* = ' + F('lost weight', '*\u03c1*_{water} *g*') + ' = ' + F('1.52 N', '1,000 \u00d7 9.80') + ' = 0.000155 m^{3} <small>That is 155 cm^{3}.</small></div>',
        '<p>People who buy old jewelry still test gold like this today.</p>'] },

      { t: 'faded', title: 'How much silver is in it?', ask: 'The first crown has 16.1 g in each cm^{3}. Pure gold has 19.3 g, and silver has 10.5 g.', lines: [
        { line: 'How much lighter is 1 cm^{3} of the crown than 1 cm^{3} of gold?', ans: 3.2, unit: 'g', traps: [[5.6, 'That is the difference between the crown and silver. Compare it with gold.']], hint: 'Subtract the two densities.', steps: ['19.3 g \u2212 16.1 g = 3.2 g'] },
        { line: 'How much lighter would it be if all of it were silver?', ans: 8.8, unit: 'g', traps: [[5.6, 'That is the difference between the crown and silver. Compare silver with gold.'], [10.5, 'That is the mass of 1 cm^{3} of silver. How much less is it than gold?']], hint: 'Compare 1 cm^{3} of silver with 1 cm^{3} of gold.', steps: ['19.3 g \u2212 10.5 g = 8.8 g'] },
        { line: 'So what part of the volume is silver? Answer in percent.', ans: 36.36, unit: '%', abs: 1, traps: [[63.64, 'That is the part that is gold.'], [275, 'Divide the other way around. A part is never more than 100%.'], [30.5, 'Divide by 8.8 g, not by 10.5 g. The question is how far the crown is on the way from gold to silver.']], hint: 'All silver would make it 8.8 g lighter. It is only 3.2 g lighter.', steps: ['3.2 \u00f7 8.8 = 0.36 = 36%'], say: 'Right. That is 56 cm^{3} of silver with a mass of 0.59 kg. So the goldsmith kept 0.59 kg of the gold for himself.' }] },

      { t: 'lab', sim: 'raft', title: 'Across the river', intro: 'A raft of pine takes people across at night. How many can step on before the water comes over the top?' },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is how a liquid at rest can carry a ship.', items: [
        ['Every liquid has a density: so many kilograms in each cubic meter.', 'stop 1'],
        ['So a column of water has a weight, and it presses on the area below it.', 'stop 2'],
        ['The deeper you go, the taller this column is, so the pressure grows.', 'stop 3'],
        ['That is why the water presses harder on the bottom of a thing than on its top.', 'stop 5'],
        ['If the push that is left over is as strong as the weight of the thing, it floats.', 'stop 5']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['density', 'pressure', 'depth', 'lift', 'float', 'flow']) },

      { t: 'tell', ask: 'A small steel nail sinks. A huge steel ship floats. Explain why.', model: 'The water pushes both of them up with the weight of the water that has to make room. The nail is solid steel. It weighs almost 8 times as much as the water that makes room for it, so the push is too weak and it sinks. The ship is hollow and full of air. It sinks in only until it pushes aside as much water as it weighs itself. Then the push carries the whole ship, and it floats. Its average density, with all the air inside, is smaller than that of water.', points: ['The water pushes up with the weight of the water that has to make room.', 'The nail weighs more than the water that makes room for it.', 'The ship is hollow, so it can push aside as much water as it weighs.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
