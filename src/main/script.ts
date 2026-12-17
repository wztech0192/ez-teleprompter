import { readFile } from 'node:fs/promises';
import { marked } from 'marked';
import type { Script } from '../shared/types.js';

/** The HTML is not safe yet. The overlay sanitizes it with `setHTML`. */
export function renderMarkdown(text: string): Script {
  return { html: marked.parse(text, { async: false, breaks: true }) };
}

export function decodeText(bytes: Uint8Array): string {
  const utf16 = bytes[0] === 0xff && bytes[1] === 0xfe; // Notepad "Unicode", PowerShell redirects
  return new TextDecoder(utf16 ? 'utf-16le' : 'utf-8').decode(bytes);
}

export async function readScript(file: string): Promise<Script> {
  const text = decodeText(await readFile(file));
  return /\.md$/i.test(file) ? renderMarkdown(text) : { text };
}
