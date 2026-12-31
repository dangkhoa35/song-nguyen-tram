const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseProductsCsv, parseAttributes } = require('../src/services/csvImport');
const { NEXT, canTransition, restocks } = require('../src/services/orderStatus');

test('CSV: gom các dòng cùng sản phẩm thành biến thể', () => {
  const csv = 'name,category_slug,variant_label,price,stock\nNhang A,nhang-tram,Hộp 100g,100000,5\nNhang A,nhang-tram,Hộp 200g,190000,3\nLư B,lu-xong,,250000,';
  const { products, errors } = parseProductsCsv(csv);
  assert.equal(errors.length, 0);
  assert.equal(products.length, 2);
  assert.equal(products[0].slug, 'nhang-a');
  assert.equal(products[0].variants.length, 2);
  assert.equal(products[1].variants[0].label, 'Mặc định');
  assert.equal(products[1].variants[0].stock, 0);
});
test('CSV: báo lỗi theo dòng, vẫn nhận các dòng đúng', () => {
  const { products, errors } = parseProductsCsv('name,price\nA,100\nB,abc\n,50');
  assert.equal(products.length, 1);
  assert.equal(errors.length, 2);
  assert.equal(errors[0].line, 3);
});
test('CSV mẫu của dự án đọc được không lỗi', () => {
  const text = fs.readFileSync(path.join(__dirname, '../db/seed/products.csv'), 'utf8');
  const { products, errors } = parseProductsCsv(text);
  assert.deepEqual(errors, []);
  assert.equal(products.length, 8);
  assert.ok(products.every((p) => p.variants.length >= 1));
});
test('luồng trạng thái đơn hàng', () => {
  assert.ok(canTransition('pending', 'confirmed'));
  assert.equal(canTransition('pending', 'completed'), false);
  assert.equal(canTransition('cancelled', 'pending'), false);
  assert.deepEqual(NEXT.completed, ['returned']);
  assert.ok(restocks('cancelled') && restocks('returned') && !restocks('shipping'));
});

test('CSV: cột mở rộng (bộ sưu tập, thẻ, thuộc tính, giá gốc, nổi bật)', () => {
  const csv = 'name,collection,tags,attributes,is_featured,variant_label,price,compare_price\n'
    + 'Vòng A,Trầm An,Nam|Nữ,Chất liệu=Trầm tốc|Số hạt=108,1,Size 16,1000000,1200000\n'
    + 'Vòng A,,,,,Size 17,1000000,';
  const { products, errors } = parseProductsCsv(csv);
  assert.deepEqual(errors, []);
  const p = products[0];
  assert.equal(p.collection, 'Trầm An');
  assert.deepEqual(p.tags, ['Nam', 'Nữ']);
  assert.deepEqual(p.attributes, [{ label: 'Chất liệu', value: 'Trầm tốc' }, { label: 'Số hạt', value: '108' }]);
  assert.equal(p.isFeatured, true);
  assert.equal(p.variants[0].comparePrice, 1200000);
  assert.equal(p.variants[1].comparePrice, null);
});
test('CSV: giá gốc phải lớn hơn giá bán', () => {
  const { products, errors } = parseProductsCsv('name,price,compare_price\nA,100,50');
  assert.equal(products.length, 0);
  assert.match(errors[0].message, /compare_price/);
});
test('parseAttributes bỏ qua mục sai định dạng', () => {
  assert.deepEqual(parseAttributes('A=1|sai|B='), [{ label: 'A', value: '1' }]);
});
