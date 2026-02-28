import React from 'react';
import { motion } from 'framer-motion';
import { Search, UserCheck, UserX, Mail, Download } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { getStatusBadge, getRoleIcon, getRoleLabel } from '../utils';

const Users: React.FC = () => {
  const { users, setUsers, filterStatus, setFilterStatus, searchQuery, setSearchQuery } = useAdmin();

  const filteredUsers = users
    .filter(u => filterStatus === 'all' || u.status === filterStatus || u.role === filterStatus)
    .filter(u => searchQuery === '' || u.name.includes(searchQuery) || u.email.includes(searchQuery));

  const handleUserStatusChange = (id: number, newStatus: 'active' | 'suspended') => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
  };

  const stats = {
    total: users.length,
    students: users.filter(u => u.role === 'student').length,
    instructors: users.filter(u => u.role === 'instructor').length,
    active: users.filter(u => u.status === 'active').length,
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="sketch-card p-3 text-center">
          <div className="text-2xl font-bold text-primary-600">{stats.total}</div>
          <div className="text-xs text-sketch-pencil dark:text-gray-400">إجمالي</div>
        </div>
        <div className="sketch-card p-3 text-center">
          <div className="text-2xl font-bold text-success-600">{stats.students}</div>
          <div className="text-xs text-sketch-pencil dark:text-gray-400">طلاب</div>
        </div>
        <div className="sketch-card p-3 text-center">
          <div className="text-2xl font-bold text-gold-600">{stats.instructors}</div>
          <div className="text-xs text-sketch-pencil dark:text-gray-400">مدربين</div>
        </div>
        <div className="sketch-card p-3 text-center">
          <div className="text-2xl font-bold text-primary-600">{stats.active}</div>
          <div className="text-xs text-sketch-pencil dark:text-gray-400">نشط</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {['all', 'active', 'suspended', 'student', 'instructor', 'admin'].map(filter => (
            <button
              key={filter}
              onClick={() => setFilterStatus(filter)}
              className={`px-3 py-1.5 text-sm sketch-border-sm transition-all ${
                filterStatus === filter
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}
            >
              {filter === 'all' ? 'الكل' : filter === 'active' ? 'نشط' : filter === 'suspended' ? 'معلق' : filter === 'student' ? 'طالب' : filter === 'instructor' ? 'مدرب' : 'مدير'}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
            <input
              type="text"
              placeholder="بحث..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="sketch-input pr-10 py-2 w-48"
            />
          </div>
          <button className="sketch-button-secondary flex items-center gap-2 px-3 py-2">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="sketch-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-700">
              <tr>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">المستخدم</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">الدور</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الحالة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden lg:table-cell">تاريخ الانضمام</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden lg:table-cell">آخر نشاط</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id} className="border-t border-dashed border-sketch-border dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sketch-border-sm bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                        <span className="font-bold text-primary-600">{user.name.charAt(0)}</span>
                      </div>
                      <div>
                        <div className="font-medium text-sketch-ink dark:text-white">{user.name}</div>
                        <div className="text-xs text-sketch-pencil dark:text-gray-400">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <div className="flex items-center gap-2 text-sm">
                      {getRoleIcon(user.role)}
                      <span className="text-sketch-pencil dark:text-gray-400">{getRoleLabel(user.role)}</span>
                    </div>
                  </td>
                  <td className="p-3">{getStatusBadge(user.status)}</td>
                  <td className="p-3 hidden lg:table-cell text-sm text-sketch-pencil dark:text-gray-400">{user.joinDate}</td>
                  <td className="p-3 hidden lg:table-cell text-sm text-sketch-pencil dark:text-gray-400">{user.lastActive}</td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      <button className="sketch-button-secondary p-2 text-primary-600">
                        <Mail className="w-4 h-4" />
                      </button>
                      {user.role !== 'admin' && (
                        <button onClick={() => handleUserStatusChange(user.id, user.status === 'active' ? 'suspended' : 'active')} className={`sketch-button-secondary p-2 ${user.status === 'active' ? 'text-accent-600' : 'text-success-600'}`}>
                          {user.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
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
  );
};

export default Users;
