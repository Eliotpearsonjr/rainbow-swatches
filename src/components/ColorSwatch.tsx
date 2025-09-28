import React from 'react';
import { Plus } from 'lucide-react';

interface ColorSwatchProps {
  color?: string;
  isAddButton?: boolean;
  onClick: () => void;
  showHex: boolean;
  onDragStart?: (event: React.DragEvent) => void;
  onDragOver?: (event: React.DragEvent) => void;
  onDrop?: (event: React.DragEvent) => void;
  isDragging?: boolean;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({ 
  color, 
  isAddButton = false, 
  onClick, 
  showHex,
  onDragStart,
  onDragOver,
  onDrop,
  isDragging = false
}) => {
  const getHexFromColor = (color: string): string => {
    if (color.startsWith('#')) return color;
    
    // Create a temporary element to compute the color
    const temp = document.createElement('div');
    temp.style.color = color;
    document.body.appendChild(temp);
    const computedColor = window.getComputedStyle(temp).color;
    document.body.removeChild(temp);
    
    // Convert rgb to hex
    const rgb = computedColor.match(/\d+/g);
    if (rgb) {
      const hex = rgb.map(x => parseInt(x).toString(16).padStart(2, '0')).join('');
      return `#${hex}`;
    }
    return color;
  };

  return (
    <div className="flex flex-col items-center space-y-2">
      <button
        onClick={onClick}
        draggable={!isAddButton}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={`w-24 h-24 rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm hover:shadow-md ${
          isDragging ? 'opacity-50 scale-95' : ''
        } ${!isAddButton ? 'cursor-move' : 'cursor-pointer'}`}
        style={{
          backgroundColor: isAddButton ? '#E5E5E5' : color,
        }}
      >
        {isAddButton && (
          <Plus 
            size={40} 
            className="text-gray-500 mx-auto" 
            strokeWidth={2.5}
          />
        )}
      </button>
      
      {showHex && !isAddButton && color && (
        <div className="text-xs text-gray-600 font-mono bg-white/80 px-2 py-1 rounded-lg backdrop-blur-sm">
          {getHexFromColor(color).toUpperCase()}
        </div>
      )}
    </div>
  );
};