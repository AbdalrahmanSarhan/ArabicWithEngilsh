import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { ChevronLeft, X, Sparkles } from "lucide-react";
import QuickRegisterModal from "./QuickRegisterModal";

interface SectionConfig {
  id: string;
  ctaText: string;
}

const WELCOME_SECTIONS: SectionConfig[] = [
  { id: "hero", ctaText: "" },
  { id: "why-us", ctaText: "اكتشف المزيد عن تجربتنا" },
  { id: "previews", ctaText: "جرّب بنفسك — مجاناً" },
  { id: "services", ctaText: "تعرّف على خدماتنا التعليمية" },
  { id: "situations", ctaText: "تعلم من مواقف حياتية واقعية" },
  { id: "free-learning", ctaText: "احصل على كتبك المجانية" },
  { id: "start-journey", ctaText: "ابدأ خطوتك الأولى" },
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

const DEFAULT_CTA = "سجّل مجاناً في 30 ثانية — ابدأ تعلم الإنجليزية";

const ScrollTriggeredCTA: React.FC = () => {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem("cta-bar-dismissed") === "true";
  });
  const [visible, setVisible] = useState(false);
  const [currentSection, setCurrentSection] = useState<string>("");
  const [enabled, setEnabled] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isWelcomePage = location.pathname === "/";
  const isGuidePage = location.pathname.startsWith("/guide");

  useEffect(() => {
    const fetchSettings = () => {
      fetch("/api/site-settings")
        .then((res) => res.json())
        .then((data) => {
          setEnabled(data.showScrollCTA !== false);
        })
        .catch(() => {});
    };
    fetchSettings();
    const interval = setInterval(fetchSettings, 30000);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchSettings();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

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
    ctaText = "تعلّم الإنجليزية بطريقة تفاعلية وممتعة";
  } else {
    const matchedPath = Object.keys(PAGE_CTA_MESSAGES).find(
      (p) => location.pathname === p || location.pathname.startsWith(p + "/")
    );
    ctaText = matchedPath ? PAGE_CTA_MESSAGES[matchedPath] : DEFAULT_CTA;
  }

  const isRegisterPage = location.pathname === "/register";
  const finalVisible = shouldShow && !isRegisterPage && enabled;

  useEffect(() => {
    if (finalVisible) {
      document.documentElement.classList.add('cta-bar-visible');
    } else {
      document.documentElement.classList.remove('cta-bar-visible');
    }
    return () => document.documentElement.classList.remove('cta-bar-visible');
  }, [finalVisible]);

  return (
    <>
      <AnimatePresence>
        {finalVisible && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 350 }}
            className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
            dir="rtl"
            role="complementary"
            aria-label="دعوة للتسجيل"
          >
            <div className="pointer-events-auto mx-auto w-full max-w-2xl px-3 sm:px-4 md:px-5 pb-3">
              <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-3">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={ctaText}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="text-[11px] sm:text-xs font-medium text-gray-500 dark:text-gray-400 flex-1 min-w-0 leading-snug line-clamp-1"
                  >
                    {ctaText}
                  </motion.p>
                </AnimatePresence>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => setShowModal(true)}>
                    <motion.span
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-white bg-primary-500 hover:bg-primary-600 px-3 sm:px-3.5 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-3 h-3" />
                      سجّل مجاناً
                      <ChevronLeft className="w-3 h-3" />
                    </motion.span>
                  </button>

                  <button
                    onClick={handleDismiss}
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 flex items-center justify-center transition-colors flex-shrink-0"
                    aria-label="إغلاق"
                  >
                    <X className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickRegisterModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        source="scroll-cta"
      />
    </>
  );
};

export default ScrollTriggeredCTA;
