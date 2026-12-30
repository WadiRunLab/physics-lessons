/* Chapter 32: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share: a body without a face, a nucleus, a ring of plasma, the way X-rays fade in the body, and small tools for drawing and for random problems. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* What the problems use. MEV: joules in one MeV. FIS: one fission of U-235 sets free about 200 MeV. U235, COAL: energy of one kilogram in J. Half-lives: Tc-99m in h, F-18 in min, I-131 in days. */
  const U = L.c32 = { MEV: 1.60e-13, FIS: 200, U235: 8.2e13, COAL: 2.9e7, TC: 6.01, F18: 110, I131: 8.02 };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /* the part that is left after the time t */
  U.left = (t, T) => Math.pow(.5, t / T);

  /* A random problem in which two typical mistakes never give the same number, and none gives the right one: it is drawn again until that is so. */
  U.fresh = make => (r, k) => { let q; for (let i = 0; i < 90; i++) { q = make(r, k); if (q.ans == null) break; const t = (q.traps || []).map(e => e[0]).filter(isFinite), far = (a, b, d) => Math.abs(a - b) > d * Math.min(Math.abs(a), Math.abs(b)); if (t.every((v, j) => far(v, q.ans, .035) && t.slice(j + 1).every(u => far(v, u, .026)))) break; } return q; };
  /* a number with only as many decimals as it needs: 98.5 or 1,010 */
  U.exact = x => { let d = 0; while (d < 6 && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; return L.fix(x, d); };
  /* a dose in mSv with two digits that count: 0.035, 0.67, 3.1, 19 */
  U.dose = x => x === 0 ? '0' : L.fix(x, x < .0995 ? 3 : x < .995 ? 2 : x < 19.95 ? 1 : 0);

  /* ---------- small tools for drawing ---------- */
  /* a word that must stay inside the picture: x is moved until it fits between 6 and w - 6. Gives back [left, right] */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = Math.max(6, Math.min(w - 6 - n, a === 'left' ? x : a === 'right' ? x - n : x - n / 2)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  /* light that adds to what is there */
  U.shine = (g, x, y, r, c, a) => { if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r, c, a); g.restore(); };
  U.poly = (g, pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.stroke(); } };
  U.oval = (g, x, y, a, b, fill, line, lw) => { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.stroke(); } };
  /* the dark room: black, with a soft light at (x, y) */
  U.room = (g, w, h, x, y, c, a) => { g.fillStyle = '#04050b'; g.fillRect(0, 0, w, h); const R = Math.max(w, h) * .62, q = g.createRadialGradient(x, y, 4, x, y, R), k = c.join(','); [[0, a], [.4, a * .42], [1, 0]].forEach(([u, b]) => q.addColorStop(u, 'rgba(' + k + ',' + b + ')')); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  /* A sheet that keeps what was drawn on it, so thousands of dots stay fast: const s = U.sheet(); s.fit(w, h) is true when it is new and empty; s.g draws, s.cv is the picture */
  U.sheet = () => { const cv = document.createElement('canvas'), me = { cv, g: cv.getContext('2d'), fit(w, h) { const k = Math.min(2.5, window.devicePixelRatio || 1), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)); if (cv.width === W && cv.height === H) return false; cv.width = W; cv.height = H; me.g.setTransform(k, 0, 0, k, 0, 0); return true; }, clear() { me.g.save(); me.g.setTransform(1, 0, 0, 1, 0, 0); me.g.clearRect(0, 0, cv.width, cv.height); me.g.restore(); } }; return me; };

  /* ---------- a person as a soft shape without a face ----------
     u runs from the top of the head (0) to the feet (1), v from the middle to both sides, both in body heights. The shape is drawn lying, head on the left, and kept as a picture. */
  const ARM = [[.19, .104, .062], [.25, .126, .049], [.355, .147, .038], [.405, .154, .042], [.495, .168, .027], [.53, .173, .036], [.566, .178, .02]], LEG = [[.5, .05, .098], [.58, .054, .09], [.72, .058, .057], [.785, .06, .064], [.92, .06, .034], [.945, .064, .04], [.976, .079, .03]],
    TRUNK = [[.142, .024], [.163, .046], [.177, .1], [.2, .128], [.26, .113], [.33, .1], [.395, .084], [.465, .096], [.53, .1], [.556, .06]];
  const bodies = {}; let inside = null;
  U.WIDE = .42; /* the picture is this wide for each body height */
  U.body = (k, line, fill) => {
    const id = Math.round(k) + line + fill; if (bodies[id]) return bodies[id]; const cv = document.createElement('canvas'), z = Math.min(2.5, window.devicePixelRatio || 1); cv.width = Math.max(1, Math.round(k * z)); cv.height = Math.max(1, Math.round(k * U.WIDE * z)); const g = cv.getContext('2d'); g.scale(z, z); g.translate(0, k * U.WIDE / 2);
    /* arms and legs are many round discs in a row, whose size changes smoothly along the way */
    const pass = (c, e) => { g.strokeStyle = g.fillStyle = c; [ARM, LEG].forEach(p => { for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], f = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j <= 14; j++) { const t = j / 14, q = [0, 1, 2].map(m => .5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - f[m]) * t * t + (3 * b[m] - a[m] - 3 * d[m] + f[m]) * t * t * t)); [-1, 1].forEach(s => D.dot(g, q[0] * k, s * q[1] * k, q[2] / 2 * k + e, c)); } } });
      g.beginPath(); g.ellipse(.066 * k, 0, .062 * k + e, .046 * k + e, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(.1 * k, 0); g.lineTo(.17 * k, 0); g.lineWidth = .05 * k + 2 * e; g.stroke();
      const p = TRUNK.concat(TRUNK.slice().reverse().map(([u, v]) => [u, -v])), m = (a, b) => [(a[0] + b[0]) / 2 * k, (a[1] + b[1]) / 2 * k]; g.beginPath(); p.forEach((q, i) => { const n = m(q, p[(i + 1) % p.length]); if (!i) g.moveTo(...m(p[p.length - 1], q)); g.quadraticCurveTo(q[0] * k, q[1] * k, n[0], n[1]); }); g.closePath(); g.fill(); if (e) { g.lineWidth = 2 * e; g.stroke(); } };
    pass(line, 1.4); pass(fill, 0); const list = Object.keys(bodies); if (list.length > 6) delete bodies[list[0]]; return bodies[id] = cv;
  };
  /* a random point inside this shape. The trunk is thicker than an arm, so more of it lies behind each point there. */
  U.inBody = r => {
    if (!inside) { const k = 260, cv = document.createElement('canvas'); cv.width = k; cv.height = Math.round(k * U.WIDE); const g = cv.getContext('2d'), b = U.body(k, '#ffffff', '#ffffff'); g.drawImage(b, 0, 0, cv.width, cv.height); const d = g.getImageData(0, 0, cv.width, cv.height).data; inside = []; for (let y = 0; y < cv.height; y++) for (let x = 0; x < k; x++) if (d[4 * (y * k + x) + 3] > 200) { const u = x / k, v = Math.abs((y + .5 - cv.height / 2) / k); inside.push([u, (y + .5 - cv.height / 2) / k, u > .17 && u < .55 && v < .105 ? 1 : u < .13 ? .85 : u > .55 && v < .11 ? .75 : .5]); } if (!inside.length) inside = [[.3, 0, 1]]; }
    for (let i = 0; i < 40; i++) { const q = inside[Math.floor(r() * inside.length)]; if (r() < q[2] || i === 39) return [q[0] + (r() - .5) / 260, q[1] + (r() - .5) / 260]; }
  };

  /* ---------- a nucleus: Z protons and N neutrons, packed into a ball ----------  (x, y) its middle, r the size of one particle. o: squash (1 = round), turn, glow */
  U.nucleus = (g, x, y, r, Z, N, o) => {
    o = o || {}; const A = Z + N, R = r * (A < 3 ? A * .62 : 1.02 * Math.sqrt(A)), mix = L.rng(A * 31 + Z), kind = Array.from({ length: A }, (_, i) => i < Z ? 1 : 0); for (let i = A - 1; i > 0; i--) { const j = Math.floor(mix() * (i + 1)); [kind[i], kind[j]] = [kind[j], kind[i]]; }
    if (o.glow) U.shine(g, x, y, R * 2.4 + r * 2, [255, 190, 120], o.glow); g.save(); g.translate(x, y); g.rotate(o.turn || 0); const sq = o.squash || 1;
    for (let i = A - 1; i >= 0; i--) { const a = i * 2.39996, d = A === 1 ? 0 : A === 2 ? r * .82 : (R - r * .8) * Math.sqrt((i + .5) / A), px = A === 2 ? (i ? d : -d) : Math.cos(a) * d * sq, py = A === 2 ? 0 : Math.sin(a) * d / sq, f = g.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); f.addColorStop(0, kind[i] ? '#ffd0b8' : '#eef2ff'); f.addColorStop(.45, kind[i] ? '#f0684a' : '#8f9bc4'); f.addColorStop(1, kind[i] ? '#8a2413' : '#3c456b'); D.dot(g, px, py, r, f); } g.restore(); return R;
  };
  /* one free neutron with a short trail; a = direction in which it flies */
  U.neutron = (g, x, y, r, a, k) => { if (a != null) { const l = r * 7; D.line(g, x, y, x - Math.cos(a) * l, y - Math.sin(a) * l, D.fade(g, x, y, x - Math.cos(a) * l, y - Math.sin(a) * l, ['rgba(190,214,255,' + .7 * (k == null ? 1 : k) + ')', 'rgba(190,214,255,0)']), r * 1.1); } const f = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); f.addColorStop(0, '#ffffff'); f.addColorStop(.5, '#a9b7e4'); f.addColorStop(1, '#4b5786'); g.save(); g.globalAlpha *= k == null ? 1 : k; D.dot(g, x, y, r, f); g.restore(); };

  /* ---------- X-rays of a treatment machine in the body ----------
     Dose at the depth z in cm, 1 at its highest point. Just under the skin it builds up, highest at 1.5 cm. From there on every centimeter takes out about 4.5%. (A common machine with 6 million volts.) */
  const ray = z => z < 0 ? 0 : Math.exp(-.046 * z) - .6 * Math.exp(-2.2 * z), TOP = ray(1.56);
  U.xray = z => ray(z) / TOP;

  /* ---------- a ring of hot plasma, held by magnets ----------
     (x, y) its middle, R from there to the middle of the plasma, r half its thickness. o: tilt (0 = from the side, 1 = from above), k brightness, c and e colors [r, g, b] of the cloud and of the bright lines, n number of lines (3, 6, 9 ...), t time, middle: something to draw between the far half and the near half.
     The lines wind around the ring as the magnetic field does in such a machine: three times around the ring for one turn around the plasma. Lines on the side that faces you are brighter. */
  U.plasma = (g, x, y, R, r, o) => {
    const tilt = o.tilt || .36, up = Math.sqrt(1 - tilt * tilt), k = o.k == null ? 1 : o.k, c = o.c || [112, 48, 214], c2 = o.c2 || [255, 96, 196], e = (o.e || [255, 204, 244]).join(','), n = o.n || 15, N = 34, BINS = 8; if (k <= .01) { if (o.middle) o.middle(); return; }
    const half = back => {
      const a0 = back ? Math.PI : 0; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt'; g.lineJoin = 'round';
      /* the cloud: the whole ring each time, so there is no seam between the two halves */
      for (let i = 0; i < 24; i++) { const u = 1 - i / 24, m = (1 - u) ** 1.4; g.beginPath(); g.ellipse(x, y, R, R * tilt, 0, 0, TAU); g.strokeStyle = 'rgba(' + c.map((v, q) => Math.round(v + (c2[q] - v) * m)).join(',') + ',' + ((.006 + .021 * Math.exp(-u * u * 3)) * k).toFixed(4) + ')'; g.lineWidth = Math.max(1, r * 2.6 * u); g.stroke(); }
      const bin = Array.from({ length: BINS }, () => []); for (let j = 0; j < n; j++) { let p = null; for (let i = 0; i <= N; i++) { const a = a0 + Math.PI * i / N, b = TAU * j / n + a / 3 + (o.t || 0) * .42, q = R + r * Math.cos(b), z = [x + q * Math.cos(a), y + q * Math.sin(a) * tilt - r * Math.sin(b) * up], f = Math.cos(b) * Math.sin(a) * up + Math.sin(b) * tilt; if (p) { const l = bin[Math.max(0, Math.min(BINS - 1, Math.floor((f + .35) / 1.3 * BINS)))], w = l[l.length - 1]; if (w && w[w.length - 1] === p) w.push(z); else l.push([p, z]); } p = z; } }
      bin.forEach((l, i) => { if (!l.length) return; const a = .06 + .84 * (i / (BINS - 1)) ** 1.5; [[4.6, .12], [1.4, .85]].forEach(([w, m]) => { g.beginPath(); l.forEach(q => q.forEach((z, i) => i ? g.lineTo(z[0], z[1]) : g.moveTo(z[0], z[1]))); g.strokeStyle = 'rgba(' + e + ',' + a * m * Math.min(1, k) + ')'; g.lineWidth = Math.max(.6, r * .032) * w; g.stroke(); }); }); g.restore();
    }; half(true); if (o.middle) o.middle(); half(false);
  };

  L.unit({
    id: 'chapter-32', c: 32, title: 'Nuclear Physics in Medicine and Energy',
    lead: 'The rays of a nucleus can harm you or heal you, and its energy can light a city. In six stops you look into a body with gamma rays, add up the radiation of a whole year, aim at a tumor, tame a chain reaction and try to hold a piece of the Sun. At the end you plan a treatment and choose the power plants for a city.',
    groups: [
      { title: 'In the hospital and in the kitchen', ids: ['scan', 'dose', 'beam', 'fresh'] },
      { title: 'Energy from the nucleus', ids: ['chain', 'fuse', 'finale'] }
    ],
    formulas: [
      { title: 'How active is it?', rows: [
        ['*A* = *A*_{0} \u00d7 (\u00bd)^{*n*}', 'Activity that is left after *n* half-lives. One factor \u00bd for each half-life. The number of atoms goes down in the same way.'],
        ['*n* = ' + F('time', 'half-life'), 'Number of half-lives that have passed. Both in the same unit.'],
        ['1 becquerel (Bq)', 'One decay in each second. 1 MBq is a million Bq, 1 GBq is a billion Bq. Older unit: 1 mCi = 37 MBq.']] },
      { title: 'How big is the dose?', rows: [
        ['dose in gray = ' + F('energy', 'mass'), 'Energy that the rays leave in each kilogram: 1 Gy = 1 J/kg.'],
        ['dose in sievert = dose in gray \u00d7 weight', 'Counts the harm. The weight (RBE in the book) is 1 for X-rays, gamma rays and beta rays, 2 for protons, and 20 for alpha rays.'],
        ['1 mSv = 0.001 Sv', 'Older units: 1 Gy = 100 rad, 1 Sv = 100 rem.']] },
      { title: 'Time, distance, shield', rows: [
        ['dose = rate \u00d7 ' + F('time', 'distance^{2}'), 'The rate is the dose in each hour at a distance of 1 m. The time is in hours, the distance in meters.'],
        ['\u00d7 \u00bd for each layer', 'A layer that stops half of the rays cuts the dose in half. The next one does it again.']] },
      { title: 'Treating tumors and food', rows: [
        ['whole dose = sessions \u00d7 dose in each session', 'Many small sessions give healthy cells time to repair.'],
        ['dose from each beam = ' + F('dose in this session', 'number of beams'), 'If all beams leave the same dose in the tumor.'],
        ['dose so far = whole dose \u00d7 (1 \u2212 (\u00bd)^{*n*})', 'For a source inside the body, after *n* half-lives.'],
        ['part of the germs left = (' + F('1', '10') + ')^{*n*}', '*n* is how many times the dose was given that kills 9 out of 10.'],
        ['\u0394*T* = ' + F('dose in gray', '*c*_{s}'), 'How much the rays warm something. *c*_{s} is the energy in J that warms 1 kg of it by 1 \u00b0C.']] },
      { title: 'Splitting nuclei', rows: [
        ['fissions in the next round = *k* \u00d7 fissions in this round', '*k* tells how many neutrons of each fission start a new one, on average. *k* = 1 means steady power.'],
        ['energy = number of fissions \u00d7 200 MeV', '1 MeV = 1.60 \u00d7 10^{\u221213} J, so one fission of uranium-235 gives 3.20 \u00d7 10^{\u221211} J.'],
        ['*E* = *mc*^{2}', 'Mass that disappears becomes energy. *c* = 3.00 \u00d7 10^{8} m/s.']] },
      { title: 'Joining nuclei', rows: [
        ['deuterium + tritium \u2192 helium + neutron + 17.6 MeV', 'That is 2.82 \u00d7 10^{\u221212} J for each pair.'],
        ['out divided by in = ' + F('fusion energy', 'energy for heating'), 'Above 1, more comes out of the plasma than goes in.']] },
      { title: 'Numbers', rows: [
        ['half-lives', 'technetium-99m 6.01 h, fluorine-18 110 min, iodine-131 8.02 days'],
        ['doses in one year', 'about 3 mSv from nature. Limit for people who work with radiation in the US: 50 mSv.'],
        ['single doses', 'picture of a tooth 0.01 mSv, flight across the US 0.035 mSv, picture of the chest 0.1 mSv, CT scan of the belly 8 mSv'],
        ['heat from 1 kg', 'uranium-235: 8.2 \u00d7 10^{13} J, coal: 2.9 \u00d7 10^{7} J'],
        ['MeV, keV', 'a million and a thousand electron volts']] }
    ],

    /* What the student measured, planned and decided, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, say = (title, text) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), el('p', { html: L.mk(text) })));
      const year = kept('dose', 'lab1'), guard = kept('dose', 'lab2'), cure = kept('finale', 'lab1'), city = kept('finale', 'lab2'); if (year.year && U.yearText) say('A year of radiation that I put together', U.yearText(year.year));
      if (U.guardBook && guard.pts) { U.guardBook.R = guard.R || 1.8; U.guardBook.sq = true; L.notebookReport(host, U.guardBook, guard.pts, 'My measurements at the source'); }
      if (cure.job && (cure.t || {}).days) { const [a, l, n, G] = cure.job; say('My treatment plan', 'My patient got iodine-131 with an activity of ' + L.fix(a, 1) + ' GBq. After ' + n + ' half-lives, or <b>' + L.fix(n * U.I131, 1) + ' days</b>, it was down to the limit of ' + L.fix(l, 2) + ' GBq.' + ((cure.t || {}).dose ? ' By then, the tumor cells had received <b>' + L.fix(G * (1 - Math.pow(.5, n)), 0) + ' of ' + G + ' Gy</b>.' : '')); }
      if (city.mix && U.mixText) say('My power plants for the city', 'I chose ' + U.mixText(city.mix));
    },

    /* The front page: a ring of hot plasma. Here and there two nuclei join in it. A small flash, and the neutron leaves in a straight line, because a magnet cannot hold it. */
    hero(host) { L.scene(host, { at: 3.2, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A ring of glowing pink plasma floats in the dark. Bright lines wind around it. Now and then there is a small flash inside, and a tiny neutron flies away in a straight line.', draw: (g, w, h, t) => U.star(g, w, h, t) }); },
    /* a picture without words, for the list of lessons */
    cover(g, w, h) { g.fillStyle = '#05040d'; g.fillRect(0, 0, w, h); const R = Math.min(w * .32, h * .52); U.halo(g, w / 2, h * .5, w * .5, h * .5, [110, 60, 210], .5); U.plasma(g, w / 2, h * .5, R, R * .36, { tilt: .44, k: 1.7, n: 9, t: 1 }); }
  });

  /* soft light in the shape of an ellipse, so that it ends before the edge of the picture */
  U.halo = (g, x, y, a, b, c, k) => { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, b / a); D.glow(g, 0, 0, a, c, k); g.restore(); };
  U.star = (g, w, h, t) => {
    const sm = w < 480, x = w * .5, y = h * .5, R = Math.min(w * .32, h * .56), r = R * .35; U.halo(g, x, y, w * .5, h * .5, [96, 56, 200], .4); U.plasma(g, x, y, R, r, { tilt: .42, t, n: sm ? 12 : 18, k: 1.2 + .1 * Math.sin(t * .9) });
    for (let i = 0; i < 4; i++) { const age = (t + i * 1.7) % 6.8, n = Math.floor((t + i * 1.7) / 6.8), rnd = L.rng(n * 97 + i * 13 + 5), a = rnd() * TAU, b = rnd() * TAU, q = R + r * .5 * Math.cos(b), px = x + q * Math.cos(a), py = y + q * Math.sin(a) * .42 - r * .5 * Math.sin(b) * .9, f = rnd() * TAU, d = age * R * .62; if (age < .7) { U.shine(g, px, py, r * 1.5 * (1 - age / .7), [255, 236, 190], .9 * (1 - age / .7)); } if (age < 4) U.neutron(g, px + Math.cos(f) * d, py + Math.sin(f) * d, sm ? 2 : 2.7, f, lim(1.6 - age / 2.5, 0, 1)); }
  };
})();
