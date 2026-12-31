import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../useApi.js';
import { Async } from '../../components/ui.jsx';
import { PAYMENT_LABEL, STATUS_LABEL, compactVND, formatDateTime, formatVND } from '../../format.js';

const PERIODS = [7, 30, 90];

function Delta({ change, invert = false }) {
  if (change === null) return <span className="delta muted">Chưa có kỳ trước để so sánh</span>;
  if (change === 0) return <span className="delta muted">Không đổi so với kỳ trước</span>;
  const good = invert ? change < 0 : change > 0;
  return <span className={`delta ${good ? 'up' : 'down'}`}>{change > 0 ? '▲' : '▼'} {Math.abs(change)}% so với kỳ trước</span>;
}

function Kpi({ label, value, change, invert, note }) {
  return (
    <div className="kpi">
      <span className="muted small">{label}</span>
      <b>{value}</b>
      {change !== undefined ? <Delta change={change} invert={invert} /> : note && <span className="delta muted">{note}</span>}
    </div>
  );
}

// Biểu đồ cột vẽ bằng SVG (không cần thư viện)
export function BarChart({ data, field, money }) {
  const W = 720, H = 220, L = 46, R = 8, T = 10, B = 26;
  const max = Math.max(1, ...data.map((d) => d[field]));
  const bw = (W - L - R) / Math.max(1, data.length);
  const step = Math.ceil(data.length / 8);
  const fmt = (v) => (money ? compactVND(v) : String(v));
  const dm = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Biểu đồ ${money ? 'doanh số' : 'số đơn'} theo ngày`}>
      {[0, 0.5, 1].map((t) => {
        const y = H - B - (H - T - B) * t;
        return <g key={t}><line x1={L} x2={W - R} y1={y} y2={y} className="grid-line" /><text x={L - 6} y={y + 4} textAnchor="end" className="axis">{fmt(Math.round(max * t))}</text></g>;
      })}
      {data.map((d, i) => {
        const h = ((H - T - B) * d[field]) / max;
        return (
          <g key={d.day}>
            <rect x={L + i * bw + bw * 0.15} y={H - B - h} width={bw * 0.7} height={Math.max(h, d[field] ? 2 : 0)} rx="2" className="bar-rect"><title>{`${dm(d.day)}: ${money ? formatVND(d[field]) : d[field]}`}</title></rect>
            {i % step === 0 && <text x={L + i * bw + bw / 2} y={H - 8} textAnchor="middle" className="axis">{dm(d.day)}</text>}
          </g>
        );
      })}
    </svg>
  );
}

// Thanh ngang so sánh: rows = [{ label, value, text, cls }]
export function HBars({ rows, empty = 'Chưa có dữ liệu trong kỳ này.' }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="muted small">{empty}</p>;
  return (
    <ul className="hbars">
      {rows.map((r) => (
        <li key={r.label}>
          <span className="hb-label">{r.label}</span>
          <span className="hb-track"><i className={r.cls} style={{ width: `${(r.value / max) * 100}%` }} /></span>
          <span className="hb-val">{r.text}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState('sales');
  const { data: d, loading, error, reload } = useApi(`/admin/dashboard?days=${days}`);

  const todo = d ? [
    { n: d.actions.pendingOrders, text: 'đơn chờ xác nhận', sub: d.actions.oldestPending ? `Đơn cũ nhất đã chờ ${Math.max(1, Math.floor((Date.now() - new Date(d.actions.oldestPending)) / 3600000))} giờ` : '', to: '/quan-tri/don-hang?status=pending', urgent: true },
    { n: d.actions.toPack, text: 'đơn đã xác nhận, cần đóng gói', to: '/quan-tri/don-hang?status=confirmed' },
    { n: d.actions.unreadMessages, text: 'tin nhắn chưa đọc', to: '/quan-tri/tin-nhan' },
    { n: d.actions.unrepliedReviews, text: 'đánh giá chưa phản hồi', sub: d.actions.lowUnreplied ? `${d.actions.lowUnreplied} đánh giá từ 3 sao trở xuống` : '', to: '/quan-tri/danh-gia' },
    { n: d.inventory.outCount + d.inventory.lowCount, text: 'quy cách hết hoặc sắp hết hàng', sub: d.inventory.outCount ? `${d.inventory.outCount} đã hết hàng` : '', to: '/quan-tri/san-pham' },
  ].filter((x) => x.n > 0) : [];

  return (
    <>
      <div className="row-between">
        <h1>Dashboard</h1>
        <div className="actions">
          <div className="seg" role="group" aria-label="Khoảng thời gian">
            {PERIODS.map((p) => <button key={p} className={days === p ? 'on' : ''} aria-pressed={days === p} onClick={() => setDays(p)}>{p} ngày</button>)}
          </div>
          <button className="btn ghost" onClick={reload}>Làm mới</button>
        </div>
      </div>
      <Async loading={loading && !d} error={error}>
        {d && (
          <>
            <p className="muted small">{d.days} ngày gần nhất, so với {d.days} ngày liền trước. Cập nhật lúc {formatDateTime(d.generatedAt)}. Doanh số tính các đơn chưa bị hủy hoặc hoàn trả; doanh thu hoàn tất chỉ tính đơn đã giao xong.</p>

            <section aria-labelledby="todo">
              <h2 id="todo" className="h3">Cần xử lý</h2>
              {todo.length ? (
                <ul className="todo">{todo.map((t) => (
                  <li key={t.text} className={t.urgent ? 'urgent' : ''}><Link to={t.to}><b>{t.n}</b> {t.text}</Link>{t.sub && <span className="muted small">{t.sub}</span>}</li>
                ))}</ul>
              ) : <p className="muted">Không có việc cần xử lý gấp.</p>}
              {d.actions.couponAlerts.length > 0 && (
                <p className="small">Mã giảm giá cần chú ý: {d.actions.couponAlerts.map((c) => c.code).join(', ')} (sắp hết hạn hoặc sắp hết lượt dùng). <Link to="/quan-tri/ma-giam-gia">Xem mã giảm giá</Link></p>
              )}
            </section>

            <section aria-labelledby="kpi" className="section-tight">
              <h2 id="kpi" className="h3">Chỉ số chính</h2>
              <div className="kpis">
                <Kpi label="Doanh số" value={formatVND(d.kpi.sales.value)} change={d.kpi.sales.change} />
                <Kpi label="Doanh thu hoàn tất" value={formatVND(d.kpi.completedRevenue.value)} change={d.kpi.completedRevenue.change} />
                <Kpi label="Số đơn hợp lệ" value={d.kpi.orders.value} change={d.kpi.orders.change} />
                <Kpi label="Giá trị đơn trung bình" value={formatVND(d.kpi.aov.value)} change={d.kpi.aov.change} />
                <Kpi label="Đơn hủy hoặc hoàn trả" value={d.kpi.lost.value} change={d.kpi.lost.change} invert note={`Tỷ lệ ${d.kpi.lostRate}% trên tổng đơn`} />
                <Kpi label="Khách mua lần đầu" value={d.kpi.newBuyers.value} change={d.kpi.newBuyers.change} />
                <Kpi label="Khách mua lại" value={`${d.kpi.repeatRate}%`} note={`${d.buyers.repeat} trên ${d.buyers.total} khách đã mua (mọi thời điểm)`} />
                <Kpi label="Tiền giảm giá đã dùng" value={formatVND(d.kpi.discounts)} note="Tổng mã giảm giá trong kỳ" />
              </div>
            </section>

            <section aria-labelledby="trend" className="section-tight card">
              <div className="row-between">
                <h2 id="trend" className="h3">Xu hướng theo ngày</h2>
                <div className="seg" role="group" aria-label="Chỉ số biểu đồ">
                  <button className={metric === 'sales' ? 'on' : ''} aria-pressed={metric === 'sales'} onClick={() => setMetric('sales')}>Doanh số</button>
                  <button className={metric === 'orders' ? 'on' : ''} aria-pressed={metric === 'orders'} onClick={() => setMetric('orders')}>Số đơn</button>
                </div>
              </div>
              <BarChart data={d.series} field={metric} money={metric === 'sales'} />
              <details className="small"><summary>Xem dạng bảng</summary>
                <div className="table-wrap"><table><thead><tr><th>Ngày</th><th>Số đơn</th><th>Doanh số</th></tr></thead>
                  <tbody>{[...d.series].reverse().map((r) => <tr key={r.day}><td>{r.day}</td><td>{r.orders}</td><td>{formatVND(r.sales)}</td></tr>)}</tbody></table></div>
              </details>
            </section>

            <div className="dash-grid section-tight">
              <section className="card" aria-labelledby="st">
                <h2 id="st" className="h3">Đơn theo trạng thái</h2>
                <HBars rows={Object.keys(STATUS_LABEL).map((k) => { const r = d.byStatus.find((x) => x.status === k); return { label: STATUS_LABEL[k], value: r?.count || 0, cls: `s-${k}`, text: r ? `${r.count} đơn, ${compactVND(r.amount)}` : '0' }; }).filter((r) => r.value > 0)} />
              </section>
              <section className="card" aria-labelledby="cat">
                <h2 id="cat" className="h3">Doanh số theo danh mục</h2>
                <HBars rows={d.byCategory.map((c) => ({ label: c.name, value: c.revenue, text: `${compactVND(c.revenue)} (${c.qty} sp)` }))} />
              </section>
              <section className="card" aria-labelledby="pay">
                <h2 id="pay" className="h3">Hình thức thanh toán</h2>
                <HBars rows={d.byPayment.map((p) => ({ label: PAYMENT_LABEL[p.paymentMethod] || p.paymentMethod, value: p.count, text: `${p.count} đơn, ${compactVND(p.amount)}` }))} />
              </section>
              <section className="card" aria-labelledby="tp">
                <h2 id="tp" className="h3">Sản phẩm bán chạy</h2>
                <HBars rows={d.topProducts.map((p) => ({ label: p.productName, value: p.revenue, text: `${compactVND(p.revenue)} (${p.qty} sp)` }))} />
              </section>
            </div>

            <div className="dash-grid section-tight">
              <section className="card" aria-labelledby="tc">
                <h2 id="tc" className="h3">Khách hàng chi tiêu nhiều nhất</h2>
                {d.topCustomers.length ? (
                  <div className="table-wrap"><table><thead><tr><th>Khách hàng</th><th>Đơn</th><th>Tổng chi</th></tr></thead>
                    <tbody>{d.topCustomers.map((c) => <tr key={c.phone}><td>{c.name}<br /><span className="muted small">{c.phone}</span></td><td>{c.orders}</td><td>{formatVND(c.spent)}</td></tr>)}</tbody></table></div>
                ) : <p className="muted small">Chưa có dữ liệu trong kỳ này.</p>}
                <p className="muted small">Tài khoản đã đăng ký: {d.buyers.registeredAccounts}. Khách đặt hàng không cần tài khoản vẫn được tính theo số điện thoại.</p>
              </section>
              <section className="card" aria-labelledby="inv">
                <h2 id="inv" className="h3">Kho hàng</h2>
                <dl className="facts-grid">
                  <dt>Sản phẩm đang bán</dt><dd>{d.inventory.activeProducts}{d.inventory.hiddenProducts > 0 && ` (ẩn ${d.inventory.hiddenProducts})`}</dd>
                  <dt>Tổng số lượng tồn</dt><dd>{d.inventory.units}</dd>
                  <dt>Giá trị tồn kho (theo giá bán)</dt><dd>{formatVND(d.inventory.value)}</dd>
                </dl>
                {d.inventory.items.length ? (
                  <ul className="mini-lines">{d.inventory.items.map((x, i) => <li key={i}><span>{x.productName} ({x.label})</span><span className={x.stock === 0 ? 'error' : ''}>{x.stock === 0 ? 'Hết hàng' : `Còn ${x.stock}`}</span></li>)}</ul>
                ) : <p className="muted small">Không có quy cách nào sắp hết hàng.</p>}
              </section>
              <section className="card" aria-labelledby="cp">
                <h2 id="cp" className="h3">Hiệu quả mã giảm giá</h2>
                <HBars rows={d.coupons.map((c) => ({ label: c.code, value: c.discount, text: `${c.orders} đơn, giảm ${compactVND(c.discount)}` }))} empty="Chưa có đơn nào dùng mã giảm giá trong kỳ này." />
              </section>
            </div>

            <section className="card section-tight" aria-labelledby="ro">
              <div className="row-between"><h2 id="ro" className="h3">Đơn hàng mới nhất</h2><Link to="/quan-tri/don-hang">Xem tất cả</Link></div>
              {d.recentOrders.length ? (
                <div className="table-wrap"><table><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Thanh toán</th><th>Trạng thái</th><th>Thời gian</th></tr></thead>
                  <tbody>{d.recentOrders.map((o) => (
                    <tr key={o.code}><td><b>{o.code}</b></td><td>{o.customerName}</td><td>{formatVND(o.total)}</td><td>{o.paymentMethod === 'cod' ? 'COD' : 'Chuyển khoản'}</td>
                      <td><span className={`status s-${o.status}`}>{STATUS_LABEL[o.status]}</span></td><td>{formatDateTime(o.createdAt)}</td></tr>
                  ))}</tbody></table></div>
              ) : <p className="muted">Chưa có đơn hàng nào.</p>}
            </section>
            <p className="muted small">Lượt truy cập và tỷ lệ chuyển đổi không nằm trong dashboard này. Hãy gắn Google Analytics hoặc công cụ tương tự vào website nếu bạn cần các số liệu đó.</p>
          </>
        )}
      </Async>
    </>
  );
}
