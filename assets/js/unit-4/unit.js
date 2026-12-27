/* Unit 4: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac;

  /* what the stops of this unit share */
  const U = L.u4 = { G: 9.80, c: { ke: '#6fe3ff', pe: '#a58dff', heat: '#ff7d4d' } }; /* one color for each form of energy, in every experiment */
  /* numbers with a comma from 1,000 on, as in the text */
  U.n = (x, dec) => L.fix(x, dec || 0).replace(/^(\D?)(\d)(\d{3})(?!\d)/, '$1$2,$3');
  /* A number with up to n digits (4) and no zeros at the end, for the steps of a problem: what stands there gives the next line on every calculator. */
  U.s = (x, n) => { const q = +x.toPrecision(n || 4), t = String(q), i = t.indexOf('.'); return U.n(q, i < 0 ? 0 : t.length - i - 1); };
  U.root = x => '\u221a' + U.s(x) + ' = ' + L.num(Math.sqrt(+x.toPrecision(4)));
  /* A sentence of a list "in the right order": only so wide that the word on its right always has its room, on a phone too. */
  U.row = s => '<span style="display:block;max-width:min(100vw - 110px,540px);color:inherit;text-align:left">' + s + '</span>';
  /* Force times distance, painted as an area. list: [{ a, b, f }], the force f from a to b. X and Y turn meters and newtons into page pixels. */
  U.area = (g, X, Y, list, fill, line, dash) => { if (!list.length) return; const p = [[X(list[0].a), Y(0)]]; list.forEach(q => p.push([X(q.a), Y(q.f)], [X(q.b), Y(q.f)])); p.push([X(list[list.length - 1].b), Y(0)]); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fillStyle = fill; g.fill(); if (dash) g.setLineDash(dash); g.strokeStyle = line; g.lineWidth = 1.6; g.stroke(); g.setLineDash([]); };
  /* A smooth curve through the points that never rises above or falls below them (Fritsch and Carlson), level at both ends. y(x) is its height, s(x) its slope. */
  U.curve = (xs, ys) => {
    const n = xs.length, d = [], m = [0]; for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    for (let i = 1; i < n - 1; i++) { const a = xs[i] - xs[i - 1], b = xs[i + 1] - xs[i]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); } m[n - 1] = 0;
    const at = x => { let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i]; return [i, h, Math.max(0, Math.min(1, (x - xs[i]) / h))]; };
    return { y: x => { const [i, h, t] = at(x), q = t * t, c = q * t; return (2 * c - 3 * q + 1) * ys[i] + (c - 2 * q + t) * h * m[i] + (3 * q - 2 * c) * ys[i + 1] + (c - q) * h * m[i + 1]; }, s: x => { if (x < xs[0] || x > xs[n - 1]) return 0; const [i, h, t] = at(x), q = t * t; return 6 * (t - q) * (ys[i + 1] - ys[i]) / h + (3 * q - 4 * t + 1) * m[i] + (3 * q - 2 * t) * m[i + 1]; } };
  };
  /* The energy as a column on the scale of the heights: (x, y) its lower left corner, w its width. parts from the bottom up: [height in pixels, color, name], all = height of the total. */
  U.stack = (g, x, y, w, parts, all) => {
    D.box(g, x - 3, y - all - 3, w + 6, all + 3, 4, 'rgba(8,11,22,.8)', 'rgba(210,216,240,.55)', 1.2); let at = y;
    parts.forEach(([n, c, name]) => { if (n < .5) return; at -= n; D.box(g, x, at, w, n, 1.5, D.fade(g, x, 0, x + w, 0, [D.shade(c, -.12), D.shade(c, .22), D.shade(c, -.3)])); g.font = '700 12.5px ' + D.FONT; if (name && n > g.measureText(name).width + 10) { g.save(); g.translate(x + w / 2 + 1, at + n / 2); g.rotate(-Math.PI / 2); D.text(g, name, 0, 0, { a: 'center', s: 12.5, b: 700, c: '#080a14' }); g.restore(); } });
  };
  /* A town from x0 to x1 on the ground y, its highest house h high. o: lit = the share of the windows with light, day = 0 at night to 1 at noon, key = another key gives another town, small = houses instead of towers */
  U.town = (g, x0, x1, y, h, o) => {
    const r = L.rng(L.hash(o.key || 'town')), k = Math.max(.75, h / 100), day = o.day || 0, wall = day > .5 ? ['#7d92b8', '#5a6d94', '#93a6c8'] : ['#1a2247', '#121938', '#232c58'], lit = o.lit === undefined ? 1 : o.lit; let x = x0, i = 0;
    while (x < x1 - 5 * k) {
      const w = Math.min(x1 - x, (o.small ? 17 + 11 * r() : 13 + 15 * r()) * k), u = (x + w / 2 - x0) / (x1 - x0), H = h * (o.small ? .55 + .45 * r() : (.34 + .66 * Math.sin(Math.PI * u) ** 1.4) * (.6 + .4 * r())), c = wall[i++ % 3], tip = r(), top = y - H; g.fillStyle = c; g.fillRect(x, top, w - 1, H); if (o.small || tip < .22) { g.beginPath(); g.moveTo(x - k, top); g.lineTo(x + w / 2, top - w * .4); g.lineTo(x + w, top); g.fill(); } else if (tip > .8) D.line(g, x + w / 2, top, x + w / 2, top - 9 * k, c, 1.3);
      const n = Math.max(1, Math.floor((w - 4 * k) / (5.4 * k))), dx = (w - 1) / n, m = Math.floor((H - 5 * k) / (7.2 * k)); for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const q = r(), warm = r(); g.fillStyle = q < lit ? (warm < .75 ? '#ffd98a' : warm < .9 ? '#ffefc4' : '#ffb765') : day > .5 ? 'rgba(30,42,80,.55)' : 'rgba(120,134,190,.13)'; g.fillRect(x + dx * (a + .5) - 1.4 * k, top + (4 + b * 7.2) * k, 2.8 * k, 3.8 * k); } x += w;
    }
  };
  /* A roller coaster car. (x, y) is on the rail below its middle, a the slope of the rail, l its length. riders: 0 to 4, up: arms up, 0 to 1 */
  U.wagon = (g, x, y, a, l, riders, up) => {
    const p = (u, v) => [u * l, v * l]; g.save(); g.translate(x, y); g.rotate(a);
    for (let i = 0; i < (riders || 0); i++) { const row = i < 2 ? -.2 : .13, u = row + (i % 2 ? .055 : -.02), c = ['#8e95b4', '#e7eaf6', '#8e95b4', '#e7eaf6'][i], s = ['#3f7f6a', '#7df0b2', '#a0653a', '#ffc857'][i]; D.line(g, ...p(u, -.2), ...p(u, -.4), s, l * .12); D.line(g, ...p(u, -.37), ...p(u + .1 - .03 * up, -.37 - .27 * up + .08 * (1 - up)), c, Math.max(1.4, l * .045)); D.dot(g, ...p(u + .01, -.49), l * .072, c); }
    g.beginPath(); g.moveTo(...p(-.47, -.1)); g.lineTo(...p(-.5, -.43)); g.quadraticCurveTo(...p(-.49, -.48), ...p(-.44, -.46)); g.quadraticCurveTo(...p(-.37, -.4), ...p(-.35, -.27)); g.lineTo(...p(-.06, -.25)); g.quadraticCurveTo(...p(-.05, -.4), ...p(-.01, -.4)); g.quadraticCurveTo(...p(.02, -.36), ...p(.03, -.26)); g.lineTo(...p(.2, -.27)); g.bezierCurveTo(...p(.36, -.3), ...p(.53, -.22), ...p(.5, -.1)); g.closePath(); g.fillStyle = D.fade(g, 0, -l * .46, 0, -l * .08, ['#ffd27a', '#ff8a4e', '#c23a4a']); g.fill(); D.line(g, ...p(-.46, -.17), ...p(.5, -.17), 'rgba(255,255,255,.55)', Math.max(1, l * .025));
    [-.3, .3].forEach(u => { D.dot(g, ...p(u, -.075), l * .085, '#10131f'); D.ring(g, ...p(u, -.075), l * .085, '#c8cde0', Math.max(1, l * .03)); }); g.restore();
  };

  /* The picture of the unit: a roller coaster at night in front of a city by the water. hs: heights of the track in m at the parts xs of its length, from its start at A (pixels) to the right edge. */
  const night = (hs, xs, o) => {
    let pic = null; const plan = (w, h) => {
      const y = Math.round(h * o.ground), k = (y - o.top * h) / hs[0], X = (w - o.A(w)) / k, A = o.A(w), c = U.curve(xs.map(u => u * X), hs), E = hs[0] + o.v0 * o.v0 / 2 / U.G, T = []; /* T[i] = where the car is after i steps of 0.02 s */
      for (let x = -o.back(w) / k, v = o.v0; x < X + 9 && T.length < 1500;) { T.push([x, v]); v = Math.sqrt(2 * U.G * Math.max(.05, E - c.y(x))); x += v / Math.hypot(1, c.s(x)) * .02; } return { y, k, A, c, E, T, X: u => A + u * k, Y: m => y - m * k, high: px => y - c.y((px - A) / k) * k };
    };
    /* what stands still is painted once */
    const still = (g, w, h, q) => {
      const { y, k, A, high } = q; g.fillStyle = D.fade(g, 0, 0, 0, y, ['#03040b', '#0b1030', '#2a2258', '#5b3466']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .72, Math.round(w / 8), 'unit4'); D.glow(g, w * .62, y, w * .5, [255, 150, 90], .3); D.planet(g, w * .9, h * .13, Math.max(6, h * .035), 'moon');
      U.town(g, A * .4, w, y, h * o.town, { key: 'unit4', lit: .8 }); g.fillStyle = D.fade(g, 0, y - h * .3, 0, y, ['rgba(20,18,52,0)', 'rgba(20,18,52,.45)']); g.fillRect(0, y - h * .3, w, h * .3);
      const gap = o.gap(w), posts = []; for (let x = A; x < w + gap; x += gap) posts.push([x, high(x) + 5]); posts.forEach(([x, t], i) => { D.line(g, x, t, x, y, 'rgba(150,162,214,.5)', 1.3); const n = posts[i + 1]; if (n) for (let b = y; b > Math.max(t, n[1]) + 4; b -= gap * .8) D.line(g, i % 2 ? x : n[0], b, i % 2 ? n[0] : x, Math.max(b - gap * .8, Math.max(t, n[1])), 'rgba(150,162,214,.22)', 1); });
      const p = [[A - o.back(w) - (o.col ? 0 : w), high(A)]]; for (let x = A; x <= w + 3; x += 3) p.push([x, high(x)]); D.path(g, p.map(([a, b]) => [a, b + 4]), '#5a648f', 3.4); D.path(g, p, '#dfe6fa', o.rail || 2.4);
      /* the water */
      const z = g.getTransform().a || 1; g.fillStyle = '#070a1c'; g.fillRect(0, y, w, h - y); g.save(); g.beginPath(); g.rect(0, y, w, h - y); g.clip(); g.translate(0, 2 * y); g.scale(1, -.8); g.translate(0, .25 * y); g.globalAlpha = .3; g.drawImage(g.canvas, 0, 0, Math.round(w * z), Math.round(y * z), 0, 0, w, y); g.restore(); g.fillStyle = D.fade(g, 0, y, 0, h, ['rgba(5,7,18,.1)', 'rgba(5,7,18,.85)']); g.fillRect(0, y, w, h - y); const r = L.rng(9); for (let i = 0; i < w / 12; i++) { const u = r() * w, v = y + 4 + r() * r() * (h - y - 6); D.line(g, u, v, u + 8 + r() * 20, v, 'rgba(170,190,255,' + (.06 + .1 * r()) + ')', 1.2); } D.line(g, 0, y, w, y, 'rgba(190,200,250,.55)', 1.2);
    };
    return (g, w, h, t) => {
      const z = g.getTransform().a || 1; if (!pic || pic.w !== w || pic.h !== h || pic.z !== z) { const c = document.createElement('canvas'), q = plan(w, h); c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); const f = c.getContext('2d'); f.setTransform(z, 0, 0, z, 0, 0); still(f, w, h, q); pic = { w, h, z, c, q }; } g.drawImage(pic.c, 0, 0, w, h);
      const q = pic.q, n = q.T.length, i = Math.max(0, Math.min(n - 1, Math.round(t / .02))), x = q.T[i][0], l = o.car(w), px = q.X(x), wait = t < 0, e = wait ? hs[0] : q.c.y(x);
      /* the rail glows where the car has just been: violet up high, bright blue where it was fast */
      const tail = i > 2 ? [200, 176, 152, 128, 104, 82, 62, 44] : [], light = (u, v) => D.fade(g, 0, q.Y(hs[0]), 0, q.y, ['rgba(165,141,255,' + u + ')', 'rgba(111,227,255,' + v + ')']); g.save(); g.lineJoin = g.lineCap = 'round'; [[o.glow, .014, .04], [o.glow * .55, .024, .06], [o.rail || 2.4, .24, .36]].forEach(([wide, u, v], m) => { g.globalCompositeOperation = m < 2 ? 'lighter' : 'source-over'; g.strokeStyle = light(u, v); g.lineWidth = m < 2 ? wide : wide * 1.5; tail.forEach(k => { g.beginPath(); for (let j = Math.max(0, i - k); j < i; j += 3) g.lineTo(q.X(q.T[j][0]), q.high(q.X(q.T[j][0]))); g.lineTo(px, q.high(px)); g.stroke(); }); }); g.restore();
      /* the energy, on the scale of the heights, and the car */
      if (o.col) { const [cx, cw] = o.col(w), out = px > w + l, m = out ? hs[hs.length - 1] : wait ? q.E : e; U.stack(g, cx - cw / 2, q.y, cw, [[m * q.k, U.c.pe, 'potential'], [(q.E - m) * q.k, U.c.ke, 'kinetic']], q.E * q.k); if (!wait && !out && px - l * .6 > cx + cw) D.line(g, cx + cw / 2 + 5, q.Y(e), px - l * .55, q.Y(e), 'rgba(255,255,255,.4)', 1, [2, 6]); }
      const r = l * .3, a = Math.atan2(q.high(px + r) - q.high(px - r), 2 * r), v = wait ? 0 : q.T[i][1]; if (v > 6) D.glow(g, px, q.high(px) - l * .2, l * (.8 + v / 26), [111, 227, 255], .32); if (px < w + l) U.wagon(g, px, (q.high(px + r) + q.high(px - r)) / 2 - 1, a, l, 4, Math.min(1, v / 13)); return n * .02;
    };
  };

  L.unit({
    id: 'unit-4', n: 4, title: 'Work, Energy and Power',
    lead: 'What does it take to get something moving, to lift it, or to light a whole town? In six short stops you pull a sled, crash a car, build a roller coaster and run a city for a day, and you follow the energy wherever it goes. At the end your own numbers turn a mountain lake into light for a dark valley.',
    groups: [
      { title: 'Work and energy', ids: ['work', 'motion', 'coaster'] },
      { title: 'Using energy', ids: ['losses', 'power', 'sources', 'finale'] }
    ],
    formulas: [
      { title: 'Work', rows: [
        ['*W* = *Fd* cos *\u03b8*', 'Work: force times distance, times cos *\u03b8*. The cosine tells which share of the force counts. *\u03b8* is the angle between the force and the motion.'],
        ['*F* = ' + F('*W*', '*d*'), 'The force, when it points along the motion.'],
        ['*d* = ' + F('*W*', '*F*'), 'The distance, when the force points along the motion.'],
        ['*W*_{net} = \u00bd*mv*^{2} \u2212 \u00bd*mv*_{0}^{2}', 'The work of all forces together changes the kinetic energy.']] },
      { title: 'Kinetic and potential energy', rows: [
        ['*KE* = \u00bd*mv*^{2}', 'Kinetic energy, the energy of motion.'],
        ['*v*^{2} = ' + F('2*KE*', '*m*'), 'The speed squared, when you know the kinetic energy.'],
        ['*d* = ' + F('\u00bd*mv*^{2}', '*F*'), 'The distance in which a steady force *F* stops something.'],
        ['*PE* = *mgh*', 'Potential energy of something at the height *h*.']] },
      { title: 'Without friction', rows: [
        ['\u00bd*mv*^{2} + *mgh* = the same everywhere', 'What one part loses, the other part gains.'],
        ['*v* = \u221a(2*gh*)', 'Speed after a drop *h*, starting from rest.'],
        ['*v*^{2} = *v*_{0}^{2} + 2*gh*', 'Speed squared after a drop *h*, when it already had the speed *v*_{0}.'],
        ['*h* = ' + F('*v*^{2}', '2*g*'), 'How high something gets when it starts with the speed *v*.']] },
      { title: 'With friction', rows: [
        ['heat = *fd*', 'Heat from friction: the friction force times the distance.'],
        ['energy at the start = energy later + heat', 'Energy never disappears.'],
        ['efficiency = ' + F('useful energy out', 'energy in'), 'Multiply by 100 to get percent.']] },
      { title: 'Power', rows: [
        ['*P* = ' + F('*W*', '*t*'), 'Power: work divided by time.'],
        ['*t* = ' + F('*W*', '*P*'), 'The time it takes to do the work *W* with the power *P*.'],
        ['*E* = *Pt*', 'Energy: power times time. Kilowatts times hours give kilowatt-hours.'],
        ['*t* = ' + F('*E*', '*P*'), 'How long a battery lasts: its energy divided by the power.']] },
      { title: 'Units and constants', rows: [
        ['1 J', 'one joule: 1 newton times 1 meter'],
        ['1 W', 'one watt: 1 joule in every second. 1 kW is 1,000 W, and 1 MW is 1,000,000 W.'],
        ['1 kWh', 'one kilowatt-hour: 3,600,000 J'],
        ['1 hp', 'one horsepower: 746 W'],
        ['*g*', '9.80 m/s^{2} near the ground'],
        ['1 m^{3} of water', '1,000 kg']] },
      { title: 'CO\u2082 for 1 kWh of electric energy', rows: [
        ['coal', '820 g'], ['natural gas', '490 g'], ['solar', '48 g'], ['water', '24 g'], ['nuclear', '12 g'], ['wind', '11 g. The same numbers in kilograms are for 1 MWh.']] }
    ],

    /* What the student made and measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, pts = kept('motion', 'lab1').pts, hs = kept('coaster', 'lab1').hs, best = kept('sources', 'lab1').best;
      if (U.crash && pts && pts.length) { L.notebookReport(host, U.crash, pts, 'My crashes'); const top = host.lastElementChild.querySelector('.keep'); if (top) L.figure(top, { height: () => 260, label: 'My crashes, graph with the depth of the dent against the speed squared. The points of each car lie on a straight line.', draw: (g, w, h) => D.onPaper(() => U.crashGraph(g, w, h, pts, true, true)) }); }
      if (hs) {
        const low = Math.min(...hs.slice(1)), v = Math.sqrt(2 * U.G * Math.max(0, hs[0] - low)), box = el('div', { class: 'own keep' }, el('h3', { text: 'My roller coaster' })); host.append(box); const m = x => L.fix(x, x % 1 ? 1 : 0);
        L.figure(box, { height: () => 150, label: 'The track of my roller coaster. Its five points are ' + hs.map(m).join(', ') + ' meters high.', draw(g, w, h) { const y = h - 26, k = (y - 34) / 30, A = 34, X = (w - 2 * A) / k, c = U.curve([0, .25, .5, .75, 1].map(u => u * X), hs), p = []; for (let x = 0; x <= X; x += 2 / k) p.push([A + x * k, y - c.y(x) * k]); g.beginPath(); g.moveTo(A, y); p.forEach(q => g.lineTo(...q)); g.lineTo(p[p.length - 1][0], y); g.closePath(); g.fillStyle = '#eceafb'; g.fill(); D.line(g, 8, y, w - 8, y, '#8d92a8', 1.3); D.path(g, p, '#4b3fc4', 2.6); hs.forEach((q, i) => { const x = A + X * k * i / 4; D.dot(g, x, y - q * k, 4, '#1c2033'); D.text(g, m(q) + ' m', x, y - q * k - 14, { a: 'center', s: 13, b: 600, c: '#1c2033', halo: '#fff' }); D.text(g, 'ABCDE'[i], x, y + 14, { a: 'center', s: 13, b: 700, c: '#4a5068' }); }); } });
        box.append(el('p', { html: L.mk('From the start at ' + m(hs[0]) + ' m down to its lowest point at ' + m(low) + ' m, without friction, the car reaches <b>' + L.fix(v, 1) + ' m/s</b> there.') }));
      }
      if (best && U.mix) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'My city' }), el('p', { html: L.mk('My cleanest day without a dark hour: ' + U.mix(best.v) + '. It made <b>' + U.n(best.co2) + ' t</b> of CO_{2}. With gas alone it would have been about 9,300 t.') })));
    },

    /* The front page: a car runs over the track, and its energy changes from potential to kinetic and back. */
    hero(host) {
      const paint = night([25, 4, 16.5, 2, 11, 3.5, 7], [0, .17, .37, .56, .73, .89, 1.03], { ground: .85, top: .17, v0: 3, A: w => w < 480 ? 58 : w * .125, back: w => w < 480 ? 24 : w * .05, town: .3, gap: w => w < 480 ? 15 : 24, car: w => w < 480 ? 40 : 62, glow: 26, col: w => w < 480 ? [34, 22] : [w * .075, 30] }); let long = 9;
      L.scene(host, { at: 3.3, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A roller coaster car rolls over a glowing track at night, in front of a city by the water. A column shows its energy: mostly potential energy up high, mostly kinetic energy in the valleys. The column always stays equally tall.', draw(g, w, h, time) { long = paint(g, w, h, time % (long + 1.6) - .9) || long; } });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) { night([22, 3, 13, 5], [0, .4, .78, 1.12], { ground: .86, top: .16, v0: 3, A: w => w * .16, back: w => w * .16, town: .3, gap: w => w * .07, car: w => w * .27, glow: w * .09, rail: Math.max(2, w * .012), col: null })(g, w, h, 4.5); }
  });
})();
