import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { layoutAroundPicker, layoutTrash, type Shape } from '../lib/layout';
import { ColorSwatch } from './ColorSwatch';

export interface Swatch {
  id: number;
  color: string;
}

interface SwatchFieldProps {
  swatches: Swatch[];
  shape: Shape;
  canDelete: boolean;
  /** The swatch open in the color picker, if any. */
  selectedId: number | null;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
  onMove: (from: number, to: number) => void;
  /** Overlays placed relative to the swatch area. */
  children?: React.ReactNode;
}

/** A press on a swatch, which becomes a drag once it's held or moved. */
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
  trashState?: 'over' | 'deleting';
}

const DRAG_THRESHOLD = 5;
const HOLD_MS = 300;
const DELETE_MS = 220;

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
  canDelete,
  selectedId,
  onSelect,
  onDelete,
  onMove,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const didDrag = useRef(false);
  const timer = useRef<number>();
  const [area, setArea] = useState<{ width: number; height: number }>();
  const [drag, setDrag] = useState<Drag | null>(null);
  // Where the trashcan was last shown, so it fades out in place even though
  // deleting a swatch changes the layout.
  const [trash, setTrash] = useState<ReturnType<typeof layoutTrash>>();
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

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const cancelDrag = () => {
    window.clearTimeout(timer.current);
    press.current = null;
    setDrag(null);
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && press.current) cancelDrag();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDragging]);

  const layout =
    area &&
    layoutAroundPicker(
      swatches.length,
      shape,
      area.width,
      area.height,
      selectedId !== null
    );

  const lift = () => {
    window.clearTimeout(timer.current);
    didDrag.current = true;
    if (layout && canDelete) {
      setTrash(layoutTrash(layout, area.width, layout.height));
    }
  };

  const startPress = (event: React.PointerEvent, index: number) => {
    if (event.button !== 0 || press.current || drag || !ref.current) return;
    const field = ref.current.getBoundingClientRect();
    const swatch = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    didDrag.current = false;
    const current = {
      pointerId: event.pointerId,
      index,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: swatch.left - field.left - event.clientX,
      offsetY: swatch.top - field.top - event.clientY,
    };
    press.current = current;
    timer.current = window.setTimeout(() => {
      lift();
      setDrag({
        from: index,
        to: index,
        x: current.startX + current.offsetX,
        y: current.startY + current.offsetY,
      });
    }, HOLD_MS);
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
      lift();
    }

    const x = event.clientX + current.offsetX;
    const y = event.clientY + current.offsetY;
    const distances = layout.positions.map((slot) =>
      Math.hypot(slot.x - x, slot.y - y)
    );
    const to = distances.indexOf(Math.min(...distances));

    // Either the pointer or the swatch itself can reach the trashcan.
    let trashState: Drag['trashState'];
    if (canDelete) {
      const target = layoutTrash(layout, area.width, layout.height);
      const field = ref.current!.getBoundingClientRect();
      const centerX = target.x + target.size / 2;
      const centerY = target.y + target.size / 2;
      const reach = Math.min(
        Math.hypot(
          event.clientX - field.left - centerX,
          event.clientY - field.top - centerY
        ),
        Math.hypot(
          x + layout.size / 2 - centerX,
          y + layout.size / 2 - centerY
        )
      );
      if (reach < target.size * 0.6) trashState = 'over';
    }
    return { from: current.index, to, x, y, trashState };
  };

  const endPress = (event: React.PointerEvent) => {
    if (press.current?.pointerId !== event.pointerId) return;
    const final = trackDrag(event);
    if (final?.trashState) {
      const { id } = swatches[final.from];
      press.current = null;
      setDrag({ ...final, trashState: 'deleting' });
      // Let it shrink into the trashcan before the others close the gap.
      timer.current = window.setTimeout(() => {
        onDelete(id);
        setDrag(null);
      }, DELETE_MS);
      return;
    }
    if (final && final.from !== final.to) onMove(final.from, final.to);
    cancelDrag();
  };

  const showTrash = isDragging && canDelete && drag.trashState !== 'deleting';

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
              slot={`${shape} ${slot}/${swatches.length} ${layout.isMoved}`}
              x={x}
              y={y}
              size={layout.size}
              isLifted={isLifted}
              isSelected={id === selectedId}
              trashState={isLifted ? drag.trashState : undefined}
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
              onPointerCancel={(event) => {
                if (press.current?.pointerId === event.pointerId) cancelDrag();
              }}
              onContextMenu={(event) => {
                // Holding a swatch by touch would otherwise open a menu.
                if (press.current) event.preventDefault();
              }}
            />
          );
        })}
      {trash && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 flex items-center justify-center rounded-[28%] border-[3px] transition duration-300 ease-out ${
            drag?.trashState === 'over'
              ? 'scale-110 border-red-200 bg-red-50 text-red-400'
              : 'border-line bg-white text-ink'
          } ${showTrash ? 'animate-scale-in' : 'scale-90 opacity-0'}`}
          style={{
            left: trash.x,
            top: trash.y,
            width: trash.size,
            height: trash.size,
          }}
        >
          <Trash2 className="h-1/2 w-1/2" strokeWidth={1.75} />
        </div>
      )}
      {children}
    </div>
  );
};
