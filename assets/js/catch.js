/* Physics Lessons: Catch the professor. A problem is solved on the whiteboard, and one mistake happens, on purpose. The student taps the line where it happens and helps to fix it.
   L.catches['unit-3'] is the list of the rounds of a unit (assets/js/unit-3/catch.js):

   { id, level 1|2|3, title, ask: the problem in words, sketch: as for the whiteboard,
     steps: [...]           as for the whiteboard, one line in each. The mistake is in the last one. fine: what the professor says when somebody taps a right line
     after: [...]           what follows from the mistake, up to a wrong answer. A line that is right in itself has fine, too
     hint, caught           said when the student asks for help, and when the line is found
     fix: [[line, reply], ...]   what could be there instead. The first one is right
     right: [...]           the way from there to the right answer
     check: [name, words] } how to find such a mistake in one's own work */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I) return; L.catches = L.catches || {};
  /* said in every round */
  const SAY = L.catchSays = {
    start: 'Watch me closely. I will make one mistake. Tap the line where it happens.',
    end: 'So that is my answer. But I made one mistake on this board. Can you find it?',
    given: 'I copied that correctly from the problem. Now look at what I do with it.',
    fine: 'No, that line is right. Look again.',
    later: 'That comes out wrong, too. But the mistake happened earlier.',
    note: 'That is only a remark. The mistake happened earlier.',
    lost: 'This one goes to me. Look, this is the line.',
    over: 'That was your second try, so this one goes to me. Look, this is the line.',
    ask: 'What should I have written?'
  };
  /* how: 'bad' is the lecture with the mistake, 'won', 'lost' and 'over' go from the wrong line to the right answer */
  L.catchMake = (c, how) => {
    const k = c.steps.length - 1, steps = c.steps.map((s, i) => i === k ? Object.assign({}, s, { bad: 1, id: 'x' }) : s), slow = s => s.w || s.box ? Object.assign({ rest: 1000 }, s) : s;
    return { title: c.title, ask: c.ask, sketch: c.sketch, v: {}, steps: how === 'bad' ? steps.concat(c.after).map(slow) : steps.concat({ say: how === 'won' ? c.caught : SAY[how], strike: 'x', face: 'open', ok: how === 'won' }, { ask: { q: SAY.ask, a: 0, options: c.fix.map(([line, say]) => [I.html(line), say, line]) } }, c.right) };
  };
  /* every sentence of a round, for the recordings */
  L.catchLines = c => { const seen = new Set(), all = [...L.boardLines(L.catchMake(c, 'bad')), ...L.boardLines(L.catchMake(c, 'won')), [c.hint, 'hint'], ...c.steps.concat(c.after).filter(s => s.fine).map(s => [s.fine, 'fine']), ...Object.values(SAY).map(t => [t, 'catch'])]; return all.filter(([t]) => !seen.has(t) && seen.add(t)); };

  const K = L.boardKit; if (!K) return;
  const el = L.el, P = L.prof, V = L.voice, mk = L.mk, { arr, nap, chip, mins } = K, btn = (...a) => L.ui.btn(...a), TRIES = 2, NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
  const work = id => { const W = L.work(), b = W.catch = W.catch || {}; return b[id] = b[id] || {}; }, peek = id => ((L.work().catch || {})[id]) || {};
  const score = list => { const p = list.map(c => peek(c.id)).filter(w => w.got != null), you = p.filter(w => w.got).length; return { n: p.length, you, prof: p.length - you }; };
  let told = false;

  /* ---------- one round on the board ---------- */
  const Round = class extends K.Lecture {
    constructor(host, c, o) {
      super(host, { id: c.id, title: c.title, level: c.level, c, make: () => L.catchMake(c, 'bad') }, o);
      this.drawn = true; this.face.photo = 0; this.face.sly = 1; const B = this.board;
      this.lives = el('span', { class: 'cp-lives', 'aria-hidden': 'true' }, Array.from({ length: TRIES }, () => el('i'))); this.left = el('span', {});
      const once = f => () => { if (performance.now() >= this.deaf) f(); }; this.bHint = btn('Hint', once(() => this.hint()), 'quiet'); this.bShow = btn('Show me', once(() => this.fix('lost')), 'quiet'); this.bList = btn('List of the lines', once(() => this.list()), 'quiet');
      this.bVoice.addEventListener('click', () => this.hush());
      this.hunt = el('div', { class: 'cp-hunt' }, el('p', {}, el('b', { text: 'Tap the line with the mistake.' }), el('span', { class: 'cp-tries' }, this.lives, this.left)), el('div', { class: 'cp-keys' }, this.bHint, this.bShow, this.bList)); this.quiz.after(this.hunt); this.pcv.parentNode.append(this.o.tv);
      B.under = g => this.marks(g);
      this.stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') this.point(this.phase === 'bad' ? this.hit(e) : null); }); this.stage.addEventListener('pointerleave', () => this.point(null));
      this.keys(); this.wake();
    }
    load(m) { this.phase = 'bad'; this.deaf = 0; this.said = null; this.tries = TRIES; this.tested = {}; this.hunting = this.heard = this.wait = this.hinted = false; this.lit = null; this.miss = 0; this.board.twin = L.catchMake(this.ex.c, 'won'); super.load(m); }
    say0() { super.say0(SAY.start); }
    keep() { if (this.phase === 'good' && this.i >= this.n) { work(this.ex.id).end = 1; L.save(); } }
    keys() {
      super.keys(); if (!this.hunt) return; const bad = this.phase === 'bad'; this.hunt.hidden = !bad || !(this.i || this.playing || this.wait || this.hunting); this.bShow.hidden = !this.hunting; this.bHint.hidden = !this.hunting; this.bList.hidden = this.playing;
      [...this.lives.children].forEach((d, i) => d.classList.toggle('cp-gone', i >= this.tries)); this.left.textContent = this.tries + (this.tries === 1 ? ' try left' : ' tries left'); this.stage.classList.toggle('cp-hunted', bad);
    }

    /* ---- which line is it? ---- */
    /* Is there ink of this line already? */
    there(q) { const b = this.board; if (q.i < b.n) return true; const l = q.i === b.n && b.line[q.i]; if (!l) return false; const k = l.list.findIndex(z => z.q === q); return k >= 0 && (b.at > k || (b.at === k && b.ink > l.list[k].from)); }
    rows() { return this.board.items.filter(q => q.y0 != null && q.i >= 0 && this.there(q)); }
    hit(e) { const b = this.board, r = b.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top + b.cam, pad = Math.max(9, b.fs * .34); let best = null, d = 1e9; this.rows().forEach(q => { const dx = Math.max(q.x0 - x, 0, x - q.x1), dy = Math.max(q.y0 - y, 0, y - q.y1), k = dy + dx * .2; if (dx <= pad * 2.4 && dy <= pad && k < d) { d = k; best = q; } }); return best; }
    point(q) { const n = q ? q.ln : null; if (n === this.lit) return; this.lit = n; this.stage.classList.toggle('cp-on', n != null); this.wake(); }
    /* under the writing: the line below the mouse, a check mark behind lines that are right, an arrow up behind lines that only follow from the mistake */
    marks(g) {
      if (this.phase !== 'bad') return; const b = this.board, fs = b.fs, all = b.items.filter(q => q.y0 != null), of = n => all.filter(q => q.ln === n), band = (n, c) => of(n).forEach(q => { g.fillStyle = c; g.beginPath(); const r = [q.x0 - fs * .3, q.y0 - fs * .14, q.x1 - q.x0 + fs * .6, q.y1 - q.y0 + fs * .3]; if (g.roundRect) g.roundRect(...r, fs * .22); else g.rect(...r); g.fill(); });
      if (this.lit != null && !this.tested[this.lit]) band(this.lit, 'rgba(29,79,215,.13)');
      Object.keys(this.tested).forEach(n => { const q = of(+n).filter(z => this.there(z)).pop(); if (!q) return; const x = Math.min(q.x1 + fs * (q.gv && !b.wide ? .2 : this.m.steps[q.i].box === q.src ? .8 : .42), b.W - fs * .75), y = (q.y0 + q.y1) / 2, k = fs / 26; g.lineWidth = 3 * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (this.tested[n] === 'fine') { g.strokeStyle = '#0a8f55'; g.moveTo(x, y + 1 * k); g.lineTo(x + 5 * k, y + 7 * k); g.lineTo(x + 15 * k, y - 7 * k); } else { g.strokeStyle = '#cf2531'; g.moveTo(x + 7 * k, y + 9 * k); g.lineTo(x + 7 * k, y - 8 * k); g.moveTo(x + 1 * k, y - 2 * k); g.lineTo(x + 7 * k, y - 9 * k); g.lineTo(x + 13 * k, y - 2 * k); } g.stroke(); });
    }

    /* ---- the student taps ---- */
    /* deaf: for a moment after a tap, so that a double tap does not do two things */
    tap(e) { if (performance.now() < this.deaf) return; if (this.phase === 'bad' && (this.i || this.playing || this.wait)) { const q = this.hit(e); if (q) { this.accuse(q); return; } if (this.hunting) return; } super.tap(e); }
    accuse(q) {
      if (this.phase !== 'bad' || performance.now() < this.deaf) return; this.deaf = performance.now() + 700 / L.speed; const c = this.ex.c, k = c.steps.length - 1, s = this.m.steps[q.i]; if (q.i === k && !q.gv) { this.fix('won'); return; }
      const rem = !q.gv && q.i > k && arr(s.note).includes(q.src), fine = q.gv || q.i < k || (!!s.fine && !rem), first = !this.tested[q.ln]; this.tested[q.ln] = fine ? 'fine' : 'later'; if (fine && first && !q.gv) { this.tries--; this.miss++; }
      if (this.tries <= 0) { this.fix('over'); return; } this.answer(q.gv ? SAY.given : rem ? SAY.note : fine ? s.fine || SAY.fine : SAY.later, fine);
    }
    /* A short answer. After it, everything goes on where it was. */
    async answer(text, ok) {
      const on = this.playing || this.wait, my = ++this.turn; V.stop(); this.said = [text, ok]; this.playing = false; this.wait = on; this.quiz.textContent = ''; this.keys(); this.wake(); await this.speak(text, my, { face: ok ? 'yes' : 'open', ok, real: true }); if (my !== this.turn) return; await nap(350 / L.speed); if (my !== this.turn) return; this.said = null; const go = this.wait; this.wait = false; if (go) this.run(); else this.keys();
    }
    /* the voice was turned off in the middle of an answer: the same words once more, to read */
    hush() { if (V.on || this.playing || this.asking) return; if (this.said) this.answer(...this.said); else if (V.talking) { this.turn++; V.stop(); this.caption(this.cap.textContent).to(1e9); } }
    hint() { this.hinted = true; this.answer(this.ex.c.hint, false); }
    /* the same choice with the keyboard, or on a very small screen */
    list() {
      if (this.quiz.firstChild) { this.quiz.textContent = ''; return; } const seen = new Set(), rows = this.rows().filter(q => !seen.has(q.ln) && seen.add(q.ln)).sort((a, b) => a.i - b.i); this.quiz.append(el('p', { class: 'cp-say', text: 'In which line is the mistake?' }));
      rows.forEach(q => { const t = this.tested[q.ln], b = el('button', { type: 'button', class: 'opt' + (t === 'fine' ? ' ok' : t ? ' no' : ''), 'aria-label': I.text(q.src) + (t === 'fine' ? '. This one is right' : t ? '. The mistake came earlier' : ''), onclick: () => this.accuse(q) }, el('span', { class: 'mark', html: t === 'fine' ? L.icon.tick : '' }), L.strip(q.src)); this.quiz.append(b); }); const f = this.quiz.querySelector('button'); if (f) f.focus({ preventScroll: true });
    }

    /* ---- from the wrong line to the right answer ---- */
    fix(how) {
      const c = this.ex.c, b = this.board, k = c.steps.length, early = !this.heard, w = work(c.id), old = { cam: b.cam, to: b.to, age: b.age }; this.turn++; V.stop(); this.playing = this.hunting = this.wait = this.asking = false; this.quiz.textContent = ''; this.lit = null; this.stage.classList.remove('cp-on');
      this.first = w.got == null; if (this.first) { w.got = how === 'won' ? 1 : 0; if (how === 'won' && early) w.fast = 1; if (this.miss) w.miss = this.miss; if (this.hinted) w.hint = 1; } this.won = how === 'won'; this.early = early; this.said = null; this.deaf = performance.now() + 700 / L.speed; L.save(); if (this.o.score) this.o.score(this.first);
      const m = L.catchMake(c, how); this.phase = 'good'; this.m = m; this.own = K.real(m); this.over = false; this.i = k; b.load(m); b.n = k; b.to = old.to; b.age = old.age; this.bar.max = this.n; this.fit(); b.show(k); b.cam = old.cam; if (this.o.start) this.o.start(this); this.run();
    }
    pause() { if (!this.playing && (this.wait || this.said || V.talking) && !this.asking) { const t = this.cap.textContent; this.turn++; V.stop(); this.said = null; this.wait = false; this.caption(t).to(1e9); this.keys(); } this.wait = false; super.pause(); }
    play() {
      if (this.phase === 'bad') { if (this.i >= this.n) this.hunting = false; /* the answers to a tap have to come at once */ const c = this.ex.c; if (this.own && K.taped() && V.on) [c.caught, SAY.ask, SAY.given, SAY.later, SAY.note, ...c.steps.concat(c.after).map(s => s.fine)].filter(Boolean).forEach(V.warm); }
      super.play();
    }
    async run() {
      this.wait = false; this.said = null; if (this.phase === 'bad' && !this.i && !told) { told = true; const my = ++this.turn; this.playing = true; this.keys(); this.wake(); await this.speak(SAY.start, my, { face: 'open', real: true }); if (my !== this.turn) return; } return super.run();
    }
    async finish(quiet) {
      this.hunting = this.phase === 'bad'; this.wait = false; if (this.hunting) this.heard = true; super.finish(quiet); if (!this.hunting) { if (quiet) { this.keep(); this.o.end(this); } return; } if (quiet) { this.caption(SAY.end).to(1e9); return; }
      const my = ++this.turn; await nap(700 / L.speed); if (my === this.turn) await this.speak(SAY.end, my, { face: 'open', ask: true, real: true });
    }
    act(dt, t, calm) { const f = this.face, to = this.phase === 'bad' && !this.playing && !this.i && !this.wait ? 1 : 0; f.sly = (f.sly || 0) + (to - (f.sly || 0)) * Math.min(1, dt * 5); return super.act(dt, t, calm) || Math.abs(to - f.sly) > .01; }
  };

  /* ---------- small parts of the pages ---------- */
  const points = (list, cls) => { const s = score(list), a = el('b', { text: String(s.you) }), b = el('b', { text: String(s.prof) }), box = el('p', { class: 'cp-score' + (cls ? ' ' + cls : ''), role: 'status', 'aria-label': 'You ' + s.you + ', the professor ' + s.prof }, el('span', { text: 'You' }), a, el('i', { text: ':' }), b, el('span', { text: cls === 'cp-big' ? 'Professor' : 'Prof.' })); box.again = hop => { const n = score(list); [[a, n.you], [b, n.prof]].forEach(([e, v]) => { if (e.textContent === String(v)) return; e.textContent = String(v); if (hop && !L.calm()) { e.classList.remove('cp-hop'); void e.offsetWidth; e.classList.add('cp-hop'); } }); box.setAttribute('aria-label', 'You ' + n.you + ', the professor ' + n.prof); }; return box; };
  /* the cartoon as a still picture */
  const face = (size, s) => { const k = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)), cv = el('canvas', { class: 'me', width: Math.round(size * k), height: Math.round(size * k), 'aria-hidden': 'true', style: 'width:' + size + 'px;height:' + size + 'px' }), g = cv.getContext('2d'); g.scale(k, k); P.draw(g, size, size, Object.assign({ who: V.who, smile: 1, sly: 1, open: .28, t: 1 }, s)); return cv; };
  const state = w => w.got ? 'Your point, ' + (w.miss ? 'second try' : w.fast ? 'before I was done' : 'first try') : 'My point';
  const checkText = c => [el('b', { text: c.check[0] + (/\?$/.test(c.check[0]) ? ' ' : '. ') }), c.check[1]];

  /* ---------- the page of one round ---------- */
  const openOne = (app, unit, c, list) => {
    const i = list.indexOf(c), nx = list[i + 1], room = el('div', { class: 'wide' }), tv = points(list, 'cp-tv'), end = el('div', { class: 'cp-end', hidden: true }); document.title = c.title + ' | Catch the professor'; let lec = null;
    app.append(L.frame.bar('Catch the professor', ''), el('main', { class: 'board-page' }, el('section', { class: 'room lab' }, room)));
    room.append(el('p', { class: 'crumb' }, el('a', { href: '#catch', html: L.icon.back + '<span>All rounds</span>' })), el('div', { class: 'board-head' }, el('h1', { text: c.title }), chip(c.level)), el('p', { class: 'task', html: mk(c.ask) }));
    const start = () => { const g = room.querySelector('.board-grid').getBoundingClientRect(); if (g.top < 54 || g.top > 90) window.scrollTo({ top: Math.max(0, scrollY + g.top - 62), behavior: L.calm() || L.speed !== 1 ? 'auto' : 'smooth' }); };
    const done = q => {
      if (q.phase !== 'good') return; const s = score(list), left = list.length - s.n, m = q.m, words = q.won ? 'You found the mistake ' + (q.early ? 'before I was done, ' : '') + 'at the ' + (q.miss ? 'second' : 'first') + ' try.' : 'This time I got away with it.';
      end.textContent = ''; end.append(el('div', { class: 'cp-card' }, face(104, q.won ? { sly: 0, brow: .9, open: .36 } : {}), el('div', {}, el('h2', { text: q.won ? 'Your point' : 'My point' }), el('p', { text: words + (q.first ? '' : ' The score stays as it was, because only the first time counts.') }), el('p', { class: 'cp-check' }, el('span', { class: 'cp-no', text: String(i + 1) }), el('span', {}, 'A check for your own work. ', checkText(c))),
        el('div', { class: 'answer' }, nx ? el('a', { class: 'btn solid', href: '#catch/' + nx.id, text: 'Round ' + (i + 2) + ': ' + nx.title }) : el('a', { class: 'btn solid', href: '#catch', text: left ? 'All rounds' : 'See the score' }), btn('Play this round again', () => { end.hidden = true; lec.load(Object.assign(L.catchMake(c, 'bad'), { title: c.title })); lec.keys(); start(); }, 'quiet'), nx ? el('a', { class: 'btn quiet', href: '#catch', text: 'All rounds' }) : null)), points(list)),
        el('details', { class: 'more' }, el('summary', { text: 'The right solution as text' }), el('div', { class: 'eq' }, m.steps.filter(z => !z.bad).flatMap(z => [...arr(z.given), ...arr(z.w), ...arr(z.box)]).map(x => el('div', { html: mk(I.html(x)) }))))); end.hidden = false;
    };
    lec = new Round(room, c, { tv, start, end: done, score: first => tv.again(first) }); room.append(end); window.scrollTo(0, 0); L.lecture = lec;
  };

  /* ---------- all rounds of a unit ---------- */
  const openList = (app, unit, list) => {
    document.title = 'Catch the professor | ' + L.frame.tag(); const s = score(list), all = s.n === list.length, cards = el('ol', { class: 'cards cp-rounds' }), pics = [], N = n => NUM[n] || String(n);
    const talk = !s.n ? 'In every round I make one mistake, on purpose. Try to catch me.' : !all ? s.you > s.prof ? 'You are ahead. I have to be more careful.' : s.you === s.prof ? 'So far it is a tie. Go on.' : 'I am ahead. Watch me more closely.' : !s.prof && list.every(c => !peek(c.id).miss) ? 'Nothing gets past you. ' + N(s.you)[0].toUpperCase() + N(s.you).slice(1) + ' to zero.' : s.you > s.prof ? N(s.you)[0].toUpperCase() + N(s.you).slice(1) + ' to ' + N(s.prof) + ' for you. Well done.' : s.you === s.prof ? 'A tie. That was close.' : 'I win this time. Look at the checks below, then try again.';
    list.forEach((c, i) => { const w = peek(c.id), cv = el('canvas', { 'aria-hidden': 'true' }), m = L.catchMake(c, 'bad'); pics.push([cv, { sketch: c.sketch, steps: c.steps }]); cards.append(el('li', {}, el('a', { href: '#catch/' + c.id }, el('span', { class: 'mini' }, cv), el('span', { class: 'card-text' }, el('span', { class: 'cp-round' }, 'Round ' + (i + 1), chip(c.level)), el('b', { text: c.title }), el('span', { class: 'short', html: mk(c.ask) }), el('span', { class: 'state2' + (w.got ? ' done' : w.got === 0 ? ' cp-lost' : '') }, w.got ? el('span', { html: L.icon.tick }) : null, w.got == null ? 'About ' + mins(m) + ' min' : state(w)))))); });
    app.append(L.frame.bar('Catch the professor', ''), el('main', { class: 'board-list cp-list' }, el('section', { class: 'room lab' }, el('div', { class: 'wide' },
      el('div', { class: 'greet' }, face(148, all && !s.prof ? { sly: 0, brow: .9, open: .36 } : {}), el('div', {}, el('h1', { text: 'Catch the professor' }), el('p', { class: 'bubble', text: talk }))),
      el('div', { class: 'cp-how' }, el('p', { class: 'intro', text: 'The cartoon of Prof. Hammouri solves ' + N(list.length) + ' problems for you, out loud, and makes one mistake in each, on purpose. Tap the line where it happens, as soon as you see it. You have ' + N(TRIES) + ' tries. Then help to fix it.' }), points(list, 'cp-big')), cards,
      el('section', { class: 'cp-checks' }, el('h2', { text: 'Checks for your own work' }), el('p', { text: 'These mistakes happen to everybody, in homework and in exams. Each round gives you one check that finds them.' }), el('ol', {}, list.map((c, i) => { const got = peek(c.id).end; return el('li', { class: got ? 'cp-got' : '' }, el('span', { class: 'cp-no', text: String(i + 1) }), el('span', {}, got ? checkText(c) : 'Play round ' + (i + 1) + ' to get this one.')); })))))));
    const paint = () => pics.forEach(([cv, m]) => { const r = cv.parentNode.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (w && (cv.w !== w || cv.h !== h)) { cv.w = w; cv.h = h; K.Board.thumb(cv, m, w, h); } }); paint(); const o = new ResizeObserver(paint); o.observe(cards); L.labs = (L.labs || []).concat({ close: () => o.disconnect() }); window.scrollTo(0, 0);
  };
  L.openCatch = (app, unit, id) => { const list = L.catches[unit.id], c = list.find(e => e.id === id); if (c) openOne(app, unit, c, list); else openList(app, unit, list); };

  /* ---------- on the front page and in the report ---------- */
  L.catchTeaser = unit => {
    const list = L.catches[unit.id]; if (!list || !list.length) return null; const s = score(list), cv = el('canvas', { 'aria-hidden': 'true' });
    const box = el('section', { class: 'teaser cp-teaser' }, el('div', { class: 'map-in' }, el('a', { class: 'teaser-in', href: '#catch' }, el('span', { class: 'mini' }, cv), el('span', { class: 'face2' }, face(164)), el('span', { class: 'teaser-text' }, el('b', { text: 'Catch the professor' }), el('span', { text: list.length + ' more problems on the whiteboard, and in each one, the professor makes one mistake on purpose. Find the line where it happens, and help to fix it.' }), el('span', { class: 'btn solid', text: s.n ? 'You ' + s.you + ' : ' + s.prof + ' Professor. ' + (s.n < list.length ? 'Go on' : 'Look again') : 'Play' })))));
    /* a little board with a very old mistake */
    requestAnimationFrame(() => { const w = Math.round(cv.parentNode.clientWidth), h = Math.round(cv.parentNode.clientHeight); if (!w) return; const k = Math.min(2.5, window.devicePixelRatio || 1), g = cv.getContext('2d'), p = new I.Pen('two'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); p.t('2 + 2 = 5', 150, 76, { s: 52, a: 'center' }).c('r').t('"?"', 262, 40, { s: 40, a: 'center' }).cv([[56, 122], [150, 114], [244, 124]], false, 1.5); const z = Math.min(w / 300, h / 164); g.setTransform(k * z, 0, 0, k * z, (w - 300 * z) / 2 * k, (h - 164 * z) / 2 * k); p.out.forEach(a => K.Board.prototype.stroke.call({ lw: 3.6 }, g, a)); });
    return box;
  };
  L.catchLine = unit => { const list = L.catches[unit.id]; if (!list) return ''; const s = score(list); const first = list.filter(c => peek(c.id).got && !peek(c.id).miss).length; return s.n ? 'Catch the professor: ' + s.n + ' of ' + list.length + ' rounds played, the mistake found in ' + s.you + (s.you ? ', at the first try in ' + first : '') + '.' : ''; };
})();
