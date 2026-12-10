import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { keyAction, parseHash, formatHash, nextStep } = load(['kids/nav.js'], ['keyAction', 'parseHash', 'formatHash', 'nextStep']);

test('clicker keys', () => {
  assert.equal(keyAction('PageDown'), 'next'); assert.equal(keyAction('PageUp'), 'prev');
  assert.equal(keyAction(' '), 'next'); assert.equal(keyAction('x'), null);
});
test('arrow keys', () => {
  assert.equal(keyAction('ArrowRight'), 'next'); assert.equal(keyAction('ArrowDown'), 'next');
  assert.equal(keyAction('ArrowLeft'), 'prev'); assert.equal(keyAction('ArrowUp'), 'prev');
});
test('home end full', () => {
  assert.equal(keyAction('Home'), 'first'); assert.equal(keyAction('End'), 'last');
  assert.equal(keyAction('f'), 'full'); assert.equal(keyAction('F'), 'full');
});
test('hash ok', () => assert.equal(parseHash('#7', 21), 6));
test('hash too big', () => assert.equal(parseHash('#99', 21), 20));
test('hash zero', () => assert.equal(parseHash('#0', 21), 0));
test('hash junk', () => { assert.equal(parseHash('#abc', 21), 0); assert.equal(parseHash('', 21), 0); assert.equal(parseHash('#3x', 21), 0); });
test('format', () => assert.equal(formatHash(6), '#7'));
// A clicker has only next/prev: on a quiz, the first «next» shows the answer, the second moves on.
test('quiz: first next reveals', () => assert.equal(nextStep('quiz', false), 'reveal'));
test('quiz: next after the answer moves on', () => assert.equal(nextStep('quiz', true), 'next'));
test('other screens: next moves on', () => { assert.equal(nextStep('event', false), 'next'); assert.equal(nextStep('video', false), 'next'); });
