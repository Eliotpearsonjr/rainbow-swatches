import React from 'react';
import type { Shape } from '../lib/layout';
import { ShapeIcon } from './ShapeIcon';

const OPTIONS: { shape: Shape; label: string }[] = [
  { shape: 'star', label: 'Stars' },
  { shape: 'square', label: 'Squares' },
];

interface ShapeMenuProps {
  shape: Shape;
  color: string;
  onSelect: (shape: Shape) => void;
}

export const ShapeMenu: React.FC<ShapeMenuProps> = ({
  shape: current,
  color,
  onSelect,
}) => (
  <div className="flex gap-2">
    {OPTIONS.map(({ shape, label }) => (
      <button
        key={shape}
        type="button"
        aria-pressed={shape === current}
        onClick={() => onSelect(shape)}
        className="flex w-24 flex-col items-center gap-2 rounded-2xl p-3 font-medium transition hover:bg-line/50 aria-pressed:bg-line focus-ring"
      >
        <span className="flex h-12 w-12 items-center justify-center">
          <ShapeIcon
            shape={shape}
            color={color}
            className={shape === 'star' ? 'h-12 w-12' : 'h-10 w-10'}
          />
        </span>
        {label}
      </button>
    ))}
  </div>
);
