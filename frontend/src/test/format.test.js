import { describe, expect, it } from 'vitest';
import { formatVND, priceRange, STATUS_LABEL } from '../format.js';

describe('format', () => {
  it('định dạng tiền VND', () => {
    expect(formatVND(1500000)).toMatch(/1\.500\.000/);
    expect(formatVND(undefined)).toMatch(/0/);
  });
  it('hiển thị khoảng giá', () => {
    expect(priceRange({ minPrice: 100000, maxPrice: 100000 })).not.toMatch(/Từ/);
    expect(priceRange({ minPrice: 100000, maxPrice: 200000 })).toMatch(/^Từ /);
  });
  it('có nhãn cho mọi trạng thái đơn', () => {
    ['pending', 'confirmed', 'packing', 'shipping', 'completed', 'cancelled', 'returned'].forEach((s) => expect(STATUS_LABEL[s]).toBeTruthy());
  });
});

import { compactVND, compactNumber, discountPercent, isNew } from '../format.js';

describe('format v1.1', () => {
  it('rút gọn số tiền cho biểu đồ', () => {
    expect(compactVND(0)).toBe('0');
    expect(compactVND(850)).toBe('850');
    expect(compactVND(12500)).toBe('12,5 k');
    expect(compactVND(1250000)).toBe('1,25 tr');
    expect(compactVND(3400000000)).toBe('3,4 tỷ');
  });
  it('rút gọn số lượng đã bán', () => {
    expect(compactNumber(25)).toBe('25');
    expect(compactNumber(2100)).toBe('2,1k');
  });
  it('tính % giảm giá và nhận biết hàng mới', () => {
    expect(discountPercent(90000, 120000)).toBe(25);
    expect(discountPercent(90000, null)).toBe(0);
    expect(discountPercent(90000, 80000)).toBe(0);
    expect(isNew(new Date().toISOString())).toBe(true);
    expect(isNew('2020-01-01T00:00:00Z')).toBe(false);
  });
});
