import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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

/** A press on a swatch, which becomes a drag once the pointer moves enough. */
interface Press {
  pointerId: number;
  index: number;
  startX: number;
  startY: number;
  /** From the pointer to the swatch's top left corner within the field. */
  offsetX: number;
  offsetY: number;
}

interface Drag {
  from: number;
  to: number;
  x: number;
  y: number;
}

const DRAG_THRESHOLD = 5;

/** Where the swatch at `index` sits while another is dragged between slots. */
const slotDuringDrag = (index: number, { from, to }: Drag): number => {
  if (index === from) return to;
  if (from < index && index <= to) return index - 1;
  if (to <= index && index < from) return index + 1;
  return index;
};

export const SwatchField: React.FC<SwatchFieldProps> = ({
  swatches,
  shape,
  onSelect,
  onMove,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const didDrag = useRef(false);
  const [area, setArea] = useState<{ width: number; height: number }>();
  const [drag, setDrag] = useState<Drag | null>(null);
  const isDragging = drag !== null;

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

  const cancelDrag = () => {
    press.current = null;
    setDrag(null);
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancelDrag();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDragging]);

  const layout =
    area && layoutSwatches(swatches.length, shape, area.width, area.height);

  const startPress = (event: React.PointerEvent, index: number) => {
    if (event.button !== 0 || press.current || !ref.current) return;
    const field = ref.current.getBoundingClientRect();
    const swatch = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    didDrag.current = false;
    press.current = {
      pointerId: event.pointerId,
      index,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: swatch.left - field.left - event.clientX,
      offsetY: swatch.top - field.top - event.clientY,
    };
  };

  /** The drag for the current pointer position, or null if it isn't one. */
  const trackDrag = (event: React.PointerEvent): Drag | null => {
    const current = press.current;
    if (!current || !layout || current.pointerId !== event.pointerId) {
      return null;
    }
    if (!didDrag.current) {
      const distance = Math.hypot(
        event.clientX - current.startX,
        event.clientY - current.startY
      );
      if (distance < DRAG_THRESHOLD) return null;
      didDrag.current = true;
    }

    const x = event.clientX + current.offsetX;
    const y = event.clientY + current.offsetY;
    const distances = layout.positions.map((slot) =>
      Math.hypot(slot.x - x, slot.y - y)
    );
    const to = distances.indexOf(Math.min(...distances));
    return { from: current.index, to, x, y };
  };

  const endPress = (event: React.PointerEvent) => {
    if (press.current?.pointerId !== event.pointerId) return;
    const final = trackDrag(event);
    if (final && final.from !== final.to) onMove(final.from, final.to);
    cancelDrag();
  };

  return (
    <div ref={ref} className="relative min-h-0 flex-1">
      {layout &&
        swatches.map(({ id, color }, index) => {
          const slot = drag ? slotDuringDrag(index, drag) : index;
          const isLifted = drag?.from === index;
          const { x, y } = isLifted ? drag : layout.positions[slot];
          return (
            <ColorSwatch
              key={id}
              color={color}
              shape={shape}
              slot={`${shape} ${slot}/${swatches.length}`}
              x={x}
              y={y}
              size={layout.size}
              isLifted={isLifted}
              onClick={(event) => {
                // Letting go of a drag also fires a click; keyboard ones have
                // no detail and always count.
                if (didDrag.current && event.detail > 0) return;
                onSelect(id);
              }}
              onPointerDown={(event) => startPress(event, index)}
              onPointerMove={(event) => {
                const next = trackDrag(event);
                if (next) setDrag(next);
              }}
              onPointerUp={endPress}
              onPointerCancel={cancelDrag}
            />
          );
        })}
    </div>
  );
};
