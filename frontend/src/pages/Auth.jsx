import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../state.jsx';
import { Field, fieldErrors } from '../components/ui.jsx';

function useAfterAuth() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const next = sp.get('next');
  return (u) => nav(next && next.startsWith('/') ? next : u.role === 'admin' ? '/quan-tri' : '/tai-khoan');
}

export function Login() {
  const { login } = useAuth();
  const done = useAfterAuth();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { done(await login(f.email, f.password)); } catch (x) { setErr(x); setBusy(false); }
  };
  return (
    <div className="wrap section narrow-page">
      <h1>Đăng nhập</h1>
      <form className="form" onSubmit={submit}>
        <Field label="Email"><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" required /></Field>
        <Field label="Mật khẩu"><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required /></Field>
        {err && <p className="error" role="alert">{err.message}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
      </form>
      <p>Chưa có tài khoản? <Link to="/dang-ky">Đăng ký</Link></p>
    </div>
  );
}

export function Register() {
  const { register } = useAuth();
  const done = useAfterAuth();
  const [f, setF] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { done(await register({ ...f, phone: f.phone || undefined })); } catch (x) { setErr(x); setBusy(false); }
  };
  const fe = fieldErrors(err);
  return (
    <div className="wrap section narrow-page">
      <h1>Đăng ký tài khoản</h1>
      <form className="form" onSubmit={submit}>
        <Field label="Họ và tên" error={fe.fullName}><input value={f.fullName} onChange={set('fullName')} autoComplete="name" required /></Field>
        <Field label="Email" error={fe.email}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></Field>
        <Field label="Số điện thoại (không bắt buộc)" error={fe.phone}><input value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" /></Field>
        <Field label="Mật khẩu" hint="Ít nhất 8 ký tự" error={fe.password}><input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" required minLength={8} /></Field>
        {err && !err.details?.length && <p className="error" role="alert">{err.message}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}</button>
      </form>
      <p>Đã có tài khoản? <Link to="/dang-nhap">Đăng nhập</Link></p>
    </div>
  );
}
