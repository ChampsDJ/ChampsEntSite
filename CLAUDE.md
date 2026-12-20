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

## Backlog

### High: content and SEO (biggest impact on bookings)

- [ ] **The homepage doesn't sell.** It's about 600 words of prose with
      four celebrity DJ quotes, one photo, no reviews, no packages or
      pricing, and no CTA button in the hero. Target structure: hero with
      a "Check your date" CTA → packages snapshot → reviews → real event
      photos → how booking works → FAQ teaser → CTA. Voice switches
      between "I" / "we" / "my company"; pick one (probably "we" with a
      personal About page).
- [ ] **Pricing tiers overlap or leave gaps** (weddings): Party Starter
      $1,200–2,000, People's Choice $2,000–2,800, then a gap before Total
      Package at $3,000+.
- Rentals notes: the mixer is a Harbinger LV8. The XDJ-AZ is set by the
  owner at $250/day, an exception to the 10%-of-MSRP rule. The lighting
  packages stay "Quoted per event" on purpose: no fixtures are owned yet.
  Don't change that wording.
- [ ] **Brand positioning:** 1 of the 2 live posts is a rave recap
      (FURNACE), and the About hero photo is a rave crowd. Consider moving
      rave and club content to champsdj.com.
- [ ] **The Highlights page (`gallery.html`)** is still mostly coffee-shop
      and melodic-techno sets, not weddings, corporate or community
      events. Its 7 YouTube iframes would be better as
      click-to-load facades.
- [ ] **FAQ:** the genre answer leads with house, trance, techno, dubstep
      and D&B. Lead with Top 40, throwbacks, Motown and country for wedding
      clients. Still missing: how far ahead to book, ceremony coverage.
      (Retainer, travel and cancellation were added Dec 2026.)
- [ ] **Reviews:** only 3, only 1 from a wedding, name formats
      inconsistent. Get more and show them on the homepage and weddings
      page too.
- [ ] **og:image** is the logo on every page. Use a real photo per page,
      and each post's hero image for blog posts.
- [ ] `sitemap.xml` lastmod dates are stale (most still 2026-02-15).

### Medium: code health

- [ ] **CSS:**
  - `box-sizing: border-box` only applies at ≤768px, so desktop sections
    overflow. `overflow-x: hidden` on `html, body` hides that and breaks
    `position: sticky`.
  - Global rules leak everywhere: `a` 20px with margins, `img`
    max-width 90%, `button` grey hover, `form`/`input` styles.
  - Mobile `.brand-logo` is set to 80px, then overridden to 200px in the
    same block.
  - At exactly 768px, the desktop and mobile queries both match.
  - About 20 `!important`s.
  - `.alt-dark` is a no-op class.
  - `p` max-width + auto margins indent paragraphs inside
    `.highlight-card`.
- [ ] **README drift:** it documents spacing and radius "tokens" that
      aren't CSS variables, and a type scale (18px body / 50px h1) that
      doesn't match the CSS (20px / 60px).
- [ ] Inline `style="margin-bottom: 0px;"` remains in the blog posts.
- [ ] **Images:** photos saved as PNG (`champs_2026_headshot2.png` is
      566 KB); no WebP/AVIF, `srcset`, or width/height attributes, so
      pages shift as images load.
- [ ] All of Font Awesome is loaded for about 10 icons (switch to inline
      SVGs).
- [ ] **Unused files:** about 60 images (about 8 MB) and
      `videos/social_mixer1.mp4` (15 MB). Owner approval needed before
      deleting. `.git` is about 217 MB from the video history.
- [ ] Nav labels are typed in capitals ("ABOUT") instead of using CSS
      `text-transform`. The Services link is `href="#"`. The top-right
      CONTACT button duplicates the nav item; make it a gold "Get a quote"
      CTA instead.
- [ ] The homepage hero video has a heatsignal "hs" watermark. It's 30s
      long and could be trimmed to 10–15s to roughly halve its size.
      Shelved until real wedding footage exists (see README).

## Future state (agreed direction)

Keep the visual identity (palette, Bricolage Grotesque + Public Sans,
card system). Rebuild underneath:

1. ~~Move to Eleventy (11ty)~~ **Done (Dec 2026)**:
   - layouts and partials for the head, nav and footer
   - a posts collection generates the blog index and the sitemap
   - per-page front matter for title, description, og:image and canonical
   - URLs (`*.html`) unchanged

   Verified identical to the old site in content and pixels. Still to
   add: an RSS feed (`@11ty/eleventy-plugin-rss`).
2. **Rebuild the homepage** around booking (structure under High above).
3. **Rewrite the CSS mobile-first** from the existing tokens: real
   spacing and radius custom properties, global border-box, no global
   element leaks, no `!important`.
4. Then the content backlog: FAQ, reviews, Highlights, pricing clarity.

## Open questions for the owner

- Which unused images and videos are safe to delete?
- Move the FURNACE post and rave content to champsdj.com?
