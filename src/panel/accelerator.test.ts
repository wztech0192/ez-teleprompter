import assert from 'node:assert/strict';
import test from 'node:test';
import { toAccelerator, type KeyPress } from './accelerator.js';

const press = (code: string, modifiers: Partial<KeyPress> = {}) =>
  toAccelerator({ code, ctrlKey: false, altKey: false, shiftKey: false, metaKey: false, ...modifiers });

test('turns key presses into hotkeys', () => {
  assert.equal(press('ArrowLeft'), 'Left');
  assert.equal(press('ArrowDown', { ctrlKey: true, altKey: true }), 'Control+Alt+Down');
  assert.equal(press('KeyJ', { altKey: true, shiftKey: true }), 'Alt+Shift+J');
  assert.equal(press('F1'), 'F1');
});

test('rejects keys that would break typing or are only modifiers', () => {
  assert.equal(press('KeyJ'), null);
  assert.equal(press('KeyJ', { shiftKey: true }), null);
  assert.equal(press('Space'), null);
  assert.equal(press('ControlLeft', { ctrlKey: true }), null);
});
