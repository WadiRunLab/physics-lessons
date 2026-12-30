/* Stop 3. A hotel for electrons: floors, rooms, and two places in each room. OpenStax 30.8 and 30.9 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c30, F = L.frac;

  /* How high a room lies stands for its energy. The order is right for the atoms up to calcium. The distances are not to scale. */
  const UP = { '1s': 0, '2s': 1, '2p': 1.3, '3s': 2.15, '3p': 2.42, '4s': 3.02, '3d': 3.3 }, KINDS = Object.keys(UP), ROOMS = { s: 1, p: 3, d: 5 }, FLOOR = { 1: '#ffc857', 2: '#6fe3ff', 3: '#7df0b2', 4: '#ff9ab0' }, places = k => 2 * ROOMS[k[1]];
  const plan = (w, h) => {
    const sm = w < 600, rw = sm ? 34 : 46, rh = sm ? 27 : Math.min(38, h * .105), yb = h - (sm ? 25 : 34), yt = rh + (sm ? 21 : 30), u = (yb - yt) / 3.3, xs = sm ? 52 : 80, xp = xs + rw + (sm ? 15 : 30), xd = xp + 3 * rw + 6 + (sm ? 14 : 36), rd = sm ? Math.min(29, (w - xd - 20) / 5) : 46, rooms = {};
    KINDS.forEach(k => { const q = k[1] === 'd' ? rd : rw; rooms[k] = Array.from({ length: ROOMS[k[1]] }, (_, i) => ({ x: { s: xs, p: xp, d: xd }[k[1]] + i * (q + 3), y: yb - UP[k] * u - rh, w: q, h: rh })); });
    return { sm, rooms, rh, yb, yt, xs, xp, xd, home: sm ? [xd + 22, h - 38] : [xd + 40, h - (h < 330 ? 36 : 56)] };
  };

  L.sims.hotel = lab => {
    const M = lab.memo, occ = {}; let Z = 0, G = null, pull = null, back = null, bad = null, glow = null, over = null; const inside = k => occ[k].reduce((a, b) => a + b, 0), next = () => KINDS.find(k => inside(k) < places(k));
    const spot = k => { const i = occ[k].indexOf(0); return i < 0 ? occ[k].indexOf(1) : i; }, empty = () => { KINDS.forEach(k => { occ[k] = new Array(ROOMS[k[1]]).fill(0); }); Z = 0; }; empty(); for (let i = 0; i < (M.Z || 0); i++) { const k = next(); occ[k][spot(k)]++; Z++; }
    const no = (k, i, short, long) => { bad = { k, i, short, t: 3.6 }; lab.note(long, 'no'); return false; };
    /* the three rules: two places in a room, the lowest free place first, and an empty room before a shared one */
    const put = (k, i) => {
      if (Z >= 20) { lab.note('Our game ends with calcium. In the next atoms the 3d rooms fill up.'); return false; } if (i == null) i = spot(k); const n = next();
      if (i < 0 || occ[k][i] === 2) return no(k, Math.max(0, i), k + ' is full', 'Both places in this room are taken, one with spin up and one with spin down. A third electron would have the same address as one of them.');
      if (k !== n) return no(k, i, 'a lower place is free', k === '3d' ? 'Compare the heights: the 3d rooms lie a little higher than another free place. An electron takes the lowest one.' : 'There is still a free place lower down. An electron takes the lowest free place.');
      if (occ[k][i] === 1 && occ[k].includes(0)) return no(k, i, 'take an empty room first', 'There is still an empty ' + k + ' room at the same height. Electrons push each other away, so each one takes a room of its own first.');
      occ[k][i]++; Z++; M.Z = Z; bad = null; glow = { k, i, t: 1 }; lab.save(); lab.note(U.Name(Z) + ': ' + U.confText(U.conf(Z)), 'ok'); const id = { 2: 'he', 3: 'li', 6: 'c', 10: 'ne', 19: 'k' }[Z]; if (id) lab.hit(id); return true;
    };
    const out = () => { if (!Z) return; const k = KINDS.slice().reverse().find(q => inside(q)), two = occ[k].lastIndexOf(2), i = two < 0 ? occ[k].lastIndexOf(1) : two; occ[k][i]--; Z--; M.Z = Z; lab.save(); bad = null; lab.note(''); };
    const under = (x, y) => { if (!G) return null; for (const k of KINDS) for (let i = 0; i < G.rooms[k].length; i++) { const r = G.rooms[k][i], m = G.sm ? 3 : 5; if (x > r.x - m && x < r.x + r.w + m && y > r.y - 6 && y < r.y + r.h + 8) return [k, i]; } return null; };
    return {
      controls: [
        { k: 'room', type: 'pick', name: 'Room for the next electron', def: '1s', options: KINDS.map(k => [k, k]) },
        { k: 'go', type: 'button', name: 'Put it in', main: true, press: () => put(lab.v.room) }, { k: 'out', type: 'button', name: 'Take one out', press: out }, { k: 'new', type: 'button', name: 'Start again', press() { empty(); M.Z = 0; bad = null; lab.note(''); lab.save(); } }],
      meters: [{ name: 'Electrons', val: () => String(Z) }, { name: 'Atom', val: () => Z ? U.name(Z) : '\u2013' }, { name: 'On the top floor', val: () => Z ? String(U.outer(Z)) : '\u2013' }],
      tasks: [
        { id: 'he', ask: 'Helium has two electrons. Drag both into the hotel, as low as you can.', hint: 'Drag the waiting electron into a room. Or choose a room below the picture and press \u201cPut it in\u201d.', say: 'Both fit into room 1s, one with spin up and one with spin down. Now floor 1 is full.' },
        { id: 'li', ask: 'Lithium has a third electron. Try to put it on floor 1, too. Then find the place where it really goes.', say: 'It has to go up to floor 2, into room 2s. On floor 1 it would have the same address as one of the other two.' },
        { id: 'c', ask: 'Go on to carbon, with 6 electrons.', hint: 'Fill room 2s first. Then come the three 2p rooms.', say: 'Carbon has two electrons in 2p, each in a room of its own. Electrons push each other away, so they share a room only when no empty one is left at this height.' },
        { id: 'ne', ask: 'Fill floor 2 completely. Which atom is it now?', say: 'It is neon, with 10 electrons. Floor 2 has 8 places: 2 in the s room and 6 in the three p rooms.' },
        { id: 'k', ask: 'Go on: 3s and 3p get full with argon. Potassium has one more electron. Where does it go?', hint: 'Compare the heights of the rooms that are still empty.', say: 'It goes up to floor 4, although five rooms on floor 3 are still empty. Room 4s lies a little lower than the 3d rooms.' }],
      height: w => w < 600 ? 390 : 380,
      describe: () => 'A hotel for electrons with four floors, cut open. The rooms from low to high: ' + KINDS.map(k => k + ' with ' + inside(k) + ' of ' + places(k) + ' places taken').join(', ') + '. ' + (Z ? 'This is ' + U.name(Z) + ', with ' + Z + (Z === 1 ? ' electron.' : ' electrons.') : 'It is empty.') + (Z < 20 ? ' The next electron is waiting.' : ''),
      tick(dt) { let go = false; if (bad) { bad.t -= dt; if (bad.t <= 0) bad = null; else go = true; } if (glow) { glow.t -= dt * 1.4; if (glow.t <= 0) glow = null; else go = true; } if (back) { back.u += dt * 4; if (back.u >= 1) back = null; else go = true; } return go; },
      grab: (x, y, w, h, r) => G && Z < 20 && Math.hypot(x - G.home[0], y - G.home[1]) < 20 + r * .7 ? 'e' : null,
      drag(q, x, y) { back = null; pull = [x, y]; over = under(x, y); },
      drop() { const p = pull, o = over; pull = over = null; if (!o || !put(o[0], o[1])) back = p ? { x: p[0], y: p[1], u: 0 } : null; },
      draw(g, w, h) {
        const P = G = plan(w, h), { sm, rooms, rh, yb, yt, xs, xp, xd } = P, wall = xp + 3 * (sm ? 34 : 46) + 6; g.fillStyle = D.fade(g, 0, 0, 0, h, ['#0a1030', '#131a3c', '#0b0f22']); g.fillRect(0, 0, w, h); D.stars(g, w, h * .7, sm ? 26 : 60, 'hotel');
        /* the house: a tower with a wing on top */
        const pad = sm ? 6 : 12, top = rooms['3d'][0].y - (sm ? 18 : 22), end = sm ? w - 2 : rooms['3d'][4].x + rooms['3d'][4].w + pad, wing = rooms['3d'][0].y + rh + pad + 2; U.poly(g, [[xs - pad, top], [end, top], [end, wing], [wall + pad, wing], [wall + pad, h], [xs - pad, h]], D.fade(g, xs, 0, end, 0, ['#262f55', '#1b2243', '#222a4c'])); D.line(g, xs - pad, top, end, top, '#7280bd', 2); D.line(g, end, top, end, wing, '#4b568a', 1.4); D.line(g, wall + pad, wing, end, wing, '#4b568a', 1.4); D.line(g, wall + pad, wing, wall + pad, h, '#4b568a', 1.4); D.line(g, xs - pad, top, xs - pad, h, '#4b568a', 1.4);
        { const sx = (xp + wall) / 2, sy = (top + rooms['3p'][0].y - 14) / 2 + 2; g.save(); g.shadowColor = '#ff5fa8'; g.shadowBlur = sm ? 9 : 14; D.text(g, 'hotel', sx, sy, { a: 'center', s: sm ? 21 : 30, b: 600, i: 1, f: 'Georgia, "Times New Roman", serif', c: '#ffd3e6' }); g.restore(); }
        g.fillStyle = 'rgba(8,11,26,.62)'; g.fillRect(xs - pad, yb + 6, wall - xs + 2 * pad, h - yb); { const nx = xs + (sm ? 17 : 23), ny = yb + (h - yb + 6) / 2; U.shine(g, nx, ny, sm ? 26 : 34, [255, 110, 90], .8); U.ball(g, nx, ny, sm ? 6 : 8, '#ffe1d8', '#ff7d68', '#8c2a1e'); D.text(g, 'nucleus' + (Z ? ': +' + Z : ''), nx + (sm ? 14 : 18), ny + 1, { s: 13, c: '#fff' }); }
        /* floors: one color for each, the line climbs from room to room */
        for (const n of [1, 2, 3, 4]) { const list = KINDS.filter(k => +k[0] === n).map(k => rooms[k]), c = FLOOR[n]; let prev = null; list.forEach(q => { const a = q[0].x - 2, b = q[q.length - 1].x + q[q.length - 1].w + 2, y = q[0].y + rh + 2; if (prev) D.path(g, [[prev[0], prev[1]], [(prev[0] + a) / 2, prev[1]], [(prev[0] + a) / 2, y], [a, y]], c, 2, [3, 3]); prev = [b, y]; }); const y = list[0][0].y + rh / 2; D.text(g, sm ? 'floor' : 'floor ' + n, xs - pad - 6, y - (sm ? 7 : 0), { a: 'right', s: 13, b: 600, c }); if (sm) D.text(g, String(n), xs - pad - 6, y + 8, { a: 'right', s: 14, b: 700, c }); }
        KINDS.forEach(k => {
          const c = FLOOR[k[0]]; rooms[k].forEach((r, i) => {
            const n = occ[k][i], hot = over && over[0] === k && over[1] === i, wrong = bad && bad.k === k && bad.i === i; D.box(g, r.x, r.y, r.w, r.h, 3, n ? D.fade(g, 0, r.y, 0, r.y + r.h, ['#4a3f2c', '#6e5930']) : D.fade(g, 0, r.y, 0, r.y + r.h, ['#0b1027', '#121937']), hot ? '#fff' : wrong ? D.c.rose : 'rgba(150,164,214,.55)', hot || wrong ? 2.4 : 1); g.fillStyle = c; g.fillRect(r.x, r.y + r.h, r.w, 3);
            const e = Math.min(r.w * .21, r.h * .36, 11); for (let j = 0; j < 2; j++) { const x = r.x + r.w * (j ? .73 : .27), y = r.y + r.h * .54; if (n > j) { const fresh = glow && glow.k === k && glow.i === i && n === j + 1; if (fresh) U.shine(g, x, y, 34, [111, 227, 255], glow.t); U.electron(g, x, y, e, j ? -1 : 1, { glow: .32 }); } else D.ring(g, x, y, e * .55, 'rgba(160,174,224,.38)', 1); }
          }); const f = rooms[k][0], l = rooms[k][rooms[k].length - 1]; D.text(g, k, (f.x + l.x + l.w) / 2, f.y - (sm ? 8 : 10), { a: 'center', s: sm ? 13 : 14, b: 700, c, halo: '#1b2242' });
        });
        /* the card of the atom, and the electron that waits */
        const flat = !sm && h < 330, cx = xd, cy = yt + (sm ? 20 : flat ? 20 : 30), cw = w - xd - (sm ? 8 : 20), ch = sm || flat ? 84 : 118; D.box(g, cx, cy, cw, ch, 8, 'rgba(10,14,34,.86)', 'rgba(140,156,214,.5)', 1.2); if (Z) { const c = U.conf(Z), a = U.confPic(c.slice(0, 3)), b = U.confPic(c.slice(3)); D.text(g, U.sym(Z), cx + (sm ? 10 : 18), cy + (sm || flat ? 24 : 36), { s: sm ? 30 : flat ? 36 : 46, b: 700, f: D.HEAD, c: '#fff' }); D.text(g, U.name(Z), cx + (sm ? 52 : 92), cy + (sm || flat ? 16 : 26), { s: sm ? 14 : 17, b: 650, c: '#fff', max: cw - (sm ? 58 : 100) }); D.text(g, (sm ? 'number ' : 'atomic number ') + Z, cx + (sm ? 52 : 92), cy + (sm || flat ? 34 : 49), { s: 13 }); D.text(g, a, cx + (sm ? 10 : 18), cy + (sm || flat ? 54 : 78), { s: sm ? 14 : 17, b: 600, c: '#dfe6ff', max: cw - 16 }); if (b) D.text(g, b, cx + (sm ? 10 : 18), cy + (sm || flat ? 72 : 100), { s: sm ? 14 : 17, b: 600, c: '#dfe6ff', max: cw - 16 }); }
        else { const t = sm ? ['The hotel is empty.', 'Higher means', 'more energy.'] : ['The hotel is empty.', 'The higher a room, the more energy.']; t.forEach((q, i) => D.text(g, q, cx + (sm ? 10 : 18), cy + ch / 2 + (i - (t.length - 1) / 2) * (sm ? 19 : 24), { s: sm ? 13 : i ? 14 : 16, b: i ? 500 : 600, c: i ? D.c.soft : '#fff', max: cw - 14 })); }
        if (bad) { const [sx, sy] = [cx + 2, cy + ch + (sm || flat ? 16 : 26)]; D.text(g, bad.short, sx, sy, { s: sm ? 13 : 15, b: 700, c: D.c.rose, halo: '#0b0f22', max: cw }); }
        if (Z < 20) { const [hx, hy] = P.home, b = back ? 1 - (1 - back.u) ** 3 : 1, x = pull ? pull[0] : back ? back.x + (hx - back.x) * b : hx, y = pull ? pull[1] : back ? back.y + (hy - back.y) * b : hy; D.ring(g, hx, hy, sm ? 17 : 21, 'rgba(255,255,255,.75)', 1.3, [4, 4]); if (!pull && !back) { [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2, r = sm ? 21 : 26; U.poly(g, [[hx + Math.cos(a) * (r + 5), hy + Math.sin(a) * (r + 5)], [hx + Math.cos(a + .2) * r, hy + Math.sin(a + .2) * r], [hx + Math.cos(a - .2) * r, hy + Math.sin(a - .2) * r]], '#fff'); }); } U.electron(g, x, y, sm ? 10 : 12, 0); D.text(g, sm ? 'next' : 'the next electron:', hx + (sm ? 34 : 42), hy - (sm ? 7 : 9), { s: 13, c: '#fff' }); D.text(g, sm ? 'electron' : 'drag it into a room', hx + (sm ? 34 : 42), hy + (sm ? 9 : 9), { s: 13, c: '#fff' }); }
        else D.text(g, 'The hotel goes on.', cx + 4, P.home[1], { s: 13, c: '#fff', max: cw });
      }
    };
  };

  /* ---------- the kinds of rooms are the clouds from stop 2 ---------- */
  const clouds = d => {
    const r = L.rng(31), n = 3600, s = U.many('1s', n, r, 1 / 3.4), p = U.many('2p', n, r, 1 / 8.6), T = [['s', '', s, 0, 0], ['p', 'left and right', p, Math.PI / 2, 0], ['p', 'up and down', p, 0, Math.PI / 2], ['p', 'front and back', p, .62, .34]], m = T.map(() => U.mist());
    L.figure(d, {
      dark: true, height: w => w < 520 ? 262 : 178, label: 'Four clouds. The s cloud is a ball. The three p clouds have two halves each. In the first they lie left and right, in the second up and down, in the third front and back.', cap: 'Why is there one s room, but three p rooms? A ball looks the same from all sides. The two halves of a p cloud can lie in three directions. You have met the number three before: the upper level of the green line in stop 1 is a p level, too. In the magnet it became three levels.',
      draw(g, w, h) { const two = w < 520, cw = w / (two ? 2 : 4), ch = two ? h / 2 : h; T.forEach(([k, t, f, yaw, pitch], i) => { const x0 = cw * (two ? i % 2 : i), y0 = two && i > 1 ? ch : 0, S = Math.min(cw, ch - 30), x = x0 + cw / 2, y = y0 + (ch - 30) / 2 + 6; m[i](g, x - S * .7, y - S * .7, S * 1.4, f, n, { k: S * .46, yaw, pitch, depth: .16, dot: .9, glow: .75, bloom: .05, a: [92, 214, 255], b: [255, 128, 96] }); D.dot(g, x, y, 2, '#fff'); D.text(g, k + ' room', x, y0 + ch - 27, { a: 'center', s: 13.5, b: 700, c: '#fff' }); if (t) D.text(g, t, x, y0 + ch - 11, { a: 'center', s: 12.5 }); }); }
    });
  };
  const table = d => d.append(L.table('The four quantum numbers', ['Number', 'In the hotel', 'Possible values'], [['*n*', 'the floor', '1, 2, 3 and so on'], ['*l*', 'the kind of room', '0 (s), 1 (p), 2 (d), 3 (f) and so on, up to *n* \u2212 1'], ['*m*_{l}', 'which room of this kind', 'whole numbers from \u2212*l* to +*l*'], ['*m*_{s}', 'the place in the room: the spin', '+\u00bd (up) or \u2212\u00bd (down)']]));

  /* ---------- problems ---------- */
  const NAMES = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], text = U.confText, clone = c => c.map(q => q.slice());
  /* three wrong ways to fill an atom with Z electrons, each with the rule that it breaks */
  const wrongs = (Z, r) => {
    const c = U.conf(Z), list = [], cap = k => places(k), add = (q, why) => { if (q.every(e => e[1] > 0) && ![c, ...list.map(e => e[0])].some(e => text(e) === text(q))) list.push([q, why]); }, last = c[c.length - 1], prev = c[c.length - 2];
    if (last[0] === '4s') { const q = clone(c); q[q.length - 1] = ['3d', last[1]]; add(q, 'Room 4s lies a little lower than 3d. The lowest free place comes first.'); }
    if (prev) { const q = clone(c); q[q.length - 2][1]--; if (last[1] < cap(last[0])) q[q.length - 1][1]++; else q.push([KINDS[KINDS.indexOf(last[0]) + 1], 1]); add(q.filter(e => e[1]), 'Room ' + prev[0] + ' still has a free place, and it lies lower. It has to be filled first.'); }
    { const q = clone(c), e = q.pop(); if (q.length) { q[q.length - 1][1] += e[1]; add(q, prev[0][1] === 's' ? 'An s room has only two places.' : 'The three p rooms have only six places together.'); } }
    { const up = r() < .5 && Z < 20, z = up ? Z + 1 : Z - 1; add(U.conf(z), 'Add up the raised numbers. That is an atom with ' + z + ' electrons.'); } return list.slice(0, 3);
  };

  L.stop({
    id: 'rooms', n: 3, title: 'A hotel for electrons', why: 'Every electron in an atom wants to be as low as possible. Why don\u2019t they all go to the lowest level?', secs: ['30.8', '30.9'], min: 25,
    gist: 'No two electrons in an atom can have the same four quantum numbers. That is why they fill an atom from bottom to top, with at most two in each room.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'You take thousands of pictures of the electron in hydrogen. In which of these states do you find it farthest from the nucleus most of the time?', a: 2, options: [['1s', 'This is the smallest cloud. Its most frequent distance is 0.053 nm.'], ['2p', 'It is 4 times as far out as 1s. But there is a bigger cloud among the three.'], ['3d', 'Right. The most frequent distance grows with the square of the first number: 9 times as far as in 1s.']] } },

      { t: 'guess', ask: 'Helium has two electrons, and both are on the lowest level. Lithium has a third one. Where does it go?', a: 1, options: [
        { t: 'To the lowest level, like the other two', say: 'It would have the least energy there. But the lowest level has places for two electrons only.' },
        { t: 'To the next level, because the lowest one is full', say: 'Yes. The lowest level has only two places, and both are taken.' },
        { t: 'It does not stay, because three electrons push too hard', say: 'Electrons do push each other away. But the nucleus of lithium has three protons and holds all three. It is just that the lowest level has no place left.' }] },

      { t: 'lab', sim: 'hotel', title: 'Fill the hotel', intro: 'An atom is like a hotel for electrons. Each room is a cloud like the ones from stop 2, and it has two places: one for spin up and one for spin down. The higher a room, the more energy its electrons have. The heights show the right order, but they are not to scale. With each electron the nucleus also gets one more proton. The number of protons is called the <b>atomic number</b>.' },

      { t: 'text', title: 'Every electron has its own address', verdict: true, body: [
        '<p>In 1925 Wolfgang Pauli found the rule behind the hotel. Every electron in an atom has an address made of four numbers, the <b>quantum numbers</b>. And no two electrons in the same atom can have the same address. This is the <b>exclusion principle</b>.</p>',
        table,
        '<p>So on floor 1 there is only an s room. Floor 2 also has three p rooms, and floor 3 has five d rooms as well. In general there are 2*l* + 1 rooms of a kind.</p>',
        clouds,
        '<div class="eq">places on floor *n* = 2*n*^{2} <small>2 on floor 1, 8 on floor 2, 18 on floor 3.</small></div>',
        '<p>To write down how an atom is filled, you list its rooms, with the number of electrons as a raised number. This is the <b>electron configuration</b>. For carbon it is 1s^{2} 2s^{2} 2p^{2}. (The raised numbers are not powers. They only count.)</p>'] },

      { t: 'text', title: 'Why 4s comes before 3d', body: [
        '<p>In hydrogen, all rooms on one floor have the same energy. In bigger atoms the inner electrons are in the way: they hide a part of the nucleus from the outer ones.</p><p>Remember the small, dense core in the middle of the 2s cloud. So an electron in an s room is sometimes very close to the nucleus, where nothing hides it. That holds it more tightly, and its room lies lower. That is why 2s is below 2p, and why 4s can even slip below 3d.</p>',
        '<p>What if Pauli\u2019s rule did not hold? Then all electrons would sit in 1s. All atoms would be tiny and much alike. There would be no chemistry as we know it, and nobody to wonder about it.</p>'] },

      { t: 'sort', title: 'Does this address exist?', ask: 'Use the table of the four numbers. Is there such a place in an atom?', cats: ['It exists', 'It does not'], miss: 'Not quite. How many kinds of rooms does this floor have, and how many rooms of this kind?', items: [
        ['Floor 2, room s, spin down', 0, 'Right. Every floor has an s room with two places.'],
        ['Floor 1, room p, spin up', 1, 'Right. On floor 1, *l* can only be 0. So there is just the s room.'],
        ['Floor 3, a d room, spin up', 0, 'Right. On floor 3, *l* can be 0, 1 or 2. So it has s, p and d rooms.'],
        ['Floor 2, a d room, spin down', 1, 'Right. A d room has *l* = 2, and on floor 2 the highest value of *l* is 1.'],
        ['Floor 4, a fourth p room, spin up', 1, 'Right. For *l* = 1 there are only three rooms, on every floor.']] },

      { t: 'example', title: 'The 15 electrons of phosphorus', ask: 'Phosphorus is in your bones and in the striking strip of a matchbox. Its atom has 15 electrons. Write down its configuration. How many electrons are on its top floor?', steps: [
        ['Begin at the bottom. Room 1s takes 2 electrons, 2s takes 2, and the 2p rooms take 6.', '15 \u2212 2 \u2212 2 \u2212 6 = 5 are left'],
        ['Go on with floor 3. Room 3s takes 2.', '5 \u2212 2 = 3 are left'],
        ['The last 3 go into the 3p rooms, one in each.', '1s^{2} 2s^{2} 2p^{6} 3s^{2} 3p^{3}'],
        ['The top floor is floor 3. Count both kinds of rooms there. These are the <b>outer electrons</b>.', '2 + 3 = 5']] },

      { t: 'faded', ask: 'Chlorine keeps swimming pools clean. Its atom has 17 electrons.', lines: [
        { line: 'Electrons on floors 1 and 2 together:', ans: 10, unit: '', traps: [[8, 'That is floor 2 alone. Add the two electrons on floor 1.'], [20, 'Floor 1 has 2 places and floor 2 has 8.']], hint: 'Floor 1 has 2 places, floor 2 has 8. Both are full.', steps: ['2 + 8 = 10'] },
        { line: 'Electrons on floor 3:', ans: 7, unit: '', traps: [[5, 'These are only the ones in 3p. The two in 3s are on floor 3, too.'], [18, 'That is the number of places on floor 3. How many electrons are left for it?']], hint: 'How many of the 17 are left?', steps: ['17 \u2212 10 = 7'] },
        { line: 'Electrons in the 3p rooms:', ans: 5, unit: '', traps: [[7, 'Two of these seven are in room 3s.'], [6, 'There are six places, but not enough electrons to fill them.']], hint: 'Room 3s takes 2 of them first.', steps: ['7 \u2212 2 = 5'], say: 'Right. So one single place in 3p is still empty. In the next stop you will see what that does to chlorine.' }] },

      { t: 'practice', make: U.fresh((r, k) => {
        if (k % 3 === 0) {
          const t = r(); if (t < .3) { const n = r.step(3, 7, 1), x = 2 * n * n; return { ask: 'How many electrons fit on floor ' + n + ' of an atom?', ans: x, abs: .4, unit: '', traps: [[n * n, 'That is the number of rooms. Each room has two places.'], [2 * n, 'You forgot to square: 2 times ' + n + ' times ' + n + '.'], [4 * n * n, 'You squared the 2 as well. First square ' + n + ', then double it.']], hint: 'The number of places on floor *n* is 2*n*^{2}. Square first, then double.', steps: [n + '^{2} = ' + n * n, '2 \u00d7 ' + n * n + ' = ' + x] }; }
          if (t < .5) { const l = r.step(1, 5, 1), nm = 'spdfgh'[l], x = 2 * (2 * l + 1); return { ask: 'In an atom, the ' + nm + ' rooms have *l* = ' + l + '. How many electrons fit into all ' + nm + ' rooms of one floor?', ans: x, unit: '', traps: [[2 * l + 1, 'That is the number of rooms. Each one has two places.'], [2 * l, 'There are 2*l* + 1 rooms, and each has two places.'], [2 * (l + 1), 'The number of rooms is 2*l* + 1, not *l* + 1.']].filter(q => q[0] !== x), hint: 'First the number of rooms, 2*l* + 1. Then two electrons in each.', steps: ['rooms: 2 \u00d7 ' + l + ' + 1 = ' + (2 * l + 1), 'places: 2 \u00d7 ' + (2 * l + 1) + ' = ' + x] }; }
          const n = r.pick([3, 4, 5]), all = 2 * n * n, k2 = n === 3 ? r.step(2, 15, 1) : r.step(8, n === 4 ? 29 : 32, 1), x = all - k2; return { ask: 'In an atom, ' + k2 + ' electrons are on floor ' + n + '. How many more would fit there?', ans: x, unit: '', traps: [[all, 'That is all the places on floor ' + n + '. Some of them are taken.'], [n * n - k2, 'You counted the rooms. Each room has two places.'], [2 * n - k2, 'The number of places is 2*n*^{2}. You forgot to square.']].filter(q => q[0] > 0 && q[0] !== x), hint: 'How many places does floor ' + n + ' have? Take away the ones that are taken.', steps: ['places: 2 \u00d7 ' + n + '^{2} = ' + all, all + ' \u2212 ' + k2 + ' = ' + x] };
        }
        if (k % 3 === 1) { let Z, w; do { Z = r.step(5, 20, 1); w = wrongs(Z, r); } while (w.length < 3); const o = r.mix([[text(U.conf(Z)), 'Right. The raised numbers add up to ' + Z + ', and every lower room is full.', 1], ...w.map(([c, why]) => [text(c), why, 0])]); return { ask: 'An atom of ' + U.name(Z) + ' has ' + Z + ' electrons. Which configuration is right?', a: o.findIndex(q => q[2]), options: o.map(q => [q[0], q[1]]) }; }
        const Z = r.step(3, 20, 1), c = U.conf(Z), n = U.top(Z), x = U.outer(Z), last = c[c.length - 1], show = r() < .5, on = c.filter(q => +q[0][0] === n), below = Z - x;
        return { ask: show ? 'An atom has the configuration ' + text(c) + '. How many outer electrons does it have? (Outer electrons are the ones on the top floor.)' : 'An atom of ' + U.name(Z) + ' has ' + Z + ' electrons. How many of them are outer electrons, on the top floor?', ans: x, unit: '', traps: [[last[1], 'You counted only the ' + last[0] + ' rooms. Room ' + n + 's is on the same floor.'], [Z, 'These are all the electrons of the atom. Count only the ones on the top floor.'], [below, 'These are the electrons on the lower floors.'], [c.length, 'That is the number of different kinds of rooms. Count the electrons on the top floor.']].filter((q, i, a) => q[0] !== x && a.findIndex(e => e[0] === q[0]) === i), hint: 'The top floor is the highest number in front of a letter. Add up all electrons with this number.', steps: [text(c), 'top floor ' + n + ': ' + on.map(q => q[1]).join(' + ') + (on.length > 1 ? ' = ' + x : on[0][1] === 1 ? ' electron' : ' electrons')] };
      }) },

      { t: 'check', qs: [
        { ask: 'Two electrons share room 2s. What is different about them?', a: 1, options: [['Their floor', 'Both are in room 2s, so both are on floor 2.'], ['Their spin', 'Right. One is up and one is down. So their addresses are not the same.'], ['Their charge', 'All electrons have the same charge.']] },
        { ask: 'Imagine a world without the exclusion principle. What would atoms be like?', a: 0, options: [['All electrons would sit in 1s, and all atoms would be much alike.', 'Right. Nothing would keep them away from the lowest place.'], ['The electrons would push each other out, and no atom would hold together.', 'The rule does not hold atoms together. The nucleus does that, with or without the rule.'], ['Atoms would be much bigger, because more electrons fit into them.', 'All electrons would go to the lowest and smallest cloud. What does that do to the size?']] },
        { ask: 'Nitrogen has 7 electrons, and three of them are in 2p. How are they spread over the three 2p rooms?', a: 2, options: [['Two in one room, and one in another room', 'Two in one room push each other. An empty room at the same height is better.'], ['All three together in one room', 'A room has only two places, for spin up and spin down.'], ['One electron in each of the three rooms', 'Right. As long as a room at this height is empty, nobody has to share.']] },
        { ask: 'The last electron of potassium goes into 4s, although the 3d rooms are empty. Why?', a: 1, options: [['Floor 3 is already full.', 'It has 18 places, and only 8 are taken. The ten places in 3d are still free.'], ['In potassium, 4s has less energy than 3d.', 'Right. The lowest free place comes first, whatever floor it is on.'], ['Outer electrons always go into an s room.', 'Many outer electrons are in p rooms, for example in neon.']] }] },

      { t: 'book', secs: ['30.8', '30.9'], look: ['In section 30.8: the table of the quantum numbers and their possible values. Compare it with ours.', 'In section 30.8: what *l* and *m*_{l} have to do with angular momentum and its direction.', 'In section 30.9: the table with the electron configurations of the first elements. Look up carbon and neon.'], q: { ask: 'The rooms with *l* = 3 are called f rooms. How many electrons fit into all f rooms of one floor?', ans: 14, unit: '', traps: [[7, 'That is the number of rooms. Each one has two places.'], [6, 'There are 2*l* + 1 rooms, and each has two places.'], [32, 'That is all of floor 4. The question asks only for its f rooms.']], hint: 'There are 2*l* + 1 rooms of this kind, with two places in each.', steps: ['rooms: 2 \u00d7 3 + 1 = 7', 'places: 2 \u00d7 7 = 14'] } },

      { t: 'tell', ask: 'A friend asks: \u201cIf electrons want to be as low as possible, why isn\u2019t the third electron of lithium down there with the other two?\u201d What do you say?', model: 'Every electron in an atom needs its own address, made of four quantum numbers. On the lowest level there is only one room, 1s, with two places: spin up and spin down. In lithium the first two electrons take them. The third one would have the same address as one of the others, and that is forbidden. So it goes to the lowest free place, which is 2s on the next floor.', points: ['No two electrons in an atom can have the same four quantum numbers.', 'The lowest level has places for only two electrons: spin up and spin down.', 'The third one takes the lowest free place, one floor higher.'] }
    ]
  });
})();
