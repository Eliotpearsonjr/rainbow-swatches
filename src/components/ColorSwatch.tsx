import React, { useLayoutEffect, useRef } from 'react';
import { isNearWhite } from '../lib/color';
import type { Shape } from '../lib/layout';
import { ShapeIcon } from './ShapeIcon';

interface ColorSwatchProps
  extends Omit<React.ComponentProps<'button'>, 'color' | 'ref'> {
  color: string;
  shape: Shape;
  /** Changes whenever the swatch should glide to its new position. */
  slot: string;
  x: number;
  y: number;
  size: number;
  /** While lifted, the swatch follows `x` and `y` directly. */
  isLifted: boolean;
  /** Whether the color picker is open for this swatch. */
  isSelected: boolean;
  /** How far a lifted swatch has gone into the trashcan. */
  trashState?: 'over' | 'deleting';
}

const LIFTED_STYLE = {
  held: 'rotate-6 scale-110 drop-shadow-[0_14px_14px_rgb(50_50_124/0.28)]',
  over: 'rotate-12 scale-50 opacity-80',
  deleting: 'rotate-45 scale-0 opacity-0',
};

export const ColorSwatch: React.FC<ColorSwatchProps> = ({
  color,
  shape,
  slot,
  x,
  y,
  size,
  isLifted,
  isSelected,
  trashState,
  ...buttonProps
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const previous = useRef<{
    x: number;
    y: number;
    size: number;
    slot: string;
  } | null>(null);
  const glide = useRef<Animation | null>(null);
  const motionKey = `${slot} ${isLifted}`;

  // Glide when the slot changes or the swatch is let go, but not on resize.
  useLayoutEffect(() => {
    const element = ref.current;
    const from = previous.current;
    previous.current = { x, y, size, slot: motionKey };
    if (!element || !from || from.slot === motionKey) return;

    // If it's still moving, carry on from wherever it is right now.
    let start = {
      transform: `translate(${from.x}px, ${from.y}px)`,
      width: `${from.size}px`,
      height: `${from.size}px`,
    };
    if (glide.current?.playState === 'running') {
      const { transform, width, height } = getComputedStyle(element);
      start = { transform, width, height };
    }
    glide.current?.cancel();
    glide.current = null;

    if (isLifted) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    glide.current = element.animate(
      [
        start,
        {
          transform: `translate(${x}px, ${y}px)`,
          width: `${size}px`,
          height: `${size}px`,
        },
      ],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [x, y, size, motionKey, isLifted]);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={`Edit color ${color}`}
      aria-pressed={isSelected}
      className={`group absolute left-0 top-0 touch-none select-none rounded-3xl [-webkit-touch-callout:none] focus-ring ${
        isLifted ? 'z-20 cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        width: size,
        height: size,
        transform: `translate(${x}px, ${y}px)`,
      }}
      {...buttonProps}
    >
      <span
        className={`block h-full w-full transition duration-300 ease-out ${
          isLifted
            ? LIFTED_STYLE[trashState ?? 'held']
            : `group-hover:rotate-6 group-hover:scale-105 group-active:scale-95 ${
                isNearWhite(color) ? 'pale-outline' : ''
              } ${isSelected ? 'rotate-6 scale-105' : ''}`
        }`}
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
