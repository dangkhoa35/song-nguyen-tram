import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import TrackOrder from './pages/TrackOrder.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Account from './pages/Account.jsx';
import { Posts, PostDetail } from './pages/Posts.jsx';
import Contact from './pages/Contact.jsx';
import Policy from './pages/Policy.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Offers from './pages/Offers.jsx';
import About from './pages/About.jsx';
import Dealer from './pages/Dealer.jsx';
import NotFound from './pages/NotFound.jsx';

const Admin = lazy(() => import('./pages/admin/index.jsx'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="san-pham" element={<Products />} />
          <Route path="san-pham/:slug" element={<ProductDetail />} />
          <Route path="gio-hang" element={<Cart />} />
          <Route path="thanh-toan" element={<Checkout />} />
          <Route path="tra-cuu-don-hang" element={<TrackOrder />} />
          <Route path="dang-nhap" element={<Login />} />
          <Route path="dang-ky" element={<Register />} />
          <Route path="tai-khoan" element={<Account />} />
          <Route path="kien-thuc" element={<Posts />} />
          <Route path="kien-thuc/:slug" element={<PostDetail />} />
          <Route path="lien-he" element={<Contact />} />
          <Route path="chinh-sach/:key" element={<Policy />} />
          <Route path="huong-dan/:key" element={<Policy />} />
          <Route path="yeu-thich" element={<Wishlist />} />
          <Route path="uu-dai" element={<Offers />} />
          <Route path="ve-chung-toi" element={<About />} />
          <Route path="dai-ly" element={<Dealer />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="quan-tri/*" element={<Suspense fallback={<p className="state">Đang tải…</p>}><Admin /></Suspense>} />
      </Routes>
    </>
  );
}
