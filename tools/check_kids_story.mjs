// Check a kids' story against docs/superpowers/specs/2026-12-10-kids-persian-wars-design.md and docs/new-kids-story.md.
// Usage: node tools/check_kids_story.mjs <storyDir> <docsDir> [--draft]     e.g. node tools/check_kids_story.mjs persikoi docs/persikoi
// Prints one line per problem and «OK …» at the end when nothing failed; exits 1 on any FAIL.
// --draft: placeholders (pictures, videos, quiz) and missing records are WARN, not FAIL.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const args = process.argv.slice(2);
const draft = args.includes('--draft');
const [dir, docs] = args.filter(a => a !== '--draft');
if (!dir || !docs) { console.error('usage: node tools/check_kids_story.mjs <storyDir> <docsDir> [--draft]'); process.exit(2); }

const src = fs.readFileSync(path.join(dir, 'data/screens.js'), 'utf8');
const D = vm.runInNewContext(src + '\n;({STORY, SIDES, PLACES, GLOSSARY, SCREENS})', {});
const doc = f => { const p = path.join(docs, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; };
const cardsMd = doc('cards.md'), sourcesMd = doc('sources.md'), mediaMd = doc('media.md');

let fails = 0;
const fail = m => { fails++; console.log('FAIL ' + m); };
const warn = m => console.log('WARN ' + m);
const soft = m => (draft ? warn : fail)(m);       // a problem that a draft may still have

const BOX = { lon: [19.3, 29.3], lat: [34.8, 41.85] };
const inMap = (lon, lat) => lon >= BOX.lon[0] && lon <= BOX.lon[1] && lat >= BOX.lat[0] && lat <= BOX.lat[1];
const words = s => s.trim().split(/\s+/).filter(Boolean);
// «π.Χ.» does not end a sentence; Greek «;» is a question mark.
const sentences = s => s.replace(/π\.Χ\./g, 'πΧ').split(/(?<=[.;;!])\s+/).map(t => t.trim()).filter(Boolean);
const YEAR = /^\d{3}(–\d{3})? π\.Χ\.$/;
const NEED = {
  intro: ['view'],
  event: ['id', 'year', 'title', 'line', 'at', 'view', 'pic'],
  video: ['heading', 'title'],
  end: ['title', 'line', 'view'],
  quiz: ['answers']
};

for (const [k, p] of Object.entries(D.PLACES))
  if (!inMap(p[0], p[1])) fail(`place ${k} is outside the map`);

D.SCREENS.forEach((s, i) => {
  const tag = `screen ${i + 1}${s.kind === 'event' ? ` (${s.id})` : s.kind === 'video' || s.kind === 'quiz' ? ` (${s.kind})` : ''}`;
  if (!NEED[s.kind]) { fail(`screen ${i + 1}: unknown kind ${s.kind}`); return; }
  for (const f of NEED[s.kind]) if (s[f] === undefined || s[f] === '') fail(`${tag}: missing ${f}`);

  for (const k of [...(s.places || []), ...(s.at ? [s.at] : [])])
    if (!D.PLACES[k]) fail(`${tag}: unknown place ${k}`);
  for (const m of s.moves || []) {
    if (!D.SIDES[m.who]) fail(`${tag}: unknown side ${m.who}`);
    for (const [lon, lat] of m.via) if (!inMap(lon, lat)) fail(`${tag}: move point ${lon},${lat} is outside the map`);
  }
  if (s.word && !D.GLOSSARY[s.word]) fail(`${tag}: unknown word ${s.word}`);

  if (s.kind === 'event' || s.kind === 'end') {
    // The screen shows one line; the teacher tells the story (decision of 10 December 2026).
    if (s.line) {
      const n = words(s.line).length, ss = sentences(s.line);
      if (n > 12) fail(`${tag}: line has ${n} words, max 12`);
      if (ss.length !== 1) fail(`${tag}: line has ${ss.length} sentences, needs 1`);
    }
    for (const f of ['text', 'trad']) if (s[f] !== undefined) fail(`${tag}: ${f} is no longer shown, use line`);
    for (const t of [s.line, s.title]) if (t && t.includes('—')) fail(`${tag}: em dash`);
    if (s.title && words(s.title).length > 5) fail(`${tag}: title has ${words(s.title).length} words, max 5`);
    if (s.pic?.todo) soft(`${tag}: placeholder picture`);
    else if (s.pic?.src) {
      if (!fs.existsSync(path.join(dir, s.pic.src))) fail(`${tag}: picture ${s.pic.src} is missing`);
      if (!mediaMd.includes(s.pic.src)) fail(`${tag}: picture ${s.pic.src} is not in media.md`);
    }
  }
  if (s.kind === 'event') {
    if (s.year && !YEAR.test(s.year)) fail(`${tag}: year «${s.year}» is not like «490 π.Χ.»`);
    if (!new RegExp(`^## ${s.id}(:|\\s|$)`, 'm').test(cardsMd)) soft(`${tag}: no «## ${s.id}» in cards.md`);
    if (!new RegExp(`^\\| ${s.id} \\|`, 'm').test(sourcesMd)) soft(`${tag}: no row in sources.md`);
  }
  if (s.kind === 'video') {
    if (!s.yt) soft(`${tag}: placeholder video`);
    else if (!mediaMd.includes(s.yt)) fail(`${tag}: video ${s.yt} is not in media.md`);
  }
  if (s.kind === 'quiz') {
    if (!s.q || !s.why || (s.answers || []).some(a => !a)) soft(`${tag}: placeholder quiz`);
    const n = (s.answers || []).length;
    if (!(Number.isInteger(s.ok) && s.ok >= 0 && s.ok < n)) fail(`${tag}: ok ${s.ok} is not one of the ${n} answers`);
  }
});

if (fails) process.exit(1);
console.log(`OK ${D.STORY.id}: ${D.SCREENS.length} screens${draft ? ' (draft)' : ''}`);
