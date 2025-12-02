import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, Search, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Select from '../../components/ui/Select';
import { useToast } from '../../components/ui/ToastContainer';

interface Course {
  id: number;
  title: string;
  titleEn: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  price: number;
  status: 'published' | 'draft';
  studentsCount: number;
}

const CourseManagement: React.FC = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([
    {
      id: 1,
      title: 'أساسيات اللغة الإنجليزية',
      titleEn: 'English Basics',
      description: 'كورس شامل لتعلم أساسيات اللغة الإنجليزية',
      level: 'beginner',
      duration: 30,
      price: 299,
      status: 'published',
      studentsCount: 234
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    titleEn: '',
    description: '',
    level: 'beginner' as Course['level'],
    duration: 0,
    price: 0
  });

  const handleAdd = () => {
    setSelectedCourse(null);
    setFormData({
      title: '',
      titleEn: '',
      description: '',
      level: 'beginner',
      duration: 0,
      price: 0
    });
    setIsModalOpen(true);
  };

  const handleEdit = (course: Course) => {
    setSelectedCourse(course);
    setFormData({
      title: course.title,
      titleEn: course.titleEn,
      description: course.description,
      level: course.level,
      duration: course.duration,
      price: course.price
    });
    setIsModalOpen(true);
  };

  const handleDelete = (course: Course) => {
    setSelectedCourse(course);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedCourse) {
      setCourses(prev => prev.map(course => 
        course.id === selectedCourse.id 
          ? { ...course, ...formData }
          : course
      ));
      showToast({
        type: 'success',
        title: 'تم التحديث بنجاح',
        message: 'تم تحديث الكورس بنجاح'
      });
    } else {
      const newCourse: Course = {
        id: Date.now(),
        ...formData,
        status: 'draft',
        studentsCount: 0
      };
      setCourses(prev => [...prev, newCourse]);
      showToast({
        type: 'success',
        title: 'تم الإضافة بنجاح',
        message: 'تم إضافة الكورس الجديد بنجاح'
      });
    }
    
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (selectedCourse) {
      setCourses(prev => prev.filter(course => course.id !== selectedCourse.id));
      showToast({
        type: 'success',
        title: 'تم الحذف بنجاح',
        message: 'تم حذف الكورس بنجاح'
      });
    }
  };

  const getLevelText = (level: Course['level']) => {
    const levels = {
      beginner: 'مبتدئ',
      intermediate: 'متوسط',
      advanced: 'متقدم'
    };
    return levels[level];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة الكورسات</h1>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          إضافة كورس جديد
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-600">
                <th className="text-right py-3 px-4 font-semibold">الكورس</th>
                <th className="text-right py-3 px-4 font-semibold">المستوى</th>
                <th className="text-right py-3 px-4 font-semibold">المدة</th>
                <th className="text-right py-3 px-4 font-semibold">السعر</th>
                <th className="text-right py-3 px-4 font-semibold">الحالة</th>
                <th className="text-right py-3 px-4 font-semibold">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b border-gray-100 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-800">
                  <td className="py-3 px-4">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{course.title}</h4>
                      <p className="text-sm text-gray-500">{course.titleEn}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                      {getLevelText(course.level)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{course.duration} ساعة</td>
                  <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{course.price} ر.س</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      course.status === 'published'
                        ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400'
                    }`}>
                      {course.status === 'published' ? 'منشور' : 'مسودة'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => navigate(`/admin/courses/${course.id}/lessons`)}
                        className="p-1 text-purple-600 hover:bg-purple-100 dark:hover:bg-purple-900/20 rounded"
                        title="إدارة الدروس"
                      >
                        <BookOpen className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(course)}
                        className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(course)}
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
        title={selectedCourse ? 'تعديل الكورس' : 'إضافة كورس جديد'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">العنوان بالعربية</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">العنوان بالإنجليزية</label>
              <input
                type="text"
                value={formData.titleEn}
                onChange={(e) => setFormData({...formData, titleEn: e.target.value})}
                className="input-field"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">الوصف</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="input-field resize-none"
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">المستوى</label>
              <Select
                options={[
                  { value: 'beginner', label: 'مبتدئ' },
                  { value: 'intermediate', label: 'متوسط' },
                  { value: 'advanced', label: 'متقدم' }
                ]}
                value={formData.level}
                onChange={(value) => setFormData({...formData, level: value as Course['level']})}
                placeholder="اختر المستوى"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">المدة (ساعة)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                className="input-field"
                min="1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">السعر (ر.س)</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})}
                className="input-field"
                min="0"
                required
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn-primary flex-1">
              {selectedCourse ? 'تحديث' : 'إضافة'}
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
        message={`هل أنت متأكد من حذف الكورس "${selectedCourse?.title}"؟`}
        confirmText="حذف"
        cancelText="إلغاء"
        type="danger"
      />
    </div>
  );
};

export default CourseManagement;