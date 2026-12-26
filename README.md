# Physics Lessons

Interactive lessons for college physics. Students run the experiments in the browser, solve problems with their own numbers, and save a report as a PDF.

The lessons go with [OpenStax College Physics 2e](https://openstax.org/details/books/college-physics-2e), which is free online. They link to its sections. The text, the experiments and the problems are original.

## Lessons

| Unit | Sections in the book |
|---|---|
| [Unit 13: Modern Physics and the Hydrogen Atom](unit-13/) | 29.1 to 29.7, 30.1 to 30.6 |

## For students

Open the unit and begin with stop 1. Nothing has to be installed and there is no account. Your work is saved in your own browser and is not sent anywhere, so come back on the same device and in the same browser.

## How it is built

Plain HTML, CSS and JavaScript, with no build step and nothing loaded from other websites. To try it on your own computer, open `unit-13/index.html`.

- `unit-13/index.html` is the page of the unit.
- `assets/js/unit-13/` holds the content: `unit.js` for the unit itself, and one file for each stop with its experiments, questions and problems.
- `assets/js/` holds what all units share: `core.js` (numbers, formulas, saved work), `stage.js` (experiments), `lesson.js` (pages and questions), `report.js` (the report).
- `assets/css/lesson.css` is the look of every page.
- `index.html` sends visitors to unit 13. When there is a second unit, replace it with a list of units.

WadiRunLab is owned and run by Prof. Mahmoud Hammouri.
