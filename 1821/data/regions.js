// Historical regions, used only for the soft control zones of 1821–1829.
// Land regions (REGION_SHAPES) come from data/regions_geo.js: unions of today's municipalities, built by
// tools/build_regions.py, a documented stand-in for regions that had no fixed borders. Island regions point at coastline rings.
// Island regions: names from ISLANDS, extra [lon, lat] points for islands without a name there.
const REGION_ISLES = {
  ydra: ['Ύδρα'], spetses: ['Σπέτσες'], psara: ['Ψαρά'], samos: ['Σάμος'], chios: ['Χίος'], skyros: ['Σκύρος'],
  aigina: ['Αίγινα'], salamina: ['Σαλαμίνα'], poros: ['Πόρος'], agkistri: [[23.35, 37.69]],
  skiathos: ['Σκιάθος'], skopelos: ['Σκόπελος'], alonnisos: [[23.88, 39.15]],
  evia: [[23.6, 38.6]],
  kriti: [[24.9, 35.25]]
};
// The Cyclades are split by island name, filled in per phase (which ones joined the revolution).
const CYCLADES = ['Άνδρος', 'Τήνος', 'Μύκονος', 'Σύρος', 'Κέα', 'Κύθνος', 'Σέριφος', 'Σίφνος', 'Μήλος', 'Πάρος', 'Νάξος', 'Αμοργός', 'Ίος', 'Θήρα'];
// Phases of the war: from (date as taught), legend label, G regions broadly held by the revolutionaries, U regions left
// uncoloured (mixed, contested, neutral, or without two sources), cyc: Cyclades that joined (the other Cyclades are uncoloured).
// Everything else is Ottoman. Sources and the reasoning per region: docs/1821/sources.md.
const PELOP = ['achaia', 'ilia', 'messinia', 'mani', 'lakonia', 'arkadia', 'argolida', 'korinthia'];
const CYC_1821 = ['Νάξος', 'Άνδρος', 'Μύκονος', 'Πάρος', 'Κέα', 'Κύθνος', 'Τήνος'];
const CYC_1822 = [...CYC_1821, 'Σέριφος', 'Σίφνος', 'Αμοργός', 'Ίος', 'Θήρα'];   // also P3–P4: no source reports Ottoman reoccupation
const ISLES_GREEK = ['ydra', 'spetses', 'samos', 'aigina', 'skiathos', 'skopelos'];   // revolutionary in every phase
const PHASES = [
  {from: '25 Μαρτίου 1821', label: '1821: η Επανάσταση απλώνεται', cyc: CYC_1821,
   G: [...PELOP, 'dytiki', 'fokida', ...ISLES_GREEK, 'psara', 'salamina'],
   U: ['viotia', 'attiki', 'fthiotida', 'evrytania', 'evia', 'kriti', 'poros', 'agkistri', 'alonnisos', 'skyros']},
  {from: 'Ιανουάριος 1822', label: '1822–1824: η Επανάσταση στο απόγειο', cyc: CYC_1822,
   G: [...PELOP, 'attiki', 'dytiki', ...ISLES_GREEK, 'psara', 'salamina', 'poros'],
   U: ['viotia', 'fokida', 'fthiotida', 'evrytania', 'evia', 'kriti', 'agkistri', 'alonnisos', 'skyros']},
  {from: '20 Ιουνίου 1824', label: '1822–1824: η Επανάσταση στο απόγειο', cyc: CYC_1822,
   G: [...PELOP, 'attiki', 'dytiki', ...ISLES_GREEK, 'salamina', 'poros'],
   U: ['viotia', 'fokida', 'fthiotida', 'evrytania', 'evia', 'kriti', 'psara', 'agkistri', 'alonnisos', 'skyros']},
  {from: 'Φεβρουάριος 1825', label: '1825–1826: ο Ιμπραήμ στην Πελοπόννησο', cyc: CYC_1822,
   G: ['mani', 'lakonia', 'argolida', 'korinthia', 'attiki', ...ISLES_GREEK, 'poros', 'skyros'],
   U: ['achaia', 'dytiki', 'fokida', 'viotia', 'fthiotida', 'evrytania', 'psara', 'salamina', 'agkistri', 'alonnisos']},
  {from: '10 Απριλίου 1826', label: '1826–1828: η Ρούμελη ξαναχάνεται', cyc: CYC_1822,
   G: ['mani', 'lakonia', 'argolida', 'korinthia', ...ISLES_GREEK, 'poros', 'salamina', 'skyros'],
   U: ['arkadia', 'achaia', 'attiki', 'psara', 'agkistri', 'alonnisos']},
  {from: '24 Μαΐου 1827', label: '1826–1828: η Ρούμελη ξαναχάνεται', cyc: CYC_1822,
   G: ['mani', 'lakonia', 'argolida', 'korinthia', ...ISLES_GREEK, 'poros', 'salamina', 'skyros'],
   U: ['arkadia', 'achaia', 'psara', 'agkistri', 'alonnisos']},
  {from: 'Σεπτέμβριος 1828', label: '1828–1829: η Πελοπόννησος ελεύθερη', cyc: CYCLADES,
   G: [...PELOP, 'viotia', 'fokida', 'fthiotida', ...ISLES_GREEK, 'poros', 'salamina', 'skyros'],
   U: ['dytiki', 'evrytania', 'psara', 'agkistri', 'alonnisos']},
  {from: '18 Απριλίου 1829', label: '1829: απελευθερώνεται και η Ρούμελη', cyc: CYCLADES,
   G: [...PELOP, 'dytiki', 'evrytania', 'viotia', 'fokida', 'fthiotida', ...ISLES_GREEK, 'poros', 'salamina', 'skyros'],
   U: ['psara', 'agkistri', 'alonnisos']}
];
