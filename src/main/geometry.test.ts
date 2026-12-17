import assert from 'node:assert/strict';
import test from 'node:test';
import { fitInside, isGrabArea, resizeFromRight } from './geometry.js';

test('only the top bar and edges of the overlay take the mouse', () => {
  const overlay = { x: -100, y: 50, width: 400, height: 200 };
  const at = (left: number, top: number) => isGrabArea({ x: overlay.x + left, y: overlay.y + top }, overlay);
  assert.equal(at(200, 100), false); // text: clicks go through
  assert.equal(at(200, 5), true);
  assert.equal(at(2, 100), true);
  assert.equal(at(398, 100), true);
  assert.equal(at(200, 198), true);
  assert.equal(at(-1, 100), false);
  assert.equal(at(400, 100), false);
});

test('fitInside moves and shrinks to the screen', () => {
  const screen = { x: 0, y: 0, width: 1000, height: 800 };
  assert.deepEqual(fitInside({ x: 10, y: 20, width: 300, height: 100 }, screen), { x: 10, y: 20, width: 300, height: 100 });
  assert.deepEqual(fitInside({ x: 900, y: -50, width: 300, height: 100 }, screen), { x: 700, y: 0, width: 300, height: 100 });
  assert.deepEqual(fitInside({ x: 5, y: 5, width: 2000, height: 900 }, screen), screen);
});

test('resizeFromRight keeps the right edge and centre, and undoes itself', () => {
  const strip = { x: 956, y: 250, width: 44, height: 300 };
  const open = resizeFromRight(strip, { width: 290, height: 696 });
  assert.deepEqual(open, { x: 710, y: 52, width: 290, height: 696 });
  assert.deepEqual(resizeFromRight(open, { width: 44, height: 300 }), strip);
});
