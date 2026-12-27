/* Stop 7. The energy levels of hydrogen. OpenStax 30.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k;
  const E = n => -K.E0 / (n * n), wave = e => K.hc / e, f2 = x => L.fix(x, 2);
  L.level = E;

  L.sims.ladder = lab => {
    let n = 1, from = 1, t = 9, mode = '', ph = null, busy = 0, flash = 0; /* mode: up, down, pass, out, in */
    const lines = () => lab.memo.lines = lab.memo.lines || {}, seen = () => [4, 5, 6].filter(q => lines()[q + '-2']).length;
    const show = k => { lab.v.n = k; const c = lab.ctl.n; if (c) c.put(k); };
    const fall = (a, b) => { from = a; n = b; mode = 'down'; t = 0; const e = E(a) - E(b), nm = wave(e); ph = { nm, e }; lines()[a + '-' + b] = 1; lab.save(); lab.drawTasks(); lab.note('Level ' + a + ' to level ' + b + ': one photon with ' + f2(e) + '\u00a0eV. That is ' + L.fix(Math.round(nm), 0) + '\u00a0nm, ' + L.colorName(nm) + '.'); if (a === 3 && b === 2) lab.hit('red'); if (seen() === 3) lab.hit('rest'); };
    const shoot = () => {
      if (busy > 0) return; const e = lab.v.E, i = n; ph = { nm: wave(e), e }; from = i; t = 0; busy = 1.5;
      const to = [2, 3, 4, 5, 6].find(q => q > i && Math.abs(E(q) - E(i) - e) <= .031);
      if (e >= -E(i) - .004) { mode = 'out'; const rest = Math.max(0, e + E(i)); lab.note('The electron is out, with ' + f2(rest) + '\u00a0eV left over as kinetic energy. The atom catches a new electron.'); if (i === 1) { if (e <= 13.65) lab.hit('ion'); else if (!lab.memo.t.ion) lab.note('The electron is out, with ' + f2(rest) + '\u00a0eV to spare. Can you do it with less?'); } busy = 2.4; }
      else if (to) { mode = 'up'; n = to; show(to); lab.note('The electron takes the photon and jumps to level ' + to + '.', 'ok'); if (i === 1 && to === 3) lab.hit('lift'); }
      else { mode = 'pass'; const up = [2, 3, 4, 5, 6].filter(q => q > i).map(q => f2(E(q) - E(i))); lab.note('It goes straight through. ' + (i < 6 ? 'From level ' + i + ' the jumps cost ' + up.join(', ') + '\u00a0eV.' + (e > E(6) - E(i) + .031 ? ' (Levels above 6 are left out here.)' : '') : 'The levels above 6 are left out here.')); if (i === 1 && Math.abs(e - 11) < .06) lab.hit('miss'); }
    };
    return {
      start() { show(1); },
      change(k, hand) { if (k !== 'n' || !hand) return; const to = +lab.v.n; if (to === n || busy > 0) { show(n); return; } if (to < n) fall(n, to); else { from = n; n = to; mode = 'spark'; t = 0; flash = 1; lab.note('An electric spark lifts the electron from level ' + from + ' to level ' + to + '.'); } },
      controls: [
        { k: 'n', type: 'pick', name: 'Put the electron on level', def: 1, options: [1, 2, 3, 4, 5, 6].map(q => [q, String(q)]) },
        { k: 'E', name: 'Energy of the photon', min: .3, max: 15, step: .01, def: 11, unit: 'eV', dec: 2, typed: true },
        { k: 's', type: 'button', name: 'Shoot this photon at the atom', main: true, press: shoot }],
      meters: [{ name: 'Electron is on', val: () => 'level ' + n }, { name: 'Its energy', val: () => f2(E(n)) + '\u00a0eV' }, { name: 'Lines you have found', val: () => String(Object.keys(lines()).length) }],
      tasks: [
        { id: 'miss', ask: 'The electron sits on level 1. Shoot a photon with 11.00 eV at it.', say: 'It goes straight through. The electron can only take the exact energy of a jump, and no level is 11.00 eV above level 1.' },
        { id: 'lift', ask: 'Work out the photon energy that lifts the electron from level 1 to level 3. Then try it.', hint: 'Level 3 is at \u22121.51 eV and level 1 at \u221213.60 eV. The photon has to bring the difference.', say: '\u22121.51 \u2212 (\u221213.60) = 12.09 eV. The electron takes the whole photon.' },
        { id: 'red', ask: 'Now let the electron drop from level 3 to level 2 and watch the light.', hint: 'With the buttons for the level you can also move the electron by hand.', say: '1.89 eV, which is 656 nm. That is the red color of hydrogen.' },
        { id: 'rest', ask: 'Find the other three lines that you can see. They all end on the same level.', count: () => seen() + ' of 3', hint: 'Put the electron on level 4, 5 or 6 and let it drop to level 2.', say: 'All four visible lines end on level 2. Drops to level 1 give ultraviolet light, and drops to level 3 give infrared.' },
        { id: 'ion', ask: 'Put the electron back on level 1 and knock it right out of the atom, with as little energy as you can.', hint: 'A free electron has 0 eV. How far below that is level 1?', say: '13.6 eV. This is called the ionization energy of hydrogen.' }
      ],
      height: w => w < 600 ? 400 : 410,
      describe: () => 'Energy levels of hydrogen from minus 13.6 electron volts for level 1 up to zero. The electron is on level ' + n + '. Visible lines found so far: ' + ([3, 4, 5, 6].filter(q => lines()[q + '-2']).map(q => Math.round(wave(E(q) - E(2))) + ' nanometers').join(', ') || 'none') + '.',
      tick(dt) { t += dt; flash = Math.max(0, flash - dt * 2.4); if (busy > 0) { busy -= dt; if (busy <= 0 && mode === 'out') { n = 1; show(1); mode = 'in'; t = 0; } } return t < 2.6 || busy > 0; },
      draw(g, w, h) {
        const sm = w < 600, sh = 40, y1 = 44, y0 = h - sh - 62, Y = e => y1 + (y0 - y1) * (e / -K.E0), x0 = sm ? 60 : 78, x1 = w - (sm ? 104 : 150), ex = x0 + (x1 - x0) * .36;
        g.fillStyle = D.fade(g, 0, 8, 0, y1, ['rgba(111,227,255,.13)', 'rgba(111,227,255,.02)']); g.fillRect(x0, 8, x1 - x0, y1 - 8); D.text(g, 'free', x0 + 8, 22, { s: 13 }); D.line(g, x0, y1, x1, y1, D.c.soft, 1.2, [5, 4]); D.text(g, '0 eV', x0 - 8, y1 - 5, { a: 'right', s: 13 });
        [1, 2, 3, 4, 5, 6].forEach(q => { const y = Y(E(q)), on = q === n && mode !== 'out', ly = q > 2 ? y1 + 45 - (q - 3) * 16 : q === 2 ? Math.max(y, y1 + 61) : y, off = q > 2 || ly > y + 1; D.line(g, x0, y, x1, y, on ? '#fff' : '#7a7f98', on ? 2.6 : 1.6); if (off) D.line(g, x1 + 2, y, x1 + 13, ly, '#4a4e66', 1); D.text(g, (sm ? '' : 'level ') + q, x1 + (off ? 17 : 8), ly, { s: 13.5, b: on ? 700 : 500, c: on ? '#fff' : D.c.soft }); D.text(g, f2(E(q)), w - 6, ly, { s: 13, a: 'right', c: on ? '#fff' : D.c.soft }); });
        D.text(g, 'eV', w - 6, y0 + 17, { s: 12.5, a: 'right' }); D.arrow(g, 16, y0, 16, y1 - 20, D.c.dim, 1.6); g.save(); g.translate(30, (y0 + y1) / 2); g.rotate(-Math.PI / 2); D.text(g, 'energy', 0, 0, { a: 'center', s: 13 }); g.restore();
        /* the electron and what it is doing */
        const ya = Y(E(from)), yb = Y(E(n)), u = mode === 'down' ? Math.min(1, t / .45) : mode === 'up' || mode === 'spark' ? Math.max(0, Math.min(1, (t - (mode === 'up' ? .55 : .1)) / .3)) : 1, c = ph ? L.rgb(ph.nm) : [255, 255, 255], css = 'rgb(' + c.join(',') + ')', wl = ph ? Math.max(4, Math.min(30, ph.nm / 26)) : 10; let ey = mode === 'down' || mode === 'up' || mode === 'spark' ? ya + (yb - ya) * u : yb, vis = 1;
        if (mode === 'down' && t < 2.2) { const k = Math.max(0, 1 - Math.max(0, t - 1.5) / .7); g.globalAlpha = k; D.arrow(g, ex + 26, ya, ex + 26, yb, css, 3); g.globalAlpha = 1; if (t > .3) { const x = ex + 40 + (t - .3) * (x1 - ex) * .95; if (x < w + 40) { D.photon(g, x, (ya + yb) / 2, 0, { len: 74, wave: wl, amp: 9, c: css, w: 2.6, ph: -t * 26 }); D.glow(g, x, (ya + yb) / 2, 34, c, .5); } } }
        if ((mode === 'up' || mode === 'pass' || mode === 'out') && t < 1.6) { const hit = mode !== 'pass', x = -30 + (ex + 30) * t / .55, yy = ya; if (!hit || t < .55) { D.photon(g, x, yy, 0, { len: 74, wave: wl, amp: 9, c: css, w: 2.6, ph: -t * 26 }); D.glow(g, x, yy, 34, c, .4); } }
        if (mode === 'out') { ey = t < .55 ? ya : ya - (t - .55) * (ya + 60) * 1.25; vis = 1; if (t > .55 && t < .8) D.glow(g, ex, ya, 60, [255, 255, 255], .8 * (1 - (t - .55) / .25)); } if (mode === 'in' && t < .5) ey = 10 + (yb - 10) * Math.min(1, t / .45);
        if (flash > 0) { D.path(g, [[ex - 40, ya + 24], [ex - 16, ya + 6], [ex - 22, ya + 1], [ex - 4, ya - 9]], 'rgba(255,224,130,' + flash + ')', 2.6); }
        if (vis && ey > -20) { D.glow(g, ex, ey, 22, [111, 227, 255], .9); D.dot(g, ex, ey, 6.4, '#e3faff'); }
        /* the light collected so far */
        const sx = sm ? 46 : 78, sw = w - sx - (sm ? 46 : 78), sy = h - sh - 20, got = Object.keys(lines()).map(s => { const [a, b] = s.split('-').map(Number); return wave(E(a) - E(b)); }), vis2 = got.filter(q => q > 380 && q < 750), X = D.strip(g, sx, sy, sw, sh, vis2.map(q => [q, 1])); vis2.forEach(q => { const x = X(q), v = Math.round(q); D.text(g, String(v), x + (sm ? v === 410 ? 6 : v === 434 ? -6 : 0 : 0), h - 9, { a: sm && v === 410 ? 'right' : sm && v === 434 ? 'left' : 'center', s: 12.5, c: '#fff' }); });
        const uv = got.filter(q => q <= 380).length, ir = got.filter(q => q >= 750).length; [['UV', uv, sx / 2, '#b9aaff'], ['IR', ir, w - (sm ? 23 : 39), '#ff9c9c']].forEach(([s, q, x, col]) => { D.text(g, s, x, sy + 11, { a: 'center', s: 12.5 }); D.text(g, String(q), x, sy + 30, { a: 'center', s: 17, b: 700, f: D.HEAD, c: q ? col : D.c.dim }); });
      }
    };
  };

  /* the three families of lines */
  const families = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 300 : 320, label: 'Energy levels of hydrogen with three groups of arrows. Drops to level 1 give ultraviolet, drops to level 2 give visible light, drops to level 3 give infrared.', cap: 'Every arrow is one line of hydrogen. The groups are called the Lyman, Balmer and Paschen series.',
    draw(g, w, h) {
      const y1 = 42, y0 = h - 40, Y = e => y1 + (y0 - y1) * (e / -K.E0), x0 = 14, x1 = w - 60; [1, 2, 3, 4, 5, 6].forEach(n => { D.line(g, x0, Y(E(n)), x1, Y(E(n)), '#7a7f98', 1.4); if (n < 5) D.text(g, 'n = ' + n, x1 + 8, Y(E(n)) + (n === 4 ? -6 : n === 3 ? 4 : 0), { s: 13, c: '#fff' }); });
      const W = (x1 - x0) / 3; [[1, 'ultraviolet', 0], [2, 'visible', 1], [3, 'infrared', 2]].forEach(([to, name, i]) => { const list = [2, 3, 4, 5, 6].filter(n => n > to), x = x0 + W * i; list.forEach((n, j) => D.arrow(g, x + W * (.18 + .64 * j / Math.max(1, list.length - 1)), Y(E(n)), x + W * (.18 + .64 * j / Math.max(1, list.length - 1)), Y(E(to)), L.css(wave(E(n) - E(to))), 2.2)); D.text(g, name, x + W / 2, i ? Y(E(to)) + 19 : y0 + 20, { a: 'center', s: 14, b: 600, c: '#fff' }); }); D.text(g, 'free electron', x0, 22, { s: 13 }); D.line(g, x0, y1, x1, y1, D.c.soft, 1, [5, 4]);
    }
  });

  L.stop({
    id: 'energy-ladder', n: 7, nm: 487, title: 'Hydrogen\u2019s energy ladder', why: 'Where do the colors of hydrogen come from?', secs: ['30.3'], min: 25,
    gist: 'The electron in hydrogen can only have the energies \u221213.6 eV/*n*^{2}. Every color of hydrogen is one drop on this ladder.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A photon has an energy of 3.10 eV. What is its wavelength?', ans: 400, unit: 'nm', traps: [[3.1 / 1240, 'That is upside down. Divide 1240 by the energy.'], [3844, 'You multiplied. Divide 1240 by the energy.']], hint: 'From *E* = 1240/*\u03bb* you get *\u03bb* = 1240/*E*.', steps: ['*\u03bb* = 1240 \u00f7 3.10 = 400 nm'], say: 'Right. That is violet light.' } },

      { t: 'guess', ask: 'The electron in a hydrogen atom needs 10.2 eV to get from level 1 to level 2. A photon with 11.0 eV comes along. What happens?', a: 2, options: [
        { t: 'The electron takes 10.2 eV, and the photon flies on with 0.8 eV.', say: 'A free electron can take a part of the energy, as in stop 3. An electron on a level takes all of it or nothing, and 11.0 eV fits no level.' },
        { t: 'The electron takes all of it and ends up a little above level 2.', say: 'There is no place to be a little above level 2. The electron can only be on a level.' },
        { t: 'Nothing. The photon passes through.', say: 'Yes. 11.0 eV fits no jump, so the atom lets the photon pass, although it brings more than enough.' }] },

      { t: 'lab', sim: 'ladder', title: 'Climb the ladder', intro: 'An electron in a hydrogen atom can only have certain energies. You see the six lowest. The others lie close together just below 0 eV. Move the electron from level to level, or shoot photons at it. The strip at the bottom collects the light that comes out.' },

      { t: 'text', title: 'Bohr\u2019s idea', verdict: true, body: [
        '<p>In 1913 Niels Bohr brought Planck\u2019s steps into the atom. The electron in hydrogen, he said, can only have certain energies:</p>',
        '<div class="eq">*E*_{n} = \u2212' + L.frac('13.6 eV', '*n*^{2}') + ' <small>*n* = 1, 2, 3 and so on. Level 1 is called the ground state.</small></div>',
        '<p>The energies are negative because the electron is trapped. On level 1 it is 13.6 eV short of being free.</p><p>When the electron drops, the difference leaves as one photon. When a photon lifts it, the photon has to bring exactly that difference.</p>',
        '<div class="eq">*hf* = *E*_{i} \u2212 *E*_{f} <small>i is the level where it starts, f is the level where it ends.</small></div>',
        families,
        '<p>The higher the level, the bigger the orbit: *r*_{n} = *n*^{2} *a*_{B}, with *a*_{B} = 0.0529 nm, the Bohr radius. The book also has a formula that gives the wavelength directly: 1/*\u03bb* = *R*(1/*n*_{f}^{2} \u2212 1/*n*_{i}^{2}), with *R* = 1.097 \u00d7 10^{7} 1/m. Both ways lead to the same answer.</p>'] },

      { t: 'example', title: 'The red line', ask: 'An electron in hydrogen drops from level 3 to level 2. What color is the light?', steps: [
        ['Find both energies.', '*E*_{3} = \u221213.6/3^{2} = \u22121.51 eV &nbsp;&nbsp; *E*_{2} = \u221213.6/2^{2} = \u22123.40 eV'],
        ['The photon gets the difference.', '*E* = \u22121.51 \u2212 (\u22123.40) = 1.89 eV'],
        ['Change it to a wavelength.', '*\u03bb* = ' + L.frac('1240 eV\u00b7nm', '1.89 eV') + ' = 656 nm'],
        ['656 nm is red. It is the brightest color of the hydrogen lamp.', '']] },

      { t: 'faded', ask: 'Now the electron drops from level 2 to level 1.', lines: [
        { line: 'The energy of level 2:', ans: -3.4, unit: 'eV', traps: [[-6.8, 'You divided by 2. It is *n* squared, so divide by 4.']], hint: '\u221213.6 divided by *n* squared.', steps: ['*E*_{2} = \u221213.6 \u00f7 4 = \u22123.40 eV'] },
        { line: 'The energy of the photon:', ans: 10.2, unit: 'eV', traps: [[17, 'You added the two numbers. Take the difference: \u22123.4 \u2212 (\u221213.6).'], [3.4, 'That is the size of level 2. Now take the difference to level 1, which is at \u221213.6 eV.']], hint: '*E*_{2} \u2212 *E*_{1}, and *E*_{1} is \u221213.6 eV.', steps: ['*E* = \u22123.40 \u2212 (\u221213.6) = 10.2 eV'] },
        { line: 'Its wavelength:', ans: 1240 / 10.2, unit: 'nm', hint: 'Divide 1240 by the energy.', steps: ['*\u03bb* = 1240 \u00f7 10.2 = 122 nm'], say: 'Right. That is ultraviolet. You can\u2019t see it, but it is the strongest line of hydrogen, and space telescopes pick it up from very far away.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 4 === 0) { const b = r.pick([1, 3]), a = b + r.step(b === 1 ? 2 : 1, 4, 1), e = E(a) - E(b); return { ask: 'An electron in hydrogen drops from level ' + a + ' to level ' + b + '. How much energy does the photon have?', ans: e, unit: 'eV', traps: [[K.E0 / b - K.E0 / a, 'You divided by *n*. It has to be *n* squared.'], [K.E0 / (a * a) + K.E0 / (b * b), 'You added the two numbers. Take the difference.'], [K.E0 / ((a - b) ** 2), 'Find the energy of each level first. Then subtract.']], hint: 'Work out \u221213.6/*n*^{2} for both levels. The photon gets the difference.', steps: ['*E*_{' + a + '} = \u221213.6 \u00f7 ' + a * a + ' = ' + L.fix(E(a), 3) + ' eV', '*E*_{' + b + '} = \u221213.6 \u00f7 ' + b * b + ' = ' + L.fix(E(b), 3) + ' eV', 'Difference: ' + L.num(e) + ' eV'] }; }
        if (k % 4 === 1) { const b = r.pick([1, 3]), a = b + r.step(b === 1 ? 2 : 1, 4, 1), e = E(a) - E(b), nm = wave(e); return { ask: 'An electron in hydrogen drops from level ' + a + ' to level ' + b + '. What is the wavelength of the light?', ans: nm, unit: 'nm', traps: [[wave(K.E0 / b - K.E0 / a), 'You divided by *n*. It has to be *n* squared.'], [wave(-E(a)), 'You used only the energy of level ' + a + '. The photon gets the difference between the two levels.'], [wave(-E(b)), 'You used only the energy of level ' + b + '. The photon gets the difference between the two levels.']], hint: 'First find the energy of the photon, then *\u03bb* = 1240/*E*.', steps: ['Photon: ' + L.fix(E(a), 3) + ' \u2212 (' + L.fix(E(b), 3) + ') = ' + L.fix(E(a).toFixed(3) - E(b).toFixed(3), 3) + ' eV', '*\u03bb* = 1240 \u00f7 ' + L.fix(E(a).toFixed(3) - E(b).toFixed(3), 3) + ' = ' + L.num(nm) + ' nm'], say: 'Right. That is ' + (nm < 380 ? 'ultraviolet' : 'infrared') + ' light.' }; }
        if (k % 4 === 2) { const n = r.step(2, 6, 1); return { ask: 'The electron in a hydrogen atom is on level ' + n + '. How much energy does it take to pull it right out of the atom?', ans: -E(n), unit: 'eV', traps: [[K.E0, 'That is for level 1. This electron is already higher up.'], [K.E0 / n, 'You divided by *n*. It has to be *n* squared.'], [K.E0 + E(n), 'That is how far it is above level 1. How far is it below zero?']], hint: 'A free electron has an energy of zero. How far below zero is level ' + n + '?', steps: ['*E*_{' + n + '} = \u221213.6 \u00f7 ' + n * n + ' = ' + L.fix(E(n), 3) + ' eV', 'To get to zero it needs ' + L.num(-E(n)) + ' eV'] }; }
        const n = r.step(2, 6, 1), e = E(n) - E(1); return { ask: 'A hydrogen atom is in its ground state and takes in a photon of ' + e.toFixed(2) + ' eV. On which level does the electron end up?', ans: n, tol: .02, unit: '', traps: [], hint: 'Its new energy is \u221213.6 + ' + e.toFixed(2) + ' eV. Which *n* gives this energy?', steps: ['New energy: \u221213.6 + ' + e.toFixed(2) + ' = ' + L.fix(-13.6 + e, 2) + ' eV', '*n*^{2} = 13.6 \u00f7 ' + L.fix(13.6 - e, 2) + ' = ' + L.num(13.6 / (13.6 - +e.toFixed(2)), 3) + ', so *n* = ' + n] };
      } },

      { t: 'check', qs: [
        { ask: 'Why are the energies of the levels in a hydrogen atom negative?', a: 0, options: [['Because the electron is trapped, and it takes energy to free it', 'Right. A free electron at rest counts as zero, so a trapped one is below zero.'], ['Because the electron has a negative charge', 'The sign of the energy has nothing to do with the sign of the charge.'], ['Because the electron loses energy all the time', 'It doesn\u2019t. While it is on a level, its energy stays the same.']] },
        { ask: 'A cloud of cold hydrogen atoms in space is perfectly clear: visible light goes right through it. Why?', a: 1, options: [['Because hydrogen has only one electron', 'One electron is enough to take in light. Look at how much energy it needs from level 1.'], ['Because its electrons are on level 1, and the first jump from there needs 10.2 eV', 'Right. A visible photon has 3.3 eV at most.'], ['Because the atoms are too far apart', 'If the light fit a jump, even a thin gas would take it in.']] },
        { ask: 'The electron in a hydrogen atom drops to a lower level. Which drop gives the light with the shortest wavelength?', a: 2, options: [['Level 6 to level 2', 'That is 3.02 eV. Another drop is much bigger.'], ['Level 3 to level 2', 'That is only 1.89 eV. The shortest wavelength goes with the most energy.'], ['Level 2 to level 1', 'Right. It gives 10.2 eV, the biggest drop of the three.']] },
        { ask: 'A gas of hydrogen has its electrons on level 3. They drop back to level 1 in every possible way. How many different wavelengths of light do you get?', a: 1, options: [['Two', 'You are close. Did you count the drop that skips a level?'], ['Three', 'Right. The drops are 3 to 2, 2 to 1, and 3 to 1 in one go.'], ['Six', 'That is the number for level 4.']] }] },

      { t: 'book', secs: ['30.3'], look: ['The diagram with all the levels and series of hydrogen. You have been climbing around in it.', 'Where the 13.6 eV comes from. Bohr worked it out from the charge and the mass of the electron.'], q: { ask: 'Example 30.1 finds the wavelength of the second line in the Balmer series. What is it?', ans: 486, abs: 1.6, unit: 'nm', hint: 'It is the answer to part (a) of the example.', steps: ['The second line is the drop from level 4 to level 2.', '*E* = \u22120.85 \u2212 (\u22123.40) = 2.55 eV', '*\u03bb* = 1240 \u00f7 2.55 = 486 nm'], say: 'Right. That is the blue-green line, from level 4 to level 2.' } },

      { t: 'tell', ask: 'A hydrogen lamp shows only a few separate colors. Why not a whole rainbow?', model: 'The electron in a hydrogen atom can only be on certain energy levels. When it drops from one level to another, the difference leaves as one photon. There are only certain differences, so there are only certain photon energies, and each of them is one color.', points: ['The electron can only have certain energies.', 'Each drop gives one photon with the difference in energy.', 'Certain differences mean certain wavelengths, so certain colors.'] }
    ]
  });
})();
