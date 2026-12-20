# Champs Entertainment Website

Website for Champs Entertainment LLC, a Pittsburgh, PA DJ and event
entertainment business. Live at https://www.champsentertainment.com

## Tech stack

Static site built with [Eleventy (11ty)](https://www.11ty.dev/) v3: plain
HTML, CSS and vanilla JS, with templates so the shared header, nav, footer
and `<head>` live in one place. No frontend framework. GitHub Actions
builds the site on every push to `main` and deploys it to GitHub Pages
(`.github/workflows/deploy.yml`). The custom domain is in `src/static/CNAME`.

```
npm install      # once
npm start        # local preview with live reload → http://localhost:8080
npm run build    # production build → _site/
```

## Project structure

```
/
├── src/                       Everything that gets rendered
│   ├── _data/site.json          Business info (name, phone, email, address),
│   │                              nav + footer links, social links
│   ├── _includes/
│   │   ├── layouts/base.njk      Page shell: <head>, hero, nav, footer
│   │   ├── layouts/post.njk      Blog post: base + Article schema + date line
│   │   └── partials/             topbar (nav), footer, LocalBusiness schema
│   ├── index.html, about.html, weddings.html, events.html, recordings.html,
│   │   rentals.html, gallery.html (Event Highlights), reviews.html,
│   │   faq.html, contact.html, thankyou.html, 404.html
│   │                            Each is front matter + the page's own content
│   ├── blog/
│   │   ├── index.njk             Blog landing page, generated from the posts
│   │   └── *.html                One file per post
│   ├── sitemap.njk             Generates sitemap.xml
│   └── static/                 Copied to the site root untouched: CNAME,
│                                 robots.txt, and redirect stubs for old URLs
│                                 (media, music, parties, presskit, services)
├── css/styles.css             Single site-wide stylesheet (see below)
├── js/site.js                 Shared behavior: nav menu, submenu, FAQ
│                                accordion, reduced-motion, footer year
├── Images/  videos/  files/   Assets, copied to the site as-is
├── eleventy.config.js         Build config (passthrough copies, filters,
│                                posts + sitemap collections)
└── .github/workflows/deploy.yml
```

`_site/` (build output) and `node_modules/` are git-ignored.

## How pages are built

Every page in `src/` is **front matter + content**. The layout supplies
the rest: the `<head>` (meta, Open Graph, canonical, schema), the hero
with the nav, the footer and the script tag. Example:

```yaml
---
layout: "layouts/base.njk"
title: "Weddings | Pittsburgh, PA Wedding DJ Packages & Pricing"
description: "…"                 # meta + og + twitter description
permalink: "/weddings.html"      # URLs keep their .html names
navActive: "weddings"            # key from site.json nav to highlight
hero:
  type: "image"                  # or "video" (src + poster)
  src: "/Images/wedding_reception_cocktail_hour.jpg"
  alt: "…"
heroTitle: "Weddings"
heroSubtitle: "…"                # optional
sitemap: { order: 3, lastmod: "2026-02-15", changefreq: "monthly", priority: "0.9" }
---
<div class="container"> …page content… </div>
```

Other options: `noindex`, `canonical: false`, `ogImage`, `ogType`,
`richSchema` (homepage only). See the comment at the top of
`src/_includes/layouts/base.njk`.

- **Change the nav, footer, phone, email or social links:** edit
  `src/_data/site.json` once and every page updates.
- **Add a page:** copy the closest existing page in `src/`, change the
  front matter and content. Add a `sitemap:` block if it should be indexed.
- Use root-relative paths (`/Images/…`) in layouts. Page content can keep
  relative links, since every page keeps its original URL.
- All shared styling lives in `css/styles.css`. Don't add `<style>` blocks
  or inline `style=""` attributes.

## CSS architecture (`css/styles.css`)

One stylesheet, organized top to bottom as:

1. CSS variables (`:root`) — `--gold` (#C8A700) and `--bg`
2. Base/reset, typography (h1–h3, p, a)
3. Utility classes (`.text-gold`, `.text-muted`, `.mb-10`, etc.) — small,
   reusable one-off style helpers, used instead of inline `style=""`
   attributes
4. Layout (`.container`)
5. Hero/top nav (`.hero`, `.topbar`, `.navbar`, `.brand-logo`, etc.)
6. Content sections (`.alt-section` — the alternating-background content
   blocks used on every page, `.after-hero`)
7. Buttons (`.contact-btn`, `.review-btn`)
8. Contact form styles
9. Media embeds (YouTube/SoundCloud containers, used on gallery/music
   pages)
10. Press kit specific styles (carousel, tabs, booking buttons)
11. Footer
12. Blog landing page (`.blog-grid`, `.blog-card`)
13. Responsive breakpoints at the bottom: desktop (`min-width: 768px`),
    mobile (`max-width: 768px`), and a mid-range tablet breakpoint
    (`769px`–`1100px`) that collapses the nav into a hamburger earlier
    than a typical mobile breakpoint

The nav has a hamburger menu (`.menu-toggle`, a real `<button>`). All
shared behavior (menu, Services submenu, FAQ accordion, pausing hero
videos for reduced-motion users, the footer copyright year) lives in
`js/site.js`, loaded with `defer` on every page. Don't paste inline
`<script>` copies back into pages.

## Contact form

`contact.html` posts to [Web3Forms](https://web3forms.com), which emails
each inquiry straight to the inbox the access key was created for. No
backend or Google Apps Script involved.

- The access key lives in the hidden `access_key` input. It is public by
  design (it can only send to that one inbox), so it's fine in the repo.
- Spam protection is a hidden `botcheck` honeypot checkbox; Web3Forms
  drops any submission where it's ticked.
- The script reads Web3Forms' JSON response. Only a confirmed success
  redirects to `thankyou.html`; anything else shows an error with the
  phone number and email as a fallback, so a failed send is never hidden.

## Hero videos

Background videos are muted loops, so they're encoded without audio at
720p/30fps (H.264, `-crf 28`–`32`, `+faststart`), with a poster frame in
`Images/<name>_poster.jpg`. Keep new ones in the same range (a few MB at
most). With the full ffmpeg build:

```
ffmpeg -i in.mp4 -an -vf "scale=-2:720,fps=30" -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart videos/out.mp4
ffmpeg -i in.mp4 -vframes 1 -vf "scale=-2:720" -q:v 4 Images/out_poster.jpg
```

## The blog

- `src/blog/index.njk` builds the landing page from every post, newest
  first. Each card is one big link (thumbnail, date, title, excerpt, and a
  "Read More →" cue).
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

  That's it: the landing page, the sitemap and the schema all update on
  the next build.
- To keep a post written but unpublished, add `draft: true` to its front
  matter.

## SEO conventions

- Every page has a unique `title` and `description` in its front matter.
- Every page has exactly one `<h1>` (the hero title, from `heroTitle`) and
  uses `<h2>`/`<h3>` below it.
- The layout gives every indexable page a self-referencing canonical and a
  matching `og:url`. The blog landing page's canonical is `/blog/`.
- `404.html` and `thankyou.html` set `noindex` in their front matter (the
  404 also sets `canonical: false`).
- `sitemap.xml` is generated from each page's `sitemap:` front matter.
  Posts use their publish date as `lastmod` unless one is given, and the
  blog index uses the newest post's date. Bump a page's `lastmod` when its
  content changes meaningfully.
- `robots.txt` (in `src/static/`) allows all crawling and points to the
  sitemap.

## Image assets

Filenames are descriptive on purpose (e.g.
`wedding_reception_cocktail_hour.jpg`, `champs_basic_setup.jpg`) since
alt text and content were written to match. If you add new images, keep
that convention, it makes writing accurate alt text and future content
much easier.

## History

The site originally had CSS duplicated across a `<style>` block in every
individual HTML file, which had drifted out of sync between pages over
time. It was consolidated into the single `css/styles.css` file
described above.

In September 2026, the site went through a full content and visual
redesign: champsentertainment.com was split from champsdj.com into a
dedicated business-facing brand, several pages were cut, renamed, or
reframed around booking rather than the DJ persona, and the visual
design was overhauled — a real component system replaced ad-hoc
emoji-bulleted text, the color/type/spacing system was formalized, and
the site moved from all-caps everywhere to a deliberate casing rule.
See **Branding Kit** below for the resulting design reference, and
**Website Redesign Project** for what's still open.

In December 2026 the site moved from hand-copied HTML pages to Eleventy,
with no visual or content changes (verified page by page against the old
version). See **How pages are built**.

## Branding Kit

A reference for colors, type, spacing, and component patterns — built
directly from `css/styles.css`. Use this instead of re-deriving design
decisions from scratch each time. **This documents champsentertainment.com
only.** champsdj.com is being deliberately left alone for now — that
site gets its own pass once the business-site work here is finished.

**Sister brand:** champsdj.com is Champs' separate artist-facing site
(mixes, releases, live sets). The two intentionally share design DNA
(dark backgrounds, a gold accent, a real card system, deliberate type
pairing) without being visually identical — champsdj.com is more
energetic and nightlife-coded; this brand is calmer and more premium.

### Color

Single dark theme — this brand does not have a light mode.

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0a0a08` | Page background |
| `--bg-raised` | `#131310` | Card/panel background (pricing cards, review cards, FAQ items, contact form, highlight cards) |
| `--gold` | `#C8A700` | Primary accent — headlines, links, active nav, button borders, card borders. **This exact value matches the logo image assets.** Do not substitute champsdj.com's gold (`#d8bb1b`) — they're deliberately different. |
| `--gold-bright` | `#e8c400` | The "premium tier" glow — used on the `.pricing-card.premium` variant (currently the Total Package tier on weddings.html) to make the highest-priced option visually stand out with a glow effect and a "Deluxe" badge, distinct from the plain gold `.featured` badge used for "Most Popular." |
| `--ink` | `#f5f2e6` | Primary text — a soft off-white, not pure `#fff` |
| `--ink-dim` | `#b8b39f` | Secondary/muted text — captions, review locations, form disclaimers |
| `--line` | `#2a2a20` | Borders and section dividers |

A note on why sections don't flash gold anymore: the original site
alternated section backgrounds to solid gold on scroll. That's gone —
sections now use a single consistent `--bg`, separated by a subtle
`--line`-colored top border. If a color accent between sections is
ever wanted again, use `--bg-raised` for a raised-panel feel instead
of a jarring color swap.

### Typography

Two typefaces, both loaded from Google Fonts (see the single `<link>`
in the base layout's `<head>`):

- **Bricolage Grotesque** (weights 600–800) — the display face. Used
  for `h1`, `h2`, `h3`, and short punchy UI moments (pricing card
  names, quote-callout text).
- **Public Sans** (weights 400–600) — the body face. Used for
  paragraphs, list items, form fields, review quotes, FAQ answers —
  anything meant to be read rather than glanced at.

Why this pairing: Bricolage Grotesque has real character and
confidence without being playful (unlike the old Nunito, which read
soft and bubbly at large bold sizes — close enough to Comic Sans MS
that it undermined the "premium wedding business" positioning). Public
Sans is clean and highly legible at paragraph size without being a
generic default. Together they lean toward the same confident-modern
register as champsdj.com's Archivo Black/Oswald pairing, using
entirely different actual typefaces — the two sites read as siblings,
not clones.

**Casing:** headlines are sentence case, not ALL CAPS — "Wedding
packages," not "WEDDING PACKAGES." All-caps is reserved for small
structural UI text where it adds crispness without hurting legibility:
nav links, buttons, eyebrow/label text (e.g. a pricing card's "MOST
POPULAR" badge). At headline size, all-caps just shouts and is
measurably slower to read (capital letters remove the
ascender/descender shape cues your brain uses for fast word
recognition).

**Type scale:**

| Style | Font | Size | Weight |
|---|---|---|---|
| Hero headline (h1) | Bricolage Grotesque | 50px | 800 |
| Section headline (h2) | Bricolage Grotesque | 32px | 700 |
| Subsection (h3) | Bricolage Grotesque | 24px | 700 |
| Paragraph | Public Sans | 18px | 400 |
| Small/caption | Public Sans | 14px | 400 |
| Eyebrow label | Public Sans | 13px | 600 |

### Alignment

The rule: **content-heavy text is left-aligned; short copy stays
centered.**

- Left-align: paragraphs of prose (About page narrative, service
  descriptions), FAQ answers, review quotes, list items.
- Stay centered: hero taglines, the homepage's DJ quote-callouts,
  short CTAs/buttons, card names inside a centered card grid.

A consistent left edge is what your eye anchors to across multiple
lines — centered paragraphs make your eye hunt for the start of each
new line, which gets fatiguing past a sentence or two. Short, punchy
text (a headline, a button, a pull-quote) doesn't have that problem,
and centering it is a legitimate way to create visual focus rather
than a default applied out of habit everywhere.

### Spacing & radius

A small, deliberate scale rather than one-off pixel values:

| Token | Value | Usage |
|---|---|---|
| `space-1` | 8px | Tight internal gaps (icon-to-text, list item padding) |
| `space-2` | 16px | Component-internal spacing (card gaps, form field gaps) |
| `space-3` | 24px | Card padding, grid gaps between cards |
| `space-4` | 40px | Spacing between related content blocks within a section |
| `space-5` | 56px | Section padding (top/bottom) — the rhythm between major page sections |

| Token | Value | Usage |
|---|---|---|
| `radius-sm` | 8px | Buttons, FAQ accordion items |
| `radius-md` | 12px | Cards: pricing cards, review cards, blog cards, highlight cards, contact form card |

### Component patterns

All defined in `css/styles.css`, all built on the tokens above:

- **Pricing card** (`.pricing-card` / `.pricing-grid`) — name, price,
  feature checklist, CTA. Supports a `.featured` variant (plain gold
  border + "Most Popular" badge) and a `.premium` variant (glowing
  `--gold-bright` border + "Deluxe" badge, for the highest-priced tier),
  plus a `.pricing-grid-2` variant for 2-item layouts.
- **Review card** (`.review-card` / `.review-grid`) — large gold star
  rating, name, location, quote with a gold left-border accent.
- **FAQ accordion** (`.faq-item` / `.faq-question` / `.faq-answer`) —
  gold-bordered, question background flips to solid gold with black
  text when expanded, answer stays in the card's normal dark coloring,
  chevron rotates 180° on open/close.
- **Quote callout** (`.quote-callout`) — bordered top/bottom divider
  for the homepage's DJ quotes.
- **Blog card** (`.blog-card` / `.blog-grid`) — the blog landing
  page's post cards.
- **Check list** (`.check-list`) — plain checkmark list, replacing
  emoji ✅ bullets.
- **Highlight card** (`.highlight-card`) — wraps each Event Highlights
  entry.
- **Contact card** (`.contact-card`) — wraps the contact form.

### Assets

Logo images live in `Images/` in this repo
(`Champs_Ent_Logo_Gold_social2_transparent.png` and variants). No
separate asset library exists yet — this is the single source.

### Icons

Font Awesome, loaded via CDN — not a custom/owned icon set. Decided:
staying with Font Awesome. It's the standard, low-cost choice for a
business at this scale; commissioning custom icons would add real
cost and complexity for very little practical benefit here.

## Website Redesign Project (planning as of September 2026)

Everything below is what's still open. Settled work is summarized in
**History** above and reflected in **Branding Kit**; this list only
shows unfinished checklist items, unresolved questions, and anything
still undecided.

### champsentertainment.com — content changes

- [ ] **Hero video swap (wedding footage instead of club footage) —
      SHELVED for now**, pending real photo/video being available from an
      actual wedding he's played. Decision made: keep current club
      footage as placeholder in the meantime rather than substitute
      generic stock wedding footage — recognizable stock footage risks
      undercutting the "this is a real professional" trust the rest of
      the site is building. A single strong real photo (not necessarily
      video) is an acceptable lower-effort placeholder once available.

### Remaining order of operations

1. Hero video/photo swap — whenever real wedding footage/photos are
   available

### Outstanding notes and open questions

- **2027 reminder:** when a new press kit PDF is generated,
  `src/static/presskit.html`'s redirect target (and the direct link from
  champsdj.com's Book section) both need updating to the new
  filename/URL.

