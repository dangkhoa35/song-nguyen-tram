const BASE = import.meta.env.VITE_API_URL || '/api';

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = localStorage.getItem('snt_token');
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (typeof body === 'string') { headers['Content-Type'] = 'text/csv'; payload = body; }
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }

  const res = await fetch(`${BASE}${path}`, { method, headers, body: payload });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error?.message || 'Có lỗi xảy ra, vui lòng thử lại');
    err.status = res.status;
    err.details = data?.error?.details;
    throw err;
  }
  return data;
}

export const qs = (obj) => {
  const p = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => v !== undefined && v !== null && v !== '' && v !== false && p.set(k, v));
  const s = p.toString();
  return s ? `?${s}` : '';
};
