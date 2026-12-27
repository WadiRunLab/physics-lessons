/* One stop for each unit: first remember, then practice until the bar is full. */
(function () {
  'use strict';
  const L = window.L, V = L.review;
  V.ids.forEach((id, i) => {
    const c = V.of(id), last = L.units[id].stops[L.units[id].stops.length - 1];
    L.stop({
      id: 'u' + c.n, n: c.n, unit: id, title: c.title, about: 'OpenStax ' + c.ch[0].toLowerCase() + c.ch.slice(1), why: c.about[0].toUpperCase() + c.about.slice(1) + '.', min: 15, nm: 456 + i * 16, gist: last.gist,
      free: W => V.level(W, id) === 2,
      blocks: [{ t: 'dump', unit: id, nav: 'What do you remember?' }, { t: 'drill', unit: id, nav: 'Train' }]
    });
  });
})();
