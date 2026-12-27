/* Physics Lessons: the sections of OpenStax College Physics 2e that the lessons link to. The address of a section follows from its number and title. */
(function (root) {
  'use strict';
  const L = root.L = root.L || {}, T = {
    /* chapter 1 */
    '1.1': 'Physics: An Introduction',
    '1.2': 'Physical Quantities and Units',
    '1.3': 'Accuracy, Precision, and Significant Figures',
    '1.4': 'Approximation',
    /* chapter 2 */
    '2.1': 'Displacement',
    '2.2': 'Vectors, Scalars, and Coordinate Systems',
    '2.3': 'Time, Velocity, and Speed',
    '2.4': 'Acceleration',
    '2.5': 'Motion Equations for Constant Acceleration in One Dimension',
    '2.6': 'Problem-Solving Basics for One-Dimensional Kinematics',
    '2.7': 'Falling Objects',
    '2.8': 'Graphical Analysis of One-Dimensional Motion',
    /* chapter 4 */
    '4.1': 'Development of Force Concept',
    '4.2': 'Newton\u2019s First Law of Motion: Inertia',
    '4.3': 'Newton\u2019s Second Law of Motion: Concept of a System',
    '4.4': 'Newton\u2019s Third Law of Motion: Symmetry in Forces',
    '4.5': 'Normal, Tension, and Other Examples of Forces',
    '4.6': 'Problem-Solving Strategies',
    '4.7': 'Further Applications of Newton\u2019s Laws of Motion',
    /* chapter 5 */
    '5.1': 'Friction',
    '5.2': 'Drag Forces',
    '5.3': 'Elasticity: Stress and Strain',
    /* chapter 7 */
    '7.1': 'Work: The Scientific Definition',
    '7.2': 'Kinetic Energy and the Work-Energy Theorem',
    '7.3': 'Gravitational Potential Energy',
    '7.4': 'Conservative Forces and Potential Energy',
    '7.5': 'Nonconservative Forces',
    '7.6': 'Conservation of Energy',
    '7.7': 'Power',
    '7.8': 'Work, Energy, and Power in Humans',
    '7.9': 'World Energy Use',
    /* chapter 11 */
    '11.1': 'What Is a Fluid?',
    '11.2': 'Density',
    '11.3': 'Pressure',
    '11.4': 'Variation of Pressure with Depth in a Fluid',
    '11.5': 'Pascal\u2019s Principle',
    '11.6': 'Gauge Pressure, Absolute Pressure, and Pressure Measurement',
    '11.7': 'Archimedes\u2019 Principle',
    /* chapter 12 */
    '12.1': 'Flow Rate and Its Relation to Velocity',
    '12.2': 'Bernoulli\u2019s Equation',
    '12.3': 'The Most General Applications of Bernoulli\u2019s Equation',
    /* chapter 13 */
    '13.1': 'Temperature',
    '13.2': 'Thermal Expansion of Solids and Liquids',
    '13.3': 'The Ideal Gas Law',
    '13.4': 'Kinetic Theory: Atomic and Molecular Explanation of Pressure and Temperature',
    '13.5': 'Phase Changes',
    /* chapter 14 */
    '14.1': 'Heat',
    '14.2': 'Temperature Change and Heat Capacity',
    '14.3': 'Phase Change and Latent Heat',
    '14.4': 'Heat Transfer Methods',
    '14.5': 'Conduction',
    '14.6': 'Convection',
    '14.7': 'Radiation',
    /* chapter 15 */
    '15.1': 'The First Law of Thermodynamics',
    '15.2': 'The First Law of Thermodynamics and Some Simple Processes',
    '15.3': 'Introduction to the Second Law of Thermodynamics: Heat Engines and Their Efficiency',
    '15.4': 'Carnot\u2019s Perfect Heat Engine: The Second Law of Thermodynamics Restated',
    '15.5': 'Applications of Thermodynamics: Heat Pumps and Refrigerators',
    '15.6': 'Entropy and the Second Law of Thermodynamics: Disorder and the Unavailability of Energy',
    '15.7': 'Statistical Interpretation of Entropy and the Second Law of Thermodynamics: The Underlying Explanation',
    /* chapter 16 */
    '16.1': 'Hooke\u2019s Law: Stress and Strain Revisited',
    '16.2': 'Period and Frequency in Oscillations',
    '16.3': 'Simple Harmonic Motion: A Special Periodic Motion',
    '16.4': 'The Simple Pendulum',
    '16.5': 'Energy and the Simple Harmonic Oscillator',
    '16.9': 'Waves',
    '16.10': 'Superposition and Interference',
    '16.11': 'Energy in Waves: Intensity',
    /* chapter 17 */
    '17.1': 'Sound',
    '17.2': 'Speed of Sound, Frequency, and Wavelength',
    '17.3': 'Sound Intensity and Sound Level',
    '17.4': 'Doppler Effect and Sonic Booms',
    '17.5': 'Sound Interference and Resonance: Standing Waves in Air Columns',
    /* chapter 18 */
    '18.1': 'Static Electricity and Charge: Conservation of Charge',
    '18.2': 'Conductors and Insulators',
    '18.3': 'Coulomb\u2019s Law',
    '18.4': 'Electric Field: Concept of a Field Revisited',
    '18.5': 'Electric Field Lines: Multiple Charges',
    '18.7': 'Conductors and Electric Fields in Static Equilibrium',
    '18.8': 'Applications of Electrostatics',
    /* chapter 20 */
    '20.1': 'Current',
    '20.2': 'Ohm\u2019s Law: Resistance and Simple Circuits',
    '20.3': 'Resistance and Resistivity',
    '20.4': 'Electric Power and Energy',
    '20.6': 'Electric Hazards and the Human Body',
    /* chapter 21 */
    '21.1': 'Resistors in Series and Parallel',
    '21.2': 'Electromotive Force: Terminal Voltage',
    /* chapter 22 */
    '22.1': 'Magnets',
    '22.2': 'Ferromagnets and Electromagnets',
    '22.3': 'Magnetic Fields and Magnetic Field Lines',
    '22.4': 'Magnetic Field Strength: Force on a Moving Charge in a Magnetic Field',
    '22.5': 'Force on a Moving Charge in a Magnetic Field: Examples and Applications',
    '22.7': 'Magnetic Force on a Current-Carrying Conductor',
    '22.8': 'Torque on a Current Loop: Motors and Meters',
    '22.9': 'Magnetic Fields Produced by Currents: Ampere\u2019s Law',
    '22.11': 'More Applications of Magnetism',
    /* chapter 23 */
    '23.1': 'Induced Emf and Magnetic Flux',
    '23.2': 'Faraday\u2019s Law of Induction: Lenz\u2019s Law',
    '23.5': 'Electric Generators',
    '23.7': 'Transformers',
    /* chapter 25 */
    '25.1': 'The Ray Aspect of Light',
    '25.2': 'The Law of Reflection',
    '25.3': 'The Law of Refraction',
    '25.4': 'Total Internal Reflection',
    '25.5': 'Dispersion: The Rainbow and Prisms',
    '25.6': 'Image Formation by Lenses',
    '25.7': 'Image Formation by Mirrors',
    /* chapter 26 */
    '26.3': 'Color and Color Vision',
    /* chapter 29 */
    '29.1': 'Quantization of Energy',
    '29.2': 'The Photoelectric Effect',
    '29.3': 'Photon Energies and the Electromagnetic Spectrum',
    '29.4': 'Photon Momentum',
    '29.5': 'The Particle-Wave Duality',
    '29.6': 'The Wave Nature of Matter',
    '29.7': 'Probability: The Heisenberg Uncertainty Principle',
    /* chapter 30 */
    '30.1': 'Discovery of the Atom',
    '30.2': 'Discovery of the Parts of the Atom: Electrons and Nuclei',
    '30.3': 'Bohr\u2019s Theory of the Hydrogen Atom',
    '30.4': 'X Rays: Atomic Origins and Applications',
    '30.5': 'Applications of Atomic Excitations and De-Excitations',
    '30.6': 'The Wave Nature of Matter Causes Quantization'
  };
  const address = (n, t) => n.replace('.', '-') + '-' + t.toLowerCase().replace(/[\u2019?:,.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  /* L.book['29.1'] = [title, address] */
  L.book = {}; Object.keys(T).forEach(n => { L.book[n] = [T[n], address(n, T[n])]; });
})(typeof window !== 'undefined' ? window : globalThis);
