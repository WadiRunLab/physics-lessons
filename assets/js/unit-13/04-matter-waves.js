/* Stop 4. Electrons through two slits, and the de Broglie wavelength. OpenStax 29.5 and 29.6
   The slits have the size of a real experiment from 2013: 62 nm wide, 272 nm apart, screen 24 cm behind them. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k, el = L.el;
  const SEP = 272, WIDE = 62, FAR = .24e9, HALF = 200; /* nm, nm, nm, and half the screen in micrometers */
  const lam = V => 1.226 / Math.sqrt(V); /* nm */
  const sinc2 = u => Math.abs(u) < 1e-6 ? 1 : (Math.sin(u) / u) ** 2;
  /* how likely an electron is to land x micrometers from the middle (1 = most likely) */
  const land = (x, V, mode) => { const s = x * 1000 / (lam(V) * FAR), e = sinc2(Math.PI * WIDE * s); return mode === 'both' ? e * Math.cos(Math.PI * SEP * s) ** 2 : e; };
  const throwOne = (V, mode, r) => { for (;;) { const x = (r() * 2 - 1) * HALF; if (r() < land(x, V, mode)) return x; } };
  L.slitLand = land;

  L.sims.slits = lab => {
    const BIN = 80; let n = 0, bins = new Array(BIN).fill(0), queue = 0, rate = 0, acc = 0, t = 0, fly = [], paper = null, fresh = [], clearIt = true, dots = [], was = '';
    const gap = () => lam(lab.v.V) * FAR / SEP / 1000; /* distance between stripes in micrometers */
    const clear = () => { n = 0; bins = new Array(BIN).fill(0); queue = 0; dots = []; fresh = []; fly = []; clearIt = true; };
    const drop = () => { const x = throwOne(lab.v.V, lab.v.mode, lab.rnd); n++; bins[Math.min(BIN - 1, Math.floor((x + HALF) / (2 * HALF) * BIN))]++; const d = [lab.rnd(), x]; if (dots.length < 9000) dots.push(d); fresh.push(d); };
    return {
      start() { was = lab.v.mode + lab.v.V; }, change(k) { if (k === 'go') { rate = 0; return; } if (lab.v.mode + lab.v.V !== was) { was = lab.v.mode + lab.v.V; clear(); rate = Math.min(rate, 60); } },
      controls: [
        { k: 'mode', type: 'pick', name: 'Slits', def: 'both', options: [['both', 'Both open'], ['one', 'One closed'], ['watch', 'Both, and watched']] },
        { k: 'V', name: 'Voltage that speeds up the electrons', min: 100, max: 2400, step: 10, jump: 50, def: 600, unit: 'V' },
        { k: 'one', type: 'button', name: 'Fire one electron', main: true, press: () => { queue++; lab.v.go = false; lab.set('go', false); } }, { k: 'hun', type: 'button', name: 'Fire 100', press: () => { queue += 100; } }, { k: 'clr', type: 'button', name: 'Clear the screen', press: () => { clear(); lab.set('go', false); } },
        { k: 'go', type: 'check', name: 'Keep firing, faster and faster', def: false }],
      meters: [{ name: 'Electrons on the screen', val: () => L.fix(n, 0) }, { name: 'Wavelength of an electron', val: () => lam(lab.v.V).toFixed(3) + '\u00a0nm' }, { name: 'Distance between stripes', val: () => lab.v.mode === 'both' ? Math.round(gap()) + '\u00a0\u00b5m' : 'no stripes' }],
      tasks: [
        { id: 'one', ask: 'Fire one electron. What does it leave on the screen?', say: 'One dot in one place. It arrives as a particle.' },
        { id: 'many', ask: 'Switch on \u201cKeep firing\u201d and wait until 3,000 electrons have landed. What do the dots add up to?', when: () => lab.v.mode === 'both' && n >= 3000, hold: .3, say: 'Stripes. The electrons went through one at a time, and still they avoid some places and crowd into others. Only waves do that.' },
        { id: 'wide', ask: 'At 600 V the stripes are 44 \u00b5m apart. Find the voltage that makes this distance twice as big, and let 1,000 electrons land.', when: () => lab.v.mode === 'both' && lab.v.V >= 135 && lab.v.V <= 165 && n >= 1000, hold: .3, hint: 'Twice the wavelength means half the momentum, and that is a quarter of the energy.', say: 'That is 150 V. A quarter of the energy means half the momentum, and half the momentum means twice the wavelength.' },
        { id: 'one2', ask: 'Close one slit and let 1,000 electrons land.', when: () => lab.v.mode === 'one' && n >= 1000, hold: .3, say: 'The stripes are gone. Electrons now land in places that stayed empty when <i>both</i> slits were open.' },
        { id: 'watch', ask: 'Open both slits again, but watch which one each electron goes through.', when: () => lab.v.mode === 'watch' && n >= 1000, hold: .3, say: 'No stripes. As soon as you find out which slit it was, the wave pattern disappears.' }
      ],
      height: w => w < 600 ? 360 : 400,
      describe: () => L.fix(n, 0) + ' electrons have landed. ' + (n < 200 ? 'They look like scattered dots.' : lab.v.mode === 'both' ? 'They form stripes, ' + Math.round(gap()) + ' micrometers apart, with empty gaps between them.' : 'They form one broad blur without stripes.'),
      tick(dt) {
        t += dt; if (lab.v.go) { rate = Math.min(1100, rate < 1 ? 5 : rate * (1 + dt * 1.15)); acc += dt * rate; } else rate = 0; if (queue > 0) { const k = queue > 5 ? 220 * dt : 0; acc += k; queue -= Math.min(queue, k); if (queue > 0 && queue <= 5) { queue--; fly.push({ u: 0 }); } }
        let k = Math.min(60, Math.floor(acc)); acc -= Math.floor(acc); if (rate && rate < 12) { while (k--) fly.push({ u: 0 }); } else { while (k-- > 0) drop(); if (k + 1 >= 0 && (rate || queue) && lab.rnd() < .5) fly.push({ u: 0, ghost: 1 }); }
        fly = fly.filter(f => { f.u += dt * (f.ghost ? 2.6 : 1.15); if (f.u < 1) return true; if (!f.ghost) { drop(); lab.hit('one'); } return false; }); return lab.v.go || queue > 0 || fly.length > 0 || lab.v.mode === 'watch';
      },
      draw(g, w, h) {
        const sm = w < 600, cy = h * .5 - 6, gx = sm ? 24 : 40, bx = w * (sm ? .25 : .24), sx = w * (sm ? .47 : .46), sw = w * (sm ? .29 : .31), y0 = 30, sh = h - 30 - 34, hx = sx + sw + 10, hw = w - hx - (sm ? 6 : 16), Y = x => y0 + sh * (x + HALF) / (2 * HALF), mode = lab.v.mode, W = Math.max(5, Math.min(26, 11 * lam(lab.v.V) / .05)), off = sm ? 13 : 17, beam = 'rgba(111,227,255,';
        /* the wave on its way, only while electrons are flying */
        const flying = fly.length > 0 || lab.v.go; if (flying) {
          g.save(); g.beginPath(); g.rect(0, y0, bx - 4, sh); g.clip(); for (let x = gx + 14 + (t * 60) % W; x < bx; x += W) D.line(g, x, cy - 34, x, cy + 34, beam + '.4)', 1.5); g.restore(); g.save(); g.beginPath(); g.rect(bx + 5, y0, sx - bx - 5, sh); g.clip();
          const from = mode === 'one' ? [-off] : mode === 'watch' ? [Math.floor(t * 2.2) % 2 ? off : -off] : [-off, off]; from.forEach(s => { for (let r = (t * 60) % W; r < sx - bx + 30; r += W) { g.beginPath(); g.arc(bx, cy + s, r, -1.25, 1.25); g.strokeStyle = beam + Math.max(.07, .44 - r / (sx - bx) * .34) + ')'; g.lineWidth = 1.5; g.stroke(); } }); g.restore();
        }
        /* gun, wall with slits, screen */
        D.box(g, gx - 24, cy - 17, 34, 34, 5, D.fade(g, 0, cy - 17, 0, cy + 17, ['#5a5f77', '#c4c9da', '#3f4358'])); D.box(g, gx + 8, cy - 6, 8, 12, 2, '#c4c9da'); D.text(g, sm ? 'gun' : 'electron gun', sm ? gx - 4 : gx + 2, cy + 34, { a: 'center', s: 13 });
        const so = 5, wall = [[y0, cy - off - so], [cy - off + so, cy + off - so], [cy + off + so, y0 + sh]]; wall.forEach(([a, b]) => D.box(g, bx - 4, a, 8, b - a, 1, '#8b90a8')); if (mode === 'one') D.box(g, bx - 6, cy + off - so - 2, 12, so * 2 + 4, 2, D.c.rose); D.text(g, 'slits', bx, y0 - 13, { a: 'center', s: 13 });
        if (mode === 'watch') { const ex = bx + (sm ? 21 : 30), ey = cy; g.beginPath(); g.moveTo(ex - 11, ey); g.quadraticCurveTo(ex, ey - 11, ex + 11, ey); g.quadraticCurveTo(ex, ey + 11, ex - 11, ey); g.fillStyle = '#fff'; g.fill(); D.dot(g, ex - 1.5, ey, 4.2, '#14151f'); D.line(g, ex - 13, ey - (Math.floor(t * 2.2) % 2 ? -8 : 8), bx + 6, cy + (Math.floor(t * 2.2) % 2 ? off : -off), D.c.gold, 1.6); }
        /* dots are kept on their own sheet, so thousands of them stay fast */
        const k = Math.min(2.5, window.devicePixelRatio || 1), pw = Math.round(sw * k), pH = Math.round(sh * k); if (!paper || paper.width !== pw || paper.height !== pH) { paper = document.createElement('canvas'); paper.width = pw; paper.height = pH; clearIt = true; }
        const p = paper.getContext('2d'); if (clearIt) { p.clearRect(0, 0, pw, pH); fresh = dots.slice(); clearIt = false; } const r = (sm ? 1.05 : 1.25) * k; fresh.forEach(([a, x]) => { p.beginPath(); p.arc(a * pw, (x + HALF) / (2 * HALF) * pH, n < 60 ? r * 1.7 : r, 0, D.TAU); p.fillStyle = n < 60 ? '#d6f8ff' : 'rgba(170,240,255,.8)'; p.fill(); }); fresh = [];
        D.box(g, sx, y0, sw, sh, 2, '#04060b', '#4a4e66', 1.4); g.drawImage(paper, sx, y0, sw, sh); D.text(g, 'screen', sx + sw / 2, y0 - 13, { a: 'center', s: 13 });
        /* how many landed at each height */
        const top = Math.max(6, ...bins); g.fillStyle = D.c.beam; bins.forEach((b, i) => { if (b) g.fillRect(hx, y0 + sh * i / BIN + .4, Math.max(1, hw * b / top), sh / BIN - .8); }); D.line(g, hx, y0, hx, y0 + sh, D.c.dim, 1); D.text(g, sm ? 'count' : 'how many', hx, y0 - 13, { s: 13 });
        /* scale */
        const y1 = y0 + sh + 14, sc = 100 / (2 * HALF) * sh; D.line(g, hx + hw - 4, y0 + sh - sc, hx + hw - 4, y0 + sh, D.c.soft, 1.4); D.line(g, hx + hw - 8, y0 + sh - sc, hx + hw, y0 + sh - sc, D.c.soft, 1.4); D.line(g, hx + hw - 8, y0 + sh, hx + hw, y0 + sh, D.c.soft, 1.4); D.text(g, '100 \u00b5m', hx + hw, y1, { a: 'right', s: 12.5 });
        /* the electrons on their way: a dot only at the start, since nobody knows where it is after that */
        fly.forEach(f => { if (f.u < .3) { const x = gx + 16 + (bx - gx - 20) * f.u / .3; D.glow(g, x, cy, 12, [111, 227, 255], .8); D.dot(g, x, cy, 3.4, '#dff8ff'); } });
      }
    };
  };

  /* small pictures of screens to guess from */
  const shape = (kind, label) => () => { const d = el('span', { style: 'display:block' }); L.canvas(d, w => w * .82, (g, w, h) => { g.fillStyle = '#04060b'; g.fillRect(0, 0, w, h); const r = L.dice('guess' + kind); for (let i = 0; i < 900; i++) { let x; if (kind === 'bands') x = .5 + (r() < .5 ? -.19 : .19) + L.gauss(r) * .035; else if (kind === 'blur') x = .5 + L.gauss(r) * .14; else x = (throwOne(600, 'both', r) + HALF) / (2 * HALF); if (x > 0 && x < 1) D.dot(g, r() * w, x * h, w < 130 ? .9 : 1.15, 'rgba(180,240,255,.85)'); } }, label); return d; };

  /* wavelengths of all kinds of things, on one scale */
  const ruler = d => {
    const ROWS = [['Green light', 5.3e-7, '530 nm'], ['Slow neutron', 1.8e-10, '0.18 nm'], ['Electron at 600 V', 5e-11, '0.05 nm'], ['Large carbon molecule', 2.5e-12, '0.0025 nm'], ['Drifting speck of dust', 6.6e-22, '7 \u00d7 10\u207b\u00b2\u00b2 m'], ['Baseball', 1.14e-34, '1 \u00d7 10\u207b\u00b3\u2074 m'], ['You, walking', 6.8e-36, '7 \u00d7 10\u207b\u00b3\u2076 m']];
    L.figure(d, {
      dark: true, height: () => 60 + ROWS.length * 30, label: 'Wavelengths on a scale of powers of ten. ' + ROWS.map(r => r[0] + ': ' + r[2]).join('. ') + '. An atom is 10 to the minus 10 meters, a nucleus 10 to the minus 15 meters.', cap: 'Each mark on the scale is 100,000 times bigger than the one before. The waves of electrons and neutrons are about as long as an atom is wide. The waves of heavy things are far shorter than anything we can measure.',
      draw(g, w, h) {
        const sm = w < 520, x0 = sm ? 138 : 232, W = w - x0 - (sm ? 30 : 38), X = m => x0 + W * (Math.log10(m) + 37) / 32.4, top = 30, bot = h - 28; [['atom', 1e-10], ['nucleus', 1e-15]].forEach(([s, m]) => { D.line(g, X(m), top, X(m), bot, 'rgba(255,200,87,.6)', 1.2, [4, 4]); D.text(g, s, X(m) + (sm ? (m > 1e-12 ? -8 : 8) : 0), top - 12, { a: sm ? (m > 1e-12 ? 'left' : 'right') : 'center', s: 12.5, c: D.c.gold }); });
        for (let e = -35; e <= -5; e += 5) { if (e !== -10 && e !== -15) D.line(g, X(10 ** e), top, X(10 ** e), bot, D.c.grid, 1); if (!sm || e % 10 === -5 || e === -5) { D.text(g, '10', X(10 ** e) - 5, bot + 15, { a: 'center', s: 12.5 }); D.text(g, '\u2212' + -e, X(10 ** e) + 3, bot + 9, { s: 12 }); } } D.text(g, 'm', X(1e-5) + (sm ? 16 : 22), bot + 15, { s: 12.5 });
        ROWS.forEach((r, i) => { const y = top + 16 + i * 30; D.text(g, r[0], 14, y, { s: sm ? 12.5 : 14, c: '#fff', max: x0 - 24 }); D.line(g, x0, y, x0 + W, y, D.c.grid, 1); D.dot(g, X(r[1]), y, 5.5, i ? D.c.beam : '#7dff5a'); if (!sm) D.text(g, r[2], X(r[1]) + (i < 4 ? -12 : 12), y - 1, { s: 12.5, a: i < 4 ? 'right' : 'left', halo: '#07070d' }); });
      }
    });
  };

  L.stop({
    id: 'matter-waves', n: 4, nm: 577, title: 'Electrons that act like waves', why: 'What happens when you shoot electrons at two slits, one at a time?', secs: ['29.5', '29.6'], min: 25,
    gist: 'Everything that moves has a wavelength, *h*/*mv*. You only notice it for very light things, such as electrons.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'The wavelength of one photon is twice as long as that of another. How do their momenta compare?', a: 1, options: [['It has twice the momentum.', 'Look at *p* = *h*/*\u03bb*: the wavelength is at the bottom.'], ['It has half the momentum.', 'Right. In *p* = *h*/*\u03bb* the wavelength is at the bottom, so twice as long means half as much.'], ['The momenta are equal.', 'They would be for equal wavelengths. Use *p* = *h*/*\u03bb*.']] } },

      { t: 'guess', ask: 'You shoot electrons at a wall with two narrow slits, one electron at a time. After a few thousand electrons, what does the screen behind the wall look like?', a: 2, options: [
        { t: 'Two bands, one behind each slit', pic: shape('bands', 'Dots in two bands'), say: 'That is what tiny balls would do. Electrons make stripes instead.' },
        { t: 'One wide blur', pic: shape('blur', 'Dots in one wide blur'), say: 'You get a blur when only one slit is open. With two slits there are stripes.' },
        { t: 'Many stripes', pic: shape('stripes', 'Dots in many stripes'), say: 'Yes. Many stripes, with gaps where almost nothing lands.' }] },

      { t: 'lab', sim: 'slits', title: 'One electron at a time', intro: 'An electron gun shoots at a wall with two slits. The screen behind it shows a dot wherever an electron lands. The next electron starts only when the one before it has landed. \u201cKeep firing\u201d shows this sped up.' },

      { t: 'text', title: 'Everything that moves has a wavelength', verdict: true, body: [
        '<p>In 1923 a French student, Louis de Broglie, turned the story of the photon around. If waves of light come as particles, then maybe particles travel as waves. He used the formula you know from the photon:</p>',
        '<div class="eq">*\u03bb* = ' + L.frac('*h*', '*p*') + ' = ' + L.frac('*h*', '*mv*') + ' <small>De Broglie wavelength. Heavier or faster means a shorter wave.</small></div>',
        '<p>Four years later Clinton Davisson and Lester Germer shot electrons at a crystal of nickel. The electrons bounced off in the pattern of a wave, and its wavelength was *h*/*mv*.</p>',
        '<p>The wave tells you where an electron is <b>likely</b> to land. Where the waves from the two slits add up, many electrons land. Where they cancel, almost none do. But each electron still arrives in one piece, as one dot.</p>',
        ruler,
        '<p>A wave shows itself best when it meets something not much bigger than its wavelength. For electrons, the atoms in a crystal are just the right distance apart. For a baseball nothing is small enough.</p>', '<p>If you know the kinetic energy and not the speed, use *KE* = *p*^{2}/2*m*. That gives *p* = \u221a(2*m* \u00b7 *KE*), with the energy in joules.</p>'] },

      { t: 'example', title: 'The wavelength of an electron', ask: 'An electron moves at 2.50 \u00d7 10^{6} m/s. What is its wavelength?', steps: [
        ['Find its momentum.', '*p* = *mv* = (9.11 \u00d7 10^{\u221231} kg)(2.50 \u00d7 10^{6} m/s) = 2.28 \u00d7 10^{\u221224} kg\u00b7m/s'],
        ['Divide Planck\u2019s constant by it.', '*\u03bb* = ' + L.frac('6.63 \u00d7 10^{\u221234} J\u00b7s', '2.28 \u00d7 10^{\u221224} kg\u00b7m/s') + ' = 2.91 \u00d7 10^{\u221210} m'],
        ['Write it in nanometers.', '*\u03bb* = 0.291 nm'],
        ['That is about the distance between atoms in a crystal, so a crystal can show the wave.', '']] },

      { t: 'faded', ask: 'A baseball has a mass of 0.145 kg and flies at 40.0 m/s.', lines: [
        { line: 'Its momentum:', ans: 5.8, unit: 'kg\u00b7m/s', hint: 'Multiply mass and velocity.', steps: ['*p* = *mv* = 0.145 \u00d7 40.0 = 5.80 kg\u00b7m/s'] },
        { line: 'Its wavelength:', ans: K.h / 5.8, unit: 'm', sci: true, traps: [[5.8 / K.h, 'That is upside down. Divide *h* by the momentum.'], [K.h * 5.8, 'You multiplied. Divide *h* by the momentum.']], hint: 'Divide 6.63 \u00d7 10^{\u221234} by the momentum.', steps: ['*\u03bb* = 6.63 \u00d7 10^{\u221234} \u00f7 5.80 = 1.14 \u00d7 10^{\u221234} m'], say: 'Right. That is ten billion billion times smaller than the nucleus of an atom. Nothing is narrow enough to make a baseball show its wave.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const v = r.step(1.2, 9.5, .1), p = K.me * v * 1e6, x = K.h / p * 1e9; return { ask: 'An electron moves at ' + v.toFixed(1) + ' \u00d7 10^{6} m/s. What is its wavelength, in nm?', ans: x, unit: 'nm', traps: [[K.h / (v * 1e6) * 1e9, 'You left out the mass of the electron.'], [x * 1e-9, 'That is in meters. The question asks for nanometers.'], [K.h / (K.mp * v * 1e6) * 1e9, 'You used the mass of a proton. An electron has 9.11 \u00d7 10^{\u221231} kg.']], hint: 'First *p* = *mv* with *m* = 9.11 \u00d7 10^{\u221231} kg, then *\u03bb* = *h*/*p*. One nanometer is 10^{\u22129} m.', steps: ['*p* = (9.11 \u00d7 10^{\u221231})(' + v.toFixed(1) + ' \u00d7 10^{6}) = ' + L.sci(p) + ' kg\u00b7m/s', '*\u03bb* = 6.63 \u00d7 10^{\u221234} \u00f7 (9.11 \u00d7 10^{\u221231} \u00d7 ' + v.toFixed(1) + ' \u00d7 10^{6}) = ' + L.sci(x * 1e-9) + ' m', 'In nanometers: ' + L.num(x) + ' nm'] }; }
        if (k % 3 === 1) { const x = r.step(.1, .9, .05), v = K.h / (K.me * x * 1e-9); return { ask: 'How fast must an electron move to have a wavelength of ' + x.toFixed(2) + ' nm?', ans: v, unit: 'm/s', sci: true, traps: [[K.h / (x * 1e-9), 'That is the momentum. Divide it by the mass to get the speed.'], [K.h / (K.me * x), 'You left the wavelength in nm. Change it to meters.']], hint: 'From *\u03bb* = *h*/*mv* you get *v* = *h*/(*m\u03bb*), with the wavelength in meters.', steps: ['*v* = *h*/(*m\u03bb*)', '*v* = 6.63 \u00d7 10^{\u221234} \u00f7 (9.11 \u00d7 10^{\u221231} \u00d7 ' + x.toFixed(2) + ' \u00d7 10^{\u22129}) = ' + L.sci(v) + ' m/s'] }; }
        const V = r.step(20, 95, 5), p = Math.sqrt(2 * K.me * V * K.e), x = K.h / p * 1e9; return { ask: 'An electron has a kinetic energy of ' + V + ' eV. What is its wavelength, in nm?', ans: x, unit: 'nm', traps: [[K.hc / V, 'That is the wavelength of a <i>photon</i> with this energy. An electron has mass, so find its momentum first.'], [K.h / Math.sqrt(2 * K.me * V) * 1e9, 'You left the energy in eV. Change it to joules.'], [K.h / Math.sqrt(K.me * V * K.e) * 1e9, 'There is a factor of 2 missing: *p* = \u221a(2*m* \u00b7 *KE*).']], hint: 'Kinetic energy is *p*^{2}/2*m*, so *p* = \u221a(2*m* \u00b7 *KE*), with the energy in joules. Then *\u03bb* = *h*/*p*.', steps: ['*KE* = ' + V + ' \u00d7 1.60 \u00d7 10^{\u221219} J = ' + L.sci(V * K.e) + ' J', '*p* = \u221a(2*m* \u00b7 *KE*) = ' + L.sci(p) + ' kg\u00b7m/s', '*\u03bb* = *h*/*p* = ' + L.sci(x * 1e-9) + ' m = ' + L.num(x) + ' nm'] };
      } },

      { t: 'check', qs: [
        { ask: 'An electron and a proton move at the same speed. Which one has the longer wavelength?', a: 0, options: [['The electron', 'Right. It is lighter, so its momentum is smaller, and *\u03bb* = *h*/*mv* is bigger.'], ['The proton', 'The proton has more mass, so more momentum. That makes *h*/*mv* smaller.'], ['Both have the same', 'Only the speed is the same. The mass counts too.']] },
        { ask: 'You raise the voltage of the electron gun. What happens to the stripes?', a: 1, options: [['They move farther apart.', 'Faster electrons have a shorter wavelength. What does that do to the stripes?'], ['They move closer together.', 'Right. More speed means a shorter wavelength, and shorter waves make narrower stripes.'], ['Nothing, only more electrons arrive.', 'The voltage sets how fast the electrons are, and so it sets their wavelength.']] },
        { ask: 'Electrons that go through two narrow slits make a pattern of stripes on a screen. Why has nobody ever seen this with a baseball?', a: 2, options: [['Because a baseball has no wavelength', 'It has one. *\u03bb* = *h*/*mv* works for a baseball, too.'], ['Because it flies too slowly', 'A slower ball would have a longer wave. Even then it would be far too short to see.'], ['Because its wavelength is far smaller than anything it could go through', 'Right. The bigger the gaps are compared with the wave, the closer together the stripes get. For a baseball they would be far too close together to see.']] },
        { ask: 'Electrons go through two slits one at a time, and in the end there are stripes. What does one single electron leave on the screen?', a: 0, options: [['One dot', 'Right. The stripes only show when many dots come together.'], ['A very faint copy of all the stripes', 'One electron always arrives at one single place.'], ['Two half dots, one behind each slit', 'An electron always arrives in one piece.']] }] },

      { t: 'book', secs: ['29.5', '29.6'], look: ['How Davisson and Germer saw the wave of the electron.', 'Why an electron microscope can show smaller things than a light microscope.'], q: { ask: 'An example in section 29.6 finds an electron\u2019s speed from its wavelength of 0.167 nm. How much kinetic energy does this electron have, in eV?', ans: 54, abs: .6, unit: 'eV', hint: 'It is Example 29.7. Look at the solution of part (b).', steps: ['*v* = *h*/(*m\u03bb*) = 6.63 \u00d7 10^{\u221234} \u00f7 (9.11 \u00d7 10^{\u221231} \u00d7 0.167 \u00d7 10^{\u22129}) = 4.36 \u00d7 10^{6} m/s', '*KE* = \u00bd*mv*^{2} = 0.5 \u00d7 9.11 \u00d7 10^{\u221231} \u00d7 (4.36 \u00d7 10^{6})^{2} = 8.66 \u00d7 10^{\u221218} J', 'In electron volts: 8.66 \u00d7 10^{\u221218} \u00f7 (1.60 \u00d7 10^{\u221219}) = 54.1 eV'], say: 'Right. A voltage of only 54 V is enough for that.' } },

      { t: 'tell', ask: 'What shows that an electron is a wave? And what shows that it is a particle?', model: 'When electrons go through two slits, they build up stripes with gaps between them. Waves that add up and cancel do that, and little balls don\u2019t. But every electron lands in one spot, as one dot, and never as half an electron. So it travels like a wave and arrives like a particle.', points: ['Wave: two slits give stripes, because waves add up and cancel.', 'Particle: each electron arrives in one spot, in one piece.', 'The wavelength is *h* divided by the momentum.'] }
    ]
  });
})();
