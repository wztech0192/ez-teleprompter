import assert from 'node:assert/strict';
import test from 'node:test';
import { hexToHsv, hsvToHex } from './color.js';

test('converts between HSV and hex', () => {
  assert.equal(hsvToHex({ h: 360, s: 1, v: 1 }), '#ff0000');
  assert.equal(hsvToHex({ h: 120, s: 1, v: 1 }), '#00ff00');
  assert.deepEqual(hexToHsv('#0000ff'), { h: 240, s: 1, v: 1 });
});

test('round trip keeps the color', () => {
  for (const hex of ['#000000', '#ffffff', '#808080', '#ffe95c', '#12213f', '#ff0080', '#7dff8a']) {
    assert.equal(hsvToHex(hexToHsv(hex)), hex);
  }
});
