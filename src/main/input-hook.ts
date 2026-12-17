import { app, systemPreferences } from 'electron';
import { uIOhook, WheelDirection, type UiohookWheelEvent } from 'uiohook-napi';
import { isMac } from './platform.js';

const MIDDLE_BUTTON = 3;
const PX_PER_NOTCH = 60;
const POLL_MS = 50;

export interface InputListeners {
  /** Positive to the right. */
  sideScroll(px: number): void;
  middleClick(): void;
  /** The pointer moved or a button was released. Not called during a drag. */
  pointerMove(): void;
  keyUp(): void;
}

/**
 * Listens to the mouse and keyboard system-wide, because Electron only sees input sent to its own windows.
 *
 * Returns false if the system does not allow it: macOS needs the Accessibility permission, and security software
 * can block it. Then only `pointerMove` is called, so the overlay can still be moved and resized.
 */
export function startInputHook(listeners: InputListeners): boolean {
  let buttonHeld = false;

  uIOhook.on('wheel', (event) => {
    if (event.direction === WheelDirection.HORIZONTAL) listeners.sideScroll(toPixels(event));
  });
  uIOhook.on('mousedown', (event) => {
    buttonHeld = true;
    if (event.button === MIDDLE_BUTTON) listeners.middleClick();
  });
  uIOhook.on('mouseup', () => {
    buttonHeld = false;
    listeners.pointerMove();
  });
  uIOhook.on('mousemove', () => {
    if (!buttonHeld) listeners.pointerMove();
  });
  uIOhook.on('keyup', () => listeners.keyUp());

  if (!tryStart()) {
    setInterval(() => listeners.pointerMove(), POLL_MS);
    return false;
  }
  app.on('will-quit', () => uIOhook.stop());
  return true;
}

function tryStart(): boolean {
  // Passing true makes macOS ask the user for the permission.
  if (isMac && !systemPreferences.isTrustedAccessibilityClient(true)) return false;
  try {
    uIOhook.start();
    return true;
  } catch (error) {
    console.error('Could not listen to system-wide input:', error);
    return false;
  }
}

/** Windows reports wheel notches. macOS reports lines and the pixels per line. */
function toPixels({ rotation, amount }: UiohookWheelEvent): number {
  return rotation * (isMac ? amount : PX_PER_NOTCH);
}
