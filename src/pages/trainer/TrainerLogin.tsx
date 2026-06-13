import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, LogIn, AlertCircle, CheckCircle, GraduationCap } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useTrainerAuth } from '../../context/TrainerAuthContext';

export default function TrainerLogin() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { login, isAuthenticated, loading: authLoading } = useTrainerAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/trainer/dashboard', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email.trim().toLowerCase(), password);
    setLoading(false);
    if (result.ok) {
      setSuccess(true);
      setTimeout(() => navigate('/trainer/dashboard', { replace: true }), 500);
    } else {
      setError(result.message || 'فشل تسجيل الدخول');
    }
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper dark:bg-dark-900 flex items-center justify-center p-4" dir="rtl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-24 h-24 mx-auto mb-4 sketch-border bg-white dark:bg-dark-800 flex items-center justify-center shadow-sketch p-3">
              <GraduationCap className="w-12 h-12 text-primary-500" />
            </div>
            <h1 className="text-2xl font-bold text-sketch-ink dark:text-white font-cairo">بوابة المدربين</h1>
            <p className="text-sketch-pencil dark:text-gray-400 mt-2">سجّل الدخول لإدارة ملفك ومواعيدك</p>
          </div>

          <div className="sketch-border bg-white dark:bg-dark-800 p-8 shadow-sketch">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 bg-accent-50 dark:bg-accent-900/20 border-2 border-accent-200 dark:border-accent-800 rounded-lg"
                >
                  <AlertCircle className="w-5 h-5 text-accent-500 flex-shrink-0" />
                  <p className="text-accent-700 dark:text-accent-400 text-sm">{error}</p>
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg"
                >
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <p className="text-green-700 dark:text-green-400 text-sm">تم تسجيل الدخول بنجاح!</p>
                </motion.div>
              )}

              <div>
                <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-sketch-pencil" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sketch-input pr-10 w-full"
                    placeholder="trainer@example.com"
                    dir="ltr"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-sketch-pencil" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="sketch-input pr-10 pl-10 w-full"
                    placeholder="••••••••"
                    dir="ltr"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-sketch-pencil hover:text-primary-500 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email || !password || success}
                className="sketch-button-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : success ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    جاري التحويل...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    تسجيل الدخول
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-sketch-pencil dark:text-gray-500 mt-6">
            عربي مع إنجليزي - بوابة المدربين
          </p>
        </motion.div>
      </div>
    </div>
  );
}
