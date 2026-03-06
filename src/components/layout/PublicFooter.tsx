import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

const PublicFooter: React.FC = () => {
  return (
    <footer className="relative z-10 bg-gradient-to-b from-sketch-ink to-dark-950 text-white py-6 sm:py-12 pb-20 sm:pb-12 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col items-center gap-6 sm:gap-8 text-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="font-bold text-lg sm:text-2xl font-cairo">
              عربي مع إنجليزي
            </span>
          </div>
          <p className="text-gray-400 text-sm max-w-md">
            منصة تعليمية متكاملة لتعلم اللغة الإنجليزية للناطقين بالعربية
          </p>
          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent rounded-full" />
          <nav aria-label="روابط التذييل" className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-gray-400 text-sm">
            <Link to="/terms" className="hover:text-primary-400 transition-colors">
              الشروط والأحكام
            </Link>
            <Link to="/privacy" className="hover:text-primary-400 transition-colors">
              سياسة الخصوصية
            </Link>
            <Link to="/contact" className="hover:text-primary-400 transition-colors">
              تواصل معنا
            </Link>
            <Link to="/about" className="hover:text-primary-400 transition-colors">
              من نحن
            </Link>
          </nav>
          <p className="text-gray-500 text-xs">
            © 2026 عربي مع إنجليزي — جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
