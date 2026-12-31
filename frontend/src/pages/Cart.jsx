import { Link } from 'react-router-dom';
import { useCart } from '../state.jsx';
import { Thumb } from '../components/ui.jsx';
import { formatVND } from '../format.js';

export default function Cart() {
  const { items, setQty, remove, subtotal } = useCart();
  if (!items.length) {
    return (
      <div className="wrap section center">
        <h1>Giỏ hàng đang trống</h1>
        <p className="muted">Hãy chọn vài sản phẩm bạn thích.</p>
        <Link className="btn" to="/san-pham">Xem sản phẩm</Link>
      </div>
    );
  }
  return (
    <div className="wrap section">
      <h1>Giỏ hàng</h1>
      <div className="split cart">
        <ul className="lines">
          {items.map((it) => (
            <li key={it.variantId}>
              <Thumb src={it.imageUrl} name={it.name} className="mini" />
              <div className="grow">
                <Link to={`/san-pham/${it.slug}`}><b>{it.name}</b></Link>
                <p className="muted small">{it.label}</p>
                <p className="price">{formatVND(it.price)}</p>
              </div>
              <div className="qty" role="group" aria-label={`Số lượng ${it.name}`}>
                <button onClick={() => setQty(it.variantId, it.qty - 1)} aria-label="Giảm">−</button>
                <output>{it.qty}</output>
                <button onClick={() => setQty(it.variantId, it.qty + 1)} aria-label="Tăng">+</button>
              </div>
              <p className="line-total">{formatVND(it.price * it.qty)}</p>
              <button className="link danger" onClick={() => remove(it.variantId)}>Xóa</button>
            </li>
          ))}
        </ul>
        <aside className="summary">
          <h2 className="h3">Tạm tính</h2>
          <p className="price big-price">{formatVND(subtotal)}</p>
          <p className="muted small">Phí vận chuyển và mã giảm giá được tính ở bước thanh toán.</p>
          <Link className="btn block" to="/thanh-toan">Tiến hành thanh toán</Link>
          <Link className="btn ghost block" to="/san-pham">Tiếp tục mua sắm</Link>
        </aside>
      </div>
    </div>
  );
}
