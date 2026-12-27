/* The practice exam, and a last look back. */
(function () {
  'use strict';
  const L = window.L;
  L.stop({
    id: 'exam', title: 'Practice exam', about: 'Everything mixed', why: 'Questions from all units in mixed order, without hints. The answers come at the end, as in the real exam.', min: 50, last: true, nm: 640,
    gist: 'You have been through the whole course: from measuring a pendulum to the light of a hydrogen atom.',
    blocks: [
      { t: 'exam', title: 'Practice exam', nav: 'Practice exam', skip: 'Leave the exam for later' },
      { t: 'reflect', title: 'Looking back', items: ['Which two units will you look at once more before the real exam, and what exactly?', 'What is the most surprising thing you learned in this course?'], button: 'Save my answers', say: 'Saved. Both answers go into your report.' }]
  });
})();
