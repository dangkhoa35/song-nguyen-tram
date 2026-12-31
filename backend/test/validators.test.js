const test = require('node:test');
const assert = require('node:assert/strict');
const { orderInput } = require('../src/validators/order');
const { registerInput } = require('../src/validators/auth');
const { productInput } = require('../src/validators/product');
const { couponInput, contactInput } = require('../src/validators/misc');
const { slugify } = require('../src/utils/slug');

const validOrder = {
  customerName: 'Nguyễn Văn A', phone: '0901 234 567', address: '12 Trần Phú, Lộc Thọ, Nha Trang',
  paymentMethod: 'cod', items: [{ variantId: 1, quantity: 2 }],
};

test('đơn hàng hợp lệ: chuẩn hóa số điện thoại, email rỗng thành null', () => {
  const r = orderInput.parse({ ...validOrder, email: '' });
  assert.equal(r.phone, '0901234567');
  assert.equal(r.email, null);
});
test('đơn hàng bị từ chối khi sai dữ liệu', () => {
  assert.equal(orderInput.safeParse({ ...validOrder, phone: '123' }).success, false);
  assert.equal(orderInput.safeParse({ ...validOrder, items: [] }).success, false);
  assert.equal(orderInput.safeParse({ ...validOrder, paymentMethod: 'visa' }).success, false);
  assert.equal(orderInput.safeParse({ ...validOrder, items: [{ variantId: 1, quantity: 0 }] }).success, false);
});
test('đăng ký: email viết thường, mật khẩu tối thiểu 8 ký tự', () => {
  assert.equal(registerInput.parse({ email: 'A@Mail.COM', password: '12345678', fullName: 'An' }).email, 'a@mail.com');
  assert.equal(registerInput.safeParse({ email: 'a@mail.com', password: '123', fullName: 'An' }).success, false);
});
test('sản phẩm cần ít nhất một biến thể và giá không âm', () => {
  assert.equal(productInput.safeParse({ name: 'Nhang', variants: [] }).success, false);
  assert.equal(productInput.safeParse({ name: 'Nhang', variants: [{ label: 'A', price: -1 }] }).success, false);
  assert.equal(productInput.safeParse({ name: 'Nhang', variants: [{ label: 'A', price: 1000 }] }).success, true);
});
test('mã giảm giá và liên hệ', () => {
  assert.equal(couponInput.parse({ code: 'giam10', discountType: 'percent', discountValue: 10 }).code, 'GIAM10');
  assert.equal(couponInput.safeParse({ code: 'GIAM', discountType: 'percent', discountValue: 150 }).success, false);
  assert.equal(contactInput.safeParse({ name: 'An', message: 'Xin chào shop nhé' }).success, false);
});
test('slugify bỏ dấu tiếng Việt', () => {
  assert.equal(slugify('Trầm Hương Đặc Biệt!'), 'tram-huong-dac-biet');
});

test('sản phẩm: thuộc tính, thẻ, giá gốc', () => {
  const ok = productInput.parse({ name: 'Vòng', tags: ['Nam'], attributes: [{ label: 'Chất liệu', value: 'Trầm' }], isFeatured: true,
    variants: [{ label: 'A', price: 1000, comparePrice: 1500 }, { label: 'B', price: 1000, comparePrice: '' }] });
  assert.equal(ok.variants[0].comparePrice, 1500);
  assert.equal(ok.variants[1].comparePrice, null);
  assert.equal(productInput.safeParse({ name: 'Vòng', variants: [{ label: 'A', price: 1000, comparePrice: 900 }] }).success, false);
});
test('đơn hàng quà tặng và truy vấn danh sách sản phẩm', () => {
  const { listQuery } = require('../src/validators/product');
  const o = orderInput.parse({ ...validOrder, isGift: true, giftMessage: 'Chúc mừng sinh nhật' });
  assert.equal(o.isGift, true);
  assert.equal(orderInput.parse(validOrder).isGift, false);
  assert.deepEqual(listQuery.parse({ ids: '1,2,3' }).ids, [1, 2, 3]);
  assert.equal(listQuery.safeParse({ ids: '1,abc' }).success, false);
  assert.equal(listQuery.parse({ sort: 'bestseller' }).sort, 'bestseller');
});
test('liên hệ có chủ đề, dashboard chỉ nhận 7/30/90 ngày', () => {
  const { dashboardQuery } = require('../src/validators/misc');
  assert.equal(contactInput.parse({ name: 'An', phone: '0901234567', message: 'Tôi muốn đăng ký đại lý', topic: 'dai-ly' }).topic, 'dai-ly');
  assert.equal(contactInput.parse({ name: 'An', phone: '0901234567', message: 'Tôi muốn hỏi về sản phẩm' }).topic, 'lien-he');
  assert.equal(dashboardQuery.parse({}).days, 30);
  assert.equal(dashboardQuery.parse({ days: '7' }).days, 7);
  assert.equal(dashboardQuery.safeParse({ days: '15' }).success, false);
});
