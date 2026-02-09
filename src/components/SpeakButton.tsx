import React from "react";
import { motion } from "framer-motion";
import { Volume2 } from "lucide-react";

interface SpeakButtonProps {
  text: string;
  speaking: string | null;
  onSpeak: (text: string, id?: string) => void;
  id?: string;
  size?: "xs" | "sm" | "md";
  className?: string;
  showLabel?: boolean;
  label?: string;
}

const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  speaking,
  onSpeak,
  id,
  size = "sm",
  className = "",
  showLabel = false,
  label,
}) => {
  const isActive = speaking === (id || text);
  const sizeMap = {
    xs: { btn: "w-6 h-6", icon: "w-3 h-3" },
    sm: { btn: "w-8 h-8", icon: "w-4 h-4" },
    md: { btn: "w-10 h-10", icon: "w-5 h-5" },
  };

  const s = sizeMap[size];

  return (
    <motion.button
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.9 }}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onSpeak(text, id);
      }}
      className={`inline-flex items-center gap-1.5 rounded-full transition-all duration-300 ${
        isActive
          ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30"
          : "bg-primary-100 dark:bg-primary-900/30 text-primary-500 hover:bg-primary-200 dark:hover:bg-primary-800/40"
      } ${showLabel ? "px-3 py-1.5" : s.btn} ${
        showLabel ? "" : "flex items-center justify-center"
      } ${className}`}
      aria-label={`استمع للنطق: ${text}`}
      title={`انقر للاستماع`}
    >
      <motion.div
        animate={
          isActive
            ? { scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }
            : { scale: 1 }
        }
        transition={
          isActive
            ? { repeat: Infinity, duration: 0.8 }
            : { duration: 0.2 }
        }
      >
        <Volume2 className={s.icon} />
      </motion.div>
      {showLabel && (
        <span className="text-xs font-bold font-cairo">
          {label || "استمع"}
        </span>
      )}
    </motion.button>
  );
};

export default SpeakButton;
