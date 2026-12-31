import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { useAuth } from '../state.jsx';
import { Async, Field } from '../components/ui.jsx';
import { OrderView } from './TrackOrder.jsx';

export default function Account() {
  const { user, logout, updateProfile } = useAuth();
  const nav = useNavigate();
  const orders = useApi(user ? '/orders/mine' : null);
  const [f, setF] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [msg, setMsg] = useState(null);
  if (!user) return <Navigate to="/dang-nhap?next=/tai-khoan" replace />;

  const save = async (e) => {
    e.preventDefault();
    try { await updateProfile(f); setMsg({ ok: true, text: 'Đã lưu thông tin.' }); }
    catch (x) { setMsg({ ok: false, text: x.message }); }
  };

  return (
    <div className="wrap section">
      <div className="row-between">
        <h1>Tài khoản</h1>
        <div className="actions">
          {user.role === 'admin' && <Link className="btn ghost" to="/quan-tri">Vào trang quản trị</Link>}
          <button className="btn ghost" onClick={() => { logout(); nav('/'); }}>Đăng xuất</button>
        </div>
      </div>
      <div className="split">
        <form className="form" onSubmit={save}>
          <h2 className="h3">Thông tin cá nhân</h2>
          <p className="muted small">{user.email}</p>
          <Field label="Họ và tên"><input value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} required /></Field>
          <Field label="Số điện thoại"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" /></Field>
          <button className="btn">Lưu thay đổi</button>
          {msg && <p className={msg.ok ? 'ok' : 'error'} role="status">{msg.text}</p>}
        </form>
        <section>
          <h2 className="h3">Đơn hàng của bạn</h2>
          <Async loading={orders.loading} error={orders.error} empty={!orders.data?.length} emptyText="Bạn chưa có đơn hàng nào.">
            {orders.data?.map((o) => <OrderView key={o.id} order={o} />)}
          </Async>
        </section>
      </div>
    </div>
  );
}
