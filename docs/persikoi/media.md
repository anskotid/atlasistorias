# Εικόνες και βίντεο

Checked 10 December 2026. Every picture and video on the screens, with where it comes from and its licence. Candidates and the full search: `research/pictures.json`, `research/videos.json`.

## Βίντεο

The page loads nothing from YouTube until the teacher presses ▶; then it plays from `youtube-nocookie.com`. Embedding checked with `https://www.youtube.com/oembed?url=…` (200) on 10 December 2026. The teacher chose from two candidates per screen; the user left out an English cartoon for «Ο οπλίτης» and an ΕΡΤ1 news report for «Η τριήρης».

| Screen | Video | Channel | Length | Language | Note for the teacher |
|---|---|---|---|---|---|
| Ο οπλίτης | `_c654uEbk4Q` «Κορινθιακό κράνος / Corinthian helmet», https://www.youtube.com/watch?v=_c654uEbk4Q | Museum Of Cycladic Art, Athens | 1:34, whole | Greek | Only the helmet, no shield, spear or phalanx. Some adult words (επιρρίνιο, παραγναθίδες): pause and explain. |
| Η τριήρης | `INGl8LB9Zxo` «Τριήρης ΟΛΥΜΠΙΑΣ - Trireme OLYMPIAS», https://www.youtube.com/watch?v=INGl8LB9Zxo | Hellenic Navy | 2:05, whole | no words | The teacher narrates. «Ολυμπιάς» is a modern reconstruction (the screen says so). Watch it before class: only spot-checked. |
| Η Σαλαμίνα | `wqe1ge7HRmc` «Η ναυμαχία της Σαλαμίνας - Ιστορία Δ' Δημοτικού (Κεφάλαιο 18)», https://www.youtube.com/watch?v=wqe1ge7HRmc | Μαθαίνουμε κι αλλιώς | 4:04, played 77–240 s (2:43) | Greek | Teacher-run channel, not an official body; it follows the textbook's chapter 18 and ends on its «σώσουν την πατρίδα» line. Only partly watched: watch it before class. |

## Εικόνες

All from Wikimedia Commons, public domain or CC0, approved by the user on 10 December 2026 from two candidates per card (`research/pictures.json`). Downloaded as Commons' 1920px thumbnails, resized to 1600px and saved as WebP (`cwebp -q 78`, metadata removed). The card shows a short credit; this table is the full record. The Salamis card uses the photo of the strait, not the Kaulbach painting (1868), which shows the battle with one side as heroes. `pos` in `screens.js` moves the crop where the subject is not in the middle (fleet, hellespont). The Hellespont card first had a photo (File:Dardanelles by Danghula.JPG, public domain) that showed only fog and a modern tanker; the user approved the swap to the Bossoli painting on 10 December 2026.

| Card | File | Caption | Commons page | Author | Licence | Taken |
|---|---|---|---|---|---|---|
| ionia | `img/ionia.webp` | Το αρχαίο θέατρο της Μιλήτου σήμερα | [Milet Amphitheater1.JPG](https://commons.wikimedia.org/wiki/File:Milet_Amphitheater1.JPG) | Wolfgang Glock | Public domain | 2007-08-04 |
| marathon | `img/marathon.webp` | Ο τύμβος των Αθηναίων στον Μαραθώνα | [The tumulus (tomb) of the Athenians at Marathon.jpg](https://commons.wikimedia.org/wiki/File:The_tumulus_(tomb)_of_the_Athenians_at_Marathon.jpg) | George E. Koronaios | CC0 | 2019-01-15 |
| fleet | `img/fleet.webp` | Η «Ολυμπιάς», αναπαράσταση τριήρους | [Triere Olympias at Paleon Faliron Museum.JPG](https://commons.wikimedia.org/wiki/File:Triere_Olympias_at_Paleon_Faliron_Museum.JPG) | Filos96 | Public domain | 2008-04-01 |
| hellespont | `img/hellespont.webp` | Ο Ελλήσποντος σε πίνακα του 19ου αιώνα | [A view of the Dardanelles).jpeg](https://commons.wikimedia.org/wiki/File:A_view_of_the_Dardanelles).jpeg) | Carlo Bossoli (1815–1884), painting | Public domain | 19th century |
| thermopylae | `img/thermopylae.webp` | Οι Θερμοπύλες σήμερα, από ψηλά | [Thermopylae-Air-View.jpg](https://commons.wikimedia.org/wiki/File:Thermopylae-Air-View.jpg) | Albinfo | Public domain | 2010-07 |
| athens | `img/athens.webp` | Η Ακρόπολη της Αθήνας σήμερα | [The Acropolis of Athens from Philopappos Hill on June 23, 2020.jpg](https://commons.wikimedia.org/wiki/File:The_Acropolis_of_Athens_from_Philopappos_Hill_on_June_23,_2020.jpg) | George E. Koronaios | CC0 | 2020-06-23 |
| salamis | `img/salamis.webp` | Το στενό της Σαλαμίνας σήμερα | [Strait of Salamis.jpg](https://commons.wikimedia.org/wiki/File:Strait_of_Salamis.jpg) | Jona Lendering | CC0 | 2019-01-16 |
| plataea | `img/plataea.webp` | Ο τόπος της μάχης των Πλαταιών σήμερα | [The battlefield of Plataea and the remains of the fortification wall of the city on April 10, 2019.jpg](https://commons.wikimedia.org/wiki/File:The_battlefield_of_Plataea_and_the_remains_of_the_fortification_wall_of_the_city_on_April_10,_2019.jpg) | George E. Koronaios | CC0 | 2019-04-10 |
| mycale | `img/mycale.webp` | Η Σάμος και η Μυκάλη, από ψηλά | [Mycale Strait from the air.jpg](https://commons.wikimedia.org/wiki/File:Mycale_Strait_from_the_air.jpg) | DanielMichaelPerry | CC0 | 2018-08-09 |
| end | `img/end.webp` | Ο Παρθενώνας σήμερα | [East Facade of the Parthenon on September 13, 2020.jpg](https://commons.wikimedia.org/wiki/File:East_Facade_of_the_Parthenon_on_September_13,_2020.jpg) | George E. Koronaios | CC0 | 2020-09-13 |

Captions say only what the picture shows. The tomb at Marathon is the Σωρός, the burial mound of the Athenians who fell in the battle (Thucydides 2.34; Pausanias 1.32.3; Livius, «Marathon (490 BCE)»). «Ολυμπιάς» is a modern reconstruction, and the caption says so.
