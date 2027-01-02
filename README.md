# Physics Lessons

Interactive physics lessons for every chapter of OpenStax College Physics 2e, and a review: https://wadirunlab.github.io/physics-lessons/

Students make a guess, run the experiment in the browser, solve problems with their own numbers, look something up in the book, and explain the idea in their own words. At the end of a lesson they save a report as a PDF.

In every lesson there is also a whiteboard: Prof. Hammouri solves six problems, from easy to hard. Everything is written and drawn by hand and explained out loud, with a question now and then. After that, students solve the same problem with their own numbers.

There is also a game, Catch the professor: four more problems on the whiteboard, and in each one the cartoon makes one mistake on purpose. Students tap the line where it happens and help to fix it. Each round ends with a check that finds the same kind of mistake in their own work. For extra credit, students explain each mistake in their own words, compare with a good answer, and save a report.

In Race the professor, students are an Arabian oryx and run against the professor through Wadi Rum. Six quick questions, three answers each, no clock. A right answer brings them a meter forward, a wrong one a meter back, and every wrong answer says which mistake is behind it. Each race has new questions.

In Raise your hand, students ask one of three questions that students really have in this chapter. Prof. Hammouri answers out loud while the drawing appears on the whiteboard. If that did not help, there is a second explanation that takes another way. Then a small question shows whether it clicked.

Every chapter ends with twelve questions, from easy to challenging: concepts, numbers and answers in words, most of them with a drawing. Each student has different numbers. A number counts as right when it is within 5% of the exact answer. Every set is worth 30 points, and the points go into a report of its own.

The lessons go with [OpenStax College Physics 2e](https://openstax.org/details/books/college-physics-2e), which is free online. They link to its sections. The text, the experiments and the problems are original.

## Lessons

| Chapter | Lesson | Unit of the course | Sections in the book |
|---|---|---|---|
| 1 | [Physics, Units and Measurement](unit-1/) | Unit 1 | 1.1 to 1.4 |
| 2 | [Motion Along a Line](unit-2/) | Unit 2 | 2.1 to 2.8 |
| 3 | [Motion in Two Dimensions](chapter-3/) |  | 3.1 to 3.5 |
| 4 | [Newton's Laws](unit-3/) | Unit 3 | 4.1 to 4.7, 5.1 |
| 5 | [Friction, Drag and Elasticity](chapter-5/) |  | 5.1 to 5.3 |
| 6 | [Circular Motion and Gravity](chapter-6/) |  | 4.8, 6.1 to 6.6 |
| 7 | [Work, Energy and Power](unit-4/) | Unit 4 | 7.1 to 7.9 |
| 8 | [Momentum and Collisions](chapter-8/) |  | 8.1 to 8.7 |
| 9 | [Balance and Torque](chapter-9/) |  | 9.1 to 9.6 |
| 10 | [Rotation and Angular Momentum](chapter-10/) |  | 10.1 to 10.7 |
| 11 | [Fluids](unit-5/) | Unit 5 | 11.1 to 11.7, 12.1 to 12.3 |
| 12 | [Fluids in the Body and in Machines](chapter-12/) |  | 11.8, 11.9, 12.4 to 12.7 |
| 13 | [Phase Changes, Humidity and Weather](chapter-13/) |  | 13.5, 13.6, 14.3, 14.6, 14.7 |
| 14 | [Temperature and Heat](unit-6/) | Unit 6 | 13.1, 13.2, 14.1 to 14.5 |
| 15 | [Gases and Thermodynamics](unit-7/) | Unit 7 | 13.3, 13.4, 15.1 to 15.7 |
| 16 | [Waves and Sound](unit-8/) | Unit 8 | 16.2 to 16.5, 16.9 to 16.11, 17.1 to 17.4 |
| 17 | [Resonance and Hearing](chapter-17/) |  | 16.1, 16.3, 16.6 to 16.8, 16.10, 17.5 to 17.7 |
| 18 | [Electric Charge and Field](unit-10/) | Unit 10 | 18.1 to 18.5, 18.7, 18.8 |
| 19 | [Voltage and Capacitors](chapter-19/) |  | 18.6, 19.1 to 19.7 |
| 20 | [Electric Circuits](unit-11/) | Unit 11 | 20.1 to 20.4, 20.6, 21.1 |
| 21 | [Circuits and Measuring Tools](chapter-21/) |  | 20.7, 21.2 to 21.6 |
| 22 | [Magnetism](unit-12/) | Unit 12 | 22.1 to 22.5, 22.7 to 22.9, 22.11, 23.1, 23.2, 23.5, 23.7 |
| 23 | [Induction and AC Circuits](chapter-23/) |  | 20.5, 22.6, 22.10, 23.3, 23.4, 23.6, 23.8 to 23.12 |
| 24 | [Electromagnetic Waves](chapter-24/) |  | 24.1 to 24.4 |
| 25 | [Light](unit-9/) | Unit 9 | 25.1 to 25.7, 26.3 |
| 26 | [Eyes, Microscopes and Telescopes](chapter-26/) |  | 26.1 to 26.6 |
| 27 | [Light as a Wave](chapter-27/) |  | 27.1 to 27.9 |
| 28 | [Special Relativity](chapter-28/) |  | 28.1 to 28.6 |
| 29 | [Modern Physics and the Hydrogen Atom](unit-13/) | Unit 13 | 29.1 to 29.7, 30.1 to 30.6 |
| 30 | [Inside the Atom](chapter-30/) |  | 29.8, 30.4 to 30.9 |
| 31 | [Radioactivity and the Nucleus](chapter-31/) |  | 4.8, 31.1 to 31.7 |
| 32 | [Nuclear Physics in Medicine and Energy](chapter-32/) |  | 32.1 to 32.7 |
| | [Review](review/) | | units 1 to 13 |

## For students

Open a lesson and begin with stop 1. Nothing has to be installed and there is no account. Your work is saved in your own browser and is not sent anywhere, so come back on the same device and in the same browser.

## How it is built

Plain HTML, CSS and JavaScript, with no build step and nothing loaded from other websites. To try it on your own computer, open `index.html`.

- `index.html` is the list of all lessons. `unit-1/index.html` and so on are the thirteen units of the course, `chapter-3/index.html` and so on are the lessons for the other chapters of the book, `review/index.html` is the review.
- `assets/js/unit-1/`, `assets/js/chapter-3/` and so on hold the content: `unit.js` for the lesson itself, and one file for each stop with its experiments, questions and problems.
- `assets/js/review/` holds the review. It takes its questions from the units, so a corrected question in a unit is corrected in the review too.
- `assets/js/` holds what all pages share: `course.js` (the list of lessons), `book.js` (the sections of the book), `core.js` (numbers, formulas, saved work), `stage.js` and `props.js` (experiments and pictures), `lesson.js` (pages and questions), `report.js` (the report), `list.js` (the start page).
- `assets/js/board.js` is the whiteboard, with `board-ink.js` (the handwriting and the pen) and `board-prof.js` (the professor and the voice). The examples of a lesson are in its folder in `board.js`, and the list of the spoken sentences is in `voices.js`.
- `assets/js/catch.js` is the game Catch the professor. It plays on the same whiteboard. The rounds of a chapter are in its folder in `catch.js`, and the head of the first file explains their form.
- `assets/js/questions.js` is the page with the questions at the end of a chapter: it draws the numbers, grades the answers and writes the report. The questions of a chapter are in its folder in `questions.js`, and the head of the first file explains their form.
- `assets/voice/` holds the spoken sentences, one small sound file for each. The file name is made from the text (`L.voice.key`). A sentence that is changed needs a new file. Until then, the words are only shown.
- `assets/img/covers/` holds the pictures of the start page.
- `assets/css/lesson.css` is the look of every page.

WadiRunLab is owned and run by Prof. Mahmoud Hammouri.
