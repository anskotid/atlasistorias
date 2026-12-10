# Rules for a new story

These rules are for a session that builds another historical event as a scrolling map, in the same style as «1821». Read them all before you start. Where a rule says "ask", ask the user and wait for the answer.

Each story lives in its own folder (`1821/` for the first one), and its records in `docs/<story>/`. Paths like `data/events.js` or `index.html` below are inside the story's folder. Section 10 covers the home page.

## 1. What the site is

- It is for schools and the general public in Greece. Every visible word is in Greek.
- Each story is a scrolling map: the reader scrolls through cards, and the map follows them.
- All stories share one look and one way of working. Inside that system, each story changes only what its subject needs (section 6).
- Facts come first. The page shows only what has been confirmed. Anything that is disputed or legendary is either labelled as such or left out.

## 2. Before you build: agree on scope with the user

Settle these with the user first:
- the start and end of the story, and whether there is an epilogue (1821 runs from the Φιλική Εταιρεία in 1814 to the state in 1832, with Όθων in 1833 as the epilogue);
- the date convention, which follows what Greek schools teach for that period (section 3);
- the 15–30 events to include.

The user writes in English and wants Greek content. Ask before any download, purchase, or account creation. Commit only when asked, and push only when asked. The site ships only to GitHub Pages: no artifact copies. Check work on a local server (section 8).

## 3. Facts and sources (the core rule)

- **Two independent sources for every fact.** This covers every sentence of every card, every date, every place, every fort change, and every coloured area of the map.
  - Wikipedia counts as at most one of the two, and only when it cites a real source.
  - Two pages that copy each other count as one source.
- **Facts with only one source** are left out of the page and listed as "left out" in the docs. Never keep a single-source fact because it "everyone knows it". Ask the user if it matters.
- **Numbers** (army sizes, casualties, ships):
  - Use a number only when two sources agree.
  - Otherwise give the range the sources give, as «κατά τις πηγές από … έως …», or leave it out.
- **Tradition:**
  - A disputed event gets `trad:true` on the card. The card then shows the «Κατά την παράδοση» box, and its text says «σύμφωνα με την παράδοση».
  - A disputed detail inside a card is written as «σύμφωνα με την παράδοση».
  - Never invent quotes or last words.
- **Dates:** use the dates Greek schools teach.
  - For the 1800s that means the Julian calendar, 12 days behind the Gregorian in the 19th century. Convert Gregorian dates from foreign sources.
  - Some events are taught in Gregorian, for example Navarino and the London Protocol. Keep those as taught and note them in the docs.
  - Where sources disagree on the day, show the range (e.g. «20–22 Ιουνίου 1824»).
  - If the sources disagree too much, give the month only.
- **Good sources**, roughly in order:
  - the school textbooks (ΙΕΠ, at ebooksdl.cti.gr);
  - histories written at the time (for 1821: Τρικούπης, Finlay, Gordon, all public domain);
  - Ιστορία του Ελληνικού Έθνους;
  - Ίδρυμα Μείζονος Ελληνισμού (fhw.gr);
  - Υπουργείο Εξωτερικών;
  - ΓΕΣ/ΔΙΣ;
  - Britannica;
  - peer-reviewed articles.
- **Keep a record of everything:**
  - `docs/<story>/sources.md`: the short names of the sources, and one row per event, fort, border and zone, with status ✓ (confirmed) or ✎ (corrected) and what changed.
  - `docs/<story>/cards.md`: every fact of every card with its two sources, plus the facts left out.
- **Research in parallel:** split the events into 3 batches of about 9 and give one subagent each. Write the brief once in a file. [research-brief.md](1821/research-brief.md) is the one used for 1821 and works as a template. Each subagent returns JSON with `text`, `why`, `sources`, `claims` (each claim with two sources), `dropped`, and `issues`. Then review every card yourself before it goes in.

## 4. Card content

One entry per event in `data/events.js`:

| Field | Content |
|---|---|
| `id`, `y`, `date`, `place`, `lon`, `lat` | `date` as taught, in words («23 Μαρτίου 1821»); `lon`/`lat` checked against a map |
| `cat` | the category (section 6) |
| `title` | short, in Greek, no full stop |
| `text` | 3–4 sentences, 60–95 words: what led to the event, how it went, the outcome |
| `why` | 1–2 sentences, 20–40 words, shown under «Γιατί έχει σημασία»: what changed because of it |
| `src` | the short names shown on the card, school textbooks first («Ιστορία ΣΤ′ Δημοτικού · Τρικούπης · Finlay») |
| `people` | the main people only |
| `trad` | only for a disputed event (section 3) |
| `inset` / `offmap` | only when the place is off the main map |
| `moves` | arrows for armies, fleets, retreats and people fleeing: `who` (a side of `OWNER`), `kind` (`army`, `fleet`, `retreat`, `flight`), `via` (points), optional `label`. A line runs only through places the card names, or in a direction it states; record each in the «Κινήσεις» section of `cards.md` |
| `thread` | a key of `THREADS`: the events of one army, fleet or person, joined in order on the map; record it in «Κινήσεις» too |

Writing style:
- plain modern Greek that a Γ′ Γυμνασίου student can read;
- neutral, with no heroic adjectives and no superlative that a source doesn't use;
- present tense for the story;
- no em dashes;
- violence against civilians on any side is stated plainly when two sources support it.

No images for now. The user removed the image slot. Add images only if the user asks, and then only public-domain works from Wikimedia Commons, after the user approves the download.

## 5. The map

- **Coastlines:** Natural Earth 10m, public domain, built with `tools/build_land.py`.
- **Control zones per phase** (`data/regions.js`, `PHASES`):
  - A region is coloured only when two sources agree on who held it in that phase.
  - Mixed, contested, or single-source areas stay uncoloured.
  - Zones are soft and blurred. The legend says they are approximate.
- **Region outlines:**
  - Never draw outlines by hand.
  - Build them from today's municipalities, using geoBoundaries ADM3 (CC0) and `tools/build_regions.py`, and say on the page that today's borders stand in for the historical ones.
  - If the story needs other units, find a documented boundary dataset and ask before downloading it.
- **Treaty borders** follow the treaty text (from the Υπουργείο Εξωτερικών or the treaty itself). The legend says the line is approximate.
- **Forts and key towns** (`data/forts.js`):
  - Each has a starting owner and dated changes of owner. Each change needs two sources.
  - The fort icons show exactly who held each place, so the zones are allowed to be approximate.

## 6. What changes per story (and nothing else)

- the map area and the camera for each event;
- **the sides and their colours:** `OWNER` in `data/forts.js`, plus the zone colours and legend rows in `drawTerritory`.
  - Pick colours per story. Colour must never suggest good or bad.
  - Keep red and blue only where they fit the story.
- the categories (`COL`, `LBL` in `index.html`). For example, a political crisis may need "Διπλωματία" instead of "Ναυτική επιχείρηση".
- the year headings (`YT`), the hero title and subtitle, and one accent colour if the story needs to be told apart on a home page.

Everything else stays the same:
- fonts, card layout and parts, rail, legend behaviour, scroll logic, the mobile «Περισσότερα»;
- the source line, the «Κατά την παράδοση» box, the dark style with the 3D tilt.

If you improve any of these, make the same change in 1821, or tell the user which story now differs.

## 7. Behaviour that must keep working

- **Scroll sync** (`pickSection` in `index.html`): the map shows the card the reader is reading. It must never show the next or previous one.
  - After any change to layout or cards, run the scroll harness (section 8).
  - Year headings must still activate.
- **Phones (≤820px):**
  - A closed card shows 4 lines of text and «Περισσότερα». Opening it shows the rest of the text, the people, «Γιατί έχει σημασία» and the sources, and the button becomes «Λιγότερα».
  - The closed card must leave the map visible. Check this at 375×812.
  - The legend is compact and opens with a tap.
- **Desktop:** at 1400×900 a card should fit on screen. Only a card with a tradition box may run a little longer.
- **Reduced motion** is respected (`prefers-reduced-motion`).

## 8. How to check your work

Before you show the user anything:
- **Desktop and phone:** serve the folder with `python3 -m http.server` and use the built-in browser.
  - Desktop: 1400×900 and 1280×800.
  - Phone: the mobile preset at 375×812.
  - Measure card heights with JavaScript, and look at screenshots.
- **Headless Chrome quirks:**
  - it won't go below about 500px wide, so put the page in a 390px iframe served over http;
  - `--virtual-time-budget` doesn't run `requestAnimationFrame`, so use `--timeout` for anything that scrolls;
  - a page opened from `file://` can't be scripted from a parent page.
- **Scroll harness:** step through the whole page and confirm that the active card and the map's event always match. That should give 0 mismatches, including on fast flicks.
- **Every phase of the zones:** take one screenshot per phase and check that there are no stray red or blue slivers along the coasts.
- **Report it as it is:**
  - Say exactly what you checked.
  - Say what you could not check.
  - List any rule that is still broken, such as a single-source detail kept on purpose.

## 9. Lessons from 1821

- Outlines drawn by hand looked fine but couldn't be defended. Use documented data from the start.
- A "two sources" check finds real errors in many cards: wrong dates, a wrong person, the wrong commander. Plan time for it.
- A flex label with `white-space:nowrap` can overlap its neighbour. Let labels wrap, or give them their own line.
- A longer card text breaks the phone layout unless it is clamped. Check on a phone after any change to the text.

## 10. The home page

The home page (`index.html` at the root) lists the stories on a map of Greece. Choosing one plays the dive: the map tilts and zooms into the story's point, the page fades to the sea blue `#0c1d30`, and the story opens from that colour.

When the story is ready, and not before:
- Add it to `stories.js`: `id`, `label`, `path`, `title`, `years`, `from`/`to`, `where`, `blurb`, `facts`, and the `lon`/`lat` of its point. The home page has no placeholders, so a story goes in only when it is finished.
- Keep the counts in `facts` true to the story (for 1821: 26 events, 10 forts).
- Copy from `1821/index.html` into the story's page:
  - the `atlas-dive` script in `<head>` (the arrival, with its `pagereveal` listener);
  - the `#veil` div and the `.home` link «← Άτλας Ιστορίας» at the top of the hero;
  - the «home link» CSS block, the `.home` rule in the phone media query, and the reduced-motion rules;
  - the click handler on `.home` at the end of the script, with the story's own id in `atlas-return`.
- The arrival must feel continuous. Where the browser has cross-page view transitions (Chrome, Edge, Safari 18.2+), `@view-transition{navigation:auto}` and the `pagereveal` listener (class `vt`) let the dive's last frame dissolve straight into the story, with no veil. Elsewhere the sea-blue veil stays on until the map is first drawn (the `go` class, two frames after the first draw), then fades. Copy both, with the `vtout`/`vtin` keyframes. Never run heavy work on the main thread at load: 1821 builds its relief in a worker (`reliefPaint`), and anything slow goes in a worker or waits until after the arrival.
- Add the story's own scripts to `prefetch` in `stories.js`, so the home page fetches them ahead and the story draws as soon as the dive lands. Use the same Google Fonts URL as the other pages, so the fonts are already cached.
- If the story's point falls outside the home map's box (lon 19.3–29.3, lat 34.8–41.85), ask the user before changing the home map.
- `assets/greece.svg` is built by `tools/build_home_map.py` from `1821/data/land.js`.
- Check the dive, the arrival and the way back on desktop and phone, and with reduced motion (only a short fade).
