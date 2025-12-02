import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PenTool, CheckCircle, X, Clock, Target, Award } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Exercise } from '../types';

const Exercises: React.FC = () => {
  const { t, language } = useLanguage();
  const [selectedType, setSelectedType] = useState<string>('all');
  const [currentExercise, setCurrentExercise] = useState<Exercise | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState<boolean>(false);

  // Mock data
  const exercises: Exercise[] = [
    {
      id: 1,
      lessonId: 1,
      title: 'اختر الإجابة الصحيحة',
      titleEn: 'Choose the Correct Answer',
      type: 'multiple_choice',
      question: 'ما معنى كلمة "Hello" بالعربية؟',
      questionEn: 'What does "Hello" mean in Arabic?',
      options: ['مرحبا', 'وداعا', 'شكرا', 'عفوا'],
      correctAnswer: 'مرحبا',
      points: 10,
      isActive: true
    },
    {
      id: 2,
      lessonId: 1,
      title: 'أكمل الجملة',
      titleEn: 'Complete the Sentence',
      type: 'fill_blank',
      question: 'My name __ Ahmed.',
      questionEn: 'My name __ Ahmed.',
      correctAnswer: 'is',
      points: 15,
      isActive: true
    },
    {
      id: 3,
      lessonId: 2,
      title: 'ترجم الجملة',
      titleEn: 'Translate the Sentence',
      type: 'translation',
      question: 'ترجم: "كيف حالك؟"',
      questionEn: 'Translate: "كيف حالك؟"',
      correctAnswer: 'How are you?',
      points: 20,
      isActive: true
    }
  ];

  const exerciseTypes = [
    { value: 'all', label: 'جميع التمارين' },
    { value: 'multiple_choice', label: 'اختيار متعدد' },
    { value: 'fill_blank', label: 'ملء الفراغات' },
    { value: 'translation', label: 'ترجمة' },
    { value: 'listening', label: 'استماع' }
  ];

  const filteredExercises = exercises.filter(exercise => 
    selectedType === 'all' || exercise.type === selectedType
  );

  const handleStartExercise = (exercise: Exercise) => {
    setCurrentExercise(exercise);
    setSelectedAnswer('');
    setShowResult(false);
  };

  const handleSubmitAnswer = () => {
    setShowResult(true);
  };

  const handleNextExercise = () => {
    const currentIndex = filteredExercises.findIndex(ex => ex.id === currentExercise?.id);
    if (currentIndex < filteredExercises.length - 1) {
      handleStartExercise(filteredExercises[currentIndex + 1]);
    } else {
      setCurrentExercise(null);
    }
  };

  const isCorrect = selectedAnswer.toLowerCase().trim() === currentExercise?.correctAnswer.toLowerCase().trim();

  if (currentExercise) {
    return (
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          {/* Exercise Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                <PenTool className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {language === 'ar' ? currentExercise.title : currentExercise.titleEn}
                </h2>
                <p className="text-sm text-gray-500">{currentExercise.points} نقطة</p>
              </div>
            </div>
            <button
              onClick={() => setCurrentExercise(null)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Question */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">
              {language === 'ar' ? currentExercise.question : currentExercise.questionEn}
            </h3>

            {/* Answer Input */}
            {currentExercise.type === 'multiple_choice' && currentExercise.options ? (
              <div className="space-y-3">
                {currentExercise.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedAnswer(option)}
                    disabled={showResult}
                    className={`w-full p-4 text-right rounded-lg border-2 transition-all ${
                      selectedAnswer === option
                        ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-dark-700 hover:border-gray-300 dark:hover:border-dark-600'
                    } ${showResult && option === currentExercise.correctAnswer ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : ''}
                    ${showResult && selectedAnswer === option && option !== currentExercise.correctAnswer ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option}</span>
                      {showResult && option === currentExercise.correctAnswer && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                      {showResult && selectedAnswer === option && option !== currentExercise.correctAnswer && (
                        <X className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <input
                type="text"
                value={selectedAnswer}
                onChange={(e) => setSelectedAnswer(e.target.value)}
                disabled={showResult}
                placeholder="اكتب إجابتك هنا..."
                className="w-full p-4 border-2 border-gray-200 dark:border-dark-700 rounded-lg focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 outline-none bg-white dark:bg-dark-800"
              />
            )}
          </div>

          {/* Result */}
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg mb-6 ${
                isCorrect 
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                  : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
              }`}
            >
              <div className="flex items-center gap-3">
                {isCorrect ? (
                  <CheckCircle className="w-6 h-6 text-green-500" />
                ) : (
                  <X className="w-6 h-6 text-red-500" />
                )}
                <div>
                  <p className={`font-semibold ${isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                    {isCorrect ? 'إجابة صحيحة!' : 'إجابة خاطئة'}
                  </p>
                  {!isCorrect && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      الإجابة الصحيحة: {currentExercise.correctAnswer}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentExercise(null)}
              className="btn-secondary"
            >
              العودة للقائمة
            </button>
            
            {!showResult ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                تأكيد الإجابة
              </button>
            ) : (
              <button
                onClick={handleNextExercise}
                className="btn-primary"
              >
                التمرين التالي
              </button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">التمارين</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">اختبر معرفتك وطور مهاراتك</p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6 text-primary-400" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">85%</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">معدل النجاح</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <CheckCircle className="w-6 h-6 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">24</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">تمارين مكتملة</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Award className="w-6 h-6 text-yellow-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">340</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">نقاط مكتسبة</p>
        </motion.div>
      </div>

      {/* Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
      >
        <h2 className="text-lg font-semibold mb-4">نوع التمرين</h2>
        <div className="flex flex-wrap gap-2">
          {exerciseTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setSelectedType(type.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedType === type.value
                  ? 'bg-primary-400 text-white'
                  : 'bg-gray-100 dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-700'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Exercises List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredExercises.map((exercise, index) => (
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card hover:shadow-lg transition-all duration-200 cursor-pointer"
            onClick={() => handleStartExercise(exercise)}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                <PenTool className="w-5 h-5 text-primary-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {language === 'ar' ? exercise.title : exercise.titleEn}
                </h3>
                <p className="text-sm text-gray-500">{exercise.points} نقطة</p>
              </div>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {language === 'ar' ? exercise.question : exercise.questionEn}
            </p>

            <div className="flex items-center justify-between">
              <span className="text-xs bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-2 py-1 rounded-full">
                {exercise.type === 'multiple_choice' ? 'اختيار متعدد' :
                 exercise.type === 'fill_blank' ? 'ملء الفراغات' :
                 exercise.type === 'translation' ? 'ترجمة' : 'استماع'}
              </span>
              <button className="text-primary-400 hover:text-primary-500 text-sm font-medium">
                ابدأ التمرين
              </button>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {filteredExercises.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <PenTool className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <div className="text-gray-400 text-lg">لا توجد تمارين متاحة</div>
        </motion.div>
      )}
    </div>
  );
};

export default Exercises;