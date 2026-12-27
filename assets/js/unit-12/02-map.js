/* Stop 2. The map of a magnetic field: field lines drawn with a compass, and the Earth as a magnet. OpenStax 22.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u12, TAU = D.TAU, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- experiment 1: a compass as a pencil ---------- lengths in cm, fields in mT, y points down. A magnet with J = 240 mT has about 120 mT at the middle of a pole. */
  const bar = (x, a, l) => ({ x, y: 0, a, l, h: 1.8, d: 1.8, J: 240 }), SETS = { one: [bar(0, 0, 6)], nn: [bar(-6.5, 0, 5), bar(6.5, Math.PI, 5)], ns: [bar(-6.5, 0, 5), bar(6.5, 0, 5)] }, STEP = .08, OFF = 1.5, EARTH = .05;
  const into = (m, x, y) => { const c = Math.cos(m.a), s = Math.sin(m.a); return [(x - m.x) * c + (y - m.y) * s, (y - m.y) * c - (x - m.x) * s]; };
  L.sims.compass = lab => {
    let S = 20, cx = 0, cy = 0, W = 0, H = 0, mags = SETS.one, lines = [], pen = null, rest = false, hold = null, film = null, near = { N: 0, S: 0 }, shown = null; const pin = { a: -2.2, w: 0 };
    const field = (x, y) => U.sum(mags.map(m => U.bar(m, x, y))), size = (x, y) => Math.hypot(...field(x, y)), inside = (x, y, r) => mags.find(m => { const [u, v] = into(m, x, y); return Math.abs(u) < m.l / 2 + r && Math.abs(v) < m.h / 2 + r; });
    /* the compass stays outside the magnets and inside the picture */
    const free = (x, y) => { const lx = W ? W / 2 / S - 25 / S : 12, ly = H ? H / 2 / S - 25 / S : 7; x = clamp(x, -Math.min(15, lx), Math.min(15, lx)); y = clamp(y, -Math.min(7.5, ly), Math.min(7.5, ly)); const m = inside(x, y, .55); if (!m) return [x, y]; const [u, v] = into(m, x, y), a = m.l / 2 + .55 - Math.abs(u), b = m.h / 2 + .55 - Math.abs(v); return a < b ? [m.x + Math.cos(m.a) * Math.sign(u || 1) * (m.l / 2 + .55), y] : [x, m.y + (Math.sign(y - m.y) || 1) * (m.h / 2 + .55)]; };
    const put = (x, y) => { [x, y] = free(x, y); lab.v.x = +x.toFixed(2); lab.v.y = +(-y).toFixed(2); lab.ctl.x.put(lab.v.x); lab.ctl.y.put(lab.v.y); };
    const out = (x, y) => Math.abs(x) > (W ? W / 2 / S : 13) || Math.abs(y) > (H ? H / 2 / S : 8), full = () => lines.filter(q => q.full).length;
    /* the pencil leaves the paper. A line that has reached a magnet is continued backward to where it comes from. */
    const finish = hit => {
      const q = pen; pen = null; if (!q || q.p.length * STEP < 1) return; let p = q.p, whole = false; const b = Math.hypot(p[0][0], p[0][1]);
      if (hit) { const back = U.trace(field, p[0][0], p[0][1], { step: STEP, dir: -q.dir, n: 1500, stop: (x, y) => inside(x, y, 0) || Math.hypot(x, y) > 45 + b }), e = back[back.length - 1]; whole = !!inside(e[0], e[1], .05); p = back.slice(1).reverse().concat(p); } if (q.dir < 0) p.reverse();
      if (whole && lines.some(o => { const m = p[p.length >> 1]; return o.full && o.p.some(r => Math.hypot(r[0] - m[0], r[1] - m[1]) < .3); })) { lab.note('You have drawn this line already. Start at another place.', 'no'); return; } lines.push({ p, full: whole, glow: 1 }); if (lines.length > 16) lines.shift(); if (hit) lab.note(whole ? '' : 'This line comes in from outside the picture, so it does not count. Start close to a red end.', whole ? '' : 'no'); lab.drawTasks();
    };
    /* the hand pulls the compass to (x, y). As long as it goes roughly along the needle, the compass runs on the field line like on a rail. */
    const pull = (x, y) => {
      if (rest) { if (inside(x, y, 1.2)) return; rest = false; } if (!pen) pen = { p: [[x, y]], dir: 0, x, y };
      if (!pen.dir) { const dx = x - pen.x, dy = y - pen.y, n = Math.hypot(dx, dy); if (n < .3) { put(x, y); return; } const b = field(pen.x, pen.y), c = (dx * b[0] + dy * b[1]) / (n * Math.hypot(...b)); if (Math.abs(c) < .55 || inside(pen.x, pen.y, 0)) { pen = { p: [[x, y]], dir: 0, x, y }; put(x, y); return; } pen.dir = Math.sign(c); }
      if (run(q => (x - q.x) * q.t[0] + (y - q.y) * q.t[1] > STEP)) return;
      /* close to the magnet the last bit is drawn by itself */
      if (pen.p.length * STEP > 2 && inside(pen.x, pen.y, .8)) { const e = U.trace(field, pen.x, pen.y, { step: STEP, dir: pen.dir, n: 14, stop: (x, y) => inside(x, y, 0) }).pop(); if (inside(e[0], e[1], .01)) { run(() => true); return; } }
      if (Math.hypot(x - pen.x, y - pen.y) > OFF) { finish(); put(x, y); } else put(pen.x, pen.y);
    };
    /* moves the pencil on along the line while go(...) allows it. Gives true when the line has come to an end. */
    const run = go => { for (let i = 0; i < 900; i++) { const q = pen, u = (x, y) => { const b = field(x, y), k = q.dir / (Math.hypot(...b) || 1); return [b[0] * k, b[1] * k]; }; q.t = u(q.x, q.y); if (!go(q)) return false; const m = u(q.x + q.t[0] * STEP / 2, q.y + q.t[1] * STEP / 2); q.x += m[0] * STEP; q.y += m[1] * STEP; q.p.push([q.x, q.y]); if (inside(q.x, q.y, 0)) { put(q.x, q.y); rest = true; finish(true); return true; } if (out(q.x, q.y)) { put(q.x, q.y); rest = false; finish(); lab.note('This line leaves the picture. It makes a big turn outside and comes back at the south pole. Lines that start right above or below the red end are shorter.'); return true; } } return false; };
    const clear = () => { lines = []; pen = null; rest = false; lab.note(''); lab.drawTasks(); };
    return {
      controls: [
        { k: 'set', type: 'pick', name: 'On the board', def: 'one', options: [['one', 'One magnet'], ['nn', 'N to N'], ['ns', 'N to S']] },
        { k: 'x', name: 'Compass, left and right', min: -15, max: 15, step: .1, jump: .5, def: 7.4, show: v => L.fix(v, 1) + '\u00a0cm' },
        { k: 'y', name: 'Compass, up and down', min: -7.5, max: 7.5, step: .1, jump: .5, def: -4.4, show: v => L.fix(v, 1) + '\u00a0cm' },
        { k: 'go', type: 'button', name: 'One step along', press() { const x = lab.v.x, y = -lab.v.y; if (rest) { lab.note('This line is finished. Put the compass at another place, then go on.', 'no'); return; } if (!pen) { pen = { p: [[x, y]], dir: 1, x, y }; lab.note(''); } pen.dir = pen.dir || 1; let n = 0; if (!run(() => n++ < 1.5 / STEP)) put(pen.x, pen.y); } },
        { k: 'clear', type: 'button', name: 'Clear the lines', press: clear },
        { k: 'iron', type: 'check', name: 'Iron filings', def: false }],
      change(k) { if (k === 'set') { mags = SETS[lab.v.set]; film = null; clear(); put(lab.v.x, -lab.v.y); near = { N: 0, S: 0 }; } if (k === 'x' || k === 'y') { rest = false; finish(); put(lab.v.x, -lab.v.y); } if (k === 'iron') film = null; },
      meters: [{ name: 'Field here', val: () => L.num(size(lab.v.x, -lab.v.y), 2) + '\u00a0mT' }, { name: 'Times Earth\u2019s field', val: () => { const v = +(size(lab.v.x, -lab.v.y) / EARTH).toPrecision(2); return (v < 10 ? L.fix(v, 1) : U.th(v)) + '\u00a0\u00d7'; } }],
      tasks: [
        { id: 'ends', ask: 'Hold the compass at the red end of the magnet, then at the blue end. Where does its red tip point?', count: () => (near.N > .3) + (near.S > .3) + ' of 2 ends', when: () => near.N > .3 && near.S > .3, hold: .1, say: 'Away from the north pole, and toward the south pole.' },
        { id: 'line', ask: 'Put the compass right above the red end. Then drag it always where its red tip points. Where do you arrive?', when: () => lab.v.set === 'one' && full() > 0, hold: .1, say: 'At the south pole. The line you have drawn is called a field line.', hint: 'Go slowly and watch the red tip. When it turns, turn with it.' },
        { id: 'three', ask: 'Draw two more lines from other places. Can you make two of them cross?', count: () => Math.min(3, full()) + ' of 3 lines', when: () => lab.v.set === 'one' && full() > 2, hold: .1, say: 'They never cross. At every place the needle can point only one way.', hint: 'Start below the red end, or a little farther to the left or to the right. Every line has to reach the magnet again.' },
        { id: 'strong', ask: 'Where is the field strongest? Find a place with more than 40 mT.', when: () => size(lab.v.x, -lab.v.y) > 40, hold: .5, say: 'Right at a pole. That is also where the lines are closest together.', hint: 'Switch on the iron filings. Where are they brightest?' },
        { id: 'zero', ask: 'Choose \u201cN to N\u201d. Now two north poles face each other. Somewhere between the two magnets there is almost no field. Find the place.', when: () => lab.v.set === 'nn' && Math.hypot(lab.v.x, lab.v.y) < 1.6 && size(lab.v.x, -lab.v.y) < 1, hold: .6, say: 'Halfway between them. There the two fields are equally strong and point in opposite directions, so they cancel.', hint: 'You are there when the reading is below 1 mT. Near this place the needle swings slowly, because hardly anything holds it.' }],
      height: w => w < 600 ? 330 : 400,
      describe: () => { const b = field(lab.v.x, -lab.v.y), a = Math.round(Math.atan2(-b[1], b[0]) * 180 / Math.PI); return 'A dark board with ' + (lab.v.set === 'one' ? 'a bar magnet in the middle, its red north end on the right.' : 'two bar magnets in a row. The north end of the left one faces the ' + (lab.v.set === 'nn' ? 'north' : 'south') + ' end of the right one.') + ' A compass stands ' + L.fix(Math.abs(lab.v.x), 1) + ' cm to the ' + (lab.v.x < 0 ? 'left' : 'right') + ' and ' + L.fix(Math.abs(lab.v.y), 1) + ' cm ' + (lab.v.y < 0 ? 'below' : 'above') + ' the middle. Its red tip points ' + (Math.abs(a) < 23 ? 'to the right' : Math.abs(a) > 157 ? 'to the left' : (a > 0 ? 'up' : 'down') + (Math.abs(a) < 67 ? ' and right' : Math.abs(a) > 113 ? ' and left' : '')) + '. Lines drawn: ' + lines.length + '.'; },
      tick(dt) {
        const x = lab.v.x, y = -lab.v.y, b = field(x, y), B = Math.hypot(...b); let go = U.swing(pin, Math.atan2(b[1], b[0]), 15 * Math.sqrt(B / (B + 1.2)), dt); if (!shown) shown = [x, y]; const q = Math.min(1, dt * 20); ['0', '1'].forEach(i => { const d = [x, y][i] - shown[i]; if (Math.abs(d) > .005) { shown[i] += d * q; go = true; } else shown[i] = [x, y][i]; });
        if (lab.v.set === 'one') { const was = (near.N > .3) + (near.S > .3), u = Math.abs(x) - 3; if (u > 0 && u < 2 && Math.abs(y) < 1.4) { near[x > 0 ? 'N' : 'S'] += dt; go = true; } if (was !== (near.N > .3) + (near.S > .3) && !lab.memo.t.ends) lab.drawTasks(); }
        lines.forEach(l => { if (l.glow > 0) { l.glow = L.calm() ? 0 : Math.max(0, l.glow - dt / 3.5); go = true; } }); return go;
      },
      grab(x, y, w, h, r) { const a = cx + lab.v.x * S, b = cy - lab.v.y * S, k = b > h - 74 ? -40 : 40; return Math.hypot(x - a, y - b) < 20 + r || Math.hypot(x - a, y - b - k) < 14 + r ? 'c' : null; },
      drag(q, x, y) { if (!hold) { hold = [x - cx - lab.v.x * S, y - cy + lab.v.y * S]; pen = null; rest = false; } const p = free((x - hold[0] - cx) / S, (y - hold[1] - cy) / S), v = [(x - hold[0] - cx) / S, (y - hold[1] - cy) / S]; pull(...(pen && pen.dir ? v : p)); },
      drop() { hold = null; rest = false; finish(); },
      draw(g, w, h) {
        S = Math.min(w / 25.6, h / 16.4); cx = w / 2; cy = h / 2; if (W !== w || H !== h) { W = w; H = h; film = null; put(lab.v.x, -lab.v.y); shown = [lab.v.x, -lab.v.y]; } const X = x => cx + x * S, Y = y => cy + y * S, sm = w < 600, px = p => p.map(q => [X(q[0]), Y(q[1])]);
        const q = g.createRadialGradient(cx, cy, 10, cx, cy, w * .62); q.addColorStop(0, '#1a1f36'); q.addColorStop(.55, '#0f1220'); q.addColorStop(1, '#06070d'); g.fillStyle = q; g.fillRect(0, 0, w, h);
        if (lab.v.iron) { if (!film) film = filings(field, inside, w, h, S); g.drawImage(film, 0, 0, w, h); }
        lines.concat(pen && pen.p.length > 3 ? [{ p: pen.dir < 0 ? pen.p.slice().reverse() : pen.p, glow: 1 }] : []).forEach(l => {
          const p = px(l.p); g.globalAlpha = .13 + .2 * l.glow; D.path(g, p, D.c.field, 8); g.globalAlpha = 1; U.flow(g, p, { c: '#cfc4ff', w: 2, every: sm ? 74 : 96, first: sm ? 26 : 34, head: sm ? 5.5 : 6.5 });
          if (l.full && l.glow > 0) { const n = p.length - 1, k = Math.min(1, l.glow * 3); for (let i = 0; i < 4; i++) { const u = ((1 - l.glow) * 1.6 + i / 4) % 1, a = p[Math.round(u * n)]; D.glow(g, a[0], a[1], 13, [235, 228, 255], .9 * k * Math.min(1, 8 * u, 8 * (1 - u))); } }
        });
        mags.forEach(m => U.stick(g, X(m.x), Y(m.y), m.l * S, m.h * S, m.a, { s: sm ? 15 : 19 }));
        const a = X(shown ? shown[0] : lab.v.x), b = Y(shown ? shown[1] : -lab.v.y), r = sm ? 19 : 22, k = b > h - 74 ? -1 : 1; D.line(g, a, b + k * r * .9, a, b + k * 34, '#b48d47', 3); D.handle(g, a, b + k * 42, 'xy', { r: 10 }); U.compass(g, a, b, r, pin.a);
      }
    };
  };
  /* Iron filings: short strokes along the field. They gather where it is strong. Drawn once and kept as a picture. */
  const filings = (field, inside, w, h, S) => {
    const cv = document.createElement('canvas'), k = Math.min(2, window.devicePixelRatio || 1), g = cv.getContext('2d'), r = L.rng(5), st = 8.2; cv.width = Math.round(w * k); cv.height = Math.round(h * k); g.scale(k, k); g.lineCap = 'round';
    for (let y = st / 2; y < h; y += st) for (let x = st / 2; x < w; x += st) { const a = x + (r() - .5) * st * 1.3, b = y + (r() - .5) * st * 1.3, u = (a - w / 2) / S, v = (b - h / 2) / S, q = r(); if (inside(u, v, 0)) continue; const f = field(u, v), B = Math.hypot(...f), s = Math.sqrt(B / (B + 6)); if (q > .38 + 1.1 * s) continue; const l = (2.6 + 3.4 * s) / B; D.line(g, a - f[0] * l, b - f[1] * l, a + f[0] * l, b + f[1] * l, 'rgba(218,224,244,' + (.16 + .74 * s).toFixed(2) + ')', 1 + .7 * s); } return cv;
  };

  /* ---------- experiment 2: the Earth ----------
     Outlines of the land as [longitude, latitude], seen from far away above the point 80 degrees west on the equator. */
  const LAND = [
    [-168, 66, -156, 71, -140, 70, -128, 70, -115, 68, -100, 68, -95, 71, -85, 69, -82, 67, -87, 64, -94, 61, -94, 58, -88, 56, -82, 55, -79, 51, -79, 55, -77, 58, -78, 62, -70, 61, -65, 59, -62, 56, -56, 52, -60, 50, -66, 50, -65, 48, -61, 46, -66, 44, -70, 43, -70, 41, -74, 40, -76, 37, -76, 35, -81, 31, -80, 27, -81, 25, -83, 28, -84, 30, -89, 30, -94, 29, -97, 27, -97, 22, -95, 18, -91, 18, -90, 21, -87, 21, -88, 16, -84, 15, -83, 11, -81, 9, -77, 8, -80, 7, -83, 8, -87, 13, -94, 16, -101, 17, -105, 20, -106, 23, -112, 29, -114, 31, -111, 26, -109, 23, -112, 25, -115, 29, -117, 32, -120, 34, -124, 40, -124, 46, -123, 49, -128, 51, -131, 55, -137, 58, -146, 60, -152, 59, -158, 56, -164, 54, -158, 58, -162, 60, -165, 62, -161, 64],
    [-77, 8, -75, 11, -72, 12, -68, 11, -62, 10, -57, 6, -51, 4, -50, 0, -48, -1, -44, -2, -39, -3, -35, -5, -35, -9, -39, -13, -39, -18, -41, -22, -45, -23, -48, -26, -49, -29, -53, -33, -57, -34, -57, -37, -62, -39, -65, -41, -64, -43, -67, -46, -66, -48, -69, -51, -68, -54, -73, -53, -75, -50, -74, -44, -73, -38, -71, -31, -70, -22, -71, -17, -76, -14, -79, -8, -81, -5, -80, -2, -80, 1, -78, 3],
    [-46, 60, -42, 62, -40, 65, -33, 68, -22, 70, -20, 75, -18, 80, -30, 83, -45, 82, -60, 81, -68, 79, -70, 77, -60, 76, -54, 71, -53, 67, -50, 62], [-85, 22, -80, 23, -75, 20, -78, 20, -82, 22], [-80, 73, -68, 70, -62, 66, -66, 63, -72, 65, -78, 70, -88, 72], [-24, 65, -14, 65, -18, 63],
    [-6, 35, -10, 31, -13, 28, -17, 21, -17, 14, -13, 8, -8, 4, 2, 6, 9, 4, 13, -6, 20, 0, 20, 34], [-9, 43, -9, 37, -2, 37, 8, 44, -2, 44], [-180, -72, -150, -76, -110, -73, -75, -72, -60, -64, -58, -66, -62, -74, -30, -78, 20, -70, 20, -90, -180, -90]];
  const RAD = Math.PI / 180, globe = (lon, lat) => { const a = (lon + 80) * RAD, b = lat * RAD; return [Math.cos(b) * Math.sin(a), -Math.sin(b), Math.cos(b) * Math.cos(a)]; }, PLACE = { us: ['the United States', globe(-97, 40)], ar: ['Argentina', globe(-58, -35)] };
  U.LAND = LAND; U.globe = globe;
  L.sims.earth = lab => {
    const pin = { a: -1, w: 0 }; let R = 80, cx = 0, cy = 0, W = 0, H = 0, hold = null, dust = [], hits = [], blew = 0, bare = 0, pow = 1;
    /* the direction of the north end of the magnet inside, y points down. A compass feels the part of the field along the ground, and that part is opposite to m there. */
    const m = () => { const a = lab.v.turn * RAD; return [Math.sin(a), -Math.cos(a), 0]; }, tip = () => { const r = PLACE[lab.v.at][1], q = m(), k = q[0] * r[0] + q[1] * r[1]; return [-(q[0] - k * r[0]), -(q[1] - k * r[1])]; }, off = () => { let d = Math.atan2(tip()[1], tip()[0]) + Math.PI / 2; d = (d % TAU + TAU + Math.PI) % TAU - Math.PI; return d / RAD; };
    const where = () => !lab.v.on ? 'nowhere' : ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][(Math.round(off() / 45) + 8) % 8];
    return {
      controls: [
        { k: 'turn', name: 'Turn the magnet inside', min: 0, max: 360, step: 1, jump: 10, def: 60, unit: '\u00b0', dec: 0 },
        { k: 'at', type: 'pick', name: 'The compass is in', def: 'us', options: [['us', 'United States'], ['ar', 'Argentina']] },
        { k: 'on', type: 'check', name: 'Magnetic field of the Earth', def: true }, { k: 'sun', type: 'check', name: 'Solar wind', def: false }],
      change(k) { if (k === 'sun' || k === 'on') { bare = 0; if (k === 'sun') { blew = 0; dust = []; } } },
      meters: [{ name: 'The red tip points', val: where }, { name: 'North end of the magnet', val: () => { const a = lab.v.turn; return a < 45 || a > 315 ? 'up' : a < 135 ? 'right' : a <= 225 ? 'down' : 'left'; } }],
      tasks: [
        { id: 'us', ask: 'The compass stands in the United States. Turn the magnet inside the Earth until the red tip points north, as it does in real life.', when: () => lab.v.on && lab.v.at === 'us' && Math.abs(lab.v.turn - 180) < 13, hold: .8, say: 'Now the south pole of the magnet is at the top. It pulls the red tip up there.', hint: 'You can also drag the magnet itself. North on this globe is up.' },
        { id: 'ar', ask: 'Take the compass to Argentina, south of the equator. Do you have to turn the magnet again?', when: () => lab.v.on && lab.v.at === 'ar' && Math.abs(lab.v.turn - 180) < 13, hold: 1.2, say: 'No. The same magnet makes compasses point north on both sides of the equator.' },
        { id: 'wind', ask: 'The Sun sends out a wind of charged particles. Let it blow and watch where it goes. Then switch the field of the Earth off.', when: () => bare > 2.2, hold: .1, say: 'Without the field, the particles hit the air of the Earth. The field steers most of them around it.' }],
      height: w => w < 600 ? 320 : 390,
      describe: () => 'The Earth from far away, with North and South America in front. A bar magnet in it can be turned. Its north end points ' + (lab.v.turn < 45 || lab.v.turn > 315 ? 'up' : lab.v.turn < 135 ? 'to the right' : lab.v.turn <= 225 ? 'down' : 'to the left') + '. The compass in ' + PLACE[lab.v.at][0] + ' points ' + where() + '.' + (lab.v.sun ? lab.v.on ? ' The solar wind comes from the left and is steered around the Earth.' : ' The solar wind comes from the left and hits the Earth.' : ''),
      tick(dt) {
        const t = tip(), k = Math.hypot(...t); let go = lab.v.on ? U.swing(pin, Math.atan2(t[1], t[0]), 11 * Math.sqrt(k), dt) : U.swing(pin, pin.a, .5, dt); const p = lab.v.on ? 1 : 0; if (pow !== p) { pow = p > pow ? Math.min(1, pow + dt * 2) : Math.max(0, pow - dt * 2); go = true; } if (!lab.v.sun || !W) return go;
        if (lab.v.on) blew += dt; else if (blew > 1.5 && pow === 0) bare += dt; const v = W * .34, a = R * 1.72, n = W < 600 ? 46 : 80; while (dust.length < n) dust.push({ x: -cx - lab.rnd() * W * 1.1, y: (lab.rnd() - .5) * H * 1.1, o: [] });
        /* in front of the Earth the particles flow around the field like water around a round stone, behind it they go straight on. This is a sketch, not a calculation. */
        dust.forEach(q => { const r2 = q.x * q.x + q.y * q.y, k = q.x > 0 ? 0 : pow * Math.min(1, a * a / r2), c = r2 ? (q.x * q.x - q.y * q.y) / r2 : 1, s = r2 ? 2 * q.x * q.y / r2 : 0; let vx = v * (1 - k * c), vy = -v * k * s; const f = v / Math.max(v * .35, Math.hypot(vx, vy)); vx *= f; vy *= f; q.o.push([q.x, q.y]); if (q.o.length > 7) q.o.shift(); q.x += vx * dt; q.y += vy * dt; if (Math.hypot(q.x, q.y) < R * 1.03) { hits.push([q.x, q.y, 1]); q.x = W; } if (q.x > W - cx + 20) { q.x = -cx - lab.rnd() * 60; q.y = (lab.rnd() - .5) * H * 1.06; q.o = []; } });
        hits.forEach(q => { q[2] -= dt * 2.2; }); hits = hits.filter(q => q[2] > 0); return true;
      },
      grab: (x, y, w, h, r) => Math.hypot(x - cx, y - cy) < R + r / 2 ? 'm' : null,
      drag(q, x, y) { const a = Math.atan2(x - cx, cy - y) / RAD; if (hold == null) hold = lab.v.turn - a; lab.set('turn', Math.round(((a + hold) % 360 + 360) % 360), true); }, drop() { hold = null; },
      draw(g, w, h) {
        const sm = w < 600; W = w; H = h; R = Math.min(h * .31, w * .24); cx = w / 2; cy = h / 2; const q = m(), M = lab.v.turn * RAD, dir = pow > .02; g.fillStyle = '#04050b'; g.fillRect(0, 0, w, h); D.stars(g, w, h, sm ? 60 : 130, 'earth');
        /* field lines of the magnet inside, only the part outside the Earth: r = L sin^2 */
        if (dir) { g.save(); g.translate(cx, cy); g.rotate(M); g.globalAlpha = pow; [1.28, 1.75, 2.6, 4.4, 9].forEach(l => [-1, 1].forEach(s => { const p = [], a0 = Math.asin(Math.sqrt(1 / l)); for (let i = 0; i <= 90; i++) { const a = a0 + (Math.PI - 2 * a0) * i / 90, r = R * l * Math.sin(a) ** 2; p.push([s * r * Math.sin(a), -r * Math.cos(a)]); } U.flow(g, p, { c: 'rgba(185,170,255,.8)', w: 1.6, every: sm ? 84 : 116, first: 24, head: 5.5 }); })); g.restore(); }
        dust.forEach(q => { if (!lab.v.sun) return; const p = q.o[0]; if (p) D.line(g, cx + p[0], cy + p[1], cx + q.x, cy + q.y, 'rgba(255,214,120,.5)', 1.6); D.dot(g, cx + q.x, cy + q.y, 1.7, '#ffe3a0'); });
        /* the Earth: water, land, light from the upper left */
        D.glow(g, cx, cy, R * 1.32, [90, 160, 255], .5); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); let f = g.createRadialGradient(cx - R * .4, cy - R * .45, R * .1, cx, cy, R * 1.05); f.addColorStop(0, '#3d7fd0'); f.addColorStop(.6, '#1c4a94'); f.addColorStop(1, '#0a1c44'); g.fillStyle = f; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        LAND.forEach((l, i) => { g.beginPath(); for (let j = 0; j < l.length; j += 2) { let p = globe(l[j], l[j + 1]); if (p[2] < 0) { const n = Math.hypot(p[0], p[1]) || 1; p = [p[0] / n * 1.02, p[1] / n * 1.02]; } const a = cx + p[0] * R, b = cy + p[1] * R; j ? g.lineTo(a, b) : g.moveTo(a, b); } g.closePath(); g.fillStyle = i === 8 || i === 2 ? '#dfe8f2' : '#5f9a5c'; g.fill(); g.strokeStyle = 'rgba(10,30,50,.35)'; g.lineWidth = 1; g.stroke(); });
        D.line(g, cx - R, cy, cx + R, cy, 'rgba(255,255,255,.28)', 1, [4, 4]); f = g.createRadialGradient(cx - R * .45, cy - R * .5, R * .2, cx, cy, R * 1.05); f.addColorStop(0, 'rgba(0,0,10,0)'); f.addColorStop(.55, 'rgba(0,0,12,.18)'); f.addColorStop(1, 'rgba(0,0,14,.72)'); g.fillStyle = f; g.fillRect(cx - R, cy - R, 2 * R, 2 * R); g.restore();
        /* the magnet shines through */
        if (dir) { g.save(); g.globalAlpha = .34 + .3 * pow; U.stick(g, cx, cy, R * 1.12, R * .3, M - Math.PI / 2, { s: sm ? 14 : 17 }); g.restore(); if (hold == null) D.handle(g, cx + q[0] * R * .73, cy + q[1] * R * .73, 'xy', { r: 9 }); }
        /* aurora around the two magnetic poles */
        if (lab.v.sun && dir) { g.globalCompositeOperation = 'lighter'; [-1, 1].forEach(s => { g.save(); g.translate(cx, cy); g.rotate(M); for (let i = -9; i <= 9; i++) { const a = i * .04; D.glow(g, Math.sin(a) * R * 1.02, s * Math.cos(a) * R * 1.02, R * .13, [90, 255, 150], .17 * pow * Math.min(1, blew)); } g.restore(); }); g.globalCompositeOperation = 'source-over'; }
        hits.forEach(q => D.glow(g, cx + q[0], cy + q[1], 12, [255, 200, 110], .9 * q[2]));
        D.text(g, 'North', cx, cy - R - 13, { a: 'center', s: 13, b: 650, c: '#fff', halo: '#04050b' }); D.text(g, 'South', cx, cy + R + 14, { a: 'center', s: 13, b: 650, c: '#fff', halo: '#04050b' });
        D.text(g, lab.v.sun ? 'a sketch, not to scale' : 'not to scale', w - 9, h - 14, { a: 'right', s: 12.5, c: D.c.soft, halo: '#04050b' }); if (lab.v.sun) D.text(g, 'from the Sun', 10, h - 14, { s: 13, c: '#ffe3a0', halo: '#04050b' }); const r = PLACE[lab.v.at][1]; U.compass(g, cx + r[0] * R, cy + r[1] * R, sm ? 15 : 18, pin.a);
      }
    };
  };

  /* ---------- pictures ---------- a magnet whose north end points along a, and a ring at one side of it: 0 right, 1 below, 2 left, 3 above */
  const SIDE = ['to the right of the magnet', 'below the magnet', 'to the left of the magnet', 'above the magnet'], WAY = ['To the right', 'Down', 'To the left', 'Up'];
  const spot = (a, at) => L.pic(() => 176, (g, w, h) => { const q = at * Math.PI / 2, end = (at - a) % 2 === 0, r = end ? 74 : 44, x = w / 2 + Math.cos(q) * r, y = h / 2 + Math.sin(q) * (end ? 70 : 46); U.stick(g, w / 2, h / 2, 88, 26, a * Math.PI / 2, { s: 16 }); D.dot(g, x, y, 15, '#10131f'); D.ring(g, x, y, 15, '#dcb86f', 3); D.text(g, '?', x, y + 1, { a: 'center', s: 16, b: 700, c: '#fff' }); }, 'A bar magnet whose north end points ' + ['to the right', 'down', 'to the left', 'up'][a] + '. A compass without a needle stands ' + SIDE[at] + '.');

  L.stop({
    id: 'map', n: 2, title: 'Follow the needle', why: 'What does the red tip of a compass really point to?', secs: ['22.3'], min: 25,
    gist: 'A magnet fills the space around it with a magnetic field. Field lines are the map of it: a compass points along them, from N to S outside the magnet, and they are close together where the field is strong. The Earth is a magnet too.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'You hold one end of a magnet close to one end of another magnet, and they pull each other. What do you know about these two ends?', a: 1, options: [['Both are the same kind of pole.', 'Equal poles push each other away. You saw it at the red end of the long magnet.'], ['One is a north pole, the other one a south pole.', 'Right. Different poles pull each other. You need this now for the Earth.'], ['The bigger magnet has a north pole there.', 'The size says nothing about the kind of pole.']] } },

      { t: 'guess', ask: 'The red tip of a compass needle is the north pole of a small magnet. It points north. So what is up there, near the North Pole of the Earth?', a: 1, options: [
        { t: 'A magnetic north pole', say: 'It sounds right, because the place is called the North Pole. But a north pole would push the red tip away. Up there is a magnetic south pole.' },
        { t: 'A magnetic south pole', say: 'Yes. Only a south pole pulls the north pole of the needle.' },
        { t: 'Nothing magnetic. The needle feels how the Earth turns.', say: 'The needle feels only magnetic fields. When you turned the magnet inside the Earth, the needle turned with it, although the Earth stood still.' }] },

      { t: 'lab', sim: 'compass', title: 'A compass as a pencil', nav: 'Draw field lines', intro: 'There is a <b>magnetic field</b> all around a magnet. The compass shows its direction, the meter its strength in millitesla (mT). Drag the compass over the board: when you move it along its needle, it leaves a line. (The field of the Earth is much weaker here, so it is left out.)' },

      { t: 'text', title: 'How to read the map', body: [
        '<p>Every magnet changes the space around it. This change is the magnetic field, *B*. The lines you drew are <b>field lines</b>, and together they are a map of the field:</p><ul><li>The red tip of a compass points along the line. Outside the magnet that is from N to S.</li><li>Where the lines are close together, the field is strong.</li><li>Lines never cross.</li><li>Lines never end. Inside the magnet they go on from S back to N.</li></ul>',
        host => { const R = { x: 0, y: 0, a: 0, l: 8, h: 3, d: 3, J: 240 }, all = []; [-1, 1].forEach(s => [1.13, 1.26, 1.4].forEach(v => all.push(U.trace((x, y) => U.bar(R, x, y), 0, s * v, { step: .05, n: 900, stop: (x, y, i) => i > 20 && Math.abs(x) < .06 && Math.abs(y - s * v) < .06 })))); [-.95, -.62, .62, .95].forEach(v => { const half = dir => U.trace((x, y) => U.bar(R, x, y), 0, v, { step: .05, dir, n: 700, stop: (x, y) => Math.abs(x) > 24 || Math.abs(y) > 9 }); all.push(half(-1).reverse().concat(half(1).slice(1))); }); L.figure(host, { dark: true, height: w => w < 480 ? 210 : 260, label: 'A bar magnet you can look into. The field lines run from the north end around to the south end, and inside the magnet back to the north end. Each line is a closed loop.', cap: 'Each line is a closed loop. Inside the magnet it runs from S to N. The lines from the middle close far outside the picture.', draw(g, w, h) { const S = Math.min(w / 19, h / 12.4), P = p => p.map(q => [w / 2 + q[0] * S, h / 2 + q[1] * S]); g.save(); g.globalAlpha = .62; U.stick(g, w / 2, h / 2, 8 * S, 3 * S, 0, { bare: true }); g.restore(); all.forEach(p => U.flow(g, P(p), { c: '#d6cdff', w: 1.8, every: 88, first: 10, head: 6 })); [['S', -2.7], ['N', 2.7]].forEach(([s, u]) => D.text(g, s, w / 2 + u * S, h / 2 + 1, { a: 'center', s: 19, b: 700, c: '#fff' })); } }); },
        '<p>The strength of a field is measured in <b>tesla</b> (T). One tesla is a lot, so you will often see millitesla: 1 T = 1,000 mT. An older unit is the gauss: 1 T = 10,000 gauss.</p>',
        host => host.append(L.table('Some magnetic fields', ['Where', 'How strong'], [['Earth, at the ground', 'about 0.05 mT'], ['Close to a fridge magnet', 'about 5 mT'], ['At the pole of a strong small magnet', 'about 500 mT'], ['In a hospital MRI scanner', '1,500 to 3,000 mT, or 1.5 to 3 T']]))] },

      { t: 'lab', sim: 'earth', title: 'The magnet we live on', nav: 'The Earth', intro: 'Imagine a bar magnet inside the Earth. Which way around must it be? North on this globe is up. Turn the magnet with the slider, or drag it.' },

      { t: 'text', title: 'North is a south pole', verdict: true, body: [
        '<p>A compass needle is a small magnet that can turn. Its red tip, a north pole, is pulled by a south pole. So in the far north, the Earth has a magnetic <i>south</i> pole. Maps call this place the \u201cnorth magnetic pole\u201d all the same, because it lies in the north. It is not exactly at the North Pole, so in many places a compass is off by some degrees.</p>',
        '<p>There is no iron bar inside the Earth. At more than 4,000 \u00b0C, no iron is a magnet anymore. You know this from the nail. The field comes from electric currents in the liquid iron deep below us. How can a current make a magnetic field? That is stop 3.</p>',
        '<p>The Sun blows a wind of charged particles toward us, the <b>solar wind</b>. The field of the Earth steers most of it around us. (The picture in the experiment is only a sketch. The real field reaches much farther out.) Near the poles, some particles get down into the air and make it glow. This light is the <b>aurora</b>, also called northern lights.</p>'] },

      { t: 'practice', make: U.fresh((r, k) => {
        if (k % 3 === 0) {
          const a = r.pick([0, 1, 2, 3]), at = r.pick([0, 1, 2, 3]), end = (at - a + 4) % 4, right = end % 2 ? (a + 2) % 4 : a, why = end === 0 ? 'The compass stands at the north end. The lines come out there, so the red tip points away from the magnet.' : end === 2 ? 'The compass stands at the south end. The lines go in there, so the red tip points to the magnet.' : 'Beside the magnet, the lines run back from N to S. So the red tip points the opposite way from the north end.';
          return { ask: 'A compass stands ' + SIDE[at] + ', at the question mark. The red tip of its needle is a north pole. Which way does the red tip point?', pic: spot(a, at), a: right, fixed: true, options: WAY.map((t, i) => [t, i === right ? 'Right. ' + why : i === (right + 2) % 4 ? 'The other end of the needle points that way. Outside a magnet, field lines run from N to S.' : 'Think of the line that you would draw through this place, from N around to S. How does it run here?']) };
        }
        if (k % 3 === 1) {
          const [what, lo, hi, st, un] = r.pick([['Close to a fridge magnet, the field is', 2, 9, .5, 'mT'], ['At the magnet of a headphone, the field is', 150, 350, 10, 'mT'], ['In a small MRI scanner for knees, the field is', .2, 1, .1, 'T'], ['In a hospital MRI scanner, the field is', 1.5, 3, .5, 'T'], ['At the clasp of a handbag, the field is', 10, 60, 5, 'mT'], ['Between the poles of a motor magnet, the field is', .3, .9, .1, 'T']]), B = r.step(lo, hi, st), mT = un === 'T' ? B * 1000 : B, ans = mT / .05, s = L.fix(B, st < 1 ? 1 : 0) + ' ' + un;
          return { ask: 'The field of the Earth is 0.050 mT. ' + what + ' ' + s + '. How many times as strong is that?', ans, unit: 'times', traps: [...(un === 'T' ? [[B / .05, 'The two units are different. First turn tesla into millitesla.']] : []), [mT * .05, 'You multiplied. \u201cHow many times as strong\u201d asks for a division.'], [.05 / mT, 'That is upside down. Divide the strong field by the weak one.']], hint: (un === 'T' ? '1 T = 1,000 mT. Then divide' : 'Divide') + ' the strong field by the field of the Earth.', steps: [...(un === 'T' ? [s + ' = ' + U.th(mT) + ' mT'] : []), L.frac((un === 'T' ? U.th(mT) : L.fix(mT, st < 1 ? 1 : 0)) + ' mT', '0.050 mT') + ' = ' + U.th(ans)] };
        }
        const [name, T] = r.pick([['A magnet for lifting scrap iron', r.step(.8, 1.6, .1)], ['The magnet in a loudspeaker', r.step(.2, .5, .05)], ['A hospital MRI scanner', r.pick([1.5, 3])], ['A small magnet on a whiteboard', r.step(.02, .08, .01)], ['A magnet in a car motor', r.step(.3, .9, .1)], ['A magnetic knife holder', r.step(.05, .15, .01)]]), way = r.pick([0, 1, 2]), t = L.num(T, T < .1 ? 1 : 2), G = T * 1e4, mT = T * 1e3;
        if (way === 0) return { ask: name + ' has a field of ' + t + ' T. An old data sheet gives fields in gauss. What number does it show? (1 T = 10,000 gauss)', ans: G, unit: 'gauss', traps: [[T / 1e4, 'You divided. One tesla is many gauss, so the number must get bigger.'], [T * 1e3, 'You used 1,000. That gives millitesla.']], hint: 'One tesla is 10,000 gauss. The number gets bigger.', steps: [t + ' \u00d7 10,000 = ' + U.th(G) + ' gauss'] };
        if (way === 1) return { ask: name + ' has a field of ' + U.th(G) + ' gauss. How many tesla is that? (1 T = 10,000 gauss)', ans: T, unit: 'T', traps: [[G * 1e4, 'You multiplied. A gauss is much smaller than a tesla, so the number must get smaller.'], [G / 1e3, 'You divided by 1,000. One tesla is 10,000 gauss.']], hint: 'The number gets smaller. Divide by 10,000.', steps: [U.th(G) + ' / 10,000 = ' + t + ' T'] };
        return { ask: name + ' has a field of ' + t + ' T. How many millitesla is that?', ans: mT, unit: 'mT', traps: [[T / 1e3, 'You divided. A millitesla is smaller than a tesla, so you need more of them.'], [G, 'That is the number in gauss.']], hint: '\u201cMilli\u201d means one thousandth. 1 T = 1,000 mT.', steps: [t + ' \u00d7 1,000 = ' + U.th(mT) + ' mT'] };
      }) },

      { t: 'check', qs: [
        { ask: 'On a map of field lines, the lines are close together at place A and far apart at place B. What does that tell you?', a: 0, options: [['The field is stronger at A.', 'Right. At the poles of a magnet, for example, the lines crowd together, and the field is strongest there.'], ['The field is stronger at B, because it has more room there.', 'Think of a bar magnet. Where is it strongest, and where are its lines crowded?'], ['Nothing. Only the direction of the lines has a meaning.', 'The direction shows where a compass points. How close the lines are shows how strong the field is.']] },
        { ask: 'A friend draws two magnetic field lines that cross. What is wrong with that?', a: 2, options: [['Nothing. A strong line simply runs over a weak one.', 'Then a compass at the crossing would have to point in two directions at once.'], ['Lines may cross, but only inside the magnet.', 'Not even there. At every place, the field has only one direction.'], ['A compass there would have to point two ways at once.', 'Right. At every place, the field has only one direction.']] },
        { ask: 'You bring a fridge magnet close to a compass, and the needle turns away from north. Why?', a: 1, options: [['The magnet blocks the field of the Earth completely.', 'The field of the Earth is still there. Both fields act on the needle at the same time.'], ['Here, the field of the magnet is much stronger.', 'Right. The needle follows the sum of both fields, and the magnet adds much more.'], ['The needle has lost its magnetism.', 'Take the magnet away. The needle points north again, so it is still a magnet.']] },
        { ask: 'What do the field lines do at the south pole of a bar magnet?', a: 0, options: [['They go into the magnet and run on inside it to the north pole.', 'Right. Field lines are closed loops, without a beginning and without an end.'], ['They end there.', 'It looks so from outside. But they go on inside the magnet.'], ['They start there and run to the north pole on the outside.', 'Outside, a compass points from N to S. So the lines arrive at the south pole. They do not start there.']] }] },

      { t: 'book', secs: ['22.3'], look: ['What field lines show, and the rules for them.', 'Pictures of the lines around one magnet and between two magnets.', 'How the direction of the field is found with a small compass.'], q: { ask: 'Which way do the field lines run outside a bar magnet?', a: 1, options: [['From S to N', 'That is their direction inside the magnet.'], ['From N to S', 'Right. Outside from N to S, and inside back from S to N.'], ['In both directions', 'The red tip of a compass points only one way at each place.']] } },

      { t: 'tell', ask: 'A friend says: \u201cMy compass points to the North Pole, so north poles attract each other.\u201d What do you answer?', model: 'Equal poles never attract each other. The tip that points north is a north pole, so it must be pulled by a south pole. That means there is a magnetic south pole in the far north of the Earth. It is only called \u201cnorth magnetic pole\u201d on maps because it lies in the north.', points: ['Equal poles push each other away.', 'The red tip of the needle is a north pole.', 'In the far north, the Earth has a magnetic south pole.'] }
    ]
  });
})();
