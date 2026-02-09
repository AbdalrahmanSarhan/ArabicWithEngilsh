import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  X,
  Lock,
  ArrowLeft,
  Download,
  Plane,
  ShoppingBag,
  UtensilsCrossed,
  GraduationCap,
  Gift,
  Eye,
  FileText,
  Sparkles,
  Volume2,
} from "lucide-react";

interface EbookData {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  icon: React.ElementType;
  bgGradient: string;
  pdfPath: string;
  pageCount: string;
  previewContent: { en: string; ar: string; tip?: string }[];
}

const ebooks: EbookData[] = [
  {
    id: "learn-english-4-steps",
    titleAr: "تعلم الإنجليزية في 4 خطوات",
    titleEn: "Learn English in 4 Steps",
    descriptionAr: "كتاب شامل يعلمك أساسيات اللغة الإنجليزية من الصفر في 4 خطوات بسيطة وفعّالة",
    icon: GraduationCap,
    bgGradient: "from-blue-500 to-indigo-600",
    pdfPath: "/ebooks/learn-english-4-steps.pdf",
    pageCount: "6 صفحات",
    previewContent: [
      { en: "Hello", ar: "مرحبا", tip: "تُستخدم للتحية في أي وقت" },
      { en: "Good morning", ar: "صباح الخير", tip: "تحية صباحية رسمية" },
      { en: "Thank you", ar: "شكرًا", tip: "للتعبير عن الامتنان" },
      { en: "Please", ar: "من فضلك", tip: "لطلب شيء بأدب" },
      { en: "I need help", ar: "بدي مساعدة", tip: "عند الحاجة للمساعدة" },
      { en: "How are you?", ar: "كيفك؟", tip: "سؤال عن الحال" },
    ],
  },
  {
    id: "at-the-airport",
    titleAr: "في المطار",
    titleEn: "At the Airport",
    descriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطار للسفر بثقة",
    icon: Plane,
    bgGradient: "from-sky-500 to-cyan-600",
    pdfPath: "/ebooks/at-the-airport.pdf",
    pageCount: "5 صفحات",
    previewContent: [
      { en: "Where can I check in?", ar: "أين يمكنني تسجيل الدخول؟", tip: "عند الوصول للمطار" },
      { en: "Where is the boarding gate?", ar: "أين بوابة الصعود؟", tip: "للسؤال عن البوابة" },
      { en: "What time is boarding?", ar: "متى موعد الصعود؟", tip: "لمعرفة وقت الصعود" },
      { en: "Can I have a window seat?", ar: "مقعد بجانب النافذة؟", tip: "عند اختيار المقعد" },
      { en: "Is my flight on time?", ar: "هل رحلتي في موعدها؟", tip: "للاستفسار عن التأخير" },
      { en: "Where is baggage claim?", ar: "أين استلام الأمتعة؟", tip: "بعد الهبوط" },
    ],
  },
  {
    id: "at-the-mall",
    titleAr: "في المول",
    titleEn: "At the Mall",
    descriptionAr: "تعلم أهم الجمل الإنجليزية للتسوق والتعامل في المول بطلاقة",
    icon: ShoppingBag,
    bgGradient: "from-purple-500 to-fuchsia-600",
    pdfPath: "/ebooks/at-the-mall.pdf",
    pageCount: "5 صفحات",
    previewContent: [
      { en: "Do you have a smaller size?", ar: "هل يوجد مقاس أصغر؟", tip: "عند التسوق للملابس" },
      { en: "Can I try it on?", ar: "هل يمكنني تجربته؟", tip: "قبل شراء الملابس" },
      { en: "Where is the fitting room?", ar: "أين غرفة القياس؟", tip: "للسؤال عن غرفة التبديل" },
      { en: "How much is this?", ar: "كم سعر هذا؟", tip: "للاستفسار عن السعر" },
      { en: "Do you have any discounts?", ar: "هل لديكم خصومات؟", tip: "للسؤال عن العروض" },
      { en: "Can I pay by card?", ar: "هل يمكنني الدفع بالبطاقة؟", tip: "عند الدفع" },
    ],
  },
  {
    id: "at-the-restaurant",
    titleAr: "في المطعم",
    titleEn: "At the Restaurant",
    descriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطعم",
    icon: UtensilsCrossed,
    bgGradient: "from-orange-500 to-red-500",
    pdfPath: "/ebooks/at-the-restaurant.pdf",
    pageCount: "5 صفحات",
    previewContent: [
      { en: "Is this dish spicy?", ar: "هل هذا الطبق حار؟", tip: "قبل الطلب" },
      { en: "What do you recommend?", ar: "بماذا تنصحني؟", tip: "لطلب توصية من النادل" },
      { en: "I'd like to order, please.", ar: "أود أن أطلب، من فضلك.", tip: "عند بدء الطلب" },
      { en: "Can I see the menu?", ar: "أريد قائمة الطعام", tip: "عند الجلوس" },
      { en: "Can I have the bill?", ar: "الفاتورة من فضلك", tip: "بعد الانتهاء" },
      { en: "The food is delicious!", ar: "الطعام لذيذ جداً!", tip: "لمدح الطعام" },
    ],
  },
];

const FreeEbooks: React.FC = () => {
  const [selectedBook, setSelectedBook] = useState<EbookData | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const closeModal = useCallback(() => setSelectedBook(null), []);

  useEffect(() => {
    if (!selectedBook) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedBook, closeModal]);

  return (
    <>
      <section className="py-12 sm:py-16 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10 sm:mb-12"
          >
            <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 py-1.5 mb-4">
              <Gift className="w-4 h-4" />
              <span className="font-bold">هدية مجانية للجميع</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 font-cairo">
              <span className="sketch-highlight">كتب مجانية لتعلم الإنجليزية</span>
            </h2>
            <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed">
              استعرض محتوى الكتاب واطّلع على الصفحة الأولى — سجّل معنا للحصول على الكتاب كاملاً مجاناً!
            </p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {ebooks.map((book, index) => {
              const IconComp = book.icon;
              return (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="sketch-card group cursor-pointer overflow-hidden flex flex-col"
                  onClick={() => setSelectedBook(book)}
                  role="button"
                  tabIndex={0}
                  aria-label={`استعرض كتاب ${book.titleAr}`}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedBook(book); } }}
                >
                  <div className={`bg-gradient-to-br ${book.bgGradient} p-4 sm:p-6 lg:p-8 text-center relative overflow-hidden`}>
                    <div className="absolute inset-0">
                      <div className="absolute top-1 right-1 sm:top-2 sm:right-2 text-white/10 text-3xl sm:text-5xl lg:text-6xl font-bold rotate-12 select-none">ABC</div>
                      <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 text-white/10 text-2xl sm:text-3xl lg:text-4xl font-bold -rotate-6 select-none">123</div>
                    </div>

                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 mx-auto bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center mb-2 sm:mb-3 relative z-10 shadow-lg"
                    >
                      <IconComp className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-white" />
                    </motion.div>
                    <div className="inline-block bg-white/25 backdrop-blur-sm rounded-full px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs text-white font-bold relative z-10 tracking-wide">
                      PDF مجاني
                    </div>
                  </div>

                  <div className="p-3 sm:p-4 lg:p-5 flex flex-col flex-grow">
                    <h3 className="font-bold text-sm sm:text-base lg:text-lg text-sketch-ink dark:text-white font-cairo mb-0.5 sm:mb-1 group-hover:text-primary-500 transition-colors leading-tight">
                      {book.titleAr}
                    </h3>
                    <p className="text-[10px] sm:text-xs text-primary-500 dark:text-primary-400 font-medium mb-1 sm:mb-2">
                      {book.titleEn}
                    </p>
                    <p className="text-sketch-pencil dark:text-gray-400 text-[10px] sm:text-xs lg:text-sm mb-3 sm:mb-4 line-clamp-2 flex-grow hidden sm:block">
                      {book.descriptionAr}
                    </p>

                    <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-sketch-pencil dark:text-gray-500 mb-2 sm:mb-3">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {book.pageCount}
                      </span>
                      <span className="flex items-center gap-1 text-green-600 dark:text-green-400 font-bold">
                        <Gift className="w-3 h-3" />
                        مجاني
                      </span>
                    </div>

                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      className="sketch-button text-[10px] sm:text-xs lg:text-sm py-2 sm:py-2.5 px-3 sm:px-4 w-full justify-center inline-flex items-center gap-1.5 sm:gap-2 mt-auto"
                    >
                      <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>استعرض الكتاب</span>
                    </motion.div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selectedBook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4"
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-label={`معاينة كتاب ${selectedBook.titleAr}`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-dark-800 sketch-border rounded-2xl sm:rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`bg-gradient-to-br ${selectedBook.bgGradient} p-4 sm:p-5 text-white relative flex-shrink-0`}>
                <button
                  ref={closeButtonRef}
                  onClick={closeModal}
                  className="absolute top-3 left-3 sm:top-4 sm:left-4 w-8 h-8 sm:w-9 sm:h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/40 transition-all hover:scale-110"
                  aria-label="إغلاق"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </button>
                <div className="flex items-center gap-3 sm:gap-4 pr-0 pl-10 sm:pl-12">
                  <div className="w-11 h-11 sm:w-14 sm:h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                    <selectedBook.icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-lg sm:text-xl lg:text-2xl font-cairo truncate">{selectedBook.titleAr}</h3>
                    <p className="text-white/80 text-xs sm:text-sm">{selectedBook.titleEn}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="flex flex-col lg:flex-row">
                  <div className="lg:w-[45%] p-3 sm:p-4 lg:p-5 flex-shrink-0 border-b-2 lg:border-b-0 lg:border-l-2 border-dashed border-sketch-border dark:border-dark-600">
                    <div className="flex items-center gap-2 mb-3 text-xs sm:text-sm text-primary-600 dark:text-primary-400 font-bold">
                      <FileText className="w-4 h-4" />
                      <span>الصفحة الأولى من الكتاب</span>
                    </div>
                    <div className="sketch-card overflow-hidden bg-gray-50 dark:bg-dark-700">
                      <div className="relative w-full aspect-[3/4] sm:aspect-[3/4] max-h-[50vh] lg:max-h-[55vh]">
                        <embed
                          src={`${selectedBook.pdfPath}#page=1&view=FitH&toolbar=0&navpanes=0&scrollbar=0`}
                          type="application/pdf"
                          className="w-full h-full"
                          title={`معاينة ${selectedBook.titleAr}`}
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-16 sm:h-20 bg-gradient-to-t from-gray-50 dark:from-dark-700 to-transparent pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="lg:w-[55%] p-3 sm:p-4 lg:p-5 flex flex-col">
                    <div className="flex items-center gap-2 mb-3 sm:mb-4">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-sketch-ink dark:text-white">
                        <Sparkles className="w-4 h-4 text-primary-500" />
                        <span>نماذج من محتوى الكتاب</span>
                      </div>
                    </div>

                    <div className="space-y-2 sm:space-y-2.5 mb-4 sm:mb-5">
                      {selectedBook.previewContent.map((item, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: 15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 + idx * 0.06 }}
                          className="sketch-card bg-gradient-to-l from-primary-50/60 to-white dark:from-primary-900/20 dark:to-dark-700 p-2.5 sm:p-3 group/item hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between gap-2 sm:gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="font-cairo font-bold text-sketch-ink dark:text-white text-sm sm:text-base leading-snug">
                                {item.ar}
                              </p>
                              {item.tip && (
                                <p className="text-[10px] sm:text-xs text-sketch-pencil dark:text-gray-500 mt-0.5 leading-tight">
                                  {item.tip}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 flex-shrink-0 bg-primary-50 dark:bg-primary-900/30 rounded-lg px-2 sm:px-2.5 py-1 sm:py-1.5">
                              <Volume2 className="w-3 h-3 text-primary-400 hidden sm:block" />
                              <span className="text-primary-700 dark:text-primary-300 font-semibold text-xs sm:text-sm whitespace-nowrap" dir="ltr">
                                {item.en}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="relative mt-auto">
                      <div className="space-y-2 opacity-25 blur-[3px] pointer-events-none select-none" aria-hidden="true">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="sketch-card p-3 flex items-center justify-between gap-3">
                            <div className="space-y-1.5 flex-1">
                              <span className="block bg-gray-300 dark:bg-gray-600 h-4 w-3/4 rounded" />
                              <span className="block bg-gray-200 dark:bg-gray-700 h-3 w-1/2 rounded" />
                            </div>
                            <span className="bg-gray-300 dark:bg-gray-600 h-8 w-24 rounded-lg" />
                          </div>
                        ))}
                      </div>

                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 }}
                          className="sketch-card bg-white/95 dark:bg-dark-700/95 backdrop-blur-sm p-4 sm:p-6 text-center max-w-[280px] sm:max-w-xs shadow-xl"
                        >
                          <div className="w-11 h-11 sm:w-14 sm:h-14 mx-auto mb-2.5 sm:mb-3 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-primary-800/30 rounded-full flex items-center justify-center">
                            <Lock className="w-5 h-5 sm:w-7 sm:h-7 text-primary-500" />
                          </div>
                          <h4 className="font-bold text-base sm:text-lg text-sketch-ink dark:text-white font-cairo mb-1.5 sm:mb-2">
                            سجّل معنا لتحصل عليه مجاناً!
                          </h4>
                          <p className="text-sketch-pencil dark:text-gray-400 text-[10px] sm:text-xs mb-3 sm:mb-4 leading-relaxed">
                            سجّل الآن واحصل على الكتاب كاملاً مجاناً
                          </p>
                          <Link to="/register" onClick={closeModal}>
                            <motion.button
                              whileHover={{ y: -2, scale: 1.04 }}
                              whileTap={{ scale: 0.96 }}
                              className="sketch-button text-xs sm:text-sm py-2 sm:py-2.5 px-4 sm:px-6 w-full justify-center"
                            >
                              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              <span>سجّل الآن</span>
                              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </motion.button>
                          </Link>
                        </motion.div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FreeEbooks;
