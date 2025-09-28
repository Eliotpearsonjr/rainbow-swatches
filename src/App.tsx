import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { ColorSwatch } from './components/ColorSwatch';
import { ColorPicker } from './components/ColorPicker';

function App() {
  const [colors, setColors] = useState([
    '#F8BBD9',
    '#F06292',
    '#FFB074',
    '#FF8A65',
    '#FFF176',
    '#FFEB3B',
    '#A5D6A7',
    '#E0E0E0' // This will be the add button
  ]);

  const [showHex, setShowHex] = useState(false);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [selectedSwatchIndex, setSelectedSwatchIndex] = useState<number | null>(null);

  const handleSwatchClick = (index: number) => {
    if (index === colors.length - 1) {
      // Add button clicked - add a new color slot
      const newColors = [...colors];
      newColors.splice(-1, 0, '#FF69B4'); // Add new color before the add button
      setColors(newColors);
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
    }
    setSelectedSwatchIndex(null);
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
        <div className="grid grid-cols-2 gap-6 mb-8">
          {colors.map((color, index) => (
            <ColorSwatch
              key={index}
              color={color}
              isAddButton={index === colors.length - 1}
              onClick={() => handleSwatchClick(index)}
              showHex={showHex}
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
        initialColor={selectedSwatchIndex !== null ? colors[selectedSwatchIndex] : '#FF69B4'}
      />
    </div>
  );
}

export default App;