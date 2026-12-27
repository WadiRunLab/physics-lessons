/* The start page: all units with their pictures, and how far the student has come. */
(function () {
  'use strict';
  const L = window.L, el = L.el, app = document.getElementById('app'), all = L.course, ready = all.filter(c => !c.soon);

  /* ---------- what is done, from the work saved in this browser ---------- */
  const at = c => {
    const w = L.store.get(c.id), u = L.units[c.id], ids = u ? u.groups.flatMap(g => g.ids) : [], st = (w && w.v === 1 && w.stops) || {}, done = ids.map(id => !!(st[id] && st[id].fin)), n = done.filter(Boolean).length;
    return { ids, done, n, begun: !!(w && w.first), last: (w && w.last) || 0, all: c.n ? !!n && n === ids.length : !!(st.exam && st.exam.fin) };
  };
  const now = new Map(ready.map(c => [c, at(c)]));
  /* where to go on: the unit worked on last, or the first one that is still open */
  const recent = ready.filter(c => now.get(c).begun && !now.get(c).all).sort((a, b) => now.get(b).last - now.get(a).last)[0], open = ready.find(c => !now.get(c).all), next = recent || open || ready[0], begun = ready.some(c => now.get(c).begun), href = c => c.id + '/index.html';

  /* ---------- one tile for each unit ---------- */
  const tile = c => {
    const s = now.get(c), cv = el('canvas', { 'aria-hidden': 'true' }), state = !s ? 'Coming soon' : s.all ? 'Done' : c.n ? s.begun ? s.n + ' of ' + s.ids.length + ' stops done' : s.ids.length + ' stops' : s.begun ? 'Begun' : 'For the weeks before the final exam';
    const inside = [cv, el('span', { class: 'tile-text' }, c.n ? el('span', { class: 'num-big', text: String(c.n) }) : null, el('span', { class: 'what' }, el('b', { text: c.title }), el('span', { text: c.about[0].toUpperCase() + c.about.slice(1) }), el('span', { class: 'tile-state' + (s && s.all ? ' all' : ''), text: state }), s && c.n && s.begun ? el('span', { class: 'marks', 'aria-hidden': 'true' }, s.done.map(d => el('i', { class: d ? 'on' : '' }))) : null))];
    const box = el('li', { class: 'tile' + (c.n ? '' : ' last') }, s ? el('a', { href: href(c) }, inside) : el('div', {}, inside));
    const draw = () => { const r = cv.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height), k = Math.min(2.5, window.devicePixelRatio || 1); if (!w || !h || (cv.w === w && cv.h === h && cv.k === k)) return; Object.assign(cv, { w, h, k, width: Math.round(w * k), height: Math.round(h * k) }); const g = cv.getContext('2d'); g.scale(k, k); g.fillStyle = '#05060c'; g.fillRect(0, 0, w, h); const u = L.units[c.id]; if (u && u.cover) { g.save(); u.cover(g, w, h); g.restore(); } };
    return { box, draw };
  };

  const tiles = all.map(tile);
  app.textContent = '';
  app.append(el('main', { class: 'front' },
    el('section', { class: 'hero' }, el('div', { class: 'list-head' }, el('h1', { text: 'Physics Lessons' }), el('p', { text: 'Thirteen units to go with OpenStax College Physics 2e. You run the experiments yourself, solve problems that tell you at once what went wrong, and explain in your own words what you found.' }), el('div', { class: 'answer' }, el('a', { class: 'btn solid', href: href(next), text: begun ? 'Continue: ' + (next.n ? 'unit ' + next.n : next.title) : 'Start with unit ' + next.n }))),
      el('nav', { class: 'units', 'aria-label': 'All units' }, el('ol', { class: 'tiles' }, tiles.map(t => t.box)))),
    el('section', { class: 'notes' }, el('div', { class: 'map-in' },
      el('div', {}, el('h2', { text: 'One unit at a time' }), el('p', { text: 'Follow the order of your course. Most units take about three hours. Spread it over several days: you remember more than after one long evening.' })),
      el('div', {}, el('h2', { text: 'Your work stays here' }), el('p', { text: 'Everything is saved in this browser and is not sent anywhere. Come back on the same device and in the same browser. Inside a unit you can save a copy and open it on another computer.' })),
      el('div', {}, el('h2', { text: 'Handing in' }), el('p', { text: 'Each unit writes a report with your measurements, answers and explanations. Save it as a PDF and hand it in on Blackboard.' })))),
    el('footer', { class: 'foot-page' }, el('div', { class: 'map-in' }, el('p', { html: 'Read along in <a href="https://openstax.org/details/books/college-physics-2e" target="_blank" rel="noopener">OpenStax College Physics 2e</a>, which is free online.' }), el('p', { class: 'owner', text: L.owner })))));
  const paint = () => tiles.forEach(t => t.draw()); paint(); window.addEventListener('resize', paint);
})();
