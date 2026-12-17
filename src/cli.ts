#!/usr/bin/env node
// The `eztp` command: starts the app and returns to the terminal.
// `eztp --shortcut` creates a desktop shortcut instead.
import { spawn } from 'node:child_process';
import { dirname } from 'node:path';
import electron from 'electron';
import { createShortcut, isNpxInstall } from './shortcut.js';

// Outside Electron, this module exports the path to its binary, downloading it on the first run.
const electronPath = electron as unknown as string;
const packageRoot = dirname(import.meta.dirname);

if (!process.argv.includes('--shortcut')) {
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE; // set inside some editors' terminals, it would stop the window from opening
  spawn(electronPath, [packageRoot], { detached: true, stdio: 'ignore', env }).unref();
} else if (isNpxInstall(packageRoot)) {
  console.error('Install the app first, so the shortcut keeps working:\n\n  npm install -g @wztechs/eztp\n  eztp --shortcut');
  process.exitCode = 1;
} else {
  console.log(`Created ${createShortcut(packageRoot, electronPath)}`);
}
