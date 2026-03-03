import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Edit, Trash2, X, Eye, EyeOff, Shield, Save, UserCheck, UserX, LayoutDashboard, BookOpen, CreditCard, Settings, UserCog, Megaphone } from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface AdminPermissions {
  dashboard: boolean;
  registrations: boolean;
  users: boolean;
  courses: boolean;
  services: boolean;
  coupons: boolean;
  payments: boolean;
  paymentSettings: boolean;
  reports: boolean;
  settings: boolean;
  adminUsers: boolean;
  emails: boolean;
  previews: boolean;
  discounts: boolean;
  ebooks: boolean;
  designSystem: boolean;
  contentProtection: boolean;
  trainers: boolean;
  marketing: boolean;
  crm: boolean;
  articles: boolean;
}

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: AdminPermissions;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

const roleLabels: Record<string, string> = {
  super_admin: 'مسؤول رئيسي',
  admin: 'مدير',
  moderator: 'مشرف',
  viewer: 'مشاهد',
};

const permissionLabels: Record<keyof AdminPermissions, string> = {
  dashboard: 'نظرة عامة',
  registrations: 'التسجيلات',
  users: 'المستخدمين',
  courses: 'الدورات',
  services: 'الخدمات',
  coupons: 'الكوبونات',
  payments: 'المدفوعات',
  paymentSettings: 'إعدادات الدفع',
  reports: 'التقارير',
  settings: 'الإعدادات',
  adminUsers: 'المستخدمين الإداريين',
  emails: 'البريد الإلكتروني',
  previews: 'المقتطفات التفاعلية',
  discounts: 'الخصومات العامة',
  ebooks: 'الكتب المجانية',
  designSystem: 'الهوية البصرية',
  contentProtection: 'حماية الملكية',
  trainers: 'طلبات المدربين',
  marketing: 'الخطة التسويقية',
  crm: 'إدارة العملاء',
  articles: 'الدليل الشامل',
};

const permissionGroups = [
  {
    title: 'النظرة العامة والتقارير',
    icon: LayoutDashboard,
    color: 'text-primary-500',
    permissions: ['dashboard', 'reports'] as (keyof AdminPermissions)[],
  },
  {
    title: 'إدارة المحتوى',
    icon: BookOpen,
    color: 'text-success-500',
    permissions: ['courses', 'services', 'coupons', 'previews', 'discounts', 'ebooks'] as (keyof AdminPermissions)[],
  },
  {
    title: 'إدارة المستخدمين',
    icon: UserCog,
    color: 'text-gold-500',
    permissions: ['registrations', 'users', 'adminUsers'] as (keyof AdminPermissions)[],
  },
  {
    title: 'المالية والمدفوعات',
    icon: CreditCard,
    color: 'text-secondary-500',
    permissions: ['payments', 'paymentSettings'] as (keyof AdminPermissions)[],
  },
  {
    title: 'التسويق والعملاء',
    icon: Megaphone,
    color: 'text-primary-500',
    permissions: ['marketing', 'crm', 'articles'] as (keyof AdminPermissions)[],
  },
  {
    title: 'التواصل والإعدادات',
    icon: Settings,
    color: 'text-accent-500',
    permissions: ['emails', 'settings', 'designSystem', 'contentProtection', 'trainers'] as (keyof AdminPermissions)[],
  },
];

const defaultPermissions: Record<string, AdminPermissions> = {
  super_admin: { dashboard: true, registrations: true, users: true, courses: true, services: true, coupons: true, payments: true, paymentSettings: true, reports: true, settings: true, adminUsers: true, emails: true, previews: true, discounts: true, ebooks: true, designSystem: true, contentProtection: true, trainers: true, marketing: true, crm: true, articles: true },
  admin: { dashboard: true, registrations: true, users: true, courses: true, services: true, coupons: true, payments: true, paymentSettings: false, reports: true, settings: false, adminUsers: false, emails: true, previews: true, discounts: true, ebooks: true, designSystem: true, contentProtection: false, trainers: true, marketing: true, crm: true, articles: true },
  moderator: { dashboard: true, registrations: true, users: false, courses: false, services: false, coupons: false, payments: false, paymentSettings: false, reports: false, settings: false, adminUsers: false, emails: false, previews: false, discounts: false, ebooks: false, designSystem: false, contentProtection: false, trainers: false, marketing: false, crm: false, articles: false },
  viewer: { dashboard: true, registrations: false, users: false, courses: false, services: false, coupons: false, payments: false, paymentSettings: false, reports: true, settings: false, adminUsers: false, emails: false, previews: false, discounts: false, ebooks: false, designSystem: false, contentProtection: false, trainers: false, marketing: false, crm: false, articles: false },
};

export default function AdminUsers() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'viewer',
    permissions: defaultPermissions.viewer,
    isActive: true,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      showToast({ type: 'error', title: 'فشل في تحميل المستخدمين' });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (role: string) => {
    setFormData({
      ...formData,
      role,
      permissions: defaultPermissions[role] || defaultPermissions.viewer,
    });
  };

  const handlePermissionChange = (key: keyof AdminPermissions) => {
    setFormData({
      ...formData,
      permissions: {
        ...formData.permissions,
        [key]: !formData.permissions[key],
      },
    });
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.name || (!editingUser && !formData.password)) return;
    setSaving(true);

    try {
      const url = editingUser ? `/api/admin/users/${editingUser.id}` : '/api/admin/users';
      const method = editingUser ? 'PUT' : 'POST';
      
      const body: any = {
        email: formData.email,
        name: formData.name,
        role: formData.role,
        permissions: formData.permissions,
        isActive: formData.isActive,
      };
      
      if (formData.password) {
        body.password = formData.password;
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await fetchUsers();
        closeModal();
        showToast({ type: 'success', title: editingUser ? 'تم تعديل المستخدم بنجاح' : 'تم إضافة المستخدم بنجاح' });
      } else {
        showToast({ type: 'error', title: 'فشل في حفظ المستخدم' });
      }
    } catch (error) {
      console.error('Error saving user:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء حفظ المستخدم' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        await fetchUsers();
        showToast({ type: 'success', title: 'تم حذف المستخدم بنجاح' });
      } else {
        showToast({ type: 'error', title: 'فشل في حذف المستخدم' });
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء حذف المستخدم' });
    }
  };

  const handleToggleActive = async (user: AdminUser) => {
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !user.isActive }),
      });

      if (res.ok) {
        await fetchUsers();
        showToast({ type: 'success', title: user.isActive ? 'تم تعطيل المستخدم' : 'تم تفعيل المستخدم' });
      } else {
        showToast({ type: 'error', title: 'فشل في تغيير حالة المستخدم' });
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء تغيير حالة المستخدم' });
    }
  };

  const openModal = (user?: AdminUser) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        email: user.email,
        password: '',
        name: user.name,
        role: user.role,
        permissions: user.permissions || defaultPermissions[user.role] || defaultPermissions.viewer,
        isActive: user.isActive,
      });
    } else {
      setEditingUser(null);
      setFormData({
        email: '',
        password: '',
        name: '',
        role: 'viewer',
        permissions: defaultPermissions.viewer,
        isActive: true,
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setShowPassword(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-primary-500" />
          <h2 className="text-xl font-bold text-sketch-ink dark:text-white">المستخدمين الإداريين</h2>
        </div>
        <button onClick={() => openModal()} className="sketch-button-primary py-2 px-4 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          إضافة مستخدم
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="sketch-border bg-white dark:bg-dark-800 p-4 shadow-sketch"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.isActive ? 'bg-secondary-100 dark:bg-secondary-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                    <Shield className={`w-6 h-6 ${user.isActive ? 'text-secondary-500' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sketch-ink dark:text-white">{user.name}</h3>
                    <p className="text-sm text-sketch-pencil dark:text-gray-400">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    user.role === 'super_admin' ? 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400' :
                    user.role === 'admin' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400' :
                    user.role === 'moderator' ? 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/30 dark:text-secondary-400' :
                    'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {roleLabels[user.role] || user.role}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleActive(user)}
                      className={`p-2 rounded-lg transition-colors ${user.isActive ? 'bg-secondary-100 text-secondary-600 hover:bg-secondary-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                      title={user.isActive ? 'تعطيل' : 'تفعيل'}
                    >
                      {user.isActive ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                    </button>
                    <button onClick={() => openModal(user)} className="p-2 bg-primary-100 text-primary-600 rounded-lg hover:bg-primary-200 transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(user.id)} className="p-2 bg-accent-100 text-accent-600 rounded-lg hover:bg-accent-200 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {users.length === 0 && (
            <div className="text-center py-12 text-sketch-pencil dark:text-gray-400">
              لا يوجد مستخدمين إداريين
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch p-6 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-lg font-bold text-sketch-ink dark:text-white mb-6">
                {editingUser ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">الاسم</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="sketch-input w-full"
                    placeholder="اسم المستخدم"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="sketch-input w-full"
                    placeholder="email@example.com"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
                    كلمة المرور {editingUser && '(اتركها فارغة للإبقاء على القديمة)'}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="sketch-input w-full pl-10"
                      placeholder="••••••••"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-sketch-pencil"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">الدور</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(roleLabels).map(([role, label]) => (
                      <button
                        key={role}
                        onClick={() => handleRoleChange(role)}
                        className={`p-3 sketch-border text-sm font-bold transition-colors ${
                          formData.role === role
                            ? 'bg-primary-100 border-primary-500 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                            : 'bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-3">الصلاحيات</label>
                  <div className="space-y-4">
                    {permissionGroups.map((group) => {
                      const GroupIcon = group.icon;
                      const allSelected = group.permissions.every(p => formData.permissions[p]);
                      const someSelected = group.permissions.some(p => formData.permissions[p]) && !allSelected;
                      
                      return (
                        <div key={group.title} className="sketch-border-sm p-3 bg-gray-50 dark:bg-dark-700">
                          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-dashed border-sketch-border dark:border-dark-600">
                            <GroupIcon className={`w-4 h-4 ${group.color}`} />
                            <span className="text-sm font-bold text-sketch-ink dark:text-white">{group.title}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const newValue = !allSelected;
                                const newPermissions = { ...formData.permissions };
                                group.permissions.forEach(p => {
                                  newPermissions[p] = newValue;
                                });
                                setFormData({ ...formData, permissions: newPermissions });
                              }}
                              className={`mr-auto text-xs px-2 py-0.5 sketch-border-sm transition-colors ${
                                allSelected 
                                  ? 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/30 dark:text-secondary-400' 
                                  : someSelected
                                    ? 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400'
                                    : 'bg-white dark:bg-dark-600 text-sketch-pencil'
                              }`}
                            >
                              {allSelected ? 'إلغاء الكل' : 'تحديد الكل'}
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {group.permissions.map((key) => (
                              <label
                                key={key}
                                className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                                  formData.permissions[key]
                                    ? 'bg-secondary-100 dark:bg-secondary-900/30'
                                    : 'bg-white dark:bg-dark-800'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={formData.permissions[key]}
                                  onChange={() => handlePermissionChange(key)}
                                  className="w-4 h-4 accent-secondary-500"
                                />
                                <span className="text-sm text-sketch-ink dark:text-white">{permissionLabels[key]}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="isActive" className="text-sm font-bold text-sketch-ink dark:text-white">
                    الحساب مفعّل
                  </label>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={closeModal} className="flex-1 sketch-button-secondary py-2 flex items-center justify-center gap-2">
                  <X className="w-4 h-4" />
                  إلغاء
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={saving || !formData.email || !formData.name || (!editingUser && !formData.password)}
                  className="flex-1 sketch-button-primary py-2 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      حفظ
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
