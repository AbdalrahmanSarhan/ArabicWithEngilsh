import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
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
  isLoading: boolean;
  refreshData: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};

const courseTypeLabels: Record<string, string> = {
  conversation: 'محادثة',
  foundation: 'تأسيس',
  ielts: 'IELTS',
  kids: 'أطفال',
  embassy: 'سفارة',
};

const planLabels: Record<string, string> = {
  individual: 'فردي',
  duo: 'ثنائي',
  group: 'جماعي',
};

const levelLabels: Record<string, string> = {
  beginner: 'مبتدئ',
  elementary: 'أساسي',
  intermediate: 'متوسط',
  advanced: 'متقدم',
};

const studyTimeLabels: Record<string, string> = {
  morning: 'صباحاً',
  afternoon: 'ظهراً',
  evening: 'مساءً',
  night: 'ليلاً',
};

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [notifications] = useState<Notification[]>([
    { id: 1, message: 'مرحباً بك في لوحة التحكم', time: 'الآن', read: false, type: 'system' },
  ]);

  const [activityLogs] = useState<ActivityLog[]>([
    { id: 1, type: 'registration', action: 'تسجيل جديد', target: 'أحمد محمد', user: 'النظام', date: 'منذ 5 دقائق' },
    { id: 2, type: 'payment', action: 'دفعة مكتملة', target: 'سارة علي', user: 'النظام', date: 'منذ 15 دقيقة' },
    { id: 3, type: 'coupon', action: 'استخدام كوبون', target: 'PRELAUNCH40', user: 'محمد خالد', date: 'منذ 30 دقيقة' },
    { id: 4, type: 'user', action: 'تحديث الحالة', target: 'ليلى أحمد', user: 'المدير', date: 'منذ ساعة' },
  ]);

  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [regsRes, couponsRes, paymentsRes, coursesRes, usersRes] = await Promise.all([
        fetch('/api/registrations'),
        fetch('/api/coupons'),
        fetch('/api/payments'),
        fetch('/api/courses'),
        fetch('/api/users'),
      ]);

      let regsData: any[] = [];
      if (regsRes.ok) {
        try {
          const text = await regsRes.text();
          regsData = text ? JSON.parse(text) : [];
        } catch (e) {
          console.error('Error parsing registrations:', e);
          regsData = [];
        }
        const mappedRegs: Registration[] = regsData.map((r: any, index: number) => ({
          id: index + 1,
          dbId: r.id,
          name: r.fullName || 'غير محدد',
          email: r.email || '',
          phone: r.phone || '',
          course: courseTypeLabels[r.courseType] || r.courseType || 'غير محدد',
          plan: planLabels[r.packageType] || r.packageType || 'فردي',
          status: r.status === 'confirmed' ? 'approved' : r.status === 'cancelled' ? 'rejected' : 'pending',
          date: r.createdAt ? new Date(r.createdAt).toISOString().split('T')[0] : '',
          dateRaw: r.createdAt || '',
          amount: r.finalPrice || 0,
          level: levelLabels[r.level] || r.level || '',
          studyTime: studyTimeLabels[r.studyTimes?.[0]] || r.studyTimes?.[0] || '',
          paymentMethod: r.paymentMethod || 'card',
          couponUsed: r.couponCode || undefined,
          durationMonths: r.durationMonths || 1,
          goals: r.goals || '',
          registrationPath: r.registrationPath || 'now',
          registrationSource: r.registrationSource || '',
          wantsAssessment: r.wantsAssessment || false,
          assessmentPaid: r.assessmentPaid || false,
          rawCourseType: r.courseType || '',
          rawLevel: r.level || '',
          rawStudyTime: r.studyTimes?.[0] || '',
          rawPackageType: r.packageType || '',
          rawPaymentMethod: r.paymentMethod || '',
          paymentStatus: r.paymentStatus || 'pending',
        }));
        setRegistrations(mappedRegs);
      }

      if (couponsRes.ok) {
        let couponsData: any[] = [];
        try {
          const text = await couponsRes.text();
          couponsData = text ? JSON.parse(text) : [];
        } catch (e) {
          console.error('Error parsing coupons:', e);
        }
        const mappedCoupons: Coupon[] = couponsData.map((c: any) => ({
          id: c.id,
          code: c.code,
          discount: c.discountValue,
          type: c.discountType === 'percentage' ? 'percent' : 'fixed',
          usageLimit: c.maxUsage || 0,
          usedCount: c.currentUsage || 0,
          expiryDate: c.validUntil ? new Date(c.validUntil).toISOString().split('T')[0] : '',
          validFrom: c.validFrom ? new Date(c.validFrom).toISOString().split('T')[0] : '',
          status: c.isActive ? 'active' : 'disabled',
          nameAr: c.nameAr || '',
          nameEn: c.nameEn || '',
          isAutoApply: c.isAutoApply || false,
          showInRegister: c.showInRegister || false,
          descriptionAr: c.descriptionAr || '',
        }));
        setCoupons(mappedCoupons);
      }

      if (paymentsRes.ok) {
        let paymentsData: any[] = [];
        try {
          const text = await paymentsRes.text();
          paymentsData = text ? JSON.parse(text) : [];
        } catch (e) {
          console.error('Error parsing payments:', e);
        }
        const regsMap = new Map(regsData.map((r: any) => [r.id, r.fullName]));
        
        const mappedPayments: Payment[] = paymentsData.map((p: any, index: number) => ({
          id: index + 1,
          dbId: p.id,
          registrationId: p.registrationId || '',
          studentName: regsMap.get(p.registrationId) || 'غير محدد',
          amount: p.amount || 0,
          method: p.paymentMethod || 'card',
          status: p.status || 'pending',
          date: p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : '',
          transactionId: p.transactionId || undefined,
          description: p.description || '',
          paymentProvider: p.paymentProvider || '',
          paymentProofUrl: p.paymentProofUrl || undefined,
        }));
        setPayments(mappedPayments);
      }

      if (coursesRes.ok) {
        let coursesData: any[] = [];
        try {
          const text = await coursesRes.text();
          coursesData = text ? JSON.parse(text) : [];
        } catch (e) {
          console.error('Error parsing courses:', e);
        }
        const mappedCourses: Course[] = coursesData.map((c: any, index: number) => ({
          id: index + 1,
          dbId: c.id,
          name: c.nameAr || c.nameEn || 'غير محدد',
          nameEn: c.nameEn || '',
          description: c.descriptionAr || c.descriptionEn || '',
          descriptionEn: c.descriptionEn || '',
          sessions: c.sessionsPerPackage || 12,
          duration: c.sessionDurationMinutes || 40,
          basePrice: c.individualPrice || 0,
          status: c.isActive ? 'active' : 'inactive',
          category: c.courseType || 'general',
          features: c.tags || [],
          courseCategory: c.courseCategory || '',
          overview: c.overview || '',
          notes: c.notes || '',
          pdfUrl: c.pdfUrl || '',
          allowedPlans: c.allowedPlans || ['individual', 'duo', 'group'],
          valueBreakdown: c.valueBreakdown || [],
          isFeatured: c.isFeatured || false,
          slug: c.slug || '',
          icon: c.icon || 'BookOpen',
          iconColor: c.iconColor || '#3498db',
          pricingPackages: c.pricingPackages || [],
          sortOrder: c.sortOrder || 0,
          duoPrice: c.duoPrice || 0,
          groupPrice: c.groupPrice || 0,
          adminPrice: c.adminPrice || null,
          pricingType: c.pricingType || 'duration-based',
          sessionsPerMonth: c.sessionsPerMonth || null,
          centerId: c.centerId || null,
        }));
        setCourses(mappedCourses);
      }

      if (usersRes.ok) {
        let usersData: any[] = [];
        try {
          const text = await usersRes.text();
          usersData = text ? JSON.parse(text) : [];
        } catch (e) {
          console.error('Error parsing users:', e);
        }
        const mappedUsers: User[] = usersData.map((u: any, index: number) => ({
          id: index + 1,
          name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email || 'غير محدد',
          email: u.email || '',
          phone: u.phone || '',
          role: 'student',
          status: 'active',
          joinDate: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : '',
          lastActive: u.updatedAt ? new Date(u.updatedAt).toISOString().split('T')[0] : '',
          coursesEnrolled: 0,
          avatar: u.profileImageUrl || undefined,
        }));
        setUsers(mappedUsers);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const refreshData = useCallback(fetchData, []);

  const value = useMemo(() => ({
    registrations, setRegistrations,
    coupons, setCoupons,
    payments, setPayments,
    users, setUsers,
    notifications, activityLogs,
    courses, setCourses,
    filterStatus, setFilterStatus,
    searchQuery, setSearchQuery,
    isLoading,
    refreshData,
  }), [registrations, coupons, payments, users, notifications, activityLogs, courses, filterStatus, searchQuery, isLoading, refreshData]);

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};
