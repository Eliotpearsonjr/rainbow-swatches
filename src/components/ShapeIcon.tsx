import React from 'react';
import { SQUARE_RADIUS, type Shape } from '../lib/layout';

interface ShapeIconProps {
  shape: Shape;
  color: string;
  className?: string;
}

/** A swatch-shaped block of color that fills whatever size it's given. */
export const ShapeIcon: React.FC<ShapeIconProps> = ({
  shape,
  color,
  className = 'h-full w-full',
}) => (
  <span
    className={`block transition-colors duration-500 ${
      shape === 'star' ? 'star-shape' : ''
    } ${className}`}
    style={{
      backgroundColor: color,
      borderRadius: shape === 'square' ? `${SQUARE_RADIUS * 100}%` : undefined,
    }}
  />
);
