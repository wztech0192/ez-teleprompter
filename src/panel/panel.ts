import type { ColorName, HotkeyName, Settings, Sheet, ViewState } from '../shared/types.js';
import { toAccelerator } from './accelerator.js';
import { createColorPicker } from './color-picker.js';
import { byId, inputById } from './dom.js';

// The ids of the inputs in index.html are the names of the settings they change.
const SLIDERS = ['fontSize', 'opacity', 'presetOpacity', 'textOpacity', 'bgOpacity'] as const;
const SIZE_SLIDERS = ['width', 'height'] as const;
const SWITCHES = ['sideScroll', 'middleClick', 'autoRefresh'] as const;
const HOTKEYS: HotkeyName[] = ['keyUp', 'keyDown', 'keyToggle', 'keyPreset'];
const COLORS: Record<ColorName, { pickLabel: string; presets: string[] }> = {
  textColor: { pickLabel: 'Pick text color', presets: ['#ffffff', '#ffe95c', '#7dff8a', '#7fdcff', '#000000'] },
  bgColor: { pickLabel: 'Pick overlay color', presets: ['#000000', '#12213f', '#143322', '#555555', '#ffffff'] },
};
const COLOR_NAMES = Object.keys(COLORS) as ColorName[];
const SHEET_BUTTONS: Record<Sheet, string> = { files: 'openFiles', settings: 'openSettings' };

const { teleprompter } = window;

function setSetting<K extends keyof Settings>(name: K, value: Settings[K]): void {
  teleprompter.send('set', { [name]: value });
}

// --- Control strip

function showSheet(shown: Sheet | null): void {
  for (const sheet of Object.keys(SHEET_BUTTONS) as Sheet[]) {
    byId(sheet).hidden = sheet !== shown;
    byId(SHEET_BUTTONS[sheet]).setAttribute('aria-expanded', String(sheet === shown));
  }
  teleprompter.send('expand', shown);
}

function toggleSheet(sheet: Sheet): void {
  showSheet(byId(sheet).hidden ? sheet : null);
}

function browse(): void {
  showSheet(null);
  teleprompter.send('browse');
}

function setUpStrip(): void {
  byId('up').onclick = () => teleprompter.send('scroll', { lines: -3 });
  byId('down').onclick = () => teleprompter.send('scroll', { lines: 3 });
  byId('toggle').onclick = () => teleprompter.send('toggle');
  byId('paste').onclick = () => teleprompter.send('paste');
  byId('refresh').onclick = () => teleprompter.send('refresh');
  const progress = inputById('progress');
  progress.oninput = () => teleprompter.send('scroll', { top: progress.valueAsNumber });
  byId('quit').onclick = () => teleprompter.send('quit');
  byId('openSettings').onclick = () => toggleSheet('settings');
  byId('openFiles').onclick = () => {
    if (byId('recent').childElementCount) toggleSheet('files');
    else browse();
  };
  byId('browse').onclick = browse;
  document.querySelector('nav')!.addEventListener(
    'wheel',
    (event) => {
      if (event.deltaY) teleprompter.send('scroll', { px: event.deltaY });
    },
    { passive: true },
  );
}

// --- Recent files

function recentFileButton(file: string, index: number): HTMLButtonElement {
  const [folder = '', name = file] = file.split(/[\\/]/).slice(-2);
  const button = document.createElement('button');
  for (const [className, text] of [['name', name], ['folder', folder]] as const) {
    const line = document.createElement('span');
    line.className = className;
    line.textContent = text;
    button.append(line);
  }
  button.onclick = () => {
    showSheet(null);
    teleprompter.send('openRecent', index);
  };
  return button;
}

// --- Settings

function setUpSliders(): void {
  for (const name of SLIDERS) {
    const input = inputById(name);
    input.oninput = () => setSetting(name, input.valueAsNumber);
  }
  for (const name of SIZE_SLIDERS) {
    const input = inputById(name);
    input.oninput = () => teleprompter.send('resize', { [name]: input.valueAsNumber });
  }
}

function setUpSwitches(): void {
  for (const name of SWITCHES) {
    const input = inputById(name);
    input.onchange = () => setSetting(name, input.checked);
  }
}

const pickButtons = new Map<ColorName, HTMLButtonElement>();

function setUpColors(): void {
  const createPickButton = createColorPicker(setSetting);
  for (const name of COLOR_NAMES) {
    const { pickLabel, presets } = COLORS[name];
    const input = inputById(name);
    const presetButtons = presets.map((color) => {
      const button = document.createElement('button');
      button.style.background = color;
      button.setAttribute('aria-label', color);
      button.onclick = () => setSetting(name, color);
      return button;
    });
    const pickButton = createPickButton(name, pickLabel, () => state[name]);
    pickButtons.set(name, pickButton);
    input.before(...presetButtons, pickButton);
    input.oninput = () => {
      const valid = /^#[0-9a-f]{6}$/i.test(input.value);
      input.classList.toggle('bad', !valid);
      if (valid) setSetting(name, input.value);
    };
  }
}

function setUpHotkeys(): void {
  for (const name of HOTKEYS) {
    const input = inputById(name);
    input.onfocus = () => {
      input.value = 'Press keys…';
      teleprompter.send('recording', true);
    };
    input.onblur = () => teleprompter.send('recording', false);
    input.onkeydown = (event) => {
      if (event.key === 'Tab') return;
      event.preventDefault();
      const accelerator = toAccelerator(event);
      if (accelerator) setSetting(name, accelerator);
      if (accelerator || event.key === 'Escape') input.blur();
    };
  }
}

// --- Showing the state

let state: ViewState;

/** Updates an input, unless the user is typing in it. */
function setValue(name: string, value: string | number): void {
  const input = inputById(name);
  if (document.activeElement !== input || input.type === 'range') input.value = String(value);
}

function render(): void {
  byId('recent').replaceChildren(...state.recent.map(recentFileButton));
  byId('toggleText').textContent = state.visible ? 'Hide' : 'Show';
  byId('refreshText').textContent = state.refresh === 'failed' ? 'Failed' : 'Refresh';
  byId('refresh').classList.toggle('failed', state.refresh === 'failed');
  byId<HTMLButtonElement>('refresh').disabled = state.refresh === 'unavailable';
  inputById('progress').disabled = !state.visible; // hidden text does not scroll

  inputById('width').max = String(state.maxWidth);
  inputById('height').max = String(state.maxHeight);
  for (const name of [...SLIDERS, ...SIZE_SLIDERS, ...COLOR_NAMES, ...HOTKEYS]) setValue(name, state[name]);
  for (const name of SWITCHES) inputById(name).checked = state[name];

  for (const name of COLOR_NAMES) {
    pickButtons.get(name)!.style.background = state[name];
    if (document.activeElement !== inputById(name)) inputById(name).classList.remove('bad');
  }
  for (const name of HOTKEYS) inputById(name).classList.toggle('bad', state.failedHotkeys.includes(name));
  byId('error').textContent = state.failedHotkeys.length
    ? 'That hotkey is used twice or taken by another app. Pick another.'
    : '';
}

document.body.classList.toggle('mac', navigator.platform.startsWith('Mac'));
setUpStrip();
setUpSliders();
setUpSwitches();
setUpColors();
setUpHotkeys();
teleprompter.on('state', (newState) => {
  state = newState;
  render();
});
teleprompter.on('scrolled', ({ top, max, visible }) => {
  const progress = inputById('progress');
  if (progress.matches(':active')) return; // being dragged, so it is ahead of the text
  progress.max = String(max);
  progress.value = String(top);
  progress.style.setProperty('--thumb', `${(visible / (visible + max)) * 100}%`);
});
