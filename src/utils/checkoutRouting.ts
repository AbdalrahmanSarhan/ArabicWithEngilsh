/**
 * Checkout routing logic for the registration flow.
 *
 * A course can belong to a center with one of two money models:
 *  - "marketing-only": the center collects payment itself; the platform only
 *    drives leads, so checkout must show a lead CTA (contact the center) and
 *    NOT the payment form.
 *  - anything else ("commission", platform-owned, or no center at all): the
 *    platform collects payment, so checkout shows the payment form.
 *
 * This module is the single source of truth for that branch so that the
 * rendering in Register.tsx and the registration payload stay in lockstep and
 * can be covered by automated tests.
 */

export interface CheckoutCenter {
  id?: string | null;
  nameAr?: string | null;
  moneyModel?: string | null;
  leadWhatsapp?: string | null;
  leadPhone?: string | null;
  leadEmail?: string | null;
  whatsapp?: string | null;
  phone?: string | null;
  email?: string | null;
}

export type CheckoutMode = "lead" | "payment";

export const MARKETING_ONLY_MONEY_MODEL = "marketing-only";

/** True when the course's center collects payment itself (lead-only flow). */
export function isMarketingOnlyCenter(
  center?: CheckoutCenter | null,
): boolean {
  return center?.moneyModel === MARKETING_ONLY_MONEY_MODEL;
}

/**
 * Decide which checkout UI a course should render based on its center's money
 * model. "lead" => lead CTA, "payment" => payment form.
 */
export function getCheckoutMode(center?: CheckoutCenter | null): CheckoutMode {
  return isMarketingOnlyCenter(center) ? "lead" : "payment";
}

/**
 * Center attribution fields attached to every registration payload so leads
 * and sales can be reported back to the owning center.
 */
export function buildCenterRegistrationFields(
  center?: CheckoutCenter | null,
): { centerId: string | null; centerName: string | null } {
  return {
    centerId: center?.id || null,
    centerName: center?.nameAr || null,
  };
}
