/* Chapter 6: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU, RAD = Math.PI / 180;

  /* what the stops of this chapter share: the constants in SI units, as they stand on the formula sheet */
  const U = L.c6 = { G: 9.80, BIG: 6.67e-11, ME: 5.98e24, RE: 6.38e6, MM: 7.35e22, RM: 1.74e6, DM: 3.84e8, MS: 1.99e30, DAY: 86400 }; U.GM = U.BIG * U.ME;
  U.lim = (x, a, b) => Math.max(a, Math.min(b, x)); U.soft = u => { u = U.lim(u, 0, 1); return u * u * (3 - 2 * u); };
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .03 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 80 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && a[1] !== b[1] && near(a[0], b[0]))))); return q;
  };
  /* an exact number with only as many decimals as it needs, so that the steps of a problem add up on paper: 1,936 or 158.76 */
  U.exact = x => { let d = 0; while (d < 4 && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; return L.fix(x, d); };
  /* One step of a body on its way around the Earth: half a kick, a move, half a kick. This keeps the energy, so an orbit still closes after many turns.
     s = [x, y, vx, vy] in m and m/s, the center of the Earth is at 0, 0 */
  U.step = (s, dt) => { const kick = q => { const r = Math.hypot(s[0], s[1]), a = -U.GM / (r * r * r) * q; s[2] += a * s[0]; s[3] += a * s[1]; }; kick(dt / 2); s[0] += s[2] * dt; s[1] += s[3] * dt; kick(dt / 2); return s; };

  /* ---------- the Earth ----------
     Coarse outlines of the land as [longitude, latitude, ...] */
  const LAND = [
    [-17, 15, -16, 22, -10, 30, -6, 36, 3, 37, 11, 37, 11, 33, 20, 31, 32, 31, 34, 27, 37, 21, 43, 12, 51, 12, 46, 2, 40, -4, 40, -15, 35, -20, 35, -24, 32, -28, 27, -34, 18, -34, 14, -22, 12, -14, 13, -6, 9, -1, 9, 4, 4, 6, -8, 5, -13, 9],
    [-9, 37, -9, 43, -1, 44, -2, 48, 4, 52, 8, 54, 10, 57, 14, 54, 21, 55, 23, 59, 30, 60, 22, 61, 25, 65, 20, 63, 17, 60, 16, 56, 12, 56, 6, 58, 5, 61, 14, 68, 25, 71, 40, 67, 44, 68, 60, 69, 70, 73, 90, 75, 105, 77, 130, 72, 160, 70, 180, 68, 178, 63, 163, 58, 157, 51, 155, 58, 142, 59, 136, 54, 141, 48, 131, 43, 128, 39, 129, 35, 126, 34, 125, 39, 119, 38, 122, 31, 118, 24, 108, 21, 109, 12, 105, 9, 101, 13, 103, 2, 98, 8, 97, 17, 91, 22, 87, 21, 80, 15, 77, 8, 73, 17, 70, 22, 62, 25, 57, 27, 50, 30, 48, 30, 52, 24, 59, 22, 55, 17, 45, 13, 42, 17, 35, 28, 35, 36, 27, 37, 27, 41, 41, 41, 38, 46, 31, 46, 28, 42, 23, 40, 23, 37, 20, 41, 14, 45, 18, 40, 16, 38, 12, 42, 9, 44, 3, 43, 0, 39, -5, 36],
    [-168, 66, -157, 71, -130, 70, -110, 68, -95, 72, -84, 70, -90, 63, -94, 59, -85, 55, -80, 52, -78, 60, -70, 62, -64, 59, -56, 52, -66, 50, -61, 46, -70, 43, -75, 38, -81, 31, -80, 26, -83, 29, -90, 30, -97, 27, -96, 19, -88, 21, -88, 16, -83, 14, -82, 9, -78, 8, -85, 11, -95, 16, -105, 20, -112, 30, -110, 24, -117, 33, -124, 40, -124, 48, -135, 58, -150, 60, -163, 55, -158, 59, -165, 62],
    [-78, 8, -72, 12, -60, 10, -50, 1, -35, -6, -39, -17, -48, -27, -57, -36, -65, -42, -68, -54, -74, -50, -72, -35, -70, -20, -76, -13, -81, -5, -79, 2], [114, -22, 115, -34, 124, -33, 132, -32, 138, -35, 147, -38, 153, -30, 146, -19, 142, -11, 140, -17, 136, -12, 130, -12, 122, -18],
    [-90, 76, -70, 83, -62, 82, -78, 73, -62, 66, -80, 65, -88, 71], [44, -16, 50, -15, 47, -25, 44, -24], [-5, 50, 1, 51, -2, 56, -4, 58, -6, 56, -3, 54], [131, 32, 139, 35, 141, 45, 144, 43, 141, 38, 136, 34], [109, 1, 117, 6, 118, 1, 115, -4, 110, -3], [95, 5, 104, -2, 106, -6, 101, -2], [131, -1, 141, -3, 150, -9, 143, -8, 138, -8], [173, -35, 178, -38, 174, -42, 167, -46, 171, -42], [-85, 22, -75, 20, -80, 23]];
  const ICE = [[-44, 60, -50, 62, -53, 67, -55, 71, -61, 76, -70, 77, -66, 80, -52, 82, -34, 83.5, -20, 81.5, -18, 77, -22, 72, -27, 69, -36, 66, -41, 63], [-24, 64, -14, 65, -15, 67, -23, 66]], SAND = [[-14, 17, -12, 28, 0, 32, 20, 29, 33, 29, 36, 20, 30, 15, 10, 16], [36, 30, 46, 30, 55, 23, 52, 17, 44, 16], [48, 42, 62, 46, 78, 46, 72, 38, 56, 36], [84, 42, 104, 46, 114, 43, 100, 37, 86, 37], [116, -21, 138, -19, 141, -29, 122, -31], [-117, 40, -108, 41, -104, 31, -111, 28, -116, 33], [14, -18, 25, -19, 24, -28, 17, -30], [-71, -20, -67, -22, -67, -48, -71, -46]];
  /* the big cities, whose lights show at night */
  const CITY = [-74, 40.7, -87.6, 41.9, -118.2, 34, -80.2, 25.8, -95.4, 29.8, -99.1, 19.4, -79.4, 43.7, -84.4, 33.7, -96.8, 32.8, -122.4, 37.8, -122.3, 47.6, -77, 38.9, -112, 33.5, -93.3, 45, -90.2, 38.6, -105, 39.7, -83, 42.3, -81.4, 28.5, -73.6, 45.5, -.1, 51.5, 2.3, 48.9, 13.4, 52.5, -3.7, 40.4, 12.5, 41.9, 37.6, 55.8, 30.3, 59.9, 29, 41, 31.2, 30, 44.4, 33.3, 51.4, 35.7, 55.3, 25.2, 72.9, 19.1, 77.2, 28.6, 88.4, 22.6, 90.4, 23.8, 67, 24.9, 116.4, 39.9, 121.5, 31.2, 113.3, 23.1, 114.1, 30.6, 104, 30.6, 127, 37.6, 139.7, 35.7, 135.5, 34.7, 100.5, 13.8, 106.7, 10.8, 103.8, 1.4, 3.4, 6.5, 36.8, -1.3, -46.6, -23.5, -43.2, -22.9, -58.4, -34.6, -74.1, 4.7, -77, -12, -70.7, -33.4, 28, -26.2, 18.4, -33.9, 151.2, -33.9, 145, -37.8, 7, 51, 21, 52.2, 24, 50, -8, 33.6, 10.7, 59.9, 18, 59.3, 60.6, 56.8, 82.9, 55];
  /* (longitude, latitude) to a point of the picture, for a globe turned so that o.lon, o.lat is in the middle. The third number is negative on the far side */
  U.globe = (x, y, r, o) => { const l0 = (o.lon || 0) * RAD, p0 = (o.lat || 0) * RAD, c0 = Math.cos(p0), s0 = Math.sin(p0); return (lon, lat) => { const l = lon * RAD - l0, p = lat * RAD, c = Math.cos(p), a = c * Math.sin(l), b = c0 * Math.sin(p) - s0 * c * Math.cos(l), z = s0 * Math.sin(p) + c0 * c * Math.cos(l), k = z < 0 ? 1 / Math.max(.001, Math.hypot(a, b)) : 1; return [x + r * a * k, y - r * b * k, z]; }; };
  const shape = (at, list) => { const all = new Path2D(); list.forEach(q => { const f = new Path2D(); let seen = false; for (let i = 0; i < q.length; i += 2) { const j = (i + 2) % q.length; for (let k = 0; k < 3; k++) { const u = k / 3, p = at(q[i] + (q[j] - q[i]) * u, q[i + 1] + (q[j + 1] - q[i + 1]) * u); if (p[2] > 0) seen = true; i || k ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1]); } } f.closePath(); if (seen) all.addPath(f); }); return all; };
  /* sea, land, ice and clouds, without light and shadow */
  const skin = (g, x, y, r, o) => {
    const at = U.globe(x, y, r, o), f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, '#2b74c9'); f.addColorStop(.7, '#1c57a6'); f.addColorStop(1, '#123a78'); D.dot(g, x, y, r, f); if (r < 5) return; g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    const land = shape(at, LAND); g.lineJoin = 'round'; g.strokeStyle = 'rgba(120,205,235,.3)'; g.lineWidth = r * .035; g.stroke(land); g.fillStyle = '#5c9157'; g.fill(land); g.save(); g.clip(land); g.fillStyle = 'rgba(214,178,116,.75)'; g.fill(shape(at, SAND)); g.restore(); g.fillStyle = '#eef4fb'; g.fill(shape(at, ICE));
    [[1, 80], [-1, 70]].forEach(([pole, edge]) => { for (let k = 0; k < 2; k++) { g.beginPath(); let any = false; for (let i = 0; i < 48; i++) { const p = at(i * 7.5, pole * (edge + k * 2.5 + 1.8 * Math.sin(i * .52) + Math.sin(i * 1.31))); if (p[2] > 0) any = true; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } if (any) { g.fillStyle = 'rgba(244,249,255,.62)'; g.fill(); } } });
    if (r > 26 && o.cloud !== 0) [[-32, 47, 34], [8, 6, 30], [-14, -10, 30], [34, -44, 40], [-46, -40, 34], [58, 50, 26], [78, -14, 34], [-66, 34, 30], [-98, 8, 32], [128, 28, 30], [140, -46, 40], [-150, 44, 38], [-124, -30, 36], [170, 34, 32], [20, 62, 26], [-20, 14, 22], [-170, 10, 30], [95, 60, 26]].forEach(([a, b, wide], n) => { for (let i = 0; i < 9; i++) { const u = i / 8 - .5, lat = b + 4 * Math.sin(i * 1.1 + n) + wide * .12 * u, p = at(a + wide * u, lat), q = at(a + wide * u + 1, lat + .2); if (p[2] < .06) continue; const s = r * .072 * (1 - 1.5 * u * u) * (.7 + .5 * Math.abs(Math.sin(i * 2.3 + n * 1.7))); g.beginPath(); g.ellipse(p[0], p[1], s * Math.max(.25, p[2]) * 1.7, s * .5, Math.atan2(q[1] - p[1], q[0] - p[0]), 0, TAU); g.fillStyle = 'rgba(255,255,255,.26)'; g.fill(); } });
    g.restore();
  };
  /* the light of the Sun from the direction a (radians), the night on the other side, and the thin air around the edge */
  const light = (g, x, y, r, a, dark, more) => {
    const c = Math.cos(a), s = Math.sin(a); g.save(); g.beginPath(); g.arc(x, y, r + .6, 0, TAU); g.clip(); const n = g.createLinearGradient(x - c * r, y - s * r, x + c * r, y + s * r); [[0, '2,4,16,' + .94 * dark], [.42, '2,4,16,' + .9 * dark], [.52, '3,8,28,' + .62 * dark], [.66, '3,9,30,.24'], [.84, '3,9,30,.04'], [1, '3,9,30,0']].forEach(q => n.addColorStop(Math.min(1, q[0] + (more || 0) * (q[0] ? 1 : 0)), 'rgba(' + q[1] + ')')); g.fillStyle = n; g.fillRect(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2);
    D.glow(g, x + c * r * .8, y + s * r * .8, r * .9, [255, 250, 225], .22); const e = g.createRadialGradient(x, y, r * .82, x, y, r); e.addColorStop(0, 'rgba(120,190,255,0)'); e.addColorStop(1, 'rgba(120,190,255,.42)'); g.fillStyle = e; g.fillRect(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2); g.restore();
  };
  const air = (g, x, y, r, k) => { const e = g.createRadialGradient(x, y, r * .98, x, y, r * (1 + .3 * k)); e.addColorStop(0, 'rgba(90,165,255,.55)'); e.addColorStop(.3, 'rgba(90,165,255,.17)'); e.addColorStop(1, 'rgba(90,165,255,0)'); D.dot(g, x, y, r * (1 + .3 * k), e); };
  /* The Earth. o: lon, lat (what is in the middle), sun (direction of the light), dark 0..1 (how black the night is), more (0: half of it is night, .2: more than half), lamps (lights of the cities), cloud */
  U.earth = (g, x, y, r, o) => {
    o = o || {}; const a = o.sun == null ? -2.5 : o.sun; air(g, x, y, r, 1); skin(g, x, y, r, o); light(g, x, y, r, a, o.dark == null ? .8 : o.dark, o.more); if (!o.lamps || r < 24) return;
    const at = U.globe(x, y, r, o), c = Math.cos(a), s = Math.sin(a); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < CITY.length; i += 2) { const p = at(CITY[i], CITY[i + 1]), side = ((p[0] - x) * c + (p[1] - y) * s) / r; if (p[2] < .04 || side > 2 * (o.more || 0) - .02) continue; const k = U.lim((2 * (o.more || 0) - side) * 5, 0, 1) * (.5 + .5 * p[2]); D.glow(g, p[0], p[1], Math.max(2.4, r * .04), [255, 184, 92], .6 * k); D.dot(g, p[0], p[1], Math.max(.6, r * .008), 'rgba(255,226,170,' + k + ')'); } g.globalCompositeOperation = 'source-over';
  };
  /* The Earth seen from above the north pole. The picture of the land is made once and then only turned: a = how far it has turned (radians, against the clock) */
  const kept = new Map();
  U.pole = (g, x, y, r, a, o) => {
    o = o || {}; const k = Math.min(2.5, window.devicePixelRatio || 1), s = Math.ceil(r * 2 + 4), key = Math.round(r * 4) + '|' + k; if (r > 9 && !kept.has(key)) { if (kept.size > 5) kept.clear(); const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = Math.ceil(s * k); q.scale(k, k); skin(q, s / 2, s / 2, r, { lon: 0, lat: 90 }); kept.set(key, c); }
    air(g, x, y, r, o.air == null ? 1 : o.air); if (r > 9) { g.save(); g.translate(x, y); g.rotate(-a); g.drawImage(kept.get(key), -s / 2, -s / 2, s, s); g.restore(); } else skin(g, x, y, r, { lon: 0, lat: 90 }); light(g, x, y, r, o.sun == null ? -2.6 : o.sun, o.dark == null ? .75 : o.dark);
  };

  /* ---------- things that turn, seen from above ----------
     A round platform. R in pixels, a = how far it has turned (radians, against the clock), m = pixels for one meter (draws a thin circle for every meter) */
  U.deck = (g, x, y, R, a, o) => {
    o = o || {}; const n = 12, f = g.createRadialGradient(x, y, 0, x, y, R); f.addColorStop(0, '#39426b'); f.addColorStop(.75, '#232a4a'); f.addColorStop(1, '#171c34'); D.glow(g, x, y, R * 1.22, [80, 105, 200], .22); D.dot(g, x, y, R, f);
    for (let i = 0; i < n; i += 2) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, -a + i * TAU / n, -a + (i + 1) * TAU / n); g.closePath(); g.fillStyle = 'rgba(150,170,255,.075)'; g.fill(); } if (o.m) for (let q = 1; q * o.m < R - 4; q++) D.ring(g, x, y, q * o.m, 'rgba(170,185,255,.12)', 1);
    D.ring(g, x, y, R, '#8f9bd0', 2.4); D.ring(g, x, y, R - 4, 'rgba(20,24,46,.8)', 1.4); for (let i = 0; i < n; i++) { const q = -a + i * TAU / n; D.dot(g, x + Math.cos(q) * (R - 8), y + Math.sin(q) * (R - 8), 1.7, i % 3 ? 'rgba(200,210,255,.55)' : '#ffd98a'); } D.dot(g, x, y, Math.max(4, R * .045), '#aab4e0'); D.dot(g, x, y, Math.max(2, R * .02), '#2a3052');
  };
  /* A person seen from above. s = width of the shoulders in pixels, a = where they look (radians, 0 = right, as in the picture). o: c (shirt), hair, reach 0..1 (arms forward) */
  U.above = (g, x, y, s, a, o) => {
    o = o || {}; const c = o.c || '#5f7cff', q = o.reach || 0, skinC = '#e6c3a2'; g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
    [-1, 1].forEach(k => { const hx = s * (.18 + .42 * q), hy = k * s * (.5 - .26 * q); D.line(g, 0, k * s * .4, hx * .55, k * s * (.52 - .06 * q), D.shade(c, -.2), s * .2); D.line(g, hx * .55, k * s * (.52 - .06 * q), hx, hy, skinC, s * .15); D.dot(g, hx, hy, s * .1, skinC); });
    g.beginPath(); g.ellipse(0, 0, s * .24, s * .5, 0, 0, TAU); g.fillStyle = D.fade(g, -s * .24, 0, s * .24, 0, [D.shade(c, -.35), c, D.shade(c, .25)]); g.fill(); D.dot(g, s * .05, 0, s * .2, skinC); g.beginPath(); g.arc(s * .01, 0, s * .21, .75, TAU - .75); g.closePath(); g.fillStyle = o.hair || '#4a3020'; g.fill(); g.restore(); g.lineCap = 'butt';
  };
  /* A car seen from above, its middle at (x, y), l = its length, a = where it drives (radians, as in the picture). o: c, brake, lamp */
  U.carTop = (g, x, y, l, a, o) => {
    o = o || {}; const c = o.c || '#e5485a', b = l * .43; g.save(); g.translate(x, y); g.rotate(a); if (o.lamp) [-1, 1].forEach(k => { g.fillStyle = D.fade(g, l * .5, 0, l * 1.3, 0, ['rgba(255,240,190,.34)', 'rgba(255,240,190,0)']); g.beginPath(); g.moveTo(l * .48, k * b * .32); g.lineTo(l * 1.3, k * b * .32 - b * .5); g.lineTo(l * 1.3, k * b * .32 + b * .5); g.fill(); });
    [[-.3, -1], [-.3, 1], [.29, -1], [.29, 1]].forEach(([u, k]) => D.box(g, u * l - l * .085, k * b * .47 - l * .035, l * .17, l * .07, 2, '#0d0e15')); D.box(g, -l / 2, -b / 2, l, b, l * .11, D.fade(g, 0, -b / 2, 0, b / 2, [D.shade(c, .3), c, D.shade(c, -.35)]));
    const glass = 'rgba(14,18,32,.88)', q = (p, s) => { g.beginPath(); p.forEach(([u, v], i) => i ? g.lineTo(u * l, v * b) : g.moveTo(u * l, v * b)); g.closePath(); g.fillStyle = s; g.fill(); }; q([[.1, -.4], [.24, -.33], [.24, .33], [.1, .4]], glass); q([[-.26, -.38], [-.35, -.3], [-.35, .3], [-.26, .38]], glass); D.box(g, -l * .22, -b * .36, l * .29, b * .72, l * .04, D.shade(c, .12));
    [-1, 1].forEach(k => { D.box(g, l * .465, k * b * .34 - l * .03, l * .03, l * .06, 1, '#fff2c4'); D.box(g, -l * .5, k * b * .34 - l * .035, l * .028, l * .07, 1, o.brake ? '#ff5a4a' : '#8c2630'); }); g.restore();
  };
  /* A glowing trail through points [x, y]: strong at the end, gone at the beginning. c = [r, g, b]. Each layer reaches from a later point to the end, so the light builds up without seams. */
  U.trail = (g, p, c, w, k) => {
    const n = p.length, m = Math.min(n - 1, 16), s = 'rgba(' + c.join(',') + ','; if (n < 2) return; g.save(); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < m; i++) { const u = (i + 1) / m; g.beginPath(); for (let j = Math.floor(i * (n - 1) / m); j < n; j++) j > Math.floor(i * (n - 1) / m) ? g.lineTo(p[j][0], p[j][1]) : g.moveTo(p[j][0], p[j][1]); g.globalCompositeOperation = 'lighter'; g.strokeStyle = s + .025 * (k || 1) + ')'; g.lineWidth = w * (1.6 + 2.2 * u); g.stroke(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = s + .17 * (k || 1) + ')'; g.lineWidth = w * (.4 + .6 * u); g.stroke(); } g.restore();
  };
  /* a small satellite with two solar panels, a = its direction */
  U.sat = (g, x, y, s, a, o) => { o = o || {}; g.save(); g.translate(x, y); g.rotate(a || 0); [-1, 1].forEach(k => { D.box(g, k > 0 ? s * .3 : -s * 1.25, -s * .24, s * .95, s * .48, 1, D.fade(g, 0, -s * .24, 0, s * .24, ['#5a8cff', '#2b4fb8', '#1a3070']), '#9db8ff', .8); for (let i = 1; i < 4; i++) { const q = k > 0 ? s * (.3 + .2375 * i) : -s * (1.25 - .2375 * i); D.line(g, q, -s * .24, q, s * .24, 'rgba(190,210,255,.5)', .7); } }); D.box(g, -s * .3, -s * .3, s * .6, s * .6, s * .08, D.fade(g, -s * .3, 0, s * .3, 0, ['#fff3cf', '#d9a94a', '#8a6420'])); if (o.dish) { g.beginPath(); g.arc(0, s * .42, s * .26, Math.PI, 0); g.closePath(); g.fillStyle = '#dfe4f4'; g.fill(); } g.restore(); };

  /* The Earth with its satellites. Each orbit: size in Earth radii, tilt toward us, turn in the picture, color, where it starts. quick = how fast, bold = few and thick lines */
  const RINGS = [[1.36, .46, -.42, [125, 240, 178], 1], [1.78, -.3, .46, [111, 227, 255], 3.4], [2.3, .2, -.2, [255, 200, 87], 5.1], [3.0, -.13, .1, [196, 180, 255], .4]];
  U.sky = (g, w, h, t, quick, bold) => {
    const list = bold ? RINGS.slice(0, 3) : RINGS, big = list[list.length - 1][0], R = Math.min(w * .46 / big, h * (bold ? .235 : .24)), x = w * .5, y = h * .5, thick = bold ? Math.max(1.5, h * .013) : w < 480 ? 1.5 : 1.9; D.stars(g, w, h, Math.round(w * h / 2600), 'sky6');
    const at = ([a, tilt, roll], e) => { const p = a * Math.cos(e), q = a * Math.sin(e) * Math.sin(tilt), c = Math.cos(roll), s = Math.sin(roll); return [x + (p * c - q * s) * R, y - (p * s + q * c) * R, Math.sin(e) * Math.cos(tilt)]; };
    /* first everything behind the Earth, then the Earth, then everything in front of it */
    const pass = front => list.forEach(o => {
      const [a, , , c, e0] = o, e = e0 + quick * Math.pow(a, -1.5) * t, css = 'rgba(' + c.join(',') + ',', side = z => (z > 0) === front, run = (from, to, n, f) => { let p = at(o, from); for (let i = 1; i <= n; i++) { const q = at(o, from + (to - from) * i / n); if (side((p[2] + q[2]) / 2)) f(p, q, i / n); p = q; } };
      run(0, TAU, 96, (p, q) => D.line(g, ...p.slice(0, 2), ...q.slice(0, 2), css + (front ? .34 : .2) + ')', thick * .55)); g.lineCap = 'round'; run(e - 1.5, e, 44, (p, q, u) => { D.line(g, ...p.slice(0, 2), ...q.slice(0, 2), css + .1 * u * u + ')', thick * 5); D.line(g, ...p.slice(0, 2), ...q.slice(0, 2), css + u * u + ')', thick * (.5 + .7 * u)); }); g.lineCap = 'butt';
      const s = at(o, e); if (side(s[2])) { D.glow(g, s[0], s[1], thick * 9, c, .95); D.dot(g, s[0], s[1], thick * 1.9, '#fff'); }
    });
    pass(false); U.earth(g, x, y, R, { lon: -70 + t * 2.2, lat: 20, sun: 2.75, dark: 1, more: .12, lamps: true }); pass(true);
  };

  L.unit({
    id: 'chapter-6', c: 6, title: 'Circular Motion and Gravity',
    lead: 'What keeps a thing moving in a circle, and what would it do if nothing held it? You start with a turning platform, a ball on a string and a roller coaster loop. Then you find out that the same rule holds the Moon in its orbit, and at the end you place a satellite that stands still in the sky.',
    groups: [
      { title: 'Round and round', ids: ['spin', 'curve', 'loop', 'merry'] },
      { title: 'Gravity reaches far', ids: ['pull', 'orbit', 'finale'] }
    ],
    formulas: [
      { title: 'Turning', rows: [
        ['*\u03b8* = ' + F('arc', '*r*'), 'An angle in radians: the length of the arc divided by the radius *r*.'],
        ['1 turn = 2\u03c0 rad = 360\u00b0', 'So 1 rad is 57.3\u00b0.'],
        ['*\u03c9* = ' + F('\u0394*\u03b8*', '\u0394*t*'), 'Angular velocity, in rad/s. The same for all points of a turning thing.'],
        ['*\u03c9* = turns per minute \u00d7 2\u03c0 / 60', 'From rpm to rad/s.'],
        ['*v* = *r\u03c9*', 'Speed at the distance *r* from the middle. Also the speed of a car whose tires have the radius *r*.'],
        ['distance = 2\u03c0*r* \u00d7 turns', 'How far a wheel rolls without slipping.']] },
      { title: 'Moving in a circle', rows: [
        ['*a*_{c} = ' + F('*v*^{2}', '*r*') + ' = *r\u03c9*^{2}', 'Centripetal acceleration, toward the middle.'],
        ['*F*_{c} = *m*' + F('*v*^{2}', '*r*'), 'Centripetal force: the net force toward the middle that a circle needs.'],
        ['*v* = \u221a(*\u03bc*_{s}*gr*)', 'Highest speed in a flat curve. *\u03bc*_{s} is the coefficient of static friction. The other way around: *\u03bc*_{s} = *v*^{2}/(*gr*).'],
        ['tan *\u03b8* = ' + F('*v*^{2}', '*rg*'), 'Banked curve: the tilt *\u03b8* at which no friction is needed. For the speed: *v* = \u221a(*rg* tan *\u03b8*).'],
        ['*T* = ' + F('2\u03c0*r*', '*v*') + ' = ' + F('2\u03c0', '*\u03c9*'), 'Time for one full turn.']] },
      { title: 'Upright circles', rows: [
        ['*mg* + *N* = *m*' + F('*v*^{2}', '*r*'), 'At the top. *N* is the push of the seat or the track.'],
        ['*v* = \u221a(*gr*)', 'Smallest speed at the top. The largest radius for a speed: *r* = *v*^{2}/*g*.'],
        ['*N* = *mg* + *m*' + F('*v*^{2}', '*r*'), 'At the lowest point.'],
        ['*\u03c9* = \u221a(*g*/*r*)', 'A turning space station with this angular velocity feels like the ground.']] },
      { title: 'Gravity', rows: [
        ['*F* = *G*' + F('*mM*', '*r*^{2}'), 'Law of gravitation. *r* is the distance between the centers. Solved for *G*: *G* = *Fr*^{2}/(*mM*).'],
        ['*g* = ' + F('*GM*', '*R*^{2}'), 'On the surface of a planet with mass *M* and radius *R*. For the mass: *M* = *gR*^{2}/*G*.'],
        ['*r* = *R* + *h*', 'Distance from the center, at the height *h* above the ground.']] },
      { title: 'Orbits', rows: [
        ['*v* = \u221a(*GM*/*r*)', 'Speed on a circular orbit. *M* is the mass in the middle.'],
        ['*v* = \u221a(2*GM*/*r*)', 'Escape speed: 1.41 times the speed of the circle.'],
        ['*T*^{2} = ' + F('4\u03c0^{2}', '*GM*') + ' *r*^{3}', 'Period *T* of an orbit. *T*^{2}/*r*^{3} is the same for everything that goes around the same body.'],
        ['*M* = ' + F('4\u03c0^{2}*r*^{3}', '*GT*^{2}'), 'The mass in the middle, from one moon.'],
        ['*r*^{3} = ' + F('*GMT*^{2}', '4\u03c0^{2}'), 'How far out an orbit with a certain period is.'],
        ['*T*^{2} = *r*^{3}', 'Only for the Sun, with *T* in years and *r* in Earth distances.']] },
      { title: 'Constants', rows: [
        ['*g*', '9.80 m/s^{2} at the ground'],
        ['*G*', '6.67 \u00d7 10^{\u221211} N\u00b7m^{2}/kg^{2}'],
        ['Earth', 'mass 5.98 \u00d7 10^{24} kg, radius 6.38 \u00d7 10^{6} m, *GM* = 3.99 \u00d7 10^{14} N\u00b7m^{2}/kg'],
        ['Moon', 'mass 7.35 \u00d7 10^{22} kg, radius 1.74 \u00d7 10^{6} m, distance 3.84 \u00d7 10^{8} m, one turn in 27.3 days'],
        ['1 day', '86,400 s'],
        ['tan', 'tan 10\u00b0 = 0.176, tan 20\u00b0 = 0.364, tan 30\u00b0 = 0.577, tan 45\u00b0 = 1.00']] }
    ],

    /* What the student measured and reached, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, moons = kept('orbit', 'lab2').pts || [], h = kept('finale', 'lab1').h, n = kept('finale', 'lab2').turns;
      if (U.pullBook) { U.pullBook.sq = true; L.notebookReport(host, U.pullBook, kept('curve', 'lab2').pts, 'How hard my string had to pull'); }
      if (U.moonBook && moons.length) { L.notebookReport(host, U.moonBook, moons, 'The moons of Jupiter that I measured (exact values)'); if (moons.length > 1) host.append(el('div', { class: 'own keep' }, el('p', { html: L.mk('From these moons, Jupiter has a mass of <b>' + L.sci(U.jupiter(moons)) + ' kg</b>. The accepted value is 1.90 \u00d7 10^{27} kg.') }))); }
      const said = [h ? 'My television satellite stood still at a height of <b>' + L.fix(h, 0) + ' km</b>.' : '', n ? 'I caught up with the space station by braking and docked after ' + n + (n === 1 ? ' turn' : ' turns') + ' around the Earth.' : ''].filter(Boolean); if (said.length) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'In orbit' }), el('p', { html: L.mk(said.join(' ')) })));
    },

    /* The front page: the Earth at night, and four satellites that draw their orbits. The closer one is, the faster it goes around: the angular velocity falls with the size of the orbit to the power 1.5. */
    hero(host) {
      L.scene(host, { at: 21, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'The Earth at night, with the lights of its cities. Four satellites circle it and draw thin glowing orbits. The closer a satellite is, the faster it goes around.', draw(g, w, h, t) { U.sky(g, w, h, t, 1.5); } });
    },
    /* a picture without words, for the list of lessons */
    cover(g, w, h) { U.sky(g, w, h, 15.6, 1.5, true); }
  });
})();
