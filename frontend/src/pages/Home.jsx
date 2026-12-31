import { Link } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { Async, Thumb } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { SHOP } from '../shop.js';
import { useSeo } from '../useSeo.js';
import { formatVND } from '../format.js';

function Smoke() {
  return (
    <svg className="smoke" viewBox="0 0 220 420" role="img" aria-label="Làn khói trầm bay lên từ một nén nhang">
      <path className="wisp w1" d="M110 250 C70 210 150 180 110 140 C70 100 140 70 110 20" />
      <path className="wisp w2" d="M110 250 C150 215 80 185 115 150 C150 115 90 80 120 40" />
      <path className="wisp w3" d="M110 250 C95 225 130 205 105 180" />
      <line x1="110" y1="256" x2="110" y2="400" className="stick" />
      <circle cx="110" cy="253" r="5" className="ember" />
    </svg>
  );
}

export default function Home() {
  useSeo({ description: 'Song Nguyên Trầm - trầm hương, nhang trầm, vòng tay, lư xông tại Nha Trang. Giao hàng toàn quốc.' });
  const featured = useApi('/products?limit=4&featured=1');
  const best = useApi('/products?limit=4&sort=bestseller');
  const fresh = useApi('/products?limit=4');
  const offers = useApi('/coupons/public');
  const cats = useApi('/categories');
  const posts = useApi('/posts');

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>Một nén trầm, một khoảng lặng giữa ngày dài</h1>
            <p className="lead">Trầm hương, nhang trầm, vòng tay và lư xông từ cửa hàng tại Nha Trang. Giao hàng toàn quốc.</p>
            <div className="actions">
              <Link className="btn" to="/san-pham">Xem sản phẩm</Link>
              <Link className="btn ghost" to="/kien-thuc">Cách dùng trầm</Link>
            </div>
          </div>
          <Smoke />
        </div>
      </section>

      <section className="band">
        <ul className="wrap trust">
          <li><b>Mô tả rõ nguồn gốc</b><span>Mỗi sản phẩm ghi xuất xứ và quy cách.</span></li>
          <li><b>Đổi trả khi lỗi</b><span>Xem chi tiết ở trang chính sách đổi trả.</span></li>
          <li><b>Giao toàn quốc</b><span>Đóng gói kín, tránh lẫn mùi.</span></li>
          <li><b>Tư vấn trực tiếp</b><span>Gọi {SHOP.phoneDisplay} để được hỗ trợ.</span></li>
        </ul>
      </section>

      <section className="wrap section">
        <h2>Danh mục</h2>
        <Async loading={cats.loading} error={cats.error} empty={!cats.data?.length}>
          <div className="cat-grid">
            {cats.data?.map((c) => (
              <Link key={c.id} to={`/san-pham?category=${c.slug}`} className="cat">
                <h3>{c.name}</h3>
                <p className="muted small">{c.productCount} sản phẩm</p>
              </Link>
            ))}
          </div>
        </Async>
      </section>

      {offers.data?.length > 0 && (
        <section className="band promo">
          <div className="wrap promo-row">
            <p><b>Ưu đãi:</b> {offers.data[0].description || (offers.data[0].discountType === 'percent' ? `Giảm ${offers.data[0].discountValue}%` : `Giảm ${formatVND(offers.data[0].discountValue)}`)}. Nhập mã <b className="code">{offers.data[0].code}</b> khi thanh toán.</p>
            <Link className="btn ghost" to="/uu-dai">Xem tất cả ưu đãi</Link>
          </div>
        </section>
      )}

      {[['Sản phẩm nổi bật', featured.data?.items, '/san-pham?featured=1'], ['Bán chạy', best.data?.items?.filter((p) => p.soldCount > 0), '/san-pham?sort=bestseller'], ['Mới về', fresh.data?.items, '/san-pham']].map(([title, items, to]) => (
        items?.length > 0 && (
          <section className="wrap section" key={title}>
            <div className="row-between"><h2>{title}</h2><Link to={to}>Xem tất cả</Link></div>
            <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </section>
        )
      ))}
      {featured.loading && fresh.loading && <p className="state" role="status">Đang tải…</p>}
      {(featured.error || fresh.error) && <p className="state error" role="alert">{(featured.error || fresh.error).message}</p>}

      <section className="band alt">
        <div className="wrap story">
          <Thumb name="Song Nguyên Trầm" className="story-img" />
          <div>
            <h2>Về Song Nguyên Trầm</h2>
            <p>Cửa hàng đặt tại {SHOP.address}. Chúng tôi chọn từng sản phẩm, mô tả thật về xuất xứ và quy cách, để bạn biết mình đang mua gì trước khi đặt hàng.</p>
            <p>Cần tư vấn chọn trầm cho thờ cúng, xông phòng hay làm quà? Hãy gọi hoặc nhắn cho cửa hàng.</p>
            <Link className="btn" to="/lien-he">Liên hệ cửa hàng</Link>
          </div>
        </div>
      </section>

      {posts.data?.length > 0 && (
        <section className="wrap section">
          <div className="row-between"><h2>Kiến thức về trầm</h2><Link to="/kien-thuc">Xem tất cả</Link></div>
          <div className="grid three">
            {posts.data.slice(0, 3).map((p) => (
              <Link key={p.id} to={`/kien-thuc/${p.slug}`} className="pcard">
                <Thumb src={p.coverUrl} name={p.title} />
                <div className="pcard-body"><h3>{p.title}</h3><p className="muted small">{p.excerpt}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
