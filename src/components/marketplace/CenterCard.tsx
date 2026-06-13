import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, MapPin, BookOpen, Users, BadgeCheck, Star, Sparkles, Handshake } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';

export interface CenterCardData {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  tagline?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  brandColor?: string | null;
  city?: string | null;
  country?: string | null;
  specialties?: string[] | null;
  moneyModel: string;
  rating?: number | null;
  isFeatured?: boolean;
  isVerified?: boolean;
  courseCount?: number;
  trainerCount?: number;
  priceRange?: { min: number; max: number } | null;
}

interface CenterCardProps {
  center: CenterCardData;
  index?: number;
}

// Shared center card used by both the centers marketplace (/centers) and the
// category results page (/categories/:category) so the two stay visually
// identical. Wraps itself in the staggered reveal animation via `index`.
const CenterCard: React.FC<CenterCardProps> = ({ center: c, index = 0 }) => {
  const { designStyle } = useTheme();
  const { formatPrice } = useCurrency();
  const isSketch = designStyle === 'sketch';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 3) * 0.06 }}
    >
      <Link
        to={`/centers/${c.slug}`}
        className={`group block h-full overflow-hidden bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-md hover:shadow-xl'} transition-all duration-300 hover:-translate-y-1`}
      >
        <div
          className="relative h-28 bg-gradient-to-br from-primary-100 to-blue-100 dark:from-dark-700 dark:to-dark-700"
          style={c.brandColor ? { backgroundImage: `linear-gradient(to bottom right, ${c.brandColor}33, ${c.brandColor}66)` } : undefined}
        >
          {c.coverUrl && <img src={c.coverUrl} alt="" className="w-full h-full object-cover" />}
          {c.isFeatured && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
              <Star className="w-3 h-3" /> مميز
            </span>
          )}
          {!!c.rating && c.rating > 0 && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-white/90 dark:bg-dark-800/90 text-amber-600 dark:text-amber-400 text-[11px] font-bold px-2 py-1 rounded-full shadow">
              <Star className="w-3 h-3 fill-current" /> {c.rating.toFixed(1)}
            </span>
          )}
        </div>
        <div className="px-5 pb-5">
          <div className="w-16 h-16 -mt-8 mb-3 rounded-2xl bg-white dark:bg-dark-700 border border-gray-200 dark:border-dark-600 shadow-sm flex items-center justify-center overflow-hidden">
            {c.logoUrl ? <img src={c.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-7 h-7 text-primary-400" />}
          </div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-lg font-bold text-sketch-ink dark:text-white truncate">{c.nameAr}</h3>
            {c.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
          </div>
          {c.tagline && <p className="text-sm text-sketch-pencil dark:text-gray-400 line-clamp-1 mt-1">{c.tagline}</p>}
          {(c.city || c.country) && (
            <div className="flex items-center gap-1 text-xs text-sketch-pencil dark:text-gray-400 mt-2">
              <MapPin className="w-3.5 h-3.5" />{[c.city, c.country].filter(Boolean).join('، ')}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {(c.specialties || []).slice(0, 3).map((s, idx) => (
              <span key={idx} className="text-[11px] bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded-full">{s}</span>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
            <div className="flex items-center gap-3 text-xs text-sketch-ink dark:text-gray-300">
              <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-primary-400" />{c.courseCount || 0}</span>
              <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-primary-400" />{c.trainerCount || 0}</span>
            </div>
            {c.moneyModel === 'marketing-only' ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400"><Handshake className="w-3 h-3" />تواصل مباشر</span>
            ) : c.priceRange && c.priceRange.min > 0 ? (
              <span className="text-xs font-bold text-primary-600 dark:text-primary-400">من {formatPrice(c.priceRange.min)}</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] text-primary-600 dark:text-primary-400"><Sparkles className="w-3 h-3" />دورات متاحة</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default CenterCard;
