import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Loader2, AlertCircle, FileText, File as FileIcon,
  MessageCircle, Send, Twitter, Copy, Check, Share2, Download,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { setPageSEO, cleanupSEO } from '../utils/seo';

interface ContentItem {
  id: string;
  title: string;
  contentType: string;
  platform: string;
  body?: string | null;
  notes?: string | null;
  fileUrls?: string | null;
  isActive?: boolean;
  createdAt?: string;
}

const CONTENT_TYPE_LABELS: Record<string, string> = {
  post: 'منشور', story: 'ستوري', reel: 'ريل', article: 'مقال',
  script: 'سكريبت', caption: 'وصف',
};
const PLATFORM_LABELS: Record<string, string> = {
  instagram: 'إنستغرام', youtube: 'يوتيوب', tiktok: 'تيك توك',
  facebook: 'فيسبوك', twitter: 'تويتر / X', whatsapp: 'واتساب',
  website: 'الموقع', telegram: 'تيليغرام',
};

const isImageUrl = (url: string) => /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url);

const parseFiles = (raw?: string | null): string[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((u) => typeof u === 'string' && u);
  } catch {}
  return [];
};

const MarketingContentShare: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    axios
      .get(`/api/marketing/share/content/${id}`)
      .then((r) => { if (alive) setItem(r.data); })
      .catch(() => { if (alive) setError('لم يتم العثور على هذا المحتوى أو لم يعد متاحاً.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    if (!item) return;
    const desc = (item.body || '').slice(0, 160);
    setPageSEO({
      title: `${item.title} | عربي مع إنجليزي`,
      description: desc || 'محتوى من عربي مع إنجليزي',
    });
    return () => cleanupSEO();
  }, [item]);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = item ? `📌 ${item.title}\n\n${item.body || ''}\n\n${shareUrl}` : '';

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    try {
      if ((navigator as any).share) {
        await (navigator as any).share({
          title: item?.title,
          text: item?.body?.slice(0, 200) || '',
          url: shareUrl,
        });
      } else {
        copyLink();
      }
    } catch {}
  };

  const files = item ? parseFiles(item.fileUrls) : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <PublicNavbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-16 pb-8 sm:pt-20 sm:pb-12" dir="rtl">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        )}

        {error && !loading && (
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-red-200 dark:border-red-900/30 p-8 text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h1 className="text-lg font-bold text-gray-900 dark:text-white mb-1">المحتوى غير متاح</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">{error}</p>
          </div>
        )}

        {item && !loading && !error && (
          <motion.article
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <header className="p-6 sm:p-8 border-b border-gray-100 dark:border-gray-700">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                  {CONTENT_TYPE_LABELS[item.contentType] || item.contentType}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                  {PLATFORM_LABELS[item.platform] || item.platform}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white leading-snug">
                {item.title}
              </h1>
            </header>

            {item.body && (
              <section className="p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-3 text-xs font-bold text-gray-400">
                  <FileText className="w-3.5 h-3.5" />
                  <span>المحتوى</span>
                </div>
                <div className="text-[15px] sm:text-base text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-loose">
                  {item.body}
                </div>
              </section>
            )}

            {files.length > 0 && (
              <section className="px-4 sm:px-8 pb-6 sm:pb-8">
                <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                  <div className="text-xs font-bold text-gray-400">المرفقات ({files.length})</div>
                  {files.length > 1 && (
                    <button
                      onClick={() => {
                        files.forEach((url, idx) => {
                          setTimeout(() => {
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = url.split('/').pop() || `مرفق-${idx+1}`;
                            a.target = '_blank';
                            a.rel = 'noopener noreferrer';
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                          }, idx * 400);
                        });
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 text-white text-[11px] font-bold flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>تحميل الكل ({files.length})</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {files.map((url, i) => {
                    const fileName = url.split('/').pop() || `مرفق-${i+1}`;
                    return (
                      <div key={i} className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                        {isImageUrl(url) ? (
                          <a href={url} target="_blank" rel="noopener noreferrer" className="block">
                            <img src={url} alt={`مرفق ${i+1}`} loading="lazy" className="w-full h-32 sm:h-40 object-cover hover:opacity-90 transition-opacity" />
                          </a>
                        ) : (
                          <a href={url} target="_blank" rel="noopener noreferrer"
                            className="flex flex-col items-center justify-center gap-1 h-32 sm:h-40 hover:bg-gray-50 dark:hover:bg-gray-700/50 p-3">
                            <FileIcon className="w-10 h-10 text-red-500" />
                            <span className="text-[11px] font-bold text-gray-500">ملف</span>
                            <span className="text-[10px] text-gray-400 truncate max-w-full px-2">{fileName}</span>
                          </a>
                        )}
                        <a
                          href={url}
                          download={fileName}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold hover:bg-black opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                          title="تحميل"
                        >
                          <Download className="w-3 h-3" />
                          <span>تحميل</span>
                        </a>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <footer className="px-6 sm:px-8 py-5 bg-gray-50 dark:bg-gray-900/40 border-t border-gray-100 dark:border-gray-700">
              <div className="text-xs font-bold text-gray-500 mb-3 flex items-center gap-2">
                <Share2 className="w-3.5 h-3.5" />
                <span>مشاركة هذا المحتوى</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={nativeShare}
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-primary-500 text-white hover:bg-primary-600 flex items-center gap-2">
                  <Share2 className="w-3.5 h-3.5" /><span>مشاركة</span>
                </button>
                <button onClick={copyLink}
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                  {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                  <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
                </button>
                <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer"
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-green-500 text-white hover:bg-green-600 flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5" /><span>واتساب</span>
                </a>
                <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(item.title)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-sky-500 text-white hover:bg-sky-600 flex items-center gap-2">
                  <Send className="w-3.5 h-3.5" /><span>تيليغرام</span>
                </a>
                <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(item.title)}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-gray-900 text-white hover:bg-black flex items-center gap-2">
                  <Twitter className="w-3.5 h-3.5" /><span>X</span>
                </a>
              </div>
            </footer>
          </motion.article>
        )}
      </main>

      <PublicFooter />
    </div>
  );
};

export default MarketingContentShare;
