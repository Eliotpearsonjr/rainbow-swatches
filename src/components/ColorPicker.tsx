import React, { useState, useRef, useEffect } from 'react';
import { X, Pipette } from 'lucide-react';

interface ColorPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onColorSelect: (color: string) => void;
  onColorDelete?: () => void;
  initialColor?: string;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
  isOpen,
  onClose,
  onColorSelect,
  onColorDelete,
  initialColor = '#FF69B4'
}) => {
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [hue, setHue] = useState(0);
  const [saturation, setSaturation] = useState(100);
  const [lightness, setLightness] = useState(50);
  const [hexInput, setHexInput] = useState('');
  const [indicatorPosition, setIndicatorPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize hex input and indicator position when modal opens
  useEffect(() => {
    if (isOpen) {
      const hex = hslToHex(hue, saturation, lightness);
      setHexInput(hex);
      updateIndicatorPosition();
    }
  }, [isOpen, initialColor]);

  useEffect(() => {
    drawColorWheel();
    updateIndicatorPosition();
  }, [hue]);

  useEffect(() => {
    const hslColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    setSelectedColor(hslColor);
    const hex = hslToHex(hue, saturation, lightness);
    setHexInput(hex);
    updateIndicatorPosition();
  }, [hue, saturation, lightness]);

  const updateIndicatorPosition = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const x = (saturation / 100) * canvas.width;
    const y = canvas.height - (lightness / 100) * canvas.height;
    setIndicatorPosition({ x, y });
  };

  const drawColorWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw saturation/lightness square
    for (let x = 0; x < canvas.width; x++) {
      for (let y = 0; y < canvas.height; y++) {
        const s = (x / canvas.width) * 100;
        const l = 100 - (y / canvas.height) * 100;
        ctx.fillStyle = `hsl(${hue}, ${s}%, ${l}%)`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const newSaturation = (x / canvas.width) * 100;
    const newLightness = 100 - (y / canvas.height) * 100;

    setSaturation(Math.max(0, Math.min(100, newSaturation)));
    setLightness(Math.max(0, Math.min(100, newLightness)));
  };

  const handleMouseDown = (event: React.MouseEvent) => {
    setIsDragging(true);
    handleCanvasClick(event);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    handleCanvasClick(event);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    setIsDragging(true);
    const touch = event.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const newSaturation = (x / canvas.width) * 100;
    const newLightness = 100 - (y / canvas.height) * 100;

    setSaturation(Math.max(0, Math.min(100, newSaturation)));
    setLightness(Math.max(0, Math.min(100, newLightness)));
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    if (!isDragging) return;
    event.preventDefault();
    const touch = event.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const newSaturation = (x / canvas.width) * 100;
    const newLightness = 100 - (y / canvas.height) * 100;

    setSaturation(Math.max(0, Math.min(100, newSaturation)));
    setLightness(Math.max(0, Math.min(100, newLightness)));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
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

  const handleHexInputChange = (value: string) => {
    setHexInput(value);
    
    // Validate hex color
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (hexRegex.test(value)) {
      const { h, s, l } = hexToHsl(value);
      setHue(h);
      setSaturation(s);
      setLightness(l);
    }
  };

  const handleEyeDropper = async () => {
    if ('EyeDropper' in window) {
      try {
        // @ts-ignore - EyeDropper is not in TypeScript definitions yet
        const eyeDropper = new EyeDropper();
        const result = await eyeDropper.open();
        setSelectedColor(result.sRGBHex);
        // Parse the hex color to update HSL values
        const hex = result.sRGBHex;
        const { h, s, l } = hexToHsl(hex);
        setHue(h);
        setSaturation(s);
        setLightness(l);
      } catch (error) {
        console.log('EyeDropper cancelled or failed');
      }
    } else {
      alert('EyeDropper API is not supported in this browser');
    }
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

  const handleConfirm = () => {
    onColorSelect(selectedColor);
    onClose();
  };

  const handleDelete = () => {
    if (onColorDelete) {
      onColorDelete();
    }
    onClose();
  };
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-6 w-80 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-800">Choose Color</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Color Preview */}
          <div 
            className="w-full h-16 rounded-2xl shadow-inner"
            style={{ backgroundColor: selectedColor }}
          />

          {/* Hue Slider */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Hue</label>
            <input
              type="range"
              min="0"
              max="360"
              value={hue}
              onChange={(e) => setHue(parseInt(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{
                background: 'linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))'
              }}
            />
          </div>

          {/* Color Canvas */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Saturation & Lightness</label>
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={260}
                height={150}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className="w-full rounded-lg cursor-crosshair shadow-sm select-none"
              />
              {/* Color indicator circle */}
              <div
                className="absolute w-4 h-4 border-2 border-white rounded-full shadow-lg pointer-events-none transform -translate-x-2 -translate-y-2 transition-all duration-75"
                style={{
                  left: `${indicatorPosition.x}px`,
                  top: `${indicatorPosition.y}px`,
                  backgroundColor: selectedColor,
                  boxShadow: '0 0 0 1px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.2)',
                  transform: `translate(-50%, -50%) ${isDragging ? 'scale(1.2)' : 'scale(1)'}`
                }}
              />
            </div>
          </div>

          {/* Hex Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Hex Code</label>
            <input
              type="text"
              value={hexInput}
              onChange={(e) => handleHexInputChange(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              placeholder="#FF69B4"
              maxLength={7}
            />
          </div>

          {/* Controls */}
          <div className="flex space-x-2">
            <button
              onClick={handleEyeDropper}
              className="flex items-center justify-center space-x-2 py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              <Pipette size={18} />
              <span className="text-sm font-medium hidden sm:inline"></span>
            </button>
            {onColorDelete && (
              <button
                onClick={handleDelete}
                className="py-2 px-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl transition-colors font-medium text-sm"
              >
                Delete
              </button>
            )}
            <button
              onClick={handleConfirm}
              className="flex-1 py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors font-medium"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};