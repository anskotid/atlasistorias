// Geography for the 1821 map: projection, real coastlines (data/land.js), relief zones, territories, cities.
// Coordinates are degrees (lon, lat). Territory outlines are indicative and marked as such on the page.
const LON0 = 19.3, LON1 = 29.3, LAT0 = 34.8, LAT1 = 41.85;
const CS = Math.cos(38.3 * Math.PI / 180), K = 110;
const W = (LON1 - LON0) * K * CS, H = (LAT1 - LAT0) * K;
const P = (lon, lat) => [(lon - LON0) * K * CS, (LAT1 - lat) * K];
const invP = (x, y) => [x / (K * CS) + LON0, LAT1 - y / K];

// ---- real coastlines from data/land.js ----
const POLYS = {}; LAND.forEach((r, i) => POLYS['r' + i] = r);

// named islands: name, lon, lat inside the island, group ('ion' = Ionian, British protection 1815-1864)
const ISLANDS = [
  ['Κέρκυρα',19.9,39.6,'ion'],
  ['Λευκάδα',20.65,38.72,'ion'],
  ['Κεφαλονιά',20.55,38.22,'ion'],
  ['Ιθάκη',20.68,38.38,'ion'],
  ['Ζάκυνθος',20.8,37.78,'ion'],
  ['Κύθηρα',22.98,36.25,'ion'],
  ['Σαλαμίνα',23.48,37.92],
  ['Αίγινα',23.48,37.74],
  ['Πόρος',23.47,37.51],
  ['Ύδρα',23.47,37.34],
  ['Σπέτσες',23.15,37.26],
  ['Σκιάθος',23.47,39.16],
  ['Σκόπελος',23.7,39.12],
  ['Σκύρος',24.55,38.88],
  ['Άνδρος',24.85,37.83],
  ['Τήνος',25.12,37.6],
  ['Μύκονος',25.35,37.45],
  ['Σύρος',24.92,37.44],
  ['Κέα',24.33,37.62],
  ['Κύθνος',24.42,37.4],
  ['Σέριφος',24.48,37.15],
  ['Σίφνος',24.7,36.98],
  ['Μήλος',24.42,36.7],
  ['Πάρος',25.15,37.06],
  ['Νάξος',25.48,37.05],
  ['Αμοργός',25.9,36.85],
  ['Ίος',25.3,36.72],
  ['Θήρα',25.43,36.42],
  ['Ικαρία',26.15,37.6],
  ['Σάμος',26.8,37.73],
  ['Χίος',26.0,38.38],
  ['Ψαρά',25.57,38.58],
  ['Λέσβος',26.3,39.17],
  ['Λήμνος',25.25,39.9],
  ['Ίμβρος',25.85,40.18],
  ['Θάσος',24.7,40.68],
  ['Σαμοθράκη',25.55,40.47],
  ['Τένεδος',26.03,39.83],
  ['Κως',27.15,36.85],
  ['Κάλυμνος',26.98,37.0],
  ['Πάτμος',26.55,37.32],
  ['Λέρος',26.85,37.15],
  ['Αστυπάλαια',26.35,36.57],
  ['Κάσος',26.92,35.38],
  ['Κάρπαθος',27.15,35.6],
  ['Ρόδος',28.0,36.2]
];
function pip(pt, poly) {
  let [x, y] = pt, inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function landAt(lon, lat) { for (const k in POLYS) if (pip([lon, lat], POLYS[k])) return k; return null; }
const pathOf = poly => 'M' + poly.map(p => P(...p).map(v => v.toFixed(1)).join(',')).join('L') + 'Z';

// mountain zones: lon, lat, radius (deg lat)
const MOUNTAINS = [
  [20.95,40.15,.35],[21.2,39.6,.35],[21.6,39.1,.28],[22.2,38.62,.2],[22.55,38.55,.14],[22.25,38.8,.12],[22.45,39.05,.14],
  [22.35,40.08,.2],[23.05,39.4,.09],[21.9,40.95,.4],[24.6,41.45,.4],[25.4,41.45,.3],[21.1,38.75,.14],[21.75,38.0,.15],
  [22.3,38.0,.17],[22.2,37.62,.14],[22.35,36.95,.2],[22.38,37.15,.12],[22.62,37.22,.16],[23.7,38.17,.08],[22.9,38.35,.1],
  [23.85,38.6,.1],[24.0,35.3,.12],[24.8,35.22,.12],[25.5,35.12,.1],[26.85,39.75,.2],[27.6,38.9,.45],[28.3,37.6,.45],
  [28.8,39.5,.5],[29.0,36.9,.3],[20.3,40.5,.35],[20.6,39.75,.25]
];
function mountainScore(lon, lat) {
  let best = 9;
  for (const [mx, my, r] of MOUNTAINS) {
    const d = Math.hypot((lon - mx) * CS, lat - my) / r;
    if (d < best) best = d;
  }
  return best;
}
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// Treaty borders. Lines follow the treaties' description (rivers, gulfs) and are drawn approximately; the page says so.
// 1830, London Protocol: Achelous (Aspropotamos) to Spercheios. 1832: Gulf of Arta to Gulf of Volos.
// London Protocol 3 Feb 1830, art. 2: Acheloos mouth, lakes Lysimachia-Trichonida, Artotina, Oeta ridge, Spercheios mouth. Approximate course.
const BORDER_1830 = [[21.10,38.33],[21.20,38.45],[21.28,38.56],[21.40,38.56],[21.55,38.57],[21.75,38.62],[22.00,38.66],[22.23,38.70],[22.30,38.78],[22.45,38.82],[22.55,38.86]];
const STATE_1830 = [...BORDER_1830, [22.8,38.84],[24.2,38.6],[24.2,36.0],[21.0,36.2],[20.9,38.2]];
// Constantinople 9 Jul 1832: Gulf of Arta to Gulf of Volos along the Othrys crest; Arta and Volos stay Ottoman. Approximate course.
const BORDER_1832 = [[21.10,39.04],[21.25,39.08],[21.6,39.02],[21.95,39.08],[22.3,39.0],[22.6,39.05],[22.85,39.12]];
const STATE_1832 = [...BORDER_1832, [23.4,39.3],[24.0,39.3],[24.8,38.95],[25.0,38.5],[25.4,37.75],[26.05,36.95],[26.0,36.4],[25.0,36.2],[23.4,36.0],[23.25,36.4],[22.8,36.4],[21.0,36.6],[21.05,38.3],[20.92,38.6],[20.78,38.85],[20.85,38.98]];

// cities: name, lon, lat, owner at end of 1821 (G greek, O ottoman), in 1832 state?
const CITIES = [
  ['Τριπολιτσά',22.37,37.51,'G'],['Καλαμάτα',22.11,37.04,'G'],['Ναύπλιο',22.80,37.57,'O'],['Πάτρα',21.73,38.25,'O'],
  ['Μεθώνη',21.70,36.82,'O'],['Μονεμβασιά',23.05,36.69,'G'],['Μεσολόγγι',21.43,38.37,'G'],['Αθήνα',23.73,37.98,'O'],
  ['Ύδρα',23.47,37.34,'G'],['Σπέτσες',23.15,37.26,'G'],['Ψαρά',25.57,38.58,'G'],['Χίος',26.0,38.37,'O'],
  ['Σμύρνη',27.13,38.42,'O'],['Κωνσταντινούπολη',28.97,41.01,'O'],['Λάρισα',22.42,39.64,'O'],['Ιωάννινα',20.85,39.66,'O'],
  ['Θεσσαλονίκη',22.94,40.64,'O'],['Λαμία',22.43,38.9,'O'],['Χανιά',24.02,35.51,'O'],['Ηράκλειο',25.13,35.34,'O']
];

const ringNear = (lon, lat) => {
  for (const r of LAND) if (pip([lon, lat], r)) return r;
  let best = null, bd = .2; // fall back to the closest small ring
  for (const r of LAND) { if (r.length > 400) continue; const cx = r.reduce((a, p) => a + p[0], 0) / r.length, cy = r.reduce((a, p) => a + p[1], 0) / r.length, d = Math.hypot((cx - lon) * CS, cy - lat); if (d < bd) { bd = d; best = r; } }
  return best;
};
const ISLE = {}; for (const [n, lo, la] of ISLANDS) ISLE[n] = ringNear(lo, la);
const MAIN_RINGS = [...new Set([ringNear(23.73, 37.98), ringNear(22.37, 37.51)])];
// Islands of the Greek state in 1830 and 1832 (same list): Euboea, N. Sporades, Skyros, the Cyclades incl. Amorgos, the Argo-Saronic islands.
const STATE_ISLES = (() => {
  const s = new Set(['Σαλαμίνα', 'Αίγινα', 'Πόρος', 'Ύδρα', 'Σπέτσες', 'Σκιάθος', 'Σκόπελος', 'Σκύρος'].map(n => ISLE[n]));
  [[23.6, 38.6], [23.88, 39.15], [23.35, 37.69]].forEach(p => s.add(ringNear(...p)));   // Εύβοια, Αλόννησος, Αγκίστρι
  for (const r of LAND) {   // Cyclades: ring centre inside the Cyclades box, east edge before Ikaria
    let a = 0, b = 0; for (const p of r) { a += p[0]; b += p[1]; } a /= r.length; b /= r.length;
    if (a >= 24.2 && a < 26.05 && b >= 36.2 && b <= 37.95) s.add(r);
  }
  MAIN_RINGS.forEach(m => s.delete(m));
  return [...s];
})();

// inset (Danubian principalities)
const INSET = {lon0:22.5,lon1:31.2,lat0:43.5,lat1:47.6,k:30,c:Math.cos(45.5*Math.PI/180)};
INSET.w = (INSET.lon1 - INSET.lon0) * INSET.k * INSET.c; INSET.h = (INSET.lat1 - INSET.lat0) * INSET.k;
const PI_ = (lon, lat) => [(lon - INSET.lon0) * INSET.k * INSET.c, (INSET.lat1 - lat) * INSET.k];
const DANUBE = [[22.5,44.6],[23.0,44.0],[23.6,43.8],[24.5,43.7],[25.5,43.65],[26.5,44.0],[27.3,44.1],[28.0,44.4],[28.1,45.2],[28.8,45.25],[29.7,45.2]];
const PRUT = [[26.6,47.6],[27.3,47.5],[27.9,47.0],[28.15,46.5],[28.2,45.9],[28.15,45.45]];
const INSET_PLACES = [['Ιάσιο',27.6,47.16],['Δραγατσάνι',24.26,44.66],['Οδησσός',30.73,46.48],['Βουκουρέστι',26.1,44.43]];

// "25 Μαρτίου 1821", "12–13 Μαΐου 1821", "Ιανουάριος 1828" -> decimal year (start of the day or month)
const MONTHS = ['ιαν', 'φεβ', 'μαρ', 'απρ', 'μαι', 'ιουν', 'ιουλ', 'αυγ', 'σεπ', 'οκτ', 'νοε', 'δεκ'];
function parseDate(s, override) {
  if (override) return override;
  const n = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const y = +n.match(/(\d{4})/)[1], d = n.match(/^(\d{1,2})\D/), w = n.split(/[\s–-]+/).find(x => MONTHS.some(m => x.startsWith(m)));
  let mi = w ? MONTHS.findIndex(m => w.startsWith(m)) : -1;
  if (w && w.startsWith('ιου')) mi = w.startsWith('ιουν') ? 5 : 6;
  return y + (mi < 0 ? 0 : mi / 12) + (d ? (+d[1] - 1) / 365 : 0);
}
