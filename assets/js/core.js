/* Physics Lessons: shared helpers. Constants, text, numbers, random numbers, saved work, checking of answers.
   Nothing in this file touches the page, so the questions can be tested without a browser. */
(function (root) {
  'use strict';
  const L = root.L = root.L || {};

  L.owner = 'WadiRunLab is owned and run by Prof.\u00a0Mahmoud\u00a0Hammouri.';
  /* the logo and the line at the end of every page. The logo leads to the front page with the lectures and the labs. up: the way from the page to the main folder. index.html and 404.html have it too. */
  L.ownerLine = up => '<a class="front-link" href="https://wadirunlab.github.io/" aria-label="Front page of WadiRunLab"><img src="' + up + 'assets/logo.svg" alt="" width="52" height="52"></a><span>' + L.owner + '</span>';
  /* Constants as the book rounds them. */
  L.k = { h: 6.63e-34, hev: 4.14e-15, c: 3.00e8, hc: 1240, e: 1.60e-19, me: 9.11e-31, mp: 1.67e-27, aB: 0.0529, E0: 13.6, R: 1.097e7, g: 9.80,
    ke: 8.99e9, G: 6.67e-11, gas: 8.31, kB: 1.38e-23, NA: 6.02e23, atm: 1.01e5, sigma: 5.67e-8, mu0: 4e-7 * Math.PI };

  /* ---------- text ----------
     Lesson text is written with *x* for a variable, ^{2} raised and _{1} lowered. A number stays on one line with its unit. */
  const UNIT = /(\d) (?=(?:[kMGTmc\u00b5npfh]?(?:m|g|s|N|J|W|V|A|C|T|Pa|Hz|eV|L|mol|\u03a9|F|H|Gy|Sv|Bq)|kWh|h|min|dB|K|D|u|\u00b0C|\u00b0F|mi|ft|lb|in\.|%|cal|kcal|atm|mmHg|rad|rpm|ly|turns?|\*c\*)(?![a-zA-Z\u2019]))/g;
  L.mk = s => String(s == null ? '' : s).replace(UNIT, '$1\u00a0').replace(/(\d) \u00d7 (?=10(?:\^|<sup>))/g, '$1\u00a0\u00d7\u00a0')
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\*([^*\n]+)\*/g, '<i class="v">$1</i>');
  L.plain = s => L.mk(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  L.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  L.frac = (a, b) => '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>';

  /* ---------- numbers ---------- */
  const minus = s => s.replace(/-/g, '\u2212');
  const commas = s => s.replace(/^(\D?)(\d{4,})/, (m, a, b) => a + b.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  L.fix = (x, dec) => x == null || !isFinite(x) ? '\u2013' : minus(commas((+x.toFixed(dec) === 0 ? 0 : x).toFixed(dec)));
  /* 6.63 x 10^-34, as page text */
  L.sci = (x, n) => { const p = x.toExponential((n || 3) - 1).split('e'); return minus(p[0]) + '\u00a0\u00d7\u00a010<sup>' + minus(String(+p[1])) + '</sup>'; };
  /* the same for a picture, where nothing can be raised: 6.63 x 10 with raised digits as characters of their own */
  L.up = n => String(n).replace(/[-\u2212]/g, '\u207b').replace(/\d/g, d => '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'[d]);
  L.sciPic = (x, n) => { const p = x.toExponential((n || 3) - 1).split('e'); return minus(p[0]) + '\u00a0\u00d7\u00a010' + L.up(+p[1]); };
  /* n significant figures: an ordinary number where that is readable, a power of ten where it is not */
  L.num = (x, n) => {
    n = n || 3;
    if (x == null || !isFinite(x)) return '\u2013';
    if (x === 0) return '0';
    const r = +x.toPrecision(n), e = Math.floor(Math.log10(Math.abs(r)));
    return e < -3 || e > 5 ? L.sci(x, n) : L.fix(r, Math.max(0, n - 1 - e));
  };
  /* What a student typed -> a number, or null. Takes 1.23, 1,23, 1,960, 1.2e-3, 1.2 x 10^-3, "0.52 eV". */
  L.read = s => {
    if (typeof s === 'number') return isFinite(s) ? s : null;
    if (s == null) return null;
    let t = String(s).trim().replace(/[\u2212\u2012\u2013\u2014]/g, '-').replace(/\s+/g, '');
    if (!t) return null;
    t = t.replace(/[x\u00d7*]10\^?\(?([-+]?\d+)\)?/i, 'e$1');
    if (/^[-+]?[1-9]\d{0,2}(,\d{3})+(\.\d+)?(?!\d)/.test(t)) t = t.replace(/,/g, '');
    else if ((t.match(/,/g) || []).length === 1 && !t.includes('.')) t = t.replace(',', '.');
    const m = /^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)(?:$|[a-z\u00b0%\u00b5].*$)/i.exec(t);
    if (!m) return null;
    const v = Number(m[1]);
    return isFinite(v) ? v : null;
  };

  /* ---------- random numbers: every student gets their own, and the same ones again after a reload ---------- */
  L.rng = seed => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  L.hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  /* r = L.dice(...): r.pick(list), r.step(low, high, step), r() */
  L.dice = key => {
    const r = L.rng(L.hash(key)); for (let i = 0; i < 5; i++) r();
    const d = () => r();
    d.pick = list => list[Math.floor(r() * list.length)];
    d.step = (lo, hi, st) => +(lo + st * Math.floor(r() * (Math.round((hi - lo) / st) + 1))).toPrecision(8);
    d.mix = list => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return d;
  };
  L.gauss = r => Math.sqrt(-2 * Math.log(Math.max(1e-12, r()))) * Math.cos(2 * Math.PI * r());

  /* ---------- the straight line through points [x, y] ---------- */
  L.line = pts => {
    const n = pts.length; if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; }
    const d = n * sxx - sx * sx; if (Math.abs(d) < 1e-9 * n * sxx) return null;
    const m = (n * sxy - sx * sy) / d;
    return { m, b: (sy - m * sx) / n };
  };

  /* ---------- light: what color a wavelength (in nm) looks like ---------- */
  L.rgb = nm => {
    if (nm < 380) return [150, 128, 255];
    if (nm > 750) return [190, 58, 58];
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    const f = nm < 420 ? .45 + .55 * (nm - 380) / 40 : nm > 690 ? .45 + .55 * (750 - nm) / 60 : 1;
    return [r, g, b].map(v => Math.round(255 * Math.pow(v * f, .8)));
  };
  L.css = (nm, a) => { const c = L.rgb(nm); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; };
  /* the same color, a little softer, for numbers and lines of the page itself */
  L.tint = (nm, a) => { const c = L.rgb(nm).map(v => Math.round(v + (255 - v) * .2)); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; };
  L.colorName = nm => nm < 380 ? 'ultraviolet' : nm < 450 ? 'violet' : nm < 485 ? 'blue' : nm < 500 ? 'blue-green' : nm < 565 ? 'green' : nm < 590 ? 'yellow' : nm < 625 ? 'orange' : nm <= 750 ? 'red' : 'infrared';

  /* ---------- saved work (stays in this browser) ---------- */
  const PRE = 'physicslessons.v1.';
  L.store = {
    ok: true,
    get(k) { try { return JSON.parse(root.localStorage.getItem(PRE + k)); } catch (e) { return null; } },
    set(k, v) { try { root.localStorage.setItem(PRE + k, JSON.stringify(v)); this.ok = true; } catch (e) { this.ok = false; } return this.ok; },
    remove(k) { try { root.localStorage.removeItem(PRE + k); } catch (e) { /* nothing saved */ } }
  };

  /* ---------- checking a number ----------
     q: { ans, tol, traps: [[value, message]], unit }. Gives { ok, say }. The traps are the results of common mistakes in this very
     problem, so the message can name the mistake. After them come mistakes that can happen in any problem. */
  L.near = (v, want, tol) => Math.abs(v - want) <= Math.abs(want) * tol + 1e-300;
  L.judge = (v, q) => {
    const tol = q.tol || .02;
    if (q.abs != null ? Math.abs(v - q.ans) <= q.abs : L.near(v, q.ans, tol)) return { ok: true };
    for (const [bad, say] of q.traps || []) if (bad != null && isFinite(bad) && L.near(v, bad, Math.min(tol, .012))) return { ok: false, say };
    if (L.near(v, -q.ans, tol)) return { ok: false, say: 'The size is right. Look at the sign again.' };
    if (v && q.ans && v * q.ans > 0) {
      const ratio = v / q.ans, p = Math.round(Math.log10(Math.abs(ratio)));
      if (p && Math.abs(ratio / Math.pow(10, p) - 1) < tol) return { ok: false, say: 'The digits are right, but the power of ten is off by ' + Math.abs(p) + '. Check how you changed the units.' };
      if (L.near(ratio, L.k.e, .02) && /eV/.test(q.unit || '')) return { ok: false, say: 'That is the energy in joules. The question asks for electron volts: divide by 1.60\u00a0\u00d7\u00a010<sup>\u221219</sup>.' };
      if (L.near(ratio, 1 / L.k.e, .02) && /J/.test(q.unit || '')) return { ok: false, say: 'That is the energy in electron volts. The question asks for joules: multiply by 1.60\u00a0\u00d7\u00a010<sup>\u221219</sup>.' };
      if (Math.abs(ratio - 1) < tol * 3 + .02) return { ok: false, say: 'Very close. You may have rounded too early: keep at least three digits until the end.' };
    }
    return { ok: false };
  };

  /* ---------- units and their stops ---------- */
  L.units = {};
  /* Every unit has its own experiments, so two units can use the same name. */
  L.unit = u => { u.stops = []; u.sims = L.sims = {}; L.units[u.id] = u; L.now = u; return u; };
  L.stop = s => {
    const seen = {};
    s.blocks.forEach(b => { seen[b.t] = (seen[b.t] || 0) + 1; b.key = b.t + seen[b.t]; });
    L.now.stops.push(s); return s;
  };
  /* One problem from each of these stops, in this order and with new numbers: make: L.mixed(['a', 'b', 'c']) */
  L.mixed = ids => { const u = L.now; return (r, k) => { const s = u.stops.find(q => q.id === ids[k % ids.length]); return r.pick(s.blocks.filter(b => b.t === 'practice')).make(r, r.step(0, 11, 1)); }; };

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
