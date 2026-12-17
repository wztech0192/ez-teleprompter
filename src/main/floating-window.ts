import { app, BrowserWindow, screen, type BrowserWindowConstructorOptions } from 'electron';
import { join } from 'node:path';
import type { Bounds, Messages } from '../shared/types.js';
import { fitInside } from './geometry.js';
import { isMac } from './platform.js';

const DIST = join(import.meta.dirname, '..');

/** Keeps bounds on the nearest screen: monitors get unplugged and resolutions change. */
export function fitOnScreen(bounds: Bounds): Bounds {
  return fitInside(bounds, screen.getDisplayMatching(bounds).workArea);
}

/**
 * A frameless, always-on-top window that asks to be left out of screen sharing. Base of the overlay and the panel.
 * macOS 15 and later ignore that request in current capture apps, so it only protects on Windows.
 */
export class FloatingWindow {
  protected readonly window: BrowserWindow;
  /** Where the app itself last put the window, or null once the user has moved it. */
  private placedAt: Bounds | null = null;

  constructor(page: string, bounds: Bounds, options: BrowserWindowConstructorOptions) {
    this.window = new BrowserWindow({
      ...fitOnScreen(bounds),
      frame: false,
      transparent: true,
      hasShadow: false,
      skipTaskbar: true,
      focusable: false, // clicking it must not steal focus from the meeting or slides
      maximizable: false,
      fullscreenable: false,
      show: false,
      acceptFirstMouse: true, // macOS: the first click already presses a button
      ...(isMac && { type: 'panel' }), // macOS: clicking does not activate the app
      webPreferences: { preload: join(DIST, 'preload.cjs') },
      ...options,
    });
    this.place(bounds); // Windows creates frameless windows a few pixels too large
    this.window.setContentProtection(true); // excluded from screen capture and sharing
    this.window.setAlwaysOnTop(true, 'screen-saver');
    if (isMac) this.window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
    this.window.on('closed', () => app.quit());

    const { webContents } = this.window;
    webContents.on('will-navigate', (event) => event.preventDefault());
    webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    webContents.on('did-finish-load', () => this.window.showInactive());
    this.window.loadFile(join(DIST, page));
  }

  get bounds(): Bounds {
    return this.window.getBounds();
  }

  send<K extends keyof Messages>(name: K, value: Messages[K]): void {
    this.window.webContents.send(name, value);
  }

  onLoad(listener: () => void): void {
    this.window.webContents.on('did-finish-load', listener);
  }

  /** Runs after the user has dragged or resized the window. */
  onUserMove(listener: () => void): void {
    const onMove = () => {
      // macOS also reports moves made by the app itself.
      const { x, y } = this.bounds;
      if (this.placedAt?.x === x && this.placedAt.y === y) return;
      this.placedAt = null;
      listener();
    };
    this.window.on('moved', onMove);
    this.window.on('resized', listener);
  }

  moveOnScreen(): void {
    this.place(this.bounds);
  }

  protected place(bounds: Bounds): void {
    this.placedAt = fitOnScreen(bounds);
    this.window.setBounds(this.placedAt);
  }
}
