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

      <section className={`py-16 ${c("bg-gradient-to-br from-primary-600 to-blue-700", "bg-gradient-to-br from-primary-800 to-gray-800")}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Rocket className="w-12 h-12 text-amber-300 mx-auto mb-6" />
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">الخلاصة</h2>
            <p className="text-base sm:text-lg text-blue-100 leading-relaxed max-w-2xl mx-auto mb-6">
              نموذج العمل التجاري لمنصة «عربي مع إنجليزي» مبني على تقديم قيمة حقيقية للمتعلم العربي من خلال محتوى تعليمي مصمم خصيصاً لاحتياجاته، مع نظام إيرادات متنوع يضمن الاستدامة والنمو. نسعى لبناء أكبر منصة عربية متخصصة في تعليم الإنجليزية.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 text-white/80 text-sm">
              <div className="flex items-center gap-2"><Shield className="w-5 h-5 text-amber-300" /><span>نموذج مستدام</span></div>
              <div className="flex items-center gap-2"><Users className="w-5 h-5 text-amber-300" /><span>تركيز على العميل</span></div>
              <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-amber-300" /><span>نمو متسارع</span></div>
              <div className="flex items-center gap-2"><Award className="w-5 h-5 text-amber-300" /><span>تميز تنافسي</span></div>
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
