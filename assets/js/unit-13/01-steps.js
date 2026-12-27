/* Stop 1. Hot things glow, and energy comes in steps. OpenStax 29.1 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k;

  /* the color of something hot, 1000 K and up */
  const hot = T => { const t = Math.max(1000, T) / 100, r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -.1332), g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -.0755), b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; return [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v)))); };
  const LIKE = [[350, 'your body'], [720, 'a hot oven'], [1050, 'a toaster wire'], [1600, 'glowing coals'], [2200, 'a candle flame'], [3300, 'an old light bulb'], [4800, 'a red star'], [6500, 'the Sun'], [8600, 'a white star'], [1e9, 'the star Sirius']];

  /* ---------- heat something and look at its light ---------- */
  L.sims.glow = lab => {
    const peak = T => 2.898e6 / T, x = (nm, T) => 1.4388e7 / (nm * T), top = Math.exp(4.965) - 1;
    const real = (nm, T) => Math.pow(peak(T) / nm, 5) * top / (Math.exp(Math.min(700, x(nm, T))) - 1), old = (nm, T) => Math.pow(peak(T) / nm, 5) * top / x(nm, T);
    return {
      controls: [{ k: 'T', type: 'range', name: 'Temperature', min: 300, max: 10000, step: 50, jump: 100, def: 300, unit: 'K' }, { k: 'old', type: 'check', name: 'Show the old theory', def: false }],
      meters: [{ name: 'About as hot as', val: () => LIKE.find(q => lab.v.T < q[0])[1] }, { name: 'Peak of the curve', val: () => L.fix(Math.round(peak(lab.v.T) / 10) * 10, 0) + '\u00a0nm' }],
      tasks: [
        { id: 'glow', ask: 'Heat the ball until it just starts to glow.', when: () => lab.v.T >= 800 && lab.v.T <= 1150, say: 'It starts with a dull red near 800 K. A cooler ball gives off light too, but all of it is infrared: you can feel it and you can\u2019t see it.' },
        { id: 'sun', ask: 'Find a temperature where the peak of the curve sits inside the colors you can see.', when: () => peak(lab.v.T) > 390 && peak(lab.v.T) < 720, hint: 'The hotter the ball, the farther the peak moves to the left.', say: 'The Sun\u2019s surface is at about 5,800 K. Its peak is at 500 nm, in the middle of the colors your eyes can see.' },
        { id: 'old', ask: 'Leave it that hot and switch on the old theory. Where does it go wrong?', when: () => lab.v.old && lab.v.T >= 3500, hold: 1.2, say: 'The longer the wavelength, the better it fits. At short wavelengths it shoots up without end. If it were true, every warm thing would blast out ultraviolet light and X-rays, and so would you.' }
      ],
      height: w => w < 600 ? 420 : Math.min(400, w * .52),
      describe: () => 'A ball at ' + L.fix(lab.v.T, 0) + ' kelvin, ' + (lab.v.T < 800 ? 'dark' : lab.v.T < 1300 ? 'glowing dull red' : lab.v.T < 2500 ? 'glowing orange' : lab.v.T < 4500 ? 'glowing yellow-white' : 'glowing white') + '. Its light is strongest at ' + L.fix(peak(lab.v.T), 0) + ' nanometers.' + (lab.v.old ? ' The old theory\u2019s curve shoots up at short wavelengths.' : ''),
      draw(g, w, h) {
        const T = lab.v.T, sm = w < 600, bx = sm ? w / 2 : w * .165, by = sm ? 72 : h * .46, R = sm ? 44 : Math.min(74, w * .095), c = hot(T), f = Math.pow(Math.max(0, Math.min(1, (T - 780) / 1100)), 1.15);
        if (f > 0) { g.globalCompositeOperation = 'lighter'; D.glow(g, bx, by, R * (1.6 + 1.5 * f), c, .75 * f); g.globalCompositeOperation = 'source-over'; }
        const q = g.createRadialGradient(bx - R * .35, by - R * .4, R * .1, bx, by, R); q.addColorStop(0, '#8b90a4'); q.addColorStop(.6, '#474b5e'); q.addColorStop(1, '#1d1f2c'); D.dot(g, bx, by, R, q);
        if (f > 0) { const p = g.createRadialGradient(bx, by, 0, bx, by, R), k = 'rgba(' + c.join(',') + ','; p.addColorStop(0, 'rgba(' + c.map(v => Math.round(v + (255 - v) * .45 * f)).join(',') + ',' + f + ')'); p.addColorStop(.7, k + f + ')'); p.addColorStop(1, k + f * .82 + ')'); D.dot(g, bx, by, R, p); }
        /* the graph */
        const o = sm ? { x: 16, y: 176, w: w - 38, h: h - 176 - 46 } : { x: w * .345, y: 46, w: w * .62, h: h - 46 - 50 }, X = nm => o.x + o.w * nm / 3000, Y = v => Math.max(o.y - 30, o.y + o.h * (1 - v / 1.12));
        D.axes(g, { ...o, xr: [0, 3000], yr: [0, 1.12], xt: [500, 1000, 1500, 2000, 2500, 3000], xl: 'wavelength (nm)', fx: v => L.fix(v, 0), s: 12.5 }); D.text(g, 'light, always drawn to the same height', o.x, o.y - (sm ? 32 : 30), { s: 13 });
        g.save(); g.beginPath(); g.rect(o.x, o.y - 4, o.w, o.h + 4); g.clip();
        const curve = (fn, a, b) => { const q = []; for (let nm = a || 60; nm < (b || 3000); nm += 3) q.push([X(nm), Y(fn(nm, T))]); q.push([X(b || 3000), Y(fn(b || 3000, T))]); return q; };
        [[60, 380, 'rgba(150,128,255,.2)'], [750, 3000, 'rgba(220,90,90,.2)']].forEach(([a, b, c]) => { g.beginPath(); g.moveTo(X(a), o.y + o.h); curve(real, a, b).forEach(q => g.lineTo(q[0], q[1])); g.lineTo(X(b), o.y + o.h); g.fillStyle = c; g.fill(); });
        for (let p = Math.ceil(X(380)); p < X(750); p++) { const nm = 3000 * (p - o.x) / o.w, y = Y(real(nm, T)); g.fillStyle = L.css(nm); g.fillRect(p, y, 1.05, o.y + o.h - y); }
        D.path(g, curve(real), '#fff', 2.2); if (lab.v.old) D.path(g, curve(old), D.c.rose, 2.4); g.restore();
        [380, 750].forEach(v => D.line(g, X(v), o.y - 6, X(v), o.y + o.h, 'rgba(255,255,255,.18)', 1)); D.text(g, 'visible', X(565), o.y - 12, { a: 'center', s: 12.5, c: '#fff' }); D.text(g, 'infrared', X(820), o.y - 12, { s: 12.5 });
        if (peak(T) > 2950) { const y = o.y + o.h * .46; D.text(g, 'the peak is far to the right', o.x + o.w - 26, y, { a: 'right', s: 13 }); D.arrow(g, o.x + o.w - 20, y, o.x + o.w, y, D.c.soft, 1.6); }
        if (lab.v.old) { const at = v => { let nm = 2990; while (nm > 100 && old(nm, T) < v) nm -= 10; return nm; }, nm = at(1.1), gone = nm > 2900, rx = X(at(1.12 * (1 - 23 / o.h))) + 9, left = !gone && rx + 150 > o.x + o.w; D.text(g, gone ? 'old theory: far above this graph' : 'old theory: up and up', gone ? o.x + o.w : left ? X(nm) - 10 : rx, o.y + (left ? 3 : 16), { s: 13, b: 600, c: D.c.rose, halo: '#000', a: gone || left ? 'right' : 'left' }); }
      }
    };
  };

  /* ---------- zoom in on energy until the steps show ---------- */
  L.sims.zoom = lab => {
    const ALL = { mol: 6, swing: 4.52e35 }, SAY = ['', 'Smooth. No steps in sight.', 'Still smooth. At this zoom an atom would look one meter wide.', 'Still smooth. A single proton would now look as tall as a person.', 'Still smooth. That proton would now be about 170 km across.', 'Still smooth. The proton would be 40 times wider than the distance from here to the Moon.', 'Still smooth. Light would need two months to cross the proton.', 'There they are.']; let ball = 0, dir = 1, t = 0, hop = 0, seen = 0, flash = 0;
    const steps = () => lab.v.what === 'mol' ? ALL.mol : ALL.swing / Math.pow(10, 5 * lab.v.z);
    return {
      start() { lab.v.z = 0; lab.enable('in', false); },
      controls: [{ k: 'what', type: 'pick', name: 'Look at the energy of', def: 'mol', options: [['mol', 'a molecule'], ['swing', 'a child on a swing']] }, { k: 'in', type: 'button', name: 'Zoom in 100,000 times', main: true, press: () => { if (lab.v.z < 7) { lab.v.z++; flash = 1; ball = .35; lab.note(SAY[lab.v.z]); lab.say(SAY[lab.v.z]); if (lab.v.z === 7) { lab.enable('in', false); lab.hit('swing'); } } } }],
      change(k) { if (k !== 'what') return; lab.v.z = 0; ball = 0; hop = 0; lab.enable('in', lab.v.what === 'swing'); lab.note(lab.v.what === 'swing' ? 'The swing goes back and forth 0.40 times per second and holds 120 J.' : ''); },
      tasks: [
        { id: 'mol', ask: 'Watch the molecule. Where can the ball rest?', when: () => lab.v.what === 'mol' && seen > 3, hold: 0, say: 'Only on a step. The molecule can have this much energy or that much, and nothing in between.' },
        { id: 'swing', ask: 'Now look at the swing, and zoom in until you see its steps.', say: 'It took a zoom of 10^{35}. If the whole staircase were as tall as the visible universe is wide, one step would be as high as a strand of DNA is wide.' }
      ],
      height: w => w < 600 ? 300 : 330,
      describe: () => { const n = steps(); return n > 200 ? 'The energy of the swing looks like a smooth ramp at a zoom of 10 to the power ' + 5 * lab.v.z : 'A staircase of energies with ' + Math.round(n) + ' steps. A ball rests only on the steps.'; },
      tick(dt) {
        t += dt; if (lab.v.what === 'mol') seen += dt; flash = Math.max(0, flash - dt * 1.8); const n = steps();
        if (n > 200) { ball += dir * dt * .22; if (ball > .97) { ball = .97; dir = -1; } if (ball < .03) { ball = .03; dir = 1; } } else if (t > .9) { t = 0; hop = Math.max(0, Math.min(Math.floor(n) - 1, hop + (Math.random() < .55 ? 1 : -1))); }
        return true;
      },
      draw(g, w, h) {
        const n = steps(), x0 = w < 600 ? 20 : 60, x1 = w - x0, y0 = h - 40, y1 = 52, X = u => x0 + (x1 - x0) * u, Y = u => y0 + (y1 - y0) * u; D.arrow(g, x0 - 2, y0 + 12, x0 - 2, y1 - 18, D.c.dim, 1.6); D.text(g, 'energy', x0 + 9, y1 - 14, { s: 13 });
        g.beginPath(); g.moveTo(x0, y0); if (n > 200) g.lineTo(X(1), Y(1)); else for (let i = 0; i < n; i++) { const a = i / n, b = Math.min(1, (i + 1) / n); g.lineTo(X(a), Y(a)); g.lineTo(X(b), Y(a)); if (b < 1) g.lineTo(X(b), Y(b)); }
        g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); g.lineTo(X(1), y0); g.closePath(); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill();
        const u = n > 200 ? ball : (hop + .5) / n, v = n > 200 ? ball : hop / n; g.globalCompositeOperation = 'lighter'; D.glow(g, X(u), Y(v) - 10, 34, L.rgb(680), .7); g.globalCompositeOperation = 'source-over'; D.dot(g, X(u), Y(v) - 10, 9, '#ffb3a8'); D.dot(g, X(u) - 2.5, Y(v) - 12.5, 3, '#fff');
        if (lab.v.what === 'swing') { const e = 5 * lab.v.z, s = e ? 'zoom: 10' : 'no zoom yet'; D.text(g, s, w - x0 - (e ? 26 : 0), y0 - 16, { s: 21, b: 700, f: D.HEAD, c: '#fff', a: 'right' }); if (e) D.text(g, String(e), w - x0 - 24, y0 - 25, { s: 15, b: 700, f: D.HEAD, c: '#fff' }); }
        if (flash > 0) { const k = 1 - flash; g.strokeStyle = 'rgba(111,227,255,' + flash + ')'; g.lineWidth = 2; g.strokeRect(w / 2 * (1 - k), h / 2 * (1 - k), w * k, h * k); }
      }
    };
  };

  /* three staircases and what the heat can reach */
  const stairs = d => L.figure(d, {
    dark: true, label: 'Three energy staircases side by side. The infrared steps are low and many of them are within reach of the heat. The first red step is just within reach. The first ultraviolet step is far too high.', height: w => w < 520 ? 230 : 250,
    cap: 'The orange haze shows how much energy the heat can give. It reaches several infrared steps and just touches the first red one. The first ultraviolet step is far out of reach.',
    draw(g, w, h) {
      const base = h - 36, k = (h - 74) / 6.2, cw = w / 3; [['infrared', .75], ['red', 1.9], ['ultraviolet', 5.6]].forEach(([name, st], i) => {
        const x = cw * i + cw * .14, ww = cw * .72; g.fillStyle = D.fade(g, 0, base, 0, base - 2.7 * k, ['rgba(255,150,50,.75)', 'rgba(255,130,40,0)']); g.fillRect(x, base - 2.7 * k, ww, 2.7 * k);
        g.beginPath(); g.moveTo(x, base); const n = Math.floor(6.2 / st); for (let j = 0; j <= n; j++) { const a = x + ww * j / (n + 1), b = x + ww * (j + 1) / (n + 1); g.lineTo(a, base - j * st * k); g.lineTo(b, base - j * st * k); } g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); D.line(g, x, base, x + ww, base, D.c.dim, 1);
        D.text(g, name, x + ww / 2, base + 18, { a: 'center', s: 14, b: 600, c: '#fff' });
      }); D.text(g, 'energy', 12, 16, { s: 13 }); D.arrow(g, 7, base, 7, 10, D.c.dim, 1.4);
    }
  });

  const NEON = [[585.2, 1], [588.2, .5], [594.5, .6], [603, .5], [607.4, .7], [614.3, .8], [621.7, .5], [626.6, .7], [633.4, .7], [640.2, 1], [650.7, .8], [659.9, .6], [667.8, .6], [692.9, .5], [703.2, .7]];

  L.stop({
    id: 'steps', n: 1, nm: 660, title: 'Energy comes in steps', why: 'Why does hot metal glow red, and not ultraviolet?', secs: ['29.1'], min: 15,
    gist: 'Energy comes in steps of size *hf*. You don\u2019t notice them on a swing, but they decide what a hot piece of metal looks like.',
    blocks: [
      { t: 'guess', ask: 'You heat a piece of metal until it glows. Then you keep heating it. What happens to the glow?', a: 1, options: [
        { t: 'It stays red and only gets brighter.', say: 'It does get brighter, but the color changes too: from red to orange to yellow-white.' },
        { t: 'It turns from red to orange to yellow-white.', say: 'Yes. More heat adds more of the shorter wavelengths, so the color moves from red toward white.' },
        { t: 'It starts blue and turns red when it gets very hot.', say: 'It is the other way around. Red is the coolest glow, and blue light takes much more heat.' }] },

      { t: 'lab', sim: 'glow', title: 'Heat it up', intro: 'Drag the temperature. The ball shows what your eyes would see, and the graph shows how its light is spread over the wavelengths. The graph is always drawn to the same height. Really a hotter ball gives off more light at every wavelength.' },

      { t: 'text', title: 'What Planck noticed', verdict: true, body: [
        '<p>In 1900 Max Planck found a formula that fits the real curve. It only worked if he made a strange assumption. The atoms in a hot object vibrate, and their energy can\u2019t have just any value. It goes up in equal steps, like a staircase and not like a ramp.</p>',
        '<div class="eq">\u0394*E* = *hf* <small>One step is Planck\u2019s constant times the frequency of the vibration. *h* = 6.63 \u00d7 10^{\u221234} J\u00b7s</small></div>',
        '<p>That fixes the old theory\u2019s problem. A short wavelength means a high frequency, and a high frequency means tall steps. The heat in the metal is enough for the low steps of infrared light and, when it is hot enough, of red light. The first ultraviolet step is too high to climb, so almost no ultraviolet comes out.</p>',
        stairs,
        '<p>The full list of allowed energies is *E* = (*n* + \u00bd)*hf*, with *n* = 0, 1, 2 and so on. For most problems you only need the size of one step.</p>'] },

      { t: 'lab', sim: 'zoom', nav: 'Zoom in', title: 'So where are the steps on a swing?', intro: 'A child on a swing goes back and forth too, so the swing\u2019s energy should also come in steps. The ball shows how much energy there is right now.' },

      { t: 'example', title: 'How tall is one step?', ask: 'The two atoms in a carbon monoxide molecule vibrate 6.42 \u00d7 10^{13} times per second. How big is one energy step, in electron volts?', steps: [
        ['Write down what you know.', '*f* = 6.42 \u00d7 10^{13} Hz, &nbsp; *h* = 6.63 \u00d7 10^{\u221234} J\u00b7s'],
        ['One step is *hf*.', '\u0394*E* = (6.63 \u00d7 10^{\u221234} J\u00b7s)(6.42 \u00d7 10^{13} Hz) = 4.26 \u00d7 10^{\u221220} J'],
        ['A joule is far too big a unit for one molecule. Change to electron volts: 1 eV is 1.60 \u00d7 10^{\u221219} J, so divide.', '\u0394*E* = ' + L.frac('4.26 \u00d7 10^{\u221220} J', '1.60 \u00d7 10^{\u221219} J/eV') + ' = 0.266 eV'],
        ['Does that make sense? Table 29.1 in the book says that vibrating molecules have energies of about 0.1 eV, so yes, this is the right size.', '']] },

      { t: 'faded', ask: 'The atoms in a hydrogen chloride molecule vibrate at 8.66 \u00d7 10^{13} Hz. Fill in the missing numbers.', lines: [
        { line: 'One step in joules, \u0394*E* = *hf*:', ans: K.h * 8.66e13, unit: 'J', sci: true, hint: 'Multiply 6.63 \u00d7 10^{\u221234} by 8.66 \u00d7 10^{13}. Multiply the front numbers and add the powers of ten.', steps: ['\u0394*E* = *hf* = (6.63 \u00d7 10^{\u221234})(8.66 \u00d7 10^{13})', '6.63 \u00d7 8.66 = 57.4, and 10^{\u221234} \u00d7 10^{13} = 10^{\u221221}', 'So \u0394*E* = 57.4 \u00d7 10^{\u221221} J = 5.74 \u00d7 10^{\u221220} J'] },
        { line: 'The same step in electron volts:', ans: K.h * 8.66e13 / K.e, unit: 'eV', traps: [[K.h * 8.66e13 * K.e, 'You multiplied by 1.60 \u00d7 10^{\u221219}. To go from joules to electron volts, divide.']], hint: 'Divide your answer in joules by 1.60 \u00d7 10^{\u221219}.', steps: ['5.74 \u00d7 10^{\u221220} \u00f7 (1.60 \u00d7 10^{\u221219}) = 0.359'], say: 'Right. Hydrogen is light, so this molecule vibrates faster than carbon monoxide and its steps are taller.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const a = r.step(2, 9.5, .1), f = a * 1e13; return { ask: 'The atoms in a molecule vibrate at ' + a.toFixed(1) + ' \u00d7 10^{13} Hz. How big is one energy step, in eV?', ans: K.hev * f, unit: 'eV', traps: [[f / K.hev, 'You divided. One step is *h* times *f*.']], hint: 'Use *h* = 4.14 \u00d7 10^{\u221215} eV\u00b7s, and you get electron volts directly.', steps: ['\u0394*E* = *hf*, with *h* = 4.14 \u00d7 10^{\u221215} eV\u00b7s', '\u0394*E* = (4.14 \u00d7 10^{\u221215} eV\u00b7s)(' + a.toFixed(1) + ' \u00d7 10^{13} Hz) = ' + L.num(K.hev * f) + ' eV'] }; }
        if (k % 3 === 1) { const E = r.step(.12, .45, .01); return { ask: 'A molecule has energy steps of ' + E.toFixed(2) + ' eV. How many times per second do its atoms vibrate?', ans: E / K.hev, unit: 'Hz', sci: true, traps: [[E / K.h, 'With an energy in eV, use Planck\u2019s constant in eV\u00b7s: 4.14 \u00d7 10^{\u221215}.'], [K.hev / E, 'That is upside down. From \u0394*E* = *hf* you get *f* = \u0394*E*/*h*.'], [K.hev * E, 'You multiplied. From \u0394*E* = *hf* you get *f* = \u0394*E*/*h*.']], hint: 'From \u0394*E* = *hf* you get *f* = \u0394*E*/*h*. Use *h* = 4.14 \u00d7 10^{\u221215} eV\u00b7s.', steps: ['\u0394*E* = *hf*, so *f* = \u0394*E*/*h*', '*f* = ' + E.toFixed(2) + ' eV \u00f7 (4.14 \u00d7 10^{\u221215} eV\u00b7s) = ' + L.sci(E / K.hev) + ' Hz'] }; }
        const f = r.step(1.5, 5, .5), E = r.step(.1, .9, .05), n = E / (K.h * f); return { ask: 'A weight on a spring bounces ' + f.toFixed(1) + ' times per second with an energy of ' + E.toFixed(2) + ' J. How many energy steps is that?', ans: n, unit: 'steps', sci: true, traps: [[E / K.h, 'You left out the frequency. One step is *hf*, not only *h*.'], [K.h * f / E, 'That is upside down. Divide the whole energy by the size of one step.'], [K.h * f, 'That is the size of one step in joules. Now divide the energy by it.']], hint: 'First find one step, *hf*, in joules. Then see how many of them fit into the energy.', steps: ['One step: *hf* = (6.63 \u00d7 10^{\u221234})(' + f.toFixed(1) + ') = ' + L.sci(K.h * f) + ' J', 'Number of steps: ' + E.toFixed(2) + ' \u00f7 (6.63 \u00d7 10^{\u221234} \u00d7 ' + f.toFixed(1) + ') = ' + L.sci(n)], say: 'Right. With that many steps, the energy looks perfectly smooth.' };
      } },

      { t: 'check', qs: [
        { ask: 'A guitar string vibrates at 440 Hz and a molecule at 10^{13} Hz. Which one has the bigger energy steps?', a: 0, options: [
          ['The molecule', 'Right. One step is *hf*, so the faster vibration has the taller steps.'],
          ['The guitar string', 'The string has more energy in total, but the size of one step depends only on the frequency.'],
          ['They are equal, because *h* is always the same', '*h* is the same, but the step is *h* times *f*, and the frequencies are very different.']] },
        { ask: 'An atom can change its energy only in steps. Why has nobody ever seen such steps in the energy of a swing?', a: 1, options: [
          ['A swing doesn\u2019t have any. Only atoms do.', 'It has them too. Everything that vibrates has them.'],
          ['They are there, but far too small to notice.', 'Right. *h* is tiny, so at low frequencies the steps are tiny too.'],
          ['A swing moves too fast.', 'It is very slow, and that is why its steps are so small: a step is *hf*.']] },
        { ask: 'The light of a neon tube goes through a diffraction grating. You get separate bright lines with darkness between them. What does this tell you?', pic: () => L.stripPic(NEON, 'Separate bright lines, most of them orange and red, on a black strip'), a: 2, options: [
          ['The gas is very hot.', 'Hot things such as a light bulb give a smooth band of colors. This light has gaps.'],
          ['The grating swallowed the other colors.', 'A grating lets every color through. These colors were never in the light.'],
          ['The atoms in the gas can only change their energy by certain amounts.', 'Right. Each line is one amount of energy. This is the clue that leads to the hydrogen atom.']] }] },

      { t: 'book', secs: ['29.1'], look: ['Figure 29.3: the same curves, but not drawn to the same height. There you see how much more light a hotter object gives off.', 'The correspondence principle: why big things don\u2019t seem to have energy steps.'], q: { ask: 'Figure 29.5 shows the separate lines in the light of one gas. Which gas is it?', a: 1, options: [
        ['Hydrogen', 'Not this figure. Hydrogen comes in chapter 30.'], ['Oxygen', 'Right, you found it.'], ['Neon', 'Not in this figure. Look at the caption of Figure 29.5.'], ['Helium', 'Not in this figure. Look at the caption of Figure 29.5.']] } },

      { t: 'tell', ask: 'A friend asks: \u201cWhy did Planck need energy steps?\u201d Explain it in two or three sentences.', model: 'The old theory let atoms vibrate with any energy, and it predicted endless ultraviolet light from everything warm. That never happens. Planck said that the energy goes up in steps of *hf*. High frequencies have steps that are too tall for the heat to climb, so very little ultraviolet light comes out.', points: ['The old theory failed at short wavelengths (ultraviolet).', 'Energy goes in steps of size *hf*.', 'A higher frequency means a taller step.'] }
    ]
  });
})();
