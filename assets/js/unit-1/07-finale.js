/* The finale. Two sticks, a shadow and a long way: that is enough to measure the whole Earth. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u1, F = L.frac, GOLD = D.c.gold, MINT = D.c.mint, WAY = 40008, ERR = .3, RAD = Math.PI / 180;
  /* cities almost straight north of the first stick, with their distance in km */
  const CITY = [[790, 'Alexandria'], [1760, 'Ankara'], [2930, 'Kyiv'], [3980, 'St. Petersburg'], [4990, 'Murmansk']], km = x => U.fix(x) + '\u00a0km', angleAt = d => d / WAY * 360, near = (a, b, k) => Math.abs(a / b - 1) < (k || .04);

  /* for the report */
  U.earthRows = m => [m.mine ? ['The distance around the Earth, with two sticks ' + km(m.base || 800) + ' apart', km(m.mine), km(WAY)] : null, m.width ? ['Straight through the Earth', km(m.width), '12,735\u00a0km'] : null].filter(Boolean);

  L.sims.sticks = lab => {
    const M = lab.memo; M.r = M.r || []; let time = 0, blink = 0, ring = 0, ball = null;
    const from = r => r[0] * 360 / r[1], last = () => { const r = M.r[M.r.length - 1]; return r && r[0] === lab.v.d ? r : null; }, row = () => { const q = []; for (let i = M.r.length - 1; i >= 0 && M.r[i][0] === lab.v.d && q.length < 5; i--) q.push(M.r[i]); return q; }, span = q => { const a = q.map(from); return [Math.min(...a), Math.max(...a)]; }, did = id => !!M.t[id], at100 = () => M.r.filter((q, i) => q[0] === 100 && i >= (M.mark || 0));
    const read = () => {
      const once = () => [lab.v.d, +(angleAt(lab.v.d) + Math.max(-ERR, Math.min(ERR, L.gauss(lab.rnd) * .19))).toFixed(lab.v.d < 400 ? 2 : 1)], four = at100(), wide = q => { const s = span(q); return s[1] - s[0]; }; let r = once();
      /* five results that agree only by luck would hide what a small angle does: then the fifth reading is taken again */
      if (did('way') && !did('jump') && r[0] === 100 && four.length === 4) for (let t = 0; t < 99 && wide([...four, r]) < 10000; t++) r = once();
      M.r.push(r); if (M.r.length > 60) { M.r.shift(); if (M.mark) M.mark--; } blink = 1; lab.save(); lab.note(''); if (!did('first') && r[0] === 800) { M.first = r[1]; lab.hit('first'); }
      if (did('way') && !did('jump')) { if (at100().length > 4) { M.jump = span(at100()); lab.hit('jump'); } } else if (did('jump') && !did('good')) { const q = row(), s = span(q); if (q.length > 4 && s[1] - s[0] < 1000 && lab.v.d < 1800) lab.note('Five results close together, but with this angle that was luck. Read on, and they jump again. Where does it work every time?', 'no'); else if (q.length > 4 && s[1] - s[0] < 1000) { M.good = Math.round((s[1] - s[0]) / 10) * 10; M.far = lab.v.d; lab.hit('good'); } } if (M.t.way && !did('good')) lab.drawTasks();
    };
    const test = () => {
      const x = lab.v.said, r = last(), no = t => lab.note(t, 'no'); if (!x) return no('Type your result first.');
      if (!did('way')) {
        if (!did('first')) return no('Put the second stick 800 km away and read its shadow first.'); if (!r || r[0] < 700) return no('Put the second stick 800 km away again, and read its shadow.'); const [d, a] = r, own = from(r);
        if (near(x, WAY, .06)) { M.mine = x; M.base = d; M.mark = M.r.length; ring = .001; lab.save(); lab.note('360\u00b0 \u00f7 ' + L.fix(a, 1) + '\u00b0 = ' + L.fix(360 / a, 1) + '. So the whole distance is ' + L.fix(360 / a, 1) + ' times ' + km(d) + '.', 'ok'); lab.hit('way'); return; }
        if (near(x, own / 2)) return no('You took 180\u00b0. Once around the whole Earth is 360\u00b0.'); if (near(x, d * a / 360)) return no('Your fraction is upside down. The distance around the Earth must be much longer than ' + km(d) + '.'); if (near(x, 360 / a)) return no('That is how often the angle fits into the whole circle. Each time you walk ' + km(d) + '.'); if (near(x, d * a)) return no('You multiplied by the angle. First find how often the angle fits into 360\u00b0.'); if (near(x, d / a)) return no('That is the distance for one degree. The whole circle has 360 of them.'); if (near(x, WAY / Math.PI)) return no('That is the distance straight through the Earth. The question asks for the distance around it.'); if (x > 30000 && x < 50000) return no('You are close, but the angle in the picture gives something else. Work it out once more.'); return no('Not yet. How many times does your angle fit into 360\u00b0? That many times you have to go ' + km(d) + '.');
      }
      if (did('good') && !did('wide')) {
        if (near(x, WAY / Math.PI, .06)) { M.width = x; lab.save(); lab.note('40,008 km \u00f7 \u03c0 = 12,735 km.', 'ok'); lab.hit('wide'); return; } if (near(x, WAY / 2 / Math.PI)) return no('That is the distance from the surface to the center, the radius. The diameter is twice as long.'); if (near(x, WAY * Math.PI, .06) || x >= 59000) return no('You multiplied by \u03c0. The distance straight through must be shorter than the distance around.'); if (near(x, WAY / 2)) return no('Half the distance around still follows the curved surface. The diameter goes straight through the middle.'); if (near(x, WAY, .06)) return no('That is the distance around. Now you need the distance straight through.'); return no('Not yet. The distance around a circle is \u03c0 times its diameter.');
      }
      no(did('wide') ? 'You have found both numbers already.' : 'You have typed the right number already. The next task needs only the shadow.');
    };
    /* where everything goes: the Earth on the left, the place with the second stick, and below or beside it the results */
    const plan = (w, h) => { const sm = w < 600, low = h < 330, r = sm ? low ? 60 : 70 : low ? 104 : Math.min(158, w * .22), cx = r + (sm ? 9 : low ? 20 : 26), cy = sm ? r + 22 : low ? h / 2 + 4 : h / 2 + 2, px = cx + r + (sm ? 44 : low ? 84 : 96), pw = sm ? w - px - 6 : low ? (w - px - 18) * .47 : w - px - 12, ph = sm ? 2 * r + 38 : low ? h - 16 : 202; return { sm, low, r, cx, cy, px, py: sm ? 6 : 8, pw, ph, gx: sm ? 0 : low ? px + pw + 8 : px, gy: sm ? ph + 12 : low ? 8 : ph + 16, gw: sm ? w : low ? w - px - pw - 14 : pw, gh: sm ? h - ph - 14 : low ? h - 16 : h - ph - 24, len: sm ? 14 : low ? 18 : 24 }; };
    /* the globe is drawn once and kept as a picture. In June the north pole leans toward the Sun, so the Sun stands above Egypt and not above the equator */
    const globe = (g, x, y, r) => { const k = Math.min(2.5, window.devicePixelRatio || 1), s = Math.ceil(r * 2.8), key = r + '|' + k; if (!ball || ball.key !== key) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = s * k; q.scale(k, k); q.translate(s / 2, s / 2); q.rotate(23.5 * RAD); U.earth(q, 0, 0, r, { lon: -57, lat: 0, sun: -23.5 * RAD, half: true }); ball = { key, c }; } g.drawImage(ball.c, x - s / 2, y - s / 2, s, s); };
    const spot = (p, a, out) => [p.cx + (p.r + out) * Math.cos(a), p.cy - (p.r + out) * Math.sin(a)];

    /* ---- the place where the second stick stands ---- */
    const place = (g, p, deg, r) => {
      const { px: x, py: y, pw: w, ph: h, sm, low } = p, base = y + h - (sm ? 26 : 34), H = Math.min(h * (sm ? .43 : .44), w * .4), bx = x + w * .56, a = deg * RAD, tip = [bx, base - H], end = bx - H * Math.tan(a); g.save(); g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, 8); else g.rect(x, y, w, h); g.clip(); g.fillStyle = D.fade(g, 0, y, 0, base, ['#3f86cf', '#8cc0ea', '#dcebf5']); g.fillRect(x, y, w, h);
      /* the Sun, its rays, and the ground */
      const reach = Math.min((tip[1] - y - (sm ? 15 : 20)) / Math.cos(a), (x + w - bx - (sm ? 15 : 20)) / Math.max(.001, Math.sin(a))), sx = bx + Math.sin(a) * reach, sy = tip[1] - Math.cos(a) * reach; D.glow(g, sx, sy, h * .5, [255, 246, 205], .95); const sand = lab.v.d < 1500; g.fillStyle = sand ? 'rgba(196,164,112,.55)' : 'rgba(98,140,92,.6)'; g.beginPath(); g.moveTo(x, base); for (let i = 0; i <= 20; i++) g.lineTo(x + w * i / 20, base - 5 - (sm ? 5 : 8) * (1 + Math.sin(i * .55 + 1))); g.lineTo(x + w, base); g.fill(); g.fillStyle = D.fade(g, 0, base, 0, y + h, sand ? ['#e6c68f', '#b98d54'] : ['#a9c27e', '#86a55c']); g.fillRect(x, base, w, y + h - base);
      [-1.5, -1, -.5, .5, 1, 1.5].forEach(k => { const gx = end + k * w * .3, up = base - y; D.line(g, gx, base, gx + up * Math.tan(a), y, 'rgba(255,250,215,.42)', 1.3); }); D.dot(g, sx, sy, sm ? 8 : 11, '#fffbe2'); D.line(g, sx, sy, end, base, '#fff6b8', 2); D.line(g, sx, sy, end, base, 'rgba(230,160,40,.5)', .8);
      /* the shadow has a soft end, because the Sun is not a point */
      const soft = Math.max(3, H * .012 / Math.cos(a) ** 2), th = sm ? 5 : 7; g.fillStyle = D.fade(g, end - soft, 0, end + soft, 0, ['rgba(70,45,20,0)', 'rgba(70,45,20,.78)']); g.fillRect(end - soft, base + 1, bx - end + soft, th); g.fillStyle = D.fade(g, bx - 4, 0, bx + 4, 0, ['#8a5a34', '#c99263', '#6d4426']); g.fillRect(bx - (sm ? 2.5 : 3.5), base - H, sm ? 5 : 7, H + 3);
      /* the angle between the stick and the ray */
      const R = H * .62; g.beginPath(); g.moveTo(...tip); g.arc(tip[0], tip[1], R, Math.PI / 2, Math.PI / 2 + a); g.closePath(); g.fillStyle = 'rgba(214,122,0,.38)'; g.fill(); g.beginPath(); g.arc(tip[0], tip[1], R, Math.PI / 2, Math.PI / 2 + a); g.strokeStyle = '#b05c00'; g.lineWidth = 2; g.stroke(); g.restore(); D.box(g, x, y, w, h, 8, null, '#4a5578', 1.2);
      const t = r ? L.fix(r[1], r[0] < 400 ? 2 : 1) + '\u00b0' : '?', tight = w < 175, s = (tight ? 18 : sm || low ? 22 : 28) * (1 + .12 * blink), town = CITY.find(q => Math.abs(q[0] - lab.v.d) < 45), city = town && !(tight && town[1].length > 11) ? town[1] : ''; D.text(g, t, Math.max(x + 5 + s * .47 * t.length, bx - H * .56 * Math.tan(a) - (sm ? 9 : 12)), base - H * .44, { a: 'right', s, b: 700, f: D.HEAD, c: '#fff', halo: '#1c3a5e' });
      D.text(g, km(lab.v.d) + (tight && city ? '' : ' north') + (city ? ': ' + city : ''), x + w / 2, base + (sm ? 17 : 21), { a: 'center', s: sm || low ? 12.5 : 14, b: 700, c: '#3a220c', max: w - 14 });
    };
    /* ---- what the readings say ---- */
    const board = (g, p, r) => {
      const { gx: x, gy: y, gw: w, gh: h, sm, low } = p;
      if (!did('way')) {
        /* one part and the whole: the same step twice */
        const c = x + w * .5, y1 = y + h * (sm ? .28 : .3), y2 = y + h * (sm ? .68 : .66), s = sm ? 20 : low ? 20 : 24, dx = Math.min(w * .2, sm ? 74 : 80); [[y1, r ? L.fix(r[1], r[0] < 400 ? 2 : 1) + '\u00b0' : '?\u00b0', km(lab.v.d), 'one slice'], [y2, '360\u00b0', '? km', 'the whole Earth']].forEach(([yy, a, b, t], i) => { D.text(g, a, c - dx - 14, yy, { a: 'center', s, b: 700, f: D.HEAD, c: GOLD }); D.arrow(g, c - 26, yy, c + 22, yy, '#8a90aa', 1.8); D.text(g, b, low && !sm ? c + 29 : c + dx + 16, yy, { a: low && !sm ? 'left' : 'center', s, b: 700, f: D.HEAD, c: i ? '#fff' : MINT, max: low && !sm ? w * .5 - 30 : w * .36 }); D.text(g, t, c, yy + s * .5 + 11, { a: 'center', s: 12.5 }); }); return;
      }
      const lo = 20000, hi = 70000, o = { x: x + (sm ? 54 : 52), y: y + (sm ? 21 : 24), w: w - (sm ? 76 : 72), h: h - (sm ? 57 : 64) }, X = d => o.x + d / 5000 * o.w, Y = v => o.y + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * o.h; D.text(g, 'distance around, in km', x + (sm ? 8 : 2), y + (sm ? 7 : 8), { s: 12.5, b: 600, c: '#c6c9da' });
      [20000, 40000, 60000].forEach(v => { D.line(g, o.x, Y(v), o.x + o.w, Y(v), '#23273a', 1); D.text(g, U.fix(v), o.x - 5, Y(v), { a: 'right', s: 12.5 }); }); [0, 1000, 2000, 3000, 4000, 5000].forEach(v => { if (v % 2000 && (low || w < 260) && v !== 5000) return; if (v === 4000 && w < 240) return; D.line(g, X(v), o.y + o.h, X(v), o.y + o.h + 4, '#767c99', 1); D.text(g, U.fix(v), X(v), o.y + o.h + 14, { a: 'center', s: 12.5 }); }); D.line(g, o.x, o.y + o.h, o.x + o.w, o.y + o.h, '#767c99', 1.2); D.text(g, sm ? 'distance between the sticks, in km' : 'between the sticks, in km', o.x + o.w / 2, o.y + o.h + 30, { a: 'center', s: 12.5, b: 600, c: '#c6c9da' });
      if (did('good')) { D.line(g, o.x, Y(WAY), o.x + o.w, Y(WAY), MINT, 1.6, [6, 4]); D.text(g, 'true: 40,008', o.x + o.w - 4, Y(WAY) - 15, { a: 'right', s: 12.5, b: 700, c: MINT, halo: '#090b13' }); } M.r.forEach((q, i) => { const now = i === M.r.length - 1, v = from(q), out = v > hi; D.dot(g, X(q[0]), Y(v), now ? 4.6 : 3.4, now ? '#fff' : 'rgba(255,200,87,.8)'); if (now) D.ring(g, X(q[0]), Y(v), 7 + 5 * blink, GOLD, 1.8); if (out) D.arrow(g, X(q[0]), Y(v) - 1, X(q[0]), Y(v) - 9, GOLD, 1.4); });
    };
    return {
      controls: [
        { k: 'd', name: 'From stick to stick', min: 100, max: 5000, step: 100, def: 2000, unit: 'km', show: v => km(v) }, { k: 'go', type: 'button', name: 'Read the shadow', main: true, press: read },
        { k: 'said', name: 'Your result', min: 0, max: 60000, step: 10, jump: 100, def: 0, unit: 'km', dec: 0, typed: true }, { k: 'try', type: 'button', name: 'Check my result', press: test }],
      meters: [{ name: 'Angle of the shadow', val: () => { const r = last(); return r ? L.fix(r[1], r[0] < 400 ? 2 : 1) + '\u00b0' : '\u2013'; } }, { name: 'Distance around, from this angle', val: () => { const r = last(); return did('way') && r ? km(+from(r).toPrecision(3)) : did('way') ? '\u2013' : '?'; } }],
      tasks: [
        { id: 'first', ask: 'Put the second stick 800 km away, and read its shadow.', say: () => 'The angle of the shadow is ' + L.fix(M.first || 7.2, 1) + '\u00b0. That is the angle between the stick and the sunlight. The slice of the Earth between the two sticks has the same angle, because all rays of the Sun are parallel.' },
        { id: 'way', ask: 'How far is it around the whole Earth? Work it out on paper, type it in, and check it.', hint: 'The two sticks cut one slice out of the Earth, like a slice of a cake. The whole cake has 360\u00b0. How many slices is that? Each slice has 800 km of edge.', say: () => km(M.mine || 40000) + ' around: you have just measured the Earth. It took two sticks, one shadow and a long walk.' },
        { id: 'jump', ask: 'Now put the second stick only 100 km away and read the shadow five times. From now on the computer does the arithmetic. What happens to the results?', count: () => Math.min(5, at100().length) + ' of 5', say: () => 'They jump from ' + km(Math.round((M.jump || [30000])[0] / 100) * 100) + ' to ' + km(Math.round((M.jump || [0, 60000])[1] / 100) * 100) + '. The angle is only 0.9\u00b0, and each reading can be off by 0.3\u00b0. That is a third of it.' },
        { id: 'good', ask: 'How can you do better with the same sticks? Get five results in a row that differ by less than 1,000 km.', hint: 'You cannot read the angle better than to 0.3\u00b0. But you can make the angle larger.', count: () => did('jump') ? (q => q.length + ' of 5' + (q.length > 4 ? ', but they differ by ' + km(Math.round((s => s[1] - s[0])(span(q)) / 100) * 100) : ''))(row()) : '0 of 5', say: () => 'Your five results differ by only ' + km(M.good || 500) + '. The angle is large now, so the same 0.3\u00b0 hardly matters. The true distance around the Earth is 40,008 km.' },
        { id: 'wide', ask: 'How far is it straight through the Earth, from one side to the other? Work out the diameter, type it in, and check it.', hint: 'The distance around a circle is \u03c0 times its diameter.', say: 'About 12,700 km straight through the Earth. The deepest hole ever drilled goes down only about 12 km, and still you know it.' }
      ],
      height: w => w < 600 ? 330 : 400,
      describe: () => { const r = last(); return 'The Earth in sunlight. The first stick has no shadow. The second one stands ' + km(lab.v.d) + ' farther north. ' + (r ? 'The angle of its shadow is ' + r[1] + ' degrees. ' : 'Its shadow has not been read yet. ') + (did('way') && r ? 'That gives ' + km(+from(r).toPrecision(3)) + ' for the distance around the Earth.' : ''); },
      start() { ring = did('way') ? 1 : 0; },
      change(k, hand) { if (k === 'd' && hand) { lab.note(''); if (did('jump') && !did('good')) lab.drawTasks(); } },
      tick(dt) { if (blink > 0) blink = Math.max(0, blink - dt * 3); if (L.calm()) { ring = did('way') ? 1 : 0; return blink > 0; } time += dt; if (ring > 0 && ring < 1) ring = Math.min(1, ring + dt / 3.2); return true; },
      grab: (x, y, w, h, reach) => { const p = plan(w, h), a = angleAt(lab.v.d) * RAD, [sx, sy] = spot(p, a, p.len * .6); return Math.hypot(x - sx, y - sy) < reach + 6 ? 'stick' : null; },
      drag: (q, x, y, w, h) => { const p = plan(w, h), a = Math.atan2(p.cy - y, x - p.cx) / RAD, d = Math.round(Math.max(100, Math.min(5000, a / 360 * WAY)) / 100) * 100; if (d !== lab.v.d) lab.set('d', d, true); },
      draw(g, w, h) {
        const p = plan(w, h), { sm, low, r, cx, cy, px, len } = p, deg = angleAt(lab.v.d), a = deg * RAD, rd = last(); g.fillStyle = '#05060d'; g.fillRect(0, 0, w, h); D.stars(g, Math.min(w, px), sm ? p.ph + 8 : h, sm ? 40 : 90, 'sticks'); D.glow(g, px, cy - r * .3, r * 1.5, [255, 240, 190], .12); globe(g, cx, cy, r);
        /* sunlight: parallel rays from the right, that end where they meet the ground */
        const ray = (yy, c, wd, stop) => { const dy = yy - cy, x0 = stop || (Math.abs(dy) < r ? cx + Math.sqrt(r * r - dy * dy) : null); if (x0 == null || x0 > px - 6) return; const far = px - 3; D.line(g, far, yy, x0, yy, c, wd); if (!L.calm()) for (let i = 0; i < 3; i++) { const u = ((time * .42 + i / 3 + yy * .013) % 1 + 1) % 1, q = far + (x0 - far) * u; D.line(g, q, yy, Math.max(x0, q - 9), yy, 'rgba(255,250,215,' + (.75 * Math.sin(u * Math.PI)) + ')', wd + .8); } }; const yt = cy - (r + len) * Math.sin(a); for (let k = -5; k <= 6; k++) { const yy = cy - k * r * .165; if (Math.abs(yy - yt) > 7 && k) ray(yy, 'rgba(255,236,170,.32)', 1); }
        ray(cy, 'rgba(255,226,130,.95)', 1.8, cx + r + len); ray(yt, 'rgba(255,226,130,.95)', 1.8, Math.abs(yt - cy) < r ? 0 : cx);
        /* once the first result is right: how often the part fits into the whole */
        if (ring > 0) { const n = 360 / deg, show = n * Math.min(1, ring); for (let i = 0; i < show; i++) { const a1 = i * deg * RAD, a2 = Math.min(Math.min(show, i + 1), n) * deg * RAD, gap = Math.min(1.2 / r, a * .18); if (a2 - a1 < 2.2 * gap) continue; g.beginPath(); g.arc(cx, cy, r + (sm ? 4 : 6), -a2 + gap, -a1 - gap); g.strokeStyle = i % 2 ? 'rgba(125,240,178,.85)' : 'rgba(125,240,178,.5)'; g.lineWidth = sm ? 2.4 : 3.4; g.stroke(); } }
        else { g.beginPath(); g.arc(cx, cy, r + (sm ? 3 : 4), -a, 0); g.strokeStyle = MINT; g.lineWidth = sm ? 2.4 : 3.4; g.stroke(); }
        /* the slice between the sticks, cut open down to the center. The angle there is the same as the angle of the shadow */
        const R = r * .5, slice = (a1, a2, rr) => { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, rr, -a2, -a1); g.closePath(); }, hot = g.createRadialGradient(cx, cy, 0, cx, cy, r); [[0, '#fff8d8'], [.19, '#ffe79a'], [.21, '#ffc95c'], [.54, '#ff9a35'], [.56, '#d8622a'], [.95, '#8a3519'], [1, '#54301c']].forEach(q => hot.addColorStop(...q));
        if (ring > 0) { const n = 360 / deg, show = Math.floor(n * Math.min(1, ring)); g.beginPath(); for (let i = 2; i <= show; i++) { g.moveTo(cx, cy); g.lineTo(...spot(p, i * a, 0)); } g.strokeStyle = 'rgba(190,255,220,' + Math.min(.3, 6 / n) + ')'; g.lineWidth = 1; g.stroke(); }
        slice(0, a, r); g.fillStyle = hot; g.fill(); [0, a].forEach(q => D.line(g, cx, cy, ...spot(p, q, 0), 'rgba(255,240,200,.95)', 1.4)); g.beginPath(); g.arc(cx, cy, R, -a, 0); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); D.dot(g, cx, cy, 3, '#fff'); D.text(g, rd ? L.fix(rd[1], rd[0] < 400 ? 2 : 1) + '\u00b0' : '?', cx + R, cy + (sm ? 14 : 17), { a: 'center', s: sm ? 14 : 17, b: 700, c: '#ffd98a', halo: '#07132b' });
        /* the shadow on the ground, then the two sticks */
        const reachA = Math.asin(Math.min(1, (r + len) * Math.sin(a) / r)); g.beginPath(); g.arc(cx, cy, r, -reachA, -a); g.strokeStyle = '#0a0d1a'; g.lineWidth = sm ? 3.5 : 5; g.stroke(); [0, a].forEach((q, i) => { const [x1, y1] = spot(p, q, 0), [x2, y2] = spot(p, q, len); D.line(g, x1, y1, x2, y2, '#1a0f06', sm ? 5 : 7); D.line(g, x1, y1, x2, y2, i ? '#ffb36b' : '#fff', sm ? 3 : 4); if (i) D.ring(g, (x1 + x2) / 2, (y1 + y2) / 2, len * .95, 'rgba(255,179,107,.45)', 1.2, [3, 3]); });
        D.text(g, 'sticks not to scale', sm ? 8 : 10, sm ? p.ph - 1 : h - 10, { s: 12.5, c: '#a3a8be', halo: '#05060d' });
        if (!sm) D.text(g, 'no shadow', cx + r + 9, cy + 16, { s: 12.5, b: 600, c: '#e8eaf5', halo: '#05060d' }); place(g, p, deg, rd); board(g, p, rd);
      }
    };
  };

  L.stop({
    id: 'finale', last: true, title: 'Measure the Earth with two sticks', why: 'How big is the Earth, and how can you find out without leaving it?', min: 30,
    gist: 'The angle of a shadow and one long distance give the size of the whole Earth. The larger the angle, the less a small error matters.',
    blocks: [
      { t: 'lab', sim: 'sticks', title: 'Two sticks and a shadow', intro: 'At noon on one day in June, the Sun stands straight above a stick in the south of Egypt. The stick has no shadow. At the same moment a second stick, farther north, does have one. Drag it, or move it with the slider. The sticks in the picture are much too tall, so that you can see them.' },

      { t: 'text', title: 'One angle is enough', body: [
        '<p>The Sun is so far away that its rays arrive <b>parallel</b>. So the angle of the shadow is the same as the angle of the slice between the two sticks, down at the center of the Earth. Count how many of these slices make the whole Earth:</p>',
        '<div class="eq">distance around = distance between the sticks \u00d7 ' + F('360\u00b0', 'angle') + '</div><div class="eq">800 km \u00d7 ' + F('360\u00b0', '7.2\u00b0') + ' = 40,000 km</div>',
        '<p>More than 2,200 years ago Eratosthenes, the head of the library of Alexandria, did this with a shadow in his city. His result was 250,000 stadia. The stadion was a Greek unit of length, and today nobody knows exactly how long it was. So nobody can say how close he came. A number needs its unit.</p>',
        '<p>Why is a large distance better? The Sun is not a point, so the end of every shadow is a little blurred. You can read the angle only to about 0.3\u00b0. At 100 km that is a third of the angle. At 5,000 km the angle is 45\u00b0, and 0.3\u00b0 is less than 1% of it. What counts is the <b>percent uncertainty</b>.</p>'] },

      { t: 'faded', title: 'The same trick on Mars', ask: 'Two landers stand on Mars, 1,000 km apart, one straight north of the other. At noon the Sun stands straight above the first one. At the second one the angle of the shadow is 16.9\u00b0.', lines: [
        { line: 'How many times does this angle fit into the whole circle?', ans: 360 / 16.9, unit: 'times', traps: [[180 / 16.9, 'You took 180\u00b0. The whole circle has 360\u00b0.'], [16.9 / 360, 'That is upside down. Divide 360\u00b0 by the angle.']], hint: 'The whole circle has 360\u00b0. Divide it by the angle.', steps: ['360\u00b0 \u00f7 16.9\u00b0 = 21.3'] },
        { line: 'How far is it around Mars?', ans: 360 / 16.9 * 1000, unit: 'km', traps: [[1000 / (360 / 16.9), 'You divided. The whole distance is 21.3 times as long as the part.'], [180 / 16.9 * 1000, 'You took 180\u00b0. The whole circle has 360\u00b0.']], hint: 'Each part is 1,000 km long.', steps: ['21.3 \u00d7 1,000 km = 21,300 km'] },
        { line: 'How large is the diameter of Mars?', ans: 360 / 16.9 * 1000 / Math.PI, unit: 'km', traps: [[360 / 16.9 * 1000 * Math.PI, 'You multiplied by \u03c0. The distance through must be shorter than the distance around.'], [360 / 16.9 * 500 / Math.PI, 'That is the radius. The diameter is twice as long.'], [360 / 16.9 * 500, 'Half the distance around still follows the surface. Divide by \u03c0 instead.']], hint: 'The distance around is \u03c0 times the diameter.', steps: ['21,300 km \u00f7 \u03c0 = 6,780 km'] },
        { line: 'The angle has an uncertainty of 0.3\u00b0. How large is its percent uncertainty?', ans: .3 / 16.9 * 100, unit: '%', tol: .04, traps: [[.3 / 16.9, 'That is the fraction. Multiply by 100% to get percent.'], [16.9 / .3, 'That is upside down. Divide the uncertainty by the angle.'], [.3 / 360 * 100, 'Compare the 0.3\u00b0 with the angle that you measured, not with the whole circle.']], hint: 'Divide the uncertainty by the angle. Then multiply by 100%.', steps: ['0.3\u00b0 \u00f7 16.9\u00b0 \u00d7 100% = 1.78%'], say: 'Right. So the diameter of Mars is uncertain by almost 2% as well, about 120 km. It is about half as wide as the Earth.' }] },

      { t: 'order', title: 'Put the story together', ask: 'This is how you find something out in physics. Tap the sentences in the order in which you do them.', miss: 'Not yet. Something else has to be done before this.', say: 'That is this unit in five sentences, and it is how you measured the Earth.', items: [
        ['You ask a question that an experiment can answer.', 'stop\u00a01'],
        ['Before you measure, you guess roughly how large the answer will be.', 'stop\u00a06'],
        ['You change one thing, and you measure what happens, with its unit.', 'stops\u00a01\u00a0to\u00a03'],
        ['You measure again and again, to see how sure you can be.', 'stop\u00a04'],
        ['You round the result to the right number of significant figures.', 'stop\u00a05']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['rule', 'scale', 'convert', 'sure', 'digits', 'estimate']) },

      { t: 'tell', ask: 'A friend asks: \u201cHow can anybody know how big the Earth is without going around it?\u201d Explain it with the two sticks.', model: 'Put up two sticks far apart, one straight north of the other. At noon the Sun stands straight above the first one, so it has no shadow. The other one has a shadow, because the Earth is curved. The angle of the shadow tells you what part of the whole circle lies between the sticks. If the angle is 7.2\u00b0, that is one fiftieth of 360\u00b0. So the distance around the Earth is 50 times the distance between the sticks. The farther apart they are, the better it works, because the angle is larger and a small error matters less.', points: ['The rays of the Sun are parallel, but the ground is curved, so the shadows are different.', 'The angle of the shadow is the part of the whole circle between the two sticks.', 'The distance around is the distance between the sticks times 360\u00b0 divided by the angle.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
