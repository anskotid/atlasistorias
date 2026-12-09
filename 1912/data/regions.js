// Control zones of 1912–1913 and the treaty lines.
// Regions (REGION_SHAPES) come from data/regions_geo.js: today's units as a documented stand-in, defined in docs/1912/regions.json.
// Each phase: from (date as taught), legend label, own: region -> owner (only where two sources agree), U: regions left
// uncoloured (mixed, contested, besieged or single-source), lines: treaty lines shown, borders: the phase shows treaty borders rather than control, note: added to the legend.
// Regions in neither list are not drawn. Sources and reasons per region: docs/1912/sources.md.
const REGION_ISLES = {};
const PHASES = [
  {from: "Σεπτέμβριος 1912", label: "Τα σύνορα πριν από τον πόλεμο",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "elassona": "O", "preveza": "O", "ipeiros": "O", "dytiki_makedonia": "O", "kentriki_makedonia": "O", "kilkis": "O", "serres": "O", "drama": "O", "kavala": "O", "thasos": "O", "samothraki": "O", "dytiki_thraki": "O", "didymoteicho": "O", "limnos": "O", "lesvos": "O", "chios": "O", "al_gjirokaster": "O", "al_korce": "O", "al_shkoder": "O", "al_rest": "O", "mk_vardar": "O", "mk_east": "O", "mk_strumica": "O", "mk_gevgelija": "O", "kosovo": "O", "me_new": "O", "bg_blagoevgrad": "O", "tr_edirne": "O", "tr_kirklareli": "O", "tr_tekirdag": "O", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "rs_core": "S", "bg_north": "B", "bg_dobruja": "B"},
   U: ["samos", "ikaria", "kriti", "dodekanisa", "rs_pcinja", "bg_haskovo", "bg_rodopi", "sanjak"],
   note: "Ως την ανακωχή του Νοεμβρίου 1912 οι ζώνες δείχνουν τα σύνορα πριν από τον πόλεμο· η προέλαση των στρατών φαίνεται στα κάστρα και τις πόλεις."},
  {from: "20 Νοεμβρίου 1912", label: "20 Νοεμβρίου 1912: η ανακωχή",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "rs_pcinja": "S", "elassona": "G", "preveza": "G", "dytiki_makedonia": "G", "kentriki_makedonia": "G", "thasos": "G", "samothraki": "G", "limnos": "G", "serres": "B", "drama": "B", "dytiki_thraki": "B", "bg_blagoevgrad": "B", "bg_rodopi": "B", "bg_haskovo": "B", "tr_kirklareli": "B", "mk_vardar": "S", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "ikaria": "G", "rs_core": "S", "bg_north": "B", "bg_dobruja": "B"},
   U: ["ipeiros", "kilkis", "kavala", "didymoteicho", "lesvos", "chios", "samos", "kriti", "dodekanisa", "al_gjirokaster", "al_korce", "al_shkoder", "al_rest", "mk_east", "mk_strumica", "mk_gevgelija", "kosovo", "me_new", "tr_edirne", "tr_tekirdag", "sanjak"],
   note: "Την ανακωχή κλείνει η Οθωμανική Αυτοκρατορία με τη Βουλγαρία· η Ελλάδα δεν τη δέχεται και συνεχίζει τον πόλεμο."},
  {from: "21 Φεβρουαρίου 1913", label: "21 Φεβρουαρίου 1913: τα Ιωάννινα",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "rs_pcinja": "S", "elassona": "G", "preveza": "G", "dytiki_makedonia": "G", "kentriki_makedonia": "G", "thasos": "G", "samothraki": "G", "limnos": "G", "serres": "B", "drama": "B", "dytiki_thraki": "B", "bg_blagoevgrad": "B", "bg_rodopi": "B", "bg_haskovo": "B", "tr_kirklareli": "B", "mk_vardar": "S", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "ikaria": "G", "ipeiros": "G", "rs_core": "S", "bg_north": "B", "bg_dobruja": "B"},
   U: ["kilkis", "kavala", "didymoteicho", "lesvos", "chios", "samos", "kriti", "dodekanisa", "al_gjirokaster", "al_korce", "al_shkoder", "al_rest", "mk_east", "mk_strumica", "mk_gevgelija", "kosovo", "me_new", "tr_edirne", "tr_tekirdag", "sanjak"]},
  {from: "13 Μαρτίου 1913", label: "13 Μαρτίου 1913: η Αδριανούπολη",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "rs_pcinja": "S", "elassona": "G", "preveza": "G", "dytiki_makedonia": "G", "kentriki_makedonia": "G", "thasos": "G", "samothraki": "G", "limnos": "G", "serres": "B", "drama": "B", "dytiki_thraki": "B", "bg_blagoevgrad": "B", "bg_rodopi": "B", "bg_haskovo": "B", "tr_kirklareli": "B", "mk_vardar": "S", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "ikaria": "G", "ipeiros": "G", "tr_edirne": "B", "rs_core": "S", "bg_north": "B", "bg_dobruja": "B"},
   U: ["kilkis", "kavala", "didymoteicho", "lesvos", "chios", "samos", "kriti", "dodekanisa", "al_gjirokaster", "al_korce", "al_shkoder", "al_rest", "mk_east", "mk_strumica", "mk_gevgelija", "kosovo", "me_new", "tr_tekirdag", "sanjak"]},
  {from: "17 Μαΐου 1913", label: "17 Μαΐου 1913: Συνθήκη του Λονδίνου",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "rs_pcinja": "S", "elassona": "G", "preveza": "G", "dytiki_makedonia": "G", "kentriki_makedonia": "G", "thasos": "G", "samothraki": "G", "limnos": "G", "serres": "B", "drama": "B", "dytiki_thraki": "B", "bg_blagoevgrad": "B", "bg_rodopi": "B", "bg_haskovo": "B", "tr_kirklareli": "B", "mk_vardar": "S", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "ikaria": "G", "ipeiros": "G", "lesvos": "G", "chios": "G", "samos": "G", "al_gjirokaster": "G", "al_korce": "G", "tr_edirne": "B", "rs_core": "S", "bg_north": "B", "bg_dobruja": "B"},
   U: ["kilkis", "kavala", "didymoteicho", "kriti", "dodekanisa", "al_shkoder", "al_rest", "mk_east", "mk_strumica", "mk_gevgelija", "kosovo", "me_new", "tr_tekirdag", "sanjak"],
   lines: ["london"]},
  {from: "1 Ιουλίου 1913", label: "Ιούλιος 1913: ο Β΄ Βαλκανικός Πόλεμος",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "rs_pcinja": "S", "elassona": "G", "preveza": "G", "dytiki_makedonia": "G", "kentriki_makedonia": "G", "thasos": "G", "samothraki": "G", "limnos": "G", "serres": "G", "drama": "G", "bg_blagoevgrad": "B", "bg_rodopi": "B", "bg_haskovo": "B", "tr_kirklareli": "B", "mk_vardar": "S", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "ikaria": "G", "ipeiros": "G", "lesvos": "G", "chios": "G", "samos": "G", "al_gjirokaster": "G", "al_korce": "G", "kilkis": "G", "kavala": "G", "rs_core": "S"},
   U: ["didymoteicho", "kriti", "dodekanisa", "al_shkoder", "al_rest", "mk_east", "mk_strumica", "mk_gevgelija", "kosovo", "me_new", "tr_tekirdag", "tr_edirne", "dytiki_thraki", "sanjak", "bg_north", "bg_dobruja"]},
  {from: "28 Ιουλίου 1913", label: "28 Ιουλίου 1913: Συνθήκη του Βουκουρεστίου",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "rs_pcinja": "S", "elassona": "G", "preveza": "G", "ipeiros": "G", "dytiki_makedonia": "G", "kentriki_makedonia": "G", "kilkis": "G", "serres": "G", "drama": "G", "kavala": "G", "thasos": "G", "samothraki": "G", "limnos": "G", "lesvos": "G", "chios": "G", "samos": "G", "ikaria": "G", "dytiki_thraki": "B", "bg_blagoevgrad": "B", "bg_rodopi": "B", "mk_vardar": "S", "mk_east": "S", "mk_gevgelija": "S", "tr_edirne": "O", "tr_kirklareli": "O", "tr_tekirdag": "O", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "rs_core": "S", "bg_north": "B", "bg_dobruja": "R"},
   U: ["didymoteicho", "dodekanisa", "al_gjirokaster", "al_korce", "al_shkoder", "al_rest", "mk_strumica", "kosovo", "me_new", "bg_haskovo", "kriti", "sanjak"],
   lines: ["bucharest_gs", "bucharest_gb"],
   borders: true,
   note: "Για την Ελλάδα, τη Σερβία και τη Βουλγαρία η φάση δείχνει τα σύνορα που ορίζει η συνθήκη, όχι ποιος κρατά κάθε περιοχή εκείνη την ημέρα."},
  {from: "Νοέμβριος 1913", label: "Δεκέμβριος 1913: η ένωση της Κρήτης",
   own: {"ellada_1881": "G", "bg_core": "B", "me_core": "M", "rs_south": "S", "rs_pcinja": "S", "elassona": "G", "preveza": "G", "ipeiros": "G", "dytiki_makedonia": "G", "kentriki_makedonia": "G", "kilkis": "G", "serres": "G", "drama": "G", "kavala": "G", "thasos": "G", "samothraki": "G", "limnos": "G", "lesvos": "G", "chios": "G", "samos": "G", "ikaria": "G", "dytiki_thraki": "B", "bg_blagoevgrad": "B", "bg_rodopi": "B", "mk_vardar": "S", "mk_east": "S", "mk_gevgelija": "S", "tr_edirne": "O", "tr_kirklareli": "O", "tr_tekirdag": "O", "tr_istanbul": "O", "tr_canakkale": "O", "tr_asia": "O", "kriti": "G", "rs_core": "S", "bg_north": "B", "bg_dobruja": "R"},
   U: ["didymoteicho", "dodekanisa", "al_gjirokaster", "al_korce", "al_shkoder", "al_rest", "mk_strumica", "kosovo", "me_new", "bg_haskovo", "sanjak"],
   lines: ["bucharest_gs", "bucharest_gb"],
   note: "Η Κρήτη ενώνεται τυπικά με την Ελλάδα την 1η Δεκεμβρίου 1913."}
];
// Treaty lines. London (art. 2) names only Αίνος and Μήδεια: the straight line is schematic. The 1913 lines in Macedonia are
// traced from today's border (Natural Earth admin-1), which follows them; east of lon 24 the Greek–Bulgarian line runs
// down the Νέστος to its mouth (art. 5 of the Treaty of Bucharest). All are approximate and the legend says so.
const BORDERS = {
  london: {label: "Γραμμή Αίνου–Μήδειας", at: [27.2, 41.05],
    pts: [[26.08, 40.72], [28.09, 41.63]]},
  bucharest_gs: {label: "Ελληνοσερβικό σύνορο 1913", at: [21.9, 41.17],
    pts: [[20.97, 40.85], [21.18, 40.87], [21.3, 40.86], [21.4, 40.91], [21.51, 40.9], [21.58, 40.87], [21.69, 40.93], [21.77, 40.92], [21.78, 40.96], [21.89, 41.05], [21.91, 41.1], [22.05, 41.15], [22.1, 41.12], [22.21, 41.16], [22.3, 41.15], [22.31, 41.12], [22.38, 41.13], [22.45, 41.11], [22.59, 41.13], [22.64, 41.18], [22.7, 41.14], [22.73, 41.17], [22.75, 41.32], [22.83, 41.34], [22.92, 41.34]]},
  bucharest_gb: {label: "Ελληνοβουλγαρικό σύνορο 1913", at: [23.8, 41.62],
    pts: [[22.92, 41.34], [23.16, 41.32], [23.2, 41.33], [23.22, 41.38], [23.29, 41.4], [23.33, 41.37], [23.41, 41.4], [23.51, 41.4], [23.61, 41.37], [23.67, 41.4], [23.75, 41.4], [23.78, 41.43], [23.85, 41.44], [23.89, 41.46], [23.95, 41.44], [24.0, 41.46], [24.5, 41.27], [24.73, 41.17], [24.79, 41.06], [24.8, 40.87]]}
};
