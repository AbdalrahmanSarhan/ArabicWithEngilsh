import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, DollarSign, Tag, Clock, TrendingUp, TrendingDown, Calendar, CheckCircle, AlertTriangle, Eye, FileText, Target, BookOpen, RefreshCw } from 'lucide-react';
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
  marketing: { activeCoupons: number };
}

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
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-sketch-ink dark:text-white">نظرة عامة</h2>
        <button
          onClick={loadKpis}
          disabled={kpiLoading}
          className="flex items-center gap-2 px-3 py-1.5 sketch-border-sm bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 text-sm text-sketch-ink dark:text-white disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${kpiLoading ? 'animate-spin' : ''}`} />
          تحديث المؤشرات
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`sketch-card p-4 ${colorClasses[stat.color].bg} ${colorClasses[stat.color].border}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className={`text-3xl font-bold ${colorClasses[stat.color].text}`}>{stat.value}</div>
                <div className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">{stat.title}</div>
              </div>
              <div className={`w-12 h-12 sketch-border-sm flex items-center justify-center ${colorClasses[stat.color].bg}`}>
                <stat.icon className={`w-6 h-6 ${colorClasses[stat.color].icon}`} />
              </div>
            </div>
            {stat.change !== 0 && (
              <div className={`flex items-center gap-1 mt-2 text-xs ${stat.change > 0 ? 'text-success-600' : 'text-accent-600'}`}>
                {stat.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{Math.abs(stat.change)}% {stat.changeLabel}</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {kpis && (
        <>
          <div className="flex items-center gap-2 mt-2">
            <h3 className="text-lg font-bold text-sketch-ink dark:text-white">مؤشرات الأداء الرئيسية (KPIs)</h3>
            <span className="text-xs text-sketch-pencil dark:text-gray-400">بيانات حية من قاعدة البيانات</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiCards.map((k, i) => (
              <motion.div
                key={k.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`sketch-card p-4 ${colorClasses[k.color].bg} ${colorClasses[k.color].border}`}
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <div className={`text-2xl font-bold ${colorClasses[k.color].text} truncate`}>{k.value}</div>
                    <div className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">{k.title}</div>
                    <div className="text-xs text-sketch-pencil/70 dark:text-gray-500 mt-0.5">{k.sub}</div>
                  </div>
                  <div className={`w-10 h-10 sketch-border-sm flex items-center justify-center ${colorClasses[k.color].bg} shrink-0`}>
                    <k.icon className={`w-5 h-5 ${colorClasses[k.color].icon}`} />
                  </div>
                </div>
                {k.change !== 0 && (
                  <div className={`flex items-center gap-1 mt-2 text-xs ${k.change > 0 ? 'text-success-600' : 'text-accent-600'}`}>
                    {k.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    <span>{Math.abs(k.change)}% مقارنة بالفترة السابقة</span>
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
              <div key={reg.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div>
                  <div className="font-medium text-sketch-ink dark:text-white">{reg.name}</div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">{reg.course}</div>
                </div>
                <div className="flex items-center gap-3">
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
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  log.type === 'registration' ? 'bg-primary-500' :
                  log.type === 'payment' ? 'bg-success-500' :
                  log.type === 'coupon' ? 'bg-gold-500' :
                  log.type === 'user' ? 'bg-accent-500' : 'bg-gray-500'
                }`} />
                <div className="flex-1">
                  <div className="text-sm text-sketch-ink dark:text-white">
                    {log.action}: {log.target}
                  </div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">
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
              <div key={payment.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div>
                  <div className="font-medium text-sketch-ink dark:text-white">{payment.studentName}</div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">{payment.date}</div>
                </div>
                <div className="flex items-center gap-3">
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
