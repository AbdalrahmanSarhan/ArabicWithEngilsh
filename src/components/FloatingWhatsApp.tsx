import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";

interface FloatingWhatsAppProps {
  phoneNumber?: string;
  message?: string;
}

const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({
  phoneNumber = "962776812429",
  message = "مرحباً، عندي استفسار عن دورات تعلم الإنجليزية",
}) => {
  const location = useLocation();
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem("whatsapp-dismissed") === "true";
  });
  const [showTooltip, setShowTooltip] = useState(false);
  const [hovered, setHovered] = useState(false);

  const isGuidePage = location.pathname.startsWith("/guide");
  const isMinimal = isGuidePage;

  useEffect(() => {
    if (dismissed || isMinimal) return;
    const showTimer = setTimeout(() => setShowTooltip(true), 3000);
    const hideTimer = setTimeout(() => setShowTooltip(false), 8000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [dismissed, isMinimal]);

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
    <div className={`fixed z-50 flex items-end gap-2 ${isMinimal ? 'left-2 bottom-2' : 'left-3 sm:left-5 bottom-3 sm:bottom-5'}`} dir="rtl">
      <AnimatePresence>
        {!isMinimal && (showTooltip || hovered) && (
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="hidden sm:block sketch-card bg-white dark:bg-dark-800 px-3 py-2 text-xs font-bold text-sketch-ink dark:text-white whitespace-nowrap shadow-md mb-1"
          >
            نسعد بتواصلك معنا
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        <motion.button
          onClick={handleClick}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: isMinimal ? 0.5 : 1 }}
          whileHover={{ scale: 1.08, opacity: 1 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", damping: 15, stiffness: 200, delay: isMinimal ? 2 : 0.5 }}
          className={`flex items-center justify-center cursor-pointer relative bg-gradient-to-br from-emerald-400 to-emerald-600 transition-all duration-300 ${
            isMinimal
              ? 'w-9 h-9 rounded-lg shadow-sm hover:shadow-md hover:opacity-100'
              : 'w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl shadow-[0_3px_12px_rgba(37,211,102,0.25)] hover:shadow-[0_4px_20px_rgba(37,211,102,0.35)]'
          }`}
          aria-label="تواصل معنا عبر واتساب"
        >
          <svg
            viewBox="0 0 24 24"
            fill="white"
            className={isMinimal ? "w-4 h-4 opacity-90" : "w-5 h-5 sm:w-6 sm:h-6 opacity-90"}
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </motion.button>

        <motion.button
          onClick={handleDismiss}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: isMinimal ? 3 : 1 }}
          className={`absolute -top-1 -right-1 rounded-full bg-gray-500 hover:bg-gray-700 text-white flex items-center justify-center shadow-md transition-colors ${
            isMinimal ? 'w-3.5 h-3.5' : 'w-4 h-4 sm:w-5 sm:h-5'
          }`}
          aria-label="إغلاق زر واتساب"
        >
          <X className={isMinimal ? "w-2 h-2" : "w-2.5 h-2.5 sm:w-3 sm:h-3"} />
        </motion.button>
      </div>
    </div>
  );
};

export default FloatingWhatsApp;
