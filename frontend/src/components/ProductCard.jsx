import { Link } from 'react-router-dom';
import { Thumb, Stars } from './ui.jsx';
import { useWishlist } from '../state.jsx';
import { priceRange, formatVND, discountPercent, isNew, compactNumber } from '../format.js';

export default function ProductCard({ p }) {
  const { has, toggle } = useWishlist();
  const liked = has(p.id);
  const off = discountPercent(p.minPrice, p.comparePrice);
  return (
    <div className="pcard">
      <Link to={`/san-pham/${p.slug}`} className="pcard-link">
        <div className="pcard-media">
          <Thumb src={p.imageUrl} name={p.name} />
          <div className="badges">
            {off > 0 && <span className="badge-tag sale">-{off}%</span>}
            {isNew(p.createdAt) && <span className="badge-tag">Mới</span>}
            {p.soldCount >= 10 && <span className="badge-tag">Bán chạy</span>}
          </div>
        </div>
        <div className="pcard-body">
          <h3>{p.name}</h3>
          {p.categoryName && <p className="muted small">{p.categoryName}</p>}
          {p.reviewCount > 0 && <Stars value={p.avgRating} count={p.reviewCount} />}
          <p className="price">
            {priceRange(p)}
            {off > 0 && <s className="was">{formatVND(p.comparePrice)}</s>}
          </p>
          {p.soldCount > 0 && <p className="muted small">Đã bán {compactNumber(p.soldCount)}</p>}
          {p.totalStock <= 0 && <span className="tag">Hết hàng</span>}
        </div>
      </Link>
      <button type="button" className={`heart ${liked ? 'on' : ''}`} aria-pressed={liked}
        aria-label={liked ? `Bỏ ${p.name} khỏi yêu thích` : `Thêm ${p.name} vào yêu thích`} onClick={() => toggle(p.id)}>
        {liked ? '♥' : '♡'}
      </button>
    </div>
  );
}
