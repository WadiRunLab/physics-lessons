/* Unit 3: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, el = L.el;

  /* what the stops of this unit share. Free fall in m/s^2 on three worlds. */
  const U = L.u3 = { G: 9.80, MOON: 1.62, MARS: 3.71 };
  /* numbers for this unit always have a comma for the thousands: 1,050 */
  const comma = s => s.replace(/^(\D?)(\d)(\d{3})(?!\d)/, '$1$2,$3');
  U.fix = (x, dec) => comma(L.fix(x, dec || 0)); U.num = (x, n) => comma(L.num(x, n));
  /* an exact number with only as many decimals as it needs: 1,019.2 or 707. With these, the steps of a problem add up on paper. */
  U.exact = x => { let d = 0; while (d < 3 && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) > 1e-6 * 10 ** d) d++; return U.fix(x, d); };
  /* A maker of random problems in which every typical mistake has a number of its own. If two of them meet, or one meets the answer, new numbers are drawn. */
  U.clean = make => (r, k) => {
    const near = (a, b) => Math.abs(a - b) <= .03 * Math.max(Math.abs(a), Math.abs(b)); let q, i = 0;
    do { q = make(r, k); if (q.options) return q; } while (++i < 80 && (q.traps || []).some((a, n) => a[0] != null && (near(a[0], q.ans) || q.traps.some((b, m) => m > n && b[0] != null && a[1] !== b[1] && near(a[0], b[0]))))); return q;
  };
  /* a number with its sign: +2.0, \u22122.0, 0.0 */
  U.sign = (x, dec) => { const s = U.fix(x, dec == null ? 1 : dec); return +x.toFixed(dec == null ? 1 : dec) > 0 ? '+' + s : s; };
  /* calls f(q, i) for every multiple q = i * step between a and b: marks on a floor that scrolls */
  U.each = (a, b, step, f) => { for (let i = Math.ceil(a / step - 1e-9); i * step <= b; i++) f(i * step, i); };
  /* always the same "random" number from 0 to 1 for a whole number, for grain and stones that must not flicker */
  U.dust = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  /* where the front hand of D.person is, measured from the feet, for an arm at deg and a body that leans */
  U.hand = (h, deg, lean) => { const r = deg * Math.PI / 180, l = h * .19, r2 = r + (deg > 0 ? .35 : .15), x = Math.sin(r) * l + Math.sin(r2) * l * .9, y = -h * .76 + Math.cos(r) * l + Math.cos(r2) * l * .9, q = (lean || 0) * Math.PI / 180; return [x * Math.cos(q) - y * Math.sin(q), x * Math.sin(q) + y * Math.cos(q)]; };

  /* A row of choices inside a text, for a figure with several pictures. options: [[value, name], ...], f(value) runs when the student picks one */
  let picks = 0;
  U.choose = (host, name, options, f) => {
    const id = 'u3p' + ++picks, box = el('fieldset', { class: 'seg', style: 'border:0;padding:0;margin:10px 0 4px' }, el('legend', { class: 'sr', text: name })), labels = []; host.append(box);
    const paint = v => labels.forEach(([k, l]) => { l.style.color = k === v ? '#fff' : ''; });
    options.forEach(([v, s], i) => { const r = el('input', { type: 'radio', name: id, id: id + i, value: v, onchange: () => { paint(v); f(v); } }), l = el('label', { for: id + i, text: s }); if (!i) r.checked = true; labels.push([v, l]); box.append(r, l); }); paint(options[0][0]); return box;
  };

  /* a thick line with round ends and corners */
  const limb = (g, pts, w, c) => { g.save(); g.lineCap = g.lineJoin = 'round'; D.path(g, pts, c, w); g.restore(); };
  /* A person with a hat who reaches for a point with both hands. (x, y) is between the feet, h the height. o: face 1 | -1, hand [x, y], c (color), name (a letter on the shirt), lean (degrees), skates */
  U.skater = (g, x, y, h, o) => {
    const k = o.face || 1, w = h * .085, an = (o.lean || 0) * Math.PI / 180, at = (a, b) => [x + k * (a * h * Math.cos(an) + b * h * Math.sin(an)), y - (b * h * Math.cos(an) - a * h * Math.sin(an))], [sx, sy] = at(.012, .76), l = h * .185;
    const arm = (dx, dy, c) => { const hx = o.hand[0] + dx, hy = o.hand[1] + dy, d = Math.min(Math.hypot(hx - sx, hy - sy), 1.998 * l), a = Math.atan2(hy - sy, hx - sx), q = Math.acos(Math.max(0, Math.min(1, d / (2 * l)))) * k; limb(g, [[sx, sy], [sx + Math.cos(a + q) * l, sy + Math.sin(a + q) * l], [sx + Math.cos(a) * d, sy + Math.sin(a) * d]], w * .74, c); D.dot(g, sx + Math.cos(a) * d, sy + Math.sin(a) * d, w * .5, dx ? '#aeb3c8' : '#eef0f7'); };
    const leg = (q, c) => { const f = at(q, o.skates ? .055 : .035), n = at(q * .62 + .03, .26); limb(g, [at(-.01, .47), n, f], w, c); limb(g, [[f[0] - k * h * .012, f[1]], [f[0] + k * h * .05, f[1]]], w * .84, c); if (o.skates) { D.line(g, f[0] - h * .035, y - 1, f[0] + h * .06 * k + (k < 0 ? h * .02 : 0), y - 1, '#dfe6ff', Math.max(1.4, h * .012)); D.line(g, f[0] + k * h * .02, y - 1, f[0] + k * h * .02, f[1] + w * .3, '#aab3cc', Math.max(1.2, h * .01)); } };
    arm(k * -1, -h * .022, D.shade(o.c, -.42)); leg(-.1, '#8d93ad'); leg(.1, '#b6bbd0'); limb(g, [at(0, .5), at(.004, .755)], w * 1.95, o.c); const hd = at(.014, .912), r = h * .072; D.dot(g, hd[0], hd[1], r, '#e9ebf4');
    g.save(); g.translate(hd[0], hd[1]); g.rotate(k * an); g.beginPath(); g.arc(0, -r * .1, r * 1.1, Math.PI, 0); g.closePath(); g.fillStyle = D.shade(o.c, -.2); g.fill(); D.box(g, -r * 1.2, -r * .28, r * 2.4, r * .42, r * .2, D.shade(o.c, .4)); D.dot(g, 0, -r * 1.3, r * .34, D.shade(o.c, .5)); g.restore();
    arm(0, h * .012, D.shade(o.c, .24)); if (o.name) { const c = at(-.03, .6); D.text(g, o.name, c[0], c[1], { a: 'center', s: Math.max(13, h * .12), b: 800, c: '#fff', halo: D.shade(o.c, -.35) }); }
  };

  /* A truck with a big box. (x, y) is on the road below its middle, l its length. o: face, c, turn (angle of the wheels), brake */
  U.truck = (g, x, y, l, o) => {
    o = o || {}; const c = o.c || '#4a7be0', q = (a, b, w, h, r, f, s) => D.box(g, a * l, -b * l, w * l, h * l, r * l, f, s, 1); g.save(); g.translate(x, y); g.scale(o.face || 1, 1);
    q(-.485, .105, .95, .035, .006, '#2b2f42'); q(-.49, .455, .685, .355, .012, D.fade(g, 0, -.455 * l, 0, -.1 * l, ['#f1f3fa', '#c8cde0', '#8b91ac']), 'rgba(255,255,255,.5)'); for (let i = 1; i < 6; i++) D.line(g, (-.49 + i * .114) * l, -.445 * l, (-.49 + i * .114) * l, -.11 * l, 'rgba(60,66,96,.22)', 1); q(-.49, .15, .685, .022, 0, c);
    g.beginPath(); [[.215, -.085], [.215, -.36], [.24, -.385], [.37, -.385], [.425, -.23], [.478, -.21], [.487, -.085]].forEach((p, i) => i ? g.lineTo(p[0] * l, p[1] * l) : g.moveTo(p[0] * l, p[1] * l)); g.closePath(); g.fillStyle = D.fade(g, 0, -.385 * l, 0, -.08 * l, [D.shade(c, .35), c, D.shade(c, -.45)]); g.fill();
    g.beginPath(); [[.275, -.235], [.275, -.35], [.358, -.35], [.4, -.235]].forEach((p, i) => i ? g.lineTo(p[0] * l, p[1] * l) : g.moveTo(p[0] * l, p[1] * l)); g.closePath(); g.fillStyle = 'rgba(16,20,34,.9)'; g.fill(); q(.468, .15, .018, .03, .004, '#fff2c4'); if (o.brake) D.glow(g, -.49 * l, -.13 * l, .07 * l, [255, 60, 50], .8); q(-.494, .145, .01, .03, 0, o.brake ? '#ff5a4a' : '#8c2630');
    [-.36, -.25, .36].forEach(k => { const r = l * .058; D.dot(g, k * l, -r, r, '#15161f'); D.ring(g, k * l, -r, r, '#3b3e50', l * .008); D.dot(g, k * l, -r, r * .55, '#aeb3c8'); for (let i = 0; i < 6; i++) { const a = (o.turn || 0) + i * D.TAU / 6; D.dot(g, k * l + Math.cos(a) * r * .36, -r + Math.sin(a) * r * .36, Math.max(.8, r * .08), '#565b72'); } }); g.restore();
  };

  /* a cardboard box; (x, y) is its lower left corner */
  U.carton = (g, x, y, w, h, name) => {
    D.box(g, x, y - h, w, h, 2, D.fade(g, 0, y - h, 0, y, ['#d9b083', '#bd8f61', '#94693f']), '#e7c79d', 1.2); g.fillStyle = 'rgba(255,238,205,.32)'; g.fillRect(x + w * .42, y - h, w * .16, h); g.fillStyle = 'rgba(70,42,16,.2)'; g.fillRect(x + 1, y - h * .87, w - 2, 1.4); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 1, y - h + 1, w - 2, 2);
    if (name) D.text(g, name, x + w / 2, y - h * .43, { a: 'center', s: Math.max(12.5, Math.min(17, w * .26)), b: 700, c: '#2a1b0b', max: w - 6 });
  };
  U.flag = (g, x, y, h) => { D.line(g, x, y + 2, x, y - h, D.c.gold, 2); g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * .44, y - h * .82); g.lineTo(x, y - h * .64); g.fillStyle = D.c.gold; g.fill(); };

  /* A small picture for a question: a block on the floor with its forces. o: right and left: [[name, size in N], ...], v: direction of motion (1, -1, 0), name */
  U.pushPic = o => L.pic(104, (g, w, h) => {
    const y = h - 20, bw = 54, bh = 42, cx = w / 2, k = Math.min(1.6, (w / 2 - bw / 2 - 78) / Math.max(...[o.right, o.left].map(q => q.reduce((s, r) => s + r[1], 0)))); D.ground(g, 0, w, y, { depth: 14 }); D.block(g, cx - bw / 2, y - bh, bw, bh, { c: '#6f78a8', name: o.name || '' });
    [[o.right, 1], [o.left, -1]].forEach(([list, d]) => list.forEach((q, i) => D.vec(g, cx + d * (bw / 2 + 2), y - bh / 2 + (i - (list.length - 1) / 2) * 20, d * q[1] * k, 0, D.c.force, { name: q[0], w: 3.6 }))); if (o.v) D.vec(g, cx - o.v * 22, y - bh - 15, o.v * 44, 0, D.c.vel, { name: 'velocity', w: 3 });
  }, o.label);

  /* A row of lamps in a dark hall, seen behind things. S = pixels for one meter, x0 = where the scrolling background has its zero */
  U.lamps = (g, w, top, y, S, x0) => U.each((-x0) / S - 3, (w - x0) / S + 3, 4.4, q => {
    const px = x0 + q * S; [[1.75, .06], [1.4, .07], [1, .06]].forEach(([k, a]) => { g.fillStyle = D.fade(g, 0, top, 0, y, ['rgba(255,226,170,' + a * 1.5 + ')', 'rgba(200,205,255,' + a * .35 + ')']); g.beginPath(); g.moveTo(px - S * .16, top); g.lineTo(px + S * .16, top); g.lineTo(px + S * k, y); g.lineTo(px - S * k, y); g.fill(); });
    D.box(g, px - S * .2, top - 4, S * .4, 4, 2, '#4a4f68'); D.box(g, px - S * .15, top - .5, S * .3, 2, 1, '#ffeec4');
  });

  /* A lander on its four legs. (x, y) is on the ground below its middle, s the width of its body. o: flame 0..1, t */
  U.lander = (g, x, y, s, o) => {
    o = o || {}; const p = (a, b) => [a * s, b * s], poly = (pts, fill, line) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...p(...q)) : g.moveTo(...p(...q))); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = Math.max(.8, s * .012); g.stroke(); } }, bar = (a, b, w, c) => { g.lineCap = 'round'; D.line(g, ...p(...a), ...p(...b), c, w * s); g.lineCap = 'butt'; };
    g.save(); g.translate(x, y);
    /* the flame spreads out at once, because no air holds it together */
    if (o.flame > .01) { const f = o.flame * (L.calm() ? 1 : 1 + .05 * Math.sin((o.t || 0) * 31) + .04 * Math.sin((o.t || 0) * 47)), l = (.35 + 1.25 * f) * s; g.globalCompositeOperation = 'lighter'; D.glow(g, 0, -.08 * s, s * (.5 + .5 * f), [150, 190, 255], .5); [[1, .3], [.62, .5], [.34, .85]].forEach(([k, a]) => { const w1 = .14 * s, w2 = (.16 + .34 * f) * s * k; g.fillStyle = D.fade(g, 0, -.18 * s, 0, -.18 * s + l * k, ['rgba(214,232,255,' + a + ')', 'rgba(120,160,255,' + a * .35 + ')', 'rgba(90,120,255,0)']); g.beginPath(); g.moveTo(-w1 * k, -.18 * s); g.quadraticCurveTo(-w2 * .9, -.1 * s, -w2, -.18 * s + l * k); g.lineTo(w2, -.18 * s + l * k); g.quadraticCurveTo(w2 * .9, -.1 * s, w1 * k, -.18 * s); g.fill(); }); g.globalCompositeOperation = 'source-over'; }
    /* legs: the two behind are darker */
    [-1, 1].forEach(k => { bar([k * .3, -.4], [k * .58, -.05], .035, '#5c5236'); g.fillStyle = '#5c5236'; g.beginPath(); g.ellipse(k * .58 * s, -.035 * s, .09 * s, .025 * s, 0, 0, D.TAU); g.fill(); });
    poly([[-.1, -.36], [.1, -.36], [.19, -.17], [-.19, -.17]], D.fade(g, -.19 * s, 0, .19 * s, 0, ['#9aa0b4', '#e6e9f4', '#5a6078', '#2c3044'])); g.fillStyle = o.flame > .01 ? 'rgba(220,236,255,.95)' : '#1a1c28'; g.beginPath(); g.ellipse(0, -.17 * s, .19 * s, .03 * s, 0, 0, D.TAU); g.fill();
    [-1, 1].forEach(k => { const c = k < 0 ? '#e8c876' : '#a98238'; bar([k * .54, -.66], [k * 1.0, -.05], .05, c); bar([k * .5, -.38], [k * .93, -.14], .03, c); bar([k * .54, -.5], [k * .8, -.3], .022, c); g.fillStyle = k < 0 ? '#f3dca0' : '#b9924a'; g.beginPath(); g.ellipse(k * 1.02 * s, -.03 * s, .13 * s, .035 * s, 0, 0, D.TAU); g.fill(); });
    /* lower part, wrapped in gold foil */
    poly([[-.5, -.34], [.5, -.34], [.57, -.42], [.57, -.66], [.5, -.74], [-.5, -.74], [-.57, -.66], [-.57, -.42]], D.fade(g, -.57 * s, 0, .57 * s, 0, ['#f7d98c', '#fff0c0', '#d9a441', '#b67d22', '#7c5313', '#4a310b']), 'rgba(255,236,180,.5)');
    [[-.42, -.7, -.3, -.4], [-.3, -.4, -.22, -.7], [-.12, -.72, -.02, -.38], [.06, -.7, .14, -.42], [.2, -.72, .32, -.38], [.4, -.68, .46, -.42]].forEach(([a, b, c, d], i) => D.line(g, a * s, b * s, c * s, d * s, i % 2 ? 'rgba(80,50,8,.45)' : 'rgba(255,248,220,.55)', Math.max(.7, s * .014))); D.line(g, -.57 * s, -.54 * s, .57 * s, -.54 * s, 'rgba(70,44,8,.5)', Math.max(.8, s * .016));
    /* upper part with the cabin */
    [[-1, '#e9ecf6', '#8b90a6'], [1, '#8f94aa', '#3b3f54']].forEach(([k, a, b]) => { const q = g.createRadialGradient(k * .47 * s - .05 * s, -.97 * s, .01 * s, k * .47 * s, -.92 * s, .16 * s); q.addColorStop(0, a); q.addColorStop(1, b); D.dot(g, k * .47 * s, -.92 * s, .15 * s, q); });
    poly([[-.34, -.74], [.34, -.74], [.43, -.86], [.39, -1.17], [.23, -1.31], [-.23, -1.31], [-.39, -1.17], [-.43, -.86]], D.fade(g, -.43 * s, 0, .43 * s, 0, ['#f4f6fc', '#d5d9e8', '#a3a9c0', '#6c728c', '#3f4459']), 'rgba(255,255,255,.35)');
    [[[-.27, -1.17], [-.07, -1.17], [-.07, -.99], [-.2, -1.03]], [[.27, -1.17], [.07, -1.17], [.07, -.99], [.2, -1.03]]].forEach((q, i) => poly(q, i ? '#101a30' : D.fade(g, -.27 * s, -1.17 * s, -.07 * s, -.99 * s, ['#7fb4ff', '#1b2f58']), 'rgba(20,24,40,.8)'));
    D.box(g, -.11 * s, -.92 * s, .22 * s, .17 * s, .02 * s, 'rgba(40,44,64,.55)', 'rgba(255,255,255,.3)', Math.max(.7, s * .01)); D.box(g, -.12 * s, -1.38 * s, .24 * s, .08 * s, .015 * s, D.fade(g, -.12 * s, 0, .12 * s, 0, ['#e9ecf6', '#7a7f98']));
    D.line(g, .2 * s, -1.31 * s, .3 * s, -1.52 * s, '#b9bed3', Math.max(.8, s * .018)); g.beginPath(); g.ellipse(.32 * s, -1.55 * s, .11 * s, .045 * s, -.6, 0, D.TAU); g.fillStyle = '#d5d9e8'; g.fill();
    [-1, 1].forEach(k => { D.line(g, k * .4 * s, -1.1 * s, k * .56 * s, -1.12 * s, '#8b90a8', Math.max(.8, s * .02)); D.line(g, k * .56 * s, -1.19 * s, k * .56 * s, -1.05 * s, k < 0 ? '#e9ecf6' : '#8b90a8', Math.max(1, s * .035)); });
    g.restore();
  };
  /* The ground of the Moon, lit from the left. y is the level where things stand; from = what has scrolled by, in pixels */
  U.moonGround = (g, w, h, y) => {
    g.fillStyle = D.fade(g, 0, y - 6, 0, h, ['#c9ccd8', '#8f93a5', '#50536a']); g.beginPath(); g.moveTo(0, y + 5); for (let i = 0; i <= 40; i++) { const u = i / 40; g.lineTo(u * w, y + 3 * Math.sin(u * 9 + 1) * Math.abs(u - .5) * 2.4 - 2 * Math.sin(u * 23) * Math.abs(u - .5)); } g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 26; i++) { const u = U.dust(i), v = Math.pow(U.dust(i + 60), 1.4), r = (3 + 26 * v) * (.6 + .8 * U.dust(i + 120)), cx = u * w, cy = y + 12 + v * (h - y - 6); if (Math.abs(cx - w / 2) < w * .1 && v < .25) continue; g.beginPath(); g.ellipse(cx, cy, r, r * .3, 0, 0, D.TAU); g.fillStyle = 'rgba(30,32,48,.4)'; g.fill(); g.beginPath(); g.ellipse(cx + r * .12, cy + r * .09, r * .86, r * .22, 0, 0, D.TAU); g.fillStyle = 'rgba(226,229,240,.26)'; g.fill(); } g.restore();
  };

  /* Moon dust under a running engine. Without air it flies off flat and straight. (x, y) is below the engine, s the width of the lander, S pixels for one meter, k = how much, t */
  U.blow = (g, x, y, s, S, k, t) => { if (k > .02) for (let i = 0; i < 34; i++) { const u = L.calm() ? U.dust(i) : (U.dust(i) + t * (1.1 + U.dust(i + 40))) % 1, d = i % 2 ? 1 : -1; D.dot(g, x + d * (s * .5 + u * 24 * S), y - 2 - u * S * 4 * U.dust(i + 80), 1 + 2.6 * u, 'rgba(214,217,228,' + .55 * k * (1 - u) + ')'); } };

  L.unit({
    id: 'unit-3', n: 3, title: 'Newton\u2019s Laws',
    lead: 'What does it take to get something moving, to stop it, or to keep it going? In six short stops you shove boxes, race carts, crash a truck and ride an elevator, until three laws explain it all. At the end you land on the Moon by hand.',
    groups: [
      { title: 'The three laws', ids: ['inertia', 'force', 'pairs'] },
      { title: 'Forces at work', ids: ['weight', 'friction', 'diagrams', 'finale'] }
    ],
    formulas: [
      { title: 'Newton\u2019s laws', rows: [
        ['if *F*_{net} = 0, *v* stays the same', 'First law. Without a net force, a velocity does not change. What rests stays at rest.'],
        ['*F*_{net} = *ma*', 'Second law. *F*_{net} is the sum of all forces on one thing, added with their signs. For the acceleration: *a* = *F*_{net}/*m*.'],
        ['*F*_{A on B} = \u2212*F*_{B on A}', 'Third law. Two things push or pull each other equally hard, in opposite directions.'],
        ['*m*_{A}*v*_{A} = *m*_{B}*v*_{B}', 'When two things at rest push each other away: same push, same time, so mass times speed is the same for both.']] },
      { title: 'Forces', rows: [
        ['*w* = *mg*', 'Weight: the pull of gravity on a mass *m*. For the mass: *m* = *w*/*g*.'],
        ['*N* = *mg*', 'Support force on flat ground, when nothing else pulls or pushes up or down.'],
        ['*N* \u2212 *w* = *ma*', 'Support force *N* (also called normal force) in an elevator. A scale shows *N*. Up is plus.'],
        ['*T* \u2212 *w* = *ma*', 'Tension *T* in a rope that holds or lifts something. Up is plus.'],
        ['*f*_{s} \u2264 *\u03bc*_{s}*N*', 'Static friction. It is as big as it has to be, up to this limit.'],
        ['*f*_{k} = *\u03bc*_{k}*N*', 'Kinetic friction, while two surfaces slide over each other. For the coefficient: *\u03bc*_{k} = *f*_{k}/*N*.']] },
      { title: 'From unit 2, for a steady acceleration', rows: [
        ['*v* = *v*_{0} + *at*', 'Velocity after a time *t*. From rest it is just *v* = *at*. For the acceleration: *a* = \u0394*v*/\u0394*t*.'],
        ['\u0394*x* = *v*_{0}*t* + \u00bd*at*^{2}', 'How far it gets in a time *t*.'],
        ['*v*^{2} = *v*_{0}^{2} + 2*a*\u0394*x*', 'Velocity after a distance \u0394*x*.']] },
      { title: 'Numbers', rows: [
        ['1 N', '1 kg\u00b7m/s^{2}, about the weight of a small apple'],
        ['*g* on Earth', '9.80 m/s^{2}'],
        ['*g* on Mars', '3.71 m/s^{2}'],
        ['*g* on the Moon', '1.62 m/s^{2}']] }
    ],

    /* What the student measured and reached, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, runs = kept('force', 'lab1').pts, best = kept('finale', 'lab2').best;
      if (runs && runs.length && U.cartGraph) {
        const top = el('div', { class: 'keep' }, el('h3', { text: 'My runs on the air track' })), box = el('div', { class: 'own' }, top), say = U.cartAbout(runs); host.append(box);
        L.figure(top, { height: () => 270, label: 'Graph of force against acceleration with ' + runs.length + ' runs.', draw: (g, w, h) => D.onPaper(() => U.cartGraph(g, 0, 0, w, h, runs)) }); if (say) box.append(el('p', { html: L.mk(say + ' That is the mass in kilograms.') })); box.append(L.table('My runs on the air track', U.cartCols.map(c => c[0]), runs.map(r => U.cartCols.map(c => c[1](r)))));
      }
      if (U.frictionBook) L.notebookReport(host, U.frictionBook, kept('friction', 'lab1').pts, 'When my crate broke loose');
      if (best) host.append(el('div', { class: 'own keep' }, el('h3', { text: 'My best landing on the Moon' }), el('p', { html: L.mk('I touched down at <b>' + U.fix(best.v, 1) + ' m/s</b>, with <b>' + U.fix(best.f) + '%</b> of the fuel left. That was flight number ' + best.n + '.') })));
    },

    /* The front page: a lander comes down on the Moon. While it sinks steadily, thrust and weight are equal. To slow down it needs more thrust. */
    hero(host) {
      const A = 3.2, B = 5, C = 4.9, REST = 5.4, V0 = .13, V1 = .035;
      L.scene(host, {
        at: 5.4, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A lander comes down on the Moon. An arrow for its weight points down, an arrow for the thrust of its engine points up. While the lander slows down, the thrust is bigger than the weight. The Earth is in the sky.',
        draw(g, w, h, time) {
          const t = time % (A + B + C + REST), q = t < A ? V0 * t : t < A + B ? V0 * A + V0 * (t - A) - (V0 - V1) / B * (t - A) * (t - A) / 2 : Math.min(1, V0 * A + (V0 + V1) / 2 * B + V1 * (t - A - B)), down = t > A + B + C, v = down ? 0 : t < A ? V0 : t < A + B ? V0 - (V0 - V1) * (t - A) / B : V1;
          const soft = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, T = down ? 0 : 1 + .85 * (soft(t, A - .25, A + .25) - soft(t, A + B - .25, A + B + .25)), sm = w < 480, y = h * .83, s = h * .19, cx = w * .5, ly = y + 5 - (1 - q) * h * .46, mid = ly - s * .8, k = h * .105, S = s / 4.4, near = 1 - q;
          D.stars(g, w, y, Math.round(w / 5), 'hero3'); D.glow(g, w * .84, h * .2, h * .16, [90, 150, 255], .35); D.planet(g, w * .84, h * .2, h * .085, 'earth');
          [[.011, .07, '#4b4f66', 2], [.021, .038, '#676b82', 5]].forEach(([f, a, c, p]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y + 8); for (let i = 0; i <= w + 8; i += 8) g.lineTo(i, y + 3 - h * a * (.5 + .5 * Math.sin(i * f + p) * Math.sin(i * f * 2.6 + 1))); g.lineTo(w + 8, y + 8); g.fill(); }); U.moonGround(g, w, h, y);
          if (near < .5) { g.save(); g.globalAlpha = .55 * (1 - near / .5); g.beginPath(); g.ellipse(cx + s * .6, y + 8, s * 1.3, s * .07, 0, 0, D.TAU); g.fillStyle = '#171926'; g.fill(); g.restore(); } if (!down) { D.glow(g, cx, y + 6, s * 1.6, [170, 205, 255], .5 * T * Math.max(0, 1 - near / .45)); U.blow(g, cx, y + 8, s, S, Math.max(0, 1 - near / .3) * Math.min(1, T), time); }
          g.save(); g.beginPath(); g.rect(0, 0, w, y + 11); g.clip(); U.lander(g, cx, ly, s, { flame: .42 * T, t: time }); g.restore();
          const dx = cx + 1.08 * s + (sm ? 24 : 38), word = (n, x, q, c) => D.text(g, n, x, q, { a: 'center', s: sm ? 13.5 : 15.5, b: 650, c, halo: '#05060c' }), up = down ? 1 : T, lw = sm ? 5 : 6.5; D.arrow(g, dx, mid - 5, dx, mid - 5 - k * up, D.c.force, lw); D.arrow(g, dx, mid + 5, dx, mid + 5 + k, D.c.force, lw); D.dot(g, dx, mid, sm ? 5 : 6.5, '#fff'); word(down ? 'support' : 'thrust', dx, mid - 5 - k * up - 13, D.c.force); word('weight', dx, mid + 5 + k + 13, D.c.force);
          if (v) { const vx = cx - 1.08 * s - (sm ? 33 : 44), l = Math.max(8, v / V0 * h * .17); D.arrow(g, vx, mid, vx, mid + l, D.c.vel, lw * .75); word('velocity', vx, mid + l + 13, D.c.vel); }
          const f = Math.max(0, 1 - Math.min(t, A + B + C + REST - t) / .5); g.save(); g.globalCompositeOperation = 'destination-out'; if (f > 0 && !L.calm()) { g.fillStyle = 'rgba(0,0,0,' + f + ')'; g.fillRect(0, 0, w, h); }
          /* on a wide screen the picture melts into the page */
          if (!sm) { const c = ['#000', 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)']; g.fillStyle = D.fade(g, 0, 0, w * .16, 0, c); g.fillRect(0, 0, w * .16, h); g.fillStyle = D.fade(g, w, 0, w * .88, 0, c); g.fillRect(w * .88, 0, w * .12, h); g.fillStyle = D.fade(g, 0, h, 0, h * .9, c); g.fillRect(0, h * .9, w, h * .1); } g.restore();
        }
      });
    },

    /* The small picture for the list of units */
    cover(g, w, h) {
      const y = h * .83, s = h * .32, cx = w * .43, ly = y - h * .12, mid = ly - s * .8, dx = cx + s * 1.08 + h * .13, l = Math.max(2.4, h * .026); D.stars(g, w, y, 40, 'hero3'); D.glow(g, w * .87, h * .2, h * .2, [90, 150, 255], .35); D.planet(g, w * .87, h * .2, h * .1, 'earth');
      g.fillStyle = '#5a5e76'; g.beginPath(); g.moveTo(0, y + 6); for (let i = 0; i <= w + 4; i += 4) g.lineTo(i, y + 2 - h * .06 * (.5 + .5 * Math.sin(i / w * 9 + 2) * Math.sin(i / w * 23 + 1))); g.lineTo(w + 4, y + 6); g.fill(); U.moonGround(g, w, h, y); D.glow(g, cx, y + 3, s * 1.5, [170, 205, 255], .55); g.save(); g.beginPath(); g.rect(0, 0, w, y + 5); g.clip(); U.lander(g, cx, ly, s, { flame: .62, t: 0 }); g.restore();
      D.arrow(g, dx, mid - l, dx, mid - h * .32, D.c.force, l); D.arrow(g, dx, mid + l, dx, mid + h * .19, D.c.force, l); D.dot(g, dx, mid, l * 1.05, '#fff');
    }
  });
})();
