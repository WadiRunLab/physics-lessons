/* Stop 2. The photoelectric effect. The student measures Planck's constant. OpenStax 29.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k, el = L.el;

  /* binding energy in eV; the color and the shape of its points on the graph */
  const METAL = { K: ['Potassium', 2.24, '#338ced', 'dot'], Ca: ['Calcium', 2.71, '#e76624', 'square'], Ag: ['Silver', 4.73, '#00a888', 'triangle'] };
  const freq = nm => 3000 / nm; /* in 10^14 Hz */
  const mark = (g, kind, x, y, c, edge) => { g.beginPath(); if (kind === 'dot') g.arc(x, y, 5, 0, D.TAU); else if (kind === 'square') g.rect(x - 4.6, y - 4.6, 9.2, 9.2); else { g.moveTo(x, y - 6); g.lineTo(x + 6, y + 5); g.lineTo(x - 6, y + 5); g.closePath(); } g.fillStyle = c; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke(); };

  /* What the recorded points say. For each metal with two points or more: slope in V·s (Planck's constant in eV·s). */
  L.planck = pts => Object.keys(METAL).map(m => { const q = (pts || []).filter(p => p.m === m), f = L.line(q.map(p => [freq(p.nm), p.V])); return { m, name: METAL[m][0], n: q.length, fit: f, h: f ? f.m * 1e-14 : null }; }).filter(r => r.n);
  L.metalName = m => METAL[m][0];
  /* The graph of the recorded points: light on dark in the experiment, dark on white in the report. */
  const PAPER = { ink: '#10111c', soft: '#4c4f63', dim: '#8a8da0', line: '#c9cbd8', grid: '#e4e5ee' }, PRINT = { K: '#257de0', Ca: '#f47230', Ag: '#00b894' };
  L.planckGraph = (g, w, h, pts, paper) => {
    const keep = Object.assign({}, D.c); if (paper) Object.assign(D.c, PAPER);
    const o = { x: 34, y: 28, w: w - 34 - 14, h: h - 28 - 42 }, a = D.axes(g, { ...o, xr: [4, 15], yr: [0, 4], xt: [4, 6, 8, 10, 12, 14], yt: [0, 1, 2, 3, 4], xl: 'frequency (10\u00b9\u2074 Hz)', yl: 'stopping voltage (V)', yo: 28, s: 12.5 });
    L.planck(pts).forEach(r => { const kind = METAL[r.m][3], c = paper ? PRINT[r.m] : METAL[r.m][2], q = pts.filter(p => p.m === r.m); if (r.fit) { const x0 = -r.fit.b / r.fit.m, x1 = Math.min(15, Math.max(...q.map(p => freq(p.nm))) + .8); D.line(g, a.X(Math.max(4, x0)), a.Y(Math.max(0, r.fit.m * 4 + r.fit.b)), a.X(x1), a.Y(r.fit.m * x1 + r.fit.b), c, 2); } q.forEach(p => mark(g, kind, a.X(freq(p.nm)), a.Y(p.V), c, paper ? '#fff' : '#000')); const last = q.reduce((u, p) => p.V > u.V ? p : u, q[0]); const below = r.m === 'Ca'; D.text(g, r.name, a.X(freq(last.nm)) + (below ? 10 : -9), a.Y(last.V) + (below ? 11 : -10), { a: below ? 'left' : 'right', s: 12.5, b: 600, c: paper ? PAPER.ink : '#fff', halo: paper ? '#fff' : '#07070d' }); });
    Object.assign(D.c, keep);
  };

  L.sims.photo = lab => {
    const Kmax = () => K.hc / lab.v.nm - METAL[lab.v.m][1], amps = () => { const k = Kmax(), V = lab.v.V; return k <= 0 || V >= k ? 0 : 40 * lab.v.br / 100 * (1 - Math.pow(V / k, 1.5)); }, nA = () => { const a = amps(); return a > 1e-6 && a < .1 ? 'under 0.1' : a.toFixed(1); };
    let ph = [], es = [], acc = 0, t = 0, got = 0, view, tab, box;
    const pts = () => lab.memo.pts = lab.memo.pts || [], of = m => pts().filter(p => p.m === m).length;
    const graph = (g, w, h) => L.planckGraph(g, w, h, pts());
    const table = () => {
      if (!box) return; const q = pts(); box.hidden = !q.length; if (!q.length) return;
      tab.textContent = ''; tab.append(el('table', { class: 'lab-table' }, el('caption', { text: 'Your measurements' }), el('thead', {}, el('tr', {}, ['Metal', 'Wavelength', 'Frequency', 'Voltage', ''].map(s => el('th', { scope: 'col', text: s })))), el('tbody', {}, q.map((p, i) => el('tr', {}, el('td', { text: METAL[p.m][0] }), el('td', { text: p.nm + '\u00a0nm' }), el('td', { html: freq(p.nm).toFixed(2) }), el('td', { text: p.V.toFixed(2) + '\u00a0V' }), el('td', { class: 'x' }, el('button', { type: 'button', 'aria-label': 'Remove this point: ' + METAL[p.m][0] + ', ' + p.nm + ' nm', html: L.icon.no, onclick: () => { pts().splice(i, 1); lab.save(); table(); lab.drawTasks(); } })))))));
      const fits = L.planck(q).filter(r => r.fit); tab.append(el('p', { class: 'slope', html: fits.length ? fits.map(r => 'Slope for ' + r.name.toLowerCase() + ': <b>' + L.sci(r.h) + '\u00a0V\u00b7s</b>').join('<br>') : 'Frequencies are in 10<sup>14</sup>\u00a0Hz. Two points of one metal make a line.' })); view.fit(); view.paint();
      view.cv.setAttribute('aria-label', 'Graph of stopping voltage against frequency with ' + q.length + ' points. ' + fits.map(r => r.name + ': slope ' + L.plain(L.sci(r.h)) + ' volt seconds.').join(' '));
    };
    const record = () => {
      const k = Kmax(), v = lab.v; if (v.br < 1) return lab.note('The lamp is off.', 'no'); if (k <= 0) return lab.note('No electrons come out here, so there is nothing to stop. Pick a shorter wavelength.', 'no');
      if (v.V < k - 1e-9) return lab.note(v.V < .005 ? 'The electrons cross freely. Raise the stopping voltage until the current just reads zero.' : 'Some electrons still get across. Raise the stopping voltage until the current just reads zero.', 'no');
      if (v.V > k + .031) return lab.note('The current is zero, but you may have gone too far. Lower the voltage until some current comes back, then go up slowly.', 'no');
      const old = pts().find(p => p.m === v.m && Math.abs(p.nm - v.nm) < 15); if (old && old.nm !== v.nm) return lab.note('You already have a point at ' + old.nm + '\u00a0nm. Move at least 15\u00a0nm away from it, so that the line gets longer.', 'no');
      if (old) old.V = v.V; else pts().push({ m: v.m, nm: v.nm, V: v.V }); lab.save(); table(); lab.drawTasks(); lab.note('Recorded: ' + v.nm + '\u00a0nm is stopped by ' + v.V.toFixed(2) + '\u00a0V.', 'ok');
      if (of('K') >= 4) lab.hit('stop4'); if (['Ca', 'Ag'].some(m => of(m) >= 2)) lab.hit('metal');
    };
    const edge = () => {
      const { nm, m } = lab.v, on = Kmax() > 0; if (m !== 'K') return lab.note('This task is about potassium. Choose potassium for it.', 'no'); if (lab.v.br < 1) return lab.note('The lamp is off.', 'no');
      if (nm >= 551 && nm <= 555) { lab.memo.edge = nm; lab.note('The edge for potassium is at 554\u00a0nm.', 'ok'); lab.hit('edge'); } else lab.note(on ? 'Electrons do come out here, but they still do at a longer wavelength. Go further toward red.' : 'Nothing comes out here. Go to a shorter wavelength until it starts.', 'no');
    };
    return {
      start() { table(); }, change(k) { if (k === 'm' || k === 'nm') got = 0; if (k === 'm') { es = []; } },
      controls: [
        { k: 'm', type: 'pick', name: 'Metal', def: 'K', options: Object.entries(METAL).map(([k, v]) => [k, v[0]]) },
        { k: 'nm', name: 'Wavelength of the light', min: 200, max: 700, step: 1, def: 650, unit: 'nm', dec: 0, typed: true },
        { k: 'br', name: 'Brightness', min: 0, max: 100, step: 1, jump: 5, def: 30, unit: '%' },
        { k: 'V', name: 'Stopping voltage', min: 0, max: 5, step: .01, def: 0, unit: 'V', dec: 2, typed: true },
        { k: 'e', type: 'button', name: 'Mark the edge', press: edge }, { k: 'r', type: 'button', name: 'Record the stopping voltage', main: true, press: record }],
      meters: [{ name: 'Light', val: () => L.colorName(lab.v.nm) }, { name: 'Frequency', val: () => freq(lab.v.nm).toFixed(2) + ' \u00d7 10^{14} Hz' }, { name: 'Current', val: () => nA() + '\u00a0nA' }],
      tasks: [
        { id: 'red', ask: 'Shine the brightest red light you can on the potassium. Do any electrons come out?', when: () => lab.v.m === 'K' && lab.v.nm >= 625 && lab.v.br >= 95, hold: 1.2, say: 'Not one. More red light does not help.' },
        { id: 'out', ask: 'Now make the lamp dim (40% or less) and change the color until electrons come out.', when: () => lab.v.m === 'K' && Kmax() > 0 && lab.v.br >= 5 && lab.v.br <= 40 && got >= 3, hold: 0, hint: 'Go from red toward violet.', say: 'Even a faint beam does it, and it does it at once. What counts is the wavelength.' },
        { id: 'edge', ask: 'Find the longest wavelength that still works for potassium. Then press \u201cMark the edge\u201d.', hint: 'Start at 500 nm, where electrons come out. Then go toward red in small steps.', say: 'About 554 nm. Beyond it nothing comes out, no matter how bright the lamp is.' },
        { id: 'stop4', ask: 'Measure how energetic the fastest electrons are. Raise the stopping voltage until the current just reads zero, and record it. Do this at four wavelengths.', count: () => Math.min(4, of('K')) + ' of 4', hint: 'Go up in big steps first, then in steps of 0.01 V. Choose wavelengths far apart, such as 500, 400, 300 and 250 nm.', say: () => { const r = L.planck(pts()).find(q => q.m === 'K'); return 'Your points lie on a straight line with a slope of ' + (r && r.h ? L.sci(r.h) : L.sci(K.hev)) + ' V\u00b7s. Remember that number.'; } },
        { id: 'metal', ask: 'Change the metal and record two points for it. What stays the same?', count: () => Math.min(2, Math.max(of('Ca'), of('Ag'))) + ' of 2', hint: 'Calcium needs light below 458 nm, and silver needs ultraviolet light below 262 nm.', say: 'The new line starts at a different frequency, but it is just as steep. The slope does not depend on the metal at all.' }
      ],
      height: w => w < 600 ? 330 : 390,
      describe: () => { const k = Kmax(); return 'A lamp shines ' + L.colorName(lab.v.nm) + ' light on a ' + METAL[lab.v.m][0].toLowerCase() + ' plate in a glass tube. ' + (lab.v.br < 1 ? 'The lamp is off.' : k <= 0 ? 'No electrons come out.' : 'Electrons fly out of the plate. ' + (lab.v.V >= k ? 'All of them turn back before they reach the other plate.' : nA() + ' nanoamperes reach the other plate.')); },
      extra(side) { const gbox = el('div', {}); tab = el('div', {}); box = el('div', { class: 'data' }, gbox, tab); side.append(box); view = L.canvas(gbox, () => 236, graph, 'Graph of stopping voltage against frequency'); },
      tick(dt) {
        const v = lab.v, k = Kmax(), C = .62; t += dt; acc += dt * v.br * .17; while (acc > 1) { acc--; ph.push({ u: 0, o: lab.rnd() * 2 - 1 }); }
        ph = ph.filter(p => { p.u += dt * 1.35; if (p.u < 1) return true; if (k > 0) { const q = k * Math.pow(lab.rnd(), 2 / 3); es.push({ s: 0, v: Math.max(.16, Math.sqrt(q)), o: p.o, d: (lab.rnd() - .5) * .5 }); } return false; });
        es = es.filter(e => { e.v -= v.V / 2 * C * dt; e.s += e.v * C * dt; if (e.s >= 1) { got++; return false; } return e.s >= 0; }); return ph.length > 0 || es.length > 0 || v.br > 0;
      },
      draw(g, w, h) {
        const v = lab.v, sm = w < 600, c = L.rgb(v.nm), css = c.join(','), br = v.br / 100, px = w * (sm ? .13 : .2), cx = w * (sm ? .87 : .8), ty = h * .24, th = h * .4, my = ty + th / 2, ph2 = th * .36, x0 = px - (sm ? 22 : 44), x1 = cx + (sm ? 22 : 44), I = amps(), base = h - (sm ? 44 : 50);
        /* wires, meter and battery */
        g.lineJoin = 'round'; g.beginPath(); g.moveTo(px, my + ph2); g.lineTo(px, base); g.lineTo(cx, base); g.lineTo(cx, my + ph2); g.strokeStyle = '#6c7088'; g.lineWidth = 2.2; g.stroke();
        const ax = px + (cx - px) * .3, bx = px + (cx - px) * .72, R = sm ? 21 : 26; D.dot(g, ax, base, R, '#0d0e17'); D.ring(g, ax, base, R, '#9fa4bd', 2); const ang = Math.PI * (1.2 + .6 * Math.min(1, I / 40)); for (let i = 0; i <= 4; i++) { const q = Math.PI * (1.2 + .15 * i); D.line(g, ax + Math.cos(q) * (R - 7), base + 7 + Math.sin(q) * (R - 7), ax + Math.cos(q) * (R - 3.5), base + 7 + Math.sin(q) * (R - 3.5), '#9fa4bd', 1.4); } D.line(g, ax, base + 7, ax + Math.cos(ang) * (R - 6), base + 7 + Math.sin(ang) * (R - 6), D.c.beam, 2.2); D.text(g, 'nA', ax, base + 14, { a: 'center', s: 11 });
        g.fillStyle = '#000'; g.fillRect(bx - 11, base - 4, 22, 8); D.line(g, bx - 8, base - 17, bx - 8, base + 17, '#dfe2ee', 2.4); D.line(g, bx + 8, base - 9, bx + 8, base + 9, '#dfe2ee', 5); D.text(g, '\u2212', bx + 22, base - 13, { s: 15, a: 'center', b: 700 }); D.text(g, '+', bx - 22, base - 13, { s: 15, a: 'center', b: 700 }); D.text(g, v.V.toFixed(2) + ' V', bx, base + 29, { a: 'center', s: 13, c: '#fff', b: 600 }); D.text(g, 'current ' + nA() + ' nA', ax, base + (sm ? 33 : 38), { a: 'center', s: 13, c: '#fff', b: 600 });
        /* glass tube */
        D.box(g, x0, ty, x1 - x0, th, th / 2.4, 'rgba(150,180,255,.05)', 'rgba(190,210,255,.5)', 1.6); D.line(g, x0 + th * .4, ty + 7, x1 - th * .4, ty + 7, 'rgba(255,255,255,.16)', 3);
        /* lamp and beam */
        const lx = px + (cx - px) * (sm ? .62 : .56), ly = Math.max(h * .09, sm ? 33 : 38), face = px + 7, dx = face - lx, dy = my - ly, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, bw = sm ? 13 : 18, end = ph2 * .72;
        if (br > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = D.fade(g, lx, ly, face, my, ['rgba(' + css + ',' + (.12 + .5 * br) + ')', 'rgba(' + css + ',' + (.05 + .3 * br) + ')']); g.beginPath(); g.moveTo(lx - uy * bw, ly + ux * bw); g.lineTo(face, my - end); g.lineTo(face, my + end); g.lineTo(lx + uy * bw, ly - ux * bw); g.fill(); D.glow(g, face, my, 40 + 40 * br, c, .5 * br); g.restore(); }
        ph.forEach(p => { const q = p.u, y0 = p.o * bw * .8, x = lx + (face - lx) * q - uy * y0 * (1 - q), y = ly + ux * y0 * (1 - q) + (my + p.o * end * .85 - ly) * q; D.photon(g, x, y, Math.atan2(uy, ux), { len: 34, wave: 3 + 11 * (v.nm - 200) / 500, amp: 5, c: 'rgb(' + css + ')', w: 1.8, ph: t * 9 }); });
        g.save(); g.translate(lx, ly); g.rotate(Math.atan2(uy, ux)); D.box(g, -34, -bw - 3, 38, bw * 2 + 6, 6, D.fade(g, 0, -bw, 0, bw, ['#5d6178', '#c5c9d8', '#3e4155'])); D.box(g, 2, -bw, 5, bw * 2, 2, br > 0 ? 'rgb(' + css + ')' : '#23252f'); g.restore();
        /* plates */
        const plate = (x, col) => { D.box(g, x - 6, my - ph2, 12, ph2 * 2, 2, D.fade(g, x - 6, 0, x + 6, 0, col)); };
        plate(px, { K: ['#7d86a5', '#dfe4f4', '#8790ad'], Ca: ['#8c8470', '#efe7cf', '#99917b'], Ag: ['#8b93a0', '#ffffff', '#a6aebb'] }[v.m]); plate(cx, ['#555a70', '#a7acc0', '#5b6077']);
        /* electrons */
        const a = px + 8, b = cx - 8; g.globalCompositeOperation = 'lighter'; es.forEach(e => D.glow(g, a + (b - a) * e.s, my + e.o * end * .85 + e.d * e.s * ph2, 9, [111, 227, 255], .5)); g.globalCompositeOperation = 'source-over'; es.forEach(e => D.dot(g, a + (b - a) * e.s, my + e.o * end * .85 + e.d * e.s * ph2, 3.4, '#d8f7ff'));
        D.text(g, METAL[v.m][0].toLowerCase(), px, ty - 12, { a: 'center', s: 13, c: '#fff', b: 600 }); if (br > 0 && Kmax() <= 0) D.text(g, 'no electrons', (px + cx) / 2 + 20, my + ph2 * .55, { a: 'center', s: 14 }); if (br > 0 && v.nm < 380) { const q = lx - 34 * ux + (bw + 3) * Math.abs(uy) + 9; (sm ? ['ultraviolet,', 'invisible to you'] : ['ultraviolet, invisible to you']).forEach((s, i) => D.text(g, s, q, ly - 10 + 16 * i, { s: 12.5, max: w - q - 6 })); }
        if (v.V > .004) { const ay = ty + th - 14; D.arrow(g, (px + cx) / 2 + 40, ay, (px + cx) / 2 - 40, ay, D.c.rose, 2); D.text(g, 'push back', (px + cx) / 2 + 48, ay, { s: 12.5 }); }
      }
    };
  };

  /* The photon pays the binding energy, the electron keeps the rest. */
  const pay = d => {
    let nm = 400; const BE = 2.24, wrap = el('div', {}); d.append(wrap);
    const f = L.figure(wrap, {
      dark: true, height: w => w < 520 ? 168 : 158, label: 'Two bars. The upper bar is the energy of the photon. The lower bar shows how it is spent: first 2.24 electron volts to get out of potassium, and the rest is kinetic energy.',
      cap: 'Potassium. Move the slider to change the light.',
      draw(g, w, h) {
        const E = K.hc / nm, x = 16, W = w - 32, k = W / 6.4, y1 = 34, y2 = 98, bh = 30, ok = E > BE; void h; D.text(g, 'One photon brings ' + E.toFixed(2) + ' eV', x, 18, { s: 14, b: 600, c: '#fff' }); D.box(g, x, y1, E * k, bh, 3, L.css(nm));
        D.text(g, ok ? 'Out of the metal, with energy to spare' : 'Not enough to get out', x, 84, { s: 14, b: 600, c: ok ? '#fff' : D.c.rose }); D.box(g, x, y2, Math.min(E, BE) * k, bh, 3, '#8a90ab'); D.box(g, x, y2, BE * k, bh, 3, null, '#c8ccde', 1.5); D.text(g, 'way out 2.24 eV', x + 9, y2 + bh / 2 + 1, { s: 13, b: 600, c: '#0b0c14', max: BE * k - 16 });
        if (ok) { const r = (E - BE) * k; D.box(g, x + BE * k + 2, y2, Math.max(1, r - 2), bh, 3, D.c.beam); const s = 'moving ' + (E - BE).toFixed(2) + ' eV'; g.font = '600 13px ' + D.FONT; const tw = g.measureText(s).width; if (r > tw + 18) D.text(g, s, x + BE * k + 11, y2 + bh / 2 + 1, { s: 13, b: 600, c: '#04222b' }); else D.text(g, s, x + E * k + 9, y2 + bh / 2 + 1, { s: 13, b: 600, c: '#fff' }); } D.line(g, x + BE * k, y1 - 3, x + BE * k, y2 + bh + 5, 'rgba(255,255,255,.55)', 1, [4, 4]);
      }
    });
    const out = el('output', {}), r = el('input', { type: 'range', min: 200, max: 700, step: 5, value: nm, 'aria-label': 'Wavelength of the light', oninput: () => { nm = +r.value; put(); } }), put = () => { r.style.setProperty('--at', (nm - 200) / 5 + '%'); out.textContent = nm + ' nm, ' + L.colorName(nm); r.setAttribute('aria-valuetext', out.textContent); f.view.paint(); };
    wrap.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  const METALS = [['sodium', 2.28], ['potassium', 2.24], ['calcium', 2.71], ['magnesium', 3.68], ['silver', 4.73], ['aluminum', 4.08], ['gold', 4.82]];

  L.stop({
    id: 'photoelectric', n: 2, nm: 635, title: 'Knocking electrons out with light', why: 'Why can a dim violet lamp do what a bright red lamp can\u2019t?', secs: ['29.2'], min: 25,
    gist: 'Light comes in photons with energy *hf*. One photon goes to one electron. If it brings more than the binding energy, the electron gets out and keeps the rest.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'The size of an energy step is *hf*. Which light goes with the biggest steps?', a: 2, options: [['Red', 'Red has the lowest frequency of the three, so it has the smallest steps.'], ['Green', 'Closer, but there is a color with an even higher frequency.'], ['Violet', 'Right. Violet has the shortest wavelength, so the highest frequency and the biggest step *hf*.']] } },

      { t: 'guess', ask: 'A red lamp shines on a piece of potassium, and no electrons come out. What would get them out?', a: 2, options: [
        { t: 'Making the red lamp ten times brighter', say: 'You tried that. At full brightness, red light still frees nothing. The color has to change.' },
        { t: 'Leaving the red lamp on for an hour', say: 'Waiting does not help. Red light frees nothing in an hour, and violet light frees electrons at once.' },
        { t: 'Using a violet lamp, even a dim one', say: 'Yes. A dim violet lamp works right away, and red light never does.' }] },

      { t: 'lab', sim: 'photo', title: 'Knock some electrons loose', intro: 'A lamp shines on a metal plate in an empty glass tube. If the light knocks electrons out, they fly to the other plate and the meter shows a current. The battery can push them back.' },

      { t: 'text', title: 'Light comes in packets', verdict: true, body: [
        '<p>In 1905 Albert Einstein took Planck\u2019s steps one step further. He said that light itself comes in packets. A packet of light is called a <b>photon</b>, and its energy is *E* = *hf*.</p><p>One photon goes to one electron and gives it everything it has. Part of the energy pays for getting out of the metal. That part is the <b>binding energy</b>, *BE* (many books call it the work function). The electron keeps the rest as kinetic energy.</p>',
        '<div class="eq">*KE*_{e} = *hf* \u2212 *BE* <small>The most kinetic energy an electron can have. Electrons from deeper in the metal lose some on the way out.</small></div>',
        pay,
        '<p>This explains everything you saw:</p><ul><li>One red photon brings less than *BE*. Many weak photons don\u2019t help, because an electron takes only one at a time.</li><li>A brighter lamp sends more photons, so more electrons come out. They are not any faster.</li><li>Each volt of stopping voltage takes 1 eV from an electron. If 0.86 V stops the fastest ones, they had 0.86 eV.</li></ul>',
        (d, c) => { const p = (((c.st.b.lab1 || {}).lab || {}).pts), r = L.planck(p).find(q => q.h); d.append(el('div', { class: 'prose', html: L.mk('<p>The slope of the line on your graph is Planck\u2019s constant. ' + (r ? 'You measured <b>' + L.sci(r.h) + ' eV\u00b7s</b>. The accepted value is 4.14 \u00d7 10^{\u221215} eV\u00b7s, so you were off by ' + (Math.abs(r.h / 4.136e-15 - 1) < .005 ? 'less than 1' : Math.max(1, Math.round(100 * Math.abs(r.h / 4.136e-15 - 1)))) + '%.' : 'If you record two points or more in the experiment, you get your own value for it.') + ' Robert Millikan measured it this way in 1916. He had set out to prove Einstein wrong.</p>') })); },
        '<p>A shortcut for problems: since *f* = *c*/*\u03bb*, the energy is *E* = *hc*/*\u03bb*, and *hc* is 1240 eV\u00b7nm.</p><div class="eq">*E* = ' + L.frac('1240 eV\u00b7nm', '*\u03bb*') + ' <small>Put the wavelength in nm and you get the energy in eV.</small></div>'] },

      { t: 'sort', title: 'Wave or photons?', ask: 'Imagine light were only a wave, with its energy spread evenly over the whole beam. Which facts could that explain, and which ones need photons?', cats: ['A wave could do it', 'Needs photons'], miss: 'Think about a water wave. What happens when it gets bigger, or when it keeps going for longer?', items: [
        ['Twice as much violet light frees twice as many electrons.', 0, 'Right. A stronger wave carries more energy, so this fact alone does not settle anything.'],
        ['Red light frees no electrons from potassium, however bright it is.', 1, 'Right. A wave of any color would do it if it were strong enough.'],
        ['Electrons come out at once, even in very faint light.', 1, 'Right. Energy that is spread out would need time to add up. A photon delivers it in one hit.'],
        ['Brighter light does not make the electrons faster.', 1, 'Right. A stronger wave should shake them harder. A photon\u2019s energy depends only on its frequency.']] },

      { t: 'example', title: 'From light to electrons', ask: 'Ultraviolet light of 300 nm shines on calcium, which has a binding energy of 2.71 eV. How much kinetic energy can an electron have, and which voltage stops it?', steps: [
        ['Find the energy of one photon.', '*E* = ' + L.frac('1240 eV\u00b7nm', '300 nm') + ' = 4.13 eV'],
        ['Compare it with the binding energy. 4.13 eV is more than 2.71 eV, so electrons do come out.', ''],
        ['Subtract what it costs to get out.', '*KE*_{e} = 4.13 eV \u2212 2.71 eV = 1.42 eV'],
        ['Each volt takes 1 eV from an electron.', '*V* = 1.42 V']] },

      { t: 'faded', ask: 'Violet light of 380 nm shines on potassium, which has a binding energy of 2.24 eV.', lines: [
        { line: 'The energy of one photon:', ans: K.hc / 380, unit: 'eV', traps: [[380 / K.hc, 'That is upside down. Divide 1240 by the wavelength.']], hint: 'Divide 1240 by the wavelength in nm.', steps: ['*E* = 1240 \u00f7 380 = 3.26 eV'] },
        { line: 'The most kinetic energy an electron can have:', ans: K.hc / 380 - 2.24, unit: 'eV', traps: [[K.hc / 380 + 2.24, 'You added. The electron has to pay the binding energy, so subtract it.']], hint: 'Take the photon\u2019s energy and subtract the binding energy.', steps: ['*KE*_{e} = 3.26 eV \u2212 2.24 eV = 1.02 eV'] },
        { line: 'The voltage that stops the fastest electrons:', ans: K.hc / 380 - 2.24, unit: 'V', hint: 'Each volt takes 1 eV from an electron.', steps: ['An electron with 1.02 eV is stopped by 1.02 V.'], say: 'Right. The number stays the same, and eV turns into V.' }] },

      { t: 'practice', make: (r, k) => {
        const [name, BE] = r.pick(METALS);
        if (k % 3 === 0) { let nm; do nm = r.step(150, 520, 5); while (K.hc / nm - BE < .4 || K.hc / nm - BE > 3 || nm === 450 || nm === 420 || nm === 400); const E = K.hc / nm; return { ask: 'Light of ' + nm + ' nm shines on ' + name + ', which has a binding energy of ' + BE.toFixed(2) + ' eV. What is the greatest kinetic energy of the electrons?', ans: E - BE, unit: 'eV', traps: [[E, 'That is the energy of the photon. The electron has to pay the binding energy out of it.'], [E + BE, 'You added the binding energy. The electron has to pay it, so subtract.'], [BE - E, 'You subtracted the wrong way around.']], hint: 'First find the photon\u2019s energy, 1240 divided by the wavelength. Then subtract the binding energy.', steps: ['*E* = 1240 \u00f7 ' + nm + ' = ' + E.toFixed(3) + ' eV', '*KE*_{e} = ' + E.toFixed(3) + ' \u2212 ' + BE.toFixed(2) + ' = ' + (E - BE).toFixed(2) + ' eV'] }; }
        if (k % 3 === 1) { const nm = K.hc / BE; return { ask: 'The binding energy of ' + name + ' is ' + BE.toFixed(2) + ' eV. What is the longest wavelength that can knock electrons out of it?', ans: nm, unit: 'nm', traps: [[BE / K.hc, 'That is upside down. Divide 1240 by the energy.'], [K.hc * BE, 'You multiplied. From *E* = 1240/*\u03bb* you get *\u03bb* = 1240/*E*.']], hint: 'At the longest wavelength the photon brings just enough: its energy equals the binding energy.', steps: ['The photon has to bring at least ' + BE.toFixed(2) + ' eV, so 1240/*\u03bb* = ' + BE.toFixed(2), '*\u03bb* = 1240 \u00f7 ' + BE.toFixed(2) + ' = ' + L.num(nm) + ' nm'], say: nm > 380 ? 'Right. That is visible light.' : 'Right. That is ultraviolet, so visible light does nothing to ' + name + '.' }; }
        const KE = r.step(.35, 1.9, .05), nm = Math.round(K.hc / (BE + KE)), E = K.hc / nm; return { ask: 'Light of ' + nm + ' nm knocks electrons out of an unknown metal. A voltage of ' + KE.toFixed(2) + ' V just stops the fastest ones. What is the binding energy of the metal?', ans: E - KE, unit: 'eV', traps: [[E, 'That is the energy of the photon. The electron kept some of it.'], [E + KE, 'You added. The photon\u2019s energy is the total: subtract what the electron kept.']], hint: 'The photon\u2019s energy is split in two: the binding energy and the kinetic energy. The voltage tells you the kinetic energy.', steps: ['Photon: 1240 \u00f7 ' + nm + ' = ' + E.toFixed(3) + ' eV', 'Kinetic energy: ' + KE.toFixed(2) + ' V stops electrons with ' + KE.toFixed(2) + ' eV', '*BE* = ' + E.toFixed(3) + ' \u2212 ' + KE.toFixed(2) + ' = ' + (E - KE).toFixed(2) + ' eV'], say: 'Right. ' + name[0].toUpperCase() + name.slice(1) + ' has a binding energy of ' + BE.toFixed(2) + ' eV, so that is probably your metal.' };
      } },

      { t: 'check', qs: [
        { ask: 'Violet light is knocking electrons out of potassium. You make the same light twice as bright. What changes?', a: 0, options: [
          ['Twice as many electrons come out, with the same energies.', 'Right. Twice the brightness means twice the photons, and each photon is the same as before.'],
          ['The same number of electrons come out, but faster.', 'The speed depends on the energy of one photon, and the color did not change.'],
          ['More electrons come out, and they are faster.', 'More of them, yes. But each electron still gets one photon of the same energy.']] },
        { ask: 'Green light frees electrons from metal A but not from metal B. What do you know?', a: 1, options: [
          ['A has the greater binding energy.', 'Then A would be the harder one. Green light works on A.'], ['B has the greater binding energy.', 'Right. A green photon brings enough for A and not enough for B.'], ['B needs a brighter green lamp.', 'Brightness only changes how many photons arrive. Each of them is still too weak for B.']] },
        { ask: 'The binding energy of a metal is 2.3 eV. Two photons of 1.5 eV each hit the metal, one after the other. What happens?', a: 2, options: [
          ['One electron comes out with 0.7 eV.', 'That would need one electron to collect both photons. In ordinary light an electron takes only one.'], ['Two electrons come out.', 'Each electron would need 2.3 eV, and each photon brings only 1.5 eV.'], ['Nothing comes out.', 'Right. One photon goes to one electron, and 1.5 eV is not enough.']] }] },

      { t: 'book', secs: ['29.2'], look: ['The list of facts about the photoelectric effect. You saw most of them in the tube.', 'The example with violet light on calcium. Do it on paper before you read the solution.'], q: { ask: 'What is the longest wavelength that can knock electrons out of calcium?', ans: 459, abs: 4, unit: 'nm', hint: 'Look for calcium in the section. You can also work it out from its binding energy, 2.71 eV.', steps: ['At the longest wavelength, a photon brings just the binding energy: 1240/*\u03bb* = 2.71', '*\u03bb* = 1240 \u00f7 2.71 = 458 nm', 'The book gets 459 nm, because it rounds a little differently.'], say: 'Right. Green, yellow and red light do nothing to calcium.' } },

      { t: 'tell', ask: 'Why can a dim violet lamp knock electrons out of potassium when a bright red lamp can\u2019t?', model: 'Light comes in photons, and an electron takes one photon at a time. A violet photon has more energy than the electron needs to get out of the metal. A red photon has less. A brighter red lamp only sends more photons that are each too weak.', points: ['One electron takes one photon.', 'A photon\u2019s energy depends on the frequency (or the color), not on the brightness.', 'The photon must bring at least the binding energy.'] }
    ]
  });
})();
