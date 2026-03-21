import React, { useState, useEffect, useRef } from 'react';
import { X, Tag, Sparkles } from 'lucide-react';
import { getSavedCoupon, removeSavedCoupon, trackCouponEvent, type SavedCoupon } from '../utils/couponStorage';

const BANNER_HEIGHT = 40;

const CouponBanner: React.FC = () => {
  const [coupon, setCoupon] = useState<SavedCoupon | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const trackedCodeRef = useRef<string | null>(null);

  useEffect(() => {
    setCoupon(getSavedCoupon());

    const handleChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setCoupon(detail);
      if (detail) setDismissed(false);
    };
    window.addEventListener('coupon-changed', handleChange);
    return () => window.removeEventListener('coupon-changed', handleChange);
  }, []);

  useEffect(() => {
    if (coupon && !dismissed && trackedCodeRef.current !== coupon.code) {
      trackedCodeRef.current = coupon.code;
      trackCouponEvent(coupon.code, 'banner_view');
    }
  }, [coupon, dismissed]);

  useEffect(() => {
    const isVisible = coupon && !dismissed;
    const h = isVisible ? `${BANNER_HEIGHT}px` : '0px';
    document.documentElement.style.setProperty('--coupon-banner-h', h);
    document.body.style.paddingTop = isVisible ? `${BANNER_HEIGHT}px` : '';
    return () => {
      document.documentElement.style.setProperty('--coupon-banner-h', '0px');
      document.body.style.paddingTop = '';
    };
  }, [coupon, dismissed]);

  if (!coupon || dismissed) return null;

  return (
    <div
      className="fixed left-0 right-0 z-[60] bg-gradient-to-l from-emerald-600 via-emerald-500 to-teal-500 text-white shadow-lg"
      style={{ top: 0, height: `${BANNER_HEIGHT}px` }}
    >
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-center gap-2 sm:gap-3 text-sm font-tajawal" dir="rtl">
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <Tag className="w-3.5 h-3.5" />
        </div>
        <span className="font-bold font-cairo text-xs sm:text-sm truncate">
          {coupon.nameAr} — مفعّل
        </span>
        <span className="text-emerald-100 text-xs hidden sm:inline flex-shrink-0">
          كود: {coupon.code}
        </span>
        <span className="text-emerald-200 text-xs hidden lg:inline flex-shrink-0">
          سيُطبَّق تلقائياً عند التسجيل
        </span>
        <button
          onClick={() => {
            removeSavedCoupon();
            setDismissed(true);
          }}
          className="mr-1 p-1 rounded-full hover:bg-white/20 transition-colors flex-shrink-0"
          aria-label="إزالة الكوبون"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default CouponBanner;
