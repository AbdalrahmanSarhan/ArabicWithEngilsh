import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getCheckoutMode,
  isMarketingOnlyCenter,
  buildCenterRegistrationFields,
  type CheckoutCenter,
} from "../checkoutRouting";

/**
 * Guards the checkout routing branch used by Register.tsx so a future change
 * cannot silently send a marketing-only course into the payment flow (or vice
 * versa). Register.tsx renders the lead CTA when getCheckoutMode(...) === "lead"
 * and the payment form otherwise, so these assertions cover that branch.
 */

const marketingOnlyCenter: CheckoutCenter = {
  id: "center-mkt-1",
  nameAr: "مركز التسويق",
  moneyModel: "marketing-only",
  leadWhatsapp: "+962790000000",
};

const commissionCenter: CheckoutCenter = {
  id: "center-com-1",
  nameAr: "مركز العمولة",
  moneyModel: "commission",
};

test("marketing-only center course routes to the lead CTA, not the payment form", () => {
  assert.equal(isMarketingOnlyCenter(marketingOnlyCenter), true);
  assert.equal(getCheckoutMode(marketingOnlyCenter), "lead");
  assert.notEqual(getCheckoutMode(marketingOnlyCenter), "payment");
});

test("commission center course routes to the payment form", () => {
  assert.equal(isMarketingOnlyCenter(commissionCenter), false);
  assert.equal(getCheckoutMode(commissionCenter), "payment");
});

test("platform-owned course (no center) routes to the payment form", () => {
  assert.equal(getCheckoutMode(null), "payment");
  assert.equal(getCheckoutMode(undefined), "payment");
});

test("unknown / future money model defaults to the payment form", () => {
  assert.equal(getCheckoutMode({ moneyModel: "platform" }), "payment");
  assert.equal(getCheckoutMode({ moneyModel: "" }), "payment");
});

test("registration payload includes centerId/centerName when a center owns the course", () => {
  assert.deepEqual(buildCenterRegistrationFields(marketingOnlyCenter), {
    centerId: "center-mkt-1",
    centerName: "مركز التسويق",
  });
  assert.deepEqual(buildCenterRegistrationFields(commissionCenter), {
    centerId: "center-com-1",
    centerName: "مركز العمولة",
  });
});

test("registration payload uses null center fields for platform-owned courses", () => {
  assert.deepEqual(buildCenterRegistrationFields(null), {
    centerId: null,
    centerName: null,
  });
  assert.deepEqual(buildCenterRegistrationFields(undefined), {
    centerId: null,
    centerName: null,
  });
});
