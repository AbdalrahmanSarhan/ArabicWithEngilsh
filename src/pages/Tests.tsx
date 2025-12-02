import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, Award, Play, BarChart3 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Tests: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('available');

  const availableTests = [
    {
      id: 1,
      title: 'اختبار المستوى المبتدئ',
      description: 'اختبر معرفتك بأساسيات اللغة الإنجليزية',
      duration: 30,
      questions: 25,
      difficulty: 'مبتدئ',
      category: 'عام'
    },
    {
      id: 2,
      title: 'اختبار القواعد المتوسط',
      description: 'اختبار شامل لقواعد اللغة الإنجليزية',
      duration: 45,
      questions: 35,
      difficulty: 'متوسط',
      category: 'قواعد'
    },
    {
      id: 3,
      title: 'اختبار المفردات المتقدم',
      description: 'اختبر مخزونك من المفردات الإنجليزية',
      duration: 60,
      questions: 50,
      difficulty: 'متقدم',
      category: 'مفردات'
    }
  ];

  const completedTests = [
    {
      id: 1,
      title: 'اختبار المستوى المبتدئ',
      score: 85,
      totalQuestions: 25,
      correctAnswers: 21,
      completedAt: '2024-01-15',
      duration: 28
    },
    {
      id: 2,
      title: 'اختبار المحادثة',
      score: 92,
      totalQuestions: 20,
      correctAnswers: 18,
      completedAt: '2024-01-10',
      duration: 35
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'مبتدئ': return 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400';
      case 'متوسط': return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'متقدم': return 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">الاختبارات</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card text-center"
        >
          <Award className="w-8 h-8 text-primary-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">12</h3>
          <p className="text-gray-600 dark:text-gray-400">اختبار مكتمل</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card text-center"
        >
          <BarChart3 className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">87%</h3>
          <p className="text-gray-600 dark:text-gray-400">متوسط النتائج</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center"
        >
          <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">45</h3>
          <p className="text-gray-600 dark:text-gray-400">دقيقة متوسط الوقت</p>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-dark-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('available')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'available'
              ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          الاختبارات المتاحة
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'completed'
              ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          الاختبارات المكتملة
        </button>
      </div>

      {/* Available Tests */}
      {activeTab === 'available' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableTests.map((test, index) => (
            <motion.div
              key={test.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {test.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                    {test.description}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">المدة:</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {test.duration} دقيقة
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">الأسئلة:</span>
                  <span>{test.questions} سؤال</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">المستوى:</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${getDifficultyColor(test.difficulty)}`}>
                    {test.difficulty}
                  </span>
                </div>
              </div>
              
              <button className="w-full btn-primary flex items-center justify-center gap-2">
                <Play className="w-4 h-4" />
                بدء الاختبار
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Completed Tests */}
      {activeTab === 'completed' && (
        <div className="space-y-4">
          {completedTests.map((test, index) => (
            <motion.div
              key={test.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {test.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    مكتمل في {test.completedAt}
                  </p>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="flex items-center gap-1 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">النتيجة</span>
                    </div>
                    <p className="text-xl font-bold text-green-600">{test.score}%</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center gap-1 mb-1">
                      <Clock className="w-4 h-4 text-blue-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">الوقت</span>
                    </div>
                    <p className="text-lg font-semibold">{test.duration}د</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">الإجابات الصحيحة</p>
                    <p className="text-lg font-semibold">
                      {test.correctAnswers}/{test.totalQuestions}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tests;