/* The practice test, and a last look back. */
(function () {
  'use strict';
  const L = window.L;
  L.stop({
    id: 'exam', title: 'Practice test', about: 'Everything mixed', why: 'Questions from all units in mixed order, without hints. The answers come at the end, as in the real test.', min: 50, last: true, nm: 640,
    gist: 'You have been through the whole course: from measuring a pendulum to the light of a hydrogen atom.',
    blocks: [
      { t: 'exam', title: 'Practice test', nav: 'Practice test', skip: 'Leave the test for later' },
      { t: 'reflect', title: 'Looking back', items: ['Which two units will you look at once more before the real test, and what exactly?', 'What is the most surprising thing you learned in this course?'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }]
  });
})();
