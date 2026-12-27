/* Stop 3. Changing units with fractions that are equal to one, laid down as tiles. OpenStax 1.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u1, F = L.frac, GOLD = D.c.gold, MINT = D.c.mint;
  const COLOR = { km: '#6fe3ff', mi: '#ff9a62', m: '#ffc857', cm: '#ff8fb0', h: '#b9aaff', s: '#7df0b2', g: '#86b4ff', kg: '#f0a3ff' };
  /* one of the large unit is so many of the small one */
  const KIND = { km: ['km', 1000, 'm'], mi: ['mi', 1609, 'm'], m: ['m', 100, 'cm'], h: ['h', 3600, 's'], kg: ['kg', 1000, 'g'] };
  const JOB = {
    car: { v: 90, up: ['km'], down: ['h'], want: [['m'], ['s']], has: '90 km/h', goal: 'm/s' }, mile: { v: 65, up: ['mi'], down: ['h'], want: [['m'], ['s']], has: '65 mi/h', goal: 'm/s' },
    top: { v: 2, up: ['m', 'm'], down: [], want: [['cm', 'cm'], []], has: '2.0 m\u00b2', goal: 'cm\u00b2' }, metal: { v: 2.7, up: ['g'], down: ['cm', 'cm', 'cm'], want: [['kg'], ['m', 'm', 'm']], has: '2.7 g/cm\u00b3', goal: 'kg/m\u00b3' }
  };
  const joined = a => [...new Set(a)].map(u => u + (a.filter(q => q === u).length > 1 ? L.up(a.filter(q => q === u).length) : '')).join('\u00b7'), unitOf = (up, low) => (joined(up) || '1') + (low.length ? '/' + (new Set(low).size > 1 ? '(' + joined(low) + ')' : joined(low)) : ''), same = (a, b) => a.slice().sort().join() === b.slice().sort().join(), value = x => x >= 1e6 || x < 1e-3 ? L.sciPic(x, 3) : U.num(x);

  L.sims.tiles = lab => {
    const laid = { car: ['km'], mile: [], top: [], metal: [] }, kept = { car: {}, mile: {}, top: {}, metal: {} }; let faces = [], shift = null, time = 0, hold = false, last = 'car';
    const tiles = () => laid[lab.v.p], turned = i => !!(lab.v.turn || {})[i];
    /* All units on top and at the bottom. Equal ones cancel in pairs. */
    const now = turn => {
      const j = JOB[lab.v.p], up = j.up.map(u => ({ u, at: -1 })), down = j.down.map(u => ({ u, at: -1 })); let v = j.v; turn = turn || turned;
      tiles().forEach((k, i) => { const [big, n, small] = KIND[k], t = turn(i); (t ? up : down).push({ u: big, at: i }); (t ? down : up).push({ u: small, at: i }); v = t ? v / n : v * n; });
      up.forEach(a => { const b = down.find(q => q.u === a.u && !q.off); if (b) a.off = b.off = true; }); const left = a => a.filter(q => !q.off).map(q => q.u), top = left(up), low = left(down);
      return { j, v, up, down, top, low, right: same(top, j.want[0]) && same(low, j.want[1]), idle: tiles().findIndex((_, i) => !up.concat(down).some(q => q.at === i && q.off)) };
    };
    const word = () => {
      const q = now(), n = tiles().length; if (q.right) return lab.note('Only ' + q.j.goal + ' is left. ' + q.j.has + ' = ' + value(q.v) + ' ' + q.j.goal + '.', 'ok'); if (!n) return lab.note('');
      if (q.idle < 0) return lab.note('Now you have ' + unitOf(q.top, q.low) + '. You want ' + q.j.goal + '.'); const r = now(i => i === q.idle ? !turned(i) : turned(i)), [big, , small] = KIND[tiles()[q.idle]];
      lab.note('Tile ' + (q.idle + 1) + ' cancels nothing. ' + (r.idle !== q.idle ? 'Its ' + (r.up.concat(r.down).some(t => t.at === q.idle && t.off && t.u === big) ? big : small) + ' stands on the wrong side. Turn the tile over.' : 'Nothing else here has ' + big + ' or ' + small + '. Take it away again.'), 'no');
    };
    const add = k => () => { if (tiles().length > 3) { lab.note('There is no room for a fifth tile. Take one away first.', 'no'); return; } tiles().push(k); faces.push({ show: 0, face: 0 }); word(); }, less = () => { if (!tiles().length) return; const n = tiles().length - 1; tiles().pop(); faces.pop(); const t = { ...lab.v.turn }; delete t[n]; lab.set('turn', t); word(); };
    const turn = i => { const t = { ...lab.v.turn }; if (t[i]) delete t[i]; else t[i] = 1; lab.set('turn', t, true); };
    /* where everything goes: the given amount and its tiles, in one row, or in two on a phone */
    const plan = (w, h) => {
      const sm = w < 600, n = tiles().length, low = h < 330, s = sm ? 14.5 : low ? 18 : 20, th = sm ? 62 : low ? 74 : 98, tw = sm ? 85 : low ? 108 : 116, gap = sm ? 18 : 28, cw = lab.v.p === 'metal' ? (sm ? 98 : 140) : sm ? 78 : 112, y1 = sm ? 34 : low ? 36 : 48, first = sm ? Math.min(n, 2) : n, wide = [cw + first * (gap + tw), (n - first) * (gap + tw)], x0 = (w - wide[0]) / 2, box = [{ x: x0, y: y1, w: cw, h: th }];
      for (let i = 0; i < n; i++) box.push(i < first ? { x: x0 + cw + gap + i * (tw + gap), y: y1, w: tw, h: th } : { x: (w - wide[1]) / 2 + gap + (i - first) * (tw + gap), y: y1 + th + 10, w: tw, h: th }); const end = y1 + (n > first ? 2 * th + 10 : th); return { sm, s, box, gap, end, one: !sm && h > 330 };
    };
    const row = (g, x, y, list, s) => { g.font = '700 ' + s + 'px ' + D.FONT; const ws = list.map(q => g.measureText(q[0]).width); let px = x - ws.reduce((a, b) => a + b, 0) / 2; list.forEach(([t, c, off], i) => { g.globalAlpha = off ? .5 : 1; D.text(g, t, px, y, { s, b: 700, c }); g.globalAlpha = 1; if (off) D.line(g, px - 2, y + s * .4, px + ws[i] + 2, y - s * .44, c, 2.4); px += ws[i]; }); };
    const split = a => a.flatMap((q, i) => [i ? ['\u00b7', '#c6c9da'] : null, [q.u, COLOR[q.u], q.off]]).filter(Boolean);
    const card = (g, b, up, low, s, given) => { D.box(g, b.x, b.y, b.w, b.h, 9, D.fade(g, 0, b.y, 0, b.y + b.h, given ? ['#2a3558', '#161c33'] : ['#262a3d', '#131522']), given ? '#8fa9ff' : '#5b617e', given ? 1.6 : 1.2); const x = b.x + b.w / 2 - (given ? 0 : 3), y = b.y + b.h / 2; if (!low.length) { row(g, x, y, up, s); return; } row(g, x, y - b.h * .235, up, s); row(g, x, y + b.h * .255, low, s); D.line(g, b.x + 11, y, b.x + b.w - 11, y, '#fff', 1.6); };

    /* ---- the thing itself, below the tiles: it stays the same whatever the unit is called ---- */
    const bus = (g, x, y, l) => { const c = '#43538c', b = l * .25; D.box(g, x, y - b - l * .02, l, b, l * .022, D.fade(g, 0, y - b, 0, y, [D.shade(c, .3), c, D.shade(c, -.5)])); for (let i = 0; i < 7; i++) D.box(g, x + l * (.028 + i * .137), y - b * .9, l * .118, b * .4, 2, i % 3 ? 'rgba(170,200,255,.3)' : 'rgba(255,226,160,.42)'); [.2, .76].forEach(k => { D.dot(g, x + k * l, y - l * .036, l * .04, '#10121c'); D.dot(g, x + k * l, y - l * .036, l * .019, '#8b91aa'); }); };
    const road = (g, w, y0, y1, v, done) => {
      const sm = w < 600, base = y1 - 13, sec = sm ? 1.34 : 1.55, k = (w - 44) / (v * sec), X = t => 22 + t * v * k, run = v * sec + 14, at = ((time * v + v * .62) % run) - 5, top = base - 3.24 * k - 14, c = done ? MINT : GOLD;
      /* hills far away, the road, two buses of 12 m for comparison, all to scale but the hills */
      [[26, .009, .16], [15, .016, .24]].forEach(([a, f, o], n) => { g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= w; x += 12) g.lineTo(x, Math.max(y0, base - 26 - a * (1 + Math.sin(x * f + n * 2)) * .9)); g.lineTo(w, base); g.closePath(); g.fillStyle = 'rgba(86,104,176,' + o + ')'; g.fill(); }); D.ground(g, 0, w, base + 3, { depth: 10, c: 'rgba(90,96,130,.8)' }); bus(g, X(0) + .4 * k, base - 3, 12 * k); bus(g, X(0) + 12.8 * k, base - 3, 12 * k);
      [0, 1].forEach(i => { D.line(g, X(i), base + 3, X(i), top - 14, 'rgba(222,228,250,.75)', 1.4); D.text(g, i + ' s', X(i) + 7, top - 14, { s: 12.5, halo: '#04060b' }); }); const t = done ? L.fix(v, v % 1 === 0 ? 0 : 1) + ' m' : '? m', tw = (g.font = '700 15px ' + D.FONT, g.measureText(t).width / 2 + 9); [-1, 1].forEach(d => D.arrow(g, X(.5) + d * tw, top - 2, X(.5) + d * (v * k / 2 - 3), top - 2, c, 1.6)); D.text(g, t, X(.5), top - 2, { a: 'center', s: 15, b: 700, c, halo: '#04060b' });
      D.glow(g, 22 + at * k, base - 5, 70, [255, 190, 170], .2); D.car(g, 22 + at * k, base + 4, 4.5 * k, { turn: at / .33, c: v > 26 ? '#35b58a' : '#e5485a', lamp: .6 });
    };
    const table = (g, w, y0, y1, done) => {
      const sm = w < 600, k = sm ? Math.min(y1 - y0 - 28, (w - 34) / 2.94) : Math.min(y1 - y0 - 8, 150), r = k * .47, all = 2 * k + (sm ? 14 : 34) + 2 * r + (sm ? 0 : 150), x = Math.max(10, (w - all) / 2), y = y0 + 3, c = k / 10, mx = x + 2 * k + (sm ? 14 : 34) + r, my = y + k / 2, a = r * .67, sx = x + 2 * k - 2 * c, sy = y + 4 * c;
      D.box(g, x, y, 2 * k, k, 2, D.fade(g, x, y, x + 2 * k, y + k, ['#7a5233', '#a8764a', '#6d4629'])); for (let i = 1; i < 20; i++) D.line(g, x + i * c, y, x + i * c, y + k, i === 10 ? 'rgba(255,240,215,.75)' : 'rgba(255,235,205,.22)', i === 10 ? 1.6 : 1); for (let i = 1; i < 10; i++) D.line(g, x, y + i * c, x + 2 * k, y + i * c, 'rgba(255,235,205,.22)', 1); D.box(g, x, y, 2 * k, k, 2, null, 'rgba(255,240,215,.8)', 1.4); D.text(g, '1 m\u00b2', x + k * .5, my, { a: 'center', s: 15, b: 700, c: '#fff', halo: '#4a3120' }); D.text(g, '1 m\u00b2', x + k * 1.42, my, { a: 'center', s: 15, b: 700, c: '#fff', halo: '#4a3120' });
      /* a magnifying glass on one square of 10 cm by 10 cm */
      D.box(g, sx, sy, c, c, 0, 'rgba(255,200,87,.35)', GOLD, 1.4); D.line(g, sx + c / 2, sy, mx - r * .3, my - r * .95, 'rgba(255,200,87,.6)', 1); D.line(g, sx + c / 2, sy + c, mx - r * .3, my + r * .95, 'rgba(255,200,87,.6)', 1); D.dot(g, mx, my, r, '#0b0c15'); g.save(); g.beginPath(); g.arc(mx, my, r, 0, D.TAU); g.clip(); D.box(g, mx - a, my - a, 2 * a, 2 * a, 0, '#a8764a'); for (let i = 0; i <= 10; i++) { D.line(g, mx - a + i * a / 5, my - a, mx - a + i * a / 5, my + a, 'rgba(255,240,215,.6)', .8); D.line(g, mx - a, my - a + i * a / 5, mx + a, my - a + i * a / 5, 'rgba(255,240,215,.6)', .8); } D.box(g, mx - a + 6 * a / 5, my - a + 3 * a / 5, a / 5, a / 5, 0, GOLD); g.restore(); D.ring(g, mx, my, r, GOLD, 1.6);
      if (sm) { const f = '700 14px ' + D.FONT, a = 'Small square: 1 cm\u00b2. ', b = done ? '20,000 of them' : 'How many?'; g.font = f; const aw = g.measureText(a).width, bw = g.measureText(b).width, bx = (w - aw - bw) / 2; D.text(g, a, bx, y + k + 15, { s: 14, b: 700, c: '#e2e4ee' }); D.text(g, b, bx + aw, y + k + 15, { s: 14, b: 700, c: done ? MINT : GOLD }); } else { D.text(g, 'one small square: 1 cm\u00b2', mx + r + 14, my - 11, { s: 13, max: w - mx - r - 20 }); D.text(g, done ? '20,000 of them' : 'How many of them?', mx + r + 14, my + 11, { s: 14, b: 700, c: done ? MINT : GOLD, max: w - mx - r - 20 }); }
    };
    const cube = (g, x, y, a, c) => { const d = a * .34, side = (p, f) => { g.beginPath(); p.forEach(([q, r], i) => i ? g.lineTo(x + q, y + r) : g.moveTo(x + q, y + r)); g.closePath(); g.fillStyle = f; g.fill(); }; side([[0, -a], [d, -a - d], [a + d, -a - d], [a, -a]], D.shade(c, .55)); side([[a, -a], [a + d, -a - d], [a + d, -d], [a, 0]], D.shade(c, -.45)); D.box(g, x, y - a, a, a, 0, D.fade(g, x, y - a, x + a, y, [D.shade(c, .42), c, D.shade(c, -.2)])); };
    const block = (g, w, y0, y1, done) => {
      const base = y1 - 9, sm = w < 600, k = Math.min((base - y0 - 4) / 1.75, sm ? 60 : 84), x = w / 2 - (sm ? k * .9 : k * .75); D.ground(g, 0, w, base, { depth: 9 }); D.glow(g, x + k * .6, base - k * .5, k * 1.5, [170, 190, 255], .22); D.person(g, x - k * .55, base, 1.7 * k, { arms: [-9, 14] }); cube(g, x, base, k, '#a9b2c8');
      const a = sm ? 12 : 17, sx = sm ? w * .1 : w * .16; cube(g, sx - a * .6, base - (sm ? 26 : 34), a, '#a9b2c8'); D.ring(g, sx, base - (sm ? 34 : 45), a * 1.75, 'rgba(255,200,87,.7)', 1.3); D.text(g, '1 cm\u00b3: 2.7 g', Math.max(sx, 44), base - (sm ? 66 : 86), { a: 'center', s: 12.5, b: 600 }); D.text(g, '1 m\u00b3', x + k * 1.5, base - k * .72, { s: 13, b: 600 }); D.text(g, done ? '2,700 kg' : 'How many kg?', x + k * 1.5, base - k * .72 + 20, { s: 14, b: 700, c: done ? MINT : GOLD });
    };
    return {
      controls: [
        { k: 'p', type: 'pick', name: 'Change this', def: 'car', options: Object.entries(JOB).map(([k, j]) => [k, j.has]) },
        ...Object.entries(KIND).map(([k, [big, n, small]]) => ({ k: 't' + k, type: 'button', name: '1 ' + big + ' = ' + U.fix(n) + ' ' + small, press: add(k) })),
        { k: 'less', type: 'button', name: 'Take the last tile away', press: less },
        { k: 'turn', type: 'many', name: 'Turn a tile over', def: {}, options: [['0', 'Tile 1'], ['1', 'Tile 2'], ['2', 'Tile 3'], ['3', 'Tile 4']] }],
      meters: [{ name: 'Given', val: () => JOB[lab.v.p].has }, { name: 'With your tiles', val: () => { const q = now(); return value(q.v) + '\u00a0' + unitOf(q.top, q.low); } }],
      tasks: [
        { id: 'car', ask: 'The first tile has changed km into m. Now change h into s, so that only m/s is left.', hint: 'Lay down the tile with h and s. Do the two h cancel? If not, tap the tile in the picture. That turns it over.', hold: .5, when: () => lab.v.p === 'car' && now().right, say: '90 km/h is 25.0 m/s. In each second the car moves 25 m, about as far as two buses are long.' },
        { id: 'mile', ask: 'Choose 65 mi/h, the speed limit on many highways. How much is that in m/s?', hint: 'One tile has to get rid of mi, and another one of h.', hold: .5, when: () => lab.v.p === 'mile' && now().right, say: '65 mi/h is 29.1 m/s. Two tiles did it: one took away the miles, the other the hours.' },
        { id: 'top', ask: 'Choose 2.0 m^{2}, the area of a table. How much is that in cm^{2}?', hint: 'm^{2} means m times m. How many m do you have to get rid of?', hold: .5, when: () => lab.v.p === 'top' && now().right, say: '2.0 m^{2} is 20,000 cm^{2}, and not 200. There are two m in m^{2}, and each of them needs its own tile.' },
        { id: 'metal', ask: 'Choose 2.7 g/cm^{3}. That is the density of aluminum: 1 cm^{3} of it has a mass of 2.7 g. Change it to kg/m^{3}.', hint: 'Start with the mass. Then count the cm at the bottom. Each of them needs a tile.', hold: .5, when: () => lab.v.p === 'metal' && now().right, say: '2.7 g/cm^{3} is 2,700 kg/m^{3}. A block of 1 m^{3} is as heavy as two small cars.' }
      ],
      height: w => w < 600 ? 330 : 400,
      describe: () => { const q = now(); return 'Given: ' + q.j.has + '. ' + tiles().map((k, i) => { const [big, n, small] = KIND[k], a = U.fix(n) + ' ' + small, b = '1 ' + big; return 'Tile ' + (i + 1) + ': ' + (turned(i) ? b + ' over ' + a : a + ' over ' + b) + '. '; }).join('') + 'Together that is ' + value(q.v) + ' ' + unitOf(q.top, q.low) + '. The goal is ' + q.j.goal + '.'; },
      start() { faces = tiles().map(() => ({ show: 1, face: 0 })); },
      change(k) {
        if (k === 'p') { kept[last] = lab.v.turn; last = lab.v.p; lab.v.turn = kept[last]; lab.ctl.turn.put(lab.v.turn); faces = tiles().map((_, i) => ({ show: 1, face: turned(i) ? 1 : 0 })); shift = null; time = 0; word(); }
        if (k === 'turn') { const bad = Object.keys(lab.v.turn).filter(i => +i >= tiles().length); if (bad.length) { const t = { ...lab.v.turn }; bad.forEach(i => delete t[i]); lab.v.turn = t; lab.ctl.turn.put(t); lab.note('There is no tile ' + (+bad[0] + 1) + ' yet. Lay one down first.', 'no'); } else word(); }
      },
      tick(dt) {
        const calm = L.calm(); let live = false; time += dt; faces.forEach((f, i) => { const to = turned(i) ? 1 : 0; if (calm) { f.show = 1; f.face = to; return; } if (f.show < 1) { f.show = Math.min(1, f.show + dt * 4); live = true; } if (f.face !== to) { f.face += Math.sign(to - f.face) * Math.min(Math.abs(to - f.face), dt * 4); live = true; } });
        return live || !calm && (lab.v.p === 'car' || lab.v.p === 'mile');
      },
      grab: (x, y, w, h) => { const i = plan(w, h).box.findIndex((b, n) => n && x > b.x - 4 && x < b.x + b.w + 4 && y > b.y - 4 && y < b.y + b.h + 4); return i < 0 ? null : i - 1; },
      drag: i => { if (!hold) { hold = true; turn(i); } }, drop: () => { hold = false; },
      draw(g, w, h) {
        const q = now(), { sm, s, box, gap, end, one } = plan(w, h), mid = w / 2, n = tiles().length; D.glow(g, mid, h * .3, w * .55, [90, 110, 220], .2);
        /* the goal */
        row(g, mid, sm ? 17 : h < 330 ? 18 : 22, [[q.j.has, '#fff'], [' = ', '#a9acc2'], [q.right ? value(q.v) : '?', q.right ? MINT : GOLD], [' ' + q.j.goal, q.right ? MINT : GOLD]], sm ? 16 : 18);
        /* the given amount and the tiles */
        const mine = (i, a) => a.filter(t => t.at === i); card(g, box[0], [[L.fix(q.j.v, q.j.v % 1 || lab.v.p === 'top' ? 1 : 0) + ' ', '#fff'], ...split(mine(-1, q.up))], split(mine(-1, q.down)), s, true);
        tiles().forEach((k, i) => {
          const b = box[i + 1], f = faces[i] || { show: 1, face: 0 }, [big, num, small] = KIND[k], flip = f.face > .5, tok = u => q.up.concat(q.down).find(t => t.at === i && t.u === u), a = [[U.fix(num) + ' ', '#fff'], [small, COLOR[small], tok(small).off]], c = [['1 ', '#fff'], [big, COLOR[big], tok(big).off]]; D.text(g, '\u00d7', b.x - gap / 2, b.y + b.h / 2, { a: 'center', s: sm ? 15 : 19, b: 700, c: '#fff' });
          g.save(); g.globalAlpha = f.show; g.translate(0, b.y + b.h / 2 - (1 - f.show) * 9); g.scale(1, Math.max(.04, Math.abs(Math.cos(f.face * Math.PI)))); g.translate(0, -b.y - b.h / 2); card(g, b, flip ? c : a, flip ? a : c, s); g.restore(); if (one) D.text(g, '= 1', b.x + b.w / 2, b.y + b.h + 13, { a: 'center', s: 12.5 });
          /* two small arrows: tap to turn it over */
          const ax = b.x + b.w - (sm ? 7 : 11), ay = b.y + b.h / 2; [-1, 1].forEach(d => { g.beginPath(); g.moveTo(ax, ay + d * 11); g.lineTo(ax - 4, ay + d * 5); g.lineTo(ax + 4, ay + d * 5); g.closePath(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); });
        });
        if (!n) D.text(g, 'Lay down a tile', mid, box[0].y + box[0].h + (sm ? 15 : 18), { a: 'center', s: 13 });
        /* what it gives */
        const y = end + (one ? 52 : sm ? 33 : 35), big = sm ? 22 : h < 330 ? 24 : 28, us = sm ? 15.5 : 18, num = value(q.v), col = q.right ? MINT : '#fff'; if (n) { g.font = '700 ' + big + 'px ' + D.HEAD; const nw = g.measureText('= ' + num).width; g.font = '700 ' + us + 'px ' + D.FONT; const up = joined(q.top) || '1', low = joined(q.low), uw = Math.max(g.measureText(up).width, low ? g.measureText(low).width : 0), x = mid - (nw + 12 + uw) / 2; D.text(g, '= ' + num, x, y, { s: big, b: 700, f: D.HEAD, c: col }); const ux = x + nw + 12 + uw / 2, tone = a => q.right ? MINT : a.length && new Set(a).size === 1 ? COLOR[a[0]] : '#fff'; if (low) { D.text(g, up, ux, y - us * .72, { a: 'center', s: us, b: 700, c: tone(q.top) }); D.text(g, low, ux, y + us * .78, { a: 'center', s: us, b: 700, c: tone(q.low) }); D.line(g, ux - uw / 2 - 4, y, ux + uw / 2 + 4, y, col, 1.5); } else D.text(g, up, ux, y, { a: 'center', s: us + 2, b: 700, c: tone(q.top) }); }
        const y0 = (n ? y + us * 1.55 : box[0].y + box[0].h + 32) + 4, y1 = h - 3, done = lab.memo.t[lab.v.p]; if (y1 - y0 > 58) { if (lab.v.p === 'top') table(g, w, y0, y1, done); else if (lab.v.p === 'metal') block(g, w, y0, y1, done); else road(g, w, y0, y1, lab.v.p === 'car' ? 25 : 65 * 1609 / 3600, done); }
      }
    };
  };

  L.stop({
    id: 'convert', n: 3, title: 'Changing units without fear', why: 'How do you get from miles per hour to meters per second without guessing?', secs: ['1.2'], min: 20,
    gist: 'A fraction such as 1,000 m over 1 km is equal to one. Multiply by it, the right way up, and the old unit cancels.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A screw is 35 mm long. How many meters is that?', ans: .035, unit: 'm', traps: [[35000, 'You went the wrong way. A meter is much longer than a millimeter, so the number must get smaller.'], [.35, 'That would be right for centimeters. Milli means a thousandth.'], [.0035, 'One zero too many. Milli means a thousandth, 10^{\u22123}.']], hint: 'Milli means a thousandth. Divide by 1,000.', steps: ['35 mm = 35 \u00d7 10^{\u22123} m = 0.035 m'] } },

      { t: 'guess', ask: 'In 1999 a spacecraft reached Mars after a trip of nine months, and was lost on the same day. What had gone wrong?', a: 2, options: [
        { t: 'An engine exploded', say: 'The engine was fine. One team had worked with pounds, the other with newtons. Both are units of force, and one pound is about 4.4 newtons. Nobody had changed the units. The spacecraft came too close to Mars and was lost. It had cost more than 100 million dollars.' },
        { t: 'It ran out of fuel', say: 'There was enough fuel. One team had worked with pounds, the other with newtons. Both are units of force, and one pound is about 4.4 newtons. Nobody had changed the units. The spacecraft came too close to Mars and was lost. It had cost more than 100 million dollars.' },
        { t: 'Two teams used different units', say: 'Yes. One team had worked with pounds, the other with newtons. Both are units of force, and one pound is about 4.4 newtons. Nobody had changed the units. The spacecraft came too close to Mars and was lost. It had cost more than 100 million dollars.' }] },

      { t: 'lab', sim: 'tiles', title: 'Tiles that are equal to one', nav: 'The unit tiles', intro: 'Each button lays down a tile, for example 1,000 m over 1 km. Both are the same length, so the tile is equal to one. A unit that stands on top and at the bottom cancels.' },

      { t: 'text', title: 'Multiply by one', verdict: true, body: [
        '<p>1,000 m and 1 km are the same length. So the fraction of the two is equal to <b>one</b>, and multiplying by one changes nothing. The car is just as fast as before. Only the unit is different:</p>',
        '<div class="eq">90 ' + F('km', 'h') + ' \u00d7 ' + F('1,000 m', '1 km') + ' \u00d7 ' + F('1 h', '3,600 s') + ' <span style="white-space:nowrap">= 25.0 ' + F('m', 's') + '</span></div>',
        '<p><b>Which way up?</b> The unit you want to lose must stand once on top and once at the bottom.</p><p><b>Squares and cubes.</b> m^{2} means m \u00d7 m, so you need the tile twice. For m^{3} you need it three times. That is why 1 m^{2} is not 100 cm^{2}, but 100\u00a0\u00d7\u00a0100 = 10,000 cm^{2}.</p><p><b>A quick check.</b> 1 m/s is faster than 1 km/h. So the same speed needs a smaller number in m/s. If your number got larger, a tile was upside down.</p>'] },

      { t: 'sort', title: 'Larger or smaller?', ask: 'You change the unit. What happens to the number? No calculator needed.', cats: ['It gets larger', 'It gets smaller'], miss: 'Which of the two units is the larger one? The larger the unit, the fewer of them you need.', items: [
        ['You change kilometers into meters.', 0, 'Right. A meter is short, so you need more of them.'],
        ['You change seconds into minutes.', 1, 'Right. A minute is long, so you need fewer of them.'],
        ['You change pounds into kilograms.', 1, 'Right. One kilogram is about 2.2 pounds, so you need fewer kilograms.'],
        ['You change m/s into km/h.', 0, 'Right. 1 m/s is 3.6 km/h.'],
        ['You change cm^{2} into m^{2}.', 1, 'Right. It takes 10,000 cm^{2} to fill 1 m^{2}.']] },

      { t: 'example', title: 'A pump', ask: 'The pump of a heating system moves 12 gallons of water per minute. How many liters per second is that? One gallon is 3.785 L.', steps: [
        ['Write the amount as a fraction. The gallons are on top, so the first tile must have the gallon at the bottom.', '12 ' + F('gal', 'min') + ' \u00d7 ' + F('3.785 L', '1 gal') + ' = 45.4 ' + F('L', 'min')],
        ['The minutes are at the bottom, so the next tile must have the minute on top.', '45.4 ' + F('L', 'min') + ' \u00d7 ' + F('1 min', '60 s') + ' = 0.757 ' + F('L', 's')],
        ['Does it make sense? A second is much shorter than a minute, so much less water flows in it. Yes.', '']] },

      { t: 'faded', ask: 'A patient has a mass of 154 lb. The dose of a medicine is 5.0 mg for each kilogram. One kilogram is 2.205 lb.', lines: [
        { line: 'What is the mass of the patient in kilograms?', ans: 154 / 2.205, unit: 'kg', traps: [[154 * 2.205, 'The pounds did not cancel. A kilogram is more than a pound, so you need fewer of them.']], hint: 'Multiply 154 lb by a tile with kg on top and lb at the bottom: 1 kg over 2.205 lb.', steps: ['154 lb \u00d7 ' + F('1 kg', '2.205 lb') + ' = 69.8 kg'] },
        { line: 'How many milligrams of the medicine does the patient get?', ans: 154 / 2.205 * 5, unit: 'mg', traps: [[770, 'You used the pounds. The dose is given for each kilogram.'], [154 / 2.205 / 5, 'You divided. Every kilogram needs 5.0 mg, so multiply.']], hint: '5.0 mg for each kilogram means 5.0 mg/kg. Multiply by the number of kilograms.', steps: ['69.8 kg \u00d7 ' + F('5.0 mg', '1 kg') + ' = 349 mg'] },
        { line: 'How much is that in grams?', ans: 154 / 2.205 * 5 / 1000, unit: 'g', traps: [[154 / 2.205 * 5 * 1000, 'You went the wrong way. A gram is more than a milligram, so the number gets smaller.']], hint: '1 g is 1,000 mg.', steps: ['349 mg \u00d7 ' + F('1 g', '1,000 mg') + ' = 0.349 g'] }] },

      { t: 'practice', make: (r, k) => {
        const n = U.neat, wrong = 'The old unit did not cancel. Turn the fraction over.';
        if (k % 3 === 0) {
          const [what, lo, hi, st, from, to, f, fact, why] = r.pick([['A trail is # long.', 2.4, 9.8, .2, 'km', 'm', 1000, '1 km = 1,000 m', 0], ['A movie takes #.', 84, 152, 4, 'min', 's', 60, '1 min = 60 s', 0], ['A dog has a mass of #.', 18, 95, 1, 'lb', 'kg', 1 / 2.205, '1 kg = 2.205 lb', 0], ['A town is # away.', 6, 90, 2, 'mi', 'km', 1.609, '1 mi = 1.609 km', 0], ['A pipe is # wide.', 1.5, 8, .5, 'in.', 'cm', 2.54, '1 in. = 2.54 cm', 0], ['A tank holds #.', 6, 28, 1, 'gal', 'L', 3.785, '1 gal = 3.785 L', 0], ['A board is # long.', 4, 16, 1, 'ft', 'm', .3048, '1 ft = 0.3048 m', 0], ['A microwave oven runs for #.', 150, 900, 30, 's', 'min', 1 / 60, '1 min = 60 s', 0]]), v = r.step(lo, hi, st), ans = v * f, one = f < 1 && from !== 'ft' ? [1, to, n(1 / f, 4), from] : [n(f, 4), to, 1, from];
          return { ask: what.replace('#', n(v) + ' ' + from) + ' How much is that in ' + { m: 'meters', s: 'seconds', kg: 'kilograms', km: 'kilometers', cm: 'centimeters', L: 'liters', min: 'minutes' }[to] + '? (' + fact + ')', ans, unit: to, traps: [[v / f, wrong], [v + (f > 1 || from === 'ft' ? f : 1 / f), 'You added. Multiply by a fraction that is equal to one.']].filter(q => Math.abs(q[0] / ans - 1) > .04), hint: 'Multiply by a fraction with ' + to + ' on top and ' + from + ' at the bottom.', steps: [n(v) + ' ' + from + ' \u00d7 ' + F(one[0] + ' ' + one[1], one[2] + ' ' + one[3]) + ' = ' + n(ans) + ' ' + to] };
        }
        if (k % 3 === 1) {
          const [what, lo, hi, st, a, b, c, d, fa, fb, ta, tb] = r.pick([['A cyclist rides at #.', 14, 44, 2, 'km', 'h', 'm', 's', 1000, 3600, F('1,000 m', '1 km'), F('1 h', '3,600 s')], ['A train runs at #.', 80, 290, 10, 'km', 'h', 'm', 's', 1000, 3600, F('1,000 m', '1 km'), F('1 h', '3,600 s')], ['A truck drives at #.', 25, 70, 5, 'mi', 'h', 'm', 's', 1609, 3600, F('1,609 m', '1 mi'), F('1 h', '3,600 s')], ['A fan blows the air out at #.', 3, 14, .5, 'm', 's', 'km', 'h', .001, 1 / 3600, F('1 km', '1,000 m'), F('3,600 s', '1 h')], ['A garden hose delivers #.', 4, 14, 1, 'gal', 'min', 'L', 's', 3.785, 60, F('3.785 L', '1 gal'), F('1 min', '60 s')], ['An elevator moves up at #.', 1.5, 6, .5, 'm', 's', 'km', 'h', .001, 1 / 3600, F('1 km', '1,000 m'), F('3,600 s', '1 h')]]), v = r.step(lo, hi, st), ans = v * fa / fb, fact = a === 'mi' ? '1 mi = 1,609 m, 1 h = 3,600 s' : a === 'gal' ? '1 gal = 3.785 L, 1 min = 60 s' : '1 km = 1,000 m, 1 h = 3,600 s';
          return { ask: what.replace('#', n(v) + ' ' + a + '/' + b) + ' How much is that in ' + c + '/' + d + '? (' + fact + ')', ans, unit: c + '/' + d, traps: [[v * fa, 'You changed the ' + a + ' into ' + c + ', but it is still per ' + b + '. Change the time too.'], [v * fa * fb, 'The ' + b + ' did not cancel. It is at the bottom, so the fraction needs it on top.'], [v / fa * fb, 'Both fractions were upside down.'], [v / fb, 'You changed the time, but not the ' + a + '.']], hint: 'You need two fractions: one with ' + a + ' at the bottom, and one with ' + b + ' on top.', steps: [n(v) + ' ' + F(a, b) + ' \u00d7 ' + ta + ' \u00d7 ' + tb, '= ' + n(ans) + ' ' + c + '/' + d] };
        }
        const [what, lo, hi, st, from, to, one, p, tile, fact, up] = r.pick([['A window has an area of #.', .6, 3.2, .2, 'm^{2}', 'cm^{2}', 100, 2, F('100 cm', '1 m'), '1 m = 100 cm', 1], ['A phone screen has an area of #.', 86, 118, 2, 'cm^{2}', 'm^{2}', 100, 2, F('1 m', '100 cm'), '1 m = 100 cm', 0], ['A room has a floor of #.', 90, 260, 10, 'ft^{2}', 'm^{2}', 1 / .3048, 2, F('0.3048 m', '1 ft'), '1 ft = 0.3048 m', 0], ['A filter has an area of #.', 200, 480, 20, 'in.^{2}', 'cm^{2}', 2.54, 2, F('2.54 cm', '1 in.'), '1 in. = 2.54 cm', 1], ['A fish tank holds # of water.', .06, .3, .02, 'm^{3}', 'cm^{3}', 100, 3, F('100 cm', '1 m'), '1 m = 100 cm', 1], ['A metal has a density of #.', 2.6, 11.4, .2, 'g/cm^{3}', 'kg/m^{3}', 0, 3, '', '1 m = 100 cm, 1 kg = 1,000 g', 1]]), v = r.step(lo, hi, st), dens = !one, f = dens ? 1000 : up ? one ** p : one ** -p, ans = v * f, name = p === 2 ? 'twice' : 'three times';
        return dens ? { ask: what.replace('#', n(v) + ' ' + from) + ' How much is that in ' + to + '? (' + fact + ')', ans, unit: to, traps: [[v * 100 / 1000, 'You used the fraction with cm and m only once. There are three cm in cm^{3}.'], [v / 1000, 'You changed g into kg, but not cm^{3} into m^{3}.'], [v * 1e6, 'You changed cm^{3} into m^{3}, but not g into kg.']], hint: 'One fraction for g, and three fractions for cm^{3}.', steps: [n(v) + ' ' + F('g', 'cm^{3}') + ' \u00d7 ' + F('1 kg', '1,000 g') + ' \u00d7 ' + F('100 cm', '1 m') + ' \u00d7 ' + F('100 cm', '1 m') + ' \u00d7 ' + F('100 cm', '1 m'), '= ' + n(ans) + ' ' + to] }
          : { ask: what.replace('#', n(v) + ' ' + from) + ' How much is that in ' + to + '? (' + fact + ')', ans, unit: to, sci: false, traps: [[up ? v * one : v / one, 'You used the fraction only once. The unit has a small ' + p + ', so you need it ' + name + '.'], [v / f, 'The old unit did not cancel. Turn the fractions over.'], [up ? v * one * p : from === 'ft^{2}' ? v / one * p : v / (one * p), 'The small ' + p + ' means multiply by the fraction ' + name + ', not times ' + p + '.']].filter(q => Math.abs(q[0] / ans - 1) > .04), hint: 'The unit has a small ' + p + '. So you need the fraction ' + name + '.', steps: [n(v) + ' ' + from + Array(p + 1).join(' \u00d7 ' + tile), '= ' + n(ans) + ' ' + to] };
      } },

      { t: 'check', qs: [
        { ask: 'You want to change 300 s into minutes. Which fraction do you multiply by?', a: 1, options: [[F('60 s', '1 min'), 'Then you have seconds times seconds on top. Nothing cancels.'], [F('1 min', '60 s'), 'Right. The seconds cancel, and 300 s is 5 min.'], [F('60 min', '1 s'), '60 min and 1 s are not the same time. This fraction is not equal to one.']] },
        { ask: 'How many square centimeters are in one square meter?', a: 2, options: [['100', 'That is how many centimeters are in one meter. An area has a length and a width.'], ['1,000', 'Draw a square that is 100 cm long and 100 cm wide. How many small squares are in it?'], ['10,000', 'Right. 100 rows with 100 small squares each.']] },
        { ask: 'A runner moves at 5 m/s. Which speed in km/h can be right? Decide without a calculator.', a: 0, options: [['18 km/h', 'Right. 1 m/s is faster than 1 km/h, so the number in km/h has to be larger.'], ['5 km/h', 'Then 1 m/s and 1 km/h would be the same. Which one is faster?'], ['1.4 km/h', 'You need more than 5, because 1 km/h is slower than 1 m/s.']] },
        { ask: 'Why are you allowed to multiply a speed by 1 h over 3,600 s?', a: 0, options: [['Because 1 h and 3,600 s are the same time, so the fraction is equal to one', 'Right. Multiplying by one changes the unit, but not the speed.'], ['Because it makes the number smaller, and m/s is always the smaller number', 'It does get smaller, but that is not the reason. You could not multiply by one half.'], ['Because hours and seconds are both units of time', '1 h and 60 s are also both times. But they are not equal, so that fraction would change the speed.']] }] },

      { t: 'book', secs: ['1.2'], look: ['The worked example about a drive home. Which fractions does it use, and which way up are they?', 'How the book checks at the end that the answer makes sense.'], q: { ask: 'You drive 10.0 km in 20.0 min. What is your average speed in m/s?', ans: 10000 / 1200, unit: 'm/s', traps: [[.5, 'That is in km per minute. Change both units.'], [30, 'That is right in km/h. The question asks for m/s.'], [500, 'That is in meters per minute. Change the minutes into seconds.'], [10000 / 20 / 3600, 'You divided by 3,600, but that is for hours. A minute has 60 s.']], hint: 'First write the distance in meters and the time in seconds. Then divide.', steps: ['10.0 km = 10,000 m and 20.0 min = 1,200 s', F('10,000 m', '1,200 s') + ' = 8.33 m/s'] } },

      { t: 'tell', ask: 'A friend wants to change 50 km/h into m/s and does not know whether to multiply or to divide by 3,600. How do you explain it?', model: 'You always multiply by fractions that are equal to one, so you never have to guess. The hours are at the bottom of km/h, so the hour has to be on top in the fraction: 1 h over 3,600 s. Then the hours cancel and the seconds stay at the bottom. For the kilometers you use 1,000 m over 1 km. At the end you check: 1 m/s is faster than 1 km/h, so the number has to get smaller.', points: ['Multiply by fractions that are equal to one.', 'The old unit has to stand once on top and once at the bottom, so that it cancels.', 'Check whether the number should get larger or smaller.'] }
    ]
  });
})();
