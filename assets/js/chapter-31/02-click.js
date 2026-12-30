/* Stop 2. A counter in an empty room: background, chance, and the distance from a source. How a Geiger tube works. OpenStax 31.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c31, F = L.frac, TAU = D.TAU, lim = U.lim;

  /* ---------- a counter in a room ----------
     BG: clicks per minute without a source. HOT: clicks per minute from the source alone at 10 cm. It gets weaker with the square of the distance.
     Each click is drawn by chance (Poisson). One minute passes in six seconds. */
  const BG = 20, HOT = 4800, NEAR = 10, BINS = 300, FAST = 10, strength = d => HOT * (NEAR / d) ** 2;
  /* the notebook: clicks of the source alone against the distance, or against 1 divided by its square */
  U.clickBook = {
    sq: false, get fit() { return this.sq ? 'zero' : null; }, cols: [['Distance (cm)', r => String(r.d)], ['1/*d*^{2} (1/m^{2})', r => L.num(1e4 / (r.d * r.d))], ['Clicks in 1 min', r => L.fix(r.n, 0)], ['Source alone', r => L.fix(r.n - r.b, 0)]],
    x: r => U.clickBook.sq ? 1e4 / (r.d * r.d) : r.d, y: r => r.n - r.b, max: 12, same: (a, b) => a.d === b.d, title: 'A source at different distances',
    axes: () => ({ ...(U.clickBook.sq ? { xr: [0, 100], xt: [0, 25, 50, 75, 100], xl: '1 / distance' + L.up(2) + ' (1/m' + L.up(2) + ')' } : { xr: [0, 50], xt: [0, 10, 20, 30, 40, 50], xl: 'distance (cm)' }), yr: [0, 6000], yt: [0, 2000, 4000, 6000], yl: 'clicks per minute, source alone', fy: v => L.fix(v, 0), left: 48 }),
    about: (f, q) => U.clickBook.sq && f && q.length > 2 ? 'The points lie close to a straight line through zero. So the number of clicks goes with 1/*d*^{2}. The slope is ' + L.num(f.m) + ': at a distance of 1 m, the source alone would give about ' + Math.round(f.m) + ' clicks per minute.' : ''
  };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  /* a list in words: 18, 25, 21 and 16 */
  const list = a => a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  L.sims.geiger = lab => {
    const B = U.clickBook, book = L.notebook(lab, B), M = lab.memo, bg = () => M.bg = M.bg || [], src = () => lab.v.s === 'co'; let run = 0, n = 0, on = false, bins = [], fly = [], lamp = 0, t = 0, beep = null, last = 0; const reset = () => { run = 0; n = 0; on = false; bins = []; };
    const sound = () => { if (!lab.v.snd || t - last < .045) return; last = t; beep = beep || L.tone('square'); if (beep.on(1900, .5)) setTimeout(() => beep.off(), 14); };
    const done = () => {
      on = false; run = 60; const c = L.fix(n, 0) + (n === 1 ? ' click' : ' clicks') + ' in one minute.';
      if (!src()) { bg().push(n); while (bg().length > 14) bg().shift(); if (!M.t.bg) M.first = n; lab.save(); lab.drawTasks(); lab.note(c, 'ok'); lab.hit('bg'); if (bg().length >= 4 && !M.t.again) { M.four = bg().slice(0, 4); lab.save(); lab.hit('again'); } return; }
      if (!bg().length) { lab.note(c + ' But how many of them come without a source? Take the source away and count that first.', 'no'); return; }
      const d = lab.v.d, b = Math.round(mean(bg())); book.add({ d, n, b }); lab.note(c + ' Without the background of ' + b + ' that leaves ' + L.fix(n - b, 0) + ' from the source.', 'ok');
      if (d === NEAR && !M.t.near) { M.near = [n, b]; lab.save(); lab.hit('near'); } const one = book.pts().find(p => p.d === NEAR), two = book.pts().find(p => p.d === 2 * NEAR); if (!M.t.far && two) { if (one) { M.far = [one.n - one.b, two.n - two.b]; lab.save(); lab.hit('far'); } else lab.note(c + ' Now count at 10 cm too, to compare.'); }
    };
    return {
      controls: [
        { k: 's', type: 'pick', name: 'In the room', def: 'none', options: [['none', 'No source'], ['co', 'Cobalt\u201160']] },
        { k: 'd', name: 'Distance from the source', min: 10, max: 50, step: 5, def: 10, unit: 'cm', dec: 0 },
        { k: 'snd', type: 'check', name: 'Sound', def: false }, { k: 'sq', type: 'check', name: 'Graph against 1/*d*^{2}', def: false },
        { k: 'go', type: 'button', name: 'Count for 1 minute', main: true, press() { if (on) return; reset(); on = true; bins = new Array(BINS).fill(0); lab.note(''); } }],
      start() { B.sq = false; book.show(); lab.enable('d', false); }, extra: side => book.extra(side), close() { if (beep) beep.off(); },
      change(k) { if (k === 'snd') { if (!lab.v.snd && beep) beep.off(); return; } if (k === 'sq') { B.sq = lab.v.sq; book.show(); return; } reset(); fly = []; lab.note(''); lab.enable('d', src()); },
      meters: [{ name: 'Time', val: () => Math.floor(run + 1e-6) + '\u00a0s' }, { name: 'Clicks', val: () => L.fix(n, 0) }, { name: 'Without a source', val: () => bg().length ? (bg().length > 1 ? L.fix(mean(bg()), 1) + ' on average' : String(bg()[0])) : '\u2013' }],
      tasks: [
        { id: 'bg', ask: 'There is no source in the room. Count for one minute.', say: () => (M.first == null ? 21 : M.first) + ' clicks in one minute, and there is no source. So rays are always around you. You will read in a moment where they come from.' },
        { id: 'again', ask: 'Count three more times. Is it always the same number?', count: () => lim(bg().length - 1, 0, 3) + ' of 3', say: () => { const q = M.four || [18, 25, 21, 16]; return q.every(v => v === q[0]) ? 'This time it is: four times ' + q[0] + '. That is very rare. Count once more, and it will change.' : 'The number changes: ' + list(q) + '. Nothing in the room is different. When the next atom decays is pure chance.'; } },
        { id: 'near', ask: 'Now put cobalt\u201160 in the room, 10 cm from the counter, and count.', say: () => { const q = M.near || [4823, 20]; return L.fix(q[0], 0) + ' clicks in one minute. About ' + q[1] + ' of them would have come without the source, so you subtract them.'; } },
        { id: 'far', ask: 'Move the source twice as far away, to 20 cm. How many clicks do you expect? Decide first, then count.', hint: 'Half as many? Think of how the rays spread out in all directions.', say: () => { const q = M.far || [4803, 1203]; return 'Only about a quarter: ' + L.fix(q[1], 0) + ' from the source instead of ' + L.fix(q[0], 0) + '. At twice the distance the same rays are spread over four times the area.'; } },
        { id: 'line', ask: 'Count at five different distances, one of them 40 cm or more. Then switch the graph to 1/*d*^{2}.', count: () => Math.min(5, book.pts().length) + ' of 5', when: () => book.pts().length >= 5 && book.pts().some(p => p.d >= 40) && lab.v.sq, hold: .5, hint: 'Every count with the source goes into the notebook. The switch for the graph is next to the switch for the sound.', say: 'The points lie close to a straight line through zero. So the count goes with 1 divided by the square of the distance.' }],
      height: w => w < 600 ? 340 : 390,
      describe: () => 'A Geiger counter stands in a room. ' + (src() ? 'A source of cobalt\u201160 stands ' + lab.v.d + ' centimeters from it.' : 'There is no source.') + (on ? ' It is counting.' : run ? ' It has counted ' + L.fix(n, 0) + ' clicks in one minute.' : '') + (bg().length ? ' Counts without a source so far: ' + bg().join(', ') + '.' : ''),
      tick(dt) {
        t += dt; lamp = Math.max(0, lamp - dt * 3); const room = (hit) => { const a = lab.rnd() * TAU; fly.push({ a, off: hit ? (lab.rnd() - .5) * .8 : (lab.rnd() < .5 ? -1 : 1) * (1.4 + 9 * lab.rnd()), u: -1.1, room: 1 }); };
        for (let i = U.clicks(dt * 7, lab.rnd); i > 0; i--) room(false); if (src()) for (let i = U.clicks(dt * 34, lab.rnd); i > 0; i--) fly.push({ a: lab.rnd() * TAU, u: 0 });
        if (on) { const step = Math.min(dt * FAST, 60 - run), k = U.clicks((BG + (src() ? strength(lab.v.d) : 0)) / 60 * step, lab.rnd); if (k) { n += k; bins[Math.min(BINS - 1, Math.floor((run + step * lab.rnd()) / 60 * BINS))] += k; lamp = 1; sound(); if (!src()) for (let i = 0; i < k; i++) room(true); } run += step; if (run >= 60 - 1e-6) done(); }
        fly = fly.filter(p => (p.u += dt * (p.room ? 1.9 : 1.5)) < 1.1); return true;
      },
      grab: (x, y, w, h, r) => { const G = geo(w, h); return src() && !on && Math.abs(x - G.X(lab.v.d)) < 20 + r / 2 && y > G.ty - 96 && y < G.ty + 26 ? 'src' : null; },
      drag: (q, x, y, w, h) => { const G = geo(w, h), v = lim(Math.round((x - G.xw) / G.K / 5) * 5, 10, 50); if (v !== lab.v.d) lab.set('d', v, true); },
      draw(g, w, h) {
        const G = geo(w, h), { sm, ty, xw, K, X, cy, r } = G, hot = src(), xs = X(lab.v.d); U.room(g, w, h, ty, hot ? xs : w * .5, hot ? '120,215,165' : '120,160,230'); { const ww = sm ? 78 : 150, wh = Math.min(sm ? 54 : 94, ty * .5), wx = w - ww - (sm ? 16 : 64), wy = sm ? 12 : 20, q = L.rng(3); D.box(g, wx, wy, ww, wh, 3, D.fade(g, 0, wy, 0, wy + wh, ['#0a1230', '#1b2c57']), '#5b678a', 3); for (let i = 0; i < (sm ? 9 : 20); i++) D.dot(g, wx + 5 + q() * (ww - 10), wy + 5 + q() * (wh - 10), .6 + .6 * q(), 'rgba(230,236,255,.8)'); D.dot(g, wx + ww * .8, wy + wh * .27, sm ? 5 : 8, '#e9edfb'); D.line(g, wx + ww / 2, wy, wx + ww / 2, wy + wh, '#5b678a', 2.4); }
        /* the part of the rays that hits the window of the counter */
        if (hot) { g.fillStyle = D.fade(g, xw, 0, xs, 0, ['rgba(143,240,184,.05)', 'rgba(143,240,184,.32)']); U.poly(g, [[xs, cy], [xw, cy - r + 2], [xw, cy + r - 2]], g.fillStyle); }
        /* the rays */
        fly.forEach(p => { if (p.room) { const c = Math.cos(p.a), s = Math.sin(p.a), R = Math.max(w, h) * .62, px = xw - G.lt * .5 - s * p.off * r * 1.5, py = cy + c * p.off * r * 1.5, x = px + c * R * p.u, y = py + s * R * p.u; if (y < ty + 2) { const k = +(.75 * Math.max(0, 1 - Math.abs(p.u))).toFixed(3); D.line(g, x - c * 34, y - s * 34, x, y, 'rgba(190,210,255,' + k * .4 + ')', 1.6); D.line(g, x - c * 13, y - s * 13, x, y, 'rgba(225,234,255,' + k + ')', 2); } return; } const R = Math.max(w * .5, 180), x = xs + Math.cos(p.a) * R * p.u, y = cy + Math.sin(p.a) * R * p.u; if (y > ty - 2 || (x < xw && Math.abs(y - cy) < r)) return; g.save(); g.globalAlpha = Math.max(0, 1 - p.u) * .9; D.photon(g, x, y, p.a, { len: sm ? 18 : 24, wave: 5.5, amp: 3, c: U.G, w: 1.5 }); g.restore(); });
        /* counter, tube and source */
        U.counter(g, G.bx, ty - G.bh - 3, G.bw, G.bh, L.fix(n, 0), sm ? 'clicks' : 'clicks', lamp); D.path(g, [[G.bx + G.bw - 3, ty - G.bh * .5], [xw - G.lt - 5, ty - G.bh * .5], [xw - G.lt - 1, cy]], '#39435c', 3); D.line(g, xw - G.lt * .5, cy + r, xw - G.lt * .5, ty - 2, '#5b6684', 4); D.box(g, xw - G.lt * .5 - 15, ty - 5, 30, 5, 2, '#5b6684'); g.save(); g.translate(xw, cy); g.scale(-1, 1); U.tube(g, 0, 0, G.lt, r); g.restore(); U.shine(g, xw, cy, r * 1.4, [150, 255, 205], .4 * lamp);
        if (hot) { D.line(g, xs, cy + 8, xs, ty - 2, '#8d99b6', 3); D.box(g, xs - 14, ty - 5, 28, 5, 2, '#8d99b6'); U.shine(g, xs, cy, sm ? 26 : 38, [143, 240, 184], .8); D.dot(g, xs, cy, 7.5, '#d8ffe8'); D.ring(g, xs, cy, 7.5, '#5fd394', 2); if (!on) D.handle(g, xs, cy - (sm ? 26 : 32), 'x'); }
        /* the ruler on the table */
        for (let c = 0; c <= 50; c += 5) { const x = X(c), b = c % 10 === 0; D.line(g, x, ty + 1, x, ty + (b ? 9 : 6), '#8a95b4', 1.3); if (b && (!sm || c % 20 === 0 || c === 10)) U.word(g, c + (c === 50 || (sm && c === 40) ? ' cm' : ''), x, ty + 18, w, { a: 'center', s: 12.5, c: '#b7c1dc' }); }
        /* the paper strip with one line for each click */
        const px = sm ? 10 : 20, pw = w - 2 * px, py = ty + (sm ? 32 : 34), ph = sm ? 26 : 32; D.box(g, px, py, pw, ph, 3, D.fade(g, 0, py, 0, py + ph, ['#efeadb', '#d9d2bd'])); bins.forEach((q, i) => { if (q) D.line(g, px + pw * (i + .5) / BINS, py + 4, px + pw * (i + .5) / BINS, py + ph - 4, 'rgba(38,30,60,' + Math.min(.95, .7 + .1 * q) + ')', 1.6); }); if (on) { const x = px + pw * run / 60; D.line(g, x, py - 3, x, py + ph + 3, '#e0524a', 2); } if (!on && !run) D.text(g, 'every click will draw a line here', w / 2, py + ph / 2 + 1, { a: 'center', s: 13, c: '#5d5646' }); D.text(g, '0', px, py + ph + 11, { s: 12.5, c: '#b7c1dc' }); D.text(g, '60 s', px + pw, py + ph + 11, { a: 'right', s: 12.5, c: '#b7c1dc' });
        /* what the student counted without a source: one dot for each minute */
        const y0 = h - 20, gx = sm ? 46 : 160, gw = w - gx - (sm ? 22 : 40), q = bg(), P = v => gx + gw * Math.min(v, 40) / 40, S = sm ? 4 : 5.5, up = {}; D.line(g, gx, y0, gx + gw, y0, '#6b7695', 1.3); [0, 10, 20, 30, 40].forEach(v => { D.line(g, P(v), y0, P(v), y0 + 4, '#6b7695', 1.3); D.text(g, String(v), P(v), y0 + 13, { a: 'center', s: 12.5, c: '#b7c1dc' }); }); if (q.length > 3) { const m = mean(q), d = Math.sqrt(m); g.fillStyle = 'rgba(255,200,87,.16)'; g.fillRect(P(m - d), y0 - (sm ? 26 : 30), P(m + d) - P(m - d), sm ? 26 : 30); if (!sm && h > 320) D.text(g, 'usual range', P(m), y0 - 41, { a: 'center', s: 12.5, c: '#e8cf9a' }); }
        q.forEach((v, i) => { const k = up[v] = (up[v] || 0) + 1; D.dot(g, P(v), y0 - S - 1 - (k - 1) * S * 2, S, i === q.length - 1 && !hot ? '#fff2c8' : D.c.gold); }); if (sm) D.text(g, q.length ? 'your minutes without a source' : 'counts without a source: none yet', gx + gw / 2, y0 - 38, { a: 'center', s: 12.5, c: '#b7c1dc' }); else ['your minutes', 'without a source'].forEach((s, i) => D.text(g, s, 20, y0 - 20 + i * 16, { s: 12.5, c: '#b7c1dc' }));
      }
    };
  };
  /* (bx, bw, bh): the box of the counter; the tube ends with its window at xw, where the ruler begins; K: pixels for one centimeter; ty: the edge of the table */
  const geo = (w, h) => { const sm = w < 600, ty = Math.round(h * (sm ? .48 : h < 320 ? .5 : .56)), bw = sm ? 92 : 138, bx = sm ? 6 : 16, bh = Math.min(sm ? 62 : 88, ty - 34), lt = sm ? 42 : 92, xw = bx + bw + 12 + lt, K = (w - xw - (sm ? 20 : 34)) / 50, r = sm ? 12 : 17; return { sm, ty, bw, bx, bh, lt, xw, K, r, cy: ty - (sm ? 34 : 48), X: c => xw + c * K }; };

  /* ---------- inside the tube ----------
     One ray tears an electron out of an atom of the gas. The wire pulls it, it gets fast and tears out another one, then there are 4, 8, 16, 32. u: 0..1 how far the avalanche has come. */
  const inside = host => {
    let u = 1, raf = 0, last = 0; const STEPS = 5, fig = L.figure(host, {
      dark: true, height: w => w < 520 ? 196 : 216, label: 'A metal tube filled with gas, cut open. A thin wire with a plus charge runs along its middle. A ray has torn an electron out of an atom. On its way to the wire this electron has torn out more, and these again more: 1, 2, 4, 8, 16, 32.',
      cap: 'One ray, one avalanche, one click. (Real avalanches have many millions of electrons.)',
      draw(g, w, h) {
        const sm = w < 520, x0 = 14, x1 = w - 14, y0 = 28, y1 = h - 40, ym = (y0 + y1) / 2, ix = w * .42, iy = y0 + (ym - y0) * .16, H = ym - 5 - iy; D.box(g, x0, y0, x1 - x0, y1 - y0, 8, 'rgba(120,160,235,.08)'); [y0 - 5, y1].forEach(y => D.box(g, x0, y, x1 - x0, 6, 2, D.fade(g, 0, y, 0, y + 6, ['#c2cce2', '#5f6b87']))); const q = L.rng(4); for (let i = 0; i < (sm ? 34 : 66); i++) D.dot(g, x0 + 8 + q() * (x1 - x0 - 16), y0 + 9 + q() * (y1 - y0 - 18), 2, 'rgba(170,195,240,.34)');
        D.line(g, x0, ym, x1, ym, '#e9c66a', 3); if (u >= 1) U.shine(g, ix, ym, sm ? 60 : 84, [255, 214, 120], .55); for (let i = 0; i < 7; i++) { const x = x0 + (x1 - x0) * (i + .5) / 7; if (Math.abs(x - ix) < (sm ? 54 : 76)) continue; D.text(g, '+', x, ym - 11, { a: 'center', s: 14, b: 700, c: '#ffb7ab' }); D.text(g, '\u2212', x, y0 + 11, { a: 'center', s: 14, b: 700, c: '#9fc7ff' }); D.text(g, '\u2212', x, y1 - 10, { a: 'center', s: 14, b: 700, c: '#9fc7ff' }); }
        /* the ray flies through at once */
        const a = [ix - 74, 4], b = [ix + 128, h - 8], k = Math.min(1, u / .14), P = v => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; g.save(); g.setLineDash([7, 5]); D.line(g, a[0], a[1], ...P(k), U.G, 2); g.restore();
        const at = (j, m) => { const n = 2 ** j, W = (sm ? 5 : 7) * 2 ** (j * .8); return [ix + (n > 1 ? (m / (n - 1) - .5) * W * 1.7 : 0), iy + H * j / STEPS]; }, v = Math.max(0, (u - .14) / .86) * STEPS;
        for (let j = 0; j < STEPS; j++) for (let m = 0; m < 2 ** j; m++) for (const c of [0, 1]) { const f = lim(v - j, 0, 1); if (f <= 0) continue; const p = at(j, m), e = at(j + 1, 2 * m + c), z = [p[0] + (e[0] - p[0]) * f, p[1] + (e[1] - p[1]) * f]; D.line(g, ...p, ...z, 'rgba(116,184,255,.55)', 1.4); if (f < 1 || j === STEPS - 1) D.dot(g, ...z, sm ? 1.9 : 2.5, '#d7ebff'); }
        if (u > .1) { D.ring(g, ix, iy, 5, '#ffb7ab', 1.8); D.glow(g, ix, iy, 16, [255, 170, 150], .7); }
        D.text(g, 'ray', a[0] + 6, 13, { a: 'right', s: 13, b: 650, c: U.G }); D.text(g, 'gas', x0 + 10, y1 - 28, { s: 13, c: '#c4cfe8' }); D.text(g, sm ? 'wire' : 'wire, several hundred volts', x1 - 10, ym + 14, { a: 'right', s: 13, c: '#f0d894' }); D.text(g, u >= 1 ? 'click' : ' ', ix, h - 14, { a: 'center', s: 16, b: 750, c: '#ffe2a0' });
      }
    });
    const step = now => { raf = 0; if (!fig.view.cv.isConnected) return; if (last) u = Math.min(1, u + Math.min(.05, (now - last) / 1000) * L.speed / 2.4); last = now; fig.view.paint(); if (u < 1) raf = requestAnimationFrame(step); };
    host.append(L.el('div', { class: 'fig-ctl' }, L.el('button', { type: 'button', class: 'btn', onclick: () => { if (raf) return; u = L.calm() ? 1 : 0; last = 0; raf = requestAnimationFrame(step); } }, 'Send one ray')));
  };

  /* activities of ordinary things in Bq, mostly from their potassium */
  const THINGS = [['a banana', 12, 18, 1], ['a liter of milk', 40, 54, 2], ['a kilogram of potatoes', 100, 150, 10], ['a kilogram of garden soil', 300, 600, 20], ['a kilogram of ground coffee', 900, 1200, 50], ['a kilogram of granite', 1000, 1400, 50]];
  const FINDS = [['a piece of rock', 'the rock'], ['an old alarm clock with glowing hands', 'the clock'], ['a tile made of granite', 'the tile'], ['a bag of salt that is rich in potassium', 'the salt'], ['a dust filter from a basement', 'the filter'], ['a sample of ash', 'the ash']];

  L.stop({
    id: 'click', n: 2, title: 'The counter never stops', why: 'You switch on a Geiger counter, and no source is near. What will it do?', secs: ['31.2'], min: 25,
    gist: 'Rays are always around us, and each single click is chance. To measure a source, subtract the background. At twice the distance a small source gives a quarter of the clicks.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'Gamma rays fly through three steel plates, one behind the other. Each plate lets half of them through. Of 1,000 rays, how many get out behind the third plate?', ans: 125, unit: 'rays', traps: [[1000 / 3, 'You divided by 3. Each plate lets half of what arrives through, so halve it three times.'], [250, 'That is behind the second plate. One more to go.'], [875, 'That is how many are stopped.'], [500, 'That is behind the first plate. There are three.']], hint: 'Halve 1,000 three times.', steps: ['1,000 \u2192 500 \u2192 250 \u2192 125'] } },

      { t: 'guess', ask: 'A Geiger counter clicks for every ray that it catches. You switch one on in an ordinary room, and no source is near. What will you hear?', a: 1, options: [
        { t: 'Nothing. Without a source there is nothing to count', say: 'It did click, about 20 times a minute, although there was no source. Rays come from the ground, the walls, the air and space.' },
        { t: 'Clicks now and then, without any rhythm', say: 'Yes. About 20 clicks a minute, sometimes two close together, sometimes a long pause. When each one comes is chance.' },
        { t: 'A steady click, like the ticking of a clock', say: 'It did click, but not like a clock. Sometimes two clicks came close together, and sometimes there was a long pause. When each one comes is chance.' }] },

      { t: 'lab', sim: 'geiger', title: 'A counter in an empty room', intro: 'The counter clicks for every ray that it catches, and each click draws a line on the paper strip. One minute passes in six seconds here. You can drag the source.' },

      { t: 'text', title: 'Rays are always there', verdict: true, body: [
        '<p>The rays that you counted without a source are called the <b>background</b>. They come from</p><ul><li>the <b>ground and the walls</b>: rocks contain traces of uranium, thorium and potassium,</li><li>the <b>air</b>: radon, a radioactive gas, comes out of the ground,</li><li><b>space</b>: fast particles hit the air high above us, and some of what they set free reaches the ground,</li><li><b>food and your own body</b>: in an adult, about 4,000 atoms of potassium decay every second.</li></ul><p>The background is a normal part of the world. To measure a source, you have to subtract it:</p>',
        '<div class="eq">source alone = measured \u2212 background <small>Both for the same time, for example for one minute.</small></div>',
        '<p>The <b>activity</b> *R* tells how strong a source is: how many of its atoms decay each second. One decay in a second is one <b>becquerel</b>, 1 Bq.</p>',
        '<div class="eq">*R* = ' + F('number of decays', 'time in seconds') + ' <small>If 4,000 atoms decay each second, the activity is 4,000 Bq.</small></div>'] },

      { t: 'sort', title: 'Radioactive or not?', ask: 'Would it make a very sensitive counter click a little more?', cats: ['Radioactive', 'Not radioactive'], miss: 'Not quite. Are there radioactive atoms in it, or did rays only pass through it?', items: [
        ['A banana', 0, 'Right. Nearly all food contains potassium, and a tiny part of all potassium is radioactive. In a banana about 15 atoms decay each second. That is no reason to worry.'],
        ['A suitcase that has gone through the X-ray scanner at an airport', 1, 'Right. The rays passed through it and are gone, like the light of a lamp that you switch off.'],
        ['Your own body', 0, 'Right. You need potassium to live, and you eat it every day.'],
        ['A kitchen countertop made of granite', 0, 'Right, a little. Granite contains traces of uranium, thorium and potassium.'],
        ['An X-ray machine that is switched off', 1, 'Right. It makes its rays with high voltage. No voltage, no rays.'],
        ['The air in a house', 0, 'Right. Some radon from the ground is always in it. How much depends on the place. You will measure it at the end.']] },

      { t: 'text', title: 'Chance has rules, too', body: [
        '<p>Nobody can say when the next click will come. But the differences have a typical size. If you expect *N* clicks, the count usually (about two times out of three) lies within \u221a*N* of that. For 20 clicks this is 4 or 5, a quarter of the count. For 5,000 clicks it is about 70, only a little more than 1%. So the longer you count, the better you know the result.</p>',
        '<p>From a small source, rays fly out in all directions. At twice the distance they are spread over four times the area, so the counter catches a quarter of them:</p>',
        '<div class="eq">*N*_{2} = *N*_{1} \u00d7 (*d*_{1} / *d*_{2})^{2} <small>Clicks from the source alone at two distances *d*_{1} and *d*_{2}. It holds when nothing in between stops the rays.</small></div>',
        '<p>That is why people who work with sources use tongs: distance is the simplest protection.</p>'] },

      { t: 'text', title: 'What happens in the tube', body: [
        '<p>A single ray carries far too little energy to move a needle or to make a sound. In a Geiger tube the ray only starts something. It tears one electron out of an atom of the gas, and a wire with a high voltage does the rest:</p>',
        inside,
        '<p>There are other ways to see rays. In a <b>scintillator</b>, a clear crystal, every ray makes a tiny flash of light. The more rays hit a <b>film badge</b>, the darker it turns. People who work with X-rays wear one all day. And in a <b>cloud chamber</b> every charged particle leaves a white track in cold vapor, as in the picture on the front page of this lesson.</p>'] },

      { t: 'example', title: 'How active is the rock?', ask: 'Next to a piece of rock a counter clicks 885 times in 5.00 minutes. Without the rock it clicks 21 times a minute. The counter catches only 1 in 30 of the rays that leave the rock. What is the activity of the rock?', steps: [
        ['Find the clicks for one minute.', F('885', '5.00') + ' = 177'],
        ['Subtract the background.', '177 \u2212 21 = 156 clicks per minute'],
        ['The becquerel counts for each second, so divide by 60.', F('156', '60') + ' = 2.60 clicks per second'],
        ['The counter catches only 1 in 30. The rock sends out 30 times as many. (We count one ray for each decay.)', '*R* = 30 \u00d7 2.60 = 78.0 Bq']] },

      { t: 'practice', make: U.fresh((r, k) => {
        if (k % 3 === 0) { const b = r.step(16, 28, 1), s = r.step(12, 180, 1), t = r.pick([2, 3, 4, 5, 8, 10]), N = (b + s) * t, [w, it] = r.pick(FINDS); return { ask: 'Next to ' + w + ' a counter clicks ' + L.fix(N, 0) + ' times in ' + t + ' minutes. Without it the counter clicks ' + b + ' times a minute. How many clicks per minute come from ' + it + ' itself?', ans: s, unit: 'per minute', traps: [[b + s, 'That still contains the background. Subtract it.'], [N - b, 'Those are clicks in ' + t + ' minutes minus the background of one minute. First find the clicks for one minute.'], [s * t, 'That is for all ' + t + ' minutes. The question asks for one minute.'], [2 * b + s, 'You added the background. It is already in the count, so subtract it.']], hint: 'First divide by the time, then subtract the background.', steps: [L.fix(N, 0) + ' / ' + t + ' = ' + (b + s) + ' clicks per minute', (b + s) + ' \u2212 ' + b + ' = ' + s + ' clicks per minute'] }; }
        if (k % 3 === 1) {
          const f = r.pick([2, 3, 4, 5]), far = r() < .62, near = r.pick([10, 15, 20, 25, 30]), n = r.step(12, 90, 1) * (f > 3 ? 1 : 2), d1 = far ? near : near * f, d2 = far ? near * f : near, a = far ? n * f * f : n, x = far ? n : n * f * f;
          return { ask: 'At ' + d1 + ' cm from a small source a counter clicks ' + L.fix(a, 0) + ' times a minute. (The background is already subtracted.) How many clicks a minute do you expect at ' + d2 + ' cm?', ans: x, unit: 'per minute', traps: far ? [[a / f, 'The distance is ' + f + ' times as large. The rays spread over ' + f + ' \u00d7 ' + f + ' times the area.'], [a * f * f, 'Farther away there are fewer clicks, not more.'], [a - x, 'That is how many are lost.']] : [[a * f, 'The distance is only 1/' + f + ' as large. So the rays are spread over an area that is ' + f + ' \u00d7 ' + f + ' times smaller.'], [a / f / f, 'Closer to the source there are more clicks, not fewer.']], hint: 'Divide the first distance by the second. Take the square of that number, and multiply the clicks by it.', steps: ['(' + d1 + ' / ' + d2 + ')^{2} = ' + (far ? '1/' + f * f : f * f), far ? L.fix(a, 0) + ' / ' + f * f + ' = ' + L.fix(x, 0) + ' per minute' : L.fix(a, 0) + ' \u00d7 ' + f * f + ' = ' + L.fix(x, 0) + ' per minute'] };
        }
        const [w, lo, hi, st] = r.pick(THINGS), R = r.step(lo, hi, st), t = r.pick([2, 3, 4, 5, 6, 10]), N = R * 60 * t; if (r() < .6) return { ask: 'In ' + w + ', ' + L.fix(N, 0) + ' atoms decay in ' + t + ' minutes. What is its activity?', ans: R, unit: 'Bq', traps: [[N / t, 'That is for each minute. A becquerel is one decay each second.'], [N, 'That is the number of decays. Divide it by the time in seconds.'], [N / 60, 'You divided by one minute. The time was ' + t + ' minutes.']], hint: 'Change the time to seconds: ' + t + ' min = ' + 60 * t + ' s. Then divide.', steps: [t + ' min = ' + 60 * t + ' s', '*R* = ' + L.fix(N, 0) + ' / ' + 60 * t + ' = ' + L.fix(R, 0) + ' Bq'], say: 'Right. That is a normal value for ' + w + '. Most of it comes from potassium.' };
        return { ask: U.big(w) + ' has an activity of ' + L.fix(R, 0) + ' Bq. How many of its atoms decay in ' + t + ' minutes?', ans: N, unit: 'atoms', traps: [[R * t, 'A becquerel counts for each second. Change the minutes to seconds first.'], [R * 60, 'That is for one minute.'], [R / 60 / t, 'You divided. More time means more decays.']], hint: 'How many seconds are ' + t + ' minutes?', steps: [t + ' min = ' + 60 * t + ' s', L.fix(R, 0) + ' \u00d7 ' + 60 * t + ' = ' + L.fix(N, 0) + ' decays'] };
      }) },

      { t: 'check', qs: [
        { ask: 'A counter in an empty room shows 19, then 26, then 22 clicks in one minute. What does that tell you?', a: 0, options: [['That is normal. The number changes by chance.', 'Right. For about 20 clicks, a difference of 4 or 5 is quite usual.'], ['The counter is broken and should be repaired.', 'Then every counter would be broken. No two minutes are alike.'], ['The rays got stronger and then weaker again.', 'That is not needed to explain it. Chance alone gives such differences.']] },
        { ask: 'Next to a stone a counter clicks 23 times in one minute. The background is 20 clicks a minute. Is the stone radioactive?', a: 2, options: [['Yes, 3 clicks come from the stone.', 'Without the stone it could also have been 23. Chance changes a count of 20 by 4 or 5 all the time.'], ['No, it is just the background.', 'That is possible, but one minute does not prove it. The stone may be weakly radioactive.'], ['You cannot tell yet. Count much longer.', 'Right. In an hour you would expect 1,200 clicks from the background, give or take about 35. If you then count 1,380, it is clear.']] },
        { ask: 'You step back from a small source until you are three times as far away. The rays that reach you from the source are then', a: 1, options: [['a third of what they were', 'That would be right if they spread only sideways. But they also spread up and down.'], ['a ninth of what they were', 'Right. Three times three.'], ['a sixth of what they were', 'Take three times three, not two times three.']] },
        { ask: 'In an airplane at a height of 11 km a counter clicks many times faster than on the ground. Why?', a: 1, options: [['The engines of the plane are radioactive.', 'They burn ordinary fuel. Think of where some of the background comes from.'], ['Less air above it holds back the rays from space.', 'Right. The air over our heads protects us as well as several meters of concrete.'], ['It is colder there, and cold atoms decay faster.', 'Temperature does not change how fast nuclei decay. You will test that in stop 5.']] }] },

      { t: 'book', secs: ['31.2'], look: ['How a Geiger tube turns one ray into a pulse of current.', 'Other ways to detect rays, for example with film, or with crystals that give off light.'], q: { ask: 'A counter catches 1 in 40 of the rays that a sample sends out. It clicks 12.0 times each second, and the background is already subtracted. What is the activity of the sample? (Count one ray for each decay.)', ans: 480, unit: 'Bq', traps: [[.3, 'You divided. The sample sends out more rays than the counter catches.'], [12, 'That is what the counter catches. It misses 39 out of 40.'], [28800, 'You multiplied by 60. The clicks are already for each second.']], hint: 'The sample sends out 40 times as many rays as the counter catches.', steps: ['*R* = 40 \u00d7 12.0 = 480 Bq'] } },

      { t: 'tell', ask: 'A neighbor has bought a Geiger counter. They switch it on in the living room and hear about 20 clicks a minute, sometimes 15, sometimes 25. Now they are worried. What do you tell them?', model: 'That is normal. A counter clicks everywhere on Earth, because some rays always come from the ground, the walls, the air and from space. Even our own body is a little radioactive. The number changes from minute to minute because every single decay is chance. It would only mean something if the counter clicked much more than 20 times a minute, again and again.', points: ['Rays from nature are everywhere: this is the background.', 'The count changes by chance, also when nothing has changed.', 'Only a count that is clearly higher, for a long time, would mean something.'] }
    ]
  });
})();
