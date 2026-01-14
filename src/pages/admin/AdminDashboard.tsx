import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, DollarSign, BookOpen, TrendingUp, TrendingDown,
  UserPlus, CheckCircle, XCircle, Eye, Edit2, X, Save,
  BarChart3, PieChart, Activity, Bell, Search, Plus,
  Download, RefreshCw, Moon, Sun, Home, Trash2,
  GraduationCap, MessageCircle, Star, Award, Mail, Phone,
  Settings, Clock, FileText, AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import Logo from '../../components/ui/Logo';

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
  level?: string;
  studyTime?: string;
  notes?: string;
}

interface Notification {
  id: number;
  message: string;
  time: string;
  read: boolean;
  type: 'registration' | 'payment' | 'system';
}

const AdminDashboard: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'overview' | 'registrations' | 'courses' | 'reports' | 'settings'>('overview');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>([
    { id: 1, name: 'أحمد محمد', email: 'ahmad@email.com', phone: '+962791234567', course: 'محادثة', plan: 'فردي', status: 'pending', date: '2026-01-14', amount: 228, level: 'متوسط', studyTime: 'مساءً' },
    { id: 2, name: 'سارة علي', email: 'sara@email.com', phone: '+962799876543', course: 'IELTS', plan: 'ثنائي', status: 'approved', date: '2026-01-13', amount: 203, level: 'متقدم', studyTime: 'صباحاً' },
    { id: 3, name: 'محمد خالد', email: 'moh@email.com', phone: '+962785554433', course: 'تأسيس', plan: 'جماعي', status: 'approved', date: '2026-01-12', amount: 163, level: 'مبتدئ', studyTime: 'ظهراً' },
    { id: 4, name: 'ليلى أحمد', email: 'layla@email.com', phone: '+962777889900', course: 'محادثة', plan: 'فردي', status: 'rejected', date: '2026-01-11', amount: 228, level: 'أساسي', studyTime: 'مساءً', notes: 'لم يتم التواصل' },
    { id: 5, name: 'عمر حسن', email: 'omar@email.com', phone: '+962791112233', course: 'سفارة', plan: 'فردي', status: 'pending', date: '2026-01-10', amount: 34, level: 'متوسط', studyTime: 'صباحاً' },
    { id: 6, name: 'نور الدين', email: 'nour@email.com', phone: '+962795556677', course: 'محادثة', plan: 'ثنائي', status: 'pending', date: '2026-01-09', amount: 203, level: 'مبتدئ', studyTime: 'ليلاً' },
  ]);

  const [notifications] = useState<Notification[]>([
    { id: 1, message: 'تسجيل جديد: أحمد محمد - دورة المحادثة', time: 'منذ 5 دقائق', read: false, type: 'registration' },
    { id: 2, message: 'تم استلام دفعة جديدة: $228', time: 'منذ ساعة', read: false, type: 'payment' },
    { id: 3, message: 'تذكير: 3 تسجيلات بانتظار المراجعة', time: 'منذ 3 ساعات', read: true, type: 'system' },
  ]);

  const stats = [
    { title: 'إجمالي المسجلين', value: registrations.length, change: 12, icon: Users, color: 'primary' as const },
    { title: 'الإيرادات الشهرية', value: `$${registrations.filter(r => r.status === 'approved').reduce((a, b) => a + b.amount, 0).toLocaleString()}`, change: 8, icon: DollarSign, color: 'success' as const },
    { title: 'الدورات النشطة', value: 4, change: 0, icon: BookOpen, color: 'gold' as const },
    { title: 'بانتظار المراجعة', value: registrations.filter(r => r.status === 'pending').length, change: -2, icon: Clock, color: 'accent' as const },
  ];

  const courseStats = [
    { name: 'محادثة', students: registrations.filter(r => r.course === 'محادثة').length, sessions: 12, price: 228, color: 'bg-primary-500', icon: MessageCircle },
    { name: 'IELTS', students: registrations.filter(r => r.course === 'IELTS').length, sessions: 16, price: 275, color: 'bg-success-500', icon: Award },
    { name: 'تأسيس', students: registrations.filter(r => r.course === 'تأسيس').length, sessions: 12, price: 275, color: 'bg-gold-500', icon: GraduationCap },
    { name: 'سفارة', students: registrations.filter(r => r.course === 'سفارة').length, sessions: 4, price: 34, color: 'bg-accent-500', icon: Star },
  ];

  const handleStatusChange = (id: number, newStatus: 'approved' | 'rejected') => {
    setRegistrations(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    setSelectedRegistration(null);
  };

  const getStatusBadge = (status: Registration['status']) => {
    const styles = {
      pending: 'bg-gold-100 text-gold-700 border-gold-300 dark:bg-gold-900/30 dark:text-gold-400',
      approved: 'bg-success-100 text-success-700 border-success-300 dark:bg-success-900/30 dark:text-success-400',
      rejected: 'bg-accent-100 text-accent-700 border-accent-300 dark:bg-accent-900/30 dark:text-accent-400',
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

  const filteredRegistrations = registrations
    .filter(r => filterStatus === 'all' || r.status === filterStatus)
    .filter(r => searchQuery === '' || r.name.includes(searchQuery) || r.email.includes(searchQuery) || r.phone.includes(searchQuery));

  const unreadNotifications = notifications.filter(n => !n.read).length;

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
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-9 h-9 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all relative"
                >
                  <Bell className="w-4 h-4 text-sketch-ink dark:text-white" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {showNotifications && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute left-0 top-12 w-72 bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50"
                      >
                        <div className="p-3 border-b-2 border-dashed border-sketch-border dark:border-dark-600">
                          <h4 className="font-bold text-sketch-ink dark:text-white text-sm">الإشعارات</h4>
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.map(notif => (
                            <div key={notif.id} className={`p-3 border-b border-sketch-border/30 dark:border-dark-700 ${!notif.read ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
                              <p className="text-sm text-sketch-ink dark:text-white">{notif.message}</p>
                              <span className="text-xs text-sketch-pencil dark:text-gray-400">{notif.time}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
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
                { id: 'settings', label: 'الإعدادات', icon: Settings },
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
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
                        {stat.change !== 0 && (
                          <div className={`flex items-center gap-1 text-xs font-bold ${stat.change >= 0 ? 'text-success-600' : 'text-accent-600'}`}>
                            {stat.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(stat.change)}%
                          </div>
                        )}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-1">{stat.value}</h3>
                      <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">{stat.title}</p>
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
                      <button onClick={() => setActiveTab('registrations')} className="text-sm text-primary-500 hover:underline">عرض الكل</button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b-2 border-dashed border-sketch-border dark:border-dark-600">
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الاسم</th>
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium hidden sm:table-cell">الدورة</th>
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">المبلغ</th>
                            <th className="text-right py-2 text-sketch-pencil dark:text-gray-400 font-medium">الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {registrations.slice(0, 4).map(reg => (
                            <tr key={reg.id} className="border-b border-dashed border-sketch-border/50 dark:border-dark-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-800" onClick={() => setSelectedRegistration(reg)}>
                              <td className="py-3 text-sketch-ink dark:text-white font-medium">{reg.name}</td>
                              <td className="py-3 text-sketch-pencil dark:text-gray-300 hidden sm:table-cell">{reg.course}</td>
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
                            <div className={`h-full ${course.color}`} style={{ width: `${(course.students / 10) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t-2 border-dashed border-sketch-border dark:border-dark-600">
                      <div className="flex justify-between text-sm">
                        <span className="text-sketch-pencil dark:text-gray-400">إجمالي الإيرادات</span>
                        <span className="font-bold text-success-600">
                          ${registrations.filter(r => r.status === 'approved').reduce((a, b) => a + b.amount, 0).toLocaleString()}
                        </span>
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
                        <input
                          type="text"
                          placeholder="بحث بالاسم أو البريد..."
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          className="sketch-input pr-10 py-2 text-sm w-48"
                        />
                      </div>
                      <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}
                        className="sketch-input py-2 text-sm"
                      >
                        <option value="all">جميع الحالات ({registrations.length})</option>
                        <option value="pending">قيد المراجعة ({registrations.filter(r => r.status === 'pending').length})</option>
                        <option value="approved">مقبول ({registrations.filter(r => r.status === 'approved').length})</option>
                        <option value="rejected">مرفوض ({registrations.filter(r => r.status === 'rejected').length})</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="sketch-button-secondary text-sm py-2 px-3 flex items-center gap-2">
                        <Download className="w-4 h-4" />
                        <span className="hidden sm:inline">تصدير</span>
                      </button>
                      <button className="sketch-button text-sm py-2 px-3 flex items-center gap-2">
                        <RefreshCw className="w-4 h-4" />
                        <span className="hidden sm:inline">تحديث</span>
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
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium hidden md:table-cell">التواصل</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الدورة</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium hidden sm:table-cell">الباقة</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">المبلغ</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium hidden lg:table-cell">التاريخ</th>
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
                            <td className="py-3 px-4 hidden md:table-cell">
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
                            <td className="py-3 px-4 text-sketch-pencil dark:text-gray-300 hidden sm:table-cell">{reg.plan}</td>
                            <td className="py-3 px-4 font-bold text-success-600">${reg.amount}</td>
                            <td className="py-3 px-4 text-sketch-pencil dark:text-gray-400 text-xs hidden lg:table-cell">{reg.date}</td>
                            <td className="py-3 px-4">{getStatusBadge(reg.status)}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => setSelectedRegistration(reg)}
                                  className="w-7 h-7 sketch-border-sm bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center hover:bg-primary-100 transition-all"
                                  title="عرض التفاصيل"
                                >
                                  <Eye className="w-3 h-3 text-primary-600" />
                                </button>
                                {reg.status === 'pending' && (
                                  <>
                                    <button 
                                      onClick={() => handleStatusChange(reg.id, 'approved')}
                                      className="w-7 h-7 sketch-border-sm bg-success-50 dark:bg-success-900/30 flex items-center justify-center hover:bg-success-100 transition-all"
                                      title="قبول"
                                    >
                                      <CheckCircle className="w-3 h-3 text-success-600" />
                                    </button>
                                    <button 
                                      onClick={() => handleStatusChange(reg.id, 'rejected')}
                                      className="w-7 h-7 sketch-border-sm bg-accent-50 dark:bg-accent-900/30 flex items-center justify-center hover:bg-accent-100 transition-all"
                                      title="رفض"
                                    >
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
                  {filteredRegistrations.length === 0 && (
                    <div className="p-8 text-center text-sketch-pencil dark:text-gray-400">
                      <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>لا توجد تسجيلات مطابقة للبحث</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'courses' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {courseStats.map((course, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="sketch-card p-4"
                    >
                      <div className={`w-12 h-12 sketch-border-sm ${course.color.replace('bg-', 'bg-').replace('-500', '-100')} dark:bg-opacity-30 flex items-center justify-center mb-3`}>
                        <course.icon className={`w-6 h-6 ${course.color.replace('bg-', 'text-')}`} />
                      </div>
                      <h3 className="font-bold text-sketch-ink dark:text-white mb-2">دورة {course.name}</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">الطلاب المسجلين</span>
                          <span className="font-bold text-sketch-ink dark:text-white">{course.students}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">عدد الجلسات</span>
                          <span className="font-bold text-sketch-ink dark:text-white">{course.sessions}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">سعر الباقة الفردية</span>
                          <span className="font-bold text-success-600">${course.price}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button className="flex-1 sketch-button-secondary text-xs py-2 flex items-center justify-center gap-1">
                          <Edit2 className="w-3 h-3" />
                          تعديل
                        </button>
                        <button className="flex-1 sketch-button text-xs py-2 flex items-center justify-center gap-1">
                          <Eye className="w-3 h-3" />
                          عرض
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 sketch-card p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white">ملخص الدورات</h3>
                    <button className="sketch-button text-sm py-2 px-3 flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      إضافة دورة
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="p-4 sketch-border-sm bg-primary-50 dark:bg-primary-900/20">
                      <div className="text-2xl font-bold text-primary-600 mb-1">{courseStats.reduce((a, b) => a + b.students, 0)}</div>
                      <div className="text-sm text-sketch-pencil dark:text-gray-400">إجمالي الطلاب</div>
                    </div>
                    <div className="p-4 sketch-border-sm bg-success-50 dark:bg-success-900/20">
                      <div className="text-2xl font-bold text-success-600 mb-1">{courseStats.reduce((a, b) => a + b.sessions, 0)}</div>
                      <div className="text-sm text-sketch-pencil dark:text-gray-400">إجمالي الجلسات</div>
                    </div>
                    <div className="p-4 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
                      <div className="text-2xl font-bold text-gold-600 mb-1">4</div>
                      <div className="text-sm text-sketch-pencil dark:text-gray-400">الدورات النشطة</div>
                    </div>
                  </div>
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
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">${Math.round(h * 120)}</div>
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            transition={{ delay: i * 0.1, duration: 0.5 }}
                            className="w-full bg-primary-500 sketch-border-sm hover:bg-primary-600 transition-colors cursor-pointer"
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
                      إحصائيات الأداء
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'معدل القبول', value: `${Math.round((registrations.filter(r => r.status === 'approved').length / registrations.length) * 100)}%`, color: 'success' },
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

                  <div className="lg:col-span-2 sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5 text-gold-500" />
                      تقارير سريعة
                    </h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      {[
                        { title: 'تقرير التسجيلات', desc: 'جميع التسجيلات مع التفاصيل', icon: Users },
                        { title: 'تقرير الإيرادات', desc: 'ملخص الإيرادات الشهرية', icon: DollarSign },
                        { title: 'تقرير الدورات', desc: 'أداء كل دورة', icon: BookOpen },
                      ].map((report, i) => (
                        <button key={i} className="p-4 sketch-border-sm bg-white dark:bg-dark-800 hover:shadow-sketch transition-all text-right">
                          <report.icon className="w-8 h-8 text-primary-500 mb-2" />
                          <h4 className="font-bold text-sketch-ink dark:text-white mb-1">{report.title}</h4>
                          <p className="text-xs text-sketch-pencil dark:text-gray-400">{report.desc}</p>
                          <div className="flex items-center gap-1 mt-2 text-primary-500 text-sm">
                            <Download className="w-4 h-4" />
                            تحميل PDF
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <Settings className="w-5 h-5 text-primary-500" />
                      إعدادات عامة
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">اسم المنصة</label>
                        <input type="text" defaultValue="عربي مع إنجليزي" className="sketch-input w-full py-2" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">البريد الإلكتروني للتواصل</label>
                        <input type="email" defaultValue="info@arabicwithenglish.com" className="sketch-input w-full py-2" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رقم الواتساب</label>
                        <input type="tel" defaultValue="+962791234567" className="sketch-input w-full py-2" dir="ltr" />
                      </div>
                      <button className="sketch-button w-full py-2 flex items-center justify-center gap-2">
                        <Save className="w-4 h-4" />
                        حفظ التغييرات
                      </button>
                    </div>
                  </div>

                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <Bell className="w-5 h-5 text-gold-500" />
                      إعدادات الإشعارات
                    </h3>
                    <div className="space-y-3">
                      {[
                        { label: 'إشعار عند تسجيل جديد', checked: true },
                        { label: 'إشعار عند استلام دفعة', checked: true },
                        { label: 'تقرير يومي بالبريد', checked: false },
                        { label: 'تنبيهات النظام', checked: true },
                      ].map((item, i) => (
                        <label key={i} className="flex items-center justify-between p-3 sketch-border-sm bg-white dark:bg-dark-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-700">
                          <span className="text-sm text-sketch-ink dark:text-white">{item.label}</span>
                          <input type="checkbox" defaultChecked={item.checked} className="w-5 h-5 accent-primary-500" />
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-2 sketch-card p-4 bg-accent-50 dark:bg-accent-900/20 border-accent-300">
                    <h3 className="font-bold text-accent-700 dark:text-accent-400 flex items-center gap-2 mb-2">
                      <AlertCircle className="w-5 h-5" />
                      منطقة الخطر
                    </h3>
                    <p className="text-sm text-accent-600 dark:text-accent-400 mb-4">هذه الإجراءات لا يمكن التراجع عنها</p>
                    <div className="flex gap-3">
                      <button className="sketch-button-secondary text-sm py-2 px-4 border-accent-300 text-accent-600 hover:bg-accent-100">
                        <Trash2 className="w-4 h-4" />
                        مسح البيانات المؤقتة
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {selectedRegistration && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50"
                onClick={() => setSelectedRegistration(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50 overflow-y-auto max-h-[90vh]"
              >
                <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                  <h3 className="font-bold text-sketch-ink dark:text-white">تفاصيل التسجيل</h3>
                  <button onClick={() => setSelectedRegistration(null)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 sketch-border-sm flex items-center justify-center">
                      <Users className="w-6 h-6 text-primary-500" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sketch-ink dark:text-white">{selectedRegistration.name}</h4>
                      {getStatusBadge(selectedRegistration.status)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> البريد
                      </div>
                      <div className="text-sm text-sketch-ink dark:text-white break-all">{selectedRegistration.email}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> الهاتف
                      </div>
                      <div className="text-sm text-sketch-ink dark:text-white" dir="ltr">{selectedRegistration.phone}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> الدورة
                      </div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.course}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1">
                        <Users className="w-3 h-3" /> الباقة
                      </div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.plan}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1">
                        <GraduationCap className="w-3 h-3" /> المستوى
                      </div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.level || '-'}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> وقت الدراسة
                      </div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.studyTime || '-'}</div>
                    </div>
                  </div>

                  <div className="p-4 sketch-border-sm bg-success-50 dark:bg-success-900/20">
                    <div className="flex justify-between items-center">
                      <span className="text-sketch-pencil dark:text-gray-400">المبلغ الإجمالي</span>
                      <span className="text-2xl font-bold text-success-600">${selectedRegistration.amount}</span>
                    </div>
                  </div>

                  {selectedRegistration.notes && (
                    <div className="p-3 sketch-border-sm bg-accent-50 dark:bg-accent-900/20">
                      <div className="text-xs text-accent-600 dark:text-accent-400 mb-1">ملاحظات</div>
                      <div className="text-sm text-accent-700 dark:text-accent-300">{selectedRegistration.notes}</div>
                    </div>
                  )}

                  {selectedRegistration.status === 'pending' && (
                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={() => handleStatusChange(selectedRegistration.id, 'approved')}
                        className="flex-1 sketch-button bg-success-500 border-success-600 hover:bg-success-600 py-2 flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        قبول التسجيل
                      </button>
                      <button 
                        onClick={() => handleStatusChange(selectedRegistration.id, 'rejected')}
                        className="flex-1 sketch-button-secondary border-accent-300 text-accent-600 hover:bg-accent-50 py-2 flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        رفض
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminDashboard;
