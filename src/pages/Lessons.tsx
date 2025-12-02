import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Clock, BookOpen, CheckCircle, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Lesson } from '../types';

const Lessons: React.FC = () => {
  const { t, language } = useLanguage();
  const [selectedCourse, setSelectedCourse] = useState<number>(1);

  // Mock data
  const lessons: Lesson[] = [
    {
      id: 1,
      courseId: 1,
      title: 'مقدمة في اللغة الإنجليزية',
      titleEn: 'Introduction to English',
      content: 'محتوى الدرس الأول',
      contentEn: 'First lesson content',
      videoUrl: 'https://example.com/video1',
      duration: 15,
      order: 1,
      isActive: true
    },
    {
      id: 2,
      courseId: 1,
      title: 'الأبجدية الإنجليزية',
      titleEn: 'English Alphabet',
      content: 'تعلم الأبجدية الإنجليزية',
      contentEn: 'Learn the English alphabet',
      videoUrl: 'https://example.com/video2',
      duration: 20,
      order: 2,
      isActive: true
    },
    {
      id: 3,
      courseId: 1,
      title: 'الأرقام الأساسية',
      titleEn: 'Basic Numbers',
      content: 'تعلم الأرقام من 1 إلى 100',
      contentEn: 'Learn numbers from 1 to 100',
      videoUrl: 'https://example.com/video3',
      duration: 18,
      order: 3,
      isActive: true
    }
  ];

  const courses = [
    { id: 1, title: 'أساسيات اللغة الإنجليزية', titleEn: 'English Basics' },
    { id: 2, title: 'المحادثة اليومية', titleEn: 'Daily Conversation' },
    { id: 3, title: 'قواعد اللغة المتقدمة', titleEn: 'Advanced Grammar' }
  ];

  const filteredLessons = lessons.filter(lesson => lesson.courseId === selectedCourse);

  const getLessonStatus = (lessonId: number) => {
    // Mock completion status
    if (lessonId === 1) return 'completed';
    if (lessonId === 2) return 'current';
    return 'locked';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'current':
        return <Play className="w-5 h-5 text-primary-400" />;
      default:
        return <Lock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20';
      case 'current':
        return 'border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/20';
      default:
        return 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-60';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">الدروس</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">تابع تقدمك في الدروس المختلفة</p>
        </div>
      </motion.div>

      {/* Course Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <h2 className="text-lg font-semibold mb-4">اختر الكورس</h2>
        <div className="flex flex-wrap gap-2">
          {courses.map((course) => (
            <button
              key={course.id}
              onClick={() => setSelectedCourse(course.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCourse === course.id
                  ? 'bg-primary-400 text-white'
                  : 'bg-gray-100 dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-700'
              }`}
            >
              {language === 'ar' ? course.title : course.titleEn}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Lessons List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        {filteredLessons.map((lesson, index) => {
          const status = getLessonStatus(lesson.id);
          const isAccessible = status !== 'locked';
          
          return (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`card border-2 transition-all duration-200 ${getStatusColor(status)} ${
                isAccessible ? 'hover:shadow-md cursor-pointer' : 'cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Lesson Number & Status */}
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white dark:bg-dark-900 border-2 border-current">
                  {getStatusIcon(status)}
                </div>

                {/* Lesson Info */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {language === 'ar' ? lesson.title : lesson.titleEn}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {language === 'ar' ? lesson.content : lesson.contentEn}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{lesson.duration} دقيقة</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      <span>الدرس {lesson.order}</span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex items-center gap-2">
                  {status === 'completed' && (
                    <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                      مكتمل
                    </span>
                  )}
                  {status === 'current' && (
                    <button className="btn-primary text-sm px-4 py-2">
                      متابعة
                    </button>
                  )}
                  {status === 'locked' && (
                    <span className="text-sm text-gray-400">
                      مقفل
                    </span>
                  )}
                </div>
              </div>

              {/* Progress Bar for Current Lesson */}
              {status === 'current' && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <span>التقدم</span>
                    <span>65%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-primary-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: '65%' }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>

      {filteredLessons.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <BookOpen className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <div className="text-gray-400 text-lg">لا توجد دروس متاحة في هذا الكورس</div>
        </motion.div>
      )}
    </div>
  );
};

export default Lessons;