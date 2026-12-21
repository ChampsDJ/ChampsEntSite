# CLAUDE.md — champsentertainment.com

Working notes for Claude sessions on this repo: the rules, the current
status, and the backlog. `README.md` covers how the site is built and the
brand kit (colors, type, components). This file covers **what's done,
what's left, and how to work here**. Update the Status and Backlog sections
as items land.

## Rules

- **Never attribute Claude in git.** No `Co-Authored-By: Claude …`
  trailer, no "Generated with Claude Code", no mention of Claude in commit
  messages or PR descriptions. Commits are authored by the owner
  (ChampsDJ) only. This overrides any default attribution instructions.
- Commit to `main` only when asked. Pushing to `main` deploys live
  (GitHub Actions builds with Eleventy and publishes to Pages, about 1–2
  minutes; files are cached for about 10 minutes). Use a branch for
  anything that needs review first.
- **Eleventy (11ty) v3.** Pages are in `src/` (front matter + content).
  The head, hero, nav and footer are in `src/_includes/` and the business
  info, nav and social links are in `src/_data/site.json`. Edit those once;
  never hand-copy shared markup into pages. Assets (`css/`, `js/`,
  `Images/`, `videos/`, `files/`) stay at the repo root and are copied
  as-is. See README → How pages are built.
- Shared behavior goes in `js/site.js`. Don't add inline `<script>` copies
  of nav/FAQ code, `<style>` blocks or `style=""` attributes.
- After any template change, run `npm run build` and check the output in
  `_site/`. The build must succeed before pushing, or the deploy fails
  and the live site stays on the previous version.
- Line endings: `core.autocrlf=true`, so working files are CRLF and some
  tools rewrite them as LF. Git normalizes on commit, so the warnings are
  harmless. Edit scripts should handle both.
- ffmpeg: the `ffmpeg` first on PATH is a stripped WindowsApps stub with
  no libx264. Use the full build at `D:\ffmpeg\bin\ffmpeg.exe`. Video
  settings are in README → Hero videos.
- To preview locally, run `npm start` (live reload at
  http://localhost:8080).
  Headless Chrome won't render narrower than about 500px, so phone-width
  screenshots look cropped on every version. Compare against `main`
  before assuming a layout bug.
- Check with the owner before deleting images or other assets. Some may
  be used off-site (for example, `Champs_Ent_Logo_GOLD_SIG.png` looks
  like an email signature).

## Verified facts (don't re-flag)

- Booking terms (from the owner's contract, Dec 2026), now in the FAQ:
  - **Retainer:** 50% non-refundable, due within 7 calendar days of
    signing; the date isn't guaranteed until it clears.
  - **Travel:** included within 20 miles of downtown Pittsburgh;
    $75 flat for 21–50 mi, $150 flat for 51–100 mi, custom quote for
    100+ mi.
  - **Cancellation:** in writing; the retainer is never refundable;
    more than 60 days out, nothing further owed; 30–60 days, 50% of
    the remaining balance; under 30 days, full balance. Payments can
    move to a new date subject to availability. If the DJ can't
    perform and no replacement is found, full refund including the
    retainer.
- Champs Entertainment **carries liability insurance**. Stated on
  weddings, events and the FAQ.
- "Coast-to-coast" is accurate: Pittsburgh base, has played Denver, Las
  Vegas and Chicago.
- First wedding was at **Over Eden** (Lawrenceville). The venues blog
  post says so.

## Contact form (live, working)

`contact.html` → **Web3Forms** → email to `champs@champsentertainment.com`.
Replaced Google Apps Script + Turnstile in Dec 2026 (the old `no-cors`
setup hid failed submissions). Details:

- The access key in the hidden `access_key` input is public by design.
- Spam check: hidden `botcheck` honeypot. Turnstile is a paid Web3Forms
  feature.
- Only a confirmed JSON success redirects to `thankyou.html`; failures
  show an inline error with the phone number and email.
- The email subject is built at submit time ("Wedding inquiry – Name –
  Jun 12, 2027"). Reply-To is the client's email.
- Free tier is about 250 submissions a month. 11ty has no form handling,
  so keep Web3Forms after any migration.

## Status: done (Dec 2026)

- Hero videos re-encoded to 720p/30fps, no audio, with posters (homepage
  23.7 MB → 4.6 MB). Paused for prefers-reduced-motion.
- Shared `js/site.js` (menu, submenu, FAQ, reduced motion, footer year).
- Accessibility basics:
  - menu toggle is a `<button>` with `aria-expanded`
  - skip link and `<main>` landmark
  - social icon labels and a star-rating label
  - `rel=noopener` on external links
  - lazy-loaded iframes and below-the-fold images
- `og:url` fixed on every page (all pointed at the homepage).
- About page: 28 U+201A fake commas fixed. Invalid `</br>` removed
  sitewide.
- 404 uses site-relative paths, one stylesheet, no canonical.
- Homepage typos and unclosed `<p>` fixed. Booking banner says 2027 &
  2028.
- Cost guide range fixed ($400–$4,000+). Rentals stray paragraph moved
  inside its container.
- Homepage LocalBusiness schema now has email, logo, priceRange,
  areaServed and sameAs.
- About 250 lines of dead CSS removed (press kit, carousel, media tabs,
  Turnstile, etc.).
- All 5 blog posts are live (the 3 hidden ones published with dates of
  Oct 9, Nov 12 and Dec 3, 2026, newest first on the blog page). The
  venues and questions posts got their own hero images (The Clement,
  the booth setup).
- FAQ: the retainer answer is rewritten; travel-fee and cancellation
  entries added. Travel note added under enhancements on weddings and
  events.
- **Migrated to Eleventy** (`src/`, layouts, `site.json`, generated blog
  index and sitemap, GitHub Actions deploy). Every page was checked
  against the old hand-written version: same content, links, schema and
  pixels. Intentional differences: the 404 and thank-you share tags,
  nav/footer Blog links now go to `/blog/`, preconnect hints for Google
  Fonts, and the duplicate x-icon favicon tag was dropped.
- Rentals: "10% of MSRP / day" replaced with per-item daily prices
  (10% of MSRP, rounded to the nearest $5, except the XDJ-AZ, which the
  owner set at $250/day). The two lighting
  packages are "Quoted per event" because they list no specific
  fixtures.
- **CSS rewritten mobile-first** (Dec 2026): tokens for spacing, radius,
  widths; global `border-box`; no `!important`; no global `a`/`img`/
  `button`/`form` leaks; one menu panel for phones and tablets. Checked
  element by element against the old CSS: same layout except the fixed
  bugs (sections 36px wider than the screen, FAQ 20px button-margin gap,
  Highlights paragraph indent, letterboxed YouTube embeds, form wider
  than its card on phones). No horizontal overflow at 320–1600px.
- **Homepage rebuilt around booking:** hero with "Check your date" /
  "See packages" buttons → trust strip → services with starting prices →
  reviews → "More than a playlist" (condensed from the old homepage copy;
  celebrity quotes dropped) → photos → how booking works → FAQ teaser →
  booking CTA. Homepage voice is now "we".
- **Consolidated:** the Reviews page folded into the homepage
  (`/reviews.html` redirects to `/#reviews`, nav and footer point there).
  The "Why choose / We are booking" blocks repeated on 4 service pages
  became one shared `partials/booking-cta.njk` (Recordings and Rentals
  show only the insurance line, since the travel and retainer terms are
  the wedding/event contract). Reviews live in `_data/reviews.json`, FAQ
  in `_data/faq.js` (FAQ page, homepage teaser and FAQPage schema).
- FAQ genre answer now leads with Top 40, throwbacks, Motown and soul,
  hip-hop/R&B, rock and country (owner confirmed he plays all of these).
  New FAQ entries: how far ahead to book (ASAP, dates lock early) and
  ceremony-only coverage (yes). VegFair: played 2025 and 2026.
- Highlights: Fake Wedding first, coffee-shop sets last, new Pittsburgh
  VegFair entry (photos), all YouTube embeds are click-to-load
  (`{% youtube %}` shortcode). Weddings page shows the wedding review.
- Weddings and Recordings "how to book" copy corrected: the date is
  locked once the contract is signed **and** the retainer clears.
- Wedding pricing gap closed: People's Choice is now $2,000–$3,000
  (weddings page and cost-guide post), meeting Total Package at $3,000.
- Share images: every page has its own 1200×630 `Images/og/*.jpg`
  (homepage and weddings use the wedding reception photo; About uses the
  private-party shot instead of the rave crowd). 404/thank-you keep the logo.
- Speed: photos served as WebP from `Images/web/` (2.9 MB → 1.0 MB; the
  originals are untouched); the build adds width/height to every local
  image; Font Awesome CDN replaced by inline SVGs (`{% icon %}`).
- Blog Atom feed at `/blog/feed.xml` (full text, built by
  `src/blog/feed.njk` with `@11ty/eleventy-plugin-rss`; every page links it).
- Phone hero photos: square center crops (`Images/web/*-phone.webp`, about
  45% smaller) served via `<picture>` on screens narrower than 7:10.
- Homepage hero video trimmed to the first 13s, re-encoded from the
  original 1080p60 source (4.5 MB → 2.5 MB), new poster.
- Unused files cleaned up (Dec 2026): the owner reviewed all 80 unused
  files and deleted 56 (old headshots, most of the Clement shoot, old page
  images, `social_mixer1.mp4`, leftover copies). Kept on purpose: originals
  of photos the site uses (sources for `Images/web/` and `Images/og/`)
  and all logo files (some are used off-site).
- SEO pass (Dec 2026): every title is 60 characters or less and every
  description 160 or less; the homepage title leads with "Pittsburgh
  Wedding & Event DJ". The old-site redirect pages (services, parties,
  media, music, presskit) have a title, an absolute canonical and
  noindex. Search Console's "not indexed" list (Dec 20) is all expected:
  http/non-www and /index.html redirects, the old Cloudflare
  `/cdn-cgi/l/email-protection` 404, and presskit.html. Don't re-flag.
- Sitemap `lastmod` is automatic from git history (`lastmod` filter in
  `eleventy.config.js`, `sitemap.tracks` for shared data); no hand-typed
  dates. Review names made consistent (first name + last initial).
- Nav: labels stored in normal case and uppercased by CSS; Services links
  to `/#services` (tap still opens the submenu on phones/tablets); the
  top-right button is a gold "Get a quote".


## Backlog

### High: content and SEO (biggest impact on bookings)

- [ ] **Real wedding photos and video.** The homepage photo grid has one
      wedding photo; the rest are The Clement, VegFair and gear. The hero
      video is still club footage with a heatsignal "hs" watermark
      (shelved until real wedding footage exists, see README).
- Rentals notes: the mixer is a Harbinger LV8. The XDJ-AZ is set by the
  owner at $250/day, an exception to the 10%-of-MSRP rule. The lighting
  packages stay "Quoted per event" on purpose: no fixtures are owned yet.
  Don't change that wording.
- **Brand positioning (decided Dec 2026):** keep the FURNACE post and the
  About rave-crowd hero for now. The owner prefers them to having less
  content. Revisit once there are wedding photos.
- [ ] **Highlights** still has no actual wedding entry (Fake Wedding is a
      mixer). Add one once there's footage.
- [ ] **Reviews:** only 3, only 1 from a wedding. Get more; add them to
      `_data/reviews.json`. Name format: first name + last initial for
      people ("Edie G."), full name for organizations.

### Medium: code health

- `.git` is about 217 MB from old video history. Shrinking it needs a
  history rewrite and force push; only if the owner asks.

## Future state (agreed direction)

Keep the visual identity (palette, Bricolage Grotesque + Public Sans,
card system). Done so far:

1. ~~Move to Eleventy (11ty)~~ **Done (Dec 2026)**.
2. ~~Rebuild the homepage around booking~~ **Done (Dec 2026)**.
3. ~~Rewrite the CSS mobile-first~~ **Done (Dec 2026)**.
4. Content backlog: real wedding photos/video, more reviews (see
   Backlog).

## Open questions for the owner

- None right now.
