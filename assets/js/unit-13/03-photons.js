/* Stop 3. What one photon can do: its energy and its momentum. OpenStax 29.3 and 29.4 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k;

  /* a wavelength in nm, written in the unit people would use for it */
  const long = nm => { for (const [u, f] of [['m', 1e9], ['cm', 1e7], ['mm', 1e6], ['\u00b5m', 1e3], ['nm', .01], ['pm', 1e-3]]) if (nm >= f * .9995 || u === 'pm') return u === 'nm' ? L.num(nm) + '\u00a0nm' : L.num(nm / f) + '\u00a0' + u; };
  const kind = nm => nm > 3e8 ? 'radio wave' : nm > 1e6 ? 'microwave' : nm > 750 ? 'infrared' : nm >= 380 ? L.colorName(nm) + ' light' : nm > 10 ? 'ultraviolet' : nm > .01 ? 'X-ray' : 'gamma ray';
  const energy = E => E >= 1e6 ? L.num(E / 1e6) + '\u00a0MeV' : E >= 1e4 ? L.num(E / 1e3) + '\u00a0keV' : E < .001 ? L.sci(E, 2) + '\u00a0eV' : L.num(E) + '\u00a0eV';

  /* ---------- one photon meets one molecule ---------- */
  L.sims.dial = lab => {
    const nm = () => Math.pow(10, 10 - lab.v.u), E = () => K.hc / nm(); let t = 0, spin = 0, was = '';
    const does = () => { const e = E(); return e < 5e-6 ? 'none' : e < .02 ? 'spin' : e < 1.24 ? 'shake' : e < 3.3 ? 'lift' : e < 10 ? 'break' : 'ion'; };
    const SAY = { none: 'too weak to do anything', spin: 'makes the molecule turn', shake: 'makes its atoms shake: warmth', lift: 'lifts an electron', break: 'breaks the bond', ion: 'knocks an electron out' };
    const BANDS = [['radio', 0, 1.52], ['microwave', 1.52, 4], ['infrared', 4, 7.125], ['ultraviolet', 7.42, 9], ['X-ray', 9, 12], ['gamma', 12, 13]];
    return {
      controls: [{ k: 'u', name: 'Wavelength (shorter to the right)', min: 0, max: 13, step: .01, jump: .02, def: 3.4, show: u => long(Math.pow(10, 10 - u)) }],
      meters: [{ name: 'Kind of light', val: () => kind(nm()) }, { name: 'Energy of one photon', val: () => energy(E()) }, { name: 'Photons in one joule', val: () => L.sci(1 / (E() * K.e), 2) }],
      tasks: [
        { id: 'seen', ask: 'Find the photons your eyes can see. How much energy does one of them have?', when: () => nm() >= 380 && nm() <= 750, hold: 1, hint: 'The bar in the picture shows where the colors are.', say: 'Between 1.7 and 3.3 eV. That is enough to change a molecule in your eye, and that is how you see.' },
        { id: 'phone', ask: 'Find the photons a phone sends: microwaves of about 15 cm. What can one of them do?', when: () => nm() > 1.1e8 && nm() < 2e8, hold: 1, say: 'It can turn the molecule a little, and no more. One of them has 0.000008 eV, about a million times too little to knock an electron out.' },
        { id: 'ion', ask: 'Find the longest wavelength that still knocks an electron out of the molecule.', when: () => E() >= 9.99 && E() < 11, hold: .9, hint: 'First find a place where an electron flies out. Then go back to longer waves in small steps until it stops.', say: 'About 124 nm, deep in the ultraviolet. Everything shorter than that is called ionizing radiation.' },
        { id: 'xray', ask: 'The photons of a dental X-ray have about 50,000 eV. Find them.', when: () => E() > 4.2e4 && E() < 6e4, hold: 1, hint: '50,000 eV is 50 keV.', say: 'About 0.025 nm. One of these photons has as much energy as 20,000 green ones.' }
      ],
      height: w => w < 600 ? 330 : 350,
      describe: () => 'One photon of ' + long(nm()) + ', ' + kind(nm()) + ', ' + energy(E()) + ', hits a molecule. It ' + SAY[does()] + '.',
      change() { const d = does(); if (d !== was) { t = 0; was = d; } },
      tick(dt) { t += dt; if (t > 3.4) t = 0; if (does() === 'spin' && t > 1) spin += dt * 7 * Math.max(0, 1 - (t - 1) / 2.4); return true; },
      draw(g, w, h) {
        const x0 = w < 600 ? 14 : 24, W = w - 2 * x0, X = u => x0 + W * u / 13, y = 42, bh = 26, u = lab.v.u, d = does(), c = L.rgb(nm()), css = 'rgb(' + c.join(',') + ')', sm = w < 600;
        /* the whole range of light */
        BANDS.forEach(([name, a, b], i) => { D.box(g, X(a) + (i ? 1 : 0), y, X(b) - X(a) - 1, bh, 0, ['#25283a', '#2d3046', '#40262b', '#352c57', '#2b3354', '#25283a'][i]); if (sm && name === 'gamma') D.text(g, name, x0 + W, y - 14, { a: 'right', s: 12.5, c: '#e6e8f3' }); else D.text(g, sm && name === 'ultraviolet' ? 'UV' : name, (X(a) + X(b)) / 2, y + bh / 2 + 1, { a: 'center', s: 12.5, c: '#e6e8f3', max: X(b) - X(a) - 5 }); });
        for (let p = X(7.125); p < X(7.42); p += 1) g.fillStyle = L.css(Math.pow(10, 10 - 13 * (p - x0) / W)), g.fillRect(p, y - 3, 1.2, bh + 6); D.text(g, 'visible', X(7.27), y - 14, { a: 'center', s: 12.5, c: '#fff' });
        const mx = X(u); g.beginPath(); g.moveTo(mx, y + bh + 3); g.lineTo(mx - 7, y + bh + 15); g.lineTo(mx + 7, y + bh + 15); g.closePath(); g.fillStyle = '#fff'; g.fill(); D.line(g, mx, y - 5, mx, y + bh + 4, '#fff', 2);
        if (!sm) { D.text(g, 'long waves, weak photons', x0, y - 14, { s: 12.5 }); D.text(g, 'short waves, strong photons', x0 + W, y - 14, { s: 12.5, a: 'right' }); }
        /* the molecule */
        const cx = w * .52, cy = y + bh + (h - y - bh) * .47, R = sm ? 25 : 30, hit = Math.max(0, t - 1), k = Math.min(1, hit / 2.2), on = hit > 0; let gap = R * 1.55, a = spin - .35; if (on && d === 'shake') gap += Math.sin(hit * 26) * 9 * (1 - k); if (on && d === 'break') gap += hit * 74;
        const atom = (x, yy, col) => { const q = g.createRadialGradient(x - R * .3, yy - R * .35, R * .1, x, yy, R); q.addColorStop(0, '#fff'); q.addColorStop(.25, col[0]); q.addColorStop(1, col[1]); D.dot(g, x, yy, R, q); };
        const dx = Math.cos(a) * gap / 2, dy = Math.sin(a) * gap / 2; if (on && d === 'lift') D.glow(g, cx, cy, R * 4.4 * (1 - k * .5), c, .55 * (1 - k)); if (on && (d === 'break' || d === 'ion') && hit < .45) D.glow(g, cx, cy, R * 4, [255, 255, 255], .8 * (1 - hit / .45));
        if (d !== 'break' || !on) D.line(g, cx - dx, cy - dy, cx + dx, cy + dy, '#7e849c', 9); atom(cx - dx, cy - dy, ['#ff9a8f', '#8d2b2b']); atom(cx + dx, cy + dy, ['#a8bdf5', '#2c3e86']);
        /* its outer electron */
        const r0 = R * 2.35, r1 = R * 3.05, orb = on && d === 'lift' ? r0 + (r1 - r0) * Math.min(1, hit * 5) * (hit > 1.7 ? Math.max(0, 1 - (hit - 1.7) * 5) : 1) : r0, ea = t * 2.4 + 2; if (d !== 'break' || !on) { D.ring(g, cx, cy, r0, 'rgba(170,180,215,.32)', 1); if (d === 'lift') D.ring(g, cx, cy, r1, 'rgba(170,180,215,.2)', 1, [3, 5]); }
        let ex = cx + Math.cos(ea) * orb, ey = cy + Math.sin(ea) * orb * .62; if (on && d === 'ion') { const s = hit * (sm ? 190 : 250) * (E() > 1e3 ? 2.4 : 1), q = 1 * 2.4 + 2; ex = cx + Math.cos(q) * r0 + s * .82; ey = cy + Math.sin(q) * r0 * .62 - s * .5; D.text(g, '+', cx, cy - R * 1.75, { a: 'center', s: 24, b: 700, c: '#fff' }); }
        if (!(on && d === 'break')) { D.glow(g, ex, ey, 13, [111, 227, 255], .8); D.dot(g, ex, ey, 4.2, '#dff8ff'); }
        /* the photon */
        const wave = Math.max(3.2, 46 * Math.pow(.79, u)), len = Math.max(44, wave * 3), P = { len, wave, amp: 9, c: css, w: 2.4, ph: -t * 24 }; if (!on) D.photon(g, -len / 2 + (cx - R * 1.3 + len / 2) * t, cy, 0, P); else if (d === 'none') D.photon(g, cx - R * 1.3 + hit * w * .5, cy, 0, P);
        D.text(g, 'This photon ' + (d === 'none' ? 'is ' : '') + SAY[d] + '.', w / 2, h - 22, { a: 'center', s: sm ? 15 : 17, b: 600, c: '#fff', max: w - 24 });
      }
    };
  };

  /* ---------- a photon bounces off an electron ---------- */
  L.sims.compton = lab => {
    const L0 = .005, out = () => L0 + .00243 * (1 - Math.cos(lab.v.a * Math.PI / 180)); let t = 0;
    return {
      controls: [{ k: 'a', name: 'Direction the photon leaves in', min: 0, max: 180, step: 1, jump: 5, def: 60, unit: '\u00b0' }],
      meters: [{ name: 'Wavelength before', val: () => L0.toFixed(5) + '\u00a0nm' }, { name: 'Wavelength after', val: () => out().toFixed(5) + '\u00a0nm' }, { name: 'Energy the electron gets', val: () => Math.round(100 * (1 - L0 / out())) + '%' }],
      tasks: [
        { id: 'graze', ask: 'Let the photon only graze the electron, so that it leaves almost straight ahead. How much does its wavelength change?', when: () => lab.v.a >= 3 && lab.v.a <= 15, hold: 1, say: 'Hardly at all, and the electron gets next to nothing.' },
        { id: 'back', ask: 'Find the direction in which the photon loses the most energy.', when: () => lab.v.a >= 176, hold: 1, say: 'Straight back. The wavelength almost doubles, so the photon keeps only half of its energy. The electron flies off with the other half.' }
      ],
      height: w => w < 600 ? 320 : 360,
      describe: () => 'A photon comes in from the left, hits an electron and leaves at ' + lab.v.a + ' degrees with a wavelength of ' + out().toFixed(5) + ' nanometers. The electron flies off with ' + Math.round(100 * (1 - L0 / out())) + ' percent of the energy.',
      change() { if (t < 1) t = 1; }, tick(dt) { t += dt * .8; if (t > 3) t = 0; return true; },
      draw(g, w, h) {
        const sm = w < 600, cx = w * .46, cy = h * .53, th = lab.v.a * Math.PI / 180, q = L0 / out(), px = 1 - q * Math.cos(th), py = q * Math.sin(th), pe = Math.hypot(px, py), fi = Math.atan2(py, px), S = sm ? 13 : 17, reach = Math.min(w * .5, h * .62), col = f => 'rgb(' + [190 + 65 * f, 165 + 25 * f, 255 - 130 * f].map(Math.round).join(',') + ')', loss = 1 - q;
        D.line(g, 0, cy, w, cy, D.c.line, 1, [3, 6]); if (lab.v.a > 0) { D.line(g, cx, cy, cx + Math.cos(th) * reach, cy - Math.sin(th) * reach, D.c.line, 1, [3, 6]); g.beginPath(); g.arc(cx, cy, 46, -th, 0); g.strokeStyle = D.c.soft; g.lineWidth = 1.4; g.stroke(); const m = -th / 2; D.text(g, lab.v.a + '\u00b0', cx + Math.cos(m) * 66, cy + Math.sin(m) * 66, { a: 'center', s: 14, c: '#fff' }); }
        /* before */
        if (t < 1) { const x = -50 + (cx - 12 + 50) * t; D.photon(g, x, cy, 0, { len: S * 5, wave: S, amp: 13, c: col(0), w: 2.6, ph: -t * 30 }); D.arrow(g, 22, cy + 34, 22 + 78, cy + 34, col(0), 3); D.text(g, 'momentum of the photon', 22, cy + 54, { s: 13 }); }
        const u = Math.max(0, t - 1), far = u * reach * .55 + 26, ex = cx + Math.cos(fi) * far * Math.min(1, pe * .9), ey = cy + Math.sin(fi) * far * Math.min(1, pe * .9);
        if (t >= 1) {
          const x = cx + Math.cos(th) * (far + 34), y = cy - Math.sin(th) * (far + 34), k = Math.max(0, 1 - Math.max(0, u - 1.5) * 2); g.globalAlpha = k; D.photon(g, x, y, -th, { len: S * 5 * (.5 + .5 / q), wave: S / q, amp: 13, c: col(loss * 2), w: 2.6, ph: -t * 30 });
          D.arrow(g, cx, cy, cx + Math.cos(th) * 78 * q, cy - Math.sin(th) * 78 * q, col(loss * 2), 3); if (pe > .03) D.arrow(g, cx, cy, cx + Math.cos(fi) * 78 * pe, cy + Math.sin(fi) * 78 * pe, D.c.beam, 3); g.globalAlpha = 1; if (u < .25) D.glow(g, cx, cy, 80, [255, 255, 255], .7 * (1 - u * 4));
        }
        const X = t < 1 ? cx : ex, Y = t < 1 ? cy : ey; D.glow(g, X, Y, 30, [111, 227, 255], .8); D.dot(g, X, Y, 9, '#c9f4ff'); if (X > 28 && X < w - 28 && Y < h - 32) D.text(g, 'electron', X, Y + 24, { a: 'center', s: 13 });
        D.text(g, 'arrows: momentum', w - 14, h - 16, { a: 'right', s: 12.5 });
      }
    };
  };

  L.stop({
    id: 'photons', n: 3, nm: 603, title: 'What one photon can do', why: 'Why does the Sun burn your skin when a warm heater doesn\u2019t?', secs: ['29.3', '29.4'], min: 25,
    gist: 'What light can do to a molecule depends on the energy of one photon, *hc*/*\u03bb*. More photons only do the same thing more often. A photon also has momentum, *h*/*\u03bb*, so light can push.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'You make a violet lamp twice as bright. What is twice as big as before?', a: 0, options: [['The number of photons per second', 'Right. Each photon stays exactly the same.'], ['The energy of each photon', 'The energy of a photon depends only on its frequency, and the color did not change.'], ['The frequency of the light', 'Then the color would change. Brighter violet is still violet.']] } },

      { t: 'guess', ask: 'A heater and the Sun can feel equally warm on your skin. Only the Sun gives you a sunburn. Why?', a: 1, options: [
        { t: 'The Sun\u2019s light is brighter.', say: 'Brighter light has more photons, not stronger ones. What matters here is what a single photon can do.' },
        { t: 'Some of the Sun\u2019s photons are strong enough to break molecules in your skin.', say: 'Yes. The Sun sends some ultraviolet photons, and one of them is enough to break a bond.' },
        { t: 'Sunlight goes on for longer.', say: 'You can sit by a heater all day without a sunburn. Weak photons do not add up.' }] },

      { t: 'lab', sim: 'dial', title: 'One photon, one molecule', intro: 'Go through all the light there is, from radio waves to gamma rays. One photon at a time hits a molecule. Watch what it can do. Big energies are in keV and MeV: 1 keV is 1,000 eV, and 1 MeV is 1,000,000 eV.' },

      { t: 'text', title: 'One at a time', verdict: true, body: [
        '<p>A molecule meets one photon at a time, just like the electrons in the metal. So to know whether light can break a molecule, don\u2019t ask how much light there is. Ask what a single photon can do.</p>',
        '<div class="eq">*E* = *hf* = ' + L.frac('*hc*', '*\u03bb*') + ' <small>In eV: 1240 divided by the wavelength in nm.</small></div>',
        '<p>A heater sends out infrared photons with less than 1 eV each. They make molecules shake, and you feel that as warmth. The Sun also sends ultraviolet photons with about 4 eV. One of those can break a bond in your skin, and it does so on a cool day too.</p>',
        '<p>From about 10 eV up, a photon can knock electrons out of atoms. (In a metal 2 to 5 eV are enough, because a metal holds its outer electrons less tightly.) X-rays and gamma rays do that deep inside the body, so doctors use as few of them as they can. Radio waves and microwaves can\u2019t do it, however strong the signal is.</p>'] },

      { t: 'order', title: 'From weak to strong', ask: 'Tap these in order. Start with the one whose photons carry the least energy.', items: [['FM radio station', '0.0000004 eV'], ['Microwave oven', '0.00001 eV'], ['TV remote control', '1.3 eV, infrared'], ['Red laser pointer', '1.9 eV'], ['Tanning lamp', '3.5 eV, ultraviolet'], ['Dental X-ray', '50,000 eV'], ['Gamma rays from cobalt-60', '1,200,000 eV']], miss: 'Something else comes first. The longer the wave, the weaker its photons.', say: 'Right. From the radio station to the gamma ray, the energy of one photon grows about three trillion times.' },

      { t: 'example', title: 'Counting photons', ask: 'A green laser pointer sends out 5.0 mW of light at 532 nm. How many photons is that every second?', steps: [
        ['Find the energy of one photon.', '*E* = ' + L.frac('1240 eV\u00b7nm', '532 nm') + ' = 2.33 eV'],
        ['The power is in watts, which are joules per second. So change the energy to joules.', '*E* = 2.33 \u00d7 1.60 \u00d7 10^{\u221219} J = 3.73 \u00d7 10^{\u221219} J'],
        ['In one second the pointer gives off 5.0 \u00d7 10^{\u22123} J. Divide by the energy of one photon.', '*N* = ' + L.frac('5.0 \u00d7 10^{\u22123} J', '3.73 \u00d7 10^{\u221219} J') + ' = 1.3 \u00d7 10^{16}'],
        ['That is thirteen thousand trillion photons every second. No wonder a beam of light looks smooth.', '']] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { const [name, nm] = r.pick([['An infrared photon', r.step(1000, 9500, 100)], ['An ultraviolet photon', r.step(90, 350, 5)], ['An X-ray photon', r.step(.02, .4, .01)]]), E = K.hc / nm; return { ask: name + ' has a wavelength of ' + L.num(nm, nm < 1 ? 2 : 4) + ' nm. How much energy does it have, in eV?', ans: E, unit: 'eV', traps: [[nm / K.hc, 'That is upside down. Divide 1240 by the wavelength.'], [K.hc * nm, 'You multiplied. Divide 1240 by the wavelength.']], hint: 'Divide 1240 eV\u00b7nm by the wavelength in nm.', steps: ['*E* = *hc*/*\u03bb*, and *hc* = 1240 eV\u00b7nm', '*E* = 1240 \u00f7 ' + L.num(nm, nm < 1 ? 2 : 4) + ' = ' + L.num(E) + ' eV'] }; }
        if (k % 3 === 1) { const big = r() < .5, e = r.step(.3, 9.5, .1), E = big ? r.step(5, 90, 1) : Math.abs(e - 1) < .05 ? 1.2 : e, nm = K.hc / (big ? E * 1000 : E); return { ask: 'What is the wavelength of a photon with an energy of ' + (big ? E + ' keV' : E.toFixed(1) + ' eV') + '?', ans: nm, unit: 'nm', traps: [[1 / nm, 'That is upside down. Divide 1240 by the energy.'], big ? [K.hc / E, 'The energy is in keV. 1 keV is 1,000 eV.'] : [K.hc * E, 'You multiplied. Divide 1240 by the energy.']], hint: 'From *E* = 1240/*\u03bb* you get *\u03bb* = 1240/*E*, with the energy in eV.', steps: [big ? E + ' keV = ' + L.fix(E * 1000, 0) + ' eV' : '*\u03bb* = *hc*/*E*', '*\u03bb* = 1240 \u00f7 ' + (big ? L.fix(E * 1000, 0) : E.toFixed(1)) + ' = ' + L.num(nm) + ' nm'] }; }
        const [what, lo, hi] = r.pick([['A red traffic light', 620, 660], ['A sodium street lamp', 589, 589], ['A blue LED', 440, 475]]), nm = r.step(lo, hi, 5), P = r.step(1, 9.5, .5), E = K.hc / nm, N = P / (E * K.e); return { ask: what + ' gives off ' + P.toFixed(1) + ' W of light at ' + nm + ' nm. How many photons does it send out every second?', ans: N, unit: 'photons', sci: true, traps: [[P / E, 'You divided watts by electron volts. Change the photon\u2019s energy to joules first.'], [E * K.e, 'That is the energy of one photon. How many of them make ' + P.toFixed(1) + ' J?'], [E * K.e / P, 'That is upside down. Divide the energy per second by the energy of one photon.']], hint: 'Find the energy of one photon in joules. Then see how many of them make ' + P.toFixed(1) + ' J.', steps: ['One photon: 1240 \u00f7 ' + nm + ' = ' + E.toFixed(4) + ' eV', 'In joules: ' + E.toFixed(4) + ' \u00d7 1.60 \u00d7 10^{\u221219} = ' + L.sci(E * K.e) + ' J', 'Every second: ' + P.toFixed(1) + ' \u00f7 (' + E.toFixed(4) + ' \u00d7 1.60 \u00d7 10^{\u221219}) = ' + L.sci(N)] };
      } },

      { t: 'guess', title: 'Guess again', ask: 'A photon has no mass. Can it still push something?', a: 1, options: [
        { t: 'No. Without mass there is no momentum.', say: 'For a ball, momentum is mass times velocity, and that would give zero here. But light does not follow that formula. You saw the electron get a push.' },
        { t: 'Yes. Light pushes on whatever it hits.', say: 'Yes. The push is tiny, but it is there, as the electron showed you.' }] },

      { t: 'lab', sim: 'compton', nav: 'A photon hits an electron', title: 'Bounce a photon off an electron', intro: 'A photon with a very short wavelength comes in from the left and hits an electron that is at rest. Choose the direction in which the photon leaves.' },

      { t: 'text', title: 'Light can push', verdict: true, body: [
        '<p>In 1923 Arthur Compton shot X-rays at electrons and measured this effect. His X-rays had a longer wavelength than the photon here, so it changed by only a few percent. The photon comes out with a longer wavelength, so it has lost energy, and the electron flies off with the rest. They bounce like two pool balls. So a photon must have momentum.</p>',
        '<div class="eq">*p* = ' + L.frac('*h*', '*\u03bb*') + ' = ' + L.frac('*E*', '*c*') + ' <small>Momentum of a photon. A shorter wavelength means a bigger push.</small></div>',
        '<p>You can see this push in the sky. Sunlight pushes the dust of a comet away from the Sun, and that makes part of its tail. A few spacecraft have even used a large thin mirror as a sail for sunlight.</p>'] },

      { t: 'practice', title: 'Practice: momentum', need: 1, make: (r, k) => {
        if (k % 2 === 0) { const nm = r.step(400, 700, 10), p = K.h / (nm * 1e-9); return { ask: 'What is the momentum of a photon of ' + L.colorName(nm) + ' light with a wavelength of ' + nm + ' nm?', ans: p, unit: 'kg\u00b7m/s', sci: true, traps: [[K.h / nm, 'You left the wavelength in nm. Change it to meters: ' + nm + ' nm is ' + nm + ' \u00d7 10^{\u22129} m.'], [nm * 1e-9 / K.h, 'That is upside down. The momentum is *h* divided by *\u03bb*.'], [K.h * nm * 1e-9, 'You multiplied. The momentum is *h* divided by *\u03bb*.']], hint: 'Use *p* = *h*/*\u03bb* with *h* = 6.63 \u00d7 10^{\u221234} J\u00b7s and the wavelength in meters.', steps: ['*\u03bb* = ' + nm + ' \u00d7 10^{\u22129} m', '*p* = ' + L.frac('6.63 \u00d7 10^{\u221234}', nm + ' \u00d7 10^{\u22129}') + ' = ' + L.sci(p) + ' kg\u00b7m/s'], say: 'Right. A billion billion of these photons per second push about as hard as a speck of dust weighs.' }; }
        const E = r.step(20, 95, 5), p = E * 1000 * K.e / K.c; return { ask: 'What is the momentum of an X-ray photon with an energy of ' + E + ' keV?', ans: p, unit: 'kg\u00b7m/s', sci: true, traps: [[E * 1000 / K.c, 'You left the energy in eV. Change it to joules first.'], [E * K.e / K.c, 'The energy is in keV, so there is a factor of 1,000 missing.'], [E * 1000 * K.e * K.c, 'You multiplied by *c*. Divide.']], hint: 'Use *p* = *E*/*c* with the energy in joules.', steps: ['*E* = ' + E + ',000 \u00d7 1.60 \u00d7 10^{\u221219} J = ' + L.sci(E * 1000 * K.e) + ' J', '*p* = *E*/*c* = ' + L.sci(E * 1000 * K.e) + ' \u00f7 (3.00 \u00d7 10^{8}) = ' + L.sci(p) + ' kg\u00b7m/s'] };
      } },

      { t: 'check', qs: [
        { ask: 'A red lamp and a violet lamp each give off 1 W of light. Which one sends out more photons every second?', a: 0, options: [['The red one', 'Right. Red photons are weaker, so it takes more of them to make one joule.'], ['The violet one', 'Violet photons are stronger, so you need fewer of them for one joule.'], ['Both send the same number', 'The total energy is the same, but it is split into packets of different sizes.']] },
        { ask: 'An X-ray photon hits an electron that is at rest and bounces off. What is different about the photon afterward?', a: 1, options: [['It is slower.', 'Light always moves at *c*. A photon that loses energy shows it in another way.'], ['Its wavelength is longer.', 'Right. It gave some energy to the electron, and less energy means a longer wavelength.'], ['Its wavelength is shorter.', 'That would mean more energy. The electron was at rest, so it had none to give.']] },
        { ask: 'A comet has passed the Sun and is flying away from it. Where does its dust tail point?', a: 2, options: [['Behind the comet, like smoke behind a train', 'There is no air in space to leave the dust behind. Something else pushes it.'], ['Toward the Sun', 'Light pushes away from its source.'], ['Away from the Sun, so more or less ahead of the comet', 'Right. Sunlight pushes the dust outward. When the comet leaves, the tail goes first.']] }] },

      { t: 'book', secs: ['29.3', '29.4'], look: ['Table 29.1, which lists what different amounts of energy can do. You tried most of them on the molecule.', 'The two formulas for the momentum of a photon.'], q: { ask: 'An example in section 29.4 compares a 500 nm photon with an electron that has the same momentum. How fast does the electron move?', ans: 1460, abs: 14, unit: 'm/s', hint: 'It is Example 29.5. Look at the solution of part (b).', steps: ['*p* = *h*/*\u03bb* = 6.63 \u00d7 10^{\u221234} \u00f7 (500 \u00d7 10^{\u22129}) = 1.33 \u00d7 10^{\u221227} kg\u00b7m/s', '*v* = *p*/*m* = 1.33 \u00d7 10^{\u221227} \u00f7 (9.11 \u00d7 10^{\u221231}) = 1,460 m/s'], say: 'Right. For an electron that is very slow.' } },

      { t: 'tell', ask: 'Your friend says: \u201cInfrared light must be more dangerous than ultraviolet, because it feels so much warmer.\u201d What do you answer?', model: 'Warmth only means that many weak photons arrive. An infrared photon has less than 1 eV and can only shake a molecule. An ultraviolet photon has about 4 eV, and a single one can break a bond in your skin. The molecules meet one photon at a time, so more infrared light never does the same.', points: ['Each molecule meets one photon at a time.', 'An ultraviolet photon has more energy than an infrared one.', 'More light means more photons, not stronger ones.'] }
    ]
  });
})();
