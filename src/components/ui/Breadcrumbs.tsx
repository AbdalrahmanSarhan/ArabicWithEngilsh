import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { setJsonLd } from '../../utils/seo';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

const BREADCRUMB_JSONLD_ID = 'seo-jsonld-breadcrumb';

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  useEffect(() => {
    if (items.length === 0) return;
    const baseUrl = window.location.origin;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.label,
        ...(item.href ? { item: item.href.startsWith('http') ? item.href : `${baseUrl}${item.href}` } : {}),
      })),
    };
    setJsonLd(jsonLd, BREADCRUMB_JSONLD_ID);

    return () => {
      const el = document.getElementById(BREADCRUMB_JSONLD_ID);
      if (el) el.remove();
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label="مسار التنقل" className={`flex items-center gap-1.5 text-sm text-sketch-pencil dark:text-gray-400 mb-6 flex-wrap ${className}`}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            {index > 0 && <ChevronLeft className="w-3.5 h-3.5 text-sketch-pencil/40 dark:text-gray-600 flex-shrink-0" />}
            {isLast || !item.href ? (
              <span className={isLast ? 'text-sketch-ink dark:text-white font-medium' : ''}>
                {item.label}
              </span>
            ) : (
              <Link
                to={item.href}
                className="hover:text-primary-500 transition-colors"
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
