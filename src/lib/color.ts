export interface Hsl {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

/** Returns `#RRGGBB` for a 3- or 6-digit hex string, or null if it isn't one. */
export const normalizeHex = (value: string): string | null => {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const digits =
    match[1].length === 3
      ? match[1].replace(/./g, (digit) => digit + digit)
      : match[1];
  return `#${digits.toUpperCase()}`;
};

const toRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

export const hexToHsl = (hex: string): Hsl => {
  const [r, g, b] = toRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };

  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === r) h = ((g - b) / d + 6) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;

  return { h: h * 60, s: s * 100, l: l * 100 };
};

export const hslToHex = ({ h, s, l }: Hsl): string => {
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
};

/** Accepts hex or the `hsl(h, s%, l%)` strings older versions saved. */
export const parseColor = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const hsl = /^hsl\(([\d.]+), ([\d.]+)%, ([\d.]+)%\)$/.exec(value);
  if (hsl) return hslToHex({ h: +hsl[1], s: +hsl[2], l: +hsl[3] });
  return normalizeHex(value);
};

/** True for colors that would disappear against the white card. */
export const isNearWhite = (hex: string): boolean => {
  const [r, g, b] = toRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.95;
};

/**
 * A slightly darker shade of the given color. The hue drifts a little the way
 * shadows do: greens toward blue, and yellows and reds toward purple.
 */
export const nextColor = (hex: string): string => {
  const { h, s, l } = hexToHsl(hex);
  const drift = h > 70 && h < 240 ? 4 : -4;
  return hslToHex({ h: (h + drift + 360) % 360, s: s * 0.95, l: l * 0.86 });
};

/** A diagonal gradient that passes through every swatch, in order. */
export const paletteGradient = (colors: string[]): string =>
  `linear-gradient(135deg, ${colors.join(', ')})`;
