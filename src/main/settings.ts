import { app } from 'electron';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Settings } from '../shared/types.js';

const DEFAULTS: Settings = {
  fontSize: 32,
  textColor: '#ffffff',
  bgColor: '#000000',
  bgOpacity: 60,
  textOpacity: 100,
  opacity: 100,
  presetOpacity: 15,
  keyUp: 'Control+Alt+Up',
  keyDown: 'Control+Alt+Down',
  keyToggle: 'F1',
  keyPreset: 'F2',
  sideScroll: true,
  middleClick: true,
  autoRefresh: false,
  overlay: null,
  panel: null,
  recent: [],
};

const file = join(app.getPath('userData'), 'settings.json');

function load(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(readFileSync(file, 'utf8')) };
  } catch {
    return DEFAULTS; // first run or unreadable file
  }
}

/** The current settings. Change them with `updateSettings` so they are saved. */
export const settings: Readonly<Settings> = load();

export function updateSettings(patch: Partial<Settings>): void {
  Object.assign(settings, patch);
  writeFileSync(file, JSON.stringify(settings, null, 2));
}
