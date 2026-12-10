# Οι Περσικοί Πόλεμοι, για παιδιά: design

Approved by the user on 2026-12-10.

## Intent

An elementary-school teacher (the user's mother-in-law) said that 1821 and 1912 suit readers over 15. Younger children learn and stay focused with pictures and short videos, and need less 3D. This is the first story of a kids' format for Άτλας Ιστορίας: the Persian Wars, for Δ′ Δημοτικού (ages 9–10, where the textbook «Στα αρχαία χρόνια» teaches them).

It is used **by a teacher in front of the class, on one classroom screen**: in her classroom a 16:9 TV driven by a Windows PC. YouTube plays on the school network. The teacher steps through it; the class looks, listens, talks, watches a short video now and then, and answers a few questions at the end. One lesson is about 45 minutes.

The user chose layout B from the mockups (`.superpowers/brainstorm/…/kids-story.html`): the map fills the left half of the screen; the picture, text and word box sit on the right.

**Changed on 10 December 2026, after the user's first look:** «less text, bigger media, the words will be mostly given by the teacher». Event screens now show the year and title on top, the map and the picture side by side at the same size (752×590 each), and one line under them (one sentence, 12 words or fewer). No word box and no «Κατά την παράδοση» box on event screens, and no teacher's sheet: the teacher uses her own textbook. Video screens keep their word box. Where this section and the ones below disagree, this paragraph wins.

## Goals, non-goals, anti-goals

Goals:
- Each screen can be understood in a few seconds from across a classroom: one picture, one map view, 2–3 short sentences.
- The map stays central (it is a map site): every event card shows where it happened, with arrows for armies and fleets.
- One picture on every event card; 3–4 short videos at points where a video teaches better than a picture.
- A teacher can drive it with a mouse, a board pen, a keyboard or a presentation clicker.
- The facts rule of the site still holds: two sources for every fact; legends labelled.

Non-goals for this first story:
- Phones. The page targets classroom screens and desktop; tablets in landscape should work, phones are not designed for.
- Scrolling. This format moves screen by screen.
- Control zones and forts (the 1821/1912 `PHASES` and `forts.js`).
- Scores, accounts, saving answers, teacher notes, audio narration, printable worksheets.
- Changes to 1821 or 1912.

Anti-goals (a failure even if it works):
- Greeks as heroes and Persians as villains. Persians are described as a large, organised empire; the text stays neutral, as in the other stories.
- A legend shown as fact (Pheidippides' run, «Μολών λαβέ», "only 300").
- Ancient army sizes repeated as fact. Herodotus' figures for Xerxes' army are rejected by modern historians, so the page says «πολύ μεγάλος στρατός» and gives no number unless two modern sources agree.
- Any request to YouTube or another video host before the teacher presses ▶.
- A dark page that washes out on a projector.

## Approaches

1. **A shared kids' engine in `kids/` (CSS + JS) and the story as data in its own folder** (picked). The engine reads a list of screens and draws them; a second kids' story (for example 1821 for kids) only adds a folder of data.
2. Copy `1912/` and restyle it. Rejected: the scroll engine, the dark 3D map, and the card layout would all change, so almost nothing would be reused and the copy would fight the code.
3. A "kids mode" switch inside the existing stories. Rejected: doubles every card's text in one page, and the existing pages scroll rather than step.

The 1912 design rejected a shared engine for the adult stories, because it meant rewriting 1821. Here there is nothing to rewrite, so sharing from the start is cheap.

## Files

- `kids/kids.css`, `kids/kids.js`: the engine (stage, screens, map, navigation, video, quiz).
- `persikoi/index.html`: loads the engine and the story data.
- `persikoi/data/screens.js`: every screen, in order.
- `persikoi/data/map.js`: the land path, generated.
- `persikoi/img/`: the approved pictures.
- `tools/build_kids_map.py`: builds `map.js` from `1821/data/land.js` (Natural Earth, already in the repo, which reaches lon 29.9 and so covers Sardis and the Hellespont). No new download.
- `tools/check_kids_story.mjs`: data check, like `check_story.mjs`.
- `docs/persikoi/sources.md`, `docs/persikoi/cards.md`: as for the other stories.
- `docs/persikoi/media.md`: every picture and video, with its source, author, licence, and the date it was approved.
- `docs/new-kids-story.md`: the rules for the next kids' story, written from what this one teaches.

## The stage

- Every screen is designed at 1600×900 and scaled to fit the window, letterboxed in the paper colour. The target is a 16:9 TV, so no separate 4:3 layout. On Windows with display scaling the window is often 1536×864 or 1280×720: still 16:9, scale 0.96 or 0.8.
- Light palette: paper `#fbf7ee`, ink `#1f2a37`, sea `#cfe8f5`, land `#f6ecd2`, accent `#b8412e`. Fonts as on the rest of the site (Noto Serif Display, Inter, self-hosted).
- Minimum text size on the stage: 22px (labels, captions), 27px or more for card text.
- No 3D tilt. Motion is limited to the map gliding to the next view (about 0.7 s) and arrows drawing in. `prefers-reduced-motion` makes both instant.

## Screens

The story is a list of screens of these kinds:

| Kind | What it shows |
|---|---|
| `intro` | title, a 2-sentence lead, an overview map, a clickable timeline of the events, «Ξεκινάμε ▶» |
| `event` | year and title on top; map (left) and picture with caption and credit (right), the same size; one line under them (see the change above). Before the change: layout B, map (left), picture, date, title, text, optional word box, optional «Κατά την παράδοση» box |
| `video` | a large ▶ box with title, source and length; a "look for this" question and a word box beside it |
| `quiz` | one question, three answers, «Δείξε την απάντηση» reveals the right one and a one-sentence reason |
| `end` | what came after (epilogue) and «Ξανά από την αρχή» |

The top bar shows the story title, one dot per screen (the current one larger; dots are clickable) and the count «3 / 22».

### Proposed events (10, plus epilogue)

Draft for research; dates as the Δ′ Δημοτικού and Α′ Γυμνασίου textbooks give them, years only, π.Χ.

| # | Event | Year |
|---|---|---|
| 1 | Οι Ίωνες επαναστατούν (Μίλητος, Σάρδεις· βοήθεια από Αθήνα και Ερέτρια) | 499–494 |
| 2 | Η μάχη του Μαραθώνα | 490 |
| 3 | Ο Θεμιστοκλής πείθει τους Αθηναίους να φτιάξουν στόλο (Λαύριο) | 483–482 |
| 4 | Ο Ξέρξης περνά τον Ελλήσποντο | 480 |
| 5 | Θερμοπύλες | 480 |
| 6 | Αρτεμίσιο | 480 |
| 7 | Οι Αθηναίοι αφήνουν την πόλη· οι Πέρσες καίνε την Ακρόπολη | 480 |
| 8 | Η ναυμαχία της Σαλαμίνας | 480 |
| 9 | Η μάχη των Πλαταιών | 479 |
| 10 | Η μάχη της Μυκάλης | 479 |
| end | Μετά τον πόλεμο: η Δηλιακή Συμμαχία, η Αθήνα ξαναχτίζεται | 478 and after |

Order of the whole lesson (about 21 screens): intro, events 1–10 with 3 video screens between them (for example after 2, 3 and 8), end, 5 quiz screens.

Research may merge, split or drop events (for example fold Αρτεμίσιο into Θερμοπύλες, or drop an event that lacks two sources). The revised list goes back to the user once, for sign-off, before any screen is written. *(builder's call)*

## Card text

- 2–3 sentences, 25–45 words, sentences of 15 words or fewer, present tense, plain words a 9-year-old reads aloud.
- Title of 5 words or fewer. Date as year only («490 π.Χ.»); a season only where two sources agree.
- Word box: at most one word per card, from a short glossary kept in `screens.js` (τριήρης, οπλίτης, φάλαγγα, στενό, σατράπης…).
- «Κατά την παράδοση» box: at most one per card, worded «Δεν ξέρουμε σίγουρα αν έγινε έτσι…».
- Deaths stated plainly and briefly, with no detail of injuries.
- The Greek side is labelled «Έλληνες σύμμαχοι»: many Greek cities sided with Persia (for example Thebes at Plataea), and the cards say so where it matters.
- No «Γιατί έχει σημασία» line on event cards; what changed is carried by the next card and the end screen.

## Facts and sources

The rule of `docs/new-story.md` section 3 holds, adapted to antiquity, where Herodotus is often the only ancient witness:
- A fact needs two sources: an ancient author (Herodotus, Thucydides, Plutarch, Aeschylus' «Πέρσες» for Salamis) and a modern work that accepts it (the Δ′ Δημοτικού and Α′ Γυμνασίου textbooks, Ιστορία του Ελληνικού Έθνους vol. Β′, Britannica, peer-reviewed work), or two modern works.
- Where modern historians doubt the ancient account, the card either uses `trad` or leaves the detail out.
- Research as before: three parallel batches, a brief in `docs/persikoi/research-brief.md`, claims with two sources each, then a review of every card.

## Map

- Same projection as the home page (lon 19.3–29.3, lat 34.8–41.85, x scaled by cos 38.3°), generated land path, flat and bright, with a soft line along the coasts.
- Each screen sets a view (`view: [lonCenter, latCenter, widthInDegrees]`); the map glides between views.
- Labels are drawn at a fixed screen size, whatever the zoom: the screen's own places in bold, plus anchors (Αθήνα, Σπάρτη) when in view. The current event's place gets the accent dot.
- Arrows use the 1912 `moves` format (`who`, `kind`: `army` | `fleet` | `retreat`, `via` as lon/lat points, optional `label`), with a ship or helmet icon. The same rule holds: a line runs only through places the card names, or in a direction it states.
- Two sides: Έλληνες σύμμαχοι in blue `#2563c9`, Πέρσες in orange `#d9822b`. Neither suggests good or bad.
- No shaded empire or city-state areas (they would need documented outlines); the intro labels «ΠΕΡΣΙΚΗ ΑΥΤΟΚΡΑΤΟΡΙΑ» in Asia Minor.

## Pictures

- One per event card, about 720×300 on the stage, with a short caption and a credit line (author, licence).
- From Wikimedia Commons. Public domain or CC0 first. CC BY or CC BY-SA only with the credit line, and only after the user agrees to that licence.
- I propose a list (one candidate per card, with its Commons page and licence); the user approves each one before anything is downloaded. Approved files are resized to 1600px at most, saved as WebP in `persikoi/img/`, and recorded in `docs/persikoi/media.md`.
- Reconstructions (for example the Olympias trireme) are captioned as reconstructions.

## Videos

- 3 videos of 3 minutes or less each (about 10 minutes of a 45-minute lesson), in Greek, suited to ages 9–10. A longer video is cut with start and end times. *(builder's call)*
- I propose a shortlist (title, channel, length, start and end time, why it fits); the teacher approves each one. YouTube is confirmed to play at her school, so YouTube comes first (channels of educational or public bodies preferred); Φωτόδεντρο or ΕΡΤ Αρχείο only if their embeds are tested to work the same way.
- Before ▶ is pressed the page makes no request to the video host and shows no host thumbnail (our own picture or a plain panel instead). On ▶ the player is created in place: `youtube-nocookie.com` for YouTube, the host's own embed for the others, with the approved start and end times.
- With no internet the video screen says «Το βίντεο χρειάζεται σύνδεση στο διαδίκτυο» and the lesson continues.

## Navigation

- «Επόμενο ▶» and «◀» buttons on every screen, large enough for a board pen.
- Keys: → ↓ PageDown Space go forward; ← ↑ PageUp go back (presentation clickers send PageDown/PageUp); Home and End; F for full screen.
- A full-screen button in the top bar.
- The URL hash keeps the screen number (`#7`), so a reload returns to the same screen.
- Dots and the intro timeline jump straight to a screen.

## Home page

- The story goes into `stories.js` when finished, with a «Για παιδιά» badge on its card and list row; its point is Marathon/Athens.
- The home timeline runs 1800–2000 today; it gets a separate short segment for antiquity before a break mark, so 499–479 π.Χ. can be shown.
- The dive and the way back work as for the other stories; the arrival fades from the sea blue to the paper colour.

## Order of work and approvals *(builder's call)*

1. Engine, map and intro with placeholder pictures and videos (as in the mockup).
2. Research; the revised event list to the user for sign-off.
3. Cards written and reviewed.
4. Picture list to the user; approved pictures downloaded.
5. Video shortlist to the user, who passes it to the teacher; approved videos added.
6. Home page entry, only once every screen has its real picture and video.

Placeholders never ship: the check fails while any remains.

## Checks before showing the user

- Local server; screens at 1920×1080, 1536×864, 1280×720, plus 1280×800 to check the letterbox. Chromium (Chrome and Edge on Windows).
- Every screen screenshotted and read for clipped or overlapping text and labels.
- Keyboard, clicker keys, dots, hash reload, full screen.
- Reduced motion.
- Network log: no request to any video host before ▶.
- `node tools/check_kids_story.mjs persikoi docs/persikoi` prints OK: fields, word counts, every place inside the map, every fact in `cards.md`, every picture and video in `media.md`.
- 1821, 1912 and the home page still work.

## Left to the builder

- Engine internals, the data field names beyond those above, and the tween.
- Exact icon drawings, dot styles and spacing, within the mockup's look.
- The folder name (`persikoi/`) and the home card label.
