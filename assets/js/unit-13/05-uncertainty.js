/* Stop 5. The uncertainty principle. OpenStax 29.7 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k, el = L.el, Q = K.h / (4 * Math.PI); /* h/4pi = 5.28e-35 J s */
  const micro = x => L.num(x, 2) + '\u00a0\u00b5m';

  /* Electrons with a wavelength of 0.05 nm go through a gap and hit a screen 24 cm behind it. */
  L.sims.squeeze = lab => {
    const SPREAD = .05e-3 * .24e6 / (4 * Math.PI); /* micrometers squared: the spot grows by SPREAD/gap */
    const spot = x => Math.hypot(x, SPREAD / x), dp = x => Q / (x * 1e-6); let t = 0, view, box;
    const pts = () => lab.memo.pts = lab.memo.pts || [];
    const graph = (g, w, h) => {
      const o = { x: 48, y: 30, w: w - 48 - 14, h: h - 30 - 42 }, ax = D.axes(g, { ...o, lx: true, ly: true, xr: [.03, 20], yr: [2e-30, 2e-27], xt: [.03, .1, .3, 1, 3, 10], yt: [1e-29, 1e-28, 1e-27], fy: () => '', xl: 'gap \u0394x (\u00b5m)', yl: 'sideways momentum \u0394p (kg\u00b7m/s)', yo: 42, s: 12.5 });
      [-29, -28, -27].forEach(e => { D.text(g, '10', o.x - 22, ax.Y(10 ** e) + 2, { a: 'right', s: 12.5 }); D.text(g, '\u2212' + -e, o.x - 21, ax.Y(10 ** e) - 5, { s: 12 }); });
      g.save(); g.beginPath(); g.rect(o.x, o.y, o.w, o.h); g.clip(); g.beginPath(); g.moveTo(ax.X(.03), ax.Y(dp(.03))); g.lineTo(ax.X(20), ax.Y(dp(20))); g.lineTo(ax.X(20), o.y + o.h); g.lineTo(o.x, o.y + o.h); g.lineTo(o.x, ax.Y(dp(.03))); g.closePath(); g.fillStyle = 'rgba(255,122,128,.13)'; g.fill(); g.restore(); D.text(g, 'both small', o.x + 12, o.y + o.h - 30, { s: 13, b: 600, c: '#ffb3b6' }); D.text(g, 'nobody gets in here', o.x + 12, o.y + o.h - 14, { s: 12.5, c: '#ffb3b6' });
      D.line(g, ax.X(lab.v.x), o.y, ax.X(lab.v.x), o.y + o.h, D.c.line, 1); pts().forEach(x => { D.dot(g, ax.X(x), ax.Y(dp(x)), 5.5, D.c.beam); D.ring(g, ax.X(x), ax.Y(dp(x)), 6.5, '#07070d', 2); }); D.ring(g, ax.X(lab.v.x), ax.Y(dp(lab.v.x)), 7, '#fff', 2);
    };
    return {
      start() { box.hidden = false; }, change() { if (view) view.paint(); },
      controls: [{ k: 'x', name: 'Width of the gap, \u0394*x*', min: .03, max: 20, log: true, def: 12, show: micro },
        { k: 'rec', type: 'button', name: 'Record this gap', main: true, press: () => { const x = lab.v.x, p = pts(); if (p.some(q => Math.max(q / x, x / q) < 1.9)) { lab.note('You have a point close to this one. Try a gap that is at least twice as wide or half as wide.', 'no'); return; } p.push(x); lab.save(); view.paint(); lab.drawTasks(); lab.note('Recorded: \u0394*x* = ' + micro(x) + ', \u0394*p* = ' + L.sci(dp(x), 2) + ' kg\u00b7m/s.', 'ok'); if (p.length >= 3) lab.hit('three'); } },
        { k: 'no', type: 'button', name: 'It can\u2019t be done', press: () => { if (pts().length < 3) { lab.note('Record three gaps first. Then decide.', 'no'); return; } lab.hit('cant'); lab.note('', ''); } }],
      meters: [{ name: 'Spot on the screen', val: () => micro(spot(lab.v.x)) }, { name: 'Sideways momentum, \u0394*p*, in kg\u00b7m/s', val: () => L.sci(dp(lab.v.x), 2) }, { name: '\u0394*x* times \u0394*p*, in J\u00b7s', val: () => L.sci(Q, 2) }],
      tasks: [
        { id: 'thin', ask: 'Make the spot on the screen as thin as you can.', when: () => spot(lab.v.x) < 1.47, hold: .9, hint: 'Make the gap narrower in small steps, and watch the number for the spot.', say: 'About 1.4 \u00b5m is the best you can do. With a narrower gap the spot gets wider again.' },
        { id: 'fan', ask: 'Squeeze the electrons through a gap of less than 0.1 \u00b5m. What does the beam do?', when: () => lab.v.x <= .1, hold: 1, say: 'It fans out. You now know very well where each electron went through, but you no longer know in which direction it goes on.' },
        { id: 'three', ask: 'Record three very different gaps. Look at the graph.', count: () => Math.min(3, pts().length) + ' of 3', hint: 'Take for example 5, 0.5 and 0.05 \u00b5m.', say: 'All three lie on the edge of the red corner. Half the \u0394*x* always comes with twice the \u0394*p*.' },
        { id: 'cant', ask: 'Try to get into the red corner, where \u0394*x* and \u0394*p* are both small. Press the button when you have made up your mind.', say: 'Right. The two multiplied never come out below 5.3 \u00d7 10^{\u221235} J\u00b7s. That number is *h*/4\u03c0, and no machine will ever beat it.' }
      ],
      height: w => w < 600 ? 290 : 350,
      extra(side) { const d = el('div', {}); box = el('div', { class: 'data' }, d); side.append(box); view = L.canvas(d, () => 250, graph, 'Graph of the momentum uncertainty against the width of the gap, both on scales of powers of ten. All points lie on a falling straight line. The corner where both are small is marked as impossible.'); },
      describe: () => 'Electrons go through a gap of ' + L.num(lab.v.x, 2) + ' micrometers. The spot on the screen is ' + L.num(spot(lab.v.x), 2) + ' micrometers wide. ' + (lab.v.x < .7 ? 'The beam fans out behind the gap.' : lab.v.x > 1.6 ? 'The beam goes straight through.' : 'The beam is as thin as it gets.'),
      tick(dt) { t += dt; return true; },
      draw(g, w, h) {
        const sm = w < 600, x = lab.v.x, cy = h * .47, k = (h * .4) / 42, gx = w * .3, sx = sm ? w - 86 : w * .82, half = Math.max(1.2, x * k), sig = u => Math.hypot(x, SPREAD / x * u), top = 26, bot = h * .94 - 20;
        g.save(); g.beginPath(); g.rect(0, top, w, bot - top); g.clip(); g.globalCompositeOperation = 'lighter';
        g.fillStyle = 'rgba(111,227,255,.13)'; g.fillRect(0, top, gx, bot - top); for (let q = (t * 42) % 14; q < gx - 4; q += 14) D.line(g, q, top, q, bot, 'rgba(111,227,255,.22)', 1.3);
        [2, 1.4, .8].forEach((m, i) => { g.beginPath(); g.moveTo(gx, cy - half * Math.min(1, m)); for (let u = 0; u <= 1.001; u += .05) g.lineTo(gx + (sx - gx) * u, cy - Math.max(1, sig(u) * k * m)); for (let u = 1; u >= -.001; u -= .05) g.lineTo(gx + (sx - gx) * u, cy + Math.max(1, sig(u) * k * m)); g.closePath(); g.fillStyle = 'rgba(111,227,255,' + [.1, .16, .3][i] * Math.min(1, .35 + 1.4 / sig(1) * 3) + ')'; g.fill(); }); g.restore();
        [[top, cy - half], [cy + half, bot]].forEach(([a, b]) => D.box(g, gx - 5, a, 10, Math.max(0, b - a), 1, '#8b90a8'));
        /* the screen with the spot */
        D.box(g, sx, top, sm ? 26 : 38, bot - top, 2, '#04060b', '#4a4e66', 1.4); const s1 = spot(x) * k, sw = (sm ? 26 : 38) - 3; g.save(); g.beginPath(); g.rect(sx, top, sw + 3, bot - top); g.clip(); g.fillStyle = D.fade(g, 0, cy - 2.6 * s1 - 1, 0, cy + 2.6 * s1 + 1, ['rgba(180,245,255,0)', 'rgba(180,245,255,.16)', 'rgba(210,250,255,.95)', 'rgba(180,245,255,.16)', 'rgba(180,245,255,0)']); g.fillRect(sx + 1.5, cy - 2.6 * s1 - 1, sw, 5.2 * s1 + 2); g.restore();
        const bx = sx + (sm ? 34 : 48), y1 = Math.max(top, cy - s1), y2 = Math.min(bot, cy + s1); D.line(g, bx, y1, bx, y2, '#fff', 2); D.line(g, bx - 4, y1, bx + 4, y1, '#fff', 2); D.line(g, bx - 4, y2, bx + 4, y2, '#fff', 2); D.text(g, micro(spot(x)), sm ? w - 5 : bx + 9, sm ? Math.max(top + 8, y1 - 13) : cy, { s: 13, b: 600, c: '#fff', a: sm ? 'right' : 'left', halo: '#000' });
        D.text(g, 'electrons', 12, 13, { s: 13 }); D.text(g, 'gap', gx, 13, { a: 'center', s: 13 }); D.text(g, 'screen', sx + sw / 2, 13, { a: 'center', s: 13 });
      }
    };
  };

  /* Add up waves with slightly different wavelengths: the sum gets short, so its place is known, but its wavelength is not. */
  const mixer = d => {
    let n = 1; const wrap = el('div', {}); d.append(wrap);
    const f = L.figure(wrap, {
      dark: true, height: w => w < 520 ? 150 : 160, label: 'A wave. With one wavelength it is spread out evenly. With many wavelengths added together it becomes one short pulse.', cap: 'Add waves of different wavelengths. The more they differ, the shorter the pulse gets.',
      draw(g, w, h) {
        const cy = h * .55, A = h * .36, k0 = 2 * Math.PI * 14 / w, s = (n - 1) / 20 * .55, a = []; for (let x = 0; x <= w; x += 1.5) { let y = 0; for (let i = 0; i < n; i++) { const q = n === 1 ? 0 : 2 * i / (n - 1) - 1; y += Math.cos(k0 * (1 + s * q) * (x - w / 2)) * Math.exp(-1.6 * q * q); } let m = 0; for (let i = 0; i < n; i++) { const q = n === 1 ? 0 : 2 * i / (n - 1) - 1; m += Math.exp(-1.6 * q * q); } a.push([x, cy - A * y / m]); }
        D.line(g, 0, cy, w, cy, D.c.line, 1); D.path(g, a, D.c.beam, 2); D.text(g, n === 1 ? 'Exact wavelength. The electron could be anywhere.' : n < 7 ? 'A few wavelengths. The electron is somewhere in the middle.' : 'Many wavelengths. The electron is right here.', w / 2, 15, { a: 'center', s: 14, b: 600, c: '#fff', max: w - 20 });
      }
    });
    const out = el('output', {}), r = el('input', { type: 'range', min: 1, max: 21, step: 1, value: 1, 'aria-label': 'Number of wavelengths added', oninput: () => { n = +r.value; put(); } }), put = () => { r.style.setProperty('--at', (n - 1) * 5 + '%'); out.textContent = n + (n === 1 ? ' wavelength' : ' wavelengths'); r.setAttribute('aria-valuetext', out.textContent); f.view.paint(); };
    wrap.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  L.stop({
    id: 'uncertainty', n: 5, nm: 541, title: 'The limit nobody can beat', why: 'Can you know exactly where an electron is and exactly how it moves?', secs: ['29.7'], min: 20,
    gist: 'The better you know where an electron is, the less you know how it moves. \u0394*x* times \u0394*p* is never less than *h*/4\u03c0.',
    blocks: [
      { t: 'recall', from: 'From stop 4', q: { ask: 'Suppose you know the wavelength of an electron exactly. What else do you know exactly?', a: 0, options: [['Its momentum', 'Right. *p* = *h*/*\u03bb*, so an exact wavelength means an exact momentum.'], ['Its position', 'A wave with one exact wavelength is spread out everywhere. So where is the electron?'], ['Both its momentum and its position', 'The momentum, yes. But a wave with one exact wavelength is spread out everywhere.']] } },

      { t: 'guess', ask: 'You send a beam of electrons through a gap onto a screen. Then you make the gap narrower and narrower. What happens to the spot on the screen?', a: 1, options: [
        { t: 'It gets thinner and thinner.', say: 'That works at first. But below about 1 \u00b5m the spot grows again, and nothing you do stops it.' },
        { t: 'It gets thinner at first, and then wider again.', say: 'Yes. Below about 1 \u00b5m, a narrower gap makes a wider spot.' },
        { t: 'It gets dimmer but keeps its width.', say: 'It does get dimmer. But its width changes too: first it shrinks, then it grows.' }] },

      { t: 'lab', sim: 'squeeze', title: 'Squeeze the beam', intro: 'Electrons fly in from the left and go through a gap. The gap tells you where each electron is. If all of them flew straight on, the spot would be as wide as the gap. A wider spot shows that their direction has become uncertain. The sign \u0394 here means \u201chow uncertain\u201d.' },

      { t: 'text', title: 'A limit in nature', verdict: true, body: [
        '<p>In 1927 Werner Heisenberg found the rule behind this. It is called the <b>uncertainty principle</b>.</p>',
        '<div class="eq">\u0394*x* \u0394*p* \u2265 ' + L.frac('*h*', '4\u03c0') + ' <small>\u0394*x* is how uncertain the position is, and \u0394*p* how uncertain the momentum is. *h*/4\u03c0 = 5.28 \u00d7 10^{\u221235} J\u00b7s</small></div>',
        '<p>Better instruments don\u2019t help. The reason is that the electron travels as a wave. A wave with one exact wavelength, and so one exact momentum, is spread out everywhere. To get a wave that sits in one place, you have to add many different wavelengths. Try it:</p>',
        mixer,
        '<p>Energy and time have the same kind of limit. Something that lasts only a short time \u0394*t* can\u2019t have an exact energy:</p><div class="eq">\u0394*E* \u0394*t* \u2265 ' + L.frac('*h*', '4\u03c0') + '</div>'] },

      { t: 'example', title: 'An electron in an atom', ask: 'An electron inside an atom is somewhere within about 0.10 nm. What is the smallest possible uncertainty of its velocity?', steps: [
        ['Start with the smallest \u0394*p* the rule allows.', '\u0394*p* = ' + L.frac('*h*', '4\u03c0 \u0394*x*') + ' = ' + L.frac('6.63 \u00d7 10^{\u221234} J\u00b7s', '4\u03c0 (1.0 \u00d7 10^{\u221210} m)') + ' = 5.28 \u00d7 10^{\u221225} kg\u00b7m/s'],
        ['Momentum is mass times velocity, so divide by the mass of the electron.', '\u0394*v* = ' + L.frac('5.28 \u00d7 10^{\u221225}', '9.11 \u00d7 10^{\u221231}') + ' = 5.8 \u00d7 10^{5} m/s'],
        ['That is 580 kilometers per second. An electron that is locked inside an atom can never sit still.', '']] },

      { t: 'faded', ask: 'You measure where a baseball is, to within 1.0 \u00b5m (1.0 \u00d7 10^{\u22126} m). Its mass is 0.145 kg.', lines: [
        { line: 'The smallest possible uncertainty of its momentum:', ans: Q / 1e-6, unit: 'kg\u00b7m/s', sci: true, traps: [[K.h / 1e-6, 'You left out the 4\u03c0.'], [K.h / (4 * 1e-6), 'You divided by 4 but not by \u03c0.'], [K.h / (2 * Math.PI * 1e-6), 'It is 4\u03c0 at the bottom, not 2\u03c0.']], hint: '\u0394*p* = *h* divided by (4\u03c0 times \u0394*x*). Put brackets around the whole bottom part in your calculator.', steps: ['\u0394*p* = 6.63 \u00d7 10^{\u221234} \u00f7 (4\u03c0 \u00d7 1.0 \u00d7 10^{\u22126})', '= 5.28 \u00d7 10^{\u221229} kg\u00b7m/s'] },
        { line: 'The smallest possible uncertainty of its velocity:', ans: Q / 1e-6 / .145, unit: 'm/s', sci: true, traps: [[Q / 1e-6 * .145, 'You multiplied by the mass. Divide.'], [Q / 1e-6 / K.me, 'That is for an electron. The mass of the ball is 0.145 kg.']], hint: 'Divide the momentum by the mass of the ball.', steps: ['\u0394*v* = 5.28 \u00d7 10^{\u221229} \u00f7 0.145 = 3.64 \u00d7 10^{\u221228} m/s'], say: 'Right. In the whole age of the universe, a ball with this speed would move by about the width of one atom. That is why nobody notices the limit in a ball game.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const x = r.step(.05, .95, .05), p = Q / (x * 1e-9); return { ask: 'The position of an electron is known to within ' + x.toFixed(2) + ' nm. What is the smallest possible uncertainty of its momentum?', ans: p, unit: 'kg\u00b7m/s', sci: true, traps: [[K.h / (x * 1e-9), 'You left out the 4\u03c0.'], [Q / x, 'You left \u0394*x* in nm. Change it to meters.'], [K.h / 4 * Math.PI / (x * 1e-9), 'Your calculator multiplied by \u03c0. Put 4\u03c0 in brackets.']], hint: '\u0394*p* = *h*/(4\u03c0 \u0394*x*), with \u0394*x* in meters.', steps: ['\u0394*x* = ' + x.toFixed(2) + ' \u00d7 10^{\u22129} m', '\u0394*p* = 6.63 \u00d7 10^{\u221234} \u00f7 (4\u03c0 \u00d7 ' + x.toFixed(2) + ' \u00d7 10^{\u22129}) = ' + L.sci(p) + ' kg\u00b7m/s'] }; }
        if (k % 3 === 1) { const v = r.step(100, 950, 50), x = Q / (K.me * v); return { ask: 'The velocity of an electron is known to within ' + v + ' m/s. How well can its position be known at best?', ans: x, unit: 'm', sci: true, traps: [[Q / v, 'You left out the mass. \u0394*p* is *m* times \u0394*v*.'], [K.h / (K.me * v), 'You left out the 4\u03c0.'], [K.me * v, 'That is \u0394*p*. Now use \u0394*x* = *h*/(4\u03c0 \u0394*p*).']], hint: 'First \u0394*p* = *m* \u0394*v*, then \u0394*x* = *h*/(4\u03c0 \u0394*p*).', steps: ['\u0394*p* = (9.11 \u00d7 10^{\u221231})(' + v + ') = ' + L.sci(K.me * v) + ' kg\u00b7m/s', '\u0394*x* = 6.63 \u00d7 10^{\u221234} \u00f7 (4\u03c0 \u00d7 9.11 \u00d7 10^{\u221231} \u00d7 ' + v + ') = ' + L.sci(x) + ' m'] }; }
        const t = r.step(1.5, 9.5, .5), E = K.hev / (4 * Math.PI * t * 1e-15); return { ask: 'An atom stays in an excited state for only ' + t.toFixed(1) + ' \u00d7 10^{\u221215} s. What is the smallest possible uncertainty of its energy, in eV?', ans: E, unit: 'eV', traps: [[K.hev / (t * 1e-15), 'You left out the 4\u03c0.'], [K.hev * 1e15 * t / (4 * Math.PI), 'You multiplied by the time. Divide by it.']], hint: '\u0394*E* = *h*/(4\u03c0 \u0394*t*). Use *h* = 4.14 \u00d7 10^{\u221215} eV\u00b7s.', steps: ['\u0394*E* = *h*/(4\u03c0 \u0394*t*) with *h* = 4.14 \u00d7 10^{\u221215} eV\u00b7s', '\u0394*E* = 4.14 \u00d7 10^{\u221215} \u00f7 (4\u03c0 \u00d7 ' + t.toFixed(1) + ' \u00d7 10^{\u221215}) = ' + L.num(E) + ' eV'], say: 'Right. The shorter a state lasts, the more its energy is smeared out.' };
      } },

      { t: 'check', qs: [
        { ask: 'Why can\u2019t anybody know the position and the momentum of an electron exactly at the same time?', a: 2, options: [['The instruments are not good enough yet.', 'A perfect instrument would hit the same limit.'], ['The electron is too fast to follow.', 'The limit is the same for slow electrons.'], ['The electron travels as a wave, and a wave in one exact spot has no exact wavelength.', 'Right. The limit comes from the wave itself.']] },
        { ask: 'You make the uncertainty \u0394*x* of the position of an electron three times smaller. What happens to the smallest possible uncertainty \u0394*p* of its momentum?', a: 0, options: [['It gets three times bigger.', 'Right. The two multiplied stay at *h*/4\u03c0.'], ['It gets three times smaller.', 'Then both would shrink, and their product would drop below *h*/4\u03c0.'], ['It stays the same.', 'Then the product would drop below *h*/4\u03c0.']] },
        { ask: 'Police radar measures where a car is and how fast it goes, both very well. Does that break the uncertainty principle?', a: 1, options: [['Yes, but the principle only holds for electrons.', 'It holds for everything, cars too.'], ['No. For a car the limit is far too small to matter.', 'Right. *h* is so tiny that the limit means nothing for something as heavy as a car.'], ['No, because radar uses waves.', 'The kind of instrument does not matter. Think about how small *h* is.']] }] },

      { t: 'book', secs: ['29.7'], look: ['The pictures of electrons landing dot by dot. You made one of these yourself.', 'The version of the rule with energy and time.'], q: { ask: 'The first example works out the uncertainty of the velocity of an electron that is known to within 0.0100 nm. What does it get?', ans: 5.79e6, tol: .012, unit: 'm/s', sci: true, hint: 'It is Example 29.8. The velocity comes at the end of part (a).', steps: ['\u0394*p* = 6.63 \u00d7 10^{\u221234} \u00f7 (4\u03c0 \u00d7 0.0100 \u00d7 10^{\u22129}) = 5.276 \u00d7 10^{\u221224} kg\u00b7m/s', '\u0394*v* = 5.276 \u00d7 10^{\u221224} \u00f7 (9.11 \u00d7 10^{\u221231}) = 5.79 \u00d7 10^{6} m/s'], say: 'Right. The space is ten times smaller than in the problem above, so the uncertainty is ten times bigger.' } },

      { t: 'tell', ask: 'Someone says: \u201cOne day we will build a better microscope and beat the uncertainty principle.\u201d What do you answer?', model: 'It would not help. The limit does not come from the instrument. An electron travels as a wave. If the wave sits in one small place, it is made of many wavelengths, so the momentum is uncertain. If it has one exact wavelength, it is spread out. The product of the two uncertainties can never be less than *h*/4\u03c0.', points: ['The limit does not come from the instruments.', 'A wave in a small place has no exact wavelength, so no exact momentum.', '\u0394*x* \u0394*p* is at least *h*/4\u03c0.'] }
    ]
  });
})();
