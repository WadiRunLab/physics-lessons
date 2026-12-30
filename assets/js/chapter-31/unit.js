/* Chapter 31: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page.
   First come the helpers that several stops share: true chance, the names of the elements, nuclei made of packed balls, the symbols of the rays, a dark room, a counter, and the tracks of a cloud chamber. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* A, B, G: the colors of alpha, beta and gamma rays. MEV: the energy of 1 u in MeV. MH, MN, MA: masses of a hydrogen atom, a neutron and a helium atom in u */
  const U = L.c31 = { A: '#ffb066', B: '#74b8ff', G: '#8ff0b8', MEV: 931.5, MH: 1.007825, MN: 1.008665, MA: 4.002602 };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* A random problem in which two typical mistakes never give the same number, and none gives the right one: it is drawn again until that is so. */
  U.fresh = make => (r, k) => { let q; for (let i = 0; i < 90; i++) { q = make(r, k); if (q.ans == null) break; const t = (q.traps || []).map(e => e[0]).filter(isFinite), n = q.abs, far = (a, b, d) => Math.abs(a - b) > d * Math.min(Math.abs(a), Math.abs(b)); if (t.every((v, j) => (n ? Math.abs(v - q.ans) > 2 * n : far(v, q.ans, .035)) && t.slice(j + 1).every(u => far(v, u, n ? .013 : .026)))) break; /* counted things (abs) may lie close together: 144 and 146 neutrons */ } return q; };

  /* ---------- true chance ----------
     clicks: how many come when m are expected. some: how many of n nuclei decay when each one has the chance p. Every single event is drawn, nothing is smoothed. */
  U.clicks = (m, rnd) => { let n = 0; for (; m > 0; m -= 400) { const end = Math.exp(-Math.min(400, m)); let p = rnd(); while (p > end) { n++; p *= rnd(); } } return n; };
  U.some = (n, p, rnd) => { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k; };

  /* ---------- the elements ---------- number 0 is the neutron, 96 is curium */
  const SYM = 'n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm'.split(' ');
  const NAME = 'neutron hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminum silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton rubidium strontium yttrium zirconium niobium molybdenum technetium ruthenium rhodium palladium silver cadmium indium tin antimony tellurium iodine xenon cesium barium lanthanum cerium praseodymium neodymium promethium samarium europium gadolinium terbium dysprosium holmium erbium thulium ytterbium lutetium hafnium tantalum tungsten rhenium osmium iridium platinum gold mercury thallium lead bismuth polonium astatine radon francium radium actinium thorium protactinium uranium neptunium plutonium americium curium'.split(' ');
  U.sym = Z => SYM[Z]; U.name = Z => NAME[Z]; U.iso = (Z, A) => NAME[Z] + '\u2011' + A; U.big = s => s[0].toUpperCase() + s.slice(1);
  /* the way it is written in the book: the number of nucleons above the number of protons, in front of the symbol. nuc(-1, 0, 'e') is an electron. */
  U.nuc = (Z, A, s) => '<span style="white-space:nowrap"><span style="display:inline-block;vertical-align:-.36em;font-size:.68em;line-height:1.04;text-align:right;margin-right:.07em">' + A + '<br>' + (typeof Z === 'number' ? L.fix(Z, 0) : Z) + '</span>' + (s || SYM[Z]) + '</span>';

  /* ---------- nuclei ----------
     pack(A): places of A balls that are pulled together until they touch, in units of the radius of one ball, the inner ones first. nucleus(Z, N): the same with p (proton) or n (neutron) for each ball. */
  const packs = {}, made = {};
  U.pack = A => {
    if (packs[A]) return packs[A]; const r = L.rng(A * 101 + 7), p = []; while (p.length < A) { const q = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]; if (q[0] ** 2 + q[1] ** 2 + q[2] ** 2 <= 1) p.push(q.map(v => v * 1.3 * Math.cbrt(A))); }
    for (let t = 0; t < 150; t++) { const pull = .06 * (1 - t / 150) + .002; p.forEach(q => { for (let k = 0; k < 3; k++) q[k] *= 1 - pull; }); for (let i = 1; i < A; i++) for (let j = 0; j < i; j++) { const a = p[i], b = p[j], x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2], q = x * x + y * y + z * z; if (q >= 4) continue; const d = Math.sqrt(q) || 1e-6, m = (2 - d) / d * .5; a[0] += x * m; a[1] += y * m; a[2] += z * m; b[0] -= x * m; b[1] -= y * m; b[2] -= z * m; } }
    const c = [0, 1, 2].map(k => p.reduce((s, q) => s + q[k], 0) / A); return packs[A] = p.map(q => q.map((v, k) => v - c[k])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  };
  U.nucleus = (Z, N) => made[Z + '.' + N] || (made[Z + '.' + N] = (() => { const k = L.dice('kinds' + (Z + N)).mix(Array.from({ length: Z + N }, (_, i) => i < Z ? 'p' : 'n')); return U.pack(Z + N).map((q, i) => [q[0], q[1], q[2], k[i]]); })());
  /* One ball: p warm with a plus sign, n cool without a sign, e blue with a minus sign. The pictures are made once and then only copied. deep: 0 in front ... 1 at the back, darker */
  const TONE = { p: [255, 122, 102], n: [150, 166, 206], e: [96, 172, 255] }, pics = {};
  const pic = (k, d) => pics[k + d] || (pics[k + d] = (() => {
    const s = 96, m = s / 2, cv = document.createElement('canvas'); cv.width = cv.height = s; const g = cv.getContext('2d'), c = TONE[k], mix = (q, to) => 'rgb(' + c.map(v => Math.round(v + (to - v) * q)).join(',') + ')', q = g.createRadialGradient(s * .36, s * .3, 2, m, m, m - 1); q.addColorStop(0, mix(.72, 255)); q.addColorStop(.42, mix(0, 0)); q.addColorStop(1, mix(.64, 0)); D.dot(g, m, m, m - 1, q);
    if (k !== 'n') { D.line(g, s * .3, m, s * .7, m, 'rgba(255,255,255,.95)', 9); if (k === 'p') D.line(g, m, s * .3, m, s * .7, 'rgba(255,255,255,.95)', 9); } if (d) D.dot(g, m, m, m - .5, 'rgba(5,7,18,' + d * .15 + ')'); return cv;
  })());
  U.ball = (g, x, y, r, k, deep) => { if (r > .3) g.drawImage(pic(k, Math.round(lim(deep || 0, 0, 1) * 4)), x - r, y - r, 2 * r, 2 * r); };
  /* Many balls [x, y, z, kind], turned by a around the upright axis and seen a little from above. (x, y): middle, r: radius of one ball in pixels. turn: where a point goes on the screen, and how far in front it is */
  U.turn = (q, a) => { const c = Math.cos(a), s = Math.sin(a), X = q[0] * c + q[2] * s, Z = q[2] * c - q[0] * s; return [X, q[1] * .9287 - Z * .3709, q[1] * .3709 + Z * .9287]; };
  U.balls = (g, x, y, r, list, a) => {
    const p = list.map(q => [...U.turn(q, a || 0), q[3]]).sort((m, n) => m[2] - n[2]); if (!p.length) return;
    const z0 = p[0][2], z1 = p[p.length - 1][2]; p.forEach(q => U.ball(g, x + q[0] * r, y + q[1] * r, r, q[3], z1 - z0 < 1 ? 0 : (z1 - q[2]) / Math.max(5, z1 - z0)));
  };
  /* The symbols of the rays: a cluster of four for alpha, one light ball for beta, a piece of a wave for gamma. s: about half its size, a: direction in which it flies */
  const FOUR = [[-.5, -.46, 'n'], [.5, -.42, 'p'], [-.46, .5, 'p'], [.5, .5, 'n']];
  U.ray = (g, kind, x, y, s, a) => {
    if (kind === 'a') { D.glow(g, x, y, s * 2.3, [255, 176, 102], .4); FOUR.forEach(q => U.ball(g, x + q[0] * s, y + q[1] * s, s * .6, q[2])); } else if (kind === 'b') { D.glow(g, x, y, s * 1.8, [110, 184, 255], .5); U.ball(g, x, y, s * .62, 'e'); }
    else if (kind === 'g') D.photon(g, x, y, a || 0, { len: s * 5.4, wave: s * 1.05, amp: s * .62, c: U.G, w: Math.max(1.6, s * .2) }); else { D.glow(g, x, y, s * 1.8, [225, 230, 250], .5); D.dot(g, x, y, s * .34, '#eef1fb'); }
  };

  /* ---------- small helpers for drawing ---------- */
  U.rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  /* a word that must stay inside the picture: it is moved until it fits between 6 and w - 6. Gives back [left, right] */
  U.word = (g, s, x, y, w, o) => { o = o || {}; const S = o.s || 13; g.font = (o.b || 500) + ' ' + S + 'px ' + (o.f || D.FONT); const n = g.measureText(s).width, a = o.a || 'left', l = Math.max(6, Math.min(w - 6 - n, a === 'left' ? x : a === 'right' ? x - n : x - n / 2)); D.text(g, s, l, y, { ...o, s: S, a: 'left' }); return [l, l + n]; };
  /* a line that glows, and light that adds to what is there */
  U.neon = (g, pts, c, w, a) => { const k = g.globalAlpha * (a == null ? 1 : a); if (k <= .01 || pts.length < 2) return; g.save(); g.globalAlpha = k * .15; D.path(g, pts, c, w * 4.6); g.globalAlpha = k * .28; D.path(g, pts, c, w * 2.3); g.globalAlpha = k; D.path(g, pts, c, w); g.restore(); };
  U.shine = (g, x, y, r, c, a) => { if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r, c, a); g.restore(); };
  U.poly = (g, pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.stroke(); } };
  /* The dark room of an experiment: a wall with soft light around x, and a table that begins at y. c: color of the light as 'r,g,b' */
  U.room = (g, w, h, y, x, c) => { g.fillStyle = D.fade(g, 0, 0, 0, y, ['#070a13', '#131a2b']); g.fillRect(0, 0, w, y); const R = Math.max(w * .5, 240), q = g.createRadialGradient(x, y * .45, 8, x, y * .45, R), k = c || '120,160,230'; [[0, .2], [.45, .07], [1, 0]].forEach(([u, a]) => q.addColorStop(u, 'rgba(' + k + ',' + a + ')')); g.fillStyle = q; g.fillRect(0, 0, w, y); g.fillStyle = D.fade(g, 0, y, 0, h, ['#28324a', '#0a0d17']); g.fillRect(0, y, w, h - y); D.line(g, 0, y, w, y, '#76829f', 1.2); };
  const STEEL = ['#4b566f', '#b9c4dc', '#6d7893', '#2f374c'];
  /* The tube of a counter, lying: its window is at (x, y), the tube runs to the right. l: length, r: half its width */
  U.tube = (g, x, y, l, r) => { D.box(g, x + 4, y - r, l - 4, 2 * r, 5, D.fade(g, 0, y - r, 0, y + r, STEEL), '#8d99b6', 1); D.box(g, x, y - r - 2, 8, 2 * r + 4, 2, D.fade(g, 0, y - r, 0, y + r, ['#79859f', '#e6ecfb', '#8b96b0', '#4a5470'])); D.box(g, x - 1.5, y - r + 2, 3, 2 * r - 4, 1.5, 'rgba(190,225,255,.9)'); D.box(g, x + l * .62, y - r - 1, l * .1, 2 * r + 2, 2, 'rgba(20,26,42,.55)'); };
  /* The box of a counter with its display. (x, y): top left. name: what the number means, on: 0..1 light of its lamp */
  U.counter = (g, x, y, w, h, text, name, on) => { D.box(g, x, y, w, h, 9, D.fade(g, 0, y, 0, y + h, ['#4b587a', '#2c3550', '#1b2136']), '#8593b8', 1.3); const m = Math.max(5, w * .05), dh = name ? h - m - 24 : h - 2 * m; D.box(g, x + m, y + m, w - 2 * m, dh, 5, '#06120f', '#3f5350', 1.2); D.text(g, text, x + w - m - 9, y + m + dh / 2 + 1, { a: 'right', s: Math.min(30, dh * .68), b: 700, f: D.HEAD, c: '#8ff5c8', max: w - 2 * m - 16 }); if (name) D.text(g, name, x + m + 3, y + h - 12, { s: 12.5, c: '#c8d1ea', max: w - 2 * m - 18 }); U.shine(g, x + w - m - 6, y + h - 12, 13, [255, 120, 90], .9 * on); D.dot(g, x + w - m - 6, y + h - 12, 3.4, on > .05 ? '#ff9a7c' : '#6b4038'); };

  /* ---------- the tracks of a cloud chamber ----------
     Every charged particle that flies through cold vapor leaves a thin line of fog. Track number k is always the same, so the picture at a given moment is always the same.
     Alpha rays come from the tip of a needle, in all directions: thick, straight, and all equally long. Beta rays: thin and crooked. Particles from space: thin and straight through the whole picture.
     The needle lies on its side. If it stood upright under the tracks, a small picture would look like an arm with fingers. */
  const GAP = .46, LIFE = 5;
  const track = (k, w, h, nx, ny, R) => {
    const r = L.rng(k * 7919 + 131); for (let i = 0; i < 4; i++) r(); const u = r(), born = (k + r()) * GAP, p = [];
    if (u < .62) { const a = .23 + (r() * 2 - 1) * 2.7, n = 15, bend = (r() - .5) * .16, l = R * (.97 + .06 * r()); let x = nx, y = ny; for (let i = 0; i <= n; i++) { p.push([x, y]); const q = a + (i > n - 4 ? bend * (i - n + 4) : 0); x += Math.cos(q) * l / n; y += Math.sin(q) * l / n; } return { born, p, wide: 1, kind: 'a' }; }
    if (u < .86) { let x = r() < .5 ? nx : r() * w, y = r() < .5 ? ny : r() * h, a = r() * TAU; const n = 44 + Math.floor(r() * 40), l = h / 58; for (let i = 0; i < n; i++) { p.push([x, y]); a += (r() + r() + r() - 1.5) * (.2 + .5 * i / n); x += Math.cos(a) * l; y += Math.sin(a) * l; } return { born, p, wide: .36, kind: 'b' }; }
    const x = w * (r() * 1.3 - .15), s = (r() - .5) * 1.1, n = 40; for (let i = 0; i <= n; i++) p.push([x + s * h * (i / n), h * (i / n * 1.1 - .05)]); return { born, p, wide: .42, kind: 'm' };
  };
  U.cloud = (g, w, h, t, o) => {
    const nx = o.x * w, ny = o.y * h, R = o.r * h, size = o.size || h / 210; g.fillStyle = '#04070d'; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(nx, ny, 10, nx, ny, Math.max(w * .62, h)); [[0, 'rgba(58,96,132,.5)'], [.5, 'rgba(24,44,70,.34)'], [1, 'rgba(4,7,13,0)']].forEach(s => q.addColorStop(s[0], s[1])); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const f = L.rng(5); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = ((f() * 1.3 + t * (.004 + .006 * f())) % 1.3 - .15) * w, y = (.25 + .7 * f()) * h, s = h * (.3 + .3 * f()); D.glow(g, x, y, s, [90, 130, 170], .05); }
    const ink = '214,234,255'; for (let k = Math.floor((t - LIFE) / GAP) - 1; k <= t / GAP; k++) {
      const e = track(k, w, h, nx, ny, R), age = t - e.born; if (age < 0 || age > LIFE) continue; const n = Math.max(2, Math.ceil(e.p.length * Math.min(1, age / .16))), a = +(Math.exp(-age / 1.9) * Math.min(1, (LIFE - age) / 1.2)).toFixed(3), core = Math.exp(-age / 1.2), W = size * e.wide * (1 + age * .55), fall = age * age * h * .0016, p = e.p.slice(0, n).map((q, i) => [q[0] + Math.sin(i * .9 + age * .8) * age * size * .16, q[1] + fall]);
      /* soft fog: many thin layers, and the bright core fades first */
      for (let j = 1; j <= 8; j++) D.path(g, p, 'rgba(' + ink + ',' + .055 * a + ')', W * (1.6 + j * .95)); D.path(g, p, 'rgba(' + ink + ',' + .3 * a + ')', W * 2.1); D.path(g, p, 'rgba(244,250,255,' + .95 * a * core + ')', W * 1.35);
      const z = L.rng(k + 77); p.forEach((q, i) => { if (i % (e.kind === 'a' ? 1 : 2) === 0) D.dot(g, q[0] + (z() - .5) * W * 5, q[1] + (z() - .5) * W * 5, size * (.4 + .5 * z()), 'rgba(' + ink + ',' + .5 * a + ')'); });
    } g.restore();
    /* the needle with a grain of radioactive material on its tip */
    const bx = nx - h * 1.05, by = ny - h * .245, m = size * 3.6; U.poly(g, [[nx, ny], [bx, by + m], [bx, by - m]], D.fade(g, bx, by, nx, ny, ['#2c3341', '#7d89a1', '#e8eefc'])); U.shine(g, nx, ny, h * .1, [190, 225, 255], .7); D.dot(g, nx, ny, size * 1.7, '#ffffff');
  };

  L.unit({
    id: 'chapter-31', c: 31, title: 'Radioactivity and the Nucleus',
    lead: 'Nobody can tell when a single nucleus will decay. But a million of them together keep time so well that they can date a mummy. How does that fit together? In six stops you stop rays with a sheet of paper, count clicks in an empty room, build nuclei, and follow uranium down to lead. At the end you find out how old three finds are, and which one is a fake.',
    groups: [
      { title: 'What comes out', ids: ['rays', 'click', 'glue', 'change'] },
      { title: 'Clock and energy', ids: ['half', 'missing', 'finale'] }
    ],
    formulas: [
      { title: 'A nucleus', rows: [
        ['*A* = *Z* + *N*', 'Nucleons = protons + neutrons. So *N* = *A* \u2212 *Z*. *A* is the number after the name.'],
        ['*r* = 1.2 fm \u00d7 \u221b*A*', 'Radius of a nucleus. All nuclei have the same density, 2.3 \u00d7 10^{17} kg/m^{3}.']] },
      { title: 'Decays', rows: [
        [U.nuc('*Z*', '*A*', 'X') + ' \u2192 ' + U.nuc('*Z* \u2212 2', '*A* \u2212 4', 'Y') + ' + ' + U.nuc(2, 4), 'Alpha decay: 2 protons and 2 neutrons fewer.'],
        [U.nuc('*Z*', '*A*', 'X') + ' \u2192 ' + U.nuc('*Z* + 1', '*A*', 'Y') + ' + ' + U.nuc(-1, 0, 'e'), 'Beta decay: a neutron turns into a proton. An antineutrino flies out, too.'],
        ['*E* = \u0394*m* \u00d7 931.5 MeV/u', 'Energy that is set free. \u0394*m*: mass before minus mass after, in u. It is *E* = *mc*^{2} in handy units.']] },
      { title: 'Rays and counters', rows: [
        ['part that gets through = ' + F('1', '2^{*n*}'), 'Gamma rays behind *n* layers that each let half through.'],
        ['electrons torn out = ' + F('energy of the particle', 'energy for each one'), 'In air about 35 eV for each electron. 1 MeV is a million eV.'],
        ['source alone = measured \u2212 background', 'Both for the same time.'],
        ['*N*_{2} = *N*_{1} \u00d7 (*d*_{1} / *d*_{2})^{2}', 'Clicks from a small source at two distances. Twice as far: a quarter.'],
        ['about \u221a*N*', 'By this much a count of *N* clicks usually varies, because of chance.']] },
      { title: 'Half-life', rows: [
        ['*n* = ' + F('*t*', '*t*_{1/2}'), 'Number of half-lives in the time *t*.'],
        ['part that is left = ' + F('1', '2^{*n*}'), 'A half, a quarter, an eighth, and so on.'],
        ['*N* = *N*_{0}*e*^{\u2212*\u03bbt*}', 'The same law as the book writes it, with *\u03bb* = 0.693/*t*_{1/2}. *N*_{0}: number at the beginning.'],
        ['*t* = ' + F('*t*_{1/2}', '0.693') + ' \u00d7 ln(' + F('1', 'share') + ')', 'Time that has passed. Share: the part that is left, between 0 and 1.'],
        ['*R* = ' + F('number of decays', 'time in seconds'), 'Activity, measured. 1 Bq is one decay each second.'],
        ['*R* = ' + F('0.693 *N*', '*t*_{1/2}'), 'Activity of *N* radioactive nuclei, with the half-life in seconds.']] },
      { title: 'Binding energy', rows: [
        ['*BE* = \u0394*m* \u00d7 931.5 MeV/u', '\u0394*m*: mass of all parts minus mass of the atom, in u.'],
        [F('*BE*', '*A*'), 'For each nucleon. Largest near iron, 8.79 MeV.']] },
      { title: 'Numbers', rows: [
        ['1 u', '1.66 \u00d7 10^{\u221227} kg, worth 931.5 MeV'], ['hydrogen atom', '1.007825 u'], ['neutron', '1.008665 u'], ['helium atom', '4.002602 u'], ['1 MeV', '1,000,000 eV'], ['1 Ci', '3.70 \u00d7 10^{10} Bq, the older unit of activity'], ['1 fm', '10^{\u221215} m'], ['1 year', '3.156 \u00d7 10^{7} s']] },
      { title: 'Half-lives', rows: [
        ['technetium\u201199m', '6.01 hours'], ['radon\u2011222', '3.82 days'], ['iodine\u2011131', '8.02 days'], ['cobalt\u201160', '5.27 years'], ['cesium\u2011137', '30.1 years'], ['carbon\u201114', '5,730 years'], ['potassium\u201140', '1.25 billion years'], ['uranium\u2011238', '4.47 billion years']] }
    ],

    /* What the student measured, for the report. */
    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, say = (title, text) => host.append(el('div', { class: 'own keep' }, el('h3', { text: title }), el('p', { html: L.mk(text) }))), click = kept('click', 'lab1'), half = kept('half', 'lab1'), finds = kept('finale', 'lab1'), air = kept('finale', 'lab2');
      if ((click.bg || []).length) say('My background', 'Without any source my counter clicked ' + click.bg.slice(0, 8).join(', ') + ' times in one minute. That is <b>' + L.fix(click.bg.reduce((a, b) => a + b, 0) / click.bg.length, 1) + ' clicks per minute</b> on average.');
      if (U.clickBook) { U.clickBook.sq = true; L.notebookReport(host, U.clickBook, click.pts, 'My source at different distances'); }
      if (U.halfBook) L.notebookReport(host, U.halfBook, half.pts, 'My thousand nuclei');
      const f = finds.f, t = finds.t || {}; if (f && t.bone) { const age = q => L.fix(+U.finds.age(q / 100).toPrecision(3), 0), real = f.fake === 'l' ? ['b', 'The bowl'] : ['l', 'The linen']; say('My finds', 'The bone still has ' + L.fix(f.k, 1) + '% of its carbon\u201114, so it is about <b>' + age(f.k) + ' years</b> old.' + (t.fake ? ' ' + (f.fake === 'l' ? 'The linen' : 'The bowl') + ' has 100%: it is the fake.' : '') + (t.age ? ' ' + real[1] + ' has ' + L.fix(f[real[0]], 1) + '% and is about <b>' + age(f[real[0]]) + ' years</b> old.' : '')); }
      if ((air.t || {}).test) say('My basement', 'The air had ' + air.c0 + ' Bq/m^{3} of radon. The limit is 148.' + ((air.t || {}).fix ? ' After the repair it was about <b>' + air.fixed + ' Bq/m^{3}</b>.' : '') + ((air.t || {}).jar ? ' In a closed jar it would take ' + L.num(U.radon.days(air.c0)) + ' days to get under the limit.' : ''));
    },

    /* The front page: a cloud chamber in the dark. White tracks appear and fade. */
    hero(host) {
      L.scene(host, {
        at: 19.9, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'A cloud chamber in the dark. From the tip of a needle short, thick, white tracks shoot out in all directions and fade slowly. They are all equally long. Now and then a long thin track crosses the whole picture.',
        draw(g, w, h, t) {
          U.cloud(g, w, h, t, { x: .46, y: .52, r: .36 }); if (w < 480) return;
          /* on a wide screen the picture melts into the page */
          g.save(); g.globalCompositeOperation = 'destination-out'; const c = ['#000', 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)']; [[0, 0, w * .32, 0, 0, 0, w * .32, h], [w, 0, w * .88, 0, w * .88, 0, w * .12, h], [0, h, 0, h * .88, 0, h * .88, w, h * .12], [0, 0, 0, h * .1, 0, 0, w, h * .1]].forEach(q => { g.fillStyle = D.fade(g, q[0], q[1], q[2], q[3], c); g.fillRect(q[4], q[5], q[6], q[7]); }); g.restore();
        }
      });
    },
    /* a picture without words, for the list of lessons: tracks in a cloud chamber */
    cover(g, w, h) { U.cloud(g, w, h, 19.9, { x: .44, y: .52, r: .4, size: h / 120 }); }
  });
})();
