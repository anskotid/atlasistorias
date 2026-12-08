> Research brief used for the 1821 cards, kept as a template. The local copies of sources it names were in a temporary folder and are gone: fetch the public-domain texts again (archive.org, anemi.lib.uoc.gr, ebooksdl.cti.gr), after asking the user before downloading.

# Brief: fuller event cards for the «1821» map

The project is a Greek-language scrolling map of the Greek Revolution, made for schools and the public, at `/Users/anskotid/projects/atlasistorias/`.
Each event card has a short `text` of 1–3 sentences. The goal is to make the cards less shallow.

## What to write for each event id you are given
1. `text`: 3–4 sentences, about 60–95 words, in Greek. It replaces the current text and keeps every fact the current text has. It covers:
   - what led up to the event;
   - how it played out (who, where, the order of events);
   - the outcome.
2. `why`: 1–2 sentences, about 20–40 words, in Greek, under the heading «Γιατί μετράει». It says what changed because of the event: militarily, politically, or for morale and abroad.
3. `sources`: a short list of the sources the card rests on, in the short-name form below, with page or URL.

## Hard rules
- **Every factual claim needs two independent sources.** Wikipedia counts as at most one, and only when it cites a real source. If you can't find two sources for a claim, leave the claim out and list it under `dropped`.
- Numbers (army sizes, casualties, ships):
  - include one only if two sources agree, or give the range the sources give, as «περίπου» or «κατά τις πηγές από … έως …»;
  - otherwise leave it out.
- Anything disputed or legendary, such as quotes, last words or famous sayings, is either left out or marked «σύμφωνα με την παράδοση». Don't invent quotes.
- Dates follow the Julian calendar, as taught in Greek schools. The exceptions are Navarino (20 Οκτωβρίου 1827) and the London Protocol (3 Φεβρουαρίου 1830), which are taught in Gregorian.
  - Finlay and Gordon often give Gregorian (new-style) dates: convert them (Gregorian = Julian + 12 days).
  - Trikoupis gives Julian dates.
- Language:
  - plain modern Greek that a student of Γ′ Γυμνασίου can read;
  - neutral tone, no heroic adjectives, no superlatives a source doesn't make;
  - present tense for the narrative, as in the existing texts;
  - no em dashes (—): use commas or full stops.
- Don't contradict the date, place, title or people of the current entry. If you find one wrong, report it under `issues`; don't change it yourself.

## Sources: local copies (grep them; Python must run with `-I`)
All paths are under `/private/tmp/claude-501/s/901390180211/scratchpad/`.

| File | Short name | What it is |
|---|---|---|
| `st.txt` (also `d.txt`) | [ΣΤ′] | Ιστορία ΣΤ′ Δημοτικού, ΙΕΠ. Pages are marked `=====PAGE n` (the PDF page, not the printed page). |
| `g.txt` | [Γ′] | Ιστορία Γ′ Γυμνασίου, ΙΕΠ. Same page markers. |
| `texts/trik_38414.txt`, `trik_38524.txt`, `trik_38765.txt`, `trik_39069.txt` | [T] | Σ. Τρικούπης, Ιστορία της Ελληνικής Επαναστάσεως, τόμ. Α′–Δ′. OCR, polytonic, so search with several spellings or without accents. |
| `texts/historyofgreekre01finl.txt`, `historyofgreekre02finl.txt` | [F] | G. Finlay, History of the Greek Revolution, vols I–II. OCR. |
| `texts/historygreekrev00gordgoog.txt`, `historygreekrev01gordgoog.txt` | [Go] | T. Gordon, History of the Greek Revolution, vols I–II. OCR, so page numbers are approximate. |

## Sources: web
Fetch pages with WebFetch or WebSearch.
- [FHW] Ίδρυμα Μείζονος Ελληνισμού, chronicle 1821–1833: https://www.fhw.gr/chronos/12/en/1821_1833/
- Britannica
- ΓΕΣ / army.gr history pages
- Εθνικό Ιστορικό Μουσείο
- Ίδρυμα της Βουλής
- [ΥΠΕΞ] https://200years.mfa.gr/en/international-treaties-en/
- Wikipedia: Greek or English, at most one source per claim.

## The current entries
In `/Users/anskotid/projects/atlasistorias/data/events.js`. Read only.

The verification already done is in `/Users/anskotid/projects/atlasistorias/docs/sources.md`: the «Γεγονότα» table lists the sources already found per event. Reuse them.

## Output
Write a JSON array to the output file named in your task. One object per event:

```json
{"id": "...", "text": "...", "why": "...",
 "sources": ["[T] τόμ. Α′ σ. 123", "[ΣΤ′] PDF σ. 58", "Britannica \"...\" URL"],
 "claims": [{"claim": "short paraphrase of each fact in text/why", "sources": ["...", "..."]}],
 "dropped": ["facts you wanted but could not double-source"],
 "issues": ["anything in the current entry you believe is wrong, with evidence"]}
```

Every claim in `text` and `why` must appear in `claims` with two sources. Don't edit any project file.

Reply with only a 3–5 line summary:
- events done;
- how many claims were dropped;
- any `issues`.
