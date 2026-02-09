import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  BookOpen,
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
} from "lucide-react";

interface EbookData {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  icon: React.ElementType;
  bgGradient: string;
  pdfPath: string;
  previewContent: { en: string; ar: string }[];
}

const ebooks: EbookData[] = [
  {
    id: "learn-english-4-steps",
    titleAr: "تعلم الإنجليزية في 4 خطوات",
    titleEn: "Learn English in 4 Steps",
    descriptionAr: "كتاب شامل يعلمك أساسيات اللغة الإنجليزية من الصفر في 4 خطوات بسيطة وفعّالة",
    icon: GraduationCap,
    bgGradient: "from-blue-500 to-blue-700",
    pdfPath: "/ebooks/learn-english-4-steps.pdf",
    previewContent: [
      { en: "Hello", ar: "مرحبا" },
      { en: "Good morning", ar: "صباح الخير" },
      { en: "Thank you", ar: "شكرًا" },
      { en: "Please", ar: "من فضلك" },
      { en: "I need help", ar: "بدي مساعدة" },
      { en: "How are you?", ar: "كيفك؟" },
    ],
  },
  {
    id: "at-the-airport",
    titleAr: "في المطار",
    titleEn: "At the Airport",
    descriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطار للسفر بثقة",
    icon: Plane,
    bgGradient: "from-sky-500 to-sky-700",
    pdfPath: "/ebooks/at-the-airport.pdf",
    previewContent: [
      { en: "Where can I check in?", ar: "أين يمكنني تسجيل الدخول؟" },
      { en: "Where is the boarding gate?", ar: "أين بوابة الصعود إلى الطائرة؟" },
      { en: "What time is boarding?", ar: "متى موعد الصعود إلى الطائرة؟" },
      { en: "Can I have an aisle seat, please?", ar: "هل يمكنني الحصول على مقعد بجانب الممر؟" },
      { en: "Can I have a window seat, please?", ar: "هل يمكنني الحصول على مقعد بجانب النافذة؟" },
      { en: "Is my flight on time?", ar: "هل رحلتي في موعدها؟" },
    ],
  },
  {
    id: "at-the-mall",
    titleAr: "في المول",
    titleEn: "At the Mall",
    descriptionAr: "تعلم أهم الجمل الإنجليزية للتسوق والتعامل في المول بطلاقة",
    icon: ShoppingBag,
    bgGradient: "from-purple-500 to-purple-700",
    pdfPath: "/ebooks/at-the-mall.pdf",
    previewContent: [
      { en: "Do you have this in a smaller size?", ar: "هل يوجد هذا مقاس أصغر؟" },
      { en: "Do you have this in another color?", ar: "هل يوجد هذا بلون آخر؟" },
      { en: "Can I try it on?", ar: "هل يمكنني تجربته؟" },
      { en: "Where is the fitting room?", ar: "أين غرفة القياس؟" },
      { en: "How much is this?", ar: "كم سعر هذا؟" },
      { en: "Do you have any discounts?", ar: "هل لديكم أي خصومات؟" },
    ],
  },
  {
    id: "at-the-restaurant",
    titleAr: "في المطعم",
    titleEn: "At the Restaurant",
    descriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطعم",
    icon: UtensilsCrossed,
    bgGradient: "from-orange-500 to-orange-700",
    pdfPath: "/ebooks/at-the-restaurant.pdf",
    previewContent: [
      { en: "Is this dish spicy?", ar: "هل هذا الطبق حار؟" },
      { en: "What do you recommend?", ar: "بماذا تنصحني؟" },
      { en: "I'd like to order, please.", ar: "أود أن أطلب، من فضلك." },
      { en: "Can I see the menu, please?", ar: "هل يمكنني رؤية قائمة الطعام من فضلك؟" },
      { en: "Can I have some water, please?", ar: "هل يمكنني الحصول على بعض الماء من فضلك؟" },
      { en: "Can I have the bill, please?", ar: "هل يمكنني الحصول على الفاتورة من فضلك؟" },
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
      <section className="py-10 sm:py-14 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-10"
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 font-cairo flex items-center justify-center gap-3">
              <span className="sketch-highlight">كتب مجانية لتعلم الإنجليزية</span>
              <Gift className="w-8 h-8 text-primary-500" />
            </h2>
            <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-lg max-w-2xl mx-auto">
              استعرض محتوى الكتاب مجاناً — سجّل معنا للحصول على الكتاب كاملاً!
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {ebooks.map((book, index) => {
              const IconComp = book.icon;
              return (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -6 }}
                  className="sketch-card group cursor-pointer overflow-hidden"
                  onClick={() => setSelectedBook(book)}
                  role="button"
                  tabIndex={0}
                  aria-label={`استعرض كتاب ${book.titleAr}`}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedBook(book); } }}
                >
                  <div className={`bg-gradient-to-br ${book.bgGradient} p-6 sm:p-8 text-center relative overflow-hidden`}>
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute top-2 right-2 text-white/20 text-6xl font-bold rotate-12">ABC</div>
                      <div className="absolute bottom-2 left-2 text-white/20 text-4xl font-bold -rotate-6">123</div>
                    </div>
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3 relative z-10"
                    >
                      <IconComp className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                    </motion.div>
                    <div className="inline-block bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white font-medium relative z-10">
                      PDF مجاني
                    </div>
                  </div>

                  <div className="p-4 sm:p-5">
                    <h3 className="font-bold text-lg sm:text-xl text-sketch-ink dark:text-white font-cairo mb-1 group-hover:text-primary-500 transition-colors">
                      {book.titleAr}
                    </h3>
                    <p className="text-xs sm:text-sm text-primary-500 dark:text-primary-400 font-medium mb-2">
                      {book.titleEn}
                    </p>
                    <p className="text-sketch-pencil dark:text-gray-400 text-xs sm:text-sm mb-4 line-clamp-2">
                      {book.descriptionAr}
                    </p>

                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      className="sketch-button text-xs sm:text-sm py-2.5 px-4 w-full justify-center inline-flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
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
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-label={`معاينة كتاب ${selectedBook.titleAr}`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-dark-800 sketch-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`bg-gradient-to-br ${selectedBook.bgGradient} p-5 sm:p-6 text-white relative`}>
                <button
                  ref={closeButtonRef}
                  onClick={closeModal}
                  className="absolute top-3 left-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                  aria-label="إغلاق"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0">
                    <selectedBook.icon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl sm:text-2xl font-cairo">{selectedBook.titleAr}</h3>
                    <p className="text-white/80 text-sm">{selectedBook.titleEn}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-2 mb-4 text-sm text-primary-600 dark:text-primary-400 font-medium">
                    <FileText className="w-4 h-4" />
                    <span>الصفحة الأولى — معاينة مجانية</span>
                  </div>

                  <div className="sketch-card overflow-hidden mb-4">
                    <div className="relative w-full" style={{ height: "420px" }}>
                      <iframe
                        src={`${selectedBook.pdfPath}#page=1&view=FitH&toolbar=0&navpanes=0&scrollbar=0`}
                        className="w-full h-full border-0"
                        title={`معاينة ${selectedBook.titleAr}`}
                        style={{ pointerEvents: "auto" }}
                      />
                      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white dark:from-dark-800 to-transparent pointer-events-none" />
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-3 text-sm text-sketch-pencil dark:text-gray-400">
                      <BookOpen className="w-4 h-4" />
                      <span>نماذج من محتوى الكتاب:</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedBook.previewContent.slice(0, 4).map((item, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="sketch-card bg-gradient-to-l from-primary-50/50 to-transparent dark:from-primary-900/20 dark:to-transparent p-2.5 sm:p-3 flex items-center justify-between gap-2"
                        >
                          <span className="text-sketch-ink dark:text-white font-medium text-xs sm:text-sm font-cairo">
                            {item.ar}
                          </span>
                          <span className="text-primary-600 dark:text-primary-400 font-semibold text-xs sm:text-sm flex-shrink-0" dir="ltr">
                            {item.en}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="relative">
                    <div className="space-y-2 opacity-30 blur-[2px] pointer-events-none select-none">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="sketch-card p-3 flex items-center justify-between gap-3">
                          <span className="bg-gray-300 dark:bg-gray-600 h-4 w-28 rounded" />
                          <span className="bg-gray-300 dark:bg-gray-600 h-4 w-20 rounded" />
                        </div>
                      ))}
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 dark:bg-dark-800/60 backdrop-blur-[1px] rounded-xl">
                      <div className="sketch-card bg-white dark:bg-dark-700 p-5 sm:p-6 text-center max-w-xs shadow-lg">
                        <div className="w-12 h-12 mx-auto mb-3 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center">
                          <Lock className="w-6 h-6 text-primary-500" />
                        </div>
                        <h4 className="font-bold text-lg text-sketch-ink dark:text-white font-cairo mb-2">
                          سجّل معنا لتحصل عليه مجاناً!
                        </h4>
                        <p className="text-sketch-pencil dark:text-gray-400 text-xs sm:text-sm mb-4">
                          سجّل الآن واحصل على الكتاب كاملاً مجاناً مع محتوى تعليمي حصري
                        </p>
                        <Link to="/register" onClick={closeModal}>
                          <motion.button
                            whileHover={{ y: -2, scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className="sketch-button text-sm py-2.5 px-6 w-full justify-center"
                          >
                            <Download className="w-4 h-4" />
                            <span>سجّل الآن</span>
                            <ArrowLeft className="w-4 h-4" />
                          </motion.button>
                        </Link>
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
