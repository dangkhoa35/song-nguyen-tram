import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CartProvider, useCart } from '../state.jsx';

const item = { variantId: 1, productId: 1, slug: 'nhang', name: 'Nhang trầm', label: 'Hộp 100g', price: 180000, stock: 5 };
const setup = () => renderHook(() => useCart(), { wrapper: CartProvider });

describe('giỏ hàng', () => {
  it('thêm sản phẩm, gộp số lượng và tính tạm tính', () => {
    const { result } = setup();
    act(() => result.current.add(item, 2));
    act(() => result.current.add(item, 1));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.count).toBe(3);
    expect(result.current.subtotal).toBe(540000);
  });
  it('không vượt quá tồn kho', () => {
    const { result } = setup();
    act(() => result.current.add(item, 10));
    expect(result.current.items[0].qty).toBe(5);
    act(() => result.current.setQty(1, 99));
    expect(result.current.items[0].qty).toBe(5);
    act(() => result.current.setQty(1, 0));
    expect(result.current.items[0].qty).toBe(1);
  });
  it('xóa và làm trống giỏ, lưu vào localStorage', () => {
    const { result } = setup();
    act(() => result.current.add(item, 1));
    expect(JSON.parse(localStorage.getItem('snt_cart'))).toHaveLength(1);
    act(() => result.current.remove(1));
    expect(result.current.items).toEqual([]);
    act(() => result.current.add(item, 1));
    act(() => result.current.clear());
    expect(result.current.count).toBe(0);
  });
});
