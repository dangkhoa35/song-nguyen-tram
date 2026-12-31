import { useState } from 'react';
import { api } from '../../api.js';
import { useApi } from '../../useApi.js';
import { Async, Field } from '../../components/ui.jsx';
import { formatDate, formatVND } from '../../format.js';

const blankCoupon = { code: '', discountType: 'percent', discountValue: 10, minOrder: 0, maxUses: '', expiresAt: '', description: '', isPublic: false };

export function AdminCoupons() {
  const { data, loading, error, reload } = useApi('/coupons');
  const [f, setF] = useState(blankCoupon);
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const body = (c) => ({
    code: c.code, discountType: c.discountType, discountValue: Number(c.discountValue), minOrder: Number(c.minOrder || 0),
    maxUses: c.maxUses === '' || c.maxUses == null ? null : Number(c.maxUses),
    expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString() : null, isActive: c.isActive ?? true,
    description: c.description || '', isPublic: !!c.isPublic,
  });
  const add = async (e) => {
    e.preventDefault(); setErr(null);
    try { await api('/coupons', { method: 'POST', body: body(f) }); setF(blankCoupon); reload(); } catch (x) { setErr(x); }
  };
  const toggle = async (c) => { await api(`/coupons/${c.id}`, { method: 'PUT', body: body({ ...c, expiresAt: c.expiresAt, isActive: !c.isActive }) }); reload(); };
  const remove = async (c) => { if (window.confirm(`Xóa mã ${c.code}?`)) { await api(`/coupons/${c.id}`, { method: 'DELETE' }); reload(); } };

  return (
    <>
      <h1>Mã giảm giá</h1>
      <form className="form panel" onSubmit={add}>
        <div className="two">
          <Field label="Mã"><input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} required /></Field>
          <Field label="Loại giảm"><select value={f.discountType} onChange={set('discountType')}><option value="percent">Theo phần trăm (%)</option><option value="fixed">Số tiền cố định (đ)</option></select></Field>
        </div>
        <div className="two">
          <Field label={f.discountType === 'percent' ? 'Giá trị (%)' : 'Giá trị (đ)'}><input type="number" min="1" value={f.discountValue} onChange={set('discountValue')} required /></Field>
          <Field label="Đơn tối thiểu (đ)"><input type="number" min="0" value={f.minOrder} onChange={set('minOrder')} /></Field>
        </div>
        <div className="two">
          <Field label="Số lượt dùng tối đa" hint="Để trống nếu không giới hạn"><input type="number" min="1" value={f.maxUses} onChange={set('maxUses')} /></Field>
          <Field label="Hết hạn" hint="Để trống nếu không giới hạn"><input type="datetime-local" value={f.expiresAt} onChange={set('expiresAt')} /></Field>
        </div>
        <Field label="Mô tả ưu đãi" hint="Hiển thị ở trang Ưu đãi nếu bật công khai"><input value={f.description} onChange={set('description')} maxLength={300} /></Field>
        <label className="check"><input type="checkbox" checked={f.isPublic} onChange={(e) => setF({ ...f, isPublic: e.target.checked })} /> Hiển thị công khai ở trang Ưu đãi và trang chủ</label>
        {err && <p className="error" role="alert">{err.message}</p>}
        <button className="btn">Tạo mã</button>
      </form>
      <Async loading={loading} error={error} empty={!data?.length} emptyText="Chưa có mã giảm giá nào.">
        <div className="table-wrap"><table>
          <thead><tr><th>Mã</th><th>Giảm</th><th>Đơn tối thiểu</th><th>Đã dùng</th><th>Hết hạn</th><th>Công khai</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>{data?.map((c) => (
            <tr key={c.id}><td><b>{c.code}</b></td><td>{c.discountType === 'percent' ? `${c.discountValue}%` : formatVND(c.discountValue)}</td><td>{formatVND(c.minOrder)}</td>
              <td>{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td><td>{c.expiresAt ? formatDate(c.expiresAt) : 'Không'}</td><td>{c.isPublic ? 'Có' : 'Không'}</td><td>{c.isActive ? 'Đang bật' : 'Đã tắt'}</td>
              <td className="actions"><button className="link" onClick={() => toggle(c)}>{c.isActive ? 'Tắt' : 'Bật'}</button><button className="link danger" onClick={() => remove(c)}>Xóa</button></td></tr>
          ))}</tbody>
        </table></div>
      </Async>
    </>
  );
}

const blankPost = { title: '', slug: '', excerpt: '', content: '', coverUrl: '', isPublished: true };

export function AdminPosts() {
  const { data, loading, error, reload } = useApi('/posts?all=1');
  const [f, setF] = useState(null);
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const edit = async (slug) => {
    const p = await api(`/posts/${slug}`);
    setF({ id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt || '', content: p.content, coverUrl: p.coverUrl || '', isPublished: p.isPublished });
  };
  const save = async (e) => {
    e.preventDefault(); setErr(null);
    const { id, ...rest } = f;
    try { await api(id ? `/posts/${id}` : '/posts', { method: id ? 'PUT' : 'POST', body: { ...rest, slug: rest.slug || undefined } }); setF(null); reload(); }
    catch (x) { setErr(x); }
  };
  const remove = async (p) => { if (window.confirm(`Xóa bài "${p.title}"?`)) { await api(`/posts/${p.id}`, { method: 'DELETE' }); reload(); } };

  if (f) {
    return (
      <form className="form panel" onSubmit={save}>
        <h1 className="h2">{f.id ? 'Sửa bài viết' : 'Thêm bài viết'}</h1>
        <Field label="Tiêu đề"><input value={f.title} onChange={set('title')} required /></Field>
        <Field label="Slug (để trống để tự tạo)"><input value={f.slug} onChange={set('slug')} /></Field>
        <Field label="Tóm tắt"><input value={f.excerpt} onChange={set('excerpt')} maxLength={500} /></Field>
        <Field label="Ảnh bìa (URL)"><input value={f.coverUrl} onChange={set('coverUrl')} /></Field>
        <Field label="Nội dung" hint="Cách đoạn bằng một dòng trống"><textarea rows="10" value={f.content} onChange={set('content')} required /></Field>
        <label className="check"><input type="checkbox" checked={f.isPublished} onChange={(e) => setF({ ...f, isPublished: e.target.checked })} /> Đăng công khai</label>
        {err && <p className="error" role="alert">{err.message}</p>}
        <div className="actions"><button className="btn">Lưu bài viết</button><button type="button" className="btn ghost" onClick={() => setF(null)}>Hủy</button></div>
      </form>
    );
  }
  return (
    <>
      <div className="row-between"><h1>Bài viết</h1><button className="btn" onClick={() => setF(blankPost)}>Thêm bài viết</button></div>
      <Async loading={loading} error={error} empty={!data?.length} emptyText="Chưa có bài viết nào.">
        <div className="table-wrap"><table>
          <thead><tr><th>Tiêu đề</th><th>Ngày tạo</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>{data?.map((p) => (
            <tr key={p.id}><td><b>{p.title}</b></td><td>{formatDate(p.createdAt)}</td><td>{p.isPublished ? 'Công khai' : 'Bản nháp'}</td>
              <td className="actions"><button className="link" onClick={() => edit(p.slug)}>Sửa</button><button className="link danger" onClick={() => remove(p)}>Xóa</button></td></tr>
          ))}</tbody>
        </table></div>
      </Async>
    </>
  );
}

export function AdminReviews() {
  const [only, setOnly] = useState(true);
  const { data, loading, error, reload } = useApi(`/reviews${only ? '?unreplied=1' : ''}`);
  const [drafts, setDrafts] = useState({});
  const [err, setErr] = useState(null);
  const reply = async (r) => {
    setErr(null);
    try { await api(`/reviews/${r.id}/reply`, { method: 'PATCH', body: { reply: drafts[r.id] ?? r.adminReply ?? '' } }); setDrafts({ ...drafts, [r.id]: undefined }); reload(); }
    catch (x) { setErr(x); }
  };
  const remove = async (r) => { if (window.confirm('Xóa đánh giá này?')) { await api(`/reviews/${r.id}`, { method: 'DELETE' }); reload(); } };
  return (
    <>
      <div className="row-between"><h1>Đánh giá</h1>
        <label className="check"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Chỉ hiện đánh giá chưa phản hồi</label></div>
      {err && <p className="error" role="alert">{err.message}</p>}
      <Async loading={loading} error={error} empty={!data?.length} emptyText={only ? 'Không có đánh giá nào cần phản hồi.' : 'Chưa có đánh giá nào.'}>
        <ul className="msgs">
          {data?.map((r) => (
            <li key={r.id} className={r.adminReply ? 'read' : ''}>
              <p><b>{r.fullName}</b> đánh giá {r.rating} sao cho <b>{r.productName}</b> {r.isVerified && <span className="verified">Đã mua hàng</span>} <span className="muted small">{formatDate(r.createdAt)}</span></p>
              {r.comment && <p>{r.comment}</p>}
              <label className="field"><span>Phản hồi của cửa hàng</span>
                <textarea rows="2" value={drafts[r.id] ?? r.adminReply ?? ''} onChange={(e) => setDrafts({ ...drafts, [r.id]: e.target.value })} maxLength={1000} /></label>
              <div className="actions"><button className="btn" onClick={() => reply(r)}>Lưu phản hồi</button><button className="link danger" onClick={() => remove(r)}>Xóa đánh giá</button></div>
            </li>
          ))}
        </ul>
      </Async>
    </>
  );
}
