import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { Shape } from '../lib/layout';
import { FORMATS, renderSnapshot, type FormatName } from '../lib/snapshot';

const FORMAT_NAMES = Object.keys(FORMATS) as FormatName[];

interface SnapshotMenuProps {
  colors: string[];
  shape: Shape;
  /** Whether hexcodes start out included. */
  initialShowHex: boolean;
}

/** Takes the picture when mounted, then offers it as a download. */
export const SnapshotMenu: React.FC<SnapshotMenuProps> = ({
  colors,
  shape,
  initialShowHex,
}) => {
  const [format, setFormat] = useState<FormatName>('wide');
  const [showHex, setShowHex] = useState(initialShowHex);
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    setUrl(null);
    setFailed(false);
    renderSnapshot({ format, colors, shape, showHex })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((error) => {
        console.error('Failed to take the picture:', error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [format, colors, shape, showHex]);

  const { width, height } = FORMATS[format];

  return (
    <div className="w-64 space-y-3 sm:w-80">
      <div role="group" aria-label="Picture format" className="flex gap-1.5">
        {FORMAT_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === format}
            onClick={() => setFormat(name)}
            className="flex flex-1 flex-col items-center gap-1.5 rounded-2xl px-1 py-2 text-sm font-medium transition hover:bg-line/50 aria-pressed:bg-line focus-ring"
          >
            <span className="flex h-7 items-center">
              <span
                className="rounded border-2 border-current"
                style={{
                  // A little outline with the picture's own proportions.
                  aspectRatio: FORMATS[name].width / FORMATS[name].height,
                  width: Math.min(
                    40,
                    (26 * FORMATS[name].width) / FORMATS[name].height
                  ),
                }}
              />
            </span>
            {FORMATS[name].label}
          </button>
        ))}
      </div>
      <div className="flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-line/50 text-sm">
        {url && (
          <img
            src={url}
            alt="Preview of your palette picture"
            className="h-full w-full animate-fade-in object-contain"
          />
        )}
        {failed && <p role="alert">Couldn't take the picture</p>}
      </div>
      <div className="flex items-center justify-between gap-2 px-1">
        <label className="flex cursor-pointer items-center gap-2 font-medium">
          <input
            type="checkbox"
            checked={showHex}
            onChange={(event) => setShowHex(event.target.checked)}
            className="h-4 w-4 accent-[#6283EA] focus-ring"
          />
          Include hexcodes
        </label>
        <span className="whitespace-nowrap text-xs">
          {width} × {height}
        </span>
      </div>
      <a
        href={url ?? undefined}
        download={`swatchstar-${format}.png`}
        aria-disabled={!url}
        className="flex items-center justify-center gap-2 rounded-xl bg-line px-4 py-2 font-semibold text-gray-600 transition hover:brightness-95 aria-disabled:opacity-50 focus-ring"
      >
        <Download size={18} />
        Download
      </a>
    </div>
  );
};
