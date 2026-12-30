import { nextColor, parseColor } from './color';
import { MAX_SWATCHES, MIN_SWATCHES, type Shape } from './layout';

// Still the app's old name: renaming these would lose saved palettes.
const STORAGE_KEY = 'starswatch-colors';
const SHAPE_STORAGE_KEY = 'starswatch-shape';
const LEGACY_STORAGE_KEY = 'swatches-colors';
// Older versions stored the add button as a color in the list.
const LEGACY_ADD_BUTTON = '#E0E0E0';

const DEFAULT_COLORS = [
  '#39479F',
  '#6283EA',
  '#79A7F2',
  '#98D6FF',
  '#B0EAFE',
  '#D9F4FF',
];

const readColors = (key: string): string[] | null => {
  const saved = localStorage.getItem(key);
  if (!saved) return null;
  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) return null;
  return parsed.map(parseColor).filter((color) => color !== null);
};

/** Brings palettes saved before there were limits within them. */
const fitToLimits = (colors: string[]): string[] => {
  if (colors.length === 0) return DEFAULT_COLORS;
  const fitted = colors.slice(0, MAX_SWATCHES);
  while (fitted.length < MIN_SWATCHES) {
    fitted.push(nextColor(fitted[fitted.length - 1]));
  }
  return fitted;
};

export const loadColors = (): string[] => {
  try {
    const colors = readColors(STORAGE_KEY);
    if (colors) return fitToLimits(colors);
    const legacy = readColors(LEGACY_STORAGE_KEY);
    if (legacy) {
      return fitToLimits(legacy.filter((color) => color !== LEGACY_ADD_BUTTON));
    }
  } catch (error) {
    console.error('Failed to load colors from localStorage:', error);
  }
  return DEFAULT_COLORS;
};

export const saveColors = (colors: string[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(colors));
  } catch (error) {
    console.error('Failed to save colors to localStorage:', error);
  }
};

export const loadShape = (): Shape => {
  try {
    return localStorage.getItem(SHAPE_STORAGE_KEY) === 'square'
      ? 'square'
      : 'star';
  } catch {
    return 'star';
  }
};

export const saveShape = (shape: Shape) => {
  try {
    localStorage.setItem(SHAPE_STORAGE_KEY, shape);
  } catch (error) {
    console.error('Failed to save the shape to localStorage:', error);
  }
};
