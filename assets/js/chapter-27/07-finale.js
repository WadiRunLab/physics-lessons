/* The finale. Three hairs measured with a laser and a ruler, a foil measured with stripes of light, and three steel blocks. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c27, TAU = D.TAU, PI = Math.PI, RED = 650, WALL = 2, YELLOW = 589;

  /* ---------- three hairs ---------- thickness in mm. Every student gets other ones */
  U.hairs = () => { const w = L.work ? L.work() : null, r = L.dice('hairs|' + ((w || {}).seed || 1)); return r.mix([r.step(41, 58, 1), r.step(62, 80, 1), r.step(85, 108, 1)]).map(q => q / 1000); };
  const INK = [['#c9a15a', '#f3dca4'], ['#5a3a22', '#a87850'], ['#1f1a1a', '#6d625e']], dark = d => RED * 1e-6 * WALL * 1000 / d; /* first dark place in mm */

  /* a micrometer with its display. open = 0 to 1 */
  const micrometer = (g, x, y, k, open, text, ink) => {
    g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.beginPath(); g.moveTo(8, 6); g.bezierCurveTo(4, 52, 64, 52, 60, 6); g.strokeStyle = '#1d3f73'; g.lineWidth = 13; g.stroke(); g.strokeStyle = '#3f78c4'; g.lineWidth = 8; g.stroke(); g.lineCap = 'butt'; D.box(g, 3, -1, 16, 9, 1.5, D.fade(g, 0, -1, 0, 8, ['#f0f3fb', '#9aa2ba', '#5a6078'])); const s = 21 + 13 * open; D.box(g, s, -1, 62 - s, 9, 1.5, D.fade(g, 0, -1, 0, 8, ['#f0f3fb', '#9aa2ba', '#5a6078']));
    if (ink) { g.beginPath(); g.moveTo(20, -20); g.quadraticCurveTo(18.6, 2, 20.4, 24); g.strokeStyle = ink; g.lineWidth = 1.8; g.stroke(); } D.box(g, 62, -5, 24, 17, 2, D.fade(g, 0, -5, 0, 12, ['#d5daea', '#7d84a0', '#3a3f56'])); for (let i = 0; i < 5; i++) D.line(g, 66 + i * 4, -5, 66 + i * 4, 12, 'rgba(20,24,40,.5)', 1); D.box(g, 86, -2, 12, 11, 2, '#8b90a8'); D.lcd(g, 34, 44, text, { s: 13.5, w: 74 }); g.restore();
  };

  L.sims.hair = lab => {
    const H = U.hairs(), v = lab.v, M = lab.memo, draw = [U.wall(), U.sheet()], hold = U.keep(); let shut = 0, off = null; const i = () => +v.who - 1, d = () => H[i()], id = () => 'h' + v.who, ok = () => !!(M.found || {})[v.who], plan = (w, h) => U.bench(w, h, 2.25);
    /* Beside the middle, a hair sends out the same light as a slit of its width. In the middle is the rest of the laser beam, about 3 mm wide. */
    const spread = (m, z) => U.one(m / Math.hypot(m, z * 1000), d(), RED * 1e-6), /* the same in the fog: stripes finer than the points of the picture fade into their mean */ soft = (m, z, wide) => { const y = dark(d()) * z / WALL, f = U.lim((y / wide - 2) / 2, 0, 1), q = PI * m / y; return f === 1 || Math.abs(m) < y ? spread(m, z) : f * spread(m, z) + (1 - f) * .5 / (q * q); }, light = (m, z) => .8 * spread(m, z) + 3.2 * Math.exp(-((m / 1.3) ** 2));
    const check = () => {
      const w = v.d, t = d(), y = v.m, y1 = dark(t), near = x => Math.abs(w - x) <= .03 * x, own = y > .5 ? dark(y) : null; if (!w) { lab.note('Put the mark on a dark place, work out the thickness of the hair, and type it in.', 'no'); return; }
      if (Math.abs(w - t) <= Math.max(.0031, .045 * t)) { (M.found = M.found || {})[v.who] = w; lab.save(); lab.note('The micrometer closes and shows ' + L.fix(t, 3) + ' mm. You found ' + L.fix(w, 3) + ' mm.', 'ok'); lab.hit(id()); return; }
      const ratio = Math.log10(w / t), pow = Math.abs(ratio - Math.round(ratio)) < .02 && Math.round(ratio); lab.note(pow ? 'The digits are right, but the size is off by a factor of ' + L.fix(Math.pow(10, Math.abs(pow)), 0) + '. Write all lengths in millimeters: 0.000650 mm and 2,000 mm.' : near(t / 2) && Math.abs(y - 2 * y1) < 1.2 ? 'Your mark is on the second dark place, and that is twice as far out. Take the first one, or divide the distance by 2.' : near(t / 2) ? 'You used the distance between the two dark places. The rule counts from the middle to one of them.' : near(2 * t) ? 'This is twice as thick as the hair. The rule counts the whole distance from the middle to the dark place.' : own && near(own) ? 'Your calculation fits your mark. But the mark is not on the first dark place.' : 'That does not fit. *D* = *\u03bbL*/*y*_{1}: multiply 0.000650 mm by 2,000 mm, and divide by the distance of the first dark place.', 'no');
    };
    return {
      controls: [
        { k: 'who', type: 'pick', name: 'In the laser beam', def: '1', options: [['1', 'Hair 1'], ['2', 'Hair 2'], ['3', 'Hair 3']] },
        { k: 'm', name: 'Your mark', min: 0, max: 50, step: .1, jump: .1, def: 6, unit: 'mm', dec: 1 },
        { k: 'd', name: 'Thickness of the hair', min: 0, max: .3, step: .001, def: 0, unit: 'mm', dec: 3, typed: true },
        { k: 'go', type: 'button', name: 'Compare with the micrometer', main: true, press: check }],
      start() { if ((M.found || {})[v.who]) lab.set('d', M.found[v.who]); }, change(k, hand) { if (k === 'who') { shut = 0; if (hand) lab.set('d', (M.found || {})[v.who] || 0); } lab.note(''); }, /* a hair that is already measured keeps its result */
      tasks: [1, 2, 3].map(n => ({ id: 'h' + n, ask: ['Hair 1: put the mark on the first dark place beside the middle and read its distance. Work out how thick the hair is, type it in, and compare.', 'Now measure hair 2 in the same way. Is it thicker or thinner? You can see it before you calculate.', 'And how thick is hair 3?'][n - 1], hint: ['*D* = *\u03bbL*/*y*_{1}, with *\u03bb* = 0.000650 mm and *L* = 2,000 mm. The top of the fraction is 1.30 for every hair.', 'A thinner hair spreads the light more.', 'Is the second dark place on the wall, too? Then measure that one and divide its distance by 2. A small error of your mark counts only half then.'][n - 1],
        say: () => { const f = (M.found || {})[n]; return 'Hair ' + n + ' is ' + L.fix(H[n - 1], 3) + ' mm thick' + (f ? ', and you found ' + L.fix(f, 3) + ' mm' : '') + '. ' + ['You measured it with a ruler that stands 2 m away from it.', H[1] < H[0] ? 'It is thinner than hair 1, so its dark places are farther out.' : 'It is thicker than hair 1, so its dark places are closer to the middle.', 'The three hairs differ by only a few hundredths of a millimeter, and the light shows it at once.'][n - 1]; } })),
      height: w => w < 600 ? 330 : 390,
      describe: () => 'A red laser shines on hair ' + v.who + ' and onto a wall 2 meters behind it. In the middle of the wall is the bright spot of the laser. On both sides there are dark places. Your mark is ' + L.fix(v.m, 1) + ' millimeters from the middle.' + (ok() ? ' The micrometer shows ' + L.fix(d(), 3) + ' millimeters.' : ''),
      tick(dt) { const to = ok() ? 1 : 0; if (shut === to) return false; shut = L.calm() ? to : U.lim(shut + Math.sign(to - shut) * dt * 1.6, 0, 1); return shut !== to; },
      where: m => { const p = plan(lab.view.w, lab.view.h); return [p.X(m), p.ty + 13]; },
      grab(x, y, w, h, r) { const p = plan(w, h); return Math.abs(x - p.X(v.m)) < 8 + r && y < p.ty + 24 + r * .5 ? 'mark' : null; },
      drag(q, x, y, w, h) { const p = plan(w, h), m = (x - p.cx) / p.k; if (off === null) off = m - v.m; const n = U.lim(Math.round((m - off) * 10) / 10, 0, 50); if (n !== v.m) lab.set('m', n, true); }, drop() { off = null; },
      draw(g, w, h) {
        const p = plan(w, h), { sm } = p, ink = U.ink(RED), I = INK[i()]; U.onBench(g, p, { nm: RED, z: WALL, row: m => light(m, WALL), curve: m => spread(m, WALL), fog: (m, z, cell, wide) => Math.min(3, .8 * soft(m, z, wide) * WALL / z) + 3 * Math.exp(-((m / 1.3) ** 2)), key: v.who, draw, hold, mark: v.m, tag: L.fix(v.m, 1) + ' mm', beam: 1.6 });
        const yp = p.Z(WALL), r = sm ? 34 : 54; [-1, 1].forEach(s => D.box(g, p.cx + (s < 0 ? -r - 12 : r), yp - 5, 12, 10, 2, D.fade(g, 0, yp - 5, 0, yp + 5, ['#d5d9ea', '#6a708a']))); D.dot(g, p.cx, yp, sm ? 2.6 : 3.2, I[0]); D.ring(g, p.cx, yp, sm ? 2.6 : 3.2, I[1], 1.2);
        /* the hair, magnified, in the round beam */
        const low = !sm && h < 330, bh = sm ? 80 : Math.min(104, h - p.ty - 40), bw = sm ? 82 : bh + 14, bx = w - bw - (sm ? 6 : 12), by = h - bh - (sm ? 6 : 8), cx = bx + bw / 2, cy = by + bh / 2, k = (sm ? 150 : 200) * d(); D.box(g, bx, by, bw, bh, 6, '#05060b', '#59607c', 1.2); g.save(); g.beginPath(); g.rect(bx + 1, by + 1, bw - 2, bh - 2); g.clip(); U.halo(g, cx, cy, bh * .9, ink, .95); U.halo(g, cx, cy, bh * .5, [255, 190, 180], .8); const path = () => { g.beginPath(); g.moveTo(cx - 5, by - 4); g.bezierCurveTo(cx + 5, by + bh * .3, cx - 5, by + bh * .7, cx + 4, by + bh + 4); }; path(); g.strokeStyle = I[0]; g.lineWidth = k; g.stroke(); path(); g.strokeStyle = I[1]; g.globalAlpha = .55; g.lineWidth = k * .28; g.stroke(); g.globalAlpha = 1; g.restore(); D.text(g, 'hair ' + v.who + ', magnified', low ? bx - 8 : bx + bw, low ? by + bh - 12 : by - 10, { a: 'right', s: 12.5, b: 600, c: '#dfe3ee', halo: '#000', max: sm ? 112 : 200 });
        if (sm) micrometer(g, 26, h - 62, .82, 1 - shut, ok() && shut > .95 ? L.fix(d(), 3) : '-.---', I[0]); else { micrometer(g, low ? 98 : 66, h - 82, 1.12, 1 - shut, ok() && shut > .95 ? L.fix(d(), 3) + ' mm' : '-.--- mm', I[0]); D.text(g, 'red laser, 650 nm', p.cx - 22, h - 12, { a: 'right', s: 12.5, c: '#dfe3ee' }); }
      }
    };
  };

  /* ---------- a wedge of air ---------- thickness of the gap in nm. Light bounces off the glass above the gap (not turned) and off what is below it (turned). So it is dark where the gap is 0, half a wave, a whole wave ... */
  U.wedge = () => { const w = L.work ? L.work() : null, r = L.dice('wedge|' + ((w || {}).seed || 1)), n = r.step(14, 28, 1); return { n, t: n * YELLOW / 2, flat: r.pick(['A', 'B', 'C']), kinds: r.mix(['bow', 'hill']) }; };
  L.sims.wedge = lab => {
    const Q = U.wedge(), v = lab.v, M = lab.memo, paint = U.sheet(), foil = () => v.what === 'foil', kind = () => foil() ? 'foil' : v.what === Q.flat ? 'flat' : Q.kinds[['A', 'B', 'C'].filter(q => q !== Q.flat).indexOf(v.what)];
    /* u, w from 0 to 1 across the glass */
    const gap = (u, w) => foil() ? Q.t * u : 300 + 2650 * u + (kind() === 'bow' ? 1500 * (w - .5) ** 2 * 4 : kind() === 'hill' ? -1250 * Math.exp(-(((u - .52) / .2) ** 2) - (((w - .5) / .3) ** 2)) + 1250 : 0);
    const check = () => {
      if (!foil()) { lab.note('Choose the foil for this. For the blocks there is the other button.', 'no'); return; } if (!v.n) { lab.note('Count the dark stripes first, and type the number.', 'no'); return; } if (Math.abs(v.n - Q.n) > 1) { lab.note(Math.abs(v.n - 2 * Q.n) <= 2 ? 'You counted the bright stripes, too. Count only the dark ones.' : 'Count once more. The dark edge on the left is number 0, and the last dark stripe is right at the foil.', 'no'); return; }
      if (!M.t.count) { M.n = v.n; lab.hit('count'); if (!v.t) { lab.note('Right: ' + Q.n + ' dark stripes. Now work out the thickness.', 'ok'); return; } } if (!v.t) { lab.note('Now work out the thickness of the foil and type it in.', 'no'); return; }
      const w = v.t, near = x => Math.abs(w - x) <= .03 * x; if (near(Q.t) || near(v.n * YELLOW / 2)) { M.foil = w; lab.save(); lab.note('Right. The foil is ' + L.fix(Math.round(Q.t / 10) * 10, 0) + ' nm thick, or ' + L.fix(Q.t / 1e6, 4) + ' mm.', 'ok'); lab.hit('thick'); return; }
      lab.note(near(v.n * YELLOW) ? 'You took a whole wave for each stripe. The light goes through the gap twice, so half a wave more air is enough.' : near(v.n * YELLOW / 4) ? 'You took a quarter of a wave. From one dark stripe to the next, the gap grows by half a wave.' : near(Q.t / 1000) ? 'That is in thousandths of a millimeter. The question asks for nanometers: multiply by 1,000.' : near(YELLOW / 2) ? 'That is one step. How many steps are there from the edge to the foil?' : 'Multiply the number of stripes by half a wave: 589 nm \u00f7 2 = 294.5 nm.', 'no');
    };
    const flat = () => { if (foil()) { lab.note('Choose one of the three steel blocks first.', 'no'); return; } if (kind() === 'flat') { M.flat = v.what; lab.save(); lab.note('Right. Block ' + v.what + ' is flat.', 'ok'); lab.hit('flat'); } else lab.note(kind() === 'bow' ? 'These stripes are bent. So the gap is not the same in the middle and at the edges: this block is worn.' : 'The stripes make a loop around one place. There is a bump on this block.', 'no'); };
    return {
      controls: [
        { k: 'what', type: 'pick', name: 'Under the glass plate', def: 'foil', options: [['foil', 'Foil'], ['A', 'Block A'], ['B', 'Block B'], ['C', 'Block C']] },
        { k: 'n', name: 'Dark stripes up to the foil', min: 0, max: 60, step: 1, def: 0, unit: '', dec: 0, typed: true },
        { k: 't', name: 'Thickness of the foil', min: 0, max: 20000, step: 10, jump: 10, def: 0, unit: 'nm', dec: 0, typed: true },
        { k: 'go', type: 'button', name: 'Check', main: true, press: check }, { k: 'flat', type: 'button', name: 'This block is flat', press: flat }],
      start() { if (M.n) lab.set('n', M.n); if (M.foil) lab.set('t', M.foil); ['n', 't', 'go'].forEach(k => lab.enable(k, foil())); lab.enable('flat', !foil()); }, change(k) { if (k === 'what' && lab.ctl.go) { ['n', 't', 'go'].forEach(q => lab.enable(q, foil())); lab.enable('flat', !foil()); } lab.note(''); },
      tasks: [
        { id: 'count', ask: 'How many dark stripes are there from the left edge to the foil? The dark edge itself is number 0. Type the number and press \u201cCheck\u201d.', hint: 'Count in groups of five. One more or less does not matter.', say: () => 'There are ' + Q.n + ' dark stripes. From each one to the next, the gap has grown by the same small step.' },
        { id: 'thick', ask: 'From one dark stripe to the next, the gap grows by half a wave: 589 nm \u00f7 2 = 294.5 nm. How thick is the foil, in nanometers?', hint: 'So many stripes, so many steps of half a wave.', say: () => 'It is about ' + L.fix(Math.round(Q.t / 100) * 100, 0) + ' nm thick. That is ' + L.fix(Q.t / 1e6, 4) + ' mm, far less than the thickness of a hair.' },
        { id: 'flat', ask: 'A machine shop tests three steel blocks with the same glass plate. Only one of them is really flat. Which one?', hint: 'What do the stripes look like if the gap grows evenly?', say: () => 'Block ' + Q.flat + ' is flat: its stripes are straight and even. Where a stripe bends over as far as its neighbor, the steel is off by only 295 nm.' }],
      height: w => w < 600 ? 320 : 360,
      describe: () => foil() ? 'Two glass plates, seen from above in yellow light. They touch on the left, and a thin foil holds them apart on the right. Between them you see ' + Q.n + ' dark stripes side by side.' : 'A glass plate on steel block ' + v.what + ', seen from above in yellow light. ' + { flat: 'The stripes are straight and evenly spaced.', bow: 'The stripes are bent like bows.', hill: 'The stripes run around a place in the middle.' }[kind()],
      draw(g, w, h) {
        const sm = w < 600, x0 = sm ? 14 : 44, x1 = w - (sm ? 40 : 84), y0 = sm ? 26 : 32, th = sm ? 9 : 12, yb = h - (foil() ? (sm ? 34 : 40) : sm ? 44 : 54), H = Math.round(foil() ? h * (sm ? .44 : h < 320 ? .42 : .47) : Math.min(h * .66, yb - y0 - th - 18)), up = Math.min(sm ? 44 : 62, yb - y0 - H - th - 14), W = x1 - x0, c = U.pure(YELLOW); D.text(g, foil() ? (sm ? 'from above, in yellow light' : 'two glass plates from above, in yellow light of 589 nm') : (sm ? 'block ' + v.what + ' under the glass plate' : 'the glass plate on block ' + v.what + ', from above, in yellow light of 589 nm'), x0, sm ? 13 : 16, { s: 13, b: 600, c: '#dfe3ee' });
        paint(g, x0, y0, W, H, v.what, (x, y, o) => { const t = gap(x / W, y / H), k = Math.sin(TAU * t / YELLOW) ** 2 * .82 + .004, e = .9 + .1 * Math.sin(PI * y / H); o[0] = c[0] * k * e; o[1] = c[1] * k * e; o[2] = c[2] * k * e; }, sm ? 1.7 : 1.4); D.box(g, x0, y0, W, H, 0, null, 'rgba(215,232,255,.75)', 1.6); if (foil()) { D.box(g, x1 - 1, y0 - 4, sm ? 12 : 18, H + 8, 1.5, D.fade(g, x1, 0, x1 + 18, 0, ['#eef1f8', '#9fa6bd', '#dfe3ee']), '#6d7596', 1); D.text(g, 'foil', x1 + (sm ? 16 : 24), y0 + H / 2, { s: 13, b: 650, c: '#fff' }); D.text(g, '0', x0 + 2, y0 + H + 12, { a: 'center', s: 12.5, b: 700, c: D.c.gold }); }
        /* the same from the side, with the gap drawn far too large */
        const pl = (a, b, y, f) => { g.beginPath(); g.moveTo(a, y - f(0)); g.lineTo(b, y - f(1)); g.lineTo(b, y - f(1) - th); g.lineTo(a, y - f(0) - th); g.closePath(); g.fillStyle = 'rgba(150,200,240,.4)'; g.fill(); g.strokeStyle = 'rgba(215,235,255,.85)'; g.lineWidth = 1.2; g.stroke(); };
        if (foil()) { D.box(g, x0, yb, W + (sm ? 12 : 18), th, 1, 'rgba(150,200,240,.4)', 'rgba(215,235,255,.85)', 1.2); for (let i = 1; i <= Q.n; i++) { const u = i / Q.n, X = x0 + W * u; D.line(g, X, yb, X, yb - up * u, 'rgba(255,214,110,.55)', 1); } D.box(g, x1 - 1, yb - up, sm ? 12 : 18, up, 1, D.fade(g, x1, 0, x1 + 18, 0, ['#eef1f8', '#9fa6bd', '#dfe3ee'])); pl(x0, x1 + (sm ? 12 : 18), yb, u => up * u * (W + (sm ? 12 : 18)) / W); D.text(g, sm ? 'from the side, not to scale' : 'the same from the side (not to scale): each line stands for one more half wave of air', x0, yb + th + (sm ? 13 : 15), { s: 12.5, c: '#a9acc2' }); }
        else { D.box(g, x0, yb - 2, W, th + 10, 1.5, D.fade(g, 0, yb - 2, 0, yb + th + 8, ['#dfe3ee', '#8b90a8', '#5a6078']), '#aab0c8', 1); pl(x0, x1, yb - 2, u => 1 + 4 * u); D.text(g, sm ? 'from the side they all look flat' : 'Seen from the side, all three blocks look flat. The faults are less than 0.002 mm high.', x0, yb + th + (sm ? 20 : 23), { s: 12.5, c: '#a9acc2' }); }
      }
    };
  };

  L.stop({
    id: 'finale', title: 'How thick is a hair?', why: 'You have a laser, a wall and a ruler. That is enough to measure things that no ruler can measure.', min: 35, last: true,
    gist: 'Light is a wave. Where two waves arrive in step, it is bright, and where they are half a wave apart, it is dark. With such stripes you can measure what is far too small for a ruler.',
    blocks: [
      { t: 'lab', sim: 'hair', title: 'Three hairs from three people', nav: 'The hairs', intro: 'A hair hangs in the beam of a red laser, *\u03bb* = 650 nm. The wall is *L* = 2.00 m behind it. A hair makes the same dark places as a slit of the same width. Measure on the wall, calculate on paper, and type your result. Then a micrometer, a tool that measures tiny thicknesses between two jaws, shows the true value. Your hairs are your own: other students have others.' },

      { t: 'text', title: 'Why a hair works like a slit', body: [
        '<p>Take a laser beam without anything in it. It makes one spot on the wall, and beside this spot it is dark.</p><p>Now cut this free beam into two parts: the light that goes through a slit, and the light that goes past a hair of the same width. Together they are the free beam. So beside the spot they have to cancel. That is only possible if both make the same stripes there, one just half a wave behind the other.</p>',
        '<div class="eq">*D* = ' + L.frac('*\u03bbL*', '*y*_{1}') + ' <small>*D* is the width of the slit or of the hair, *y*_{1} the distance from the middle to the first dark place.</small></div>',
        '<p>Factories use this all day. A laser watches a wire or a glass fiber while it is made. If the dark places move, the machine corrects the thickness at once.</p><p>With a real laser, the rule from stop 2 holds here, too: never look into the beam or into its reflection from a shiny surface.</p>'] },

      { t: 'lab', sim: 'wedge', title: 'Thinner than a hair', nav: 'The foil', intro: 'Two flat glass plates touch at one edge. A thin foil holds them apart at the other one, so there is a thin wedge of air between them. Light bounces off both sides of this wedge, as in a soap film. One of the two waves is turned, so the edge is dark.' },

      { t: 'order', title: 'Put the story together', ask: 'How can a laser tell how thick a hair is? Tap the sentences in the right order. Each one follows from the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is this chapter in five sentences.', items: [
        ['Light is a wave, with crests and troughs.', 'stop 1'],
        ['So it spreads when it goes past something very narrow.', 'stops 1 and 4'],
        ['The spreading waves reach a place on the wall after paths of different length.', 'stops 2 and 3'],
        ['Where they arrive half a wave apart, they cancel, and this place is dark.', 'stops 2 and 5'],
        ['From the distance of this dark place you get the thickness of the hair.', 'stop 4']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['around', 'slits', 'grating', 'narrow', 'soap', 'polar']) },

      { t: 'tell', ask: 'Your grandmother asks: \u201cHow do you know that light is a wave? I have never seen a wave in it.\u201d Answer her with two experiments from this chapter.', model: 'You can\u2019t see the waves themselves, because they are far too short. But you can see what only waves can do. When laser light goes through two narrow slits, dark stripes appear on the wall. Light from both slits arrives there, and still it is dark, because crest meets trough. A stream of little balls could never do that. The same happens in a soap bubble. Light bounces off the front and the back of its skin, and for some colors the two waves cancel. The colors that are left make the bubble shine.', points: ['Light plus light can be dark, because crest can meet trough.', 'One experiment with slits, a grating or a hair.', 'One experiment with a thin film or with polarizing sheets.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
