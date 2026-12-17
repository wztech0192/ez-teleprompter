import { app, clipboard, ipcMain, screen } from 'electron';
import type { Commands, HotkeyName, Script, ScrollAmount, Settings, ViewState } from '../shared/types.js';
import { registerHotkeys, unregisterHotkeys, type HotkeyActions } from './hotkeys.js';
import { startInputHook } from './input-hook.js';
import { OverlayWindow } from './overlay-window.js';
import { PanelWindow } from './panel-window.js';
import { readScript, renderMarkdown, watchScript } from './script.js';
import { settings, updateSettings } from './settings.js';

const MAX_RECENT = 5;
const LINES_PER_KEY = 3;

/** Ties the two windows, the settings and the system-wide input together. */
export class Teleprompter {
  private readonly overlay = new OverlayWindow(settings.overlay);
  private readonly panel = new PanelWindow(settings.panel);
  private failedHotkeys: HotkeyName[] = [];
  private presetOn = false;
  /** The file on show, or null for pasted text. */
  private currentFile: string | null = null;
  private refreshFailed = false;
  private stopWatching = () => {};
  private hotkeyHeld = false;
  private readonly inputHookRunning: boolean;

  private readonly hotkeyActions: HotkeyActions = {
    keyUp: () => this.scroll({ lines: -LINES_PER_KEY }),
    keyDown: () => this.scroll({ lines: LINES_PER_KEY }),
    keyToggle: this.oncePerPress(() => this.toggle()),
    keyPreset: this.oncePerPress(() => {
      this.presetOn = !this.presetOn;
      this.sendState();
    }),
  };

  private readonly commands: { [K in keyof Commands]: (value: Commands[K]) => void } = {
    scroll: (amount) => this.scroll(amount),
    scrolled: (position) => this.panel.send('scrolled', position),
    paste: () => this.paste(),
    browse: () => this.browse(),
    openRecent: (index) => {
      const file = settings.recent[index];
      if (file) this.openFile(file);
    },
    refresh: () => this.refresh(),
    toggle: () => this.toggle(),
    expand: (sheet) => this.panel.expand(sheet),
    recording: (on) => {
      // The current hotkeys must reach the panel instead of firing.
      if (on) unregisterHotkeys();
      else this.applyHotkeys();
    },
    resize: (size) => {
      this.overlay.resize(size);
      this.saveOverlayBounds();
    },
    set: (patch) => this.changeSettings(patch),
    quit: () => app.quit(),
  };

  constructor() {
    this.overlay.onLoad(() => {
      this.sendState();
      const lastFile = settings.recent[0];
      if (lastFile) this.openFile(lastFile);
    });
    this.panel.onLoad(() => this.sendState());
    this.overlay.onUserMove(() => this.saveOverlayBounds());
    this.panel.onStripMoved((position) => updateSettings({ panel: position }));

    const moveOnScreen = () => {
      this.overlay.moveOnScreen();
      this.panel.moveOnScreen();
    };
    screen.on('display-removed', moveOnScreen);
    screen.on('display-metrics-changed', moveOnScreen);

    ipcMain.on('command', <K extends keyof Commands>(_event: unknown, name: K, value: Commands[K]) =>
      this.commands[name](value),
    );
    this.applyHotkeys();
    this.inputHookRunning = startInputHook({
      sideScroll: (px) => {
        if (settings.sideScroll) this.scroll({ px });
      },
      middleClick: () => {
        if (settings.middleClick) this.toggle();
      },
      pointerMove: () => this.overlay.updateClickThrough(),
      keyUp: () => {
        this.hotkeyHeld = false;
      },
    });
  }

  show(): void {
    if (!this.overlay.visible) this.toggle();
  }

  private toggle(): void {
    this.overlay.toggle();
    this.sendState();
  }

  private scroll(amount: ScrollAmount): void {
    if (this.overlay.visible) this.overlay.send('scroll', amount);
  }

  private showScript(script: Script): void {
    this.overlay.send('script', script);
    this.show();
  }

  private async paste(): Promise<void> {
    const text = (await clipboard.readText()) || 'The clipboard has no text. Copy your script, then click Paste.';
    this.setCurrentFile(null);
    this.showScript(renderMarkdown(text));
    this.sendState();
  }

  private async browse(): Promise<void> {
    const file = await this.panel.browseForScript();
    if (file) await this.openFile(file);
  }

  private async openFile(file: string): Promise<void> {
    this.setCurrentFile(file);
    try {
      this.showScript(await readScript(file));
    } catch (error) {
      this.showScript({ text: `Could not read ${file}\n${(error as Error).message}` });
      this.sendState();
      return;
    }
    updateSettings({ recent: [file, ...settings.recent.filter((other) => other !== file)].slice(0, MAX_RECENT) });
    this.sendState();
  }

  private setCurrentFile(file: string | null): void {
    this.currentFile = file;
    this.refreshFailed = false;
    this.watchCurrentFile();
  }

  private watchCurrentFile(): void {
    this.stopWatching();
    this.stopWatching =
      settings.autoRefresh && this.currentFile ? watchScript(this.currentFile, () => this.refresh()) : () => {};
  }

  /** Reads the file again, keeping the reader's place. If that fails, the text stays as it is. */
  private async refresh(): Promise<void> {
    const file = this.currentFile;
    if (!file) return;
    const script = await readScript(file).catch(() => null);
    if (this.currentFile !== file) return; // another script was opened meanwhile
    if (script) this.overlay.send('script', { ...script, keepPosition: true });
    this.refreshFailed = !script;
    this.sendState();
  }

  private changeSettings(patch: Partial<Settings>): void {
    updateSettings(patch);
    // Moving either opacity slider shows its effect.
    if ('opacity' in patch) this.presetOn = false;
    if ('presetOpacity' in patch) this.presetOn = true;
    if ('autoRefresh' in patch) {
      this.watchCurrentFile();
      if (settings.autoRefresh) this.refresh(); // the file may have changed since it was opened
    }
    this.sendState();
  }

  private saveOverlayBounds(): void {
    updateSettings({ overlay: this.overlay.bounds });
    this.sendState();
  }

  private applyHotkeys(): void {
    this.failedHotkeys = registerHotkeys(settings, this.hotkeyActions);
    this.sendState();
  }

  /** Windows repeats a held hotkey, which would make a toggle flicker. */
  private oncePerPress(action: () => void): () => void {
    return () => {
      if (this.hotkeyHeld) return;
      this.hotkeyHeld = this.inputHookRunning; // without the hook, nothing would tell us about the release
      action();
    };
  }

  private sendState(): void {
    const { bounds } = this.overlay;
    const { workArea } = screen.getDisplayMatching(bounds);
    const state: ViewState = {
      ...settings,
      width: bounds.width,
      height: bounds.height,
      maxWidth: workArea.width,
      maxHeight: workArea.height,
      visible: this.overlay.visible,
      shownOpacity: this.presetOn ? settings.presetOpacity : settings.opacity,
      failedHotkeys: this.failedHotkeys,
      refresh: !this.currentFile ? 'unavailable' : this.refreshFailed ? 'failed' : 'ready',
    };
    this.overlay.send('state', state);
    this.panel.send('state', state);
  }
}
