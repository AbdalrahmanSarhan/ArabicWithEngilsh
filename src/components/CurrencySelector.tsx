import React, { useState, useRef, useEffect } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { ChevronDown } from 'lucide-react';

interface CurrencySelectorProps {
  compact?: boolean;
  className?: string;
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({ compact = false, className = '' }) => {
  const { currency, setCurrency, rates, loading } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading || rates.length === 0) return null;

  const currentRate = rates.find(r => r.currencyCode === currency);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm sketch-border-sm bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 transition-colors text-sketch-ink dark:text-white"
      >
        {currentRate?.flag && <span className="text-base">{currentRate.flag}</span>}
        <span className="font-medium">{compact ? currency : currentRate?.symbol || currency}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 right-auto z-50 min-w-[200px] max-h-[300px] overflow-y-auto sketch-border-sm bg-white dark:bg-dark-700 shadow-lg">
          {rates.map(rate => (
            <button
              key={rate.currencyCode}
              onClick={() => { setCurrency(rate.currencyCode); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-right hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors ${
                currency === rate.currencyCode
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium'
                  : 'text-sketch-ink dark:text-gray-300'
              }`}
            >
              <span className="text-base">{rate.flag}</span>
              <span className="flex-1">{rate.currencyNameAr}</span>
              <span className="text-xs text-sketch-pencil dark:text-gray-400">{rate.symbol}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CurrencySelector;
