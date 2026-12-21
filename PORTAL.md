# PORTAL.md — Champs client planning portal (design doc)

A living design doc for a client planning portal: one place where a couple
logs in, answers questions about their music and their wedding-day
timeline, and the DJ turns those answers into track lists and a full
run-of-show. Update this file as decisions are made; add a line to the
**Iteration log** at the bottom each time.

**Status:** idea / discovery. Nothing is built. This is iteration 1.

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

## Build vs. buy (undecided)

Off-the-shelf tools already exist for this, such as **Vibo** (music
planning for DJs) and **DJ Event Planner** (forms, timelines, clients).
Features and prices aren't verified yet. The DJ company the owner just
worked with very likely uses one of these or something similar.

| | Buy (off-the-shelf) | Build (custom) |
|---|---|---|
| Time to start | About a day | Weeks |
| Cost | Monthly fee | Hosting only; free tiers cover a business this size |
| Branding | Their product's look | Champs' look, at e.g. `plan.champsentertainment.com` |
| Fit | Their workflow | Exactly the owner's workflow |
| Upkeep | Theirs | Some ours: it holds clients' personal details, so it needs real logins and a database. That's more involved than the static website. |

**Recommendation (iteration 1):** first find out what the other DJ uses.
If it fits, use it. If it doesn't, we'll know exactly what to build.

### If we build: technical notes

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
- Exact stack: to be decided after discovery.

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

- What does the other DJ company use, and what did the owner like about
  it?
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
