import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { ColorSwatch } from './components/ColorSwatch';
import { ColorPicker } from './components/ColorPicker';

const DEFAULT_COLORS = [
  '#F8BBD9',
  '#F06292',
  '#FFB074',
  '#FF8A65',
  '#FFF176',
  '#FFEB3B',
  '#A5D6A7',
  '#E0E0E0' // This will be the add button
];

const loadColorsFromStorage = (): string[] => {
  try {
    const savedColors = localStorage.getItem('swatches-colors');
    if (savedColors) {
      const parsed = JSON.parse(savedColors);
      // Ensure we always have the add button at the end
      if (Array.isArray(parsed) && parsed.length > 0) {
        const colors = parsed.filter(color => color !== '#E0E0E0');
        return [...colors, '#E0E0E0'];
      }
    }
  } catch (error) {
    console.error('Failed to load colors from localStorage:', error);
  }
  return DEFAULT_COLORS;
};

const saveColorsToStorage = (colors: string[]) => {
  try {
    localStorage.setItem('swatches-colors', JSON.stringify(colors));
  } catch (error) {
    console.error('Failed to save colors to localStorage:', error);
  }
};

function App() {
  const [colors, setColors] = useState(loadColorsFromStorage);

  const [showHex, setShowHex] = useState(false);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [selectedSwatchIndex, setSelectedSwatchIndex] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleSwatchClick = (index: number) => {
    if (index === colors.length - 1) {
      // Add button clicked - add a new color slot
      const lastColorIndex = colors.length - 2; // Get the last actual color (before add button)
      let newColor = '#FF69B4'; // Default fallback
      
      if (lastColorIndex >= 0) {
        // Extract hue from the last color and create a variation
        const lastColor = colors[lastColorIndex];
        const { h } = hexToHsl(lastColor);
        // Create a new color with same hue but different saturation/lightness
        newColor = hslToHex((h + 30) % 360, 70, 60); // Shift hue by 30 degrees
      }
      
      const newColors = [...colors];
      newColors.splice(-1, 0, newColor); // Add new color before the add button
      setColors(newColors);
      saveColorsToStorage(newColors);
    } else {
      // Regular color swatch clicked
      setSelectedSwatchIndex(index);
      setColorPickerOpen(true);
    }
  };

  const handleColorSelect = (newColor: string) => {
    if (selectedSwatchIndex !== null) {
      const newColors = [...colors];
      newColors[selectedSwatchIndex] = newColor;
      setColors(newColors);
      saveColorsToStorage(newColors);
    }
    setSelectedSwatchIndex(null);
  };

  const handleColorDelete = () => {
    if (selectedSwatchIndex !== null && selectedSwatchIndex < colors.length - 1) {
      const newColors = [...colors];
      newColors.splice(selectedSwatchIndex, 1);
      setColors(newColors);
      saveColorsToStorage(newColors);
    }
    setSelectedSwatchIndex(null);
  };
  const hexToHsl = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l;

    l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
        default: h = 0;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  const hslToHex = (h: number, s: number, l: number): string => {
    const hDecimal = h / 360;
    const sDecimal = s / 100;
    const lDecimal = l / 100;

    const c = (1 - Math.abs(2 * lDecimal - 1)) * sDecimal;
    const x = c * (1 - Math.abs((hDecimal * 6) % 2 - 1));
    const m = lDecimal - c / 2;

    let r = 0, g = 0, b = 0;

    if (0 <= hDecimal && hDecimal < 1/6) {
      r = c; g = x; b = 0;
    } else if (1/6 <= hDecimal && hDecimal < 2/6) {
      r = x; g = c; b = 0;
    } else if (2/6 <= hDecimal && hDecimal < 3/6) {
      r = 0; g = c; b = x;
    } else if (3/6 <= hDecimal && hDecimal < 4/6) {
      r = 0; g = x; b = c;
    } else if (4/6 <= hDecimal && hDecimal < 5/6) {
      r = x; g = 0; b = c;
    } else if (5/6 <= hDecimal && hDecimal < 1) {
      r = c; g = 0; b = x;
    }

    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  const handleDragStart = (index: number) => (event: React.DragEvent) => {
    if (index === colors.length - 1) return; // Don't allow dragging the add button
    setDraggedIndex(index);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (index: number) => (event: React.DragEvent) => {
    if (index === colors.length - 1) return; // Don't allow dropping on add button
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (dropIndex: number) => (event: React.DragEvent) => {
    event.preventDefault();
    if (draggedIndex === null || dropIndex === colors.length - 1) return;

    const newColors = [...colors];
    const draggedColor = newColors[draggedIndex];
    
    // Remove the dragged color
    newColors.splice(draggedIndex, 1);
    
    // Insert at new position (adjust index if we removed an item before the drop position)
    const adjustedDropIndex = draggedIndex < dropIndex ? dropIndex - 1 : dropIndex;
    newColors.splice(adjustedDropIndex, 0, draggedColor);
    
    setColors(newColors);
    saveColorsToStorage(newColors);
    setDraggedIndex(null);
  };

  const handleColorPickerClose = () => {
    setColorPickerOpen(false);
    setSelectedSwatchIndex(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-orange-200 to-orange-300 flex items-center justify-center p-6">
      <div className="bg-white rounded-[2rem] p-8 shadow-xl w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-light text-gray-600 tracking-wide">swatches</h1>
          <div className="w-20 h-0.5 bg-gray-400 mx-auto mt-2"></div>
        </div>

        {/* Color Grid */}
        <div className="grid grid-cols-2 gap-6 mb-40">
          {colors.map((color, index) => (
            <ColorSwatch
              key={index}
              color={color}
              isAddButton={index === colors.length - 1}
              onClick={() => handleSwatchClick(index)}
              showHex={showHex}
              onDragStart={handleDragStart(index)}
              onDragOver={handleDragOver(index)}
              onDrop={handleDrop(index)}
              isDragging={draggedIndex === index}
            />
          ))}
        </div>

        {/* Toggle Button */}
        <div className="flex justify-center">
          <button
            onClick={() => setShowHex(!showHex)}
            className={`p-3 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm ${
              showHex ? 'bg-gray-300' : 'bg-gray-200'
            }`}
          >
            <Search 
              size={20} 
              className={`${showHex ? 'text-gray-700' : 'text-gray-500'} transition-colors`} 
            />
          </button>
        </div>
      </div>

      {/* Color Picker Modal */}
      <ColorPicker
        isOpen={colorPickerOpen}
        onClose={handleColorPickerClose}
        onColorSelect={handleColorSelect}
        onColorDelete={selectedSwatchIndex !== null && selectedSwatchIndex < colors.length - 1 ? handleColorDelete : undefined}
        initialColor={selectedSwatchIndex !== null ? colors[selectedSwatchIndex] : '#FF69B4'}
      />
    </div>
  );
}

export default App;