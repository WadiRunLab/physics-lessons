/* Stop 2. The law of reflection, the image behind a flat mirror, rough and curved mirrors. OpenStax 25.2 and 25.7 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u9, el = L.el, TAU = D.TAU, HEAD = [255, 200, 87], SHOE = [96, 214, 255];

  /* ---------- a person in front of a mirror on the wall ----------
     All heights in meters above the floor. The eyes are 10 cm below the top of the head. The image is as far behind the wall as the person is in front,
     so the eye sees it through the mirror like through a window: from 2a - eye up to 2b - eye. */
  L.sims.wall = lab => {
    let P = null, off = null, close = false, far = false;
    const H = () => lab.v.h, eye = () => H() - .1, d = () => lab.v.d, a = () => lab.v.a, b = () => lab.v.b, low = () => Math.max(0, 2 * a() - eye()), high = () => Math.min(H(), 2 * b() - eye()), part = () => Math.max(0, high() - low()) / H(), all = () => part() > .999, size = () => b() - a(), is = (x, y) => Math.abs(x - y) < .01;
    return {
      controls: [
        { k: 'a', name: 'Lower edge of the mirror', min: 0, max: 1.6, step: .05, def: .4, unit: 'm', dec: 2 },
        { k: 'b', name: 'Upper edge of the mirror', min: .5, max: 2.1, step: .05, def: 2, unit: 'm', dec: 2 },
        { k: 'd', name: 'From you to the mirror', min: .5, max: 2, step: .1, def: 1.2, unit: 'm', dec: 1 },
        { k: 'h', name: 'How tall you are', min: 1.5, max: 2, step: .1, def: 1.8, unit: 'm', dec: 2 }],
      change(k) {
        if (k === 'a' && b() < a() + .099) lab.set('b', +Math.min(2.1, a() + .1).toFixed(2)); if (k === 'b' && a() > b() - .099) lab.set('a', +Math.max(0, b() - .1).toFixed(2));
        /* walking with the shoes out of sight */
        if (low() < .1) { close = far = false; return; } if (d() <= .65) close = true; if (d() >= 1.85) far = true; if (close && far) lab.hit('walk');
      },
      meters: [{ name: 'Mirror', val: () => L.fix(size(), 2) + '\u00a0m tall' }, { name: 'You see', val: () => all() ? 'all of you' : Math.round(100 * part()) + '% of you' }, { name: 'To your image', val: () => L.fix(2 * d(), 1) + '\u00a0m' }],
      tasks: [
        { id: 'half', ask: 'Make the mirror as small as you can, but so that you still see yourself from head to toe.', hint: 'Raise the lower edge until your shoes begin to disappear, then go back one step. Do the same with the upper edge.', when: () => all() && size() < H() / 2 + .02, say: 'This mirror is half as tall as you. The light from your shoes hits it halfway up to your eyes.' },
        { id: 'walk', ask: 'Raise the lower edge until your shoes are gone. Now walk: first close to the mirror, then far away. Do your shoes come back?', hint: 'Go to 0.5 m and to 2.0 m, and don\u2019t touch the mirror.', say: 'They don\u2019t come back. Your image walks with you, so near or far you see the same part of yourself.' },
        { id: 'three', ask: 'Stand so that you are 3.0 m away from your image.', when: () => is(d(), 1.5), say: 'You are 1.5 m in front of the mirror, and your image is 1.5 m behind it. Together that is 3.0 m.' },
        { id: 'family', ask: 'One mirror for a person of 1.50 m and a person of 2.00 m: each of them wants to see all of themselves. Make it as small as possible.', hint: 'One of the two decides where the lower edge has to be, the other one decides about the upper edge.', when: () => is(a(), .7) && is(b(), 1.95), say: 'It reaches from 0.70 m to 1.95 m. The short person needs the low edge, the tall person needs the high edge.' }],
      height: w => w < 600 ? Math.round((w - 20) / 4.75 * 2.12) + 70 : 390,
      describe: () => 'A person ' + L.fix(H(), 2) + ' meters tall stands ' + L.fix(d(), 1) + ' meters in front of a wall with a mirror. The mirror reaches from ' + L.fix(a(), 2) + ' to ' + L.fix(b(), 2) + ' meters above the floor. The image stands ' + L.fix(d(), 1) + ' meters behind the wall. The person sees ' + (all() ? 'all of the image.' : Math.round(100 * part()) + ' percent of the image.'),
      grab(x, y, w, h, r) { if (!P) return null; const t = Math.hypot(x - P.hx, y - P.Y(b())), q = Math.hypot(x - P.hx, y - P.Y(a())); if (Math.min(t, q) < 14 + r * .7) return t < q ? 'b' : 'a'; return Math.abs(x - P.X(-d())) < 20 + r * .8 && y > P.Y(H()) - 10 && y < P.y0 + 14 ? 'you' : null; },
      drag(q, x, y) {
        if (q === 'you') { if (off === null) off = x - P.X(-d()); const v = U.lim(Math.round((P.cx - x + off) / P.s * 10) / 10, .5, 2); if (v !== d()) lab.set('d', v, true); return; }
        if (off === null) off = y - P.Y(lab.v[q]); const v = +(Math.round((P.y0 - y + off) / P.s * 20) / 20).toFixed(2), z = q === 'a' ? U.lim(v, 0, 1.6) : U.lim(v, .5, 2.1); if (z !== lab.v[q]) lab.set(q, z, true);
      },
      drop() { off = null; },
      draw(g, w, h) {
        const sm = w < 600, y0 = h - 42, s = Math.min((w - 20) / 4.75, (y0 - (sm ? 26 : 14)) / 2.12), cx = Math.round(w / 2), X = x => cx + x * s, Y = y => y0 - y * s, D0 = d(), E = eye(), A = a(), B = b(), man = (x, f, o) => D.person(g, x, y0, H() * s / .987, { face: f, arms: [-7, 9], ...o }), hx = cx + (sm ? 21 : 24); P = { X, Y, cx, y0, s, hx };
        /* what the eye sees in the mirror, and through it like through a window */
        const xe = X(-D0) + s * .05, u = (w - cx) / s / D0; g.beginPath(); g.moveTo(xe, Y(E)); g.lineTo(cx, Y(B)); g.lineTo(w, Y(B + (B - E) * u)); g.lineTo(w, Y(A + (A - E) * u)); g.lineTo(cx, Y(A)); g.closePath(); g.save(); g.beginPath(); g.rect(0, 0, w, y0); g.clip(); g.beginPath(); g.moveTo(xe, Y(E)); g.lineTo(cx, Y(B)); g.lineTo(w, Y(B + (B - E) * u)); g.lineTo(w, Y(A + (A - E) * u)); g.lineTo(cx, Y(A)); g.closePath(); g.fillStyle = 'rgba(140,180,255,.1)'; g.fill(); g.restore();
        D.ground(g, 0, w, y0, { depth: 12 });
        /* the image: only the part that shows in the mirror is bright */
        g.save(); g.globalAlpha = .2; man(X(D0), -1); g.restore(); if (part() > 0) { g.save(); g.beginPath(); g.rect(X(D0) - s, Y(high()) - (high() >= H() ? 4 : 0), 2 * s, (high() - low()) * s + (low() <= 0 ? 6 : 0) + 4); g.clip(); g.globalAlpha = .92; man(X(D0), -1); g.restore(); }
        /* the wall and the mirror on it */
        D.box(g, cx, 6, 7, y0 - 6, 0, D.fade(g, cx, 0, cx + 7, 0, ['#3a3e52', '#1a1c26'])); D.glow(g, cx - 2, (Y(A) + Y(B)) / 2, (B - A) * s * .5, [150, 190, 255], .2); D.box(g, cx - 5, Y(B), 6, (B - A) * s, 1, D.fade(g, 0, Y(B), 0, Y(A), ['#e8f1ff', '#9fc0f0', '#dcebff']));
        man(X(-D0), 1);
        /* the two rays that matter: from the shoes and from the top of the head to the eye */
        [[H(), HEAD], [0, SHOE]].forEach(([y, c]) => {
          const m = (y + E) / 2, hit = m >= A - .001 && m <= B + .001, x1 = xe, yy = y ? y : .03, css = U.css(c); U.ray(g, [[x1, Y(yy)], [cx - 5, Y(m)]], { c, a: hit ? .9 : .4, w: 1.8 }); U.tip(g, x1, Y(yy), cx - 5, Y(m), css, .55);
          if (hit) { U.ray(g, [[cx - 5, Y(m)], [xe, Y(E)]], { c, a: .9, w: 1.8 }); U.tip(g, cx - 5, Y(m), xe, Y(E), css, .5); g.globalAlpha = .75; D.line(g, cx + 7, Y(m), X(D0) - s * .05, Y(yy), css, 1.3, [4, 5]); g.globalAlpha = 1; } else D.dot(g, cx, Y(m), 3.5, U.css(c, .55));
          if (!y && hit) { const n = Math.min(s * .34, D0 * s * .6), t = Math.atan2(E - m, D0 - .05); D.line(g, cx - 5, Y(m), cx - 5 - n * 1.5, Y(m), 'rgba(255,255,255,.55)', 1.2, [4, 4]); U.arc(g, cx - 5, Y(m), n, Math.PI, Math.PI + t, 'rgba(255,255,255,.8)', '', { w: 1.4 }); U.arc(g, cx - 5, Y(m), n * .86, Math.PI - t, Math.PI, 'rgba(255,255,255,.8)', '', { w: 1.4 }); }
        });
        D.dot(g, xe, Y(E), sm ? 2 : 2.8, '#141726');
        /* distances on the floor */
        [[-1, 'you'], [1, 'your image']].forEach(([j, n]) => { const x = X(j * D0), q = y0 + 13; D.line(g, x, q, cx + 3, q, D.c.disp, 1.6); D.line(g, x, q - 4, x, q + 4, D.c.disp, 1.6); D.text(g, L.fix(D0, 1) + ' m', (x + cx) / 2, q + 15, { a: 'center', s: sm ? 12.5 : 13.5, b: 600, c: D.c.disp, max: D0 * s - 4 }); const v = Y(H()) - (sm ? 12 : 15), near = j > 0 && [A, B].some(q => Math.abs(Y(q) - v) < 19); D.text(g, n, near ? Math.max(x, hx + (sm ? 50 : 98)) : x, v, { a: 'center', s: 13, c: j < 0 ? '#fff' : D.c.soft, halo: '#000' }); }); D.line(g, cx + 3, y0 + 9, cx + 3, y0 + 17, D.c.disp, 1.6);
        D.handle(g, X(-D0), Y(H() * .62), 'x', { r: sm ? 10 : 11 }); [A, B].forEach(v => { D.line(g, cx + 1, Y(v), hx, Y(v), '#fff', 1.4); D.handle(g, hx, Y(v), 'y', { r: sm ? 9 : 10 }); if (!sm) D.text(g, L.fix(v, 2) + ' m', hx + 14, Y(v), { s: 13, b: 600, c: '#fff', halo: '#000' }); });
      }
    };
  };

  /* ---------- a laser and a mirror that turns ----------
     The light comes from the left. The mirror is turned by t, so its normal points t degrees above the laser, and the light leaves 2t degrees above it. */
  L.sims.laser = lab => {
    let P = null; const t = () => lab.v.t, STAR = 70;
    return {
      controls: [{ k: 't', name: 'Turn of the mirror', min: 0, max: 80, step: 1, def: 18, show: v => v + '\u00b0' }],
      meters: [{ name: 'Angle in', val: () => t() + '\u00b0' }, { name: 'Angle out', val: () => t() + '\u00b0' }, { name: 'Light on the scale', val: () => 2 * t() + '\u00b0' }],
      tasks: [
        { id: 'back', ask: 'Turn the mirror until the light goes straight back into the laser.', when: () => t() === 0, say: 'The light comes back on its own line. It hits the mirror straight on, so both angles are zero.' },
        { id: 'star', ask: 'Now hit the star. It hangs at 70\u00b0 on the scale.', when: () => 2 * t() === STAR, say: 'The mirror stands at 35\u00b0, and 35\u00b0 in plus 35\u00b0 out makes 70\u00b0. The two angles are always the same.' },
        { id: 'ten', ask: 'Turn the mirror by 10\u00b0 more, to 45\u00b0. How far does the light move on the scale?', when: () => t() === 45 && lab.memo.t.star, say: 'The light moves by 20\u00b0, twice as far as the mirror. The angle in and the angle out both grow by 10\u00b0.' }],
      height: w => w < 600 ? Math.min(300, Math.round(w / 2) + 46) : 370,
      describe: () => 'A laser shines from the left on a mirror that can turn. The mirror is turned by ' + t() + ' degrees. The light comes in at ' + t() + ' degrees from the normal and goes out at ' + t() + ' degrees on the other side. On the round scale it lands at ' + 2 * t() + ' degrees from the laser.',
      grab: (x, y, w, h, r) => P && (Math.hypot(x - P.hx, y - P.hy) < 14 + r || Math.hypot(x - P.cx, y - P.cy) < P.l) ? 'mirror' : null,
      drag(q, x, y) { if (Math.hypot(x - P.cx, y - P.cy) < 12) return; const v = U.lim(Math.round(Math.atan2(x - P.cx, P.cy - y) * 180 / Math.PI), 0, 80); if (v !== t()) lab.set('t', v, true); },
      draw(g, w, h) {
        const sm = w < 600, cy = h - (sm ? 40 : 46), R = Math.min(w / 2 - (sm ? 34 : 60), cy - (sm ? 34 : 38)), cx = w / 2, l = Math.min(76, R * .36), a = t() * Math.PI / 180, at = (b, r) => [cx - Math.cos(b * Math.PI / 180) * r, cy - Math.sin(b * Math.PI / 180) * r], hit = 2 * t() === STAR; P = { cx, cy, l, hx: cx + Math.sin(a) * (l + 4), hy: cy - Math.cos(a) * (l + 4) };
        /* round scale: 0 degrees at the laser */
        g.beginPath(); g.arc(cx, cy, R, Math.PI, Math.PI * 1.9); g.strokeStyle = '#4a4e66'; g.lineWidth = 1.4; g.stroke(); for (let b = 0; b <= 160; b += 5) { const p = at(b, R), q = at(b, R + (b % 10 ? 4 : 8)); D.line(g, ...p, ...q, '#8b90a8', 1.2); if (b % (sm ? 40 : 20) === 0) { const n = at(b, R + 20); D.text(g, b + '\u00b0', n[0], n[1] + (b ? 0 : -10), { a: 'center', s: 13 }); } }
        /* the star */
        const s = at(STAR, R - 1), sr = sm ? 10 : 13; if (hit) { g.globalCompositeOperation = 'lighter'; D.glow(g, ...s, sr * 5, [255, 214, 100], .9); g.globalCompositeOperation = 'source-over'; } g.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? sr * .45 : sr; g.lineTo(s[0] + Math.cos(q) * r, s[1] + Math.sin(q) * r); } g.closePath(); g.fillStyle = hit ? '#fff3c4' : '#6b5a2c'; g.fill(); g.strokeStyle = D.c.gold; g.lineWidth = 1.6; g.stroke();
        /* the normal: it stands straight up on the mirror */
        const n = at(t(), R * .74); D.line(g, cx, cy, ...n, 'rgba(255,255,255,.6)', 1.3, [6, 5]); if (t() > 8) { const q = at(t(), R * .74 + 12); D.text(g, 'normal', q[0], q[1], { a: 'center', s: 13, halo: '#000' }); }
        /* mirror */
        g.save(); g.translate(cx, cy); g.rotate(a); D.box(g, 0, -l, 9, 1.48 * l, 2, D.fade(g, 0, 0, 9, 0, ['#565b72', '#20222e'])); D.box(g, -2.5, -l, 4, 1.48 * l, 1, D.fade(g, 0, -l, 0, l * .48, ['#f0f6ff', '#9fc0f0', '#e2eeff'])); g.restore();
        /* the light */
        const x1 = cx - R + (sm ? 44 : 50), e = at(2 * t(), R); U.ray(g, [[x1, cy], [cx, cy], e], { c: [255, 58, 66], w: 2.4 }); if (t() > 2) { U.tip(g, x1, cy, cx, cy, '#ffc0c4', .5); U.tip(g, cx, cy, ...e, '#ffc0c4', .55); } g.globalCompositeOperation = 'lighter'; D.glow(g, cx, cy, 20, [255, 90, 90], .8); if (t() > 2) D.glow(g, ...e, 26, [255, 80, 80], .95); g.globalCompositeOperation = 'source-over'; if (t() > 2) D.dot(g, ...e, 3, '#ffe2e2');
        if (t() > (sm ? 8 : 5)) { const r = R * .36, A0 = Math.PI, A1 = Math.PI + a, A2 = Math.PI + 2 * a; U.arc(g, cx, cy, r, A0, A1, D.c.beam, t() + '\u00b0', { out: t() < 14 ? 22 : 18 }); U.arc(g, cx, cy, r * 1.12, A1, A2, D.c.gold, t() + '\u00b0', { out: t() < 14 ? 22 : 18 }); }
        U.laser(g, x1, cy, 0, { l: sm ? 50 : 60 }); D.text(g, 'laser', x1 - (sm ? 26 : 32), cy + 21, { a: 'center', s: 13 }); D.handle(g, P.hx, P.hy, 'xy', { r: sm ? 10 : 11 });
      }
    };
  };

  /* Headlights on a dry road and on a wet road at night */
  const roads = host => L.figure(host, { dark: true, height: w => w < 480 ? 236 : 158, label: 'Two pictures of a car at night. On a dry, rough road the light of the headlight goes off in all directions, and some of it comes back to the driver. On a wet, smooth road all of it goes on forward, away from the driver.', cap: 'A dry road is rough and sends light in all directions, also back to the driver. A wet road is smooth, and its light goes away from the driver.', draw(g, w, h) {
    const sm = w < 480, W = sm ? w : w / 2, H = sm ? h / 2 : h; [0, 1].forEach(wet => { g.save(); g.translate(sm ? 0 : wet * W, sm ? wet * H : 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const y = H - 26, l = Math.min(W * .38, 118), x = 12 + l / 2, lx = x + l * .48, ly = y - l * .14, px = x + l * .48 + W * .26, eyeX = x + l * .02, eyeY = y - l * .25;
      D.ground(g, 0, W, y, { depth: 16, line: wet ? '#7fb6e8' : '#8b90a8' }); if (wet) D.line(g, 0, y + 1.5, W, y + 1.5, 'rgba(110,180,240,.55)', 3); else for (let i = 0; i < W; i += 7) D.dot(g, i, y, 1.8 + (i * 7 % 3) * .5, '#8b90a8');
      D.car(g, x, y, l, { c: '#5a6fc8', lamp: .35 }); const c = [255, 226, 150]; U.ray(g, [[lx, ly], [px, y - 2]], { c, w: 2.2 }); U.tip(g, lx, ly, px, y - 2, '#fff1c8', .62);
      const v = Math.atan2(y - 2 - ly, px - lx), out = wet ? [[-v, W * .5, 1]] : [-.32, -.8, -1.25, -1.7, -2.1].map(q => [q, H * .34, .5]).concat([[Math.atan2(eyeY - y + 2, eyeX - px), Math.hypot(eyeX - px, eyeY - y + 2), .8]]); out.forEach(([q, n, k]) => { const ex = px + Math.cos(q) * n, ey = y - 2 + Math.sin(q) * n; U.ray(g, [[px, y - 2], [ex, ey]], { c, a: k, w: 1.7 }); if (k !== .8) U.tip(g, px, y - 2, ex, ey, '#fff1c8', .8, 7); }); D.glow(g, px, y - 2, 14, c, .8); if (!wet) D.dot(g, eyeX, eyeY, 3.2, '#fff');
      D.text(g, wet ? 'wet road' : 'dry road', W - 10, 15, { a: 'right', s: 13.5, b: 600, c: '#fff' }); if (wet && !sm) D.line(g, 0, 10, 0, H - 10, D.c.line, 1); g.restore(); });
  } });

  /* A mirror that bends. Its shape is a parabola, so parallel light meets exactly in one point (or seems to come from one point). */
  const curved = host => {
    let b = 6; const f = L.figure(host, { dark: true, height: w => w < 480 ? 176 : 200, label: 'Parallel light falls on a mirror that can be bent. A hollow mirror brings the light together in one point. A bulging mirror spreads it.', draw(g, w, h) {
      const x0 = w * .66, cy = h / 2, k = b / 10 * .0024, H = h * .4, F0 = k ? 1 / (4 * k) : 0, X = y => x0 - k * y * y; const p = []; for (let y = -H; y <= H; y += 3) p.push([X(y), cy + y]); D.path(g, p.map(q => [q[0] + 4, q[1]]), '#4a4e64', 8); D.path(g, p, '#dbe9ff', 3);
      for (let i = -3; i <= 3; i++) { const y = i * H * .26, x = X(y); U.ray(g, [[0, cy + y], [x, cy + y]], { c: [255, 214, 120], a: .75, w: 1.7 }); U.tip(g, 0, cy + y, x, cy + y, '#ffe9b8', .22, 7);
        /* the reflected ray runs through the point where all of them meet, in front of the mirror or behind it */
        let dx = -1, dy = 0; if (k) { const vx = x0 - F0 - x, vy = -y, n = Math.hypot(vx, vy) * (k > 0 ? 1 : -1); dx = vx / n; dy = vy / n; } const n = Math.min(w * .62, dx < 0 ? x / -dx : w); U.ray(g, [[x, cy + y], [x + dx * n, cy + y + dy * n]], { c: [120, 205, 255], a: .8, w: 1.7 }); if (k < 0) { g.globalAlpha = .5; D.line(g, x + 8, cy + y, x0 - F0, cy, '#78cdff', 1, [3, 5]); g.globalAlpha = 1; } }
      if (k > 0) { g.globalCompositeOperation = 'lighter'; D.glow(g, x0 - F0, cy, 24, [190, 230, 255], .9); g.globalCompositeOperation = 'source-over'; }
    } });
    const out = el('output', {}), r = el('input', { type: 'range', min: -10, max: 10, step: 1, value: b, 'aria-label': 'Bend the mirror', oninput: () => { b = +r.value; put(); } }), put = () => { r.style.setProperty('--at', (b + 10) * 5 + '%'); f.view.paint(); const s = b > 0 ? 'hollow' : b < 0 ? 'bulging' : 'flat'; out.textContent = s; r.setAttribute('aria-valuetext', s); }; host.append(el('div', { class: 'fig-ctl' }, r, out)); put();
  };

  L.stop({
    id: 'mirror', n: 2, title: 'How big must the mirror be?', why: 'You want to see yourself from head to toe. How tall must the mirror be, and does it help to step back?', secs: ['25.2', '25.7'], min: 20,
    gist: 'Light leaves a mirror at the same angle at which it arrives. So your image stands as far behind the mirror as you stand in front, and half your height is enough to see all of you.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'You hold your hand in the light of a tiny lamp. Then you move it closer to the lamp. What does its shadow on the wall do?', a: 0, options: [
        ['It grows.', 'Right. The light passes your hand closer to the lamp, so the shadow has more room to spread.'],
        ['It shrinks.', 'Think of the straight lines from the lamp past the edges of your hand. Close to the lamp, do they open wide or stay narrow?'],
        ['It keeps its size.', 'The size of the shadow depends on two distances: from the lamp to your hand, and from the lamp to the wall. Which of them did you change?']] } },

      { t: 'guess', ask: 'You want to see yourself from head to toe in a flat mirror on the wall. How tall must the mirror be at least?', a: 1, options: [
        { t: 'As tall as you', say: 'Half of that is enough. The light from your shoes doesn\u2019t come from the bottom of the mirror. It hits the mirror halfway up to your eyes.' },
        { t: 'Half as tall as you', say: 'Yes, and it doesn\u2019t matter how far away you stand.' },
        { t: 'It depends. If you step back, a smaller one will do.', say: 'Many people think so. But when you step back, your image steps back too, and you see the same part of yourself as before.' }] },

      { t: 'lab', sim: 'wall', title: 'A mirror on the wall', intro: 'You see the room from the side. Drag the two edges of the mirror, and drag the person. Behind the wall stands the image. It is bright where the person can see it.', nav: 'Mirror' },

      { t: 'text', title: 'Your twin behind the wall', verdict: true, body: [
        '<p>Your eye doesn\u2019t know that the light turned around at the mirror. It looks as if the light came straight from behind the wall. So you see a twin there, as far behind the mirror as you are in front.</p><div class="eq">*d*_{i} = *d*_{o} <small>The image is as far behind a flat mirror as the object is in front of it.</small></div>',
        '<p>No light really gets behind the wall. If you put paper there, it stays dark. Such an image is called a <b>virtual image</b>.</p><p>And why is half enough? The mirror hangs exactly in the middle between you and your twin. The lines from your eye to your twin are only half as far apart there.</p>'] },

      { t: 'lab', sim: 'laser', title: 'A mirror that turns', intro: 'A laser shines on a mirror. The dashed line stands straight up on the mirror. It is called the <b>normal</b>, and the angle in and the angle out are measured from it. The big round scale starts at the laser. Drag the end of the mirror to turn it.', nav: 'Laser' },

      { t: 'text', title: 'The law of reflection', body: [
        '<div class="eq">*\u03b8*_{r} = *\u03b8*_{i} <small>The angle of reflection equals the angle of incidence. Both are measured from the normal.</small></div><p>\u201cAngle of incidence\u201d means the angle at which the light comes in. Angles are measured from the normal, because then zero means: straight on.</p><p>If this law holds for every surface, why does paper look so different from a mirror? Paper is rough. Under a microscope it looks like mountains, and every slope sends the light another way. Because of that you can see paper, walls and people from all sides. A road does the same, until it rains:</p>', roads,
        '<p>A mirror can also be bent. A hollow mirror collects light, and it makes your face look bigger when you are close. A bulging mirror makes things look smaller, but shows more of them. Stores use it, and so do cars on the passenger side: \u201cObjects in mirror are closer than they appear.\u201d</p>', curved] },

      { t: 'example', title: 'A mirror for the locker room', ask: 'A nurse is 1.70 m tall. Their eyes are 1.60 m above the floor. They want to see themselves from head to toe. Where must the mirror begin, and where must it end?', steps: [
        ['Take the light from the shoes. It comes in and goes out at the same angle, so it hits the mirror halfway between the floor and the eyes.', 'lower edge = 1.60 m \u00f7 2 = 0.80 m'],
        ['Take the light from the top of the head. It hits the mirror halfway between the eyes and the top of the head.', 'upper edge = (1.60 m + 1.70 m) \u00f7 2 = 1.65 m'],
        ['Subtract to get the height of the mirror.', '1.65 m \u2212 0.80 m = 0.85 m'],
        ['That is half of 1.70 m. The distance from the mirror was never needed.', '']] },

      { t: 'faded', title: 'One step closer', ask: 'You stand 1.2 m in front of a flat mirror.', lines: [
        { line: 'From the mirror to your image it is:', ans: 1.2, unit: 'm', traps: [[2.4, 'That is the distance from you to your image. The question begins at the mirror.'], [.6, 'The image isn\u2019t halfway. It is as far behind the mirror as you are in front.']], hint: 'The image is as far behind the mirror as you are in front of it.', steps: ['*d*_{i} = *d*_{o} = 1.2 m'] },
        { line: 'From you to your image it is:', ans: 2.4, unit: 'm', traps: [[1.2, 'That is only the distance to the mirror. The image is still behind it.']], hint: 'Add the distance to the mirror and the distance behind it.', steps: ['1.2 m + 1.2 m = 2.4 m'] },
        { line: 'You take a step of 0.5 m toward the mirror. Now it is, from you to your image:', ans: 1.4, unit: 'm', traps: [[1.9, 'Your image takes a step too, toward you.'], [.7, 'That is the distance from you to the mirror. Add the distance behind it.']], hint: 'How far are you from the mirror now? Your image is just as far on the other side.', steps: ['1.2 m \u2212 0.5 m = 0.7 m to the mirror', '0.7 m + 0.7 m = 1.4 m'], say: 'Right. You moved 0.5 m, and the distance to your image shrank by 1.0 m.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const q = r.pick([0, 1, 2]);
          if (q === 0) { const a = r.step(10, 80, 1); if (a === 45) return { ask: 'A ray hits a flat mirror at an angle of 45\u00b0 to the surface. What is the angle of reflection?', ans: 45, unit: '\u00b0', traps: [[90, 'That is the angle between the two rays.']], hint: 'Angles are measured from the normal, which stands at 90\u00b0 to the surface.', steps: ['angle of incidence = 90\u00b0 \u2212 45\u00b0 = 45\u00b0', 'angle of reflection = 45\u00b0'] }; return { ask: 'A ray hits a flat mirror. The angle between the ray and the <b>surface</b> is ' + a + '\u00b0. What is the angle of reflection?', ans: 90 - a, abs: .5, unit: '\u00b0', traps: [[a, 'That is the angle to the surface. The angle of reflection is measured from the normal.']], hint: 'The normal stands at 90\u00b0 to the surface. First find the angle between the ray and the normal.', steps: ['angle of incidence = 90\u00b0 \u2212 ' + a + '\u00b0 = ' + (90 - a) + '\u00b0', 'angle of reflection = ' + (90 - a) + '\u00b0'] }; }
          if (q === 1) { let a; do { a = r.step(12, 80, 1); } while (a === 30); return { ask: 'A ray comes to a flat mirror and leaves again. The angle between the two rays is ' + 2 * a + '\u00b0. What is the angle of incidence?', ans: a, abs: .4, unit: '\u00b0', traps: [[2 * a, 'That is the angle between the two rays. The normal cuts it in half.'], [90 - 2 * a > 0 ? 90 - 2 * a : null, 'Don\u2019t subtract from 90\u00b0. The normal lies in the middle between the two rays.'], [90 - a, 'That is the angle between the ray and the surface. Measure from the normal.']].filter(t => t[0] == null || Math.abs(t[0] - a) > 1.5), hint: 'The normal lies exactly in the middle between the two rays.', steps: [2 * a + '\u00b0 \u00f7 2 = ' + a + '\u00b0'] }; }
          const a = r.step(3, 40, 1); return { ask: 'A laser beam falls on a small mirror. ' + r.pick(['You turn', 'A motor turns', 'A screw turns']) + ' the mirror by ' + a + '\u00b0. By how many degrees does the reflected beam turn?', ans: 2 * a, abs: .4, unit: '\u00b0', traps: [[a, 'The angle in changes by that much, and so does the angle out. Add the two.'], [a / 2, 'The other way around. The beam turns more than the mirror.']], hint: 'The angle in and the angle out both change by ' + a + '\u00b0.', steps: [a + '\u00b0 + ' + a + '\u00b0 = ' + 2 * a + '\u00b0'] };
        }
        if (k % 3 === 1) {
          const q = r.pick([0, 1, 2]);
          if (q === 0) { const d = r.step(.6, 4, .1); return { ask: 'You take a photo of yourself in a mirror. The camera is ' + L.fix(d, 1) + ' m away from the mirror. For which distance must the camera focus?', ans: 2 * d, unit: 'm', traps: [[d, 'Then the frame of the mirror is sharp. Your image is behind the mirror.']], hint: 'The camera looks at your image. Add the distance to the mirror and the distance behind it.', steps: [L.fix(d, 1) + ' m + ' + L.fix(d, 1) + ' m = ' + L.fix(2 * d, 1) + ' m'] }; }
          if (q === 1) { const v = r.step(.4, 1.8, .1); return { ask: 'You walk straight toward a mirror at ' + L.fix(v, 1) + ' m/s. How fast do you and your image come together?', ans: 2 * v, unit: 'm/s', traps: [[v, 'That is how fast you come closer to the mirror. Your image also walks toward you.']], hint: 'In one second you get ' + L.fix(v, 1) + ' m closer to the mirror. What does your image do in that second?', steps: [L.fix(v, 1) + ' m/s + ' + L.fix(v, 1) + ' m/s = ' + L.fix(2 * v, 1) + ' m/s'] }; }
          let a, b; do { a = r.step(.5, 2, .1); b = r.step(2.2, 5, .1); } while (Math.abs(b - 3 * a) < .15 || Math.abs(b - 2 * a) < .15); const who = r.pick(['the hairdresser', 'a friend', 'the dentist']); return { ask: 'You sit ' + L.fix(a, 1) + ' m in front of a mirror. Straight behind you, ' + L.fix(b, 1) + ' m from the mirror, stands ' + who + '. How far away from you is the image of ' + (who === 'a friend' ? 'your friend' : who) + '?', ans: a + b, unit: 'm', traps: [[b - a, 'That is how far they really stand behind you. The question asks for the image in the mirror.'], [2 * b, 'That is the distance from them to their own image. You sit closer to the mirror.'], [b, 'That is the distance from the mirror to the image. You are in front of the mirror, so add your own distance.'], [2 * a, 'That is the distance to your own image.']].filter(t => Math.abs(t[0] - a - b) > .05 * (a + b)), hint: 'How far behind the mirror is the image? Then add the distance from the mirror to you.', steps: ['The image is ' + L.fix(b, 1) + ' m behind the mirror.', L.fix(a, 1) + ' m + ' + L.fix(b, 1) + ' m = ' + L.fix(a + b, 1) + ' m'] };
        }
        const H = r.step(1.5, 2, .02), e = +(H - r.step(.1, .12, .02)).toFixed(2), q = r.pick([0, 1, 2]);
        if (q === 0) return { ask: 'You are ' + L.fix(H, 2) + ' m tall. How tall is the smallest mirror in which you see yourself from head to toe?', ans: H / 2, unit: 'm', traps: [[H, 'Half of that is enough. The light from the shoes hits the mirror halfway up to the eyes.'], [H / 4, 'You halved it twice.']], hint: 'Half your height is enough, no matter where you stand.', steps: [L.fix(H, 2) + ' m \u00f7 2 = ' + L.num(H / 2) + ' m'] };
        if (q === 1) return { ask: 'Your eyes are ' + L.fix(e, 2) + ' m above the floor. You want to see your shoes in a mirror. How high above the floor can the lower edge of the mirror be at most?', ans: e / 2, unit: 'm', traps: [[e, 'At that height the light would have to come from the eyes themselves. The light from the shoes hits the mirror lower down.']], hint: 'The light from the shoes hits the mirror halfway between the floor and the eyes.', steps: [L.fix(e, 2) + ' m \u00f7 2 = ' + L.num(e / 2) + ' m'] };
        return { ask: 'You are ' + L.fix(H, 2) + ' m tall, and your eyes are ' + L.fix(e, 2) + ' m above the floor. You want to see the top of your head in a mirror. How high must the upper edge of the mirror be at least?', ans: (H + e) / 2, abs: .006, unit: 'm', traps: [[H / 2, 'That is how tall the smallest mirror is. The question asks how high its upper edge hangs.'], [H, 'That is the height of the top of the head. The light from there hits the mirror a little lower, halfway down to the eyes.'], [e, 'That is the height of the eyes. The light hits the mirror a little higher, halfway up to the top of the head.']], hint: 'The light from the top of the head hits the mirror halfway between the eyes and the top of the head.', steps: ['(' + L.fix(H, 2) + ' m + ' + L.fix(e, 2) + ' m) \u00f7 2 = ' + L.fix((H + e) / 2, 2) + ' m'] };
      } },

      { t: 'check', qs: [
        { ask: 'You close one eye and draw around your face on the bathroom mirror with soap. Then you take two steps back. Does your face still fit the outline?', a: 0, options: [['Yes, exactly.', 'Right. Your image steps back too, so the lines from your eye to your image cross the mirror at the same places.'], ['No, now my face is smaller than the outline.', 'Your image looks smaller from far away. But the outline does too, and by just as much.'], ['No, now my face is bigger than the outline.', 'Nothing gets bigger when you step back. Think of how far your image moves.']] },
        { ask: 'You hold a sheet of white paper behind the mirror, exactly where your image seems to be. What appears on the paper?', a: 2, options: [['A picture of you', 'For that, light would have to reach the paper. Where does the light turn around?'], ['A picture of you, upside down', 'That happens in a box with a tiny hole. Here, no light gets to the paper at all.'], ['Nothing', 'Right. The light turns around at the mirror. It only looks as if it came from behind. That is what virtual means.']] },
        { ask: 'You drive a car at night. Why is a wet road harder to see than a dry one?', a: 1, options: [['Water takes the light in and keeps it.', 'If that were so, the lights of the other cars couldn\u2019t shine on the road. But on a wet road you see them very well.'], ['The light of your headlights bounces forward, away from you.', 'Right. The water makes the road smooth, like a mirror. Hardly any light comes back to your eyes.'], ['The rain makes your headlights weaker.', 'Even when the rain has stopped and the air is clear, a wet road looks dark.']] },
        { ask: 'A mirror hangs on the wall. You move your head to the left. Now you see things in it that you didn\u2019t see before. Where are they in the room?', a: 1, options: [['More to the left', 'Try it with the law of reflection: the light has to leave the mirror toward the left. From which side did it come?'], ['More to the right', 'Right. The light leaves the mirror toward the left, so it came in from the right, at the same angle.'], ['Straight behind you', 'That is what you see when you stand right in front of the mirror and look at yourself.']] }] },

      { t: 'book', secs: ['25.2', '25.7'], look: ['In 25.2: how the angles are marked in the drawing of the law of reflection. From where are they measured?', 'In 25.7: the names for mirrors that bend inward and outward, and where you meet them in daily life.'], q: { ask: 'Where is your image when you look into a flat mirror?', a: 0, options: [['Behind it, as far as you are in front', 'Right. That is why the distance from you to your image is twice your distance to the mirror.'], ['On the surface of the glass', 'Try it: look at your image, then at a drop of water on the glass. Your eyes have to change their focus.'], ['Behind it, twice as far as you are in front', 'Twice is the whole distance from you to your image. Count from the mirror.']] } },

      { t: 'tell', ask: 'A friend wants to buy a mirror as tall as they are, \u201cto see all of me\u201d. What do you tell your friend?', model: 'Half your height is enough. Light leaves the mirror at the same angle at which it comes in, so the light from your shoes hits the mirror halfway up to your eyes. Everything below that is wasted. It doesn\u2019t help to step back, because your image steps back too. But the mirror has to hang at the right height: its lower edge at half the height of your eyes.', points: ['Half your height is enough.', 'The angle in and the angle out are the same, so the light from the shoes hits the mirror halfway up to the eyes.', 'The distance doesn\u2019t matter, because the image moves with you.'] }
    ]
  });
})();
