import { screen } from 'electron';
import type { Bounds, Size } from '../shared/types.js';
import { FloatingWindow } from './floating-window.js';
import { isGrabArea } from './geometry.js';

/** The floating script. */
export class OverlayWindow extends FloatingWindow {
  private clickThrough = true;

  constructor(savedBounds: Bounds | null) {
    super('overlay/index.html', savedBounds ?? defaultBounds(), { minWidth: 200, minHeight: 100 });
    this.window.setIgnoreMouseEvents(true);
  }

  get visible(): boolean {
    return this.window.isVisible();
  }

  toggle(): void {
    if (this.visible) {
      this.window.hide();
    } else {
      this.window.showInactive();
      this.window.setContentProtection(true);
    }
  }

  resize(size: Partial<Size>): void {
    this.place({ ...this.bounds, ...size });
  }

  /** Lets clicks through, except where the pointer can grab the overlay to move or resize it. */
  updateClickThrough(): void {
    const clickThrough = !isGrabArea(screen.getCursorScreenPoint(), this.bounds);
    if (clickThrough === this.clickThrough) return;
    this.clickThrough = clickThrough;
    this.window.setIgnoreMouseEvents(clickThrough);
  }
}

/** Half the screen wide, centred near the top. */
function defaultBounds(): Bounds {
  const area = screen.getPrimaryDisplay().workArea;
  const width = Math.round(area.width / 2);
  return { width, height: 260, x: area.x + Math.round((area.width - width) / 2), y: area.y + 20 };
}
