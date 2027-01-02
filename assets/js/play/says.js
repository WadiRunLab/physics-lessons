/* Race the professor and Raise your hand: the sentences that the professor says in every chapter. The sentences about the physics are in the files of the chapters.
   Race: s start, r after a right answer, w after a wrong one, e at the end. Raise your hand: h called on, a before an answer, o another way, c before the small question, z at the end.
   Also the bar at the top of both pages. */
(function () {
  'use strict';
  const L = window.L, T = L.play, el = L.el;
  T.say = {
    "s1": "Two legs against four. That is not fair, so I get a head start.",
    "s2": "On your marks. Get set. Go.",
    "r1": "Hey, that was fast.",
    "r2": "Right again? Slow down, please.",
    "r3": "Wait for me.",
    "r4": "Who is training this animal?",
    "r5": "Correct. I was hoping you would not know that one.",
    "r6": "I have only two legs, you know.",
    "r7": "Okay. Now I have to sweat.",
    "w1": "Thank you. That helps me.",
    "w2": "Your oryx found something to eat.",
    "w3": "I will take that meter.",
    "w4": "That one is tricky. Read it, then catch me.",
    "w5": "Even I had to think about that one.",
    "w6": "That gives me time to breathe.",
    "e6": "Six out of six. I need faster shoes.",
    "e5": "You win. I will tell everyone that my shoe was open.",
    "e4": "You win by one meter. I want a rematch.",
    "e3": "I win, but only by one meter. One more right answer, and you beat me.",
    "e0": "I win this one. Look at what slowed you down, then race me again.",
    "h1": "Yes, please. What is your question?",
    "h2": "You again. Good. What is it this time?",
    "h3": "Yes? I like it when somebody asks.",
    "a1": "Good question.",
    "a2": "I was hoping somebody would ask that.",
    "a3": "Many people want to know that.",
    "o1": "Sure. Let me try it another way.",
    "o2": "Of course. One more time.",
    "c1": "Then I have a quick question for you.",
    "z1": "Anything else? Just raise your hand.",
    "z2": "That was all of them. You really wanted to know."
  };
  T.course = key => L.course.find(c => c.id === key);
  T.bar = (key, name, sound) => { const c = T.course(key); return el('header', { class: 'bar pl-bar' }, el('a', { class: 'home', href: 'index.html', html: L.icon.back + '<span>' + (c.n ? 'Unit ' + c.n : 'Chapter ' + c.c) + '</span>' }), el('div', { class: 'bar-title' }, el('b', { text: name }), el('span', { text: c.title })), sound); };
})();
