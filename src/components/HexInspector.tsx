import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useExitAnimation } from '../hooks/useExitAnimation';
import { isNearWhite } from '../lib/color';
import { topRowLength } from '../lib/layout';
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
  const { isRendered, onAnimationEnd } = useExitAnimation(isOpen);

  // Opening swaps one button for the other, so carry keyboard focus across.
  useEffect(() => {
    if (wasOpen.current === isOpen) return;
    wasOpen.current = isOpen;
    (isOpen ? closeRef : openRef).current?.focus({ preventScroll: true });
  }, [isOpen]);

  return (
    <div className="relative h-48 shrink-0 sm:h-[clamp(8.5rem,21.3vh,14.5rem)]">
      {isRendered && (
        <section
          aria-label="Hexcodes"
          onKeyDown={(event) => event.key === 'Escape' && onOpenChange(false)}
          aria-hidden={!isOpen}
          onAnimationEnd={onAnimationEnd}
          className={`absolute inset-0 rounded-3xl border-[3px] border-line ${
            isOpen
              ? 'animate-panel-in'
              : 'pointer-events-none animate-gallery-out'
          }`}
        >
          <ul
            className="flex h-full flex-wrap content-center justify-center gap-y-3 px-1 pt-5 sm:flex-nowrap sm:justify-normal sm:overflow-x-auto sm:overflow-y-hidden sm:px-9 sm:pt-0"
            style={
              {
                // Phones split the codes into the same rows as the swatches.
                '--cell': `${100 / topRowLength(swatches.length)}%`,
                // Wider screens use one row, with text sized to fit it.
                '--fit': `${78 / swatches.length / 4.9}vw`,
              } as React.CSSProperties
            }
          >
            {swatches.map(({ color }, index) => (
              <li
                // Keyed by place, so reordering blends colors without a replay.
                key={index}
                className="flex w-[--cell] animate-pop-in flex-col items-center justify-center gap-2 text-[clamp(0.6875rem,3.1vw,0.875rem)] sm:w-auto sm:flex-1 sm:gap-[clamp(0.75rem,3.6vh,2.5rem)] sm:px-0.5 sm:text-[clamp(0.6875rem,min(2.1vw,3.7vh,var(--fit)),2.5rem)] font-light leading-none text-ink"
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
      )}
      {!isOpen && (
        <div className="flex h-full animate-search-in items-center justify-center">
          <button
            ref={openRef}
            type="button"
            aria-label="Inspect hexcodes"
            title="Inspect hexcodes"
            onClick={() => onOpenChange(true)}
            className="rounded-full p-3 text-ink transition duration-300 ease-out hover:scale-110 hover:text-gray-500 active:scale-95 focus-ring"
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
