/* The finale: which elements are in two stars, how fast a galaxy flies away, and a sign with four colors; looking back. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c30, F = L.frac, lim = U.lim, HC = U.HC, C = 300000; /* speed of light in km/s */

  /* ---------- five elements and their strongest lines ---------- wavelength in nm, strength. The two yellow lines of sodium, 589.0 and 589.6 nm, are drawn as one. */
  const LINE = {
    H: [[656.3, 1], [486.1, .9], [434, .75], [410.2, .65]],
    He: [[587.6, 1], [667.8, .75], [501.6, .65], [492.2, .5], [471.3, .4], [447.1, .75]],
    Na: [[589.3, 1]],
    Ca: [[393.4, 1], [396.8, .95], [422.7, .8]],
    Fe: [[527, 1], [532.8, .65], [537.1, .5], [495.8, .6], [438.4, .85], [430.8, .75]]
  }, NAME = { H: 'hydrogen', He: 'helium', Na: 'sodium', Ca: 'calcium', Fe: 'iron' }, EL = Object.keys(LINE);
  /* Which lines a star shows depends on how hot its surface is. These four are typical: hydrogen alone at 10,000 K, hydrogen and helium only in very hot stars, sodium, calcium and iron only in cooler ones. Below 4,000 K the lines of hydrogen fade away. */
  const STAR = {
    Y: { T: 5800, el: { H: .62, Na: .9, Ca: .98, Fe: .7 }, c: [255, 226, 150], say: 'Hydrogen, sodium, calcium and iron leave their lines. This star is very much like our Sun. There is helium in it, too. But at 5,800 K hardly any helium atom gets its electrons lifted, so helium leaves no dark lines.' },
    O: { T: 3900, el: { Na: .98, Ca: .98, Fe: .85 }, c: [255, 166, 96], say: 'Sodium, calcium and iron leave their lines. This is a cool, orange star at 3,900 K. Most of it is hydrogen all the same. But the visible lines of hydrogen begin on level 2, and here it is too cool to lift electrons up there.' },
    W: { T: 9700, el: { H: .98 }, c: [226, 234, 255], say: 'Only hydrogen leaves its lines. This is a white star at about 9,700 K. At this temperature the lines of hydrogen are at their strongest, and the other elements hardly show.' },
    B: { T: 20000, el: { H: .72, He: .8 }, c: [160, 190, 255], say: 'Hydrogen and helium leave their lines. This is a blue-white star at about 20,000 K. Only such a hot surface lifts the electrons of helium. Sodium, calcium and iron have lost so many electrons there that their usual lines are gone.' }
  }, GAL = { T: 4600, el: { Na: .9, Ca: .98, Fe: .75 } };
  /* for the report: M is the saved work of the first experiment */
  U.starText = M => { const t = M.t || {}, list = k => Object.keys(STAR[k].el).map(e => NAME[e]), and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1], o = []; [['a', 'Star A'], ['b', 'Star B']].forEach(([k, n]) => { if (t[k]) o.push(n + ', with about ' + L.fix(STAR[M[k]].T, 0) + ' K at its surface, shows the dark lines of <b>' + and(list(M[k])) + '</b>.'); }); if (t.g) o.push('The lines of my galaxy are shifted by ' + L.fix(100 * M.z, 1) + '%, so it flies away from us at about <b>' + L.fix(Math.round(M.z * C / 100) * 100, 0) + ' km/s</b>.'); return o.join(' '); };
  /* how bright a glowing body with this temperature is at each wavelength, the brightest visible color counts as 1 */
  const planck = T => { const f = nm => 1 / (nm / 500) ** 5 / (Math.exp(1.4388e7 / nm / T) - 1), m = Math.max(...Array.from({ length: 38 }, (_, i) => f(380 + 10 * i))); return nm => .25 + .75 * f(nm) / m; };

  L.sims.star = lab => {
    const M = lab.memo, keep = U.keep(), pick = l => l[Math.floor(lab.rnd() * l.length)]; if (!M.a) { M.a = pick(['Y', 'O']); M.b = pick(['W', 'B']); M.z = +(.03 + .002 * Math.floor(lab.rnd() * 11)).toFixed(3); } let shift = 0, want = 0, G = null;
    const gal = () => lab.v.at === 'g', S = () => gal() ? GAL : STAR[lab.v.at === 'a' ? M.a : M.b], real = () => Object.keys(S().el), mine = () => EL.filter(e => lab.v.e[e]), dark = () => real().flatMap(e => LINE[e].map(([nm, k]) => [nm * (1 + (gal() ? M.z : 0)), S().el[e] * (.55 + .45 * k)])), speed = () => M.z * C;
    const tools = () => { lab.enable('v', gal()); lab.enable('go2', gal()); lab.enable('go', !gal()); };
    const test = () => {
      const a = real(), b = mine(), extra = b.find(e => !a.includes(e)), miss = a.find(e => !b.includes(e)); if (!b.length) return lab.note('First choose the elements whose lines fit. Thin lines will show you where they hit.', 'no');
      if (extra) { const off = LINE[extra].slice().sort((p, q) => q[1] - p[1]).find(q => !dark().some(d => Math.abs(d[0] - q[0]) < 5)); return lab.note('Not quite. ' + U.cap(NAME[extra]) + (off ? ' would leave a dark line at ' + L.fix(off[0], 0) + ' nm, and there is none.' : ' has its line at ' + L.fix(LINE[extra][0][0], 1) + ' nm, and there is none at exactly this place. The dark line in the yellow is only close to it. Put the mark on it and compare.'), 'no'); }
      if (miss) { const l = LINE[miss].slice().sort((p, q) => q[1] - p[1]).find(q => !b.some(e => LINE[e].some(d => Math.abs(d[0] - q[0]) < 3))) || LINE[miss][0]; return lab.note('Right so far, but not complete. What makes the dark line at ' + L.fix(l[0], 0) + ' nm?', 'no'); }
      lab.note('Every dark line is explained.', 'ok'); lab.hit(lab.v.at);
    };
    const move = () => {
      const v = lab.v.v, w = speed(), near = (q, d) => Math.abs(v - q) <= (d || .03) * q; if (!(v > 0)) return lab.note('Measure the sodium line with the mark, work out the speed and type it in.', 'no'); const d = 589.3 * M.z;
      if (v < 60000) want = v / C; if (near(w, .075)) { want = M.z; lab.note('Sodium and calcium fit now. Try iron, too.', 'ok'); return lab.hit('g'); }
      lab.note(near(d, .08) ? 'That is the shift in nanometers. Divide it by 589.3 nm, then multiply by 300,000 km/s.' : near(C * (1 + M.z), .02) ? 'You divided the whole new wavelength by the old one. Take only the shift: how much longer has the wave become?' : near(C / M.z, .08) ? 'You divided the wrong way around. The shift is on top, 589.3 nm is below.' : near(d * C, .08) ? 'You still have to divide by 589.3 nm.' : v > 60000 ? 'That is much too fast. Take the shift, divide it by 589.3 nm, and multiply by 300,000 km/s.' : 'I have moved the strips for your speed. They do not fit yet: they went ' + (v > w ? 'too far' : 'not far enough') + '. Measure the dark line in the orange once more.', 'no');
    };
    return {
      controls: [
        { k: 'at', type: 'pick', name: 'Point the telescope at', def: 'a', options: [['a', 'Star A'], ['b', 'Star B'], ['g', 'A galaxy']] },
        { k: 'e', type: 'many', name: 'These elements fit (choose one or more)', def: {}, options: EL.map(e => [e, U.cap(NAME[e])]) },
        { k: 'm', name: 'Mark', min: 385, max: 745, step: .5, jump: .5, def: 550, unit: 'nm', dec: 1 },
        { k: 'v', name: 'Speed of the galaxy', min: 0, max: 400000, step: 100, jump: 100, def: 0, unit: 'km/s', dec: 0, typed: true },
        { k: 'go', type: 'button', name: 'That\u2019s what is in it', main: true, press: test }, { k: 'go2', type: 'button', name: 'Check my speed', press: move }],
      start: tools,
      change(k, hand) { if (k === 'at') { tools(); want = shift = 0; lab.set('e', gal() ? { Na: 1, Ca: 1 } : {}); if (gal() && M.t.g) want = shift = M.z; if (hand) lab.note(gal() ? 'The strips of sodium and calcium are chosen already. Neither of them fits.' : ''); } else if (k === 'e' && hand) lab.note(''); },
      meters: [{ name: 'Mark', val: () => L.fix(lab.v.m, 1) + '\u00a0nm' }, { name: 'Dark lines', val: () => String(dark().length) }, { name: 'Strips moved for', val: () => want ? L.fix(Math.round(want * C / 100) * 100, 0) + '\u00a0km/s' : 'no speed' }],
      tasks: [
        { id: 'a', ask: 'Star A: which of the five elements leave their dark lines in its light?', hint: 'Compare each strip with the light of the star. An element counts only if every one of its lines meets a dark line.', say: () => STAR[M.a].say },
        { id: 'b', ask: 'Star B is much hotter. Which elements show themselves here?', say: () => STAR[M.b].say },
        { id: 'g', ask: 'Now a whole galaxy. It flies away from us, and that moves all of its lines toward red. The dark line in the orange comes from sodium: in a lamp it is at 589.3 nm. Measure where it is here. How fast is the galaxy? Speed = shift \u00f7 589.3 nm \u00d7 300,000 km/s. Type it in and check it.', hint: 'Put the mark on the dark line in the orange. Subtract 589.3 nm. That is the shift.', say: () => 'The galaxy flies away at about ' + L.fix(Math.round(speed() / 100) * 100, 0) + ' km/s. With this speed the lines of sodium, calcium and iron all fit. Their pattern is the same as in a lamp on Earth, so the atoms out there are just like ours.' }],
      height: w => w < 600 ? 390 : 390,
      describe: () => 'The light of ' + (gal() ? 'a galaxy' : 'star ' + lab.v.at.toUpperCase()) + ' with dark lines at ' + dark().map(q => Math.round(q[0])).sort((p, q) => p - q).join(', ') + ' nanometers. Below are strips with the bright lines of hydrogen, helium, sodium, calcium and iron. ' + (mine().length ? 'Chosen: ' + mine().map(e => NAME[e]).join(', ') + '.' : 'Nothing is chosen.') + ' The mark stands at ' + L.fix(lab.v.m, 1) + ' nanometers.',
      tick(dt) { if (Math.abs(want - shift) < 1e-5) { shift = want; return false; } shift += (want - shift) * Math.min(1, dt * 5); if (Math.abs(want - shift) < 2e-4) shift = want; return true; },
      grab: (x, y, w, h, r) => G && y > G.y - 24 && y < G.end + 6 && Math.abs(x - G.X(lab.v.m)) < 9 + r ? 'm' : null, drag: (q, x) => lab.set('m', lim(Math.round((380 + 370 * (x - G.x) / G.w) * 2) / 2, 385, 745), true),
      draw(g, w, h) {
        const sm = w < 600, x = sm ? 32 : 92, W = w - x - (sm ? 10 : 22), top = sm ? 62 : 92, sh = sm ? Math.min(74, h * .16) : 56, gap = sm ? 6 : 8, y2 = top + sh + (sm ? 12 : 16), rh = Math.min(sm ? 36 : 26, (h - y2 - (sm ? 30 : 42)) / 5 - gap), X = nm => x + W * (nm - 380) / 370, end = y2 + 5 * (rh + gap) - gap; G = { X, x, w: W, y: top, end };
        g.fillStyle = D.fade(g, 0, 0, 0, h, ['#060a1c', '#05060d', '#05060d']); g.fillRect(0, 0, w, h); D.stars(g, w, top - 6, sm ? 30 : 70, 'finale30');
        /* what the telescope looks at */
        const s = S(), cx = sm ? 34 : 56, cy = top * .5, R = sm ? 17 : 25; if (gal()) { g.save(); g.translate(cx, cy); g.rotate(-.4); g.scale(1, .42); D.glow(g, 0, 0, R * 2, [255, 214, 160], .9); D.glow(g, 0, 0, R * .9, [255, 240, 210], 1); g.restore(); } else { U.shine(g, cx, cy, R * 2.5, s.c, .75); U.ball(g, cx, cy, R, '#fff', 'rgb(' + s.c.join(',') + ')', 'rgb(' + s.c.map(v => Math.round(v * .66)).join(',') + ')'); }
        D.text(g, gal() ? 'A galaxy' : 'Star ' + lab.v.at.toUpperCase(), cx + R + (sm ? 14 : 20), cy - (sm ? 8 : 11), { s: sm ? 15 : 19, b: 700, c: '#fff' }); D.text(g, gal() ? (sm ? 'flies away' : 'it flies away from us') : lab.memo.t[lab.v.at] ? L.fix(s.T, 0) + ' K' : 'its light:', cx + R + (sm ? 14 : 20), cy + (sm ? 10 : 12), { s: 13 });
        /* a magnifier around the mark */
        const iw = sm ? 128 : 190, ih = top - (sm ? 24 : 34), ix = w - iw - (sm ? 10 : 22), iy = sm ? 4 : 8, span = 14, key = lab.v.at + M.a + M.b + M.z, light = planck(s.T), dk = dark(); g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip(); U.rainbow(g, ix, iy, iw, ih, dk, { from: lab.v.m - span, to: lab.v.m + span, wide: 1.15, light }); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.strokeRect(ix, iy, iw, ih); D.line(g, ix + iw / 2, iy, ix + iw / 2, iy + ih, '#fff', 1.5, [4, 3]); D.text(g, 'magnified', ix - 8, iy + ih / 2, { a: 'right', s: 12.5, halo: '#060a1c' });
        /* the light of the star */
        g.drawImage(keep(key, W, sh, c => U.rainbow(c, 0, 0, W, sh, dk, { wide: 1.25, light })), x, top, W, sh); g.strokeStyle = 'rgba(200,210,240,.5)'; g.lineWidth = 1; g.strokeRect(x - .5, top - .5, W + 1, sh + 1);
        /* five strips with the bright lines of lamps */
        EL.forEach((e, i) => { const y = y2 + i * (rh + gap), on = lab.v.e[e], l = LINE[e].map(([nm, k]) => [nm * (1 + shift), k]); D.strip(g, x, y, W, rh, l, { frame: false }); g.strokeStyle = on ? '#fff' : D.c.line; g.lineWidth = on ? 1.6 : 1; g.strokeRect(x + .5, y + .5, W - 1, rh - 1); D.text(g, sm ? e : NAME[e], x - 8, y + rh / 2, { a: 'right', s: sm ? 14 : 14, b: on ? 750 : 500, c: on ? '#fff' : D.c.soft });
          if (on) l.forEach(([nm]) => { const hit = dk.some(d => Math.abs(d[0] - nm) < 1.4), px = X(nm); if (px > x && px < x + W) { D.line(g, px, top + sh, px, y, hit ? 'rgba(255,255,255,.8)' : 'rgba(255,122,128,.75)', 1.2, hit ? null : [3, 3]); if (!hit) { D.line(g, px - 4, top + sh + 2, px + 4, top + sh + 10, D.c.rose, 2); D.line(g, px + 4, top + sh + 2, px - 4, top + sh + 10, D.c.rose, 2); } } }); });
        [400, 450, 500, 550, 600, 650, 700].forEach(v => { D.line(g, X(v), end + 2, X(v), end + 7, D.c.soft, 1.1); D.text(g, String(v), X(v), end + (sm ? 16 : 17), { a: 'center', s: 12.5 }); }); D.text(g, sm ? 'nm' : 'wavelength (nm)', sm ? w - 12 : x + W / 2, end + (sm ? 16 : 34), { a: sm ? 'right' : 'center', s: 12.5 });
        /* the mark */
        const m = X(lab.v.m); D.line(g, m, top - 6, m, end, '#fff', 1.4, [5, 4]); D.handle(g, m, top - (sm ? 9 : 13), 'x', { r: sm ? 9 : 11 });
      }
    };
  };

  /* ---------- a sign with four letters ---------- gas: energies of its strongest lines in eV, color of the tube */
  const GAS = { ne: ['Neon', [1.94, 2.02], [255, 82, 40]], he: ['Helium', [1.86, 2.11, 2.47, 2.77], [255, 176, 150]], na: ['Sodium', [2.11], [255, 196, 48]], hg: ['Mercury', [2.27, 2.84, 4.88], [116, 146, 255]] }, COAT = { no: ['No coat'], gr: ['Green coat', [96, 255, 130]], wh: ['White coat', [246, 248, 255]] };
  const ORDER = { O: [640, 'ne', 'no'], P: [436, 'hg', 'no'], E: [589, 'na', 'no'], N: [543, 'hg', 'gr'] }, LET = ['O', 'P', 'E', 'N'];
  /* the letters as bent glass tubes, in a box from 0 to 1 */
  const TUBE = { O: [[[.5, 0], [.16, .04], [0, .3], [0, .7], [.16, .96], [.5, 1], [.84, .96], [1, .7], [1, .3], [.84, .04], [.5, 0]]], P: [[[.06, 1], [.06, 0], [.62, 0], [.94, .1], [.94, .44], [.62, .54], [.06, .54]]], E: [[[.94, 0], [.06, 0], [.06, 1], [.94, 1]], [[.06, .5], [.76, .5]]], N: [[[.05, 1], [.05, 0], [.95, 1], [.95, 0]]] };
  const smooth = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; for (let j = 0; j < 6; j++) o.push([a[0] + (b[0] - a[0]) * j / 6, a[1] + (b[1] - a[1]) * j / 6]); } o.push(p[p.length - 1]); return o; };
  const colorOf = q => !q ? null : q[1] !== 'no' && q[0] === 'hg' ? COAT[q[1]][1] : GAS[q[0]][2];

  L.sims.sign = lab => {
    const M = lab.memo; let t = 0, warm = {}; const lit = () => M.lit = M.lit || {}, good = k => { const q = lit()[k]; return q && q[0] === ORDER[k][1] && q[1] === ORDER[k][2]; }, count = () => LET.filter(good).length;
    const go = () => {
      const k = lab.v.k, gas = lab.v.g, coat = lab.v.c, [nm, G0, C0] = ORDER[k], e = HC / nm; lit()[k] = [gas, coat]; warm[k] = 0; lab.save(); if (good(k)) { lab.note('The ' + k + ' shines at ' + nm + ' nm, just as ordered.', 'ok'); lab.hit(k); return; }
      const ask = 'The order says ' + nm + ' nm. How much energy does such a photon have? '; lab.note(k === 'N' ? (gas !== 'hg' && coat === 'gr' ? 'The coat stays dark. It needs photons with at least 3.1 eV, and this gas has none.' : coat === 'wh' ? 'Now it is white. The order says green.' : 'No gas in the drawer has a step of ' + L.fix(e, 2) + ' eV alone. You need the green coat, and a gas whose photons can feed it.') : coat !== 'no' && gas === G0 ? (gas === 'hg' ? 'The coat turns the light of mercury into another color. This letter needs no coat.' : 'The gas is right, but this letter needs no coat.') : k === 'E' && gas === 'he' ? 'Close: helium has a yellow line, too. But it also has red, green and blue ones, so the letter looks pinkish. Which gas gives yellow alone?' : gas === G0 ? 'The gas is right, but this letter needs no coat.' : ask + 'Divide 1,240 by it, and look for this step in the drawer.', 'no');
    };
    return {
      controls: [
        { k: 'k', type: 'pick', name: 'Letter', def: 'O', options: LET.map(k => [k, k]) }, { k: 'g', type: 'pick', name: 'Gas in the tube', def: 'he', options: Object.keys(GAS).map(k => [k, GAS[k][0]]) }, { k: 'c', type: 'pick', name: 'Coat inside the glass', def: 'no', options: Object.keys(COAT).map(k => [k, COAT[k][0]]) },
        { k: 'go', type: 'button', name: 'Switch it on', main: true, press: go }],
      meters: [{ name: 'The order for this letter', val: () => ORDER[lab.v.k][0] + '\u00a0nm' }, { name: 'Letters done', val: () => count() + ' of 4' }],
      tasks: [
        { id: 'O', ask: 'The owner of a caf\u00e9 orders a sign. The O should shine at 640 nm. The drawer only tells the energy steps of the gases. Work out which gas you need.', hint: 'The energy of a photon is 1,240 divided by its wavelength in nm.', say: 'It is neon: 1,240 / 640 = 1.94 eV. This is the red-orange of all real neon signs. The other colors come from other gases or from a coat.' },
        { id: 'P', ask: 'The P should shine at 436 nm.', say: 'It is mercury: 1,240 / 436 = 2.84 eV, a violet blue. Mercury also gives a lot of ultraviolet light with 4.88 eV. The glass keeps it in.' },
        { id: 'E', ask: 'The E should be pure yellow: 589 nm and nothing else.', hint: 'Two gases have this step. Which of them has no other steps?', say: 'It is sodium: 1,240 / 589 = 2.11 eV. It has no other strong line. (Real sodium lamps have to be heated first.)' },
        { id: 'N', ask: 'The N should be green, at 543 nm. No gas in the drawer gives only this. But the green coat does, if each photon that hits it has at least 3.1 eV. Which gas goes with it?', hint: 'Which gas has a step bigger than 3.1 eV?', say: 'It is mercury with the green coat. A photon with 4.88 eV goes in, one with 2.28 eV comes out, and 2.60 eV stays as heat. The sign is ready.' }],
      height: w => w < 600 ? 390 : 380,
      describe: () => 'A sign with the letters O, P, E, N on a brick wall at night. ' + LET.map(k => k + ': ' + (lit()[k] ? GAS[lit()[k][0]][0].toLowerCase() + (lit()[k][1] === 'no' ? '' : ' with a ' + COAT[lit()[k][1]][0].toLowerCase()) : 'dark')).join(', ') + '. The drawer shows the energy steps: neon 1.94 and 2.02, helium 1.86, 2.11, 2.47 and 2.77, sodium 2.11, mercury 2.27, 2.84 and 4.88 electron volts.',
      tick(dt) { t += dt; let go = false; LET.forEach(k => { if (lit()[k] && (warm[k] == null ? 1 : warm[k]) < 1) { warm[k] = Math.min(1, (warm[k] || 0) + dt * 1.8); go = true; } }); return go; },
      draw(g, w, h) {
        const sm = w < 600, dw = sm ? w : 236, sw = sm ? w : w - dw, sh = sm ? h - 166 : h; g.fillStyle = '#0b0c14'; g.fillRect(0, 0, sw, sh);
        /* a brick wall */
        const bh = sm ? 13 : 18, bw = sm ? 32 : 44; for (let r = 0; r * bh < sh; r++) for (let c = -1; c * bw < sw; c++) { const x = c * bw + (r % 2 ? bw / 2 : 0), d = U.dust(r * 31 + c * 7); D.box(g, x + 1, r * bh + 1, bw - 2, bh - 2, 1.5, 'rgb(' + [34 + d * 14, 24 + d * 9, 28 + d * 9].map(Math.round).join(',') + ')'); }
        const mg = sm ? 22 : 40, bx = mg, by = sh * (sm ? .15 : .17), bW = sw - 2 * mg, bH = sh * (sm ? .64 : .56), lw = bW / 4, th = bH * .6, tw = Math.min(lw * .62, th * .72), y0 = by + (bH - th) / 2; LET.forEach((k, i) => { const c = colorOf(lit()[k]), a = warm[k] == null ? 1 : warm[k]; if (c) U.shine(g, bx + lw * (i + .5), by + bH / 2, bH * 1.15, c, .42 * a); }); D.box(g, bx, by, bW, bH, 8, 'rgba(8,9,16,.82)', '#4a5070', 2); [[.04, .1], [.96, .1], [.04, .9], [.96, .9]].forEach(([u, v]) => D.dot(g, bx + bW * u, by + bH * v, 2.4, '#7a83a4'));
        LET.forEach((k, i) => { const x = bx + lw * (i + .5) - tw / 2, c = colorOf(lit()[k]), a = warm[k] == null ? 1 : warm[k], W = sm ? 7 : 11, sel = k === lab.v.k; TUBE[k].forEach(p => { const q = smooth(p).map(([u, v]) => [x + u * tw, y0 + v * th]); D.path(g, q, '#2a2f45', W + 3); D.path(g, q, '#59617e', W); D.path(g, q, '#39405a', W * .62); if (c) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; [[4.4, .1], [2.8, .17], [1.7, .3]].forEach(([m, o]) => D.path(g, q, 'rgba(' + c.join(',') + ',' + o + ')', W * m)); g.globalCompositeOperation = 'source-over'; D.path(g, q, 'rgb(' + c.join(',') + ')', W); D.path(g, q, 'rgb(' + c.map(v => Math.round(v + (255 - v) * .62)).join(',') + ')', W * .4); g.restore(); } }); if (sel) { const cx = bx + lw * (i + .5), yy = by + bH - (sm ? 9 : 14); D.line(g, cx - tw * .5, yy, cx + tw * .5, yy, '#fff', 2.4); } if (good(k)) { const cx = bx + lw * (i + .5), yy = by + (sm ? -1 : 14); D.path(g, [[cx - 5, yy], [cx - 1, yy + 4], [cx + 6, yy - 5]], D.c.mint, 2.6); } });
        const q = ORDER[lab.v.k]; D.text(g, 'order for ' + lab.v.k + ': ' + q[0] + ' nm', sm ? 14 : mg, sh - (sm ? 14 : 26), { s: sm ? 14 : 16, b: 700, c: '#fff', halo: '#0b0c14' });
        /* the drawer: energy steps of the four gases on one scale */
        const px = sm ? 0 : sw, py = sm ? sh : 0, ph = sm ? h - sh : h; g.fillStyle = '#080a12'; g.fillRect(px, py, dw, ph); D.line(g, px, py, sm ? w : px, sm ? py : h, D.c.line, 1); D.text(g, 'the drawer: energy steps in eV', px + 12, py + (sm ? 13 : 20), { s: 13, max: dw - 20 }); const keys = Object.keys(GAS), gw = (dw - 16) / 4, base = py + ph - (sm ? 26 : 34), H = ph - (sm ? 62 : 86), Y = e => base - H * e / 5.1;
        keys.forEach((k, i) => { const [n, es] = GAS[k], x = px + 8 + gw * (i + .5), on = lab.v.g === k; if (on) D.box(g, x - gw / 2 + 2, py + (sm ? 24 : 36), gw - 4, ph - (sm ? 28 : 42), 6, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.35)', 1); D.line(g, x - gw * .34, base, x + gw * .34, base, '#c9cddd', 2); const col = e => HC / e < 380 ? '#a68cff' : 'rgb(' + L.rgb(HC / e).join(',') + ')', st = gw * .62 / es.length; es.forEach((e, j) => { const ax = x - gw * .31 + st * (j + .5); D.arrow(g, ax, Y(e), ax, base - 2, col(e), sm ? 2.2 : 2.6); D.line(g, ax - 5, Y(e), ax + 5, Y(e), '#dfe4f4', 1.5); }); /* the numbers above the arrows, the biggest on top. The step of 4.88 eV stands apart from the others. */
          const low = es.filter(e => e < 4), y0 = Y(Math.max(...low)) - 11; low.forEach((e, j) => D.text(g, L.fix(e, 2), x - (k === 'hg' ? gw * .1 : 0), y0 - j * 14.5, { a: 'center', s: 12.5, b: 600, c: '#fff', halo: '#080a12' })); es.filter(e => e > 4).forEach(e => D.text(g, L.fix(e, 2), x + gw * .06, Y(e) - 10, { a: 'center', s: 12.5, b: 600, c: '#fff', halo: '#080a12' })); D.text(g, n, x, base + (sm ? 13 : 17), { a: 'center', s: 13, b: on ? 700 : 500, c: on ? '#fff' : D.c.soft, max: gw - 2 }); });
      }
    };
  };

  L.stop({
    id: 'finale', title: 'What is this star made of?', why: 'Nobody has ever been to a star. But its light comes to you every clear night, and now you can read it.', min: 35, last: true,
    gist: 'Electrons can only be in certain states, and no two of them share one. This rule builds the periodic table. And every fall from state to state sends out light that names the element, in a sign on the street and in a star.',
    blocks: [
      { t: 'lab', sim: 'star', title: 'Read the light of a star', nav: 'The light of a star', intro: 'A telescope spreads the light of a star into its colors. In some places light is missing. Below you see the bright lines that five elements show in a lamp. Which of them fit? Temperatures are given in kelvin (K): 273 K is 0 \u00b0C. (Other students have other stars.)' },

      { t: 'text', title: 'Why the lines are dark', body: [
        '<p>The hot, dense gas of a star sends out light of all colors. On its way out, this light passes through the thinner and cooler gas on top. The atoms there take out just those photons that fit one of their own steps. They send them on a moment later, but in all directions. So in the direction of your telescope, these colors are missing.</p>',
        '<div class="eq">dark lines of a star = bright lines of a lamp <small>The same steps between the same levels, once upward and once downward.</small></div>',
        '<p>A missing line does not prove that an element is missing. The atoms must also be at the right temperature. In our Sun, helium leaves no dark lines, although more than a fifth of its mass is helium.</p><p>When a star or a galaxy moves away from us, all of its waves arrive a little longer. The whole pattern moves toward red:</p>',
        '<div class="eq">' + F('*v*', '*c*') + ' = ' + F('\u0394*\u03bb*', '*\u03bb*') + ' <small>Speed *v* compared with the speed of light *c* = 300,000 km/s. \u0394*\u03bb* is the shift of a line with the wavelength *\u03bb*. Good for speeds far below *c*.</small></div>'] },

      { t: 'lab', sim: 'sign', title: 'A sign with four colors', nav: 'The sign', intro: 'You make signs from glass tubes. An electric current lifts the electrons in the gas, and they fall with their own light. Work out each letter on paper first. (A simple model: the drawer shows only the strongest steps, and only mercury gives enough ultraviolet light for a coat.)' },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is this chapter in five sentences.', items: [
        ['An electron in an atom is a trapped wave.', 'stop 2'],
        ['So it can only be in certain states, with certain energies.', 'stops 1 and 2'],
        ['Two electrons never share a state, so they fill an atom from the bottom up.', 'stops 3 and 4'],
        ['When one of them is lifted or knocked out, an electron falls into the free place.', 'stops 5 and 6'],
        ['The photon from this fall tells which element it comes from.', 'stop 5 and here']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['split', 'cloud', 'rooms', 'table', 'print', 'glow']) },

      { t: 'tell', ask: 'Somebody says: \u201cAtoms are just tiny balls. They are all alike, only some are bigger.\u201d What do you answer? Use at least two experiments from this chapter.', model: 'Atoms differ in the number of their protons, and so in the number of their electrons. Two electrons can never have the same address, so they fill an atom floor by floor, as in the hotel. The number of electrons on the top floor decides how an atom behaves. That is why sodium gives an electron away easily and neon does not. The steps between the floors are different in every element, too. So each one has its own light. That is how the X-ray gun knew the metals in the coin, and how you found out what is in a star.', points: ['Atoms of different elements have different numbers of protons and electrons.', 'The electrons fill the floors from below, and the outer ones decide how the atom behaves.', 'Every element has its own energy steps, so it has its own lines.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
