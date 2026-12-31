import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Dashboard, { BarChart, HBars } from '../pages/admin/Dashboard.jsx';

const kpi = (value, change) => ({ value, previous: 0, change });
const data = {
  days: 30, generatedAt: '2026-11-10T03:00:00Z',
  kpi: { sales: kpi(4812000, 25), completedRevenue: kpi(462000, null), orders: kpi(3, 0), aov: kpi(1604000, -10), lost: kpi(1, 100), newBuyers: kpi(3, 50), discounts: 46200, lostRate: 25, repeatRate: 33.3 },
  series: [{ day: '2026-11-09', orders: 1, sales: 462000 }, { day: '2026-11-10', orders: 2, sales: 4350000 }],
  byStatus: [{ status: 'pending', count: 2, amount: 4350000 }, { status: 'completed', count: 1, amount: 462000 }],
  byCategory: [{ name: 'Vòng & chuỗi hạt', revenue: 2900000, qty: 2 }], byPayment: [{ paymentMethod: 'cod', count: 2, amount: 1912000 }],
  topProducts: [{ productName: 'Vòng tay trầm 8mm', qty: 3, revenue: 4350000 }],
  topCustomers: [{ phone: '0901111111', name: 'Nguyễn A', orders: 2, spent: 1912000 }], coupons: [{ code: 'WELCOME10', orders: 1, discount: 46200 }],
  buyers: { total: 3, repeat: 1, registeredAccounts: 2 },
  inventory: { units: 200, value: 90000000, outCount: 1, lowCount: 2, activeProducts: 8, hiddenProducts: 1, items: [{ productName: 'Chuỗi hạt trầm', label: 'Hạt 10mm', stock: 0 }] },
  actions: { pendingOrders: 2, oldestPending: '2026-11-09T03:00:00Z', toPack: 0, unreadMessages: 1, unrepliedReviews: 1, lowUnreplied: 1, couponAlerts: [{ code: 'WELCOME10' }] },
  recentOrders: [{ code: 'SNT261110ABCD', customerName: 'Nguyễn A', total: 462000, status: 'completed', paymentMethod: 'cod', createdAt: '2026-11-10T01:00:00Z' }],
};
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const mockFetch = () => {
  const f = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => data });
  vi.stubGlobal('fetch', f);
  return f;
};

describe('Dashboard quản trị', () => {
  it('hiển thị chỉ số, việc cần xử lý và các khối thống kê', async () => {
    mockFetch();
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(await screen.findByText(/4\.812\.000/)).toBeInTheDocument();
    expect(screen.getByText('đơn chờ xác nhận')).toBeInTheDocument();
    expect(screen.getByText(/▲ 25% so với kỳ trước/)).toBeInTheDocument();
    expect(screen.getByText('Chưa có kỳ trước để so sánh')).toBeInTheDocument();
    expect(screen.getByText('Khách mua lại').nextSibling).toHaveTextContent('33.3%');
    for (const h of ['Xu hướng theo ngày', 'Đơn theo trạng thái', 'Doanh số theo danh mục', 'Kho hàng', 'Đơn hàng mới nhất']) {
      expect(screen.getByRole('heading', { name: h })).toBeInTheDocument();
    }
    expect(screen.getByText('SNT261110ABCD')).toBeInTheDocument();
    expect(screen.getByText('Hết hàng')).toBeInTheDocument();
  });
  it('đổi khoảng thời gian sẽ gọi lại API với days tương ứng', async () => {
    const f = mockFetch();
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    await screen.findByText(/4\.812\.000/);
    await userEvent.setup().click(screen.getByRole('button', { name: '7 ngày' }));
    expect(f.mock.calls.some(([url]) => url.includes('/admin/dashboard?days=7'))).toBe(true);
  });
  it('BarChart vẽ mỗi ngày một cột và HBars xử lý dữ liệu rỗng', () => {
    const { container } = render(<BarChart data={data.series} field="sales" money />);
    expect(container.querySelectorAll('rect')).toHaveLength(2);
    render(<HBars rows={[]} empty="Trống" />);
    expect(screen.getByText('Trống')).toBeInTheDocument();
    const { container: c2 } = render(<HBars rows={[{ label: 'A', value: 5, text: '5' }, { label: 'B', value: 10, text: '10' }]} />);
    const bars = c2.querySelectorAll('.hb-track i');
    expect(bars[1].style.width).toBe('100%');
    expect(bars[0].style.width).toBe('50%');
    expect(within(c2).getByText('10')).toBeInTheDocument();
  });
});
