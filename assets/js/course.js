/* Physics Lessons: the units of the course, in order, and the review at the end. soon: 1 = not ready yet, so nothing links to it. */
(function () {
  'use strict';
  const L = window.L;
  L.course = [
    { id: 'unit-1', n: 1, title: 'Physics, Units and Measurement', about: 'units, measurement, significant figures and estimates', ch: 'Chapter 1' },
    { id: 'unit-2', n: 2, title: 'Motion Along a Line', about: 'displacement, velocity, acceleration and falling', ch: 'Chapter 2' },
    { id: 'unit-3', n: 3, title: 'Newton\u2019s Laws', about: 'forces, mass, weight and friction', ch: 'Chapters 4 and 5' },
    { id: 'unit-4', n: 4, title: 'Work, Energy and Power', about: 'work, energy, power and where energy comes from', ch: 'Chapter 7' },
    { id: 'unit-5', n: 5, title: 'Fluids', about: 'density, pressure, floating and moving fluids', ch: 'Chapters 11 and 12' },
    { id: 'unit-6', n: 6, title: 'Temperature and Heat', about: 'temperature, heat, melting and boiling', ch: 'Chapters 13 and 14' },
    { id: 'unit-7', n: 7, title: 'Gases and Thermodynamics', about: 'gases, heat engines and entropy', ch: 'Chapters 13 and 15' },
    { id: 'unit-8', n: 8, title: 'Waves and Sound', about: 'vibrations, waves and sound', ch: 'Chapters 16 and 17' },
    { id: 'unit-9', n: 9, title: 'Light', about: 'shadows, mirrors, refraction, color and lenses', ch: 'Chapters 25 and 26' },
    { id: 'unit-10', n: 10, title: 'Electric Charge and Field', about: 'electric charge, Coulomb\u2019s law and electric fields', ch: 'Chapter 18' },
    { id: 'unit-11', n: 11, title: 'Electric Circuits', about: 'current, voltage, resistance and circuits', ch: 'Chapters 20 and 21' },
    { id: 'unit-12', n: 12, title: 'Magnetism', about: 'magnets, electromagnets, motors and generators', ch: 'Chapters 22 and 23' },
    { id: 'unit-13', n: 13, title: 'Modern Physics and the Hydrogen Atom', about: 'photons, matter waves and the hydrogen atom', ch: 'Chapters 29 and 30' },
    { id: 'review', title: 'Final Exam Review', about: 'all units, with a quick check, training and practice exams', ch: 'All chapters' }
  ];
  L.unitName = c => (c.n ? 'Unit ' + c.n + ': ' : '') + c.title;
})();
