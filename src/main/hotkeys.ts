import { globalShortcut } from 'electron';
import type { HotkeyName } from '../shared/types.js';

export type HotkeyActions = Record<HotkeyName, () => void>;

/** Replaces all hotkeys and returns the ones that are invalid or taken by another app. */
export function registerHotkeys(keys: Record<HotkeyName, string>, actions: HotkeyActions): HotkeyName[] {
  unregisterHotkeys();
  return (Object.keys(actions) as HotkeyName[]).filter((name) => {
    try {
      return !globalShortcut.register(keys[name], actions[name]);
    } catch {
      return true;
    }
  });
}

export function unregisterHotkeys(): void {
  globalShortcut.unregisterAll();
}
