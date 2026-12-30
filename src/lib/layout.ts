export type Shape = 'star' | 'square';

export const MIN_SWATCHES = 2;
export const MAX_SWATCHES = 10;
const MAX_IN_ONE_ROW = 4;

/** Corner radius of square swatches, relative to their size. */
export const SQUARE_RADIUS = 0.15;

// `pitch` is the distance between swatch centers, relative to their size.
const SHAPE_SIZING = {
  star: { maxSize: 160, pitch: 1.17 },
  square: { maxSize: 146, pitch: 1.22 },
};

// Space kept free around the whole group, relative to swatch size.
const MARGIN = 0.3;

/** Up to four swatches sit in one line; more are split over two rows. */
export const topRowLength = (count: number): number =>
  count <= MAX_IN_ONE_ROW ? count : Math.ceil(count / 2);

/**
 * Places swatches in the given area, as large as fits. The second row of stars
 * is offset by half a step; squares line up in a grid instead.
 */
export const layoutSwatches = (
  count: number,
  shape: Shape,
  width: number,
  height: number
) => {
  const { maxSize, pitch } = SHAPE_SIZING[shape];
  const top = topRowLength(count);
  const rows = count > top ? 2 : 1;
  const offset = rows === 2 && shape === 'star' ? 0.5 : 0;
  // With equal rows, the offset pushes the second row past the first.
  const columns = Math.max(top, count - top + offset);

  const size = Math.min(
    maxSize,
    width / (columns * pitch + MARGIN),
    height / (rows * pitch + MARGIN)
  );
  const step = size * pitch;
  const inset = (step - size) / 2;
  const left = (width - columns * step) / 2 + inset;
  const start = (height - rows * step) / 2 + inset;

  const positions = Array.from({ length: count }, (_, index) =>
    index < top
      ? { x: left + index * step, y: start }
      : { x: left + (index - top + offset) * step, y: start + step }
  );
  return { size, positions };
};

const TRASH_GAP = 20;

/**
 * Places the trashcan to the right of the swatches, or on the right just below
 * them when they fill the width, as on phones.
 */
export const layoutTrash = (
  { size: swatchSize, positions }: ReturnType<typeof layoutSwatches>,
  width: number,
  height: number
) => {
  const size = Math.max(52, Math.min(80, swatchSize * 0.6));
  const left = Math.max(...positions.map(({ x }) => x)) + swatchSize;
  const bottom = Math.max(...positions.map(({ y }) => y)) + swatchSize;
  if (left + TRASH_GAP * 2 + size <= width) {
    return { size, x: left + TRASH_GAP * 2, y: (height - size) / 2 };
  }
  return {
    size,
    x: width - size - TRASH_GAP / 2,
    y: Math.min(bottom + TRASH_GAP, height - size),
  };
};
