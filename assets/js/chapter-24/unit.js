/* Chapter 24: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share: the family of waves with their names and colors, a strip with all wavelengths, a wave with its two fields, the field lines of a shaken charge, masts and rooms. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* The speed of light, epsilon_0 and mu_0 as the book rounds them. E and B are the colors of the electric and of the magnetic field in every picture. */
  const U = L.c24 = { C: 3.00e8, EPS: 8.85e-12, MU: 4e-7 * Math.PI, E: '#ffb765', B: '#93a4ff' };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* A random problem in which two typical mistakes never give the same number, and none gives the right one: it is drawn again until that is so. */
  U.fresh = make => (r, k) => { let q; for (let i = 0; i < 90; i++) { q = make(r, k); if (q.ans == null) break; const t = (q.traps || []).map(e => e[0]).filter(isFinite), far = (a, b, d) => Math.abs(a - b) > d * Math.min(Math.abs(a), Math.abs(b)); if (t.every((v, j) => far(v, q.ans, .035) && t.slice(j + 1).every(u => far(v, u, .026)))) break; } return q; };
  /* a number with only as many decimals as it needs: 98.5 or 1,010 */
  U.exact = x => { let d = 0; while (d < 5 && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; return L.fix(x, d); };

  /* ---------- lengths and frequencies in the units that people use for them ---------- */
  const LEN = [['km', 1e3], ['m', 1], ['cm', .01], ['mm', 1e-3], ['\u00b5m', 1e-6], ['nm', 0]];
  U.len = (m, n) => { const [u, k] = LEN.find(q => m >= q[1] * .9995); return L.num(m / (k || 1e-9), n || 3) + '\u00a0' + u; };
  U.hz = (f, n) => { const q = [['GHz', 1e9], ['MHz', 1e6], ['kHz', 1e3], ['Hz', 0]].find(p => f >= p[1] * .9995); return f >= .9995e12 ? L.sci(f, n || 3) + '\u00a0Hz' : L.num(f / (q[1] || 1), n || 3) + '\u00a0' + q[0]; };

  /* ---------- the family ---------- hi and lo: the longest and the shortest wave in meters (the borders are not sharp), c: color for words and lines, bg: color on the strip */
  U.FAM = [
    { k: 'radio', name: 'Radio waves', short: 'radio', hi: 1e5, lo: .3, c: '#86b6ff', bg: '#23406f' }, { k: 'micro', name: 'Microwaves', short: 'micro', hi: .3, lo: 1e-3, c: '#6fdcd2', bg: '#1d5460' },
    { k: 'ir', name: 'Infrared', short: 'infrared', hi: 1e-3, lo: 7.6e-7, c: '#ff917c', bg: '#6b2b29' }, { k: 'light', name: 'Visible light', short: 'light', hi: 7.6e-7, lo: 3.8e-7, c: '#ffffff', bg: '#ffffff' },
    { k: 'uv', name: 'Ultraviolet', short: 'UV', hi: 3.8e-7, lo: 1e-8, c: '#c3a2ff', bg: '#4a2f86' }, { k: 'x', name: 'X-rays', short: 'X-ray', hi: 1e-8, lo: 1e-11, c: '#a9c4d8', bg: '#33506a' }, { k: 'gamma', name: 'Gamma rays', short: 'gamma', hi: 1e-11, lo: 0, c: '#a8e0a0', bg: '#2f5a3c' }];
  U.kind = m => U.FAM.find(q => m > q.lo * (1 + 1e-9)) || U.FAM[6];
  /* the color in which a wave is drawn: its own color if eyes can see it, otherwise the color of its family */
  U.tone = m => { const q = U.kind(m); return q.k === 'light' ? 'rgb(' + L.rgb(m * 1e9).join(',') + ')' : q.c; };
  U.rgb = c => { if (c[0] !== '#') return c.match(/\d+/g).slice(0, 3).map(Number); const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  /* The whole family on one strip, long waves on the left. Every step of the same length makes the wave ten times shorter.
     o: from, to (powers of ten of the wavelength in m), names ('long', 'short' or nothing), s (size of the names). Gives back the place of a wavelength. */
  U.strip = (g, x, y, w, h, o) => {
    const X = m => x + w * (o.from - Math.log10(m)) / (o.from - o.to), top = 10 ** o.from, end = 10 ** o.to; g.save(); g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.min(6, h / 3)); else g.rect(x, y, w, h); g.clip();
    U.FAM.forEach(q => { const a = X(Math.min(q.hi, top)), b = X(Math.max(q.lo, end)); if (b <= a || q.k === 'light') return; g.fillStyle = D.fade(g, 0, y, 0, y + h, [D.shade(q.bg, .18), q.bg, D.shade(q.bg, -.35)]); g.fillRect(a, y, b - a + .6, h); });
    const a = X(7.6e-7), b = X(3.8e-7); for (let p = a; p < b; p += .5) { g.fillStyle = L.css(1e9 * 10 ** (o.from - (p - x) / w * (o.from - o.to))); g.fillRect(p, y, .9, h); } g.restore();
    if (o.names) U.FAM.forEach(q => { const l = X(Math.min(q.hi, top)), r = X(Math.max(q.lo, end)); if (r - l > 26) D.text(g, o.names === 'long' ? q.name.replace(' waves', '').replace(' rays', '') : q.short, (l + r) / 2, y + h / 2 + .5, { a: 'center', s: o.s || 13, b: 650, c: '#fff', max: r - l - 5 }); });
    return X;
  };

  /* ---------- small helpers for drawing ---------- */
  /* a word that must stay inside the picture: x is moved until it fits between 6 and w - 6. Gives back [left, right] */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = Math.max(6, Math.min(w - 6 - n, a === 'left' ? x : a === 'right' ? x - n : x - n / 2)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  /* a line that glows */
  U.neon = (g, pts, c, w, a) => { const k = g.globalAlpha * (a == null ? 1 : a); if (k <= .01) return; g.save(); g.globalAlpha = k * .15; D.path(g, pts, c, w * 4.6); g.globalAlpha = k * .28; D.path(g, pts, c, w * 2.3); g.globalAlpha = k; D.path(g, pts, c, w); g.restore(); };
  /* light that adds to what is there */
  U.shine = (g, x, y, r, c, a) => { if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r, c, a); g.restore(); };
  /* a closed shape through points */
  U.poly = (g, pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.stroke(); } };
  /* always the same "random" number from 0 to 1 for a whole number: for windows and grain that must not flicker */
  U.dust = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  /* The dark room of an experiment: a wall with soft light, and a table or a floor that begins at y. x: where the light falls */
  U.room = (g, w, h, y, x, c) => { g.fillStyle = D.fade(g, 0, 0, 0, y, ['#080a14', '#141829']); g.fillRect(0, 0, w, y); const R = Math.max(w * .5, 240), q = g.createRadialGradient(x, y * .45, 8, x, y * .45, R), k = c || '140,160,230'; [[0, .2], [.45, .07], [1, 0]].forEach(([u, a]) => q.addColorStop(u, 'rgba(' + k + ',' + a + ')')); g.fillStyle = q; g.fillRect(0, 0, w, y); g.fillStyle = D.fade(g, 0, y, 0, h, ['#2a3048', '#0b0d17']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#78819f', 1.2); };

  /* ---------- a wave with its two fields ----------
     In a simple perspective: it runs to the right, the electric field swings up and down, the magnetic field toward you (down and to the left on the screen) and away from you.
     Electric field up, magnetic field toward you, travel to the right: this belongs together, and both fields are strongest at the same places.
     o: x, y (where it begins), len, dip (how much its path sinks on the screen), lam (one wavelength in pixels), a and b (how far the two fields reach), ph (how far it has moved, in wavelengths), n (arrows in one wavelength), turn (degrees by which the wave is turned around its path), only ('E' or 'B') */
  U.SLANT = [-.6, .52];
  /* where a step of y upward and z toward you leads on the screen */
  U.dir = (y, z) => [U.SLANT[0] * z, U.SLANT[1] * z - y];
  U.wave = (g, o) => {
    const N = Math.max(30, Math.round(o.len / 4)), q = (o.turn || 0) * Math.PI / 180, e = U.dir(Math.cos(q), Math.sin(q)), m = U.dir(-Math.sin(q), Math.cos(q)), S = u => Math.sin(TAU * (u / o.lam - (o.ph || 0))) * Math.min(1, u / (o.lam * .22), (o.len - u) / (o.lam * .22)), at = u => [o.x + u, o.y + u * (o.dip || 0)], P = (d, k) => u => { const p = at(u), s = S(u) * k; return [p[0] + d[0] * s, p[1] + d[1] * s]; };
    const all = Array.from({ length: N + 1 }, (_, i) => o.len * i / N), n = o.n || 12, gap = o.lam / n, off = (((o.ph || 0) * o.lam) % gap + gap) % gap;
    const part = (f, c, w) => { U.poly(g, all.map(f).concat([at(o.len), at(0)]), 'rgba(' + U.rgb(c).join(',') + ',.1)'); for (let u = off; u < o.len; u += gap) { const a = at(u), b = f(u); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 5) D.arrow(g, a[0], a[1], b[0], b[1], c, w); } U.neon(g, all.map(f), c, w + .7, 1); };
    if (o.only !== 'E') part(P(m, o.b), U.B, 1.5); D.line(g, ...at(-6), ...at(o.len + 4), 'rgba(225,230,250,.55)', 1.2); if (o.only !== 'B') part(P(e, o.a), U.E, 1.5);
  };

  /* ---------- the field lines of a charge that moves up and down ----------
     Worked out exactly. Every point of a line left the charge at an earlier moment and has flown on at the speed of light ever since, always in the direction that it had for the charge.
     Seen from outside this direction is turned a little by the motion of the charge. So the lines of a charge at rest, or in steady motion, are straight. Every change of its motion makes a bend, and the bend runs outward.
     o: x, y (the middle of its path), c (speed of light in pixels per second), past (what the charge did: [height, velocity, change of velocity], from now into the past, one entry every dt seconds), k (pixels for one unit of height),
     hard (a change of velocity that shines at half strength), step (take every second, third ... entry), n (number of lines), far (how long they are), w (thickness), ink (color as 'r,g,b') */
  U.lines = (g, o) => {
    const ink = o.ink || '255,183,101', w = o.w || 1.5, STOPS = 44; g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
    for (let k = 0; k < o.n; k++) {
      const th = TAU * k / o.n, nx = Math.cos(th), ny = Math.sin(th), p = [], glow = []; let s = 0, any = false;
      for (let i = 0; i < o.past.length && s <= o.far; i += o.step) { s = o.c * i * o.dt; const [h, v, a] = o.past[i], b = lim(v * o.k / o.c, -.9, .9), d = 1 + b * ny, z = Math.tanh(Math.abs(a) / o.hard * .55) * Math.abs(nx); p.push([o.x + s * nx * Math.sqrt(1 - b * b) / d, o.y - h * o.k - s * (ny + b) / d]); glow.push(z); if (z > .03) any = true; }
      g.globalCompositeOperation = 'source-over'; D.path(g, p, 'rgba(' + ink + ',' + (k ? .36 : .8) + ')', k ? w : w * 1.7); if (!any) continue;
      /* the bent parts shine. The brightness changes along the line, so one gradient in its direction is enough for the whole line. */
      const flow = (c, m) => { const q = g.createLinearGradient(o.x, o.y, o.x + nx * s, o.y - ny * s); for (let j = 0; j <= STOPS; j++) q.addColorStop(j / STOPS, 'rgba(' + c + ',' + (m * glow[Math.min(glow.length - 1, Math.round(j / STOPS * (glow.length - 1)))]).toFixed(3) + ')'); return q; }, W = k ? w : w * 1.8;
      g.globalCompositeOperation = 'lighter'; [[ink, .15, 7], [ink, .3, 3.2], ['255,236,205', .95, 1.25]].forEach(([c, m, z]) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.strokeStyle = flow(c, m); g.lineWidth = W * z; g.stroke(); });
    } g.restore();
  };

  /* ---------- an open hand ---------- (x, y) is the middle of the wrist, s the length of the hand. Each finger: where it begins and where it ends. */
  const FINGER = [[-.21, -.5, -.294, -.7], [-.091, -.56, -.14, -.93], [0, -.58, 0, -1], [.091, -.56, .126, -.94], [.14, -.3, .315, -.62]];
  U.limb = (g, pts, w, c) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.restore(); };
  U.hand = (g, x, y, s, c) => { FINGER.forEach(([a, b, e, f]) => U.limb(g, [[x + a * s, y + b * s], [x + e * s, y + (f + .05) * s]], s * .115, c)); D.box(g, x - s * .215, y - s * .6, s * .43, s * .46, s * .13, c); D.box(g, x - s * .14, y - s * .2, s * .28, s * .2, s * .03, c); };
  U.bones = (g, x, y, s, c) => {
    const bone = (a, b, w) => { U.limb(g, [a, b], w, c); [a, b].forEach(p => D.dot(g, p[0], p[1], w * .66, c)); };
    FINGER.forEach(([a, b, e, f], i) => { const A = [x + a * s, y + b * s], E = [x + e * s, y + (f + .03) * s], at = u => [A[0] + (E[0] - A[0]) * u, A[1] + (E[1] - A[1]) * u], w = s * .036; bone([x + (i - 2) * s * .042, y - s * .24], [A[0] * .94 + x * .06, A[1] + s * .035], w); (i === 4 ? [[.06, .5], [.62, .96]] : [[.05, .42], [.5, .7], [.78, .97]]).forEach(([u, v]) => bone(at(u), at(v), w * .92)); });
    [[-.075, -.19], [-.025, -.2], [.03, -.195], [.08, -.185], [-.05, -.145], [.005, -.15], [.055, -.14]].forEach(([a, b]) => D.dot(g, x + a * s, y + b * s, s * .027, c)); U.limb(g, [[x - s * .06, y - s * .09], [x - s * .062, y - s * .01]], s * .05, c); U.limb(g, [[x + s * .045, y - s * .09], [x + s * .05, y - s * .01]], s * .066, c);
  };

  /* ---------- masts, hills ---------- */
  /* A mast of steel bars. (x, y) is the middle of its foot, h its height, on = how brightly its tip glows. o: c, wide (width of the foot as a part of h), n (number of fields) */
  U.mast = (g, x, y, h, on, o) => {
    o = o || {}; const b = h * (o.wide || .15), n = o.n || 7, c = o.c || '#aeb8da', lw = Math.max(1, h * .011), W = u => b / 2 * (1 - .9 * u), Y = u => y - h * .86 * u, P = i => 1 - (1 - i / n) ** 1.25;
    for (let i = 0; i < n; i++) { const u = P(i), v = P(i + 1); D.line(g, x - W(u), Y(u), x + W(v), Y(v), D.shade(c.length === 7 ? c : '#aeb8da', -.35), lw * .7); D.line(g, x + W(u), Y(u), x - W(v), Y(v), D.shade(c.length === 7 ? c : '#aeb8da', -.35), lw * .7); D.line(g, x - W(v), Y(v), x + W(v), Y(v), c, lw * .8); }
    D.line(g, x - W(0), y, x - W(1), Y(1), c, lw * 1.3); D.line(g, x + W(0), y, x + W(1), Y(1), c, lw * 1.3); D.line(g, x, Y(1), x, y - h, '#e8ecfb', lw * 1.5); if (on > 0) { U.shine(g, x, y - h, h * .16, [255, 120, 100], on); D.dot(g, x, y - h, Math.max(1.6, h * .014), '#ff8f7f'); }
  };
  /* a hill line: height at x from a few waves. key makes each hill different. */
  U.hill = (g, w, h, base, high, key, c) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) { const u = x / w * 6; g.lineTo(x, base - high * (.5 + .28 * Math.sin(u * 1.1 + key) + .16 * Math.sin(u * 2.3 + key * 2.1) + .06 * Math.sin(u * 5.1 + key))); } g.lineTo(w + 8, h); g.closePath(); g.fillStyle = c; g.fill(); return x => { const u = x / w * 6; return base - high * (.5 + .28 * Math.sin(u * 1.1 + key) + .16 * Math.sin(u * 2.3 + key * 2.1) + .06 * Math.sin(u * 5.1 + key)); }; };

  L.unit({
    id: 'chapter-24', c: 24, title: 'Electromagnetic Waves',
    lead: 'How does a song get into your car, why does an oven stay cold while the soup gets hot, and why do bones show up in an X-ray picture? In six stops you shake a charge, build antennas, measure the speed of light in a kitchen and hold things in the way of all kinds of rays. At the end you stop a rover on Mars before it hits a rock.',
    groups: [
      { title: 'Making a wave', ids: ['wiggle', 'radio', 'family'] },
      { title: 'Using a wave', ids: ['oven', 'through', 'strong', 'finale'] }
    ],
    formulas: [
      { title: 'Every electromagnetic wave', rows: [
        ['*c* = *f\u03bb*', 'Speed of light = frequency times wavelength. So *\u03bb* = *c*/*f* and *f* = *c*/*\u03bb*.'],
        ['*d* = *ct*', 'Distance that a wave covers in the time *t*. So *t* = *d*/*c*. For an echo, *d* is the path there and back.'],
        ['*c* = ' + F('1', '\u221a(*\u03b5*_{0}*\u03bc*_{0})'), 'Maxwell\u2019s result: the speed follows from the constants of electricity and magnetism.'],
        [F('*E*', '*B*') + ' = *c*', 'Electric field divided by magnetic field, at the same place and time.']] },
      { title: 'Antennas and ovens', rows: [
        ['*L* = ' + F('*\u03bb*', '4'), 'Length of the best rod that stands on metal or on the ground.'],
        ['distance between hot spots = ' + F('*\u03bb*', '2'), 'In a standing wave, for example in a microwave oven.'],
        ['*Q* = *mc*_{w}\u0394*T*', 'Energy that warms a mass *m* of water by \u0394*T*. *c*_{w} = 4,186 J/(kg\u00b7\u00b0C) is the specific heat of water, not the speed of light.'],
        ['*Q* = *Pt*', 'Energy = power times time. So *t* = *Q*/*P*.']] },
      { title: 'What gets through', rows: [
        ['*T* = *T*_{1} \u00d7 *T*_{2}', 'Part that gets through two sheets, as numbers between 0 and 1.'],
        ['part that gets through = ' + F('1', 'SPF'), 'Sunscreen and UV\u2011B.']] },
      { title: 'How strong a wave is', rows: [
        ['*I* = ' + F('*P*', '*A*'), 'Intensity = power divided by area, in W/m^{2}. So *P* = *IA*.'],
        ['*I* = ' + F('*P*', '4\u03c0*r*^{2}'), 'At the distance *r* from something that sends evenly in all directions. Twice as far means a quarter.'],
        ['*I* = \u00bd*c\u03b5*_{0}*E*_{0}^{2}', '*E*_{0} is the largest value of the electric field. Twice the field means four times the intensity.']] },
      { title: 'The family', rows: [
        ['radio waves', 'longer than 30 cm'], ['microwaves', '30 cm to 1 mm'], ['infrared', '1 mm to 760 nm'], ['visible light', '760 nm (red) to 380 nm (violet)'], ['ultraviolet', '380 nm to 10 nm'], ['X-rays', '10 nm to 0.01 nm'], ['gamma rays', 'shorter than 0.01 nm']] },
      { title: 'Numbers', rows: [
        ['*c*', '3.00 \u00d7 10^{8} m/s, or 300 km in a millisecond'], ['*\u03b5*_{0}, *\u03bc*_{0}', '8.85 \u00d7 10^{\u221212} F/m, 4\u03c0 \u00d7 10^{\u22127} T\u00b7m/A'],
        ['kHz, MHz, GHz', '10^{3} Hz, 10^{6} Hz, 10^{9} Hz'], ['cm, mm, \u00b5m, nm', '10^{\u22122} m, 10^{\u22123} m, 10^{\u22126} m, 10^{\u22129} m'], ['ms, \u00b5s, ns', '10^{\u22123} s, 10^{\u22126} s, 10^{\u22129} s'], ['sunlight on a clear day', 'about 1,000 W/m^{2}']] }
    ],

    /* What the student measured and reached, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, say = (title, text) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), el('p', { html: L.mk(text) })));
      const oven = kept('oven', 'lab1'), lamp = kept('strong', 'lab1'), mast = kept('radio', 'lab2'), mars = kept('finale', 'lab1');
      if (U.ovenBook) { U.ovenBook.open = !!(oven.t || {}).c; L.notebookReport(host, U.ovenBook, oven.pts, 'My speed of light from three ovens'); }
      if (U.lightBook) { U.lightBook.sq = true; L.notebookReport(host, U.lightBook, lamp.pts, 'My lamp'); if (lamp.pts && lamp.pts.length && (lamp.t || {}).power) say('The power of my lamp', 'From the intensity I worked out that my lamp sends out <b>' + lamp.P + ' W</b> of light in all directions together.'); }
      if ((mast.t || {}).own) say('My antenna', 'My station sends at ' + L.fix(mast.f, 1) + ' MHz. Its waves are ' + L.num(300 / mast.f) + ' m long, so the best rod has a length of <b>' + L.num(75 / mast.f) + ' m</b>.');
      if ((mars.t || {}).time) say('My rover on Mars', 'On my day Mars was ' + mars.D + ' million km away. A signal needed <b>' + L.fix(mars.D / 18, 1) + ' minutes</b> for one way.' + (mars.stop ? ' I sent STOP when I saw the rock ' + L.fix(mars.stop, 1) + ' m ahead, and the rover stopped just in front of it.' : ''));
    },

    /* The front page: at night a mast sends out rings of light in all the colors of the spectrum. Far away stands a small rod. It lights up whenever a ring gets there. */
    hero(host) {
      L.scene(host, {
        at: 6.4, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A radio mast on a hill at night. Rings of light in many colors run outward from its tip. Far away, on another hill, a small rod lights up whenever a ring reaches it.',
        draw(g, w, h, t) { U.night(g, w, h, t); }
      });
    },
    /* a picture without words, for the list of lessons: rings of light around a mast */
    cover(g, w, h) {
      g.fillStyle = D.fade(g, 0, 0, 0, h, ['#050818', '#0f1738', '#1b1c44']); g.fillRect(0, 0, w, h); const x = w * .5, y = h * .43, R = h * .93; g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, h * .6, [120, 150, 255], .35);
      [672, 615, 578, 522, 472, 424].forEach((nm, i) => { const r = R * (.9 - i * .143); g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = L.css(nm, .22); g.lineWidth = h * .075; g.stroke(); g.strokeStyle = L.css(nm, .95); g.lineWidth = Math.max(2, h * .02); g.stroke(); }); g.restore();
      g.fillStyle = D.fade(g, 0, h * .84, 0, h, ['#141a38', '#070a18']); g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .93); g.quadraticCurveTo(w * .5, h * .8, w, h * .93); g.lineTo(w, h); g.fill(); U.mast(g, x, h * .885, h * .885 - y, 1, { wide: .3, c: '#f2f5ff', n: 5 }); D.dot(g, x, y, h * .03, '#fff');
    }
  });

  U.night = (g, w, h, t) => {
    const sm = w < 480; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#04060f', '#0b1230', '#1a1c46', '#0a0e20']); g.fillRect(0, 0, w, h); D.stars(g, w, h * .7, sm ? 60 : 130, 'hero24');
    const mx = w * .23, my = h * .3, fx = w * .87, R = Math.hypot(w * .86, h), v = R / 7.5, gap = v * .62; g.save(); g.globalCompositeOperation = 'lighter'; const n = Math.floor(R / gap), off = (t * v) % gap, first = Math.floor(t * v / gap);
    for (let i = 0; i <= n; i++) { const r = off + i * gap, k = first - i, a = Math.min(1, r / 40) * (1 - r / R) ** .8; if (a <= 0) continue; const nm = 680 - ((((k * 5) % 14) + 14) % 14) * 20; g.beginPath(); g.arc(mx, my, r, 0, TAU); g.strokeStyle = L.css(nm, .16 * a); g.lineWidth = sm ? 11 : 17; g.stroke(); g.strokeStyle = L.css(nm, .3 * a); g.lineWidth = sm ? 5 : 8; g.stroke(); g.strokeStyle = L.css(nm, .85 * a); g.lineWidth = sm ? 1.8 : 2.6; g.stroke(); } g.restore();
    U.hill(g, w, h, h * .8, h * .2, 2.4, '#0d1330'); const H = U.hill(g, w, h, h * .93, h * .24, .6, '#080c1f'); const y0 = H(mx) + 3; U.mast(g, mx, y0, y0 - my, .5 + .5 * Math.sin(t * TAU / (gap / v)) ** 2, { wide: .2 });
    /* the rod far away: how close is the nearest ring? */
    const y1 = H(fx) + 2, len = h * (sm ? .15 : .14), ty = y1 - len, d = Math.hypot(fx - mx, ty + len * .4 - my), near = (((d - off) % gap) + gap) % gap, hit = Math.exp(-((Math.min(near, gap - near) / (gap * .16)) ** 2)); g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, fx, ty + len * .35, h * .16, [255, 225, 160], .25 + .7 * hit); g.restore();
    D.box(g, fx - len * .3, y1 - len * .34, len * .6, len * .36, 2, '#1d2448'); g.fillStyle = 'rgba(255,214,140,' + (.35 + .6 * hit) + ')'; g.fillRect(fx - len * .2, y1 - len * .25, len * .15, len * .14); g.fillRect(fx + len * .05, y1 - len * .25, len * .15, len * .14); U.poly(g, [[fx - len * .38, y1 - len * .32], [fx, y1 - len * .56], [fx + len * .38, y1 - len * .32]], '#2a3260'); U.neon(g, [[fx + len * .16, y1 - len * .44], [fx + len * .16, ty - len * .1]], '#fff3d6', sm ? 2 : 2.6, .35 + .65 * hit);
    /* on a wide screen the picture melts into the page */
    if (!sm) { g.save(); g.globalCompositeOperation = 'destination-out'; const c = ['#000', 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)']; g.fillStyle = D.fade(g, 0, 0, w * .12, 0, c); g.fillRect(0, 0, w * .12, h); g.fillStyle = D.fade(g, w, 0, w * .9, 0, c); g.fillRect(w * .9, 0, w * .1, h); g.fillStyle = D.fade(g, 0, h, 0, h * .9, c); g.fillRect(0, h * .9, w, h * .1); g.fillStyle = D.fade(g, 0, 0, 0, h * .08, c); g.fillRect(0, 0, w, h * .08); g.restore(); }
  };
})();
