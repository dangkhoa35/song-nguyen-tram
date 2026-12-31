// Tính giá, giảm giá, phí ship. Đơn vị: VND (số nguyên).

function checkCoupon(coupon, subtotal, now = new Date()) {
  if (!coupon || !coupon.isActive) return { ok: false, reason: 'Mã giảm giá không tồn tại hoặc đã tắt' };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) return { ok: false, reason: 'Mã giảm giá đã hết hạn' };
  if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) return { ok: false, reason: 'Mã giảm giá đã hết lượt sử dụng' };
  if (subtotal < (coupon.minOrder || 0)) {
    return { ok: false, reason: `Đơn hàng cần tối thiểu ${Number(coupon.minOrder).toLocaleString('vi-VN')}đ để dùng mã này` };
  }
  const raw = coupon.discountType === 'percent' ? Math.floor((subtotal * coupon.discountValue) / 100) : coupon.discountValue;
  return { ok: true, discount: Math.max(0, Math.min(raw, subtotal)) };
}

function calcShipping(amountAfterDiscount, { freeShipThreshold, shippingFee }) {
  if (amountAfterDiscount <= 0) return 0;
  return amountAfterDiscount >= freeShipThreshold ? 0 : shippingFee;
}

function calcTotals(subtotal, discount, shippingFee) {
  return Math.max(0, subtotal - discount) + shippingFee;
}

module.exports = { checkCoupon, calcShipping, calcTotals };
