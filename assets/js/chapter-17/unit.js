/* Chapter 17: what the lesson is called, how its stops are grouped, the formula sheet and the picture on the front page. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, F = L.frac, TAU = D.TAU;

  /* what the stops of this lesson share. V: speed of sound in air at 20 degrees Celsius, TISSUE: in soft tissue, both in m/s */
  const U = L.c17 = { G: 9.80, V: 343, TISSUE: 1540 };
  const lim = U.lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* A coil spring from (x1, y1) to (x2, y2), lit from one side. r: half its width, n: turns, w: thickness of the wire. The back halves of the turns are drawn first and darker. */
  U.coil = (g, x1, y1, x2, y2, r, n, w, tint) => {
    const len = Math.hypot(x2 - x1, y2 - y1), end = Math.min(12, len * .09), p = (len - 2 * end) / n, H = Math.min(r * .3, p * .42), P = q => [end + p * q - H * Math.cos(q * TAU) + H, r * Math.sin(q * TAU)];
    g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1)); const half = (from, c, lw) => { for (let i = 0; i < n; i++) { const q = []; for (let j = 0; j <= 10; j++) q.push(P(i + from + j / 20)); D.path(g, q, c, lw); } };
    D.line(g, 0, 0, end, 0, '#aeb4ca', w); D.line(g, len - end, 0, len, 0, '#aeb4ca', w); half(.25, '#767d9a', w * .85); half(-.25, '#0b0d17', w + 1.6); half(-.25, D.fade(g, 0, -r, 0, r, tint || ['#7f86a2', '#f4f6ff', '#a4aac3', '#666b86']), w); g.restore();
  };

  /* A string that swings between two ends in n loops. The soft band shows how far it swings, the bright line where it is now. a: how far, in pixels, c: [r, g, b], now: from -1 to 1, w: thickness */
  U.string = (g, x1, y1, x2, y2, n, a, c, now, w) => {
    const N = 96, rgb = c.join(','), P = k => { const p = []; for (let i = 0; i <= N; i++) { const u = i / N; p.push([x1 + (x2 - x1) * u, y1 + (y2 - y1) * u - k * a * Math.sin(Math.PI * n * u)]); } return p; }, up = P(1), low = P(-1), line = P(now);
    g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); up.concat(low.slice().reverse()).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = 'rgba(' + rgb + ',.09)'; g.fill();
    [1, .96, .86, .7, .5, .26, 0, -.26, -.5, -.7, -.86, -.96, -1].forEach(k => D.path(g, P(k), 'rgba(' + rgb + ',.12)', 1)); D.path(g, line, 'rgba(' + rgb + ',.13)', w * 7); D.path(g, line, 'rgba(' + rgb + ',.4)', w * 2.8); D.path(g, line, 'rgba(255,255,255,.95)', w); g.restore();
  };

  /* A switch for sound, on the button with the name key. One or more tones at once. It starts only from a click, and softly: every tone needs half a second to reach its strength.
     play([[frequency, strength], ...]) is called in every step of the experiment. When the picture leaves the screen, its clock stops: then the sound goes off and stays off. */
  U.sound = (lab, key, n, type) => {
    const tones = Array.from({ length: n || 1 }, () => L.tone(type)); let on = false, last = 0, up = 0; const show = () => { const c = lab.ctl[key]; if (c) { c.b.textContent = on ? 'Sound off' : 'Sound on'; c.b.setAttribute('aria-pressed', on); } }, off = () => { on = false; tones.forEach(t => t.off()); show(); };
    return { get on() { return on; }, off, again() { if (on) { tones.forEach(t => t.off()); up = 0; } }, flip(list) { if (on) return off(); on = true; up = 0; last = Date.now() + 1200; tones.forEach((t, i) => t.on((list[i] || list[0])[0], 0)); show(); },
      play(list) { if (!on) return; const t = Date.now(); if (t - last > 900) return off(); up = Math.min(1, up + Math.max(0, Math.min(60, t - last)) / 500 + (t < last ? .03 : 0)); last = t; tones.forEach((q, i) => { const s = list[i] || [440, 0]; q.on(s[0], s[1] * up); }); } };
  };

  L.unit({
    id: 'chapter-17', c: 17, title: 'Resonance and Hearing',
    lead: 'Why does a small push at the right moment make a tower sway, and how does an ear tell a flute from a guitar? In six short stops you weigh an astronaut, calm a bouncing car, shake towers, tune strings and pipes, and test somebody\u2019s hearing. At the end you look inside a body with nothing but sound.',
    groups: [
      { title: 'Things that swing', ids: ['spring', 'damp', 'resonance'] },
      { title: 'Sound you can use', ids: ['strings', 'pipes', 'ear', 'finale'] }
    ],
    formulas: [
      { title: 'Springs', rows: [
        ['*F* = \u2212*kx*', 'Hooke\u2019s law: a spring pulls back in step with its stretch *x*. The minus sign says \u201cback\u201d.'],
        ['*k* = ' + F('*F*', '*x*'), 'Stiffness of a spring in N/m. Here the force has no sign, and *x* is in meters. So *x*\u00a0=\u00a0*F*/*k*.'],
        ['*T* = 2\u03c0\u221a(*m*/*k*)', 'Period: the time for one full swing, there and back, of a mass *m* on a spring.'],
        ['*m* = ' + F('*kT*^{2}', '4\u03c0^{2}'), 'The same law, solved for the mass. 4\u03c0^{2} is 39.5.'],
        ['*v*_{max} = ' + F('2\u03c0*X*', '*T*'), 'The top speed, in the middle of a swing that goes out to a distance *X*. It is the speed of the pin on the wheel.'],
        ['stored energy = \u00bd*kx*^{2}', 'Energy in a spring that is stretched or pressed together by *x*.']] },
      { title: 'Damping', rows: [
        ['energy after *n* swings = first energy \u00d7 *q*^{*n*}', '*q* is the part of the energy that each swing keeps, for example 0.900 for 90%.'],
        ['energy grows with height^{2}', 'Half the height means a quarter of the energy.']] },
      { title: 'Resonance', rows: [
        ['*f* = ' + F('1', '*T*'), 'Frequency *f* in hertz (Hz): the number of swings in one second. *T* is the period.'],
        ['pushes at *f* = natural frequency', 'Then the swing grows the most.'],
        ['*v* = *fd*', 'The speed at which bumps come with the frequency *f*, when they are a distance *d* apart.']] },
      { title: 'Strings', rows: [
        ['*v* = 2*Lf*', 'Speed of the wave on a string of length *L* that swings in one loop with the frequency *f*.'],
        ['*f* = ' + F('*v*', '2*L*'), 'The same law, solved for the frequency. In *n* loops it is *n* times as high.'],
        ['*v* = \u221a(*F*_{T}/*\u03bc*)', '*F*_{T} is the tension in newtons, *\u03bc* the mass of one meter in kilograms.'],
        ['*F*_{T} = *\u03bcv*^{2} and *\u03bc* = ' + F('*F*_{T}', '*v*^{2}'), 'The same law, solved for the tension and for the mass per meter.'],
        ['*f* = ' + F('1', '2*L*') + ' \u221a(*F*_{T}/*\u03bc*)', 'Both laws in one: the frequency of a string from its length, its tension and the mass of one meter.'],
        ['*f*_{B} = |*f*_{1} \u2212 *f*_{2}|', 'Beats per second, when two notes are almost the same.']] },
      { title: 'Pipes', rows: [
        ['*v* = *f\u03bb*', 'Speed of sound = frequency \u00d7 wavelength *\u03bb*. So *\u03bb*\u00a0=\u00a0*v*/*f* and *f*\u00a0=\u00a0*v*/*\u03bb*.'],
        ['open: *f* = *n* ' + F('*v*', '2*L*'), 'Pipe of length *L* with two open ends, *n*\u00a0=\u00a01, 2, 3 and so on. Half a wave fits in for the lowest note.'],
        ['closed: *f* = *n* ' + F('*v*', '4*L*'), 'Pipe with one closed end, only *n*\u00a0=\u00a01, 3, 5 and so on. A quarter of a wave fits in for the lowest note, *L*\u00a0=\u00a0*\u03bb*/4, so *v*\u00a0=\u00a04*Lf*.'],
        ['*L* = ' + F('*v*', '2*f*') + ' or *L* = ' + F('*v*', '4*f*'), 'The same laws, solved for the length: open, and closed at one end.']] },
      { title: 'Hearing', rows: [
        ['+10 dB = 10 times the intensity', 'And +20 dB = 100 times, +30 dB = 1,000 times. A gain or a loss in decibels is added or subtracted. But two machines with 80 dB each do not make 160 dB. Together they make 83 dB.'],
        ['0 dB to 20 dB', 'In a hearing test: normal. 0 dB is the softest tone that young, healthy ears hear on average at this frequency.'],
        ['2,000 Hz to 5,000 Hz', 'Here people hear best. The whole range is about 20 Hz to 20,000 Hz.']] },
      { title: 'Ultrasound', rows: [
        ['*d* = ' + F('*vt*', '2'), 'Depth from an echo that comes back after the time *t*. In soft tissue *v*\u00a0=\u00a01,540\u00a0m/s.'],
        ['*Z* = *\u03c1v*', 'Acoustic impedance: density times speed of sound.'],
        ['*a* = (' + F('*Z*_{2} \u2212 *Z*_{1}', '*Z*_{2} + *Z*_{1}') + ')^{2}', 'The part of the intensity that comes back at a border.'],
        ['reach \u2248 500 *\u03bb*', 'How deep ultrasound gets, as a rule of thumb. *\u03bb*\u00a0=\u00a0*v*/*f*.']] },
      { title: 'Constants', rows: [
        ['*g*', '9.80 m/s^{2} near the ground. The weight of a mass *m* is *mg*.'],
        ['343 m/s', 'Speed of sound in air at 20 \u00b0C.'],
        ['1,540 m/s', 'Speed of sound in soft tissue.']] }
    ],

    report(host, W) {
      const kept = (id, key) => (((W.stops[id] || {}).b || {})[key] || {}).lab || {};
      if (U.hangBook) { const m = kept('spring', 'lab1'); U.hangBook.open = !!(m.t || {}).hidden; L.notebookReport(host, U.hangBook, m.pts, 'My three springs'); }
      if (U.peakBook) L.notebookReport(host, U.peakBook, kept('resonance', 'lab2').pts, 'My resonance curve');
      if (U.tubeBook) { const m = kept('pipes', 'lab1'); U.tubeBook.open = !!(m.t || {}).speed; L.notebookReport(host, U.tubeBook, m.pts, 'My measurement of the speed of sound'); }
      const scan = kept('finale', 'lab1'), el = L.el, n = Object.keys(scan.map || {}).length; if (U.picture && n > 5 && (scan.t || {}).depth) { const top = el('div', { class: 'own keep' }, el('h3', { text: 'My look inside the model' })), d = 1540 * scan.time * 1e-6 / 2 * 100; host.append(top); L.figure(top, { height: w => Math.round(Math.min(w, 420) / 12 * 10), label: 'My ultrasound picture of the model, 12 centimeters wide and 10 centimeters deep.', cap: 'Built up line by line from echoes, 12 cm wide and 10 cm deep. The strong echo in the middle came back after ' + L.fix(scan.time, 1) + ' \u00b5s, so the bone lies ' + L.fix(d, 2) + ' cm deep.' + (scan.size ? ' The dark oval is ' + L.fix(scan.size, 1) + ' cm tall.' : ''), draw: (g, w) => U.picture(g, 0, 0, Math.min(w, 420) / 12, scan.map, d) }); }
    },

    /* The front page: strings in the dark. Each one swings in its own pattern: one loop, two loops, three loops and so on. The more loops, the faster. */
    hero(host) {
      L.scene(host, {
        at: 1.35, height: w => w < 480 ? 250 : Math.min(430, w * .62), label: 'Five glowing strings swing in slow motion in the dark. The lowest one swings in one wide loop, the next one in two loops, and so on up to five.',
        draw(g, w, h, t) { U.strings(g, w, h, t, 5); }
      });
    },
    cover(g, w, h) { const y = h * .52, a = h * .29, x1 = w * .06, x2 = w * .94; D.glow(g, w / 2, y, w * .55, [70, 120, 200], .22); U.string(g, x1, y, x2, y, 3, a, [120, 215, 255], .86, Math.max(1.6, h * .013)); [x1, x2].forEach(x => { D.glow(g, x, y, h * .14, [255, 210, 130], .7); D.dot(g, x, y, h * .024, '#ffe9bf'); }); }
  });

  /* strings for the front page, seen at a slight angle, so that they come closer together on the left */
  U.strings = (g, w, h, t, n) => {
    const C = [[255, 116, 105], [255, 178, 88], [120, 240, 170], [100, 214, 255], [172, 150, 255]], sm = w < 480; D.glow(g, w * .56, h * .5, w * .62, [48, 74, 150], .22);
    for (let i = n; i >= 1; i--) {
      const u = (i - 1) / (n - 1), y1 = h * (.75 - .5 * u), y2 = h * (.9 - .8 * u), x1 = w * (sm ? .05 : .07), x2 = w * (sm ? .96 : .95), a = h * (sm ? .092 : .1) * (1 - .1 * i), c = C[i - 1], now = Math.cos(TAU * .17 * i * t);
      U.string(g, x1, y1, x2, y2, i, a, c, now, sm ? 1.5 : 1.9); [[x1, y1, .8], [x2, y2, 1.15]].forEach(([x, y, k]) => { D.glow(g, x, y, 15 * k, c, .75); D.dot(g, x, y, 3.2 * k, '#fff'); });
    }
  };
})();
