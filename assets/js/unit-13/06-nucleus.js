/* Stop 6. Atoms, electrons and the nucleus. OpenStax 30.1 and 30.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k, el = L.el;

  /* ---------- a grain in water, seen through a microscope ---------- */
  L.sims.brown = lab => {
    const W = 600, H = 300, R = 25, M = 26; let mol = null, gr = null, path = [], t = 0, seen = 0;
    const setup = () => { mol = Array.from({ length: 240 }, () => { let x, y; do { x = lab.rnd() * W; y = lab.rnd() * H; } while (Math.hypot(x - W / 2, y - H / 2) < R + 8); const a = lab.rnd() * D.TAU, v = 110 + lab.rnd() * 130; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }; }); gr = { x: W / 2, y: H / 2, vx: 0, vy: 0 }; path = []; };
    return {
      controls: [{ k: 'show', type: 'check', name: 'Show the water molecules', def: false }],
      tasks: [
        { id: 'watch', ask: 'Watch the grain for a few seconds. Nobody touches it. What could make it jump around?', when: () => t > 5, hold: 0, say: 'In 1827 the botanist Robert Brown saw this under his microscope, and he had no explanation.' },
        { id: 'show', ask: 'Now make the water molecules visible.', when: () => lab.v.show, hold: 2.5, say: 'Molecules hit the grain from all sides, but never quite evenly. In 1905 Einstein worked out how far a grain should wander. The measurements agreed, and after that hardly anyone doubted that atoms are real.' }
      ],
      height: w => w * (w < 600 ? .62 : .5), describe: () => 'A grain in water jumps around on a zigzag path. ' + (lab.v.show ? 'Hundreds of small molecules hit it from all sides.' : 'Nothing else can be seen.'),
      tick(dt) {
        if (!mol) setup(); t += dt; if (lab.v.show) seen += dt;
        for (let s = 0; s < 2; s++) { const d = dt / 2; mol.forEach(p => { p.x += p.vx * d; p.y += p.vy * d; if (p.x < 0 || p.x > W) { p.vx = Math.sign(W / 2 - p.x) * Math.abs(p.vx); } if (p.y < 0 || p.y > H) { p.vy = Math.sign(H / 2 - p.y) * Math.abs(p.vy); } const dx = p.x - gr.x, dy = p.y - gr.y, q = Math.hypot(dx, dy); if (q < R + 2.5 && q > 0) { const nx = dx / q, ny = dy / q, rel = (p.vx - gr.vx) * nx + (p.vy - gr.vy) * ny; if (rel < 0) { const J = 2 * rel / (1 + 1 / M); p.vx -= J * nx; p.vy -= J * ny; gr.vx += J * nx / M; gr.vy += J * ny / M; } p.x = gr.x + nx * (R + 2.6); p.y = gr.y + ny * (R + 2.6); } }); gr.vx -= gr.vx * 1.1 * d; gr.vy -= gr.vy * 1.1 * d; gr.vx += (W / 2 - gr.x) * .12 * d; gr.vy += (H / 2 - gr.y) * .2 * d; gr.x += gr.vx * d; gr.y += gr.vy * d; }
        const l = path[path.length - 1]; if (!l || Math.hypot(l[0] - gr.x, l[1] - gr.y) > 1.6) path.push([gr.x, gr.y]); if (path.length > 700) path.shift(); return true;
      },
      draw(g, w, h) {
        if (!mol) setup(); const k = w / W, oy = (h - H * k) / 2, X = x => x * k, Y = y => oy + y * k; g.fillStyle = '#06141b'; g.fillRect(0, 0, w, h); if (lab.v.show) mol.forEach(p => D.dot(g, X(p.x), Y(p.y), Math.max(1.8, 2.7 * k), 'rgba(120,205,235,.75)')); if (path.length > 1) D.path(g, path.map(p => [X(p[0]), Y(p[1])]), 'rgba(255,200,87,.75)', 1.5);
        const x = X(gr.x), y = Y(gr.y), r = R * k, q = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); q.addColorStop(0, '#ffe7ad'); q.addColorStop(1, '#9b6a17'); D.dot(g, x, y, r, q); D.text(g, !lab.v.show ? 'a grain in water under the microscope' : w < 600 ? 'Real molecules are thousands of times smaller.' : 'Drawn far too big: real molecules are thousands of times smaller than the grain.', 12, h - 15, { s: 13, max: w - 24, halo: '#06141b' });
      }
    };
  };

  /* ---------- alpha particles at a gold atom ----------
     Lengths in femtometers. A 5 MeV alpha particle and a gold nucleus: head-on it gets as close as 45.5 fm. */
  const NEAR = 45.5, turn = b => 2 * Math.atan(NEAR / 2 / Math.max(1e-6, Math.abs(b)));
  L.alphaTurn = turn;
  L.sims.aim = lab => {
    const HALF = 1000, N = 8000; let at = null, shot = null, tracks = [], rain = null, t = 0, last = null;
    const place = () => { if (at == null) at = lab.memo.at = lab.memo.at == null ? (lab.rnd() < .5 ? -1 : 1) * Math.round(180 + lab.rnd() * 460) : lab.memo.at; return at; };
    const soft = () => lab.v.atom === 'soft', bent = () => lab.memo.bent || 0;
    const fire = () => { if (shot) return; rain = null; shot = { x: -1700, y: lab.v.y, vx: 1, vy: 0, p: [[-1700, lab.v.y]], go: true }; };
    const land = () => {
      const a = Math.abs(Math.atan2(shot.vy, shot.vx)) * 180 / Math.PI; last = a; tracks.push({ p: shot.p, a }); if (tracks.length > 14) tracks.shift(); shot = null;
      if (soft()) { lab.note('It went straight through, as good as unbent.'); return; }
      if (a >= 10) { lab.memo.bent = Math.min(3, bent() + 1); lab.save(); lab.drawTasks(); if (bent() >= 3) lab.hit('bend'); } if (a >= 120) lab.hit('back');
      lab.note(a >= 120 ? 'It came back, turned around by ' + Math.round(a) + '\u00b0.' : a >= 10 ? 'Bent by ' + Math.round(a) + '\u00b0. In which direction did it turn away?' : 'Almost straight on, bent by only ' + a.toFixed(1) + '\u00b0.');
    };
    const pour = () => { if (rain && rain.n < N) return; shot = null; rain = { n: 0, c: [0, 0, 0], f: [], soft: soft(), all: null }; const u = Array.from({ length: N }, (_, i) => (i + lab.rnd()) / N), a = u.map(q => soft() ? Math.abs(L.gauss(lab.rnd)) * .5 : 2 * Math.atan(Math.sqrt(1 / N / q)) * 180 / Math.PI); for (let i = N - 1; i > 0; i--) { const j = Math.floor(lab.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } rain.all = a; lab.note(''); };
    return {
      change(k) { if (k === 'atom') { tracks = []; rain = null; shot = null; lab.enable('y', !soft()); lab.enable('one', !soft()); } }, start() { place(); },
      controls: [
        { k: 'y', name: 'Aim higher or lower', min: -HALF, max: HALF, step: 10, def: 0, show: v => v === 0 ? 'middle' : L.fix(Math.abs(v), 0) + '\u00a0fm ' + (v < 0 ? 'down' : 'up') },
        { k: 'atom', type: 'pick', name: 'Kind of atom', def: 'real', options: [['real', 'The real one'], ['soft', 'The \u201csoft cake\u201d of 1904']] },
        { k: 'one', type: 'button', name: 'Fire one', main: true, press: fire }, { k: 'all', type: 'button', name: 'Fire 8,000 at a gold foil', press: pour }],
      tasks: [
        { id: 'bend', ask: 'Something is hidden in there. Fire at different heights until three of your shots have clearly bent away.', count: () => bent() + ' of 3', hint: 'Shoot at many different heights. Where a path bends, shoot again close by.', say: 'Something in there pushes them away, so it must be positive like the alpha particles. And it is tiny, because most shots go past it almost straight.' },
        { id: 'back', ask: 'Now find it. Hit it so well that the alpha particle comes back.', hint: 'Shots above the hidden thing bend up, and shots below it bend down. Aim between them.', say: 'Head-on. Whatever turned that particle around has to be very heavy as well as tiny. This is the nucleus.' },
        { id: 'foil', ask: 'Rutherford\u2019s team could not aim. They shot at a thin gold foil and counted. Fire 8,000.', say: 'Nearly all of them go straight on. About one in 8,000 comes back.' },
        { id: 'soft', ask: 'Before 1911 people thought of the atom as a soft cake: the positive charge spread out, with the electrons in it like raisins. Fire 8,000 at that one.', say: 'Not a single one comes back. Spread out like that, the charge is far too thin to turn an alpha particle around. So the cake model was wrong.' }
      ],
      height: w => w < 600 ? 330 : 390,
      describe: () => rain ? 'A gold foil with a round screen around it. ' + rain.c[0] + ' alpha particles went straight on, ' + rain.c[1] + ' were bent, ' + rain.c[2] + ' came back.' : 'The very middle of a gold atom. ' + (last == null ? 'No shots yet.' : 'The last alpha particle was bent by ' + Math.round(last) + ' degrees.') + (lab.memo.t.back ? ' The nucleus is a tiny dot.' : ' Something is hidden here.'),
      tick(dt) {
        t += dt; place();
        if (shot) { let left = dt * 2100; while (left > 0) { const dx = shot.x, dy = shot.y - at, r = Math.max(4, Math.hypot(dx, dy)), h = Math.min(left, Math.max(.25, r * .02)), k = soft() ? 0 : NEAR / 2 / (r * r * r); shot.vx += dx * k * h / 2; shot.vy += dy * k * h / 2; shot.x += shot.vx * h; shot.y += shot.vy * h; const X = shot.x, Y = shot.y - at, q = Math.max(4, Math.hypot(X, Y)), m = soft() ? 0 : NEAR / 2 / (q * q * q); shot.vx += X * m * h / 2; shot.vy += Y * m * h / 2; left -= h; const p = shot.p[shot.p.length - 1]; if (Math.hypot(p[0] - shot.x, p[1] - shot.y) > (q < 150 ? 3 : 22)) shot.p.push([shot.x, shot.y]); if (Math.abs(shot.x) > 1750 || Math.abs(shot.y) > 1080) { shot.p.push([shot.x, shot.y]); land(); break; } } }
        if (rain && rain.n < N) { const k = Math.min(N - rain.n, Math.ceil(dt * 2300)); for (let i = 0; i < k; i++) { const a = rain.all[rain.n++]; rain.c[a < 10 ? 0 : a <= 90 ? 1 : 2]++; if (a > 90 || lab.rnd() < .22) rain.f.push([a * (lab.rnd() < .5 ? -1 : 1), t, a > 90]); } if (rain.n >= N) lab.hit(rain.soft ? 'soft' : 'foil'); }
        if (rain) rain.f = rain.f.filter(f => f[2] || t - f[1] < .5); return !!shot || !!rain;
      },
      draw(g, w, h) {
        const sm = w < 600;
        if (rain) {
          const cx = w * (sm ? .5 : .4), cy = h * (sm ? .4 : .5), R = Math.min(h * (sm ? .33 : .42), w * .36), A = a => [cx + Math.cos(a * Math.PI / 180) * R, cy - Math.sin(a * Math.PI / 180) * R]; g.globalCompositeOperation = 'lighter'; D.line(g, 0, cy, cx, cy, 'rgba(255,200,87,.35)', 7); D.line(g, 0, cy, cx, cy, 'rgba(255,225,160,.8)', 2); rain.f.forEach(f => { const [x, y] = A(f[0]), a = f[2] ? 1 : Math.max(0, 1 - (t - f[1]) / .5); D.line(g, cx, cy, x, y, f[2] ? 'rgba(255,122,128,.95)' : 'rgba(255,200,87,' + .28 * a + ')', f[2] ? 2.4 : 1.2); D.glow(g, x, y, f[2] ? 20 : 11, f[2] ? [255, 122, 128] : [255, 214, 130], a); }); g.globalCompositeOperation = 'source-over';
          D.ring(g, cx, cy, R, 'rgba(170,180,215,.45)', 5); D.box(g, cx - 3, cy - R * .42, 6, R * .84, 1, D.fade(g, cx - 3, 0, cx + 3, 0, ['#b98316', '#ffe49a', '#b98316'])); D.text(g, 'gold foil', cx + 9, cy - R * .42 - 9, { s: 13 }); D.text(g, 'alpha particles', 8, cy + 18, { s: 13, halo: '#000' });
          const rows = [['Straight on (less than 10\u00b0)', rain.c[0], '#fff'], ['Bent (10\u00b0 to 90\u00b0)', rain.c[1], '#fff'], ['Back again (more than 90\u00b0)', rain.c[2], rain.c[2] ? D.c.rose : '#fff']], x = sm ? 16 : w * .69, y0 = sm ? h * .8 : h * .32; rows.forEach((r, i) => { const y = y0 + i * (sm ? 21 : 62); if (sm) { D.text(g, r[0], x, y, { s: 13.5 }); D.text(g, L.fix(r[1], 0).replace(/^(\d)(\d{3})$/, '$1,$2'), w - 16, y, { s: 15, b: 700, c: r[2], a: 'right' }); } else { D.text(g, r[0], x, y, { s: 13.5, max: w - x - 10 }); D.text(g, String(r[1]).replace(/^(\d)(\d{3})$/, '$1,$2'), x, y + 23, { s: 25, b: 700, f: D.HEAD, c: r[2] }); } }); return;
        }
        const k = h / (2 * HALF), X = x => w * .5 + x * k, Y = y => h / 2 - y * k, found = lab.memo.t.back && !soft(); if (soft()) { g.fillStyle = 'rgba(255,170,120,.13)'; g.fillRect(0, 0, w, h); D.text(g, 'positive charge, spread out evenly', w / 2, 20, { a: 'center', s: 13.5 }); }
        const line = (p, c, n) => D.path(g, p.map(q => [X(q[0]), Y(q[1])]), c, n); tracks.forEach(q => { line(q.p, q.a >= 120 ? 'rgba(255,122,128,.85)' : q.a >= 10 ? 'rgba(255,200,87,.7)' : 'rgba(170,180,215,.42)', q.a >= 10 ? 1.8 : 1.3); });
        if (shot) { line(shot.p, '#ffe2a0', 2); const x = X(shot.x), y = Y(shot.y); D.glow(g, x, y, 22, [255, 200, 87], .9); D.dot(g, x, y, 5, '#fff3d4'); }
        const gy = Y(lab.v.y); if (!soft()) { D.box(g, -4, gy - 11, 30, 22, 4, D.fade(g, 0, gy - 11, 0, gy + 11, ['#5a5f77', '#c4c9da', '#3f4358'])); D.box(g, 24, gy - 5, 9, 10, 2, '#c4c9da'); D.line(g, 38, gy, X(0) - 30, gy, 'rgba(255,255,255,.2)', 1, [2, 7]); }
        if (found) { D.glow(g, X(0), Y(place()), 26, [255, 110, 110], .9); D.dot(g, X(0), Y(place()), 3.2, '#fff'); D.text(g, 'nucleus', X(0) + 13, Y(place()) - 15, { s: 13.5, b: 600, c: '#fff', halo: '#000' }); }
        D.text(g, sm ? 'The middle of a gold atom' : 'The very middle of a gold atom. The whole atom is about 140 times as high as this picture.', w - 10, h - 13, { s: 12.5, a: 'right', max: w - 50 });
      }
    };
  };

  /* an atom as big as a football field */
  const field = d => L.figure(d, {
    dark: true, height: w => Math.min(360, w * .72), label: 'A football field seen from above with a circle as wide as the field is long. In its center is a dot one millimeter wide.', cap: 'If an atom were as wide as a football field is long, its nucleus would be a grain of about 1 mm at the center. Everything else is empty, apart from the electrons.',
    draw(g, w, h) { const L0 = Math.min(w * .9, h - 28), W0 = L0 * .444, x = (w - L0) / 2, y = (h - W0) / 2; g.fillStyle = '#123d24'; g.fillRect(x, y, L0, W0); for (let i = 0; i <= 10; i++) D.line(g, x + L0 * i / 10, y, x + L0 * i / 10, y + W0, 'rgba(255,255,255,.4)', i % 10 ? 1 : 2.4); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.6; g.strokeRect(x, y, L0, W0); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); D.glow(g, w / 2, h / 2, L0 / 2, [111, 227, 255], .3); D.ring(g, w / 2, h / 2, L0 / 2, 'rgba(111,227,255,.9)', 1.6, [5, 5]); g.restore(); D.dot(g, w / 2, h / 2, 1.4, '#fff'); D.line(g, w / 2 + 5, h / 2 - 5, w / 2 + 34, h / 2 - 34, '#fff', 1.2); D.text(g, 'nucleus', w / 2 + 38, h / 2 - 39, { s: 14, b: 600, c: '#fff', halo: '#0c2917' }); }
  });

  L.stop({
    id: 'nucleus', n: 6, nm: 508, title: 'Finding the nucleus', why: 'How do you find something you can\u2019t see?', secs: ['30.1', '30.2'], min: 25,
    gist: 'An atom is almost empty. All of its positive charge and nearly all of its mass sit in a nucleus that is 100,000 times smaller than the atom.',
    blocks: [
      { t: 'recall', from: 'From stop 3', q: { ask: 'A photon has a wavelength of 200 nm. How much energy does it have?', ans: 6.2, unit: 'eV', traps: [[200 / 1240, 'That is upside down. Divide 1240 by the wavelength.']], hint: 'Divide 1240 eV\u00b7nm by the wavelength.', steps: ['*E* = 1240 \u00f7 200 = 6.20 eV'], say: 'Right. You will need this formula again in the next stop.' } },

      { t: 'lab', sim: 'brown', title: 'Something is pushing', intro: 'Look through a microscope at a grain in a drop of water. The water is perfectly still.' },

      { t: 'text', title: 'Atoms are real, and they have parts', body: [
        '<p>In 1897 J. J. Thomson studied the rays in an empty glass tube with a high voltage across it. They turned out to be particles, and they were the same for every metal he tried. Compared with their mass they carry an enormous charge, \u22121.76 \u00d7 10^{11} C for each kilogram. They are about 1,800 times lighter than the lightest atom. Thomson had found the <b>electron</b>, the first piece of an atom.</p>',
        '<p>How big is the charge of one electron? Robert Millikan let tiny drops of oil float between two charged plates and measured the charge on each drop, one after the other. In the next part you get five drops like his.</p>'] },

      { t: 'check', title: 'Find the smallest piece of charge', qs: [
        { ask: 'Five oil drops carry these charges, each times 10^{\u221219} C: &nbsp; <b>4.81, &nbsp; 8.01, &nbsp; 3.20, &nbsp; 11.21, &nbsp; 6.41</b>. Every one is a whole number of equal pieces. How big is one piece?', ans: 1.6, tol: .013, unit: '\u00d7 10^{\u221219} C', traps: [[3.2, 'That works for 3.20 and 6.41. But 4.81 is one and a half times 3.20.'], [.8, 'Everything fits, but then every drop would have an even number of pieces. That would be a strange coincidence. Try a bigger piece.']], hint: 'Look at the differences, for example 4.81 \u2212 3.20.', steps: ['The difference between 4.81 and 3.20 is 1.61, and between 8.01 and 6.41 it is 1.60', '3.20 \u00f7 1.60 = 2, &nbsp; 4.81 \u00f7 1.60 = 3, &nbsp; 6.41 \u00f7 1.60 = 4, &nbsp; 8.01 \u00f7 1.60 = 5, &nbsp; 11.21 \u00f7 1.60 = 7', 'All whole numbers, so one piece is 1.60 \u00d7 10^{\u221219} C'], say: 'Right: 2, 3, 4, 5 and 7 pieces. 1.60 \u00d7 10^{\u221219} C is the charge of one electron. You found it the way Millikan did.' }] },

      { t: 'example', title: 'A floating drop', ask: 'An oil drop with a mass of 8.16 \u00d7 10^{\u221215} kg floats in an electric field of 1.00 \u00d7 10^{5} V/m. How many extra electrons does it carry?', steps: [
        ['It floats, so the electric force is as big as its weight.', '*qE* = *mg*'],
        ['Solve for the charge.', '*q* = ' + L.frac('*mg*', '*E*') + ' = ' + L.frac('(8.16 \u00d7 10^{\u221215} kg)(9.80 m/s^{2})', '1.00 \u00d7 10^{5} V/m') + ' = 8.00 \u00d7 10^{\u221219} C'],
        ['Divide by the charge of one electron.', '*N* = ' + L.frac('8.00 \u00d7 10^{\u221219} C', '1.60 \u00d7 10^{\u221219} C') + ' = 5'],
        ['Five extra electrons. You always get a whole number.', '']] },

      { t: 'guess', ask: 'Alpha particles are heavy, positive and very fast. In 1909 a team led by Ernest Rutherford shot them at a gold foil more than a hundred times thinner than a hair. What do you think happened?', a: 1, options: [
        { t: 'All of them went straight through.', say: 'Nearly all of them did, and everyone expected that. But about one in 8,000 came back.' },
        { t: 'Most went straight through, but a few came back.', say: 'Yes. About one in 8,000 came back, and nobody had expected that.' },
        { t: 'Most of them bounced back.', say: 'Only about one in 8,000 did. Nearly all of them went straight through.' }] },

      { t: 'lab', sim: 'aim', title: 'Hunt for something hidden', intro: 'You look at the very middle of a gold atom. Somewhere in this picture there is something you can\u2019t see. Shoot alpha particles at it and use what you see to find it. Heights are in femtometers (fm). 1 fm is 10^{\u221215} m.', nav: 'Hunt for the nucleus' },

      { t: 'text', title: 'The atom is almost empty', verdict: true, body: [
        '<p>An alpha particle is 7,000 times heavier than an electron, so electrons can\u2019t stop it. To turn it around, you need a lot of positive charge and a lot of mass in one tiny place. Rutherford called this place the <b>nucleus</b>.</p>',
        '<p>An atom is about 10^{\u221210} m wide, and its nucleus only about 10^{\u221215} m. Still, the nucleus holds more than 99.9% of the mass.</p>',
        field,
        '<p>But this atom had a problem. An electron that circles around a nucleus should give off light all the time and lose energy. It should crash into the nucleus in less than a billionth of a second. Atoms don\u2019t do that. The next stop shows how Niels Bohr got around it.</p>'] },

      { t: 'sort', title: 'Who found what?', ask: 'Match each discovery to the person.', cats: ['Thomson', 'Millikan', 'Einstein', 'Rutherford'], miss: 'Not this one. Think back to the experiments you just did.', items: [
        ['The jumping of a grain in water shows that atoms are real.', 2, 'Right. He worked out in 1905 how far the grain should wander.'],
        ['The rays in an empty glass tube are particles, the same for every metal.', 0, 'Right. That was the discovery of the electron, in 1897.'],
        ['Electric charge comes in pieces of 1.60 \u00d7 10^{\u221219} C.', 1, 'Right. He measured it with floating oil drops.'],
        ['Nearly all the mass of an atom sits in a tiny nucleus.', 3, 'Right. A few alpha particles came back from the gold foil.']] },

      { t: 'practice', make: (r, k) => {
        if (k % 2 === 0) { const N = r.step(2, 9, 1), E = r.pick([5e4, 6e4, 8e4, 1e5, 1.2e5, 1.5e5, 2e5]), m = +(N * K.e * E / K.g).toPrecision(3), q = m * K.g / E; return { ask: 'An oil drop with a mass of ' + L.sci(m) + ' kg floats in an electric field of ' + L.sci(E) + ' V/m. How many extra electrons does it carry?', ans: N, tol: .03, unit: 'electrons', traps: [[m / E / K.e, 'You left out *g*. The weight is *mg*.'], [q, 'That is the charge in coulombs. Divide it by the charge of one electron.']], hint: 'It floats, so *qE* = *mg*. Find *q*, then divide by 1.60 \u00d7 10^{\u221219} C.', steps: ['*q* = *mg*/*E* = ' + L.sci(m) + ' \u00d7 9.80 \u00f7 (' + L.sci(E) + ') = ' + L.sci(q) + ' C', '*N* = ' + L.sci(q) + ' \u00f7 (1.60 \u00d7 10^{\u221219}) = ' + (+q.toPrecision(3) / K.e).toFixed(2) + ', so ' + N] }; }
        const [name, d, s] = r.pick([['a marble', .015, '1.5 cm'], ['a golf ball', .043, '4.3 cm'], ['a baseball', .074, '7.4 cm'], ['a basketball', .24, '24 cm'], ['a pea', .008, '0.8 cm']]), D0 = d * 1e5 / 1000; return { ask: 'Imagine a nucleus as big as ' + name + ' (' + s + ' wide). An atom is 100,000 times wider than its nucleus. How wide would the whole atom be, in kilometers?', ans: D0, unit: 'km', traps: [[D0 * 1000, 'That is in meters. The question asks for kilometers.']], hint: 'Multiply the width by 100,000 and change the unit.', steps: [s + ' = ' + d + ' m', d + ' m \u00d7 100,000 = ' + L.fix(d * 1e5, 0) + ' m = ' + L.num(D0, 2) + ' km'], say: 'Right. And all of that space is empty, apart from a few electrons.' };
      } },

      { t: 'check', qs: [
        { ask: 'Alpha particles are shot at a very thin gold foil. Nearly all of them go straight through. What does this tell you?', a: 0, options: [['Most of an atom is empty space.', 'Right. They hardly ever come near anything heavy.'], ['Alpha particles are too fast to be stopped.', 'The same fast particles do bounce back when they hit a nucleus.'], ['Gold is a soft metal.', 'How soft the metal is does not matter to a single particle that flies between the atoms.']] },
        { ask: 'Alpha particles are shot at a very thin gold foil. A few of them come straight back. What does this tell you?', a: 2, options: [['They hit an electron.', 'An alpha particle is 7,000 times heavier than an electron. It would brush it aside.'], ['The foil is thicker in some places.', 'A thicker foil would slow them down a little more, but not turn them around.'], ['There is something small, heavy and positive in each atom.', 'Right. Only a strong push from something very heavy turns them around.']] },
        { ask: 'How wide is a nucleus compared with its atom?', a: 1, options: [['About half as wide', 'Then its charge would be spread out almost as thinly as in the soft cake, and not one alpha particle would come back.'], ['About 100,000 times narrower', 'Right. 10^{\u221215} m compared with 10^{\u221210} m.'], ['About 100 times narrower', 'It is much smaller than that. Compare 10^{\u221215} m with 10^{\u221210} m.']] }] },

      { t: 'book', secs: ['30.1', '30.2'], look: ['The path of a grain in water, drawn point by point.', 'The drawing of alpha particles going past nuclei in the gold foil.'], q: { ask: 'In Rutherford\u2019s experiment, about one alpha particle in how many came straight back?', ans: 8000, abs: 100, unit: '', hint: 'Look in section 30.2, in the part about the nucleus.', say: 'Right. You fired just enough to see one.' } },

      { t: 'tell', ask: 'How did Rutherford find the nucleus without ever seeing it?', model: 'He shot alpha particles at a thin gold foil and watched where they went. Nearly all of them went straight through, so an atom must be mostly empty. A few came back, so there has to be something tiny, heavy and positive in the middle that pushes them away.', points: ['Most alpha particles went straight through: the atom is mostly empty.', 'A few came back: something heavy turned them around.', 'It is positive, because it pushes positive particles away.'] }
    ]
  });
})();
