/* Unit 8 at the whiteboard: six solved examples, from easy to hard. */
(function () {
  'use strict';
  const L = window.L, I = L.ink; if (!I || !L.boards) return; const f = I.f, s = I.s, loop = I.loop, V = 343;

  L.boards['unit-8'] = [
    /* ---------- easy ---------- */
    { id: 'lowest', stop: 'hear', level: 1, title: 'How long is a deep note?', v: { f: 27.5 },
      own: r => ({ f: r.pick([29.1, 30.9, 32.7, 36.7, 41.2, 49, 55, 65.4, 82.4, 98, 110]) }),
      make: q => {
        const w = V / q.f, F = f(q.f, 1), top = 4186, k = s(w, 3);
        return { ask: (q.f === 27.5 ? 'The lowest note on a piano' : 'A deep note on a piano') + ' has a frequency of ' + F + ' Hz. How long is one wave of this sound in air? (Speed of sound: 343 m/s)', ans: w, unit: 'm', hint: 'For every wave, speed = frequency \u00d7 wavelength. Solve it for the wavelength.', traps: [[V * q.f, 'You multiplied. The wavelength is the speed divided by the frequency.'], [q.f / V, 'That is upside down.']],
          sketch: { w: 400, h: 200, still: 1, keys: p => { p.r4(14, 150, 370, 40); for (let i = 1; i < 18; i++) p.l(14 + i * 20.5, 150, 14 + i * 20.5, 190, .7); p.w(3.4); [1, 3, 4, 6, 7, 8, 10, 11, 13, 14, 15, 17].forEach(i => p.l(14 + i * 20.5, 153, 14 + i * 20.5, 170)); p.w(1).c('r').shade(16, 172, 17, 16, 5).c('k'); },
            wave: (p, t) => { p.c('b').wave(16, 384, 100, 24, 184, -t * 2.6, 1.3).c('k'); }, len: p => { p.dim(62, 64, 246, 64, '').t('#l = ?', 282, 64, { a: 'center' }); }, bus: p => { p.c('o').r4(62, 6, 184, 38).l(62, 31, 246, 31, .7); [76, 98, 120, 142, 164, 186, 208].forEach(x => p.r4(x - 8, 12, 15, 13, .7)); p.r4(224, 12, 15, 30, .7).o(92, 46, 7).o(206, 46, 7).c('k'); } },
          steps: [
            { say: (q.f === 27.5 ? 'I press the key at the far left of a piano.' : 'I press a key on the left side of a piano.') + ' You hear a very deep note. The string swings ' + F + ' times a second. How long is the wave that travels to your ear?', draw: ['keys', 'wave', 'len'], given: ['f = ' + F + ' Hz', 'v = 343 m/s'] },
            { say: 'For every wave, the speed is the frequency times the wavelength.', w: 'v = f #l', c: 'b' },
            { ask: { q: 'I want the wavelength. What do I do?', a: 0, options: [['Divide the speed by the frequency', 'Right. In one second the sound travels 343 meters, and ' + F + ' waves share this distance.'], ['Divide the frequency by the speed', 'Think of one second. The sound travels 343 meters, and all the waves share this distance.'], ['Multiply the two', 'Think of one second. The sound travels 343 meters, and all the waves share this distance.']] } },
            { say: '343 divided by ' + F + '. This wave is ' + k + ' meters long.', box: '#l = [v | f] = [343 m/s | ' + F + ' Hz] = ' + k + ' m', face: 'open' },
            { say: (w > 11 ? 'That is as long as a bus.' : w > 6 ? 'That is longer than a big van.' : w > 4 ? 'That is as long as a car.' : 'That is longer than a tall person.') + ' And you hear it with an ear that is smaller than your hand.', draw: w > 11 ? 'bus' : [] },
            { say: 'Now the highest note, at the other end of the piano. 4,186 swings a second. Its wave is only 8 centimeters long. High notes have short waves.', note: '[343 m/s | 4,186 Hz] = 0.0819 m = 8.19 cm' }
          ] };
      } },

    { id: 'wifi', stop: 'wave', level: 1, title: 'The waves in your room', v: { f: 2.4 },
      own: r => ({ f: r.pick([5, 5.2, 5.5, 5.8, 6, 6.5, 7]) }),
      make: q => {
        const w = 3e8 / (q.f * 1e9), F = f(q.f, 2), cm = s(w * 100, 3);
        return { ask: 'A Wi-Fi router sends out waves with a frequency of ' + F + ' GHz. They travel at the speed of light, 3.00 \u00d7 10^{8} m/s. How long is one wave, in cm? (1 GHz = 10^{9} Hz)', ans: w * 100, unit: 'cm', hint: 'Wavelength is speed divided by frequency. Write the frequency with a power of ten.', traps: [[w, 'That is in meters. The question asks for centimeters.'], [1 / w * 100, 'That is upside down.']],
          sketch: { w: 400, h: 200, still: .9, router: p => { p.r4(24, 128, 88, 26).l(38, 128, 32, 74).l(98, 128, 104, 74).dot(40, 142, 2.2).dot(52, 142, 2.2).dot(64, 142, 2.2).l(8, 156, 392, 156, 1.3); }, phone: p => { p.man(322, 155, 98, { face: -1, arms: [16, 78] }).c('b').r4(280, 68, 13, 22).c('k'); },
            waves: (p, t) => { p.c('b'); for (let i = 0; i < 5; i++) { const r = 18 + ((t * 26 + i * 34) % 170); const a = Math.min(.62, 84 / r); if (68 + r < 278) p.arc(68, 96, r, -a, Math.min(a, 56 / r), .9); } p.c('k'); }, len: p => { p.c('r').dim(154, 178, 188, 178, '').t('#l', 171, 193, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'Your room is full of waves right now. You can\u2019t see them, but your phone can. ' + 'The router sends out ' + I.n(q.f) + ' billion of them every second. How long is each one?', draw: ['router', 'phone', 'waves', 'len'] },
            { say: 'Wi-Fi uses radio waves. They are the same kind of wave as light, only longer. So they travel at the speed of light. And giga means a billion, 10 to the 9.', given: ['f = ' + F + ' GHz = ' + F + ' * 10^9 Hz', 'v = 3.00 * 10^8 m/s'] },
            { say: 'It is the same equation as for water waves and for sound.', w: '#l = [v | f]', c: 'b' },
            { ask: { q: 'Let\u2019s do the powers of ten first. What is 10 to the 8, divided by 10 to the 9?', a: 1, options: [['10', 'The bigger number is at the bottom. So the result has to be smaller than one.'], ['One tenth', 'Right. 8 minus 9 is minus 1, and 10 to the minus 1 is one tenth.'], ['10 to the 17', 'That is for multiplying. When you divide, subtract the exponents.']] } },
            { say: '3 divided by ' + I.n(q.f) + ' is ' + I.n(3 / q.f) + ', and one tenth of that is ' + I.n(w) + ' meters.', w: '#l = [3.00 * 10^8 m/s | ' + F + ' * 10^9 Hz] = ' + s(w, 3) + ' m' },
            { say: 'That is ' + I.n(w * 100) + ' centimeters.', box: '#l = ' + cm + ' cm', face: 'open' },
            { say: (w > .1 ? 'That is a little shorter than your phone.' : 'That is about as long as your thumb.') + ' And ' + I.n(q.f) + ' billion of them pass you every second, without a sound.' }
          ] };
      } },

    /* ---------- medium ---------- */
    { id: 'wrecking', stop: 'swing', level: 2, title: 'The wrecking ball', v: { T: 8 },
      own: r => ({ T: r.pick([5, 6, 6.5, 7, 7.5, 9, 10]) }),
      make: q => {
        const g = 9.8, P = 4 * Math.PI * Math.PI, Z = g * q.T * q.T / P, T = s(q.T, 3);
        return { ask: 'A wrecking ball hangs from a crane on a long steel cable. It swings slowly back and forth once every ' + T + ' s. How long is the cable? (*g* = 9.80 m/s^{2})', ans: Z, unit: 'm', hint: 'Start with *T* = 2\u03c0\u221a(*L*/*g*). Square both sides, and solve for *L*.', traps: [[g * q.T / P, 'Don\u2019t forget to square the period.'], [g * q.T * q.T, 'Divide by 4\u03c0^{2}, which is 39.5.'], [Math.sqrt(Z), 'There is no square root in the last step. You get *L* itself.'], [g * q.T * q.T / (2 * Math.PI), 'When you square both sides, the 2\u03c0 gets squared, too.']],
          sketch: { w: 400, h: 235, still: .3, crane: p => { p.ground(8, 392, 216).r4(38, 180, 88, 22).o(54, 208, 8).o(110, 208, 8).l(62, 204, 102, 204).l(62, 216, 102, 216).r4(54, 150, 42, 30).l(82, 164, 232, 18, 1.5).l(94, 172, 238, 26, 1.5); for (let i = 0; i < 7; i++) p.l(98 + i * 20, 150 - i * 19.5, 112 + i * 20, 150 - i * 19.5, .6); },
            wall: p => { p.r4(330, 118, 46, 98); for (let i = 1; i < 6; i++) p.l(330, 118 + i * 16.3, 376, 118 + i * 16.3, .6); for (let i = 0; i < 6; i++) p.l(346 + (i % 2) * 14, 118 + i * 16.3, 346 + (i % 2) * 14, 134 + i * 16.3, .6); }, ball: (p, t) => { p.at(236, 20, z => { z.l(0, 0, 0, 128).l(0, 128, 0, 134, 2).c('r').o(0, 151, 17).c('k'); }, .34 * Math.cos(t * 2.1)); }, len: p => { p.c('g').t('L = ?', 296, 62, { a: 'center' }).c('k'); } },
          steps: [
            { say: 'A crane with a wrecking ball, a heavy steel ball that breaks down walls. The ball swings slowly, once back and forth in ' + I.n(q.T) + ' seconds. How long is the cable? You can find out from the sidewalk, with nothing but a watch.', draw: ['crane', 'wall', 'ball', 'len'], given: ['T = ' + T + ' s', 'g = 9.80 m/s^2'] },
            { say: 'A ball on a cable is a pendulum. As long as the swings are not too wide, its period depends only on the length, and on g.', w: 'T = 2 #p sqrt{[L | g]}', c: 'b' },
            { ask: { q: 'The length is stuck under a square root. How do I get it out?', a: 1, options: [['Take the square root of both sides', 'That would put one more square root on top of it. What undoes a square root?'], ['Square both sides', 'Right. The square undoes the square root.'], ['Divide by the square root', 'Then the length would still be in there. What undoes a square root?']] } },
            { say: 'But careful. Everything on the right side gets squared. The 2 gets squared, and the pi gets squared, too.', w: 'T^2 = 4 #p^2 [L | g]', c: 'b' },
            { say: 'Now I multiply by g and divide by 4 pi squared.', w: 'L = [g T^2 | 4 #p^2]', c: 'b' },
            { say: I.n(q.T) + ' squared is ' + I.n(q.T * q.T, 4) + '. And 4 pi squared is 39.5. That makes ' + s(Z, 3) + ' meters.', box: 'L = [(9.80 m/s^2)(' + T + ' s)^2 | 39.5] = ' + s(Z, 3) + ' m', face: 'open' },
            { ask: { q: 'They hang up a ball that is twice as heavy. How long does one swing take now?', a: 2, options: [['Twice as long', 'Look at the formula for the period. Is there a mass in it?'], ['Half as long', 'Look at the formula for the period. Is there a mass in it?'], ['Just as long', 'Right. There is no mass in the formula. You found that out yourself, in unit 1.']] } }
          ] };
      } },

    { id: 'concert', stop: 'loud', level: 2, title: 'How far from the speakers?', v: { a: 105, d: 4 },
      own: r => { const [a, d] = r.pick([[95, 5], [95, 8], [95, 10], [105, 3], [105, 5], [105, 6], [115, 2], [115, 3], [115, 4]]); return { a, d }; },
      make: q => {
        const D = q.a - 85, z = Math.pow(10, D / 10), k = Math.sqrt(z), x = k * q.d, d = s(q.d, 3), K = D === 10 ? '3.16' : D === 20 ? '10' : '31.6';
        return { ask: 'At an open-air concert, the sound level is ' + q.a + ' dB at a distance of ' + d + ' m from the loudspeakers. At what distance is it down to 85 dB? (In the open, the intensity falls with the square of the distance.)', ans: x, unit: 'm', tol: .03, hint: 'Every 10 dB less means a tenth of the intensity. And the distance grows with the square root of that factor.', traps: [[z * q.d, 'The intensity falls with the square of the distance. So take the square root of ' + f(z) + '.'], [q.d * q.a / 85, 'Decibels count factors of ten. Find out first how many times weaker the sound has to be.'], [k, 'That is how many times as far. Multiply it by ' + d + ' m.']].filter(y => Math.abs(y[0] - x) > .035 * x),
          sketch: { w: 400, h: 214, still: .8, stage: p => { p.ground(8, 392, 184).r4(20, 134, 70, 48).l(14, 40, 14, 134).l(96, 40, 96, 134).l(8, 40, 102, 34, 1.5).speaker(112, 152, 62).man(40, 133, 66, { arms: [-40, 74] }).c('o').l(48, 92, 66, 84).c('k').man(74, 133, 60, { arms: [-60, 60] }); },
            sound: (p, t) => { p.c('b'); for (let i = 0; i < 5; i++) { const r = 14 + ((t * 44 + i * 46) % 230); p.arc(126, 150, r, -Math.min(.6, 36 / r), Math.min(.5, 30 / r), .9); } p.c('k'); }, crowd: (p, t) => { [[196, 'r'], [350, 'g']].forEach(([x, c], i) => p.c(c).man(x, 183, 58, { face: -1, arms: i ? [-24, 24] : [-24 - 110 * Math.abs(Math.sin(t * 3)), 24 + 110 * Math.abs(Math.sin(t * 3))] })); p.c('k'); },
            marks: p => { p.c('r').t(q.a + ' dB', 196, 98, { a: 'center' }).c('g').t('85 dB', 350, 98, { a: 'center' }).c('k').t(d + ' m', 196, 206, { a: 'center', s: 17 }).t('? m', 350, 206, { a: 'center', s: 17 }).c('s').t('"not to scale"', 62, 206, { a: 'center', s: 15 }).c('k'); } },
          steps: [
            { say: 'A concert in the open air. ' + s(q.d, 1).replace('.0', '') + ' meters from the loudspeakers, the sound level is ' + q.a + ' decibels. You want only 85 decibels. That is a little louder than heavy traffic. How far back do you have to go?', draw: ['stage', 'sound', 'crowd', 'marks'] },
            { say: 'From ' + q.a + ' down to 85. That is ' + D + ' decibels less.', w: q.a + ' dB - 85 dB = ' + D + ' dB' },
            { ask: { q: 'What does ' + D + ' decibels less mean for the intensity?', a: 0, options: [['It is ' + f(z) + ' times weaker', 'Right. Every 10 decibels is one factor of ten.'], D === 10 ? ['It is half as strong', 'That would be only 3 decibels less. Every 10 decibels is one factor of ten.'] : ['It is ' + D + ' times weaker', 'Decibels count factors of ten, one for every 10 decibels.'], ['It is a little weaker', 'Much weaker. Decibels count factors of ten, one for every 10 decibels.']] } },
            { say: 'I call the loud place number 1, and the quieter place number 2. At place 2, the sound must be ' + f(z) + ' times weaker.', w: '[I_1 | I_2] = 10^{' + D + '/10} = ' + f(z) },
            { say: 'In the open, sound spreads over a larger and larger area. At twice the distance only a fourth is left, at three times the distance a ninth. The sound falls with the square of the distance. So to find the distance, I take the square root of ' + f(z) + '.', w: '[d_2 | d_1] = sqrt{[I_1 | I_2]} = sqrt{' + f(z) + '} = ' + K, c: 'k' },
            { say: 'You have to go ' + (D === 20 ? '10' : K) + ' times as far away. ' + I.n(x) + ' meters.', box: 'd_2 = ' + K + ' * ' + d + ' m = ' + s(x, 3) + ' m', face: 'open' },
            { say: 'Only ' + (D === 10 ? 'a tenth' : D === 20 ? 'a hundredth' : 'a thousandth') + ' of the sound arrives there. But to your ears, it does not seem ' + f(z) + ' times softer. To most people, 10 decibels less sounds about half as loud. So ' + D + ' decibels less sounds about ' + (D === 10 ? 'half' : D === 20 ? 'a quarter' : 'an eighth') + ' as loud.', note: '"10 dB less: about half as loud"' }
          ] };
      } },

    /* ---------- hard ---------- */
    { id: 'racer', stop: 'doppler', level: 3, title: 'Catch a speeder by ear', v: { s: 500, f: 540 },
      own: r => { const a = r.pick([400, 450, 500, 600]); return { s: a, f: Math.round(a * r.pick([1.05, 1.06, 1.07, 1.075, 1.09, 1.1, 1.11])) }; },
      make: q => {
        const u = V * q.s / q.f, v = V - u, mph = v * 2.237, over = mph > 40;
        return { ask: 'A car comes toward you and sounds its horn. The horn plays ' + q.s + ' Hz, but you hear ' + q.f + ' Hz. How fast is the car? (Speed of sound: 343.0 m/s)', ans: v, unit: 'm/s', tol: .03, hint: 'Start with *f* = *f*_{s} \u00d7 *v*/(*v* \u2212 *v*_{s}). Solve it for *v* \u2212 *v*_{s} first.', traps: [[u, 'That is *v* \u2212 *v*_{s}. Subtract it from the speed of sound.'], [V * (q.f / q.s - 1), 'That would be right if you moved and the car stood still. Here the source moves.'], [V * q.f / q.s - V, 'The fraction is upside down.']].filter((y, i, a) => i < 2),
          sketch: { w: 400, h: 190, still: 1.2, road: p => { p.ground(8, 392, 158).man(366, 158, 86, { face: -1, arms: [-20, 128] }); },
            car: (p, t) => { const X = 78 + 64 * loop(t, 4, .6), k = .33; p.car(X, 157, 104, { turn: t * 6 }); p.c('b'); const T = t % 4.6; for (let i = 0; i < 9; i++) { const born = i * .52, age = T - born; if (age < 0) continue; const r = age * 62, x0 = 78 + 64 * Math.min(1, born / 4) + 46; if (r > 6 && r < 230) { if (x0 + r < 348 && x0 + r > X + 58) p.arc(x0, 122, r, -Math.min(.42, 60 / r), Math.min(.42, 33 / r), .9); if (x0 - r > 12 && x0 - r < X - 57) p.arc(x0, 122, r, Math.PI - Math.min(.3, 33 / r), Math.PI + .3, .9); } } p.c('k'); },
            names: p => { p.t('f_s = ' + q.s + ' Hz', 92, 60, { a: 'center' }).c('r').t('f = ' + q.f + ' Hz', 330, 36, { a: 'center' }).c('k').t('"long waves"', 50, 178, { a: 'center', s: 16 }).t('"short waves"', 268, 178, { a: 'center', s: 16 }); } },
          steps: [
            { say: 'A car comes down your street, and the driver blows the horn. You have a good ear. You know that this horn plays ' + q.s + ' hertz. But you hear ' + q.f + '. Is the car too fast?', draw: ['road', 'car', 'names'] },
            { ask: { q: 'Why do you hear a higher note than the horn really plays?', a: 2, options: [['The car is getting louder', 'Loud and high are two different things. What happens to the waves in front of the car?'], ['The sound travels faster', 'The speed of sound depends on the air, and not on the car. What happens to the waves in front of it?'], ['The car chases its own waves', 'Right. So the waves in front of it are squeezed, and more of them reach your ear every second.']] } },
            { say: 'This is the Doppler effect. f s is the note of the horn, and v s is the speed of the car. The s means source. The car comes toward you, so there is a minus sign at the bottom.', w: 'f = f_s [v | v - v_s]', c: 'b' },
            { say: 'I want the speed of the car. So first I multiply both sides by the bottom, and then I divide by f.', w: 'v - v_s = [f_s v | f]', c: 'b' },
            { say: 'All of that is known. ' + q.s + ' times 343, over ' + q.f + '. That makes ' + s(u, 4) + ' meters per second.', w: 'v - v_s = [(' + q.s + ' Hz)(343.0 m/s) | ' + q.f + ' Hz] = ' + f(u, 1) + ' m/s' },
            { ask: { q: 'So is that the speed of the car?', a: 1, options: [['Yes', 'Then it would be almost as fast as sound. Look at the left side of the equation.'], ['No, it is the speed of sound minus the speed of the car', 'Right. So there is one more step.'], ['No, it is the speed of sound', 'The speed of sound is 343. Look at the left side of the equation.']] } },
            { say: '343 minus ' + s(u, 4) + '. The car is moving at ' + I.n(v) + ' meters per second.', box: 'v_s = 343.0 m/s - ' + f(u, 1) + ' m/s = ' + f(v, 1) + ' m/s', face: 'open' },
            { say: 'That is ' + Math.round(mph) + ' miles per hour. ' + 'On a street with a limit of 30, that is ' + (over ? 'far' : 'a bit') + ' too fast. And you found that out with your ears.', note: f(v, 1) + ' m/s ~= ' + Math.round(mph) + ' mi/h' }
          ] };
      } },

    { id: 'quiet', stop: 'ripple', level: 3, title: 'The quiet spot', v: { a: 3, d: .5 },
      own: r => ({ a: r.pick([2, 2.4, 3, 3.6, 4]), d: r.pick([.2, .25, .3, .35, .4, .6, .7]) }),
      make: q => {
        const b = q.a + q.d, w = 2 * q.d, F = V / w, A = f(q.a, 2), B = f(b, 2), d = f(q.d, 2), W = f(w, 2);
        return { ask: 'Two loudspeakers play the same steady note, exactly in step. You stand ' + A + ' m from one and ' + B + ' m from the other, and you hear almost nothing. What is the lowest frequency for which this can happen? (Speed of sound: 343 m/s)', ans: F, unit: 'Hz', hint: 'It is quiet where a crest meets a trough. So one sound has to travel half a wavelength farther than the other.', traps: [[V / q.d, 'The difference of the distances is only half a wavelength. The whole wave is twice as long.'], [V / q.a, 'The distance itself does not matter. What counts is how much longer the second path is.'], [V * w, 'You multiplied. The frequency is the speed divided by the wavelength.']].filter((z, i, l) => i < 2 || (Math.abs(z[0] - F) > .05 * F && l.every((y, j) => j === i || Math.abs(y[0] - z[0]) > .02 * z[0]))),
          sketch: { w: 400, h: 215, still: .5, boxes: p => { p.speaker(34, 44, 58).speaker(34, 172, 58).man(372, 176, 137, { face: -1 }).c('s').dash(56, 48, 346, 49).dash(56, 170, 346, 51).c('k'); }, dist: p => { p.t(A + ' m', 196, 26, { a: 'center' }).t(B + ' m', 150, 178, { a: 'center' }); },
            waves: (p, t) => { const run = (x1, y1, x2, y2, c, ph) => { const n = Math.hypot(x2 - x1, y2 - y1); p.at(x1, y1, z => z.c(c).wave(0, n, 0, 9, 46, ph - t * 5, 1), Math.atan2(y2 - y1, x2 - x1)); }; run(60, 48, 346, 49, 'b', 0); run(60, 168, 346, 51, 'r', 0); p.c('k'); },
            sum: p => { p.t('{b:"crest"} "+" {r:"trough"} "= 0"', 296, 200, { a: 'center', s: 19 }); } },
          steps: [
            { say: 'Two loudspeakers play the same note. You walk through the room, and suddenly it is almost quiet. One step farther, and it is loud again. What is going on here?', draw: ['boxes', 'waves', 'dist'] },
            { ask: { q: 'Both loudspeakers work. How can two sounds together make silence?', a: 0, options: [['Crests of one meet troughs of the other', 'Right. A crest and a trough add up to zero. That is destructive interference.'], ['The two sounds bump into each other and stop', 'Waves run right through each other. But where they meet, their heights add up.'], ['The ear can\u2019t hear two sounds at once', 'It can. But what if the air doesn\u2019t shake at all? Think of the heights of the waves.']] } },
            { say: 'They start together, in step. But the second sound has a longer path to your ear. How much longer? I call the difference delta d.', draw: 'sum', w: '#Dd = ' + B + ' m - ' + A + ' m = ' + d + ' m' },
            { say: 'For a crest to meet a trough, one sound has to be half a wave behind. One and a half waves would work, too. But then the waves are shorter, and the note is higher. We want the lowest note. So this difference is half a wavelength.', w: '#Dd = #h #l', c: 'b' },
            { ask: { q: 'Then how long is the whole wave, in meters?', ans: w, unit: 'm', hint: 'The difference is half a wave. A whole wave is twice as long.', word: I.n(w) + (w === 1 ? ' meter' : ' meters'), say: 'Right. Twice ' + I.n(q.d) + '.' } },
            { say: 'And from the wavelength I get the frequency, with the speed of sound.', w: 'f = [v | #l]', c: 'b' },
            { say: '343 divided by ' + I.n(w) + '. The frequency is ' + I.n(F) + ' hertz.', box: 'f = [343 m/s | ' + W + ' m] = ' + s(F, 3) + ' Hz', face: 'open' },
            { say: 'The sound is not lost. At other places, crests meet crests, and there it is even louder. Headphones that cancel noise use the same trick, right in front of your ear.', note: '"quiet here, louder there"' }
          ] };
      } }
  ];
})();
