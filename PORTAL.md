# PORTAL.md — Champs client planning portal (design doc)

A living design doc for a client planning portal: one place where a couple
logs in, answers questions about their music and their wedding-day
timeline, and the DJ turns those answers into track lists and a full
run-of-show. Update this file as decisions are made; add a line to the
**Iteration log** at the bottom each time.

**Status:** building the working prototype (see **Build plan and
progress**). The clickable mockup is the design spec for every screen.
Current iteration: 5.

**Privacy rule for this file:** this repository is public. Never put
client names, contact details or anything from a real wedding in here;
describe structure only, with made-up examples.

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

### Music: first ideas (iteration 1; see Discovery findings)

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

### Timeline: first ideas (iteration 1; see Discovery findings)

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

## Discovery findings (iteration 3)

Inputs reviewed (kept off the repo; they contain client data): the
owner's **Reception Music Selections** Google Form, **8 "Wedding
Timetable" PDFs** from the DJ company he worked with in fall 2026 (the
model he wants to match), and **his own timeline** for one wedding
(written last minute).

### The model output: "Wedding Timetable"

- **Header block:** couple's names, day and date, venue (and state), the
  couple's colors.
- **One table:** Time | Activity | Comments. Only main blocks have a
  time; smaller moments sit beneath them in order with no time.
- **The "DJ Set Up" row doubles as the logistics card:** vendor contacts
  (venue coordinator, planner, photographer, videographer, photobooth,
  officiant), guest count, uplight color, where the DJ sets up, and where
  the speech mic/speaker goes.
- **Other vendors' times are included** (photographer arrives/leaves,
  first look, portraits), so the DJ knows the whole day, not just the
  reception.
- **Sections seen across the 8:** vendor arrivals and getting-ready;
  ceremony (seating music, processionals for family / wedding party /
  partner entrance, officiant remarks, recessional with an exact start
  point); cocktail hour (location, music vibe); invite guests to sit /
  line up the wedding party; intros (parents, including divorced parents
  introduced separately with escorts; flower girls / ring bearers;
  wedding party as a group, individually or in pairs, each group with
  its own song; maid/matron of honor and best man; the grand entrance
  with a song, where in the song to enter, and the exact announcement
  wording); first dance; cake cutting; toasts and speeches (ordered
  speakers with role and pronunciation; a blessing); dinner (plated,
  buffet or stations; music vibe; table release; rounds); announcements
  (cookie table, guest book, centerpieces, late-night snacks,
  afterparty); group photos and the "epic photo"; parent dances (any
  pairing, including surprise and sung dances); anniversary dance;
  dollar dance (songs, who holds the money/line); bouquet toss; running
  of the rounds; the dance-floor brief; last song (and how, e.g. "big
  circle"); private last dance; DJ tear down.
- **Pronunciation next to every announced name,** e.g. "Smith (SMITH)".
- **Play instructions on every song:** whole song, fade at 3:35, start
  at 0:49, end at 1:23, enter at the 2nd chorus, instrumental/clean/
  specific version or remix, a mashup ("song A into song B").
- **The dance-floor brief:** vibes (free text), genres (a checklist:
  oldies, Motown, MTV 80s, 90s, 2000s, 2010s, disco, funk/soul, Latin,
  clean hip-hop, R&B…), share of guests over 55, line dances yes/no and
  which, do-not-plays, guest requests yes/no, dedications (e.g. a song in
  memory of someone).
- **Open items are marked in place** ("Song?"), so the DJ can see what's
  still missing.

### The owner's current Google Form (16 questions)

1. Cocktail hour and dinner vibe (genres, artists, playlist links, tracks)
2. Shout-outs before the wedding party intros (names and relations)
3. Bridesmaids intro: songs, names, group/individual/paired
4. Groomsmen intro: same
5. Grand entrance song (required)
6. First dance song (required)
7. Bride's parent dance: song, name, relation
8. Groom's parent dance: same
9. Speech givers' names (mic at the head table)
10. Other special moments and songs (bouquet, garter, anniversary, money dance)
11. Must play, 10–15 (playlist link recommended)
12. Play if possible, 100–150 (playlist link recommended)
13. Do not play: genres, artists, tracks
14. Private last dance song
15. Children present? (clean versions / originals anyway / no)
16. Guest requests? (with the policy: never play the do-not-play list)

**Keep from the form** (strong, and partly missing from the model):
the cocktail/dinner vibe, the must-play and play-if-possible lists with
limits, the private last dance, the clean-versions question, and the
requests policy wording.

**Missing from the form** (present in the model): vendor contacts, guest
count, colors and uplighting, pronunciations, song play instructions,
the age mix, line dances, a genre checklist, dinner style, an
announcements list, a ceremony section, the last song, and the
divorced-parents and escort details. It also assumes a bride and a
groom with one parent dance each.

**The owner's own timeline:** the right skeleton (times, moments,
speakers, parent dances, notes) but no vendor/logistics block, no
pronunciations, no play instructions and no dance-floor brief.

### Design decisions from discovery

- **The main output copies the timetable format:** header, then Time |
  Activity | Comments, branded for Champs.
- **People are entered once** (name, pronunciation, role, relation) and
  reused in intros, dances, speeches and photos: fix a pronunciation
  once, it's fixed everywhere.
- **Inclusive by default:** each partner picks their own title and
  announcement wording; parent and special dances are any pairing of
  people, not fixed "father-daughter / mother-son" slots.
- **Songs carry play instructions** (start/fade/end times, version,
  whole song) and can be marked "still deciding", which shows as an open
  item.
- **Times are anchors, not math:** main blocks get a time and moments
  are ordered beneath them, as in the model. (This replaces the
  iteration 1 idea of auto-shifting durations; that can come later if
  it's wanted.)
- **Start from a template:** a new event is pre-filled with the usual
  sections in the usual order; the couple fills in and reorders.
- **Who fills in what (owner confirmed):** the DJ owns the event details
  (setup and tear-down times, uplighting, where the DJ sets up, mic
  placement) and the final times; the couple owns the people, songs, the
  dance-floor brief and **the vendor list** (iteration 4: they know every
  vendor's name and number, the DJ often doesn't). Both can edit
  anything, and the DJ has the final say.

## Draft data model (iteration 3)

A first sketch in SQL terms (it would be PostgreSQL on Supabase; types
simplified). Every table except `songs` has an `event_id`, which is
what row-level security uses to keep each couple to their own event.

| Table | What it holds | Key columns |
|---|---|---|
| `events` | One wedding/event | date, venue name/address, start/end, guest count, colors, uplight color, DJ setup location, mic notes, status |
| `event_users` | Who can log in to the event | user, event, role (`couple`, `dj`, later `planner` view-only) |
| `people` | Everyone named anywhere | name, pronunciation, role label (e.g. "Maid of Honor"), relation, group (couple / family / wedding party / other) |
| `vendors` | Other vendors | type (venue, planner, photo, video, photobooth, officiant…), company, contact name, phone, email, arrival/departure |
| `songs` | Track catalog (shared) | title, artist, Spotify ID, explicit flag |
| `moments` | Each timetable row | sort order, time (optional = sub-item), kind (logistics, ceremony, intro, dance, speech, dinner, announcement, photo, custom), title, notes, song, play instructions (whole / start at / fade at / end at / version), status (done / still deciding), DJ-only note |
| `moment_people` | Who's in each moment | moment, person, order, pairing (for intros in pairs) |
| `song_lists` | Must play / play if possible / do not play | list type, song **or** free text (an artist, genre or playlist link), note |
| `preferences` | The dance-floor brief and policies | cocktail vibe, dinner vibe, dance vibes, genres, share over 55, line dances OK + which, children present / clean versions, guest requests |
| `notes` | DJ's running notes | author, text, private (yes/no) |

**Outputs from this model:**
- **Wedding Timetable** (PDF/print): header + all `moments` in order
  with their people (and pronunciations), songs and play instructions.
- **Track lists:** must play, play if possible, do not play, and a
  **cue list** of every special-moment song in running order with its
  play instructions. Formats for rekordbox and Spotify to be confirmed.

## Build plan and progress (iteration 5)

**The spec:** this document (decisions, data model) plus the clickable
mockup (https://claude.ai/artifact/1WS4dk6jeMEhH3SxtuYQna) for every
screen, its sections, wording and look. Build to them; when the build
needs to differ, record why here first.

**Where things live:**
- App code: private repo ChampsDJ/champs-planner, at F:\Apps\champs-planner.
  React + Vite (decided iteration 5: most common, best Supabase guides,
  builds to plain files that free hosts serve).
- Database and logins: Supabase project "Champs Planner", East US
  (us-east-1), free tier. Data API on; new tables are **not** exposed to
  the app automatically (each migration grants access explicitly); row-
  level security is on for every new table automatically.
- The app's URL and publishable key are public by design (in
  `.env.example`); secrets never go in the repo or the chat.
- Planned address: plan.champsentertainment.com.

**Steps** (✅ done, ⬜ to do):
1. ✅ Private repo; Supabase project created (owner).
2. ✅ App skeleton (React + Vite, Champs colors and fonts, logo favicon);
   Supabase CLI linked; connection confirmed end to end with a throwaway
   `todos` table (the app reads it; writes are refused), then dropped.
3. ⬜ Build the database from the **Draft data
   model**, with row-level security so each couple sees only their own
   event and the DJ sees all.
4. ⬜ Logins: magic link for couples, an account for the DJ.
5. ⬜ DJ's "New event" screen, entering what's known from booking
   (names, date, venue, times), so the couple's portal opens pre-filled.
   Champs pre-filled as the first vendor.
6. ⬜ Couple's portal, per the mockup: welcome/progress, your people,
   your vendors, big moments, music lists, dance floor, review and send.
   Answers save as they type.
7. ⬜ DJ view, per the mockup: events list, timetable, track lists and
   cue list, details and vendors, notes.
8. ⬜ Song search (Spotify, through an Edge Function so its secret stays
   server-side); exports: printable timetable and track list files
   (rekordbox format checked against the owner's setup).
9. ⬜ Hosting plus one DNS record for plan.champsentertainment.com
   (owner); a weekly ping so the free project doesn't pause; a nightly
   backup export to Google Drive.
10. ⬜ Test with a fake wedding end to end; fix what feels off.
11. ⬜ First real couple: Jack and Keighley (wedding July 3, 2027), in
   their hands by spring 2027.

**Working rules for database changes:**
- Every change is a migration file in `supabase/migrations/`, committed
  to the repo.
- Check the file's contents before previewing (a preview lists files by
  name only; an empty file once went through this way, see iteration 5).
- Preview with `npx supabase db push --remote --dry-run`, describe the
  change to the owner in plain terms, and push only after his OK.
- Without `--remote`, CLI commands target a local database (none exists
  here).

## Open questions

- What does the other DJ company use for timelines, and what did the
  owner like about it?
- One combined questionnaire, or music and timeline as two sections the
  couple can do at different times?
- Should the Champs timetable keep the model's look closely, or be
  restyled in the Champs brand (dark/gold on screen, clean on paper)?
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
- **Iteration 3 (Dec 2026):** discovery. Reviewed the owner's music Google
  Form, 8 model timetables from the DJ company he worked with, and his
  own timeline. Recorded the timetable structure, what the form has and
  lacks, design decisions (people entered once, inclusive roles, songs
  with play instructions, time anchors instead of auto-shifting) and a
  draft data model. Owner confirmed who fills in what (DJ: logistics and
  final times; couple: people, songs, brief; DJ has the final say).
  Next: mock up the couple's questionnaire and the DJ's view.
- **Iteration 4 (Dec 2026):** clickable mockup made (a private design
  canvas: https://claude.ai/artifact/1WS4dk6jeMEhH3SxtuYQna). Couple's
  portal: welcome/progress, your people (with pronunciations), your
  vendors, big moments (song search, play instructions, still deciding),
  music lists, dance floor, review and send. DJ view: events list,
  timetable in the model format (private notes toggle), track lists and
  cue list, event details and vendors, notes. Owner feedback: loves it;
  the **couple fills in vendors** and the DJ can edit them; the **real
  logo** goes top left (added). Champs is **pre-filled as the first
  vendor** on every event (DJ & MC, business phone), so couples never
  type it in. **Contact names are real full names only** (no nicknames
  or stage names), including the owner's own.
- **Iteration 5 (Dec 2026):** building started. Working name Champs
  Planner; private repo ChampsDJ/champs-planner; Supabase project (East
  US, free tier; Data API on, explicit grants, RLS on by default); React +
  Vite chosen; CLI linked; connection confirmed (read works, writes
  refused). One mistake: the first migration was pushed empty (the
  command creating it stalled before the SQL was written); it changed
  nothing, is labeled in the repo, and the rule "check the file before
  previewing" was added. Owner asked that this doc and the mockup be
  followed as the spec and kept current: added **Build plan and
  progress**. Next: drop the test table, then the real database.
