import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

interface ExchangeRate {
  id: string;
  currencyCode: string;
  currencyNameAr: string;
  currencyNameEn: string;
  symbol: string;
  rateToUsd: number;
  flag: string | null;
  dialCode: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface CurrencyContextType {
  currency: string;
  setCurrency: (code: string) => void;
  rates: ExchangeRate[];
  formatPrice: (usdAmount: number, options?: { showOriginal?: boolean }) => string;
  convertPrice: (usdAmount: number) => number;
  currentRate: ExchangeRate | null;
  loading: boolean;
}

const CURRENCY_STORAGE_KEY = 'arabi_selected_currency';

const CurrencyContext = createContext<CurrencyContextType>({
  currency: 'USD',
  setCurrency: () => {},
  rates: [],
  formatPrice: (usd) => `$${usd}`,
  convertPrice: (usd) => usd,
  currentRate: null,
  loading: true,
});

export const useCurrency = () => useContext(CurrencyContext);

const dialCodeToCurrency: Record<string, string> = {
  '+962': 'JOD', '+966': 'SAR', '+971': 'AED', '+965': 'KWD',
  '+973': 'BHD', '+974': 'QAR', '+968': 'OMR', '+20': 'EGP',
  '+964': 'IQD', '+961': 'LBP', '+963': 'SYP', '+967': 'YER',
  '+212': 'MAD', '+213': 'DZD', '+216': 'TND', '+249': 'SDG',
  '+218': 'LYD', '+44': 'GBP', '+33': 'EUR', '+49': 'EUR',
  '+90': 'TRY', '+1': 'USD',
};

const localeToCurrency: Record<string, string> = {
  'ar-JO': 'JOD', 'ar-SA': 'SAR', 'ar-AE': 'AED', 'ar-KW': 'KWD',
  'ar-BH': 'BHD', 'ar-QA': 'QAR', 'ar-OM': 'OMR', 'ar-EG': 'EGP',
  'ar-IQ': 'IQD', 'ar-LB': 'LBP', 'ar-SY': 'SYP', 'ar-YE': 'YER',
  'ar-MA': 'MAD', 'ar-DZ': 'DZD', 'ar-TN': 'TND', 'ar-SD': 'SDG',
  'ar-LY': 'LYD', 'en-GB': 'GBP', 'fr-FR': 'EUR', 'de-DE': 'EUR',
  'tr-TR': 'TRY', 'en-US': 'USD',
};

function detectCurrencyFromLocale(availableCodes: string[]): string | null {
  try {
    const languages = navigator.languages || [navigator.language];
    for (const lang of languages) {
      const mapped = localeToCurrency[lang];
      if (mapped && availableCodes.includes(mapped)) return mapped;
      const parts = lang.split('-');
      if (parts.length > 1) {
        const country = parts[1].toUpperCase();
        for (const [locale, code] of Object.entries(localeToCurrency)) {
          if (locale.endsWith(`-${country}`) && availableCodes.includes(code)) return code;
        }
      }
    }
  } catch {}
  return null;
}

function roundPrice(amount: number, currencyCode: string): string {
  if (['LBP', 'SYP', 'IQD', 'YER', 'SDG'].includes(currencyCode)) {
    const rounded = Math.round(amount / 100) * 100;
    return rounded.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }
  if (['EGP', 'MAD', 'DZD', 'TRY'].includes(currencyCode)) {
    return Math.round(amount).toLocaleString('en-US', { maximumFractionDigits: 0 });
  }
  if (amount >= 1) {
    return amount.toFixed(2).replace(/\.?0+$/, '') || amount.toFixed(0);
  }
  return amount.toFixed(2);
}

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<string>(() => {
    try {
      return localStorage.getItem(CURRENCY_STORAGE_KEY) || 'USD';
    } catch {
      return 'USD';
    }
  });
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);

    fetch('/api/exchange-rates')
      .then(res => res.json())
      .then(async (data: ExchangeRate[]) => {
        setRates(data);
        if (stored) return;

        const availableCodes = data.map(r => r.currencyCode);

        try {
          const geoRes = await fetch('/api/geo-currency');
          const geo = await geoRes.json();
          if (geo.currency && availableCodes.includes(geo.currency)) {
            setCurrencyState(geo.currency);
            localStorage.setItem(CURRENCY_STORAGE_KEY, geo.currency);
            return;
          }
        } catch {}

        const localeDetected = detectCurrencyFromLocale(availableCodes);
        if (localeDetected) {
          setCurrencyState(localeDetected);
          localStorage.setItem(CURRENCY_STORAGE_KEY, localeDetected);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const setCurrency = useCallback((code: string) => {
    setCurrencyState(code);
    try { localStorage.setItem(CURRENCY_STORAGE_KEY, code); } catch {}
  }, []);

  const currentRate = useMemo(
    () => rates.find(r => r.currencyCode === currency) || null,
    [rates, currency]
  );

  const convertPrice = useCallback((usdAmount: number): number => {
    if (!currentRate || currency === 'USD') return usdAmount;
    return usdAmount * currentRate.rateToUsd;
  }, [currentRate, currency]);

  const formatPrice = useCallback((usdAmount: number, options?: { showOriginal?: boolean }): string => {
    if (!currentRate || currency === 'USD') {
      const formatted = Number.isInteger(usdAmount) ? usdAmount.toLocaleString('en-US') : usdAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return `$${formatted}`;
    }
    const converted = usdAmount * currentRate.rateToUsd;
    const formatted = roundPrice(converted, currency);
    const result = `${formatted.toLocaleString('en-US')} ${currentRate.symbol}`;
    if (options?.showOriginal) {
      const origFormatted = Number.isInteger(usdAmount) ? usdAmount.toLocaleString('en-US') : usdAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return `${result} ($${origFormatted})`;
    }
    return result;
  }, [currentRate, currency]);

  const value = useMemo(() => ({
    currency, setCurrency, rates, formatPrice, convertPrice, currentRate, loading,
  }), [currency, setCurrency, rates, formatPrice, convertPrice, currentRate, loading]);

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export function detectCurrencyFromDialCode(dialCode: string, availableCodes: string[]): string | null {
  const mapped = dialCodeToCurrency[dialCode];
  if (mapped && availableCodes.includes(mapped)) return mapped;
  return null;
}
