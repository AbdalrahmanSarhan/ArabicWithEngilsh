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
    return { success: false, message: data.message || 'كود الخصم غير صالح' };
  } catch {
    return { success: false, message: 'حدث خطأ في التحقق من الكود' };
  }
}

export async function revalidateSavedCoupon(): Promise<boolean> {
  const saved = getSavedCoupon();
  if (!saved) return false;
  try {
    const res = await fetch(`/api/coupons/validate/${encodeURIComponent(saved.code)}`);
    const data = await res.json();
    if (!data.valid) {
      removeSavedCoupon();
      return false;
    }
    return true;
  } catch {
    return true;
  }
}
