import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTrackContent } from '../hooks/useTrackContent';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Eye, Star, ArrowRight, Tag, Calendar, List, ChevronDown, ChevronUp, MessageCircle, Link2, Compass, Lightbulb, BookMarked, AlertTriangle, Target, Volume2, Brain, MessagesSquare, Layers } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import SpeakButton from '../components/SpeakButton';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';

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
  updatedAt?: string;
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

const MobileTOC: React.FC<{ headings: { id: string; text: string; level: number }[] }> = ({ headings }) => {
  const [open, setOpen] = useState(false);
  if (headings.length === 0) return null;
  return (
    <div className="lg:hidden mb-4">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 bg-white dark:bg-dark-800 rounded-xl border-2 border-dark-800/20 dark:border-dark-600 px-4 py-3 text-sm font-bold font-cairo text-sketch-ink dark:text-white shadow-sm"
        aria-expanded={open}
        aria-controls="mobile-toc-list"
      >
        <span className="flex items-center gap-2">
          <List className="w-4 h-4" /> فهرس المقال
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <motion.nav
          id="mobile-toc-list"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-1 bg-white dark:bg-dark-800 rounded-xl border-2 border-dark-800/20 dark:border-dark-600 px-4 py-3 space-y-1.5"
        >
          {headings.map(h => (
            <a
              key={h.id}
              href={`#${h.id}`}
              onClick={() => setOpen(false)}
              className={`block text-xs py-1 px-2 rounded transition-colors hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 text-sketch-pencil dark:text-gray-400 ${h.level === 3 ? 'pr-6' : ''}`}
            >
              {h.text}
            </a>
          ))}
        </motion.nav>
      )}
    </div>
  );
};

const GuideArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const { speak, stop, speaking } = useTextToSpeech();
  const [data, setData] = useState<ArticleData | null>(null);
  const trackArgs = useMemo(() => data?.article ? { type: 'article' as const, id: data.article.id, slug: data.article.slug, title: data.article.titleAr } : null, [data]);
  useTrackContent(trackArgs);
  const [relatedArticles, setRelatedArticles] = useState<RelatedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [readProgress, setReadProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [milestone, setMilestone] = useState<string | null>(null);
  const milestoneShownRef = React.useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      const clamped = Math.min(progress, 100);
      setReadProgress(clamped);
      setShowBackToTop(clamped > 30);

      if (clamped >= 90 && !milestoneShownRef.current.has('finish')) {
        milestoneShownRef.current.add('finish');
        setMilestone('أوشكت على الانتهاء!');
        setTimeout(() => setMilestone(null), 3000);
      } else if (clamped >= 50 && clamped < 90 && !milestoneShownRef.current.has('half')) {
        milestoneShownRef.current.add('half');
        setMilestone('أنت في المنتصف!');
        setTimeout(() => setMilestone(null), 3000);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchArticle = async () => {
      if (!slug) { setError(true); setLoading(false); return; }
      try {
        const res = await fetch(`/api/articles/slug/${slug}`);
        if (res.ok) {
          const articleData: ArticleData = await res.json();
          setData(articleData);

          const base = getBaseUrl();
          const title = articleData.article.seoTitle || articleData.article.titleAr || 'عربي مع إنجليزي';
          const description = articleData.article.seoDescription || articleData.article.excerptAr || '';
          const articleUrl = `${base}/guide/${articleData.article.slug}`;
          const image = articleData.article.ogImage || articleData.article.coverImage || '';

          const breadcrumbLd = {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: base },
              { '@type': 'ListItem', position: 2, name: 'الدليل الشامل', item: `${base}/guide` },
              ...(articleData.category ? [{ '@type': 'ListItem', position: 3, name: articleData.category.nameAr, item: `${base}/guide/category/${articleData.category.slug}` }] : []),
              { '@type': 'ListItem', position: articleData.category ? 4 : 3, name: articleData.article.titleAr, item: articleUrl },
            ],
          };

          const contentText = articleData.article.contentAr || '';
          const strippedText = contentText.replace(/:::\w+/g, '').replace(/[#*|`\[\]()>-]/g, ' ').replace(/\s+/g, ' ').trim();
          const wordCount = (strippedText.match(/[\u0600-\u06FF]+/g) || []).length + (strippedText.match(/[a-zA-Z]+/g) || []).length;

          const articleLd: Record<string, any> = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: articleData.article.titleAr,
            description,
            image,
            datePublished: articleData.article.publishedAt || '',
            dateModified: articleData.article.updatedAt || articleData.article.publishedAt || '',
            author: { '@type': 'Organization', name: 'عربي مع إنجليزي', url: base },
            publisher: { '@type': 'Organization', name: 'عربي مع إنجليزي', url: base, logo: { '@type': 'ImageObject', url: `${base}/ازرق.svg` } },
            mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
            url: articleUrl,
            inLanguage: 'ar',
            isPartOf: { '@type': 'WebSite', name: 'عربي مع إنجليزي', url: base },
          };
          if (wordCount > 0) articleLd.wordCount = wordCount;
          if (articleData.category) articleLd.articleSection = articleData.category.nameAr;
          if (articleData.article.seoKeywords && articleData.article.seoKeywords.length > 0) {
            articleLd.keywords = articleData.article.seoKeywords.join(', ');
          }

          setPageSEO({
            title,
            description,
            canonical: articleUrl,
            ogImage: image || undefined,
            ogType: 'article',
            keywords: articleData.article.seoKeywords || undefined,
            publishedTime: articleData.article.publishedAt || undefined,
            modifiedTime: articleData.article.updatedAt || articleData.article.publishedAt || undefined,
            articleSection: articleData.category?.nameAr,
            articleTags: articleData.article.seoKeywords || undefined,
            jsonLd: [articleLd, breadcrumbLd],
          });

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
    milestoneShownRef.current = new Set();
    setMilestone(null);
    return () => {
      stop();
      cleanupSEO();
    };
  }, [slug]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const isEnglishText = (text: string): boolean => {
    const clean = text.replace(/[^a-zA-Z\u0600-\u06FF]/g, '');
    if (clean.length === 0) return false;
    const latin = (clean.match(/[a-zA-Z]/g) || []).length;
    return latin / clean.length > 0.5;
  };

  const renderInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    const regex = /\*\*(.+?)\*\*/g;
    let lastIndex = 0;
    let match;
    let key = 0;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        const seg = text.slice(lastIndex, match.index);
        parts.push(<span key={key++} dir={isEnglishText(seg) ? 'ltr' : undefined}>{seg}</span>);
      }
      parts.push(<strong key={key++} className="font-bold" dir={isEnglishText(match[1]) ? 'ltr' : undefined}>{match[1]}</strong>);
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      const seg = text.slice(lastIndex);
      parts.push(<span key={key++} dir={isEnglishText(seg) ? 'ltr' : undefined}>{seg}</span>);
    }
    return parts.length > 0 ? parts : [<span key={0} dir={isEnglishText(text) ? 'ltr' : undefined}>{text}</span>];
  };

  const makeHeadingId = (text: string, index: number) => {
    const clean = text.replace(/\*\*/g, '').trim();
    const slug = clean.replace(/[^\w\u0600-\u06FF\s-]/g, '').replace(/\s+/g, '-').slice(0, 50);
    return `h-${index}-${slug}`;
  };

  const extractHeadings = (content: string): { id: string; text: string; level: number }[] => {
    const headings: { id: string; text: string; level: number }[] = [];
    const textOnly = content.replace(/:::\w+\n[\s\S]*?:::/g, '');
    const lines = textOnly.split('\n');
    let idx = 0;
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('# ')) {
        const text = trimmed.slice(2);
        headings.push({ id: makeHeadingId(text, idx), text: text.replace(/\*\*/g, ''), level: 2 });
        idx++;
      } else if (trimmed.startsWith('## ')) {
        const text = trimmed.slice(3);
        headings.push({ id: makeHeadingId(text, idx), text: text.replace(/\*\*/g, ''), level: 3 });
        idx++;
      }
    });
    return headings;
  };

  const headingCounterRef = React.useRef(0);
  const sectionCounterRef = React.useRef(0);

  const sectionNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

  const renderTextBlock = (text: string, blockKey: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let listItems: string[] = [];
    let orderedItems: string[] = [];
    let quoteLines: string[] = [];
    let key = 0;

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`${blockKey}-ul-${key++}`} className="list-disc list-inside space-y-2 my-3 pr-4 text-sketch-pencil dark:text-gray-300">
            {listItems.map((li, i) => <li key={i} dir="auto" className="leading-relaxed">{renderInlineMarkdown(li)}</li>)}
          </ul>
        );
        listItems = [];
      }
    };

    const flushOrderedList = () => {
      if (orderedItems.length > 0) {
        elements.push(
          <ol key={`${blockKey}-ol-${key++}`} className="list-decimal list-inside space-y-2 my-3 pr-4 text-sketch-pencil dark:text-gray-300">
            {orderedItems.map((li, i) => <li key={i} dir="auto" className="leading-relaxed">{renderInlineMarkdown(li)}</li>)}
          </ol>
        );
        orderedItems = [];
      }
    };

    const flushQuote = () => {
      if (quoteLines.length > 0) {
        elements.push(
          <blockquote key={`${blockKey}-bq-${key++}`} className="my-4 pr-4 border-r-4 border-primary-400 dark:border-primary-600 bg-primary-50/40 dark:bg-primary-900/10 rounded-lg py-3 pl-4">
            {quoteLines.map((ql, i) => <p key={i} dir="auto" className="leading-relaxed text-sketch-pencil dark:text-gray-300 italic">{renderInlineMarkdown(ql)}</p>)}
          </blockquote>
        );
        quoteLines = [];
      }
    };

    const flushAll = () => { flushList(); flushOrderedList(); flushQuote(); };

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const line = lines[lineIdx];
      const trimmed = line.trim();
      if (!trimmed) { flushAll(); continue; }

      if (trimmed.startsWith('> ')) {
        flushList(); flushOrderedList();
        quoteLines.push(trimmed.slice(2));
      } else if (trimmed.startsWith('# ')) {
        flushAll();
        const hText = trimmed.slice(2);
        const hId = makeHeadingId(hText, headingCounterRef.current++);
        const sectionNum = sectionCounterRef.current++;
        const showDivider = sectionNum > 0;
        elements.push(
          <div key={`${blockKey}-h2-wrap-${key++}`}>
            {showDivider && (
              <div className="my-8 sm:my-10 flex items-center gap-3">
                <div className="flex-1 border-t-2 border-dashed border-dark-800/10 dark:border-dark-600/40" />
                <span className="text-primary-400/60 dark:text-primary-600/40 text-lg">―</span>
                <div className="flex-1 border-t-2 border-dashed border-dark-800/10 dark:border-dark-600/40" />
              </div>
            )}
            <h2 id={hId} dir="auto" className="flex items-center gap-2.5 text-xl sm:text-2xl font-bold font-cairo mt-2 mb-3 sm:mb-4 text-sketch-ink dark:text-white">
              <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm sm:text-base font-bold flex-shrink-0" aria-hidden="true">{sectionNumbers[sectionNum] || sectionNum + 1}</span>
              <span>{renderInlineMarkdown(hText)}</span>
            </h2>
          </div>
        );
      } else if (trimmed.startsWith('## ')) {
        flushAll();
        const hText = trimmed.slice(3);
        const hId = makeHeadingId(hText, headingCounterRef.current++);
        elements.push(<h3 key={`${blockKey}-h3-${key++}`} id={hId} dir="auto" className="text-lg sm:text-xl font-bold font-cairo mt-5 sm:mt-6 mb-2 sm:mb-3 text-sketch-ink dark:text-white">{renderInlineMarkdown(hText)}</h3>);
      } else if (trimmed.startsWith('### ')) {
        flushAll();
        elements.push(<h4 key={`${blockKey}-h4-${key++}`} dir="auto" className="text-base sm:text-lg font-bold font-cairo mt-4 sm:mt-5 mb-2 text-sketch-ink dark:text-white">{renderInlineMarkdown(trimmed.slice(4))}</h4>);
      } else if (/^\d+\.\s/.test(trimmed)) {
        flushList(); flushQuote();
        orderedItems.push(trimmed.replace(/^\d+\.\s/, ''));
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        flushOrderedList(); flushQuote();
        listItems.push(trimmed.slice(2));
      } else {
        flushAll();
        elements.push(<p key={`${blockKey}-p-${key++}`} dir="auto" className="leading-relaxed my-3 text-sketch-pencil dark:text-gray-300">{renderInlineMarkdown(trimmed)}</p>);
      }
    }
    flushAll();
    return elements;
  };

  const renderTable = (content: string) => {
    const lines = content.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) return <p className="text-sketch-pencil dark:text-gray-300">{content}</p>;

    const parseRow = (line: string) => line.split('|').map(c => c.trim()).filter(Boolean);
    const headers = parseRow(lines[0]);
    const startIdx = lines[1]?.includes('---') ? 2 : 1;
    const rows = lines.slice(startIdx).map(parseRow);

    return (
      <div className="overflow-x-auto my-4 rounded-xl border-2 border-dark-800/15 dark:border-dark-600" role="table" aria-label="جدول بيانات">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-dark-700">
              {headers.map((h, i) => (
                <th key={i} scope="col" dir="auto" className="px-4 py-3 text-right font-bold font-cairo text-sketch-ink dark:text-white">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t border-dark-800/10 dark:border-dark-600 hover:bg-gray-50/50 dark:hover:bg-dark-700/50 transition-colors">
                {row.map((cell, j) => (
                  <td key={j} dir="auto" className="px-4 py-3 text-sketch-pencil dark:text-gray-300">{renderInlineMarkdown(cell)}</td>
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

    const parseOption = (opt: string): { isCorrect: boolean; text: string } => {
      if (opt.startsWith('*')) {
        return { isCorrect: true, text: opt.slice(1).trim() };
      }
      if (opt.startsWith('-') && opt.endsWith('*')) {
        return { isCorrect: true, text: opt.slice(1, -1).trim() };
      }
      return { isCorrect: false, text: opt.slice(1).trim() };
    };

    return (
      <div className="my-6 rounded-2xl border-2 overflow-hidden border-primary-200 dark:border-primary-800 bg-primary-50/30 dark:bg-primary-900/10" role="group" aria-label="اختبار تفاعلي">
        <div className="px-5 py-3 flex items-center gap-2 bg-primary-100 dark:bg-primary-900/30">
          <Brain className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
          <span className="font-bold font-cairo text-primary-700 dark:text-primary-300">اختبر نفسك</span>
        </div>
        <div className="p-5">
          {questionLine && <p dir="auto" className="font-bold mb-4 text-base text-sketch-ink dark:text-white">{renderInlineMarkdown(questionLine)}</p>}
          <div className="space-y-2" role="radiogroup" aria-label="خيارات الإجابة">
            {options.map((opt, i) => {
              const { isCorrect, text } = parseOption(opt);
              const optId = `${quizId}-${i}`;
              const isSelected = selected === optId;
              const showResult = !!selected;

              let optClass = `w-full text-right px-4 py-3.5 sm:py-3 rounded-xl border-2 transition-all font-medium text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 `;
              if (showResult && isSelected && isCorrect) {
                optClass += 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300';
              } else if (showResult && isSelected && !isCorrect) {
                optClass += 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300';
              } else if (showResult && isCorrect) {
                optClass += 'border-green-300 dark:border-green-500/50 bg-green-50/50 dark:bg-green-900/10 text-green-600 dark:text-green-400';
              } else {
                optClass += 'border-dark-800/15 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-pencil dark:text-gray-300 hover:border-primary-400 dark:hover:border-primary-500';
              }

              return (
                <button
                  key={i}
                  onClick={() => !selected && setQuizAnswers(prev => ({ ...prev, [quizId]: optId }))}
                  disabled={!!selected}
                  className={optClass}
                  aria-pressed={isSelected}
                  aria-label={`الخيار ${String.fromCharCode(1571 + i)}: ${text}`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs flex-shrink-0 ${
                      showResult && isCorrect ? 'border-green-500 bg-green-500 text-white' :
                      showResult && isSelected && !isCorrect ? 'border-red-500 bg-red-500 text-white' :
                      'border-dark-800/20 dark:border-dark-600'
                    }`} aria-hidden="true">
                      {showResult && isCorrect ? '✓' : showResult && isSelected ? '✗' : String.fromCharCode(1571 + i)}
                    </span>
                    <span dir="auto">{renderInlineMarkdown(text)}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
              <button
                onClick={() => setQuizAnswers(prev => { const n = { ...prev }; delete n[quizId]; return n; })}
                className="text-sm px-4 py-2 rounded-xl border-2 border-dark-800/15 dark:border-dark-600 bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-300 hover:border-primary-400 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
                aria-label="إعادة محاولة الاختبار"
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
      <div className="my-4 rounded-2xl border-2 overflow-hidden border-teal-200 dark:border-teal-800 bg-teal-50/30 dark:bg-teal-900/10" aria-label="قسم استماع وتعلم">
        <div className="px-5 py-3 flex items-center gap-2 bg-teal-100 dark:bg-teal-900/30">
          <Volume2 className="w-5 h-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <span className="font-bold font-cairo text-teal-700 dark:text-teal-300">استمع وتعلم</span>
        </div>
        <div className="p-3 sm:p-5 space-y-2 sm:space-y-2.5">
          {lines.map((line, i) => {
            const cleanLine = line.replace(/\*\*/g, '');
            const lineIsEnglish = isEnglishText(cleanLine);
            return (
              <div key={i} className="flex items-center justify-between gap-2 sm:gap-3 p-2.5 sm:p-4 rounded-xl bg-white dark:bg-dark-800 border border-dark-800/10 dark:border-dark-600 hover:border-teal-300 dark:hover:border-teal-600 transition-colors">
                <span dir={lineIsEnglish ? 'ltr' : 'auto'} className={`font-medium text-sketch-ink dark:text-white flex-1 min-w-0 ${lineIsEnglish ? 'font-inter text-sm sm:text-lg tracking-wide' : 'text-sm sm:text-base'}`}>{renderInlineMarkdown(line)}</span>
                <SpeakButton
                  text={cleanLine}
                  speaking={speaking}
                  onSpeak={speak}
                  id={`${audioId}-${i}`}
                  size="sm"
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderDialogue = (content: string, dialogueId: string) => {
    const lines = content.trim().split('\n').filter(l => l.trim());
    const speakers: Record<string, { color: string; bgLight: string; bgDark: string }> = {};
    const speakerColors = [
      { color: 'text-primary-700 dark:text-primary-300', bgLight: 'bg-primary-50 border-primary-200', bgDark: 'dark:bg-primary-900/20 dark:border-primary-700' },
      { color: 'text-emerald-700 dark:text-emerald-300', bgLight: 'bg-emerald-50 border-emerald-200', bgDark: 'dark:bg-emerald-900/20 dark:border-emerald-700' },
      { color: 'text-violet-700 dark:text-violet-300', bgLight: 'bg-violet-50 border-violet-200', bgDark: 'dark:bg-violet-900/20 dark:border-violet-700' },
      { color: 'text-rose-700 dark:text-rose-300', bgLight: 'bg-rose-50 border-rose-200', bgDark: 'dark:bg-rose-900/20 dark:border-rose-700' },
    ];
    let colorIdx = 0;

    const parsedLines = lines.map(line => {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0 && colonIdx < 30) {
        const speaker = line.slice(0, colonIdx).trim();
        const text = line.slice(colonIdx + 1).trim();
        if (!speakers[speaker]) {
          speakers[speaker] = speakerColors[colorIdx % speakerColors.length];
          colorIdx++;
        }
        return { speaker, text };
      }
      return { speaker: '', text: line };
    });

    return (
      <div className="my-6 rounded-2xl border-2 overflow-hidden border-indigo-200 dark:border-indigo-800 bg-indigo-50/20 dark:bg-indigo-900/10" aria-label="محادثة تفاعلية">
        <div className="px-5 py-3 flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/30">
          <MessagesSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <span className="font-bold font-cairo text-indigo-700 dark:text-indigo-300">محادثة</span>
        </div>
        <div className="p-4 space-y-2.5">
          {parsedLines.map((line, i) => {
            const s = speakers[line.speaker];
            if (!line.speaker) {
              return <p key={i} className="text-sm text-center text-sketch-pencil dark:text-gray-400 italic my-2">{line.text}</p>;
            }
            const isEven = Object.keys(speakers).indexOf(line.speaker) % 2 === 0;
            return (
              <div key={i} className={`flex ${isEven ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 border ${s?.bgLight} ${s?.bgDark} ${isEven ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}>
                  <span className={`text-xs font-bold block mb-1 ${s?.color}`}>{line.speaker}</span>
                  <p dir="auto" className="text-sm text-sketch-ink dark:text-white leading-relaxed">{renderInlineMarkdown(line.text)}</p>
                  <div className="mt-1 flex justify-end">
                    <SpeakButton
                      text={line.text.replace(/\*\*/g, '')}
                      speaking={speaking}
                      onSpeak={speak}
                      id={`${dialogueId}-${i}`}
                      size="sm"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const blockStyles: Record<string, { icon: React.ReactNode; title: string; iconColor: string; border: string; bg: string; header: string; darkBorder: string; darkBg: string; darkHeader: string }> = {
    example: { icon: <Layers className="w-5 h-5" />, iconColor: 'text-primary-600 dark:text-primary-400', title: 'مثال', border: 'border-primary-200', bg: 'bg-primary-50/30', header: 'bg-primary-100', darkBorder: 'border-primary-800', darkBg: 'bg-primary-900/10', darkHeader: 'bg-primary-900/30' },
    rule: { icon: <BookMarked className="w-5 h-5" />, iconColor: 'text-purple-600 dark:text-purple-400', title: 'قاعدة نحوية', border: 'border-purple-200', bg: 'bg-purple-50/30', header: 'bg-purple-100', darkBorder: 'border-purple-800', darkBg: 'bg-purple-900/10', darkHeader: 'bg-purple-900/30' },
    tip: { icon: <Lightbulb className="w-5 h-5" />, iconColor: 'text-green-600 dark:text-green-400', title: 'نصيحة', border: 'border-green-200', bg: 'bg-green-50/30', header: 'bg-green-100', darkBorder: 'border-green-800', darkBg: 'bg-green-900/10', darkHeader: 'bg-green-900/30' },
    warning: { icon: <AlertTriangle className="w-5 h-5" />, iconColor: 'text-amber-600 dark:text-amber-400', title: 'تحذير', border: 'border-amber-200', bg: 'bg-amber-50/30', header: 'bg-amber-100', darkBorder: 'border-amber-800', darkBg: 'bg-amber-900/10', darkHeader: 'bg-amber-900/30' },
    exercise: { icon: <Target className="w-5 h-5" />, iconColor: 'text-orange-600 dark:text-orange-400', title: 'تمرين', border: 'border-orange-200', bg: 'bg-orange-50/30', header: 'bg-orange-100', darkBorder: 'border-orange-800', darkBg: 'bg-orange-900/10', darkHeader: 'bg-orange-900/30' },
  };

  const renderContent = (content: string) => {
    headingCounterRef.current = 0;
    sectionCounterRef.current = 0;
    const elements: React.ReactNode[] = [];
    const blockRegex = /:::(example|rule|tip|warning|table|audio|quiz|exercise|dialogue)\n([\s\S]*?):::/g;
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
      } else if (type === 'dialogue') {
        elements.push(<div key={blockId}>{renderDialogue(blockContent, blockId)}</div>);
      } else {
        const style = blockStyles[type];
        if (style) {
          elements.push(
            <motion.div key={blockId} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className={`my-6 sm:my-6 rounded-2xl border-2 overflow-hidden ${theme === 'dark' ? `${style.darkBorder} ${style.darkBg}` : `${style.border} ${style.bg}`}`}
            >
              <div className={`px-5 py-3 flex items-center gap-2 ${theme === 'dark' ? style.darkHeader : style.header}`}>
                <span className={`${style.iconColor}`} aria-hidden="true">{style.icon}</span>
                <span className="font-bold font-cairo text-sketch-ink dark:text-white">{style.title}</span>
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
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar pageContext="article" />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4">
              <div className="rounded-2xl p-8 animate-pulse bg-white dark:bg-dark-800 border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]" aria-hidden="true">
                <div className="h-8 rounded w-3/4 mb-4 bg-gray-200 dark:bg-dark-700" />
                <div className="h-4 rounded w-1/2 mb-6 bg-gray-200 dark:bg-dark-700" />
                <div className="space-y-3">
                  {[1,2,3,4,5].map(i => <div key={i} className="h-4 rounded bg-gray-200 dark:bg-dark-700" />)}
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
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar pageContext="article" />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="py-20">
                <div className="w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]">
                  <BookOpen className="w-12 h-12 text-sketch-pencil dark:text-gray-400" />
                </div>
                <h2 className="text-2xl font-bold font-cairo mb-3 text-sketch-ink dark:text-white">المقال غير موجود</h2>
                <p className="mb-6 text-sketch-pencil dark:text-gray-400">لم يتم العثور على المقال المطلوب</p>
                <Link to="/guide" className="sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2" aria-label="العودة إلى صفحة الدليل">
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
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal relative" dir="rtl">
        <div className="fixed top-0 left-0 right-0 z-[60] h-1 bg-gray-200/30 dark:bg-dark-700/30 pointer-events-none">
          <div
            className="h-full bg-gradient-to-l from-primary-400 to-primary-600 transition-all duration-150"
            style={{ width: `${readProgress}%` }}
            role="progressbar"
            aria-valuenow={Math.round(readProgress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="تقدم القراءة"
          />
        </div>
        <div className="fixed inset-0 pointer-events-none z-0">
          <svg className="w-full h-full opacity-[0.07] dark:opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="article-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#3498db"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#article-dots)"/>
          </svg>
        </div>

        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:right-4 focus:z-50 sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2" aria-label="تخطي إلى المحتوى الرئيسي">
          تخطي إلى المحتوى الرئيسي
        </a>

        <PublicNavbar pageContext="article" readingTimeLeft={readProgress > 5 && readProgress < 95 ? Math.max(1, Math.round(article.readingTimeMinutes * (1 - readProgress / 100))) : null} />
        <main id="main-content" className="relative z-10 pb-16 sm:pb-8">
          <section className="relative pt-20 sm:pt-24 pb-8 sm:pb-12 bg-gradient-to-br from-primary-600 to-primary-800 overflow-hidden" aria-labelledby="article-hero-title">
            <div className="absolute inset-0 pointer-events-none">
              <svg className="w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="hero-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="3" cy="3" r="1.5" fill="white"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#hero-dots)"/>
              </svg>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 sm:w-96 h-64 sm:h-96 bg-white/5 rounded-full blur-3xl" />
            </div>
            <div className="max-w-4xl mx-auto px-3 sm:px-6 relative z-10">
              <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} role="navigation" aria-label="مسار التنقل" className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-white/70 mb-4 sm:mb-6 flex-wrap">
                <Link to="/" className="hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-primary-700 rounded" aria-label="الذهاب إلى الصفحة الرئيسية">الرئيسية</Link>
                <span aria-hidden="true">/</span>
                <Link to="/guide" className="hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-primary-700 rounded" aria-label="الذهاب إلى صفحة الدليل الشامل">الدليل الشامل</Link>
                {category && (
                  <>
                    <span aria-hidden="true">/</span>
                    <Link to={`/guide/category/${category.slug}`} className="hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-primary-700 rounded" aria-label={`الذهاب إلى قسم ${category.nameAr}`}>{category.nameAr}</Link>
                  </>
                )}
                <span aria-hidden="true">/</span>
                <span className="text-white font-medium truncate max-w-[160px] sm:max-w-[250px]" aria-current="page">{article.titleAr}</span>
              </motion.nav>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
                  {category && (
                    <Link to={`/guide/category/${category.slug}`} className="inline-block text-[10px] sm:text-xs px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full font-bold bg-white/20 backdrop-blur-sm text-white border border-white/20 hover:bg-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-primary-700" aria-label={`عرض مقالات قسم ${category.nameAr}`}>
                      {category.nameAr}
                    </Link>
                  )}
                  {article.isFeatured && (
                    <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full font-bold bg-amber-500/80 text-white">
                      <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3" aria-hidden="true" /> مميز
                    </span>
                  )}
                </div>
                <h1 id="article-hero-title" className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4 font-cairo leading-tight">
                  {article.titleAr}
                </h1>
                {article.titleEn && (
                  <p className="text-white/60 text-xs sm:text-sm mb-3 sm:mb-4 font-inter" dir="ltr">{article.titleEn}</p>
                )}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 text-white/70 text-[11px] sm:text-sm">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" /> {article.readingTimeMinutes} دقيقة قراءة</span>
                  <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" /> {article.views} مشاهدة</span>
                  {article.publishedAt && (
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" /> {formatDate(article.publishedAt)}</span>
                  )}
                </div>
                <div className="flex items-center gap-2.5 sm:gap-3 mt-3 sm:mt-4">
                  <span className="text-white/60 text-[11px] sm:text-sm">شارك المقال:</span>
                  <button onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.titleAr)}&url=${encodeURIComponent(window.location.href)}`, '_blank')} className="w-8 h-8 min-w-[32px] min-h-[32px] sm:w-9 sm:h-9 sm:min-w-[36px] sm:min-h-[36px] rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center shrink-0 box-border transition-colors focus:outline-none focus:ring-2 focus:ring-white/50" aria-label="مشاركة على تويتر">
                    <span className="text-white text-sm sm:text-base font-bold leading-none">X</span>
                  </button>
                  <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(article.titleAr + ' ' + window.location.href)}`, '_blank')} className="w-8 h-8 min-w-[32px] min-h-[32px] sm:w-9 sm:h-9 sm:min-w-[36px] sm:min-h-[36px] rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center shrink-0 box-border transition-colors focus:outline-none focus:ring-2 focus:ring-white/50" aria-label="مشاركة على واتساب">
                    <MessageCircle className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-white shrink-0" />
                  </button>
                  <button onClick={() => { try { navigator.clipboard.writeText(window.location.href); } catch {} }} className="w-8 h-8 min-w-[32px] min-h-[32px] sm:w-9 sm:h-9 sm:min-w-[36px] sm:min-h-[36px] rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center shrink-0 box-border transition-colors focus:outline-none focus:ring-2 focus:ring-white/50" aria-label="نسخ رابط المقال">
                    <Link2 className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-white shrink-0" />
                  </button>
                </div>
              </motion.div>
            </div>
          </section>

          <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-10">
            {article.coverImage && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-5 sm:mb-8 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]">
                <img src={article.coverImage} alt={`صورة غلاف مقال: ${article.titleAr}`} loading="lazy" className="w-full h-48 sm:h-64 md:h-80 object-cover" />
              </motion.div>
            )}

            {article.contentAr && extractHeadings(article.contentAr).length > 0 && (
              <MobileTOC headings={extractHeadings(article.contentAr)} />
            )}

            <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
              <div className="lg:flex-1 min-w-0">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white dark:bg-dark-800 rounded-xl sm:rounded-2xl border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]"
                >
                  <div className="p-4 sm:p-6 lg:p-8" id="article-content" aria-labelledby="article-hero-title">
                    {article.contentAr ? (
                      <div className="article-content leading-loose sm:leading-relaxed text-[15px] sm:text-base">
                        {renderContent(article.contentAr)}
                      </div>
                    ) : (
                      <p className="text-sketch-pencil dark:text-gray-400 text-center py-10">لا يوجد محتوى لهذا المقال بعد</p>
                    )}
                  </div>
                </motion.div>
              </div>

              {article.contentAr && extractHeadings(article.contentAr).length > 0 && (
                <aside className="hidden lg:block lg:w-64 lg:flex-shrink-0" aria-label="فهرس المقال">
                  <div className="sticky top-24 space-y-4">
                    <div className="bg-white dark:bg-dark-800 rounded-2xl border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] p-4">
                      <h3 className="font-bold font-cairo text-sketch-ink dark:text-white mb-3 text-sm flex items-center gap-2">
                        <List className="w-4 h-4" /> فهرس المقال
                      </h3>
                      <nav className="space-y-1.5">
                        {extractHeadings(article.contentAr).map(h => (
                          <a key={h.id} href={`#${h.id}`}
                             className={`block text-xs py-1 px-2 rounded transition-colors hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 text-sketch-pencil dark:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 ${h.level === 3 ? 'pr-4' : ''}`}>
                            {h.text}
                          </a>
                        ))}
                      </nav>
                    </div>
                    <Link to="/discover" className="block">
                      <div className="bg-primary-50/60 dark:bg-primary-900/10 rounded-2xl border-2 border-primary-200/60 dark:border-primary-800/40 p-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors">
                        <div className="flex items-center gap-2.5 mb-2">
                          <Compass className="w-4 h-4 text-primary-500" />
                          <span className="text-xs font-bold text-primary-700 dark:text-primary-300">اكتشف مستواك</span>
                        </div>
                        <p className="text-[11px] text-sketch-pencil dark:text-gray-400 leading-relaxed">اختبار تحديد مستوى مجاني مع توصيات مخصصة لك</p>
                      </div>
                    </Link>
                  </div>
                </aside>
              )}
            </div>

            {tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-5 sm:mt-8"
                aria-label="وسوم المقال"
              >
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sketch-pencil dark:text-gray-400" aria-hidden="true" />
                  <span className="text-xs sm:text-sm font-bold font-cairo text-sketch-ink dark:text-white">الوسوم</span>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {tags.map(tag => (
                    <Link
                      key={tag.id}
                      to={`/guide?tag=${tag.slug}`}
                      className="inline-block text-[10px] sm:text-xs px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full font-bold border-2 border-dark-800/15 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-pencil dark:text-gray-400 hover:border-primary-400 hover:text-primary-500 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
                      aria-label={`عرض مقالات بوسم ${tag.nameAr}`}
                    >
                      {tag.nameAr}
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-6 sm:mt-10 bg-white dark:bg-dark-800 rounded-xl sm:rounded-2xl border-2 border-dark-800/15 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.1)] p-5 sm:p-8"
            >
              <h3 className="text-base sm:text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-4 text-center">أكمل رحلة التعلم</h3>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch">
                <Link to="/discover" className="flex-1 max-w-xs mx-auto sm:mx-0">
                  <motion.div whileHover={{ y: -2 }} className="flex items-center gap-3 p-3 sm:p-4 rounded-xl border-2 border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10 hover:border-primary-400 transition-colors cursor-pointer h-full">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                      <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white">اكتشف مستواك</p>
                      <p className="text-[11px] sm:text-xs text-sketch-pencil dark:text-gray-400">اختبار مجاني في 3 دقائق</p>
                    </div>
                  </motion.div>
                </Link>
                <Link to="/guide" className="flex-1 max-w-xs mx-auto sm:mx-0">
                  <motion.div whileHover={{ y: -2 }} className="flex items-center gap-3 p-3 sm:p-4 rounded-xl border-2 border-dark-800/15 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-700/30 hover:border-primary-400 transition-colors cursor-pointer h-full">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gray-100 dark:bg-dark-700 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-pencil dark:text-gray-400" />
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white">تصفح مقالات أخرى</p>
                      <p className="text-[11px] sm:text-xs text-sketch-pencil dark:text-gray-400">محتوى تعليمي مجاني</p>
                    </div>
                  </motion.div>
                </Link>
              </div>
            </motion.div>

            {relatedArticles.length > 0 && (
              <section className="mt-8 sm:mt-12" aria-labelledby="related-articles-title">
                <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(52,152,219,0.2)]">
                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" aria-hidden="true" />
                  </div>
                  <h2 id="related-articles-title" className="text-base sm:text-xl font-bold font-cairo text-sketch-ink dark:text-white">مقالات ذات صلة</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                  {relatedArticles.map(rel => (
                    <Link key={rel.article.id} to={`/guide/${rel.article.slug}`} aria-label={`اقرأ مقال: ${rel.article.titleAr}`}>
                      <article>
                        <motion.div
                          whileHover={{ y: -4 }}
                          className="group rounded-2xl overflow-hidden border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)] bg-white dark:bg-dark-800 transition-all duration-300 hover:shadow-[6px_6px_0px_0px_rgba(52,152,219,0.2)] h-full"
                        >
                          {rel.article.coverImage && (
                            <div className="relative overflow-hidden h-40">
                              <img
                                src={rel.article.coverImage}
                                alt={`صورة غلاف مقال: ${rel.article.titleAr}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                              {rel.article.isFeatured && (
                                <div className="absolute top-3 right-3 bg-amber-500 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                                  <Star className="w-3 h-3" aria-hidden="true" /> مميز
                                </div>
                              )}
                            </div>
                          )}
                          <div className="p-4 sm:p-5">
                            {rel.category && (
                              <span
                                className="inline-block text-xs px-2.5 py-1 rounded-full font-bold mb-3"
                                style={{
                                  backgroundColor: (rel.category.color || '#3498db') + '20',
                                  color: rel.category.color || '#3498db',
                                }}
                              >
                                {rel.category.nameAr}
                              </span>
                            )}
                            <h3 className="font-bold font-cairo mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors text-base text-sketch-ink dark:text-white">
                              {rel.article.titleAr}
                            </h3>
                            {rel.article.excerptAr && (
                              <p className="text-sm line-clamp-2 mb-3 leading-relaxed text-sketch-pencil dark:text-gray-400">
                                {rel.article.excerptAr}
                              </p>
                            )}
                            <div className="flex items-center gap-4 text-xs text-sketch-pencil dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {rel.article.readingTimeMinutes} دقيقة
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" /> {rel.article.views}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      </article>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        {milestone && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-[70px] sm:bottom-20 left-1/2 -translate-x-1/2 z-[55] pointer-events-none"
            role="status"
            aria-live="polite"
          >
            <div className="bg-white dark:bg-dark-800 text-primary-600 dark:text-primary-400 text-xs sm:text-sm font-bold px-4 py-2 rounded-full shadow-lg border border-primary-200 dark:border-primary-800/40 flex items-center gap-2 font-cairo">
              {milestone}
            </div>
          </motion.div>
        )}

        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-40 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-dark-800/90 backdrop-blur-sm border border-gray-200/60 dark:border-dark-600 shadow-md flex items-center justify-center text-gray-400 dark:text-gray-500 hover:text-primary-500 hover:border-primary-400 transition-[bottom,color,border-color] duration-300 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 back-to-top-float"
            aria-label="العودة إلى الأعلى"
          >
            <ChevronUp className="w-4 h-4" />
          </motion.button>
        )}
        <PublicFooter />
      </div>
    </div>
  );
};

export default GuideArticlePage;
