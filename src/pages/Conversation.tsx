import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Mic, Volume2, Users, Clock, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import SpeakButton from '../components/SpeakButton';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

const Conversation: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('scenarios');
  const { speak, speaking } = useTextToSpeech();

  const conversationScenarios = [
    {
      id: 1,
      title: 'في المطعم',
      titleEn: 'At the Restaurant',
      description: 'تعلم كيفية طلب الطعام والتفاعل مع النادل',
      level: 'مبتدئ',
      duration: 15,
      participants: 2,
      image: '🍽️'
    },
    {
      id: 2,
      title: 'في المطار',
      titleEn: 'At the Airport',
      description: 'محادثات السفر وإجراءات المطار',
      level: 'متوسط',
      duration: 20,
      participants: 3,
      image: '✈️'
    },
    {
      id: 3,
      title: 'مقابلة عمل',
      titleEn: 'Job Interview',
      description: 'تدرب على مقابلات العمل باللغة الإنجليزية',
      level: 'متقدم',
      duration: 25,
      participants: 2,
      image: '💼'
    }
  ];

  const practiceHistory = [
    {
      id: 1,
      scenario: 'في المطعم',
      score: 85,
      duration: 12,
      completedAt: '2024-01-15',
      mistakes: 3
    },
    {
      id: 2,
      scenario: 'التسوق',
      score: 92,
      duration: 18,
      completedAt: '2024-01-14',
      mistakes: 1
    }
  ];

  const conversationTips = [
    'استمع جيداً قبل الرد',
    'لا تخف من الأخطاء',
    'استخدم الإيماءات للمساعدة',
    'تدرب على النطق يومياً',
    'اطرح أسئلة للتوضيح'
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">المحادثة</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card text-center"
        >
          <MessageCircle className="w-8 h-8 text-primary-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">24</h3>
          <p className="text-gray-600 dark:text-gray-400">محادثة مكتملة</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card text-center"
        >
          <Clock className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">6.5</h3>
          <p className="text-gray-600 dark:text-gray-400">ساعات تدريب</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center"
        >
          <Volume2 className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">89%</h3>
          <p className="text-gray-600 dark:text-gray-400">دقة النطق</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card text-center"
        >
          <Users className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">12</h3>
          <p className="text-gray-600 dark:text-gray-400">سيناريو متاح</p>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-dark-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('scenarios')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'scenarios'
              ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          السيناريوهات
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'history'
              ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          سجل التدريب
        </button>
        <button
          onClick={() => setActiveTab('tips')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'tips'
              ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          نصائح
        </button>
      </div>

      {/* Scenarios Tab */}
      {activeTab === 'scenarios' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {conversationScenarios.map((scenario, index) => (
            <motion.div
              key={scenario.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="text-center mb-4">
                <div className="text-4xl mb-3">{scenario.image}</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {scenario.title}
                </h3>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-sm text-gray-500">{scenario.titleEn}</p>
                  <SpeakButton
                    text={scenario.titleEn}
                    speaking={speaking}
                    onSpeak={speak}
                    id={`convo-scenario-${scenario.id}`}
                    size="xs"
                  />
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {scenario.description}
                </p>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">المستوى:</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    scenario.level === 'مبتدئ' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                    scenario.level === 'متوسط' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400' :
                    'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                  }`}>
                    {scenario.level}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">المدة:</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {scenario.duration} دقيقة
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">المشاركون:</span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {scenario.participants}
                  </span>
                </div>
              </div>
              
              <button className="w-full btn-primary flex items-center justify-center gap-2">
                <Play className="w-4 h-4" />
                بدء المحادثة
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {practiceHistory.map((session, index) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {session.scenario}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {session.completedAt}
                  </p>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">النتيجة</p>
                    <p className="text-xl font-bold text-green-600">{session.score}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">المدة</p>
                    <p className="text-lg font-semibold">{session.duration}د</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">الأخطاء</p>
                    <p className="text-lg font-semibold text-red-500">{session.mistakes}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Tips Tab */}
      {activeTab === 'tips' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            نصائح لتحسين المحادثة
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {conversationTips.map((tip, index) => (
              <div key={index} className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-dark-800 rounded-lg">
                <div className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </div>
                <p className="text-gray-700 dark:text-gray-300">{tip}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Conversation;