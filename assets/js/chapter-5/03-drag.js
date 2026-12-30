/* Stop 3. A wind tunnel: drag grows with the square of the speed. Then the top speed of a car, where drag is as big as the push. OpenStax 5.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.c5, F = L.frac, TAU = D.TAU, RHO = U.RHO;

  /* What can stand in the tunnel: name, drag coefficient, front area in m^2, color on black and on paper, how much the wake whirls. Plate, ball and drop have the same front area. */
  const BODY = { car: ['Car', .27, 2.22, '#6fe3ff', '#1467b8', .3], up: ['Rider, upright', .88, .55, '#ff9a62', '#b0500c', .75], bent: ['Rider, bent down', .88, .36, '#ffc857', '#8a6200', .6], plate: ['Flat plate', 1.1, .3, '#ff7a80', '#b3273f', 1], ball: ['Ball', .45, .3, '#b9aaff', '#5b3fc4', .65], drop: ['Drop', .05, .3, '#7df0b2', '#0a7a4c', 0] };
  const drag = (b, v) => .5 * BODY[b][1] * RHO * BODY[b][2] * v * v, tone = b => BODY[b][D.c.ink === '#f3f3f8' ? 3 : 4];

  /* the notebook: drag against speed, or against speed squared. A curve or a line for every body with two points or more */
  const slope = p => p.reduce((s, r) => s + r.F * r.v ** 2, 0) / p.reduce((s, r) => s + r.v ** 4, 0), groups = pts => Object.keys(BODY).map(b => ({ b, p: (pts || []).filter(r => r.b === b) })).filter(q => q.p.length);
  U.dragBook = {
    sq: false, cols: [['In the wind', r => BODY[r.b][0]], ['Speed (m/s)', r => String(r.v)], ['Speed squared', r => L.fix(r.v * r.v, 0)], ['Drag (N)', r => L.num(r.F)]], x: r => U.dragBook.sq ? r.v * r.v : r.v, y: r => r.F, color: r => tone(r.b), same: (a, b) => a.b === b.b && a.v === b.v, max: 16, title: 'Drag in the wind tunnel',
    axes: pts => {
      const sq = U.dragBook.sq, top = Math.max(1, ...pts.map(r => r.F)), Y = [5, 10, 20, 50, 100, 200, 500, 1000].find(q => q >= top * 1.02) || 1000; return { xr: sq ? [0, 2500] : [0, 50], yr: [0, Y], xt: sq ? [0, 500, 1000, 1500, 2000] : [0, 10, 20, 30, 40, 50], yt: U.marks(Y), fx: q => L.fix(q, 0), fy: q => L.fix(q, U.decimals(Y)), left: 50, xl: sq ? 'speed squared (m' + L.up(2) + '/s' + L.up(2) + ')' : 'speed of the wind (m/s)', yl: 'drag (N)', curves: groups(pts).filter(q => q.p.length > 1).map(q => { const m = slope(q.p); return { f: x => sq ? m * x : m * x * x, c: tone(q.b) }; }) };
    },
    about: (f, pts) => { const g = groups(pts).filter(q => q.p.length > 1); return U.dragBook.sq && g.length ? 'Against the speed squared, the points lie on a straight line through zero. Slope: ' + g.map(q => '<b>' + L.num(slope(q.p)) + '</b> for ' + BODY[q.b][0].toLowerCase()).join(', ') + '.' : ''; }
  };

  /* how far the air is pushed aside at x (in pixels from the middle of the body, S pixels for one meter) */
  const HALF = {
    car: (x, S) => { const u = x / S; return u < -2.1 ? 0 : S * (u < -.9 ? .62 + .3 * (u + 2.1) : u < -.3 ? .98 + .75 * (u + .9) : u < .9 ? 1.43 : u < 2.1 ? 1.43 - .34 * (u - .9) : Math.max(0, 1.02 - .16 * (u - 2.1))); },
    round: (x, R) => x < -R ? 0 : x < 0 ? Math.sqrt(R * R - x * x) : null
  };
  const half = (b, S) => {
    if (b === 'car') return x => HALF.car(x, S); const R = Math.sqrt(BODY[b][2] / Math.PI) * S;
    return x => { const q = b === 'plate' ? (x < 0 ? 0 : null) : HALF.round(x, R); if (q !== null) return q; const d = x / R; return R * (b === 'drop' ? Math.max(0, 1 - d / 4) ** .85 * (1 + .12 * Math.min(1, d)) : b === 'plate' ? Math.max(.55, 1.25 - .05 * d) : b === 'ball' ? Math.max(.35, .97 - .075 * d) : Math.max(.45, 1.02 - .06 * d)); };
  };

  const shape = (g, b, x, y, R, turn, S) => {
    if (b === 'plate') { D.box(g, x - R * .09, y - R, R * .18, 2 * R, 2, D.fade(g, 0, y - R, 0, y + R, ['#ffb3b7', '#e4535c', '#8f2630']), '#ffd0d3', 1); return; }
    if (b === 'ball') { const f = g.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R); f.addColorStop(0, '#efeaff'); f.addColorStop(.45, '#a594f5'); f.addColorStop(1, '#4a3a9c'); D.dot(g, x, y, R, f); return; }
    if (b === 'drop') { g.beginPath(); g.moveTo(x + 4 * R, y); g.bezierCurveTo(x + 2.3 * R, y - R * .55, x + 1.1 * R, y - R, x, y - R); g.arc(x, y, R, -Math.PI / 2, Math.PI / 2, true); g.bezierCurveTo(x + 1.1 * R, y + R, x + 2.3 * R, y + R * .55, x + 4 * R, y); g.closePath(); g.fillStyle = D.fade(g, 0, y - R, 0, y + R, ['#d5ffe9', '#58cf94', '#17593a']); g.fill(); return; }
    if (b === 'car') { D.car(g, x, y, 4.3 * S, { face: -1, c: '#3f9be0', turn }); return; } U.rider(g, x, y, S, { bent: b === 'bent', face: -1, turn: 0 });
  };

  L.sims.tunnel = lab => {
    const B = U.dragBook, book = L.notebook(lab, B), keep = {}; let run = 0, fan = 0; const f = () => drag(lab.v.b, lab.v.v), has = (b, v) => book.pts().some(r => r.b === b && (v == null || r.v === v)), at = b => book.pts().filter(r => r.b === b).map(r => r.v);
    const common = list => at(list[0]).find(v => list.every(b => has(b, v))), M = lab.memo;
    const record = () => {
      const { b, v } = lab.v; book.add({ b, v, F: +f().toPrecision(3) }); lab.note('Recorded: ' + BODY[b][0].toLowerCase() + ', ' + v + ' m/s, ' + L.num(f()) + ' N.', 'ok');
      if (has('car', 10) && has('car', 20)) lab.hit('two'); const s = common(['plate', 'ball', 'drop']), r = common(['up', 'bent']); if (s && !M.t.shape) { M.vs = s; lab.hit('shape'); } if (r && !M.t.bend) { M.vb = r; lab.hit('bend'); }
      if (b === 'up' || b === 'bent') { if (!r && has('up') && has('bent')) lab.note('Recorded. To compare the two riders, record both at the same speed.', 'ok'); } else if (b !== 'car' && !s && ['plate', 'ball', 'drop'].every(q => has(q))) lab.note('Recorded. To compare the three shapes, record all of them at the same speed.', 'ok');
    };
    return {
      controls: [
        { k: 'b', type: 'pick', name: 'In the wind', def: 'car', options: Object.entries(BODY).map(([k, q]) => [k, q[0]]) }, { k: 'v', name: 'Speed of the wind', min: 5, max: 50, step: 1, def: 10, unit: 'm/s', dec: 0 },
        { k: 'sq', type: 'check', name: 'Graph against speed squared', def: false }, { k: 'rec', type: 'button', name: 'Record the drag', main: true, press: record }],
      change(k) { if (k === 'sq') { B.sq = lab.v.sq; book.show(); } else lab.note(''); },
      meters: [{ name: 'Wind', val: () => lab.v.v + '\u00a0m/s' }, { name: 'Front area', val: () => L.fix(BODY[lab.v.b][2], 2) + '\u00a0m^{2}' }, { name: 'Drag', val: () => L.num(f()) + '\u00a0N' }],
      tasks: [
        { id: 'two', ask: 'Record the drag of the car at 10 m/s and at 20 m/s. How many times as big does it get?', say: 'Four times: 36.3 N at 10 m/s, and 145 N at 20 m/s. The speed is only twice as high.' },
        { id: 'line', ask: 'Record the car at four or more speeds. Then set the graph to speed squared.', count: () => Math.min(4, at('car').length) + ' of 4', when: () => at('car').length >= 4 && lab.v.sq, hold: .5, hint: 'The switch for the graph is below the picture. The graph is next to the list of tasks, or below it on a phone.', say: 'The curve turns into a straight line through zero. The drag grows with the square of the speed.' },
        { id: 'shape', ask: 'The plate, the ball and the drop have the same front area. Record all three at 40 m/s. Which one has the smallest drag?', count: () => ['plate', 'ball', 'drop'].filter(b => has(b)).length + ' of 3', say: () => { const v = M.vs || 40; return 'The drop: ' + L.num(drag('drop', v)) + ' N. The plate gets ' + L.num(drag('plate', v)) + ' N, 22 times as much. Look at the smoke behind them: it whirls behind the plate, and it closes smoothly behind the drop.'; } },
        { id: 'bend', ask: 'A cyclist rides at 12 m/s. How much drag do they save when they bend down? Record both.', count: () => ['up', 'bent'].filter(b => has(b)).length + ' of 2', say: () => { const v = M.vb || 12; return 'From ' + L.num(drag('up', v)) + ' N down to ' + L.num(drag('bent', v)) + ' N, about a third less. The front area shrinks from 0.55 m^{2} to 0.36 m^{2}.'; } }],
      height: w => w < 600 ? 320 : 380, start: () => { lab.ctl.b.box.classList.add('full'); B.sq = false; book.show(); }, extra: side => book.extra(side),
      describe: () => 'A wind tunnel with glowing lines of smoke. ' + BODY[lab.v.b][0] + ' in a wind of ' + lab.v.v + ' meters per second. The drag is ' + L.num(f()) + ' newtons.',
      tick(dt) { run += dt * lab.v.v * 7; fan += dt * Math.min(9, lab.v.v * .3); return !L.calm(); },
      draw(g, w, h) {
        const sm = w < 600, b = lab.v.b, top = 12, fy = h - (sm ? 62 : 66), H = fy - top, free = b !== 'car' && b !== 'up' && b !== 'bent', S = b === 'car' ? Math.min(w * .5 / 4.3, (H - 34) / 1.5) : free ? Math.min(H * .22, w * .104) / .309 : Math.min((H - 22) / 1.95, w * .2), x = w * (free ? (b === 'drop' ? .31 : .36) : b === 'car' ? .47 : .42), R = Math.sqrt(BODY[b][2] / Math.PI) * S, y = free ? top + H * .5 : fy - 5, mid = free ? y : b === 'car' ? y : y - (b === 'up' ? 1.2 : 1.05) * S;
        /* the tunnel */
        g.fillStyle = D.fade(g, 0, top, 0, fy, ['#0b1224', '#101a33', '#0b1224']); g.fillRect(0, top, w, H); D.glow(g, x, mid - (b === 'car' ? .7 * S : 0), w * .4, [90, 140, 255], .16); g.fillStyle = D.fade(g, 0, 0, 0, top, ['#2b3149', '#5a6280']); g.fillRect(0, 0, w, top); g.fillStyle = D.fade(g, 0, fy, 0, h, ['#3a4160', '#12162a']); g.fillRect(0, fy, w, h - fy); D.line(g, 0, fy, w, fy, '#9aa4c6', 1.4); D.line(g, 0, top, w, top, '#6f789a', 1);
        /* smoke */
        const n = sm ? 9 : 13, ys = []; if (b === 'car') for (let i = 0; i < n; i++) ys.push((i + .35) * (H - 12) / n); else for (let i = 0; i < n; i++) { const q = top + 9 + (i + .5) * (H - 18) / n; ys.push(mid - q); } const hf = half(b, S), wake = b === 'car' ? x + 2.1 * S : x + (b === 'drop' ? 4 * R : R * .2);
        g.save(); g.beginPath(); g.rect(0, top, w, H); g.clip(); U.smoke(g, { x0: -4, x1: w + 4, y: mid, ys, half: q => hf(q - x), R: b === 'car' ? .8 * S : R, from: wake, wild: BODY[b][5], run, a: .95, keep, key: b + w + 'x' + h });
        /* the whirls behind a blunt body */
        const wild = BODY[b][5] * Math.min(1, .35 + lab.v.v / 40), hw = b === 'car' ? .42 * S : R * .8, wy = b === 'car' ? y - .55 * S : mid; if (wild > .05) for (let i = 0; i < 9; i++) { const u = L.calm() ? (i + .5) / 9 : (i / 9 + run / 900) % 1, qx = wake + u * (b === 'car' ? 2.6 * S : 7 * R), s = i % 2 ? 1 : -1, r = hw * (.28 + .5 * u), a = wild * .34 * Math.sin(Math.PI * Math.min(1, u * 1.05 + .05)); g.beginPath(); for (let j = 0; j <= 26; j++) { const f = j / 26, an = s * (f * 8 + run / 40), rr = r * f; g.lineTo(qx + Math.cos(an) * rr, wy + s * hw * .42 + Math.sin(an) * rr * .9); } g.strokeStyle = 'rgba(175,215,255,' + Math.max(0, a) + ')'; g.lineWidth = 1.5; g.stroke(); } g.restore();
        /* nozzles on the left, a fan on the right */
        D.box(g, 0, top, 7, H, 0, D.fade(g, 0, 0, 7, 0, ['#4b5270', '#8b94b5'])); const fx = w - 13, fh = H / 2 - 5, fm = top + H / 2; g.fillStyle = 'rgba(6,8,16,.75)'; g.fillRect(w - 24, top, 24, H); for (let i = 0; i < 4; i++) { const q = Math.cos(fan + i * TAU / 4); g.beginPath(); g.ellipse(fx, fm + q * fh * .5, 3.4 + 2 * Math.abs(Math.sin(fan + i * TAU / 4)), Math.abs(q) * fh * .5, 0, 0, TAU); g.fillStyle = 'rgba(160,172,206,.75)'; g.fill(); } D.dot(g, fx, fm, 5, '#dfe2ee'); D.line(g, w - 24, top, w - 24, fy, '#6f789a', 1.4);
        /* the thing, on its mount */
        if (free) { D.box(g, x - 3, y + R * .8, 6, fy - y - R * .8, 2, D.fade(g, x - 3, 0, x + 3, 0, ['#6b7290', '#c7cde2', '#6b7290'])); } else D.box(g, x - (b === 'car' ? 2.2 : .95) * S, fy - 5, (b === 'car' ? 4.4 : 1.9) * S, 5, 1, '#7b84a6'); shape(g, b, x, y, R, 0, S);
        const F = f(), k = sm ? .1 : .16, ax = x + (free ? (b === 'drop' ? 4.1 * R : R * (b === 'ball' ? 1.05 : .2)) : b === 'car' ? 2.18 * S : .36 * S), ay = b === 'car' ? y - .55 * S : mid; if (F * k > 3) { D.arrow(g, ax, ay, ax + F * k, ay, U.HOLD, 5); U.word(g, 'drag', ax + F * k + 7, ay, w - 26, { s: 13.5, b: 700, c: '#dcd4ff', halo: '#0b1224' }); }
        /* the scale under the floor */
        const sx = Math.max(sm ? 178 : 0, x), sy = (fy + h) / 2 + 1; D.box(g, x - 4, fy, 8, 8, 1, '#c7cde2'); D.lcd(g, sx, sy, L.num(F) + ' N', { s: sm ? 19 : 22, w: sm ? 104 : 130 }); U.word(g, 'wind ' + lab.v.v + ' m/s', 14, sy - (sm ? 0 : 0), w, { s: 14, b: 650, c: '#cfe6ff' }); const m = free ? .5 : 1, bx = w - (sm ? 14 : 30) - m * S; D.line(g, bx, sy + 8, bx + m * S, sy + 8, '#fff', 1.6); [bx, bx + m * S].forEach(q => D.line(g, q, sy + 3, q, sy + 13, '#fff', 1.6)); D.text(g, m === 1 ? '1 m' : '0.5 m', bx + m * S / 2, sy - 7, { a: 'center', s: 13, c: '#fff' });
      }
    };
  };

  /* ---------- the top speed of a car ---------- */
  const M = 1500, CA = .6, FILM = 40; /* mass in kg, drag coefficient times front area in m^2, the film runs 40 times faster */
  L.sims.top = lab => {
    const keep = {}; let st = 'rest', v = 0, t = 0, tr = [], roll = 0, calm = 0; const ca = () => lab.v.box ? .8 : CA, air = () => .5 * RHO * ca() * v * v;
    const reset = () => { st = 'rest'; v = t = calm = 0; tr = []; };
    const steady = () => {
      st = 'top'; const P = lab.v.P; v = Math.sqrt(2 * P / (RHO * ca())); const s = L.fix(v, 1) + ' m/s'; lab.note('Top speed with ' + L.fix(P, 0) + ' N: ' + s + '. The drag is as big as the push.', 'ok');
      if (!lab.v.box && P === 400) lab.hit('steady'); if (!lab.v.box && Math.abs(P - 1600) <= 10) lab.hit('twice'); if (lab.v.box && P === 400) lab.hit('box');
    };
    return {
      controls: [{ k: 'P', name: 'Push', min: 100, max: 2000, step: 10, jump: 50, def: 400, unit: 'N', dec: 0 }, { k: 'box', type: 'check', name: 'Box on the roof', def: false }, { k: 'go', type: 'button', name: 'Drive off', main: true, press() { reset(); st = 'go'; tr = [[0, 0]]; lab.note(''); } }],
      change() { if (st === 'top') { st = 'go'; calm = 0; } lab.note(''); },
      meters: [{ name: 'Speed', val: () => L.fix(v, 1) + '\u00a0m/s' }, { name: 'Drag', val: () => L.fix(air(), 0) + '\u00a0N' }, { name: 'Left to speed up', val: () => L.fix(st === 'rest' ? 0 : Math.abs(lab.v.P - air()) < .012 * lab.v.P ? 0 : lab.v.P - air(), 0) + '\u00a0N' }],
      tasks: [
        { id: 'steady', ask: 'Push with 400 N and drive off. Watch the two arrows until the speed stays the same.', say: 'It levels off at 33.2 m/s, about 74 mi/h. Now the drag is as big as the push, so nothing is left to speed the car up.' },
        { id: 'twice', ask: 'Which push gives a top speed twice as high, 66.4 m/s? Work it out first, then drive.', hint: 'At twice the speed, how many times as big is the drag? The push has to be as big as the drag.', say: '1,600 N, four times the push. At twice the speed the drag is four times as big.' },
        { id: 'box', ask: 'Put a box on the roof and push with 400 N again. What does the box cost?', say: 'Only 28.7 m/s is left. The box makes the front area bigger and the shape worse, so the same drag builds up at a lower speed.' }],
      height: w => w < 600 ? 330 : 380, describe: () => 'A car on a level road is pushed with ' + L.fix(lab.v.P, 0) + ' newtons' + (lab.v.box ? ' and has a box on its roof' : '') + '. Its speed is ' + L.fix(v, 1) + ' meters per second and the drag is ' + L.fix(air(), 0) + ' newtons.' + (st === 'top' ? ' The speed does not change anymore.' : '') + ' Below it, a graph of speed against time.',
      tick(dt) {
        if (st === 'rest') return false; roll += v * dt * 7; if (st === 'go') { for (let i = 0; i < 4; i++) v = Math.max(0, v + (lab.v.P - air()) / M * dt * FILM / 4); t += dt * FILM; if (t <= 640) { const e = tr[tr.length - 1]; if (!e || t - e[0] > 3) tr.push([t, v]); } calm = Math.abs(lab.v.P - air()) < .012 * lab.v.P ? calm + dt : 0; if (calm > .35) steady(); } return st === 'go' || !L.calm();
      },
      draw(g, w, h) {
        const sm = w < 600, y = Math.round(h * .45), l = sm ? 124 : 176, x = w * (sm ? .5 : .5), k = sm ? .062 : .13; g.fillStyle = D.fade(g, 0, 0, 0, y, ['#0c1230', '#2a2a58', '#6a4468']); g.fillRect(0, 0, w, y); D.stars(g, w, y * .45, 40, 'top5');
        [[.02, .32, '#1b1d40', 1.3], [.05, .2, '#15162f', 2.9]].forEach(([p, a, c, q]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let i = 0; i <= w + 10; i += 10) { const u = (i + roll * p) / 120; g.lineTo(i, y - y * a * (.45 + .3 * Math.sin(u * q) + .25 * Math.sin(u * q * 2.3 + 1))); } g.lineTo(w + 10, y); g.fill(); });
        U.each(roll / 170 - 1, (roll + w) / 170 + 1, 1, q => { const px = q * 170 - roll; D.line(g, px, y, px, y - 34, '#3a3d5c', 2); D.box(g, px - 3, y - 40, 6, 7, 1, '#ffb45c'); }); g.fillStyle = '#23252f'; g.fillRect(0, y, w, 16); D.line(g, 0, y, w, y, '#8b90a8', 1.5); U.each(roll / 60 - 1, (roll + w) / 60 + 1, 1, q => D.line(g, q * 60 - roll, y + 8, q * 60 - roll + 26, y + 8, '#c9cde0', 1.6));
        /* the air that streams by */
        const s = Math.min(1, v / 60); if (s > .04) { g.save(); const S = l / 4.3, hf = q => HALF.car(-q, S) + (lab.v.box && Math.abs(q + .1 * S) < .75 * S ? .36 * S : 0); g.translate(w, 0); g.scale(-1, 1); U.smoke(g, { x0: -4, x1: w + 4, y, ys: sm ? [.12, .5, .95, 1.4].map(q => q * S) : [.1, .4, .75, 1.1, 1.5].map(q => q * S), half: q => hf(-(q - (w - x))), R: .8 * S, from: w - x + 2.1 * S, wild: .35, run: roll, a: .25 + .6 * s, keep, key: w + 'x' + h + lab.v.box }); g.restore(); }
        D.car(g, x, y, l, { c: '#e5485a', turn: roll / (l * .082) % TAU, lamp: .7 }); if (lab.v.box) { D.box(g, x - l * .17, y - l * .405, l * .27, l * .085, 4, D.fade(g, 0, y - l * .405, 0, y - l * .32, ['#7f8bb8', '#3b4470']), '#a9b4dd', 1); }
        const P = st === 'rest' ? 0 : lab.v.P, A = air(), yy = y - l * .16; if (P) { D.arrow(g, x + l * .5 + 3, yy, x + l * .5 + 3 + P * k, yy, D.c.force, 5.5); U.word(g, 'push', x + l * .5 + 3 + P * k / 2, yy - 15, w, { a: 'center', s: 13.5, b: 700, c: D.c.force, halo: '#1a1838' }); } if (A * k > 4) { D.arrow(g, x - l * .5 - 3, yy, x - l * .5 - 3 - A * k, yy, U.HOLD, 5.5); U.word(g, 'drag', x - l * .5 - 3 - A * k / 2, yy - 15, w, { a: 'center', s: 13.5, b: 700, c: '#dcd4ff', halo: '#1a1838' }); }
        if (st !== 'rest') D.text(g, 'film: ' + FILM + ' times faster', 10, 15, { s: 12.5, c: D.c.gold, halo: '#0c1230' });
        /* speed against time */
        const a = D.axes(g, { x: sm ? 40 : 56, y: y + 44, w: w - (sm ? 56 : 90), h: h - y - 44 - (sm ? 34 : 38), xr: [0, 600], yr: [0, 80], xt: [0, 120, 240, 360, 480, 600], yt: h - y > 170 ? [0, 20, 40, 60, 80] : [0, 40, 80], fx: q => q / 60 + (q === 480 ? ' min' : ''), yl: 'speed (m/s)', yo: sm ? 30 : 34, s: 12.5 });
        if (st !== 'rest' && tr.length) { const p = tr.filter(q => q[0] <= 600).map(q => [a.X(q[0]), a.Y(Math.min(80, q[1]))]); if (t <= 600) p.push([a.X(t), a.Y(Math.min(80, v))]); if (p.length > 1) D.path(g, p, D.c.vel, 3); const e = p[p.length - 1]; D.glow(g, e[0], e[1], 13, [111, 227, 255], .8); D.dot(g, e[0], e[1], 4, '#e6fbff'); if (st === 'top') { D.line(g, a.X(0), a.Y(v), a.X(600), a.Y(v), 'rgba(255,255,255,.4)', 1.2, [4, 4]); U.word(g, 'top speed ' + L.fix(v, 1) + ' m/s', a.X(600), a.Y(v) - (v > 72 ? -13 : 12), w, { a: 'right', s: 13.5, b: 700, c: '#fff', halo: '#000' }); } } else D.text(g, 'press \u201cDrive off\u201d', a.X(300), a.Y(40), { a: 'center', s: 13.5, c: '#8f93aa' });
      }
    };
  };

  const mph = v => Math.round(v * 2.237), CARS = [['A small car', .28, 2.1, 40, 52], ['A sports car', .32, 1.95, 55, 75], ['A pickup truck', .43, 2.9, 42, 54], ['An SUV', .38, 2.8, 45, 58], ['A delivery van', .4, 4.2, 36, 45], ['A motorcycle with its rider', .62, .75, 45, 62]]; /* name, C, A, and between which speeds its top speed lies */

  L.stop({
    id: 'drag', n: 3, title: 'Why do cars have a top speed?', why: 'The engine keeps pushing, but at some speed the car stops getting faster. What holds it back?', secs: ['5.2'], min: 25,
    gist: 'Drag grows with the square of the speed, and with the front area and the shape. At the top speed, drag is as big as the push.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'A car slides with locked wheels on a level road and loses 4.90 m/s in every second. How big is the coefficient of kinetic friction?', ans: .5, unit: '', traps: [[48.02, 'You multiplied. From *a* = *\u03bcg* you get *\u03bc* = *a*/*g*.'], [2, 'That is upside down. Divide the deceleration by *g*.'], [4.9, 'That is the deceleration. Divide it by *g*.']], hint: 'Use *a* = *\u03bc*_{k}*g* and solve it for *\u03bc*_{k}.', steps: ['*\u03bc*_{k} = *a*/*g* = 4.90 / 9.80 = 0.500'] } },

      { t: 'guess', ask: 'You drive twice as fast as before. How does the force of the air on your car change?', a: 2, options: [
        { t: 'It stays the same', say: 'At an open car window you can feel that the air pushes harder on a highway than in town. At twice the speed the force is four times as big.' },
        { t: 'It gets twice as big', say: 'It grows faster than that. At twice the speed the car meets twice as much air each second, and it also has to push that air aside twice as fast. That makes four times.' },
        { t: 'It gets four times as big', say: 'Yes. At twice the speed the car meets twice as much air each second, and it has to push that air aside twice as fast. Two times two is four.' }] },

      { t: 'lab', sim: 'tunnel', title: 'In the wind tunnel', intro: 'For the air it makes no difference whether you drive through it or whether it blows against you. So engineers let the wind blow. The force of the air is called <b>drag</b>. A scale under the floor measures it. Front area means the area that the wind sees.' },

      { t: 'text', title: 'Two times two is four', verdict: true, body: [
        '<p>For everything from a ball to a truck at everyday speeds, one formula gives the drag:</p>',
        '<div class="eq">*F*_{D} = \u00bd*C\u03c1Av*^{2} <small>*v* is the speed through the air, *A* the front area, and *\u03c1* (say \u201crow\u201d) the density of the air, 1.21 kg/m^{3}. *C* is the <b>drag coefficient</b>, a number for the shape.</small></div>',
        (d, c) => { const p = (((c.st.b.lab1 || {}).lab || {}).pts || []).filter(r => r.b === 'car'); if (p.length > 1) { const m = slope(p); d.append(L.el('div', { class: 'prose', html: L.mk('<p>The slope of your line for the car is <b>' + L.num(m) + '</b>. It stands for \u00bd*C\u03c1A*. With a front area of 2.22 m^{2} this gives *C* = 2 \u00d7 ' + L.num(m) + ' / (1.21 \u00d7 2.22) = <b>' + L.fix(2 * m / RHO / 2.22, 2) + '</b>. That is a good value for a car.</p>') })); } },
        d => d.append(L.table('Drag coefficients', ['Shape', '*C*'], [['Flat plate', '1.1'], ['Racing cyclist', '0.88'], ['Ball', '0.45'], ['SUV', '0.35 to 0.45'], ['Good car', '0.25'], ['Drop', '0.05']])),
        '<p>The shape counts most at the <b>back</b>. Behind a plate the air whirls, and the low pressure there holds the plate back. Behind a drop it closes smoothly.</p><p>Very small or very slow things, such as dust, follow another rule. There the drag grows only in step with the speed.</p>'] },

      { t: 'lab', sim: 'top', title: 'Up to the top speed', nav: 'Top speed', intro: 'A car with a mass of 1,500 kg starts on a level road. Its engine turns the wheels, and the road pushes the car forward with a steady force, the push. (A real engine pushes less at high speed, and tires also need a small push to roll. Both are left out here.)' },

      { t: 'text', title: 'When nothing is left over', body: [
        '<p>At first the push is much bigger than the drag, and the car speeds up. But the faster it gets, the bigger the drag. In the end both are equal. The net force is zero, so the speed stays the same: that is the <b>top speed</b>.</p>',
        '<div class="eq">*v* = \u221a(2*F* / (*C\u03c1A*)) <small>The top speed for a push *F*. It comes from *F* = \u00bd*C\u03c1Av*^{2}.</small></div>',
        '<p>For twice the top speed the push must be four times as big. The engine has to give this push while the car moves twice as fast, so it needs <b>eight</b> times the power.</p>',
        '<p>At highway speed, most of the push works against the air. Going 65 mi/h instead of 75 mi/h cuts the drag by a quarter, because (65/75)^{2} = 0.75.</p>'] },

      { t: 'example', title: 'How hard does the air push?', ask: 'A car has a drag coefficient of 0.280 and a front area of 2.20 m^{2}. It drives at 27.0 m/s, about 60 mi/h. How big is the drag?', steps: [
        ['Write down the formula and what you know.', '*F*_{D} = \u00bd*C\u03c1Av*^{2}, with *C* = 0.280, *\u03c1* = 1.21 kg/m^{3}, *A* = 2.20 m^{2}'],
        ['Square the speed first. Only the speed is squared.', '*v*^{2} = 27.0^{2} = 729 m^{2}/s^{2}'],
        ['Multiply everything.', '*F*_{D} = 0.5 \u00d7 0.280 \u00d7 1.21 \u00d7 2.20 \u00d7 729 = 272 N'],
        ['That is as much as the weight of a bag with a mass of 28 kg, and it pulls the car back all the time. The engine pays for it with fuel.', '']] },

      { t: 'faded', ask: 'A racing cyclist has a drag coefficient of 0.880 and a front area of 0.360 m^{2}. They ride at 14.0 m/s through still air.', lines: [
        { line: 'The speed squared:', ans: 196, unit: 'm^{2}/s^{2}', traps: [[28, 'That is twice the speed. Squared means 14.0 times 14.0.']], hint: '14.0 times 14.0.', steps: ['14.0^{2} = 196 m^{2}/s^{2}'] },
        { line: 'The drag:', ans: .5 * .88 * RHO * .36 * 196, unit: 'N', traps: [[.88 * RHO * .36 * 196, 'You forgot the \u00bd.'], [.5 * .88 * RHO * .36 * 14, 'Use the speed squared.'], [.5 * .88 * .36 * 196, 'You forgot the density of the air, 1.21 kg/m^{3}.']], hint: 'Multiply \u00bd, *C*, *\u03c1*, *A* and *v*^{2}. The density of air is 1.21 kg/m^{3}.', steps: ['*F*_{D} = 0.5 \u00d7 0.880 \u00d7 1.21 \u00d7 0.360 \u00d7 196 = 37.6 N'] },
        { line: 'The drag at half the speed, 7.00 m/s:', ans: .5 * .88 * RHO * .36 * 49, unit: 'N', traps: [[.5 * .88 * RHO * .36 * 98, 'That is half. But half the speed gives less than half the drag.'], [.5 * .88 * RHO * .36 * 784, 'At half the speed the drag gets smaller, not bigger.']], hint: 'You don\u2019t need the whole formula. Half the speed gives a quarter of the drag.', steps: ['37.6 N / 4 = 9.4 N'], say: 'Right. Half times half is a quarter.' }] },

      { t: 'practice', make: U.clean((r, k) => {
        if (k % 3 === 0) { const [who, C, A] = r.pick(CARS), v = r.step(12, 36, .5), f = .5 * C * RHO * A * v * v, c3 = L.fix(C, 3), a3 = L.num(A); return { ask: who + ' drives at ' + L.fix(v, 1) + ' m/s. The drag coefficient is ' + c3 + ' and the front area is ' + a3 + ' m^{2}. How big is the drag? The density of air is 1.21 kg/m^{3}.', ans: f, unit: 'N', traps: [[2 * f, 'You forgot the \u00bd.'], [f / v, 'Square the speed.'], [f / RHO, 'You forgot the density of the air.'], [.5 * C * RHO * A * A * v, 'Only the speed is squared, not the area.']], hint: '*F*_{D} = \u00bd*C\u03c1Av*^{2}. Square the speed first.', steps: ['*v*^{2} = ' + L.fix(v, 1) + '^{2} = ' + U.exact(v * v), '*F*_{D} = 0.5 \u00d7 ' + c3 + ' \u00d7 1.21 \u00d7 ' + a3 + ' \u00d7 ' + U.exact(v * v) + ' = ' + L.num(f) + ' N'] }; }
        if (k % 3 === 1) { const [who, C, A] = r.pick(CARS); let v1, v2; do { v1 = r.step(10, 32, 1); v2 = r.step(10, 36, 1); } while (Math.abs(v2 / v1 - 1) < .2 || v2 / v1 > 3 || v2 / v1 < .34); const F1 = +(.5 * C * RHO * A * v1 * v1).toPrecision(3), q = v2 / v1, F2 = F1 * q * q; return { ask: 'At ' + v1 + '.0 m/s the drag on ' + who[0].toLowerCase() + who.slice(1).replace(/^n SUV/, 'n SUV') + ' is ' + L.num(F1) + ' N. How big is it at ' + v2 + '.0 m/s?', ans: F2, unit: 'N', traps: [[F1 * q, 'The drag does not grow in step with the speed. It grows with the square.'], [F1 / q / q, q > 1 ? 'Faster means more drag, not less.' : 'Slower means less drag, not more.'], [F1 * Math.sqrt(q), 'You took the square root. Square the ratio of the speeds.'], [F1 * q * 2, 'Squared does not mean times 2. Multiply the ratio by itself.']], hint: 'How many times as fast is it? Square this number, and multiply the drag by it.', steps: ['The speed is ' + v2 + '.0 / ' + v1 + '.0 = ' + L.num(q, 4) + ' times as high.', '*F*_{D} = ' + L.num(F1) + ' \u00d7 (' + v2 + '.0 / ' + v1 + '.0)^{2} = ' + L.num(F2) + ' N'] }; }
        const [who, C, A, slow, quick] = r.pick(CARS), v0 = r.step(slow, quick, .5), P = Math.round(.5 * C * RHO * A * v0 * v0 / 5) * 5, v = Math.sqrt(2 * P / (C * RHO * A)), c3 = L.fix(C, 3), a3 = L.num(A); return { ask: who + ' has a drag coefficient of ' + c3 + ' and a front area of ' + a3 + ' m^{2}. At full speed the engine still pushes with ' + L.fix(P, 0) + ' N. How high is the top speed, if only the air holds it back? The density of air is 1.21 kg/m^{3}.', ans: v, unit: 'm/s', traps: [[v * v, 'That is *v*^{2}. Take the square root.'], [v / Math.SQRT2, 'You forgot the 2 that comes from the \u00bd.'], [v * Math.sqrt(RHO), 'You forgot the density of the air.'], [1 / v, 'That is upside down. The push belongs on top.']], hint: 'At the top speed the drag is as big as the push: *F* = \u00bd*C\u03c1Av*^{2}. Solve it for *v*^{2}, then take the square root.', steps: ['*v*^{2} = 2*F* / (*C\u03c1A*) = 2 \u00d7 ' + L.fix(P, 0) + ' / (' + c3 + ' \u00d7 1.21 \u00d7 ' + a3 + ') = ' + L.num(v * v, 5), '*v* = \u221a' + L.num(v * v, 5) + ' = ' + L.num(v) + ' m/s'], say: 'Right. That is about ' + mph(v) + ' mi/h.' };
      }) },

      { t: 'check', qs: [
        { ask: 'You ride a bike at 5 m/s. Now a headwind of 5 m/s comes up, and you keep your speed. The drag is now', a: 2, options: [['as big as before, because you are not faster', 'For the drag, only the speed through the air counts. How fast does the air hit you now?'], ['twice as big', 'The air hits you twice as fast, that is right. What does the square make of it?'], ['four times as big', 'Right. The air hits you at 10 m/s instead of 5 m/s.']] },
        { ask: 'A car drives at its top speed on a level road. How big is the push of the engine?', a: 0, options: [['As big as everything that holds the car back', 'Right. The speed does not change, so the net force is zero.'], ['Bigger than what holds it back, or it would not move', 'Then the car would still get faster.'], ['Zero, because it does not speed up', 'Without a push, the drag would slow the car down.']] },
        { ask: 'What makes the drag on a van half as big?', a: 1, options: [['Half the speed', 'That makes even more of a difference: a quarter of the drag.'], ['Half the front area, with the same shape', 'Right. The drag grows in step with the area.'], ['Half the mass', 'The mass is not in the formula. The air does not know how heavy the van is.']] },
        { ask: 'The drop and the flat plate had the same front area. Why was the drag on the drop so small?', a: 1, options: [['Because a drop is lighter', 'The mass makes no difference to the drag.'], ['Because the air closes smoothly behind it', 'Right. Behind the plate it whirls, and the pressure there is low.'], ['Because its thin end cuts through the wind', 'The thin end points away from the wind. The round end is in front.']] }] },

      { t: 'book', secs: ['5.2'], look: ['The table with drag coefficients. Which shape has the smallest one?', 'What the book says about very small things that move slowly. Their drag follows another formula.'], q: { ask: 'Find the sphere and the circular flat plate in the table. At the same speed and the same front area, how many times as big is the drag on the plate?', ans: 1.12 / .45, tol: .045, unit: 'times', traps: [[.45 / 1.12, 'That is upside down. The plate has the bigger drag.'], [1.12 - .45, 'You subtracted. \u201cHow many times\u201d asks for a division.']], hint: 'Speed, area and air are the same, so only the drag coefficients count. Divide them.', steps: ['The table gives 1.12 for the plate and 0.45 for the sphere.', '1.12 / 0.45 = 2.49, so about 2.5 times'] } },

      { t: 'tell', ask: 'A friend wonders: \u201cThe trip is the same, but at 80 mi/h my car uses much more fuel than at 60 mi/h. Why?\u201d Explain it.', model: 'The air holds the car back, and this drag grows with the square of the speed. 80 mi/h is 1.33 times as fast as 60 mi/h, and 1.33 times 1.33 is about 1.8. So the drag is almost 80 percent bigger, over the same distance. At highway speed most of the push of the engine works against the air. So the engine has to do much more work for the same trip.', points: ['The drag grows with the square of the speed.', 'From 60 to 80 mi/h it gets about 1.8 times as big.', 'At highway speed, most of the push works against the air.'] }
    ]
  });
})();
