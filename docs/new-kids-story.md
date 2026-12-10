# Rules for a story for primary school

These rules are for a session that builds another story like «Οι Περσικοί Πόλεμοι» (`persikoi/`): a lesson for ages 9–10 that a teacher presents on one classroom screen. Read [new-story.md](new-story.md) first: everything there still holds (Greek only, two sources for every fact, tradition labelled, ask before any download, commit and push only when asked, GitHub Pages only, self-hosted fonts, neutral colours). This file says only what is different. Where a rule says "ask", ask the user and wait.

Design and the reasons behind it: [the design](superpowers/specs/2026-12-10-kids-persian-wars-design.md).

## 1. What it is

- A teacher shows it on a 16:9 TV or projector and steps through it with Next, the arrow keys, Page Up/Down (a presentation clicker) or Space. One screen at a time; nothing scrolls.
- Every screen fits a 1600×900 stage that scales to the window (`kids/geo.js`, `stageScale`). Check at 1920×1080, 1536×864, 1280×720 and 1280×800.
- Not for phones. Desktop and TV only.
- `#n` in the address opens screen n, so a teacher can come back to where the class stopped.

## 2. Files

- The engine is shared: `kids/` (stage, map, screens, keys, video). A new story adds only its own folder:
  - `<story>/index.html`: copy `persikoi/index.html` and change the title and description.
  - `<story>/data/screens.js`: `STORY`, `SIDES`, `PLACES`, `GLOSSARY` and `SCREENS`, in the format of `persikoi/data/screens.js`.
  - `<story>/img/`: the pictures, WebP, 1600px wide at most.
- Records in `docs/<story>/`: `cards.md`, `sources.md`, `media.md`, `research/`.
- The flat map (`kids/map.js`) covers Greece, the Aegean and western Asia Minor. A story outside that box needs a new map from `tools/build_kids_map.py`; ask first.

## 3. Screens

| Kind | What it shows |
|---|---|
| `intro` | title, a lead of 2 sentences, the map, and the list of events as a strip |
| `event` | year and title on top; the map (left) and the picture (right), the same size; one line under them |
| `video` | one short video (section 6) |
| `end` | what happened after, as an event card without arrows |
| `quiz` | one question, three answers, «Δείξε την απάντηση»; with a clicker the first «next» shows the answer, the second moves on |

- About 8–10 events. One lesson is 40–45 minutes: the whole story with videos and quiz must fit in about 30.
- Merge or drop events rather than make cards longer. Every merge or drop goes to the user, with the reason, before cards are written.

## 4. Card text

- The teacher tells the story; the screen shows one line per event: one sentence, 12 words or fewer, present tense. There is no longer text, no word box and no «Κατά την παράδοση» box on event screens (the user's decision of 10 December 2026, after the first try: less text, bigger pictures and map).
- Title 5 words or fewer. Years only (`490 π.Χ.`, `499–494 π.Χ.`), never days or months.
- No army sizes, no counts of the dead, no numbers of ships unless two modern works agree and the number matters to a 9-year-old.
- Names: as few as the story needs. New words (`GLOSSARY`) are explained in the word box of a video screen.
- No heroes and villains. Say what each side did. Colours mark sides, never good or bad.
- What the sources doubt is left out of the line and the quiz. `docs/<story>/cards.md` still records it, so a teacher who asks can find it.
- Compare every card with the Greek school textbook for that age, and record where they differ and why ([persikoi/research/textbook.md](persikoi/research/textbook.md) is the example). Teachers will notice.
- `node tools/check_kids_story.mjs <story> docs/<story>` checks the counts.

## 5. Sources for antiquity

- An ancient author plus a modern work, or two modern works. Two ancient authors alone are not enough.
- Herodotus counts as one source. Plutarch and other later authors are used only for what the card marks as tradition, or with a modern work.
- Good modern sources: the school textbook, Livius.org (J. Lendering), the Ministry of Culture's exhibitions, Ίδρυμα Μείζονος Ελληνισμού, published histories (cited through Wikipedia at most once per fact).

## 6. Pictures and videos

- **Pictures:** one per event card. Public domain or CC0 from Wikimedia Commons first. CC BY or CC BY-SA only with the user's OK, with the credit on the card. Show the user the candidates and download nothing until they approve each one. Captions call reconstructions reconstructions. Record every picture in `media.md`: Commons page, author, licence, the date it was taken.
- **Videos:** 3 at most, 3 minutes or less each (a longer video may be cut with `start` and `end`). Greek, from educational or public bodies where possible. The teacher chooses from a shortlist. No feature films, no games, no gore. Check that embedding is allowed (`https://www.youtube.com/oembed?url=…` returns 200).
- The page asks YouTube for nothing until the teacher presses ▶, and then uses `youtube-nocookie.com`. Offline, the screen says so.

## 7. Map

- Flat, bright, no tilt. Views glide between screens (700 ms) and arrows draw in (900 ms); with reduced motion both are instant.
- Arrows: `army` on land, `fleet` on sea, `retreat` dashed. A point the sources do not name (a way round a coast, a direction) is marked `'dir'`. Check that no fleet arrow crosses land and no army arrow crosses sea, except a bridge or a landing.
- Keep every view inside the map box and every label inside the view.

## 8. Home page

Add the story to `stories.js` with `kids: true`: the home page shows the «Για παιδιά» badge, and a negative `from`/`to` puts it on the antiquity part of the timeline. Only when every placeholder is gone.

## 9. Before it ships

- `node tools/check_kids_story.mjs <story> docs/<story>` (no `--draft`) prints `OK`.
- `node --test 'tools/test/*.test.mjs'` passes.
- Every screen looked at, at the four sizes in section 1, and with reduced motion.
- The dive in from the home page and the way back work.
