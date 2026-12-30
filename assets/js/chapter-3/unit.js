/* Chapter 3: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, RAD = Math.PI / 180, TAU = D.TAU;

  /* ---------- what the stops of this chapter share ----------
     The x part of an arrow is always gold, the y part always violet, and a letter stands next to each. */
  const U = L.c3 = { G: 9.80, MOON: 1.62, X: D.c.gold, Y: D.c.field };
  U.sin = a => Math.sin(a * RAD); U.cos = a => a === 90 || a === 270 ? 0 : Math.cos(a * RAD); U.tan = a => Math.tan(a * RAD); U.deg = r => r / RAD;
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* a number with up to n digits (4) and no zeros at its end, for the squares in a calculation */
  U.s = (x, n) => { const q = +x.toPrecision(n || 4), t = String(q), i = t.indexOf('.'); return L.fix(q, i < 0 ? 0 : t.length - i - 1); };

  /* an arrow that glows, for the one that matters most in a picture */
  U.beam = (g, x1, y1, x2, y2, c, w) => { if (Math.hypot(x2 - x1, y2 - y1) < 2) return; g.save(); g.lineCap = 'round'; g.globalAlpha *= .15; D.line(g, x1, y1, x2, y2, c, w * 4.6); g.globalAlpha *= 1.6; D.line(g, x1, y1, x2, y2, c, w * 2.5); g.restore(); D.arrow(g, x1, y1, x2, y2, c, w); };
  /* Names that never cover each other: each one takes the first of its places that is still free, and is left out if there is none.
     list: [{ s: text, c: color, z: size, at: [[x, y, 'left' | 'right' | 'center'], ...] }], used: places that are taken already, as [left, top, right, bottom] */
  U.names = (g, w, h, list, used, halo) => { used = used || []; list.forEach(o => { if (!o) return; const z = o.z || 13; g.font = '700 ' + z + 'px ' + D.FONT; const tw = g.measureText(o.s).width; for (const [x, y, a] of o.at) { const l = lim(a === 'right' ? x - tw : a === 'center' ? x - tw / 2 : x, 4, w - tw - 4), m = lim(y, 10, h - 9), b = [l - 3, m - z * .62, l + tw + 3, m + z * .62]; if (used.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue; used.push(b); D.text(g, o.s, l, m, { s: z, b: 700, c: o.c || '#fff', halo: halo || '#04060f' }); return; } }); return used; };
  /* an arrow with a dashed shaft */
  U.arrow = (g, x1, y1, x2, y2, c, w, dash) => { if (!dash) return D.arrow(g, x1, y1, x2, y2, c, w); const n = Math.hypot(x2 - x1, y2 - y1), t = Math.min(4 + w * 2.6, n * .6), ux = (x2 - x1) / n, uy = (y2 - y1) / n; if (n < 1.5) return; D.line(g, x1, y1, x2 - ux * t * .8, y2 - uy * t * .8, c, w, dash); D.arrow(g, x2 - ux * t, y2 - uy * t, x2, y2, c, w); };
  /* the grip around a tip that can be dragged: open in the middle, so that the tip stays visible */
  U.grip = (g, x, y, r, c) => { D.ring(g, x, y, r, 'rgba(4,6,15,.55)', 4); D.ring(g, x, y, r, c || '#fff', 1.6); for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(r + 8, 0); g.lineTo(r + 3, -3.6); g.lineTo(r + 3, 3.6); g.closePath(); g.fillStyle = c || '#fff'; g.fill(); g.restore(); } };
  /* a name beside the middle of an arrow. side: 1 = to the right of somebody who walks along it, -1 = to the left. It never leaves the picture. */
  U.tag = (g, x1, y1, x2, y2, side, s, o) => {
    o = o || {}; const n = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / n * side, ny = (x2 - x1) / n * side, d = o.d || 13, at = o.at == null ? .5 : o.at, z = o.s || 13.5; g.font = '700 ' + z + 'px ' + D.FONT; const tw = g.measureText(s).width, a = nx > .45 ? 'left' : nx < -.45 ? 'right' : 'center', W = o.w || 1e4;
    let x = x1 + (x2 - x1) * at + nx * d; const y = y1 + (y2 - y1) * at + ny * d; x = a === 'left' ? lim(x, 4, W - tw - 4) : a === 'right' ? lim(x, tw + 4, W - 4) : lim(x, tw / 2 + 4, W - tw / 2 - 4); D.text(g, s, x, o.h ? lim(y, 9, o.h - 9) : y, { a, s: z, b: 700, i: o.i, c: o.c || '#fff', halo: o.halo || '#04060f' });
  };

  /* ---------- the flight of a ball over level ground ----------
     v in m/s, a in degrees. k = 0: without air. With air, the ball loses speed at k times its speed squared (in 1/m). For a tennis ball of 58 g with a radius of 3.3 cm
     and a drag coefficient of 0.55 in air of 1.2 kg/m^3, k is 0.0195. No spin. The result: R how far, T how long, H how high, at(t) = [x, y, vx, vy]. */
  U.BALL = .5 * 1.2 * .55 * Math.PI * .033 ** 2 / .058;
  const FLOWN = {};
  U.fly = (v, a, k) => {
    const id = v + '/' + a + '/' + (k || 0); if (FLOWN[id]) return FLOWN[id]; const vx = v * U.cos(a), vy = v * U.sin(a); if (!k) return FLOWN[id] = { R: 2 * vx * vy / U.G, T: 2 * vy / U.G, H: vy * vy / 2 / U.G, at: t => [vx * t, vy * t - U.G * t * t / 2, vx, vy - U.G * t] };
    const dt = .01, f = s => { const q = k * Math.hypot(s[2], s[3]); return [s[2], s[3], -q * s[2], -U.G - q * s[3]]; }, go = (s, d, h) => s.map((x, i) => x + d[i] * h), P = [[0, 0, vx, vy]]; let H = 0, s = P[0];
    for (let i = 0; i < 4000; i++) { const a1 = f(s), a2 = f(go(s, a1, dt / 2)), a3 = f(go(s, a2, dt / 2)), a4 = f(go(s, a3, dt)); s = s.map((x, j) => x + dt / 6 * (a1[j] + 2 * a2[j] + 2 * a3[j] + a4[j])); P.push(s); H = Math.max(H, s[1]); if (s[1] < 0) break; }
    const n = P.length - 1, u = P[n - 1][1] / (P[n - 1][1] - P[n][1]), at = t => { const z = Math.min(n - 1e-6, Math.max(0, t / dt)), i = Math.floor(z), e = z - i; return P[i].map((x, j) => x + (P[i + 1][j] - x) * e); }, T = (n - 1 + u) * dt; return FLOWN[id] = { R: at(T)[0], T, H, at };
  };
  /* a playing field at night. y: the ground, X: meters to pixels, every: a number every so many meters */
  U.pitch = (g, w, h, y, X, every, key) => {
    g.fillStyle = D.fade(g, 0, 0, 0, y, ['#04060f', '#0a1430', '#16264c']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .75, w < 600 ? 40 : 90, key || 'pitch'); const r = L.rng(31); for (let x = -10; x < w + 10; x += 7 + r() * 9) { const s = 9 + r() * (w < 600 ? 13 : 20); g.beginPath(); g.ellipse(x, y - s * .45, s * .55, s * .62, 0, 0, TAU); g.fillStyle = r() < .5 ? '#0a1830' : '#0c1d38'; g.fill(); }
    [.1, .93].forEach(q => { const x = w * q, t = y * .3; D.line(g, x, y, x, t, '#27345c', 3); for (let i = 0; i < 6; i++) { const a = x + (i % 3 - 1) * 8, b = t + Math.floor(i / 3) * 8; D.glow(g, a, b, 26, [220, 235, 255], .3); D.dot(g, a, b, 2.4, '#f4f8ff'); } D.glow(g, x, t + 6, y * .5, [170, 200, 255], .13); });
    const m = X(1) - X(0), step = every / 2; for (let i = -Math.ceil(X(0) / step / m) - 1; X(i * step) < w; i++) { g.fillStyle = Math.abs(i % 2) ? '#174a30' : '#1d5a3a'; g.fillRect(X(i * step), y, step * m + 1, h - y); } g.fillStyle = D.fade(g, 0, y, 0, h, ['rgba(6,12,24,.1)', 'rgba(6,12,24,.62)']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#9fe3bd', 1.8);
    for (let i = 0; X(i * step) < w - 3; i++) { const big = i % 2 === 0, x = X(i * step), room = q => X(q * step) < w - (q * step > 99 ? 22 : 18); D.line(g, x, y, x, y + (big ? 9 : 5), '#e6f7ec', big ? 1.8 : 1.2); if (big && room(i)) D.text(g, i * step + (room(i + 2) ? '' : ' m'), x, y + 19, { a: 'center', s: 13, b: 600, c: '#e6f7ec', halo: '#0f3522' }); }
  };
  /* the same kind of plane from above. a: where its nose points, in degrees (0 = right, 90 = up) */
  U.planeTop = (g, x, y, l, a, c) => {
    c = c || '#ef5350'; const P = (q, f) => { g.beginPath(); q.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(p[0] * l, p[1] * l, p[2] * l, p[3] * l) : g[i ? 'lineTo' : 'moveTo'](p[0] * l, p[1] * l)); g.closePath(); g.fillStyle = f; g.fill(); }; g.save(); g.translate(x, y); g.rotate(-a * RAD);
    [-1, 1].forEach(s => { P([[.2, .04 * s], [.12, .5 * s], [-.02, .52 * s], [-.06, .05 * s]], D.fade(g, 0, 0, 0, l * .5 * s, ['#f3f5fc', '#aab2cb'])); P([[.105, .44 * s], [.12, .5 * s], [-.02, .52 * s], [-.02, .45 * s]], c); P([[-.37, .02 * s], [-.42, .19 * s], [-.5, .2 * s], [-.49, .02 * s]], D.shade(c, -.1)); });
    P([[.46, 0], [.44, -.07, .3, -.075], [-.1, -.075, -.48, -.022], [-.52, 0, -.48, .022], [-.1, .075, .3, .075], [.44, .07, .46, 0]], D.fade(g, 0, -l * .08, 0, l * .08, ['#ffffff', '#e6eaf5', '#98a1bc'])); P([[.2, -.045], [.29, 0, .2, .045], [.06, .05], [.06, -.05]], 'rgba(28,44,82,.95)'); D.line(g, -l * .5, 0, -l * .3, 0, D.shade(c, -.2), Math.max(1.4, l * .025)); D.line(g, l * .47, -l * .11, l * .47, l * .11, 'rgba(225,234,255,.8)', Math.max(1, l * .018)); g.restore();
  };
  /* a round ball, lit from the upper left. c: its color, a: how solid it is (for the ghost pictures of a strobe light) */
  U.ball = (g, x, y, r, c, a) => { g.save(); if (a != null) g.globalAlpha *= a; const f = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); f.addColorStop(0, '#ffffff'); f.addColorStop(.35, D.shade(c, .3)); f.addColorStop(1, D.shade(c, -.45)); D.dot(g, x, y, r, f); g.restore(); };
  /* A small propeller plane from the side, flying to the right. (x, y) is its middle, l its length. o: a (how many degrees its nose points up), c (color), t (time, for the propeller), hatch 0..1 (a door in its belly) */
  U.plane = (g, x, y, l, o) => {
    o = o || {}; const c = o.c || '#ef5350', P = (q, f) => { g.beginPath(); q.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(p[0] * l, p[1] * l, p[2] * l, p[3] * l) : g[i ? 'lineTo' : 'moveTo'](p[0] * l, p[1] * l)); g.closePath(); g.fillStyle = f; g.fill(); }; g.save(); g.translate(x, y); g.rotate(-(o.a || 0) * RAD);
    P([[-.47, -.03], [-.535, -.215], [-.445, -.215], [-.4, -.13, -.29, -.075]], D.fade(g, -l * .5, 0, -l * .3, 0, [D.shade(c, -.1), D.shade(c, -.45)])); P([[-.5, -.035], [-.24, -.098, -.06, -.1], [-.02, -.165, .07, -.168], [.17, -.165, .215, -.082], [.36, -.07, .43, -.03], [.455, .005, .43, .035], [.34, .088, .14, .096], [-.08, .1, -.27, .045], [-.4, .01, -.5, -.012]], D.fade(g, 0, -l * .16, 0, l * .1, ['#ffffff', '#e8ebf5', '#9aa1ba']));
    P([[-.5, -.03], [-.24, -.02, 0, -.012], [.24, -.012, .438, -.018], [.45, .01, .43, .035], [.3, .042, .1, .036], [-.2, .03, -.5, -.012]], D.fade(g, 0, -l * .02, 0, l * .04, [D.shade(c, .12), c, D.shade(c, -.3)])); P([[-.035, -.108], [.005, -.148, .07, -.15], [.14, -.148, .18, -.088]], 'rgba(28,44,82,.95)'); D.line(g, l * .07, -l * .15, l * .07, -l * .09, '#e8ebf5', Math.max(1, l * .014)); D.line(g, -l * .01, -l * .125, l * .05, -l * .137, 'rgba(190,220,255,.7)', Math.max(1, l * .012));
    P([[-.52, -.055], [-.33, -.066], [-.325, -.044], [-.52, -.036]], D.shade(c, -.2)); if (o.hatch) { g.save(); g.translate(-l * .06, l * .094); g.rotate(1.1 * o.hatch); D.box(g, 0, 0, l * .1, l * .014, 1, '#7d84a0'); g.restore(); } P([[-.14, .034], [-.1, .012, .06, .01], [.2, .014, .235, .036], [.19, .056, .03, .058], [-.1, .056, -.14, .034]], D.fade(g, 0, l * .01, 0, l * .06, [D.shade(c, .35), D.shade(c, -.25)]));
    D.box(g, l * .43, -l * .022, l * .035, l * .05, l * .02, '#565c78'); const b = l * .13 * (o.t == null || L.calm() ? 1 : Math.abs(Math.cos(o.t * 31))); g.beginPath(); g.ellipse(l * .468, 0, l * .012, l * .135, 0, 0, TAU); g.fillStyle = 'rgba(214,226,255,.24)'; g.fill(); D.line(g, l * .468, -b, l * .468, b, 'rgba(236,242,255,.75)', Math.max(1, l * .014)); g.restore();
  };
  /* Named mistakes for one problem: a mistake that happens to be right, or that gives the same number as an earlier one in the list, is left out. */
  U.slips = (ans, list) => list.reduce((a, t) => t[0] == null || !isFinite(t[0]) || Math.abs(t[0] - ans) < .03 * Math.abs(ans) || a.some(q => Math.abs(q[0] - t[0]) < .025 * Math.abs(q[0])) ? a : a.concat([t]), []);
  /* sine and cosine as a calculator gives them when it is set to radians */
  U.wild = { sin: Math.sin, cos: Math.cos, tan: Math.tan }; U.RADIAN = 'Your calculator is not set to degrees. Type sin 30: it must give 0.500. If it does not, look for a setting called DEG.';

  /* the park of the front page: hills, trees and lamps at night. y: the ground */
  const tint = a => a < 45 ? D.mixed('#3fc8ff', '#a08cff', (a - 15) / 30) : D.mixed('#a08cff', '#ff7cc0', (a - 45) / 30);
  const park = (g, w, h, y, plain) => {
    g.fillStyle = D.fade(g, 0, 0, 0, y, ['#03050d', '#0a1230', '#1a2450']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .85, Math.round(w / (plain ? 9 : 5)), 'park'); const wave = (x, a, b, c) => a + b * Math.sin(x / w * 5 + c) + b * .5 * Math.sin(x / w * 13 + c * 2); [[.16, .05, 1, '#101a3c'], [.09, .035, 3, '#0c1530']].forEach(([a, b, c, f]) => { g.beginPath(); g.moveTo(0, y); for (let i = 0; i <= 60; i++) g.lineTo(w * i / 60, y - y * wave(w * i / 60, a, b, c)); g.lineTo(w, y); g.fillStyle = f; g.fill(); });
    const r = L.rng(77), n = Math.round(w / (plain ? 17 : 15)); for (let i = 0; i < n; i++) { const x = w * (i + r() * .8) / n, s = h * (.035 + .05 * r()); D.line(g, x, y, x, y - s, '#060a18', Math.max(1.4, h * .006)); D.dot(g, x, y - s * 1.25, s * .62, r() < .5 ? '#081226' : '#0a162d'); } if (!plain) [.3, .56, .82].forEach(q => { const x = w * q, t = y - h * .13; D.line(g, x, y, x, t, '#2b3558', 2); D.glow(g, x, t, h * .09, [255, 214, 140], .55); D.dot(g, x, t, Math.max(1.8, h * .007), '#fff0c8'); });
    g.fillStyle = D.fade(g, 0, y, 0, h, ['#1b4a35', '#0d2a22', '#060f12']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#8fdcb8', Math.max(1.2, h * .005));
  };

  L.unit({
    id: 'chapter-3', c: 3, title: 'Motion in Two Dimensions',
    lead: 'How does something move that flies forward and falls at the same time? In six short stops you plan the flight of a drone, throw balls, cross a river, and watch a ball from inside and from outside a train. At the end you drop a package from a plane, and it has to land right next to a life raft.',
    groups: [
      { title: 'Arrows', ids: ['arrows', 'parts'] },
      { title: 'In flight and on the move', ids: ['drop', 'throw', 'river', 'view', 'finale'] }
    ],
    formulas: [
      { title: 'Adding arrows', rows: [
        ['*R* = \u221a(*A*^{2} + *B*^{2})', 'Length of the sum of two arrows at a right angle (Pythagoras).'],
        ['longer \u2212 shorter \u2264 *R* \u2264 longer + shorter', 'At any angle, the length of the sum lies between the difference and the sum of the two lengths.'],
        ['*A* \u2212 *B* = *A* + (\u2212*B*)', 'To take an arrow away, add its opposite: just as long, but pointing the other way.']] },
      { title: 'The two parts of an arrow', rows: [
        ['*A*_{x} = *A* cos *\u03b8*', 'The x part, sideways. *\u03b8* is the angle above the horizontal.'],
        ['*A*_{y} = *A* sin *\u03b8*', 'The y part, up.'],
        ['*A* = \u221a(*A*_{x}^{2} + *A*_{y}^{2})', 'The length, from the two parts.'],
        ['tan *\u03b8* = ' + F('*A*_{y}', '*A*_{x}'), 'The angle, from the two parts: *\u03b8* = tan^{\u22121}(*A*_{y} / *A*_{x}), for an arrow that points to the right.'],
        ['*R*_{x} = *A*_{x} + *B*_{x}', 'The x parts add up, with their signs.'],
        ['*R*_{y} = *A*_{y} + *B*_{y}', 'The y parts add up, with their signs.']] },
      { title: 'Dropped, or shot exactly sideways, without air', rows: [
        ['*x* = *v*_{x}*t*', 'How far sideways. The sideways speed stays the same. Turned around: *v*_{x} = *x* / *t*.'],
        ['*y* = \u00bd*gt*^{2}', 'How far it has fallen, if it starts exactly sideways or is dropped.'],
        ['*t* = \u221a(2*h* / *g*)', 'Time of the fall from the height *h*.'],
        ['*d* = *v* *t*', 'How far before the raft a plane has to release the package.']] },
      { title: 'Thrown over level ground, without air', rows: [
        ['*t*_{up} = *v*_{y} / *g*', 'Time to the highest point. The way down takes as long.'],
        ['*h* = ' + F('*v*_{y}^{2}', '2*g*'), 'Height of the highest point above the start.'],
        ['*R* = *v*_{x} \u00d7 2*t*_{up}', 'Range: the x part times the whole time in the air.'],
        ['*R* = ' + F('*v*^{2} sin(2*\u03b8*)', '*g*'), 'Range, from the speed *v* and the angle *\u03b8*. Biggest at 45\u00b0.']] },
      { title: 'Rivers, wind and trains', rows: [
        ['over the ground = through the water + the water itself', 'Velocities add like arrows. For a plane: through the air, plus the wind.'],
        ['*t* = width / *v*_{y}', 'Time to cross a river. *v*_{y} is the part of the boat\u2019s velocity that points across.'],
        ['drift = *v*_{water} \u00d7 *t*', 'How far downstream the boat lands, if it points straight across.'],
        ['seen from outside = seen from inside + velocity of the train', 'On one line, add or subtract.'],
        ['*t* = distance / speed', 'Time for a trip. Take the speed over the ground, or the speed at which a gap closes.'],
        ['tan *\u03b8* = ' + F('*v*', '*v*_{rain}'), 'How far the rain seems tilted from straight down, for somebody who moves at the speed *v*.']] },
      { title: 'Numbers', rows: [
        ['*g*', '9.80 m/s^{2} near the ground, pointing down. On the Moon 1.62 m/s^{2}.'],
        ['Check of the calculator', 'sin\u00a030\u00b0 = 0.500, cos\u00a060\u00b0 = 0.500, tan\u00a045\u00b0 = 1.00, tan^{\u22121}\u00a01 = 45\u00b0. If not, set it to degrees (DEG).']] }
    ],

    /* what the student measured and worked out, for the report */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, card = (title, text, more) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), text ? el('p', { html: L.mk(text) }) : null, more || null)), hike = kept('parts', 'lab2'), pts = (kept('throw', 'lab1').pts || []).slice().sort((a, b) => a.v - b.v || a.air - b.air || a.a - b.a), pack = kept('finale', 'lab1').log || [], tow = kept('finale', 'lab2');
      const ends = [1, 2].filter(i => hike.h && hike.got && hike.got[i].R).map(i => { const q = U.hike(hike.h[i]); return ['First hike', 'Second hike'][i - 1] + ': ' + L.fix(q.X, 2) + ' km east and ' + L.fix(q.Y, 2) + ' km north, so <b>' + L.fix(q.R, 2) + ' km</b> from the camp'; }); if (ends.length && U.hike) card('My hiker', ends.join('. ') + '.');
      if (pts.length && U.hills) {
        const far = (v, air) => { const q = pts.filter(p => p.v === v && p.air === air); return q.length > 2 ? q.reduce((m, p) => p.R > m.R ? p : m) : null; }, a = far(20, 0), b = far(30, 1), top = el('div', { class: 'keep' }, el('h3', { text: 'My throws' })), box = el('div', { class: 'own' }, top); host.append(box);
        L.figure(top, { height: () => 270, label: 'Graph of distance against angle with ' + pts.length + ' throws.', draw: (g, w, h) => D.onPaper(() => U.hills(g, w, h, pts, true)) });
        const say = [a && 'Without air, at 20 m/s, my longest throw was at <b>' + a.a + '\u00b0</b>, ' + L.fix(a.R, 2) + ' m', b && 'With air, at 30 m/s, it was at <b>' + b.a + '\u00b0</b>, ' + L.fix(b.R, 2) + ' m'].filter(Boolean); if (say.length) box.append(el('p', { html: L.mk(say.join('. ') + '.') })); box.append(L.table('My throws', U.throwBook.cols.map(c => c[0]), pts.map(r => U.throwBook.cols.map(c => c[1](r)))));
      }
      if (pack.length) card('My rescue flight', 'I worked out where the package had to be released.' + (tow.start ? ' The boat had to start <b>' + tow.start + ' m</b> upstream.' : ''), L.table('My rescue flight', ['Height', 'Speed', 'Released before the raft', 'Tries', 'It landed'], pack.map(r => [L.fix(r.h, 1) + ' m', L.fix(r.v, 1) + ' m/s', L.fix(r.d, 0) + ' m', String(r.n), Math.abs(r.miss) < 1 ? 'right next to the raft' : Math.abs(r.miss) + ' m from the raft'])));
    },

    /* The front page: a park at night, and balls that all start with the same speed. Every angle draws its own curve, and all of them end on the same line. */
    hero(host) {
      const EVERY = .62, STAY = 5.2, LIST = [45, 30, 60, 20, 70, 38, 52, 25, 65, 45, 33, 57];
      L.scene(host, { at: 9.1, height: w => w < 480 ? 250 : Math.min(430, w * .64), label: 'A park at night. Glowing balls start from one point, all with the same speed but at different angles. Each one draws a curve in the sky. The ball at 45 degrees gets farthest, and pairs such as 30 and 60 degrees land on the same spot.', draw(g, w, h, time) {
        const sm = w < 480, y = h * .84, x0 = w * .085, far = Math.min(w * .83, (y - h * .07) / .45), up = 2.35, i1 = Math.floor(time / EVERY); park(g, w, h, y);
        for (let i = Math.max(0, i1 - 16); i <= i1; i++) {
          const a = LIST[i % LIST.length], T = up * U.sin(a) / U.sin(45), age = time - i * EVERY, u = Math.min(1, age / T), fade = age < T ? 1 : 1 - (age - T) / STAY; if (fade <= 0) continue; const R = far * U.sin(2 * a), H = far * U.sin(a) ** 2 / 2, c = tint(a), P = q => [x0 + R * q, y - 4 * H * q * (1 - q)], p = []; for (let j = 0; j <= 44; j++) p.push(P(u * j / 44));
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16 * fade; D.path(g, p, c, sm ? 7 : 11); g.globalAlpha = .85 * fade; D.path(g, p, c, sm ? 1.8 : 2.4); if (u < 1) { g.globalAlpha = 1; D.glow(g, ...P(u), sm ? 18 : 28, [236, 248, 200], .95); } else { g.globalAlpha = fade; D.glow(g, x0 + R, y, (sm ? 12 : 19) * (1 + .8 * Math.max(0, 1 - (age - T) * 2)), [255, 225, 170], .75); } g.restore(); if (u < 1) U.ball(g, ...P(u), sm ? 4 : 5.6, '#e6f56a'); else D.dot(g, x0 + R, y, sm ? 1.8 : 2.4, D.mixed('#ffffff', '#ffd9a0', .5));
        }
        D.box(g, x0 - (sm ? 9 : 13), y - (sm ? 3 : 4), sm ? 18 : 26, sm ? 6 : 8, 3, '#aab3cf');
      } });
    },
    /* a picture without words, for the list */
    cover(g, w, h) {
      const y = h * .82, x0 = w * .09, far = Math.min(w * .82, (y - h * .07) / .47); park(g, w, h, y, true); g.save(); g.globalCompositeOperation = 'lighter'; [20, 32, 45, 58, 70].forEach(a => { const R = far * U.sin(2 * a), H = far * U.sin(a) ** 2 / 2, p = [], c = tint(a); for (let j = 0; j <= 40; j++) p.push([x0 + R * j / 40, y - 4 * H * j / 40 * (1 - j / 40)]); g.globalAlpha = .2; D.path(g, p, c, h * .055); g.globalAlpha = 1; D.path(g, p, c, Math.max(1.6, h * .016)); }); g.restore();
      [[45, .62], [70, .5], [20, .8]].forEach(([a, u]) => { const x = x0 + far * U.sin(2 * a) * u, z = y - 4 * far * U.sin(a) ** 2 / 2 * u * (1 - u); D.glow(g, x, z, h * .13, [236, 248, 200], .9); U.ball(g, x, z, h * .032, '#e6f56a'); });
    }
  });
})();
