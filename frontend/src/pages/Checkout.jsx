import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../useApi.js';
import { useAuth, useCart } from '../state.jsx';
import { Field, fieldErrors } from '../components/ui.jsx';
import { formatVND } from '../format.js';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const cfg = useApi('/config/public').data;
  const [f, setF] = useState({ customerName: '', phone: '', email: '', address: '', note: '', paymentMethod: 'cod', isGift: false, giftMessage: '' });
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (user) setF((cur) => ({ ...cur, customerName: cur.customerName || user.fullName, phone: cur.phone || user.phone || '', email: cur.email || user.email }));
  }, [user]);
  useEffect(() => { setCoupon(null); setCouponMsg(null); }, [subtotal]);

  if (!items.length) {
    return <div className="wrap section center"><h1>Giỏ hàng đang trống</h1><Link className="btn" to="/san-pham">Xem sản phẩm</Link></div>;
  }

  const discount = coupon?.discount || 0;
  const after = subtotal - discount;
  const shipping = cfg ? (after >= cfg.freeShipThreshold ? 0 : cfg.shippingFee) : 0;
  const total = after + shipping;

  const applyCoupon = async () => {
    setCouponMsg(null);
    try {
      const r = await api('/coupons/validate', { method: 'POST', body: { code, subtotal } });
      setCoupon(r);
      setCouponMsg({ ok: true, text: `Đã áp dụng mã ${r.code}.` });
    } catch (e) { setCoupon(null); setCouponMsg({ ok: false, text: e.message }); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: { ...f, couponCode: coupon?.code || '', items: items.map((i) => ({ variantId: i.variantId, quantity: i.qty })) },
      });
      clear();
      nav(`/tra-cuu-don-hang?code=${order.code}&phone=${order.phone}&moi=1`);
    } catch (e2) { setErr(e2); setBusy(false); }
  };
  const fe = fieldErrors(err);

  return (
    <div className="wrap section">
      <h1>Thanh toán</h1>
      <form className="split checkout" onSubmit={submit} noValidate>
        <div className="form">
          <h2 className="h3">Thông tin nhận hàng</h2>
          {!user && <p className="muted small">Bạn có thể đặt hàng không cần tài khoản. <Link to="/dang-nhap?next=/thanh-toan">Đăng nhập</Link> để lưu lịch sử đơn.</p>}
          <Field label="Họ và tên" error={fe.customerName}><input value={f.customerName} onChange={set('customerName')} autoComplete="name" required /></Field>
          <div className="two">
            <Field label="Số điện thoại" error={fe.phone}><input value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" required /></Field>
            <Field label="Email (không bắt buộc)" error={fe.email}><input value={f.email} onChange={set('email')} type="email" autoComplete="email" /></Field>
          </div>
          <Field label="Địa chỉ nhận hàng" error={fe.address} hint="Số nhà, đường, phường/xã, tỉnh/thành"><input value={f.address} onChange={set('address')} autoComplete="street-address" required /></Field>
          <Field label="Ghi chú"><textarea rows="2" value={f.note} onChange={set('note')} maxLength={500} /></Field>
          <label className="check"><input type="checkbox" checked={f.isGift} onChange={(e) => setF({ ...f, isGift: e.target.checked })} /> Đây là quà tặng</label>
          {f.isGift && <Field label="Lời chúc kèm theo" hint="Cửa hàng sẽ in và gửi kèm trong hộp quà"><textarea rows="2" value={f.giftMessage} onChange={set('giftMessage')} maxLength={300} /></Field>}

          <fieldset className="pay">
            <legend>Phương thức thanh toán</legend>
            <label><input type="radio" name="pm" checked={f.paymentMethod === 'cod'} onChange={() => setF({ ...f, paymentMethod: 'cod' })} /> Thanh toán khi nhận hàng (COD)</label>
            <label><input type="radio" name="pm" checked={f.paymentMethod === 'bank_transfer'} onChange={() => setF({ ...f, paymentMethod: 'bank_transfer' })} /> Chuyển khoản ngân hàng</label>
            {f.paymentMethod === 'bank_transfer' && (
              <p className="muted small">{cfg?.bank
                ? `Sau khi đặt hàng, chuyển khoản tới ${cfg.bank.name} - ${cfg.bank.accountNo} (${cfg.bank.accountName}) với nội dung là mã đơn hàng.`
                : 'Cửa hàng sẽ liên hệ gửi thông tin chuyển khoản sau khi bạn đặt hàng.'}</p>
            )}
          </fieldset>
        </div>

        <aside className="summary">
          <h2 className="h3">Đơn hàng</h2>
          <ul className="mini-lines">
            {items.map((i) => <li key={i.variantId}><span>{i.name} ({i.label}) × {i.qty}</span><span>{formatVND(i.price * i.qty)}</span></li>)}
          </ul>
          <div className="coupon">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Mã giảm giá" aria-label="Mã giảm giá" />
            <button type="button" className="btn ghost" onClick={applyCoupon} disabled={!code.trim()}>Áp dụng</button>
          </div>
          {couponMsg && <p className={couponMsg.ok ? 'ok small' : 'error small'} role="status">{couponMsg.text}</p>}
          <dl className="totals">
            <dt>Tạm tính</dt><dd>{formatVND(subtotal)}</dd>
            {discount > 0 && (<><dt>Giảm giá</dt><dd>− {formatVND(discount)}</dd></>)}
            <dt>Vận chuyển</dt><dd>{shipping ? formatVND(shipping) : 'Miễn phí'}</dd>
            <dt className="strong">Tổng cộng</dt><dd className="strong">{formatVND(total)}</dd>
          </dl>
          {err && !err.details?.length && <p className="error" role="alert">{err.message}</p>}
          {err?.details?.length > 0 && <p className="error" role="alert">Vui lòng kiểm tra lại các trường được đánh dấu.</p>}
          <button className="btn block" type="submit" disabled={busy}>{busy ? 'Đang đặt hàng…' : 'Đặt hàng'}</button>
        </aside>
      </form>
    </div>
  );
}
