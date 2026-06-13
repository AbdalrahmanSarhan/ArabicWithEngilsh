import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, BadgeCheck, Star, Wifi, MapPin, CalendarClock, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';
import { TrainerResult, formatNextAvailable } from './categoryData';

interface TrainerCardProps {
  trainer: TrainerResult;
  index?: number;
}

// Shared trainer card used by the category overview + the trainers listing page.
const TrainerCard: React.FC<TrainerCardProps> = ({ trainer: t, index = 0 }) => {
  const { designStyle } = useTheme();
  const { formatPrice } = useCurrency();
  const isSketch = designStyle === 'sketch';
  const next = formatNextAvailable(t.nextAvailable);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 3) * 0.06 }}
    >
      <Link
        to={t.slug ? `/trainers/${t.slug}` : '#'}
        className={`group block h-full p-5 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-md hover:shadow-xl'} transition-all duration-300 hover:-translate-y-1`}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-dark-700 overflow-hidden shrink-0 flex items-center justify-center"
            style={t.brandColor ? { backgroundColor: `${t.brandColor}22` } : undefined}
          >
            {t.avatarUrl ? <img src={t.avatarUrl} alt="" className="w-full h-full object-cover" /> : <GraduationCap className="w-7 h-7 text-primary-400" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white truncate">{t.nameAr}</h3>
              {t.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
            </div>
            {t.headline && <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-2 mt-0.5">{t.headline}</p>}
            <div className="flex items-center gap-2 mt-1.5">
              {!!t.rating && t.rating > 0 && (
                <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                  <Star className="w-3 h-3 fill-current" />{t.rating.toFixed(1)}
                </span>
              )}
              {(t.teachingMethod === 'online' || t.teachingMethod === 'both') && (
                <span className="inline-flex items-center gap-0.5 text-[11px] text-emerald-600 dark:text-emerald-400"><Wifi className="w-3 h-3" />أونلاين</span>
              )}
              {(t.teachingMethod === 'offline' || t.teachingMethod === 'both') && (
                <span className="inline-flex items-center gap-0.5 text-[11px] text-sketch-pencil dark:text-gray-400"><MapPin className="w-3 h-3" />حضوري</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
          {next ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400"><CalendarClock className="w-3.5 h-3.5" />{next}</span>
          ) : (
            <span className="text-[11px] text-sketch-pencil dark:text-gray-500">احجز موعدك</span>
          )}
          {t.priceRange && t.priceRange.min > 0 ? (
            <span className="text-sm font-bold text-primary-600 dark:text-primary-400">من {formatPrice(t.priceRange.min)}</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] text-primary-600 dark:text-primary-400"><Sparkles className="w-3 h-3" />جلسات متاحة</span>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default TrainerCard;
