// Empties dist and copies the HTML and CSS, which tsc does not handle.
import { cpSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
cpSync('src', 'dist', { recursive: true, filter: (file) => !/\.c?ts$/.test(file) });
