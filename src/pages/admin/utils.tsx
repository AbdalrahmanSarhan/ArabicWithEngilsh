import { CreditCard, Wallet, DollarSign, Shield, GraduationCap, Users } from 'lucide-react';

export const getStatusBadge = (status: string) => {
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
    draft: 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-900/30 dark:text-gray-400',
    inactive: 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-900/30 dark:text-gray-400',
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
    draft: 'مسودة',
    inactive: 'غير نشط',
  };
  return (
    <span className={`px-2 py-1 text-xs font-bold sketch-border-sm ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};

export const colorClasses = {
  primary: { bg: 'bg-primary-100 dark:bg-primary-900/30', border: 'border-primary-400', text: 'text-primary-600 dark:text-primary-400', icon: 'text-primary-500' },
  success: { bg: 'bg-success-100 dark:bg-success-900/30', border: 'border-success-400', text: 'text-success-600 dark:text-success-400', icon: 'text-success-500' },
  gold: { bg: 'bg-gold-100 dark:bg-gold-900/30', border: 'border-gold-400', text: 'text-gold-600 dark:text-gold-400', icon: 'text-gold-500' },
  accent: { bg: 'bg-accent-100 dark:bg-accent-900/30', border: 'border-accent-400', text: 'text-accent-600 dark:text-accent-400', icon: 'text-accent-500' },
};

export const getPaymentMethodIcon = (method: string) => {
  switch (method) {
    case 'card': return <CreditCard className="w-4 h-4" />;
    case 'wallet': return <Wallet className="w-4 h-4" />;
    case 'bank': return <DollarSign className="w-4 h-4" />;
    case 'cash': return <DollarSign className="w-4 h-4" />;
    default: return <DollarSign className="w-4 h-4" />;
  }
};

export const getRoleIcon = (role: string) => {
  switch (role) {
    case 'admin': return <Shield className="w-4 h-4 text-accent-500" />;
    case 'instructor': return <GraduationCap className="w-4 h-4 text-gold-500" />;
    default: return <Users className="w-4 h-4 text-primary-500" />;
  }
};

export const getPaymentMethodLabel = (method: string) => {
  const labels: Record<string, string> = {
    card: 'بطاقة ائتمان',
    wallet: 'محفظة إلكترونية',
    bank: 'تحويل بنكي',
    cash: 'نقداً',
  };
  return labels[method] || method;
};

export const getRoleLabel = (role: string) => {
  const labels: Record<string, string> = {
    student: 'طالب',
    instructor: 'مدرب',
    admin: 'مدير',
  };
  return labels[role] || role;
};
