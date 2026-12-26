# Parma 575 GMRS Radio Group: parma575.com

Plain HTML, CSS and JavaScript, no framework. GitHub Pages publishes it through
`.github/workflows/static.yml` on every push to `main`.

## Common updates
| To change | Edit |
| --- | --- |
| Events | `assets/js/events-data.js` (example entry inside) |
| Photos | Add files to `assets/gallery/` or a folder in it, about 1800 px at most. The list and small previews are made at deploy. |
| Latest news | The "Latest News" card in `index.html` |
| Documents | Add files to `docs/` and link them in `downloads.html` |
| Menu or footer | The `<header>` and `<footer>` blocks in each page, including the two in `archive/` |
| Colors and layout | `assets/css/style.css` |

## Where things are
- `assets/css/`: `style.css` for the whole site, plus one file each for the gallery, repeater and solar pages.
- `assets/js/`: `main.js` for every page, plus one file per live widget.
- `assets/vendor/leaflet/`, `assets/fonts/`: map library and font, served from this site.
- `archive/`: past event pages.
- `originals/`: full-size artwork and old notes. **Not published on the website.** A new top-level file
  or folder is only published if it is named in the "Collect public files" step of the workflow
  (`*.html` files are included automatically).

## Preview on your computer
Run `python3 -m http.server` in this folder and open http://localhost:8000.
Opening the files by double-clicking will not load the gallery or county outlines.

## Live data (no keys needed)
Weather: Open-Meteo. Radar and alerts: National Weather Service. Solar: NOAA SWPC and HamQSL.
Discord: public invite count. To show member names, turn on Server Settings > Widget > Enable Server Widget in Discord.

Repeater: 462.575 MHz output, 467.575 MHz input, PL 79.7 Hz, callsign WRZV602.
