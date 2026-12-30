/* Stop 1. Angular velocity and angular acceleration: twice the time, four times the turns. OpenStax 10.1 and 10.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, C = L.c10, F = L.frac, el = L.el, TAU = D.TAU, W6 = 600 * C.RPM; /* the drum brakes from 600 rpm = 62.8 rad/s */

  /* ---------- what a radian is ---------- a wheel lays its rim down on the floor, piece by piece, each as long as its radius */
  const roll = host => {
    let q = 1; const wrap = el('div', {}), PIECE = i => i % 2 ? D.c.beam : D.c.gold; host.append(wrap);
    const f = L.figure(wrap, {
      dark: true, height: w => Math.round(2 * R(w) + 52), label: 'A wheel rolls to the right and lays its rim down on the floor in pieces as long as its radius. One piece is an angle of 1 radian. One full turn lays down 6.28 pieces.',
      cap: 'Roll the wheel. Every colored piece is as long as the radius *r*, and it stands for an angle of 1 rad.',
      draw(g, w, h) {
        const r = R(w), x0 = (w - TAU * r) / 2, y = h - 36, cx = x0 + q * r, cy = y - r, n = Math.floor(q - 1e-6); D.line(g, x0 - r * .9, y + 2, x0 + (TAU + .9) * r, y + 2, '#3c4056', 1.4); D.ring(g, x0, cy, r, 'rgba(150,160,200,.35)', 1.4, [4, 5]);
        /* the floor: pieces that are already down, and marks for the others */
        for (let i = 0; i < 7; i++) { const a = x0 + i * r, b = x0 + Math.min(TAU, i + 1) * r, e = Math.min(b, cx); D.line(g, b, y - 3, b, y + 8, '#6d7089', 1.2); if (e > a) D.line(g, a + 1, y + 2, e - 1, y + 2, PIECE(i), 5); D.text(g, i < 6 ? String(i + 1) : '6.28', i < 6 ? b : b + 6, y + 21, { a: i < 6 ? 'center' : 'left', s: 13, b: 600, c: q >= Math.min(TAU, i + 1) - .005 ? '#fff' : '#8f93aa' }); }
        /* the wheel. Its rim touches the floor first at the bottom, then farther and farther counterclockwise; the wheel itself has turned clockwise by q */
        const f0 = g.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r); f0.addColorStop(0, '#3a4263'); f0.addColorStop(1, '#171b2c'); D.dot(g, cx, cy, r, f0);
        for (let i = 0; i < 7; i++) { const a = TAU / 4 - i + q, b = TAU / 4 - Math.min(TAU, i + 1) + q; g.beginPath(); g.arc(cx, cy, r - 2.5, b, a); g.strokeStyle = PIECE(i); g.globalAlpha = i <= n ? .38 : 1; g.lineWidth = 5; g.stroke(); g.globalAlpha = 1; }
        const a0 = TAU / 4 + q, p = C.at(a0, r - 5), s = C.at(a0 - 1, r - 5); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r - 5, a0 - 1, a0); g.closePath(); g.fillStyle = 'rgba(255,200,87,.2)'; g.fill(); D.line(g, cx, cy, cx + p[0], cy + p[1], '#fff', 2.4); D.line(g, cx, cy, cx + s[0], cy + s[1], 'rgba(255,255,255,.6)', 1.6); D.dot(g, cx, cy, 3.4, '#fff');
        const m = C.at(a0 - .5, r * .6); if (r > 50) D.text(g, '1 rad', cx + m[0], cy + m[1], { a: 'center', s: 12.5, b: 650, c: D.c.gold, halo: '#1a1e30' });
      }
    });
    const out = el('output', {}), i = el('input', { type: 'range', min: 0, max: 6.28, step: .01, value: q, 'aria-label': 'How far the wheel has turned', oninput: () => { q = +i.value > 6.27 ? TAU : +i.value; put(); } }), put = () => { i.style.setProperty('--at', 100 * q / TAU + '%'); out.textContent = L.fix(q, 2) + ' rad' + (q === TAU ? ' = 1 turn' : ''); i.setAttribute('aria-valuetext', out.textContent); f.view.paint(); };
    wrap.append(el('div', { class: 'fig-ctl' }, i, out)); put();
  }, R = w => Math.min(74, (w - 36) / (TAU + 2));

  /* ---------- the drum ---------- a: angle turned (counterclockwise), w: angular velocity. When it turns fast, the sock becomes a streak, as in a photo. */
  const drum = (g, x, y, r, a, w) => {
    const slow = C.lim(1 - w / 26, 0, 1), rim = g.createLinearGradient(x - r, y - r, x + r, y + r); rim.addColorStop(0, '#f2f4fb'); rim.addColorStop(.35, '#8b92aa'); rim.addColorStop(.6, '#dfe3ef'); rim.addColorStop(1, '#4a5067'); D.dot(g, x, y, r * 1.2, rim); D.dot(g, x, y, r * 1.06, '#0b0d16');
    const f = g.createRadialGradient(x, y, r * .1, x, y, r); f.addColorStop(0, '#39405a'); f.addColorStop(.62, '#2a3046'); f.addColorStop(.8, '#59617d'); f.addColorStop(1, '#a4acc6'); D.dot(g, x, y, r, f);
    [[.3, 8], [.5, 14], [.68, 20]].forEach(([q, n]) => { if (slow < 1) D.ring(g, x, y, r * q, 'rgba(8,10,18,' + .5 * (1 - slow) + ')', r * .045); if (slow > .02) for (let i = 0; i < n; i++) { const p = C.at(-a + i * TAU / n, r * q); D.dot(g, x + p[0], y + p[1], r * .028, 'rgba(6,8,15,' + .85 * slow + ')'); } });
    if (slow > .02) for (let i = 0; i < 3; i++) { const q = -a + i * TAU / 3 + .5, p = C.at(q, r * .8), e = C.at(q, r * .99); g.lineCap = 'round'; D.line(g, x + p[0], y + p[1], x + e[0], y + e[1], 'rgba(214,220,238,' + .8 * slow + ')', r * .085); g.lineCap = 'butt'; }
    /* the sock: a streak that is as long as the way of a tenth of a second */
    const head = TAU / 4 - a, len = Math.min(TAU, w * .1); if (len > .02) C.streak(g, x, y, r * .87, head, len, r * .19, [255, 84, 74], .8);
    const s = C.lim(1.25 - w / 34, 0, 1); if (s > .02) { g.save(); g.globalAlpha = s; g.translate(x, y); g.rotate(head); g.lineCap = g.lineJoin = 'round'; const arc = (p, q, c, k) => { g.beginPath(); g.arc(0, 0, r * .87, p, q); g.strokeStyle = c; g.lineWidth = r * k; g.stroke(); }; arc(-.32, .3, '#7d1a17', .24); arc(-.32, .3, '#ff5a50', .19); g.beginPath(); g.moveTo(r * .84, -r * .25); g.lineTo(r * .7, -r * .29); g.strokeStyle = '#7d1a17'; g.lineWidth = r * .22; g.stroke(); g.strokeStyle = '#ff5a50'; g.lineWidth = r * .17; g.stroke(); g.lineCap = 'butt'; arc(.2, .27, '#fff', .19); arc(.33, .4, '#fff', .19); g.restore(); }
    g.beginPath(); g.arc(x, y, r * .9, -2.7, -1.9); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = r * .07; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt';
  };
  /* the numbers for an axis with four equal steps */
  const nice = m => { for (const s of [.25, .5, 1, 2, 2.5, 5, 10, 15, 20, 25, 50, 100, 150, 200, 250]) if (4 * s >= m * .999) return s; return 500; };

  L.sims.drum = lab => {
    let r = null, last = null, run = false; const plan = () => { const up = lab.v.mode === 'up'; return { up, a: lab.v.a, T: up ? lab.v.T : W6 / lab.v.a, t: 0 }; };
    const om = (q, t) => q.up ? q.a * t : Math.max(0, W6 - q.a * t), th = (q, t) => q.up ? .5 * q.a * t * t : W6 * t - .5 * q.a * t * t, turns = (q, t) => th(q, t) / TAU, fast = q => Math.max(1, q.T / 8), is = (a, b, d) => Math.abs(a - b) < d;
    const fresh = () => { if (r && r.done) last = r; r = plan(); run = false; };
    const done = () => {
      r.done = true; run = false; const w = om(r, r.T), n = turns(r, r.T), M = lab.memo.t, tn = L.num(n) + ' turns'; if (r.up) {
        const ok4 = is(r.T, 4, .01), ok = is(r.a, 2.5, .01); if (ok4 && ok) { lab.hit('ten'); lab.note('After 4.0 s: 10.0 rad/s and 3.18 turns.', 'ok'); return; } if (ok && is(r.T, 8, .01)) lab.hit('four');
        lab.note('After ' + L.fix(r.T, 1) + ' s it turns at ' + L.fix(w, 1) + ' rad/s and has made ' + tn + '. ' + (!M.ten ? !ok4 ? 'The task asks for 4.0 s.' : w < 10 ? 'That is too slow for the task.' : 'That is too fast for the task.' : !M.four ? ok ? 'That is ' + L.num(n / turns(r, 4)) + ' times as many as in 4.0 s.' : 'Set the angular acceleration back to 2.5 rad/s^{2} for this task.' : ''));
      } else if (n > 25) lab.note('It stopped after ' + tn + '. That is more than 25.', 'no'); else if (r.a > 12.65) lab.note('It stopped after ' + tn + '. That is soon enough, but a weaker brake can do it too.'); else { lab.hit('stop'); lab.note('It stopped after ' + tn + ', in ' + L.fix(r.T, 1) + ' s.', 'ok'); }
    };
    return {
      controls: [
        { k: 'mode', type: 'pick', name: 'The drum', def: 'up', options: [['up', 'Speeds up from rest'], ['down', 'Brakes from 600 rpm']] },
        { k: 'a', name: 'Angular acceleration', min: .5, max: 15, step: .1, jump: .5, def: 1, unit: 'rad/s\u00b2', dec: 1, typed: true },
        { k: 'T', name: 'Time', min: 1, max: 8, step: .5, def: 4, unit: 's', dec: 1 },
        { k: 'go', type: 'button', name: 'Start', main: true, press() { fresh(); run = true; lab.note(''); } }],
      change(k) { fresh(); lab.note(''); if (k === 'mode') { last = null; lab.enable('T', lab.v.mode === 'up'); lab.ctl.go.b.textContent = lab.v.mode === 'up' ? 'Start' : 'Brake'; } },
      meters: [{ name: 'Angular velocity', val: () => L.fix(om(r || plan(), (r || plan()).t), 1) + '\u00a0rad/s' }, { name: 'Angle', val: () => L.num(r ? th(r, r.t) : 0) + '\u00a0rad' }, { name: 'Turns', val: () => L.num(r ? turns(r, r.t) : 0) }],
      tasks: [
        { id: 'ten', ask: 'The drum should turn at 10 rad/s after 4.0 s. Which angular acceleration does it need?', hint: 'It has 4.0 s to get from 0 to 10 rad/s. How much is that in each second?', say: 'The drum needs 2.5 rad/s^{2}. That means: its angular velocity grows by 2.5 rad/s in every second.' },
        { id: 'four', ask: 'In these 4.0 s it made 3.18 turns. Keep the motor as it is and change only the time, until it makes four times as many.', hint: 'Four times 3.18 is 12.7 turns. Try a longer time and look at the number of turns.', say: 'Four times as many turns take only twice the time, 8.0 s. The drum turns for twice as long, and on average twice as fast: 2 \u00d7 2 = 4.' },
        { id: 'stop', ask: 'Now the brake. The drum turns at 600 rpm, that is 62.8 rad/s. Find the weakest brake that stops it within 25 turns.', hint: 'Start with 5.0 rad/s^{2} and look at the number of turns. A brake that is twice as strong needs half as many.', say: 'A brake with 12.6 rad/s^{2} is strong enough. The drum stops after 24.9 turns.' }],
      height: w => w < 600 ? 320 : 360, start() { r = plan(); },
      describe: () => { const q = r || plan(); return 'The drum of a washing machine with a red sock in it. ' + (q.up ? 'It speeds up from rest' : 'It brakes from 62.8 radians per second') + ' at ' + L.fix(q.a, 1) + ' radians per second squared. After ' + L.fix(q.t, 1) + ' seconds it turns at ' + L.fix(om(q, q.t), 1) + ' radians per second and has made ' + L.num(turns(q, q.t)) + ' turns. Beside it are two graphs: angular velocity against time is a straight line, turns against time is a curve.'; },
      tick(dt) { if (!run) return false; r.t += dt * fast(r); if (r.t >= r.T) { r.t = r.T; done(); } return run; },
      draw(g, w, h) {
        const sm = w < 600, q = r || plan(), mw = sm ? Math.min(150, w * .41) : Math.min((h - 70) / .97, w * .34), mh = sm ? mw * 1.3 : h - 24, mx = sm ? 8 : w * .035, my = sm ? (h - mh) / 2 - 4 : 10, R0 = mw * .355, cx = mx + mw / 2, cy = my + mh - mw * .5;
        /* the machine */
        D.glow(g, cx, cy, mw * .95, [90, 130, 230], .2); D.ground(g, 0, sm ? mw + 22 : mx + mw + 26, my + mh, { depth: 12 }); D.box(g, mx, my, mw, mh, 10, D.fade(g, mx, my, mx + mw, my + mh, ['#d7dbe8', '#9aa1b8', '#5d637b']), '#eef0f7', 1); D.box(g, mx + 6, my + 6, mw - 12, mh - mw * .97 - 6, 5, D.fade(g, 0, my, 0, my + mh * .22, ['#3b415a', '#262b40']));
        const py = my + 3 + (mh - mw * .97) / 2; D.lcd(g, mx + mw * .34, py, L.fix(q.t, 1) + ' s', { s: sm ? 14 : 16, w: sm ? 64 : 78 }); D.dot(g, mx + mw * .78, py, sm ? 11 : 13, '#c9cede'); const kn = C.at(-2.4 + 4.6 * (lab.v.a - .5) / 14.5 - TAU / 4, sm ? 8 : 9.5); D.line(g, mx + mw * .78, py, mx + mw * .78 + kn[0], py + kn[1], '#262b40', 2.4);
        drum(g, cx, cy, R0, th(q, q.t), om(q, q.t)); if (!q.t) { const s = mw * .355 * .55; g.beginPath(); g.arc(cx, cy, s, -.5, -2.4, true); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.stroke(); const e = C.at(-2.4, s); D.arrow(g, cx + e[0] + 5, cy + e[1] - 5, cx + e[0] - 3.4, cy + e[1] + 4.4, 'rgba(255,255,255,.85)', 2.4); }
        /* two graphs. The run before stays as a thin line, so that the two can be compared. */
        const all = [q].concat(last && last.up === q.up ? [last] : []), sx = nice(Math.max(...all.map(e => e.T))), gx = sm ? mx + mw + 44 : mx + mw + 74, gap = sm ? 0 : 62, gw = sm ? w - gx - 14 : (w - gx - gap - 26) / 2, gh = sm ? (h - 116) / 2 : h - 98;
        [['angular velocity (rad/s)', om, D.c.vel, [111, 227, 255]], ['turns', turns, D.c.disp, [125, 240, 178]]].forEach(([name, f, col, rgb], i) => {
          const sy = nice(Math.max(...all.map(e => Math.max(f(e, 0), f(e, e.T))))), x = gx + (sm ? 0 : i * (gw + gap)), y = sm ? 34 + i * (gh + 44) : 42, step = [0, 1, 2, 3, 4], a = D.axes(g, { x, y, w: gw, h: gh, xr: [0, 4 * sx], yr: [0, 4 * sy], xt: step.map(k => k * sx), yt: (sm ? [0, 2, 4] : step).map(k => k * sy), fx: v => (sm && !i) ? '' : L.fix(v, sx % 1 && v % 1 ? 1 : 0) + (v === 4 * sx ? ' s' : ''), fy: v => L.fix(v, v % 1 ? (v * 10 % 1 ? 2 : 1) : 0), s: 12.5 }); D.text(g, name, x - (sm ? 34 : 32), y - 17, { s: 12.5 });
          const line = (e, t, c, wd, dash) => { const p = []; for (let k = 0; k <= 40; k++) p.push([a.X(t * k / 40), a.Y(f(e, t * k / 40))]); D.path(g, p, c, wd, dash); };
          if (all[1]) { line(all[1], all[1].T, 'rgba(200,206,228,.55)', 1.5, [4, 4]); const v = f(all[1], all[1].T); D.dot(g, a.X(all[1].T), a.Y(v), 3, '#c8cee4'); const beside = q.done && Math.abs(a.X(q.T) - a.X(all[1].T)) < 48 && Math.abs(a.Y(f(q, q.T)) - a.Y(v)) < 30; if (v > 0 && all[1].T !== q.T && !beside) D.text(g, L.num(v), a.X(all[1].T) - 7, a.Y(v) + (a.Y(v) < y + 24 ? 1 : -11), { a: 'right', s: 12.5, c: '#c8cee4', halo: '#000' }); }
          if (q.t) { line(q, q.t, col, 3); const X = a.X(q.t), Y = a.Y(f(q, q.t)); D.glow(g, X, Y, 14, rgb, .7); D.dot(g, X, Y, 4.5, '#fff'); if (q.done) { const v = f(q, q.t), high = Y < y + 24, s = L.num(v); if (v > 0) D.text(g, s, Math.min(X - 7, x + gw - 4), high ? Y + 1 : Y - 13, { a: 'right', s: 13.5, b: 700, c: '#fff', halo: '#000' }); } }
        });
        if (fast(q) > 1.05) D.text(g, 'time runs ' + L.fix(fast(q), 1) + ' times as fast', w - 14, h - 8, { a: 'right', s: 12.5, c: D.c.gold });
      }
    };
  };

  L.stop({
    id: 'speedup', n: 1, title: 'How many turns to get up to speed?', why: 'A washing machine spins faster and faster. How many turns does it make on the way?', secs: ['10.1', '10.2'], min: 20,
    gist: 'Turning follows the same equations as motion along a line, with the angle in place of the distance. Something that speeds up steadily from rest makes four times as many turns in twice the time.',
    blocks: [
      { t: 'recall', from: 'From earlier', q: { ask: 'One stone falls for 2 s, another one for 4 s. How many times as far does the second stone fall? Leave out the air.', a: 1, options: [['2 times', 'It falls for twice as long. But is it also faster?'], ['4 times', 'Right. It falls for twice as long, and on average it is twice as fast: 2 times 2.'], ['8 times', 'That is too much. Twice the time, and twice the average speed. What do they give together?']] } },

      { t: 'guess', ask: 'A washing machine starts to spin. It gets faster steadily for 20 s. After 10 s it has made 50 turns. How many turns has it made after 20 s?', a: 1, options: [
        { t: '100 turns', say: 'That is twice as many for twice the time. It would be right for a machine that turns at a steady rate. This one gets faster all the time, so it makes four times as many turns: 200.' },
        { t: '200 turns', say: 'Yes. It runs for twice as long, and on average it turns twice as fast. Two times two is four, so 50 turns become 200.' },
        { t: '400 turns', say: 'That is too many. The machine runs for twice as long, and on average it turns twice as fast. Two times two is four, so 50 turns become 200.' }] },

      { t: 'text', title: 'How to measure turning', body: [
        '<p>When a wheel turns, a point near the rim moves farther than a point near the middle. But both turn through the same angle. So for turning, we count the <b>angle</b>, *\u03b8* (the Greek letter theta).</p><p>Lay the radius of the wheel along its rim. The angle that belongs to this piece is 1 <b>radian</b> (rad), about 57 degrees.</p>',
        roll,
        '<div class="eq">1 turn = 2\u03c0 rad = 6.28 rad</div><p>How fast something turns is its <b>angular velocity</b>, *\u03c9* (omega), in radians per second. Machines often give it in turns per minute, or <b>rpm</b>, short for \u201crevolutions per minute\u201d. A revolution is one turn. To change it, take 6.28 rad for each turn and 60 s for each minute:</p><div class="eq">1 rpm = ' + F('2\u03c0 rad', '60 s') + ' = 0.1047 rad/s</div><p>As long as something turns steadily, the angle is the angular velocity times the time: *\u03b8* = *\u03c9t*.</p>'] },

      { t: 'lab', sim: 'drum', title: 'Spin it up', nav: 'The washing machine', intro: 'A motor turns the drum of a washing machine. Its angular velocity grows by the same amount in every second. This amount is the <b>angular acceleration</b>, in rad/s^{2}. Follow the red sock.' },

      { t: 'text', title: 'The same equations, new letters', verdict: true, body: [
        '<p>The drum follows the same rules as a falling stone. Only the letters are new. The angular acceleration has the letter *\u03b1* (alpha):</p><div class="eq">*\u03b1* = ' + F('\u0394*\u03c9*', '\u0394*t*') + ' <small>By how much the angular velocity changes in each second. \u0394 (delta) stands for \u201cchange in\u201d.</small></div><p>When something slows down, *\u03b1* has the opposite sign of *\u03c9*. For the brake, the slider showed only the size of *\u03b1*.</p><p>If something speeds up steadily <b>from rest</b>:</p><div class="eq">*\u03c9* = *\u03b1t* &nbsp;&nbsp;&nbsp; *\u03b8* = \u00bd*\u03b1t*^{2} &nbsp;&nbsp;&nbsp; *\u03c9*^{2} = 2*\u03b1\u03b8* <small>The angle comes out in radians. The last one also tells how far something turns while it brakes until it stands still.</small></div>',
        '<p>From turning to moving, you only multiply by the radius. This works because the angles are in radians:</p><div class="eq">distance = *r\u03b8* &nbsp;&nbsp;&nbsp; *v* = *r\u03c9* &nbsp;&nbsp;&nbsp; *a* = *r\u03b1* <small>For a point at the distance *r* from the axis. A tire that rolls without slipping moves the car by the same distance, speed and acceleration.</small></div>',
        '<p>So everything about moving along a line has a twin in turning. This table will grow from stop to stop.</p>',
        C.showTwins(1)] },

      { t: 'example', title: 'A grinding wheel starts', ask: 'A grinding wheel is switched on. It needs 2.00 s to get from rest to 1,500 rpm, and it speeds up steadily. How many turns does it make in these 2.00 s?', steps: [
        ['Change rpm to rad/s.', '*\u03c9* = 1,500 \u00d7 0.1047 = 157 rad/s'],
        ['Find the angular acceleration. It gets from 0 to 157 rad/s in 2.00 s.', '*\u03b1* = ' + F('\u0394*\u03c9*', '\u0394*t*') + ' = ' + F('157 rad/s', '2.00 s') + ' = 78.5 rad/s^{2}'],
        ['Find the angle. It starts from rest.', '*\u03b8* = \u00bd*\u03b1t*^{2} = \u00bd \u00d7 78.5 \u00d7 2.00^{2} = 157 rad'],
        ['Change radians to turns. Each turn has 6.28 rad.', F('157 rad', '6.28 rad') + ' = 25 turns'],
        ['Does it make sense? 1,500 turns per minute are 25 turns per second. On average it had half of that, for 2 s. That gives 25 turns.', '']] },

      { t: 'faded', ask: 'A car starts from rest. For 6.00 s its wheels speed up at 8.00 rad/s^{2}. The tires have a radius of 0.330 m and do not slip.', lines: [
        { line: 'The angular velocity of the wheels after 6.00 s:', ans: 48, unit: 'rad/s', traps: [[8 / 6, 'You divided. The angular velocity grows by 8.00 rad/s in every second, for 6.00 s.'], [144, 'That is the angle. Here you only need *\u03c9* = *\u03b1t*.']], hint: 'It grows by 8.00 rad/s in every second.', steps: ['*\u03c9* = *\u03b1t* = 8.00 \u00d7 6.00 = 48.0 rad/s'] },
        { line: 'The angle they turn through in this time:', ans: 144, unit: 'rad', traps: [[288, 'You forgot the \u00bd in \u00bd*\u03b1t*^{2}. Your number would be right if they turned at full speed all the time.'], [24, 'Square the time: 6.00 times 6.00.'], [22.92, 'That is in turns. The question asks for radians.']], hint: 'They start from rest: *\u03b8* = \u00bd*\u03b1t*^{2}.', steps: ['*\u03b8* = \u00bd \u00d7 8.00 \u00d7 6.00^{2} = 144 rad'] },
        { line: 'How far the car gets:', ans: 47.52, unit: 'm', traps: [[144 / .33, 'You divided by the radius. For every radian, the car moves by one radius.'], [47.52 * 2, 'Check the angle: it was 144 rad.']], hint: 'For every radian, the tire rolls forward by one radius.', steps: ['distance = *r\u03b8* = 0.330 \u00d7 144 = 47.5 m'] },
        { line: 'The acceleration of the car:', ans: 2.64, unit: 'm/s^{2}', traps: [[8 / .33, 'You divided by the radius. Multiply.'], [15.84, 'That is the speed after 6.00 s, in m/s.']], hint: 'From turning to moving: multiply by the radius.', steps: ['*a* = *r\u03b1* = 0.330 \u00d7 8.00 = 2.64 m/s^{2}'] }] },

      { t: 'practice', make: C.clean((r, k) => {
        if (k % 3 === 0) {
          if (r() < .5) { const [what, w, t] = r.pick([['A ceiling fan', r.step(12, 24, .5), r.step(3, 8, .5)], ['A potter\u2019s wheel', r.step(9, 21, .5), r.step(1.5, 4, .5)], ['The wheel of a car', r.step(45, 80, 1), r.step(6, 12, .5)], ['A playground ride', r.step(1.2, 2.4, .1), r.step(4, 8, .5)]]), a = w / t; return { ask: what + ' starts from rest and speeds up steadily. After ' + L.num(t) + ' s it turns at ' + L.num(w) + ' rad/s. What is its angular acceleration?', ans: a, unit: 'rad/s^{2}', traps: [[w * t, 'You multiplied. By how much does the angular velocity grow in <b>one</b> second?'], [t / w, 'That is upside down. Divide the angular velocity by the time.'], [w / t / 2, 'There is no \u00bd in this equation. Divide the change by the time.']], hint: 'Angular acceleration is the change in angular velocity divided by the time.', steps: ['*\u03b1* = \u0394*\u03c9* / \u0394*t*', '*\u03b1* = ' + L.num(w) + ' / ' + L.num(t) + ' = ' + L.num(a) + ' rad/s^{2}'] }; }
          const [what, n, t] = r.pick([['An electric drill', r.step(600, 1500, 50), r.step(.4, 1.2, .1)], ['A blender', r.step(6000, 12000, 500), r.step(.8, 2, .2)], ['A lab centrifuge', r.step(3000, 9000, 500), r.step(20, 50, 5)], ['A washing machine', r.step(800, 1400, 50), r.step(15, 40, 5)], ['The blade of a lawn mower', r.step(2400, 3200, 100), r.step(1, 2.5, .5)]]), w = n * C.RPM, a = w / t; return { ask: what + ' speeds up steadily from rest to ' + L.fix(n, 0) + ' rpm in ' + L.num(t) + ' s. What is its angular acceleration, in rad/s^{2}?', ans: a, unit: 'rad/s^{2}', traps: [[n / t, 'You left the speed in rpm. Change it to rad/s first: multiply by 0.1047.'], [n / 60 / t, 'That is in turns per second. One turn is 6.28 rad.'], [w * t, 'You multiplied by the time. Divide by it.'], [w, 'That is its angular velocity in rad/s. How long did it take to get there?']], hint: 'First change rpm to rad/s: multiply by 0.1047. Then divide by the time.', steps: ['*\u03c9* = ' + L.fix(n, 0) + ' \u00d7 6.2832 / 60 = ' + L.num(w, 4) + ' rad/s', '*\u03b1* = ' + L.num(w, 4) + ' / ' + L.num(t) + ' = ' + L.num(a) + ' rad/s^{2}'] };
        }
        if (k % 3 === 1) {
          const [what, a, t] = r.pick([['A potter\u2019s wheel', r.step(3, 6, .5), r.step(2, 4, .5)], ['A ceiling fan', r.step(1.5, 4, .5), r.step(3, 6, .5)], ['The drum of a dryer', r.step(1, 2, .25), r.step(2, 3, .5)], ['The blade of a lawn mower', r.step(120, 160, 10), r.step(1, 2, .5)], ['The wheel of a bus', r.step(2, 4, .5), r.step(4, 8, .5)]]), q = .5 * a * t * t, n = q / TAU; return { ask: what + ' starts from rest. It speeds up at ' + L.num(a) + ' rad/s^{2} for ' + L.num(t) + ' s. How many turns does it make in this time?', ans: n, unit: 'turns', traps: [[q, 'That is the angle in radians. Each turn has 6.28 rad.'], [2 * n, 'You forgot the \u00bd in \u00bd*\u03b1t*^{2}.'], [.5 * a * t / TAU, 'Square the time.'], [a * t, 'That is its angular velocity at the end, in rad/s.'], [q * TAU, 'You multiplied by 6.28. There are 6.28 rad in one turn, so divide.']], hint: 'First the angle in radians, *\u03b8* = \u00bd*\u03b1t*^{2}. Then divide by 6.28 rad for each turn.', steps: ['*\u03b8* = \u00bd \u00d7 ' + L.num(a) + ' \u00d7 ' + L.num(t) + '^{2} = ' + L.num(q, 5) + ' rad', 'turns = ' + L.num(q, 5) + ' / 6.2832 = ' + L.num(n)] };
        }
        const [what, end, w, a] = r.pick([['A ceiling fan', 'Someone switches it off, and it', r.step(12, 24, 1), r.step(.5, 1.5, .1)], ['A bicycle wheel', 'The rider pulls the brake, and it', r.step(15, 30, 1), r.step(6, 15, 1)], ['The blade of a lawn mower', 'You let go of the handle, and a brake', r.step(260, 340, 20), r.step(120, 220, 10)], ['A merry-go-round', 'The motor stops, and it', r.step(.6, 1.2, .1), r.step(.02, .06, .01)], ['A wind turbine', 'The storm brake', r.step(1.2, 2, .1), r.step(.05, .15, .01)]]), q = w * w / (2 * a), n = q / TAU, by = /brake$|inside$/.test(end); return { ask: what + ' turns at ' + L.num(w) + ' rad/s. ' + end + (by ? ' slows it' : ' slows') + ' down at a steady ' + L.num(a) + ' rad/s^{2}. How many turns does it still make before it stands still?', ans: n, unit: 'turns', traps: [[q, 'That is the angle in radians. Each turn has 6.28 rad.'], [2 * n, 'You forgot the 2 in 2*\u03b1\u03b8*.'], [w / a, 'That is the time until it stops, in seconds.'], [w / (2 * a) / TAU, 'Square the angular velocity first.']], hint: 'No time is given, so use *\u03c9*^{2} = 2*\u03b1\u03b8*. Then change radians to turns.', steps: ['*\u03b8* = *\u03c9*^{2} / (2*\u03b1*) = ' + L.num(w) + '^{2} / (2 \u00d7 ' + L.num(a) + ') = ' + L.num(q, 5) + ' rad', 'turns = ' + L.num(q, 5) + ' / 6.2832 = ' + L.num(n)] };
      }) },

      { t: 'check', qs: [
        { ask: 'A fan starts from rest and speeds up steadily. In the first second it makes exactly 1 turn. How many turns does it make in the first 3 s, all together?', a: 2, options: [['3', 'That would be right if it turned at the same rate all the time. It gets faster.'], ['6', 'The number of turns grows with the square of the time. What is 3 squared?'], ['9', 'Right. Three times the time, and three times the average speed.']] },
        { ask: 'Two children sit on a merry-go-round, one at the rim and one halfway to the middle. The ride speeds up. What is the same for both of them?', a: 0, options: [['Their angular acceleration', 'Right. Both turn through the same angle in the same time.'], ['Their speed in m/s', 'The child at the rim goes around a bigger circle in the same time.'], ['The distance they travel', 'Look at the two circles. Which one is longer?']] },
        { ask: 'A wheel brakes and stands still after 10 turns. Now it turns twice as fast before it brakes, and the brake is the same. After how many turns does it stand still?', a: 2, options: [['10', 'It has more speed to lose, and it is faster while it brakes.'], ['20', 'It brakes for twice as long. But during this time it is also twice as fast.'], ['40', 'Right. The angular velocity counts squared in *\u03c9*^{2} = 2*\u03b1\u03b8*.']] },
        { ask: 'A wheel turns counterclockwise, and we call this direction positive. The wheel slows down. What is its angular acceleration?', a: 1, options: [['Positive, because it still turns counterclockwise', 'That tells you the sign of the angular velocity. The acceleration tells how it changes.'], ['Negative, because its angular velocity gets smaller', 'Right. The angular velocity is positive, and its change is negative.'], ['Zero, because nothing speeds up', 'Slowing down is a change, too.']] }] },

      { t: 'book', secs: ['10.1', '10.2'], look: ['How the book changes rpm to rad/s.', 'What the book says about the sign of the angular acceleration when a wheel slows down.', 'The table that puts the equations for turning next to the equations for motion along a line.'], q: { ask: 'A record player is switched on. The record speeds up steadily from rest to 45.0 rpm in 1.80 s. What is its angular acceleration, in rad/s^{2}?', ans: 45 * C.RPM / 1.8, unit: 'rad/s^{2}', traps: [[25, 'You left the speed in rpm. Change it to rad/s first.'], [45 / 60 / 1.8, 'That is in turns per second. One turn is 6.28 rad.'], [45 * C.RPM, 'That is the angular velocity in rad/s. Divide it by the time.']], hint: 'First change 45.0 rpm to rad/s.', steps: ['*\u03c9* = 45.0 \u00d7 0.1047 = 4.71 rad/s', '*\u03b1* = 4.71 / 1.80 = 2.62 rad/s^{2}'] } },

      { t: 'tell', ask: 'A friend says: \u201cThe motor runs for twice as long, so the wheel makes twice as many turns.\u201d The wheel starts from rest and speeds up steadily. What do you tell your friend?', model: 'The wheel does run for twice as long. But it also gets faster all the time, so on average it turns twice as fast. Two times two is four, so it makes four times as many turns. It is the same as for a falling stone: in twice the time it falls four times as far.', points: ['It turns for twice as long.', 'On average it also turns twice as fast.', 'Together that gives four times as many turns.'] }
    ]
  });
})();
