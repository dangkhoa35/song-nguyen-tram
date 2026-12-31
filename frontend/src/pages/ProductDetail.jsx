import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { api } from '../api.js';
import { useAuth, useCart, useWishlist } from '../state.jsx';
import { useSeo } from '../useSeo.js';
import { Async, Field, Stars, Thumb } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { SHOP, HIGHLIGHTS } from '../shop.js';
import { compactNumber, discountPercent, formatDate, formatVND, isNew } from '../format.js';

const youtube = (url) => {
  const m = /(?:youtu\.be\/|v=|embed\/)([\w-]{11})/.exec(url || '');
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
};

function Reviews({ product, onChange }) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(`/products/${product.id}/reviews`);
  const [star, setStar] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState(null);
  const { avg, count, dist } = product.rating;
  const list = (data || []).filter((r) => !star || r.rating === star);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api(`/products/${product.id}/reviews`, { method: 'POST', body: { rating, comment } });
      setComment('');
      setMsg({ ok: true, text: 'Cảm ơn bạn đã đánh giá.' });
      reload();
      onChange();
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  return (
    <section className="section" aria-labelledby="rv">
      <h2 id="rv">Đánh giá</h2>
      {count > 0 && (
        <div className="rating-box">
          <div className="rating-big"><b>{avg}</b><Stars value={avg} /><span className="muted small">{count} đánh giá</span></div>
          <ul className="hist" aria-label="Phân bố đánh giá">
            {[5, 4, 3, 2, 1].map((n) => (
              <li key={n}>
                <button type="button" className={star === n ? 'on' : ''} aria-pressed={star === n} onClick={() => setStar(star === n ? 0 : n)}>
                  <span>{n} sao</span>
                  <span className="bar"><i style={{ width: `${(dist[n] / count) * 100}%` }} /></span>
                  <span>{dist[n]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Async loading={loading} error={error} empty={!list.length} emptyText={star ? 'Chưa có đánh giá nào ở mức sao này.' : 'Chưa có đánh giá nào.'}>
        <ul className="reviews">
          {list.map((r) => (
            <li key={r.id}>
              <Stars value={r.rating} /> <b>{r.fullName}</b>{' '}
              {r.isVerified && <span className="verified">Đã mua tại {SHOP.name}</span>}{' '}
              <span className="muted small">{formatDate(r.createdAt)}</span>
              {r.comment && <p>{r.comment}</p>}
              {r.adminReply && <div className="reply"><b>Phản hồi từ {SHOP.name}</b><p>{r.adminReply}</p></div>}
            </li>
          ))}
        </ul>
      </Async>
      {user ? (
        <form onSubmit={submit} className="form narrow">
          <Field label="Số sao"><select value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} sao</option>)}</select></Field>
          <Field label="Nhận xét"><textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} /></Field>
          <button className="btn" type="submit">Gửi đánh giá</button>
          {msg && <p className={msg.ok ? 'ok' : 'error'} role="status">{msg.text}</p>}
        </form>
      ) : <p><Link to="/dang-nhap">Đăng nhập</Link> để viết đánh giá.</p>}
    </section>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { add } = useCart();
  const wish = useWishlist();
  const { data: p, loading, error, reload } = useApi(`/products/${slug}`);
  const related = useApi(p?.categorySlug ? `/products?category=${p.categorySlug}&limit=5` : null);
  const [vid, setVid] = useState(null);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [tab, setTab] = useState('desc');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!p) return;
    setVid(null);
    setImg(0); setQty(1); setTab('desc');
  }, [p]);

  // Mặc định chọn quy cách còn hàng đầu tiên; không cần chờ effect nên giá hiện ngay ở lần vẽ đầu
  const variant = p ? (p.variants.find((v) => v.id === vid) || p.variants.find((v) => v.stock > 0) || p.variants[0]) : undefined;
  const gallery = p ? [p.imageUrl, ...(p.images || [])].filter(Boolean) : [];
  const inStock = variant && variant.stock > 0;
  const off = variant ? discountPercent(variant.price, variant.comparePrice) : 0;
  const needsSize = p && (p.categorySlug === 'vong-chuoi-hat' || p.variants.some((v) => /cổ tay|size/i.test(v.label)));

  const jsonLd = useMemo(() => (p ? {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.summary || undefined,
    image: gallery.length ? gallery : undefined, sku: p.variants[0]?.sku || undefined,
    brand: { '@type': 'Brand', name: SHOP.name },
    offers: { '@type': 'Offer', priceCurrency: 'VND', price: Math.min(...p.variants.map((v) => v.price)),
      availability: p.variants.some((v) => v.stock > 0) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: window.location.href },
    ...(p.rating.count > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating.avg, reviewCount: p.rating.count } } : {}),
  } : undefined), [p]);
  useSeo({ title: p?.name, description: p?.summary || undefined, image: gallery[0], jsonLd });

  const addToCart = () => {
    add({ variantId: variant.id, productId: p.id, slug: p.slug, name: p.name, label: variant.label, price: variant.price, imageUrl: p.imageUrl, stock: variant.stock }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const info = p ? [
    ...(p.attributes || []).map((a) => [a.label, a.value]),
    ...(p.origin && !(p.attributes || []).some((a) => /xuất xứ|nguồn gốc/i.test(a.label)) ? [['Xuất xứ', p.origin]] : []),
    ...(p.collection ? [['Bộ sưu tập', p.collection]] : []),
    ...(p.categoryName ? [['Danh mục', p.categoryName]] : []),
    ...(variant?.sku ? [['Mã sản phẩm', variant.sku]] : []),
  ] : [];
  const tabs = p ? [['desc', 'Mô tả'], ['info', 'Thông tin sản phẩm'],
    ...(p.certificateUrl ? [['cert', 'Chứng nhận']] : []), ...(p.videoUrl ? [['video', 'Video']] : [])] : [];
  const embed = p?.videoUrl && youtube(p.videoUrl);

  return (
    <div className="wrap section">
      <Async loading={loading} error={error}>
        {p && (
          <>
            <p className="crumbs muted small"><Link to="/">Trang chủ</Link> / <Link to="/san-pham">Sản phẩm</Link> / {p.name}</p>
            <div className="detail">
              <div>
                <Thumb src={gallery[img]} name={p.name} className="big" />
                {gallery.length > 1 && (
                  <div className="thumbs">
                    {gallery.map((g, i) => <button key={g} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`Xem ảnh ${i + 1}`}><img src={g} alt="" /></button>)}
                  </div>
                )}
              </div>
              <div>
                <div className="row-between">
                  {p.categoryName ? <Link className="muted small" to={`/san-pham?category=${p.categorySlug}`}>{p.categoryName}</Link> : <span />}
                  <button type="button" className={`heart inline-heart ${wish.has(p.id) ? 'on' : ''}`} aria-pressed={wish.has(p.id)} onClick={() => wish.toggle(p.id)}>
                    {wish.has(p.id) ? '♥ Đã thích' : '♡ Yêu thích'}
                  </button>
                </div>
                <h1>{p.name}</h1>
                <p className="meta-row">
                  {isNew(p.createdAt) && <span className="badge-tag">Mới</span>}
                  {p.soldCount >= 10 && <span className="badge-tag">Bán chạy</span>}
                  {p.rating.count > 0 && <Stars value={p.rating.avg} count={p.rating.count} />}
                  {p.soldCount > 0 && <span className="muted small">Đã bán {compactNumber(p.soldCount)}</span>}
                  <span className={`small ${p.variants.some((v) => v.stock > 0) ? 'ok' : 'error'}`}>{p.variants.some((v) => v.stock > 0) ? 'Còn hàng' : 'Hết hàng'}</span>
                </p>
                <p className="price big-price">
                  {variant ? formatVND(variant.price) : ''}
                  {off > 0 && <><s className="was">{formatVND(variant.comparePrice)}</s><span className="badge-tag sale">-{off}%</span></>}
                </p>
                {p.summary && <p className="lead sm">{p.summary}</p>}

                <fieldset className="variants">
                  <legend>Quy cách {needsSize && <Link className="small" to="/huong-dan/do-size" target="_blank">Hướng dẫn đo size</Link>}</legend>
                  {p.variants.map((v) => (
                    <label key={v.id} className={`chip ${variant?.id === v.id ? 'on' : ''} ${v.stock <= 0 ? 'off' : ''}`}>
                      <input type="radio" name="variant" checked={variant?.id === v.id} onChange={() => { setVid(v.id); setQty(1); }} />
                      {v.label}
                    </label>
                  ))}
                </fieldset>

                <div className="buy">
                  <div className="qty" role="group" aria-label="Số lượng">
                    <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Giảm">−</button>
                    <output>{qty}</output>
                    <button type="button" onClick={() => setQty(Math.min(variant?.stock || 1, qty + 1))} aria-label="Tăng">+</button>
                  </div>
                  <button className="btn" disabled={!inStock} onClick={addToCart}>{inStock ? 'Thêm vào giỏ' : 'Hết hàng'}</button>
                  <button className="btn ghost" disabled={!inStock} onClick={() => { addToCart(); nav('/gio-hang'); }}>Mua ngay</button>
                </div>
                {added && <p className="ok" role="status">Đã thêm vào giỏ hàng. <Link to="/gio-hang">Xem giỏ hàng</Link></p>}
                {inStock && variant.stock <= 5 && <p className="muted small">Chỉ còn {variant.stock} sản phẩm.</p>}
                <p className="small muted">Mua làm quà tặng? Chọn "Đây là quà tặng" ở bước thanh toán để kèm lời chúc.</p>
                <p className="contact-row">Cần tư vấn? <a href={`tel:${SHOP.phone}`}>Gọi {SHOP.phoneDisplay}</a> hoặc <a href={SHOP.zalo} target="_blank" rel="noreferrer">nhắn Zalo</a></p>

                <ul className="highlights">{HIGHLIGHTS.map((h) => <li key={h.title}><b>{h.title}</b><span>{h.text}</span></li>)}</ul>
              </div>
            </div>

            <section className="section">
              <div className="tabs" role="tablist">
                {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
                <Link to="/chinh-sach/bao-hanh" className="tab-link">Bảo hành và chăm sóc</Link>
              </div>
              <div className="tab-panel prose" role="tabpanel">
                {tab === 'desc' && (p.description ? p.description.split(/\n{2,}/).map((t, i) => <p key={i}>{t}</p>) : <p className="muted">Chưa có mô tả chi tiết.</p>)}
                {tab === 'info' && (info.length ? <table className="info-table"><tbody>{info.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table> : <p className="muted">Chưa có thông tin.</p>)}
                {tab === 'cert' && <img className="cert" src={p.certificateUrl} alt={`Chứng nhận của ${p.name}`} loading="lazy" />}
                {tab === 'video' && (embed ? <div className="video"><iframe src={embed} title={`Video ${p.name}`} allowFullScreen loading="lazy" /></div> : <p><a href={p.videoUrl} target="_blank" rel="noreferrer">Xem video sản phẩm</a></p>)}
              </div>
            </section>

            <Reviews product={p} onChange={reload} />

            {related.data?.items.filter((x) => x.id !== p.id).length > 0 && (
              <section className="section">
                <h2>Có thể bạn thích</h2>
                <div className="grid">{related.data.items.filter((x) => x.id !== p.id).slice(0, 4).map((x) => <ProductCard key={x.id} p={x} />)}</div>
              </section>
            )}
          </>
        )}
      </Async>
    </div>
  );
}
