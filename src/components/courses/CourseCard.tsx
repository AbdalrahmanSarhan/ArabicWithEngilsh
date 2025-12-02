import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Users, Star, BookOpen } from 'lucide-react';
import { Course } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface CourseCardProps {
  course: Course;
  onEnroll?: (courseId: number) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onEnroll }) => {
  const { t, language } = useLanguage();

  const levelColors = {
    beginner: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
    intermediate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
    advanced: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="card hover:shadow-lg transition-all duration-300 cursor-pointer"
    >
      <div className="relative mb-4">
        <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/20 dark:to-primary-800/20 rounded-lg flex items-center justify-center">
          <BookOpen className="w-16 h-16 text-primary-400" />
        </div>
        <div className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${levelColors[course.level]}`}>
          {t(course.level)}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
          {language === 'ar' ? course.title : course.titleEn}
        </h3>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
          {language === 'ar' ? course.description : course.descriptionEn}
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{course.duration} دقيقة</span>
            </div>
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              <span>{course.lessonsCount} {t('lessons')}</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>4.8</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>{course.studentsCount || 0} طالب</span>
            </div>
            <span>•</span>
            <span>بواسطة: {course.instructor || 'مدرب معتمد'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-dark-700">
          <div className="text-lg font-bold text-primary-400">
            {course.price === 0 ? t('free') : `${course.price} ريال`}
          </div>
          <button
            onClick={() => onEnroll?.(course.id)}
            className="btn-primary text-sm px-4 py-2"
          >
            {t('enroll')}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;