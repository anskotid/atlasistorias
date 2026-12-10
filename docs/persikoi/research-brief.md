# Brief: the cards of «Οι Περσικοί Πόλεμοι» for children

The project is Άτλας Ιστορίας, a Greek-language history site on maps, made for schools; this repository. This story is for **Δ′ Δημοτικού (ages 9–10)**. A teacher shows it to the whole class on a TV, one screen at a time. Each event screen has a map (left) and a picture, a short text, and sometimes one glossary word and one «Κατά την παράδοση» box (right).

Design: `docs/superpowers/specs/2026-12-10-kids-persian-wars-design.md`. Current draft data: `persikoi/data/screens.js` (event ids, titles, places, map views).

## What to return for each event id you are given

Write one JSON file, `docs/persikoi/research/batchN.json` (N is your batch number): an array with one object per event:

```json
{
  "id": "marathon",
  "title": "Η μάχη του Μαραθώνα",
  "year": "490 π.Χ.",
  "text": "…",
  "word": "oplitis",
  "trad": null,
  "moves": [{"who": "P", "kind": "fleet", "via": [[26.85, 37.73], [25.4, 37.07]], "places": ["Σάμος", "Νάξος"], "sources": ["…", "…"]}],
  "places": [{"name": "Μαραθώνας", "lon": 23.978, "lat": 38.118, "source": "OpenStreetMap / Pleiades URL"}],
  "claims": [{"fact": "…", "sources": ["… with page, chapter or URL", "…"]}],
  "dropped": [{"fact": "…", "why": "one source only / doubted by modern historians / numbers disagree"}],
  "merge_or_drop": null,
  "issues": []
}
```

- `title`: 5 words or fewer, no full stop. Keep the draft title unless it is wrong.
- `year`: years only, `«490 π.Χ.»` or a range `«499–494 π.Χ.»`, as the school textbooks give them.
- `text`: **2–3 sentences, 25–45 words in all, no sentence over 15 words.** Present tense. Plain words a 9-year-old can read aloud. It says what happens, where, and how it ends. No em dashes (—). Avoid abbreviations other than «π.Χ.».
- `word`: at most one glossary key that helps this card: `oplitis` (οπλίτης), `triiris` (τριήρης), `steno` (στενό), `apoikia` (αποικία). You may propose one new word as `{"new": ["λέξη", "εξήγηση για παιδιά"]}`.
- `trad`: only if the card needs a legend or a doubted famous detail, in one or two sentences, beginning «Δεν ξέρουμε σίγουρα αν…» or «Σύμφωνα με την παράδοση…». Otherwise `null`.
- `moves`: arrows for armies (`army`), fleets (`fleet`) or retreats (`retreat`), sides `G` (Έλληνες σύμμαχοι) or `P` (Πέρσες). **A line runs only through places your sources name for that movement, or in a direction they state.** Give lon/lat for each point and name the places and the two sources.
- `places`: every place the text or the moves name, with coordinates checked against OpenStreetMap or Pleiades (pleiades.stoa.org). For a battle, the place of the battle.
- `claims`: every fact in `text`, `trad`, `year` and `moves`, each with **two sources**.
- `dropped`: facts you wanted to use but could not confirm.
- `merge_or_drop`: if this event should be merged with another or dropped (no two sources, or too close to another card for children), say so and why. Otherwise `null`.
- `issues`: anything in the draft (title, place, view, year) you think is wrong. Do not change other files.

## Hard rules

- **Two sources for every fact.** For antiquity: one ancient author (Herodotus, Thucydides, Plutarch, Aeschylus «Πέρσες», Diodorus) plus one modern work that accepts the fact; or two modern works. Wikipedia counts as at most one, only when it cites a real source. Two pages that copy each other are one source.
- **Modern doubt wins.** If modern historians doubt an ancient detail (army and fleet sizes, «Μολών λαβέ», Pheidippides' run, "only 300", the exact numbers of dead), either put it in `trad` with «Δεν ξέρουμε σίγουρα» or leave it out and list it in `dropped`.
- **No ancient army or fleet sizes** unless two modern works agree on a figure. «πολύ μεγάλος στρατός» is fine.
- **Neutral.** No heroes and villains. No heroic adjectives, no superlatives your sources don't use. The Persians are a large, well organised empire, not "barbarians" (do not use «βάρβαροι» except in a quote you explain). Many Greek cities sided with Persia or stayed out (for example Θήβα); say so where it matters.
- **Deaths:** state them plainly and briefly, with no detail of injuries. Do not dwell on cruelty; a 9-year-old will read it.
- **Dates:** years π.Χ. as the textbooks give them. Where sources disagree, give the range or the textbook's year and note the disagreement in `issues`.
- Never invent quotes or speeches.

## Good sources, roughly in order

1. The school textbooks (ebooksdl.cti.gr, or the digital school ebooks.edu.gr): **Ιστορία Δ′ Δημοτικού «Στα αρχαία χρόνια»** and **Ιστορία Α′ Γυμνασίου «Αρχαία Ιστορία»**. Cite the page.
2. Herodotus (Greek text and translations, e.g. Perseus perseus.tufts.edu, Godley's public-domain translation, the ΚΕΓ / Πύλη για την ελληνική γλώσσα); Thucydides book 1; Plutarch «Θεμιστοκλής», «Αριστείδης»; Aeschylus «Πέρσες». Cite book and chapter.
3. Ιστορία του Ελληνικού Έθνους, τόμος Β′; Ίδρυμα Μείζονος Ελληνισμού (fhw.gr, ime.gr); Britannica; Livius.org (Jona Lendering); peer-reviewed work; standard histories (Cartledge, Green, Holland, Lazenby) where you can read them.

Read web pages and PDFs through web fetch for reading only. **Do not save or download files into the repository**, and do not install anything.

## Writing sample (tone and length, not checked facts)

«Οι Πέρσες φτάνουν με πλοία στον Μαραθώνα, κοντά στην Αθήνα. Οι Αθηναίοι και οι Πλαταιείς είναι λιγότεροι. Επιτίθενται όμως τρέχοντας και νικούν.» (22 words: a little short)

Count the words and the sentences of every text before you return it.
