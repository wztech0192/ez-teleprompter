// Types shared by the main process and both windows.

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Bounds extends Point, Size {}

/** Saved to settings.json. Renaming a key here loses that setting for existing users. */
export interface Settings {
  fontSize: number;
  textColor: string;
  bgColor: string;
  bgOpacity: number;
  textOpacity: number;
  /** Fades the text and background together. */
  opacity: number;
  /** Used instead of `opacity` while the preset is on. */
  presetOpacity: number;
  keyUp: string;
  keyDown: string;
  keyToggle: string;
  keyPreset: string;
  sideScroll: boolean;
  middleClick: boolean;
  overlay: Bounds | null;
  /** Position of the collapsed control strip. */
  panel: Point | null;
  /** Recently opened file paths, newest first. */
  recent: string[];
}

export type HotkeyName = 'keyUp' | 'keyDown' | 'keyToggle' | 'keyPreset';
export type ColorName = 'textColor' | 'bgColor';

/** The part of the control panel that opens next to the strip. */
export type Sheet = 'settings' | 'files';

export type ScrollAmount = { px: number } | { lines: number };
export type Script = { html: string } | { text: string };

/** Everything the windows need to draw themselves. */
export interface ViewState extends Settings, Size {
  maxWidth: number;
  maxHeight: number;
  visible: boolean;
  /** The opacity in use right now: `opacity` or `presetOpacity`. */
  shownOpacity: number;
  failedHotkeys: HotkeyName[];
}

/** Sent by the main process to a window. */
export interface Messages {
  state: ViewState;
  script: Script;
  scroll: ScrollAmount;
}

/** Sent by the control panel to the main process. */
export interface Commands {
  scroll: ScrollAmount;
  paste: undefined;
  browse: undefined;
  openRecent: number;
  toggle: undefined;
  expand: Sheet | null;
  /** True while a hotkey is being recorded in the panel. */
  recording: boolean;
  resize: Partial<Size>;
  set: Partial<Settings>;
  quit: undefined;
}

/** `window.teleprompter`, provided by the preload script. */
export interface Bridge {
  send<K extends keyof Commands>(
    name: K,
    ...value: Commands[K] extends undefined ? [] : [Commands[K]]
  ): void;
  on<K extends keyof Messages>(name: K, listener: (value: Messages[K]) => void): void;
}

declare global {
  interface Window {
    teleprompter: Bridge;
  }
}
