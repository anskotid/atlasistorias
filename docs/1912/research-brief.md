> Research brief used for the «Βαλκανικοί Πόλεμοι 1912–1913» cards, kept as a template. Local copies of the sources named below were in a temporary folder: fetch them again (ebooksdl.cti.gr, archive.org) after asking the user before downloading.

# Brief: event cards for the «Βαλκανικοί Πόλεμοι 1912–1913» map

The project is a Greek-language scrolling map of the Balkan Wars, for schools and the public; this repository. It follows `docs/new-story.md`. You write new cards: there are no current entries.

## What to write for each event id you are given

1. `date`: as taught in Greek schools, in words («26 Οκτωβρίου 1912», «19–21 Ιουνίου 1913», «Οκτώβριος 1912»). Also `date_greg`, the same date in the Gregorian calendar.
2. `place`, `lon`, `lat`: the place in Greek as on a modern map (old name in brackets if it differs, e.g. «Μπίτολα (Μοναστήρι)»), and coordinates checked against a map, 2 decimals.
3. `cat`: `battle` (Μάχη), `naval` (Ναυτική επιχείρηση), `pol` (Πολιτικό γεγονός, treaties and diplomacy included) or `event` (Γεγονός).
4. `title`: short, in Greek, no full stop.
5. `text`: 3–4 sentences, 60–95 words, in Greek. It covers what led up to the event, how it played out (who, where, the order of events), and the outcome.
6. `why`: 1–2 sentences, 20–40 words, in Greek, under the heading «Γιατί έχει σημασία»: what changed because of the event.
7. `src`: the short names shown on the card, school textbooks first, e.g. `["Ιστορία ΣΤ′ Δημοτικού", "Ιστορία Γ′ Γυμνασίου", "Hall", "Carnegie Report"]`.
8. `people`: the main people only, in Greek (may be empty).
9. `trad: true` only if the event itself is disputed.

## Hard rules

- **Every factual claim needs two independent sources.** Wikipedia counts as at most one, and only when it cites a real source. Two pages that copy each other count as one. If you can't find two sources for a claim, leave the claim out and list it under `dropped`.
- Numbers (army sizes, casualties, ships): include one only if two sources agree, or give the range as «περίπου» or «κατά τις πηγές από … έως …»; otherwise leave it out.
- Anything disputed or legendary, such as quotes or famous sayings, is either left out or marked «σύμφωνα με την παράδοση». Don't invent quotes.
- **Dates follow the Julian calendar, as taught in Greek schools.** Greece switched to the Gregorian calendar only in 1923. For 1900–1923, Gregorian = Julian + 13 days. Foreign sources (Hall, Britannica, the Carnegie Report) mostly give Gregorian dates: convert them. If a textbook gives a date, the textbook's date wins; if Greek sources disagree on the day, give the range; if they disagree a lot, give the month only. Report any event that Greek schools teach in Gregorian under `issues`.
- Violence against civilians, by any side, is stated plainly when two sources support it, without adjectives.
- Language:
  - plain modern Greek that a student of Γ′ Γυμνασίου can read;
  - neutral tone, no heroic adjectives, no superlatives a source doesn't make, no «ένδοξος», «ηρωικός», «απελευθερωτής» used as praise (the noun «απελευθέρωση» is fine where the textbooks use it);
  - present tense for the narrative;
  - no em dashes (—): use commas or full stops.

## Sources

Short names, roughly in order of weight:

| Short name | What it is |
|---|---|
| [ΣΤ′] | Ιστορία ΣΤ′ Δημοτικού, ΙΕΠ/Διόφαντος, v6.0 (ebooksdl.cti.gr). Cite the PDF page. |
| [Γ′] | Ιστορία Γ′ Γυμνασίου, ΙΕΠ, v06 (ebooksdl.cti.gr). Cite the PDF page. |
| [Carnegie] | Report of the International Commission to Inquire into the Causes and Conduct of the Balkan Wars, Carnegie Endowment, 1914 (public domain, archive.org). OCR text. |
| [ΓΕΣ/ΔΙΣ] | Γενικό Επιτελείο Στρατού, Διεύθυνση Ιστορίας Στρατού: works on the Balkan Wars, e.g. «Συνοπτική Ιστορία των Βαλκανικών Πολέμων 1912–1913». Web excerpts and army.gr pages. |
| [ΙΕΕ] | Ιστορία του Ελληνικού Έθνους, τόμ. ΙΔ′, Εκδοτική Αθηνών. |
| [FHW] | Ίδρυμα Μείζονος Ελληνισμού (fhw.gr, ehw.gr, e-history). |
| [ΥΠΕΞ] | Υπουργείο Εξωτερικών (mfa.gr): treaties. |
| [Hall] | R. C. Hall, The Balkan Wars 1912–1913: Prelude to the First World War, Routledge 2000. |
| Britannica | britannica.com |
| Others | Βουλή των Ελλήνων, Πολεμικό Ναυτικό (hellenicnavy.gr), Πολεμικό Μουσείο, peer-reviewed articles, Wikipedia (Greek or English, at most one source per claim). |

Use WebSearch and WebFetch for the web sources.

## Output

Write a JSON array to the output file named in your task. One object per event:

```json
{"id": "...", "date": "...", "date_greg": "...", "place": "...", "lon": 0, "lat": 0, "cat": "...",
 "title": "...", "text": "...", "why": "...", "src": ["..."], "people": ["..."],
 "sources": ["[Γ′] PDF σ. 88", "Britannica \"...\" URL"],
 "claims": [{"claim": "short paraphrase of each fact in text/why", "sources": ["...", "..."]}],
 "dropped": ["facts you wanted but could not double-source"],
 "issues": ["anything doubtful: dates that differ between sources, a calendar question, a scope problem"]}
```

Every claim in `text` and `why`, and the date and place, must appear in `claims` with two sources. Don't edit any project file.

Reply with only a 3–5 line summary:
- events done;
- how many claims were dropped;
- any `issues`.
