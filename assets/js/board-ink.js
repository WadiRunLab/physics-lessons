/* Physics Lessons: the ink of the whiteboard. A handwriting made of pen strokes, formulas set in it, and hand-drawn sketches.
   Everything ends up as a list of marks. A mark is one stroke of the pen: { p: points, c: color, w: thickness, n: length }.
   Because every letter is made of strokes, the board can write it the way a hand does. Nothing in this file touches the page. */
(function (root) {
  'use strict';
  const L = root.L = root.L || {}, I = L.ink = {};

  I.color = { k: '#232733', b: '#1d4fd7', r: '#cf2531', g: '#08804a', o: '#c25a00', v: '#7a35c9', s: '#8a90a3' };

  /* ---------- the letters ----------
     width : strokes. A point is x,height above the line. Points are joined by a smooth curve, a slash makes a corner, a bar lifts the pen,
     a single point is a dot. Capital letters are 70 high, small ones 44. */
  const F = {
    0: '46:25,70 10,60 4,35 9,10 23,0 37,9 43,35 37,61 25,70', 1: '28:6,54 19,69/19,0', 2: '46:5,55 11,67 24,71 36,65 39,53 33,38 19,20 4,1/43,1', 3: '44:6,62 18,70 32,67 37,55 31,43 17,38/32,35 41,22 35,7 19,0 4,7',
    4: '48:30,70 17,45 3,22/46,22|34,44 32,0', 5: '44:11,68 8,41/20,46 33,43 41,28 36,8 20,0 4,6|10,69 39,70', 6: '43:34,69 18,57 7,36 4,18 11,3 24,0 37,7 40,21 32,32 19,33 6,22', 7: '43:3,68 41,69/25,36 15,0',
    8: '43:36,60 23,70 9,62 10,49 22,38 36,26 39,12 24,0 8,8 7,22 21,36 34,48 36,60', 9: '43:38,56 26,69 11,65 5,50 13,38 27,39 38,53/37,30 30,0',
    a: '46:36,36 25,43 11,37 4,20 10,5 21,1 32,11 37,30|38,43 36,18 38,5 45,1', b: '42:7,72 6,2|6,23 16,38 29,40 38,24 33,6 20,0 7,6', c: '40:37,36 26,43 12,38 4,21 11,5 25,0 38,8', d: '44:36,34 24,43 10,37 4,19 10,4 22,1 33,12 37,29|38,72 37,19 40,1',
    e: '42:5,22 37,25 34,38 22,44 9,37 4,20 12,4 26,0 39,9', f: '30:33,66 23,72 14,63 13,42 13,0|3,42 29,43', g: '43:36,36 24,43 10,37 4,22 10,8 22,6 33,16 37,33|38,43 37,10 33,-13 20,-22 6,-16', h: '41:7,72 6,0|6,24 17,39 29,40 34,28 35,0',
    i: '16:8,42 8,0|8,58', j: '21:14,42 14,-3 9,-19 -1,-19|14,58', k: '37:7,72 6,0|33,42 7,18/35,0', l: '20:8,72 8,10 12,1 18,1', m: '58:6,42 6,0|6,26 15,40 24,40 28,28 28,0|28,26 37,40 47,40 51,28 52,0', n: '40:6,42 6,0|6,25 17,40 28,41 33,29 34,0',
    o: '43:23,44 9,37 4,21 10,5 22,0 35,7 39,23 34,38 23,44', p: '42:6,42 6,-22|6,26 16,41 30,41 38,25 32,7 20,1 7,8', q: '46:36,35 24,43 10,37 4,21 10,5 22,2 33,13 37,30|38,43 37,-20/45,-13', r: '29:6,42 6,0|6,22 14,37 27,41',
    s: '36:33,37 22,44 10,40 8,29 20,22 32,15 31,4 18,-1 4,6', t: '32:15,62 14,16 19,2 31,3|3,42 29,43', u: '44:6,42 6,18 11,3 22,1 33,13 36,28|37,42 36,16 41,0', v: '38:4,42 19,0/35,43', w: '53:4,42 14,0/26,32/37,0/50,43',
    x: '39:5,42 35,0|35,43 4,0', y: '41:5,42 20,8|38,43 22,6 11,-18 1,-21', z: '40:5,41 35,42/4,1/37,1',
    A: '52:3,0 26,70/49,0|11,24 41,24', B: '45:7,69 7,0|7,69 27,69 36,58 31,43 8,37/32,34 42,19 34,4 7,0', C: '51:47,57 34,69 18,67 5,50 4,26 14,6 31,0 48,10', D: '50:7,69 7,0|6,69 28,66 45,48 45,23 30,4 6,0', E: '44:8,69 7,1/41,1|7,36 34,37|8,69 41,70',
    F: '42:8,69 7,0|8,69 41,70|7,36 33,37', G: '51:46,57 33,69 17,67 5,50 4,25 14,6 30,0 45,10/46,31/29,31', H: '51:7,70 6,0|44,70 44,0|6,35 44,36', I: '30:15,69 15,0|4,69 26,69|4,0 26,0', J: '39:33,69 33,18 25,2 12,0 3,10', K: '47:7,70 7,0|42,70 8,31|18,41 44,0',
    L: '42:8,70 7,1/40,1', M: '61:6,0 9,70/30,24/51,70/55,0', N: '52:7,0 7,70/44,0/44,70', O: '55:28,70 10,60 3,35 10,10 27,0 44,10 51,35 44,60 28,70', P: '44:7,70 7,0|7,69 30,69 41,56 37,39 21,32 8,33', Q: '56:28,70 10,60 3,35 10,10 27,0 44,10 51,35 44,60 28,70|33,18 52,-4',
    R: '47:7,70 7,0|7,69 30,69 41,56 37,40 21,33 8,33/22,33/44,0', S: '44:40,60 26,70 10,66 6,52 19,40 34,29 40,15 30,2 14,0 3,10', T: '48:24,69 24,0|2,69 46,70', U: '51:6,70 6,24 14,4 27,0 40,7 45,25 45,70', V: '50:3,70 25,0/47,70', W: '66:3,70 16,0/33,52/49,0/63,70',
    X: '47:5,70 43,0|43,70 4,0', Y: '48:3,70 24,36/24,0|45,70 24,36', Z: '47:5,69 42,70/4,1/44,1',
    '=': '40:4,40 36,41|4,24 36,25', '+': '40:20,50 20,14|2,32 38,32', '\u2212': '38:3,32 35,32', '-': '26:4,24 21,24', '\u00d7': '37:6,45 31,19|31,45 6,19', '\u00b7': '14:7,30', '.': '13:6,2', ',': '14:8,5 8,-1 3,-11', ':': '14:6,36|6,4', '/': '32:30,74 3,-8',
    '(': '21:19,78 8,58 4,34 8,10 19,-10', ')': '21:4,78 14,58 18,34 14,10 4,-10', '%': '48:14,66 6,60 6,50 14,45 22,51 22,60 14,66|37,69 8,1|34,24 26,19 26,8 34,2 42,8 42,19 34,24', '\u00b0': '23:11,70 4,64 5,55 12,52 19,58 18,66 11,70',
    '<': '42:36,54 6,33/36,12', '>': '42:6,54 36,33/6,12', '\u2264': '42:36,58 6,40/36,22|6,8 36,8', '\u2265': '42:6,58 36,40/6,22|6,8 36,8', '\u2248': '45:3,38 11,45 22,38 33,33 41,41|3,22 11,29 22,22 33,17 41,25', '\u2192': '52:2,32 47,32|33,45 48,32/34,19', '\u00b1': '40:20,58 20,24|3,41 37,41|3,9 37,9', '\u2260': '40:4,40 36,41|4,24 36,25|28,54 12,10',
    '?': '42:5,56 12,67 26,70 37,60 34,47 23,36 20,20|20,2', '\'': '11:6,70 4,56', '\u2019': '13:7,71 6,58', '\u201c': '22:5,58 7,71|14,58 16,71', '\u201d': '22:7,71 5,58|16,71 14,58', '"': '22:6,70 5,56|15,70 14,56', '$': '44:39,58 26,66 10,62 7,50 20,40 34,29 39,15 28,3 13,2 3,11|22,77 21,-9', '\u2713': '50:4,30 18,4/46,66',
    '\u0394': '51:25,68 3,1/48,1/25,68', '\u03c0': '48:3,38 12,43 45,43|17,42 13,0|34,42 32,14 37,1 44,3', '\u03b8': '41:21,70 8,58 4,35 9,11 20,0 32,12 37,35 33,59 21,70|5,35 36,36', '\u03bb': '40:6,68 14,67 20,54 37,0|23,45 4,0', '\u00b5': '46:7,42 5,-22|6,20 12,3 23,2 33,14 37,29|38,42 37,14 43,1',
    '\u03c1': '42:5,-22 7,20 13,37 25,43 37,35 38,18 28,3 15,2 8,12', '\u03a9': '57:5,1 19,1/9,18 5,38 13,60 28,68 43,60 51,38 47,18 38,1/53,1', '\u03b1': '48:41,42 30,20 17,1 6,8 4,25 12,40 24,41 32,26 39,4 46,1', '\u03b2': '43:5,-22 7,40 12,64 25,70 35,61 31,45 18,38/32,35 40,21 33,5 20,0 8,6',
    '\u03a6': '54:27,70 27,0|27,56 10,50 4,35 11,20 27,14 44,20 51,35 44,50 27,56', '\u03c4': '37:3,36 10,42 36,43|20,42 17,14 22,1 31,4',
    '\u03c9': '57:13,42 5,31 4,14 12,2 21,2 28,13 29,27|28,13 35,2 45,2 53,14 52,31 44,42', '\u03b3': '40:3,37 10,43 17,35 21,13 19,-11 14,-21 10,-13 14,5 25,25 37,43', '\u03b7': '41:4,37 10,43 13,37 11,0|12,25 21,39 30,41 35,31 35,4 33,-21',
    '\u03b5': '37:32,38 22,44 10,40 9,30 15,24 23,23/14,22 6,15 6,6 15,0 26,1 34,8', '\u03c3': '47:43,43 22,43 9,36 4,21 10,5 22,0 34,7 38,22 33,36 22,43', '\u03ba': '39:8,42 6,0|33,42 9,21/35,0'
  };
  const SPACE = 23, TRACK = 7, LEAN = .1;

  /* a smooth line through points; o.end: how finely */
  const smooth = (pts, closed) => {
    const n = pts.length; if (n < 3) return pts.map(p => [p[0], p[1]]); const out = [], at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = 7; for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } }
    out.push(closed ? [pts[0][0], pts[0][1]] : [pts[n - 1][0], pts[n - 1][1]]); return out;
  };
  I.smooth = smooth;
  const len = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
  const mark = (p, c, w) => ({ p, c, w: w || 1, n: len(p) });
  I.mark = mark;

  const cut = {};
  const glyph = ch => cut[ch] || (cut[ch] = (() => { const s = F[ch]; if (!s) { if (I.miss) I.miss(ch); return { w: 30, s: [] }; } const [w, d] = [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 1)]; return { w: +w, s: d.split('|').map(k => { const out = []; k.split('/').reduce((last, seg) => { const p = seg.trim().split(' ').map(q => q.split(',').map(Number)); if (last) p.unshift(last); smooth(p).forEach((q, i) => { if (!last || i) out.push(q); }); return p[p.length - 1]; }, null); return out; }) }; })());
  I.has = ch => !!F[ch];

  /* ---------- reading a line of the board ----------
     F = m a          letters are quantities, a letter after a number is a unit        "at the top"   words
     [a | b]          a fraction                      ^2 ^{-19} _0 _{net}   raised and lowered          sqrt{...}   a square root
     *  times    #.  dot    -  minus    ~=  about    ->  arrow    <= >= != +-        #h  one half, small
     #D #p #t #l #m #r #O #a #b #F #T #o   Delta pi theta lambda mu rho Omega alpha beta Phi tau degree        #v  a tick
     #w #g #n #e #s #k   omega gamma eta epsilon sigma kappa
     !{kg}   crossed out in red after the line is written      {r:...} {b:...} {g:...}   in color      {@name:...}   a part to point at later */
  const NAMES = { D: '\u0394', p: '\u03c0', t: '\u03b8', l: '\u03bb', m: '\u00b5', r: '\u03c1', O: '\u03a9', a: '\u03b1', b: '\u03b2', F: '\u03a6', T: '\u03c4', w: '\u03c9', g: '\u03b3', n: '\u03b7', e: '\u03b5', s: '\u03c3', k: '\u03ba', o: '\u00b0', '.': '\u00b7', x: '\u00d7', v: '\u2713' };
  const parse = src => {
    let i = 0, words = false; const s = String(src);
    const list = stop => {
      const out = []; let from = 0;
      while (i < s.length) {
        const c = s[i], d = s.substr(i, 2); if (stop && stop.includes(c) && !words) break;
        if (c === '"') { words = !words; i++; continue; }
        if (c === ' ') { i++; out.push({ t: 'sp' }); continue; }
        if (!words) {
          if (c === '[') { i++; const a = list('|'); i++; const b = list(']'); i++; out.push({ t: 'frac', a, b }); continue; }
          if (c === '^' || c === '_') { i++; const a = one(); out.push({ t: c === '^' ? 'sup' : 'sub', a }); continue; }
          if (s.startsWith('sqrt{', i)) { i += 5; const a = list('}'); i++; out.push({ t: 'root', a }); continue; }
          if (d === '!{') { i += 2; const a = list('}'); i++; out.push({ t: 'cut', a }); continue; }
          if (c === '(') { i++; const a = list(')'); i++; out.push({ t: 'par', a }); continue; }
          const two = { '~=': '\u2248', '->': '\u2192', '<=': '\u2264', '>=': '\u2265', '!=': '\u2260', '+-': '\u00b1' }[d]; if (two) { i += 2; out.push({ t: 'ch', c: two }); continue; }
          if (c === '*' || c === '-') { i++; out.push({ t: 'ch', c: c === '*' ? '\u00d7' : '\u2212' }); continue; }
        }
        if (c === '{') { const m = /^\{([krbgovs]):/.exec(s.slice(i)), q = /^\{@(\w+):/.exec(s.slice(i)), was = words; if (m || q) { i += (m || q)[0].length; words = false; const a = list('}'); i++; words = was; out.push(m ? { t: 'col', c: m[1], a } : { t: 'box', name: q[1], a }); continue; } i++; const a = list('}'); i++; out.push({ t: 'grp', a }); continue; }
        if (c === '#') { const k = s[i + 1]; i += 2; if (k === 'h') out.push({ t: 'frac', a: [{ t: 'ch', c: '1' }], b: [{ t: 'ch', c: '2' }], small: 1 }); else out.push({ t: 'ch', c: NAMES[k] || '?' }); continue; }
        i++; out.push({ t: 'ch', c, words });
        if (++from > 4000) break;
      }
      return out;
    };
    const one = () => { if (s[i] === '{') { i++; const a = list('}'); i++; return a; } if (s[i] === '#') { const k = s[i + 1]; i += 2; return [{ t: 'ch', c: NAMES[k] || '?' }]; } const c = s[i++]; return [{ t: 'ch', c: c === '-' ? '\u2212' : c }]; };
    return list('');
  };
  I.parse = parse;

  /* ---------- measuring and placing ---------- all in units of the letters: 100 units are one size of the writing */
  const AXIS = 32, GAP = 13, size = (n, k) => {
    if (Array.isArray(n)) { let w = 0, up = 0, dn = 0; n.forEach((q, i) => { const m = size(q, k), p = n[i - 1]; q.x = w; w += m.w; if (q.t === 'sup' && p && p.t === 'sub') { q.x = p.x; w = Math.max(p.x + p.m.w, p.x + m.w); } up = Math.max(up, m.up); dn = Math.max(dn, m.dn); }); return { w, up, dn }; }
    let m; const t = n.t;
    if (t === 'sp') m = { w: SPACE * k, up: 0, dn: 0 };
    else if (t === 'ch') { const g = glyph(n.c); m = { w: (g.w + TRACK) * k, up: 72 * k, dn: (/[gjpqy,\u03c1\u03b2\u00b5\u03b3\u03b7]/.test(n.c) ? 22 : 2) * k }; }
    else if (t === 'sup') { const a = size(n.a, k * .64); m = { w: a.w + 3 * k, up: a.up + 39 * k, dn: 0 }; }
    else if (t === 'sub') { const a = size(n.a, k * .62); m = { w: a.w + 3 * k, up: 0, dn: a.dn + 20 * k }; }
    else if (t === 'frac') { const q = n.small ? .6 : .88, a = size(n.a, k * q), b = size(n.b, k * q); n.q = q; n.sa = a; n.sb = b; m = { w: Math.max(a.w, b.w) + (n.small ? 10 : 20) * k, up: AXIS * k + GAP * k + a.up + a.dn, dn: b.up + b.dn + GAP * k - AXIS * k }; }
    else if (t === 'root') { const a = size(n.a, k); n.sa = a; m = { w: a.w + 34 * k, up: a.up + 12 * k, dn: a.dn }; }
    else if (t === 'par') { const a = size(n.a, k); n.sa = a; n.tall = a.up > 92 * k || a.dn > 26 * k; m = { w: a.w + 2 * (21 + TRACK) * k, up: Math.max(78 * k, a.up + (n.tall ? 6 * k : 0)), dn: Math.max(10 * k, a.dn + (n.tall ? 6 * k : 0)) }; }
    else { const a = size(n.a, k); m = { w: a.w, up: a.up, dn: a.dn }; }
    n.m = m; n.k = k; return m;
  };
  /* A little unsteady, like a hand, but the same every time the board is drawn again. */
  const seed = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
  I.seed = seed;
  const put = (n, x, y, o) => {
    if (Array.isArray(n)) { n.forEach(q => put(q, x + q.x, y, o)); return; }
    const k = n.k, t = n.t, stroke = (p, c, w) => o.out.push(mark(p, c || o.c, (w || 1) * Math.pow(k, .55)));
    if (t === 'ch') { const g = glyph(n.c), r = o.r, s = k * (1 + (r() - .5) * .05), a = (r() - .5) * .035, dy = (r() - .5) * 2.6 * k, ca = Math.cos(a), sa = Math.sin(a); g.s.forEach(q => stroke(q.map(([px, h]) => { const u = (px + h * LEAN) * s, v = -h * s; return [x + u * ca - v * sa, y + dy + u * sa + v * ca]; }))); }
    else if (t === 'sup') put(n.a, x + 2 * k, y - 39 * k, o); else if (t === 'sub') put(n.a, x, y + 20 * k, o);
    else if (t === 'frac') { const m = n.m, top = y - AXIS * k; put(n.a, x + (m.w - n.sa.w) / 2 + 2 * k, top - GAP * k - n.sa.dn, o); stroke([[x + 3 * k, top + (o.r() - .5) * 3 * k], [x + m.w / 2, top + (o.r() - .5) * 2 * k], [x + m.w - 5 * k, top + (o.r() - .5) * 3 * k]]); put(n.b, x + (m.w - n.sb.w) / 2, top + GAP * k + n.sb.up, o); }
    else if (t === 'root') { const up = n.sa.up + 9 * k, dn = Math.max(0, n.sa.dn - 4 * k); stroke([[x + 1 * k, y - 26 * k], [x + 8 * k, y - 31 * k], [x + 17 * k, y + dn], [x + 28 * k, y - up], [x + 28 * k + n.sa.w, y - up - 1 * k], [x + 30 * k + n.sa.w, y - up + 7 * k]]); put(n.a, x + 30 * k, y, o); }
    else if (t === 'par') { const a = n.sa, w = 21 * k; [['(', x], [')', x + w + TRACK * k + a.w]].forEach(([c, px], i) => { const g = glyph(c).s[0], up = n.tall ? a.up + 5 * k : 78 * k, dn = n.tall ? a.dn + 5 * k : 10 * k, draw = () => stroke(g.map(([gx, h]) => [px + gx * k + (n.tall ? 0 : h * LEAN * k), y + dn - (h + 10) / 88 * (up + dn)])); if (!i) { draw(); put(n.a, x + w + TRACK * k * .6, y, o); } else draw(); }); }
    else if (t === 'cut') { put(n.a, x, y, o); const m = n.m; o.late.push(mark([[x - 3 * k, y + 6 * k], [x + m.w * .5, y - 26 * k + (o.r() - .5) * 5 * k], [x + m.w - 1 * k, y - Math.min(m.up, 66 * k)]], I.color.r, 1.05 * Math.pow(k, .55))); }
    else if (t === 'col') put(n.a, x, y, Object.assign({}, o, { c: I.color[n.c] }));
    else if (t === 'box') { o.box[n.name] = [x, y - n.m.up, x + n.m.w, y + n.m.dn]; put(n.a, x, y, o); }
    else if (n.a) put(n.a, x, y, o);
  };
  /* A line of writing. Gives { w, up, dn, marks, box } in letter units, with the start of the line at 0,0 */
  I.line = (src, c) => { const n = parse(src), m = size(n, 1), o = { out: [], late: [], box: {}, c: I.color[c || 'k'], r: seed(String(src)) }; put(n, 0, 0, o); return { w: m.w, up: m.up, dn: m.dn, marks: o.out.concat(o.late), box: o.box }; };
  I.width = src => size(parse(src), 1).w;
  /* The places where a long line may go on in the next line: in front of =, about and arrow, outside of all brackets. */
  I.split = src => { const s = String(src), at = []; let d = 0, q = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '"') q = !q; else if ('[{('.includes(c)) d++; else if (']})'.includes(c)) d--; else if (!d && !q && i && s[i - 1] === ' ' && (c === '=' || s.startsWith('~=', i) || s.startsWith('->', i))) at.push(i); } const out = []; let from = 0; at.forEach(k => { out.push(s.slice(from, k).trim()); from = k; }); out.push(s.slice(from).trim()); return out.filter(Boolean); };

  /* ---------- the same line as page text ---------- with the signs that L.mk understands */
  const PLAINWORDS = /^(KE|PE|COP|Eff|sin|cos|tan|log|rms|LED|AC|DC)$/;
  I.html = (src, flat) => {
    let unit = false; const term = a => /[+\u2212\u00d7=]/.test(a) ? '(' + a + ')' : a, isNum = c => /[0-9.,]/.test(c), run = [];
    const go = (n, sub) => {
      let s = '';
      for (let i = 0; i < n.length; i++) {
        const q = n[i];
        if (q.t === 'ch' && /[A-Za-z\u0394\u03b8\u03bb\u00b5\u03c1\u03a9\u03b1\u03b2\u03a6\u03c4\u03c9\u03b3\u03b7\u03b5\u03c3\u03ba]/.test(q.c)) {
          let w = q.c; while (n[i + 1] && n[i + 1].t === 'ch' && !!n[i + 1].words === !!q.words && /[A-Za-z\u0394\u03b8\u03bb\u00b5\u03c1\u03a9\u03b1\u03b2\u03a6\u03c4\u03c9\u03b3\u03b7\u03b5\u03c3\u03ba]/.test(n[i + 1].c)) w += n[++i].c;
          if (q.words || unit || sub || PLAINWORDS.test(w)) s += w; else { const m = /^(\u0394?)(.+)$/.exec(w); s += m && m[1] ? '\u0394*' + m[2] + '*' : '*' + w + '*'; }
        } else if (q.t === 'ch') { s += q.c === '<' ? '&lt;' : q.c === '>' ? '&gt;' : q.c; if (isNum(q.c)) { const p = n[i - 1], z = n[i + 1], lone = /[2-9]/.test(q.c) && !(p && p.t === 'ch' && isNum(p.c)) && !(z && z.t === 'ch' && isNum(z.c)); unit = !lone; } else if (!/[/\u00b7\u00b0%$]/.test(q.c)) unit = false; }
        else if (q.t === 'sp') s += ' ';
        else if (q.t === 'sup') { const u = unit, e = go(q.a, true); s += !flat ? '^{' + e + '}' : e === '2' ? '\u00b2' : e === '3' ? '\u00b3' : '^' + e; unit = u; } else if (q.t === 'sub') { const u = unit, e = go(q.a, true); s += !flat ? '_{' + e + '}' : /^\d/.test(e) ? e : ' ' + e; unit = u; }
        else if (q.t === 'frac') { const a = (unit = false, go(q.a)), b = (unit = false, go(q.b)); s += q.small ? '\u00bd' : flat ? term(a) + ' / ' + term(b) : L.frac(a, b); unit = false; }
        else if (q.t === 'root') { unit = false; s += '\u221a(' + go(q.a) + ')'; unit = false; } else if (q.t === 'par') { const u = unit, p = n[i - 1]; unit = u && !!p && p.t === 'ch' && p.c === '/'; s += '(' + go(q.a) + ')'; unit = unit || u; }
        else s += go(q.a, sub);
      }
      return s;
    };
    return go(parse(src)).replace(/\*\*/g, '\u200a').replace(/<span> +/g, '<span>').replace(/ +<\/span>/g, '</span>').replace(/\s+/g, ' ').trim();
  };
  /* the same line in words and signs only, for somebody who listens to the page: a = F net / m */
  I.text = src => L.plain(I.html(src, true)).replace(/\u200a/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<');

  /* ---------- the drawing pen ----------
     Sketches are drawn in a field of their own size, y goes down. Every call adds marks, in the order in which a hand would draw them. */
  const Pen = I.Pen = class {
    constructor(name) { this.out = []; this.k = I.color.k; this.th = 1; this.r = seed(name || 'pen'); this.m = [1, 0, 0, 1, 0, 0]; }
    c(k) { this.k = I.color[k] || k; return this; }
    w(t) { this.th = t; return this; }
    /* run f with everything moved to (x, y), turned by a (in radians) and scaled */
    at(x, y, f, a, s, sy) { const o = this.m, c = Math.cos(a || 0), n = Math.sin(a || 0), k = s || 1, j = sy == null ? k : sy, q = [c * k, n * k, -n * j, c * j, x, y]; this.m = [o[0] * q[0] + o[2] * q[1], o[1] * q[0] + o[3] * q[1], o[0] * q[2] + o[2] * q[3], o[1] * q[2] + o[3] * q[3], o[0] * x + o[2] * y + o[4], o[1] * x + o[3] * y + o[5]]; f(this); this.m = o; return this; }
    add(p, w) { const m = this.m; this.out.push(mark(p.map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]), this.k, (w || 1) * this.th)); return this; }
    j(a) { return (this.r() - .5) * a; }
    l(x1, y1, x2, y2, w) { const n = Math.hypot(x2 - x1, y2 - y1), e = Math.min(2.2, n * .012), nx = -(y2 - y1) / (n || 1), ny = (x2 - x1) / (n || 1), a = this.j(2 * e), b = this.j(2 * e); return this.add(smooth([[x1, y1], [x1 + (x2 - x1) * .33 + nx * a, y1 + (y2 - y1) * .33 + ny * a], [x1 + (x2 - x1) * .7 + nx * b, y1 + (y2 - y1) * .7 + ny * b], [x2, y2]]), w); }
    /* straight pieces one after the other, without lifting the pen */
    pl(pts, closed, w) { const p = closed ? pts.concat([pts[0]]) : pts, out = []; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.hypot(c - a, d - b) || 1, e = this.j(Math.min(2, n * .012)); if (i === 1) out.push([a, b]); out.push([(a + c) / 2 - (d - b) / n * e, (b + d) / 2 + (c - a) / n * e], [c, d]); } return this.add(out, w); }
    cv(pts, closed, w) { return this.add(smooth(pts, closed), w); }
    r4(x, y, w, h, t) { return this.pl([[x, y], [x + w, y + this.j(1.2)], [x + w + this.j(1.2), y + h], [x, y + h]], true, t); }
    o(x, y, r, w) { return this.el(x, y, r, r, w); }
    /* a circle by hand does not close exactly */
    el(x, y, rx, ry, w) { const a = -1.9 + this.j(.4), p = [], n = 13; for (let i = 0; i <= n; i++) { const q = a - i * (Math.PI * 2 + .16) / n, k = 1 + this.j(.028); p.push([x + Math.cos(q) * rx * k, y + Math.sin(q) * ry * k]); } return this.add(smooth(p), w); }
    arc(x, y, r, a, b, w, ry) { const n = Math.max(3, Math.ceil(Math.abs(b - a) / .35)), p = []; for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; p.push([x + Math.cos(q) * r, y + Math.sin(q) * (ry || r)]); } return this.add(smooth(p), w); }
    dot(x, y, r) { return this.add([[x, y], [x + .01, y]], (r || 2.6) / 1.3); }
    /* an arrow; o.both: a head at each end */
    a(x1, y1, x2, y2, o) { o = o || {}; const n = Math.hypot(x2 - x1, y2 - y1), h = Math.min(o.h || 11, n * .45), q = Math.atan2(y2 - y1, x2 - x1), head = (x, y, d) => this.add([[x - Math.cos(d - .5) * h, y - Math.sin(d - .5) * h], [x, y], [x - Math.cos(d + .5) * h, y - Math.sin(d + .5) * h]], o.w); if (n < 2) return this; this.l(x1, y1, x2, y2, o.w); head(x2, y2, q); if (o.both) head(x1, y1, q + Math.PI); return this; }
    dash(x1, y1, x2, y2, s) { const n = Math.hypot(x2 - x1, y2 - y1), k = Math.max(1, Math.round(n / (s || 13))); for (let i = 0; i < k; i++) this.add([[x1 + (x2 - x1) * i / k, y1 + (y2 - y1) * i / k], [x1 + (x2 - x1) * (i + .55) / k, y1 + (y2 - y1) * (i + .55) / k]], .8); return this; }
    /* writing in a sketch: o.s size (20), o.a 'center' or 'right', y is the middle of the letters */
    t(src, x, y, o) { o = o || {}; const s = (o.s || 20) / 100, q = I.line(src), x0 = x - (o.a === 'center' ? q.w * s / 2 : o.a === 'right' ? q.w * s : 0), y0 = y + 30 * s, was = this.k; q.marks.forEach(m => { if (m.c !== I.color.k) this.k = m.c; this.add(m.p.map(([a, b]) => [x0 + a * s, y0 + b * s]), (o.w || .92) * m.w); this.k = was; }); return this; }
    /* light strokes that fill a shape: between y1 and y2, slanted */
    shade(x, y, w, h, gap) { const g = gap || 8, was = this.th; this.th = .5; for (let q = g * .6; q < w + h; q += g) { const x1 = Math.max(0, q - h), y1 = Math.min(h, q), x2 = Math.min(w, q), y2 = Math.max(0, q - w); this.add([[x + x1, y + y1], [x + x2, y + y2]]); } this.th = was; return this; }
    /* the ground, with short strokes below it */
    ground(x1, x2, y, gap) { this.l(x1, y, x2, y); const was = this.th; this.th = .6; for (let x = x1 + 7; x < x2; x += gap || 17) this.add([[x, y + 2], [x - 7, y + 10]]); this.th = was; return this; }
    /* a line that shows a length, with its name in the middle */
    dim(x1, y1, x2, y2, name, o) { o = o || {}; this.a(x1, y1, x2, y2, { both: 1, h: 8, w: .8 }); if (name) { const dx = x2 - x1, dy = y2 - y1, side = o.side || 1, up = Math.abs(dy) > Math.abs(dx); this.t(name, (x1 + x2) / 2 + (up ? 9 * side : 0), (y1 + y2) / 2 + (up ? 0 : 15 * side), { s: o.s || 19, a: up ? side > 0 ? 'left' : 'right' : 'center' }); } return this; }
    /* a wave from (x1, y) to (x2, y): amp, length of one wave, phase */
    wave(x1, x2, y, amp, wl, ph, w) { const p = [], n = Math.max(6, Math.ceil(Math.abs(x2 - x1) / wl * 10)); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n; p.push([x, y - amp * Math.sin((x - x1) / wl * Math.PI * 2 + (ph || 0))]); } return this.add(smooth(p), w); }
  };

  /* ---------- things that examples draw often ---------- every one with a few strokes, as on a real board */
  const TAU = Math.PI * 2; Object.assign(Pen.prototype, {
    /* a car on the road at y, l long. o: face -1 looks left, turn: angle of the wheels, c: color of the body */
    car(x, y, l, o) { o = o || {}; const was = this.k; return this.at(x, y, p => { if (o.c) p.c(o.c); p.cv([[-.47, -.09], [-.495, -.19], [-.42, -.245], [-.3, -.262], [-.2, -.38], [-.1, -.405], [.05, -.405], [.13, -.37], [.24, -.255], [.42, -.215], [.492, -.165], [.485, -.09]].map(q => [q[0] * l, q[1] * l])); p.l(-.17 * l, -.085 * l, .19 * l, -.085 * l); p.pl([[-.235, -.262], [-.165, -.35], [-.035, -.362], [-.035, -.262]].map(q => [q[0] * l, q[1] * l]), true, .7); p.pl([[.015, -.262], [.015, -.362], [.085, -.345], [.17, -.258]].map(q => [q[0] * l, q[1] * l]), true, .7); p.k = was; [-.29, .31].forEach(k => { const r = .088 * l; p.o(k * l, -r, r); const a = o.turn || 0; if (l > 50) p.add([[k * l - Math.cos(a) * r * .5, -r - Math.sin(a) * r * .5], [k * l + Math.cos(a) * r * .5, -r + Math.sin(a) * r * .5]], .7); }); }, 0, o.face === -1 ? -1 : 1, 1); },
    /* a person, the feet at (x, y). o: face, arms: [left, right] as angles from hanging down (degrees), step: position in a stride, sit, oh: an open mouth */
    man(x, y, h, o) {
      o = o || {}; const a = o.arms || [-24, 24], r = d => d * Math.PI / 180; return this.at(x, y, p => { const head = h * .125, sh = -h * .7, hip = -h * .4; p.o(0, -h + head, head); if (h > 62) { p.dot(-head * .3, -h + head * .85, 1.5).dot(head * .36, -h + head * .85, 1.5); if (o.oh) p.o(head * .04, -h + head * 1.42, head * .2, .7); else p.arc(0, -h + head * 1.12, head * .45, .5, Math.PI - .5, .7); } p.l(0, -h + head * 2, 0, hip);
        a.forEach(d => p.add(smooth([[0, sh], [Math.sin(r(d)) * h * .16, sh + Math.cos(r(d)) * h * .16], [Math.sin(r(d * 1.12)) * h * .3, sh + Math.cos(r(d * 1.12)) * h * .3]])));
        if (o.sit) { p.pl([[0, hip], [h * .23, hip + h * .02], [h * .25, hip + h * .27]]); } else { const s = o.step == null ? .34 : Math.sin(o.step), q = o.step == null ? -.34 : -s; [q, s].forEach(k => p.pl([[0, hip], [k * h * .11 + Math.max(0, k) * h * .03, hip * .5], [k * h * .2, 0], [k * h * .2 + h * .055, 0]])); } }, 0, o.face === -1 ? -1 : 1, 1); },
    tree(x, y, h) { return this.at(x, y, p => { const was = p.k; p.l(-h * .04, 0, -h * .03, -h * .4).l(h * .05, 0, h * .03, -h * .4); p.c('g').cv([[-h * .06, -h * .38], [-h * .27, -h * .45], [-h * .25, -h * .66], [-h * .14, -h * .86], [h * .03, -h], [h * .2, -h * .85], [h * .28, -h * .64], [h * .24, -h * .44], [h * .05, -h * .37]]); p.k = was; }); },
    house(x, y, w, h) { return this.pl([[x, y], [x, y - h * .56], [x + w / 2, y - h], [x + w, y - h * .56], [x + w, y]]).l(x - w * .06, y - h * .51, x + w / 2, y - h - 2).pl([[x + w * .4, y], [x + w * .4, y - h * .3], [x + w * .6, y - h * .3], [x + w * .6, y]]).r4(x + w * .12, y - h * .42, w * .17, h * .17, .8).r4(x + w * .71, y - h * .42, w * .17, h * .17, .8); },
    sun(x, y, r) { const was = this.k; this.c('o').o(x, y, r); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; this.l(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35, x + Math.cos(a) * r * 1.85, y + Math.sin(a) * r * 1.85); } this.k = was; return this; },
    cloud(x, y, w) { const p = [[-.5, .1], [-.46, -.1], [-.3, -.16], [-.2, -.34], [.02, -.36], [.16, -.22], [.34, -.24], [.48, -.08], [.46, .1]].map(q => [x + q[0] * w, y + q[1] * w]); return this.cv(p).l(x - .5 * w, y + .1 * w, x + .46 * w, y + .1 * w); },
    /* a box with a name in it */
    box(x, y, w, h, name, o) { o = o || {}; this.r4(x, y, w, h); if (name) this.t(name, x + w / 2, y + h / 2, { a: 'center', s: o.s || 20 }); return this; },
    /* zigzag: a spring, or a resistor */
    zig(x1, y1, x2, y2, n, r, w) { const L0 = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), e = Math.min(14, L0 * .14), p = [[0, 0], [e, 0]]; for (let i = 0; i < 2 * n; i++) p.push([e + (L0 - 2 * e) * (i + .5) / (2 * n), i % 2 ? r : -r]); p.push([L0 - e, 0], [L0, 0]); return this.at(x1, y1, q => q.add(p, w), a); },
    /* a battery across a wire that runs up and down at x: the long line is plus. o: across a wire that runs left to right */
    cell(x, y, o) { o = o || {}; return this.at(x, y, p => p.l(-15, -4, 15, -4, 1).l(-7, 5, 7, 5, 1.9), o.flat ? Math.PI / 2 : 0); },
    lamp(x, y, r) { const d = r * .7; return this.o(x, y, r).l(x - d, y - d, x + d, y + d).l(x + d, y - d, x - d, y + d); },
    /* a bar magnet from x to x + w, north at the right unless o.flip */
    magnet(x, y, w, h, o) { o = o || {}; const n = o.flip; const was = this.k; this.r4(x, y, w, h).l(x + w / 2, y, x + w / 2, y + h).c('r').t('"N"', x + w * (n ? .25 : .75), y + h / 2, { a: 'center', s: o.s || Math.min(26, h * .8) }).c('b').t('"S"', x + w * (n ? .75 : .25), y + h / 2, { a: 'center', s: o.s || Math.min(26, h * .8) }); this.k = was; return this; },
    /* turns of wire around an axis from x1 to x2 at height y */
    coil(x1, x2, y, r, n) { const p = [], N = n * 12; for (let i = 0; i <= N; i++) { const a = i / 12 * TAU; p.push([x1 + (x2 - x1) * i / N - Math.sin(a) * r * .32, y - Math.cos(a) * r]); } return this.add(p); },
    charge(x, y, r, plus) { const was = this.k; this.c(plus ? 'r' : 'b').o(x, y, r).l(x - r * .5, y, x + r * .5, y); if (plus) this.l(x, y - r * .5, x, y + r * .5); this.k = was; return this; },
    lens(x, y, h, w) { const b = w || h * .16; return this.cv([[x, y - h / 2], [x + b, y - h * .22], [x + b * 1.25, y], [x + b, y + h * .22], [x, y + h / 2]]).cv([[x, y - h / 2], [x - b, y - h * .22], [x - b * 1.25, y], [x - b, y + h * .22], [x, y + h / 2]]); },
    /* an eye that looks to the right, or with s < 0 to the left */
    eye(x, y, s) { return this.at(x, y, p => { const k = Math.abs(s); p.cv([[-k, -k * .55], [-k * .1, -k * .62], [k * .62, -k * .1]]).cv([[-k, k * .5], [-k * .1, k * .5], [k * .62, -k * .1]]).el(k * .2, -k * .08, k * .17, k * .3).dot(k * .26, -k * .08, k * .1); }, 0, s < 0 ? -1 : 1, 1); },
    /* an open tank with water up to level (0..1) */
    tank(x, y, w, h, level, ph) { this.pl([[x, y], [x, y + h], [x + w, y + h], [x + w, y]]); if (level) { const was = this.k, t = y + h * (1 - level); this.c('b').wave(x + 2, x + w - 2, t, 1.8, 26, ph || 0); this.k = was; } return this; },
    flame(x, y, h, t) { const was = this.k, s = Math.sin((t || 0) * 9) * h * .05; this.c('o').cv([[x, y], [x - h * .27, y - h * .22], [x - h * .13 + s, y - h * .58], [x + s, y - h], [x + h * .12 + s, y - h * .6], [x + h * .28, y - h * .24], [x, y]]).c('r').cv([[x, y - h * .04], [x - h * .1, y - h * .2], [x + s * .6, y - h * .5], [x + h * .11, y - h * .2], [x, y - h * .04]], false, .8); this.k = was; return this; },
    /* a thermometer, level 0..1 */
    thermo(x, y, h, level) { const r = h * .085, was = this.k; this.cv([[x - r * .55, y - r * 1.5], [x - r * .55, y - h + r], [x, y - h], [x + r * .55, y - h + r], [x + r * .55, y - r * 1.5]]).o(x, y - r * .8, r).c('r').l(x, y - r, x, y - r * 1.8 - (h - r * 3.2) * level, 1.7).dot(x, y - r * .8, r * .8); this.k = was; return this; },
    speaker(x, y, s) { return this.r4(x - s * .3, y - s * .5, s * .6, s).o(x, y + s * .15, s * .2).o(x, y - s * .28, s * .09); },
    /* a cylinder with a piston: the gas fills up to fill (0..1) of the height */
    piston(x, y, w, h, fill) { const t = y + h * (1 - fill); return this.pl([[x, y], [x, y + h], [x + w, y + h], [x + w, y]]).l(x + 2, t, x + w - 2, t, 1.6).l(x + 2, t - 8, x + w - 2, t - 8, 1).l(x + w / 2, t - 9, x + w / 2, y - h * .16); },
    drop(x, y, r) { return this.cv([[x, y - r * 1.7], [x - r * .72, y - r * .35], [x - r * .62, y + r * .5], [x, y + r * .86], [x + r * .62, y + r * .5], [x + r * .72, y - r * .35], [x, y - r * 1.7]]); },
    boat(x, y, l) { return this.cv([[x - l / 2, y - l * .1], [x - l * .38, y + l * .08], [x + l * .3, y + l * .08], [x + l / 2, y - l * .13]]).l(x - l / 2, y - l * .1, x + l / 2, y - l * .13); },
    plane(x, y, l, a) { return this.at(x, y, p => { p.cv([[-.5, -.02], [-.44, -.075], [.3, -.08], [.46, -.03], [.5, .01], [.42, .045], [-.3, .05], [-.5, -.02]].map(q => [q[0] * l, q[1] * l])); p.pl([[-.45, -.07], [-.53, -.21], [-.44, -.21], [-.33, -.078]].map(q => [q[0] * l, q[1] * l])); p.pl([[.08, .02], [-.12, .15], [-.05, .15], [.2, .02]].map(q => [q[0] * l, q[1] * l])); [.0, .1, .2].forEach(q => p.dot(q * l - l * .12, -.03 * l, 1.8)); }, a || 0); }
  });
  /* ---------- numbers ---------- for the board: f(12.5, 1), e(6.63e-34, 3) = 6.63 * 10^{-34}, and for the voice: say(-3.2, 1) = minus 3.2, sayE(6.63e-34) = 6.63 times 10 to the minus 34 */
  const comma = s => s.replace(/^(-?)(\d{4,})/, (m, a, b) => a + b.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  I.f = (x, d) => comma((+x.toFixed(d || 0) === 0 ? 0 : x).toFixed(d || 0));
  I.s = (x, n) => { const r = +x.toPrecision(n || 3), e = r ? Math.floor(Math.log10(Math.abs(r))) : 0; return I.f(r, Math.max(0, (n || 3) - 1 - e)); };
  I.e = (x, n) => { const p = x.toExponential((n || 3) - 1).split('e'); return p[0] + ' * 10^{' + (+p[1]) + '}'; };
  I.say = (x, d) => (x < 0 ? 'minus ' : '') + I.f(Math.abs(x), d);
  /* for the voice: a number without zeros at the end, 0.0800 becomes 0.08 */
  I.n = (x, n) => { const r = +x.toPrecision(n || 3); return (r < 0 ? 'minus ' : '') + comma(String(Math.abs(r))); };
  I.nE = (x, n) => { const p = x.toExponential((n || 3) - 1).split('e'), k = +p[1]; return I.n(+p[0], n) + ' times 10 to the ' + (k < 0 ? 'minus ' : '') + Math.abs(k); };
  /* ---------- what is said in an example ----------
     L.boardLines(m): everything in order, [text, kind]. The professor's voice files are made from this list and from L.boardExtras. */
  L.boardReveal = q => 'It is ' + (q.word || L.plain(L.num(q.ans) + ' ' + (q.unit || ''))) + '. ' + L.plain(q.say || '').replace(/^Right\.\s*/, '');
  L.boardReplies = q => q.options ? q.options.map(o => L.plain(o[1])) : [L.plain(q.say || 'Right.'), L.plain(q.hint), L.boardReveal(q)];
  L.boardLines = m => m.steps.flatMap(s => [[s.say || s.ask.q, s.ask && !s.say ? 'ask' : 'say'], ...(s.ask ? L.boardReplies(s.ask).map((t, i) => [t, s.ask.options ? (i === s.ask.a ? 'right' : 'wrong') : ['right', 'wrong', 'show'][i]]) : [])]);
  L.boardExtras = ['This is how I sound. A car of 1,500 kilograms drives at 20 meters per second.', 'Now the same problem with your numbers. This time I write, and you read along.', 'The size is right. Look at the sign again.', 'Very close. You may have rounded too early: keep at least three digits until the end.', 'Not yet. Try again.',
    ...[1, 2, 3, 4, 5, 6].map(n => 'The digits are right, but the power of ten is off by ' + n + '. Check how you changed the units.')];
  I.says = (x, n) => (x < 0 ? 'minus ' : '') + I.s(Math.abs(x), n);
  I.sayE = (x, n) => { const p = x.toExponential((n || 3) - 1).split('e'), k = +p[1]; return (+p[0] === 1 && n === 1 ? '' : p[0].replace('-', 'minus ') + ' times ') + '10 to the ' + (k < 0 ? 'minus ' : '') + Math.abs(k); };

  /* time for drawings that repeat: goes from 0 to 1 in a seconds, then rests for b seconds at the end */
  I.loop = (t, a, b) => Math.min(1, (t % (a + (b || 0))) / a);

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
