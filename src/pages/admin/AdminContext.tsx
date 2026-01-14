import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Registration, Coupon, Payment, User, Notification, ActivityLog, Course } from './types';

interface AdminContextType {
  registrations: Registration[];
  setRegistrations: React.Dispatch<React.SetStateAction<Registration[]>>;
  coupons: Coupon[];
  setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  payments: Payment[];
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  notifications: Notification[];
  activityLogs: ActivityLog[];
  courses: Course[];
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
  filterStatus: string;
  setFilterStatus: React.Dispatch<React.SetStateAction<string>>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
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

  const [courses, setCourses] = useState<Course[]>([
    { id: 1, name: 'المحادثة', description: 'كسر حاجز الخوف والخجل عند التحدث', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: ['كسر حاجز الخوف والخجل', 'تمارين تطبيقية ولعب أدوار', 'تصحيح فوري للأخطاء', '3 مستويات تدريجية'] },
    { id: 2, name: 'التأسيس', description: 'بناء أساس قوي للمبتدئين تماماً', sessions: 15, duration: 40, basePrice: 458, status: 'active', category: 'foundation', features: ['بناء أساس قوي', 'تكوين الجمل والنطق الصحيح', 'الاستماع والفهم السريع', 'تدريبات تطبيقية'] },
    { id: 3, name: 'IELTS', description: 'اجتياز قسم المحادثة بثقة', sessions: 15, duration: 40, basePrice: 458, status: 'active', category: 'exam', features: ['تدريب على Part 1, 2, 3', 'محاكاة واقعية للاختبار', 'تصحيح فوري وتحسين النطق', 'تعابير متقدمة'] },
    { id: 4, name: 'الأطفال', description: 'لهجة أمريكية وطلاقة', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'kids', features: ['تطوير لهجة أمريكية', 'زيادة الطلاقة والشجاعة', 'تحسين المخزون اللغوي', 'اهتمام شخصي'] },
    { id: 5, name: 'مقابلة السفارة', description: 'تدريب عملي للمقابلة', sessions: 1, duration: 50, basePrice: 56, status: 'active', category: 'embassy', features: ['التعريف عن النفس', 'شرح المستندات', 'نبرة الصوت ولغة الجسد', 'إجابات نموذجية'] },
  ]);

  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AdminContext.Provider value={{
      registrations, setRegistrations,
      coupons, setCoupons,
      payments, setPayments,
      users, setUsers,
      notifications, activityLogs,
      courses, setCourses,
      filterStatus, setFilterStatus,
      searchQuery, setSearchQuery,
    }}>
      {children}
    </AdminContext.Provider>
  );
};
