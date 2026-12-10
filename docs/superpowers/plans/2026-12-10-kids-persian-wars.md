# Οι Περσικοί Πόλεμοι για παιδιά: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A teacher-led, screen-by-screen kids' story of the Persian Wars (Δ′ Δημοτικού) on a bright flat map, with a picture per card, three click-to-load videos and a quiz, built on a shared kids' engine.

**Architecture:** Static site, no build step, plain `<script>` files with globals, like the rest of the repo. A shared engine in `kids/` (pure helpers in `geo.js` and `nav.js`, DOM in `kids.js`, styles in `kids.css`, generated land in `map.js`) draws a 1600×900 stage from a story's `data/screens.js`. The story folder `persikoi/` holds only its page shell, data and pictures.

**Tech Stack:** HTML, CSS, vanilla JS (Chromium on Windows is the target), SVG map; Python 3 for the map builder; Node `node:test` for unit tests of pure helpers; `tools/check_kids_story.mjs` for the data check.

**Spec:** `docs/superpowers/specs/2026-12-10-kids-persian-wars-design.md`

## Global Constraints

- Every visible word in Greek. Years as «490 π.Χ.».
- Stage 1600×900, scaled to fit, letterboxed in `#fbf7ee`. Palette: paper `#fbf7ee`, ink `#1f2a37`, sea `#cfe8f5`, land `#f6ecd2`, accent `#b8412e`; sides Έλληνες σύμμαχοι `#2563c9`, Πέρσες `#d9822b`.
- Text on the stage: 22px minimum; card text 27px or more. Fonts from `assets/fonts/fonts.css` only (no Google).
- Projection as the home map: x = (lon − 19.3) × 78.5, y = (41.85 − lat) × 100.
- Card text: 2–3 sentences, 25–45 words, sentences ≤ 15 words, present tense, neutral, no em dashes. Title ≤ 5 words. At most one word box and one «Κατά την παράδοση» box per card.
- Two sources per fact (spec, «Facts and sources»). No ancient army sizes unless two modern sources agree.
- No request to any video host before ▶. YouTube via `youtube-nocookie.com`.
- Pictures and videos are downloaded or added only after the user approves each one.
- `prefers-reduced-motion`: map moves and arrows appear instantly.
- Do not change `1821/` or `1912/`. Commit and push only when the user asks (repo rule).
- Placeholders never ship: the check fails on any while not in `--draft` mode.

## Review Focus

1. **A window that is not 16:9** (1280×800, a resized window, Windows scaling at 1536×864): the stage letterboxes and nothing is clipped. Pinned by `stageScale` tests in Task 2 and the browser checks in Task 4.
2. **The clicker pressed several times fast while the map is still moving:** the page ends on the right screen and the map shows that screen's view. Pinned by the "rapid steps" check in Task 4.
3. **A broken hash** (`#99`, `#0`, `#abc`, empty): opens the nearest valid screen, no error. Pinned by `parseHash` tests in Task 3.
4. **Next pressed while a video plays:** the player is removed, so the sound stops. Pinned in Task 5.
5. **Keys after the video has focus** (the YouTube iframe swallows key presses, so the clicker stops working): after ▶ the page shows the note «Πατήστε στη σελίδα για να συνεχίσετε με τα πλήκτρα» under the video, and a click anywhere outside the iframe gives focus back. Pinned in Task 5.

---

## Part 1: the engine, with placeholders

### Task 1: The kids' map

**Files:**
- Create: `tools/build_kids_map.py`
- Create: `kids/map.js` (generated)

**Interfaces:**
- Produces: global `KIDS_LAND` (string, one SVG path `d` in projected units, the whole box lon 19.3–29.3, lat 34.8–41.85), and `KIDS_BOX = [0, 0, 785, 705]`.

- [ ] **Step 1:** Write `build_kids_map.py <land.js> <out.js>`. Reuse the reading, projection and simplification of `tools/build_home_map.py` (import its functions; do not copy them). Tolerance about half the home map's, since the kids' map zooms in to Attica.
- [ ] **Step 2:** Run `python3 -I tools/build_kids_map.py 1821/data/land.js kids/map.js`. Expected: prints the ring count; `kids/map.js` is under 120 KB and starts with a header comment naming Natural Earth and the command.
- [ ] **Step 3:** Open the path in a scratch SVG at viewBox `300 290 320 320` (Attica and the Cyclades) and check that Salamis, Aegina, Euboea and the Cyclades are visible and smooth at that zoom.

### Task 2: Geometry helpers

**Files:**
- Create: `kids/geo.js`
- Test: `tools/test/kids_geo.test.mjs` (loads `kids/geo.js` with `vm`, as `check_story.mjs` loads story files)

**Interfaces:**
- Produces:
  - `project(lon, lat) -> [x, y]`
  - `viewBox(view, aspect) -> [x, y, w, h]`: `view = [lonC, latC, widthDeg]`. Width in map units = widthDeg × 78.5; height = width / aspect; centred on `project(lonC, latC)`.
  - `lerpView(a, b, t) -> view`: linear in centre, geometric in width (so zooms feel even).
  - `ease(t) -> t′`: ease-in-out cubic.
  - `stageScale(winW, winH) -> {s, x, y}`: `s = min(winW/1600, winH/900)`, `x`, `y` the letterbox offsets.

- [ ] **Step 1: Write the failing tests**

```js
test('project Athens', () => { const [x, y] = project(23.73, 37.98); approx(x, 347.8, .1); approx(y, 387, .1); });
test('viewBox centres and sizes', () => viewBox([23.73, 37.98, 2], 1).forEach((v, i) => approx(v, [269.3, 308.5, 157, 157][i], .1)));
test('lerpView ends', () => { assert.deepEqual(lerpView(A, B, 0), A); assert.deepEqual(lerpView(A, B, 1), B); });
test('lerpView width geometric', () => approx(lerpView([0,0,1],[0,0,4],.5)[2], 2, 1e-9));
test('stageScale 16:9', () => assert.deepEqual(stageScale(1920, 1080), {s: 1.2, x: 0, y: 0}));
test('stageScale 16:10 letterbox', () => assert.deepEqual(stageScale(1280, 800), {s: .8, x: 0, y: 40}));
test('stageScale too wide', () => assert.deepEqual(stageScale(2000, 900), {s: 1, x: 200, y: 0}));
```

- [ ] **Step 2:** Run `node --test tools/test/`. Expected: FAIL, functions not defined.
- [ ] **Step 3:** Implement the five functions in `kids/geo.js` as plain globals.
- [ ] **Step 4:** Run `node --test tools/test/`. Expected: PASS.

### Task 3: Navigation helpers

**Files:**
- Create: `kids/nav.js`
- Test: `tools/test/kids_nav.test.mjs`

**Interfaces:**
- Produces:
  - `keyAction(key) -> 'next' | 'prev' | 'first' | 'last' | 'full' | null`. Next: `ArrowRight`, `ArrowDown`, `PageDown`, ` `. Prev: `ArrowLeft`, `ArrowUp`, `PageUp`. `Home`, `End`, `f`/`F`.
  - `parseHash(hash, count) -> index` (0-based). The hash is 1-based (`#7` gives 6), clamped to `[0, count-1]`; anything else gives 0.
  - `formatHash(index) -> '#' + (index + 1)`.

- [ ] **Step 1: Write the failing tests**

```js
test('clicker keys', () => { assert.equal(keyAction('PageDown'), 'next'); assert.equal(keyAction('PageUp'), 'prev'); assert.equal(keyAction(' '), 'next'); assert.equal(keyAction('x'), null); });
test('hash ok', () => assert.equal(parseHash('#7', 21), 6));
test('hash too big', () => assert.equal(parseHash('#99', 21), 20));
test('hash zero', () => assert.equal(parseHash('#0', 21), 0));
test('hash junk', () => { assert.equal(parseHash('#abc', 21), 0); assert.equal(parseHash('', 21), 0); });
test('format', () => assert.equal(formatHash(6), '#7'));
```

- [ ] **Step 2:** Run `node --test tools/test/`. Expected: the nav tests FAIL.
- [ ] **Step 3:** Implement in `kids/nav.js`.
- [ ] **Step 4:** Run `node --test tools/test/`. Expected: PASS.

### Task 4: The engine and the story shell

**Files:**
- Create: `kids/kids.css`, `kids/kids.js`
- Create: `persikoi/index.html`, `persikoi/data/screens.js` (draft, with placeholders)

**Interfaces:**
- Consumes: `KIDS_LAND` (Task 1); `project`, `viewBox`, `lerpView`, `ease`, `stageScale` (Task 2); `keyAction`, `parseHash`, `formatHash` (Task 3).
- Produces the data format every later task writes, in `data/screens.js`:

```js
const STORY = {id: 'persikoi', title: 'Οι Περσικοί Πόλεμοι', kicker: 'Για μικρούς ιστορικούς', lead: '…'};
const SIDES = {G: {name: 'Έλληνες σύμμαχοι', color: '#2563c9'}, P: {name: 'Πέρσες', color: '#d9822b'}};
const PLACES = {athina: [23.73, 37.98, 'Αθήνα'], /* key: [lon, lat, label] */};
const GLOSSARY = {oplitis: ['οπλίτης', 'πεζός στρατιώτης με ασπίδα, δόρυ και κράνος']};
const SCREENS = [
  {kind: 'intro', view: [25, 38.4, 8.5], places: ['athina', 'sparti', 'sardeis', 'miletos'], labels: [[27.8, 39.4, 'ΠΕΡΣΙΚΗ ΑΥΤΟΚΡΑΤΟΡΙΑ']]},
  {kind: 'event', id: 'marathon', year: '490 π.Χ.', title: '…', text: '…', at: 'marathonas',
   view: [24.6, 37.8, 3.5], places: ['athina', 'eretria'], word: 'oplitis', trad: null,
   pic: {todo: 'αγγείο με οπλίτη και Πέρση'} /* or {src, caption, credit} */,
   moves: [{who: 'P', kind: 'fleet', via: [[26.85, 37.75], [25.4, 37.08], [23.97, 38.15]], label: ''}]},
  {kind: 'video', title: '…', source: 'YouTube · …', length: '3′', yt: null /* or 'ID' */, start: 0, end: null, ask: '…', word: 'triiris'},
  {kind: 'end', title: '…', text: '…', view: […], places: […]},
  {kind: 'quiz', q: '…', answers: ['…', '…', '…'], ok: 1, why: '…'}
];
```

- [ ] **Step 1:** Write `persikoi/index.html`: `lang="el"`, `<title>Οι Περσικοί Πόλεμοι · Άτλας Ιστορίας</title>`, favicon and `fonts.css` from `../assets/`, then scripts in order: `../kids/map.js`, `../kids/geo.js`, `../kids/nav.js`, `data/screens.js`, `../kids/kids.js`. Include the `.home` link «← Άτλας Ιστορίας» to `../` in the top bar.
- [ ] **Step 2:** Write the draft `screens.js`: intro; the 10 events of the spec with title, year, `at`, `view`, `places`, and `pic: {todo}`, with empty `text` and `moves`; 3 video placeholders after events 2, 3 and 8; end; 5 quiz placeholders. `PLACES` holds every place the events name, with coordinates checked against OpenStreetMap.
- [ ] **Step 3:** Implement `kids.css` and `kids.js` to match the mockup's layout B (`.superpowers/brainstorm/92057-1796926355/content/kids-story.html`). Copy its measurements: top bar 74px; map at left 40, top 104, 760×766; picture 720×300 at left 840; body at left 840, top 424, width 720; title 50px; text 27px; word box 22px; buttons 28px bold. Also:
  - the stage is scaled with `stageScale` on load and resize;
  - the map is one SVG, with the land path and `<g>` layers for moves and markers; labels sit in an HTML layer positioned from `project` and the current viewBox, so they keep their size at every zoom;
  - moving between screens tweens the viewBox over 700 ms with `ease`, and arrows draw in with `stroke-dashoffset`; with reduced motion both are instant;
  - a new step during a tween cancels it and starts from the current view (Review Focus 2);
  - the top bar has a dot per screen (clickable), the count «n / N», and a full-screen button;
  - `pic.todo` draws the striped placeholder with the text «Εικόνα: …»;
  - the intro timeline is built from the event screens and jumps to each;
  - the quiz «Δείξε την απάντηση» toggles the reveal;
  - the end screen has «Ξανά από την αρχή».
- [ ] **Step 4:** Serve with `python3 -m http.server 8791` (the `static` entry in `.claude/launch.json`). In the built-in browser at 1920×1080, 1536×864, 1280×720 and 1280×800, screenshot every screen. Expected: nothing clipped, labels readable and not overlapping, a 40px letterbox at 1280×800.
- [ ] **Step 5:** Rapid steps: with JavaScript, dispatch `PageDown` five times 50 ms apart from screen 1. Expected: the hash is `#6`, and after 1 s the map's viewBox equals `viewBox(SCREENS[5].view, …)`. Then `End`, then `Home`, then load `#99` and `#abc`.
- [ ] **Step 6:** Reduced motion: emulate it and step through. Expected: no tween; arrows present at once.

### Task 5: The video screen

**Files:**
- Modify: `kids/kids.js` (the video renderer), `kids/kids.css`

**Interfaces:**
- Consumes: `{kind: 'video', yt, start, end, title, source, length, ask, word}` from Task 4.

- [ ] **Step 1:** Before ▶: the page draws only its own panel (no host thumbnail, no `<iframe>`, no preconnect). With `yt: null` the panel says «Βίντεο: θα προστεθεί».
- [ ] **Step 2:** On ▶: if `navigator.onLine` is false, show «Το βίντεο χρειάζεται σύνδεση στο διαδίκτυο». Otherwise create `<iframe src="https://www.youtube-nocookie.com/embed/{yt}?autoplay=1&start={start}&end={end}&rel=0" allow="autoplay; fullscreen" allowfullscreen>` in place, and show the note «Πατήστε στη σελίδα για να συνεχίσετε με τα πλήκτρα» under it.
- [ ] **Step 3:** Leaving the screen by any route removes the iframe (Review Focus 4). A click on the stage outside the iframe calls `window.focus()` (Review Focus 5).
- [ ] **Step 4:** Check with a temporary test id on a scratch copy of `screens.js`. Do not commit the id: it is not yet approved. Use `read_network_requests` filtered on `youtube`. Expected: no request before ▶; requests only to `youtube-nocookie.com` and its assets after it. Then press Next: the iframe is gone and the audio stops. Then press PageDown after clicking the stage outside the video: it moves on.

### Task 6: The data check

**Files:**
- Create: `tools/check_kids_story.mjs`
- Test: `tools/test/kids_check.test.mjs` (runs the tool on small fixture folders in `tools/test/fixtures/`)

**Interfaces:**
- Usage: `node tools/check_kids_story.mjs <storyDir> <docsDir> [--draft]`. Prints `OK …` or `FAIL …` lines; exits 1 on any FAIL.

- [ ] **Step 1: Write the failing tests:** one fixture that passes, and one fixture per FAIL below, each asserting its exact FAIL line.
- [ ] **Step 2:** Run `node --test tools/test/`. Expected: FAIL.
- [ ] **Step 3:** Implement these checks:
  - `kind` is known, and the required fields per kind are present;
  - event text has 25–45 words, 2–3 sentences, no sentence over 15 words, and no `—`; the title has 5 words or fewer;
  - `year` matches `/^\d{3} π\.Χ\.$/` or a range `499–494 π.Χ.`;
  - every `at`, `places` key and `via` point lies inside lon 19.3–29.3, lat 34.8–41.85, and every key exists in `PLACES`;
  - `word` is a key of `GLOSSARY`; `who` is a key of `SIDES`; the quiz `ok` is within `answers`;
  - every event id has a `## <id>` section in `cards.md` and a row in `sources.md`;
  - every `pic.src` exists on disk and is named in `media.md`; every `yt` id appears in `media.md`;
  - without `--draft`, any `pic.todo`, `yt: null` or empty text is a FAIL; with `--draft`, a WARN.
- [ ] **Step 4:** Run `node --test tools/test/`, then `node tools/check_kids_story.mjs persikoi docs/persikoi --draft`. Expected: tests PASS; the draft gives only WARN lines.

---

## Part 2: content (each step waits on the user where marked)

### Task 7: Research and the event list

**Files:**
- Create: `docs/persikoi/research-brief.md`, `docs/persikoi/research/batch{1,2,3}.json`

- [ ] **Step 1:** Write the brief from `docs/1821/research-brief.md`, changed for this story: the kids' text rules of the Global Constraints; the antiquity source rule (one ancient author plus one modern work that accepts it, or two modern works); textbooks Δ′ Δημοτικού «Στα αρχαία χρόνια» and Α′ Γυμνασίου (ebooksdl.cti.gr); doubted details go to `trad` or `dropped`; ancient army sizes are dropped. Each event returns `text`, `title`, `word`, `trad`, `moves` (with the places each line runs through, and their sources), `claims`, `dropped`, `issues`, and `merge_or_drop` (a suggestion, with the reason).
- [ ] **Step 2:** Run three research subagents in parallel (events 1–3, 4–7, 8–10 plus the end screen). Ask before any download, as the repo rules say.
- [ ] **Step 3:** Review every claim yourself against its two sources.
- [ ] **Step 4 (user):** Send the user the revised event list (merges, drops, and anything that changes from the spec's list), with the reason for each. **Stop until they sign it off.**

### Task 8: Cards, quiz and records

**Files:**
- Modify: `persikoi/data/screens.js`
- Create: `docs/persikoi/cards.md`, `docs/persikoi/sources.md`

- [ ] **Step 1:** Write `text`, `word`, `trad` and `moves` for every signed-off event, plus the intro lead and the end screen.
- [ ] **Step 2:** Write 5 quiz questions. Each answer and reason rests on a fact already on a card.
- [ ] **Step 3:** Write `cards.md` (every fact with its two sources, and a «Left out» list) and `sources.md` (short names, one row per event), in the format of `docs/1912/`.
- [ ] **Step 4:** Run `node tools/check_kids_story.mjs persikoi docs/persikoi --draft`. Expected: WARN lines only, for pictures and videos.
- [ ] **Step 5:** Screenshot every event screen at 1920×1080 and 1280×720. Expected: nothing clipped. Read every card aloud as a check that it suits a 9-year-old.

### Task 9: Pictures

**Files:**
- Create: `persikoi/img/*.webp`, `docs/persikoi/media.md`

- [ ] **Step 1:** For each event card, find one candidate on Wikimedia Commons, public domain or CC0 first. Record its Commons page, author, licence, and why it fits.
- [ ] **Step 2 (user):** Show the candidates to the user as a page of thumbnails in the visual companion, and list any CC BY or CC BY-SA ones separately. **Stop until the user approves each picture.**
- [ ] **Step 3:** Download only the approved files into a new empty folder in the scratchpad. Resize to 1600px at most and convert to WebP. First check `cwebp` or Pillow with `which cwebp` / `python3 -c "import PIL"`, and ask before installing anything. Then move them into `persikoi/img/`.
- [ ] **Step 4:** Set `pic: {src, caption, credit}` on each card. Write `media.md`. Captions call reconstructions reconstructions.

### Task 10: Videos

**Files:**
- Modify: `persikoi/data/screens.js`, `docs/persikoi/media.md`

- [ ] **Step 1:** Build a shortlist of two candidates per video slot: Greek, 3 minutes or less (or a start and end time that cuts one to that), from educational or public bodies where possible. For each, give the title, channel, URL, length, the start and end times, and why it fits. Check that embedding is allowed (`https://www.youtube.com/oembed?url=…` returns 200).
- [ ] **Step 2 (user):** Give the shortlist to the user for the teacher. **Stop until they choose.**
- [ ] **Step 3:** Set `yt`, `start`, `end`, `title`, `source`, `length` and `ask` for each video screen. Record them in `media.md`.
- [ ] **Step 4:** Run `node tools/check_kids_story.mjs persikoi docs/persikoi` (no `--draft`). Expected: `OK`.

### Task 11: Home page and docs

**Files:**
- Modify: `stories.js`, `index.html` (home), `README.md`
- Modify: `persikoi/index.html` (dive arrival)
- Create: `docs/new-kids-story.md`

- [ ] **Step 1:** Add the story to `stories.js`: id `persikoi`, label `480 π.Χ.`, title «Οι Περσικοί Πόλεμοι», years «499–479 π.Χ.», `from: -499`, `to: -479`, where «Αθήνα, Αιγαίο, Μικρά Ασία», `kids: true`, a blurb, true `facts` counts, the point at 23.97, 38.15, and `prefetch` listing the kids' engine and data files.
- [ ] **Step 2:** Home: show a «Για παιδιά» badge on cards and list rows when `kids` is set. In the timeline, add an antiquity segment on the left (about 520–460 π.Χ.) before a break mark, so 1800–2000 keeps its scale. Check that 1821 and 1912 still look as before.
- [ ] **Step 3:** In `persikoi/index.html`, copy the `atlas-dive` arrival from `1912/index.html` (the head script, `#veil`, the view transition and its keyframes, and the `.home` click handler with `atlas-return` set to `persikoi`). The veil fades from `#0c1d30` to the paper colour.
- [ ] **Step 4:** Check the dive in and the way back on desktop, and with reduced motion.
- [ ] **Step 5:** Write `docs/new-kids-story.md`: the rules for the next kids' story, from this one. Add the story and the check command to `README.md`.

### Task 12: Final check

- [ ] **Step 1:** `node --test tools/test/` and `node tools/check_kids_story.mjs persikoi docs/persikoi`. Expected: PASS and `OK`. `node tools/check_story.mjs 1912 docs/1912` is unchanged.
- [ ] **Step 2:** Run the spec's «Checks before showing the user» list in full, including the network log for videos.
- [ ] **Step 3:** Report exactly what was checked and what was not, then ask the user whether to commit.
