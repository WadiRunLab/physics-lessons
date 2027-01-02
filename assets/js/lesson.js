/* Physics Lessons: the pages. Front page of a unit, the stops with their parts, saved work, and moving between them. */
(function () {
  'use strict';
  const L = window.L, el = L.el, mk = L.mk, R = {};
  let W, unit, app, tick;

  /* A unit of the course has a number n, a lesson for another chapter of the book has the number of the chapter, c. The review has a short name instead, and its stops are called units. */
  const kind = () => unit.n || !unit.c ? 'unit' : 'chapter', tag = () => unit.short || (kind() === 'unit' ? 'Unit ' + unit.n : 'Chapter ' + unit.c), here = () => unit.short ? 'the review' : kind() + ' ' + (unit.n || unit.c), word = () => unit.word || 'Stop', nameOfStop = s => (s.n == null ? '' : word() + ' ' + s.n + ': ') + s.title;

  /* ---------- the student's work ---------- */
  const key = () => unit.id;
  const fresh = () => ({ v: 1, unit: unit.id, seed: 1 + Math.floor(Math.random() * 1e6), name: '', course: '', stops: {}, first: null, last: null });
  let timer = 0;
  const write = () => { clearTimeout(timer); timer = 0; const ok = L.store.set(key(), W); document.querySelectorAll('.saved').forEach(s => { s.textContent = ok ? '' : 'Not saved: this browser is blocking storage'; }); };
  const save = () => { const t = Date.now(); if (!W.first) W.first = t; W.last = t; clearTimeout(timer); timer = setTimeout(write, 250); };
  const stateOf = id => { const s = W.stops[id] = W.stops[id] || {}; s.at = s.at || 0; s.done = s.done || {}; s.b = s.b || {}; s.time = s.time || 0; return s; };
  L.work = () => W;
  /* What a stop adds up to: parts finished, questions, experiment tasks. */
  L.tally = stop => {
    const s = stateOf(stop.id), t = { parts: stop.blocks.length, done: 0, q: 0, first: 0, right: 0, tasks: 0, tasksDone: 0, time: s.time, begun: s.at > 0 || Object.keys(s.done).length > 0 || Object.values(s.b).some(m => m.at > 0 || (m.runs || []).length > 0 || (m.log || []).some(q => q && q.end)) };
    const add = m => { t.q++; if (m && m.ok) { t.right++; if (m.n === 1) t.first++; } };
    stop.blocks.forEach(b => {
      if (s.done[b.key]) t.done++; const m = s.b[b.key] || {};
      if (b.t === 'recall' || b.t === 'book') add(m.q0); else if (b.t === 'check') b.qs.forEach((_, i) => add(m['q' + i])); else if (b.t === 'faded') b.lines.forEach((_, i) => add(m['q' + i]));
      else if (b.t === 'practice') { const n = Math.max(b.need || 2, (m.log || []).length); for (let i = 0; i < n; i++) add((m.log || [])[i]); }
      else if (b.t === 'sort') b.items.forEach((_, i) => add(m['s' + i]));
      else if (b.t === 'lab') { const n = L.taskCount[b.sim]; t.tasks += n; t.tasksDone += Math.min(n, Object.keys((m.lab || {}).t || {}).length); }
      else if (L.counts[b.t]) L.counts[b.t](b, m, add);
    });
    t.finished = t.done === t.parts || !!(stop.free && stop.free(W)); return t;
  };
  L.taskCount = {};
  /* other kinds of parts can say how many questions they have: L.counts.scan = (block, saved, add) => add({ ok, n }) for each */
  L.counts = {};

  /* ---------- small parts used everywhere ---------- */
  const btn = (text, go, cls) => el('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: go }, text);
  const feedback = () => el('div', { class: 'fb', 'aria-live': 'polite' });
  const tell = (box, kind, html) => { box.className = 'fb ' + kind; box.innerHTML = ''; if (!html) return; box.append(el('span', { class: 'fb-i', html: kind === 'ok' ? L.icon.tick : kind === 'no' ? L.icon.no : '' }), el('div', { html: mk(html) })); };
  const showSteps = (host, steps) => host.append(el('ol', { class: 'worked' }, steps.map(s => el('li', { html: mk(s) }))));
  /* The number pad of an iPhone has no minus sign. So on a touch screen every number field gets a key that changes the sign, whether the question needs it or not. */
  const sign = a => {
    const b = el('button', { type: 'button', class: 'sign', 'aria-label': 'Change the sign', onclick: () => { if (a.readOnly) return; const s = a.value.trim(); a.value = /^[-\u2212]/.test(s) ? s.slice(1).trim() : '\u2212' + s.replace(/^\+\s*/, ''); a.focus(); a.dispatchEvent(new Event('input', { bubbles: true })); } }, '+/\u2212');
    b.addEventListener('mousedown', e => e.preventDefault()); return b;
  };

  /* ---------- a question with answers to choose from ----------
     q: { ask, options: [[text, what to say when it is picked], ...], a: number of the right one, fixed } */
  const choice = (host, q, m, done, id) => {
    const order = q.fixed ? q.options.map((_, i) => i) : L.dice(W.seed + '|' + id).mix(q.options.map((_, i) => i));
    const fb = feedback(), list = el('div', { class: 'opts', role: 'group', 'aria-label': 'Answers' }), bs = [];
    const paint = () => {
      const tried = m.p || [];
      bs.forEach(([b, i]) => { const right = m.ok && i === q.a, wrong = tried.includes(i) && i !== q.a; b.className = 'opt' + (right ? ' ok' : wrong ? ' no' : ''); b.querySelector('.mark').innerHTML = right ? L.icon.tick : wrong ? L.icon.no : ''; b.disabled = !!m.ok || wrong; });
      const last = tried[tried.length - 1]; if (last != null) tell(fb, m.ok ? 'ok' : 'no', q.options[last][1] || (m.ok ? 'Right.' : 'Not this one. Try another.'));
    };
    order.forEach(i => { const b = el('button', { type: 'button', class: 'opt', onclick: () => { if (m.ok) return; m.n = (m.n || 0) + 1; m.p = (m.p || []).concat(i); if (i === q.a) m.ok = 1; paint(); save(); if (m.ok) done(); } }, el('span', { class: 'mark' }), el('span', { html: mk(q.options[i][0]) })); bs.push([b, i]); list.append(b); });
    host.append(el('div', { class: 'q' }, q.ask ? el('p', { class: 'ask', html: mk(q.ask) }) : null, q.pic ? q.pic() : null, list, fb)); paint(); if (m.ok) done(true);
  };

  /* ---------- a question with a number ----------
     q: { ask, ans, unit, tol or abs, sci (asks for a power of ten), traps, hint, steps, say } */
  const number = (host, q, m, done, o) => {
    o = o || {}; const fb = feedback(), a = el('input', { type: 'text', inputmode: q.sci ? 'text' : 'decimal', autocomplete: 'off', 'aria-label': (o.label ? L.plain(o.label) + ', ' : '') + 'your answer' + (q.unit ? ' in ' + L.plain(q.unit) : '') }), b = q.sci ? el('input', { type: 'text', autocomplete: 'off', class: 'exp', 'aria-label': 'power of ten' }) : null;
    const line = el('div', { class: 'num' }, a, b ? [el('span', { class: 'times', html: '\u00d7\u00a010' }), b] : sign(a), q.unit ? el('span', { class: 'unit', html: mk(q.unit) }) : null), go = btn('Check', () => check()), how = btn('Show me how', () => { m.shown = 1; paint(); save(); done(); }, 'quiet'), sol = el('div', {});
    const paint = say => {
      if (m.v) { a.value = m.v[0]; if (b) b.value = m.v[1] || ''; }
      const end = m.ok || m.shown; [a, b].forEach(i => { if (i) i.readOnly = !!end; }); go.hidden = !!end; how.hidden = !!end || (m.n || 0) < 2 || !q.steps; line.className = 'num' + (m.ok ? ' ok' : m.n && !m.shown ? ' no' : '');
      sol.innerHTML = ''; if (m.shown && !m.ok) { tell(fb, 'info', 'The answer is <b>' + (q.sci ? L.sci(q.ans) : L.num(q.ans)) + (q.unit ? ' ' + q.unit : '') + '</b>. This is how you get it:'); showSteps(sol, q.steps); } else if (m.ok) tell(fb, 'ok', q.say || 'Right.'); else if (say) tell(fb, 'no', say);
    };
    const check = () => {
      if (m.ok || m.shown) return; let v = L.read(a.value); if (v != null && b && b.value.trim()) { const e = L.read(b.value); v = e == null || Math.abs(e) > 300 ? null : v * Math.pow(10, e); }
      if (v == null) { tell(fb, 'no', a.value.trim() ? 'That does not look like a number. Type digits only, such as ' + (q.sci ? '1.25' : '3.4') + '.' : 'Type your answer first.'); a.focus(); return; }
      m.n = (m.n || 0) + 1; m.v = [a.value.trim(), b ? b.value.trim() : '']; const r = L.judge(v, q); if (r.ok) m.ok = 1;
      paint((r.say || 'Not yet.') + (r.say ? '' : q.hint ? ' ' + q.hint : ' Look at the formula again and check each number you put in.')); save(); if (m.ok) done(); else a.select();
    };
    [a, b].forEach(i => i && i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } }));
    host.append(el('div', { class: 'q' + (o.cls ? ' ' + o.cls : '') }, q.ask ? el('p', { class: 'ask', html: mk(q.ask) }) : null, q.pic ? q.pic() : null, el('div', { class: 'answer' }, line, go, how), fb, sol)); paint(); if (m.ok || m.shown) done(true);
  };
  const question = (host, q, m, done, id, o) => (q.options ? choice(host, q, m, done, id) : number(host, q, m, done, o));
  L.question = question; L.ui = { btn, feedback, tell, showSteps, sign };

  /* ---------- the parts of a stop ---------- c = { m: what is saved, save, done(), stop, i } */
  const head = (host, title) => host.append(el('h2', { text: title }));
  const inner = host => { const d = el('div', { class: 'col' }); host.append(d); return d; };

  R.recall = (host, b, c) => { const d = inner(host); head(d, 'Warm-up'); if (b.from) d.append(el('p', { class: 'from', text: b.from })); question(d, b.q, c.m.q0 = c.m.q0 || {}, c.done, c.id); };

  R.guess = (host, b, c) => {
    const d = inner(host); head(d, b.title || 'Guess first'); d.append(el('p', { class: 'ask big', html: mk(b.ask) }));
    const list = el('div', { class: 'opts' + (b.options[0].pic ? ' pics' : ''), role: 'group', 'aria-label': 'Your guess' }), after = el('p', { class: 'after', 'aria-live': 'polite' });
    const paint = () => { [...list.children].forEach((n, i) => { n.className = 'opt' + (c.m.g === i ? ' picked' : ''); n.setAttribute('aria-pressed', String(c.m.g === i)); n.disabled = c.m.g != null; n.querySelector('.mark').innerHTML = c.m.g === i ? '<i></i>' : ''; }); after.textContent = c.m.g != null ? 'Your guess is saved. Now find out.' : 'A wrong guess costs nothing, and guessing first helps you remember what you find.'; };
    b.options.forEach((q, i) => list.append(el('button', { type: 'button', class: 'opt', onclick: () => { c.m.g = i; paint(); c.save(); c.done(); } }, el('span', { class: 'mark' }), q.pic ? el('span', { class: 'pic' }, q.pic()) : null, el('span', { html: mk(q.t) }))));
    d.append(list, after); paint(); if (c.m.g != null) c.done(true);
  };
  /* What became of the guess, shown at the top of the explanation. */
  const verdict = (d, c) => {
    const g = c.stop.blocks.slice(0, c.i).reverse().find(q => q.t === 'guess'), m = g && c.st.b[g.key]; if (!m || m.g == null) return; const o = g.options[m.g], hit = m.g === g.a;
    d.append(el('div', { class: 'verdict' + (hit ? ' hit' : '') }, el('p', { class: 'was', html: 'You guessed: \u201c' + mk(o.t).replace(/\.$/, '') + '.\u201d' }), el('p', { html: mk(o.say) })));
  };

  R.lab = (host, b, c) => {
    const d = el('div', { class: 'wide' }); host.append(d); d.append(el('h2', { text: b.title }), el('p', { class: 'intro', html: mk(b.intro) }));
    c.m.lab = c.m.lab || {}; const lab = new L.Lab(d, unit.sims[b.sim], { memo: c.m.lab, save: c.save, task: (n, of) => { c.foot(); if (n >= of) c.done(); } });
    if (lab.tasks.length && lab.tasks.every(t => lab.memo.t[t.id])) c.done(true);
  };

  R.text = (host, b, c) => { const d = inner(host); head(d, b.title); if (b.verdict) verdict(d, c); (b.body || []).forEach(p => { if (typeof p === 'function') p(d, c); else d.append(el('div', { class: 'prose', html: mk(p) })); }); };

  R.example = (host, b, c) => {
    const d = inner(host); head(d, b.title); d.append(el('p', { class: 'ask', html: mk(b.ask) })); const list = el('ol', { class: 'steps' }), more = btn('Show the next step', () => { c.m.s = (c.m.s || 0) + 1; paint(true); c.save(); if (c.m.s >= b.steps.length) c.done(); });
    const paint = just => { const n = c.m.s || 0; list.textContent = ''; b.steps.slice(0, n).forEach((s, i) => list.append(el('li', { class: just && i === n - 1 ? 'just' : '' }, el('p', { html: mk(s[0]) }), s[1] ? el('div', { class: 'eq', html: mk(s[1]) }) : null))); more.hidden = n >= b.steps.length; more.textContent = n ? 'Show the next step' : 'Show the first step'; };
    d.append(list, el('div', { class: 'answer' }, more)); list.setAttribute('aria-live', 'polite'); paint(); if ((c.m.s || 0) >= b.steps.length) c.done(true);
  };

  R.faded = (host, b, c) => {
    const d = inner(host); head(d, b.title || 'Your turn'); d.append(el('p', { class: 'ask', html: mk(b.ask) })); let left = b.lines.length;
    b.lines.forEach((q, i) => { let was = false; const row = el('div', { class: 'blank-row' }, el('p', { html: mk(q.line) })); d.append(row); number(row, q, c.m['q' + i] = c.m['q' + i] || {}, quiet => { if (was) return; was = true; if (!--left) c.done(quiet); }, { label: q.line }); });
  };

  /* Problems with new numbers every time. need = how many have to come out right. */
  R.practice = (host, b, c) => {
    const d = inner(host), need = b.need || 2, m = c.m; head(d, b.title || 'Practice'); if (L.boardLink && !c.stop.last && c.stop.blocks.find(q => q.t === 'practice') === b) { const way = L.boardLink(unit, c.stop); if (way) d.append(way); } m.log = m.log || []; m.k = m.k || 0; const line = el('p', { class: 'from' }), box = el('div', {}), next = el('div', { class: 'answer' }); d.append(line, box, next);
    const right = () => m.log.filter(q => q && q.ok).length;
    const paint = quiet => { const n = right(); line.textContent = n >= need ? 'Done: ' + n + ' right.' : 'Get ' + need + ' right. You have ' + n + ' so far. The numbers are your own, so they differ from your classmates\u2019.'; if (n >= need) c.done(quiet); };
    const show = quiet => {
      box.textContent = ''; next.textContent = ''; const q = b.make(L.dice(W.seed + '|' + c.id + '|' + m.k), m.k), s = m.log[m.k] = m.log[m.k] || {};
      const end = q2 => { paint(q2); next.textContent = ''; next.append(btn(right() >= need ? 'One more, for practice' : 'Next problem', () => { m.k++; c.save(); show(); const i = box.querySelector('input,button'); if (i) i.focus({ preventScroll: true }); }, right() >= need ? 'quiet' : '')); };
      question(box, q, s, end, c.id + m.k); paint(quiet);
    };
    show(true);
  };

  R.check = (host, b, c) => { const d = inner(host); head(d, b.title || 'Check yourself'); if (b.intro) d.append(el('p', { class: 'from', html: mk(b.intro) })); let left = b.qs.length; b.qs.forEach((q, i) => { let was = false; question(d, q, c.m['q' + i] = c.m['q' + i] || {}, quiet => { if (was) return; was = true; if (!--left) c.done(quiet); }, c.id + i); }); };

  /* Tap the things in order. items: [name, value shown when placed] from first to last */
  R.order = (host, b, c) => {
    const d = inner(host), m = c.m, n = b.items.length; head(d, b.title); d.append(el('p', { class: 'ask', html: mk(b.ask) })); const got = el('ol', { class: 'placed' }), pool = el('div', { class: 'pool' }), fb = feedback(); d.append(got, pool, fb); m.at = m.at || 0;
    const mixed = L.dice(W.seed + '|' + c.id).mix(b.items.map((_, i) => i));
    const paint = () => { got.textContent = ''; b.items.slice(0, m.at).forEach(q => got.append(el('li', {}, el('b', { html: mk(q[0]) }), el('span', { html: mk(q[1]) })))); pool.textContent = ''; mixed.filter(i => i >= m.at).forEach(i => pool.append(btn(L.plain(b.items[i][0]), () => { if (i === m.at) { m.at++; tell(fb, '', ''); if (m.at === n) { tell(fb, 'ok', b.say); c.done(); } } else { m.miss = (m.miss || 0) + 1; tell(fb, 'no', b.miss); } paint(); c.save(); }))); };
    paint(); if (m.at >= n) { tell(fb, 'ok', b.say); c.done(true); }
  };

  /* Put each statement in its box. cats: names; items: [statement, number of the right box, why] */
  R.sort = (host, b, c) => {
    const d = inner(host); head(d, b.title); d.append(el('p', { class: 'ask', html: mk(b.ask) })); let left = b.items.length;
    b.items.forEach((q, i) => {
      const m = c.m['s' + i] = c.m['s' + i] || {}, fb = feedback(), bs = b.cats.map((t, k) => btn(t, () => { if (m.ok) return; m.n = (m.n || 0) + 1; m.p = k; if (k === q[1]) { m.ok = 1; left--; } paint(); c.save(); if (!left) c.done(); }, 'cat'));
      const paint = () => { bs.forEach((n, k) => { n.classList.toggle('ok', !!m.ok && k === q[1]); n.classList.toggle('no', !m.ok && m.p === k); n.disabled = !!m.ok; n.setAttribute('aria-pressed', String(m.p === k)); }); if (m.ok) tell(fb, 'ok', q[2]); else if (m.p != null) tell(fb, 'no', b.miss || 'Not that one. Think again.'); };
      d.append(el('div', { class: 'sort-row' }, el('p', { html: mk(q[0]) }), el('div', { class: 'cats', role: 'group', 'aria-label': L.plain(q[0]) }, bs), fb)); if (m.ok) left--; paint();
    });
    if (!left) c.done(true);
  };

  R.book = (host, b, c) => {
    const d = inner(host); head(d, 'Find it in the book');
    d.append(el('div', { class: 'book' }, el('p', { html: b.secs.length > 1 ? 'Read these sections now. You have seen it work, so the text will make more sense:' : 'Read this section now. You have seen it work, so the text will make more sense:' }), el('ul', { class: 'links' }, b.secs.map(s => el('li', {}, el('a', { href: 'https://openstax.org/books/college-physics-2e/pages/' + L.book[s][1], target: '_blank', rel: 'noopener', html: '<b>' + s + '</b> ' + L.book[s][0] + L.icon.out + '<span class="sr"> (opens OpenStax in a new tab)</span>' })))), el('p', { class: 'look', text: 'While you read, look for:' }), el('ul', {}, b.look.map(s => el('li', { html: mk(s) })))));
    question(d, b.q, c.m.q0 = c.m.q0 || {}, c.done, c.id);
  };

  /* In your own words, then compare. */
  R.tell = (host, b, c) => {
    const d = inner(host), m = c.m; head(d, 'Say it in your own words'); const id = c.id.replace(/\W/g, '-'), t = el('textarea', { rows: 4, id, oninput: () => { m.a = t.value; c.save(); } }), fb = feedback(), box = el('div', {}), go = btn('Compare with a good answer', () => { if ((m.a || '').trim().split(/\s+/).filter(Boolean).length < 12) { tell(fb, 'no', 'Write a little more first. Two or three sentences are enough, and nobody grades the grammar.'); t.focus(); return; } m.open = 1; show(); c.save(); c.done(); });
    d.append(el('label', { class: 'ask', for: id, html: mk(b.ask) }), t, el('div', { class: 'answer' }, go), fb, box); t.value = m.a || '';
    const show = () => { go.hidden = true; tell(fb, '', ''); box.textContent = ''; m.c = m.c || {}; box.append(el('div', { class: 'model' }, el('p', { class: 'was', text: 'One good answer:' }), el('p', { html: mk(b.model) }), el('p', { class: 'look', text: 'Tick what your own answer says. You can still improve it above.' }), b.points.map((p, i) => { const k = el('input', { type: 'checkbox', onchange: () => { m.c[i] = k.checked ? 1 : 0; c.save(); } }); k.checked = !!m.c[i]; return el('label', { class: 'point' }, k, el('span', { html: mk(p) })); }))); };
    if (m.open) { show(); c.done(true); }
  };

  /* A few open questions without a model answer. items: the questions */
  R.reflect = (host, b, c) => {
    const d = inner(host), m = c.m; head(d, b.title); m.r = m.r || {}; const full = () => b.items.every((_, i) => (m.r[i] || '').trim().split(/\s+/).filter(Boolean).length >= 4), fb = feedback();
    b.items.forEach((q, i) => { const id = c.id.replace(/\W/g, '-') + i, t = el('textarea', { rows: 3, id, oninput: () => { m.r[i] = t.value; c.save(); if (m.kept) go.hidden = false; } }); t.value = m.r[i] || ''; d.append(el('div', { class: 'reflect' }, el('label', { class: 'ask', for: id, html: mk(q) }), t)); });
    const go = btn(b.button || 'Keep these answers', () => { if (!full()) { tell(fb, 'no', 'Write at least a few words for each question.'); return; } m.kept = 1; tell(fb, 'ok', b.say || 'Saved. Both answers go into your report.'); c.save(); c.done(); }); d.append(el('div', { class: 'answer' }, go), fb);
    if (m.kept) { tell(fb, 'ok', b.say || 'Saved. Both answers go into your report.'); c.done(true); }
  };
  L.parts = R;

  /* ---------- names of the parts, for the progress strip ---------- */
  const NAMES = { recall: 'Warm-up', guess: 'Guess', lab: 'Experiment', text: 'What happened', example: 'Worked example', faded: 'Your turn', practice: 'Practice', check: 'Check yourself', order: 'Put in order', sort: 'Sort', book: 'Find it in the book', tell: 'Your own words', reflect: 'Looking back' };
  const nameOf = b => b.nav || (b.t === 'text' || b.t === 'lab' || b.t === 'order' ? b.title : NAMES[b.t]) || b.title;

  /* ---------- the frame ---------- */
  const go = hash => { if (location.hash === hash || (!hash && !location.hash)) route(); else location.hash = hash; };
  const bar = (title, n) => {
    const menu = el('details', { class: 'menu' }, el('summary', { 'aria-label': 'More' }, el('span', { html: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1.8"/><circle cx="10" cy="10" r="1.8"/><circle cx="16" cy="10" r="1.8"/></svg>' })), el('div', {}, btn('My report', () => go('#report'), 'item'), L.openCatch && L.catches[unit.id] ? [btn('Catch the professor', () => go('#catch'), 'item'), btn('My report: catch the professor', () => go('#catch-report'), 'item')] : null, unit.short ? null : [['Race the professor', 'race.html'], ['Raise your hand', 'ask.html']].map(([t, f]) => btn(t, () => { location.href = f; }, 'item')), L.sets && L.sets[unit.id] ? [btn('End-of-chapter questions', () => go('#questions'), 'item'), btn('My report: questions', () => go('#questions-report'), 'item')] : null, btn('Save a copy of my work', L.saveCopy, 'item'), btn('Open a saved copy', L.openCopy, 'item'), btn(unit.short ? 'Start the review over' : 'Start the ' + kind() + ' over', L.startOver, 'item')));
    return el('header', { class: 'bar' }, el('a', { class: 'home', href: '#', html: L.icon.back + '<span>' + tag() + '</span>' }), el('p', { class: 'bar-title' }, n ? el('b', { text: n, 'data-word': word() }) : null, el('span', { text: title })), el('span', { class: 'saved', role: 'status' }), btn('Formulas', L.formulas, 'quiet'), menu);
  };
  L.frame = { bar, tag: () => tag(), kind: () => kind(), go: h => go(h) };
  document.addEventListener('click', e => { document.querySelectorAll('.menu[open]').forEach(m => { if (!m.contains(e.target) || e.target.closest('.item')) m.open = false; }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.menu[open]').forEach(m => { m.open = false; m.querySelector('summary').focus(); }); });

  L.formulas = () => {
    const d = el('dialog', { class: 'sheet', 'aria-label': 'Formulas' }); const shut = btn('Close', () => d.close());
    d.append(el('div', { class: 'sheet-head' }, el('h2', { text: unit.short ? 'All formulas' : 'Formulas for ' + here() }), shut), unit.formulas.some(g => g.unit) ? el('p', { class: 'jumps' }, 'Unit ', unit.formulas.filter(g => g.unit).map(g => btn(String(g.unit), () => { const n = d.querySelector('#f' + g.unit); d.scrollTop += n.getBoundingClientRect().top - d.getBoundingClientRect().top - 66; }, 'quiet'))) : '',
      ...unit.formulas.map(g => el('section', { id: g.unit ? 'f' + g.unit : null }, el('h3', { html: mk(g.title) }), el('dl', {}, g.rows.map(r => el('div', {}, el('dt', { html: mk(r[0]) }), el('dd', { html: mk(r[1]) })))))));
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal();
  };

  const scrollTo = (node, smooth) => { const y = node.getBoundingClientRect().top + scrollY - 66; window.scrollTo({ top: Math.max(0, y), behavior: smooth && !L.calm() && L.speed === 1 ? 'smooth' : 'auto' }); };

  const openStop = stop => {
    const st = stateOf(stop.id), n = stop.blocks.length, nodes = [], feet = [], idx = unit.stops.indexOf(stop); document.title = stop.title + ' | ' + tag();
    const strip = el('nav', { class: 'strip', 'aria-label': 'Parts of this stop' }), flow = el('div', { class: 'flow' });
    app.append(bar(stop.title, stop.n == null ? '' : String(stop.n)), strip, el('main', { style: '--c:' + L.tint(stop.nm) }, el('section', { class: 'title' }, el('div', { class: 'col' }, stop.n == null ? null : el('p', { class: 'no', text: String(stop.n) }), el('h1', { text: stop.title }), el('p', { class: 'why', text: stop.why }), el('p', { class: 'meta', text: (stop.secs ? 'OpenStax ' + stop.secs.join(' and ') + ', ' : '') + 'about ' + stop.min + ' minutes' }))), flow));
    const paintStrip = () => { strip.textContent = ''; stop.blocks.forEach((b, i) => { const open = i <= st.at, ok = st.done[b.key]; strip.append(el('button', { type: 'button', class: ok ? 'lit' : open ? 'open' : '', disabled: !open, 'aria-label': 'Part ' + (i + 1) + ': ' + nameOf(b) + (ok ? ', done' : ''), title: nameOf(b), style: '--c:' + L.tint(stop.nm), onclick: () => { scrollTo(nodes[i], true); nodes[i].focus({ preventScroll: true }); } })); }); };
    const foot = i => {
      const f = feet[i]; if (!f) return; f.textContent = ''; nodes[i].classList.toggle('now', i === st.at && i < n - 1); if (i !== st.at || i === n - 1) return; const b = stop.blocks[i], ok = st.done[b.key] || b.t === 'text';
      const on = () => { if (b.t === 'text') st.done[b.key] = 1; st.at = i + 1; save(); foot(i); add(i + 1); paintStrip(); ending(); scrollTo(nodes[i + 1], true); nodes[i + 1].focus({ preventScroll: true }); };
      f.append(el('div', { class: b.t === 'lab' ? 'wide' : 'col' }, ok ? btn(b.go || (stop.blocks[i + 1].t === 'lab' ? 'Open the experiment' : 'Continue'), on, 'solid next') : btn(b.skip || 'Skip for now', on, 'quiet next')));
    };
    const add = i => {
      const b = stop.blocks[i], sec = el('section', { class: 'blk b-' + b.t + (b.t === 'lab' ? ' lab' : ''), tabindex: '-1', id: 'part' + (i + 1) }), body = el('div', {}), f = el('div', { class: 'foot' }); sec.append(body, f); flow.append(sec); nodes[i] = sec; feet[i] = f;
      const c = { m: st.b[b.key] = st.b[b.key] || {}, st, stop, i, id: stop.id + '.' + b.key, save, foot: () => foot(i), done: quiet => { if (st.done[b.key]) return; st.done[b.key] = 1; if (!quiet) save(); paintStrip(); foot(i); ending(); } };
      R[b.t](body, b, c); foot(i);
    };
    /* the end of the stop */
    const end = el('section', { class: 'end' });
    const ending = () => {
      end.textContent = ''; if (st.at < n - 1) return; const last = stop.blocks[n - 1]; if (last.t === 'text') st.done[last.key] = 1; const t = L.tally(stop), open = stop.blocks.map((b, i) => [b, i]).filter(([b]) => !st.done[b.key]); if (open.length === 1 && open[0][1] === n - 1) return;
      const nx = unit.next ? unit.next(stop, W) : unit.stops[idx + 1]; if (t.finished && !st.fin) { st.fin = Date.now(); save(); }
      end.append(el('div', { class: 'col' }, t.finished ? el('h2', { text: stop.last ? 'You made it' : stop.n == null ? 'That is done' : t.done < t.parts ? 'You may leave this unit out' : word() + ' ' + stop.n + ' is done' }) : el('h2', { text: 'Almost done' }), t.finished ? el('p', { class: 'gist', html: mk(stop.gist) }) : el('p', {}, 'Still open: ', open.map(([b, i], k) => [k ? ', ' : '', el('button', { type: 'button', class: 'link', onclick: () => { scrollTo(nodes[i], true); nodes[i].focus({ preventScroll: true }); } }, nameOf(b))]), '.'),
        t.q ? el('p', { class: 'score', text: 'Questions right on the first try: ' + t.first + ' of ' + t.q + '. Right in the end: ' + t.right + '.' }) : null,
        el('div', { class: 'answer' }, stop.last ? [btn('Open my report', () => go('#report'), t.finished ? 'solid' : ''), L.sets && L.sets[unit.id] ? btn('End-of-chapter questions', () => go('#questions')) : null] : nx ? btn(nameOfStop(nx), () => go('#' + nx.id), t.finished ? 'solid' : '') : null, btn(unit.short ? 'Overview' : 'All stops', () => go(''), 'quiet'), stop.last && t.finished && after() ? el('a', { class: 'btn quiet', href: '../' + after().id + '/index.html', text: 'Next: ' + nextName() }) : null)));
    };
    st.at = Math.min(st.at, n - 1); for (let i = 0; i <= st.at; i++) add(i); app.lastChild.append(end); paintStrip(); ending(); if (st.at > 0 && !st.fin) requestAnimationFrame(() => scrollTo(nodes[st.at])); else window.scrollTo(0, 0);
    /* time spent: only while the page is in view and the student has done something in the last two minutes */
    let act = Date.now(); const alive = () => { act = Date.now(); }; ['pointerdown', 'keydown', 'scroll', 'input'].forEach(e => window.addEventListener(e, alive, { passive: true }));
    tick = setInterval(() => { if (!document.hidden && Date.now() - act < 120000) { st.time += 5; if (st.time % 30 === 0 && W.first) write(); } }, 5000);
  };

  /* Safari, and every browser on an iPhone or iPad, may delete what a page has saved after seven days without a visit. */
  const forgets = () => { const a = navigator.userAgent; return /iPhone|iPad|iPod/.test(a) || (/AppleWebKit/.test(a) && !/Chrome|Chromium|Android/.test(a)); };

  const HOW = 'Every stop has the same rhythm. You make a guess, run the experiment, solve a few problems that tell you at once what went wrong, find one thing in the book, and explain the idea in your own words.',
    KEPT = 'Stop whenever you like. Your work stays in this browser, so come back on the same device and in the same browser. When all stops are done, save your report as a PDF and hand it in on Blackboard.';
  const openHome = () => {
    document.title = (unit.short ? '' : tag() + ': ') + unit.title; const all = unit.stops, ts = all.map(L.tally), next = (unit.next ? unit.next(null, W) : all.find((s, i) => !ts[i].finished)) || all[all.length - 1], begun = ts.some(t => t.begun);
    const pic = el('div', { class: 'hero-pic' }), done = ts.filter(t => t.finished).length;
    const row = s => { const t = ts[all.indexOf(s)], left = t.parts - t.done; return el('li', { class: t.finished ? 'lit' : t.begun ? 'open' : '', style: '--c:' + L.tint(s.nm) }, el('a', { href: '#' + s.id }, el('span', { class: 'lamp', 'aria-hidden': 'true' }), el('span', { class: 'num-big', text: s.n == null ? '' : String(s.n) }), el('span', { class: 'what' }, el('b', { text: s.title }), el('span', { text: s.why })), el('span', { class: 'state' }, el('span', { text: s.secs ? 'OpenStax ' + s.secs.join(', ') : s.about || 'Everything together' }), el('span', { class: 'how', text: (unit.mark && unit.mark(s, t, W)) || (t.finished ? 'Done' : t.begun ? left + ' of ' + t.parts + ' parts left' : 'About ' + s.min + ' min') })))); };
    app.append(el('main', { class: 'front' }, el('section', { class: 'hero' }, el('div', { class: 'hero-in' }, el('div', { class: 'hero-text' }, el('a', { class: 'up', href: '../index.html', html: L.icon.back + '<span>All chapters</span>' }), el('h1', {}, el('span', { text: unit.over || tag() }), ' ' + unit.title), el('p', { text: unit.lead }), el('div', { class: 'answer' }, btn(done === all.length ? 'Open my report' : begun ? 'Continue: ' + (next.n == null ? next.title : word().toLowerCase() + ' ' + next.n) : unit.start || 'Start with stop 1', () => go(done === all.length ? '#report' : '#' + next.id), 'solid'), done && done < all.length ? el('span', { class: 'done-line', text: done + ' of ' + all.length + ' done' }) : null)), pic)),
      L.boardTeaser && L.boardTeaser(unit), L.catchTeaser && L.catchTeaser(unit), L.playTeaser(unit.id, ''), el('section', { class: 'map' }, el('div', { class: 'map-in' }, el('div', { class: 'how-box' }, el('h2', { text: 'How it works' }), el('p', { text: unit.how || HOW }), el('p', { text: unit.saveNote || KEPT }), forgets() && done < all.length ? el('p', {}, 'This browser can delete saved work when you stay away for more than a week. Before a longer break, ', el('button', { type: 'button', class: 'link', onclick: L.saveCopy }, 'save a copy'), '.') : null, el('p', {}, btn('My report', () => go('#report')), ' ', btn('Formulas', L.formulas, 'quiet'))), el('div', {}, unit.groups.map(g => el('section', {}, el('h2', { text: g.title }), el('ol', { class: 'stops' }, g.ids.map(id => all.find(s => s.id === id)).filter(Boolean).map(row))))))), L.setTeaser && L.setTeaser(unit)),
      el('footer', { class: 'foot-page' }, el('div', { class: 'map-in' }, after() ? el('p', { class: 'after-unit' }, 'After this ' + (unit.short ? 'review' : kind()) + ': ', el('a', { href: '../' + after().id + '/index.html', text: nextName() })) : null, el('p', { html: 'Read along in <a href="https://openstax.org/details/books/college-physics-2e" target="_blank" rel="noopener">OpenStax College Physics 2e</a>, which is free online.' }), el('p', {}, 'Your work is saved in this browser and is not sent anywhere. ', el('button', { type: 'button', class: 'link', onclick: L.saveCopy }, 'Save a copy'), ' or ', el('button', { type: 'button', class: 'link', onclick: L.openCopy }, 'open a saved copy'), ' to move to another computer.'), el('p', { class: 'owner', html: L.ownerLine('../') }))));
    unit.hero(pic); L.pauseButton(pic); window.scrollTo(0, 0);
  };
  /* A picture that keeps moving can be stopped. pic.run comes from L.scene. */
  L.pauseButton = pic => { if (!pic.run || L.calm()) return; const b = el('button', { type: 'button', class: 'pause', 'aria-label': 'Stop the moving picture', html: L.icon.pause, onclick: () => { const on = !!pic.still; pic.run(on); b.innerHTML = on ? L.icon.pause : L.icon.play; b.setAttribute('aria-label', on ? 'Stop the moving picture' : 'Let the picture move'); } }); pic.append(b); };
  /* What comes after this one: for a unit the next unit of the course or the review, for a chapter the next chapter of the book. */
  /* a chapter that is not a unit of the course says only the topic of the next one: "Unit 3" after "Chapter 3" would be confusing */
  const nextName = () => kind() === 'unit' ? L.unitName(after()) : after().title;
  const after = () => { const l = (L.course || []).filter(x => !x.soon); if (unit.short) return null; return (kind() === 'unit' ? l.find(x => x.n === unit.n + 1) || l.find(x => x.id === 'review') : l.filter(x => x.c > unit.c).sort((a, b) => a.c - b.c)[0]) || null; };

  /* ---------- copies of the work ---------- */
  L.ask = (title, text, yes, no) => new Promise(ok => { const d = el('dialog', { class: 'ask-box' }, el('h2', { text: title }), el('p', { text }), el('div', { class: 'answer' }, btn(yes, () => d.close('yes'), 'solid'), no ? btn(no, () => d.close('no')) : null)); d.addEventListener('close', () => { ok(d.returnValue === 'yes'); d.remove(); }); document.body.append(d); d.showModal(); });
  L.saveCopy = () => { write(); const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ kind: 'physics-lesson-work', work: W })], { type: 'application/json' })), download: tag() + (unit.short ? '' : ' lesson') + (W.name ? ' - ' + W.name.replace(/[\\/:*?"<>|]/g, '') : '') + '.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  L.openCopy = () => { const f = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { let w = null; try { w = JSON.parse(await f.files[0].text()); } catch (e) { /* handled below */ } f.remove(); if (!w || w.kind !== 'physics-lesson-work' || !w.work || w.work.unit !== unit.id) { L.ask('That file could not be opened', 'Choose a file that was saved here with \u201cSave a copy of my work\u201d.', 'OK'); return; } if (W.first && !(await L.ask('Replace the work on this computer?', 'Opening the copy replaces what is saved in this browser for ' + here() + '.', 'Open the copy', 'Cancel'))) return; W = Object.assign(fresh(), w.work); write(); route(); } }); document.body.append(f); f.click(); };
  L.startOver = async () => { if (await L.ask(unit.short ? 'Start the review over?' : 'Start the whole ' + kind() + ' over?', 'This clears your answers ' + (unit.short ? '' : 'and experiments ') + 'in ' + here() + '. It cannot be undone.', 'Clear everything', 'Keep my work')) { const keep = { name: W.name, course: W.course }; W = Object.assign(fresh(), keep); L.store.remove(key()); go(''); } };
  L.save = () => save();

  /* ---------- which page ---------- */
  const route = () => {
    clearInterval(tick); (L.labs || []).forEach(q => q.close()); L.labs = []; document.querySelectorAll('dialog').forEach(d => d.close()); app.textContent = ''; const id = location.hash.slice(1), stop = unit.stops.find(s => s.id === id);
    if (stop) openStop(stop); else if (/^board(\/|$)/.test(id) && L.openBoard && L.boards[unit.id]) L.openBoard(app, unit, id.slice(6)); else if (id === 'catch-report' && L.openCatchReport && L.catches[unit.id]) L.openCatchReport(app, unit, W); else if (/^catch(\/|$)/.test(id) && L.openCatch && L.catches[unit.id]) L.openCatch(app, unit, id.slice(6)); else if (id === 'questions' && L.openSet && L.sets[unit.id]) L.openSet(app, unit); else if (id === 'questions-report' && L.openSetReport && L.sets[unit.id]) L.openSetReport(app, unit, W); else if (id === 'report') { document.title = 'My report | ' + tag(); app.append(bar('My report', '')); L.report(app, unit, W); window.scrollTo(0, 0); } else { openHome(); return; }
    app.append(el('footer', { class: 'foot-page foot-owner no-print' }, el('div', { class: 'col' }, el('p', { class: 'owner', html: L.ownerLine('../') }))));
  };
  L.route = () => route();
  L.begin = id => {
    unit = L.units[id]; app = document.getElementById('app'); const old = L.store.get(key()); W = Object.assign(fresh(), old && old.v === 1 ? old : {});
    /* how many tasks each experiment has, counted once without drawing it */
    unit.stops.forEach(s => s.blocks.forEach(b => { if (b.t === 'lab') L.taskCount[b.sim] = (unit.sims[b.sim]({ v: {}, memo: { t: {} }, hit() {}, set() {}, note() {}, say() {}, save() {}, wake() {}, enable() {}, drawTasks() {}, rnd: Math.random }).tasks || []).length; }));
    /* the colors of the strip run from red to violet, unless a stop brings its own */
    const SPECTRUM = [660, 622, 592, 572, 530, 500, 482, 455, 420]; unit.stops.forEach((s, i, a) => { if (s.nm == null) s.nm = SPECTRUM[Math.round(i * (SPECTRUM.length - 1) / Math.max(1, a.length - 1))]; });
    window.addEventListener('hashchange', route); window.addEventListener('pagehide', () => { if (timer) write(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && timer) write(); }); route();
  };
})();
