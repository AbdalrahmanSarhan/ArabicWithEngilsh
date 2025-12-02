import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, ArrowLeft, Play, FileText, Headphones, HelpCircle } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Select from '../../components/ui/Select';
import { useToast } from '../../components/ui/ToastContainer';
import { Lesson } from '../../types';

const LessonManagement: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [courseName, setCourseName] = useState('أساسيات اللغة الإنجليزية');
  const [lessons, setLessons] = useState<Lesson[]>([
    {
      id: 1,
      courseId: parseInt(courseId || '1'),
      title: 'مقدمة في اللغة الإنجليزية',
      titleEn: 'Introduction to English',
      description: 'درس تمهيدي لتعلم أساسيات اللغة الإنجليزية',
      content: 'محتوى الدرس...',
      videoUrl: 'https://example.com/video1.mp4',
      duration: 15,
      order: 1,
      type: 'video',
      isActive: true,
      createdAt: '2024-01-15'
    },
    {
      id: 2,
      courseId: parseInt(courseId || '1'),
      title: 'الحروف الإنجليزية',
      titleEn: 'English Alphabet',
      description: 'تعلم الحروف الإنجليزية ونطقها',
      content: 'محتوى الدرس...',
      audioUrl: 'https://example.com/audio1.mp3',
      duration: 20,
      order: 2,
      type: 'audio',
      isActive: true,
      createdAt: '2024-01-16'
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    titleEn: '',
    description: '',
    content: '',
    videoUrl: '',
    audioUrl: '',
    duration: 0,
    type: 'video' as Lesson['type']
  });

  const handleAdd = () => {
    setSelectedLesson(null);
    setFormData({
      title: '',
      titleEn: '',
      description: '',
      content: '',
      videoUrl: '',
      audioUrl: '',
      duration: 0,
      type: 'video'
    });
    setIsModalOpen(true);
  };

  const handleEdit = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setFormData({
      title: lesson.title,
      titleEn: lesson.titleEn,
      description: lesson.description,
      content: lesson.content,
      videoUrl: lesson.videoUrl || '',
      audioUrl: lesson.audioUrl || '',
      duration: lesson.duration,
      type: lesson.type
    });
    setIsModalOpen(true);
  };

  const handleDelete = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedLesson) {
      setLessons(prev => prev.map(lesson => 
        lesson.id === selectedLesson.id 
          ? { ...lesson, ...formData }
          : lesson
      ));
      showToast({
        type: 'success',
        title: 'تم التحديث بنجاح',
        message: 'تم تحديث الدرس بنجاح'
      });
    } else {
      const newLesson: Lesson = {
        id: Date.now(),
        courseId: parseInt(courseId || '1'),
        ...formData,
        order: lessons.length + 1,
        isActive: true,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setLessons(prev => [...prev, newLesson]);
      showToast({
        type: 'success',
        title: 'تم الإضافة بنجاح',
        message: 'تم إضافة الدرس الجديد بنجاح'
      });
    }
    
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (selectedLesson) {
      setLessons(prev => prev.filter(lesson => lesson.id !== selectedLesson.id));
      showToast({
        type: 'success',
        title: 'تم الحذف بنجاح',
        message: 'تم حذف الدرس بنجاح'
      });
    }
  };

  const getTypeIcon = (type: Lesson['type']) => {
    const icons = {
      video: Play,
      text: FileText,
      audio: Headphones,
      quiz: HelpCircle
    };
    return icons[type];
  };

  const getTypeText = (type: Lesson['type']) => {
    const types = {
      video: 'فيديو',
      text: 'نص',
      audio: 'صوت',
      quiz: 'اختبار'
    };
    return types[type];
  };

  const getTypeColor = (type: Lesson['type']) => {
    const colors = {
      video: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
      text: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
      audio: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
      quiz: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
    };
    return colors[type];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/courses')}
          className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">دروس الكورس</h1>
          <p className="text-gray-600 dark:text-gray-400">{courseName}</p>
        </div>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          إضافة درس جديد
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-600">
                <th className="text-right py-3 px-4 font-semibold">الترتيب</th>
                <th className="text-right py-3 px-4 font-semibold">الدرس</th>
                <th className="text-right py-3 px-4 font-semibold">النوع</th>
                <th className="text-right py-3 px-4 font-semibold">المدة</th>
                <th className="text-right py-3 px-4 font-semibold">الحالة</th>
                <th className="text-right py-3 px-4 font-semibold">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {lessons.sort((a, b) => a.order - b.order).map((lesson) => {
                const TypeIcon = getTypeIcon(lesson.type);
                return (
                  <tr key={lesson.id} className="border-b border-gray-100 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-800">
                    <td className="py-3 px-4">
                      <span className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center text-sm font-bold">
                        {lesson.order}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">{lesson.title}</h4>
                        <p className="text-sm text-gray-500">{lesson.titleEn}</p>
                        <p className="text-sm text-gray-400 mt-1">{lesson.description}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <TypeIcon className="w-4 h-4" />
                        <span className={`px-2 py-1 rounded-full text-xs ${getTypeColor(lesson.type)}`}>
                          {getTypeText(lesson.type)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{lesson.duration} دقيقة</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        lesson.isActive
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400'
                      }`}>
                        {lesson.isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(lesson)}
                          className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(lesson)}
                          className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedLesson ? 'تعديل الدرس' : 'إضافة درس جديد'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">عنوان الدرس بالعربية</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">عنوان الدرس بالإنجليزية</label>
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
            <label className="block text-sm font-medium mb-2">وصف الدرس</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="input-field resize-none"
              rows={2}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">محتوى الدرس</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({...formData, content: e.target.value})}
              className="input-field resize-none"
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">نوع الدرس</label>
              <Select
                options={[
                  { value: 'video', label: 'فيديو' },
                  { value: 'text', label: 'نص' },
                  { value: 'audio', label: 'صوت' },
                  { value: 'quiz', label: 'اختبار' }
                ]}
                value={formData.type}
                onChange={(value) => setFormData({...formData, type: value as Lesson['type']})}
                placeholder="اختر نوع الدرس"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">المدة (دقيقة)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                className="input-field"
                min="1"
                required
              />
            </div>
          </div>

          {formData.type === 'video' && (
            <div>
              <label className="block text-sm font-medium mb-2">رابط الفيديو</label>
              <input
                type="url"
                value={formData.videoUrl}
                onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                className="input-field"
                placeholder="https://example.com/video.mp4"
              />
            </div>
          )}

          {formData.type === 'audio' && (
            <div>
              <label className="block text-sm font-medium mb-2">رابط الصوت</label>
              <input
                type="url"
                value={formData.audioUrl}
                onChange={(e) => setFormData({...formData, audioUrl: e.target.value})}
                className="input-field"
                placeholder="https://example.com/audio.mp3"
              />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button type="submit" className="btn-primary flex-1">
              {selectedLesson ? 'تحديث' : 'إضافة'}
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
        message={`هل أنت متأكد من حذف الدرس "${selectedLesson?.title}"؟`}
        confirmText="حذف"
        cancelText="إلغاء"
        type="danger"
      />
    </div>
  );
};

export default LessonManagement;