import starUrl from '../assets/star.png';
import { isNearWhite } from './color';
import { layoutSwatches, SQUARE_RADIUS, type Shape } from './layout';
import { drawGlitter, SPARKLE_PATH, SPARKLES } from './starfield';

const WIDTH = 1920;
const HEIGHT = 1080;
const INK = '#A6A6A6';
const LINE = '#EBEBFF';

interface SnapshotOptions {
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

/** Draws the app, minus its buttons, as a 1920 x 1080 PNG on any device. */
export const renderSnapshot = async ({
  colors,
  shape,
  showHex,
}: SnapshotOptions): Promise<Blob> => {
  const [star] = await Promise.all([
    loadStar(),
    document.fonts.load('700 64px Quicksand'),
    document.fonts.load('300 40px Quicksand'),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };
  /** Runs `draw` with an outline that keeps pale colors visible on white. */
  const withOutline = (color: string, draw: () => void) => {
    ctx.save();
    if (isNearWhite(color)) {
      ctx.shadowColor = 'rgb(90 90 150 / 0.6)';
      ctx.shadowBlur = 4;
    }
    ctx.fillStyle = color;
    draw();
    ctx.restore();
  };

  // Background: these points match CSS's 135deg gradient line.
  const reach = (WIDTH + HEIGHT) / 4;
  const gradient = ctx.createLinearGradient(
    WIDTH / 2 - reach,
    HEIGHT / 2 - reach,
    WIDTH / 2 + reach,
    HEIGHT / 2 + reach
  );
  colors.forEach((color, i) =>
    gradient.addColorStop(i / (colors.length - 1), color)
  );
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawGlitter(ctx, WIDTH, HEIGHT);
  const sparkle = new Path2D(SPARKLE_PATH);
  ctx.fillStyle = '#fff';
  for (const { left, top, size } of SPARKLES) {
    ctx.save();
    ctx.translate((left / 100) * WIDTH, (top / 100) * HEIGHT);
    ctx.scale(size / 20, size / 20);
    ctx.fill(sparkle);
    ctx.restore();
  }

  // Card
  ctx.save();
  ctx.shadowColor = 'rgb(235 235 255 / 0.6)';
  ctx.shadowBlur = 80;
  roundRect(108, 108, 1704, 864, 36);
  ctx.fillStyle = LINE;
  ctx.fill();
  ctx.restore();
  roundRect(112, 112, 1696, 856, 32);
  ctx.fillStyle = '#fff';
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.font = '700 64px Quicksand';
  ctx.fillText('swatchstar', 168, 198);

  // Swatches
  const area = { x: 132, y: 232, width: 1656, height: showHex ? 462 : 668 };
  const { size, positions } = layoutSwatches(
    colors.length,
    shape,
    area.width,
    area.height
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
    roundRect(133.5, 719.5, 1653, 227, 24);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 3;
    ctx.stroke();

    const cell = 1600 / colors.length;
    ctx.font = `300 ${Math.min(40, cell / 4.8)}px Quicksand`;
    ctx.textAlign = 'center';
    colors.forEach((color, i) => {
      const x = 160 + cell * (i + 0.5);
      withOutline(color, () => {
        ctx.beginPath();
        ctx.arc(x, 794, 46, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = INK;
      ctx.fillText(color, x, 912);
    });
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Empty snapshot'))),
      'image/png'
    )
  );
};
