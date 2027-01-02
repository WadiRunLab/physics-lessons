/* Physics Lessons: the professor at the whiteboard. The face that talks, the hand that writes, and the voice.
   The voice is the one that the device of the student brings along. Nothing is sent or loaded. */
(function () {
  'use strict';
  const L = window.L, TAU = Math.PI * 2, P = L.prof = {};

  /* The professor of this course, drawn as a cartoon, and one other to choose. */
  P.cast = {
    me: { skin: '#dba37b', deep: '#b0774f', lip: '#b4584f', hair: '#2a2220', shine: '#b9b2ac', coat: '#84238f', dark: '#5f1569', shirt: '#a743b3', kind: 'cap', voice: 'm', pitch: .97 },
    a: { skin: '#b97a56', deep: '#8f5a3c', lip: '#a3493f', hair: '#2b1d1a', shine: '#4a332c', coat: '#0f766e', dark: '#0a4f4a', shirt: '#fff6e6', kind: 'curls', voice: 'f', pitch: 1.03 }
  };

  const base = ((document.currentScript || {}).src || '').replace(/js\/board-prof[^/]*$/, '');
  const path = (g, d, fill, stroke, w) => { if (!d) return; const p = typeof d === 'string' ? new Path2D(d) : d; if (fill) { g.fillStyle = fill; g.fill(p); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w || 2; g.stroke(p); } };
  const ell = (g, x, y, a, b, c, r) => { g.beginPath(); g.ellipse(x, y, a, Math.max(.1, b), r || 0, 0, TAU); g.fillStyle = c; g.fill(); };
  const limb = (g, pts, w, c) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const soft = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + c + ',' + a + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };

  /* ---------- the face ----------
     s: { who, open 0..1 (mouth), smile -1..1, brow -1..1, sly 0..1 (one eyebrow up), look [x, y] -1..1, blink 0..1, tilt, nod, hand: '' | 'open' | 'ask' | 'yes', up 0..1 (how far the hand is raised), t, bare: only the head, without the room behind it and without the body } */
  P.draw = (g, w, h, s) => {
    const c = P.cast[s.who] || P.cast.a, k = Math.min(h / 188, w / 168), t = s.t || 0;
    g.save(); g.lineCap = g.lineJoin = 'round';
    /* the room behind */
    if (!s.bare) { const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1d2b45'); bg.addColorStop(1, '#101828'); g.fillStyle = bg; g.fillRect(0, 0, w, h); soft(g, w * .5, h * .42, h * .85, '120,170,220', .34); if (w > 200) P.room(g, w, h); }
    g.translate(w / 2, h - 178 * k); g.scale(k, k);
    /* 0,0 is now above the head, 176 the lower edge */
    const breath = Math.sin(t * 1.5) * .7;
    g.save(); g.translate(0, breath);
    /* shoulders and coat */
    if (!s.bare) { path(g, 'M-20 118 C-34 128 -66 130 -78 152 C-84 164 -86 178 -86 190 L86 190 C86 178 84 164 78 152 C66 130 34 128 20 118 Z', c.coat); path(g, 'M-86 190 C-84 164 -80 154 -70 144 C-58 158 -54 176 -54 190 Z M86 190 C84 164 80 154 70 144 C58 158 54 176 54 190 Z', c.dark); }
    if (c.kind === 'cap') { path(g, 'M-26 119 C-18 143 18 143 26 119 L20 115 L-20 115 Z', c.dark); path(g, 'M-21 116 C-14 136 14 136 21 116 Z', c.skin); if (!s.bare) { g.strokeStyle = 'rgba(255,235,255,.75)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(42, 131); g.quadraticCurveTo(56, 136, 66, 147); g.stroke(); } } else { path(g, 'M-19 116 L0 158 L19 116 Z', c.shirt); path(g, 'M-20 116 C-30 124 -30 134 -24 144 L-2 176 L0 160 Z', c.dark); path(g, 'M20 116 C30 124 30 134 24 144 L2 176 L0 160 Z', c.dark); }
    /* neck */
    path(g, 'M-14 94 L-14 118 C-8 130 8 130 14 118 L14 94 Z', c.skin); path(g, 'M-14 100 C-6 112 8 112 14 102 L14 94 L-14 94 Z', c.deep);
    if (c.kind === 'curls') { g.beginPath(); g.arc(0, 108, 19, .5, Math.PI - .5); g.strokeStyle = '#f0c35a'; g.lineWidth = 2; g.stroke(); ell(g, 0, 128, 3.4, 3.4, '#f0c35a'); }
    g.restore();

    /* head: everything above the neck moves together */
    g.save(); g.translate(0, 96 + breath * .6); g.rotate((s.tilt || 0) * .09); g.translate(0, -96 + (s.nod || 0) * 3.4);
    const lx = (s.look || [0, 0])[0], ly = (s.look || [0, 0])[1], fx = lx * 2.2, fy = ly * 1.5;
    if (c.kind === 'curls') { [[-36, 62, 17], [36, 62, 17], [-41, 44, 16], [41, 44, 16], [-34, 26, 18], [34, 26, 18], [-17, 14, 19], [17, 14, 19], [0, 9, 19], [-30, 78, 12], [30, 78, 12]].forEach(([x, y, r]) => ell(g, x, y, r, r, c.hair)); }
    else if (c.kind === 'cap') { path(g, 'M20 14 C40 4 66 14 80 32 C82 46 70 64 46 69 C38 62 36 44 20 14 Z', '#5a1526'); path(g, 'M24 14 C44 6 66 16 79 32 C62 26 44 24 33 30 Z', '#7d2137'); path(g, 'M-35 40 C-38 52 -36 64 -33 70 L33 70 C37 60 38 50 36 38 Z', c.hair); }
    else { path(g, 'M-38 62 C-48 40 -44 12 -14 8 C8 -2 40 6 42 34 C44 48 40 58 37 66 Z', c.hair); }
    /* ears */
    ell(g, -34 + fx * .3, 62, 6.5, 9.5, c.deep); ell(g, 34 + fx * .3, 62, 6.5, 9.5, c.deep);
    path(g, 'M-33 48 C-35 78 -24 102 0 106 C24 102 35 78 33 48 C31 18 -31 18 -33 48 Z', c.skin);
    soft(g, -19 + fx, 77 + fy, 11, '220,90,70', .28); soft(g, 19 + fx, 77 + fy, 11, '220,90,70', .28);
    if (c.kind === 'cap') P.capHead(g, c);
    else { path(g, 'M-34 48 C-36 22 -14 12 4 15 C24 14 36 26 34 46 C30 38 25 32 14 29 C4 36 -16 32 -27 34 C-31 38 -33 42 -34 48 Z', c.hair); [[-26, 30, 9], [-14, 22, 9], [2, 19, 9], [17, 22, 9], [28, 32, 8]].forEach(([x, y, r]) => ell(g, x, y, r, r * .8, c.hair)); g.strokeStyle = c.shine; g.lineWidth = 2; [[-20, 17, 8], [6, 9, 9], [26, 19, 7], [-38, 42, 7], [38, 46, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 3.6, 5.2); g.stroke(); }); }
    g.translate(fx, fy);
    /* eyes */
    const shut = 1 - (s.blink || 0); [-14.5, 14.5].forEach(x => { ell(g, x, 57.4, 7.4, 6.3 * shut + .7, '#fff'); if (shut > .25) { g.save(); g.beginPath(); g.ellipse(x, 57.4, 7.4, 6.3 * shut + .7, 0, 0, TAU); g.clip(); ell(g, x + lx * 3, 57 + ly * 2.4, 4.9, 4.9, '#3a2418'); ell(g, x + lx * 3, 57 + ly * 2.4, 2.4, 2.4, '#120a08'); ell(g, x + lx * 3 + 1.7, 55.2 + ly * 2.4, 1.3, 1.3, '#fff'); g.restore(); g.strokeStyle = c.deep; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, 57.4, 7.6, 6.3 * shut + .9, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); } });
    /* glasses */
    if (c.kind === 'cap') { g.strokeStyle = '#15161d'; g.fillStyle = 'rgba(225,238,255,.13)'; [-14.6, 14.6].forEach(x => { const q = new Path2D('M' + (x - 12.6) + ' 49 Q' + (x - 12.4) + ' 47.6 ' + (x - 10.6) + ' 47.6 L' + (x + 10.6) + ' 47.6 Q' + (x + 12.4) + ' 47.6 ' + (x + 12.6) + ' 49 L' + (x + 11.6) + ' 63 Q' + (x + 11) + ' 67.4 ' + (x + 6.6) + ' 67.4 L' + (x - 6.6) + ' 67.4 Q' + (x - 11) + ' 67.4 ' + (x - 11.6) + ' 63 Z'); g.fill(q); g.lineWidth = 2.9; g.stroke(q); limb(g, [[x - 11.6, 48], [x + 11.6, 48]], 3.9, '#15161d'); }); limb(g, [[-3, 51.5], [0, 50.4], [3, 51.5]], 2.9, '#15161d'); limb(g, [[-27, 50], [-34 - fx * .6, 54]], 2.9, '#15161d'); limb(g, [[27, 50], [34 - fx * .6, 54]], 2.9, '#15161d'); }
    else { g.strokeStyle = '#c0392b'; g.lineWidth = 2.5; [-14.5, 14.5].forEach(x => { g.beginPath(); g.ellipse(x, 57, 12.6, 11, 0, 0, TAU); g.stroke(); }); g.beginPath(); g.moveTo(-3, 55); g.quadraticCurveTo(0, 52.5, 3, 55); g.moveTo(-26.5, 55); g.lineTo(-33 - fx * .6, 57); g.moveTo(26.5, 55); g.lineTo(33 - fx * .6, 57); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.6; [-14.5, 14.5].forEach(x => { g.beginPath(); g.arc(x, 57, 8.6, 3.5, 4.3); g.stroke(); });
    /* eyebrows */
    const b = (s.brow || 0) * (c.kind === 'cap' ? 3.2 : 4.5) - (c.kind === 'cap' ? 1.2 : 0); g.strokeStyle = c.kind === 'cap' ? '#1f1816' : c.hair; g.lineWidth = c.kind === 'cap' ? 4.4 : 3.4; const z = s.sly || 0; g.beginPath(); g.moveTo(-24, 42 - b * .7 + z * 1.6); g.quadraticCurveTo(-15, 37.5 - b + z * 1.8, -7, 41 - b * .8 + z * 2); g.moveTo(24, 42 - b - z * 3.6); g.quadraticCurveTo(15, 37.5 - b * 1.25 - z * 5.4, 7, 41 - b - z * 1.4); g.stroke();
    /* nose */
    g.strokeStyle = c.deep; g.lineWidth = 2.4; g.beginPath(); g.moveTo(1, 63); g.quadraticCurveTo(6.4, 73, -.5, 73.6); g.stroke();
    /* mouth */
    const o = Math.max(0, Math.min(1, s.open || 0)), m = s.smile == null ? .6 : s.smile, my = 86, mw = 10.5 + m * 2.2 - o * 1.8;
    if (o < .07) { g.strokeStyle = c.lip; g.lineWidth = 2.8; g.beginPath(); g.moveTo(-mw, my - m * 2.2 + z * 1.8); g.quadraticCurveTo(z * 2.5, my + m * 5, mw + z * 1.6, my - m * 2.2 - z * 3); g.stroke(); }
    else { const d = 2.6 + o * 9.5, q = new Path2D('M' + -mw + ' ' + (my - m * 2) + ' Q0 ' + (my - 1.5 - o) + ' ' + mw + ' ' + (my - m * 2) + ' Q' + mw * .72 + ' ' + (my + d) + ' 0 ' + (my + d) + ' Q' + -mw * .72 + ' ' + (my + d) + ' ' + -mw + ' ' + (my - m * 2) + ' Z'); path(g, q, '#4a1418'); g.save(); g.clip(q); g.fillStyle = '#fff'; g.fillRect(-mw, my - 5, 2 * mw, 6.2); ell(g, 0, my + d + 1, mw * .62, d * .5, '#d8606a'); g.restore(); g.strokeStyle = c.lip; g.lineWidth = 1.9; g.stroke(q); }
    if (c.kind === 'cap') path(g, 'M-17.4 87 C-15 78.6 -6 76 0 78.4 C6 76 15 78.6 17.4 87 C12 82.4 5.4 80.6 0 81.4 C-5.4 80.6 -12 82.4 -17.4 87 Z', 'rgba(52,42,39,.95)');
    g.restore();

    /* A hand that helps to explain: always open, with all five fingers, so it can never look like a rude sign. Not even for a moment: it fades in
       while it comes up. 'open' explains, 'ask' is held out to the student, 'yes' has a green check mark above it. */
    const up = s.up || 0;
    if (up > .01 && s.hand) {
      const seen = Math.max(0, Math.min(1, (up - .3) / .45)); g.save(); g.globalAlpha *= seen * seen * (3 - 2 * seen); g.translate(62, 196 - up * 74 + Math.sin(t * 5.2) * 1.6 * up); g.rotate(.1 + Math.sin(t * 2.6) * .05);
      limb(g, [[8, 92], [0, 30]], 25, c.coat); limb(g, [[-1, 24], [-1.6, 19]], 21, c.shirt); limb(g, [[-2, 14], [-2, 6]], 15, c.skin);
      const f = (x1, y1, x2, y2, wd) => limb(g, [[x1, y1], [x2, y2]], wd || 6.4, c.skin), line = (x1, y1, x2, y2) => limb(g, [[x1, y1], [x2, y2]], 1.4, c.deep), open = s.hand === 'open';
      g.save(); if (!open) { g.translate(-2, 5); g.rotate(.62 + Math.sin(t * 2.1) * .05); g.translate(2, -5); }
      ell(g, -2, 0, 12.5, 12, c.skin); f(-9, -6, -14, -23); f(-3, -8, -4.6, -28); f(3.4, -8, 5.4, -27); f(8.4, -5, 13.6, -20, 5.8); f(-11, 3, -23, -7, 6.8); line(-6, -7, -6.4, -12); line(.4, -8.6, .4, -13); line(6, -7.4, 7, -12); g.restore();
      if (s.hand === 'yes') { g.save(); g.translate(0, -45); ell(g, 0, 0, 11.5, 11.5, '#ffffff'); ell(g, 0, 0, 10, 10, '#17905c'); limb(g, [[-4.6, .4], [-1.2, 4], [5, -3.8]], 2.8, '#ffffff'); g.restore(); }
      g.restore();
    }
    g.restore();
  };
  /* a short dark beard with only a few white hairs at the chin, and a cap that is worn backward */
  const BEARD = 'M-33.4 58 C-34 80 -23.4 102.8 0 105.8 C23.4 102.8 34 80 33.4 58 L30.8 60 C30.6 74 27.4 85.6 19.4 92 C13.2 96.6 7 95.6 0 95.6 C-7 95.6 -13.2 96.6 -19.4 92 C-27.4 85.6 -30.6 74 -30.8 60 Z';
  P.capHead = (g, c) => {
    const b = g.createRadialGradient(0, 106, 2, 0, 92, 40); b.addColorStop(0, 'rgba(84,71,65,.93)'); b.addColorStop(.5, 'rgba(66,54,49,.92)'); b.addColorStop(1, 'rgba(50,40,36,.9)'); path(g, BEARD, b);
    g.save(); g.clip(new Path2D(BEARD)); const r = L.ink.seed('beard'); g.lineWidth = .9; for (let i = 0; i < 230; i++) { const x = -34 + 68 * r(), y = 60 + 46 * r(), k = Math.hypot(x / 34, (y - 104) / 40); g.strokeStyle = r() > .64 + k * .42 ? 'rgba(236,231,227,.5)' : 'rgba(24,17,15,.45)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + x * .02, y + 1.7); g.stroke(); } g.restore();
    const cap = 'M-36 43 C-41 8 -24 -8 2 -8 C28 -8 41 10 37 41 C24 25 -21 25 -36 43 Z'; path(g, cap, '#f3f1ec'); g.save(); g.clip(new Path2D(cap)); g.fillStyle = 'rgba(120,128,144,.38)'; for (let y = -8; y < 42; y += 3.4) for (let x = -40 + (Math.round(y / 3.4) % 2) * 1.7; x < 26; x += 3.4) { g.beginPath(); g.arc(x, y, .85, 0, TAU); g.fill(); }
    path(g, 'M19 -10 C34 -8 42 14 38 44 L24 34 C27 20 25 4 19 -10 Z', '#7d2137'); path(g, null, null); g.restore(); g.strokeStyle = '#e2ded6'; g.lineWidth = 4; g.beginPath(); g.moveTo(-11, -6); g.quadraticCurveTo(-16, 10, -14, 29); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(20, -5); g.quadraticCurveTo(27, 12, 25, 31); g.stroke(); g.lineWidth = 4.4; g.beginPath(); g.moveTo(-35.4, 41.5); g.bezierCurveTo(-21, 24, 24, 24, 36.6, 40); g.stroke();
  };
  /* shelves with books and a lamp, only where there is space for them */
  P.room = (g, w, h) => {
    const r = L.ink.seed('books'), shelf = (x, y, n) => { g.fillStyle = '#2a3a57'; g.fillRect(x - 6, y, n + 12, 4); for (let q = x; q < x + n - 6;) { const bw = 6 + r() * 7, bh = h * (.13 + r() * .08); g.fillStyle = ['#7a4a52', '#40618a', '#5b7a5a', '#8a7446', '#4d4f7e', '#6b5a78'][Math.floor(r() * 6)]; g.globalAlpha = .75; g.fillRect(q, y - bh, bw - 1.4, bh); g.globalAlpha = 1; q += bw; } };
    const n = w * .24; shelf(w * .03, h * .34, n); shelf(w * .03, h * .66, n * .86); shelf(w * .75, h * .3, n * .92); shelf(w * .77, h * .62, n * .8);
  };

  /* ---------- the real photo ---------- a still picture in a circle. It greets at the beginning, then the cartoon takes over. */
  P.face = new Image(); P.face.src = base + 'img/professor.jpg'; P.src = P.face.src;
  P.photo = (g, w, h, o) => {
    if (!P.face.complete || !P.face.naturalWidth || o.a < .01) return; const wide = w > h * 1.3, r = Math.min(w, h) * (wide ? .42 : .5), x = w * (wide ? .57 : .5), y = h / 2; g.save(); g.globalAlpha = o.a;
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2c4570'); bg.addColorStop(1, '#131d33'); g.fillStyle = bg; g.fillRect(0, 0, w, h); if (w > h * 1.3) { soft(g, x, y, h * .95, '120,175,235', .4); g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fillStyle = 'rgba(255,255,255,.92)'; g.fill(); }
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(P.face, x - r, y - r, 2 * r, 2 * r); g.restore();
  };

  /* ---------- the hand that writes ---------- the tip of the marker is at 0,0. size: about the length of the hand in pixels */
  P.hand = (g, x, y, size, o) => {
    const c = P.cast[o.who] || P.cast.a, k = size / 100, ink = o.ink || '#232733'; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(o.turn || 0); g.lineCap = g.lineJoin = 'round';
    /* shadow on the board */
    g.save(); g.translate(9, 11); g.globalAlpha = .1; limb(g, [[14, 12], [70, 62], [118, 122], [158, 210]], 42, '#1b2440'); g.restore();
    /* sleeve and cuff */
    limb(g, [[136, 142], [196, 262]], 62, c.dark); limb(g, [[133, 137], [193, 257]], 56, c.coat); limb(g, [[118, 128], [139, 116]], 30, c.shirt);
    /* back of the hand */
    path(g, 'M50 52 C64 34 96 42 112 66 C126 88 136 100 138 112 C132 126 120 134 108 134 C86 124 62 112 52 92 C44 78 42 62 50 52 Z', c.skin);
    /* fingers that are curled in below */
    limb(g, [[62, 98], [44, 88]], 17, c.deep); limb(g, [[60, 95], [43, 84]], 16, c.skin); limb(g, [[56, 82], [36, 69]], 18, c.deep); limb(g, [[56, 79], [35, 66]], 17, c.skin);
    /* the marker */
    g.save(); g.rotate(-.12); limb(g, [[26, 25], [98, 96]].map(([a, b]) => [a, b]), 0.01, 'transparent'); g.restore();
    limb(g, [[17, 13], [96, 28]], 13, '#f4f5f8'); limb(g, [[17, 15.4], [96, 30.4]], 7, '#d6d9e3'); limb(g, [[78, 24.6], [101, 29]], 14, ink); limb(g, [[9, 7], [18, 13]], 8, '#cfd3de'); path(g, 'M0 0 L13 4.4 L9 12 Z', ink);
    /* thumb and first finger around it */
    limb(g, [[62, 76], [47, 54], [33, 32]], 17, c.deep); limb(g, [[63, 73], [48, 51], [34, 30]], 16, c.skin); limb(g, [[88, 56], [66, 24], [40, 13]], 18, c.deep); limb(g, [[89, 53], [67, 21.6], [41, 11.4]], 17, c.skin);
    limb(g, [[37, 9], [42.4, 9.6]], 6.4, 'rgba(255,240,230,.6)'); limb(g, [[31, 28], [33.4, 31.4]], 5.6, 'rgba(255,240,230,.5)');
    g.restore();
  };

  /* ---------- the voice ----------
     Every device has other voices. Two of them are offered: a woman from the United States and a man from the United Kingdom. A sentence at a time, because some browsers
     fall silent in the middle of a long text. If a device has no voice, or it does not answer, the words simply run along in the usual rhythm. */
  const SY = window.speechSynthesis, V = L.voice = { on: true, rate: 1, vol: 1, pick: {}, dead: false }, KEEP = 'board', FUN = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Organ|Pipe Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Princess|Ralph|Agnes|Bruce|Vicki|Victoria|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i,
    FEM = /samantha|ava|allison|susan|zoe|joelle|noelle|nicky|karen|moira|tessa|fiona|serena|kate|stephanie|martha|catherine|google us english|female|aria|jenny|michelle|ana\b|emma|libby|sonia|natasha|zira|hazel|linda|heera|clara|jane|nancy|amber|ashley|cora|elizabeth|monica|sara/i, MAL = /\bmale|alex|daniel|tom\b|evan|nathan|aaron|arthur|gordon|oliver|rishi|lee\b|guy|andrew|brian|christopher|eric|roger|steffan|ryan|william|david|mark\b|james|george|ravi|liam|tony|jason|davis|jacob|brandon|jamie|thomas/i;
  const mem = () => L.store.get(KEEP) || {}; { const m = mem(); if (m.on === false) V.on = false; if (m.rate) V.rate = m.rate; if (m.pick) Object.keys(m.pick).forEach(k => { const n = m.pick[k]; if (n === 'us' || n === 'uk') V.pick[k] = n; else if (/uk english male|daniel|arthur|oliver|george|ryan/i.test(n)) V.pick[k] = 'uk'; /* a name that was chosen before there were only two */ }); V.who = P.cast[m.who] ? m.who : 'me'; }
  V.keep = () => L.store.set(KEEP, { on: V.on, rate: V.rate, pick: V.pick, who: V.who });
  V.can = () => !!(SY && window.SpeechSynthesisUtterance);
  V.list = () => (V.can() ? SY.getVoices() : []).filter(v => /^en([-_]|$)/i.test(v.lang) && !FUN.test(v.name));
  /* the two voices that can be chosen: us, a woman from the United States, and uk, a man from the United Kingdom. null: this device has none.
     First come the natural voices of Edge, then those of Chrome, then what the system brings along. If nobody knows whether a voice is a man or a woman, it counts as us. */
  const mark = v => (/natural|neural/i.test(v.name) ? 50 : /google/i.test(v.name) ? 48 : /premium|enhanced/i.test(v.name) ? 46 : /^(aaron|nicky)\b/i.test(v.name) ? 34 : /samantha|\bava|daniel|arthur/i.test(v.name) ? 32 : /allison|susan|oliver|zoe/i.test(v.name) ? 26 : /zira|george|hazel/i.test(v.name) ? 20 : 12) + (v.localService ? 1 : 0) + (v.default ? 1 : 0),
    man = v => MAL.test(v.name) && !/female/i.test(v.name), woman = v => FEM.test(v.name) && !man(v), top = f => V.list().filter(f).sort((a, b) => mark(b) - mark(a))[0] || null, land = c => v => new RegExp('^en[-_]' + c, 'i').test(v.lang);
  V.woman = woman; V.two = () => ({ us: top(v => land('us')(v) && woman(v)) || top(v => land('us')(v) && !man(v)), uk: top(v => land('gb')(v) && man(v)) });
  V.best = who => { const q = V.two(), male = P.cast[who].voice === 'm'; return q[V.pick[who]] || (male ? q.uk || top(man) || q.us : q.us || q.uk) || top(() => true); };
  if (SY && SY.addEventListener) SY.addEventListener('voiceschanged', () => { if (V.onlist) V.onlist(); });
  /* how long a text takes, in seconds. The guess gets better with every sentence that was really spoken. */
  let pace = 1; V.time = s => (.32 + s.length * .063) * pace / V.rate / (V.on ? 1 : L.speed);
  V.parts = s => String(s).replace(/([.?!:])\s+/g, '$1\n').split('\n').filter(Boolean);
  let turn = 0, mute = 0, quit = null; const hold = [];
  /* Ends the sentence at once, with everything that belongs to it, so that nothing of it can disturb the next one. */
  V.stop = () => { turn++; V.talking = false; loud = ''; hold.length = 0; if (quit) quit(); if (tape.src && !tape.paused) tape.pause(); if (V.can()) try { SY.cancel(); } catch (e) { /* nothing was being said */ } };
  const nap = ms => new Promise(r => setTimeout(r, ms));
  /* ---------- the real voice ----------
     Lines in the professor's voice: L.recorded = { key of the text: [seconds, how loud it is] }, in voices.js of the unit. The files are in assets/voice.
     The second part has one digit for each 1/12 second, 0 is silence. The mouth and the words follow it.
     A line whose words have changed has another key, so it can never be said with the wrong recording. */
  V.key = s => L.hash(String(s).replace(/\s+/g, ' ').trim()).toString(36); V.has = s => !!(L.recorded && L.recorded[V.key(s)]);
  const tape = new Audio(), file = s => { const k = V.key(s); return base + 'voice/' + k + '.m4a?v=' + Math.round(L.recorded[k][0] * 100); }, store = {}; let lost = 0; tape.preload = 'auto';
  /* fetches a line before it is needed, so there is no gap on a slow connection */
  V.warm = s => { const k = V.key(s); if (!V.has(s) || store[k] || !window.fetch || location.protocol === 'file:') return; store[k] = 1; fetch(file(s)).then(r => { if (!r.ok) throw new Error('no file'); return r.arrayBuffer(); }).then(b => { store[k] = URL.createObjectURL(new Blob([b], { type: 'audio/mp4' })); }).catch(() => { delete store[k]; }); };
  const secs = s => L.recorded[V.key(s)][0]; let loud = '';
  /* how far the mouth is open right now, 0 to 1, or null when no recording is playing */
  V.loud = () => { if (!loud || tape.paused) return null; const x = tape.currentTime * 12, i = Math.floor(x), a = +loud[i] || 0, b = +loud[i + 1] || 0; return (a + (b - a) * (x - i)) / 9; };
  V.length = (s, real) => real && V.has(s) ? secs(s) / V.rate / (V.on ? 1 : L.speed) + .1 : V.parts(s).reduce((t, q) => t + V.time(q) + .11, 0);
  const play = async (text, o, my) => {
    const T = secs(text) / V.rate; let ok = true, t0 = performance.now(); V.talking = true; loud = L.recorded[V.key(text)][1] || '';
    /* A word is due when that share of the voice is over. Pauses do not count, and a digit takes longer to say than a letter. */
    const words = [...text.matchAll(/\S+/g)].map(m => m.index), heavy = [...text].map(c => /\d/.test(c) ? 4.2 : /[\s.,?!:]/.test(c) ? .4 : 1), all = heavy.reduce((a, b) => a + b, 0), due = []; { let q = 0, k = 0; heavy.forEach((h, i) => { if (i === words[k]) { due.push(q / all); k++; } q += h; }); }
    const voiced = [0]; for (const d of loud) voiced.push(voiced[voiced.length - 1] + (d > 1 ? 1 : 0)); const sum = voiced[voiced.length - 1], share = t => { if (!sum) return t / (T * V.rate); const x = Math.min(voiced.length - 1, t * 12), i = Math.floor(x); return (voiced[i] + ((voiced[i + 1] || sum) - voiced[i]) * (x - i)) / sum; };
    await new Promise(done => { let end = 0; const over = () => { if (end) return; end = 1; clearInterval(look); tape.onended = tape.onerror = tape.onplaying = null; if (quit === over) quit = null; done(); }; quit = over; let k = 0;
      /* If the sound stands still although it should run, it gets a push. If that does not help, the lesson goes on with the next sentence instead of waiting in silence. */
      let last = -1, since = performance.now(), pushed = 0;
      const look = setInterval(() => { if (my !== turn) { over(); return; } const pos = tape.currentTime, now = performance.now(); if (pos !== last) { last = pos; since = now; if (pos > .3 && now - t0 > 400) pushed = Math.max(0, pushed - .01); } else if (pos > 0 && !tape.ended && now - since > 1100) { if (pushed >= 2) { over(); return; } pushed = Math.ceil(pushed) + 1; since = now; if (pushed > 1) tape.pause(); const again = tape.play(); if (again && again.catch) again.catch(() => {}); } const at = share(tape.currentTime) + .012; while (k < words.length && due[k] <= at) { if (o.word) o.word(words[k]); k++; } if (performance.now() - t0 > T * 1000 + 9000) over(); }, 50);
      tape.onended = over; tape.onerror = () => { ok = false; over(); }; const k0 = store[V.key(text)]; tape.src = typeof k0 === 'string' ? k0 : file(text); tape.playbackRate = V.rate; tape.volume = V.vol; const p = tape.play(); if (p && p.catch) p.catch(() => { ok = my !== turn; over(); }); });
    if (my !== turn) return ok; V.talking = false; loud = ''; lost = ok ? 0 : lost + 1; if (ok) { if (o.word) o.word(text.length); await nap(100 / V.rate); } return ok;
  };
  /* Says a text. o.word(n): the voice has reached letter n. Ends when the last word is spoken, or at once after V.stop().
     o.real: with the professor's recording. o.mute: no voice at all, the words just run along. When recordings fail twice in a row, the device speaks. */
  V.say = async (text, o) => {
    V.stop(); const my = turn; o = o || {}; let from = 0; if (V.on && o.real && V.has(text) && await play(text, o, my)) return; if (my !== turn) return;
    for (const part of V.parts(text)) {
      if (my !== turn) return; const at = text.indexOf(part, from), T = V.time(part); from = at + part.length; let heard = 0; const t0 = performance.now(); V.talking = true;
      /* the words run along by the clock, and the real voice corrects them */
      const words = [...part.matchAll(/\S+/g)].map(m => m.index), run = async () => { for (const w of words) { const due = T * 1000 * w / part.length, now = performance.now() - t0; if (due > now) await nap(due - now); if (my !== turn || heard) return; if (o.word) o.word(at + w); } };
      if (V.on && V.can() && !V.dead && !o.mute && (!o.real || lost > 1)) await new Promise(done => {
        const u = new SpeechSynthesisUtterance(part), v = V.best(V.who), c = P.cast[V.who]; if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = V.rate; u.volume = V.vol; if (!v || !/natural|neural/i.test(v.name)) u.pitch = c.pitch; hold.push(u); let end = 0, begun = 0; const over = () => { if (end) return; end = 1; clearTimeout(late); clearTimeout(lost); done(); };
        const silent = () => { if (begun < 0) return; begun = -1; if (V.onlost && ++mute > 1) V.onlost(); nap(Math.max(0, T * 1000 - (performance.now() - t0))).then(over); run(); };
        const late = setTimeout(() => { if (!begun && my === turn) { V.dead = true; try { SY.cancel(); } catch (e) { /* no voice at all */ } if (V.onlost) V.onlost(); nap(T * 1000).then(over); run(); } }, 3500), lost = setTimeout(over, 9000 + T * 2600);
        u.onstart = () => { begun = performance.now(); mute = 0; if (V.onfound) V.onfound(); run(); }; u.onboundary = e => { if (my !== turn || (e.name && e.name !== 'word')) return; heard = 1; if (o.word) o.word(at + e.charIndex); };
        u.onend = () => { if (begun && my === turn) { const real = (performance.now() - begun) / 1000, q = real / T; if (part.length > 24 && q > .4 && q < 2.5) pace *= 1 + (q - 1) * .3; over(); } else if (my === turn) silent(); else over(); }; u.onerror = () => { if (!begun && my === turn) silent(); else over(); };
        const wait = setInterval(() => { if (my !== turn) { clearInterval(wait); over(); } else if (end) clearInterval(wait); }, 60); SY.speak(u);
      });
      else { run(); const ends = t0 + T * 1000; while (my === turn && performance.now() < ends) await nap(Math.min(60, Math.max(4, ends - performance.now()))); }
      if (my !== turn) return; V.talking = false; if (o.word) o.word(at + part.length); await nap(110 / V.rate / L.speed);
    }
  };
  window.addEventListener('pagehide', V.stop);
})();
