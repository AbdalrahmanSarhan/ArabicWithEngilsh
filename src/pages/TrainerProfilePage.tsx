import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Calendar, Clock, MapPin, BadgeCheck, Star, ArrowRight, GraduationCap,
  Globe, Award, CheckCircle2, Loader2, Video, Users, User, ShieldCheck,
  Sparkles, AlertCircle, Languages as LanguagesIcon, ChevronRight,
  Share2, Copy, Check, Link2, MessageCircle, Send, Facebook, Twitter,
  CreditCard, Smartphone, Wallet, Building2, Upload, Hourglass,
  Trophy, Quote, HelpCircle, Mail, Phone, Instagram, Youtube, Music2, ChevronDown,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import { getUtmParams } from '../utils/utm';

interface Offering {
  id: string;
  category: string;
  titleAr?: string | null;
  titleEn?: string | null;
  description?: string | null;
  format: string;
  deliveryMode: string;
  sessionDurationMinutes?: number | null;
  price: number;
}

interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes?: number | null;
  status: string;
}

interface PaymentMethod {
  id: string | number;
  methodId: string;
  nameAr?: string | null;
  nameEn?: string | null;
  description?: string | null;
  isActive?: boolean;
  instructions?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  bankName?: string | null;
  cliqAlias?: string | null;
  walletNumber?: string | null;
}

interface TrainerDetail {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  headline?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  brandColor?: string | null;
  specializations?: string[] | null;
  languages?: string[] | null;
  teachingLevels?: string[] | null;
  certifications?: string[] | null;
  achievements?: { value: string; labelAr: string }[] | null;
  testimonials?: { nameAr: string; text: string; rating?: number; role?: string }[] | null;
  faqs?: { q: string; a: string }[] | null;
  contactLinks?: {
    whatsapp?: string; email?: string; phone?: string;
    instagram?: string; facebook?: string; youtube?: string;
    tiktok?: string; telegram?: string; website?: string;
  } | null;
  teachingMethod?: string | null;
  yearsExperience?: string | null;
  country?: string | null;
  city?: string | null;
  rating?: number | null;
  ratingCount?: number | null;
  isVerified?: boolean;
  offerings: Offering[];
  priceRange?: { min: number; max: number } | null;
  upcomingSlots: Slot[];
  nextAvailable?: { date: string; startTime: string } | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  conversation: 'محادثة',
  foundation: 'تأسيس',
  ielts: 'آيلتس IELTS',
  toefl: 'توفل TOEFL',
  exam: 'تحضير اختبارات',
  business: 'إنجليزية الأعمال',
  kids: 'إنجليزية الأطفال',
  embassy: 'مقابلة السفارة',
  general: 'إنجليزية عامة',
};

const FORMAT_LABELS: Record<string, string> = {
  individual: 'فردي',
  duo: 'ثنائي',
  group: 'مجموعة',
};

const DELIVERY_LABELS: Record<string, string> = {
  online: 'أونلاين',
  offline: 'حضوري',
};

const TEACHING_METHOD_LABELS: Record<string, string> = {
  online: 'أونلاين',
  offline: 'حضوري',
  both: 'أونلاين وحضوري',
};

function catLabel(c: string): string {
  return CATEGORY_LABELS[c] || c;
}

function formatTime(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const period = h < 12 ? 'ص' : 'م';
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${String(m).padStart(2, '0')} ${period}`;
}

function formatDayHeader(dateStr: string): string {
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' });
  } catch {
    return dateStr;
  }
}

// ---------------------------------------------------------------------------
// Rama-style public landing-page sections
// ---------------------------------------------------------------------------
function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  if (sections.length <= 1) return null;
  return (
    <nav className="sticky top-16 z-30 px-4 py-2 bg-white/85 dark:bg-dark-900/85 backdrop-blur border-b border-gray-100 dark:border-dark-700">
      <div className="max-w-5xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="whitespace-nowrap text-xs sm:text-sm font-medium px-3 py-1.5 rounded-full bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-300 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/20 dark:hover:text-primary-400 transition"
          >
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function AchievementsStrip({ items, cardCls }: { items: { value: string; labelAr: string }[]; cardCls: string }) {
  return (
    <section id="achievements" className="scroll-mt-28">
      <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-amber-500" /> إنجازات بالأرقام
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {items.map((a, i) => (
          <div key={i} className={`text-center p-4 ${cardCls}`}>
            <div className="text-2xl sm:text-3xl font-black text-primary-600 dark:text-primary-400" dir="ltr">{a.value}</div>
            <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">{a.labelAr}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TestimonialsGrid({ items, cardCls }: { items: { nameAr: string; text: string; rating?: number; role?: string }[]; cardCls: string }) {
  return (
    <section id="testimonials" className="scroll-mt-28">
      <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
        <Quote className="w-5 h-5 text-primary-500" /> آراء الطلاب
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((t, i) => (
          <div key={i} className={`p-5 ${cardCls}`}>
            <Quote className="w-6 h-6 text-primary-300 dark:text-primary-700 mb-2" />
            <p className="text-sketch-pencil dark:text-gray-300 leading-[1.9] text-sm whitespace-pre-wrap">{t.text}</p>
            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-dark-700 flex items-center justify-between">
              <div>
                <div className="font-bold text-sketch-ink dark:text-white text-sm">{t.nameAr}</div>
                {t.role && <div className="text-xs text-sketch-pencil dark:text-gray-400">{t.role}</div>}
              </div>
              {!!t.rating && t.rating > 0 && (
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className={`w-3.5 h-3.5 ${s < Math.round(t.rating!) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-dark-600'}`} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FaqAccordion({ items, cardCls }: { items: { q: string; a: string }[]; cardCls: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-28">
      <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
        <HelpCircle className="w-5 h-5 text-primary-500" /> الأسئلة الشائعة
      </h2>
      <div className="space-y-3">
        {items.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={i} className={`overflow-hidden ${cardCls}`}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full flex items-center justify-between gap-3 p-4 text-right"
              >
                <span className="font-bold text-sketch-ink dark:text-white text-sm">{f.q}</span>
                <ChevronDown className={`w-5 h-5 text-primary-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 -mt-1">
                  <p className="text-sketch-pencil dark:text-gray-300 leading-[1.9] text-sm whitespace-pre-wrap">{f.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

const CONTACT_META: { key: string; label: string; Icon: any; color: string; href: (v: string) => string }[] = [
  { key: 'whatsapp', label: 'واتساب', Icon: MessageCircle, color: 'text-green-500', href: (v) => `https://wa.me/${v.replace(/[^0-9]/g, '')}` },
  { key: 'email', label: 'البريد', Icon: Mail, color: 'text-primary-500', href: (v) => `mailto:${v}` },
  { key: 'phone', label: 'اتصال', Icon: Phone, color: 'text-primary-500', href: (v) => `tel:${v}` },
  { key: 'instagram', label: 'إنستغرام', Icon: Instagram, color: 'text-pink-500', href: (v) => v },
  { key: 'facebook', label: 'فيسبوك', Icon: Facebook, color: 'text-blue-600', href: (v) => v },
  { key: 'youtube', label: 'يوتيوب', Icon: Youtube, color: 'text-red-500', href: (v) => v },
  { key: 'tiktok', label: 'تيك توك', Icon: Music2, color: 'text-sketch-ink dark:text-white', href: (v) => v },
  { key: 'telegram', label: 'تيليجرام', Icon: Send, color: 'text-sky-500', href: (v) => v },
  { key: 'website', label: 'الموقع', Icon: Globe, color: 'text-primary-500', href: (v) => v },
];

function safeHref(h: string): string {
  return /^(https?:|mailto:|tel:)/i.test(h) ? h : '#';
}

function ContactSection({ links, cardCls }: { links: Record<string, string>; cardCls: string }) {
  const available = CONTACT_META.filter((m) => links[m.key]);
  if (available.length === 0) return null;
  return (
    <section id="contact" className="scroll-mt-28">
      <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-primary-500" /> تواصل مع المدرب
      </h2>
      <div className={`p-5 ${cardCls}`}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {available.map(({ key, label, Icon, color, href }) => (
            <a
              key={key}
              href={safeHref(href(links[key]))}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-sketch-ink dark:text-white bg-gray-50 dark:bg-dark-700 hover:bg-gray-100 dark:hover:bg-dark-600 transition"
            >
              <Icon className={`w-4 h-4 ${color}`} /> {label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

type BookingStep = 'select' | 'details' | 'pay' | 'confirmed';

const TrainerProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { designStyle } = useTheme();
  const { formatPrice, convertPrice, currency } = useCurrency();
  const isSketch = designStyle === 'sketch';

  const [trainer, setTrainer] = useState<TrainerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Booking flow state
  const [step, setStep] = useState<BookingStep>('select');
  const [selectedOffering, setSelectedOffering] = useState<Offering | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [bookingAmount, setBookingAmount] = useState<number>(0);
  const [requiresPayment, setRequiresPayment] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<any>(null);

  // Payment method selection — PayPal (online) + admin-managed manual methods.
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [methodsLoaded, setMethodsLoaded] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string>('paypal');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Share / deep-link state
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const bookingIdRef = useRef<string | null>(null);
  bookingIdRef.current = bookingId;

  // Which payment methods are available right now (admin-controlled).
  const manualMethods = paymentMethods.filter(
    (m) => ['cliq', 'wallet', 'bank'].includes(m.methodId) && m.isActive !== false,
  );
  const paypalSetting = paymentMethods.find((m) => m.methodId === 'paypal');
  // Fallback: if settings haven't loaded (or none exist), keep PayPal working so
  // the existing flow never breaks. Once loaded, respect the admin toggle.
  const paypalAvailable =
    !methodsLoaded || paymentMethods.length === 0
      ? true
      : !!paypalSetting && paypalSetting.isActive !== false;
  const activeManualMethod = manualMethods.find((m) => m.methodId === selectedMethod) || null;

  const manualMethodLabel = (methodId: string) => {
    switch (methodId) {
      case 'cliq': return 'CliQ';
      case 'wallet': return 'محفظة إلكترونية';
      case 'bank': return 'تحويل بنكي';
      default: return methodId;
    }
  };

  const methodIcon = (methodId: string) => {
    switch (methodId) {
      case 'cliq': return <Smartphone className="w-4 h-4" />;
      case 'wallet': return <Wallet className="w-4 h-4" />;
      case 'bank': return <Building2 className="w-4 h-4" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      /* clipboard unavailable — value is still visible on screen */
    }
  };

  const detailRow = (label: string, value: string | null | undefined, field: string) =>
    value ? (
      <div className="flex items-center justify-between gap-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl px-3 py-2.5">
        <div className="min-w-0">
          <div className="text-[11px] text-sketch-pencil dark:text-gray-400">{label}</div>
          <div dir="ltr" className="font-bold text-sketch-ink dark:text-white truncate text-right">{value}</div>
        </div>
        <button
          type="button"
          onClick={() => copyToClipboard(value, field)}
          className="shrink-0 w-8 h-8 rounded-lg border border-gray-200 dark:border-dark-600 flex items-center justify-center text-sketch-pencil dark:text-gray-400 hover:text-primary-500 hover:border-primary-400 transition-colors"
          title="نسخ"
        >
          {copiedField === field ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    ) : null;

  const fetchTrainer = useCallback(
    (initial = false) => {
      if (!slug) return Promise.resolve();
      if (initial) {
        setLoading(true);
        setLoadError(false);
        setNotFound(false);
      }
      const attempt = (triesLeft: number): Promise<TrainerDetail | null> =>
        fetch(`/api/trainers/slug/${slug}`).then((r) => {
          if (r.status === 404) {
            setNotFound(true);
            return null;
          }
          if (!r.ok) {
            // Transient error (e.g. 429 rate limit / 5xx): back off and retry
            if (triesLeft > 0) {
              return new Promise<null>((res) => setTimeout(() => res(null), 1800)).then(() =>
                attempt(triesLeft - 1),
              );
            }
            throw new Error(`trainer fetch failed: ${r.status}`);
          }
          return r.json();
        });
      return attempt(initial ? 4 : 0)
        .then((d: TrainerDetail | null) => {
          if (d) {
            setTrainer(d);
            if (initial) {
              setPageSEO({
                title: `${d.nameAr} | مدرب لغة إنجليزية - عربي مع إنجليزي`,
                description:
                  d.headline ||
                  d.bio ||
                  `احجز جلسة تعلم إنجليزي مع ${d.nameAr} مباشرة عبر المنصة.`,
                canonical: `${getBaseUrl()}/trainers/${slug}`,
                keywords: [d.nameAr, d.nameEn || '', 'مدرب إنجليزي', 'حجز جلسة', 'تعلم الإنجليزية'].filter(Boolean),
                ogType: 'profile',
                ogImage: d.avatarUrl || undefined,
              });
            }
          }
        })
        .catch(() => {
          if (initial) setLoadError(true);
        })
        .finally(() => {
          if (initial) setLoading(false);
        });
    },
    [slug],
  );

  useEffect(() => {
    fetchTrainer(true);
    return () => cleanupSEO();
  }, [fetchTrainer]);

  // Load admin-managed payment methods for the checkout step.
  useEffect(() => {
    fetch('/api/payment-settings')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => { if (Array.isArray(d)) setPaymentMethods(d); })
      .catch(() => { /* fallback keeps PayPal available */ })
      .finally(() => setMethodsLoaded(true));
  }, []);

  // Clear any previous receipt whenever we (re)enter the payment step.
  useEffect(() => {
    if (step === 'pay') setReceiptFile(null);
  }, [step]);

  // Keep the selected method valid as settings load / availability changes, so
  // we never get stuck on a hidden PayPal option when only manual methods exist.
  useEffect(() => {
    if (step !== 'pay') return;
    const valid =
      (selectedMethod === 'paypal' && paypalAvailable) ||
      manualMethods.some((m) => m.methodId === selectedMethod);
    if (!valid) {
      setSelectedMethod(paypalAvailable ? 'paypal' : manualMethods[0]?.methodId || 'paypal');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, methodsLoaded, paypalAvailable, selectedMethod]);

  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Shareable deep link. Each channel carries UTM params so ad/post-driven
  // visits (and the bookings they convert into) are attributable.
  const profileShareUrl = (source: string) => {
    const base = `${getBaseUrl()}/trainers/${slug}`;
    const params = new URLSearchParams({
      utm_source: source,
      utm_medium: 'share',
      utm_campaign: 'trainer_profile',
    });
    return `${base}?${params.toString()}`;
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(profileShareUrl('copy'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — popover channel links still work */
    }
  };

  const handleShare = async () => {
    const url = profileShareUrl('native');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: trainer?.nameAr,
          text: trainer?.headline || trainer?.nameAr || '',
          url,
        });
        return;
      } catch {
        /* cancelled or unsupported — fall back to the popover */
      }
    }
    setShareOpen((v) => !v);
  };

  const chooseOffering = (o: Offering) => {
    setSelectedOffering(o);
    setSelectedSlot(null);
    setBookingError(null);
    setStep('select');
    scrollToBooking();
  };

  const proceedToDetails = () => {
    if (!selectedOffering || !selectedSlot) return;
    setBookingError(null);
    setStep('details');
  };

  const loadConfirmation = async (id: string) => {
    try {
      const r = await fetch(`/api/trainers/bookings/${id}`);
      if (r.ok) setConfirmed(await r.json());
    } catch {
      /* non-fatal: confirmation screen falls back to local data */
    }
  };

  const createBooking = async () => {
    if (!selectedOffering || !selectedSlot || !slug) return;
    setBookingError(null);
    const name = contact.name.trim();
    const email = contact.email.trim().toLowerCase();
    if (name.length < 2) {
      setBookingError('يرجى إدخال الاسم الكامل.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setBookingError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    setSubmitting(true);
    try {
      const utm = getUtmParams();
      const res = await fetch(`/api/trainers/${slug}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offeringId: selectedOffering.id,
          slotId: selectedSlot.id,
          studentName: name,
          studentEmail: email,
          studentPhone: contact.phone.trim() || undefined,
          currency,
          displayAmount:
            currency !== 'USD' ? Math.round(convertPrice(selectedOffering.price)) : undefined,
          utmSource: utm.source || undefined,
          utmMedium: utm.medium || undefined,
          utmCampaign: utm.campaign || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data?.message || 'تعذّر إنشاء الحجز. يرجى المحاولة مرة أخرى.');
        if (res.status === 409) {
          // Slot taken or past — refresh availability and send them back.
          await fetchTrainer();
          setSelectedSlot(null);
          setStep('select');
        }
        return;
      }
      setBookingId(data.bookingId);
      setBookingAmount(data.amountUsd ?? selectedOffering.price);
      setRequiresPayment(!!data.requiresPayment);
      if (data.requiresPayment) {
        setStep('pay');
      } else {
        // Free offering — confirm immediately, no payment needed.
        const cres = await fetch(`/api/trainers/bookings/${data.bookingId}/confirm`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const cdata = await cres.json();
        if (cres.ok && cdata.status === 'confirmed') {
          await loadConfirmation(data.bookingId);
          setStep('confirmed');
        } else {
          setBookingError(cdata?.message || 'تعذّر تأكيد الحجز.');
        }
      }
    } catch {
      setBookingError('حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit a manual (local) payment: upload the receipt and move the booking to
  // 'awaiting_review' for an admin to verify. No money is captured online.
  const submitManualPayment = async () => {
    const id = bookingIdRef.current;
    if (!id) return;
    if (!receiptFile) {
      setBookingError('يرجى إرفاق صورة إيصال الدفع.');
      return;
    }
    setBookingError(null);
    setUploadingReceipt(true);
    try {
      const fd = new FormData();
      fd.append('method', selectedMethod);
      fd.append('file', receiptFile);
      const res = await fetch(`/api/trainers/bookings/${id}/manual-payment`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.status === 'awaiting_review') {
        await loadConfirmation(id);
        setStep('confirmed');
      } else {
        setBookingError(data?.message || 'تعذّر إرسال الدفع. يرجى المحاولة مرة أخرى.');
        if (res.status === 409) {
          await fetchTrainer();
          setSelectedSlot(null);
          setStep('select');
        }
      }
    } catch {
      setBookingError('حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.');
    } finally {
      setUploadingReceipt(false);
    }
  };

  // -------------------------- PayPal Web SDK v6 --------------------------
  const [paypalReady, setPaypalReady] = useState(false);
  const [paypalProcessing, setPaypalProcessing] = useState(false);
  const [paypalLoadError, setPaypalLoadError] = useState(false);
  const paypalInitializedRef = useRef(false);
  const paypalCleanupRef = useRef<(() => void) | null>(null);

  const loadPayPalSDK = useCallback(async () => {
    setPaypalLoadError(false);
    setPaypalReady(false);
    try {
      const setupRes = await fetch('/api/paypal/setup');
      const setupData = await setupRes.json();
      if (setupData.error) {
        setPaypalLoadError(true);
        return;
      }
      (window as any).__paypalClientToken = setupData.clientToken;
      const paypalMode = setupData.mode || 'sandbox';

      const existingScript = document.querySelector('script[src*="paypal.com/web-sdk"]');
      if (existingScript) {
        existingScript.remove();
        delete (window as any).paypal;
      }

      const script = document.createElement('script');
      script.src =
        paypalMode === 'live'
          ? 'https://www.paypal.com/web-sdk/v6/core'
          : 'https://www.sandbox.paypal.com/web-sdk/v6/core';
      script.async = true;
      script.crossOrigin = 'anonymous';

      const loadTimeout = setTimeout(() => {
        if (!(window as any).paypal) setPaypalLoadError(true);
      }, 15000);

      script.onload = () => {
        clearTimeout(loadTimeout);
        setPaypalReady(true);
        setPaypalLoadError(false);
      };
      script.onerror = () => {
        clearTimeout(loadTimeout);
        setPaypalLoadError(true);
      };
      document.body.appendChild(script);
    } catch {
      setPaypalLoadError(true);
    }
  }, []);

  // Load the SDK once we reach the payment step for a paid booking (only when
  // PayPal is an available method).
  useEffect(() => {
    if (step !== 'pay' || !requiresPayment || !paypalAvailable || !bookingId) return;
    if (paypalInitializedRef.current) return;
    loadPayPalSDK();
  }, [step, requiresPayment, paypalAvailable, bookingId, loadPayPalSDK]);

  // Initialize the PayPal session + button once the SDK is ready.
  useEffect(() => {
    if (step !== 'pay' || !requiresPayment || !paypalAvailable || !bookingId || !paypalReady) return;
    if (paypalInitializedRef.current) return;

    let cancelled = false;
    const rejectHandler = (e: PromiseRejectionEvent) => e.preventDefault();
    const errorHandler = (event: ErrorEvent) => {
      if (
        event.message?.includes?.('paypal') ||
        event.filename?.includes?.('paypal') ||
        (event.error && typeof event.error === 'object' && Object.keys(event.error).length === 0)
      ) {
        event.preventDefault();
        return true;
      }
    };

    const initPayPal = async () => {
      window.addEventListener('unhandledrejection', rejectHandler);
      window.addEventListener('error', errorHandler);
      try {
        const clientToken: string = (window as any).__paypalClientToken;
        if (!clientToken) {
          setPaypalLoadError(true);
          return;
        }
        let sdkInstance;
        try {
          sdkInstance = await (window as any).paypal.createInstance({
            clientToken,
            components: ['paypal-payments'],
          });
        } catch {
          setPaypalLoadError(true);
          return;
        }
        if (!sdkInstance || cancelled) {
          if (!sdkInstance) setPaypalLoadError(true);
          return;
        }

        const session = sdkInstance.createPayPalOneTimePaymentSession({
          onApprove: async () => {
            // Capture happens SERVER-SIDE in our confirm endpoint using the
            // stored order id — we never trust a client-supplied order id.
            setPaypalProcessing(true);
            try {
              const id = bookingIdRef.current;
              const res = await fetch(`/api/trainers/bookings/${id}/confirm`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
              });
              const data = await res.json();
              if (res.ok && data.status === 'confirmed') {
                if (id) await loadConfirmation(id);
                setStep('confirmed');
              } else {
                setBookingError(data?.message || 'لم يكتمل الدفع. يرجى المحاولة مرة أخرى.');
              }
            } catch {
              setBookingError('حدث خطأ أثناء تأكيد الدفع. يرجى المحاولة مرة أخرى.');
            } finally {
              setPaypalProcessing(false);
            }
          },
          onCancel: () => {
            setBookingError(null);
          },
          onError: () => {
            setBookingError('حدث خطأ في باي بال. يرجى المحاولة مرة أخرى.');
          },
        });

        const onClick = async () => {
          setBookingError(null);
          try {
            const id = bookingIdRef.current;
            const checkoutOptionsPromise = (async () => {
              const r = await fetch(`/api/trainers/bookings/${id}/paypal-order`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
              });
              const o = await r.json();
              if (!r.ok || !o.id) throw new Error(o?.message || 'order failed');
              return { orderId: o.id };
            })();
            await session.start({ paymentFlow: 'popup' }, checkoutOptionsPromise);
          } catch {
            setBookingError('تعذّر بدء الدفع. يرجى المحاولة مرة أخرى.');
          }
        };

        if (cancelled) return;
        const btn = document.getElementById('trainer-paypal-btn');
        if (btn) {
          btn.addEventListener('click', onClick);
          paypalInitializedRef.current = true;
          paypalCleanupRef.current = () => btn.removeEventListener('click', onClick);
        }
      } catch {
        setPaypalLoadError(true);
      } finally {
        setTimeout(() => {
          window.removeEventListener('unhandledrejection', rejectHandler);
          window.removeEventListener('error', errorHandler);
        }, 3000);
      }
    };

    initPayPal();
    return () => {
      cancelled = true;
      if (paypalCleanupRef.current) {
        paypalCleanupRef.current();
        paypalCleanupRef.current = null;
      }
    };
  }, [step, requiresPayment, paypalAvailable, bookingId, paypalReady]);

  // Allow re-initialization when leaving the payment step.
  useEffect(() => {
    if (step !== 'pay') {
      paypalInitializedRef.current = false;
      setPaypalReady(false);
      setPaypalLoadError(false);
    }
  }, [step]);

  // --------------------------------- UI ---------------------------------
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

  if (loadError && !trainer) {
    return (
      <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
        <PublicNavbar />
        <div className="pt-40 pb-24 text-center px-4">
          <User className="w-16 h-16 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-sketch-ink dark:text-white mb-2">تعذّر تحميل صفحة المدرب</h1>
          <p className="text-sketch-pencil dark:text-gray-400 mb-6">حدث خطأ مؤقت في الاتصال. يرجى المحاولة مرة أخرى.</p>
          <button
            onClick={() => fetchTrainer(true)}
            className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium"
          >
            <ArrowRight className="w-4 h-4" /> إعادة المحاولة
          </button>
        </div>
        <PublicFooter />
      </div>
    );
  }

  if (notFound || !trainer) {
    return (
      <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
        <PublicNavbar />
        <div className="pt-40 pb-24 text-center px-4">
          <User className="w-16 h-16 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-sketch-ink dark:text-white mb-2">المدرب غير موجود</h1>
          <p className="text-sketch-pencil dark:text-gray-400 mb-6">قد يكون الرابط غير صحيح أو تم إيقاف الملف.</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium">
            <ArrowRight className="w-4 h-4" /> العودة للرئيسية
          </Link>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const slotsByDate: Record<string, Slot[]> = {};
  for (const s of trainer.upcomingSlots || []) {
    (slotsByDate[s.date] ||= []).push(s);
  }
  const dates = Object.keys(slotsByDate).sort();
  const hasSlots = dates.length > 0;
  const methodLabel = TEACHING_METHOD_LABELS[trainer.teachingMethod || 'online'] || 'أونلاين';

  const cardCls = isSketch
    ? 'sketch-card bg-white dark:bg-dark-800'
    : 'rounded-2xl border border-gray-200 dark:border-dark-600 shadow-sm bg-white dark:bg-dark-800';

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
      <PublicNavbar />

      {/* Hero */}
      <section className="relative pt-20">
        <div
          className="h-44 sm:h-56 bg-gradient-to-br from-primary-200 to-blue-200 dark:from-dark-700 dark:to-dark-800 relative overflow-hidden"
          style={
            trainer.brandColor
              ? { backgroundImage: `linear-gradient(to bottom right, ${trainer.brandColor}55, ${trainer.brandColor}aa)` }
              : undefined
          }
        >
          {trainer.coverUrl && <img src={trainer.coverUrl} alt="" className="w-full h-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
        <div className="max-w-5xl mx-auto px-4">
          <div className="-mt-16 sm:-mt-20 relative flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 shadow-lg flex items-center justify-center overflow-hidden shrink-0">
              {trainer.avatarUrl ? (
                <img src={trainer.avatarUrl} alt={trainer.nameAr} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-black text-primary-400">{trainer.nameAr.charAt(0)}</span>
              )}
            </div>
            <div className="flex-1 sm:pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black font-cairo text-sketch-ink dark:text-white">{trainer.nameAr}</h1>
                {trainer.isVerified && <BadgeCheck className="w-6 h-6 text-blue-500" />}
                <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 rounded-full">
                  <Sparkles className="w-3 h-3" /> حجز مباشر
                </span>
                {!!trainer.rating && trainer.rating > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full">
                    <Star className="w-3 h-3 fill-current" />
                    {trainer.rating.toFixed(1)}
                    {!!trainer.ratingCount && trainer.ratingCount > 0 && (
                      <span className="opacity-70">({trainer.ratingCount})</span>
                    )}
                  </span>
                )}
              </div>
              {trainer.headline && <p className="text-sketch-pencil dark:text-gray-400 mt-1">{trainer.headline}</p>}
              <div className="flex items-center gap-3 text-sm text-sketch-pencil dark:text-gray-400 mt-1 flex-wrap">
                {(trainer.city || trainer.country) && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {[trainer.city, trainer.country].filter(Boolean).join('، ')}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  {trainer.teachingMethod === 'offline' ? <Users className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                  {methodLabel}
                </span>
                {trainer.yearsExperience && (
                  <span className="flex items-center gap-1">
                    <GraduationCap className="w-4 h-4" />
                    خبرة {trainer.yearsExperience}
                  </span>
                )}
              </div>
            </div>
            <div className="sm:pb-2 sm:self-end shrink-0 relative">
              <button
                onClick={handleShare}
                aria-label={`مشاركة ملف ${trainer.nameAr}`}
                className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold transition hover:shadow-md ${
                  isSketch
                    ? 'sketch-card bg-white dark:bg-dark-800 text-sketch-ink dark:text-white'
                    : 'rounded-xl border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-ink dark:text-white'
                }`}
              >
                <Share2 className="w-4 h-4 text-primary-500" />
                <span>مشاركة</span>
              </button>

              {shareOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShareOpen(false)} />
                  <div
                    className={`absolute z-30 mt-2 left-0 w-64 p-3 ${
                      isSketch
                        ? 'sketch-card bg-white dark:bg-dark-800'
                        : 'rounded-2xl border border-gray-200 dark:border-dark-600 shadow-xl bg-white dark:bg-dark-800'
                    }`}
                  >
                    <p className="text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-2 px-1">
                      شارك ملف {trainer.nameAr}
                    </p>
                    <button
                      onClick={copyShareLink}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium text-sketch-ink dark:text-white bg-gray-50 dark:bg-dark-700 hover:bg-gray-100 dark:hover:bg-dark-600 transition mb-2"
                    >
                      <span className="flex items-center gap-2">
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Link2 className="w-4 h-4 text-primary-500" />
                        )}
                        {copied ? 'تم النسخ!' : 'نسخ الرابط'}
                      </span>
                      {!copied && <Copy className="w-4 h-4 opacity-50" />}
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          key: 'whatsapp',
                          label: 'واتساب',
                          Icon: MessageCircle,
                          color: 'text-green-600',
                          href: `https://wa.me/?text=${encodeURIComponent(`${trainer.headline || trainer.nameAr} — ${profileShareUrl('whatsapp')}`)}`,
                        },
                        {
                          key: 'facebook',
                          label: 'فيسبوك',
                          Icon: Facebook,
                          color: 'text-blue-600',
                          href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(profileShareUrl('facebook'))}`,
                        },
                        {
                          key: 'twitter',
                          label: 'إكس',
                          Icon: Twitter,
                          color: 'text-sky-500',
                          href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(profileShareUrl('twitter'))}&text=${encodeURIComponent(trainer.headline || trainer.nameAr)}`,
                        },
                        {
                          key: 'telegram',
                          label: 'تيليجرام',
                          Icon: Send,
                          color: 'text-sky-600',
                          href: `https://t.me/share/url?url=${encodeURIComponent(profileShareUrl('telegram'))}&text=${encodeURIComponent(trainer.headline || trainer.nameAr)}`,
                        },
                      ].map(({ key, label, Icon, color, href }) => (
                        <a
                          key={key}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShareOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-sketch-ink dark:text-white bg-gray-50 dark:bg-dark-700 hover:bg-gray-100 dark:hover:bg-dark-600 transition"
                        >
                          <Icon className={`w-4 h-4 ${color}`} />
                          {label}
                        </a>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <SectionNav
        sections={[
          trainer.bio ? { id: 'about', label: 'نبذة' } : null,
          (trainer.achievements || []).length ? { id: 'achievements', label: 'الإنجازات' } : null,
          trainer.offerings.length ? { id: 'offerings', label: 'الدورات والأسعار' } : null,
          { id: 'booking', label: 'احجز جلسة' },
          (trainer.testimonials || []).length ? { id: 'testimonials', label: 'آراء الطلاب' } : null,
          (trainer.faqs || []).length ? { id: 'faq', label: 'الأسئلة الشائعة' } : null,
          trainer.contactLinks && Object.values(trainer.contactLinks).some(Boolean) ? { id: 'contact', label: 'تواصل' } : null,
        ].filter(Boolean) as { id: string; label: string }[]}
      />

      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-10">
          {trainer.bio && (
            <section id="about" className="scroll-mt-28">
              <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-3">نبذة عن المدرب</h2>
              <p className="text-sketch-pencil dark:text-gray-300 leading-[1.9] whitespace-pre-wrap">{trainer.bio}</p>
            </section>
          )}

          {(trainer.achievements || []).length > 0 && (
            <AchievementsStrip items={trainer.achievements || []} cardCls={cardCls} />
          )}

          {(trainer.specializations || []).length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-500" /> التخصصات
              </h2>
              <div className="flex flex-wrap gap-2">
                {(trainer.specializations || []).map((s, i) => (
                  <span key={i} className="text-sm bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-3 py-1.5 rounded-full">{s}</span>
                ))}
              </div>
            </section>
          )}

          {(trainer.languages || []).length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                <LanguagesIcon className="w-5 h-5 text-primary-500" /> اللغات
              </h2>
              <div className="flex flex-wrap gap-2">
                {(trainer.languages || []).map((s, i) => (
                  <span key={i} className="text-sm bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-300 px-3 py-1.5 rounded-full">{s}</span>
                ))}
              </div>
            </section>
          )}

          {(trainer.certifications || []).length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary-500" /> الشهادات
              </h2>
              <ul className="space-y-1.5">
                {(trainer.certifications || []).map((s, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> {s}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Offerings */}
          <section id="offerings" className="scroll-mt-28">
            <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-primary-500" /> الخدمات والأسعار
            </h2>
            {trainer.offerings.length === 0 ? (
              <p className="text-sketch-pencil dark:text-gray-400 text-sm">لا توجد خدمات متاحة حالياً.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {trainer.offerings.map((o) => {
                  const active = selectedOffering?.id === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => chooseOffering(o)}
                      className={`text-right p-4 transition-all ${cardCls} ${
                        active ? 'ring-2 ring-primary-500 border-primary-400' : 'hover:border-primary-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded-full">
                          {catLabel(o.category)}
                        </span>
                        {active && <CheckCircle2 className="w-5 h-5 text-primary-500" />}
                      </div>
                      <h3 className="font-bold text-sketch-ink dark:text-white mt-2">{o.titleAr || catLabel(o.category)}</h3>
                      {o.description && <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-2 mt-1">{o.description}</p>}
                      <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-2">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{o.sessionDurationMinutes || 60}د</span>
                        <span className="flex items-center gap-1"><User className="w-3 h-3" />{FORMAT_LABELS[o.format] || o.format}</span>
                        <span className="flex items-center gap-1">
                          {o.deliveryMode === 'offline' ? <Users className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                          {DELIVERY_LABELS[o.deliveryMode] || o.deliveryMode}
                        </span>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-dark-700 flex items-center justify-between">
                        <span className="font-bold text-primary-600 dark:text-primary-400">{formatPrice(o.price)}<span className="text-xs font-normal text-sketch-pencil dark:text-gray-400"> / جلسة</span></span>
                        <span className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-0.5">اختيار <ChevronRight className="w-3.5 h-3.5" /></span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Booking flow */}
          <section id="booking" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary-500" /> احجز جلستك
            </h2>

            <div className={`p-5 ${cardCls}`}>
              {/* Step indicator */}
              {step !== 'confirmed' && (
                <div className="flex items-center gap-2 mb-5 text-xs">
                  {[
                    { k: 'select', n: 1, label: 'اختر الموعد' },
                    { k: 'details', n: 2, label: 'بياناتك' },
                    { k: 'pay', n: 3, label: 'الدفع' },
                  ].map((s, i) => {
                    const order = { select: 0, details: 1, pay: 2, confirmed: 3 } as Record<string, number>;
                    const done = order[step] > i;
                    const cur = order[step] === i;
                    return (
                      <React.Fragment key={s.k}>
                        <div className={`flex items-center gap-1.5 ${cur ? 'text-primary-600 dark:text-primary-400 font-bold' : done ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`}>
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${cur ? 'bg-primary-500 text-white' : done ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-dark-700'}`}>
                            {done ? '✓' : s.n}
                          </span>
                          {s.label}
                        </div>
                        {i < 2 && <div className="flex-1 h-px bg-gray-200 dark:bg-dark-700" />}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              {bookingError && (
                <div className="mb-4 flex items-start gap-2 text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-3 py-2.5 rounded-xl">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> <span>{bookingError}</span>
                </div>
              )}

              {/* Step: select offering + slot */}
              {step === 'select' && (
                <div>
                  {!selectedOffering ? (
                    <p className="text-sm text-sketch-pencil dark:text-gray-400">اختر خدمة من القائمة بالأعلى للبدء في الحجز.</p>
                  ) : (
                    <>
                      <div className="mb-4 flex items-center justify-between bg-primary-50 dark:bg-primary-900/20 rounded-xl px-3 py-2.5">
                        <div className="text-sm">
                          <span className="font-bold text-sketch-ink dark:text-white">{selectedOffering.titleAr || catLabel(selectedOffering.category)}</span>
                          <span className="text-sketch-pencil dark:text-gray-400"> · {selectedOffering.sessionDurationMinutes || 60} دقيقة</span>
                        </div>
                        <span className="font-bold text-primary-600 dark:text-primary-400">{formatPrice(selectedOffering.price)}</span>
                      </div>

                      <h3 className="text-sm font-bold text-sketch-ink dark:text-white mb-3">اختر موعداً متاحاً</h3>
                      {!hasSlots ? (
                        <p className="text-sm text-sketch-pencil dark:text-gray-400">لا توجد مواعيد متاحة حالياً. يرجى المحاولة لاحقاً.</p>
                      ) : (
                        <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                          {dates.map((d) => (
                            <div key={d}>
                              <div className="text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-2 flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" /> {formatDayHeader(d)}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {slotsByDate[d].map((s) => {
                                  const active = selectedSlot?.id === s.id;
                                  return (
                                    <button
                                      key={s.id}
                                      onClick={() => { setSelectedSlot(s); setBookingError(null); }}
                                      className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                                        active
                                          ? 'bg-primary-500 text-white border-primary-500'
                                          : 'bg-white dark:bg-dark-800 border-gray-200 dark:border-dark-600 text-sketch-ink dark:text-gray-300 hover:border-primary-400'
                                      }`}
                                    >
                                      {formatTime(s.startTime)}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={proceedToDetails}
                        disabled={!selectedSlot}
                        className="mt-5 w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                      >
                        متابعة <ArrowRight className="w-4 h-4 rotate-180" />
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Step: contact details */}
              {step === 'details' && selectedOffering && selectedSlot && (
                <div className="space-y-4">
                  <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl px-3 py-3 text-sm space-y-1">
                    <div className="flex items-center gap-2 text-sketch-ink dark:text-white font-bold">
                      <GraduationCap className="w-4 h-4 text-primary-500" /> {selectedOffering.titleAr || catLabel(selectedOffering.category)}
                    </div>
                    <div className="flex items-center gap-2 text-sketch-pencil dark:text-gray-400">
                      <Calendar className="w-4 h-4" /> {formatDayHeader(selectedSlot.date)} · {formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-gray-300 mb-1">الاسم الكامل *</label>
                    <input
                      type="text"
                      value={contact.name}
                      onChange={(e) => setContact({ ...contact, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none"
                      placeholder="اكتب اسمك"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-gray-300 mb-1">البريد الإلكتروني *</label>
                    <input
                      type="email"
                      dir="ltr"
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none text-left"
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-gray-300 mb-1">رقم الهاتف (اختياري)</label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={contact.phone}
                      onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none text-left"
                      placeholder="+962..."
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      onClick={() => { setStep('select'); setBookingError(null); }}
                      className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-dark-600 text-sketch-ink dark:text-gray-300 font-medium hover:border-primary-300"
                    >
                      رجوع
                    </button>
                    <button
                      onClick={createBooking}
                      disabled={submitting}
                      className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-60 text-white py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4 rotate-180" />}
                      {selectedOffering.price > 0 ? `متابعة للدفع · ${formatPrice(selectedOffering.price)}` : 'تأكيد الحجز'}
                    </button>
                  </div>
                </div>
              )}

              {/* Step: payment */}
              {step === 'pay' && requiresPayment && (
                <div className="space-y-4">
                  {selectedOffering && selectedSlot && (
                    <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl px-3 py-3 text-sm space-y-1">
                      <div className="flex items-center gap-2 text-sketch-ink dark:text-white font-bold">
                        <GraduationCap className="w-4 h-4 text-primary-500" /> {selectedOffering.titleAr || catLabel(selectedOffering.category)}
                      </div>
                      <div className="flex items-center gap-2 text-sketch-pencil dark:text-gray-400">
                        <Calendar className="w-4 h-4" /> {formatDayHeader(selectedSlot.date)} · {formatTime(selectedSlot.startTime)}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl px-4 py-3">
                    <span className="text-sketch-pencil dark:text-gray-400 text-sm">الإجمالي</span>
                    <div className="text-left">
                      <div className="font-black text-lg text-primary-600 dark:text-primary-400">{formatPrice(bookingAmount)}</div>
                      <div className="text-[11px] text-sketch-pencil dark:text-gray-400" dir="ltr">يُحصّل بالدولار ${bookingAmount.toFixed(2)}</div>
                    </div>
                  </div>

                  {/* Method picker — only when there is more than one option */}
                  {((paypalAvailable ? 1 : 0) + manualMethods.length) > 1 && (
                    <div>
                      <div className="text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-2">اختر وسيلة الدفع</div>
                      <div className="grid grid-cols-2 gap-2">
                        {paypalAvailable && (
                          <button
                            type="button"
                            onClick={() => { setSelectedMethod('paypal'); setBookingError(null); }}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                              selectedMethod === 'paypal'
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                : 'border-gray-200 dark:border-dark-600 text-sketch-pencil dark:text-gray-400 hover:border-primary-300'
                            }`}
                          >
                            <CreditCard className="w-4 h-4" /> PayPal
                          </button>
                        )}
                        {manualMethods.map((m) => (
                          <button
                            key={m.methodId}
                            type="button"
                            onClick={() => { setSelectedMethod(m.methodId); setBookingError(null); }}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                              selectedMethod === m.methodId
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                : 'border-gray-200 dark:border-dark-600 text-sketch-pencil dark:text-gray-400 hover:border-primary-300'
                            }`}
                          >
                            {methodIcon(m.methodId)} {m.nameAr || manualMethodLabel(m.methodId)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {selectedMethod === 'paypal'
                      ? 'نحتفظ بموعدك مؤقتاً لإتمام الدفع. أكمل الدفع خلال 20 دقيقة.'
                      : 'بعد إرسال الإيصال نحجز موعدك بانتظار مراجعة الدفع من الإدارة.'}
                  </p>

                  {/* PayPal — kept mounted while available to avoid re-init; hidden when another method is selected */}
                  <div className={paypalAvailable && selectedMethod === 'paypal' ? '' : 'hidden'}>
                    {paypalLoadError ? (
                      <div className="text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-3 py-2.5 rounded-xl flex items-center justify-between gap-2">
                        <span>تعذّر تحميل باي بال.</span>
                        <button onClick={loadPayPalSDK} className="underline font-medium">إعادة المحاولة</button>
                      </div>
                    ) : !paypalReady ? (
                      <div className="flex items-center justify-center gap-2 text-sketch-pencil dark:text-gray-400 text-sm py-3">
                        <Loader2 className="w-4 h-4 animate-spin" /> جاري تحميل وسيلة الدفع...
                      </div>
                    ) : (
                      <button
                        id="trainer-paypal-btn"
                        disabled={paypalProcessing}
                        className="w-full bg-[#ffc439] hover:bg-[#f0b72f] disabled:opacity-60 text-[#003087] py-3 rounded-xl font-black text-base transition-all flex items-center justify-center gap-2"
                      >
                        {paypalProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                        {paypalProcessing ? 'جاري المعالجة...' : 'ادفع عبر PayPal'}
                      </button>
                    )}
                  </div>

                  {/* Manual (local) payment: show account details + receipt upload */}
                  {selectedMethod !== 'paypal' && activeManualMethod && (
                    <div className="space-y-3">
                      {activeManualMethod.instructions && (
                        <div className="text-xs text-sketch-pencil dark:text-gray-300 bg-gray-50 dark:bg-dark-700/50 rounded-xl px-3 py-2.5 whitespace-pre-line">
                          {activeManualMethod.instructions}
                        </div>
                      )}

                      <div className="space-y-2">
                        {activeManualMethod.methodId === 'cliq' && (
                          <>
                            {detailRow('اسم الحساب', activeManualMethod.accountName, 'cliq-name')}
                            {detailRow('اسم CliQ', activeManualMethod.cliqAlias, 'cliq-alias')}
                          </>
                        )}
                        {activeManualMethod.methodId === 'wallet' && (
                          <>
                            {detailRow('اسم الحساب', activeManualMethod.accountName, 'wallet-name')}
                            {detailRow('رقم المحفظة', activeManualMethod.walletNumber, 'wallet-num')}
                          </>
                        )}
                        {activeManualMethod.methodId === 'bank' && (
                          <>
                            {detailRow('اسم البنك', activeManualMethod.bankName, 'bank-name')}
                            {detailRow('اسم صاحب الحساب', activeManualMethod.accountName, 'bank-acc-name')}
                            {detailRow('رقم الحساب', activeManualMethod.accountNumber, 'bank-acc-num')}
                          </>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1.5">
                          أرفق صورة إيصال الدفع
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl px-3 py-3 text-sm text-sketch-pencil dark:text-gray-400 hover:border-primary-400 transition-colors">
                          <Upload className="w-4 h-4 text-primary-500 shrink-0" />
                          <span className="truncate">{receiptFile ? receiptFile.name : 'اختر صورة أو ملف PDF (حد أقصى 5MB)'}</span>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            className="hidden"
                            onChange={(e) => {
                              setReceiptFile(e.target.files?.[0] || null);
                              setBookingError(null);
                            }}
                          />
                        </label>
                      </div>

                      <button
                        onClick={submitManualPayment}
                        disabled={uploadingReceipt || !receiptFile}
                        className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-60 text-white py-3 rounded-xl font-black text-base transition-all flex items-center justify-center gap-2"
                      >
                        {uploadingReceipt ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                        {uploadingReceipt ? 'جاري الإرسال...' : 'إرسال وتأكيد الحجز'}
                      </button>
                    </div>
                  )}

                  {!paypalAvailable && manualMethods.length === 0 && (
                    <div className="text-sm bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-3 py-2.5 rounded-xl">
                      لا توجد وسيلة دفع متاحة حالياً. يرجى التواصل معنا لإتمام الحجز.
                    </div>
                  )}

                  {bookingError && (
                    <div className="text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-3 py-2.5 rounded-xl flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" /> {bookingError}
                    </div>
                  )}

                  <button
                    onClick={() => { setStep('select'); setBookingError(null); }}
                    className="w-full text-sm text-sketch-pencil dark:text-gray-400 hover:text-primary-500"
                  >
                    اختيار موعد آخر
                  </button>
                </div>
              )}

              {/* Step: confirmed */}
              {step === 'confirmed' && (
                <div className="text-center py-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    confirmed?.status === 'awaiting_review'
                      ? 'bg-amber-100 dark:bg-amber-900/30'
                      : 'bg-emerald-100 dark:bg-emerald-900/30'
                  }`}>
                    {confirmed?.status === 'awaiting_review'
                      ? <Hourglass className="w-9 h-9 text-amber-500" />
                      : <CheckCircle2 className="w-9 h-9 text-emerald-500" />}
                  </div>
                  <h3 className="text-xl font-black text-sketch-ink dark:text-white mb-2">
                    {confirmed?.status === 'awaiting_review' ? 'تم استلام طلبك! ⏳' : 'تم تأكيد حجزك! 🎉'}
                  </h3>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-5">
                    {confirmed?.status === 'awaiting_review'
                      ? `شكراً ${confirmed?.studentName || contact.name}، استلمنا إيصال الدفع وسنراجعه ونؤكد حجزك قريباً.`
                      : `شكراً ${confirmed?.studentName || contact.name}، سيتواصل معك المدرب لتأكيد التفاصيل.`}
                  </p>
                  <div className="text-right bg-gray-50 dark:bg-dark-700/50 rounded-xl px-4 py-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-sketch-ink dark:text-white font-bold">
                      <GraduationCap className="w-4 h-4 text-primary-500" />
                      {confirmed?.offering?.titleAr || selectedOffering?.titleAr || (selectedOffering && catLabel(selectedOffering.category))}
                    </div>
                    <div className="flex items-center gap-2 text-sketch-pencil dark:text-gray-300">
                      <User className="w-4 h-4" /> {trainer.nameAr}
                    </div>
                    <div className="flex items-center gap-2 text-sketch-pencil dark:text-gray-300">
                      <Calendar className="w-4 h-4" />
                      {confirmed
                        ? `${formatDayHeader(confirmed.slotDate)} · ${formatTime(confirmed.slotStartTime)} - ${formatTime(confirmed.slotEndTime)}`
                        : selectedSlot && `${formatDayHeader(selectedSlot.date)} · ${formatTime(selectedSlot.startTime)}`}
                    </div>
                    {bookingId && (
                      <div className="flex items-center gap-2 text-sketch-pencil dark:text-gray-400 text-xs pt-1" dir="ltr">
                        رقم الحجز: {bookingId.slice(0, 8)}
                      </div>
                    )}
                  </div>
                  <Link to="/" className="inline-flex items-center gap-2 mt-5 text-primary-600 dark:text-primary-400 font-medium hover:underline">
                    <ArrowRight className="w-4 h-4" /> العودة للرئيسية
                  </Link>
                </div>
              )}
            </div>
          </section>

          {(trainer.testimonials || []).length > 0 && (
            <TestimonialsGrid items={trainer.testimonials || []} cardCls={cardCls} />
          )}

          {(trainer.faqs || []).length > 0 && (
            <FaqAccordion items={trainer.faqs || []} cardCls={cardCls} />
          )}

          {trainer.contactLinks && Object.values(trainer.contactLinks).some(Boolean) && (
            <ContactSection links={trainer.contactLinks as Record<string, string>} cardCls={cardCls} />
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-1">
          <div className={`sticky top-24 p-5 ${cardCls} border-2`}>
            <h3 className="font-bold text-lg text-sketch-ink dark:text-white mb-1">ابدأ التعلم الآن</h3>
            <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4">احجز جلستك مع {trainer.nameAr} مباشرة عبر المنصة بطريقة آمنة.</p>

            {trainer.priceRange && trainer.priceRange.min > 0 && (
              <div className="mb-4 text-center py-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
                <span className="text-xs text-sketch-pencil dark:text-gray-400">تبدأ الأسعار من</span>
                <div className="text-2xl font-black text-primary-600 dark:text-primary-400">{formatPrice(trainer.priceRange.min)}</div>
              </div>
            )}

            {trainer.nextAvailable && (
              <div className="mb-4 flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl px-3 py-2.5">
                <Clock className="w-4 h-4" />
                أقرب موعد: {formatDayHeader(trainer.nextAvailable.date)} · {formatTime(trainer.nextAvailable.startTime)}
              </div>
            )}

            <button
              onClick={scrollToBooking}
              className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white py-3 rounded-xl font-bold transition-all"
            >
              <Calendar className="w-4 h-4" /> احجز جلسة
            </button>

            <div className="mt-5 pt-5 border-t border-gray-100 dark:border-dark-700 space-y-2.5 text-sm text-sketch-pencil dark:text-gray-400">
              <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary-500" /> دفع آمن عبر المنصة</div>
              <div className="flex items-center gap-2">
                {trainer.teachingMethod === 'offline' ? <Users className="w-4 h-4 text-primary-500" /> : <Video className="w-4 h-4 text-primary-500" />}
                {methodLabel}
              </div>
              {(trainer.country || trainer.city) && (
                <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-primary-500" /> {[trainer.city, trainer.country].filter(Boolean).join('، ')}</div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <PublicFooter />
    </div>
  );
};

export default TrainerProfilePage;
