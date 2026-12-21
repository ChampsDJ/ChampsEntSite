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
  like an email signature). A local keep-or-delete review page (thumbnails +
  "Copy my choices") worked well for this in Dec 2026.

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

## Owner decisions (don't change without asking)

- **Pricing:** weddings: Party Starter $1,200–$2,000, People's Choice
  $2,000–$3,000, Total Package $3,000–$4,000+ (no gaps). Events from
  $600 (custom quotes). Recordings from $195/hr. Rentals from $10/day.
- **Rentals:** per-item daily prices are 10% of MSRP, rounded to the
  nearest $5; the XDJ-AZ is $250/day (owner's exception). The mixer is a
  Harbinger LV8. Both lighting packages stay "Quoted per event": no
  fixtures are owned yet. Don't change that wording.
- **Brand positioning:** keep the FURNACE post and the About rave-crowd
  hero for now; the owner prefers them to having less content. Revisit
  once there are wedding photos.
- **Hero video:** keep the club footage (with the heatsignal "hs"
  watermark) until real wedding footage exists. No stock footage.
- **Genres:** Top 40, throwbacks, Motown and soul, hip-hop/R&B, rock and
  country are all confirmed. Ceremony-only bookings: yes.
- **Reviews:** first name + last initial for people ("Edie G."), full
  name for organizations.
- **Kept on purpose:** originals of photos the site uses (sources for
  `Images/web/` and `Images/og/`) and every logo file.

## Status: done (Dec 2026)

**Platform**
- Migrated to Eleventy (`src/`, layouts, `site.json`, GitHub Actions
  deploy). Every page was checked against the old hand-written version.
- CSS rewritten mobile-first: tokens, global `border-box`, no
  `!important`, no global element leaks, one menu panel for phones and
  tablets. Checked element by element against the old CSS; no horizontal
  overflow at 320–1600px.
- Shared `js/site.js`: menu, submenu, FAQ, click-to-load YouTube,
  reduced motion, footer year.
- Data files: reviews in `_data/reviews.json`, FAQ in `_data/faq.js`
  (FAQ page, homepage teaser and FAQPage schema).

**Pages and content**
- Homepage rebuilt around booking: hero with "Check your date" / "See
  packages" → trust strip → services with starting prices → reviews →
  "More than a playlist" → photos → how booking works → FAQ teaser →
  booking CTA. Voice is "we".
- Reviews page folded into the homepage (`/reviews.html` redirects to
  `/#reviews`). One shared `partials/booking-cta.njk` closes the
  homepage and service pages (Recordings and Rentals show only the
  insurance line).
- Booking terms, travel fees and cancellation policy are in the FAQ
  (plus how far ahead to book and ceremony-only coverage). "How to book"
  copy: the date locks once the contract is signed **and** the retainer
  clears.
- All 5 blog posts are live. Highlights: Fake Wedding first, VegFair
  (2025 and 2026), coffee-shop sets last; YouTube embeds load on click.
- Nav: gold "Get a quote" button; Services links to `/#services` (a tap
  opens the submenu on phones and tablets); labels uppercased by CSS.
- Contact form on Web3Forms (see above).

**Speed**
- Photos are WebP in `Images/web/` (2.9 MB → 1.0 MB); hero photos have
  square `*-phone.webp` crops for phones (about 45% smaller).
- The build adds width/height to every local image.
- Font Awesome CDN replaced by inline SVGs (`{% icon %}`).
- Hero videos are 720p/30fps with no audio; the homepage video is
  trimmed to 13s (2.5 MB). Paused for prefers-reduced-motion.
- Unused files cleaned up: the owner reviewed 80 and deleted 56.

**SEO**
- Every page has its own share image (`Images/og/*.jpg`), a title of 60
  characters or less and a description of 160 or less. The homepage
  title leads with "Pittsburgh Wedding & Event DJ".
- Sitemap `lastmod` is automatic from git history (the `lastmod` filter
  in `eleventy.config.js`; `sitemap.tracks` for shared data). The deploy
  checks out full history for it.
- Blog Atom feed at `/blog/feed.xml`, linked from every page.
- Old-site redirect pages (services, parties, media, music, presskit,
  reviews) have a title, an absolute canonical and noindex.
- Search Console "not indexed" list (Dec 20) is all expected:
  `http`/non-`www`/`/index.html` redirects, the redirect pages, the old
  Cloudflare `/cdn-cgi/l/email-protection` 404, and presskit.html. Don't
  re-flag. The owner was asked to request reindexing of the main pages
  and resubmit the sitemap (Dec 20).

## Backlog

### High: content (biggest impact on bookings)

- [ ] **Zach and Edie's wedding videos** (the owner is editing them):
      pull stills of the dance floor from the video frames (few photos
      were taken), use them in the homepage photo grid and a new
      Highlights wedding entry, and cut a 10–15s muted hero loop to
      replace the club footage. Consider a wedding share image too.
- [ ] **Reviews:** only 3, only 1 from a wedding. Get more; add them to `_data/reviews.json`.
- [ ] Check Search Console → Performance in early 2027 for "Pittsburgh
      wedding DJ" queries after the title changes.

### Low: code health

- `.git` is about 217 MB from old video history. Shrinking it needs a
  history rewrite and force push; only if the owner asks.

## Future state (agreed direction)

Keep the visual identity (palette, Bricolage Grotesque + Public Sans,
card system). Done so far:

1. ~~Move to Eleventy (11ty)~~ **Done (Dec 2026)**.
2. ~~Rebuild the homepage around booking~~ **Done (Dec 2026)**.
3. ~~Rewrite the CSS mobile-first~~ **Done (Dec 2026)**.
4. Content: real wedding photos/video and more reviews (see Backlog).
5. **Client planning portal: Champs Planner** (music selections +
   wedding-day timeline, replacing the Google Forms). In progress in its
   own private repo, ChampsDJ/champs-planner (F:\Apps\champs-planner),
   which holds the design doc `PORTAL.md`. Work on the planner happens
   there, not here.

## Open questions for the owner

- None right now.
