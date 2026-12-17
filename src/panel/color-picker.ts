import type { ColorName } from '../shared/types.js';
import { hexToHsv, hsvToHex, type Hsv } from './color.js';
import { byId, inputById } from './dom.js';

const picker = byId('picker');
const shade = byId('shade');
const dot = byId('dot');
const hue = inputById('hue');

/** One popover shared by all colors. Returns a function that makes the button opening it for a color. */
export function createColorPicker(onPick: (name: ColorName, hex: string) => void) {
  let name: ColorName;
  let color: Hsv;

  const draw = () => {
    hue.value = String(color.h);
    shade.style.setProperty('--hue', String(color.h));
    dot.style.left = `${color.s * 100}%`;
    dot.style.top = `${(1 - color.v) * 100}%`;
  };

  const pick = (change: Partial<Hsv>) => {
    color = { ...color, ...change };
    draw();
    onPick(name, hsvToHex(color));
  };

  const pickShade = (event: PointerEvent) => {
    if (!(event.buttons & 1)) return;
    const box = shade.getBoundingClientRect();
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    pick({
      s: clamp((event.clientX - box.left) / box.width),
      v: clamp(1 - (event.clientY - box.top) / box.height),
    });
  };

  hue.addEventListener('input', () => pick({ h: hue.valueAsNumber }));
  shade.addEventListener('pointerdown', (event) => {
    shade.setPointerCapture(event.pointerId); // keep following the pointer outside the square
    pickShade(event);
  });
  shade.addEventListener('pointermove', pickShade);

  return (forColor: ColorName, label: string, currentHex: () => string): HTMLButtonElement => {
    const button = document.createElement('button');
    button.className = 'pick';
    button.setAttribute('aria-label', label);
    button.popoverTargetElement = picker;
    button.addEventListener('click', () => {
      name = forColor;
      color = hexToHsv(currentHex());
      picker.style.top = `${button.getBoundingClientRect().bottom + 6}px`;
      draw();
    });
    return button;
  };
}
