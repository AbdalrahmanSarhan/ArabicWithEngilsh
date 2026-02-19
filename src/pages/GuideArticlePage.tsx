import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Eye, Star, ArrowRight, Tag, Calendar } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import SpeakButton from '../components/SpeakButton';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

interface ArticleCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr?: string;
  icon?: string;
  color?: string;
}

interface ArticleTag {
  id: string;
  nameAr: string;
  nameEn?: string;
  slug: string;
}

interface Article {
  id: string;
  titleAr: string;
  titleEn?: string;
  slug: string;
  excerptAr?: string;
  contentAr?: string;
  coverImage?: string;
  views: number;
  readingTimeMinutes: number;
  isFeatured: boolean;
  publishedAt?: string;
  categoryId?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  ogImage?: string;
}

interface ArticleData {
  article: Article;
  category: ArticleCategory | null;
  tags: ArticleTag[];
}

interface RelatedArticle {
  article: Article;
  category: ArticleCategory | null;
}

const GuideArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const { speak, stop, speaking } = useTextToSpeech();
  const [data, setData] = useState<ArticleData | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<RelatedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchArticle = async () => {
      if (!slug) { setError(true); setLoading(false); return; }
      try {
        const res = await fetch(`/api/articles/slug/${slug}`);
        if (res.ok) {
          const articleData: ArticleData = await res.json();
          setData(articleData);

          document.title = articleData.article.seoTitle || articleData.article.titleAr || 'عربي مع إنجليزي';

          const setMeta = (name: string, content: string, property = false) => {
            const attr = property ? 'property' : 'name';
            let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
            if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el); }
            el.content = content;
          };

          setMeta('description', articleData.article.seoDescription || articleData.article.excerptAr || '');
          setMeta('og:title', articleData.article.seoTitle || articleData.article.titleAr || '', true);
          setMeta('og:description', articleData.article.seoDescription || articleData.article.excerptAr || '', true);
          setMeta('og:type', 'article', true);
          setMeta('og:url', window.location.href, true);
          if (articleData.article.ogImage || articleData.article.coverImage) {
            setMeta('og:image', articleData.article.ogImage || articleData.article.coverImage || '', true);
          }
          if (articleData.article.seoKeywords?.length) {
            setMeta('keywords', articleData.article.seoKeywords.join(', '));
          }

          const jsonLd = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: articleData.article.titleAr,
            description: articleData.article.seoDescription || articleData.article.excerptAr || '',
            image: articleData.article.ogImage || articleData.article.coverImage || '',
            datePublished: articleData.article.publishedAt || '',
            url: window.location.href,
            publisher: { '@type': 'Organization', name: 'عربي مع إنجليزي' },
          };
          let scriptEl = document.querySelector('script[type="application/ld+json"]');
          if (!scriptEl) { scriptEl = document.createElement('script'); scriptEl.setAttribute('type', 'application/ld+json'); document.head.appendChild(scriptEl); }
          scriptEl.textContent = JSON.stringify(jsonLd);

          if (articleData.category) {
            try {
              const relRes = await fetch(`/api/articles/category/${articleData.category.slug}`);
              if (relRes.ok) {
                const allCat: RelatedArticle[] = await relRes.json();
                setRelatedArticles(allCat.filter(a => a.article.id !== articleData.article.id).slice(0, 3));
              }
            } catch {}
          }
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching article:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
    return () => {
      stop();
      document.title = 'عربي مع إنجليزي';
      const jsonLdScript = document.querySelector('script[type="application/ld+json"]');
      if (jsonLdScript) jsonLdScript.remove();
      ['description', 'keywords'].forEach(n => { const el = document.querySelector(`meta[name="${n}"]`); if (el) el.remove(); });
      ['og:title', 'og:description', 'og:type', 'og:url', 'og:image'].forEach(n => { const el = document.querySelector(`meta[property="${n}"]`); if (el) el.remove(); });
    };
  }, [slug]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const renderInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    const regex = /\*\*(.+?)\*\*/g;
    let lastIndex = 0;
    let match;
    let key = 0;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) parts.push(<span key={key++}>{text.slice(lastIndex, match.index)}</span>);
      parts.push(<strong key={key++} className="font-bold">{match[1]}</strong>);
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) parts.push(<span key={key++}>{text.slice(lastIndex)}</span>);
    return parts.length > 0 ? parts : [<span key={0}>{text}</span>];
  };

  const renderTextBlock = (text: string, blockKey: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: string[] = [];
    let key = 0;

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`${blockKey}-ul-${key++}`} className={`list-disc list-inside space-y-1.5 my-3 pr-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
            {listItems.map((li, i) => <li key={i} className="leading-relaxed">{renderInlineMarkdown(li)}</li>)}
          </ul>
        );
        listItems = [];
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) { flushList(); continue; }

      if (trimmed.startsWith('# ')) {
        flushList();
        elements.push(<h2 key={`${blockKey}-h2-${key++}`} className={`text-2xl font-bold font-cairo mt-8 mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{renderInlineMarkdown(trimmed.slice(2))}</h2>);
      } else if (trimmed.startsWith('## ')) {
        flushList();
        elements.push(<h3 key={`${blockKey}-h3-${key++}`} className={`text-xl font-bold font-cairo mt-6 mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{renderInlineMarkdown(trimmed.slice(3))}</h3>);
      } else if (trimmed.startsWith('### ')) {
        flushList();
        elements.push(<h4 key={`${blockKey}-h4-${key++}`} className={`text-lg font-bold font-cairo mt-5 mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{renderInlineMarkdown(trimmed.slice(4))}</h4>);
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        listItems.push(trimmed.slice(2));
      } else {
        flushList();
        elements.push(<p key={`${blockKey}-p-${key++}`} className={`leading-relaxed my-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{renderInlineMarkdown(trimmed)}</p>);
      }
    }
    flushList();
    return elements;
  };

  const renderTable = (content: string) => {
    const lines = content.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) return <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>{content}</p>;

    const parseRow = (line: string) => line.split('|').map(c => c.trim()).filter(Boolean);
    const headers = parseRow(lines[0]);
    const startIdx = lines[1]?.includes('---') ? 2 : 1;
    const rows = lines.slice(startIdx).map(parseRow);

    return (
      <div className="overflow-x-auto my-4 rounded-xl border-2" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className={theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}>
              {headers.map((h, i) => (
                <th key={i} className={`px-4 py-3 text-right font-bold font-cairo ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={`border-t ${theme === 'dark' ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'}`}>
                {row.map((cell, j) => (
                  <td key={j} className={`px-4 py-3 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{renderInlineMarkdown(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderQuiz = (content: string, quizId: string) => {
    const lines = content.trim().split('\n').filter(l => l.trim());
    const questionLine = lines.find(l => !l.startsWith('-') && !l.startsWith('*'));
    const options = lines.filter(l => l.startsWith('-') || l.startsWith('*'));
    const selected = quizAnswers[quizId];

    return (
      <div className={`my-6 rounded-2xl border-2 overflow-hidden ${theme === 'dark' ? 'border-indigo-800 bg-indigo-900/20' : 'border-indigo-200 bg-indigo-50/50'}`}>
        <div className={`px-5 py-3 flex items-center gap-2 ${theme === 'dark' ? 'bg-indigo-900/40' : 'bg-indigo-100'}`}>
          <span className="text-xl">🧠</span>
          <span className={`font-bold font-cairo ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-700'}`}>اختبر نفسك</span>
        </div>
        <div className="p-5">
          {questionLine && <p className={`font-bold mb-4 text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{renderInlineMarkdown(questionLine)}</p>}
          <div className="space-y-2">
            {options.map((opt, i) => {
              const isCorrect = opt.startsWith('*');
              const text = opt.slice(1).trim();
              const optId = `${quizId}-${i}`;
              const isSelected = selected === optId;
              const showResult = !!selected;

              let optClass = `w-full text-right px-4 py-3 rounded-xl border-2 transition-all font-medium `;
              if (showResult && isSelected && isCorrect) {
                optClass += theme === 'dark' ? 'border-green-500 bg-green-900/30 text-green-300' : 'border-green-500 bg-green-50 text-green-700';
              } else if (showResult && isSelected && !isCorrect) {
                optClass += theme === 'dark' ? 'border-red-500 bg-red-900/30 text-red-300' : 'border-red-500 bg-red-50 text-red-700';
              } else if (showResult && isCorrect) {
                optClass += theme === 'dark' ? 'border-green-500/50 bg-green-900/10 text-green-400' : 'border-green-300 bg-green-50/50 text-green-600';
              } else {
                optClass += theme === 'dark' ? 'border-gray-700 bg-gray-800 text-gray-300 hover:border-indigo-500' : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-400';
              }

              return (
                <button
                  key={i}
                  onClick={() => !selected && setQuizAnswers(prev => ({ ...prev, [quizId]: optId }))}
                  disabled={!!selected}
                  className={optClass}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs flex-shrink-0 ${
                      showResult && isCorrect ? 'border-green-500 bg-green-500 text-white' :
                      showResult && isSelected && !isCorrect ? 'border-red-500 bg-red-500 text-white' :
                      theme === 'dark' ? 'border-gray-600' : 'border-gray-300'
                    }`}>
                      {showResult && isCorrect ? '✓' : showResult && isSelected ? '✗' : String.fromCharCode(1571 + i)}
                    </span>
                    {renderInlineMarkdown(text)}
                  </span>
                </button>
              );
            })}
          </div>
          {selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
              <button
                onClick={() => setQuizAnswers(prev => { const n = { ...prev }; delete n[quizId]; return n; })}
                className={`text-sm px-4 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                إعادة المحاولة
              </button>
            </motion.div>
          )}
        </div>
      </div>
    );
  };

  const renderAudio = (content: string, audioId: string) => {
    const lines = content.trim().split('\n').filter(l => l.trim());
    return (
      <div className={`my-4 rounded-2xl border-2 overflow-hidden ${theme === 'dark' ? 'border-teal-800 bg-teal-900/20' : 'border-teal-200 bg-teal-50/50'}`}>
        <div className={`px-5 py-3 flex items-center gap-2 ${theme === 'dark' ? 'bg-teal-900/40' : 'bg-teal-100'}`}>
          <span className="text-xl">🔊</span>
          <span className={`font-bold font-cairo ${theme === 'dark' ? 'text-teal-300' : 'text-teal-700'}`}>استمع وتعلم</span>
        </div>
        <div className="p-5 space-y-3">
          {lines.map((line, i) => (
            <div key={i} className={`flex items-center justify-between gap-3 p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-white'} border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
              <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{renderInlineMarkdown(line)}</span>
              <SpeakButton
                text={line.replace(/\*\*/g, '')}
                speaking={speaking}
                onSpeak={speak}
                id={`${audioId}-${i}`}
                size="sm"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const blockStyles: Record<string, { emoji: string; title: string; border: string; bg: string; header: string; darkBorder: string; darkBg: string; darkHeader: string }> = {
    example: { emoji: '📦', title: 'مثال', border: 'border-blue-200', bg: 'bg-blue-50/50', header: 'bg-blue-100', darkBorder: 'border-blue-800', darkBg: 'bg-blue-900/20', darkHeader: 'bg-blue-900/40' },
    rule: { emoji: '📏', title: 'قاعدة نحوية', border: 'border-purple-200', bg: 'bg-purple-50/50', header: 'bg-purple-100', darkBorder: 'border-purple-800', darkBg: 'bg-purple-900/20', darkHeader: 'bg-purple-900/40' },
    tip: { emoji: '💡', title: 'نصيحة', border: 'border-green-200', bg: 'bg-green-50/50', header: 'bg-green-100', darkBorder: 'border-green-800', darkBg: 'bg-green-900/20', darkHeader: 'bg-green-900/40' },
    warning: { emoji: '⚠️', title: 'تحذير', border: 'border-amber-200', bg: 'bg-amber-50/50', header: 'bg-amber-100', darkBorder: 'border-amber-800', darkBg: 'bg-amber-900/20', darkHeader: 'bg-amber-900/40' },
    exercise: { emoji: '🎯', title: 'تمرين', border: 'border-orange-200', bg: 'bg-orange-50/50', header: 'bg-orange-100', darkBorder: 'border-orange-800', darkBg: 'bg-orange-900/20', darkHeader: 'bg-orange-900/40' },
  };

  const renderContent = (content: string) => {
    const elements: React.ReactNode[] = [];
    const blockRegex = /:::(example|rule|tip|warning|table|audio|quiz|exercise)\n([\s\S]*?):::/g;
    let lastIndex = 0;
    let match;
    let blockCount = 0;

    while ((match = blockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        const textBefore = content.slice(lastIndex, match.index).trim();
        if (textBefore) elements.push(<div key={`text-${blockCount}`}>{renderTextBlock(textBefore, `tb-${blockCount}`)}</div>);
      }

      const type = match[1];
      const blockContent = match[2].trim();
      const blockId = `block-${blockCount}`;

      if (type === 'table') {
        elements.push(<div key={blockId}>{renderTable(blockContent)}</div>);
      } else if (type === 'quiz') {
        elements.push(<div key={blockId}>{renderQuiz(blockContent, blockId)}</div>);
      } else if (type === 'audio') {
        elements.push(<div key={blockId}>{renderAudio(blockContent, blockId)}</div>);
      } else {
        const style = blockStyles[type];
        if (style) {
          elements.push(
            <motion.div key={blockId} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className={`my-6 rounded-2xl border-2 overflow-hidden ${theme === 'dark' ? `${style.darkBorder} ${style.darkBg}` : `${style.border} ${style.bg}`}`}
            >
              <div className={`px-5 py-3 flex items-center gap-2 ${theme === 'dark' ? style.darkHeader : style.header}`}>
                <span className="text-xl">{style.emoji}</span>
                <span className={`font-bold font-cairo ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{style.title}</span>
              </div>
              <div className="p-5">{renderTextBlock(blockContent, blockId)}</div>
            </motion.div>
          );
        }
      }

      lastIndex = blockRegex.lastIndex;
      blockCount++;
    }

    if (lastIndex < content.length) {
      const remaining = content.slice(lastIndex).trim();
      if (remaining) elements.push(<div key={`text-final`}>{renderTextBlock(remaining, 'tb-final')}</div>);
    }

    return elements;
  };

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className={`min-h-screen font-tajawal ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`} dir="rtl">
          <PublicNavbar />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4">
              <div className={`rounded-2xl p-8 animate-pulse ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                <div className={`h-8 rounded w-3/4 mb-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                <div className={`h-4 rounded w-1/2 mb-6 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                <div className="space-y-3">
                  {[1,2,3,4,5].map(i => <div key={i} className={`h-4 rounded ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />)}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className={`min-h-screen font-tajawal ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`} dir="rtl">
          <PublicNavbar />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="py-20">
                <div className={`w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <BookOpen className={`w-12 h-12 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`} />
                </div>
                <h1 className={`text-2xl font-bold font-cairo mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>المقال غير موجود</h1>
                <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>لم يتم العثور على المقال المطلوب</p>
                <Link to="/guide" className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors">
                  <ArrowRight className="w-4 h-4" /> العودة للدليل
                </Link>
              </motion.div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const { article, category, tags } = data;

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className={`min-h-screen font-tajawal ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`} dir="rtl">
        <PublicNavbar />
        <main id="main-content">
          <section className="relative pt-24 pb-12 bg-gradient-to-br from-blue-600 to-indigo-700 overflow-hidden">
            <div className="absolute inset-0">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
            </div>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
              <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-sm text-white/70 mb-6 flex-wrap">
                <Link to="/" className="hover:text-white transition-colors">الرئيسية</Link>
                <span>/</span>
                <Link to="/guide" className="hover:text-white transition-colors">الدليل الشامل</Link>
                {category && (
                  <>
                    <span>/</span>
                    <Link to={`/guide/category/${category.slug}`} className="hover:text-white transition-colors">{category.nameAr}</Link>
                  </>
                )}
                <span>/</span>
                <span className="text-white font-medium truncate max-w-[200px]">{article.titleAr}</span>
              </motion.nav>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {category && (
                    <Link to={`/guide/category/${category.slug}`} className="inline-block text-xs px-3 py-1.5 rounded-full font-bold bg-white/20 backdrop-blur-sm text-white border border-white/20 hover:bg-white/30 transition-colors">
                      {category.nameAr}
                    </Link>
                  )}
                  {article.isFeatured && (
                    <span className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-full font-bold bg-amber-500/80 text-white">
                      <Star className="w-3 h-3" /> مميز
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 font-cairo leading-tight">
                  {article.titleAr}
                </h1>
                {article.titleEn && (
                  <p className="text-white/60 text-sm mb-4 font-inter" dir="ltr">{article.titleEn}</p>
                )}
                <div className="flex flex-wrap items-center gap-4 text-white/70 text-sm">
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {article.readingTimeMinutes} دقيقة قراءة</span>
                  <span className="flex items-center gap-1.5"><Eye className="w-4 h-4" /> {article.views} مشاهدة</span>
                  {article.publishedAt && (
                    <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {formatDate(article.publishedAt)}</span>
                  )}
                </div>
              </motion.div>
            </div>
          </section>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
            {article.coverImage && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 -mt-16 relative z-10">
                <img src={article.coverImage} alt={article.titleAr} className="w-full rounded-2xl shadow-2xl border-4 border-white dark:border-gray-800 object-cover max-h-[400px]" />
              </motion.div>
            )}

            <motion.article initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              className={`rounded-2xl border-2 p-6 sm:p-8 md:p-10 mb-8 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-lg`}
            >
              {article.contentAr ? (
                <div className="article-content">{renderContent(article.contentAr)}</div>
              ) : (
                <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}>لا يوجد محتوى لهذا المقال حالياً</p>
              )}
            </motion.article>

            {tags.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
                  {tags.map((tag) => (
                    <span key={tag.id} className={`text-xs px-3 py-1.5 rounded-full font-medium ${theme === 'dark' ? 'bg-gray-800 text-gray-400 border border-gray-700' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                      {tag.nameAr}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            <div className="mb-8">
              <Link to="/guide" className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-colors ${theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'}`}>
                <ArrowRight className="w-4 h-4" /> العودة للدليل الشامل
              </Link>
            </div>

            {relatedArticles.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <h2 className={`text-xl font-bold font-cairo ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>مقالات ذات صلة</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {relatedArticles.map((item, idx) => (
                    <Link key={item.article.id} to={`/guide/${item.article.slug}`}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.1 }}
                        whileHover={{ y: -4 }}
                        className={`group rounded-xl overflow-hidden border-2 transition-all duration-300 shadow-md hover:shadow-xl ${
                          theme === 'dark' ? 'bg-gray-800 border-gray-700 hover:border-blue-500' : 'bg-white border-gray-200 hover:border-blue-400'
                        }`}
                      >
                        {item.article.coverImage && (
                          <div className="h-32 overflow-hidden">
                            <img src={item.article.coverImage} alt={item.article.titleAr} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                        )}
                        <div className="p-4">
                          <h3 className={`font-bold font-cairo text-sm line-clamp-2 group-hover:text-blue-500 transition-colors ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {item.article.titleAr}
                          </h3>
                          <div className={`flex items-center gap-3 mt-2 text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {item.article.readingTimeMinutes} د</span>
                            <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {item.article.views}</span>
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default GuideArticlePage;
