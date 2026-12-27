/* Stop 1. Shadows: light goes straight, so a ball leaves a dark core and a soft edge. Eclipses and the Moon. OpenStax 25.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u9, F = L.frac, el = L.el, TAU = D.TAU;
  const WALL = 80, BALL = 5, APART = 9; /* in cm: from the lamp to the wall, radius of the ball, half the space between the two colored lamps */
  const WHITE = [1, .87, .64], RED = [1, .05, .035], GREEN = [.045, .8, .1]; /* amounts of red, green and blue light */

  /* ---------- a lamp, a ball and a wall ---------- */
  L.sims.shadows = lab => {
    const fog = U.sheet(), wall = U.sheet(), rim = U.sheet(); let P = null, off = null;
    const two = () => lab.v.l === 'two', X = () => lab.v.x, R = () => two() ? .5 : lab.v.s / 2, k = () => (WALL - X()) / X(), lamps = () => two() ? [[APART, RED], [-APART, GREEN]] : [[0, WHITE]];
    /* similar triangles: the dark core and the whole shadow, as radii on the wall */
    const inner = () => BALL + (BALL - R()) * k(), outer = () => BALL + (BALL + R()) * k(), core = () => Math.max(0, 2 * inner() - (two() ? 2 * APART * k() : 0)), soft = () => outer() - Math.max(0, inner());
    /* which part of a lamp at height q can be seen from the point (x, y, z), and never a harder edge than the screen can show */
    const see = (x, y, z, q, blur) => { if (x <= X()) return 1; const u = (x - X()) / x; return 1 - U.hidden(Math.hypot(y + (q - y) * u, z * (1 - u)), Math.max(R() * u, blur * (1 - u)), BALL); };
    return {
      controls: [
        { k: 's', name: 'Size of the lamp', min: 0, max: 20, step: .5, jump: 1, def: 9, show: v => v ? L.fix(v, 1) + '\u00a0cm' : 'tiny' },
        { k: 'x', name: 'From the lamp to the ball', min: 28, max: 72, step: 1, def: 56, unit: 'cm' },
        { k: 'l', type: 'pick', name: 'Light', def: 'one', options: [['one', 'One white lamp'], ['two', 'Red and green']] }],
      change(q) { if (q === 'l') lab.enable('s', !two()); },
      meters: [{ name: 'Dark core', val: () => L.fix(core(), 1) + '\u00a0cm' }, { name: 'Soft edge', val: () => L.fix(soft(), 1) + '\u00a0cm' }],
      tasks: [
        { id: 'sharp', ask: 'Make the edge of the shadow as sharp as you can.', hint: 'Which lamp does the ball hide all at once: a big one or a small one?', when: () => !two() && lab.v.s <= 1 && soft() <= .35, say: 'A tiny lamp makes a sharp edge. Each spot on the wall sees the whole lamp, or nothing of it.' },
        { id: 'twice', ask: 'Keep the tiny lamp. Make the shadow twice as wide as the ball. The ball is 10 cm wide.', hint: 'Move the ball and watch the dark core.', when: () => !two() && lab.v.s <= 1 && Math.abs(core() - 20) <= .5, say: 'The ball hangs halfway now. The wall is twice as far from the lamp as the ball, so the shadow is twice as wide.' },
        { id: 'near', ask: 'Take the biggest lamp. Then make the soft edge narrower than 4 cm. Move only the ball.', hint: 'Try both ends: near the lamp and near the wall.', when: () => !two() && lab.v.s >= 19.5 && soft() < 4, say: 'Close to the wall, the soft edge has no room to spread. Your hand on a table has a sharper shadow than your head on the ground.' },
        { id: 'two', ask: 'Switch to the red and the green lamp. Move the ball until no part of the wall is black.', hint: 'The black part is where both lamps are hidden. Pull the two shadows apart.', when: () => two() && core() <= 0, say: 'Every spot now gets light from at least one lamp. Where the ball hides the red lamp, only green light is left, so the wall is green. Where both lamps reach it, the wall looks yellow. Stop 5 shows why.' }],
      height: w => w < 600 ? 380 : 390,
      describe: () => (two() ? 'A red lamp and a green lamp, one above the other,' : 'A lamp ' + (lab.v.s ? L.fix(lab.v.s, 1) + ' centimeters wide' : 'as small as a point')) + ' and a ball 10 centimeters wide, ' + X() + ' centimeters away. The wall is 80 centimeters from the lamp. The shadow on the wall has a dark core of ' + L.fix(core(), 1) + ' centimeters and a soft edge of ' + L.fix(soft(), 1) + ' centimeters.' + (two() ? ' Where only the red lamp is hidden the wall is green, where only the green lamp is hidden it is red.' : ''),
      grab: (x, y, w, h, r) => !P ? null : Math.hypot(x - P.bx, y - P.cy) < P.s * BALL + r * .6 ? 'ball' : !two() && Math.abs(x - P.x0) < 14 + r * .6 && Math.abs(y - P.cy) < P.s * R() + 30 + r * .4 ? 'lamp' : null,
      drag(q, x, y) {
        if (q === 'ball') { if (off === null) off = x - P.bx; const v = U.lim(Math.round((x - off - P.x0) / P.s), 28, 72); if (v !== X()) lab.set('x', v, true); return; }
        const up = y < P.cy ? -1 : 1; if (off === null) off = [up, (y - P.cy) * up - P.s * R()]; const v = U.lim(Math.round(2 * 2 * ((y - P.cy) * off[0] - off[1]) / P.s) / 2, 0, 20); if (v !== lab.v.s) lab.set('s', v, true);
      },
      drop() { off = null; },
      draw(g, w, h) {
        const sm = w < 600, x0 = sm ? 26 : 56, fw = sm ? w - 114 : U.lim(w * .29, 180, 320), s = sm ? (w - x0 - 18) / WALL : (w - x0 - fw - 44) / WALL, y0 = sm ? 0 : 26, y1 = sm ? Math.max(138, Math.round(h * .47)) : h - 30, cy = Math.round((y0 + y1) / 2), xw = x0 + WALL * s, bx = x0 + X() * s, ls = lamps(), state = [lab.v.s, X(), lab.v.l].join();
        const lit = (y, z, blur, o) => { o[0] = o[1] = o[2] = 0; for (const [q, c] of ls) { const e = y - q, f = .86 * (6400 / (6400 + e * e + z * z)) ** 2 * see(WALL, y, z, q, blur); o[0] += f * c[0]; o[1] += f * (two() ? c[1] : .92); o[2] += f * (two() ? c[2] : .78); } };
        P = { x0, bx, cy, s };
        /* the light in the fog: it gets weaker with the distance, and it is missing behind the ball */
        fog(g, x0, y0, xw - x0, y1 - y0, state + '|' + s, (px, py, o) => { const x = px / s, y = (cy - y0 - py) / s; o[0] = o[1] = o[2] = 0; for (const [q, c] of ls) { const e = y - q, d2 = x * x + e * e + 60 + R() * R(), a = x / Math.sqrt(d2) * 150 / d2; if (a < .0004) continue; const f = a * see(x, y, 0, q, .5 / s); o[0] += f * c[0]; o[1] += f * c[1]; o[2] += f * c[2]; } });
        /* the wall from the front */
        const pw = fw, py = sm ? y1 + 34 : y0, ph = sm ? h - py - 8 : y1 - y0, pxl = w - pw - (sm ? 8 : 14), S = sm ? ph / 40 : s, mid = [pw / 2, ph / 2]; g.save(); g.beginPath(); if (g.roundRect) g.roundRect(pxl, py, pw, ph, 5); else g.rect(pxl, py, pw, ph); g.clip();
        wall(g, pxl, py, pw, ph, state + '|' + S, (a, b, o) => lit((mid[1] - b) / S, (a - mid[0]) / S, .5 / S, o)); g.restore();
        D.ring(g, pxl + mid[0], py + mid[1], BALL * S, '#000', 3.4); D.ring(g, pxl + mid[0], py + mid[1], BALL * S, '#fff', 1.4, [4, 4]);
        if (sm) { ['the wall,', 'seen from', 'the front'].forEach((q, i) => D.text(g, q, 14, py + 10 + i * 16, { s: 13 })); D.ring(g, 22, py + 72, 7, '#fff', 1.4, [3, 3]); D.text(g, 'the ball', 35, py + 72, { s: 13 }); }
        else { D.text(g, 'the wall, seen from the front', pxl, 13, { s: 13 }); D.text(g, 'dashed: size of the ball', pxl, y1 + 17, { s: 13, max: pw }); }
        /* lines that touch the lamp and the ball: they mark the core and the soft edge */
        g.save(); g.beginPath(); g.rect(x0, y0, xw - x0, y1 - y0); g.clip();
        if (two()) ls.forEach(([q], i) => [1, -1].forEach(j => D.line(g, x0, cy - q * s, xw, cy - (j * BALL + (j * BALL - q) * k()) * s, i ? 'rgba(120,255,150,.42)' : 'rgba(255,120,105,.5)', 1)));
        else [1, -1].forEach(j => { D.line(g, x0, cy - j * R() * s, xw, cy - j * inner() * s, 'rgba(255,255,255,.38)', 1); if (R() > .3) D.line(g, x0, cy + j * R() * s, xw, cy - j * outer() * s, 'rgba(255,255,255,.38)', 1, [5, 5]); });
        g.restore();
        /* the wall from the side, with the light that falls on it */
        D.box(g, xw, y0, 9, y1 - y0, 0, D.fade(g, xw, 0, xw + 9, 0, ['#4a4e63', '#23252f'])); rim(g, xw - 1, y0, 4, y1 - y0, state + '|' + s, (a, b, o) => lit((cy - y0 - b) / s, 0, .5 / s, o));
        /* floor with a scale */
        D.line(g, x0 - 14, y1, xw + 9, y1, '#8b90a8', 1.6); for (let q = 0; q <= WALL; q += 10) D.line(g, x0 + q * s, y1, x0 + q * s, y1 + (q % 20 ? 4 : 7), '#8b90a8', 1.2); D.text(g, 'lamp', x0, y1 + 17, { a: 'center', s: 13 }); [20, 40, 60].forEach(q => D.text(g, String(q), x0 + q * s, y1 + 17, { a: 'center', s: 13 })); D.text(g, 'wall, 80 cm', Math.min(xw + 9, w - 8), y1 + 17, { a: 'right', s: 13 });
        /* lamp and ball */
        ls.forEach(([q, c]) => { const y = cy - q * s, a = Math.max(2.2, R() * s), col = two() ? c.map(v => 255 * Math.sqrt(v)) : [255, 244, 214]; D.box(g, x0 - 9, y - a - 2, 9, 2 * a + 4, 3, D.fade(g, x0 - 9, 0, x0, 0, ['#262936', '#6b7088'])); g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.rect(x0 - 1, y0, 140, y1 - y0); g.clip(); D.glow(g, x0, y, a * .7 + 26, col.map(Math.round), .55); g.restore(); D.box(g, x0 - 2.5, y - a, 4, 2 * a, 2, U.css(col.map(v => v + (255 - v) * .6))); });
        if (two()) D.line(g, x0 - 6, cy - APART * s, x0 - 6, y1, '#565b72', 2); else D.line(g, x0 - 6, cy + R() * s, x0 - 6, y1, '#565b72', 2);
        D.line(g, bx, y0, bx, cy - BALL * s, 'rgba(190,196,216,.6)', 1); U.ball(g, bx, cy, BALL * s, ls.map(([q, c]) => { const n = Math.hypot(X(), q); return [-X() / n, -q / n, two() ? c.map(v => 235 * Math.sqrt(v)) : [238, 224, 198]]; }));
        D.handle(g, bx, cy, 'x', { r: sm ? 10 : 11 }); if (!two()) D.handle(g, x0 - 3, cy - Math.max(2.2, R() * s) - (sm ? 12 : 15), 'y', { r: sm ? 9 : 10 });
      }
    };
  };

  /* what an ant on the wall sees of the lamp: from the light, from the soft edge, from the core */
  const ant = host => L.figure(host, { dark: true, height: w => w < 480 ? 138 : 158, label: 'Three views from the wall back to the lamp. From the light, the whole lamp shows. From the soft edge, the ball covers a part of the lamp. From the core, the ball covers the whole lamp.', cap: 'The view back to the lamp, from three spots on the wall.', draw(g, w, h) {
    const n = w / 3, r = Math.min(n * .2, h * .25), y = h * .4; [[2.4, 'in the light', 'the whole lamp'], [.95, 'on the soft edge', 'a part of it'], [0, 'in the core', 'nothing of it']].forEach(([q, a, b], i) => { const x = n * (i + .5) - (q ? (q + .22) * r / 2 : 0); g.save(); g.beginPath(); g.rect(n * i, 0, n, h); g.clip(); D.glow(g, x, y, r * 2.4, [255, 226, 160], q === 0 ? 0 : i ? .32 : .6); D.dot(g, x, y, r, '#fff6dc'); U.ball(g, x + r * q, y, r * 1.22, [[0, 0, [34, 37, 54]]]); g.restore(); if (i) D.line(g, n * i, 10, n * i, h - 10, D.c.line, 1); D.text(g, a, n * (i + .5), h - 30, { a: 'center', s: 13, b: 600, c: '#fff', max: n - 6 }); D.text(g, b, n * (i + .5), h - 13, { a: 'center', s: 12.5, max: n - 6 }); });
  } });

  /* ---------- Sun, Moon and Earth ----------
     One unit is the radius of the Earth. The Sun and its distance are far too small here. The picture is made so that the dark core ends
     at the Earth when the Moon is 380,000 km away, as in nature. */
  const SUN = 1.36, MOON = .273, FAR = 8;
  /* the thin outer air of the Sun, which shows only when the disc is covered */
  const corona = (g, x, y, r) => {
    g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, r * .98, x, y, r * 2.5); q.addColorStop(0, 'rgba(255,250,240,.95)'); q.addColorStop(.07, 'rgba(226,234,255,.62)'); q.addColorStop(.25, 'rgba(180,198,245,.24)'); q.addColorStop(1, 'rgba(120,140,210,0)'); g.fillStyle = q; g.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5);
    const s = L.rng(5); for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + s() * .16, side = Math.abs(Math.cos(a)), l = r * (1.4 + side * .95 * (.5 + s()) + s() * .25), w = .08 + s() * .15, f = g.createRadialGradient(x, y, r, x, y, l); f.addColorStop(0, 'rgba(214,226,255,.17)'); f.addColorStop(1, 'rgba(190,206,255,0)'); g.beginPath(); g.arc(x, y, r * .97, a - w, a + w); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.closePath(); g.fillStyle = f; g.fill(); } g.restore();
  };
  L.sims.eclipse = lab => {
    const dust = U.sheet(); let P = null, off = null;
    const mx = () => -1.95 - (lab.v.d - 357) * .02, my = () => lab.v.y / 10, at = a => [-Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
    /* the Sun as you see it from the point (x, y): the sizes of Sun and Moon in the plane of the Moon, and how far they are apart */
    const look = (x, y) => { const u = (x - mx()) / (x + FAR); return { a: SUN * u, d: Math.abs(y * (1 - u) - my()), up: my() - y * (1 - u) }; }, gone = (x, y) => { const q = look(x, y); return U.hidden(q.d, q.a, MOON); }, me = () => at(lab.v.a);
    /* The same view with the true sizes. m: the Moon in the sky compared to the Sun (0.533 degrees wide), d: how far their middles are apart, in radii of the Sun. Where the two just touch in the picture, they just touch here. */
    const sky = () => { const q = look(...me()), m = 3474.8 / ((lab.v.d * 1000 - 6371 + 4e4 * (1 - Math.cos(lab.v.a * Math.PI / 180))) * .009305), i = Math.abs(q.a - MOON), I = Math.abs(1 - m), d = q.d < i ? q.d / i * I : I + (q.d - i) / (q.a + MOON - i) * (1 + m - I); return { m, d, up: q.up < 0 ? -d : d, p: U.hidden(d, 1, m) }; };
    const kind = () => { const { m, d, p } = sky(); return p >= 1 ? 'total' : p <= 0 ? 'none' : d <= 1 - m ? 'ring' : 'part'; }, missed = () => { for (let a = -90; a <= 90; a += 3) if (gone(...at(a)) > 0) return false; return true; };
    return {
      controls: [
        { k: 'd', name: 'Distance of the Moon', min: 357, max: 407, step: 1, jump: 3, def: 366, show: v => v + ',000\u00a0km' },
        { k: 'y', name: 'The Moon stands', min: -19, max: 19, step: 1, def: 0, show: v => v ? (v > 0 ? 'above' : 'below') + ' the line' : 'on the line' },
        { k: 'a', name: 'Your place on the Earth', min: -75, max: 75, step: 1, jump: 3, def: 42, show: v => v ? Math.abs(v) + '\u00b0 ' + (v > 0 ? 'north' : 'south') : 'in the middle' }],
      meters: [{ name: 'You see', val: () => ({ total: 'nothing of the Sun', ring: 'a ring', part: 'a part of the Sun', none: 'the whole Sun' })[kind()] }, { name: 'Sun covered', val: () => (kind() === 'total' ? 100 : Math.min(99, Math.round(100 * sky().p))) + '%' }],
      tasks: [
        { id: 'total', ask: 'Stand where the Moon covers the whole Sun.', hint: 'Look where the dark core of the Moon\u2019s shadow touches the Earth.', when: () => kind() === 'total', say: 'The Sun is gone in the middle of the day. You stand in the core of the Moon\u2019s shadow. This is a <b>total eclipse</b>.' },
        { id: 'ring', ask: 'Now move the Moon until a bright ring stays around it.', hint: 'The Moon has to look smaller than the Sun. Then stand right behind it.', when: () => kind() === 'ring', say: 'The Moon is too far away to cover the whole Sun. Its dark core ends before it reaches the Earth.' },
        { id: 'miss', ask: 'There is a new moon every month, but only rarely an eclipse. Move the Moon so that its shadow misses the Earth.', hint: 'Lift the Moon above the line, or put it below.', when: missed, say: 'The shadow passes by, so nobody sees an eclipse. The path of the Moon is tilted a little, and this is what happens in most months.' }],
      height: w => w < 600 ? 370 : 390,
      describe: () => 'The Sun on the left, the Moon and the Earth on the right. The Moon is ' + lab.v.d + ',000 kilometers away and stands ' + (lab.v.y ? (lab.v.y > 0 ? 'above' : 'below') + ' the line from the Sun to the Earth' : 'on the line from the Sun to the Earth') + '. From where you stand you see ' + ({ total: 'nothing of the Sun, a total eclipse', ring: 'a bright ring around the Moon', part: 'only a part of the Sun', none: 'the whole Sun' })[kind()] + '.',
      grab(x, y, w, h, r) { if (!P) return null; const m = Math.hypot(x - P.X(mx()), y - P.Y(my())), q = Math.hypot(x - P.hx, y - P.hy); return Math.min(m, q) > 16 + r ? null : m < q ? 'moon' : 'you'; },
      drag(q, x, y) {
        if (q === 'moon') { if (!off) off = [x - P.X(mx()), y - P.Y(my())]; const d = U.lim(Math.round(357 - ((x - off[0] - P.xe) / P.re + 1.95) / .02), 357, 407), v = U.lim(Math.round((P.cy - y + off[1]) / P.re * 10), -19, 19); if (d !== lab.v.d) lab.set('d', d, true); if (v !== lab.v.y) lab.set('y', v, true); return; }
        const a = U.lim(Math.round(Math.atan2(P.cy - y, P.xe - x) * 180 / Math.PI), -75, 75); if (a !== lab.v.a) lab.set('a', a, true);
      },
      drop() { off = null; },
      draw(g, w, h) {
        const sm = w < 600, re = sm ? Math.min((w - 12) / 9.08, 44) : Math.min((w - 246) / 9.1, h / 4.6), sh = sm ? Math.round(re * 4.5) : h, cy = Math.round(sh / 2), xs = sm ? 2 : 6, xe = xs + FAR * re, X = x => xe + x * re, Y = y => cy - y * re, me0 = me(), a = lab.v.a * Math.PI / 180; P = { X, Y, xe, re, cy, hx: X(me0[0] * .66), hy: Y(me0[1] * .66) };
        /* sunlight, shown as if space were full of dust. The Moon and the Earth leave dark cones in it. */
        const sw = sm ? w : Math.round(xe + 1.35 * re); g.save(); g.beginPath(); g.rect(0, 0, sw, sh); g.clip(); D.stars(g, sw, sh, sm ? 40 : 70, 'eclipse'); g.globalCompositeOperation = 'lighter';
        dust(g, 0, 0, sw, sh, [lab.v.d, lab.v.y, re].join(), (px, py, o) => { const x = (px - xe) / re, y = (cy - py) / re, d = Math.hypot(x + FAR, y); let v = 1; if (x > mx()) v = 1 - gone(x, y); if (x > 0) { const u = x / (x + FAR); v = Math.min(v, 1 - U.hidden(Math.abs(y * (1 - u)), SUN * u + .01, 1)); } const near = .95 / (1 + d * d * 1.25), f = v * (sm ? 1 : Math.min(1, Math.max(0, (sw - px) / 60))); o[0] = f * (.015 + near); o[1] = f * (.0155 + near * .74); o[2] = f * (.021 + near * .36); }); g.globalCompositeOperation = 'source-over';
        /* the edges of the core and of the half shadow */
        const m = [mx(), my()], end = -1.02; [1, -1].forEach(j => { const line = (q, dash) => { const v = (m[1] + j * MOON - q) / (m[0] + FAR); D.line(g, X(-FAR), Y(q), X(end), Y(q + v * (end + FAR)), 'rgba(255,255,255,.3)', 1, dash); }; line(j * SUN); line(-j * SUN, [5, 5]); });
        /* Sun */
        g.globalCompositeOperation = 'lighter'; D.glow(g, xs, cy, SUN * re * 2.2, [255, 190, 90], .5); g.globalCompositeOperation = 'source-over'; const sg = g.createRadialGradient(xs, cy, 0, xs, cy, SUN * re); sg.addColorStop(0, '#fffdf0'); sg.addColorStop(.6, '#ffe9a6'); sg.addColorStop(1, '#ffb545'); D.dot(g, xs, cy, SUN * re, sg);
        /* Earth: the day side faces the Sun, and the shadow of the Moon lies on it */
        D.planet(g, xe, cy, re, 'earth'); g.save(); g.beginPath(); g.arc(xe, cy, re + .5, 0, TAU); g.clip(); g.fillStyle = D.fade(g, xe - re * .25, 0, xe + re * .4, 0, ['rgba(2,4,14,0)', 'rgba(2,4,14,.86)']); g.fillRect(xe - re, cy - re, 2 * re, 2 * re); g.restore();
        for (let i = -88; i < 88; i += 2) { const p = gone(...at(i + 1)); if (p > .02) { g.beginPath(); g.arc(xe, cy, re - 3.5, Math.PI + i * Math.PI / 180, Math.PI + (i + 2.3) * Math.PI / 180); g.strokeStyle = 'rgba(3,5,16,' + (p >= 1 ? 1 : .15 + .62 * p) + ')'; g.lineWidth = 8; g.stroke(); } }
        /* you, and the Moon */
        g.save(); g.translate(X(me0[0]), Y(me0[1])); g.rotate(a - Math.PI / 2); D.person(g, 0, 0, sm ? 22 : re * .48, { face: 1, arms: [-10, 14], c: '#ff9a62' }); g.restore(); D.handle(g, P.hx, P.hy, 'xy', { r: sm ? 9 : 10 });
        const mX = X(m[0]), mY = Y(m[1]), mr = MOON * re, mg = g.createRadialGradient(mX - mr * .7, mY, mr * .1, mX, mY, mr * 1.05); mg.addColorStop(0, '#fbfbf6'); mg.addColorStop(.5, '#a9acb8'); mg.addColorStop(1, '#23252f'); D.dot(g, mX, mY, mr, mg); D.ring(g, mX, mY, mr + (sm ? 6 : 7), 'rgba(255,255,255,.75)', 1.4, [3, 4]); g.restore();
        D.text(g, 'Sun', xs + 8, cy, { s: 14, b: 700, c: '#7a4a00' }); D.text(g, 'Moon', U.lim(mX, 30, w - 30), mY > cy ? mY - mr - 18 : mY + mr + 18, { a: 'center', s: 13, b: 600, c: '#fff', halo: '#000' }); D.text(g, 'not to scale', sm ? w - 8 : 14, sm ? sh - 8 : h - 13, { s: 12.5, a: sm ? 'right' : 'left', c: '#9094ab', halo: '#000' });
        /* what you see in the sky */
        const bw = sm ? w - 114 : w - sw - 14, bh = sm ? h - sh - 12 : Math.min(h - 40, bw * 1.2), bx = sm ? w - bw - 8 : sw, by = sm ? sh + 4 : (h - bh) / 2 + 9, q = sky(), full = q.p >= 1, sr = Math.min(bw, bh) * .31, sx = bx + bw / 2, sy = by + bh / 2, dark = Math.pow(q.p, 6) * .9;
        if (sm) ['what you', 'see in', 'the sky'].forEach((t, i) => D.text(g, t, 14, by + 10 + i * 16, { s: 13 })); else D.text(g, 'what you see in the sky', bx, by - 12, { s: 13, max: bw });
        g.save(); g.beginPath(); if (g.roundRect) g.roundRect(bx, by, bw, bh, 6); else g.rect(bx, by, bw, bh); g.clip(); g.fillStyle = D.fade(g, 0, by, 0, by + bh, [D.mixed('#2f6fc0', '#04060f', full ? 1 : dark), D.mixed('#86bdf0', '#141a34', full ? 1 : dark)]); g.fillRect(bx, by, bw, bh);
        if (full) { g.save(); g.translate(bx, by); D.stars(g, bw, bh, 26, 'sky'); g.restore(); corona(g, sx, sy, sr); } else { g.globalCompositeOperation = 'lighter'; D.glow(g, sx, sy, sr * 2.6, [255, 240, 190], .75 * (1 - q.p * .5)); g.globalCompositeOperation = 'source-over'; D.dot(g, sx, sy, sr, '#fffbe2'); }
        D.dot(g, sx, sy - q.up * sr, q.m * sr, full ? '#05060d' : D.mixed('#34649f', '#0a0f22', dark)); g.restore(); D.box(g, bx + .5, by + .5, bw - 1, bh - 1, 6, null, 'rgba(160,170,210,.35)');
      }
    };
  };

  /* The Moon as we see it from the northern half of the Earth. p = 0 to 1: from new moon to new moon */
  const moon = (g, x, y, r, p) => {
    const c = Math.cos(TAU * p), wax = p < .5 ? 1 : -1; D.dot(g, x, y, r, '#1b1e2b'); g.save(); g.translate(x, y); g.scale(wax, 1); g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.max(.01, Math.abs(c) * r), r, 0, Math.PI / 2, -Math.PI / 2, c > 0); g.closePath(); g.clip(); g.scale(wax, 1); g.translate(-x, -y); D.planet(g, x, y, r, 'moon'); g.restore(); D.ring(g, x, y, r, 'rgba(190,198,225,.35)', 1);
  };
  const phases = host => {
    let day = 4; const name = d => { const q = Math.abs(d - 14.75); return d < 1.3 || d > 28.2 ? 'new moon' : q < 1.3 ? 'full moon' : Math.abs(q - 7.4) < 1.1 ? 'half moon' : q > 7.4 ? 'crescent' : 'almost full'; };
    const f = L.figure(host, { dark: true, height: w => w < 480 ? 196 : 216, label: 'The Moon goes around the Earth in a month. The Sun shines from the left. A second picture shows how the Moon looks from the Earth.', draw(g, w, h) {
      const sm = w < 480, cy = h / 2, R = Math.min(h * .36, w * .2), cx = sm ? R + 62 : w * .33, p = day / 29.5, a = Math.PI + TAU * p, mx = cx + R * Math.cos(a), my = cy - R * Math.sin(a), lit = (x, y, r, col) => { D.dot(g, x, y, r, col); g.beginPath(); g.arc(x, y, r + .5, -Math.PI / 2, Math.PI / 2); g.fillStyle = 'rgba(4,6,14,.88)'; g.fill(); D.ring(g, x, y, r, 'rgba(200,208,235,.45)', 1); };
      for (let i = -2; i <= 2; i++) { const y = cy + i * R * .52; U.ray(g, [[0, y], [sm ? 26 : cx - R - 34, y]], { c: [255, 214, 120], a: .55, w: 1.6 }); D.arrow(g, sm ? 18 : cx - R - 44, y, sm ? 32 : cx - R - 28, y, '#ffd984', 1.6); } D.text(g, sm ? 'sunlight' : 'light from the Sun', 8, 14, { s: 12.5 });
      D.ring(g, cx, cy, R, 'rgba(150,158,190,.5)', 1, [3, 5]); D.line(g, cx, cy, mx, my, 'rgba(111,227,255,.55)', 1.2, [2, 4]); lit(cx, cy, sm ? 15 : 18, '#4a90e0'); D.text(g, 'Earth', cx, cy + (my > cy + 4 && Math.abs(mx - cx) < R * .7 ? -30 : 31), { a: 'center', s: 12.5, halo: '#000' }); lit(mx, my, sm ? 8 : 9, '#eceef4');
      const r = Math.min(sm ? 40 : 56, h * .27), x = sm ? w - r - 16 : w * .78; moon(g, x, cy - 2, r, p); D.text(g, 'seen from the Earth', Math.min(x, w - 62), 14, { a: 'center', s: 12.5 }); D.text(g, name(day), x, h - 14, { a: 'center', s: 13.5, b: 600, c: '#fff' });
    } });
    const out = el('output', {}), r = el('input', { type: 'range', min: 0, max: 29.5, step: .5, value: day, 'aria-label': 'Day after new moon', oninput: () => { day = +r.value; put(); } }), put = () => { r.style.setProperty('--at', day / .295 + '%'); f.view.paint(); out.textContent = 'day ' + L.fix(day, 0); r.setAttribute('aria-valuetext', 'day ' + L.fix(day, 0) + ', ' + name(day)); }; host.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  /* a candle, a box with a tiny hole, and the picture in the box */
  U.pinhole = (g, w, h, o) => {
    o = o || {}; const sm = w < 480, x1 = w * .15, hx = w * .6, x2 = w * .88, cy = h * (o.names ? .46 : .5), H = h * .56, k = (x2 - hx) / (hx - x1), hh = H * k, base = cy + H / 2;
    D.box(g, hx, cy - h * .36, x2 - hx, h * .72, 3, '#0d0f18', '#7d84a6', 2.4); g.fillStyle = '#0d0f18'; g.fillRect(hx - 3, cy - 2.6, 7, 5.2); D.box(g, x2 - 5, cy - h * .33, 4, h * .66, 1, '#c9cede');
    [[-1, [255, 190, 90]], [1, [120, 205, 255]]].forEach(([j, c]) => U.ray(g, [[x1, cy + j * H / 2], [x2 - 5, cy - j * hh / 2]], { c, a: .75, w: 1.7 }));
    const candle = (x, y, s) => { D.box(g, x - s * .1, y - s * .58, s * .2, s * .58, 2, D.fade(g, x - s * .1, 0, x + s * .1, 0, ['#fff3df', '#c9a98a'])); D.flame(g, x, y - s * .58, s * .42, .3); }; candle(x1, base, H); g.save(); g.translate(x2 - 10, cy - hh / 2); g.scale(.75, -1); candle(0, 0, hh); g.restore();
    D.text(g, 'hole', hx - 8, cy + (sm ? 17 : 19), { s: 13, a: 'right', halo: '#000' }); D.text(g, 'picture', (hx + x2) / 2 - 3, cy - h * .36 - 11, { s: 13, a: 'center' });
  };
  /* light as a ray, as a wave, as photons */
  const three = host => L.figure(host, { dark: true, height: w => w < 480 ? 92 : 104, label: 'Three pictures of light: a straight line called a ray, a wave, and small portions called photons.', draw(g, w, h) {
    const n = w / 3, y = h * .4; ['a ray', 'a wave', 'photons'].forEach((s, i) => { const a = n * i + n * .12, b = n * (i + 1) - n * .12; if (i) D.line(g, n * i, 10, n * i, h - 10, D.c.line, 1); if (i === 0) { U.ray(g, [[a, y], [b - 7, y]], { c: [255, 214, 120] }); D.arrow(g, b - 14, y, b, y, '#ffe6b0', 2); } if (i === 1) { const p = []; for (let x = a; x <= b; x++) p.push([x, y + Math.sin((x - a) * TAU / (n * .2)) * h * .14]); D.path(g, p, '#ffd984', 2.4); } if (i === 2) for (let j = 0; j < 3; j++) D.photon(g, a + (b - a) * (.14 + .36 * j), y + [6, -8, 5][j], 0, { len: n * .24, wave: n * .065, amp: 8, c: '#ffd984', w: 2 }); D.text(g, s, n * (i + .5), h - 15, { a: 'center', s: 13.5, b: 600, c: '#fff' }); });
  } });

  /* Sun, Earth and three places of the Moon, for a question */
  const places = L.pic(w => w < 420 ? 150 : 170, (g, w, h) => {
    const cx = w * .56, cy = h * .5, R = Math.min(h * .33, w * .22), half = (x, y, r, c) => { D.dot(g, x, y, r, c); g.beginPath(); g.arc(x, y, r + .5, -Math.PI / 2, Math.PI / 2); g.fillStyle = 'rgba(4,6,14,.88)'; g.fill(); D.ring(g, x, y, r, 'rgba(200,208,235,.45)', 1); };
    for (let i = -2; i <= 2; i++) { const y = cy + i * R * .5; U.ray(g, [[0, y], [w * .16, y]], { c: [255, 214, 120], a: .55, w: 1.6 }); D.arrow(g, w * .15, y, w * .15 + 16, y, '#ffd984', 1.6); } D.text(g, 'light from the Sun', 8, 13, { s: 12.5 }); D.ring(g, cx, cy, R, 'rgba(150,158,190,.45)', 1, [3, 5]); half(cx, cy, 16, '#4a90e0'); D.text(g, 'Earth', cx, cy - 26, { a: 'center', s: 12.5 });
    [['A', cx - R, cy, -20, 0], ['B', cx, cy + R, 20, 0], ['C', cx + R, cy, 20, 0]].forEach(([s, x, y, dx, dy]) => { half(x, y, 8.5, '#eceef4'); D.text(g, s, x + dx, y + dy, { a: 'center', s: 15, b: 700, c: '#fff' }); });
  }, 'The Sun shines from the left. The Moon can stand at A, between the Sun and the Earth, at B, beside the Earth, or at C, on the far side of the Earth.');

  L.stop({
    id: 'shadow', n: 1, title: 'Where light can\u2019t go', why: 'Why does one shadow have a sharp edge and another one a soft edge?', secs: ['25.1'], min: 25,
    gist: 'Light goes straight. Where something is in the way, light is missing, and that is a shadow. A big lamp makes a soft edge, because it is only partly hidden there.',
    blocks: [
      { t: 'recall', from: 'From unit 8', q: { ask: 'There is no air on the Moon. An astronaut hits a metal plate with a hammer. A second astronaut stands next to them. What do they notice?', a: 1, options: [
        ['They see the hit and hear it.', 'Sound needs a material to travel through. What could carry it from the plate to the ear?'],
        ['They see the hit, but hear nothing.', 'Right. Sound needs a material such as air. Light doesn\u2019t need one. It gets here from the Sun through empty space.'],
        ['They hear the hit, but see nothing.', 'Turn it around. Which of the two gets here from the Sun, through empty space?']] } },

      { t: 'guess', ask: 'A big round lamp and a tiny lamp shine on the same ball, one after the other. Which one makes a shadow with a soft, blurry edge?', a: 0, options: [
        { t: 'The big lamp', say: 'Yes. At the edge of the shadow you still see a part of a big lamp, so a part of its light gets there.' },
        { t: 'The tiny lamp', say: 'It is the other way around. The ball hides a tiny lamp all at once, so the edge is sharp. The big lamp made the soft edge.' },
        { t: 'Both, because every shadow has a soft edge', say: 'With the tiny lamp the edge was sharp. The soft edge came from the size of the lamp.' }] },

      { t: 'lab', sim: 'shadows', title: 'A lamp, a ball and a wall', intro: 'There is a little fog in the air, so you can see where the light goes. Drag the ball, and drag the lamp to change its size. The second picture shows the wall from the front.', nav: 'Shadows' },

      { t: 'text', title: 'Ask an ant on the wall', verdict: true, body: [
        '<p>Light travels in straight lines. Where the ball is in the way, light is missing on the wall. That is all a shadow is.</p><p>Why is the edge soft? Imagine an ant on the wall that looks back at the lamp. It sees the lamp when light from the lamp gets into its eyes. You see things in the same way. Nothing goes out from your eyes.</p>', ant,
        '<p>The dark core is called the <b>umbra</b>. The soft edge around it is the <b>penumbra</b>. A tiny lamp is either hidden or not, so its shadow has no soft edge.</p><p>For a tiny lamp, sizes and distances go together:</p><div class="eq">' + F('shadow', 'ball') + ' = ' + F('lamp to wall', 'lamp to ball') + ' <small>The widths on the left, the distances on the right. Both distances start at the lamp.</small></div>'] },

      { t: 'lab', sim: 'eclipse', title: 'An eclipse of the Sun', intro: 'Now the Sun is the lamp, the Moon is the ball and the Earth is the wall. Drag the Moon, and drag yourself along the Earth. The second picture shows what you see in the sky.', nav: 'Eclipse' },

      { t: 'text', title: 'Shadows in space', body: [
        '<p>In the core of the Moon\u2019s shadow, the day turns dark. The core is only about 100 to 250 km wide where it touches the ground. Around it, in the soft edge, people see a partial eclipse.</p><p><b>Never look at the Sun without eclipse glasses</b>, not even when only a thin part of it is left. It burns the eye, and you don\u2019t feel it.</p><p>What about half moon and full moon? The shadow of the Earth has nothing to do with them. The Sun always lights one half of the Moon. How much of this half you see depends on where the Moon stands. Move it through a month:</p>', phases] },

      { t: 'text', title: 'How light travels', body: [
        '<div class="eq">*c* = 3.00 \u00d7 10^{8} m/s <small>The speed of light in empty space: 300,000 km in one second. Nothing is faster.</small></div><p>Light from the Sun needs 8.3 minutes to get here. You see the Sun as it was 8 minutes ago.</p><p>Light goes straight, and a dark box with a tiny hole shows it. Each point of the candle sends light through the hole to just one spot. So a picture appears in the box, upside down.</p>',
        host => L.figure(host, { dark: true, height: w => w < 480 ? 170 : 210, label: 'A candle in front of a box with a tiny hole. Light from the top of the candle goes through the hole to the bottom of the back wall, light from the foot of the candle to the top. The picture is upside down.', draw: (g, w, h) => U.pinhole(g, w, h) }),
        '<p>The straight line that shows the path of light is called a <b>ray</b>. Light is also a wave, and it comes in small portions called photons. These are three pictures of the same thing. In this unit, rays do most of the work. Unit 13 needs the other two.</p>', three] },

      { t: 'example', title: 'A camera without a lens', ask: 'A box has a tiny hole in one end and thin white paper at the other end, 0.30 m behind the hole. A tree 8.0 m tall stands 20 m in front of the hole. How tall is its picture on the paper?', steps: [
        ['Follow the light. From the top of the tree it goes straight through the hole and lands low on the paper. From the foot of the tree it lands high.', ''],
        ['This makes two triangles that touch at the hole. They have the same shape, so sizes and distances go together, as with the shadows.', F('picture', 'tree') + ' = ' + F('hole to paper', 'hole to tree')],
        ['Put in the numbers.', 'picture = 8.0 m \u00d7 ' + F('0.30 m', '20 m') + ' = 0.12 m'],
        ['The picture is 12 cm tall, and it is upside down.', '']] },

      { t: 'faded', title: 'Shadow theater', ask: 'A paper bird is 12 cm wide. It hangs 0.50 m from a tiny lamp. The wall is 2.0 m from the lamp.', lines: [
        { line: 'The wall is how many times as far from the lamp as the bird?', ans: 4, unit: 'times', traps: [[3, 'You used the distance from the bird to the wall. Both distances start at the lamp.'], [.25, 'Upside down. The wall is farther away than the bird, so the number is bigger than 1.']], hint: 'Divide the distance of the wall by the distance of the bird.', steps: ['2.0 m \u00f7 0.50 m = 4.0'] },
        { line: 'Width of the shadow:', ans: 48, unit: 'cm', traps: [[3, 'You divided. A shadow from a tiny lamp is wider than the thing itself.'], [36, 'You used the distance from the bird to the wall. Both distances start at the lamp.'], [16, 'You added the 4. The shadow is 4 times as wide as the bird.']], hint: 'Take your last result. The shadow is that many times as wide as the bird.', steps: ['12 cm \u00d7 4.0 = 48 cm'] },
        { line: 'You want a shadow of only 24 cm. How far from the lamp must the bird hang?', ans: 1, unit: 'm', traps: [[.25, 'Closer to the lamp, the shadow gets even wider.'], [4, 'That is behind the wall. The wall is 2.0 m from the lamp.']], hint: 'The shadow is now twice as wide as the bird. So the wall is twice as far from the lamp as the bird.', steps: ['24 cm \u00f7 12 cm = 2.0', 'distance of the bird = 2.0 m \u00f7 2.0 = 1.0 m'], say: 'Right. Farther from the lamp, the shadow gets smaller.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [what, lo, hi] = r.pick([['Your hand is', 8, 11], ['A paper star is', 12, 20], ['A cup is', 7, 10], ['A toy dinosaur is', 6, 14]]), w = r.step(lo, hi, .5), D0 = r.step(2, 6, .5), d = r.step(.4, Math.min(1.6, D0 / 2), .1), q = D0 / d; return { ask: what + ' ' + L.fix(w, 1) + ' cm wide and ' + L.fix(d, 1) + ' m away from a tiny lamp. The wall is ' + L.fix(D0, 1) + ' m away from the lamp. How wide is the shadow on the wall?', ans: w * q, unit: 'cm', traps: [[w / q, 'Upside down. A shadow from a tiny lamp is always wider than the thing itself.'], [w * (D0 - d) / d, 'You used the distance from the thing to the wall. Both distances start at the lamp.']], hint: 'How many times as far from the lamp is the wall? The shadow is that many times as wide as the thing.', steps: ['The wall is ' + L.fix(D0, 1) + ' m \u00f7 ' + L.fix(d, 1) + ' m = ' + U.mid(q, 2, x => L.num(w * x)) + ' times as far away.', 'shadow = ' + L.fix(w, 1) + ' cm \u00d7 ' + U.mid(q, 2, x => L.num(w * x)) + ' = ' + L.num(w * q) + ' cm'] }; }
        if (k % 3 === 1) {
          if (r() < .4) { const [to, d] = r.pick([['Mercury', 5.79e10], ['Venus', 1.08e11], ['Mars', 2.28e11], ['Jupiter', 7.78e11], ['Saturn', 1.43e12]]), t = d / U.c; return { ask: 'From the Sun to ' + to + ' it is ' + L.sci(d) + ' m. How many minutes does sunlight need to get there?', ans: t / 60, unit: 'min', traps: [[t, 'That is the time in seconds. Divide it by 60 to get minutes.']], hint: 'The time is the distance divided by the speed of light. That gives seconds. Then change to minutes.', steps: ['*t* = *d* \u00f7 *c* = ' + L.sci(d) + ' m \u00f7 (3.00 \u00d7 10^{8} m/s) = ' + U.mid(t, 0, x => L.num(x / 60)) + ' s', U.mid(t, 0, x => L.num(x / 60)) + ' s \u00f7 60 = ' + L.num(t / 60) + ' min'] }; }
          const d = r.step(1.5, 24, .5), t = 2 * d / U.c * 1e9, what = r.pick(['A builder measures a room with a laser meter.', 'An electrician measures a hall with a laser meter.', 'A painter measures a wall with a laser meter.']); return { ask: what + ' A flash of light goes to the far wall and comes back. The wall is ' + L.fix(d, 1) + ' m away. How long is the flash on its way, in nanoseconds? 1 ns is 10^{\u22129} s.', ans: t, unit: 'ns', traps: [[t / 2, 'That is the time for one direction. The flash also comes back.']], hint: 'The flash travels twice the distance. Light covers 0.300 m in one nanosecond.', steps: ['The distance there and back is 2 \u00d7 ' + L.fix(d, 1) + ' m = ' + L.fix(2 * d, 1) + ' m.', '*t* = ' + L.fix(2 * d, 1) + ' m \u00f7 (3.00 \u00d7 10^{8} m/s) = ' + L.sci(t * 1e-9) + ' s = ' + L.num(t) + ' ns'] };
        }
        const [what, lo, hi, st] = r.pick([['A tree', 5, 12, .5], ['A house', 6, 10, .5], ['A bus', 2.8, 3.4, .1], ['A flagpole', 6, 12, .5]]), H = r.step(lo, hi, st), b = r.step(12, 40, 2), a = Math.ceil(H) + r.step(4, 28, 1), cm = L.num(H * b / a); return { ask: what + ' is ' + L.fix(H, 1) + ' m tall and stands ' + a + ' m in front of a box with a tiny hole. The paper in the box is ' + b + ' cm behind the hole. How tall is the picture on the paper, in cm?', pic: L.pic(w => w < 420 ? 140 : 160, (g, w, h) => U.pinhole(g, w, h), 'A candle, a box with a tiny hole, and the picture on the back wall of the box, upside down.'), ans: H * b / a, unit: 'cm', traps: [[H * b / a / 100, 'That is the size in meters. The question asks for centimeters.'], [a * b / H, 'Two numbers changed places. The picture is smaller when the thing is farther away.']], hint: 'The picture compares to the thing as the distance behind the hole compares to the distance in front of it.', steps: ['picture = size of the thing \u00d7 ' + F('hole to paper', 'hole to thing'), 'picture = ' + L.fix(H, 1) + ' m \u00d7 ' + F(L.fix(b / 100, 2) + ' m', a + ' m') + ' = ' + L.fix(+cm / 100, U.places(cm) + 2) + ' m = ' + cm + ' cm'] };
      } },

      { t: 'check', qs: [
        { ask: 'You sit in the soft edge of a shadow and look back at the lamp. What do you see?', a: 1, options: [['The whole lamp', 'Then all of its light would reach you, and you would sit in full light.'], ['A part of the lamp', 'Right. A part of its light reaches you, so it is neither bright nor dark where you sit.'], ['Nothing of the lamp', 'Then you would sit in the dark core.']] },
        { ask: 'A white cat sits in a room with no light at all. Every gap is closed. You wait for half an hour. What do you see?', a: 2, options: [['The cat, faintly, when your eyes are used to the dark', 'Eyes can get used to weak light. But here there is none, and seeing needs light that comes into your eyes.'], ['Only the eyes of the cat', 'The eyes of a cat don\u2019t make light. They send back light that falls on them.'], ['Nothing', 'Right. The cat makes no light of its own, and there is no other light that it could send to your eyes.']] },
        { ask: 'The Sun shines from the left. Where does the Moon stand when you see a full moon?', pic: places, a: 2, fixed: true, options: [['A', 'There the lit half points away from the Earth. You see nothing of it: new moon.'], ['B', 'There you see one half of the lit side: half moon.'], ['C', 'Right. From the Earth you look straight at the lit half. In most months the Moon passes a little above or below the shadow of the Earth.']] },
        { ask: 'Tonight the Moon looks like half a disc. What makes the other half dark?', a: 0, options: [['The Sun doesn\u2019t shine on that part.', 'Right. We look at the Moon from the side, so we see a part of its day and a part of its night.'], ['The shadow of the Earth lies on it.', 'That would be an eclipse of the Moon. It is over after a few hours. At half moon, the Earth isn\u2019t even close to the line from the Sun to the Moon.'], ['The dark part of the Moon points to us because it turns around itself.', 'The Sun always lights the half that points to it, no matter how the Moon turns.']] }] },

      { t: 'book', secs: ['25.1'], look: ['Three ways in which light can get from a source to another place. Which of them did you use with the ball and the wall?', 'What the book means by a ray, and why the part of physics that uses rays has \u201cgeometric\u201d in its name.'], q: { ask: 'The Moon is 3.84 \u00d7 10^{8} m away. How many seconds does light need from the Moon to the Earth?', ans: 3.84 / 3, unit: 's', traps: [[3 / 3.84, 'Upside down. Divide the distance by the speed.'], [2 * 3.84 / 3, 'That is the time for the trip there and back.']], hint: 'The time is the distance divided by the speed of light. The powers of ten cancel.', steps: ['*t* = *d* \u00f7 *c*', '*t* = (3.84 \u00d7 10^{8} m) \u00f7 (3.00 \u00d7 10^{8} m/s) = 1.28 s'], say: 'Right. When you look at the Moon, you see it as it was 1.28 seconds ago.' } },

      { t: 'tell', ask: 'On a sunny day, the shadow of your feet has a sharp edge, but the shadow of your head is blurry. Why?', model: 'The Sun is not a point. It is a disc in the sky, like a big lamp. At the edge of my shadow, only a part of the Sun is hidden, so the edge is soft. My feet touch the ground, so there the soft edge has no room to spread. My head is far above the ground, so the soft edge gets wide on the way down.', points: ['The Sun has a size in the sky, like a big lamp.', 'In the soft edge, only a part of the Sun is hidden.', 'The farther something is from the ground, the wider its soft edge.'] }
    ]
  });
})();
