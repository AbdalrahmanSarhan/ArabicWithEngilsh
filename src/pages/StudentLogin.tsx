import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, KeyRound, ArrowLeft, AlertCircle, CheckCircle, Sparkles } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import { useTheme } from '../context/ThemeContext';
import { useStudentAuth } from '../context/StudentAuthContext';

type Step = 'email' | 'code';

const StudentLogin: React.FC = () => {
  const navigate = useNavigate();
  const { designStyle } = useTheme();
  const { isAuthenticated, refresh } = useStudentAuth();
  const isSketch = designStyle === 'sketch';

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [devCode, setDevCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(''); setInfo(''); setDevCode(null);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('بريد إلكتروني غير صحيح');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/student/auth/send-otp', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'تعذر إرسال الرمز');
      setEmail(trimmed);
      setStep('code');
      setSecondsLeft(60);
      setInfo('تم إرسال الرمز إلى بريدك. تحقق من البريد الوارد.');
      if (data.devCode) setDevCode(data.devCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) {
      setError('الرمز مكوّن من 6 أرقام');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/student/auth/verify-otp', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'الرمز غير صحيح');
      await refresh();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const cardClass = isSketch
    ? 'bg-white dark:bg-dark-800 border-[2.5px] border-gray-300 dark:border-dark-600 rounded shadow-[4px_4px_0_rgba(44,62,80,0.10)]'
    : 'bg-white/85 dark:bg-dark-800/85 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-2xl shadow-[0_20px_40px_-20px_rgba(52,152,219,0.4)]';

  return (
    <div className={`min-h-screen ${isSketch ? 'bg-sketch-paper dark:bg-dark-900' : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-dark-900 dark:via-dark-900 dark:to-dark-800'}`} dir="rtl">
      <PublicNavbar pageContext="utility" showRegisterButton showHomeButton />
      <main className="pt-24 pb-12 px-4 flex items-center justify-center" data-testid="page-student-login">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className={`w-20 h-20 mx-auto mb-4 flex items-center justify-center ${isSketch ? 'bg-white dark:bg-dark-800 border-[2.5px] border-gray-300 dark:border-dark-600 rounded shadow-[3px_3px_0_rgba(52,152,219,0.25)]' : 'bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl shadow-lg'}`}>
              <Sparkles className={`w-9 h-9 ${isSketch ? 'text-primary-500' : 'text-white'}`} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white font-cairo mb-1">لوحتي التعليمية</h1>
            <p className="text-sketch-pencil dark:text-gray-400 text-sm">سجّل دخولك بالبريد فقط — بدون كلمات سر</p>
          </div>

          <div className={`${cardClass} p-6 sm:p-8`}>
            <AnimatePresence mode="wait">
              {step === 'email' ? (
                <motion.form
                  key="email"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  onSubmit={sendCode}
                  className="space-y-5"
                >
                  <label className="block">
                    <span className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">البريد الإلكتروني</span>
                    <div className="relative">
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-sketch-pencil pointer-events-none" />
                      <input
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        dir="ltr"
                        data-testid="input-student-email"
                        className={`w-full pr-10 pl-3 py-3 text-sm bg-gray-50 dark:bg-dark-900 text-sketch-ink dark:text-white outline-none transition-all ${isSketch ? 'border-[2px] border-gray-300 dark:border-dark-600 rounded focus:border-primary-500' : 'border border-gray-200 dark:border-dark-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'}`}
                        placeholder="you@example.com"
                      />
                    </div>
                  </label>

                  {error && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    data-testid="button-send-otp"
                    className={`w-full py-3 text-sm font-bold text-white transition-all disabled:opacity-60 ${isSketch ? 'bg-primary-500 hover:bg-primary-600 border-[2px] border-primary-700 rounded shadow-[2px_2px_0_rgba(44,62,80,0.20)]' : 'bg-gradient-to-br from-primary-500 to-blue-600 rounded-xl shadow-lg hover:shadow-xl'}`}
                  >
                    {loading ? 'جارٍ الإرسال...' : 'أرسل رمز الدخول'}
                  </button>

                  <p className="text-xs text-sketch-pencil dark:text-gray-500 text-center leading-relaxed">
                    سنرسل رمزاً مكوناً من 6 أرقام إلى بريدك. الرمز صالح لمدة 10 دقائق.
                  </p>
                </motion.form>
              ) : (
                <motion.form
                  key="code"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  onSubmit={verifyCode}
                  className="space-y-5"
                >
                  <button type="button" onClick={() => { setStep('email'); setError(''); setCode(''); }} className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:underline">
                    <ArrowLeft className="w-3 h-3" /> تغيير البريد
                  </button>

                  {info && (
                    <div className="flex items-start gap-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg text-sm text-emerald-700 dark:text-emerald-400">
                      <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{info}</span>
                    </div>
                  )}

                  {devCode && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-lg text-xs text-amber-800 dark:text-amber-300">
                      <strong>وضع التطوير:</strong> رمز الدخول هو <code className="font-mono text-base mx-1 select-all">{devCode}</code>
                    </div>
                  )}

                  <label className="block">
                    <span className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">رمز الدخول</span>
                    <div className="relative">
                      <KeyRound className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-sketch-pencil pointer-events-none" />
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="\d{6}"
                        maxLength={6}
                        autoComplete="one-time-code"
                        required
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        dir="ltr"
                        data-testid="input-student-otp"
                        className={`w-full pr-10 pl-3 py-3 text-2xl tracking-[0.6em] text-center font-mono bg-gray-50 dark:bg-dark-900 text-sketch-ink dark:text-white outline-none transition-all ${isSketch ? 'border-[2px] border-gray-300 dark:border-dark-600 rounded focus:border-primary-500' : 'border border-gray-200 dark:border-dark-600 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'}`}
                        placeholder="••••••"
                      />
                    </div>
                  </label>

                  {error && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || code.length !== 6}
                    data-testid="button-verify-otp"
                    className={`w-full py-3 text-sm font-bold text-white transition-all disabled:opacity-60 ${isSketch ? 'bg-emerald-500 hover:bg-emerald-600 border-[2px] border-emerald-700 rounded shadow-[2px_2px_0_rgba(44,62,80,0.20)]' : 'bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg hover:shadow-xl'}`}
                  >
                    {loading ? 'جارٍ التحقق...' : 'دخول'}
                  </button>

                  <button
                    type="button"
                    disabled={secondsLeft > 0 || loading}
                    onClick={() => sendCode()}
                    className="w-full text-xs text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                  >
                    {secondsLeft > 0 ? `إعادة الإرسال خلال ${secondsLeft} ثانية` : 'إعادة إرسال الرمز'}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <p className="text-xs text-center mt-6 text-sketch-pencil dark:text-gray-500">
            ليس لديك حساب بعد؟ <Link to="/discover" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">ابدأ من اكتشاف مستواك</Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
};

export default StudentLogin;
