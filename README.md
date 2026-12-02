# carecal.org

Website for [CareCalendar](https://apps.apple.com/us/app/carecal/id6751422803), the personal health planner for iPhone.

Plain HTML, CSS and a little JavaScript, hosted on GitHub Pages at https://carecal.org (DNS through Cloudflare).
To change the site, edit a file and commit to `main`; GitHub Pages republishes in a minute or two.

| File | What it is |
| --- | --- |
| `index.html` | Home page |
| `support.html`, `privacy.html`, `terms.html` | Support and policy pages |
| `404.html` | "Page not found" page |
| `assets/site.css` | All styles. Colours and type mirror the app's design tokens (`CCTheme.swift`) |
| `assets/site.js` | Picks the dawn, day, dusk or night landscape like the app does, fades sections in, pauses off-screen animation |
| `assets/img/screens/` | App screens (720 × 1564 WebP) |
| `assets/img/scenes/`, `assets/img/icons/`, `assets/img/brand/` | The app's own landscapes, illustrated icons, CareAI orb, sample bottle, App Store QR code |
| `assets/video/` | The one-minute promo film and its poster (loads only when someone presses play) |
| `assets/fonts/nunito-latin.woff2` | Rounded fallback font for browsers without SF Pro Rounded (Chrome, Windows, Android) |
| `CNAME` | Tells GitHub Pages to serve this repo at carecal.org. Don't delete it. |

## Rules for images

Every screen, photo and video on the site shows the made-up sample user "Maya Chen" from the app's screenshot mode
(`-CCMarketingDemo`). Never add a screenshot from a real account.

To swap a screen, export a 1320 × 2868 simulator capture and convert it:

```bash
python3 -c "from PIL import Image; Image.open('capture.png').convert('RGB').resize((720,1564), Image.LANCZOS).save('assets/img/screens/NAME.webp', quality=88, method=6)"
```

## Security headers

Each page sets a Content-Security-Policy in a `<meta>` tag: only files from this site, plus Apple's App Store badge
from `tools.applemediaservices.com`. Inline `style="..."` attributes and inline scripts are blocked, so add styles to
`assets/site.css` and code to `assets/site.js`.
