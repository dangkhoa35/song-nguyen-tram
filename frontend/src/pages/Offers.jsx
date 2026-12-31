import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { useSeo } from '../useSeo.js';
import { Async } from '../components/ui.jsx';
import { formatDate, formatVND } from '../format.js';

function Coupon({ c }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(c.code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* trình duyệt không cho phép */ }
  };
  return (
    <li className="offer">
      <div>
        <p className="offer-code">{c.code}</p>
        <p><b>{c.discountType === 'percent' ? `Giảm ${c.discountValue}%` : `Giảm ${formatVND(c.discountValue)}`}</b>{c.minOrder > 0 && ` cho đơn từ ${formatVND(c.minOrder)}`}</p>
        {c.description && <p className="muted">{c.description}</p>}
        <p className="muted small">{c.expiresAt ? `Hết hạn ${formatDate(c.expiresAt)}` : 'Không giới hạn thời gian'}</p>
      </div>
      <button className="btn ghost" onClick={copy}>{copied ? 'Đã sao chép' : 'Sao chép mã'}</button>
    </li>
  );
}

export default function Offers() {
  const { data, loading, error } = useApi('/coupons/public');
  const cfg = useApi('/config/public').data;
  useSeo({ title: 'Ưu đãi', description: 'Mã giảm giá và ưu đãi đang áp dụng tại Song Nguyên Trầm.' });
  return (
    <div className="wrap section narrow-page">
      <h1>Ưu đãi</h1>
      {cfg && <p className="notice">Miễn phí vận chuyển cho đơn hàng từ <b>{formatVND(cfg.freeShipThreshold)}</b> (sau khi trừ mã giảm giá).</p>}
      <h2 className="h3">Mã giảm giá đang áp dụng</h2>
      <Async loading={loading} error={error} empty={!data?.length} emptyText="Hiện chưa có mã giảm giá công khai. Hãy quay lại sau hoặc liên hệ cửa hàng để được tư vấn ưu đãi.">
        <ul className="offers">{data?.map((c) => <Coupon key={c.code} c={c} />)}</ul>
      </Async>
      <p className="muted small">Nhập mã ở bước thanh toán để được áp dụng. Mỗi đơn hàng dùng một mã.</p>
      <Link className="btn" to="/san-pham">Mua sắm ngay</Link>
    </div>
  );
}
