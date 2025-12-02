import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, Search, UserCheck, UserX } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Select from '../../components/ui/Select';
import { useToast } from '../../components/ui/ToastContainer';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'pending';
  role: 'student' | 'instructor' | 'admin';
  joinDate: string;
  totalPoints: number;
  coursesCount: number;
}

const UserManagement: React.FC = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      name: 'أحمد محمد',
      email: 'ahmed@example.com',
      phone: '+966501234567',
      status: 'active',
      role: 'student',
      joinDate: '2024-01-15',
      totalPoints: 1250,
      coursesCount: 3
    },
    {
      id: 2,
      name: 'فاطمة علي',
      email: 'fatima@example.com',
      phone: '+966507654321',
      status: 'pending',
      role: 'student',
      joinDate: '2024-01-14',
      totalPoints: 0,
      coursesCount: 0
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'student' as User['role']
  });

  const handleAdd = () => {
    setSelectedUser(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'student'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role
    });
    setIsModalOpen(true);
  };

  const handleDelete = (user: User) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedUser) {
      setUsers(prev => prev.map(user => 
        user.id === selectedUser.id 
          ? { ...user, ...formData }
          : user
      ));
      showToast({
        type: 'success',
        title: 'تم التحديث بنجاح',
        message: 'تم تحديث بيانات المستخدم بنجاح'
      });
    } else {
      const newUser: User = {
        id: Date.now(),
        ...formData,
        status: 'pending',
        joinDate: new Date().toISOString().split('T')[0],
        totalPoints: 0,
        coursesCount: 0
      };
      setUsers(prev => [...prev, newUser]);
      showToast({
        type: 'success',
        title: 'تم الإضافة بنجاح',
        message: 'تم إضافة المستخدم الجديد بنجاح'
      });
    }
    
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (selectedUser) {
      setUsers(prev => prev.filter(user => user.id !== selectedUser.id));
      showToast({
        type: 'success',
        title: 'تم الحذف بنجاح',
        message: 'تم حذف المستخدم بنجاح'
      });
    }
  };

  const toggleUserStatus = (user: User) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    setUsers(prev => prev.map(u => 
      u.id === user.id 
        ? { ...u, status: newStatus }
        : u
    ));
    showToast({
      type: 'success',
      title: 'تم التحديث',
      message: `تم ${newStatus === 'active' ? 'تفعيل' : 'إلغاء تفعيل'} المستخدم`
    });
  };

  const getStatusText = (status: User['status']) => {
    const statuses = {
      active: 'نشط',
      inactive: 'غير نشط',
      pending: 'في الانتظار'
    };
    return statuses[status];
  };

  const getStatusColor = (status: User['status']) => {
    const colors = {
      active: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
      inactive: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
      pending: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
    };
    return colors[status];
  };

  const getRoleText = (role: User['role']) => {
    const roles = {
      student: 'طالب',
      instructor: 'مدرس',
      admin: 'مدير'
    };
    return roles[role];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة المستخدمين</h1>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          إضافة مستخدم جديد
        </button>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="البحث عن مستخدم..."
              className="input-field pr-12"
            />
          </div>
          <Select
            options={[
              { value: '', label: 'جميع الحالات' },
              { value: 'active', label: 'نشط' },
              { value: 'inactive', label: 'غير نشط' },
              { value: 'pending', label: 'في الانتظار' }
            ]}
            value=""
            onChange={() => {}}
            className="w-full md:w-48"
          />
          <Select
            options={[
              { value: '', label: 'جميع الأدوار' },
              { value: 'student', label: 'طالب' },
              { value: 'instructor', label: 'مدرس' },
              { value: 'admin', label: 'مدير' }
            ]}
            value=""
            onChange={() => {}}
            className="w-full md:w-48"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-600">
                <th className="text-right py-3 px-4 font-semibold">المستخدم</th>
                <th className="text-right py-3 px-4 font-semibold">الدور</th>
                <th className="text-right py-3 px-4 font-semibold">الحالة</th>
                <th className="text-right py-3 px-4 font-semibold">النقاط</th>
                <th className="text-right py-3 px-4 font-semibold">الكورسات</th>
                <th className="text-right py-3 px-4 font-semibold">تاريخ التسجيل</th>
                <th className="text-right py-3 px-4 font-semibold">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-800">
                  <td className="py-3 px-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{user.name}</h4>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <p className="text-sm text-gray-500">{user.phone}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                      {getRoleText(user.role)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(user.status)}`}>
                      {getStatusText(user.status)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{user.totalPoints}</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{user.coursesCount}</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{user.joinDate}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(user)}
                        className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleUserStatus(user)}
                        className={`p-1 rounded ${
                          user.status === 'active' 
                            ? 'text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20' 
                            : 'text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20'
                        }`}
                      >
                        {user.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleDelete(user)}
                        className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedUser ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">الاسم الكامل</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="input-field"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">البريد الإلكتروني</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">رقم الهاتف</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">الدور</label>
            <Select
              options={[
                { value: 'student', label: 'طالب' },
                { value: 'instructor', label: 'مدرس' },
                { value: 'admin', label: 'مدير' }
              ]}
              value={formData.role}
              onChange={(value) => setFormData({...formData, role: value as User['role']})}
              placeholder="اختر الدور"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn-primary flex-1">
              {selectedUser ? 'تحديث' : 'إضافة'}
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn-secondary flex-1"
            >
              إلغاء
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف المستخدم "${selectedUser?.name}"؟`}
        confirmText="حذف"
        cancelText="إلغاء"
        type="danger"
      />
    </div>
  );
};

export default UserManagement;