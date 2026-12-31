import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="wrap section center">
      <h1>Không tìm thấy trang</h1>
      <p className="muted">Đường dẫn có thể đã thay đổi hoặc không còn tồn tại.</p>
      <Link className="btn" to="/">Về trang chủ</Link>
    </div>
  );
}
