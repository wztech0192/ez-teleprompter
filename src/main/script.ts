import { unwatchFile, watchFile } from 'node:fs';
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

/**
 * Calls back after the file has changed. Returns a function that stops watching.
 * Checks once a second by path, because many editors save by replacing the file, which `fs.watch` loses track of.
 */
export function watchScript(file: string, onChange: () => void): () => void {
  const listener = ({ size }: { size: number }) => {
    if (size > 0) onChange(); // empty or missing usually means that a save is in progress
  };
  watchFile(file, { interval: 1000 }, listener);
  return () => unwatchFile(file, listener);
}
