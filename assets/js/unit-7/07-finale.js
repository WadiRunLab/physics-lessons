/* The finale. How hot must the air in a balloon be? Molecules, the gas law, heat and a very wasteful engine, all in one flight. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u7, F = L.frac, VOL = 2200, RHO = 1.225, BODY = 340, MAN = 80, MAX = 120, DOT = 25; /* m^3, kg/m^3 at 15 \u00b0C, kg, kg, \u00b0C, kg for one dot */
  /* masses in kg. o: outside, c: inside, both in \u00b0C */
  const cold = o => VOL * RHO * 288 / U.kelvin(o), hot = (o, c) => cold(o) * U.kelvin(o) / U.kelvin(c), load = n => BODY + MAN * n, need = (n, o) => U.celsius(U.kelvin(o) / (1 - load(n) / cold(o)));

  L.sims.balloon = lab => {
    let air = null, c = 15, z = 0, v = 0, state = '', wait = 0, t = 0, flame = 0, busy = 3, told = ''; const out = () => +lab.v.o, n = () => +lab.v.n, lift = () => cold(out()) - hot(out(), c), spare = () => lift() - load(n());
    const reset = () => { c = out(); z = v = wait = 0; state = ''; told = ''; busy = 3; if (air) air.count(Math.round(cold(out()) / DOT)); };
    const say = (s, k) => { told = s; lab.note(s, k); };
    /* it stays on the ground: name the thought behind the number, if it is a common one */
    const stays = () => {
      const T = lab.v.T, m = Math.round(-spare()), near = q => Math.abs(T - q) < .7, two = n() === 2 && !(out() === 15 ? lab.memo.t.lift : lab.memo.t.cold); state = 'stay';
      if (T > MAX) return say('The burner stops at 120 \u00b0C, because the nylon cannot take more. ' + (two ? 'If you typed kelvin, subtract 273.' : 'The balloon is still ' + m + ' kg too heavy.'), 'no');
      const all = cold(out()), K = U.kelvin(out()), slip = !two ? '' : near(U.celsius(K / (1 - MAN * 2 / all))) ? ' You counted only the people. The balloon itself has a mass of 340 kg.' : near(U.celsius(K / (1 - BODY / all))) ? ' You forgot the two people.' : near(need(1, out())) ? ' You counted only one person.' : near(out() * all / (all - 500)) ? ' You used degrees Celsius. The gas law needs kelvin.' : m < 8 ? ' You are very close. Do not round down.' : '';
      say('The balloon stays on the ground. It is still ' + m + ' kg too heavy.' + slip, 'no');
    };
    const flies = () => {
      const o = out(), p = n(), T = lab.v.T, low = T <= need(p, o) + 2.05, M = lab.memo.t; say('It lifts off with ' + p + ' people at ' + L.fix(need(p, o), 1) + ' \u00b0C.', 'ok');
      if (p === 2 && o === 15) low ? lab.hit('lift') : !M.lift && say('It flies, but it would also fly with less heat. What is the lowest temperature?', 'no');
      if (p === 2 && o === -5) low ? lab.hit('cold') : !M.cold && say('It flies, but it would also fly with less heat. What is the lowest temperature?', 'no');
      if (o === 15 && p === 4) lab.hit('more'); if (o === 15 && p === 3 && !M.more) say('Three people fly. Is there room for one more?', 'ok'); if (o === 35 && p === 2) lab.hit('hot');
    };
    const place = (w, h) => { const sm = w < 600, gm = sm ? 20 : 26, top = sm ? 34 : 14, B = U.BALLOON, k = Math.min((h - gm - top) / (B.h + B.under), w * (w < 350 ? .43 : sm ? .455 : .4) / (2 * B.r)), cx = sm ? 7 + B.r * k : Math.max(B.r * k + 74, w * .27), px = sm ? cx + B.r * k + 9 : w * .53; return { sm, gm, k, cx, y: h - gm, px, pw: w - px - (sm ? 5 : 18), py: sm ? 8 : 16, ph: h - (sm ? 16 : 32), room: Math.max(0, h - gm - top - (B.h + B.under) * k) + (sm ? 8 : 6) }; };
    return {
      controls: [
        { k: 'T', name: 'Heat the air to', min: 0, max: 150, step: .1, jump: 1, def: 20, unit: '\u00b0C', dec: 1, typed: true },
        { k: 'n', type: 'pick', name: 'People', def: '2', options: [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] },
        { k: 'o', type: 'pick', name: 'Air outside', def: '15', options: [['-5', '\u22125 \u00b0C'], ['15', '15 \u00b0C'], ['35', '35 \u00b0C']] },
        { k: 'go', type: 'button', name: 'Light the burner', main: true, press() { reset(); if (lab.v.T <= out()) return say('That is not hotter than the air outside. Set a higher temperature.', 'no'); lab.note(''); state = 'burn'; } }],
      start() { air = new U.Flock(Math.round(cold(15) / DOT), 'flight'); reset(); },
      change(k) { if (k === 'go') return; reset(); lab.note(''); },
      meters: [{ name: 'Air inside', val: () => U.thou(hot(out(), c)) + '\u00a0kg' }, { name: 'It can carry', val: () => U.thou(lift()) + '\u00a0kg' }, { name: 'It has to carry', val: () => U.thou(load(n())) + '\u00a0kg' }],
      tasks: [
        { id: 'lift', ask: 'Two people are in the basket, and the air outside is at 15 \u00b0C. You know that only 2,195 kg of the 2,695 kg of air may stay inside. How hot must it be? Work it out, set it, and light the burner.', hint: 'Turn the rule around: *T*_{h} = 288 K \u00d7 2,695 / 2,195. Then subtract 273 to get degrees Celsius.', say: 'It lifts off at 80.6 \u00b0C. Now 500 kg of air have left the balloon, just as much as it has to carry.' },
        { id: 'cold', ask: 'Now all by yourself. On a winter morning it is \u22125 \u00b0C, and again two people want to fly. What is the lowest temperature this time?', hint: 'The picture shows how much cold air the balloon pushes aside now: 2,896 kg. Take away the 500 kg that it has to carry. And \u22125 \u00b0C is 268 K.', say: 'It lifts off at 51 \u00b0C already. Cold air is heavier, so it pushes the balloon up more.' },
        { id: 'more', ask: 'Back to 15 \u00b0C. The nylon of the balloon can take 120 \u00b0C at most. How many people can fly?', hint: 'Heat the air as far as you may. How much can the balloon carry then? It has a mass of 340 kg itself.', say: 'Four people can fly. For the fifth one the air would have to be 124 \u00b0C hot.' },
        { id: 'hot', ask: 'On a hot summer evening it is still 35 \u00b0C outside. How many people can fly now?', say: 'Only two. The warm air outside is lighter, so it pushes the balloon up less. Pilots like cool mornings.' }],
      height: w => w < 600 ? 370 : 390, where: place,
      describe: () => 'A hot-air balloon with ' + n() + ' people. The air inside is at ' + L.fix(c, 0) + ' degrees Celsius, and outside it is ' + L.fix(out(), 0) + '. It can carry ' + U.thou(lift()) + ' kilograms and has to carry ' + load(n()) + '. ' + (z > 0 ? 'It flies at a height of ' + L.fix(z, 0) + ' meters.' : 'It stands on the ground.'),
      tick(dt) {
        t += dt; busy -= dt; const goal = Math.min(MAX, lab.v.T), burn = (state === 'burn' || state === 'fly') && c < goal; flame += ((burn ? 1 : 0) - flame) * (1 - Math.exp(-dt / .12)); if (flame < .01) flame = 0;
        if (burn) { c = Math.min(goal, c + dt * Math.max(9, (goal - out()) / 4)); air.count(Math.round(hot(out(), c) / DOT)); }
        if (state === 'burn') { if (spare() >= -1) { state = 'fly'; wait = 0; } else if (c >= goal) stays(); }
        if (state === 'fly') { const q = dt * 10, m = Math.max(2.5, spare()), M = load(n()) + hot(out(), c) + cold(out()) / 2; for (let i = 0; i < 5; i++) { v += (m * L.k.g - .5 * RHO * .5 * 186 * v * v) / M * q / 5; z += v * q / 5; } const w = wait; wait += dt; if (w < 1.1 && wait >= 1.1) flies(); if (wait > 6.5) state = 'up'; }
        air.step(dt, 4.6 * Math.sqrt(U.kelvin(c) / 288)); return !L.calm() || busy > 0 || state === 'burn' || state === 'fly' || flame > 0 || air.out.length > 0;
      },
      draw(g, w, h) {
        const q = place(w, h), { sm, k, cx, px, pw, py, ph } = q, C = D.c, fly = state === 'fly' || state === 'up', up = Math.min(q.room, z * k), sway = L.calm() || !fly ? 0 : Math.sin(t * .8) * Math.min(1, z / 8) * 3, by = q.y - up + (L.calm() || !fly ? 0 : Math.sin(t * 1.1) * Math.min(1, z / 8) * 1.6), gy = q.y + Math.max(0, z * k - up), u = U.clamp((c + 5) / 110, 0, 1);
        U.valley(g, w, h, h * .7, Math.min(h * .12, z * .32));
        if (gy < h + 40) { g.fillStyle = D.fade(g, 0, gy - 2, 0, gy + 40, ['#2f4630', '#101a14']); g.fillRect(0, gy - 1, w, h - gy + 2); const r = L.rng(3); for (let i = 0; i < w / 5; i++) { const X = r() * w, H = 2 + r() * 5; D.line(g, X, gy, X + r() * 3 - 1.5, gy - H, 'rgba(78,112,72,.9)', 1); } D.person(g, sm ? cx + 3.6 * k : cx + 5.4 * k, gy + 2, 1.75 * k, { face: -1, c: '#d6dbee' }); }
        U.balloon(g, { x: cx + sway, y: by + 1, k, lit: Math.max(flame, .25 * u), flame, people: n(), t, inside: (X, Y) => { if (air) air.draw(g, X, Y, k, D.mixed('#8fc8ff', '#ffefb8', Math.round(u * 12) / 12)); } });
        const ty = by - (U.BALLOON.under + U.BALLOON.h * .6) * k; D.text(g, L.fix(c, 1) + ' \u00b0C', cx + sway, ty, { a: 'center', s: sm ? 24 : 32, b: 700, f: D.HEAD, c: '#fff', halo: 'rgba(40,8,16,.85)' }); D.text(g, 'outside ' + L.fix(out(), 0) + ' \u00b0C', sm ? 8 : 16, sm ? 14 : 24, { s: sm ? 13 : 15, b: 600, c: '#cfe2ff', halo: 'rgba(5,8,24,.8)' });
        /* the balance of masses */
        D.box(g, px, py, pw, ph, 8, 'rgba(5,7,18,.66)', 'rgba(200,210,255,.16)', 1); const all = cold(out()), inn = hot(out(), c), sum = inn + load(n()), over = Math.round(-spare()), hb = ph - (sm ? 116 : h < 320 ? 92 : 124), yb = py + ph - (sm ? 42 : 46), S = hb / 3640, bw = sm ? 30 : 54, x1 = px + (w < 350 ? 12 : sm ? 16 : 24), x2 = x1 + bw + (w < 350 ? 22 : sm ? 30 : 46), bar = (X, y1, y2, col) => D.box(g, X, y1, bw, Math.max(1, y2 - y1), 2, D.fade(g, X, 0, X + bw, 0, [D.shade(col, -.25), col, D.shade(col, -.35)]));
        D.text(g, fly ? 'height ' + U.thou(z) + ' m' : over <= 0 ? 'it floats' : over + ' kg too heavy', px + pw / 2, py + (sm ? 18 : 22), { a: 'center', s: sm ? 17 : 22, b: 700, f: D.HEAD, c: fly || over <= 0 ? C.mint : '#ffb0a0', max: pw - 10 }); if (state === 'up') D.text(g, 'the film stops here', px + pw / 2, py + (sm ? 36 : 43), { a: 'center', s: 13 });
        bar(x1, yb - all * S, yb, '#4f86d8'); const yh = yb - inn * S, yB = yh - BODY * S, yp = yB - MAN * n() * S; bar(x2, yh, yb, U.mix('#6f8fc8', '#ef8a3c', u)); bar(x2, yB, yh - 1, '#a7adc4'); bar(x2, yp, yB - 1, '#e6c08a'); D.line(g, x1 - 6, yb, x2 + bw + 6, yb, C.dim, 1.4); D.line(g, x1 + bw, yb - all * S, x2 + bw + 5, yb - all * S, '#cfe2ff', 1.5, [4, 4]);
        const foot = (X, a, b, col) => { D.text(g, a, X, yb + 14, { a: 'center', s: sm ? 14 : 16, b: 700, f: D.HEAD, c: '#fff' }); D.text(g, b, X, yb + (sm ? 30 : 33), { a: 'center', s: 13, c: col }); }; foot(x1 + bw / 2, U.thou(all) + (sm ? '' : ' kg'), sm ? 'up' : 'pushes up', '#a9cbff'); foot(x2 + bw / 2, U.thou(sum) + (sm ? '' : ' kg'), sm ? 'down' : 'pulls down', '#ffd0a8');
        D.text(g, 'cold air', x1 + bw / 2, yb - all * S - (sm ? 10 : 26), { a: 'center', s: 13, c: '#a9cbff' }); if (!sm) D.text(g, 'pushed aside', x1 + bw / 2, yb - all * S - 10, { a: 'center', s: 13, c: '#a9cbff' });
        const lx = x2 + bw + (sm ? 8 : 12), gap = sm ? 17 : 18, l1 = (yh + yb) / 2, l2 = Math.min((yB + yh) / 2, l1 - 30), l3 = Math.min((yp + yB) / 2, l2 - gap), one = (a, b, Y, col) => sm ? D.text(g, a, lx, Y, { s: 13, c: col, max: w - lx - 6 }) : D.text(g, a + '  ' + b + ' kg', lx, Y, { s: 14, c: col, max: w - lx - 22 }); one('people', MAN * n(), l3, '#f3d8b0'); one('balloon', BODY, l2, '#d6dbee'); one('air inside', U.thou(inn), l1 - (sm ? 8 : 0), '#ffc79a'); if (sm) D.text(g, U.thou(inn), lx, l1 + 9, { s: 14, b: 700, f: D.HEAD, c: '#ffc79a' });
      }
    };
  };

  /* one cubic meter of cold air and one of hot air at the same pressure */
  const boxes = host => {
    const A = new U.Gas(49, 29, 288, 'cold box'), B = new U.Gas(40, 29, 353.6, 'hot box');
    L.figure(host, { dark: true, height: w => w < 520 ? 210 : 230, label: 'Two boxes of one cubic meter each. The left one holds 1.225 kilograms of air at 15 degrees Celsius. The right one holds 0.998 kilograms at 80.6 degrees. It has fewer molecules, and they are faster.', cap: 'The pressure is the same in both boxes. The hot air does it with fewer molecules, because each of them hits harder.',
      draw(g, w, h) { const s = Math.min(w * .4, h - 74), y = 34, x1 = w * .27 - s / 2, x2 = w * .73 - s / 2; [[A, x1, '15 \u00b0C outside', '1.225 kg', '#8fc8ff', '#0d1a38'], [B, x2, '80.6 \u00b0C inside', '0.998 kg', '#ffcf8a', '#341c10']].forEach(([gas, x, a, b, c, d]) => { D.box(g, x, y, s, s, 4, d, 'rgba(210,220,255,.6)', 1.6); gas.draw(g, x, y, s, s, { r: 3, px: .055, c, tail: gas === A ? .3 : .42 }); D.text(g, a, x + s / 2, y - 15, { a: 'center', s: 14, b: 600, c, max: w / 2 - 8 }); D.text(g, '1 m\u00b3: ' + b, x + s / 2, y + s + 20, { a: 'center', s: 15, b: 600, c: '#fff', max: w / 2 - 6 }); }); } });
  };

  L.stop({
    id: 'finale', title: 'Get the balloon off the ground', why: 'A balloon with two people has a mass of 500 kg, and it flies with nothing but hot air. How hot must the air be?', min: 35, last: true,
    gist: 'Hot air at the same pressure has fewer molecules in every cubic meter, so it is lighter. That is enough to carry people, and you can work out how much.',
    blocks: [
      { t: 'text', title: 'Why hot air lifts', body: [
        '<p>A balloon pushes air aside, just as a boat pushes water aside. In unit 5 you saw what follows. The air around it pushes it up, with a force as large as the weight of the air that was pushed aside.</p><p>The balloon is open at the bottom, so the pressure inside is practically the same as outside. Now look at *PV* = *nRT*. The burner makes *T* larger, but *P* and *V* stay the same. So *n* must get smaller. A part of the air flows out at the bottom, and the air that stays is lighter:</p><div class="eq">*m*_{h} = *m*_{c} \u00d7 ' + F('*T*_{c}', '*T*_{h}') + ' <small>*m*_{c} is the mass of the cold air that fits into the balloon, *m*_{h} the mass of the hot air. Both temperatures are in kelvin.</small></div>', boxes] },

      { t: 'faded', title: 'First on paper', ask: 'A balloon holds 2,200 m^{3} of air. The air outside is at 15 \u00b0C, and every cubic meter of it has a mass of 1.225 kg. The balloon with its basket, burner and gas bottles has a mass of 340 kg. Two people of 80 kg each want to fly.', lines: [
        { line: 'Mass of the balloon and the two people:', ans: 500, unit: 'kg', traps: [[340, 'You forgot the people.'], [420, 'That is only one person. Two want to fly.'], [160, 'You forgot the balloon itself.']], hint: '340 kg, and 80 kg for each person.', steps: ['340 + 2 \u00d7 80 = 500 kg'] },
        { line: 'Mass of the cold air that fits into the balloon:', ans: 2695, unit: 'kg', traps: [[2200 / 1.225, 'You divided. Every cubic meter has a mass of 1.225 kg.']], hint: 'Volume times the mass of one cubic meter.', steps: ['2,200 \u00d7 1.225 = 2,695 kg'] },
        { line: 'Mass of hot air that may stay inside, so that the balloon floats:', ans: 2195, unit: 'kg', traps: [[3195, 'You added. The balloon has to lose air before it can carry anything.'], [2695, 'With that much air inside it could not carry anything, not even itself.'], [500, 'That is the air that has to leave. How much stays?']], hint: 'Hot air, balloon and people together may have as much mass as the cold air: 2,695 kg.', steps: ['2,695 \u2212 500 = 2,195 kg'], say: 'Right. So 500 kg of air have to leave, just as much as the balloon has to carry.' }] },

      { t: 'lab', sim: 'balloon', title: 'Light the burner', intro: 'The balloon is drawn to scale. Every dot stands for 25 kg of air. The film runs ten times as fast as real life. To keep it simple, all the air inside is equally hot, and no heat gets lost through the cloth. The last step of the calculation is yours.' },

      { t: 'faded', title: 'What does it cost?', ask: 'The burner warms the air from 15 \u00b0C to 80.6 \u00b0C. Some air flows out on the way, so take 2,400 kg, about the average. Each kilogram needs 1,005 J for each degree.', lines: [
        { line: 'Heat for the air, in megajoules (1 MJ is 1,000,000 J):', ans: 158.2, unit: 'MJ', traps: [[2400 * 1005 * 80.6 / 1e6, 'You used the final temperature. How many degrees warmer does the air get?'], [158227200, 'That is right in joules. Divide by 1,000,000.'], [2400 * 1005 * 353.6 / 1e6, 'You used the final temperature in kelvin. How many degrees warmer does the air get?']], hint: '*Q* = *mc*\u0394*T*, as in unit 6. The air gets 80.6 \u2212 15 = 65.6 degrees warmer.', steps: ['2,400 \u00d7 1,005 \u00d7 65.6 = 158,000,000 J', 'That is 158 MJ.'] },
        { line: 'Propane for this heat, if each kilogram gives 46 MJ:', ans: 3.44, unit: 'kg', traps: [[158.2 * 46, 'You multiplied. How many times do 46 MJ fit into 158 MJ?'], [46 / 158.2, 'You divided the wrong way around.']], hint: 'How many times do 46 MJ fit into the heat?', steps: ['158 / 46 = 3.4 kg'] },
        { line: 'Lifting 500 kg by 100 m takes 0.49 MJ of work. What percentage of the heat is that?', ans: .31, unit: '%', traps: [[.0031, 'That is the right share. Now write it in percent.'], [158.2 / .49, 'You divided the wrong way around. The work is only a small part of the heat.'], [31, 'Check the decimal point. One percent of 158 MJ is 1.58 MJ.']], hint: 'Divide the work by the heat, and multiply by 100.', steps: ['0.49 / 158 = 0.0031', 'That is 0.31%.'], say: 'Right. As an engine, a balloon is very wasteful. In flight it also loses heat through the cloth, so the pilot has to light the burner again and again. People love it for other reasons.' }] },

      { t: 'order', title: 'Put the story together', ask: 'Tap the sentences in an order in which each one builds on the one before.', miss: 'Not yet. Something else has to be known before this one.', say: 'That is this unit in six sentences.', items: [
        ['A gas is a huge number of molecules that fly around. You count them in moles.', 'stop\u00a02'],
        ['They hit the walls, and all these hits together make the pressure.', 'stop\u00a01'],
        ['Heat makes them faster on average, so they hit harder.', 'stop\u00a03'],
        ['Then they can push a piston out, and a part of the heat becomes work.', 'stop\u00a04'],
        ['To do this again and again, an engine must give the rest of the heat to a colder place.', 'stop\u00a05'],
        ['Run such a machine backward with a motor, and it carries heat from cold to warm.', 'stop\u00a06']] },

      { t: 'practice', title: 'Six questions from six stops', need: 6, make: L.mixed(['gas', 'moles', 'molecules', 'first', 'engine', 'fridge']) },

      { t: 'tell', ask: 'Why does a balloon rise when the air in it is heated? Explain it with molecules.', model: 'The burner makes the molecules in the balloon faster, so they hit harder. But the balloon is open at the bottom, so the pressure inside cannot get higher than outside. Instead, some of the molecules are pushed out. Fewer molecules stay inside, and the air in the balloon gets lighter. When the balloon with everything in it is lighter than the cold air it pushes aside, it rises.', points: ['In hotter air the molecules are faster and hit harder.', 'The balloon is open, so some molecules leave until the pressure is the same as outside.', 'What stays inside is lighter than the same volume of cold air.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
