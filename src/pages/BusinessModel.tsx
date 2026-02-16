import React, { useState } from "react";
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
  items: string[];
  gridArea: string;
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

  const canvasBlocks: CanvasBlock[] = [
    {
      id: "partners",
      title: "الشركاء الرئيسيون",
      titleEn: "Key Partners",
      icon: <Handshake className="w-5 h-5" />,
      color: "from-purple-500/20 to-purple-600/10 border-purple-400/30",
      items: [
        "مدربون معتمدون في تعليم الإنجليزية",
        "منصات دفع إلكتروني (فوري، بايبال)",
        "مؤسسات تعليمية وجامعات",
        "ناشرون لمحتوى تعليمي",
        "شركاء تقنيون لاستضافة المنصة",
        "مؤثرون في مجال التعليم",
      ],
      gridArea: "partners",
    },
    {
      id: "activities",
      title: "الأنشطة الرئيسية",
      titleEn: "Key Activities",
      icon: <Settings className="w-5 h-5" />,
      color: "from-blue-500/20 to-blue-600/10 border-blue-400/30",
      items: [
        "تطوير المحتوى التعليمي التفاعلي",
        "إنتاج دروس فيديو وصوت احترافية",
        "تصميم اختبارات وتمارين تفاعلية",
        "دعم فني ومتابعة الطلاب",
        "تحديث المنهج بشكل مستمر",
        "التسويق الرقمي واكتساب العملاء",
      ],
      gridArea: "activities",
    },
    {
      id: "value",
      title: "القيمة المقدمة",
      titleEn: "Value Proposition",
      icon: <Lightbulb className="w-5 h-5" />,
      color: "from-amber-500/20 to-amber-600/10 border-amber-400/30",
      items: [
        "تعليم إنجليزي مصمم خصيصاً للعرب",
        "محتوى باللهجة والثقافة العربية",
        "نظام نقاط وإنجازات تحفيزي",
        "شهادات معتمدة عند إتمام الدورات",
        "دعم مباشر من مدربين محترفين",
        "أسعار مناسبة مع خطط مرنة",
        "تعلم في أي وقت ومن أي مكان",
      ],
      gridArea: "value",
    },
    {
      id: "relations",
      title: "علاقات العملاء",
      titleEn: "Customer Relations",
      icon: <Heart className="w-5 h-5" />,
      color: "from-pink-500/20 to-pink-600/10 border-pink-400/30",
      items: [
        "دعم فني عبر واتساب والبريد",
        "مجتمع تعليمي تفاعلي",
        "متابعة شخصية لتقدم الطالب",
        "إشعارات وتذكيرات ذكية",
        "برنامج ولاء ومكافآت",
        "استطلاعات رأي دورية",
      ],
      gridArea: "relations",
    },
    {
      id: "segments",
      title: "شرائح العملاء",
      titleEn: "Customer Segments",
      icon: <Users className="w-5 h-5" />,
      color: "from-green-500/20 to-green-600/10 border-green-400/30",
      items: [
        "طلاب عرب يتعلمون الإنجليزية (18-35)",
        "موظفون يحتاجون إنجليزي أعمال",
        "طلاب يستعدون لاختبارات IELTS/TOEFL",
        "أمهات وآباء لتعليم أطفالهم",
        "مهاجرون عرب في دول أجنبية",
        "شركات تدرب موظفيها",
      ],
      gridArea: "segments",
    },
    {
      id: "resources",
      title: "الموارد الرئيسية",
      titleEn: "Key Resources",
      icon: <Package className="w-5 h-5" />,
      color: "from-teal-500/20 to-teal-600/10 border-teal-400/30",
      items: [
        "فريق تطوير تقني متخصص",
        "محتوى تعليمي حصري ومرخص",
        "منصة ويب وتطبيقات حديثة",
        "بنية تحتية سحابية موثوقة",
        "فريق مدربين مؤهلين",
        "قاعدة بيانات طلاب وتحليلات",
      ],
      gridArea: "resources",
    },
    {
      id: "channels",
      title: "قنوات التوزيع",
      titleEn: "Channels",
      icon: <Megaphone className="w-5 h-5" />,
      color: "from-indigo-500/20 to-indigo-600/10 border-indigo-400/30",
      items: [
        "الموقع الإلكتروني الرسمي",
        "تطبيق الهاتف المحمول",
        "وسائل التواصل الاجتماعي",
        "إعلانات جوجل وفيسبوك",
        "شراكات مع مؤثرين",
        "التسويق بالمحتوى (يوتيوب، بودكاست)",
        "البريد الإلكتروني والواتساب",
      ],
      gridArea: "channels",
    },
    {
      id: "costs",
      title: "هيكل التكاليف",
      titleEn: "Cost Structure",
      icon: <TrendingUp className="w-5 h-5" />,
      color: "from-red-500/20 to-red-600/10 border-red-400/30",
      items: [
        "رواتب فريق التطوير والمدربين",
        "تكاليف الاستضافة والبنية التحتية",
        "إنتاج المحتوى التعليمي",
        "تكاليف التسويق والإعلانات",
        "رسوم بوابات الدفع",
        "أدوات وبرمجيات تشغيلية",
      ],
      gridArea: "costs",
    },
    {
      id: "revenue",
      title: "مصادر الإيرادات",
      titleEn: "Revenue Streams",
      icon: <DollarSign className="w-5 h-5" />,
      color: "from-emerald-500/20 to-emerald-600/10 border-emerald-400/30",
      items: [
        "اشتراكات شهرية وسنوية",
        "بيع دورات فردية",
        "رسوم اختبارات وشهادات",
        "باقات تدريب للشركات (B2B)",
        "كتب إلكترونية مدفوعة",
        "عمولات من شراكات المدربين",
        "إعلانات مستهدفة (مستقبلاً)",
      ],
      gridArea: "revenue",
    },
  ];

  if (!isAuthenticated) {
    return (
      <div
        dir="rtl"
        className={`min-h-screen flex items-center justify-center font-cairo ${
          isDark
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
            : "bg-gradient-to-br from-sky-50 via-white to-blue-50"
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`w-full max-w-md mx-4 p-8 rounded-2xl shadow-2xl ${
            isDark
              ? "bg-gray-800/80 border border-gray-700/50"
              : "bg-white/90 border border-gray-200/50"
          } backdrop-blur-sm`}
        >
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  isDark ? "bg-primary-500/20" : "bg-primary-100"
                }`}
              >
                <Lock
                  className={`w-8 h-8 ${
                    isDark ? "text-primary-400" : "text-primary-600"
                  }`}
                />
              </div>
            </div>
            <h1
              className={`text-2xl font-bold mb-2 ${
                isDark ? "text-white" : "text-gray-900"
              }`}
            >
              نموذج العمل التجاري
            </h1>
            <p
              className={`text-sm ${
                isDark ? "text-gray-400" : "text-gray-500"
              }`}
            >
              أدخل كلمة المرور للوصول
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="كلمة المرور"
                className={`w-full px-4 py-3 pr-4 pl-12 rounded-xl text-right outline-none transition-all ${
                  isDark
                    ? "bg-gray-700/50 border border-gray-600 text-white placeholder:text-gray-400 focus:border-primary-500"
                    : "bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-primary-500"
                } ${error ? "border-red-500" : ""}`}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                  isDark
                    ? "text-gray-400 hover:text-gray-300"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm text-center"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-primary-500/25"
            >
              دخول
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className={`text-sm flex items-center justify-center gap-1 ${
                isDark
                  ? "text-gray-400 hover:text-primary-400"
                  : "text-gray-500 hover:text-primary-600"
              } transition-colors`}
            >
              <ArrowLeft className="w-4 h-4" />
              العودة للموقع
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className={`min-h-screen font-cairo ${
        isDark
          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
          : "bg-gradient-to-br from-sky-50 via-white to-blue-50"
      }`}
    >
      <header
        className={`sticky top-0 z-50 backdrop-blur-md border-b ${
          isDark
            ? "bg-gray-900/80 border-gray-700/50"
            : "bg-white/80 border-gray-200/50"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <div>
              <h1
                className={`text-lg font-bold ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                Business Model Canvas
              </h1>
              <p
                className={`text-xs ${
                  isDark ? "text-gray-400" : "text-gray-500"
                }`}
              >
                نموذج العمل التجاري - عربي مع إنجليزي
              </p>
            </div>
          </div>
          <Link
            to="/"
            className={`flex items-center gap-1 text-sm px-4 py-2 rounded-lg transition-colors ${
              isDark
                ? "text-gray-300 hover:bg-gray-700/50"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            العودة
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Target
              className={`w-6 h-6 ${
                isDark ? "text-primary-400" : "text-primary-600"
              }`}
            />
            <h2
              className={`text-3xl font-bold ${
                isDark ? "text-white" : "text-gray-900"
              }`}
            >
              نموذج العمل التجاري
            </h2>
          </div>
          <p
            className={`text-lg ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Business Model Canvas - منصة عربي مع إنجليزي
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 auto-rows-auto">
          {/* Row 1: Partners | Activities | Value Prop | Relations | Segments */}
          {canvasBlocks.slice(0, 5).map((block, index) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              onClick={() => setSelectedBlock(block)}
              className={`cursor-pointer group rounded-xl border p-4 bg-gradient-to-br ${
                block.color
              } ${
                isDark
                  ? "hover:border-white/20"
                  : "hover:border-gray-400/50"
              } transition-all hover:shadow-lg hover:-translate-y-1 ${
                block.id === "value"
                  ? "lg:row-span-2 md:col-span-2 lg:col-span-1"
                  : ""
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={isDark ? "text-gray-300" : "text-gray-700"}
                >
                  {block.icon}
                </span>
                <div>
                  <h3
                    className={`font-bold text-sm ${
                      isDark ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {block.title}
                  </h3>
                  <p
                    className={`text-[10px] ${
                      isDark ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    {block.titleEn}
                  </p>
                </div>
              </div>
              <ul className="space-y-1.5">
                {block.items.slice(0, 4).map((item, i) => (
                  <li
                    key={i}
                    className={`text-xs flex items-start gap-1.5 ${
                      isDark ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    <span className="text-primary-500 mt-0.5 shrink-0">
                      •
                    </span>
                    {item}
                  </li>
                ))}
                {block.items.length > 4 && (
                  <li
                    className={`text-[10px] ${
                      isDark ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    +{block.items.length - 4} المزيد...
                  </li>
                )}
              </ul>
            </motion.div>
          ))}

          {/* Row 2: Resources | Channels */}
          {canvasBlocks.slice(5, 7).map((block, index) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (index + 5) * 0.08 }}
              onClick={() => setSelectedBlock(block)}
              className={`cursor-pointer group rounded-xl border p-4 bg-gradient-to-br ${
                block.color
              } ${
                isDark
                  ? "hover:border-white/20"
                  : "hover:border-gray-400/50"
              } transition-all hover:shadow-lg hover:-translate-y-1 lg:col-span-2`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={isDark ? "text-gray-300" : "text-gray-700"}
                >
                  {block.icon}
                </span>
                <div>
                  <h3
                    className={`font-bold text-sm ${
                      isDark ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {block.title}
                  </h3>
                  <p
                    className={`text-[10px] ${
                      isDark ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    {block.titleEn}
                  </p>
                </div>
              </div>
              <ul className="space-y-1.5">
                {block.items.map((item, i) => (
                  <li
                    key={i}
                    className={`text-xs flex items-start gap-1.5 ${
                      isDark ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    <span className="text-primary-500 mt-0.5 shrink-0">
                      •
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          {/* Row 3: Costs | Revenue - spanning full width */}
          {canvasBlocks.slice(7, 9).map((block, index) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (index + 7) * 0.08 }}
              onClick={() => setSelectedBlock(block)}
              className={`cursor-pointer group rounded-xl border p-4 bg-gradient-to-br ${
                block.color
              } ${
                isDark
                  ? "hover:border-white/20"
                  : "hover:border-gray-400/50"
              } transition-all hover:shadow-lg hover:-translate-y-1 md:col-span-1 lg:col-span-2 ${
                index === 0 ? "lg:col-start-1" : "lg:col-start-4"
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={isDark ? "text-gray-300" : "text-gray-700"}
                >
                  {block.icon}
                </span>
                <div>
                  <h3
                    className={`font-bold text-sm ${
                      isDark ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {block.title}
                  </h3>
                  <p
                    className={`text-[10px] ${
                      isDark ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    {block.titleEn}
                  </p>
                </div>
              </div>
              <ul className="space-y-1.5">
                {block.items.map((item, i) => (
                  <li
                    key={i}
                    className={`text-xs flex items-start gap-1.5 ${
                      isDark ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    <span className="text-primary-500 mt-0.5 shrink-0">
                      •
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </main>

      <AnimatePresence>
        {selectedBlock && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedBlock(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-2xl p-6 shadow-2xl ${
                isDark
                  ? "bg-gray-800 border border-gray-700"
                  : "bg-white border border-gray-200"
              }`}
            >
              <div className="flex items-center gap-3 mb-5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${selectedBlock.color}`}
                >
                  {selectedBlock.icon}
                </div>
                <div>
                  <h3
                    className={`text-xl font-bold ${
                      isDark ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {selectedBlock.title}
                  </h3>
                  <p
                    className={`text-sm ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {selectedBlock.titleEn}
                  </p>
                </div>
              </div>

              <ul className="space-y-3">
                {selectedBlock.items.map((item, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`flex items-start gap-2 text-sm ${
                      isDark ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    <span className="text-primary-500 mt-0.5 font-bold shrink-0">
                      {i + 1}.
                    </span>
                    {item}
                  </motion.li>
                ))}
              </ul>

              <button
                onClick={() => setSelectedBlock(null)}
                className={`mt-6 w-full py-2.5 rounded-xl font-bold text-sm transition-colors ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                إغلاق
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
