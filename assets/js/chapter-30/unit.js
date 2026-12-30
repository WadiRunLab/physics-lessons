/* Chapter 30: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share: the elements and their electrons, points from the true probability clouds of hydrogen, and a way to draw thousands of dots in space. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* hc in eV nm, the Bohr radius in nm, and the energy step of a magnetic field in eV for 1 T (the Bohr magneton), as the lesson rounds them */
  const U = L.c30 = { HC: 1240, AB: .0529, MUB: 5.79e-5 };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* A random problem in which two typical mistakes never give the same number, and none gives the right one: it is drawn again until that is so. */
  U.fresh = make => (r, k) => { let q; for (let i = 0; i < 90; i++) { q = make(r, k); if (q.ans == null) break; const t = (q.traps || []).map(e => e[0]).filter(isFinite), far = (a, b, d) => Math.abs(a - b) > d * Math.min(Math.abs(a), Math.abs(b)); if (t.every((v, j) => far(v, q.ans, .035) && t.slice(j + 1).every(u => far(v, u, .026)))) break; } return q; };
  U.cap = s => s[0].toUpperCase() + s.slice(1);

  /* ---------- the elements ---------- The place in the list is the atomic number: symbol, name, energy in eV that frees the first electron, calculated radius of the atom in pm */
  U.EL = [null, ['H', 'hydrogen', 13.6, 53], ['He', 'helium', 24.6, 31], ['Li', 'lithium', 5.39, 167], ['Be', 'beryllium', 9.32, 112], ['B', 'boron', 8.30, 87], ['C', 'carbon', 11.3, 67], ['N', 'nitrogen', 14.5, 56], ['O', 'oxygen', 13.6, 48], ['F', 'fluorine', 17.4, 42], ['Ne', 'neon', 21.6, 38],
    ['Na', 'sodium', 5.14, 190], ['Mg', 'magnesium', 7.65, 145], ['Al', 'aluminum', 5.99, 118], ['Si', 'silicon', 8.15, 111], ['P', 'phosphorus', 10.5, 98], ['S', 'sulfur', 10.4, 88], ['Cl', 'chlorine', 13.0, 79], ['Ar', 'argon', 15.8, 71], ['K', 'potassium', 4.34, 243], ['Ca', 'calcium', 6.11, 194],
    ['Sc', 'scandium', 6.56, 184], ['Ti', 'titanium', 6.83, 176], ['V', 'vanadium', 6.75, 171], ['Cr', 'chromium', 6.77, 166], ['Mn', 'manganese', 7.43, 161], ['Fe', 'iron', 7.90, 156], ['Co', 'cobalt', 7.88, 152], ['Ni', 'nickel', 7.64, 149], ['Cu', 'copper', 7.73, 145], ['Zn', 'zinc', 9.39, 142], ['Ga', 'gallium', 6.00, 136], ['Ge', 'germanium', 7.90, 125], ['As', 'arsenic', 9.79, 114], ['Se', 'selenium', 9.75, 103], ['Br', 'bromine', 11.8, 94], ['Kr', 'krypton', 14.0, 88]];
  U.sym = Z => U.EL[Z][0]; U.name = Z => U.EL[Z][1]; U.Name = Z => U.cap(U.EL[Z][1]); U.free = Z => U.EL[Z][2];
  /* The rooms for electrons in the order in which they fill: name, floor n, kind of room l, places */
  U.ROOMS = [['1s', 1, 0, 2], ['2s', 2, 0, 2], ['2p', 2, 1, 6], ['3s', 3, 0, 2], ['3p', 3, 1, 6], ['4s', 4, 0, 2], ['3d', 3, 2, 10], ['4p', 4, 1, 6]];
  /* How the electrons of an atom are spread over the rooms: [[name, how many], ...]. Chromium and copper move one electron from 4s to 3d. */
  U.conf = Z => { const c = []; let left = Z; U.ROOMS.forEach(([k, , , m]) => { const q = Math.min(m, left); if (q) c.push([k, q]); left -= q; }); if (Z === 24 || Z === 29) { c.find(q => q[0] === '4s')[1]--; c.find(q => q[0] === '3d')[1]++; } return c; };
  U.confText = c => c.map(([k, n]) => k + '^{' + n + '}').join(' ');
  U.confPic = c => c.map(([k, n]) => k + L.up(n)).join(' ');
  U.top = Z => Math.max(...U.conf(Z).map(q => +q[0][0]));
  U.outer = Z => { const n = U.top(Z); return U.conf(Z).filter(q => +q[0][0] === n).reduce((s, q) => s + q[1], 0); };

  /* ---------- where an electron is found ----------
     Hydrogen, all lengths in Bohr radii. U.prob(state, r): how likely the distance r is. U.find(state, random): one measurement, [to the right, up, toward you, distance, sign of the wave].
     The distances of 1s, 2p, 3d and 4f follow r^(2n) exp(-2r/n), which is what 2n + 1 exponential waiting times add up to. For 2s, and for all directions, a point is thrown and kept with the right chance. */
  U.PEAK = { '1s': 1, '2p': 4, '3d': 9 };
  U.prob = (s, r) => ({ '1s': () => 4 * r * r * Math.exp(-2 * r), '2s': () => r * r * (2 - r) ** 2 * Math.exp(-r) / 8, '2p': () => r ** 4 * Math.exp(-r) / 24, '3d': () => 8 * r ** 6 * Math.exp(-2 * r / 3) / 98415, '3z': () => 8 * r ** 6 * Math.exp(-2 * r / 3) / 98415 })[s]();
  U.find = (s, rnd) => {
    const sum = k => { let q = 0; for (let i = 0; i < k; i++) q -= Math.log(1 - rnd()); return q; }; let r, c, f = rnd() * TAU, sign = 1;
    if (s === '1s') r = sum(3) / 2; else if (s === '2s') do r = rnd() < .25 ? sum(3) : sum(5); while (rnd() * (4 + r * r) > (2 - r) ** 2); else if (s === '2p') r = sum(5); else if (s === '4f') r = 2 * sum(9); else r = 1.5 * sum(7);
    /* c is the cosine of the angle to the axis that points toward you, f the angle around it */
    if (s === '2p') { c = Math.cbrt(2 * rnd() - 1); sign = Math.sign(c); } else if (s === '3d') { do c = 2 * rnd() - 1; while (rnd() > (1 - c * c) ** 2); do f = rnd() * TAU; while (rnd() > Math.sin(2 * f) ** 2); sign = Math.sign(Math.sin(2 * f)); }
    else if (s === '3z') { do c = 2 * rnd() - 1; while (rnd() * 4 > (3 * c * c - 1) ** 2); sign = Math.sign(3 * c * c - 1); } else if (s === '4f') { do c = 2 * rnd() - 1; while (rnd() * 4 > 27 * c * c * (1 - c * c) ** 2); do f = rnd() * TAU; while (rnd() > Math.sin(2 * f) ** 2); sign = Math.sign(c * Math.sin(2 * f)); }
    else { c = 2 * rnd() - 1; if (s === '2s' && r > 2) sign = -1; }
    const q = Math.sqrt(Math.max(0, 1 - c * c)); return [r * q * Math.cos(f), r * q * Math.sin(f), r * c, r, sign];
  };

  /* ---------- thousands of dots in space ----------
     const mist = U.mist(); mist(g, x, y, size, dots, how many, o) draws them into a square with its corner at (x, y). dots is one long list: right, up, toward you, color (from -1 to 1) for each dot.
     o: k (pixels for one unit of length), yaw and pitch (how the cloud is turned), slice (only a thin layer through the middle, this thick on both sides), a and b (the two colors), dot (radius of a dot), glow (brightness), depth (how strong the perspective is).
     bloom (how much soft light lies around dense places).
     The light of all dots is added up first and then turned into a color, so a dense place glows and never gets just white. */
  U.turn = (x, y, z, yaw, pitch) => { const u = x * Math.cos(yaw) + z * Math.sin(yaw), w = z * Math.cos(yaw) - x * Math.sin(yaw); return [u, y * Math.cos(pitch) + w * Math.sin(pitch), w * Math.cos(pitch) - y * Math.sin(pitch)]; };
  U.mist = () => {
    const C = 8, TAB = new Float32Array(1025); for (let i = 0; i < 1025; i++) TAB[i] = 1 - Math.exp(-i / 128); const T = v => TAB[Math.min(1024, v * 128 + .5 | 0)];
    /* one layer of light: sums for the two colors, and a list of the pixels that have got any */
    const layer = () => { const o = { n: 0, W: 0 }; o.size = W => { if (o.W === W) { for (let i = 0; i < o.m; i++) { const t = o.list[i]; o.A[t] = o.B[t] = 0; o.d[4 * t + 3] = 0; } o.m = 0; return; } o.W = W; o.m = 0; o.cv = document.createElement('canvas'); o.cv.width = o.cv.height = W; o.g = o.cv.getContext('2d'); o.im = o.g.createImageData(W, W); o.d = o.im.data; o.A = new Float32Array(W * W); o.B = new Float32Array(W * W); o.list = new Int32Array(W * W); };
      o.add = (t, a, b) => { if (!o.A[t] && !o.B[t]) o.list[o.m++] = t; o.A[t] += a; o.B[t] += b; };
      o.paint = (a, b, G) => { const d = o.d; for (let i = 0; i < o.m; i++) { const t = o.list[i], u = o.A[t] * G, v = o.B[t] * G, k = 4 * t, r = T(u * a[0] + v * b[0]), e = T(u * a[1] + v * b[1]), l = T(u * a[2] + v * b[2]), M = Math.max(r, e, l); if (M < .004) continue; d[k] = 255 * r / M; d[k + 1] = 255 * e / M; d[k + 2] = 255 * l / M; d[k + 3] = 255 * M; } o.g.putImageData(o.im, 0, 0); }; return o; };
    const sharp = layer(), soft = layer();
    return (g, x, y, S, dots, n, o) => {
      const P = Math.max(40, Math.round(S * Math.min(o.fine || 1.5, window.devicePixelRatio || 1))), z = P / S, W = Math.ceil(P / C); sharp.size(P); if (o.bloom) soft.size(W);
      const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0), k = o.k * z, m = P / 2, R = Math.max(.9, (o.dot || 1) * z), H = Math.ceil(R), Q = R * R * 1.6, dep = o.depth || 0;
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        const a = dots[j], b = dots[j + 1], c = dots[j + 2], u = a * cy + c * sy, w1 = c * cy - a * sy, v = b * cp + w1 * sp, w = w1 * cp - b * sp; if (o.slice && Math.abs(w) > o.slice) continue;
        const f = 1 / Math.max(.3, 1 - w * dep), px = m + u * k * f, py = m - v * k * f, x0 = Math.round(px), y0 = Math.round(py); if (x0 < H || y0 < H || x0 >= P - H || y0 >= P - H) continue;
        const s = dots[j + 3], q = o.fade ? f * lim((o.fade * z - Math.abs(py - m)) / (26 * z), 0, 1) : f, wa = (1 + s) / 2 * q, wb = (1 - s) / 2 * q; if (!q) continue; if (o.bloom) soft.add((y0 / C | 0) * W + (x0 / C | 0), wa, wb);
        for (let dy = -H; dy <= H; dy++) for (let dx = -H; dx <= H; dx++) { const e = 1 - ((x0 + dx - px) ** 2 + (y0 + dy - py) ** 2) / Q; if (e > 0) sharp.add((y0 + dy) * P + x0 + dx, e * wa, e * wb); }
      }
      const [a, b] = [o.a || [111, 227, 255], o.b || [255, 140, 90]].map(c => c.map(v => v / 255));
      if (o.bloom) { soft.paint(a, b, o.bloom); g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.drawImage(soft.cv, x, y, W * C / z, W * C / z); g.restore(); } sharp.paint(a, b, o.glow || .8); g.drawImage(sharp.cv, x, y, S, S);
    };
  };
  /* a list of n found places for U.mist. size: multiplies all distances */
  U.many = (s, n, rnd, size) => { const f = new Float32Array(4 * n), k = size || 1; for (let i = 0; i < n; i++) { const p = U.find(s, rnd); f[4 * i] = p[0] * k; f[4 * i + 1] = p[1] * k; f[4 * i + 2] = p[2] * k; f[4 * i + 3] = p[4]; } return f; };

  /* ---------- small helpers for drawing ---------- */
  /* a word that must stay inside the picture: x is moved until it fits between 6 and w - 6. Gives back [left, right] */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = Math.max(6, Math.min(w - 6 - n, a === 'left' ? x : a === 'right' ? x - n : x - n / 2)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  /* a line that glows */
  U.neon = (g, pts, c, w, a) => { const k = g.globalAlpha * (a == null ? 1 : a); if (k <= .01) return; g.save(); g.globalAlpha = k * .15; D.path(g, pts, c, w * 4.6); g.globalAlpha = k * .28; D.path(g, pts, c, w * 2.3); g.globalAlpha = k; D.path(g, pts, c, w); g.restore(); };
  /* light that adds to what is there */
  U.shine = (g, x, y, r, c, a) => { if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r, c, a); g.restore(); };
  /* a closed shape through points */
  U.poly = (g, pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.stroke(); } };
  /* always the same "random" number from 0 to 1 for a whole number: for grain that must not flicker */
  U.dust = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  /* A ball lit from the upper left. a, b, c: light, middle and dark color */
  U.ball = (g, x, y, r, a, b, c) => { const f = g.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); f.addColorStop(0, a); f.addColorStop(.5, b); f.addColorStop(1, c); D.dot(g, x, y, r, f); };
  /* The room of an experiment: a dark wall with soft light, and a table that begins at y. x: where the light falls */
  U.room = (g, w, h, y, x, c) => { g.fillStyle = D.fade(g, 0, 0, 0, y, ['#070911', '#121627']); g.fillRect(0, 0, w, y); const R = Math.max(w * .5, 240), q = g.createRadialGradient(x, y * .45, 8, x, y * .45, R), k = c || '140,160,230'; [[0, .18], [.45, .06], [1, 0]].forEach(([u, a]) => q.addColorStop(u, 'rgba(' + k + ',' + a + ')')); g.fillStyle = q; g.fillRect(0, 0, w, y); g.fillStyle = D.fade(g, 0, y, 0, h, ['#272d44', '#0a0c15']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#737c9a', 1.2); };
  /* A picture that is worked out once and then only copied: keep(name of the state, width, height, draw). draw(g, w, h) gets a canvas of its own. */
  U.keep = () => { let was = '', cv = null; return (key, w, h, draw) => { const k = Math.min(2, window.devicePixelRatio || 1), id = key + '|' + Math.round(w) + 'x' + Math.round(h) + 'x' + k; if (id !== was) { was = id; cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k)); const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); draw(g, w, h); } return cv; }; };
  /* The light of a star: all colors, with dark lines. lines: [wavelength in nm, depth from 0 to 1]. o: from, to (nm), wide (width of a line in nm), light (nm => how bright the glow is, 0 to 1) */
  U.rainbow = (g, x, y, w, h, lines, o) => {
    o = o || {}; const a = o.from || 380, b = o.to || 750, d = o.wide || 1.1; for (let p = 0; p < w; p++) { const nm = a + (b - a) * (p + .5) / w; let k = (o.light ? o.light(nm) : 1) * .92; lines.forEach(([l, z]) => { const q = (nm - l) / d; if (q < 4 && q > -4) k *= 1 - z * Math.exp(-q * q); }); g.fillStyle = 'rgb(' + L.rgb(nm).map(v => Math.round(v * k)).join(',') + ')'; g.fillRect(x + p, y, 1.05, h); }
    return nm => x + w * (nm - a) / (b - a);
  };
  /* An electron with its spin: a bright ball, and an arrow up (s = 1) or down (s = -1). s = 0: no arrow */
  U.electron = (g, x, y, r, s, o) => { o = o || {}; if (o.glow !== 0) U.shine(g, x, y, r * 2.6, [111, 227, 255], o.glow || .5); U.ball(g, x, y, r, '#f2fdff', '#7fe0ff', '#1f7fae'); if (s) D.arrow(g, x, y + s * r * .72, x, y - s * r * .78, '#04222e', Math.max(1.4, r * .2)); };

  L.unit({
    id: 'chapter-30', c: 30, title: 'Inside the Atom',
    lead: 'Neon is a gas that reacts with nothing. Sodium has just one more electron and one more proton, and it reacts violently with water. How can so little change so much? In six stops you photograph an electron, fill a hotel with electrons, build the periodic table and aim X-rays at a key. At the end you find out what a star is made of, from its light alone.',
    groups: [
      { title: 'Electrons and their rooms', ids: ['split', 'cloud', 'rooms', 'table'] },
      { title: 'Atoms give themselves away', ids: ['print', 'glow', 'finale'] }
    ],
    formulas: [
      { title: 'Light from atoms', rows: [
        ['*E* = ' + F('1,240 eV\u00b7nm', '*\u03bb*'), 'Energy of a photon with the wavelength *\u03bb* in nm. So *\u03bb* = 1,240 eV\u00b7nm / *E*.'],
        ['*E* = *E*_{high} \u2212 *E*_{low}', 'A falling electron sends out one photon with the difference between the two levels.']] },
      { title: 'In a magnetic field', rows: [
        ['\u0394*E* = *\u03bc*_{B}*B*', 'Difference between neighboring levels in the simple case. *\u03bc*_{B} = 5.79 \u00d7 10^{\u22125} eV/T.'],
        ['11.7 pm for each tesla', 'How far the two outer lines move away from the green line of helium at 501.6 nm. Iron at 525.0 nm: 38.6 pm.'],
        ['spin up, spin down', 'The two directions of the spin of an electron.']] },
      { title: 'Where the electron is', rows: [
        ['*r* = *n*^{2} \u00d7 0.0529 nm', 'Most frequent distance from the nucleus in hydrogen for 1s, 2p and 3d, and for one state on each higher level.']] },
      { title: 'Rooms for electrons', rows: [
        ['*n* = 1, 2, 3, \u2026', 'The floor, or level.'],
        ['*l* = 0, 1, \u2026, *n* \u2212 1', 'The kind of room: s, p, d, f and so on.'],
        ['2*l* + 1', 'Number of rooms of one kind on a floor: 1 s room, 3 p rooms, 5 d rooms. *m*_{l} tells which one.'],
        ['2(2*l* + 1)', 'Places in them, two in each room, for spin up and spin down: s 2, p 6, d 10.'],
        ['2*n*^{2}', 'All places on floor *n*: 2, 8, 18, 32.'],
        ['1s 2s 2p 3s 3p 4s 3d', 'The order in which the rooms fill up. The lowest free place comes first.']] },
      { title: 'Freeing an electron', rows: [
        ['*\u03bb* = ' + F('1,240 eV\u00b7nm', 'ionization energy'), 'Longest wavelength of light that can free an electron.'],
        ['*KE* = *E*_{photon} \u2212 ionization energy', 'Kinetic energy that the free electron keeps.']] },
      { title: 'X-ray lines', rows: [
        ['*E* \u2248 (*Z* \u2212 1)^{2} \u00d7 10.2 eV', 'Energy of the main line (K\u03b1) of the element with the atomic number *Z*.'],
        ['*Z* \u2248 1 + \u221a(*E* / 10.2 eV)', 'The same rule backward, with *E* in eV.']] },
      { title: 'Light in, other light out', rows: [
        ['heat = ' + F('1,240', '*\u03bb*_{in}') + ' \u2212 ' + F('1,240', '*\u03bb*_{out}'), 'Energy in eV that stays in the material for each photon. The light that comes out never has more energy than the light that goes in.']] },
      { title: 'Something that flies away from us', rows: [
        [F('*v*', '*c*') + ' = ' + F('\u0394*\u03bb*', '*\u03bb*'), '\u0394*\u03bb* is the shift of a line with the wavelength *\u03bb*. Good for speeds far below *c* = 300,000 km/s.']] },
      { title: 'Ionization energies in eV', rows: [
        ['H to Ne', 'H 13.6, He 24.6, Li 5.39, Be 9.32, B 8.30, C 11.3, N 14.5, O 13.6, F 17.4, Ne 21.6'],
        ['Na to Ca', 'Na 5.14, Mg 7.65, Al 5.99, Si 8.15, P 10.5, S 10.4, Cl 13.0, Ar 15.8, K 4.34, Ca 6.11']] },
      { title: 'Measured X-ray lines in keV', rows: [
        ['main line', 'Ti 4.51, Cr 5.41, Mn 5.90, Fe 6.40, Co 6.93, Ni 7.48, Cu 8.05, Zn 8.64, Zr 15.8, Nb 16.6, Mo 17.5, Ag 22.2'],
        ['falls to floor 2', 'Au 9.7 and 11.4, Pb 10.6 and 12.6']] },
      { title: 'Units', rows: [
        ['1 eV', '1.60 \u00d7 10^{\u221219} J. The energy that an electron gets from a voltage of 1 V.'],
        ['1 keV', '1,000 eV'],
        ['1 nm, 1 pm', '10^{\u22129} m, 10^{\u221212} m. 1 nm is 1,000 pm.']] }
    ],

    /* What the student measured and found, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, say = (title, text) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), el('p', { html: L.mk(text) })));
      const spot = kept('split', 'lab1'), pull = kept('table', 'lab1'), gun = kept('print', 'lab1'), star = kept('finale', 'lab1');
      if ((spot.t || {}).spot) say('My sunspot', 'The outer lines of the iron line were ' + L.fix(spot.B * 38.6, 1) + ' pm away from the middle one. So the magnetic field in my sunspot is <b>' + L.fix(spot.B, 2) + ' T</b>.');
      if (U.pullBook) L.notebookReport(host, U.pullBook, pull.pts, 'My ionization energies');
      if (U.gunBook) { U.gunBook.show = true; L.notebookReport(host, U.gunBook, gun.pts, 'My X-ray lines'); if ((gun.t || {}).odd) say('My mystery metal', 'With this line I found out that my mystery metal is <b>' + U.oddName(gun.X) + '</b>.'); }
      if (U.starText && star.t) { const t = U.starText(star); if (t) say('My stars', t); }
    },

    /* The front page: an electron cloud of hydrogen turns slowly in the dark. After a while its dots glide to the shape of the next state. */
    hero(host) {
      const sm = host.clientWidth < 480, N = sm ? 7000 : 15000, r = L.rng(30), list = [['2p', 1 / 5.4], ['3d', 1 / 9.6], ['3z', 1 / 11.4], ['4f', 1 / 17.5]].map(([s, k]) => U.many(s, N, r, k)), at = new Float32Array(4 * N), mist = U.mist(), HOLD = 7.5, GLIDE = 2.6, ONE = HOLD + GLIDE;
      L.scene(host, {
        at: 12.4, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A cloud of thousands of glowing dots in two colors turns slowly around a tiny nucleus. It has the shape of an electron state of hydrogen: first two lobes, then four, then a ring with two lobes, then eight.',
        draw(g, w, h, t) {
          const i = Math.floor(t / ONE) % list.length, u = lim((t % ONE - HOLD) / GLIDE, 0, 1), e = u * u * (3 - 2 * u), a = list[i], b = list[(i + 1) % list.length], S = Math.min(w * 1.1, h * 1.5), x = (w - S) / 2, y = (h - S) / 2, p = e ? at : a; if (e) for (let j = 0; j < at.length; j++) at[j] = a[j] + (b[j] - a[j]) * e;
          U.shine(g, w / 2, h / 2, h * .52, [70, 96, 210], .2); mist(g, x, y, S, p, N, { k: S * .2, yaw: t * .33 + .5, pitch: .42 + .2 * Math.sin(t * .21), depth: .16, dot: sm ? .8 : 1, glow: sm ? .62 : .7, bloom: .05, fade: h / 2, a: [92, 214, 255], b: [255, 112, 150] });
          U.shine(g, w / 2, h / 2, h * .1, [255, 214, 150], .9); D.dot(g, w / 2, h / 2, sm ? 2.2 : 3, '#fff4dc');
        }
      });
    },
    /* a picture without words, for the list of lessons: the four leaves of a 3d cloud in two colors */
    cover(g, w, h) {
      g.fillStyle = D.fade(g, 0, 0, 0, h, ['#070a1c', '#0b0d1f', '#140a1e']); g.fillRect(0, 0, w, h); const S = h * 1.5, r = L.rng(8), n = 9000, d = U.many('3d', n, r, 1 / 9.2); U.shine(g, w / 2, h / 2, h * .8, [80, 100, 230], .28);
      U.mist()(g, (w - S) / 2, (h - S) / 2, S, d, n, { k: S * .25, yaw: .42, pitch: .2, depth: .14, dot: Math.max(.8, h / 170), glow: .62, bloom: .05, a: [84, 208, 255], b: [255, 104, 146], fine: 2 }); U.shine(g, w / 2, h / 2, h * .15, [255, 220, 160], 1); D.dot(g, w / 2, h / 2, h * .022, '#fffaf0');
    }
  });
})();
