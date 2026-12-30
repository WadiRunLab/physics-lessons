/* Stop 1. How an eye makes near and far things sharp, and the blind spot in the student's own eye. OpenStax 26.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c26, F = L.frac, el = L.el, lim = U.lim, TAU = D.TAU, TALL = 5, WIDE = .6, DEEP = .15; /* the candle is 5.0 cm tall; the room is dark, so the pupil is 6 mm wide; an error of 0.15 D is too small to be seen */

  /* the places for the candle, in cm: numbers that are easy to divide */
  const PLACE = [8, 9, 10, 11, 12.5, 14, 16, 18, 20, 22.5, 25, 28, 32, 36, 40, 45, 50, 60, 70, 80, 100, 125, 150, 200, 300, 400, 500, 700, 1000], len = cm => U.len(cm / 100);
  U.focusBook = {
    cols: [['Distance', r => len(r.d)], ['1/distance (per m)', r => L.fix(100 / r.d, 2)], ['Power (D)', r => L.fix(r.P, 1)]], x: r => 100 / r.d, y: r => r.P, fit: 'line', max: 10, same: (a, b) => a.d === b.d, title: 'Sharp images of the candle',
    axes: { xr: [0, 10.5], yr: [48, 62], xt: [0, 2, 4, 6, 8, 10], yt: [50, 52, 54, 56, 58, 60], xl: '1 / distance (per meter)', yl: 'power of the eye (D)' },
    about: (f, q) => f && q.length > 2 ? 'The line begins at ' + L.fix(f.b, 1) + ' D. For every 1 per meter it climbs by ' + L.fix(f.m, 1) + ' D.' : ''
  };

  L.sims.focus = lab => {
    const book = L.notebook(lab, U.focusBook), pic = U.keep(), soft = U.keep(); let P = null;
    const d = () => PLACE[lab.v.i], old = () => lab.v.who === 'old', err = () => lab.v.P - 50 - 100 / d(), sharp = () => Math.abs(err()) <= DEEP + 1e-6, off = () => 100 / (lab.v.P - 100 / d()) - 2; /* err: how much too strong the eye is. off: how far behind the retina the light would meet, in cm */
    const plan = (w, h) => {
      const sm = w < 600, ih = sm ? Math.round(h * .335) : h - 46, iw = sm ? w - 16 : Math.min(190, w * .25), top = sm ? h - ih - 8 : h, k = Math.min((top - (sm ? 34 : 66)) / 2.44, (sm ? w * .45 : (w - iw) * .51) / 2.95), x = (sm ? w - 6 : w - iw - 22) - 2.45 * k, y = sm ? 8 + 1.2 * k : (h - 48) / 2 + 2, a = sm ? 22 : 40, b = x - .5 * k - (sm ? 30 : 62);
      return { sm, k, x, y, top, a, b, base: top - (sm ? 21 : 48), ix: sm ? 8 : w - iw - 12, iy: sm ? top + 2 : 34, iw, ih, at: cm => b - (b - a) * Math.log(cm / 8) / Math.log(125) };
    };
    const record = () => { if (!sharp()) { lab.note('The image is still blurry. Make it sharp first.', 'no'); return; } book.add({ d: d(), P: lab.v.P }); lab.note('Written down: ' + len(d()) + ' needs ' + L.fix(lab.v.P, 1) + ' D.', 'ok'); };
    return {
      controls: [
        { k: 'i', name: 'Distance of the candle', min: 0, max: PLACE.length - 1, step: 1, def: PLACE.length - 1, show: i => len(PLACE[i]) },
        { k: 'P', name: 'Power of the eye', min: 50, max: 60, step: .1, get jump() { return Math.abs(err()) < .8 ? .1 : .5; }, def: 56, unit: 'D', dec: 1 },
        { k: 'who', type: 'pick', name: 'Age of the person', def: 'young', options: [['young', '20 years'], ['old', '50 years']] },
        { k: 'rec', type: 'button', name: 'Write it down', main: true, press: record }],
      change(k) { if (k !== 'i' && old() && lab.v.P > 52) { lab.set('P', 52); lab.note('This lens is stiff. It reaches 52.0 D and not more.', 'no'); } else if (k !== 'P' || !old()) lab.note(''); },
      meters: [
        { name: 'The image is', val: () => sharp() ? 'sharp' : 'blurry' },
        { name: 'The light meets', val: () => sharp() ? 'on the retina' : L.fix(Math.max(.1, Math.abs(off()) * 10), 1) + '\u00a0mm ' + (off() < 0 ? 'in front' : 'behind') },
        { name: 'Height of the image', val: () => L.num(TALL * 20 / d()) + '\u00a0mm' }],
      tasks: [
        { id: 'far', ask: 'The candle is 10 m away. Move the second slider until its image is sharp.', when: () => !old() && d() === 1000 && sharp(), say: 'The muscle is relaxed, at about 50 D. Looking far away is rest for your eye.' },
        { id: 'read', ask: 'Bring the candle to 25.0 cm, where you would hold a book. Which power does the eye need now?', when: () => !old() && d() === 25 && sharp(), hint: 'The closer a thing is, the more its light has to be bent.', say: 'For the candle at 25.0 cm, the eye needs 54.0 D. Look at the lens: it is rounder than before, and the muscle around it is at work.' },
        { id: 'near', ask: 'How close can this eye go? Find the nearest place where the image still gets sharp.', when: () => !old() && d() === 10 && sharp(), hint: 'Give the eye all the power it has, 60.0 D. Then move the candle.', say: 'The nearest place is 10.0 cm, with 60 D. This is the <b>near point</b> of a young eye. Closer things stay blurry.' },
        { id: 'line', ask: 'Write down sharp images at five quite different distances. What do the points in the graph do?', count: () => Math.min(5, book.pts().length) + ' of 5', when: () => { const q = book.pts().map(r => r.d); return q.length >= 5 && Math.max(...q) / Math.min(...q) >= 10; }, hold: .2, hint: 'Take 10.0 cm, 12.5 cm, 25.0 cm, 1.00 m and 10.0 m, for example.', say: 'They lie on a straight line that begins at 50 D. The part above 50 D is 1 divided by the distance in meters.' },
        { id: 'old', ask: 'Now the eye of a person aged 50. Its lens is stiff and reaches only 52.0 D. What is the nearest distance at which it sees sharply?', when: () => old() && d() === 50 && sharp(), hint: 'Set the power to 52.0 D, and move the candle until its image is sharp.', say: 'This eye sees sharply down to 50.0 cm, and not closer. This person holds a book at arm\u2019s length, or puts on reading glasses.' }],
      height: w => w < 600 ? 330 : 380, extra: side => book.extra(side), start() { book.show(); },
      describe: () => 'An eye cut open from the side. A candle stands ' + len(d()) + ' in front of it. The power of the eye is ' + L.fix(lab.v.P, 1) + ' diopters. The light from one point of the candle meets ' + (sharp() ? 'on the retina, and the image is sharp.' : L.fix(Math.abs(off()) * 10, 1) + ' millimeters ' + (off() < 0 ? 'in front of' : 'behind') + ' the retina, and the image is blurry.') + ' The image stands upside down.',
      where: cm => [P.at(cm), P.base], /* for the automatic student */
      grab(x, y, w, h, r) { return P && y < P.top && Math.abs(x - P.at(d())) < 20 + r ? 'candle' : null; },
      drag(q, x) { let i = 0; PLACE.forEach((c, j) => { if (Math.abs(P.at(c) - x) < Math.abs(P.at(PLACE[i]) - x)) i = j; }); if (i !== lab.v.i) lab.set('i', i, true); },
      draw(g, w, h) {
        const p = P = plan(w, h), { sm, k, x, y, base } = p, cm = d(), cx = p.at(cm), far = x - cx, s = far / cm, E = { x, y, k }, m = (lab.v.P - 50) / 10, bright = Math.min(1, .35 + .25 * Math.log10(cm));
        /* the scale of distances. Outside the eye everything is much farther away than it is drawn, but the angles are right: that is why the candle shrinks */
        D.line(g, p.a - 6, base, p.b + 6, base, '#5b607a', 1.4); [[1000, '10 m'], [100, '1 m'], [25, '25'], [10, '10 cm']].forEach(([c, t]) => { D.line(g, p.at(c), base - 4, p.at(c), base + 4, '#8b90a8', 1.2); D.text(g, t, p.at(c), base + 16, { a: 'center', s: 12.5 }); });
        D.text(g, sm ? 'distances not to scale' : 'distances outside the eye are drawn much too short', sm ? 8 : p.a - 24, sm ? 13 : base + 35, { s: 12.5, c: '#8f93aa' });
        D.line(g, 6, y, x + 1.95 * k, y, 'rgba(255,255,255,.13)', 1, [6, 6]);
        U.eye(g, E, 'back', { P: lab.v.P });
        /* light from the flame and from the foot of the candle */
        const X = -far / k, up = -1.25 * s / k, dn = 2.3 * s / k, V = 100 / cm, mid = Y => Y / X * -.5, H = .27, w1 = sm ? 1.2 : 1.5;
        if (cm < 120) U.shine(g, E, [X, dn], V, lab.v.P, { ys: [-H, mid(dn), H], c: U.sky, w: w1, a: .5, dash: false });
        const hit = U.shine(g, E, [X, up], V, lab.v.P, { ys: [-H, mid(up), H], c: U.gold, w: w1, fill: .1, a: .95 }); U.eye(g, E, 'front', { P: lab.v.P, muscle: m });
        U.candle(g, cx, y, Math.max(.8, s), { halo: 1 }); if (s < 1.6) { U.halo(g, cx, y - s, 13, [255, 190, 110], .9); D.dot(g, cx, y - s, 1.6, '#fff2d0'); } D.line(g, cx, y + 2.6 * s + 3, cx, base - 9, 'rgba(139,144,168,.6)', 1.2); D.handle(g, cx, base, 'x', { r: sm ? 9 : 10 });
        /* where the light meets */
        if (sharp()) { U.halo(g, ...hit.ends[1], .3 * k, U.gold, .8); D.dot(g, ...hit.ends[1], 3, '#fff4d8'); } else if (hit.I[0] < 2.6) D.ring(g, ...hit.meet, 4.5, '#ffd36b', 1.6);
        if (!sm) { const T = (t, a, b, q) => D.text(g, t, a, b, { s: 12.5, a: 'center', halo: '#000', ...q }); T('cornea', x - .56 * k, y - .72 * k, { a: 'right' }); T('lens', x + .02 * k, y + 1.2 * k + 17); D.line(g, x + .01 * k, y + .5 * k, x + .02 * k, y + 1.2 * k + 7, 'rgba(255,255,255,.35)', 1); T('muscle', x - .36 * k, y + 1.06 * k, { a: 'right', c: '#ffa39d' }); D.line(g, x - .33 * k, y + 1.03 * k, x + .02 * k, y + .8 * k, 'rgba(255,163,157,.6)', 1); T('retina', x + 1.6 * k, y - 1.07 * k, { c: '#ffab9b', a: 'left' }); } else [['cornea', -.58, -.72, '#dfe3ee', 'right'], ['lens', .24, .6, '#dfe3ee'], ['muscle', .34, .91, '#ffa39d'], ['retina', .78, -.86, '#ffab9b']].forEach(([t, a, b, c, q]) => D.text(g, t, x + a * k, y + b * k, { s: 12.5, c, a: q || 'left', halo: '#000' }));
        /* the image on the retina, seen from the front. It is always drawn at the same size, although it is tiny when the candle is far away. The blur is in the right proportion to it. R = radius of the blurred spot, as large as it would be at the place of the candle (cm) */
        const { ix, iy, iw, ih } = p, R = WIDE / 2 * cm / 100 * Math.max(0, Math.abs(err()) - DEEP), q = Math.min(ih / 6.6, Math.min(iw, ih) * .42 / Math.max(R, .01)), dpr = Math.min(2, window.devicePixelRatio || 1), key = Math.round(iw) + 'x' + Math.round(ih) + 'x' + dpr + '|' + q.toFixed(2), src = pic(key, () => U.sprite(iw, ih, dpr, (z, W, H) => { z.fillStyle = '#000'; z.fillRect(0, 0, W, H); U.candle(z, W / 2, H / 2, q, { halo: .8 }); })), out = R * q < .3 ? src : soft(key + '|' + (R * q).toFixed(2), () => U.blur(src, iw, ih, { rx: R * q, dark: true, hot: 5, gain: 1 + R / 3 }));
        g.save(); D.box(g, ix, iy, iw, ih, 6, '#000'); g.beginPath(); if (g.roundRect) g.roundRect(ix, iy, iw, ih, 6); else g.rect(ix, iy, iw, ih); g.clip(); const ox = sm ? ix + iw * .27 : ix + iw / 2; g.translate(ox, iy + ih / 2); g.rotate(Math.PI); g.imageSmoothingQuality = 'high'; g.drawImage(out, -iw / 2, -ih / 2, iw, ih); g.restore(); D.box(g, ix, iy, iw, ih, 6, null, '#4a4f68', 1.2);
        if (sm) { D.text(g, 'the image on the retina,', ix + iw - 10, iy + ih / 2 - 17, { a: 'right', s: 13, c: '#dfe3ee', halo: '#000' }); D.text(g, 'enlarged', ix + iw - 10, iy + ih / 2 + 1, { a: 'right', s: 13, c: '#dfe3ee', halo: '#000' }); D.text(g, 'really ' + L.num(TALL * 20 / cm) + ' mm tall', ix + iw - 10, iy + ih / 2 + 20, { a: 'right', s: 13, halo: '#000' }); }
        else { D.text(g, 'image on the retina, enlarged', ix + iw / 2, 18, { a: 'center', s: 13, c: '#dfe3ee', max: iw + 14 }); }
      }
    };
  };

  /* ---------- the blind spot ---------- nothing here is measured or judged. The student looks, moves, and says what happened */
  L.sims.blind = lab => {
    const M = lab.memo; let tips = 0, gone = false; const left = () => lab.v.side === 'l', now = () => ['gone', 'back', 'line', 'left'].find(k => !M.t[k]);
    const pass = id => { const m = M.no = M.no || {}; if (id && !M.t[id]) { m[id] = 1; lab.hit(id); } }, done = id => { if (M.no) delete M.no[id]; lab.hit(id); }, said = (id, s) => (M.no || {})[id] ? 'That is fine. It needs a calm eye, and not everybody finds it at once. ' + s[1] : s[0] + ' ' + s[1];
    return {
      controls: [
        { k: 'side', type: 'pick', name: 'The dot is', def: 'r', options: [['r', 'right of the cross'], ['l', 'left of the cross']] },
        { k: 's', name: 'Distance between cross and dot', min: 45, max: 90, step: 1, jump: 5, def: 78, show: v => v < 60 ? 'small' : v < 76 ? 'medium' : 'large' },
        { k: 'line', type: 'check', name: 'Line through the dot', def: false },
        { k: 'gone', type: 'button', name: 'It is gone', main: true, press() { gone = true; tips = 0; lab.note('Keep looking at the cross and come still closer.', 'ok'); if (left()) { if (M.t.line) lab.note(''); done('left'); } else if (lab.v.line) { lab.note(''); done('line'); } else done('gone'); } },
        { k: 'back', type: 'button', name: 'It is back', press() { if (!gone && !M.t.gone) { lab.note('First find the place where it disappears.', 'no'); return; } tips = 0; lab.note(''); done('back'); } },
        { k: 'no', type: 'button', name: 'It never goes away', press() { if (tips++) { tips = 0; lab.note(''); pass(now()); return; } lab.note(now() === 'left' && !left() ? 'With the left eye, the dot on the right never goes away. Put it on the other side.' : 'Check four things. Is the other eye covered? Do you look at the cross and not at the dot? Do you move slowly? Do you get close enough? A phone has to come as close as 15 cm (6 inches). If the dot still stays, press the button once more and go on.', 'no'); } }],
      change() { gone = false; },
      tasks: [
        { id: 'gone', ask: 'Cover your left eye with your hand. With the right eye, look only at the cross. Start at arm\u2019s length and come closer slowly. On a laptop, the dot disappears at about 35 cm (14 inches). A phone has to come much closer, to about 15 cm (6 inches). Press \u201cIt is gone\u201d when it happens.', hint: 'You notice the dot out of the corner of your eye. Don\u2019t look at it. The cross must stay in the middle of your view.', say: () => said('gone', ['The dot is gone, although it is still on the screen.', 'Its light falls on a place in your eye that cannot see. It is called the <b>blind spot</b>.']) },
        { id: 'back', ask: 'Come even closer, and keep looking at the cross. What does the dot do? Press the button that fits.', say: () => said('back', ['The dot comes back.', 'Closer to the screen, its light comes in at a larger angle and lands beside the blind spot.']) },
        { id: 'line', ask: 'Switch on the line and find the place again. When the dot is gone, keep looking at the cross and notice the line. Does it have a gap? Then press \u201cIt is gone\u201d.', say: () => said('line', ['Most people see a line without a gap.', 'Your brain gets nothing from this place, so it fills it in with what is around it.']) },
        { id: 'left', ask: 'Now test your left eye. On which side of the cross must the dot be?', hint: 'Your two eyes are built like your two hands: one is the mirror image of the other.', say: () => said('left', ['For the left eye, the dot must be on the left side.', 'In each eye the blind spot lies toward the nose, so it misses things on the outer side.']) }],
      height: w => w < 600 ? 300 : 340,
      describe: () => 'A white cross and a gold dot on a dark background. The dot is to the ' + (left() ? 'left' : 'right') + ' of the cross.' + (lab.v.line ? ' A line runs through the dot.' : '') + ' This test is about seeing. If you cannot see the picture, press \u201cIt never goes away\u201d twice to go on.',
      draw(g, w, h) {
        const sm = w < 600, m = sm ? 28 : 62, s = (w - 2 * m) * lab.v.s / 100, y = h * .46, X = u => left() ? w - u : u, a = sm ? 9 : 12, x = m + s, r = s * .056; g.fillStyle = '#141723'; g.fillRect(0, 0, w, h);
        if (lab.v.line) D.line(g, X(m + s * .42), y, X(w), y, '#9fd0ff', sm ? 3.5 : 5);
        D.line(g, X(m) - a, y, X(m) + a, y, '#fff', sm ? 3 : 4); D.line(g, X(m), y - a, X(m), y + a, '#fff', sm ? 3 : 4); D.dot(g, X(x), y, r, '#ffc23d');
        D.text(g, left() ? 'cover the right eye' : 'cover the left eye', X(m - (sm ? 14 : 22)), h - (sm ? 40 : 46), { a: left() ? 'right' : 'left', s: 13.5, c: '#dfe3ee', b: 600 }); D.text(g, 'look at the cross', X(m - (sm ? 14 : 22)), h - (sm ? 20 : 25), { a: left() ? 'right' : 'left', s: 13.5, c: '#dfe3ee' });
      }
    };
  };

  /* Why the dot disappears: the right eye, seen from above. The angles are right, only the eye is drawn too large. The blind spot begins 12.7 degrees and ends 18.3 degrees beside the middle of the view. */
  const above = host => {
    let cm = 44; const fig = L.figure(host, {
      dark: true, height: w => w < 480 ? 300 : 332, label: 'The right eye seen from above. It looks at a cross. A dot is 8 centimeters to the right of the cross. When the eye is between about 35 and 25 centimeters from the screen, the light of the dot falls on the place where the nerve leaves the eye.', cap: 'Your right eye, seen from above, and what it sees. Here the dot is 8 cm to the right of the cross. On a phone it is only about 4 cm, so there everything happens at half the distance. (The eye is drawn too large.)',
      draw(g, w, h) {
        const sm = w < 480, k = sm ? 42 : 53, q = sm ? 3.35 : 3.7, x = w * (sm ? .31 : .34), y0 = 26, s = 8 * q, y = y0 + cm * q, deg = Math.atan(8 / cm) * 180 / Math.PI, blind = deg > 12.9 && deg < 18.1, E = { x: 0, y: 0, k };
        D.line(g, x - 52, y0, x + s + 46, y0, '#8d94b0', 3); const cross = (a, b, r, t) => { D.line(g, a - r, b, a + r, b, '#fff', t); D.line(g, a, b - r, a, b + r, '#fff', t); }; D.text(g, 'screen', x + s + 54, y0, { s: 13 });
        g.save(); g.translate(x, y); g.rotate(Math.PI / 2); U.eye(g, E, 'back', { P: 52 }); const V = 100 / cm, to = (Y, c, a) => { const O = [-cm * q / k, Y]; return U.shine(g, E, O, V, 50 + V, { ys: [-.5 * Y / O[0]].map(v => v), c, w: 1.7, a }); }; to(0, U.white, .9); const e = to(-s / k, U.gold, 1); U.eye(g, E, 'front', { P: 52 }); g.restore();
        cross(x, y0, 6, 2.4); D.dot(g, x + s, y0, 5, '#ffc23d'); const p = e.ends[0], px = x - p[1], py = y + p[0]; if (blind) { D.ring(g, px, py, 8, D.c.rose, 2); } else { U.halo(g, px, py, 14, U.gold, .8); D.dot(g, px, py, 3, '#ffe9bd'); }
        D.text(g, 'nerve', x - .86 * k - 8, y + 2.26 * k, { a: 'right', s: 13, c: '#e6cf9c', halo: '#000' }); D.text(g, sm ? 'nose' : 'nose side', x - 1.24 * k - (sm ? 5 : 8), y + .5 * k, { a: 'right', s: 13, c: '#8f93aa', halo: '#000', max: x - 1.24 * k - 8 });
        const vw = sm ? 104 : 168, vh = sm ? 74 : 108, vx = w - vw - (sm ? 8 : 26), vy = sm ? 116 : 104, z = vw * .55; D.box(g, vx, vy, vw, vh, 6, '#141723', '#565c78', 1.2); D.text(g, 'what you see', vx + vw / 2, vy - 13, { a: 'center', s: 13 }); cross(vx + vw * .2, vy + vh * .5, 6, 2); if (!blind) D.dot(g, vx + vw * .2 + z, vy + vh * .5, 5, '#ffc23d'); D.text(g, blind ? 'the dot is gone' : 'cross and dot', vx + vw / 2, vy + vh + 15, { a: 'center', s: 13, b: 600, c: blind ? D.c.rose : '#fff' });
      }
    }), r = el('input', { type: 'range', min: 15, max: 44, step: 1, value: 59 - cm, 'aria-label': 'Come closer to the screen' }), o = el('output', {}), show = () => { r.style.setProperty('--at', (44 - cm) / 29 * 100 + '%'); const t = cm + ' cm away'; o.textContent = t; r.setAttribute('aria-valuetext', t); fig.view.paint(); }; r.addEventListener('input', () => { cm = 59 - r.value; show(); }); host.append(el('div', { class: 'fig-ctl' }, r, o)); show();
  };

  const READ = [['a message on your phone', [28, 30, 32, 35, 40, 45]], ['the label on a small bottle', [12.5, 14, 15, 16, 18, 20]], ['a splinter in your hand', [12.5, 14, 15, 16, 18]], ['the color code on a tiny resistor', [14, 15, 16, 18, 20, 22.5]], ['a book', [25, 28, 30, 32, 35, 40]], ['the screen of a laptop', [45, 50, 56, 60, 64]]], WHO = [['A ten-year-old child', [61, 62, 63, 64]], ['A 25-year-old welder', [57.5, 58, 58.5, 59]], ['A 35-year-old mechanic', [55, 55.5, 56, 56.5, 57]], ['A 42-year-old nurse', [53, 53.5, 54, 54.5]], ['A 50-year-old teacher', [51.5, 52, 52.5]]];
  const SIZE = [['A road sign', [60, 75, 90], [20, 25, 30, 40, 50]], ['A friend', [150, 160, 170, 180], [5, 8, 10, 12, 15]], ['A truck', [320, 360, 400], [40, 50, 60, 80]], ['A light switch', [8, 10, 12], [2, 2.5, 3, 4]], ['A dog', [40, 50, 60], [4, 5, 8, 10]]];

  L.stop({
    id: 'eye', n: 1, title: 'How does your eye focus?', why: 'You look at a mountain, and then at your phone. Both are sharp. What has changed in your eye?', secs: ['26.1'], min: 25,
    gist: 'The distance from the lens to the retina is fixed. So for near things the eye makes itself stronger: a muscle lets its lens become rounder.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'You hold a magnifying glass under a ceiling lamp. At the right height, a small sharp picture of the lamp lies on the table. What did the glass do to the light?', a: 1, options: [
        ['It made more light, and the extra light forms the picture.', 'A piece of glass has no light of its own. The picture is bright because the light is squeezed into a small place.'],
        ['It bent the light, so that light from one point meets in one point again.', 'Right. A piece of glass that does this is called a lens. Your eye has one, too.'],
        ['It let only the light in the middle through and kept the rest back.', 'Clear glass lets light through everywhere. Look at the direction of the light, before and after the glass.']] } },

      { t: 'guess', ask: 'First you look at a mountain, then at the phone in your hand. What does your eye change to make the phone sharp?', a: 1, options: [
        { t: 'The eyeball gets a little longer', say: 'That would work, but the eyeball keeps its length. A muscle in the eye lets the lens become rounder instead.' },
        { t: 'The lens gets rounder', say: 'Yes. A rounder lens bends light more, and that is what near things need.' },
        { t: 'The lens moves forward, as in a camera', say: 'Cameras do it this way, and fish too. In your eye, the lens stays in its place and gets rounder.' }] },

      { t: 'lab', sim: 'focus', title: 'A candle and an eye', intro: 'This eye is cut open, so you can see the light inside. At the back is the <b>retina</b>, a layer of light sensors. The second slider tells the muscle around the lens what to do. How strongly an eye bends light is called its <b>power</b>. It is measured in diopters (D).', nav: 'Near and far' },

      { t: 'text', title: 'A lens that gets rounder', verdict: true, body: [
        '<p>Light from one point of the candle spreads out. Your eye brings it together again in one point on the <b>retina</b>, the layer of light sensors at the back. The distance from the lens to the retina stays the same, about 2.00 cm. So light from a near thing must be bent more.</p><div class="eq">*P* = ' + F('1', '*d*_{o}') + ' + ' + F('1', '*d*_{i}') + ' <small>*P* is the power in diopters. *d*_{o} is the distance of the object, and *d*_{i} the distance from the lens to the image, both in meters.</small></div>',
        '<p>In our model eye *d*_{i} is always 0.0200 m (yours may differ a little), and 1 \u00f7 0.0200 m is 50.0 D. That is where your line began. The muscle only has to add 1/*d*_{o}.</p>',
        host => host.append(L.table('The power of an eye', ['You look at', '1/*d*_{o}', 'Power'], [['a mountain', '0', '50.0 D'], ['a face, 1.00 m away', '1.00 D', '51.0 D'], ['a book, 25.0 cm away', '4.00 D', '54.0 D'], ['a splinter, 10.0 cm away', '10.0 D', '60.0 D']])),
        '<p>The clear front of the eye, the <b>cornea</b>, bends the light most, because there it comes out of the air. Its shape stays the same. The lens behind it does the fine work. The colored ring, the <b>iris</b>, leaves a hole for the light: the <b>pupil</b>. It gets wider in the dark.</p>'] },

      { t: 'example', title: 'Reading a message', ask: 'You read a message on your phone, 40.0 cm from your eye. What power does your eye need?', steps: [
        ['Change the distance to meters. Diopters only work with meters.', '*d*_{o} = 40.0 cm = 0.400 m'],
        ['The image has to be on the retina, 2.00 cm behind the lens.', '*d*_{i} = 2.00 cm = 0.0200 m'],
        ['Put both into the formula.', '*P* = ' + F('1', '0.400 m') + ' + ' + F('1', '0.0200 m') + ' = 2.50 D + 50.0 D = 52.5 D'],
        ['So the muscle adds 2.50 D to the relaxed eye. For the mountain it adds nothing.', '']] },

      { t: 'lab', sim: 'blind', title: 'Find the hole in your own eye', intro: 'Now the experiment is you. Everybody has a place in each eye that cannot see. There are no wrong answers here: just tell what you notice.', nav: 'Your blind spot' },

      { t: 'text', title: 'A hole that nobody notices', body: [
        '<p>From all over the retina, nerve fibers run to one place and leave the eye together. At this place there is no room for light sensors. Move the slider and follow the light of the dot.</p>', above,
        '<p>(In pictures from the side, the nerve is often drawn at the bottom of the eye, as in the first experiment. In reality it leaves the eye on the nose side.)</p><p>In daily life you never notice the hole. One eye sees what the other one misses, and your brain fills in the rest.</p><p>Your brain does something else for you. The image on the retina is small, and it is upside down:</p><div class="eq">' + F('*h*_{i}', '*h*_{o}') + ' = ' + F('*d*_{i}', '*d*_{o}') + ' <small>Height of the image divided by height of the object. For *d*_{i} we take 2.00 cm.</small></div><p>Your brain never looks at this image. It gets signals, and it knows which ones mean \u201cup\u201d. So for you the world stands upright.</p>'] },

      { t: 'faded', ask: 'You look at a postage stamp. It is 20.0 cm from your eye and 2.40 cm tall.', lines: [
        { line: 'The power that your eye needs:', ans: 55, abs: .06, unit: 'D', traps: [[.55, 'You left both distances in centimeters. Diopters need meters: 20.0 cm is 0.200 m, and 2.00 cm is 0.0200 m.'], [50.05, 'You left the distance in centimeters. Change 20.0 cm to meters first.'], [5, 'That is what the muscle adds. The eye also needs 1 \u00f7 0.0200 m for the distance to the retina.'], [45, 'You subtracted. Near things need more power, so add.']], hint: '1 divided by 0.200 m, plus 1 divided by 0.0200 m.', steps: ['1 \u00f7 0.200 m = 5.00 D', '1 \u00f7 0.0200 m = 50.0 D', '*P* = 5.00 D + 50.0 D = 55.0 D'] },
        { line: 'The height of its image on the retina:', ans: .24, unit: 'cm', traps: [[24, 'You divided the wrong way around. The image is smaller than the stamp.'], [.1, 'That is the ratio of the two heights. Multiply the height of the stamp by it.'], [2.4, 'That is in millimeters. The question asks for centimeters.']], hint: 'The image is as many times smaller than the stamp as 2.00 cm is smaller than 20.0 cm.', steps: ['*h*_{i} = *h*_{o} \u00d7 *d*_{i} \u00f7 *d*_{o}', '*h*_{i} = 2.40 cm \u00d7 2.00 cm \u00f7 20.0 cm = 0.240 cm'] },
        { line: 'The muscle of another eye can add 8.00 D at most. How close may the stamp come before it gets blurry?', ans: 12.5, unit: 'cm', traps: [[.125, 'That is in meters. The question asks for centimeters.'], [8, 'That is the power. The distance is 1 divided by it.'], [100 / 58, 'You divided 1 by the whole power. Only the part that the muscle adds belongs to the distance of the stamp.']], hint: 'What the muscle adds is 1/*d*_{o}. So *d*_{o} is 1 divided by 8.00 D.', steps: ['*d*_{o} = 1 \u00f7 8.00 D = 0.125 m', 'That is 12.5 cm.'] }] },

      { t: 'practice', make: U.clean((r, k) => {
        if (k % 3 === 0) { const [what, list] = r.pick(READ), cm = r.pick(list), a = 100 / cm; return { ask: 'You look at ' + what + ', ' + L.num(cm) + ' cm from your eye. What power does your eye need? The retina is 2.00 cm behind the lens.', ans: 50 + a, abs: .06, unit: 'D', traps: [[.5 + 1 / cm, 'You left both distances in centimeters. Diopters need meters: 2.00 cm is 0.0200 m.'], [50 + 1 / cm, 'You left the distance in centimeters. Change it to meters first.'], [a, 'That is what the muscle adds. The eye also needs 1 \u00f7 0.0200 m for the distance to the retina.'], [50 - a, 'You subtracted. Near things need more power, so add.']], hint: '*P* = 1/*d*_{o} + 1/*d*_{i}, with both distances in meters.', steps: ['1 \u00f7 ' + L.num(cm / 100) + ' m = ' + L.num(a) + ' D', '1 \u00f7 0.0200 m = 50.0 D', '*P* = ' + L.num(a) + ' D + 50.0 D = ' + L.fix(50 + a, 1) + ' D'] }; }
        if (k % 3 === 1) { const [who, list] = r.pick(WHO), P = r.pick(list), a = P - 50, cm = 100 / a; return { ask: who + ' has eyes that reach a power of ' + L.num(P) + ' D at most. How close can this person hold a book and still see it sharply? The retina is 2.00 cm behind the lens.', ans: cm, unit: 'cm', traps: [[100 / P, 'You divided 1 by the whole power. The eye needs 50.0 D just to make far things sharp. Take them away first.'], [a, 'That is what the muscle adds, in diopters. The distance is 1 divided by it.'], [cm / 100, 'That is in meters. The question asks for centimeters.']], hint: 'Take away the 50.0 D for the distance to the retina. What is left is 1/*d*_{o}.', steps: ['1/*d*_{o} = ' + L.num(P) + ' D \u2212 50.0 D = ' + L.num(a) + ' D', '*d*_{o} = 1 \u00f7 ' + L.num(a) + ' D = ' + L.num(cm / 100) + ' m', 'That is ' + L.num(cm) + ' cm.'] }; }
        const [what, hs, ds] = r.pick(SIZE), H = r.pick(hs), d = r.pick(ds), mm = H * 10 * .02 / d, big = H >= 100 ? L.num(H / 100) + ' m' : L.num(H) + ' cm'; return { ask: what + ' is ' + big + ' tall and ' + L.num(d) + ' m away from you. How tall is its image on your retina, in millimeters? The retina is 2.00 cm behind the lens.', ans: mm, unit: 'mm', traps: [[H * 10 * d / .02, 'You divided the wrong way around. The image is much smaller than the thing itself.'], [mm / 10, 'That is in centimeters. The question asks for millimeters.'], [mm / 1000, 'That is in meters. The question asks for millimeters.']], hint: 'The image is as many times smaller as 0.0200 m is smaller than ' + L.num(d) + ' m.', steps: ['The height in millimeters: ' + big + ' = ' + L.fix(H * 10, 0) + ' mm', '*h*_{i} = ' + L.fix(H * 10, 0) + ' mm \u00d7 0.0200 m \u00f7 ' + L.num(d) + ' m = ' + L.num(mm) + ' mm'] };
      }) },

      { t: 'check', qs: [
        { ask: 'You have healthy young eyes and have read for hours. What gives the muscle in your eyes a rest?', a: 2, options: [['Holding the book a little closer to your face', 'Then the lens has to be even rounder, and the muscle has to work harder.'], ['Reading with one eye closed', 'The open eye still has to be just as strong for the near page.'], ['Looking at something far away', 'Right. For far things the relaxed eye has just the right power.']] },
        { ask: 'Without goggles, everything under water looks blurry. Why?', a: 0, options: [['In water, the cornea hardly bends the light.', 'Right. Light is bent when it goes from air into the eye. Water and cornea are almost alike for light. Goggles put air in front of the eye again.'], ['Under water, the lens in the eye can\u2019t get rounder.', 'The muscle works under water, too. But which part of the eye bends the light most, and what is in front of it now?'], ['Water is not clear enough.', 'With goggles you see well in the same water. So something in front of your eye must be different.']] },
        { ask: 'A thing moves from 2 m to 4 m away from you. What happens to its image on your retina?', a: 1, options: [['It stays the same size and gets blurry.', 'A healthy eye makes it sharp again. And the light from its two ends now comes in at a smaller angle.'], ['It gets half as tall.', 'Right. Twice the distance, half the height.'], ['It turns upright.', 'The image on the retina is upside down at every distance.']] },
        { ask: 'You look at the cross, and the dot disappears. What has happened to the light of the dot?', a: 0, options: [['It falls on the place where the nerve leaves your eye.', 'Right. No light sensors are there.'], ['It does not get through the pupil into your eye.', 'It still goes through your pupil. The question is where it lands.'], ['It falls on the middle of the retina.', 'The light of the cross falls there. That is the place where you see best.']] }] },

      { t: 'book', secs: ['26.1'], look: ['The drawing of the eye. Find the cornea, the iris, the lens and the retina in it.', 'The table with the index of refraction for each part of the eye. This number tells how many times slower light is there than in empty space. Between which two is the biggest jump? There the light is bent most.', 'The example with the power of the eye for near and for far things. Do you find your 50.0 D and 54.0 D?'], q: { ask: 'A sewing thread is 0.300 mm thick. It lies on a table, 75.0 cm from your eye. How wide is its image on your retina, in micrometers (\u00b5m)? One micrometer is 0.001 mm.', ans: 8, unit: '\u00b5m', traps: [[.008, 'That is in millimeters. One millimeter is 1,000 \u00b5m.'], [11250, 'You divided the wrong way around. The image is smaller than the thread.'], [.8, 'Check the units once more: 0.300 mm is 300 \u00b5m.'], [-8, 'The size is right. In the book, a minus sign says that the image is upside down. Type it without the sign here.']], hint: 'The image is as many times smaller as 2.00 cm is smaller than 75.0 cm.', steps: ['*h*_{i} = 0.300 mm \u00d7 2.00 cm \u00f7 75.0 cm = 0.00800 mm', 'That is 8.00 \u00b5m, about as wide as four of the smallest light sensors in your eye.'] } },

      { t: 'tell', ask: 'A friend says: \u201cMy eye works like a camera. When I look at something near, the lens moves forward.\u201d What is right about that, and what is wrong?', model: 'An eye does make an image like a camera: a lens brings the light together on a layer of sensors, small and upside down. But the lens in the eye does not move forward. The distance to the retina stays the same, about 2 cm. To see near things, a muscle lets the lens become rounder, so the eye bends light more. When you look far away, the muscle is relaxed.', points: ['Right: a lens makes an image on a layer of light sensors.', 'Wrong: the lens stays in its place. It becomes rounder.', 'Near things need more power than far things.'] }
    ]
  });
})();
