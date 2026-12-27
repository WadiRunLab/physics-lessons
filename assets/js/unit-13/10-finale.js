/* The finale. The student works out the four colors of hydrogen, reads real lights, and mixes everything once more. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, K = L.k;

  /* ---------- a spectrometer pointed at a hydrogen lamp ---------- */
  const E = n => -K.E0 / (n * n), wave = e => K.hc / e, near = (a, b) => isFinite(b) && Math.abs(a - b) <= Math.max(2, b * .008);
  /* the usual slips, and what they give */
  const SLIPS = [
    [n => wave(K.E0 / 2 - K.E0 / n), () => 'It looks as if you divided 13.6 by *n*. It has to be *n* squared.'],
    [n => wave(-E(n)), n => 'That is 1240 divided by the energy of level ' + n + ' alone. The photon gets the difference between the two levels.'],
    [n => wave(-E(n) - E(2)), () => 'It looks as if you added the two energies. Take the difference.'],
    [n => wave(E(n) - E(1)), () => 'That is a drop to level 1, far out in the ultraviolet. The colors you can see all end on level 2.'],
    [n => wave(E(n) - E(3)), () => 'That is a drop to level 3, in the infrared. The colors you can see all end on level 2.']
  ];
  L.sims.four = lab => {
    const four = () => lab.memo.four = lab.memo.four || {}, have = () => L.balmer.filter(b => four()[b[0]]); let t = 0, seen = null, flash = 0;
    const look = () => {
      const nm = lab.v.nm, b = L.balmer.find(q => Math.abs(q[1] - nm) <= 3); seen = { nm, b }; flash = 1;
      if (b) { const old = four()[b[0]]; four()[b[0]] = 1; lab.save(); lab.note(old ? 'You already have this one: ' + b[1] + '\u00a0nm.' : 'Light! ' + b[1] + '\u00a0nm, ' + b[2] + '.', 'ok'); lab.hit('n' + b[0]); return; }
      const slip = [3, 4, 5, 6].filter(n => !four()[n]).map(n => { const s = SLIPS.find(q => near(nm, q[0](n))); return s && s[1](n); }).find(Boolean);
      lab.note('Dark at ' + nm + '\u00a0nm. ' + (slip || 'Find the energy of both levels first: \u221213.6 divided by *n* squared. Then divide 1240 by the difference.'));
    };
    const say = (n, s) => { const b = L.balmer.find(q => q[0] === n); return b[1] + ' nm. ' + s; };
    return {
      controls: [{ k: 'nm', name: 'Set the spectrometer to', min: 80, max: 1500, step: 1, jump: 1, def: 700, unit: 'nm', dec: 0, typed: true }, { k: 'go', type: 'button', name: 'Look', main: true, press: look }],
      tasks: [
        { id: 'n3', ask: 'An electron drops from level 3 to level 2. Work out the wavelength of its light. Set the spectrometer to it and look.', hint: '*E*_{3} is \u22121.51 eV and *E*_{2} is \u22123.40 eV. Divide 1240 by the difference.', say: say(3, 'Red, the brightest of the four.') },
        { id: 'n4', ask: 'From level 4 to level 2.', say: say(4, 'Blue-green.') },
        { id: 'n5', ask: 'From level 5 to level 2.', say: say(5, 'Violet-blue.') },
        { id: 'n6', ask: 'From level 6 to level 2.', say: say(6, 'Violet, close to the edge of what you can see. That was the last one. You have worked out the light of hydrogen.') }
      ],
      height: w => w < 600 ? 320 : 360,
      describe: () => 'A spectrometer pointed at a hydrogen lamp, set to ' + lab.v.nm + ' nanometers. ' + (have().length ? 'Colors found so far: ' + have().map(b => b[1] + ' nanometers, ' + b[2]).join('; ') + '.' : 'No colors found yet.'),
      tick(dt) { t += dt; flash = Math.max(0, flash - dt * 1.3); return true; },
      draw(g, w, h) {
        const sm = w < 600, all = have().length === 4, sh = sm ? 46 : 56, x0 = sm ? 16 : 34, sw = w - 2 * x0, sy = h - sh - 40, top = 12, room = sy - top - 22, R = Math.min(room / 2, sm ? 74 : 96), cx = w * (sm ? .62 : .56), cy = top + room / 2, tx = w * (sm ? .15 : .19), f = L.calm() ? 1 : .96 + .04 * Math.sin(t * 9) * Math.sin(t * 5.3), PINK = [255, 74, 138];
        /* lamp and beam */
        g.globalCompositeOperation = 'lighter'; D.glow(g, tx, cy, room * .7, PINK, .4 * f); g.fillStyle = D.fade(g, tx, 0, cx - R, 0, ['rgba(255,150,190,.5)', 'rgba(255,170,205,.12)']); g.fillRect(tx, cy - 5, cx - R - tx - 6, 10); g.globalCompositeOperation = 'source-over';
        const tw = sm ? 10 : 13, th = room * .78; D.box(g, tx - tw / 2, cy - th / 2, tw, th, tw / 2, D.fade(g, tx - tw / 2, 0, tx + tw / 2, 0, ['rgba(255,120,170,.75)', '#fff2f7', 'rgba(255,120,170,.75)']), 'rgba(255,225,238,.8)', 1.2); [-1, 1].forEach(s => D.box(g, tx - tw * .8, cy + s * th / 2 - 6, tw * 1.6, 12, 3, '#8b90a8')); D.text(g, 'hydrogen lamp', Math.max(tx, 50), cy + th / 2 + 18, { a: 'center', s: 13 });
        /* what you see through the eyepiece */
        g.save(); g.beginPath(); g.arc(cx, cy, R, 0, D.TAU); g.clip(); g.fillStyle = '#020204'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        const show = all ? L.balmer.map((b, i) => [b[1], cx + R * (.62 - i * .4)]) : seen && seen.b ? [[seen.b[1], cx]] : []; show.forEach(([nm, x]) => { const c = L.rgb(nm); g.globalCompositeOperation = 'lighter'; D.glow(g, x, cy, R * (all ? .7 : 1.1), c, .45 + .4 * flash); g.fillStyle = 'rgba(' + c.join(',') + ',.35)'; g.fillRect(x - 6, cy - R, 12, 2 * R); g.fillStyle = 'rgb(' + c.join(',') + ')'; g.fillRect(x - 2.2, cy - R, 4.4, 2 * R); g.globalCompositeOperation = 'source-over'; }); g.restore();
        D.ring(g, cx, cy, R, '#8b90a8', 5); D.ring(g, cx, cy, R + 4, '#3c4056', 2); if (!show.length) D.text(g, seen ? 'dark' : 'eyepiece', cx, cy, { a: 'center', s: 15 });
        if (!sm) D.text(g, all ? 'All four at once.' : seen && seen.b ? 'level ' + seen.b[0] + ' to level 2' : '', cx + R + 18, cy, { s: 15, b: 600, c: '#fff', max: w - cx - R - 26 });
        /* the four colors on their scale */
        const X = D.strip(g, x0, sy, sw, sh, have().map(b => [b[1], .8 + .2 * f])); [400, 450, 500, 550, 600, 650, 700].forEach(v => { D.line(g, X(v), sy + sh, X(v), sy + sh + 4, D.c.dim, 1); D.text(g, String(v), X(v), sy + sh + 13, { a: 'center', s: 12.5 }); }); D.text(g, 'wavelength (nm)', x0 + sw / 2, sy + sh + 29, { a: 'center', s: 12.5 });
        const nm = lab.v.nm; if (nm >= 380 && nm <= 750) { const x = X(nm); D.line(g, x, sy - 4, x, sy + sh, 'rgba(255,255,255,.7)', 1.2, [3, 3]); g.beginPath(); g.moveTo(x - 6, sy - 13); g.lineTo(x + 6, sy - 13); g.lineTo(x, sy - 4); g.fillStyle = '#fff'; g.fill(); } else { const s = nm < 380, x = s ? x0 : x0 + sw; D.arrow(g, x + (s ? 40 : -40), sy - 9, x + (s ? 6 : -6), sy - 9, '#fff', 2); D.text(g, s ? 'ultraviolet' : 'infrared', x + (s ? 48 : -48), sy - 9, { a: s ? 'left' : 'right', s: 13, c: '#fff' }); }
      }
    };
  };

  /* ---------- which elements are in this light? ---------- wavelength in nm, how bright */
  const LINES = {
    H: [[656.3, 1], [486.1, .7], [434, .5], [410.2, .35]],
    He: [[587.6, 1], [667.8, .7], [706.5, .45], [501.6, .6], [492.2, .35], [471.3, .3], [447.1, .55]],
    Ne: [[585.2, .8], [588.2, .5], [603, .5], [607.4, .6], [614.3, .8], [621.7, .5], [626.6, .6], [633.4, .7], [640.2, 1], [650.7, .8], [659.9, .6], [667.8, .5], [692.9, .5], [703.2, .7]],
    Na: [[589, 1], [589.6, 1]],
    Hg: [[404.7, .5], [435.8, .9], [546.1, 1], [577, .7], [579.1, .7]]
  };
  const NAME = { H: 'hydrogen', He: 'helium', Ne: 'neon', Na: 'sodium', Hg: 'mercury' }, LIGHT = { sign: ['Red shop sign', ['Ne']], street: ['Old street lamp', ['Na']], sun: ['Edge of the Sun', ['H', 'He']] };
  L.lines = LINES;
  L.sims.lights = lab => {
    const real = () => LIGHT[lab.v.l][1], mine = () => Object.keys(LINES).filter(e => lab.v.e[e]), sum = list => [].concat(...list.map(e => LINES[e]));
    const test = () => {
      const a = real(), b = mine(), extra = b.find(e => !a.includes(e)), miss = a.find(e => !b.includes(e)); if (!b.length) { lab.note('Choose an element first. Its lines show up below the light, so you can compare.'); return; }
      if (extra) { const off = d => LINES[extra].slice().sort((x, y) => y[1] - x[1]).find(q => !sum(a).some(z => Math.abs(z[0] - q[0]) < d)), far = off(6), close = off(1.2), N = NAME[extra][0].toUpperCase() + NAME[extra].slice(1); lab.note('Not quite. ' + (far ? N + ' has a line at ' + Math.round(far[0]) + '\u00a0nm, and this light has none there.' : close ? N + ' has its yellow line at ' + Math.round(close[0]) + '\u00a0nm. The yellow line in this light is 1 or 2\u00a0nm to the left, too little to see here. Try another element.' : 'Look at the lines that don\u2019t match.')); return; }
      if (miss) { const l = LINES[miss].slice().sort((x, y) => y[1] - x[1]).find(q => !sum(b).some(z => Math.abs(z[0] - q[0]) < 1.2)); lab.note('Right so far, but something is missing. What makes the line at ' + Math.round(l[0]) + '\u00a0nm?'); return; }
      lab.note('All the lines match.', 'ok'); lab.hit(lab.v.l);
    };
    return {
      change(k, hand) { if (k === 'l' && hand) { lab.set('e', {}); } if (hand) lab.note(''); },
      controls: [{ k: 'l', type: 'pick', name: 'The light', def: 'sign', options: Object.entries(LIGHT).map(([k, v]) => [k, v[0]]) }, { k: 'e', type: 'many', name: 'Compare it with (choose one or more)', def: {}, options: [['H', 'Hydrogen'], ['He', 'Helium'], ['Ne', 'Neon'], ['Na', 'Sodium'], ['Hg', 'Mercury']] }, { k: 'go', type: 'button', name: 'That\u2019s what is in it', main: true, press: test }],
      tasks: [
        { id: 'sign', ask: 'A shop sign glows bright red. Which gas is in the tube?', say: 'Neon. Its many red and orange lines add up to the color of a neon sign.' },
        { id: 'street', ask: 'An old street lamp gives a strong yellow light. What is in it?', say: 'Sodium. Nearly all of its light has one color, so everything under such a lamp looks yellow or gray.' },
        { id: 'sun', ask: 'This light comes from the edge of the Sun. More than one element is in it.', say: 'Hydrogen and helium. In 1868 people saw the yellow line at 588 nm in the light of the Sun, and it fit nothing on Earth. They named the new element after <i>helios</i>, the Greek word for the Sun. It was found on Earth 27 years later.' }
      ],
      height: w => w < 600 ? 280 : 300,
      describe: () => 'The light has lines at ' + sum(real()).map(q => Math.round(q[0])).sort((a, b) => a - b).join(', ') + ' nanometers. ' + (mine().length ? 'You compare it with ' + mine().map(e => NAME[e]).join(' and ') + ', which has lines at ' + sum(mine()).map(q => Math.round(q[0])).sort((a, b) => a - b).join(', ') + '.' : 'You have not chosen an element yet.'),
      draw(g, w, h) {
        const x0 = w < 600 ? 14 : 28, sw = w - 2 * x0, top = 34, bot = 42, gap = 38, sh = (h - top - bot - gap) / 2, y2 = top + sh + gap, X = D.strip(g, x0, top, sw, sh, sum(real()), { from: 390, to: 720 }); D.text(g, 'The light', x0, 18, { s: 14, b: 600, c: '#fff' }); D.strip(g, x0, y2, sw, sh, sum(mine()), { from: 390, to: 720 });
        D.text(g, mine().length ? 'Your choice: ' + mine().map(e => NAME[e]).join(' and ') : 'Your choice', x0, y2 - 14, { s: 14, b: 600, c: '#fff' }); if (!mine().length) D.text(g, 'nothing chosen yet', x0 + sw / 2, y2 + sh / 2, { a: 'center', s: 14 });
        [400, 450, 500, 550, 600, 650, 700].forEach(v => { D.line(g, X(v), y2 + sh, X(v), y2 + sh + 4, D.c.dim, 1); D.text(g, String(v), X(v), y2 + sh + 14, { a: 'center', s: 12.5 }); }); D.text(g, 'wavelength (nm)', x0 + sw / 2, y2 + sh + 31, { a: 'center', s: 12.5 });
      }
    };
  };

  /* One problem from each stop, in mixed order and with new numbers. */
  const MIX = ['energy-ladder', 'photoelectric', 'orbits', 'matter-waves', 'steps', 'x-rays-lasers', 'photons', 'nucleus', 'uncertainty'];
  const mixed = (r, k) => { const s = L.units['unit-13'].stops.find(q => q.id === MIX[k % MIX.length]), list = s.blocks.filter(b => b.t === 'practice'); return r.pick(list).make(r, r.step(0, 11, 1)); };

  L.stop({
    id: 'finale', last: true, nm: 656, title: 'The four colors', why: 'You now know enough to work out the light of hydrogen, and to read other lights too.', min: 35,
    gist: 'Energy comes in steps, light comes in photons, and matter is a wave. Put these three together, and you can explain every color of hydrogen.',
    blocks: [
      { t: 'lab', sim: 'four', title: 'Work out the light of hydrogen', nav: 'The four colors', intro: 'Anders \u00c5ngstr\u00f6m measured the colors of hydrogen in the 1860s. Nobody could explain them until 1913. Now it is your turn. A spectrometer shows one wavelength at a time. Work out each wavelength on paper, then look whether there is light.' },

      { t: 'order', title: 'Put the story together', ask: 'Why does hydrogen have just these colors? Tap the sentences in the right order. Each one follows from the one before.', miss: 'Something else has to come first. What does this sentence follow from?', say: 'That is the whole unit in five sentences.', items: [
        ['An electron is also a wave.', 'stop 4'],
        ['Its wave has to fit around the nucleus.', 'stop 9'],
        ['So it can only have certain energies.', 'stops 7 and 9'],
        ['When it drops, the difference leaves as one photon.', 'stop 7'],
        ['The energy of the photon sets its color.', 'stop 3']] },

      { t: 'lab', sim: 'lights', title: 'Read the light', nav: 'Read the light', intro: 'Every element has its own set of colors. So light tells you what it comes from, even from very far away. Find out what is in these three lights.' },

      { t: 'practice', title: 'Nine questions from nine stops', need: 9, make: mixed },

      { t: 'tell', ask: 'Nobody has ever been to the Sun. How do we know what it is made of?', model: 'Every element gives off its own set of colors, because its electrons can only be on certain levels. When you spread out the light from the edge of the Sun, the colors of hydrogen and helium show up. So these elements must be in the Sun.', points: ['Every element has its own set of colors.', 'The colors come from electrons that drop between certain levels.', 'The colors of hydrogen and helium are in the light from the edge of the Sun.'] },

      { t: 'reflect', title: 'Looking back', items: ['Which experiment helped you the most, and what did it show you?', 'What is still unclear? Your instructor reads this, so be honest.'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }
    ]
  });
})();
