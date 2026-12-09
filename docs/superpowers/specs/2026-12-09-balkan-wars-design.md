# Βαλκανικοί Πόλεμοι 1912–1913: design

Approved by the user on 2026-12-09.

## Intent

The second story of Άτλας Ιστορίας: a scrolling map of the Balkan Wars for Greek schools and the public, in the same style as «1821» and under every rule in `docs/new-story.md` (two independent sources per fact, card and zone).

## Goals, non-goals, anti-goals

- Goal: the Greek front told in full, plus five key events on the other fronts, so the reader sees why the League won and why it then broke apart.
- Non-goals: phone polish beyond a quick check (the user cares mainly about desktop); images; the rail year-label fix.
- Anti-goals: any single-source fact on the page; heroic or partisan wording; colours that suggest good or bad sides.

## Approaches

1. **Copy `1821/` into `1912/` and change only what section 6 allows** (picked). Same as the rules; 1821 stays untouched.
2. Extract a shared story engine used by both stories. Rejected: rewrites 1821, and the rules keep each story self-contained.
3. Extend the 1821 page to hold several stories. Rejected: mixes data and breaks the one-folder-per-story layout.

## Scope

- Prologue 1909–1912, main story October 1912 to the Treaty of Bucharest (28 Ιουλίου 1913), epilogue the Treaty of Athens and the union of Crete (Νοέμβριος–Δεκέμβριος 1913).
- Dates as Greek schools teach them: Julian, which runs 13 days behind the Gregorian in 1900–1923. Gregorian exceptions are noted in `docs/1912/`.

Events (27; dates are to be checked in research):

| # | Event | Front |
|---|---|---|
| 1 | Κίνημα στο Γουδί και Βενιζέλος (1909–1910) | prologue |
| 2 | Ο Βαλκανικός Σύνδεσμος (1912) | prologue |
| 3 | Κήρυξη του πολέμου (5 Οκτ. 1912) | Greek |
| 4 | Ο στόλος στη Λήμνο, Μούδρος (8 Οκτ.) | Greek |
| 5 | Μάχη του Σαρανταπόρου (9–10 Οκτ.) | Greek |
| 6 | Πρέβεζα και το μέτωπο της Ηπείρου (Οκτ.) | Greek |
| 7 | Μάχη των Γιαννιτσών (19–20 Οκτ.) | Greek |
| 8 | Απελευθέρωση της Θεσσαλονίκης (26 Οκτ.) | Greek |
| 9 | Σόροβιτς, Φλώρινα, Κορυτσά (Νοε.–Δεκ.) | Greek |
| 10 | Τα νησιά του Αιγαίου (Νοε. 1912–Μαρ. 1913) | Greek |
| 11 | Ναυμαχία της Έλλης (3 Δεκ.) | Greek |
| 12 | Ναυμαχία της Λήμνου (5 Ιαν. 1913) | Greek |
| 13 | Μπιζάνι και Ιωάννινα (21 Φεβ. 1913) | Greek |
| 14 | Δολοφονία του Γεωργίου Α′ (5 Μαρ. 1913) | Greek |
| 15 | Κουμάνοβο (10–11 Οκτ. 1912) | Serbian |
| 16 | Λουλέ Μπουργκάς (15–20 Οκτ. 1912) | Bulgarian |
| 17 | Ανεξαρτησία της Αλβανίας (15 Νοε. 1912) | diplomacy |
| 18 | Πτώση της Αδριανούπολης (13 Μαρ. 1913) | Bulgarian |
| 19 | Σκόδρα (10 Απρ. 1913) | Montenegrin |
| 20 | Συνθήκη του Λονδίνου (17 Μαΐου 1913) | diplomacy |
| 21 | Ελληνοσερβική συμμαχία (19 Μαΐου 1913) | diplomacy |
| 22 | Η βουλγαρική επίθεση (16–17 Ιουν. 1913) | Greek |
| 23 | Κιλκίς–Λαχανάς (19–21 Ιουν.) | Greek |
| 24 | Σέρρες, Δοξάτο: βία κατά αμάχων | Greek |
| 25 | Στενά της Κρέσνας (8–18 Ιουλ.) | Greek |
| 26 | Συνθήκη του Βουκουρεστίου (28 Ιουλ. 1913) | diplomacy |
| 27 | Συνθήκη Αθηνών, ένωση της Κρήτης (Νοε.–Δεκ. 1913) | epilogue |

Card 24 states violence against civilians on any side, only where two sources support it (the Carnegie Report of 1914 is one candidate source).

## Design

- Folder `1912/`, records in `docs/1912/` (`sources.md`, `cards.md`, research brief).
- Categories as in 1821: Μάχη, Ναυτική επιχείρηση, Πολιτικό γεγονός (diplomacy included), Γεγονός.
- Year headings 1909, 1912, 1913.
- Sides: Ελλάδα blue and Οθωμανοί red (continuity with 1821); Βουλγαρία, Σερβία, Μαυροβούνιο each a distinct neutral colour; Αλβανία grey from November 1912.
- Zones in four phases: Σεπτ. 1912, Δεκ. 1912 (armistice), Μάιος 1913 (London), Αύγ. 1913 (Bucharest). A region is coloured only when two sources agree.
- Forts and towns, about 12: Θεσσαλονίκη, Ιωάννινα, Κορυτσά, Φλώρινα, Σέρρες, Καβάλα, Κιλκίς, Αδριανούπολη, Σκόδρα, Μοναστήρι, Πρέβεζα and others as research supports.
- Treaty lines: London (Αίνος–Μήδεια) and the Bucharest borders, marked approximate.
- Map: the 1821 box extended north to about lat 42.6.
- Home page: a point near Θεσσαλονίκη, added only when the story is finished.

## Constraints

- Downloads need the user's yes first: Natural Earth 10m land and minor islands (coastlines), geoBoundaries ADM boundaries for Greece, Albania, North Macedonia, Bulgaria and Turkey (zone outlines). None are on this machine now.
- Commit and push only when asked.
- Desktop checks at 1400×900 and 1280×800 are the bar; the phone gets a quick look.

## Left to the builder

Exact colours, year-heading titles, camera per event, fort list beyond the core, which modern units make up each zone (documented in `docs/1912/sources.md`).
