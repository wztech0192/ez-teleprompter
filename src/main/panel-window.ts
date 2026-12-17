import { app, dialog, screen, type OpenDialogOptions } from 'electron';
import type { Point, Sheet, Size } from '../shared/types.js';
import { FloatingWindow } from './floating-window.js';
import { resizeFromRight } from './geometry.js';
import { isMac } from './platform.js';

const STRIP: Size = { width: 60, height: 340 };
const EXPANDED: Record<Sheet, Size> = {
  settings: { width: 306, height: 722 },
  files: { width: 306, height: 340 },
};

/** The control strip on the right, which grows to the left to show a sheet. */
export class PanelWindow extends FloatingWindow {
  private position: Point;

  constructor(savedPosition: Point | null) {
    const position = savedPosition ?? defaultPosition();
    super('panel/index.html', { ...STRIP, ...position }, { resizable: false });
    this.position = position;
  }

  /** Calls back with the position of the strip after the user has dragged the panel. */
  onStripMoved(listener: (position: Point) => void): void {
    this.onUserMove(() => {
      const { x, y } = resizeFromRight(this.bounds, STRIP);
      this.position = { x, y };
      listener(this.position);
    });
  }

  expand(sheet: Sheet | null): void {
    const size = sheet ? EXPANDED[sheet] : STRIP;
    this.place(resizeFromRight({ ...STRIP, ...this.position }, size));
    this.window.setFocusable(sheet !== null); // typing a hotkey or color needs focus
    this.window.setSkipTaskbar(true); // setFocusable(true) puts it back on the taskbar
    if (sheet) this.window.focus();
  }

  async browseForScript(): Promise<string | undefined> {
    const options: OpenDialogOptions = {
      properties: ['openFile'],
      filters: [{ name: 'Text or Markdown', extensions: ['txt', 'md'] }],
    };
    if (isMac) app.focus({ steal: true }); // otherwise the dialog can open behind other apps
    // With a parent, macOS would attach the dialog to the tiny strip.
    const { filePaths } = await (isMac ? dialog.showOpenDialog(options) : dialog.showOpenDialog(this.window, options));
    return filePaths[0];
  }
}

/** Middle of the right edge. */
function defaultPosition(): Point {
  const area = screen.getPrimaryDisplay().workArea;
  return {
    x: area.x + area.width - STRIP.width,
    y: area.y + Math.round((area.height - STRIP.height) / 2),
  };
}
