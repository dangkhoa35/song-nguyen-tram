export const formatVND = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(n) || 0);
export const formatDate = (d) => new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
export const formatDateTime = (d) =>
  new Date(d).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const STATUS_LABEL = {
  pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', packing: 'Đang đóng gói', shipping: 'Đang giao',
  completed: 'Hoàn tất', cancelled: 'Đã hủy', returned: 'Hoàn trả',
};
export const PAYMENT_LABEL = { cod: 'Thanh toán khi nhận hàng (COD)', bank_transfer: 'Chuyển khoản ngân hàng' };
export const priceRange = (p) => (p.minPrice === p.maxPrice ? formatVND(p.minPrice) : `Từ ${formatVND(p.minPrice)}`);

// % giảm so với giá gốc (0 nếu không có giá gốc)
export const discountPercent = (price, compare) => (compare && compare > price ? Math.round(((compare - price) / compare) * 100) : 0);
export const isNew = (createdAt, days = 30) => !!createdAt && Date.now() - new Date(createdAt).getTime() < days * 86400000;
// 1.250.000 -> "1,25 tr"; 3.400.000.000 -> "3,4 tỷ"; dùng cho nhãn biểu đồ
export function compactVND(n) {
  const v = Number(n) || 0;
  const f = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  if (Math.abs(v) >= 1e9) return `${f(v / 1e9)} tỷ`;
  if (Math.abs(v) >= 1e6) return `${f(v / 1e6)} tr`;
  if (Math.abs(v) >= 1e3) return `${f(v / 1e3)} k`;
  return String(v);
}
export const compactNumber = (n) => (n >= 1000 ? `${(Math.round(n / 100) / 10).toString().replace('.', ',')}k` : String(n));
