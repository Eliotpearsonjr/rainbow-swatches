import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { isNearWhite } from '../lib/color';
import type { Swatch } from './SwatchField';

interface HexInspectorProps {
  swatches: Swatch[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const STAGGER_MS = 80;

export const HexInspector: React.FC<HexInspectorProps> = ({
  swatches,
  isOpen,
  onOpenChange,
}) => {
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(isOpen);

  // Opening swaps one button for the other, so carry keyboard focus across.
  useEffect(() => {
    if (wasOpen.current === isOpen) return;
    wasOpen.current = isOpen;
    (isOpen ? closeRef : openRef).current?.focus({ preventScroll: true });
  }, [isOpen]);

  return (
    <div className="h-[clamp(8.5rem,21.3vh,14.5rem)] shrink-0">
      {isOpen ? (
        <section
          aria-label="Hexcodes"
          onKeyDown={(event) => event.key === 'Escape' && onOpenChange(false)}
          className="relative h-full animate-panel-in rounded-3xl border-[3px] border-line"
        >
          <ul className="mr-7 flex h-full flex-wrap [align-content:safe_center] justify-center gap-y-3 overflow-y-auto py-2 pl-3 sm:mr-9 sm:flex-nowrap sm:justify-normal sm:overflow-x-auto sm:py-0 sm:pl-9"
            style={
              {
                // Shrink the codes as the palette grows, so they stay in view.
                '--fit': `${80 / swatches.length / 4.8}vw`,
              } as React.CSSProperties
            }>
            {swatches.map(({ id, color }, index) => (
              <li
                key={id}
                className="flex w-1/4 animate-pop-in flex-col items-center justify-center gap-2 text-sm sm:w-auto sm:flex-1 sm:gap-[clamp(0.75rem,3.6vh,2.5rem)] sm:px-1.5 sm:text-[clamp(0.875rem,min(2.1vw,3.7vh,var(--fit)),2.5rem)] font-light leading-none text-ink"
                style={{ animationDelay: `${120 + index * STAGGER_MS}ms` }}
              >
                <span
                  className={`h-9 w-9 shrink-0 sm:h-[clamp(2.25rem,min(8.5vh,5vw),5.75rem)] sm:w-[clamp(2.25rem,min(8.5vh,5vw),5.75rem)] rounded-full transition-colors duration-500 ${
                    isNearWhite(color) ? 'pale-outline' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
                {color}
              </li>
            ))}
          </ul>
          <button
            ref={closeRef}
            type="button"
            aria-label="Hide hexcodes"
            onClick={() => onOpenChange(false)}
            className="absolute right-1 top-1 rounded-full bg-white p-1.5 text-gray-500 transition hover:text-gray-800 focus-ring"
          >
            <X className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.25} />
          </button>
        </section>
      ) : (
        <div className="flex h-full items-center justify-center">
          <button
            ref={openRef}
            type="button"
            aria-label="Inspect hexcodes"
            title="Inspect hexcodes"
            disabled={swatches.length === 0}
            onClick={() => onOpenChange(true)}
            className="rounded-full p-3 text-ink transition duration-300 ease-out enabled:hover:scale-110 enabled:hover:text-gray-500 enabled:active:scale-95 disabled:opacity-40 focus-ring"
          >
            <Search
              className="h-[clamp(2.25rem,6.4vh,4.25rem)] w-[clamp(2.25rem,6.4vh,4.25rem)]"
              strokeWidth={1.75}
            />
          </button>
        </div>
      )}
    </div>
  );
};
