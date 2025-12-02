import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  FileText, 
  Settings, 
  BarChart3, 
  Shield,
  Plus,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Admin: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const stats = [
    { title: 'إجمالي المستخدمين', value: 1247, icon: Users, color: 'primary', change: +12 },
    { title: 'الكورسات النشطة', value: 24, icon: BookOpen, color: 'success', change: +3 },
    { title: 'الاختبارات', value: 156, icon: FileText, color: 'warning', change: +8 },
    { title: 'الإيرادات الشهرية', value: '45,230', icon: BarChart3, color: 'info', change: +15 }
  ];

  const recentUsers = [
    { id: 1, name: 'أحمد محمد', email: 'ahmed@example.com', joinDate: '2024-01-15', status: 'active' },
    { id: 2, name: 'فاطمة علي', email: 'fatima@example.com', joinDate: '2024-01-14', status: 'active' },
    { id: 3, name: 'محمد خالد', email: 'mohamed@example.com', joinDate: '2024-01-13', status: 'pending' }
  ];

  const recentCourses = [
    { id: 1, title: 'أساسيات اللغة الإنجليزية', students: 234, status: 'published', lastUpdate: '2024-01-15' },
    { id: 2, title: 'المحادثة المتقدمة', students: 156, status: 'draft', lastUpdate: '2024-01-14' },
    { id: 3, title: 'قواعد اللغة', students: 189, status: 'published', lastUpdate: '2024-01-13' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">لوحة الإدارة</h1>
        <div className="flex items-center gap-3">
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            إضافة جديد
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Settings className="w-4 h-4" />
            الإعدادات
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <span className="text-xs text-green-600">+{stat.change}%</span>
                    <span className="text-xs text-gray-500">من الشهر الماضي</span>
                  </div>
                </div>
                <div className={`p-3 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/20`}>
                  <Icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-dark-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'overview' ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          نظرة عامة
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'users' ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          المستخدمين
        </button>
        <button
          onClick={() => setActiveTab('content')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'content' ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          المحتوى
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Users */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">المستخدمين الجدد</h3>
              <button className="text-primary-500 text-sm hover:text-primary-600">عرض الكل</button>
            </div>
            <div className="space-y-3">
              {recentUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-800 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{user.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      user.status === 'active' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                      'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                    }`}>
                      {user.status === 'active' ? 'نشط' : 'في الانتظار'}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">{user.joinDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Courses */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">الكورسات الحديثة</h3>
              <button className="text-primary-500 text-sm hover:text-primary-600">إدارة الكورسات</button>
            </div>
            <div className="space-y-3">
              {recentCourses.map((course) => (
                <div key={course.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-800 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{course.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{course.students} طالب</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      course.status === 'published' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                      'bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400'
                    }`}>
                      {course.status === 'published' ? 'منشور' : 'مسودة'}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">{course.lastUpdate}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">إدارة المستخدمين</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="البحث عن مستخدم..."
                className="input-field w-64"
              />
              <button className="btn-primary">بحث</button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-600">
                  <th className="text-right py-3 px-4 font-semibold">الاسم</th>
                  <th className="text-right py-3 px-4 font-semibold">البريد الإلكتروني</th>
                  <th className="text-right py-3 px-4 font-semibold">تاريخ التسجيل</th>
                  <th className="text-right py-3 px-4 font-semibold">الحالة</th>
                  <th className="text-right py-3 px-4 font-semibold">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-800">
                    <td className="py-3 px-4">{user.name}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{user.email}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{user.joinDate}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        user.status === 'active' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                        'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                      }`}>
                        {user.status === 'active' ? 'نشط' : 'في الانتظار'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Content Tab */}
      {activeTab === 'content' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card text-center hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin/courses')}>
              <BookOpen className="w-12 h-12 text-primary-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">إدارة الكورسات</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">إضافة وتعديل الكورسات التعليمية</p>
              <button className="btn-primary w-full">إدارة</button>
            </div>
            
            <div className="card text-center hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/admin/users')}>
              <Users className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">إدارة المستخدمين</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">إدارة حسابات المستخدمين</p>
              <button className="btn-primary w-full">إدارة</button>
            </div>
            
            <div className="card text-center hover:shadow-lg transition-shadow cursor-pointer">
              <Shield className="w-12 h-12 text-purple-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">إعدادات النظام</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">تكوين إعدادات المنصة</p>
              <button className="btn-primary w-full">إدارة</button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Admin;