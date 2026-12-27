# Physics Lessons

Thirteen interactive units for college physics and a review for the final exam: https://wadirunlab.github.io/physics-lessons/

Students make a guess, run the experiment in the browser, solve problems with their own numbers, look something up in the book, and explain the idea in their own words. At the end of a unit they save a report as a PDF.

The units go with [OpenStax College Physics 2e](https://openstax.org/details/books/college-physics-2e), which is free online. They link to its sections. The text, the experiments and the problems are original.

## Units

| Unit | Sections in the book |
|---|---|
| [1. Physics, Units and Measurement](unit-1/) | 1.1 to 1.4 |
| [2. Motion Along a Line](unit-2/) | 2.1 to 2.8 |
| [3. Newton's Laws](unit-3/) | 4.1 to 4.7, 5.1 |
| [4. Work, Energy and Power](unit-4/) | 7.1 to 7.9 |
| [5. Fluids](unit-5/) | 11.1 to 11.7, 12.1 to 12.3 |
| [6. Temperature and Heat](unit-6/) | 13.1, 13.2, 14.1 to 14.5 |
| [7. Gases and Thermodynamics](unit-7/) | 13.3, 13.4, 15.1 to 15.6 |
| [8. Waves and Sound](unit-8/) | 16.2 to 16.5, 16.9 to 16.11, 17.1 to 17.4 |
| [9. Light](unit-9/) | 25.1 to 25.7, 26.3 |
| [10. Electric Charge and Field](unit-10/) | 18.1 to 18.5, 18.7, 18.8 |
| [11. Electric Circuits](unit-11/) | 20.1 to 20.4, 20.6, 21.1 |
| [12. Magnetism](unit-12/) | 22.1 to 22.5, 22.7 to 22.9, 22.11, 23.1, 23.2, 23.5, 23.7 |
| [13. Modern Physics and the Hydrogen Atom](unit-13/) | 29.1 to 29.7, 30.1 to 30.6 |
| [Final Exam Review](review/) | all of them |

## For students

Open a unit and begin with stop 1. Nothing has to be installed and there is no account. Your work is saved in your own browser and is not sent anywhere, so come back on the same device and in the same browser.

## How it is built

Plain HTML, CSS and JavaScript, with no build step and nothing loaded from other websites. To try it on your own computer, open `index.html`.

- `index.html` is the list of all units. `unit-1/index.html` and so on are the pages of the units, `review/index.html` is the review.
- `assets/js/unit-1/` and so on hold the content: `unit.js` for the unit itself, and one file for each stop with its experiments, questions and problems.
- `assets/js/review/` holds the review. It takes its questions from the units, so a corrected question in a unit is corrected in the review too.
- `assets/js/` holds what all pages share: `course.js` (the list of units), `book.js` (the sections of the book), `core.js` (numbers, formulas, saved work), `stage.js` and `props.js` (experiments and pictures), `lesson.js` (pages and questions), `report.js` (the report), `list.js` (the start page).
- `assets/css/lesson.css` is the look of every page.

WadiRunLab is owned and run by Prof. Mahmoud Hammouri.
