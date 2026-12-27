/* Stop 1. The gas laws: squeeze a gas in a cylinder, heat it in a locked one, and follow the line down to absolute zero. OpenStax 13.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u7, F = L.frac, NR = 1.01, DOTS = 146; /* 0.1215 mol of air: 3.0 L at 300 K and 101 kPa, so PV = 1.01 T in kPa and L. 7.3e22 molecules, 5e20 for each dot */
  const press = (V, T) => NR * T / V, SLOW = .2; /* 1 m/s is drawn as 0.2 pixels per second */

  /* where everything is, for both experiments with the cylinder */
  const place = (w, h) => { const sm = w < 600, r = sm ? 30 : U.clamp(h * .17, 42, 60), x = sm ? 34 : 2 * r + 66, y = Math.round(sm ? U.clamp(h * .36, 104, 134) : U.clamp(h * .16, 46, 62)), H = Math.round(U.clamp(h - y - (sm ? 92 : 106), 92, 230)), k = (w - x - (sm ? 26 : 34)) / 6.3; return { sm, r, x, y, h: H, k, end: x + 6.3 * k, gx: sm ? 50 : r + 18, gy: sm ? 44 : y + H / 2, out: w }; };
  /* the pressure gauge, 0 to 400 kPa, with its pipe to the cap. mark: a gold mark for a pressure to compare with */
  const gauge = (g, q, P, max, mark) => {
    const { sm, r, gx, gy } = q, pipe = (p, c, w) => D.path(g, p, c, w), way = sm ? [[q.x - 8, q.y], [q.x - 8, gy + r + 6], [gx - r * .5, gy + r * .7]] : [[gx, gy], [q.x - 10, gy]]; pipe(way, '#3f4358', 8); pipe(way, '#aeb4ca', 4);
    D.dial(g, gx, gy, r, P / max, { ticks: 8 }); if (mark) { const a = Math.PI * (.8 + 1.4 * Math.min(1, mark / max)); D.line(g, gx + Math.cos(a) * (r - 3), gy + Math.sin(a) * (r - 3), gx + Math.cos(a) * (r - 12), gy + Math.sin(a) * (r - 12), D.c.gold, 3); }
    const s = L.fix(P, 0) + ' kPa'; if (sm) { D.text(g, s, gx + r + 14, gy - 7, { s: 19, b: 700, c: '#fff', f: D.HEAD }); D.text(g, 'pressure', gx + r + 14, gy + 13, { s: 13 }); } else { D.text(g, s, gx, gy + r + 18, { a: 'center', s: 18, b: 700, c: '#fff', f: D.HEAD }); D.text(g, 'pressure', gx, gy - r - 13, { a: 'center', s: 13 }); }
  };

  /* ---------- squeeze: the temperature stays, the volume changes ---------- */
  U.squeezeBook = {
    title: 'Air at 300 K', cols: [['Volume (L)', r => L.fix(r.V, 1)], ['Pressure (kPa)', r => String(r.P)], ['Pressure \u00d7 volume', r => String(Math.round(r.P * r.V))]], x: r => r.V, y: r => r.P, max: 8, same: (a, b) => a.V === b.V,
    axes: p => ({ xr: [0, 6.5], yr: [0, 320], xt: [0, 2, 4, 6], yt: [0, 100, 200, 300], xl: 'volume (L)', yl: 'pressure (kPa)', curves: p.length > 3 ? [{ f: V => p.reduce((s, q) => s + q.P * q.V, 0) / p.length / V, from: .95, to: 6.4 }] : [] }),
    about: (f, p) => p.length < 2 ? '' : 'Pressure times volume is about <b>' + Math.round(p.reduce((s, q) => s + q.P * q.V, 0) / p.length) + ' kPa\u00b7L</b> each time.'
  };
  L.sims.squeeze = lab => {
    const gas = new U.Gas(DOTS, 29, 300, 'squeeze'), book = L.notebook(lab, U.squeezeBook); let V = 3, t = 0, geo = null, moved = false, busy = 3;
    const record = () => { const v = lab.v.V; book.add({ V: v, P: Math.round(press(v, 300)) }); lab.note('Recorded: ' + L.fix(v, 1) + ' L and ' + L.fix(press(v, 300), 0) + ' kPa.', 'ok'); if (book.pts().length >= 4 && !lab.memo.t.law) { moved = false; lab.hit('law'); } };
    return {
      controls: [{ k: 'V', name: 'Volume', min: 1, max: 6, step: .1, jump: .1, def: 3, unit: 'L', dec: 1 }, { k: 'rec', type: 'button', name: 'Record this point', main: true, press: record }],
      change() { moved = true; busy = 3; },
      meters: [{ name: 'Volume', val: () => L.fix(lab.v.V, 1) + '\u00a0L' }, { name: 'Pressure', val: () => L.fix(press(lab.v.V, 300), 0) + '\u00a0kPa' }, { name: 'Temperature', val: () => '27\u00a0\u00b0C' }],
      tasks: [
        { id: 'half', ask: 'Push the piston in until the air has only half the room.', hint: 'It starts at 3.0 L.', when: () => lab.v.V === 1.5, say: 'The pressure doubles, from 101 to 202 kPa. In half the room, every piece of the wall is hit twice as often.' },
        { id: 'law', ask: 'Record four different volumes. Then look at the last column of your table.', count: () => Math.min(4, book.pts().length) + ' of 4', say: 'Pressure times volume is always about 303. When one of them doubles, the other is cut in half.' },
        { id: 'aim', ask: 'Where must the piston stand so that the gauge reads 121 kPa? Work it out first, then set it.', hint: 'Pressure times volume is always about 303. So divide 303 by 121.', when: () => lab.memo.t.law && moved && lab.v.V === 2.5, hold: .9, say: 'At 2.5 L, because 121 times 2.5 is about 303. You did not have to try it out.' }],
      height: w => w < 600 ? 330 : 370, extra: side => book.extra(side), where: place,
      describe: () => 'A glass cylinder with air lies in a water bath of 27 degrees Celsius. The piston stands at ' + L.fix(lab.v.V, 1) + ' liters. The gauge reads ' + L.fix(press(lab.v.V, 300), 0) + ' kilopascals. The molecules fly about and hit the walls.',
      tick(dt) { t += dt; busy -= dt; V += (lab.v.V - V) * (1 - Math.exp(-dt / .06)); if (geo) gas.step(dt, V * geo.k, geo.h, { px: SLOW, r: geo.sm ? 2.7 : 3.2 }); return !L.calm() || busy > 0; },
      grab: (x, y, w, h, reach) => { const q = place(w, h), at = q.x + V * q.k; return Math.abs(x - at - 9) < 12 + reach && y > q.y - 12 && y < q.y + q.h + 12 ? { off: x - at } : null; },
      drag: (q, x, y, w, h) => { const p = place(w, h), v = +U.clamp((x - q.off - p.x) / p.k, 1, 6).toFixed(1); if (v !== lab.v.V) lab.set('V', v, true); },
      draw(g, w, h) {
        const q = geo = place(w, h), { sm, x, y, k } = q, H = q.h, o = { px: SLOW, r: sm ? 2.7 : 3.2 }, x0 = x - (sm ? 26 : 34), x1 = w - 6, top = y - 17, bot = Math.min(h - 10, y + H + (sm ? 54 : 64)), wave = i => L.calm() ? 0 : Math.sin(i * .55 + t * 1.6) * 1.2; q.at = x + V * k;
        /* the water bath: behind the cylinder, and a thin veil in front of it */
        const water = a => { g.beginPath(); g.moveTo(x0, bot); for (let i = 0; i <= 40; i++) g.lineTo(x0 + (x1 - x0) * i / 40, top + wave(i)); g.lineTo(x1, bot); g.closePath(); g.fillStyle = D.fade(g, 0, top, 0, bot, ['rgba(64,164,232,' + a + ')', 'rgba(20,72,130,' + a * .8 + ')']); g.fill(); };
        water(.4); U.tube(g, q); gas.draw(g, x, y, V * k, H, o); gas.glow(g, x, y, V * k, H, { r: sm ? 10 : 14 }); U.tubeFront(g, q, { out: w }); water(.1);
        g.beginPath(); for (let i = 0; i <= 40; i++) g[i ? 'lineTo' : 'moveTo'](x0 + (x1 - x0) * i / 40, top + wave(i)); g.strokeStyle = 'rgba(170,222,255,.55)'; g.lineWidth = 1.4; g.stroke(); D.path(g, [[x0, top - 12], [x0, bot], [x1, bot], [x1, top - 12]], 'rgba(205,216,245,.7)', 2.4);
        U.liters(g, q, k, 6, { sm, c: '#dfe6f7' }); D.text(g, sm ? 'water, 27 \u00b0C' : 'water at 27 \u00b0C keeps the temperature the same', x1 - 10, bot - 12, { a: 'right', s: 13, c: '#bfe0f7' }); D.handle(g, q.at + 9, y + H / 2, 'x'); gauge(g, q, press(V, 300), 400);
      }
    };
  };

  /* ---------- heat: a locked piston, and then a loose one ---------- */
  U.heatBook = {
    title: 'Locked at 3.0 L', fit: 'line', cols: [['Temperature (\u00b0C)', r => L.fix(r.C, 0)], ['Pressure (kPa)', r => String(r.P)]], x: r => r.C, y: r => r.P, max: 8, same: (a, b) => a.C === b.C,
    zero: p => { const f = L.line(p.map(r => [r.C, r.P])); return f && f.m > 0 ? -f.b / f.m : null; },
    /* the steep little stroke is the mark where the line meets zero pressure */
    axes: p => { const z = U.heatBook.zero(p), ok = z != null && z > -300 && z < 300; return { xr: [-300, 360], yr: [0, 220], xt: [-300, -200, -100, 0, 100, 200, 300], yt: [0, 50, 100, 150, 200], fx: v => innerWidth < 350 && v % 200 ? '' : L.fix(v, 0), xl: 'temperature (\u00b0C)', yl: 'pressure (kPa)', curves: ok ? [{ f: x => 340 * (x - z + .05), from: z - .05, to: z + .05, c: D.c.rose }] : [] }; },
    about: (f, p) => { const z = U.heatBook.zero(p); return z == null ? 'Two points make a line.' : 'Your line meets zero pressure at <b>' + L.fix(z, 0) + ' \u00b0C</b>.'; }
  };
  L.sims.heat = lab => {
    const gas = new U.Gas(DOTS, 29, 293, 'heat'), B = U.heatBook, book = L.notebook(lab, B); let T = 293, t = 0, geo = null, busy = 3; const lock = () => lab.v.p === 'lock', set = () => U.kelvin(lab.v.C), still = () => Math.abs(T - set()) < .4, vol = q => lock() ? 3 : NR * q / 101, P = q => lock() ? press(3, q) : 101; let V = 3;
    const spread = () => { const c = book.pts().map(r => r.C); return c.length ? Math.max(...c) - Math.min(...c) : 0; };
    const record = () => {
      if (!lock()) { lab.note('Under a loose piston the pressure is always 101 kPa, so there is nothing to plot. Lock the piston first.', 'no'); return; }
      T = set(); const c = lab.v.C; book.add({ C: c, P: Math.round(P(T)) }); lab.note('Recorded: ' + L.fix(c, 0) + ' \u00b0C and ' + L.fix(P(T), 0) + ' kPa.', 'ok'); if (book.pts().length < 4 || lab.memo.t.zero) return; if (spread() < 200) lab.note('Your points lie close together, so the line is not very sure yet. Add a much colder or a much hotter one.', 'no'); else lab.hit('zero');
    };
    return {
      controls: [
        { k: 'C', name: 'Temperature', min: -180, max: 350, step: 1, jump: 1, def: 20, show: v => L.fix(v, 0) + '\u00a0\u00b0C = ' + U.kelvin(v) + '\u00a0K' },
        { k: 'p', type: 'pick', name: 'Piston', def: 'lock', options: [['lock', 'Locked'], ['loose', 'Loose']] },
        { k: 'rec', type: 'button', name: 'Record this point', main: true, press: record }],
      change() { busy = 4; lab.note(''); },
      meters: [{ name: 'Temperature', val: () => U.kelvin(lab.v.C) + '\u00a0K' }, { name: 'Pressure', val: () => L.fix(P(T), 0) + '\u00a0kPa' }, { name: 'Volume', val: () => L.fix(V, 1) + '\u00a0L' }],
      tasks: [
        { id: 'seven', ask: 'This is your closed can of air. Warm it from 20 \u00b0C to 40 \u00b0C. Does the pressure double?', when: () => lock() && lab.v.C === 40 && still(), say: 'No, it rises by only about 7%, from 98.6 to 105.4 kPa. The gauge shows whole numbers. In kelvin the temperature went from 293 K to 313 K, and that is also about 7% more.' },
        { id: 'double', ask: 'Find the temperature at which the pressure really is twice as high: 197 kPa.', hint: 'Look at the kelvin number, not at the Celsius number. What is twice 293 K?', when: () => lock() && Math.round(P(T)) === 197 && still(), say: 'Twice the pressure needs twice the kelvin temperature. You started at 293 K, so it takes 586 K, and that is 313 \u00b0C.' },
        { id: 'zero', ask: 'Record four temperatures, from very cold to very hot. Follow your line to the left: where would the pressure be zero?', count: () => Math.min(4, book.pts().length) + ' of 4', hint: 'The longer the stretch between your points, the better the line knows where to go.', say: () => 'Your line points to ' + L.fix(B.zero(book.pts()) || -273, 0) + ' \u00b0C. The accepted value is \u2212273 \u00b0C. There the push of the molecules would be gone, and nothing can be colder than that.' },
        { id: 'loose', ask: 'Loosen the piston. At 27 \u00b0C the gas fills 3.0 L. At what temperature does it fill 6.0 L?', hint: 'What is 27 \u00b0C in kelvin? Then remember what doubled the pressure.', when: () => !lock() && L.fix(V, 1) === '6.0' && still(), say: 'Twice the volume needs twice the kelvin temperature. 27 \u00b0C is 300 K, so it takes 600 K, and that is 327 \u00b0C. The pressure stays at 101 kPa, the same as outside.' }],
      height: w => w < 600 ? 330 : 370, extra: side => book.extra(side),
      describe: () => 'A glass cylinder with air lies on a plate that can heat and cool. The plate is at ' + L.fix(lab.v.C, 0) + ' degrees Celsius, or ' + U.kelvin(lab.v.C) + ' kelvin. The piston is ' + (lock() ? 'locked at 3.0 liters' : 'loose, and the gas fills ' + L.fix(vol(set()), 1) + ' liters') + '. The gauge reads ' + L.fix(P(set()), 0) + ' kilopascals.',
      tick(dt) { t += dt; busy -= dt; T += (set() - T) * (1 - Math.exp(-dt / .2)); if (Math.abs(set() - T) < .4) T = set(); V += (vol(T) - V) * (1 - Math.exp(-dt / .1)); if (Math.abs(vol(T) - V) < .002) V = vol(T); gas.heat(T); if (geo) gas.step(dt, V * geo.k, geo.h, { px: SLOW, r: geo.sm ? 2.7 : 3.2 }); return !L.calm() || busy > 0; },
      draw(g, w, h) {
        const q = geo = place(w, h), { sm, x, y, k } = q, H = q.h, o = { px: SLOW, r: sm ? 2.7 : 3.2 }, py = y + H + (sm ? 32 : 34), u = (T - 293) / (T > 293 ? 330 : 200), hot = Math.max(0, u), cold = Math.max(0, -u), x1 = q.end + 2, mid = (x + x1) / 2; q.at = x + V * k;
        /* the plate, glowing or freezing, and its light on the glass */
        const light = (rgb, a) => { const W = (x1 - x) / 2 + 46, R = H * .95 + 20; g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.rect(0, 0, w, py); g.clip(); g.translate(mid, py); g.scale(W / R, 1); const f = g.createRadialGradient(0, 0, 0, 0, 0, R); [[0, 1], [.35, .8], [.7, .3], [1, 0]].forEach(([k, u]) => f.addColorStop(k, 'rgba(' + rgb + ',' + a * u + ')')); g.fillStyle = f; g.fillRect(-R, -R, 2 * R, R); g.restore(); };
        if (hot > .02) light('255,104,36', .5 * hot); if (cold > .02) light('96,180,255', .4 * cold);
        const c = hot > 0 ? D.mixed('#565b72', '#ff6a2c', hot) : D.mixed('#565b72', '#8fd4ff', cold); D.box(g, x - 8, py, x1 - x + 10, 11, 3, D.fade(g, 0, py, 0, py + 11, [hot > .3 ? '#ffd2a8' : cold > .3 ? '#eefaff' : '#8b90a8', c, '#262837'])); D.box(g, x + 8, py + 11, x1 - x - 24, 5, 2, '#262837');
        if (cold > .05) { const r = L.rng(3); for (let i = 0; i < (sm ? 40 : 90); i++) { const X = x + r() * (x1 - x), s = r(); if (s < cold * 1.2) D.dot(g, X, py + 1 - r() * 3, .8 + r() * 1.3, 'rgba(240,250,255,.9)'); } }
        U.tube(g, q); gas.draw(g, x, y, V * k, H, o); gas.glow(g, x, y, V * k, H, { r: sm ? 10 : 14 }); U.tubeFront(g, q, { out: w }); U.liters(g, q, k, 6, { sm, c: '#c9cee0' });
        /* the lock is a steel pin through the glass; without it the air outside pushes the piston in */
        if (lock()) { const X = q.at + 25; D.box(g, X - 3.5, y - 15, 7, H + 26, 2, D.fade(g, X - 4, 0, X + 4, 0, ['#8a6a1e', '#ffe08a', '#8a6a1e'])); D.box(g, X - 9, y - 23, 18, 10, 3, D.fade(g, 0, y - 23, 0, y - 13, ['#ffe9ad', '#b98a22'])); D.text(g, 'locked', X + 16, y - 17, { s: 13, c: D.c.gold, halo: '#000' }); }
        else { const X = q.at + 22, free = w - X > 280; [.22, .78].forEach(s => D.arrow(g, X + 34, y + H * s, X + 3, y + H * s, D.c.force, 3)); D.text(g, sm ? 'air outside: 101 kPa' : 'the air outside pushes with 101 kPa', free && !sm ? X + 42 : w - 12, free && !sm ? y + H * .22 : y - 16, { s: 13, c: D.c.force, a: free && !sm ? 'left' : 'right', halo: '#000' }); }
        D.lcd(g, mid, py + (sm ? 30 : 34), L.fix(T - 273, 0) + ' \u00b0C  =  ' + L.fix(T, 0) + ' K', { s: sm ? 14 : 16, w: sm ? 158 : 184, c: hot > .05 ? '#ffc79a' : cold > .05 ? '#a9e2ff' : '#8ff5c8' }); gauge(g, q, P(T), 240, lock() ? press(3, 293) : null);
      }
    };
  };

  /* a closed can is cooled: one right line and two that students often expect */
  const lines = L.pic(210, (g, w, h) => {
    const a = D.axes(g, { x: 44, y: 32, w: w - 44 - 14, h: h - 32 - 44, xr: [-300, 70], yr: [0, 120], xt: [-300, -200, -100, 0], yt: [0, 50, 100], fx: v => L.fix(v, 0), xl: 'temperature (\u00b0C)', yl: 'pressure (kPa)', yo: 36, s: 12.5 }), line = (x, y, c, t, X, Y) => { D.line(g, a.X(20), a.Y(99), a.X(x), a.Y(y), c, 2.8); D.text(g, t, a.X(X), a.Y(Y), { a: 'center', s: 17, b: 700, f: D.HEAD, c, halo: '#000' }); };
    line(-300, 99, D.c.mint, 'C', -150, 110); line(-273, 0, D.c.beam, 'B', -150, 59); line(0, 0, D.c.gold, 'A', 26, 40); D.dot(g, a.X(20), a.Y(99), 5, '#fff'); D.text(g, 'start', a.X(20) + 9, a.Y(99) - 1, { s: 13, c: '#fff', halo: '#000' });
  }, 'A graph of pressure against temperature. Three lines start at 20 degrees Celsius and 99 kilopascals. Line A falls steeply and reaches zero at 0 degrees. Line B falls evenly and reaches zero at minus 273 degrees. Line C stays flat.');

  /* three lines that all point to the same temperature */
  const fan = host => L.figure(host, {
    dark: true, height: w => w < 520 ? 230 : 250, label: 'Graph of pressure against temperature for three locked gases: a lot of air, a little helium, and some nitrogen. The three lines have different slopes, but all of them meet zero pressure at minus 273 degrees Celsius.', cap: 'Three different gases in locked cylinders. Each has its own line, but all three point to the same temperature.',
    draw(g, w, h) {
      const sm = w < 520, a = D.axes(g, { x: 46, y: 34, w: w - 46 - (sm ? 74 : 110), h: h - 34 - 44, xr: [-300, 320], yr: [0, 300], xt: sm ? [-273, 0, 300] : [-273, -100, 0, 100, 200, 300], yt: [0, 100, 200, 300], fx: v => L.fix(v, 0), xl: 'temperature (\u00b0C)', yl: 'pressure (kPa)', yo: 38, s: 12.5 });
      [[.5, D.c.beam, 'a lot of air'], [.31, D.c.gold, 'nitrogen'], [.14, D.c.mint, 'a little helium']].forEach(([m, c, s]) => { const Y = C => a.Y(m * (C + 273)); D.line(g, a.X(-273), a.Y(0), a.X(-120), Y(-120), c, 1.8, [4, 5]); D.line(g, a.X(-120), Y(-120), a.X(300), Y(300), c, 2.8); D.text(g, s, a.X(300) + 7, Y(300), { s: 13, c, max: sm ? 68 : 104 }); });
      D.glow(g, a.X(-273), a.Y(0), 26, [255, 122, 128], .8); D.dot(g, a.X(-273), a.Y(0), 5, '#fff'); D.line(g, a.X(-273), a.Y(0) - 8, a.X(-273), a.Y(0) - 56, 'rgba(255,255,255,.55)', 1.3); D.text(g, 'absolute zero', a.X(-273) + 7, a.Y(0) - 56, { s: 13, b: 600, c: '#fff', halo: '#000' });
    }
  });

  L.stop({
    id: 'gas', n: 1, title: 'Squeeze it, heat it', why: 'What makes the pressure of a gas go up? And where does the cold end?', secs: ['13.3'], min: 25,
    gist: 'The pressure of a gas comes from countless molecules that hit the walls. For a closed amount of gas, pressure times volume divided by the kelvin temperature always stays the same.',
    blocks: [
      { t: 'recall', from: 'From unit 6', q: { ask: 'It is a warm day, 27 \u00b0C. How much is that in kelvin?', ans: 300, abs: .6, unit: 'K', traps: [[-246, 'You subtracted. The kelvin scale starts lower, so its numbers are bigger.'], [80.6, 'That is the temperature in degrees Fahrenheit.'], [27, 'The two scales start at different places. Only a change of temperature has the same number in both.']], hint: 'Ice melts at 0 \u00b0C, and that is 273 K. How far above it is 27 \u00b0C?', steps: ['*T* = 27 + 273 = 300 K'] } },

      { t: 'guess', ask: 'A closed can of air stands at 20 \u00b0C. You warm it to 40 \u00b0C. What happens to the pressure inside?', a: 1, options: [
        { t: 'It doubles', say: 'Most people expect that, because 40 is twice 20. But 0 \u00b0C is only the temperature of melting ice, and not the end of all warmth. Counted from the real zero, the can went from 293 K to 313 K. That is about 7% more, and so is the pressure.' },
        { t: 'It rises by about 7%', say: 'Yes. Counted from the real zero, the can went from 293 K to 313 K. That is about 7% more, and so is the pressure.' },
        { t: 'It stays the same', say: 'It does rise, because in hotter air the molecules are faster and hit harder. But the rise is small, only about 7%.' }] },

      { t: 'lab', sim: 'squeeze', title: 'Squeeze it', intro: 'Air is locked in a glass cylinder, and a water bath keeps it at 27 \u00b0C. Drag the piston and watch the gauge. Each dot stands for 500 billion billion molecules. It is drawn much too big and much too slow.' },

      { t: 'lab', sim: 'heat', title: 'Heat it', intro: 'The same cylinder now lies on a plate that can heat and cool. The piston is locked, like the lid of a can. Blue molecules are slow, red ones are fast.' },

      { t: 'text', title: 'Counting from the real zero', verdict: true, body: [
        '<p>A gas pushes because its molecules hit the walls, again and again. Two things make the push stronger:</p><ul><li><b>More hits.</b> In half the room, every piece of the wall is hit twice as often.</li><li><b>Harder hits.</b> In a hotter gas the molecules are faster. They hit harder, and they are back at the wall sooner.</li></ul><p>The molecules do not grow when they get hot. They only get faster.</p>',
        '<div class="eq">*PV* = *NkT* <small>The <b>ideal gas law</b>. *P* is the pressure in Pa, *V* the volume in m^{3}, *N* the number of molecules, *T* the temperature in kelvin, and *k* = 1.38 \u00d7 10^{\u221223} J/K.</small></div>',
        '<p>In a closed container *N* stays the same. Then you can compare before and after:</p><div class="eq">' + F('*P*_{1}*V*_{1}', '*T*_{1}') + ' = ' + F('*P*_{2}*V*_{2}', '*T*_{2}') + ' <small>What does not change drops out. The temperatures must be in kelvin.</small></div>',
        (host, c) => { const z = U.heatBook.zero((((c.st.b.lab2 || {}).lab || {}).pts) || []); host.append(L.el('div', { class: 'prose', html: L.mk('<p>' + (z == null ? 'The line for a locked gas points to \u2212273 \u00b0C.' : 'Your line pointed to <b>' + L.fix(z, 0) + ' \u00b0C</b>. The accepted value is \u2212273 \u00b0C.') + ' This is <b>absolute zero</b>, the zero of the kelvin scale. Every real gas turns liquid before it gets there, but the lines of all gases point to the same place.</p>') })); },
        fan,
        '<p>Use the <b>absolute pressure</b> in this law, as the gauge in the experiment shows it. A tire gauge shows only what is above the 101 kPa of the air outside.</p>'] },

      { t: 'sort', title: 'Double, half, or the same?', ask: 'What happens to the pressure? You don\u2019t need to calculate anything.', cats: ['Doubles', 'Is cut in half', 'Stays the same'], miss: 'Not that one. Take the changes one at a time. How often do the molecules hit now, and how hard?', items: [
        ['You push a piston in until the gas has half the room. Its temperature stays the same.', 0, 'Every piece of the wall is hit twice as often.'],
        ['You let half of the molecules out of a gas bottle. The bottle stays at room temperature.', 1, 'Half as many molecules make half as many hits.'],
        ['A gas under a loose piston is heated from 300 K to 600 K.', 2, 'The piston moves out until both sides push equally again. The volume doubles instead.'],
        ['A closed can is cooled from 400 K to 200 K.', 1, 'Half the kelvin temperature, half the pressure.'],
        ['You squeeze a gas to half its volume and also cool it from 600 K to 300 K.', 2, 'The first change doubles the pressure, the second one cuts it in half again.']] },

      { t: 'example', title: 'A gas bottle in the sun', ask: 'A steel bottle of argon for welding has an absolute pressure of 15.0 MPa at 20 \u00b0C. It stands in the sun and warms up to 50 \u00b0C. What is the pressure now?', steps: [
        ['What stays the same? The bottle keeps its volume, and no gas gets out. So *V* and *N* drop out.', F('*P*_{1}', '*T*_{1}') + ' = ' + F('*P*_{2}', '*T*_{2}')],
        ['Change both temperatures to kelvin.', '*T*_{1} = 20 + 273 = 293 K<br>*T*_{2} = 50 + 273 = 323 K'],
        ['Solve for the new pressure.', '*P*_{2} = *P*_{1} \u00d7 ' + F('*T*_{2}', '*T*_{1}') + ' = 15.0 MPa \u00d7 ' + F('323 K', '293 K') + ' = 16.5 MPa'],
        ['The pressure goes up by 10%. In a real bottle it goes up even a little more, because at such a high pressure a gas does not follow this law exactly. So keep gas bottles out of the sun, and never heat a closed can or bottle. It can burst.', '']] },

      { t: 'faded', ask: 'A weather balloon holds 3.00 m^{3} of helium on the ground, at 27 \u00b0C and 101 kPa. It rises until the air around it has only 20.2 kPa and \u221253 \u00b0C. The helium takes on the same pressure and temperature.', lines: [
        { line: 'Temperature on the ground, in kelvin:', ans: 300, abs: .6, unit: 'K', hint: 'Add 273.', steps: ['27 + 273 = 300 K'] },
        { line: 'Temperature up there, in kelvin:', ans: 220, abs: .6, unit: 'K', traps: [[326, 'It is below zero. Add 273 to \u221253, not to 53.'], [-326, 'Add 273. The kelvin temperature is never negative.']], hint: '\u221253 plus 273.', steps: ['\u221253 + 273 = 220 K'] },
        { line: 'Volume of the balloon up there:', ans: 3 * 5 * 220 / 300, unit: 'm^{3}', traps: [[15, 'That is right for the pressure alone. The helium also gets colder.'], [3 * 5 * 300 / 220, 'You turned the temperatures around. Colder gas needs less room.'], [3 / 5 * 220 / 300, 'You turned the pressures around. Less pressure from outside lets the balloon grow.'], [3 * 5 * -53 / 27, 'You used degrees Celsius. A volume cannot be negative.'], [2.2, 'That is right for the temperature alone. The pressure also changes.']], hint: '*V*_{2} = *V*_{1} \u00d7 (*P*_{1}/*P*_{2}) \u00d7 (*T*_{2}/*T*_{1})', steps: ['The pressure falls to one fifth: 101 / 20.2 = 5.00 times the volume.', 'The temperature falls: 220 / 300 = 0.733 times the volume.', '*V*_{2} = 3.00 \u00d7 5.00 \u00d7 0.733 = 11.0 m^{3}'], say: 'Right. A weather balloon is filled only partly on the ground, so that it has room to grow.' }] },

      { t: 'practice', make: U.clear((r, k) => {
        if (k % 3 === 0) { const q = r.step(0, 2, 1); let a, b; do { a = r.pick([20, 24, 30, 36, 40, 45, 50, 60]); b = r.pick([8, 10, 12, 15, 16, 18, 24]); } while (a / b < 1.3 || a / b > 3.2);
          if (q === 0) return { ask: 'A syringe holds ' + a + ' mL of air at 101 kPa. You close the end with your thumb and slowly push the air down to ' + b + ' mL. Its temperature stays the same. What is the pressure now?', ans: 101 * a / b, unit: 'kPa', traps: [[101 * b / a, 'You turned the volumes around. Less room means more pressure.'], [101 * (a - b) / b, 'You used the volume that is gone. Use the first volume and the second one.']], hint: 'Pressure times volume stays the same: *P*_{1}*V*_{1} = *P*_{2}*V*_{2}.', steps: ['*P*_{2} = *P*_{1}*V*_{1} / *V*_{2}', '*P*_{2} = 101 \u00d7 ' + a + ' / ' + b + ' = ' + L.num(101 * a / b) + ' kPa'] };
          if (q === 1) { const p = r.pick([202, 253, 303, 354, 404, 505]), v = r.step(1.2, 6, .4); return { ask: 'A diver breathes out where the pressure is ' + p + ' kPa. One bubble has a volume of ' + L.fix(v, 1) + ' cm^{3}. How big is it at the surface, where the pressure is 101 kPa? Take the same temperature.', ans: v * p / 101, unit: 'cm^{3}', traps: [[v * 101 / p, 'You turned the pressures around. With less pressure outside, the bubble grows.']], hint: 'Pressure times volume stays the same: *P*_{1}*V*_{1} = *P*_{2}*V*_{2}.', steps: ['*V*_{2} = *P*_{1}*V*_{1} / *P*_{2}', '*V*_{2} = ' + p + ' \u00d7 ' + L.fix(v, 1) + ' / 101 = ' + L.num(v * p / 101) + ' cm^{3}'] }; }
          const A = r.step(60, 200, 10), T = r.pick([20, 25, 30, 40]); return { ask: 'A compressor pumps ' + A + ' L of outside air at 101 kPa into a tank of ' + T + ' L that had no air in it. When the air has cooled down to the outside temperature, what is the absolute pressure in the tank?', ans: 101 * A / T, unit: 'kPa', traps: [[101 * T / A, 'You turned the volumes around. The air is squeezed into less room.']], hint: 'Pressure times volume stays the same: *P*_{1}*V*_{1} = *P*_{2}*V*_{2}.', steps: ['*P*_{2} = *P*_{1}*V*_{1} / *V*_{2}', '*P*_{2} = 101 \u00d7 ' + A + ' / ' + T + ' = ' + L.num(101 * A / T) + ' kPa'] }; }
        if (k % 3 === 1) { const p = r.step(200, 800, 20), a = r.pick([10, 12, 15, 18, 20, 22, 25]), b = r.pick([40, 45, 50, 55, 60, 65, 70]), A = a + 273, B = b + 273; if (r() < .6) return { ask: 'A closed ' + r.pick(['steel bottle of nitrogen', 'tank of compressed air', 'bottle of oxygen', 'steel tank of helium']) + ' has an absolute pressure of ' + p + ' kPa at ' + a + ' \u00b0C. It stands in the sun and warms up to ' + b + ' \u00b0C. What is the absolute pressure then?', ans: p * B / A, unit: 'kPa', traps: [[p * b / a, 'You used degrees Celsius. Change both temperatures to kelvin first.'], [p * A / B, 'You turned the temperatures around. The gas gets hotter, so the pressure must go up.']], hint: 'The volume stays the same, so *P*_{1}/*T*_{1} = *P*_{2}/*T*_{2}. Use kelvin.', steps: ['*T*_{1} = ' + a + ' + 273 = ' + A + ' K and *T*_{2} = ' + b + ' + 273 = ' + B + ' K', '*P*_{2} = ' + p + ' \u00d7 ' + B + ' / ' + A + ' = ' + L.num(p * B / A) + ' kPa'] };
          const f = r.pick([1.1, 1.2, 1.25, 1.3, 1.4, 1.5]), C = A * f; return { ask: 'A closed tank of air has an absolute pressure of ' + p + ' kPa at ' + a + ' \u00b0C. At what temperature, in \u00b0C, does the pressure reach ' + U.put(p * f) + ' kPa?', ans: C - 273, abs: 1.2, unit: '\u00b0C', traps: [[C, 'That is in kelvin. The question asks for degrees Celsius.'], [a * f, 'You used degrees Celsius for the start. Change it to kelvin first, and change back at the end.']], hint: 'First *T*_{2} = *T*_{1} \u00d7 (*P*_{2}/*P*_{1}) in kelvin. Then subtract 273.', steps: ['*T*_{1} = ' + a + ' + 273 = ' + A + ' K', '*T*_{2} = ' + A + ' \u00d7 ' + U.put(p * f) + ' / ' + p + ' = ' + L.fix(C, 1) + ' K', L.fix(C, 1) + ' \u2212 273 = ' + L.fix(C - 273, 1) + ' \u00b0C'] }; }
        const v = r.step(1.5, 9, .5), a = r.pick([15, 18, 20, 22, 25]), [what, list] = r.pick([['Air in a cylinder with a loose piston fills ', [60, 80, 90, 120, 150, -20, -30, -40]], ['A balloon that stretches very easily holds ', [45, 50, 60, 70, -10, -15, -20]], ['A soft plastic bag of helium holds ', [45, 50, 60, -20, -40, -60]]]), b = r.pick(list), A = a + 273, B = b + 273, up = b > a; return { ask: what + L.fix(v, 1) + ' L at ' + a + ' \u00b0C. ' + (up ? 'It is heated to ' : 'It is cooled to ') + L.fix(b, 0) + ' \u00b0C, and the pressure stays the same. What is its volume then?', ans: v * B / A, unit: 'L', traps: [[v * b / a, 'You used degrees Celsius. Change both temperatures to kelvin first.'], [v * A / B, 'You turned the temperatures around. ' + (up ? 'Hotter gas needs more room.' : 'Colder gas needs less room.')]], hint: 'The pressure stays the same, so *V*_{1}/*T*_{1} = *V*_{2}/*T*_{2}. Use kelvin.', steps: ['*T*_{1} = ' + a + ' + 273 = ' + A + ' K and *T*_{2} = ' + L.fix(b, 0) + ' + 273 = ' + B + ' K', '*V*_{2} = ' + L.fix(v, 1) + ' \u00d7 ' + B + ' / ' + A + ' = ' + L.num(v * B / A) + ' L'] };
      }) },

      { t: 'check', qs: [
        { ask: 'You heat the air in a closed jar. What happens to its molecules?', a: 1, options: [['They get bigger.', 'A molecule keeps its size. What does a higher temperature change about the way it moves?'], ['They get faster.', 'Right. They hit harder and more often, so the pressure rises.'], ['More of them appear.', 'The jar is closed. Nothing gets in or out.']] },
        { ask: 'You close a syringe with your thumb and slowly push the air to half its volume. The temperature stays the same. Why does the pressure double?', a: 2, options: [['The molecules become twice as fast.', 'Their speed depends on the temperature, and that did not change.'], ['The molecules themselves are squeezed and push back.', 'There is plenty of empty space between them. Nobody squeezes the molecules themselves.'], ['Every piece of the wall is hit twice as often.', 'Right. The same molecules now have half the room.']] },
        { ask: 'You close a can at room temperature and then cool it more and more. Which line shows the pressure of the air in it?', a: 1, fixed: true, pic: lines, options: [['Line A', 'This line ends at 0 \u00b0C, as if the air in a freezer had no push left. At which temperature would the push really be gone?'], ['Line B', 'Right. The pressure falls evenly. If the air stayed a gas all the way, it would be zero at \u2212273 \u00b0C.'], ['Line C', 'The can is closed, so no molecule gets out. But in the cold the molecules get slower. What does that do to their hits?']] },
        { ask: 'A tire is flat, and the tire gauge reads zero. What is in the tire?', a: 0, options: [['Air with a pressure of about 101 kPa', 'Right. The gauge shows only what is above the pressure of the air outside.'], ['Nothing at all', 'A tire is not empty when it is flat. Air from outside gets in as well as out. What does the gauge compare with?'], ['Air that does not push', 'Its molecules hit the walls just as hard as those outside. What does the gauge compare with?']] }] },

      { t: 'book', secs: ['13.3'], look: ['What the book says a gas looks like up close, and why its molecules hardly attract each other.', 'The example with a bicycle tire that warms up. Do it on paper before you read the solution.'], q: { ask: 'A tire has an absolute pressure of 7.00 \u00d7 10^{5} Pa at 18.0 \u00b0C. What is the pressure at 35.0 \u00b0C, if its volume stays the same?', ans: 7e5 * 308 / 291, unit: 'Pa', sci: true, traps: [[7e5 * 35 / 18, 'You used degrees Celsius. Change both temperatures to kelvin first.'], [7e5 * 291 / 308, 'You turned the temperatures around. The tire gets warmer, so the pressure must go up.']], hint: 'The volume stays the same, so *P*_{2} = *P*_{1} \u00d7 *T*_{2}/*T*_{1}, in kelvin.', steps: ['*T*_{1} = 291 K and *T*_{2} = 308 K', '*P*_{2} = 7.00 \u00d7 10^{5} \u00d7 308 / 291 = 7.41 \u00d7 10^{5} Pa'] } },

      { t: 'tell', ask: 'A friend says: \u201cI warmed a closed jar from 20 \u00b0C to 40 \u00b0C, so the pressure in it must have doubled.\u201d What do you answer?', model: 'The pressure does go up, because the molecules get faster. They hit the walls harder and more often. But it does not double, because 0 \u00b0C is not the real zero. Counted from absolute zero, the jar went from 293 K to 313 K. That is only about 7% more, and so is the pressure.', points: ['Faster molecules hit the walls harder and more often.', 'The temperature must be counted in kelvin, from absolute zero.', 'From 293 K to 313 K is only about 7% more.'] }
    ]
  });
})();
