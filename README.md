# Arpan Majumdar’s portfolio

GitHub Pages serves [the portfolio](https://arpan-ds.github.io/) from the root of `main`. Run this command from the repository root and open [the local preview](http://127.0.0.1:8131/).

```sh
python -m http.server 8131 --bind 127.0.0.1
```

The site uses static files. To host it separately, serve this folder as the site root. Three.js, fonts and images are bundled in `assets/` with the library and font licenses.

## Explore

- In Wake, scroll to move through the project gallery, or use the Previous and Next buttons. Select a cover to read the project. The disciplines link to filtered project lists and research.
- Hold the crystal for about a second, activate it with the keyboard, or choose Dream to enter Signal Flight. Move the pointer, tap the screen or use arrow keys to line up with each incoming ring. Press Escape or choose Wake up to return.
- The sound control is opt-in. On small screens it lives in Menu.
- Wake starts with motion on. The Motion button saves your choice in this browser. To start with reduced motion, open [the reduced-motion link](https://arpan-ds.github.io/?motion=reduced).
- The walkthrough uses full motion at 1440 × 900 with scripted scrolling. The live gallery moves as you scroll. Browsers without WebGL 2 use a simpler Canvas version.

## Update the site

Edit the profile, publications and links in `index.html`. The project archive is in `projects.js`. Featured projects and discipline filters are in `main.js`. Keep project links in sync with project titles when renaming entries. Each blog post has its own directory under `blog/` and a link in `blog/index.html`.

The visual reference is [Daiki Fujita’s portfolio](https://daikifujita.com/). The ice geometry, refraction shader and flight game are implemented locally in `crystal.js` and `dream.js`.
