import { Fragment, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { api, qs } from '../../api.js';
import { useApi } from '../../useApi.js';
import { useAuth } from '../../state.jsx';
import { Async, Pagination } from '../../components/ui.jsx';
import { STATUS_LABEL, PAYMENT_LABEL, formatDateTime, formatVND } from '../../format.js';
import { AdminProducts, AdminCategories } from './Catalog.jsx';
import { AdminCoupons, AdminPosts, AdminReviews } from './Content.jsx';
import Dashboard from './Dashboard.jsx';

function AdminOrders() {
  const [sp] = useSearchParams();
  const [status, setStatus] = useState(sp.get('status') || '');
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState(null);
  const { data, loading, error, reload } = useApi(`/admin/orders${qs({ status, q: term, page, limit: 20 })}`);

  const change = async (code, to) => {
    setErr(null);
    if (['cancelled', 'returned'].includes(to) && !window.confirm('Hủy/hoàn trả đơn sẽ cộng lại tồn kho. Tiếp tục?')) return;
    try { await api(`/admin/orders/${code}/status`, { method: 'PATCH', body: { status: to } }); reload(); }
    catch (e) { setErr(e); }
  };

  return (
    <>
      <h1>Đơn hàng</h1>
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setTerm(q); setPage(1); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mã đơn, tên hoặc số điện thoại" aria-label="Tìm đơn hàng" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Lọc trạng thái">
          <option value="">Tất cả trạng thái</option>
          {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <button className="btn ghost">Tìm</button>
      </form>
      {err && <p className="error" role="alert">{err.message}</p>}
      <Async loading={loading} error={error} empty={data && !data.items.length} emptyText="Không có đơn hàng nào.">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Trạng thái</th><th>Ngày đặt</th><th></th></tr></thead>
            <tbody>
              {data?.items.map((o) => (
                <Fragment key={o.id}>
                  <tr>
                    <td><b>{o.code}</b></td><td>{o.customerName}<br /><span className="muted small">{o.phone}</span></td>
                    <td>{formatVND(o.total)}</td>
                    <td><span className={`status s-${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                    <td>{formatDateTime(o.createdAt)}</td>
                    <td><button className="link" onClick={() => setOpen(open === o.id ? null : o.id)}>{open === o.id ? 'Thu gọn' : 'Chi tiết'}</button></td>
                  </tr>
                  {open === o.id && (
                    <tr className="detail-row"><td colSpan="6">
                      <ul className="mini-lines">{o.items.map((i, n) => <li key={n}><span>{i.productName} ({i.variantLabel}) × {i.quantity}</span><span>{formatVND(i.unitPrice * i.quantity)}</span></li>)}</ul>
                      <p className="small">Địa chỉ: {o.address}<br />Thanh toán: {PAYMENT_LABEL[o.paymentMethod]}{o.email && <><br />Email: {o.email}</>}{o.note && <><br />Ghi chú: {o.note}</>}{o.isGift && <><br />Quà tặng: {o.giftMessage || 'Có (không có lời chúc)'}</>}
                        <br />Tạm tính {formatVND(o.subtotal)}, giảm {formatVND(o.discount)}, vận chuyển {formatVND(o.shippingFee)}</p>
                      {o.nextStatuses.length > 0 ? (
                        <div className="actions"><span className="small">Chuyển sang:</span>
                          {o.nextStatuses.map((s) => <button key={s} className={`btn ${['cancelled', 'returned'].includes(s) ? 'ghost danger' : ''}`} onClick={() => change(o.code, s)}>{STATUS_LABEL[s]}</button>)}
                        </div>
                      ) : <p className="muted small">Đơn đã kết thúc, không thể đổi trạng thái.</p>}
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {data && <Pagination page={page} total={data.total} limit={data.limit} onChange={setPage} />}
      </Async>
    </>
  );
}

const TOPICS = { 'dai-ly': 'Đăng ký đại lý', 'bao-hanh': 'Bảo hành' };

function AdminMessages() {
  const { data, loading, error, reload } = useApi('/contact');
  const read = async (id) => { await api(`/contact/${id}/read`, { method: 'PATCH' }); reload(); };
  return (
    <>
      <h1>Tin nhắn liên hệ</h1>
      <Async loading={loading} error={error} empty={!data?.length} emptyText="Chưa có tin nhắn nào.">
        <ul className="msgs">
          {data?.map((m) => (
            <li key={m.id} className={m.isRead ? 'read' : ''}>
              <p><b>{m.name}</b> {m.topic !== 'lien-he' && <span className="status">{TOPICS[m.topic] || m.topic}</span>} <span className="muted small">{[m.phone, m.email].filter(Boolean).join(' / ')} - {formatDateTime(m.createdAt)}</span></p>
              <p>{m.message}</p>
              {!m.isRead && <button className="link" onClick={() => read(m.id)}>Đánh dấu đã đọc</button>}
            </li>
          ))}
        </ul>
      </Async>
    </>
  );
}

const LINKS = [['', 'Tổng quan'], ['don-hang', 'Đơn hàng'], ['san-pham', 'Sản phẩm'], ['danh-muc', 'Danh mục'], ['ma-giam-gia', 'Mã giảm giá'], ['bai-viet', 'Bài viết'], ['danh-gia', 'Đánh giá'], ['tin-nhan', 'Tin nhắn']];

export default function Admin() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/dang-nhap?next=/quan-tri" replace />;
  if (user.role !== 'admin') return <div className="wrap section center"><h1>Bạn không có quyền truy cập</h1><Link className="btn" to="/">Về trang chủ</Link></div>;
  return (
    <div className="admin">
      <nav className="admin-nav" aria-label="Quản trị">
        <Link to="/" className="brand">Song Nguyên Trầm</Link>
        {LINKS.map(([to, l]) => <NavLink key={to} end={!to} to={`/quan-tri/${to}`}>{l}</NavLink>)}
      </nav>
      <div className="admin-main">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="don-hang" element={<AdminOrders />} />
          <Route path="san-pham" element={<AdminProducts />} />
          <Route path="danh-muc" element={<AdminCategories />} />
          <Route path="ma-giam-gia" element={<AdminCoupons />} />
          <Route path="bai-viet" element={<AdminPosts />} />
          <Route path="danh-gia" element={<AdminReviews />} />
          <Route path="tin-nhan" element={<AdminMessages />} />
        </Routes>
      </div>
    </div>
  );
}
