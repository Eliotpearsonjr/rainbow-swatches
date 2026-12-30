import React, { useEffect, useRef, useState } from 'react';

interface StarryBackgroundProps {
  gradient: string;
}

// Four-point sparkles, kept near the edges where the card doesn't cover them.
const SPARKLES = [
  { left: 10.6, top: 90.3, size: 36, delay: 0 },
  { left: 87, top: 91.2, size: 30, delay: 1.4 },
  { left: 87.4, top: 0.4, size: 28, delay: 2.6 },
  { left: 13.5, top: 0.2, size: 20, delay: 3.4 },
  { left: 42.5, top: 2.5, size: 12, delay: 0.8 },
  { left: 40.5, top: 93.8, size: 14, delay: 2 },
  { left: 97.8, top: 34.6, size: 12, delay: 3 },
  { left: 2.6, top: 42, size: 14, delay: 1.8 },
];

/** Small seeded generator, so the stars stay put when the window resizes. */
const createRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const drawGlitter = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  ctx.fillStyle = '#fff';

  const random = createRandom(7);
  const count = Math.round((width * height) / 650);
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
};

export const StarryBackground: React.FC<StarryBackgroundProps> = ({
  gradient,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // CSS can't transition between gradients, so each new one fades in on top.
  const [layers, setLayers] = useState([{ id: 0, gradient }]);
  const newest = layers[layers.length - 1];
  if (newest.gradient !== gradient) {
    setLayers([...layers, { id: newest.id + 1, gradient }]);
  }

  useEffect(() => {
    const draw = () => canvasRef.current && drawGlitter(canvasRef.current);
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden">
      {layers.map((layer) => (
        <div
          key={layer.id}
          className="absolute inset-0 animate-fade-in"
          style={{ background: layer.gradient }}
          onAnimationEnd={() =>
            setLayers((current) => current.filter(({ id }) => id >= layer.id))
          }
        />
      ))}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {SPARKLES.map(({ left, top, size, delay }) => (
        <svg
          key={`${left}-${top}`}
          viewBox="-10 -10 20 20"
          className="absolute animate-twinkle fill-white"
          style={{
            left: `calc(${left}% - ${size / 2}px)`,
            top: `calc(${top}% - ${size / 2}px)`,
            width: size,
            height: size,
            animationDelay: `-${delay}s`,
          }}
        >
          <path d="M0-10Q.6-.6 10 0Q.6 .6 0 10Q-.6 .6-10 0Q-.6-.6 0-10Z" />
          <circle r="2" opacity=".6" />
        </svg>
      ))}
    </div>
  );
};
