import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, DollarSign, BookOpen, TrendingUp, TrendingDown,
  UserPlus, CheckCircle, XCircle, Eye, Edit2, X, Save,
  BarChart3, PieChart, Activity, Bell, Search, Plus,
  Download, RefreshCw, Moon, Sun, Home, Trash2,
  GraduationCap, Award, Mail, Phone,
  Settings, Clock, FileText, AlertCircle, Tag, Percent,
  CreditCard, Wallet, Copy, Lock, Unlock, UserX, UserCheck,
  Globe, Image, Palette, Database, Shield, Key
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
  paymentMethod?: string;
  couponUsed?: string;
}

interface Coupon {
  id: number;
  code: string;
  discount: number;
  type: 'percent' | 'fixed';
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  status: 'active' | 'expired' | 'disabled';
  minAmount?: number;
}

interface Payment {
  id: number;
  registrationId: number;
  studentName: string;
  amount: number;
  method: 'card' | 'wallet' | 'bank' | 'cash';
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  date: string;
  transactionId?: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'suspended' | 'pending';
  joinDate: string;
  lastActive: string;
  coursesEnrolled: number;
}

interface Notification {
  id: number;
  message: string;
  time: string;
  read: boolean;
  type: 'registration' | 'payment' | 'system' | 'coupon';
}

interface ActivityLog {
  id: number;
  action: string;
  user: string;
  target: string;
  date: string;
  type: 'registration' | 'payment' | 'coupon' | 'user' | 'system';
}

interface Course {
  id: number;
  name: string;
  description: string;
  sessions: number;
  duration: number;
  basePrice: number;
  status: 'active' | 'inactive' | 'draft';
  category: string;
  features: string[];
}

const AdminDashboard: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'overview' | 'registrations' | 'courses' | 'payments' | 'coupons' | 'users' | 'reports' | 'settings'>('overview');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [, setSelectedCoupon] = useState<Coupon | null>(null);
  const [, setSelectedPayment] = useState<Payment | null>(null);
  const [, setSelectedUser] = useState<User | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNewCouponModal, setShowNewCouponModal] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState<{show: boolean; action: string; target: string; onConfirm: () => void} | null>(null);
  const [settingsTab, setSettingsTab] = useState<'general' | 'payment' | 'notifications' | 'security' | 'branding'>('general');
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [registrations, setRegistrations] = useState<Registration[]>([
    { id: 1, name: 'أحمد محمد', email: 'ahmad@email.com', phone: '+962791234567', course: 'محادثة', plan: 'فردي', status: 'pending', date: '2026-01-14', amount: 228, level: 'متوسط', studyTime: 'مساءً', paymentMethod: 'card', couponUsed: 'PRELAUNCH40' },
    { id: 2, name: 'سارة علي', email: 'sara@email.com', phone: '+962799876543', course: 'IELTS', plan: 'ثنائي', status: 'approved', date: '2026-01-13', amount: 203, level: 'متقدم', studyTime: 'صباحاً', paymentMethod: 'wallet' },
    { id: 3, name: 'محمد خالد', email: 'moh@email.com', phone: '+962785554433', course: 'تأسيس', plan: 'جماعي', status: 'approved', date: '2026-01-12', amount: 163, level: 'مبتدئ', studyTime: 'ظهراً', paymentMethod: 'bank' },
    { id: 4, name: 'ليلى أحمد', email: 'layla@email.com', phone: '+962777889900', course: 'محادثة', plan: 'فردي', status: 'rejected', date: '2026-01-11', amount: 228, level: 'أساسي', studyTime: 'مساءً', notes: 'لم يتم التواصل', paymentMethod: 'cash' },
    { id: 5, name: 'عمر حسن', email: 'omar@email.com', phone: '+962791112233', course: 'سفارة', plan: 'فردي', status: 'pending', date: '2026-01-10', amount: 34, level: 'متوسط', studyTime: 'صباحاً', paymentMethod: 'card' },
    { id: 6, name: 'نور الدين', email: 'nour@email.com', phone: '+962795556677', course: 'محادثة', plan: 'ثنائي', status: 'pending', date: '2026-01-09', amount: 203, level: 'مبتدئ', studyTime: 'ليلاً', paymentMethod: 'wallet', couponUsed: 'WELCOME20' },
  ]);

  const [coupons, setCoupons] = useState<Coupon[]>([
    { id: 1, code: 'PRELAUNCH40', discount: 40, type: 'percent', usageLimit: 1000, usedCount: 156, expiryDate: '2026-03-01', status: 'active' },
    { id: 2, code: 'WELCOME20', discount: 20, type: 'percent', usageLimit: 500, usedCount: 89, expiryDate: '2026-06-30', status: 'active' },
    { id: 3, code: 'FRIEND15', discount: 15, type: 'percent', usageLimit: 200, usedCount: 45, expiryDate: '2026-12-31', status: 'active' },
    { id: 4, code: 'SUMMER50', discount: 50, type: 'fixed', usageLimit: 100, usedCount: 100, expiryDate: '2025-09-01', status: 'expired' },
    { id: 5, code: 'VIP25', discount: 25, type: 'percent', usageLimit: 50, usedCount: 12, expiryDate: '2026-12-31', status: 'disabled', minAmount: 200 },
  ]);

  const [payments, setPayments] = useState<Payment[]>([
    { id: 1, registrationId: 1, studentName: 'أحمد محمد', amount: 228, method: 'card', status: 'completed', date: '2026-01-14', transactionId: 'TXN001234' },
    { id: 2, registrationId: 2, studentName: 'سارة علي', amount: 203, method: 'wallet', status: 'completed', date: '2026-01-13', transactionId: 'TXN001235' },
    { id: 3, registrationId: 3, studentName: 'محمد خالد', amount: 163, method: 'bank', status: 'pending', date: '2026-01-12', transactionId: 'TXN001236' },
    { id: 4, registrationId: 4, studentName: 'ليلى أحمد', amount: 228, method: 'cash', status: 'failed', date: '2026-01-11' },
    { id: 5, registrationId: 5, studentName: 'عمر حسن', amount: 34, method: 'card', status: 'completed', date: '2026-01-10', transactionId: 'TXN001237' },
    { id: 6, registrationId: 2, studentName: 'سارة علي', amount: 50, method: 'wallet', status: 'refunded', date: '2026-01-08', transactionId: 'TXN001238' },
  ]);

  const [users, setUsers] = useState<User[]>([
    { id: 1, name: 'أحمد محمد', email: 'ahmad@email.com', phone: '+962791234567', role: 'student', status: 'active', joinDate: '2026-01-14', lastActive: '2026-01-14', coursesEnrolled: 1 },
    { id: 2, name: 'سارة علي', email: 'sara@email.com', phone: '+962799876543', role: 'student', status: 'active', joinDate: '2026-01-13', lastActive: '2026-01-14', coursesEnrolled: 2 },
    { id: 3, name: 'محمد خالد', email: 'moh@email.com', phone: '+962785554433', role: 'student', status: 'pending', joinDate: '2026-01-12', lastActive: '2026-01-12', coursesEnrolled: 1 },
    { id: 4, name: 'أستاذ كريم', email: 'karim@teacher.com', phone: '+962771234567', role: 'instructor', status: 'active', joinDate: '2025-06-01', lastActive: '2026-01-14', coursesEnrolled: 0 },
    { id: 5, name: 'مدير النظام', email: 'admin@platform.com', phone: '+962791111111', role: 'admin', status: 'active', joinDate: '2025-01-01', lastActive: '2026-01-14', coursesEnrolled: 0 },
    { id: 6, name: 'ليلى أحمد', email: 'layla@email.com', phone: '+962777889900', role: 'student', status: 'suspended', joinDate: '2026-01-11', lastActive: '2026-01-11', coursesEnrolled: 0 },
  ]);

  const [notifications] = useState<Notification[]>([
    { id: 1, message: 'تسجيل جديد: أحمد محمد - دورة المحادثة', time: 'منذ 5 دقائق', read: false, type: 'registration' },
    { id: 2, message: 'تم استلام دفعة جديدة: $228', time: 'منذ ساعة', read: false, type: 'payment' },
    { id: 3, message: 'تذكير: 3 تسجيلات بانتظار المراجعة', time: 'منذ 3 ساعات', read: true, type: 'system' },
    { id: 4, message: 'كوبون PRELAUNCH40 تم استخدامه 150 مرة', time: 'منذ يوم', read: true, type: 'coupon' },
  ]);

  const [activityLogs] = useState<ActivityLog[]>([
    { id: 1, action: 'قبول تسجيل', user: 'مدير النظام', target: 'سارة علي', date: '2026-01-14 10:30', type: 'registration' },
    { id: 2, action: 'استلام دفعة', user: 'النظام', target: '$228 - أحمد محمد', date: '2026-01-14 10:25', type: 'payment' },
    { id: 3, action: 'إنشاء كوبون', user: 'مدير النظام', target: 'VIP25', date: '2026-01-13 15:00', type: 'coupon' },
    { id: 4, action: 'تعليق حساب', user: 'مدير النظام', target: 'ليلى أحمد', date: '2026-01-12 09:45', type: 'user' },
    { id: 5, action: 'تحديث إعدادات', user: 'مدير النظام', target: 'إعدادات الدفع', date: '2026-01-11 14:20', type: 'system' },
  ]);

  const [newCoupon, setNewCoupon] = useState<Partial<Coupon>>({
    code: '', discount: 10, type: 'percent', usageLimit: 100, expiryDate: '', status: 'active'
  });

  const [courses, setCourses] = useState<Course[]>([
    { id: 1, name: 'المحادثة', description: 'كسر حاجز الخوف والخجل عند التحدث', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: ['كسر حاجز الخوف والخجل', 'تمارين تطبيقية ولعب أدوار', 'تصحيح فوري للأخطاء', '3 مستويات تدريجية'] },
    { id: 2, name: 'التأسيس', description: 'بناء أساس قوي للمبتدئين تماماً', sessions: 15, duration: 40, basePrice: 458, status: 'active', category: 'foundation', features: ['بناء أساس قوي', 'تكوين الجمل والنطق الصحيح', 'الاستماع والفهم السريع', 'تدريبات تطبيقية'] },
    { id: 3, name: 'IELTS', description: 'اجتياز قسم المحادثة بثقة', sessions: 15, duration: 40, basePrice: 458, status: 'active', category: 'exam', features: ['تدريب على Part 1, 2, 3', 'محاكاة واقعية للاختبار', 'تصحيح فوري وتحسين النطق', 'تعابير متقدمة'] },
    { id: 4, name: 'الأطفال', description: 'لهجة أمريكية وطلاقة', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'kids', features: ['تطوير لهجة أمريكية', 'زيادة الطلاقة والشجاعة', 'تحسين المخزون اللغوي', 'اهتمام شخصي'] },
    { id: 5, name: 'مقابلة السفارة', description: 'تدريب عملي للمقابلة', sessions: 1, duration: 50, basePrice: 56, status: 'active', category: 'embassy', features: ['التعريف عن النفس', 'شرح المستندات', 'نبرة الصوت ولغة الجسد', 'إجابات نموذجية'] },
  ]);

  const [newCourse, setNewCourse] = useState<Partial<Course>>({
    name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: []
  });

  const [newFeature, setNewFeature] = useState('');

  const stats = [
    { title: 'إجمالي المسجلين', value: registrations.length, change: 12, icon: Users, color: 'primary' as const },
    { title: 'الإيرادات الشهرية', value: `$${payments.filter(p => p.status === 'completed').reduce((a, b) => a + b.amount, 0).toLocaleString()}`, change: 8, icon: DollarSign, color: 'success' as const },
    { title: 'الكوبونات النشطة', value: coupons.filter(c => c.status === 'active').length, change: 0, icon: Tag, color: 'gold' as const },
    { title: 'بانتظار المراجعة', value: registrations.filter(r => r.status === 'pending').length, change: -2, icon: Clock, color: 'accent' as const },
  ];


  const handleStatusChange = (id: number, newStatus: 'approved' | 'rejected') => {
    setRegistrations(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    setSelectedRegistration(null);
  };

  const handleCouponStatusChange = (id: number, newStatus: 'active' | 'disabled') => {
    setCoupons(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
  };

  const handleUserStatusChange = (id: number, newStatus: 'active' | 'suspended') => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
    setSelectedUser(null);
  };

  const handlePaymentStatusChange = (id: number, newStatus: 'completed' | 'refunded') => {
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
    setSelectedPayment(null);
  };

  const handleCreateCoupon = () => {
    if (newCoupon.code && newCoupon.discount && newCoupon.expiryDate) {
      const coupon: Coupon = {
        id: coupons.length + 1,
        code: newCoupon.code.toUpperCase(),
        discount: newCoupon.discount,
        type: newCoupon.type || 'percent',
        usageLimit: newCoupon.usageLimit || 100,
        usedCount: 0,
        expiryDate: newCoupon.expiryDate,
        status: 'active',
        minAmount: newCoupon.minAmount
      };
      setCoupons(prev => [coupon, ...prev]);
      setShowNewCouponModal(false);
      setNewCoupon({ code: '', discount: 10, type: 'percent', usageLimit: 100, expiryDate: '', status: 'active' });
    }
  };

  const handleDeleteCoupon = (id: number) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
  };

  const handleSaveCourse = () => {
    if (newCourse.name && newCourse.description && newCourse.basePrice) {
      if (editingCourse) {
        setCourses(prev => prev.map(c => c.id === editingCourse.id ? {
          ...c,
          name: newCourse.name || c.name,
          description: newCourse.description || c.description,
          sessions: newCourse.sessions || c.sessions,
          duration: newCourse.duration || c.duration,
          basePrice: newCourse.basePrice || c.basePrice,
          status: newCourse.status || c.status,
          category: newCourse.category || c.category,
          features: newCourse.features || c.features,
        } : c));
      } else {
        const course: Course = {
          id: courses.length + 1,
          name: newCourse.name,
          description: newCourse.description,
          sessions: newCourse.sessions || 12,
          duration: newCourse.duration || 40,
          basePrice: newCourse.basePrice,
          status: (newCourse.status as 'active' | 'inactive' | 'draft') || 'active',
          category: newCourse.category || 'conversation',
          features: newCourse.features || [],
        };
        setCourses(prev => [...prev, course]);
      }
      setShowCourseModal(false);
      setEditingCourse(null);
      setNewCourse({ name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: [] });
    }
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setNewCourse({
      name: course.name,
      description: course.description,
      sessions: course.sessions,
      duration: course.duration,
      basePrice: course.basePrice,
      status: course.status,
      category: course.category,
      features: [...course.features],
    });
    setShowCourseModal(true);
  };

  const handleDeleteCourse = (id: number) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  const handleCourseStatusChange = (id: number, newStatus: 'active' | 'inactive') => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setNewCourse(prev => ({ ...prev, features: [...(prev.features || []), newFeature.trim()] }));
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    setNewCourse(prev => ({ ...prev, features: (prev.features || []).filter((_, i) => i !== index) }));
  };

  const getStatusBadge = (status: string, _type: 'registration' | 'payment' | 'coupon' | 'user' = 'registration') => {
    const styles: Record<string, string> = {
      pending: 'bg-gold-100 text-gold-700 border-gold-300 dark:bg-gold-900/30 dark:text-gold-400',
      approved: 'bg-success-100 text-success-700 border-success-300 dark:bg-success-900/30 dark:text-success-400',
      rejected: 'bg-accent-100 text-accent-700 border-accent-300 dark:bg-accent-900/30 dark:text-accent-400',
      completed: 'bg-success-100 text-success-700 border-success-300 dark:bg-success-900/30 dark:text-success-400',
      failed: 'bg-accent-100 text-accent-700 border-accent-300 dark:bg-accent-900/30 dark:text-accent-400',
      refunded: 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-900/30 dark:text-gray-400',
      active: 'bg-success-100 text-success-700 border-success-300 dark:bg-success-900/30 dark:text-success-400',
      expired: 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-900/30 dark:text-gray-400',
      disabled: 'bg-accent-100 text-accent-700 border-accent-300 dark:bg-accent-900/30 dark:text-accent-400',
      suspended: 'bg-accent-100 text-accent-700 border-accent-300 dark:bg-accent-900/30 dark:text-accent-400',
    };
    const labels: Record<string, string> = {
      pending: 'قيد المراجعة',
      approved: 'مقبول',
      rejected: 'مرفوض',
      completed: 'مكتمل',
      failed: 'فشل',
      refunded: 'مسترد',
      active: 'نشط',
      expired: 'منتهي',
      disabled: 'معطل',
      suspended: 'معلق',
    };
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

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'card': return <CreditCard className="w-4 h-4" />;
      case 'wallet': return <Wallet className="w-4 h-4" />;
      case 'bank': return <DollarSign className="w-4 h-4" />;
      case 'cash': return <DollarSign className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Shield className="w-4 h-4 text-accent-500" />;
      case 'instructor': return <GraduationCap className="w-4 h-4 text-gold-500" />;
      default: return <Users className="w-4 h-4 text-primary-500" />;
    }
  };

  const filteredRegistrations = registrations
    .filter(r => filterStatus === 'all' || r.status === filterStatus)
    .filter(r => searchQuery === '' || r.name.includes(searchQuery) || r.email.includes(searchQuery) || r.phone.includes(searchQuery));

  const filteredPayments = payments
    .filter(p => filterStatus === 'all' || p.status === filterStatus)
    .filter(p => searchQuery === '' || p.studentName.includes(searchQuery) || p.transactionId?.includes(searchQuery));

  const filteredCoupons = coupons
    .filter(c => filterStatus === 'all' || c.status === filterStatus)
    .filter(c => searchQuery === '' || c.code.toLowerCase().includes(searchQuery.toLowerCase()));

  const filteredUsers = users
    .filter(u => filterStatus === 'all' || u.status === filterStatus || u.role === filterStatus)
    .filter(u => searchQuery === '' || u.name.includes(searchQuery) || u.email.includes(searchQuery));

  const unreadNotifications = notifications.filter(n => !n.read).length;

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: BarChart3 },
    { id: 'registrations', label: 'التسجيلات', icon: UserPlus },
    { id: 'payments', label: 'المدفوعات', icon: CreditCard },
    { id: 'coupons', label: 'الكوبونات', icon: Tag },
    { id: 'users', label: 'المستخدمين', icon: Users },
    { id: 'courses', label: 'الدورات', icon: BookOpen },
    { id: 'reports', label: 'التقارير', icon: PieChart },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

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
                <span className="text-xs text-sketch-pencil dark:text-gray-400 block">SaaS Admin</span>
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
                        className="absolute left-0 top-12 w-80 bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50"
                      >
                        <div className="p-3 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                          <h4 className="font-bold text-sketch-ink dark:text-white text-sm">الإشعارات</h4>
                          <span className="text-xs text-primary-500">{unreadNotifications} جديد</span>
                        </div>
                        <div className="max-h-72 overflow-y-auto">
                          {notifications.map(notif => (
                            <div key={notif.id} className={`p-3 border-b border-sketch-border/30 dark:border-dark-700 ${!notif.read ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
                              <div className="flex items-start gap-2">
                                <div className={`w-2 h-2 mt-1.5 rounded-full ${!notif.read ? 'bg-primary-500' : 'bg-gray-300'}`} />
                                <div className="flex-1">
                                  <p className="text-sm text-sketch-ink dark:text-white">{notif.message}</p>
                                  <span className="text-xs text-sketch-pencil dark:text-gray-400">{notif.time}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="p-2 border-t border-sketch-border/30 dark:border-dark-700">
                          <button className="w-full text-center text-sm text-primary-500 hover:underline py-1">
                            عرض جميع الإشعارات
                          </button>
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
            <div className="flex flex-wrap gap-1 mb-6 bg-white dark:bg-dark-800 sketch-border p-1.5 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id as typeof activeTab); setFilterStatus('all'); setSearchQuery(''); }}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-bold transition-all whitespace-nowrap ${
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

                <div className="grid lg:grid-cols-3 gap-6 mb-6">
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
                      <Clock className="w-5 h-5 text-gold-500" />
                      سجل النشاطات
                    </h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {activityLogs.map(log => (
                        <div key={log.id} className="flex items-start gap-2 p-2 sketch-border-sm bg-gray-50 dark:bg-dark-700/50">
                          <div className={`w-2 h-2 mt-1.5 rounded-full ${
                            log.type === 'payment' ? 'bg-success-500' :
                            log.type === 'registration' ? 'bg-primary-500' :
                            log.type === 'coupon' ? 'bg-gold-500' :
                            log.type === 'user' ? 'bg-accent-500' : 'bg-gray-400'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-sketch-ink dark:text-white truncate">{log.action}: {log.target}</p>
                            <p className="text-xs text-sketch-pencil dark:text-gray-400">{log.user} • {log.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <Tag className="w-5 h-5 text-gold-500" />
                      الكوبونات الأكثر استخداماً
                    </h3>
                    <div className="space-y-3">
                      {coupons.filter(c => c.status === 'active').slice(0, 3).map(coupon => (
                        <div key={coupon.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700/50">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gold-100 dark:bg-gold-900/30 sketch-border-sm flex items-center justify-center">
                              <Percent className="w-5 h-5 text-gold-600" />
                            </div>
                            <div>
                              <span className="font-bold text-sketch-ink dark:text-white font-mono">{coupon.code}</span>
                              <div className="text-xs text-sketch-pencil dark:text-gray-400">
                                {coupon.type === 'percent' ? `${coupon.discount}%` : `$${coupon.discount}`} خصم
                              </div>
                            </div>
                          </div>
                          <div className="text-left">
                            <div className="text-sm font-bold text-sketch-ink dark:text-white">{coupon.usedCount}/{coupon.usageLimit}</div>
                            <div className="w-16 h-1.5 bg-gray-200 dark:bg-dark-600 sketch-border-sm overflow-hidden">
                              <div className="h-full bg-gold-500" style={{ width: `${(coupon.usedCount / coupon.usageLimit) * 100}%` }} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <CreditCard className="w-5 h-5 text-success-500" />
                      آخر المدفوعات
                    </h3>
                    <div className="space-y-3">
                      {payments.slice(0, 4).map(payment => (
                        <div key={payment.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700/50">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 sketch-border-sm flex items-center justify-center ${
                              payment.status === 'completed' ? 'bg-success-100 dark:bg-success-900/30' :
                              payment.status === 'pending' ? 'bg-gold-100 dark:bg-gold-900/30' :
                              'bg-accent-100 dark:bg-accent-900/30'
                            }`}>
                              {getPaymentMethodIcon(payment.method)}
                            </div>
                            <div>
                              <span className="text-sm font-medium text-sketch-ink dark:text-white">{payment.studentName}</span>
                              <div className="text-xs text-sketch-pencil dark:text-gray-400">{payment.date}</div>
                            </div>
                          </div>
                          <div className="text-left">
                            <div className={`text-sm font-bold ${payment.status === 'completed' ? 'text-success-600' : payment.status === 'refunded' ? 'text-gray-500' : 'text-accent-600'}`}>
                              {payment.status === 'refunded' ? '-' : '+'}${payment.amount}
                            </div>
                            {getStatusBadge(payment.status, 'payment')}
                          </div>
                        </div>
                      ))}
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
                        onChange={e => setFilterStatus(e.target.value)}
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
                              {reg.couponUsed && <span className="block text-xs text-gold-600"><Tag className="w-3 h-3 inline" /> {reg.couponUsed}</span>}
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

            {activeTab === 'payments' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {[
                    { title: 'إجمالي المحصل', value: `$${payments.filter(p => p.status === 'completed').reduce((a, b) => a + b.amount, 0)}`, icon: DollarSign, color: 'success' },
                    { title: 'مدفوعات معلقة', value: payments.filter(p => p.status === 'pending').length, icon: Clock, color: 'gold' },
                    { title: 'مدفوعات فاشلة', value: payments.filter(p => p.status === 'failed').length, icon: XCircle, color: 'accent' },
                    { title: 'مبالغ مستردة', value: `$${payments.filter(p => p.status === 'refunded').reduce((a, b) => a + b.amount, 0)}`, icon: RefreshCw, color: 'primary' },
                  ].map((stat, i) => (
                    <div key={i} className={`sketch-card p-4 ${colorClasses[stat.color as keyof typeof colorClasses].bg}`}>
                      <stat.icon className={`w-6 h-6 mb-2 ${colorClasses[stat.color as keyof typeof colorClasses].icon}`} />
                      <div className="text-xl font-bold text-sketch-ink dark:text-white">{stat.value}</div>
                      <div className="text-xs text-sketch-pencil dark:text-gray-400">{stat.title}</div>
                    </div>
                  ))}
                </div>

                <div className="sketch-card p-4 mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
                        <input
                          type="text"
                          placeholder="بحث بالاسم أو رقم العملية..."
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          className="sketch-input pr-10 py-2 text-sm w-56"
                        />
                      </div>
                      <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                        className="sketch-input py-2 text-sm"
                      >
                        <option value="all">جميع الحالات</option>
                        <option value="completed">مكتمل</option>
                        <option value="pending">معلق</option>
                        <option value="failed">فشل</option>
                        <option value="refunded">مسترد</option>
                      </select>
                    </div>
                    <button className="sketch-button-secondary text-sm py-2 px-3 flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      تصدير
                    </button>
                  </div>
                </div>

                <div className="sketch-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-dark-800">
                        <tr>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">رقم العملية</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الطالب</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">المبلغ</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium hidden sm:table-cell">طريقة الدفع</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium hidden md:table-cell">التاريخ</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الحالة</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPayments.map(payment => (
                          <tr key={payment.id} className="border-b border-sketch-border/30 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-800/50">
                            <td className="py-3 px-4 font-mono text-xs text-sketch-ink dark:text-white">
                              {payment.transactionId || '-'}
                            </td>
                            <td className="py-3 px-4 font-medium text-sketch-ink dark:text-white">{payment.studentName}</td>
                            <td className={`py-3 px-4 font-bold ${payment.status === 'refunded' ? 'text-gray-500' : 'text-success-600'}`}>
                              ${payment.amount}
                            </td>
                            <td className="py-3 px-4 hidden sm:table-cell">
                              <div className="flex items-center gap-2 text-sketch-pencil dark:text-gray-400">
                                {getPaymentMethodIcon(payment.method)}
                                <span className="text-xs capitalize">{payment.method}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-sketch-pencil dark:text-gray-400 hidden md:table-cell">{payment.date}</td>
                            <td className="py-3 px-4">{getStatusBadge(payment.status, 'payment')}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => setSelectedPayment(payment)}
                                  className="w-7 h-7 sketch-border-sm bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center hover:bg-primary-100"
                                  title="عرض"
                                >
                                  <Eye className="w-3 h-3 text-primary-600" />
                                </button>
                                {payment.status === 'completed' && (
                                  <button 
                                    onClick={() => handlePaymentStatusChange(payment.id, 'refunded')}
                                    className="w-7 h-7 sketch-border-sm bg-gray-50 dark:bg-gray-900/30 flex items-center justify-center hover:bg-gray-100"
                                    title="استرداد"
                                  >
                                    <RefreshCw className="w-3 h-3 text-gray-600" />
                                  </button>
                                )}
                                {payment.status === 'pending' && (
                                  <button 
                                    onClick={() => handlePaymentStatusChange(payment.id, 'completed')}
                                    className="w-7 h-7 sketch-border-sm bg-success-50 dark:bg-success-900/30 flex items-center justify-center hover:bg-success-100"
                                    title="تأكيد"
                                  >
                                    <CheckCircle className="w-3 h-3 text-success-600" />
                                  </button>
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

            {activeTab === 'coupons' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="sketch-card p-4 mb-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
                        <input
                          type="text"
                          placeholder="بحث بكود الكوبون..."
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          className="sketch-input pr-10 py-2 text-sm w-48"
                        />
                      </div>
                      <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                        className="sketch-input py-2 text-sm"
                      >
                        <option value="all">جميع الحالات</option>
                        <option value="active">نشط</option>
                        <option value="expired">منتهي</option>
                        <option value="disabled">معطل</option>
                      </select>
                    </div>
                    <button 
                      onClick={() => setShowNewCouponModal(true)}
                      className="sketch-button text-sm py-2 px-3 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      إنشاء كوبون
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCoupons.map(coupon => (
                    <motion.div
                      key={coupon.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="sketch-card p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-10 h-10 sketch-border-sm flex items-center justify-center ${
                            coupon.status === 'active' ? 'bg-success-100 dark:bg-success-900/30' :
                            coupon.status === 'expired' ? 'bg-gray-100 dark:bg-gray-900/30' :
                            'bg-accent-100 dark:bg-accent-900/30'
                          }`}>
                            <Tag className={`w-5 h-5 ${
                              coupon.status === 'active' ? 'text-success-600' :
                              coupon.status === 'expired' ? 'text-gray-600' : 'text-accent-600'
                            }`} />
                          </div>
                          <div>
                            <span className="font-bold text-sketch-ink dark:text-white font-mono text-lg">{coupon.code}</span>
                            {getStatusBadge(coupon.status, 'coupon')}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {coupon.status === 'active' ? (
                            <button 
                              onClick={() => handleCouponStatusChange(coupon.id, 'disabled')}
                              className="w-7 h-7 sketch-border-sm bg-accent-50 flex items-center justify-center hover:bg-accent-100"
                              title="تعطيل"
                            >
                              <Lock className="w-3 h-3 text-accent-600" />
                            </button>
                          ) : coupon.status === 'disabled' && (
                            <button 
                              onClick={() => handleCouponStatusChange(coupon.id, 'active')}
                              className="w-7 h-7 sketch-border-sm bg-success-50 flex items-center justify-center hover:bg-success-100"
                              title="تفعيل"
                            >
                              <Unlock className="w-3 h-3 text-success-600" />
                            </button>
                          )}
                          <button 
                            onClick={() => navigator.clipboard.writeText(coupon.code)}
                            className="w-7 h-7 sketch-border-sm bg-gray-50 flex items-center justify-center hover:bg-gray-100"
                            title="نسخ"
                          >
                            <Copy className="w-3 h-3 text-gray-600" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between items-center p-2 bg-gold-50 dark:bg-gold-900/20 sketch-border-sm">
                          <span className="text-sketch-pencil dark:text-gray-400">قيمة الخصم</span>
                          <span className="font-bold text-gold-600 text-lg">
                            {coupon.type === 'percent' ? `${coupon.discount}%` : `$${coupon.discount}`}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">الاستخدام</span>
                          <span className="font-bold text-sketch-ink dark:text-white">{coupon.usedCount} / {coupon.usageLimit}</span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-dark-700 sketch-border-sm overflow-hidden">
                          <div className={`h-full ${coupon.usedCount >= coupon.usageLimit ? 'bg-accent-500' : 'bg-primary-500'}`} 
                            style={{ width: `${Math.min((coupon.usedCount / coupon.usageLimit) * 100, 100)}%` }} />
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-sketch-pencil dark:text-gray-400">تاريخ الانتهاء</span>
                          <span className={`font-medium ${new Date(coupon.expiryDate) < new Date() ? 'text-accent-600' : 'text-sketch-ink dark:text-white'}`}>
                            {coupon.expiryDate}
                          </span>
                        </div>
                        {coupon.minAmount && (
                          <div className="flex justify-between text-xs">
                            <span className="text-sketch-pencil dark:text-gray-400">الحد الأدنى</span>
                            <span className="font-medium text-sketch-ink dark:text-white">${coupon.minAmount}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 mt-4 pt-3 border-t border-dashed border-sketch-border dark:border-dark-600">
                        <button 
                          onClick={() => setSelectedCoupon(coupon)}
                          className="flex-1 sketch-button-secondary text-xs py-2 flex items-center justify-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          تفاصيل
                        </button>
                        <button 
                          onClick={() => setShowConfirmDialog({
                            show: true,
                            action: 'حذف الكوبون',
                            target: coupon.code,
                            onConfirm: () => { handleDeleteCoupon(coupon.id); setShowConfirmDialog(null); }
                          })}
                          className="w-9 sketch-button-secondary text-xs py-2 flex items-center justify-center border-accent-300 text-accent-600 hover:bg-accent-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {[
                    { title: 'إجمالي المستخدمين', value: users.length, icon: Users, color: 'primary' },
                    { title: 'الطلاب', value: users.filter(u => u.role === 'student').length, icon: GraduationCap, color: 'success' },
                    { title: 'المدرسين', value: users.filter(u => u.role === 'instructor').length, icon: Award, color: 'gold' },
                    { title: 'حسابات معلقة', value: users.filter(u => u.status === 'suspended').length, icon: UserX, color: 'accent' },
                  ].map((stat, i) => (
                    <div key={i} className={`sketch-card p-4 ${colorClasses[stat.color as keyof typeof colorClasses].bg}`}>
                      <stat.icon className={`w-6 h-6 mb-2 ${colorClasses[stat.color as keyof typeof colorClasses].icon}`} />
                      <div className="text-xl font-bold text-sketch-ink dark:text-white">{stat.value}</div>
                      <div className="text-xs text-sketch-pencil dark:text-gray-400">{stat.title}</div>
                    </div>
                  ))}
                </div>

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
                        onChange={e => setFilterStatus(e.target.value)}
                        className="sketch-input py-2 text-sm"
                      >
                        <option value="all">الكل</option>
                        <option value="student">الطلاب</option>
                        <option value="instructor">المدرسين</option>
                        <option value="admin">المدراء</option>
                        <option value="active">نشط</option>
                        <option value="suspended">معلق</option>
                      </select>
                    </div>
                    <button className="sketch-button-secondary text-sm py-2 px-3 flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      تصدير
                    </button>
                  </div>
                </div>

                <div className="sketch-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-dark-800">
                        <tr>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">المستخدم</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium hidden md:table-cell">التواصل</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الدور</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium hidden sm:table-cell">تاريخ الانضمام</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">الحالة</th>
                          <th className="text-right py-3 px-4 text-sketch-pencil dark:text-gray-400 font-medium">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map(user => (
                          <tr key={user.id} className="border-b border-sketch-border/30 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-800/50">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 sketch-border-sm flex items-center justify-center">
                                  {getRoleIcon(user.role)}
                                </div>
                                <span className="font-bold text-sketch-ink dark:text-white">{user.name}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 hidden md:table-cell">
                              <div className="flex flex-col gap-1">
                                <span className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-1">
                                  <Mail className="w-3 h-3" /> {user.email}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`text-xs font-medium px-2 py-1 sketch-border-sm ${
                                user.role === 'admin' ? 'bg-accent-100 text-accent-700' :
                                user.role === 'instructor' ? 'bg-gold-100 text-gold-700' :
                                'bg-primary-100 text-primary-700'
                              }`}>
                                {user.role === 'admin' ? 'مدير' : user.role === 'instructor' ? 'مدرس' : 'طالب'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs text-sketch-pencil dark:text-gray-400 hidden sm:table-cell">{user.joinDate}</td>
                            <td className="py-3 px-4">{getStatusBadge(user.status, 'user')}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={() => setSelectedUser(user)}
                                  className="w-7 h-7 sketch-border-sm bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center hover:bg-primary-100"
                                  title="عرض"
                                >
                                  <Eye className="w-3 h-3 text-primary-600" />
                                </button>
                                {user.role !== 'admin' && (
                                  user.status === 'active' ? (
                                    <button 
                                      onClick={() => handleUserStatusChange(user.id, 'suspended')}
                                      className="w-7 h-7 sketch-border-sm bg-accent-50 dark:bg-accent-900/30 flex items-center justify-center hover:bg-accent-100"
                                      title="تعليق"
                                    >
                                      <UserX className="w-3 h-3 text-accent-600" />
                                    </button>
                                  ) : (
                                    <button 
                                      onClick={() => handleUserStatusChange(user.id, 'active')}
                                      className="w-7 h-7 sketch-border-sm bg-success-50 dark:bg-success-900/30 flex items-center justify-center hover:bg-success-100"
                                      title="تفعيل"
                                    >
                                      <UserCheck className="w-3 h-3 text-success-600" />
                                    </button>
                                  )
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
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-primary-500" />
                    إدارة الدورات
                  </h2>
                  <button 
                    onClick={() => { setEditingCourse(null); setNewCourse({ name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: [] }); setShowCourseModal(true); }}
                    className="sketch-button-primary text-sm py-2 px-4 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    إضافة دورة جديدة
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {courses.map((course, i) => (
                    <motion.div
                      key={course.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="sketch-card p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 sketch-border-sm bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-primary-500" />
                          </div>
                          <div>
                            <h3 className="font-bold text-sketch-ink dark:text-white">{course.name}</h3>
                            <p className="text-xs text-sketch-pencil dark:text-gray-400">{course.description}</p>
                          </div>
                        </div>
                        {getStatusBadge(course.status)}
                      </div>
                      
                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">الجلسات</span>
                          <span className="font-bold text-sketch-ink dark:text-white">{course.sessions} جلسة</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">المدة</span>
                          <span className="font-bold text-sketch-ink dark:text-white">{course.duration} دقيقة</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sketch-pencil dark:text-gray-400">السعر</span>
                          <span className="font-bold text-success-600">${course.basePrice}</span>
                        </div>
                      </div>

                      {course.features.length > 0 && (
                        <div className="mb-4 p-2 bg-gray-50 dark:bg-gray-800 sketch-border-sm">
                          <div className="text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1">المميزات:</div>
                          <ul className="text-xs space-y-1">
                            {course.features.slice(0, 3).map((f, idx) => (
                              <li key={idx} className="flex items-center gap-1 text-sketch-ink dark:text-gray-300">
                                <CheckCircle className="w-3 h-3 text-success-500" />
                                {f}
                              </li>
                            ))}
                            {course.features.length > 3 && (
                              <li className="text-primary-500">+{course.features.length - 3} المزيد</li>
                            )}
                          </ul>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleEditCourse(course)}
                          className="flex-1 sketch-button-secondary text-xs py-2 flex items-center justify-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          تعديل
                        </button>
                        <button 
                          onClick={() => handleCourseStatusChange(course.id, course.status === 'active' ? 'inactive' : 'active')}
                          className={`flex-1 text-xs py-2 flex items-center justify-center gap-1 sketch-border-sm ${course.status === 'active' ? 'bg-gold-50 text-gold-700 hover:bg-gold-100' : 'bg-success-50 text-success-700 hover:bg-success-100'}`}
                        >
                          {course.status === 'active' ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          {course.status === 'active' ? 'تعطيل' : 'تفعيل'}
                        </button>
                        <button 
                          onClick={() => setShowConfirmDialog({ show: true, action: 'حذف', target: course.name, onConfirm: () => { handleDeleteCourse(course.id); setShowConfirmDialog(null); } })}
                          className="w-9 h-9 sketch-border-sm bg-accent-50 dark:bg-accent-900/30 flex items-center justify-center hover:bg-accent-100"
                        >
                          <Trash2 className="w-4 h-4 text-accent-600" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="sketch-card p-4">
                  <h3 className="font-bold text-sketch-ink dark:text-white mb-4">ملخص الدورات</h3>
                  <div className="grid sm:grid-cols-4 gap-4">
                    <div className="p-4 sketch-border-sm bg-primary-50 dark:bg-primary-900/20">
                      <div className="text-2xl font-bold text-primary-600 mb-1">{courses.length}</div>
                      <div className="text-sm text-sketch-pencil dark:text-gray-400">إجمالي الدورات</div>
                    </div>
                    <div className="p-4 sketch-border-sm bg-success-50 dark:bg-success-900/20">
                      <div className="text-2xl font-bold text-success-600 mb-1">{courses.filter(c => c.status === 'active').length}</div>
                      <div className="text-sm text-sketch-pencil dark:text-gray-400">الدورات النشطة</div>
                    </div>
                    <div className="p-4 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
                      <div className="text-2xl font-bold text-gold-600 mb-1">{courses.reduce((a, b) => a + b.sessions, 0)}</div>
                      <div className="text-sm text-sketch-pencil dark:text-gray-400">إجمالي الجلسات</div>
                    </div>
                    <div className="p-4 sketch-border-sm bg-accent-50 dark:bg-accent-900/20">
                      <div className="text-2xl font-bold text-accent-600 mb-1">${Math.round(courses.reduce((a, b) => a + b.basePrice, 0) / courses.length)}</div>
                      <div className="text-sm text-sketch-pencil dark:text-gray-400">متوسط السعر</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'reports' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="grid lg:grid-cols-2 gap-6 mb-6">
                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <BarChart3 className="w-5 h-5 text-primary-500" />
                      الإيرادات الشهرية
                    </h3>
                    <div className="h-48 flex items-end justify-between gap-2 px-4">
                      {[65, 80, 45, 90, 70, 85, 95].map((h, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">${Math.round(h * 12)}</div>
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
                </div>

                <div className="sketch-card p-4">
                  <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-gold-500" />
                    تقارير سريعة
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { title: 'تقرير التسجيلات', desc: 'جميع التسجيلات', icon: Users },
                      { title: 'تقرير الإيرادات', desc: 'الإيرادات الشهرية', icon: DollarSign },
                      { title: 'تقرير الكوبونات', desc: 'استخدام الكوبونات', icon: Tag },
                      { title: 'تقرير المستخدمين', desc: 'نشاط المستخدمين', icon: Activity },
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
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex flex-wrap gap-2 mb-6">
                  {[
                    { id: 'general', label: 'عام', icon: Settings },
                    { id: 'payment', label: 'الدفع', icon: CreditCard },
                    { id: 'notifications', label: 'الإشعارات', icon: Bell },
                    { id: 'security', label: 'الأمان', icon: Shield },
                    { id: 'branding', label: 'الهوية', icon: Palette },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setSettingsTab(tab.id as typeof settingsTab)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all sketch-border-sm ${
                        settingsTab === tab.id
                          ? 'bg-primary-500 text-white border-primary-600'
                          : 'bg-white dark:bg-dark-800 text-sketch-ink dark:text-white hover:bg-gray-50'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {settingsTab === 'general' && (
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="sketch-card p-4">
                      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                        <Settings className="w-5 h-5 text-primary-500" />
                        إعدادات المنصة
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">اسم المنصة</label>
                          <input type="text" defaultValue="عربي مع إنجليزي" className="sketch-input w-full py-2" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الوصف</label>
                          <textarea defaultValue="منصة تعليم اللغة الإنجليزية للناطقين بالعربية" className="sketch-input w-full py-2 h-20 resize-none" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">البريد الإلكتروني</label>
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
                        <Globe className="w-5 h-5 text-success-500" />
                        إعدادات عامة
                      </h3>
                      <div className="space-y-3">
                        {[
                          { label: 'تفعيل التسجيل الجديد', checked: true },
                          { label: 'عرض الأسعار للزوار', checked: true },
                          { label: 'تطبيق كوبون PRELAUNCH40 تلقائياً', checked: true },
                          { label: 'السماح بالتسجيل بدون دفع', checked: false },
                          { label: 'وضع الصيانة', checked: false },
                        ].map((item, i) => (
                          <label key={i} className="flex items-center justify-between p-3 sketch-border-sm bg-white dark:bg-dark-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-700">
                            <span className="text-sm text-sketch-ink dark:text-white">{item.label}</span>
                            <input type="checkbox" defaultChecked={item.checked} className="w-5 h-5 accent-primary-500" />
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === 'payment' && (
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="sketch-card p-4">
                      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                        <CreditCard className="w-5 h-5 text-primary-500" />
                        طرق الدفع
                      </h3>
                      <div className="space-y-3">
                        {[
                          { label: 'بطاقات الائتمان', icon: CreditCard, enabled: true },
                          { label: 'المحافظ الإلكترونية', icon: Wallet, enabled: true },
                          { label: 'التحويل البنكي', icon: DollarSign, enabled: true },
                          { label: 'الدفع النقدي', icon: DollarSign, enabled: false },
                        ].map((method, i) => (
                          <label key={i} className="flex items-center justify-between p-3 sketch-border-sm bg-white dark:bg-dark-800 cursor-pointer hover:bg-gray-50">
                            <div className="flex items-center gap-3">
                              <method.icon className="w-5 h-5 text-primary-500" />
                              <span className="text-sm text-sketch-ink dark:text-white">{method.label}</span>
                            </div>
                            <input type="checkbox" defaultChecked={method.enabled} className="w-5 h-5 accent-primary-500" />
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="sketch-card p-4">
                      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                        <DollarSign className="w-5 h-5 text-success-500" />
                        إعدادات الأسعار
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">العملة الافتراضية</label>
                          <select className="sketch-input w-full py-2">
                            <option value="USD">USD - دولار أمريكي</option>
                            <option value="JOD">JOD - دينار أردني</option>
                            <option value="SAR">SAR - ريال سعودي</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الضريبة (%)</label>
                          <input type="number" defaultValue="0" className="sketch-input w-full py-2" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">سعر جلسة التقييم ($)</label>
                          <input type="number" defaultValue="25" className="sketch-input w-full py-2" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === 'notifications' && (
                  <div className="sketch-card p-4">
                    <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                      <Bell className="w-5 h-5 text-gold-500" />
                      إعدادات الإشعارات
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {[
                        { label: 'إشعار عند تسجيل جديد', checked: true },
                        { label: 'إشعار عند استلام دفعة', checked: true },
                        { label: 'تقرير يومي بالبريد', checked: false },
                        { label: 'تنبيهات النظام', checked: true },
                        { label: 'إشعار عند استخدام كوبون', checked: true },
                        { label: 'تنبيه انتهاء صلاحية الكوبون', checked: true },
                        { label: 'إشعار عند تسجيل صديق', checked: false },
                        { label: 'تقرير أسبوعي', checked: true },
                      ].map((item, i) => (
                        <label key={i} className="flex items-center justify-between p-3 sketch-border-sm bg-white dark:bg-dark-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-700">
                          <span className="text-sm text-sketch-ink dark:text-white">{item.label}</span>
                          <input type="checkbox" defaultChecked={item.checked} className="w-5 h-5 accent-primary-500" />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {settingsTab === 'security' && (
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="sketch-card p-4">
                      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                        <Key className="w-5 h-5 text-primary-500" />
                        تغيير كلمة المرور
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">كلمة المرور الحالية</label>
                          <input type="password" className="sketch-input w-full py-2" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">كلمة المرور الجديدة</label>
                          <input type="password" className="sketch-input w-full py-2" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">تأكيد كلمة المرور</label>
                          <input type="password" className="sketch-input w-full py-2" />
                        </div>
                        <button className="sketch-button w-full py-2">تحديث كلمة المرور</button>
                      </div>
                    </div>

                    <div className="sketch-card p-4 bg-accent-50 dark:bg-accent-900/20 border-accent-300">
                      <h3 className="font-bold text-accent-700 dark:text-accent-400 flex items-center gap-2 mb-2">
                        <AlertCircle className="w-5 h-5" />
                        منطقة الخطر
                      </h3>
                      <p className="text-sm text-accent-600 dark:text-accent-400 mb-4">هذه الإجراءات لا يمكن التراجع عنها</p>
                      <div className="space-y-3">
                        <button className="w-full sketch-button-secondary text-sm py-2 px-4 border-accent-300 text-accent-600 hover:bg-accent-100 flex items-center justify-center gap-2">
                          <Trash2 className="w-4 h-4" />
                          مسح البيانات المؤقتة
                        </button>
                        <button className="w-full sketch-button-secondary text-sm py-2 px-4 border-accent-300 text-accent-600 hover:bg-accent-100 flex items-center justify-center gap-2">
                          <Database className="w-4 h-4" />
                          إعادة تعيين قاعدة البيانات
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === 'branding' && (
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="sketch-card p-4">
                      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                        <Image className="w-5 h-5 text-primary-500" />
                        الشعار والصور
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">الشعار الرئيسي</label>
                          <div className="w-32 h-32 sketch-border-sm bg-gray-100 dark:bg-dark-700 flex items-center justify-center cursor-pointer hover:bg-gray-200">
                            <Plus className="w-8 h-8 text-gray-400" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">أيقونة الموقع (Favicon)</label>
                          <div className="w-16 h-16 sketch-border-sm bg-gray-100 dark:bg-dark-700 flex items-center justify-center cursor-pointer hover:bg-gray-200">
                            <Plus className="w-6 h-6 text-gray-400" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="sketch-card p-4">
                      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2 mb-4">
                        <Palette className="w-5 h-5 text-gold-500" />
                        الألوان
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">اللون الرئيسي</label>
                          <div className="flex items-center gap-3">
                            <input type="color" defaultValue="#3498db" className="w-12 h-10 sketch-border-sm cursor-pointer" />
                            <input type="text" defaultValue="#3498db" className="sketch-input flex-1 py-2 font-mono" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">لون النجاح</label>
                          <div className="flex items-center gap-3">
                            <input type="color" defaultValue="#27ae60" className="w-12 h-10 sketch-border-sm cursor-pointer" />
                            <input type="text" defaultValue="#27ae60" className="sketch-input flex-1 py-2 font-mono" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">لون التحذير</label>
                          <div className="flex items-center gap-3">
                            <input type="color" defaultValue="#f39c12" className="w-12 h-10 sketch-border-sm cursor-pointer" />
                            <input type="text" defaultValue="#f39c12" className="sketch-input flex-1 py-2 font-mono" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {selectedRegistration && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setSelectedRegistration(null)} />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50 overflow-y-auto max-h-[90vh]">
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
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><Mail className="w-3 h-3" /> البريد</div>
                      <div className="text-sm text-sketch-ink dark:text-white break-all">{selectedRegistration.email}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><Phone className="w-3 h-3" /> الهاتف</div>
                      <div className="text-sm text-sketch-ink dark:text-white" dir="ltr">{selectedRegistration.phone}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><BookOpen className="w-3 h-3" /> الدورة</div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.course}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><Users className="w-3 h-3" /> الباقة</div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.plan}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><GraduationCap className="w-3 h-3" /> المستوى</div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.level || '-'}</div>
                    </div>
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> وقت الدراسة</div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.studyTime || '-'}</div>
                    </div>
                  </div>

                  {selectedRegistration.couponUsed && (
                    <div className="p-3 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-gold-600" />
                        <span className="text-sm text-gold-700 dark:text-gold-400">كوبون مستخدم: <strong>{selectedRegistration.couponUsed}</strong></span>
                      </div>
                    </div>
                  )}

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
                      <button onClick={() => handleStatusChange(selectedRegistration.id, 'approved')} className="flex-1 sketch-button bg-success-500 border-success-600 hover:bg-success-600 py-2 flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        قبول
                      </button>
                      <button onClick={() => handleStatusChange(selectedRegistration.id, 'rejected')} className="flex-1 sketch-button-secondary border-accent-300 text-accent-600 hover:bg-accent-50 py-2 flex items-center justify-center gap-2">
                        <XCircle className="w-4 h-4" />
                        رفض
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}

          {showCourseModal && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => { setShowCourseModal(false); setEditingCourse(null); }} />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50 max-h-[90vh] overflow-y-auto">
                <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between sticky top-0 bg-white dark:bg-dark-800">
                  <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary-500" />
                    {editingCourse ? 'تعديل الدورة' : 'إضافة دورة جديدة'}
                  </h3>
                  <button onClick={() => { setShowCourseModal(false); setEditingCourse(null); }} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">اسم الدورة *</label>
                    <input type="text" value={newCourse.name} onChange={e => setNewCourse({...newCourse, name: e.target.value})} placeholder="مثال: المحادثة" className="sketch-input w-full py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الوصف *</label>
                    <textarea value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} placeholder="وصف مختصر للدورة..." rows={2} className="sketch-input w-full py-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">عدد الجلسات</label>
                      <input type="number" value={newCourse.sessions} onChange={e => setNewCourse({...newCourse, sessions: Number(e.target.value)})} className="sketch-input w-full py-2" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">مدة الجلسة (دقيقة)</label>
                      <input type="number" value={newCourse.duration} onChange={e => setNewCourse({...newCourse, duration: Number(e.target.value)})} className="sketch-input w-full py-2" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">السعر الأساسي ($)</label>
                      <input type="number" value={newCourse.basePrice} onChange={e => setNewCourse({...newCourse, basePrice: Number(e.target.value)})} className="sketch-input w-full py-2" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الحالة</label>
                      <select value={newCourse.status} onChange={e => setNewCourse({...newCourse, status: e.target.value as 'active' | 'inactive' | 'draft'})} className="sketch-input w-full py-2">
                        <option value="active">نشطة</option>
                        <option value="inactive">معطلة</option>
                        <option value="draft">مسودة</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">التصنيف</label>
                    <select value={newCourse.category} onChange={e => setNewCourse({...newCourse, category: e.target.value})} className="sketch-input w-full py-2">
                      <option value="conversation">محادثة</option>
                      <option value="foundation">تأسيس</option>
                      <option value="exam">اختبارات دولية</option>
                      <option value="kids">أطفال</option>
                      <option value="embassy">مقابلات</option>
                      <option value="business">أعمال</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">مميزات الدورة</label>
                    <div className="flex gap-2 mb-2">
                      <input type="text" value={newFeature} onChange={e => setNewFeature(e.target.value)} onKeyPress={e => e.key === 'Enter' && addFeature()} placeholder="أضف ميزة..." className="sketch-input flex-1 py-2" />
                      <button onClick={addFeature} className="sketch-button-primary px-3 py-2">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    {(newCourse.features || []).length > 0 && (
                      <div className="space-y-1 p-2 bg-gray-50 dark:bg-gray-800 sketch-border-sm">
                        {(newCourse.features || []).map((f, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-1 text-sketch-ink dark:text-gray-300">
                              <CheckCircle className="w-3 h-3 text-success-500" />
                              {f}
                            </span>
                            <button onClick={() => removeFeature(i)} className="text-accent-500 hover:text-accent-600">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={handleSaveCourse} disabled={!newCourse.name || !newCourse.description || !newCourse.basePrice} className="sketch-button-primary w-full py-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    <Save className="w-4 h-4" />
                    {editingCourse ? 'حفظ التعديلات' : 'إضافة الدورة'}
                  </button>
                </div>
              </motion.div>
            </>
          )}

          {showNewCouponModal && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowNewCouponModal(false)} />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50">
                <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                  <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary-500" />
                    إنشاء كوبون جديد
                  </h3>
                  <button onClick={() => setShowNewCouponModal(false)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">كود الكوبون</label>
                    <input type="text" value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} placeholder="مثال: WELCOME20" className="sketch-input w-full py-2 font-mono uppercase" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">قيمة الخصم</label>
                      <input type="number" value={newCoupon.discount} onChange={e => setNewCoupon({...newCoupon, discount: Number(e.target.value)})} className="sketch-input w-full py-2" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">نوع الخصم</label>
                      <select value={newCoupon.type} onChange={e => setNewCoupon({...newCoupon, type: e.target.value as 'percent' | 'fixed'})} className="sketch-input w-full py-2">
                        <option value="percent">نسبة مئوية %</option>
                        <option value="fixed">مبلغ ثابت $</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">حد الاستخدام</label>
                      <input type="number" value={newCoupon.usageLimit} onChange={e => setNewCoupon({...newCoupon, usageLimit: Number(e.target.value)})} className="sketch-input w-full py-2" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">تاريخ الانتهاء</label>
                      <input type="date" value={newCoupon.expiryDate} onChange={e => setNewCoupon({...newCoupon, expiryDate: e.target.value})} className="sketch-input w-full py-2" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الحد الأدنى للطلب (اختياري)</label>
                    <input type="number" value={newCoupon.minAmount || ''} onChange={e => setNewCoupon({...newCoupon, minAmount: Number(e.target.value) || undefined})} placeholder="$0" className="sketch-input w-full py-2" />
                  </div>
                  <button onClick={handleCreateCoupon} className="sketch-button w-full py-2 flex items-center justify-center gap-2">
                    <Plus className="w-4 h-4" />
                    إنشاء الكوبون
                  </button>
                </div>
              </motion.div>
            </>
          )}

          {showConfirmDialog && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowConfirmDialog(null)} />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50 p-6">
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 text-accent-500 mx-auto mb-4" />
                  <h3 className="font-bold text-sketch-ink dark:text-white mb-2">تأكيد {showConfirmDialog.action}</h3>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4">هل أنت متأكد من {showConfirmDialog.action} "{showConfirmDialog.target}"؟</p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowConfirmDialog(null)} className="flex-1 sketch-button-secondary py-2">إلغاء</button>
                    <button onClick={showConfirmDialog.onConfirm} className="flex-1 sketch-button bg-accent-500 border-accent-600 py-2">تأكيد</button>
                  </div>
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
