/* Chapter 28: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share. Every view in this lesson, from outside and from on board, is worked out with the Lorentz transformation (U.to, U.back). */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* All speeds are parts of c. OUT is the color of everything that is measured from outside (ground, platform, hill, Earth), IN the color of everything that is measured on board. */
  const U = L.c28 = { C: 3.00e8, NS: .3 /* meters that light covers in one nanosecond */, YEAR: 365.25 * 86400, OUT: '#ffc857', IN: '#6fe3ff', LIGHT: '#fff4cf', WALL: '#ff7a80' };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v)), gam = U.g = b => 1 / Math.sqrt(1 - b * b);
  /* An event at the time t and the place x (in the same unit as c times t), for somebody who moves past at the speed b. Both agree about the event t = 0, x = 0. */
  U.to = (b, t, x) => [gam(b) * (t - b * x), gam(b) * (x - b * t)];
  U.back = (b, t, x) => U.to(-b, t, x);
  /* two speeds along one line, and the factor by which waves get longer when their source moves away at b */
  U.add = (a, b) => (a + b) / (1 + a * b);
  U.dop = b => Math.sqrt((1 + b) / (1 - b));

  /* ---------- numbers and texts ---------- */
  U.cc = (b, dec) => L.mk(L.fix(b, dec == null ? 2 : dec) + ' *c*');
  /* a speed very close to c gets more digits, so that it never looks like c itself */
  U.near = b => { const a = Math.abs(b); return a > .99995 && a < 1 ? 6 : a > .9995 && a < 1 ? 5 : a > .989 && a < 1 ? 4 : 3; };
  /* a random problem in which two typical mistakes never give the same number, and none of them the right one: it is drawn again until that is so */
  U.fresh = make => (r, k) => { let q; for (let i = 0; i < 90; i++) { q = make(r, k); if (q.ans == null) break; const t = (q.traps || []).map(e => e[0]).filter(isFinite), far = (a, b, d) => Math.abs(a - b) > d * Math.min(Math.abs(a), Math.abs(b)); if (t.every((v, j) => far(v, q.ans, .035) && t.slice(j + 1).every(u => far(v, u, .026)))) break; } return q; };
  /* speeds for problems, with a gamma that is good to work with */
  U.FAST = [.5, .6, .7, .75, .8, .85, .9, .95, .96, .98, .99];
  U.g4 = b => L.num(gam(b), 4);
  U.gammas = host => host.append(L.table('Values of gamma', ['Speed', '*\u03b3*', 'Speed', '*\u03b3*'], [[.1, .9], [.5, .95], [.6, .99], [.8, .995], [.866, .999]].map(([a, b]) => [L.fix(a, 3) + ' *c*', U.g4(a), L.fix(b, 3) + ' *c*', U.g4(b)])));

  /* ---------- the two views ---------- the same switch and the same badge in every stop */
  U.view = (out, inn) => ({ k: 'from', type: 'pick', name: 'Measured from', def: 'out', options: [['out', out], ['in', inn]] });
  U.badge = (g, x, y, inn, s, right) => { const c = inn ? U.IN : U.OUT; g.font = '650 13px ' + D.FONT; const n = g.measureText(s).width + 32, l = right ? x - n : x; D.box(g, l, y, n, 24, 12, 'rgba(6,8,16,.88)', c, 1.5); D.dot(g, l + 13, y + 12, 4, c); D.text(g, s, l + 22, y + 12.5, { s: 13, b: 650, c: '#fff' }); return n; };

  /* ---------- small helpers for drawing ---------- */
  /* a word that must stay inside the picture: it is moved until it fits between 6 and w - 6. Gives back [left, right] */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = lim(a === 'left' ? x : a === 'right' ? x - n : x - n / 2, 6, Math.max(6, w - 6 - n)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  U.poly = (g, pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.stroke(); } };
  U.shine = (g, x, y, r, c, a) => { if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r, c, a); g.restore(); };
  /* a line that glows */
  U.neon = (g, pts, c, w, a) => { const k = a == null ? 1 : a; if (k <= .01 || pts.length < 2) return; g.save(); g.globalAlpha = k * .15; D.path(g, pts, c, w * 5); g.globalAlpha = k * .3; D.path(g, pts, c, w * 2.4); g.globalAlpha = k; D.path(g, pts, c, w); g.restore(); };
  /* a flash of light */
  U.flash = (g, x, y, r, a) => { const k = a == null ? 1 : a; U.shine(g, x, y, r * 6, [255, 222, 140], .5 * k); U.shine(g, x, y, r * 2.6, [255, 248, 220], .9 * k); g.globalAlpha = k; D.dot(g, x, y, r, '#fffef6'); g.globalAlpha = 1; };
  U.ball = (g, x, y, r) => { const f = g.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r); f.addColorStop(0, '#fdffd8'); f.addColorStop(.55, '#d8ee4e'); f.addColorStop(1, '#7f9417'); D.dot(g, x, y, r, f); };
  /* a dimension line with its text in the middle, or behind it when there is no room */
  U.span = (g, x1, x2, y, s, c, w) => { const a = Math.min(x1, x2), b = Math.max(x1, x2); D.line(g, a, y - 5, a, y + 5, c, 1.5); D.line(g, b, y - 5, b, y + 5, c, 1.5); D.line(g, a, y, b, y, c, 1.5); if (!s) return; g.font = '650 13px ' + D.FONT; const n = g.measureText(s).width; if (b - a > n + 14) { D.box(g, (a + b) / 2 - n / 2 - 5, y - 9, n + 10, 18, 3, '#0a0d17'); D.text(g, s, (a + b) / 2, y + .5, { a: 'center', s: 13, b: 650, c }); } else U.word(g, s, b + 9, y + .5, w || 1e4, { s: 13, b: 650, c, halo: '#0a0d17' }); };
  /* always the same number from 0 to 1 for a whole number: for windows and rocks that must not flicker */
  U.dust = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  U.night = (g, w, h, y, key) => { g.fillStyle = D.fade(g, 0, 0, 0, y, ['#04060f', '#0b1230', '#23264e']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .72, w < 600 ? 40 : 90, key || 'night28'); };
  /* the dark hall of an experiment: a wall with soft light, and a floor that begins at y */
  U.hall = (g, w, h, y) => { g.fillStyle = D.fade(g, 0, 0, 0, y, ['#070912', '#151a2e']); g.fillRect(0, 0, w, y); const q = g.createRadialGradient(w / 2, y * .4, 8, w / 2, y * .4, Math.max(260, w * .55)); q.addColorStop(0, 'rgba(130,150,230,.2)'); q.addColorStop(1, 'rgba(130,150,230,0)'); g.fillStyle = q; g.fillRect(0, 0, w, y); g.fillStyle = D.fade(g, 0, y, 0, h, ['#262c45', '#0a0c16']); g.fillRect(0, y, w, h - y); };

  /* The hall of a station at night, seen through its arches. It belongs to the platform: X(m) gives the place of a point of the platform, so for the train the arches move past and are narrower.
     y: height of the floor, step: meters from arch to arch */
  U.station = (g, w, h, y, X, step) => {
    const one = X(1) - X(0), n0 = Math.floor(-X(0) / one / step) - 1, n1 = Math.ceil((w - X(0)) / one / step) + 1, wide = one * step, pil = wide * .075, rx = wide / 2 - pil, top = Math.max(8, y * .07), ys = Math.min(y * .62, top + Math.min(rx * 1.05, y * .34)); g.fillStyle = D.fade(g, 0, 0, 0, y, ['#171c33', '#272e50']); g.fillRect(0, 0, w, y); if (n1 - n0 > 300) return;
    g.beginPath(); for (let n = n0; n < n1; n++) { const c = X((n + .5) * step); g.moveTo(c - rx, y); g.lineTo(c - rx, ys); g.ellipse(c, ys, rx, ys - top, 0, Math.PI, TAU); g.lineTo(c + rx, y); g.closePath(); } g.save(); g.clip(); g.fillStyle = D.fade(g, 0, 0, 0, y, ['#04060f', '#0a1233', '#2b2c5e']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .75, w < 600 ? 30 : 70, 'station'); g.restore();
    for (let n = n0; n < n1; n++) { const c = X((n + .5) * step), q = Math.max(.12, Math.min(1, wide / 150)); g.beginPath(); g.moveTo(c - rx, y); g.lineTo(c - rx, ys); g.ellipse(c, ys, rx, ys - top, 0, Math.PI, TAU); g.lineTo(c + rx, y); g.strokeStyle = 'rgba(176,190,240,.34)'; g.lineWidth = 1.4; g.stroke(); D.line(g, c, top, c, top + 11, 'rgba(176,190,240,.5)', 1); U.shine(g, c, top + 15, 30 * q + 8, [255, 206, 130], .5); g.beginPath(); g.ellipse(c, top + 14, 4.5 * q, 4, 0, 0, TAU); g.fillStyle = '#ffe3ab'; g.fill(); }
    g.fillStyle = D.fade(g, 0, y, 0, h, ['#2b3150', '#0a0c16']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#a3adcf', 1.8);
  };

  /* A space ship. (x, y) is the tip of its nose, l its own length, q how much shorter it is for whoever measures (1 / gamma). It coasts, so no flame comes out of its engines. o: dir 1 | -1, c (color of the stripe) */
  U.ship = (g, x, y, l, q, o) => {
    o = o || {}; const c = o.c || '#2f8fe0', p = (a, b) => [a * l, b * l]; g.save(); g.translate(x, y); g.scale((o.dir || 1) * q, 1);
    [-1, 1].forEach(s => { U.poly(g, [p(-1, s * .2), p(-.9, s * .2), p(-.6, s * .08), p(-.92, s * .06)], D.shade(c, s < 0 ? .1 : -.35)); D.box(g, -l * 1.035, s * l * .055 - l * .028, l * .08, l * .056, 1, '#5a6384'); });
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(...p(-.12, -.07), ...p(-.32, -.115), ...p(-.55, -.115)); g.lineTo(...p(-.88, -.1)); g.quadraticCurveTo(...p(-.98, -.085), ...p(-.98, 0)); g.quadraticCurveTo(...p(-.98, .085), ...p(-.88, .1)); g.lineTo(...p(-.55, .115)); g.bezierCurveTo(...p(-.32, .115), ...p(-.12, .07), 0, 0); g.closePath(); g.fillStyle = D.fade(g, 0, -l * .115, 0, l * .115, ['#ffffff', '#d3dcf0', '#707ea6']); g.fill();
    g.save(); g.clip(); g.fillStyle = c; g.fillRect(-l, l * .025, l, l * .03); g.fillRect(-l * .86, -l * .12, l * .035, l * .24); g.restore();
    g.beginPath(); g.moveTo(...p(-.13, -.045)); g.quadraticCurveTo(...p(-.24, -.1), ...p(-.34, -.098)); g.lineTo(...p(-.33, -.03)); g.quadraticCurveTo(...p(-.22, -.026), ...p(-.13, -.045)); g.fillStyle = '#12203f'; g.fill(); [-.44, -.55, -.66].forEach(a => { D.dot(g, a * l, -.045 * l, l * .026, '#12203f'); D.dot(g, a * l, -.045 * l, l * .017, '#ffe6a6'); }); g.restore();
  };

  L.unit({
    id: 'chapter-28', c: 28, title: 'Special Relativity',
    lead: 'What happens to time and length when something moves almost as fast as light? In six stops you chase a flash of light, time a clock that is made of two mirrors, fit a train into a tunnel that is too short, and find out how much energy is in a penny. At the end you fly to another star and back, and work out how much younger you are than your twin at home.',
    groups: [
      { title: 'Time and length give way', ids: ['same', 'clock', 'short'] },
      { title: 'The last speed limit', ids: ['add', 'push', 'mass', 'finale'] }
    ],
    formulas: [
      { title: 'Light', rows: [
        ['*c* = 3.00 \u00d7 10^{8} m/s', 'Speed of light in empty space. It is the same for everybody who moves steadily.'],
        ['*d* = *ct*', 'Distance that light covers in the time *t*. So *t* = *d*/*c*.'],
        ['1 light year = 9.47 \u00d7 10^{15} m', 'Distance that light covers in one year. Short: 1 ly.']] },
      { title: 'The number gamma', rows: [
        ['*\u03b3* = ' + F('1', '\u221a(1 \u2212 *v*^{2}/*c*^{2})'), 'How many times as slowly a moving clock ticks. *v*/*c* is the speed as a part of *c*. At rest *\u03b3* is 1.'],
        ['0.100 *c*, 0.500 *c*, 0.600 *c*', '*\u03b3* = 1.005, 1.155, 1.250'], ['0.800 *c*, 0.866 *c*, 0.900 *c*', '*\u03b3* = 1.667, 2.000, 2.294'], ['0.950 *c*, 0.990 *c*, 0.999 *c*', '*\u03b3* = 3.203, 7.089, 22.37']] },
      { title: 'Time and length', rows: [
        ['\u0394*t* = *\u03b3*\u0394*t*_{0}', '\u0394*t*_{0}: proper time, on a clock that is there at the beginning and at the end. \u0394*t*: the time between the same two moments, measured by somebody for whom this clock moves.'],
        ['*L* = ' + F('*L*_{0}', '*\u03b3*'), '*L*_{0}: proper length, measured at rest. *L*: length along the motion, measured by somebody for whom the thing moves.']] },
      { title: 'Speeds and colors', rows: [
        ['*u* = ' + F('*v* + *u*\u2032', '1 + *vu*\u2032/*c*^{2}'), '*v*: speed of the ship. *u*\u2032: speed of the probe, measured from the ship. *u*: speed of the probe, measured from the ground. Backward counts as minus.'],
        ['*\u03bb*_{obs} = *\u03bb*_{s}\u221a' + F('1 + *u*/*c*', '1 \u2212 *u*/*c*'), '*\u03bb*_{s}: wavelength that is sent out. *\u03bb*_{obs}: wavelength that arrives. *u* is plus when the source moves away, and minus when it comes closer.']] },
      { title: 'Momentum and energy', rows: [
        ['*p* = *\u03b3mu*', 'Momentum of a mass *m* that moves at the speed *u*. Use *u* for *\u03b3*, too.'],
        ['*E*_{0} = *mc*^{2}', 'Rest energy: the energy that is in a mass at rest. \u0394*E* = \u0394*m* \u00b7 *c*^{2} for a change.'],
        ['*E* = *\u03b3mc*^{2}', 'Total energy of a moving mass.'],
        ['*KE* = (*\u03b3*\u00a0\u2212\u00a01)*mc*^{2}', 'Kinetic energy, the energy of motion.']] },
      { title: 'Numbers', rows: [
        ['1 year', '3.16 \u00d7 10^{7} s'], ['\u00b5s, ns', '10^{\u22126} s, 10^{\u22129} s. In 1 ns light covers 0.300 m.'],
        ['electron, proton', '9.11 \u00d7 10^{\u221231} kg, 1.67 \u00d7 10^{\u221227} kg'], ['*mc*^{2} of an electron, a muon, a proton', '0.511 MeV, 106 MeV, 938 MeV'], ['1 MeV, 1 kWh', '1.60 \u00d7 10^{\u221213} J, 3.60 \u00d7 10^{6} J']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, say = (title, text) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), el('p', { html: L.mk(text) })));
      const ticks = kept('clock', 'lab1').pts; if (U.clockBook) { U.clockBook.curve = (ticks || []).length > 4; L.notebookReport(host, U.clockBook, ticks, 'My light clock'); }
      if (U.linacBook) { U.linacBook.mom = false; L.notebookReport(host, U.linacBook, kept('push', 'lab1').pts, 'My electrons'); }
      const trip = kept('finale', 'lab1'); if (U.tripReport) { const s = U.tripReport(trip); if (s) say('My trip to another star', s); }
    },

    /* The front page: the view ahead from a fast ship. The stars crowd together in front, and their colors shift. */
    hero(host) {
      L.scene(host, { at: 9.6, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'The view ahead through the window of a spaceship. While the ship gets faster, the stars crowd together in front of it. The stars in the middle turn blue and bright, the ones at the edge turn red and faint. A display shows the speed as a part of the speed of light.', draw: (g, w, h, t) => U.window(g, w, h, t) });
    },
    /* a picture without words, for the list of lessons: the zigzag of light in a clock that moves past */
    cover(g, w, h) {
      g.fillStyle = D.fade(g, 0, 0, 0, h, ['#050817', '#111a42', '#241c4a']); g.fillRect(0, 0, w, h); const a = h * .2, b = h * .8, X = i => w * (.1 + .2 * i), pts = [0, 1, 2, 3, 4].map(i => [X(i), i % 2 ? a : b]), bar = h * .05;
      g.save(); g.globalCompositeOperation = 'lighter'; pts.forEach(([x, y]) => D.glow(g, x, y, h * .22, [110, 200, 255], .28)); g.restore(); [0, 2, 4].forEach((i, k) => { g.globalAlpha = [.22, .42, 1][k]; [a - bar, b].forEach(y => D.box(g, X(i) - w * .075, y, w * .15, bar, bar / 3, D.fade(g, 0, y, 0, y + bar, ['#ffffff', '#93a5cf']))); [-1, 1].forEach(s => D.line(g, X(i) + s * w * .068, a, X(i) + s * w * .068, b, 'rgba(160,190,255,.55)', Math.max(1, h * .012))); }); g.globalAlpha = 1;
      U.neon(g, pts, '#ffe08a', Math.max(2.4, h * .028)); U.flash(g, ...pts[4], h * .036);
    }
  });

  /* ---------- what a fast crew would see ----------
     Direction and color of every star, worked out: cos a' = (cos a + b) / (1 + b cos a), and the frequency grows by gamma (1 + b cos a).
     The picture shows 82 degrees to the left and to the right of the direction of flight. */
  const STARS = (() => { const r = L.rng(2828), l = []; for (let i = 0; i < 700; i++) { const m = r(); l.push({ z: 2 * r() - 1, p: TAU * r(), T: 3400 + 7000 * r() * r(), m: .25 + .75 * m * m * m }); } return l; })();
  const HEAT = [[1500, 200, 40, 30], [3000, 255, 112, 60], [4300, 255, 190, 130], [5800, 255, 243, 228], [8000, 205, 222, 255], [13000, 150, 184, 255], [26000, 118, 142, 255]];
  U.heat = T => { const q = lim(T, HEAT[0][0], HEAT[6][0]); let i = 1; while (i < 6 && q > HEAT[i][0]) i++; const a = HEAT[i - 1], b = HEAT[i], u = (q - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * u)); };
  U.ahead = (g, cx, cy, R, b, small) => {
    STARS.forEach(s => { const c = (s.z + b) / (1 + b * s.z), a = Math.acos(lim(c, -1, 1)), k = gam(b) * (1 + b * s.z), rr = a / (82 * Math.PI / 180) * R; if (a > 1.75) return; const x = cx + Math.cos(s.p) * rr, y = cy + Math.sin(s.p) * rr, q = lim(Math.pow(k, 1.6), .16, 3), col = U.heat(s.T * k), size = (small ? .75 : 1) * (.7 + 1.5 * s.m) * lim(Math.pow(k, .3), .75, 1.5), al = lim((.3 + .7 * s.m) * q, .12, 1); if (s.m * q > .7) D.glow(g, x, y, size * 4.2, col, .4 * Math.min(1, al)); D.dot(g, x, y, size, 'rgba(' + col.join(',') + ',' + al + ')'); });
  };
  U.window = (g, w, h, t) => {
    const sm = w < 480, b = .46 * (1 - Math.cos(TAU * t / 30)), m = sm ? 9 : 16, fw = w - 2 * m, fh = h - 2 * m - (sm ? 20 : 30), r = sm ? 26 : 46, cx = w / 2, cy = m + fh * .5;
    g.save(); g.beginPath(); if (g.roundRect) g.roundRect(m, m, fw, fh, r); else g.rect(m, m, fw, fh); g.clip(); g.fillStyle = '#02030a'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; D.glow(g, cx, cy, h * .55, [70, 100, 220], .2 * b); U.ahead(g, cx, cy, w * .5, b, sm); g.restore();
    /* the frame of the window, and the display */
    D.box(g, m, m, fw, fh, r, null, '#0b0e1b', sm ? 12 : 18); D.box(g, m, m, fw, fh, r, null, D.fade(g, 0, m, 0, m + fh, ['#aeb9da', '#56618a', '#8f9bc2']), sm ? 5 : 8); D.box(g, m + (sm ? 3 : 5), m + (sm ? 3 : 5), fw - (sm ? 6 : 10), fh - (sm ? 6 : 10), r - 4, null, 'rgba(10,13,26,.9)', 1.6);
    const y = m + fh, bw = sm ? 118 : 172, bh = sm ? 36 : 50; U.poly(g, [[cx - bw * .62, y + bh * .56], [cx - bw * .5, y - bh * .5], [cx + bw * .5, y - bh * .5], [cx + bw * .62, y + bh * .56]], D.fade(g, 0, y - bh / 2, 0, y + bh / 2, ['#8c98bd', '#3b4568']), '#0b0e1b', 2); D.lcd(g, cx, y + 1, L.fix(b, 2) + ' c', { s: sm ? 16 : 22, w: sm ? 78 : 112 });
  };
})();
