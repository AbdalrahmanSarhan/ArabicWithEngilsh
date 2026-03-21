import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Eye, MousePointerClick, UserCheck, TrendingUp,
  DollarSign, Tag, ArrowUpRight, ArrowDownRight, Loader2,
  Calendar, Percent
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';

interface CouponAnalytic {
  id: string;
  code: string;
  nameAr: string | null;
  nameEn: string | null;
  discountType: string;
  discountValue: number;
  isActive: boolean;
  isAutoApply: boolean;
  currentUsage: number;
  maxUsage: number | null;
  impressions: number;
  uniqueImpressions: number;
  totalClicks: number;
  totalApplied: number;
  totalRegistrations: number;
  totalRevenue: number;
  totalDiscount: number;
  clickRate: number;
  conversionRate: number;
  applyRate: number;
}

interface DailyEvent {
  date: string;
  couponCode: string;
  eventType: string;
  total: number;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const CouponAnalytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<CouponAnalytic[]>([]);
  const [daily, setDaily] = useState<DailyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [selectedCoupon, setSelectedCoupon] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/coupons/analytics?days=${days}`, { credentials: 'include' });
      const data = await res.json();
      setAnalytics(data.analytics || []);
      setDaily(data.daily || []);
    } catch (error) {
      console.error('Error fetching coupon analytics:', error);
    }
    setLoading(false);
  };

  const totals = useMemo(() => {
    return analytics.reduce((acc, c) => ({
      impressions: acc.impressions + c.impressions,
      uniqueImpressions: acc.uniqueImpressions + c.uniqueImpressions,
      clicks: acc.clicks + c.totalClicks,
      applied: acc.applied + c.totalApplied,
      registrations: acc.registrations + c.totalRegistrations,
      revenue: acc.revenue + c.totalRevenue,
      discount: acc.discount + c.totalDiscount,
    }), { impressions: 0, uniqueImpressions: 0, clicks: 0, applied: 0, registrations: 0, revenue: 0, discount: 0 });
  }, [analytics]);

  const overallConversion = totals.uniqueImpressions > 0
    ? Math.round((totals.registrations / totals.uniqueImpressions) * 1000) / 10
    : 0;

  const chartData = useMemo(() => {
    const dateMap = new Map<string, { date: string; views: number; applied: number; registrations: number }>();
    const filteredDaily = selectedCoupon
      ? daily.filter(d => d.couponCode === selectedCoupon)
      : daily;

    filteredDaily.forEach(d => {
      if (!dateMap.has(d.date)) {
        dateMap.set(d.date, { date: d.date, views: 0, applied: 0, registrations: 0 });
      }
      const entry = dateMap.get(d.date)!;
      if (d.eventType === 'banner_view') entry.views += d.total;
      if (d.eventType === 'code_applied') entry.applied += d.total;
    });

    return Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [daily, selectedCoupon]);

  const activeCoupons = analytics.filter(c => c.isActive);
  const sortedByConversion = [...analytics].sort((a, b) => b.conversionRate - a.conversionRate);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary-500" />
          تحليلات الكوبونات
        </h2>
        <div className="flex gap-2">
          {[7, 14, 30, 60, 90].map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 text-xs sketch-border-sm transition-all ${
                days === d
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}
            >
              {d} يوم
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon={<Eye className="w-5 h-5" />}
          label="مشاهدات البانر"
          value={totals.impressions.toLocaleString('ar-EG')}
          sub={`${totals.uniqueImpressions.toLocaleString('ar-EG')} زائر فريد`}
          color="blue"
        />
        <StatCard
          icon={<MousePointerClick className="w-5 h-5" />}
          label="تطبيق الكود"
          value={totals.applied.toLocaleString('ar-EG')}
          sub={`${totals.uniqueImpressions > 0 ? Math.round((totals.applied / totals.uniqueImpressions) * 100) : 0}% من المشاهدات`}
          color="amber"
        />
        <StatCard
          icon={<UserCheck className="w-5 h-5" />}
          label="تسجيلات بكوبون"
          value={totals.registrations.toLocaleString('ar-EG')}
          sub={`نسبة التحويل: ${overallConversion}%`}
          color="green"
        />
        <StatCard
          icon={<DollarSign className="w-5 h-5" />}
          label="الإيرادات بالكوبونات"
          value={`$${totals.revenue.toLocaleString('ar-EG')}`}
          sub={`وفّر للعملاء: $${totals.discount.toLocaleString('ar-EG')}`}
          color="purple"
        />
      </div>

      {chartData.length > 0 && (
        <div className="sketch-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-500" />
              الأداء اليومي
            </h3>
            <select
              value={selectedCoupon || ''}
              onChange={e => setSelectedCoupon(e.target.value || null)}
              className="sketch-input py-1 px-2 text-xs"
            >
              <option value="">جميع الكوبونات</option>
              {analytics.map(c => (
                <option key={c.id} value={c.code}>{c.code} {c.nameAr ? `- ${c.nameAr}` : ''}</option>
              ))}
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="appliedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  tickFormatter={v => {
                    const d = new Date(v);
                    return `${d.getDate()}/${d.getMonth() + 1}`;
                  }}
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, direction: 'rtl', borderRadius: 8 }}
                  labelFormatter={v => {
                    const d = new Date(v);
                    return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
                  }}
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = { views: 'مشاهدات', applied: 'تطبيقات' };
                    return [value, labels[name] || name];
                  }}
                />
                <Area type="monotone" dataKey="views" stroke="#3b82f6" fill="url(#viewsGrad)" strokeWidth={2} name="views" />
                <Area type="monotone" dataKey="applied" stroke="#10b981" fill="url(#appliedGrad)" strokeWidth={2} name="applied" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-2 text-xs text-sketch-pencil">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-500" /> مشاهدات البانر</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-emerald-500" /> تطبيق الكود</span>
          </div>
        </div>
      )}

      <div className="sketch-card overflow-hidden">
        <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600">
          <h3 className="font-bold text-sketch-ink dark:text-white text-sm flex items-center gap-2">
            <Tag className="w-4 h-4 text-gold-500" />
            أداء كل كوبون
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" dir="rtl">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400">
                <th className="text-right p-3 font-medium">الكوبون</th>
                <th className="text-center p-3 font-medium">الخصم</th>
                <th className="text-center p-3 font-medium">المشاهدات</th>
                <th className="text-center p-3 font-medium">التطبيقات</th>
                <th className="text-center p-3 font-medium">التسجيلات</th>
                <th className="text-center p-3 font-medium">نسبة التحويل</th>
                <th className="text-center p-3 font-medium">الإيرادات</th>
                <th className="text-center p-3 font-medium">التوفير</th>
              </tr>
            </thead>
            <tbody>
              {sortedByConversion.map((c, i) => (
                <tr key={c.id} className={`border-t border-gray-100 dark:border-dark-600 ${!c.isActive ? 'opacity-50' : ''}`}>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-primary-600 dark:text-primary-400">{c.code}</span>
                      {c.isAutoApply && (
                        <span className="text-[10px] bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 px-1.5 py-0.5 rounded">تلقائي</span>
                      )}
                    </div>
                    {c.nameAr && <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-0.5">{c.nameAr}</p>}
                  </td>
                  <td className="p-3 text-center">
                    <span className="font-bold text-success-600">
                      {c.discountType === 'percentage' ? `${c.discountValue}%` : `$${c.discountValue}`}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="font-medium">{c.uniqueImpressions.toLocaleString('ar-EG')}</span>
                    <p className="text-[10px] text-sketch-pencil">{c.impressions.toLocaleString('ar-EG')} إجمالي</p>
                  </td>
                  <td className="p-3 text-center">
                    <span className="font-medium">{c.totalApplied.toLocaleString('ar-EG')}</span>
                    {c.applyRate > 0 && (
                      <p className="text-[10px] text-amber-600">{c.applyRate}%</p>
                    )}
                  </td>
                  <td className="p-3 text-center font-bold">{c.totalRegistrations.toLocaleString('ar-EG')}</td>
                  <td className="p-3 text-center">
                    <ConversionBadge rate={c.conversionRate} />
                  </td>
                  <td className="p-3 text-center font-medium text-emerald-600">${c.totalRevenue.toLocaleString('ar-EG')}</td>
                  <td className="p-3 text-center font-medium text-amber-600">${c.totalDiscount.toLocaleString('ar-EG')}</td>
                </tr>
              ))}
              {sortedByConversion.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-sketch-pencil">
                    لا توجد بيانات بعد
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {analytics.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="sketch-card p-4">
            <h3 className="font-bold text-sketch-ink dark:text-white text-sm mb-4 flex items-center gap-2">
              <Percent className="w-4 h-4 text-emerald-500" />
              أعلى نسبة تحويل
            </h3>
            <div className="space-y-3">
              {sortedByConversion.filter(c => c.uniqueImpressions > 0).slice(0, 5).map((c, i) => (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-sketch-pencil w-5">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-sm font-bold text-primary-600">{c.code}</span>
                      <span className="text-sm font-bold text-emerald-600">{c.conversionRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-dark-600 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(c.conversionRate, 100)}%`,
                          backgroundColor: COLORS[i % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {sortedByConversion.filter(c => c.uniqueImpressions > 0).length === 0 && (
                <p className="text-sm text-sketch-pencil text-center py-4">لا توجد بيانات كافية</p>
              )}
            </div>
          </div>

          <div className="sketch-card p-4">
            <h3 className="font-bold text-sketch-ink dark:text-white text-sm mb-4 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-amber-500" />
              أعلى إيرادات
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...analytics].sort((a, b) => b.totalRevenue - a.totalRevenue).slice(0, 6)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis
                    type="category"
                    dataKey="code"
                    tick={{ fontSize: 11, fontFamily: 'monospace' }}
                    width={80}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, direction: 'rtl', borderRadius: 8 }}
                    formatter={(value: number) => [`$${value.toLocaleString('ar-EG')}`, 'الإيرادات']}
                  />
                  <Bar dataKey="totalRevenue" radius={[0, 4, 4, 0]}>
                    {[...analytics].sort((a, b) => b.totalRevenue - a.totalRevenue).slice(0, 6).map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function StatCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  color: 'blue' | 'green' | 'amber' | 'purple';
}) {
  const colors = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600',
    green: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600',
    amber: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600',
  };

  return (
    <div className="sketch-card p-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-xs text-sketch-pencil dark:text-gray-400">{label}</p>
      <p className="text-lg font-bold text-sketch-ink dark:text-white mt-0.5">{value}</p>
      <p className="text-[10px] text-sketch-pencil dark:text-gray-500 mt-1">{sub}</p>
    </div>
  );
}

function ConversionBadge({ rate }: { rate: number }) {
  const bg = rate >= 10 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    : rate >= 5 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
    : rate > 0 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    : 'bg-gray-100 text-gray-500 dark:bg-dark-600 dark:text-gray-400';

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${bg}`}>
      {rate > 0 && (rate >= 5 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />)}
      {rate}%
    </span>
  );
}

export default CouponAnalytics;
