# dj1203labs.com

The DJ1203 Labs website, served by GitHub Pages from this repository's `main` branch.

- `index.html`: the home page (Mixpedite, pricing, beta, what's next)
- `beta.html`: the beta download page; its buttons point at the newest signed installers on github.com/dj1203productions-stack/intuimix-releases (that repository keeps its old name on purpose: every installed copy looks there for updates). They name version 0.68.0, the first one called Mixpedite; once it is the public version they can go back to releases/latest/download/
- `mixpedite.html`: Mixpedite, Free, Pro and Go, and what the change from Intuimix means for testers
- `blog-why-i-built-intuimix.html`: forwards the old address to `blog-why-i-built-mixpedite.html`
- `free.html`: Mixpedite Free. Counts down to midnight, Indianapolis time, as January 1, 2027 begins, then opens to the downloads by itself (`assets/site.js`: OPENS, and FREE_AT for the version its buttons point at)
- `assets/key.js`: the sign-up box on `beta.html`. Its two addresses at the top (the key service and the bot check) are both public. Emptying `SERVICE` brings the old button to Polar back. `MAIL` and `LINK` beside them stay false until the service sends email and the public Mixpedite knows the key button. The service itself is `server/keys` in the app's private repository
- `assets/`: the Mixpedite logo and the browser icon
- `CNAME`: tells GitHub Pages to answer for dj1203labs.com
- `assets/site.css` and `assets/site.js`: shared styles and scripts (menu, screenshot viewer, energy graph demo)
- HeyCatch analytics: loaded by `assets/site.js` only after a visitor chooses Allow, and only on dj1203labs.com
- `flare-packs.html` and `labs.html`: Flare Packs and About DJ1203 Labs (old links to index.html#next and #flare-packs forward here)
- `a/` to `z/` and `0/` to `9/`: HeyCatch short links (e.g. dj1203labs.com/x) that forward to the home page with tracking tags
