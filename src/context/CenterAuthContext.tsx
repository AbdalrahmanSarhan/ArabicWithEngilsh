import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface CenterUser {
  id: string;
  nameAr: string;
  nameEn?: string | null;
  slug?: string | null;
  logoUrl?: string | null;
  loginEmail?: string | null;
  [key: string]: any;
}

interface CenterAuthContextType {
  center: CenterUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
}

const CenterAuthContext = createContext<CenterAuthContextType | undefined>(undefined);

export const CenterAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [center, setCenter] = useState<CenterUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/center/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setCenter(data.center || null);
      } else {
        setCenter(null);
      }
    } catch {
      setCenter(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/center/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setCenter(data.center || null);
        return { ok: true };
      }
      return { ok: false, message: data.message || 'فشل تسجيل الدخول' };
    } catch {
      return { ok: false, message: 'حدث خطأ في الاتصال' };
    }
  }, []);

  const logout = useCallback(async () => {
    try { await fetch('/api/center/auth/logout', { method: 'POST', credentials: 'include' }); } catch {}
    setCenter(null);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <CenterAuthContext.Provider value={{ center, loading, isAuthenticated: !!center, refresh, login, logout }}>
      {children}
    </CenterAuthContext.Provider>
  );
};

export const useCenterAuth = () => {
  const ctx = useContext(CenterAuthContext);
  if (!ctx) throw new Error('useCenterAuth must be used within CenterAuthProvider');
  return ctx;
};
