# Champs Entertainment Website

Website for Champs Entertainment LLC, a Pittsburgh, PA DJ and event
entertainment business. Live at https://www.champsentertainment.com

## Tech Stack

Static site built with [Eleventy (11ty)](https://www.11ty.dev/) v3: plain
HTML, CSS and vanilla JS, with templates so the shared header, nav, footer
and `<head>` live in one place. No frontend framework. GitHub Actions
builds the site on every push to `main` and deploys it to GitHub Pages
(`.github/workflows/deploy.yml`). The custom domain is in `src/static/CNAME`.

```
npm install      # once
npm start        # local preview with live reload → http://localhost:8080
npm run build    # production build → _site/
npm test         # build, then check the whole site (see Tests)
```

## Project Structure

```
/
├── src/                       Everything that gets rendered
│   ├── _data/
│   │   ├── site.json             Business info (name, phone, email, address),
│   │   │                           booking years, nav + footer + social links
│   │   ├── reviews.json          Client reviews (homepage, weddings page)
│   │   └── faq.js                FAQ entries (FAQ page, homepage teaser,
│   │                               FAQPage schema)
│   ├── _includes/
│   │   ├── layouts/base.njk      Page shell: <head>, hero, nav, footer
│   │   ├── layouts/post.njk      Blog post: base + Article schema + date line
│   │   └── partials/             topbar (nav), footer, LocalBusiness schema,
│   │                               booking-cta (closing section on the homepage
│   │                               and service pages), review-grid, faq-list
│   ├── index.html, about.html, weddings.html, events.html, recordings.html,
│   │   rentals.html, gallery.html (Event Highlights), faq.html,
│   │   contact.html, thankyou.html, 404.html
│   │                            Each is front matter + the page's own content
│   ├── blog/
│   │   ├── index.njk             Blog landing page, generated from the posts
│   │   ├── feed.njk              Atom feed → /blog/feed.xml
│   │   └── *.html                One file per post
│   ├── sitemap.njk             Generates sitemap.xml (dates come from git)
│   └── static/                 Copied to the site root untouched: CNAME,
│                                 robots.txt, and redirect stubs for old URLs
│                                 (media, music, parties, presskit, reviews,
│                                 services)
├── css/styles.css             Single site-wide stylesheet (see below)
├── js/site.js                 Shared behavior: nav menu, submenu, FAQ
│                                accordion, click-to-load YouTube,
│                                reduced-motion, footer year
├── Images/                    Originals (full-quality sources) and logos
│   ├── web/                     WebP copies the pages use (+ *-phone.webp
│   │                              square hero crops for phones)
│   └── og/                      1200×630 share images, one per page
├── videos/  files/            Hero videos, press kit PDF
├── eleventy.config.js         Build config: passthrough copies, filters,
│                                `youtube` + `icon` shortcodes, image
│                                width/height step, sitemap `lastmod`,
│                                phone hero lookup, posts + sitemap
│                                collections, RSS plugin
├── tests/                     Site checks and browser tests (see Tests)
├── playwright.config.js       Browser test settings
└── .github/workflows/deploy.yml
```

The design doc for Champs Planner, the client planning portal, lives in
the app's own repo (see below).

`_site/` (build output) and `node_modules/` are git-ignored. Build
dependencies (all dev-only): Eleventy, `@11ty/eleventy-plugin-rss`,
`@fortawesome/fontawesome-free` (icon SVGs) and `image-size`, plus
`@playwright/test` and `node-html-parser` for the tests.

## Tests

`npm test` makes a clean build and checks it. It also runs before every
deploy: if anything fails, nothing is published and the live site stays on
the previous version. The failed run in the repo's Actions tab says what
broke and on which page.

- **Site checks** (`tests/site.test.js`, under a second): every internal
  link, `#anchor`, image, video, CSS and JS file exists (with the exact
  upper/lower case GitHub Pages needs); titles, descriptions, share images,
  canonicals and the single `<h1>` follow the SEO Conventions below;
  structured data is valid; redirects, the sitemap and the feed point at
  real pages.
- **Browser tests** (`tests/browser/`, Playwright): every page at phone and
  desktop widths has no JavaScript errors and no sideways scrolling; the
  menu, Services submenu and FAQ work; the contact form handles success,
  failures, past dates, links and empty fields.

The browser tests use the installed Google Chrome and block all other
websites. Web3Forms is faked, so no test ever sends an email. That also
means they can't tell whether Web3Forms itself is delivering, and links to
other websites aren't checked.

New pages are picked up automatically. To run one part against the current
`_site/`: `npm run test:site` or `npm run test:browser`. `npm test` deletes
and rebuilds `_site/`, so stop `npm start` first.

## How Pages Are Built

Every page in `src/` is **front matter + content**. The layout supplies
the rest: the `<head>` (meta, Open Graph, canonical, schema), the hero
with the nav, the footer and the script tag. Example:

```yaml
---
layout: "layouts/base.njk"
title: "Wedding DJ | Pittsburgh, PA | Champs Entertainment"   # 60 characters max
description: "…"                 # meta + og + twitter description, 160 max
ogImage: "/Images/og/weddings.jpg"   # share image (falls back to the logo)
permalink: "/weddings.html"      # URLs keep their .html names
navActive: "weddings"            # key from site.json nav to highlight
header: "split"                  # title left, photo right; "plain" = no photo; leave out for the full-width hero
hero:
  type: "image"                  # or "video" (src + poster, full-width hero only)
  src: "/Images/web/wedding-couple-arriving.webp"
  alt: "…"
heroTitle: "Pittsburgh Wedding DJ"
heroSubtitle: "…"                # optional
sitemap:                         # include to list the page in sitemap.xml
  order: 3
  tracks: ["src/_data/reviews.json"]   # shared data this page shows (optional)
---
<div class="container"> …page content… </div>
```

Other options: `heroCtas` (buttons under the hero text), `faqSchema`,
`noindex`, `canonical: false`, `ogType`, `richSchema`
(homepage only). See the comment at the top of
`src/_includes/layouts/base.njk`.

- **Change the nav, footer, phone, email, social links or the booking
  years** ("We're booking 2027 & 2028"): edit `src/_data/site.json` once
  and every page updates.
- **Add or edit a review:** `src/_data/reviews.json`. All reviews show on
  the homepage; ones marked `"wedding": true` also show on the weddings
  page, and the one marked `"event": true` shows on the events page. Both
  need a `"pull"`: the line shown big, copied word for word from the quote.
- **Add or edit a FAQ:** `src/_data/faq.js`. Entries marked `home: true`
  also appear in the homepage's "Quick Answers".
- **Embed a YouTube video:** `{% youtube "VIDEO_ID", "Descriptive title" %}`.
  It renders a thumbnail and loads the player only when clicked.
- **Add an icon:** `{% icon "star" %}`, `{% icon "instagram", "brands" %}`
  or `{% icon "star", "solid", "extra-class" %}`. It inlines that one
  Font Awesome Free 6 SVG from `node_modules` (names without the `fa-`
  prefix; a typo fails the build). There is no Font Awesome stylesheet,
  so `<i class="fas …">` tags won't render.
- **Add a photo:** save a WebP copy in `Images/web/` (e.g.
  `ffmpeg -i in.jpg -c:v libwebp -quality 78 Images/web/name.webp`) and
  use that in pages. Don't add width/height: the build reads each local
  image and adds its real dimensions so pages don't jump while loading.
- **Hero photo:** use a WebP in `Images/web/`. For phones, also save a
  square center crop next to it named `name-phone.webp`
  (`-vf "crop='min(iw,ih)':'min(iw,ih)'"`); the layout picks it up
  automatically.
- **Blog feed:** `/blog/feed.xml` is generated from the posts collection
  (`src/blog/feed.njk`); nothing to update when you add a post.
- **Share image:** set `ogImage: "/Images/og/name.jpg"` in the front
  matter, a 1200×630 JPG (`-vf "scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630"`).
  Pages without one fall back to the logo.
- **Add a page:** copy the closest existing page in `src/`, change the
  front matter and content. Add a `sitemap:` block if it should be indexed.
- Use root-relative paths (`/Images/…`) in layouts. Page content can keep
  relative links, since every page keeps its original URL.
- All shared styling lives in `css/styles.css`. Don't add `<style>` blocks
  or inline `style=""` attributes.

## CSS Architecture (`css/styles.css`)

One stylesheet, written **mobile-first**: the base rules are for phones,
and wider screens add rules in `min-width` media queries kept right next
to the component they change. Every element uses `border-box` sizing,
nothing uses `!important`, and element selectors only set base type, so
classes don't have to fight global `a`/`img`/`button` styles.

Breakpoints: `48.0625em` (769px, tablet and up) and `68.8125em` (1101px,
full desktop nav; below it the nav is a hamburger menu). A few components
switch columns at their own widths (noted in the file).

Sections, top to bottom: 1 tokens (`:root`), 2 base, 3 utilities,
4 layout, 5 header & nav, 6 buttons (`.btn`, `.btn-primary`,
`.btn-outline`), 7 content blocks, 8 pricing cards, 9 reviews, 10 FAQ,
11 blog, 12 contact form, 13 embeds & highlights (including the YouTube
thumbnail), 14 footer, 15 homepage sections (services, photo grid,
steps, booking CTA).

The nav has a hamburger menu (`.menu-toggle`, a `<button>`). All
shared behavior (menu, Services submenu, FAQ accordion, pausing hero
videos for reduced-motion users, the footer copyright year) lives in
`js/site.js`, loaded with `defer` on every page. Don't paste inline
`<script>` copies back into pages.

## Contact Form

`contact.html` posts to [Web3Forms](https://web3forms.com), which emails
each inquiry straight to the inbox the access key was created for. No
backend or Google Apps Script involved.

- The access key is in the page's script, split into pieces and added at
  submit time so simple bots can't copy it from the markup. It is public
  by design (it can only send to that one inbox), so it's fine in the repo.
- Spam protection is a hidden `botcheck` honeypot checkbox; Web3Forms
  drops any submission where it's ticked. The script also rejects past
  event dates and web links in the message, and tells the visitor why.
- The script reads Web3Forms' JSON response. Only a confirmed success
  redirects to `thankyou.html`; anything else shows an error with the
  phone number and email as a fallback, so a failed send is never hidden.

## Champs Planner (Client Planning Portal, in Progress)

A separate app that works alongside this site: couples who book log in
to fill in their people, vendors, big moments, music lists and
dance-floor brief, and the DJ turns that into a Wedding Timetable and
track lists. It replaces the Google Forms.

- **Address (planned):** https://plan.champsentertainment.com, a
  subdomain of this site's domain (one DNS record when it launches).
- **Code:** private repo ChampsDJ/champs-planner (local copy
  F:\Apps\champs-planner). React + Vite, with Supabase for the database
  and logins.
- **Design doc and progress:** `PORTAL.md` in the app repo. It started
  here and moved there in Dec 2026 once it became the app's source of
  truth; its earlier history is in this repo's git log.
- **How the two connect:** the website is where couples find and book
  Champs (contact form → contract); the planner is where booked couples
  plan the day. The planner uses the same brand (colors, fonts, logo).
  Once it launches, a "Client login" link can go in this site's footer;
  that hasn't been added yet.

## Hero Videos

Background videos are muted loops, so they're encoded without audio at
720p/30fps (H.264, `-crf 28`–`32`, `+faststart`), with a poster frame in
`Images/<name>_poster.jpg`. Keep new ones in the same range (a few MB at
most) and short: 10–15 seconds is plenty for a loop (add `-t 13`). The
homepage video is `weddingloop1.mp4`, a 12s wedding loop. The older club
loop, `livevideoset1.mp4`, is the first 13s of a 1080p60 file that is
still in git history (commit 47032c9). With the full ffmpeg build:

```
ffmpeg -i in.mp4 -an -vf "scale=-2:720,fps=30" -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart videos/out.mp4
ffmpeg -i in.mp4 -vframes 1 -vf "scale=-2:720" -q:v 4 Images/out_poster.jpg
```

## The Blog

- `src/blog/index.njk` builds the landing page from every post, newest
  first. Each card is one big link (thumbnail, date, title, excerpt, and a
  "Read more →" cue).
- Each post is a file in `src/blog/` using `layout: "layouts/post.njk"`,
  which adds the `Article` schema and the "Published {date} · {n} min read"
  line.
- **To publish a new post:** copy an existing post and set:
  - `title`, `description`, `permalink`
  - `date` (YYYY-MM-DD; drives sort order, the visible date and the schema)
  - `readTime` (minutes)
  - `hero`
  - `card` (title, excerpt, thumb, thumbAlt for the landing page)
  - a `sitemap:` block

  That's it: the landing page, the sitemap, the schema and the feed
  (`/blog/feed.xml`) all update on the next build.
- To keep a post written but unpublished, add `draft: true` to its front
  matter.

## SEO Conventions

- Every page has a unique `title` (60 characters or less, so Google
  doesn't cut it off; lead with what people search, e.g. "Pittsburgh
  Wedding DJ", and end with "| Champs Entertainment" where it fits) and
  `description` (160 or less) in its front matter, plus its own
  `ogImage`.
- Every page has exactly one `<h1>` (the hero title, from `heroTitle`) and
  uses `<h2>`/`<h3>` below it.
- The layout gives every indexable page a self-referencing canonical and a
  matching `og:url`. The blog landing page's canonical is `/blog/`.
- `404.html` and `thankyou.html` set `noindex` in their front matter (the
  404 also sets `canonical: false`).
- The redirect stubs for old URLs in `src/static/` are plain HTML: an
  instant meta refresh, an absolute canonical to the new page, `noindex,
  follow`, a title and a visible "moved" link. Copy one for any URL that
  moves.
- Google Search Console's "not indexed" list is expected to contain only
  those redirects, the `http://`/non-`www`/`/index.html` variants, and
  `/cdn-cgi/l/email-protection` (a leftover from an old Cloudflare setup).
- `sitemap.xml` is generated from each page's `sitemap:` front matter.
  `lastmod` is automatic: the date of the last git commit that changed
  the page (today, for uncommitted edits in a local build). A page built
  from shared data lists those files in `sitemap.tracks` (the homepage
  tracks `faq.js` and `reviews.json`), and the blog index follows its
  newest-changed post. Never type a `lastmod` by hand. The deploy checks
  out full git history (`fetch-depth: 0`) for this.
- `robots.txt` (in `src/static/`) allows all crawling and points to the
  sitemap.

## Image Assets

- `Images/` holds the full-quality originals and the logos. Pages don't
  use the originals directly; keep them as sources for new web copies.
  Some logos are used off-site (email signature, social profiles), so
  check with the owner before deleting any.
- `Images/web/` holds the WebP copies pages use; hero photos also have a
  square `*-phone.webp` crop. `Images/og/` holds the share images.
- Video posters (`Images/*_poster.jpg`) stay JPG.
- Filenames are descriptive on purpose (e.g.
  `wedding_reception_cocktail_hour.jpg`, `champs_basic_setup.jpg`) since
  alt text and content were written to match. Keep that convention.
- Unused files were reviewed and cleaned up in December 2026. To check
  again, look for files in `Images/`, `videos/` and `files/` that nothing
  in `_site/` refers to.

## History

The site originally had CSS duplicated across a `<style>` block in every
individual HTML file, which had drifted out of sync between pages over
time. It was consolidated into the single `css/styles.css` file
described above.

In September 2026, the site went through a full content and visual
redesign: champsentertainment.com was split from champsdj.com into a
dedicated business-facing brand, several pages were cut, renamed, or
reframed around booking rather than the DJ persona, and the visual
design was overhauled. A component system replaced ad-hoc emoji-bulleted
text, the color/type/spacing system was written down, and the site moved
away from all-caps everywhere.
See **Branding Kit** below for the resulting design reference, and
**Website Redesign Project** for what's still open.

In December 2026 the site moved from hand-copied HTML pages to Eleventy,
with no visual or content changes (verified page by page against the old
version). See **How Pages Are Built**. Later that month the stylesheet
was rewritten mobile-first, the homepage was rebuilt around booking
(services with starting prices, reviews, photos, how booking works, FAQ
teaser), the Reviews page folded into the homepage (`/reviews.html`
redirects to `/#reviews`), and the "Why choose / We are booking" blocks
repeated on every service page became one shared closing section.

Also in December 2026: per-page share images; WebP photos with phone
crops and automatic image dimensions; Font Awesome replaced by inline
SVGs; a gold "Get a quote" button in the top bar; the blog feed; the
homepage video trimmed to 13 seconds; sitemap dates generated from git;
56 unused images and videos removed (owner-approved); and an SEO pass on
titles, descriptions and the old redirect pages.

At the end of December 2026 all of the copy was rewritten to sound more
personal, and headings moved from sentence case to title case. See
**Writing Style**.

## Branding Kit

A reference for colors, type, spacing, and component patterns, taken
from `css/styles.css`. Check here before making new design decisions.
**This documents champsentertainment.com
only.** champsdj.com is being left alone for now and gets its own pass
once the business-site work here is finished.

**Sister brand:** champsdj.com is Champs' separate artist-facing site
(mixes, releases, live sets). The two look related (dark
backgrounds, a gold accent, cards, a display and body font pairing) but
they aren't identical. champsdj.com is more energetic and nightlife-coded,
and this brand is calmer and more premium.

### Color

There is one dark theme and no light mode.

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0a0a08` | Page background |
| `--bg-raised` | `#131310` | Card/panel background (pricing cards, review cards, FAQ items, contact form, highlight cards) |
| `--gold` | `#C8A700` | Primary accent: headlines, links, active nav, button borders, card borders. **This exact value matches the logo image assets.** Do not substitute champsdj.com's gold (`#d8bb1b`), which is different on purpose. |
| `--gold-bright` | `#e8c400` | The "premium tier" glow, used on the `.pricing-card.premium` variant (currently the Total Package tier on weddings.html) to make the highest-priced option stand out with a glow and a "Deluxe" badge. The "Most Popular" tier uses the plain gold `.featured` badge. |
| `--ink` | `#f5f2e6` | Primary text, a soft off-white (don't use pure `#fff`) |
| `--ink-dim` | `#b8b39f` | Secondary/muted text: captions, review locations, form disclaimers |
| `--line` | `#2a2a20` | Borders and section dividers |
| `--danger` | `#c0392b` | Contact form error message |

The original site switched section backgrounds to solid gold on scroll.
That's gone. Every section now uses `--bg` with a thin `--line`-colored
top border. If you want a color accent between sections again, use
`--bg-raised`, which is much less jarring.

### Typography

Two typefaces, both loaded from Google Fonts (see the single `<link>`
in the base layout's `<head>`):

- **Bricolage Grotesque** (weights 600–800): the display face, used
  for `h1`, `h2`, `h3`, and short UI text (pricing card names, service
  and feature card titles).
- **Public Sans** (weights 400–600): the body face, used for
  paragraphs, list items, form fields, review quotes, and FAQ answers.

Why this pairing: Bricolage Grotesque has some character but still looks
grown-up. The old font, Nunito, looked soft and bubbly at large bold
sizes, close enough to Comic Sans MS to hurt a premium wedding business.
Public Sans is clean and easy to read at paragraph size. The pair has a
similar feel to champsdj.com's Archivo Black/Oswald, so the two sites
look related even though the fonts are different.

**Casing:** see **Writing Style** below. All caps is only for small UI
text such as nav links and the top-bar button, and CSS does the
uppercasing. Never use it for headings.

**Type scale:**

| Style | Font | Size (phone → 769px+) | Weight |
|---|---|---|---|
| Hero headline (`.hero-title`) | Bricolage Grotesque | 32px → 60px | 700 → 800 |
| Other h1 | Bricolage Grotesque | 40px → 50px | 700 → 800 |
| Section headline (h2) | Bricolage Grotesque | 32px | 700 |
| Subsection (h3) | Bricolage Grotesque | 24px | 700 |
| Paragraph (`--text-lead`) | Public Sans | 20px | 400 |
| Card text, FAQ answers | Public Sans | 15–16px | 400 |
| Small/caption | Public Sans | 14px | 400 |

### Writing Style

- **Title case for headings:** hero titles, `h2`/`h3`, card and package
  names, page and post titles, and video titles. "More Than a Playlist,"
  "How to Book & Next Steps." Small words (a, an, the, and, or, of, in,
  on, to, for, from, with, vs.) stay lowercase unless they come first or
  last.
- **Sentence case for everything else:** buttons, links, list items, form
  labels, photo captions, and FAQ questions.
- **Voice:** "we" on the homepage, service pages, and FAQ. "I" on the
  About page and wherever Champs is telling his own story or giving his
  own opinion in the blog. Write the way he'd say it to a client.
- **No em dashes.** Use a period, comma, colon, or parentheses. En dashes
  are fine for ranges ($400–$900, 21–50 miles).
- **Skip the AI phrasing:** "it's not X, it's Y," "more than just," stacked
  sentence fragments, and filler like "seamless," "elevate," "tailored,"
  "unforgettable," or "actually." The "More Than a Playlist" and "More
  Than Just Music" headings stay.
- **Spelling:** dance floor, glow sticks, livestream, upfront, nu-disco.
  On the site, use the Oxford comma.
- Never edit the wording of a client review.

### Alignment

The rule: **content-heavy text is left-aligned; short copy stays
centered.**

- Left-align: paragraphs of prose (About page narrative, service
  descriptions), FAQ answers, review quotes, list items.
- Stay centered: hero taglines, section intro lines (`.section-lead`),
  short CTAs/buttons, card names inside a centered card grid.

A consistent left edge is what your eye anchors to across multiple
lines. Centered paragraphs make your eye hunt for the start of each new
line, which gets tiring after a sentence or two. Headlines, buttons, and
pull quotes are short enough that centering them works fine.

### Spacing & Radius

Custom properties in `:root`, so use the variable rather than a raw
pixel value:

| Token | Value | Usage |
|---|---|---|
| `--space-1` | 8px | Tight internal gaps (icon-to-text, list item padding) |
| `--space-2` | 16px | Component-internal spacing (card gaps, form field gaps) |
| `--space-3` | 24px | Grid gaps between cards |
| `--space-4` | 40px | Spacing between related content blocks within a section |
| `--space-5` | 56px | Section padding (top/bottom) |
| `--gutter` | 12px | Side padding on phones |
| `--measure` | 700px | Max line length for paragraphs |
| `--content` | 900px | Container width |

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | 8px | Buttons, FAQ accordion items |
| `--radius-md` | 12px | Cards: pricing cards, review cards, blog cards, highlight cards, contact form card |
| `--radius-img` | 10px | Photos and video embeds |

### Component Patterns

All defined in `css/styles.css`, all built on the tokens above:

- **Pricing card** (`.pricing-card` / `.pricing-grid`): name, price,
  feature checklist, CTA. Supports a `.featured` variant (plain gold
  border + "Most Popular" badge) and a `.premium` variant (glowing
  `--gold-bright` border + "Deluxe" badge, for the highest-priced tier),
  plus a `.pricing-grid-2` variant for 2-item layouts.
- **Buttons** (`.btn` + `.btn-primary` solid gold or `.btn-outline`,
  grouped in a `.btn-row`): the main calls to action ("Check your
  date"). `.pricing-card-cta`, `.review-btn` and the top-bar
  `.contact-btn` are older, component-specific buttons.
- **Service card** (`.service-card` / `.service-grid`): homepage
  services with icon, starting price and link.
- **Steps** (`.steps`): numbered "How Booking Works" list.
- **Photo grid** (`.photo-grid`, `.photo-grid-2`): cropped 4:3 event
  photos with captions. Web-sized copies live in `Images/web/` (`home-*.webp`).
- **Trust list** (`.trust-list`, `.trust-strip`): short facts with gold
  icons (under the homepage hero and in the booking CTA).
- **Review card** (`.review-card` / `.review-grid`): large gold star
  rating, name, location, quote with a gold left-border accent.
- **FAQ accordion** (`.faq-item` / `.faq-question` / `.faq-answer`):
  gold-bordered, question background flips to solid gold with black
  text when expanded, answer stays in the card's normal dark coloring,
  chevron rotates 180° on open/close.
- **Blog card** (`.blog-card` / `.blog-grid`): the blog landing
  page's post cards.
- **Check list** (`.check-list`): plain checkmark list, replacing
  emoji ✅ bullets.
- **Highlight card** (`.highlight-card`): wraps each Event Highlights
  entry.
- **Contact card** (`.contact-card`): wraps the contact form.

### Assets

Logo images live in `Images/` in this repo
(`Champs_Ent_Logo_Gold_social2_transparent.png` and variants). There's no
separate asset library, so this is the only copy.

### Icons

Font Awesome Free 6 (CC BY 4.0), inlined as SVGs at build time by the
`icon` shortcode, so only the icons in use are sent and no icon font
or CDN stylesheet loads. The owner decided to stay with Font
Awesome and not commission custom icons.

## Website Redesign Project (Planning as of September 2026)

Everything below is what's still open. Settled work is summarized in
**History** above and reflected in **Branding Kit**; this list only
shows unfinished checklist items, unresolved questions, and anything
still undecided.

### champsentertainment.com: Content Changes

- [ ] **Swap the club hero video for wedding footage. Shelved for now**
      until there's photo or video from a wedding Champs has played.
      **Next source:** the videos from a recent wedding, once the owner
      has edited them. The dance floor was busy, but few still photos were
      taken. Pull stills from the video for the homepage photo grid and a
      Highlights wedding entry, and cut a 10–15s muted loop for the hero
      (see Hero Videos). Until then, keep the club footage. Don't use
      stock wedding footage: people recognize it, and it would hurt the
      trust the rest of the site is building. One strong photo from a
      wedding would also work as a placeholder.

### Remaining Order of Operations

1. Hero video/photo swap, once wedding footage or photos are available

### Outstanding Notes and Open Questions

- **2027 reminder:** when a new press kit PDF is generated,
  `src/static/presskit.html`'s redirect target and canonical (and the
  direct link from champsdj.com's Book section) all need updating to the
  new filename/URL.

