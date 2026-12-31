import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ProductCard from '../components/ProductCard.jsx';
import { WishlistProvider } from '../state.jsx';

const base = { id: 1, slug: 'nhang-tram', name: 'Nhang trầm cuốn', categoryName: 'Nhang trầm', imageUrl: null, minPrice: 180000, maxPrice: 420000, comparePrice: null, totalStock: 10, avgRating: 0, reviewCount: 0, soldCount: 0, createdAt: '2020-01-01T00:00:00Z' };
const renderCard = (p) => render(<MemoryRouter><WishlistProvider><ProductCard p={p} /></WishlistProvider></MemoryRouter>);

describe('ProductCard', () => {
  it('hiển thị tên, giá từ và liên kết tới trang chi tiết', () => {
    renderCard(base);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/san-pham/nhang-tram');
    expect(screen.getByText('Nhang trầm cuốn')).toBeInTheDocument();
    expect(screen.getByText(/^Từ /)).toBeInTheDocument();
  });
  it('báo hết hàng khi tồn kho bằng 0', () => {
    renderCard({ ...base, totalStock: 0 });
    expect(screen.getByText('Hết hàng')).toBeInTheDocument();
  });
  it('hiện số sao khi có đánh giá', () => {
    renderCard({ ...base, avgRating: 4.5, reviewCount: 3 });
    expect(screen.getByLabelText(/4.5 trên 5 sao/)).toBeInTheDocument();
  });
  it('hiện phần trăm giảm, nhãn mới, bán chạy và số đã bán', () => {
    renderCard({ ...base, minPrice: 90000, maxPrice: 90000, comparePrice: 120000, soldCount: 25, createdAt: new Date().toISOString() });
    expect(screen.getByText('-25%')).toBeInTheDocument();
    expect(screen.getByText('Mới')).toBeInTheDocument();
    expect(screen.getByText('Bán chạy')).toBeInTheDocument();
    expect(screen.getByText('Đã bán 25')).toBeInTheDocument();
  });
  it('nút yêu thích bật tắt và lưu vào localStorage', async () => {
    renderCard(base);
    const user = userEvent.setup();
    const btn = screen.getByRole('button', { name: /Thêm Nhang trầm cuốn vào yêu thích/ });
    await user.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('snt_wish'))).toEqual([1]);
    await user.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'false');
  });
});
