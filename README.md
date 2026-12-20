# Sasha K. Portfolio

Live site: https://sashak17.github.io/bubble-portfolio/ (hosted from the `github-pages` branch)

Portfolio on black with animated soap bubbles drawn live in WebGL. Click a bubble to pop it. Plain HTML, CSS and JavaScript: no build step and no dependencies (fonts load from Google Fonts).

## Pages

- `index.html`: home, with all nine projects
- One page per project: `accessibility-governance`, `steam-migration`, `ai-ready-ux`, `department-identity`, `network`, `prepay`, `chevron`, `xforce`, `illustrations`
- `recognition.html` and `about.html` (Contact)
- `images/` holds the pictures, `files/` the resume as PDF and DOCX

## Changing things

- Text is in each `.html` file. The menu and the "More work" list are repeated on every page.
- `assets/site.css` is the design. `assets/site.js` holds the bubble's position, shape and colour for each section, plus the image viewer.
- `assets/type.js` makes headline letters swell near the pointer and when a bubble pops. `PEAK` is the heaviest weight, `REACH` how far the effect spreads.
- `silk-pop/bubble.js` is the bubble engine. Pop timing, droplets and springiness are in `MODES`.
- To replace the resume, save the new files in `files/` under the same names.

## Earlier mockups

`mockups.html` links to the design studies in `site/` and `silk-pop/`. Their names and projects are samples.
