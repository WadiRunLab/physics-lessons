/* Unit 7: what its stops share (a gas made of molecules, a glass cylinder with a piston), how they are grouped, the formula sheet, the front page and the report. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, METAL = ['#5a5f77', '#c4c9da', '#3f4358'];

  const U = L.u7 = { R: L.k.gas, k: L.k.kB, NA: L.k.NA, ZERO: 273 };
  U.kelvin = c => c + U.ZERO; U.celsius = k => k - U.ZERO;
  /* the root mean square speed in m/s; M in g/mol */
  U.rms = (M, T) => Math.sqrt(3 * U.R * T / (M / 1000));
  U.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  U.WORK = '#7df0b2'; /* work is drawn green in every stop, heat orange */
  /* a color between two others, as #rrggbb, so that D.shade can still work with it */
  U.mix = (a, b, u) => '#' + [1, 3, 5].map(i => { const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16); return Math.round(p + (q - p) * U.clamp(u, 0, 1)).toString(16).padStart(2, '0'); }).join('');
  /* 12345 as 12,345 */
  U.thou = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ',');
  /* a number that is known exactly, without zeros at its end: 31.5, 2,520 */
  U.put = v => (v < 0 ? '\u2212' : '') + String(+Math.abs(v).toFixed(4)).replace(/^\d+/, m => m.replace(/\B(?=(\d{3})+$)/g, ','));
  /* Draws a problem again if two of its mistakes, or a mistake and the answer, give nearly the same number. So a message always fits the mistake. */
  U.clear = make => (r, k) => { let q, n = 0; const ok = () => { const v = [q.ans, ...(q.traps || []).map(t => t[0])]; return v.every((a, i) => v.every((b, j) => j <= i || Math.abs(a - b) > Math.max(.045 * Math.max(Math.abs(a), Math.abs(b)), 2.2 * (q.abs || 0)))); }; do q = make(r, k); while (!ok() && ++n < 200); return q; };

  /* ---------- a gas ----------
     A box full of molecules. They fly straight, bounce off the walls and off each other, and never lose energy. The box is also deep, so one can pass in front of another.
     The speeds are real ones in m/s, spread the way Maxwell found. The screen shows them slowed down: px is how many pixels per second stand for 1 m/s.
     Places run from 0 to 1 along each side of the box. When a piston moves, it carries the molecules along. */
  const TONE = ['#3a6dff', '#5aa2ff', '#b5dcff', '#fff0d6', '#ffb65c', '#ff7a3a', '#ff4630'], balls = {};
  /* color of a speed: u = 0 slow and blue, u = 1 fast and red */
  U.tone = u => { const q = U.clamp(u, 0, .9999) * (TONE.length - 1), i = Math.floor(q); return D.mixed(TONE[i], TONE[i + 1], q - i); };
  /* a small glowing ball of one color. Each color is painted once and then only copied, so hundreds of them stay fast. */
  U.ball = c => {
    if (balls[c]) return balls[c]; const n = document.createElement('canvas'), rgb = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).slice(0, 3).map(Number), k = (a, f) => 'rgba(' + rgb.map(v => Math.round(v * (f || 1))).join(',') + ',' + a + ')'; n.width = n.height = 64;
    const g = n.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32), f = g.createRadialGradient(28, 27, 1, 32, 32, 13); q.addColorStop(0, k(.55)); q.addColorStop(.4, k(.2)); q.addColorStop(1, k(0)); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    f.addColorStop(0, '#fff'); f.addColorStop(.45, k(1)); f.addColorStop(1, k(1, .62)); D.dot(g, 32, 32, 12.5, f); return balls[c] = n;
  };
  U.Gas = class {
    constructor(n, M, T, key) { this.M = M; this.T = T; this.r = L.rng(L.hash(key || 'gas')); this.all = []; this.hits = []; this.count(n); this.settle(); }
    one(o) { const s = Math.sqrt(U.R * this.T / (this.M / 1000)), r = this.r, v = () => L.gauss(r) * s; return { x: r(), y: r(), z: r(), u: v(), v: v(), w: v(), ...o }; }
    count(n, o) { while (this.all.length < n) this.all.push(this.one(o)); if (this.all.length > n) this.all.length = n; }
    /* so few molecules are never quite average: set them right, so that the average of v squared is 3RT/M and the gas as a whole stands still */
    settle() { const a = this.all, n = a.length; if (n < 2) return; ['u', 'v', 'w'].forEach(k => { const m = a.reduce((s, q) => s + q[k], 0) / n; a.forEach(q => { q[k] -= m; }); }); const f = U.rms(this.M, this.T) / Math.sqrt(a.reduce((s, q) => s + q.u * q.u + q.v * q.v + q.w * q.w, 0) / n); a.forEach(q => { q.u *= f; q.v *= f; q.w *= f; }); }
    /* another temperature or another gas: every speed changes by the same factor */
    heat(T, M) { M = M || this.M; const f = Math.sqrt(T / this.T * this.M / M); if (f === 1) return; this.T = T; this.M = M; this.all.forEach(q => { q.u *= f; q.v *= f; q.w *= f; }); }
    speeds() { return this.all.map(q => Math.hypot(q.u, q.v, q.w)); }
    /* dt in s; w, h the box in pixels. o: px, r (radius of a molecule), deep, meet: false lets them pass through each other */
    step(dt, w, h, o) {
      const a = this.all, n = a.length, r = o.r || 3, W = w - 2 * r, H = h - 2 * r, Z = o.deep || Math.min(w, h) * .7, k = o.px * dt, s0 = Math.sqrt(U.R * this.T / (this.M / 1000)), hits = this.hits; hits.forEach(q => { q.t += dt; }); while (hits.length && hits[0].t > .45) hits.shift();
      const wall = (q, x, v, side, along) => { let p = q[x]; if (p < 0) { q[x] = Math.min(1, -p); q[v] = Math.abs(q[v]); } else if (p > 1) { q[x] = Math.max(0, 2 - p); q[v] = -Math.abs(q[v]); } else return; if (side) hits.push({ side: p < 0 ? side[0] : side[1], at: q[along], f: Math.min(2, Math.abs(q[v]) / s0), t: 0 }); };
      a.forEach(q => { q.x += q.u * k / W; q.y += q.v * k / H; q.z += q.w * k / Z; wall(q, 'x', 'u', 'lr', 'y'); wall(q, 'y', 'v', 'tb', 'x'); wall(q, 'z', 'w'); });
      if (o.meet === false) return; const d = 2 * r, d2 = d * d;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const p = a[i], q = a[j], x = (p.x - q.x) * W; if (x > d || x < -d) continue; const y = (p.y - q.y) * H; if (y > d || y < -d) continue; const z = (p.z - q.z) * Z, s = x * x + y * y + z * z; if (s > d2 || !s) continue;
        const c = ((p.u - q.u) * x + (p.v - q.v) * y + (p.w - q.w) * z) / s; if (c >= 0) continue; /* they are already on their way apart */
        p.u -= c * x; p.v -= c * y; p.w -= c * z; q.u += c * x; q.v += c * y; q.w += c * z; /* two equal balls trade the part of the motion along the line between them */
      }
    }
    /* o: as for step, and top (the speed that is drawn red), c (one fixed color, or a function of the molecule), tail (length of the tail in s) */
    draw(g, x, y, w, h, o) {
      const r = o.r || 3, top = o.top || 1100, tail = o.tail == null ? .11 : o.tail; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineCap = 'round';
      this.all.forEach(q => {
        const k = .72 + .5 * q.z, X = x + r + q.x * (w - 2 * r), Y = y + r + q.y * (h - 2 * r), c = typeof o.c === 'function' ? o.c(q) : o.c || U.tone(Math.round(Math.hypot(q.u, q.v, q.w) / top * 24) / 24), s = r * k * 5.1;
        if (tail) { g.globalAlpha = .34 * k; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - q.u * o.px * tail, Y - q.v * o.px * tail); g.strokeStyle = c; g.lineWidth = r * k * 1.15; g.stroke(); } g.globalAlpha = .55 + .45 * q.z; g.drawImage(U.ball(c), X - s / 2, Y - s / 2, s, s);
      }); g.globalAlpha = 1; g.lineCap = 'butt'; g.restore();
    }
    /* a soft light on the wall wherever a molecule has just hit it */
    glow(g, x, y, w, h, o) { g.globalCompositeOperation = 'lighter'; this.hits.forEach(q => { const a = (1 - q.t / .45) * .32 * q.f, X = q.side === 'l' ? x : q.side === 'r' ? x + w : x + q.at * w, Y = q.side === 't' ? y : q.side === 'b' ? y + h : y + q.at * h; D.glow(g, X, Y, (o && o.r) || 13, [255, 206, 120], a); }); g.globalCompositeOperation = 'source-over'; }
  };

  /* ---------- a glass cylinder on its side ----------
     closed on the left by a metal cap, open on the right, with a piston. x: inside of the cap, end: the open end, y and h: the inside from top to bottom, at: the face of the piston. Two steps, so that the gas comes in between. */
  U.tube = (g, q) => { const { x, end, y, h } = q; D.box(g, x - 2, y - 3, end - x + 2, h + 6, 3, D.fade(g, 0, y - 3, 0, y + h + 3, [[0, 'rgba(170,196,255,.34)'], [.1, 'rgba(90,116,190,.13)'], [.5, 'rgba(16,22,48,.55)'], [.9, 'rgba(90,116,190,.13)'], [1, 'rgba(170,196,255,.3)']])); };
  U.tubeFront = (g, q, o) => {
    const { x, end, y, h, at } = q, mid = y + h / 2, th = q.th || 18, rod = Math.max(9, h * .1); o = o || {};
    /* rod and piston, with two dark seals */
    D.box(g, at + th - 2, mid - rod / 2, (o.out || end + 40) - at - th, rod, 2, D.fade(g, 0, mid - rod / 2, 0, mid + rod / 2, METAL)); D.box(g, at, y, th, h, 2, D.fade(g, 0, y, 0, y + h, [[0, '#444960'], [.22, '#d9dded'], [.55, '#8a90a8'], [1, '#2b2e40']])); [.34, .68].forEach(k => { g.fillStyle = 'rgba(12,13,22,.8)'; g.fillRect(at + th * k - 1.3, y, 2.6, h); });
    /* the light on the glass */
    D.line(g, x, y - 2, end, y - 2, 'rgba(214,226,255,.8)', 2); D.line(g, x, y + h + 2, end, y + h + 2, 'rgba(214,226,255,.6)', 2); D.box(g, x + 8, y + h * .07, end - x - 20, Math.max(3, h * .045), 3, D.fade(g, x, 0, end, 0, ['rgba(255,255,255,.04)', 'rgba(255,255,255,.3)', 'rgba(255,255,255,.1)', 'rgba(255,255,255,.24)', 'rgba(255,255,255,.03)']));
    D.box(g, x - 15, y - 9, 15, h + 18, 3, D.fade(g, 0, y - 9, 0, y + h + 9, [[0, '#4c5168'], [.2, '#dfe3f0'], [.6, '#7c829b'], [1, '#2e3144']])); D.box(g, end - 5, y - 6, 7, h + 12, 2, D.fade(g, 0, y - 6, 0, y + h + 6, [[0, '#4c5168'], [.2, '#c8cde0'], [1, '#34374a']]));
  };
  /* its scale in liters, under the glass. k: pixels for one liter */
  U.liters = (g, q, k, max, o) => { o = o || {}; for (let v = 0; v <= max; v++) { const X = q.x + v * k; D.line(g, X, q.y + q.h + 5, X, q.y + q.h + 11, '#aeb4ca', 1.3); if (v) D.text(g, v + (v === max && !o.sm ? ' L' : ''), X, q.y + q.h + 21, { a: 'center', s: 13, c: o.c }); } if (o.sm) D.text(g, 'L', q.x + max * k + 13, q.y + q.h + 21, { s: 13, c: o.c }); };

  /* the same standing up, closed below by a metal plate. x: its middle, w: inner width, top: the open end, base: the inside of the bottom, at: the underside of the piston */
  const SIDE = ['#444960', '#d9dded', '#8a90a8', '#2b2e40'], across = (g, a, b) => D.fade(g, a, 0, b, 0, [[0, SIDE[0]], [.22, SIDE[1]], [.55, SIDE[2]], [1, SIDE[3]]]);
  U.pot = (g, q) => { const a = q.x - q.w / 2, b = q.x + q.w / 2; D.box(g, a - 3, q.top, q.w + 6, q.base - q.top + 2, 3, D.fade(g, a - 3, 0, b + 3, 0, [[0, 'rgba(170,196,255,.34)'], [.1, 'rgba(90,116,190,.13)'], [.5, 'rgba(16,22,48,.55)'], [.9, 'rgba(90,116,190,.13)'], [1, 'rgba(170,196,255,.3)']])); };
  U.potFront = (g, q, o) => {
    const { x, w, top, base, at } = q, a = x - w / 2, b = x + w / 2, th = q.th || 16, rod = Math.max(9, w * .08), up = o && o.up != null ? o.up : -20; o = o || {};
    if (at != null) { if (!o.bare) D.box(g, x - rod / 2, up, rod, at - th - up + 2, 2, across(g, x - rod / 2, x + rod / 2)); D.box(g, a, at - th, w, th, 2, across(g, a, b)); [.34, .68].forEach(k => { g.fillStyle = 'rgba(12,13,22,.8)'; g.fillRect(a, at - th * k - 1.3, w, 2.6); }); }
    D.line(g, a - 2, top, a - 2, base, 'rgba(214,226,255,.75)', 2); D.line(g, b + 2, top, b + 2, base, 'rgba(214,226,255,.6)', 2); D.box(g, a + w * .06, top + 12, Math.max(3, w * .035), base - top - 26, 3, D.fade(g, 0, top, 0, base, ['rgba(255,255,255,.04)', 'rgba(255,255,255,.3)', 'rgba(255,255,255,.1)', 'rgba(255,255,255,.22)', 'rgba(255,255,255,.03)']));
    D.box(g, a - 7, top - 3, w + 14, 7, 2, across(g, a - 7, b + 7)); D.box(g, a - 10, base, w + 20, q.foot || 11, 3, across(g, a - 10, b + 10));
  };

  /* ---------- a hot-air balloon, to scale ----------
     Its skin is 19.3 m high and 15.4 m wide and holds 2,200 m^3. s runs from 0 at the mouth to 1 at the top, and U.skin(s) is the radius there in m. */
  const BH = 19.3, BR = 7.7, BM = 1.6, BS = .55, BU = 4.6, RIBS = [...Array(12)].map((_, i) => BS * i / 12).concat([...Array(15)].map((_, i) => BS + (1 - BS) * Math.sin(Math.PI / 2 * i / 14)));
  U.skin = s => s < BS ? BM + (BR - BM) * Math.sin(Math.PI / 2 * Math.max(0, s) / BS) : BR * Math.sqrt(Math.max(0, 1 - ((s - BS) / (1 - BS)) ** 2));
  U.BALLOON = { h: BH, r: BR, under: BU }; U.CLOTH = [['#1d3f8f', '#2f86c4', '#e6d6a4', '#2f86c4'], ['#1f6b57', '#e0b040', '#d9692f', '#e0b040']];
  /* the molecules in it. Places in m, measured from the middle of the mouth. Those that have to go leave through the mouth. */
  U.Flock = class {
    constructor(n, key) { this.r = L.rng(L.hash(key)); this.all = []; this.out = []; this.count(n); }
    one() { const r = this.r, a = r() * 6.283, v = .55 + .9 * r(); let x, y; do { x = (r() * 2 - 1) * BR; y = r() * BH; } while (Math.abs(x) > U.skin(y / BH) - .5 || y < .6); return { x, y, u: Math.cos(a) * v, v: Math.sin(a) * v }; }
    count(n) { const a = this.all; while (a.length < n) a.push(this.one()); while (a.length > n) { let j = 0; a.forEach((q, i) => { if (q.y < a[j].y) j = i; }); const q = a.splice(j, 1)[0]; this.out.push({ x: q.x, y: q.y, t: 0, k: this.r() < .5 ? -1 : 1, f: .6 + .8 * this.r() }); } }
    step(dt, speed) {
      this.all.forEach(q => { q.x += q.u * speed * dt; q.y += q.v * speed * dt; if (q.y < .5) { q.y = .5; q.v = Math.abs(q.v); } else if (q.y > BH - .6) { q.y = BH - .6; q.v = -Math.abs(q.v); } const skin = y => Math.max(.1, U.skin(y / BH) - .45), R = skin(q.y), over = Math.abs(q.x) - R; if (over > 0) { /* straight back from the skin, like light from a mirror */ const s = q.x < 0 ? -1 : 1, m = (skin(q.y + .1) - skin(q.y - .1)) / .2, l = Math.hypot(1, m), a = s / l, b = -m / l, d = over / l, out = q.u * a + q.v * b; q.x -= a * d; q.y -= b * d; if (out > 0) { q.u -= 2 * out * a; q.v -= 2 * out * b; } } });
      this.out.forEach(q => { q.t += dt; }); this.out = this.out.filter(q => q.t < 1.3);
    }
    /* x, y: the middle of the mouth, k: pixels for one meter, c: their color */
    draw(g, x, y, k, c) { const b = U.ball(c), s = Math.max(2.1, k * .19) * 5.1, put = (X, Y, a) => { g.globalAlpha = a; g.drawImage(b, x + X * k - s / 2, y - Y * k - s / 2, s, s); }; this.all.forEach(q => put(q.x, q.y, .95)); this.out.forEach(q => { const u = Math.min(1, q.t / .4), z = Math.max(0, q.t - .4); put(q.x + (q.k * 1.9 - q.x) * u + q.k * z * 5 * q.f, q.y * (1 - u) - z * 3.4 * q.f, 1 - z / .9); }); g.globalAlpha = 1; }
  };
  /* o: x (its middle), y (the bottom of the basket), k (pixels for one meter), lit (light inside, 0 to 1), flame (0 to 1), people, cloth (four colors), t, inside(mouth): draws what is in it */
  U.balloon = (g, o) => {
    const { x, y, k } = o, my = y - BU * k, pt = (a, s) => [x + a * U.skin(s) * k, my - s * BH * k], G = 10, lit = o.lit || 0, side = (a, back) => (back ? RIBS.slice().reverse() : RIBS).map(s => pt(a, s)), shape = (a, b) => { g.beginPath(); side(a).concat(side(b, true)).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }, CLOTH = o.cloth || ['#8f1d3a', '#cc4f2a', '#e39a3c', '#cc4f2a'];
    D.glow(g, x, my - BH * k * .42, BR * k * 1.75, [255, 150, 70], .16 + .3 * lit); for (let i = 0; i < G; i++) { const at = q => Math.sin(Math.PI * (q / G - .5)); shape(at(i), at(i + 1)); g.fillStyle = D.shade(CLOTH[i % 4], -.62 + .34 * Math.cos(Math.PI * ((i + .5) / G - .5))); g.fill(); }
    g.save(); shape(-1, 1); g.clip(); D.glow(g, x, my - 1.5 * k, BH * k * .8, [255, 206, 120], .22 + .5 * lit); g.fillStyle = D.fade(g, x - BR * k, 0, x + BR * k, 0, [[0, 'rgba(0,0,0,.4)'], [.2, 'rgba(255,255,255,.10)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.5)']]); g.fillRect(x - BR * k, my - BH * k, 2 * BR * k, BH * k);
    for (let i = 1; i < G; i++) D.path(g, side(Math.sin(Math.PI * (i / G - .5))), 'rgba(255,232,196,.2)', 1); [.3, .55, .8].forEach(s => { const [a, Y] = pt(-1, s), r = U.skin(s) * k; g.beginPath(); g.ellipse(x, Y, r, r * .07, 0, Math.PI, 2 * Math.PI); g.strokeStyle = 'rgba(255,232,196,.2)'; g.lineWidth = 1; g.stroke(); }); g.restore();
    if (o.inside) o.inside(x, my); D.path(g, side(-1).concat(side(1, true)), 'rgba(255,226,184,.55)', 1.3);
    /* skirt, ropes, burner, basket */
    const bt = y - 1.25 * k, bw = 1.15 * k; g.beginPath(); g.moveTo(x - BM * k, my); g.lineTo(x + BM * k, my); g.lineTo(x + 1.4 * k, my + .8 * k); g.lineTo(x - 1.4 * k, my + .8 * k); g.closePath(); g.fillStyle = D.mixed('#4a1220', '#c4662a', .7 * lit); g.fill(); [-1, 1].forEach(q => { D.line(g, x + q * 1.4 * k, my + .8 * k, x + q * bw, bt, '#a08a70', Math.max(1, k * .07)); D.line(g, x + q * .45 * k, my + 2.2 * k, x + q * bw * .8, bt, '#77808f', Math.max(1, k * .08)); });
    D.box(g, x - .5 * k, my + 1.95 * k, k, .42 * k, 1, '#aeb4ca'); if (o.flame > .02) D.flame(g, x, my + 1.95 * k, 4.7 * k * o.flame, o.t || 0);
    const n = o.people || 0, SHIRT = ['#7fa8e8', '#e8a07f', '#9fd08a', '#e8cf7f', '#c79ae8']; for (let i = 0; i < n; i++) { const X = x + (n === 1 ? 0 : (i / (n - 1) - .5) * 1.6 * k); D.box(g, X - .2 * k, bt - .36 * k, .4 * k, .5 * k, k * .1, SHIRT[i % 5]); D.dot(g, X, bt - .52 * k, Math.max(1.7, .17 * k), '#e3b48f'); }
    D.box(g, x - bw, bt, 2 * bw, 1.25 * k, Math.max(1, k * .12), D.fade(g, x - bw, 0, x + bw, 0, ['#5a3c22', '#a9763f', '#5a3c22'])); for (let i = 1; i < 4; i++) D.line(g, x - bw, bt + 1.25 * k * i / 4, x + bw, bt + 1.25 * k * i / 4, 'rgba(40,24,12,.5)', 1); D.line(g, x - bw - 1, bt, x + bw + 1, bt, '#d2a068', Math.max(1.4, k * .13));
  };
  /* a wide valley in the evening. y: the horizon in pixels, sink: how far the hills have already gone down, in pixels */
  U.valley = (g, w, h, y, sink) => {
    const s = sink || 0, r = L.rng(9), H = y + s, RANGE = [['#6b4a69', .13, 5, 9, 0], ['#3f3059', .15, 7, 13, .16], ['#1d1d3c', .13, 6, 17, .4]]; g.fillStyle = D.fade(g, 0, 0, 0, H, [[0, '#050a1c'], [.36, '#121b42'], [.64, '#3d2f5c'], [.85, '#94484f'], [1, '#ec9a4c']]); g.fillRect(0, 0, w, h); D.stars(g, w, y * .5, w < 600 ? 22 : 50, 'dusk'); D.glow(g, w * .7, H, w * .36, [255, 190, 110], .6);
    RANGE.forEach(([c, a, p, q, d], i) => { const b = H + d * (h - y) * .9 + s * i * .5, A = a * h * .42; g.beginPath(); g.moveTo(0, h); for (let X = 0; X < w + 8; X += 8) { const u = X / w; g.lineTo(X, b - A * (.5 + .5 * Math.sin(u * p + i * 2.1)) - A * .3 * Math.sin(u * q + i)); } g.lineTo(w + 8, h); g.closePath(); g.fillStyle = D.fade(g, 0, b - A, 0, h, [c, D.shade(c, -.45)]); g.fill(); });
    for (let i = 0; i < 16; i++) D.dot(g, r() * w, H + (h - y) * (.5 + .42 * r()) + s, .8 + r() * .7, 'rgba(255,210,130,.75)');
  };

  L.unit({
    id: 'unit-7', n: 7, title: 'Gases and Thermodynamics',
    lead: 'What makes a gas push, why do engines waste so much heat, and why does milk never leave the coffee again by itself? In six stops you squeeze, heat and weigh gases, watch their molecules, and run an engine and a refrigerator. At the end you work out how hot the air must be to lift a balloon off the ground.',
    groups: [
      { title: 'Gases', ids: ['gas', 'moles', 'molecules'] },
      { title: 'Heat and work', ids: ['first', 'engine', 'fridge', 'finale'] }
    ],
    formulas: [
      { title: 'Temperature', rows: [
        ['kelvin = \u00b0C + 273', 'Every *T* in this unit is in kelvin. Only a difference of temperatures is the same on both scales.']] },
      { title: 'Gases', rows: [
        ['*PV* = *NkT*', 'Ideal gas law for *N* molecules. Absolute pressure in Pa, volume in m^{3}, temperature in kelvin.'],
        ['*PV* = *nRT*', 'The same law for *n* moles. With kPa and liters it works too.'],
        [F('*P*_{1}*V*_{1}', '*T*_{1}') + ' = ' + F('*P*_{2}*V*_{2}', '*T*_{2}'), 'The same gas before and after. What does not change drops out.'],
        ['*P*_{1}*V*_{1} = *P*_{2}*V*_{2}', 'When the temperature stays the same.'],
        [F('*P*_{1}', '*T*_{1}') + ' = ' + F('*P*_{2}', '*T*_{2}'), 'When the volume stays the same, as in a closed bottle.'],
        [F('*V*_{1}', '*T*_{1}') + ' = ' + F('*V*_{2}', '*T*_{2}'), 'When the pressure stays the same.'],
        ['*N* = *n* \u00d7 6.02 \u00d7 10^{23}', 'From moles to molecules.'],
        ['*m* = *n* \u00d7 molar mass', 'From moles to the mass of the gas.']] },
      { title: 'Molecules', rows: [
        ['average \u00bd*mv*^{2} = ' + F('3', '2') + ' *kT*', 'Average kinetic energy of a molecule. It is the same for every gas. Here *m* is the mass of one molecule.'],
        ['*v*_{rms} = \u221a(3*kT* / *m*)', 'Typical speed of a molecule, called the rms speed. *m* is the mass of one molecule in kg.'],
        ['*v*_{2} = *v*_{1} \u00d7 \u221a(*T*_{2} / *T*_{1})', 'The same gas at two temperatures.'],
        ['*v*_{1} = *v*_{2} \u00d7 \u221a(*m*_{2} / *m*_{1})', 'Two gases at the same temperature. The lighter molecules are the faster ones.'],
        ['*v*_{rms} below ' + F('1', '6') + ' of the escape speed', 'Then a world can keep the gas for billions of years.']] },
      { title: 'Heat and work', rows: [
        ['\u0394*U* = *Q* \u2212 *W*', 'First law. *Q* is the heat into the gas, *W* the work done by the gas, \u0394*U* the change of its internal energy.'],
        ['*W* = *P*\u0394*V*', 'Work of a gas that expands at a steady pressure. Pa times m^{3} give joules, and so do kPa times liters.']] },
      { title: 'Engines', rows: [
        ['*W* = *Q*_{h} \u2212 *Q*_{c}', 'Heat from the hot side minus waste heat.'],
        ['Eff = ' + F('*W*', '*Q*_{h}') + ' = 1 \u2212 ' + F('*Q*_{c}', '*Q*_{h}'), 'Efficiency: the share of the heat that becomes work.'],
        ['Eff_{best} = 1 \u2212 ' + F('*T*_{c}', '*T*_{h}'), 'The most that any engine can reach between these two temperatures, in kelvin.']] },
      { title: 'Refrigerators and heat pumps', rows: [
        ['*Q*_{h} = *Q*_{c} + *W*', 'What comes out on the warm side.'],
        ['COP = ' + F('*Q*_{c}', '*W*'), 'For a refrigerator or an air conditioner.'],
        ['COP = ' + F('*Q*_{h}', '*W*'), 'For a heat pump that warms a house.']] },
      { title: 'Entropy', rows: [
        ['\u0394*S* = ' + F('*Q*', '*T*'), 'Change of the entropy in J/K, when the temperature hardly changes. *T* is in kelvin. Minus when heat flows out. The total never gets smaller.']] },
      { title: 'Hot-air balloon', rows: [
        ['*m*_{h} = *m*_{c} \u00d7 ' + F('*T*_{c}', '*T*_{h}'), 'Mass of the hot air that fits into the same volume as the mass *m*_{c} of cold air.'],
        ['*m*_{c} \u2212 *m*_{h}', 'So much mass can fly: the balloon, its basket and the people.']] },
      { title: 'From unit 6', rows: [
        ['*Q* = *mc*\u0394*T*', 'Heat that changes a temperature. For air *c* is 1,005 J/(kg\u00b7\u00b0C).'],
        ['*Q* = *mL*_{f}', 'Heat that melts something. For ice *L*_{f} is 334,000 J/kg.']] },
      { title: 'Constants and units', rows: [
        ['*k*', '1.38 \u00d7 10^{\u221223} J/K'],
        ['*R*', '8.31 J/(mol\u00b7K)'],
        ['1 mol', '6.02 \u00d7 10^{23} molecules'],
        ['molar mass', 'Helium 4 g, air 29 g, oxygen 32 g, carbon dioxide 44 g'],
        ['pressure of the air', '1.01 \u00d7 10^{5} Pa = 101 kPa = 1 atm. Absolute pressure is what a tire gauge shows plus 101 kPa.'],
        ['1 L', '0.001 m^{3}'],
        ['1 MPa', '1,000 kPa = 1,000,000 Pa']] }
    ],

    /* What the student measured, for the report. The notebooks of the stops with a sentence of their own under the graph. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, fire = kept('first', 'lab1').best;
      const line = (f, p) => { const z = U.heatBook.zero(p); return z == null ? 'One point is not enough for a line.' : 'I measured ' + p.length + ' points. The line through them meets zero pressure at <b>' + L.fix(z, 0) + ' \u00b0C</b>. The accepted value is \u2212273.15 \u00b0C.'; };
      const mean = (f, p) => 'My values of *PV*/*nT* give the gas constant: *R* is about <b>' + L.fix(p.reduce((s, r) => s + r.P * r.V / r.n / r.T, 0) / p.length, 2) + ' J/(mol\u00b7K)</b>. The accepted value is 8.31.';
      L.notebookReport(host, { ...U.heatBook, about: line }, kept('gas', 'lab2').pts, 'My line to absolute zero');
      L.notebookReport(host, U.squeezeBook, kept('gas', 'lab1').pts, 'My squeezed air');
      L.notebookReport(host, { ...U.tankBook, about: mean }, kept('moles', 'lab2').pts, 'My gas constant');
      if (fire) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'My fire piston' }), el('p', { html: L.mk('I lit the cotton with one push. The air in the tube reached <b>' + L.fix(fire - 273, 0) + ' \u00b0C</b>.') })));
    },
    /* The front page: three balloons over a valley in the evening. Now and then a burner is lit, and the molecules inside get faster. */
    hero(host) {
      const air = [new U.Flock(88, 'front'), new U.Flock(40, 'front 2')]; let last = null;
      const heat = t => { const q = t % 11; return q < 2.4 ? Math.min(1, q * 5, (2.4 - q) * 5) : 0; }, after = t => { const q = t % 11; return q < 2.4 ? q / 2.4 : Math.exp(-(q - 2.4) / 3.5); };
      L.scene(host, {
        at: 1.2, height: w => w < 480 ? 250 : Math.min(430, w * .6), label: 'Three hot-air balloons float over a valley in the evening. In the largest one you can see the molecules of the air. When the burner is lit, they get faster.',
        draw(g, w, h, t) {
          const sm = w < 480, B = U.BALLOON, k = h * (sm ? .86 : .84) / (B.h + B.under), dt = last == null ? 0 : U.clamp(t - last, 0, .05), one = (x, y, s, i, d, cloth) => { const a = after(t + d), f = heat(t + d); U.balloon(g, { x, y: y - 6 * a * s / k + Math.sin((t + d) * .5) * 2, k: s, lit: Math.max(f, .3 + .3 * a), flame: f, people: 3, t: t + d, cloth, inside: i == null ? null : (X, Y) => air[i].draw(g, X, Y, s, U.mix('#bfe0ff', '#ffe9a8', Math.round(a * 8) / 8)) }); }; last = t;
          air[0].step(dt, 3 + 3 * after(t)); air[1].step(dt, 3 + 3 * after(t + 5)); U.valley(g, w, h, h * .74, 0);
          one(w * .55, h * (sm ? .42 : .4), k * .2, null, 8, U.CLOTH[1]); one(w * .78, h * (sm ? .7 : .72), k * .5, 1, 5, U.CLOTH[0]); one(w * .3, h * .95, k, 0, 0);
        }
      });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) { const B = U.BALLOON, k = h * .9 / (B.h + B.under), air = new U.Flock(h < 130 ? 34 : 60, 'cover'); U.valley(g, w, h, h * .74, 0); U.balloon(g, { x: w * .8, y: h * .58, k: k * .36, lit: .5, people: 2, cloth: U.CLOTH[0] }); U.balloon(g, { x: w * .4, y: h * .97, k, lit: 1, flame: 1, people: 3, inside: (X, Y) => air.draw(g, X, Y, k, '#ffe9a8') }); }
  });
})();
