import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw, Sliders } from 'lucide-react';

export default function EditorScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    grayscale: 0,
    sepia: 0,
    hueRotate: 0,
    blur: 0,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const resetFilters = () => {
    setFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      grayscale: 0,
      sepia: 0,
      hueRotate: 0,
      blur: 0,
    });
  };

  const filterStyle = {
    filter: `
      brightness(${filters.brightness}%)
      contrast(${filters.contrast}%)
      saturate(${filters.saturation}%)
      grayscale(${filters.grayscale}%)
      sepia(${filters.sepia}%)
      hue-rotate(${filters.hueRotate}deg)
      blur(${filters.blur}px)
    `
  };

  const FilterSlider = ({ label, name, min, max, value }: any) => (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-medium text-gray-500">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => setFilters({ ...filters, [name]: parseInt(e.target.value) })}
        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
    </div>
  );

  return (
    <div className="pb-20 pt-4 px-4 max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Photo Editor</h1>
        {image && (
          <button onClick={resetFilters} className="text-blue-600 text-sm font-medium flex items-center space-x-1">
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {!image ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="aspect-square w-full border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
        >
          <Sliders size={48} className="text-gray-400 mb-2" />
          <p className="text-gray-500 font-medium">Select a photo to edit</p>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-black rounded-2xl overflow-hidden aspect-square flex items-center justify-center shadow-inner">
            <img src={image} alt="To edit" style={filterStyle} className="max-w-full max-h-full transition-all duration-300" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <FilterSlider label="Brightness" name="brightness" min="0" max="200" value={filters.brightness} />
            <FilterSlider label="Contrast" name="contrast" min="0" max="200" value={filters.contrast} />
            <FilterSlider label="Saturation" name="saturation" min="0" max="200" value={filters.saturation} />
            <FilterSlider label="Grayscale" name="grayscale" min="0" max="100" value={filters.grayscale} />
            <FilterSlider label="Sepia" name="sepia" min="0" max="100" value={filters.sepia} />
            <FilterSlider label="Hue Rotate" name="hueRotate" min="0" max="360" value={filters.hueRotate} />
            <FilterSlider label="Blur" name="blur" min="0" max="10" value={filters.blur} />
          </div>

          <button 
            onClick={() => setImage(null)}
            className="w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
          >
            Choose Another Photo
          </button>
        </div>
      )}
    </div>
  );
}
