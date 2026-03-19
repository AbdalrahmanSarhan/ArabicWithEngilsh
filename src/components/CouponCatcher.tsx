import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { validateAndSaveCouponFromUrl, getSavedCoupon } from '../utils/couponStorage';

const CouponCatcher: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [processed, setProcessed] = useState(false);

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
      if (!result.success) {
        console.warn('Coupon validation failed:', result.message);
      }
      params.delete('coupon');
      const newSearch = params.toString();
      navigate(location.pathname + (newSearch ? `?${newSearch}` : ''), { replace: true });
      setProcessed(true);
    });
  }, [location.search, processed, navigate, location.pathname]);

  useEffect(() => {
    setProcessed(false);
  }, [location.pathname]);

  return null;
};

export default CouponCatcher;
