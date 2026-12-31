const test = require('node:test');
const assert = require('node:assert/strict');
const { checkCoupon, calcShipping, calcTotals } = require('../src/services/pricing');

const base = { isActive: true, discountType: 'percent', discountValue: 10, minOrder: 300000, maxUses: null, usedCount: 0, expiresAt: null };

test('giảm theo phần trăm, làm tròn xuống', () => {
  assert.deepEqual(checkCoupon(base, 555555), { ok: true, discount: 55555 });
});
test('giảm cố định không vượt quá tạm tính', () => {
  const c = { ...base, discountType: 'fixed', discountValue: 500000, minOrder: 0 };
  assert.equal(checkCoupon(c, 200000).discount, 200000);
});
test('từ chối mã không hợp lệ', () => {
  assert.equal(checkCoupon(undefined, 1).ok, false);
  assert.equal(checkCoupon({ ...base, isActive: false }, 500000).ok, false);
  assert.equal(checkCoupon({ ...base, expiresAt: '2020-01-01T00:00:00Z' }, 500000).ok, false);
  assert.equal(checkCoupon({ ...base, maxUses: 5, usedCount: 5 }, 500000).ok, false);
  assert.equal(checkCoupon(base, 100000).ok, false);
});
test('phí vận chuyển và tổng tiền', () => {
  const cfg = { freeShipThreshold: 1000000, shippingFee: 30000 };
  assert.equal(calcShipping(999999, cfg), 30000);
  assert.equal(calcShipping(1000000, cfg), 0);
  assert.equal(calcShipping(0, cfg), 0);
  assert.equal(calcTotals(500000, 50000, 30000), 480000);
});
