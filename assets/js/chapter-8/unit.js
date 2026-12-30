/* Chapter 8: what the chapter is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, el = L.el, PI = Math.PI;

  /* What the stops of this chapter share. A and B are the colors of the two things that meet, so that their momentum arrows can be told apart. */
  const U = L.c8 = { G: 9.80, A: '#6aa8ff', B: '#ff8f80', PA: '#1f63d6', PB: '#c4402f', kg: 'kg\u00b7m/s' };
  /* a number with its sign: +2.0, \u22122.0, 0.0 */
  U.sign = (x, dec) => { const s = L.fix(x, dec == null ? 1 : dec); return +x.toFixed(dec == null ? 1 : dec) > 0 ? '+' + s : s; };
  /* an exact number with only as many decimals as it needs, but at least three digits: 1,019.2 or 707 or 0.0400. With these, the steps of a problem add up on paper. */
  U.exact = (x, most) => { let d = 0; while (d < (most || 3) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; const s = L.fix(x, d); return x && s.replace(/\D/g, '').replace(/^0+/, '').length < 3 ? L.num(x) : s; };
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .03 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 80 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && a[1] !== b[1] && near(a[0], b[0]))))); return q;
  };
  U.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  U.ease = u => { u = U.clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  /* Two things meet on a line. e = 1: they bounce perfectly, 0: they stick together. Gives both velocities afterward. The sum of m times v stays the same for every e. */
  U.hit = (m1, v1, m2, v2, e) => { const M = m1 + m2, c = (m1 * v1 + m2 * v2) / M, r = e * (v1 - v2); return [c - r * m2 / M, c + r * m1 / M]; };

  /* a thick line with round ends and corners */
  U.limb = (g, pts, w, c) => { g.save(); g.lineCap = g.lineJoin = 'round'; D.path(g, pts, c, w); g.restore(); };

  /* A momentum arrow: thick, so that its length can be read. From (x1, y1) to (x2, y2), th = height of its head */
  U.fat = (g, x1, y1, x2, y2, th, c, o) => {
    o = o || {}; const n = Math.hypot(x2 - x1, y2 - y1); if (n < 1) return; const h = Math.min(th * .95, n * .6), b = th * .29, t = th * .5; g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1));
    g.beginPath(); g.moveTo(0, -b); g.lineTo(n - h, -b); g.lineTo(n - h, -t); g.lineTo(n, 0); g.lineTo(n - h, t); g.lineTo(n - h, b); g.lineTo(0, b); g.closePath();
    if (o.hollow) { g.setLineDash(o.dash || []); g.strokeStyle = c; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(); } else { g.fillStyle = o.flat ? c : D.fade(g, 0, -t, 0, t, [D.shade(c, .3), c, D.shade(c, -.22)]); g.fill(); } g.restore();
  };

  /* A bar of momentum: blue is still there, orange has been taken away by a force. full = the momentum that would fill the whole width */
  U.split = (g, x, y, w, h, p0, left, full) => { const P = q => x + w * clip(q / full); D.box(g, x, y, w, h, 3, '#0b0e18', '#262b40', 1); if (left > p0 * .002) D.box(g, x, y, Math.max(1.5, P(left) - x), h, 3, D.fade(g, 0, y, 0, y + h, ['#a9cbff', U.A, '#3b6cc0'])); if (p0 - left > p0 * .002) D.box(g, P(left) + .6, y + .6, Math.max(1, P(p0) - P(left) - 1.2), h - 1.2, 3, 'rgba(255,154,98,.26)', D.c.force, 1.2); };
  const clip = u => Math.max(0, Math.min(1, u));

  /* A row of choices inside a text, for a figure with several pictures. options: [[value, name], ...], f(value) runs when the student picks one */
  let picks = 0;
  U.choose = (host, name, options, f) => {
    const id = 'c8p' + ++picks, box = el('fieldset', { class: 'seg', style: 'border:0;padding:0;margin:14px 0 4px' }, el('legend', { class: 'sr', text: name })), labels = []; host.append(box); const paint = v => labels.forEach(([k, l]) => { l.style.color = k === v ? '#fff' : ''; });
    options.forEach(([v, s], i) => { const r = el('input', { type: 'radio', name: id, id: id + i, value: v, onchange: () => { paint(v); f(v); } }), l = el('label', { for: id + i, text: s }); if (!i) r.checked = true; labels.push([v, l]); box.append(r, l); }); paint(options[0][0]); return box;
  };

  /* A dark hall with lamps under the roof. y = the floor, n = how many lamps */
  U.hall = (g, w, y, n, top) => {
    top = top || 0; g.fillStyle = D.fade(g, 0, top, 0, y, ['#04050b', '#0a0e1b', '#151c32']); g.fillRect(0, top, w, y - top);
    for (let i = 0; i < n; i++) { const x = w * (i + .5) / n, s = w / n * .42; g.fillStyle = D.fade(g, 0, top, 0, y, ['rgba(255,240,205,.17)', 'rgba(255,240,205,.012)']); g.beginPath(); g.moveTo(x - 10, top); g.lineTo(x + 10, top); g.lineTo(x + s, y); g.lineTo(x - s, y); g.fill(); D.glow(g, x, top, 26, [255, 240, 200], .4); D.box(g, x - 13, top - 3, 26, 6, 3, '#fff1cc'); }
  };

  /* A truck with a long box, seen from the side. (x, y) is on the road below its middle, l its length. o: face, c, turn (angle of the wheels) */
  U.truck = (g, x, y, l, o) => {
    o = o || {}; const c = o.c || '#4f86e8', q = (a, b, w, h, r, f, s) => D.box(g, a * l, -b * l, w * l, h * l, r * l, f, s, 1), poly = (p, f) => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a * l, -b * l) : g.moveTo(a * l, -b * l)); g.closePath(); g.fillStyle = f; g.fill(); }; g.save(); g.translate(x, y); g.scale(o.face || 1, 1);
    q(-.48, .095, .94, .03, .004, '#2a2f45'); q(-.49, .37, .7, .275, .008, D.fade(g, 0, -.37 * l, 0, -.095 * l, ['#f4f6fc', '#ccd2e5', '#8c94b2']), 'rgba(255,255,255,.5)'); for (let i = 1; i < 7; i++) D.line(g, (-.49 + i * .1) * l, -.36 * l, (-.49 + i * .1) * l, -.105 * l, 'rgba(60,66,96,.2)', 1); q(-.49, .15, .7, .018, 0, c);
    poly([[.225, .075], [.225, .33], [.25, .35], [.36, .35], [.415, .21], [.468, .19], [.482, .165], [.482, .075]], D.fade(g, 0, -.35 * l, 0, -.075 * l, [D.shade(c, .4), c, D.shade(c, -.45)])); poly([[.29, .21], [.29, .32], [.352, .32], [.394, .21]], 'rgba(16,20,34,.9)'); q(.462, .14, .02, .028, .004, '#fff2c4');
    [-.4, -.315, .15, .375].forEach(k => { const r = .046 * l; D.dot(g, k * l, -r, r, '#15161f'); D.ring(g, k * l, -r, r, '#3b3e50', l * .007); D.dot(g, k * l, -r, r * .55, '#aeb3c8'); for (let i = 0; i < 5; i++) { const a = (o.turn || 0) + i * D.TAU / 5; D.dot(g, k * l + Math.cos(a) * r * .34, -r + Math.sin(a) * r * .34, Math.max(.7, r * .09), '#565b72'); } }); g.restore();
  };

  /* a polished steel ball: bright sky above, a dark horizon, light from the floor below. glow = 0..1 */
  U.steel = (g, x, y, r, glow) => {
    if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r * 2.6, [130, 185, 255], .5 * glow); g.restore(); } const f = g.createLinearGradient(0, y - r, 0, y + r); [[0, '#ffffff'], [.2, '#dfe7f7'], [.44, '#8e9ab8'], [.53, '#2a3044'], [.62, '#1a1f30'], [.8, '#5a6684'], [1, '#b9c6e4']].forEach(q => f.addColorStop(...q)); D.dot(g, x, y, r, f);
    const e = g.createRadialGradient(x, y, r * .55, x, y, r); e.addColorStop(0, 'rgba(8,11,22,0)'); e.addColorStop(1, 'rgba(8,11,22,.72)'); D.dot(g, x, y, r, e); const q = g.createRadialGradient(x - r * .36, y - r * .46, 0, x - r * .36, y - r * .46, r * .5); q.addColorStop(0, 'rgba(255,255,255,.98)'); q.addColorStop(.35, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); D.dot(g, x, y, r, q); g.beginPath(); g.arc(x, y, r * .93, .5, 1.9); g.strokeStyle = 'rgba(160,205,255,.55)'; g.lineWidth = Math.max(1, r * .06); g.stroke();
  };
  /* Balls on strings, seen from the front. x = the middle of the row, y = where the strings are tied, l = length of the strings, r = radius, th = the angle of each ball (to the right is plus). o: glow, thin (few details, for small pictures), at = [i, strength] a flash where two balls meet */
  U.cradle = (g, x, y, l, r, th, o) => {
    o = o || {}; const n = th.length, P = th.map((a, i) => { const px = x + (i - (n - 1) / 2) * 2 * r; return [px, px + l * Math.sin(a), y + l * Math.cos(a)]; }); P.forEach(([px, bx, by]) => { if (o.thin) D.line(g, px, y, bx, by, 'rgba(200,212,240,.85)', 1.6); else [-1, 1].forEach(k => D.line(g, px + k * r * .3, y, bx, by - r * .8, 'rgba(190,205,240,.6)', 1)); });
    P.forEach(([, bx, by], i) => { if (o.thin) { const q = g.createRadialGradient(bx - r * .35, by - r * .4, r * .1, bx, by, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#aab6d2'); q.addColorStop(1, '#4a5575'); D.dot(g, bx, by, r, q); } else { U.steel(g, bx, by, r, (o.glow || 0) * (Math.abs(th[i]) > .02 ? 1 : .35)); D.dot(g, bx, by - r * .96, Math.max(1.2, r * .09), '#dfe7f7'); } });
  };

  /* An air track: a metal beam with rows of small holes. Air blows out, and the carts float on it. y = its upper edge */
  U.rail = (g, x0, x1, y) => {
    const w = x1 - x0; [.1, .9].forEach(u => { const x = x0 + w * u; g.fillStyle = D.fade(g, 0, y + 12, 0, y + 27, ['#6b7391', '#2c3249']); g.beginPath(); g.moveTo(x - 9, y + 12); g.lineTo(x + 9, y + 12); g.lineTo(x + 15, y + 27); g.lineTo(x - 15, y + 27); g.fill(); });
    D.box(g, x0, y, w, 13, 3, D.fade(g, 0, y, 0, y + 13, ['#f4f6fd', '#aab2cc', '#5b6382', '#2e3450'])); for (let x = x0 + 8; x < x1 - 4; x += 9) { D.dot(g, x, y + 4.5, 1, 'rgba(18,24,44,.6)'); D.dot(g, x + 4.5, y + 8.5, 1, 'rgba(18,24,44,.5)'); } [x0, x1].forEach((x, i) => D.box(g, i ? x - 5 : x, y - 12, 5, 14, 1.5, '#8b93b0'));
  };
  /* A cart on the air track. x = its middle, y = the upper edge of the track, l = its length. o: c, name, n (plates on it), ph (height of a plate), text (above it), ends: [left, right] bumpers 'magnet' | 'rubber' | 'clay' */
  U.cartH = l => l * .36;
  U.cart = (g, x, y, l, o) => {
    const h = U.cartH(l), b = y - 3, n = o.n || 0, ph = o.ph || 4; D.glow(g, x, y - 1, l * .62, [150, 200, 255], .28); D.box(g, x - l / 2, b - h, l, h, Math.min(6, h * .3), D.fade(g, 0, b - h, 0, b, [D.shade(o.c, .35), o.c, D.shade(o.c, -.5)]), D.shade(o.c, .5), 1.1); D.box(g, x - l * .44, b - h * .24, l * .88, h * .1, 1, 'rgba(255,255,255,.22)');
    for (let i = 0; i < n; i++) D.box(g, x - l * .3, b - h - (i + 1) * ph, l * .6, ph - .8, 1, D.fade(g, x - l * .3, 0, x + l * .3, 0, ['#7a829e', '#eef1fa', '#8c94b0', '#5a6180']));
    (o.ends || []).forEach((e, i) => { if (!e) return; const k = i ? 1 : -1, ex = x + k * l / 2, m = b - h * .5; if (e === 'magnet') { D.box(g, i ? ex : ex - l * .1, m - h * .36, l * .1, h * .72, 1.5, D.fade(g, 0, m - h * .36, 0, m + h * .36, ['#ff9a90', '#e04a40', '#9b2b25'])); } if (e === 'rubber') { g.beginPath(); g.ellipse(ex, m, l * .1, h * .34, 0, 0, D.TAU); g.fillStyle = '#39415c'; g.fill(); g.strokeStyle = '#8d96b5'; g.lineWidth = 1.2; g.stroke(); } if (e === 'clay') { g.beginPath(); g.ellipse(ex, m, l * .085, h * .36, 0, 0, D.TAU); g.fillStyle = D.fade(g, 0, m - h * .36, 0, m + h * .36, ['#d9a878', '#9a6a42']); g.fill(); } });
    if (o.name) D.text(g, o.name, x, b - h * .52, { a: 'center', s: Math.max(13, Math.min(19, h * .62)), b: 800, c: '#fff', halo: D.shade(o.c, -.45) }); if (o.text) D.text(g, o.text, x, b - h - n * ph - 10, { a: 'center', s: 13, b: 600, c: '#fff', halo: '#05060c' }); return b - h - n * ph - (o.text ? 20 : 0);
  };
  /* The picture of this whole chapter: the momentum arrows of two things on a line, laid end to end. The thin white arrow is their sum.
     o: x, w (room for the arrows), y (first row), gap, lo, hi (range in kg\u00b7m/s), dec, rows: [{ name, p: [a, b], hide (b is not known yet) } or { name, wait: text }] */
  U.sum = (g, o) => {
    const X = q => o.x + o.w * (q - o.lo) / (o.hi - o.lo), th = o.th || 13, end = o.y + (o.rows.length - 1) * o.gap + 38, dec = o.dec == null ? 2 : o.dec; if (o.zero !== false) D.text(g, '0', X(0), end + 8, { a: 'center', s: 12.5 });
    o.rows.forEach((r, i) => {
      const y = o.y + i * o.gap, put = (s, x, c, a) => D.text(g, s, x, y, { s: 13, b: 650, c, a, halo: '#000' }); put(r.name, 12, '#fff'); if (r.wait) { D.text(g, r.wait, 12, y + 21, { s: 13, c: '#8f93aa' }); return; }
      D.line(g, X(0), y + 8, X(0), y + 38, 'rgba(255,255,255,.4)', 1.2); const [a, b] = r.p, s = a + b, x1 = 12 + o.col, w1 = put((o.names || 'AB')[0] + ' ' + U.sign(a, dec), x1, '#a9cbff'); const w2 = put((o.names || 'AB')[1] + ' ' + (r.hide ? '?' : U.sign(b, dec)), x1 + w1 + (o.sep || 14), '#ffb9ae'), t = 'sum ' + (r.hide ? '?' : U.sign(s, dec)), u = t + ' kg\u00b7m/s'; put(o.right - g.measureText(u).width > x1 + w1 + (o.sep || 14) + w2 + 10 ? u : t, o.right, '#fff', 'right');
      const back = a * b < 0, ya = y + 16, yb = back ? ya + th * .86 : ya, ys = ya + th * (back ? 1.55 : .95) + 1; if (Math.abs(a) > 1e-4) U.fat(g, X(0), ya, X(a), ya, th, U.A); if (Math.abs(b) > 1e-4) U.fat(g, X(a), yb, X(s), yb, th, U.B, r.hide ? { hollow: true, dash: [3, 3] } : null); if (back) D.line(g, X(a), ya - th / 2, X(a), yb + th / 2, 'rgba(255,255,255,.4)', 1);
      if (!r.hide) { if (Math.abs(X(s) - X(0)) > 4) D.arrow(g, X(0), ys, X(s), ys, '#fff', 2); else D.dot(g, X(0), ys, 3.4, '#fff'); }
    });
  };
  /* Kinetic energy as bars of equal total length. o: x, w, y, gap, full (J), right, col, rows: [{ name, p: [a, b], heat } or { name, wait }] */
  U.energy = (g, o) => o.rows.forEach((r, i) => {
    const y = o.y + i * o.gap, h = 13, yb = y + 9; D.text(g, r.name, o.x, y, { s: 13, b: 650, c: '#fff', halo: '#000' }); if (r.wait) { D.box(g, o.x, yb, o.w, h, 3, '#0b0e18', '#262b40', 1); return; } let x = o.x; const s = r.p[0] + r.p[1]; D.text(g, r.heat > 1e-6 ? L.fix(s, 3) + ' J, and ' + L.fix(r.heat, 3) + ' J ' + (o.long ? 'turned into heat' : 'heat') : L.fix(s, 3) + ' J', o.x + o.col, y, { s: 13, b: 650, c: '#ffe0a8', halo: '#000' }); D.box(g, o.x, yb, o.w, h, 3, '#0b0e18', '#262b40', 1);
    [[r.p[0], U.A], [r.p[1], U.B], [r.heat || 0, '#ffb03b']].forEach(([v, c], k) => { const w = o.w * v / o.full; if (w < .6) return; if (k === 2) { g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x + w / 2, yb + h / 2, Math.min(40, w * .7), [255, 140, 40], .5); g.restore(); } D.box(g, x + .5, yb, Math.max(1, w - 1), h, 2.5, D.fade(g, 0, yb, 0, yb + h, k === 2 ? ['#ffe08a', '#ff8a2a', '#c2410c'] : [D.shade(c, .3), c, D.shade(c, -.25)])); x += w; });
  });
  /* a range that fits all arrows and keeps some room at the sides */
  U.range = (list, least) => { let lo = 0, hi = 0; list.forEach(([a, b]) => { lo = Math.min(lo, a, a + b); hi = Math.max(hi, a, a + b); }); if (lo < -1e-6) hi = Math.max(hi, -lo * .85); const want = Math.max(least || 0, hi - lo) * 1.06, mid = lo < -1e-6 && hi < 1e-6 ? 1 : lo > -1e-6 ? 0 : -lo / (hi - lo); const more = want - (hi - lo); return [lo - more * mid, hi + more * (1 - mid)]; };

  /* the edge of the Earth, seen from above: blue sea, some clouds, a thin shining layer of air */
  U.earth = (g, x, y, r) => {
    g.save(); const a = g.createRadialGradient(x, y, r * .97, x, y, r * 1.12); a.addColorStop(0, 'rgba(120,190,255,.75)'); a.addColorStop(.3, 'rgba(80,150,255,.28)'); a.addColorStop(1, 'rgba(80,150,255,0)'); D.dot(g, x, y, r * 1.12, a); const f = g.createRadialGradient(x - r * .2, y - r * .5, r * .1, x, y, r); f.addColorStop(0, '#2f7fd6'); f.addColorStop(.7, '#1a55a6'); f.addColorStop(1, '#0d2f6b'); D.dot(g, x, y, r, f); g.beginPath(); g.arc(x, y, r, 0, D.TAU); g.clip(); const q = L.rng(21); for (let i = 0; i < 26; i++) { const e = -PI / 2 + (q() - .5) * 2.2, d = r * (.72 + .26 * q()), l = r * (.06 + .16 * q()); g.save(); g.translate(x + Math.cos(e) * d, y + Math.sin(e) * d); g.rotate(e + PI / 2 + (q() - .5) * .5); g.beginPath(); g.ellipse(0, 0, l, l * .13, 0, 0, D.TAU); g.fillStyle = 'rgba(235,245,255,' + (.08 + .16 * q()) + ')'; g.fill(); g.restore(); } g.restore(); D.ring(g, x, y, r, 'rgba(190,226,255,.8)', 1.2);
  };

  L.unit({
    id: 'chapter-8', c: 8, title: 'Momentum and Collisions',
    lead: 'What does a crash have in common with a rocket, an egg that is caught softly, and a game of pool? In six short stops you brake, catch, push off, collide and fly, and you find one number that stays the same every time. At the end you use it like a crash expert: who drove too fast?',
    groups: [
      { title: 'What stays the same', ids: ['push', 'soft', 'recoil'] },
      { title: 'When things meet', ids: ['bounce', 'corner', 'rocket', 'finale'] }
    ],
    formulas: [
      { title: 'Momentum', rows: [
        ['*p* = *mv*', 'Momentum is mass times velocity. It is an arrow and points the way the thing moves. For the speed: *v* = *p*/*m*.'],
        ['*F*_{net} = ' + F('\u0394*p*', '\u0394*t*'), 'The net force is the change in momentum divided by the time it takes. For the time: \u0394*t* = \u0394*p*/*F*.']] },
      { title: 'Impulse', rows: [
        ['*F*\u0394*t* = \u0394*p*', 'Impulse: average net force times time. It equals the change in momentum, and it is the area under a graph of force against time.'],
        ['\u0394*p* = *mv*_{f} \u2212 *mv*_{0}', 'Final momentum minus first momentum. If a thing bounces back, *v*_{f} has the opposite sign.']] },
      { title: 'Conservation of momentum', rows: [
        ['*p*_{A} + *p*_{B} = *p*_{A}\u2032 + *p*_{B}\u2032', 'The sum before is the sum after, if no net force acts from outside. The mark \u2032 means \u201cafter\u201d.'],
        ['*m*_{A}*v*_{A}\u2032 = *m*_{B}*v*_{B}\u2032', 'Two things push off from each other and were at rest before. These are the sizes. The directions are opposite.']] },
      { title: 'Collisions', rows: [
        ['*m*_{A}*v*_{A} + *m*_{B}*v*_{B} = (*m*_{A} + *m*_{B})*v*\u2032', 'They stick together and move on with one velocity *v*\u2032.'],
        ['*KE*_{A} + *KE*_{B} = *KE*_{A}\u2032 + *KE*_{B}\u2032', 'Only in an elastic collision: the kinetic energy stays, too.'],
        ['*KE* = \u00bd*mv*^{2}', 'Kinetic energy, in joules. It has no direction.']] },
      { title: 'In a plane', rows: [
        ['*p*_{Ax} + *p*_{Bx} = *p*_{Ax}\u2032 + *p*_{Bx}\u2032', 'The x parts have their own conservation law.'],
        ['*p*_{Ay} + *p*_{By} = *p*_{Ay}\u2032 + *p*_{By}\u2032', 'So do the y parts. Mind the signs.'],
        ['*p* = \u221a(*p*_{x}^{2} + *p*_{y}^{2})', 'The size of an arrow from its two parts.']] },
      { title: 'Rockets', rows: [
        ['*F* = *v*_{e} ' + F('\u0394*m*', '\u0394*t*'), 'Thrust: the speed of the gas times the mass of gas that leaves per second.'],
        ['*a* = ' + F('*F* \u2212 *mg*', '*m*'), 'Acceleration straight up, without air. *mg* is the weight. Far out in space, leave it out.']] },
      { title: 'Marks on the road', rows: [
        ['*v* = \u221a(2*\u03bcgd*)', 'The speed at which a slide of the length *d* began. *\u03bc* is the grip of the tires.']] },
      { title: 'Numbers', rows: [
        ['*g*', '9.80 m/s^{2}'],
        ['1 N\u00b7s', '1 kg\u00b7m/s'],
        ['1 ms', '0.001 s'],
        ['1 kN', '1,000 N'],
        ['1 m/s', '2.24 mi/h']] }
    ],

    /* What the student measured on the air track, and the report on the crash. */
    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, runs = kept('recoil', 'lab1'), p = U.police && U.police(kept('finale', 'lab1')); if (U.sums) { const was = U.known; U.known = !!(runs.t || {}).mystery; L.notebookReport(host, U.sums, runs.pts, 'My releases on the air track'); U.known = was; }
      if (p) host.append(el('div', { class: 'own' }, el('div', { class: 'keep' }, el('h3', { text: 'My report on the crash' }), el('p', { html: L.mk('A blue car with a mass of ' + L.fix(p.c.A, 0) + ' kg came from the west, a red car with a mass of ' + L.fix(p.c.B, 0) + ' kg from the south. They crashed and stuck together. The limit is 15.6 m/s.') })), L.table('My report on the crash', ['What', 'How I know it'], p.rows)));
    },

    /* The front page: five steel balls in the dark. The first one hands its momentum on to the last one. The arrow below shows how big it is and which way it points. */
    hero(host) {
      const T = 1.8, A = .62;
      L.scene(host, {
        at: .33, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'Five steel balls hang in a row in the dark. The first one swings down and hits the row. The ball at the other end swings out, just as fast. An arrow for the momentum passes from one ball to the other.',
        draw(g, w, h, time) {
          const sm = w < 480, r = Math.min(h * .082, w * .058), y = h * .03, l = h * .62, x = w / 2, f = 2 * PI * time / T, c = Math.cos(f), v = Math.sin(f), left = c > 0, th = [left ? -A * c : 0, 0, 0, 0, left ? 0 : -A * c], by = y + l, fl = by + r + h * .035, near = Math.abs(((time / T * 2 + .5) % 1 + 1) % 1);
          D.glow(g, x, by, h * .75, [70, 120, 255], .3); g.fillStyle = D.fade(g, 0, fl, 0, h, ['rgba(60,90,170,.34)', 'rgba(20,30,70,0)']); g.fillRect(0, fl, w, h - fl); D.line(g, 0, fl, w, fl, 'rgba(140,170,240,.45)', 1.2); g.save(); g.beginPath(); g.rect(0, fl, w, h - fl); g.clip(); g.globalAlpha = .13; g.translate(0, 2 * fl); g.scale(1, -1); U.cradle(g, x, y, l, r, th, {}); g.restore();
          U.cradle(g, x, y, l, r, th, { glow: 1 });
          /* right after each hit a light runs through the row */
          if (!L.calm() && near < .1) { const u = near / .1, from = Math.floor(time / T * 2 + .5) % 2 ? -4 : 4, px = x + from * r * (1 - 2 * u); g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, px, by, r * 2.1, [255, 226, 160], .85 * (1 - u * .6)); g.restore(); }
          const i = left ? 0 : 4, bx = x + (i - 2) * 2 * r + l * Math.sin(th[i]), n = v * h * .3, ay = h * .875, edge = w - (sm ? 60 : 72), ax = U.clamp(bx - n / 2, Math.max(12, 12 - n), Math.min(edge, edge - n)); if (Math.abs(n) > 3) { g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, bx, ay, h * .13, [110, 170, 255], .3); g.restore(); U.fat(g, ax, ay, ax + n, ay, sm ? 15 : 22, left ? U.A : U.B); } D.text(g, 'momentum', x, h - (sm ? 9 : 12), { a: 'center', s: sm ? 13 : 14.5, b: 600, c: 'rgba(222,230,252,.92)', halo: '#0a1024' });
          /* on a wide screen the picture melts into the page */
          if (!sm) { g.save(); g.globalCompositeOperation = 'destination-out'; const q = ['#000', 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)']; g.fillStyle = D.fade(g, 0, 0, w * .16, 0, q); g.fillRect(0, 0, w * .16, h); g.fillStyle = D.fade(g, w, 0, w * .86, 0, q); g.fillRect(w * .86, 0, w * .14, h); g.restore(); }
        }
      });
    },

    /* The small picture for the list of chapters: two steel balls are about to meet */
    cover(g, w, h) {
      const y = h * .55, r = h * .215, a = w * .28, b = w * .72, th = h * .15, fl = y + r; D.glow(g, w / 2, y, h * .95, [70, 120, 255], .42); g.fillStyle = D.fade(g, 0, fl, 0, h, ['rgba(70,100,180,.45)', 'rgba(16,26,60,.1)']); g.fillRect(0, fl, w, h); g.save(); g.beginPath(); g.rect(0, fl, w, h); g.clip(); g.globalAlpha = .22; g.translate(0, 2 * fl); g.scale(1, -1); U.steel(g, a, y, r); U.steel(g, b, y, r); g.restore(); D.line(g, 0, fl, w, fl, 'rgba(160,190,245,.65)', Math.max(1, h * .009));
      g.save(); g.globalCompositeOperation = 'lighter'; const q = L.rng(5); for (let i = 0; i < 22; i++) { const e = i / 22 * 2 * PI + q() * .2, d = h * (.16 + .2 * q()), x1 = w / 2 + Math.cos(e) * h * .07, y1 = y + Math.sin(e) * h * .07, x2 = w / 2 + Math.cos(e) * d * .8, y2 = y + Math.sin(e) * d * 1.15; g.strokeStyle = D.fade(g, x1, y1, x2, y2, ['rgba(255,236,190,.9)', 'rgba(255,190,90,0)']); g.lineWidth = Math.max(1, h * .012); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } D.glow(g, w / 2, y, h * .36, [255, 214, 140], .8); D.glow(g, w / 2, y, h * .13, [255, 250, 230], .95); g.restore();
      U.steel(g, a, y, r, .9); U.steel(g, b, y, r, .9); U.fat(g, a - r * .85, h * .16, a + r * 1.45, h * .16, th, U.A); U.fat(g, b + r * .85, h * .16, b - r * 1.45, h * .16, th, U.B);
    }
  });
})();
