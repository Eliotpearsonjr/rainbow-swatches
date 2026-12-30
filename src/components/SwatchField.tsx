import React, { useLayoutEffect, useRef, useState } from 'react';
import { layoutSwatches, type Shape } from '../lib/layout';
import { ColorSwatch } from './ColorSwatch';

export interface Swatch {
  id: number;
  color: string;
}

interface SwatchFieldProps {
  swatches: Swatch[];
  shape: Shape;
  onSelect: (id: number) => void;
  onMove: (from: number, to: number) => void;
}

export const SwatchField: React.FC<SwatchFieldProps> = ({
  swatches,
  shape,
  onSelect,
  onMove,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<{ width: number; height: number }>();
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () =>
      setArea({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const layout =
    area && layoutSwatches(swatches.length, shape, area.width, area.height);

  return (
    <div ref={ref} className="relative min-h-0 flex-1">
      {layout &&
        swatches.map(({ id, color }, index) => (
          <ColorSwatch
            key={id}
            color={color}
            shape={shape}
            index={index}
            count={swatches.length}
            x={layout.positions[index].x}
            y={layout.positions[index].y}
            size={layout.size}
            isDragging={draggedIndex === index}
            onClick={() => onSelect(id)}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', color);
              setDraggedIndex(index);
            }}
            onDragOver={(event) => {
              if (draggedIndex === null) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (draggedIndex !== null) onMove(draggedIndex, index);
              setDraggedIndex(null);
            }}
            onDragEnd={() => setDraggedIndex(null)}
          />
        ))}
    </div>
  );
};
