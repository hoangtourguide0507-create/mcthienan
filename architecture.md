# ARCHITECTURE.md — for AI agents picking up this codebase

Static one-page website. Vanilla HTML/CSS/JS only — no build step, no Node, no bundler.
Deploys as-is to any static host (Netlify, GitHub Pages, S3, etc.) or opens directly via
`file://` for a degraded preview (see "content.json loading" below).

## Stack (all via CDN, no package.json)

- **Tailwind CSS** — loaded via `<script src="cdn.tailwindcss.com">`, config inline in
  `<script>tailwind.config = {...}</script>` in `<head>`. Custom theme tokens under
  `theme.extend.colors.luxury.*` and `theme.extend.fontFamily.*`.
- **Alpine.js** (+ `@alpinejs/collapse` plugin) — powers the mobile nav drawer, the
  8-category accordion (`x-data="{ open: {1:true,...,8:true} }"` on `#expertise`), and the
  rotary arc wheel (`x-data="portfolioWheelData()"`, defined in its own `<script>` near
  the end of `<body>`).
- **AOS** (Animate On Scroll) — `data-aos="fade-up"` etc. on section-level elements.
  `AOS.init({...})` call lives in the first inline `<script>` near the end of `<body>`.
- **cairosvg / Pillow / scipy** — used offline, server-side, only during content
  preparation (image cropping/background-removal). Not part of the shipped site.

## File map

```
index.html      the site. All markup + all CSS (in one <style> block) + all JS
                 (in a few inline <script> blocks near </body>).
editor.html      standalone no-code content editor. Opens independently in a browser.
                 Produces/consumes content.json. Never linked from index.html.
content.json     all editable content: bilingual text pairs, base64-embedded images,
                 Google Drive video IDs. This is the ONLY thing a non-technical user
                 (or another AI acting on their behalf) should need to edit to change
                 site content — never hand-edit index.html for content changes.
assets/video/    empty, reserved (hero video is not currently used in this design;
                 hero uses a static background photo instead — see hero_bg_photo).
README.md        human-facing instructions (Vietnamese) for the site owner: how to
                 use editor.html, how to deploy. Not needed for code comprehension.
```

## The core pattern: content.json + data-key + hydrate()

This is the single most important thing to understand before editing this codebase.

1. Every editable piece of text/image in `index.html` is written TWICE:
   - once as **baked-in default content** directly in the HTML (so the page still
     looks correct if `content.json` fails to load, e.g. opened via `file://`)
   - once as an entry in `content.json`, keyed by a `data-key` attribute on the
     corresponding element(s)

2. On page load, an inline `<script>` does:
   ```js
   fetch('content.json?v=' + Date.now(), {cache:'no-store'})
     .then(r => r.ok ? r.json() : null)
     .then(data => { if (data) hydrate(data); })
     .catch(() => {}); // silently keep the baked-in defaults
   ```
   `hydrate(data)` is a single named function (not an anonymous `.then()` callback —
   this matters, see "manual local preview" below) that walks `data` and overwrites
   the DOM via three small helpers:
   - `setPair(key, {vi, en})` — finds `[data-key="key"]`, sets `.vi`/`.en` child
     spans' `innerHTML` (supports embedded `<br>`, `<em>`, `<span class="name-accent">`)
   - `setImage(key, dataUrl)` — finds ALL `[data-key="key"]` elements (there can be
     more than one, e.g. a photo used both in a collage AND in a "chapter divider"
     ghost/portrait pair), clears them, injects an absolutely-positioned `<img>`
     with `object-fit:cover`
   - `setLogoImage(key, dataUrl)` — same but `object-fit` is NOT forced (logos must
     not be cropped); used only for `brand_logo_*`
   - `loadDriveVideo(driveId, iframeEl, spinnerEl)` — builds a
     `https://drive.google.com/file/d/{id}/preview` src, shows a spinner for ~900ms
     to mask Google Drive's rough first frame before revealing the iframe

3. Bilingual text markup convention (used for EVERY piece of translatable text):
   ```html
   <span class="i18n"><span class="vi">Tiếng Việt</span><span class="en">English</span></span>
   ```
   or, when the element itself needs block display (headings with `<br>`):
   ```html
   <h1 class="i18n block" data-key="hero_title">
     <span class="vi">...</span><span class="en">...</span>
   </h1>
   ```
   CSS (`.i18n .vi` / `.i18n .en` / `html[data-lang="en"] ...`) toggles visibility.
   Language is switched by `document.documentElement.setAttribute('data-lang', 'en'|'vi')`,
   persisted to `localStorage`. **Known past bug, already fixed**: never give `.vi` and
   `.en` the same CSS specificity when using the `.block` variant, or both languages
   render simultaneously — see the `.i18n.block .vi` / `.i18n.block .en` rules for the
   correct (asymmetric, language-gated) specificity pattern.

4. **Why hydrate() is a named top-level function, not inline in `.then()`**: a
   floating button (`#localPreviewBtn` + hidden `<input type="file">`) lets the site
   owner load a `content.json` they just exported from `editor.html` via `FileReader`
   (not `fetch`), so they can preview data changes without deploying or running a
   local server. It calls `hydrate(data)` directly. Keep this working when refactoring.

5. **Components that init independently of the main hydrate() pass** (e.g. the arc
   wheel, an Alpine component with its own `x-data`) cannot just wait for the main
   `fetch().then()` chain — they read `window.__siteContent` if already populated,
   and/or listen for `window.addEventListener('site-content-ready', e => ...)`,
   which `hydrate()` dispatches at the end with `{detail: data}`. Follow this pattern
   for any future self-initializing component that needs content.json data.

## editor.html

Self-contained no-code form. Structure:
- `defaultState` — a JS object literal mirroring every key in `content.json`, used
  both as the initial form state AND as the whitelist for imports (see below).
- `state` — the live, mutable copy being edited (deep-cloned from `defaultState`).
- On load: tries `fetch('content.json?v=...')`; also offers a manual
  "Tải file content.json đã có" button (FileReader-based import) for the same
  `file://` CORS reason as index.html's local-preview button.
- `mergeKnownKeys(imported)` — **always route imported/fetched data through this**.
  It only copies keys that exist in `defaultState`, silently dropping anything else.
  This is what makes it safe to import an OLD content.json (e.g. from a previous
  design iteration with different/heavier fields like large embedded galleries) —
  stale/oversized keys get dropped automatically instead of bloating the new export.
- Image inputs (`data-img="key"`) run through `compressImage(file, maxWidth, quality)`
  — canvas-based resize + JPEG re-encode, client-side, before being stored as a
  base64 data URI in `state[key]`. Current size tiers (see the `isLogo`/`isHeroBg`/
  `isArcWheel` branching near the `change` listener): logos 400px, hero background
  2400px, arc-wheel cards 600px, everything else 1600px, quality 0.88. Raise these
  if a client reports blurry images; there is no other cause of blur (it is NOT a
  file:// vs. deployed difference — the compression is baked into the saved bytes).
- Export button serializes `state` to a downloadable `content.json`.

## Design tokens (Tailwind config, `theme.extend.colors.luxury`)

```
bg:         #FDF6F5   page background (blush pearl)
card:       #FFFFFF
gold:       #C5A880   legacy accent, mostly unused now (kept for reference)
blush:      #EFB8C4   primary accent — borders, hover glows, ornaments
blushDeep:  #DB8199   primary accent, darker — CTA fills, active states, links
blushSoft:  #FBEAEE   whisper-pink fills (placeholders, subtle backgrounds)
roseDust:   #D8B4A0   secondary warm accent, rarely used
textDark:   #241C1E
textMuted:  #8A7A7C
border:     #F0DEE1
```
Fonts: `font-heading` = Cormorant Garamond (serif, headings), `font-body` = Plus
Jakarta Sans (default body), `font-script` = Dancing Script (romantic accent lines,
used sparingly — e.g. the "chapter divider" tagline per portfolio category).

The palette was deliberately shifted from an earlier gold/neutral luxury scheme to
this blush/rose "feminine" scheme partway through development — if you see a
lingering `#C5A880`/gold reference anywhere outside the config object itself, it is
almost certainly a bug (leftover from before the palette swap), not intentional.

## Section inventory (in DOM order)

1. `#hero` — full-bleed background photo (`hero_bg_photo`, empty by default → falls
   back to a dark blush/gold radial-gradient `.hero-bg-fallback`), floating petals
   (`.petal`, pure CSS), cursor-tracked spotlight glow, bilingual headline/subtitle,
   2 CTA buttons ("Watch Clips" → `#video-vault`, "Portfolio" → `#expertise`).
2. `#about` — portrait + bio text + 3 animated counter stats (5+/100%/300+), counters
   animate via `IntersectionObserver` in the first inline `<script>`.
3. `#arc-wheel-showcase` — continuously spinning "wheel" of up to 8 photos
   (`arc_wheel_img_1..8`), pure decorative teaser before the detailed portfolio.
   Alpine component `portfolioWheelData()`, self-initializes per the
   `site-content-ready` pattern described above. `stepAngle` is computed
   (`360 / items.length`), not hardcoded — do not hardcode it again.
4. `#expertise` — 8-category accordion ("Portfolio"). Each category:
   - has an **internal id** (1–8, fixed forever, used for `data-key` prefixes like
     `cat{n}_img{m}`, `cat{n}_extra_{m}`, Alpine's `open[{n}]`, and DOM id
     `cat-panel-{displayOrder}`)
   - and a separate **display order / visible number** (currently: internal 4
     shown first as "01", then internal 1,2,3 as "02"–"04", then 5,6,7,8 as
     "05"–"08" unchanged). **These two numbering systems are intentionally
     decoupled** — if the category order is reshuffled again, only update the
     *visible* badge text (`<span class="font-heading ... text-luxury-blushDeep">NN</span>`)
     and the `chapter-marker` text ("NN / 08") and the `cat-panel-NN` id; do NOT
     rename the internal `cat{n}_*` data-keys or `open[{n}]` — that would break
     already-populated `content.json` files in the wild.
   - opens by default (`open[n]:true` for all 8) — the client asked for images to
     be visible without clicking, so this is intentional, not a bug
   - "chapter divider" block (`.chapter-divider`) — ghost/ blurred duplicate of the
     category's first photo (`cat{n}_img1`, reused via the same `data-key` on two
     elements: `.chapter-ghost` and `.chapter-portrait`) behind a large serif title
     + small script-font tagline + "NN / 08" marker. This is our own take on a
     reference "chapter page" concept a client showed us — deliberately restyled
     (blush palette, page-number marker instead of a year, script tagline) to avoid
     being a direct visual copy of that reference.
   - collage grid of `cat{n}_img1..N` (N = 3, 4, or 5 depending on category, fixed
     per category, do not change without also updating `editor.html`'s
     `categoryDefs` array which encodes each category's photo count)
   - "Xem thêm ảnh" button opens a shared lightbox (`#galleryLightbox`) showing
     `cat{n}_img1..N` + any filled `cat{n}_extra_1..8` (extras are NOT shown inline,
     only inside this lightbox — see `window.categoryImages` built in `hydrate()`)
5. `#video-vault` — 1 featured Google Drive showreel + 3 smaller video cards, all
   Drive-embedded (`.../preview` iframes) with a loading-spinner mask (see
   `loadDriveVideo`).
6. `#partners` — 40-logo double-row marquee, scrolling in opposite directions.
   Logos are stored ONCE per row in `content.json`/DOM (`logoTrack1`/`logoTrack2`,
   20 each) and duplicated via `track.innerHTML += track.innerHTML` in JS on load —
   do not duplicate them in the HTML/content.json source, that was tried once and
   it roughly doubled page weight for no benefit.
7. `<footer>` — static, no `data-key` fields.

## Floating/fixed UI chrome (not tied to any one section)

- `.scroll-progress` — thin bar under the header, width driven by scroll %.
- `#backToTopBtn` — bottom-left, appears after 600px scroll.
- `#watchClipsDock` — bottom-right, appears once past `#hero`, hides once
  `#video-vault` itself is in view.
- `.quick-nav` (`#quickNav`) — desktop-only (`min-width:1024px`) vertical dot nav,
  one dot per category (by DISPLAY order, not internal id), visible only while
  `#expertise` is in view. Clicking a dot only force-opens the panel if it's
  currently collapsed (checks `offsetHeight === 0` on the `[x-collapse]` child)
  — do NOT simplify this to a blind `.click()` on the toggle button, that would
  re-close an already-open panel (Alpine's `open[n] = !open[n]` is a toggle).
- `#galleryLightbox` — full-screen photo viewer for portfolio images (prev/next,
  Esc to close), shared across all 8 categories.
- `#localPreviewBtn` — see "manual local preview" above.

## Deliberately absent

**No contact form, no phone/Zalo/email links, no booking CTA anywhere.** This was
an explicit client decision (a prior design had a Zalo dock + contact section; the
client asked for it to be removed entirely and replaced with the Partners/logo
section instead). Do not re-add contact functionality unless explicitly asked.

## If asked to add a new content-driven section

Follow the existing pattern exactly:
1. Add the field(s) to `content.json` (empty string / `{vi:"",en:""}` defaults).
2. Add matching baked-in default markup in `index.html` with the right `data-key`(s)
   and `.i18n`/`.vi`/`.en` wrapping.
3. Add the corresponding `setPair`/`setImage` calls inside `hydrate()`.
4. Add a matching field/upload block to `editor.html` — both in `defaultState` and
   in the form-generation `innerHTML` block — and to the relevant `imgKeys` array if
   it's an image, so its thumbnail restores correctly on import.
5. Re-open `editor.html` in a browser and confirm the new field round-trips
   (fill in → export → re-import → still there) before considering it done.
