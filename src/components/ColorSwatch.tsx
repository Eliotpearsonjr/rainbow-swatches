import React, { useLayoutEffect, useRef } from 'react';
import { isNearWhite } from '../lib/color';
import type { Shape } from '../lib/layout';
import { ShapeIcon } from './ShapeIcon';

interface ColorSwatchProps {
  color: string;
  shape: Shape;
  index: number;
  count: number;
  x: number;
  y: number;
  size: number;
  isDragging: boolean;
  onClick: () => void;
  onDragStart: (event: React.DragEvent) => void;
  onDragOver: (event: React.DragEvent) => void;
  onDrop: (event: React.DragEvent) => void;
  onDragEnd: () => void;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({
  color,
  shape,
  index,
  count,
  x,
  y,
  size,
  isDragging,
  onClick,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const previous = useRef<{ x: number; y: number; slot: string } | null>(null);
  const slot = `${shape} ${index}/${count}`;

  // Glide to the new spot when the palette changes, but not on window resize.
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = { x, y, slot };
    if (!from || from.slot === slot) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ref.current?.animate(
      [
        { transform: `translate(${from.x}px, ${from.y}px)` },
        { transform: `translate(${x}px, ${y}px)` },
      ],
      { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [x, y, slot]);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={`Edit color ${color}`}
      onClick={onClick}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className="group absolute left-0 top-0 rounded-3xl focus-ring"
      style={{
        width: size,
        height: size,
        transform: `translate(${x}px, ${y}px)`,
      }}
    >
      <span
        className={`block h-full w-full transition duration-300 ease-out group-hover:rotate-6 group-hover:scale-105 group-active:scale-95 ${
          isDragging ? 'scale-90 opacity-40' : ''
        } ${isNearWhite(color) ? 'pale-outline' : ''}`}
      >
        <ShapeIcon
          key={shape}
          shape={shape}
          color={color}
          className="h-full w-full animate-pop-in"
        />
      </span>
    </button>
  );
};
