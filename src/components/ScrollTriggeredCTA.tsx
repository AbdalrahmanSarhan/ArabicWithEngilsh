import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { ChevronLeft, X } from "lucide-react";

interface SectionConfig {
  id: string;
  ctaText: string;
}

const WELCOME_SECTIONS: SectionConfig[] = [
  { id: "hero", ctaText: "" },
  { id: "features", ctaText: "اكتشف المزيد عن تجربتنا" },
  { id: "previews", ctaText: "جرّب بنفسك — مجاناً" },
  { id: "courses", ctaText: "ابدأ رحلتك في تعلم الإنجليزية" },
  { id: "services", ctaText: "تعرّف على خدماتنا التعليمية" },
  { id: "ebooks", ctaText: "احصل على كتبك المجانية" },
  { id: "pricing", ctaText: "استفد من العرض الحصري" },
  { id: "howto", ctaText: "ابدأ خطوتك الأولى" },
  { id: "stats", ctaText: "انضم لمجتمع المتعلمين" },
  { id: "faq", ctaText: "عندك سؤال؟ نحن هنا" },
  { id: "final-cta", ctaText: "مكانك محجوز — انضم إلينا" },
];

const PAGE_CTA_MESSAGES: Record<string, string> = {
  "/guide": "ابدأ رحلتك في تعلم الإنجليزية — سجّل الآن!",
  "/services": "تعرّف على خدماتنا وانضم إلينا",
  "/about": "انضم إلى مجتمعنا التعليمي",
  "/contact": "سجّل الآن وابدأ التعلم",
  "/trainers": "كن جزءاً من فريقنا التعليمي",
};

const DEFAULT_CTA = "انضم إلينا مجاناً — ابدأ تعلم الإنجليزية";

const ScrollTriggeredCTA: React.FC = () => {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem("cta-bar-dismissed") === "true";
  });
  const [visible, setVisible] = useState(false);
  const [currentSection, setCurrentSection] = useState<string>("");
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isWelcomePage = location.pathname === "/";
  const isGuidePage = location.pathname.startsWith("/guide");

  useEffect(() => {
    setVisible(false);
    setCurrentSection("");
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const scrollPercent = window.scrollY / docHeight;
      if (isWelcomePage) {
        setVisible(scrollPercent > 0.4);
      } else if (isGuidePage) {
        setVisible(scrollPercent > 0.85);
      } else {
        setVisible(scrollPercent > 0.15);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isWelcomePage, isGuidePage, location.pathname]);

  useEffect(() => {
    if (!isWelcomePage) return;

    const sectionElements = document.querySelectorAll("[data-section]");
    if (sectionElements.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((e) => e.isIntersecting);
        if (visibleEntries.length > 0) {
          const mostVisible = visibleEntries.reduce((a, b) =>
            a.intersectionRatio > b.intersectionRatio ? a : b
          );
          const sectionId =
            (mostVisible.target as HTMLElement).dataset.section || "";
          setCurrentSection(sectionId);
        }
      },
      { threshold: [0.1, 0.3, 0.5], rootMargin: "-10% 0px -10% 0px" }
    );

    sectionElements.forEach((el) => observerRef.current?.observe(el));

    return () => {
      observerRef.current?.disconnect();
    };
  }, [isWelcomePage, location.pathname]);

  const handleDismiss = () => {
    sessionStorage.setItem("cta-bar-dismissed", "true");
    setDismissed(true);
  };

  let ctaText = DEFAULT_CTA;
  let shouldShow = visible && !dismissed;

  if (isWelcomePage) {
    const sectionConfig = WELCOME_SECTIONS.find((s) => s.id === currentSection);
    const isHeroSection = currentSection === "hero";
    ctaText = sectionConfig?.ctaText || DEFAULT_CTA;
    shouldShow = visible && !dismissed && !isHeroSection && ctaText !== "";
  } else if (isGuidePage) {
    ctaText = "أعجبك المحتوى؟ سجّل لتحصل على دروس مخصصة ومتابعة شخصية";
  } else {
    const matchedPath = Object.keys(PAGE_CTA_MESSAGES).find(
      (p) => location.pathname === p || location.pathname.startsWith(p + "/")
    );
    ctaText = matchedPath ? PAGE_CTA_MESSAGES[matchedPath] : DEFAULT_CTA;
  }

  const isRegisterPage = location.pathname === "/register";
  const finalVisible = shouldShow && !isRegisterPage;

  useEffect(() => {
    if (finalVisible) {
      document.documentElement.classList.add('cta-bar-visible');
    } else {
      document.documentElement.classList.remove('cta-bar-visible');
    }
    return () => document.documentElement.classList.remove('cta-bar-visible');
  }, [finalVisible]);

  if (isRegisterPage) return null;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 350 }}
          className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
          dir="rtl"
        >
          <div className="pointer-events-auto mx-auto w-full max-w-3xl px-0 sm:px-3 md:px-4">
            <div className="bg-white/95 dark:bg-dark-800/95 backdrop-blur-md border-t sm:border border-gray-200/70 dark:border-dark-600/70 sm:rounded-2xl sm:shadow-lg sm:mb-2 px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-3">
              <AnimatePresence mode="wait">
                <motion.p
                  key={ctaText}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="text-[11px] sm:text-xs md:text-sm font-medium text-sketch-pencil dark:text-gray-300 flex-1 min-w-0 leading-snug line-clamp-2 sm:line-clamp-1"
                >
                  {ctaText}
                </motion.p>
              </AnimatePresence>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <Link to="/register">
                  <motion.span
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs md:text-sm font-bold text-white bg-primary-500 hover:bg-primary-600 px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl transition-colors whitespace-nowrap"
                  >
                    انضم إلينا
                    <ChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </motion.span>
                </Link>

                <button
                  onClick={handleDismiss}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full hover:bg-gray-100 dark:hover:bg-dark-600 flex items-center justify-center transition-colors flex-shrink-0"
                  aria-label="إغلاق"
                >
                  <X className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-400 dark:text-gray-500" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ScrollTriggeredCTA;
