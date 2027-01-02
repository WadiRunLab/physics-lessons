/* Physics Lessons: more things for the drawing pen of the whiteboard (board-ink.js), used in Race the professor and Raise your hand. Nothing in this file touches the page. */
(function (root) {
  'use strict';
  const L = root.L, I = L.ink;
  Object.assign(I.Pen.prototype, {
    /* two axes with arrows. x, y: where they meet, w, h: how long they are. o: x, y: names of the axes, s: size of the letters, xt, yt: marks as [place 0..1, text] */
    axes(x, y, w, h, o) {
      o = o || {}; const s = o.s || 20, was = this.k; this.c('k').a(x, y, x + w, y, { h: 10 }).a(x, y, x, y - h, { h: 10 });
      (o.xt || []).forEach(([u, t]) => this.l(x + u * w, y - 4, x + u * w, y + 4).t(String(t), x + u * w, y + s * .8, { s, a: 'center' })); (o.yt || []).forEach(([u, t]) => this.l(x - 4, y - u * h, x + 4, y - u * h).t(String(t), x - 8, y - u * h, { s, a: 'right' }));
      if (o.x) this.t('"' + o.x + '"', x + w, y + s * (o.xt ? 1.85 : .85), { s, a: 'right' }); if (o.y) this.t('"' + o.y + '"', x + 9, y - h + s * .1, { s }); this.k = was; return this;
    },
    /* a filled ball */
    ball(x, y, r) { return this.o(x, y, r).dot(x, y, r * .92); },
    /* an Arabian oryx with a few strokes, the hooves at x, y, about 110 high with s = 1. o: left: it looks to the left, step: where it is in its stride */
    oryx(x, y, s, o) {
      o = o || {}; const a = o.step == null ? .25 : Math.sin(o.step), b = o.step == null ? -.25 : Math.sin(o.step + Math.PI), was = this.k;
      this.at(x, y, z => {
        const leg = (X, Y, q) => z.pl([[X, Y], [X + q * 7 + 1, Y + 13], [X + q * 12, 0]], false, .9);
        z.c('k').cv([[-31, -38], [-22, -44], [2, -42], [18, -45], [27, -55], [32, -66]]).cv([[-31, -38], [-30, -26], [-12, -22], [8, -23], [23, -29], [32, -42], [37, -55]]).cv([[32, -66], [38, -71], [48, -64], [56, -57], [54, -53], [45, -53], [37, -55]]);
        z.cv([[36, -71], [26, -90], [10, -108]]).cv([[39, -71], [31, -91], [18, -112]]).cv([[33, -67], [27, -71], [25, -67]]).dot(43, -62, 1.7).l(47, -65, 46, -54, 1.6).cv([[-31, -38], [-38, -32], [-40, -22]]).dot(-40, -20, 2.4); leg(-26, -27, a); leg(-20, -25, b); leg(14, -25, b); leg(20, -27, a);
      }, 0, (o.left ? -1 : 1) * (s || 1), s || 1); this.k = was; return this;
    },
    /* a hand that explains: open, with five fingers. x, y: the wrist, s: size (1 = about 50 high), turn: in radians, 0 = the fingers point up */
    palm(x, y, s, turn) { return this.at(x, y, z => z.cv([[-7, 0], [-9, -14], [-20, -26], [-23, -31], [-18, -33], [-9, -24], [-8, -44], [-4, -46], [-2, -29], [0, -50], [4, -51], [5, -29], [10, -47], [13, -46], [11, -27], [17, -40], [20, -38], [14, -18], [8, 0]]), turn || 0, s || 1); }
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
