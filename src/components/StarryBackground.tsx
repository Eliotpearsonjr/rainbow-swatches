import React, { useEffect, useRef, useState } from 'react';
import { drawGlitter, SPARKLE_PATH, SPARKLES } from '../lib/starfield';

interface StarryBackgroundProps {
  gradient: string;
}

const paintCanvas = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  ctx.scale(ratio, ratio);
  drawGlitter(ctx, window.innerWidth, window.innerHeight);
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
    const draw = () => canvasRef.current && paintCanvas(canvasRef.current);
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
          <path d={SPARKLE_PATH} />
          <circle r="2" opacity=".6" />
        </svg>
      ))}
    </div>
  );
};
