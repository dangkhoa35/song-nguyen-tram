import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth, useCart, useWishlist } from '../state.jsx';
import { useApi } from '../useApi.js';
import { SHOP } from '../shop.js';
import { formatVND } from '../format.js';

export default function Layout() {
  const { user } = useAuth();
  const { count } = useCart();
  const wish = useWishlist();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const cfg = useApi('/config/public').data;
  const cats = useApi('/categories').data;
  const facets = useApi('/products/meta/facets').data;
  const close = () => setOpen(false);

  const search = (e) => {
    e.preventDefault();
    nav(`/san-pham${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
    close();
  };
  const social = [['Facebook', SHOP.facebook], ['Instagram', SHOP.instagram], ['YouTube', SHOP.youtube], ['TikTok', SHOP.tiktok]].filter(([, u]) => u);

  return (
    <>
      <a className="skip" href="#main">Bỏ qua điều hướng</a>
      {cfg && (
        <div className="announce">
          Miễn phí vận chuyển cho đơn từ {formatVND(cfg.freeShipThreshold)}. <Link to="/uu-dai">Xem ưu đãi</Link>
        </div>
      )}
      <header className="site-header">
        <div className="wrap top">
          <Link to="/" className="brand" onClick={close}>{SHOP.name}</Link>
          <form onSubmit={search} role="search" className="search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm trầm, nhang, vòng tay" aria-label="Tìm sản phẩm" />
          </form>
          <div className="tools">
            <a href={`tel:${SHOP.phone}`} className="tool-call">{SHOP.phoneDisplay}</a>
            <NavLink to="/yeu-thich">Yêu thích{wish.count > 0 && <b className="badge">{wish.count}</b>}</NavLink>
            <NavLink to={user ? '/tai-khoan' : '/dang-nhap'}>{user ? user.fullName.split(' ').slice(-1)[0] : 'Đăng nhập'}</NavLink>
            {user?.role === 'admin' && <NavLink to="/quan-tri">Quản trị</NavLink>}
            <NavLink to="/gio-hang">Giỏ hàng{count > 0 && <b className="badge">{count}</b>}</NavLink>
          </div>
          <button className="menu-btn btn ghost" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
        </div>
        <nav className={`nav-main ${open ? 'open' : ''}`} aria-label="Điều hướng chính">
          <div className="wrap navrow">
            <div className="dd">
              <NavLink to="/san-pham" onClick={close}>Sản phẩm</NavLink>
              <div className="dd-menu">
                {cats?.map((c) => <Link key={c.id} to={`/san-pham?category=${c.slug}`} onClick={close}>{c.name}</Link>)}
                <Link to="/san-pham" onClick={close}>Tất cả sản phẩm</Link>
              </div>
            </div>
            {facets?.collections.length > 0 && (
              <div className="dd">
                <button type="button" className="dd-btn">Bộ sưu tập</button>
                <div className="dd-menu">
                  {facets.collections.map((c) => <Link key={c.name} to={`/san-pham?collection=${encodeURIComponent(c.name)}`} onClick={close}>{c.name}</Link>)}
                </div>
              </div>
            )}
            <NavLink to="/uu-dai" onClick={close}>Ưu đãi</NavLink>
            <NavLink to="/kien-thuc" onClick={close}>Kiến thức</NavLink>
            <NavLink to="/ve-chung-toi" onClick={close}>Về chúng tôi</NavLink>
            <NavLink to="/lien-he" onClick={close}>Liên hệ</NavLink>
          </div>
        </nav>
      </header>
      <main id="main"><Outlet /></main>

      <div className="float-contact">
        <a href={`tel:${SHOP.phone}`} aria-label={`Gọi cửa hàng ${SHOP.phoneDisplay}`}>Gọi</a>
        <a href={SHOP.zalo} target="_blank" rel="noreferrer" aria-label="Nhắn tin qua Zalo">Zalo</a>
      </div>

      <footer className="site-footer">
        <div className="wrap foot">
          <div>
            <p className="brand">{SHOP.name}</p>
            <p>{SHOP.address}</p>
            <p>Điện thoại: <a href={`tel:${SHOP.phone}`}>{SHOP.phoneDisplay}</a></p>
            <p>Email: <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a></p>
            {SHOP.hours && <p>Giờ mở cửa: {SHOP.hours}</p>}
            {SHOP.businessLicense && <p className="small">{SHOP.businessLicense}</p>}
            {social.length > 0 && <p className="social">{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>)}</p>}
          </div>
          <div>
            <p><b>Chính sách</b></p>
            <p><Link to="/chinh-sach/doi-tra">Đổi trả</Link></p>
            <p><Link to="/chinh-sach/bao-hanh">Bảo hành và chăm sóc</Link></p>
            <p><Link to="/chinh-sach/van-chuyen">Vận chuyển</Link></p>
            <p><Link to="/chinh-sach/bao-mat">Bảo mật thông tin</Link></p>
            <p><Link to="/chinh-sach/dieu-khoan">Điều khoản sử dụng</Link></p>
          </div>
          <div>
            <p><b>Hướng dẫn</b></p>
            <p><Link to="/huong-dan/thanh-toan">Hướng dẫn thanh toán</Link></p>
            <p><Link to="/huong-dan/do-size">Hướng dẫn đo size</Link></p>
            <p><Link to="/huong-dan/bao-quan">Hướng dẫn bảo quản</Link></p>
            <p><Link to="/huong-dan/faq">Câu hỏi thường gặp</Link></p>
            <p><Link to="/tra-cuu-don-hang">Tra cứu đơn hàng</Link></p>
          </div>
          <div>
            <p><b>Cửa hàng</b></p>
            <p><Link to="/san-pham">Tất cả sản phẩm</Link></p>
            <p><Link to="/uu-dai">Ưu đãi</Link></p>
            <p><Link to="/kien-thuc">Kiến thức về trầm</Link></p>
            <p><Link to="/dai-ly">Đăng ký đại lý</Link></p>
            <p><Link to="/lien-he">Liên hệ</Link></p>
          </div>
        </div>
        <p className="copy">© {new Date().getFullYear()} {SHOP.name}</p>
      </footer>
    </>
  );
}
