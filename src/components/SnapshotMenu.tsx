import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { Shape } from '../lib/layout';
import { renderSnapshot } from '../lib/snapshot';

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
  const [showHex, setShowHex] = useState(initialShowHex);
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    setUrl(null);
    setFailed(false);
    renderSnapshot({ colors, shape, showHex })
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
  }, [colors, shape, showHex]);

  return (
    <div className="w-64 space-y-3 sm:w-80">
      <div className="flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-line/50 text-sm">
        {url && (
          <img
            src={url}
            alt="Preview of your palette picture"
            className="h-full w-full animate-fade-in"
          />
        )}
        {failed && <p role="alert">Couldn't take the picture</p>}
      </div>
      <label className="flex cursor-pointer items-center gap-2 px-1 font-medium">
        <input
          type="checkbox"
          checked={showHex}
          onChange={(event) => setShowHex(event.target.checked)}
          className="h-4 w-4 accent-[#6283EA] focus-ring"
        />
        Include hexcodes
      </label>
      <a
        href={url ?? undefined}
        download="swatchstar.png"
        aria-disabled={!url}
        className="flex items-center justify-center gap-2 rounded-xl bg-line px-4 py-2 font-semibold text-gray-600 transition hover:brightness-95 aria-disabled:opacity-50 focus-ring"
      >
        <Download size={18} />
        Download
      </a>
    </div>
  );
};
