# Parma 575 GMRS Radio Group — parma575.com

Static site deployed to GitHub Pages by `.github/workflows/static.yml` on every push to `main`.

## Updating
- **Events:** add entries to `assets/js/events-data.js` (see the comment at the top; set `active: true`).
- **Photos:** drop images in `assets/gallery/<album>/` (about 1800 px max). The gallery list is rebuilt on deploy.
- **Documents:** add files to `docs/` and link them in `downloads.html`.
- **Navigation / footer:** edit the `<header>` and `<footer>` blocks in each page (they are plain HTML, no JavaScript needed).
- **Weather widget:** Open-Meteo, no key. **Solar page:** NOAA SWPC + HamQSL.

## Notes
- Repeater: 462.575 MHz output, 467.575 MHz input, PL 79.7 Hz, callsign WRZV602.
- `archive/` holds past event pages.
