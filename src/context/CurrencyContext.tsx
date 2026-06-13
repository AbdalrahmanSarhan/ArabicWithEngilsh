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
  // Arab countries
  '+962': 'JOD', '+966': 'SAR', '+971': 'AED', '+965': 'KWD',
  '+973': 'BHD', '+974': 'QAR', '+968': 'OMR', '+20': 'EGP',
  '+964': 'IQD', '+961': 'LBP', '+963': 'SYP', '+967': 'YER',
  '+212': 'MAD', '+213': 'DZD', '+216': 'TND', '+249': 'SDG',
  '+218': 'LYD', '+970': 'ILS', '+222': 'MRU', '+252': 'SOS',
  '+253': 'DJF', '+269': 'KMF',
  // Europe
  '+44': 'GBP', '+33': 'EUR', '+49': 'EUR', '+34': 'EUR', '+39': 'EUR',
  '+31': 'EUR', '+32': 'EUR', '+43': 'EUR', '+351': 'EUR', '+353': 'EUR',
  '+358': 'EUR', '+30': 'EUR', '+352': 'EUR', '+356': 'EUR', '+357': 'EUR',
  '+421': 'EUR', '+386': 'EUR', '+372': 'EUR', '+371': 'EUR', '+370': 'EUR', '+385': 'EUR',
  '+46': 'SEK', '+47': 'NOK', '+45': 'DKK', '+48': 'PLN', '+420': 'CZK',
  '+36': 'HUF', '+40': 'RON', '+359': 'BGN', '+41': 'CHF',
  // Turkey
  '+90': 'TRY',
  // Americas
  '+1': 'USD', '+52': 'MXN', '+55': 'BRL', '+54': 'ARS', '+56': 'CLP', '+57': 'COP',
  // Asia Pacific
  '+91': 'INR', '+92': 'PKR', '+880': 'BDT', '+60': 'MYR', '+62': 'IDR', '+65': 'SGD',
  '+66': 'THB', '+63': 'PHP', '+84': 'VND', '+81': 'JPY', '+82': 'KRW', '+86': 'CNY',
  '+852': 'HKD', '+886': 'TWD', '+61': 'AUD', '+64': 'NZD',
  // Africa (non-Arab)
  '+234': 'NGN', '+27': 'ZAR', '+254': 'KES', '+233': 'GHS', '+251': 'ETB', '+255': 'TZS',
  // Central Asia
  '+7': 'RUB', '+380': 'UAH', '+995': 'GEL', '+994': 'AZN',
};

const localeToCurrency: Record<string, string> = {
  // Arab countries
  'ar-JO': 'JOD', 'ar-SA': 'SAR', 'ar-AE': 'AED', 'ar-KW': 'KWD',
  'ar-BH': 'BHD', 'ar-QA': 'QAR', 'ar-OM': 'OMR', 'ar-EG': 'EGP',
  'ar-IQ': 'IQD', 'ar-LB': 'LBP', 'ar-SY': 'SYP', 'ar-YE': 'YER',
  'ar-MA': 'MAD', 'ar-DZ': 'DZD', 'ar-TN': 'TND', 'ar-SD': 'SDG',
  'ar-LY': 'LYD', 'ar-PS': 'ILS', 'ar-MR': 'MRU', 'ar-SO': 'SOS',
  'ar-DJ': 'DJF', 'ar-KM': 'KMF',
  // Europe
  'en-GB': 'GBP', 'fr-FR': 'EUR', 'de-DE': 'EUR', 'de-AT': 'EUR',
  'es-ES': 'EUR', 'it-IT': 'EUR', 'nl-NL': 'EUR', 'nl-BE': 'EUR',
  'pt-PT': 'EUR', 'el-GR': 'EUR', 'fi-FI': 'EUR', 'fr-BE': 'EUR',
  'sv-SE': 'SEK', 'nb-NO': 'NOK', 'nn-NO': 'NOK', 'da-DK': 'DKK',
  'pl-PL': 'PLN', 'cs-CZ': 'CZK', 'hu-HU': 'HUF', 'ro-RO': 'RON',
  'bg-BG': 'BGN', 'de-CH': 'CHF', 'fr-CH': 'CHF', 'it-CH': 'CHF',
  // Turkey
  'tr-TR': 'TRY',
  // Americas
  'en-US': 'USD', 'en-CA': 'CAD', 'fr-CA': 'CAD', 'es-MX': 'MXN',
  'pt-BR': 'BRL', 'es-AR': 'ARS', 'es-CL': 'CLP', 'es-CO': 'COP',
  // Asia Pacific
  'hi-IN': 'INR', 'en-IN': 'INR', 'ur-PK': 'PKR', 'bn-BD': 'BDT',
  'ms-MY': 'MYR', 'id-ID': 'IDR', 'en-SG': 'SGD', 'th-TH': 'THB',
  'fil-PH': 'PHP', 'vi-VN': 'VND', 'ja-JP': 'JPY', 'ko-KR': 'KRW',
  'zh-CN': 'CNY', 'zh-TW': 'TWD', 'zh-HK': 'HKD',
  'en-AU': 'AUD', 'en-NZ': 'NZD',
  // Africa
  'en-NG': 'NGN', 'en-ZA': 'ZAR', 'sw-KE': 'KES', 'en-KE': 'KES',
  'en-GH': 'GHS', 'am-ET': 'ETB', 'sw-TZ': 'TZS',
  // Central Asia
  'ru-RU': 'RUB', 'uk-UA': 'UAH', 'ka-GE': 'GEL', 'az-AZ': 'AZN',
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
  const roundTo100 = ['LBP', 'SYP', 'IQD', 'YER', 'SDG', 'VND', 'KRW', 'IDR', 'CLP', 'COP', 'UZS', 'KZT'];
  const roundToWhole = ['EGP', 'MAD', 'DZD', 'TRY', 'INR', 'PKR', 'BDT', 'PHP', 'THB', 'MXN', 'BRL',
    'ARS', 'NGN', 'KES', 'GHS', 'ETB', 'TZS', 'RUB', 'UAH', 'HUF', 'CZK', 'PLN',
    'SEK', 'NOK', 'DKK', 'RON', 'BGN', 'ZAR', 'JPY', 'CNY', 'TWD', 'SOS', 'DJF', 'KMF', 'MRU'];
  if (roundTo100.includes(currencyCode)) {
    const rounded = Math.round(amount / 100) * 100;
    return rounded.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }
  if (roundToWhole.includes(currencyCode)) {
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
      .then(res => (res.ok ? res.json() : []))
      .then(async (data: ExchangeRate[]) => {
        const list = Array.isArray(data) ? data : [];
        setRates(list);
        if (stored) return;

        const availableCodes = list.map(r => r.currencyCode);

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
    () => (Array.isArray(rates) ? rates : []).find(r => r.currencyCode === currency) || null,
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
