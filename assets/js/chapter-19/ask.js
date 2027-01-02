/* Raise your hand, Chapter 19: Voltage and Capacitors. Three questions that students often have, each one with two answers and a small question at the end. The form is explained in unit-2/ask.js. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, part = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; L.raises = L.raises || {};
  let on = 0; /* which sentence is on, for a picture that does not move */
  /* a small sign: s > 0 is plus */
  const sign = (p, x, y, k, s, w) => { p.c(s > 0 ? 'r' : 'b').l(x - k, y, x + k, y, w || 1.3); if (s > 0) p.l(x, y - k, x, y + k, w || 1.3); return p.c('k'); };

  /* ---------- 1: voltage and energy ---------- */
  const lift = [
    { say: 'A battery is like an elevator for charge. The voltage tells me how high it goes.', at: [.02, .95], draw: p => p.l(38, 22, 38, 330, 1.2).l(118, 22, 118, 62, 1.2).l(118, 120, 118, 262, 1.2).l(38, 22, 118, 22, 1.2).l(14, 330, 322, 330, 1.5).l(118, 120, 322, 120, 1.5).c('b').a(306, 324, 306, 127, { both: 1, h: 13, w: 1.2 }).t('9.00 V', 322, 226, { s: 40 }).c('k') },
    { say: 'This one has 9 volts. So every coulomb that rides up gets 9 joules of energy.', at: [.45, .98], first: 1, draw: p => p.t('1.00 C  ->  9.00 J', 352, 42, { s: 32 }), live: (p, t) => {
      let c = 0; const ball = i => { const q = t - .6 - 2.7 * i, a = part(q, 0, .6), u = part(q, .7, 1.8), b = part(q, 1.9, 2.5), low = 160 + 50 * i, high = 260 - 50 * i; if (q > 0 && q < 2.7) c = q < 1.9 ? u : 1 - part(q, 2, 2.7); return [low + (78 - low) * a + (high - 78) * b, 309 - 210 * u]; }, B = [0, 1, 2].map(ball), y = 326 - 210 * c;
      p.l(78, 24, 78, y - 52, .6).c('o').r4(47, y - 52, 62, 52, 1.2).c('k'); B.forEach(([x, h]) => p.charge(x, h, 17, true)); } },
    { say: 'One coulomb gets 9 joules. Three coulombs get 27, but the height is still the same.', at: [.35, .7], draw: p => p.t('3.00 C  ->  27.0 J', 352, 94, { s: 32 }) },
    { say: 'So the voltage is the energy for each coulomb. The energy is what all of them get together.', at: [.05, .9], draw: p => p.c('b').t('V = ["energy" | q]', 482, 168, { s: 42, a: 'center' }).c('r').t('"energy" = q V', 476, 300, { s: 38, a: 'center' }).c('k') }
  ];
  const MELON = [96, 152, 208];
  const market = [
    { say: 'Think of the market. The price tag tells me what each kilogram costs.', at: [.2, .95], draw: p => p.c('b').pl([[18, 60], [42, 16], [170, 16], [170, 104], [42, 104]], true, 1.2).o(42, 60, 5).t('$3.00', 108, 40, { s: 36, a: 'center' }).t('"for 1 kg"', 107, 76, { s: 30, a: 'center' }).c('k').l(44, 262, 260, 262, 1.8).l(150, 262, 150, 268).r4(66, 268, 172, 62).r4(98, 279, 108, 40, .8).l(12, 334, 294, 334, 1.5) },
    { say: 'That is like the voltage. What I pay in the end is like the energy. It depends on how much I take.', at: [0, .8], first: 1, draw: p => p.c('b').t('"price for each kg"', 318, 40, { s: 32 }).t('= "voltage"', 318, 86, { s: 38 }).c('r').t('"what I pay"', 318, 150, { s: 32 }).t('= "energy"', 318, 196, { s: 38 }).c('k'), live: (p, t) => {
      const n = MELON.filter((x, i) => t > 1.7 + 1.7 * i).length; p.c('r').t('$' + 3 * n + '.00', 152, 299, { s: 34, a: 'center' }); MELON.forEach((x, i) => { const u = part(t, 1 + 1.7 * i, 1.7 + 1.7 * i), y = 142 + 92 * u; if (t < 1 + 1.7 * i) return; p.c('g').o(x, y, 26, 1.2).cv([[x - 2, y - 25], [x - 12, y], [x - 2, y + 25]], false, .7).cv([[x + 4, y - 25], [x + 13, y], [x + 4, y + 25]], false, .7).cv([[x, y - 26], [x + 3, y - 33], [x + 9, y - 34]]); }); p.c('k'); } },
    { say: 'Saffron costs a fortune for each kilogram. But I need only a pinch, so I pay very little.', at: [.02, .8], draw: p => { p.c('s').l(316, 228, 588, 228, .7).c('v'); [[-.75, 30], [0, 34], [.75, 30]].forEach(([a, h]) => p.at(336, 284, z => z.cv([[0, 0], [-8, -h * .5], [0, -h], [8, -h * .5], [0, 0]]), a)); p.c('o').l(335, 276, 329, 262, 1.2).l(337, 276, 343, 262, 1.2).c('k').t('"high price," 0.1 "g"', 364, 268, { s: 32 }); } },
    { say: 'A spark at a door knob is like that. Thousands of volts, but hardly any charge, so very little energy.', at: [0, .75], draw: p => p.c('o').w(1.3).pl([[342, 300], [326, 322], [342, 322], [328, 346]]).w(1).c('k').t('"high" V, "tiny" q', 364, 324, { s: 32 }) }
  ];

  /* ---------- 2: closer plates ---------- */
  const bat = (p, x, y1, y2, y) => p.l(x, y1, x, y - 5).l(x, y + 6, x, y2).cell(x, y); /* a battery between the heights y1 and y2, plus above */
  const near = [
    { say: 'All the plus charges on a plate push each other away. That makes it hard to add more.', at: [0, .58], draw: p => { p.l(66, 92, 216, 92, 2.2).l(66, 212, 216, 212, 2.2).l(216, 92, 254, 92).l(216, 212, 254, 212); bat(p, 254, 92, 212, 152); [82, 141, 200].forEach(x => sign(p, x, 108, 9, 1, 1.6)); p.c('o').a(98, 108, 125, 108, { both: 1, h: 8, w: 1.1 }).a(157, 108, 184, 108, { both: 1, h: 8, w: 1.1 }).c('k').t('Q', 141, 256, { s: 46, a: 'center' }); } },
    { say: 'But the minus charges across the gap pull on them, and that helps them to stay.', at: [.05, .9], draw: p => { [82, 141, 200].forEach(x => sign(p, x, 197, 9, -1, 1.6)); p.c('g'); [82, 141, 200].forEach(x => p.a(x, 122, x, 147, { h: 9, w: 1.1 }).a(x, 186, x, 161, { h: 9, w: 1.1 })); p.c('k').dim(40, 96, 40, 208, '').t('d', 18, 152, { s: 36, a: 'center' }); } },
    { say: 'The closer the plates are, the more they help each other. So the same battery brings more charge.', at: [0, .5], first: 1, draw: p => p.l(370, 212, 520, 212, 2.2).l(520, 212, 558, 212).dim(344, 156, 344, 208, '').t('[d | 2]', 318, 182, { s: 32, a: 'center' }), live: (p, t) => {
      const u = part(t, 1.2, 4.2), y = 92 + 60 * u; p.l(370, y, 520, y, 2.2).l(520, y, 558, y); bat(p, 558, y, 212, 184); [0, 1, 2, 3, 4, 5].forEach(i => { const a = i < 3 ? [386, 445, 504][i] : 558, k = i < 3 ? u : part(t, 1.6 + .5 * (i - 3), 3.2 + .5 * (i - 3)), x = a + (383 + 25 * i - a) * k; if (i > 2 && !k) return; sign(p, x, y + 16, 8, 1, 1.5); sign(p, x, 197, 8, -1, 1.5); }); } },
    { say: 'At half the distance, it is twice as much.', at: [.1, .95], draw: p => p.t('2Q', 445, 256, { s: 46, a: 'center' }).c('g').t('"half the distance"  ->  "twice the charge"', 300, 322, { s: 31, a: 'center' }).c('k') }
  ];
  /* two plates, the hill of the voltage below them: x: the minus plate, g: the gap, h: how high, n: how many charges on each plate */
  const hill = (p, x, g, h, n) => { p.c('k').l(x, 40, x, 130, 2).l(x + g, 40, x + g, 130, 2).c('o').pl([[x, 286], [x + g, 286 - h], [x + g, 286]], true, 1.5); for (let i = 0; i < n; i++) { const k = Math.min(1, n - i) * (5.6 - Math.max(0, n - 3) * .3), y = 85 + (i - (n - 1) / 2) * (27 - Math.max(0, n - 3) * 4); if (k > 1) { sign(p, x + 12, y, k, -1); sign(p, x + g - 12, y, k, 1); } } p.c('k'); };
  const wires = (p, x, g) => p.pl([[x, 40], [x, 20], [x + g / 2 - 5, 20]]).pl([[x + g / 2 + 5, 20], [x + g, 20], [x + g, 40]]).l(x + g / 2 - 5, 13, x + g / 2 - 5, 27, 1.7).l(x + g / 2 + 5, 6, x + g / 2 + 5, 34);
  const hills = [
    { say: 'Between the plates, the voltage is like a hill. The more charge, the steeper it is.', at: [0, .9], draw: p => { wires(p, 46, 112); hill(p, 46, 112, 112, 3); p.c('b').t('10.0 V', 102, 322, { s: 38, a: 'center' }).c('k'); } },
    { say: 'Now I take the battery away and bring the plates to half the distance. The slope stays the same, so the hill is only half as high.', at: [.7, 1], first: 1, draw: p => p.c('b').t('5.00 V', 290, 322, { s: 38, a: 'center' }).c('k'), live: (p, t) => { const g = 112 - 56 * part(t, 1.6, 5); hill(p, 262, g, g, 3); } },
    { say: 'I connect the battery again. It wants the full height back, so it brings more charge, until the hill is twice as steep.', at: [0, .3], first: 1, draw: p => wires(p, 480, 56), live: (p, t) => { const u = part(t, 2, 6); hill(p, 480, 56, 56 + 56 * u, 3 + 3 * u); } },
    { say: 'Twice as steep means twice the charge.', at: [.1, .95], draw: p => p.c('b').t('10.0 V', 508, 322, { s: 38, a: 'center' }).c('r').t('Q', 102, 152, { s: 36, a: 'center' }).t('Q', 290, 152, { s: 36, a: 'center' }).t('2Q', 508, 152, { s: 36, a: 'center' }).c('k') }
  ];

  /* ---------- 3: side by side and in a row ---------- */
  const merge = [
    { say: 'Two capacitors side by side are like one with bigger plates. So they hold more.', at: [.1, .95], first: 1, draw: p => { on = 1; p.l(60, 30, 236, 30).l(60, 196, 236, 196).t('"bigger plates"', 148, 236, { s: 32, a: 'center' }).c('b').t('C = C_1 + C_2', 148, 306, { s: 38, a: 'center' }).c('k'); }, live: (p, t) => { const k = t > 999 ? (on === 1 ? 0 : 9) : t % 34, u = part(k, 1.9, 3.7) - part(k, 29, 31); [[40, 26], [172, -24]].forEach(([x, d]) => { x += d * u; p.l(x + 42, 30, x + 42, 93).l(x, 94, x + 84, 94, 2.1).l(x, 132, x + 84, 132, 2.1).l(x + 42, 133, x + 42, 196); }); } },
    { say: 'In a row, the two plates in the middle are joined only to each other. I can push them together and forget them.', at: [0, .25], first: 1, draw: p => { on = 2; p.l(452, 14, 452, 54); }, live: (p, t) => { const k = t > 999 ? (on === 2 ? 0 : 9) : t % 30, u = part(k, 4, 6.2) - part(k, 25, 27), y = 130 - 38 * u; p.l(410, 54, 494, 54, 2.1).c('s').l(410, 92, 494, 92, 2.1 - 1.3 * u).l(410, y, 494, y, 2.1 - 1.3 * u).c('k').l(452, 92, 452, y).l(410, y + 38, 494, y + 38, 2.1).l(452, y + 39, 452, 206); } },
    { say: 'What is left is one capacitor with a wider gap. And that holds less.', at: [.25, .95], draw: p => { on = 3; p.t('"wider gap"', 452, 236, { s: 32, a: 'center' }).c('b').t('[1 | C] = [1 | C_1] + [1 | C_2]', 452, 306, { s: 38, a: 'center' }).c('k'); } },
    { say: 'A resistor tells me how much it blocks, a capacitor how much it holds. That is why the rules trade places.', at: [0, .6], draw: p => p.zig(282, 52, 366, 52, 4, 10).c('r').t('"blocks"', 324, 86, { s: 32, a: 'center' }).c('k').l(284, 144, 318, 144).l(318, 128, 318, 160, 1.8).l(330, 128, 330, 160, 1.8).l(330, 144, 364, 144).c('g').t('"holds"', 324, 184, { s: 32, a: 'center' }).c('k') }
  ];
  /* a battery at x and capacitors [x, y] beside it, each with its volts. The upper wire is at 34, the lower one at 212 */
  const loop = (p, x, list, to, volts) => { p.pl([[x, 118], [x, 34], [to, 34]]).pl([[x, 129], [x, 212], [to, 212]]).cell(x, 123); list.forEach(([u, y, y1, y2]) => p.l(u, y1, u, y - 9).l(u - 28, y - 8, u + 28, y - 8, 2).l(u - 28, y + 8, u + 28, y + 8, 2).l(u, y + 9, u, y2)); const [u] = list[list.length - 1]; p.c('b'); list.filter(q => q[0] === u).forEach(([v, y]) => p.t(volts, v + 35, y, { s: 34 })); p.c('k'); };
  const count = [
    { say: 'One capacitor of 2 microfarads on 6 volts holds 12 microcoulombs.', at: [0, .95], draw: p => { loop(p, 30, [[92, 123, 34, 212]], 92, '6 V'); p.c('r').t('12.0 #mC', 86, 254, { s: 38, a: 'center' }).c('k'); } },
    { say: 'Side by side, each one gets the full 6 volts. So together they hold 24.', at: [0, .95], draw: p => { loop(p, 206, [[264, 123, 34, 212], [334, 123, 34, 212]], 334, '6 V'); p.c('r').t('24.0 #mC', 290, 254, { s: 38, a: 'center' }).c('k'); } },
    { say: 'In a row, each one gets only 3 volts. So each one holds 6, and the battery has moved only 6.', at: [0, .95], draw: p => { loop(p, 454, [[514, 82, 34, 123], [514, 164, 123, 212]], 514, '3 V'); p.c('r').t('6.00 #mC', 508, 254, { s: 38, a: 'center' }).c('k'); } },
    { say: 'Resistors in a row take less current, and we call that more resistance. Capacitors take less charge, so they have less capacitance.', at: [.55, .98], draw: p => { p.c('b'); [[86, '2.00 #mF'], [290, '4.00 #mF'], [508, '1.00 #mF']].forEach(([x, c]) => p.t(c, x, 318, { s: 38, a: 'center' })); p.c('k'); } }
  ];

  L.raises['chapter-19'] = [
    { id: 'volts', q: 'What is the difference between voltage and energy?', ways: [lift, market], check: { q: 'A battery of 6.00 V moves 0.500 C. How much energy does it give off?', a: [['3.00 J', 'Exactly. Every coulomb gets 6 joules, and this is only half a coulomb.'], ['12.0 J', 'You divided 6 by 0.5. But half a coulomb gets only half of the 6 joules.'], ['6.00 J', 'That is what a full coulomb gets. This is only half of one.']] } },
    { id: 'closer', q: 'Why does a capacitor hold more when the plates are closer?', ways: [near, hills], check: { q: 'The battery stays connected. You pull the plates to twice the distance. What happens to the charge?', a: [['Half of it is left', 'Exactly. Farther apart, the plates help each other less. So half of the charge goes back.'], ['It doubles', 'That happens at half the distance. Here the plates are farther apart.'], ['It stays the same', 'That is true without a battery. But this one is connected, and charge flows back into it.']] } },
    { id: 'row', q: 'Why do capacitors add up the other way around?', ways: [merge, count], check: { q: 'Two capacitors of 4.00 \u00b5F each are in a row. How big is their capacitance together?', a: [['2.00 \u00b5F', 'Exactly. It is like one capacitor with twice the gap.'], ['8.00 \u00b5F', 'That is right for side by side. In a row, they share the voltage.'], ['4.00 \u00b5F', 'In a row, they hold less than one of them alone.']] } }
  ];
})();
