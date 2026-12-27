/* Stop 1. Walking along a line: position, distance and displacement. OpenStax 2.1 and 2.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u2, M = 10; /* the line goes from -10 m to 10 m */

  L.sims.walk = lab => {
    let from = 0, dist = 0, legs = [], was = 0, face = 1, stride = 0, scale = null; const go = () => lab.v.x - from, is = (a, b) => Math.abs(a - b) < .26;
    const again = () => { from = was = lab.v.x; dist = 0; legs = []; };
    return {
      controls: [
        { k: 'x', name: 'Where you stand', min: -M, max: M, step: .5, def: 0, show: v => U.sign(v) + '\u00a0m' },
        { k: 'new', type: 'button', name: 'Start from here', main: true, press: again }],
      change(k) {
        if (k !== 'x') return; const d = lab.v.x - was; if (Math.abs(d) < 1e-9) return; was = lab.v.x; dist += Math.abs(d); face = Math.sign(d); stride += Math.abs(d) * 2.7; const l = legs[legs.length - 1];
        if (l && Math.sign(l[1] - l[0]) === face) l[1] = was; else legs.push([was - d, was]);
      },
      meters: [{ name: 'Distance walked', val: () => L.fix(dist, 1) + '\u00a0m' }, { name: 'Displacement', val: () => U.sign(go()) + '\u00a0m' }],
      tasks: [
        { id: 'right', ask: 'Drag the walker 4 m to the right, without turning around.', when: () => is(go(), 4) && is(dist, 4), hold: .5, say: 'Both are 4 m. As long as you walk in one direction, distance and displacement have the same size.', hint: 'If you went too far, press \u201cStart from here\u201d and try again from there.' },
        { id: 'ten', ask: 'Press \u201cStart from here\u201d. Then walk until the distance is 10 m and the displacement is +2 m.', when: () => is(go(), 2) && is(dist, 10), hold: .5, say: 'You walked 6 m to the right and 4 m to the left. The way to the left adds to the distance, but it takes away from the displacement.', hint: 'You have to turn around once. The two parts add up to 10 m, and one of them is 2 m longer.' },
        { id: 'neg', ask: 'Start again and make the displacement \u22125 m.', when: () => is(go(), -5), hold: .5, say: 'You are 5 m to the left of your start. The minus sign is a direction, not a size.', hint: 'Walk to the left.' },
        { id: 'zero', ask: 'Start again. Walk at least 12 m, but end with a displacement of zero.', when: () => is(go(), 0) && dist >= 11.9, hold: .5, say: 'You are back at your start. The distance can only grow, and the displacement does not care how you got there.', hint: 'Walk away and come back.' },
        { id: 'pos', ask: 'Go to \u22124 m and press \u201cStart from here\u201d. Then walk straight to +3 m. What is the displacement?', when: () => is(from, -4) && is(lab.v.x, 3) && is(dist, 7), hold: .5, say: 'It is +7 m: 3 \u2212 (\u22124) = 7. Take where you end minus where you began, signs included.' }
      ],
      height: w => w < 600 ? 330 : 380,
      describe: () => 'A person on a line stands at ' + U.sign(lab.v.x) + ' meters. The start was at ' + U.sign(from) + ' meters. Distance walked: ' + L.fix(dist, 1) + ' meters. Displacement: ' + U.sign(go()) + ' meters.',
      grab: (x, y, w, h, r) => scale && Math.abs(x - scale.X(lab.v.x)) < 24 + r / 2 && y > scale.top - 34 && y < scale.y + 16 ? 'you' : null,
      drag: (q, x) => { const v = Math.max(-M, Math.min(M, Math.round(scale.V(x) * 2) / 2)); if (v !== lab.v.x) lab.set('x', v, true); },
      draw(g, w, h) {
        const sm = w < 600, x0 = sm ? 20 : 44, X = v => x0 + (w - 2 * x0) * (v + M) / (2 * M), V = x => (x - x0) / (w - 2 * x0) * 2 * M - M, y = h - 74, H = Math.min(104, h * .3), top = y - H, x = lab.v.x; scale = { X, V, y, top };
        /* the way walked, one line for every leg, the newest at the bottom */
        const room = top - 50, show = legs.slice(-Math.max(1, Math.floor(room / 13))); D.text(g, 'the path you walked', x0 - 6, 16, { s: 13 }); show.forEach(([a, b], i) => { const q = top - 38 - (show.length - 1 - i) * 13, now = i === show.length - 1; if (Math.abs(b - a) > .2) D.arrow(g, X(a), q, X(b), q, now ? D.c.beam : 'rgba(111,227,255,.5)', now ? 3 : 2); if (i) D.line(g, X(a), q - 13, X(a), q, 'rgba(111,227,255,.5)', 2); });
        /* the line with its numbers */
        D.ground(g, 0, w, y, { depth: 12 }); for (let v = -M; v <= M; v++) { D.line(g, X(v), y, X(v), y + (v % 5 ? 5 : 9), '#8b90a8', v % 5 ? 1 : 1.8); if (sm ? v % 5 === 0 : v % 2 === 0) D.text(g, v < 0 ? '\u2212' + -v : v + (v === M ? ' m' : ''), X(v), y + 19, { a: 'center', s: 13 }); }
        /* start and displacement */
        D.line(g, X(from), y + 2, X(from), y - 34, D.c.gold, 2); g.beginPath(); g.moveTo(X(from), y - 34); g.lineTo(X(from) + 15, y - 28); g.lineTo(X(from), y - 22); g.fillStyle = D.c.gold; g.fill();
        const d = go(), yd = y + 41; if (Math.abs(d) > .2) D.arrow(g, X(from), yd, X(x), yd, D.c.disp, 4); else D.dot(g, X(from), yd, 4, D.c.disp); const s = 'displacement ' + U.sign(d) + ' m', mid = Math.max(86, Math.min(w - 86, (X(from) + X(x)) / 2)); D.text(g, s, mid, yd + 19, { a: 'center', s: 13.5, b: 600, c: D.c.disp });
        D.person(g, X(x), y, H, { face, step: legs.length ? stride : null }); D.handle(g, X(x), top - 14, 'x');
      }
    };
  };

  L.stop({
    id: 'distance', n: 1, title: 'Where did you end up?', why: 'You walk 10 meters and end up 2 meters from where you began. How can that be?', secs: ['2.1', '2.2'], min: 20,
    gist: 'Distance is how long your path was. Displacement is where you ended minus where you began, and its sign gives the direction.',
    blocks: [
      { t: 'recall', from: 'From unit 1', q: { ask: 'A walk is 1.5 km long. How many meters is that?', a: 1, options: [['150 m', 'One kilometer is a thousand meters, not a hundred.'], ['1,500 m', 'Right. *Kilo* means a thousand, so 1.5 km is 1.5 times 1,000 m.'], ['15,000 m', 'That is ten times too many. One kilometer is 1,000 m.']] } },

      { t: 'guess', ask: 'You walk 8 m to the right, turn around, and walk 5 m to the left. How far are you from where you started?', a: 0, options: [
        { t: '3 m', say: 'Yes. You walked 13 m, but you are only 3 m away from your start.' },
        { t: '8 m', say: 'That is how far you got before you turned around. After that you came 5 m closer again, so 3 m are left.' },
        { t: '13 m', say: '13 m is the distance your feet covered. You ended 3 m from your start, because the walk back cancels part of the walk there.' }] },

      { t: 'lab', sim: 'walk', title: 'Take a walk', intro: 'Drag the walker along the line, or use the slider. The small flag marks the place where you began. Two numbers are kept for you: how far you walked, and how far you are from the flag.' },

      { t: 'text', title: 'Two answers to \u201chow far?\u201d', verdict: true, body: [
        '<p>\u201cHow far did you go?\u201d can mean two things.</p><ul><li><b>Distance</b> is the length of the whole path. It has no direction, and it never goes down.</li><li><b>Displacement</b> is the change of your position. It has a size and a direction.</li></ul>',
        '<div class="eq">\u0394*x* = *x*_{f} \u2212 *x*_{0} <small>Displacement: the position at the end minus the position at the start. The sign \u0394 means \u201cchange of\u201d.</small></div>',
        '<p>On a line there are only two directions, so a plus or a minus is enough to tell them apart. Here plus means right and minus means left. You may choose it the other way around, as long as you stick to your choice.</p>',
        '<p>A quantity that has a direction is called a <b>vector</b>. Displacement is one. A quantity that is only a size, such as distance, time or temperature, is a <b>scalar</b>. A temperature of \u221210 \u00b0C has a minus sign, but it doesn\u2019t point anywhere.</p>'] },

      { t: 'example', title: 'A dog on the beach', ask: 'A dog sits at *x* = 12 m. It runs to *x* = 3 m, then back to *x* = 8 m. How far did it run, and what is its displacement?', steps: [
        ['Find the length of each part. From 12 m to 3 m is 9 m, and from 3 m to 8 m is 5 m.', ''],
        ['Add them up for the distance.', 'distance = 9 m + 5 m = 14 m'],
        ['For the displacement, only the start and the end count.', '\u0394*x* = 8 m \u2212 12 m = \u22124 m'],
        ['The dog ran 14 m and ended 4 m to the left of where it sat.', '']] },

      { t: 'faded', ask: 'An elevator stands 9.0 m above the street. It goes up to 24.0 m, then down to 3.0 m. Up is positive.', lines: [
        { line: 'The distance it travels:', ans: 36, unit: 'm', traps: [[6, 'That is how far it ends from its start. For the distance, add the way up and the way down.'], [27, 'You added two positions. Find how far it goes on the way up and on the way down, and add those.'], [45, 'Check the start. The elevator begins at 9.0 m, not at the street.']], hint: 'The way up is 24.0 \u2212 9.0. The way down is 24.0 \u2212 3.0. Add the two.', steps: ['Up: 24.0 \u2212 9.0 = 15.0 m', 'Down: 24.0 \u2212 3.0 = 21.0 m', 'Together: 15.0 + 21.0 = 36.0 m'] },
        { line: 'Its displacement (with the sign):', ans: -6, unit: 'm', traps: [[36, 'That is the distance. For the displacement only the start and the end count.'], [3, 'That is the position at the end. Subtract the position at the start.']], hint: 'Take the position at the end minus the position at the start.', steps: ['\u0394*x* = 3.0 m \u2212 9.0 m = \u22126.0 m'], say: 'Right. The minus says that it ended lower than it began.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) { let a, b; do { a = r.step(-9, 9, .5); b = r.step(-9, 9, .5); } while (Math.abs(b - a) < 2 || a * b >= 0); return { ask: 'A cart moves along a track from *x* = ' + L.fix(a, 1) + ' m to *x* = ' + L.fix(b, 1) + ' m. What is its displacement? Include the sign.', ans: b - a, unit: 'm', traps: [[a - b, 'You subtracted the wrong way around. It is the end minus the start.'], [b + a, 'You added the two positions. Subtract the start from the end, and mind the signs.'], [-(b + a), 'Take the end minus the start, and mind the signs.']], hint: 'Take the position at the end minus the position at the start. Subtracting a negative number means adding.', steps: ['\u0394*x* = *x*_{f} \u2212 *x*_{0}', '\u0394*x* = ' + L.fix(b, 1) + ' \u2212 (' + L.fix(a, 1) + ') = ' + U.sign(b - a) + ' m'] }; }
        if (k % 3 === 1) { const a = r.step(20, 90, 5), b = r.step(10, a - 5, 5), who = r.pick(['A swimmer goes', 'A forklift drives', 'A cyclist rides', 'A squirrel runs']); return { ask: who + ' ' + a + ' m to the east, then ' + b + ' m to the west. What distance is that?', ans: a + b, unit: 'm', traps: [[a - b, 'That is the size of the displacement. For the distance, both parts add up.']], hint: 'The distance is the length of the whole path, whatever the direction.', steps: ['distance = ' + a + ' m + ' + b + ' m = ' + (a + b) + ' m'], say: 'Right. The displacement is only ' + (a - b) + ' m to the east.' }; }
        const x0 = r.step(1, 8, 1) * r.pick([-1, 1]), p = r.step(3, 15, 1), q = r.step(3, 15, 1); if (p === q) return { ask: 'You stand at *x* = ' + L.fix(x0, 0) + ' m. You walk ' + p + ' m to the right, then ' + q + ' m to the left. Where are you now?', ans: x0, abs: .05, unit: 'm', traps: [[x0 + p + q, 'The way to the left takes you back, so subtract it.']], hint: 'Right is plus, left is minus.', steps: ['*x* = ' + L.fix(x0, 0) + ' + ' + p + ' \u2212 ' + q + ' = ' + L.fix(x0, 0) + ' m'], say: 'Right. You are back where you began.' };
        return { ask: 'You stand at *x* = ' + L.fix(x0, 0) + ' m. You walk ' + p + ' m to the right, then ' + q + ' m to the left. At which position are you now?', ans: x0 + p - q, abs: .05, unit: 'm', traps: [[p - q, 'That is your displacement. Your position also depends on where you started.'], [x0 + p + q, 'The way to the left takes you back, so subtract it.']], hint: 'Begin at ' + L.fix(x0, 0) + '. Right is plus, left is minus.', steps: ['*x* = *x*_{0} + \u0394*x*', '*x* = ' + L.fix(x0, 0) + ' + ' + p + ' \u2212 ' + q + ' = ' + L.fix(x0 + p - q, 0) + ' m'] };
      } },

      { t: 'check', qs: [
        { ask: 'A runner finishes one lap on a 400 m track, right where they started. What are distance and displacement?', a: 2, options: [['Both are 400 m.', 'The distance is. But where does the runner end up?'], ['Both are zero.', 'The runner is back at the start, so the displacement is zero. But the legs did cover some ground.'], ['The distance is 400 m, the displacement is zero.', 'Right. A lap ends where it begins.']] },
        { ask: 'The odometer of a car shows the total number of miles driven. Which quantity is that?', a: 0, options: [['Distance', 'Right. The number never goes down, not even on the way home.'], ['Displacement', 'Then the number would be zero again when the car is back in its garage.'], ['Position', 'An odometer doesn\u2019t know where the car is.']] },
        { ask: 'Can the size of the displacement be greater than the distance?', a: 1, options: [['Yes, when you turn around', 'The way back adds to the distance. It takes away from the displacement.'], ['No, never', 'Right. The straight line from start to end is the shortest way. Any other way is longer.'], ['Yes, when it is negative', 'The sign only gives the direction. The size is what counts here.']] },
        { ask: 'Which of these is a vector?', a: 1, options: [['A temperature of \u221210 \u00b0C', 'The minus sign says \u201cbelow zero\u201d. It doesn\u2019t point in a direction in space.'], ['A walk of 50 m to the north', 'Right. It has a size and a direction.'], ['A time of 20 s', 'A time has no direction in space.']] }] },

      { t: 'book', secs: ['2.1', '2.2'], look: ['The professor who walks back and forth in front of the class, and the passenger who walks to the back of the plane. For each, find the start and the end on the scale.', 'What the book calls a coordinate system, and why a physicist picks the positive direction first.'], q: { ask: 'You ride 3.0 km to the west, turn around, and ride 2.0 km to the east. East is positive. What is your displacement, in km?', ans: -1, unit: 'km', traps: [[5, 'That is the distance.'], [1, 'The size is right. Which side of your start are you on?']], hint: 'The book has a problem like this one near the end of section 2.1. West is negative here.', steps: ['\u0394*x* = \u22123.0 km + 2.0 km = \u22121.0 km'], say: 'Right. You are 1.0 km to the west of your start, after a ride of 5.0 km.' } },

      { t: 'tell', ask: 'Your friend says: \u201cI walked 10 meters, so I must be 10 meters away.\u201d What would you tell your friend?', model: 'Walking 10 meters only tells how long the path was. That is the distance. How far away you are depends on where you end up, and that is the displacement. If you turn around on the way, part of it cancels. You can walk 10 meters and be right back at your start.', points: ['The distance is the length of the path.', 'The displacement compares the end with the start.', 'The way back adds to the distance, but it takes away from the displacement.'] }
    ]
  });
})();
