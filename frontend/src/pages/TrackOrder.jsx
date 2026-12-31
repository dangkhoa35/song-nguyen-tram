import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, qs } from '../api.js';
import { Field } from '../components/ui.jsx';
import { PAYMENT_LABEL, STATUS_LABEL, formatDateTime, formatVND } from '../format.js';

const STEPS = ['pending', 'confirmed', 'packing', 'shipping', 'completed'];

export function OrderView({ order, fresh, bank }) {
  const idx = STEPS.indexOf(order.status);
  return (
    <article className="order">
      {fresh && (
        <div className="notice">
          <h2 className="h3">Đặt hàng thành công</h2>
          <p>Mã đơn của bạn là <b>{order.code}</b>. Hãy lưu lại mã này cùng số điện thoại để tra cứu đơn. Cửa hàng sẽ liên hệ xác nhận sớm.</p>
          {order.paymentMethod === 'bank_transfer' && order.status === 'pending' && (
            <p>{bank ? `Vui lòng chuyển khoản ${formatVND(order.total)} tới ${bank.name} - ${bank.accountNo} (${bank.accountName}), nội dung: ${order.code}.` : `Cửa hàng sẽ gửi thông tin chuyển khoản ${formatVND(order.total)} cho bạn qua số điện thoại đã đặt.`}</p>
          )}
        </div>
      )}
      <div className="row-between">
        <h2 className="h3">Đơn {order.code}</h2>
        <span className={`status s-${order.status}`}>{STATUS_LABEL[order.status]}</span>
      </div>
      <p className="muted small">Đặt lúc {formatDateTime(order.createdAt)}</p>
      {idx >= 0 ? (
        <ol className="steps" aria-label="Tiến trình đơn hàng">
          {STEPS.map((s, i) => <li key={s} className={i <= idx ? 'done' : ''} aria-current={i === idx ? 'step' : undefined}>{STATUS_LABEL[s]}</li>)}
        </ol>
      ) : <p className="muted">Đơn hàng này đã {STATUS_LABEL[order.status].toLowerCase()}.</p>}
      <ul className="mini-lines">
        {order.items.map((i, n) => <li key={n}><span>{i.productName} ({i.variantLabel}) × {i.quantity}</span><span>{formatVND(i.unitPrice * i.quantity)}</span></li>)}
      </ul>
      <dl className="totals">
        <dt>Tạm tính</dt><dd>{formatVND(order.subtotal)}</dd>
        {order.discount > 0 && (<><dt>Giảm giá {order.couponCode && `(${order.couponCode})`}</dt><dd>− {formatVND(order.discount)}</dd></>)}
        <dt>Vận chuyển</dt><dd>{order.shippingFee ? formatVND(order.shippingFee) : 'Miễn phí'}</dd>
        <dt className="strong">Tổng cộng</dt><dd className="strong">{formatVND(order.total)}</dd>
      </dl>
      <p className="small"><b>Người nhận:</b> {order.customerName}, {order.phone}<br /><b>Địa chỉ:</b> {order.address}<br /><b>Thanh toán:</b> {PAYMENT_LABEL[order.paymentMethod]}{order.isGift && <><br /><b>Quà tặng:</b> {order.giftMessage || 'Có'}</>}</p>
    </article>
  );
}

export default function TrackOrder() {
  const [sp, setSp] = useSearchParams();
  const [code, setCode] = useState(sp.get('code') || '');
  const [phone, setPhone] = useState(sp.get('phone') || '');
  const [state, setState] = useState({ order: null, error: null, loading: false });
  const [bank, setBank] = useState(null);

  const lookup = async (c, p) => {
    setState({ order: null, error: null, loading: true });
    try { setState({ order: await api(`/orders/track${qs({ code: c, phone: p })}`), error: null, loading: false }); }
    catch (e) { setState({ order: null, error: e, loading: false }); }
  };
  useEffect(() => {
    if (sp.get('code') && sp.get('phone')) lookup(sp.get('code'), sp.get('phone'));
    api('/config/public').then((c) => setBank(c.bank)).catch(() => {});
  }, []);

  const submit = (e) => { e.preventDefault(); setSp({ code, phone }); lookup(code, phone); };

  return (
    <div className="wrap section narrow-page">
      <h1>Tra cứu đơn hàng</h1>
      <form className="form" onSubmit={submit}>
        <Field label="Mã đơn hàng"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Ví dụ: SNT2610261AB2" required /></Field>
        <Field label="Số điện thoại đặt hàng"><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" required /></Field>
        <button className="btn" type="submit" disabled={state.loading}>{state.loading ? 'Đang tra cứu…' : 'Tra cứu'}</button>
      </form>
      {state.error && <p className="error" role="alert">{state.error.message}</p>}
      {state.order && <OrderView order={state.order} fresh={sp.get('moi') === '1'} bank={bank} />}
      <p className="muted small">Đã có tài khoản? <Link to="/tai-khoan">Xem tất cả đơn hàng của bạn</Link>.</p>
    </div>
  );
}
