/* Chapter 26: what the chapter is called, how its stops are grouped, the formula sheet and the picture on the front page.
   What the stops share is here too: glowing rays, lenses, an eye that is cut open, pictures out of focus, and the three kinds of cones. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, el = L.el, TAU = D.TAU, PI = Math.PI;

  const U = L.c26 = { white: [255, 246, 226], gold: [255, 206, 110], sky: [150, 205, 255], rose: [255, 122, 128] };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));
  U.css = (c, a) => 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')';
  /* the power of a lens with its sign and unit: +3.00 D, \u22122.00 D, 0.00 D */
  U.dpt = (x, dec) => { const s = L.fix(x, dec == null ? 2 : dec); return (+x.toFixed(dec == null ? 2 : dec) > 0 ? '+' + s : s) + '\u00a0D'; };
  /* a length in cm below one meter and in m above it, always with three digits */
  U.len = m => m < .9995 ? L.num(m * 100) + ' cm' : L.num(m) + ' m';
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .03 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 80 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && a[1] !== b[1] && near(a[0], b[0]))))); return q;
  };

  /* ---------- light and glass ---------- */
  /* A ray of light along the points. o: c = [r, g, b], a = how bright (0 to 1), w = width of its core */
  U.ray = (g, pts, o) => {
    o = o || {}; const c = o.c || U.white, a = o.a == null ? 1 : o.a, w = o.w || 2; if (a < .005) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
    const go = (k, s) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = s; g.lineWidth = k; g.stroke(); };
    go(w * 7, U.css(c, .055 * a)); go(w * 3.8, U.css(c, .11 * a)); go(w * 2, U.css(c, .28 * a)); go(w, U.css(c.map(v => v + (255 - v) * .45), .95 * a)); g.restore();
  };
  /* the space between two rays, filled with faint light */
  U.fan = (g, a, b, c, k) => { g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); a.concat(b.slice().reverse()).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = U.css(c, k); g.fill(); g.restore(); };
  /* soft light around a point, without a visible edge */
  U.halo = (g, x, y, r, c, a) => { if (a < .004 || r < .5) return; const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 10; i++) { const k = i / 10; q.addColorStop(k, U.css(c, a * Math.pow(1 - k, 2.6))); } g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
  /* A body of glass. path(g) draws its outline, c = its tint. (x0, y0) to (x1, y1): where the light on it comes from and goes to */
  U.glass = (g, path, c, x0, y0, x1, y1, a) => { a = a || 1; g.save(); path(g); g.fillStyle = D.fade(g, x0, y0, x1, y1, [U.css(c, .34 * a), U.css(c, .13 * a), U.css(c, .22 * a)]); g.fill(); path(g); g.clip(); path(g); g.strokeStyle = U.css(c, .22); g.lineWidth = 10; g.stroke(); g.strokeStyle = U.css(c.map(v => v + (255 - v) * .5), .9); g.lineWidth = 2.6; g.stroke(); g.restore(); };
  /* A thin lens from the side: half its height r, bulge b of each side in the middle (minus: thinner in the middle), least = its thickness where it is thinnest */
  U.lens = (g, x, y, r, b, o) => {
    o = o || {}; const e = o.least || 3, p = q => { q.beginPath(); const m = b >= 0 ? e / 2 : e / 2 - b; q.moveTo(x - m, y - r); q.lineTo(x + m, y - r); q.quadraticCurveTo(x + m + 2 * b, y, x + m, y + r); q.lineTo(x - m, y + r); q.quadraticCurveTo(x - m - 2 * b, y, x - m, y - r); q.closePath(); };
    U.glass(g, p, o.c || U.sky, x - Math.abs(b) - e, y, x + Math.abs(b) + e, y, o.a || 1.1);
  };
  /* a picture that is painted once and then used again and again: w and h in page pixels, q = pixels for one of them */
  U.sprite = (w, h, q, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * q)); c.height = Math.max(1, Math.round(h * q)); const g = c.getContext('2d'); g.scale(c.width / w, c.height / h); draw(g, w, h); return c; };
  /* keeps what was worked out last, until the key changes */
  U.keep = () => { let was = null, v = null; return (key, make) => { if (key !== was) { v = make(); was = key; } return v; }; };

  /* A candle, 5 cm tall with its flame, around (x, y); k = px for one cm */
  U.candle = (g, x, y, k, o) => {
    o = o || {}; const w = 1.5 * k, top = y - .3 * k, h = 2.8 * k; if (o.halo) U.halo(g, x, top - .9 * k, 4.6 * k, [255, 170, 80], .4 * o.halo);
    D.box(g, x - w / 2, top, w, h, w * .1, D.fade(g, x - w / 2, 0, x + w / 2, 0, ['#8a7b64', '#f3e6cb', '#cdbb98', '#8f8068'])); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = D.fade(g, 0, top, 0, top + 1.7 * k, ['rgba(255,150,60,.62)', 'rgba(255,140,50,0)']); g.fillRect(x - w / 2, top, w, 1.7 * k); g.restore();
    g.beginPath(); g.ellipse(x, top + .04 * k, w * .5, .13 * k, 0, 0, TAU); g.fillStyle = '#ffd9a0'; g.fill(); D.line(g, x, top, x, top - .34 * k, '#2a1c12', Math.max(1, .1 * k));
    const f = (s, dy, c) => { const H = 2.05 * k * s, W = .5 * k * s, y0 = top - .14 * k - dy * k; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x - W * 1.5, y0 - H * .16, x - W * .8, y0 - H * .55, x, y0 - H); g.bezierCurveTo(x + W * .8, y0 - H * .55, x + W * 1.5, y0 - H * .16, x, y0); g.fillStyle = c; g.fill(); };
    g.save(); g.globalCompositeOperation = 'lighter'; f(1, 0, D.fade(g, 0, top - 2.2 * k, 0, top, ['rgba(255,120,30,.55)', 'rgba(255,160,50,.95)', 'rgba(255,120,40,.6)'])); f(.7, .04, 'rgba(255,190,80,.85)'); f(.42, .06, 'rgba(255,240,200,.95)'); f(.2, 0, 'rgba(110,150,255,.8)'); g.restore();
  };

  /* ---------- a picture out of focus ----------
     Every point of the picture becomes a small copy of the pupil: a disc, or an ellipse when the eye bends light differently in two directions.
     The copies are added up as amounts of light, not as values of the screen. Row by row this is one difference of two sums, so it is fast.
     src = the sharp picture (a canvas), w, h = its size on the page. o: rx, ry = half axes of the copy in px, a = direction of rx in radians, gray = one color is enough,
     tint = [r, g, b] of white paper, hot = the brightest parts are really this much brighter than the screen shows, dark = black around the picture (otherwise its edge goes on), gain = how much longer the light is collected, most = cells across the copy, ops = how much work is allowed */
  const TO = Float32Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 2.2)), BACK = Uint8ClampedArray.from({ length: 4097 }, (_, i) => Math.round(255 * Math.pow(i / 4096, 1 / 2.2)));
  U.blur = (src, w, h, o) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1), N = o.gray ? 1 : 3, ax = o.rx, ay = o.ry == null ? o.rx : o.ry, big = Math.max(ax, ay, .01), q = Math.max(Math.min(dpr, (o.most || 12) / big, Math.cbrt((o.ops || 5e6) / (2 * big * N * w * h))), 40 / Math.max(w, h)), W = Math.max(6, Math.round(w * q)), H = Math.max(6, Math.round(h * q)), can = document.createElement('canvas');
    /* m: a small bright flame must not get lost when the cells are large, so its light is collected from m x m finer ones */
    const m = o.dark ? lim(Math.floor(dpr / q), 1, 8) : 1, w2 = W * m, h2 = H * m; can.width = w2; can.height = h2; const g = can.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; if (o.dark) { g.fillStyle = '#000'; g.fillRect(0, 0, w2, h2); } g.drawImage(src, 0, 0, w2, h2); if (big * q < .45 && !o.tint) return can;
    const d = g.getImageData(0, 0, w2, h2).data, rx = Math.max(.75, ax * q), ry = Math.max(.75, ay * q), c = Math.cos(o.a || 0), s = Math.sin(o.a || 0), A = c * c / (rx * rx) + s * s / (ry * ry), B = c * s * (1 / (rx * rx) - 1 / (ry * ry)), C = s * s / (rx * rx) + c * c / (ry * ry), top = Math.ceil(Math.sqrt(A / (A * C - B * B))), rows = []; let area = 0;
    for (let j = -top; j <= top; j++) { const z = B * B * j * j - A * (C * j * j - 1); if (z <= 0) continue; const half = Math.sqrt(z) / A, mid = -B * j / A; rows.push([j, .5 + mid - half, .5 + mid + half]); area += 2 * half; }
    const pad = Math.ceil(Math.max(...rows.map(r => Math.max(-r[1], r[2])))) + 2, M = W + 2 * pad, V = new Float32Array(M * H), P = new Float64Array((M + 1) * H), sum = new Float32Array(W), hot = o.hot || 0, full = 4096 * (o.gain || 1) / area, res = [];
    for (let n = 0; n < N; n++) {
      for (let y = 0; y < H; y++) {
        const v0 = y * M; for (let x = 0; x < W; x++) { let v = 0; for (let b = 0; b < m; b++) for (let a = 0, i = ((y * m + b) * w2 + x * m) * 4 + n; a < m; a++, i += 4) { const z = TO[d[i]]; v += hot ? z + hot * z * z * z * z : z; } V[v0 + pad + x] = v / (m * m); }
        if (!o.dark) { V.fill(V[v0 + pad], v0, v0 + pad); V.fill(V[v0 + pad + W - 1], v0 + pad + W, v0 + M); } for (let x = 0, p0 = y * (M + 1); x < M; x++) P[p0 + x + 1] = P[p0 + x] + V[v0 + x];
      }
      const out = res[n] = new Uint8ClampedArray(W * H);
      for (let y = 0; y < H; y++) {
        sum.fill(0); rows.forEach(([j, a, b]) => { let yy = y + j; if (yy < 0 || yy >= H) { if (o.dark) return; yy = yy < 0 ? 0 : H - 1; } const i1 = Math.floor(a), f1 = a - i1, i2 = Math.floor(b), f2 = b - i2, v1 = yy * M + pad + i1, v2 = yy * M + pad + i2, p1 = yy * (M + 1) + pad + i1, p2 = yy * (M + 1) + pad + i2; for (let x = 0; x < W; x++) sum[x] += P[p2 + x] - P[p1 + x] + f2 * V[v2 + x] - f1 * V[v1 + x]; });
        for (let x = 0; x < W; x++) out[y * W + x] = BACK[Math.min(4096, Math.max(0, Math.round(sum[x] * full)))];
      }
    }
    can.width = W; can.height = H; const im = g.createImageData(W, H), e = im.data, t = o.tint || [255, 255, 255]; for (let i = 0, j = 0; i < W * H; i++, j += 4) { for (let n = 0; n < 3; n++) e[j + n] = N === 1 ? res[0][i] * t[n] / 255 : res[n][i]; e[j + 3] = 255; } g.putImageData(im, 0, 0); return can;
  };

  /* ---------- an eye that is cut open ----------
     All lengths in cm, measured from the middle of its lens. The cornea begins at -0.5, the retina is at +2.00 as in the calculations (or at len, for an eye that is too long or too short). */
  const FRONT = -.5, CR = .78, PC = 35; /* where the cornea begins, the radius of its curve, and its share of the 50 D */
  U.lensOf = P => { const u = lim((P - 50) / 10, -.3, 1.4); return { t1: .16 + .055 * u, t2: .2 + .055 * u, r1: 1.05 - .5 * u, r2: .63 - .14 * u, h: .46 - .014 * u }; };
  const cornea = y => FRONT + CR - Math.sqrt(Math.max(0, CR * CR - y * y));
  const wall = len => { const a = (len + .4) / 2; return { cx: len - a, a, b: 1.2, x: y => len - a + a * Math.sqrt(Math.max(0, 1 - y * y / 1.44)) }; };
  /* Follows one ray. It starts at the point p, hits the first surface at the height y, and at every surface it turns toward the next place where the light of this point would meet (or away from it, if that place is on the other side).
     S: [[x of the surface at the height y, place where the light would meet after it], ...] */
  U.path = (p, y, S) => {
    const pts = [p]; S.forEach(([X], i) => { if (!i) p = [X(y), y]; else { const was = S[i - 1][1], m = (was[1] - p[1]) / (was[0] - p[0]); let q = p[1]; for (let k = 0; k < 6; k++) q = p[1] + m * (X(q) - p[0]); p = [X(q), q]; } pts.push(p); }); return pts;
  };
  /* The surfaces of an eye with the power P for light from the point O = [x, y] that comes from the real distance 1/V (V in 1/m, 0 = far away). After the last surface all rays of this point meet at the distance 1/(P - V) from the lens. */
  U.eyeSurf = (O, V, P) => {
    const l = U.lensOf(P), m = O[1] / O[0], at = s => [s, m * s], s1 = FRONT + 100 / (PC - V), v1 = 100 / s1, v3 = P - V; return { l, meet: at(100 / v3), S: [[cornea, at(s1)], [y => -l.t1 + y * y / (2 * l.r1), at(200 / (v1 + v3))], [y => l.t2 - y * y / (2 * l.r2), at(100 / v3)]] };
  };
  /* Draws light from the point O through the eye to the retina. E: { x, y, k, len }, o: c, ys = heights at the cornea, w, a, fill, before = surfaces in front of the eye (glasses) */
  U.shine = (g, E, O, V, P, o) => {
    const q = U.eyeSurf(O, V, P), S = (o.before || []).concat(q.S), I = q.meet, W = wall(E.len || 2), T = p => [E.x + p[0] * E.k, E.y + p[1] * E.k], all = o.ys.map(y => { const pts = U.path(O, y, S), p = pts[pts.length - 1], m = (I[1] - p[1]) / (I[0] - p[0]); let e = p[1]; for (let k = 0; k < 8; k++) e = p[1] + m * (W.x(e) - .03 - p[0]); pts.push([W.x(e) - .03, e]); return pts; });
    if (o.fill && all.length > 1) { const cut = all.map(p => p.slice()); if (I[0] < W.x(0) - .06) { /* the rays cross before the retina: two pieces */ const a = cut[0], b = cut[cut.length - 1], ea = a.pop(), eb = b.pop(); a.push(I); b.push(I); U.fan(g, a.map(T), b.map(T), o.c, o.fill); U.fan(g, [I, ea].map(T), [I, eb].map(T), o.c, o.fill); } else U.fan(g, cut[0].map(T), cut[cut.length - 1].map(T), o.c, o.fill); }
    all.forEach(p => U.ray(g, p.map(T), { c: o.c, w: o.w || 1.6, a: o.a })); if (I[0] > W.x(0) + .05 && o.dash !== false) all.forEach(p => { const e = p[p.length - 1]; if (Math.abs(e[1] - I[1]) > .012) D.line(g, ...T(e), ...T(I), U.css(o.c, .6), 1.2, [4, 4]); }); return { meet: T(I), ends: all.map(p => T(p[p.length - 1])), I };
  };
  /* The eye itself. part 'back' is drawn before the light, part 'front' after it. o: P, pupil (cm), nerve: false, muscle 0..1 */
  U.eye = (g, E, part, o) => {
    o = o || {}; const { x, y, k } = E, W = wall(E.len || 2), X = v => x + v * k, Y = v => y + v * k, l = U.lensOf(o.P || 50), r = (o.pupil || .6) / 2, a0 = 2.62; /* the white of the eye ends where the cornea begins */
    if (part === 'back') {
      const n1 = [W.x(.43), .43], n2 = [W.x(.65), .65]; /* the nerve leaves where the blind spot is, 12 to 19 degrees beside the middle of the view */
      if (o.nerve !== false) { g.beginPath(); g.moveTo(X(n1[0] - .05), Y(n1[1])); g.quadraticCurveTo(X(n1[0] + .22), Y(n1[1] + .02), X(n1[0] + .44), Y(n1[1] + .15)); g.lineTo(X(n2[0] + .36), Y(n2[1] + .24)); g.quadraticCurveTo(X(n2[0] + .16), Y(n2[1] + .1), X(n2[0] - .05), Y(n2[1])); g.closePath(); g.fillStyle = D.fade(g, X(n1[0]), 0, X(n1[0] + .44), 0, ['#ecd6a4', '#7d6a48']); g.fill(); }
      g.beginPath(); g.ellipse(X(W.cx), y, W.a * k, W.b * k, 0, 0, TAU); const f = g.createRadialGradient(X(W.cx + .2), y - .25 * k, .1 * k, X(W.cx), y, 1.25 * k); f.addColorStop(0, '#1b2136'); f.addColorStop(.75, '#0e1222'); f.addColorStop(1, '#1b1420'); g.fillStyle = f; g.fill();
      /* the clear water between cornea and iris */
      g.beginPath(); for (let i = -12; i <= 12; i++) { const h = i / 12 * .6; i === -12 ? g.moveTo(X(cornea(h)), Y(h)) : g.lineTo(X(cornea(h)), Y(h)); } g.closePath(); g.fillStyle = 'rgba(130,180,240,.2)'; g.fill();
      /* the retina, with its red blood vessels, and the white wall */
      g.lineCap = 'round'; g.beginPath(); g.ellipse(X(W.cx), y, W.a * k - .045 * k, W.b * k - .045 * k, 0, -1.95, 1.95); g.strokeStyle = '#7a2a30'; g.lineWidth = .11 * k; g.stroke(); g.beginPath(); g.ellipse(X(W.cx), y, W.a * k - .1 * k, W.b * k - .1 * k, 0, -1.95, 1.95); g.strokeStyle = '#ff9d86'; g.lineWidth = Math.max(1.6, .045 * k); g.stroke();
      g.beginPath(); g.ellipse(X(W.cx), y, W.a * k, W.b * k, 0, -a0, a0); g.strokeStyle = '#e6eaf4'; g.lineWidth = Math.max(2.4, .075 * k); g.stroke(); g.lineCap = 'butt'; if (o.nerve !== false) { g.beginPath(); g.moveTo(X(n1[0] - .13), Y(n1[1])); g.lineTo(X(n1[0] + .05), Y(n1[1] + .01)); g.lineTo(X(n2[0] + .05), Y(n2[1] + .01)); g.lineTo(X(n2[0] - .13), Y(n2[1] - .02)); g.closePath(); g.fillStyle = '#ecd6a4'; g.fill(); } return;
    }
    /* the lens: it hangs in a ring of muscle, on thin threads */
    const m = o.muscle || 0; [-1, 1].forEach(s => { const mx = X(-.05), my = Y(s * (.83 - .05 * m)); for (let i = -1; i <= 1; i++) D.line(g, mx + i * .05 * k, my - s * .1 * k, X(i * .06), Y(s * l.h), 'rgba(214,220,240,.5)', 1); g.beginPath(); g.moveTo(X(-.17), Y(s * .63)); g.quadraticCurveTo(X(.1), Y(s * (.6 - .07 * m)), X(.36), Y(s * 1.06)); g.quadraticCurveTo(X(.04), Y(s * .94), X(-.17), Y(s * .63)); g.closePath(); g.fillStyle = D.mixed('#8c3f46', '#ff6f6a', .25 + .75 * m); g.fill(); });
    const path = q => { q.beginPath(); const n = 14; for (let i = -n; i <= n; i++) { const h = l.h * i / n, v = -l.t1 + h * h / (2 * l.r1); i === -n ? q.moveTo(X(v), Y(h)) : q.lineTo(X(v), Y(h)); } const e1 = -l.t1 + l.h * l.h / (2 * l.r1), e2 = l.t2 - l.h * l.h / (2 * l.r2); q.quadraticCurveTo(X((e1 + e2) / 2), Y(l.h * 1.09), X(e2), Y(l.h)); for (let i = n; i >= -n; i--) { const h = l.h * i / n; q.lineTo(X(l.t2 - h * h / (2 * l.r2)), Y(h)); } q.quadraticCurveTo(X((e1 + e2) / 2), Y(-l.h * 1.09), X(e1), Y(-l.h)); q.closePath(); };
    U.glass(g, path, [170, 212, 255], X(-.2), y, X(.25), y, 1.25);
    /* the iris with the pupil in it */
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(X(-.24), Y(s * .66)); g.quadraticCurveTo(X(-.29), Y(s * (.66 + r) / 2), X(-.265), Y(s * r)); g.lineTo(X(-.225), Y(s * r)); g.quadraticCurveTo(X(-.2), Y(s * (.66 + r) / 2), X(-.15), Y(s * .68)); g.closePath(); g.fillStyle = D.fade(g, 0, Y(s * .66), 0, Y(s * r), ['#2c5c9c', '#58a0e6']); g.fill(); });
    /* the cornea, a clear dome */
    g.beginPath(); for (let i = -14; i <= 14; i++) { const h = i / 14 * .6; i === -14 ? g.moveTo(X(cornea(h)), Y(h)) : g.lineTo(X(cornea(h)), Y(h)); } g.strokeStyle = 'rgba(178,212,250,.95)'; g.lineWidth = Math.max(2, .06 * k); g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt';
  };
  U.wall = wall;

  /* ---------- the three kinds of cones ----------
     How strongly a cone answers to one unit of light, compared with its best wavelength (formula by T. D. Lamb, 1995). Best wavelengths: 420, 534 and 564 nm. */
  const answer = (nm, best) => { const x = best / nm; return 1 / (Math.exp(70 * (.880 - x)) + Math.exp(28.5 * (.924 - x)) + Math.exp(-14.1 * (1.104 - x)) + .655); };
  U.BEST = [420, 534, 564]; U.cones = nm => U.BEST.map(b => answer(nm, b));

  /* ---------- the big eye of the front page ----------
     Its colored ring is painted once as a strip (around x along), with fibers made of noise. Then it is laid around the pupil in narrow slices, so the pupil can get wider and narrower and the fibers follow. */
  const strip = (() => {
    let c = null; return () => {
      if (c) return c; const W = 960, H = 140, r = L.rng(26), ease = v => v * v * (3 - 2 * v), net = (a, b) => { const q = Array.from({ length: a * (b + 1) }, r); return (u, v) => { const x = (u % 1 + 1) % 1 * a, y = lim(v, 0, .9999) * b, i = Math.floor(x), j = Math.floor(y), f = ease(x - i), k = ease(y - j), at = (m, n) => q[n * a + m % a]; return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - k) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * k; }; }, wave = net(26, 3), fine = net(330, 3), mid = net(140, 3), big = net(48, 4), edge = net(64, 1), hole = net(34, 5);
      const C = [[0, 30, 14, 4], [.04, 150, 84, 26], [.14, 226, 158, 66], [.3, 206, 158, 82], [.4, 104, 156, 124], [.56, 46, 146, 164], [.76, 36, 104, 182], [.91, 18, 48, 108], [1, 4, 8, 22]], tone = v => { let i = 1; while (i < C.length - 1 && v > C[i][0]) i++; const a = C[i - 1], b = C[i], f = lim((v - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * f); };
      c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data; for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) { const v = y / (H - 1), u = x / W + .012 * (wave(x / W, v) - .5), n = .5 * fine(u, v) + .32 * mid(u, v) + .26 * big(u, v), t = tone(lim(v + .12 * (edge(u, 0) - .5) * (v < .6 ? 1 : .3), 0, 1)), dark = lim((.36 - hole(u, v)) / .36, 0, 1), k = (.24 + 1.55 * Math.pow(n, 1.5)) * (v > .2 ? 1 - .5 * dark * dark * Math.min(1, (v - .2) * 5) : 1); for (let j = 0; j < 3; j++) d[o + j] = t[j] * k; d[o + 3] = 255; } g.putImageData(im, 0, 0); return c;
    };
  })();
  /* a small galaxy, mirrored in the pupil */
  const swirl = (() => { let c = null; return () => c || (c = U.sprite(300, 300, 1, g => { const r = L.rng(11); g.translate(150, 150); g.globalCompositeOperation = 'lighter'; U.halo(g, 0, 0, 120, [150, 170, 255], .4); U.halo(g, 0, 0, 44, [255, 226, 190], .9); [0, PI].forEach(p => { for (let i = 0; i < 900; i++) { const t = r(), a = p + t * 6.6, e = 14 * Math.exp(t * 2.15), s = 3 + 15 * t, x = Math.cos(a) * e + (r() + r() - 1) * s, y = Math.sin(a) * e + (r() + r() - 1) * s; D.dot(g, x, y, .5 + 1.1 * r(), r() < .16 ? 'rgba(255,150,190,.7)' : 'rgba(190,210,255,' + (.25 + .55 * r()) + ')'); if (i % 14 === 0) U.halo(g, x, y, 9 + 8 * t, [120, 150, 255], .2); } }); })); })();
  /* x, y = middle, R = radius of the iris, rp = radius of the pupil, t = time */
  U.iris = (g, x, y, R, rp, t) => {
    const s = strip(), N = 520, da = TAU / N, w = R * da * 1.5, sw = s.width / N; g.save(); g.translate(x, y); g.imageSmoothingEnabled = true; for (let i = 0; i < N; i++) { g.rotate(da); g.drawImage(s, Math.min(i * sw, s.width - sw), 0, sw, s.height, -w / 2, rp - 1, w, R - rp + 1); } g.restore();
    let f = g.createRadialGradient(x, y, R * .72, x, y, R * 1.02); f.addColorStop(0, 'rgba(2,4,12,0)'); f.addColorStop(.75, 'rgba(2,4,12,.4)'); f.addColorStop(1, 'rgba(2,4,12,.95)'); g.fillStyle = f; g.beginPath(); g.arc(x, y, R * 1.02, 0, TAU); g.fill(); f = g.createRadialGradient(x, y, rp * .9, x, y, rp * 1.22); f.addColorStop(0, 'rgba(1,2,6,1)'); f.addColorStop(1, 'rgba(1,2,6,0)'); g.fillStyle = f; g.beginPath(); g.arc(x, y, rp * 1.24, 0, TAU); g.fill(); D.dot(g, x, y, rp, '#010207');
    g.save(); g.beginPath(); g.arc(x, y, rp * .97, 0, TAU); g.clip(); const q = L.rng(9); for (let i = 0; i < 46; i++) { const a = q() * TAU, d = Math.sqrt(q()) * rp, k = .4 + .6 * Math.sin(t * (.5 + q()) + q() * 9) ** 2; D.dot(g, x + Math.cos(a) * d, y + Math.sin(a) * d, (.4 + .8 * q()) * Math.max(1, rp / 60), 'rgba(226,234,255,' + (.25 + .6 * k) + ')'); } g.translate(x + rp * .08, y + rp * .1); g.rotate(-.5); g.scale(1, .55); g.rotate(-t * .05); g.globalCompositeOperation = 'lighter'; g.drawImage(swirl(), -rp * .78, -rp * .78, rp * 1.56, rp * 1.56); g.restore();
    /* a lamp is mirrored in the wet cornea */
    g.save(); g.translate(x - R * .37, y - R * .4); g.rotate(-.7); g.scale(1, .62); f = g.createRadialGradient(0, 0, 0, 0, 0, R * .13); f.addColorStop(0, 'rgba(255,255,255,.95)'); f.addColorStop(.62, 'rgba(244,250,255,.88)'); f.addColorStop(1, 'rgba(220,235,255,0)'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, R * .13, 0, TAU); g.fill(); g.restore(); U.halo(g, x - R * .36, y - R * .4, R * .34, [200, 220, 255], .35); U.halo(g, x + R * .42, y + R * .5, R * .3, [120, 170, 255], .16);
  };
  /* the whole eye with its lids, in the dark */
  U.gaze = (g, w, h, x, y, R, rp, t) => {
    const a = R * 1.72, up = R * .93, dn = R * .86, open = q => { q.beginPath(); q.moveTo(x - a, y + R * .16); q.bezierCurveTo(x - a * .62, y - up * 1.02, x - a * .2, y - up * 1.32, x + a * .1, y - up * 1.2); q.bezierCurveTo(x + a * .52, y - up * 1.02, x + a * .84, y - up * .34, x + a * 1.02, y + R * .02); q.bezierCurveTo(x + a * .66, y + dn * 1.02, x + a * .1, y + dn * 1.32, x - a * .3, y + dn * 1.08); q.bezierCurveTo(x - a * .66, y + dn * .86, x - a * .86, y + R * .4, x - a, y + R * .16); q.closePath(); };
    U.halo(g, x, y, R * 2.7, [60, 90, 190], .2); g.save(); open(g); g.clip(); const f = g.createRadialGradient(x, y, R * .9, x, y, a * 1.05); f.addColorStop(0, '#5f6d96'); f.addColorStop(.45, '#36405f'); f.addColorStop(1, '#0c0f1c'); g.fillStyle = f; g.fillRect(x - a - 4, y - R * 1.5, 2 * a + 12, 3 * R); U.iris(g, x, y, R, rp, t); g.fillStyle = D.fade(g, 0, y - up * 1.2, 0, y - R * .2, ['rgba(1,2,8,.92)', 'rgba(1,2,8,.5)', 'rgba(1,2,8,0)']); g.fillRect(x - a, y - R * 1.4, 2 * a + 8, R * 1.3); g.fillStyle = D.fade(g, 0, y + dn * .7, 0, y + dn * 1.25, ['rgba(1,2,8,0)', 'rgba(1,2,8,.6)']); g.fillRect(x - a, y + dn * .7, 2 * a + 8, R); g.restore();
    open(g); g.strokeStyle = D.fade(g, x - a, 0, x + a, 0, ['rgba(120,150,230,.1)', 'rgba(170,200,255,.6)', 'rgba(140,170,240,.25)']); g.lineWidth = Math.max(1.4, R * .016); g.stroke();
    /* lashes: they start at the upper lid and curve outward */
    const B = (p0, p1, p2, p3, u) => { const v = 1 - u; return [0, 1].map(j => v * v * v * p0[j] + 3 * v * v * u * p1[j] + 3 * v * u * u * p2[j] + u * u * u * p3[j]); }, L1 = [[x - a, y + R * .16], [x - a * .62, y - up * 1.02], [x - a * .2, y - up * 1.32], [x + a * .1, y - up * 1.2]], L2 = [L1[3], [x + a * .52, y - up * 1.02], [x + a * .84, y - up * .34], [x + a * 1.02, y + R * .02]], z = L.rng(14); g.lineCap = 'round'; for (let i = 0; i < 54; i++) { const u = (i + .5 + (z() - .5) * .7) / 54, p = u < .5 ? B(...L1, u * 2) : B(...L2, u * 2 - 1), e = (u - .44) * 1.9, l = R * (.15 + .17 * Math.sin(PI * lim(u, .06, .98))) * (.8 + .4 * z()), q = -PI / 2 + e; if (u < .06) continue; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo(p[0] + Math.cos(q + .25 * Math.sign(e || 1)) * l * .6, p[1] + Math.sin(q) * l * .45, p[0] + Math.cos(q) * l + e * l * .3, p[1] + Math.sin(q) * l); g.strokeStyle = 'rgba(' + (z() < .3 ? '150,180,245,.42' : '70,88,140,.6') + ')'; g.lineWidth = Math.max(1, R * .014); g.stroke(); } g.lineCap = 'butt';
  };

  L.unit({
    id: 'chapter-26', c: 26, title: 'Eyes, Microscopes and Telescopes',
    lead: 'How can one eye show you a mountain and, a moment later, the phone in your hand? In six short stops you test your own eyes, fit glasses, mix colors, and look through a microscope and a telescope. At the end you are an optician for a day, and three customers need the right lenses.',
    groups: [
      { title: 'Your eyes', ids: ['eye', 'glasses', 'cones'] },
      { title: 'Better than eyes', ids: ['micro', 'tele', 'blur', 'finale'] }
    ],
    formulas: [
      { title: 'The eye', rows: [
        ['*P* = ' + F('1', '*d*_{o}') + ' + ' + F('1', '*d*_{i}'), 'Power that the eye needs, in diopters (D). *d*_{o} is the distance of the object, *d*_{i} the distance from the lens to the image on the retina, 0.0200 m. Both in meters.'],
        ['*d*_{o} = ' + F('1', '*P* − 50.0 D'), 'The nearest distance that an eye with the largest power *P* sees sharply.'],
        [F('*h*_{i}', '*h*_{o}') + ' = ' + F('*d*_{i}', '*d*_{o}'), 'Height of the image over height of the object. The image is upside down.']] },
      { title: 'Lenses and glasses', rows: [
        ['*P* = ' + F('1', '*f*'), 'Power of a lens in diopters, with its focal length *f* in meters. Plus: it brings light together. Minus: it spreads it.'],
        ['*P* = −' + F('1', 'far point'), 'Lens for a nearsighted eye. The lens sits on the eye, and the far point is in meters.'],
        ['*P* = ' + F('1', '0.250 m') + ' − ' + F('1', 'near point'), 'Lens for reading at 25.0 cm. The near point is in meters.']] },
      { title: 'Color', rows: [
        ['three answers = one color', 'The brain gets only the answers of the three kinds of cones. Different light with the same three answers has the same color.'],
        ['answer = amount × answer to one unit', 'For a mix of lights, the answers of one kind of cone are added.']] },
      { title: 'Microscope', rows: [
        ['*m* = *m*_{o} × *m*_{e}', 'Total magnification: objective times eyepiece.'],
        ['size in the image = *m* × real size', 'And the other way around: real size = size in the image divided by *m*.'],
        ['*d* = ' + F('0.61 *λ*', '*NA*'), 'Smallest distance between two points that can still be separated. *λ* is the wavelength, *NA* the numerical aperture of the objective.']] },
      { title: 'Telescope', rows: [
        ['*M* = −' + F('*f*_{o}', '*f*_{e}'), 'Angular magnification: focal length of the objective over that of the eyepiece. Minus: upside down. For the eyepiece: *f*_{e} = *f*_{o}/*M*, without the sign.'],
        ['*L* = *f*_{o} + *f*_{e}', 'Distance from one lens to the other.'],
        [F('light 1', 'light 2') + ' = (' + F('opening 1', 'opening 2') + ')^{2}', 'Collected light. It also holds for a telescope and the pupil, or for a lens with a ring in front of it.']] },
      { title: 'Faults of lenses', rows: [
        ['*P* = (*n* − 1) *K*', 'Power of a thin lens in air for one color. *n* is the index of refraction for this color, and *K* depends on how strongly the sides are curved.']] },
      { title: 'Numbers', rows: [
        ['from lens to retina', '2.00 cm'], ['relaxed healthy eye', '50.0 D'], ['near point of a healthy eye', '25.0 cm, with 54.0 D. Young eyes reach 10 cm.'],
        ['best wavelengths of the cones', '420 nm, 534 nm and 564 nm'], ['*NA* of our objectives', '4×: 0.10, 10×: 0.25, 40×: 0.65, 100× with oil: 1.25'],
        ['1 D', '1 per meter'], ['1 µm', '0.001 mm = 1,000 nm'], ['1″ (second of arc)', '1/3,600 of a degree']] }
    ],

    /* What the student measured, and the lenses for the three customers. */
    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, made = kept('finale', 'lab1').made || {}, C = U.customers ? U.customers() : [];
      if (U.focusBook) L.notebookReport(host, U.focusBook, kept('eye', 'lab1').pts, 'How strong my model eye had to be');
      if (Object.keys(made).length) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'Lenses for my three customers' }), L.table('Lenses for my three customers', ['Customer', 'Far point', 'Near point', 'My lens'], C.map((c, i) => [i + 1 + ', ' + c.job, c.far ? U.len(c.far / 100) : 'far away', c.near ? U.len(c.near / 100) : 'close enough', made[i + 1] ? made[i + 1].filter(z => z != null).map(z => U.dpt(z)).join(' and ') : 'not done']))));
    },

    /* The front page: an eye in the dark that looks at the stars. The pupil slowly gets wider and narrower. */
    hero(host) {
      L.scene(host, {
        at: 5, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A large eye in the dark. Its iris glows in gold, green and blue. The pupil slowly gets wider and narrower, and a spiral galaxy and stars are mirrored in it.',
        draw(g, w, h, t) { const R = Math.min(h * .37, w * .262), rp = R * (.36 + .055 * Math.sin(t * .55) + .012 * Math.sin(t * 1.7)); U.gaze(g, w, h, w / 2, h * .555, R, rp, t); }
      });
    },
    /* a picture without words, for the list of chapters: the iris from close up */
    cover(g, w, h) { const R = Math.max(h * .66, w * .4); g.fillStyle = '#02040c'; g.fillRect(0, 0, w, h); U.halo(g, w / 2, h / 2, R * 1.6, [80, 110, 200], .35); U.iris(g, w / 2, h * .52, R, R * .37, 6); }
  });
})();
