import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Eye,
  EyeOff,
  Users,
  Heart,
  DollarSign,
  Megaphone,
  Handshake,
  Package,
  Settings,
  TrendingUp,
  Target,
  Lightbulb,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Globe,
  Zap,
  Award,
  BarChart3,
  Shield,
  Rocket,
  CheckCircle2,
  ArrowUpRight,
  X,
  MapPin,
  Building2,
  PenTool,
  GraduationCap,
  Compass,
  LineChart,
  Flag,
  Crown,
  Star,
  Layers,
  FileText,
  MessageCircle,
  Calendar,
  Percent,
  Video,
  Mic,
  Share2,
  CircleDollarSign,
  BookOpen,
  PieChart,
  Camera,
  Monitor,
  Clapperboard,
  Trophy,
  Sparkles,
  Moon,
  Instagram,
  Youtube,
  Facebook,
  Phone,
  Hash,
  Flame,
  PartyPopper,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import Logo from "../components/ui/Logo";

interface CanvasBlock {
  id: string;
  title: string;
  titleEn: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  iconBg: string;
  description: string;
  items: { text: string; detail?: string }[];
  question: string;
}

export default function BusinessModel() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("bm_auth") === "true";
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [selectedBlock, setSelectedBlock] = useState<CanvasBlock | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "123") {
      setIsAuthenticated(true);
      sessionStorage.setItem("bm_auth", "true");
      setError("");
    } else {
      setError("كلمة المرور غير صحيحة");
    }
  };

  const scrollToCanvas = () => {
    canvasRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const canvasBlocks: CanvasBlock[] = [
    {
      id: "partners",
      title: "الشراكات الرئيسية",
      titleEn: "Key Partners",
      icon: <Handshake className="w-5 h-5" />,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      borderColor: "border-purple-200 dark:border-purple-800/50",
      iconBg: "bg-purple-100 dark:bg-purple-800/40",
      description: "الجهات والمؤسسات التي نتعاون معها لتحقيق أهداف المنصة وتقديم أفضل تجربة تعليمية ممكنة.",
      question: "مَن هم الشركاء الذين نحتاجهم لإنجاح المنصة؟",
      items: [
        { text: "مدربون ومعلمون معتمدون", detail: "فريق من المدربين المتخصصين في تعليم الإنجليزية للناطقين بالعربية، حاصلين على شهادات CELTA و TESOL" },
        { text: "بوابات الدفع الإلكتروني", detail: "شراكات مع فوري، بايبال، سترايب لتوفير خيارات دفع مرنة تناسب جميع البلدان العربية" },
        { text: "مؤسسات تعليمية وأكاديمية", detail: "تعاون مع جامعات ومراكز تدريب لاعتماد الشهادات وتطوير المناهج" },
        { text: "مزودو خدمات سحابية", detail: "شراكة تقنية لضمان أداء عالي وموثوقية في الاستضافة وتخزين المحتوى" },
        { text: "مؤثرون في مجال التعليم", detail: "شراكات تسويقية مع صناع محتوى تعليمي على يوتيوب وإنستغرام وتيك توك" },
        { text: "ناشرون ومؤلفون", detail: "تعاون مع ناشرين لتوفير كتب ومواد تعليمية حصرية على المنصة" },
      ],
    },
    {
      id: "activities",
      title: "الأنشطة الرئيسية",
      titleEn: "Key Activities",
      icon: <Settings className="w-5 h-5" />,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      borderColor: "border-blue-200 dark:border-blue-800/50",
      iconBg: "bg-blue-100 dark:bg-blue-800/40",
      description: "العمليات والأنشطة الأساسية التي نقوم بها يومياً لتحقيق القيمة المقدمة وضمان استمرارية المنصة.",
      question: "ما الأنشطة التي يجب أن نقوم بها لتقديم القيمة؟",
      items: [
        { text: "تطوير المحتوى التعليمي التفاعلي", detail: "إنتاج دروس فيديو وصوت ونصوص مصممة خصيصاً للمتعلم العربي مع تمارين تفاعلية" },
        { text: "تصميم الاختبارات والتقييمات", detail: "بناء نظام اختبارات ذكي يقيّم مستوى الطالب ويقترح مسار التعلم المناسب" },
        { text: "تطوير وصيانة المنصة التقنية", detail: "تحسين مستمر لتجربة المستخدم والأداء والأمان على الموقع والتطبيق" },
        { text: "دعم الطلاب ومتابعتهم", detail: "فريق دعم فني وتعليمي يتابع تقدم كل طالب ويقدم المساعدة عبر الواتساب والبريد" },
        { text: "التسويق الرقمي واكتساب العملاء", detail: "حملات إعلانية مستهدفة وتسويق بالمحتوى لجذب طلاب جدد" },
        { text: "تحديث المناهج بشكل مستمر", detail: "مراجعة دورية للمحتوى وإضافة دروس جديدة بناءً على ملاحظات الطلاب واحتياجات السوق" },
      ],
    },
    {
      id: "value",
      title: "القيمة المقدمة",
      titleEn: "Value Proposition",
      icon: <Lightbulb className="w-5 h-5" />,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50 dark:bg-amber-900/20",
      borderColor: "border-amber-200 dark:border-amber-800/50",
      iconBg: "bg-amber-100 dark:bg-amber-800/40",
      description: "ما الذي يجعل منصتنا مختلفة ومميزة؟ هذا هو السبب الذي يجعل الطلاب يختاروننا بدلاً من أي منافس آخر.",
      question: "لماذا يختارنا الطالب بدلاً من المنافسين؟",
      items: [
        { text: "تعليم مصمم خصيصاً للعرب", detail: "المحتوى مبني على فهم عميق للتحديات التي يواجهها المتعلم العربي في تعلم الإنجليزية، مع أمثلة من الثقافة العربية" },
        { text: "منهج تفاعلي وممتع", detail: "نظام تعليمي يجمع بين الفيديو والصوت والألعاب والاختبارات لجعل التعلم ممتعاً وفعالاً" },
        { text: "نظام تحفيز بالنقاط والإنجازات", detail: "كل إنجاز يُكافأ بنقاط وشارات تحفّز الطالب على الاستمرار والتقدم" },
        { text: "شهادات معتمدة", detail: "شهادات إتمام للدورات يمكن مشاركتها على لينكد إن والسيرة الذاتية" },
        { text: "دعم مباشر من مدربين محترفين", detail: "إمكانية التواصل مع مدربين متخصصين للإجابة على الأسئلة وتقديم ملاحظات شخصية" },
        { text: "تعلم في أي وقت ومكان", detail: "الوصول للمحتوى من أي جهاز، مع إمكانية التعلم بالسرعة المناسبة لكل طالب" },
        { text: "أسعار مناسبة وخطط مرنة", detail: "اشتراكات شهرية وسنوية بأسعار تنافسية، مع خصومات للطلاب والمجموعات" },
      ],
    },
    {
      id: "relations",
      title: "العلاقة مع العملاء",
      titleEn: "Customer Relationships",
      icon: <Heart className="w-5 h-5" />,
      color: "text-pink-600 dark:text-pink-400",
      bgColor: "bg-pink-50 dark:bg-pink-900/20",
      borderColor: "border-pink-200 dark:border-pink-800/50",
      iconBg: "bg-pink-100 dark:bg-pink-800/40",
      description: "كيف نبني علاقة قوية ومستدامة مع طلابنا تجعلهم يعودون ويوصون بنا لغيرهم.",
      question: "كيف نحافظ على طلابنا ونزيد ولاءهم؟",
      items: [
        { text: "دعم شخصي عبر واتساب والبريد", detail: "فريق دعم سريع الاستجابة يتواصل مع الطلاب بلغتهم الأم ويفهم احتياجاتهم" },
        { text: "مجتمع تعليمي تفاعلي", detail: "مساحة اجتماعية للطلاب للتفاعل وممارسة الإنجليزية مع بعضهم البعض" },
        { text: "متابعة شخصية للتقدم", detail: "لوحة تحكم توضح تقدم الطالب مع تقارير أسبوعية وتوصيات مخصصة" },
        { text: "إشعارات وتذكيرات ذكية", detail: "تنبيهات ذكية تحفز الطالب على الاستمرار في التعلم وعدم الانقطاع" },
        { text: "برنامج ولاء ومكافآت", detail: "مكافآت على الإنجازات والإحالات، مع خصومات حصرية للطلاب المستمرين" },
        { text: "استطلاعات رأي دورية", detail: "الاستماع لملاحظات الطلاب وتحسين المنصة بناءً على آرائهم" },
      ],
    },
    {
      id: "segments",
      title: "شرائح العملاء",
      titleEn: "Customer Segments",
      icon: <Users className="w-5 h-5" />,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      borderColor: "border-green-200 dark:border-green-800/50",
      iconBg: "bg-green-100 dark:bg-green-800/40",
      description: "الفئات المستهدفة التي نسعى لخدمتها وتلبية احتياجاتها التعليمية.",
      question: "مَن هم عملاؤنا المستهدفون؟",
      items: [
        { text: "شباب عرب (18-35 سنة)", detail: "الفئة الأساسية: طلاب جامعيون وخريجون جدد يسعون لتطوير مهاراتهم في الإنجليزية" },
        { text: "موظفون يحتاجون إنجليزي أعمال", detail: "محترفون يريدون تحسين لغتهم الإنجليزية للتقدم في مسيرتهم المهنية" },
        { text: "طلاب اختبارات IELTS و TOEFL", detail: "متقدمون لاختبارات اللغة الدولية يحتاجون تحضيراً مكثفاً ومنهجياً" },
        { text: "أولياء أمور لتعليم أطفالهم", detail: "أمهات وآباء يبحثون عن منصة آمنة وممتعة لتعليم أطفالهم الإنجليزية" },
        { text: "مغتربون عرب", detail: "عرب مقيمون في دول أجنبية يحتاجون تحسين لغتهم الإنجليزية للتكيف" },
        { text: "شركات ومؤسسات (B2B)", detail: "مؤسسات تريد تدريب موظفيها على الإنجليزية ضمن باقات تدريب جماعية" },
      ],
    },
    {
      id: "resources",
      title: "الموارد الرئيسية",
      titleEn: "Key Resources",
      icon: <Package className="w-5 h-5" />,
      color: "text-teal-600 dark:text-teal-400",
      bgColor: "bg-teal-50 dark:bg-teal-900/20",
      borderColor: "border-teal-200 dark:border-teal-800/50",
      iconBg: "bg-teal-100 dark:bg-teal-800/40",
      description: "الأصول والموارد الأساسية التي تعتمد عليها المنصة لتشغيل نموذج العمل بنجاح.",
      question: "ما الموارد التي نحتاجها لتشغيل المنصة؟",
      items: [
        { text: "فريق تطوير تقني متخصص", detail: "مطورون ومصممون يعملون على تطوير وصيانة المنصة بأحدث التقنيات" },
        { text: "محتوى تعليمي حصري", detail: "مكتبة ضخمة من الدروس والتمارين والاختبارات المصممة خصيصاً للمنصة" },
        { text: "فريق مدربين مؤهلين", detail: "مدربون حاصلون على شهادات معتمدة في تعليم الإنجليزية كلغة أجنبية" },
        { text: "بنية تحتية تقنية موثوقة", detail: "خوادم سحابية عالية الأداء مع نظام نسخ احتياطي وحماية بيانات" },
        { text: "قاعدة بيانات وتحليلات", detail: "نظام تحليلات متقدم لفهم سلوك الطلاب وتحسين تجربة التعلم" },
        { text: "العلامة التجارية والسمعة", detail: "هوية بصرية قوية وسمعة موثوقة في سوق التعليم الإلكتروني العربي" },
      ],
    },
    {
      id: "channels",
      title: "قنوات الوصول",
      titleEn: "Channels",
      icon: <Megaphone className="w-5 h-5" />,
      color: "text-indigo-600 dark:text-indigo-400",
      bgColor: "bg-indigo-50 dark:bg-indigo-900/20",
      borderColor: "border-indigo-200 dark:border-indigo-800/50",
      iconBg: "bg-indigo-100 dark:bg-indigo-800/40",
      description: "الوسائل والقنوات التي نستخدمها للوصول إلى الطلاب المستهدفين وتقديم خدماتنا لهم.",
      question: "كيف نصل إلى عملائنا؟",
      items: [
        { text: "الموقع الإلكتروني الرسمي", detail: "المنصة الرئيسية للتسجيل والتعلم والدفع، مصممة لتجربة مستخدم سلسة" },
        { text: "وسائل التواصل الاجتماعي", detail: "تواجد نشط على إنستغرام وفيسبوك وتيك توك ويوتيوب بمحتوى تعليمي جذاب" },
        { text: "إعلانات رقمية مستهدفة", detail: "حملات إعلانية على جوجل وفيسبوك وإنستغرام تستهدف الفئات المناسبة" },
        { text: "التسويق بالمحتوى", detail: "مدونة تعليمية وفيديوهات مجانية تقدم قيمة حقيقية وتجذب طلاب جدد" },
        { text: "التسويق عبر البريد والواتساب", detail: "حملات بريد إلكتروني ورسائل واتساب ذكية للتواصل مع الطلاب المحتملين" },
        { text: "شراكات مع مؤثرين", detail: "تعاون مع صناع محتوى تعليمي لتوصيل المنصة لجمهور أوسع" },
        { text: "برنامج إحالة", detail: "نظام مكافآت يشجع الطلاب الحاليين على دعوة أصدقائهم" },
      ],
    },
    {
      id: "costs",
      title: "هيكل التكاليف",
      titleEn: "Cost Structure",
      icon: <TrendingUp className="w-5 h-5" />,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-50 dark:bg-red-900/20",
      borderColor: "border-red-200 dark:border-red-800/50",
      iconBg: "bg-red-100 dark:bg-red-800/40",
      description: "جميع التكاليف والنفقات المرتبطة بتشغيل المنصة وتقديم الخدمات التعليمية.",
      question: "ما هي أهم التكاليف في نموذج عملنا؟",
      items: [
        { text: "رواتب فريق التطوير والمدربين", detail: "أكبر بند في التكاليف: رواتب المطورين والمصممين والمدربين وفريق الدعم" },
        { text: "إنتاج المحتوى التعليمي", detail: "تكاليف تصوير الفيديو وتسجيل الصوت وتصميم التمارين التفاعلية" },
        { text: "البنية التحتية التقنية", detail: "تكاليف الاستضافة السحابية والنطاقات والأمان والنسخ الاحتياطي" },
        { text: "التسويق والإعلانات", detail: "ميزانية الحملات الإعلانية الرقمية والتسويق بالمحتوى والشراكات" },
        { text: "رسوم بوابات الدفع", detail: "عمولات تُدفع لمزودي خدمات الدفع على كل معاملة مالية" },
        { text: "أدوات وبرمجيات تشغيلية", detail: "اشتراكات في أدوات إدارة المشاريع والتحليلات والبريد الإلكتروني" },
      ],
    },
    {
      id: "revenue",
      title: "مصادر الإيرادات",
      titleEn: "Revenue Streams",
      icon: <DollarSign className="w-5 h-5" />,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
      borderColor: "border-emerald-200 dark:border-emerald-800/50",
      iconBg: "bg-emerald-100 dark:bg-emerald-800/40",
      description: "الطرق التي نحقق من خلالها الإيرادات لضمان استدامة المنصة ونموها المستمر.",
      question: "كيف نحقق الأرباح من المنصة؟",
      items: [
        { text: "اشتراكات شهرية وسنوية", detail: "خطط اشتراك مرنة: أساسية (وصول محدود)، متقدمة (وصول كامل)، بريميوم (مع مدرب خاص)" },
        { text: "بيع دورات فردية", detail: "دورات متخصصة يمكن شراؤها بشكل منفرد مثل IELTS أو إنجليزي أعمال" },
        { text: "باقات تدريب للشركات (B2B)", detail: "باقات مخصصة للشركات لتدريب موظفيها بأسعار جماعية وتقارير تقدم" },
        { text: "رسوم الاختبارات والشهادات", detail: "رسوم رمزية لإصدار شهادات إتمام معتمدة بعد اجتياز الاختبارات" },
        { text: "كتب إلكترونية ومواد مدفوعة", detail: "كتب ومراجع تعليمية حصرية متاحة للشراء كمواد إضافية" },
        { text: "عمولات شراكات المدربين", detail: "نسبة من إيرادات المدربين المستقلين الذين يقدمون دوراتهم عبر المنصة" },
      ],
    },
  ];

  const importancePoints = [
    { icon: <Target className="w-6 h-6" />, title: "توجيه الاستراتيجية", text: "يساعد نموذج العمل في بناء استراتيجية شاملة توجه المنصة نحو النجاح من خلال تحديد جميع العناصر الأساسية من عملاء وإيرادات وتكاليف." },
    { icon: <BarChart3 className="w-6 h-6" />, title: "التخطيط المالي", text: "من خلال فهم هيكل التكاليف ومصادر الإيرادات، نستطيع إدارة مواردنا المالية بشكل أفضل وتجنب المخاطر المالية." },
    { icon: <Award className="w-6 h-6" />, title: "التميز التنافسي", text: "التركيز على القيمة المقدمة والشراكات يساعدنا في بناء ميزات تنافسية تجعل المنصة متميزة في سوق التعليم." },
    { icon: <Zap className="w-6 h-6" />, title: "التكيف السريع", text: "يمكننا تعديل استراتيجيتنا بسرعة لمواكبة التغيرات في السوق وتفضيلات الطلاب من خلال التقييم المستمر." },
  ];

  const c = (light: string, dark: string) => isDark ? dark : light;

  if (!isAuthenticated) {
    return (
      <div dir="rtl" className={`min-h-screen flex items-center justify-center font-cairo ${c("bg-gradient-to-br from-sky-50 via-white to-blue-50", "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900")}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`w-full max-w-md mx-4 p-8 rounded-2xl shadow-2xl backdrop-blur-sm ${c("bg-white/90 border border-gray-200/50", "bg-gray-800/80 border border-gray-700/50")}`}>
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${c("bg-primary-100", "bg-primary-500/20")}`}>
                <Lock className={`w-8 h-8 ${c("text-primary-600", "text-primary-400")}`} />
              </div>
            </div>
            <h1 className={`text-2xl font-bold mb-2 ${c("text-gray-900", "text-white")}`}>نموذج العمل التجاري</h1>
            <p className={`text-sm ${c("text-gray-500", "text-gray-400")}`}>أدخل كلمة المرور للوصول إلى نموذج العمل</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} placeholder="كلمة المرور" className={`w-full px-4 py-3 pr-4 pl-12 rounded-xl text-right outline-none transition-all ${c("bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-primary-500", "bg-gray-700/50 border border-gray-600 text-white placeholder:text-gray-400 focus:border-primary-500")} ${error ? "border-red-500" : ""}`} autoFocus />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className={`absolute left-3 top-1/2 -translate-y-1/2 ${c("text-gray-500 hover:text-gray-700", "text-gray-400 hover:text-gray-300")}`}>
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-500 text-sm text-center">{error}</motion.p>}
            <button type="submit" className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-primary-500/25">دخول</button>
          </form>
          <div className="mt-6 text-center">
            <Link to="/" className={`text-sm flex items-center justify-center gap-1 ${c("text-gray-500 hover:text-primary-600", "text-gray-400 hover:text-primary-400")} transition-colors`}>
              <ArrowLeft className="w-4 h-4" />العودة للموقع
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div dir="rtl" className={`min-h-screen font-cairo ${c("bg-gray-50", "bg-gray-900")}`}>
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b ${c("bg-white/90 border-gray-200", "bg-gray-900/90 border-gray-700/50")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <div className="hidden sm:block">
              <h1 className={`text-base font-bold ${c("text-gray-900", "text-white")}`}>نموذج العمل التجاري</h1>
              <p className={`text-xs ${c("text-gray-500", "text-gray-400")}`}>Business Model Canvas</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={scrollToCanvas} className="text-sm px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors font-medium">
              عرض النموذج
            </button>
            <Link to="/" className={`flex items-center gap-1 text-sm px-3 py-2 rounded-lg transition-colors ${c("text-gray-600 hover:bg-gray-100", "text-gray-300 hover:bg-gray-800")}`}>
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">العودة</span>
            </Link>
          </div>
        </div>
      </header>

      <section className={`relative overflow-hidden ${c("bg-gradient-to-bl from-primary-600 via-primary-700 to-blue-800", "bg-gradient-to-bl from-primary-800 via-gray-800 to-gray-900")}`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-blue-300/20 blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 relative">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Briefcase className="w-8 h-8 text-amber-300" />
              <span className="text-amber-200 text-sm font-medium tracking-wide">BUSINESS MODEL CANVAS</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold text-white mb-6 leading-tight">
              نموذج العمل التجاري
              <br />
              <span className="text-amber-300">لمنصة عربي مع إنجليزي</span>
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-8 leading-relaxed max-w-2xl mx-auto">
              الإطار الاستراتيجي الذي يوضح كيف تقدم المنصة القيمة للمتعلمين العرب وكيف تحقق الاستدامة والنمو في سوق التعليم الإلكتروني
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button onClick={scrollToCanvas} className="px-6 py-3 bg-white text-primary-700 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-lg flex items-center gap-2">
                <ChevronDown className="w-5 h-5" />
                استعرض النموذج
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-white", "bg-gray-800/50")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>
              ما هو نموذج العمل التجاري؟
            </h2>
            <div className={`w-16 h-1 bg-primary-500 mx-auto mb-6 rounded-full`} />
            <p className={`text-base sm:text-lg leading-relaxed max-w-3xl mx-auto ${c("text-gray-600", "text-gray-300")}`}>
              نموذج العمل التجاري هو أداة استراتيجية تصف كيف تقوم المنصة بتقديم القيمة للعملاء وكيف تحقق الإيرادات. يتكون من <strong>9 عناصر مترابطة</strong> تشكل معاً خارطة طريق واضحة لبناء مشروع ناجح ومستدام. يساعد هذا النموذج في فهم العلاقة بين ما نقدمه للعملاء وما نحتاجه لتقديمه، وكيف نحقق الربح من ذلك.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {importancePoints.map((point, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className={`p-6 rounded-2xl border ${c("bg-white border-gray-100 shadow-sm hover:shadow-md", "bg-gray-800 border-gray-700 hover:border-gray-600")} transition-all`}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${c("bg-primary-50 text-primary-600", "bg-primary-900/30 text-primary-400")}`}>
                  {point.icon}
                </div>
                <h3 className={`font-bold mb-2 ${c("text-gray-900", "text-white")}`}>{point.title}</h3>
                <p className={`text-sm leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{point.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section ref={canvasRef} className={`py-16 ${c("bg-gray-50", "bg-gray-900")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Globe className={`w-6 h-6 ${c("text-primary-600", "text-primary-400")}`} />
              <span className={`text-sm font-medium ${c("text-primary-600", "text-primary-400")}`}>Business Model Canvas</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-3 ${c("text-gray-900", "text-white")}`}>
              العناصر التسعة لنموذج العمل
            </h2>
            <p className={`text-sm ${c("text-gray-500", "text-gray-400")}`}>اضغط على أي عنصر لعرض التفاصيل الكاملة</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-10 gap-3 sm:gap-4">
            {canvasBlocks.slice(0, 5).map((block, index) => {
              const spans = block.id === "value" ? "lg:col-span-2 lg:row-span-2" : "lg:col-span-2";
              return (
                <motion.div key={block.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}
                  onClick={() => setSelectedBlock(block)}
                  className={`cursor-pointer group rounded-2xl border-2 p-4 sm:p-5 transition-all hover:shadow-xl hover:-translate-y-1 ${spans} ${block.bgColor} ${block.borderColor}`}>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${block.iconBg}`}>
                      <span className={block.color}>{block.icon}</span>
                    </div>
                    <div>
                      <h3 className={`font-bold text-sm ${c("text-gray-900", "text-white")}`}>{block.title}</h3>
                      <p className={`text-[10px] font-medium ${c("text-gray-400", "text-gray-500")}`}>{block.titleEn}</p>
                    </div>
                    <ArrowUpRight className={`w-4 h-4 mr-auto opacity-0 group-hover:opacity-100 transition-opacity ${block.color}`} />
                  </div>
                  <p className={`text-[11px] mb-3 leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{block.question}</p>
                  <ul className="space-y-2">
                    {block.items.slice(0, block.id === "value" ? 6 : 4).map((item, i) => (
                      <li key={i} className={`text-xs flex items-start gap-2 ${c("text-gray-700", "text-gray-300")}`}>
                        <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${block.color}`} />
                        <span>{item.text}</span>
                      </li>
                    ))}
                    {block.items.length > (block.id === "value" ? 6 : 4) && (
                      <li className={`text-[10px] font-medium ${block.color}`}>
                        +{block.items.length - (block.id === "value" ? 6 : 4)} عناصر أخرى...
                      </li>
                    )}
                  </ul>
                </motion.div>
              );
            })}

            {canvasBlocks.slice(5, 7).map((block, index) => (
              <motion.div key={block.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (index + 5) * 0.06 }}
                onClick={() => setSelectedBlock(block)}
                className={`cursor-pointer group rounded-2xl border-2 p-4 sm:p-5 transition-all hover:shadow-xl hover:-translate-y-1 lg:col-span-5 ${block.bgColor} ${block.borderColor}`}>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${block.iconBg}`}>
                    <span className={block.color}>{block.icon}</span>
                  </div>
                  <div>
                    <h3 className={`font-bold text-sm ${c("text-gray-900", "text-white")}`}>{block.title}</h3>
                    <p className={`text-[10px] font-medium ${c("text-gray-400", "text-gray-500")}`}>{block.titleEn}</p>
                  </div>
                  <ArrowUpRight className={`w-4 h-4 mr-auto opacity-0 group-hover:opacity-100 transition-opacity ${block.color}`} />
                </div>
                <p className={`text-[11px] mb-3 leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{block.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {block.items.map((item, i) => (
                    <div key={i} className={`text-xs flex items-start gap-2 ${c("text-gray-700", "text-gray-300")}`}>
                      <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${block.color}`} />
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}

            {canvasBlocks.slice(7, 9).map((block, index) => (
              <motion.div key={block.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (index + 7) * 0.06 }}
                onClick={() => setSelectedBlock(block)}
                className={`cursor-pointer group rounded-2xl border-2 p-4 sm:p-5 transition-all hover:shadow-xl hover:-translate-y-1 lg:col-span-5 ${block.bgColor} ${block.borderColor}`}>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${block.iconBg}`}>
                    <span className={block.color}>{block.icon}</span>
                  </div>
                  <div>
                    <h3 className={`font-bold text-sm ${c("text-gray-900", "text-white")}`}>{block.title}</h3>
                    <p className={`text-[10px] font-medium ${c("text-gray-400", "text-gray-500")}`}>{block.titleEn}</p>
                  </div>
                  <ArrowUpRight className={`w-4 h-4 mr-auto opacity-0 group-hover:opacity-100 transition-opacity ${block.color}`} />
                </div>
                <p className={`text-[11px] mb-3 leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{block.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {block.items.map((item, i) => (
                    <div key={i} className={`text-xs flex items-start gap-2 ${c("text-gray-700", "text-gray-300")}`}>
                      <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${block.color}`} />
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-white", "bg-gray-800/50")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>شرح تفصيلي لكل عنصر</h2>
            <div className={`w-16 h-1 bg-primary-500 mx-auto mb-6 rounded-full`} />
            <p className={`text-sm max-w-2xl mx-auto ${c("text-gray-500", "text-gray-400")}`}>
              اضغط على أي عنصر لقراءة الشرح التفصيلي وفهم كيف يتم تطبيقه على منصة عربي مع إنجليزي
            </p>
          </motion.div>

          <div className="space-y-3">
            {canvasBlocks.map((block, index) => (
              <motion.div key={block.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04 }}
                className={`rounded-2xl border-2 overflow-hidden transition-all ${expandedSection === block.id ? block.borderColor : c("border-gray-100", "border-gray-700/50")} ${c("bg-white", "bg-gray-800")}`}>
                <button onClick={() => setExpandedSection(expandedSection === block.id ? null : block.id)}
                  className={`w-full flex items-center gap-3 p-4 sm:p-5 text-right transition-colors ${c("hover:bg-gray-50", "hover:bg-gray-700/30")}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${block.iconBg}`}>
                    <span className={block.color}>{block.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className={`font-bold ${c("text-gray-900", "text-white")}`}>{block.title}</h3>
                      <span className={`text-xs font-medium ${c("text-gray-400", "text-gray-500")}`}>({block.titleEn})</span>
                    </div>
                    <p className={`text-xs mt-0.5 ${c("text-gray-500", "text-gray-400")}`}>{block.question}</p>
                  </div>
                  <div className={`shrink-0 ${c("text-gray-400", "text-gray-500")}`}>
                    {expandedSection === block.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                <AnimatePresence>
                  {expandedSection === block.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                      <div className={`px-4 sm:px-5 pb-5 border-t ${c("border-gray-100", "border-gray-700/50")}`}>
                        <p className={`text-sm leading-relaxed mt-4 mb-5 p-4 rounded-xl ${block.bgColor} ${c("text-gray-700", "text-gray-300")}`}>
                          {block.description}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {block.items.map((item, i) => (
                            <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                              className={`p-3 rounded-xl border ${c("border-gray-100 bg-gray-50", "border-gray-700 bg-gray-800/50")}`}>
                              <div className={`flex items-start gap-2 mb-1.5`}>
                                <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${block.color}`} />
                                <span className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{item.text}</span>
                              </div>
                              {item.detail && (
                                <p className={`text-xs leading-relaxed mr-6 ${c("text-gray-500", "text-gray-400")}`}>{item.detail}</p>
                              )}
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-gray-50", "bg-gray-900")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-3">
              <MapPin className={`w-6 h-6 ${c("text-primary-600", "text-primary-400")}`} />
              <span className={`text-sm font-medium ${c("text-primary-600", "text-primary-400")}`}>Market Research</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>دراسة السوق الأردني والعربي</h2>
            <div className="w-16 h-1 bg-primary-500 mx-auto mb-6 rounded-full" />
            <p className={`text-sm max-w-2xl mx-auto ${c("text-gray-500", "text-gray-400")}`}>
              تحليل شامل لسوق تعليم اللغة الإنجليزية في الأردن والمنطقة العربية مع فرص النمو والتوسع
            </p>
          </motion.div>

          <div className={`rounded-2xl border-2 p-6 sm:p-8 mb-8 ${c("bg-white border-primary-100", "bg-gray-800 border-primary-800/50")}`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-primary-50", "bg-primary-900/30")}`}>
                <PieChart className={`w-5 h-5 ${c("text-primary-600", "text-primary-400")}`} />
              </div>
              <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>حجم السوق والأرقام الرئيسية</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {[
                { value: "203.8", unit: "مليار $", label: "حجم سوق التعليم الإلكتروني العالمي 2025", color: "text-primary-600 dark:text-primary-400" },
                { value: "23.2", unit: "مليار $", label: "سوق الشرق الأوسط وأفريقيا 2028", color: "text-emerald-600 dark:text-emerald-400" },
                { value: "8.2%", unit: "سنوياً", label: "معدل النمو السنوي المركّب", color: "text-amber-600 dark:text-amber-400" },
                { value: "10M+", unit: "متعلم", label: "عدد مستخدمي إدراك (أكبر منصة عربية)", color: "text-purple-600 dark:text-purple-400" },
              ].map((stat, i) => (
                <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className={`text-center p-4 rounded-xl ${c("bg-gray-50", "bg-gray-700/50")}`}>
                  <div className={`text-2xl sm:text-3xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className={`text-xs font-medium ${stat.color} mb-1`}>{stat.unit}</div>
                  <div className={`text-[11px] ${c("text-gray-500", "text-gray-400")}`}>{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border-2 p-6 ${c("bg-white border-blue-100", "bg-gray-800 border-blue-800/50")}`}>
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-blue-50", "bg-blue-900/30")}`}>
                  <Flag className={`w-5 h-5 ${c("text-blue-600", "text-blue-400")}`} />
                </div>
                <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>السوق الأردني</h3>
              </div>
              <div className="space-y-3">
                {[
                  { text: "الأردن في المرتبة الخامسة عربياً في جودة التعليم والمرتبة 45 عالمياً", icon: <GraduationCap className="w-4 h-4" /> },
                  { text: "نسبة انتشار الإنترنت تتجاوز 90% مع استخدام عالي للهواتف الذكية", icon: <Globe className="w-4 h-4" /> },
                  { text: "سوق العمل يتطلب مهارات الإنجليزية: قطاع السياحة، تكنولوجيا المعلومات، البنوك", icon: <Building2 className="w-4 h-4" /> },
                  { text: "وجود فجوة كبيرة بين مخرجات التعليم واحتياجات سوق العمل الفعلية", icon: <Target className="w-4 h-4" /> },
                  { text: "نسبة بطالة الشباب (15-24 سنة) مرتفعة مما يزيد الطلب على تطوير المهارات", icon: <Users className="w-4 h-4" /> },
                  { text: "بيئة ريادة أعمال نشطة مع دعم حكومي للتكنولوجيا التعليمية", icon: <Rocket className="w-4 h-4" /> },
                ].map((item, i) => (
                  <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${c("bg-blue-50/50", "bg-blue-900/10")}`}>
                    <span className={`mt-0.5 ${c("text-blue-600", "text-blue-400")}`}>{item.icon}</span>
                    <span className={`text-sm ${c("text-gray-700", "text-gray-300")}`}>{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border-2 p-6 ${c("bg-white border-emerald-100", "bg-gray-800 border-emerald-800/50")}`}>
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-emerald-50", "bg-emerald-900/30")}`}>
                  <Globe className={`w-5 h-5 ${c("text-emerald-600", "text-emerald-400")}`} />
                </div>
                <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>السوق العربي الأوسع</h3>
              </div>
              <div className="space-y-3">
                {[
                  { text: "أكثر من 400 مليون ناطق بالعربية يمثلون سوقاً ضخماً للتعلم", icon: <Users className="w-4 h-4" /> },
                  { text: "السعودية والإمارات تقودان التحول الرقمي مع رؤية 2030 وبرنامج المليون مبرمج", icon: <Crown className="w-4 h-4" /> },
                  { text: "مصر أكبر سوق من حيث عدد السكان مع أكثر من 100 مليون نسمة", icon: <MapPin className="w-4 h-4" /> },
                  { text: "نمو سريع في التعليم المتنقل: 14.5% سنوياً ليصل إلى 125 مليار $ بحلول 2033", icon: <LineChart className="w-4 h-4" /> },
                  { text: "أكثر من 1,400 جامعة عربية و2 مليون خريج سنوياً يحتاجون تطوير لغتهم", icon: <GraduationCap className="w-4 h-4" /> },
                  { text: "معدل الإيرادات لكل مستخدم (ARPU) في التعليم الإلكتروني: 218.77 دولار", icon: <CircleDollarSign className="w-4 h-4" /> },
                ].map((item, i) => (
                  <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${c("bg-emerald-50/50", "bg-emerald-900/10")}`}>
                    <span className={`mt-0.5 ${c("text-emerald-600", "text-emerald-400")}`}>{item.icon}</span>
                    <span className={`text-sm ${c("text-gray-700", "text-gray-300")}`}>{item.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border-2 p-6 sm:p-8 ${c("bg-white border-amber-100", "bg-gray-800 border-amber-800/50")}`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-amber-50", "bg-amber-900/30")}`}>
                <Compass className={`w-5 h-5 ${c("text-amber-600", "text-amber-400")}`} />
              </div>
              <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>الفرص والميزة التنافسية</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: "فجوة المحتوى العربي", text: "معظم منصات تعليم الإنجليزية مصممة للغرب. لا توجد منصة عربية شاملة تفهم تحديات المتعلم العربي", icon: <Lightbulb className="w-5 h-5" /> },
                { title: "الطلب المتزايد", text: "الإنجليزية شرط أساسي للتوظيف في الخليج والشركات متعددة الجنسيات. الطلب يتزايد سنوياً", icon: <TrendingUp className="w-5 h-5" /> },
                { title: "التحول الرقمي", text: "التعليم الإلكتروني أصبح مقبولاً اجتماعياً بعد جائحة كورونا. 70% يفضلون التعلم عبر الإنترنت", icon: <Globe className="w-5 h-5" /> },
                { title: "التسعير التنافسي", text: "المعاهد التقليدية مكلفة (500-2000$ للدورة). نقدم بديلاً بجودة عالية وسعر مناسب", icon: <DollarSign className="w-5 h-5" /> },
                { title: "التخصص الدقيق", text: "نركز على تعليم الإنجليزية للعرب حصراً، مما يسمح بمحتوى مخصص وفعال أكثر", icon: <Target className="w-5 h-5" /> },
                { title: "الذكاء الاصطناعي", text: "فرصة لدمج AI في التعلم التكيفي. سوق AI في التعليم ينمو 12.7% سنوياً ليصل 22.3 مليار $", icon: <Zap className="w-5 h-5" /> },
              ].map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className={`p-4 rounded-xl border ${c("border-amber-100 bg-amber-50/30", "border-amber-800/30 bg-amber-900/10")}`}>
                  <div className={`mb-2 ${c("text-amber-600", "text-amber-400")}`}>{item.icon}</div>
                  <h4 className={`font-bold text-sm mb-1.5 ${c("text-gray-900", "text-white")}`}>{item.title}</h4>
                  <p className={`text-xs leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{item.text}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-white", "bg-gray-800/50")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Megaphone className={`w-6 h-6 ${c("text-indigo-600", "text-indigo-400")}`} />
              <span className={`text-sm font-medium ${c("text-indigo-600", "text-indigo-400")}`}>Marketing Strategy</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>الخطة التسويقية الاحترافية</h2>
            <div className="w-16 h-1 bg-indigo-500 mx-auto mb-6 rounded-full" />
            <p className={`text-sm max-w-2xl mx-auto ${c("text-gray-500", "text-gray-400")}`}>
              خطة تسويقية شاملة تغطي جميع القنوات والمراحل لبناء قاعدة طلاب قوية ومستدامة
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {[
              {
                phase: "المرحلة الأولى",
                phaseEn: "Pre-Launch",
                period: "قبل الإطلاق (3 أشهر)",
                color: c("border-blue-200 bg-blue-50/50", "border-blue-800/50 bg-blue-900/20"),
                iconColor: c("text-blue-600", "text-blue-400"),
                iconBg: c("bg-blue-100", "bg-blue-800/40"),
                items: [
                  "بناء صفحة هبوط احترافية لجمع البريد الإلكتروني للمهتمين",
                  "إنشاء حسابات على وسائل التواصل الاجتماعي ونشر محتوى تعليمي مجاني يومياً",
                  "إنتاج 20-30 فيديو تعليمي قصير (Reels/TikTok) لبناء الجمهور",
                  "التواصل مع 10-15 مؤثر في مجال التعليم لعرض شراكات",
                  "إطلاق قائمة انتظار مع عرض خاص للمسجلين الأوائل (خصم 50%)",
                  "كتابة 10 مقالات SEO حول تعلم الإنجليزية للعرب",
                  "تجهيز حملات بريد إلكتروني ترحيبية وتعريفية",
                ],
              },
              {
                phase: "المرحلة الثانية",
                phaseEn: "Launch",
                period: "الإطلاق (3-6 أشهر)",
                color: c("border-emerald-200 bg-emerald-50/50", "border-emerald-800/50 bg-emerald-900/20"),
                iconColor: c("text-emerald-600", "text-emerald-400"),
                iconBg: c("bg-emerald-100", "bg-emerald-800/40"),
                items: [
                  "إطلاق حملات إعلانية مدفوعة على فيسبوك وإنستغرام (ميزانية: 500-1500$/شهر)",
                  "إعلانات جوجل مستهدفة لكلمات: تعلم إنجليزي، كورس إنجليزي، IELTS",
                  "تفعيل برنامج الإحالة: ادعُ صديقك واحصل على شهر مجاناً",
                  "إطلاق تجربة مجانية لمدة 7 أيام لكل مستخدم جديد",
                  "التسويق عبر مجموعات فيسبوك والمنتديات التعليمية",
                  "إرسال عروض خاصة عبر البريد الإلكتروني والواتساب",
                  "إنتاج محتوى على يوتيوب: دروس مجانية + ترويج للمنصة",
                ],
              },
              {
                phase: "المرحلة الثالثة",
                phaseEn: "Growth",
                period: "النمو والتوسع (6-18 شهر)",
                color: c("border-purple-200 bg-purple-50/50", "border-purple-800/50 bg-purple-900/20"),
                iconColor: c("text-purple-600", "text-purple-400"),
                iconBg: c("bg-purple-100", "bg-purple-800/40"),
                items: [
                  "توسيع الإعلانات لتشمل السعودية ومصر والإمارات والعراق",
                  "شراكات استراتيجية مع شركات ومؤسسات (B2B) لتدريب الموظفين",
                  "إطلاق برنامج سفراء المنصة مع طلاب متميزين",
                  "تطوير تطبيق هاتف محمول لزيادة الوصول",
                  "التسويق عبر البودكاست التعليمي الخاص بالمنصة",
                  "المشاركة في معارض تعليمية وتقنية في الأردن والخليج",
                  "تحسين معدل التحويل من خلال اختبارات A/B المستمرة",
                ],
              },
            ].map((phase, idx) => (
              <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.15 }}
                className={`rounded-2xl border-2 p-6 ${phase.color}`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${phase.iconBg}`}>
                    <span className={`text-sm font-bold ${phase.iconColor}`}>{idx + 1}</span>
                  </div>
                  <div>
                    <h3 className={`font-bold ${c("text-gray-900", "text-white")}`}>{phase.phase}</h3>
                    <p className={`text-[10px] font-medium ${c("text-gray-400", "text-gray-500")}`}>{phase.phaseEn}</p>
                  </div>
                </div>
                <p className={`text-xs mb-4 font-medium ${phase.iconColor}`}>{phase.period}</p>
                <div className="space-y-2.5">
                  {phase.items.map((item, i) => (
                    <div key={i} className={`flex items-start gap-2 text-xs ${c("text-gray-700", "text-gray-300")}`}>
                      <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${phase.iconColor}`} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border-2 p-6 sm:p-8 ${c("bg-white border-indigo-100", "bg-gray-800 border-indigo-800/50")}`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-indigo-50", "bg-indigo-900/30")}`}>
                <BarChart3 className={`w-5 h-5 ${c("text-indigo-600", "text-indigo-400")}`} />
              </div>
              <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>قنوات التسويق والميزانية المقترحة</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { channel: "إعلانات وسائل التواصل", budget: "40%", detail: "فيسبوك، إنستغرام، تيك توك - استهداف دقيق بحسب العمر والاهتمامات والموقع الجغرافي", icon: <Share2 className="w-5 h-5" /> },
                { channel: "التسويق بالمحتوى", budget: "25%", detail: "يوتيوب، مدونة، بودكاست - محتوى تعليمي مجاني يبني الثقة ويجذب الطلاب عضوياً", icon: <Video className="w-5 h-5" /> },
                { channel: "إعلانات جوجل (SEM/SEO)", budget: "20%", detail: "استهداف كلمات بحث مثل: تعلم إنجليزي، كورسات إنجليزي أونلاين، اختبار IELTS", icon: <Globe className="w-5 h-5" /> },
                { channel: "التسويق بالبريد والواتساب", budget: "15%", detail: "حملات مؤتمتة: ترحيب، متابعة، عروض خاصة، تذكير بالدروس، استعادة العملاء", icon: <MessageCircle className="w-5 h-5" /> },
              ].map((ch, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className={`p-4 rounded-xl border ${c("border-indigo-100 bg-indigo-50/30", "border-indigo-800/30 bg-indigo-900/10")}`}>
                  <div className={`mb-3 ${c("text-indigo-600", "text-indigo-400")}`}>{ch.icon}</div>
                  <h4 className={`font-bold text-sm mb-1 ${c("text-gray-900", "text-white")}`}>{ch.channel}</h4>
                  <div className={`text-lg font-bold mb-2 ${c("text-indigo-600", "text-indigo-400")}`}>{ch.budget}</div>
                  <p className={`text-[11px] leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{ch.detail}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-gray-50", "bg-gray-900")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Compass className={`w-6 h-6 ${c("text-teal-600", "text-teal-400")}`} />
              <span className={`text-sm font-medium ${c("text-teal-600", "text-teal-400")}`}>Expansion Strategy</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>استراتيجية التوسع</h2>
            <div className="w-16 h-1 bg-teal-500 mx-auto mb-6 rounded-full" />
            <p className={`text-sm max-w-2xl mx-auto ${c("text-gray-500", "text-gray-400")}`}>
              خارطة طريق واضحة للتوسع من السوق الأردني إلى الأسواق العربية والعالمية
            </p>
          </motion.div>

          <div className="relative">
            <div className={`absolute top-0 bottom-0 right-6 sm:right-8 w-0.5 ${c("bg-teal-200", "bg-teal-800")} hidden lg:block`} />
            <div className="space-y-8">
              {[
                {
                  year: "السنة الأولى",
                  title: "تأسيس القاعدة في الأردن",
                  icon: <Flag className="w-5 h-5" />,
                  color: c("border-blue-200 bg-blue-50", "border-blue-800/50 bg-blue-900/20"),
                  iconColor: c("text-blue-600 bg-blue-100", "text-blue-400 bg-blue-800/40"),
                  targets: ["الوصول إلى 5,000 طالب مسجل", "تحقيق إيرادات شهرية: 3,000-5,000$", "إطلاق 20+ دورة تعليمية متكاملة"],
                  actions: [
                    "التركيز على السوق الأردني كسوق اختباري لتحسين المنتج",
                    "بناء فريق محلي من المدربين المعتمدين (5-10 مدربين)",
                    "إقامة شراكات مع 3-5 مؤسسات أردنية (جامعات، مراكز تدريب)",
                    "بناء قصص نجاح حقيقية من طلاب أردنيين للتسويق",
                    "الحصول على اعتماد من جهات تعليمية أردنية",
                  ],
                },
                {
                  year: "السنة الثانية",
                  title: "التوسع إلى الخليج والعراق",
                  icon: <Rocket className="w-5 h-5" />,
                  color: c("border-emerald-200 bg-emerald-50", "border-emerald-800/50 bg-emerald-900/20"),
                  iconColor: c("text-emerald-600 bg-emerald-100", "text-emerald-400 bg-emerald-800/40"),
                  targets: ["الوصول إلى 25,000 طالب", "تحقيق إيرادات شهرية: 15,000-25,000$", "دخول 3 أسواق جديدة (السعودية، الإمارات، العراق)"],
                  actions: [
                    "توطين المحتوى ليناسب اللهجات المحلية (الخليجية، العراقية)",
                    "فتح باقات B2B للشركات السعودية والإماراتية",
                    "التعاقد مع مؤثرين محليين في كل سوق جديد",
                    "إضافة دورات متخصصة: إنجليزي أعمال، IELTS، طبي، هندسي",
                    "إطلاق تطبيق هاتف محمول لزيادة الوصول",
                  ],
                },
                {
                  year: "السنة الثالثة",
                  title: "الريادة العربية والتوسع العالمي",
                  icon: <Crown className="w-5 h-5" />,
                  color: c("border-purple-200 bg-purple-50", "border-purple-800/50 bg-purple-900/20"),
                  iconColor: c("text-purple-600 bg-purple-100", "text-purple-400 bg-purple-800/40"),
                  targets: ["الوصول إلى 100,000+ طالب", "تحقيق إيرادات شهرية: 50,000-100,000$", "التواجد في جميع الدول العربية الرئيسية"],
                  actions: [
                    "التوسع لمصر والمغرب العربي (أكبر الأسواق من حيث السكان)",
                    "إطلاق برنامج شهادات معتمدة دولياً بالتعاون مع جامعات",
                    "دمج الذكاء الاصطناعي في التعلم التكيفي والتقييم",
                    "فتح فرص للاستثمار أو البحث عن جولة تمويل Seed/Series A",
                    "استهداف المغتربين العرب في أوروبا وأمريكا وأستراليا",
                  ],
                },
              ].map((stage, idx) => (
                <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.15 }}
                  className={`rounded-2xl border-2 p-6 ${stage.color} lg:mr-12`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stage.iconColor}`}>{stage.icon}</div>
                    <div>
                      <span className={`text-xs font-medium ${c("text-gray-400", "text-gray-500")}`}>{stage.year}</span>
                      <h3 className={`font-bold ${c("text-gray-900", "text-white")}`}>{stage.title}</h3>
                    </div>
                  </div>
                  <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 p-3 rounded-xl ${c("bg-white/70", "bg-gray-800/50")}`}>
                    {stage.targets.map((t, i) => (
                      <div key={i} className={`text-xs font-medium text-center p-2 rounded-lg ${c("bg-gray-50", "bg-gray-700/50")} ${c("text-gray-700", "text-gray-300")}`}>
                        <Star className={`w-3.5 h-3.5 mx-auto mb-1 ${c("text-amber-500", "text-amber-400")}`} />
                        {t}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {stage.actions.map((a, i) => (
                      <div key={i} className={`flex items-start gap-2 text-sm ${c("text-gray-700", "text-gray-300")}`}>
                        <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${c("text-teal-500", "text-teal-400")}`} />
                        <span>{a}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-white", "bg-gray-800/50")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Building2 className={`w-6 h-6 ${c("text-orange-600", "text-orange-400")}`} />
              <span className={`text-sm font-medium ${c("text-orange-600", "text-orange-400")}`}>Institutional Partnerships</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>كيفية الاتفاق مع المؤسسات</h2>
            <div className="w-16 h-1 bg-orange-500 mx-auto mb-6 rounded-full" />
            <p className={`text-sm max-w-2xl mx-auto ${c("text-gray-500", "text-gray-400")}`}>
              دليل عملي للتعاون مع الجامعات والشركات والمؤسسات التعليمية بأفضل الطرق
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border-2 p-6 ${c("bg-white border-orange-100", "bg-gray-800 border-orange-800/50")}`}>
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-orange-50", "bg-orange-900/30")}`}>
                  <GraduationCap className={`w-5 h-5 ${c("text-orange-600", "text-orange-400")}`} />
                </div>
                <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>التعاون مع الجامعات والمعاهد</h3>
              </div>
              <div className="space-y-4">
                {[
                  { step: "1", title: "تحديد الجامعات المستهدفة", text: "البدء بالجامعات الأردنية (الأردنية، اليرموك، مؤتة) ثم التوسع للخليج. التركيز على كليات الأعمال والهندسة والطب" },
                  { step: "2", title: "إعداد عرض القيمة", text: "تجهيز ملف تعريفي يوضح: تحسين نتائج الطلاب في الإنجليزي، تقارير تقدم جماعية، أسعار خاصة للمجموعات، شهادات معتمدة" },
                  { step: "3", title: "التواصل مع صناع القرار", text: "التواصل مع عمداء الكليات ومراكز اللغات عبر بريد رسمي + اجتماع تعريفي. تقديم تجربة مجانية لمدة شهر" },
                  { step: "4", title: "نموذج التعاون المقترح", text: "اشتراك مؤسسي بسعر مخفض (50-70% خصم)، مع لوحة تحكم للإدارة لمتابعة تقدم الطلاب وإصدار تقارير دورية" },
                  { step: "5", title: "المتابعة والتطوير", text: "تقارير شهرية للمؤسسة، تخصيص المحتوى حسب احتياجاتهم، إضافة دورات متخصصة بناءً على طلبهم" },
                ].map((item, i) => (
                  <div key={i} className={`flex items-start gap-3`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white ${c("bg-orange-500", "bg-orange-600")}`}>{item.step}</div>
                    <div>
                      <h4 className={`font-bold text-sm mb-0.5 ${c("text-gray-900", "text-white")}`}>{item.title}</h4>
                      <p className={`text-xs leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border-2 p-6 ${c("bg-white border-rose-100", "bg-gray-800 border-rose-800/50")}`}>
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-rose-50", "bg-rose-900/30")}`}>
                  <Briefcase className={`w-5 h-5 ${c("text-rose-600", "text-rose-400")}`} />
                </div>
                <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>التعاون مع الشركات (B2B)</h3>
              </div>
              <div className="space-y-4">
                {[
                  { step: "1", title: "تحديد القطاعات المستهدفة", text: "شركات السياحة والفنادق، البنوك والمؤسسات المالية، شركات التكنولوجيا، المستشفيات، شركات الطيران والخدمات" },
                  { step: "2", title: "إعداد باقات مخصصة", text: "باقة أساسية (10-50 موظف): 15$/موظف/شهر، باقة متقدمة (50-200): 10$/موظف/شهر، باقة مؤسسية (200+): سعر مخصص" },
                  { step: "3", title: "عرض قيمة للشركة", text: "تحسين أداء الموظفين، تقليل تكاليف التدريب التقليدي بنسبة 60-70%، تقارير تقدم شاملة، مرونة في الوقت" },
                  { step: "4", title: "طريقة التواصل", text: "التواصل مع مدير الموارد البشرية أو التدريب. تقديم عرض تجريبي مجاني لـ 10 موظفين لمدة شهر كامل" },
                  { step: "5", title: "العقد والشروط", text: "عقد سنوي مع خصم، دفع ربع سنوي أو سنوي، إمكانية تخصيص المحتوى، لوحة تحكم إدارية، دعم فني مخصص" },
                ].map((item, i) => (
                  <div key={i} className={`flex items-start gap-3`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white ${c("bg-rose-500", "bg-rose-600")}`}>{item.step}</div>
                    <div>
                      <h4 className={`font-bold text-sm mb-0.5 ${c("text-gray-900", "text-white")}`}>{item.title}</h4>
                      <p className={`text-xs leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border-2 p-6 sm:p-8 ${c("bg-white border-violet-100", "bg-gray-800 border-violet-800/50")}`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-violet-50", "bg-violet-900/30")}`}>
                <FileText className={`w-5 h-5 ${c("text-violet-600", "text-violet-400")}`} />
              </div>
              <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>نماذج العقود والاتفاقيات المقترحة</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: "اتفاقية شراكة مؤسسية", desc: "عقد شامل يحدد عدد المستخدمين، مدة الاشتراك، مستوى الدعم، حقوق الطرفين، وشروط التجديد والإلغاء", icon: <Building2 className="w-5 h-5" /> },
                { title: "اتفاقية تقاسم الإيرادات", desc: "نموذج Revenue Share: المؤسسة تسوق ونحن نقدم المحتوى. تقاسم 70/30 أو 60/40 حسب حجم الشريك", icon: <Percent className="w-5 h-5" /> },
                { title: "اتفاقية العلامة البيضاء", desc: "White Label: المؤسسة تستخدم محتوانا تحت علامتها التجارية. مناسب للشركات الكبرى والجامعات", icon: <Layers className="w-5 h-5" /> },
                { title: "عقد مدرب مستقل", desc: "اتفاقية مع مدربين مستقلين: نسبة العمولة، حقوق المحتوى، معايير الجودة، وجدول المدفوعات", icon: <Users className="w-5 h-5" /> },
                { title: "اتفاقية تسويق بالعمولة", desc: "Affiliate Agreement: مؤثرون ومسوقون يحصلون على 15-25% عمولة لكل اشتراك مدفوع عبر رابطهم", icon: <Share2 className="w-5 h-5" /> },
                { title: "مذكرة تفاهم أولية (MOU)", desc: "وثيقة غير ملزمة لبدء النقاشات مع المؤسسات. تحدد نوايا التعاون والإطار العام قبل العقد الرسمي", icon: <Handshake className="w-5 h-5" /> },
              ].map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className={`p-4 rounded-xl border ${c("border-violet-100 bg-violet-50/30", "border-violet-800/30 bg-violet-900/10")}`}>
                  <div className={`mb-2 ${c("text-violet-600", "text-violet-400")}`}>{item.icon}</div>
                  <h4 className={`font-bold text-sm mb-1.5 ${c("text-gray-900", "text-white")}`}>{item.title}</h4>
                  <p className={`text-[11px] leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-gray-50", "bg-gray-900")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-3">
              <PenTool className={`w-6 h-6 ${c("text-pink-600", "text-pink-400")}`} />
              <span className={`text-sm font-medium ${c("text-pink-600", "text-pink-400")}`}>Content Creator Collaboration</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>التعاون مع كاتبي وصناع المحتوى</h2>
            <div className="w-16 h-1 bg-pink-500 mx-auto mb-6 rounded-full" />
            <p className={`text-sm max-w-2xl mx-auto ${c("text-gray-500", "text-gray-400")}`}>
              أفضل الطرق والنماذج للتعاون مع المدربين وصناع المحتوى التعليمي لبناء مكتبة محتوى غنية ومتنوعة
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {[
              {
                title: "مدربون بدوام كامل",
                titleEn: "Full-time Trainers",
                icon: <BookOpen className="w-5 h-5" />,
                color: c("border-blue-200 bg-blue-50/50", "border-blue-800/50 bg-blue-900/20"),
                iconColor: c("text-blue-600 bg-blue-100", "text-blue-400 bg-blue-800/40"),
                items: [
                  { label: "الشروط", text: "شهادة CELTA أو TESOL + خبرة 3 سنوات في تعليم الإنجليزية للعرب" },
                  { label: "المهام", text: "إعداد 4-6 دروس فيديو أسبوعياً + تمارين + اختبارات + جلسات محادثة مباشرة" },
                  { label: "الراتب", text: "500-1,500$/شهر حسب الخبرة والإنتاجية + حوافز على الأداء" },
                  { label: "المزايا", text: "عقد سنوي، مرونة في مكان العمل، تدريب مستمر، حصة من أرباح الدورات" },
                ],
              },
              {
                title: "صناع محتوى مستقلون",
                titleEn: "Freelance Creators",
                icon: <PenTool className="w-5 h-5" />,
                color: c("border-pink-200 bg-pink-50/50", "border-pink-800/50 bg-pink-900/20"),
                iconColor: c("text-pink-600 bg-pink-100", "text-pink-400 bg-pink-800/40"),
                items: [
                  { label: "النموذج", text: "المدرب ينشئ دورته الخاصة على المنصة ويحصل على نسبة من المبيعات" },
                  { label: "تقاسم الإيرادات", text: "المدرب: 60-70% | المنصة: 30-40% (تشمل التسويق والاستضافة والدعم)" },
                  { label: "معايير الجودة", text: "مراجعة المحتوى قبل النشر، حد أدنى لجودة الفيديو والصوت، التزام بمنهجية المنصة" },
                  { label: "الدعم المقدم", text: "أدوات تصميم وتسجيل، فريق إنتاج للمونتاج، تسويق الدورة، تقارير مبيعات" },
                ],
              },
              {
                title: "مؤثرون وسفراء",
                titleEn: "Influencers & Ambassadors",
                icon: <Mic className="w-5 h-5" />,
                color: c("border-purple-200 bg-purple-50/50", "border-purple-800/50 bg-purple-900/20"),
                iconColor: c("text-purple-600 bg-purple-100", "text-purple-400 bg-purple-800/40"),
                items: [
                  { label: "الفئة المستهدفة", text: "صناع محتوى تعليمي (5K-500K متابع) على يوتيوب وإنستغرام وتيك توك" },
                  { label: "نماذج التعاون", text: "عمولة 15-25% لكل اشتراك | محتوى مشترك | رعاية فيديوهات | سفير رسمي" },
                  { label: "آلية العمل", text: "رابط إحالة مخصص + كوبون خصم حصري + لوحة تحكم لمتابعة الإحالات والأرباح" },
                  { label: "معايير الاختيار", text: "جودة المحتوى، نسبة التفاعل (>3%)، توافق الجمهور مع فئتنا المستهدفة" },
                ],
              },
            ].map((type, idx) => (
              <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.12 }}
                className={`rounded-2xl border-2 p-6 ${type.color}`}>
                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${type.iconColor}`}>{type.icon}</div>
                  <div>
                    <h3 className={`font-bold ${c("text-gray-900", "text-white")}`}>{type.title}</h3>
                    <p className={`text-[10px] font-medium ${c("text-gray-400", "text-gray-500")}`}>{type.titleEn}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {type.items.map((item, i) => (
                    <div key={i}>
                      <span className={`text-xs font-bold ${c("text-gray-900", "text-white")}`}>{item.label}:</span>
                      <p className={`text-xs leading-relaxed mt-0.5 ${c("text-gray-600", "text-gray-400")}`}>{item.text}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border-2 p-6 sm:p-8 ${c("bg-white border-pink-100", "bg-gray-800 border-pink-800/50")}`}>
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-pink-50", "bg-pink-900/30")}`}>
                <Calendar className={`w-5 h-5 ${c("text-pink-600", "text-pink-400")}`} />
              </div>
              <h3 className={`text-lg font-bold ${c("text-gray-900", "text-white")}`}>خطة استقطاب صناع المحتوى</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { step: "البحث والتحديد", text: "البحث في يوتيوب وإنستغرام وتيك توك عن معلمي إنجليزي عرب. إعداد قائمة بـ 50-100 مؤثر محتمل مرتبين حسب الأولوية", icon: <Target className="w-5 h-5" /> },
                { step: "التواصل والعرض", text: "إرسال رسالة شخصية لكل مؤثر (ليست نسخة واحدة). توضيح الفائدة المتبادلة وتقديم عرض تجريبي للمنصة مجاناً", icon: <MessageCircle className="w-5 h-5" /> },
                { step: "التجربة والتقييم", text: "فترة تجربة شهر واحد. تقييم جودة المحتوى المقدم ومدى التزام الطرف الآخر. قياس النتائج بالأرقام", icon: <BarChart3 className="w-5 h-5" /> },
                { step: "التعاقد والتوسع", text: "توقيع اتفاقية رسمية مع الناجحين. بناء علاقة طويلة الأمد. توسيع التعاون تدريجياً مع نمو المنصة", icon: <Handshake className="w-5 h-5" /> },
              ].map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className={`p-4 rounded-xl border ${c("border-pink-100 bg-pink-50/30", "border-pink-800/30 bg-pink-900/10")}`}>
                  <div className={`mb-3 flex items-center gap-2`}>
                    <span className={c("text-pink-600", "text-pink-400")}>{item.icon}</span>
                    <span className={`text-xs font-bold ${c("text-pink-600", "text-pink-400")}`}>الخطوة {i + 1}</span>
                  </div>
                  <h4 className={`font-bold text-sm mb-1.5 ${c("text-gray-900", "text-white")}`}>{item.step}</h4>
                  <p className={`text-[11px] leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{item.text}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-white", "bg-gray-900")}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-4 ${c("bg-primary-100 text-primary-700", "bg-primary-900/30 text-primary-400")}`}>
              <Calendar className="w-4 h-4" />
              <span>2026 Launch Plan</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>خطة إطلاق المنصة 2026</h2>
            <p className={`max-w-3xl mx-auto leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>
              خطة عملية شهر بشهر لإطلاق المنصة والتوسع خلال سنة 2026. البداية مع المدربة راما كأول صانعة محتوى، ثم التوسع لمؤسسات تعليمية وصولاً لنهاية السنة. <strong className={c("text-primary-600", "text-primary-400")}>ملاحظة مهمة:</strong> لا يوجد حالياً فيديوهات مسجلة أو محتوى جاهز - فقط المنصة الكاملة جاهزة للاستخدام.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`p-5 rounded-2xl border-2 border-dashed mb-10 ${c("border-amber-300 bg-amber-50", "border-amber-600/40 bg-amber-900/10")}`}>
            <div className="flex items-start gap-3">
              <Lightbulb className={`w-6 h-6 shrink-0 mt-0.5 ${c("text-amber-600", "text-amber-400")}`} />
              <div>
                <h3 className={`font-bold mb-2 ${c("text-amber-800", "text-amber-300")}`}>الوضع الحالي - نقطة البداية</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { label: "المنصة", status: "جاهزة 100%", color: isDark ? "text-green-400" : "text-green-600" },
                    { label: "المحتوى التعليمي", status: "لم يبدأ بعد", color: isDark ? "text-red-400" : "text-red-500" },
                    { label: "أول مدربة", status: "المدربة راما", color: isDark ? "text-primary-400" : "text-primary-600" },
                  ].map((item, i) => (
                    <div key={i} className={`p-3 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                      <p className={`text-xs font-bold ${c("text-gray-500", "text-gray-400")}`}>{item.label}</p>
                      <p className={`text-sm font-bold mt-1 ${item.color}`}>{item.status}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <div className="space-y-6 mb-10">
            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border overflow-hidden ${c("border-primary-200 bg-primary-50/30", "border-primary-800/30 bg-primary-900/10")}`}>
              <div className={`p-4 flex items-center gap-3 ${c("bg-primary-100", "bg-primary-900/30")}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-primary-500", "bg-primary-600")} text-white`}>
                  <Clapperboard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-bold ${c("text-primary-800", "text-primary-300")}`}>المرحلة 1: التأسيس وبناء المحتوى</h3>
                  <p className={`text-xs ${c("text-primary-600", "text-primary-400")}`}>يناير - مارس 2026 (3 أشهر)</p>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      month: "يناير",
                      title: "التحضير والتسجيل",
                      icon: <Camera className="w-5 h-5" />,
                      tasks: [
                        "تجهيز استوديو تسجيل بسيط (إضاءة + كاميرا + مايك)",
                        "المدربة راما تحضّر محتوى أول 3 دورات",
                        "تسجيل 15-20 فيديو تعليمي (كل فيديو 10-20 دقيقة)",
                        "تحضير ملفات PDF ومواد تدريبية مرافقة",
                        "تسجيل نماذج مجانية للتسويق (3-5 فيديوهات قصيرة)",
                      ],
                    },
                    {
                      month: "فبراير",
                      title: "المونتاج والتجهيز",
                      icon: <Monitor className="w-5 h-5" />,
                      tasks: [
                        "مونتاج الفيديوهات وإضافة الغرافيك والترجمة",
                        "رفع المحتوى على المنصة وتنظيم الدورات",
                        "إنشاء اختبارات وتمارين تفاعلية لكل درس",
                        "تصميم صور مصغرة جذابة لكل دورة",
                        "اختبار تجربة المستخدم مع 10 أشخاص مجاناً",
                      ],
                    },
                    {
                      month: "مارس",
                      title: "التسويق قبل الإطلاق",
                      icon: <Megaphone className="w-5 h-5" />,
                      tasks: [
                        "نشر فيديوهات تشويقية على يوتيوب وإنستغرام",
                        "فتح التسجيل المبكر بخصم 50% (Early Bird)",
                        "جمع قائمة بريدية من المهتمين (هدف: 500 شخص)",
                        "التواصل مع 5 مؤثرين عرب للتعاون",
                        "تجهيز حملة واتساب للأصدقاء والمعارف",
                      ],
                    },
                  ].map((month, i) => (
                    <div key={i} className={`p-4 rounded-xl border ${c("border-primary-100 bg-white", "border-primary-800/20 bg-gray-800/50")}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={c("text-primary-600", "text-primary-400")}>{month.icon}</span>
                        <div>
                          <p className={`text-xs font-bold ${c("text-primary-600", "text-primary-400")}`}>{month.month}</p>
                          <p className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{month.title}</p>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {month.tasks.map((task, j) => (
                          <li key={j} className="flex items-start gap-2">
                            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${c("text-primary-500", "text-primary-400")}`} />
                            <span className={`text-[11px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-lg ${c("bg-primary-50 border border-primary-100", "bg-primary-900/20 border border-primary-800/30")}`}>
                  <Target className={`w-5 h-5 shrink-0 ${c("text-primary-600", "text-primary-400")}`} />
                  <p className={`text-xs font-bold ${c("text-primary-700", "text-primary-300")}`}>
                    الهدف نهاية المرحلة: 3 دورات جاهزة + 50 فيديو + 500 مشترك بالقائمة البريدية + 50 طالب مسجل مبكراً
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border overflow-hidden ${c("border-green-200 bg-green-50/30", "border-green-800/30 bg-green-900/10")}`}>
              <div className={`p-4 flex items-center gap-3 ${c("bg-green-100", "bg-green-900/30")}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-green-500", "bg-green-600")} text-white`}>
                  <Rocket className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-bold ${c("text-green-800", "text-green-300")}`}>المرحلة 2: الإطلاق الرسمي والنمو</h3>
                  <p className={`text-xs ${c("text-green-600", "text-green-400")}`}>أبريل - يونيو 2026 (3 أشهر)</p>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      month: "أبريل",
                      title: "الإطلاق الرسمي 🚀",
                      icon: <Sparkles className="w-5 h-5" />,
                      tasks: [
                        "إطلاق المنصة رسمياً مع حملة تسويقية كبيرة",
                        "بث مباشر مع المدربة راما على يوتيوب وإنستغرام",
                        "إطلاق أول 3 دورات مدفوعة + محتوى مجاني تشويقي",
                        "تفعيل كوبونات الخصم للمسجلين المبكرين",
                        "بدء حملات إعلانية مدفوعة على فيسبوك وإنستغرام",
                      ],
                    },
                    {
                      month: "مايو",
                      title: "التوسع والتحسين",
                      icon: <TrendingUp className="w-5 h-5" />,
                      tasks: [
                        "تسجيل دورتين جديدتين بناءً على طلبات الطلاب",
                        "جمع تقييمات وشهادات من أوائل الطلاب",
                        "التواصل مع أول مؤسسة تعليمية للشراكة",
                        "إضافة محتوى تفاعلي: كويزات وتمارين محادثة",
                        "تحسين المنصة بناءً على ملاحظات المستخدمين",
                      ],
                    },
                    {
                      month: "يونيو",
                      title: "أول شراكة مؤسسية",
                      icon: <Building2 className="w-5 h-5" />,
                      tasks: [
                        "توقيع اتفاقية مع أول مؤسسة تعليمية أو معهد",
                        "تقديم عرض تجريبي مجاني لـ 20 موظف/طالب",
                        "بدء التواصل مع جامعات أردنية (3-5 جامعات)",
                        "إطلاق برنامج 'سفير المنصة' مع مؤثرين",
                        "الوصول لأول 200 طالب مدفوع",
                      ],
                    },
                  ].map((month, i) => (
                    <div key={i} className={`p-4 rounded-xl border ${c("border-green-100 bg-white", "border-green-800/20 bg-gray-800/50")}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={c("text-green-600", "text-green-400")}>{month.icon}</span>
                        <div>
                          <p className={`text-xs font-bold ${c("text-green-600", "text-green-400")}`}>{month.month}</p>
                          <p className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{month.title}</p>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {month.tasks.map((task, j) => (
                          <li key={j} className="flex items-start gap-2">
                            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${c("text-green-500", "text-green-400")}`} />
                            <span className={`text-[11px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-lg ${c("bg-green-50 border border-green-100", "bg-green-900/20 border border-green-800/30")}`}>
                  <Target className={`w-5 h-5 shrink-0 ${c("text-green-600", "text-green-400")}`} />
                  <p className={`text-xs font-bold ${c("text-green-700", "text-green-300")}`}>
                    الهدف نهاية المرحلة: 5 دورات + 200 طالب مدفوع + أول شراكة مؤسسية + إيرادات شهرية $3,000+
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border overflow-hidden ${c("border-purple-200 bg-purple-50/30", "border-purple-800/30 bg-purple-900/10")}`}>
              <div className={`p-4 flex items-center gap-3 ${c("bg-purple-100", "bg-purple-900/30")}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-purple-500", "bg-purple-600")} text-white`}>
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-bold ${c("text-purple-800", "text-purple-300")}`}>المرحلة 3: الشراكات والتوسع المؤسسي</h3>
                  <p className={`text-xs ${c("text-purple-600", "text-purple-400")}`}>يوليو - سبتمبر 2026 (3 أشهر)</p>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      month: "يوليو",
                      title: "توسيع المحتوى",
                      icon: <BookOpen className="w-5 h-5" />,
                      tasks: [
                        "ضم مدرب/مدربة ثانية للمنصة (محتوى أعمال أو أطفال)",
                        "إنتاج 3 دورات جديدة متخصصة (IELTS، أعمال، سفر)",
                        "إطلاق محتوى مجاني أسبوعي على يوتيوب (قناة المنصة)",
                        "بدء بودكاست تعليمي قصير 'English in 5 Minutes'",
                        "التقدم لـ 3 جامعات أردنية بعرض شراكة أكاديمية",
                      ],
                    },
                    {
                      month: "أغسطس",
                      title: "الشراكات المؤسسية",
                      icon: <Handshake className="w-5 h-5" />,
                      tasks: [
                        "توقيع شراكة مع جامعة أو معهد أردني",
                        "عرض باقات تدريب للشركات (B2B) - هدف: 3 شركات",
                        "إطلاق باقة 'إنجليزي الموظفين' المخصصة",
                        "تطوير لوحة تحكم مؤسسية لمتابعة تقدم الموظفين",
                        "التقدم لبرامج دعم ريادة الأعمال الأردنية",
                      ],
                    },
                    {
                      month: "سبتمبر",
                      title: "موسم العودة للدراسة",
                      icon: <GraduationCap className="w-5 h-5" />,
                      tasks: [
                        "حملة 'Back to School' مع خصومات للطلاب",
                        "شراكات مع مدارس خاصة (3-5 مدارس أردنية)",
                        "إطلاق دورة 'إنجليزي الأطفال' (6-12 سنة)",
                        "مسابقة تحدي الإنجليزية بجوائز (بناء مجتمع)",
                        "الوصول لـ 500+ طالب مدفوع",
                      ],
                    },
                  ].map((month, i) => (
                    <div key={i} className={`p-4 rounded-xl border ${c("border-purple-100 bg-white", "border-purple-800/20 bg-gray-800/50")}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={c("text-purple-600", "text-purple-400")}>{month.icon}</span>
                        <div>
                          <p className={`text-xs font-bold ${c("text-purple-600", "text-purple-400")}`}>{month.month}</p>
                          <p className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{month.title}</p>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {month.tasks.map((task, j) => (
                          <li key={j} className="flex items-start gap-2">
                            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${c("text-purple-500", "text-purple-400")}`} />
                            <span className={`text-[11px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-lg ${c("bg-purple-50 border border-purple-100", "bg-purple-900/20 border border-purple-800/30")}`}>
                  <Target className={`w-5 h-5 shrink-0 ${c("text-purple-600", "text-purple-400")}`} />
                  <p className={`text-xs font-bold ${c("text-purple-700", "text-purple-300")}`}>
                    الهدف نهاية المرحلة: 8 دورات + 2 مدربين + 500 طالب + 3 شراكات مؤسسية + إيرادات $8,000+/شهر
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`rounded-2xl border overflow-hidden ${c("border-amber-200 bg-amber-50/30", "border-amber-800/30 bg-amber-900/10")}`}>
              <div className={`p-4 flex items-center gap-3 ${c("bg-amber-100", "bg-amber-900/30")}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-amber-500", "bg-amber-600")} text-white`}>
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`font-bold ${c("text-amber-800", "text-amber-300")}`}>المرحلة 4: التثبيت والاستعداد لـ 2027</h3>
                  <p className={`text-xs ${c("text-amber-600", "text-amber-400")}`}>أكتوبر - ديسمبر 2026 (3 أشهر)</p>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      month: "أكتوبر",
                      title: "التوسع الإقليمي",
                      icon: <Globe className="w-5 h-5" />,
                      tasks: [
                        "بدء التسويق في السعودية والإمارات (أكبر أسواق)",
                        "إضافة محتوى يخاطب اللهجات المختلفة (خليجي، مصري)",
                        "شراكة مع مؤثر سعودي أو إماراتي في تعليم الإنجليزية",
                        "إطلاق عروض أسعار بالريال والدرهم",
                        "ضم مدرب/ة ثالث/ة متخصص/ة في IELTS",
                      ],
                    },
                    {
                      month: "نوفمبر",
                      title: "تنويع مصادر الدخل",
                      icon: <CircleDollarSign className="w-5 h-5" />,
                      tasks: [
                        "إطلاق اشتراك شهري VIP ($29/شهر) لكل المحتوى",
                        "بدء بيع كتب إلكترونية تعليمية (ebooks)",
                        "إطلاق جلسات محادثة مباشرة مدفوعة (1-on-1)",
                        "تطوير تطبيق موبايل (MVP) أو PWA",
                        "حملة 'الجمعة البيضاء' بخصومات كبيرة",
                      ],
                    },
                    {
                      month: "ديسمبر",
                      title: "تقييم وتخطيط 2027",
                      icon: <LineChart className="w-5 h-5" />,
                      tasks: [
                        "تقييم شامل لأداء السنة (إيرادات، طلاب، رضا)",
                        "تحليل أكثر الدورات مبيعاً والأقل - تعديل الاستراتيجية",
                        "وضع خطة 2027: هدف 2000 طالب + 5 مدربين",
                        "حملة 'رأس السنة' - عروض بداية سنة جديدة",
                        "تقرير سنوي للمستثمرين المحتملين",
                      ],
                    },
                  ].map((month, i) => (
                    <div key={i} className={`p-4 rounded-xl border ${c("border-amber-100 bg-white", "border-amber-800/20 bg-gray-800/50")}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={c("text-amber-600", "text-amber-400")}>{month.icon}</span>
                        <div>
                          <p className={`text-xs font-bold ${c("text-amber-600", "text-amber-400")}`}>{month.month}</p>
                          <p className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{month.title}</p>
                        </div>
                      </div>
                      <ul className="space-y-2">
                        {month.tasks.map((task, j) => (
                          <li key={j} className="flex items-start gap-2">
                            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${c("text-amber-500", "text-amber-400")}`} />
                            <span className={`text-[11px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className={`flex items-center gap-3 p-3 rounded-lg ${c("bg-amber-50 border border-amber-100", "bg-amber-900/20 border border-amber-800/30")}`}>
                  <Target className={`w-5 h-5 shrink-0 ${c("text-amber-600", "text-amber-400")}`} />
                  <p className={`text-xs font-bold ${c("text-amber-700", "text-amber-300")}`}>
                    الهدف نهاية 2026: 12+ دورة + 3 مدربين + 1000 طالب + 5 شراكات + إيرادات $15,000+/شهر + حضور خليجي
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden mb-10 ${c("border-gray-200", "border-gray-700")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-gray-100", "bg-gray-800")}`}>
              <Calendar className={`w-5 h-5 ${c("text-primary-600", "text-primary-400")}`} />
              <h3 className={`font-bold ${c("text-gray-900", "text-white")}`}>ملخص الأهداف الرقمية - شهر بشهر</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className={c("bg-primary-50", "bg-primary-900/20")}>
                    <th className={`p-2.5 text-right font-bold ${c("text-primary-800", "text-primary-300")}`}>الشهر</th>
                    <th className={`p-2.5 text-center font-bold ${c("text-primary-800", "text-primary-300")}`}>الطلاب</th>
                    <th className={`p-2.5 text-center font-bold ${c("text-primary-800", "text-primary-300")}`}>الدورات</th>
                    <th className={`p-2.5 text-center font-bold ${c("text-primary-800", "text-primary-300")}`}>المدربون</th>
                    <th className={`p-2.5 text-center font-bold ${c("text-primary-800", "text-primary-300")}`}>الإيرادات</th>
                    <th className={`p-2.5 text-center font-bold ${c("text-primary-800", "text-primary-300")}`}>المهمة الرئيسية</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { month: "يناير", students: "0", courses: "0→3", trainers: "1", revenue: "$0", task: "تسجيل المحتوى" },
                    { month: "فبراير", students: "10", courses: "3", trainers: "1", revenue: "$0", task: "مونتاج + اختبار" },
                    { month: "مارس", students: "50", courses: "3", trainers: "1", revenue: "$500", task: "تسجيل مبكر" },
                    { month: "أبريل", students: "100", courses: "3", trainers: "1", revenue: "$2,000", task: "الإطلاق الرسمي" },
                    { month: "مايو", students: "150", courses: "5", trainers: "1", revenue: "$3,000", task: "أول شراكة" },
                    { month: "يونيو", students: "200", courses: "5", trainers: "1", revenue: "$4,000", task: "شراكة مؤسسية" },
                    { month: "يوليو", students: "300", courses: "8", trainers: "2", revenue: "$6,000", task: "مدرب ثاني" },
                    { month: "أغسطس", students: "400", courses: "8", trainers: "2", revenue: "$7,000", task: "B2B + جامعات" },
                    { month: "سبتمبر", students: "500", courses: "10", trainers: "2", revenue: "$8,000", task: "العودة للمدارس" },
                    { month: "أكتوبر", students: "650", courses: "10", trainers: "3", revenue: "$10,000", task: "توسع خليجي" },
                    { month: "نوفمبر", students: "800", courses: "12", trainers: "3", revenue: "$12,000", task: "اشتراك VIP" },
                    { month: "ديسمبر", students: "1000", courses: "12+", trainers: "3", revenue: "$15,000", task: "تقييم + تخطيط" },
                  ].map((row, i) => (
                    <tr key={i} className={`border-t ${c("border-gray-100", "border-gray-800")} ${i % 2 === 0 ? c("bg-white", "bg-gray-900/50") : c("bg-gray-50", "bg-gray-800/30")}`}>
                      <td className={`p-2.5 font-bold ${c("text-gray-900", "text-white")}`}>{row.month}</td>
                      <td className={`p-2.5 text-center font-bold ${c("text-primary-600", "text-primary-400")}`}>{row.students}</td>
                      <td className={`p-2.5 text-center ${c("text-gray-600", "text-gray-400")}`}>{row.courses}</td>
                      <td className={`p-2.5 text-center ${c("text-gray-600", "text-gray-400")}`}>{row.trainers}</td>
                      <td className={`p-2.5 text-center font-bold ${c("text-green-600", "text-green-400")}`}>{row.revenue}</td>
                      <td className={`p-2.5 text-center ${c("text-gray-500", "text-gray-400")}`}>{row.task}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`p-5 rounded-2xl border mb-6 ${c("border-red-200 bg-red-50/30", "border-red-800/30 bg-red-900/10")}`}>
            <div className="flex items-start gap-3">
              <Shield className={`w-6 h-6 shrink-0 mt-0.5 ${c("text-red-600", "text-red-400")}`} />
              <div>
                <h3 className={`font-bold mb-3 ${c("text-red-800", "text-red-300")}`}>التحديات المتوقعة وكيف نتعامل معها</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { challenge: "لا يوجد محتوى مسجل حالياً", solution: "التركيز 100% أول شهرين على التسجيل والإنتاج مع راما. البداية بـ 3 دورات فقط وليس 10" },
                    { challenge: "المنافسة مع منصات كبيرة", solution: "التميز بالمحتوى العربي المخصص واللمسة الشخصية. أسعار تنافسية ومحتوى مجاني على يوتيوب" },
                    { challenge: "صعوبة إقناع المؤسسات", solution: "البدء بعرض تجريبي مجاني. جمع شهادات من الطلاب الأوائل كإثبات جودة" },
                    { challenge: "ميزانية تسويق محدودة", solution: "التركيز على التسويق المجاني: محتوى يوتيوب، واتساب، كلمة الفم. الإعلانات المدفوعة تدريجياً" },
                  ].map((item, i) => (
                    <div key={i} className={`p-3 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                      <p className={`text-xs font-bold mb-1.5 ${c("text-red-700", "text-red-400")}`}>{item.challenge}</p>
                      <p className={`text-[11px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{item.solution}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`p-5 rounded-2xl border ${c("border-primary-200 bg-primary-50/30", "border-primary-800/30 bg-primary-900/10")}`}>
            <div className="flex items-start gap-3">
              <DollarSign className={`w-6 h-6 shrink-0 mt-0.5 ${c("text-primary-600", "text-primary-400")}`} />
              <div>
                <h3 className={`font-bold mb-3 ${c("text-primary-800", "text-primary-300")}`}>الميزانية التقديرية للسنة الأولى</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { item: "تجهيز الاستوديو", cost: "$500-1,000", note: "إضاءة + مايك + خلفية" },
                    { item: "التسويق والإعلانات", cost: "$2,000-4,000", note: "تدريجياً على 9 أشهر" },
                    { item: "أدوات وبرامج", cost: "$600-1,200", note: "مونتاج + تصميم + أدوات" },
                    { item: "المجموع التقريبي", cost: "$3,100-6,200", note: "للسنة الأولى كاملة" },
                  ].map((item, i) => (
                    <div key={i} className={`p-3 rounded-lg text-center ${i === 3 ? c("bg-primary-100 border border-primary-200", "bg-primary-900/30 border border-primary-700") : c("bg-white", "bg-gray-800")}`}>
                      <p className={`text-xs font-bold mb-1 ${c("text-gray-500", "text-gray-400")}`}>{item.item}</p>
                      <p className={`text-sm font-bold ${i === 3 ? c("text-primary-700", "text-primary-300") : c("text-gray-900", "text-white")}`}>{item.cost}</p>
                      <p className={`text-[10px] mt-1 ${c("text-gray-400", "text-gray-500")}`}>{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-gradient-to-b from-gray-50 to-white", "bg-gradient-to-b from-gray-800 to-gray-900")}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-4 ${c("bg-green-100 text-green-700", "bg-green-900/30 text-green-400")}`}>
              <Megaphone className="w-4 h-4" />
              <span>Marketing Plan 2026</span>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-4 ${c("text-gray-900", "text-white")}`}>الخطة التسويقية الشاملة 2026</h2>
            <p className={`max-w-3xl mx-auto leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>
              تقويم تسويقي كامل مربوط بالمناسبات الإسلامية والمواسم العالمية مع استراتيجية سوشال ميديا لكل منصة. كل شهر فيه حملات وعروض وأفكار محتوى جاهزة للتنفيذ.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden mb-10 ${c("border-gray-200", "border-gray-700")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-green-100", "bg-green-900/30")}`}>
              <Moon className={`w-5 h-5 ${c("text-green-700", "text-green-400")}`} />
              <h3 className={`font-bold ${c("text-green-800", "text-white")}`}>التقويم التسويقي 2026 - المناسبات والمواسم</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className={c("bg-green-50", "bg-green-900/20")}>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>الشهر</th>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>المناسبة</th>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>الحملة التسويقية</th>
                    <th className={`p-2.5 text-center font-bold ${c("text-green-800", "text-green-300")}`}>الخصم</th>
                    <th className={`p-2.5 text-right font-bold ${c("text-green-800", "text-green-300")}`}>الكوبون</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { month: "يناير", event: "بداية السنة الجديدة", campaign: "حملة 'ابدأ سنتك بالإنجليزي' - قرار السنة الجديدة", discount: "40%", coupon: "NEWYEAR40" },
                    { month: "فبراير", event: "🌙 بداية رمضان (18 فبراير)", campaign: "حملة 'استعد لرمضان بالإنجليزي' - تعلم أذكار وأدعية بالإنجليزية", discount: "30%", coupon: "RAMADAN30" },
                    { month: "مارس", event: "🌙 رمضان كامل + عيد الفطر (19-20 مارس)", campaign: "عرض 'هدية العيد' - اشترِ دورة واهدِ صديقك دورة مجاناً", discount: "50%", coupon: "EIDGIFT50" },
                    { month: "أبريل", event: "🚀 الإطلاق الرسمي + شوال", campaign: "حملة الإطلاق الكبرى - 'المنصة العربية الأولى لتعليم الإنجليزي'", discount: "50%", coupon: "LAUNCH50" },
                    { month: "مايو", event: "🕋 عيد الأضحى (27 مايو) + يوم عرفة", campaign: "حملة 'عيد مبارك' - خصومات عيد الأضحى + هدايا للمشتركين", discount: "40%", coupon: "ADHA40" },
                    { month: "يونيو", event: "🗓️ رأس السنة الهجرية (16 يونيو)", campaign: "حملة 'بداية جديدة' - سنة هجرية جديدة = مهارة جديدة", discount: "25%", coupon: "HIJRI25" },
                    { month: "يوليو", event: "الإجازة الصيفية", campaign: "حملة 'صيفك إنجليزي' - دورة صيفية مكثفة بسعر خاص", discount: "35%", coupon: "SUMMER35" },
                    { month: "أغسطس", event: "🕌 المولد النبوي (25 أغسطس)", campaign: "حملة 'بمناسبة المولد النبوي' - تعلم سيرة النبي بالإنجليزية", discount: "30%", coupon: "MAWLID30" },
                    { month: "سبتمبر", event: "🎒 العودة للمدارس والجامعات", campaign: "حملة 'Back to School' - خصم خاص للطلاب والمعلمين", discount: "45%", coupon: "SCHOOL45" },
                    { month: "أكتوبر", event: "🌍 التوسع الخليجي", campaign: "حملة 'مرحبا الخليج' - عروض خاصة للسعودية والإمارات", discount: "30%", coupon: "GULF30" },
                    { month: "نوفمبر", event: "🛒 الجمعة البيضاء (27 نوفمبر)", campaign: "أكبر خصم بالسنة - 'الجمعة البيضاء' على كل الدورات", discount: "60%", coupon: "BLACK60" },
                    { month: "ديسمبر", event: "🎄 نهاية السنة + 🌍 يوم اللغة العربية (18 ديسمبر)", campaign: "حملة 'اختم سنتك صح' - عروض نهاية السنة + احتفال باللغة العربية", discount: "40%", coupon: "YEAR40" },
                  ].map((row, i) => (
                    <tr key={i} className={`border-t ${c("border-gray-100", "border-gray-800")} ${i % 2 === 0 ? c("bg-white", "bg-gray-900/50") : c("bg-gray-50", "bg-gray-800/30")}`}>
                      <td className={`p-2.5 font-bold ${c("text-gray-900", "text-white")}`}>{row.month}</td>
                      <td className={`p-2.5 ${c("text-gray-700", "text-gray-300")}`}>{row.event}</td>
                      <td className={`p-2.5 ${c("text-gray-600", "text-gray-400")}`}>{row.campaign}</td>
                      <td className={`p-2.5 text-center font-bold ${c("text-green-600", "text-green-400")}`}>{row.discount}</td>
                      <td className={`p-2.5 font-mono font-bold ${c("text-primary-600", "text-primary-400")}`}>{row.coupon}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden mb-10 ${c("border-indigo-200 bg-indigo-50/30", "border-indigo-800/30 bg-indigo-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-indigo-100", "bg-indigo-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-indigo-500", "bg-indigo-600")} text-white`}>
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-indigo-800", "text-indigo-300")}`}>استراتيجية السوشال ميديا - كل منصة بخطة</h3>
                <p className={`text-xs ${c("text-indigo-600", "text-indigo-400")}`}>خطة محتوى أسبوعية لكل منصة مع أنواع المحتوى والتوقيت</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    platform: "يوتيوب",
                    icon: <Youtube className="w-5 h-5" />,
                    color: "red",
                    frequency: "2-3 فيديوهات/أسبوع",
                    content: [
                      "دروس تعليمية كاملة (10-20 دقيقة) - الدورات المجانية",
                      "Shorts قصيرة (60 ثانية) - كلمة اليوم أو عبارة مفيدة",
                      "بث مباشر أسبوعي - Q&A مع المدربة راما",
                      "فيديوهات قبل/بعد - قصص نجاح الطلاب",
                    ],
                    bestTime: "2:00 - 5:00 مساءً (توقيت الأردن)",
                    goal: "10K مشترك نهاية 2026",
                  },
                  {
                    platform: "إنستغرام",
                    icon: <Instagram className="w-5 h-5" />,
                    color: "pink",
                    frequency: "منشور يومي + 3-5 ستوري",
                    content: [
                      "Reels تعليمية قصيرة (15-30 ثانية) - نصائح سريعة",
                      "كاروسيل (Carousel) - 10 كلمات جديدة كل يوم",
                      "ستوري تفاعلية - كويزات واستطلاعات يومية",
                      "بوستات تحفيزية - اقتباسات وقصص نجاح بالإنجليزي",
                    ],
                    bestTime: "7:00 - 9:00 مساءً",
                    goal: "15K متابع نهاية 2026",
                  },
                  {
                    platform: "تيك توك",
                    icon: <Clapperboard className="w-5 h-5" />,
                    color: "gray",
                    frequency: "1-2 فيديو يومياً",
                    content: [
                      "فيديوهات ترندينغ - تعلم إنجليزي مع الترندات",
                      "تحديات لغوية - 'نطق هالكلمة صح'",
                      "ردود فعل على أخطاء شائعة بالإنجليزي",
                      "محتوى كوميدي تعليمي - مواقف يومية مضحكة",
                    ],
                    bestTime: "6:00 - 10:00 مساءً",
                    goal: "20K متابع نهاية 2026",
                  },
                  {
                    platform: "فيسبوك",
                    icon: <Facebook className="w-5 h-5" />,
                    color: "blue",
                    frequency: "3-4 منشورات/أسبوع",
                    content: [
                      "منشورات تعليمية مفصلة - شرح قواعد ومواضيع",
                      "مجموعة فيسبوك 'عائلة عربي مع إنجليزي' - مجتمع تعليمي",
                      "إعلانات مدفوعة مستهدفة - حسب العمر والاهتمام",
                      "بث مباشر شهري - درس مجاني مفتوح للجميع",
                    ],
                    bestTime: "12:00 - 2:00 ظهراً و8:00 مساءً",
                    goal: "5K متابع + 2K عضو بالمجموعة",
                  },
                  {
                    platform: "واتساب",
                    icon: <Phone className="w-5 h-5" />,
                    color: "green",
                    frequency: "3 رسائل/أسبوع",
                    content: [
                      "رسالة يومية - 'كلمة اليوم' مع النطق والمثال",
                      "إشعارات العروض والخصومات الخاصة",
                      "مجموعات واتساب تعليمية (محادثة بالإنجليزي)",
                      "رسائل شخصية للمتابعة مع الطلاب المسجلين",
                    ],
                    bestTime: "9:00 صباحاً و7:00 مساءً",
                    goal: "3K جهة اتصال نهاية 2026",
                  },
                  {
                    platform: "تويتر/X",
                    icon: <Hash className="w-5 h-5" />,
                    color: "sky",
                    frequency: "2-3 تغريدات/يوم",
                    content: [
                      "ثريدات تعليمية - '10 أخطاء شائعة بالإنجليزي'",
                      "تغريدات سريعة - نصيحة أو كلمة جديدة",
                      "التفاعل مع الترندات - ربط الأحداث بالتعلم",
                      "إعادة نشر محتوى الطلاب وشهاداتهم",
                    ],
                    bestTime: "10:00 صباحاً و9:00 مساءً",
                    goal: "5K متابع نهاية 2026",
                  },
                ].map((platform, i) => {
                  const colorMap: Record<string, { border: string; bg: string; text: string; iconBg: string }> = {
                    red: { border: c("border-red-100", "border-red-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-red-600", "text-red-400"), iconBg: c("bg-red-100", "bg-red-900/30") },
                    pink: { border: c("border-pink-100", "border-pink-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-pink-600", "text-pink-400"), iconBg: c("bg-pink-100", "bg-pink-900/30") },
                    gray: { border: c("border-gray-200", "border-gray-700"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-gray-700", "text-gray-300"), iconBg: c("bg-gray-100", "bg-gray-800") },
                    blue: { border: c("border-blue-100", "border-blue-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-blue-600", "text-blue-400"), iconBg: c("bg-blue-100", "bg-blue-900/30") },
                    green: { border: c("border-green-100", "border-green-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-green-600", "text-green-400"), iconBg: c("bg-green-100", "bg-green-900/30") },
                    sky: { border: c("border-sky-100", "border-sky-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-sky-600", "text-sky-400"), iconBg: c("bg-sky-100", "bg-sky-900/30") },
                  };
                  const colors = colorMap[platform.color];
                  return (
                    <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                      className={`p-4 rounded-xl border ${colors.border} ${colors.bg}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.iconBg}`}>
                          <span className={colors.text}>{platform.icon}</span>
                        </div>
                        <div>
                          <p className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{platform.platform}</p>
                          <p className={`text-[10px] ${colors.text}`}>{platform.frequency}</p>
                        </div>
                      </div>
                      <ul className="space-y-1.5 mb-3">
                        {platform.content.map((item, j) => (
                          <li key={j} className="flex items-start gap-1.5">
                            <CheckCircle2 className={`w-3 h-3 shrink-0 mt-0.5 ${colors.text}`} />
                            <span className={`text-[10px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <div className={`pt-2 border-t ${c("border-gray-100", "border-gray-700")} flex justify-between items-center`}>
                        <span className={`text-[10px] ${c("text-gray-400", "text-gray-500")}`}>أفضل وقت: {platform.bestTime}</span>
                        <span className={`text-[10px] font-bold ${colors.text}`}>{platform.goal}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden mb-10 ${c("border-amber-200 bg-amber-50/30", "border-amber-800/30 bg-amber-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-amber-100", "bg-amber-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-amber-500", "bg-amber-600")} text-white`}>
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-amber-800", "text-amber-300")}`}>حملات المناسبات الإسلامية - تفاصيل كاملة</h3>
                <p className={`text-xs ${c("text-amber-600", "text-amber-400")}`}>أفكار محتوى وعروض مخصصة لكل مناسبة إسلامية في 2026</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    event: "🌙 رمضان المبارك",
                    date: "18 فبراير - 19 مارس 2026",
                    color: "purple",
                    ideas: [
                      "سلسلة 'كلمة رمضانية بالإنجليزي' يومياً (30 كلمة)",
                      "فيديو 'كيف تشرح رمضان لصديقك الأجنبي'",
                      "تحدي رمضان: تعلم 5 كلمات يومياً طوال الشهر",
                      "محتوى خاص: أدعية وأذكار بالإنجليزي مع النطق",
                      "بث مباشر أسبوعي بعد الإفطار - درس مجاني",
                    ],
                    offer: "خصم 30% طوال رمضان + محتوى مجاني يومي",
                  },
                  {
                    event: "🎉 عيد الفطر المبارك",
                    date: "19-20 مارس 2026",
                    color: "green",
                    ideas: [
                      "حملة 'هدية العيد' - اشترِ دورة واهدِ واحدة مجاناً",
                      "فيديو 'كيف تقول عيد مبارك بـ 10 لغات'",
                      "مسابقة العيد: أفضل تهنئة عيد بالإنجليزي تفوز بدورة",
                      "كاروسيل: عبارات تهنئة العيد بالإنجليزي",
                      "ستوري تفاعلية: شاركنا عيدك بالإنجليزي",
                    ],
                    offer: "خصم 50% لمدة أسبوع + هدية دورة لصديق",
                  },
                  {
                    event: "🕋 عيد الأضحى + الحج",
                    date: "25-27 مايو 2026",
                    color: "teal",
                    ideas: [
                      "سلسلة 'مصطلحات الحج بالإنجليزي' (10 فيديوهات قصيرة)",
                      "فيديو 'كيف تشرح الحج لغير المسلمين'",
                      "محتوى خاص: مناسك الحج بالإنجليزي مع الرسومات",
                      "تحدي: ترجم خطبة عيد الأضحى بالإنجليزي",
                      "كاروسيل: قصة سيدنا إبراهيم بالإنجليزي",
                    ],
                    offer: "خصم 40% + محتوى حصري عن الحج بالإنجليزي",
                  },
                  {
                    event: "🕌 المولد النبوي الشريف",
                    date: "25 أغسطس 2026",
                    color: "emerald",
                    ideas: [
                      "سلسلة 'سيرة النبي بالإنجليزي' (5 فيديوهات)",
                      "فيديو 'صفات النبي محمد ﷺ بالإنجليزي'",
                      "كاروسيل: 10 أحاديث نبوية مترجمة بالإنجليزي",
                      "مسابقة: أفضل ترجمة لحديث نبوي تفوز بجائزة",
                      "بث مباشر: قصص من السيرة النبوية بالإنجليزي",
                    ],
                    offer: "خصم 30% + سلسلة السيرة النبوية مجاناً",
                  },
                ].map((item, i) => {
                  const eventColorMap: Record<string, { border: string; bg: string; text: string; headerBg: string }> = {
                    purple: { border: c("border-purple-100", "border-purple-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-purple-600", "text-purple-400"), headerBg: c("bg-purple-50", "bg-purple-900/20") },
                    green: { border: c("border-green-100", "border-green-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-green-600", "text-green-400"), headerBg: c("bg-green-50", "bg-green-900/20") },
                    teal: { border: c("border-teal-100", "border-teal-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-teal-600", "text-teal-400"), headerBg: c("bg-teal-50", "bg-teal-900/20") },
                    emerald: { border: c("border-emerald-100", "border-emerald-800/20"), bg: c("bg-white", "bg-gray-800/50"), text: c("text-emerald-600", "text-emerald-400"), headerBg: c("bg-emerald-50", "bg-emerald-900/20") },
                  };
                  const colors = eventColorMap[item.color];
                  return (
                    <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                      className={`rounded-xl border overflow-hidden ${colors.border}`}>
                      <div className={`p-3 ${colors.headerBg}`}>
                        <h4 className={`font-bold text-sm ${c("text-gray-900", "text-white")}`}>{item.event}</h4>
                        <p className={`text-[10px] ${colors.text}`}>{item.date}</p>
                      </div>
                      <div className={`p-3 ${colors.bg}`}>
                        <p className={`text-[10px] font-bold mb-2 ${c("text-gray-500", "text-gray-400")}`}>أفكار المحتوى:</p>
                        <ul className="space-y-1.5 mb-3">
                          {item.ideas.map((idea, j) => (
                            <li key={j} className="flex items-start gap-1.5">
                              <CheckCircle2 className={`w-3 h-3 shrink-0 mt-0.5 ${colors.text}`} />
                              <span className={`text-[10px] leading-relaxed ${c("text-gray-600", "text-gray-400")}`}>{idea}</span>
                            </li>
                          ))}
                        </ul>
                        <div className={`p-2 rounded-lg ${colors.headerBg}`}>
                          <p className={`text-[10px] font-bold ${colors.text}`}>{item.offer}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`rounded-2xl border overflow-hidden mb-10 ${c("border-rose-200 bg-rose-50/30", "border-rose-800/30 bg-rose-900/10")}`}>
            <div className={`p-4 flex items-center gap-3 ${c("bg-rose-100", "bg-rose-900/30")}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c("bg-rose-500", "bg-rose-600")} text-white`}>
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className={`font-bold ${c("text-rose-800", "text-rose-300")}`}>أفكار محتوى فيروسي - المحتوى اللي بينتشر</h3>
                <p className={`text-xs ${c("text-rose-600", "text-rose-400")}`}>أنواع المحتوى الأكثر انتشاراً وتفاعلاً مع الجمهور العربي</p>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { title: "تحديات لغوية", desc: "'نطق هالكلمة صح'، 'ترجم هالجملة'، 'أكمل المحادثة'", icon: <Trophy className="w-5 h-5" />, engagement: "مشاركة عالية" },
                  { title: "أخطاء شائعة", desc: "'أخطاء العرب بالإنجليزي'، 'لا تقول كذا قول كذا'", icon: <Zap className="w-5 h-5" />, engagement: "تفاعل عالي جداً" },
                  { title: "قبل وبعد", desc: "فيديوهات تحول مستوى الطلاب - قبل الدورة وبعدها", icon: <TrendingUp className="w-5 h-5" />, engagement: "إقناع قوي" },
                  { title: "مواقف يومية", desc: "'بالمطعم'، 'بالمطار'، 'بمقابلة عمل' - محادثات واقعية", icon: <MessageCircle className="w-5 h-5" />, engagement: "محتوى عملي" },
                  { title: "ترجمة أغاني", desc: "ترجمة أغاني إنجليزية مشهورة مع شرح المعاني والعبارات", icon: <Mic className="w-5 h-5" />, engagement: "جذب شريحة الشباب" },
                  { title: "مسابقات أسبوعية", desc: "كويز أسبوعي بجائزة - خصم أو دورة مجانية للفائز", icon: <PartyPopper className="w-5 h-5" />, engagement: "بناء مجتمع" },
                ].map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                    className={`p-4 rounded-xl border ${c("border-rose-100 bg-white", "border-rose-800/20 bg-gray-800/50")}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={c("text-rose-600", "text-rose-400")}>{item.icon}</span>
                      <h4 className={`text-sm font-bold ${c("text-gray-900", "text-white")}`}>{item.title}</h4>
                    </div>
                    <p className={`text-[10px] leading-relaxed mb-2 ${c("text-gray-600", "text-gray-400")}`}>{item.desc}</p>
                    <span className={`text-[10px] font-bold ${c("text-rose-600", "text-rose-400")}`}>{item.engagement}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`p-5 rounded-2xl border ${c("border-blue-200 bg-blue-50/30", "border-blue-800/30 bg-blue-900/10")}`}>
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className={`w-5 h-5 ${c("text-blue-600", "text-blue-400")}`} />
                <h3 className={`font-bold ${c("text-blue-800", "text-blue-300")}`}>ميزانية التسويق الشهرية</h3>
              </div>
              <div className="space-y-3">
                {[
                  { channel: "إعلانات فيسبوك/إنستغرام", budget: "$150-300", percent: "40%" },
                  { channel: "إعلانات يوتيوب", budget: "$50-100", percent: "15%" },
                  { channel: "إعلانات تيك توك", budget: "$50-100", percent: "15%" },
                  { channel: "تعاون مع مؤثرين", budget: "$100-200", percent: "20%" },
                  { channel: "أدوات تصميم ومونتاج", budget: "$30-50", percent: "10%" },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center justify-between p-2.5 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                    <span className={`text-[11px] ${c("text-gray-700", "text-gray-300")}`}>{item.channel}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-bold ${c("text-blue-600", "text-blue-400")}`}>{item.budget}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded ${c("bg-blue-100 text-blue-600", "bg-blue-900/30 text-blue-400")}`}>{item.percent}</span>
                    </div>
                  </div>
                ))}
                <div className={`p-3 rounded-lg text-center ${c("bg-blue-100 border border-blue-200", "bg-blue-900/30 border border-blue-700")}`}>
                  <p className={`text-xs font-bold ${c("text-blue-800", "text-blue-300")}`}>المجموع: $380-750/شهر (تزيد تدريجياً مع نمو الإيرادات)</p>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`p-5 rounded-2xl border ${c("border-violet-200 bg-violet-50/30", "border-violet-800/30 bg-violet-900/10")}`}>
              <div className="flex items-center gap-2 mb-4">
                <Target className={`w-5 h-5 ${c("text-violet-600", "text-violet-400")}`} />
                <h3 className={`font-bold ${c("text-violet-800", "text-violet-300")}`}>مؤشرات الأداء (KPIs)</h3>
              </div>
              <div className="space-y-3">
                {[
                  { metric: "إجمالي المتابعين (كل المنصات)", target: "50,000+", current: "0" },
                  { metric: "معدل التفاعل (Engagement Rate)", target: "5-8%", current: "-" },
                  { metric: "مشاهدات يوتيوب شهرياً", target: "100K+", current: "0" },
                  { metric: "تحويل من محتوى مجاني لمدفوع", target: "3-5%", current: "-" },
                  { metric: "تكلفة اكتساب عميل (CAC)", target: "أقل من $15", current: "-" },
                ].map((item, i) => (
                  <div key={i} className={`p-2.5 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                    <p className={`text-[11px] ${c("text-gray-600", "text-gray-400")}`}>{item.metric}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className={`text-xs font-bold ${c("text-violet-600", "text-violet-400")}`}>الهدف: {item.target}</span>
                      <span className={`text-[10px] ${c("text-gray-400", "text-gray-500")}`}>الحالي: {item.current}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className={`p-5 rounded-2xl border ${c("border-primary-200 bg-primary-50/30", "border-primary-800/30 bg-primary-900/10")}`}>
            <div className="flex items-start gap-3">
              <Lightbulb className={`w-6 h-6 shrink-0 mt-0.5 ${c("text-primary-600", "text-primary-400")}`} />
              <div>
                <h3 className={`font-bold mb-3 ${c("text-primary-800", "text-primary-300")}`}>نصائح ذهبية للتسويق</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { tip: "80% محتوى مفيد مجاني + 20% ترويج", detail: "لا تسوّق طول الوقت. قدّم قيمة حقيقية والناس بتيجي لحالها" },
                    { tip: "استخدم اللهجة المحلية مش الفصحى", detail: "الناس تتفاعل أكثر مع المحتوى اللي بيحكي بلهجتهم. خاطب كل بلد بلهجته" },
                    { tip: "الاستمرارية أهم من الكمية", detail: "أفضل تنشر 3 محتويات ممتازة بالأسبوع من 10 محتويات عادية" },
                    { tip: "تابع الأرقام وعدّل", detail: "كل أسبوع شوف شو اللي نجح وشو اللي ما نجح. عدّل الخطة بناءً على النتائج" },
                  ].map((item, i) => (
                    <div key={i} className={`p-3 rounded-lg ${c("bg-white", "bg-gray-800")}`}>
                      <p className={`text-xs font-bold mb-1 ${c("text-primary-700", "text-primary-300")}`}>{item.tip}</p>
                      <p className={`text-[11px] leading-relaxed ${c("text-gray-500", "text-gray-400")}`}>{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className={`py-16 ${c("bg-gradient-to-br from-primary-600 to-blue-700", "bg-gradient-to-br from-primary-800 to-gray-800")}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Rocket className="w-12 h-12 text-amber-300 mx-auto mb-6" />
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">الخلاصة</h2>
            <p className="text-base sm:text-lg text-blue-100 leading-relaxed max-w-2xl mx-auto mb-6">
              نموذج العمل التجاري لمنصة «عربي مع إنجليزي» مبني على تقديم قيمة حقيقية للمتعلم العربي، مدعوم بدراسة سوق شاملة وخطة تسويقية احترافية واستراتيجية توسع مدروسة. نسعى لبناء أكبر منصة عربية متخصصة في تعليم الإنجليزية من الأردن إلى العالم العربي.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-white/80 text-sm">
              <div className="flex items-center gap-2"><Shield className="w-5 h-5 text-amber-300" /><span>نموذج مستدام</span></div>
              <div className="flex items-center gap-2"><Users className="w-5 h-5 text-amber-300" /><span>تركيز على العميل</span></div>
              <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-amber-300" /><span>نمو متسارع</span></div>
              <div className="flex items-center gap-2"><Award className="w-5 h-5 text-amber-300" /><span>تميز تنافسي</span></div>
              <div className="flex items-center gap-2"><MapPin className="w-5 h-5 text-amber-300" /><span>دراسة سوق شاملة</span></div>
              <div className="flex items-center gap-2"><Megaphone className="w-5 h-5 text-amber-300" /><span>خطة تسويقية</span></div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className={`py-6 border-t ${c("bg-white border-gray-200", "bg-gray-900 border-gray-800")}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className={`text-xs ${c("text-gray-400", "text-gray-500")}`}>
            نموذج العمل التجاري - منصة عربي مع إنجليزي | وثيقة سرية للاستخدام الداخلي
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {selectedBlock && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSelectedBlock(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl ${c("bg-white", "bg-gray-800 border border-gray-700")}`}>
              <div className={`sticky top-0 p-5 pb-4 border-b ${c("bg-white border-gray-100", "bg-gray-800 border-gray-700")} z-10`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${selectedBlock.iconBg}`}>
                      <span className={selectedBlock.color}>{selectedBlock.icon}</span>
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold ${c("text-gray-900", "text-white")}`}>{selectedBlock.title}</h3>
                      <p className={`text-sm ${c("text-gray-400", "text-gray-500")}`}>{selectedBlock.titleEn}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedBlock(null)} className={`p-1.5 rounded-lg ${c("hover:bg-gray-100 text-gray-400", "hover:bg-gray-700 text-gray-500")}`}>
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className={`p-4 rounded-xl ${selectedBlock.bgColor}`}>
                  <p className={`text-sm leading-relaxed ${c("text-gray-700", "text-gray-300")}`}>{selectedBlock.description}</p>
                </div>

                <div className="space-y-3">
                  {selectedBlock.items.map((item, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      className={`p-4 rounded-xl border ${c("border-gray-100 bg-gray-50", "border-gray-700 bg-gray-800/50")}`}>
                      <div className="flex items-start gap-2.5">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold text-white ${
                          selectedBlock.id === "partners" ? "bg-purple-500" :
                          selectedBlock.id === "activities" ? "bg-blue-500" :
                          selectedBlock.id === "value" ? "bg-amber-500" :
                          selectedBlock.id === "relations" ? "bg-pink-500" :
                          selectedBlock.id === "segments" ? "bg-green-500" :
                          selectedBlock.id === "resources" ? "bg-teal-500" :
                          selectedBlock.id === "channels" ? "bg-indigo-500" :
                          selectedBlock.id === "costs" ? "bg-red-500" :
                          "bg-emerald-500"
                        }`}>{i + 1}</div>
                        <div>
                          <h4 className={`font-bold text-sm ${c("text-gray-900", "text-white")}`}>{item.text}</h4>
                          {item.detail && <p className={`text-xs leading-relaxed mt-1.5 ${c("text-gray-500", "text-gray-400")}`}>{item.detail}</p>}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
