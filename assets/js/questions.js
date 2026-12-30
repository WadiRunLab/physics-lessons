/* Physics Lessons: the questions at the end of a chapter. Everybody gets the same questions, but every student has numbers of their own.
   Each answer is graded at once, and the points go into a report of its own.

   L.sets['unit-3'] = [{ id: 'cloth', level: 1, kind: 'concept', title: 'The tablecloth trick',
     make: r => ({                                                     r.pick(list), r.step(low, high, step): the numbers of this student
       ask: 'the situation, with all numbers',
       fig: { w: 340, h: 190, alt: 'the picture in words', draw: p => { ... } },       a sketch with the pen of the whiteboard
       options: [['text', 'why', optional drawing], ...], a: 1,                        for kind: 'concept'
       parts: [{ ask, ans, unit, pts, sci, abs, size, traps }], hint, steps: [['words', 'a line of the board'], ...],       numbers
                                                                                        traps: [[wrong number, 'what the student hears', 1 if it may lie as close as 5.5%], ...]
       write: { ask, pts, keys: ['...', '...'], model: '...' } }) }, ...]              an answer in words
   given: { m, F }                                                                 the numbers that the student sees, only for the tests
   level: 1 easy, 2 moderate, 3 hard, 4 challenging. */
(function () {
  'use strict';
  const L = window.L, el = L.el, mk = L.mk, I = L.ink; if (!I) return; L.sets = L.sets || {};
  const LEVEL = ['', 'Easy', 'Moderate', 'Hard', 'Challenging'], KIND = { concept: 'Concept', number: 'Numbers', written: 'In your own words' }, WORTH = [0, 1, 2, 3, 5];
  /* An answer counts when it is within 5% of the exact one. Every typical mistake has to be farther off than that: L.setMake draws the numbers until this is so. */
  const TOL = .05, TRIES = 3, WORDS = 15, NUM = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen'.split(' ');
  const arr = a => a == null ? [] : Array.isArray(a) ? a : [a], half = x => Math.round(x * 2) / 2, pts = x => String(half(x)), points = x => pts(x) + (half(x) === 1 ? ' point' : ' points'), letter = i => String.fromCharCode(97 + i), cap = s => s[0].toUpperCase() + s.slice(1);

  /* ---------- what is saved ---------- W.set[id] = { k: which numbers, log: [{ p: [part], end }], c: choices, w: words } */
  const all = () => { const W = L.work(); return W.set = W.set || {}; }, memo = q => all()[q.id] = all()[q.id] || { k: 0, log: [] };
  /* fair numbers: no typical mistake is close to the right answer, and no two mistakes with different messages are close to each other */
  /* a third entry in a mistake means: it lies only 5.5 to 8% off, and that is all right */
  const traps = x => arr(x.traps).map(([v, say, near]) => [x.size ? Math.abs(v) : v, say, near]);
  const fair = d => arr(d.parts).every(x => { const t = traps(x); return t.every(([v, say, near], i) => (x.abs != null ? Math.abs(v - x.ans) > 2 * x.abs : Math.abs(v / x.ans - 1) > (near ? .055 : .08)) && t.slice(i + 1).every(([w, other]) => other === say || Math.abs(v - w) > .025 * Math.max(Math.abs(v), Math.abs(w)))); });
  /* is the number v right for the part x of the question d, and if not, what does the student hear? */
  L.setJudge = (d, x, v) => {
    const u = x.size ? Math.abs(v) : v, t = traps(x); if (x.abs != null ? Math.abs(u - x.ans) <= x.abs : L.near(u, x.ans, x.tol || TOL)) return { ok: true };
    /* 9.80 is so close to 10 that a forgotten g looks like a wrong power of ten */
    if (x.ans && !t.some(q => L.near(u, q[0], .012)) && L.near(u * 9.8, x.ans, .012) && /9\.80 m/.test(JSON.stringify(d.steps))) return { say: 'You left out *g*, which is 9.80 m/s^{2}.' };
    const r = L.judge(u, Object.assign({}, x, { tol: .02, traps: t }));
    /* a whole number, or two notes that are nearly equal: a near miss has nothing to do with rounding */
    return x.abs != null && /rounded too early/.test(r.say || '') ? { ok: false } : r;
  };
  const sums = d => arr(d.parts).map(x => x.ans).join(), cache = {};
  L.setMake = (q, key, old) => { let d; for (let z = 0; z < 60; z++) { d = q.make(L.dice(key + (z ? '|' + z : ''))); d.draws = z + 1; if (fair(d) && !(old || []).includes(sums(d))) return d; } d.draws = 99; return d; };
  /* the numbers of this student. k: 0 at first, then 1, 2, ... for every time with new numbers */
  const made = (q, k) => { const key = L.work().seed + '|set|' + q.id + '|' + (k || 0); return cache[key] = cache[key] || L.setMake(q, key, q.kind === 'concept' ? [] : Array.from({ length: k || 0 }, (_, i) => sums(made(q, i)))); };
  L.setMade = made;
  /* points of one part: all of them for the first two tries, half for the third */
  const earned = (x, s) => s && s.ok ? (s.n < TRIES ? x.pts : x.pts / 2) : 0;
  const finished = (d, g) => !!g && (g.end || arr(d.parts).every((x, i) => { const s = (g.p || [])[i]; return s && (s.ok || s.out); }));
  /* { got, of, own: points that the student has given for the written answer, done, begun } */
  const score = q => {
    const m = (L.work().set || {})[q.id], of = WORTH[q.level], r = { got: 0, of, own: 0, done: false, begun: false }; if (!m) return r; const d = made(q, m.k), g = m.log[m.k];
    if (q.kind === 'concept') { const c = m.c || {}, n = (c.p || []).length; r.begun = n > 0; r.done = !!(c.ok || c.out); r.got = c.ok ? (n === 1 ? of : of / 2) : 0; return r; }
    if (d.parts) { r.got = Math.max(0, ...m.log.map((l, k) => { const a = d.parts.reduce((t, x, i) => t + earned(x, (l && l.p || [])[i]), 0); return k ? a / 2 : a; })); r.begun = m.log.some(l => l && (l.p || []).some(s => s && s.n)); }
    if (d.write) { const w = m.w || {}; if (w.open) r.own = d.write.pts * d.write.keys.filter((_, i) => (w.t || {})[i]).length / d.write.keys.length; r.got += r.own; r.begun = r.begun || !!w.a; }
    r.done = (!d.parts || m.k > 0 || finished(d, g)) && (!d.write || !!(m.w || {}).open); r.got = half(r.got); return r;
  };
  L.setScore = unit => { const l = L.sets[unit.id]; if (!l) return null; const s = l.map(score), sum = k => s.reduce((a, x) => a + x[k], 0); return { got: sum('got'), of: sum('of'), own: half(sum('own')), done: s.filter(x => x.done).length, begun: s.filter(x => x.begun).length, n: l.length }; };

  /* ---------- a sketch ---------- */
  const ink = (g, marks, lw) => marks.forEach(a => { const p = a.p; g.strokeStyle = g.fillStyle = a.c; if (a.n < .6) { g.beginPath(); g.arc(p[0][0], p[0][1], lw * .66 * a.w, 0, 7); g.fill(); return; } g.lineWidth = lw * a.w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.stroke(); });
  const figure = (f, most) => {
    const cv = el('canvas', { role: 'img', 'aria-label': f.alt || '' }), host = el('div', { class: 'set-fig' }, cv); let was = 0;
    const paint = () => { const W = host.clientWidth; if (!W || W === was || !host.isConnected) return; was = W; const k = Math.min(most || 1.2, W / f.w), d = Math.max(2, window.devicePixelRatio || 1), g = cv.getContext('2d'); cv.width = Math.round(f.w * k * d); cv.height = Math.round(f.h * k * d); cv.style.width = Math.round(f.w * k) + 'px'; cv.style.height = Math.round(f.h * k) + 'px'; g.setTransform(k * d, 0, 0, k * d, 0, 0); const p = new I.Pen('set'); f.draw(p); ink(g, p.out, 1.9); };
    const o = new ResizeObserver(paint); o.observe(host); L.labs = (L.labs || []).concat({ close: () => o.disconnect() }); requestAnimationFrame(paint); return host;
  };
  L.setFigure = figure;

  /* ---------- the parts of a question ---------- c = { q, d: what make() gave, m: what is saved, save(), paint() } */
  const inUnit = x => x.unit ? (/^[%\u00b0]/.test(x.unit) ? '' : ' ') + x.unit : '', value = x => (x.sci ? L.sci(x.ans) : L.num(x.ans)) + inUnit(x);
  /* one number: three tries, all points for the first two, half for the third */
  const number = (host, c, x, i, many) => {
    const g = c.m.log[c.m.k] = c.m.log[c.m.k] || {}, s = (g.p = g.p || [])[i] = g.p[i] || {}, { feedback, tell, btn, sign } = L.ui, fb = feedback(), name = many ? 'part ' + letter(i) + ', ' : '';
    const a = el('input', { type: 'text', inputmode: x.sci ? 'text' : 'decimal', autocomplete: 'off', 'aria-label': name + 'your answer' + (x.unit ? ' in ' + L.plain(x.unit) : '') }), b = x.sci ? el('input', { type: 'text', autocomplete: 'off', class: 'exp', 'aria-label': name + 'power of ten' }) : null;
    const line = el('div', { class: 'num' }, a, b ? [el('span', { class: 'times', html: '\u00d7\u00a010' }), b] : sign(a), x.unit ? el('span', { class: 'unit', html: mk(x.unit) }) : null), go = btn('Check', () => check()), left = el('span', { class: 'left' });
    const paint = say => {
      if (s.v) { a.value = s.v[0]; if (b) b.value = s.v[1] || ''; } const end = s.ok || s.out || g.end, n = TRIES - (s.n || 0), gave = c.m.k ? .5 : 1;
      [a, b].forEach(e => { if (e) e.readOnly = !!end; }); go.hidden = !!end; left.textContent = end ? '' : n === 1 ? 'Last try, for half of the points' : n === TRIES ? (many ? points(x.pts * gave) + ', ' + NUM[TRIES] : cap(NUM[TRIES])) + ' tries' : cap(NUM[n]) + ' tries left'; line.className = 'num' + (s.ok ? ' ok' : s.n ? ' no' : '');
      if (s.ok) { const v = Math.abs(L.read(s.v[0])) * (b && s.v[1] ? Math.pow(10, L.read(s.v[1])) : 1), off = x.abs == null && Math.abs(v / Math.abs(x.ans) - 1) > .012; tell(fb, 'ok', (off ? 'Close enough, so it counts. More exactly, it is ' + value(x) + '.' : x.say || 'Right.') + ' <span class="plus">' + '+' + points(earned(x, s) * gave) + '</span>'); }
      else if (s.out || g.end) tell(fb, 'info', (s.out ? 'That was the last try. ' : '') + 'The answer is <b>' + value(x) + '</b>.'); else if (say) tell(fb, 'no', say);
    };
    const check = () => {
      if (s.ok || s.out || g.end) return; let v = L.read(a.value); if (v != null && b && b.value.trim()) { const e = L.read(b.value); v = e == null || Math.abs(e) > 300 ? null : v * Math.pow(10, e); }
      if (v == null) { tell(fb, 'no', a.value.trim() ? 'That does not look like a number. Type digits only, such as ' + (x.sci ? '1.25' : '3.4') + '.' : 'Type your answer first.'); a.focus(); return; }
      if (s.v && s.v[0] === a.value.trim() && (!b || s.v[1] === b.value.trim())) { tell(fb, 'no', 'You have tried this number already.'); return; }
      s.n = (s.n || 0) + 1; s.v = [a.value.trim(), b ? b.value.trim() : '']; const r = L.setJudge(c.d, x, v); if (r.ok) s.ok = 1; else if (s.n >= TRIES) s.out = 1;
      paint(r.say || 'Not yet.' + (c.d.hint ? ' The hint may help.' : ' Go through your steps again.')); c.save(); c.paint(); if (!s.ok && !s.out) a.select();
    };
    [a, b].forEach(e => e && e.addEventListener('keydown', k => { if (k.key === 'Enter') { k.preventDefault(); check(); } }));
    host.append(el('div', { class: 'set-part set-num', 'data-u': L.plain((x.unit || '').replace(/\^\{(-?\d+)\}/g, (_, n) => L.up(n))) }, x.ask ? el('p', { class: 'ask', html: (many ? '<b>(' + letter(i) + ')</b> ' : '') + mk(x.ask) }) : null, el('div', { class: 'answer' }, line, go, left), fb)); paint();
  };

  /* answers to choose from: two tries */
  const choice = (host, c) => {
    const d = c.d, m = c.m.c = c.m.c || { p: [] }, order = d.fixed ? d.options.map((_, i) => i) : L.dice(L.work().seed + '|set|' + c.q.id).mix(d.options.map((_, i) => i)), fb = L.ui.feedback(), pics = d.options.some(o => o[2]), left = c.left, list = el('div', { class: 'opts' + (pics ? ' pics two' : ''), role: 'group', 'aria-label': 'Answers' }), bs = [];
    const paint = () => {
      const end = m.ok || m.out; bs.forEach(([b, i]) => { const right = end && i === d.a, wrong = m.p.includes(i) && i !== d.a; b.className = 'opt' + (right ? ' ok' : wrong ? ' no' : ''); b.querySelector('.mark').innerHTML = right ? L.icon.tick : wrong ? L.icon.no : '<b>' + letter(order.indexOf(i)).toUpperCase() + '</b>'; b.disabled = end || wrong; });
      const last = m.p[m.p.length - 1]; left.textContent = end ? '' : m.p.length ? 'One more try, for half of the points' : 'Two tries';
      if (last != null) L.ui.tell(fb, m.ok ? 'ok' : m.out ? 'info' : 'no', mk(d.options[last][1]) + (m.ok ? ' <span class="plus">+' + points(score(c.q).got) + '</span>' : m.out ? '<div class="then"><b>The right answer is ' + letter(order.indexOf(d.a)).toUpperCase() + '.</b> ' + mk(d.options[d.a][1].replace(/^Right\.\s*/, '')) + '</div>' : ''));
    };
    order.forEach((i, k) => { const o = d.options[i], b = el('button', { type: 'button', class: 'opt', onclick: () => { if (m.ok || m.out) return; m.p = m.p.concat(i); if (i === d.a) m.ok = 1; else if (m.p.length > 1) m.out = 1; c.save(); paint(); c.paint(); } }, el('span', { class: 'mark' }), o[2] ? figure({ w: d.pic[0], h: d.pic[1], alt: L.plain(o[0]), draw: o[2] }, 1.3) : null, o[2] ? el('span', { class: 'sr', html: mk(o[0]) }) : el('span', { html: mk(o[0]) })); bs.push([b, i]); list.append(b); });
    host.append(list, fb); paint();
  };

  /* an answer in words: the student compares it with a good one and ticks what it has. The instructor reads it in the report. */
  const words = (host, c, i) => {
    const w = c.d.write, m = c.m.w = c.m.w || {}, id = 'set-' + c.q.id, t = el('textarea', { rows: 5, id, oninput: () => { m.a = t.value; c.save(); } }), fb = L.ui.feedback(), after = el('div', {}), much = el('span', { class: 'left', text: points(w.pts) }), count = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
    const go = L.ui.btn('Compare with a good answer', async () => { if (count(m.a) < WORDS) { L.ui.tell(fb, 'no', 'Write a little more first. Two or three full sentences are enough.'); t.focus(); return; } if (!(await L.ask('Is your answer finished?', 'After you have seen the good answer, you cannot change yours anymore.', 'Show me the good answer', 'Keep writing'))) return; m.open = 1; c.save(); paint(); c.paint(); });
    const paint = () => {
      t.value = m.a || ''; t.readOnly = !!m.open; go.hidden = much.hidden = !!m.open; after.textContent = ''; if (!m.open) return; L.ui.tell(fb, '', ''); m.t = m.t || {}; const sum = el('p', { class: 'left' }), put = () => { const n = w.keys.filter((_, k) => m.t[k]).length; sum.textContent = n + ' of ' + w.keys.length + ' ideas: ' + pts(w.pts * n / w.keys.length) + ' of ' + points(w.pts) + '. Your instructor reads your answer and can change this.'; };
      after.append(el('div', { class: 'model' }, el('p', { class: 'was', text: 'One good answer:' }), el('p', { html: mk(w.model) }), el('p', { class: 'look', text: 'Tick what your own answer says. Be honest, that is how you learn from it.' }), w.keys.map((s, k) => { const x = el('input', { type: 'checkbox', onchange: () => { m.t[k] = x.checked ? 1 : 0; c.save(); put(); c.paint(); } }); x.checked = !!m.t[k]; return el('label', { class: 'point' }, x, el('span', { html: mk(s) })); }), sum)); put();
    };
    host.append(el('div', { class: 'set-part' }, el('label', { class: 'ask', for: id, html: (i ? '<b>(' + letter(i) + ')</b> ' : '') + mk(w.ask) }), t, el('div', { class: 'answer' }, go, i ? much : null), fb, after)); paint();
  };

  /* ---------- one question ---------- */
  const card = (q, no, ctx) => {
    const m = memo(q), sec = el('section', { class: 'set-q lev' + q.level, id: 'q' + no, tabindex: '-1', 'aria-label': 'Question ' + no + ': ' + q.title }), state = el('span', { class: 'set-got' });
    const build = () => {
      const d = made(q, m.k), c = { q, d, m, left: el('span', { class: 'left' }), save: ctx.save, paint: () => { look(); foot(); ctx.paint(); } }, body = el('div', { class: 'set-body' }), sol = el('div', {}), hint = el('div', {}), row = el('div', { class: 'answer' }); sec.textContent = '';
      const look = () => { const s = score(q); state.textContent = s.done ? pts(s.got) + ' of ' + points(s.of) : points(s.of); state.className = 'set-got' + (s.done ? s.got >= s.of ? ' full' : s.got ? ' some' : ' none' : ''); };
      const text = el('div', { class: 'set-text' }, el('p', { class: 'ask', html: mk(d.ask) }));
      body.append(d.fig ? el('div', { class: 'set-two' }, text, figure(d.fig)) : text);
      if (q.kind === 'concept') choice(body, c); else { arr(d.parts).forEach((x, i) => number(body, c, x, i, d.parts.length + (d.write ? 1 : 0) > 1)); }
      const foot = () => {
        row.textContent = sol.textContent = ''; if (!d.parts) { if (d.hint && !score(q).done) hintButton(); if (q.kind === 'concept' && !score(q).done) row.append(c.left); return; } const l = m.log[m.k], end = finished(d, l), s = score(q);
        if (!end) { if (d.hint) hintButton(); row.append(L.ui.btn('Show me the solution', async () => { if (await L.ask('Look at the solution?', 'After that, you cannot earn more points with these numbers. You can try the question again with new numbers, for up to half of the points.', 'Show the solution', 'Keep trying')) { m.log[m.k].end = 1; ctx.save(); build(); ctx.paint(); } }, 'quiet')); return; }
        sol.append(el('details', { class: 'more set-sol', open: !d.parts.every((x, i) => ((l.p || [])[i] || {}).ok) }, el('summary', { text: 'Solution, step by step' }), el('ol', { class: 'worked' }, d.steps.map(([a, b]) => el('li', {}, el('p', { html: mk(a) }), ...arr(b).map(z => el('div', { class: 'eq', html: mk(I.html(z)).replace(/\s*\u2192\s*/g, '\u2002\u2192\u2002') })))))));
        const of = d.parts.reduce((t, x) => t + x.pts, 0), now = Math.max(0, ...m.log.map((z, k) => { const a = d.parts.reduce((t, x, i) => t + earned(x, (z && z.p || [])[i]), 0); return k ? a / 2 : a; }));
        if (now < of / 2) row.append(L.ui.btn('Try it again with new numbers', () => { m.k++; m.log[m.k] = {}; ctx.save(); build(); ctx.paint(); sec.focus({ preventScroll: true }); const y = sec.getBoundingClientRect().top + scrollY - 118; window.scrollTo({ top: y, behavior: L.calm() || L.speed !== 1 ? 'auto' : 'smooth' }); }), el('span', { class: 'left', text: 'for up to half of the points' }));
      };
      const hintButton = () => { if (!m.hint) row.append(L.ui.btn('Hint', e => { m.hint = 1; ctx.save(); showHint(); e.currentTarget.remove(); }, 'quiet')); }, showHint = () => { L.ui.tell(hint, 'info', '<b>Hint.</b> ' + mk(d.hint)); };
      sec.append(el('header', {}, el('span', { class: 'num-big', text: String(no) }), el('div', { class: 'set-name' }, el('h3', { text: q.title }), el('p', {}, chip(q.level), el('span', { class: 'set-kind', text: d.parts && d.write ? 'Numbers and words' : KIND[q.kind] }), m.k ? el('span', { class: 'set-kind', text: 'New numbers' }) : null)), state), body);
      const own = el('div', { class: d.parts ? 'set-own' : '' }); if (d.write) words(own, c, arr(d.parts).length); if (d.parts || !d.write) sec.append(hint, row, sol, own); else sec.append(own, hint, row, sol);
      if (m.hint && d.hint && !score(q).done) showHint(); look(); foot();
    };
    build(); return sec;
  };
  const chip = n => el('span', { class: 'lv lev' + n }, el('i'), el('i'), el('i'), el('i'), el('span', { text: LEVEL[n] }));

  /* ---------- the page ---------- */
  L.openSet = (app, unit) => {
    const list = L.sets[unit.id], name = 'Questions for ' + (L.frame.kind() === 'unit' ? 'unit ' + unit.n : 'chapter ' + unit.c), strip = el('nav', { class: 'set-bar', 'aria-label': 'Questions' }), sum = el('span', { class: 'set-sum', role: 'status' }), of = list.reduce((a, q) => a + WORTH[q.level], 0); document.title = name + ' | ' + unit.title;
    const paint = () => { const t = L.setScore(unit); sum.innerHTML = '<b>' + pts(t.got) + '</b> of ' + pts(t.of) + '<span class="wide-only"> points</span>'; [...strip.querySelectorAll('button')].forEach((b, i) => { const s = score(list[i]); b.className = s.done ? s.got >= s.of ? 'full' : s.got ? 'some' : 'none' : s.begun ? 'open' : ''; b.setAttribute('aria-label', 'Question ' + (i + 1) + (s.done ? ', done, ' + pts(s.got) + ' of ' + points(s.of) : s.begun ? ', begun' : '')); }); last.hidden = !t.begun && !t.done; tail.textContent = t.done === t.n ? 'All questions are done. Save your report as a PDF and hand it in on Blackboard.' : t.done + ' of ' + t.n + ' questions are done. You can come back later, everything is saved in this browser.'; };
    const jump = i => { const n = app.querySelector('#q' + (i + 1)), y = n.getBoundingClientRect().top + scrollY - 118; window.scrollTo({ top: Math.max(0, y), behavior: L.calm() || L.speed !== 1 ? 'auto' : 'smooth' }); n.focus({ preventScroll: true }); };
    const tail = el('p', {}), last = el('section', { class: 'set-end no-print' }, el('div', { class: 'col' }, el('h2', { text: 'Your points' }), tail, el('div', { class: 'answer' }, L.ui.btn('Open my report', () => L.frame.go('#questions-report'), 'solid'))));
    strip.append(el('div', { class: 'set-nums' }, list.map((q, i) => el('button', { type: 'button', style: '--l:var(--l' + q.level + ')', onclick: () => jump(i) }, String(i + 1)))), sum);
    /* the start page shows the points, too: it finds them here, because it does not know the questions */
    const ctx = { save: () => { const t = L.setScore(unit); L.work().pts = [t.got, t.of, t.done, t.n]; L.save(); }, paint }, groups = [1, 2, 3, 4].map(n => [n, list.map((q, i) => [q, i + 1]).filter(([q]) => q.level === n)]).filter(([, l]) => l.length), flow = el('div', { class: 'set-flow' });
    groups.forEach(([n, l]) => flow.append(el('h2', { class: 'set-level' }, chip(n), el('span', { text: points(WORTH[n]) + (l.length > 1 ? ' each' : '') })), ...l.map(([q, i]) => card(q, i, ctx))));
    /* the number of the question in the middle of the screen gets a ring, and on a phone the row moves with it */
    const row = strip.firstChild, seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const b = row.children[+e.target.id.slice(1) - 1], old = row.querySelector('[aria-current]'); if (old) old.removeAttribute('aria-current'); b.setAttribute('aria-current', 'true'); if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: L.calm() ? 'auto' : 'smooth' }); }), { rootMargin: '-40% 0px -59% 0px' });
    L.labs = (L.labs || []).concat({ close: () => seen.disconnect() }); flow.querySelectorAll('.set-q').forEach(q => seen.observe(q));
    app.append(L.frame.bar(name, ''), strip, el('main', { class: 'set-page' }, el('section', { class: 'title' }, el('div', { class: 'col' }, el('h1', { text: 'End-of-chapter questions' }), el('p', { class: 'why', text: cap(NUM[list.length]) + ' questions for ' + L.frame.tag() + ', ' + unit.title + ', from easy to challenging. Every answer is graded right away.' }), el('p', { class: 'meta', text: pts(of) + ' points in all' }))),
      el('div', { class: 'col' }, el('details', { class: 'more set-rules' }, el('summary', { text: 'How the points work' }), el('ul', {}, ['Everybody gets the same questions, but each student has different numbers.', 'A number counts as right when it is within 5% of the exact answer. A few questions need a closer answer, and then they say so. The sign and the power of ten have to be right. Keep three digits while you work.', 'For a number you have three tries. The first two are worth full points, the third one half.', 'When you choose from four answers, you have two tries. The second one is worth half of the points.', 'Hints cost nothing.', 'After you have seen a solution, you can try the question again with new numbers, for up to half of the points.', 'Some answers you write in your own words. You compare them with a good answer and tick what you have. Your instructor reads them in your report.'].map(t => el('li', { text: t }))), el('p', {}, L.ui.btn('Print the questions', () => window.print(), 'quiet')))), flow), last); paint(); window.scrollTo(0, 0);
  };

  /* ---------- the way to the questions ---------- */
  L.setTeaser = unit => {
    const l = L.sets[unit.id]; if (!l) return null; const t = L.setScore(unit), n = [1, 2, 3, 4].map(k => l.filter(q => q.level === k).length);
    return el('section', { class: 'set-teaser' }, el('div', { class: 'map-in' }, el('a', { class: 'set-in', href: '#questions' }, el('span', { class: 'set-words' }, el('b', { text: 'End-of-chapter questions' }), el('span', { text: cap(NUM[l.length]) + ' questions with drawings, from easy to challenging. You see at once what is right, and you can collect up to ' + points(t.of) + '.' })), el('span', { class: 'set-count' }, n.map((k, i) => k ? el('span', {}, chip(i + 1), el('span', { text: String(k) })) : null)), el('span', { class: 'btn solid', text: t.done === t.n ? 'Done: ' + pts(t.got) + ' of ' + points(t.of) : t.begun ? pts(t.got) + ' of ' + points(t.of) + '. Go on' : 'Open the questions' }))));
  };
  L.setLine = unit => { const t = L.sets[unit.id] && (L.work().set ? L.setScore(unit) : null); return t && t.begun ? 'End-of-chapter questions: ' + pts(t.got) + ' of ' + points(t.of) + ', ' + t.done + ' of ' + t.n + ' done.' : null; };

  /* ---------- the report ---------- */
  L.openSetReport = (app, unit, W) => {
    const list = L.sets[unit.id], t = L.setScore(unit), title = 'Questions, ' + L.frame.tag() + ': ' + unit.title; document.title = 'My report: questions | ' + L.frame.tag(); app.append(L.frame.bar('My report: questions', ''));
    const paper = L.reportPage(app, W, { title, kind: 'set-report', file: L.frame.tag() + ' questions', intro: t.done < t.n ? 'You have done ' + t.done + ' of ' + t.n + ' questions. You can look at your report now, and save it when all of them are done.' : 'All questions are done. Fill in your name, save the report as a PDF, and hand the file in on Blackboard.' });
    paper.append(el('p', { class: 'sum', html: '<b>' + pts(t.got) + ' of ' + points(t.of) + ' (' + Math.round(100 * t.got / t.of) + '%).</b> ' + t.done + ' of ' + t.n + ' questions done.' + (list.some(q => q.kind === 'written') ? ' ' + points(t.own) + ' of these come from the student\u2019s own check of the written answers below.' : '') }));
    const typed = (x, s) => s && s.v ? L.esc(s.v[0]) + (s.v[1] ? ' \u00d7 10<sup>' + L.esc(s.v[1]) + '</sup>' : '') : '\u2013', lab = (i, n) => n > 1 ? '(' + letter(i) + ')\u00a0' : '';
    paper.append(el('h3', { text: 'Question by question' }), L.table('Points for each question', ['Question', 'Level', 'My answer', 'Right answer', 'Tries', 'Points'], list.map((q, i) => {
      const m = (W.set || {})[q.id], s = score(q), d = made(q, m ? m.k : 0), no = (i + 1) + '. ' + q.title; if (!m || !s.begun) return [no, LEVEL[q.level], '\u2013', '\u2013', '\u2013', '0 of ' + s.of];
      if (q.kind === 'concept') { const c = m.c, x = c.p[c.p.length - 1], word = k => d.options[k][2] ? 'Diagram ' + String.fromCharCode(65 + L.dice(W.seed + '|set|' + q.id).mix(d.options.map((_, z) => z)).indexOf(k)) : d.options[k][0]; return [no, LEVEL[q.level], word(x), s.done ? x === d.a ? 'the same' : word(d.a) : 'not finished', String(c.p.length), pts(s.got) + ' of ' + s.of]; }
      const g = m.log[m.k] || {}, n = arr(d.parts).length, end = finished(d, g); return [no + (m.k ? ' <small>(with new numbers)</small>' : ''), LEVEL[q.level], arr(d.parts).map((x, k) => lab(k, n) + typed(x, (g.p || [])[k]) + (((g.p || [])[k] || {}).v ? inUnit(x) : '')).concat(d.write ? [(n ? '(' + letter(n) + ') ' : '') + 'in words, see below'] : []).join('<br>'), n ? (end ? d.parts.map((x, k) => lab(k, n) + value(x)).join('<br>') : 'not finished') : '\u2013', n ? d.parts.map((x, k) => String(((g.p || [])[k] || {}).n || '\u2013')).join(', ') : '\u2013', pts(s.got) + ' of ' + s.of];
    })));
    const said = list.map((q, i) => { const m = (W.set || {})[q.id], d = m && made(q, m.k); if (!m || !d.write || !((m.w || {}).a || '').trim()) return null; return el('div', { class: 'said' }, el('p', { html: (i + 1) + '. ' + q.title + ': ' + mk(d.write.ask) }), el('p', { text: m.w.a.trim() }), el('p', { class: 'tag', text: m.w.open ? 'The student\u2019s own check: ' + d.write.keys.filter((_, k) => (m.w.t || {})[k]).length + ' of ' + d.write.keys.length + ' ideas, ' + pts(score(q).own) + ' of ' + points(d.write.pts) + '.' : 'Not finished yet.' })); }).filter(Boolean);
    if (said.length) paper.append(el('h3', { text: 'In my own words' }), ...said); paper.append(el('p', { class: 'tag foot-line', text: 'Made with the WadiRunLab physics lessons.' })); L.reportFit(paper); window.scrollTo(0, 0);
  };
})();
