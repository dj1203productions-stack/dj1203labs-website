# dj1203labs.com

The DJ1203 Labs website, served by GitHub Pages from this repository's `main` branch.

- `index.html`: the home page (Intuimix, pricing, beta, what's next)
- `beta.html`: the beta download page; its buttons point at the newest signed installers on github.com/dj1203productions-stack/intuimix-releases (fixed file names, so they never need changing)
- `assets/key.js`: the sign-up box on `beta.html`. Its two addresses at the top (the key service and the bot check) are empty until the service is online; until then the page keeps the old button to Polar. `MAIL` and `LINK` beside them stay false until the service sends email and the public Intuimix knows the key button. The service itself is `server/keys` in the app's private repository
- `assets/`: the Intuimix logo and the browser icon
- `CNAME`: tells GitHub Pages to answer for dj1203labs.com
- `assets/site.css` and `assets/site.js`: shared styles and scripts (menu, screenshot viewer, energy graph demo)
- HeyCatch analytics: loaded by `assets/site.js` only after a visitor chooses Allow, and only on dj1203labs.com
- `flare-packs.html` and `labs.html`: Flare Packs and About DJ1203 Labs (old links to index.html#next and #flare-packs forward here)
- `a/` to `z/` and `0/` to `9/`: HeyCatch short links (e.g. dj1203labs.com/x) that forward to the home page with tracking tags
