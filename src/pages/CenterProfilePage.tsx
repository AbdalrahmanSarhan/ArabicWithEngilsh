import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Building2, MapPin, BadgeCheck, BookOpen, Users, Phone, Mail, Globe, MessageCircle,
  ArrowRight, GraduationCap, Star, Handshake, ExternalLink, Clock, Sparkles
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';

interface CenterCourse {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string | null;
  courseType?: string;
  individualPrice?: number;
  adminPrice?: number | null;
  sessionsPerPackage?: number;
  sessionDurationMinutes?: number;
}

interface CenterTrainer {
  id: string;
  fullName: string;
  bio?: string | null;
  specializations?: string[] | null;
  teachingLevels?: string[] | null;
  yearsExperience?: string | null;
  country?: string | null;
  city?: string | null;
  slug?: string | null;
}

interface CenterDetail {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string | null;
  tagline?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  brandColor?: string | null;
  rating?: number | null;
  city?: string | null;
  country?: string | null;
  address?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  specialties?: string[] | null;
  moneyModel: string;
  leadWhatsapp?: string | null;
  leadPhone?: string | null;
  leadEmail?: string | null;
  isVerified?: boolean;
  courses: CenterCourse[];
  trainers: CenterTrainer[];
  priceRange?: { min: number; max: number } | null;
}

const CenterProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { designStyle } = useTheme();
  const { formatPrice } = useCurrency();
  const isSketch = designStyle === 'sketch';
  const [center, setCenter] = useState<CenterDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/centers/slug/${slug}`)
      .then(r => {
        if (r.status === 404) { setNotFound(true); return null; }
        return r.ok ? r.json() : null;
      })
      .then(d => {
        if (d) {
          setCenter(d);
          setPageSEO({
            title: `${d.nameAr} | المراكز التعليمية - عربي مع إنجليزي`,
            description: d.descriptionAr || d.tagline || `تعرف على دورات ومدربي ${d.nameAr} لتعلم الإنجليزية.`,
            canonical: `${getBaseUrl()}/centers/${slug}`,
            keywords: [d.nameAr, d.nameEn || '', 'مركز تعليمي', 'تعلم الإنجليزية'].filter(Boolean),
            ogType: 'website',
          });
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
    return () => cleanupSEO();
  }, [slug]);

  const isMarketingOnly = center?.moneyModel === 'marketing-only';
  const leadWhatsapp = center?.leadWhatsapp || center?.whatsapp;
  const leadPhone = center?.leadPhone || center?.phone;
  const leadEmail = center?.leadEmail || center?.email;

  if (loading) {
    return (
      <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
        <PublicNavbar />
        <div className="pt-32 max-w-5xl mx-auto px-4">
          <div className="h-48 bg-gray-100 dark:bg-dark-800 rounded-2xl animate-pulse mb-6" />
          <div className="h-64 bg-gray-100 dark:bg-dark-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (notFound || !center) {
    return (
      <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
        <PublicNavbar />
        <div className="pt-40 pb-24 text-center px-4">
          <Building2 className="w-16 h-16 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-sketch-ink dark:text-white mb-2">المركز غير موجود</h1>
          <p className="text-sketch-pencil dark:text-gray-400 mb-6">قد يكون الرابط غير صحيح أو تم إيقاف المركز.</p>
          <Link to="/centers" className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium">
            <ArrowRight className="w-4 h-4" /> تصفّح كل المراكز
          </Link>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
      <PublicNavbar />

      {/* Hero */}
      <section className="relative pt-20">
        <div
          className="h-48 sm:h-60 bg-gradient-to-br from-primary-200 to-blue-200 dark:from-dark-700 dark:to-dark-800 relative overflow-hidden"
          style={center.brandColor ? { backgroundImage: `linear-gradient(to bottom right, ${center.brandColor}55, ${center.brandColor}aa)` } : undefined}
        >
          {center.coverUrl && <img src={center.coverUrl} alt="" className="w-full h-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
        <div className="max-w-5xl mx-auto px-4">
          <div className="-mt-16 sm:-mt-20 relative flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 shadow-lg flex items-center justify-center overflow-hidden shrink-0">
              {center.logoUrl ? <img src={center.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-12 h-12 text-primary-400" />}
            </div>
            <div className="flex-1 sm:pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black font-cairo text-sketch-ink dark:text-white">{center.nameAr}</h1>
                {center.isVerified && <BadgeCheck className="w-6 h-6 text-blue-500" />}
                {isMarketingOnly ? (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-2.5 py-1 rounded-full"><Handshake className="w-3 h-3" />شريك تسويقي</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 rounded-full"><Sparkles className="w-3 h-3" />حجز مباشر</span>
                )}
                {!!center.rating && center.rating > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full"><Star className="w-3 h-3 fill-current" />{center.rating.toFixed(1)}</span>
                )}
              </div>
              {center.tagline && <p className="text-sketch-pencil dark:text-gray-400 mt-1">{center.tagline}</p>}
              {(center.city || center.country) && (
                <div className="flex items-center gap-1 text-sm text-sketch-pencil dark:text-gray-400 mt-1">
                  <MapPin className="w-4 h-4" />{[center.city, center.country].filter(Boolean).join('، ')}
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            {[
              { label: 'دورة', value: center.courses.length, icon: BookOpen },
              { label: 'مدرب', value: center.trainers.length, icon: Users },
              { label: 'تخصص', value: (center.specialties || []).length, icon: GraduationCap },
            ].map((s, i) => (
              <div key={i} className={`text-center py-4 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border border-gray-200 dark:border-dark-600'}`}>
                <s.icon className="w-5 h-5 text-primary-500 mx-auto mb-1" />
                <div className="text-xl font-bold text-sketch-ink dark:text-white">{s.value}</div>
                <div className="text-xs text-sketch-pencil dark:text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-10">
          {center.descriptionAr && (
            <section>
              <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-3">عن المركز</h2>
              <p className="text-sketch-pencil dark:text-gray-300 leading-[1.9] whitespace-pre-wrap">{center.descriptionAr}</p>
            </section>
          )}

          {(center.specialties || []).length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-3">التخصصات</h2>
              <div className="flex flex-wrap gap-2">
                {(center.specialties || []).map((s, i) => (
                  <span key={i} className="text-sm bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-3 py-1.5 rounded-full">{s}</span>
                ))}
              </div>
            </section>
          )}

          {/* Courses */}
          <section>
            <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-500" /> الدورات ({center.courses.length})
            </h2>
            {center.courses.length === 0 ? (
              <p className="text-sketch-pencil dark:text-gray-400 text-sm">لا توجد دورات منشورة حالياً.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {center.courses.map(course => {
                  const price = course.adminPrice != null ? course.adminPrice : (course.individualPrice || 0);
                  return (
                    <div key={course.id} className={`p-4 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border border-gray-200 dark:border-dark-600 shadow-sm'}`}>
                      <h3 className="font-bold text-sketch-ink dark:text-white">{course.nameAr}</h3>
                      {course.descriptionAr && <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-2 mt-1">{course.descriptionAr}</p>}
                      <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-2">
                        {course.sessionDurationMinutes ? <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.sessionDurationMinutes}د</span> : null}
                        {course.sessionsPerPackage ? <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{course.sessionsPerPackage} جلسة</span> : null}
                      </div>
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-dark-700">
                        {price > 0 && !isMarketingOnly ? (
                          <span className="font-bold text-primary-600 dark:text-primary-400">{formatPrice(price)}</span>
                        ) : <span />}
                        {course.slug && (
                          <Link to={`/courses/${course.slug}`} className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
                            التفاصيل <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Trainers */}
          {center.trainers.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-500" /> المدربون ({center.trainers.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {center.trainers.map(t => {
                  const inner = (
                    <>
                      <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                        <span className="text-lg font-bold text-primary-600 dark:text-primary-400">{t.fullName.charAt(0)}</span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sketch-ink dark:text-white truncate flex items-center gap-1">
                          {t.fullName}
                          {t.slug && <ArrowRight className="w-3.5 h-3.5 text-primary-500 shrink-0" />}
                        </h3>
                        {t.bio && <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-2 mt-0.5">{t.bio}</p>}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(t.specializations || []).slice(0, 2).map((s, i) => (
                            <span key={i} className="text-[10px] bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 px-2 py-0.5 rounded-full">{s}</span>
                          ))}
                        </div>
                      </div>
                    </>
                  );
                  const cls = `p-4 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border border-gray-200 dark:border-dark-600 shadow-sm'} flex gap-3`;
                  return t.slug ? (
                    <Link key={t.id} to={`/trainers/${t.slug}`} className={`${cls} hover:border-primary-300 transition-colors`}>{inner}</Link>
                  ) : (
                    <div key={t.id} className={cls}>{inner}</div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar CTA */}
        <aside className="lg:col-span-1">
          <div className={`sticky top-24 p-5 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-md'}`}>
            {isMarketingOnly ? (
              <>
                <h3 className="font-bold text-lg text-sketch-ink dark:text-white mb-1">تواصل مع المركز</h3>
                <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4">هذا المركز يتولى التسجيل والدفع مباشرة. تواصل معهم للاستفسار والحجز.</p>
                <div className="space-y-2">
                  {leadWhatsapp && (
                    <a href={`https://wa.me/${leadWhatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-medium transition-colors">
                      <MessageCircle className="w-4 h-4" /> تواصل عبر واتساب
                    </a>
                  )}
                  {leadPhone && (
                    <a href={`tel:${leadPhone}`} className="flex items-center justify-center gap-2 w-full bg-primary-500 hover:bg-primary-600 text-white py-3 rounded-xl font-medium transition-colors">
                      <Phone className="w-4 h-4" /> اتصل بنا
                    </a>
                  )}
                  {leadEmail && (
                    <a href={`mailto:${leadEmail}`} className="flex items-center justify-center gap-2 w-full border-2 border-gray-200 dark:border-dark-600 text-sketch-ink dark:text-gray-300 py-3 rounded-xl font-medium hover:border-primary-300 transition-colors">
                      <Mail className="w-4 h-4" /> راسلنا بالبريد
                    </a>
                  )}
                  {!leadWhatsapp && !leadPhone && !leadEmail && (
                    <p className="text-sm text-sketch-pencil dark:text-gray-400 text-center py-2">لا تتوفر بيانات تواصل حالياً.</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <h3 className="font-bold text-lg text-sketch-ink dark:text-white mb-1">ابدأ التعلم الآن</h3>
                <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4">سجّل في دورات هذا المركز مباشرة عبر المنصة بطريقة آمنة.</p>
                {center.priceRange && center.priceRange.min > 0 && (
                  <div className="mb-4 text-center py-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
                    <span className="text-xs text-sketch-pencil dark:text-gray-400">تبدأ الأسعار من</span>
                    <div className="text-2xl font-black text-primary-600 dark:text-primary-400">{formatPrice(center.priceRange.min)}</div>
                  </div>
                )}
                <Link to="/register" className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white py-3 rounded-xl font-bold transition-all">
                  <Star className="w-4 h-4" /> ابدأ التسجيل
                </Link>
              </>
            )}

            {/* Public contact links */}
            <div className="mt-5 pt-5 border-t border-gray-100 dark:border-dark-700 space-y-2.5">
              {center.website && (
                <a href={center.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400 hover:text-primary-500" dir="ltr">
                  <Globe className="w-4 h-4 shrink-0" /> <span className="truncate">{center.website}</span> <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {center.address && (
                <div className="flex items-start gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" /> <span>{center.address}</span>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <PublicFooter />
    </div>
  );
};

export default CenterProfilePage;
