/* Stop 2. Walking a graph: position against time, average velocity and average speed. OpenStax 2.3 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u2, F = L.frac, T = 8, NEAR = .5; /* one walk lasts 8 s; half a meter to each side is close enough */

  /* a line through corners [time, position] */
  const bend = q => t => { let i = 1; while (i < q.length - 1 && t > q[i][0]) i++; const [a, x] = q[i - 1], [b, y] = q[i]; return x + (y - x) * Math.max(0, Math.min(1, (t - a) / (b - a))); };
  const GOAL = { 1: bend([[0, 1], [8, 9]]), 2: bend([[0, 2], [2, 2], [5, 8], [8, 8]]), 3: bend([[0, 8], [4, 2], [5, 2], [8, 5]]), 4: t => 1 + t * t / 8 };

  L.sims.graphwalk = lab => {
    let state = 'ready', t = 0, pts = [], off = null, rest = 0, off0 = null, face = 1, stride = 0, was = 1, scale = null; const f = () => GOAL[lab.v.n], home = () => f()(0);
    const ready = () => { state = 'ready'; t = 0; lab.set('x', home()); was = lab.v.x; }, begin = () => { state = 'run'; t = 0; pts = [[0, lab.v.x]]; off = null; lab.note(''); };
    const now = () => { if (state !== 'run' || t < .15) return 0; const x1 = lab.v.x, k = pts.findIndex(p => p[0] > t - .3), p = pts[Math.max(0, k)]; return t > p[0] ? (x1 - p[1]) / (t - p[0]) : 0; };
    const end = () => {
      state = 'done'; rest = 1.6; off = pts.reduce((s, p) => s + Math.abs(p[1] - f()(p[0])), 0) / pts.length; const n = lab.v.n; if (n === '3' || !lab.memo.run || lab.memo.run.n !== '3') lab.memo.run = { n, x: Array.from({ length: 33 }, (_, i) => +(pts.find(p => p[0] >= i * .25 - .001) || pts[pts.length - 1])[1].toFixed(2)) }; lab.save();
      if (+off.toFixed(1) <= NEAR) { lab.note('Off by ' + L.fix(off, 1) + ' m on average. That counts.', 'ok'); lab.hit('g' + n); } else lab.note('Off by ' + L.fix(off, 1) + ' m on average. Stay inside the yellow band. Where it is steep, walk fast. Where it is flat, stand still.', 'no');
    };
    return {
      controls: [
        { k: 'n', type: 'pick', name: 'Graph to walk', def: '1', options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']] },
        { k: 'x', name: 'Where you stand', min: 0, max: 10, step: .1, jump: .5, def: 1, unit: 'm', dec: 1 },
        { k: 'slow', type: 'check', name: 'Slow clock', def: false }],
      change(k, byHand) { if (k === 'n') { pts = []; off = null; lab.note(''); ready(); } if (k === 'x') { if (byHand && state === 'ready') begin(); const d = lab.v.x - was; if (d) { face = Math.sign(d); stride += Math.abs(d) * 2.7; was = lab.v.x; } } },
      meters: [{ name: 'Clock', val: () => L.fix(t, 1) + '\u00a0s' }, { name: 'Position', val: () => L.fix(lab.v.x, 1) + '\u00a0m' }, { name: 'Velocity right now', val: () => { const v = now(); return U.sign(Math.abs(v) < .05 ? 0 : v) + '\u00a0m/s'; } }],
      tasks: [
        { id: 'g1', ask: 'Take the walker and follow graph 1. The clock starts when you take hold.', hint: 'The band is straight, so keep the same pace all the time. Your line has to stay inside the band. The slow clock gives you more time.', say: 'A straight line means a steady velocity. You went 8 m in 8 s, so 1.0 m every second.' },
        { id: 'g2', ask: 'Follow graph 2.', hint: 'Hold the walker still for 2 s. Then go 6 m in only 3 s, and stand still again.', say: 'Where the line is flat, you stood still. The steep part was the fast part: 6 m in 3 s, or 2.0 m/s.' },
        { id: 'g3', ask: 'Follow graph 3. Watch the sign of the velocity.', hint: 'The band goes down first. That means a smaller position, so walk to the left.', say: 'Where the line goes down, you walked back. The velocity is negative: \u22126 m in 4 s, or \u22121.5 m/s.' },
        { id: 'g4', ask: 'Follow graph 4. What do your feet have to do?', hint: 'Start slowly and get faster and faster.', say: 'A curve means that the velocity changes. This one gets steeper, so you walked faster and faster.' }],
      height: w => w < 600 ? 390 : 380,
      describe: () => 'A graph of position against time for 8 seconds, with a band to follow, and a person on a line from 0 to 10 meters. ' + (state === 'run' ? 'The clock runs.' : 'The clock starts when you move the person.') + ' Position ' + L.fix(lab.v.x, 1) + ' meters.' + (off == null ? '' : ' Last walk: off by ' + L.fix(off, 1) + ' meters on average.'),
      tick(dt) {
        if (state === 'run') { t += dt * (lab.v.slow ? .5 : 1); pts.push([Math.min(t, T), lab.v.x]); if (t >= T) { t = T; end(); } return true; }
        if (state === 'done') { rest -= dt; if (rest > 0) return true; const d = home() - lab.v.x, s = 9 * dt; if (Math.abs(d) <= s) ready(); else lab.set('x', lab.v.x + Math.sign(d) * s); return true; } return false;
      },
      grab: (x, y, w, h, r) => scale && (state === 'ready' || state === 'run') && Math.abs(x - scale.X(lab.v.x)) < 22 + r / 2 && y > scale.top - 30 && y < scale.y + 16 ? 'you' : null,
      drag(q, x) { if (state !== 'ready' && state !== 'run') return; if (off0 == null) off0 = lab.v.x - scale.V(x); if (state === 'ready') begin(); lab.set('x', Math.max(0, Math.min(10, Math.round((scale.V(x) + off0) * 50) / 50)), true); },
      drop() { off0 = null; },
      draw(g, w, h) {
        const sm = w < 600, gb = sm ? { x: 34, y: 32, w: w - 48, h: h - 32 - 146 } : { x: 48, y: 40, w: w * .5 - 48, h: h - 40 - 46 };
        const a = D.axes(g, { ...gb, xr: [0, T], yr: [0, 10], xt: [0, 2, 4, 6, 8], yt: [0, 5, 10], fx: v => v === 8 ? '8 s' : String(v), yl: 'position in meters', yo: gb.x - 8, s: 13, vgrid: true });
        /* the band to follow */
        g.save(); g.beginPath(); g.rect(gb.x, gb.y - 6, gb.w, gb.h + 6); g.clip(); const goal = []; for (let i = 0; i <= 80; i++) goal.push([a.X(i / 10), a.Y(f()(i / 10))]); D.path(g, goal, 'rgba(255,200,87,.26)', gb.h / 10 * 2 * NEAR); D.path(g, goal, 'rgba(255,200,87,.5)', 1.2); D.path(g, pts.map((p, i) => { const q = pts.slice(Math.max(0, i - 3), i + 4); return [a.X(p[0]), a.Y(q.reduce((s, z) => s + z[1], 0) / q.length)]; }), D.c.beam, 3); g.restore();
        const pt = state === 'ready' ? 0 : t, py = a.Y(lab.v.x); if (state !== 'done') { D.line(g, gb.x, py, a.X(pt), py, 'rgba(111,227,255,.55)', 1.2, [3, 4]); D.glow(g, a.X(pt), py, 14, [111, 227, 255], .7); D.dot(g, a.X(pt), py, 4.5, '#e6fbff'); }
        /* the walker on the line */
        const x0 = sm ? 24 : w * .5 + 46, x1 = sm ? w - 24 : w - 30, X = v => x0 + (x1 - x0) * v / 10, V = x => (x - x0) / (x1 - x0) * 10, y = h - (sm ? 32 : 46), H = sm ? 62 : Math.min(112, h * .32), top = y - H; scale = { X, V, y, top };
        D.ground(g, sm ? 0 : x0 - 24, sm ? w : w, y, { depth: 10 }); for (let v = 0; v <= 10; v++) { D.line(g, X(v), y, X(v), y + (v % 5 ? 4 : 8), '#8b90a8', v % 5 ? 1 : 1.8); if (v % 5 === 0 || (!sm && v % 2 === 0 && w > 800)) D.text(g, v + (v === 10 ? ' m' : ''), X(v), y + 18, { a: 'center', s: 13 }); }
        if (state === 'ready') { const far = X(lab.v.x) + 160 > w; D.text(g, 'take hold and walk', X(lab.v.x) + (far ? -18 : 18), top - 13, { a: far ? 'right' : 'left', s: 13.5, c: '#fff', halo: '#000' }); }
        D.person(g, X(lab.v.x), y, H, { face, step: state === 'ready' ? null : stride }); if (state !== 'done') D.handle(g, X(lab.v.x), top - 14, 'x');
      }
    };
  };

  L.stop({
    id: 'velocity', n: 2, title: 'Walk the graph', why: 'A line on a graph can tell how somebody walked. Can you walk so that the graph comes out right?', secs: ['2.3'], min: 20,
    gist: 'On a graph of position against time, the height tells where you are and the steepness tells how fast you go. Velocity is displacement divided by time.',
    blocks: [
      { t: 'recall', from: 'From stop 1', q: { ask: 'You walk from *x* = \u22122 m to *x* = +5 m. What is your displacement, in meters?', ans: 7, unit: 'm', traps: [[3, 'Subtract the start from the end. Subtracting \u22122 means adding 2.'], [-7, 'You went to the right, so it is positive. Take the end minus the start.']], hint: 'The end minus the start: 5 \u2212 (\u22122).', steps: ['\u0394*x* = 5 \u2212 (\u22122) = +7 m'] } },

      { t: 'guess', ask: 'Each picture shows where a person was, second by second. Who walked fastest?', a: 1, options: [
        { t: 'Person A', pic: U.sketch([[[0, .72], [1, .94]]], 'position', 'A line that starts high and rises gently.'), say: 'Person A is the farthest away, but the line rises only a little. The height tells where somebody is. The steepness tells how fast they go, so person B was fastest.' },
        { t: 'Person B', pic: U.sketch([[[0, .04], [1, .7]]], 'position', 'A line that starts at the bottom and rises steeply.'), say: 'Yes. The line of person B is the steepest, so person B covered the most ground in the same time.' },
        { t: 'Person C', pic: U.sketch([[[0, .5], [1, .5]]], 'position', 'A flat line at half height.'), say: 'The line of person C is flat. The position never changed, so person C stood still. Person B was fastest.' }] },

      { t: 'lab', sim: 'graphwalk', title: 'Make the graph with your feet', intro: 'Drag the walker. While the clock runs, the blue line shows where you are at each moment. Try to stay inside the yellow band. <b>Velocity</b> is speed with a direction: plus to the right, minus to the left.' },

      { t: 'text', title: 'Where, and how fast', verdict: true, body: [
        '<p>A graph of position against time is not a picture of the path. You walked on a straight line, and still the graph went up, down and flat.</p><ul><li><b>Height</b> tells where you are.</li><li><b>Steepness</b>, or slope, tells how fast you go.</li><li>A line that goes <b>down</b> means that you walk back.</li></ul>',
        '<div class="eq">*v\u0304* = ' + F('\u0394*x*', '\u0394*t*') + ' <small>Average velocity: displacement divided by the time it took. The bar means \u201caverage\u201d. It has the sign of the displacement.</small></div>',
        (host, c) => {
          const r = (((c.st.b.lab1 || {}).lab || {}).run) || { x: Array.from({ length: 33 }, (_, i) => GOAL[3](i / 4)) }, x = r.x, d = x[32] - x[0]; let s = 0; for (let i = 1; i < 33; i++) s += Math.abs(x[i] - x[i - 1]);
          L.figure(host, { dark: true, height: () => 220, label: 'Your last walk as a graph of position against time.', cap: (r.n === '3' ? 'Your walk along graph 3. ' : 'Your last walk. ') + 'The dashed line goes straight from start to end. That is ' + U.sign(d) + ' m in 8.0 s, so your average velocity was ' + U.sign(d / 8, 2) + ' m/s. ' + (s - Math.abs(d) > .3 ? 'But you covered ' : 'You did not turn around. You covered ') + L.fix(s, 1) + ' m of ground, so your average speed was ' + L.fix(s / 8, 2) + ' m/s.', draw: (g, w, h) => { const a = D.graph(g, w, h, { xr: [0, 8], yr: [0, 10], xt: [0, 2, 4, 6, 8], yt: [0, 5, 10], xl: 'time (s)', yl: 'position (m)', s: 13, left: 38 }), p = x.map((v, i) => [a.X(i / 4), a.Y(v)]); D.line(g, p[0][0], p[0][1], p[32][0], p[32][1], D.c.disp, 2, [6, 5]); D.path(g, p, D.c.beam, 3); [p[0], p[32]].forEach(q => D.dot(g, q[0], q[1], 5, D.c.gold)); } });
        },
        '<p><b>Average speed</b> is the whole distance divided by the time. It ignores direction and is never negative. <b>Instantaneous</b> velocity is the velocity at one moment. A speedometer shows its size.</p>'] },

      { t: 'sort', title: 'Read the line', ask: 'What is the person doing, if their position graph looks like this?', cats: ['Stands still', 'Walks steadily', 'Changes speed'], miss: 'Not that one. Ask how much the position changes in each second.', items: [
        ['The line is flat at 6 m.', 0, 'The position stays 6 m, second after second.'],
        ['The line is straight and rises.', 1, 'The same number of meters in every second.'],
        ['The line is a curve that gets steeper.', 2, 'More meters in every new second: faster and faster.'],
        ['The line is straight and falls.', 1, 'The same number of meters back in every second. The velocity is steady and negative.'],
        ['The line rises steeply at first and then flattens out.', 2, 'Fewer meters in every new second: slowing down.']] },

      { t: 'example', title: 'A walk to the supply room', ask: 'A nurse walks 60 m down a hallway in 40 s, takes 30 s to find a bandage, and walks 40 m back in 30 s. What are the average velocity and the average speed?', steps: [
        ['Add up the time, including the stop.', '\u0394*t* = 40 s + 30 s + 30 s = 100 s'],
        ['Find the displacement. The way back counts as negative.', '\u0394*x* = 60 m \u2212 40 m = 20 m'],
        ['Divide it by the time for the average velocity.', '*v\u0304* = ' + F('20 m', '100 s') + ' = 0.20 m/s'],
        ['For the average speed, take the whole distance instead.', 'speed = ' + F('100 m', '100 s') + ' = 1.0 m/s']] },

      { t: 'faded', ask: 'A delivery van drives 12 km to the east in 15 minutes. Then it drives 4.0 km back to the west in 5 minutes. East is positive.', lines: [
        { line: 'The whole time, in hours:', ans: 1 / 3, unit: 'h', traps: [[20, 'That is in minutes. Divide by 60.']], hint: 'It drives for 20 minutes. An hour has 60 minutes.', steps: ['15 min + 5 min = 20 min', '20 / 60 = 0.333 h'] },
        { line: 'The average speed:', ans: 48, unit: 'km/h', traps: [[24, 'That is the average velocity. For the speed, take the whole distance.'], [.8, 'That is in kilometers per minute. Use the time in hours.']], hint: 'The whole distance is 16 km.', steps: ['distance = 12 + 4.0 = 16 km', 'speed = 16 km / 0.333 h = 48 km/h'] },
        { line: 'The average velocity:', ans: 24, unit: 'km/h', traps: [[48, 'That is the average speed. For the velocity, only start and end count.'], [.4, 'That is in kilometers per minute. Use the time in hours.']], hint: 'The displacement is 12 km \u2212 4.0 km.', steps: ['\u0394*x* = 12 \u2212 4.0 = 8.0 km', '*v\u0304* = 8.0 km / 0.333 h = 24 km/h'], say: 'Right. It is half the speed, because part of the driving was in the opposite direction.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { let a, b, t; do { a = r.step(-20, 60, 2); b = r.step(-20, 60, 2); t = r.pick([20, 25, 40, 50]); } while (Math.abs(b - a) < 8 || a === 0 || b === -a || b === 0); return { ask: r.pick(['A robot in a warehouse', 'A cart on a track', 'An elevator']) + ' moves from *x* = ' + L.fix(a, 0) + ' m to *x* = ' + L.fix(b, 0) + ' m in ' + t + ' s. What is its average velocity? Include the sign.', ans: (b - a) / t, unit: 'm/s', traps: [[(a - b) / t, 'Check the direction. Take the end minus the start.'], [b / t, 'That is the last position divided by the time. You need the change of position.'], [b - a, 'That is the displacement. Now divide it by the time.'], [(a + b) / t, 'You added the positions. Subtract the start from the end.']], hint: 'First the displacement, end minus start. Then divide by the time.', steps: ['\u0394*x* = ' + L.fix(b, 0) + ' \u2212 (' + L.fix(a, 0) + ') = ' + U.sign(b - a, 0) + ' m', '*v\u0304* = ' + L.fix(b - a, 0) + ' m / ' + t + ' s = ' + L.num((b - a) / t) + ' m/s'] }; }
        if (k % 3 === 1) { const [who, v, lo, hi, st] = r.pick([['A cyclist', r.step(4, 9, .5), 120, 900, 30], ['A person', r.step(1.2, 1.8, .1), 60, 300, 20], ['A car', r.step(18, 32, 2), 300, 3000, 100]]), d = r.step(lo, hi, st); return { ask: who + ' keeps a steady ' + L.fix(v, 1) + ' m/s. How long does it take to cover ' + L.fix(d, 0) + ' m?', ans: d / v, unit: 's', traps: [[v * d, 'You multiplied. Time is distance divided by speed.'], [v / d, 'That is upside down.']], hint: 'How many times does ' + L.fix(v, 1) + ' m fit into ' + L.fix(d, 0) + ' m?', steps: ['\u0394*t* = \u0394*x* / *v*', '\u0394*t* = ' + L.fix(d, 0) + ' m / ' + L.fix(v, 1) + ' m/s = ' + L.num(d / v) + ' s'] }; }
        let t, d; do { t = r.pick([2, 4, 5, 8]); d = r.step(2, 8, 1); } while (d === t); const up = r() < .6, a = up ? r.step(1, 10 - d, 1) : r.step(d, 9, 1), b = up ? a + d : a - d, v = (b - a) / t; return { ask: 'The graph shows the position of a person. What is their velocity? Include the sign.', pic: U.plot({ xr: [0, 10], yr: [0, 10], xt: [0, 2, 4, 6, 8, 10], yt: [0, 2, 4, 6, 8, 10], xl: 'time (s)', yl: 'position (m)', pts: [[0, a], [t, b]], marks: [[0, a], [t, b]] }, 'A straight line from ' + a + ' meters at 0 seconds to ' + b + ' meters at ' + t + ' seconds.'), ans: v, unit: 'm/s', traps: [[-v, 'The size is right. Look which way the line goes: up is positive, down is negative.'], [b / t, 'You divided the last position by the time. Take the change of position.'], [t / (b - a), 'That is upside down. Slope is up divided by across.'], [b - a, 'That is the change of position. Now divide it by the time.']], hint: 'Read both ends of the line. How many meters up or down, in how many seconds?', steps: ['\u0394*x* = ' + b + ' \u2212 ' + a + ' = ' + U.sign(b - a, 0) + ' m in ' + t + ' s', '*v* = ' + L.fix(b - a, 0) + ' m / ' + t + ' s = ' + L.num(v) + ' m/s'] };
      } },

      { t: 'check', qs: [
        { ask: 'The lines of two people cross on one position graph. What happens at the crossing?', pic: U.sketch([[[0, .1], [1, .9]], [[0, .7], [1, .4]]], 'position', 'Two straight lines. One rises, one falls, and they cross.'), a: 1, options: [['They walk equally fast.', 'Equally fast would mean equally steep lines. These two never are.'], ['They are at the same place at the same time.', 'Right. Same time and same position: they pass each other.'], ['They stop.', 'Stopping would make the lines flat.']] },
        { ask: 'You drive to work and back home. What is your average velocity for the whole trip?', a: 0, options: [['Zero', 'Right. You end where you began, so the displacement is zero.'], ['The same as your average speed', 'Your average speed is what the odometer and the clock give. The velocity uses the displacement.'], ['Impossible to say without the distance', 'You don\u2019t need it. Where did you end up?']] },
        { ask: 'A trip has an average speed of 60 mi/h. What do you know for sure?', a: 2, options: [['The speedometer always showed 60 mi/h.', 'It may have shown 75 for a while and 0 at a stop light.'], ['The car never stopped.', 'It may have stopped, and driven faster at other times.'], ['The distance in miles is 60 times the hours.', 'Right. The average only knows the whole distance and the whole time.']] },
        { ask: 'What does the speedometer of a car show?', a: 1, options: [['Its average velocity', 'It changes every moment, so it is not an average.'], ['The size of its velocity right now', 'Right. It shows the instantaneous speed, without the direction.'], ['Its displacement', 'That would be a length, not a speed.']] }] },

      { t: 'book', secs: ['2.3'], look: ['The difference between an average and an instantaneous value.', 'The trip to the store and back, which has an average velocity of zero.'], q: { ask: 'You drive to a store and home again, 6.0 km in all, in half an hour. What is your average speed in km/h?', ans: 12, unit: 'km/h', traps: [[3, 'You multiplied by half an hour. Divide by it.'], [0, 'That is the average velocity. The question asks for the average speed.'], [.2, 'That is in kilometers per minute.']], hint: 'How far would you get in a whole hour at this rate?', steps: ['speed = 6.0 km / 0.50 h = 12 km/h'], say: 'Right. The average velocity is zero, because you are home again.' } },

      { t: 'tell', ask: 'Somebody shows you a graph of position against time that goes up steeply, then flat, then slowly down. Tell the story of this walk.', model: 'The person first walks away quickly, because the line is steep. Then the person stands still for a while, because the position does not change. After that the person walks back slowly: the position gets smaller, but the line is less steep than at the beginning, so the speed is lower.', points: ['Steep means fast.', 'Flat means standing still.', 'Down means walking back, so the velocity is negative.'] }
    ]
  });
})();
