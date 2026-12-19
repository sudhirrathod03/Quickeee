export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;
export const COD_MAX_AMOUNT = 5000;
export function evaluateCoupon(coupon, subtotal) {
  if (!coupon) {
    return { isEligible: false, discount: 0, shortfall: 0 };
  }

  if (subtotal < coupon.minOrder) {
    return {
      isEligible: false,
      discount: 0,
      shortfall: coupon.minOrder - subtotal,
    };
  }

  let discount = 0;
  if (coupon.type === 'flat') {
    discount = coupon.value;
  } else if (coupon.type === 'percent') {
    const rawDiscount = Math.round((subtotal * coupon.value) / 100);
    discount = Math.min(rawDiscount, coupon.maxDiscount);
  }


  //dicount should be less than subtotal;
  discount = Math.min(discount, subtotal);

  return { isEligible: true, discount, shortfall: 0 };
}


// every screen reads from this function so totals always match.

export function calculateTotals(bagItems, appliedCoupon = null) {
  const itemCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const totalMrp = bagItems.reduce(
    (sum, item) => sum + item.mrp * item.quantity,
    0
  );

  const subtotal = bagItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const productDiscount = Math.max(0, totalMrp - subtotal);

  const couponEval = evaluateCoupon(appliedCoupon, subtotal);
  const couponDiscount = couponEval.isEligible ? couponEval.discount : 0;

  const isFreeDelivery = subtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = subtotal === 0 || isFreeDelivery ? 0 : DELIVERY_FEE;
  const amountForFreeDelivery =
    subtotal === 0 || isFreeDelivery
      ? 0
      : FREE_DELIVERY_THRESHOLD + 1 - subtotal;

  const amountPayable = Math.max(0, subtotal - couponDiscount + deliveryFee);
  const totalSavings = productDiscount + couponDiscount;

  return {
    itemCount,
    totalMrp,
    subtotal,
    productDiscount,
    couponDiscount,
    isCouponValid: couponEval.isEligible,
    deliveryFee,
    isFreeDelivery,
    amountForFreeDelivery,
    amountPayable,
    totalSavings,
    isCodAllowed: amountPayable > 0 && amountPayable < COD_MAX_AMOUNT,
  };
}