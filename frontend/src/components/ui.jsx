export function Thumb({ src, name, className = '' }) {
  if (src) return <img className={`thumb ${className}`} src={src} alt={name} loading="lazy" />;
  return (
    <div className={`thumb ph ${className}`} role="img" aria-label={name}>
      <span>{(name || 'T').trim()[0]}</span>
    </div>
  );
}

export function Stars({ value = 0, count }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-label={`${value} trên 5 sao`}>
      <span aria-hidden="true">{'★'.repeat(full)}{'☆'.repeat(5 - full)}</span>
      {count !== undefined && <span className="muted"> ({count})</span>}
    </span>
  );
}

// Hiển thị trạng thái tải / lỗi / rỗng thống nhất.
export function Async({ loading, error, empty, emptyText = 'Chưa có dữ liệu.', children }) {
  if (loading) return <p className="state" role="status">Đang tải…</p>;
  if (error) return <p className="state error" role="alert">{error.message}</p>;
  if (empty) return <p className="state">{emptyText}</p>;
  return children;
}

export function Field({ label, error, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
      {error && <small className="error">{error}</small>}
    </label>
  );
}

export function Pagination({ page, total, limit, onChange }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  return (
    <nav className="pager" aria-label="Phân trang">
      <button className="btn ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>Trang trước</button>
      <span>Trang {page} / {pages}</span>
      <button className="btn ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>Trang sau</button>
    </nav>
  );
}

// Lỗi theo trường từ API: details = [{field, message}]
export const fieldErrors = (err) => Object.fromEntries((err?.details || []).map((d) => [d.field, d.message]));
