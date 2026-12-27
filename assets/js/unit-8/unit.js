/* Unit 8: what the unit is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* what the stops of this unit share. V: speed of sound in air at 20 degrees Celsius, in m/s */
  const U = L.u8 = { V: 343 };

  /* A coil spring that hangs from (x, y1) down to (x, y2). r: half its width, n: turns, c: thickness of the wire. The back half of each turn is drawn first and darker. */
  U.coil = (g, x, y1, y2, r, n, c) => {
    const end = Math.min(12, (y2 - y1) * .1), a = y1 + end, b = y2 - end, H = r * .3, P = q => [x + r * Math.sin(q * TAU), a + (b - a) * q / n - H * Math.cos(q * TAU) + H];
    const half = (from, col, w) => { for (let i = 0; i < n; i++) { const p = []; for (let j = 0; j <= 10; j++) p.push(P(i + from + j / 20)); D.path(g, p, col, w); } };
    D.path(g, [[x, y1], [x, a]], '#aeb4ca', c); half(.25, '#5b6079', c); half(-.25, '#11131f', c + 1.6); half(-.25, D.fade(g, x - r, 0, x + r, 0, ['#8d93ad', '#f4f6ff', '#a4aac3', '#6d728c']), c); D.path(g, [[x, b], [x, y2]], '#aeb4ca', c);
  };

  /* A loudspeaker from the side, its opening at (x, y) to the right. R: half its height, push: how far the cone is pushed out, in pixels */
  U.speaker = (g, x, y, R, push) => {
    const d = R * .95, p = push || 0; D.box(g, x - d, y - R, d, R * 2, R * .12, D.fade(g, 0, y - R, 0, y + R, ['#4b5170', '#2c3048', '#191c2b']), '#8a90ab', 1); g.fillStyle = '#0b0c14'; g.fillRect(x - R * .5, y - R * .84, R * .5, R * 1.68);
    const back = x - R * .52 + p, rim = x - R * .06 + p * .35; g.beginPath(); g.moveTo(rim, y - R * .8); g.lineTo(back, y - R * .26); g.lineTo(back, y + R * .26); g.lineTo(rim, y + R * .8); g.closePath(); g.fillStyle = D.fade(g, 0, y - R * .8, 0, y + R * .8, ['#e8ebf8', '#9aa0ba', '#555b78']); g.fill(); g.strokeStyle = '#1a1d2b'; g.lineWidth = 1; g.stroke(); D.dot(g, back + R * .08, y, R * .2, '#3a3f5a'); D.dot(g, back + R * .12, y - R * .05, R * .07, '#aab0c8');
  };
  /* A microphone on a stand. on: 0 to 1, how much it lights up */
  U.mic = (g, x, y, r, on) => { if (on > .02) { g.globalCompositeOperation = 'lighter'; D.glow(g, x, y, r * 4.5, [125, 240, 178], .75 * on); g.globalCompositeOperation = 'source-over'; } D.box(g, x - r * .28, y + r * .6, r * .56, r * 1.5, 2, D.fade(g, x - r * .28, 0, x + r * .28, 0, ['#4a4f66', '#c4c9da', '#4a4f66'])); D.dot(g, x, y, r, D.fade(g, x - r, y - r, x + r, y + r, on > .3 ? ['#eafff3', '#58c98e'] : ['#d9ddea', '#5a5f77'])); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); for (let i = -3; i <= 3; i++) { D.line(g, x + i * r * .36 - r, y - r, x + i * r * .36 + r, y + r, 'rgba(20,24,40,.35)', 1); D.line(g, x + i * r * .36 + r, y - r, x + i * r * .36 - r, y + r, 'rgba(20,24,40,.35)', 1); } g.restore(); D.ring(g, x, y, r, '#eef1fb', 1.3); };
  /* A switch for sound on the button with the name key. It starts only from a click. When the picture leaves the screen, the clock of the experiment stops: then the sound goes off and stays off. */
  U.sound = (lab, key, type) => {
    const tone = L.tone(type); let on = false, last = 0; const show = () => { const c = lab.ctl[key]; if (c) { c.b.textContent = on ? 'Sound off' : 'Sound on'; c.b.setAttribute('aria-pressed', on); } };
    return { get on() { return on; }, flip(f, vol) { on = !on; if (on) tone.on(f, vol); else tone.off(); last = Date.now() + 1500; show(); }, play(f, vol) { const n = Date.now(); if (on && n - last > 900) { on = false; tone.off(); show(); } last = n; if (on) tone.on(f, vol); }, off() { on = false; tone.off(); show(); } };
  };

  /* ---------- two drops on dark water ----------
     A pond at night, seen from above at an angle. A drop makes the water go up and down where it falls. At a distance r the water does the same a little later, at the time t - r/v, and weaker.
     The heights of the two waves are added, so they strengthen each other in some places and cancel in others. The rings are worked out once for each picture, the distances once for each size. So it stays fast. */
  const PLACE = [{ x: -.62, z: .3, c: [84, 208, 255], at: 0 }, { x: .74, z: -.42, c: [255, 184, 84], at: 1.9 }], EVERY = 4.8, SPEED = .5, RING = .21, N = 700, FAR = 4.2, ponds = {};
  /* where a point of the water lies in the picture. Near things are drawn a little larger. */
  const eye = (w, h, wide) => { const s = Math.max(w / wide, h * 1.7 / wide), cy = h * .56, far = y => 1 + .36 * (y - cy) / h, q = .46; return { s, to: p => { let y = cy; for (let i = 0; i < 6; i++) y = cy + p.z * s * q * far(y); return [w / 2 + p.x * s * far(y), y]; }, back: (x, y) => { const k = s * far(y); return [(x - w / 2) / k, (y - cy) / (k * q)]; } }; };
  const pond = (w, h, k, wide) => {
    const key = [w, h, k, wide].join('x'); if (ponds[key]) return ponds[key]; const W = Math.round(w * k), H = Math.round(h * k), n = W * H, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), e = eye(w, h, wide), o = { cv, g, e, img: g.createImageData(W, H), base: new Float32Array(n), i: [new Uint16Array(n), new Uint16Array(n)], lit: [new Float32Array(n), new Float32Array(n)] };
    for (let y = 0, q = 0; y < H; y++) for (let x = 0; x < W; x++, q++) { const [X, Z] = e.back((x + .5) / k, (y + .5) / k); o.base[q] = Math.exp(-X * X / 1.5 - Z * Z / 1.1); PLACE.forEach((p, j) => { const dx = X - p.x, dz = Z - p.z, r = Math.hypot(dx, dz) || 1e-6; o.i[j][q] = Math.min(N - 1, Math.round(r / FAR * N)); o.lit[j][q] = .72 - .28 * dz / r; }); }
    const all = Object.keys(ponds); if (all.length > 3) delete ponds[all[0]]; return ponds[key] = o;
  };
  /* the wave of drop p at the time t: the height of the water at each distance */
  const rings = (p, t) => { const a = new Float32Array(N); for (let n = Math.floor((t - p.at) / EVERY), i = 0; i < 2; i++, n--) { const s = t - p.at - n * EVERY; if (n < -1) break; for (let q = 0; q < N; q++) { const r = q / N * FAR, u = s - r / SPEED; if (u <= 0) break; a[q] += Math.exp(-u / 1.8) * Math.min(1, u * 9) * Math.exp(-r / 1.7) / Math.sqrt(.16 + r) * Math.sin(TAU * SPEED / RING * u); } } return a; };
  U.pond = (g, w, h, t, k, wide = 3.9, gain = 1.9) => {
    const o = pond(Math.round(w), Math.round(h), k, wide), d = o.img.data, [ra, rb] = PLACE.map(p => rings(p, t)), [ca, cb] = PLACE.map(p => p.c), [ia, ib] = o.i, [la, lb] = o.lit;
    for (let q = 0, i = 0; q < o.base.length; q++, i += 4) { const a = ra[ia[q]] * la[q], b = rb[ib[q]] * lb[q], s = a + b, m = o.base[q] * (s < 0 ? Math.max(.3, 1 + 2 * s) : 1), u = Math.abs(a) / (Math.abs(a) + Math.abs(b) + 1e-4), v = s > 0 ? Math.pow(s, 1.12) * gain : 0, white = v > .75 ? (v - .75) * 260 : 0; d[i] = 7 * m + (ca[0] * u + cb[0] * (1 - u)) * v + white; d[i + 1] = 21 * m + (ca[1] * u + cb[1] * (1 - u)) * v + white; d[i + 2] = 50 * m + (ca[2] * u + cb[2] * (1 - u)) * v + white; d[i + 3] = 255; }
    o.g.putImageData(o.img, 0, 0); g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high'; g.drawImage(o.cv, 0, 0, w, h);
    /* the falling drops, their light and their mirror image. After the splash a small drop jumps up once more. */
    PLACE.forEach(p => {
      const [X, Y] = o.e.to(p), s = ((t - p.at) % EVERY + EVERY) % EVERY, left = EVERY - s, rgb = p.c.join(','), y = Y - .5 * left * left * h * 3.2, r = Math.max(1.6, h * .013); if (s < .8 && t > p.at) { g.save(); g.translate(X, Y); g.scale(1, .42); D.glow(g, 0, 0, h * .24, p.c, .85 * (1 - s / .8)); g.restore(); const u = s - .1, up = h * (.52 * u - .92 * u * u); if (u > 0 && up > 0) { D.glow(g, X, Y - up, r * 4, p.c, .6); D.dot(g, X, Y - up, r * .62, '#fff'); } }
      if (y > -30) { const tail = Math.min(h * .16, left * h * .16 + 4); D.line(g, X, y - tail, X, y, D.fade(g, 0, y - tail, 0, y, ['rgba(' + rgb + ',0)', 'rgba(' + rgb + ',.6)']), r); D.glow(g, X, y, r * 7, p.c, .8); if (2 * Y - y < h) { g.save(); g.translate(X, 2 * Y - y); g.scale(.7, 1.6); D.glow(g, 0, 0, r * 4, p.c, .3); g.restore(); } D.dot(g, X, y, r, 'rgb(' + rgb + ')'); D.dot(g, X - r * .3, y - r * .3, r * .5, '#fff'); }
    });
    g.globalCompositeOperation = 'source-over';
  };

  L.unit({
    id: 'unit-8', n: 8, title: 'Waves and Sound',
    lead: 'What travels when a wave travels, and why does a siren change its note as it drives past? In six short stops you make springs bounce, ropes wave and loudspeakers sing. At the end you map the bottom of the sea with nothing but echoes.',
    groups: [
      { title: 'Waves', ids: ['swing', 'wave', 'ripple'] },
      { title: 'Sound', ids: ['hear', 'loud', 'doppler', 'finale'] }
    ],
    formulas: [
      { title: 'Vibrations', rows: [
        ['*f* = ' + F('1', '*T*'), 'Frequency *f* in hertz (Hz), and period *T* in seconds: the time for one full bounce.'],
        ['*F* = \u2212*kx*', 'Hooke\u2019s law: a spring pulls back in step with its stretch *x*. The minus sign says \u201cback\u201d.'],
        ['*k* = ' + F('*F*', '*x*'), 'Stiffness of a spring in N/m, from one measurement. Here the force has no sign.'],
        ['*T* = 2\u03c0\u221a(*m*/*k*)', 'Period of a mass *m* on a spring. It does not depend on how far you pull.'],
        ['*m* = ' + F('*kT*^{2}', '4\u03c0^{2}'), 'The same law, solved for the mass. Astronauts find their mass this way.'],
        ['*T* = 2\u03c0\u221a(*L*/*g*)', 'Period of a pendulum or a swing of length *L*, if it does not swing too wide. The mass does not matter. *g* = 9.80 m/s^{2}.'],
        ['stored energy = \u00bd*kx*^{2}', 'At the distance *x* from the middle. In the middle all of it is kinetic energy, \u00bd*mv*^{2}.']] },
      { title: 'Waves', rows: [
        ['*v* = *f\u03bb*', 'Speed of a wave = frequency \u00d7 wavelength. The material sets the speed.'],
        ['*\u03bb* = ' + F('*v*', '*f*') + ' and *f* = ' + F('*v*', '*\u03bb*'), 'The same law, solved for the wavelength and for the frequency.'],
        ['*v* = ' + F('*\u03bb*', '*T*'), 'The same in other words: one wavelength in one period.'],
        ['height = height_{1} + height_{2}', 'Where two waves meet, their heights add up. A trough has a negative height.'],
        ['energy \u221d amplitude^{2}', 'Twice as high: four times the energy.'],
        ['angle in = angle out', 'When a wave bounces off a wall.'],
        [F('*\u03bb*_{2}', '*\u03bb*_{1}') + ' = ' + F('*v*_{2}', '*v*_{1}'), 'When a wave gets into another depth or material. The frequency stays the same.'],
        ['*f*, 2*f*, 3*f* and so on', 'The frequencies at which a string swings widely. A whole number of half waves has to fit on it.']] },
      { title: 'Sound', rows: [
        ['*d* = *vt*', 'Distance of a sound that comes one way. In air, thunder needs about 3 s for each kilometer.'],
        ['*t* = ' + F('*d*', '*v*') + ' and *v* = ' + F('*d*', '*t*'), 'The same law, solved for the time and for the speed.'],
        ['*d* = ' + F('*vt*', '2'), 'Distance from an echo. It goes there and back.'],
        ['*\u03b2* = 10 \u00d7 log(*I* / *I*_{0})', 'Sound level *\u03b2* in decibels (dB), from the intensity *I*. *I*_{0} = 10^{\u221212} W/m^{2} is the faintest sound people can hear.'],
        ['intensity \u00d7 10: +10 dB', 'And intensity \u00d7 2: +3 dB.'],
        ['distance \u00d7 2: \u22126 dB', 'In an open field. And distance \u00d7 10: \u221220 dB.'],
        ['8 hours at 85 dB', 'The most your ears should get in one day. For every 3 dB more, half the time.']] },
      { title: 'A siren that moves (Doppler effect)', rows: [
        ['*f* = *f*_{s} \u00d7 ' + F('*v*', '*v* \u2212 *v*_{s}'), 'What you hear when it comes toward you. *f*_{s} is the note of the siren, *v*_{s} its speed, *v* the speed of sound.'],
        ['*f* = *f*_{s} \u00d7 ' + F('*v*', '*v* + *v*_{s}'), 'What you hear when it drives away.'],
        ['*\u03bb* = ' + F('*v* \u2212 *v*_{s}', '*f*_{s}'), 'Length of each wave in front of the siren. Behind it: + instead of \u2212.'],
        ['*f* = *f*_{s} \u00d7 ' + F('*v* + *v*_{you}', '*v*'), 'When the siren stands still and you move toward it with the speed *v*_{you}. When you move away: \u2212 instead of +.']] },
      { title: 'Speed of sound', rows: [
        ['343 m/s', 'In air at 20 \u00b0C. At 0 \u00b0C it is 331 m/s.'],
        ['965 m/s', 'In helium at 0 \u00b0C.'],
        ['1,480 m/s', 'In fresh water.'],
        ['1,540 m/s', 'In sea water, and in your body.'],
        ['5,960 m/s', 'In steel.']] }
    ],

    report(host, W) {
      const el = L.el, kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {}, own = title => { const b = el('div', { class: 'own keep' }, el('h3', { text: title })); host.append(b); return b; };
      if (U.springBook) L.notebookReport(host, U.springBook, kept('swing', 'lab1').pts, 'My spring measurements');
      if (U.ropeBook) L.notebookReport(host, U.ropeBook, kept('wave', 'lab1').pts, 'My waves on the rope');
      const ear = kept('hear', 'lab2'); if (ear.high && !ear.typical) own('My highest note').append(el('p', { html: 'With my loudspeaker I can hear notes up to <b>' + L.fix(ear.high, 0) + ' Hz</b>. Young ears reach about 20,000 Hz.' }));
      const sea = kept('finale', 'lab1'), n = Object.keys(sea.map || {}).length; if (U.map && n > 9) L.figure(own('My map of the sea floor'), { height: () => 230, cap: 'Drawn from ' + n + ' echoes. Each one gave one depth: *d* = *vt*/2.', label: 'My map of the sea floor, 10 kilometers long and up to 3,003 meters deep, drawn from ' + n + ' echoes.', draw: (g, w, h) => U.map(g, w, h, sea.map, !!(sea.t || {}).wreck) });
    },

    /* The front page: two drops fall on dark water, one after the other, and their rings run through each other. */
    hero(host) {
      L.scene(host, {
        at: 3.4, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'Two glowing drops fall on dark water, one after the other. Each one sends out rings of waves. The rings run through each other and go on.',
        draw(g, w, h, t) { U.pond(g, w, h, t, Math.min(1.25, window.devicePixelRatio || 1, 760 / w)); }
      });
    },
    /* a picture without words, for the list of units */
    cover(g, w, h) { U.pond(g, w, h, 7.72, Math.min(2, 420 / w), 2.9, 2.2); }
  });
})();
