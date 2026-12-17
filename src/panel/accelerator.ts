const NAMED_KEY = /^(Arrow(Up|Down|Left|Right)|F([1-9]|1\d|2[0-4])|PageUp|PageDown|Home|End|Insert|Delete|Space)$/;

export type KeyPress = Pick<KeyboardEvent, 'code' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey'>;

/** Turns a key press into an Electron hotkey string, or null if it cannot be used as one. */
export function toAccelerator(event: KeyPress): string | null {
  const typed = /^(?:Key|Digit)([A-Z0-9])$/.exec(event.code)?.[1];
  if (!typed && !NAMED_KEY.test(event.code)) return null;

  // A global hotkey takes the key from every app, so plain letters would break normal typing.
  const hasModifier = event.ctrlKey || event.altKey || event.metaKey;
  if ((typed || event.code === 'Space') && !hasModifier) return null;

  return [
    event.ctrlKey && 'Control',
    event.altKey && 'Alt',
    event.shiftKey && 'Shift',
    event.metaKey && 'Super',
    typed ?? event.code.replace('Arrow', ''),
  ].filter(Boolean).join('+');
}
