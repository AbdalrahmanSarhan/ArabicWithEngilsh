import React from 'react';
import { X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

// Shared filter-control styling + primitives so the marketplace browse pages
// (/centers and /categories/:category) offer the same filtering experience.

export const filterControlClass = (isSketch: boolean) =>
  `py-2.5 px-3 text-sm text-sketch-ink dark:text-white bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'} focus:outline-none focus:ring-2 focus:ring-primary-400`;

interface PriceBandInputProps {
  min: string;
  max: string;
  onMin: (value: string) => void;
  onMax: (value: string) => void;
}

export const PriceBandInput: React.FC<PriceBandInputProps> = ({ min, max, onMin, onMax }) => {
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';
  return (
    <div className={`flex items-center gap-1.5 py-1 px-2 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'}`}>
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={min}
        onChange={e => onMin(e.target.value)}
        placeholder="السعر من"
        className="w-20 py-1.5 px-1 text-sm text-center text-sketch-ink dark:text-white bg-transparent focus:outline-none"
      />
      <span className="text-sketch-pencil dark:text-gray-500">—</span>
      <input
        type="number"
        min={0}
        inputMode="numeric"
        value={max}
        onChange={e => onMax(e.target.value)}
        placeholder="إلى"
        className="w-16 py-1.5 px-1 text-sm text-center text-sketch-ink dark:text-white bg-transparent focus:outline-none"
      />
    </div>
  );
};

interface ClearFiltersButtonProps {
  onClick: () => void;
}

export const ClearFiltersButton: React.FC<ClearFiltersButtonProps> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="inline-flex items-center gap-1.5 py-2.5 px-3 text-sm text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
  >
    <X className="w-4 h-4" /> مسح الفلاتر
  </button>
);
