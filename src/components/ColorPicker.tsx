import React, { useState } from 'react';
import { Pipette, X } from 'lucide-react';
import { hexToHsl, hslToHex, normalizeHex, type Hsl } from '../lib/color';
import { MIN_SWATCHES, type Shape } from '../lib/layout';
import { ShapeIcon } from './ShapeIcon';

interface EyeDropperWindow extends Window {
  EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
}

interface ColorPickerProps {
  initialColor: string;
  shape: Shape;
  canDelete: boolean;
  /** Called with every change, before it's confirmed. */
  onPreview: (color: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onDelete: () => void;
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));

/** The picker's controls. They start from `initialColor` when mounted. */
export const ColorPicker: React.FC<ColorPickerProps> = ({
  initialColor,
  shape,
  canDelete,
  onPreview,
  onConfirm,
  onCancel,
  onDelete,
}) => {
  // The hex is what gets saved. HSL only positions the controls, so a typed
  // or sampled hexcode is never altered by a round trip through HSL.
  const [hex, setHex] = useState(initialColor);
  const [hsl, setHsl] = useState(() => hexToHsl(initialColor));
  const [hexInput, setHexInput] = useState(initialColor);
  const { EyeDropper } = window as EyeDropperWindow;

  const applyHsl = (changes: Partial<Hsl>) => {
    const nextHsl = { ...hsl, ...changes };
    const nextHex = hslToHex(nextHsl);
    setHsl(nextHsl);
    setHex(nextHex);
    setHexInput(nextHex);
    onPreview(nextHex);
  };

  const applyHex = (value: string) => {
    const nextHex = normalizeHex(value);
    if (!nextHex) return;
    setHex(nextHex);
    setHsl(hexToHsl(nextHex));
    onPreview(nextHex);
  };

  const pickFromArea = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    applyHsl({
      s: clamp(((event.clientX - rect.left) / rect.width) * 100),
      l: clamp(100 - ((event.clientY - rect.top) / rect.height) * 100),
    });
  };

  const handleAreaKeyDown = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 10 : 1;
    const changes: Record<string, Partial<Hsl>> = {
      ArrowLeft: { s: clamp(hsl.s - step) },
      ArrowRight: { s: clamp(hsl.s + step) },
      ArrowDown: { l: clamp(hsl.l - step) },
      ArrowUp: { l: clamp(hsl.l + step) },
    };
    if (!changes[event.key]) return;
    event.preventDefault();
    applyHsl(changes[event.key]);
  };

  const handleEyeDropper = async () => {
    if (!EyeDropper) return;
    try {
      const { sRGBHex } = await new EyeDropper().open();
      applyHex(sRGBHex);
      setHexInput(normalizeHex(sRGBHex) ?? hexInput);
    } catch {
      // The user pressed Escape without picking a color.
    }
  };

  return (
    <form
      className="flex h-full flex-col gap-4 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onConfirm();
      }}
    >
      <div className="flex items-center gap-3">
        <ShapeIcon
          shape={shape}
          color={hex}
          className="h-12 w-12 shrink-0"
        />
        <input
          type="text"
          aria-label="Hexcode"
          aria-invalid={!normalizeHex(hexInput)}
          value={hexInput}
          onChange={(event) => {
            const value = event.target.value.toUpperCase();
            setHexInput(value);
            applyHex(value);
          }}
          onBlur={() => setHexInput(hex)}
          spellCheck={false}
          maxLength={7}
          className="w-full min-w-0 rounded-xl border-2 border-line px-3 py-2 text-lg aria-[invalid=true]:border-red-300 focus-ring"
        />
        <button
          type="button"
          aria-label="Close"
          onClick={onCancel}
          className="-mr-1 rounded-full p-1 transition hover:text-gray-800 focus-ring"
        >
          <X size={22} strokeWidth={1.5} />
        </button>
      </div>

      <div
        role="application"
        aria-label="Saturation and lightness. Use the arrow keys to adjust."
        tabIndex={0}
        onKeyDown={handleAreaKeyDown}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pickFromArea(event);
        }}
        onPointerMove={(event) =>
          event.currentTarget.hasPointerCapture(event.pointerId) &&
          pickFromArea(event)
        }
        className="relative min-h-0 flex-1 cursor-crosshair touch-none select-none rounded-2xl focus-ring"
        style={{
          background: `linear-gradient(to top, #000, rgb(0 0 0 / 0) 50%, rgb(255 255 255 / 0) 50%, #fff), linear-gradient(to right, #808080, hsl(${hsl.h}, 100%, 50%))`,
        }}
      >
        <span
          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-1 ring-black/10"
          style={{
            left: `${hsl.s}%`,
            top: `${100 - hsl.l}%`,
            backgroundColor: hex,
          }}
        />
      </div>

      <input
        type="range"
        aria-label="Hue"
        min="0"
        max="359"
        value={Math.round(hsl.h) % 360}
        onChange={(event) => applyHsl({ h: Number(event.target.value) })}
        className="hue-slider block w-full shrink-0 focus-ring"
      />

      <div className="flex gap-2 font-medium">
        {EyeDropper && (
          <button
            type="button"
            aria-label="Pick a color from the screen"
            title="Pick a color from the screen"
            onClick={handleEyeDropper}
            className="rounded-xl border-2 border-line px-3 py-2 transition hover:bg-line/50 focus-ring"
          >
            <Pipette size={18} />
          </button>
        )}
        <button
          type="button"
          disabled={!canDelete}
          title={
            canDelete ? undefined : `Keep at least ${MIN_SWATCHES} colors`
          }
          onClick={onDelete}
          className="rounded-xl border-2 border-line px-3 py-2 text-red-500 transition enabled:hover:bg-red-50 disabled:opacity-40 focus-ring"
        >
          Delete
        </button>
        <button
          type="submit"
          className="flex-1 rounded-xl bg-line px-4 py-2 font-semibold text-gray-600 transition hover:brightness-95 focus-ring"
        >
          Confirm
        </button>
      </div>
    </form>
  );
};
