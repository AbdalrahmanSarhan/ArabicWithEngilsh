import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Rocket, X } from "lucide-react";

interface SectionConfig {
  id: string;
  ctaText: string;
  ctaIcon?: string;
}

interface ScrollTriggeredCTAProps {
  sections?: SectionConfig[];
}

const DEFAULT_SECTIONS: SectionConfig[] = [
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

const DEFAULT_CTA = "انضم إلينا مجاناً";

const ScrollTriggeredCTA: React.FC<ScrollTriggeredCTAProps> = ({
  sections = DEFAULT_SECTIONS,
}) => {
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem("cta-bar-dismissed") === "true";
  });
  const [visible, setVisible] = useState(false);
  const [currentSection, setCurrentSection] = useState<string>("");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPercent =
        window.scrollY /
        (document.documentElement.scrollHeight - window.innerHeight);
      setVisible(scrollPercent > 0.4);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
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
  }, []);

  const handleDismiss = () => {
    sessionStorage.setItem("cta-bar-dismissed", "true");
    setDismissed(true);
  };

  const sectionConfig = sections.find((s) => s.id === currentSection);
  const isHeroSection = currentSection === "hero";
  const ctaText = sectionConfig?.ctaText || DEFAULT_CTA;
  const shouldShow = visible && !dismissed && !isHeroSection && ctaText !== "";

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-40 pb-safe"
          dir="rtl"
        >
          <div className="mx-2 sm:mx-4 mb-20 md:mb-24">
            <div className="sketch-card bg-white/90 dark:bg-dark-800/90 backdrop-blur-md border-primary-200 dark:border-primary-800 shadow-xl px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 max-w-4xl mx-auto">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Link to="/register" className="flex-shrink-0">
                  <motion.span
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    className="sketch-button text-xs sm:text-sm py-2.5 px-4 sm:px-6 inline-flex items-center gap-2"
                  >
                    <Rocket className="w-4 h-4" />
                    <span className="hidden sm:inline">انضم إلينا</span>
                    <span className="sm:hidden">انضم</span>
                  </motion.span>
                </Link>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={ctaText}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white truncate"
                  >
                    {ctaText}
                  </motion.p>
                </AnimatePresence>
              </div>

              <motion.button
                onClick={handleDismiss}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gray-100 dark:bg-dark-600 hover:bg-gray-200 dark:hover:bg-dark-500 flex items-center justify-center flex-shrink-0 transition-colors"
                aria-label="إغلاق شريط التسجيل"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500 dark:text-gray-400" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ScrollTriggeredCTA;
