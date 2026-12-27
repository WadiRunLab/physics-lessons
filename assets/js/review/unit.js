/* The review of the whole course. This page loads all units, takes its questions from them, and looks up in the saved work of the student how the units went. */
(function () {
  'use strict';
  const L = window.L, D = L.draw, el = L.el, V = L.review = {}, IDS = V.ids = L.course.filter(c => c.n && !c.soon).map(c => c.id), of = id => L.course.find(c => c.id === id);
  V.of = of; V.name = id => L.unitName(of(id));

  /* ---------- the questions of a unit ----------
     sums: its practice problems, ideas: its questions with a choice of answers. A few of these only make sense next to their experiment, so they stay out. */
  V.skip = new Set(['unit-1/sure/check1/1', 'unit-1/estimate/check1/3', 'unit-2/graphs/check1/1', 'unit-7/gas/check1/3', 'unit-8/wave/check1/3', 'unit-12/motor/check1/3', 'unit-13/matter-waves/check1/1', 'unit-13/nucleus/check2/2']);
  const pools = {};
  V.pool = id => pools[id] = pools[id] || (() => {
    const sums = [], ideas = []; L.units[id].stops.forEach(s => s.blocks.forEach(b => {
      if (b.t === 'practice' && !s.last) sums.push({ u: id, s: s.id, b: b.key }); if (b.t === 'check') b.qs.forEach((q, i) => { if (q.options && !V.skip.has([id, s.id, b.key, i].join('/'))) ideas.push({ u: id, s: s.id, b: b.key, i }); });
    })); return { sums, ideas };
  })();
  /* What is saved is only where a question comes from. This makes the question again, with the same numbers. */
  V.make = (ref, key) => { const s = (L.units[ref.u] || { stops: [] }).stops.find(x => x.id === ref.s), b = s && s.blocks.find(x => x.key === ref.b); if (!b) return null; return b.t === 'practice' ? b.make(L.dice(key), ref.k) : b.qs[ref.i] || null; };
  /* Every student goes through the ideas and the problems of a unit in an order of their own, so the check, the training and the exams do not ask the same thing. */
  V.idea = (seed, id, n) => { const l = L.dice(seed + '|ideas|' + id).mix(V.pool(id).ideas); return { ...l[n % l.length] }; };
  V.sum = (seed, id, n, k) => { const l = L.dice(seed + '|sums|' + id).mix(V.pool(id).sums); return { ...l[n % l.length], k }; };
  /* one idea and one problem of a unit, not both from the same stop */
  V.pair = (seed, id, i, j, k) => { const idea = V.idea(seed, id, i); let sum = V.sum(seed, id, j, k); for (let n = 1; n < 5 && sum.s === idea.s; n++) sum = V.sum(seed, id, j + n, k); return [idea, sum]; };

  /* ---------- how well does the student know a unit? ---------- */
  const memo = (W, stop, key) => ((W.stops[stop] || {}).b || {})[key] || {};
  /* right answers in the quick check: 0, 1, 2, or null before both are answered */
  V.level = (W, id) => { const l = (memo(W, 'scan', 'scan1').log || []).filter(q => q && q.u === id && q.end); return l.length < 2 ? null : l.filter(q => q.ok).length; };
  V.strength = (W, id) => memo(W, 'u' + of(id).n, 'drill1').pts || 0;
  V.runs = W => memo(W, 'exam', 'exam1').runs || [];
  /* the unit that needs work most, of those whose bar is not full yet. One that is begun comes first. */
  V.weakest = W => IDS.filter(id => { const s = L.now2.stops.find(x => x.id === 'u' + of(id).n); return s && !L.tally(s).finished && V.strength(W, id) < 10; }).sort((a, b) => !!V.strength(W, b) - !!V.strength(W, a) || (V.level(W, a) == null ? 3 : V.level(W, a)) - (V.level(W, b) == null ? 3 : V.level(W, b)) || V.strength(W, a) - V.strength(W, b))[0];
  V.link = id => '#u' + of(id).n;

  /* ---------- the front page: a wall with the pictures of all units ---------- */
  const wall = host => {
    const pics = {}, get = (id, w, h, k) => { const key = id + w + 'x' + h; if (pics[key]) return pics[key]; const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); try { L.units[id].cover(g, w, h); } catch (e) { /* a tile without a picture stays dark */ } g.restore(); return pics[key] = c; };
    L.scene(host, { height: w => w < 500 ? 250 : 430, label: 'The pictures of all units, side by side.', at: 4, draw(g, w, h, t) {
      const rows = 3, gap = 10, ph = (h - gap * (rows + 1)) / rows, pw = ph * 1.5, k = Math.min(2, window.devicePixelRatio || 1), W = L.work(), per = Math.ceil(IDS.length / rows) || 1;
      for (let r = 0; r < rows; r++) { const list = IDS.slice(r * per, r * per + per); if (!list.length) continue; const span = list.length * (pw + gap), n = Math.ceil(w / span) + 1, d = r % 2 ? 1 : -1, off = ((d * t * 9 + r * 77) % span + span) % span; for (let i = -1; i < n; i++) list.forEach((id, j) => { const x = i * span + j * (pw + gap) + off, y = gap + r * (ph + gap); if (x > w || x + pw < 0) return; const lit = V.level(W, id) === 2 || V.strength(W, id) >= 10; g.save(); g.beginPath(); if (g.roundRect) g.roundRect(x, y, pw, ph, 6); else g.rect(x, y, pw, ph); g.clip(); g.fillStyle = '#05060c'; g.fillRect(x, y, pw, ph); g.globalAlpha = lit ? 1 : .62; g.drawImage(get(id, pw, ph, k), x, y, pw, ph); g.restore(); if (lit) { D.box(g, x + 1, y + 1, pw - 2, ph - 2, 6, null, D.c.mint, 2); } }); }
      g.fillStyle = D.fade(g, 0, 0, w, 0, [[0, 'rgba(7,7,13,1)'], [.12, 'rgba(7,7,13,0)'], [.94, 'rgba(7,7,13,0)'], [1, 'rgba(7,7,13,.8)']]); g.fillRect(0, 0, w, h);
    } });
  };

  const LEVEL = ['Train this first', 'Look at it again', 'You know this'];
  V.levelName = n => n == null ? 'Not checked yet' : LEVEL[n];
  L.now2 = L.unit({
    id: 'review', short: 'Review', over: 'Units 1 to ' + IDS.length, word: 'Unit', title: 'Final Exam Review', start: 'Start with the quick check',
    lead: 'What do you still know, and where are the gaps? A quick check finds them. Then you train the units that need it, and at the end you test yourself in a practice exam.',
    how: 'Begin with the quick check: two questions from each unit, one try each. It tells you which units to train first. Units that you still know well are marked, and you may skip them. Then follow one drop of rain through all thirteen units. The practice exam comes last. You can take it as often as you like, with new questions each time.',
    saveNote: 'Do not do all of this in one evening. About four sessions of an hour on different days help you remember more. Your work stays in this browser, so come back on the same device. When you are done, save your report as a PDF and hand it in on Blackboard.',
    groups: [{ title: 'Find the gaps', ids: ['scan'] }, { title: 'Train', ids: IDS.map(id => 'u' + of(id).n) }, { title: 'Put it all together', ids: ['chain', 'exam'] }],
    get formulas() { return IDS.flatMap(id => L.units[id].formulas.map((g, i) => ({ title: (i ? '' : V.name(id) + '. ') + g.title, rows: g.rows, unit: i ? null : of(id).n }))); },
    /* what stands at the right of each line on the front page */
    mark(s, t, W) {
      if (t.done === t.parts) return null;
      if (!s.unit) { const k = (memo(W, 'scan', 'scan1').log || []).filter(q => q && q.end).length, at = memo(W, 'chain', 'chain1').at || 0; return s.id === 'scan' ? k ? k + ' of ' + 2 * IDS.length + ' answered' : null : s.id === 'chain' ? at && !t.done ? at + ' of ' + V.links.length + ' places' : null : V.runs(W).some(r => !r.end) ? 'Exam begun' : null; }
      const n = V.level(W, s.unit); return n == null ? null : t.begun && n < 2 ? 'Begun' : LEVEL[n];
    },
    /* what comes after a stop, or without a stop: where to go on from the front page */
    next(stop, W) {
      const at = stop && stop.id, get = id => this.stops.find(s => s.id === id), open = id => at !== id && !L.tally(get(id)).finished, weak = V.weakest(W); if (at === 'exam') return null;
      return !at && open('scan') ? get('scan') : weak && at !== 'chain' ? get('u' + of(weak).n) : get(open('chain') ? 'chain' : 'exam');
    },
    hero: wall, cover(g, w, h) {
      g.fillStyle = '#06070e'; g.fillRect(0, 0, w, h); const n = 13, cx = w / 2, cy = h * .53, r = Math.min(w * .4, h * .4); D.glow(g, cx, cy, r * 1.2, [111, 227, 255], .22);
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * D.TAU / n, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .86, c = L.rgb(430 + i * 18); D.line(g, cx, cy, x, y, 'rgba(' + c.join(',') + ',.4)', Math.max(1, w / 220)); D.glow(g, x, y, r * .34, c, .8); D.dot(g, x, y, r * .075, 'rgb(' + c.map(v => Math.round(v + (255 - v) * .45)).join(',') + ')'); } D.glow(g, cx, cy, r * .5, [255, 255, 255], .7); D.dot(g, cx, cy, r * .12, '#fff');
    },
    report(host, W) {
      const runs = V.runs(W).filter(r => r.end), last = runs[runs.length - 1], pct = r => Math.round(100 * r.right / r.of) + '%';
      host.append(el('h3', { text: 'Unit by unit' }), L.table('Results for each unit', ['Unit', 'Quick check', 'Training', 'Right on first try', 'Last exam'], IDS.map(id => { const n = V.level(W, id), m = memo(W, 'u' + of(id).n, 'drill1'), log = (m.log || []).filter(q => q.q && (q.q.ok || q.q.shown)), e = last && last.by[id]; return [V.name(id), n == null ? '\u2013' : n + ' of 2', m.pts >= 10 ? '100%' : n === 2 ? 'not needed' : m.pts ? m.pts * 10 + '%' : '\u2013', log.length ? log.filter(q => q.q.ok && q.q.n === 1).length + ' of ' + log.length : '\u2013', e ? e[0] + ' of ' + e[1] : '\u2013']; })));
      const at = memo(W, 'chain', 'chain1').at || 0, z = memo(W, 'chain', 'sort1'), all = L.now2.stops.find(s => s.id === 'chain').blocks.find(b => b.t === 'sort').items;
      host.append(el('h3', { text: 'One drop, thirteen units' }), el('p', { text: at + ' of ' + V.links.length + ' places reached, ' + all.filter((_, i) => (z['s' + i] || {}).ok).length + ' of ' + all.length + ' cases sorted.' }));
      if (runs.length) host.append(el('h3', { text: 'Practice exams' }), L.table('Practice exams', ['Exam', 'Date', 'Right', 'Score', 'Time'], runs.map((r, i) => [String(i + 1), new Date(r.end).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), r.right + ' of ' + r.of, pct(r), Math.max(1, Math.round(r.secs / 60)) + ' min'])));
    }
  });
})();
