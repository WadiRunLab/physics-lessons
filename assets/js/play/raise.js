/* Physics Lessons, Raise your hand: the student raises a hand, the professor calls on them, and they choose a question. He answers in his own voice and draws on the board.
   Afterward they can say that they get it, and then there is a small question for them, or they let him explain it another way. The answers are prepared, nothing is made up by a computer. */
(function () {
  'use strict';
  const L = window.L, el = L.el, T = L.play, A = T.art, V = L.voice, calm = () => L.calm(), nap = ms => new Promise(r => setTimeout(r, ms / L.speed)), { clamp } = A;
  const HAND = (() => { const S = (x1, y1, x2, y2, w) => '<path stroke-width="' + w + '" d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"/>'; return '<svg viewBox="-29 -40 56 60" fill="none" stroke="#7a3b12" stroke-linecap="round" aria-hidden="true">' + S(0, 12, 0, 2, 15) + '<ellipse cx="0" cy="-4" rx="12.2" ry="12" fill="#7a3b12" stroke="none"/>' + S(-7, -10, -12, -27, 6.4) + S(-1, -12, -2.6, -32, 6.4) + S(5.2, -12, 7.2, -31, 6.4) + S(10, -9, 15.4, -24, 5.8) + S(-9, -1, -21, -11, 6.8) + '</svg>'; })();
  const btn = (t, f, c) => el('button', { type: 'button', class: 'btn' + (c ? ' ' + c : ''), onclick: f }, t);
  const ARMS = { rest: [.15, .03], open: [.34, 2.42], up: [.5, 2.66], near: [.24, 2.98], low: [.12, .04] };

  /* every sentence of a chapter, for the recordings */
  L.raiseLines = list => list.flatMap(q => [...q.ways.flatMap(w => w.map(s => s.say)), ...q.check.a.map(a => a[1])]);

  class Raise {
    constructor(host, key) {
      this.list0 = L.raises[key]; this.turn = 0; this.clock = 0; this.up = 0; this.upTo = 0; this.done = {}; this.used = {}; this.heard = {}; this.room = new T.Room(); this.sheet = new T.Sheet(); this.shown = 1; this.showTo = 1;
      this.p = { open: 0, smile: 1, brow: .2, look: [.35, .1], arms: { l: ARMS.rest.slice(), r: ARMS.open.slice() }, want: { smile: 1, brow: .2, look: [.35, .1], r: 'open' }, blink: 0, next: 2, nod: 0 };
      this.cv = el('canvas', { 'aria-hidden': 'true' }); this.g = this.cv.getContext('2d'); this.said = el('span'); this.rest = el('i'); this.bubble = el('div', { class: 'rh-bubble', hidden: true, 'aria-hidden': 'true' }, el('p', {}, this.said, this.rest), el('b')); this.live = el('p', { class: 'sr', role: 'status' }); this.stage = el('div', { class: 'rh-stage' }, this.cv, this.bubble); this.panel = el('section', { class: 'rh-panel', 'aria-label': 'Your question' }); this.host = host; host.append(el('h1', { class: 'sr', text: 'Raise your hand' }), this.stage, this.panel, this.live);
      this.sheet.begin({ say: 'start', draw: p => p.c('b').t('"Any questions?"', 300, 120, { s: 66, a: 'center' }).cv([[92, 166], [300, 158], [512, 168]]).c('k') }, 1, true);
      this.see = new ResizeObserver(() => requestAnimationFrame(() => this.size())); this.see.observe(host); this.size(); this.start(); this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    }

    /* ---- the picture ---- */
    size() {
      const b = this.stage.getBoundingClientRect(), q = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3.6e6 / Math.max(1, b.width * b.height))); if (!b.width || (b.width === this.W && b.height === this.H && q === this.q)) return; this.W = b.width; this.H = b.height; this.q = q; this.cv.width = Math.round(b.width * q); this.cv.height = Math.round(b.height * q); const R = this.room; R.size(b.width, b.height, q); this.host.classList.toggle('rh-wide', R.wide); this.host.classList.toggle('rh-mid', R.mid);
      const s = this.host.style; s.setProperty('--bx', R.board.x + 'px'); s.setProperty('--bw', R.board.w + 'px'); s.setProperty('--by', R.board.y + R.board.h + 24 + 'px'); this.place(); if (this.last) this.draw();
    }
    loop(now) { requestAnimationFrame(this.loop); const dt = Math.min(.05, (now - this.last) / 1000) * L.speed; this.last = now; if (!this.W || !dt) return; this.clock += dt; this.step(dt); this.draw(); }
    step(dt) {
      const near = (a, b, k) => a + (b - a) * Math.min(1, dt * k), p = this.p, w = p.want, loud = V.loud(); this.up = near(this.up, this.upTo, calm() ? 99 : 9); if (!this.held) this.sheet.step(dt); this.shown = near(this.shown, this.showTo, 12);
      p.open = near(p.open, loud != null ? Math.min(1, loud * 1.25) : V.talking ? .3 + .3 * Math.sin(this.clock * 17) * Math.sin(this.clock * 7.3) : .3, 24); p.smile = near(p.smile, w.smile, 6); p.brow = near(p.brow, w.brow, 6); p.look = p.look.map((v, i) => near(v, w.look[i], 7)); /* on a small phone only his shoulders are in the picture, so the hand goes up higher, or stays down */ const a = ARMS[!this.room.wide && !this.room.mid && this.H < 470 ? (w.r === 'up' ? 'near' : 'low') : w.r]; p.arms.r = p.arms.r.map((v, i) => near(v, a[i], calm() ? 99 : 5.5)); p.nod = V.talking ? Math.sin(this.clock * 3.1) * .4 : near(p.nod, 0, 6); p.next -= dt; if (p.next < 0) { p.b = .16; p.next = 2.2 + Math.random() * 3.4; } p.b = Math.max(0, (p.b || 0) - dt); p.blink = p.b ? Math.sin(Math.PI * p.b / .16) : 0;
    }
    draw() {
      const g = this.g, R = this.room, b = R.board, p = this.p, t = calm() ? 1 : this.clock; g.setTransform(this.q, 0, 0, this.q, 0, 0); R.paint(g); g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip(); g.globalAlpha = this.shown; g.translate(b.x + 3 * b.k, b.y + 3 * b.k); g.scale(b.k, b.k); this.sheet.draw(g, calm()); g.restore();
      A.prof(g, R.px, R.py, R.pk, { t, open: p.open, smile: p.smile, brow: p.brow, blink: p.blink, look: p.look, tilt: Math.sin(t * .7) * .2 + p.look[0] * .3, nod: p.nod, arms: p.arms }); R.pupils(g, t, 1); R.raised(g, this.up, t);
    }
    /* the speech bubble: above his head, or beside it on a narrow screen */
    place() { const R = this.room, b = this.bubble, s = b.style; if (!this.W) return; if (R.wide) { const w = Math.min(330, R.board.x - 30), x = clamp(R.px - w * .5, 14, R.board.x - 16 - w); s.left = x + 'px'; s.top = ''; s.bottom = this.H - (R.py - 10 * R.pk) + 16 + 'px'; s.width = w + 'px'; s.setProperty('--tip', clamp(R.px - x - 13, 20, w - 46) + 'px'); } else if (R.mid) { const x = R.px + 168 * R.pk; s.left = x + 'px'; s.top = R.board.y + R.board.h + 20 + 'px'; s.bottom = ''; s.width = this.W - x - 14 + 'px'; } else { const x = R.px + 82 * R.pk + 12; s.left = x + 'px'; s.top = R.py - 2 * R.pk + 'px'; s.bottom = ''; s.width = this.W - x - 10 + 'px'; } }
    mood(o) { Object.assign(this.p.want, o); }

    /* ---- talking ---- */
    /* says one sentence, or one of the sentences with a name in T.say. The words that were said already are darker. Gives false when something else has begun meanwhile */
    async say(text, my) {
      const t = T.say[text] || text, ok = () => my === this.turn, write = n => { const k = n >= t.length ? t.length : Math.max(0, t.indexOf(' ', n + 1) < 0 ? t.length : t.indexOf(' ', n + 1)); this.said.textContent = t.slice(0, k); this.rest.textContent = t.slice(k); }; if (!ok()) return false; this.live.textContent = t; this.bubble.classList.toggle('rh-long-talk', t.length > 92);
      for (;;) { if (this.held) { await new Promise(r => { this.wake = r; }); if (!ok()) return false; } this.bubble.hidden = false; write(0); await V.say(t, { real: true, word: n => { if (ok() && !this.held) write(n); } }); if (!ok()) return false; if (this.held) continue; if (this.again) { this.again = false; continue; } write(t.length); return true; }
    }
    /* the sound was turned on or off in the middle of a sentence: it starts once more */
    redo() { if (V.talking && !this.held) { this.again = true; V.stop(); } }
    line(list) { const r = list.filter(k => !this.used[k]), k = (r.length ? r : list)[0]; this.used[k] = 1; return k; }
    /* pause: the sentence is said again from its beginning afterward */
    hold(b) { this.held = !this.held; b.textContent = this.held ? 'Go on' : 'Pause'; if (this.held) V.stop(); else { const r = this.wake; this.wake = null; if (r) r(); } }
    begin() { V.stop(); this.held = this.again = false; const r = this.wake; this.wake = null; this.turn++; if (r) r(); return this.turn; }

    /* ---- the cards ---- */
    show(cls, ...x) { const p = this.panel; p.textContent = ''; p.className = 'rh-panel ' + cls; p.append(...x.flat().filter(Boolean)); if (!calm()) { void p.offsetWidth; p.classList.add('rh-in'); } const h = p.querySelector('[tabindex="-1"]'); if (h && this.touched) h.focus({ preventScroll: true });
      /* on a phone, board and cards together just fill the screen, so the bar at the top moves out of the way */
      if (this.touched && !this.room.wide && document.documentElement.scrollHeight > innerHeight + 8) { const y = scrollY + this.stage.getBoundingClientRect().top; if (Math.abs(scrollY - y) > 6) window.scrollTo({ top: y, behavior: calm() || L.speed > 1 ? 'auto' : 'smooth' }); } }
    start() { const n = Object.keys(this.heard).length; this.show('rh-first', el('button', { type: 'button', class: 'rh-raise', onclick: () => this.hand() }, el('span', { html: HAND }), n ? 'Raise your hand again' : 'Raise your hand'), el('p', { text: n ? '' : 'No question is too small.' })); if (this.touched) this.panel.querySelector('button').focus({ preventScroll: true }); }
    async hand() {
      const my = this.begin(); this.touched = true; this.upTo = 1; this.bubble.hidden = true; this.show('rh-none'); this.mood({ look: [.75, .25], brow: .7, smile: 1, r: 'open' }); await nap(calm() ? 200 : 850); if (my !== this.turn) return; const first = !Object.keys(this.heard).length, id = first ? 'h1' : this.line(['h2', 'h3']); setTimeout(() => { if (my === this.turn) { this.upTo = 0; this.list(); } }, 900 / L.speed); await this.say(id, my);
    }
    list() {
      const h = el('h2', { tabindex: '-1', text: 'What is your question?' }); this.show('rh-card', h, el('div', { class: 'rh-list' }, this.list0.map(q => el('button', { type: 'button', class: 'rh-q' + (this.done[q.id] ? ' rh-ok' : ''), onclick: () => this.answer(q, 0) }, el('span', { html: L.mk(q.q) }), this.done[q.id] ? el('i', { html: L.icon.tick, 'aria-label': 'You got this one' }) : null))), el('p', { class: 'rh-soft', text: 'Your question is not here? Write to me in Blackboard.' }));
    }
    /* wipes the board. If something else has begun in this moment, the new drawing stays */
    async wipe() { const my = this.turn; this.showTo = 0; await nap(calm() ? 0 : 260); if (my === this.turn) this.sheet.clear(); this.showTo = 1; this.shown = 1; }
    async answer(q, way, again) {
      const my = this.begin(), ok = () => my === this.turn; this.upTo = 0; this.touched = true; const seen = this.heard[q.id] = this.heard[q.id] || [], steps = q.ways[way]; steps.forEach(s => V.warm(s.say));
      const pause = btn('Pause', () => this.hold(pause), ''), h = el('h2', { tabindex: '-1', html: L.mk(q.q) }); this.show('rh-card rh-now', el('p', { class: 'rh-soft', text: 'You asked:' }), h, el('div', { class: 'answer' }, pause, btn('Skip to the end', () => { this.begin(); /* the whole answer in a moment, every drawing with the time that it would have had */ this.sheet.clear(); steps.forEach(s => { const n = V.length(s.say, true); this.sheet.begin(s, n); for (let k = 0; k < 30; k++) this.sheet.step((n + .34) / 30); }); this.sheet.finish(); this.bubble.hidden = true; finish(); }, 'quiet')));
      const finish = () => { if (!seen.includes(way)) seen.push(way); this.after(q, way); };
      this.mood({ look: [.1, .05], brow: .5, smile: 1, r: 'open' }); if (!await this.say(again ? 'o2' : way || seen.length ? 'o1' : this.line(['a1', 'a2', 'a3']), my)) return; await this.wipe(); if (!ok()) return;
      for (const s of steps) { const secs = V.length(s.say, true); this.sheet.begin(s, secs * L.speed); this.mood({ look: [this.room.wide ? .9 : .7, this.room.wide ? -.25 : -.9], brow: .2, smile: .7, r: 'up' }); setTimeout(() => { if (ok() && !this.held) this.mood({ look: [.1, .05], brow: .4 }); }, secs * 430 / L.speed); if (!await this.say(s.say, my)) return; await nap(340); if (!ok()) return; while (this.held) { await new Promise(r => { this.wake = r; }); if (!ok()) return; } }
      finish();
    }
    after(q, way) { this.mood({ look: [.3, .2], brow: .5, smile: 1, r: 'open' }); const next = (way + 1) % q.ways.length, all = (this.heard[q.id] || []).length >= q.ways.length; this.show('rh-card', el('h2', { tabindex: '-1', text: 'Did that help?' }), el('div', { class: 'answer' }, btn('Now I get it', () => this.check(q), 'solid'), btn(all ? 'Once more, please' : 'Explain it another way', () => this.answer(q, next, all), ''), btn('Another question', () => { this.begin(); this.bubble.hidden = true; this.list(); }, 'quiet'))); }
    async check(q) {
      const my = this.begin(), ok = () => my === this.turn, c = q.check, r = L.dice('raise' + q.id + Date.now()), all = r.mix(c.a.map((a, i) => ({ t: a[0], say: a[1], ok: !i }))); this.mood({ look: [.2, .15], brow: .6, smile: 1, r: 'open' });
      const foot = el('div', { class: 'answer' }), opts = all.map(o => { const b = el('button', { type: 'button', class: 'rh-opt', onclick: () => pick(o, b) }, el('span', { html: L.mk(o.t) })); return b; });
      const pick = async (o, b) => { const mine = this.begin(); b.disabled = true; b.classList.add(o.ok ? 'ok' : 'no'); b.prepend(el('i', { html: o.ok ? L.icon.tick : L.icon.no })); foot.textContent = '';
        if (o.ok) { opts.forEach(x => { x.disabled = true; if (x !== b && !x.classList.contains('no')) x.classList.add('off'); }); this.done[q.id] = 1; foot.append(btn('Raise your hand again', () => this.hand(), 'solid')); this.mood({ brow: .9, smile: 1, look: [.2, .1], r: 'up' }); if (!await this.say(o.say, mine)) return; await nap(300); if (mine !== this.turn) return; this.mood({ r: 'open' }); await this.say(this.list0.every(z => this.done[z.id]) ? 'z2' : 'z1', mine); }
        else { foot.append(btn('Explain it another way', () => this.answer(q, this.heard[q.id] && this.heard[q.id].includes(1) ? 0 : 1), '')); this.mood({ brow: .3, smile: .4, look: [.1, .1], r: 'open' }); await this.say(o.say, mine); } };
      this.show('rh-card', el('h2', { tabindex: '-1', html: L.mk(c.q) }), c.note ? el('p', { class: 'rh-soft', text: c.note }) : null, el('div', { class: 'rh-opts' + (c.a.some(a => L.plain(a[0]).length > 8) ? ' rh-long' : '') + (c.a.some(a => L.plain(a[0]).length > 11) ? ' rh-longer' : ''), role: 'group', 'aria-label': 'Answers' }, opts), foot); if (ok()) await this.say('c1', my);
    }
  }
  T.Raise = Raise;
  T.beginAsk = key => {
    const app = document.getElementById('app'), paint = () => { sound.textContent = V.on ? 'Sound on' : 'Sound off'; sound.setAttribute('aria-label', V.on ? 'Sound on. Turn it off' : 'Sound off. Turn it on'); }, sound = el('button', { type: 'button', class: 'btn quiet pl-sound', onclick: () => { V.on = !V.on; V.keep(); paint(); T.now.redo(); } }, ''); paint(); V.who = 'me';
    const host = el('main', { class: 'rh' }); app.append(T.bar(key, 'Raise your hand', sound), host, el('footer', { class: 'foot-page foot-owner' }, el('div', { class: 'col' }, el('p', { class: 'owner', html: L.ownerLine('../') })))); document.title = 'Raise your hand | ' + L.unitName(T.course(key)); T.now = new Raise(host, key);
  };
})();
