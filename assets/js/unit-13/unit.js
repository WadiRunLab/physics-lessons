/* Unit 13: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac;

  /* hydrogen's visible lines: upper level, wavelength in nm, name of the color */
  L.balmer = [[3, 656, 'red'], [4, 486, 'blue-green'], [5, 434, 'violet-blue'], [6, 410, 'violet']];

  L.unit({
    id: 'unit-13', n: 13, title: 'Modern Physics and the Hydrogen Atom',
    lead: 'Hydrogen gas glows in just four colors you can see. They were measured in the 1860s, but nobody could say why until 1913. In nine short stops you go from hot metal to the inside of the atom, and at the end you work out all four colors yourself.',
    how: 'Every stop has the same rhythm. You make a guess, run the experiment, solve a few problems that tell you at once what went wrong, find one thing in the book, and explain the idea in your own words.',
    saveNote: 'Stop whenever you like. Your work stays in this browser, so come back on the same device and in the same browser. When all stops are done, save your report as a PDF and hand it in on Blackboard.',
    groups: [
      { title: 'Light and matter', ids: ['steps', 'photoelectric', 'photons', 'matter-waves', 'uncertainty'] },
      { title: 'The hydrogen atom', ids: ['nucleus', 'energy-ladder', 'x-rays-lasers', 'orbits', 'finale'] }
    ],
    formulas: [
      { title: 'Light', rows: [
        ['*E* = *hf* = ' + F('*hc*', '*\u03bb*'), 'Energy of one photon. In eV: 1240 divided by the wavelength in nm.'],
        ['*KE*_{e} = *hf* \u2212 *BE*', 'Greatest kinetic energy of an electron knocked out of a metal. *BE* is the binding energy (work function).'],
        ['*f* = ' + F('*c*', '*\u03bb*'), 'Frequency of light with the wavelength *\u03bb*.'],
        ['*p* = ' + F('*h*', '*\u03bb*') + ' = ' + F('*E*', '*c*'), 'Momentum of a photon.'],
        ['\u0394*E* = *hf*', 'Size of one energy step of anything that vibrates with frequency *f*.'],
        ['*E* = (*n* + \u00bd)*hf*', 'All the energies it can have, with *n* = 0, 1, 2, \u2026']] },
      { title: 'Matter as a wave', rows: [
        ['*\u03bb* = ' + F('*h*', '*p*') + ' = ' + F('*h*', '*mv*'), 'De Broglie wavelength of a moving particle.'],
        ['*p* = \u221a(2*m* \u00b7 *KE*)', 'Momentum of a particle from its kinetic energy in joules.'],
        ['\u0394*x* \u0394*p* \u2265 ' + F('*h*', '4\u03c0'), 'Uncertainty of position and momentum.'],
        ['\u0394*E* \u0394*t* \u2265 ' + F('*h*', '4\u03c0'), 'Uncertainty of energy and time.']] },
      { title: 'Hydrogen', rows: [
        ['*E*_{n} = \u2212' + F('13.6 eV', '*n*^{2}'), 'Energy of level *n* = 1, 2, 3, \u2026'],
        ['*hf* = *E*_{i} \u2212 *E*_{f}', 'Photon given off when the electron drops from level i to level f.'],
        [F('1', '*\u03bb*') + ' = *R* (' + F('1', '*n*_{f}^{2}') + ' \u2212 ' + F('1', '*n*_{i}^{2}') + ')', 'The same thing written for the wavelength.'],
        ['*r*_{n} = *n*^{2} *a*_{B}', 'Radius of orbit *n*.'],
        ['*n\u03bb* = 2\u03c0*r*_{n}', 'A whole number of waves fits around the orbit.'],
        ['*mvr*_{n} = *n* ' + F('*h*', '2\u03c0'), 'The same rule for the speed and the radius.']] },
      { title: 'Electric charge', rows: [
        ['*qE* = *mg*', 'A charged drop that floats in an electric field *E*.']] },
      { title: 'X-rays', rows: [
        ['*E*_{max} = *qV*', 'Greatest photon energy from a tube. A tube at 80 kV gives at most 80 keV.'],
        ['*E*_{K\u03b1} \u2248 (*Z* \u2212 1)^{2} \u00d7 10.2 eV', 'Main spike of an element with *Z* protons.']] },
      { title: 'Constants', rows: [
        ['*h*', '6.63 \u00d7 10^{\u221234} J\u00b7s, or 4.14 \u00d7 10^{\u221215} eV\u00b7s'],
        ['*c*', '3.00 \u00d7 10^{8} m/s'],
        ['*hc*', '1240 eV\u00b7nm'],
        ['1 eV', '1.60 \u00d7 10^{\u221219} J'],
        ['*q*_{e}', '1.60 \u00d7 10^{\u221219} C'],
        ['*m*_{e}', '9.11 \u00d7 10^{\u221231} kg'],
        ['*m*_{p}', '1.67 \u00d7 10^{\u221227} kg'],
        ['*a*_{B}', '0.0529 nm'],
        ['*R*', '1.097 \u00d7 10^{7} 1/m']] }
    ],

    /* What the student measured and worked out, for the report. */
    report(host, W) {
      const el = L.el, kept = id => (((W.stops[id] || {}).b || {}).lab1 || {}).lab || {}, pts = kept('photoelectric').pts || [], four = kept('finale').four || {}, got = L.balmer.filter(b => four[b[0]]);
      if (pts.length) {
        const fits = L.planck(pts).filter(r => r.fit), top = el('div', { class: 'keep' }, el('h3', { text: 'My measurement of Planck\u2019s constant' })), box = el('div', { class: 'own' }, top); host.append(box);
        L.figure(top, { height: () => 280, label: 'Graph of stopping voltage against frequency with ' + pts.length + ' measured points.', draw: (g, w, h) => L.planckGraph(g, w, h, pts, true) });
        if (fits.length) box.append(L.table('Planck\u2019s constant from each metal', ['Metal', 'Points', 'Slope = Planck\u2019s constant', 'Off from 4.14 \u00d7 10^{\u221215}'], fits.map(r => { const d = 100 * Math.abs(r.h / 4.136e-15 - 1); return [r.name, String(r.n), L.sci(r.h) + ' eV\u00b7s', d < 1 ? 'less than 1%' : Math.round(d) + '%']; })));
        box.append(L.table('The measured points', ['Metal', 'Wavelength', 'Frequency', 'Stopping voltage'], pts.map(p => [L.metalName(p.m), p.nm + ' nm', (3000 / p.nm).toFixed(2) + ' \u00d7 10^{14} Hz', p.V.toFixed(2) + ' V'])));
      }
      if (got.length) { const box = el('div', { class: 'own keep' }, el('h3', { text: 'The colors of hydrogen I worked out' })); host.append(box); box.append(L.stripPic(got.map(b => [b[1], 1]), 'Hydrogen lines at ' + got.map(b => b[1] + ' nanometers').join(', '), 46), L.table('The colors of hydrogen', ['Drop', 'Energy of the photon', 'Wavelength', 'Color'], got.map(b => ['level ' + b[0] + ' to level 2', L.fix(3.4 - 13.6 / (b[0] * b[0]), 2) + ' eV', b[1] + ' nm', b[2]]))); }
    },

    /* The small picture for the list of units: the atom and its four lines. */
    cover(g, w, h) {
      const x = w * .34, y = h * .5, r = h * .42, b = Math.max(1, h / 110); D.glow(g, x, y, r * 1.25, [255, 96, 150], .3);
      [.25, .58, 1].forEach((k, i) => D.ring(g, x, y, r * k, 'rgba(205,214,248,' + (.8 - i * .18) + ')', b)); D.glow(g, x, y, h * .17, [255, 150, 110], .95); D.dot(g, x, y, h * .045, '#fff');
      const a = -.62, ex = x + Math.cos(a) * r * .58, ey = y + Math.sin(a) * r * .58; D.arrow(g, x + Math.cos(a) * r * .97, y + Math.sin(a) * r * .97, x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66, '#fff', b * 1.3); D.glow(g, ex, ey, h * .1, [111, 227, 255], .9); D.dot(g, ex, ey, h * .035, '#dff8ff');
      L.balmer.forEach(([, nm]) => { const u = w * (.68 + .27 * (nm - 410) / 246), c = L.rgb(nm); [[7, .16], [3.6, .35], [1.5, .95]].forEach(([k, o]) => D.line(g, u, h * .14, u, h * .86, 'rgba(' + c.join(',') + ',' + o + ')', b * k)); });
    },

    /* The front page: a hydrogen lamp, a grating, and the four colors on a screen. A grating sends all colors to the same side, red the farthest, and a part of the light goes straight on.
       A color gets its level numbers once the student has worked it out. The distances are not to scale. */
    hero(host) {
      const solved = ((((L.work().stops.finale || {}).b || {}).lab1 || {}).lab || {}).four || {}; let t = 0, raf = 0, last = 0;
      const PINK = [255, 74, 138], fan = [[410, .46], [434, .59], [486, .73], [656, .91]];
      const draw = (g, w, h) => {
        const sm = w < 480, tx = w * (sm ? .13 : .15), cy = h * .47, by = h * .29, sx = w * (sm ? .33 : .35), ex = w - (sm ? 92 : 118), f = L.calm() ? 1 : .96 + .04 * Math.sin(t * 9) * Math.sin(t * 5.3), tw = sm ? 9 : 13, bulb = sm ? 17 : 25, top = h * .1, bot = h * .86;
        g.globalCompositeOperation = 'lighter';
        /* the glow is a tall oval that ends before the edge of the picture */
        g.save(); g.translate(tx, cy); g.scale(1, Math.max(1, cy / tx)); D.glow(g, 0, 0, tx, PINK, .5 * f); D.glow(g, 0, 0, tx * .55, [255, 150, 190], .38 * f); g.restore();
        /* beam from lamp to grating */
        const wide = sm ? 7 : 10; g.fillStyle = D.fade(g, tx, 0, sx, 0, ['rgba(255,150,190,.5)', 'rgba(255,190,215,.32)']); g.beginPath(); g.moveTo(tx, by - wide * .8); g.lineTo(sx, by - wide * .55); g.lineTo(sx, by + wide * .55); g.lineTo(tx, by + wide * .8); g.fill();
        g.fillStyle = D.fade(g, sx, 0, ex, 0, ['rgba(255,190,215,.28)', 'rgba(255,190,215,.16)']); g.fillRect(sx, by - wide * .55, ex - sx, wide * 1.1);
        /* the four colors */
        fan.forEach(([nm, at]) => { const y = h * at, c = L.rgb(nm).join(','), open = sm ? 6 : 9; [[2.6, .1], [1.5, .2], [.7, .5]].forEach(([k, a]) => { g.fillStyle = D.fade(g, sx, 0, ex, 0, ['rgba(' + c + ',' + a * f + ')', 'rgba(' + c + ',' + a * .85 + ')']); g.beginPath(); g.moveTo(sx, by - 3 * k); g.lineTo(ex, y - open * k); g.lineTo(ex, y + open * k); g.lineTo(sx, by + 3 * k); g.fill(); }); });
        g.globalCompositeOperation = 'source-over';
        /* the screen, and the light on it */
        const sd = sm ? 5 : 7; D.box(g, ex, h * .12, sd, h * .87, 2, 'rgba(150,160,195,.3)', 'rgba(205,214,240,.6)', 1); g.globalCompositeOperation = 'lighter'; D.box(g, ex + 1, by - wide * .55, sd - 2, wide * 1.1, 1, 'rgba(255,205,225,.75)');
        fan.forEach(([nm, at]) => { const c = L.rgb(nm), y = h * at, open = sm ? 6 : 9; D.glow(g, ex + sd / 2, y, sm ? 17 : 26, c, .75 * f); D.box(g, ex + 1, y - open, sd - 2, open * 2, 1, 'rgb(' + c.join(',') + ')'); }); g.globalCompositeOperation = 'source-over';
        /* the lamp: two bulbs joined by a thin tube */
        const gas = (x, y, rx, ry, a) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, D.TAU); g.fillStyle = 'rgba(255,96,150,' + a * f + ')'; g.fill(); g.strokeStyle = 'rgba(255,214,230,.55)'; g.lineWidth = 1.3; g.stroke(); };
        [[top + bulb * 1.3, 1], [bot - bulb * 1.3, -1]].forEach(([y, s]) => { gas(tx, y, bulb, bulb * 1.25, .3); D.box(g, tx - bulb * .5, s > 0 ? top - bulb * .5 : bot - bulb * .28, bulb, bulb * .8, 3, D.fade(g, tx - bulb * .5, 0, tx + bulb * .5, 0, ['#51566b', '#d7dbe8', '#6d7288', '#3a3e50'])); D.line(g, tx, s > 0 ? top + bulb * .3 : bot - bulb * .3, tx, y + s * bulb * .2, '#c9cddd', 2.4); });
        const y1 = top + bulb * 2.4, y2 = bot - bulb * 2.4; D.box(g, tx - tw / 2, y1, tw, y2 - y1, tw / 2, D.fade(g, tx - tw / 2, 0, tx + tw / 2, 0, ['rgba(255,120,170,.75)', '#fff2f7', 'rgba(255,120,170,.75)']), 'rgba(255,225,238,.8)', 1.2);
        /* the grating */
        const gh = sm ? 62 : 92; D.box(g, sx - 5, by - gh / 2, 10, gh, 2, 'rgba(178,205,255,.22)', 'rgba(205,222,255,.75)', 1.2); for (let y = by - gh / 2 + 5; y < by + gh / 2 - 2; y += 4) D.line(g, sx - 3.5, y, sx + 3.5, y, 'rgba(220,232,255,.5)', .8);
        /* names */
        D.text(g, sm ? 'grating' : 'diffraction grating', sx, by - gh / 2 - 13, { a: 'center', s: 13, c: '#c6c9da' }); D.text(g, 'hydrogen lamp', sm ? Math.max(tx, 48) : tx, bot + (sm ? 21 : 25), { a: 'center', s: 13, c: '#c6c9da' });
        fan.forEach(([nm, at]) => { const n = L.balmer.find(b => b[1] === nm), ok = solved[n[0]], x = ex + (sm ? 14 : 18), y = h * at; D.text(g, nm + ' nm', x, y - (ok ? 8 : 0), { s: sm ? 13.5 : 15, b: 600, c: '#fff' }); if (ok) D.text(g, 'level ' + n[0] + ' to 2', x, y + 9, { s: 13, c: '#c6c9da' }); });
      };
      const view = L.canvas(host, w => w < 480 ? 250 : Math.min(430, w * .62), draw, 'A glowing hydrogen lamp. Its light goes through a diffraction grating and splits into four colors on a screen: violet at 410 nanometers, violet-blue at 434, blue-green at 486 and red at 656. Red is bent the most.');
      const step = now => { raf = 0; if (!view.cv.isConnected) return; if (last) t += Math.min(.05, (now - last) / 1000); last = now; view.paint(); raf = requestAnimationFrame(step); };
      if (!L.calm()) raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
    }
  });
})();
