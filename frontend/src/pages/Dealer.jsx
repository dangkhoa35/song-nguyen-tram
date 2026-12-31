import { useState } from 'react';
import { api } from '../api.js';
import { useSeo } from '../useSeo.js';
import { Field, fieldErrors } from '../components/ui.jsx';

export default function Dealer() {
  const [f, setF] = useState({ name: '', phone: '', email: '', area: '', note: '' });
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(false);
  useSeo({ title: 'Đăng ký đại lý', description: 'Đăng ký trở thành đại lý phân phối sản phẩm của Song Nguyên Trầm.' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr(null);
    const message = `Khu vực dự kiến kinh doanh: ${f.area || 'chưa nêu'}.\n${f.note || 'Không có ghi chú thêm.'}`;
    try { await api('/contact', { method: 'POST', body: { name: f.name, phone: f.phone, email: f.email, message, topic: 'dai-ly' } }); setSent(true); }
    catch (x) { setErr(x); }
  };
  const fe = fieldErrors(err);
  return (
    <div className="wrap section narrow-page">
      <h1>Đăng ký đại lý</h1>
      <p className="muted">Bạn muốn phân phối sản phẩm của Song Nguyên Trầm? Để lại thông tin, cửa hàng sẽ liên hệ trao đổi về chính sách hợp tác.</p>
      {sent ? <p className="notice" role="status">Cảm ơn bạn, cửa hàng đã nhận được đăng ký và sẽ liên hệ sớm.</p> : (
        <form className="form" onSubmit={submit} noValidate>
          <Field label="Họ tên hoặc tên đơn vị" error={fe.name}><input value={f.name} onChange={set('name')} required /></Field>
          <div className="two">
            <Field label="Số điện thoại" error={fe.phone}><input value={f.phone} onChange={set('phone')} inputMode="tel" required /></Field>
            <Field label="Email" error={fe.email}><input type="email" value={f.email} onChange={set('email')} /></Field>
          </div>
          <Field label="Khu vực dự kiến kinh doanh"><input value={f.area} onChange={set('area')} /></Field>
          <Field label="Giới thiệu thêm (kinh nghiệm, kênh bán hàng...)" error={fe.message}><textarea rows="4" value={f.note} onChange={set('note')} /></Field>
          {err && !err.details?.length && <p className="error" role="alert">{err.message}</p>}
          <button className="btn">Gửi đăng ký</button>
        </form>
      )}
    </div>
  );
}
