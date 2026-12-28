# dj1203labs.com

The DJ1203 Labs website, served by GitHub Pages from this repository's `main` branch.

- `index.html`: the home page (Intuimix, pricing, beta, what's next)
- `beta.html`: the beta download page; its buttons point at the newest signed installers on github.com/dj1203productions-stack/intuimix-releases (fixed file names, so they never need changing)
- `free.html`: Intuimix Free. Counts down to midnight, Indianapolis time, as January 1, 2027 begins, then opens to the downloads by itself (`assets/site.js`: OPENS, and FREE_AT for the version its buttons point at)
- `assets/`: the Intuimix logo and the browser icon
- `CNAME`: tells GitHub Pages to answer for dj1203labs.com
- `assets/site.css` and `assets/site.js`: shared styles and scripts (menu, screenshot viewer, energy graph demo)
- HeyCatch analytics: loaded by `assets/site.js` only after a visitor chooses Allow, and only on dj1203labs.com
- `flare-packs.html` and `labs.html`: Flare Packs and About DJ1203 Labs (old links to index.html#next and #flare-packs forward here)
- `a/` to `z/` and `0/` to `9/`: HeyCatch short links (e.g. dj1203labs.com/x) that forward to the home page with tracking tags
