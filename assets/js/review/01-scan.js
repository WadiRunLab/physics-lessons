/* Where to begin: two questions from each unit. */
(function () {
  'use strict';
  const L = window.L, n = L.review.ids.length;
  L.stop({
    id: 'scan', title: 'The quick check', about: 2 * n + ' questions', why: 'Two questions from each unit, one try each. They show you where to begin.', min: 40, nm: 560,
    gist: 'Now you know what to train. It is normal that the early units have faded. What you practice again after some weeks stays for much longer.',
    blocks: [{ t: 'scan', title: 'Two questions from every unit', nav: 'Quick check' }]
  });
})();
