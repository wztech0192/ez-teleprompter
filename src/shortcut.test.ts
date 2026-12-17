import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { isNpxInstall } from './shortcut.js';

test('recognizes the npx cache', () => {
  assert.equal(isNpxInstall(join('npm-cache', '_npx', 'abc', 'node_modules', '@wztechs', 'eztp')), true);
  assert.equal(isNpxInstall(join('npm', 'node_modules', '@wztechs', 'eztp')), false);
});
