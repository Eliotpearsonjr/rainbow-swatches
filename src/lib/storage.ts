import { parseColor } from './color';

const STORAGE_KEY = 'starswatch-colors';
const LEGACY_STORAGE_KEY = 'swatches-colors';
// Older versions stored the add button as a color in the list.
const LEGACY_ADD_BUTTON = '#E0E0E0';

const DEFAULT_COLORS = [
  '#32327C',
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

export const loadColors = (): string[] => {
  try {
    const colors = readColors(STORAGE_KEY);
    if (colors) return colors;
    const legacy = readColors(LEGACY_STORAGE_KEY);
    if (legacy) return legacy.filter((color) => color !== LEGACY_ADD_BUTTON);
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
