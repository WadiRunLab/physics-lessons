/* Stop 8. X-rays from inside the atom, fluorescence and lasers. OpenStax 30.4 and 30.5 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k;

  /* target metals: number of protons, color */
  const METAL = { W: ['Tungsten', 74, ['#6f7687', '#d9deea', '#7c8396']], Mo: ['Molybdenum', 42, ['#7b7f80', '#eceeee', '#8b9091']], Cu: ['Copper', 29, ['#9a4f28', '#ffb98c', '#a85a30']] };
  const ka = Z => (Z - 1) ** 2 * 10.2 / 1000, kb = Z => (Z - 1) ** 2 * 12.09 / 1000, need = Z => (Z - 1) ** 2 * 13.6 / 1000; /* keV */
  L.kAlpha = ka;

  L.sims.xray = lab => {
    let t = 0, es = [], xs = [], acc = 0; const Z = () => METAL[lab.v.m][1], soft = e => Math.exp(-Math.pow(7 / e, 2.4)), brake = e => e >= lab.v.V ? 0 : (lab.v.V - e) / 120 * soft(e) * .95, strong = () => { const r = lab.v.V / need(Z()); return r <= 1 ? 0 : Math.min(1, .28 + .5 * (r - 1)); };
    const dose = e => { const s = strong(); return brake(e) + s * .72 * Math.exp(-(((e - ka(Z())) / .75) ** 2)) + s * .3 * Math.exp(-(((e - kb(Z())) / .75) ** 2)); };
    return {
      controls: [{ k: 'V', name: 'Voltage of the tube', min: 20, max: 120, step: 1, jump: 1, def: 35, unit: 'kV' }, { k: 'm', type: 'pick', name: 'Metal of the target', def: 'W', options: Object.entries(METAL).map(([k, v]) => [k, v[0]]) }],
      meters: [{ name: 'Energy of each electron', val: () => lab.v.V + '\u00a0keV' }, { name: 'Shortest wavelength', val: () => (K.hc / (lab.v.V * 1000)).toFixed(4) + '\u00a0nm' }, { name: 'Spikes', val: () => strong() ? 'at ' + ka(Z()).toFixed(1) + ' and ' + kb(Z()).toFixed(1) + '\u00a0keV' : 'none yet' }],
      tasks: [
        { id: 'cut', ask: 'Set the tube to 50 kV. What is the highest photon energy that comes out?', when: () => lab.v.V === 50, hold: 1.2, hint: 'Look at the place where the curve ends.', say: '50 keV, which is just what one electron brings along. One electron can\u2019t make a photon with more energy than it has.' },
        { id: 'spike', ask: 'The target is tungsten. Raise the voltage until two sharp spikes appear.', when: () => lab.v.m === 'W' && lab.v.V >= 73, hold: .8, hint: 'Go up in small steps from 60 kV.', say: 'In our simple model it takes about 73 kV. A real tube needs 69.5 kV. From there on, an electron can knock another one out of the innermost level of a tungsten atom.' },
        { id: 'metal', ask: 'Now change the metal and watch the spikes.', when: () => lab.v.m !== 'W' && strong() > 0, hold: 1.2, say: 'They move to a different place. Every element has its own spikes, so they tell you which element it is.' }
      ],
      height: w => w < 600 ? 400 : 350,
      describe: () => 'An X-ray tube at ' + lab.v.V + ' kilovolts with a ' + METAL[lab.v.m][0].toLowerCase() + ' target. The graph of the X-rays ends at ' + lab.v.V + ' kiloelectron volts. ' + (strong() ? 'It has two sharp spikes at ' + ka(Z()).toFixed(1) + ' and ' + kb(Z()).toFixed(1) + '.' : 'It has no spikes.'),
      tick(dt) { t += dt; acc += dt * 15; while (acc > 1) { acc--; es.push({ u: 0, o: lab.rnd() * 2 - 1 }); } const v = .55 + lab.v.V / 90; es = es.filter(e => { e.u += dt * v; if (e.u < 1) return true; if (lab.rnd() < .5) xs.push({ u: 0, a: .45 + lab.rnd() * 1.1, o: e.o, s: strong() && lab.rnd() < .4 }); return false; }); xs = xs.filter(x => (x.u += dt * 1.5) < 1); return true; },
      draw(g, w, h) {
        const sm = w < 600, tw = sm ? w : w * .4, th = sm ? 142 : h, cy = sm ? 58 : h * .36, x0 = sm ? 60 : 56, x1 = tw * (sm ? .62 : .7), gh = sm ? 40 : 58, V = lab.v.V;
        D.box(g, x0 - 40, cy - gh, x1 - x0 + (sm ? 110 : 88), gh * 2, gh * .8, 'rgba(150,180,255,.05)', 'rgba(190,210,255,.45)', 1.6); D.box(g, x0 - 22, cy - 15, 15, 30, 3, '#8b90a8'); D.path(g, Array.from({ length: 9 }, (_, i) => [x0 - 5 + (i % 2) * 6, cy - 12 + i * 3]), '#ffb35c', 2.2); D.glow(g, x0, cy, 26, [255, 170, 80], .6);
        g.save(); g.translate(x1 + 14, cy); g.beginPath(); g.moveTo(-12, -gh * .68); g.lineTo(26, -gh * .68); g.lineTo(26, gh * .68); g.lineTo(12, gh * .68); g.closePath(); g.fillStyle = D.fade(g, -12, 0, 26, 0, METAL[lab.v.m][2]); g.fill(); g.restore();
        es.forEach(e => { const x = x0 + 4 + (x1 - x0 - 4) * e.u, y = cy + e.o * 9; D.line(g, x - 13, y, x, y, 'rgba(111,227,255,.4)', 2); D.dot(g, x, y, 3, '#d8f7ff'); }); xs.forEach(q => { const r = q.u * (sm ? 78 : h * .62), x = x1 + 3 + Math.cos(q.a + 1.05) * r, y = cy + q.o * 9 + Math.sin(q.a + 1.05) * r; g.globalAlpha = Math.min(1, (1 - q.u) * 2.5); D.photon(g, x, y, q.a + 1.05, { len: 30, wave: 5.5, amp: 5, c: q.s ? D.c.gold : '#c9b8ff', w: 1.8, ph: -t * 30 }); g.globalAlpha = 1; });
        D.text(g, 'electrons', (x0 + x1) / 2, cy - (sm ? 23 : 30), { a: 'center', s: 13 }); D.text(g, METAL[lab.v.m][0].toLowerCase(), x1 + 20, cy - gh - 11, { a: 'center', s: 13, c: '#fff', b: 600 }); if (!sm) D.text(g, 'X-rays', x1 - 34, h - 16, { a: 'center', s: 13 });
        /* the X-rays, sorted by energy */
        const o = sm ? { x: 14, y: th + 34, w: w - 32, h: h - th - 34 - 46 } : { x: tw + 34, y: 44, w: w - tw - 34 - 26, h: h - 44 - 48 }, ax = D.axes(g, { ...o, xr: [0, 125], yr: [0, 1.12], xt: [0, 20, 40, 60, 80, 100, 120], xl: 'energy of the photons (keV)', s: 12.5 }); D.text(g, 'amount of X-rays', o.x, o.y - (sm ? 16 : 22), { s: 13 });
        const p = [], step = .25; for (let e = 1; e <= V; e += step) p.push([ax.X(e), ax.Y(Math.min(1.12, dose(e)))]); p.push([ax.X(V), ax.Y(0)]); g.beginPath(); g.moveTo(ax.X(1), ax.Y(0)); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fillStyle = 'rgba(180,160,255,.2)'; g.fill(); D.path(g, p, '#cdbfff', 2.2);
        const nearEnd = V > 88; D.line(g, ax.X(V), o.y + o.h - 30, ax.X(V), o.y + o.h, '#fff', 1.4, [3, 3]); D.text(g, 'ends at ' + V + ' keV', ax.X(V) + (nearEnd ? 4 : -4), o.y + o.h - 40, { s: 13, b: 600, c: '#fff', a: nearEnd ? 'right' : 'left', halo: '#000' }); if (strong()) { const top = e => ax.Y(Math.min(1.12, dose(e))); D.text(g, METAL[lab.v.m][0], ax.X(kb(Z())) + 9, Math.max(o.y + 4, top(ka(Z())) + 6), { s: 13, b: 600, c: D.c.gold, halo: '#000' }); }
      }
    };
  };

  /* ---------- light gets stronger ---------- */
  L.sims.laser = lab => {
    const COL = 15, ROW = 5; let atoms = null, ps = [], out = 0, lost = 0, sent = 0, t = 0, beam = 0, best = 0;
    const setup = () => { atoms = Array.from({ length: COL * ROW }, (_, i) => ({ c: i % COL, r: Math.floor(i / COL), up: false, f: 0 })); }, up = () => atoms ? atoms.filter(a => a.up).length : 0;
    const add = (x, r, d) => ps.push({ x, r, d, y: 0, born: t });
    return {
      controls: [{ k: 'P', name: 'Pump: lifts the atoms up', min: 0, max: 95, step: 5, jump: 5, def: 0, unit: '%' }, { k: 'mir', type: 'check', name: 'Mirrors at both ends', def: false }, { k: 'go', type: 'button', name: 'Send in one photon', main: true, press: () => { if (!lab.v.mir || !ps.length) { ps = []; } lab.note(''); out = 0; lost = 0; sent++; add(-.05, 2, 1); } }],
      change(k) { if (k === 'mir') { ps = []; out = 0; } },
      meters: [{ name: 'Atoms that are up', val: () => Math.round(100 * up() / (COL * ROW)) + '%' }, { name: 'Photons in', val: () => sent ? '1' : '0' }, { name: 'Photons out', val: () => String(out) }],
      tasks: [
        { id: 'eat', ask: 'Leave the pump off and send in one photon.', say: 'An atom takes it in. When all the atoms are down, light can only get lost.' },
        { id: 'more', ask: 'Turn up the pump until far more than half of the atoms are up. Send in one photon.', hint: 'Set the pump to 90% and wait two seconds.', say: 'One photon goes in, and a whole crowd comes out. Every new photon has the same color, the same direction and the same rhythm as the first.' },
        { id: 'laser', ask: 'Add the mirrors and send in one photon. Leave the pump on.', say: 'The light runs back and forth and gets stronger every time. One mirror lets a small part of it out. That is a laser beam.' }
      ],
      height: w => w < 600 ? 240 : 290,
      describe: () => up() + ' of ' + COL * ROW + ' atoms are up. ' + (out ? out + ' photons have come out.' : 'No photon has come out.') + (lab.v.mir ? ' There is a mirror at each end.' : ''),
      tick(dt) {
        if (!atoms) setup(); t += dt; const P = lab.v.P / 100, r = lab.v.mir ? 2.6 : 1.7; atoms.forEach(a => { a.f = Math.max(0, a.f - dt * 3); if (!a.up && lab.rnd() < dt * r * P) a.up = true; else if (a.up && lab.rnd() < dt * r * (1 - P)) a.up = false; });
        const born = [], had = ps.length; ps = ps.filter(p => {
          const x0 = p.x; p.x += p.d * dt * .62; for (let c = 0; c < COL; c++) { const ax = (c + .5) / COL; if ((ax - x0) * (ax - p.x) > 0 || ax === x0) continue; const a = atoms[p.r * COL + c]; if (lab.rnd() > .72) continue; if (a.up) { a.up = false; a.f = 1; if (ps.length + born.length < 260) born.push({ x: ax - p.d * .012, r: Math.max(0, Math.min(ROW - 1, p.r - 1 + Math.floor(lab.rnd() * 3))), d: p.d, y: 0, born: t }); } else { a.up = true; a.f = .6; lost++; if (!lab.v.mir && P === 0) lab.hit('eat'); return false; } }
          if (p.x > 1) { if (lab.v.mir) { if (lab.rnd() < .22) { out++; beam = Math.min(1, beam + .05); return false; } p.d = -1; p.x = .999; return true; } out++; return false; } if (p.x < -.06 || (p.x < 0 && p.d < 0)) { if (lab.v.mir) { p.d = 1; p.x = .001; return true; } return false; } return true; });
        ps.push(...born); if (had && !ps.length && !out) lab.note('The photon is gone. An atom that was down took it in.' + (P > .5 ? ' That was bad luck. Send in another one.' : '')); beam = Math.max(0, beam - dt * .7); if (!lab.v.mir && out >= 5 && up() >= 0 && P > .5) lab.hit('more'); if (lab.v.mir && out >= 30) lab.hit('laser'); best = Math.max(best, out); return ps.length > 0 || P > 0 || beam > 0 || up() > 0 || atoms.some(a => a.f > 0);
      },
      draw(g, w, h) {
        if (!atoms) setup(); const sm = w < 600, x0 = sm ? 30 : 52, x1 = w - (sm ? 44 : 96), y0 = 42, y1 = h - 38, X = u => x0 + (x1 - x0) * u, Y = r => y0 + (y1 - y0) * (r + .5) / ROW, red = '#ff4a3d', R = Math.min(sm ? 6.5 : 11, (y1 - y0) / ROW * .26);
        D.box(g, x0, y0 - 6, x1 - x0, y1 - y0 + 12, 6, 'rgba(255,90,80,' + Math.min(.16, .03 + ps.length * .0012) + ')', 'rgba(190,200,240,.25)', 1.2);
        if (lab.v.mir) { D.box(g, x0 - 11, y0 - 12, 9, y1 - y0 + 24, 2, D.fade(g, x0 - 11, 0, x0 - 2, 0, ['#8f97b2', '#f4f7ff', '#8f97b2'])); D.box(g, x1 + 2, y0 - 12, 9, y1 - y0 + 24, 2, 'rgba(214,226,255,.4)', 'rgba(230,238,255,.8)'); if (beam > .02) { g.globalCompositeOperation = 'lighter'; [[26, .12], [13, .3], [5, .8]].forEach(([q, a]) => { g.fillStyle = 'rgba(255,74,61,' + a * beam + ')'; g.fillRect(x1 + 12, (y0 + y1) / 2 - q, w - x1 - 12, q * 2); }); g.globalCompositeOperation = 'source-over'; } }
        atoms.forEach(a => { const x = X((a.c + .5) / COL), y = Y(a.r); if (a.f > 0) D.glow(g, x, y, R * 3.2, [255, 120, 90], .8 * a.f); if (a.up) { D.glow(g, x, y, R * 2.2, [255, 190, 90], .35); D.dot(g, x, y, R, '#ffc857'); } else { D.dot(g, x, y, R, '#2c3044'); D.ring(g, x, y, R, '#737993', 1.3); } });
        const S = sm ? 11 : 16, wl = sm ? 9 : 13, v = .62 * (x1 - x0), top = (y1 - y0) / ROW * .46; [1, -1].forEach(d => { for (let r = 0; r < ROW; r++) { const near = ps.filter(p => p.d === d && p.r === r).map(p => X(p.x)); if (!near.length) continue; const lo = Math.max(x0 - (lab.v.mir ? 0 : 24), Math.min(...near) - 3 * S), hi = Math.min(x1 + (lab.v.mir ? 0 : 60), Math.max(...near) + 3 * S), pts = []; for (let x = lo; x <= hi; x += 1.5) { let q = 0; near.forEach(c => { const z = (x - c) / S; if (z < 3 && z > -3) q += Math.exp(-z * z); }); const a = Math.min(top, (sm ? 4 : 5.5) * Math.sqrt(q)); pts.push([x, Y(r) + a * Math.sin(D.TAU * (x - d * v * t) / wl), a]); } const run = []; pts.forEach(p => { if (p[2] > .5) run.push(p); else if (run.length) { D.path(g, run, red, 2.2); run.length = 0; } }); if (run.length) D.path(g, run, red, 2.2); } });
        D.dot(g, x0 + 6, h - 14, 5, '#ffc857'); D.text(g, 'atom that is up', x0 + 17, h - 13, { s: 12.5 }); D.dot(g, x0 + (sm ? 128 : 150), h - 14, 5, '#2c3044'); D.ring(g, x0 + (sm ? 128 : 150), h - 14, 5, '#737993', 1.3); D.text(g, 'atom that is down', x0 + (sm ? 139 : 161), h - 13, { s: 12.5 }); D.text(g, 'one photon in', x0, 16, { s: 13 }); D.text(g, 'out', w - 10, 16, { s: 13, a: 'right' });
      }
    };
  };

  /* fluorescence: up in one jump, down in smaller steps */
  const glowSteps = d => L.figure(d, {
    dark: true, height: w => w < 520 ? 190 : 200, label: 'Two energy diagrams. On the left an electron goes up in one big ultraviolet jump and comes down in small steps, one of which gives visible light. On the right a photon passes an atom that is up, and two equal photons leave.', cap: 'Left: fluorescence. One strong ultraviolet photon goes in, and weaker photons come out. Right: stimulated emission. One photon goes past an atom that is up, and two equal ones leave.',
    draw(g, w, h) {
      const m = w / 2, y0 = h - 44, y1 = 34, L1 = m * .16, R1 = m * .9; [y0, y1, y1 + (y0 - y1) * .22, y1 + (y0 - y1) * .78].forEach((y, i) => D.line(g, L1, y, R1, y, i < 2 ? '#c9cddd' : '#7a7f98', 1.8)); D.arrow(g, L1 + 22, y0, L1 + 22, y1, '#a08cff', 3); D.text(g, 'UV', L1 + 32, (y0 + y1) / 2, { s: 13.5, b: 600, c: '#cbbfff' }); const x = m * .62; D.arrow(g, x, y1, x, y1 + (y0 - y1) * .22, '#b05a5a', 2.4); D.arrow(g, x, y1 + (y0 - y1) * .22, x, y1 + (y0 - y1) * .78, L.css(470), 3); D.arrow(g, x, y1 + (y0 - y1) * .78, x, y0, '#b05a5a', 2.4); D.text(g, 'visible', x + 10, (y0 + y1) / 2, { s: 13.5, b: 600, c: '#8fd0ff', max: R1 - x - 8 }); D.text(g, 'fluorescence', m * .53, h - 16, { a: 'center', s: 14, b: 600, c: '#fff' });
      const a = m + m * .1, b = w - m * .1, u = y1 + 12, v = y0, red = '#ff5a4d', cx = (a + b) / 2; D.line(g, cx - 34, u, cx + 34, u, '#c9cddd', 1.8); D.line(g, cx - 34, v, cx + 34, v, '#c9cddd', 1.8); D.arrow(g, cx, u + 2, cx, v, red, 3); D.dot(g, cx, u, 5.5, '#dff8ff'); const yy = (u + v) / 2, q = { len: 52, wave: 13, amp: 7, c: red, w: 2.4 }; D.photon(g, a + 22, yy, 0, q); D.photon(g, b - 24, yy - 12, 0, q); D.photon(g, b - 24, yy + 12, 0, q); D.text(g, 'stimulated emission', cx, h - 16, { a: 'center', s: 14, b: 600, c: '#fff', max: m - 10 });
    }
  });

  const ELEM = [['iron', 26], ['cobalt', 27], ['nickel', 28], ['zinc', 30], ['molybdenum', 42], ['silver', 47], ['tin', 50]];

  L.stop({
    id: 'x-rays-lasers', n: 8, nm: 463, title: 'X-rays, glow and lasers', why: 'What else can electrons do when they jump between levels?', secs: ['30.4', '30.5'], min: 25,
    gist: 'The spikes in an X-ray spectrum come from electrons that drop deep inside heavy atoms. In a laser, one photon makes atoms give off more photons just like it.',
    blocks: [
      { t: 'recall', from: 'From stop 7', q: { ask: 'An electron in hydrogen drops from level 2 to level 1. How much energy does the photon have?', ans: 10.2, unit: 'eV', traps: [[17, 'You added the two energies. Take the difference.'], [3.4, 'That is only level 2. Take the difference to level 1, at \u221213.6 eV.']], hint: '*E*_{2} is \u22123.4 eV and *E*_{1} is \u221213.6 eV.', steps: ['\u22123.4 \u2212 (\u221213.6) = 10.2 eV'], say: 'Right. Keep this number in mind. It comes back in this stop, only much bigger.' } },

      { t: 'guess', ask: 'In an X-ray tube, fast electrons crash into a piece of metal. The X-rays that come out show two sharp spikes: two energies with an extra lot of photons. What decides where the spikes are?', a: 1, options: [
        { t: 'The voltage of the tube', say: 'The voltage decides where the X-rays end, and whether the spikes show up at all. Their place depends only on the metal.' },
        { t: 'The metal that the electrons hit', say: 'Yes. Every element has its own spikes.' },
        { t: 'How many electrons hit the metal', say: 'More electrons make more X-rays everywhere. The spikes stay where they are.' }] },

      { t: 'lab', sim: 'xray', title: 'Run an X-ray tube', intro: 'Electrons come out of a hot wire and are pulled into a metal target by a high voltage. The graph sorts the X-rays by their energy.' },

      { t: 'text', title: 'Two ways to make an X-ray', verdict: true, body: [
        '<p><b>Braking.</b> Most of the X-rays come from electrons that are slowed down hard near a nucleus. Some lose a little energy, some a lot, so you get a smooth curve. It ends where one electron gives all its energy to a single photon:</p>',
        '<div class="eq">*E*_{max} = *qV* <small>A tube at 80 kV gives photons with 80 keV at most.</small></div>',
        '<p><b>Dropping.</b> A fast electron can also knock an electron out of level 1 of a metal atom. Then another one drops from level 2 into the hole and gives off a photon. It is the same jump as in hydrogen, 10.2 eV. But a nucleus with *Z* protons pulls much harder, so the energy is about (*Z* \u2212 1)^{2} times bigger:</p>',
        '<div class="eq">*E*_{K\u03b1} \u2248 (*Z* \u2212 1)^{2} \u00d7 10.2 eV <small>One proton is taken off because the electron that stays in level 1 hides it.</small></div>',
        '<p>This is the main spike, called K\u03b1. The smaller spike beside it comes from electrons that drop from level 3.</p>',
        '<p>In 1913 Henry Moseley measured these spikes for one element after another. That is how people learned the number of protons in each atom.</p>'] },

      { t: 'example', title: 'The spike of copper', ask: 'Copper has 29 protons. At what energy is its main X-ray spike, and what is the wavelength?', steps: [
        ['Take one off and square it.', '(29 \u2212 1)^{2} = 28^{2} = 784'],
        ['Multiply by the energy of the jump in hydrogen.', '*E* = 784 \u00d7 10.2 eV = 8,000 eV = 8.00 keV'],
        ['Change it to a wavelength.', '*\u03bb* = ' + L.frac('1240 eV\u00b7nm', '8,000 eV') + ' = 0.155 nm'],
        ['The measured value is 8.05 keV. That is very good for such a simple formula.', '']] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const V = r.step(25, 115, 5), x = K.hc / (V * 1000); return { ask: 'An X-ray tube runs at ' + V + ' kV. What is the shortest wavelength it can make?', ans: x, unit: 'nm', traps: [[K.hc / V, 'The energy is ' + V + ' keV, and that is ' + V + ',000 eV.'], [V * 1000 / K.hc, 'That is upside down. Divide 1240 by the energy.']], hint: 'The strongest photon has all the energy of one electron, ' + V + ' keV. Then *\u03bb* = 1240/*E*.', steps: ['*E* = ' + V + ' keV = ' + V + ',000 eV', '*\u03bb* = 1240 \u00f7 ' + V + ',000 = ' + L.num(x) + ' nm'] }; }
        if (k % 3 === 1) { const [name, Z] = r.pick(ELEM), e = ka(Z); return { ask: 'The element ' + name + ' has ' + Z + ' protons. About how much energy do the photons in its main X-ray spike have, in keV?', ans: e, unit: 'keV', traps: [[Z * Z * 10.2 / 1000, 'Take one proton off first: (*Z* \u2212 1), then square it.'], [(Z - 1) ** 2 * 13.6 / 1000, 'You used 13.6 eV. The jump from level 2 to level 1 has 10.2 eV.'], [(Z - 1) * 10.2 / 1000, 'You forgot to square (*Z* \u2212 1).'], [e * 1000, 'That is in eV. The question asks for keV.']], hint: '(*Z* \u2212 1)^{2} times 10.2 eV. Then divide by 1,000 to get keV.', steps: ['(' + Z + ' \u2212 1)^{2} = ' + (Z - 1) ** 2, (Z - 1) ** 2 + ' \u00d7 10.2 eV = ' + L.fix((Z - 1) ** 2 * 10.2, 0) + ' eV = ' + L.num(e) + ' keV'] }; }
        const x = r.step(.012, .05, .002), V = K.hc / x / 1000; return { ask: 'The shortest wavelength from an X-ray tube is ' + x.toFixed(3) + ' nm. What voltage does the tube run at, in kV?', ans: V, unit: 'kV', traps: [[V * 1000, 'That is in volts. The question asks for kilovolts.'], [K.hc * x, 'You multiplied. Divide 1240 by the wavelength.']], hint: 'Find the energy of the photon in eV. One electron needs just as many volts.', steps: ['*E* = 1240 \u00f7 ' + x.toFixed(3) + ' = ' + L.fix(V * 1000, 0) + ' eV', 'An electron gets that energy from ' + L.fix(V * 1000, 0) + ' V, or ' + L.num(V) + ' kV'] };
      } },

      { t: 'guess', title: 'Guess again', ask: 'A photon flies past an atom whose electron is already up. The photon has exactly the energy of the jump down. What happens?', a: 2, options: [
        { t: 'The atom takes the photon and goes even higher.', say: 'The photon fits the jump <i>down</i> to where the electron came from. It makes the electron drop.' },
        { t: 'Nothing. The atom is already up.', say: 'Something does happen. The passing light makes the electron drop, and a second photon comes out.' },
        { t: 'The electron drops, and two equal photons fly on.', say: 'Yes. Einstein predicted this in 1917, more than forty years before the first laser.' }] },

      { t: 'lab', sim: 'laser', nav: 'Build a laser', title: 'Build a laser', intro: 'Here are 75 atoms, each with two levels. A photon that meets an atom that is down gets taken in. A photon that meets an atom that is up makes it drop, and then there are two photons. How the pump lifts so many atoms is left out here. Real lasers need at least one more level for it.' },

      { t: 'text', title: 'From glow to laser', verdict: true, body: [
        '<p>Under a black light a white shirt glows blue. Ultraviolet photons lift electrons in the cloth high up. The electrons come down in smaller steps, and one of these steps gives visible light. This is called <b>fluorescence</b>.</p>',
        glowSteps,
        '<p>Usually an atom drops by itself, at any moment and in any direction. But a passing photon with the right energy can make it drop. This is <b>stimulated emission</b>, and the new photon is an exact copy of the first.</p><p>A laser needs more atoms up than down, because otherwise the light gets lost, as you saw. The name says how it works: <b>l</b>ight <b>a</b>mplification by <b>s</b>timulated <b>e</b>mission of <b>r</b>adiation.</p>'] },

      { t: 'check', qs: [
        { ask: 'An X-ray tube has a copper target. Its spectrum is a smooth band with a few narrow spikes. You turn the voltage up from 40 kV to 60 kV. What changes?', a: 0, options: [['The X-rays now reach up to 60 keV, and the spikes stay where they are.', 'Right. The voltage sets the end, and copper sets the spikes.'], ['The spikes move to higher energies.', 'The spikes belong to copper. They do not move.'], ['Nothing, because the metal is the same.', 'Each electron now brings more energy, so the strongest photons get stronger.']] },
        { ask: 'A shirt glows blue under an ultraviolet lamp. Why doesn\u2019t it glow ultraviolet?', a: 1, options: [['The shirt adds energy to the light.', 'Blue photons have less energy than ultraviolet ones, so energy is lost and not added.'], ['The electrons come back down in smaller steps, and each step gives a weaker photon.', 'Right. One big jump up, several small steps down.'], ['The blue light is just reflected from the lamp.', 'Then it would not matter which cloth it is. The glow is made inside the shirt.']] },
        { ask: 'The atoms in a laser have a lower and an upper energy level. What does the laser need, so that light gets stronger on its way through the atoms?', a: 2, options: [['A very bright lamp to start with', 'One photon is enough to start it.'], ['All atoms on the lower level', 'An atom on the lower level takes the photon in, so the light gets weaker.'], ['More atoms on the upper level than on the lower level', 'Right. Then a photon meets an atom that gives light more often than one that takes it.']] }] },

      { t: 'book', secs: ['30.4', '30.5'], look: ['The graph of an X-ray spectrum with its spikes.', 'How a laser is built, and the list of things lasers are used for.'], q: { ask: 'Example 30.2 works out the energy of the main X-ray spike (K\u03b1) of tungsten. What does the book get, in keV?', ans: 54.4, abs: .5, unit: 'keV', hint: 'Look at the last line of the solution.', steps: ['Tungsten has 74 protons: (74 \u2212 1)^{2} = 73^{2} = 5,329', '5,329 \u00d7 10.2 eV = 54,356 eV = 54.4 keV'], say: 'Right. The formula from this stop gives the same: 73^{2} \u00d7 10.2 eV. The measured spike is at 59.3 keV, because for such a heavy atom the formula is a little too simple.' } },

      { t: 'tell', ask: 'How does a laser turn one photon into a strong beam?', model: 'First a pump lifts most of the atoms up. When a photon with the right energy passes one of them, the atom drops and gives off a second photon that is just like the first. These two hit more atoms and become four, and so on. Mirrors send the light back and forth, so it gets stronger every time.', points: ['More atoms are up than down.', 'A passing photon makes an atom give off an equal photon.', 'Mirrors send the light through the atoms again and again.'] }
    ]
  });
})();
