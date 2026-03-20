const COUPON_KEY = 'arabi_saved_coupon';

export interface SavedCoupon {
  code: string;
  discountType: string;
  discountValue: number;
  nameAr: string;
  nameEn?: string;
  savedAt: number;
}

export function getSavedCoupon(): SavedCoupon | null {
  try {
    const raw = localStorage.getItem(COUPON_KEY);
    if (!raw) return null;
    const coupon: SavedCoupon = JSON.parse(raw);
    const maxAge = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - coupon.savedAt > maxAge) {
      removeSavedCoupon();
      window.dispatchEvent(new CustomEvent('coupon-expired', { detail: { message: 'انتهت صلاحية كود الخصم المحفوظ' } }));
      return null;
    }
    return coupon;
  } catch {
    return null;
  }
}

export function saveCoupon(coupon: Omit<SavedCoupon, 'savedAt'>): void {
  try {
    const data: SavedCoupon = { ...coupon, savedAt: Date.now() };
    localStorage.setItem(COUPON_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('coupon-changed', { detail: data }));
  } catch {}
}

export function removeSavedCoupon(): void {
  try {
    localStorage.removeItem(COUPON_KEY);
    window.dispatchEvent(new CustomEvent('coupon-changed', { detail: null }));
  } catch {}
}

export async function validateAndSaveCouponFromUrl(code: string): Promise<{ success: boolean; coupon?: SavedCoupon; message?: string }> {
  try {
    const res = await fetch(`/api/coupons/validate/${encodeURIComponent(code.toUpperCase().trim())}`);
    const data = await res.json();
    if (data.valid && data.coupon) {
      const saved: SavedCoupon = {
        code: data.coupon.code,
        discountType: data.coupon.discountType,
        discountValue: data.coupon.discountValue,
        nameAr: data.coupon.nameAr || 'خصم خاص',
        nameEn: data.coupon.nameEn || '',
        savedAt: Date.now(),
      };
      saveCoupon(saved);
      return { success: true, coupon: saved };
    }
    const msg = data.message === 'Coupon expired'
      ? 'عذراً، هذا العرض انتهت صلاحيته'
      : data.message === 'Coupon not found'
        ? 'عذراً، كود الخصم غير صالح'
        : data.message === 'Coupon usage limit reached'
          ? 'عذراً، تم استنفاد عدد مرات استخدام هذا الكود'
          : data.message === 'Coupon not yet valid'
            ? 'عذراً، هذا العرض لم يبدأ بعد'
            : 'كود الخصم غير صالح';
    window.dispatchEvent(new CustomEvent('coupon-error', { detail: { message: msg } }));
    return { success: false, message: msg };
  } catch {
    return { success: false, message: 'حدث خطأ في التحقق من الكود' };
  }
}

export function applyCouponDiscount(price: number, coupon: SavedCoupon | null): number {
  if (!coupon || price <= 0) return price;
  if (coupon.discountType === 'percentage') {
    return Math.round(price * (1 - coupon.discountValue / 100));
  }
  return Math.max(0, price - coupon.discountValue);
}

export async function revalidateSavedCoupon(): Promise<boolean> {
  const saved = getSavedCoupon();
  if (!saved) return false;
  try {
    const res = await fetch(`/api/coupons/validate/${encodeURIComponent(saved.code)}`);
    const data = await res.json();
    if (!data.valid) {
      removeSavedCoupon();
      const msg = data.message === 'Coupon expired'
        ? 'انتهت صلاحية كود الخصم المحفوظ'
        : 'كود الخصم لم يعد صالحاً';
      window.dispatchEvent(new CustomEvent('coupon-expired', { detail: { message: msg } }));
      return false;
    }
    return true;
  } catch {
    return true;
  }
}
