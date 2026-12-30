/* The kinds of parts that only the review has: a question with a single try, the quick check, what do you remember, the training, the test. */
(function () {
  'use strict';
  const L = window.L, el = L.el, mk = L.mk, R = L.parts, V = L.review, { btn, feedback, tell, showSteps, sign } = L.ui;
  const col = (host, title) => { const d = el('div', { class: 'col' }); host.append(d); if (title) d.append(el('h2', { text: title })); return d; };
  const right = q => q.options ? 'The right answer is: <b>' + mk(q.options[q.a][0]).replace(/[.?]$/, '') + '</b>.' : 'The answer is <b>' + (q.sci ? L.sci(q.ans) : L.num(q.ans)) + (q.unit ? ' ' + q.unit : '') + '</b>.';
  /* why it is right, for somebody who did not get it: the texts were written for the ones who did */
  const why = s => mk((s || '').replace(/^Right[.:] */, '').replace(/^Right, /, 'This is right, '));
  const typed = (q, v) => { let x = L.read((v || [])[0]); if (x != null && q.sci && (v[1] || '').trim()) { const e = L.read(v[1]); x = e == null || Math.abs(e) > 300 ? null : x * Math.pow(10, e); } return x; };
  /* is there an answer, and is it right? sets m.ok */
  const mark = (q, m) => { m.n = 1; if (q.options) { if (m.p === q.a) m.ok = 1; return; } const v = typed(q, m.v); if (v == null) return; const r = L.judge(v, q); if (r.ok) m.ok = 1; };
  const given = (q, m) => q.options ? m.p != null : typed(q, m.v) != null;
  Object.assign(V, { given, markIt: mark });

  /* One question, one try. o.exam: the answer is only kept and can be changed, nothing is said. m.end: closed, show what was right and why.
     m: { p: the picked option | v: what was typed, pass: "I do not know", ok, n, end } */
  V.ask = (host, q, m, o) => {
    const box = el('div', { class: 'q' }), fb = feedback(), sol = el('div', {}), say = [], end = () => !!m.end; let paint; host.append(box);
    if (q.ask) box.append(el('p', { class: 'ask', html: mk(q.ask) })); if (q.pic) box.append(q.pic());
    const close = pass => { if (end()) return; if (pass) { m.pass = 1; m.n = 1; } else mark(q, m); m.end = 1; paint(); o.done && o.done(); }, know = o.exam ? null : btn('I do not know', () => close(true), 'quiet');
    if (q.options) {
      const order = q.fixed ? q.options.map((_, i) => i) : L.dice(o.key).mix(q.options.map((_, i) => i)), list = el('div', { class: 'opts', role: 'group', 'aria-label': 'Answers' }), bs = order.map(i => { const b = el('button', { type: 'button', class: 'opt', onclick: () => { if (end()) return; m.p = i; if (o.exam) { paint(); o.change(); } else close(); } }, el('span', { class: 'mark' }), el('span', { html: mk(q.options[i][0]) })); list.append(b); return [b, i]; });
      paint = () => { bs.forEach(([b, i]) => { const e = end(), good = e && i === q.a, bad = e && i === m.p && i !== q.a; b.className = 'opt' + (good ? ' ok' : bad ? ' no' : !e && m.p === i ? ' picked' : ''); b.querySelector('.mark').innerHTML = good ? L.icon.tick : bad ? L.icon.no : !e && m.p === i ? '<i></i>' : ''; b.disabled = e; if (o.exam) b.setAttribute('aria-pressed', String(m.p === i)); }); if (end()) { tell(fb, m.ok ? 'ok' : 'no', (m.p != null ? q.options[m.p][1] : '') || (m.ok ? 'Right.' : 'No answer.')); if (!m.ok && !sol.firstChild) sol.append(el('p', { class: 'after', html: right(q) + ' ' + why(q.options[q.a][1]) })); } if (know) know.hidden = end(); };
      box.append(list, fb, sol, know ? el('div', { class: 'answer' }, know) : '');
    } else {
      /* in the test nobody says whether an answer is right, but the student has to know when it cannot be read */
      let odd = false; const warn = () => { const v = m.v || [], bad = !!(o.exam && v[0] && !v.some(s => /^[-\u2212+.]$/.test(s)) && typed(q, v) == null); if (bad !== odd) tell(fb, bad ? 'no' : '', bad ? 'That does not look like a number. Type digits only.' : ''); odd = bad; };
      const put = () => { m.v = [a.value.trim(), b ? b.value.trim() : '']; o.change && o.change(); warn(); }, a = el('input', { type: 'text', inputmode: q.sci ? 'text' : 'decimal', autocomplete: 'off', 'aria-label': 'your answer' + (q.unit ? ' in ' + L.plain(q.unit) : ''), oninput: put }), b = q.sci ? el('input', { type: 'text', autocomplete: 'off', class: 'exp', 'aria-label': 'power of ten', oninput: put }) : null, line = el('div', { class: 'num' }, a, b ? [el('span', { class: 'times', html: '\u00d7\u00a010' }), b] : sign(a), q.unit ? el('span', { class: 'unit', html: mk(q.unit) }) : null);
      const try1 = () => { if (typed(q, m.v) == null) { tell(fb, 'no', a.value.trim() ? 'That does not look like a number. Type digits only.' : 'Type your answer first, or choose \u201cI do not know\u201d.'); a.focus(); return; } close(); }, go = o.exam ? null : btn('Check', try1);
      [a, b].forEach(i => i && i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!o.exam && !end()) try1(); } }));
      if (m.v) { a.value = m.v[0]; if (b) b.value = m.v[1] || ''; warn(); }
      paint = () => { const e = end(); [a, b].forEach(i => { if (i) i.readOnly = e; }); if (go) go.hidden = know.hidden = e; line.className = 'num' + (e ? m.ok ? ' ok' : ' no' : ''); if (!e) return; const v = typed(q, m.v), j = !m.ok && v != null ? L.judge(v, q) : {}; tell(fb, m.ok ? 'ok' : 'no', m.ok ? q.say || 'Right.' : j.say || (v == null ? 'No answer.' : 'Not right.')); if (!m.ok && !sol.firstChild) { sol.append(el('p', { class: 'after', html: mk(right(q) + ' This is how you get it:') })); showSteps(sol, q.steps || [q.hint || '']); } };
      box.append(el('div', { class: 'answer' }, line, go, know), fb, sol);
    }
    paint(); return box;
  };
  /* small bars, one for each question: '' open, 'ok', 'no', 'has' an answer, 'at' the present one */
  V.dots = (n, state, label) => el('div', { class: 'dots', role: 'img', 'aria-label': label }, Array.from({ length: n }, (_, i) => el('i', { class: state(i) })));

  /* ---------- the quick check: two rounds through all units ---------- */
  R.scan = (host, b, c) => {
    const seed = L.work().seed, m = c.m, ids = V.ids, all = 2 * ids.length; m.log = m.log || []; m.k = Math.min(m.k || 0, all - 1);
    const d = col(host, b.title), head = el('p', { class: 'from' }), bars = el('div', {}), from = el('p', { class: 'from' }), box = el('div', {}), next = el('div', { class: 'answer' }), list = el('div', {}); d.append(head, bars, from, box, next, list);
    const ref = k => { const id = ids[k % ids.length], old = m.log[k]; if (old && V.make(old, 'x')) return old; return m.log[k] = V.pair(seed, id, 0, 0, L.dice(seed + '|scan|' + id).step(0, 1, 1))[k < ids.length ? 0 : 1]; };
    const done = () => m.log.filter(q => q && q.end).length, open = k => { for (let i = 1; i <= all; i++) { const j = (k + i) % all; if (!(m.log[j] && m.log[j].end)) return j; } return k; };
    const show = () => {
      const k = m.k, q = ref(k), id = ids[k % ids.length], first = k < ids.length; head.innerHTML = 'Question ' + (k + 1) + ' of ' + all + (first ? k ? '' : '. <b>Round 1: ideas.</b> No calculator needed.' : k > ids.length ? '' : '. <b>Round 2: problems.</b> Take paper and a calculator.'); from.innerHTML = '<b>' + V.name(id) + '</b>'; bars.textContent = ''; bars.append(V.dots(all, i => { const x = m.log[i]; return (x && x.end ? x.ok ? 'ok' : 'no' : '') + (i === k ? ' at' : ''); }, done() + ' of ' + all + ' answered'));
      box.textContent = next.textContent = ''; const after = () => { next.textContent = ''; if (done() < all) next.append(btn(k + 1 === ids.length ? 'Go on with round 2' : 'Next question', () => { m.k = open(k); c.save(); show(); const i = box.querySelector('input,button'); if (i) i.focus({ preventScroll: true }); }, 'solid')); else finish(); c.save(); };
      V.ask(box, V.make(q, seed + '|scan|' + k), q, { key: seed + '|scan|' + k, done: after }); if (q.end) after();
    };
    const finish = quiet => {
      const W = L.work(); list.textContent = ''; const rows = ids.map(id => [id, V.level(W, id)]).sort((a, z) => a[1] - z[1] || V.of(a[0]).n - V.of(z[0]).n), weak = rows.filter(r => r[1] < 2).length;
      list.append(el('div', { class: 'verdict' }, el('p', { html: weak ? 'Train <b>' + weak + ' of ' + ids.length + ' units</b>, from the top of this list. ' + (weak < ids.length ? 'The others are still in your head.' : 'Do not worry. Most of it comes back quickly.') : 'You answered everything right. Go on with the raindrop and the practice test, or train the units you feel least sure about.' })), el('ul', { class: 'links plan' }, rows.map(([id, n]) => el('li', {}, el('a', { href: V.link(id) }, el('span', { text: V.name(id) }), el('span', { class: 'lv lv' + n, text: V.levelName(n) }))))));
      if (!c.st.done[c.stop.blocks[c.i].key]) c.done(quiet);
    };
    show(); if (done() >= all) finish(true);
  };
  L.counts.scan = (b, m, add) => { for (let i = 0; i < 2 * V.ids.length; i++) add((m.log || [])[i]); };

  /* ---------- what do you remember? First out of the head, then the list ---------- */
  R.dump = (host, b, c) => {
    const d = col(host, 'What do you still remember?'), m = c.m, u = L.units[b.unit], ideas = u.stops.filter(s => !s.last), id = c.id.replace(/\W/g, '-'), t = el('textarea', { rows: 5, id, oninput: () => { m.a = t.value; c.save(); } }), fb = feedback(), box = el('div', {});
    const go = btn('Compare with the list', () => { if ((m.a || '').trim().split(/\s+/).filter(Boolean).length < 8) { tell(fb, 'no', 'Write at least eight words first. Half an idea is fine. Trying to remember is what makes it stick.'); t.focus(); return; } m.open = 1; show(); c.save(); c.done(); });
    d.append(el('label', { class: 'ask', for: id, text: 'Do not look anything up yet. Write down what comes to mind about \u201c' + u.title + '\u201d: ideas, experiments, formulas. A few words for each are enough.' }), t, el('div', { class: 'answer' }, go), fb, box); t.value = m.a || '';
    const show = () => {
      go.hidden = true; tell(fb, '', ''); m.c = m.c || {}; box.textContent = '';
      box.append(el('p', { class: 'look', text: 'These are the ideas of this unit. Tick the ones you had. \u201cSee it again\u201d opens the lesson, and the back button of your browser brings you back here.' }), el('ul', { class: 'recap' }, ideas.map(s => { const k = el('input', { type: 'checkbox', onchange: () => { m.c[s.id] = k.checked ? 1 : 0; c.save(); } }); k.checked = !!m.c[s.id]; return el('li', {}, el('label', { class: 'point' }, k, el('span', { html: mk(s.gist) })), el('a', { href: '../' + b.unit + '/index.html#' + s.id, html: 'See it again: ' + mk(s.title) + L.icon.on })); })),
        el('details', { class: 'more' }, el('summary', { text: 'Formulas of this unit' }), u.formulas.map(g => el('section', {}, el('h3', { text: g.title }), el('dl', {}, g.rows.map(r => el('div', {}, el('dt', { html: mk(r[0]) }), el('dd', { html: mk(r[1]) }))))))));
    };
    if (m.open) { show(); c.done(true); }
  };

  /* ---------- training: right at once fills two steps, with help one. What went wrong comes back with new numbers. ---------- */
  const FULL = 10;
  R.drill = (host, b, c) => {
    const d = col(host, 'Train'), m = c.m, seed = L.work().seed, pool = V.pool(b.unit), line = el('p', { class: 'from' }), bar = el('div', {}), box = el('div', {}), next = el('div', { class: 'answer' }); d.append(el('p', { class: 'to-board' }, el('span', { html: L.icon.play }), 'Forgot how it goes? ', el('a', { href: '../' + b.unit + '/index.html#board', text: 'Watch Prof. Hammouri solve problems from this unit' }), ' on the whiteboard, with voice.'), line, bar, box, next); m.log = m.log || []; m.pts = m.pts || 0;
    const plan = () => {
      /* it comes back after two others at the earliest, and never two of them in a row, so there is always something new in between */
      const n = m.log.length, k = m.log.filter(q => !q.again).length, due = n && m.log[n - 1].again ? -1 : m.log.findIndex((q, i) => q.miss && !q.back && i <= n - 3); if (due >= 0) { const q = m.log[due]; q.back = 1; return { u: q.u, s: q.s, b: q.b, k: q.k, i: q.i, again: 1 }; }
      return k % 2 ? V.idea(seed, b.unit, 1 + (k - 1) / 2) : V.sum(seed, b.unit, 1 + k / 2, L.dice(seed + '|drill|' + b.unit + n).step(0, 2, 1));
    };
    const paint = quiet => { line.textContent = m.pts >= FULL ? 'The bar is full. You can go on, or do one more.' : 'Right on the first try fills two steps, right on a later try fills one. Fill the bar.'; bar.textContent = ''; bar.append(V.dots(FULL, i => i < m.pts ? 'ok' : '', m.pts + ' of ' + FULL + ' steps')); if (m.pts >= FULL) c.done(quiet); };
    const show = () => {
      box.textContent = next.textContent = ''; const n = m.log.length - 1, cur = m.log[n], q = V.make(cur, seed + '|drill|' + b.unit + '|' + n), was = cur.end;
      if (cur.again) box.append(el('p', { class: 'after', text: q.options ? 'You had trouble with this question. Try it once more.' : 'You had trouble with this kind of question. Try it once more, with new numbers.' }));
      const end = quiet => { if (!cur.end) { cur.end = 1; const s = cur.q; m.pts = Math.min(FULL, m.pts + (s.ok ? s.n === 1 ? 2 : 1 : 0)); if (!(s.ok && s.n === 1)) cur.miss = 1; c.save(); } paint(quiet); next.textContent = ''; next.append(btn(m.pts >= FULL ? 'One more, for practice' : 'Next question', () => { m.log.push(plan()); c.save(); show(); const i = box.querySelector('input,button'); if (i) i.focus({ preventScroll: true }); }, m.pts >= FULL ? 'quiet' : '')); };
      L.question(box, q, cur.q = cur.q || {}, () => end(was), c.id + n); paint(true);
    };
    if (!m.log.length || !V.make(m.log[m.log.length - 1], 'x')) m.log.push(plan()); show();
  };
  L.counts.drill = (b, m, add) => { (m.log || []).filter(q => q.end).forEach(q => add(q.q)); };

  /* ---------- the practice test ---------- */
  R.exam = (host, b, c) => {
    const d = col(host, b.title), m = c.m, seed = L.work().seed, box = el('div', {}); d.append(box); m.runs = m.runs || []; let clock = 0; const mins = s => Math.max(1, Math.round(s / 60)) + ' min', open = () => m.runs.find(r => !r.end);
    const qOf = (r, i) => V.make(r.l[i], seed + '|exam|' + r.no + '|' + i), keyOf = (r, i) => seed + '|exam|' + r.no + '|' + i, top = () => { const y = d.getBoundingClientRect().top + scrollY - 80; if (scrollY > y) window.scrollTo(0, y); };
    /* one idea and one problem from each unit, or in the short test one of the two; mixed, because in the real test nobody tells you which unit a question belongs to */
    const begin = short => { const no = m.runs.length + 1, r = L.dice(seed + '|exam|' + no), l = []; V.ids.forEach((id, j) => { const [idea, sum] = V.pair(seed, id, 6 + no, 3 + no, r.step(0, 2, 1)); if (short) l.push((j + no) % 2 ? idea : sum); else l.push(idea, sum); }); m.runs.push({ no, l: r.mix(l), at: 0, secs: 0 }); c.save(); run(m.runs[no - 1]); top(); };
    const start = () => {
      box.textContent = ''; const old = m.runs.filter(r => r.end); if (old.length) box.append(L.table('Your tests', ['Test', 'Right', 'Score', 'Time'], old.map(r => [String(r.no), r.right + ' of ' + r.of, Math.round(100 * r.right / r.of) + '%', mins(r.secs)])), el('div', { class: 'answer' }, old.slice(-3).map(r => btn('Look at test ' + r.no, () => { result(r); top(); }, 'quiet'))));
      const n = V.ids.length; box.append(el('p', { class: 'ask', text: old.length ? 'Another one? The questions and the numbers will be different.' : 'Take a sheet of paper and a calculator, and do not look anything up. Open \u201cFormulas\u201d only if you may use a formula sheet in the real test. You can go back to earlier questions until you hand it in.' }), el('div', { class: 'answer' }, btn('Full exam: ' + 2 * n + ' questions, about 50 minutes', () => begin(false), 'solid'), btn('Short exam: ' + n + ' questions, about 25 minutes', () => begin(true))));
    };
    const run = r => {
      clearInterval(clock); box.textContent = ''; const head = el('p', { class: 'from' }), grid = el('div', { class: 'grid', role: 'group', 'aria-label': 'Questions' }), q = el('div', {}), nav = el('div', { class: 'answer' }), foot = el('div', { class: 'answer hand' }); box.append(head, grid, q, nav, foot); const n = r.l.length, has = i => V.given(qOf(r, i), r.l[i]);
      const time = () => { head.textContent = 'Question ' + (r.at + 1) + ' of ' + n + '. Time so far: ' + (r.secs < 60 ? 'less than a minute' : Math.floor(r.secs / 60) + ' min') + '.'; };
      const paint = () => { grid.textContent = ''; r.l.forEach((x, i) => grid.append(el('button', { type: 'button', class: (has(i) ? 'has' : '') + (x.flag ? ' flag' : '') + (i === r.at ? ' at' : ''), 'aria-label': 'Question ' + (i + 1) + (has(i) ? ', answered' : ', open') + (x.flag ? ', marked' : ''), 'aria-current': i === r.at ? 'true' : null, onclick: () => go(i) }, String(i + 1)))); const k = r.l.filter((_, i) => has(i)).length; foot.textContent = ''; foot.append(btn('Hand in', async () => { const f = r.l.filter(x => x.flag).length, many = z => z === 1 ? 'One question is' : z + ' questions are'; if ((k < n || f) && !(await L.ask('Hand it in now?', [k < n ? many(n - k) + ' still open. Open questions count as wrong.' : '', f ? many(f) + ' marked for later.' : ''].filter(Boolean).join(' '), 'Hand in', 'Keep working'))) return; hand(r); }, k === n ? 'solid' : ''), el('span', { class: 'done-line', text: k + ' of ' + n + ' answered' })); };
      const go = i => { r.at = i; c.save(); show(); top(); };
      const show = () => { time(); q.textContent = nav.textContent = ''; const x = r.l[r.at]; V.ask(q, qOf(r, r.at), x, { exam: 1, key: keyOf(r, r.at), change: () => { c.save(); paint(); } }); const flag = el('button', { type: 'button', class: 'btn quiet', 'aria-pressed': String(!!x.flag), onclick: () => { x.flag = x.flag ? 0 : 1; c.save(); flag.textContent = x.flag ? 'Remove the mark' : 'Mark for later'; flag.setAttribute('aria-pressed', String(!!x.flag)); paint(); } }, x.flag ? 'Remove the mark' : 'Mark for later'); nav.append(r.at ? btn('Back', () => go(r.at - 1)) : '', r.at < n - 1 ? btn('Next', () => go(r.at + 1), 'solid') : '', flag); paint(); };
      clock = setInterval(() => { if (!box.isConnected) { clearInterval(clock); return; } if (document.hidden) return; r.secs++; if (r.secs % 60 === 0) { time(); c.save(); } }, 1000); show();
    };
    const hand = r => { clearInterval(clock); r.by = {}; r.right = 0; r.of = r.l.length; r.l.forEach((x, i) => { const q = qOf(r, i); if (!V.given(q, x)) x.pass = 1; V.markIt(q, x); x.end = 1; const e = r.by[x.u] = r.by[x.u] || [0, 0]; e[1]++; if (x.ok) { e[0]++; r.right++; } }); r.end = Date.now(); c.save(); result(r); top(); c.done(); };
    const result = r => {
      box.textContent = ''; const bad = V.ids.filter(id => r.by[id] && r.by[id][0] < r.by[id][1]).sort((a, z) => r.by[a][0] / r.by[a][1] - r.by[z][0] / r.by[z][1]);
      box.append(el('p', { class: 'mark-big', html: '<b>' + r.right + ' of ' + r.of + '</b> right, ' + Math.round(100 * r.right / r.of) + '%' }), el('p', { class: 'from', text: 'Test ' + r.no + ', ' + mins(r.secs) + '.' }), r.right / r.of < .6 ? el('p', { text: 'This is what a practice test is for. Each unit below takes about 15 minutes to train.' }) : '', bad.length ? el('div', {}, el('p', { class: 'look', text: 'Go back to these units:' }), el('ul', { class: 'links plan' }, bad.map(id => el('li', {}, el('a', { href: V.link(id) }, el('span', { text: V.name(id) }), el('span', { class: 'lv lv' + (r.by[id][0] ? 1 : 0), text: r.by[id][0] + ' of ' + r.by[id][1] + ' right' })))))) : el('p', { text: 'Everything right. You are ready.' }), el('div', { class: 'answer' }, btn('Take another test', () => { start(); top(); }, 'solid')), el('h3', { class: 'part', text: 'All questions, with their solutions' }));
      const list = el('ol', { class: 'solved' }); r.l.forEach((x, i) => { const li = el('li', {}, el('p', { class: 'from', text: 'Question ' + (i + 1) + ', ' + V.name(x.u) })); list.append(li); }); box.append(list); [...list.children].forEach((li, i) => V.ask(li, qOf(r, i), r.l[i], { key: keyOf(r, i) }));
    };
    const cur = open(), ended = m.runs.filter(r => r.end); if (cur && !cur.l.some(x => !V.make(x, 'x'))) run(cur); else { if (cur) m.runs.splice(m.runs.indexOf(cur), 1); start(); } if (ended.length) c.done(true);
  };
  L.counts.exam = (b, m, add) => { const r = (m.runs || []).filter(x => x.end).pop(); if (r) r.l.forEach(add); };
})();
