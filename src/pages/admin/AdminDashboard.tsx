import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, DollarSign, BookOpen, Calendar, TrendingUp, TrendingDown,
  UserPlus, CheckCircle, XCircle, Eye, Edit2,
  BarChart3, PieChart, Activity, Bell, Search,
  Download, RefreshCw, Moon, Sun, Home,
  GraduationCap, MessageCircle, Star, Award, Mail, Phone
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Logo from '../../components/ui/Logo';

interface StatCard {
  title: string;
  value: string | number;
  change: number;
  icon: React.ElementType;
  color: 'primary' | 'success' | 'gold' | 'accent';
}

interface Registration {
  id: number;
  name: string;
  email: string;
  phone: string;
  course: string;
  plan: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  amount: number;
}

const AdminDashboard: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'overview' | 'registrations' | 'courses' | 'reports'>('overview');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const stats: StatCard[] = [
    { title: 'إجمالي المسجلين', value: 156, change: 12, icon: Users, color: 'primary' },
    { title: 'الإيرادات الشهرية', value: '$12,450', change: 8, icon: DollarSign, color: 'success' },
    { title: 'الدورات النشطة', value: 8, change: 2, icon: BookOpen, color: 'gold' },
    { title: 'الجلسات هذا الأسبوع', value: 42, change: -5, icon: Calendar, color: 'accent' },
  ];

  const recentRegistrations: Registration[] = [
    { id: 1, name: 'أحمد محمد', email: 'ahmad@email.com', phone: '+962791234567', course: 'محادثة', plan: 'فردي', status: 'pending', date: '2026-01-14', amount: 228 },
    { id: 2, name: 'سارة علي', email: 'sara@email.com', phone: '+962799876543', course: 'IELTS', plan: 'ثنائي', status: 'approved', date: '2026-01-13', amount: 203 },
    { id: 3, name: 'محمد خالد', email: 'moh@email.com', phone: '+962785554433', course: 'تأسيس', plan: 'جماعي', status: 'approved', date: '2026-01-12', amount: 163 },
    { id: 4, name: 'ليلى أحمد', email: 'layla@email.com', phone: '+962777889900', course: 'محادثة', plan: 'فردي', status: 'rejected', date: '2026-01-11', amount: 228 },
    { id: 5, name: 'عمر حسن', email: 'omar@email.com', phone: '+962791112233', course: 'سفارة', plan: 'فردي', status: 'pending', date: '2026-01-10', amount: 34 },
  ];

  const courseStats = [
    { name: 'محادثة', students: 45, revenue: 4560, color: 'bg-primary-500' },
    { name: 'IELTS', students: 32, revenue: 3840, color: 'bg-success-500' },
    { name: 'تأسيس', students: 28, revenue: 2520, color: 'bg-gold-500' },
    { name: 'سفارة', students: 18, revenue: 612, color: 'bg-accent-500' },
  ];

  const getStatusBadge = (status: Registration['status']) => {
    const styles = {
      pending: 'bg-gold-100 text-gold-700 border-gold-300',
      approved: 'bg-success-100 text-success-700 border-success-300',
      rejected: 'bg-accent-100 text-accent-700 border-accent-300',
    };
    const labels = { pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض' };
    return (
      <span className={`px-2 py-1 text-xs font-bold sketch-border-sm ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const colorClasses = {
    primary: { bg: 'bg-primary-100 dark:bg-primary-900/30', border: 'border-primary-400', text: 'text-primary-600 dark:text-primary-400', icon: 'text-primary-500' },
    success: { bg: 'bg-success-100 dark:bg-success-900/30', border: 'border-success-400', text: 'text-success-600 dark:text-success-400', icon: 'text-success-500' },
    gold: { bg: 'bg-gold-100 dark:bg-gold-900/30', border: 'border-gold-400', text: 'text-gold-600 dark:text-gold-400', icon: 'text-gold-500' },
    accent: { bg: 'bg-accent-100 dark:bg-accent-900/30', border: 'border-accent-400', text: 'text-accent-600 dark:text-accent-400', icon: 'text-accent-500' },
  };

  const filteredRegistrations = recentRegistrations.filter(r => filterStatus === 'all' || r.status === filterStatus);

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg" dir="rtl">
        <header className="fixed top-0 left-0 right-0 z-50 bg-sketch-paper/95 dark:bg-dark-900/95 backdrop-blur-sm border-b-2 border-sketch-border dark:border-dark-700">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white dark:bg-dark-800 sketch-border flex items-center justify-center shadow-sketch p-1.5">
                <Logo size="md" className="w-full h-full" />
              </div>
              <div>
                <span className="font-bold text-lg text-sketch-ink dark:text-white font-cairo">لوحة التحكم</span>
                <span className="text-xs text-sketch-pencil dark:text-gray-400 block">عربي مع إنجليزي</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="w-9 h-9 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all relative">
                <Bell className="w-4 h-4 text-sketch-ink dark:text-white" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">3</span>
              </button>
              <button onClick={toggleTheme} className="w-9 h-9 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all">
                {theme === 'dark' ? <Sun className="w-4 h-4 text-gold-500" /> : <Moon className="w-4 h-4 text-sketch-ink" />}
              </button>
              <Link to="/" className="w-9 h-9 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all">
                <Home className="w-4 h-4 text-sketch-ink dark:text-white" />
              </Link>
            </div>
          </div>
        </header>

        <div className="pt-20 pb-8 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap gap-2 mb-6 bg-white dark:bg-dark-800 sketch-border p-2">
              {[
                { id: 'overview', label: 'نظرة عامة', icon: BarChart3 },
                { id: 'registrations', label: 'التسجيلات', icon: UserPlus },
                { id: 'courses', label: 'الدورات', icon: BookOpen },
                { id: 'reports', label: 'التقارير', icon: PieChart },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-bold transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary-500 text-white sketch-border-sm border-primary-600'
                      : 'text-sketch-ink dark:text-white hover:bg-gray-100 dark:hover:bg-dark-700'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {stats.map((stat, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className={`sketch-card p-4 ${colorClasses[stat.color].bg} ${colorClasses[stat.color].border}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className={`w-10 h-10 sketch-border-sm ${colorClasses[stat.color].bg} flex items-center justify-center`}>
                          <stat.icon className={`w-5 h-5 ${colorClasses[stat.color].icon}`} />
                        </div>
                        <div className={`flex items-center gap-1 text-xs font-bold ${stat.change >= 0 ? 'text-success-600' : 'text-accent-600'}`}>
                          {stat.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {Math.abs(stat.change)}%
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-sketch-ink dark:text-white mb-1">{stat.value}</h3>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">{stat.title}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 sketch-card p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                        <Activity className="w-5 h-5 text-primary-500" />
                        آخر التسجيلات
                      </h3>
                      <Link to="#" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b-2 border-dashed border-sketch-border dark:border-dark-600">
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الاسم</th>
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الدورة</th>
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">المبلغ</th>
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentRegistrations.slice(0, 4).map(reg => (
                            <tr key={reg.id} className="border-b border-dashed border-sketch-border/50 dark:border-dark-700">
                              <td className="py-3 text-sketch-ink dark:text-white font-medium">{reg.name}</td>
                              <td className="py-3 text-sketch-pencil dark:text-gray-300">{reg.course}</td>
                              <td className="py-3 text-sketch-ink dark:text-white font-bold">${reg.amount}</td>
                              <td className="py-3">{getStatusBadge(reg.status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <PieChart className="w-5 h-5 text-gold-500" />
                      توزيع الدورات
                    </h3>
                    <div className="space-y-3">
                      {courseStats.map((course, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-sketch-ink dark:text-white font-medium">{course.name}</span>
                            <span className="text-sketch-pencil dark:text-gray-400">{course.students} طالب</span>
                          </div>
                          <div className="h-2 bg-gray-200 dark:bg-dark-700 sketch-border-sm overflow-hidden">
                            <div className={`h-full ${course.color}`} style={{ width: `${(course.students / 50) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t-2 border-dashed border-sketch-border dark:border-dark-600">
                      <div className="flex justify-between text-sm">
                        <span className="text-sketch-pencil dark:text-gray-400">إجمالي الإيرادات</span>
                        <span className="font-bold text-success-600">${courseStats.reduce((a, b) => a + b.revenue, 0).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'registrations' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="sketch-card p-4 mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
                        <input
                          type="text"
                          placeholder="بحث..."
                          className="sketch-input pr-10 py-2 text-sm w-48"
                        />
                      </div>
                      <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}
                        className="sketch-input py-2 text-sm"
                      >
                        <option value="all">جميع الحالات</option>
                        <option value="pending">قيد المراجعة</option>
                        <option value="approved">مقبول</option>
                        <option value="rejected">مرفوض</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="sketch-button-secondary text-sm py-2 px-3 flex items-center gap-2">
                        <Download className="w-4 h-4" />
                        تصدير
                      </button>
                      <button className="sketch-button text-sm py-2 px-3 flex items-center gap-2">
                        <RefreshCw className="w-4 h-4" />
                        تحديث
                      </button>
                    </div>
                  </div>
                </div>

                <div className="sketch-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-dark-800">
                        <tr>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الاسم</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">التواصل</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الدورة</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الباقة</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">المبلغ</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">التاريخ</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الحالة</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRegistrations.map(reg => (
                          <tr key={reg.id} className="border-b border-sketch-border/30 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-800/50">
                            <td className="py-3 px-4">
                              <span className="font-bold text-sketch-ink dark:text-white">{reg.name}</span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-col gap-1">
                                <span className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-1">
                                  <Mail className="w-3 h-3" /> {reg.email}
                                </span>
                                <span className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-1" dir="ltr">
                                  <Phone className="w-3 h-3" /> {reg.phone}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-sketch-ink dark:text-white">{reg.course}</td>
                            <td className="py-3 px-4 text-sketch-pencil dark:text-gray-300">{reg.plan}</td>
                            <td className="py-3 px-4 font-bold text-success-600">${reg.amount}</td>
                            <td className="py-3 px-4 text-sketch-pencil dark:text-gray-400 text-xs">{reg.date}</td>
                            <td className="py-3 px-4">{getStatusBadge(reg.status)}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1">
                                <button className="w-7 h-7 sketch-border-sm bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center hover:bg-primary-100 transition-all">
                                  <Eye className="w-3 h-3 text-primary-600" />
                                </button>
                                {reg.status === 'pending' && (
                                  <>
                                    <button className="w-7 h-7 sketch-border-sm bg-success-50 dark:bg-success-900/30 flex items-center justify-center hover:bg-success-100 transition-all">
                                      <CheckCircle className="w-3 h-3 text-success-600" />
                                    </button>
                                    <button className="w-7 h-7 sketch-border-sm bg-accent-50 dark:bg-accent-900/30 flex items-center justify-center hover:bg-accent-100 transition-all">
                                      <XCircle className="w-3 h-3 text-accent-600" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'courses' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { name: 'دورة المحادثة', icon: MessageCircle, students: 45, sessions: 12, price: 228, color: 'primary' },
                    { name: 'دورة IELTS', icon: Award, students: 32, sessions: 16, price: 275, color: 'success' },
                    { name: 'دورة التأسيس', icon: GraduationCap, students: 28, sessions: 12, price: 275, color: 'gold' },
                    { name: 'مقابلة السفارة', icon: Star, students: 18, sessions: 4, price: 34, color: 'accent' },
                  ].map((course, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className={`sketch-card p-4 ${colorClasses[course.color as keyof typeof colorClasses].bg}`}
                    >
                      <div className={`w-12 h-12 sketch-border-sm ${colorClasses[course.color as keyof typeof colorClasses].bg} flex items-center justify-center mb-3`}>
                        <course.icon className={`w-6 h-6 ${colorClasses[course.color as keyof typeof colorClasses].icon}`} />
                      </div>
                      <h3 className="font-bold text-sketch-ink dark:text-white mb-2">{course.name}</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">الطلاب</span>
                          <span className="font-bold text-sketch-ink dark:text-white">{course.students}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">الجلسات</span>
                          <span className="font-bold text-sketch-ink dark:text-white">{course.sessions}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">السعر</span>
                          <span className="font-bold text-success-600">${course.price}</span>
                        </div>
                      </div>
                      <button className="w-full mt-4 sketch-button-secondary text-sm py-2">
                        <Edit2 className="w-4 h-4" />
                        تعديل
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'reports' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <BarChart3 className="w-5 h-5 text-primary-500" />
                      الإيرادات الشهرية
                    </h3>
                    <div className="h-48 flex items-end justify-between gap-2 px-4">
                      {[65, 80, 45, 90, 70, 85, 95].map((h, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <div 
                            className="w-full bg-primary-500 sketch-border-sm transition-all hover:bg-primary-600"
                            style={{ height: `${h}%` }}
                          />
                          <span className="text-[10px] text-sketch-pencil dark:text-gray-400">
                            {['ين', 'فب', 'مار', 'أب', 'ماي', 'يون', 'يول'][i]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <TrendingUp className="w-5 h-5 text-success-500" />
                      إحصائيات سريعة
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'معدل القبول', value: '87%', color: 'success' },
                        { label: 'معدل الإكمال', value: '92%', color: 'primary' },
                        { label: 'رضا الطلاب', value: '4.8/5', color: 'gold' },
                        { label: 'معدل التجديد', value: '78%', color: 'accent' },
                      ].map((stat, i) => (
                        <div key={i} className={`p-3 sketch-border-sm ${colorClasses[stat.color as keyof typeof colorClasses].bg}`}>
                          <div className={`text-xl font-bold ${colorClasses[stat.color as keyof typeof colorClasses].text}`}>
                            {stat.value}
                          </div>
                          <div className="text-xs text-sketch-pencil dark:text-gray-400">{stat.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
