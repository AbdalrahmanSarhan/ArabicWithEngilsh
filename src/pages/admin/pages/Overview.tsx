import React from 'react';
import { motion } from 'framer-motion';
import { Users, DollarSign, Tag, Clock, TrendingUp, TrendingDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../AdminContext';
import { getStatusBadge, colorClasses } from '../utils';

const Overview: React.FC = () => {
  const { registrations, payments, coupons, activityLogs } = useAdmin();

  const stats = [
    { title: 'إجمالي المسجلين', value: registrations.length, change: 12, icon: Users, color: 'primary' as const },
    { title: 'الإيرادات الشهرية', value: `$${payments.filter(p => p.status === 'completed').reduce((a, b) => a + b.amount, 0).toLocaleString()}`, change: 8, icon: DollarSign, color: 'success' as const },
    { title: 'الكوبونات النشطة', value: coupons.filter(c => c.status === 'active').length, change: 0, icon: Tag, color: 'gold' as const },
    { title: 'بانتظار المراجعة', value: registrations.filter(r => r.status === 'pending').length, change: -2, icon: Clock, color: 'accent' as const },
  ];

  const recentRegistrations = [...registrations].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`sketch-card p-4 ${colorClasses[stat.color].bg} ${colorClasses[stat.color].border}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className={`text-3xl font-bold ${colorClasses[stat.color].text}`}>{stat.value}</div>
                <div className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">{stat.title}</div>
              </div>
              <div className={`w-12 h-12 sketch-border-sm flex items-center justify-center ${colorClasses[stat.color].bg}`}>
                <stat.icon className={`w-6 h-6 ${colorClasses[stat.color].icon}`} />
              </div>
            </div>
            {stat.change !== 0 && (
              <div className={`flex items-center gap-1 mt-2 text-xs ${stat.change > 0 ? 'text-success-600' : 'text-accent-600'}`}>
                {stat.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{Math.abs(stat.change)}% من الشهر الماضي</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500" />
              آخر التسجيلات
            </h3>
            <Link to="/admin/registrations" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {recentRegistrations.map(reg => (
              <div key={reg.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div>
                  <div className="font-medium text-sketch-ink dark:text-white">{reg.name}</div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">{reg.course}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-success-600">${reg.amount}</span>
                  {getStatusBadge(reg.status)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-gold-500" />
              سجل النشاطات
            </h3>
          </div>
          <div className="space-y-3">
            {activityLogs.slice(0, 4).map(log => (
              <div key={log.id} className="flex items-start gap-3 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  log.type === 'registration' ? 'bg-primary-500' :
                  log.type === 'payment' ? 'bg-success-500' :
                  log.type === 'coupon' ? 'bg-gold-500' :
                  log.type === 'user' ? 'bg-accent-500' : 'bg-gray-500'
                }`} />
                <div className="flex-1">
                  <div className="text-sm text-sketch-ink dark:text-white">
                    {log.action}: {log.target}
                  </div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">
                    {log.user} • {log.date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-gold-500" />
              الكوبونات الأكثر استخداماً
            </h3>
            <Link to="/admin/coupons" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {coupons.filter(c => c.status === 'active').slice(0, 3).map(coupon => (
              <div key={coupon.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-primary-600 dark:text-primary-400">{coupon.code}</span>
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">
                    {coupon.type === 'percent' ? `${coupon.discount}%` : `$${coupon.discount}`}
                  </span>
                </div>
                <div className="text-sm text-sketch-pencil dark:text-gray-400">
                  {coupon.usedCount}/{coupon.usageLimit} استخدام
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sketch-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-success-500" />
              آخر المدفوعات
            </h3>
            <Link to="/admin/payments" className="text-sm text-primary-500 hover:underline">عرض الكل</Link>
          </div>
          <div className="space-y-3">
            {payments.slice(0, 3).map(payment => (
              <div key={payment.id} className="flex items-center justify-between p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div>
                  <div className="font-medium text-sketch-ink dark:text-white">{payment.studentName}</div>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">{payment.date}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-success-600">${payment.amount}</span>
                  {getStatusBadge(payment.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Overview;
