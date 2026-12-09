// Geography for the 1912–1913 map: projection, real coastlines (data/land.js), relief zones, cities.
// Coordinates are degrees (lon, lat). Zones and treaty lines are approximate and marked as such on the page.
// the frame reaches past the Danube (all of Bulgaria, southern Serbia) and Montenegro, with a margin: the stage fades
// at its edges (the mask on #stage), so places near the frame would be dimmed
const LON0 = 17.6, LON1 = 29.6, LAT0 = 34.4, LAT1 = 45.3;
const CS = Math.cos(39.9 * Math.PI / 180), K = 110;
const W = (LON1 - LON0) * K * CS, H = (LAT1 - LAT0) * K;
const P = (lon, lat) => [(lon - LON0) * K * CS, (LAT1 - lat) * K];
const invP = (x, y) => [x / (K * CS) + LON0, LAT1 - y / K];

// ---- real coastlines from data/land.js ----
const POLYS = {}; LAND.forEach((r, i) => POLYS['r' + i] = r);

// named islands: name, lon, lat inside the island
const ISLANDS = [
  ['Κέρκυρα',19.9,39.6],
  ['Λευκάδα',20.65,38.72],
  ['Κεφαλονιά',20.55,38.22],
  ['Ιθάκη',20.68,38.38],
  ['Ζάκυνθος',20.8,37.78],
  ['Κύθηρα',22.98,36.25],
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
  [28.8,39.5,.5],[29.0,36.9,.3],[20.3,40.5,.35],[20.6,39.75,.25],
  [23.4,41.75,.3],[23.55,42.15,.3],[22.5,42.15,.25],[20.9,42.05,.3],[20.55,41.75,.3],[19.85,42.45,.35],[20.85,40.35,.25],
  [22.0,40.6,.2],[22.9,41.36,.15],[27.6,41.9,.3],[25.2,42.6,.3],[21.4,42.5,.3],[19.95,41.3,.25]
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

// cities shown when the camera is close: name, lon, lat
const CITIES = [
  ['Αθήνα',23.73,37.98],['Λάρισα',22.42,39.64],['Άρτα',20.99,39.16],['Πρέβεζα',20.75,38.96],['Ιωάννινα',20.85,39.66],
  ['Κοζάνη',21.79,40.3],['Βέροια',22.2,40.52],['Θεσσαλονίκη',22.94,40.64],['Κιλκίς',22.87,40.99],['Σέρρες',23.55,41.09],
  ['Δράμα',24.15,41.15],['Καβάλα',24.41,40.94],['Ξάνθη',24.88,41.14],['Κομοτηνή',25.4,41.12],['Δεδεαγάτς (Αλεξανδρούπολη)',25.87,40.85],
  ['Αδριανούπολη',26.56,41.68],['Κωνσταντινούπολη',28.97,41.01],['Καλλίπολη',26.67,40.41],['Φιλιππούπολη',24.75,42.15],
  ['Σκόπια',21.43,42.0],['Μοναστήρι',21.33,41.03],['Φλώρινα',21.41,40.78],['Κορυτσά',20.78,40.62],['Αργυρόκαστρο',20.14,40.08],
  ['Αυλώνα',19.49,40.47],['Δυρράχιο',19.45,41.32],['Σκόδρα',19.51,42.07],['Μυτιλήνη',26.55,39.11],['Χίος',26.14,38.37],
  ['Σμύρνη',27.13,38.42],['Χανιά',24.02,35.51],['Ηράκλειο',25.13,35.34]
];

const ringNear = (lon, lat) => {
  for (const r of LAND) if (pip([lon, lat], r)) return r;
  let best = null, bd = .2; // fall back to the closest small ring
  for (const r of LAND) { if (r.length > 400) continue; const cx = r.reduce((a, p) => a + p[0], 0) / r.length, cy = r.reduce((a, p) => a + p[1], 0) / r.length, d = Math.hypot((cx - lon) * CS, cy - lat); if (d < bd) { bd = d; best = r; } }
  return best;
};
const ISLE = {}; for (const [n, lo, la] of ISLANDS) ISLE[n] = ringNear(lo, la);
const MAIN_RINGS = [...new Set([ringNear(23.73, 37.98), ringNear(22.37, 37.51)])];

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
