import { useState } from 'react';
import { api } from '../api.js';
import { SHOP } from '../shop.js';
import { Field, fieldErrors } from '../components/ui.jsx';

export default function Contact() {
  const [f, setF] = useState({ name: '', phone: '', email: '', message: '' });
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    try { await api('/contact', { method: 'POST', body: f }); setSent(true); setF({ name: '', phone: '', email: '', message: '' }); }
    catch (x) { setErr(x); }
  };
  const fe = fieldErrors(err);
  return (
    <div className="wrap section split">
      <div>
        <h1>Liên hệ</h1>
        <address className="contact-info">
          <p><b>{SHOP.name}</b></p>
          <p>{SHOP.address}</p>
          <p>Điện thoại: <a href={`tel:${SHOP.phone}`}>{SHOP.phoneDisplay}</a></p>
          <p>Email: <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a></p>
        </address>
        <p className="muted">Bạn có thể gọi trực tiếp hoặc để lại tin nhắn, cửa hàng sẽ phản hồi sớm nhất có thể.</p>
        <a className="btn ghost" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP.address)}`}>Xem trên bản đồ</a>
      </div>
      <form className="form" onSubmit={submit} noValidate>
        <h2 className="h3">Gửi tin nhắn</h2>
        {sent && <p className="ok" role="status">Cảm ơn bạn, cửa hàng đã nhận được tin nhắn.</p>}
        <Field label="Họ và tên" error={fe.name}><input value={f.name} onChange={set('name')} required /></Field>
        <div className="two">
          <Field label="Số điện thoại" error={fe.phone}><input value={f.phone} onChange={set('phone')} inputMode="tel" /></Field>
          <Field label="Email" error={fe.email}><input type="email" value={f.email} onChange={set('email')} /></Field>
        </div>
        <Field label="Nội dung" error={fe.message}><textarea rows="5" value={f.message} onChange={set('message')} required /></Field>
        {err && !err.details?.length && <p className="error" role="alert">{err.message}</p>}
        <button className="btn">Gửi tin nhắn</button>
      </form>
    </div>
  );
}
