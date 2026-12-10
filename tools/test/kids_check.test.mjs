// Tests for tools/check_kids_story.mjs: one good story, then one change per rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const TOOL = new URL('../check_kids_story.mjs', import.meta.url).pathname;
// The one line under the map and picture: one sentence, 12 words at most. The teacher tells the rest.
const LINE = 'Οι Αθηναίοι και οι Πλαταιείς νικούν τους Πέρσες στον Μαραθώνα.';

function base() {
  return {
    PLACES: { athina: [23.726, 37.972, 'Αθήνα'], marathonas: [23.978, 38.118, 'Μαραθώνας'] },
    GLOSSARY: { oplitis: ['οπλίτης', 'πεζός στρατιώτης'] },
    SIDES: { G: { name: 'Έλληνες', color: '#2563c9' }, P: { name: 'Πέρσες', color: '#d9822b' } },
    SCREENS: [
      { kind: 'intro', view: [25, 38, 7], places: ['athina'] },
      { kind: 'event', id: 'marathon', year: '490 π.Χ.', title: 'Η μάχη του Μαραθώνα', line: LINE, at: 'marathonas',
        view: [24, 38, 2], places: ['athina'], pic: { src: 'img/m.webp', caption: 'Αγγείο', credit: 'PD' },
        moves: [{ who: 'P', kind: 'fleet', via: [[25, 37.5], [23.98, 38.12]] }] },
      { kind: 'video', heading: 'Ο οπλίτης', title: 'Βίντεο', yt: 'abc123', source: 'YouTube', length: '3′', word: 'oplitis' },
      { kind: 'end', year: 'μετά το 479 π.Χ.', title: 'Μετά τον πόλεμο', line: LINE, view: [24, 38, 4], places: [] },
      { kind: 'quiz', q: 'Πού;', answers: ['Α', 'Β', 'Γ'], ok: 1, why: 'Γιατί.' }
    ]
  };
}

function run(mut = () => {}, { draft = false, docs: dmut = () => {} } = {}) {
  const d = base(); mut(d);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kids-'));
  const story = path.join(dir, 'story'), docs = path.join(dir, 'docs');
  fs.mkdirSync(path.join(story, 'data'), { recursive: true }); fs.mkdirSync(path.join(story, 'img')); fs.mkdirSync(docs);
  const js = Object.entries({ STORY: { id: 't', title: 'Τ' }, ...d }).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`).join('\n');
  fs.writeFileSync(path.join(story, 'data/screens.js'), js);
  fs.writeFileSync(path.join(story, 'img/m.webp'), 'x');
  const md = { 'cards.md': '## marathon: Η μάχη\n', 'sources.md': '| id | x |\n|---|---|\n| marathon | x |\n', 'media.md': 'img/m.webp\nabc123\n' };
  dmut(md);
  for (const [f, t] of Object.entries(md)) fs.writeFileSync(path.join(docs, f), t);
  const r = spawnSync('node', [TOOL, story, docs, ...(draft ? ['--draft'] : [])], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}
const fails = (r, line) => { assert.equal(r.code, 1, r.out); assert.ok(r.out.includes('FAIL ' + line), r.out); };

test('good story passes', () => { const r = run(); assert.equal(r.code, 0, r.out); assert.match(r.out, /^OK t: 5 screens/m); });
test('unknown kind', () => fails(run(d => d.SCREENS[4].kind = 'poll'), 'screen 5: unknown kind poll'));
test('missing field', () => fails(run(d => delete d.SCREENS[1].title), 'screen 2 (marathon): missing title'));
test('missing line', () => fails(run(d => delete d.SCREENS[1].line), 'screen 2 (marathon): missing line'));
test('long line', () => fails(run(d => d.SCREENS[1].line = LINE.replace('Μαραθώνα.', 'Μαραθώνα, κοντά στην Αθήνα και στη θάλασσα.')), 'screen 2 (marathon): line has 16 words, max 12'));
test('two sentences', () => fails(run(d => d.SCREENS[1].line = 'Οι Πέρσες φτάνουν. Οι Αθηναίοι νικούν.'), 'screen 2 (marathon): line has 2 sentences, needs 1'));
test('long text is gone', () => fails(run(d => d.SCREENS[1].text = LINE), 'screen 2 (marathon): text is no longer shown, use line'));
test('em dash', () => fails(run(d => d.SCREENS[1].line = LINE.replace('νικούν', '— νικούν')), 'screen 2 (marathon): em dash'));
test('long title', () => fails(run(d => d.SCREENS[1].title = 'Η πολύ μεγάλη μάχη του Μαραθώνα'), 'screen 2 (marathon): title has 6 words, max 5'));
test('bad year', () => fails(run(d => d.SCREENS[1].year = '490'), 'screen 2 (marathon): year «490» is not like «490 π.Χ.»'));
test('year range ok', () => assert.equal(run(d => d.SCREENS[1].year = '499–494 π.Χ.').code, 0));
test('unknown place', () => fails(run(d => d.SCREENS[1].places = ['sparti']), 'screen 2 (marathon): unknown place sparti'));
test('place outside map', () => fails(run(d => d.PLACES.athina = [35, 38, 'Αθήνα']), 'place athina is outside the map'));
test('via outside map', () => fails(run(d => d.SCREENS[1].moves[0].via[0] = [31, 37.5]), 'screen 2 (marathon): move point 31,37.5 is outside the map'));
test('unknown word', () => fails(run(d => d.SCREENS[1].word = 'falagga'), 'screen 2 (marathon): unknown word falagga'));
test('unknown side', () => fails(run(d => d.SCREENS[1].moves[0].who = 'X'), 'screen 2 (marathon): unknown side X'));
test('quiz answer', () => fails(run(d => d.SCREENS[4].ok = 3), 'screen 5 (quiz): ok 3 is not one of the 3 answers'));
test('no card record', () => fails(run(undefined, { docs: m => m['cards.md'] = '' }), 'screen 2 (marathon): no «## marathon» in cards.md'));
test('no sources row', () => fails(run(undefined, { docs: m => m['sources.md'] = '' }), 'screen 2 (marathon): no row in sources.md'));
test('picture missing', () => fails(run(d => d.SCREENS[1].pic.src = 'img/x.webp', { docs: m => m['media.md'] += 'img/x.webp\n' }), 'screen 2 (marathon): picture img/x.webp is missing'));
test('picture not recorded', () => fails(run(undefined, { docs: m => m['media.md'] = 'abc123\n' }), 'screen 2 (marathon): picture img/m.webp is not in media.md'));
test('video not recorded', () => fails(run(undefined, { docs: m => m['media.md'] = 'img/m.webp\n' }), 'screen 3 (video): video abc123 is not in media.md'));
test('placeholders fail', () => {
  const r = run(d => { d.SCREENS[1].pic = { todo: 'x' }; d.SCREENS[2].yt = null; d.SCREENS[4].q = ''; });
  fails(r, 'screen 2 (marathon): placeholder picture'); fails(r, 'screen 3 (video): placeholder video');
  fails(r, 'screen 5 (quiz): placeholder quiz');
});
test('draft without docs warns only', () => {
  const r = run(undefined, { draft: true, docs: m => { m['cards.md'] = ''; m['sources.md'] = ''; } });
  assert.equal(r.code, 0, r.out); assert.ok(r.out.includes('WARN screen 2 (marathon): no row in sources.md'), r.out);
});
test('placeholders warn in draft', () => {
  const r = run(d => { d.SCREENS[1].pic = { todo: 'x' }; d.SCREENS[2].yt = null; d.SCREENS[4].q = ''; }, { draft: true });
  assert.equal(r.code, 0, r.out); assert.ok(r.out.includes('WARN screen 2 (marathon): placeholder picture'), r.out);
});
