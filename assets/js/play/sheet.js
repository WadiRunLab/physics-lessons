/* Raise your hand: the whiteboard in the room. What is written on it appears stroke by stroke, as if a hand wrote it, and some drawings keep moving. 600 x 360 units. */
(function () {
  'use strict';
  const L = window.L, I = L.ink, T = L.play, TAU = Math.PI * 2, LW = 3.3;
  /* one stroke of the pen, or only its first part */
  const stroke = (g, a, part) => {
    const p = a.p; g.strokeStyle = g.fillStyle = a.c; if (a.n < .6) { g.beginPath(); g.arc(p[0][0], p[0][1], LW * .66 * a.w, 0, TAU); g.fill(); return; }
    g.lineWidth = LW * a.w; g.beginPath(); g.moveTo(p[0][0], p[0][1]); let left = part == null ? 1e9 : part * a.n;
    for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d >= left) { const f = d ? left / d : 0; g.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f); break; } g.lineTo(p[i][0], p[i][1]); left -= d; } g.stroke();
  };
  T.Sheet = class {
    constructor() { this.clear(); this.fade = 1; }
    clear() { this.dry = []; this.wet = null; this.live = []; this.t = 0; }
    /* begins with a step. secs: how long the professor talks meanwhile. s.at: which part of the sentence belongs to the drawing, so that it appears when he says it. s.first: what moves is there from the start */
    begin(s, secs, now) { this.finish(); const p = new I.Pen(s.say); s.draw(p); const n = p.out.reduce((q, a) => q + a.n + 14, 0), [a, b] = s.at || [0, .84], v = n / Math.max(.6, secs * (b - a)); if (s.first) this.live.push({ f: s.live, t0: this.t, id: s.say }); this.wet = { m: p.out, n, at: -a * secs * v, v, live: s.first ? null : s.live, id: s.say }; if (now) this.finish(); }
    /* the rest of this step at once */
    finish() { const w = this.wet; if (!w) return; this.dry.push(...w.m); if (w.live) this.live.push({ f: w.live, t0: this.t, id: w.id }); this.wet = null; }
    step(dt) { this.t += dt; const w = this.wet; if (w) { w.at += w.v * dt; if (w.at >= w.n) this.finish(); } }
    draw(g, still) { g.lineCap = g.lineJoin = 'round'; this.live.forEach(q => { const p = new I.Pen(q.id + 'live'); q.f(p, still ? 1e3 : this.t - q.t0); p.out.forEach(a => stroke(g, a)); }); this.dry.forEach(a => stroke(g, a)); const w = this.wet; if (w) { let left = w.at; for (const a of w.m) { if (left <= 0) break; stroke(g, a, left < a.n ? left / a.n : null); left -= a.n + 14; } } }
  };
})();
