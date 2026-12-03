# carecal.org

Website for CareCalendar, the personal health planner for iPhone, listed on the App Store as
[CareCalendar: Health Planner](https://apps.apple.com/us/app/carecalendar-health-planner/id6751422803) (app id 6751422803).

Naming: the brand is "CareCalendar" (header, footer, page text). Where the site names the App Store listing (the app in
the structured data, the FAQ answer about downloading, the home page title) it uses the full store name,
"CareCalendar: Health Planner". "CareCal" is kept only as an alternate name so people who search for it still find the site.

Plain HTML, CSS and a little JavaScript, hosted on GitHub Pages at https://carecal.org (DNS through Cloudflare).
To change the site, edit a file and commit to `main`; GitHub Pages republishes in a minute or two.

| File | What it is |
| --- | --- |
| `index.html` | Home page |
| `support.html`, `privacy.html`, `terms.html` | Support and policy pages |
| `404.html` | "Page not found" page |
| `assets/site.css` | All styles. Colours and type mirror the app's design tokens (`CCTheme.swift`) |
| `assets/site.js` | Picks the dawn, day, dusk or night landscape like the app does, opens the phone menu, highlights the header link for the section on screen, plays the film (on computers: the silent background loop behind the hero, and the full-window player), fades sections in, pauses off-screen animation |
| `assets/img/screens/` | App screens (720 × 1564 WebP) |
| `assets/img/scenes/`, `assets/img/brand/` | The app's own landscapes, sample bottle, App Store QR code, Apple's official App Store badge (from developer.apple.com) |
| `assets/video/` | The promo film in a wide cut (1920 × 1080) and a vertical cut (1080 × 1920), each with a small muted preview that loops while it's on screen, the silent background loop behind the desktop hero (`carecalendar-hero-loop-2160-hevc.mp4` in 4K, `-1440.mp4` and `-1080.mp4`, with `hero-loop-poster.webp` as its first frame), and posters |
| `assets/fonts/nunito-latin.woff2` | Rounded fallback font for browsers without SF Pro Rounded (Chrome, Windows, Android) |
| `CNAME` | Tells GitHub Pages to serve this repo at carecal.org. Don't delete it. |

## Page addresses

Link to pages without `.html` (`/privacy`, `/terms`, `/support`). GitHub Pages serves `privacy.html` at `/privacy`,
and `site.js` tidies the address bar when someone arrives on an old `.html` link, so those keep working too.

## Icons and decoration

The site has no decorative icons, icon tiles or drifting background shapes. John found that look AI-made, so pages
rely on type, the app screenshots and hairline-divided panels (`.steps`, `.ai-facts`, `.also`, `.help-grid`), the way
apple.com does. Don't add them back.

The one icon left is the CareAI sparkle inside the mock of the app's briefing card on the home page, drawn as the app
draws it. It is a [Lucide](https://lucide.dev) icon (ISC licence, see `assets/LICENSE-lucide.txt`) in a hidden
`<svg class="sprite">` near the top of `<body>` in `index.html`.

## Logo and app icon

The logo is the heart clock: a teal heart of three paper layers with clock hands at 10:10. The masters (logo, app
icon in light, dark and tinted, the liquid animation and the code that renders it) live with the app, in its
`Design/AppIcon/` folder, not here; this repo holds only the finished web files:

| File | Where it shows |
| --- | --- |
| `assets/logo.svg` | The heart on its own: header and footer, and the browser tab icon |
| `assets/favicon-32.png`, `assets/favicon-96.png`, `favicon.ico` | Tab and search-result icons for browsers that don't take SVG |
| `assets/apple-touch-icon.png` | 180 × 180 app icon for "Add to Home Screen" on iPhone and iPad |
| `assets/app-icon-96.png` | The app icon in the notification mock-ups |
| `assets/app-icon-384.webp`, `assets/app-icon-dark-384.webp` | The app icon in the last section and on the 404 page (light and dark mode) |
| `assets/app-icon-512.png` | The logo Google shows for the site and the app (structured data) |
| `assets/video/logo-forms-light.mp4`, `-dark.mp4` | The liquid animation cropped to the app icon tile, 384 × 384, played once in the last section |
| `assets/link-preview.jpg` | The picture shown when someone shares a link to the site |

When the logo changes, replace these files and bump the `?v=` tag on the icon links in every page's `<head>` and on
`logo.svg` in the header and footer.

## Rules for images

Every screen, photo and video on the site shows the made-up sample user "Maya Chen" from the app's screenshot mode
(`-CCMarketingDemo`). Never add a screenshot from a real account.

To swap a screen, export a 1320 × 2868 simulator capture and convert it:

```bash
python3 -c "from PIL import Image; Image.open('capture.png').convert('RGB').resize((720,1564), Image.LANCZOS).save('assets/img/screens/NAME.webp', quality=88, method=6)"
```

## Search (SEO)

Each page's `<head>` carries its title and description (written in plain words people search for, titles under 60
characters, descriptions about 150), a canonical address without `.html`, `robots` allowing large previews, and Open
Graph and X tags for link previews (`assets/link-preview.jpg`, 1200 × 630). A `<script type="application/ld+json">`
block tells Google what the page is: on the home page the site name (`WebSite`, also known as "CareCal"), the
organisation and logo, the app (`MobileApplication`, free, iOS 17 or later), the film (`VideoObject`) and the FAQ;
on Support its FAQ; on Support, Privacy and Terms a breadcrumb. The FAQ and film entries must match the text on the
page, so when you change an FAQ answer, change it in the JSON-LD too. `sitemap.xml` lists the four pages: update
`<lastmod>` when a page changes. `404.html` is `noindex`.

## Security headers

Each page sets a Content-Security-Policy in a `<meta>` tag: only files from this site are allowed. The App Store
badge is stored here too, because Apple's hotlinked badge now redirects to another address. Inline `style="..."` attributes and inline scripts are blocked, so add styles to
`assets/site.css` and code to `assets/site.js`.

## Caching

GitHub Pages tells browsers to cache files for up to 10 minutes. When you change `assets/site.css` or
`assets/site.js`, bump the `?v=` tag on their links in every page so visitors get the new file at once.

## Swapping the promo film

The site plays the wide cut (16:9) on computers and tablets and the vertical cut (9:16) on phones. Encode from the
full-quality masters in `App Store Mockups/Videos`:

```bash
# wide: "Promo video landscape for website (1920x1080).mp4"
ffmpeg -i wide.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 160k assets/video/carecalendar-film-wide.mp4
ffmpeg -i wide.mp4 -an -vf scale=1280:720:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart assets/video/carecalendar-film-wide-preview.mp4
ffmpeg -ss 42 -i wide.mp4 -frames:v 1 -c:v libwebp -quality 82 assets/video/film-poster-wide.webp
# vertical: "Promo video 4K (2160x3840).mp4"
ffmpeg -i tall.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 160k assets/video/carecalendar-film.mp4
ffmpeg -i tall.mp4 -an -vf scale=540:960:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart assets/video/carecalendar-film-preview.mp4
ffmpeg -ss 42 -i tall.mp4 -frames:v 1 -vf scale=1080:1920:flags=lanczos -c:v libwebp -quality 80 assets/video/film-poster.webp
```

Then bump the `?v=` tag on the video, preview and poster paths in `index.html`.
If the length changes, update `duration` in the VideoObject structured data in `index.html` (now `PT52S`). The posters are taken at 42 s, on the "All your health, in one app" shot.

## Hero background loop

On computers (901 px and wider) the hero plays a silent film behind the headline, like apple.com: a calm, title-free
52-second loop of the app that never jumps. `site.js` picks one of three files: on Retina and large screens, 4K in
HEVC (`carecalendar-hero-loop-2160-hevc.mp4`, Safari and Chrome/Edge on a Mac) or 1440p H.264 (`-1440.mp4`, other
browsers); full-HD H.264 (`-1080.mp4`) on other screens. `hero-loop-poster.webp` is its first frame. It only loads on
a computer, when the hero is on screen, and not when the visitor asks for reduced motion or data saving; it pauses
when the hero scrolls away or the full-window player opens, and a pause button sits bottom right. Phones and tablets
never download it.

The code that makes it, and the steps to re-render it, are in the private app repo (`Design/AppStore/make_hero_loop.py`
and the "Website hero loop" section of `Design/AppStore/README.md`), not here. After a new render, copy the four
files into `assets/video/` and bump their `?v=` tags in `index.html` (the `<video>` and the poster preload) and
`assets/site.css` (the poster).
