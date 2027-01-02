/* Physics Lessons, Race the professor: the land the race runs through. Red sandstone mountains, sand, the track with its signs, the finish line and the people who watch.
   Everything far away is painted once on long strips, which are then moved along, so that it runs smoothly on a phone, too. */
(function () {
  'use strict';
  const L = window.L, T = L.play, A = T.art, D = L.draw, TAU = Math.PI * 2, { path, poly, ell, limb, fade, mix } = A;

  /* a mountain of sandstone: round towers side by side, dark grooves between them, layers across, sand at its foot. x: left, y: foot */
  const NEAR = { d: '#8f402c', m: '#b65a3d', l: '#df9163', g: '#6a2b20', sand: '#dfa06c' }, FAR = { d: '#bd8d83', m: '#cfa090', l: '#e6c1a6', g: '#a5776f', sand: '#e8c49c' };
  const jebel = (g, x, y, w, h, name, c) => {
    const r = A.rnd('jebel' + name), n = Math.max(3, Math.round(w / (h * .42))), all = new Path2D(), cut = .2 + r() * .6, towers = []; let q = x;
    for (let i = 0; i < n; i++) { const cw = w / n * (.84 + r() * .32), t = (i + .5) / n, H = h * (.56 + .44 * Math.pow(Math.sin(Math.PI * (.1 + .8 * t)), .7)) * (.8 + r() * .24) * (Math.abs(t - cut) < .12 ? .8 : 1), a = q - cw * .07, b = q + cw * 1.07, d = 'M' + a + ' ' + (y + 2) + ' L' + (a + cw * .05) + ' ' + (y - H * .8) + ' C' + (a + cw * .09) + ' ' + (y - H * .96) + ' ' + (a + cw * .3) + ' ' + (y - H) + ' ' + (a + cw * .54) + ' ' + (y - H) + ' C' + (a + cw * .84) + ' ' + (y - H) + ' ' + (b - cw * .08) + ' ' + (y - H * .92) + ' ' + (b - cw * .05) + ' ' + (y - H * .76) + ' L' + b + ' ' + (y + 2) + ' Z'; towers.push([d, a, b, H, cw, r()]); q += cw; }
    towers.map((t, i) => [t, i]).sort((p, z) => z[0][3] - p[0][3]).forEach(([[d, a, b, H, cw, k]]) => {
      const p = new Path2D(d); all.addPath(p); g.fillStyle = fade(g, a, 0, b, 0, [0, c.g], [.1, c.d], [.48, c.m], [.84, c.l], [1, mix(c.l, c.m, .6)]); g.fill(p);
      g.save(); g.clip(p); /* grooves that the rain has cut, and the light on top */
      for (let i = 0; i < 3; i++) { const X = a + cw * (.2 + .3 * i + r() * .14), y0 = y - H * (.62 + r() * .26); g.strokeStyle = i % 2 ? 'rgba(60,18,12,.2)' : 'rgba(60,18,12,.3)'; g.lineWidth = Math.max(1, cw * (.02 + r() * .025)); g.beginPath(); g.moveTo(X, y0); g.bezierCurveTo(X + cw * .03, y0 + H * .2, X - cw * .03, y0 + H * .4, X + cw * .01, y); g.stroke(); }
      g.fillStyle = fade(g, 0, y - H, 0, y - H * .72, 'rgba(255,214,164,' + (.2 + k * .16) + ')', 'rgba(255,214,164,0)'); g.fillRect(a, y - H, b - a, H * .3); g.restore();
    });
    g.save(); g.clip(all); for (let i = 0; i < 9; i++) { const Y = y - h * (.1 + .1 * i + r() * .05), th = h * (.008 + r() * .016); g.beginPath(); for (let X = x - 20; X <= x + w + 40; X += 22) g.lineTo(X, Y + Math.sin(X * .021 + i * 1.7) * h * .009); g.strokeStyle = i % 3 === 1 ? 'rgba(255,226,186,.26)' : 'rgba(78,26,16,' + (.1 + r() * .1) + ')'; g.lineWidth = Math.max(1, th); g.stroke(); } g.restore();
    /* sand that has blown against the foot of the rock */
    g.beginPath(); g.moveTo(x - w * .12, y + 2); g.bezierCurveTo(x + w * .12, y - h * .04, x + w * .2, y - h * .14, x + w * .36, y - h * .11); g.bezierCurveTo(x + w * .56, y - h * .05, x + w * .7, y - h * .17, x + w * .86, y - h * .09); g.bezierCurveTo(x + w * .96, y - h * .04, x + w * 1.04, y, x + w * 1.1, y + 2); g.closePath(); g.fillStyle = fade(g, 0, y - h * .17, 0, y, mix(c.sand, c.m, .3), c.sand); g.fill();
  };
  /* a bridge of rock, as there are some in Wadi Rum */
  const bridge = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); const d = 'M-150 2 C-150 -60 -142 -112 -112 -132 C-88 -146 -60 -138 -44 -150 C-16 -166 30 -160 58 -150 C88 -140 112 -140 130 -116 C150 -88 150 -40 156 2 Z M-52 2 C-58 -40 -52 -86 -20 -104 C4 -116 40 -110 56 -88 C70 -66 66 -30 72 2 Z', p = new Path2D(d); g.fillStyle = fade(g, -150, 0, 156, 0, [0, c.g], [.12, c.d], [.3, c.m], [.38, c.d], [.66, c.m], [.84, c.l], [1, c.m]); g.fill(p, 'evenodd'); g.save(); g.clip(p, 'evenodd'); [[-128, 3], [-108, -2], [-124, 1], [-88, 4], [-60, 2], [-30, 3]].forEach(([Y, k], i) => { g.beginPath(); for (let X = -160; X <= 160; X += 20) g.lineTo(X, Y + Math.sin(X * .03 + i) * k); g.strokeStyle = i % 2 ? 'rgba(255,226,186,.28)' : 'rgba(78,26,16,.2)'; g.lineWidth = 3; g.stroke(); }); g.fillStyle = fade(g, 0, -160, 0, -116, 'rgba(255,214,164,.34)', 'rgba(255,214,164,0)'); g.fillRect(-160, -166, 320, 50); g.restore(); path(g, 'M-190 2 C-160 -14 -136 -26 -110 -18 C-92 -10 -74 -2 -56 2 Z M62 2 C88 -16 112 -28 136 -16 C158 -8 176 0 192 2 Z', c.sand); g.restore(); };
  /* a camel that watches. x: middle, y: ground, 1 = 100 units high. t: it chews and turns its ear */
  const camel = (g, x, y, k, t, left) => {
    g.save(); g.translate(x, y); g.scale(left ? -k : k, k); const c = '#c99a63', d = '#a67743', l = '#e0b981'; g.lineCap = g.lineJoin = 'round';
    ell(g, 2, 1, 42, 4, 'rgba(70,26,10,.24)'); [[-25, -40, -27, -20, -25, 0], [17, -40, 20, -20, 17, 0]].forEach(q => limb(g, [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], 5.4, d)); [[-18, -40, -16, -20, -19, 0], [25, -40, 24, -20, 26, 0]].forEach(q => { limb(g, [[q[0], q[1]], [q[2], q[3]]], 7.4, c); limb(g, [[q[2], q[3]], [q[4], q[5]]], 5.2, c); ell(g, q[4] + 1.4, q[5] - 1, 4.4, 2.4, '#7c5530'); });
    limb(g, [[-30, -52], [-35, -40], [-34, -32]], 2.4, d); path(g, 'M-31 -44 C-34 -58 -22 -62 -14 -66 C-10 -80 4 -82 9 -68 C16 -64 26 -64 30 -58 C36 -50 34 -38 24 -36 C8 -30 -12 -30 -24 -36 C-29 -38 -31 -40 -31 -44 Z', fade(g, 0, -80, 0, -30, l, c, d));
    const n = Math.sin(t * .9) * 1.4; path(g, 'M22 -40 C34 -34 42 -46 42 -60 C42 -70 ' + (42 + n) + ' -78 ' + (46 + n) + ' -84 L' + (54 + n) + ' -80 C52 -66 52 -52 46 -42 C40 -32 28 -30 20 -36 Z', c); path(g, 'M' + (43 + n) + ' -86 C' + (46 + n) + ' -94 ' + (56 + n) + ' -94 ' + (62 + n) + ' -88 C' + (68 + n) + ' -86 ' + (71 + n) + ' -82 ' + (69 + n) + ' -79 C' + (62 + n) + ' -75 ' + (52 + n) + ' -76 ' + (46 + n) + ' -79 Z', c);
    const ch = Math.sin(t * 5.2) * .9; path(g, 'M' + (57 + n) + ' ' + (-79 + ch) + ' C' + (62 + n) + ' ' + (-75 + ch) + ' ' + (67 + n) + ' ' + (-76 + ch) + ' ' + (69 + n) + ' -79 Z', d); ell(g, 54 + n, -87, 1.5, 1.6, '#2a1710'); ell(g, 45 + n, -91, 2, 3.4, d, -.5); g.strokeStyle = '#7c5530'; g.lineWidth = 1; g.beginPath(); g.moveTo(63 + n, -80.6); g.lineTo(69 + n, -80.4); g.stroke(); g.restore();
  };

  /* ---------- long strips ---------- they repeat without an edge: whatever sticks out at one end comes back in at the other */
  const strip = (w, h, q, draw) => { const c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q); const g = c.getContext('2d'); g.scale(c.width / w, c.height / h); [-w, 0, w].forEach(d => { g.save(); g.translate(d, 0); draw(g); g.restore(); }); return { c, w, h }; };
  const lay = (g, s, off, y, W) => { let x = -(((off % s.w) + s.w) % s.w); for (; x < W; x += s.w) g.drawImage(s.c, x, y, s.w + .5, s.h); };
  A.Land = class {
    /* W, H: the picture, f: size (1 on a computer, smaller on a phone), q: dots per unit, S: units per meter */
    constructor(W, H, f, q, S) {
      Object.assign(this, { W, H, f, q, S }); this.top = H - 224 * f; this.t0 = H - 150 * f; this.t1 = H - 17 * f; this.far = H - 92 * f; this.near = H - 41 * f;
      const a = Math.round(1500 * f), b = Math.round(2300 * f), c = Math.round(1700 * f);
      this.s1 = strip(a, 190 * f, q, g => { g.scale(f, f); [[30, 300, 92], [300, 220, 66], [500, 360, 128], [830, 240, 82], [1040, 330, 112], [1330, 190, 60]].forEach(([x, w, h], i) => jebel(g, x, 188, w, h, 'f' + i, FAR)); });
      this.s2 = strip(b, 262 * f, q, g => { g.scale(f, f); [[40, 380, 168], [520, 250, 112], [1180, 470, 214], [1610, 260, 132], [1960, 330, 176]].forEach(([x, w, h], i) => jebel(g, x, 258, w, h, 'n' + i, NEAR)); bridge(g, 950, 258, .84, NEAR); });
      this.s3 = strip(c, 78 * f, q, g => { g.scale(f, f); g.fillStyle = fade(g, 0, 0, 0, 78, '#e7b07b', '#d98f5c'); g.fillRect(-2, 2, 1704, 80); const r = A.rnd('plain'); for (let i = 0; i < 26; i++) { const x = r() * 1700, y = 10 + r() * 60, w = 30 + r() * 120; g.strokeStyle = 'rgba(255,228,190,' + (.12 + r() * .2) + ')'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5 - r() * 4, x + w, y); g.stroke(); } for (let i = 0; i < 46; i++) { const y = 12 + r() * 62, s = .7 + y / 62, x = r() * 1700; if (r() < .62) A.tuft(g, x, y, s * (.8 + r() * .5), ['#8c8a4c', '#a39a58', '#77794a'][Math.floor(r() * 3)], r() * .4 - .2, 7); else { ell(g, x, y, 3.4 * s, 1.9 * s, '#a8613e'); ell(g, x + .6 * s, y - .6 * s, 2.5 * s, 1.1 * s, '#cf8a5f'); } } A.grain(g, 0, 2, 1700, 76, .5); });
    }
    /* everything behind the runners. cam: how far the camera has come, in units */
    back(g, cam, t) {
      const { W, H, f, top } = this; A.sky(g, W, top + 8, [[0, '#6fa9cc'], [.5, '#bfdbe0'], [.82, '#f3e2bd'], [1, '#f6d3a0']]); const sun = [W * (W > 700 ? .9 : .84), top - 176 * f]; A.sun(g, sun[0], sun[1], 21 * f, .95);
      [[.16, .2, .5, 'a'], [.52, .11, .36, 'b'], [.97, .3, .42, 'c'], [1.3, .17, .5, 'd']].forEach(([x, y, s, n]) => { const w = W + 260, X = (((x * w - cam * .018 - t * 2.4) % w) + w) % w - 130; g.globalAlpha = .82; A.cloud(g, X, H * y + 20, s * (.6 + .4 * f), n, '#ffffff'); g.globalAlpha = 1; });
      lay(g, this.s1, cam * .07, top - 184 * f, W); g.fillStyle = fade(g, 0, top - 110 * f, 0, top, 'rgba(250,220,178,0)', 'rgba(250,220,178,.5)'); g.fillRect(0, top - 110 * f, W, 110 * f); lay(g, this.s2, cam * .2, top - 250 * f, W); lay(g, this.s3, cam * .55, top, W);
      /* camels stand in the sand, a little nearer than the plain. They only watch */
      [[14, .62, 0], [37, .56, 1], [58, .66, 0], [79, .58, 1]].forEach(([m, k, left], i) => { const x = m * this.S * .72 - cam * .72 + W * .5; if (x > -120 && x < W + 120) camel(g, x, top + (44 + (i % 2) * 8) * f, k * f * 1.12, t + i * 2.3, left); });
      /* the track */
      const { t0, t1 } = this; g.fillStyle = fade(g, 0, t0, 0, t1, '#bb5831', '#a5431f', '#96391c'); g.fillRect(0, t0, W, t1 - t0); g.fillStyle = fade(g, 0, t1, 0, H, '#dc9a66', '#c97b49'); g.fillRect(0, t1, W, H - t1); g.save(); g.beginPath(); g.rect(0, t0, W, H - t0); g.clip(); const o = ((cam % 240) + 240) % 240; g.translate(-o, t0); A.grain(g, 0, 0, W + 240, H - t0, .62); g.restore();
      g.fillStyle = 'rgba(255,247,232,.93)'; g.fillRect(0, t0 - 1, W, 3 * f + .6); g.fillRect(0, (this.far + this.near) / 2 + 6 * f, W, 2.6 * f + .5); g.fillRect(0, t1 - 1, W, 3.6 * f + .6);
      const X = m => m * this.S - cam, slant = (x0, w, c) => { const k = -.2; poly(g, [[x0 + k * (t0 - this.far), t0], [x0 + w + k * (t0 - this.far), t0], [x0 + w + k * (t1 - this.far), t1], [x0 + k * (t1 - this.far), t1]], c); };
      for (let m = 0; m <= 100; m += 10) { const x = X(m); if (x < -60 || x > W + 60) continue; if (m && m < 100) { slant(x - 1.2 * f, 2.6 * f, 'rgba(255,247,232,.6)'); const px = x - .2 * (t0 - this.far) + 3 * f, py = t0 - 2; limb(g, [[px, py], [px, py - 34 * f]], 3 * f, '#6b4636'); D.box(g, px - 24 * f, py - 58 * f, 48 * f, 27 * f, 5 * f, '#fffaf0', '#6b4636', 1.6 * f); D.text(g, m + ' m', px, py - 44 * f, { s: 16.5 * f, b: 700, a: 'center', c: '#3a2018' }); } }
      { const x = X(0); if (x > -80 && x < W + 80) slant(x - 3 * f, 7 * f, '#fffaf0'); }
      /* the finish: a band of squares across the track, a flag, and people */
      const x = X(100); if (x > -700 * f && x < W + 500 * f) {
        for (let i = 0; i < 17; i++) { const px = x + (-250 + i * 33 + (i % 3) * 5) * f, up = this.cheer ? .55 + .45 * Math.sin(t * 9 + i * 1.9) : 0; if (Math.abs(px - x - 30 * f) < 20 * f) continue; A.fan(g, px, t0 - 20 * f - (this.cheer ? Math.abs(Math.sin(t * 6.4 + i * 1.3)) * 5 * f : 0), 1.86 * f, i * 5 + 2, up); }
        D.box(g, x - 292 * f, t0 - 25 * f, 606 * f, 23 * f, 4 * f, '#f7efe0', '#8a5a44', 1.6 * f); for (let i = 0; i < 20; i++) poly(g, [[x + (-286 + i * 30.2) * f, t0 - 23 * f], [x + (-266 + i * 30.2) * f, t0 - 23 * f], [x + (-276 + i * 30.2) * f, t0 - 10 * f]], ['#b5523b', '#84238f', '#d29a4a', '#4d6a86'][i % 4]);
        const cw = 11 * f, rows = 9, rh = (t1 - t0) / rows, k = -.2; for (let i = 0; i < rows; i++) for (let j = 0; j < 2; j++) { const a = t0 + i * rh, b = a + rh, q = (Y, e) => x + (j + e - 1) * cw + k * (Y - this.far); poly(g, [[q(a, 0), a], [q(a, 1), a], [q(b, 1), b], [q(b, 0), b]], (i + j) % 2 ? '#1c1420' : '#fff'); }
        const px = x + 24 * f, py = t0 - 1; limb(g, [[px, py], [px, py - 138 * f]], 4.4 * f, '#4a3a36'); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const wy = q => Math.sin(q * .9 - t * 5) * 2.6 * f * q / 3, fx = px - 2 * f - i * 11 * f, fy = py - 136 * f + j * 11 * f; poly(g, [[fx, fy + wy(i)], [fx - 11.3 * f, fy + wy(i + 1)], [fx - 11.3 * f, fy + 11.3 * f + wy(i + 1)], [fx, fy + 11.3 * f + wy(i)]], (i + j) % 2 ? '#1c1420' : '#fff'); }
      }
    }
  };

  /* ---------- dust ---------- puffs that stay where a foot has touched the ground */
  A.Dust = class { constructor() { this.p = []; } add(x, y, n, s, v) { for (let i = 0; i < n; i++) this.p.push({ x: x + (Math.random() - .5) * 12 * s, y: y - Math.random() * 3 * s, r: (3 + Math.random() * 4) * s, g: (10 + Math.random() * 12) * s, vx: -(10 + Math.random() * 34) * s * (v || 1), vy: -(4 + Math.random() * 12) * s, a: .34 + Math.random() * .16, t: 0, d: .55 + Math.random() * .4 }); if (this.p.length > 160) this.p.splice(0, this.p.length - 160); }
    step(dt) { this.p.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; }); this.p = this.p.filter(q => q.t < q.d); }
    draw(g, cam) { this.p.forEach(q => { const u = q.t / q.d; ell(g, q.x - cam, q.y, q.r + q.g * u, (q.r + q.g * u) * .72, 'rgba(238,200,156,' + (q.a * (1 - u) * (1 - u)).toFixed(3) + ')'); }); } };
})();
