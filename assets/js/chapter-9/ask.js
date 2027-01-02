/* Raise your hand, Chapter 9: Balance and Torque. The form is explained in unit-2/ask.js. live(p, 1000) is the picture for somebody who does not want moving pictures.
   draw is called at the moment when a step begins. So it can also tell a moving drawing of an earlier step what to do next. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, ease = u => u * u * (3 - 2 * u), { sin, cos, tan, PI, min, max } = Math, TAU = 2 * PI, RAD = PI / 180, still = t => t === 1e3; L.raises = L.raises || {};
  const part = (q, a, b) => max(0, min(1, (q - a) / (b - a))), cross = (p, x, y, r) => p.c('r').l(x - r, y - r, x + r, y + r, 1.6).l(x + r, y - r, x - r, y + r, 1.6).c('k'), disc = (p, x, y, r) => p.dot(x, y, r / 1.68);

  /* ---------- 1: which point for the torques ---------- */
  /* a board on two posts, 140 px = 1 m. The pivot wanders along the board, until the third step stops it at the left end: put = when that was */
  const LX = 66, RX = 486, BX = 206, BY = 122; let seen = 0, put = null;
  const wander = t => LX + (RX - LX) * (.5 - .5 * cos(t * .95 + .9));
  const anyPoint = [
    { say: 'Any point you like. This light board is at rest, so the torques cancel around every point.', at: [0, .6], first: 1, draw: p => { seen = 0; put = null; p.r4(LX - 16, BY - 6, RX - LX + 32, 12, 1.2).l(LX, BY + 7, LX, 168, 1.5).l(RX, BY + 7, RX, 168, 1.5).ground(20, 560, 170).c('o').r4(BX - 40, 66, 80, 49, 1.3).c('k').t('300 N', BX, 92, { s: 31, a: 'center' }); }, live: (p, t) => { seen = t; const k = put == null ? 0 : ease(part(t, put, put + .7)), x = put == null ? wander(t) : wander(put) + (LX - wander(put)) * k; p.c('r').o(x, BY, 13, 1.5); disc(p, x, BY, 5.5); p.c('k'); } },
    { say: 'But here are two forces that I do not know, one at each end.', at: [.2, .97], draw: p => p.c('b').a(LX, 108, LX, 56, { w: 1.7, h: 15 }).a(RX, 108, RX, 56, { w: 1.7, h: 15 }).t('F_A = ?', LX + 2, 32, { s: 36, a: 'center' }).t('F_B = ?', RX, 32, { s: 36, a: 'center' }) },
    { say: 'So I put my pivot right at one of them. A force that acts at the pivot has no lever arm, and it drops out.', at: [.72, .97], draw: p => { put = seen; cross(p, LX, 78, 17); p.c('r').t('"pivot"', LX + 20, 148, { s: 30 }).c('k'); } },
    { say: 'Now only one unknown is left, and one line is enough to find it.', at: [.1, .97], draw: p => p.c('k').a(LX, 200, BX, 200, { both: 1, h: 10 }).t('1.00 m', BX + 12, 200, { s: 30 }).a(LX, 233, RX, 233, { both: 1, h: 10 }).t('3.00 m', RX + 12, 233, { s: 30 }).t('300 N * 1.00 m = {b:F_B} * 3.00 m', 28, 284, { s: 38 }).c('b').t('F_B = 100 N', 28, 334, { s: 40 }) }
  ];
  /* a door from above. Its hinge is at 52, HY. a: how far it is open. First a push at the handle, then one at the hinge, and from the second step on only at the hinge */
  let fixed = false;
  const HY = 204, door = (p, a) => p.at(52, HY, z => z.c('o').r4(10, -6, 222, 12, 1.3).o(216, -14, 5).o(216, 14, 5).c('k'), -a);
  const hinge = [
    { say: 'Push a door at its handle, and it turns. Push it right at the hinge, and it does not, however hard you push.', at: [0, .3], first: 1, draw: p => { fixed = false; p.c('k').r4(12, HY - 64, 22, 128, 1.2).shade(12, HY - 64, 22, 128, 10).l(34, HY, 42, HY, 2.4).o(52, HY, 10, 1.3); disc(p, 52, HY, 4.5); p.t('"door, from above"', 20, 32, { s: 32 }); }, live: (p, t) => { const q = still(t) ? 3.6 : fixed ? 3.1 + t : t % 9.5, a = 33 * RAD * (ease(part(q, 1.1, 2.1)) - ease(part(q, 2.3, 3))); door(p, a); if (q < 2.2) p.at(52, HY, z => z.c('g').a(196, 78, 196, 14, { w: 1.9, h: 16 }).c('k'), -a); if (q > 3) { const n = 14 * sin((q - 3) * 6.4); p.c('r').a(52, HY + 90 + n, 52, HY + 19, { w: 2, h: 17 }).c('k'); } } },
    { say: 'A force at the hinge has no lever arm. And that is a trick that you can use.', at: [0, .5], draw: p => { fixed = true; p.c('r').t('"no lever arm"', 76, 272, { s: 34 }); } },
    { say: 'If a thing is at rest, you may imagine the hinge anywhere. Put it right at a force that you do not know.', at: [0, .97], draw: p => p.c('s').l(306, 20, 306, 292, .8).c('k').r4(330, 164, 240, 12, 1.2).l(346, 177, 346, 236, 1.5).l(554, 177, 554, 236, 1.5).ground(322, 584, 238).c('b').a(346, 156, 346, 96, { w: 1.7, h: 15 }).a(554, 156, 554, 96, { w: 1.7, h: 15 }).t('?', 346, 66, { s: 48, a: 'center' }).t('?', 554, 66, { s: 48, a: 'center' }).c('r').o(346, 170, 13, 1.5).dot(346, 170, 3.4).t('"hinge"', 370, 208, { s: 34 }) },
    { say: 'Then this force turns nothing, so you can leave it out of your torques. The others are enough.', at: [.1, .97], draw: p => { cross(p, 346, 104, 20); p.c('g').t('"one unknown force less"', 300, 328, { s: 40, a: 'center' }); } }
  ];

  /* ---------- 2: the long wrench ---------- */
  const hex = (p, x, y, r, a) => p.pl([0, 1, 2, 3, 4, 5].map(i => [x + r * cos(a + i * PI / 3), y + r * sin(a + i * PI / 3)]), true, 1.3);
  /* 1,450 px = 1 m */
  let now = 0, out = null; const NX = 78, NY = 142, wrench = [
    { say: 'What turns the nut is the torque. That is your push, times its lever arm.', at: [0, .97], draw: p => { hex(p, NX, NY, 20, .2); p.cv([[NX + 16, NY - 36], [NX - 12, NY - 38], [NX - 36, NY - 18], [NX - 38, NY + 16], [NX - 14, NY + 38], [NX + 18, NY + 36], [NX + 46, NY + 13]], false, 1.4).cv([[NX + 16, NY - 36], [NX + 46, NY - 13]], false, 1.4).pl([[NX + 46, NY - 13], [548, NY - 13], [548, NY + 13], [NX + 46, NY + 13]], false, 1.4).c('k').t('"torque" = "lever arm" * {g:"push"}', 24, 34, { s: 38 }); } },
    { say: 'Push with 100 newtons, close to the nut. That gives a torque of only 10 newton meters.', at: [.5, .97], first: 1, draw: p => { now = 0; out = null; p.t('0.100 m * 100 N = 10.0 N#.m', 24, 268, { s: 38 }); }, live: (p, t) => { now = t; const q = still(t) ? 2 : out == null ? 0 : (t - out) % 7.4, r = .1 + .2 * (ease(part(q, .3, 1.3)) - ease(part(q, 4.8, 5.6))), x = NX + 1450 * r, near = r < .1005, far = r > .2995; p.c('g').a(x, 62, x, NY - 18, { w: 1.9, h: 16 }).t('100 N', x - 14, 84, { s: 32, a: 'right' }).c('b').a(NX, 198, x, 198, { both: 1, h: 12 }); if (near || far) p.t(near ? '0.100 m' : '0.300 m', (NX + x) / 2, 222, { s: 32, a: 'center' }); p.c('k'); } },
    { say: 'Now push just as hard, but 3 times as far out. The torque is 3 times as big.', at: [.45, .97], draw: p => { out = now; p.t('0.300 m * 100 N = 30.0 N#.m', 24, 322, { s: 38 }); } },
    { say: 'A long wrench lets you push far out. There is no other magic in it.', at: [0, .5], draw: p => p.c('r').cv([[300, 347], [366, 342], [434, 348]], false, 1.6).c('k') }
  ];
  /* one turn of the nut: the hand at the long wrench goes around a circle that is twice as big. Both hands have the same angle, spin */
  let spin = 0; const OX = 148, OY = 158, turn = [
    { say: 'Watch your hand. For one turn of the nut, it goes around in a full circle.', at: [0, .8], first: 1, draw: p => { p.c('s').arc(OX, OY, 62, 0, TAU, .8).c('k'); }, live: (p, t) => { const a = spin = still(t) ? 4.2 : TAU * min(1, (t % 4.6) / 3.5) - .001, w = a - PI / 2; hex(p, OX, OY, 15, w); p.c('k').l(OX + 14 * cos(w), OY + 14 * sin(w), OX + 62 * cos(w), OY + 62 * sin(w), 2.4).c('b'); if (a > .05) p.arc(OX, OY, 62, -PI / 2, w, 1.8); disc(p, OX + 62 * cos(w), OY + 62 * sin(w), 9); p.c('k'); } },
    { say: 'With a wrench that is twice as long, this circle is twice as long, too.', at: [0, .8], first: 1, draw: p => { p.c('s').arc(OX, OY, 124, 0, TAU, .8).c('b').t('"short"', 424, 48, { s: 34, a: 'center' }).c('r').t('"long"', 536, 48, { s: 34, a: 'center' }).c('k').t('"path"', 306, 108, { s: 34 }).t('d', 424, 108, { s: 38, a: 'center' }).t('2d', 536, 108, { s: 38, a: 'center' }); }, live: p => { const w = spin - PI / 2; p.c('k').l(OX + 74 * cos(w), OY + 74 * sin(w), OX + 124 * cos(w), OY + 124 * sin(w), 2.4).c('r'); if (spin > .05) p.arc(OX, OY, 124, -PI / 2, w, 1.8); disc(p, OX + 124 * cos(w), OY + 124 * sin(w), 9); p.c('k'); } },
    { say: 'So your hand goes twice as far, and for the same work it needs only half the push.', at: [.35, .97], draw: p => p.t('"push"', 306, 168, { s: 34 }).t('F', 424, 168, { s: 38, a: 'center' }).t('[F|2]', 536, 168, { s: 36, a: 'center' }).t('"work"', 306, 234, { s: 34 }).t('Fd', 424, 234, { s: 38, a: 'center' }).t('Fd', 536, 234, { s: 38, a: 'center' }) },
    { say: 'A long wrench does not give you anything for free. You push less, and you pay with distance.', at: [.52, .97], draw: p => p.c('g').t('"less push, longer path"', 300, 326, { s: 40, a: 'center' }) }
  ];

  /* ---------- 3: when a thing tips over ---------- */
  /* a box of 74 x 118 on a board whose lower end is at E, GY. th: the tilt, f: how far the box has turned over its lower corner. The line from the center of gravity goes straight down */
  const BW = 74, BH = 118, GY = 256, mark = (p, x, y, r) => p.c('r').o(x, y, r, 1.2).l(x - r, y, x + r, y, .9).l(x, y - r, x, y + r, .9).c('k');
  const slope = (p, E, th, f) => { const y = GY - 200 * sin(th), x = E - 200 * cos(th); p.c('s').l(x + 8, y + 8, x + 8, GY, 1.2).at(E, GY, z => { z.c('k').l(-200, 0, 0, 0, 1.8).r4(-38, -11, 8, 10, 1).at(-40, 0, w => { w.c('o').r4(-BW, -BH, BW, BH, 1.4); mark(w, -BW / 2, -BH / 2, 11); }, f || 0); }, th); };
  const cgAt = (E, th, f) => { const a = th + (f || 0), cx = E - 40 * cos(th), cy = GY - 40 * sin(th); return [cx - BW / 2 * cos(a) + BH / 2 * sin(a), cy - BW / 2 * sin(a) - BH / 2 * cos(a)]; };
  const board = (E, th, x) => GY - max(0, E - x) * tan(th); /* how high the board is at x: there the line from the center of gravity ends */
  let low = 0; const EL = 236, ER = 490, steep = t => { const q = still(t) ? 3.4 : t % 7.4, th = RAD * (20 + 15 * ease(part(q, .3, 3.3))), u = part(q, 3.5, 4.5); return [th, 32 * RAD * u * u]; }; let high = [0, 0];
  const line = [
    { say: 'Everything has a center of gravity. You may act as if all of its weight pulled at this one point.', at: [0, .7], first: 1, draw: p => { p.c('k').l(14, GY + 2, 288, GY + 2); mark(p, 34, 294, 10); p.c('r').t('"center of gravity"', 54, 294, { s: 34 }); }, live: (p, t) => { low = RAD * (14 - 8 * cos(still(t) ? 2.2 : t * 1.1)); slope(p, EL, low); } },
    { say: 'Draw a line straight down from there. If it ends inside the base, the weight holds the box on the board.', at: [.42, .8], first: 1, draw: p => p.c('g').t('"inside: it stays"', 150, 34, { s: 36, a: 'center' }), live: p => { const [x, y] = cgAt(EL, low); p.c('g').w(1.3).dash(x, y + 12, x, board(EL, low, x), 11).w(1).c('k'); } },
    { say: 'Tilt it more, and the line ends outside of the base. Now the weight turns the box over.', at: [.1, .6], first: 1, draw: p => p.c('k').l(312, GY + 2, 588, GY + 2).c('r').t('"outside: it tips"', 450, 34, { s: 36, a: 'center' }), live: (p, t) => { high = steep(t); slope(p, ER, ...high); const [x, y] = cgAt(ER, ...high), out = tan(high[0]) > BW / BH || high[1] > 0; p.c(out ? 'r' : 'g').w(1.3).dash(x, y + 12, x, board(ER, high[0], x), 11).w(1).c('k'); } },
    { say: 'So a wide base helps, and a low center of gravity helps, too.', at: [0, .9], draw: p => p.t('"wide and low: hard to tip over"', 300, 336, { s: 36, a: 'center' }) }
  ];
  /* a box of 130 x 120 turns over its right edge at 330, 262. Its center of gravity moves along an arc, and the top of the arc is right above the edge */
  const KX = 330, KY = 262, KR = Math.hypot(65, 60), A0 = -Math.atan2(65, 60), onArc = a => [KX + KR * sin(A0 + a), KY - KR * cos(A0 + a)], back = q => 33 * ease(part(q, .1, 1.9)) * (1 - Math.pow(part(q, 2.3, 3.1), 2)); let when = 0, lift = 0, beyond = null, stay = 0; /* stay: how long the box stands on its edge before it tips over */
  const TOP = Math.atan2(65, 60) / RAD;
  const over = [
    { say: 'Tilt a box over its edge, and watch its center of gravity. At first, it goes up.', at: [.1, .97], first: 1, draw: p => { when = 0; lift = 3; beyond = null; p.ground(60, 556, 264).c('v'); for (let i = 0; i < 9; i++) p.add([0, 2.5, 5].map(k => onArc((i * 10 + k) * RAD)), 1); p.c('b').t('"up:"', 122, 62, { s: 38, a: 'center' }); }, live: (p, t) => { when = t; const q = beyond == null ? 0 : (t - beyond) % 11.4, v = part(q, 2.7 + stay, 3.6 + stay), a = RAD * (still(t) ? 33 : beyond == null ? back(max(0, t - lift) % 5.6) : q < 7.6 ? TOP * ease(part(q, .2, 2.5)) + (90 - TOP) * v * v : back(q - 7.9)); p.at(KX, KY, z => { z.c('o').r4(-130, -120, 130, 120, 1.4); }, a); mark(p, ...onArc(a), 12); } },
    { say: 'So you lift the box a little. Let go now, and it falls back to where it was.', at: [.4, .97], draw: p => { lift = when; p.c('b').t('"it falls back"', 122, 104, { s: 36, a: 'center' }); } },
    { say: 'At the highest point, the center of gravity is right above the edge. After that, it goes down.', at: [.1, .97], draw: p => { beyond = when; stay = 1.5; p.c('v').dash(KX, 258, KX, 72, 12).t('"highest"', KX, 48, { s: 34, a: 'center' }).c('r').t('"down:"', 502, 62, { s: 38, a: 'center' }); } },
    { say: 'And the weight always pulls down. So from there on, the box tips over by itself.', at: [.5, .97], draw: p => { beyond = when; stay = 0; p.c('r').t('"it tips over"', 502, 104, { s: 36, a: 'center' }).c('k').t('"highest: right above the edge"', 300, 322, { s: 38, a: 'center' }); } }
  ];

  L.raises['chapter-9'] = [
    { id: 'pivot', q: 'Which point do I choose for the torques?', ways: [anyPoint, hinge], check: { q: 'A shelf lies on two supports. You want the force at the right one. Which pivot is best?', a: [['The left support', 'Exactly. The force at the left one drops out, and only the one that you want remains.'], ['The right support', 'Then the force at the right one drops out. But that is the one that you want.'], ['The middle of the shelf', 'That works, too. But then both unknown forces stay in your line.']] } },
    { id: 'wrench', q: 'Why is a long wrench better?', ways: [wrench, turn], check: { q: 'Now you push at the middle of the wrench, not at its end. How hard do you have to push for the same torque?', a: [['Twice as hard', 'Exactly. Half of the lever arm needs twice the force.'], ['Half as hard', 'It is the other way around. A shorter lever arm needs more force.'], ['Just as hard', 'The nut needs the same torque. But your lever arm is only half as long now.']] } },
    { id: 'tip', q: 'When does a thing tip over?', ways: [line, over], check: { q: 'You push a book slowly over the edge of a table. When does it fall?', a: [['When more than half sticks out', 'Exactly. Then its center of gravity is past the edge.'], ['As soon as a part sticks out', 'A part may stick out. What counts is where the middle of the book is.'], ['When all of it sticks out', 'It falls much earlier, as soon as its middle is past the edge.']] } }
  ];
})();
