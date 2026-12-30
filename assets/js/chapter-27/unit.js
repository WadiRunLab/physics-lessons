/* Chapter 27: what the chapter is called, how its stops are grouped, the formula sheet and the picture on the front page.
   What the stops share is here too: the exact light behind one, two and many slits, the color of a thin film, and how light is drawn on a wall and in fog. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, el = L.el, TAU = D.TAU, PI = Math.PI;

  const U = L.c27 = { white: [255, 246, 226], sky: [150, 205, 255], N: { water: 1.33, glass: 1.52, coat: 1.38 } };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));
  U.css = (c, a) => 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')';
  /* keeps what was worked out last, until the key changes */
  U.keep = () => { let was = null, v = null; return (key, make) => { if (key !== was) { v = make(); was = key; } return v; }; };
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .03 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 80 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && a[1] !== b[1] && near(a[0], b[0]))))); return q;
  };

  /* ---------- the light behind slits ----------
     Brightness far behind them, 1 = the brightest place. s = sine of the angle, d = distance of the slits, a = width of each one, N = how many. All lengths in the unit of the wavelength w */
  const sinc2 = u => Math.abs(u) < 1e-7 ? 1 : (Math.sin(u) / u) ** 2;
  U.one = (s, a, w) => sinc2(PI * a * s / w);
  U.many = (s, d, N, w) => { const b = PI * d * s / w, q = Math.sin(b); return Math.abs(q) < 1e-9 ? 1 : (Math.sin(N * b) / (N * q)) ** 2; };
  /* Fresnel's integrals [C, S], for the light close behind a wide slit: a series for small x, a continued fraction for large x */
  U.fresnel = x => {
    const a = Math.abs(x); let c, s;
    if (a < 1e-12) return [0, 0];
    if (a < 1.6) { const q = PI / 2 * a * a; let t = a, k = 0; c = a; s = 0; while (Math.abs(t) > 1e-15 * a && k < 90) { k++; t *= q / k; const v = t / (2 * k + 1) * (k % 4 < 2 ? 1 : -1); if (k % 2) s += v; else c += v; } }
    else { /* Lentz's method, with complex numbers written out */
      const p = PI * a * a, inv = (x, y) => { const m = x * x + y * y; return [x / m, -y / m]; }, mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]; let br = 1, cc = [1e30, 0], d = inv(1, -p), h = d;
      for (let k = 2, n = -1; k < 120; k++) { n += 2; const q = -n * (n + 1); br += 4; d = inv(q * d[0] + br, q * d[1] - p); const e = inv(...cc); cc = [br + q * e[0], -p + q * e[1]]; const z = mul(cc, d); h = mul(h, z); if (Math.abs(z[0] - 1) + Math.abs(z[1]) < 1e-13) break; }
      h = mul([a, -a], h); const e = mul([Math.cos(p / 2), Math.sin(p / 2)], h), r = mul([.5, .5], [1 - e[0], -e[1]]); c = r[0]; s = r[1];
    }
    return x < 0 ? [-c, -s] : [c, s];
  };
  /* the same, fast: a table for small x, a short formula for large x. Good to four digits */
  let qc = 0, qs = 0, tab = null; const quick = x => {
    const a = Math.abs(x); if (a < 8) { if (!tab) { tab = new Float64Array(4006); for (let i = 0; i < 2003; i++) { const q = U.fresnel(i / 250); tab[2 * i] = q[0]; tab[2 * i + 1] = q[1]; } } const q = a * 250, i = q | 0, f = q - i, j = 2 * i; qc = tab[j] + (tab[j + 2] - tab[j]) * f; qs = tab[j + 1] + (tab[j + 3] - tab[j + 1]) * f; }
    else { const p = PI / 2 * a * a, s = Math.sin(p), c = Math.cos(p), f = (1 - 3 / (PI * PI * a ** 4)) / (PI * a), g = 1 / (PI * PI * a ** 3); qc = .5 + f * s - g * c; qs = .5 - f * c - g * s; } if (x < 0) { qc = -qc; qs = -qs; }
  };
  /* Brightness at the place x behind one slit of the width a, at the distance z, exact also close to it. 1 = the light in front of the slit. All lengths in mm */
  U.near = (x, a, w, z) => { const k = Math.sqrt(2 / (w * z)); if (a * a < .05 * w * z) { const p = U.fresnel(k * (x + a / 2)), q = U.fresnel(k * (x - a / 2)); return ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) / 2; } quick(k * (x + a / 2)); const c = qc, s = qs; quick(k * (x - a / 2)); return ((c - qc) ** 2 + (s - qs) ** 2) / 2; };
  /* Bessel functions of the first order. J1 gives the spot of light behind a round opening, both together the circular waves behind a gap */
  const far1 = (x, z, y) => [1 + y * (.183105e-2 + y * (-.3516396496e-4 + y * (.2457520174e-5 - y * .240337019e-6))), z * (.04687499995 + y * (-.2002690873e-3 + y * (.8449199096e-5 + y * (-.88228987e-6 + y * .105787412e-6))))];
  U.j1 = x => {
    const a = Math.abs(x); if (a < 8) { const y = x * x; return x * (72362614232 + y * (-7895059235 + y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 - y * 30.16036606))))) / (144725228442 + y * (2300535178 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y))))); }
    const z = 8 / a, q = a - 2.356194491, [p, r] = far1(a, z, z * z), v = Math.sqrt(.636619772 / a) * (Math.cos(q) * p - Math.sin(q) * r); return x < 0 ? -v : v;
  };
  U.y1 = x => {
    if (x < 8) { const y = x * x; return x * (-.4900604943e13 + y * (.127527439e13 + y * (-.5153438139e11 + y * (.7349264551e9 + y * (-.4237922726e7 + y * .8511937935e4))))) / (.249958057e14 + y * (.4244419664e12 + y * (.3733650367e10 + y * (.2245904002e8 + y * (.102042605e6 + y * (.3549632885e3 + y)))))) + .636619772 * (U.j1(x) * Math.log(x) - 1 / x); }
    const z = 8 / x, q = x - 2.356194491, [p, r] = far1(x, z, z * z); return Math.sqrt(.636619772 / x) * (Math.sin(q) * p + Math.cos(q) * r);
  };
  /* the spot of a point of light behind a round opening: v = pi × opening × sine of the angle / wavelength. The first dark ring is at v = 3.8317 */
  U.airy = v => v < 1e-4 ? 1 : (2 * U.j1(v) / v) ** 2;

  /* ---------- thin films ----------
     How much light of the wavelength w comes back from a film (thickness t, index n) between the materials n1 and n2. All bounces inside the film are counted. The signs of r1 and r2 are the half-wave turns at the two surfaces. */
  U.film = (t, n, w, n1, n2) => { const a = (n1 - n) / (n1 + n), b = (n - n2) / (n + n2), c = 2 * a * b * Math.cos(4 * PI * n * t / w); return (a * a + b * b + c) / (1 + a * a * b * b + c); };

  /* ---------- colors ----------
     Every color of the spectrum excites the eye in its own way (CIE 1931, as sums of bell curves after Wyman, Sloan and Shirley). MIX[i] = what one unit of this light adds to red, green and blue of a screen. All together are white. */
  const bell = (x, m, a, b) => Math.exp(-.5 * ((x - m) / (x < m ? a : b)) ** 2), NM = Array.from({ length: 71 }, (_, i) => 380 + 5 * i), MIX = (() => {
    const q = NM.map(w => { const X = 1.056 * bell(w, 599.8, 37.9, 31) + .362 * bell(w, 442, 16, 26.7) - .065 * bell(w, 501.1, 20.4, 26.2), Y = .821 * bell(w, 568.8, 46.9, 40.5) + .286 * bell(w, 530.9, 16.3, 31.1), Z = 1.217 * bell(w, 437, 11.8, 36) + .681 * bell(w, 459, 26, 13.8); return [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z]; }), all = [0, 1, 2].map(j => q.reduce((s, c) => s + c[j], 0)); return q.map(c => c.map((v, j) => v / all[j]));
  })();
  U.NM = NM;
  /* The color of white light after something has changed it: part(w) = how much of each wavelength is left. Gives amounts of red, green and blue light. What a screen can't show gets a little paler, not darker. */
  U.blend = part => { const o = [0, 0, 0]; NM.forEach((w, i) => { const p = part(w), c = MIX[i]; o[0] += p * c[0]; o[1] += p * c[1]; o[2] += p * c[2]; }); const m = Math.min(...o); return m < 0 ? o.map(v => v - m) : o; };
  /* how a soap film (n = 1.33) looks in white light: a table for 0 to 1,700 nm, 1 = as bright as a film can be */
  let films = null; U.blendFilm = h => { if (!films) films = Array.from({ length: 1701 }, (_, i) => U.blend(w => U.film(i, U.N.water, w, 1, 1) / .0771)); return films[lim(Math.round(h), 0, 1700)]; };
  /* the light of a laser or a lamp with one color, as amounts of red, green and blue: a trace of the two others, because every camera shows very bright light almost white */
  const hue = w => { const c = L.rgb(w); if (w > 510 && w < 580) c[0] = 255 * Math.pow((w - 510) / 70, 1.5); return c; }; /* a green laser is really green */
  U.pure = w => { const c = hue(w).map(v => Math.pow(v / 255, 2.2)), m = Math.max(...c); return c.map(v => .05 + .95 * v / m); };
  /* the same for a beam or a line on the screen */
  U.ink = w => hue(w).map(v => Math.round(v + (255 - v) * .2));
  /* how a screen shows an amount of light: 1 is bright, 4 is as white as it gets. The table has fine steps for weak light */
  const SHOW = Uint8ClampedArray.from({ length: 4097 }, (_, i) => Math.round(255 * Math.pow(1 - Math.exp(-10.4 * (i / 4096) ** 2), 1 / 2.2))), at = v => SHOW[v <= 0 ? 0 : v >= 4 ? 4096 : (Math.sqrt(v) * 2048) | 0];
  U.shown = c => c.map(at);
  const NOISE = (() => { const r = L.rng(27), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r() * 2 - 1; return a; })();

  /* ---------- pictures made point by point ---------- They are only worked out again when the key changes.
     U.wall: light on a wall. row(mm, o) writes the light at this place along the wall into o. Up and down it fades like a laser beam. k = px for one mm, o.x0 = where 0 mm is, o.flat = no fading, o.grain = how rough the wall looks */
  U.wall = () => {
    let cv = null, was = ''; return (g, x, y, w, h, key, k, row, o) => {
      o = o || {}; const q = Math.min(2, window.devicePixelRatio || 1), W = Math.max(2, Math.round(w * q)), H = Math.max(2, Math.round(h * q)), mid = o.x0 == null ? w / 2 : o.x0, n = o.grain == null ? .1 : o.grain; key += '|' + W + '|' + H + '|' + k;
      if (key !== was) {
        was = key; cv = cv || document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H), d = im.data, col = new Float32Array(3 * W), e = [0, 0, 0]; for (let i = 0; i < W; i++) { row(((i + .5) / q - mid) / k, e); col[3 * i] = e[0]; col[3 * i + 1] = e[1]; col[3 * i + 2] = e[2]; }
        for (let j = 0, p = 0; j < H; j++) { const v = o.flat ? 1 : Math.exp(-(((j + .5) / H * 2 - 1) ** 2) * 2.3); for (let i = 0; i < W; i++, p += 4) { const z = v * (1 + n * NOISE[(j & 63) << 6 | i & 63]), m = 3 * i; d[p] = at(col[m] * z); d[p + 1] = at(col[m + 1] * z); d[p + 2] = at(col[m + 2] * z); d[p + 3] = 255; } } c.putImageData(im, 0, 0);
      }
      g.drawImage(cv, x, y, w, h);
    };
  };
  /* U.sheet: any picture. f(x, y, o) writes the light at the place (x, y) in px into o. q = points for one px */
  U.sheet = () => {
    let cv = null, was = ''; return (g, x, y, w, h, key, f, q) => {
      q = q || 1; const W = Math.max(2, Math.round(w * q)), H = Math.max(2, Math.round(h * q)); key += '|' + W + '|' + H;
      if (key !== was) { was = key; cv = cv || document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H), d = im.data, o = [0, 0, 0]; for (let j = 0, p = 0; j < H; j++) for (let i = 0; i < W; i++, p += 4) { o[0] = o[1] = o[2] = 0; f((i + .5) * w / W, (j + .5) * h / H, o); const n = NOISE[(j & 63) << 6 | i & 63]; d[p] = at(o[0]) + n; d[p + 1] = at(o[1]) + n; d[p + 2] = at(o[2]) + n; d[p + 3] = 255; } c.putImageData(im, 0, 0); }
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, x, y, w, h); return cv;
    };
  };

  /* ---------- light and glass ---------- */
  /* A ray of light along the points. o: c = [r, g, b], a = how bright (0 to 1), w = width of its core */
  U.ray = (g, pts, o) => {
    o = o || {}; const c = o.c || U.white, a = o.a == null ? 1 : o.a, w = o.w || 2; if (a < .005) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
    const go = (k, s) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = s; g.lineWidth = k; g.stroke(); };
    go(w * 7, U.css(c, .055 * a)); go(w * 3.8, U.css(c, .11 * a)); go(w * 2, U.css(c, .28 * a)); go(w, U.css(c.map(v => v + (255 - v) * .45), .95 * a)); g.restore();
  };
  /* soft light around a point, without a visible edge */
  U.halo = (g, x, y, r, c, a) => { if (a < .004 || r < .5) return; const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 10; i++) { const k = i / 10; q.addColorStop(k, U.css(c, a * Math.pow(1 - k, 2.6))); } g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
  /* A body of glass. path(g) draws its outline, c = its tint. (x0, y0) to (x1, y1): where the light on it comes from and goes to */
  U.glass = (g, path, c, x0, y0, x1, y1, a) => { a = a || 1; g.save(); path(g); g.fillStyle = D.fade(g, x0, y0, x1, y1, [U.css(c, .34 * a), U.css(c, .13 * a), U.css(c, .22 * a)]); g.fill(); path(g); g.clip(); path(g); g.strokeStyle = U.css(c, .22); g.lineWidth = 10; g.stroke(); g.strokeStyle = U.css(c.map(v => v + (255 - v) * .5), .9); g.lineWidth = 2.6; g.stroke(); g.restore(); };
  /* A laser with its tip at (x, y) that shines in the direction a. o: l = length, c = color of its light */
  U.laser = (g, x, y, a, o) => { o = o || {}; const l = o.l || 56, r = l * .15; g.save(); g.translate(x, y); g.rotate(a); D.box(g, -l, -r, l * .86, 2 * r, 3, D.fade(g, 0, -r, 0, r, ['#8a90a8', '#3c4056', '#1d2030']), 'rgba(200,208,235,.45)', 1); D.box(g, -l * .15, -r * .62, l * .15, r * 1.24, 1.5, D.fade(g, 0, -r, 0, r, ['#dfe2ee', '#7d84a0', '#3a3e52'])); D.box(g, -l * .66, -r * .42, l * .2, r * .5, 2, o.c ? U.css(o.c) : '#ff5a5f'); g.restore(); };
  /* A picture that is painted once and then used again and again: w and h in page pixels, q = pixels for one of them */
  U.sprite = (w, h, q, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * q)); c.height = Math.max(1, Math.round(h * q)); const g = c.getContext('2d'); g.scale(c.width / w, c.height / h); draw(g, w, h); return c; };
  /* a double arrow for a length, with its name in the middle. o: c, s, side = distance of the name from the line, bg = the name covers the line */
  U.span = (g, x1, y1, x2, y2, text, o) => { o = o || {}; const c = o.c || '#dfe3ee', mx = (x1 + x2) / 2, my = (y1 + y2) / 2, up = Math.abs(x2 - x1) < Math.abs(y2 - y1); if (Math.hypot(x2 - x1, y2 - y1) > 12) { D.arrow(g, mx, my, x1, y1, c, 1.6); D.arrow(g, mx, my, x2, y2, c, 1.6); } else D.line(g, x1, y1, x2, y2, c, 2); if (text) D.text(g, text, mx + (up ? o.side || 9 : 0), my + (up ? 0 : o.side || -11), { a: up ? ((o.side || 9) < 0 ? 'right' : 'left') : 'center', s: o.s || 13, b: 650, c: o.tc || '#fff', halo: o.halo || '#000' }); };

  /* ---------- the bench ----------
     A laser stands below and shines up, through something narrow, onto a wall. The table is seen from above (stretched sideways), the wall from the front: first the brightness as a curve, then the light itself, then a ruler.
     Along the wall, 50 mm to each side of the middle can be seen. */
  U.HALF = 50; U.bench = (w, h, far) => {
    const sm = w < 600, k = (w / 2 - (sm ? 7 : 12)) / U.HALF, top = sm ? 5 : 8, ch = Math.round(h * .135), wy = top + ch + 5, wh = Math.round(h * .26), ry = wy + wh, rh = sm ? 21 : 23, ty = ry + rh, low = sm ? 40 : 46, kz = (h - ty - low - 6) / (far || 3); return { sm, w, h, k, cx: w / 2, top, ch, wy, wh, ry, rh, ty, kz, low, X: m => w / 2 + m * k, Z: z => ty + z * kz };
  };
  /* What the bench needs from an experiment. o: nm, z = distance to the wall in m, row(mm) = brightness on the wall, fog(mm, z, cell, wide) = brightness on the way (z in m from the slits, cell = mm from one painted point to the next, wide = the same for stripes that run slanted: they get fine up and down, too), key = when to work it out again, was(mm) = a second curve to compare with, mark = place of the mark in mm, tag = text at the mark, draw = the two painters U.wall and U.sheet, hold = U.keep() for the curve, beam = half the width of the laser beam in mm */
  U.onBench = (g, p, o) => {
    const { sm, w, h, k, cx, top, ch, wy, wh, ry, rh, ty, X } = p, c = U.pure(o.nm), ink = U.ink(o.nm), yp = p.Z(o.z), gain = o.gain || 1;
    /* light in thin fog, from the slits to the wall */
    const fh = yp - ty; if (o.fog && fh > 4) o.draw[1](g, 0, ty, w, fh, o.key + '|fog|' + p.kz.toFixed(2), (x, y, q) => { const z = (fh - y) / p.kz, v = .55 * gain * o.fog((x - cx) / k, z, (sm ? 1.7 : 2) / k, (sm ? 1.7 : 2) * Math.hypot(1, (x - cx) / (p.kz * z)) / k); q[0] = c[0] * v; q[1] = c[1] * v; q[2] = c[2] * v; }, sm ? .6 : .5);
    D.box(g, 0, wy - 2, w, wh + rh + 4, 0, '#0a0b11'); o.draw[0](g, 0, wy, w, wh, o.key + '|wall', k, (m, q) => { const v = gain * o.row(m); q[0] = c[0] * v; q[1] = c[1] * v; q[2] = c[2] * v; });
    /* the brightness as a curve */
    const Y = v => top + ch - Math.min(1.06, v) * (ch - 3), line = f => { const q = []; for (let x = 0; x <= w; x += .5) q.push([x, Y(f((x - cx) / k))]); return q; }, q = o.hold ? o.hold(o.key + '|' + w + '|' + h, () => line(o.row)) : line(o.row); D.line(g, 0, top + ch, w, top + ch, '#4a4e66', 1); if (o.was) D.path(g, line(o.was), 'rgba(255,255,255,.34)', 1.2, [4, 4]); g.beginPath(); g.moveTo(0, top + ch); q.forEach(z => g.lineTo(...z)); g.lineTo(w, top + ch); g.closePath(); g.fillStyle = U.css(ink, .2); g.fill(); D.path(g, q, U.css(ink), sm ? 1.5 : 1.8);
    if (q.slice(0, sm ? 150 : 170).every(z => z[1] > top + 17)) D.text(g, 'brightness', 7, top + 9, { s: 12.5, c: '#b9bdd0', halo: '#000' });
    /* the ruler, its zero in the middle */
    D.box(g, 0, ry, w, rh, 0, D.fade(g, 0, ry, 0, ry + rh, ['#e8d9b4', '#cbb684'])); const one = k > 5 ? 1 : 2.5; for (let m = -50; m <= 50 + 1e-6; m += one) { const t = Math.abs(m % 10) < .01 ? 9 : Math.abs(m % 5) < .01 ? 6.5 : 4; D.line(g, X(m), ry, X(m), ry + t, '#3a2c12', t > 8 ? 1.3 : .9); } for (let m = -40; m <= 40; m += 10) D.text(g, String(Math.abs(m)), X(m), ry + rh - 6.5, { a: 'center', s: 12.5, b: 650, c: '#2a1f0a' }); D.text(g, 'mm', 4, ry + rh - 6.5, { s: 12.5, b: 650, c: '#2a1f0a' });
    /* the laser and its beam */
    const tip = h - (sm ? 34 : 38); if (o.beam) { /* a wide beam: a lens has spread it */ const b = o.beam * k, y0 = h - (sm ? 14 : 17); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = D.fade(g, cx - b, 0, cx + b, 0, [[0, U.css(ink, 0)], [.16, U.css(ink, .5)], [.5, U.css(ink, .62)], [.84, U.css(ink, .5)], [1, U.css(ink, 0)]]); g.fillRect(cx - b, yp, 2 * b, y0 - yp); g.restore(); D.box(g, cx - b - 4, y0, 2 * b + 8, h - y0 + 6, 3, D.fade(g, cx - b, 0, cx + b, 0, ['#4a5068', '#c9cede', '#3c4158']), 'rgba(220,226,245,.5)', 1); D.box(g, cx - b, y0 - 2, 2 * b, 4, 2, U.css(ink)); }
    else { U.ray(g, [[cx, tip], [cx, yp]], { c: ink, w: sm ? 2.6 : 3.2 }); U.halo(g, cx, yp, 26, ink, .8); U.laser(g, cx, tip, -PI / 2, { l: sm ? 40 : 46, c: ink }); }
    /* the distance to the wall */
    if (o.z && o.far !== false) { const x = sm ? 13 : 30; U.span(g, x, ty + 3, x, yp, L.fix(o.z, 2) + ' m', { side: 8 }); }
    /* the mark */
    if (o.mark != null) { const x = X(o.mark), hy = ty + (sm ? 12 : 13); D.line(g, x, top, x, ry + rh, '#fff', 1.4); D.line(g, x, ry + rh, x, hy, '#fff', 1.4); D.handle(g, x, hy, 'x', { r: sm ? 9.5 : 10.5 }); if (o.tag) { g.font = '700 13.5px ' + D.FONT; const tw = g.measureText(o.tag).width, side = x + 18 + tw > w - 4 ? -1 : 1; D.text(g, o.tag, x + side * 17, hy + 1, { a: side > 0 ? 'left' : 'right', s: 13.5, b: 700, c: '#ffe9b0', halo: '#000' }); } }
  };
  /* the thing in the beam, seen from above: a plate with a tiny opening in the middle. r = half its length */
  U.plate = (g, x, y, r, gap) => { [-1, 1].forEach(s => D.box(g, s > 0 ? x + gap : x - r, y - 3.5, r - gap, 7, 1.5, D.fade(g, 0, y - 4, 0, y + 4, ['#d5d9ea', '#8b90a8', '#4d526b']))); };

  /* A figure with a slider under it. o: what L.figure takes, with draw(g, w, h, value). s: { min, max, step, at, name, text(value) } */
  U.figure = (host, o, s) => {
    let v = s.at; const box = el('div', {}), out = el('output', {}); host.append(box); const f = L.figure(box, { dark: true, ...o, draw: (g, w, h) => o.draw(g, w, h, v) }), r = el('input', { type: 'range', min: s.min, max: s.max, step: s.step, value: v, 'aria-label': s.name, oninput: () => { v = +r.value; put(); } });
    const put = () => { r.style.setProperty('--at', 100 * (v - s.min) / (s.max - s.min) + '%'); out.textContent = s.text(v); r.setAttribute('aria-valuetext', out.textContent); f.view.paint(); }; box.append(el('div', { class: 'fig-ctl' }, r, out)); put(); return f;
  };

  /* ---------- the picture on the front page ----------
     A wide laser beam falls on a plate with two slits. Thin fog shows straight waves that arrive and round waves that leave, and the stripes that they make on the wall. Every point is worked out from the two waves; they are drawn far too large.
     You look down from above and behind the laser, so each pixel is a ray that meets the fog or the wall. */
  const room = () => {
    let cv = null, im = null; const LAM = .165, WALL = 4.1, HIGH = 2.45, BACK = 2.3, PITCH = .635, cp = Math.cos(PITCH), sp = Math.sin(PITCH), c = U.pure(532), F0 = .96;
    /* from a place in the room to the picture: [x, y, px for one unit] */
    const put = (w, h, x, y, z) => { const Y = y - HIGH, Z = z + BACK, d = Z * cp - Y * sp, v = -(Y * cp + Z * sp) / d; return [w / 2 + x / d * F0 * h, h / 2 + v * F0 * h, F0 * h / d]; };
    return (g, w, h, t) => {
      const q = Math.min(1, 440 / w), W = Math.round(w * q), H = Math.round(h * q); if (!cv || cv.width !== W || cv.height !== H) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; im = cv.getContext('2d').createImageData(W, H); } const d = im.data, s = .72 * (1 + .2 * Math.sin(t * .42)), k = TAU / LAM, ph = t * 3.4, f = F0 * H, half = s / 2;
      /* brightness on the wall, worked out once for each column of places */
      const N = 800, X = 6.4, bar = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * X, a = Math.cos(k * (Math.hypot(x - half, WALL) - Math.hypot(x + half, WALL)) / 2); bar[i] = a * a * U.one(x / Math.hypot(x, WALL), .18, LAM) * 1.15; } const wall = x => { const i = (x / X + 1) / 2 * N; if (i < 0 || i >= N) return 0; const j = i | 0; return bar[j] + (bar[j + 1] - bar[j]) * (i - j); };
      for (let j = 0, o = 0; j < H; j++) { const v = (j + .5 - H / 2) / f, dy = -v * cp - sp, dz = cp - v * sp, tw = (WALL + BACK) / dz, yw = HIGH + tw * dy, on = yw > -.5 ? Math.exp(-yw * yw * 2.7) : 0, tf = dy < 0 ? -HIGH / dy : 0, z = tf * dz - BACK; for (let i = 0; i < W; i++, o += 4) {
        const u = (i + .5 - W / 2) / f; let b = on ? wall(u * tw) * on : 0;
        if (tf && z < WALL && z > -3) { const x = u * tf; if (z > 0) { const r1 = Math.hypot(x - half, z), r2 = Math.hypot(x + half, z), a = Math.cos(k * (r1 - r2) / 2), r = Math.hypot(x, z); b += a * a * U.one(x / r, .18, LAM) * Math.min(1.8, 1.5 / (r + .3)) * (.5 + .5 * Math.cos(k * (r1 + r2) / 2 - ph)); } else { const e = x / (s * .86); b += .62 * Math.exp(-e * e * e * e) * (.5 + .5 * Math.cos(k * z - ph)); } }
        const n = NOISE[(j & 63) << 6 | i & 63]; d[o] = at(b * c[0]) + n; d[o + 1] = at(b * c[1]) + n; d[o + 2] = at(b * c[2]) + n; d[o + 3] = 255;
      } } cv.getContext('2d').putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w, h);
      /* the plate with the two slits: it stands upright, so you see its back and its upper edge */
      const T = put(w, h, 0, .17, 0), B = put(w, h, 0, -.2, 0), kt = T[2], kb = B[2], R = .98, ink = U.ink(532), quad = (x0, x1, y0, y1, k0, k1) => { g.beginPath(); g.moveTo(w / 2 + x0 * k0, y0); g.lineTo(w / 2 + x1 * k0, y0); g.lineTo(w / 2 + x1 * k1, y1); g.lineTo(w / 2 + x0 * k1, y1); g.closePath(); }; quad(-R, R, T[1], B[1], kt, kb); g.fillStyle = D.fade(g, 0, T[1], 0, B[1], ['#6b7391', '#39405a', '#1a1e2e']); g.fill(); D.line(g, w / 2 - R * kt, T[1], w / 2 + R * kt, T[1], '#dfe5f8', Math.max(1.5, h * .006));
      [-1, 1].forEach(m => { const x = m * half; U.halo(g, w / 2 + x * kt, (T[1] + B[1]) / 2, kt * .24, ink, .9); quad(x - .022, x + .022, T[1] + 1, B[1], kt, kb); g.fillStyle = '#eaffea'; g.fill(); });
    };
  };

  L.unit({
    id: 'chapter-27', c: 27, title: 'Light as a Wave',
    lead: 'Can light plus light be dark? In six short stops you bend waves around corners, turn two beams into stripes, take the rainbow off a disc and find out who paints a soap bubble. At the end you measure how thick a hair is, with nothing but a laser and a ruler.',
    groups: [
      { title: 'Light bends around things', ids: ['around', 'slits', 'grating', 'narrow'] },
      { title: 'Colors without paint', ids: ['soap', 'polar', 'finale'] }
    ],
    formulas: [
      { title: 'Waves', rows: [
        ['*\u03bb* = ' + F('*v*', '*f*'), 'Wavelength = speed \u00f7 frequency. Good for sound, water and light. So also *f* = *v*/*\u03bb*.'],
        ['*\u03bb*_{n} = ' + F('*\u03bb*', '*n*'), 'Wavelength in a material with the index of refraction *n*. The frequency and the color stay.'],
        ['opening \u2248 *\u03bb*', 'The wave spreads to all sides. If the opening is much wider than *\u03bb*, the wave goes straight on.']] },
      { title: 'Two slits', rows: [
        ['difference = 0, 1*\u03bb*, 2*\u03bb* \u2026', 'Bright: crest meets crest (constructive interference).'],
        ['difference = \u00bd*\u03bb*, 1\u00bd*\u03bb* \u2026', 'Dark: crest meets trough (destructive interference).'],
        ['\u0394*y* = ' + F('*\u03bbL*', '*d*'), 'From one bright stripe to the next. *L*: distance to the wall, *d*: distance between the slits. For small angles. So also *\u03bb* = \u0394*y* \u00d7 *d*/*L*.']] },
      { title: 'Grating', rows: [
        ['*d* sin *\u03b8* = *m\u03bb*', 'Bright lines. *d*: from one line of the grating to the next, *\u03b8*: angle from straight on, *m*\u00a0= 1,\u00a02,\u00a03\u00a0\u2026'],
        ['*d* = ' + F('1 mm', 'lines per mm'), 'With 1 mm = 1,000,000 nm you get *d* in nanometers.']] },
      { title: 'One slit, a hair, a round opening', rows: [
        ['*y*_{1} = ' + F('*\u03bbL*', '*D*'), 'From the middle to the first dark place, behind a slit or a hair of the width *D*. The bright stripe is 2*y*_{1} wide. As an angle: *D* sin *\u03b8* = *\u03bb*.'],
        ['*\u03b8* = 1.22 ' + F('*\u03bb*', '*D*'), 'Smallest angle between two points that a round opening of the width *D* can separate (Rayleigh criterion). In radians.'],
        ['*\u03b8* = ' + F('width', 'distance'), 'A small angle in radians. 1 rad is about 57\u00b0.']] },
      { title: 'Thin films', rows: [
        ['turned: *n* gets larger', 'A wave that bounces off a material with a larger *n* is turned upside down.'],
        ['*t* = ' + F('*\u03bb*', '4*n*'), 'Thinnest film that is bright (one turn, as in a soap film), or thinnest layer that takes a reflection away (two turns).'],
        ['*t* = ' + F('*\u03bb*', '2*n*'), 'The other way around: thinnest dark soap film (apart from almost zero), or a useless layer.'],
        ['one stripe = ' + F('*\u03bb*', '2'), 'In a wedge of air, the gap grows by half a wave from one dark stripe to the next.']] },
      { title: 'Polarized light', rows: [
        ['*I* = \u00bd *I*_{0}', 'Light of a lamp or of the Sun behind the first sheet.'],
        ['*I* = *I*_{0} cos^{2}\u2009*\u03b8*', 'Polarized light behind a sheet. *\u03b8*: angle between the swing of the light and the axis of the sheet. 30\u00b0: 0.75, 45\u00b0: 0.50, 60\u00b0: 0.25, 90\u00b0: 0.'],
        ['tan *\u03b8*_{B} = ' + F('*n*_{2}', '*n*_{1}'), 'Brewster\u2019s angle: the light that bounces off is completely polarized.']] },
      { title: 'Numbers', rows: [
        ['speed of sound in air', '343 m/s'], ['speed of light in air', '3.00 \u00d7 10^{8} m/s'], ['1 nm', '10^{\u22129} m = 0.000001 mm'],
        ['colors', 'violet 400 nm, blue 450 nm, green 530 nm, yellow 580 nm, orange 610 nm, red 650 nm'],
        ['index *n*', 'air 1.00, ice 1.31, water and soap film 1.33, alcohol 1.36, layer on glass 1.38, oil 1.47, plexiglass 1.51, window glass 1.52, diamond 2.42'],
        ['Check of the calculator', 'sin\u00a030\u00b0 = 0.500, sin^{\u22121}\u00a00.500 = 30\u00b0, tan\u00a045\u00b0 = 1.00. If not, set it to degrees (DEG).']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, own = (title, ...x) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), ...x)), mm = x => L.fix(x, 3) + ' mm', say = s => el('p', { html: L.mk(s) });
      const y = kept('slits', 'lab2'), d = kept('grating', 'lab2'), h = kept('finale', 'lab1'), f = kept('finale', 'lab2'); if (U.youngBook && (y.pts || []).length) { U.youngBook.solved = !!y.found; L.notebookReport(host, U.youngBook, y.pts, 'My stripes behind two slits'); if (y.found) host.append(say('The mystery laser: I found <b>' + L.fix(y.found, 0) + ' nm</b>. Its maker says ' + y.true + ' nm.')); }
      if (d.track && U.discs) { const two = U.discs(); own('The tracks of two discs', L.table('The tracks of two discs', ['Disc', 'Angle of the first beam', 'From track to track', 'It is a'], ['A', 'B'].filter(k => d.track[k]).map(k => [k, L.fix((d.angle || {})[k], 1) + '\u00b0', L.fix(d.track[k], 0) + ' nm', two[k] === 'cd' ? 'CD' : 'DVD']))); }
      if (h.found && U.hairs) { const H = U.hairs(); own('Three hairs, measured with light', L.table('Three hairs, measured with light', ['Hair', 'My result', 'Micrometer', 'Difference'], [1, 2, 3].filter(k => h.found[k]).map(k => [String(k), mm(h.found[k]), mm(H[k - 1]), L.fix(100 * Math.abs(h.found[k] / H[k - 1] - 1), 0) + '%']))); }
      if (f.foil) own('A foil, measured with stripes', say('I counted ' + f.n + ' dark stripes. So the foil is about <b>' + L.fix(f.foil, 0) + ' nm</b> thick, or ' + L.fix(f.foil / 1e6, 4) + ' mm.'));
    },

    /* The front page: light from two slits in a dark room. The distance of the slits slowly changes, so the stripes on the wall move apart and together. */
    hero(host) { const draw = room(); L.scene(host, { at: 4, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A dark room. A green laser shines through a plate with two slits. Behind it the light spreads like a fan, with small waves running outward, and on the wall it makes a row of bright and dark stripes. The stripes slowly move apart and together.', draw: (g, w, h, t) => draw(g, w, h, t) }); },
    /* a picture without words, for the list of chapters: a soap film that is black at the top */
    cover(g, w, h) {
      const sheet = U.sheet(), q = L.rng(5), S = Array.from({ length: 7 }, () => [q() * 1.2 - .1, .25 + .75 * q(), .1 + .16 * q(), (q() < .5 ? -1 : 1) * (.6 + 1.1 * q())]); sheet(g, 0, 0, w, h, w + '|' + h, (a, b, o) => {
        let x = a / w, y = b / h; S.forEach(([sx, sy, r, k]) => { const dx = (x - sx) * w / h, dy = y - sy, e = Math.exp(-(dx * dx + dy * dy) / (r * r)), an = k * e, c = Math.cos(an), s = Math.sin(an); x = sx + (dx * c - dy * s) * h / w; y = sy + dx * s + dy * c; }); const z = y + .035 * Math.sin(5 * x + 1) + .018 * Math.sin(11 * x + 4 * y), t = 5 + 900 * Math.max(0, z - .1) ** 1.12, c = U.blendFilm(t); o[0] = .66 * c[0]; o[1] = .66 * c[1]; o[2] = .66 * c[2]; }, 2);
    }
  });
})();
