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
| `assets/site.js` | Picks the dawn, day, dusk or night landscape like the app does, opens the phone menu, plays the film, fades sections in, pauses off-screen animation |
| `assets/img/screens/` | App screens (720 × 1564 WebP) |
| `assets/img/scenes/`, `assets/img/brand/` | The app's own landscapes, sample bottle, App Store QR code, Apple's official App Store badge (from developer.apple.com) |
| `assets/video/` | The promo film (720 × 1280, with sound), a small muted preview that loops while the film is on screen, and the poster |
| `assets/fonts/nunito-latin.woff2` | Rounded fallback font for browsers without SF Pro Rounded (Chrome, Windows, Android) |
| `CNAME` | Tells GitHub Pages to serve this repo at carecal.org. Don't delete it. |

## Page addresses

Link to pages without `.html` (`/privacy`, `/terms`, `/support`). GitHub Pages serves `privacy.html` at `/privacy`,
and `site.js` tidies the address bar when someone arrives on an old `.html` link, so those keep working too.

## Icons

Icons are [Lucide](https://lucide.dev) line icons (ISC licence, see `assets/LICENSE-lucide.txt`), drawn at a 1.75 stroke
inside soft tinted tiles: `<span class="tile lg coral"><svg class="ic"><use href="#i-pill"/></svg></span>`.
Each page carries a hidden `<svg class="sprite">` near the top of `<body>` with a `<symbol id="i-NAME">` for every icon
it uses. To add one, copy the inner shapes of `icons/NAME.svg` from the `lucide-static` package into a new symbol there.

## Rules for images

Every screen, photo and video on the site shows the made-up sample user "Maya Chen" from the app's screenshot mode
(`-CCMarketingDemo`). Never add a screenshot from a real account.

To swap a screen, export a 1320 × 2868 simulator capture and convert it:

```bash
python3 -c "from PIL import Image; Image.open('capture.png').convert('RGB').resize((720,1564), Image.LANCZOS).save('assets/img/screens/NAME.webp', quality=88, method=6)"
```

## Security headers

Each page sets a Content-Security-Policy in a `<meta>` tag: only files from this site are allowed. The App Store
badge is stored here too, because Apple's hotlinked badge now redirects to another address. Inline `style="..."` attributes and inline scripts are blocked, so add styles to
`assets/site.css` and code to `assets/site.js`.

## Caching

GitHub Pages tells browsers to cache files for up to 10 minutes. When you change `assets/site.css` or
`assets/site.js`, bump the `?v=` tag on their links in every page so visitors get the new file at once.

## Swapping the promo film

```bash
ffmpeg -i promo.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k assets/video/carecalendar-film.mp4
ffmpeg -i promo.mp4 -an -vf scale=540:960:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 29 -pix_fmt yuv420p -movflags +faststart assets/video/carecalendar-film-preview.mp4
ffmpeg -ss 49.4 -i promo.mp4 -frames:v 1 -vf scale=720:1280:flags=lanczos -c:v libwebp -quality 80 assets/video/film-poster.webp
```

Update the length in `index.html` ("58 seconds") if it changes.
