import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useSiteSettings } from "../hooks/useSiteSettings";

const FloatingWhatsApp: React.FC = () => {
  const { settings } = useSiteSettings();
  const phoneNumber = settings?.socialLinks?.whatsapp || "962776812429";
  const message = settings?.socialLinks?.whatsappMessage || "مرحباً، عندي استفسار عن دورات تعلم الإنجليزية";
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem("whatsapp-dismissed") === "true";
  });
  const [showTooltip, setShowTooltip] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const showTimer = setTimeout(() => setShowTooltip(true), 3000);
    const hideTimer = setTimeout(() => setShowTooltip(false), 8000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [dismissed]);

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    sessionStorage.setItem("whatsapp-dismissed", "true");
    setDismissed(true);
  };

  const handleClick = () => {
    window.open(
      `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (dismissed) return null;

  return (
    <div className="fixed left-3 bottom-4 sm:left-5 sm:bottom-5 md:left-6 md:bottom-6 z-50 flex items-end gap-2 transition-[bottom] duration-300 ease-in-out whatsapp-float" dir="rtl">
      <AnimatePresence>
        {(showTooltip || hovered) && (
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ type: "spring", damping: 22, stiffness: 300 }}
            className="hidden sm:block bg-white dark:bg-dark-800 px-3 py-1.5 text-[11px] font-bold text-sketch-ink dark:text-white whitespace-nowrap shadow-md rounded-lg border border-gray-200/80 dark:border-dark-600 mb-0.5"
          >
            تواصل معنا عبر واتساب
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative group">
        <motion.button
          onClick={handleClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
          transition={{ type: "spring", damping: 15, stiffness: 200, delay: 0.5 }}
          className="w-9 h-9 sm:w-[48px] sm:h-[48px] md:w-[52px] md:h-[52px] rounded-lg sm:rounded-2xl flex items-center justify-center cursor-pointer relative bg-primary-500 hover:bg-primary-600 shadow-[0_3px_12px_rgba(52,152,219,0.3)] hover:shadow-[0_5px_20px_rgba(52,152,219,0.4)] transition-all duration-300"
          aria-label="تواصل معنا عبر واتساب"
        >
          <svg
            viewBox="0 0 24 24"
            fill="white"
            className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </motion.button>

        <motion.button
          onClick={handleDismiss}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gray-500/80 hover:bg-gray-700 text-white flex items-center justify-center shadow-md transition-colors opacity-0 group-hover:opacity-100 sm:opacity-100"
          aria-label="إغلاق زر واتساب"
        >
          <X className="w-3 h-3" />
        </motion.button>
      </div>
    </div>
  );
};

export default FloatingWhatsApp;
