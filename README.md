# Bubble portfolio

Portfolio website mockups on black, with animated iridescent soap bubbles drawn live in WebGL. Plain HTML, CSS and JavaScript: no build step and no dependencies (fonts load from Google Fonts).

## What's here

- `site/`: the first three mockups, Molten, Orbit and Silk
- `silk-pop/`: Silk with bubbles that pop when clicked, in three versions: Snap, Split and Slow motion

Open `index.html` in either folder in a browser and use the tabs to switch versions.

## Changing things

- Page text is in each `.html` file. Names, projects and contact details are samples.
- `silk-pop/silk.js` holds the bubble's position, shape and colour for each section.
- `silk-pop/bubble.js` is the bubble engine. Pop timing, droplets and springiness for each version are in `MODES`.
