import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Star, History } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import SpeakButton from '../components/SpeakButton';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

const Dictionary: React.FC = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const { speak, speaking } = useTextToSpeech();

  const recentSearches = [
    'hello', 'beautiful', 'important', 'education', 'technology'
  ];

  const popularWords = [
    { word: 'Hello', arabic: 'مرحبا', pronunciation: '/həˈloʊ/', category: 'greeting' },
    { word: 'Thank you', arabic: 'شكراً لك', pronunciation: '/θæŋk juː/', category: 'courtesy' },
    { word: 'Beautiful', arabic: 'جميل', pronunciation: '/ˈbjuːtɪfəl/', category: 'adjective' },
    { word: 'Important', arabic: 'مهم', pronunciation: '/ɪmˈpɔːrtənt/', category: 'adjective' }
  ];

  const handleSearch = () => {
    if (searchTerm.trim()) {
      // Mock search result
      setSearchResult({
        word: searchTerm,
        arabic: 'ترجمة تجريبية',
        pronunciation: '/example/',
        partOfSpeech: 'noun',
        definition: 'تعريف تجريبي للكلمة',
        examples: ['Example sentence 1', 'Example sentence 2']
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">القاموس</h1>
      </div>

      {/* Search Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="ابحث عن كلمة..."
              className="input-field pr-12"
            />
          </div>
          <button onClick={handleSearch} className="btn-primary">
            بحث
          </button>
        </div>
      </motion.div>

      {/* Search Result */}
      {searchResult && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {searchResult.word}
              </h2>
              <p className="text-lg text-primary-500 mb-2">{searchResult.arabic}</p>
              <p className="text-gray-600 dark:text-gray-400">{searchResult.pronunciation}</p>
            </div>
            <SpeakButton
              text={searchResult.word}
              speaking={speaking}
              onSpeak={speak}
              id="dict-search-result"
              size="md"
            />
          </div>
          
          <div className="space-y-4">
            <div>
              <span className="inline-block bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-3 py-1 rounded-full text-sm">
                {searchResult.partOfSpeech}
              </span>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">التعريف:</h3>
              <p className="text-gray-700 dark:text-gray-300">{searchResult.definition}</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">أمثلة:</h3>
              <ul className="space-y-1">
                {searchResult.examples.map((example: string, index: number) => (
                  <li key={index} className="text-gray-700 dark:text-gray-300">• {example}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Searches */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <History className="w-5 h-5" />
            عمليات البحث الأخيرة
          </h3>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((word, index) => (
              <button
                key={index}
                onClick={() => setSearchTerm(word)}
                className="px-3 py-1 bg-gray-100 dark:bg-dark-700 rounded-full text-sm hover:bg-primary-100 dark:hover:bg-primary-900/20 transition-colors"
              >
                {word}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Popular Words */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Star className="w-5 h-5" />
            الكلمات الشائعة
          </h3>
          <div className="space-y-3">
            {popularWords.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 cursor-pointer">
                <div>
                  <p className="font-medium">{item.word}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.arabic}</p>
                </div>
                <SpeakButton
                  text={item.word}
                  speaking={speaking}
                  onSpeak={speak}
                  id={`dict-popular-${index}`}
                  size="xs"
                />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dictionary;