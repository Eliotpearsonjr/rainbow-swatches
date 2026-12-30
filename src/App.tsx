import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Plus, Star } from 'lucide-react';
import { ColorPicker } from './components/ColorPicker';
import { HexInspector } from './components/HexInspector';
import { StarryBackground } from './components/StarryBackground';
import { SwatchField, type Swatch } from './components/SwatchField';
import { hexToHsl, hslToHex, paletteGradient } from './lib/color';
import { loadColors, saveColors } from './lib/storage';

const HeaderButton: React.FC<React.ComponentProps<'button'>> = (props) => (
  <button
    type="button"
    className="flex h-[clamp(2.75rem,min(8.9vh,8vw),6rem)] w-[clamp(2.75rem,min(9.3vh,8.4vw),6.3rem)] items-center justify-center rounded-[clamp(0.75rem,1.9vh,1.25rem)] border-2 border-line text-ink transition duration-300 ease-out enabled:hover:bg-line/40 enabled:hover:text-gray-500 enabled:active:scale-95 sm:border-[3px] [&>svg]:h-[58%] [&>svg]:w-[58%] focus-ring"
    {...props}
  />
);

function App() {
  const [swatches, setSwatches] = useState<Swatch[]>(() =>
    loadColors().map((color, id) => ({ id, color }))
  );
  const nextId = useRef(swatches.length);
  const [inspecting, setInspecting] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = swatches.find(({ id }) => id === selectedId);

  const gradient = useMemo(
    () => paletteGradient(swatches.map(({ color }) => color)),
    [swatches]
  );

  useEffect(() => {
    saveColors(swatches.map(({ color }) => color));
  }, [swatches]);

  const addSwatch = () => {
    // Continue from the last color with a nearby hue.
    const last = swatches[swatches.length - 1];
    const color = last
      ? hslToHex({ h: (hexToHsl(last.color).h + 30) % 360, s: 70, l: 60 })
      : '#6283EA';
    setSwatches([...swatches, { id: nextId.current++, color }]);
  };

  const moveSwatch = (from: number, to: number) => {
    const next = [...swatches];
    next.splice(to, 0, ...next.splice(from, 1));
    setSwatches(next);
  };

  const deleteSwatch = (id: number) => {
    const next = swatches.filter((swatch) => swatch.id !== id);
    setSwatches(next);
    if (next.length === 0) setInspecting(false);
  };

  return (
    <div className="flex h-dvh min-h-[30rem] px-[clamp(0.75rem,5.6vw,6.75rem)] py-[clamp(0.75rem,10vh,6.75rem)]">
      <StarryBackground gradient={gradient} />

      <main className="flex min-w-0 flex-1 flex-col rounded-[2.25rem] border-4 border-line bg-white p-3 shadow-[0_0_70px_8px_rgb(235_235_255/0.4)] sm:p-5">
        <header className="flex shrink-0 items-center justify-between gap-3 pl-2 sm:pl-9">
          <h1 className="min-w-0 pb-[0.15em] text-[clamp(1.25rem,min(6.2vw,6vh),4rem)] font-bold leading-none text-ink">
            starswatch
          </h1>
          <div className="flex shrink-0 gap-1.5 sm:gap-[clamp(0.5rem,1vw,1.25rem)]">
            {/* TODO: placeholders until their behavior is decided. */}
            <HeaderButton aria-label="Star (coming soon)" title="Coming soon" disabled>
              <Star />
            </HeaderButton>
            <HeaderButton aria-label="Camera (coming soon)" title="Coming soon" disabled>
              <Camera strokeWidth={1.5} />
            </HeaderButton>
            <HeaderButton aria-label="Add color" title="Add color" onClick={addSwatch}>
              <Plus />
            </HeaderButton>
          </div>
        </header>

        <SwatchField
          swatches={swatches}
          onSelect={setSelectedId}
          onMove={moveSwatch}
        />

        <HexInspector
          swatches={swatches}
          isOpen={inspecting}
          onOpenChange={setInspecting}
        />
      </main>

      {selected && (
        <ColorPicker
          key={selected.id}
          initialColor={selected.color}
          onClose={() => setSelectedId(null)}
          onColorSelect={(color) =>
            setSwatches(
              swatches.map((swatch) =>
                swatch.id === selected.id ? { ...swatch, color } : swatch
              )
            )
          }
          onColorDelete={() => deleteSwatch(selected.id)}
        />
      )}
    </div>
  );
}

export default App;
