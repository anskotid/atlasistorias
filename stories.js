// The stories on the home page. Add a story here only when it is ready: no placeholders.
// lon/lat: where the story's point sits on the home map (same box as assets/greece.svg).
// label: the big name on the card (a year or a short name).
// prefetch: the story's own files, fetched ahead so the story draws as soon as the dive lands.
// from/to: the years of the story, for the timeline at the bottom of the home page (negative: π.Χ.).
// kids: a story for primary school (the «Για παιδιά» badge).
const STORIES = [
  {
    id: 'persikoi',
    label: '480 π.Χ.',
    path: 'persikoi/',
    title: 'Οι Περσικοί Πόλεμοι',
    years: '499–479 π.Χ.',
    from: -499,
    to: -479,
    where: 'Αθήνα, Αιγαίο, Μικρά Ασία',
    kids: true,
    blurb: 'Για την τάξη: από την επανάσταση των Ιώνων στη Σαλαμίνα και στις Πλαταιές, με εικόνες, βίντεο και κουίζ.',
    facts: ['9 γεγονότα', '3 βίντεο', '5 ερωτήσεις'],
    lon: 23.97,
    lat: 38.15,
    prefetch: ['../kids/kids.css', '../kids/map.js', '../kids/geo.js', '../kids/nav.js', '../kids/kids.js', 'data/screens.js']
  },
  {
    id: '1821',
    label: '1821',
    path: '1821/',
    title: 'Η Ελληνική Επανάσταση',
    years: '1814–1833',
    from: 1814,
    to: 1833,
    where: 'Πελοπόννησος, Ρούμελη, νησιά',
    blurb: 'Από τη Φιλική Εταιρεία στο ανεξάρτητο κράτος, γεγονός προς γεγονός πάνω στον χάρτη.',
    facts: ['26 γεγονότα', '10 κάστρα', 'Ζώνες ελέγχου ανά φάση'],
    lon: 22.3,
    lat: 37.5,
    prefetch: ['js/geo.js', 'data/land.js', 'data/events.js', 'data/forts.js', 'data/regions_geo.js', 'data/regions.js']
  },
  {
    id: '1912',
    label: '1912',
    path: '1912/',
    title: 'Οι Βαλκανικοί Πόλεμοι',
    years: '1912–1913',
    from: 1909,
    to: 1913,
    where: 'Μακεδονία, Ήπειρος, Θράκη, Αιγαίο',
    blurb: 'Από το κίνημα στο Γουδί στη Συνθήκη του Βουκουρεστίου: οι δύο πόλεμοι που άλλαξαν τον χάρτη των Βαλκανίων.',
    facts: ['27 γεγονότα', '16 κάστρα και πόλεις', 'Ζώνες ελέγχου ανά φάση'],
    lon: 22.94,
    lat: 40.64,
    prefetch: ['js/geo.js', 'data/land.js', 'data/events.js', 'data/forts.js', 'data/regions_geo.js', 'data/regions.js']
  }
];
