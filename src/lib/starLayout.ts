const MAX_SIZE = 184;
const MIN_SIZE = 60;
// Distance between star centers, relative to star size.
const PITCH_X = 1.17;
const PITCH_Y = 1.12;

export interface StarLayout {
  size: number;
  height: number;
  positions: { x: number; y: number }[];
}

/** Splits into staggered rows: n, n - 1, n, n - 1, ... */
const splitRows = (count: number, perRow: number): number[] => {
  const rows: number[] = [];
  for (let left = count; left > 0; ) {
    const capacity = rows.length % 2 === 0 ? perRow : Math.max(1, perRow - 1);
    rows.push(Math.min(capacity, left));
    left -= capacity;
  }
  return rows;
};

/** Finds the arrangement that fits the largest stars in the given area. */
export const layoutStars = (
  count: number,
  width: number,
  height: number
): StarLayout => {
  // When several arrangements fit full-size stars, prefer a wide cluster.
  const idealPerRow = Math.sqrt(2 * count);
  let rows: number[] = [];
  let size = 0;
  let bestPerRow = 0;

  for (let perRow = 1; perRow <= count; perRow++) {
    const candidate = splitRows(count, perRow);
    const fromWidth = width / (perRow * PITCH_X);
    if (fromWidth < MIN_SIZE && perRow > 1) break;
    const fromHeight = height / (candidate.length * PITCH_Y);
    // Below the minimum the area scrolls instead of shrinking further.
    const fit = Math.max(MIN_SIZE, Math.min(MAX_SIZE, fromWidth, fromHeight));
    const closer =
      Math.abs(perRow - idealPerRow) < Math.abs(bestPerRow - idealPerRow);
    const fewerRows = candidate.length < rows.length;
    if (fit > size || (fit === size && (fit === MIN_SIZE ? fewerRows : closer))) {
      rows = candidate;
      size = fit;
      bestPerRow = perRow;
    }
  }

  const pitchX = size * PITCH_X;
  const pitchY = size * PITCH_Y;
  const contentHeight = rows.length * pitchY;
  const top = Math.max(0, (height - contentHeight) / 2) + (pitchY - size) / 2;
  const positions = rows.flatMap((length, row) =>
    Array.from({ length }, (_, column) => ({
      x: width / 2 + (column - length / 2) * pitchX + (pitchX - size) / 2,
      y: top + row * pitchY,
    }))
  );

  return { size, height: Math.max(height, contentHeight), positions };
};
