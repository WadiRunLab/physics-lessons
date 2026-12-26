/* Physics Lessons: the dark room. L.draw has the drawing tools, L.Lab puts an experiment on the page:
   a stage, its controls and meters, and the list of things to try, which tick themselves off. */
(function () {
  'use strict';
  const L = window.L, TAU = Math.PI * 2;
  L.sims = {}; L.speed = 1;

  /* ---------- page elements ---------- */
  L.el = (tag, o, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(o || {})) {
      if (v == null || v === false) continue;
      if (k === 'html') n.innerHTML = v; else if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(9).forEach(c => { if (c != null && c !== false) n.append(c); });
    return n;
  };
  const el = L.el;
  L.calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  L.icon = {
    tick: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6l3.2 3.2L13 4.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    no: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    on: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    out: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5H3.5v9h9V10M9 3h4v4M13 3L7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- drawing ---------- */
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif', HEAD = '"DIN Alternate",Bahnschrift,"Segoe UI",Roboto,system-ui,sans-serif';
  const D = L.draw = {
    TAU, FONT, HEAD,
    c: { ink: '#f3f3f8', soft: '#a9acc2', dim: '#6d7089', line: '#33364d', grid: '#20222f', beam: '#6fe3ff', gold: '#ffc857', rose: '#ff7a80', mint: '#7df0b2', glass: 'rgba(160,190,255,.16)' },
    text(g, s, x, y, o) {
      o = o || {}; let f = o.s || 13; const face = q => (o.i ? 'italic ' : '') + (o.b || 500) + ' ' + q + 'px ' + (o.f || FONT);
      g.font = face(f); if (o.max) { const w = g.measureText(s).width; if (w > o.max) { f = Math.max(10.5, f * o.max / w); g.font = face(f); } }
      g.textAlign = o.a || 'left'; g.textBaseline = o.v || 'middle';
      if (o.halo) { g.strokeStyle = o.halo; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeText(s, x, y); }
      g.fillStyle = o.c || D.c.soft; g.fillText(s, x, y); return g.measureText(s).width;
    },
    line(g, x1, y1, x2, y2, c, w, dash) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = c; g.lineWidth = w || 1; if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]); },
    path(g, pts, c, w) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w || 2; g.lineJoin = g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; },
    dot(g, x, y, r, c) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = c; g.fill(); },
    ring(g, x, y, r, c, w, dash) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = w || 1; if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]); },
    box(g, x, y, w, h, r, fill, stroke, lw) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else g.rect(x, y, w, h); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); } },
    fade(g, x1, y1, x2, y2, stops) { const q = g.createLinearGradient(x1, y1, x2, y2); stops.forEach((s, i) => Array.isArray(s) ? q.addColorStop(s[0], s[1]) : q.addColorStop(i / (stops.length - 1), s)); return q; },
    /* light that spills out from a point; c = [r, g, b] */
    glow(g, x, y, r, c, a) { if (r <= 0) return; const q = g.createRadialGradient(x, y, 0, x, y, r), k = 'rgba(' + c.join(',') + ','; q.addColorStop(0, k + a + ')'); q.addColorStop(.35, k + a * .38 + ')'); q.addColorStop(1, k + '0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); },
    arrow(g, x1, y1, x2, y2, c, w) {
      const a = Math.atan2(y2 - y1, x2 - x1), n = Math.hypot(x2 - x1, y2 - y1), t = Math.min(4 + (w || 2) * 2.6, n * .6); if (n < 1.5) return;
      D.line(g, x1, y1, x2 - t * .7 * Math.cos(a), y2 - t * .7 * Math.sin(a), c, w || 2);
      g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - t * Math.cos(a - .42), y2 - t * Math.sin(a - .42)); g.lineTo(x2 - t * Math.cos(a + .42), y2 - t * Math.sin(a + .42)); g.closePath(); g.fillStyle = c; g.fill();
    },
    /* a photon: a short piece of wave, centered on (x, y), flying at angle a. o: len, wave, amp, c, w, ph */
    photon(g, x, y, a, o) {
      const n = Math.max(24, Math.round(o.len / 1.6)); g.save(); g.translate(x, y); g.rotate(a); g.beginPath();
      for (let i = 0; i <= n; i++) { const u = i / n - .5, e = Math.exp(-((u * 3.3) ** 2)), px = u * o.len, py = o.amp * e * Math.sin(TAU * px / o.wave + (o.ph || 0)); i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.strokeStyle = o.c; g.lineWidth = o.w || 2; g.lineJoin = 'round'; g.stroke(); g.restore();
    },
    /* Axes. o: x y w h (the plot), xr yr = [from, to], xt yt = ticks, xl yl = names, fx fy = number to text. Returns the two scales. */
    axes(g, o) {
      const X = v => o.x + o.w * ((o.lx ? Math.log10(v / o.xr[0]) / Math.log10(o.xr[1] / o.xr[0]) : (v - o.xr[0]) / (o.xr[1] - o.xr[0]))), Y = v => o.y + o.h * (1 - (o.ly ? Math.log10(v / o.yr[0]) / Math.log10(o.yr[1] / o.yr[0]) : (v - o.yr[0]) / (o.yr[1] - o.yr[0])));
      const s = o.s || 12;
      (o.yt || []).forEach(v => { D.line(g, o.x, Y(v), o.x + o.w, Y(v), D.c.grid, 1); D.text(g, o.fy ? o.fy(v) : String(v), o.x - 7, Y(v), { s, a: 'right' }); });
      (o.xt || []).forEach(v => { if (o.vgrid) D.line(g, X(v), o.y, X(v), o.y + o.h, D.c.grid, 1); D.line(g, X(v), o.y + o.h, X(v), o.y + o.h + 4, D.c.line, 1); D.text(g, o.fx ? o.fx(v) : String(v), X(v), o.y + o.h + 14, { s, a: 'center' }); });
      D.line(g, o.x, o.y + o.h, o.x + o.w, o.y + o.h, D.c.dim, 1);
      if (o.xl) D.text(g, o.xl, o.x + o.w / 2, o.y + o.h + 31, { s, a: 'center', max: o.w + 40 });
      if (o.yl) D.text(g, o.yl, o.x - (o.yo || 30), o.y - 13, { s, max: o.w + 24 });
      return { X, Y };
    },
    /* An emission spectrum: black, with one bright line for each wavelength. lines: [nm, strength 0..1] */
    strip(g, x, y, w, h, lines, o) {
      o = o || {}; const a = o.from || 380, b = o.to || 750, X = nm => x + w * (nm - a) / (b - a);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#000'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'lighter';
      lines.forEach(([nm, k]) => { const c = L.rgb(nm), px = X(nm), q = g.createLinearGradient(px - 11, 0, px + 11, 0), s = 'rgba(' + c.join(',') + ','; q.addColorStop(0, s + '0)'); q.addColorStop(.5, s + .5 * k + ')'); q.addColorStop(1, s + '0)'); g.fillStyle = q; g.fillRect(px - 11, y, 22, h); g.fillStyle = s + Math.min(1, .35 + k) + ')'; g.fillRect(px - 1.2, y, 2.4, h); });
      g.restore(); if (o.frame !== false) { g.strokeStyle = D.c.line; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); } return X;
    }
  };

  /* A canvas that always fits its place and is sharp on every screen. draw(g, w, h) works in page pixels. */
  L.canvas = (host, height, draw, label) => {
    const cv = el('canvas', { role: 'img', 'aria-label': label || '' }), g = cv.getContext('2d'); host.append(cv);
    const o = { cv, g, w: 0, h: 0, paint() { if (!o.w) return; g.setTransform(o.k, 0, 0, o.k, 0, 0); g.clearRect(0, 0, o.w, o.h); draw(g, o.w, o.h); }, fit() { const w = Math.round(host.clientWidth); if (w < 120) return; const h = Math.round(height(w)), k = Math.min(2.5, window.devicePixelRatio || 1); if (w === o.w && h === o.h && k === o.k) return; o.w = w; o.h = h; o.k = k; cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.height = h + 'px'; o.paint(); } };
    let next = 0; o.watch = new ResizeObserver(() => { cancelAnimationFrame(next); next = requestAnimationFrame(() => o.fit()); }); o.watch.observe(host); o.fit(); return o;
  };

  /* ---------- an experiment ----------
     sim(lab) returns { height(w), draw(g, w, h), tick(dt) -> still moving?, controls, meters, tasks, change(key), describe(), extra(host) }.
     lab.v holds the values of the controls, lab.memo is kept with the student's work. */
  const TOP = 70; /* height of the top bar and the strip of lines */
  let count = 0;
  L.Lab = class {
    constructor(host, make, o) {
      this.o = o; this.memo = o.memo; this.memo.t = this.memo.t || {}; this.v = {}; this.id = 'lab' + (++count); this.ctl = {}; this.rnd = Math.random; this.hold = {};
      this.sim = make(this); const S = this.sim;
      (S.controls || []).forEach(c => { if (c.def !== undefined) this.v[c.k] = c.def; });
      this.live = el('p', { class: 'sr', 'aria-live': 'polite' });
      this.noteBox = el('p', { class: 'lab-note', 'aria-live': 'polite' });
      const stage = el('div', { class: 'stage' }), rig = el('div', { class: 'rig' }, stage), side = el('div', { class: 'side' });
      host.append(el('div', { class: 'lab-grid' }, rig, side), this.live); Object.assign(this, { stage, rig, side });
      if (S.meters) rig.append(el('dl', { class: 'meters' }, S.meters.map(m => { m.out = el('dd', {}); return el('div', { class: 'meter' }, el('dt', { html: L.mk(m.name) }), m.out); })));
      if (S.tasks && S.tasks.length) { this.nowBox = el('div', { class: 'now-task', 'aria-hidden': 'true' }); rig.append(this.nowBox); }
      if (S.controls) rig.append(this.controls(S.controls));
      rig.append(this.noteBox);
      this.tasks = S.tasks || [];
      if (this.tasks.length) { this.list = el('ol', { class: 'tasks' }); side.append(el('h3', { text: 'Try this' }), this.list); this.drawTasks(); }
      if (S.extra) S.extra(side, rig);
      /* never so tall that the controls slide out of the window on a small laptop */
      this.view = L.canvas(stage, w => Math.min(S.height(w), Math.max(w < 600 ? 290 : 270, innerHeight * .45)), (g, w, h) => S.draw(g, w, h), '');
      this.seen = true; this.eye = new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake(); }, { rootMargin: '80px' }); this.eye.observe(stage);
      this.onSize = () => this.place(); window.addEventListener('resize', this.onSize, { passive: true }); this.sizes = new ResizeObserver(() => { cancelAnimationFrame(this.pf); this.pf = requestAnimationFrame(this.onSize); }); this.sizes.observe(rig); this.place();
      if (S.start) S.start(); this.describe(); this.wake(); L.labs = (L.labs || []).filter(q => q.view.cv.isConnected); L.labs.push(this);
    }
    close() { this.dead = true; this.eye.disconnect(); this.view.watch.disconnect(); this.sizes.disconnect(); window.removeEventListener('resize', this.onSize); this.unflash(); }

    /* The picture stays in view while the controls scroll along under it, if that leaves room for a control or two. Next to the list of tasks the whole experiment stays, if it fits. */
    place() {
      const r = this.rig, h = this.view && this.view.h; if (this.dead || !h || !r.isConnected) return; const beside = this.side.getBoundingClientRect().left >= r.getBoundingClientRect().right - 4, all = beside && r.offsetHeight + TOP + 8 <= innerHeight;
      r.classList.toggle('hold', all); r.classList.toggle('stick', !all && innerHeight - TOP - h >= 150); r.style.setProperty('--pic', h + 'px'); if (this.flash && !r.classList.contains('stick')) this.unflash();
    }
    /* The message for a finished task. When its box is out of sight behind the picture, the result shows right under the picture, and the button leads to the explanation and the next task. */
    tell() {
      const box = this.nowBox, seen = () => { const q = box.getBoundingClientRect(); return !q.height || (q.top >= this.stage.getBoundingClientRect().bottom - 12 && q.top + Math.min(q.height, 90) <= innerHeight); };
      this.unflash(); if (!this.rig.classList.contains('stick') || seen()) return;
      const all = String(typeof this.got.say === 'function' ? this.got.say() : this.got.say), first = (all.match(/^.*?[.?!](?=\s+[A-Z0-9\u201c\u2212*]|$)/s) || [all])[0];
      const go = () => { const to = scrollY + box.getBoundingClientRect().top - TOP - this.view.h - 1; this.unflash(); window.scrollTo({ top: Math.max(0, to), behavior: L.calm() || L.speed !== 1 ? 'auto' : 'smooth' }); };
      this.flash = el('div', { class: 'flash', 'aria-hidden': 'true' }, el('p', { html: L.icon.tick + '<span>' + L.mk(first) + '</span>' }), el('button', { type: 'button', class: 'btn', tabindex: '-1', onclick: go }, 'Go on')); this.stage.append(this.flash);
      const since = Date.now(); this.off = [['scroll', window, () => { if (seen()) this.unflash(); }], ['pointerdown', this.rig.querySelector('.controls') || this.rig, () => { if (Date.now() - since > 2500) this.unflash(); }]]; this.off.forEach(([e, n, f]) => n.addEventListener(e, f, { passive: true }));
    }
    unflash() { if (this.flash) this.flash.remove(); this.flash = null; (this.off || []).forEach(([e, n, f]) => n.removeEventListener(e, f)); this.off = null; }

    /* ---- controls ---- */
    controls(list) {
      const box = el('div', { class: 'controls' });
      list.forEach(c => {
        const id = this.id + '-' + c.k;
        if (c.type === 'button') { const b = el('button', { type: 'button', class: 'btn' + (c.main ? ' solid' : ''), onclick: () => { c.press(); this.describe(); this.wake(); } }, c.name); this.ctl[c.k] = { box: b, b }; let row = box.lastElementChild; if (!row || !row.classList.contains('ctl-row')) { row = el('div', { class: 'ctl-row' }); box.append(row); } row.append(b); return; }
        if (c.type === 'check') { const i = el('input', { type: 'checkbox', id, role: 'switch', onchange: () => this.set(c.k, i.checked, true) }); i.checked = !!this.v[c.k]; const w = el('label', { class: 'ctl-check', for: id }, i, el('span', { html: L.mk(c.name) })); this.ctl[c.k] = { box: w, put: v => { i.checked = v; } }; box.append(w); return; }
        if (c.type === 'pick') {
          const f = el('fieldset', { class: 'ctl' }, el('legend', { html: L.mk(c.name) })), seg = el('div', { class: 'seg' }), ins = c.options.map(([v, name]) => { const i = el('input', { type: 'radio', name: id, id: id + v, value: v, onchange: () => this.set(c.k, v, true) }); i.checked = this.v[c.k] === v; seg.append(i, el('label', { for: id + v, html: L.mk(name) })); return i; });
          f.append(seg); this.ctl[c.k] = { box: f, put: v => ins.forEach(i => { i.checked = i.value === String(v); }) }; box.append(f); return;
        }
        /* several can be on at once; the value is an object with a 1 for each name that is on */
        if (c.type === 'many') {
          const f = el('fieldset', { class: 'ctl full' }, el('legend', { html: L.mk(c.name) })), seg = el('div', { class: 'seg' }), ins = c.options.map(([v, name]) => { const i = el('input', { type: 'checkbox', id: id + v, value: v, onchange: () => { const q = Object.assign({}, this.v[c.k]); if (i.checked) q[v] = 1; else delete q[v]; this.set(c.k, q, true); } }); seg.append(i, el('label', { for: id + v, html: L.mk(name) })); return i; });
          f.append(seg); this.ctl[c.k] = { box: f, put: v => ins.forEach(i => { i.checked = !!v[i.value]; }) }; this.ctl[c.k].put(this.v[c.k]); box.append(f); return;
        }
        /* slider: even steps, or even factors when c.log is set */
        const N = 1000, pos = c.log ? v => Math.round(N * Math.log(v / c.min) / Math.log(c.max / c.min)) : v => v, val = c.log ? p => +(c.min * Math.pow(c.max / c.min, p / N)).toPrecision(3) : p => +p;
        const show = v => c.show ? c.show(v) : L.fix(v, c.dec || 0) + (c.unit ? '\u00a0' + c.unit : '');
        const r = el('input', { type: 'range', id, min: c.log ? 0 : c.min, max: c.log ? N : c.max, step: c.log ? 1 : c.step, oninput: () => this.set(c.k, val(+r.value), true) });
        const nudge = s => () => { const v = this.v[c.k]; this.set(c.k, Math.min(c.max, Math.max(c.min, c.log ? val(Math.round(pos(v)) + s * (c.jump || 5)) : +(v + s * (c.jump || c.step)).toFixed(6))), true); };
        let out; if (c.typed) { out = el('span', { class: 'ctl-typed' }, el('input', { type: 'text', inputmode: 'decimal', 'aria-label': L.plain(c.name) + ', type a number', autocomplete: 'off' }), el('span', { text: c.unit })); const t = out.firstChild; const take = () => { const v = L.read(t.value); if (v == null) { t.value = L.fix(this.v[c.k], c.dec); return; } this.set(c.k, Math.min(c.max, Math.max(c.min, +v.toFixed(c.dec))), true); }; t.addEventListener('change', take); t.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); take(); } }); } else out = el('output', { for: id });
        const w = el('div', { class: 'ctl' }, el('div', { class: 'ctl-head' }, el('label', { for: id, html: L.mk(c.name) }), out), el('div', { class: 'ctl-slide' }, el('button', { type: 'button', class: 'step', 'aria-label': 'Less ' + L.plain(c.name).toLowerCase(), onclick: nudge(-1) }, '\u2212'), r, el('button', { type: 'button', class: 'step', 'aria-label': 'More ' + L.plain(c.name).toLowerCase(), onclick: nudge(1) }, '+')));
        const put = v => { r.value = pos(v); r.style.setProperty('--at', (100 * (r.value - r.min) / (r.max - r.min)) + '%'); const s = show(v); r.setAttribute('aria-valuetext', s.replace(/<[^>]+>/g, '')); if (c.typed) out.firstChild.value = L.fix(v, c.dec); else out.innerHTML = s; };
        this.ctl[c.k] = { box: w, put }; put(this.v[c.k]); box.append(w);
      });
      return box;
    }
    set(k, v, byHand) { this.v[k] = v; const c = this.ctl[k]; if (c && c.put) c.put(v); if (this.sim.change) this.sim.change(k, byHand); clearTimeout(this.dt); this.dt = setTimeout(() => this.describe(), 400); this.wake(); }
    enable(k, on) { const c = this.ctl[k]; c.box.classList.toggle('off', !on); c.box.querySelectorAll('input,button').forEach(i => { i.disabled = !on; }); if (c.b) c.b.disabled = !on; }
    note(s, kind) { this.noteBox.innerHTML = L.mk(s || ''); this.noteBox.className = 'lab-note' + (kind ? ' ' + kind : ''); }
    say(s) { this.live.textContent = L.plain(s); }
    save() { this.o.save(); }
    describe() { if (this.sim.describe && this.view) this.view.cv.setAttribute('aria-label', L.plain(this.sim.describe())); }

    /* ---- things to try ---- */
    drawTasks(just) {
      const said = t => L.mk(typeof t.say === 'function' ? t.say() : t.say), count = t => t.count ? ' <span class="count">' + t.count() + '</span>' : '';
      /* on a phone the list is below the controls, so the current task is also shown right above them */
      if (just) this.got = this.tasks.find(t => t.id === just); const at = this.tasks.findIndex(t => !this.memo.t[t.id]), now = this.tasks[at], box = this.nowBox; box.textContent = '';
      if (this.got) box.append(el('p', { class: 'got', html: L.icon.tick + '<span>' + said(this.got) + '</span>' })); if (now) box.append(el('p', { html: '<b>Try this, ' + (at + 1) + ' of ' + this.tasks.length + ':</b> ' + L.mk(now.ask) + count(now) })); else if (this.got) box.append(el('p', { text: 'That was the last one. Scroll down to go on.' })); box.hidden = !box.childNodes.length;
      this.list.textContent = '';
      this.tasks.forEach(t => { const ok = this.memo.t[t.id]; this.list.append(el('li', { class: (ok ? 'done' : '') + (just === t.id ? ' just' : '') }, el('span', { class: 'mark', html: ok ? L.icon.tick : '' }), el('div', {}, el('p', { html: L.mk(t.ask) + (ok ? '' : count(t)) + (ok ? '<span class="sr"> Done.</span>' : '') }), ok ? el('p', { class: 'say', html: said(t) }) : null))); });
    }
    hit(id) {
      if (this.memo.t[id]) return; const t = this.tasks.find(q => q.id === id); if (!t) return;
      this.memo.t[id] = 1; this.drawTasks(id); this.tell(); this.say('Done. ' + (typeof t.say === 'function' ? t.say() : t.say)); this.o.save();
      this.o.task(this.tasks.filter(q => this.memo.t[q.id]).length, this.tasks.length);
    }
    /* A task that depends on a setting counts only when the setting has been held for a moment, not when a slider sweeps past it. */
    checkTasks(dt) {
      let waiting = false;
      this.tasks.forEach(t => { if (this.memo.t[t.id] || !t.when) return; if (!t.when()) { this.hold[t.id] = 0; return; } this.hold[t.id] = (this.hold[t.id] || 0) + dt; if (this.hold[t.id] >= (t.hold == null ? .7 : t.hold)) this.hit(t.id); else waiting = true; });
      return waiting;
    }

    /* ---- time ---- */
    wake() { if (this.dead || this.raf) return; this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); }
    frame(now) {
      this.raf = 0; if (this.dead || !this.view.cv.isConnected) return;
      const dt = this.last ? Math.min(.05, (now - this.last) / 1000) : .016; this.last = now; let live = false;
      for (let i = 0; i < L.speed; i++) live = (this.sim.tick && this.sim.tick(dt)) || false;
      const wait = this.checkTasks(dt * L.speed); this.view.paint();
      (this.sim.meters || []).forEach(m => { const s = L.mk(m.val()); if (s !== m.was) { m.out.innerHTML = s; m.was = s; } });
      if ((live || wait) && this.seen) this.raf = requestAnimationFrame(t => this.frame(t));
    }
  };

  /* A strip with spectral lines, as a picture for a question. */
  L.stripPic = (lines, label, height) => { const d = el('div', { class: 'strip-pic' }); L.canvas(d, () => height || 54, (g, w, h) => D.strip(g, 0, 0, w, h, lines, { frame: false }), label); return d; };

  /* A small moving or static figure inside the text. draw(g, w, h, time) */
  L.figure = (host, o) => {
    const fig = el('figure', { class: 'fig' + (o.dark ? ' dark' : '') }), box = el('div', {}); fig.append(box); if (o.cap) fig.append(el('figcaption', { html: L.mk(o.cap) })); host.append(fig);
    const view = L.canvas(box, o.height, o.draw, L.plain(o.label)); return { fig, view };
  };
})();
