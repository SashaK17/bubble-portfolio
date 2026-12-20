# Bubble portfolio

Live site: https://sashak17.github.io/bubble-portfolio/ (hosted from the `github-pages` branch)

Portfolio website mockups on black, with animated iridescent soap bubbles drawn live in WebGL. Plain HTML, CSS and JavaScript: no build step and no dependencies (fonts load from Google Fonts).

## What's here

- `index.html`: the live home page, Silk with the Snap pop. It uses the styles and scripts in `silk-pop/`
- `mockups.html`: links to every version
- `site/`: the first three mockups, Molten, Orbit and Silk
- `silk-pop/`: Silk with bubbles that pop when clicked, in three versions: Snap, Split and Slow motion

Open `index.html` in either folder in a browser and use the tabs to switch versions.

## Changing things

- Page text is in each `.html` file. Names, projects and contact details are samples.
- `silk-pop/silk.js` holds the bubble's position, shape and colour for each section.
- `silk-pop/bubble.js` is the bubble engine. Pop timing, droplets and springiness for each version are in `MODES`.
