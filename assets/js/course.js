/* Physics Lessons: the units of the course, in order, a lesson for every other chapter of the book, and the review.
   n: number of the unit, c: the chapter of the book that it is mainly about, stops: how many stops it has (7 when nothing is said). soon: 1 = not ready yet, so nothing links to it. */
(function () {
  'use strict';
  const L = window.L;
  L.course = [
    { id: 'unit-1', n: 1, c: 1, stops: 7, title: 'Physics, Units and Measurement', about: 'units, measurement, significant figures and estimates', ch: 'Chapter 1' },
    { id: 'unit-2', n: 2, c: 2, stops: 7, title: 'Motion Along a Line', about: 'displacement, velocity, acceleration and falling', ch: 'Chapter 2' },
    { id: 'unit-3', n: 3, c: 4, stops: 7, title: 'Newton\u2019s Laws', about: 'forces, mass, weight and friction', ch: 'Chapters 4 and 5' },
    { id: 'unit-4', n: 4, c: 7, stops: 7, title: 'Work, Energy and Power', about: 'work, energy, power and where energy comes from', ch: 'Chapter 7' },
    { id: 'unit-5', n: 5, c: 11, stops: 7, title: 'Fluids', about: 'density, pressure, floating and moving fluids', ch: 'Chapters 11 and 12' },
    { id: 'unit-6', n: 6, c: 14, stops: 7, title: 'Temperature and Heat', about: 'temperature, heat, melting and boiling', ch: 'Chapters 13 and 14' },
    { id: 'unit-7', n: 7, c: 15, stops: 7, title: 'Gases and Thermodynamics', about: 'gases, heat engines and entropy', ch: 'Chapters 13 and 15' },
    { id: 'unit-8', n: 8, c: 16, stops: 7, title: 'Waves and Sound', about: 'vibrations, waves and sound', ch: 'Chapters 16 and 17' },
    { id: 'unit-9', n: 9, c: 25, stops: 7, title: 'Light', about: 'shadows, mirrors, refraction, color and lenses', ch: 'Chapters 25 and 26' },
    { id: 'unit-10', n: 10, c: 18, stops: 7, title: 'Electric Charge and Field', about: 'electric charge, Coulomb\u2019s law and electric fields', ch: 'Chapter 18' },
    { id: 'unit-11', n: 11, c: 20, stops: 7, title: 'Electric Circuits', about: 'current, voltage, resistance and circuits', ch: 'Chapters 20 and 21' },
    { id: 'unit-12', n: 12, c: 22, stops: 7, title: 'Magnetism', about: 'magnets, electromagnets, motors and generators', ch: 'Chapters 22 and 23' },
    { id: 'unit-13', n: 13, c: 29, stops: 10, title: 'Modern Physics and the Hydrogen Atom', about: 'photons, matter waves and the hydrogen atom', ch: 'Chapters 29 and 30' },
    /* the other chapters of the book. They are not part of the thirteen units of the course, so they are named after their chapter. */
    { id: 'chapter-3', c: 3, title: 'Motion in Two Dimensions', about: 'arrows, throws and moving places', ch: 'Chapter 3' },
    { id: 'chapter-5', c: 5, title: 'Friction, Drag and Elasticity', about: 'grip, air resistance, and how far things stretch', ch: 'Chapter 5' },
    { id: 'chapter-6', c: 6, title: 'Circular Motion and Gravity', about: 'turning, gravity and orbits', ch: 'Chapter 6' },
    { id: 'chapter-8', c: 8, title: 'Momentum and Collisions', about: 'momentum, crashes and rockets', ch: 'Chapter 8' },
    { id: 'chapter-9', c: 9, title: 'Balance and Torque', about: 'torque, stability, simple machines and muscles', ch: 'Chapter 9' },
    { id: 'chapter-10', c: 10, title: 'Rotation and Angular Momentum', about: 'spinning up, rolling, and why skaters turn faster', ch: 'Chapter 10' },
    { id: 'chapter-12', c: 12, title: 'Fluids in the Body and in Machines', about: 'surface tension, blood flow, viscosity and diffusion', ch: 'Chapters 11 and 12' },
    { id: 'chapter-13', c: 13, title: 'Phase Changes, Humidity and Weather', about: 'boiling, humidity, sweating, warm air and radiation', ch: 'Chapters 13 and 14' },
    { id: 'chapter-17', c: 17, title: 'Resonance and Hearing', about: 'springs, resonance, musical instruments and ultrasound', ch: 'Chapters 16 and 17' },
    { id: 'chapter-19', c: 19, title: 'Voltage and Capacitors', about: 'electric potential, voltage maps and stored charge', ch: 'Chapter 19' },
    { id: 'chapter-21', c: 21, title: 'Circuits and Measuring Tools', about: 'real batteries, Kirchhoff\u2019s rules, meters and timing circuits', ch: 'Chapters 20 and 21' },
    { id: 'chapter-23', c: 23, title: 'Induction and AC Circuits', about: 'eddy currents, safety devices, coils and radio tuning', ch: 'Chapters 22 and 23' },
    { id: 'chapter-24', c: 24, title: 'Electromagnetic Waves', about: 'radio, microwaves, light and X-rays', ch: 'Chapter 24' },
    { id: 'chapter-26', c: 26, title: 'Eyes, Microscopes and Telescopes', about: 'seeing, glasses and optical instruments', ch: 'Chapter 26' },
    { id: 'chapter-27', c: 27, title: 'Light as a Wave', about: 'interference, diffraction, soap films and polarization', ch: 'Chapter 27' },
    { id: 'chapter-28', c: 28, title: 'Special Relativity', about: 'time, length and energy near the speed of light', ch: 'Chapter 28' },
    { id: 'chapter-30', c: 30, title: 'Inside the Atom', about: 'quantum numbers, the periodic table and X-ray fingerprints', ch: 'Chapters 29 and 30' },
    { id: 'chapter-31', c: 31, title: 'Radioactivity and the Nucleus', about: 'radiation, half-life and nuclear energy', ch: 'Chapter 31' },
    { id: 'chapter-32', c: 32, title: 'Nuclear Physics in Medicine and Energy', about: 'scans, radiation dose, fission and fusion', ch: 'Chapter 32' },
    { id: 'review', title: 'Review', about: 'all units, with a quick check, training and practice tests', ch: 'All chapters' }
  ];
  L.unitName = c => (c.n ? 'Unit ' + c.n + ': ' : c.c ? 'Chapter ' + c.c + ': ' : '') + c.title;
})();
