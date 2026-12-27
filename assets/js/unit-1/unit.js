/* Unit 1: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, el = L.el;

  /* what the stops of this unit share */
  const U = L.u1 = { G: 9.80 };
  /* Time for one swing, there and back. The second factor is the small extra time of a wide swing. */
  U.period = (len, deg) => { const a = (deg || 0) * Math.PI / 180; return 2 * Math.PI * Math.sqrt(len / U.G) * (1 + a * a / 16 + 11 * a ** 4 / 3072); };
  /* numbers with a comma from 1,000 on, as in the text of the lessons */
  U.comma = s => s.replace(/^(\D?)(\d)(\d{3})(?=\D|$)/, '$1$2,$3'); U.fix = (x, d) => U.comma(L.fix(x, d || 0)); U.num = (x, n) => U.comma(L.num(x, n));
  /* at most n digits and no empty zeros at the end: 0.019, 3.6 x 10^-6, 2,700. Between 0.001 and a million without a power of ten */
  U.neat = (x, n) => { n = n || 3; if (!x) return '0'; const r = +x.toPrecision(n), e = Math.floor(Math.log10(Math.abs(r)) + 1e-9), short = (v, d) => { const t = L.fix(v, Math.max(0, d)); return t.includes('.') ? t.replace(/\.?0+$/, '') : t; }; return e < -3 || e > 5 ? short(r / 10 ** e, n - 1) + '\u00a0\u00d7\u00a010^{' + String(e).replace('-', '\u2212') + '}' : U.comma(short(r, n - 1 - e)); };
  /* a ball lit from the upper left */
  U.ball = (g, x, y, r, c) => { c = c || '#9aa3c4'; const f = g.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r); f.addColorStop(0, '#fff'); f.addColorStop(.22, D.shade(c, .55)); f.addColorStop(.62, c); f.addColorStop(1, D.shade(c, -.72)); D.dot(g, x, y, r, f); };
  /* The Earth seen from space. Coarse outlines of the land as [longitude, latitude, ...], turned so that (lon, lat) is in the middle.
     o: lon, lat, cloud (0: none), sun (see below) */
  const LAND = [
    [-17, 15, -16, 22, -10, 30, -6, 36, 3, 37, 11, 37, 11, 33, 20, 31, 32, 31, 34, 27, 37, 21, 43, 12, 51, 12, 46, 2, 40, -4, 40, -15, 35, -20, 35, -24, 32, -28, 27, -34, 18, -34, 14, -22, 12, -14, 13, -6, 9, -1, 9, 4, 4, 6, -8, 5, -13, 9],
    [-9, 37, -9, 43, -1, 44, -2, 48, 4, 52, 8, 54, 10, 57, 14, 54, 21, 55, 23, 59, 30, 60, 22, 61, 25, 65, 20, 63, 17, 60, 16, 56, 12, 56, 6, 58, 5, 61, 14, 68, 25, 71, 40, 67, 44, 68, 60, 69, 70, 73, 90, 75, 105, 77, 130, 72, 160, 70, 180, 68, 178, 63, 163, 58, 157, 51, 155, 58, 142, 59, 136, 54, 141, 48, 131, 43, 128, 39, 129, 35, 126, 34, 125, 39, 119, 38, 122, 31, 118, 24, 108, 21, 109, 12, 105, 9, 101, 13, 103, 2, 98, 8, 97, 17, 91, 22, 87, 21, 80, 15, 77, 8, 73, 17, 70, 22, 62, 25, 57, 27, 50, 30, 48, 30, 52, 24, 59, 22, 55, 17, 45, 13, 42, 17, 35, 28, 35, 36, 27, 37, 27, 41, 41, 41, 38, 46, 31, 46, 28, 42, 23, 40, 23, 37, 20, 41, 14, 45, 18, 40, 16, 38, 12, 42, 9, 44, 3, 43, 0, 39, -5, 36],
    [-168, 66, -157, 71, -130, 70, -110, 68, -95, 72, -84, 70, -90, 63, -94, 59, -85, 55, -80, 52, -78, 60, -70, 62, -64, 59, -56, 52, -66, 50, -61, 46, -70, 43, -75, 38, -81, 31, -80, 26, -83, 29, -90, 30, -97, 27, -96, 19, -88, 21, -88, 16, -83, 14, -82, 9, -78, 8, -85, 11, -95, 16, -105, 20, -112, 30, -110, 24, -117, 33, -124, 40, -124, 48, -135, 58, -150, 60, -163, 55, -158, 59, -165, 62],
    [-78, 8, -72, 12, -60, 10, -50, 1, -35, -6, -39, -17, -48, -27, -57, -36, -65, -42, -68, -54, -74, -50, -72, -35, -70, -20, -76, -13, -81, -5, -79, 2], [114, -22, 115, -34, 124, -33, 132, -32, 138, -35, 147, -38, 153, -30, 146, -19, 142, -11, 140, -17, 136, -12, 130, -12, 122, -18],
    [-45, 60, -55, 68, -68, 76, -45, 83, -20, 80, -22, 70, -38, 65], [-90, 76, -70, 83, -62, 82, -78, 73, -62, 66, -80, 65, -88, 71], [44, -16, 50, -15, 47, -25, 44, -24], [-5, 50, 1, 51, -2, 56, -4, 58, -6, 56, -3, 54], [131, 32, 139, 35, 141, 45, 144, 43, 141, 38, 136, 34], [109, 1, 117, 6, 118, 1, 115, -4, 110, -3], [95, 5, 104, -2, 106, -6, 101, -2], [131, -1, 141, -3, 150, -9, 143, -8, 138, -8], [173, -35, 178, -38, 174, -42, 167, -46, 171, -42], [-85, 22, -75, 20, -80, 23]];
  /* [longitude, latitude, half width, half height, color]: deserts, forests and ice, drawn softly and only on land */
  const PATCH = [[0, 24, 20, 8, '226,194,126'], [22, 24, 15, 8, '226,194,126'], [46, 23, 13, 9, '226,190,124'], [60, 32, 9, 6, '206,180,124'], [80, 41, 12, 5, '208,186,134'], [103, 42, 14, 5, '214,190,136'], [132, -25, 16, 8, '214,154,98'], [-111, 36, 9, 8, '206,172,112'], [20, -24, 8, 7, '208,172,112'], [-68, -34, 5, 12, '196,170,118'], [-62, -4, 14, 9, '34,92,46'], [20, 0, 13, 6, '36,96,48'], [105, 60, 45, 8, '62,104,68'], [-100, 57, 26, 7, '62,104,68'], [-42, 73, 17, 11, '246,250,255'], [-42, 71, 14, 9, '246,250,255']];
  const CLOUDS = [[-32, 47, 34], [8, 6, 30], [-14, -10, 30], [34, -44, 40], [-46, -40, 34], [58, 44, 26], [78, -14, 34], [-76, 34, 30], [-98, 4, 32], [118, 30, 30], [140, -46, 40], [-140, 44, 38], [-124, -30, 36], [165, 14, 32], [20, 58, 26], [-20, 14, 22]];
  const CITIES = [-74, 40.7, -87.6, 41.9, -118.2, 34, -80.2, 25.8, -95.4, 29.8, -99.1, 19.4, -74.1, 4.7, -77, -12, -70.7, -33.4, -79.4, 43.7, -105, 39.7, -84.4, 33.7, -96.8, 32.8, -66.9, 10.5, -78.5, -.2, -103.3, 20.7, -122.4, 37.8, -122.3, 47.6, -82.4, 23.1, -75.6, 6.2, -77, 38.9, -112, 33.5, -93.3, 45, -90.2, 38.6, -79.9, -2.2, -89.6, 21, -84, 9.9, -68.1, -16.5, -64.2, -31.4, -83, 42.3, -114, 51];
  U.globe = (x, y, r, o) => { const l0 = (o.lon || 0) * Math.PI / 180, p0 = (o.lat || 0) * Math.PI / 180, c0 = Math.cos(p0), s0 = Math.sin(p0); return (lon, lat) => { const l = lon * Math.PI / 180 - l0, p = lat * Math.PI / 180, c = Math.cos(p), a = c * Math.sin(l), b = c0 * Math.sin(p) - s0 * c * Math.cos(l), z = s0 * Math.sin(p) + c0 * c * Math.cos(l), k = z < 0 ? 1 / Math.max(.001, Math.hypot(a, b)) : 1; return [x + r * a * k, y - r * b * k, z]; }; };
  U.earth = (g, x, y, r, o) => {
    o = o || {}; const at = U.globe(x, y, r, o), TAU = Math.PI * 2; D.glow(g, x, y, r * 1.32, [90, 165, 255], .55); D.dot(g, x, y, r, '#1b5cb0'); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    if (r > 6) {
      const land = new Path2D(); LAND.forEach(q => { const f = new Path2D(); let seen = false; for (let i = 0; i < q.length; i += 2) { const j = (i + 2) % q.length; for (let k = 0; k < 3; k++) { const u = k / 3, p = at(q[i] + (q[j] - q[i]) * u, q[i + 1] + (q[j + 1] - q[i + 1]) * u); if (p[2] > 0) seen = true; i || k ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1]); } } f.closePath(); if (seen) land.addPath(f); });
      g.lineJoin = 'round'; g.strokeStyle = 'rgba(120,200,235,.28)'; g.lineWidth = r * .035; g.stroke(land); g.fillStyle = '#6b9a57'; g.fill(land); g.save(); g.clip(land);
      PATCH.forEach(([a, b, da, db, c]) => { if (at(a, b)[2] < -.1) return; [1.25, 1.1, .95, .8, .62, .44].forEach(k => { g.beginPath(); for (let i = 0; i < 26; i++) { const t = i * TAU / 26, p = at(a + da * k * Math.cos(t), b + db * k * Math.sin(t)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.fillStyle = 'rgba(' + c + ',.24)'; g.fill(); }); }); g.restore();
      [[1, 79], [-1, 71]].forEach(([pole, edge]) => { for (let k = 0; k < 3; k++) { g.beginPath(); let any = false; for (let i = 0; i < 60; i++) { const p = at(i * 6, pole * (edge + k * 2 + 1.6 * Math.sin(i * .42) + Math.sin(i * 1.05))); if (p[2] > 0) any = true; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } if (any) { g.fillStyle = 'rgba(244,249,255,.5)'; g.fill(); } } });
      if (o.cloud !== 0) CLOUDS.forEach(([a, b, wide], n) => { for (let i = 0; i < 9; i++) { const u = i / 8 - .5, lat = b + 4 * Math.sin(i * 1.1 + n) + wide * .12 * u, p = at(a + wide * u, lat), q = at(a + wide * u + 1, lat + .2); if (p[2] < .06) continue; const size = r * .075 * (1 - 1.5 * u * u) * (.7 + .5 * Math.abs(Math.sin(i * 2.3 + n * 1.7))); g.beginPath(); g.ellipse(p[0], p[1], size * Math.max(.25, p[2]) * 1.7, size * .5, Math.atan2(q[1] - p[1], q[0] - p[0]), 0, TAU); g.fillStyle = 'rgba(255,255,255,.26)'; g.fill(); } });
    }
    /* light and shadow. o.sun: the direction the light comes from, in radians. o.half: seen from the side, so that one half is night, with the lights of the cities */
    const a = o.sun == null ? -2.3 : o.sun; if (o.half) {
      const c = Math.cos(a), s = Math.sin(a), n = g.createLinearGradient(x - c * r, y - s * r, x + c * r, y + s * r); [[0, '2,4,16,.93'], [.45, '2,4,16,.9'], [.53, '3,8,28,.66'], [.66, '3,9,30,.28'], [.84, '3,9,30,.05'], [1, '3,9,30,0']].forEach(q => n.addColorStop(q[0], 'rgba(' + q[1] + ')')); g.fillStyle = n; g.fillRect(x - r * 1.1, y - r * 1.1, 2.2 * r, 2.2 * r); D.glow(g, x + c * r * .9, y + s * r * .9, r * .8, [255, 250, 225], .3);
      for (let i = 0; i < CITIES.length; i += 2) { const q = at(CITIES[i], CITIES[i + 1]), side = ((q[0] - x) * c + (q[1] - y) * s) / r; if (q[2] < .05 || side > -.02) continue; D.glow(g, q[0], q[1], Math.max(2, r * .035), [255, 190, 90], .5); D.dot(g, q[0], q[1], Math.max(.6, r * .0075), '#ffe0a0'); }
      g.restore(); D.ring(g, x, y, r, 'rgba(150,200,255,.35)', Math.max(.8, r * .01)); return;
    }
    const f = g.createRadialGradient(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .06, x, y, r * 1.02); f.addColorStop(0, 'rgba(255,255,255,.3)'); f.addColorStop(.36, 'rgba(255,255,255,.03)'); f.addColorStop(.66, 'rgba(3,9,30,.2)'); f.addColorStop(1, 'rgba(2,5,20,.84)'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore(); D.ring(g, x, y, r, 'rgba(150,200,255,.5)', Math.max(.8, r * .01));
  };
  /* Things made of steel, and a measuring tape or a ruler: the zero is at x, and k is the length of 1 mm. The marks start at the upper edge, with o.up at the lower one. o.big: seen through a magnifying glass */
  U.STEEL = ['#eef1f8', '#aab2c6', '#5c647c', '#8f98b0', '#3a4056']; U.steel = (g, x, y, w, h, c) => D.box(g, x, y, w, h, 1.5, D.fade(g, 0, y, 0, y + h, c || U.STEEL));
  U.band = (g, x, y, k, kind, h, s, from, to, o) => {
    o = o || {}; const tape = kind === 'tape', mark = o.big ? [.36, .28, .19] : [tape ? .52 : .46, .32, .2], a = o.up ? y + h : y, d = o.up ? -h : h; D.box(g, x + from * k, y, (to - from) * k, h, 2, D.fade(g, 0, y, 0, y + h, tape ? ['#ffdc6a', '#eab52c', '#a87a10'] : ['#f0e4c4', '#d8c498', '#a98f5e']));
    for (let q = Math.ceil(from); q <= to; q++) { const ten = q % 10 === 0; if (tape && !ten) continue; D.line(g, x + q * k, a, x + q * k, a + d * mark[ten ? 0 : q % 5 ? 2 : 1], '#191308', ten ? Math.max(1.3, k * .13) : Math.max(.7, k * .07)); if (ten && q && x + q * k < x + to * k - 4) D.text(g, String(q / 10), x + q * k, a + d * (o.big ? .63 : .76), { a: 'center', s, b: 700, c: '#191308' }); }
  };
  /* A small picture for an answer. It is drawn once in a fixed size and scaled by the page, so it also works where three of them share the width of a phone. */
  U.pic = (w, h, draw, label) => () => { const cv = el('canvas', { role: 'img', 'aria-label': label, width: w * 2, height: h * 2 }), g = cv.getContext('2d'); g.scale(2, 2); g.fillStyle = '#04060b'; g.fillRect(0, 0, w, h); draw(g, w, h); return el('span', { class: 'q-pic' }, cv); };
  /* A moving picture inside the text, with a button that stops it. o: as in L.scene, and cap for the line below it */
  U.film = (host, o) => { const box = el('div', { class: 'hero-pic' }), fig = el('figure', { class: 'fig dark' }, box, o.cap ? el('figcaption', { html: L.mk(o.cap) }) : null); host.append(fig); L.scene(box, o); L.pauseButton(box); if (o.pauseLeft && box.lastChild.style) Object.assign(box.lastChild.style, { left: '8px', right: 'auto' }); };

  /* A row of 15 pendulums. The longest makes 24 swings in a minute, each next one makes one more, and that alone sets the lengths.
     They swing toward you and away from you, seen from a little above. The spots of light on the floor show the pattern once more. */
  const N = 15, FIRST = 24, LEN = [...Array(N)].map((_, i) => U.G * (60 / (FIRST + i) / (2 * Math.PI)) ** 2);
  U.wave = (g, w, h, t, o) => {
    o = o || {}; const up = o.top || h * .075, s = (h * (o.fill || .93) - up) / 1.84, cos = .866, sin = .5, dx = w * .8 / (N - 1), x0 = w * .1, r = Math.max(3.5, Math.min(13, dx * .34)), hue = i => L.rgb(655 - i * 222 / (N - 1));
    const at = LEN.map((l, i) => { const a = .4 * Math.cos(2 * Math.PI * (FIRST + i) * t / 60), z = l * Math.sin(a), k = 1 / (1 - z * .16); return { x: x0 + i * dx, y: up + (l * Math.cos(a) * cos + z * sin) * s, fy: up + (1.72 * cos + z * sin) * s, z, k, c: hue(i) }; });
    g.globalCompositeOperation = 'lighter'; at.forEach(p => { g.save(); g.translate(p.x, p.fy); g.scale(1, .42); D.glow(g, 0, 0, r * 3.1, p.c, .5); g.restore(); }); g.globalCompositeOperation = 'source-over';
    at.forEach(p => D.line(g, p.x, up, p.x, p.y, 'rgba(206,212,235,.42)', 1)); D.box(g, x0 - dx * .55, up - 7, dx * (N + .1), 8, 2, D.fade(g, 0, up - 7, 0, up + 1, ['#5a5f77', '#c4c9da', '#3f4358']));
    at.slice().sort((a, b) => a.z - b.z).forEach(p => { g.globalCompositeOperation = 'lighter'; D.glow(g, p.x, p.y, r * 2.7 * p.k, p.c, .42); g.globalCompositeOperation = 'source-over'; U.ball(g, p.x, p.y, r * p.k, '#' + p.c.map(v => Math.round(v * .86 + 26).toString(16).padStart(2, '0')).join('')); });
  };

  L.unit({
    id: 'unit-1', n: 1, title: 'Physics, Units and Measurement',
    lead: 'How do you ask nature a question, and how far can you trust the answer? In six short stops you time a pendulum, zoom from atoms to galaxies, and find out which digits of a number mean something. At the end you measure the whole Earth with two sticks and a shadow.',
    groups: [
      { title: 'Asking nature', ids: ['rule', 'scale', 'convert'] },
      { title: 'Trusting numbers', ids: ['sure', 'digits', 'estimate', 'finale'] }
    ],
    formulas: [
      { title: 'The pendulum', rows: [
        ['time for one swing = ' + F('time for *n* swings', '*n*'), 'Timing many swings makes the small error of your hand matter less.'],
        ['4 \u00d7 length \u2192 2 \u00d7 time', 'And 9 \u00d7 length \u2192 3 \u00d7 time. The mass does not count.']] },
      { title: 'Powers of ten and prefixes', rows: [
        ['10^{3} \u00d7 10^{4} = 10^{7}', 'To multiply, add the exponents.'],
        ['10^{7} \u00f7 10^{4} = 10^{3}', 'To divide, subtract the exponents.'],
        ['kilo, mega, giga', '1 km = 10^{3} m, 1 MW = 10^{6} W, 1 GB = 10^{9} B'],
        ['centi, milli', '1 cm = 10^{\u22122} m, 1 mm = 10^{\u22123} m'],
        ['micro, nano', '1 \u00b5m = 10^{\u22126} m, 1 nm = 10^{\u22129} m'],
        ['m, kg, s', 'The SI units: meter for length, kilogram for mass, second for time.']] },
      { title: 'Changing units', rows: [
        ['2.5 km \u00d7 ' + F('1,000 m', '1 km') + ' = 2,500 m', 'Multiply by a fraction that is equal to one. The old unit cancels.'],
        ['1 m^{2} = 100 \u00d7 100 cm^{2}', 'That is 10,000 cm^{2}. Use the fraction twice.'],
        ['1 m^{3} = 100 \u00d7 100 \u00d7 100 cm^{3}', 'That is 1,000,000 cm^{3}. Use the fraction three times.']] },
      { title: 'How sure are you?', rows: [
        ['mean = ' + F('sum of the readings', 'number of readings'), 'The average of your readings.'],
        ['47.3 mm \u00b1 0.5 mm', 'The true value is most likely between 46.8 mm and 47.8 mm. Two results agree when their ranges overlap.'],
        ['percent uncertainty = ' + F('uncertainty', 'value') + ' \u00d7 100%', 'How large the uncertainty is, compared with the value.']] },
      { title: 'Significant figures', rows: [
        ['\u00d7 and \u00f7', 'The result has as many significant figures as the number that has the fewest.'],
        ['+ and \u2212', 'The result has as many decimal places as the number that has the fewest.'],
        ['0.0045 and 4.50', 'Two and three significant figures. Zeros in front do not count, zeros at the end after the point do.']] },
      { title: 'Shapes, speed and density', rows: [
        ['area = length \u00d7 width', 'For a floor or a photo. Times the height, it is the volume of a room.'],
        ['area of a circle = \u03c0*r*^{2}', '*r* is the radius, half of the diameter.'],
        ['distance around a circle = \u03c0 \u00d7 diameter', 'The same as 2\u03c0*r*.'],
        ['distance around the Earth = distance between the sticks \u00d7 ' + F('360\u00b0', 'angle'), 'The distance from stick to stick, and the angle of the shadow.'],
        ['speed = ' + F('distance', 'time'), 'How far something gets in each second or hour.'],
        ['density = ' + F('mass', 'volume'), 'The mass of each cubic centimeter or cubic meter.']] },
      { title: 'Numbers to look up', rows: [
        ['1 m/s', '3.6 km/h'],
        ['1 mi', '1,609 m, or 1.609 km'],
        ['1 ft and 1 in.', '0.3048 m and 2.54 cm'],
        ['1 gal', '3.785 L'],
        ['1 kg', '2.205 lb'],
        ['1 L', '1,000 mL, or 1,000 cm^{3}'],
        ['1 g/cm^{3}', '1,000 kg/m^{3}. This is the density of water.'],
        ['1 m^{3} of air', 'about 1.2 kg'],
        ['1 year', '525,600 min, or about 3.15 \u00d7 10^{7} s'],
        ['The Earth', '40,008 km around over the poles, about 12,700 km straight through']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {};
      if (U.swings) L.notebookReport(host, U.swings, kept('rule', 'lab1').pts, 'My pendulum');
      const rows = [[U.boltRows, 'sure'], [U.guessRows, 'estimate'], [U.earthRows, 'finale']].flatMap(([f, id]) => f ? f(kept(id, 'lab1')) : []); if (rows.length) host.append(L.el('div', { class: 'own keep' }, L.el('h3', { text: 'My other results' }), L.table('My other results', ['What', 'My result', 'For comparison'], rows)));
    },

    hero(host) {
      L.scene(host, {
        at: 6.2, height: w => w < 480 ? 262 : Math.min(440, w * .64), label: 'A row of fifteen pendulums, each a little shorter than the one before. They swing at different rates, and together they form a wave that keeps changing.',
        draw(g, w, h, t) { const sm = w < 480; U.wave(g, w, h, t, { top: h * .1, fill: sm ? .82 : .86 }); D.text(g, sm ? 'Only the length of the string is different.' : 'Fifteen pendulums. Only the length of the string is different.', w / 2, h - (sm ? 14 : 20), { a: 'center', s: sm ? 13 : 14.5, c: '#c6c9da' }); }
      });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) { U.wave(g, w, h, 5.4, { top: h * .12, fill: .97 }); }
  });
})();
