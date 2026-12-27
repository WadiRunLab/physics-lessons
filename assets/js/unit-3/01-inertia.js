/* Stop 1. Inertia and Newton's first law. A box slides over four floors. OpenStax 4.1 and 4.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u3, el = L.el;
  const M = 10, V0 = 6, RUN = 1.8, TOP = 8, BOX = 1; /* kg, speed after the shove in m/s, how far the hands push in m, the fastest a person can run, width of the box in m */
  const FLOOR = { carpet: ['Carpet', .5], wood: ['Wood', .3], ice: ['Ice', .03], none: ['No friction', 0] };

  /* the floors, drawn from X(meters); a and b are the first and the last meter in the picture */
  const floor = (g, w, y, kind, X, a, b, S, t) => {
    const deep = (c, d) => { g.fillStyle = D.fade(g, 0, y, 0, y + d, c); g.fillRect(0, y, w, d); };
    if (kind === 'carpet') { deep(['rgba(150,58,84,.95)', 'rgba(90,30,50,0)'], 20); g.lineCap = 'round'; U.each(a, b, .07, (q, i) => D.line(g, X(q), y + 2, X(q) + (U.dust(i) - .5) * 4, y - 2 - U.dust(i + 9) * 4, U.dust(i + 5) > .5 ? '#c76a84' : '#9c4460', 1.6)); g.lineCap = 'butt'; }
    if (kind === 'wood') { deep(['#a3703f', '#6b4423', 'rgba(60,36,18,0)'], 24); D.line(g, 0, y, w, y, '#d9a468', 1.8); U.each(a, b, 1.5, (q, i) => D.line(g, X(q), y, X(q), y + 13, 'rgba(40,22,8,.8)', 1.6)); U.each(a, b, .5, (q, i) => D.line(g, X(q + U.dust(i) * .3), y + 5 + U.dust(i + 3) * 6, X(q + .25 + U.dust(i) * .4), y + 5 + U.dust(i + 3) * 6, 'rgba(255,214,160,.28)', 1)); }
    if (kind === 'ice') { deep(['rgba(196,232,255,.75)', 'rgba(110,170,230,.3)', 'rgba(60,110,180,0)'], 30); D.line(g, 0, y, w, y, '#eaf7ff', 1.8); U.each(a, b, .8, (q, i) => { const u = U.dust(i); D.line(g, X(q + u), y + 5 + 9 * u, X(q + u + .3), y + 3 + 9 * u, 'rgba(255,255,255,.5)', 1); }); }
    if (kind === 'none') { deep(['rgba(80,96,150,.55)', 'rgba(60,70,120,0)'], 22); D.line(g, 0, y, w, y, '#8fa2dc', 1.8); U.each(a, b, .25, (q, i) => { const u = L.calm() ? .5 : (t * 1.6 + U.dust(i)) % 1; D.line(g, X(q), y - 1 - 4 * u, X(q), y - 3 - 5 * u, 'rgba(150,220,255,' + .75 * (1 - u) + ')', 1.4); D.dot(g, X(q), y, 1.5, '#bff0ff'); }); }
  };

  L.sims.slide = lab => {
    let x = -RUN, v = 0, at = -RUN, mode = 'rest', shoved = false, run = null, t = 0, near = 1, steps = 0, walk = false; /* run: a shove without a push after it, and how far it has gone */
    const best = () => lab.memo.far = lab.memo.far || {}, drop = () => { if (run && run.f === 'none' && run.x > 25) best().none = 99; run = null; }, mu = () => FLOOR[lab.v.floor][1], most = () => mu() * M * U.G;
    /* the hands push with P, the floor holds back with f; right is plus */
    const hand = () => mode === 'shove' ? M * V0 * V0 / (2 * RUN) + most() : lab.v.push, rub = () => v > 0 ? most() : Math.min(hand(), most()), net = () => hand() - rub();
    const shove = () => { drop(); x = at = -RUN; v = 0; mode = 'shove'; shoved = true; near = 1; lab.set('push', 0); run = { f: lab.v.floor, x: 0 }; lab.note(''); };
    return {
      controls: [
        { k: 'floor', type: 'pick', name: 'Floor', def: 'carpet', options: Object.entries(FLOOR).map(([k, q]) => [k, q[0]]) },
        { k: 'push', name: 'Steady push', min: 0, max: 80, step: 1, def: 0, show: q => U.fix(q, q % 1 ? 1 : 0) + '\u00a0N' },
        { k: 'go', type: 'button', name: 'Give it a shove', main: true, press: shove }],
      change(k, byHand) {
        /* close to the exact value the slider snaps to it, so the net force can really become zero */
        if (k === 'push') { const q = lab.v.push, f = most(); if (q && q !== f && Math.abs(q - f) < .5) { lab.set('push', f, byHand); return; } if (q > 0) { if (mode === 'shove') mode = 'free'; if (x - at > .05 && near === 1 && !walk) near = 0; drop(); } }
        if (k === 'floor') { drop(); lab.note(''); if (v === 0) { x = at = -RUN; mode = 'rest'; near = 1; shoved = false; } }
      },
      meters: [{ name: 'Speed', val: () => U.fix(v, 1) + '\u00a0m/s' }, { name: 'Net force (right is +)', val: () => U.sign(net()) + '\u00a0N' }],
      tasks: [
        { id: 'carpet', ask: 'Give the box a shove on the carpet. How far does it get?', say: 'It stops after 3.7 m. The carpet rubs against the box and slows it down. That force is called friction.' },
        { id: 'far', ask: 'Which floor stops the box only after more than 50 m? Find it with the same shove.', say: 'Ice. The box slides about 61 m there, because ice holds it back with only a tenth of the friction of wood.', hint: 'Keep watching. On the right floor the box takes a while.' },
        { id: 'none', ask: 'Now take the friction away and shove the box. Watch its speed.', when: () => lab.v.floor === 'none' && mode === 'free' && !lab.v.push && v > 5.9, hold: 5, say: 'The speed stays at 6.0 m/s. Nobody pushes, nothing holds it back, and it goes on forever.' },
        { id: 'steady', ask: 'Go back to the wood. Shove the box, then push so that its speed stays the same.', when: () => lab.v.floor === 'wood' && mode === 'free' && shoved && Math.abs(net()) < .05 && lab.v.push && v > .5, hold: 2, say: 'About 29 N keeps it going. Your push only cancels the friction. The net force is zero, so the speed does not change.', hint: 'Be quick, because without a push the box stops after two seconds. Push a little too hard at first, then lower the push. How big should the net force be when nothing changes?' },
        { id: 'start', ask: 'Now without the shove: let the box stand still on the wood. Then get it to a steady 2 m/s or more.', when: () => lab.v.floor === 'wood' && mode === 'free' && !shoved && Math.abs(net()) < .05 && v >= 1.95, hold: 2, say: 'You needed more than 29.4 N only while the box got faster. To keep the speed, 29.4 N is enough. (A real box also sticks a little before it starts. That comes in stop 5.)', hint: 'Set the push to zero and let the box stop. Then push harder than the friction. What do you do when the box is fast enough?' }
      ],
      height: w => w < 600 ? 320 : 350,
      describe: () => 'A box of 10 kilograms on a floor: ' + FLOOR[lab.v.floor][0].toLowerCase() + '. Its speed is ' + U.fix(v, 1) + ' meters per second. ' + (hand() ? 'A person pushes it with ' + U.fix(hand(), 0) + ' newtons. ' : 'Nobody pushes it. ') + (rub() ? 'Friction holds it back with ' + U.fix(rub(), 0) + ' newtons. ' : 'There is no friction. ') + 'Distance from the flag: ' + U.fix(Math.max(0, x), 1) + ' meters.',
      tick(dt) {
        t += dt; near = Math.min(1, near + dt * 4); const a = net() / M, was = v;
        if (v > 0 || a > 0) { const n = v + a * dt; if (n <= 0) { x += v * v / (-2 * a); v = 0; } else { x += (v + n) / 2 * dt; v = n; } }
        if (mode === 'shove' && x >= 0) { x = 0; v = V0; mode = 'free'; } if (mode !== 'shove' && v > 0) mode = 'free';
        walk = mode === 'shove' || lab.v.push > 0 || (mode === 'rest' && v === 0); if (walk) { steps += (x - at) * 2.7; at = x; }
        if (v > TOP && lab.v.push) { lab.set('push', 0); lab.note('You cannot run faster than 8 m/s, so your hands lose the box.'); }
        if (run && mode === 'free') { run.x = x; if (run.f === 'none' && x > 65) best().none = 99; if (run.x > 50 && !run.far && !lab.memo.t.far) { run.far = true; lab.note(run.f === 'none' ? 'It is far past 50 m. But will this floor ever stop it?' : 'It has passed 50 m, but it is still moving. Where does it stop?'); } }
        if (was > 0 && v === 0) { mode = 'end'; if (run) { best()[run.f] = +x.toFixed(2); lab.save(); lab.note(FLOOR[run.f][0] + ': the box stopped after ' + U.fix(x, 1) + ' m.', 'ok'); if (run.f === 'carpet') lab.hit('carpet'); if (run.f === 'ice') lab.hit('far'); run = null; } else if (shoved && lab.v.push) lab.note('The box has stopped, because your push was weaker than the friction. Shove it again and push harder.'); shoved = false; }
        return v > 0 || near < 1 || (lab.v.floor === 'none' && !L.calm());
      },
      draw(g, w, h) {
        const sm = w < 600, kind = lab.v.floor, b = best(), y = h - (sm ? 54 : 58), top = sm ? 88 : 96, S = Math.min(sm ? 54 : 82, (y - top) / 2.02), cx = w * (sm ? .42 : .46), X = q => cx + (q - x) * S, a = x - cx / S - 1, z = x + (w - cx) / S + 1, H = 1.7 * S, bw = BOX * S, up = kind === 'none' ? 4 : 0;
        /* the hall: a row of lamps behind the box, so they pass by more slowly */
        U.lamps(g, w, top + 5, y, S, cx - x * .6 * S);
        /* how far one shove went on each floor */
        const x0 = sm ? 88 : 104, x1 = w - (sm ? 62 : 78), K = (x1 - x0) / 66; D.text(g, 'how far one shove carries the box', sm ? 12 : 16, 13, { s: 13 });
        Object.entries(FLOOR).forEach(([k, q], i) => { const yy = 31 + i * (sm ? 15.5 : 17), on = k === kind, far = run && run.f === k ? run.x : b[k] || 0, e = Math.min(x1, x0 + far * K); D.text(g, q[0], x0 - 9, yy, { a: 'right', s: 12.5, b: on ? 650 : 500, c: on ? '#fff' : D.c.soft }); D.line(g, x0, yy, x1, yy, 'rgba(120,128,160,.22)', 1); if (!far) return; const c = on ? D.c.disp : 'rgba(125,240,178,.55)'; if (far > 65) { D.arrow(g, x0, yy, x1 + 6, yy, c, 5); D.text(g, 'no end', x1 + 12, yy, { s: 12.5, b: 600, c: '#fff' }); } else { D.box(g, x0, yy - 3, Math.max(2, e - x0), 6, 1.5, c); D.text(g, U.fix(far, far < 10 ? 1 : 0) + ' m', e + 7, yy, { s: 12.5, b: 600, c: '#fff' }); } });
        /* floor with its marks */
        floor(g, w, y, kind, X, a, z, S, t); U.each(Math.max(0, a), z, 1, (q, i) => D.line(g, X(q), y + 25, X(q), y + (i % 5 ? 29 : 32), '#8b90a8', i % 5 ? 1 : 1.8)); U.each(Math.max(0, a), z, 5, q => { const px = X(q); if (px > 16 && px < w - 22) D.text(g, U.fix(q, 0) + ' m', px, y + 43, { a: 'center', s: 13 }); }); U.flag(g, X(0), y, S * .62);
        if (kind === 'ice') { g.globalAlpha = .22; g.save(); g.beginPath(); g.rect(0, y + 1, w, 22); g.clip(); g.translate(0, 2 * y); g.scale(1, -1); U.carton(g, X(x) - bw / 2, y, bw, bw); g.restore(); g.globalAlpha = 1; }
        /* the person: at the box while pushing, otherwise left behind */
        const P = hand(), F = rub(), push = walk && (P > 0), lean = push ? 8 + 14 * Math.min(1, P / 80) : 6, arms = walk ? [54, 58] : [-8, 8], gap = U.hand(H, arms[1], walk ? lean : 0)[0] - 2, px = X(at) - bw / 2 - gap; if (px > -60) { g.globalAlpha = walk ? near : 1; D.person(g, px, y, H, { arms, lean: walk ? lean : 0, step: v > 0 && walk ? steps : null }); g.globalAlpha = 1; }
        /* the box, warm below where it rubs */
        const bx = X(x) - bw / 2, by = y - up; if (v > 0 && F > 0) { g.globalCompositeOperation = 'lighter'; g.save(); g.translate(X(x), y); g.scale(1, .32); D.glow(g, 0, 0, bw * .8, [255, 120, 50], Math.min(.75, F * v / 260)); g.restore(); g.globalCompositeOperation = 'source-over'; } if (up) { g.globalCompositeOperation = 'lighter'; g.save(); g.translate(X(x), y); g.scale(1, .2); D.glow(g, 0, 0, bw * .75, [120, 210, 255], .5); g.restore(); g.globalCompositeOperation = 'source-over'; } U.carton(g, bx, by, bw, bw, '10 kg');
        /* arrows: 1 N is k pixels, 1 m/s is q pixels */
        const k = sm ? .95 : 1.35, q = sm ? 13 : 17, n = s => U.fix(s, s % 1 > .04 && s % 1 < .96 && s < 100 ? 1 : 0) + ' N'; if (v > .05) D.vec(g, X(x), by - bw - 15, v * q, 0, D.c.vel, { name: (sm ? '' : 'speed ') + U.fix(v, 1) + ' m/s', w: 3.4 });
        if (P > 0) D.vec(g, bx + bw + 2, by - bw * .56, P * k, 0, D.c.force, { name: sm ? '' : (mode === 'shove' ? 'shove ' : 'push ') + n(P), w: 4 }); if (P > 0 && sm) D.text(g, (mode === 'shove' ? 'shove ' : 'push ') + n(P), bx + bw + 9, by - bw * .56 + 17, { s: 13, b: 600, c: D.c.force, halo: '#000' });
        if (F > 0) { const len = Math.max(9, F * k); D.arrow(g, bx - 2, by - 6, bx - 2 - len, by - 6, D.c.force, 4); D.text(g, 'friction ' + n(F), bx - 6, y + 13, { a: 'right', s: 13, b: 600, c: D.c.force, halo: '#000' }); }
      }
    };
  };

  /* A bus that brakes and starts again. For a moment the person inside keeps the velocity they had. */
  const T = [0, 2.6, 4.2, 5.8, 7.4], LOOP = 8.4, VB = 9; /* s and m/s: steady, brakes, stands, starts, steady */
  const bus = host => {
    const fig = el('figure', { class: 'fig dark' }), box = el('div', { style: 'position:relative' }); fig.append(box, el('figcaption', { text: 'When the bus brakes, your body keeps its speed for a moment. When the bus starts, your body stays behind. The straps do the same.' })); host.append(fig);
    const speed = q => q < T[1] ? VB : q < T[2] ? VB * (1 - (q - T[1]) / (T[2] - T[1])) : q < T[3] ? 0 : q < T[4] ? VB * (q - T[3]) / (T[4] - T[3]) : VB, way = q => { let s = 0; for (let i = 0; i < 60; i++) s += speed(q * (i + .5) / 60) * q / 60; return s; }, ease = (q, a, b) => { const u = Math.max(0, Math.min(1, (q - a) / (b - a))); return u * u * (3 - 2 * u); };
    L.scene(box, {
      at: 3.4, height: w => w < 520 ? 200 : 250, label: 'A bus from the side with a person standing in it and straps hanging from the ceiling. When the bus brakes, the person and the straps tip forward. When it starts, they tip backward.',
      draw(g, w, h, time) {
        const sm = w < 520, q = time % LOOP, x = way(LOOP) * Math.floor(time / LOOP) + way(q), S = h / (sm ? 5.3 : 4.75), y = h - 26, cx = w * .5, l = Math.min(w * .92, 8.6 * S), H = 1.7 * S, tip = 19 * (ease(q, T[1], T[1] + .5) - ease(q, T[2], T[2] + .35)) - 19 * (ease(q, T[3], T[3] + .5) - ease(q, T[4], T[4] + .35)), brakes = q > T[1] && q < T[2];
        /* the street goes by */
        U.each(x - 9, x + 9, 6, z => { const px = cx + (z - x) * S; D.line(g, px, y, px, y - 3.7 * S, '#3a3e54', 2.4); D.glow(g, px, y - 3.7 * S, S * 1.4, [255, 214, 140], .4); D.dot(g, px, y - 3.7 * S, 3, '#ffe9bd'); }); D.ground(g, 0, w, y, { depth: 22 }); U.each(x - 9, x + 9, 1.5, z => D.line(g, cx + (z - x) * S, y + 12, cx + (z - x + .7) * S, y + 12, '#6d7089', 2));
        const bx = cx - l / 2, by = y - .4 * S, bh = 2.55 * S, bar = by - bh + .4 * S; D.box(g, bx, by - bh, l, bh, .3 * S, '#232a44', '#aeb6d4', 1.6); D.box(g, bx + .14 * S, by - bh + .24 * S, l - .28 * S, 1.42 * S, .14 * S, D.fade(g, 0, by - bh, 0, by - .8 * S, ['#3c4a74', '#2c3658']), 'rgba(190,210,255,.35)', 1); D.box(g, bx + 1, by - .8 * S, l - 2, .3 * S, 0, '#2f6fe5'); D.line(g, bx + .3 * S, bar, bx + l - .3 * S, bar, '#c4c9da', 2);
        for (let i = 0; i < 7; i++) { const sx = bx + l * (.12 + i * .127), an = -tip * 1.25 * Math.PI / 180, ex = sx - Math.sin(an) * .42 * S, ey = bar + Math.cos(an) * .42 * S; D.line(g, sx, bar, ex, ey, '#d5d9ea', 1.6); D.ring(g, ex, ey + 3, 3.4, '#d5d9ea', 1.6); }
        if (brakes) D.glow(g, bx + 2, by - .3 * S, S * .55, [255, 60, 50], .9); D.box(g, bx - 1, by - .4 * S, 4, .24 * S, 1, brakes ? '#ff5a4a' : '#8c2630'); D.box(g, bx + l - 3, by - .4 * S, 4, .24 * S, 1, '#fff2c4');
        /* one person sits, one stands */
        const fy = by - .04 * S; D.box(g, cx - 2.35 * S, fy - .47 * S, .62 * S, .1 * S, 2, '#8f97bd'); D.box(g, cx - 2.4 * S, fy - 1.02 * S, .1 * S, .62 * S, 2, '#8f97bd'); D.line(g, cx - 2.05 * S, fy - .4 * S, cx - 2.05 * S, fy, '#8f97bd', 3); D.person(g, cx - 2.12 * S, fy + .3 * S, H * .94, { sit: true, arms: [28, 32], c: '#8a78d8' }); D.person(g, cx + .5 * S, fy, H, { lean: tip, arms: [-8 - tip * .8, 10 + Math.max(0, tip) * 2.2 + Math.min(0, tip) * .6], c: '#5f7cff' });
        [.19, .8].forEach(u => { const r = .44 * S, wx = bx + l * u; D.dot(g, wx, y - r, r, '#15161f'); D.ring(g, wx, y - r, r, '#4a4e66', 2); D.dot(g, wx, y - r, r * .5, '#aeb3c8'); for (let i = 0; i < 5; i++) { const an = x / .44 + i * D.TAU / 5; D.line(g, wx, y - r, wx + Math.cos(an) * r * .48, y - r + Math.sin(an) * r * .48, '#565b72', 1.4); } });
        /* the two speeds, side by side */
        D.text(g, q < T[1] ? 'steady speed' : q < T[2] ? 'the bus brakes' : q < T[3] ? 'the bus stands' : q < T[4] ? 'the bus starts' : 'steady speed', 14, 17, { s: 14, b: 600, c: '#fff', halo: '#000' });
        const ax = w - (sm ? 74 : 92), k = sm ? 6.4 : 8.4; [['bus', speed(q), 15], ['you', speed(q < .4 ? T[0] : q - .4), 33]].forEach(([s, v, yy]) => { D.text(g, s, ax - 8, yy, { a: 'right', s: 13, b: 600, c: D.c.vel, halo: '#000' }); D.dot(g, ax, yy, 2, D.c.vel); if (v > .3) D.arrow(g, ax, yy, ax + v * k, yy, D.c.vel, 3); });
      }
    }); L.pauseButton(box);
  };

  /* who pulls and pushes: [text with A, B and C, what the question is about] */
  const NET = [
    ['A piano rolls to the right. Two movers push it to the right with A N and B N. Friction pulls it to the left with C N.', 'piano', 1, 1, -1, [80, 220, 10], [80, 220, 10], [90, 240, 10]],
    ['A boat moves to the right, and its motor pushes it that way with A N. The water pushes it to the left with B N, and the wind with C N, also to the left.', 'boat', 1, -1, -1, [400, 900, 20], [150, 500, 10], [60, 200, 10]],
    ['A sled slides to the right. A dog pulls it to the right with A N, and a child pulls it to the left with B N. Friction adds C N to the left.', 'sled', 1, -1, -1, [50, 180, 5], [30, 90, 5], [10, 40, 5]],
    ['Two teams pull at the two ends of a heavy wagon that rolls almost without friction. The team on the right pulls with A N, the team on the left with B N.', 'wagon', 1, -1, 0, [900, 1800, 50], [900, 1800, 50], [0, 0, 1]],
    ['A hospital bed rolls to the right. A nurse pushes it to the right with A N, and a colleague pulls it the same way with B N. Friction pulls it to the left with C N.', 'bed', 1, 1, -1, [40, 120, 5], [30, 100, 5], [20, 60, 5]]
  ];
  const HOLD = [
    ['A tractor pulls a trailer along a flat road at a steady speed. Friction holds the trailer back with A N, and the air with B N. How hard does the tractor pull?', 1, [400, 900, 20], [100, 380, 10], 'Both hold the trailer back, so the pull must cancel both of them. Add them.'],
    ['Two people slide a sofa across a room at a steady speed. One pushes with A N, the other with B N. How big is the friction?', 1, [120, 260, 5], [80, 220, 5], 'Both push the same way, so friction must cancel both of them. Add them.'],
    ['A ship moves at a steady speed. Its engine pushes with A N, and the water holds it back with B N. The rest is wind that blows against the ship. How hard does the wind push?', -1, [6000, 9000, 100], [3000, 5500, 100], 'The engine has to cancel the water <i>and</i> the wind. How much is left for the wind?'],
    ['A snowmobile pulls a sled over flat snow at a steady speed, with A N. The snow holds the sled back with B N. How hard does the air hold it back?', -1, [300, 500, 10], [150, 280, 10], 'The pull has to cancel the snow <i>and</i> the air. How much is left for the air?'],
    ['An elevator goes up at a steady speed. The Earth pulls it down with A N, and friction in the rails holds it back with B N. How hard does the cable pull?', 1, [8000, 14000, 200], [200, 900, 50], 'Going up, both act against the motion, so the cable must cancel both. Add them.']
  ];
  const THING = [['A sled slides over the snow', 'sled'], ['A shopping cart rolls', 'cart'], ['A box slides across a warehouse floor', 'box'], ['A boat moves', 'boat'], ['A cyclist rides', 'cyclist'], ['A skateboard rolls', 'skateboard']];

  L.stop({
    id: 'inertia', n: 1, title: 'What keeps things moving?', why: 'You push a box, it moves. You stop pushing, it stops. So does everything need a push to keep going?', secs: ['4.1', '4.2'], min: 20,
    gist: 'If the net force is zero, the velocity stays the same. Things do not need a push to keep moving. They need one to change.',
    blocks: [
      { t: 'recall', from: 'From unit 2', q: { ask: 'A car drives along a straight road at a steady 20 m/s. What is its acceleration?', a: 0, options: [['0 m/s^{2}', 'Right. Acceleration is the change of velocity in each second, and here nothing changes.'], ['20 m/s^{2}', 'That is its velocity. The acceleration tells how much the velocity changes in each second.'], ['9.80 m/s^{2}', 'That is the acceleration of something that falls freely.']] } },

      { t: 'guess', ask: 'A spacecraft is far away from any star. It turns off its engine. What happens to its speed?', a: 1, options: [
        { t: 'It gets slower, bit by bit, and stops.', say: 'On Earth most things do that, because something rubs against them. In empty space nothing does, so the spacecraft keeps its speed.' },
        { t: 'It stays the same.', say: 'Yes. Nothing pushes it forward and nothing holds it back, so nothing changes.' },
        { t: 'It drops to zero as soon as the push is used up.', say: 'A push is not stored in the spacecraft. It only acts while the engine runs. After that, the spacecraft keeps the speed it has.' }] },

      { t: 'lab', sim: 'slide', title: 'One shove, four floors', intro: 'A box of 10 kg stands on a long floor. A shove gets it to 6.0 m/s, and at the flag the hands let go. The <b>net force</b> is what is left when you add up all the forces on the box.' },

      { t: 'text', title: 'Moving needs no push', verdict: true, body: [
        '<p>More than 2,000 years ago, Aristotle taught that things move only as long as something pushes them. It looks that way because friction is almost everywhere. You took the friction away, and the box went on forever.</p>',
        '<p>On the wood you pushed with +29.4 N, and friction pushed with \u221229.4 N. Plus means to the right, minus to the left. That adds up to a net force of zero, so the speed did not change.</p>',
        '<div class="eq">if *F*_{net} = 0, then *v* stays the same <small><b>Newton\u2019s first law.</b> Without a net force, a thing that stands still stays at rest, and a thing that moves keeps its speed and its direction.</small></div>',
        '<p>Everything resists a change of its velocity. This is called <b>inertia</b>. More <b>mass</b> means more inertia. You feel your own inertia on a bus:</p>', bus,
        '<p>No force throws you forward when the bus brakes. The bus gets slower, and you keep the speed you had, until your feet and your hands slow you down too.</p>'] },

      { t: 'sort', title: 'Zero or not?', ask: 'Is the net force on the thing in each sentence zero? Ask yourself whether its velocity changes.', cats: ['Net force is zero', 'Net force is not zero'], miss: 'Look at the velocity. If it changes, some force is left over. If it stays the same, the forces cancel.', items: [
        ['A truck drives at a steady 55 mi/h on a straight road.', 0, 'Right. The velocity does not change, so all the forces on the truck cancel.'],
        ['A hockey puck slides over the ice and gets slower.', 1, 'Right. A small friction force is left over, and it takes speed away.'],
        ['A book lies on a shelf.', 0, 'Right. It stays at rest. The Earth pulls it down, the shelf pushes it up, and the two cancel.'],
        ['A skydiver has just jumped and falls faster and faster.', 1, 'Right. The velocity grows, so the pull of the Earth is not canceled.'],
        ['An elevator goes up at a steady speed.', 0, 'Right. Moving up needs no extra force. Only getting faster does.'],
        ['A car drives through a curve at a steady 30 mi/h.', 1, 'Right. The speed is steady, but the direction changes, and so the velocity changes too.']] },

      { t: 'example', title: 'A barge on a river', ask: 'A tugboat pulls a barge to the right with 12,000 N. The water pushes the barge to the left with 9,500 N, and the wind pushes it to the left with 1,000 N. What is the net force, and what does it do?', steps: [
        ['Choose a positive direction. Here right is plus.', ''],
        ['Write down every force with its sign.', '+12,000 N, \u22129,500 N, \u22121,000 N'],
        ['Add them up.', '*F*_{net} = 12,000 N \u2212 9,500 N \u2212 1,000 N = +1,500 N'],
        ['The net force is not zero, so the velocity changes. It points to the right, so the barge gets faster to the right.', '']] },

      { t: 'faded', ask: 'A car has broken down. Two people push it to the right with 250 N and 320 N. Friction holds it back with 480 N.', lines: [
        { line: 'The net force on the car:', ans: 90, unit: 'N', traps: [[1050, 'You added all three. Friction points the other way, so it counts as minus.'], [570, 'That is what the two people do together. Now take away the friction.']], hint: 'Right is plus. The two pushes count as plus, the friction as minus.', steps: ['*F*_{net} = 250 N + 320 N \u2212 480 N = 90 N'], say: 'Right. 90 N are left over, so the car gets faster.' },
        { line: 'Now the car rolls, and they want to keep its speed steady. How hard must they push together?', ans: 480, unit: 'N', traps: [[570, 'With 570 N the car would still get faster. What is the net force when the speed is steady?'], [0, 'Without a push, the friction would slow the car down.'], [90, 'That was the net force while the car got faster. When the speed is steady, the net force is zero.']], hint: 'When the speed is steady, the net force is zero. What must the push cancel?', steps: ['Steady speed: *F*_{net} = 0', 'push \u2212 480 N = 0', 'push = 480 N'], say: 'Right. The push only has to cancel the friction.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        const n = q => U.fix(q, 0), put = (s, A, B, C) => s.replace('A N', n(A) + ' N').replace('B N', n(B) + ' N').replace('C N', n(C) + ' N');
        if (k % 3 === 0) { const q = r.pick(NET); let A, B, C, f; do { A = r.step(...q[5]); B = r.step(...q[6]); C = r.step(...q[7]); f = q[2] * A + q[3] * B + q[4] * C; } while (Math.abs(f) < 20); const parts = [[q[2], A], [q[3], B], [q[4], C]].filter(p => p[0]), sum = parts.reduce((s, p) => s + p[1], 0); return { ask: put(q[0], A, B, C) + ' What is the net force on the ' + q[1] + '? Right is positive, so include the sign.', ans: f, unit: 'N', traps: [[sum, 'You added all the sizes. Forces to the left count as minus.'], [-sum, 'You added all the sizes. Only forces to the left count as minus.']], hint: 'Give each force a sign: plus for right, minus for left. Then add them.', steps: ['With signs: ' + parts.map(p => (p[0] > 0 ? '+' : '\u2212') + n(p[1]) + ' N').join(', '), '*F*_{net} = ' + parts.map((p, i) => (i ? (p[0] > 0 ? ' + ' : ' \u2212 ') : (p[0] > 0 ? '' : '\u2212')) + n(p[1])).join('') + ' = ' + U.sign(f, 0) + ' N'], say: 'Right. The velocity changes toward the ' + (f > 0 ? 'right' : 'left') + '.' }; }
        if (k % 3 === 1) { const q = r.pick(HOLD), A = r.step(...q[2]), B = r.step(...q[3]), f = A + q[1] * B; return { ask: put(q[0], A, B, 0), ans: f, unit: 'N', traps: [[A - q[1] * B, q[4]], [0, 'The <i>net</i> force is zero, not this one. The forces have to cancel each other.']], hint: 'The speed is steady, so the net force is zero. What pushes one way must be as big as what pushes the other way.', steps: ['Steady speed: *F*_{net} = 0, so the forces cancel.', n(A) + (q[1] > 0 ? ' + ' : ' \u2212 ') + n(B) + ' = ' + n(f) + ' N'] }; }
        const [s, what] = r.pick(THING), A = r.step(20, 90, 5), kind = r.pick([0, 0, 1, 1, 2]), B = kind === 2 ? A : kind ? A + r.step(5, 40, 5) : Math.max(5, A - r.step(5, 40, 5)), left = r() < .5, dir = left ? 'left' : 'right', back = left ? 'right' : 'left', d = Math.abs(A - B);
        return { ask: s + ' to the ' + dir + '. Forces of ' + A + ' N act to the ' + dir + ', and forces of ' + B + ' N act to the ' + back + '. What happens to the ' + what + '?', a: kind, fixed: true, pic: U.pushPic({ v: left ? -1 : 1, [dir]: [[A + ' N', A]], [back]: [[B + ' N', B]], label: 'A block that moves to the ' + dir + ', with ' + A + ' newtons to the ' + dir + ' and ' + B + ' newtons to the ' + back + '.' }), options: [
          ['It gets faster.', kind === 0 ? 'Right. The net force is ' + d + ' N in the direction of motion.' : kind === 1 ? 'The bigger force points against the motion. What does that do to the speed?' : 'The forces are equally big and opposite. What is left over?'],
          ['It gets slower.', kind === 1 ? 'Right. The net force is ' + d + ' N against the motion.' : kind === 0 ? 'The bigger force points in the direction of motion. What does that do to the speed?' : 'The forces cancel, so nothing slows it down.'],
          ['Its speed stays the same.', kind === 2 ? 'Right. The forces cancel, and the velocity stays as it is.' : 'That would need a net force of zero. Here ' + d + ' N are left over.'],
          ['It stops at once.', 'A net force changes the velocity bit by bit, never all at once. And ' + (kind === 2 ? 'here the net force is zero.' : 'which way does the net force point here?')]] };
      }) },

      { t: 'check', qs: [
        { ask: 'A truck drives at a steady 60 mi/h on a flat, straight highway. What is true about the forces on it?', a: 2, options: [['The forward push is bigger than the forces that hold it back.', 'Then the truck would get faster. Look at its speed again.'], ['No forces act on it.', 'The road and the air do push on it. But what do they add up to?'], ['They all cancel.', 'Right. A steady velocity means a net force of zero. The engine only makes up for friction and for the <b>drag</b> of the air.']] },
        { ask: 'Your bag stands on the floor of a bus. The bus brakes hard, and the bag slides forward. Why?', a: 0, options: [['The bag tends to keep the speed it had.', 'Right. The bus slows down, but the friction on the bag is too small to slow it down just as much.'], ['The braking pushes the bag forward.', 'What could push it? Nothing behind the bag touches it. The bus just slows down more than the bag does.'], ['The front of the bus pulls on it.', 'The front of the bus never touches the bag. Think about what the bag was doing before.']] },
        { ask: 'Which one has the most inertia?', a: 1, options: [['A tennis ball that flies at 40 m/s', 'It is fast, but its mass is tiny. How hard is it to change its velocity?'], ['A bowling ball that lies still', 'Right. Inertia depends on the mass, not on the speed.'], ['A soccer ball that rolls at 5 m/s', 'Inertia does not depend on the speed. Compare the masses.']] },
        { ask: 'You kick a ball across a field. It rolls and slowly comes to rest. What does Newton\u2019s first law say about that?', a: 1, options: [['The force of the kick is used up.', 'The kick acted only while your foot touched the ball. A ball does not carry a force along.'], ['Another force acts on the ball after the kick.', 'Right. The grass and the air hold it back. Without them it would roll on and on.'], ['Every motion ends by itself.', 'On smooth ice the same ball would roll much farther. What is different there?']] }] },

      { t: 'book', secs: ['4.1', '4.2'], look: ['Which forces the book calls external, and why only those count for the net force.', 'The words the book uses for inertia, and how it connects inertia with mass.'], q: { ask: 'Things at rest stay at rest, and moving things keep moving. What does the book call this property?', a: 1, options: [['Momentum', 'That word comes later in the book and means mass times velocity.'], ['Inertia', 'Right. The more mass something has, the more inertia it has.'], ['Weight', 'Weight is a force: the pull of the Earth on a thing.']] } },

      { t: 'tell', ask: 'A friend says: \u201cIf I stop pedaling, my bike stops. So moving things need a force to keep moving.\u201d What do you answer?', model: 'On a flat road, your bike stops because the air and the friction hold it back. They are a net force against the motion, and that is why the speed changes. Your pedaling only cancels them. If there were no friction and no air, the bike would keep its speed forever without any pedaling.', points: ['Friction and air act on the bike and slow it down.', 'When the speed is steady, pedaling cancels these forces, so the net force is zero.', 'Without friction and air, the bike would go on without a push.'] }
    ]
  });
})();
