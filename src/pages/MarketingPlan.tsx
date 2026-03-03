import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Lock, Eye, EyeOff, Megaphone, Moon, Share2, Flame, Trophy,
  Zap, TrendingUp, MessageCircle, Mic, DollarSign, Target,
  Lightbulb, CheckCircle2, Youtube, Instagram, Facebook, Phone,
  Hash, Clapperboard, PartyPopper, Loader2, ArrowLeft,
  FileText, Palette, ClipboardCheck, Clock, User,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { setPageSEO, cleanupSEO, getBaseUrl } from "../utils/seo";
import Logo from "../components/ui/Logo";

interface Campaign { id: string; month: string; monthOrder: number; event: string; campaign: string; discount: string; coupon: string; }
interface Platform { id: string; platform: string; icon: string; color: string; frequency: string; content: string[]; bestTime: string; goal: string; }
interface IslamicEvent { id: string; event: string; date: string; color: string; ideas: string[]; offer: string; }
interface ViralIdea { id: string; title: string; description: string; icon: string; engagement: string; }
interface Budget { id: string; channel: string; budget: string; percent: string; }
interface Kpi { id: string; metric: string; target: string; current: string; }
interface Tip { id: string; tip: string; detail: string; }
interface ContentTask { id: string; title: string; contentType: string; platform: string; body: string | null; assignee: string; status: string; priority: string; month: string | null; dueDate: string | null; deliveredAt: string | null; notes: string | null; }
interface DesignTask { id: string; title: string; designType: string; platform: string; dimensions: string | null; description: string | null; assignee: string; status: string; priority: string; month: string | null; dueDate: string | null; deliveredAt: string | null; fileUrl: string | null; notes: string | null; }

const iconMap: Record<string, React.ReactNode> = {
  Youtube: <Youtube className="w-5 h-5" />,
  Instagram: <Instagram className="w-5 h-5" />,
  Clapperboard: <Clapperboard className="w-5 h-5" />,
  Facebook: <Facebook className="w-5 h-5" />,
  Phone: <Phone className="w-5 h-5" />,
  Hash: <Hash className="w-5 h-5" />,
  Trophy: <Trophy className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  TrendingUp: <TrendingUp className="w-5 h-5" />,
  MessageCircle: <MessageCircle className="w-5 h-5" />,
  Mic: <Mic className="w-5 h-5" />,
  PartyPopper: <PartyPopper className="w-5 h-5" />,
};

export default function MarketingPlan() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const c = (light: string, dark: string) => isDark ? dark : light;

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'الخطة التسويقية | عربي مع إنجليزي',
      description: 'الخطة التسويقية لمنصة عربي مع إنجليزي لتعليم اللغة الإنجليزية',
      canonical: `${baseUrl}/marketing-plan`,
      keywords: ['الخطة التسويقية', 'عربي مع إنجليزي', 'تسويق تعليمي'],
    });
    return () => cleanupSEO();
  }, []);

  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem("mp_auth") === "true");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [islamicEvents, setIslamicEvents] = useState<IslamicEvent[]>([]);
  const [viralIdeas, setViralIdeas] = useState<ViralIdea[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [kpis, setKpis] = useState<Kpi[]>([]);
  const [tips, setTips] = useState<Tip[]>([]);
  const [contentTasks, setContentTasks] = useState<ContentTask[]>([]);
  const [designTasks, setDesignTasks] = useState<DesignTask[]>([]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "321") {
      setIsAuthenticated(true);
      sessionStorage.setItem("mp_auth", "true");
      setError("");
    } else {
      setError("كلمة المرور غير صحيحة");
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [c, p, ie, vi, b, k, t, ct, dt] = await Promise.all([
        fetch("/api/marketing/campaigns").then(r => r.json()),
        fetch("/api/marketing/platforms").then(r => r.json()),
        fetch("/api/marketing/islamic-events").then(r => r.json()),
        fetch("/api/marketing/viral-ideas").then(r => r.json()),
        fetch("/api/marketing/budgets").then(r => r.json()),
        fetch("/api/marketing/kpis").then(r => r.json()),
        fetch("/api/marketing/tips").then(r => r.json()),
        fetch("/api/marketing/content").then(r => r.json()),
        fetch("/api/marketing/designs").then(r => r.json()),
      ]);
      setCampaigns(c); setPlatforms(p); setIslamicEvents(ie);
      setViralIdeas(vi); setBudgets(b); setKpis(k); setTips(t);
      setContentTasks(ct); setDesignTasks(dt);
    } catch (err) {
      console.error("Error fetching marketing data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${c("bg-gradient-to-br from-green-50 via-white to-blue-50", "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900")}`}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`w-full max-w-md p-8 rounded-2xl shadow-xl border ${c("bg-white/80 backdrop-blur-sm border-gray-200", "bg-gray-800/80 backdrop-blur-sm border-gray-700")}`}>
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4"><Logo size="lg" /></div>
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3 ${c("bg-green-100 text-green-700", "bg-green-900/30 text-green-400")}`}>
              <Lock className="w-3.5 h-3.5" />
              <span>محتوى داخلي محمي</span>
            </div>
            <h1 className={`text-2xl font-bold mb-2 ${c("text-gray-900", "text-white")}`}>الخطة التسويقية 2026</h1>
            <p className={`text-sm ${c("text-gray-500", "text-gray-400")}`}>أدخل كلمة المرور للوصول للخطة التسويقية الشاملة</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="كلمة المرور" className={`w-full px-4 py-3 pr-12 rounded-xl border text-right transition-all ${c("bg-white border-gray-300 focus:border-green-500 focus:ring-green-500/20", "bg-gray-700 border-gray-600 text-white focus:border-green-500 focus:ring-green-500/20")} focus:ring-4 outline-none`} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className={`absolute left-3 top-1/2 -translate-y-1/2 ${c("text-gray-400", "text-gray-500")}`}>
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm text-center">{error}</motion.p>}
            <button type="submit" className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg">
              <span className="flex items-center justify-center gap-2"><Lock className="w-4 h-4" /><span>دخول</span></span>
            </button>
          </form>
          <div className="mt-6 text-center">
            <Link to="/" className={`text-sm ${c("text-gray-400 hover:text-gray-600", "text-gray-500 hover:text-gray-300")} transition-colors`}>
              <span className="flex items-center justify-center gap-1"><ArrowLeft className="w-4 h-4" /><span>العودة للصفحة الرئيسية</span></span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${c("bg-gray-50", "bg-gray-900")}`}>
        <div className="text-center">
          <Loader2 className={`w-8 h-8 animate-spin mx-auto mb-4 ${c("text-green-600", "text-green-400")}`} />
          <p className={c("text-gray-600", "text-gray-400")}>جاري تحميل الخطة التسويقية...</p>
        </div>
      </div>
    );
  }

  const platformColorMap: Record<string, { border: string; bg: string; text: string; iconBg: string }> = {
    red: { border: c("border-red-100", "border-red-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-red-600", "text-red-400"), iconBg: c("bg-red-100", "bg-red-900/30") },
    pink: { border: c("border-pink-100", "border-pink-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-pink-600", "text-pink-400"), iconBg: c("bg-pink-100", "bg-pink-900/30") },
    gray: { border: c("border-gray-200", "border-gray-700"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-gray-700", "text-gray-300"), iconBg: c("bg-gray-100", "bg-gray-800") },
    blue: { border: c("border-blue-100", "border-blue-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-blue-600", "text-blue-400"), iconBg: c("bg-blue-100", "bg-blue-900/30") },
    green: { border: c("border-green-100", "border-green-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-green-600", "text-green-400"), iconBg: c("bg-green-100", "bg-green-900/30") },
    sky: { border: c("border-sky-100", "border-sky-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-sky-600", "text-sky-400"), iconBg: c("bg-sky-100", "bg-sky-900/30") },
  };

  const eventColorMap: Record<string, { border: string; bg: string; text: string; headerBg: string }> = {
    purple: { border: c("border-purple-100", "border-purple-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-purple-600", "text-purple-400"), headerBg: c("bg-purple-50", "bg-purple-900/20") },
    green: { border: c("border-green-100", "border-green-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-green-600", "text-green-400"), headerBg: c("bg-green-50", "bg-green-900/20") },
    teal: { border: c("border-teal-100", "border-teal-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-teal-600", "text-teal-400"), headerBg: c("bg-teal-50", "bg-teal-900/20") },
    emerald: { border: c("border-emerald-100", "border-emerald-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-emerald-600", "text-emerald-400"), headerBg: c("bg-emerald-50", "bg-emerald-900/20") },
  };

  return (
    <div className={`min-h-screen ${c("bg-gray-50", "bg-gray-900")}`}>
      <header className={`sticky top-0 z-50 border-b backdrop-blur-md ${c("bg-white/90 border-gray-200", "bg-gray-900/90 border-gray-800")}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <div>
              <h1 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>الخطة التسويقية 2026</h1>
              <p className={`text-xs ${c("text-gray-500", "text-gray-400")}`}>Marketing Plan</p>
            </div>
          </div>
          <Link to="/" className={`text-sm flex items-center gap-1 ${c("text-gray-500 hover:text-gray-700", "text-gray-400 hover:text-gray-200")} transition-colors`}>
            <ArrowLeft className="w-4 h-4" /><span>الرئيسية</span>
          </Link>
        </div>
      </header>

      <section className={`py-12 ${c("bg-gradient-to-b from-green-50 to-gray-50", "bg-gradient-to-b from-green-900/20 to-gray-900")}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-4 ${c("bg-green-100 text-green-700", "bg-green-900/30 text-green-400")}`}>
              <Megaphone className="w-4 h-4" /><span>Marketing Plan 2026</span>
            </div>
            <h2 className={`text-3xl sm:text-4xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>الخطة التسويقية الشاملة 2026</h2>
            <p className={`max-w-3xl mx-auto leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>
              تقويم تسويقي كامل مربوط بالمناسبات الإسلامية والمواسم العالمية مع استراتيجية سوشال ميديا لكل منصة
            </p>
          </motion.div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {campaigns.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden ${c("border-gray-200", "border-gray-700")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-green-100", "bg-green-900/30")}`}>
              <Moon className={`w-5 h-5 ${c("text-green-700", "text-green-400")}`} />
              <h3 className={`font-bold ${c("text-green-800", "text-white")}`}>التقويم التسويقي 2026 - المناسبات والمواسم</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className={c("bg-green-50", "bg-green-900/20")}>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>الشهر</th>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>المناسبة</th>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>الحملة التسويقية</th>
                    <th className={`p-2.5 text-center font-bold ${c("text-green-800", "text-green-300")}`}>الخصم</th>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>الكوبون</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((row, i) => (
                    <tr key={row.id} className={`border-t ${c("border-gray-100", "border-gray-800")} ${i % 2 === 0 ? c("bg-white", "bg-gray-900/50") : c("bg-gray-50", "bg-gray-800/30")}`}>
                      <td className={`p-2.5 font-bold ${c("text-gray-900", "text-white")}`}>{row.month}</td>
                      <td className={`p-2.5 ${c("text-gray-700", "text-gray-300")}`}>{row.event}</td>
                      <td className={`p-2.5 ${c("text-gray-600", "text-gray-400")}`}>{row.campaign}</td>
                      <td className={`p-2.5 text-center font-bold ${c("text-green-600", "text-green-400")}`}>{row.discount}</td>
                      <td className={`p-2.5 font-mono font-bold ${c("text-primary-600", "text-primary-400")}`}>{row.coupon}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {platforms.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden ${c("border-indigo-200 bg-indigo-50/30", "border-indigo-800/30 bg-indigo-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-indigo-100", "bg-indigo-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-indigo-500", "bg-indigo-600")} text-white`}>
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-indigo-800", "text-indigo-300")}`}>استراتيجية السوشال ميديا</h3>
                <p className={`text-xs ${c("text-indigo-600", "text-indigo-400")}`}>خطة محتوى لكل منصة مع أنواع المحتوى والتوقيت</p>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {platforms.map((platform, i) => {
                  const colors = platformColorMap[platform.color] || platformColorMap.blue;
                  return (
                    <motion.div key={platform.id} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                      className={`p-4 rounded-xl border ${colors.border} ${colors.bg}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.iconBg}`}>
                          <span className={colors.text}>{iconMap[platform.icon] || <Share2 className="w-5 h-5" />}</span>
                        </div>
                        <div>
                          <p className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{platform.platform}</p>
                          <p className={`text-[10px] ${colors.text}`}>{platform.frequency}</p>
                        </div>
                      </div>
                      <ul className="space-y-1.5 mb-3">
                        {platform.content.map((item, j) => (
                          <li key={j} className="flex items-start gap-1.5">
                            <CheckCircle2 className={`w-3 h-3 shrink-0 mt-0.5 ${colors.text}`} />
                            <span className={`text-[10px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <div className={`pt-2 border-t ${c("border-gray-100", "border-gray-700")} flex justify-between items-center`}>
                        <span className={`text-[10px] ${c("text-gray-400", "text-gray-500")}`}>أفضل وقت: {platform.bestTime}</span>
                        <span className={`text-[10px] font-bold ${colors.text}`}>{platform.goal}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {islamicEvents.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden ${c("border-amber-200 bg-amber-50/30", "border-amber-800/30 bg-amber-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-amber-100", "bg-amber-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-amber-500", "bg-amber-600")} text-white`}>
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-amber-800", "text-amber-300")}`}>حملات المناسبات الإسلامية</h3>
                <p className={`text-xs ${c("text-amber-600", "text-amber-400")}`}>أفكار محتوى وعروض مخصصة لكل مناسبة</p>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {islamicEvents.map((item, i) => {
                  const colors = eventColorMap[item.color] || eventColorMap.green;
                  return (
                    <motion.div key={item.id} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                      className={`rounded-xl border overflow-hidden ${colors.border}`}>
                      <div className={`p-3 ${colors.headerBg}`}>
                        <h4 className={`font-bold text-sm ${c("text-gray-900", "text-white")}`}>{item.event}</h4>
                        <p className={`text-[10px] ${colors.text}`}>{item.date}</p>
                      </div>
                      <div className={`p-3 ${colors.bg}`}>
                        <p className={`text-[10px] font-bold mb-2 ${c("text-gray-500", "text-gray-400")}`}>أفكار المحتوى:</p>
                        <ul className="space-y-1.5 mb-3">
                          {item.ideas.map((idea, j) => (
                            <li key={j} className="flex items-start gap-1.5">
                              <CheckCircle2 className={`w-3 h-3 shrink-0 mt-0.5 ${colors.text}`} />
                              <span className={`text-[10px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{idea}</span>
                            </li>
                          ))}
                        </ul>
                        <div className={`p-2 rounded-lg ${colors.headerBg}`}>
                          <p className={`text-[10px] font-bold ${colors.text}`}>{item.offer}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {viralIdeas.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden ${c("border-rose-200 bg-rose-50/30", "border-rose-800/30 bg-rose-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-rose-100", "bg-rose-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-rose-500", "bg-rose-600")} text-white`}>
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-rose-800", "text-rose-300")}`}>أفكار محتوى فيروسي</h3>
                <p className={`text-xs ${c("text-rose-600", "text-rose-400")}`}>المحتوى الأكثر انتشاراً وتفاعلاً</p>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {viralIdeas.map((item, i) => (
                  <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                    className={`p-4 rounded-xl border ${c("border-rose-100 bg-white", "border-rose-800/20 bg-gray-800/50")}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={c("text-rose-600", "text-rose-400")}>{iconMap[item.icon] || <Zap className="w-5 h-5" />}</span>
                      <h4 className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{item.title}</h4>
                    </div>
                    <p className={`text-[10px] leading-relaxed mb-2 ${c("text-gray-600", "text-gray-400")}`}>{item.description}</p>
                    <span className={`text-[10px] font-bold ${c("text-rose-600", "text-rose-400")}`}>{item.engagement}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {budgets.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`p-5 rounded-2xl border ${c("border-blue-200 bg-blue-50/30", "border-blue-800/30 bg-blue-900/10")}`}>
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className={`w-5 h-5 ${c("text-blue-600", "text-blue-400")}`} />
                <h3 className={`font-bold ${c("text-blue-800", "text-blue-300")}`}>ميزانية التسويق الشهرية</h3>
              </div>
              <div className="space-y-3">
                {budgets.map((item) => (
                  <div key={item.id} className={`flex items-center justify-between p-2.5 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                    <span className={`text-[11px] ${c("text-gray-700", "text-gray-300")}`}>{item.channel}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-bold ${c("text-blue-600", "text-blue-400")}`}>{item.budget}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${c("bg-blue-100 text-blue-600", "bg-blue-900/30 text-blue-400")}`}>{item.percent}</span>
                    </div>
                  </div>
                ))}
                <div className={`p-3 rounded-lg text-center ${c("bg-blue-100 border border-blue-200", "bg-blue-900/30 border border-blue-700")}`}>
                  <p className={`text-xs font-bold ${c("text-blue-800", "text-blue-300")}`}>المجموع: $380-750/شهر</p>
                </div>
              </div>
            </motion.div>
          )}

          {kpis.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`p-5 rounded-2xl border ${c("border-violet-200 bg-violet-50/30", "border-violet-800/30 bg-violet-900/10")}`}>
              <div className="flex items-center gap-2 mb-4">
                <Target className={`w-5 h-5 ${c("text-violet-600", "text-violet-400")}`} />
                <h3 className={`font-bold ${c("text-violet-800", "text-violet-300")}`}>مؤشرات الأداء (KPIs)</h3>
              </div>
              <div className="space-y-3">
                {kpis.map((item) => (
                  <div key={item.id} className={`p-2.5 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                    <p className={`text-[11px] ${c("text-gray-600", "text-gray-400")}`}>{item.metric}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className={`text-xs font-bold ${c("text-violet-600", "text-violet-400")}`}>الهدف: {item.target}</span>
                      <span className={`text-[10px] ${c("text-gray-400", "text-gray-500")}`}>الحالي: {item.current}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {tips.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`p-5 rounded-2xl border ${c("border-primary-200 bg-primary-50/30", "border-primary-800/30 bg-primary-900/10")}`}>
            <div className="flex items-start gap-3">
              <Lightbulb className={`w-6 h-6 shrink-0 mt-0.5 ${c("text-primary-600", "text-primary-400")}`} />
              <div>
                <h3 className={`font-bold mb-3 ${c("text-primary-800", "text-primary-300")}`}>نصائح ذهبية للتسويق</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tips.map((item) => (
                    <div key={item.id} className={`p-3 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                      <p className={`text-xs font-bold mb-1 ${c("text-primary-700", "text-primary-300")}`}>{item.tip}</p>
                      <p className={`text-[11px] leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {contentTasks.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden ${c("border-cyan-200 bg-cyan-50/30", "border-cyan-800/30 bg-cyan-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-cyan-100", "bg-cyan-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-cyan-500", "bg-cyan-600")} text-white`}>
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-cyan-800", "text-cyan-300")}`}>إدارة المحتوى</h3>
                <p className={`text-xs ${c("text-cyan-600", "text-cyan-400")}`}>مهام كاتب المحتوى وحالة كل مهمة</p>
              </div>
              <div className="mr-auto flex gap-2">
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${c("bg-green-100 text-green-700", "bg-green-900/30 text-green-400")}`}>
                  {contentTasks.filter(t => t.status === 'published' || t.status === 'approved').length} مكتمل
                </span>
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${c("bg-amber-100 text-amber-700", "bg-amber-900/30 text-amber-400")}`}>
                  {contentTasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length} قيد العمل
                </span>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {contentTasks.map((task, i) => (
                  <motion.div key={task.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}
                    className={`p-3 rounded-xl border ${c("border-gray-100 bg-white", "border-gray-700 bg-gray-800/50")}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className={`text-xs font-bold leading-tight ${c("text-gray-900", "text-white")}`}>{task.title}</h4>
                      <span className={`shrink-0 text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                        task.status === 'published' || task.status === 'approved' ? c("bg-emerald-100 text-emerald-700", "bg-emerald-900/30 text-emerald-400") :
                        task.status === 'review' ? c("bg-purple-100 text-purple-700", "bg-purple-900/30 text-purple-400") :
                        task.status === 'in_progress' ? c("bg-blue-100 text-blue-700", "bg-blue-900/30 text-blue-400") :
                        task.status === 'revision' ? c("bg-orange-100 text-orange-700", "bg-orange-900/30 text-orange-400") :
                        c("bg-amber-100 text-amber-700", "bg-amber-900/30 text-amber-400")
                      }`}>{
                        task.status === 'pending' ? 'معلّق' : task.status === 'in_progress' ? 'قيد العمل' :
                        task.status === 'review' ? 'مراجعة' : task.status === 'revision' ? 'تعديلات' :
                        task.status === 'approved' ? 'مُعتمد' : 'منشور'
                      }</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] ${c("text-gray-400", "text-gray-500")}`}>النوع:</span>
                        <span className={`text-[9px] font-bold ${c("text-cyan-600", "text-cyan-400")}`}>{
                          task.contentType === 'post' ? 'بوست' : task.contentType === 'story' ? 'ستوري' :
                          task.contentType === 'reel' ? 'ريلز' : task.contentType === 'article' ? 'مقال' :
                          task.contentType === 'script' ? 'سكربت' : 'كابشن'
                        }</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] ${c("text-gray-400", "text-gray-500")}`}>المنصة:</span>
                        <span className={`text-[9px] ${c("text-gray-600", "text-gray-400")}`}>{task.platform}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <User className={`w-2.5 h-2.5 ${c("text-gray-400", "text-gray-500")}`} />
                          <span className={`text-[9px] ${c("text-gray-500", "text-gray-400")}`}>{task.assignee}</span>
                        </div>
                        {task.dueDate && (
                          <div className="flex items-center gap-1">
                            <Clock className={`w-2.5 h-2.5 ${c("text-gray-400", "text-gray-500")}`} />
                            <span className={`text-[9px] ${c("text-gray-400", "text-gray-500")}`}>{task.dueDate}</span>
                          </div>
                        )}
                      </div>
                      {task.priority && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                          task.priority === 'urgent' ? c("bg-red-100 text-red-700", "bg-red-900/30 text-red-400") :
                          task.priority === 'high' ? c("bg-orange-100 text-orange-700", "bg-orange-900/30 text-orange-400") :
                          task.priority === 'medium' ? c("bg-blue-100 text-blue-700", "bg-blue-900/30 text-blue-400") :
                          c("bg-gray-100 text-gray-600", "bg-gray-800 text-gray-400")
                        }`}>{
                          task.priority === 'urgent' ? 'عاجل' : task.priority === 'high' ? 'عالي' :
                          task.priority === 'medium' ? 'متوسط' : 'منخفض'
                        }</span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {designTasks.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden ${c("border-pink-200 bg-pink-50/30", "border-pink-800/30 bg-pink-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-pink-100", "bg-pink-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-pink-500", "bg-pink-600")} text-white`}>
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-pink-800", "text-pink-300")}`}>إدارة التصميمات</h3>
                <p className={`text-xs ${c("text-pink-600", "text-pink-400")}`}>مهام المصمم وحالة التسليم</p>
              </div>
              <div className="mr-auto flex gap-2">
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${c("bg-green-100 text-green-700", "bg-green-900/30 text-green-400")}`}>
                  {designTasks.filter(t => t.status === 'delivered' || t.status === 'approved').length} مُسلّم
                </span>
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${c("bg-amber-100 text-amber-700", "bg-amber-900/30 text-amber-400")}`}>
                  {designTasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length} قيد العمل
                </span>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {designTasks.map((task, i) => (
                  <motion.div key={task.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}
                    className={`p-3 rounded-xl border ${c("border-gray-100 bg-white", "border-gray-700 bg-gray-800/50")}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className={`text-xs font-bold leading-tight ${c("text-gray-900", "text-white")}`}>{task.title}</h4>
                      <span className={`shrink-0 text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                        task.status === 'delivered' || task.status === 'approved' ? c("bg-emerald-100 text-emerald-700", "bg-emerald-900/30 text-emerald-400") :
                        task.status === 'review' ? c("bg-purple-100 text-purple-700", "bg-purple-900/30 text-purple-400") :
                        task.status === 'in_progress' ? c("bg-blue-100 text-blue-700", "bg-blue-900/30 text-blue-400") :
                        task.status === 'revision' ? c("bg-orange-100 text-orange-700", "bg-orange-900/30 text-orange-400") :
                        c("bg-amber-100 text-amber-700", "bg-amber-900/30 text-amber-400")
                      }`}>{
                        task.status === 'pending' ? 'معلّق' : task.status === 'in_progress' ? 'قيد العمل' :
                        task.status === 'review' ? 'مراجعة' : task.status === 'revision' ? 'تعديلات' :
                        task.status === 'approved' ? 'مُعتمد' : 'مُسلّم'
                      }</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] ${c("text-gray-400", "text-gray-500")}`}>النوع:</span>
                        <span className={`text-[9px] font-bold ${c("text-pink-600", "text-pink-400")}`}>{
                          task.designType === 'post_design' ? 'تصميم بوست' : task.designType === 'story_design' ? 'تصميم ستوري' :
                          task.designType === 'banner' ? 'بانر' : task.designType === 'thumbnail' ? 'صورة مصغرة' :
                          task.designType === 'logo' ? 'شعار' : task.designType === 'ad' ? 'إعلان' :
                          task.designType === 'infographic' ? 'انفوجرافيك' : 'كاروسيل'
                        }</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] ${c("text-gray-400", "text-gray-500")}`}>المنصة:</span>
                        <span className={`text-[9px] ${c("text-gray-600", "text-gray-400")}`}>{task.platform}</span>
                      </div>
                      {task.dimensions && (
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] ${c("text-gray-400", "text-gray-500")}`}>الأبعاد:</span>
                          <span className={`text-[9px] font-mono ${c("text-gray-500", "text-gray-400")}`}>{task.dimensions}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <User className={`w-2.5 h-2.5 ${c("text-gray-400", "text-gray-500")}`} />
                          <span className={`text-[9px] ${c("text-gray-500", "text-gray-400")}`}>{task.assignee}</span>
                        </div>
                        {task.dueDate && (
                          <div className="flex items-center gap-1">
                            <Clock className={`w-2.5 h-2.5 ${c("text-gray-400", "text-gray-500")}`} />
                            <span className={`text-[9px] ${c("text-gray-400", "text-gray-500")}`}>{task.dueDate}</span>
                          </div>
                        )}
                      </div>
                      {task.priority && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                          task.priority === 'urgent' ? c("bg-red-100 text-red-700", "bg-red-900/30 text-red-400") :
                          task.priority === 'high' ? c("bg-orange-100 text-orange-700", "bg-orange-900/30 text-orange-400") :
                          task.priority === 'medium' ? c("bg-blue-100 text-blue-700", "bg-blue-900/30 text-blue-400") :
                          c("bg-gray-100 text-gray-600", "bg-gray-800 text-gray-400")
                        }`}>{
                          task.priority === 'urgent' ? 'عاجل' : task.priority === 'high' ? 'عالي' :
                          task.priority === 'medium' ? 'متوسط' : 'منخفض'
                        }</span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {(contentTasks.length > 0 || designTasks.length > 0) && (
          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden ${c("border-emerald-200 bg-emerald-50/30", "border-emerald-800/30 bg-emerald-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-emerald-100", "bg-emerald-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-emerald-500", "bg-emerald-600")} text-white`}>
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-emerald-800", "text-emerald-300")}`}>ملخص التسليمات</h3>
                <p className={`text-xs ${c("text-emerald-600", "text-emerald-400")}`}>نظرة شاملة على حالة جميع المهام</p>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
                <div className={`p-3 rounded-xl text-center ${c("bg-white border border-gray-100", "bg-gray-800 border border-gray-700")}`}>
                  <p className={`text-lg font-bold ${c("text-cyan-600", "text-cyan-400")}`}>{contentTasks.length}</p>
                  <p className={`text-[10px] ${c("text-gray-500", "text-gray-400")}`}>مهام المحتوى</p>
                </div>
                <div className={`p-3 rounded-xl text-center ${c("bg-white border border-gray-100", "bg-gray-800 border border-gray-700")}`}>
                  <p className={`text-lg font-bold ${c("text-pink-600", "text-pink-400")}`}>{designTasks.length}</p>
                  <p className={`text-[10px] ${c("text-gray-500", "text-gray-400")}`}>مهام التصميم</p>
                </div>
                <div className={`p-3 rounded-xl text-center ${c("bg-white border border-gray-100", "bg-gray-800 border border-gray-700")}`}>
                  <p className={`text-lg font-bold ${c("text-emerald-600", "text-emerald-400")}`}>
                    {contentTasks.filter(t => t.status === 'published' || t.status === 'approved').length + designTasks.filter(t => t.status === 'delivered' || t.status === 'approved').length}
                  </p>
                  <p className={`text-[10px] ${c("text-gray-500", "text-gray-400")}`}>مكتمل</p>
                </div>
                <div className={`p-3 rounded-xl text-center ${c("bg-white border border-gray-100", "bg-gray-800 border border-gray-700")}`}>
                  <p className={`text-lg font-bold ${c("text-blue-600", "text-blue-400")}`}>
                    {contentTasks.filter(t => t.status === 'in_progress').length + designTasks.filter(t => t.status === 'in_progress').length}
                  </p>
                  <p className={`text-[10px] ${c("text-gray-500", "text-gray-400")}`}>قيد العمل</p>
                </div>
                <div className={`p-3 rounded-xl text-center ${c("bg-white border border-gray-100", "bg-gray-800 border border-gray-700")}`}>
                  <p className={`text-lg font-bold ${c("text-purple-600", "text-purple-400")}`}>
                    {contentTasks.filter(t => t.status === 'review').length + designTasks.filter(t => t.status === 'review').length}
                  </p>
                  <p className={`text-[10px] ${c("text-gray-500", "text-gray-400")}`}>مراجعة</p>
                </div>
                <div className={`p-3 rounded-xl text-center ${c("bg-white border border-gray-100", "bg-gray-800 border border-gray-700")}`}>
                  <p className={`text-lg font-bold ${c("text-amber-600", "text-amber-400")}`}>
                    {contentTasks.filter(t => t.status === 'pending').length + designTasks.filter(t => t.status === 'pending').length}
                  </p>
                  <p className={`text-[10px] ${c("text-gray-500", "text-gray-400")}`}>معلّق</p>
                </div>
              </div>

              <div className={`p-3 rounded-xl ${c("bg-gray-50", "bg-gray-800/50")}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold ${c("text-gray-700", "text-gray-300")}`}>نسبة الإنجاز الكلية</span>
                  <span className={`text-xs font-bold ${c("text-emerald-600", "text-emerald-400")}`}>
                    {contentTasks.length + designTasks.length > 0
                      ? Math.round(((contentTasks.filter(t => t.status === 'published' || t.status === 'approved').length + designTasks.filter(t => t.status === 'delivered' || t.status === 'approved').length) / (contentTasks.length + designTasks.length)) * 100)
                      : 0}%
                  </span>
                </div>
                <div className={`w-full h-2.5 rounded-full ${c("bg-gray-200", "bg-gray-700")}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all" style={{
                    width: `${contentTasks.length + designTasks.length > 0
                      ? Math.round(((contentTasks.filter(t => t.status === 'published' || t.status === 'approved').length + designTasks.filter(t => t.status === 'delivered' || t.status === 'approved').length) / (contentTasks.length + designTasks.length)) * 100)
                      : 0}%`
                  }} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <footer className={`py-6 border-t ${c("bg-white border-gray-200", "bg-gray-900 border-gray-800")}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <p className={`text-sm ${c("text-gray-400", "text-gray-500")}`}>
            © 2026 عربي مع إنجليزي — الخطة التسويقية الشاملة (مستند داخلي)
          </p>
        </div>
      </footer>
    </div>
  );
}