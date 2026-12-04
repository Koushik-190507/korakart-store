export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;
export const EXPRESS_SHIPPING_FEE = 199;
export const GST_RATE = 0.18;

export const PROMO_CODES = {
  WELCOME10: {
    code: 'WELCOME10',
    discountRate: 0.1,
    description: '10% off on your entire order',
  },
  BANYAN15: {
    code: 'BANYAN15',
    discountRate: 0.15,
    minSubtotal: 5000,
    description: '15% off on orders above ₹5,000',
  },
};

export function calculateOrderTotals(cartItems, promoCode = '', deliveryMethod = 'standard') {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  let appliedPromo = null;
  const normalizedCode = promoCode.trim().toUpperCase();

  if (normalizedCode && PROMO_CODES[normalizedCode]) {
    const promo = PROMO_CODES[normalizedCode];
    if (!promo.minSubtotal || subtotal >= promo.minSubtotal) {
      discount = Math.round(subtotal * promo.discountRate);
      appliedPromo = promo;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const gst = Math.round(discountedSubtotal * GST_RATE);

  let shipping = 0;
  if (subtotal > 0) {
    if (deliveryMethod === 'express') {
      shipping = EXPRESS_SHIPPING_FEE;
    } else {
      shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    }
  }

  const total = discountedSubtotal + gst + shipping;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    subtotal,
    discount,
    appliedPromo,
    discountedSubtotal,
    gst,
    shipping,
    total,
    amountToFreeShipping,
  };
}
