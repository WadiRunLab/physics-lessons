/* Physics Lessons, Raise your hand: the room. A dark blue wall with books, the whiteboard, the professor beside it, and the class from behind. One of the students is an oryx. */
(function () {
  'use strict';
  const L = window.L, T = L.play, A = T.art, TAU = Math.PI * 2, { path, limb, ell, fade, mix, hand, clamp } = A;
  const SK = { skin: '#e3ad86', deep: '#b87c57' };

  T.Room = class {
    constructor() { this.back = document.createElement('canvas'); }
    /* where everything stands. Wide: the professor on the left, the board on the right, the cards below it. In between: he stands beside the board, the cards come below the picture. Narrow: the board on top, his head and shoulders below it */
    size(W, H, q) {
      const wide = W >= 700, mid = !wide && W >= 470, o = this; Object.assign(o, { W, H, q, wide, mid });
      if (wide) { const x = Math.round(W * (W > 1000 ? .33 : .345)), w = Math.min(W - x - 22, (H - 318) / .6), h = w * .6; o.board = { x: x + Math.max(0, (W - 22 - x - w) * .4), y: 20, w, h, k: w / 606 }; o.pk = clamp(H / 690 * 1.16, .9, 1.4); o.px = Math.max(112 * o.pk, x * .44); o.py = H - 322 * o.pk; o.hx = o.board.x + o.board.w * .5; o.hk = 2.1 * clamp(H / 690, .8, 1.15); }
      else if (mid) { const w = Math.min(W * .69 - 14, (H - 150) / .6), h = w * .6; o.board = { x: W - 14 - w, y: 14, w, h, k: w / 606 }; o.pk = Math.min(clamp(H / 420 * .94, .84, 1.3), o.board.x / 158); o.px = Math.max(74 * o.pk, o.board.x * .46); o.py = H - 300 * o.pk; o.hx = W * .7; o.hk = 1.45; }
      else { const w = Math.min(W - 20, 560), h = w * .6; o.board = { x: (W - w) / 2, y: 10, w, h, k: w / 606 }; const room = H - h - 24; o.pk = clamp(room / 262, .78, 1.15); o.px = Math.max(44 * o.pk + 8, W * .11 + 26 * o.pk); o.py = h + 36 + 9 * o.pk; o.hx = W * .74; o.hk = 1.35; }
      const c = this.back; c.width = Math.round(W * q); c.height = Math.round(H * q); const g = c.getContext('2d'); g.scale(q, q); this.wall(g);
    }
    wall(g) {
      const { W, H, board: b } = this; g.fillStyle = fade(g, 0, 0, 0, H, '#263a63', '#131d35'); g.fillRect(0, 0, W, H); const glow = (x, y, r, c, a) => { const z = g.createRadialGradient(x, y, 0, x, y, r); z.addColorStop(0, 'rgba(' + c + ',' + a + ')'); z.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = z; g.fillRect(x - r, y - r, 2 * r, 2 * r); }; glow(this.px, this.py + 90 * this.pk, 330 * this.pk, '126,176,236', .4); glow(b.x + b.w / 2, b.y + b.h / 2, b.w * .8, '190,214,250', .2);
      const r = L.ink.seed('shelf4'), s = this.wide ? 1.15 : .9, shelf = (x, y, n) => { g.fillStyle = '#34486f'; g.fillRect(x - 6, y, n + 12, 5 * s); for (let q = x; q < x + n - 8;) { const bw = (8 + r() * 8) * s, bh = (34 + r() * 22) * s; g.globalAlpha = .6; g.fillStyle = ['#7a4a52', '#40618a', '#5b7a5a', '#8a7446', '#4d4f7e', '#6b5a78'][Math.floor(r() * 6)]; g.fillRect(q, y - bh, bw - 1.6, bh); g.globalAlpha = 1; q += bw; } };
      if (this.wide) { const n = Math.min(120, b.x - 60); shelf(20, H * .46, n * .6); shelf(20, H * .7, n * .52); shelf(b.x - n * .62, H * .64, n * .5); } else if (this.mid) { shelf(12, H * .26, b.x - 44); shelf(b.x + b.w * .62, H * .84, b.w * .34); } else { shelf(W - 96, H * .62, 84); shelf(W - 150, H * .84, 130); }
      /* the whiteboard with its frame and the tray for the pens */
      g.save(); g.shadowColor = 'rgba(4,8,22,.5)'; g.shadowBlur = 24; g.shadowOffsetY = 9; L.draw.box(g, b.x - 7, b.y - 7, b.w + 14, b.h + 14, 9, '#c9cfda'); g.restore(); L.draw.box(g, b.x - 7, b.y - 7, b.w + 14, b.h + 14, 9, fade(g, 0, b.y, 0, b.y + b.h, '#e3e7ee', '#aeb6c6')); L.draw.box(g, b.x, b.y, b.w, b.h, 4, '#fdfdfb'); g.fillStyle = fade(g, b.x, b.y, b.x + b.w, b.y + b.h, 'rgba(120,140,170,.1)', 'rgba(255,255,255,0)', 'rgba(120,140,170,.1)'); g.fillRect(b.x, b.y, b.w, b.h);
      const tw = b.w * .3, tx = b.x + b.w * .35, ty = b.y + b.h + 6; L.draw.box(g, tx, ty, tw, 7, 3, '#8d97aa'); [['#1d4fd7', .12], ['#cf2531', .34], ['#08804a', .56]].forEach(([c, u]) => { L.draw.box(g, tx + tw * u, ty - 5, 26, 5.5, 2.5, '#f2f4f8'); L.draw.box(g, tx + tw * u + 18, ty - 5, 9, 5.5, 2.5, c); });
    }
    /* the hand that goes up. up: 0..1. It comes from below, like the hand of somebody who sits in front of us */
    raised(g, up, t) { if (up < .01) return; const { H, hx, hk } = this, y = H - 176 * hk * .62 * up + 60 * (1 - up), sw = Math.sin(t * 3.2) * .05 * up; g.save(); g.translate(hx, y); g.rotate(sw); g.scale(hk, hk); limb(g, [[10, 150], [3, 44]], 36, '#a86a14'); limb(g, [[10, 150], [3, 44]], 32, '#e0992b'); limb(g, [[2.6, 36], [2, 31]], 29, '#f0b457'); limb(g, [[1.4, 24], [0, 8]], 17, SK.skin); hand(g, 0, 0, .05, SK, 1); g.restore(); }
    /* the class from behind */
    pupils(g, t, dim) {
      const { W, H } = this, k = this.wide ? clamp(H / 690, .8, 1.1) : .74; g.save(); g.globalAlpha = dim; const one = (x, s, hair, coat, long) => { g.save(); g.translate(x, H + 12); g.scale(k * s, k * s); path(g, 'M-62 4 C-62 -38 -40 -52 -14 -58 L14 -58 C40 -52 62 -38 62 4 Z', coat); limb(g, [[0, -54], [0, -66]], 20, '#a9785a'); if (long) path(g, 'M-30 -90 C-36 -134 36 -134 30 -90 C36 -66 36 -46 30 -34 C12 -28 -12 -28 -30 -34 C-36 -46 -36 -66 -30 -90 Z', hair); else { ell(g, -27, -88, 5, 8, '#a9785a'); ell(g, 27, -88, 5, 8, '#a9785a'); path(g, 'M-27 -86 C-32 -130 32 -130 27 -86 C26 -70 16 -62 0 -62 C-16 -62 -26 -70 -27 -86 Z', hair); } g.restore(); };
      const x0 = this.wide ? this.board.x + 40 : W * .46, x1 = W - 20, at = u => x0 + (x1 - x0) * u; if (this.wide) { one(at(.31), .98, '#2a2030', '#3d5a86'); one(at(.95), 1, '#33231f', '#6a4a62', true); one(at(.72), .94, '#1e1a26', '#4b6a5a'); } else one(at(.98), .96, '#2a2030', '#3d5a86');
      /* the oryx: long horns, ears that turn now and then */
      { const ear = Math.sin(t * 1.7) > .86 ? .22 : 0, nod = Math.sin(t * .8) * .02; g.save(); g.translate(at(this.wide ? .07 : .52), H + 12); g.scale(k * 1.06, k * 1.06); g.rotate(nod); path(g, 'M-40 4 C-36 -30 -24 -50 -17 -66 L17 -66 C24 -50 36 -30 40 4 Z', '#d6cabb'); path(g, 'M17 -66 C24 -50 36 -30 40 4 L16 4 C18 -24 14 -48 8 -66 Z', '#c3b5a6'); [-1, 1].forEach(s => { g.save(); g.translate(s * 17, -92); g.scale(s, 1); g.rotate(ear); path(g, 'M0 0 C10 -12 28 -16 40 -10 C34 4 16 12 2 8 Z', '#cdbfae'); path(g, 'M8 0 C16 -7 26 -10 34 -8 C28 0 16 5 8 4 Z', '#9c8378'); g.restore(); }); path(g, 'M-21 -84 C-23 -112 23 -112 21 -84 C20 -66 12 -58 0 -58 C-12 -58 -20 -66 -21 -84 Z', '#e9dfd0'); path(g, 'M0 -104 C12 -104 21 -98 21 -84 C20 -66 12 -58 0 -58 C7 -70 8 -90 0 -104 Z', '#d3c6b6');
        [-1, 1].forEach(s => { const q = new Path2D('M' + s * 5 + ' -101 C' + s * 9 + ' -136 ' + s * 17 + ' -176 ' + s * 33 + ' -214 C' + s * 23 + ' -178 ' + s * 17 + ' -138 ' + s * 15 + ' -99 Z'); g.fillStyle = s > 0 ? '#3b2a26' : '#2f211f'; g.fill(q); g.strokeStyle = 'rgba(214,190,166,.34)'; g.lineWidth = 1.7; for (let i = 0; i < 7; i++) { const u = .08 + i * .085, X = s * (10 + 20 * u * u + 6 * u), Y = -101 - 112 * u; g.beginPath(); g.moveTo(X - 4.4 + 2.4 * u, Y); g.lineTo(X + 4.4 - 2.4 * u, Y + 1); g.stroke(); } }); g.restore(); } g.restore();
    }
    paint(g) { g.drawImage(this.back, 0, 0, this.W, this.H); }
  };
})();
