import { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  BarChart3, TrendingUp, Target, Globe, Loader2, RefreshCw,
  Instagram, Facebook, Search, MessageCircle, Users, Megaphone
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  AreaChart, Area
} from "recharts";

const SOURCE_LABELS: Record<string, string> = {
  manual: "إدخال يدوي",
  website: "الموقع",
  whatsapp: "واتساب",
  social_media: "وسائل التواصل",
  referral: "إحالة",
  ad: "إعلان",
};

const STAGE_LABELS: Record<string, string> = {
  lead: "عميل محتمل",
  contacted: "تم التواصل",
  interested: "مهتم",
  trial: "تجربة",
  student: "طالب",
  inactive: "غير نشط",
};

const SOURCE_COLORS: Record<string, string> = {
  manual: "#6b7280",
  website: "#14b8a6",
  whatsapp: "#22c55e",
  social_media: "#8b5cf6",
  referral: "#f59e0b",
  ad: "#ef4444",
};

const STAGE_COLORS: Record<string, string> = {
  lead: "#f59e0b",
  contacted: "#3b82f6",
  interested: "#8b5cf6",
  trial: "#06b6d4",
  student: "#22c55e",
  inactive: "#6b7280",
};

const UTM_ICONS: Record<string, React.ElementType> = {
  instagram: Instagram,
  facebook: Facebook,
  google: Search,
  whatsapp: MessageCircle,
  referral: Users,
  ad: Megaphone,
};

const MONTH_NAMES_AR: Record<string, string> = {
  "01": "يناير", "02": "فبراير", "03": "مارس", "04": "أبريل",
  "05": "مايو", "06": "يونيو", "07": "يوليو", "08": "أغسطس",
  "09": "سبتمبر", "10": "أكتوبر", "11": "نوفمبر", "12": "ديسمبر",
};

interface UTMData {
  sourceStats: Record<string, number>;
  utmDetails: Record<string, number>;
  stageBySource: Record<string, Record<string, number>>;
  conversionBySource: Record<string, { total: number; students: number; rate: number }>;
  monthlyData: Array<{ month: string; total: number; [key: string]: any }>;
  totalContacts: number;
}

export default function UTMAnalytics() {
  const [data, setData] = useState<UTMData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/crm/utm-analytics", { withCredentials: true });
      setData(res.data);
    } catch (err) {
      console.error("Error fetching UTM analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20">
        <p className="text-sketch-pencil dark:text-gray-400 font-cairo">فشل في تحميل البيانات</p>
        <button onClick={fetchData} className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-lg font-cairo">إعادة المحاولة</button>
      </div>
    );
  }

  const pieData = Object.entries(data.sourceStats).map(([key, value]) => ({
    name: SOURCE_LABELS[key] || key,
    value,
    fill: SOURCE_COLORS[key] || "#94a3b8",
  }));

  const utmPieData = Object.entries(data.utmDetails).map(([key, value]) => ({
    name: key,
    value,
  }));

  const UTM_COLORS = ["#14b8a6", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#22c55e", "#06b6d4", "#ec4899"];

  const stageBarData = Object.entries(data.stageBySource).map(([source, stages]) => ({
    name: SOURCE_LABELS[source] || source,
    ...Object.fromEntries(Object.entries(stages).map(([k, v]) => [STAGE_LABELS[k] || k, v])),
  }));

  const monthlyChartData = data.monthlyData.map(m => {
    const [year, month] = m.month.split("-");
    return {
      ...m,
      label: `${MONTH_NAMES_AR[month] || month} ${year}`,
    };
  });

  const topSource = pieData.length > 0 ? pieData.reduce((a, b) => a.value > b.value ? a : b) : null;
  const bestConversion = Object.entries(data.conversionBySource).reduce((best, [source, info]) => {
    if (info.total >= 2 && info.rate > (best?.rate || 0)) return { source, ...info };
    return best;
  }, null as { source: string; total: number; students: number; rate: number } | null);

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-sketch-ink dark:text-white font-cairo flex items-center gap-3">
            <Target className="w-7 h-7 text-teal-500" />
            تحليلات مصادر الزوار (UTM)
          </h1>
          <p className="text-sm text-sketch-pencil dark:text-gray-400 font-cairo mt-1">
            تتبع وتحليل مصادر العملاء المحتملين وأداء القنوات التسويقية
          </p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-cairo text-sm transition-colors">
          <RefreshCw className="w-4 h-4" />
          تحديث
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي جهات الاتصال", value: data.totalContacts, icon: Users, color: "text-teal-500", bg: "bg-teal-50 dark:bg-teal-900/20" },
          { label: "عدد المصادر النشطة", value: Object.keys(data.sourceStats).length, icon: Globe, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
          { label: "أعلى مصدر", value: topSource?.name || "—", icon: TrendingUp, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20", isText: true },
          { label: "أفضل تحويل", value: bestConversion ? `${SOURCE_LABELS[bestConversion.source] || bestConversion.source} (${bestConversion.rate}%)` : "—", icon: Target, color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20", isText: true },
        ].map((card, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-4">
            <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <p className={`${(card as any).isText ? "text-sm" : "text-2xl"} font-bold text-sketch-ink dark:text-white font-cairo`}>{card.value}</p>
            <p className="text-xs text-sketch-pencil dark:text-gray-400 font-cairo mt-1">{card.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5">
          <h3 className="font-bold text-sketch-ink dark:text-white font-cairo mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-teal-500" />
            توزيع المصادر
          </h3>
          {pieData.length === 0 ? (
            <p className="text-sm text-sketch-pencil dark:text-gray-400 font-cairo text-center py-12">لا توجد بيانات بعد</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value"
                  label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip formatter={(value: any) => [`${value} جهة اتصال`, ""]} contentStyle={{ fontFamily: "Cairo", direction: "rtl" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5">
          <h3 className="font-bold text-sketch-ink dark:text-white font-cairo mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-teal-500" />
            تفاصيل UTM
          </h3>
          {utmPieData.length === 0 ? (
            <p className="text-sm text-sketch-pencil dark:text-gray-400 font-cairo text-center py-12">لا توجد وسوم UTM بعد</p>
          ) : (
            <div className="space-y-3">
              {utmPieData.sort((a, b) => b.value - a.value).map((item, i) => {
                const Icon = UTM_ICONS[item.name] || Globe;
                const total = utmPieData.reduce((s, d) => s + d.value, 0) || 1;
                const pct = Math.round((item.value / total) * 100);
                return (
                  <div key={item.name} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${UTM_COLORS[i % UTM_COLORS.length]}20` }}>
                      <Icon className="w-4 h-4" style={{ color: UTM_COLORS[i % UTM_COLORS.length] }} />
                    </div>
                    <span className="text-sm font-cairo text-sketch-ink dark:text-white w-24 font-medium">{item.name}</span>
                    <div className="flex-1 bg-gray-100 dark:bg-dark-700 rounded-full h-3">
                      <div className="h-3 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: UTM_COLORS[i % UTM_COLORS.length] }} />
                    </div>
                    <span className="text-sm font-bold text-sketch-ink dark:text-white w-10 text-left">{item.value}</span>
                    <span className="text-xs text-sketch-pencil dark:text-gray-400 w-10 text-left">({pct}%)</span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {monthlyChartData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5">
          <h3 className="font-bold text-sketch-ink dark:text-white font-cairo mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-500" />
            النمو الشهري للعملاء المحتملين
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fontFamily: "Cairo" }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontFamily: "Cairo", direction: "rtl" }} />
              <Area type="monotone" dataKey="total" stroke="#14b8a6" fill="#14b8a620" strokeWidth={2} name="الإجمالي" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {stageBarData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5">
          <h3 className="font-bold text-sketch-ink dark:text-white font-cairo mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-teal-500" />
            توزيع المراحل حسب المصدر
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stageBarData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fontFamily: "Cairo" }} width={100} />
              <Tooltip contentStyle={{ fontFamily: "Cairo", direction: "rtl" }} />
              <Legend wrapperStyle={{ fontFamily: "Cairo", fontSize: 11 }} />
              {Object.values(STAGE_LABELS).map((label, i) => (
                <Bar key={label} dataKey={label} stackId="a" fill={Object.values(STAGE_COLORS)[i]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-white dark:bg-dark-800 sketch-border shadow-sketch p-5">
        <h3 className="font-bold text-sketch-ink dark:text-white font-cairo mb-4 flex items-center gap-2">
          <Target className="w-4 h-4 text-teal-500" />
          معدل التحويل حسب المصدر
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-dark-600">
                <th className="text-right py-3 px-4 font-cairo font-bold text-sketch-ink dark:text-white">المصدر</th>
                <th className="text-center py-3 px-4 font-cairo font-bold text-sketch-ink dark:text-white">إجمالي</th>
                <th className="text-center py-3 px-4 font-cairo font-bold text-sketch-ink dark:text-white">طلاب</th>
                <th className="text-center py-3 px-4 font-cairo font-bold text-sketch-ink dark:text-white">معدل التحويل</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.conversionBySource).map(([source, info]) => (
                <tr key={source} className="border-b dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors">
                  <td className="py-3 px-4 font-cairo text-sketch-ink dark:text-white flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: SOURCE_COLORS[source] || "#94a3b8" }} />
                    {SOURCE_LABELS[source] || source}
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-sketch-ink dark:text-white">{info.total}</td>
                  <td className="py-3 px-4 text-center text-green-600 dark:text-green-400 font-bold">{info.students}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${info.rate >= 50 ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : info.rate >= 20 ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"}`}>
                      {info.rate}%
                    </span>
                  </td>
                </tr>
              ))}
              {Object.keys(data.conversionBySource).length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sketch-pencil dark:text-gray-400 font-cairo">لا توجد بيانات بعد</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
