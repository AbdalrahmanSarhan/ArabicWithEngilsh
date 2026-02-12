import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";

interface ContentProtectionProps {
  children: React.ReactNode;
  enabled?: boolean;
  watermarkText?: string;
}

const ContentProtection: React.FC<ContentProtectionProps> = ({
  children,
  enabled = true,
  watermarkText = "© عربي مع إنجليزي — جميع الحقوق محفوظة",
}) => {
  const [showNotice, setShowNotice] = useState(false);
  const noticeTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerNotice = useCallback(() => {
    setShowNotice(true);
    if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current);
    noticeTimeoutRef.current = setTimeout(() => setShowNotice(false), 2500);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const resolveElement = (target: EventTarget | null): HTMLElement | null => {
      if (!target) return null;
      if (target instanceof HTMLElement) return target;
      if (target instanceof Node && target.parentElement) return target.parentElement;
      return null;
    };

    const isExcluded = (el: HTMLElement | null): boolean => {
      if (!el) return false;
      return !!(el.closest("[data-no-protect]") || el.closest("input") || el.closest("textarea") || el.closest("[contenteditable]"));
    };

    const handleContextMenu = (e: MouseEvent) => {
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;
      e.preventDefault();
      triggerNotice();
    };

    const handleCopy = (e: ClipboardEvent) => {
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;
      e.preventDefault();
      triggerNotice();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;

      if (
        (e.ctrlKey && e.key === "s") ||
        (e.ctrlKey && e.key === "u") ||
        (e.ctrlKey && e.key === "p") ||
        (e.ctrlKey && e.shiftKey && e.key === "I") ||
        (e.ctrlKey && e.shiftKey && e.key === "J") ||
        (e.ctrlKey && e.shiftKey && e.key === "C") ||
        e.key === "F12" ||
        (e.ctrlKey && e.key === "a")
      ) {
        e.preventDefault();
        triggerNotice();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const el = resolveElement(e.target);
      if (!el || el.closest("[data-no-protect]")) return;
      if (el.tagName === "IMG" || el.tagName === "CANVAS" || el.tagName === "SVG") {
        e.preventDefault();
      }
    };

    const handleSelectStart = (e: Event) => {
      const el = resolveElement(e.target);
      if (isExcluded(el)) return;
      e.preventDefault();
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("selectstart", handleSelectStart);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("selectstart", handleSelectStart);
      if (noticeTimeoutRef.current) clearTimeout(noticeTimeoutRef.current);
    };
  }, [enabled, triggerNotice]);

  if (!enabled) return <>{children}</>;

  return (
    <>
      {children}

      <div
        className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden select-none"
        aria-hidden="true"
        style={{ opacity: 0.012 }}
      >
        <div className="w-full h-full flex flex-wrap items-center justify-center gap-32 -rotate-45">
          {Array.from({ length: 20 }).map((_, i) => (
            <span
              key={i}
              className="text-sketch-ink dark:text-white text-sm font-bold whitespace-nowrap"
            >
              {watermarkText}
            </span>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showNotice && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 400 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[10000] sketch-card bg-white/95 dark:bg-dark-800/95 backdrop-blur-md shadow-xl px-6 py-3.5 flex items-center gap-3 max-w-sm"
            dir="rtl"
          >
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-primary-500" />
            </div>
            <p className="text-sm font-bold text-sketch-ink dark:text-white leading-relaxed">
              هذا المحتوى محمي بحقوق الملكية الفكرية
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ContentProtection;
