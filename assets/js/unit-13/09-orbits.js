/* Stop 9. Why there are only certain orbits. OpenStax 30.6 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k;

  /* The wave of an electron on a round orbit of radius r (in Bohr radii). It fits sqrt(r) times around.
     After many rounds it survives only if it meets itself in step. */
  L.sims.ring = lab => {
    const N = () => Math.sqrt(lab.v.r), off = () => Math.abs(N() - Math.round(N())); let laps = 1, t = 0;
    const amp = () => { const x = Math.PI * N(), k = Math.round(laps), s = Math.sin(x); return k < 2 || Math.abs(s) < 1e-3 ? 1 : Math.abs(Math.sin(k * x) / (k * s)); }, got = () => lab.memo.got = lab.memo.got || {}, big = () => [2, 3, 4].filter(n => got()[n]).length;
    return {
      change() { laps = 1; }, controls: [{ k: 'r', name: 'Radius of the orbit', min: .4, max: 18, step: .05, jump: .05, def: 2.4, show: v => (v * K.aB).toFixed(4) + '\u00a0nm' }],
      meters: [{ name: 'Waves around the orbit', val: () => N().toFixed(2) }, { name: 'Wavelength', val: () => (2 * Math.PI * Math.sqrt(lab.v.r) * K.aB).toFixed(3) + '\u00a0nm' }, { name: 'The wave', val: () => off() < .028 ? 'fits' : laps < 5 ? 'going around' : 'dies out' }],
      tasks: [
        { id: 'one', ask: 'Find the smallest orbit on which the wave survives.', when: () => Math.abs(N() - 1) < .028, hold: 1.1, say: 'Its radius is 0.0529 nm, the Bohr radius. The wave fits around it exactly once.' },
        { id: 'dies', ask: 'Now try an orbit a little bigger and wait.', when: () => lab.memo.t.one && N() > 1.12 && N() < 1.9 && laps > 11, hold: .3, say: 'The end of the wave no longer meets its beginning. After a few rounds it cancels itself out. An electron can\u2019t stay on this orbit.' },
        { id: 'more', ask: 'Find the next three orbits on which the wave survives.', count: () => big() + ' of 3', hint: 'The number of waves around the orbit has to be whole.', say: 'They are 4, 9 and 16 times as big as the first. The number of waves is the *n* of the energy levels.' }
      ],
      height: w => w < 600 ? 340 : 400,
      describe: () => 'An electron wave runs around a nucleus on an orbit of ' + (lab.v.r * K.aB).toFixed(3) + ' nanometers. ' + N().toFixed(2) + ' waves fit around it. ' + (off() < .028 ? 'The wave fits and stays strong.' : 'The wave does not fit and dies out.'),
      tick(dt) { t += dt; if (laps < 26) laps += dt * 7.5; const n = Math.round(N()); if (off() < .028 && n > 1 && n < 5) { this.keep = (this.keep || 0) + dt; if (this.keep > 1 && !got()[n]) { got()[n] = 1; lab.save(); lab.drawTasks(); if (big() === 3) lab.hit('more'); } } else this.keep = 0; return true; },
      draw(g, w, h) {
        const cx = w / 2, cy = h / 2, max = Math.min(w, h) / 2 - 24, R = max * (.2 + .8 * Math.sqrt(lab.v.r / 18)), A = amp(), n = N(), fit = off() < .028, H = Math.min(22, R * .36) * A, c = fit ? [125, 240, 178] : [111, 227, 255], q = 420;
        D.glow(g, cx, cy, 30, [255, 110, 110], .9); D.dot(g, cx, cy, 4.5, '#ffd6d6'); D.ring(g, cx, cy, R, 'rgba(170,180,215,.4)', 1, [3, 5]);
        /* the last few rounds, faint, so one sees them get out of step */
        if (!fit) for (let k = 1; k < Math.min(7, laps); k++) { const p = []; for (let i = 0; i <= q; i++) { const a = i / q * D.TAU, y = Math.sin(n * (a + D.TAU * k)) * Math.min(22, R * .36); p.push([cx + Math.cos(a) * (R + y), cy - Math.sin(a) * (R + y)]); } D.path(g, p, 'rgba(111,227,255,' + .17 * Math.max(0, 1 - laps / 16) + ')', 1.2); }
        const p = []; for (let i = 0; i <= q; i++) { const a = i / q * D.TAU, y = H * Math.sin(n * a + (fit ? 0 : Math.PI * n * (Math.round(laps) - 1))) * (L.calm() ? 1 : Math.cos(t * 5)); p.push([cx + Math.cos(a) * (R + y), cy - Math.sin(a) * (R + y)]); } if (fit) { g.beginPath(); p.forEach((s, i) => i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1])); g.closePath(); g.moveTo(cx + R, cy); g.arc(cx, cy, R, 0, D.TAU); g.fillStyle = 'rgba(125,240,178,.2)'; g.fill('evenodd'); g.save(); g.shadowColor = 'rgb(' + c.join(',') + ')'; g.shadowBlur = 16; D.path(g, p, 'rgb(' + c.join(',') + ')', 3); g.restore(); } else D.path(g, p, 'rgba(' + c.join(',') + ',' + (.25 + .75 * A) + ')', 2.4);
        D.text(g, fit ? Math.round(n) + (Math.round(n) === 1 ? ' wave fits' : ' waves fit') : laps > 11 ? 'the wave has canceled itself' : '', w < 600 ? w - 12 : cx + (max + 22) * .78, h - 14, { a: w < 600 ? 'right' : 'left', s: 14.5, b: 600, c: fit ? D.c.mint : D.c.soft }); D.text(g, 'round ' + Math.min(25, Math.round(laps)), 12, 16, { s: 13 }); D.text(g, 'orbits not to scale', 12, h - 14, { s: 12.5 });
      }
    };
  };

  /* ---------- looking for the electron ---------- */
  L.sims.cloud = lab => {
    const BIN = 48, MAX = 5; let dots = [], bins = new Array(BIN).fill(0), n = 0, one = 0, paper = null, fresh = [], again = true, q = 0;
    const find = () => { const r = -(Math.log(1 - lab.rnd()) + Math.log(1 - lab.rnd()) + Math.log(1 - lab.rnd())) / 2, z = lab.rnd() * 2 - 1, a = lab.rnd() * D.TAU, s = Math.sqrt(1 - z * z), d = [r * s * Math.cos(a), r * s * Math.sin(a), r]; n++; if (r < MAX) bins[Math.floor(r / MAX * BIN)]++; if (dots.length < 12000) dots.push(d); fresh.push(d); return d; };
    return {
      controls: [{ k: 'a', type: 'button', name: 'Look once', main: true, press: () => { find(); one++; if (one >= 5) lab.hit('once'); else lab.drawTasks(); } }, { k: 'b', type: 'button', name: 'Look 1,000 times', press: () => { q += 1000; } }, { k: 'c', type: 'button', name: 'Clear', press: () => { dots = []; bins = new Array(BIN).fill(0); n = 0; q = 0; fresh = []; again = true; } }],
      meters: [{ name: 'Times you looked', val: () => n.toLocaleString('en-US') }, { name: 'Last distance from the nucleus', val: () => dots.length ? (dots[dots.length - 1][2] * K.aB).toFixed(3) + '\u00a0nm' : '\u2013' }],
      tasks: [
        { id: 'once', ask: 'Look for the electron five times. Can you predict where it will be next?', count: () => Math.min(5, one) + ' of 5', say: 'No, and neither can anyone else. Each time it is in one spot, but you can\u2019t tell the spot in advance.' },
        { id: 'many', ask: 'Look a few thousand times. Which distance comes up most often?', when: () => n >= 3000 && q <= 0, hold: .4, say: 'About 0.053 nm, the Bohr radius. So Bohr\u2019s orbit is the most likely distance. But the electron doesn\u2019t run around on it. It is a cloud of chances.' }
      ],
      height: w => w < 600 ? 400 : 350,
      describe: () => n + ' looks. ' + (n < 50 ? 'A few scattered dots around the nucleus.' : 'The dots form a round cloud that is thickest in the middle. The most common distance from the nucleus is about 0.053 nanometers.'),
      tick(dt) { if (q > 0) { const k = Math.min(q, Math.ceil(dt * 1500)); for (let i = 0; i < k; i++) find(); q -= k; } return q > 0; },
      draw(g, w, h) {
        const sm = w < 600, S = sm ? Math.min(w - 40, h * .54) : h - 24, x0 = sm ? (w - S) / 2 : 20, y0 = sm ? 6 : 12, k = S / 8.4, dpr = Math.min(2.5, window.devicePixelRatio || 1), P = Math.round(S * dpr);
        if (!paper || paper.width !== P) { paper = document.createElement('canvas'); paper.width = paper.height = P; again = true; } const p = paper.getContext('2d'); if (again) { p.clearRect(0, 0, P, P); fresh = dots.slice(); again = false; } fresh.forEach(([x, y]) => { p.beginPath(); p.arc((x * k + S / 2) * dpr, (y * k + S / 2) * dpr, (n < 60 ? 2.4 : 1.05) * dpr, 0, D.TAU); p.fillStyle = n < 60 ? '#c9f4ff' : 'rgba(150,232,255,.62)'; p.fill(); }); fresh = [];
        g.drawImage(paper, x0, y0, S, S); const cx = x0 + S / 2, cy = y0 + S / 2; D.ring(g, cx, cy, k, 'rgba(255,200,87,.9)', 1.5, [5, 4]); D.dot(g, cx, cy, 3, '#ff8d8d'); const bo = sm ? cx + k * 2.5 + 5 : Math.min(cx + k * 2.5 + 5, x0 + S - 66); D.line(g, cx + k * .74, cy - k * .74, bo - 5, y0 + 24, 'rgba(255,200,87,.75)', 1.2); D.text(g, 'Bohr\u2019s orbit', bo, y0 + 17, { s: 13, c: D.c.gold, halo: '#000' }); if (dots.length && n < 60) { const d = dots[dots.length - 1]; D.ring(g, cx + d[0] * k, cy + d[1] * k, 8, '#fff', 1.6); }
        const o = sm ? { x: 16, y: y0 + S + 34, w: w - 36, h: h - y0 - S - 34 - 40 } : { x: x0 + S + 34, y: 58, w: w - x0 - S - 34 - 24, h: h - 58 - 56 }, ax = D.axes(g, { ...o, xr: [0, MAX * K.aB], yr: [0, 1], xt: [0, .05, .1, .15, .2, .25], fx: v => v.toFixed(2), xl: 'distance from the nucleus (nm)', s: 12.5 }), top = Math.max(5, ...bins); D.text(g, 'how often', o.x, o.y - 16, { s: 13 }); bins.forEach((b, i) => { if (b) { const x = o.x + o.w * i / BIN, bh = o.h * b / top * .96; g.fillStyle = '#6fd3ee'; g.fillRect(x + .5, o.y + o.h - bh, o.w / BIN - 1, bh); } }); D.line(g, ax.X(K.aB), o.y, ax.X(K.aB), o.y + o.h, D.c.gold, 1.5, [5, 4]); D.text(g, '0.053', ax.X(K.aB) + 6, o.y + 3, { s: 12.5, c: D.c.gold, halo: '#000' });
      }
    };
  };

  L.stop({
    id: 'orbits', n: 9, nm: 425, title: 'Why only certain orbits', why: 'Bohr\u2019s levels work. But why are there levels at all?', secs: ['30.6'], min: 20,
    gist: 'The wave of an electron has to fit around the nucleus a whole number of times. That is why there are levels, and that is why hydrogen has its colors.',
    blocks: [
      { t: 'recall', from: 'From stop 4', q: { ask: 'An electron moves faster. What happens to its wavelength?', a: 0, options: [['It gets shorter.', 'Right. *\u03bb* = *h*/*mv*, and *v* is at the bottom.'], ['It gets longer.', 'Look at *\u03bb* = *h*/*mv*: the speed is at the bottom.'], ['It stays the same.', 'Look at *\u03bb* = *h*/*mv*: the speed is in there.']] } },

      { t: 'guess', ask: 'The electron in hydrogen can only be at certain distances from the nucleus. Why do you think that is?', a: 1, options: [
        { t: 'The nucleus pushes it away from the other places.', say: 'The nucleus only pulls. The reason lies in the electron itself: its wave has to fit.' },
        { t: 'Its wave has to fit around the nucleus.', say: 'Yes. A wave that doesn\u2019t fit cancels itself out.' },
        { t: 'The other places are taken by other electrons.', say: 'Hydrogen has only one electron. The reason is its own wave, which has to fit.' }] },

      { t: 'lab', sim: 'ring', title: 'Make the wave fit', intro: 'An electron travels around the nucleus as a wave. After each round the wave meets itself. Change the size of the orbit and see when it survives.' },

      { t: 'text', title: 'The wave must fit', verdict: true, body: [
        '<p>Bohr had simply assumed that only certain orbits are allowed. Ten years later de Broglie could say why. An orbit only works if a whole number of waves fits around it:</p>',
        '<div class="eq">*n\u03bb* = 2\u03c0*r*_{n} <small>*n* = 1, 2, 3 and so on</small></div>',
        '<p>Put in *\u03bb* = *h*/*mv*, and you get the rule that Bohr had guessed:</p>',
        '<div class="eq">*mvr*_{n} = *n* ' + L.frac('*h*', '2\u03c0') + '</div>',
        '<p>This also answers the question from stop 6: why doesn\u2019t the electron crash into the nucleus? On the smallest orbit the wave fits exactly once. There is no smaller number of waves, so there is no lower level to drop to.</p>'] },

      { t: 'faded', ask: 'How fast is the electron on the smallest orbit of hydrogen? Its radius is 0.0529 nm.', lines: [
        { line: 'The distance once around, 2\u03c0*r*:', ans: 2 * Math.PI * .0529, unit: 'nm', traps: [[Math.PI * .0529, 'You left out the 2.'], [Math.PI * .0529 ** 2, 'That is the area. The distance around is 2\u03c0*r*.']], hint: '2 times \u03c0 times 0.0529 nm.', steps: ['2\u03c0 \u00d7 0.0529 nm = 0.332 nm'], say: 'Right. On this orbit one wave fits around, so this is also the wavelength.' },
        { line: 'The speed, *v* = *h*/(*m\u03bb*):', ans: K.h / (K.me * 2 * Math.PI * .0529e-9), unit: 'm/s', sci: true, traps: [[K.h / (K.me * .0529e-9), 'You used the radius. The wavelength is the distance once around, 0.332 nm.'], [K.h / (2 * Math.PI * .0529e-9), 'That is the momentum. Divide it by the mass of the electron.'], [K.h / (K.me * 2 * Math.PI * .0529), 'You left the wavelength in nm. Change it to meters.']], hint: 'Use *m* = 9.11 \u00d7 10^{\u221231} kg and *\u03bb* = 0.332 \u00d7 10^{\u22129} m.', steps: ['*m\u03bb* = 9.11 \u00d7 10^{\u221231} \u00d7 0.3324 \u00d7 10^{\u22129} = 3.028 \u00d7 10^{\u221240}', '*v* = 6.63 \u00d7 10^{\u221234} \u00f7 (3.028 \u00d7 10^{\u221240}) = 2.19 \u00d7 10^{6} m/s'], say: 'Right. That is about 0.7% of the speed of light.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const n = r.step(2, 9, 1), x = n * n * K.aB; return { ask: 'What is the radius of orbit number ' + n + ' in hydrogen?', ans: x, unit: 'nm', traps: [[n * K.aB, 'The radius grows with *n* squared, not with *n*.'], [K.aB / (n * n), 'You divided. Bigger *n* means a bigger orbit.']], hint: '*r*_{n} = *n*^{2} *a*_{B}, and *a*_{B} is 0.0529 nm.', steps: ['*r* = ' + n + '^{2} \u00d7 0.0529 nm = ' + n * n + ' \u00d7 0.0529 nm = ' + L.num(x) + ' nm'] }; }
        if (k % 3 === 1) { const n = r.step(2, 7, 1), x = n * n * K.aB; return { ask: 'An orbit in hydrogen has a radius of ' + L.num(x) + ' nm. How many waves fit around it?', ans: n, tol: .02, unit: 'waves', traps: [[n * n, 'That is *n* squared. Take the square root.']], hint: 'Compare it with the smallest orbit, 0.0529 nm. The ratio is *n* squared.', steps: ['*n*^{2} = ' + L.num(x) + ' \u00f7 0.0529 = ' + n * n, '*n* = ' + n] }; }
        const n = r.step(2, 6, 1), x = 2 * Math.PI * n * K.aB; return { ask: 'What is the wavelength of the electron on orbit number ' + n + ' in hydrogen?', ans: x, unit: 'nm', traps: [[2 * Math.PI * n * n * K.aB, 'That is the distance once around. ' + n + ' waves share it.'], [2 * Math.PI * K.aB, 'That is the wavelength on the first orbit.'], [2 * Math.PI * K.aB / n, 'The orbit is *n*^{2} times bigger, not the same size.']], hint: 'First find the radius, then the distance once around. Then divide by the number of waves.', steps: ['*r* = ' + n * n + ' \u00d7 0.0529 = ' + L.num(n * n * K.aB, 4) + ' nm', 'Once around it is 2\u03c0*r*, and ' + n + ' waves share this.', '*\u03bb* = 2\u03c0 \u00d7 ' + L.num(n * n * K.aB, 4) + ' \u00f7 ' + n + ' = ' + L.num(x) + ' nm'] };
      } },

      { t: 'lab', sim: 'cloud', nav: 'Look for the electron', title: 'Where is the electron?', intro: 'Every time you look, you find the electron in one spot. Here you look at a hydrogen atom on level 1. The dashed circle is the orbit from Bohr\u2019s model.' },

      { t: 'text', title: 'From orbits to clouds', body: [
        '<p>An electron on a neat round orbit would have an exact place and an exact speed at the same time. The uncertainty principle from stop 5 forbids that. So the orbits are not the last word.</p>',
        '<p>What remains is a <b>cloud</b>. It shows where you are likely to find the electron. Bohr\u2019s radius is still in it, as the most likely distance. (The cloud is thickest at the nucleus, but there is little room so close to it. That is why the most likely distance is not zero.) His energies are still right too, because they come from waves that fit, and the cloud is such a wave in three dimensions.</p>'] },

      { t: 'check', qs: [
        { ask: 'In Bohr\u2019s model of the hydrogen atom, why is there no orbit between the first and the second one?', a: 1, options: [['It would take too much energy to get there.', 'It would take less than getting to the second orbit. The reason is the wave.'], ['The wave would not fit and would cancel itself.', 'Right. Only a whole number of waves fits around an orbit.'], ['The electron would be too slow there.', 'An electron could have that speed. But look at what its wave does.']] },
        { ask: 'How many electron waves fit around the third orbit of hydrogen?', a: 2, options: [['One', 'One wave fits around the first orbit.'], ['Nine', 'The third orbit is nine times as big as the first. But the waves are longer there too.'], ['Three', 'Right. The number of waves is *n*.']] },
        { ask: 'What is wrong with a picture of an electron that circles the nucleus like a planet?', a: 0, options: [['An electron has no exact path. There is only a cloud that shows where it is likely to be.', 'Right. An exact path would break the uncertainty principle.'], ['Electrons circle much farther away from the nucleus.', 'Bohr\u2019s distance is about right. The trouble is the path itself.'], ['The electron sits still.', 'It can\u2019t. An electron that is trapped in an atom is never at rest.']] }] },

      { t: 'book', secs: ['30.6'], look: ['The drawing of waves that fit on an orbit, and of a wave that doesn\u2019t.', 'The drawing of the electron as a cloud.'], q: { ask: 'Figure 30.45 shows two of the allowed orbits. How many wavelengths fit around them?', a: 1, options: [['One and two', 'Not in this figure. Count the waves again.'], ['Three and four', 'Right.'], ['Two and four', 'Not in this figure. Count the waves again.']] } },

      { t: 'tell', ask: 'What does a guitar string have in common with the electron in an atom?', model: 'On a guitar string only those waves last that fit between its two ends, so the string can only play certain notes. Around a nucleus only those waves last that fit a whole number of times. So the electron can only have certain orbits and certain energies.', points: ['On a string, only waves that fit can last.', 'Around the nucleus, a whole number of waves has to fit.', 'So there are only certain energies, like certain notes.'] }
    ]
  });
})();
