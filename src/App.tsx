import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Plus, Square, Star } from 'lucide-react';
import { ColorPicker } from './components/ColorPicker';
import { HeaderButton } from './components/HeaderButton';
import { HeaderMenu } from './components/HeaderMenu';
import { HexInspector } from './components/HexInspector';
import { ShapeMenu } from './components/ShapeMenu';
import { SnapshotMenu } from './components/SnapshotMenu';
import { StarryBackground } from './components/StarryBackground';
import { SwatchField, type Swatch } from './components/SwatchField';
import { nextColor, paletteGradient } from './lib/color';
import { MAX_SWATCHES, MIN_SWATCHES, type Shape } from './lib/layout';
import { loadColors, loadShape, saveColors, saveShape } from './lib/storage';

function App() {
  const [swatches, setSwatches] = useState<Swatch[]>(() =>
    loadColors().map((color, id) => ({ id, color }))
  );
  const nextId = useRef(swatches.length);
  const [shape, setShape] = useState(loadShape);
  const [openMenu, setOpenMenu] = useState<'shape' | 'camera' | null>(null);
  const [inspecting, setInspecting] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = swatches.find(({ id }) => id === selectedId);
  const colors = useMemo(() => swatches.map(({ color }) => color), [swatches]);
  const canDelete = swatches.length > MIN_SWATCHES;
  const isFull = swatches.length >= MAX_SWATCHES;

  useEffect(() => saveColors(colors), [colors]);

  const selectShape = (next: Shape) => {
    setShape(next);
    saveShape(next);
    setOpenMenu(null);
  };

  const addSwatch = () => {
    const color = nextColor(colors[colors.length - 1]);
    setSwatches([...swatches, { id: nextId.current++, color }]);
  };

  const moveSwatch = (from: number, to: number) => {
    const next = [...swatches];
    next.splice(to, 0, ...next.splice(from, 1));
    setSwatches(next);
  };

  const deleteSwatch = (id: number) =>
    setSwatches((current) => current.filter((swatch) => swatch.id !== id));

  return (
    <div className="flex h-dvh min-h-[30rem] px-[clamp(0.75rem,5.6vw,6.75rem)] py-[clamp(0.75rem,10vh,6.75rem)]">
      <StarryBackground gradient={paletteGradient(colors)} />

      <main className="flex min-w-0 flex-1 flex-col rounded-[2.25rem] border-4 border-line bg-white p-3 shadow-[0_0_70px_8px_rgb(235_235_255/0.4)] sm:p-5">
        <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 pl-2 sm:pl-9">
          <h1 className="min-w-0 pb-[0.15em] text-[clamp(1.25rem,min(6.2vw,6vh),4rem)] font-bold leading-none text-ink">
            starswatch
          </h1>
          <div className="relative flex shrink-0 gap-1.5 sm:gap-[clamp(0.5rem,1vw,1.25rem)]">
            <HeaderMenu
              label="Change shape"
              // Shows the shape you'd be switching to.
              icon={
                shape === 'star' ? (
                  <Square key="square" className="animate-scale-in" />
                ) : (
                  <Star key="star" className="animate-scale-in" />
                )
              }
              isOpen={openMenu === 'shape'}
              onOpenChange={(isOpen) => setOpenMenu(isOpen ? 'shape' : null)}
            >
              <ShapeMenu
                shape={shape}
                color={colors[0]}
                onSelect={selectShape}
              />
            </HeaderMenu>
            <HeaderMenu
              label="Take a picture"
              icon={<Camera strokeWidth={1.5} />}
              isOpen={openMenu === 'camera'}
              onOpenChange={(isOpen) => setOpenMenu(isOpen ? 'camera' : null)}
            >
              <SnapshotMenu
                colors={colors}
                shape={shape}
                initialShowHex={inspecting}
              />
            </HeaderMenu>
            <HeaderButton
              aria-label="Add color"
              title={isFull ? `Up to ${MAX_SWATCHES} colors` : 'Add color'}
              disabled={isFull}
              onClick={addSwatch}
            >
              <Plus />
            </HeaderButton>
          </div>
        </header>

        <SwatchField
          swatches={swatches}
          shape={shape}
          canDelete={canDelete}
          onSelect={setSelectedId}
          onDelete={deleteSwatch}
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
          shape={shape}
          canDelete={canDelete}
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
