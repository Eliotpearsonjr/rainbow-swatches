import starUrl from '../assets/star.png';
import { isNearWhite } from './color';
import {
  layoutSwatches,
  SQUARE_RADIUS,
  topRowLength,
  type Shape,
} from './layout';
import { drawGlitter, SPARKLE_PATH, SPARKLES } from './starfield';

const INK = '#A6A6A6';
const LINE = '#EBEBFF';

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Format {
  label: string;
  /** Size of the finished picture, in pixels. */
  width: number;
  height: number;
  /** Everything below is drawn in units of this many pixels. */
  scale: number;
  card: Rect;
  title?: { x: number; y: number; size: number };
  /** Where the swatches go, and where they go when hexcodes are included. */
  swatches: Rect;
  swatchesWithHex: Rect;
  /**
   * The hexcode panel, laid out like the app's. Without one, each hexcode goes
   * right under its swatch and the swatches stay in a single row.
   */
  hexPanel?: Rect & {
    radius: number;
    padding: number;
    /** Splits the codes into the same rows as the swatches. */
    twoRows: boolean;
    circle: number;
    /** From the top of the panel to the first circle, and to its code. */
    circleY: number;
    codeY: number;
    rowHeight: number;
  };
  maxCodeSize: number;
}

export const FORMATS = {
  wide: {
    label: 'Wide',
    width: 1920,
    height: 1080,
    scale: 1,
    card: { x: 108, y: 108, width: 1704, height: 864 },
    title: { x: 168, y: 198, size: 64 },
    swatches: { x: 132, y: 232, width: 1656, height: 668 },
    swatchesWithHex: { x: 132, y: 232, width: 1656, height: 462 },
    hexPanel: {
      x: 133.5,
      y: 719.5,
      width: 1653,
      height: 227,
      radius: 24,
      padding: 26.5,
      twoRows: false,
      circle: 46,
      circleY: 74.5,
      codeY: 192.5,
      rowHeight: 0,
    },
    maxCodeSize: 40,
  },
  // Drawn at phone size, then scaled up to a sharp 1080 x 1920.
  compact: {
    label: 'Compact',
    width: 1080,
    height: 1920,
    scale: 1080 / 405,
    card: { x: 22, y: 72, width: 361, height: 576 },
    title: { x: 46, y: 118, size: 26 },
    swatches: { x: 38, y: 136, width: 329, height: 470 },
    swatchesWithHex: { x: 38, y: 136, width: 329, height: 290 },
    hexPanel: {
      x: 39.5,
      y: 441.5,
      width: 326,
      height: 189,
      radius: 22,
      padding: 4,
      twoRows: true,
      circle: 18,
      circleY: 42,
      codeY: 79,
      rowHeight: 76,
    },
    maxCodeSize: 12,
  },
  banner: {
    label: 'Banner',
    width: 1584,
    height: 396,
    scale: 1,
    card: { x: 48, y: 40, width: 1488, height: 316 },
    swatches: { x: 72, y: 60, width: 1440, height: 276 },
    swatchesWithHex: { x: 72, y: 60, width: 1440, height: 226 },
    maxCodeSize: 30,
  },
} satisfies Record<string, Format>;

export type FormatName = keyof typeof FORMATS;

interface SnapshotOptions {
  format: FormatName;
  colors: string[];
  shape: Shape;
  showHex: boolean;
}

const loadStar = async () => {
  const image = new Image();
  image.src = starUrl;
  await image.decode();
  return image;
};

const tintStar = (star: HTMLImageElement, color: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = star.width;
  canvas.height = star.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(star, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
};

/** Draws the app, minus its buttons, as a PNG. Looks the same on any device. */
export const renderSnapshot = async ({
  format: formatName,
  colors,
  shape,
  showHex,
}: SnapshotOptions): Promise<Blob> => {
  const format: Format = FORMATS[formatName];
  const { scale, card, title, hexPanel } = format;
  const width = format.width / scale;
  const height = format.height / scale;

  const [star] = await Promise.all([
    loadStar(),
    document.fonts.load('700 64px Quicksand'),
    document.fonts.load('300 40px Quicksand'),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = format.width;
  canvas.height = format.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  // Shadows ignore this, so their blur is scaled by hand below.
  ctx.scale(scale, scale);

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };
  /** Runs `draw` with an outline that keeps pale colors visible on white. */
  const withOutline = (color: string, draw: () => void) => {
    ctx.save();
    if (isNearWhite(color)) {
      ctx.shadowColor = 'rgb(90 90 150 / 0.6)';
      ctx.shadowBlur = 4 * scale;
    }
    ctx.fillStyle = color;
    draw();
    ctx.restore();
  };

  // Background: these points match CSS's 135deg gradient line.
  const reach = (width + height) / 4;
  const gradient = ctx.createLinearGradient(
    width / 2 - reach,
    height / 2 - reach,
    width / 2 + reach,
    height / 2 + reach
  );
  colors.forEach((color, i) =>
    gradient.addColorStop(i / (colors.length - 1), color)
  );
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  drawGlitter(ctx, width, height);
  const sparkle = new Path2D(SPARKLE_PATH);
  ctx.fillStyle = '#fff';
  for (const { left, top, size } of SPARKLES) {
    ctx.save();
    ctx.translate((left / 100) * width, (top / 100) * height);
    ctx.scale(size / 20, size / 20);
    ctx.fill(sparkle);
    ctx.restore();
  }

  // Card
  ctx.save();
  ctx.shadowColor = 'rgb(235 235 255 / 0.6)';
  ctx.shadowBlur = 80;
  roundRect(card.x, card.y, card.width, card.height, 36);
  ctx.fillStyle = LINE;
  ctx.fill();
  ctx.restore();
  roundRect(card.x + 4, card.y + 4, card.width - 8, card.height - 8, 32);
  ctx.fillStyle = '#fff';
  ctx.fill();

  if (title) {
    ctx.fillStyle = INK;
    ctx.font = `700 ${title.size}px Quicksand`;
    ctx.fillText('swatchstar', title.x, title.y);
  }

  // Swatches
  const area = showHex ? format.swatchesWithHex : format.swatches;
  const { size, positions } = layoutSwatches(
    colors.length,
    shape,
    area.width,
    area.height,
    !hexPanel
  );
  colors.forEach((color, i) => {
    const x = area.x + positions[i].x;
    const y = area.y + positions[i].y;
    withOutline(color, () => {
      if (shape === 'star') {
        ctx.drawImage(tintStar(star, color), x, y, size, size);
      } else {
        roundRect(x, y, size, size, size * SQUARE_RADIUS);
        ctx.fill();
      }
    });
  });

  // Hexcodes
  if (showHex) {
    ctx.textAlign = 'center';
    const drawCode = (color: string, x: number, y: number) => {
      ctx.fillStyle = INK;
      ctx.fillText(color, x, y);
    };
    const setCodeSize = (cell: number) => {
      const codeSize = Math.min(format.maxCodeSize, cell / 4.8);
      ctx.font = `300 ${codeSize}px Quicksand`;
      return codeSize;
    };

    if (hexPanel) {
      const { x, y, padding, circle } = hexPanel;
      roundRect(x, y, hexPanel.width, hexPanel.height, hexPanel.radius);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 3;
      ctx.stroke();

      const count = colors.length;
      const top = hexPanel.twoRows ? topRowLength(count) : count;
      const cell = (hexPanel.width - padding * 2) / top;
      setCodeSize(cell);
      // A single row sits in the middle of a panel made for two.
      const shift =
        hexPanel.twoRows && count === top ? hexPanel.rowHeight / 2 : 0;
      colors.forEach((color, i) => {
        const row = i < top ? 0 : 1;
        const rowLength = row === 0 ? top : count - top;
        const column = i - row * top;
        const centerX =
          x + hexPanel.width / 2 + (column + 0.5 - rowLength / 2) * cell;
        const rowY = y + shift + row * hexPanel.rowHeight;
        withOutline(color, () => {
          ctx.beginPath();
          ctx.arc(centerX, rowY + hexPanel.circleY, circle, 0, Math.PI * 2);
          ctx.fill();
        });
        drawCode(color, centerX, rowY + hexPanel.codeY);
      });
    } else {
      const step = positions[1].x - positions[0].x;
      const codeSize = setCodeSize(step);
      colors.forEach((color, i) =>
        drawCode(
          color,
          area.x + positions[i].x + size / 2,
          area.y + positions[i].y + size + 20 + codeSize
        )
      );
    }
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Empty snapshot'))),
      'image/png'
    )
  );
};
