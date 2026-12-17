import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeText, renderMarkdown } from './script.js';

test('decodes UTF-8 with or without a BOM, and UTF-16', () => {
  assert.equal(decodeText(Buffer.from('é', 'utf8')), 'é');
  assert.equal(decodeText(Buffer.from('\ufeffé', 'utf8')), 'é');
  assert.equal(decodeText(Buffer.from('\ufeffé', 'utf16le')), 'é');
});

test('renders Markdown and keeps single line breaks', () => {
  assert.deepEqual(renderMarkdown('**a**\nb'), { html: '<p><strong>a</strong><br>b</p>\n' });
});
