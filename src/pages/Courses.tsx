import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Grid, List } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import CourseCard from '../components/courses/CourseCard';
import Select from '../components/ui/Select';
import { Course } from '../types';

const Courses: React.FC = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Mock data
  const courses: Course[] = [
    {
      id: 1,
      title: 'أساسيات اللغة الإنجليزية',
      titleEn: 'English Basics',
      description: 'تعلم أساسيات اللغة الإنجليزية من الصفر',
      descriptionEn: 'Learn English basics from scratch',
      image: '',
      level: 'beginner',
      duration: 120,
      lessonsCount: 15,
      price: 0,
      status: 'published',
      studentsCount: 234,
      instructor: 'أحمد محمد',
      category: 'أساسيات',
      createdAt: '2024-01-01'
    },
    {
      id: 2,
      title: 'المحادثة اليومية',
      titleEn: 'Daily Conversation',
      description: 'تطوير مهارات المحادثة في المواقف اليومية',
      descriptionEn: 'Develop conversation skills for daily situations',
      image: '',
      level: 'intermediate',
      duration: 90,
      lessonsCount: 12,
      price: 99,
      status: 'published',
      studentsCount: 156,
      instructor: 'فاطمة علي',
      category: 'محادثة',
      createdAt: '2024-01-02'
    },
    {
      id: 3,
      title: 'قواعد اللغة المتقدمة',
      titleEn: 'Advanced Grammar',
      description: 'إتقان قواعد اللغة الإنجليزية المتقدمة',
      descriptionEn: 'Master advanced English grammar',
      image: '',
      level: 'advanced',
      duration: 150,
      lessonsCount: 20,
      price: 149,
      status: 'published',
      studentsCount: 89,
      instructor: 'محمد خالد',
      category: 'قواعد',
      createdAt: '2024-01-03'
    }
  ];

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.titleEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = selectedLevel === 'all' || course.level === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  const handleEnroll = (courseId: number) => {
    console.log('Enrolling in course:', courseId);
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">الكورسات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">اكتشف وتعلم من مجموعة متنوعة من الكورسات</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'grid' 
                ? 'bg-primary-400 text-white' 
                : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-400'
            }`}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'list' 
                ? 'bg-primary-400 text-white' 
                : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-400'
            }`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={t('search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-dark-700 rounded-lg bg-white dark:bg-dark-800 focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none"
            />
          </div>

          {/* Level Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <Select
              options={[
                { value: 'all', label: t('all') },
                { value: 'beginner', label: t('beginner') },
                { value: 'intermediate', label: t('intermediate') },
                { value: 'advanced', label: t('advanced') }
              ]}
              value={selectedLevel}
              onChange={setSelectedLevel}
              className="w-48"
            />
          </div>
        </div>
      </motion.div>

      {/* Courses Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
            : 'grid-cols-1'
        }`}
      >
        {filteredCourses.map((course, index) => (
          <motion.div
            key={course.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <CourseCard course={course} onEnroll={handleEnroll} />
          </motion.div>
        ))}
      </motion.div>

      {filteredCourses.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <div className="text-gray-400 text-lg">لا توجد كورسات تطابق البحث</div>
        </motion.div>
      )}
    </div>
  );
};

export default Courses;