import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Eye, Users, Clock, TrendingDown, Activity,
  Monitor, Smartphone, Tablet, Globe, RefreshCw, Loader2,
  ArrowUp, ArrowDown
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area
} from 'recharts';

const COLORS = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c'];

const PERIOD_OPTIONS = [
  { value: 'today', label: 'اليوم' },
  { value: 'week', label: 'هذا الأسبوع' },
  { value: 'month', label: 'هذا الشهر' },
  { value: 'quarter', label: 'آخر 3 أشهر' },
  { value: 'all', label: 'الكل' },
];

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
  const [data, setData] = useState<any>(null);
  const [realtime, setRealtime] = useState<any>(null);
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

  useEffect(() => { fetchData(); }, [period]);
  useEffect(() => {
    fetchRealtime();
    const interval = setInterval(fetchRealtime, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-gray-400">
        <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>لا توجد بيانات تحليلية</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary-500" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">تحليلات الموقع</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            {PERIOD_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setPeriod(opt.value)}
                className={`px-3 py-1.5 text-xs font-bold sketch-border-sm transition-all ${
                  period === opt.value
                    ? 'bg-primary-500 text-white border-primary-600'
                    : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
                }`}>
                {opt.label}
              </button>
            ))}
          </div>
          <button onClick={() => { fetchData(); fetchRealtime(); }} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title="تحديث">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard icon={Eye} label="إجمالي الزيارات" value={data.totalViews.toLocaleString()} color="blue" />
        <StatCard icon={Users} label="الزوار الفريدين" value={data.uniqueVisitors.toLocaleString()} color="green" />
        <StatCard icon={Clock} label="متوسط مدة الجلسة" value={formatDuration(data.avgDuration)} color="purple" />
        <StatCard icon={TrendingDown} label="معدل الارتداد" value={`${data.bounceRate}%`} color="amber" />
        <StatCard
          icon={Activity}
          label="الزوار الآن"
          value={realtime?.activeVisitors?.toString() || '0'}
          color="emerald"
          pulse
        />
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
