const { sanitizeText } = require("../src/common/utils/sanitize");
const { calculateDiscount } = require("../src/modules/coupons/coupons.service");

describe("Security & Business Calculation Unit Tests", () => {
  test("sanitizeText strips script tags, HTML tags, and event handlers", () => {
    const dirty =
      '<script>alert("xss")</script><b>Hello</b> <img src=x onerror=alert(1)> javascript:void(0)';
    const clean = sanitizeText(dirty);
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("<b>");
    expect(clean).not.toContain("onerror=");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("Hello");
  });

  test("calculateDiscount handles PERCENT with maxDiscountAmount cap", () => {
    const coupon = {
      discountType: "PERCENT",
      discountValue: 20,
      maxDiscountAmount: 50,
    };
    expect(calculateDiscount(coupon, 100)).toBe(20);
    expect(calculateDiscount(coupon, 500)).toBe(50);
  });

  test("calculateDiscount handles FIXED discount capped at subtotal", () => {
    const coupon = {
      discountType: "FIXED",
      discountValue: 30,
      maxDiscountAmount: null,
    };
    expect(calculateDiscount(coupon, 100)).toBe(30);
    expect(calculateDiscount(coupon, 20)).toBe(20);
  });
});
