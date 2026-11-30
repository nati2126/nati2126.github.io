# nati2126.github.io

Personal site. Static HTML, CSS and JavaScript with no build step.

```
index.html
notes/               one page per technical note (shares css/ and js/)
css/style.css        design tokens, layout, light + dark themes
js/main.js           theme, clock, nav, reveal, portrait, results count-up, project animations
js/charts.js         bar charts, built from the HTML tables
assets/              favicon, portrait, CV PDF, og-card.png (link preview)
assets/work/         real project output: screenshots and the demo recording
```

## Run locally

Serve the folder:

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Deploy (GitHub Pages)

1. Create a public repo named `nati2126.github.io` (served at the root) or any other name (served at `/repo-name`).
2. Push this folder to `main`.
3. Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.

## Updating content

- All copy lives in `index.html`.
- To replace the CV, overwrite `assets/Nathnael_Dejene_CV.pdf` and keep the filename.
- The headline results row in the hero holds each final value in the HTML; `data-from` is only
  where its count-up animation starts.
- `assets/og-card.png` is the 1200×630 link preview. Re-render it if the title or headline numbers change.
- Colours are tokens at the top of `css/style.css` (`--accent` is the single accent colour).
- The portrait overlay (face box and landmarks) is hand-placed in `index.html` in
  600×600 image coordinates. Re-place it if you swap the photo.
