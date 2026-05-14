import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, DollarSign, Tag, Clock, TrendingUp, TrendingDown, Calendar, CheckCircle, AlertTriangle, Eye, FileText, Target, BookOpen, RefreshCw, Plus, Megaphone, Mail, Sparkles, Lightbulb, Trophy, MessageCircle, Headphones, Zap, Globe, Award, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../AdminContext';
import { getStatusBadge, colorClasses } from '../utils';

interface Kpis {
  registrations: {
    today: number; yesterday: number; dayChangePct: number;
    week: number; prevWeek: number; weekChangePct: number;
    total: number; approvalRatePct: number; paymentConversionPct: number;
    topCoursesThisMonth: { courseType: string | null; c: number }[];
  };
  revenue: {
    thisMonth: number; prevMonth: number; monthChangePct: number;
    totalCompleted: number; aov: number;
    pendingValue: number; pendingCount: number;
    refundedValue: number; refundedCount: number;
    totalDiscountGiven: number;
  };
  content: {
    totalArticles: number; publishedArticles: number; totalViews: number;
    topArticles: { id: string; titleAr: string; slug: string; views: number }[];
  };
  marketing: { activeCoupons: number; inactiveCoupons: number; unusedActiveCoupons: number };
  suggestions: {
    draftArticles: number;
    zeroViewArticles: number;
    staleArticles: number;
    pendingRegistrations: number;
    articlesByCategory: { categoryId: string | null; c: number }[];
  };
}

interface ActivityIdea {
  title: string;
  description: string;
  icon: typeof Lightbulb;
  color: 'primary' | 'success' | 'gold' | 'accent';
  link?: string;
  linkLabel?: string;
}

const ACTIVITY_IDEAS: ActivityIdea[] = [
  { title: 'تحدي الكلمة اليومية', description: 'انشر كلمة إنجليزية جديدة كل يوم مع مثال وتمارين قصيرة في صفحة المغامرة.', icon: Zap, color: 'gold', link: '/admin/adventure', linkLabel: 'إدارة المغامرة' },
  { title: 'أسبوع موضوعي', description: 'خصص أسبوعًا كاملًا لموضوع واحد (السفر، الأعمال، المطاعم) مع مقالات ودروس متسلسلة.', icon: Calendar, color: 'primary', link: '/admin/articles', linkLabel: 'إنشاء سلسلة' },
  { title: 'تحدي المحادثة الأسبوعي', description: 'أطلق سؤالًا أسبوعيًا للطلاب يجيبون عليه باللغة الإنجليزية في مجموعة واتساب.', icon: MessageCircle, color: 'success', link: '/admin/messaging', linkLabel: 'إرسال رسالة' },
  { title: 'مسابقة شهرية بجوائز', description: 'سابقة شهرية مع كوبون خصم أو ساعة مجانية للفائزين، تشجع التفاعل والتسجيلات.', icon: Trophy, color: 'gold', link: '/admin/coupons', linkLabel: 'إنشاء كوبون جائزة' },
  { title: 'بودكاست أسبوعي قصير', description: 'مقطع صوتي 5 دقائق يشرح تعبيرًا شائعًا أو فرقًا بين كلمات متشابهة.', icon: Headphones, color: 'accent' },
  { title: 'قصة طالب مميز', description: 'سلّط الضوء كل أسبوع على قصة نجاح طالب لتحفيز البقية وزيادة المصداقية.', icon: Award, color: 'success', link: '/admin/feedback', linkLabel: 'مراجعة التقييمات' },
  { title: 'دليل ثقافي للمدن', description: 'سلسلة مقالات قصيرة تربط تعلم اللغة بثقافة مدن مثل لندن ودبي ونيويورك.', icon: Globe, color: 'primary', link: '/admin/articles', linkLabel: 'إضافة مقال' },
  { title: 'اختبار تحديد المستوى المجاني', description: 'حملة مدفوعة لاختبار مستوى مجاني، تجمع leads وتحوّلهم لطلاب لاحقًا.', icon: GraduationCap, color: 'accent', link: '/admin/marketing', linkLabel: 'فتح الخطة التسويقية' },
  { title: 'مكتبة كتب تفاعلية موسمية', description: 'أصدر كتابًا تفاعليًا كل موسم (صيف، رمضان، عودة المدارس) كهدية لقائمة البريد.', icon: BookOpen, color: 'gold', link: '/admin/ebooks', linkLabel: 'إدارة الكتب' },
  { title: 'حملة بريدية بسلسلة دروس', description: 'سلسلة 7 رسائل خلال أسبوع تُعلّم مهارة محددة مع دعوة للتسجيل في النهاية.', icon: Mail, color: 'success', link: '/admin/emails', linkLabel: 'إنشاء قالب' },
];

const QUICK_ACTIONS = [
  { label: 'مقال جديد', icon: FileText, link: '/admin/articles', color: 'primary' as const },
  { label: 'دورة جديدة', icon: BookOpen, link: '/admin/courses', color: 'success' as const },
  { label: 'كوبون خصم', icon: Tag, link: '/admin/coupons', color: 'gold' as const },
  { label: 'حملة بريدية', icon: Mail, link: '/admin/emails', color: 'accent' as const },
  { label: 'كتاب تفاعلي', icon: BookOpen, link: '/admin/ebooks', color: 'primary' as const },
  { label: 'مقتطف تفاعلي', icon: Sparkles, link: '/admin/previews', color: 'gold' as const },
  { label: 'حملة تسويقية', icon: Megaphone, link: '/admin/marketing', color: 'accent' as const },
  { label: 'مغامرة جديدة', icon: Zap, link: '/admin/adventure', color: 'success' as const },
];

const courseTypeLabels: Record<string, string> = {
  conversation: 'محادثة', foundation: 'تأسيس', ielts: 'IELTS', kids: 'أطفال', embassy: 'سفارة',
  business: 'أعمال', toefl: 'TOEFL', general: 'عام',
};

const Overview: React.FC = () => {
  const { registrations, payments, coupons, activityLogs } = useAdmin();
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [kpiLoading, setKpiLoading] = useState(true);

  const loadKpis = async () => {
    setKpiLoading(true);
    try {
      const r = await fetch('/api/admin/kpis', { credentials: 'include' });
      if (r.ok) setKpis(await r.json());
    } catch (e) {
      console.error('Failed to load KPIs', e);
    } finally {
      setKpiLoading(false);
    }
  };

  useEffect(() => { loadKpis(); }, []);

  const stats = [
    { title: 'إجمالي المسجلين', value: registrations.length, change: 0, changeLabel: '', icon: Users, color: 'primary' as const },
    { title: 'الإيرادات الشهرية', value: `$${(kpis?.revenue.thisMonth ?? 0).toLocaleString()}`, change: kpis?.revenue.monthChangePct ?? 0, changeLabel: 'مقارنة بالشهر الماضي', icon: DollarSign, color: 'success' as const },
    { title: 'الكوبونات النشطة', value: kpis?.marketing.activeCoupons ?? coupons.filter(c => c.status === 'active').length, change: 0, changeLabel: '', icon: Tag, color: 'gold' as const },
    { title: 'بانتظار المراجعة', value: registrations.filter(r => r.status === 'pending').length, change: 0, changeLabel: '', icon: Clock, color: 'accent' as const },
  ];

  const kpiCards = kpis ? [
    { title: 'تسجيلات اليوم', value: kpis.registrations.today, sub: `أمس: ${kpis.registrations.yesterday}`, change: kpis.registrations.dayChangePct, icon: Calendar, color: 'primary' as const },
    { title: 'تسجيلات هذا الأسبوع', value: kpis.registrations.week, sub: `الأسبوع الماضي: ${kpis.registrations.prevWeek}`, change: kpis.registrations.weekChangePct, icon: TrendingUp, color: 'success' as const },
    { title: 'متوسط قيمة الطلب', value: `$${kpis.revenue.aov.toLocaleString()}`, sub: `إجمالي مكتمل: $${kpis.revenue.totalCompleted.toLocaleString()}`, change: 0, icon: Target, color: 'gold' as const },
    { title: 'مدفوعات معلقة', value: `$${kpis.revenue.pendingValue.toLocaleString()}`, sub: `${kpis.revenue.pendingCount} عملية`, change: 0, icon: AlertTriangle, color: 'accent' as const },
    { title: 'معدل الموافقة', value: `${kpis.registrations.approvalRatePct}%`, sub: `من إجمالي ${kpis.registrations.total} تسجيل`, change: 0, icon: CheckCircle, color: 'success' as const },
    { title: 'معدل تحويل الدفع', value: `${kpis.registrations.paymentConversionPct}%`, sub: 'تسجيل ← دفع مكتمل', change: 0, icon: Target, color: 'primary' as const },
    { title: 'مقالات منشورة', value: kpis.content.publishedArticles, sub: `إجمالي: ${kpis.content.totalArticles}`, change: 0, icon: BookOpen, color: 'gold' as const },
    { title: 'مشاهدات المقالات', value: kpis.content.totalViews.toLocaleString(), sub: 'مجموع كل المقالات', change: 0, icon: Eye, color: 'accent' as const },
  ] : [];

  const recentRegistrations = [...registrations].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white">نظرة عامة</h2>
        <button
          onClick={loadKpis}
          disabled={kpiLoading}
          className="flex items-center gap-1.5 px-2.5 py-1.5 sketch-border-sm bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 text-xs sm:text-sm text-sketch-ink dark:text-white disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${kpiLoading ? 'animate-spin' : ''}`} />
          <span className="hidden xs:inline">تحديث المؤشرات</span>
          <span className="xs:hidden">تحديث</span>
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`sketch-card p-3 sm:p-4 ${colorClasses[stat.color].bg} ${colorClasses[stat.color].border}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className={`text-xl sm:text-3xl font-bold leading-tight ${colorClasses[stat.color].text} truncate`}>{stat.value}</div>
                <div className="text-[11px] sm:text-sm text-sketch-pencil dark:text-gray-400 mt-1 leading-tight">{stat.title}</div>
              </div>
              <div className={`w-9 h-9 sm:w-11 sm:h-11 sketch-border-sm flex items-center justify-center shrink-0 ${colorClasses[stat.color].bg}`}>
                <stat.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${colorClasses[stat.color].icon}`} />
              </div>
            </div>
            {stat.change !== 0 && (
              <div className={`flex items-center gap-1 mt-2 text-[10px] sm:text-xs ${stat.change > 0 ? 'text-success-600' : 'text-accent-600'}`}>
                {stat.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span className="truncate">{Math.abs(stat.change)}% {stat.changeLabel}</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {kpis && (
        <>
          <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2 mt-2">
            <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white">مؤشرات الأداء الرئيسية (KPIs)</h3>
            <span className="text-[11px] text-sketch-pencil dark:text-gray-400">بيانات حية من قاعدة البيانات</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
            {kpiCards.map((k, i) => (
              <motion.div
                key={k.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`sketch-card p-3 sm:p-4 ${colorClasses[k.color].bg} ${colorClasses[k.color].border}`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0 flex-1">
                    <div className={`text-lg sm:text-2xl font-bold leading-tight ${colorClasses[k.color].text} truncate`}>{k.value}</div>
                    <div className="text-[11px] sm:text-sm text-sketch-pencil dark:text-gray-400 mt-1 leading-tight">{k.title}</div>
                    <div className="text-[10px] sm:text-xs text-sketch-pencil/70 dark:text-gray-500 mt-0.5 truncate">{k.sub}</div>
                  </div>
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 sketch-border-sm flex items-center justify-center ${colorClasses[k.color].bg} shrink-0`}>
                    <k.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${colorClasses[k.color].icon}`} />
                  </div>
                </div>
                {k.change !== 0 && (
                  <div className={`flex items-center gap-1 mt-1.5 text-[10px] sm:text-xs ${k.change > 0 ? 'text-success-600' : 'text-accent-600'}`}>
                    {k.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    <span className="truncate">{Math.abs(k.change)}% مقارنة بالفترة السابقة</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="sketch-card p-4">
              <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-primary-500" />
                الدورات الأكثر تسجيلاً (هذا الشهر)
              </h3>
              {kpis.registrations.topCoursesThisMonth.length === 0 ? (
                <p className="text-sm text-sketch-pencil dark:text-gray-400">لا توجد تسجيلات هذا الشهر بعد.</p>
              ) : (
                <div className="space-y-2">
                  {kpis.registrations.topCoursesThisMonth.map((c, i) => {
                    const max = kpis.registrations.topCoursesThisMonth[0].c || 1;
                    const pct = Math.round((c.c / max) * 100);
                    return (
                      <div key={i}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-sketch-ink dark:text-white">{courseTypeLabels[c.courseType || ''] || c.courseType || 'غير محدد'}</span>
                          <span className="text-sketch-pencil dark:text-gray-400">{c.c}</span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-dark-700 sketch-border-sm overflow-hidden">
                          <div className="h-full bg-primary-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="sketch-card p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gold-500" />
                  أكثر المقالات قراءة
                </h3>
                <Link to="/admin/articles" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
              </div>
              {kpis.content.topArticles.length === 0 ? (
                <p className="text-sm text-sketch-pencil dark:text-gray-400">لا توجد مقالات بعد.</p>
              ) : (
                <div className="space-y-2">
                  {kpis.content.topArticles.map(a => (
                    <Link
                      key={a.id}
                      to={`/guide/${a.slug}`}
                      className="flex items-center justify-between p-2 sketch-border-sm bg-gray-50 dark:bg-dark-700 hover:bg-gray-100 dark:hover:bg-dark-600"
                    >
                      <span className="text-sm text-sketch-ink dark:text-white truncate ml-2">{a.titleAr}</span>
                      <span className="flex items-center gap-1 text-xs text-sketch-pencil dark:text-gray-400 shrink-0">
                        <Eye className="w-3 h-3" /> {a.views}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="sketch-card p-4">
              <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-success-500" />
                صحة الإيرادات
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-sketch-pencil dark:text-gray-400">إيرادات الشهر الحالي</span>
                  <span className="font-bold text-success-600">${kpis.revenue.thisMonth.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sketch-pencil dark:text-gray-400">إيرادات الشهر الماضي</span>
                  <span className="font-bold text-sketch-ink dark:text-white">${kpis.revenue.prevMonth.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sketch-pencil dark:text-gray-400">في انتظار الدفع</span>
                  <span className="font-bold text-accent-600">${kpis.revenue.pendingValue.toLocaleString()} ({kpis.revenue.pendingCount})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sketch-pencil dark:text-gray-400">مبالغ مستردة</span>
                  <span className="font-bold text-red-600">${kpis.revenue.refundedValue.toLocaleString()} ({kpis.revenue.refundedCount})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sketch-pencil dark:text-gray-400">إجمالي الخصومات الممنوحة</span>
                  <span className="font-bold text-gold-600">${kpis.revenue.totalDiscountGiven.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col xs:flex-row xs:items-center gap-1 xs:gap-2 mt-2">
            <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white">الأنشطة التعليمية والأفكار</h3>
            <span className="text-[11px] text-sketch-pencil dark:text-gray-400">إجراءات سريعة، أفكار جاهزة، واقتراحات ذكية</span>
          </div>

          <div className="sketch-card p-3 sm:p-4">
            <h4 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-3">
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500" />
              <span className="text-sm sm:text-base">إجراءات سريعة</span>
            </h4>
            <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
              {QUICK_ACTIONS.map(a => (
                <Link
                  key={a.label}
                  to={a.link}
                  className={`flex flex-col items-center justify-center gap-1 sm:gap-2 p-2 sm:p-3 sketch-border-sm ${colorClasses[a.color].bg} ${colorClasses[a.color].border} hover:opacity-80 transition-opacity`}
                >
                  <a.icon className={`w-4 h-4 sm:w-6 sm:h-6 ${colorClasses[a.color].icon}`} />
                  <span className={`text-[10px] sm:text-xs font-medium text-center leading-tight ${colorClasses[a.color].text}`}>{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="sketch-card p-4 lg:col-span-2">
              <h4 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-3">
                <Lightbulb className="w-5 h-5 text-gold-500" />
                أفكار أنشطة تعليمية جاهزة للتنفيذ
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                {ACTIVITY_IDEAS.map((idea, i) => (
                  <motion.div
                    key={idea.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className={`p-3 sketch-border-sm ${colorClasses[idea.color].bg} ${colorClasses[idea.color].border}`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <div className={`w-8 h-8 sketch-border-sm flex items-center justify-center shrink-0 ${colorClasses[idea.color].bg}`}>
                        <idea.icon className={`w-4 h-4 ${colorClasses[idea.color].icon}`} />
                      </div>
                      <h5 className={`font-bold text-sm ${colorClasses[idea.color].text}`}>{idea.title}</h5>
                    </div>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 leading-relaxed mb-2">{idea.description}</p>
                    {idea.link && (
                      <Link to={idea.link} className="text-xs font-medium text-primary-500 hover:underline">
                        ← {idea.linkLabel}
                      </Link>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="sketch-card p-4">
              <h4 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-accent-500" />
                اقتراحات ذكية
              </h4>
              <div className="space-y-2">
                {kpis.suggestions.draftArticles > 0 && (
                  <Link to="/admin/articles" className="block p-3 sketch-border-sm bg-gold-50 dark:bg-gold-900/20 border-gold-300 hover:bg-gold-100 dark:hover:bg-gold-900/30">
                    <div className="flex items-start gap-2">
                      <FileText className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold text-gold-700 dark:text-gold-400">لديك {kpis.suggestions.draftArticles} مقال كمسودة</div>
                        <div className="text-xs text-sketch-pencil dark:text-gray-400">انشرها لزيادة المحتوى المتاح للطلاب.</div>
                      </div>
                    </div>
                  </Link>
                )}
                {kpis.suggestions.zeroViewArticles > 0 && (
                  <Link to="/admin/articles" className="block p-3 sketch-border-sm bg-accent-50 dark:bg-accent-900/20 border-accent-300 hover:bg-accent-100 dark:hover:bg-accent-900/30">
                    <div className="flex items-start gap-2">
                      <Eye className="w-4 h-4 text-accent-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold text-accent-700 dark:text-accent-400">{kpis.suggestions.zeroViewArticles} مقال منشور بدون مشاهدات</div>
                        <div className="text-xs text-sketch-pencil dark:text-gray-400">حسّن العنوان والوصف أو شاركها على وسائل التواصل.</div>
                      </div>
                    </div>
                  </Link>
                )}
                {kpis.suggestions.staleArticles > 0 && (
                  <Link to="/admin/articles" className="block p-3 sketch-border-sm bg-primary-50 dark:bg-primary-900/20 border-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/30">
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold text-primary-700 dark:text-primary-400">{kpis.suggestions.staleArticles} مقال أقدم من 90 يومًا</div>
                        <div className="text-xs text-sketch-pencil dark:text-gray-400">حدّثها بمعلومات جديدة لتحسين ترتيبها في البحث.</div>
                      </div>
                    </div>
                  </Link>
                )}
                {kpis.suggestions.pendingRegistrations > 0 && (
                  <Link to="/admin/registrations" className="block p-3 sketch-border-sm bg-success-50 dark:bg-success-900/20 border-success-300 hover:bg-success-100 dark:hover:bg-success-900/30">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-success-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold text-success-700 dark:text-success-400">{kpis.suggestions.pendingRegistrations} تسجيل بانتظار المراجعة</div>
                        <div className="text-xs text-sketch-pencil dark:text-gray-400">راجعها سريعًا قبل أن يفقد الطالب اهتمامه.</div>
                      </div>
                    </div>
                  </Link>
                )}
                {kpis.marketing.unusedActiveCoupons > 0 && (
                  <Link to="/admin/coupons" className="block p-3 sketch-border-sm bg-gold-50 dark:bg-gold-900/20 border-gold-300 hover:bg-gold-100 dark:hover:bg-gold-900/30">
                    <div className="flex items-start gap-2">
                      <Tag className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold text-gold-700 dark:text-gold-400">{kpis.marketing.unusedActiveCoupons} كوبون نشط بدون استخدام</div>
                        <div className="text-xs text-sketch-pencil dark:text-gray-400">روّج لها عبر البريد أو واتساب لزيادة التحويلات.</div>
                      </div>
                    </div>
                  </Link>
                )}
                {kpis.suggestions.draftArticles === 0 &&
                 kpis.suggestions.zeroViewArticles === 0 &&
                 kpis.suggestions.staleArticles === 0 &&
                 kpis.suggestions.pendingRegistrations === 0 &&
                 kpis.marketing.unusedActiveCoupons === 0 && (
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700 text-center">
                    <CheckCircle className="w-8 h-8 text-success-500 mx-auto mb-2" />
                    <p className="text-sm text-sketch-ink dark:text-white font-medium">كل شيء على ما يرام!</p>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">لا توجد اقتراحات عاجلة الآن.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500" />
              آخر التسجيلات
            </h3>
            <Link to="/admin/registrations" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {recentRegistrations.map(reg => (
              <div key={reg.id} className="flex items-center justify-between gap-2 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sketch-ink dark:text-white truncate">{reg.name}</div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400 truncate">{reg.course}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-bold text-success-600">${reg.amount}</span>
                  {getStatusBadge(reg.status)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-gold-500" />
              سجل النشاطات
            </h3>
          </div>
          <div className="space-y-3">
            {activityLogs.slice(0, 4).map(log => (
              <div key={log.id} className="flex items-start gap-3 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                  log.type === 'registration' ? 'bg-primary-500' :
                  log.type === 'payment' ? 'bg-success-500' :
                  log.type === 'coupon' ? 'bg-gold-500' :
                  log.type === 'user' ? 'bg-accent-500' : 'bg-gray-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-sketch-ink dark:text-white break-words">
                    {log.action}: {log.target}
                  </div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400 truncate">
                    {log.user} • {log.date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-gold-500" />
              الكوبونات الأكثر استخداماً
            </h3>
            <Link to="/admin/coupons" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {coupons.filter(c => c.status === 'active').slice(0, 3).map(coupon => (
              <div key={coupon.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-primary-600 dark:text-primary-400">{coupon.code}</span>
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">
                    {coupon.type === 'percent' ? `${coupon.discount}%` : `$${coupon.discount}`}
                  </span>
                </div>
                <div className="text-sm text-sketch-pencil dark:text-gray-400">
                  {coupon.usedCount}/{coupon.usageLimit} استخدام
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-success-500" />
              آخر المدفوعات
            </h3>
            <Link to="/admin/payments" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {payments.slice(0, 3).map(payment => (
              <div key={payment.id} className="flex items-center justify-between gap-2 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sketch-ink dark:text-white truncate">{payment.studentName}</div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400 truncate">{payment.date}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-success-600">${payment.amount}</span>
                  {getStatusBadge(payment.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Overview;
