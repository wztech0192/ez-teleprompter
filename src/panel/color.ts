/** h is 0 to 360, s and v are 0 to 1. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    const value = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(255 * value).toString(16).padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

/** Takes a color like #1a2b3c. */
export function hexToHsv(hex: string): Hsv {
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16) / 255;
  const r = channel(1);
  const g = channel(3);
  const b = channel(5);
  const v = Math.max(r, g, b);
  const range = v - Math.min(r, g, b);
  let h = 0;
  if (range) {
    if (v === r) h = ((g - b) / range + 6) % 6;
    else if (v === g) h = (b - r) / range + 2;
    else h = (r - g) / range + 4;
  }
  return { h: h * 60, s: v && range / v, v };
}
