/* Stop 4. Sound: a race over 100 m, and a real tone whose air can be seen in slow motion. OpenStax 17.1 and 17.2 */
(function () {
  'use strict';
  const L = window.L, D = L.draw, U = L.u8, F = L.frac, TAU = D.TAU, V = U.V, big = x => L.fix(x, 0).replace(/(\d)(?=(\d{3})+$)/g, '$1,'), meters = x => x < .0995 ? L.num(x * 100) + '\u00a0cm' : x < 1 ? L.fix(x * 100, 0) + '\u00a0cm' : L.num(x) + '\u00a0m';
  /* speed of sound in m/s. For air: 331 times the root of T/273, with T in kelvins */
  const air = c => 331 * Math.sqrt((c + 273) / 273), dots = (n, key) => { const r = L.rng(L.hash(key)); return Array.from({ length: n }, () => [r(), r()]); };

  /* ---------- the race ----------
     100 m, ten times slower than real life. The waves are drawn much longer than they are, otherwise nobody could see them. */
  const LANES = { high: { n: 'high note', v: V, lam: .34 }, loud: { n: 'loud note', v: V, amp: 2.6 }, warm: { n: 'hot air, 60 \u00b0C', v: air(60) }, water: { n: 'water', v: 1480 }, steel: { n: 'steel', v: 5960 }, space: { n: 'empty space', v: 0 } }, BOTTOM = { n: 'low, soft note in air, 20 \u00b0C', v: V };
  L.sims.race = lab => {
    const v = lab.v, need = q => q.v ? 100 / q.v : Infinity, SPOTS = [dots(520, 'air1'), dots(520, 'air2')]; let t = 0, run = false, over = false;
    const finish = () => {
      const a = need(BOTTOM), b = need(LANES[v.what]), T = q => L.fix(q, 3) + ' s'; over = true; if (v.what === 'high') lab.hit('high'); if (v.what === 'loud') lab.hit('loud'); if (v.what === 'warm') lab.hit('warm'); if (b < .1) { lab.memo.fast = v.what; lab.hit('beat'); } if (v.what === 'space') lab.hit('space');
      lab.note(b === Infinity ? 'Nothing arrives.' : Math.abs(a - b) < .001 ? 'A tie: both need ' + T(a) + '.' : 'The upper one wins by ' + T(a - b) + '.', 'ok');
    };
    return {
      controls: [{ k: 'what', type: 'pick', name: 'In the upper lane', def: 'high', options: [['high', 'High note'], ['loud', 'Loud note'], ['warm', 'Hot air'], ['water', 'Water'], ['steel', 'Steel'], ['space', 'Empty space']] }, { k: 'go', type: 'button', name: 'Start', main: true, press: () => { t = 0; run = true; over = false; lab.note(''); } }],
      change() { run = over = false; t = 0; lab.note(''); },
      meters: [{ name: 'Upper lane', val: () => { const b = need(LANES[v.what]); return b === Infinity ? (over ? 'never' : L.fix(t, 3) + '\u00a0s') : L.fix(Math.min(t, b), 3) + '\u00a0s'; } }, { name: 'Lower lane', val: () => L.fix(Math.min(t, need(BOTTOM)), 3) + '\u00a0s' }],
      tasks: [
        { id: 'high', ask: 'A high note runs against a low one. Which one is faster?', say: 'Neither. Both need 0.29 s for 100 m. High or low makes no difference.' },
        { id: 'loud', ask: 'Then let it try to win by shouting. Send a loud note.', say: 'A tie again. A loud sound carries more energy, but it does not run faster.' },
        { id: 'warm', ask: 'Find a kind of air in which sound wins.', hint: 'What makes the pieces of air move faster? You met it in unit 7.', say: 'In hot air it wins, by about 0.02 s. The pieces of air move faster there and pass the push on sooner.' },
        { id: 'beat', ask: 'Now win by a wide margin: less than 0.10 s for 100 m.', hint: 'Sound does not need air. It also runs through liquids and solids.', say: () => (lab.memo.fast === 'steel' ? 'Steel needs only 0.017 s, water 0.068 s.' : 'Water needs only 0.068 s, steel even 0.017 s.') + ' Both are much harder to squeeze than air, so each piece passes the push on almost at once.' },
        { id: 'space', ask: 'Send a sound through empty space. How long does it take?', say: 'It never arrives. Where there is nothing, nothing can shake. In space nobody hears an explosion.' }],
      height: w => w < 600 ? 290 : 310,
      describe: () => 'Two lanes of 100 meters, each with a loudspeaker on the left and a microphone on the right. Upper lane: ' + LANES[v.what].n + '. Lower lane: low, soft note in air. ' + (over ? 'The race is over.' : run ? 'The sounds are on their way.' : 'The race has not begun.'),
      tick(dt) { if (!run) return false; t += dt / 10; const b = need(LANES[v.what]); if (!over && t > Math.max(need(BOTTOM), b === Infinity ? .36 : b) + .012) finish(); if (t > need(BOTTOM) + .13) run = false; return run; },
      draw(g, w, h) {
        const sm = w < 600, x0 = sm ? 50 : 84, x1 = w - (sm ? 40 : 66), len = x1 - x0, H = Math.min(74, h * .24), floor = h - 24; D.glow(g, w / 2, h * .5, w * .55, [70, 96, 170], .14);
        for (let m = 0; m <= 100; m += sm ? 50 : 25) { const x = x0 + len * m / 100; D.line(g, x, h * .1, x, floor - 6, 'rgba(150,165,215,.16)', 1, [2, 5]); D.text(g, m + ' m', x, floor + 6, { s: 12.5, a: 'center', c: D.c.soft }); }
        [[LANES[v.what], h * .29], [BOTTOM, h * .7]].forEach(([q, y], i) => {
          const base = sm ? 46 : 58, lam = base * (q.lam || 1), a = 9 * (q.amp || 1), front = q.v ? q.v * t / 100 * len : 0, pack = base * 2.5, k = TAU / lam, kind = i ? 'air' : v.what, arrived = q.v && t >= need(q), env = u => u > 0 && u < pack ? Math.pow(Math.sin(Math.PI * u / pack), .7) : 0, wave = x => env(front - x) * Math.sin(k * (front - x));
          D.box(g, x0, y - H / 2, len, H, 3, kind === 'water' ? D.fade(g, 0, y - H / 2, 0, y + H / 2, ['#1c6aa3', '#0d3d6b', '#072444']) : kind === 'steel' ? D.fade(g, 0, y - H / 2, 0, y + H / 2, ['#6c7288', '#c9cede', '#8b91a8', '#474c61']) : kind === 'space' ? '#000' : kind === 'warm' ? 'rgba(120,48,24,.3)' : 'rgba(60,90,160,.16)', 'rgba(190,205,240,.45)', 1.2); g.save(); g.beginPath(); g.rect(x0, y - H / 2, len, H); g.clip();
          if (kind === 'space') { const r = L.rng(L.hash('voyage')); for (let j = 0; j < 46; j++) D.dot(g, x0 + r() * len, y + (r() - .5) * H, .5 + r() * .9, 'rgba(255,255,255,' + (.3 + .6 * r()) + ')'); }
          else { const A = Math.min(.1 * lam, 5) * (q.amp ? 1.25 : .8), c = kind === 'warm' ? 'rgba(255,190,150,.85)' : kind === 'steel' ? 'rgba(20,24,40,.7)' : 'rgba(205,226,255,.75)'; g.fillStyle = c; if (kind === 'steel') for (let ix = 0; ix * 9 < len; ix++) for (let iy = 0; iy < 7; iy++) { const x = ix * 9 + 4; g.fillRect(x0 + x + A * wave(x), y - H / 2 + (iy + .5) * H / 7 - 1, 2, 2); } else SPOTS[i].slice(0, kind === 'water' ? 520 : sm ? 200 : 330).forEach(([a1, b1]) => { const x = a1 * len; g.fillRect(x0 + x + A * wave(x), y - H / 2 + b1 * H, 2, 2); }); }
          if (q.v && run && front > 0) { const p = []; for (let x = Math.max(0, front - pack); x <= Math.min(len, front); x += 1.5) p.push([x0 + x, y - a * wave(x)]); if (p.length > 1) { g.lineJoin = 'round'; D.path(g, p, 'rgba(0,0,0,.55)', 6); D.path(g, p, i ? '#6fdcff' : D.c.gold, 2.8); } } g.restore();
          U.speaker(g, x0 - 3, y, H * .5, run && t < .06 ? 3.4 * Math.sin(t / .06 * TAU * (q.lam ? 7 : 2.5)) : 0); U.mic(g, x1 + (sm ? 19 : 26), y - 6, sm ? 10 : 12, arrived ? Math.max(.25, 1 - (t - need(q)) * 8) : 0); D.text(g, q.n, x0 + 2, y - H / 2 - 11, { s: sm ? 13 : 14, b: 600, c: i ? '#9fe6ff' : '#ffdc98' }); if (arrived || (over && !q.v)) D.text(g, q.v ? L.fix(need(q), 3) + ' s' : 'nothing', x1, y - H / 2 - 11, { s: sm ? 13 : 14, b: 700, a: 'right', c: '#fff' });
        });
      }
    };
  };

  /* ---------- a real tone, and its air ----------
     The picture is W meters wide. A sound needs 3.8 s to cross it, that gives the slow motion. The camera zooms only when a wave gets too long or too short for the picture. In between, a higher note has visibly shorter waves.
     The dots are bits of air. In truth they move far less than one thousandth of a millimeter. */
  const MEDIA = { air: ['Air', V], helium: ['Helium', 965], water: ['Water', 1480], steel: ['Steel', 5960] }, WIN = [.04, .1, .4, 1, 4, 16, 40, 100, 400], CROSS = 3.8;
  const oval = (g, x, y, a, b, c, q) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, q || 0, 0, TAU); g.fill(); };
  /* something to compare with, for each width of the picture: its length in m, and how to draw it from x to x + l above the line y */
  const THINGS = [
    [.04, .005, 'an ant, 5 mm', (g, x, y, l) => { const c = '#b5623a', b = y - l * .24; [[.44, .3], [.5, .48], [.56, .68]].forEach(([a, e]) => { D.line(g, x + l * a, b, x + l * (a + e) / 2, b - l * .06, c, l * .022); D.line(g, x + l * (a + e) / 2, b - l * .06, x + l * e, y, c, l * .022); }); D.line(g, x + l * .8, b - l * .06, x + l * .98, b - l * .16, c, l * .018); oval(g, x + l * .2, b, l * .2, l * .13, c); oval(g, x + l * .5, b, l * .13, l * .07, '#c9784c'); oval(g, x + l * .74, b - l * .02, l * .11, l * .095, c); D.dot(g, x + l * .77, b - l * .05, l * .02, '#10111c'); }],
    [.1, .007, 'a ladybug, 7 mm', (g, x, y, l) => { oval(g, x + l * .86, y - l * .2, l * .14, l * .15, '#4b4f63'); g.fillStyle = D.fade(g, 0, y - l * .62, 0, y, ['#ff7a5c', '#c5221f']); g.beginPath(); g.ellipse(x + l * .43, y - l * .07, l * .43, l * .55, 0, Math.PI, TAU); g.fill(); [[.24, .3], [.48, .46], [.66, .24], [.42, .18]].forEach(([a, b]) => D.dot(g, x + l * a, y - l * b, l * .065, '#1a0808')); [.2, .45, .7].forEach(a => D.line(g, x + l * a, y - l * .07, x + l * (a - .04), y, '#6b7088', l * .05)); }],
    [.4, .0243, 'a quarter, 2.4 cm', (g, x, y, l) => { D.dot(g, x + l / 2, y - l / 2, l / 2, D.fade(g, x, y - l, x + l, y, ['#f0f2fa', '#8f95ab'])); D.ring(g, x + l / 2, y - l / 2, l * .4, '#6f758d', 1); }],
    [1, .15, 'a phone, 15 cm', (g, x, y, l) => { D.box(g, x, y - l * .48, l, l * .48, l * .07, '#c4c9da'); D.box(g, x + l * .03, y - l * .45, l * .94, l * .42, l * .05, D.fade(g, x, 0, x + l, 0, ['#2b4aa8', '#7b4bd0'])); }],
    [4, 1, 'a guitar, 1 m', (g, x, y, l) => { const c = y - l * .17; D.box(g, x + l * .4, c - l * .025, l * .5, l * .05, 1, '#7a4a2e'); D.box(g, x + l * .88, c - l * .045, l * .12, l * .09, 2, '#5a3520'); D.dot(g, x + l * .17, c, l * .165, '#c98238'); D.dot(g, x + l * .37, c, l * .125, '#c98238'); D.dot(g, x + l * .33, c, l * .055, '#1a0c04'); D.box(g, x + l * .12, c - l * .05, l * .02, l * .1, 1, '#f2e4c4'); }],
    [16, 4.5, 'a car, 4.5 m', (g, x, y, l) => D.car(g, x + l / 2, y, l, { c: '#e8627a' })],
    [100, 12, 'a bus, 12 m', (g, x, y, l) => { const b = l * .25; D.box(g, x, y - b * 1.1, l, b, l * .02, D.fade(g, 0, y - b, 0, y, ['#ffd76a', '#d79a1e'])); for (let i = 0; i < 7; i++) D.box(g, x + l * (.05 + i * .13), y - b * .95, l * .1, b * .38, 1, '#24304e'); [.2, .8].forEach(u => { D.dot(g, x + l * u, y - b * .1, b * .19, '#3a3f52'); D.dot(g, x + l * u, y - b * .1, b * .08, '#aab0c8'); }); }],
    [400, 110, 'a football field, 110 m', (g, x, y, l) => { D.box(g, x, y - l * .2, l, l * .2, 1, '#2f7d46'); for (let i = 0; i <= 12; i++) D.line(g, x + l * i / 12, y - l * .2, x + l * i / 12, y, 'rgba(255,255,255,.6)', 1); }]];
  L.sims.tone = lab => {
    const v = lab.v, sound = U.sound(lab, 'snd'), SPOT = dots(1500, 'tube'), speed = () => MEDIA[v.med][1], lam = () => speed() / v.f, vol = () => v.vol / 100, near = f => Math.abs(v.f / f - 1) < .004; let ph = 0, amp = .2, W = 4, goal = 4; /* W: width of the picture in m, goal: where the zoom is going */
    const zoom = () => { const l = lam(); if (l > .9 * goal || l < .09 * goal) goal = WIN.find(q => q >= 1.6 * l) || 400; };
    const mine = () => { if (!sound.on && !near(15000)) { lab.note('Turn the sound on first. If you cannot use sound, set 15,000 Hz, a common limit for adults, and press again.', 'no'); return; } if (v.f < 2000) { lab.note('Surely you can hear higher notes than this. Go up until the note disappears.', 'no'); return; } lab.memo.high = v.f; lab.memo.typical = !sound.on; lab.save(); lab.note(''); lab.hit('mine'); lab.drawTasks(); };
    return {
      controls: [
        { k: 'f', name: 'Frequency', min: 20, max: 20000, log: true, jump: 10, def: 200, unit: 'Hz', typed: true },
        { k: 'vol', name: 'Volume', min: 2, max: 100, step: 2, jump: 4, def: 20, unit: '%' },
        { k: 'med', type: 'pick', name: 'The picture shows', def: 'air', options: Object.entries(MEDIA).map(([k, q]) => [k, q[0]]) },
        { k: 'snd', type: 'button', name: 'Sound on', main: true, press: () => sound.flip(v.f, vol()) }, { k: 'mine', type: 'button', name: 'This is my limit', press: mine }],
      start() { zoom(); W = goal; }, change() { zoom(); if (L.calm()) W = goal; if (sound.on) sound.play(v.f, vol()); },
      meters: [{ name: 'One wave', val: () => meters(lam()) }, { name: 'Speed', val: () => big(speed()) + '\u00a0m/s' }, { name: 'Slower by', val: () => big(+(CROSS * speed() / goal).toPrecision(2)) + '\u00a0times' }],
      tasks: [
        { id: 'a', ask: 'Turn the sound on and play the note A: 440 Hz. How long is one wave?', hint: 'Type 440 into the field. No sound? Check that your device is not muted. The picture works without sound, too.', when: () => sound.on && near(440) && v.med === 'air', hold: 1, say: 'One wave is 78 cm long, about as long as your arm. Bright places in the picture are squeezed air.' },
        { id: 'oct', ask: 'Double the frequency. What happens to the note, and what happens to the wave?', hint: 'Twice 440 Hz is 880 Hz. Keep an eye on the picture while you change it.', when: () => near(880) && v.med === 'air', hold: .8, say: 'The wave is half as long: 39 cm. You hear the same note again, one octave higher.' },
        { id: 'low', ask: 'The lowest note people can hear is about 20 Hz. How long is one wave of it?', when: () => v.f <= 20.2 && v.med === 'air', hold: .8, say: '17 m, longer than a bus. A small loudspeaker cannot push that much air, so you will probably hear nothing.' },
        { id: 'mine', ask: 'How high can you hear? Go up slowly until the note is gone. Go back until you just hear it. Then press \u201cThis is my limit\u201d.', hint: 'Keep the volume low. If you hear nothing, do not turn it up: the sound is there all the same.', say: () => (lab.memo.typical ? big(lab.memo.high || 15000) + ' Hz is a common limit for adults.' : 'Your limit is ' + big(lab.memo.high || 15000) + ' Hz, with this loudspeaker.') + ' Children hear up to about 20,000 Hz. With the years the highest notes get lost first.' },
        { id: 'sea', ask: 'An underwater loudspeaker in a pool plays the note A, 440 Hz. How long is one wave there?', hint: 'Choose water for the picture.', when: () => near(440) && v.med === 'water', hold: .8, say: '3.4 m. In water sound runs 4.3 times as fast as in air, so each wave is 4.3 times as long.' }],
      height: w => w < 600 ? 320 : 350,
      describe: () => 'A loudspeaker sends a sound of ' + big(v.f) + ' hertz through ' + MEDIA[v.med][0].toLowerCase() + ', in slow motion. Places where the pieces are squeezed together move to the right. One wave is ' + meters(lam()) + ' long. The sound is ' + (sound.on ? 'on.' : 'off.'),
      tick(dt) { const q = Math.log(goal / W); W = Math.abs(q) < .003 ? goal : W * Math.exp(q * Math.min(1, dt * 4.5)); ph = (ph + TAU * dt * Math.min(W, goal) / lam() / CROSS) % TAU; amp += (vol() - amp) * Math.min(1, dt * 8); sound.play(v.f, vol()); return true; },
      close: () => sound.off(),
      draw(g, w, h) {
        const sm = w < 600, x0 = sm ? 40 : 66, len = w - x0, s = len / W, l = lam() * s, k = TAU / l, seen = Math.max(0, Math.min(1, (l - 7) / 12)), /* during the zoom, waves too short to be drawn fade out */ top = 30, H = h * .37, mid = top + H / 2, cy = top + H + h * .165, ch = h * .108, big2 = Math.sqrt(amp) * seen, A = Math.min(l, len) * .115 * big2, wet = v.med === 'water', iron = v.med === 'steel';
        /* the column of air, water or steel. Bright: squeezed together */
        g.fillStyle = wet ? D.fade(g, 0, top, 0, top + H, ['#14538a', '#0a3156']) : iron ? D.fade(g, 0, top, 0, top + H, ['#4a4f66', '#7a8098', '#3b4058']) : v.med === 'helium' ? 'rgba(120,70,150,.2)' : 'rgba(50,80,150,.18)'; g.fillRect(x0, top, len, H); for (let x = 0; x < len; x += 4) { const p = -Math.cos(k * x - ph) * big2; g.fillStyle = p > 0 ? 'rgba(150,215,255,' + (.42 * p).toFixed(3) + ')' : 'rgba(0,0,10,' + (-.5 * p).toFixed(3) + ')'; g.fillRect(x0 + x, top, 4, H); }
        g.fillStyle = iron ? 'rgba(235,240,255,.8)' : 'rgba(225,238,255,.9)'; const put = (x, y) => { const X = x + A * Math.sin(k * x - ph); if (X > 0 && X < len) g.fillRect(x0 + X - 1, y, 2, 2); }; if (iron) for (let i = 0; i * 12 < len + 24; i++) for (let j = 0; j < 8; j++) put(i * 12, top + (j + .5) * H / 8); else SPOT.slice(0, Math.round((v.med === 'helium' ? .5 : wet ? 1.2 : .8) * len * H / 90)).forEach(([a, b]) => put(a * (len + 40) - 20, top + 2 + b * (H - 5)));
        D.line(g, x0, top, w, top, 'rgba(190,205,240,.5)', 1.2); D.line(g, x0, top + H, w, top + H, 'rgba(190,205,240,.5)', 1.2); U.speaker(g, x0 - 2, mid, Math.min(H * .5, x0 * .9), A > 0 ? -Math.min(6, A) * Math.sin(ph) : 0);
        /* the pressure along the way, and one wave as a measure */
        D.line(g, x0, cy, w, cy, 'rgba(150,165,215,.4)', 1, [2, 5]); const c = []; for (let x = 0; x <= len; x += 2) c.push([x0 + x, cy + Math.cos(k * x - ph) * ch * (.3 + .7 * big2) * seen]); g.lineJoin = 'round'; D.path(g, c, D.c.beam, 2.6); D.text(g, 'pressure', 8, cy - ch - 9, { s: 12.5, b: 600, c: D.c.soft, halo: '#000' });
        const a = x0 + (sm ? 12 : 40), b = a + l, tag = meters(lam()), wide = b + 9 > w - 62, m = (a + Math.min(b, w)) / 2; D.line(g, a, 16, Math.min(b, w), 16, '#fff', 1.8); [a, b].forEach(x => D.line(g, x, 10, x, 22, '#fff', 1.8)); if (wide) D.box(g, m - 34, 6, 68, 20, 0, '#04050a'); D.text(g, tag, wide ? m : b + 9, 16, { s: 14, b: 700, c: '#fff', a: wide ? 'center' : 'left' });
        /* a thing of known length, to the same scale */
        const th = THINGS.find(q => goal <= q[0]), y = h - 12, tl = th[1] * s; D.line(g, x0, y + 1, w, y + 1, 'rgba(150,165,215,.4)', 1); if (tl < len * .36) { th[3](g, x0 + 6, y, tl); D.text(g, th[2], x0 + tl + 16, y - 10, { s: 13, c: '#fff', halo: '#000' }); }
      }
    };
  };

  const SPEEDS = host => host.append(L.table('How fast sound runs', ['Material', 'Speed'], [['Air at 0 \u00b0C', '331 m/s'], ['Air at 20 \u00b0C', '343 m/s'], ['Helium at 0 \u00b0C', '965 m/s'], ['Fresh water', '1,480 m/s'], ['Steel', '5,960 m/s']]));

  L.stop({
    id: 'hear', n: 4, title: 'Can you hear this?', why: 'A flute and a tuba play at the same moment. Which one reaches the last row first?', secs: ['17.1', '17.2'], min: 25,
    gist: 'Sound is a wave of squeezed air. The frequency decides how high a note is. How fast the sound runs depends only on the material and its temperature.',
    blocks: [
      { t: 'recall', from: 'From stop 2', q: { ask: 'Sound is a longitudinal wave. How does the air move while a sound passes?', a: 1, options: [['Up and down', 'That would be a transverse wave, like the one on the rope.'], ['Back and forth, in the direction in which the sound runs', 'Right. It is like the turns of the long spring.'], ['From the loudspeaker to your ear', 'A wave does not take the material along. Otherwise every loudspeaker would be a fan.']] } },

      { t: 'guess', ask: 'On a stage a flute plays a high note, and at the same moment a tuba plays a low one. Which sound gets to the last row first?', a: 2, options: [
        { t: 'The high note', say: 'High notes shake the air more often. But each push is passed on just as fast as in a low note.' },
        { t: 'The low note', say: 'Low notes have longer waves. But fewer of them come per second, and both together give the same speed.' },
        { t: 'Both at the same time', say: 'Yes. If one were faster, every song from far away would fall apart.' }] },

      { t: 'lab', sim: 'race', title: 'The sound race', intro: 'Two sounds race over 100 m, ten times slower than real life. The lower lane is always a low, soft note in air. You choose what runs in the upper lane. The waves are drawn longer than they are.' },

      { t: 'text', title: 'A push that is passed on', verdict: true, body: [
        '<p>A loudspeaker pushes the air in front of it together. This air pushes the air next to it, and so on. That is <b>sound</b>: places of squeezed air that run through the room, with thin air between them. Each bit of air only moves back and forth.</p>',
        '<p>How fast the push is passed on depends on the material, not on the note. In air it also depends on the temperature.</p>', SPEEDS,
        '<p>In air at 20 \u00b0C, sound needs about 3 s for one kilometer. Without any material there is no sound.</p>'] },

      { t: 'lab', sim: 'tone', title: 'See what you hear', intro: 'This experiment makes real sound. It starts only when you press the button, and it starts softly. The dots are bits of air. In truth they move far less than you see here.' },

      { t: 'text', title: 'High, low, and out of range', body: [
        '<p>What you hear as high or low is called <b>pitch</b>. It is the frequency: more waves per second give a higher note. Twice the frequency is one octave higher.</p><p>For sound, too, speed is frequency times wavelength:</p><div class="eq">*v* = *f\u03bb* <small>In air the speed is fixed. So a high note has short waves and a low note has long ones.</small></div>',
        '<p>People hear from about 20 Hz to 20,000 Hz. Sound above that is called <b>ultrasound</b>. Dogs hear some of it. Bats and hospitals use it to look at things, as you will see at the end of this unit.</p>'] },

      { t: 'sort', title: 'Would you hear it?', ask: 'Each of these makes something shake. Is it too low for your ears, just right, or too high?', cats: ['Too low', 'I hear it', 'Too high'], items: [
        ['You wave your hand 3 times per second.', 0, '3 Hz is far below 20 Hz. That is why waving is silent.'],
        ['A mosquito beats its wings 600 times per second.', 1, '600 Hz is a well-known note. It keeps people awake.'],
        ['A bat calls at 45,000 Hz.', 2, 'Bats scream loudly, but far above our limit of 20,000 Hz.'],
        ['The lowest key of a piano: 27.5 Hz.', 1, 'It is just above 20 Hz. You hear it as a deep rumble.'],
        ['A hospital scanner sends 3,500,000 Hz into the body.', 2, 'That is 175 times our highest note.'],
        ['Elephants call each other at 15 Hz.', 0, 'It is a little below our limit. Other elephants hear it from kilometers away.'],
        ['Power lines hum at 120 Hz.', 1, '120 Hz is a low hum. You can hear it near a transformer.']], miss: 'Compare with the limits of human ears: 20 Hz and 20,000 Hz.' },

      { t: 'example', title: 'How far away was the lightning?', ask: 'You see a flash of lightning. You count, and 7.0 s later you hear the thunder. The air is at 20 \u00b0C. How far away was it?', steps: [
        ['The light is here at once: it needs less than a hundred thousandth of a second. So the whole 7.0 s is the travel time of the sound.', '*t* = 7.0 s, *v* = 343 m/s'],
        ['Distance is speed times time.', '*d* = *vt* = 343 m/s \u00d7 7.0 s = 2,400 m = 2.4 km'],
        ['Check it with the rule of thumb: 3 s for each kilometer. 7 divided by 3 is a little more than 2. That fits.', '']] },

      { t: 'faded', ask: 'A worker hits one end of a steel pipeline with a hammer. A coworker stands at the other end, 600 m away. They hear the blow twice: once through the steel and once through the air.', lines: [
        { line: 'Time through the steel (5,960 m/s):', ans: 600 / 5960, unit: 's', traps: [[5960 / 600, 'That is upside down. Time is distance divided by speed.'], [600 / V, 'That is the time through the air. First the steel.']], hint: 'Time is distance divided by speed.', steps: ['*t* = 600 m / 5,960 m/s = 0.101 s'] },
        { line: 'Time through the air (343 m/s):', ans: 600 / V, unit: 's', traps: [[V / 600, 'That is upside down. Time is distance divided by speed.']], hint: 'The same with the speed in air.', steps: ['*t* = 600 m / 343 m/s = 1.75 s'] },
        { line: 'The coworker hears the second blow later by:', ans: 600 / V - 600 / 5960, unit: 's', tol: .02, traps: [[600 / V + 600 / 5960, 'Both sounds start at the same moment. Take the difference.']], hint: 'Both sounds start at the same moment. How much later does the slow one arrive?', steps: ['1.75 s \u2212 0.10 s = 1.65 s'], say: 'Right. One blow, heard twice. The first one came through the steel.' }] },

      { t: 'practice', make: (r, k) => {
        if (k % 3 === 0) {
          const [where, sp] = r.pick([['in air at 20 \u00b0C (343 m/s)', 343], ['in air at 20 \u00b0C (343 m/s)', 343], ['in water (1,480 m/s)', 1480], ['in helium (965 m/s)', 965]]), f = r.pick([85, 120, 165, 196, 240, 262, 330, 392, 520, 660, 950, 1200, 1500, 2500, 3000, 4000]), cmm = sp / f < .995, ans = sp / f * (cmm ? 100 : 1), u = cmm ? 'cm' : 'm'; return { ask: 'A sound has a frequency of ' + big(f) + ' Hz. How long is one wave of it ' + where + '? Give the answer in ' + (cmm ? 'centimeters.' : 'meters.'), ans, unit: u, traps: [[f / sp * (cmm ? 100 : 1), 'That is upside down. Divide the speed by the frequency.'], [cmm ? sp / f : null, 'That is right in meters. The question asks for centimeters.'], [cmm ? f / sp : null, 'That is upside down. Divide the speed by the frequency.'], [sp * f, 'You multiplied. Divide the speed by the frequency.']].filter(q => q[0] !== null), hint: 'Wavelength is speed divided by frequency.', steps: ['*\u03bb* = *v*/*f* = ' + big(sp) + ' m/s / ' + big(f) + ' Hz = ' + L.num(sp / f) + ' m' + (cmm ? ' = ' + L.num(ans) + ' cm' : '')] };
        }
        if (k % 3 === 1) {
          if (r() < .5) { const t = r.step(3, 12, .5), d = V * t; return { ask: 'You see lightning, and ' + L.fix(t, 1) + ' s later you hear the thunder. How far away was the lightning, in kilometers? Take 343 m/s for the sound.', ans: d / 1000, unit: 'km', traps: [[d, 'That is right in meters. The question asks for kilometers.'], [d / 2000, 'Halving is for an echo, which goes there and back. Thunder comes only once, straight from the lightning.'], [t / V, 'You divided. Distance is speed times time.']], hint: 'Distance is speed times time. The light arrives at once.', steps: ['*d* = 343 m/s \u00d7 ' + L.fix(t, 1) + ' s = ' + big(+d.toPrecision(3)) + ' m = ' + L.num(d / 1000) + ' km'] }; }
          const t = r.step(.3, 4, .1), who = r.pick(['You shout toward a cliff', 'You clap your hands in front of a tall building', 'A hiker calls across a canyon']), d = V * t / 2; return { ask: who + '. The echo comes back after ' + L.fix(t, 1) + ' s. How far away is ' + (who.includes('cliff') ? 'the cliff' : who.includes('building') ? 'the building' : 'the other side') + '? Take 343 m/s.', ans: d, unit: 'm', traps: [[2 * d, 'You forgot that the sound goes there and back. In half the time it goes one way.'], [4 * d, 'The sound goes there and back. So you have to halve, not double.']], hint: 'The sound goes there and back. How far is that together?', steps: ['There and back: 343 m/s \u00d7 ' + L.fix(t, 1) + ' s = ' + L.fix(V * t, 1) + ' m', 'One way: half of it, ' + +d.toFixed(2) + ' m'] };
        }
        if (r() < .5) { let l; do l = r.step(.2, 2.6, .05); while (Math.abs(l - 1) < .04); const f = V / l; return { ask: 'An organ pipe makes sound waves ' + L.fix(l, 2) + ' m long in air (343 m/s). What is the frequency of its note?', ans: f, unit: 'Hz', traps: [[l * V, 'You multiplied. How many waves of ' + L.fix(l, 2) + ' m fit into 343 m?'], [l / V, 'That is the time for one wave. The frequency is one divided by it.']], hint: 'Frequency is speed divided by wavelength.', steps: ['*f* = *v*/*\u03bb* = 343 m/s / ' + L.fix(l, 2) + ' m = ' + L.num(f) + ' Hz'] }; }
        const [say, lo, hi, st, near, far, sd] = r.pick([['A call of a whale needs # s to get @ m through the ocean', 1500, 1550, 10, 2000, 9000, 500], ['A blow with a hammer needs # s to get @ m along a steel rail', 5800, 6000, 20, 300, 1500, 50], ['After a blast in a quarry, the shaking needs # s to get @ m through the rock', 3500, 5500, 100, 500, 2500, 100]]), d = r.step(near, far, sd), t = +(d / r.step(lo, hi, st)).toPrecision(3), ans = d / t; return { ask: say.replace('#', L.num(t)).replace('@', big(d)) + '. How fast is the sound there?', ans, unit: 'm/s', traps: [[d * t, 'You multiplied. Speed is distance divided by time.'], [t / d, 'That is upside down. Speed is distance divided by time.']], hint: 'Speed is distance divided by time.', steps: ['*v* = *d*/*t* = ' + big(d) + ' m / ' + L.num(t) + ' s = ' + big(+ans.toPrecision(3)) + ' m/s'] };
      } },

      { t: 'check', qs: [
        { ask: 'A marching band plays far down the street. The drums and the flutes still sound together. What does this tell you?', a: 0, options: [['Low and high notes run equally fast.', 'Right. If one were faster, the music would fall apart with the distance.'], ['The drummers start a little earlier to make up for it.', 'Then the music would only fit at one certain distance.'], ['The louder drums catch up with the flutes.', 'Loud sounds are not faster than soft ones.']] },
        { ask: 'Astronomers watch a huge explosion on the Sun. When do we hear it?', a: 2, options: [['After 8 minutes, together with the light', 'The light needs 8 minutes. But can sound cross empty space?'], ['After about 14 years, because sound is so slow', 'That would be right if there were air all the way to the Sun. There is none.'], ['Never', 'Right. Between the Sun and us there is almost nothing that could shake.']] },
        { ask: 'You sing the same note louder. What changes in the sound wave?', a: 1, options: [['It has a higher frequency.', 'A higher frequency would be a higher note. You sing the same one.'], ['The air is squeezed more strongly.', 'Right. A louder sound has a larger amplitude. Frequency, speed and wavelength stay as they were.'], ['It runs faster.', 'Loud and soft sounds run equally fast. The air sets the speed.']] },
        { ask: 'Someone blows warm air into a cold trumpet until it is warm. The sound runs faster in the warm air inside, but the waves in the trumpet keep their length. What happens to the note?', a: 0, options: [['It gets higher.', 'Right. If the speed goes up and the wavelength stays, the frequency goes up. That is why musicians warm up their instruments before they tune them.'], ['It gets lower.', 'The speed goes up while the wavelength stays. What does *v* = *f\u03bb* say about the frequency?'], ['It stays the same.', 'The wavelength stays, but the speed goes up. So one of the other two has to change.']] }] },

      { t: 'book', secs: ['17.1', '17.2'], look: ['In 17.1: how the book describes a sound wave with places of high and low pressure.', 'In 17.2: the table with the speed of sound. Which materials are fast, which are slow?'], q: { ask: 'In air at 30.0 \u00b0C sound runs at 348.7 m/s. How long is one wave of the highest sound people can hear, 20,000 Hz? Give the answer in centimeters.', ans: 34870 / 20000, unit: 'cm', traps: [[348.7 / 20000, 'That is right in meters. The question asks for centimeters.'], [20000 / 348.7, 'That is upside down. Divide the speed by the frequency.']], hint: 'Wavelength is speed divided by frequency.', steps: ['*\u03bb* = 348.7 m/s / 20,000 Hz = 0.0174 m', '0.0174 m = 1.74 cm'] } },

      { t: 'tell', ask: 'In a movie a spaceship explodes, and everyone hears a loud bang. What is wrong with that, and why?', model: 'Sound is a wave of squeezed air. It is passed on from one bit of air to the next. In space there is no air and nothing else that could be squeezed, so there is nothing that could carry the sound. The crew of another ship would see the flash, because light needs no material. But they would hear nothing at all.', points: ['Sound needs a material that passes the push on.', 'In space there is almost nothing, so there is no sound.', 'Light needs no material, so the flash can be seen.'] }
    ]
  });
})();
