import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, CartProvider, WishlistProvider } from '../state.jsx';
import Layout from '../components/Layout.jsx';
import Home from '../pages/Home.jsx';
import ProductDetail from '../pages/ProductDetail.jsx';
import Offers from '../pages/Offers.jsx';
import Policy from '../pages/Policy.jsx';

const card = { id: 1, slug: 'vong', name: 'Vòng tay trầm', categoryName: 'Vòng & chuỗi hạt', imageUrl: null, minPrice: 900000, maxPrice: 900000, comparePrice: 1000000, totalStock: 3, avgRating: 4, reviewCount: 2, soldCount: 12, createdAt: '2020-01-01T00:00:00Z' };
const product = {
  ...card, categorySlug: 'vong-chuoi-hat', summary: 'Vòng tay nhẹ và thơm', description: 'Đoạn một\n\nĐoạn hai', origin: 'Khánh Hòa', collection: 'Trầm An',
  attributes: [{ label: 'Chất liệu', value: 'Gỗ trầm hương' }], certificateUrl: 'https://example.com/cert.jpg', videoUrl: 'https://youtu.be/abcdefghijk', images: [],
  rating: { avg: 4, count: 2, dist: { 5: 1, 4: 1, 3: 0, 2: 0, 1: 0 } },
  variants: [{ id: 1, label: 'Cổ tay 16cm', sku: 'V16', price: 900000, comparePrice: 1000000, stock: 3 }],
};
const coupon = { code: 'WELCOME10', description: 'Giảm 10% cho đơn từ 300.000đ', discountType: 'percent', discountValue: 10, minOrder: 300000, expiresAt: null };

function respond(url) {
  const j = (b) => ({ ok: true, status: 200, json: async () => b });
  if (url.includes('/reviews')) return j([{ id: 1, rating: 5, comment: 'Rất thơm', fullName: 'Lan', isVerified: true, createdAt: '2026-11-01T00:00:00Z', adminReply: 'Cảm ơn bạn' }]);
  if (url.includes('/meta/facets')) return j({ collections: [{ name: 'Trầm An', count: 1 }], tags: [] });
  if (url.includes('/config/public')) return j({ freeShipThreshold: 1000000, shippingFee: 30000, bank: null });
  if (url.includes('/categories')) return j([{ id: 1, name: 'Vòng & chuỗi hạt', slug: 'vong-chuoi-hat', productCount: 1 }]);
  if (url.includes('/coupons/public')) return j([coupon]);
  if (url.includes('/posts')) return j([]);
  if (/\/products\/vong$/.test(url)) return j(product);
  if (url.includes('/products')) return j({ items: [card], total: 1, page: 1, limit: 4 });
  return { ok: false, status: 404, json: async () => ({ error: { message: 'Không tìm thấy' } }) };
}
const setup = (path, routes) => {
  vi.stubGlobal('fetch', vi.fn(async (url) => respond(String(url))));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><CartProvider><WishlistProvider>
        <Routes><Route element={<Layout />}>{routes}</Route></Routes>
      </WishlistProvider></CartProvider></AuthProvider>
    </MemoryRouter>
  );
};
afterEach(() => { vi.unstubAllGlobals(); });

describe('các trang chính', () => {
  it('Layout có thanh thông báo miễn phí ship, menu bộ sưu tập, nút Gọi và Zalo', async () => {
    setup('/', <Route index element={<Home />} />);
    expect(await screen.findByText(/Miễn phí vận chuyển cho đơn từ/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bộ sưu tập' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Nhắn tin qua Zalo/ })).toHaveAttribute('href', 'https://zalo.me/0917016959');
    expect(screen.getAllByText(/739 đường 23\/10/).length).toBeGreaterThan(0);
  });
  it('Trang chủ hiện ưu đãi và các nhóm sản phẩm', async () => {
    setup('/', <Route index element={<Home />} />);
    expect(await screen.findByText('WELCOME10', { selector: 'b' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Bán chạy' })).toBeInTheDocument();
  });
  it('Chi tiết sản phẩm: giá giảm, hướng dẫn đo size, tab, đánh giá đã mua hàng và phản hồi', async () => {
    setup('/san-pham/vong', <Route path="san-pham/:slug" element={<ProductDetail />} />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Vòng tay trầm' })).toBeInTheDocument();
    expect(screen.getAllByText('-10%').length).toBeGreaterThan(0);
    // một liên kết ở khu vực quy cách, một ở chân trang
    const sizeLinks = screen.getAllByRole('link', { name: 'Hướng dẫn đo size' });
    expect(sizeLinks.length).toBe(2);
    expect(sizeLinks.every((a) => a.getAttribute('href') === '/huong-dan/do-size')).toBe(true);
    expect(screen.getByText('Đã bán 12')).toBeInTheDocument();
    expect(await screen.findByText('Đã mua tại Song Nguyên Trầm')).toBeInTheDocument();
    expect(screen.getByText('Cảm ơn bạn')).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: 'Thông tin sản phẩm' }));
    expect(screen.getByText('Gỗ trầm hương')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Chứng nhận' }));
    expect(screen.getByAltText(/Chứng nhận của Vòng tay trầm/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Video' }));
    expect(screen.getByTitle('Video Vòng tay trầm')).toHaveAttribute('src', 'https://www.youtube.com/embed/abcdefghijk');
  });
  it('thêm vào giỏ từ trang chi tiết cập nhật số lượng giỏ hàng', async () => {
    setup('/san-pham/vong', <Route path="san-pham/:slug" element={<ProductDetail />} />);
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Thêm vào giỏ' }));
    expect(await screen.findByText(/Đã thêm vào giỏ hàng/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('snt_cart'))[0]).toMatchObject({ variantId: 1, qty: 1, price: 900000 });
  });
  it('trang Ưu đãi liệt kê mã công khai', async () => {
    setup('/uu-dai', <Route path="uu-dai" element={<Offers />} />);
    expect(await screen.findByText('Giảm 10% cho đơn từ 300.000đ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sao chép mã' })).toBeInTheDocument();
  });
  it('trang hướng dẫn và câu hỏi thường gặp', async () => {
    setup('/huong-dan/faq', <Route path="huong-dan/:key" element={<Policy />} />);
    expect(await screen.findByRole('heading', { name: 'Câu hỏi thường gặp' })).toBeInTheDocument();
    expect(screen.getByText('Làm sao để đặt hàng?')).toBeInTheDocument();
  });
  it('khóa không tồn tại hiển thị trang không tìm thấy', async () => {
    setup('/chinh-sach/khong-co', <Route path="chinh-sach/:key" element={<Policy />} />);
    expect(await screen.findByRole('heading', { name: 'Không tìm thấy trang' })).toBeInTheDocument();
  });
});
