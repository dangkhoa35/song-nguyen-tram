import { Link } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { useWishlist } from '../state.jsx';
import { useSeo } from '../useSeo.js';
import { Async } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Wishlist() {
  const { ids } = useWishlist();
  useSeo({ title: 'Sản phẩm yêu thích' });
  const { data, loading, error } = useApi(ids.length ? `/products?ids=${ids.join(',')}&limit=60` : null);
  return (
    <div className="wrap section">
      <h1>Sản phẩm yêu thích</h1>
      {!ids.length ? (
        <div className="center"><p className="muted">Bạn chưa lưu sản phẩm nào. Bấm vào biểu tượng trái tim trên sản phẩm để lưu lại xem sau.</p><Link className="btn" to="/san-pham">Xem sản phẩm</Link></div>
      ) : (
        <Async loading={loading} error={error} empty={data && !data.items.length} emptyText="Các sản phẩm bạn lưu hiện không còn bán.">
          <div className="grid">{data?.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </Async>
      )}
    </div>
  );
}
