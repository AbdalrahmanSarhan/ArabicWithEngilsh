import { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { validateAndSaveCouponFromUrl, getSavedCoupon, saveCoupon, revalidateSavedCoupon } from '../utils/couponStorage';
import { useToast } from './ui/ToastContainer';

const CouponCatcher: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [processed, setProcessed] = useState(false);
  const [revalidated, setRevalidated] = useState(false);
  const autoApplyChecked = useRef(false);
  const urlProcessing = useRef(false);

  useEffect(() => {
    if (revalidated) return;
    setRevalidated(true);
    revalidateSavedCoupon();
  }, [revalidated]);

  useEffect(() => {
    if (autoApplyChecked.current) return;
    autoApplyChecked.current = true;

    const existing = getSavedCoupon();
    if (existing) return;

    fetch('/api/coupons/auto-apply')
      .then(res => res.json())
      .then(data => {
        if (data?.coupon?.code) {
          const alreadySaved = getSavedCoupon();
          if (alreadySaved) return;
          saveCoupon({
            code: data.coupon.code,
            discountType: data.coupon.discountType,
            discountValue: data.coupon.discountValue,
            nameAr: data.coupon.nameAr || 'خصم خاص',
            nameEn: data.coupon.nameEn || '',
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleError = (e: Event) => {
      const msg = (e as CustomEvent).detail?.message;
      if (msg) showToast({ type: 'error', title: msg });
    };
    const handleExpired = (e: Event) => {
      const msg = (e as CustomEvent).detail?.message;
      if (msg) showToast({ type: 'warning', title: msg });
    };
    window.addEventListener('coupon-error', handleError);
    window.addEventListener('coupon-expired', handleExpired);
    return () => {
      window.removeEventListener('coupon-error', handleError);
      window.removeEventListener('coupon-expired', handleExpired);
    };
  }, [showToast]);

  useEffect(() => {
    if (processed || urlProcessing.current) return;

    const params = new URLSearchParams(location.search);
    const couponCode = params.get('coupon');
    if (!couponCode) return;

    const existing = getSavedCoupon();
    if (existing && existing.code === couponCode.toUpperCase().trim()) {
      params.delete('coupon');
      const newSearch = params.toString();
      navigate(location.pathname + (newSearch ? `?${newSearch}` : ''), { replace: true });
      setProcessed(true);
      return;
    }

    urlProcessing.current = true;
    validateAndSaveCouponFromUrl(couponCode).then((result) => {
      if (result.success && result.coupon) {
        showToast({ type: 'success', title: `تم تفعيل ${result.coupon.nameAr} — كوبون ${result.coupon.code} مُفعّل` });
      }
      params.delete('coupon');
      const newSearch = params.toString();
      navigate(location.pathname + (newSearch ? `?${newSearch}` : ''), { replace: true });
      setProcessed(true);
      urlProcessing.current = false;
    });
  }, [location.search, processed, navigate, location.pathname, showToast]);

  const prevPathRef = useRef(location.pathname);
  useEffect(() => {
    if (location.pathname !== prevPathRef.current) {
      setProcessed(false);
      prevPathRef.current = location.pathname;
    }
  }, [location.pathname]);

  return null;
};

export default CouponCatcher;
