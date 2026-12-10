import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { project, viewBox, lerpView, ease, stageScale } =
  load(['kids/geo.js'], ['project', 'viewBox', 'lerpView', 'ease', 'stageScale']);
const approx = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} not within ${tol} of ${b}`);
const A = [23.7, 38, 2], B = [26, 37.5, 6];

test('project Athens', () => { const [x, y] = project(23.73, 37.98); approx(x, 347.6, .1); approx(y, 387, .1); });
test('viewBox centres and sizes', () =>
  viewBox([23.73, 37.98, 2], 1).forEach((v, i) => approx(v, [269.2, 308.5, 156.9, 156.9][i], .1)));
test('viewBox wide aspect', () => { const [, , w, h] = viewBox([24, 38, 4], 2); approx(w / h, 2, 1e-9); });
test('lerpView ends', () => { assert.deepEqual([...lerpView(A, B, 0)], A); assert.deepEqual([...lerpView(A, B, 1)], B); });
test('lerpView width geometric', () => approx(lerpView([0, 0, 1], [0, 0, 4], .5)[2], 2, 1e-9));
test('ease ends and middle', () => { assert.equal(ease(0), 0); assert.equal(ease(1), 1); approx(ease(.5), .5, 1e-9); assert.ok(ease(.25) < .25); });
test('stageScale 16:9', () => assert.deepEqual({ ...stageScale(1920, 1080) }, { s: 1.2, x: 0, y: 0 }));
test('stageScale 16:10 letterbox', () => assert.deepEqual({ ...stageScale(1280, 800) }, { s: .8, x: 0, y: 40 }));
test('stageScale too wide', () => assert.deepEqual({ ...stageScale(2000, 900) }, { s: 1, x: 200, y: 0 }));
test('stageScale Windows 125%', () => { const r = stageScale(1536, 864); approx(r.s, .96, 1e-9); assert.equal(r.x, 0); assert.equal(r.y, 0); });
