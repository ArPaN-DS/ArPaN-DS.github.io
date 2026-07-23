# How to Run the Portfolio

## Quickest way (no setup)

Double-click `index.html` — it opens in your browser and everything works,
including the 3D background (it loads Three.js from a CDN, so you need internet).

## Recommended way (local server)

Open PowerShell in this `site` folder and run:

```powershell
cd "d:\personal project\Portfolio\site"
python -m http.server 8080
```

Then open: **http://localhost:8080**

To stop the server: press `Ctrl+C` in that PowerShell window.

### If Python doesn't work, use Node instead:

```powershell
cd "d:\personal project\Portfolio\site"
npx serve -p 8080
```

## Quick test checklist

| What to check | Expected |
|---|---|
| First screen | 3D particle waves flowing behind the headline |
| Move mouse over the field | Particles surge and ripple from the cursor |
| Scroll down | The field **morphs**: waveform → neural network → data clusters → knowledge graph → generative core |
| Bottom-right caption | Names the current formation (e.g. "neural network · model training") |
| Scroll (general) | Progress bar fills at top; sections fade in; field dims mid-page, returns bright at contact |
| Hover a project card | Waveform strip animates, title turns gradient |
| Hover the logo (top-left) | Bars dance like an equalizer |
| Résumé button (top-right) | Downloads the PDF |
| Footer | Live IST clock ticks every second |
| Mobile (`F12` → `Ctrl+Shift+M`) | No horizontal scroll, 3D still runs |
| Debug | Add `?shape=2` (0–4) to the URL to lock a formation |

## Put it live (when ready)

- **Netlify / Vercel:** drag-and-drop this whole `site` folder on their dashboard. Done.
- **GitHub Pages:** push this folder to a repo → Settings → Pages → deploy from branch.

No build step is ever needed — these files are the finished website.

## File map (for edits later)

| File | What's in it |
|---|---|
| `index.html` | All content + the 3D scene script (search for HERO, WORK, ABOUT…) |
| `styles.css` | All styling; colors at the top (`--violet`, `--ember`, …) |
| `main.js` | 2D waveforms, scroll effects, nav, clock |
| `assets/arpan.jpg` | Your photo (replace with ~900px wide image) |
| `assets/Arpan_Majumdar_Resume.pdf` | The downloadable résumé |
