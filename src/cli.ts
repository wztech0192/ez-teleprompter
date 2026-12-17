#!/usr/bin/env node
// The `eztp` command: starts the app and returns to the terminal.
import { spawn } from 'node:child_process';
import { dirname } from 'node:path';
import electron from 'electron';

// Outside Electron, this module exports the path to its binary, downloading it on the first run.
const electronPath = electron as unknown as string;
const packageRoot = dirname(import.meta.dirname);

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE; // set inside some editors' terminals, it would stop the window from opening

spawn(electronPath, [packageRoot], { detached: true, stdio: 'ignore', env }).unref();
