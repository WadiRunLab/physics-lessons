/* Physics Lessons: the report a student saves as a PDF and hands in. A unit can add its own results with unit.report(host, work). */
(function () {
  'use strict';
  const L = window.L, el = L.el, mk = L.mk;
  const time = s => { const m = Math.round(s / 60); return m < 1 ? (s ? '1 min' : '\u2013') : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
  const day = t => new Date(t).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  L.table = (caption, heads, rows) => el('div', { class: 'scroll' }, el('table', {}, caption ? el('caption', { class: 'sr', text: caption }) : null, el('thead', {}, el('tr', {}, heads.map(h => el('th', { scope: 'col', html: mk(h) })))), el('tbody', {}, rows.map(r => el('tr', {}, r.map((v, i) => el(i ? 'td' : 'th', i ? { html: mk(v), 'data-h': L.plain(heads[i] || '') } : { scope: 'row', html: mk(v) })))))));

  /* The frame of every report: the name, the button that saves it, and the sheet of paper. o: title on the paper, file (name of the PDF), intro. Gives the paper. */
  L.reportPage = (app, W, o) => {
    const name = el('b', {}), course = el('b', {}), put = () => { name.textContent = W.name || 'not filled in'; course.textContent = W.course || 'not filled in'; };
    const field = (k, label, auto) => { const i = el('input', { type: 'text', autocomplete: auto, oninput: () => { W[k] = i.value.trim(); put(); L.save(); } }); i.value = W[k] || ''; return el('label', {}, el('span', { text: label }), i); };
    const print = () => { const t = document.title; document.title = o.file + ' report' + (W.name ? ' - ' + W.name : ''); window.print(); setTimeout(() => { document.title = t; }, 500); };
    const paper = el('article', { class: 'paper' }), intro = el('div', { class: 'no-print' }, el('p', { text: o.intro }),
      el('div', { class: 'fields' }, field('name', 'Your name', 'name'), field('course', 'Class or section', 'off')), el('div', { class: 'answer' }, el('button', { type: 'button', class: 'btn solid', onclick: print }, 'Save as PDF')),
      el('p', { class: 'after', text: 'Your print window opens. On a computer or an Android phone, choose \u201cSave as PDF\u201d as the printer. On an iPhone or iPad, tap the share button in the print window and choose \u201cSave to Files\u201d.' }));
    app.append(el('main', { class: 'report' + (o.kind ? ' ' + o.kind : '') }, el('h1', { text: 'My report' }), intro, paper)); put();
    paper.append(el('h2', { text: o.title }), el('div', { class: 'who' }, el('span', {}, 'Name: ', name), el('span', {}, 'Class: ', course), el('span', {}, 'Date: ', el('b', { text: day(W.last || Date.now()) })), el('span', {}, 'Work number: ', el('b', { text: String(W.seed).padStart(6, '0') })))); return paper;
  };
  /* a table that is too wide for the screen is shown as a list */
  L.reportFit = paper => { const fit = () => { if (!paper.isConnected) { window.removeEventListener('resize', fit); return; } paper.querySelectorAll('.scroll').forEach(s => { s.classList.remove('stack'); if (s.scrollWidth > s.clientWidth + 1) s.classList.add('stack'); }); }; fit(); window.addEventListener('resize', fit); };

  L.report = (app, unit, W) => {
    const all = unit.stops, ts = all.map(L.tally), sum = k => ts.reduce((a, t) => a + t[k], 0), fin = ts.filter(t => t.finished).length, saved = (s, b) => ((W.stops[s.id] || {}).b || {})[b.key] || {};
    const open = all.length - fin, paper = L.reportPage(app, W, { title: (unit.short ? '' : L.frame.tag() + ': ') + unit.title, file: L.frame.tag(), intro: open ? 'You have finished ' + fin + ' of ' + all.length + ' stops. You can look at your report now and save it when all of them are done.' : 'All stops are done. Fill in your name, save the report as a PDF, and hand the file in on Blackboard.' });

    paper.append(el('p', { class: 'sum', text: fin + ' of ' + all.length + ' stops finished. ' + (sum('tasks') ? sum('tasksDone') + ' of ' + sum('tasks') + ' experiment tasks. ' : '') + sum('first') + ' of ' + sum('q') + ' questions right on the first try, ' + sum('right') + ' right in the end. Time: ' + time(sum('time')) + '.' }));
    { const b = L.boardReport && L.boardReport(unit, W); if (b) paper.append(el('p', { class: 'board-line', text: b })); }
    { const b = L.catchLine && L.catchLine(unit); if (b) paper.append(el('p', { class: 'board-line', text: b })); }
    { const b = L.setLine && L.setLine(unit); if (b) paper.append(el('p', { class: 'board-line', text: b })); }
    if (!unit.short) paper.append(el('h3', { text: 'Stop by stop' }), L.table('Results for each stop', ['Stop', 'Parts done', 'Experiments', 'Right on first try', 'Right in the end', 'Time'], all.map((s, i) => { const t = ts[i]; return [(s.n == null ? '' : s.n + '. ') + s.title, t.done + ' of ' + t.parts, t.tasks ? t.tasksDone + ' of ' + t.tasks : '\u2013', t.first + ' of ' + t.q, t.right + ' of ' + t.q, time(t.time)]; })));
    if (unit.report) unit.report(paper, W);

    /* what the student wrote */
    const said = []; all.forEach(s => s.blocks.forEach(b => { const m = saved(s, b); if (b.t === 'tell' && (m.a || '').trim()) said.push(el('div', { class: 'said' }, el('p', { html: (s.n == null ? '' : s.n + '. ') + mk(b.ask) }), el('p', { text: m.a.trim() }), m.open ? el('p', { class: 'tag', text: 'Compared with the model answer. The student\u2019s own check: ' + b.points.filter((_, i) => (m.c || {})[i]).length + ' of ' + b.points.length + ' points.' }) : null)); }));
    if (said.length) paper.append(el('div', { class: 'keep' }, el('h3', { text: 'In my own words' }), said[0]), ...said.slice(1));
    all.forEach(s => s.blocks.forEach(b => { if (b.t !== 'reflect') return; const m = saved(s, b); b.items.forEach((q, i) => { const a = ((m.r || {})[i] || '').trim(); if (a) paper.append(el('div', { class: 'said' }, el('p', { html: mk(q) }), el('p', { text: a }))); }); }));
    paper.append(el('p', { class: 'tag foot-line', text: 'Made with the WadiRunLab physics lessons.' }));
    L.reportFit(paper);
  };
})();
