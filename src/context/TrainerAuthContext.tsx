import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface TrainerUser {
  id: string;
  nameAr: string;
  nameEn?: string | null;
  slug?: string | null;
  avatarUrl?: string | null;
  loginEmail?: string | null;
  [key: string]: any;
}

interface TrainerAuthContextType {
  trainer: TrainerUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
}

const TrainerAuthContext = createContext<TrainerAuthContextType | undefined>(undefined);

export const TrainerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trainer, setTrainer] = useState<TrainerUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/trainer/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setTrainer(data.trainer || null);
      } else {
        setTrainer(null);
      }
    } catch {
      setTrainer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/trainer/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setTrainer(data.trainer || null);
        return { ok: true };
      }
      return { ok: false, message: data.message || 'فشل تسجيل الدخول' };
    } catch {
      return { ok: false, message: 'حدث خطأ في الاتصال' };
    }
  }, []);

  const logout = useCallback(async () => {
    try { await fetch('/api/trainer/auth/logout', { method: 'POST', credentials: 'include' }); } catch {}
    setTrainer(null);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <TrainerAuthContext.Provider value={{ trainer, loading, isAuthenticated: !!trainer, refresh, login, logout }}>
      {children}
    </TrainerAuthContext.Provider>
  );
};

export const useTrainerAuth = () => {
  const ctx = useContext(TrainerAuthContext);
  if (!ctx) throw new Error('useTrainerAuth must be used within TrainerAuthProvider');
  return ctx;
};
