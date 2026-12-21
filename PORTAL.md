# PORTAL.md — Champs client planning portal (design doc)

A living design doc for a client planning portal: one place where a couple
logs in, answers questions about their music and their wedding-day
timeline, and the DJ turns those answers into track lists and a full
run-of-show. Update this file as decisions are made; add a line to the
**Iteration log** at the bottom each time.

**Status:** discovery. Decided to build it ourselves. Nothing is built
yet. Current iteration: 2.

## Why

- Planning the couple's wedding-day timeline with them is a big part of
  the job. After working 8 weddings alongside a very organized DJ company
  (Dec 2026), the owner wants this process to be just as organized.
- Today it runs on Google Forms (one for music/song selections, one for
  the timeline). They work, but they look unprofessional next to the
  rest of the brand.
- Couples judge a DJ by the planning experience long before the wedding.
  A polished, branded portal is part of the product, not just admin.

## The end goal

1. The DJ creates an event.
2. The couple gets a login link and answers a few questions, at their
   own pace (save and come back later).
3. The DJ logs in, sees the answers, edits or changes them, and adds
   notes.
4. One button produces:
   - **track lists:** must plays, requests, do-not-plays (plus the
     special moments, below)
   - **the whole timeline** for the day

One portal (one login, one event) covers both halves.

## Two halves, one portal

The design requirements are similar (same login, same branded look, same
"couple answers → DJ reviews → export" flow), but each half handles very
different things.

| | Music | Timeline |
|---|---|---|
| What the couple enters | Must plays, requests, do-not-plays, special songs (entrance, first dance, parent dances, cake cut, last dance) | Ceremony and reception times, the order of events, names to announce, vendor contacts |
| What's hard about it | Matching typed song names to real tracks ("that Shania song" has to become a specific song) | Times depend on each other: if the ceremony starts late, everything after it shifts |
| What the DJ gets out | Track lists for the DJ software (rekordbox, for the Pioneer gear), plus a Spotify playlist for the couple | A run-of-show to print or share with the venue, planner and photographer |

### Music: first ideas

- Song search against a real catalog (e.g. Spotify) so every entry is a
  specific track, not free text. Free text stays available as a
  fallback.
- Lists: must play, play if possible, do not play, plus guest requests
  policy.
- Special moments, each with one song: grand entrance, first dance,
  parent dances, cake cut, bouquet/garter, last dance, and ceremony
  music if Champs is covering the ceremony (processional, recessional).
- Exports: a list the DJ can load into rekordbox, a Spotify playlist,
  and a printable list.

### Timeline: first ideas

- Start from a template of a typical wedding day (ceremony, cocktail
  hour, grand entrance, dinner, toasts, first dance, parent dances, cake
  cut, open dancing, last dance, send-off), then let the couple reorder,
  add and remove moments.
- A few fixed times anchor the day (e.g. ceremony start, dinner); other
  moments are durations, so when one time moves, the rest of the
  timeline updates.
- Announcements: names of the wedding party and how to pronounce them,
  for introductions.
- Vendor contacts: venue, planner/coordinator, photographer,
  videographer, caterer.
- Export: a clean run-of-show (print or PDF) to share with vendors.

### DJ view

- All events in one list, with how complete each couple's answers are.
- Edit anything the couple entered.
- Private notes the couple doesn't see.
- The one-button export described above.

## Build vs. buy: decided, build (iteration 2)

**Vibo** (music planning for DJs) is exactly the app the owner had in
mind; he used it at a DJ conference. It is well outside his price range,
so we build our own, with Vibo as the reference for the music side.
Other tools (e.g. DJ Event Planner) weren't evaluated. The comparison
below is kept for the record.

| | Buy (off-the-shelf) | Build (custom) |
|---|---|---|
| Time to start | About a day | Weeks |
| Cost | Monthly fee | Hosting only; free tiers cover a business this size |
| Branding | Their product's look | Champs' look, at e.g. `plan.champsentertainment.com` |
| Fit | Their workflow | Exactly the owner's workflow |
| Upkeep | Theirs | Some ours: it holds clients' personal details, so it needs real logins and a database. That's more involved than the static website. |

### Technical direction (iteration 2, proposed)

**Owner background:** no app development experience; real SQL Server
experience. Has Google Workspace (Drive). Claude writes the code; the
owner should be able to read the database and run his own queries.

**Rejected: SQL Server hosted on the owner's desktop.**
- It must be online 24/7 (couples fill things in late at night or
  while he's at a gig); Windows updates, outages and ISP hiccups would
  take the portal down.
- The bigger issue is security: the home network would have to accept
  connections from the internet, and bots scan for exposed SQL Servers
  constantly. He'd be the security team for clients' personal data, on
  his everyday PC.
- It solves only the easy part. Logins, password resets and "couple A
  can never see couple B" would all be custom work.

**Proposed: Supabase** (hosted PostgreSQL with built-in auth).
- Real SQL: SQL Server knowledge carries over (tables, joins, queries;
  some syntax differences).
- Built-in auth, including magic-link email for couples.
- Row-level security: access rules enforced in the database itself
  ("a couple reads only their own event"), so an app bug can't leak one
  couple's data to another. This is the key safety feature.
- Hosted: backups, patching and uptime are handled by Supabase.
- Free tier likely covers this business, with limits (free projects
  pause after a period of inactivity; backups are better on paid plans).
  Check current terms before launch; the paid plan is far below Vibo's
  price.

**Alternatives considered:**
- *Azure SQL Database:* closest to SQL Server and has a free offer, but
  auth and access rules would be separate work (the hardest, riskiest
  part).
- *Google Workspace (Sheets/Forms/AppSheet):* already paid for, but it
  looks like Google's product, not Champs' (the same problem as today),
  and handles song search and timeline math poorly.
- *Firebase:* solid, but not SQL, so the owner's experience doesn't
  transfer.

**Google Drive's role:** storing finished run-of-show PDFs and/or an
extra backup copy, not the live database.

**Proposed shape:** a web app at e.g. `plan.champsentertainment.com`
using the website's look, hosted on a free static/app host (Netlify,
Vercel or GitHub Pages) → Supabase for data and logins → Spotify search
for real tracks. Exact frontend tools to be decided.

### General technical notes

- The current website is static (Eleventy on GitHub Pages), with no
  logins or database. The portal would be a separate app, probably on a
  subdomain, keeping the website's visual identity (palette, Bricolage
  Grotesque + Public Sans, card system; see README → Branding Kit).
- It needs: secure login for couples (magic-link email is friendliest)
  and for the DJ, a database, and access rules so each couple sees only
  their own event.
- Privacy: names, phone numbers, emails and vendor details are personal
  data. Keep only what's needed, and decide how long to keep it after
  the wedding.
- Exact stack: Supabase proposed (above); frontend to be decided.

## Inputs needed (next step)

1. **The current Google Forms** (music and timeline). Easiest: in each
   form, three-dot menu → **Print** → save as PDF. Screenshots work too.
2. **A finished timeline from a past wedding**, in whatever form it was
   given to the couple or venue.
3. **Anything from the other DJ's process** that worked well: the tool's
   name, a sample timeline, screenshots.

With those: map every question and every output, define how timeline
times shift, then mock up the couple's view and the DJ's view before
building anything.

## Open questions

- What does the other DJ company use for timelines, and what did the
  owner like about it?
- Supabase confirmed as the database? (Proposed in iteration 2.)
- Which DJ software receives the track lists (rekordbox, something
  else)? In what format?
- Does the couple fill in one form, or several over time (e.g. music
  early, the final timeline 2–4 weeks out)?
- Can the planner or venue coordinator get a view-only link to the
  timeline?
- Events beyond weddings (parties, school dances): same portal, simpler
  questions?
- Reminders: should the portal email the couple when sections are due?

## Iteration log

- **Iteration 1 (Dec 2026):** idea captured. Goals, the music and
  timeline halves, the DJ view, build vs. buy, and the inputs needed.
  Waiting on the Google Forms, a sample timeline, and what the other DJ
  uses.
- **Iteration 2 (Dec 2026):** decided to build: Vibo is the reference
  but too expensive. Desktop-hosted SQL Server rejected (uptime and
  security). Proposed Supabase (hosted PostgreSQL + auth + row-level
  security); Google Drive for PDFs/backups only. Still waiting on the
  forms and a sample timeline.
