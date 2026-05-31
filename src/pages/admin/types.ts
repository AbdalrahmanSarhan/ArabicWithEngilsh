export interface Registration {
  id: number;
  dbId: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  plan: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  dateRaw: string;
  amount: number;
  level?: string;
  studyTime?: string;
  notes?: string;
  paymentMethod?: string;
  couponUsed?: string;
  durationMonths?: number;
  goals?: string;
  registrationPath?: string;
  registrationSource?: string;
  wantsAssessment?: boolean;
  assessmentPaid?: boolean;
  rawCourseType?: string;
  rawLevel?: string;
  rawStudyTime?: string;
  rawPackageType?: string;
  rawPaymentMethod?: string;
  paymentStatus?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  type: 'percent' | 'fixed';
  usageLimit: number;
  usedCount: number;
  expiryDate: string;
  status: 'active' | 'expired' | 'disabled';
  minAmount?: number;
  nameAr?: string;
  nameEn?: string;
  isAutoApply?: boolean;
  showInRegister?: boolean;
  descriptionAr?: string;
  validFrom?: string;
}

export interface Payment {
  id: number;
  dbId: string;
  registrationId: string;
  studentName: string;
  amount: number;
  method: 'cliq' | 'wallet' | 'card' | 'bank' | 'cash';
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  date: string;
  transactionId?: string;
  description?: string;
  paymentProvider?: string;
  paymentProofUrl?: string;
}

export interface User {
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

export interface Notification {
  id: number;
  message: string;
  time: string;
  read: boolean;
  type: 'registration' | 'payment' | 'system' | 'coupon';
}

export interface ActivityLog {
  id: number;
  action: string;
  user: string;
  target: string;
  date: string;
  type: 'registration' | 'payment' | 'coupon' | 'user' | 'system';
}

export interface Course {
  id: number;
  dbId?: string;
  name: string;
  nameEn?: string;
  description: string;
  descriptionEn?: string;
  sessions: number;
  duration: number;
  basePrice: number;
  status: 'active' | 'inactive' | 'draft';
  category: string;
  features: string[];
  courseCategory?: string;
  overview?: string;
  notes?: string;
  pdfUrl?: string;
  allowedPlans?: string[];
  valueBreakdown?: string[];
  slug?: string;
  icon?: string;
  iconColor?: string;
  pricingPackages?: any[];
  sortOrder?: number;
  duoPrice?: number;
  groupPrice?: number;
  adminPrice?: number | null;
  isFeatured?: boolean;
  pricingType?: string;
  sessionsPerMonth?: number | null;
  centerId?: string | null;
}
