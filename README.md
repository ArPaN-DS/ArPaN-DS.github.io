# Arpan Majumdar — Portfolio

A live 3D portfolio built around one idea: **"I build AI that listens, sees & reasons."**
A single particle field (Three.js) lives behind the whole site and **morphs through
five formations as you scroll**, one per domain of work:

1. Waveform terrain — speech & audio AI (hero)
2. Neural network with pulsing activations — model training (what I do)
3. Data clusters, an embedding scatter — data science (experience)
4. Rotating knowledge graph — agentic AI (research)
5. Generative core, a breathing particle sun — GenAI (contact)

A caption at bottom-right names each formation as it forms. The field also reacts
to your cursor with ripples of energy. Content is written in plain language so it
works for recruiters, enterprises and freelance clients — not just engineers.

**Debug trick:** append `?shape=0` … `?shape=4` to the URL to lock the field to
one formation.

## View it

Just open `index.html` in any modern browser (double-click works — the 3D scene
loads from a CDN and runs even from a local file).

For the smoothest experience, serve it:

```
cd site
python -m http.server 8000        # then open http://localhost:8000
```

## Deploy it (free options)

- **GitHub Pages** — push this `site/` folder to a repo, enable Pages.
- **Netlify / Vercel** — drag-and-drop the `site/` folder. Done.
- Any static host works; there is no build step.

## Edit content

Everything lives in `index.html` — search for the section comments
(`HERO`, `SERVICES`, `WORK`, `EXPERIENCE`, `RESEARCH`, `ABOUT`, `CONTACT`).

- **Photo:** replace `assets/arpan.jpg` (keep roughly 900px wide).
- **Résumé:** replace `assets/Arpan_Majumdar_Resume.pdf`.
- **Colors:** the magma palette is defined at the top of `styles.css`
  (`--violet`, `--magenta`, `--ember`, `--gold`).

## How it degrades gracefully

- No WebGL / very old browser → an animated 2D waveform takes the hero's place.
- `prefers-reduced-motion` → everything renders as elegant still frames.
- Mobile → lighter particle grid, capped pixel ratio, same design.

## Tech

Vanilla HTML/CSS/JS + Three.js (CDN, pinned to 0.170.0). No frameworks,
no build step, ~60 KB of code + one 66 KB photo. Fonts from Google Fonts.
