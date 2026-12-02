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
| `assets/site.js` | Picks the dawn, day, dusk or night landscape like the app does, opens the phone menu, highlights the header link for the section on screen, plays the film (on computers: the silent background loop behind the hero, and the full-window player), fades sections in, pauses off-screen animation |
| `assets/img/screens/` | App screens (720 × 1564 WebP) |
| `assets/img/scenes/`, `assets/img/brand/` | The app's own landscapes, sample bottle, App Store QR code, Apple's official App Store badge (from developer.apple.com) |
| `assets/video/` | The promo film in a wide cut (1920 × 1080) and a vertical cut (1080 × 1920), each with a small muted preview that loops while it's on screen, the silent background loop behind the desktop hero (`carecalendar-hero-loop.mp4`, with `hero-loop-poster.webp` as its first frame), and posters |
| `assets/fonts/nunito-latin.woff2` | Rounded fallback font for browsers without SF Pro Rounded (Chrome, Windows, Android) |
| `tools/hero-loop/` | How the hero background loop is made (see below) |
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

The site plays the wide cut (16:9) on computers and tablets and the vertical cut (9:16) on phones. Encode from the
full-quality masters in `App Store Mockups/Videos`:

```bash
# wide: "Promo video landscape for website (1920x1080).mp4"
ffmpeg -i wide.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 160k assets/video/carecalendar-film-wide.mp4
ffmpeg -i wide.mp4 -an -vf scale=1280:720:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart assets/video/carecalendar-film-wide-preview.mp4
ffmpeg -ss 49.5 -i wide.mp4 -frames:v 1 -c:v libwebp -quality 82 assets/video/film-poster-wide.webp
# vertical: "Promo video 4K (2160x3840).mp4"
ffmpeg -i tall.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 160k assets/video/carecalendar-film.mp4
ffmpeg -i tall.mp4 -an -vf scale=540:960:flags=lanczos -c:v libx264 -profile:v high -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart assets/video/carecalendar-film-preview.mp4
ffmpeg -ss 49.5 -i tall.mp4 -frames:v 1 -vf scale=1080:1920:flags=lanczos -c:v libwebp -quality 80 assets/video/film-poster.webp
```

Then bump the `?v=` tag on the video, preview and poster paths in `index.html`.
Update the length in `index.html` ("58 seconds") if it changes.

## Hero background loop

On computers (901 px and wider) the hero plays `assets/video/carecalendar-hero-loop.mp4` silently behind the headline,
like apple.com. It is the promo film without its titles, with the phone a little smaller and lower so it clears the
header, cut into a 45-second loop that runs from the survey to the fanned phones and fades back to the start.
`site.js` only loads it on a computer, when the hero is on screen, and not when the visitor asks for reduced motion or
data saving; it pauses when the hero scrolls away or the full-window player opens, and a pause button sits bottom right.
Phones and tablets keep the still phones and never download it.

To re-render it, apply `tools/hero-loop/make_promo-hero.patch` to a copy of `Design/AppStore/make_promo.py` from the
app repo (it adds `NO_CAPTIONS`, `HERO_SCREEN`, `HERO_DY`, `T_RANGE` and `MASTER_1080`; it also swaps SF Pro for Inter
so it runs off the Mac, which you can drop on a Mac), render the four chunks in parallel, then build the loop:

```bash
for r in 6.0,17.5 17.5,29.0 29.0,40.5 40.5,52.0; do i=$((i+1))
  NO_CAPTIONS=1 MASTER_1080=1 HERO_SCREEN=340 HERO_DY=28 T_RANGE=$r \
    python3 make_promo.py landscape x sessionB.mp4 x assets/levothyroxine-bottle.jpg silence.mp3 work out/h$i.mp4 &
done; wait
bash tools/hero-loop/build_loop.sh out
cp out/loop.mp4 assets/video/carecalendar-hero-loop.mp4
ffmpeg -i assets/video/carecalendar-hero-loop.mp4 -frames:v 1 -c:v libwebp -quality 80 assets/video/hero-loop-poster.webp
```

Then bump the `?v=` tag on the loop and its poster in `index.html` (the `<video data-src>`, the preload link, and the
poster path in `site.css`).

