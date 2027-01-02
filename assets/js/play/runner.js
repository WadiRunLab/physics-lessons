/* Physics Lessons, Race the professor: the professor, seen from the side, running, standing, cheering and out of breath.
   A pose is a list of numbers (angles in degrees, 0 = straight down, plus = forward), so that one pose can glide into another. */
(function () {
  'use strict';
  const L = window.L, T = L.play, A = T.art, P = L.prof, { path, limb, ell, fade, mix, lerp, tube, hand } = A, rad = Math.PI / 180;
  const R = T.RUN = /*RUN*/{"stride":615.4,"l":[98.0,96.0],"low":209.0,"leg":[[24.1,19.9,-9.0,218.0],[25.3,33.8,-0.9,214.7],[23.5,42.1,0.0,211.9],[18.9,45.1,0.0,209.9],[11.7,43.0,0.0,209.0],[2.6,36.1,1.0,209.5],[-4.0,31.7,9.3,211.1],[-7.6,31.8,22.0,213.8],[-6.0,38.1,43.6,217.0],[-7.4,40.2,58.8,220.3],[-13.4,41.0,65.9,223.1],[-20.1,42.8,71.0,225.1],[-23.7,48.9,75.9,226.0],[-22.3,60.1,81.2,225.5],[-17.3,74.0,85.7,223.9],[-10.4,87.7,87.9,221.2],[-3.1,98.7,87.1,218.0],[4.2,106.5,84.1,214.7],[11.5,111.2,79.6,211.9],[19.0,113.3,74.5,209.9],[26.4,112.8,66.5,209.0],[33.5,110.1,56.3,209.5],[39.7,105.3,46.5,211.1],[44.6,98.7,37.7,213.8],[48.0,90.3,29.0,217.0],[49.9,80.4,21.0,220.3],[50.2,69.2,13.5,223.1],[48.8,57.1,6.6,225.1],[45.9,44.7,0.9,226.0],[41.4,32.7,-3.9,225.5],[35.4,22.6,-7.4,223.9],[28.3,16.7,-8.6,221.2]]}/*END*/;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');

  /* ---------- poses ---------- hip: height of the hip above the ground, lean: of the upper body. n: the near side, f: the far side. T thigh, K bend of the knee, F foot, U upper arm, E bend of the elbow; hand: 0 = fingers together, 1 = wide open */
  const one = p => { const n = R.leg.length, q = ((p % 1) + 1) % 1 * n, i = Math.floor(q), f = q - i, a = R.leg[i], b = R.leg[(i + 1) % n]; return a.map((v, j) => v + (b[j] - v) * f); };
  A.runPose = (p, hard) => { const a = one(p), b = one(p + .5), w = Math.cos(2 * Math.PI * (p - .03)), h = hard == null ? 1 : hard; return { hip: a[3], lean: 9 + 3 * h + 1.4 * Math.sin(4 * Math.PI * p), nT: a[0], nK: a[1], nF: a[2], fT: b[0], fK: b[1], fF: b[2], nU: -7 - 39 * w, nE: 91 - 15 * w, fU: -7 + 39 * w, fE: 91 + 15 * w, hand: 0, head: -4 - 3 * h, nod: 0 }; };
  /* how low a leg reaches: from the hip to the lowest point of the shoe */
  const low = (t, k, f) => { const s = (t - k) * rad, a = f * rad, y = R.l[0] * Math.cos(t * rad) + R.l[1] * Math.cos(s); return y + Math.max(...[[-15, 31], [30, 31], [44, 28]].map(q => q[0] * Math.sin(a) + q[1] * Math.cos(a))); };
  const still = o => { o.hip = Math.max(low(o.nT, o.nK, o.nF), low(o.fT, o.fK, o.fF)); return o; };
  A.POSE = {
    stand: still({ lean: 1, nT: 7, nK: 3, nF: 0, fT: -8, fK: 2, fF: 0, nU: -9, nE: 16, fU: 9, fE: 20, hand: 0, head: 0, nod: 0 }),
    ready: still({ lean: 27, nT: 46, nK: 56, nF: 0, fT: -28, fK: 14, fF: 34, nU: -50, nE: 84, fU: 38, fE: 92, hand: 0, head: -18, nod: 0 }),
    cheer: still({ lean: -4, nT: 8, nK: 4, nF: 0, fT: -9, fK: 2, fF: 0, nU: 222, nE: -26, fU: 136, fE: 28, hand: 1, head: -2, nod: 0 }),
    tired: still({ lean: 58, nT: 40, nK: 62, nF: 0, fT: 26, fK: 54, fF: 0, nU: -34, nE: 14, fU: -26, fE: 12, hand: 0, head: -50, nod: 0 }),
    wave: still({ lean: -1, nT: 7, nK: 3, nF: 0, fT: -8, fK: 2, fF: 0, nU: -9, nE: 16, fU: 112, fE: 50, hand: 1, head: 0, nod: 0 })
  };
  A.blend = (a, b, w) => { if (w <= 0) return a; if (w >= 1) return b; const o = {}; Object.keys(a).forEach(k => { o[k] = lerp(a[k], b[k], w); }); return o; };

  /* ---------- parts ---------- */
  const shoe = (g, x, y, a, far) => { g.save(); g.translate(x, y); g.rotate(a); path(g, 'M-13 -7 C-16 7 -16 15 -15 22 L42 22 C45 12 34 7 24 3 C17 0 13 -6 11 -12 Z', far ? '#8f2415' : '#cf3d26'); path(g, 'M-15.6 18 L43 18 C47.6 25 43 31 36 31 L-9 31 C-16 31 -18.6 24 -15.6 18 Z', far ? '#d8cfc4' : '#fffaf2'); if (!far) { g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(8, 3); g.lineTo(15, -2); g.moveTo(15, 8); g.lineTo(22, 3); g.stroke(); } g.restore(); };
  const leg = (g, h, t, k, f, far) => { const s = (t - k) * rad, K = [h[0] + R.l[0] * Math.sin(t * rad), h[1] + R.l[0] * Math.cos(t * rad)], F = [K[0] + R.l[1] * Math.sin(s), K[1] + R.l[1] * Math.cos(s)], c = far ? '#1d2540' : '#2f3c60', dark = '#151b2e', all = (e, q) => { tube(g, h, K, 25 + e, 17 + e, q); tube(g, K, F, 17 + e, 11.6 + e, q); }; shoe(g, F[0], F[1], f * rad, far); all(1.6, dark); all(0, c); if (!far) limb(g, [[lerp(h[0], K[0], .34) + 7 * Math.cos(t * rad), lerp(h[1], K[1], .34) - 7 * Math.sin(t * rad)], [lerp(h[0], K[0], .84) + 6 * Math.cos(t * rad), lerp(h[1], K[1], .84) - 6 * Math.sin(t * rad)]], 3.6, 'rgba(255,255,255,.1)'); };
  /* a hand with the five fingers close together, for an arm that swings or hangs */
  const calm = (g, x, y, a, c, k) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k || 1, 1); const f = (x1, y1, x2, y2, w) => limb(g, [[x1, y1], [x2, y2]], w || 6.2, c.skin), line = (x1, y1, x2, y2) => limb(g, [[x1, y1], [x2, y2]], 1.2, c.deep); limb(g, [[0, 12], [0, 2]], 15, c.skin); ell(g, 0, -4, 11, 11.5, c.skin); f(-7, -8, -8.6, -24); f(-1.8, -10, -2, -28.5); f(3.6, -10, 4.6, -27); f(8, -8, 10, -22, 5.6); f(-8.4, 0, -16.5, -11, 6.4); line(-4.6, -12, -5.2, -21); line(.9, -12.6, 1.3, -24); line(6, -12, 7.2, -20); g.restore(); };
  /* the shirt, turned a little toward us. The same natural build as from the front */
  const SHIRT = new Path2D('M-22 -183 C-33 -177 -43 -169 -48 -153 C-53 -139 -52 -118 -49 -104 C-45 -84 -39 -66 -38 -46 C-38 -30 -41 -14 -43 1 C-20 6 22 6 42 0 C42 -14 39 -30 39 -46 C40 -68 46 -90 48 -110 C49 -128 47 -146 42 -158 C39 -169 36 -176 30 -183 Z');
  /* an arm. It grows out of the shirt without a seam, its edge becomes visible only farther down. u, e: absolute angle of the upper arm, bend of the elbow */
  const arm = (g, S, u, e, c, far, open) => {
    const v = (u + e) * rad, a = u * rad, E = [S[0] + 62 * Math.sin(a), S[1] + 62 * Math.cos(a)], H = [E[0] + 56 * Math.sin(v), E[1] + 56 * Math.cos(v)], mid = (p, q, f) => [lerp(p[0], q[0], f), lerp(p[1], q[1], f)], B = mid(S, E, .5), W = mid(E, H, .85), coat = far ? mix(c.coat, c.dark, .62) : c.coat, dark = far ? mix(c.dark, '#1a0420', .35) : c.dark, edge = (p, r, f0, f1) => fade(g, p[0], p[1], r[0], r[1], [0, coat], [f0, coat], [f1, dark], [1, dark]);
    const up = (x, q) => { tube(g, S, B, 16.4 + x, 14.4 + x, q); tube(g, B, E, 14.4 + x, 11.8 + x, q); }, lo = (x, q) => tube(g, E, W, 11.8 + x, 9.5 + x, q);
    if (!far) { g.save(); g.clip(SHIRT); g.translate(4, 5); g.globalAlpha *= .5; up(2, edge(S, E, 0, .5)); lo(2.4, c.dark); g.restore(); } up(1.5, far ? dark : edge(S, E, .1, .42)); lo(1.5, dark); up(0, coat); lo(1.5, edge(E, H, .1, .32)); lo(0, coat); tube(g, mid(E, H, .83), mid(E, H, .93), 10, 9.6, far ? mix(c.shirt, c.dark, .4) : c.shirt);
    const X = H[0] + 7 * Math.sin(v), Y = H[1] + 7 * Math.cos(v), sk = far ? Object.assign({}, c, { skin: mix(c.skin, c.deep, .35) }) : c; (open > .5 ? hand : calm)(g, X, Y, Math.PI - v, sk, 1);
  };
  /* x, y: the place on the ground under the hip, k: size, q: a pose, s: the face as for L.prof.draw */
  A.runner = (g, x, y, k, q, s) => {
    const c = P.cast.me, dark = rgb(c.dark); g.save(); g.translate(x, y); g.scale(k, k); g.translate(0, -q.hip); g.lineCap = g.lineJoin = 'round';
    const body = f => { g.save(); g.rotate(q.lean * rad); f(); g.restore(); };
    body(() => arm(g, [25, -147], q.fU + q.lean, q.fE, c, true, q.hand)); leg(g, [5, -2], q.fT, q.fK, q.fF, true); leg(g, [-4, 0], q.nT, q.nK, q.nF, false);
    body(() => {
      path(g, SHIRT, c.coat); g.save(); g.clip(SHIRT); g.fillStyle = fade(g, -52, 0, 8, 0, 'rgba(' + dark + ',.72)', 'rgba(' + dark + ',0)'); g.fillRect(-60, -130, 80, 140); path(g, 'M-50 -8 C-24 -3 24 -3 50 -9 L50 12 L-50 12 Z', c.dark);
      g.strokeStyle = 'rgba(' + dark + ',.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(39, -50); g.quadraticCurveTo(29, -41, 17, -40); g.moveTo(40, -33); g.quadraticCurveTo(32, -27, 23, -26); g.moveTo(-36, -42); g.quadraticCurveTo(-27, -34, -17, -34); g.stroke(); g.restore();
      /* the neck and the head. The head stays upright when the body leans */
      const c0 = c; g.save(); g.translate(4, -182); g.rotate((q.head || 0) * rad); g.translate(0, -118); path(g, 'M-17.5 92 L-18 118 C-9 131 9 131 18 118 L17.5 92 Z', c0.skin); path(g, 'M-17.5 99 C-8 112 9 112 17.5 101 L17.5 92 L-17.5 92 Z', c0.deep);
      g.save(); g.translate(-84, -10); P.draw(g, 168, 188, Object.assign({}, s, { who: 'me', bare: 1, hand: '', up: 0, nod: q.nod || 0 })); g.restore(); g.fillStyle = c0.skin; [-18, 12.5].forEach(z => g.fillRect(z, 113.6, 5.5, 4.6)); g.restore();
      arm(g, [-13, -144], q.nU + q.lean, q.nE, c, false, q.hand);
      g.strokeStyle = 'rgba(255,235,255,.75)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-26, -171); g.quadraticCurveTo(-34, -167, -39, -159); g.stroke();
    });
    g.restore();
  };
  /* how high the top of the cap is above the ground, for a pose */
  A.tall = q => q.hip + 312 * Math.cos(q.lean * rad);
})();
