// Four-point sparkles, kept near the edges where the card doesn't cover them.
// `left` and `top` are percentages.
export const SPARKLES = [
  { left: 10.6, top: 90.3, size: 36, delay: 0 },
  { left: 87, top: 91.2, size: 30, delay: 1.4 },
  { left: 87.4, top: 0.4, size: 28, delay: 2.6 },
  { left: 13.5, top: 0.2, size: 20, delay: 3.4 },
  { left: 42.5, top: 2.5, size: 12, delay: 0.8 },
  { left: 40.5, top: 93.8, size: 14, delay: 2 },
  { left: 97.8, top: 34.6, size: 12, delay: 3 },
  { left: 2.6, top: 42, size: 14, delay: 1.8 },
];

/** Drawn in a 20 x 20 box centered on the origin. */
export const SPARKLE_PATH =
  'M0-10Q.6-.6 10 0Q.6 .6 0 10Q-.6 .6-10 0Q-.6-.6 0-10Z';

/** Small seeded generator, so the stars stay put between redraws. */
const createRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const drawGlitter = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) => {
  const random = createRandom(7);
  const count = Math.round((width * height) / 650);
  ctx.save();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < count; i++) {
    const x = random() * width;
    const y = random() * height;
    // Mostly fine dust, with the occasional brighter speck.
    const brightness = random() ** 3;
    ctx.globalAlpha = 0.3 + brightness * 0.7;
    ctx.beginPath();
    ctx.arc(x, y, 0.5 + brightness * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};
