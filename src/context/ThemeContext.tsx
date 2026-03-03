import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

type Theme = 'light' | 'dark';
type FontSize = 'small' | 'normal' | 'large' | 'xlarge';
type FontFamily = 'default' | 'aref' | 'cairo' | 'tajawal' | 'noto';
type ShadowLevel = 'none' | 'minimal' | 'normal' | 'strong';
type DesignStyle = 'premium' | 'sketch';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  fontFamily: FontFamily;
  setFontFamily: (font: FontFamily) => void;
  shadowLevel: ShadowLevel;
  setShadowLevel: (level: ShadowLevel) => void;
  primaryColor: string;
  setPrimaryColor: (color: string) => void;
  designStyle: DesignStyle;
  toggleDesignStyle: () => void;
  setDesignStyle: (style: DesignStyle) => void;
}

const fontSizeValues: Record<FontSize, string> = {
  small: '14px',
  normal: '16px',
  large: '18px',
  xlarge: '20px'
};

const fontFamilyValues: Record<FontFamily, string> = {
  default: "'Tajawal', 'Cairo', sans-serif",
  aref: "'Aref Ruqaa Ink', serif",
  cairo: "'Cairo', sans-serif",
  tajawal: "'Tajawal', sans-serif",
  noto: "'Noto Sans Arabic', sans-serif"
};

const shadowValues: Record<ShadowLevel, string> = {
  none: '0 0 0 transparent',
  minimal: '2px 2px 0 var(--shadow-color, rgba(44, 62, 80, 0.15))',
  normal: '4px 4px 0 var(--shadow-color, rgba(44, 62, 80, 0.25))',
  strong: '6px 6px 0 var(--shadow-color, rgba(44, 62, 80, 0.35))'
};

const fontSizeOrder: FontSize[] = ['small', 'normal', 'large', 'xlarge'];

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as Theme) || 'light';
  });

  const [fontSize, setFontSizeState] = useState<FontSize>(() => {
    const saved = localStorage.getItem('fontSize');
    return (saved as FontSize) || 'normal';
  });

  const [fontFamily, setFontFamilyState] = useState<FontFamily>(() => {
    const saved = localStorage.getItem('fontFamily');
    return (saved as FontFamily) || 'default';
  });

  const [shadowLevel, setShadowLevelState] = useState<ShadowLevel>(() => {
    const saved = localStorage.getItem('shadowLevel');
    return (saved as ShadowLevel) || 'normal';
  });

  const [primaryColor, setPrimaryColorState] = useState<string>(() => {
    const saved = localStorage.getItem('primaryColor');
    return saved || '#3498db';
  });

  const [designStyle, setDesignStyleState] = useState<DesignStyle>(() => {
    const saved = localStorage.getItem('designStyle');
    return (saved as DesignStyle) || 'sketch';
  });

  // Apply all settings on initial load
  useEffect(() => {
    // Apply font family
    document.documentElement.style.setProperty('--font-family-arabic', fontFamilyValues[fontFamily]);
    document.body.style.fontFamily = fontFamilyValues[fontFamily];
    
    // Apply font size
    document.documentElement.style.fontSize = fontSizeValues[fontSize];
    
    // Apply shadow level
    document.documentElement.style.setProperty('--shadow-sketch', shadowValues[shadowLevel]);
    document.documentElement.setAttribute('data-shadow', shadowLevel);
    
    // Apply primary color
    document.documentElement.style.setProperty('--color-primary', primaryColor);
    const rgb = hexToRgb(primaryColor);
    if (rgb) {
      document.documentElement.style.setProperty('--color-primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    }

    // Apply design style
    document.documentElement.setAttribute('data-design', designStyle);
    
    // Apply theme
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('fontSize', fontSize);
    document.documentElement.style.fontSize = fontSizeValues[fontSize];
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('fontFamily', fontFamily);
    document.documentElement.style.setProperty('--font-family-arabic', fontFamilyValues[fontFamily]);
    document.body.style.fontFamily = fontFamilyValues[fontFamily];
  }, [fontFamily]);

  useEffect(() => {
    localStorage.setItem('shadowLevel', shadowLevel);
    document.documentElement.style.setProperty('--shadow-sketch', shadowValues[shadowLevel]);
    document.documentElement.setAttribute('data-shadow', shadowLevel);
  }, [shadowLevel]);

  useEffect(() => {
    localStorage.setItem('primaryColor', primaryColor);
    document.documentElement.style.setProperty('--color-primary', primaryColor);
    const rgb = hexToRgb(primaryColor);
    if (rgb) {
      document.documentElement.style.setProperty('--color-primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    }
  }, [primaryColor]);

  useEffect(() => {
    localStorage.setItem('designStyle', designStyle);
    document.documentElement.setAttribute('data-design', designStyle);
  }, [designStyle]);

  const toggleDesignStyle = useCallback(() => {
    setDesignStyleState(prev => prev === 'premium' ? 'sketch' : 'premium');
  }, []);

  const setDesignStyle = useCallback((style: DesignStyle) => {
    setDesignStyleState(style);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const setFontSize = useCallback((size: FontSize) => {
    setFontSizeState(size);
  }, []);

  const setFontFamily = useCallback((font: FontFamily) => {
    setFontFamilyState(font);
  }, []);

  const setShadowLevel = useCallback((level: ShadowLevel) => {
    setShadowLevelState(level);
  }, []);

  const setPrimaryColor = useCallback((color: string) => {
    setPrimaryColorState(color);
  }, []);

  const increaseFontSize = useCallback(() => {
    const currentIndex = fontSizeOrder.indexOf(fontSize);
    if (currentIndex < fontSizeOrder.length - 1) {
      setFontSizeState(fontSizeOrder[currentIndex + 1]);
    }
  }, [fontSize]);

  const decreaseFontSize = useCallback(() => {
    const currentIndex = fontSizeOrder.indexOf(fontSize);
    if (currentIndex > 0) {
      setFontSizeState(fontSizeOrder[currentIndex - 1]);
    }
  }, [fontSize]);

  const value = useMemo(() => ({ 
    theme, toggleTheme, 
    fontSize, setFontSize, increaseFontSize, decreaseFontSize,
    fontFamily, setFontFamily,
    shadowLevel, setShadowLevel,
    primaryColor, setPrimaryColor,
    designStyle, toggleDesignStyle, setDesignStyle
  }), [theme, toggleTheme, fontSize, setFontSize, increaseFontSize, decreaseFontSize, fontFamily, setFontFamily, shadowLevel, setShadowLevel, primaryColor, setPrimaryColor, designStyle, toggleDesignStyle, setDesignStyle]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}
