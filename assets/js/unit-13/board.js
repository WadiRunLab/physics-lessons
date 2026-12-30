/* Unit 13 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, HC = 1240, H = 6.63e-34, ME = 9.11e-31, QE = 1.6e-19, C = 3e8, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  /* a photon: a short wave that flies from (x1, y1) to (x2, y2), u = 0..1 of the way */
  const photon = (p, x1, y1, x2, y2, u, wl, c, amp, n) => { const a = Math.atan2(y2 - y1, x2 - x1), x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u, len = wl * (n || 4); p.at(x, y, z => { z.c(c).wave(-len, 0, 0, amp || 7, wl, 0, .9).a(-2, 0, 9, 0, { h: 7 }); z.c('k'); }, a); };

  L.boards['unit-13'] = [
    /* ---------- easy ---------- */
    { id: 'sunburn', stop: 'photons', level: 1, title: 'Where a sunburn comes from', v: { l: 300 },
      own: r => ({ l: r.pick([295, 298, 302, 305, 308, 310]) }),
      make: q => {
        const E = HC / q.l, red = HC / 700;
        return { ask: 'The Sun sends out ultraviolet light with a wavelength of ' + q.l + ' nm. How much energy does one photon of this light have, in eV?', ans: E, unit: 'eV', hint: '*E* = *hc*/*\u03bb*, and *hc* is 1240 eV\u00b7nm.', traps: [[q.l / HC, 'That is upside down. Divide 1240 by the wavelength.'], [HC * q.l, 'You multiplied. A shorter wave means more energy, so divide by the wavelength.']],
          sketch: { w: 400, h: 205, still: 1.45, sky: p => { p.sun(44, 40, 18).c('o').cv([[8, 172], [90, 166], [200, 170], [300, 165], [392, 170]]).c('s').cv([[8, 190], [100, 185], [220, 189], [392, 186]], false, .8).c('k').t('"skin"', 30, 154, { a: 'center', s: 17 }); },
            red: (p, t) => { const u = loop(t, 1.7, 1.6); if (t && u >= 1) return; photon(p, 76, 58, 158, 142, .3 + .7 * u, 25, 'r', 7, 3); },
            uv: (p, t) => { const u = loop(t, 1.7, 1.6); if (t && u >= 1) return; photon(p, 90, 36, 296, 128, .2 + .8 * u, 10, 'v', 7, 6); },
            mol: (p, t) => { const k = t % 3.3, hit = t && k > 1.6, d = hit ? 9 + 9 * Math.min(1, (k - 1.6) * 3) : 0; p.o(296 - d, 148, 11).o(330 + d, 148, 11); if (!hit) p.l(307, 148, 319, 148, 1.6); else p.c('v').l(313, 130, 313, 138).l(304, 134, 308, 141).l(322, 134, 318, 141).c('k'); const w = hit ? 0 : 0; p.o(150 + w, 156, 11).l(161, 156, 173, 156, 1.6).o(184, 156, 11); },
            names: p => { p.c('r').t('"red"', 112, 128, { a: 'center', s: 17 }).c('v').t('"ultraviolet"', 250, 62, { a: 'center', s: 17 }).c('k'); } },
          steps: [
            { say: 'You can sit in front of a warm red lamp for hours, and you do not get a sunburn. But half an hour in the summer sun, and your skin is burned. Why?', draw: ['sky', 'mol', 'red', 'uv', 'names'] },
            { say: 'Light comes in photons, and a molecule meets one photon at a time. So the question is: how much energy does one of them bring?', w: 'E = [h c | #l]', c: 'b' },
            { say: 'For h times c, there is a handy number: 1,240 electron volts times nanometers. First the red light, with 700 nanometers.', w: '"red:" E = [1,240 eV#.nm | 700 nm] = 1.77 eV' },
            { ask: { q: 'Ultraviolet light has a shorter wave. Does one photon of it bring more energy, or less?', a: 0, options: [['More', 'Right. The wavelength is at the bottom. So a shorter wave means more energy.'], ['Less', 'The wavelength is at the bottom of the fraction. What happens when it gets smaller?'], ['The same, light is light', 'Look at the formula. The wavelength makes the difference.']] } },
            { say: '1,240 divided by ' + q.l + '. That is ' + I.n(E) + ' electron volts.', box: '"ultraviolet:" E = [1,240 eV#.nm | ' + q.l + ' nm] = ' + s(E, 3) + ' eV', face: 'open' },
            { say: 'To change a molecule in your skin, one photon needs about 4 electron volts. The ultraviolet photon has that. The red one does not, and a million red ones can\u2019t do it either. So it does not matter how warm the light feels. What counts is the energy of each single photon.', note: '"red: 1.77 eV, too weak"' }
          ] };
      } },

    { id: 'blue', stop: 'energy-ladder', level: 1, title: 'The lines of hydrogen', v: { i: 4, f: 2 },
      own: r => { const [i, g] = r.pick([[3, 2], [5, 2], [6, 2], [4, 3], [5, 3], [2, 1], [3, 1], [4, 1]]); return { i, f: g }; },
      make: q => {
        const E = n => -13.6 / n / n, a = E(q.i), b = E(q.f), e = +a.toFixed(3) - +b.toFixed(3), l = HC / (a - b), Y = { 1: 178, 2: 112, 3: 80, 4: 60, 5: 46, 6: 35 }, col = l < 400 ? 'v' : l < 480 ? 'b' : l < 560 ? 'g' : l < 760 ? 'r' : 'k', kind = l < 400 ? 'ultraviolet, so nobody can see it' : l < 450 ? 'violet' : l < 480 ? 'blue' : l < 500 ? 'a beautiful blue-green' : l < 760 ? 'red' : 'infrared, so nobody can see it', n3 = x => f(x, 3);
        return { ask: 'In a hydrogen atom, the electron drops from level ' + q.i + ' to level ' + q.f + '. What is the wavelength of the light, in nm?', ans: l, unit: 'nm', hint: 'Find the two energies with \u221213.6 eV/*n*^{2}. The photon gets the difference. Then \u03bb = 1240/*E*.', traps: [[HC / -b, 'You used only the lower level. The photon gets the difference of the two.'], [HC / -a, 'You used only the upper level. The photon gets the difference of the two.'], [a - b, 'That is the energy of the photon in eV. Now change it to a wavelength.'], [HC / (13.6 / (q.i - q.f) / (q.i - q.f)), 'Work out the two energies one at a time. Then subtract.']].filter((z, k, m) => Math.abs(z[0] - l) > .03 * l && m.every((y, j) => j >= k || Math.abs(y[0] - z[0]) > .01 * z[0])),
          sketch: { w: 400, h: 200, still: 1.5, ladder: p => { [1, 2, 3, 4, 5, 6].forEach(n => { p.l(74, Y[n], 236, Y[n], n === q.i || n === q.f ? 1.5 : .7); if (n < 5 || n === q.i) p.t('n = ' + n, 66, Y[n], { a: 'right', s: 16 }); }); p.t('"not to scale"', 156, 194, { a: 'center', s: 14 }); },
            drop: (p, t) => { const k = t % 3.6, u = lim((k - .8) / .5, 0, 1), y = Y[q.i] + (Y[q.f] - Y[q.i]) * u * u; p.c('s').dash(150, Y[q.i], 150, Y[q.f], 8).c('b').dot(150, y - 5, 5.4).c('k'); if (k > 1.3 || !t) { const v = t ? lim((k - 1.3) / 1.5, 0, 1) : 0; if (v < 1) photon(p, 206, (Y[q.i] + Y[q.f]) / 2, 384, (Y[q.i] + Y[q.f]) / 2, .3 + .7 * v, 13, col, 8, 4); } } },
          steps: [
            { say: 'A tube with hydrogen glows. When you split up its light, you see only a few thin lines of color. Each line is one kind of jump of the electron. Let\u2019s take the jump from level ' + q.i + ' to level ' + q.f + '.', draw: ['ladder', 'drop'] },
            { say: 'Bohr gave us the energy of every level.', w: 'E_n = -[13.6 eV | n^2]', c: 'b' },
            { say: 'Level ' + q.i + ' first. ' + q.i + ' squared is ' + q.i * q.i + '. That makes ' + I.n(+a.toFixed(3), 5) + ' electron volts.', w: 'E_' + q.i + ' = -[13.6 eV | ' + q.i + '^2] = ' + n3(a) + ' eV' },
            { say: 'And level ' + q.f + ': ' + I.n(+b.toFixed(3), 5) + ' electron volts.', w: 'E_' + q.f + ' = -[13.6 eV | ' + q.f + '^2] = ' + n3(b) + ' eV' },
            { ask: { q: 'The electron drops. Where does the energy go?', a: 1, options: [['It stays in the electron', 'On the lower level, the electron has less energy. So where is the rest?'], ['Into one photon', 'Right. The difference leaves the atom as a single flash of light.'], ['Into heat', 'There is nothing in the atom that could rub. The energy leaves the atom in one piece.']] } },
            { say: 'The photon gets the difference. Watch the signs: minus and minus makes plus.', w: 'E = ' + n3(a) + ' eV - (' + n3(b) + ' eV) = ' + f(e, 3) + ' eV' },
            { say: 'And from the energy, I get the wavelength. I divide h times c by it, and h times c is 1,240. That makes ' + I.n(l) + ' nanometers. That is ' + kind + '.', box: '#l = [1,240 eV#.nm | ' + f(e, 3) + ' eV] = ' + s(l, 3) + ' nm', face: 'open' },
            { say: 'And this is how we know that there is hydrogen in the stars. We see exactly these lines in their light.', note: '"every element has its own lines"' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'sensor', stop: 'photoelectric', level: 2, title: 'The sensor in the elevator door', v: { B: 2.28, n: 'sodium', l: 450 },
      own: r => { const [n, B, l] = r.pick([['sodium', 2.28, 420], ['sodium', 2.28, 400], ['potassium', 2.24, 450], ['potassium', 2.24, 480], ['potassium', 2.24, 410], ['calcium', 2.71, 380], ['calcium', 2.71, 350], ['aluminum', 4.08, 250], ['silver', 4.73, 220]]); return { n, B, l }; },
      make: q => {
        const E = HC / q.l, K = +E.toFixed(2) - q.B, e = f(E, 2), B = f(q.B, 2), r = HC / 650, col = q.l < 400 ? 'ultraviolet' : q.l < 455 ? 'blue' : 'blue';
        return { ask: 'In a light sensor, ' + (q.l < 400 ? 'ultraviolet' : 'blue') + ' light of ' + q.l + ' nm shines on ' + q.n + '. Its binding energy is ' + B + ' eV. How much kinetic energy can an electron have when it comes out, in eV?', ans: HC / q.l - q.B, abs: .021, unit: 'eV', hint: 'Find the energy of one photon first: 1240 divided by the wavelength. Then subtract the binding energy.', traps: [[E, 'That is the energy of the photon. A part of it is needed to get the electron out.'], [E + q.B, 'The electron has to pay the binding energy. So subtract it.'], [q.B, 'That is what it costs to get out. What is left over?']],
          sketch: { w: 400, h: 205, still: 1.05, plate: p => { p.r4(120, 128, 200, 40).t('"' + q.n + '"', 220, 150, { a: 'center' }).c('b'); [140, 170, 200, 240, 270, 300].forEach(x => p.dot(x, 134, 3)); p.c('k').pl([[320, 148], [360, 148], [360, 60]]).o(360, 44, 15).t('A', 360, 45, { a: 'center', s: 18 }).pl([[360, 28], [360, 14], [344, 14]]).l(284, 14, 344, 14, 2.2); },
            red: (p, t) => { const u = loop(t, 1.5, 1.9); if (t && u >= 1) return; photon(p, 20, 26, 158, 122, .25 + .72 * u, 24, 'r', 7, 3); },
            blue: (p, t) => { const u = loop(t, 1.5, 1.9); if (t && u >= 1) return; photon(p, 120, 14, 236, 122, .2 + .77 * u, 11, 'b', 7, 5); },
            out: (p, t) => { const k = t % 3.4; if (t && k > 1.45) { const u = Math.min(1, (k - 1.45) / 1.4); p.c('b').dot(240 + 74 * u, 130 - 104 * u, 4.4).c('s').l(240 + 74 * Math.max(0, u - .2), 130 - 104 * Math.max(0, u - .2), 240 + 74 * u, 130 - 104 * u, .7).c('k'); } }, names: p => { p.c('r').t('650 nm', 52, 84, { a: 'center', s: 17 }).c('b').t(q.l + ' nm', 206, 40, { s: 17 }).c('k'); } },
          steps: [
            { say: 'Why does an elevator door not squeeze you? A beam of light goes across the door to a sensor. In an old kind of sensor, the light knocks electrons out of a piece of metal, and a current flows. When you block the light, the current stops.', draw: ['plate', 'red', 'blue', 'out', 'names'] },
            { say: 'This metal is ' + q.n + '. To get one electron out, it takes ' + B + ' electron volts. That is the binding energy.', given: ['BE = ' + B + ' eV'] },
            { say: 'Let me try a red lamp first. The energy of a photon is 1,240 divided by the wavelength. So one red photon brings only 1.91 electron volts.', w: '"red:" E = [1,240 eV#.nm | 650 nm] = 1.91 eV' },
            { ask: { q: 'That is not enough. What if I take a red lamp that is a thousand times brighter?', a: 1, options: [['Then it works, there is more energy', 'There are more photons. But an electron takes only one at a time. Is one of them strong enough?'], ['It still does not work', 'Right. An electron takes one photon at a time, and each of them is too weak.'], ['It works after some time', 'The electron can\u2019t save up photons. It takes one at a time.']] } },
            { say: 'So I need a shorter wave. With ' + q.l + ' nanometers, one photon brings ' + e + ' electron volts. That is more than ' + B + '.', w: '"' + (q.l < 400 ? 'ultraviolet' : 'blue') + ':" E = [1,240 eV#.nm | ' + q.l + ' nm] = ' + e + ' eV' },
            { say: 'The electron pays for getting out, and it keeps the rest as kinetic energy. h f is the energy of the photon, and B E is the binding energy.', w: 'KE = h f - BE', c: 'b' },
            { say: e + ' minus ' + B + '. The fastest electrons leave with ' + f(K, 2) + ' electron volts.', box: 'KE = ' + e + ' eV - ' + B + ' eV = ' + f(K, 2) + ' eV', face: 'open' },
            { say: 'And with ' + f(K, 2) + ' volts against them, you could just stop them. Einstein got his Nobel Prize for this idea, and not for relativity.', note: '"stopping voltage:" ' + f(K, 2) + ' V' }
          ] };
      } },

    { id: 'crystal', stop: 'matter-waves', level: 2, title: 'A microscope for atoms', v: { K: 100 },
      own: r => ({ K: r.pick([50, 60, 80, 120, 150, 200, 250, 300]) }),
      make: q => {
        const J = q.K * QE, p0 = Math.sqrt(2 * ME * J), l = H / p0, nm = l * 1e9;
        return { ask: 'An electron gun shoots electrons with a kinetic energy of ' + q.K + ' eV at a crystal. What is their wavelength, in nm? (*m* = 9.11 \u00d7 10^{\u221231} kg, *h* = 6.63 \u00d7 10^{\u221234} J\u00b7s)', ans: nm, unit: 'nm', hint: 'Change the energy to joules. Then *p* = \u221a(2*m* \u00b7 KE), and \u03bb = *h*/*p*.', traps: [[HC / q.K, 'That formula is for photons. An electron has mass: use *p* = \u221a(2*m* \u00b7 KE).'], [l * 1e6, 'You are off by a factor of 1,000: 1 nm is 10^{\u22129} m.'], [nm * Math.sqrt(2), 'The 2 under the square root is missing.'], [nm * Math.sqrt(QE), 'The energy has to be in joules.']].filter(z => isFinite(z[0]) && z[0] > 1e-9),
          sketch: { w: 400, h: 205, still: 1.1, gun: p => { p.r4(12, 84, 58, 38).r4(70, 96, 12, 14).t('"gun"', 41, 103, { a: 'center', s: 17 }); }, atoms: p => { p.c('g'); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) p.o(176 + i * 17, 46 + j * 19 + (i % 2) * 0, 4.6, .9); p.c('k').t('"crystal"', 210, 186, { a: 'center', s: 17 }); },
            screen: p => { p.l(352, 22, 352, 184, 1.6).c('b'); [[103, 5], [72, 3.4], [134, 3.4], [44, 2.4], [162, 2.4]].forEach(([y, r]) => { p.dot(344, y, r); }); p.c('s').l(250, 103, 338, 103, .6).l(250, 98, 338, 74, .6).l(250, 108, 338, 132, .6).l(250, 94, 338, 47, .6).l(250, 112, 338, 160, .6).c('k'); },
            wave: (p, t) => { p.c('b'); const u = (t * 40) % 13; for (let x = 92 + u; x < 168; x += 13) p.l(x, 82, x, 124, .9); p.c('k'); } },
          steps: [
            { say: 'With light, you can never see an atom. Its waves are thousands of times too long. But electrons are waves, too. How long are these waves?', draw: ['gun', 'wave', 'atoms', 'screen'] },
            { say: 'We shoot them at a crystal, with ' + q.K + ' electron volts each. For the formulas, I need joules. One electron volt is 1.6 times 10 to the minus 19 joules.', w: '"KE" = ' + q.K + ' * 1.60 * 10^{-19} J = ' + I.e(J, 3) + ' J' },
            { say: 'De Broglie says: the wavelength is Planck\u2019s constant divided by the momentum.', w: '#l = [h | p]', c: 'b' },
            { ask: { q: 'We know the energy, but we need the momentum. How are they connected?', a: 0, options: [['p is the square root of 2 m times KE', 'Right. That comes from the formula: the kinetic energy is p squared, divided by twice the mass.'], ['p is E divided by c', 'That is for photons. They have no mass, but electrons do.'], ['p and KE are the same', 'They are different things, and they have different units.']] } },
            { say: 'So I put in the mass of the electron.', w: 'p = sqrt{2 (9.11 * 10^{-31} kg)(' + I.e(J, 3) + ' J)} = ' + I.e(p0, 4) + ' kg#.m/s' },
            { say: 'And now the wavelength. ' + I.n(nm) + ' nanometers.', box: '#l = [6.63 * 10^{-34} J#.s | ' + I.e(p0, 4) + ' kg#.m/s] = ' + I.e(l, 3) + ' m = ' + s(nm, 3) + ' nm', face: 'open' },
            { say: 'Atoms in a crystal are about 0.2 to 0.3 nanometers apart. So these waves are short enough to show them. Green light has a wavelength of 550 nanometers, about ' + f(Math.round(550 / nm / 100) * 100) + ' times as long. That is why the best microscopes use electrons. There, the electrons are even faster, so their waves are even shorter.', note: '[550 nm | ' + s(nm, 3) + ' nm] ~= ' + f(Math.round(550 / nm / 100) * 100) }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'cage', stop: 'uncertainty', level: 3, title: 'No electron in the nucleus', v: { x: 1 },
      own: r => ({ x: r.pick([.5, .6, .8, 1.2, 1.5, 2]) }),
      make: q => {
        const x = q.x * 1e-14, dp = H / (4 * Math.PI * x), dv = dp / ME, n = dv / C, X = I.e(x, 3), M = x.toExponential(2).split('e');
        return { ask: 'Suppose that an electron is locked inside a nucleus, somewhere within ' + M[0] + ' \u00d7 10^{\u2212' + -M[1] + '} m. What is the smallest possible uncertainty of its momentum? (*h* = 6.63 \u00d7 10^{\u221234} J\u00b7s)', ans: dp, unit: 'kg\u00b7m/s', sci: true, hint: 'Take the uncertainty principle with an equal sign: \u0394*x* \u0394*p* = *h*/4\u03c0.', traps: [[H / x, 'You left out the 4\u03c0.'], [H * x / (4 * Math.PI), 'You multiplied by \u0394*x*. The smaller the place, the bigger the uncertainty, so divide.'], [H / (4 * x), 'The \u03c0 is missing.']],
          sketch: { w: 400, h: 205, still: .7, atom: p => { p.c('s'); p.o(106, 104, 84, .9); p.c('k').dot(106, 104, 2.6).t('"atom"', 106, 198, { a: 'center', s: 17 }).c('s').l(109, 101, 232, 26, .7).l(109, 107, 232, 176, .7).c('k'); }, nucleus: p => { p.c('r').o(292, 102, 78, 1.3).c('k').t('"nucleus"', 292, 194, { a: 'center', s: 17 }).dim(216, 22, 368, 22, '').t('#Dx', 292, 8, { a: 'center', s: 18 }); },
            e: (p, t) => { const x = 292 + 48 * Math.sin(t * 9.1) * Math.cos(t * 2.3), y = 102 + 48 * Math.sin(t * 7.3 + 1); p.c('b').dot(x, y, 6); if (t) { const a = 292 + 48 * Math.sin((t - .05) * 9.1) * Math.cos((t - .05) * 2.3), b = 102 + 48 * Math.sin((t - .05) * 7.3 + 1); p.c('s').l(a - (x - a), b - (y - b), x, y, .8); } p.c('k'); } },
          steps: [
            { say: 'The nucleus is positive, and the electron is negative. They attract each other. So why does the electron not simply sit in the nucleus? Let us lock it in there, and see what happens.', draw: ['atom', 'nucleus', 'e'] },
            { say: (q.x < 1 ? 'This' : 'A big') + ' nucleus is about ' + (q.x === 1 ? '10 to the minus 14' : I.nE(x)) + ' meters wide. This width is delta x, the uncertainty of its place. If the electron is in there, we know its place very well.', given: ['#Dx = ' + X + ' m', 'h = 6.63 * 10^{-34} J#.s', 'm = 9.11 * 10^{-31} kg'] },
            { ask: { q: 'What does the uncertainty principle say about its momentum then?', a: 2, options: [['We know it very well, too', 'You can\u2019t have both. The better you know the place, the less you know the momentum.'], ['It is zero', 'An electron that is locked in can never sit still. The better you know the place, the less you know the momentum.'], ['It is very uncertain', 'Right. The smaller the cage, the wilder the electron.']] } },
            { say: 'I take the smallest value that nature allows. Delta p is h over 4 pi delta x.', w: '#Dp = [h | 4 #p #Dx]', c: 'b' },
            { say: 'That gives ' + I.nE(dp) + ' kilogram meters per second.', box: '#Dp = [6.63 * 10^{-34} J#.s | 4 #p (' + X + ' m)] = ' + I.e(dp, 3) + ' kg#.m/s', face: 'open' },
            { say: 'That sounds like nothing. But an electron is so light. I divide by its mass, and I get the uncertainty of its speed. The electron must be about that fast.', w: '#Dv = [#Dp | m] = [' + I.e(dp, 3) + ' kg#.m/s | 9.11 * 10^{-31} kg] = ' + I.e(dv, 2) + ' m/s' },
            { ask: { q: 'Compare that with the speed of light, 3 times 10 to the 8. What do you notice?', a: 0, options: [['It is much faster than light', 'Exactly. And that is impossible.'], ['It is a normal speed', 'Look at the exponents. Which one is bigger?'], ['It is a bit slower than light', 'Look at the exponents. Which one is bigger?']] } },
            { say: 'The result is ' + Math.round(n) + ' times the speed of light. Nothing can be that fast. So our simple formula does not work here anymore. But the message stays: no force in the nucleus is strong enough to hold such a wild electron. So it can\u2019t live there. It needs the whole atom as its home.', note: '[' + I.e(dv, 2) + ' m/s | 3.00 * 10^8 m/s] ~= ' + Math.round(n) }
          ] };
      } },

    { id: 'sail', stop: 'photons', level: 3, title: 'Sailing on sunlight', v: { A: 1000 },
      own: r => ({ A: r.pick([400, 600, 800, 1200, 1500, 2000, 2500]) }),
      make: q => {
        const P = 1360 * q.A, F = 2 * P / C, mN = F * 1e3, a = F / 20, t = 8.64e6, v = a * t, side = Math.sqrt(q.A);
        return { ask: 'A spacecraft has a sail like a mirror, with an area of ' + f(q.A) + ' m^{2}. Near the Earth, sunlight brings 1,360 W to every square meter. How strongly does the light push the sail, in mN? (Every photon has the momentum *E*/*c*, and it bounces back.)', ans: mN, unit: 'mN', hint: 'First the power on the whole sail. The momentum that arrives each second is *P*/*c*. The photons bounce back, so it counts twice.', traps: [[mN / 2, 'The photons do not only stop. They fly back, so the push counts twice.'], [F, 'That is in newtons. The question asks for millinewtons.'], [2 * 1360 / C * 1e3, 'That is the push on a single square meter.']].filter((z, i, l) => l.every((y, j) => j >= i || Math.abs(y[0] - z[0]) > .02 * z[0])),
          sketch: { w: 400, h: 205, still: 1.2, sun: p => { p.sun(36, 100, 22); [[120, 22], [200, 186], [330, 20], [380, 176], [250, 30]].forEach(([x, y]) => p.dot(x, y, 1.2)); },
            sail: (p, t) => { const x = 262 + 26 * loop(t, 7, .4); p.w(1.2).pl([[x - 14, 22], [x + 20, 62], [x + 20, 178], [x - 14, 140]], true).w(1).l(x - 14, 22, x + 20, 178, .6).l(x + 20, 62, x - 14, 140, .6).r4(x + 24, 94, 26, 20).l(x + 4, 100, x + 24, 104).l(x + 50, 98, x + 66, 90).l(x + 50, 110, x + 66, 118); },
            light: (p, t) => { const x1 = 250 + 26 * loop(t, 7, .4); [[62, 0], [98, .37], [134, .7]].forEach(([y, o]) => { const u = (t * .42 + o) % 1; if (u < .5) photon(p, 74, y, x1, y, .28 + .7 * u * 2, 12, 'o', 6, 3); else photon(p, x1, y + 10, 92, y + 22, .24 + .7 * (u - .5) * 2, 12, 'r', 6, 3); }); },
            force: p => { p.c('b').a(330, 146, 384, 146, { w: 1.6 }).t('F', 356, 164, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'Can you sail through space, without any fuel, only with sunlight? It has really been done. The sail is a mirror, thinner than a hair. This one has an area of ' + f(q.A) + ' square meters.', draw: ['sun', 'sail', 'light'] },
            { say: 'Light has no mass. But every photon has momentum, and it is the energy divided by the speed of light.', w: 'p = [E | c]', c: 'b' },
            { say: 'How much energy comes in every second? 1,360 watts on each square meter. On the whole sail, that is ' + (P >= 1e6 ? I.n(P / 1e6) + ' million' : f(P)) + ' watts.', w: 'P = (1,360 W/m^2)(' + f(q.A) + ' m^2) = ' + I.e(P, 3) + ' W' },
            { say: 'The big P is the power, the energy in every second. I divide it by c. So in every second, this much momentum arrives. And momentum per second is a force.', w: '[P | c] = [' + I.e(P, 3) + ' W | 3.00 * 10^8 m/s] = ' + I.e(P / C, 3) + ' N' },
            { ask: { q: 'But the sail is a mirror. The photons bounce back. What does that change?', a: 1, options: [['The push gets weaker, because the light goes away again', 'Think of a ball. What pushes you more: a ball that you catch, or a ball that you throw back?'], ['The push is twice as strong', 'Right. First the photon is stopped, and then it is thrown back. Each of these gives one push.'], ['Nothing', 'Think of a ball. What pushes you more: a ball that you catch, or a ball that you throw back?']] } },
            { say: 'So I take it twice. ' + I.n(mN) + ' thousandths of a newton.', box: 'F = 2 (' + I.e(P / C, 3) + ' N) = ' + I.e(F, 3) + ' N = ' + s(mN, 3) + ' mN', face: 'open', draw: 'force' },
            { say: 'That is as much as the weight of ' + (mN < 6 ? 'half a paper clip.' : mN < 14 ? 'one paper clip.' : 'two paper clips.') + ' Ridiculous, you may think. But the Sun never stops. Let\u2019s say the spacecraft has a mass of 20 kilograms.', w: 'a = [F | m] = [' + I.e(F, 3) + ' N | 20 kg] = ' + I.e(a, 3) + ' m/s^2' },
            { say: 'If nothing else pulled on it, it would fly ' + I.n(v / 1000, 2) + ' kilometers per second faster after 100 days. No fuel, no engine, only light and patience.', note: '(' + I.e(a, 3) + ' m/s^2)(8.64 * 10^6 s) ~= ' + s(v / 1000, 2) + ' km/s' }
          ] };
      } }
  ];
})();
