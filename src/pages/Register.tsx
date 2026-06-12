import React, { useState, useMemo, useEffect, useRef } from "react";
import { setPageSEO, cleanupSEO, getBaseUrl } from "../utils/seo";
import { getUtmSource } from "../utils/utm";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  MessageCircle,
  CheckCircle,
  Check,
  Sparkles,
  Clock,
  Star,
  Briefcase,
  Plane,
  Users,
  Percent,
  CreditCard,
  Trash2,
  Plus,
  Smartphone,
  Building,
  Wallet,
  Lock,
  Target,
  Rocket,
  HelpCircle,
  X,
  Globe,
  ShieldCheck,
  Sprout,
  Sun,
  Moon,
  Sunset,
  Sunrise,
  Flame,
  PartyPopper,
  Compass,
  Phone,
  Mail,
  ArrowLeft,
  Upload,
  Image,
  Copy,
  FileText,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import {
  useCurrency,
  detectCurrencyFromDialCode,
} from "../context/CurrencyContext";
import PublicNavbar from "../components/layout/PublicNavbar";
import PublicFooter from "../components/layout/PublicFooter";
import { useToast } from "../components/ui/ToastContainer";
import { useSiteSettings } from "../hooks/useSiteSettings";
import { getSavedCoupon, removeSavedCoupon, trackCouponEvent } from "../utils/couponStorage";
import {
  getCheckoutMode,
  buildCenterRegistrationFields,
} from "../utils/checkoutRouting";

interface CourseFromDB {
  id: string;
  courseType: string;
  nameAr: string;
  descriptionAr: string;
  individualPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  isActive: boolean;
  tags: string[];
  allowedPlans?: string[];
  valueBreakdown?: string[];
  center?: CenterSummary | null;
}

interface CenterSummary {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  logoUrl?: string | null;
  city?: string | null;
  country?: string | null;
  moneyModel: string;
  isVerified?: boolean;
  leadWhatsapp?: string | null;
  leadPhone?: string | null;
  leadEmail?: string | null;
}

interface Friend {
  name: string;
  phone: string;
}

const STORAGE_KEY = "register_form_draft";
const STORAGE_VERSION = "v2";

const loadSavedFormData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed._version !== STORAGE_VERSION) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + "_step");
        return null;
      }
      return {
        ...parsed,
        receiptImage: null as File | null,
      };
    }
  } catch {}
  return null;
};

const loadSavedStep = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY + "_step");
    if (saved) return parseInt(saved, 10) || 1;
  } catch {}
  return 1;
};

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const { formatPrice, setCurrency, rates } = useCurrency();
  const { showToast } = useToast();
  const { settings } = useSiteSettings();
  const regSettings = settings?.registrationSettings;

  const whatsappNumber = settings?.socialLinks?.whatsapp || "962776812429";

  const defaultFormData = {
    _version: STORAGE_VERSION,
    name: "",
    email: "",
    countryCode: "+962",
    phone: "",
    level: "",
    dream: "",
    studyTime: "",
    courseType: "",
    trainerPreference: "",
    wantsAssessment: false,
    assessmentChoice: "" as "" | "assessment_only" | "with_course",
    selectedPlan: "",
    packageDuration: "",
    friends: [] as Friend[],
    couponCode: "",
    couponApplied: false,
    couponDiscount: 0,
    couponDiscountType: "percentage" as string,
    paymentMethod: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    cardName: "",
    receiptImage: null as File | null,
  };

  const courseSlugParam = searchParams.get("course");
  const assessmentDirectMode = searchParams.get("path") === "assessment";

  const initialStep = () => {
    if (assessmentDirectMode) return 1;
    const paramStep = searchParams.get("step");
    if (paramStep) {
      const s = parseInt(paramStep, 10);
      if (s >= 1 && s <= 5) return s;
    }
    if (courseSlugParam) return 1;
    const saved = loadSavedStep();
    return Math.min(Math.max(saved, 1), 5);
  };

  const [currentStep, setCurrentStep] = useState(initialStep);
  const [formData, setFormData] = useState(() => {
    if (assessmentDirectMode) return {
      ...defaultFormData,
      wantsAssessment: true,
      assessmentChoice: "assessment_only" as "" | "assessment_only" | "with_course",
      trainerPreference: "now",
    };
    if (courseSlugParam) return defaultFormData;
    return loadSavedFormData() || defaultFormData;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showUnsureOptions, setShowUnsureOptions] = useState(
    () => formData?.wantsAssessment || false,
  );
  const [submittedPath, setSubmittedPath] = useState<"wait" | "now" | "assessment_only">("wait");
  const [dbCourses, setDbCourses] = useState<CourseFromDB[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [leadSaved, setLeadSaved] = useState(false);
  const [condensedMode, setCondensedMode] = useState(!!courseSlugParam && !assessmentDirectMode);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<
    Array<{
      code: string;
      nameAr: string;
      descriptionAr?: string;
      discountType: string;
      discountValue: number;
      validUntil?: string;
    }>
  >([]);
  const [showOffersDrawer, setShowOffersDrawer] = useState(false);

  const defaultCountryCodes = [
    { code: "+962", country: "الأردن", flag: "🇯🇴" },
    { code: "+966", country: "السعودية", flag: "🇸🇦" },
    { code: "+971", country: "الإمارات", flag: "🇦🇪" },
    { code: "+965", country: "الكويت", flag: "🇰🇼" },
    { code: "+973", country: "البحرين", flag: "🇧🇭" },
    { code: "+974", country: "قطر", flag: "🇶🇦" },
    { code: "+968", country: "عمان", flag: "🇴🇲" },
    { code: "+20", country: "مصر", flag: "🇪🇬" },
    { code: "+970", country: "فلسطين", flag: "🇵🇸" },
    { code: "+961", country: "لبنان", flag: "🇱🇧" },
    { code: "+963", country: "سوريا", flag: "🇸🇾" },
    { code: "+964", country: "العراق", flag: "🇮🇶" },
    { code: "+967", country: "اليمن", flag: "🇾🇪" },
    { code: "+249", country: "السودان", flag: "🇸🇩" },
    { code: "+212", country: "المغرب", flag: "🇲🇦" },
    { code: "+213", country: "الجزائر", flag: "🇩🇿" },
    { code: "+216", country: "تونس", flag: "🇹🇳" },
    { code: "+218", country: "ليبيا", flag: "🇱🇾" },
    { code: "+1", country: "أمريكا/كندا", flag: "🇺🇸" },
    { code: "+44", country: "بريطانيا", flag: "🇬🇧" },
    { code: "+49", country: "ألمانيا", flag: "🇩🇪" },
    { code: "+33", country: "فرنسا", flag: "🇫🇷" },
    { code: "+90", country: "تركيا", flag: "🇹🇷" },
  ];
  const countryCodes = regSettings?.countryCodes || defaultCountryCodes;

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhone = (phone: string) =>
    /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/.test(
      phone.replace(/\s/g, ""),
    );
  const sanitizeInput = (input: string) =>
    input
      .trim()
      .replace(/<[^>]*>/g, "")
      .replace(/[<>\"\'`;]/g, "")
      .substring(0, 500);

  const validateContactFields = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name || formData.name.trim().length < 3) {
      newErrors.name = "الاسم يجب أن يكون 3 أحرف على الأقل";
    }
    if (!formData.email || !isValidEmail(formData.email)) {
      newErrors.email = "البريد الإلكتروني غير صالح";
    }
    if (!formData.phone || !isValidPhone(formData.phone)) {
      newErrors.phone = "رقم الهاتف غير صالح";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    try {
      const { receiptImage, ...dataToSave } = formData;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch {}
  }, [formData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + "_step", String(currentStep));
    } catch {}
  }, [currentStep]);

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: "سجل الآن في دورات الإنجليزية | عربي مع إنجليزي",
      description:
        "سجّل الآن في كورسات تعلم اللغة الإنجليزية مع أفضل المدربين العرب",
      canonical: `${baseUrl}/register`,
      keywords: ["تسجيل", "كورسات إنجليزي", "تعلم الإنجليزية", "مدربين عرب"],
    });
    return () => cleanupSEO();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, paymentRes, couponRes, availableRes] =
          await Promise.all([
            fetch("/api/courses/with-discounts"),
            fetch("/api/payment-settings"),
            fetch("/api/coupons/auto-apply"),
            fetch("/api/coupons/available"),
          ]);

        if (coursesRes.ok) {
          const data = await coursesRes.json();
          setDbCourses(data.filter((c: CourseFromDB) => c.isActive));
        }

        if (paymentRes.ok) {
          const methods = await paymentRes.json();
          const iconMap: Record<string, any> = {
            Smartphone: Smartphone,
            Wallet: Wallet,
            CreditCard: CreditCard,
            Building2: Building,
            Globe: Globe,
          };
          const transformedMethods = methods
            .filter((m: any) => m.isActive)
            .map((m: any) => ({
              id: m.methodId,
              label: m.nameAr,
              desc: m.description || "",
              icon: iconMap[m.icon] || CreditCard,
              recommended: m.methodId === "cliq",
              cliqAlias: m.cliqAlias || "",
              walletNumber: m.walletNumber || "",
              accountName: m.accountName || "",
              accountNumber: m.accountNumber || "",
              bankName: m.bankName || "",
              iban: m.iban || "",
              instructions: m.instructions || "",
              processingTime: m.processingTime || "",
              fees: m.fees || "",
            }));
          setPaymentMethods(transformedMethods);
        }

        let couponApplied = false;
        const savedCoupon = getSavedCoupon();
        if (savedCoupon) {
          const validateRes = await fetch(
            `/api/coupons/validate/${encodeURIComponent(savedCoupon.code)}`,
          );
          const validateData = await validateRes.json();
          if (validateData.valid && validateData.coupon) {
            setAutoCoupon({
              code: validateData.coupon.code,
              discount: validateData.coupon.discountValue,
              nameAr:
                validateData.coupon.nameAr || savedCoupon.nameAr || "خصم خاص",
            });
            trackCouponEvent(validateData.coupon.code, 'code_applied');
            setFormData((prev) => ({
              ...prev,
              couponCode: validateData.coupon.code,
              couponApplied: true,
              couponDiscount: validateData.coupon.discountValue,
              couponDiscountType:
                validateData.coupon.discountType || "percentage",
            }));
            couponApplied = true;
          } else {
            removeSavedCoupon();
          }
        }
        if (!couponApplied && couponRes.ok) {
          const couponData = await couponRes.json();
          if (couponData && couponData.coupon && couponData.coupon.code) {
            setAutoCoupon({
              code: couponData.coupon.code,
              discount: couponData.coupon.discountValue,
              nameAr: couponData.coupon.nameAr || "خصم خاص",
            });
            trackCouponEvent(couponData.coupon.code, 'code_applied');
            setFormData((prev) => ({
              ...prev,
              couponCode: couponData.coupon.code,
              couponApplied: true,
              couponDiscount: couponData.coupon.discountValue,
              couponDiscountType:
                couponData.coupon.discountType || "percentage",
            }));
          }
        }

        if (availableRes.ok) {
          const availableData = await availableRes.json();
          if (Array.isArray(availableData)) {
            setAvailableCoupons(availableData);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const pendingCourseSlugRef = useRef<string | null>(null);

  useEffect(() => {
    const prefillName = searchParams.get("name");
    const prefillEmail = searchParams.get("email");
    const prefillPhone = searchParams.get("phone");
    const prefillCountryCode = searchParams.get("countryCode");
    const prefillCourse = searchParams.get("course");
    const prefillLevel = searchParams.get("level");
    const prefillDream = searchParams.get("dream");

    const hasAnyPrefill =
      prefillName ||
      prefillEmail ||
      prefillPhone ||
      prefillCourse ||
      prefillLevel ||
      prefillDream;
    if (!hasAnyPrefill) return;

    if (prefillCourse && !assessmentDirectMode) {
      pendingCourseSlugRef.current = prefillCourse;
    }

    setFormData((prev) => {
      const updated = { ...prev };
      if (prefillName) updated.name = prefillName;
      if (prefillEmail) updated.email = prefillEmail;
      if (prefillPhone) updated.phone = prefillPhone;
      if (prefillCountryCode) updated.countryCode = prefillCountryCode;
      if (prefillLevel) updated.level = prefillLevel;
      if (prefillDream) updated.dream = prefillDream;
      return updated;
    });

    if (prefillName || prefillEmail || prefillPhone) {
      setLeadSaved(true);
    }

    if (!searchParams.get("step") && !assessmentDirectMode) {
      const hasContact =
        prefillName &&
        prefillName.trim().length >= 3 &&
        prefillEmail &&
        isValidEmail(prefillEmail) &&
        prefillPhone &&
        isValidPhone(prefillPhone);
      const hasStep2 = prefillLevel && prefillDream;

      if (hasContact && hasStep2 && !prefillCourse) {
        setCurrentStep(3);
      } else if (hasContact) {
        setCurrentStep(2);
      }
    }
  }, [searchParams]);

  const getTotalSteps = () => {
    if (assessmentDirectMode) return 2;
    if (condensedMode) {
      return formData.trainerPreference === "wait" ? 2 : 4;
    }
    return formData.trainerPreference === "wait" ? 3 : 5;
  };
  const totalSteps = getTotalSteps();

  const levelIconMap: Record<string, any> = {
    beginner: Sprout,
    elementary: BookOpen,
    intermediate: MessageCircle,
    advanced: Rocket,
  };
  const dreamIconMap: Record<string, any> = {
    career: Briefcase,
    study_abroad: GraduationCap,
    personal: Star,
    travel: Plane,
  };
  const studyTimeIconMap: Record<string, any> = {
    morning: Sunrise,
    afternoon: Sun,
    evening: Sunset,
    night: Moon,
  };

  const defaultLevels = [
    {
      id: "beginner",
      label: "مبتدئ",
      desc: "لا مشكلة! سنبدأ معك من الصفر",
      students: "+2,500 طالب",
    },
    {
      id: "elementary",
      label: "أساسي",
      desc: "رائع! لديك أساس نبني عليه",
      students: "+1,800 طالب",
    },
    {
      id: "intermediate",
      label: "متوسط",
      desc: "ممتاز! سنطلق إمكانياتك",
      students: "+1,200 طالب",
    },
    {
      id: "advanced",
      label: "متقدم",
      desc: "مذهل! سنصل للاحترافية",
      students: "+600 طالب",
    },
  ];
  const defaultDreams = [
    {
      id: "career",
      label: "التطور الوظيفي",
      desc: "راتب أعلى + ترقية",
      stat: "73% حصلوا على ترقية",
    },
    {
      id: "study_abroad",
      label: "الدراسة بالخارج",
      desc: "منح + قبول جامعي",
      stat: "156 قبول جامعي",
    },
    {
      id: "personal",
      label: "التطوير الشخصي",
      desc: "ثقة + مهارات جديدة",
      stat: "94% راضون تماماً",
    },
    {
      id: "travel",
      label: "السفر والهجرة",
      desc: "تأشيرات + فرص عمل",
      stat: "89 تأشيرة ناجحة",
    },
  ];
  const defaultStudyTimes = [
    {
      id: "morning",
      label: "صباحاً",
      timeRange: "8-12",
      slots: "12 موعد متاح",
    },
    {
      id: "afternoon",
      label: "ظهراً",
      timeRange: "12-4",
      slots: "8 مواعيد متاحة",
    },
    { id: "evening", label: "مساءً", timeRange: "4-8", slots: "5 مواعيد فقط!" },
    { id: "night", label: "ليلاً", timeRange: "8-12", slots: "3 مواعيد فقط!" },
  ];

  const levels = (regSettings?.levels || defaultLevels).map((l) => ({
    ...l,
    icon: levelIconMap[l.id] || Sprout,
    color: "text-primary-500",
    bgColor: "bg-primary-100 dark:bg-primary-900/30",
  }));

  const dreams = (regSettings?.dreams || defaultDreams).map((d) => ({
    ...d,
    icon: dreamIconMap[d.id] || Star,
    color: "text-primary-500",
  }));

  const studyTimes = (regSettings?.studyTimes || defaultStudyTimes).map(
    (st) => ({
      ...st,
      time: st.timeRange,
      icon: studyTimeIconMap[st.id] || Clock,
      color: "text-primary-500",
      bgColor: "bg-primary-100 dark:bg-primary-900/30",
    }),
  );

  const courseIconMap: Record<string, any> = {
    conversation: MessageCircle,
    foundation: BookOpen,
    ielts: Target,
    kids: Star,
    embassy: Building,
  };

  const defaultCourseDetails: Record<string, string[]> = {
    conversation: [
      "كسر حاجز الخوف والخجل عند التحدث",
      "تمارين تطبيقية ولعب أدوار ونقاشات واقعية",
      "تصحيح فوري للأخطاء مع شرح واضح",
      "3 مستويات تدريجية - كل مستوى 4 أسابيع",
    ],
    foundation: [
      "بناء أساس قوي للمبتدئين تماماً",
      "تكوين الجمل والنطق الصحيح",
      "الاستماع والفهم السريع للمحادثات",
      "تدريبات تطبيقية وتمارين تفاعلية",
    ],
    ielts: [
      "تدريب على Part 1, Part 2, Part 3",
      "محاكاة واقعية للاختبار Mock Interviews",
      "تصحيح فوري وتحسين النطق",
      "تعلم تعابير وتراكيب متقدمة لرفع العلامة",
    ],
    kids: [
      "تطوير لهجة أمريكية بالتقليد",
      "زيادة الطلاقة والشجاعة للتحدث",
      "تحسين المخزون اللغوي",
      "اهتمام شخصي لتطوير اللغة",
    ],
    embassy: [
      "التعريف عن النفس والأسئلة الشائعة",
      "شرح المستندات باختصار",
      "نبرة الصوت ولغة الجسد والثقة",
      "إجابات نموذجية مميزة وشخصية",
    ],
  };

  const courseTypes = useMemo(() => {
    if (dbCourses.length > 0) {
      return dbCourses.map((c: any, index: number) => ({
        id: c.id,
        courseType: c.courseType,
        label: c.nameAr,
        icon: courseIconMap[c.courseType] || MessageCircle,
        popular: index === 0,
        desc: c.descriptionAr,
        basePrice: c.individualPrice,
        originalBasePrice: c.originalIndividualPrice || c.individualPrice,
        adminPrice: c.adminPrice || null,
        sessions: c.sessionsPerPackage,
        duration: c.sessionDurationMinutes,
        details:
          c.tags?.length > 0
            ? c.tags
            : defaultCourseDetails[c.courseType] || [],
        allowedPlans: c.allowedPlans || ["individual", "duo", "group"],
        hasDiscount: c.hasDiscount || false,
        showOnWebsite: c.showOnWebsite !== false,
        discountPercent: c.discountPercent || 0,
        adjustmentType: c.adjustmentType || "discount",
        adjustmentPercent: c.adjustmentPercent || c.discountPercent || 0,
        discountName: c.discountName || "",
        originalDuoPrice: c.originalDuoPrice || c.duoPrice,
        originalGroupPrice: c.originalGroupPrice || c.groupPrice,
        duoPrice: c.duoPrice,
        groupPrice: c.groupPrice,
        pricingType: c.pricingType || "duration-based",
        sessionsPerMonth: c.sessionsPerMonth || null,
        slug: c.slug || "",
        center: c.center || null,
      }));
    }
    return [
      {
        id: "conversation",
        courseType: "conversation",
        label: "المحادثة",
        icon: MessageCircle,
        popular: true,
        desc: "كسر حاجز الخوف والخجل",
        basePrice: 380,
        sessions: 12,
        duration: 40,
        details: defaultCourseDetails.conversation,
        allowedPlans: ["individual", "duo", "group"],
        pricingType: "duration-based",
        sessionsPerMonth: 12,
      },
      {
        id: "foundation",
        courseType: "foundation",
        label: "التأسيس",
        icon: BookOpen,
        popular: false,
        desc: "ابدأ من الصفر بثقة",
        basePrice: 458,
        sessions: 15,
        duration: 40,
        details: defaultCourseDetails.foundation,
        allowedPlans: ["individual", "duo", "group"],
        pricingType: "duration-based",
        sessionsPerMonth: 15,
      },
      {
        id: "ielts",
        courseType: "ielts",
        label: "IELTS",
        icon: Target,
        popular: false,
        desc: "اجتياز قسم المحادثة بثقة",
        basePrice: 458,
        sessions: 15,
        duration: 40,
        details: defaultCourseDetails.ielts,
        allowedPlans: ["individual", "duo", "group"],
        pricingType: "duration-based",
        sessionsPerMonth: 15,
      },
      {
        id: "kids",
        courseType: "kids",
        label: "الأطفال",
        icon: Star,
        popular: false,
        desc: "لهجة أمريكية وطلاقة",
        basePrice: 380,
        sessions: 12,
        duration: 40,
        details: defaultCourseDetails.kids,
        allowedPlans: ["individual", "duo", "group"],
        pricingType: "duration-based",
        sessionsPerMonth: 12,
      },
      {
        id: "embassy",
        courseType: "embassy",
        label: "مقابلة السفارة",
        icon: Building,
        popular: false,
        desc: "تدريب عملي للمقابلة",
        basePrice: 56,
        sessions: 1,
        duration: 50,
        details: defaultCourseDetails.embassy,
        allowedPlans: ["individual"],
        pricingType: "one-time",
        sessionsPerMonth: null,
      },
    ];
  }, [dbCourses]);

  const prefilledCourse = useMemo(() => {
    if (!condensedMode || courseTypes.length === 0) return null;
    return (
      courseTypes.find(
        (c: any) =>
          c.courseType === courseSlugParam ||
          c.id === courseSlugParam ||
          c.slug === courseSlugParam ||
          c.id === formData.courseType,
      ) || null
    );
  }, [condensedMode, courseTypes, courseSlugParam, formData.courseType]);

  useEffect(() => {
    if (courseTypes.length === 0) return;
    const slug = pendingCourseSlugRef.current || courseSlugParam;
    if (!slug) return;
    const currentCourseExists =
      formData.courseType &&
      courseTypes.some((c: any) => c.id === formData.courseType);
    if (currentCourseExists && !pendingCourseSlugRef.current) return;
    const match = courseTypes.find(
      (c: any) => c.courseType === slug || c.id === slug || c.slug === slug,
    );
    if (match) {
      pendingCourseSlugRef.current = null;
      setFormData((prev) =>
        prev.courseType !== match.id ? { ...prev, courseType: match.id } : prev,
      );
    } else if (condensedMode) {
      setCondensedMode(false);
    }
  }, [courseTypes]);

  const selectedCourseData = useMemo(() => {
    return courseTypes.find((c: any) => c.id === formData.courseType) || null;
  }, [courseTypes, formData.courseType]);

  const isOneTimeCourse = selectedCourseData?.pricingType === "one-time";

  const selectedCenter = (selectedCourseData as any)?.center || null;
  const isMarketingOnlyCenter = getCheckoutMode(selectedCenter) === "lead";
  const centerLeadWhatsapp = selectedCenter?.leadWhatsapp || selectedCenter?.whatsapp || null;
  const centerLeadPhone = selectedCenter?.leadPhone || selectedCenter?.phone || null;
  const centerLeadEmail = selectedCenter?.leadEmail || selectedCenter?.email || null;

  React.useEffect(() => {
    if (isOneTimeCourse && formData.packageDuration !== "1") {
      setFormData((prev) => ({ ...prev, packageDuration: "1" }));
    }
  }, [isOneTimeCourse, formData.courseType]);

  useEffect(() => {
    if (!formData.countryCode || rates.length === 0) return;
    const detected = detectCurrencyFromDialCode(
      formData.countryCode,
      rates.map((r) => r.currencyCode),
    );
    if (detected) setCurrency(detected);
  }, [formData.countryCode, rates]);

  const [showCourseDetails, setShowCourseDetails] = useState<string | null>(
    null,
  );
  const [autoCoupon, setAutoCoupon] = useState<{
    code: string;
    discount: number;
    nameAr: string;
  } | null>(null);

  const assessmentFeeAmount = regSettings?.assessmentFee ?? 25;
  const assessmentDurationMinutes = regSettings?.assessmentDuration ?? 45;

  const durationLabels: Record<number, string> = {
    1: "شهر",
    2: "شهرين",
    3: "3 أشهر",
    6: "6 أشهر",
    12: "سنة كاملة",
  };
  const durationTags: Record<number, string> = {
    1: "للتجربة",
    2: "الأكثر شيوعاً",
    3: "توفير جيد",
    6: "توفير كبير",
    12: "أفضل قيمة!",
  };

  const durations = useMemo(() => {
    const discounts = regSettings?.durationDiscounts || [
      { months: 1, discount: 0 },
      { months: 2, discount: 5 },
      { months: 3, discount: 10 },
      { months: 12, discount: 25 },
    ];
    return discounts
      .sort((a, b) => a.months - b.months)
      .map((dd, idx, arr) => ({
        id: String(dd.months),
        label: durationLabels[dd.months] || `${dd.months} أشهر`,
        months: dd.months,
        discount: dd.discount,
        tag:
          durationTags[dd.months] ||
          (dd.discount > 0 ? `خصم ${dd.discount}%` : ""),
        hasFire: idx === arr.length - 1 && dd.discount >= 20,
      }));
  }, [regSettings?.durationDiscounts]);

  const getOrderPricing = () => {
    const course = courseTypes.find((c) => c.id === formData.courseType);
    const dur = durations.find((d) => d.id === formData.packageDuration);

    const assessOnlyMode = formData.wantsAssessment && formData.assessmentChoice === "assessment_only" && formData.trainerPreference === "now";
    const courseBasePrice = assessOnlyMode ? 0 : (course?.basePrice || 120);
    const courseOriginalPrice =
      (course as any)?.originalBasePrice || courseBasePrice;
    const months = dur?.months || 1;
    const isIndividual =
      formData.selectedPlan === "individual" || formData.selectedPlan === "";
    const participantCount = isIndividual ? 1 : 1 + formData.friends.length;
    const friendsDiscountPercent = isIndividual
      ? 0
      : Math.min(formData.friends.length, 5) * 5;
    const durationDiscountPercent = dur?.discount || 0;
    const couponDiscountValue = formData.couponApplied
      ? formData.couponDiscount
      : 0;
    const couponDiscountType = formData.couponDiscountType || "percentage";

    const pricePerPersonPerMonth = courseBasePrice;
    const subtotalPerPerson = pricePerPersonPerMonth * months;
    const subtotalAll = subtotalPerPerson * participantCount;

    const originalSubtotalAll = courseOriginalPrice * months * participantCount;
    const platformDiscountAmount = originalSubtotalAll - subtotalAll;

    const friendsDiscountAmount = Math.round(
      (subtotalAll * friendsDiscountPercent) / 100,
    );
    const afterFriendsDiscount = subtotalAll - friendsDiscountAmount;

    const durationDiscountAmount = Math.round(
      (afterFriendsDiscount * durationDiscountPercent) / 100,
    );
    const afterDurationDiscount = afterFriendsDiscount - durationDiscountAmount;

    const hasCoursePurchase =
      formData.trainerPreference === "now" && formData.courseType;
    const assessmentFee = formData.wantsAssessment
      ? hasCoursePurchase
        ? 0
        : assessmentFeeAmount
      : 0;

    const couponAppliedBase = assessOnlyMode ? assessmentFee : afterDurationDiscount;
    const couponDiscountAmount =
      couponDiscountType === "fixed"
        ? Math.min(couponDiscountValue, couponAppliedBase)
        : Math.round((couponAppliedBase * couponDiscountValue) / 100);
    const couponDiscountPercent =
      couponDiscountType === "percentage" ? couponDiscountValue : 0;
    const afterCouponDiscount = afterDurationDiscount - (assessOnlyMode ? 0 : couponDiscountAmount);

    const finalAssessmentFee = assessOnlyMode ? Math.max(0, assessmentFee - couponDiscountAmount) : assessmentFee;
    const finalTotal = Math.round(afterCouponDiscount + finalAssessmentFee);

    const totalSavings =
      platformDiscountAmount +
      friendsDiscountAmount +
      durationDiscountAmount +
      couponDiscountAmount;

    const planLabel = isIndividual
      ? "فردي"
      : `مع ${formData.friends.length} ${formData.friends.length === 1 ? "صديق" : "أصدقاء"}`;

    return {
      courseLabel: course?.label || "",
      courseBasePrice,
      courseOriginalPrice,
      pricePerPersonPerMonth,
      months,
      participantCount,
      isIndividual,
      planLabel,
      friendsDiscountPercent,
      friendsDiscountAmount,
      platformDiscountAmount,
      durationDiscountPercent,
      durationDiscountAmount,
      couponDiscountPercent,
      couponDiscountAmount,
      couponDiscountType,
      couponDiscountValue,
      subtotalPerPerson,
      subtotalAll,
      originalSubtotalAll,
      afterFriendsDiscount,
      afterDurationDiscount,
      afterCouponDiscount,
      assessmentFee: finalAssessmentFee,
      originalAssessmentFee: assessmentFee,
      finalTotal,
      totalSavings,
    };
  };

  const calculatePrice = () => getOrderPricing().finalTotal;

  const [couponError, setCouponError] = useState("");
  const [_couponLoading, setCouponLoading] = useState(false);

  const applyCoupon = async () => {
    const code = formData.couponCode.toUpperCase().trim();
    if (!code) return;

    setCouponLoading(true);
    setCouponError("");

    try {
      const res = await fetch(
        `/api/coupons/validate/${encodeURIComponent(code)}`,
      );
      const data = await res.json();

      if (data.valid && data.coupon) {
        trackCouponEvent(data.coupon.code, 'code_applied');
        setFormData((prev) => ({
          ...prev,
          couponApplied: true,
          couponDiscount: data.coupon.discountValue,
          couponDiscountType: data.coupon.discountType || "percentage",
          couponCode: data.coupon.code,
        }));
      } else {
        const arabicMsg = data.message === 'Coupon expired'
          ? 'عذراً، انتهت صلاحية هذا الكود'
          : data.message === 'Coupon not found'
            ? 'عذراً، كود الخصم غير صالح'
            : data.message === 'Coupon usage limit reached'
              ? 'عذراً، تم استنفاد عدد مرات استخدام هذا الكود'
              : data.message === 'Coupon not yet valid'
                ? 'عذراً، لم يبدأ هذا العرض بعد'
                : 'كود الخصم غير صالح';
        setCouponError(arabicMsg);
      }
    } catch (error) {
      console.error("Error validating coupon:", error);
      setCouponError("حدث خطأ في التحقق من الكود");
    } finally {
      setCouponLoading(false);
    }
  };

  const canProceedStep1 =
    formData.name &&
    formData.name.trim().length >= 3 &&
    formData.email &&
    isValidEmail(formData.email) &&
    formData.phone &&
    isValidPhone(formData.phone);
  const canProceedStep2 =
    (formData.level || formData.wantsAssessment) && formData.dream;
  const isAssessmentOnly =
    formData.wantsAssessment && formData.assessmentChoice === "assessment_only" && formData.trainerPreference === "now";
  const canProceedStep3 =
    formData.studyTime && (formData.courseType || isAssessmentOnly) && formData.trainerPreference;
  const canProceedCondensedStep2 =
    (formData.level || formData.wantsAssessment) &&
    formData.dream &&
    formData.studyTime &&
    formData.trainerPreference &&
    (formData.courseType || isAssessmentOnly);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!formData.level && !formData.wantsAssessment)
      errs.level = "اختر مستواك أو حدد حصة تحديد مستوى";
    if (!formData.dream) errs.dream = "اختر هدفك من تعلم الإنجليزية";
    setStepErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (!formData.studyTime) errs.studyTime = "اختر وقت الدراسة المفضل";
    const assessOnly = formData.wantsAssessment && formData.assessmentChoice === "assessment_only" && formData.trainerPreference === "now";
    if (!formData.courseType && !assessOnly) errs.courseType = "اختر الدورة المناسبة";
    if (formData.wantsAssessment && formData.trainerPreference === "now" && !formData.assessmentChoice)
      errs.assessmentChoice = "اختر حصة تحديد مستوى فقط أو إضافة دورة";
    if (!formData.trainerPreference)
      errs.trainerPreference = "اختر طريقة التسجيل";
    setStepErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateCondensedStep2 = () => {
    const errs: Record<string, string> = {};
    if (!formData.level && !formData.wantsAssessment)
      errs.level = "اختر مستواك أو حدد حصة تحديد مستوى";
    if (!formData.dream) errs.dream = "اختر هدفك من تعلم الإنجليزية";
    if (!formData.studyTime) errs.studyTime = "اختر وقت الدراسة المفضل";
    const assessOnly = formData.wantsAssessment && formData.assessmentChoice === "assessment_only" && formData.trainerPreference === "now";
    if (!formData.courseType && !assessOnly) errs.courseType = "اختر الدورة المناسبة";
    if (formData.wantsAssessment && formData.trainerPreference === "now" && !formData.assessmentChoice)
      errs.assessmentChoice = "اختر حصة تحديد مستوى فقط أو إضافة دورة";
    if (!formData.trainerPreference)
      errs.trainerPreference = "اختر طريقة التسجيل";
    setStepErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateFriends = () => {
    if (formData.selectedPlan !== "friends") return true;
    const errs: Record<string, string> = {};
    formData.friends.forEach((f, i) => {
      if (!f.name || f.name.trim().length < 2)
        errs[`friend_name_${i}`] = "اسم الصديق مطلوب";
      if (!f.phone || !isValidPhone(f.phone))
        errs[`friend_phone_${i}`] = "رقم هاتف صالح مطلوب";
    });
    if (formData.friends.length === 0) errs.friends = "أضف صديق واحد على الأقل";
    setStepErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateField = (field: string, value: string) => {
    let error = "";
    switch (field) {
      case "name":
        if (!value || value.trim().length === 0) error = "الاسم مطلوب";
        else if (value.trim().length < 3)
          error = "الاسم يجب أن يكون 3 أحرف على الأقل";
        break;
      case "email":
        if (!value || value.trim().length === 0) error = "البريد الإلكتروني مطلوب";
        else if (!isValidEmail(value)) error = "البريد الإلكتروني غير صالح";
        break;
      case "phone":
        if (!value || value.trim().length === 0) error = "رقم الهاتف مطلوب";
        else if (!isValidPhone(value)) error = "رقم الهاتف غير صالح";
        break;
    }
    setErrors((prev) => {
      if (error) return { ...prev, [field]: error };
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const saveLeadQuietly = async () => {
    if (leadSaved) return;
    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: sanitizeInput(formData.name),
          email: formData.email.toLowerCase().trim(),
          phone:
            `${formData.countryCode}${formData.phone.replace(/[^\d]/g, "")}`.trim(),
          registrationPath: "wait",
          level: null,
          courseType: null,
          studyTimes: [],
          goals: null,
          packageType: "individual",
          durationMonths: 1,
          friends: [],
          paymentMethod: "cliq",
          basePrice: 0,
          durationDiscount: 0,
          couponDiscount: 0,
          finalPrice: 0,
          couponCode: null,
          wantsAssessment: false,
          utmSource: getUtmSource() || "register-page",
        }),
      });
      if (response.ok) {
        setLeadSaved(true);
      }
    } catch {}
  };

  const marketingLeadSavedRef = useRef(false);

  const saveMarketingLead = async () => {
    if (marketingLeadSavedRef.current) return;
    marketingLeadSavedRef.current = true;
    try {
      const pricing = getOrderPricing();
      await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: sanitizeInput(formData.name),
          email: formData.email.toLowerCase().trim(),
          phone:
            `${formData.countryCode}${formData.phone.replace(/[^\d]/g, "")}`.trim(),
          registrationPath: "now",
          level: formData.level || null,
          courseType: formData.courseType || null,
          studyTimes: formData.studyTime ? [formData.studyTime] : [],
          goals: formData.dream,
          packageType: formData.selectedPlan || "individual",
          durationMonths: parseInt(formData.packageDuration) || 1,
          friends: formData.friends,
          paymentMethod: "cliq",
          basePrice: pricing.courseBasePrice,
          durationDiscount: pricing.durationDiscountAmount,
          couponDiscount: pricing.couponDiscountAmount,
          finalPrice: pricing.finalTotal,
          couponCode: formData.couponApplied ? formData.couponCode : null,
          wantsAssessment: formData.wantsAssessment,
          ...buildCenterRegistrationFields(selectedCenter),
          utmSource: getUtmSource() || "marketing-center-lead",
        }),
      });
    } catch {
      marketingLeadSavedRef.current = false;
    }
  };

  const recordCenterLead = (channel: "whatsapp" | "phone" | "email") => {
    const centerId = selectedCenter?.id;
    if (!centerId) return;
    try {
      const payload = JSON.stringify({
        contactChannel: channel,
        courseId: formData.courseType || null,
        courseName: selectedCourseData?.label || null,
        contactName: sanitizeInput(formData.name) || null,
        contactEmail: formData.email ? formData.email.toLowerCase().trim() : null,
        contactPhone: formData.phone
          ? `${formData.countryCode}${formData.phone.replace(/[^\d]/g, "")}`.trim()
          : null,
        utmSource: getUtmSource() || "marketing-center-lead",
      });
      const url = `/api/centers/${centerId}/leads`;
      // Use sendBeacon so the request survives the navigation triggered by the CTA link.
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }));
      } else {
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {}
  };

  const isPaymentStep =
    (currentStep === 5 && !condensedMode && !assessmentDirectMode) ||
    (currentStep === 4 && condensedMode) ||
    (currentStep === 2 && assessmentDirectMode);

  useEffect(() => {
    if (isPaymentStep && isMarketingOnlyCenter && formData.name && formData.email && formData.phone) {
      saveMarketingLead();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaymentStep, isMarketingOnlyCenter]);

  const nextStep = () => {
    setStepErrors({});
    if (currentStep === 1) {
      if (!canProceedStep1) {
        validateField("name", formData.name);
        validateField("email", formData.email);
        validateField("phone", formData.phone);
        return;
      }
      saveLeadQuietly();
      if (assessmentDirectMode) {
        setCurrentStep(2);
        return;
      }
    }

    if (!condensedMode && currentStep === 2) {
      if (!validateStep2()) return;
    }

    if (!condensedMode && currentStep === 3) {
      if (!validateStep3()) return;
      if (formData.trainerPreference === "wait") {
        handleWaitSubmit();
        return;
      }
      if (isAssessmentOnly) {
        setCurrentStep(5);
        return;
      }
    }

    if (condensedMode && currentStep === 2) {
      if (!validateCondensedStep2()) return;
      if (formData.trainerPreference === "wait") {
        handleWaitSubmit();
        return;
      }
      if (isAssessmentOnly) {
        setCurrentStep(4);
        return;
      }
    }

    if (
      (!condensedMode && currentStep === 4) ||
      (condensedMode && currentStep === 3)
    ) {
      if (!validateFriends()) return;
    }

    if (currentStep < totalSteps) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    setStepErrors({});
    if (currentStep > 1) {
      const paymentStep = condensedMode ? 4 : 5;
      if (currentStep === paymentStep && isAssessmentOnly) {
        setCurrentStep(condensedMode ? 2 : 3);
        return;
      }
      setCurrentStep(currentStep - 1);
    }
  };

  const handleWaitSubmit = async () => {
    if (!validateContactFields()) return;

    setIsLoading(true);
    try {
      const registrationData = {
        fullName: sanitizeInput(formData.name),
        email: formData.email.toLowerCase().trim(),
        phone:
          `${formData.countryCode}${formData.phone.replace(/[^\d]/g, "")}`.trim(),
        registrationPath: "wait",
        level: formData.level || null,
        courseType: formData.courseType || null,
        studyTimes: formData.studyTime ? [formData.studyTime] : [],
        goals: formData.dream || null,
        packageType: "individual",
        durationMonths: 1,
        friends: [],
        paymentMethod: "cliq",
        basePrice: 0,
        durationDiscount: 0,
        couponDiscount: 0,
        finalPrice: 0,
        couponCode: formData.couponApplied ? formData.couponCode : null,
        wantsAssessment: formData.wantsAssessment,
        ...buildCenterRegistrationFields(selectedCenter),
      };

      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...registrationData,
          utmSource: getUtmSource(),
        }),
      });

      if (!response.ok) throw new Error("فشل في إرسال التسجيل");

      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + "_step");
      } catch {}
      setSubmittedPath("wait");
      setIsSubmitted(true);
    } catch (error) {
      console.error("Registration error:", error);
      showToast({
        type: "error",
        title: "خطأ في التسجيل",
        message: "حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFullSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateContactFields()) return;

    setIsLoading(true);
    try {
      const pricing = getOrderPricing();
      const assessOnlyMode = formData.wantsAssessment && formData.assessmentChoice === "assessment_only" && formData.trainerPreference === "now";
      const registrationData = {
        fullName: sanitizeInput(formData.name),
        email: formData.email.toLowerCase().trim(),
        phone:
          `${formData.countryCode}${formData.phone.replace(/[^\d]/g, "")}`.trim(),
        registrationPath: assessOnlyMode ? "assessment_only" : "now",
        level: formData.level || null,
        courseType: formData.courseType || null,
        studyTimes: formData.studyTime ? [formData.studyTime] : [],
        goals: formData.dream,
        packageType: assessOnlyMode ? "individual" : (formData.selectedPlan || "individual"),
        durationMonths: assessOnlyMode ? 0 : (parseInt(formData.packageDuration) || 1),
        friends: assessOnlyMode ? [] : formData.friends,
        paymentMethod: formData.paymentMethod,
        basePrice: pricing.courseBasePrice,
        durationDiscount: pricing.durationDiscountAmount,
        couponDiscount: pricing.couponDiscountAmount,
        finalPrice: pricing.finalTotal,
        couponCode: formData.couponApplied ? formData.couponCode : null,
        wantsAssessment: formData.wantsAssessment,
        ...buildCenterRegistrationFields(selectedCenter),
      };

      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...registrationData,
          utmSource: getUtmSource(),
        }),
      });

      if (!response.ok) throw new Error("فشل في إرسال التسجيل");

      const registration = await response.json();

      if (formData.paymentMethod) {

        const paymentData = {
          registrationId: registration.id,
          amount: pricing.finalTotal,
          paymentMethod: formData.paymentMethod,
          paymentProvider: ({ cliq: "manual", wallet: "orange_money", card: "stripe", bank: "manual", paypal: "paypal" } as Record<string, string>)[formData.paymentMethod] || "manual",
          status: "pending",
          description: assessOnlyMode ? `جلسة تقييم مستوى` : `دفعة تسجيل - ${formData.courseType}`,
        };

        const paymentRes = await fetch("/api/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(paymentData),
        });

        if (paymentRes.ok && formData.receiptImage) {
          const paymentResult = await paymentRes.json();
          const uploadData = new FormData();
          uploadData.append("file", formData.receiptImage);
          uploadData.append("paymentId", paymentResult.id);

          await fetch("/api/upload/payment-proof", {
            method: "POST",
            body: uploadData,
          });
        }
      }

      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + "_step");
      } catch {}
      setSubmittedPath(assessOnlyMode ? "assessment_only" : "now");
      setIsSubmitted(true);
    } catch (error) {
      console.error("Registration error:", error);
      showToast({
        type: "error",
        title: "خطأ في التسجيل",
        message: "حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReceiptSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      showToast({
        type: "error",
        title: "حجم الملف كبير جداً",
        message: "الحد الأقصى 5 ميجابايت",
      });
      return;
    }
    setFormData((prev) => ({ ...prev, receiptImage: file }));
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setReceiptPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setReceiptPreview(null);
    }
  };

  const removeReceipt = () => {
    setFormData((prev) => ({ ...prev, receiptImage: null }));
    setReceiptPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
      })
      .catch(() => {});
  };

  const selectedMethodData = paymentMethods.find(
    (m) => m.id === formData.paymentMethod,
  );
  const isManualPayment = ["cliq", "wallet"].includes(formData.paymentMethod);
  const isBankTransfer = formData.paymentMethod === "bank";
  const isPaypal = formData.paymentMethod === "paypal";

  const [paypalReady, setPaypalReady] = useState(false);
  const [paypalProcessing, setPaypalProcessing] = useState(false);
  const [paypalLoadError, setPaypalLoadError] = useState(false);
  const paypalButtonRef = useRef<HTMLDivElement>(null);
  const paypalInitializedRef = useRef(false);
  const acceptTermsRef = useRef(acceptTerms);
  acceptTermsRef.current = acceptTerms;

  const loadPayPalSDKFn = async () => {
    setPaypalLoadError(false);
    setPaypalReady(false);
    try {
      const setupRes = await fetch("/api/paypal/setup");
      const setupData = await setupRes.json();
      if (setupData.error) {
        console.error("PayPal setup failed:", setupData.error);
        setPaypalLoadError(true);
        return;
      }
      (window as any).__paypalClientToken = setupData.clientToken;
      const paypalMode = setupData.mode || "sandbox";

      const existingScript = document.querySelector('script[src*="paypal.com/web-sdk"]');
      if (existingScript) {
        existingScript.remove();
        delete (window as any).paypal;
      }

      const script = document.createElement("script");
      script.src = paypalMode === "live"
        ? "https://www.paypal.com/web-sdk/v6/core"
        : "https://www.sandbox.paypal.com/web-sdk/v6/core";
      script.async = true;
      script.crossOrigin = "anonymous";

      const loadTimeout = setTimeout(() => {
        if (!(window as any).paypal) {
          console.error("PayPal SDK load timeout");
          setPaypalLoadError(true);
        }
      }, 15000);

      script.onload = () => {
        clearTimeout(loadTimeout);
        setPaypalReady(true);
        setPaypalLoadError(false);
      };
      script.onerror = () => {
        clearTimeout(loadTimeout);
        console.error("PayPal SDK script failed to load");
        setPaypalLoadError(true);
      };
      document.body.appendChild(script);
    } catch (e) {
      console.error("Failed to load PayPal SDK", e);
      setPaypalLoadError(true);
    }
  };

  const isOnPaymentStep = (currentStep === 5 && !condensedMode && !assessmentDirectMode) ||
    (currentStep === 4 && condensedMode) ||
    (currentStep === 2 && assessmentDirectMode);

  useEffect(() => {
    if (!isPaypal || !isOnPaymentStep || paypalInitializedRef.current) return;
    loadPayPalSDKFn();
  }, [isPaypal, isOnPaymentStep]);

  const paypalCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!isPaypal || !isOnPaymentStep || !paypalReady || paypalInitializedRef.current) return;

    let cancelled = false;

    const initPayPal = async () => {
      const rejectHandler = (event: PromiseRejectionEvent) => {
        event.preventDefault();
      };
      const errorHandler = (event: ErrorEvent) => {
        if (event.message?.includes?.("paypal") || event.filename?.includes?.("paypal") || (event.error && typeof event.error === 'object' && Object.keys(event.error).length === 0)) {
          event.preventDefault();
          return true;
        }
      };
      window.addEventListener("unhandledrejection", rejectHandler);
      window.addEventListener("error", errorHandler);

      try {
        const clientToken: string = (window as any).__paypalClientToken;
        if (!clientToken) {
          console.error("PayPal client token not available");
          setPaypalLoadError(true);
          return;
        }

        if (cancelled) return;

        let sdkInstance;
        try {
          sdkInstance = await (window as any).paypal.createInstance({
            clientToken,
            components: ["paypal-payments"],
          });
        } catch (sdkError) {
          setPaypalLoadError(true);
          return;
        }

        if (!sdkInstance) {
          setPaypalLoadError(true);
          return;
        }

        if (cancelled) return;

        const paypalCheckout = sdkInstance.createPayPalOneTimePaymentSession({
          onApprove: async (data: any) => {
            try {
              setPaypalProcessing(true);
              const orderId = data?.orderId || data?.orderID;
              if (!orderId) {
                showToast({ type: "error", title: "خطأ في الدفع", message: "لم يتم استلام معرّف الطلب من باي بال." });
                setPaypalProcessing(false);
                return;
              }
              const captureRes = await fetch(`/api/paypal/order/${orderId}/capture`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
              });
              const captureData = await captureRes.json();

              if (captureData.status === "COMPLETED") {
                await handlePaypalSuccess(captureData.id || orderId);
              } else {
                showToast({
                  type: "error",
                  title: "فشل في الدفع",
                  message: "لم يتم إتمام الدفع عبر باي بال. يرجى المحاولة مرة أخرى.",
                });
              }
            } catch (err) {
              console.error("PayPal capture error:", err);
              showToast({
                type: "error",
                title: "خطأ في الدفع",
                message: "حدث خطأ أثناء معالجة الدفع. يرجى المحاولة مرة أخرى.",
              });
            } finally {
              setPaypalProcessing(false);
            }
          },
          onCancel: () => {
            try {
              showToast({
                type: "warning",
                title: "تم إلغاء الدفع",
                message: "تم إلغاء عملية الدفع عبر باي بال.",
              });
            } catch (err) {
              console.error("PayPal cancel handler error:", err);
            }
          },
          onError: (err: any) => {
            try {
              console.error("PayPal error:", err);
              showToast({
                type: "error",
                title: "خطأ في باي بال",
                message: "حدث خطأ في باي بال. يرجى المحاولة مرة أخرى.",
              });
            } catch (innerErr) {
              console.error("PayPal error handler error:", innerErr);
            }
          },
        });

        const onClick = async () => {
          if (!acceptTermsRef.current) {
            showToast({
              type: "warning",
              title: "يجب الموافقة على الشروط",
              message: "يرجى الموافقة على الشروط وسياسة الخصوصية أولاً.",
            });
            return;
          }
          if (!validateContactFields()) return;

          try {
            const currentPricing = getOrderPricing();
            const checkoutOptionsPromise = (async () => {
              const response = await fetch("/api/paypal/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  amount: currentPricing.finalTotal.toFixed(2),
                  currency: "USD",
                  intent: "CAPTURE",
                }),
              });
              const output = await response.json();
              return { orderId: output.id };
            })();

            await paypalCheckout.start(
              { paymentFlow: "popup" },
              checkoutOptionsPromise,
            );
          } catch (e) {
            console.error("PayPal checkout error:", e);
          }
        };

        if (cancelled) return;

        const paypalButton = document.getElementById("paypal-checkout-btn");
        if (paypalButton) {
          paypalButton.addEventListener("click", onClick);
          paypalInitializedRef.current = true;

          paypalCleanupRef.current = () => {
            paypalButton.removeEventListener("click", onClick);
          };
        }
      } catch (e: any) {
        setPaypalLoadError(true);
      } finally {
        setTimeout(() => {
          window.removeEventListener("unhandledrejection", rejectHandler);
          window.removeEventListener("error", errorHandler);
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
  }, [isPaypal, isOnPaymentStep, paypalReady]);

  useEffect(() => {
    if (!isPaypal) {
      paypalInitializedRef.current = false;
      setPaypalLoadError(false);
    }
  }, [isPaypal]);

  const handlePaypalSuccess = async (transactionId: string) => {
    setIsLoading(true);
    try {
      const pricing = getOrderPricing();
      const assessOnlyMode = formData.wantsAssessment && formData.assessmentChoice === "assessment_only" && formData.trainerPreference === "now";
      const registrationData = {
        fullName: sanitizeInput(formData.name),
        email: formData.email.toLowerCase().trim(),
        phone: `${formData.countryCode}${formData.phone.replace(/[^\d]/g, "")}`.trim(),
        registrationPath: assessOnlyMode ? "assessment_only" : "now",
        level: formData.level || null,
        courseType: formData.courseType || null,
        studyTimes: formData.studyTime ? [formData.studyTime] : [],
        goals: formData.dream,
        packageType: assessOnlyMode ? "individual" : (formData.selectedPlan || "individual"),
        durationMonths: assessOnlyMode ? 0 : (parseInt(formData.packageDuration) || 1),
        friends: assessOnlyMode ? [] : formData.friends,
        paymentMethod: "paypal",
        basePrice: pricing.courseBasePrice,
        durationDiscount: pricing.durationDiscountAmount,
        couponDiscount: pricing.couponDiscountAmount,
        finalPrice: pricing.finalTotal,
        couponCode: formData.couponApplied ? formData.couponCode : null,
        wantsAssessment: formData.wantsAssessment,
      };

      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...registrationData,
          utmSource: getUtmSource(),
        }),
      });

      if (!response.ok) throw new Error("فشل في إرسال التسجيل");
      const registration = await response.json();

      const paymentData = {
        registrationId: registration.id,
        amount: pricing.finalTotal,
        paymentMethod: "paypal",
        paymentProvider: "paypal",
        status: "completed",
        transactionId: transactionId,
        description: assessOnlyMode ? `جلسة تقييم مستوى` : `دفعة تسجيل - ${formData.courseType}`,
      };

      await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentData),
      });

      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + "_step");
      } catch {}
      setSubmittedPath(assessOnlyMode ? "assessment_only" : "now");
      setIsSubmitted(true);
    } catch (error) {
      console.error("Registration after PayPal error:", error);
      showToast({
        type: "error",
        title: "خطأ في التسجيل",
        message: "تم الدفع بنجاح ولكن حدث خطأ في حفظ التسجيل. يرجى التواصل معنا.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const whatsappRegisterUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("مرحباً، أريد التسجيل في دورة الإنجليزية 🎓")}`;
  const whatsappBankUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("مرحباً، أريد معلومات الحساب البنكي للتحويل 🏦")}`;

  const normalStepTitles: Record<
    number,
    { title: React.ReactNode; subtitle: string }
  > = {
    1: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Rocket className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" /> سجّل في
          30 ثانية
        </span>
      ),
      subtitle: "تسجيل مجاني — بدون بطاقة ائتمان",
    },
    2: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Target className="w-5 h-5 sm:w-6 sm:h-6 text-accent-500" /> رحلتك
          تبدأ هنا!
        </span>
      ),
      subtitle: "دقيقة واحدة فقط لنفهم احتياجاتك",
    },
    3: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" /> نحجز لك
          أفضل وقت
        </span>
      ),
      subtitle: "المواعيد تنفد بسرعة!",
    },
    4: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" /> كيف تفضل
          التعلم؟
        </span>
      ),
      subtitle: "كل صديق = خصم إضافي!",
    },
    5: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-success-500" /> خطوة واحدة
          للانطلاق!
        </span>
      ),
      subtitle: "دفع آمن 100% + ضمان استرداد",
    },
  };

  const condensedStepTitles: Record<
    number,
    { title: React.ReactNode; subtitle: string }
  > = {
    1: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Rocket className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" /> سجّل في
          30 ثانية
        </span>
      ),
      subtitle: "تسجيل مجاني — بدون بطاقة ائتمان",
    },
    2: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Target className="w-5 h-5 sm:w-6 sm:h-6 text-accent-500" /> خصّص
          رحلتك
        </span>
      ),
      subtitle: "حدد مستواك ووقتك المفضل — وننطلق!",
    },
    3: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" /> كيف تفضل
          التعلم؟
        </span>
      ),
      subtitle: "كل صديق = خصم إضافي!",
    },
    4: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-success-500" /> خطوة واحدة
          للانطلاق!
        </span>
      ),
      subtitle: "دفع آمن 100% + ضمان استرداد",
    },
  };

  const directAssessmentStepTitles: Record<
    number,
    { title: React.ReactNode; subtitle: string }
  > = {
    1: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Rocket className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" /> احجز جلسة تحديد مستوى
        </span>
      ),
      subtitle: "مع مدرب متخصص — سجّل بياناتك وانطلق",
    },
    2: {
      title: (
        <span className="flex items-center justify-center gap-2">
          <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-success-500" /> خطوة واحدة
          للانطلاق!
        </span>
      ),
      subtitle: "دفع آمن 100% + ضمان استرداد",
    },
  };

  const stepTitles = assessmentDirectMode ? directAssessmentStepTitles : condensedMode ? condensedStepTitles : normalStepTitles;

  const slideVariants = useMemo(
    () => ({
      enter: { x: 50, opacity: 0 },
      center: { x: 0, opacity: 1 },
      exit: { x: -50, opacity: 0 },
    }),
    [],
  );

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen doodle-bg py-6 sm:py-8 px-3 sm:px-4"
      >
        <PublicNavbar pageContext="register" />
        <div className="max-w-2xl mx-auto pt-16 sm:pt-24" dir="rtl">
          <div
            className="sketch-card p-4 sm:p-6 md:p-8 text-center mb-4 sm:mb-6"
            role="status"
            aria-live="polite"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-16 h-16 sm:w-20 sm:h-20 bg-success-100 sketch-border border-success-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4"
              aria-hidden="true"
            >
              <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-success-600" />
            </motion.div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-sketch-ink mb-2 flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
              <span>تم التسجيل بنجاح!</span>
              <PartyPopper
                className="w-5 h-5 sm:w-7 sm:h-7 text-gold-500"
                aria-hidden="true"
              />
            </h1>
            <p className="text-sm sm:text-base text-sketch-pencil">
              شكراً لك {formData.name}!{" "}
              {submittedPath === "wait"
                ? "سنتواصل معك قريباً."
                : submittedPath === "assessment_only"
                ? "تم حجز جلسة التقييم بنجاح!"
                : "تم تأكيد تسجيلك!"}
            </p>
          </div>

          <div
            className="sketch-card p-4 sm:p-6 mb-4 sm:mb-6 overflow-hidden"
            role="region"
            aria-label="معلوماتك"
          >
            <h2 className="font-bold text-base sm:text-lg text-sketch-ink mb-3 sm:mb-4 flex items-center gap-2">
              <User
                className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500 flex-shrink-0"
                aria-hidden="true"
              />
              معلوماتك
            </h2>
            <dl className="space-y-2 sm:space-y-3">
              <div className="flex justify-between items-center gap-2 py-2 border-b border-dashed border-sketch-pencil/30 min-w-0">
                <dt className="text-sketch-pencil text-sm flex-shrink-0">
                  الاسم:
                </dt>
                <dd className="font-bold text-sketch-ink text-sm min-w-0 truncate">
                  {formData.name}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-2 py-2 border-b border-dashed border-sketch-pencil/30 min-w-0">
                <dt className="text-sketch-pencil text-sm flex-shrink-0">
                  البريد الإلكتروني:
                </dt>
                <dd
                  className="font-bold text-sketch-ink text-xs sm:text-sm min-w-0 break-all sm:truncate"
                  dir="ltr"
                >
                  {formData.email}
                </dd>
              </div>
              <div className="flex justify-between items-center gap-2 py-2 border-b border-dashed border-sketch-pencil/30 min-w-0">
                <dt className="text-sketch-pencil text-sm flex-shrink-0">
                  رقم الهاتف:
                </dt>
                <dd
                  className="font-bold text-sketch-ink text-sm min-w-0 truncate"
                  dir="ltr"
                >
                  {formData.countryCode} {formData.phone}
                </dd>
              </div>
              {formData.courseType && (
                <div className="flex justify-between items-center gap-2 py-2 border-b border-dashed border-sketch-pencil/30 min-w-0">
                  <dt className="text-sketch-pencil text-sm flex-shrink-0">
                    الدورة:
                  </dt>
                  <dd className="font-bold text-sketch-ink text-sm min-w-0 truncate">
                    {
                      courseTypes.find((c) => c.id === formData.courseType)
                        ?.label
                    }
                  </dd>
                </div>
              )}
              {formData.wantsAssessment && (
                <div className="flex justify-between items-center gap-2 py-2 border-b border-dashed border-sketch-pencil/30 min-w-0">
                  <dt className="text-sketch-pencil text-sm flex-shrink-0">
                    تحديد المستوى:
                  </dt>
                  <dd className="font-bold text-success-600 text-sm">
                    {formData.trainerPreference === "now" && formData.courseType
                      ? "مجانية مع الدورة"
                      : formatPrice(assessmentFeeAmount)}
                  </dd>
                </div>
              )}
              {submittedPath === "now" && (
                <div className="flex justify-between items-center gap-2 py-2 min-w-0">
                  <dt className="text-sketch-pencil text-sm flex-shrink-0">
                    المبلغ:
                  </dt>
                  <dd className="font-bold text-success-600 text-lg">
                    {formatPrice(calculatePrice())}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div
            className="sketch-card p-4 sm:p-6 mb-4 sm:mb-6 bg-gradient-to-br from-primary-50 to-secondary-50"
            role="region"
            aria-label="ماذا يحدث بعد ذلك"
          >
            <h2 className="font-bold text-base sm:text-lg text-sketch-ink mb-3 sm:mb-4 flex items-center gap-2">
              <Clock
                className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500 flex-shrink-0"
                aria-hidden="true"
              />
              ماذا يحدث بعد ذلك؟
            </h2>
            <div className="space-y-2.5 sm:space-y-3">
              {(() => {
                const waitSteps = [
                  "سنتواصل معك عبر الهاتف أو واتساب خلال 24 ساعة",
                  "سنساعدك في اختيار الدورة المناسبة لمستواك وأهدافك",
                  ...(formData.wantsAssessment
                    ? [
                        `سيتم ترتيب حصة تحديد مستوى (${assessmentDurationMinutes} دقيقة) مع مدرب متخصص`,
                      ]
                    : []),
                  "ستبدأ رحلتك التعليمية مع أفضل المدربين",
                ];
                const assessOnlySteps = [
                  `سيتم ترتيب حصة تحديد مستوى (${assessmentDurationMinutes} دقيقة) مع مدرب متخصص`,
                  "ستتلقى تقريراً مفصلاً عن مستواك الحالي مع خطة دراسة مقترحة",
                  "سنتواصل معك لتحديد الموعد المناسب خلال 24 ساعة",
                  "يمكنك بعدها اختيار الدورة المناسبة بناءً على نتيجة التقييم",
                ];
                const nowSteps = [
                  "سيتم تعيين مدرب متخصص لك خلال 24 ساعة",
                  ...(formData.wantsAssessment
                    ? [
                        `سيتم ترتيب حصة تحديد مستوى (${assessmentDurationMinutes} دقيقة) — تشمل تحديد مستوى + خطة دراسة + تقرير مفصل`,
                      ]
                    : []),
                  "ستتلقى رسالة بموعد أول جلسة عبر واتساب",
                  "ستحصل على مواد تحضيرية لبداية قوية",
                ];
                const steps = submittedPath === "wait" ? waitSteps : submittedPath === "assessment_only" ? assessOnlySteps : nowSteps;
                const color =
                  submittedPath === "wait"
                    ? "bg-primary-500"
                    : "bg-success-500";
                return steps.map((step, i) => (
                  <div key={i} className="flex items-start gap-2 sm:gap-3">
                    <div
                      className={`w-5 h-5 sm:w-6 sm:h-6 ${color} text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0 mt-0.5`}
                    >
                      {i + 1}
                    </div>
                    <span className="text-sm sm:text-base text-sketch-ink leading-relaxed">
                      {step}
                    </span>
                  </div>
                ));
              })()}
            </div>
          </div>

          <div
            className="sketch-card p-4 sm:p-6 mb-4 sm:mb-6 bg-success-50 border-success-300"
            role="region"
            aria-label="تواصل معنا"
          >
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <MessageCircle
                className="w-5 h-5 sm:w-6 sm:h-6 text-success-600 flex-shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-bold text-sm sm:text-base text-success-700">
                {submittedPath === "wait"
                  ? "تريد البدء فوراً؟"
                  : submittedPath === "assessment_only"
                  ? "تريد التسجيل في دورة أيضاً؟"
                  : "تحتاج مساعدة؟"}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-success-600 mb-3">
              {submittedPath === "wait"
                ? "تواصل معنا مباشرة عبر واتساب للبدء الفوري"
                : submittedPath === "assessment_only"
                ? "بعد جلسة التقييم يمكنك التسجيل في الدورة المناسبة لمستواك"
                : "تواصل معنا عبر واتساب لأي استفسار"}
            </p>
            <a
              href={whatsappRegisterUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل عبر واتساب - يفتح في نافذة جديدة"
              className="inline-flex items-center gap-2 bg-success-500 text-white px-4 sm:px-5 py-2.5 sketch-border-sm border-success-600 hover:bg-success-600 transition-colors font-bold text-sm"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              تواصل عبر واتساب
            </a>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Link
              to="/"
              className="flex-1 sketch-button-primary py-3 text-center flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              العودة للرئيسية
            </Link>
            <Link
              to="/contact"
              className="flex-1 sketch-button-secondary py-3 text-center flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              تواصل معنا
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="sketch-dots"
              x="0"
              y="0"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-dots)" />
        </svg>

        <PublicNavbar pageContext="register" />

        <main
          id="main-content"
          role="main"
          aria-label="نموذج التسجيل"
          className="relative z-10 container mx-auto px-3 sm:px-4 pt-16 sm:pt-24 min-h-screen flex flex-col touch-manipulation"
        >
          <div className="flex-1 flex items-start sm:items-center justify-center py-2 sm:py-4">
            <div className="w-full max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="sketch-card p-4 sm:p-6 md:p-8"
              >
                <div className="text-center mb-4 sm:mb-6">
                  <motion.h2
                    key={currentStep}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-cairo text-xl sm:text-2xl lg:text-3xl font-bold text-sketch-ink mb-1 sm:mb-2"
                  >
                    {stepTitles[currentStep]?.title}
                  </motion.h2>
                  <p className="text-sketch-pencil text-xs sm:text-sm">
                    {stepTitles[currentStep]?.subtitle}
                  </p>
                </div>


                {condensedMode &&
                  prefilledCourse &&
                  (() => {
                    const CourseIcon = prefilledCourse.icon;
                    return (
                      <div className="mb-5 flex items-center justify-between gap-3 p-3 sketch-border-sm bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <CourseIcon className="w-5 h-5 text-white" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                              تسجّل في
                            </p>
                            <p className="font-bold text-sm text-sketch-ink dark:text-white truncate">
                              {prefilledCourse.label}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCondensedMode(false);
                            setFormData((prev) => ({
                              ...prev,
                              courseType: "",
                            }));
                            setCurrentStep(3);
                          }}
                          className="text-xs text-primary-500 hover:text-primary-700 font-medium flex-shrink-0 hover:underline"
                        >
                          تغيير
                        </button>
                      </div>
                    );
                  })()}

                <AnimatePresence mode="wait">
                  {currentStep === 1 && (
                    <motion.div
                      key="step1"
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      className="space-y-4"
                    >
                      <div className="bg-success-50 sketch-border-sm border-success-300 p-3 flex items-center gap-2 text-success-700 text-sm mb-2">
                        <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                        <span>{assessmentDirectMode ? "احجز جلستك الآن — سنتواصل معك لتحديد الموعد" : "تسجيل مجاني — سنتواصل معك خلال 24 ساعة"}</span>
                      </div>

                      <div>
                        <label
                          htmlFor="reg-name"
                          className="block text-sm font-bold text-sketch-ink mb-1.5"
                        >
                          الاسم الكامل
                        </label>
                        <div className="relative">
                          <input
                            id="reg-name"
                            type="text"
                            value={formData.name}
                            onChange={(e) => {
                              setFormData((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }));
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.name;
                                return next;
                              });
                            }}
                            onBlur={() => validateField("name", formData.name)}
                            className={`sketch-input w-full !pr-10 ${errors.name ? "border-accent-500" : ""}`}
                            placeholder="أدخل اسمك الكامل"
                            aria-invalid={!!errors.name}
                            aria-describedby={
                              errors.name ? "reg-name-error" : undefined
                            }
                            autoComplete="name"
                          />
                          <User
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                        {errors.name && (
                          <p
                            id="reg-name-error"
                            role="alert"
                            className="text-xs text-red-500 mt-1"
                          >
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="reg-phone"
                          className="block text-sm font-bold text-sketch-ink mb-1.5"
                        >
                          رقم الهاتف / واتساب
                        </label>
                        <div className="flex gap-2" dir="ltr">
                          <select
                            value={formData.countryCode}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                countryCode: e.target.value,
                              }))
                            }
                            className="sketch-input w-24 sm:w-28 text-xs sm:text-sm py-2"
                            aria-label="رمز الدولة"
                          >
                            {countryCodes.map((cc) => (
                              <option key={cc.code} value={cc.code}>
                                {cc.flag} {cc.code}
                              </option>
                            ))}
                          </select>
                          <div className="relative flex-1">
                            <input
                              id="reg-phone"
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => {
                                setFormData((prev) => ({
                                  ...prev,
                                  phone: e.target.value,
                                }));
                                setErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.phone;
                                  return next;
                                });
                              }}
                              onBlur={() =>
                                validateField("phone", formData.phone)
                              }
                              className={`sketch-input w-full !pl-10 ${errors.phone ? "border-accent-500" : ""}`}
                              placeholder="7X XXX XXXX"
                              aria-invalid={!!errors.phone}
                              aria-describedby={
                                errors.phone ? "reg-phone-error" : undefined
                              }
                              autoComplete="tel"
                            />
                            <Phone
                              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                        {errors.phone && (
                          <p
                            id="reg-phone-error"
                            role="alert"
                            className="text-xs text-red-500 mt-1"
                          >
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="reg-email"
                          className="block text-sm font-bold text-sketch-ink mb-1.5"
                        >
                          البريد الإلكتروني
                        </label>
                        <div className="relative">
                          <input
                            id="reg-email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => {
                              setFormData((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }));
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.email;
                                return next;
                              });
                            }}
                            onBlur={() =>
                              validateField("email", formData.email)
                            }
                            className={`sketch-input w-full !pr-10 ${errors.email ? "border-accent-500" : ""}`}
                            placeholder="example@email.com"
                            dir="ltr"
                            aria-invalid={!!errors.email}
                            aria-describedby={
                              errors.email ? "reg-email-error" : undefined
                            }
                            autoComplete="email"
                          />
                          <Mail
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                            aria-hidden="true"
                          />
                        </div>
                        {errors.email && (
                          <p
                            id="reg-email-error"
                            role="alert"
                            className="text-xs text-red-500 mt-1"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <motion.button
                        whileHover={canProceedStep1 ? { y: -2 } : {}}
                        whileTap={canProceedStep1 ? { y: 1 } : {}}
                        type="button"
                        onClick={nextStep}
                        className={`w-full sketch-button py-3.5 text-base font-bold ${!canProceedStep1 ? "opacity-60" : ""}`}
                      >
                        <span className="flex items-center justify-center gap-2">
                          التالي
                          <ChevronLeft className="w-5 h-5" />
                        </span>
                      </motion.button>

                      <div className="relative flex items-center justify-center py-2">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-dashed border-gray-300"></div>
                        </div>
                        <span className="relative bg-white dark:bg-dark-800 px-3 text-xs text-sketch-pencil">
                          أو
                        </span>
                      </div>

                      <a
                        href={whatsappRegisterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="سجّل عبر واتساب - يفتح في نافذة جديدة"
                        className="w-full flex items-center justify-center gap-2 py-3 sketch-border-sm border-success-400 bg-success-50 hover:bg-success-100 text-success-700 font-bold text-sm transition-colors"
                      >
                        <MessageCircle className="w-5 h-5" aria-hidden="true" />
                        سجّل عبر واتساب
                      </a>
                    </motion.div>
                  )}

                  {currentStep === 2 && !condensedMode && !assessmentDirectMode && (
                    <motion.div
                      key="step2"
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            ما هو مستواك الحالي؟
                          </span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {levels.map((level) => (
                            <button
                              key={level.id}
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  level:
                                    prev.level === level.id ? "" : level.id,
                                  wantsAssessment: false,
                                  assessmentChoice: "",
                                }));
                                setShowUnsureOptions(false);
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.level;
                                  delete next.assessmentChoice;
                                  return next;
                                });
                              }}
                              className={`option-sketch text-center p-2.5 ${formData.level === level.id ? "selected" : ""} ${formData.wantsAssessment ? "opacity-50" : ""}`}
                            >
                              <div
                                className={`w-8 h-8 mx-auto mb-1 ${level.bgColor} sketch-border-sm flex items-center justify-center`}
                              >
                                <level.icon
                                  className={`w-4 h-4 ${level.color}`}
                                />
                              </div>
                              <h4 className="font-bold text-sketch-ink text-xs">
                                {level.label}
                              </h4>
                              <p className="text-[9px] text-primary-500 font-medium mt-0.5">
                                {level.students}
                              </p>
                              {formData.level === level.id &&
                                !formData.wantsAssessment && (
                                  <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="absolute top-1 left-1"
                                  >
                                    <CheckCircle className="w-4 h-4 text-primary-500" />
                                  </motion.div>
                                )}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (formData.wantsAssessment) {
                              return;
                            }
                            setShowUnsureOptions((prev) => !prev);
                          }}
                          className={`w-full mt-3 flex items-center justify-center gap-2 py-2.5 text-sm font-bold transition-all sketch-border-sm ${
                            showUnsureOptions || formData.wantsAssessment
                              ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-primary-300"
                              : "bg-gray-50 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600"
                          }`}
                        >
                          <HelpCircle className="w-4 h-4" />
                          {formData.wantsAssessment
                            ? "تم اختيار حصة تحديد مستوى مع مدرب"
                            : "غير متأكد من مستواك؟"}
                        </button>

                        <AnimatePresence>
                          {(showUnsureOptions || formData.wantsAssessment) && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      wantsAssessment: !prev.wantsAssessment,
                                      assessmentChoice: "",
                                      level: "",
                                    }));
                                    setStepErrors((prev) => {
                                      const next = { ...prev };
                                      delete next.level;
                                      delete next.assessmentChoice;
                                      return next;
                                    });
                                  }}
                                  className={`option-sketch p-3 sm:p-4 text-right ${formData.wantsAssessment ? "selected" : ""}`}
                                >
                                  <div className="flex items-start gap-2.5 sm:gap-3">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary-100 dark:bg-primary-900/30 sketch-border-sm flex items-center justify-center flex-shrink-0">
                                      <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-bold text-sketch-ink dark:text-white text-sm">
                                        حصة تحديد مستوى مع مدرب
                                      </h4>
                                      <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[11px] font-bold text-primary-600 dark:text-primary-400">
                                          {formatPrice(assessmentFeeAmount)}
                                        </span>
                                        <span className="text-[10px] text-success-600 dark:text-success-400 font-medium">
                                          مجانية مع أي دورة
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 mt-1.5 text-[10px] text-sketch-pencil dark:text-gray-400">
                                        <Clock className="w-3 h-3 flex-shrink-0" />
                                        <span>
                                          {assessmentDurationMinutes} دقيقة مع
                                          مدرب متخصص
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="mt-2.5 pr-8 sm:pr-[52px] space-y-1">
                                    {[
                                      "تحديد مستواك بدقة",
                                      "خطة دراسة مخصصة",
                                      "تقرير مفصل",
                                    ].map((f, i) => (
                                      <div
                                        key={i}
                                        className="flex items-center gap-1.5 text-[10px] text-sketch-pencil dark:text-gray-400"
                                      >
                                        <Check className="w-3 h-3 text-primary-500 flex-shrink-0" />
                                        <span>{f}</span>
                                      </div>
                                    ))}
                                  </div>
                                  {formData.wantsAssessment && (
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="absolute top-2 left-2"
                                    >
                                      <CheckCircle className="w-5 h-5 text-primary-500" />
                                    </motion.div>
                                  )}
                                </button>

                                <Link
                                  to="/discover"
                                  target="_blank"
                                  className="option-sketch p-3 sm:p-4 text-right block hover:border-primary-300 transition-colors"
                                >
                                  <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-gold-100 dark:bg-gold-900/30 sketch-border-sm flex items-center justify-center flex-shrink-0">
                                      <Compass className="w-5 h-5 text-gold-600" />
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-bold text-sketch-ink dark:text-white text-sm">
                                        اعرف مستواك
                                      </h4>
                                      <p className="text-[11px] text-sketch-pencil dark:text-gray-400 mt-1 leading-relaxed">
                                        اختبار تفاعلي يقيس 4 مهارات ويحدد مستواك
                                        — ارجع واختر بعدها
                                      </p>
                                    </div>
                                  </div>
                                  <div className="mt-2 text-[10px] text-primary-500 font-medium flex items-center gap-1 justify-end">
                                    يفتح في صفحة جديدة
                                    <ArrowLeft className="w-3 h-3" />
                                  </div>
                                </Link>
                              </div>

                              {formData.wantsAssessment && (
                                <motion.div
                                  initial={{ opacity: 0, y: -5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="mt-3 p-3 sketch-border-sm bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 text-xs leading-relaxed"
                                >
                                  <CheckCircle className="w-4 h-4 inline-block ml-1.5" />
                                  سيتم ترتيب حصة تحديد مستوى (
                                  {assessmentDurationMinutes} دقيقة) خلال 24
                                  ساعة — تشمل تحديد مستوى + خطة دراسة + تقرير
                                  مفصل
                                </motion.div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {stepErrors.level && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <X className="w-3 h-3" />
                          {stepErrors.level}
                        </p>
                      )}

                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            ما هو حلمك من تعلم الإنجليزية؟
                          </span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {dreams.map((dream) => (
                            <button
                              key={dream.id}
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  dream:
                                    prev.dream === dream.id ? "" : dream.id,
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.dream;
                                  return next;
                                });
                              }}
                              className={`option-sketch flex items-center gap-3 p-3 ${formData.dream === dream.id ? "selected" : ""}`}
                            >
                              <div
                                className={`w-9 h-9 bg-white sketch-border-sm flex items-center justify-center flex-shrink-0 ${dream.color}`}
                              >
                                <dream.icon className="w-5 h-5" />
                              </div>
                              <div className="text-right flex-1">
                                <span className="font-bold text-sketch-ink text-xs block">
                                  {dream.label}
                                </span>
                                <span className="text-[10px] text-sketch-pencil">
                                  {dream.desc}
                                </span>
                              </div>
                              {formData.dream === dream.id && (
                                <CheckCircle className="w-4 h-4 text-primary-500 flex-shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                        {stepErrors.dream && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <X className="w-3 h-3" />
                            {stepErrors.dream}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="sketch-button-secondary py-3 px-3 sm:px-5 flex items-center justify-center gap-1.5 text-sm"
                        >
                          <ChevronRight className="w-4 h-4" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={canProceedStep2 ? { y: -2 } : {}}
                          type="button"
                          onClick={nextStep}
                          className={`flex-1 sketch-button py-3.5 text-base font-bold ${!canProceedStep2 ? "opacity-60" : ""}`}
                        >
                          <span className="flex items-center justify-center gap-2">
                            التالي
                            <ChevronLeft className="w-5 h-5" />
                          </span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 2 && condensedMode && (
                    <motion.div
                      key="step2-condensed"
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            ما هو مستواك الحالي؟
                          </span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {levels.map((level) => (
                            <button
                              key={level.id}
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  level:
                                    prev.level === level.id ? "" : level.id,
                                  wantsAssessment: false,
                                  assessmentChoice: "",
                                }));
                                setShowUnsureOptions(false);
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.level;
                                  delete next.assessmentChoice;
                                  return next;
                                });
                              }}
                              className={`option-sketch text-center p-2.5 ${formData.level === level.id ? "selected" : ""} ${formData.wantsAssessment ? "opacity-50" : ""}`}
                            >
                              <div
                                className={`w-8 h-8 mx-auto mb-1 ${level.bgColor} sketch-border-sm flex items-center justify-center`}
                              >
                                <level.icon
                                  className={`w-4 h-4 ${level.color}`}
                                />
                              </div>
                              <h4 className="font-bold text-sketch-ink text-xs">
                                {level.label}
                              </h4>
                              <p className="text-[9px] text-primary-500 font-medium mt-0.5">
                                {level.students}
                              </p>
                              {formData.level === level.id &&
                                !formData.wantsAssessment && (
                                  <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="absolute top-1 left-1"
                                  >
                                    <CheckCircle className="w-4 h-4 text-primary-500" />
                                  </motion.div>
                                )}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (formData.wantsAssessment) return;
                            setShowUnsureOptions((prev) => !prev);
                          }}
                          className={`w-full mt-3 flex items-center justify-center gap-2 py-2.5 text-sm font-bold transition-all sketch-border-sm ${
                            showUnsureOptions || formData.wantsAssessment
                              ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-primary-300"
                              : "bg-gray-50 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600"
                          }`}
                        >
                          <HelpCircle className="w-4 h-4" />
                          {formData.wantsAssessment
                            ? "تم اختيار حصة تحديد مستوى مع مدرب"
                            : "غير متأكد من مستواك؟"}
                        </button>

                        <AnimatePresence>
                          {(showUnsureOptions || formData.wantsAssessment) && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      wantsAssessment: !prev.wantsAssessment,
                                      assessmentChoice: "",
                                      level: "",
                                    }));
                                    setStepErrors((prev) => {
                                      const next = { ...prev };
                                      delete next.level;
                                      delete next.assessmentChoice;
                                      return next;
                                    });
                                  }}
                                  className={`option-sketch p-3 sm:p-4 text-right ${formData.wantsAssessment ? "selected" : ""}`}
                                >
                                  <div className="flex items-start gap-2.5 sm:gap-3">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary-100 dark:bg-primary-900/30 sketch-border-sm flex items-center justify-center flex-shrink-0">
                                      <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-bold text-sketch-ink dark:text-white text-sm">
                                        حصة تحديد مستوى مع مدرب
                                      </h4>
                                      <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[11px] font-bold text-primary-600 dark:text-primary-400">
                                          {formatPrice(assessmentFeeAmount)}
                                        </span>
                                        <span className="text-[10px] text-success-600 dark:text-success-400 font-medium">
                                          مجانية مع أي دورة
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 mt-1.5 text-[10px] text-sketch-pencil dark:text-gray-400">
                                        <Clock className="w-3 h-3 flex-shrink-0" />
                                        <span>
                                          {assessmentDurationMinutes} دقيقة مع
                                          مدرب متخصص
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="mt-2.5 pr-8 sm:pr-[52px] space-y-1">
                                    {[
                                      "تحديد مستواك بدقة",
                                      "خطة دراسة مخصصة",
                                      "تقرير مفصل",
                                    ].map((f, i) => (
                                      <div
                                        key={i}
                                        className="flex items-center gap-1.5 text-[10px] text-sketch-pencil dark:text-gray-400"
                                      >
                                        <Check className="w-3 h-3 text-primary-500 flex-shrink-0" />
                                        <span>{f}</span>
                                      </div>
                                    ))}
                                  </div>
                                  {formData.wantsAssessment && (
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="absolute top-2 left-2"
                                    >
                                      <CheckCircle className="w-5 h-5 text-primary-500" />
                                    </motion.div>
                                  )}
                                </button>
                                <Link
                                  to="/discover"
                                  target="_blank"
                                  className="option-sketch p-3 sm:p-4 text-right block hover:border-primary-300 transition-colors"
                                >
                                  <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-gold-100 dark:bg-gold-900/30 sketch-border-sm flex items-center justify-center flex-shrink-0">
                                      <Compass className="w-5 h-5 text-gold-600" />
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-bold text-sketch-ink dark:text-white text-sm">
                                        اعرف مستواك
                                      </h4>
                                      <p className="text-[11px] text-sketch-pencil dark:text-gray-400 mt-1 leading-relaxed">
                                        اختبار تفاعلي يقيس 4 مهارات ويحدد مستواك
                                        — ارجع واختر بعدها
                                      </p>
                                    </div>
                                  </div>
                                  <div className="mt-2 text-[10px] text-primary-500 font-medium flex items-center gap-1 justify-end">
                                    يفتح في صفحة جديدة
                                    <ArrowLeft className="w-3 h-3" />
                                  </div>
                                </Link>
                              </div>
                              {formData.wantsAssessment && (
                                <motion.div
                                  initial={{ opacity: 0, y: -5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="mt-3 p-3 sketch-border-sm bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 text-xs leading-relaxed"
                                >
                                  <CheckCircle className="w-4 h-4 inline-block ml-1.5" />
                                  سيتم ترتيب حصة تحديد مستوى (
                                  {assessmentDurationMinutes} دقيقة) خلال 24
                                  ساعة — تشمل تحديد مستوى + خطة دراسة + تقرير
                                  مفصل
                                </motion.div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {stepErrors.level && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <X className="w-3 h-3" />
                          {stepErrors.level}
                        </p>
                      )}

                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            ما هو حلمك من تعلم الإنجليزية؟
                          </span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {dreams.map((dream) => (
                            <button
                              key={dream.id}
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  dream:
                                    prev.dream === dream.id ? "" : dream.id,
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.dream;
                                  return next;
                                });
                              }}
                              className={`option-sketch flex items-center gap-3 p-3 ${formData.dream === dream.id ? "selected" : ""}`}
                            >
                              <div
                                className={`w-9 h-9 bg-white sketch-border-sm flex items-center justify-center flex-shrink-0 ${dream.color}`}
                              >
                                <dream.icon className="w-5 h-5" />
                              </div>
                              <div className="text-right flex-1">
                                <span className="font-bold text-sketch-ink text-xs block">
                                  {dream.label}
                                </span>
                                <span className="text-[10px] text-sketch-pencil">
                                  {dream.desc}
                                </span>
                              </div>
                              {formData.dream === dream.id && (
                                <CheckCircle className="w-4 h-4 text-primary-500 flex-shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                        {stepErrors.dream && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <X className="w-3 h-3" />
                            {stepErrors.dream}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            متى تفضل الدراسة؟
                          </span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {studyTimes.map((time) => (
                            <button
                              key={time.id}
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  studyTime:
                                    prev.studyTime === time.id ? "" : time.id,
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.studyTime;
                                  return next;
                                });
                              }}
                              className={`option-sketch text-center p-3 ${formData.studyTime === time.id ? "selected" : ""}`}
                            >
                              <time.icon
                                className={`w-5 h-5 mx-auto mb-1 ${time.color}`}
                              />
                              <p className="font-bold text-xs text-sketch-ink">
                                {time.label}
                              </p>
                              <p className="text-[10px] text-sketch-pencil">
                                {time.time}
                              </p>
                              <p className="text-[9px] text-success-600 font-medium mt-0.5">
                                {time.slots}
                              </p>
                            </button>
                          ))}
                        </div>
                        {stepErrors.studyTime && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <X className="w-3 h-3" />
                            {stepErrors.studyTime}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            كيف تفضل التسجيل؟
                          </span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                trainerPreference: "now",
                              }));
                              setStepErrors((prev) => {
                                const next = { ...prev };
                                delete next.trainerPreference;
                                return next;
                              });
                            }}
                            className={`option-sketch p-3 sm:p-4 text-center ${formData.trainerPreference === "now" ? "selected border-success-400" : ""}`}
                          >
                            <Rocket className="w-6 h-6 mx-auto mb-2 text-success-500" />
                            <span className="font-bold text-sketch-ink block text-sm">
                              أريد البدء الآن
                            </span>
                            <span className="text-xs text-sketch-pencil mt-1 block">
                              اختر الباقة وادفع فوراً
                            </span>
                            {formData.trainerPreference === "now" && (
                              <span className="text-[10px] text-success-600 font-medium mt-1 block">
                                ابدأ خلال 24 ساعة!
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                trainerPreference: "wait",
                              }));
                              setStepErrors((prev) => {
                                const next = { ...prev };
                                delete next.trainerPreference;
                                return next;
                              });
                            }}
                            className={`option-sketch p-3 sm:p-4 text-center ${formData.trainerPreference === "wait" ? "selected border-primary-400" : ""}`}
                          >
                            <Phone className="w-6 h-6 mx-auto mb-2 text-primary-500" />
                            <span className="font-bold text-sketch-ink block text-sm">
                              تواصلوا معي
                            </span>
                            <span className="text-xs text-sketch-pencil mt-1 block">
                              سنتصل بك خلال 24 ساعة
                            </span>
                            {formData.trainerPreference === "wait" && (
                              <span className="text-[10px] text-primary-600 font-medium mt-1 block">
                                بدون التزام مالي
                              </span>
                            )}
                          </button>
                        </div>
                        {stepErrors.trainerPreference && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <X className="w-3 h-3" />
                            {stepErrors.trainerPreference}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="sketch-button-secondary py-3 px-3 sm:px-5 flex items-center justify-center gap-1.5 text-sm"
                        >
                          <ChevronRight className="w-4 h-4" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={canProceedCondensedStep2 ? { y: -2 } : {}}
                          type="button"
                          onClick={nextStep}
                          disabled={isLoading}
                          className={`flex-1 sketch-button ${formData.trainerPreference === "wait" ? "sketch-button-success" : ""} py-3.5 text-base font-bold disabled:opacity-50 ${!canProceedCondensedStep2 ? "opacity-60" : ""}`}
                        >
                          {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                          ) : (
                            <span className="flex items-center justify-center gap-2">
                              {formData.trainerPreference === "wait"
                                ? "سجّل — سنتواصل معك"
                                : "التالي"}
                              {formData.trainerPreference === "wait" ? (
                                <Sparkles className="w-5 h-5" />
                              ) : (
                                <ChevronLeft className="w-5 h-5" />
                              )}
                            </span>
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 3 && !condensedMode && (
                    <motion.div
                      key="step3"
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            متى تفضل الدراسة؟
                          </span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {studyTimes.map((time) => (
                            <button
                              key={time.id}
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  studyTime:
                                    prev.studyTime === time.id ? "" : time.id,
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.studyTime;
                                  return next;
                                });
                              }}
                              className={`option-sketch text-center p-3 ${formData.studyTime === time.id ? "selected" : ""}`}
                            >
                              <time.icon
                                className={`w-5 h-5 mx-auto mb-1 ${time.color}`}
                              />
                              <p className="font-bold text-xs text-sketch-ink">
                                {time.label}
                              </p>
                              <p className="text-[10px] text-sketch-pencil">
                                {time.time}
                              </p>
                              <p className="text-[9px] text-success-600 font-medium mt-0.5">
                                {time.slots}
                              </p>
                            </button>
                          ))}
                        </div>
                        {stepErrors.studyTime && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <X className="w-3 h-3" />
                            {stepErrors.studyTime}
                          </p>
                        )}
                      </div>

                      {formData.wantsAssessment && formData.trainerPreference === "now" && (
                        <div>
                          <label className="block text-sm font-bold text-sketch-ink mb-2">
                            <span className="sketch-highlight">
                              ماذا تريد؟
                            </span>
                          </label>
                          <div className="grid grid-cols-2 gap-3 mb-1">
                            <button
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  assessmentChoice: "assessment_only",
                                  courseType: "",
                                  selectedPlan: "",
                                  packageDuration: "",
                                  friends: [],
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.assessmentChoice;
                                  delete next.courseType;
                                  return next;
                                });
                              }}
                              className={`option-sketch p-3 sm:p-4 text-center ${formData.assessmentChoice === "assessment_only" ? "selected border-primary-400" : ""}`}
                            >
                              <GraduationCap className="w-6 h-6 mx-auto mb-2 text-primary-500" />
                              <span className="font-bold text-sketch-ink block text-sm">
                                حصة تحديد مستوى فقط
                              </span>
                              <span className="text-xs text-sketch-pencil mt-1 block">
                                {formatPrice(assessmentFeeAmount)} — تقييم شامل مع تقرير مفصل
                              </span>
                              {formData.assessmentChoice === "assessment_only" && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="mt-1"
                                >
                                  <CheckCircle className="w-4 h-4 text-primary-500 mx-auto" />
                                </motion.div>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  assessmentChoice: "with_course",
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.assessmentChoice;
                                  return next;
                                });
                              }}
                              className={`option-sketch p-3 sm:p-4 text-center ${formData.assessmentChoice === "with_course" ? "selected border-success-400" : ""}`}
                            >
                              <BookOpen className="w-6 h-6 mx-auto mb-2 text-success-500" />
                              <span className="font-bold text-sketch-ink block text-sm">
                                أريد إضافة دورة أيضاً
                              </span>
                              <span className="text-xs text-sketch-pencil mt-1 block">
                                حصة التحديد مجانية مع الدورة
                              </span>
                              {formData.assessmentChoice === "with_course" && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="mt-1"
                                >
                                  <CheckCircle className="w-4 h-4 text-success-500 mx-auto" />
                                </motion.div>
                              )}
                            </button>
                          </div>
                          {stepErrors.assessmentChoice && (
                            <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                              <X className="w-3 h-3" />
                              {stepErrors.assessmentChoice}
                            </p>
                          )}
                        </div>
                      )}

                      <div style={{ display: isAssessmentOnly ? "none" : "block" }}>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            اختر الدورة المناسبة
                          </span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                          {courseTypes.map((course) => {
                            const hasDiscountBadge = (course as any).originalBasePrice &&
                              (course as any).originalBasePrice > course.basePrice;
                            const discountPct = hasDiscountBadge
                              ? Math.round((((course as any).originalBasePrice - course.basePrice) / (course as any).originalBasePrice) * 100)
                              : 0;
                            return (
                            <button
                              key={course.id}
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  courseType: course.id,
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.courseType;
                                  return next;
                                });
                              }}
                              className={`option-sketch flex flex-col items-center text-center p-2.5 sm:p-3 ${formData.courseType === course.id ? "selected" : ""}`}
                            >
                              {course.popular && (
                                <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 sketch-badge text-[9px] sm:text-[10px]">
                                  الأكثر طلباً
                                </span>
                              )}
                              {hasDiscountBadge && discountPct > 0 && (
                                <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 bg-accent-500 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                  خصم {discountPct}%
                                </span>
                              )}
                              <div className="w-9 h-9 sm:w-10 sm:h-10 mx-auto bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center mb-1.5 sm:mb-2">
                                <course.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                              </div>
                              <span className="font-bold text-xs sm:text-sm text-sketch-ink leading-tight">
                                {course.label}
                              </span>
                              <span className="text-[10px] sm:text-xs text-sketch-pencil mt-0.5 line-clamp-2 leading-tight">
                                {course.desc}
                              </span>
                              <div className="mt-1.5 flex flex-col items-center gap-0.5">
                                {hasDiscountBadge && (
                                  <span className="text-[10px] sm:text-xs text-gray-400 line-through leading-none">
                                    {formatPrice((course as any).originalBasePrice)}
                                  </span>
                                )}
                                <div className="flex items-baseline gap-1">
                                  <span className="text-sm font-bold text-primary-600">
                                    {formatPrice(course.basePrice)}
                                  </span>
                                  {(course as any).pricingType !== "one-time" && (
                                    <span className="text-[9px] sm:text-[10px] text-sketch-pencil">
                                      /شهرياً
                                    </span>
                                  )}
                                </div>
                              </div>
                              {formData.courseType === course.id && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className={`absolute ${hasDiscountBadge && discountPct > 0 ? "bottom-1.5 left-1.5 sm:bottom-2 sm:left-2" : "top-1.5 left-1.5 sm:top-2 sm:left-2"}`}
                                >
                                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500" />
                                </motion.div>
                              )}
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowCourseDetails(course.id);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    setShowCourseDetails(course.id);
                                  }
                                }}
                                className="mt-1 text-[10px] text-primary-500 hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                <HelpCircle className="w-3 h-3" /> تفاصيل
                              </span>
                            </button>
                            );
                          })}
                        </div>
                        {stepErrors.courseType && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <X className="w-3 h-3" />
                            {stepErrors.courseType}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-2">
                          <span className="sketch-highlight">
                            كيف تفضل التسجيل؟
                          </span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                trainerPreference: "now",
                              }));
                              setStepErrors((prev) => {
                                const next = { ...prev };
                                delete next.trainerPreference;
                                return next;
                              });
                            }}
                            className={`option-sketch p-3 sm:p-4 text-center ${formData.trainerPreference === "now" ? "selected border-success-400" : ""}`}
                          >
                            <Rocket className="w-6 h-6 mx-auto mb-2 text-success-500" />
                            <span className="font-bold text-sketch-ink block text-sm">
                              أريد البدء الآن
                            </span>
                            <span className="text-xs text-sketch-pencil mt-1 block">
                              اختر الباقة وادفع فوراً
                            </span>
                            {formData.trainerPreference === "now" && (
                              <span className="text-[10px] text-success-600 font-medium mt-1 block">
                                ابدأ خلال 24 ساعة!
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                trainerPreference: "wait",
                              }));
                              setStepErrors((prev) => {
                                const next = { ...prev };
                                delete next.trainerPreference;
                                return next;
                              });
                            }}
                            className={`option-sketch p-3 sm:p-4 text-center ${formData.trainerPreference === "wait" ? "selected border-primary-400" : ""}`}
                          >
                            <Phone className="w-6 h-6 mx-auto mb-2 text-primary-500" />
                            <span className="font-bold text-sketch-ink block text-sm">
                              تواصلوا معي
                            </span>
                            <span className="text-xs text-sketch-pencil mt-1 block">
                              سنتصل بك خلال 24 ساعة
                            </span>
                            {formData.trainerPreference === "wait" && (
                              <span className="text-[10px] text-primary-600 font-medium mt-1 block">
                                بدون التزام مالي
                              </span>
                            )}
                          </button>
                        </div>
                        {stepErrors.trainerPreference && (
                          <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                            <X className="w-3 h-3" />
                            {stepErrors.trainerPreference}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="sketch-button-secondary py-3 px-3 sm:px-5 flex items-center justify-center gap-1.5 text-sm"
                        >
                          <ChevronRight className="w-4 h-4" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={canProceedStep3 ? { y: -2 } : {}}
                          type="button"
                          onClick={nextStep}
                          disabled={isLoading}
                          className={`flex-1 sketch-button ${formData.trainerPreference === "wait" ? "sketch-button-success" : ""} py-3.5 text-base font-bold disabled:opacity-50 ${!canProceedStep3 ? "opacity-60" : ""}`}
                        >
                          {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                          ) : (
                            <span className="flex items-center justify-center gap-2">
                              {formData.trainerPreference === "wait"
                                ? "سجّل — سنتواصل معك"
                                : "التالي"}
                              {formData.trainerPreference === "wait" ? (
                                <Sparkles className="w-5 h-5" />
                              ) : (
                                <ChevronLeft className="w-5 h-5" />
                              )}
                            </span>
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {((currentStep === 4 && !condensedMode) ||
                    (currentStep === 3 && condensedMode)) && (
                    <motion.div
                      key="step4"
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      {!isOneTimeCourse && (
                        <div>
                          <label className="block text-sm font-bold text-sketch-ink mb-3">
                            اختر المدة
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {durations.map((dur) => {
                              const spm =
                                selectedCourseData?.sessionsPerMonth ||
                                selectedCourseData?.sessions ||
                                12;
                              const totalSessions = spm * dur.months;
                              return (
                                <button
                                  key={dur.id}
                                  type="button"
                                  onClick={() =>
                                    setFormData((prev) => ({
                                      ...prev,
                                      packageDuration: dur.id,
                                    }))
                                  }
                                  className={`option-sketch text-center p-3 ${formData.packageDuration === dur.id ? "selected" : ""}`}
                                >
                                  <span className="font-bold text-sketch-ink block">
                                    {dur.label}
                                  </span>
                                  <span className="text-[11px] text-primary-600 dark:text-primary-400 font-medium block">
                                    {totalSessions} جلسة
                                  </span>
                                  <span className="text-xs text-sketch-pencil">
                                    {dur.tag}
                                  </span>
                                  {dur.discount > 0 && (
                                    <span className="text-xs text-success-600 font-medium block mt-1">
                                      خصم {dur.discount}%
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-3">
                          نوع التعلم
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                selectedPlan: "individual",
                                friends: [],
                              }))
                            }
                            className={`option-sketch p-3 sm:p-4 text-center ${formData.selectedPlan === "individual" || !formData.selectedPlan ? "selected" : ""}`}
                          >
                            <User className="w-6 h-6 mx-auto mb-2 text-primary-500" />
                            <span className="font-bold text-sketch-ink block">
                              فردي
                            </span>
                            <span className="text-xs text-sketch-pencil">
                              اهتمام شخصي كامل
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                selectedPlan: "friends",
                              }))
                            }
                            className={`option-sketch p-3 sm:p-4 text-center ${formData.selectedPlan === "friends" ? "selected" : ""}`}
                          >
                            <Users className="w-6 h-6 mx-auto mb-2 text-gold-500" />
                            <span className="font-bold text-sketch-ink block">
                              مع أصدقاء
                            </span>
                            <span className="text-xs text-sketch-pencil">
                              خصم 5% لكل صديق
                            </span>
                          </button>
                        </div>
                      </div>

                      {formData.selectedPlan === "friends" && (
                        <div className="space-y-3">
                          <label className="block text-sm font-bold text-sketch-ink">
                            أضف أصدقاءك
                          </label>
                          {stepErrors.friends && (
                            <p className="text-xs text-red-500 flex items-center gap-1">
                              <X className="w-3 h-3" />
                              {stepErrors.friends}
                            </p>
                          )}
                          {formData.friends.map((friend, idx) => (
                            <div
                              key={idx}
                              className="sketch-border-sm p-3 space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className="text-xs font-bold text-sketch-pencil"
                                  id={`friend-label-${idx}`}
                                >
                                  صديق {idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newFriends = formData.friends.filter(
                                      (_, i) => i !== idx,
                                    );
                                    setFormData((prev) => ({
                                      ...prev,
                                      friends: newFriends,
                                    }));
                                    setStepErrors((prev) => {
                                      const next = { ...prev };
                                      delete next[`friend_name_${idx}`];
                                      delete next[`friend_phone_${idx}`];
                                      return next;
                                    });
                                  }}
                                  className="p-1.5 text-accent-500 hover:bg-accent-50 rounded"
                                  aria-label={`حذف صديق ${idx + 1}`}
                                >
                                  <Trash2
                                    className="w-4 h-4"
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    value={friend.name}
                                    onChange={(e) => {
                                      const newFriends = [...formData.friends];
                                      newFriends[idx].name = e.target.value;
                                      setFormData((prev) => ({
                                        ...prev,
                                        friends: newFriends,
                                      }));
                                      setStepErrors((prev) => {
                                        const next = { ...prev };
                                        delete next[`friend_name_${idx}`];
                                        return next;
                                      });
                                    }}
                                    className={`sketch-input w-full text-sm ${stepErrors[`friend_name_${idx}`] ? "border-accent-500" : ""}`}
                                    placeholder="اسم الصديق"
                                    aria-label={`اسم صديق ${idx + 1}`}
                                    aria-invalid={
                                      !!stepErrors[`friend_name_${idx}`]
                                    }
                                  />
                                  {stepErrors[`friend_name_${idx}`] && (
                                    <p
                                      role="alert"
                                      className="text-[10px] text-red-500 mt-0.5"
                                    >
                                      {stepErrors[`friend_name_${idx}`]}
                                    </p>
                                  )}
                                </div>
                                <div className="sm:w-40">
                                  <input
                                    type="tel"
                                    value={friend.phone}
                                    onChange={(e) => {
                                      const newFriends = [...formData.friends];
                                      newFriends[idx].phone = e.target.value;
                                      setFormData((prev) => ({
                                        ...prev,
                                        friends: newFriends,
                                      }));
                                      setStepErrors((prev) => {
                                        const next = { ...prev };
                                        delete next[`friend_phone_${idx}`];
                                        return next;
                                      });
                                    }}
                                    className={`sketch-input w-full text-sm ${stepErrors[`friend_phone_${idx}`] ? "border-accent-500" : ""}`}
                                    placeholder="رقم الهاتف"
                                    dir="ltr"
                                    aria-label={`رقم هاتف صديق ${idx + 1}`}
                                    aria-invalid={
                                      !!stepErrors[`friend_phone_${idx}`]
                                    }
                                  />
                                  {stepErrors[`friend_phone_${idx}`] && (
                                    <p
                                      role="alert"
                                      className="text-[10px] text-red-500 mt-0.5"
                                    >
                                      {stepErrors[`friend_phone_${idx}`]}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                          {formData.friends.length < 5 && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  friends: [
                                    ...prev.friends,
                                    { name: "", phone: "" },
                                  ],
                                }));
                                setStepErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.friends;
                                  return next;
                                });
                              }}
                              className="sketch-button-secondary py-2 px-4 text-sm flex items-center gap-2"
                            >
                              <Plus className="w-4 h-4" />
                              أضف صديق
                            </button>
                          )}
                        </div>
                      )}

                      {formData.courseType &&
                        (isOneTimeCourse || formData.packageDuration) && (
                          <div className="sketch-frame bg-primary-50 border-primary-200 p-4">
                            <div className="flex items-center justify-between">
                              <span className="text-sketch-pencil text-sm">
                                {isOneTimeCourse ? "السعر" : "المبلغ المبدئي"}
                              </span>
                              <div>
                                <span className="text-2xl font-bold text-primary-600">
                                  {formatPrice(calculatePrice())}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="sketch-button-secondary py-3 px-3 sm:px-5 flex items-center justify-center gap-1.5 text-sm"
                        >
                          <ChevronRight className="w-4 h-4" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={{ y: -2 }}
                          type="button"
                          onClick={nextStep}
                          disabled={
                            !isOneTimeCourse && !formData.packageDuration
                          }
                          className={`flex-1 sketch-button py-3.5 text-base font-bold ${!isOneTimeCourse && !formData.packageDuration ? "opacity-60" : ""}`}
                        >
                          <span className="flex items-center justify-center gap-2">
                            التالي
                            <ChevronLeft className="w-5 h-5" />
                          </span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {((currentStep === 5 && !condensedMode && !assessmentDirectMode) ||
                    (currentStep === 4 && condensedMode) ||
                    (currentStep === 2 && assessmentDirectMode)) && (
                    <motion.div
                      key="step5"
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                    >
                      {isMarketingOnlyCenter ? (
                        <div className="space-y-5">
                          <div className="sketch-card p-5 sm:p-6 text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                              {selectedCenter?.logoUrl ? (
                                <img src={selectedCenter.logoUrl} alt="" className="w-full h-full object-cover rounded-2xl" />
                              ) : (
                                <Building className="w-8 h-8 text-blue-500" />
                              )}
                            </div>
                            <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">
                              التسجيل يتم مباشرة مع {selectedCenter?.nameAr || "المركز"}
                            </h2>
                            <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-5 leading-relaxed max-w-md mx-auto">
                              هذه الدورة يقدّمها مركز شريك يتولّى التسجيل والدفع بنفسه. تواصل معهم الآن لإتمام حجزك والاستفسار عن المواعيد والأسعار.
                            </p>
                            <div className="space-y-2.5 max-w-sm mx-auto text-right">
                              {centerLeadWhatsapp && (
                                <a
                                  href={`https://wa.me/${String(centerLeadWhatsapp).replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`مرحباً، أرغب بالتسجيل في دورة ${selectedCourseData?.label || ""}`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => recordCenterLead("whatsapp")}
                                  className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-bold transition-colors"
                                >
                                  <MessageCircle className="w-5 h-5" /> تواصل عبر واتساب
                                </a>
                              )}
                              {centerLeadPhone && (
                                <a
                                  href={`tel:${centerLeadPhone}`}
                                  onClick={() => recordCenterLead("phone")}
                                  className="flex items-center justify-center gap-2 w-full bg-primary-500 hover:bg-primary-600 text-white py-3 rounded-xl font-bold transition-colors"
                                >
                                  <Phone className="w-5 h-5" /> اتصل بالمركز
                                </a>
                              )}
                              {centerLeadEmail && (
                                <a
                                  href={`mailto:${centerLeadEmail}?subject=${encodeURIComponent(`استفسار عن دورة ${selectedCourseData?.label || ""}`)}`}
                                  onClick={() => recordCenterLead("email")}
                                  className="flex items-center justify-center gap-2 w-full sketch-button-secondary py-3 font-bold"
                                >
                                  <Mail className="w-5 h-5" /> راسل المركز بالبريد
                                </a>
                              )}
                              {!centerLeadWhatsapp && !centerLeadPhone && !centerLeadEmail && (
                                <p className="text-sm text-sketch-pencil dark:text-gray-400 py-2">
                                  لا تتوفر بيانات تواصل للمركز حالياً.
                                </p>
                              )}
                            </div>
                            {selectedCenter?.slug && (
                              <Link
                                to={`/centers/${selectedCenter.slug}`}
                                className="inline-flex items-center gap-1.5 mt-5 text-sm text-primary-600 dark:text-primary-400 hover:underline"
                              >
                                صفحة المركز الكاملة <ChevronLeft className="w-4 h-4" />
                              </Link>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={prevStep}
                            className="sketch-button-secondary py-3 px-5 flex items-center justify-center gap-2 text-sm w-full sm:w-auto"
                          >
                            <ChevronRight className="w-4 h-4" /> العودة لاختيار دورة أخرى
                          </button>
                        </div>
                      ) : (
                      <form onSubmit={handleFullSubmit} className="space-y-5">
                        {formData.couponApplied ? (
                          <div className="flex items-center justify-between bg-success-100 sketch-border-sm border-success-400 p-3">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-5 h-5 text-success-500" />
                              <span className="font-bold text-success-700 text-sm">
                                {formData.couponCode} — خصم{" "}
                                {formData.couponDiscountType === "fixed"
                                  ? `$${formData.couponDiscount}`
                                  : `${formData.couponDiscount}%`}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                removeSavedCoupon();
                                setAutoCoupon(null);
                                setFormData((prev) => ({
                                  ...prev,
                                  couponCode: "",
                                  couponApplied: false,
                                  couponDiscount: 0,
                                  couponDiscountType: "percentage",
                                }));
                              }}
                              className="text-accent-500 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="sketch-border-sm p-3 bg-gold-50 border-gold-300">
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={formData.couponCode}
                                  onChange={(e) => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      couponCode: e.target.value,
                                    }));
                                    setCouponError("");
                                  }}
                                  placeholder="كود الخصم"
                                  className="flex-1 sketch-input text-sm"
                                  dir="ltr"
                                />
                                <button
                                  type="button"
                                  onClick={applyCoupon}
                                  disabled={!formData.couponCode}
                                  className="px-4 py-2 sketch-button bg-gold-500 border-gold-700 text-sm disabled:opacity-50"
                                >
                                  تطبيق
                                </button>
                              </div>
                              {couponError && (
                                <p className="text-xs text-accent-600 mt-1.5">
                                  {couponError}
                                </p>
                              )}
                            </div>

                            {availableCoupons.length > 0 && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowOffersDrawer(!showOffersDrawer)
                                  }
                                  className="w-full flex items-center justify-between px-3 py-2.5 sketch-border-sm bg-gradient-to-l from-gold-50 to-primary-50 border-gold-300 hover:from-gold-100 hover:to-primary-100 transition-colors"
                                >
                                  <div className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-gold-500" />
                                    <span className="text-sm font-bold text-sketch-ink">
                                      العروض المتاحة
                                    </span>
                                    <span className="bg-gold-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                      {availableCoupons.length}
                                    </span>
                                  </div>
                                  <ChevronLeft
                                    className={`w-4 h-4 text-sketch-pencil transition-transform ${showOffersDrawer ? "rotate-90" : "-rotate-90"}`}
                                  />
                                </button>

                                <AnimatePresence>
                                  {showOffersDrawer && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="overflow-hidden"
                                    >
                                      <div className="pt-2 space-y-2">
                                        {availableCoupons
                                          .filter(
                                            (c) =>
                                              c.code !== formData.couponCode,
                                          )
                                          .map((offer) => (
                                            <motion.button
                                              key={offer.code}
                                              type="button"
                                              whileHover={{ scale: 1.01 }}
                                              whileTap={{ scale: 0.98 }}
                                              onClick={async () => {
                                                try {
                                                  const res = await fetch(
                                                    `/api/coupons/validate/${encodeURIComponent(offer.code)}`,
                                                  );
                                                  const data = await res.json();
                                                  if (
                                                    data.valid &&
                                                    data.coupon
                                                  ) {
                                                    trackCouponEvent(data.coupon.code, 'code_applied');
                                                    setFormData((prev) => ({
                                                      ...prev,
                                                      couponCode:
                                                        data.coupon.code,
                                                      couponApplied: true,
                                                      couponDiscount:
                                                        data.coupon
                                                          .discountValue,
                                                      couponDiscountType:
                                                        data.coupon
                                                          .discountType ||
                                                        "percentage",
                                                    }));
                                                    setShowOffersDrawer(false);
                                                    setCouponError("");
                                                  } else {
                                                    setCouponError(
                                                      data.message ||
                                                        "هذا العرض لم يعد متاحاً",
                                                    );
                                                    setAvailableCoupons(
                                                      (prev) =>
                                                        prev.filter(
                                                          (c) =>
                                                            c.code !==
                                                            offer.code,
                                                        ),
                                                    );
                                                  }
                                                } catch {
                                                  setCouponError(
                                                    "حدث خطأ، حاول مرة أخرى",
                                                  );
                                                }
                                              }}
                                              className="w-full flex items-center gap-3 p-3 sketch-border-sm bg-white hover:bg-gold-50 transition-colors text-right"
                                            >
                                              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg flex items-center justify-center shadow-sm">
                                                <span className="text-white font-black text-sm">
                                                  {offer.discountType ===
                                                  "percentage"
                                                    ? `${offer.discountValue}%`
                                                    : `$${offer.discountValue}`}
                                                </span>
                                              </div>
                                              <div className="flex-1 min-w-0">
                                                <div className="font-bold text-sm text-sketch-ink truncate">
                                                  {offer.nameAr || offer.code}
                                                </div>
                                                {offer.descriptionAr && (
                                                  <div className="text-xs text-sketch-pencil truncate">
                                                    {offer.descriptionAr}
                                                  </div>
                                                )}
                                                <div className="flex items-center gap-2 mt-0.5">
                                                  <span className="text-[10px] font-mono text-primary-500 bg-primary-50 px-1.5 py-0.5 rounded">
                                                    {offer.code}
                                                  </span>
                                                  {offer.validUntil && (
                                                    <span className="text-[10px] text-sketch-pencil">
                                                      حتى{" "}
                                                      {new Date(
                                                        offer.validUntil,
                                                      ).toLocaleDateString(
                                                        "ar-EG",
                                                        {
                                                          month: "short",
                                                          day: "numeric",
                                                        },
                                                      )}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                              <div className="flex-shrink-0 text-xs font-bold text-primary-500">
                                                تطبيق
                                              </div>
                                            </motion.button>
                                          ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}
                          </div>
                        )}

                        {formData.wantsAssessment && (
                          <div className="flex items-center justify-between py-2.5 px-3 sketch-border-sm bg-primary-50 dark:bg-primary-900/20">
                            <div className="flex items-center gap-2">
                              <GraduationCap className="w-4 h-4 text-primary-500" />
                              <span className="text-sm text-sketch-ink dark:text-white font-medium">
                                حصة تحديد المستوى
                              </span>
                              <span className="text-[10px] text-sketch-pencil">
                                ({assessmentDurationMinutes} دقيقة)
                              </span>
                            </div>
                            {formData.trainerPreference === "now" &&
                            formData.courseType ? (
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-sketch-pencil line-through">
                                  {formatPrice(assessmentFeeAmount)}
                                </span>
                                <span className="text-sm font-bold text-success-600">
                                  مجانية ✓
                                </span>
                              </div>
                            ) : (
                              <span className="text-sm font-bold text-primary-600">
                                {formatPrice(assessmentFeeAmount)}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="sketch-frame bg-primary-500 text-white p-4 sm:p-5 border-sketch-ink">
                          {(() => {
                            const p = getOrderPricing();
                            const hasAnySavings = p.totalSavings > 0;
                            const originalTotal =
                              p.originalSubtotalAll + p.originalAssessmentFee;
                            return (
                              <>
                                <div className="space-y-1.5 text-sm mb-3 pb-3 border-b border-white/15">
                                  {isAssessmentOnly ? (
                                    <>
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <GraduationCap className="w-4 h-4 text-yellow-200" />
                                          <span className="text-white/90">
                                            جلسة تقييم المستوى ({assessmentDurationMinutes} دقيقة)
                                          </span>
                                        </div>
                                        <span className="text-white/90 font-medium">
                                          {formatPrice(p.originalAssessmentFee)}
                                        </span>
                                      </div>
                                      {p.couponDiscountAmount > 0 && (
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="text-yellow-200/80">
                                            كوبون {formData.couponCode} ({p.couponDiscountType === "fixed" ? formatPrice(p.couponDiscountValue) : `${p.couponDiscountValue}%`})
                                          </span>
                                          <span className="text-yellow-200/90">
                                            -{formatPrice(p.couponDiscountAmount)}
                                          </span>
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <div className="flex items-center justify-between">
                                        <span className="text-white/70">
                                          {p.courseLabel} × {p.months}{" "}
                                          {p.months === 1
                                            ? "شهر"
                                            : p.months === 2
                                              ? "شهرين"
                                              : "أشهر"}
                                          {p.participantCount > 1
                                            ? ` × ${p.participantCount} أشخاص`
                                            : ""}
                                        </span>
                                        <span className="text-white/90 font-medium">
                                          {formatPrice(p.originalSubtotalAll)}
                                        </span>
                                      </div>
                                      {p.platformDiscountAmount > 0 && (
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="text-yellow-200/80">
                                            خصم المنصة
                                          </span>
                                          <span className="text-yellow-200/90">
                                            -{formatPrice(p.platformDiscountAmount)}
                                          </span>
                                        </div>
                                      )}
                                      {p.friendsDiscountAmount > 0 && (
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="text-yellow-200/80">
                                            خصم الأصحاب ({p.friendsDiscountPercent}
                                            %)
                                          </span>
                                          <span className="text-yellow-200/90">
                                            -{formatPrice(p.friendsDiscountAmount)}
                                          </span>
                                        </div>
                                      )}
                                      {p.durationDiscountAmount > 0 && (
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="text-yellow-200/80">
                                            خصم المدة ({p.durationDiscountPercent}%)
                                          </span>
                                          <span className="text-yellow-200/90">
                                            -{formatPrice(p.durationDiscountAmount)}
                                          </span>
                                        </div>
                                      )}
                                      {p.couponDiscountAmount > 0 && (
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="text-yellow-200/80">
                                            كوبون {formData.couponCode} (
                                            {p.couponDiscountType === "fixed"
                                              ? formatPrice(p.couponDiscountValue)
                                              : `${p.couponDiscountValue}%`}
                                            )
                                          </span>
                                          <span className="text-yellow-200/90">
                                            -{formatPrice(p.couponDiscountAmount)}
                                          </span>
                                        </div>
                                      )}
                                      {p.assessmentFee > 0 && (
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="text-white/70">
                                            حصة تحديد المستوى
                                          </span>
                                          <span className="text-white/90">
                                            +{formatPrice(p.assessmentFee)}
                                          </span>
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-white/80">
                                    المبلغ الإجمالي
                                  </span>
                                  <div className="flex items-center gap-2">
                                    {hasAnySavings &&
                                      originalTotal > p.finalTotal && (
                                        <span className="text-white/50 line-through text-lg">
                                          {formatPrice(originalTotal)}
                                        </span>
                                      )}
                                    <div>
                                      <span className="text-3xl font-bold">
                                        {formatPrice(p.finalTotal)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                {hasAnySavings && (
                                  <div className="mt-2 pt-2 border-t border-white/20 flex items-center justify-between">
                                    <span className="text-white/70 text-xs">
                                      وفّرت
                                    </span>
                                    <span className="text-sm font-bold text-yellow-300">
                                      {formatPrice(p.totalSavings)}
                                    </span>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-sketch-ink mb-3">
                            طريقة الدفع
                          </label>
                          <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            {paymentMethods.map((method) => (
                              <button
                                key={method.id}
                                type="button"
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    paymentMethod: method.id,
                                    receiptImage: null,
                                  }));
                                  setReceiptPreview(null);
                                  if (fileInputRef.current)
                                    fileInputRef.current.value = "";
                                }}
                                className={`relative option-sketch flex items-center gap-3 p-3 ${formData.paymentMethod === method.id ? "selected" : ""} ${method.recommended ? "border-success-400 bg-success-50" : ""}`}
                              >
                                {method.recommended && (
                                  <span className="absolute -top-2 right-2 bg-success-500 text-white text-[9px] px-2 py-0.5 sketch-border-sm border-success-600">
                                    الأفضل ✓
                                  </span>
                                )}
                                <method.icon
                                  className={`w-5 h-5 flex-shrink-0 ${method.recommended ? "text-success-600" : "text-primary-600"}`}
                                />
                                <div className="text-right">
                                  <p className="font-bold text-sm text-sketch-ink">
                                    {method.label}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <AnimatePresence mode="wait">
                          {selectedMethodData && isManualPayment && (
                            <motion.div
                              key={`details-${formData.paymentMethod}`}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="sketch-border-sm border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10 p-3 sm:p-4 space-y-3 sm:space-y-4">
                                <div className="flex items-center gap-2 mb-1">
                                  <selectedMethodData.icon className="w-5 h-5 text-primary-600" />
                                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white">
                                    معلومات {selectedMethodData.label}
                                  </h4>
                                </div>

                                {formData.paymentMethod === "cliq" &&
                                  selectedMethodData.cliqAlias && (
                                    <div className="flex items-center justify-between bg-white dark:bg-dark-700 sketch-border-sm p-3">
                                      <div>
                                        <p className="text-[10px] text-sketch-pencil mb-0.5">
                                          الاسم المستعار (Alias)
                                        </p>
                                        <p
                                          className="font-bold text-lg text-primary-600 dark:text-primary-400 tracking-wider"
                                          dir="ltr"
                                        >
                                          {selectedMethodData.cliqAlias}
                                        </p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          copyToClipboard(
                                            selectedMethodData.cliqAlias,
                                            "cliq",
                                          )
                                        }
                                        className="p-2 sketch-border-sm hover:bg-primary-50 transition-colors"
                                        aria-label="نسخ الاسم المستعار"
                                        title="نسخ"
                                      >
                                        {copiedField === "cliq" ? (
                                          <Check className="w-4 h-4 text-success-500" />
                                        ) : (
                                          <Copy className="w-4 h-4 text-primary-500" />
                                        )}
                                      </button>
                                    </div>
                                  )}

                                {formData.paymentMethod === "wallet" &&
                                  selectedMethodData.walletNumber && (
                                    <div className="flex items-center justify-between bg-white dark:bg-dark-700 sketch-border-sm p-3">
                                      <div>
                                        <p className="text-[10px] text-sketch-pencil mb-0.5">
                                          رقم المحفظة
                                        </p>
                                        <p
                                          className="font-bold text-lg text-primary-600 dark:text-primary-400 tracking-wider"
                                          dir="ltr"
                                        >
                                          {selectedMethodData.walletNumber}
                                        </p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          copyToClipboard(
                                            selectedMethodData.walletNumber,
                                            "wallet",
                                          )
                                        }
                                        className="p-2 sketch-border-sm hover:bg-primary-50 transition-colors"
                                        aria-label="نسخ رقم المحفظة"
                                        title="نسخ"
                                      >
                                        {copiedField === "wallet" ? (
                                          <Check className="w-4 h-4 text-success-500" />
                                        ) : (
                                          <Copy className="w-4 h-4 text-primary-500" />
                                        )}
                                      </button>
                                    </div>
                                  )}

                                {selectedMethodData.accountName && (
                                  <div className="text-xs text-sketch-pencil">
                                    <span className="font-medium">
                                      اسم الحساب:
                                    </span>{" "}
                                    {selectedMethodData.accountName}
                                  </div>
                                )}

                                {selectedMethodData.instructions && (
                                  <p className="text-xs text-sketch-pencil leading-relaxed">
                                    {selectedMethodData.instructions}
                                  </p>
                                )}

                                {selectedMethodData.processingTime && (
                                  <div className="flex items-center gap-1.5 text-[10px] text-sketch-pencil">
                                    <Clock className="w-3 h-3 flex-shrink-0" />
                                    <span>
                                      وقت المعالجة:{" "}
                                      {selectedMethodData.processingTime}
                                    </span>
                                  </div>
                                )}

                                <div>
                                  <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
                                    <Upload className="w-4 h-4 inline-block ml-1.5" />
                                    ارفق صورة الإيصال
                                  </label>
                                  <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,application/pdf"
                                    onChange={handleReceiptSelect}
                                    className="hidden"
                                  />

                                  {formData.receiptImage ? (
                                    <div className="sketch-border-sm bg-white dark:bg-dark-700 p-3">
                                      <div className="flex items-center gap-3">
                                        {receiptPreview ? (
                                          <img
                                            src={receiptPreview}
                                            alt="معاينة الإيصال"
                                            className="w-16 h-16 object-cover sketch-border-sm flex-shrink-0"
                                          />
                                        ) : (
                                          <div className="w-16 h-16 bg-primary-50 sketch-border-sm flex items-center justify-center flex-shrink-0">
                                            <FileText className="w-6 h-6 text-primary-500" />
                                          </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-medium text-sketch-ink dark:text-white truncate">
                                            {formData.receiptImage.name}
                                          </p>
                                          <p className="text-[10px] text-sketch-pencil">
                                            {(
                                              formData.receiptImage.size / 1024
                                            ).toFixed(0)}{" "}
                                            KB
                                          </p>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={removeReceipt}
                                          className="p-1.5 text-accent-500 hover:bg-accent-50 rounded flex-shrink-0"
                                          aria-label="حذف الإيصال"
                                          title="حذف"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        fileInputRef.current?.click()
                                      }
                                      className="w-full border-2 border-dashed border-primary-300 dark:border-primary-700 hover:border-primary-400 dark:hover:border-primary-600 bg-white/50 dark:bg-dark-700/50 p-4 sm:p-5 text-center transition-colors group cursor-pointer sketch-border-sm"
                                    >
                                      <div className="flex flex-col items-center gap-2">
                                        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                          <Image className="w-5 h-5 text-primary-500" />
                                        </div>
                                        <p className="text-sm font-medium text-sketch-ink dark:text-white">
                                          اضغط لرفع صورة الإيصال
                                        </p>
                                        <p className="text-[10px] text-sketch-pencil">
                                          JPG, PNG أو PDF — حد أقصى 5 ميجابايت
                                        </p>
                                      </div>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}

                          {selectedMethodData && isBankTransfer && (
                            <motion.div
                              key="details-bank"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="sketch-border-sm border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10 p-4 sm:p-5 text-center space-y-3">
                                <div className="w-12 h-12 mx-auto bg-primary-100 dark:bg-primary-900/30 sketch-border-sm rounded-full flex items-center justify-center">
                                  <Building className="w-6 h-6 text-primary-600" />
                                </div>
                                <h4 className="font-bold text-sm text-sketch-ink dark:text-white">
                                  تواصل معنا لنزوّدك بمعلومات الحساب البنكي
                                </h4>
                                <p className="text-xs text-sketch-pencil leading-relaxed">
                                  سنرسل لك تفاصيل الحساب البنكي عبر واتساب
                                  لإتمام التحويل
                                </p>
                                <a
                                  href={whatsappBankUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label="تواصل عبر واتساب للحصول على معلومات الحساب البنكي - يفتح في نافذة جديدة"
                                  className="inline-flex items-center gap-2 bg-success-500 text-white px-5 py-2.5 sketch-border-sm border-success-600 hover:bg-success-600 transition-colors font-bold text-sm"
                                >
                                  <MessageCircle
                                    className="w-4 h-4"
                                    aria-hidden="true"
                                  />
                                  تواصل عبر واتساب
                                </a>
                                {selectedMethodData.processingTime && (
                                  <p className="text-[10px] text-sketch-pencil flex items-center justify-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    وقت المعالجة:{" "}
                                    {selectedMethodData.processingTime}
                                  </p>
                                )}
                              </div>
                            </motion.div>
                          )}

                          {isPaypal && (
                            <motion.div
                              key="details-paypal"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="sketch-border-sm border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10 p-4 sm:p-5 text-center space-y-4">
                                <div className="w-14 h-14 mx-auto bg-[#003087] rounded-2xl flex items-center justify-center shadow-md">
                                  <span className="text-white font-black text-lg tracking-tight">PP</span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-1">
                                    الدفع عبر باي بال
                                  </h4>
                                  <p className="text-xs text-sketch-pencil leading-relaxed">
                                    ستتم إعادة توجيهك إلى باي بال لإتمام الدفع بأمان
                                  </p>
                                </div>

                                {paypalProcessing ? (
                                  <div className="flex flex-col items-center gap-3 py-4">
                                    <div className="w-8 h-8 border-3 border-[#003087] border-t-transparent rounded-full animate-spin" />
                                    <p className="text-sm font-bold text-[#003087]">جارٍ معالجة الدفع...</p>
                                  </div>
                                ) : paypalLoadError ? (
                                  <div className="flex flex-col items-center gap-3 py-4">
                                    <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                                      <X className="w-5 h-5 text-red-500" />
                                    </div>
                                    <p className="text-xs text-red-500 font-medium text-center">
                                      فشل في تحميل باي بال. تأكد من اتصالك بالإنترنت.
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        paypalInitializedRef.current = false;
                                        loadPayPalSDKFn();
                                      }}
                                      className="px-4 py-2 bg-[#0070ba] hover:bg-[#003087] text-white text-xs font-bold rounded-lg transition-colors"
                                    >
                                      إعادة المحاولة
                                    </button>
                                  </div>
                                ) : !paypalReady ? (
                                  <div className="flex flex-col items-center gap-3 py-4">
                                    <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                                    <p className="text-xs text-sketch-pencil">جارٍ تحميل باي بال...</p>
                                  </div>
                                ) : (
                                  <div ref={paypalButtonRef}>
                                    <button
                                      type="button"
                                      id="paypal-checkout-btn"
                                      className="w-full bg-[#0070ba] hover:bg-[#003087] text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                                      disabled={!acceptTerms}
                                    >
                                      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                                        <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788.06-.26.76-4.852.816-5.09a.932.932 0 0 1 .923-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.777-4.471z"/>
                                      </svg>
                                      {!acceptTerms ? "وافق على الشروط أولاً" : "ادفع عبر PayPal"}
                                    </button>
                                  </div>
                                )}

                                <div className="flex items-center justify-center gap-2 text-[10px] text-sketch-pencil">
                                  <ShieldCheck className="w-3 h-3 text-success-500" />
                                  <span>دفع آمن ومحمي عبر باي بال</span>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="relative overflow-hidden sketch-border-sm border-success-200 dark:border-success-800 bg-gradient-to-br from-success-50 via-emerald-50/50 to-teal-50/30 dark:from-success-900/20 dark:via-emerald-900/10 dark:to-teal-900/5 p-4">
                          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-success-400 via-emerald-400 to-teal-400"></div>
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success-400 to-emerald-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                              <ShieldCheck className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-bold text-success-700 dark:text-success-400 mb-1">
                                ضمان استرجاع الأموال خلال 7 أيام
                              </h4>
                              <p className="text-xs text-sketch-pencil dark:text-gray-400 leading-relaxed">
                                جودة التعلّم أولاً — إذا لم تناسبك التجربة،
                                استرجع أموالك بالكامل خلال 7 أيام. بدون أسئلة،
                                بدون تعقيد.
                              </p>
                              <p className="text-[10px] text-sketch-pencil/70 dark:text-gray-500 mt-1.5">
                                * يسري الضمان في حال عدم إكمال أكثر من 3 جلسات
                                مباشرة من الدورة.
                              </p>
                            </div>
                          </div>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer p-3 sketch-card hover:shadow-sketch-lg transition-all">
                          <input
                            type="checkbox"
                            checked={acceptTerms}
                            onChange={(e) => setAcceptTerms(e.target.checked)}
                            className="w-5 h-5 mt-0.5"
                          />
                          <span className="text-sm text-sketch-ink">
                            أوافق على{" "}
                            <Link
                              to="/terms"
                              className="text-primary-500 underline font-bold"
                            >
                              الشروط
                            </Link>{" "}
                            و
                            <Link
                              to="/privacy"
                              className="text-primary-500 underline font-bold"
                            >
                              سياسة الخصوصية
                            </Link>
                          </span>
                        </label>

                        <div className="flex gap-2 sm:gap-3">
                          <button
                            type="button"
                            onClick={prevStep}
                            className="sketch-button-secondary py-3 px-3 sm:px-5 flex items-center justify-center gap-1.5 sm:gap-2 text-sm"
                          >
                            <ChevronRight className="w-4 h-4" /> السابق
                          </button>
                          {!isPaypal && (
                            <motion.button
                              whileHover={
                                formData.paymentMethod && acceptTerms
                                  ? { y: -2 }
                                  : {}
                              }
                              type="submit"
                              disabled={
                                !formData.paymentMethod ||
                                !acceptTerms ||
                                isLoading
                              }
                              className="flex-1 sketch-button-success py-3.5 font-bold disabled:opacity-50"
                            >
                              {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                              ) : (
                                <span className="flex items-center justify-center gap-2">
                                  {isBankTransfer
                                    ? "تأكيد التسجيل"
                                    : isManualPayment
                                      ? "تأكيد وإرسال الإيصال"
                                      : "تأكيد والدفع"}
                                  <Lock className="w-4 h-4" />
                                </span>
                              )}
                            </motion.button>
                          )}
                        </div>
                      </form>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <AnimatePresence>
                {showCourseDetails &&
                  (() => {
                    const course = courseTypes.find(
                      (c) => c.id === showCourseDetails,
                    );
                    if (!course) return null;
                    return (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                        onClick={() => setShowCourseDetails(null)}
                      >
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 20 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 20 }}
                          role="dialog"
                          aria-modal="true"
                          className="bg-white dark:bg-gray-800 sketch-card p-6 shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                                <course.icon className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <h3 className="font-bold text-lg text-sketch-ink dark:text-white">
                                  {course.label}
                                </h3>
                                <p className="text-sm text-sketch-pencil">
                                  {course.desc}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowCourseDetails(null)}
                              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                            >
                              <X className="w-4 h-4 text-gray-500" />
                            </button>
                          </div>
                          <div className="flex items-center gap-4 mb-4 p-3 bg-primary-50 sketch-border-sm border-primary-200 rounded-xl">
                            <div className="text-center flex-1">
                              <div className="text-xl font-bold text-primary-600">
                                {course.sessions}
                              </div>
                              <div className="text-xs text-sketch-pencil">
                                جلسة
                              </div>
                            </div>
                            <div className="w-px h-8 bg-primary-200"></div>
                            <div className="text-center flex-1">
                              <div className="text-xl font-bold text-primary-600">
                                {course.duration}
                              </div>
                              <div className="text-xs text-sketch-pencil">
                                دقيقة
                              </div>
                            </div>
                            <div className="w-px h-8 bg-primary-200"></div>
                            <div className="text-center flex-1">
                              <div className="flex flex-col items-center gap-0.5">
                                {(course as any).originalBasePrice &&
                                  (course as any).originalBasePrice >
                                    course.basePrice && (
                                    <span className="text-xs text-gray-400 line-through leading-none">
                                      {formatPrice(
                                        (course as any).originalBasePrice,
                                      )}
                                    </span>
                                  )}
                                <span className="text-xl font-bold text-primary-600">
                                  {formatPrice(course.basePrice)}
                                </span>
                              </div>
                              <div className="text-xs text-sketch-pencil">
                                {(course as any).pricingType === "one-time"
                                  ? "السعر"
                                  : "شهرياً"}
                              </div>
                            </div>
                          </div>
                          <ul className="space-y-2 mb-4">
                            {course.details.map(
                              (detail: string, idx: number) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2"
                                >
                                  <CheckCircle className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
                                  <span className="text-sm text-sketch-ink">
                                    {detail}
                                  </span>
                                </li>
                              ),
                            )}
                          </ul>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({
                                ...prev,
                                courseType: course.id,
                              }));
                              setShowCourseDetails(null);
                            }}
                            className="sketch-button w-full justify-center py-2.5"
                          >
                            <Check className="w-4 h-4" />
                            اختيار هذه الدورة
                          </button>
                        </motion.div>
                      </motion.div>
                    );
                  })()}
              </AnimatePresence>
            </div>
          </div>
        </main>
        <PublicFooter />
      </div>
    </div>
  );
};

export default Register;
