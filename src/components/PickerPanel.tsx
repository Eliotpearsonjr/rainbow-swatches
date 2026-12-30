import React, { useEffect, useRef, useState } from 'react';
import { useExitAnimation } from '../hooks/useExitAnimation';
import type { Shape } from '../lib/layout';
import { ColorPicker } from './ColorPicker';
import type { Swatch } from './SwatchField';

interface PickerPanelProps {
  /** The swatch being edited, or undefined when the picker is closed. */
  swatch?: Swatch;
  shape: Shape;
  canDelete: boolean;
  onPreview: (color: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onDelete: (id: number) => void;
}

/**
 * Holds the color picker beside the swatches, or below them on phones.
 * Its size must match PICKER in lib/layout, which keeps the swatches clear.
 */
export const PickerPanel: React.FC<PickerPanelProps> = ({
  swatch,
  shape,
  canDelete,
  onPreview,
  onConfirm,
  onCancel,
  onDelete,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isOpen = swatch !== undefined;
  const { isRendered, onAnimationEnd } = useExitAnimation(isOpen);

  // Remembers the last swatch so there's something to show while closing.
  // A new session starts the picker fresh, even for the same swatch.
  const [shown, setShown] = useState({ swatch, isOpen, session: 0 });
  if (
    shown.isOpen !== isOpen ||
    (swatch && shown.swatch?.id !== swatch.id)
  ) {
    setShown({
      swatch: swatch ?? shown.swatch,
      isOpen,
      session: isOpen ? shown.session + 1 : shown.session,
    });
  }

  // Move focus in while open, and back to the swatch afterwards.
  useEffect(() => {
    if (!isOpen) return;
    const panel = ref.current;
    const opener = document.activeElement;
    // Focus the panel itself, so phones don't pop up a keyboard.
    panel?.focus({ preventScroll: true });
    return () => {
      if (
        panel?.contains(document.activeElement) &&
        opener instanceof HTMLElement
      ) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  if (!isRendered || !shown.swatch) return null;
  const { id, color } = shown.swatch;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Choose color"
      aria-hidden={!isOpen}
      tabIndex={-1}
      onKeyDown={(event) => event.key === 'Escape' && onCancel()}
      onAnimationEnd={onAnimationEnd}
      className={`absolute inset-x-0 -bottom-48 z-10 h-[18.5rem] rounded-3xl border-[3px] border-line bg-white text-gray-500 shadow-xl shadow-[#32327C]/10 outline-none sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-[max(0px,calc((100%-24rem)/2))] sm:h-[clamp(18.5rem,100%,24rem)] sm:w-72 ${
        isOpen
          ? 'animate-panel-in sm:animate-side-in'
          : 'pointer-events-none animate-panel-out sm:animate-side-out'
      }`}
    >
      <ColorPicker
        key={shown.session}
        initialColor={color}
        shape={shape}
        canDelete={canDelete}
        onPreview={onPreview}
        onConfirm={onConfirm}
        onCancel={onCancel}
        onDelete={() => onDelete(id)}
      />
    </div>
  );
};
