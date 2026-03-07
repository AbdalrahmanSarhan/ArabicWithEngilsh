import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';

const SocialIcon: React.FC<{ type: string; className?: string }> = ({ type, className = "w-5 h-5" }) => {
  switch (type) {
    case 'instagram':
      return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>;
    case 'facebook':
      return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
    case 'twitter':
      return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
    case 'youtube':
      return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>;
    case 'tiktok':
      return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>;
    case 'linkedin':
      return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>;
    case 'telegram':
      return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>;
    default:
      return <BookOpen className={className} />;
  }
};

const PublicFooter: React.FC = () => {
  const { settings } = useSiteSettings();
  const socialLinks = settings?.socialLinks || {};
  const externalLinks = settings?.externalLinks || { website: '', custom: [] };

  const activeSocials = [
    { key: 'instagram', url: socialLinks.instagram },
    { key: 'facebook', url: socialLinks.facebook },
    { key: 'twitter', url: socialLinks.twitter },
    { key: 'youtube', url: socialLinks.youtube },
    { key: 'tiktok', url: socialLinks.tiktok },
    { key: 'linkedin', url: socialLinks.linkedin },
    { key: 'telegram', url: socialLinks.telegram },
  ].filter(s => s.url && s.url.trim() !== '' && /^https?:\/\//i.test(s.url));

  const activeCustomLinks = Array.isArray(externalLinks.custom)
    ? externalLinks.custom.filter(l => l.label && l.url && /^https?:\/\//i.test(l.url))
    : [];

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

          {activeSocials.length > 0 && (
            <div className="flex items-center gap-3">
              {activeSocials.map(social => (
                <a
                  key={social.key}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 sm:w-10 sm:h-10 bg-white/10 hover:bg-primary-500 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-110"
                  aria-label={`تابعنا على ${social.key === 'instagram' ? 'إنستغرام' : social.key === 'facebook' ? 'فيسبوك' : social.key === 'twitter' ? 'إكس (تويتر)' : social.key === 'youtube' ? 'يوتيوب' : social.key === 'tiktok' ? 'تيك توك' : social.key === 'linkedin' ? 'لينكد إن' : social.key === 'telegram' ? 'تيليغرام' : social.key}`}
                >
                  <SocialIcon type={social.key} className="w-4 h-4 sm:w-5 sm:h-5" />
                </a>
              ))}
            </div>
          )}

          {(externalLinks.website || activeCustomLinks.length > 0) && (
            <div className="flex flex-wrap items-center justify-center gap-3 text-gray-400 text-sm">
              {externalLinks.website && /^https?:\/\//i.test(externalLinks.website) && (
                <a
                  href={externalLinks.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-400 transition-colors"
                >
                  الموقع الخارجي
                </a>
              )}
              {activeCustomLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-400 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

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
