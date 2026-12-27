/* Unit 9: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page.
   Everything that draws light is here too: glowing rays, bodies of glass, light in fog. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU, RAD = Math.PI / 180;

  /* what the stops of this unit share. N: how many times slower light is in a material than in a vacuum */
  const U = L.u9 = { N: { air: 1, water: 1.333, plexi: 1.51, crown: 1.52, flint: 1.66, diamond: 2.42 }, white: [255, 246, 226], red: [255, 74, 60], green: [70, 240, 104], blue: [92, 132, 255], c: 3.00e8 };
  U.css = (c, a) => 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')';
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)); U.lim = lim;
  /* sines and their angles, in degrees like on a pocket calculator */
  U.sin = d => Math.sin(d * RAD); U.asin = x => Math.asin(x) / RAD;
  /* the angle after the surface (Snell's law), or null when no light gets through */
  U.after = (n1, n2, d) => { const s = n1 / n2 * U.sin(d); return s >= 1 ? null : U.asin(s); };
  /* A number in the middle of a solution, with as many decimals as it takes: whoever goes on with the printed number gets the printed result. then(x) = that result as a text */
  U.mid = (x, dec, then) => { const goal = then(x); let d = dec; while (d < 7 && then(+x.toFixed(d)) !== goal) d++; return L.fix(x, d); };
  U.places = s => (s.split('.')[1] || '').length;
  /* how much of the light is thrown back at the surface (Fresnel's equations, light without a preferred direction of vibration) */
  U.back = (n1, n2, d) => { const b = U.after(n1, n2, d); if (b === null) return 1; const p = Math.cos(d * RAD), q = Math.cos(b * RAD), s = (n1 * p - n2 * q) / (n1 * p + n2 * q), t = (n1 * q - n2 * p) / (n1 * q + n2 * p); return (s * s + t * t) / 2; };
  /* how bright that looks: the eye still sees a beam with a few percent of the light very well */
  U.seen = p => Math.pow(Math.max(0, p), .42);

  /* A ray of light along the points. o: c = [r, g, b], a = how bright it looks (0 to 1), w = width of its core */
  U.ray = (g, pts, o) => {
    o = o || {}; const c = o.c || U.white, a = o.a == null ? 1 : o.a, w = o.w || 2.2; if (a < .005) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineCap = o.cap || 'butt';
    const go = (k, s) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = s; g.lineWidth = k; g.stroke(); };
    go(w * 7, U.css(c, .055 * a)); go(w * 3.8, U.css(c, .11 * a)); go(w * 2, U.css(c, .28 * a)); go(w, U.css(c.map(v => v + (255 - v) * .45), .95 * a)); g.restore();
  };

  /* Follows one ray from p in the direction u (length 1) through bodies of glass. bodies: [[x, y], ...] corners of each one, in order. n: index of the glass.
     At every surface it bends after Snell's law, or bounces back when it can't get out. Returns the corners of its way, its last direction and what it met. */
  U.trace = (p, u, bodies, n, far, most) => {
    const pts = [p], met = []; let inside = -1; for (let k = 0; k < (most || 12); k++) {
      let t = far || 4000, hit = null; bodies.forEach((b, j) => { for (let i = 0; i < b.length; i++) { const a = b[i], c = b[(i + 1) % b.length], ex = c[0] - a[0], ey = c[1] - a[1], q = u[0] * ey - u[1] * ex; if (Math.abs(q) < 1e-9) continue; const s = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / q, m = ((a[0] - p[0]) * u[1] - (a[1] - p[1]) * u[0]) / q; if (s > 1e-4 && s < t && m >= 0 && m <= 1) { t = s; const l = Math.hypot(ex, ey); hit = [j, ey / l, -ex / l, i]; } } });
      p = [p[0] + u[0] * t, p[1] + u[1] * t]; pts.push(p); if (!hit) break; let [j, nx, ny, side] = hit, c = u[0] * nx + u[1] * ny; if (c > 0) { nx = -nx; ny = -ny; } c = Math.abs(c); const into = inside !== j, m = into ? 1 / n : n, k2 = 1 - m * m * (1 - c * c), was = u, deg = Math.acos(Math.min(1, c)) / RAD;
      if (k2 < 0) u = [u[0] + 2 * c * nx, u[1] + 2 * c * ny]; else { const q = m * c - Math.sqrt(k2); u = [m * u[0] + q * nx, m * u[1] + q * ny]; inside = into ? j : -1; } met.push({ at: p, body: j, side, deg, back: k2 < 0, was, u, n: [nx, ny] });
    } return { pts, u, met };
  };
  /* A band of colors, one line for each wavelength: ways = [[[x, y], ...], [r, g, b]], w = width of the beam. The light of all lines is added up point by point.
     Then every point gets as bright as a screen can show it without a change of color, so a wide band keeps its colors and a narrow one is white. */
  U.band = (list, w) => {
    /* where two neighbors run far apart, more lines go in between */
    const ways = []; list.forEach((q, i) => { const o = list[i + 1], n = o && o[0].length === q[0].length ? Math.min(12, Math.ceil(Math.max(...q[0].map((p, j) => Math.hypot(p[0] - o[0][j][0], p[1] - o[0][j][1]))) / (w * .55))) : 1; for (let j = 0; j < n; j++) ways.push(n > 1 ? [q[0].map((p, m) => p.map((v, a) => v + (o[0][m][a] - v) * j / n)), q[1].map((v, a) => (v + (o[1][a] - v) * j / n) / n)] : q); });
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const k = Math.min(2, window.devicePixelRatio || 1), m = w * 2 + 2, all = [0, 0, 0]; ways.forEach(([pts, c]) => { c.forEach((v, j) => { all[j] += v; }); pts.forEach(([x, y]) => { x0 = Math.min(x0, x - m); x1 = Math.max(x1, x + m); y0 = Math.min(y0, y - m); y1 = Math.max(y1, y + m); }); });
    const W = Math.ceil((x1 - x0) * k), H = Math.ceil((y1 - y0) * k), sum = new Float32Array(W * H * 3), sig = w * k * .42, far = Math.ceil(sig * 2.6), can = document.createElement('canvas'), big = Math.max(...all), full = list.length > 40 ? all.map(v => big / v) : [1, 1, 1];
    /* where a way bends, both pieces end at the line that cuts the corner in half */
    const dir = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, sum2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
    ways.forEach(([pts, c]) => { for (let i = 1; i < pts.length; i++) {
      const ax = (pts[i - 1][0] - x0) * k, ay = (pts[i - 1][1] - y0) * k, dx = (pts[i][0] - x0) * k - ax, dy = (pts[i][1] - y0) * k - ay, l = Math.hypot(dx, dy); if (l < .5) continue; const flat = Math.abs(dx) >= Math.abs(dy), A = flat ? ax : ay, B = flat ? ay : ax, dA = flat ? dx : dy, dB = flat ? dy : dx, cos = Math.abs(dA) / l, reach = Math.ceil(far / cos), more = far * 1.3, from = Math.round(Math.min(A, A + dA) - more), to = Math.round(Math.max(A, A + dA) + more), nA = flat ? W : H, nB = flat ? H : W, me = dir(pts[i - 1], pts[i]), m0 = i > 1 ? sum2(dir(pts[i - 2], pts[i - 1]), me) : me, m1 = i < pts.length - 1 ? sum2(me, dir(pts[i], pts[i + 1])) : me, [a0, b0] = flat ? m0 : [m0[1], m0[0]], [a1, b1] = flat ? m1 : [m1[1], m1[0]];
      for (let p = Math.max(0, from); p < Math.min(nA, to); p++) { const mid = B + dB * (p + .5 - A) / dA, q1 = Math.min(nB - 1, Math.floor(mid) + reach), s0 = (p + .5 - A) * a0 - B * b0, s1 = (p + .5 - A - dA) * a1 - (B + dB) * b1; for (let q = Math.max(0, Math.floor(mid) - reach); q <= q1; q++) { if (s0 + (q + .5) * b0 < 0 || s1 + (q + .5) * b1 >= 0) continue; const d = (q + .5 - mid) * cos / sig, f = Math.exp(-.5 * d * d), o = (flat ? q * W + p : p * W + q) * 3; sum[o] += c[0] * f * full[0]; sum[o + 1] += c[1] * f * full[1]; sum[o + 2] += c[2] * f * full[2]; } }
    } });
    can.width = W; can.height = H; const g = can.getContext('2d'), img = g.createImageData(W, H), px = img.data; for (let o = 0, i = 0; i < px.length; o += 3, i += 4) { const t = Math.max(sum[o], sum[o + 1], sum[o + 2]); if (t < 4) continue; const z = 255 / t; px[i] = sum[o] * z; px[i + 1] = sum[o + 1] * z; px[i + 2] = sum[o + 2] * z; px[i + 3] = 255 * (1 - Math.exp(-t / 170)); } g.putImageData(img, 0, 0);
    /* a small blurred copy, for the soft light around the band */
    const soft = document.createElement('canvas'), r = 5 * k, sw = soft.width = Math.ceil(W / r) + 12, sh = soft.height = Math.ceil(H / r) + 12, q = soft.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(can, 6, 6, W / r, H / r); const small = q.getImageData(0, 0, sw, sh), z = small.data; let v = new Float32Array(sw * sh * 4), u = new Float32Array(sw * sh * 4); for (let i = 0; i < z.length; i += 4) { const a = z[i + 3] / 255; v[i] = z[i] * a; v[i + 1] = z[i + 1] * a; v[i + 2] = z[i + 2] * a; v[i + 3] = z[i + 3]; }
    for (let n = 0; n < 6; n++) { const e = n % 2 ? sw * 4 : 4; for (let i = 0; i < v.length; i++) u[i] = (6 * v[i] + 4 * ((v[i - e] || 0) + (v[i + e] || 0)) + (v[i - 2 * e] || 0) + (v[i + 2 * e] || 0)) / 16; [v, u] = [u, v]; } for (let i = 0; i < z.length; i += 4) { const a = v[i + 3] / 255; if (a < .002) { z[i + 3] = 0; continue; } z[i] = v[i] / a; z[i + 1] = v[i + 1] / a; z[i + 2] = v[i + 2] / a; z[i + 3] = v[i + 3]; } q.putImageData(small, 0, 0);
    return (g, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = (a == null ? 1 : a) * .55; g.drawImage(soft, x0 - 30, y0 - 30, sw * 5, sh * 5); g.globalAlpha = a == null ? 1 : a; g.drawImage(can, x0, y0, W / k, H / k); g.restore(); };
  };
  U.colors = (g, ways, w, a) => { if (ways.length) U.band(ways, w)(g, a); };
  /* soft light around a point, without a visible edge */
  U.halo = (g, x, y, r, c, a) => { if (a < .004) return; const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 10; i++) { const k = i / 10; q.addColorStop(k, U.css(c, a * Math.pow(1 - k, 2.6))); } g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
  /* A body of glass, ice or water. path(g) draws its outline, c = [r, g, b] is its tint. (x0, y0) to (x1, y1): where the light on it comes from and goes to. o: a = strength */
  U.glass = (g, path, c, x0, y0, x1, y1, o) => { const a = (o || {}).a || 1; g.save(); path(g); g.fillStyle = D.fade(g, x0, y0, x1, y1, [U.css(c, .34 * a), U.css(c, .13 * a), U.css(c, .22 * a)]); g.fill(); path(g); g.clip(); path(g); g.strokeStyle = U.css(c, .22); g.lineWidth = 12; g.stroke(); g.strokeStyle = U.css(c.map(v => v + (255 - v) * .5), .9); g.lineWidth = 3; g.stroke(); g.restore(); };
  /* an arrowhead on a ray, at the part u of the way from the first to the second point */
  U.tip = (g, x1, y1, x2, y2, c, u, s) => { const a = Math.atan2(y2 - y1, x2 - x1), k = u == null ? .5 : u; s = s || 9; g.save(); g.translate(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k); g.rotate(a); g.beginPath(); g.moveTo(s * .6, 0); g.lineTo(-s * .5, -s * .48); g.lineTo(-s * .24, 0); g.lineTo(-s * .5, s * .48); g.closePath(); g.fillStyle = c; g.fill(); g.restore(); };
  /* the angle between two directions a and b (radians, as on the screen), with its size beside it. o: out = distance of the text from the arc, s, max */
  U.arc = (g, x, y, r, a, b, c, text, o) => { o = o || {}; const m = (a + b) / 2, q = r + (o.out || 17); g.beginPath(); g.arc(x, y, r, Math.min(a, b), Math.max(a, b)); g.strokeStyle = c; g.lineWidth = o.w || 2; g.stroke(); if (text) D.text(g, text, x + Math.cos(m) * q, y + Math.sin(m) * q, { a: 'center', s: o.s || 13.5, b: 700, c, halo: '#000' }); };
  /* the round scale around a point on a surface. All angles count from the normal, which is the dashed line */
  U.round = (g, x, y, R) => { const at = (q, r) => [x + Math.sin(q * RAD) * r, y - Math.cos(q * RAD) * r]; D.ring(g, x, y, R, '#3c4058', 1.2); for (let q = 0; q < 360; q += 5) D.line(g, ...at(q, R), ...at(q, R + (q % 10 ? 4 : 7)), '#7f849c', 1.1); for (let q = 0; q < 360; q += 30) { const p = at(q, R + (q % 180 === 90 ? 22 : 17)), s = q % 180; D.text(g, Math.min(s, 180 - s) + '\u00b0', p[0], p[1], { a: 'center', s: 12.5 }); } D.line(g, x, y - R, x, y + R, 'rgba(255,255,255,.5)', 1.2, [6, 5]); };
  /* how fast light is on both sides of a surface at height y */
  U.fast = (g, x, y, name, n) => { const big = { s: 20, b: 700, c: '#fff', f: D.HEAD }; D.text(g, 'speed of the light', x, y - 58, { s: 13 }); D.text(g, '300,000 km/s', x, y - 34, big); D.text(g, 'in air', x, y - 13, { s: 13 }); D.text(g, n ? L.fix(Math.round(300 / n) * 1000, 0) + ' km/s' : '?', x, y + 32, big); D.text(g, n ? 'in ' + name : 'in this block', x, y + 53, { s: 13 }); };
  /* A laser with its tip at (x, y) that shines in the direction a. o: l = length, on */
  U.laser = (g, x, y, a, o) => { o = o || {}; const l = o.l || 56, r = l * .14; g.save(); g.translate(x, y); g.rotate(a); D.box(g, -l, -r, l * .86, 2 * r, 3, D.fade(g, 0, -r, 0, r, ['#8a90a8', '#3c4056', '#1d2030']), 'rgba(200,208,235,.45)', 1); D.box(g, -l * .15, -r * .62, l * .15, r * 1.24, 1.5, D.fade(g, 0, -r, 0, r, ['#dfe2ee', '#7d84a0', '#3a3e52'])); D.box(g, -l * .66, -r * .42, l * .2, r * .5, 2, o.on === false ? '#5a2a30' : '#ff5a5f'); g.restore(); };

  /* How much of a round lamp (radius a) is hidden behind a disc (radius r) when their middles are d apart: 0 to 1 */
  U.hidden = (d, a, r) => {
    if (d >= a + r) return 0; if (d <= r - a) return 1; if (d <= a - r) return r * r / (a * a); const p = (d * d + a * a - r * r) / (2 * d), q = d - p;
    return (a * a * Math.acos(p / a) - p * Math.sqrt(Math.max(0, a * a - p * p)) + r * r * Math.acos(q / r) - q * Math.sqrt(Math.max(0, r * r - q * q))) / (Math.PI * a * a);
  };
  /* A picture made pixel by pixel, for light in fog or on a wall. f(x, y, o) writes the amounts of red, green and blue light (1 = full) into o.
     It is only worked out again when the key changes. A little noise keeps soft gradients free of stripes. */
  const NOISE = (() => { const r = L.rng(9), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r() - .5; return a; })();
  U.sheet = () => {
    let cv = null, was = ''; return (g, x, y, w, h, key, f) => {
      w = Math.round(w); h = Math.round(h); key += '|' + w + '|' + h; if (!cv) cv = document.createElement('canvas');
      if (key !== was) { was = key; cv.width = w; cv.height = h; const c = cv.getContext('2d'), im = c.createImageData(w, h), d = im.data, o = [0, 0, 0]; for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) { f(k + .5, j + .5, o); const n = NOISE[(j & 63) << 6 | k & 63]; d[i] = 255 * Math.sqrt(o[0]) + n; d[i + 1] = 255 * Math.sqrt(o[1]) + n; d[i + 2] = 255 * Math.sqrt(o[2]) + n; d[i + 3] = 255; } c.putImageData(im, 0, 0); }
      g.drawImage(cv, x, y, w, h); return cv;
    };
  };
  /* A ball in the light of one or two lamps. from: [direction x, direction y, [r, g, b]] */
  U.ball = (g, x, y, r, from) => { D.dot(g, x, y, r, '#0b0c14'); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; from.forEach(([dx, dy, c]) => { const q = g.createRadialGradient(x + dx * r * .62, y + dy * r * .62, r * .08, x + dx * r * .3, y + dy * r * .3, r * 1.12); q.addColorStop(0, U.css(c, .98)); q.addColorStop(.4, U.css(c, .55)); q.addColorStop(.8, U.css(c, .12)); q.addColorStop(1, U.css(c, .02)); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); g.restore(); D.ring(g, x, y, r, 'rgba(200,208,235,.28)', 1); };

  /* ---------- white light in a prism ----------
     61 wavelengths from 700 nm (red) to 400 nm (violet) are traced one by one through real surfaces. The index of the glass falls with the wavelength (Cauchy).
     The spread of the index is about five times that of real glass, so that it can be seen in a small picture. */
  U.NM = Array.from({ length: 61 }, (_, i) => 700 - 5 * i); U.RGB = U.NM.map(L.rgb); const Q = .18 / (1 / .16 - 1 / .49); U.nOf = nm => 1.53 - Q / .49 + Q / (nm * nm * 1e-6);
  /* the corners of a prism with three equal sides a, turned by t degrees */
  U.tri = (x, y, a, t, down) => [-90, 30, 150].map(q => { const k = (q + t + (down ? 180 : 0)) * RAD; return [x + Math.cos(k) * a * .57735, y + Math.sin(k) * a * .57735]; });

  /* The picture of this unit: white light bounces off a mirror, goes through a prism and comes out as a fan of colors, all by the laws of the unit.
     whole = with the lamp it comes from and a card that catches the colors. Returns functions that draw it, and one that tells the color of the light at a point, or null in the dark. */
  const wonder = (w, h, thick, whole) => {
    const M = [w * (whole ? .235 : .16), h * .88], P = [w * (whole ? .445 : .42), h * .47], up = Math.atan2(M[1] - P[1], P[0] - M[0]), a = Math.min(h * .54, w * .33), t = 27 - up / RAD, k = (30 + t) * RAD, C = [P[0] + Math.cos(k) * a * .2887, P[1] + Math.sin(k) * a * .2887], glass = U.tri(...C, a, t), u = [Math.cos(up), -Math.sin(up)], f = thick / 6, size = Math.min(w * .15, 84), x0 = whole ? size * .8 : -20, s = (M[0] - x0) / u[0], start = [x0, M[1] + s * u[1]], end = whole ? w * .945 : w + 20;
    const rays = U.NM.map(nm => { const r = U.trace(M, u, [glass], U.nOf(nm), 9 * w), e = r.pts[r.pts.length - 2]; return { e, d: r.u, y: e[1] + r.u[1] / r.u[0] * (end - e[0]), pts: r.pts.slice(0, -1) }; }), band = U.band(rays.map((r, i) => [[start, ...r.pts, [end, r.y]], U.RGB[i]]), thick), out = g => { g.beginPath(); glass.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }, l = Math.min(w, h * 1.6) * .1;
    /* a few percent of the light bounces off the first side of the prism */
    const n = [-Math.cos(k), -Math.sin(k)], c = u[0] * n[0] + u[1] * n[1], b = [u[0] - 2 * c * n[0], u[1] - 2 * c * n[1]], part = U.back(1, 1.6, 57), near = (p, q, x, y) => { const m = lim(((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2), 0, 1); return Math.hypot(x - p[0] - m * (q[0] - p[0]), y - p[1] - m * (q[1] - p[1])); };
    const lamp = g => { g.save(); g.translate(...start); g.rotate(up); const q = size, y = q * .13; D.box(g, -q, -y, q * .72, 2 * y, 5, D.fade(g, 0, -y, 0, y, ['#9aa1bb', '#4a4f68', '#1e2133']), 'rgba(200,208,235,.4)', 1); g.beginPath(); g.moveTo(-q * .32, -y); g.lineTo(-q * .1, -y * 1.6); g.lineTo(0, -y * 1.6); g.lineTo(0, y * 1.6); g.lineTo(-q * .1, y * 1.6); g.lineTo(-q * .32, y); g.closePath(); g.fillStyle = D.fade(g, 0, -y * 1.6, 0, y * 1.6, ['#c3c9dd', '#626884', '#282c42']); g.fill(); D.box(g, -q * .74, -y * .55, q * .16, y * .7, 3, '#6fe3ff'); D.line(g, 0, -y * 1.35, 0, y * 1.35, '#ffffff', 3); g.restore(); U.halo(g, ...start, q * .42, U.white, .8); };
    return {
      band, glass: g => { U.glass(g, out, [176, 206, 255], glass[2][0], glass[2][1], glass[1][0], glass[0][1], { a: 1.05 }); },
      rest: g => {
        const far = Math.min(h * .55, P[1] * .92), q = [P[0] + b[0] * far, P[1] + b[1] * far]; for (let i = 0; i < 8; i++) U.ray(g, [i / 8, (i + 1) / 8].map(v => [P[0] + (q[0] - P[0]) * v, P[1] + (q[1] - P[1]) * v]), { w: 1.6 * f, a: U.seen(part) * .75 * (1 - i / 8) });
        D.line(g, M[0] - l, M[1] + 6 * f, M[0] + l, M[1] + 6 * f, '#4d526b', 11 * f); D.line(g, M[0] - l, M[1] + 1.2 * f, M[0] + l, M[1] + 1.2 * f, '#eaf4ff', 3 * f); U.halo(g, ...M, 26 * f, U.white, .5); U.halo(g, ...P, 18 * f, U.white, .3);
        if (whole) { lamp(g); const y1 = rays[0].y, y2 = rays[60].y, z = 5 * f; D.box(g, end, y1 - 26 * f, z, y2 - y1 + 52 * f, 1.5, '#aab0c4'); const q = g.createLinearGradient(0, y1, 0, y2); rays.forEach((r, i) => { q.addColorStop(lim((r.y - y1) / (y2 - y1), 0, 1), U.css(U.RGB[i])); if (i % 6 === 0) U.halo(g, end, r.y, 26 * f, U.RGB[i], .34); }); g.fillStyle = q; g.fillRect(end - .5, y1 - f, z * .75, y2 - y1 + 2 * f); }
      },
      at: (x, y) => { if (x < start[0] || x > end) return null; if (near(start, M, x, y) < thick * .7 || near(M, P, x, y) < thick * .7) return U.white; if (x < C[0] + a * .3) return null; let was = null; for (let i = 0; i < 61; i++) { const r = rays[i], v = r.e[1] + r.d[1] / r.d[0] * (x - r.e[0]); if (was !== null && (y - was) * (y - v) <= 0) return U.RGB[i]; was = v; } return null; }
    };
  };

  L.unit({
    id: 'unit-9', n: 9, title: 'Light',
    lead: 'What does light do on its way to your eye? In six short stops you cast shadows, bend rays, trap light in glass, mix colors and make pictures with a lens. At the end you guide a beam of light through three rooms.',
    groups: [
      { title: 'Shadows and mirrors', ids: ['shadow', 'mirror'] },
      { title: 'Bending light', ids: ['bend', 'trap', 'color', 'lens', 'finale'] }
    ],
    formulas: [
      { title: 'Light on its way', rows: [
        ['*t* = ' + F('*d*', '*c*'), 'Time that light needs for a distance *d*.'],
        [F('shadow', 'ball') + ' = ' + F('lamp to wall', 'lamp to ball'), 'How wide the shadow from a tiny lamp is. Both distances start at the lamp.'],
        [F('picture', 'object') + ' = ' + F('hole to paper', 'hole to object'), 'How tall the picture behind a tiny hole is. It is upside down.']] },
      { title: 'Mirrors', rows: [
        ['*\u03b8*_{r} = *\u03b8*_{i}', 'Angle of reflection = angle of incidence. Both count from the normal.'],
        ['*d*_{i} = *d*_{o}', 'A flat mirror: the image is as far behind it as the object is in front.'],
        ['mirror = \u00bd \u00d7 your height', 'The shortest flat mirror that shows all of you. The distance does not matter.'],
        ['light turns by 2 \u00d7 the angle', 'When a mirror turns by an angle, the light turns by twice that angle.']] },
      { title: 'Bending light', rows: [
        ['*n* = ' + F('*c*', '*v*'), 'Index of refraction. *v* is the speed of light in the material.'],
        ['*n*_{1} sin *\u03b8*_{1} = *n*_{2} sin *\u03b8*_{2}', 'Snell\u2019s law. Side 1 is where the light comes from. The angles count from the normal.'],
        ['depth you see = ' + F('real depth', '*n*'), 'Looking straight down into water or glass.'],
        ['sin *\u03b8*_{c} = ' + F('*n*_{2}', '*n*_{1}'), 'Critical angle. Light beyond it is trapped. Only if *n*_{1} is bigger than *n*_{2}.']] },
      { title: 'Colors', rows: [
        ['*c* = *f* *\u03bb*', 'Speed of light = frequency \u00d7 wavelength, both in empty space.'],
        ['400 to 700 nm', 'Wavelengths that we see, from violet to red. 1 nm = 10^{\u22129} m.'],
        ['red + green = yellow', 'Light adds up. Red + blue = magenta, green + blue = cyan, all three = white.']] },
      { title: 'Lenses', rows: [
        [F('1', '*f*') + ' = ' + F('1', '*d*_{o}') + ' + ' + F('1', '*d*_{i}'), 'Thin lens. If *d*_{i} is negative, the image is virtual and on the side of the object.'],
        ['*m* = \u2212' + F('*d*_{i}', '*d*_{o}') + ' = ' + F('*h*_{i}', '*h*_{o}'), 'Magnification: height of the image over height of the object. A minus sign means upside down.'],
        ['*P* = ' + F('1', '*f*'), 'Power in diopters (D), with *f* in meters. Negative for a lens that spreads light.']] },
      { title: 'Constants', rows: [
        ['*c*', '3.00 \u00d7 10^{8} m/s in a vacuum. In air it is almost the same.'],
        ['*n* of air', '1.00'], ['*n* of ice', '1.31'], ['*n* of water', '1.33'], ['*n* of ethanol', '1.36'], ['*n* of plexiglass', '1.51'], ['*n* of crown glass', '1.52'], ['*n* of flint glass', '1.66'], ['*n* of diamond', '2.42']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, bend = kept('bend', 'lab2'), lens = kept('lens', 'lab1');
      if (U.bendBook && (bend.pts || []).length) { const was = U.bendBook.sines; U.bendBook.sines = true; L.notebookReport(host, U.bendBook, bend.pts, 'How light bends in my blocks'); U.bendBook.sines = was; if (bend.n) host.append(L.el('p', { html: L.mk('My index of refraction for the mystery block: *n* = <b>' + L.fix(bend.n, 2) + '</b>.') })); }
      if (U.lensBook) L.notebookReport(host, U.lensBook, lens.pts, 'My sharp pictures with the lens');
    },

    /* The front page: the light stands still, thin fog and dust drift through it. */
    hero(host) {
      let was = '', W = null, dim = null; const r = L.rng(21), DUST = Array.from({ length: 260 }, () => [r(), r(), .3 + r(), r() * TAU, r()]);
      /* one tile of fog that fits to itself on all sides */
      const fog = (() => { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), q = L.rng(5), net = [4, 8, 16].map(m => [m, Array.from({ length: m * m }, q)]), ease = v => v * v * (3 - 2 * v); for (let y = 0, i = 3; y < n; y++) for (let x = 0; x < n; x++, i += 4) { let s = 0; net.forEach(([m, a], j) => { const X = x / n * m, Y = y / n * m, x0 = Math.floor(X), y0 = Math.floor(Y), fx = ease(X - x0), fy = ease(Y - y0), v = (p, o) => a[(o % m) * m + p % m]; s += [.55, .3, .15][j] * ((v(x0, y0) * (1 - fx) + v(x0 + 1, y0) * fx) * (1 - fy) + (v(x0, y0 + 1) * (1 - fx) + v(x0 + 1, y0 + 1) * fx) * fy); }); im.data[i] = 255 * lim((s - .3) / .42, 0, 1); } g.putImageData(im, 0, 0); return c; })();
      L.scene(host, {
        at: 6, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A lamp sends a beam of white light onto a mirror. The light bounces off, goes through a glass prism and comes out as a fan of colors, from red to violet, which falls on a card. Thin fog and dust drift through the light.',
        draw(g, w, h, t) {
          const k = Math.min(2, window.devicePixelRatio || 1); if (was !== w + '|' + h) { was = w + '|' + h; W = wonder(w, h, w < 480 ? 4 : 6, true); dim = document.createElement('canvas'); dim.width = w * k; dim.height = h * k; }
          U.halo(g, w * .52, h * .52, Math.min(w * .5, h * .8), [70, 96, 190], .1); W.glass(g); W.band(g, .7);
          /* the same light once more, but only where the fog is thick */
          const q = dim.getContext('2d'), z = 3.4 * k * (w < 480 ? .6 : 1); q.setTransform(k, 0, 0, k, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); W.band(q, 1); q.globalCompositeOperation = 'destination-in'; q.fillStyle = q.createPattern(fog, 'repeat'); q.imageSmoothingEnabled = true; const dx = (t * 13) % (128 * z / k), dy = (t * 4) % (128 * z / k); q.setTransform(z, 0, 0, z, -dx * k, -dy * k); q.fillRect(0, 0, (w * k + dx * k) / z + 2, (h * k + dy * k) / z + 2); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .36; g.drawImage(dim, 0, 0, w, h); g.restore(); W.rest(g);
          /* dust is only seen where light falls on it */
          DUST.slice(0, w < 480 ? 150 : 260).forEach(([a, b, s, p, v]) => { const x = ((a * (w + 40) + t * (5 + 9 * v)) % (w + 40)) - 20, y = ((b * h + Math.sin(t * .35 + p) * 9 - t * 2 * s) % h + h) % h, c = W.at(x, y); if (!c) return; const m = .45 + .55 * Math.sin(t * (.8 + v) + p * 3) ** 2; U.halo(g, x, y, 7 * s + 3, c, .55 * m); D.dot(g, x, y, .5 + .8 * s, U.css(c.map(e => e + (255 - e) * .7), .95 * m)); });
        }
      });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) { const W = wonder(w, h, Math.max(3.2, h * .028)); W.glass(g); W.band(g, 1); W.rest(g); }
  });
})();
