import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Eye, Users, Clock, TrendingDown, Activity,
  Monitor, Smartphone, Tablet, Globe, RefreshCw, Loader2,
  ArrowUp, ArrowDown, Filter, ArrowRight, LogIn, LogOut,
  GitBranch, UserPlus, UserCheck, CreditCard, Info
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area, Legend
} from 'recharts';

const COLORS = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c'];
const FUNNEL_COLORS = ['#2ecc71', '#3498db', '#f39c12', '#e67e22', '#e74c3c'];

const PERIOD_OPTIONS = [
  { value: 'today', label: 'اليوم' },
  { value: 'week', label: 'هذا الأسبوع' },
  { value: 'month', label: 'هذا الشهر' },
  { value: 'quarter', label: 'آخر 3 أشهر' },
  { value: 'all', label: 'الكل' },
];

const TAB_OPTIONS = [
  { value: 'overview', label: 'نظرة عامة', icon: BarChart3 },
  { value: 'funnel', label: 'قمع التحويل', icon: Filter },
  { value: 'flow', label: 'تدفق الصفحات', icon: GitBranch },
  { value: 'compare', label: 'مقارنة الفترات', icon: ArrowRight },
  { value: 'visitors', label: 'سلوك الزوار', icon: Users },
];

const PERIOD_LABELS: Record<string, string> = {
  today: 'اليوم',
  week: 'هذا الأسبوع',
  month: 'هذا الشهر',
  quarter: 'آخر 3 أشهر',
  all: 'كل الفترات',
};

const PREV_PERIOD_LABELS: Record<string, string> = {
  today: 'أمس',
  week: 'الأسبوع الماضي',
  month: 'الشهر الماضي',
  quarter: 'الـ 3 أشهر السابقة',
  all: 'الفترة السابقة',
};

const DEVICE_ICONS: Record<string, React.ElementType> = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
};

const DEVICE_LABELS: Record<string, string> = {
  desktop: 'كمبيوتر',
  mobile: 'موبايل',
  tablet: 'تابلت',
};

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} ثانية`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}د ${secs}ث`;
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('month');
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState<any>(null);
  const [realtime, setRealtime] = useState<any>(null);
  const [funnelData, setFunnelData] = useState<any>(null);
  const [flowData, setFlowData] = useState<any>(null);
  const [compareData, setCompareData] = useState<any>(null);
  const [visitorsData, setVisitorsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/dashboard?period=${period}`, { credentials: 'include' });
      if (res.ok) setData(await res.json());
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRealtime = async () => {
    try {
      const res = await fetch('/api/analytics/realtime', { credentials: 'include' });
      if (res.ok) setRealtime(await res.json());
    } catch (err) {
      console.error('Error fetching realtime:', err);
    }
  };

  const fetchTabData = async (tab: string) => {
    try {
      if (tab === 'funnel') {
        const res = await fetch(`/api/analytics/funnel?period=${period}`, { credentials: 'include' });
        if (res.ok) setFunnelData(await res.json());
      } else if (tab === 'flow') {
        const res = await fetch(`/api/analytics/flow?period=${period}`, { credentials: 'include' });
        if (res.ok) setFlowData(await res.json());
      } else if (tab === 'compare') {
        const res = await fetch(`/api/analytics/compare?period=${period}`, { credentials: 'include' });
        if (res.ok) setCompareData(await res.json());
      } else if (tab === 'visitors') {
        const res = await fetch(`/api/analytics/visitors?period=${period}`, { credentials: 'include' });
        if (res.ok) setVisitorsData(await res.json());
      }
    } catch (err) {
      console.error(`Error fetching ${tab} data:`, err);
    }
  };

  useEffect(() => { fetchData(); }, [period]);
  useEffect(() => {
    fetchRealtime();
    const interval = setInterval(fetchRealtime, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab !== 'overview') {
      fetchTabData(activeTab);
    }
  }, [activeTab, period]);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary-500" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">تحليلات الموقع</h2>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex gap-1.5 overflow-x-auto pb-1 flex-1 sm:flex-none scrollbar-hide">
            {PERIOD_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setPeriod(opt.value)}
                className={`px-3 py-1.5 text-xs font-bold sketch-border-sm transition-all whitespace-nowrap shrink-0 ${
                  period === opt.value
                    ? 'bg-primary-500 text-white border-primary-600'
                    : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
                }`}>
                {opt.label}
              </button>
            ))}
          </div>
          <button onClick={() => { fetchData(); fetchRealtime(); if (activeTab !== 'overview') fetchTabData(activeTab); }} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 shrink-0" title="تحديث">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
        {TAB_OPTIONS.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.value} onClick={() => setActiveTab(tab.value)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold sketch-border-sm transition-all whitespace-nowrap shrink-0 ${
                activeTab === tab.value
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}>
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && data && <OverviewTab data={data} realtime={realtime} />}
      {activeTab === 'funnel' && <FunnelTab data={funnelData} />}
      {activeTab === 'flow' && <FlowTab data={flowData} />}
      {activeTab === 'compare' && <CompareTab data={compareData} period={period} />}
      {activeTab === 'visitors' && <VisitorsTab data={visitorsData} />}
    </motion.div>
  );
}

function OverviewTab({ data, realtime }: { data: any; realtime: any }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard icon={Eye} label="إجمالي الزيارات" value={data.totalViews.toLocaleString()} color="blue" />
        <StatCard icon={Users} label="الزوار الفريدين" value={data.uniqueVisitors.toLocaleString()} color="green" />
        <StatCard icon={Clock} label="متوسط مدة الجلسة" value={formatDuration(data.avgDuration)} color="purple" />
        <StatCard icon={TrendingDown} label="معدل الارتداد" value={`${data.bounceRate}%`} color="amber" />
        <StatCard icon={Activity} label="الزوار الآن" value={realtime?.activeVisitors?.toString() || '0'} color="emerald" pulse />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <StatCard icon={Users} label="زوار جدد" value={data.newVisitors.toLocaleString()} color="sky" small />
        <StatCard icon={RefreshCw} label="زوار عائدون" value={data.returningVisitors.toLocaleString()} color="indigo" small />
        <StatCard icon={Eye} label="صفحات / جلسة" value={data.uniqueVisitors > 0 ? (data.totalViews / data.uniqueVisitors).toFixed(1) : '0'} color="rose" small />
      </div>

      {data.dailyStats.length > 0 && (
        <div className="sketch-card p-4">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">الزيارات اليومية</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.dailyStats}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3498db" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3498db" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2ecc71" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#2ecc71" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, direction: 'rtl' }}
                formatter={(value: number, name: string) => [value, name === 'views' ? 'الزيارات' : 'الزوار']}
                labelFormatter={l => `التاريخ: ${l}`}
              />
              <Area type="monotone" dataKey="views" stroke="#3498db" strokeWidth={2} fill="url(#colorViews)" name="views" />
              <Area type="monotone" dataKey="visitors" stroke="#2ecc71" strokeWidth={2} fill="url(#colorVisitors)" name="visitors" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-6 mt-2">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#3498db]" />
              <span className="text-[10px] font-bold text-gray-500">الزيارات</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#2ecc71]" />
              <span className="text-[10px] font-bold text-gray-500">الزوار الفريدين</span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data.topPages.length > 0 && (
          <div className="sketch-card p-4">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">أكثر الصفحات زيارة</h3>
            <div className="space-y-2">
              {data.topPages.map((page: any, i: number) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-gray-400 w-5">{i + 1}</span>
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate font-mono" dir="ltr">{page.path}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{page.views}</span>
                    <div className="w-16 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500 rounded-full" style={{ width: `${(page.views / data.topPages[0].views) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.deviceStats.length > 0 && (
          <div className="sketch-card p-4">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">الأجهزة</h3>
            <div className="flex items-center gap-4">
              <div className="w-36 h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.deviceStats} dataKey="count" nameKey="device" cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                      {data.deviceStats.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number, n: string) => [v, DEVICE_LABELS[n] || n]} contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {data.deviceStats.map((d: any, i: number) => {
                  const Icon = DEVICE_ICONS[d.device] || Globe;
                  const pct = data.totalViews > 0 ? Math.round((d.count / data.totalViews) * 100) : 0;
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <Icon className="w-3.5 h-3.5 text-gray-500" />
                      <span className="text-xs text-gray-700 dark:text-gray-300 flex-1">{DEVICE_LABELS[d.device] || d.device}</span>
                      <span className="text-xs font-bold text-gray-500">{pct}%</span>
                      <span className="text-[10px] text-gray-400">({d.count})</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data.browserStats.length > 0 && (
          <div className="sketch-card p-4">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">المتصفحات</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.browserStats.slice(0, 6)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="browser" type="category" tick={{ fontSize: 11 }} width={60} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} formatter={(v: number) => [v, 'الزيارات']} />
                <Bar dataKey="count" fill="#3498db" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {data.referrerStats.length > 0 && (
          <div className="sketch-card p-4">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">مصادر الزيارات</h3>
            <div className="space-y-2">
              {data.referrerStats.map((ref: any, i: number) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Globe className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate">{ref.source}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{ref.count}</span>
                    <span className="text-[10px] text-gray-400">({ref.percent}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data.hourlyStats && (
          <div className="sketch-card p-4">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">النشاط حسب الساعة</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={data.hourlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="hour" tick={{ fontSize: 9 }} tickFormatter={h => `${h}:00`} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }} formatter={(v: number) => [v, 'زيارة']} labelFormatter={l => `الساعة ${l}:00`} />
                <Bar dataKey="views" fill="#9b59b6" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {data.osStats && data.osStats.length > 0 && (
          <div className="sketch-card p-4">
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">أنظمة التشغيل</h3>
            <div className="flex items-center gap-4">
              <div className="w-36 h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.osStats} dataKey="count" nameKey="os" cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                      {data.osStats.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {data.osStats.map((o: any, i: number) => {
                  const pct = data.totalViews > 0 ? Math.round((o.count / data.totalViews) * 100) : 0;
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-xs text-gray-700 dark:text-gray-300 flex-1">{o.os}</span>
                      <span className="text-xs font-bold text-gray-500">{pct}%</span>
                      <span className="text-[10px] text-gray-400">({o.count})</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {realtime && realtime.topActivePages && realtime.topActivePages.length > 0 && (
        <div className="sketch-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">الصفحات النشطة الآن</h3>
            <span className="text-[10px] text-gray-400">(آخر 5 دقائق)</span>
          </div>
          <div className="space-y-1.5">
            {realtime.topActivePages.map((p: any, i: number) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-xs text-gray-600 dark:text-gray-400 font-mono" dir="ltr">{p.path}</span>
                <span className="text-xs font-bold text-green-600 dark:text-green-400">{p.count} زائر</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function FunnelTab({ data }: { data: any }) {
  if (!data) return <LoadingSpinner />;

  const { funnel } = data;
  if (!funnel || funnel.length === 0) return <EmptyState message="لا توجد بيانات للقمع" />;

  const maxCount = funnel[0]?.count || 1;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="sketch-card p-6">
        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-6">قمع التحويل</h3>
        <div className="space-y-3">
          {funnel.map((stage: any, i: number) => {
            const widthPct = maxCount > 0 ? Math.max((stage.count / maxCount) * 100, 8) : 8;
            return (
              <div key={i}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                  <div className="sm:w-28 shrink-0 text-right sm:text-left">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{stage.name}</span>
                  </div>
                  <div className="flex-1 relative">
                    <div
                      className="h-10 rounded-lg flex items-center justify-between px-3 transition-all duration-500"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: FUNNEL_COLORS[i] || FUNNEL_COLORS[4],
                        minWidth: '80px',
                      }}
                    >
                      <span className="text-sm font-bold text-white">{stage.count.toLocaleString()}</span>
                      <span className="text-[10px] font-bold text-white/80">{stage.percentage}%</span>
                    </div>
                  </div>
                </div>
                {i < funnel.length - 1 && (
                  <div className="flex items-center gap-3 sm:mr-28 pr-3 py-1">
                    <div className="flex items-center gap-1 text-[10px]">
                      <ArrowDown className="w-3 h-3 text-gray-400" />
                      <span className={`font-bold ${funnel[i + 1].conversionFromPrev >= 50 ? 'text-green-600' : funnel[i + 1].conversionFromPrev >= 20 ? 'text-amber-600' : 'text-red-600'}`}>
                        {funnel[i + 1].conversionFromPrev}% تحويل
                      </span>
                      {funnel[i + 1].hasDirectTraffic && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded-full" title={`النسبة الفعلية ${funnel[i + 1].rawConversionFromPrev}% — يشمل زيارات مباشرة`}>
                          <Info className="w-2.5 h-2.5" />
                          زيارات مباشرة
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { idx: 1, colorClass: 'text-blue-600 dark:text-blue-400', label: 'زيارة → تصفح كورس' },
          { idx: 2, colorClass: 'text-amber-600 dark:text-amber-400', label: 'تصفح → صفحة تسجيل' },
          { idx: 3, colorClass: 'text-orange-600 dark:text-orange-400', label: 'صفحة تسجيل → تسجيل فعلي' },
          { idx: 4, colorClass: 'text-red-600 dark:text-red-400', label: 'تسجيل → دفع' },
        ].map(({ idx, colorClass, label }) => funnel.length > idx && (
          <div key={idx} className="sketch-card p-3 text-center">
            <div className={`text-lg font-bold ${colorClass}`}>{funnel[idx].conversionFromPrev}%</div>
            <div className="text-[10px] text-gray-500 font-bold">{label}</div>
            {funnel[idx].hasDirectTraffic && (
              <div className="flex items-center justify-center gap-1 mt-1 text-[9px] text-blue-500">
                <Info className="w-2.5 h-2.5" />
                <span>يشمل زيارات مباشرة ({funnel[idx].rawConversionFromPrev}%)</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {funnel.length >= 2 && (
        <div className="sketch-card p-4">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">نسبة التحويل الإجمالية</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${funnel[funnel.length - 1].percentage}%`,
                  background: 'linear-gradient(90deg, #2ecc71, #3498db, #e74c3c)',
                  minWidth: funnel[funnel.length - 1].percentage > 0 ? '8px' : '0px',
                }}
              />
            </div>
            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
              {funnel[funnel.length - 1].percentage}%
            </span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2">
            من {funnel[0].count.toLocaleString()} زائر، {funnel[funnel.length - 1].count.toLocaleString()} أكملوا {funnel[funnel.length - 1].name}
          </p>
        </div>
      )}
    </motion.div>
  );
}

function FlowTab({ data }: { data: any }) {
  if (!data) return <LoadingSpinner />;

  const { entryPages, exitPages, transitions, avgPagesPerSession, totalSessions } = data;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <StatCard icon={Eye} label="متوسط الصفحات / جلسة" value={avgPagesPerSession?.toString() || '0'} color="blue" />
        <StatCard icon={Users} label="إجمالي الجلسات" value={totalSessions?.toLocaleString() || '0'} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="sketch-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <LogIn className="w-4 h-4 text-green-500" />
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">صفحات الدخول</h3>
          </div>
          {entryPages && entryPages.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={entryPages} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="path" type="category" tick={{ fontSize: 9 }} width={100} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }} formatter={(v: number) => [v, 'جلسة']} />
                <Bar dataKey="count" fill="#2ecc71" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyState message="لا توجد بيانات" />}
        </div>

        <div className="sketch-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <LogOut className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">صفحات الخروج</h3>
          </div>
          {exitPages && exitPages.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={exitPages} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="path" type="category" tick={{ fontSize: 9 }} width={100} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }} formatter={(v: number) => [v, 'جلسة']} />
                <Bar dataKey="count" fill="#e74c3c" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyState message="لا توجد بيانات" />}
        </div>
      </div>

      {transitions && transitions.length > 0 && (
        <div className="sketch-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <GitBranch className="w-4 h-4 text-primary-500" />
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">التنقلات الشائعة</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-right py-2 px-2 text-gray-500 font-bold">#</th>
                  <th className="text-right py-2 px-2 text-gray-500 font-bold">من</th>
                  <th className="text-center py-2 px-2 text-gray-500 font-bold"></th>
                  <th className="text-right py-2 px-2 text-gray-500 font-bold">إلى</th>
                  <th className="text-left py-2 px-2 text-gray-500 font-bold">المرات</th>
                </tr>
              </thead>
              <tbody>
                {transitions.map((t: any, i: number) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-2 px-2 text-gray-400 font-bold">{i + 1}</td>
                    <td className="py-2 px-2 font-mono text-gray-700 dark:text-gray-300" dir="ltr">{t.from}</td>
                    <td className="py-2 px-2 text-center"><ArrowRight className="w-3 h-3 text-gray-400 mx-auto" /></td>
                    <td className="py-2 px-2 font-mono text-gray-700 dark:text-gray-300" dir="ltr">{t.to}</td>
                    <td className="py-2 px-2 text-left">
                      <span className="font-bold text-primary-600 dark:text-primary-400">{t.count}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function CompareTab({ data, period }: { data: any; period: string }) {
  if (!data) return <LoadingSpinner />;

  const { current, previous, changes, currentDaily, previousDaily } = data;
  const currentLabel = PERIOD_LABELS[period] || period;
  const prevLabel = PREV_PERIOD_LABELS[period] || 'الفترة السابقة';

  const metrics = [
    { key: 'totalViews', label: 'إجمالي الزيارات', icon: Eye, color: 'blue' },
    { key: 'uniqueVisitors', label: 'الزوار الفريدين', icon: Users, color: 'green' },
    { key: 'avgDuration', label: 'متوسط مدة الجلسة', icon: Clock, color: 'purple', format: formatDuration },
    { key: 'bounceRate', label: 'معدل الارتداد', icon: TrendingDown, color: 'amber', suffix: '%', invertColor: true },
    { key: 'newVisitors', label: 'زوار جدد', icon: UserPlus, color: 'sky' },
    { key: 'returningVisitors', label: 'زوار عائدون', icon: UserCheck, color: 'indigo' },
  ];

  const mergedDaily = (() => {
    if (!currentDaily || !previousDaily) return [];
    const maxLen = Math.max(currentDaily.length, previousDaily.length);
    const result: any[] = [];
    for (let i = 0; i < maxLen; i++) {
      result.push({
        index: i + 1,
        currentViews: currentDaily[i]?.views || 0,
        previousViews: previousDaily[i]?.views || 0,
        currentDate: currentDaily[i]?.date || '',
        previousDate: previousDaily[i]?.date || '',
      });
    }
    return result;
  })();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="sketch-card p-4">
        <div className="flex items-center gap-2 mb-1">
          <ArrowRight className="w-4 h-4 text-primary-500" />
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">
            مقارنة: {currentLabel} مقابل {prevLabel}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {metrics.map(m => {
          const currVal = current[m.key] ?? 0;
          const prevVal = previous[m.key] ?? 0;
          const change = changes[m.key] ?? 0;
          const isPositive = m.invertColor ? change < 0 : change > 0;
          const isNeutral = change === 0;

          return (
            <div key={m.key} className="sketch-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <m.icon className="w-4 h-4 text-gray-500" />
                <span className="text-[10px] font-bold text-gray-500">{m.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-xl font-bold text-gray-800 dark:text-white">
                    {m.format ? m.format(currVal) : `${currVal.toLocaleString()}${m.suffix || ''}`}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    {prevLabel}: {m.format ? m.format(prevVal) : `${prevVal.toLocaleString()}${m.suffix || ''}`}
                  </div>
                </div>
                <div className={`flex items-center gap-0.5 text-xs font-bold ${
                  isNeutral ? 'text-gray-400' : isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {!isNeutral && (change > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                  <span>{Math.abs(change)}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {mergedDaily.length > 0 && (
        <div className="sketch-card p-4">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">مقارنة الزيارات اليومية</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={mergedDaily}>
              <defs>
                <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3498db" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3498db" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="index" tick={{ fontSize: 10 }} label={{ value: 'اليوم', fontSize: 10, position: 'bottom' }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }}
                formatter={(value: number, name: string) => [
                  value,
                  name === 'currentViews' ? currentLabel : prevLabel,
                ]}
                labelFormatter={l => `اليوم ${l}`}
              />
              <Area type="monotone" dataKey="currentViews" stroke="#3498db" strokeWidth={2} fill="url(#colorCurrent)" name="currentViews" />
              <Area type="monotone" dataKey="previousViews" stroke="#95a5a6" strokeWidth={2} strokeDasharray="5 5" fill="none" name="previousViews" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-6 mt-2">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-0.5 bg-[#3498db]" />
              <span className="text-[10px] font-bold text-gray-500">{currentLabel}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-0.5 bg-[#95a5a6] border-dashed border-t" style={{ borderTop: '2px dashed #95a5a6', height: 0 }} />
              <span className="text-[10px] font-bold text-gray-500">{prevLabel}</span>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function VisitorsTab({ data }: { data: any }) {
  if (!data) return <LoadingSpinner />;

  const { newVisitors, returningVisitors, dailyTrend, total } = data;

  const pieData = [
    { name: 'زوار جدد', value: newVisitors?.count || 0 },
    { name: 'زوار عائدون', value: returningVisitors?.count || 0 },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="sketch-card p-4">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">توزيع الزوار</h3>
          <div className="flex items-center gap-4">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                    <Cell fill="#3498db" />
                    <Cell fill="#2ecc71" />
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#3498db]" />
                <span className="text-xs text-gray-700 dark:text-gray-300 flex-1">زوار جدد</span>
                <span className="text-sm font-bold text-blue-600">{newVisitors?.count || 0}</span>
                <span className="text-[10px] text-gray-400">({newVisitors?.percentage || 0}%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#2ecc71]" />
                <span className="text-xs text-gray-700 dark:text-gray-300 flex-1">زوار عائدون</span>
                <span className="text-sm font-bold text-green-600">{returningVisitors?.count || 0}</span>
                <span className="text-[10px] text-gray-400">({returningVisitors?.percentage || 0}%)</span>
              </div>
              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-gray-500 font-bold">الإجمالي</span>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{total || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="sketch-card p-4">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">مقارنة السلوك</h3>
          <div className="space-y-4">
            <BehaviorCompareRow
              label="متوسط مدة الجلسة"
              newVal={formatDuration(newVisitors?.avgDuration || 0)}
              retVal={formatDuration(returningVisitors?.avgDuration || 0)}
            />
            <BehaviorCompareRow
              label="صفحات / جلسة"
              newVal={newVisitors?.avgPages?.toString() || '0'}
              retVal={returningVisitors?.avgPages?.toString() || '0'}
            />
            <BehaviorCompareRow
              label="معدل الارتداد"
              newVal={`${newVisitors?.bounceRate || 0}%`}
              retVal={`${returningVisitors?.bounceRate || 0}%`}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="sketch-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <UserPlus className="w-4 h-4 text-blue-500" />
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">أكثر الصفحات — زوار جدد</h3>
          </div>
          {newVisitors?.topPages && newVisitors.topPages.length > 0 ? (
            <div className="space-y-2">
              {newVisitors.topPages.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-gray-400 w-4">{i + 1}</span>
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate font-mono" dir="ltr">{p.path}</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0">{p.views}</span>
                </div>
              ))}
            </div>
          ) : <EmptyState message="لا توجد بيانات" />}
        </div>

        <div className="sketch-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <UserCheck className="w-4 h-4 text-green-500" />
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">أكثر الصفحات — زوار عائدون</h3>
          </div>
          {returningVisitors?.topPages && returningVisitors.topPages.length > 0 ? (
            <div className="space-y-2">
              {returningVisitors.topPages.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-gray-400 w-4">{i + 1}</span>
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate font-mono" dir="ltr">{p.path}</span>
                  </div>
                  <span className="text-xs font-bold text-green-600 dark:text-green-400 shrink-0">{p.views}</span>
                </div>
              ))}
            </div>
          ) : <EmptyState message="لا توجد بيانات" />}
        </div>
      </div>

      {dailyTrend && dailyTrend.length > 0 && (
        <div className="sketch-card p-4">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">اتجاه الزوار الجدد يومياً</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={dailyTrend}>
              <defs>
                <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3498db" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3498db" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorReturning" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2ecc71" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#2ecc71" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, direction: 'rtl' }}
                formatter={(value: number, name: string) => [
                  value,
                  name === 'newVisitors' ? 'زوار جدد' : 'زوار عائدون',
                ]}
                labelFormatter={l => `التاريخ: ${l}`}
              />
              <Area type="monotone" dataKey="newVisitors" stroke="#3498db" strokeWidth={2} fill="url(#colorNew)" name="newVisitors" />
              <Area type="monotone" dataKey="returningVisitors" stroke="#2ecc71" strokeWidth={2} fill="url(#colorReturning)" name="returningVisitors" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-6 mt-2">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#3498db]" />
              <span className="text-[10px] font-bold text-gray-500">زوار جدد</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#2ecc71]" />
              <span className="text-[10px] font-bold text-gray-500">زوار عائدون</span>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function BehaviorCompareRow({ label, newVal, retVal }: { label: string; newVal: string; retVal: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] font-bold text-gray-500 w-28 shrink-0">{label}</span>
      <div className="flex-1 flex items-center gap-2">
        <div className="flex-1 text-center">
          <div className="text-xs font-bold text-blue-600 dark:text-blue-400">{newVal}</div>
          <div className="text-[9px] text-gray-400">جدد</div>
        </div>
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" />
        <div className="flex-1 text-center">
          <div className="text-xs font-bold text-green-600 dark:text-green-400">{retVal}</div>
          <div className="text-[9px] text-gray-400">عائدون</div>
        </div>
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-10 text-gray-400">
      <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" />
      <p className="text-xs">{message}</p>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, pulse, small }: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
  pulse?: boolean;
  small?: boolean;
}) {
  const colorMap: Record<string, string> = {
    blue: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20',
    green: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20',
    purple: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20',
    amber: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20',
    emerald: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20',
    sky: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/20',
    indigo: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20',
    rose: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20',
  };

  const textColorMap: Record<string, string> = {
    blue: 'text-blue-700 dark:text-blue-300',
    green: 'text-green-700 dark:text-green-300',
    purple: 'text-purple-700 dark:text-purple-300',
    amber: 'text-amber-700 dark:text-amber-300',
    emerald: 'text-emerald-700 dark:text-emerald-300',
    sky: 'text-sky-700 dark:text-sky-300',
    indigo: 'text-indigo-700 dark:text-indigo-300',
    rose: 'text-rose-700 dark:text-rose-300',
  };

  return (
    <div className={`sketch-card ${small ? 'p-3' : 'p-4'} text-center`}>
      <div className={`w-8 h-8 rounded-xl ${colorMap[color]} flex items-center justify-center mx-auto mb-2 ${pulse ? 'animate-pulse' : ''}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className={`${small ? 'text-lg' : 'text-2xl'} font-bold ${textColorMap[color]}`}>{value}</div>
      <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold mt-0.5">{label}</div>
    </div>
  );
}
