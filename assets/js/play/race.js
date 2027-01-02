/* Physics Lessons, Race the professor: the race. The student is the oryx, the professor runs ahead of it. Six questions; a right answer brings the oryx 1 m forward, a wrong one 1 m back.
   Everything follows the race clock (this.t, in seconds). The professor runs 100 m with 4.00 m/s, so he needs 25.0 s. While a question waits for an answer, this clock almost stands still, so there is no hurry. */
(function () {
  'use strict';
  const L = window.L, el = L.el, T = L.play, A = T.art, V = L.voice, calm = () => L.calm(), nap = ms => new Promise(r => setTimeout(r, ms / L.speed)), { clamp, lerp, ease } = A;
  const SPEED = 4, STOPS = [1.75, 5.5, 9.25, 13, 16.75, 20.5], END = 25, HEAD = 1, N = STOPS.length, minus = n => String(n).replace('-', '\u2212');
  const btn = (t, f, c) => el('button', { type: 'button', class: 'btn' + (c ? ' ' + c : ''), onclick: f }, t);

  /* ---------- sounds ---------- made in the browser, no files. They are off when the voice is off. */
  const snd = T.snd = {
    c: null, n: null,
    wake() { const X = window.AudioContext || window.webkitAudioContext; if (!X) return; const c = snd.c = snd.c || new X(); if (c.state === 'suspended') c.resume().catch(() => {}); if (!snd.n) { const b = snd.n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } },
    get ok() { return V.on && snd.c && snd.c.state === 'running'; },
    puff(f, q, v, d, when) { if (!snd.ok) return; const c = snd.c, t = c.currentTime + (when || 0), s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = snd.n; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(c.destination); s.start(t, Math.random() * .8, d + .05); },
    tone(f, v, d, when, type) { if (!snd.ok) return; const c = snd.c, t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0008, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .03); },
    step() { snd.puff(190, 1.1, .62, .1); }, hoof(i) { snd.puff([760, 840, 690, 800][i], 3.4, .66, .07); snd.puff(150, 1, .4, .09); },
    right() { snd.tone(659, .1, .22); snd.tone(988, .1, .42, .1); }, wrong() { snd.tone(233, .12, .2, 0, 'triangle'); snd.tone(185, .12, .34, .13, 'triangle'); },
    /* people cheer: a roar that swells and fades, and clapping hands */
    crowd() { if (!snd.ok) return; const c = snd.c, t = c.currentTime; [[620, 1.1, .2], [1150, 1.3, .16], [2100, 1.6, .07]].forEach(([f, q, v]) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = snd.n; s.loop = true; s.playbackRate.value = .9 + Math.random() * .2; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(.0008, t); g.gain.exponentialRampToValueAtTime(v, t + .35); g.gain.exponentialRampToValueAtTime(v * .3, t + 1.5); g.gain.exponentialRampToValueAtTime(.0008, t + 3.6); s.connect(b); b.connect(g); g.connect(c.destination); s.start(t); s.stop(t + 3.7); }); for (let i = 0; i < 90; i++) snd.puff(1100 + Math.random() * 1500, 1.4, .05 + Math.random() * .08, .045, .15 + Math.pow(Math.random(), 1.3) * 3); }
  };

  /* a small drawing for a question: { h: height, say: what it shows, draw: p => ... }, 300 wide, drawn with the pen of the whiteboard. It becomes a picture that is sharp in every size */
  const picture = T.picture = q => { if (!q || typeof q === 'string') return q || ''; const p = new L.ink.Pen(q.say || 'pic'), h = q.h || 130, f = v => +v.toFixed(1); q.draw(p); return '<svg viewBox="0 0 300 ' + h + '" role="img" aria-label="' + L.esc(q.say || '') + '">' + p.out.map(a => a.n < .6 ? '<circle cx="' + f(a.p[0][0]) + '" cy="' + f(a.p[0][1]) + '" r="' + f(1.75 * a.w) + '" fill="' + a.c + '"/>' : '<polyline points="' + a.p.map(z => f(z[0]) + ',' + f(z[1])).join(' ') + '" fill="none" stroke="' + a.c + '" stroke-width="' + f(2.5 * a.w) + '" stroke-linecap="round" stroke-linejoin="round"/>').join('') + '</svg>'; };

  class Race {
    constructor(host, key, seed) {
      this.spec = L.races[key]; this.key = key; this.seed = seed; this.round = 0; this.turn = 0; this.clock = 0; this.face = { open: 0, smile: .8, brow: 0, sly: 0, look: [.5, 0], blink: 0, next: 2, want: { smile: 1, brow: .3, sly: 0, look: [-.3, .1] } };
      this.cv = el('canvas', { 'aria-hidden': 'true' }); this.g = this.cv.getContext('2d'); this.words = el('p'); this.bubble = el('div', { class: 'rc-bubble', hidden: true, 'aria-hidden': 'true' }, this.words, el('i')); this.card = el('section', { class: 'rc-card', 'aria-label': 'Question' }); this.live = el('p', { class: 'sr', role: 'status' });
      this.stage = el('div', { class: 'rc-stage' }, this.cv, this.bubble, this.card, this.live); this.more = el('section', { class: 'rc-more', hidden: true, 'aria-label': 'What slowed you down' }); host.append(this.stage, this.more);
      this.dust = new A.Dust(); this.fresh(); this.see = new ResizeObserver(() => this.size()); this.see.observe(this.stage); this.size(); document.addEventListener('keydown', e => this.key1(e)); this.intro(); this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    }
    /* everything at its place before the start */
    fresh() { const r = L.dice('race' + this.key + this.seed + '/' + this.round); this.qs = this.spec.places.map(p => { const q = r.pick(p)(r), all = q.a.map((a, i) => ({ t: a[0], why: a[1], ok: !i })); q.opts = r.mix(all); return q; }); Object.assign(this, { phase: 'start', t: 0, i: 0, lead: -HEAD, from: -HEAD, to: -HEAD, ta: 0, got: [], f: 0, wait: 0, shown: false, run: 0, rest: 1, pu: .1, ou: .1, tail: 0, out: 0, base: 'stand', eat: 0, fast: 0, lines: [] }); this.used = {}; if (this.land) this.land.cheer = 0; this.dust.p = []; }

    /* ---- size ---- */
    size() {
      const b = this.stage.getBoundingClientRect(); if (!b.width || (b.width === this.W && b.height === this.H)) return; const W = this.W = b.width, H = this.H = b.height, q = this.q = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3.4e6 / (W * H)));
      this.cv.width = Math.round(W * q); this.cv.height = Math.round(H * q); this.side = H < 520 && W > 560; const f = clamp(Math.min(W / 900, H / 690), .64, 1.06); this.kp = .36 * (.35 + .65 * f); this.ko = this.kp * 1.3; this.S = 245 * this.kp; this.land = new A.Land(W, H, f, q, this.S); this.land.cheer = this.phase === 'end' ? 1 : 0; this.cam = null; if (this.last) { this.draw(); this.settle(); }
    }
    /* how far the lead is drawn: a large one a little smaller than it is, so that both stay in the picture */
    gap(x) { const G = this.W * (this.side ? .13 : .3) / this.S; return G * Math.tanh(x / G); }

    /* ---- the clock ---- */
    loop(now) { requestAnimationFrame(this.loop); const dt = Math.min(.05, (now - this.last) / 1000) * L.speed; this.last = now; if (!this.W || !dt) return; this.step(dt); this.draw(); }
    step(dt) {
      this.clock += dt; let r = 0, v = 0;
      if (this.phase === 'run') {
        const to = this.i < N ? STOPS[this.i] : END, left = to - this.t, want = this.i < N ? clamp(left / .4, .05, 1) : 1; this.f += (want - this.f) * Math.min(1, dt * (want < this.f ? 30 : 7)); r = Math.min(left, dt * this.f); if (this.i < N && left < .45 && !this.shown) { this.shown = true; this.ask(); } if (left - r < .004) { r = left; if (this.i < N) { this.phase = 'think'; this.wait = 0; if (!this.shown) { this.shown = true; this.ask(); } } else this.cross(); }
      } else if (this.phase === 'think') { this.wait += dt; r = dt * .03 * Math.exp(-this.wait / 9); this.f = .05; }
      this.t += r; v = r * SPEED; if (this.phase === 'end') { this.tail += dt; const o = 2.6 * (1 - Math.exp(-this.tail / .62)); v = o - this.out; this.out = o; }
      /* the lead glides to its new value while both run on */
      if (this.lead !== this.to) { const u = clamp((this.t - this.ta) / Math.max(.2, (this.i < N ? STOPS[this.i] : END) - this.ta) * 1.12, 0, 1); this.lead = u >= 1 ? this.to : lerp(this.from, this.to, ease(u)); }
      const goal = this.phase === 'end' ? 1 - ease((this.tail - .35) / 1) : this.phase === 'start' ? 0 : 1, near = (a, b, k) => a + (b - a) * Math.min(1, dt * k); this.run = this.phase === 'end' ? goal : near(this.run, goal, 5); this.rest = 1 - this.run; this.steps(v, near);
      this.eat = near(this.eat, this.to < this.from && this.phase === 'run' && this.lead !== this.to ? 1 : this.phase === 'end' && this.won === false ? 1 : 0, 6); this.fast = near(this.fast, this.to > this.from && this.phase === 'run' && this.lead !== this.to ? 1 : 0, 4); this.dust.step(Math.min(dt, r * 1.05 + (this.phase === 'end' || this.phase === 'start' ? dt : dt * .05))); this.mood(dt, near);
    }
    /* the feet: how far both are in their stride, and what happens when a foot comes down */
    steps(v, near) {
      if (v <= 0) return; const S = this.S, px = v * S, Xp = this.xp() * S, Xo = this.xo() * S, k = this.kp, o = this.ko, before = this.pu; this.pu += px / (T.RUN.stride * k); const hard = this.f > .4 || this.phase === 'end';
      if (Math.floor(this.pu * 2) > Math.floor(before * 2) && hard) { snd.step(); this.dust.add(Xp - 70 * k + 60 * k, this.land.far, 2, .55 * this.land.f); }
      const u0 = this.ou % 1, air = u0 > .333 && u0 < .4167 || u0 > .75 ? 1.7 : 1, vo = px * (1 + .22 * this.fast - .2 * this.eat); this.ou += vo / (T.oryx.stride * o * air); const u1 = this.ou - Math.floor(this.ou - u0) + 0;
      [0, .0833, .4167, .5].forEach((p, i) => { const hit = Math.floor(this.ou - p) > Math.floor(this.ou - vo / (T.oryx.stride * o * air) - p); if (hit && hard) { snd.hoof(i); this.dust.add(Xo - 215 * o + (i < 2 ? -40 : 120) * o, this.land.near, 2 + Math.round(2 * this.fast), (.8 + .35 * this.fast) * this.land.f, 1 + this.fast); } });
    }
    xp() { return Math.min(this.t, END) * SPEED + this.out; }
    xo() { return this.xp() + this.gap(this.lead); }
    mood(dt, near) { const f = this.face, w = f.want, loud = V.loud(); f.open = near(f.open, loud != null ? Math.min(1, loud * 1.25) : V.talking ? .3 + .3 * Math.sin(this.clock * 17) * Math.sin(this.clock * 7.3) : this.phase === 'end' && this.won ? .34 + .22 * Math.sin(this.clock * 6.4) : this.phase === 'end' ? .5 : this.phase === 'start' ? .36 : .2, 24); ['smile', 'brow', 'sly'].forEach(k => { f[k] = near(f[k], w[k], 6); }); f.look = f.look.map((x, i) => near(x, w.look[i], 7)); f.next -= dt; if (f.next < 0) { f.b = .16; f.next = 2.2 + Math.random() * 3.2; } f.b = Math.max(0, (f.b || 0) - dt); f.blink = f.b ? Math.sin(Math.PI * f.b / .16) : 0; }

    /* ---- the picture ---- */
    draw() {
      const g = this.g, { W, H, q, S, kp, ko, land } = this; if (!W) return; g.setTransform(q, 0, 0, q, 0, 0); const Xp = this.xp() * S, Xo = this.xo() * S, hip = Xp - 70 * kp, mid = Xo - 215 * ko;
      let a = Math.min(hip - 120 * kp, mid - 185 * ko), b = Math.max(hip + 130 * kp, Xo + 6); if (this.phase === 'end') b = Math.max(b, 100 * S + 60 * land.f); const goal = (a + b) / 2 - W * (this.side ? .755 : this.phase === 'end' ? .5 : .465);
      if (this.cam == null) { this.cam = goal; this.camX = Xp; } this.cam += Xp - this.camX; this.camX = Xp; this.cam += (goal - this.cam) * (calm() ? 1 : .045); const cam = this.cam, t = calm() ? 1 : this.clock; land.back(g, cam, t);
      /* the air that rushes past when the oryx speeds up */
      if (this.fast > .05 && !calm()) for (let i = 0; i < 7; i++) { const L0 = (60 + 26 * (i % 3)) * land.f, x = mid - cam - 190 * ko - ((t * 620 + i * 97) % (300 * land.f)), y = land.near - (52 + i * 23) * land.f; A.limb(g, [[x, y], [x - L0, y]], 2.6 * land.f, 'rgba(255,255,255,' + (.5 * this.fast * (.5 + .5 * Math.sin(i * 2.1 + 1))).toFixed(3) + ')'); }
      const shade = (x, y, rx, s) => { g.save(); g.translate(x, y); g.scale(1, .1); const z = g.createRadialGradient(0, 0, 0, 0, 0, rx); z.addColorStop(0, 'rgba(50,16,6,' + s + ')'); z.addColorStop(1, 'rgba(50,16,6,0)'); g.fillStyle = z; g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); };
      /* the professor, in the lane behind */
      const hop = this.phase === 'end' && !this.won && this.run < .1 && !calm() ? Math.abs(Math.sin(t * 5.4)) * 26 : 0, sway = Math.sin(t * 1.6), base = Object.assign({}, A.POSE[this.base]); if (this.base === 'stand') { base.nU += sway * 1.6; base.fU -= sway * 1.6; } if (this.base === 'wave') base.fE += Math.sin(t * 7) * 15; if (this.base === 'cheer') { base.nU += Math.sin(t * 10.8) * 7; base.fU -= Math.sin(t * 10.8) * 7; } if (this.base === 'tired') { const br = Math.sin(t * 6.4); base.lean += br * 1.6; base.head -= br * 1.2; }
      const pose = A.blend(base, A.runPose(this.pu), this.run), F = this.face, face = { t, open: F.open, smile: F.smile, brow: F.brow, sly: F.sly, look: F.look, blink: F.blink, tilt: F.look[0] * -.22 }; shade(hip - cam + 10 * kp, land.far + 1, 130 * kp, .5); A.runner(g, hip - cam, land.far - hop * kp, kp, pose, face); this.sweat = (this.sweat || 0) + ((this.lead > .4 && this.phase !== 'start' ? 1 : 0) - (this.sweat || 0)) * .05; this.dust.draw(g, cam);
      /* the oryx, in front */
      const u = ((this.ou % 1) + 1) % 1, fly = (u > .333 && u < .4167 ? 7 * Math.sin(Math.PI * (u - .333) / .0837) : u > .75 ? 15 * Math.sin(Math.PI * (u - .75) / .25) : 0) * this.run * (1 - .5 * this.eat), nod = this.rest * Math.sin(t * 1.1) * 2.4 + this.eat * (this.phase === 'end' ? 24 : 9) + (this.phase === 'end' && this.won ? -7 * this.rest : 0); shade(mid - cam + 4, land.near + 1, 168 * ko, .5); A.oryx(g, mid - cam, land.near - fly * ko, ko, u, { shadow: 0, rest: this.rest, nod, grass: this.eat > .4 ? t : 0 });
      /* who is who */
      const neck = (pose.lean) * Math.PI / 180, h2 = (pose.lean + pose.head) * Math.PI / 180, hx = hip - cam + kp * (4 * Math.cos(neck) + 182 * Math.sin(neck) + 62 * Math.sin(h2)), hy = land.far - kp * (pose.hip + 182 * Math.cos(neck) + 128 * Math.cos(h2)); this.head = [hx, hy]; if (this.sweat > .03) for (let i = 0; i < 3; i++) { const p = (t * 1.15 + i / 3) % 1, x = hx - (30 + 34 * p + 7 * i) * kp, y = hy + (26 + 9 * i - 62 * p + 104 * p * p) * kp; g.globalAlpha = this.sweat * (1 - p) * Math.min(1, p * 8); A.ell(g, x, y, 4.6 * kp, 6.6 * kp, '#eefaff', -.5); A.ell(g, x, y, 3.4 * kp, 5.2 * kp, '#7cc7ea', -.5); g.globalAlpha = 1; } const tag = (s, x, y, c) => { g.font = '700 ' + 15 * (.5 + .5 * land.f) + 'px ' + L.draw.FONT; const w = g.measureText(s).width + 20, hh = 25 * (.5 + .5 * land.f); L.draw.box(g, x - w / 2, y - hh, w, hh, hh / 2, c); L.draw.text(g, s, x, y - hh / 2 + .5, { s: 15 * (.5 + .5 * land.f), b: 700, a: 'center', c: '#fff' }); };
      if (this.bubble.hidden) tag('Professor', hx, hy - 10 - hop * kp, '#84238f'); tag('You', mid - cam, H - 7 * land.f, '#1c1420'); this.place();
    }
    /* the speech bubble stays above his head */
    place() { const b = this.bubble; if (b.hidden || !this.head) return; const w = b.offsetWidth, h = b.offsetHeight, low = this.side && !this.card.hidden ? this.card.offsetLeft + this.card.offsetWidth + 8 : 10, x = clamp(this.head[0] - 52, low, Math.max(low, this.W - w - 10)), top = this.head[1] - 15 - h; b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + top.toFixed(1) + 'px)'; b.style.setProperty('--tip', clamp(this.head[0] - x - 11, 16, w - 38).toFixed(1) + 'px'); }

    /* Is there room for the bubble between the card and his head? If not, his words go into the card. If the card would then cover his head, they are only spoken. */
    settle() { const b = this.bubble, c = this.card, a = this.aside, low = () => c.hidden || this.side ? 0 : c.offsetTop + c.offsetHeight; if (!this.head || b.hidden) return; if (a) a.hidden = true; const ok = this.head[1] - 15 - b.offsetHeight > low() + 4; b.classList.toggle('rc-off', !ok); if (!ok && a) { a.hidden = false; if (low() > this.head[1] + 4) a.hidden = true; } }

    /* ---- what the professor says ---- */
    async talk(id, word) { const my = ++this.turn, t = T.say[id]; this.words.textContent = t; this.bubble.hidden = false; if (this.aside) this.aside.textContent = t; this.settle(); await V.say(t, { real: true, word }); if (my !== this.turn) return; await nap(900); if (my === this.turn) this.bubble.hidden = true; }
    /* a line that was not used yet in this race */
    line(list) { const r = list.filter(k => !this.used[k]), k = (r.length ? r : list)[Math.floor(Math.random() * (r.length || list.length))]; this.used[k] = 1; return k; }

    /* ---- the cards ---- */
    show(...x) { const c = this.card; c.classList.remove('rc-done'); c.textContent = ''; this.aside = null; c.append(...x.filter(Boolean)); c.hidden = false; c.classList.remove('rc-in'); if (!calm()) { void c.offsetWidth; c.classList.add('rc-in'); } this.settle(); }
    intro() { this.show(el('h1', { text: 'Race the professor' }), el('p', { html: L.mk('You are the oryx. I start ' + HEAD + ' m ahead of you.') }), el('p', { html: L.mk('You get six questions about ' + this.spec.about + '. A right answer brings you 1 m forward, a wrong one 1 m back.') }), el('p', { class: 'rc-soft', text: 'There is no clock. The race waits while you think.' }), el('div', { class: 'answer' }, btn('Start the race', () => this.start(true), 'solid'))); }
    async start(first) {
      const my = ++this.turn; snd.wake(); Object.values(T.say).forEach(V.warm); this.card.hidden = true; this.more.hidden = true; this.more.textContent = ''; this.stage.scrollIntoView({ block: 'end', behavior: 'auto' }); const f = this.face.want; f.look = [.2, .1]; this.base = 'stand';
      if (first) { this.base = 'wave'; f.look = [-.8, .2]; f.sly = 1; this.talk('s1'); const mine = this.turn; this.cv.onclick = () => { this.cv.onclick = null; this.bubble.hidden = true; V.stop(); }; await this.said(mine); this.cv.onclick = null; if (this.turn !== mine && this.turn !== mine + 1) return; } this.base = 'ready'; f.look = [.9, 0]; f.sly = 0; f.brow = .4; await nap(260); let gone = false; const go = () => { if (gone) return; gone = true; this.phase = 'run'; this.f = 0; this.live.textContent = 'The race is on.'; }, t = T.say.s2, at = t.indexOf('Go'), rec = V.on && V.has(t) ? L.recorded[V.key(t)][1].replace(/0+$/, '') : ''; let set = false; /* the start follows the sound: the last word begins after the last silence */
      await this.talk('s2', n => { if (rec) { if (!set) { set = true; setTimeout(go, ((rec.lastIndexOf('0') + 1) / 12 * 1000 / V.rate + 40) / L.speed); } } else if (n >= at) go(); }); go();
    }
    /* waits until a line is over, or something else has begun */
    said(my) { return new Promise(r => { const w = setInterval(() => { if (my !== this.turn || this.bubble.hidden) { clearInterval(w); r(); } }, 40); }); }
    where(x) { return x > 0 ? 'You are ' + x + '\u00a0m ahead' : x < 0 ? 'You are ' + -x + '\u00a0m behind' : 'Side by side'; }
    dots() { return el('span', { class: 'rc-dots', 'aria-hidden': 'true' }, STOPS.map((s, k) => { const r = this.got[k]; return el('i', { class: r ? (r.ok ? 'ok' : 'no') : k === this.i ? 'is' : '', html: r ? (r.ok ? L.icon.tick : L.icon.no) : '' }); })); }
    ask() {
      const q = this.q1 = this.qs[this.i], i = this.i; this.open = true; this.opts = q.opts.map((o, j) => el('button', { type: 'button', class: 'rc-opt', onclick: () => this.pick(j) }, el('span', { html: L.mk(o.t) }))); this.fb = el('div', { class: 'rc-fb' }); this.pos = el('span', { class: 'rc-pos', text: this.where(this.to) }); const h = el('h2', { tabindex: '-1', html: L.mk(q.q) });
      this.show(el('div', { class: 'rc-top' }, this.dots(), el('span', { class: 'sr', text: 'Question ' + (i + 1) + ' of ' + N + '.' }), this.pos), el('div', { class: 'rc-q' + (q.pic ? ' rc-two' : '') }, el('div', {}, h, q.note ? el('p', { class: 'rc-soft', html: L.mk(q.note) }) : null), q.pic ? el('div', { class: 'rc-pic', html: picture(q.pic) }) : null), el('div', { class: 'rc-opts' + (q.opts.every(o => L.plain(o.t).length <= 9) ? ' rc-short' : ''), role: 'group', 'aria-label': 'Answers' }, this.opts), this.fb); this.stage.classList.toggle('rc-long', false); h.focus({ preventScroll: true }); this.face.want = { smile: .7, brow: .3, sly: 0, look: [.1, -.5] };
    }
    key1(e) { if (!this.open || e.ctrlKey || e.metaKey || e.altKey) return; const k = '123'.indexOf(e.key); if (e.key && k >= 0 && this.opts[k]) { e.preventDefault(); this.pick(k); } }
    pick(j) {
      if (!this.open) return; this.open = false; const q = this.q1, o = q.opts[j], ok = o.ok, r = q.opts.findIndex(x => x.ok); this.got.push({ q, ok, o }); this.opts.forEach((b, k) => { b.disabled = true; b.classList.add(k === r ? 'ok' : k === j ? 'no' : 'off'); if (k === r || k === j) b.prepend(el('i', { html: k === r ? L.icon.tick : L.icon.no })); });
      this.card.classList.add('rc-done'); this.from = this.lead; this.to = this.to + (ok ? 1 : -1); this.card.querySelector('.rc-dots').replaceWith(this.dots()); this.pos.textContent = this.where(this.to); this.aside = el('p', { class: 'rc-say', hidden: true }); const on = btn('Keep running', () => this.go(), 'solid');
      this.fb.append(el('div', {}, this.aside, ok ? el('p', {}, el('b', { text: 'Right. ' }), el('span', { html: L.mk(q.why) })) : [el('p', {}, el('b', { text: 'Not quite. ' }), el('span', { html: L.mk(o.why) })), el('p', { html: L.mk(q.why) })])); if (!ok || calm()) this.fb.append(el('div', { class: 'answer' }, on)); this.live.textContent = (ok ? 'Right. ' : 'Not quite. ' + L.plain(o.why) + ' ') + L.plain(q.why) + ' ' + this.where(this.to) + '.'; (ok ? snd.right : snd.wrong)();
      const w = this.face.want, again = this.got.length > 1 && this.got[this.got.length - 2].ok; if (ok) { Object.assign(w, { smile: -.1, brow: 1, sly: 0, look: [this.to > 0 ? .8 : -.8, .2] }); this.talk(this.line(['r1', 'r3', 'r4', 'r5', 'r6', 'r7'].concat(again ? ['r2', 'r2'] : []))); if (!calm()) setTimeout(() => this.go(), 420 / L.speed); } else { Object.assign(w, { smile: 1, brow: .2, sly: 1, look: [-.5, .1] }); this.talk(this.line(['w1', 'w2', 'w3', 'w4', 'w5', 'w6'])); on.focus({ preventScroll: true }); }
    }
    /* on with the race. Without moving pictures, the runners are simply at the next place */
    go() {
      if (this.open || this.phase === 'run' || this.phase === 'end') { if (this.phase !== 'run' || this.i >= N || this.got.length <= this.i) return; } const b = this.fb && this.fb.querySelector('.answer'); if (b) b.remove(); this.settle(); this.i++; this.shown = false; this.ta = this.t; this.phase = 'run'; this.face.want.look = [.9, 0];
      if (calm()) { this.t = this.i < N ? STOPS[this.i] : END; this.lead = this.from = this.to; this.cam = null; if (this.i < N) { this.shown = true; this.phase = 'think'; this.wait = 99; this.ask(); } else this.cross(); }
    }
    cross() {
      if (this.phase === 'end') return; this.phase = 'end'; this.tail = 0; const x = this.to, n = this.got.filter(r => r.ok).length; this.won = x > 0; this.base = this.won ? 'tired' : 'cheer'; this.land.cheer = 1; snd.crowd(); this.face.want = this.won ? { smile: .1, brow: .9, sly: 0, look: [-.2, .1] } : { smile: 1, brow: .6, sly: 0, look: [0, 0] }; if (calm()) { this.out = 2.6; this.tail = 9; } const my = this.turn; setTimeout(() => { if (my === this.turn || this.phase === 'end') this.result(n, x); }, calm() ? 0 : 1250 / L.speed);
    }
    result(n, x) {
      if (this.phase !== 'end' || this.done === this.round + 1) return; this.done = this.round + 1; const v = s => L.fix((100 + s + HEAD) / END, 2), miss = this.got.filter(r => !r.ok), h = el('h2', { tabindex: '-1', class: 'rc-big', text: x > 0 ? 'You win by ' + x + '\u00a0m' : 'I win by ' + -x + '\u00a0m' });
      this.show(el('div', { class: 'rc-top' }, this.dots(), el('span', { class: 'rc-pos', text: n + ' of ' + N + ' right' })), h, el('p', { html: L.mk(x === -HEAD ? 'We both ran ' + v(x) + ' m/s on average. My head start made the difference.' : 'You ran ' + v(x) + ' m/s on average. I ran ' + L.fix(SPEED, 2) + ' m/s.') }), el('div', { class: 'answer' }, btn('Race again with new questions', () => this.again(), 'solid'), miss.length ? btn(miss.length > 1 ? 'See your mistakes' : 'See your mistake', () => this.more.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }), '') : null)); h.focus({ preventScroll: true });
      this.more.textContent = ''; this.more.hidden = !miss.length; if (miss.length) this.more.append(el('div', { class: 'col' }, el('h2', { text: 'What slowed you down' }), miss.map(r => el('div', { class: 'rc-miss' }, el('p', { class: 'rc-mq', html: L.mk(r.q.q) }), r.q.pic ? el('div', { class: 'rc-pic', html: picture(r.q.pic) }) : null, el('p', { class: 'rc-mn' }, el('i', { html: L.icon.no }), el('span', {}, el('b', { html: L.mk(r.o.t) + '. ' }), el('span', { html: L.mk(r.o.why) }))), el('p', { class: 'rc-mk' }, el('i', { html: L.icon.tick }), el('span', {}, el('b', { html: L.mk(r.q.opts.find(o => o.ok).t) + '. ' }), el('span', { html: L.mk(r.q.why) }))))))); this.talk(n === N ? 'e6' : x >= 3 ? 'e5' : x > 0 ? 'e4' : x === -1 ? 'e3' : 'e0');
    }
    again() { V.stop(); this.turn++; this.bubble.hidden = true; this.round++; this.fresh(); this.cam = null; window.scrollTo({ top: 0, behavior: 'auto' }); this.start(false); }
  }
  T.Race = Race;
  T.beginRace = key => {
    const s = L.races[key], app = document.getElementById('app'), q = new URLSearchParams(location.search), paint = () => { sound.textContent = V.on ? 'Sound on' : 'Sound off'; sound.setAttribute('aria-label', V.on ? 'Sound on. Turn it off' : 'Sound off. Turn it on'); }, sound = el('button', { type: 'button', class: 'btn quiet pl-sound', onclick: () => { V.on = !V.on; V.keep(); if (!V.on) V.stop(); else snd.wake(); paint(); } }, ''); paint(); V.who = 'me';
    const host = el('main', { class: 'rc' }); app.append(T.bar(key, 'Race the professor', sound), host, el('footer', { class: 'foot-page foot-owner' }, el('div', { class: 'col' }, el('p', { class: 'owner', html: L.ownerLine('../') })))); document.title = 'Race the professor | ' + L.unitName(T.course(key)); T.now = new Race(host, key, q.get('seed') || String(Date.now()));
  };
})();
