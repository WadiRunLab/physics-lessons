/* Physics Lessons: the whiteboard. A professor solves problems on it: writes, draws, talks, and asks now and then.
   L.boards['unit-2'] is the list of the examples of a unit (assets/js/unit-2/board.js). An example is a recipe with numbers that can change:
   the same lecture can be given again with the numbers of the student.

   { id, stop (the stop it goes with), level 1|2|3, title, v: { the numbers of the lecture }, own: r => ({ numbers of the student }), make: v => ({
       ask: the problem in words, ans, unit, tol|abs, sci, traps, hint, say     as for every question with a number
       sketch: { w, h, name: (pen, t) => ..., ... }                             drawings by name; with t they keep moving
       steps: [{ say, draw, given, w, box, note, ring, under, point, strike, ask, ... }, ...] }) } */
(function () {
  'use strict';
  const L = window.L, el = L.el, I = L.ink, V = L.voice, P = L.prof, mk = L.mk, TAU = Math.PI * 2, LEVEL = ['', 'Easy', 'Medium', 'Hard'], nap = ms => new Promise(r => setTimeout(r, ms));
  if (!I || !V || !P) return; /* a file is missing: the lessons work without the whiteboard */
  L.boards = L.boards || {};
  const arr = a => a == null ? [] : Array.isArray(a) ? a : [a], lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- lines that are too long ---------- They go on in the next line: best in front of an equal sign, or between two words. */
  const pieces = src => { const out = []; let d = 0, q = false, from = 0, open = false, kind = 0; const cut = (i, k) => { out.push({ s: src.slice(from, i), q: open, z: q, k: kind }); from = i + 1; open = q; kind = k; };
    for (let i = 0; i < src.length; i++) { const c = src[i]; if (c === '"') q = !q; else if (!q && '[{('.includes(c)) d++; else if (!q && ']})'.includes(c)) d--; else if (c === ' ' && !d) { const r = src.slice(i + 1); if (q) cut(i, 1); else if (/^(=|~=|->|<|>)/.test(r)) cut(i, 3); else if (/^[+*-] /.test(r)) cut(i, 2); else if (r[0] === '"') cut(i, 1); } } cut(src.length, 0); return out; };
  const join = p => (p[0].q ? '"' : '') + p.map(q => q.s).join(' ') + (p[p.length - 1].z ? '"' : '');
  const wrap = (src, room, less) => { if (I.width(src) <= room) return [src]; const p = pieces(src), out = []; let a = 0; while (a < p.length) { const w = room - (out.length ? less : 0); let b = a + 1; while (b < p.length && I.width(join(p.slice(a, b + 1))) <= w) b++; if (b < p.length) { let best = b, top = p[b].k; for (let i = b; i > a; i--) if (p[i].k > top) { best = i; top = p[i].k; } b = best; } out.push(join(p.slice(a, b))); a = b; } return out; };

  /* ---------- the board ---------- */
  const Board = L.Board = class {
    constructor(host) { this.host = host; this.cv = el('canvas', { role: 'img' }); this.g = this.cv.getContext('2d'); host.append(this.cv); this.back = document.createElement('canvas'); this.b = this.back.getContext('2d'); this.n = 0; this.ink = 0; this.cam = 0; this.k = 0; this.hand = { x: 0, y: 0, out: 1, on: 0 }; this.age = {}; this.clock = 0; this.who = V.who; }
    load(m) { this.m = m; this.n = 0; this.ink = 0; this.cam = this.to = 0; this.age = {}; this.W = 0; this.full = false; this.spot = null; }

    /* where everything stands. twin: a longer version of the same lecture. Both get the same size of writing, so that nothing jumps when one takes the place of the other. */
    layout(W, tall) { const wide = this.wide = W >= 640, m = this.m; if (this.twin) this.m = this.twin; let fs = wide ? lim(W / 33, 21, 31) : W < 420 ? 20.5 : 23; for (let i = 0; i < 7; i++) { this.place(W, fs, wide); if (!wide || this.H <= tall || fs < 20.5) break; fs *= .955; } if (this.twin) { const H = this.H; this.m = m; this.place(W, fs, wide); if (wide) this.H = Math.max(this.H, H); } this.W = W; this.fs = fs; }
    place(W, fs, wide) {
      const m = this.m, u = fs / 100, pad = this.pad = wide ? Math.round(W * .027) : 14, colW = wide ? W * .46 - pad : W - 2 * pad, x2 = wide ? W * .46 + pad * 1.1 : pad, w2 = W - x2 - pad, items = this.items = [], names = this.names = {}, sk = m.sketch, pen = new I.Pen('marks' + m.title); this.lw = fs * .098; this.tight = 1; this.two = x2; let no = 0;
      const px = (q, x, y, k) => q.map(a => ({ p: a.p.map(r => [x + r[0] * k, y + r[1] * k]), c: a.c, w: a.w * (k / u), n: a.n * k }));
      const put = (src, c, x, top, w, i, o) => {
        o = o || {}; const ln = ++no, k0 = u * (o.s || 1), ls = wrap(src, w / k0, 90); let y = top, x0 = 1e9, x1 = 0;
        ls.forEach((s, n) => { const q = I.line(s, c), dx = n ? fs * .9 : 0, k = Math.min(k0, (w - dx) / q.w), L0 = x + dx; if (k < k0 * .99) this.tight = Math.min(this.tight, k / k0); const up = Math.max(q.up, 60) * k; y += up; items.push({ i, ln, src, gv: o.gv, marks: px(q.marks, L0, y, k), sp: 7.5, y0: y - up, y1: y + q.dn * k, x0: L0, x1: L0 + q.w * k }); Object.entries(q.box).forEach(([a, r]) => { names[a] = [L0 + r[0] * k, y + r[1] * k, L0 + r[2] * k, y + r[3] * k]; }); x0 = Math.min(x0, L0); x1 = Math.max(x1, L0 + q.w * k); y += q.dn * k + (n < ls.length - 1 ? fs * .3 : 0); });
        if (o.name) names[o.name] = [x0, top, x1, y]; return { y, x0, x1, top };
      };
      const draw = (f, i) => { const q = new I.Pen(i); f(q, 0); return q; };
      /* left side: title, sketch, what is given */
      let y = pad * (wide ? .8 : .7); const t = put('"' + m.title + '"', 'b', pad, y, colW, -1, { s: 1.04 }); pen.c('b').cv([[pad - 2, t.y + fs * .16], [pad + (t.x1 - pad) * .5, t.y + fs * .1], [t.x1 + 4, t.y + fs * .17]]); items.push({ i: -1, marks: pen.out.splice(0), sp: 15 }); y = t.y + fs * .62;
      if (sk) { const k = Math.min(colW / sk.w, wide ? 1.35 : 1.05), x = pad + (colW - sk.w * k) / 2; this.sk = { x, y, k }; const y0 = y; Object.entries(sk.at || {}).forEach(([n, r]) => { names[n] = [x + r[0] * k, y0 + r[1] * k, x + r[2] * k, y0 + r[3] * k]; }); y += sk.h * k + fs * .5; m.steps.forEach((s, i) => arr(s.draw).forEach(name => { const f = sk[name]; if (!f) throw new Error('no drawing ' + name); const q = draw(f, name).out, a = px(q, x, this.sk.y, k).map((z, j) => ({ ...z, w: q[j].w })), all = a.flatMap(z => z.p); items.push({ i, name, f: f.length > 1 ? f : null, marks: a, sp: 16 }); if (all.length) names[name] = [Math.min(...all.map(r => r[0])), Math.min(...all.map(r => r[1])), Math.max(...all.map(r => r[0])), Math.max(...all.map(r => r[1]))]; })); }
      { let x = pad, row = 0; m.steps.forEach((s, i) => arr(s.given).forEach(src => { const w = I.width(src) * u * .94; if (!wide && x > pad && x + w > pad + colW) { x = pad; y = row; } const r = put(src, s.gc || 'k', x, y, pad + colW - x, i, { s: .94, gv: 1 }); if (wide) y = r.y + fs * .36; else { row = Math.max(row, r.y + fs * .34); x = r.x1 + fs * 1.1; } })); if (!wide && row) y = row; }
      const left = y;
      /* right side, or below on a phone: the work */
      y = wide ? pad : y + (sk || left > 60 ? fs * .15 : 0);
      m.steps.forEach((s, i) => {
        if (s.gap) y += fs * s.gap;
        arr(s.w).forEach((src, j) => { y = put(src, s.c || 'k', x2, y, w2, i, { name: j ? null : s.id }).y + fs * .44; });
        if (s.box) { y += fs * .3; const r = put(s.box, 'k', x2 + fs * .36, y, w2 - fs * .8, i, { name: s.id }); pen.c('g').w(1.15).r4(r.x0 - fs * .34, r.top - fs * .26, r.x1 - r.x0 + fs * .72, r.y - r.top + fs * .52).w(1); items.push({ i, marks: pen.out.splice(0), sp: 16 }); y = r.y + fs * .72; }
        arr(s.note).forEach(z => { y = put(z, s.nc || 'v', x2, y, w2, i, { s: .84 }).y + fs * .42; });
      });
      m.steps.forEach((s, i) => {
        const at = n => { const r = names[n]; if (!r) throw new Error('nothing with the name ' + n); return r; };
        arr(s.ring).forEach(n => { const [a, b, c, d] = at(n); pen.c('r').el((a + c) / 2, (b + d) / 2 + fs * .04, (c - a) / 2 + fs * .34, (d - b) / 2 + fs * .2); items.push({ i, marks: pen.out.splice(0), sp: 13 }); });
        arr(s.under).forEach(n => { const [a, , c, d] = at(n); pen.c('r').cv([[a, d + fs * .1], [(a + c) / 2, d + fs * .04], [c, d + fs * .12]]).cv([[c, d + fs * .2], [(a + c) / 2, d + fs * .15], [a + (c - a) * .12, d + fs * .22]]); items.push({ i, marks: pen.out.splice(0), sp: 13 }); });
        arr(s.strike).forEach(n => { const [a, b, c, d] = at(n), h = d - b; pen.c('r').w(1.15).cv([[a - 5, d - h * .3], [a + (c - a) * .4, b + h * .52], [c + 6, b + h * .3]]).w(1); items.push({ i, marks: pen.out.splice(0), sp: 13 }); });
      });
      this.H = Math.ceil(Math.max(left, y) + pad * .6); this.line = m.steps.map((s, i) => { const list = []; let D = 0, last = null; items.filter(q => q.i === i).forEach(q => q.marks.forEach((a, j) => { const p = a.p[0], jump = last ? Math.min(.22, Math.hypot(p[0] - last[0], p[1] - last[1]) / (fs * 34)) : .05; D += jump; const from = D; D += Math.max(.03, a.n / (fs * q.sp)); last = a.p[a.p.length - 1]; list.push({ a, q, from, to: D, end: j === q.marks.length - 1 }); })); return { list, D }; });
    }

    /* fits the board to its place. tall: the most it may take of the window */
    fit(tall) {
      const W = Math.round(this.host.clientWidth); if (W < 120 || !this.m) return; /* a window that is being resized can be a few pixels wide for a moment */ const k = Math.min(2.5, window.devicePixelRatio || 1);
      if (W !== this.W || tall !== this.tall) { this.layout(W, tall); this.tall = tall; this.k = 0; }
      const h = Math.round(this.full ? this.H : this.wide ? Math.max(Math.min(this.H, tall), Math.min(tall, W * .5)) : Math.min(this.H, tall)); if (h === this.h && k === this.k) return;
      this.h = h; if (k !== this.k) { this.k = k; const q = this.bk = Math.min(k, Math.sqrt(9e6 / (W * this.H))); this.back.width = Math.round(W * q); this.back.height = Math.round(this.H * q); this.show(this.n, this.ink > 0); } this.cv.width = Math.round(W * k); this.cv.height = Math.round(h * k); this.cv.style.height = h + 'px'; this.aim(true); this.paint();
    }
    stroke(g, a, upto) {
      const p = a.p; g.strokeStyle = g.fillStyle = a.c; if (a.n < .6) { g.beginPath(); g.arc(p[0][0], p[0][1], this.lw * .66 * a.w, 0, TAU); g.fill(); return p[0]; } g.lineWidth = this.lw * a.w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0][0], p[0][1]); let at = p[0];
      if (upto == null) { for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); at = p[p.length - 1]; } else { let left = upto * a.n; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d >= left) { const f = d ? left / d : 0; at = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; g.lineTo(at[0], at[1]); break; } g.lineTo(p[i][0], p[i][1]); left -= d; at = p[i]; } } g.stroke(); return at;
    }
    /* The board as it is before step n. whole: with everything that belongs to step n, too. */
    show(n, whole) { const b = this.b; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, this.back.width, this.back.height); b.setTransform(this.bk, 0, 0, this.bk, 0, 0); this.n = n; this.wet = []; this.at = 0; const old = this.age; /* a drawing that is there already goes on moving, it does not start again */ this.age = whole ? old : {}; this.items.forEach(q => { if (q.i < n || (whole && q.i === n)) { if (q.f) this.age[q.name] = old[q.name] != null ? old[q.name] : this.clock; else q.marks.forEach(a => this.stroke(b, a)); } }); const l = this.line[n]; this.ink = whole && l ? l.D : 0; if (whole && l) this.at = l.list.length; }
    get dry() { const l = this.line[this.n]; return !l || this.at >= l.list.length; }
    /* lets dt seconds pass for the pen */
    write(dt) {
      const l = this.line[this.n]; if (!l || this.at >= l.list.length) { this.hand.on = Math.max(0, this.hand.on - dt); return; } this.ink += dt; this.hand.on = .55;
      while (this.at < l.list.length && l.list[this.at].to <= this.ink) { const z = l.list[this.at++]; if (z.q.f) { this.wet.push(z.a); if (z.end) { this.wet = []; this.age[z.q.name] = this.clock; } } else this.stroke(this.b, z.a); this.hand.x = z.a.p[z.a.p.length - 1][0]; this.hand.y = z.a.p[z.a.p.length - 1][1]; this.ink0 = z.a.c; }
    }
    /* Keeps the place where the pen is in view. The board only moves when it has to, and then a little farther, so that it does not move again with the next line. */
    aim(now) {
      const room = this.H - this.h; let y = this.to || 0;
      if (room <= 2 || this.full || !this.n) y = 0;
      else { let a = 1e9, b = 0; const see = r => { a = Math.min(a, r[1]); b = Math.max(b, r[3]); }, of = n => this.items.forEach(z => { if (z.i === n) z.marks.forEach(m => m.p.forEach(r => see([0, r[1], 0, r[1]]))); }); of(this.n); if (!b) of(this.n - 1); if (this.spot) see(this.spot); if (b) { if (b + this.fs * .9 > y + this.h) y = b + this.fs * 1.2 - this.h + this.h * .22; if (a - this.fs * .5 < y) y = a - this.fs * .9; } }
      this.to = lim(y, 0, Math.max(0, room)); if (now) this.cam = this.to;
    }
    paint(o) {
      if (!this.k || !this.W) return; o = o || {}; const g = this.g, k = this.k, h = this.h, c = this.cam; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
      g.setTransform(k, 0, 0, k, 0, -c * k);
      if (this.spot && this.lit > 0) { const [a, b, d, e] = this.spot, q = this.fs * .22; g.fillStyle = 'rgba(255,221,64,' + .55 * this.lit + ')'; g.beginPath(); if (g.roundRect) g.roundRect(a - q * 1.4, b - q, d - a + 2.8 * q, e - b + 2 * q, q); else g.rect(a - q, b - q, d - a + 2 * q, e - b + 2 * q); g.fill(); }
      if (this.under) this.under(g);
      const s = this.bk; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.back, 0, c * s, this.W * s, h * s, 0, 0, this.W * k, h * k); g.setTransform(k, 0, 0, k, 0, -c * k);
      /* drawings that move */
      this.items.forEach(q => { if (q.f && this.age[q.name] != null) { const p = new I.Pen(q.name), z = this.sk; q.f(p, L.calm() ? (this.m.sketch.still || 0) : Math.max(0, this.clock - this.age[q.name])); p.out.forEach(a => this.stroke(g, { p: a.p.map(r => [z.x + r[0] * z.k, z.y + r[1] * z.k]), c: a.c, w: a.w, n: a.n })); } });
      (this.wet || []).forEach(a => this.stroke(g, a)); const l = this.line[this.n], z = l && l.list[this.at];
      if (z && this.ink > z.from) { const e = this.stroke(g, z.a, (this.ink - z.from) / (z.to - z.from)); this.hand.x = e[0]; this.hand.y = e[1]; this.ink0 = z.a.c; } else if (z && this.ink > 0) { const p = z.a.p[0], f = lim(1 - (z.from - this.ink) / .16, 0, 1); this.hand.x += (p[0] - this.hand.x) * f; this.hand.y += (p[1] - this.hand.y) * f; }
      const H = this.hand; if (H.out < .99 && !o.nohand) { const S = this.wide ? lim(this.fs * 5.2, 110, 160) : this.fs * 4.6, far = H.out * H.out; P.hand(g, H.x + far * (this.W - H.x + S) * .9, H.y + far * (c + h - H.y + S), S, { who: this.who, ink: this.ink0 }); }
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    /* what is on the board, in words */
    words(n) { const m = this.m, t = I.text; return 'Whiteboard. ' + m.title + '. ' + m.steps.slice(0, n).flatMap(s => [...arr(s.given), ...arr(s.w), ...arr(s.box), ...arr(s.note)].map(t)).join('. '); }
  };
  /* a small picture of the finished drawing, for the list */
  Board.thumb = (cv, m, w, h) => { const k = Math.min(2.5, window.devicePixelRatio || 1), g = cv.getContext('2d'), s = m.sketch, z = Math.min((w - 20) / s.w, (h - 16) / s.h), x = (w - s.w * z) / 2, y = (h - s.h * z) / 2; cv.width = Math.round(w * k); cv.height = Math.round(h * k); g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round'; m.steps.forEach(q => arr(q.draw).forEach(name => { const p = new I.Pen(name); s[name](p, s.still || 0); p.out.forEach(a => Board.prototype.stroke.call({ lw: 2.5 * Math.max(.62, z) }, g, { p: a.p.map(r => [x + r[0] * z, y + r[1] * z]), c: a.c, w: a.w, n: a.n })); })); };

  /* a line of the board on a small white strip, for answers that are lines themselves */
  const strip = L.strip = (src, c) => { const q = I.line(src, c), fs = 25, u = fs / 100, up = Math.ceil(Math.max(q.up, 66) * u + 7), w = Math.ceil(q.w * u + 20), h = Math.ceil(up + Math.max(q.dn, 10) * u + 7), k = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)), cv = el('canvas', { class: 'cp-strip', role: 'img', 'aria-label': I.text(src), width: Math.round(w * k), height: Math.round(h * k), style: 'width:' + w + 'px' }), g = cv.getContext('2d'); g.scale(k, k); q.marks.forEach(m => Board.prototype.stroke.call({ lw: fs * .098 }, g, { p: m.p.map(r => [10 + r[0] * u, up + r[1] * u]), c: m.c, w: m.w, n: m.n * u })); return cv; };

  /* ---------- small parts of the page ---------- */
  const IC = { prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12 3.4v9.2L5.4 8z" fill="currentColor"/><path d="M4 3.4v9.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3.4v9.2L10.6 8z" fill="currentColor"/><path d="M12 3.4v9.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', again: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8a4.8 4.8 0 1 0 1.6-3.6M4.6 1.6v3h3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>', sound: '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M2 5.6h2.8L9 2.4v11.2L4.8 10.4H2z" fill="currentColor"/><path d="M11.8 5.2a4 4 0 0 1 0 5.6M14.2 3a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', mute: '<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M2 5.6h2.8L9 2.4v11.2L4.8 10.4H2z" fill="currentColor"/><path d="M12.2 5.6l4.8 4.8M17 5.6l-4.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' };
  const chip = n => el('span', { class: 'lvl l' + n }, el('i'), el('i'), el('i'), LEVEL[n]);
  const icon = (html, label, go, cls) => el('button', { type: 'button', class: 'key' + (cls ? ' ' + cls : ''), 'aria-label': label, title: label, onclick: go, html });
  const stopOf = (unit, ex) => unit.stops.find(s => s.id === ex.stop);
  const work = id => { const W = L.work(), b = W.board = W.board || {}; return b[id] = b[id] || {}; };
  /* about how long the lecture takes, in seconds */
  const secs = m => m.steps.reduce((t, s) => t + 1.1 + (s.say || s.ask.q).length * .069 + (s.ask ? 12 : 0), 0), mins = m => Math.max(1, Math.round(secs(m) / 60 + .3));
  /* Is this example recorded? A single missing sentence is only shown, and all the others are still spoken. */
  const real = m => { const l = L.boardLines(m); return l.filter(q => V.has(q[0])).length > l.length / 2; }, taped = () => V.who === 'me' && !!L.recorded;
  const made = (ex, v) => Object.assign(ex.make(v || ex.v), { title: ex.title, v: v || ex.v });
  const tray = () => el('div', { class: 'tray', 'aria-hidden': 'true' }, ['k', 'b', 'r', 'g'].map(c => el('i', { style: '--m:' + I.color[c], 'data-c': I.color[c] })), el('u'));

  /* ---------- the choice of professor, voice and speed ---------- */
  const settings = (after) => {
    const d = el('dialog', { class: 'ask-box voice-box' }), faces = {}, shut = L.ui.btn('Done', () => d.close(), 'solid'), sel = el('select', { id: 'voice-name', onchange: () => { if (sel.value) V.pick[V.who] = sel.value; else delete V.pick[V.who]; } });
    const fill = () => { const q = V.two(), l = [['us', q.us && V.woman(q.us) ? 'US English, female' : 'US English'], ['uk', 'UK English, male']].filter(o => q[o[0]]); sel.textContent = ''; l.forEach(o => sel.append(el('option', { value: o[0], text: o[1] }))); if (!l.length) sel.append(el('option', { value: '', text: V.best(V.who) ? 'The voice of this device' : 'This device has no English voice' })); else sel.value = q[V.pick[V.who]] ? V.pick[V.who] : l[0][0]; sel.disabled = l.length < 2; if (taped()) { sel.textContent = ''; sel.append(el('option', { value: '', text: 'Prof. Hammouri\u2019s own voice' })); sel.disabled = true; } tell.textContent = (taped() ? 'This is Prof. Hammouri\u2019s own voice, spoken by a computer. With your own numbers there is only the writing, and you read along.' : 'The voices belong to your phone or computer, so they sound different on every device.') + ' No sound? Turn the volume up, and check the mute switch on the side of a phone.'; }, tell = el('p', { class: 'after' }); V.onlist = fill;
    const who = id => { V.who = id; Object.entries(faces).forEach(([k, b]) => b.setAttribute('aria-pressed', String(k === id))); fill(); if (after) after(); };
    const face = (id, name) => { const cv = el('canvas', { width: 184, height: 184, 'aria-hidden': 'true' }), g = cv.getContext('2d'); g.scale(2, 2); P.draw(g, 92, 92, { who: id, smile: .8, t: 1 }); return faces[id] = el('button', { type: 'button', class: 'face', 'aria-label': name, onclick: () => who(id) }, cv); };
    const rates = [[.8, 'Slow'], [1, 'Normal'], [1.25, 'Fast'], [1.5, 'Faster']], seg = el('div', { class: 'rates', role: 'group', 'aria-label': 'Speed' }), paint = () => [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', String(rates[i][0] === V.rate))); rates.forEach(([r, n]) => seg.append(L.ui.btn(n, () => { V.rate = r; paint(); }))); paint();
    d.append(el('h2', { text: 'Professor, voice and speed' }), el('div', { class: 'faces' }, face('me', 'Prof. Hammouri'), face('a', 'Another professor')), el('label', { for: 'voice-name', text: 'Voice' }), sel, L.ui.btn('Listen', () => V.say(L.boardExtras[0], { real: taped() }), 'quiet'), el('p', { class: 'lab2', text: 'Speed' }), seg, tell, el('div', { class: 'answer' }, shut));
    const was = V.on; V.on = true; V.dead = false; d.addEventListener('close', () => { V.stop(); V.on = was; V.onlist = null; V.keep(); d.remove(); if (after) after(true); }); document.body.append(d); who(V.who); d.showModal();
  };

  /* ---------- the lecture ---------- */
  const Lecture = class {
    constructor(host, ex, o) {
      this.ex = ex; this.o = o; this.turn = 0; this.playing = false; this.pace = 1; this.face = { who: V.who, smile: .7, look: [0, 0], open: 0, brow: 0, up: 0, hand: '', t: 0, blink: 0, tilt: 0, nod: 0, photo: V.who === 'me' ? 1 : 0 }; this.next = 2; this.mood = {};
      this.stage = el('div', { class: 'board', onclick: e => this.tap(e) }); this.pot = tray(); this.big = el('button', { type: 'button', class: 'big-play', onclick: e => { e.stopPropagation(); this.play(); } }); this.stage.append(this.big);
      this.pcv = el('canvas', { 'aria-hidden': 'true' }); this.tag = el('span', { class: 'tag-name', text: 'Prof. Hammouri' }); this.cap = el('p', { class: 'cap' }); this.quiz = el('div', { class: 'quiz' }); this.live = el('p', { class: 'sr', 'aria-live': 'polite' });
      this.bPlay = icon(L.icon.play, 'Play', () => this.toggle(), 'main'); this.bPrev = icon(IC.prev, 'One step back', () => this.go(this.i - 1)); this.bNext = icon(IC.next, 'Next step', () => this.go(this.i + 1)); this.bVoice = icon('', '', () => { V.on = !V.on; V.keep(); this.keys(); if (this.playing) this.go(this.i, true); }); this.bSet = el('button', { type: 'button', class: 'key text', 'aria-label': 'Professor, voice and speed', onclick: () => { this.pause(); settings(() => { this.face.who = this.board.who = V.who; this.keys(); this.wake(); }); } });
      this.bar = el('input', { type: 'range', min: 0, step: 1, 'aria-label': 'Step', oninput: () => this.go(+this.bar.value) }); this.count = el('span', { class: 'count2' });
      host.append(el('div', { class: 'board-grid' }, el('div', { class: 'board-box' }, this.stage, this.pot), el('div', { class: 'talk' }, el('div', { class: 'who' }, this.pcv, this.tag), el('div', { class: 'bubble' }, this.cap), this.quiz, el('div', { class: 'deck' }, el('div', { class: 'deck-line' }, this.bar, this.count), el('div', { class: 'deck-keys' }, this.bPrev, this.bPlay, this.bNext, this.bVoice, this.bSet)))), this.live);
      this.board = new Board(this.stage); this.host = host; P.face.addEventListener('load', this.seenFace = () => this.wake()); V.onlost = () => { this.note.hidden = !V.on; }; V.onfound = () => { this.note.hidden = true; }; this.note = el('p', { class: 'no-voice', hidden: true, text: 'No voice comes from this device right now. Read along, or open the page in Chrome, Edge or Safari.' }); host.append(this.note);
      this.load(made(ex));
      this.size = () => { cancelAnimationFrame(this.sz); this.sz = requestAnimationFrame(() => this.fit()); }; this.eye = new ResizeObserver(this.size); this.eye.observe(this.stage); window.addEventListener('resize', this.size); this.hide = () => { if (document.hidden) this.pause(); }; document.addEventListener('visibilitychange', this.hide); this.seen = true; this.io = new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake(); }, { rootMargin: '60px' }); this.io.observe(host);
      this.keyed = e => { if (e.target.closest('input[type=text],textarea,select') || e.metaKey || e.ctrlKey || e.altKey || !this.host.contains(document.activeElement)) return; if (e.key === 'ArrowRight' && e.target !== this.bar) { e.preventDefault(); this.go(this.i + 1); } else if (e.key === 'ArrowLeft' && e.target !== this.bar) { e.preventDefault(); this.go(this.i - 1); } }; document.addEventListener('keydown', this.keyed);
      L.labs = (L.labs || []).concat(this);
    }
    close() { this.dead = true; this.turn++; P.face.removeEventListener('load', this.seenFace); clearTimeout(this.idle); V.stop(); V.onlost = V.onfound = null; this.eye.disconnect(); this.io.disconnect(); window.removeEventListener('resize', this.size); document.removeEventListener('visibilitychange', this.hide); document.removeEventListener('keydown', this.keyed); cancelAnimationFrame(this.raf); this.raf = 1; }
    load(m, mine) { this.turn++; V.stop(); this.playing = false; this.m = m; this.mine = !!mine; this.own = !mine && real(m); if (this.own && taped() && V.on) V.warm(m.steps[0].say || m.steps[0].ask.q); this.i = 0; this.over = false; this.quiz.textContent = ''; this.board.load(m); this.bar.max = m.steps.length; this.fit(); this.say0(mine ? 'The same problem with your numbers. Press play.' : ''); this.keys(); this.wake(); }
    say0(s) { this.words = null; this.cap.textContent = s || 'Press play. I will solve this one with you, step by step, and ask you something on the way.'; this.cap.className = 'cap idle'; }
    get n() { return this.m.steps.length; }
    tall() { return this.stage.clientWidth >= 640 ? lim(innerHeight - 54 - 34 - (this.host.clientWidth < 1000 ? 210 : 0), 330, 780) : lim(innerHeight * .47, 270, 520); }
    fit() { if (this.dead) return; this.board.fit(this.tall()); const r = this.pcv.parentNode.getBoundingClientRect(), k = Math.min(2.5, window.devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height); if (w && h && (this.pw !== w || this.ph !== h || this.pk !== k)) { Object.assign(this, { pw: w, ph: h, pk: k }); this.pcv.width = w * k; this.pcv.height = h * k; } this.wake(); }
    keys() {
      const p = this.playing, end = this.i >= this.n; this.bPlay.innerHTML = p ? L.icon.pause : end ? IC.again : L.icon.play; const t = p ? 'Pause' : end ? 'Watch again' : 'Play'; this.bPlay.setAttribute('aria-label', t); this.bPlay.title = t; this.bPrev.disabled = !this.i; this.bNext.disabled = end; this.bar.value = this.i; this.bar.style.setProperty('--at', 100 * this.i / this.n + '%'); this.bar.setAttribute('aria-valuetext', 'Step ' + Math.min(this.n, this.i + 1) + ' of ' + this.n); this.count.textContent = Math.min(this.n, this.i + 1) + ' / ' + this.n;
      this.bVoice.innerHTML = V.on ? IC.sound : IC.mute; const v = V.on ? 'Turn the voice off' : 'Turn the voice on'; this.bVoice.setAttribute('aria-label', v); this.bVoice.title = v; this.bSet.textContent = (V.rate === 1 ? '1' : String(V.rate).replace(/^0/, '')) + '\u00d7'; this.bSet.title = 'Professor, voice and speed';
      this.big.hidden = p || this.i > 0 || this.asking; if (!this.big.hidden) { this.big.innerHTML = L.icon.play + '<span>' + (this.mine ? 'Solve it with my numbers' : 'Start') + '</span><small>about ' + mins(this.m) + ' min' + (V.on && (taped() ? this.own : V.can()) ? ', with voice' : '') + '</small>'; }
      this.board.cv.setAttribute('aria-label', this.board.words(this.i)); this.tag.hidden = V.who !== 'me';
    }
    tap() { this.toggle(); }
    toggle() { if (this.asking) return; if (this.playing) this.pause(); else this.play(); }
    pause() { if (!this.playing) return; this.turn++; V.stop(); this.playing = false; this.asking = false; this.quiz.textContent = ''; this.keys(); this.wake(); }
    play() { if (this.playing || this.dead) return; if (this.i >= this.n) { this.i = 0; this.board.show(0); this.board.full = false; this.board.aim(true); this.fit(); } this.over = false; V.dead = false; this.run(); if (this.o.start) this.o.start(this); }
    /* to step i; goes on by itself when it was running. same: say the step once more, the writing stays */
    go(i, same) { i = lim(i, 0, this.n); const p = this.playing; this.turn++; V.stop(); this.playing = false; this.asking = false; this.quiz.textContent = ''; this.i = i; if (!same) { this.board.spot = null; this.board.show(i); this.board.aim(L.calm()); } if (i >= this.n) { this.finish(!p); return; } if (p) this.run(); else { const s = this.m.steps[Math.max(0, i - 1)]; if (i) this.caption(s.say || s.ask.q).to(1e9); else this.say0(this.mine ? 'The same problem with your numbers. Press play.' : ''); this.keys(); } this.wake(); }
    /* the words that are being said, lighting up one after the other */
    caption(text) { this.cap.className = 'cap'; this.cap.textContent = ''; const w = []; text.split(/(\s+)/).reduce((at, s) => { if (s.trim()) { const e = el('span', { text: s }); this.cap.append(e); w.push([at, e]); } else this.cap.append(' '); return at + s.length; }, 0); let k = 0; if (!V.on) this.live.textContent = text; return this.words = { to: n => { while (k < w.length && w[k][0] <= n) w[k++][1].className = 'on'; } }; }
    async speak(text, my, o) { const c = this.caption(text); this.mood = Object.assign({ from: performance.now() }, o); this.wake(); const me = taped(), rec = me && V.has(text) && (this.own || !!(o && o.real)); await V.say(text, { real: rec, mute: me && !rec, word: n => { if (my === this.turn) { c.to(n); this.beat = performance.now(); } } }); if (my === this.turn) c.to(1e9); }
    async run() {
      const my = ++this.turn; this.playing = true; this.keys(); this.wake();
      /* with the student's own numbers there is no recording: the professor says so, and then he writes and the student reads */
      if (this.mine && !this.i && !this.told && taped() && V.on && V.has(L.boardExtras[1])) { this.told = 1; await this.speak(L.boardExtras[1], my, { face: 'open', real: true }); if (my !== this.turn) return; }
      while (this.i < this.n && my === this.turn) {
        const s = this.m.steps[this.i], b = this.board, l = b.line[this.i], text = s.say || s.ask.q, voice = this.own && taped(), T = V.length(text, voice); if (voice && V.on) { const n = this.m.steps[this.i + 1]; [...(n ? [n.say || n.ask.q] : []), ...(s.ask ? L.boardReplies(s.ask) : [])].forEach(V.warm); } b.aim(); b.spot = null; if (s.point) { b.spot = b.names[s.point]; b.aim(); }
        /* the writing takes about as long as the words, if a hand could do that */
        this.pace = l.D ? l.D / lim(T * .9, l.D * .42, l.D * 1.8) : 1;
        const talk = this.speak(text, my, { face: s.ask ? 'ask' : s.face, ask: !!s.ask, ok: !!s.ok }); if (s.ask) this.ready = this.pose(s.ask, my);
        await talk; while (my === this.turn && !b.dry) await nap(30); if (my !== this.turn) return;
        if (s.ask) { this.asking = true; this.keys(); await this.ready; if (my !== this.turn) return; this.asking = false; this.quiz.textContent = ''; }
        await nap((s.rest || 320) / V.rate / L.speed); if (my !== this.turn) return; this.i++; b.show(this.i); b.spot = null; this.keep(); this.keys();
      }
      if (my === this.turn) this.finish();
    }
    keep() { if (this.mine) return; const w = work(this.ex.id); w.at = Math.max(w.at || 0, this.i); if (this.i >= this.n) w.end = 1; L.save(); }
    finish(quiet) { this.playing = false; this.over = performance.now(); this.i = this.n; if (!quiet) this.keep(); this.board.full = !this.board.wide; this.fit(); this.mood = { face: 'open', from: performance.now(), end: 1 }; const s = this.m.steps[this.n - 1]; this.caption(s.say || s.ask.q).to(1e9); this.keys(); this.wake(); if (this.o.end && !quiet) this.o.end(this); }

    /* a question of the professor: { q, options: [[text, reply], ...], a } or { q, ans, unit, tol, hint, say } */
    pose(q, my) {
      return new Promise(done => {
        const box = this.quiz, reply = async (text, ok) => { await this.speak(L.plain(text), my, { face: ok ? 'yes' : 'open', ok }); }, live = () => my === this.turn; box.textContent = ''; let busy = false, miss = 0;
        const right = async say => { [...box.querySelectorAll('button,input')].forEach(b => { b.disabled = true; }); await reply(say, true); if (live()) done(); };
        const show = L.ui.btn('Show me', () => { if (!live() || busy) return; busy = true; const b = box.querySelectorAll('.opt'); if (q.options && b[at(q.a)]) b[at(q.a)].classList.add('ok'); right(q.options ? q.options[q.a][1] : L.boardReveal(q)); }, 'quiet');
        const order = q.options ? (q.fixed ? q.options.map((_, i) => i) : L.dice(L.work().seed + '|' + this.ex.id + this.i).mix(q.options.map((_, i) => i))) : [], at = i => order.indexOf(i);
        if (q.options) { order.forEach(i => { const b = el('button', { type: 'button', class: 'opt', 'aria-label': q.options[i][2] ? I.text(q.options[i][2]) : null, onclick: async () => { if (!live() || b.disabled) return; if (i === q.a) { busy = true; b.classList.add('ok'); b.querySelector('.mark').innerHTML = L.icon.tick; right(q.options[i][1]); } else { b.disabled = true; b.classList.add('no'); b.querySelector('.mark').innerHTML = L.icon.no; reply(q.options[i][1], false); } } }, el('span', { class: 'mark' }), q.options[i][2] ? strip(q.options[i][2]) : el('span', { html: mk(q.options[i][0]) })); box.append(b); }); box.append(show); }
        else {
          const a = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'your answer' + (q.unit ? ' in ' + L.plain(q.unit) : '') }), check = () => { if (!live() || busy) return; const v = L.read(a.value); if (v == null) { a.focus(); return; } const r = L.judge(v, q); if (r.ok) { busy = true; line.classList.remove('no'); line.classList.add('ok'); right(q.say || 'Right.'); } else { miss++; line.classList.add('no'); reply(r.say || q.hint || 'Not yet. Try again.', false); a.select(); } }, line = el('div', { class: 'num' }, a, L.ui.sign(a), q.unit ? el('span', { class: 'unit', html: mk(q.unit) }) : null);
          a.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } }); box.append(el('div', { class: 'answer' }, line, L.ui.btn('Check', check), show));
        }
      });
    }

    /* ---- time ---- */
    wake() { if (!this.raf && !this.dead) { this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); } }
    frame(now) {
      this.raf = 0; if (this.dead || !this.stage.isConnected) return; const dt = this.last ? Math.min(.06, (now - this.last) / 1000) : .016, b = this.board, calm = L.calm(), step = dt * L.speed; this.last = now; const t = performance.now(), after = this.over && t - this.over < 9000, go = this.playing;
      if (go || after) b.clock += step; if (go) b.write(calm && !L.fast ? 9 : step * this.pace * (V.on ? 1 : 1));
      const H = b.hand, s = this.m.steps[this.i] || {}, pointing = go && b.spot && b.dry; if (pointing) { const r = b.spot, q = b.clock * 3; H.on = .5; const x = r[0] + (r[2] - r[0]) * (.55 + .16 * Math.cos(q)), y = r[3] + b.fs * .25 + 3 * Math.sin(q); H.x += (x - H.x) * Math.min(1, step * 9); H.y += (y - H.y) * Math.min(1, step * 9); }
      b.lit = lim((b.lit || 0) + (b.spot ? 1 : -1) * step * 5, 0, 1); if (go || !(this.i > 0)) H.out = lim(H.out + (H.on > 0 && !calm ? -1 : 1) * step * 3.4, 0, 1); b.cam += ((b.to || 0) - b.cam) * Math.min(1, step * 6); if (Math.abs((b.to || 0) - b.cam) < .4) b.cam = b.to || 0;
      if (this.seen) b.paint(); const pen = this.pot.dataset.c || '', use = H.out < .8 ? b.ink0 || '' : ''; if (pen !== use) { this.pot.dataset.c = use; [...this.pot.querySelectorAll('i')].forEach(q => q.classList.toggle('taken', q.dataset.c === use)); }
      const moving = this.act(dt, t, calm); if (go || after || moving || H.out > 0 && H.out < 1 || b.cam !== (b.to || 0) || (b.lit > 0 && !b.spot)) this.raf = requestAnimationFrame(q => this.frame(q));
      else if (this.seen && !calm && !document.hidden && (this.face.photo < .99 || this.over)) { clearTimeout(this.idle); this.idle = setTimeout(() => this.wake(), 90); }
    }
    /* the face: talks, looks at the board while writing and at the student otherwise, blinks */
    act(dt, t, calm) {
      const f = this.face, m = this.mood, g = this.board, talk = V.talking, s = Math.sin; f.t += calm ? 0 : dt; const ease = (k, v, q) => { f[k] += (v - f[k]) * Math.min(1, dt * (q || 9)); };
      const beat = this.beat ? Math.max(0, 1 - (t - this.beat) / 420) : 0; const loud = talk ? V.loud() : null; ease('open', loud != null ? loud * (.62 + .2 * Math.abs(s(t * .0112))) : talk ? Math.max(.04, (.22 + .3 * beat + .34 * Math.abs(s(t * .0112) * s(t * .0047 + 1))) * (s(t * .0021) > -.93 ? 1 : .1)) : 0, 22);
      const side = this.stage.clientWidth >= 640 && this.host.clientWidth >= 1000, writing = this.playing && (!g.dry || g.spot), to = writing && !(m.from && t - m.from < 700) ? side ? [-1, .1] : [.25, -1] : this.asking ? [0, 0] : [.12 * s(t * .0006), 0]; f.look[0] += (to[0] - f.look[0]) * Math.min(1, dt * 7); f.look[1] += (to[1] - f.look[1]) * Math.min(1, dt * 7);
      ease('brow', this.asking || m.ask ? .8 : m.ok ? .5 : talk ? .25 + .3 * s(t * .0013) : 0, 6); ease('smile', m.ok || m.end ? 1 : this.asking ? .8 : .6, 5); ease('tilt', calm ? 0 : this.asking ? -.7 : (writing ? (side ? -.5 : .1) : .25 * s(t * .0009)), 4); ease('nod', m.ok && t - m.from < 1300 ? Math.abs(s((t - m.from) * .008)) * 1.6 : talk && !calm ? .5 * s(t * .0052) : 0, 12);
      const since = t - (m.from || 0), hand = m.face && (since < 2600 || this.asking && m.ask) && (talk || m.end || this.asking) ? m.face : ''; if (hand) f.hand = hand; ease('up', hand ? 1 : 0, 8);
      /* the real photo stands still: before the lecture, and again when it is over */
      const still = f.who === 'me' && !this.drawn && !this.playing && !this.asking && (this.over ? t - this.over > 4200 : !this.i); f.photo += ((still ? 1 : 0) - f.photo) * Math.min(1, dt * 4.5);
      this.next -= dt; if (this.next < 0) this.next = 2 + Math.random() * 3.4; f.blink = this.next < .13 && !calm ? s(this.next / .13 * Math.PI) : 0;
      if (this.pw && this.seen) { const q = this.pcv.getContext('2d'); q.setTransform(this.pk, 0, 0, this.pk, 0, 0); if (f.photo < .99) P.draw(q, this.pw, this.ph, f); P.photo(q, this.pw, this.ph, { a: f.photo }); }
      return talk || f.up > .02 && !hand || f.blink > 0 || (still ? f.photo < .99 : f.photo > .01);
    }
  };

  /* ---------- the page of one example ---------- */
  const openOne = (app, unit, ex, list) => {
    const s = stopOf(unit, ex), i = list.indexOf(ex), nx = list[i + 1], w = work(ex.id), room = el('div', { class: 'wide' }), first = made(ex); document.title = ex.title + ' | At the whiteboard'; w.k = w.k || 0; w.log = w.log || [];
    const task = el('p', { class: 'task', html: mk(first.ask) }), mine = el('p', { class: 'mine', hidden: true, text: 'With your numbers' });
    app.append(L.frame.bar('At the whiteboard', ''), el('main', { class: 'board-page' }, el('section', { class: 'room lab' }, room), el('section', { class: 'blk own-part' }, el('div', { class: 'col' })), el('section', { class: 'blk text-part' }, el('div', { class: 'col' }))));
    room.append(el('p', { class: 'crumb' }, el('a', { href: '#board', html: L.icon.back + '<span>All examples</span>' }), s ? el('a', { href: '#' + s.id, text: 'Goes with stop ' + s.n + ': ' + s.title }) : null), el('div', { class: 'board-head' }, el('h1', { text: ex.title }), chip(ex.level)), task, mine);
    const lec = new Lecture(room, ex, { start: () => { const g = room.querySelector('.board-grid').getBoundingClientRect(); if (g.top < 54 || g.top > 90) window.scrollTo({ top: Math.max(0, scrollY + g.top - 62), behavior: L.calm() || L.speed !== 1 ? 'auto' : 'smooth' }); }, end: q => { if (!q.mine) { hand.hidden = false; } } });
    const hand = el('div', { class: 'after-board', hidden: !w.end }, L.ui.btn('Now you: your own numbers', () => { const p = own.getBoundingClientRect().top + scrollY - 70; window.scrollTo({ top: p, behavior: L.calm() ? 'auto' : 'smooth' }); const q = own.querySelector('input'); if (q) q.focus({ preventScroll: true }); }, 'solid')); room.append(hand);

    /* the same problem with the student's own numbers */
    /* the lines of the board as a list, without the ones that get crossed out */
    const written = m => { const out = m.steps.flatMap(z => arr(z.strike)); return m.steps.filter(z => !z.bad && !out.includes(z.id)).flatMap(z => [...arr(z.w), ...arr(z.box)]).map(I.html); };
    const own = app.querySelector('.own-part .col'), box = el('div', {}), foot = el('div', { class: 'answer' }); own.append(el('h2', { text: 'Now you' }), el('p', { class: 'from', text: 'The same problem with numbers of your own. Work it out on paper, then check.' }), box, foot);
    const ask = () => {
      box.textContent = foot.textContent = ''; const v = ex.own(L.dice(L.work().seed + '|board|' + ex.id + '|' + w.k)), m = made(ex, v), q = { ask: m.ask, ans: m.ans, unit: m.unit, tol: m.tol, abs: m.abs, sci: m.sci, traps: m.traps, hint: m.hint, say: m.say, steps: written(m) }, st = w.log[w.k] = w.log[w.k] || {};
      const after = () => { foot.textContent = ''; foot.append(L.ui.btn('Show it on the board with my numbers', () => { if (!st.ok) st.shown = 1; L.save(); task.innerHTML = mk(m.ask); mine.hidden = false; hand.hidden = true; lec.load(m, true); lec.play(); if (!st.ok) ask(); }), st.ok || st.shown ? L.ui.btn('New numbers', () => { w.k++; L.save(); ask(); const n = own.querySelector('input'); if (n) n.focus({ preventScroll: true }); }, 'quiet') : ''); };
      L.question(box, q, st, after, 'board.' + ex.id + w.k); after();
    }; ask();

    /* everything once more as text, to read, to print, and for people who cannot see the board */
    const read = app.querySelector('.text-part .col'), said = q => [...arr(q.given), ...arr(q.w), ...arr(q.box), ...arr(q.note)].map(x => '<div>' + mk(I.html(x)) + '</div>').join('');
    const reply = q => !q ? null : el('p', { class: 'was', html: 'Answer: ' + (q.options ? mk(q.options[q.a][0]).replace(/\.$/, '') + '. ' + mk(q.options[q.a][1]) : L.num(q.ans) + ' ' + mk(q.unit || '')) });
    const det = el('details', { class: 'more' }, el('summary', { text: 'Read this example as text' }), el('ol', { class: 'worked read' }, first.steps.map(q => el('li', {}, el('p', { text: q.say || q.ask.q }), said(q) ? el('div', { class: 'eq', html: said(q) }) : null, reply(q.ask)))));
    read.append(det, el('div', { class: 'answer' }, nx ? el('a', { class: 'btn', href: '#board/' + nx.id }, 'Next example: ' + nx.title) : null, s ? el('a', { class: 'btn quiet', href: '#' + s.id, text: 'Back to stop ' + s.n }) : null, el('a', { class: 'btn quiet', href: '#board', text: 'All examples' })));
    window.scrollTo(0, 0); L.lecture = lec;
  };

  /* ---------- the list of examples of a unit ---------- */
  const openList = (app, unit, list) => {
    document.title = 'At the whiteboard | ' + L.frame.tag(); const cards = el('ol', { class: 'cards' }), pics = [];
    list.forEach(ex => { const m = made(ex), w = (L.work().board || {})[ex.id] || {}, s = stopOf(unit, ex), cv = el('canvas', { 'aria-hidden': 'true' }), ok = (w.log || []).some(q => q && q.ok), state = ok ? 'Solved with your own numbers' : w.end ? 'Watched' : w.at ? 'Begun' : 'About ' + mins(m) + ' min'; pics.push([cv, m]); cards.append(el('li', {}, el('a', { href: '#board/' + ex.id }, el('span', { class: 'mini' }, cv), el('span', { class: 'card-text' }, chip(ex.level), el('b', { text: ex.title }), el('span', { class: 'short', html: mk(m.ask) }), el('span', { class: 'state2' + (ok || w.end ? ' done' : '') }, (ok || w.end ? el('span', { html: L.icon.tick }) : null), state + (s ? ' \u00b7 stop ' + s.n : '')))))); });
    app.append(L.frame.bar('At the whiteboard', ''), el('main', { class: 'board-list' }, el('section', { class: 'room lab' }, el('div', { class: 'wide' }, el('div', { class: 'greet' }, el('img', { class: 'me', src: P.src, alt: 'Prof. Hammouri', width: 132, height: 132 }), el('div', {}, el('h1', { text: 'At the whiteboard' }), el('p', { class: 'intro', text: 'Prof. Hammouri solves ' + ({ 5: 'five', 6: 'six', 7: 'seven' }[list.length] || list.length) + ' problems from this ' + L.frame.kind() + ' for you, from easy to hard. The cartoon writes, draws and explains everything out loud' + (L.recorded ? ' in the professor\u2019s own voice' : ', in a computer voice') + ', and now and then it asks you something. After that, the same problem waits for you with your own numbers. If you get stuck, watch it solved with those.' }))), cards, L.recorded ? el('p', { class: 'after voice-note', text: 'About the voice: it is Prof. Hammouri\u2019s own voice. Prefer another one? Open an example and press the button with the speed.' }) : null))));
    const paint = () => pics.forEach(([cv, m]) => { const r = cv.parentNode.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (w && (cv.w !== w || cv.h !== h)) { cv.w = w; cv.h = h; Board.thumb(cv, m, w, h); } }); paint(); const o = new ResizeObserver(paint); o.observe(cards); L.labs = (L.labs || []).concat({ close: () => o.disconnect() }); window.scrollTo(0, 0);
  };
  L.openBoard = (app, unit, id) => { const list = L.boards[unit.id], ex = list.find(e => e.id === id); if (ex) openOne(app, unit, ex, list); else openList(app, unit, list); };

  /* what catch.js builds on */
  L.boardKit = { Lecture, Board, chip, IC, mins, real, taped, arr, lim, nap, icon };

  /* ---------- the way to the board, from a stop and from the front page ---------- */
  L.boardLink = (unit, stop) => { const l = (L.boards[unit.id] || []).filter(e => e.stop === stop.id); if (!l.length) return null; return el('p', { class: 'to-board' }, el('span', { html: L.icon.play }), 'See one solved first: ', l.map((e, i) => [i ? ', ' : '', el('a', { href: '#board/' + e.id, text: e.title }), ' (' + LEVEL[e.level].toLowerCase() + ')']), ', on the whiteboard, with voice.'); };
  L.boardTeaser = unit => {
    const list = L.boards[unit.id]; if (!list || !list.length) return null; const cv = el('canvas', { 'aria-hidden': 'true' }), b = L.work().board || {}, seen = list.filter(e => (b[e.id] || {}).end).length;
    const box = el('section', { class: 'teaser' }, el('div', { class: 'map-in' }, el('a', { class: 'teaser-in', href: '#board' }, el('span', { class: 'mini' }, cv), el('span', { class: 'face2' }, el('img', { class: 'me', src: P.src, alt: '', width: 164, height: 164 })), el('span', { class: 'teaser-text' }, el('b', { text: 'At the whiteboard with Prof. Hammouri' }), el('span', { text: 'Watch ' + list.length + ' problems from this ' + L.frame.kind() + ' solved out loud, from easy to hard. Then solve them with your own numbers.' }), el('span', { class: 'btn solid', text: seen ? seen + ' of ' + list.length + ' watched. Go on' : 'Open the whiteboard' })))));
    const m = made(list[Math.min(2, list.length - 1)]), paint = () => { if (!box.isConnected) return; const r = cv.parentNode.getBoundingClientRect(); if (r.width && cv.w !== r.width) { cv.w = r.width; Board.thumb(cv, m, Math.round(r.width), Math.round(r.height)); } };
    requestAnimationFrame(paint); const o = new ResizeObserver(paint); o.observe(box); L.labs = (L.labs || []).concat({ close: () => o.disconnect() }); return box;
  };
  /* one line for the report */
  L.boardReport = (unit, W) => { const l = L.boards[unit.id], b = W.board || {}; if (!l || !l.length || !Object.keys(b).length) return null; const end = l.filter(e => (b[e.id] || {}).end).length, ok = l.filter(e => ((b[e.id] || {}).log || []).some(q => q && q.ok)).length; return end || ok ? 'At the whiteboard: ' + end + ' of ' + l.length + ' examples watched, ' + ok + ' solved with own numbers.' : null; };
})();
