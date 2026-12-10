// Check a story's data against the rules in docs/new-story.md.
// Usage: node tools/check_story.mjs <storyDir> <docsDir>      e.g. node tools/check_story.mjs 1912 docs/1912
// Prints one line per problem and exits 1 on any FAIL; WARN lines do not fail (1821 predates some rules).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const [dir, docs] = process.argv.slice(2);
if (!dir || !docs) { console.error('usage: node tools/check_story.mjs <storyDir> <docsDir>'); process.exit(2); }
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
const files = ['data/land.js', 'js/geo.js', 'data/events.js', 'data/forts.js', 'data/regions_geo.js', 'data/regions.js'];
const missing = files.filter(f => !fs.existsSync(path.join(dir, f)));
if (missing.length) { console.log(`FAIL missing ${missing.join(', ')}`); process.exit(1); }
// top-level const is not a property of the context, so return what we need from the script itself
const src = files.map(read).join('\n;\n') + `\n;({EVENTS, FORTS, OWNER, PHASES, REGION_SHAPES, REGION_ISLES: typeof REGION_ISLES === 'undefined' ? {} : REGION_ISLES,
  ISLE: typeof ISLE === 'undefined' ? {} : ISLE, THREADS: typeof THREADS === 'undefined' ? {} : THREADS, LON0, LON1, LAT0, LAT1, parseDate})`;
const D = vm.runInNewContext(src, {console});
const html = read('index.html');
const col = html.match(/const COL = \{([^}]*)\}/);
const CATS = col ? [...col[1].matchAll(/(\w+):/g)].map(m => m[1]) : [];
const sourcesMd = fs.existsSync(path.join(docs, 'sources.md')) ? fs.readFileSync(path.join(docs, 'sources.md'), 'utf8') : '';
const cardsMd = fs.existsSync(path.join(docs, 'cards.md')) ? fs.readFileSync(path.join(docs, 'cards.md'), 'utf8') : '';

let fails = 0;
const fail = m => { fails++; console.log('FAIL ' + m); };
const warn = m => console.log('WARN ' + m);
const words = s => s.trim().split(/\s+/).filter(Boolean).length;
const strings = o => typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strings) : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : [];

if (!CATS.length) fail('no COL categories found in index.html');
const ids = new Set();
let lastT = -Infinity;
for (const e of D.EVENTS) {
  const tag = `event ${e.id}:`;
  // people is optional (some events have no main person); lon/lat only for events drawn on the main map
  for (const k of ['id', 'y', 'date', 'place', 'cat', 'title', 'text', 'why', 'src', ...(e.offmap || e.inset ? [] : ['lon', 'lat'])])
    if (e[k] === undefined || e[k] === '' || (Array.isArray(e[k]) && !e[k].length)) fail(`${tag} missing ${k}`);
  if (ids.has(e.id)) fail(`${tag} duplicate id`); ids.add(e.id);
  if (CATS.length && !CATS.includes(e.cat)) fail(`${tag} cat ${e.cat} not in COL`);
  const t = D.parseDate(e.date, e.at);   // at: decimal year for a card dated by a range of months
  if (Math.floor(t) !== e.y) fail(`${tag} date ${e.date} is not in year ${e.y}`);
  if (t < lastT - 1e-9) fail(`${tag} date ${e.date} is before the previous event`);
  lastT = Math.max(lastT, t);
  const tw = words(e.text || ''), ww = words(e.why || '');
  if (tw < 60 || tw > 95) warn(`${tag} text has ${tw} words (60–95)`);
  if (ww < 20 || ww > 40) warn(`${tag} why has ${ww} words (20–40)`);
  if (strings(e).some(s => s.includes('—'))) fail(`${tag} em dash`);
  if (/\.\s*$/.test(e.title || '')) fail(`${tag} title ends with a full stop`);
  if (!e.inset && !e.offmap && (e.lon < D.LON0 || e.lon > D.LON1 || e.lat < D.LAT0 || e.lat > D.LAT1)) fail(`${tag} ${e.lon},${e.lat} outside the map frame`);
  if (!cardsMd.includes(e.id)) fail(`${tag} not in ${docs}/cards.md`);
  if (!sourcesMd.includes(e.id)) fail(`${tag} not in ${docs}/sources.md`);
}

// moves and threads (docs/new-story.md, section 5): known sides and kinds, inside the frame, recorded in the «Κινήσεις» section of cards.md
const KINDS = ['army', 'fleet', 'retreat', 'flight'];
const movesMd = cardsMd.split('## Κινήσεις')[1] || '';
for (const e of D.EVENTS) {
  const tag = `event ${e.id}:`;
  if (e.thread && !D.THREADS[e.thread]) fail(`${tag} thread ${e.thread} not in THREADS`);
  for (const [k, m] of (e.moves || []).entries()) {
    if (!(m.who && D.OWNER[m.who]) && !(m.col && m.whoLabel)) fail(`${tag} move ${k} needs who (in OWNER) or col and whoLabel`);
    if (!KINDS.includes(m.kind)) fail(`${tag} move ${k} kind ${m.kind} not one of ${KINDS.join(', ')}`);
    if (!Array.isArray(m.via) || m.via.length < 2) fail(`${tag} move ${k} needs at least two points`);
    for (const [lon, lat] of m.via || []) if (lon < D.LON0 || lon > D.LON1 || lat < D.LAT0 || lat > D.LAT1) fail(`${tag} move ${k} point ${lon},${lat} outside the map frame`);
    if (strings(m).some(s => s.includes('—'))) fail(`${tag} move ${k} em dash`);
  }
  // a point [lon, lat, 'dir'] is a direction, not a named place: its row in «Κινήσεις» marks it *direction*
  const dirs = (e.moves || []).flatMap(m => m.via || []).filter(p => p[2] !== undefined && (p[2] !== 'dir' ? fail(`${tag} point marker ${p[2]} is not 'dir'`) : true)).length;
  const row = movesMd.split('\n').find(l => l.startsWith('| `' + e.id + '`'));
  const marked = row ? (row.match(/\*direction\*/g) || []).length : 0;
  if (row && marked !== dirs) fail(`${tag} ${dirs} direction points in the data, ${marked} marked *direction* in its «Κινήσεις» row`);
  if ((e.moves || e.thread) && !movesMd.includes('`' + e.id + '`')) fail(`${tag} moves or thread not recorded in the «Κινήσεις» section of ${docs}/cards.md`);
}
for (const [k, t] of Object.entries(D.THREADS)) if (!D.OWNER[t.who]) fail(`thread ${k}: who ${t.who} not in OWNER`);

for (const f of D.FORTS) {
  if (!D.OWNER[f.start]) fail(`fort ${f.name}: start owner ${f.start} not in OWNER`);
  let t0 = -Infinity;
  for (const c of f.ch) {
    if (!D.OWNER[c[1]]) fail(`fort ${f.name}: owner ${c[1]} not in OWNER`);
    const t = D.parseDate(c[0], c[3]);
    if (t < t0) fail(`fort ${f.name}: change ${c[0]} out of order`);
    t0 = t;
  }
  if (strings(f).some(s => s.includes('—'))) fail(`fort ${f.name}: em dash`);
}

const known = k => k in D.REGION_SHAPES || k in D.REGION_ISLES;
for (const [i, p] of D.PHASES.entries()) {
  const tag = `phase ${i} (${p.from}):`;
  const own = p.own || Object.fromEntries((p.G || []).map(k => [k, 'G']));
  for (const [k, o] of Object.entries(own)) {
    if (!known(k)) fail(`${tag} region ${k} has no shape`);
    if (!D.OWNER[o]) fail(`${tag} region ${k} owner ${o} not in OWNER`);
  }
  for (const k of p.U || []) if (!known(k)) fail(`${tag} region ${k} has no shape`);
  for (const k of [...Object.keys(own), ...(p.U || [])]) if (k in own && (p.U || []).includes(k)) fail(`${tag} region ${k} both owned and uncoloured`);
  // regions of multi-side phases are recorded by key in the docs; 1821's are recorded by Greek name
  if (p.own) for (const k of Object.keys(own)) if (!sourcesMd.includes('`' + k + '`')) fail(`${tag} region ${k} not recorded in ${docs}/sources.md`);
}

console.log(fails ? `${fails} failures` : `OK ${D.EVENTS.length} events, ${D.FORTS.length} forts, ${D.PHASES.length} phases`);
process.exit(fails ? 1 : 0);
