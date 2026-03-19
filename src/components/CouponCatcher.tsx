import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { validateAndSaveCouponFromUrl, getSavedCoupon, revalidateSavedCoupon } from '../utils/couponStorage';
import { useToast } from './ui/ToastContainer';

const CouponCatcher: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [processed, setProcessed] = useState(false);
  const [revalidated, setRevalidated] = useState(false);

  useEffect(() => {
    if (revalidated) return;
    setRevalidated(true);
    revalidateSavedCoupon();
  }, [revalidated]);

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
    if (processed) return;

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

    validateAndSaveCouponFromUrl(couponCode).then((result) => {
      if (result.success && result.coupon) {
        const label = result.coupon.discountType === 'percentage'
          ? `${result.coupon.discountValue}%`
          : `$${result.coupon.discountValue}`;
        showToast({ type: 'success', title: `تم تفعيل خصم ${label} — ${result.coupon.nameAr} 🎉` });
      }
      params.delete('coupon');
      const newSearch = params.toString();
      navigate(location.pathname + (newSearch ? `?${newSearch}` : ''), { replace: true });
      setProcessed(true);
    });
  }, [location.search, processed, navigate, location.pathname, showToast]);

  useEffect(() => {
    setProcessed(false);
  }, [location.pathname, location.search]);

  return null;
};

export default CouponCatcher;
