/* The start page: a lesson for every chapter of the book, and how far the student has come. It needs only the list in course.js and the pictures in assets/img/covers. */
(function () {
  'use strict';
  const L = window.L, el = L.el, app = document.getElementById('app'), lessons = L.course.filter(c => c.c).sort((a, b) => a.c - b.c), review = L.course.find(c => c.id === 'review'), ready = L.course.filter(c => !c.soon), units = ready.filter(c => c.n);

  /* ---------- what is done, from the work saved in this browser ---------- */
  const at = c => { const w = L.store.get(c.id), st = (w && w.v === 1 && w.stops) || {}, of = c.stops || 7, n = Math.min(of, Object.values(st).filter(s => s && s.fin).length); return { of, n, begun: !!(w && w.first), last: (w && w.last) || 0, pts: st && w && w.pts && w.pts[2] ? w.pts : null, all: c.c ? n === of : !!(st.exam && st.exam.fin) }; };
  const now = new Map(ready.map(c => [c, at(c)])), name = c => c.n ? 'unit ' + c.n : c.c ? 'chapter ' + c.c : 'the review', href = c => c.id + '/index.html';
  /* where to go on: the lesson worked on last, or the first unit of the course that is still open */
  const recent = ready.filter(c => now.get(c).begun && !now.get(c).all).sort((a, b) => now.get(b).last - now.get(a).last)[0], next = recent || units.find(c => !now.get(c).all) || units[0], begun = ready.some(c => now.get(c).begun), board = next.c && next.board !== 0 ? next : units[0];

  /* ---------- one tile for each lesson ---------- */
  const tile = c => {
    const s = now.get(c), state = !s ? 'Coming soon' : s.all ? 'Done' : !c.c ? s.begun ? 'Begun' : 'See what you still know' : s.begun ? s.n + ' of ' + s.of + ' stops done' : s.of + ' stops', points = s && s.pts ? ' \u00b7 ' + s.pts[0] + '\u00a0of\u00a0' + s.pts[1] + '\u00a0points' : c.c && s && !s.begun ? ' \u00b7 12\u00a0questions' : '';
    const inside = [el('span', { class: 'tile-pic' }, s ? el('img', { src: 'assets/img/covers/' + c.id + '.jpg', alt: '', width: 600, height: 400, loading: 'lazy', decoding: 'async' }) : null), el('span', { class: 'tile-text' }, c.c ? el('span', { class: 'num-big', text: String(c.c) }) : null, el('span', { class: 'what' }, el('b', { text: c.title }), el('span', { text: c.about[0].toUpperCase() + c.about.slice(1) }), el('span', { class: 'tile-state' + (s && s.all ? ' all' : ''), text: (c.n ? 'Unit ' + c.n + ' \u00b7 ' : '') + state + points }), s && c.c && s.begun ? el('span', { class: 'marks', 'aria-hidden': 'true' }, Array.from({ length: s.of }, (_, i) => el('i', { class: i < s.n ? 'on' : '' }))) : null))];
    return el('li', { class: 'tile' + (c.c ? '' : ' last') + (s ? '' : ' soon') }, s ? el('a', { href: href(c) }, inside) : el('div', {}, inside));
  };
  const PARTS = [['Motion and forces', 1, 10], ['Fluids and heat', 11, 15], ['Waves and sound', 16, 17], ['Electricity and magnetism', 18, 24], ['Light and seeing', 25, 27], ['Modern physics', 28, 32]];

  app.textContent = '';
  app.append(el('main', { class: 'front' },
    el('section', { class: 'hero' }, el('div', { class: 'list-head' }, el('h1', { text: 'Physics Lessons' }), el('p', { text: 'A lesson for every chapter of OpenStax College Physics 2e, from motion to nuclear physics. You run the experiments yourself, solve problems that tell you at once what went wrong, and explain in your own words what you found.' }), el('div', { class: 'answer' }, el('a', { class: 'btn solid', href: href(next), text: (begun ? 'Continue: ' : 'Start with ') + name(next) })),
      el('nav', { class: 'course-line', 'aria-label': 'Units of the course' }, el('span', { text: 'Units of the course:' }), units.map(c => el('a', { href: href(c), text: String(c.n), 'aria-label': L.unitName(c), title: L.unitName(c) })), ready.includes(review) ? el('a', { href: href(review), text: 'Review' }) : null)),
      el('nav', { class: 'units', 'aria-label': 'All chapters' }, PARTS.map(([t, a, b]) => el('section', { class: 'part' }, el('h2', { text: t }), el('ol', { class: 'tiles' }, lessons.filter(c => c.c >= a && c.c <= b).map(tile)))), el('ol', { class: 'tiles' }, tile(review)))),
    el('section', { class: 'teaser board-band' }, el('div', { class: 'map-in' }, el('div', { class: 'band' }, el('img', { class: 'me', src: 'assets/img/professor.jpg', alt: 'Prof. Hammouri', width: 148, height: 148 }), el('div', {}, el('h2', { text: 'At the whiteboard with Prof. Hammouri' }), el('p', { text: 'In every lesson you see six problems solved, from easy to hard, step by step and out loud. Then you try the same problems with your own numbers.' }), el('div', { class: 'answer' }, el('a', { class: 'btn solid', href: href(board) + '#board', text: 'Whiteboard of ' + name(board) })))))),
    el('section', { class: 'notes' }, el('div', { class: 'map-in' },
      el('div', {}, el('h2', { text: 'One lesson at a time' }), el('p', { text: 'Follow the order of your course. Most lessons take about three hours. Spread it over several days: you remember more than after one long evening.' })),
      el('div', {}, el('h2', { text: 'Your work stays here' }), el('p', { text: 'Everything is saved in this browser and is not sent anywhere. Come back on the same device and in the same browser. Inside a lesson you can save a copy and open it on another computer.' })),
      el('div', {}, el('h2', { text: 'Handing in' }), el('p', { text: 'Each lesson writes a report with your measurements, answers and explanations. The twelve questions at the end of each chapter write one with your points. Save them as PDF files and hand them in on Blackboard.' })))),
    el('footer', { class: 'foot-page' }, el('div', { class: 'map-in' }, el('p', { html: 'Read along in <a href="https://openstax.org/details/books/college-physics-2e" target="_blank" rel="noopener">OpenStax College Physics 2e</a>, which is free online.' }), el('p', { class: 'owner', html: L.ownerLine('') })))));
})();
