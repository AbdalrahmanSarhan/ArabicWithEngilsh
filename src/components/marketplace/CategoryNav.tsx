import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Users, Building2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

// Breadcrumb: التخصصات > {category} > {current}. RTL-aware (chevron points left
// toward the next crumb in an RTL layout).
export const CategoryBreadcrumb: React.FC<{
  categorySlug: string;
  labelAr: string;
  currentAr: string;
}> = ({ categorySlug, labelAr, currentAr }) => (
  <nav className="flex items-center gap-1.5 text-sm text-sketch-pencil dark:text-gray-400 flex-wrap">
    <Link to="/categories" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">التخصصات</Link>
    <ChevronLeft className="w-4 h-4 opacity-60" />
    <Link to={`/categories/${categorySlug}`} className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">{labelAr}</Link>
    <ChevronLeft className="w-4 h-4 opacity-60" />
    <span className="text-sketch-ink dark:text-white font-medium">{currentAr}</span>
  </nav>
);

// Path switcher between the trainers and centers listings for a category.
export const CategoryPathTabs: React.FC<{
  categorySlug: string;
  current: 'trainers' | 'centers';
  trainerCount: number;
  centerCount: number;
}> = ({ categorySlug, current, trainerCount, centerCount }) => {
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';
  const tabs: { key: 'trainers' | 'centers'; label: string; icon: typeof Users; count: number; href: string }[] = [
    { key: 'trainers', label: 'المدربون', icon: Users, count: trainerCount, href: `/categories/${categorySlug}/trainers` },
    { key: 'centers', label: 'المراكز', icon: Building2, count: centerCount, href: `/categories/${categorySlug}/centers` },
  ];
  return (
    <div className={`inline-flex p-1 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'}`}>
      {tabs.map(({ key, label, icon: Icon, count, href }) => {
        const active = key === current;
        return (
          <Link
            key={key}
            to={href}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm rounded-lg transition-colors ${active ? 'bg-primary-600 text-white font-medium' : 'text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
            <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20' : 'bg-gray-100 dark:bg-dark-700'}`}>{count}</span>
          </Link>
        );
      })}
    </div>
  );
};
