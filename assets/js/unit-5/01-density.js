/* Stop 1. Mass, volume and density. OpenStax 11.1 and 11.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u5, el = L.el, F = L.frac;

  /* ---------- a balance and a measuring cylinder ----------
     Everything is drawn to scale. Lengths in cm, volumes in cm^3 (= mL), masses in g. d: width, h: height, taper: foot narrower than the top. The gray pieces are titanium. */
  const ROD = d => Math.PI / 4 * d * d, P = {
    A: { name: 'A', long: 'Gray A', m: 54.1, V: 12, mat: 'titanium', d: 3 }, B: { name: 'B', long: 'Gray B', m: 107.9, V: 24, mat: 'titanium', d: Math.cbrt(6 * 24 / Math.PI), ball: 1 }, C: { name: 'C', long: 'Gray C', m: 180.3, V: 40, mat: 'titanium', d: 3 },
    copper: { name: 'copper', long: 'Copper', m: 132, V: 15, mat: 'copper', d: 2.4 }, ice: { name: 'ice', long: 'Ice', m: 44, V: 48, mat: 'ice', d: 3.9 }, pine: { name: 'pine', long: 'Pine', m: 60, V: 120, mat: 'pine', d: 4.3 }, cork: { name: 'cork', long: 'Cork', m: 12, V: 50, mat: 'cork', d: 3.9, taper: .87 }
  }, IDS = Object.keys(P), GRAY = ['A', 'B', 'C'], JAR = { d: 5.05, S: 20, h: 13.6, start: 100 };
  IDS.forEach(i => { const p = P[i]; p.h = p.ball ? p.d : p.V / (p.taper ? Math.PI / 12 * p.d * p.d * (1 + p.taper + p.taper ** 2) : ROD(p.d)); p.floats = p.m < p.V; });
  /* the part of a piece that is under water when s cm of its height are */
  const under = (p, s) => { const u = Math.max(0, Math.min(1, s / p.h)); return p.ball ? u * u * (3 - 2 * u) : u; };
  /* the water level (cm) with the foot of the piece at height y: what is under water pushes the level up */
  const level = (p, y) => { let a = JAR.start / JAR.S, b = a + (p ? p.V / JAR.S : 0); if (!p) return a; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (c > JAR.start / JAR.S + p.V * under(p, c - y) / JAR.S) b = c; else a = c; } return a; };
  const METALS = { Al: ['Aluminum', 2.7], Ti: ['Titanium', 4.5], Zn: ['Zinc', 7.1], Fe: ['Iron', 7.8], Pb: ['Lead', 11.3] };

  /* The graph of the measured pieces: mass against volume, with the line for water. Also used in the report. */
  const steep = pts => { const q = pts.filter(p => GRAY.includes(p.id)), a = q.reduce((s, p) => s + p.m * p.V, 0), b = q.reduce((s, p) => s + p.V * p.V, 0); return q.length > 1 ? a / b : null; };
  U.massGraph = (g, w, h, pts) => {
    const paper = D.c.ink === '#10111c', k = steep(pts), gray = paper ? '#5f6279' : '#d3d6e4', blue = paper ? '#1668a8' : '#58b9f2';
    const a = D.graph(g, w, h, { xr: [0, 130], yr: [0, 200], xt: [0, 20, 40, 60, 80, 100, 120], yt: [0, 50, 100, 150, 200], xl: 'volume (cm\u00b3)', yl: 'mass (g)', left: 40, curves: [{ f: v => v, from: 0, to: 130, c: blue }].concat(k ? [{ f: v => k * v, from: 0, to: 200 / k, c: gray }] : []), dots: pts.map(p => [p.V, p.m, GRAY.includes(p.id) ? gray : D.c.gold]) });
    const t = (s, v, m, o) => D.text(g, s, a.X(v), a.Y(m), { s: 12.5, b: 600, c: paper ? D.c.ink : '#fff', halo: paper ? '#fff' : '#07070d', ...o }); t('water: 1 g in each cm\u00b3', 126, 138, { a: 'right', c: blue }); if (k) t('gray: ' + k.toFixed(1) + ' g in each cm\u00b3', 50, 190, { c: gray });
    pts.forEach(p => { const x = a.X(p.V), y = a.Y(p.m), top = p.id === 'copper' || p.id === 'pine'; D.text(g, P[p.id].name, top ? x : x + 9, top ? y - 13 : y + (p.id === 'cork' ? 1 : 8), { a: top ? 'center' : 'left', s: 12.5, b: 600, c: paper ? D.c.ink : '#fff', halo: paper ? '#fff' : '#07070d' }); });
  };
  U.massBook = { title: 'Your measurements', max: 7, same: (a, b) => a.id === b.id, x: p => p.V, y: p => p.m, cols: [['Piece', p => P[p.id].long], ['Mass', p => p.m.toFixed(1) + ' g'], ['Volume', p => p.V + ' cm^{3}'], ['Density', p => '<b>' + (p.m / p.V).toFixed(2) + '</b> g/cm^{3}']], about: () => 'Density is the mass divided by the volume.' };

  L.sims.bench = lab => {
    const at = {}, body = {}, know = {}; let G = null, t = 0, jar = null, pan = null, lcd = 0, hand = null, dip = null, rip = 0, size = ''; IDS.forEach(i => { at[i] = 'shelf'; body[i] = { x: 0, y: 0, new: 1 }; know[i] = {}; });
    const book = L.notebook(lab, { ...U.massBook, about: (f, q) => { if (graph) { graph.fit(); graph.paint(); graph.cv.setAttribute('aria-label', 'Graph of mass against volume with ' + q.length + ' pieces.' + (steep(q) ? ' The gray pieces lie on a line through zero, with ' + steep(q).toFixed(1) + ' grams in each cubic centimeter.' : '')); } return U.massBook.about(); } }), pts = () => book.pts(), has = i => pts().some(p => p.id === i); let graph = null;
    const free = where => IDS.forEach(i => { if (at[i] === where) at[i] = 'shelf'; });
    const put = (i, where) => { if (where !== 'shelf') moved = true; if (where !== 'shelf') free(where); at[i] = where; if (where === 'jar') dip = { i, y: JAR.h + .8, v: 0, wait: 0, held: 0, there: 0 }; else if (dip && dip.i === i) dip = null; if (where === 'pan') pan = { i, wait: 0 }; else if (pan && pan.i === i) pan = null; lab.wake(); };
    const learn = (i, k) => {
      const p = P[i]; if (know[i][k]) return; know[i][k] = 1; if (!know[i].m || !know[i].V) { lab.note(k === 'm' ? p.long + ' has a mass of ' + p.m.toFixed(1) + ' g. Now its volume: put it into the water.' : p.long + (p.floats ? ' floats, so a thin needle pushes it under. It' : '') + ' makes the water rise by ' + p.V + ' mL, so its volume is ' + p.V + ' cm^{3}. Now put it on the balance.'); return; }
      const first = !has(i); book.add({ id: i, m: p.m, V: p.V }); lab.note((first ? 'Written down: ' : 'You already have ') + p.long.toLowerCase().replace(/ ([abc])$/, (q, c) => ' ' + c.toUpperCase()) + ', ' + p.m.toFixed(1) + ' g in ' + p.V + ' cm^{3}.' + (p.floats && k === 'V' ? ' It floats, so a thin needle holds it under.' : ''), 'ok');
      if (!lab.memo.one) lab.memo.one = i; lab.hit('one'); if (GRAY.every(has)) lab.hit('gray'); if (IDS.filter(q => P[q].floats && has(q)).length >= 2) lab.hit('float');
    }; let moved = false;
    const guess = () => { const v = lab.v.is, k = METALS[v]; if (!v) return; const q = GRAY.filter(has); if (!q.length) { lab.note('Measure at least one gray piece first. Then compare.', 'no'); return; } if (v === 'Ti') { lab.note('It fits: 4.5 g in each cm^{3}.', 'ok'); lab.hit('metal'); } else lab.note(k[0] + ' has ' + k[1] + ' g in each cm^{3}. Your gray pieces have ' + (P[q[0]].m / P[q[0]].V).toFixed(1) + ' g.', 'no'); };
    /* where everything stands: wide pictures have two shelves on the right, narrow ones have one shelf at the top */
    const lay = (w, h) => {
      const sm = w < 600, o = { sm, w, h, slot: {} }; if (sm) {
        o.y = h - 17; o.k = Math.min((o.y - 58) / 22, w / 30.6); const k = o.k, wide = IDS.reduce((s, i) => s + P[i].d * k, 0), gap = (w - wide) / (IDS.length + .6); let x = gap * .8; o.s1 = 10 + P.pine.h * k; IDS.forEach(i => { x += P[i].d * k / 2; o.slot[i] = [x, o.s1]; x += P[i].d * k / 2 + gap; }); o.boards = [[6, w - 6, o.s1]]; o.pan = [w * .25, Math.min(124, w * .31)]; o.jx = w * .765;
      } else {
        o.y = h - 27; const x0 = w * .585, x1 = w - 14; o.k = Math.min((o.y - 48) / 13.95, (x1 - x0) / 16.2); const k = o.k, row = (ids, y) => { const wide = ids.reduce((s, i) => s + P[i].d * k, 0), gap = (x1 - x0 - wide) / ids.length; let x = x0 + gap / 2; ids.forEach(i => { x += P[i].d * k / 2; o.slot[i] = [x, y]; x += P[i].d * k / 2 + gap; }); }; o.s2 = o.y; o.s1 = o.y - P.pine.h * k - 34; row(['A', 'B', 'C', 'copper'], o.s1); row(['ice', 'pine', 'cork'], o.s2); o.boards = [[x0, x1, o.s1]]; o.pan = [w * .145, Math.min(170, w * .2)]; o.jx = w * .415;
      }
      o.py = U.panTop(o.y, o.pan[1]); return o;
    };
    const goal = i => at[i] === 'pan' ? [G.pan[0], G.py] : at[i] === 'jar' ? [G.jx, G.y - 2 - dip.y * G.k] : G.slot[i];
    const hit = (x, y, r) => { let best = null, near = r; IDS.forEach(i => { const b = body[i], p = P[i], dx = Math.max(0, Math.abs(x - b.x) - p.d * G.k / 2), dy = Math.max(0, y - b.y, b.y - p.h * G.k - y), q = Math.max(dx, dy); if (q < near) { near = q; best = i; } }); return best; };
    const zone = (x, y) => G.sm && y < G.s1 + 14 ? 'shelf' : Math.abs(x - G.jx) < JAR.d * G.k / 2 + 34 ? 'jar' : Math.abs(x - G.pan[0]) < G.pan[1] / 2 + 28 ? 'pan' : 'shelf';
    return {
      controls: [
        { k: 'p', type: 'pick', name: 'Piece', def: 'A', options: IDS.map(i => [i, P[i].long]) },
        { k: 'on', type: 'button', name: 'On the balance', main: true, press: () => put(lab.v.p, 'pan') }, { k: 'in', type: 'button', name: 'Into the water', main: true, press: () => put(lab.v.p, 'jar') },
        { k: 'is', type: 'pick', name: 'The gray pieces are made of (mass of 1 cm^{3})', def: '', options: Object.entries(METALS).map(([k, v]) => [k, v[0] + ', ' + v[1] + ' g']) }],
      change(k, byHand) { if (k === 'is' && byHand) guess(); },
      meters: [{ name: 'Piece', val: () => P[lab.v.p].long }, { name: 'Mass', val: () => know[lab.v.p].m || has(lab.v.p) ? P[lab.v.p].m.toFixed(1) + '\u00a0g' : '\u2013' }, { name: 'Volume', val: () => know[lab.v.p].V || has(lab.v.p) ? P[lab.v.p].V + '\u00a0cm^{3}' : '\u2013' }],
      tasks: [
        { id: 'one', ask: 'Drag any piece onto the balance, then into the water.', hint: 'You can also choose a piece below and use the two buttons.', say: () => { const p = P[lab.memo.one || 'A']; return p.m.toFixed(1) + ' g in ' + p.V + ' cm^{3}: that makes ' + (p.m / p.V).toFixed(2) + ' g in each cm^{3}. This number is called the density.'; } },
        { id: 'gray', ask: 'Measure all three gray pieces. What is different, and what stays the same?', count: () => GRAY.filter(has).length + ' of 3', say: 'The masses differ, the density does not: 4.5 g/cm^{3} each time. On the graph the three points lie on one straight line through zero.' },
        { id: 'metal', ask: 'Which metal are the gray pieces? Compare their density with the list of metals under the picture and choose.', hint: 'Look at the last column of your table.', say: 'The gray pieces are titanium. It is as strong as many steels, but it has little more than half their density. Artificial hips and parts of airplanes are made of it.' },
        { id: 'float', ask: 'Find two pieces that float, and measure them. Where are they on the graph?', hint: 'A thin needle pushes a floating piece under, so you still get its volume.', count: () => Math.min(2, IDS.filter(i => P[i].floats && has(i)).length) + ' of 2', say: 'Both lie below the blue line. They have less than 1 g in each cm^{3}, and water has 1 g. That is why they float.' }
      ],
      height: w => w < 600 ? 340 : 390,
      start() { ['p', 'is'].forEach(k => lab.ctl[k].box.classList.add('full')); },
      describe: () => { const i = pan && pan.i, j = dip && dip.i; return 'A balance ' + (i ? 'with ' + P[i].long + ' on it, showing ' + P[i].m.toFixed(1) + ' grams' : 'with nothing on it') + ', and a measuring cylinder with 100 milliliters of water' + (j ? '. ' + P[j].long + ' is in the water, and the level is at ' + Math.round(100 + P[j].V) + ' milliliters. ' + (P[j].floats ? 'It floats, so a needle holds it under.' : 'It has sunk.') : '.') + ' On a shelf there are three gray pieces, copper, ice, pine and cork.'; },
      extra(side) { book.extra(side); const box = side.lastElementChild, gb = el('div', {}); box.prepend(gb); graph = L.canvas(gb, () => 246, (g, w, h) => U.massGraph(g, w, h, pts()), 'Graph of mass against volume'); book.show(); },
      spot: i => [body[i].x, body[i].y - P[i].h * G.k / 2], places: () => ({ pan: [G.pan[0], G.py - 20], jar: [G.jx, G.y - JAR.h * G.k * .7] }), /* for the automatic student */
      grab: (x, y, w, h, r) => G ? hit(x, y, r * .8) : null,
      drag(i, x, y) { if (hand !== i) { hand = i; if (dip && dip.i === i) dip = null; if (pan && pan.i === i) pan = null; at[i] = 'hand'; if (lab.v.p !== i) lab.set('p', i, true); } const b = body[i]; b.x = x; b.y = y + P[i].h * G.k / 2; },
      drop(i) { const b = body[i]; hand = null; put(i, zone(b.x, b.y - P[i].h * G.k / 2)); },
      tick(dt) {
        t += dt; if (!G) return true; let live = false; rip = Math.max(0, rip - dt * .9);
        if (dip) {
          const p = P[dip.i], b = body[dip.i], over = Math.abs(b.x - G.jx) < 2.5; if (over) {
            const lv = level(p, dip.y), s = lv - dip.y, rest = p.floats ? lv - p.h * p.m / p.V : 0; const was = dip.y;
            if (s <= 0) dip.v -= 260 * dt; /* falling, slower than real so you can follow it */
            else if (!p.floats) dip.v += (-(7 + p.m / p.V * 1.6) - dip.v) * Math.min(1, dt * 14);
            else if (dip.held) { const to = JAR.start / JAR.S + p.V / JAR.S - .3 - p.h; dip.v = Math.max(-4.2, (to - dip.y) * 6); if (Math.abs(to - dip.y) < .03) dip.there += dt; }
            else { dip.v += (rest - dip.y) * 70 * dt; dip.v *= Math.exp(-dt * 4.6); dip.wait += dt; if (dip.wait > 1.7) dip.held = 1; }
            dip.y = Math.max(0, dip.y + dip.v * dt); if (was > lv && dip.y <= lv) rip = 1; if (!p.floats && dip.y <= 0) { dip.v = 0; dip.there += dt; } if (dip.there > .35) learn(dip.i, 'V'); live = live || dip.there < .5;
          } else live = true;
        }
        if (pan) { const b = body[pan.i]; if (Math.hypot(b.x - G.pan[0], b.y - G.py) < 1.2) { pan.wait += dt; if (pan.wait > .55) learn(pan.i, 'm'); } live = live || pan.wait < .7; } const want = pan && pan.wait > 0 ? P[pan.i].m : 0; lcd += (want - lcd) * Math.min(1, dt * 11); if (Math.abs(want - lcd) < .05) lcd = want; else live = true;
        IDS.forEach(i => { if (at[i] === 'hand') return; const b = body[i], [x, y] = goal(i), fall = at[i] === 'jar'; if (b.new) { b.x = x; b.y = y; b.new = 0; return; } const q = 1 - Math.exp(-dt * 11); if (fall && Math.abs(b.x - x) < 2.5) { b.x = x; b.y = y; return; } const dx = x - b.x, dy = y - b.y; if (Math.hypot(dx, dy) < .6) { b.x = x; b.y = y; return; } /* lift it over the edge of the glass first */ const high = Math.min(y, G.y - (JAR.h + .8) * G.k), up = fall && Math.abs(dx) > 6 && b.y > high + 4; if (up) b.y += (high - b.y) * q * 1.4; else { b.x += dx * q; b.y += dy * q; } live = true; });
        return live || rip > 0 || hand !== null || !L.calm() && t < 1;
      },
      draw(g, w, h) {
        if (w < 120) return; if (size !== w + 'x' + h) { size = w + 'x' + h; G = lay(w, h); IDS.forEach(i => { if (at[i] !== 'hand') { const [x, y] = goal(i); Object.assign(body[i], { x, y, new: 0 }); } }); } const { sm, k, y, jx } = G, jw = JAR.d * k, jh = JAR.h * k, inJar = dip && Math.abs(body[dip.i].x - jx) < 2.5 ? P[dip.i] : null, lv = level(inJar, inJar ? dip.y : 0), over = hand && zone(body[hand].x, body[hand].y - P[hand].h * k / 2);
        const piece = i => { const p = P[i], b = body[i]; if (p.ball) U.ball(g, b.x, b.y - p.d * k / 2, p.d * k / 2, p.mat); else U.bar(g, b.x, b.y, p.d * k, p.h * k, p.mat, { taper: p.taper }); };
        D.glow(g, w * (sm ? .5 : .32), h * .5, w * .5, [70, 96, 170], .2); D.ground(g, 0, w, y, { depth: h - y, c: 'rgba(84,92,128,.6)', line: '#9aa0ba' });
        /* shelves */
        G.boards.forEach(([a, b, s]) => { D.box(g, a, s, b - a, 5, 2, D.fade(g, 0, s, 0, s + 5, ['#8b90a8', '#3d4157'])); g.fillStyle = D.fade(g, 0, s + 5, 0, s + 16, ['rgba(0,0,0,.6)', 'rgba(0,0,0,0)']); g.fillRect(a, s + 5, b - a, 11); });
        IDS.forEach(i => { const [x, s] = G.slot[i], on = lab.v.p === i; D.text(g, P[i].name, x, s + 17, { a: 'center', s: 13, b: on ? 700 : 500, c: on ? '#fff' : D.c.soft }); if (on) D.line(g, x - P[i].d * k / 2, s + 5, x + P[i].d * k / 2, s + 5, D.c.beam, 3); if (at[i] === 'shelf') piece(i); });
        /* balance */
        if (over === 'pan') D.glow(g, G.pan[0], G.py, G.pan[1] * .7, [111, 227, 255], .35); U.balance(g, G.pan[0], y, G.pan[1], lcd.toFixed(1) + ' g'); IDS.forEach(i => { if (at[i] === 'pan') piece(i); });
        /* cylinder */
        if (over === 'jar') D.glow(g, jx, y - jh, jw * 1.3, [111, 227, 255], .4); U.jarBack(g, jx, y - 2, jw, jh); U.jarWater(g, jx, y - 2, jw, lv * k); IDS.forEach(i => { if (at[i] === 'jar') { if (dip.held) { const top = body[i].y - P[i].h * k; D.line(g, jx, top, jx, y - jh - 10, '#e8ebf5', 1.6); D.box(g, jx - 8, y - jh - 17, 16, 8, 3, '#c4c9da'); } piece(i); } }); U.jarWater(g, jx, y - 2, jw, lv * k, { front: true });
        if (rip > 0 && inJar) { const r = jw / 2 * (1 - rip * .8); g.save(); g.beginPath(); g.ellipse(jx, y - 2 - lv * k, r, r * U.flat * 2, 0, 0, D.TAU); g.strokeStyle = 'rgba(230,248,255,' + .8 * rip + ')'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
        U.jarFront(g, jx, y - 2, jw, jh); for (let v = 10; v <= 250; v += 10) { const q = y - 2 - v / JAR.S * k, big = v % 50 === 0; D.line(g, jx + jw / 2 - (big ? 13 : 7), q, jx + jw / 2 - 1, q, 'rgba(235,242,255,' + (big ? .95 : .55) + ')', big ? 1.6 : 1); if (big) D.text(g, v + (v === 250 && w > 340 ? ' mL' : ''), jx + jw / 2 + 7, q, { s: 13 }); }
        /* what to read: the level before and now */
        const y0 = y - 2 - JAR.start / JAR.S * k, y1 = y - 2 - lv * k, lx = jx - jw / 2 - 9, up = Math.round((lv * JAR.S - JAR.start)); D.line(g, lx - 5, y1, lx + 5, y1, '#fff', 2); D.text(g, Math.round(lv * JAR.S) + ' mL', lx - 10, y1 - (up > 0 ? 1 : 0), { a: 'right', s: 15, b: 700, c: '#fff' });
        if (up > 0) { D.line(g, lx, y0, lx, y1, D.c.gold, 2); D.line(g, lx - 5, y0, lx + 5, y0, D.c.gold, 2); D.text(g, 'up by ' + up + ' cm\u00b3', lx - 10, y1 + 19, { a: 'right', s: 13.5, b: 600, c: D.c.gold }); }
        if (hand) piece(hand); else if (!moved && !pts().length) { const b = body[lab.v.p]; D.handle(g, b.x, b.y - P[lab.v.p].h * k - 19, 'xy'); }
      }
    };
  };

  /* one kilogram of six materials, to scale */
  const KILO = [['cork', 240], ['pine', 500], ['water', 1000], ['aluminum', 2700], ['iron', 7800], ['gold', 19300]].map(([m, r]) => [m, r, Math.cbrt(1 / r)]);
  const kilo = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 176 : 232, label: 'Six cubes with a mass of one kilogram each, to scale. ' + KILO.map(q => q[0] + ': edge ' + (q[2] * 100).toFixed(1) + ' centimeters, density ' + q[1] + ' kilograms per cubic meter').join('. ') + '.', cap: 'One kilogram of each, to scale, with the density in kg/m^{3}. One kilogram of air would be a cube with an edge of 92 cm.',
    draw(g, w, h) {
      const y = h - 50, call = q => w < 300 && q[0] === 'aluminum' ? 'alum.' : q[0], name = q => (g.font = '600 13px ' + D.FONT, Math.max(g.measureText(call(q)).width, g.measureText(U.fix(q[1])).width)), k = Math.min((y - 16) / (KILO[0][2] * 1.17), (w - 24) / 1.02), wide = q => Math.max(q[2] * k * 1.26, name(q)), gap = (w - KILO.reduce((s, q) => s + wide(q), 0)) / (KILO.length + .4); let x = gap * .7; D.glow(g, w * .4, h * .4, w * .5, [80, 110, 190], .22); D.ground(g, 0, w, y, { depth: 20 });
      KILO.forEach(q => { const s = q[2] * k, c = x + wide(q) / 2; U.cube(g, c - s * 1.26 / 2, y - 1, s, q[0]); D.text(g, call(q), c, y + 17, { a: 'center', s: 13, b: 600, c: '#fff' }); D.text(g, U.fix(q[1]), c, y + 35, { a: 'center', s: 13 }); x += wide(q) + gap; });
    }
  });

  /* things to weigh and dip: name, material, density in g/cm^3 */
  const THINGS = [['A brass valve', 'brass', 8.4], ['A steel bolt', 'steel', 7.8], ['A piece of granite', 'granite', 2.7], ['A glass stopper', 'glass', 2.6], ['A copper fitting', 'copper', 8.8], ['A lead weight', 'lead', 11.3], ['A small silver bar', 'silver', 10.5]];
  /* liquids that differ clearly from water: name, density in kg/m^3, container, liters */
  const LIQUIDS = [['gasoline', 740, 'A tank', [40, 45, 50, 55, 60, 70]], ['diesel', 840, 'A tank', [60, 70, 80, 90, 120]], ['olive oil', 920, 'A canister', [5, 10, 15, 20, 25]], ['alcohol', 790, 'A barrel', [30, 50, 60, 100, 120]], ['antifreeze', 1110, 'A canister', [4, 5, 8, 10, 20]], ['mercury', 13600, 'A flask', [.5, 1, 1.5, 2, 2.5]]];
  const SOLIDS = [['A gold bar', 'gold', 19.3, [.25, .5, 1, 2, 5, 12.4]], ['A brake disc', 'iron', 7.8, [6, 7.5, 8, 9.5, 11]], ['A roll of copper wire', 'copper', 8.8, [1.5, 2.5, 4, 5, 10]], ['An aluminum rim', 'aluminum', 2.7, [7, 8.5, 9, 10, 12]], ['A silver necklace', 'silver', 10.5, [.03, .045, .06, .08]], ['A sheet of lead', 'lead', 11.3, [2, 3, 4.5, 6]]];

  L.stop({
    id: 'density', n: 1, title: 'Heavy or dense?', why: 'A log of 200 kg floats. A coin of 5 g sinks. What decides?', secs: ['11.1', '11.2'], min: 20,
    gist: 'Density is mass divided by volume. It belongs to the material, not to the piece. A solid piece floats on water if its density is less than that of water.',
    blocks: [
      { t: 'recall', from: 'From unit 3', q: { ask: 'A bag has a mass of 2.0 kg. What is its weight on Earth?', ans: 19.6, unit: 'N', traps: [[2, 'That is the mass. The weight is the force of gravity on it: multiply by *g*.'], [2 / 9.8, 'You divided. The weight is *w* = *mg*.']], hint: 'The weight is *w* = *mg*, with *g* = 9.80 m/s^{2}.', steps: ['*w* = *mg* = 2.0 \u00d7 9.80 = 19.6 N'], say: 'Right. You will need this step again and again in this unit.' } },

      { t: 'guess', ask: 'You cut a block of iron in half. What is the density of each half?', a: 1, options: [
        { t: 'Half as big as before', say: 'The mass is halved, but so is the volume. Each cubic centimeter still holds the same mass, just as in your three gray pieces.' },
        { t: 'The same as before', say: 'Yes. Half the mass sits in half the volume, so each cubic centimeter holds as much as before. Your three gray pieces showed the same.' },
        { t: 'Twice as big as before', say: 'Nothing gets squeezed together when you cut. Half the mass sits in half the volume, so each cubic centimeter holds as much as before.' }] },

      { t: 'lab', sim: 'bench', title: 'Weigh it and dip it', intro: 'The balance gives you the mass of a piece. The glass gives you its volume: the water rises by exactly as much as the piece takes up. (1 mL is the same as 1 cm^{3}.) Mass and volume are written down for you.' },

      { t: 'text', title: 'How much is packed into each cubic centimeter', verdict: true, body: [
        '<p>Mass divided by volume is called <b>density</b>. It tells you how much mass is packed into each cubic centimeter.</p>',
        '<div class="eq">*\u03c1* = ' + F('*m*', '*V*') + ' <small>Density: mass divided by volume. The sign *\u03c1* is the Greek letter rho.</small></div>',
        '<p>Your gray pieces had different masses, but one density. Density belongs to the <b>material</b>, not to the piece. That is why it can tell you what something is made of.</p><p>In physics we mostly use kilograms and cubic meters. The number is then 1,000 times bigger: water has 1 g/cm^{3}, and that is 1,000 kg/m^{3}.</p>',
        kilo,
        '<p>Water and air are <b>fluids</b>. A fluid flows and has no shape of its own, so gases are fluids too. In a solid the molecules hold their places. In a liquid they are almost as close, but they slide past each other. In a gas they are far apart, so its density is very low.</p>'] },

      { t: 'sort', title: 'One half of a chocolate bar', ask: 'You break a chocolate bar in half and keep one piece. What has changed, compared with the whole bar?', cats: ['Changed', 'Still the same'], miss: 'Think of the gray pieces. What was different from piece to piece, and what was not?', items: [
        ['The mass', 0, 'Right. Half the bar has half the mass.'],
        ['The volume', 0, 'Right. It takes up half as much room.'],
        ['The density', 1, 'Right. Half the mass in half the volume.'],
        ['The weight', 0, 'Right. The weight is *mg*, so it goes down with the mass.'],
        ['Whether it sinks in water', 1, 'Right. The density decides that, and the density is the same.']] },

      { t: 'example', title: 'Can you carry it alone?', ask: 'You need a steel plate for a repair. It is 2.0 m long, 1.0 m wide and 5.0 mm thick. Steel has a density of 7,800 kg/m^{3}. What is the mass of the plate?', steps: [
        ['The density is per cubic meter, so write every length in meters.', '5.0 mm = 0.0050 m'],
        ['Find the volume.', '*V* = 2.0 m \u00d7 1.0 m \u00d7 0.0050 m = 0.010 m^{3}'],
        ['Each cubic meter has 7,800 kg. Multiply by the number of cubic meters.', '*m* = *\u03c1V* = 7,800 kg/m^{3} \u00d7 0.010 m^{3} = 78 kg'],
        ['That is as much as a grown person. Ask someone to help you lift it.', '']] },

      { t: 'faded', ask: 'A hospital lab measures a sample of blood. It has a mass of 21.0 g and a volume of 20.0 cm^{3}.', lines: [
        { line: 'Its density in g/cm^{3}:', ans: 1.05, unit: 'g/cm^{3}', traps: [[20 / 21, 'That is upside down. Density is mass divided by volume.'], [420, 'You multiplied. Density is mass divided by volume.']], hint: 'Divide the mass by the volume.', steps: ['*\u03c1* = *m*/*V* = 21.0 g \u00f7 20.0 cm^{3} = 1.05 g/cm^{3}'] },
        { line: 'The same density in kg/m^{3}:', ans: 1050, unit: 'kg/m^{3}', traps: [[1.05, 'That is still the number for g/cm^{3}. In kg/m^{3} it is 1,000 times bigger.'], [.00105, 'Multiply by 1,000, do not divide. A cubic meter holds much more than a cubic centimeter.']], hint: 'One g/cm^{3} is 1,000 kg/m^{3}.', steps: ['1.05 \u00d7 1,000 = 1,050 kg/m^{3}'] },
        { line: 'An adult has about 5.0 L of blood. That is 0.0050 m^{3}. Its mass:', ans: 5.25, unit: 'kg', traps: [[5250, 'You used 5.0 for the volume. In cubic meters it is 0.0050.'], [.005 / 1050, 'You divided. The mass is density times volume.'], [1050 / .005, 'You divided. The mass is density times volume.']], hint: 'The mass is density times volume: *m* = *\u03c1V*.', steps: ['*m* = *\u03c1V* = 1,050 \u00d7 0.0050 = 5.25 kg'], say: 'Right. The same volume of water has a mass of 5.0 kg, so blood is a little denser than water.' }] },

      { t: 'practice', make: U.fair((r, k) => {
        if (k % 3 === 0) { const [what, mat, rho] = r.pick(THINGS), V = r.step(8, 38, 1), a = r.step(40, 90, 5), m = +(rho * V).toPrecision(3), b = a + V, q = m / V; return { ask: what + ' has a mass of ' + L.num(m) + ' g. In a measuring cylinder it makes the water rise from ' + a + ' mL to ' + b + ' mL. What is its density in g/cm^{3}?', ans: q, unit: 'g/cm^{3}', traps: [[m / b, 'You divided by the whole level. The volume of the piece is only what the water rose by.'], [m / a, 'You divided by the level before. The volume of the piece is what the water rose by.'], [V / m, 'That is upside down. Density is mass divided by volume.'], [m * V, 'You multiplied. Density is mass divided by volume.']], hint: 'First find the volume: how far did the water rise? 1 mL is 1 cm^{3}. Then divide the mass by it.', steps: ['*V* = ' + b + ' \u2212 ' + a + ' = ' + V + ' cm^{3}', '*\u03c1* = ' + L.num(m) + ' g \u00f7 ' + V + ' cm^{3} = ' + L.num(q) + ' g/cm^{3}'], say: 'Right. That is the density of ' + mat + '.' }; }
        if (k % 3 === 1) { const [name, rho, box, list] = r.pick(LIQUIDS), V = r.pick(list) * r.pick([1, 1, 1.1, 1.2]), v = +V.toFixed(2), m = rho * v / 1000; return { ask: box + ' holds ' + v + ' L of ' + name + '. The density of ' + name + ' is ' + U.fix(rho) + ' kg/m^{3}. What is the mass of the ' + name + '? (1 L = 0.0010 m^{3})', ans: m, unit: 'kg', traps: [[rho * v, 'You used liters as cubic meters. Change the volume first: 1 L is 0.0010 m^{3}.'], [v, 'That would be the mass of the same amount of water. ' + name[0].toUpperCase() + name.slice(1) + ' has a different density.'], [v / rho, 'You divided. The mass is density times volume.'], [v / 1000 / rho, 'You divided. The mass is density times volume.']], hint: 'Change the liters to cubic meters. Then *m* = *\u03c1V*.', steps: ['*V* = ' + v + ' \u00d7 0.0010 = ' + +(v / 1000).toPrecision(4) + ' m^{3}', '*m* = *\u03c1V* = ' + U.fix(rho) + ' \u00d7 ' + +(v / 1000).toPrecision(4) + ' = ' + L.num(m) + ' kg'] }; }
        const [what, mat, rho, list] = r.pick(SOLIDS), m = +(r.pick(list) * r.pick([1, 1.1, 1.2, .9])).toPrecision(3), V = m * 1000 / rho; return { ask: what + ' has a mass of ' + L.num(m) + ' kg. It is made of ' + mat + ', which has a density of ' + rho.toFixed(1) + ' g/cm^{3}. What is its volume in cm^{3}?', ans: V, unit: 'cm^{3}', traps: [[m / rho, 'You left the mass in kilograms. The density is in grams, so change the mass to grams first.'], [m * 1000 * rho, 'You multiplied. How many times does ' + rho.toFixed(1) + ' g go into the mass? Divide.'], [rho / (m * 1000), 'That is upside down. Divide the mass by the density.']], hint: 'Write the mass in grams. Each cm^{3} has ' + rho.toFixed(1) + ' g, so divide the mass by the density.', steps: ['*m* = ' + L.num(m) + ' kg = ' + U.num(m * 1000) + ' g', '*V* = *m*/*\u03c1* = ' + U.num(m * 1000) + ' \u00f7 ' + rho.toFixed(1) + ' = ' + U.num(V) + ' cm^{3}'] };
      }) },

      { t: 'check', qs: [
        { ask: 'A log of 200 kg floats on a lake. A coin of 5 g sinks. Why?', a: 1, options: [['The log is bigger, so more water can hold it up.', 'A block of iron as big as the log would sink. Size alone does not decide.'], ['Each cm^{3} of the log has less mass than 1 cm^{3} of water.', 'Right. The coin is light, but each of its cubic centimeters has more mass than water.'], ['The coin is too light to stay on top.', 'A cork is light and floats. Compare equal volumes, not whole pieces.']] },
        { ask: 'You squeeze a dry sponge to half its volume. What happens to its density?', a: 0, options: [['It doubles.', 'Right. The same mass now sits in half the volume.'], ['It stays the same.', 'That is true when you cut a piece off. Here the mass stays, and only the volume gets smaller.'], ['It is halved.', 'The volume is halved. In *m*/*V* the volume is at the bottom.']] },
        { ask: 'Two equal bottles are full. One holds water, the other olive oil. Which one is heavier?', a: 0, options: [['The one with water', 'Right. Water has 1.00 g in each cm^{3}, olive oil only 0.92 g.'], ['The one with oil', 'Oil flows more slowly, but that says nothing about its density. Which of the two floats on the other?'], ['Both are the same', 'Their volumes are the same. Are their densities the same too?']] },
        { ask: 'Which of these is a fluid?', a: 2, options: [['A pile of sand', 'You can pour sand, but every grain is a solid. A fluid would not stay in a pile.'], ['A rubber band', 'It bends, but it goes back to its own shape. A fluid has no shape of its own.'], ['The air in a tire', 'Right. Air flows and fills any shape. Gases are fluids too.']] }] },

      { t: 'book', secs: ['11.1', '11.2'], look: ['How the atoms are arranged in a solid, a liquid and a gas. Which two can flow?', 'The table of densities. Compare the solids and liquids with the gases.'], q: { ask: 'What is the density of gold in kg/m^{3}? Give three digits.', ans: 19300, unit: 'kg/m^{3}', traps: [[19.3, 'Look at the top of the table. The numbers there are in units of 10^{3} kg/m^{3}, so multiply by 1,000.']], hint: 'Find gold in the table of densities. The numbers there are in units of 10^{3} kg/m^{3}.', steps: ['In the table: 19.32 \u00d7 10^{3} kg/m^{3}', '19.32 \u00d7 1,000 = 19,320. With three digits that is 19,300 kg/m^{3}.'], say: 'Right. One liter of gold has a mass of 19.3 kg. You will need this density again at the end of the unit.' } },

      { t: 'tell', ask: 'Someone says: \u201cIron is heavier than wood.\u201d Is that always true? How would you say it better?', model: 'It is not always true. A big log is much heavier than an iron nail. What is always true is that iron is denser than wood: if you take the same volume of both, the iron has more mass. Density is mass divided by volume, and it is the same for a small and a big piece.', points: ['A big piece of wood can have more mass than a small piece of iron.', 'For a fair comparison, take the same volume of both.', 'Density is mass divided by volume. It belongs to the material.'] }
    ]
  });
})();
