import { useState } from 'react';
import { api, qs } from '../../api.js';
import { useApi } from '../../useApi.js';
import { Async, Field, Pagination, fieldErrors } from '../../components/ui.jsx';
import { priceRange } from '../../format.js';

const blank = { name: '', slug: '', categoryId: '', summary: '', description: '', origin: '', imageUrl: '', imagesText: '', collection: '', tagsText: '', attributesText: '', isFeatured: false, certificateUrl: '', videoUrl: '', isActive: true, variants: [{ label: 'Mặc định', price: 0, comparePrice: '', stock: 0, sku: '' }] };

function ProductForm({ initial, categories, onDone, onCancel }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setV = (i, k, v) => setF({ ...f, variants: f.variants.map((x, n) => (n === i ? { ...x, [k]: v } : x)) });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const body = {
      name: f.name, slug: f.slug || undefined, categoryId: f.categoryId ? Number(f.categoryId) : null,
      summary: f.summary, description: f.description, origin: f.origin, imageUrl: f.imageUrl,
      images: f.imagesText.split('\n').map((s) => s.trim()).filter(Boolean), isActive: f.isActive,
      collection: f.collection, tags: f.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
      attributes: f.attributesText.split('\n').map((l) => { const i = l.indexOf(':'); return i > 0 ? { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() } : null; }).filter((a) => a && a.label && a.value),
      isFeatured: f.isFeatured, certificateUrl: f.certificateUrl, videoUrl: f.videoUrl,
      variants: f.variants.map((v) => ({ ...(v.id ? { id: v.id } : {}), label: v.label, sku: v.sku || '', price: Number(v.price), comparePrice: v.comparePrice ? Number(v.comparePrice) : null, stock: Number(v.stock) })),
    };
    try {
      await api(f.id ? `/products/${f.id}` : '/products', { method: f.id ? 'PUT' : 'POST', body });
      onDone();
    } catch (x) { setErr(x); setBusy(false); }
  };
  const fe = fieldErrors(err);

  return (
    <form className="form panel" onSubmit={submit} noValidate>
      <h2 className="h3">{f.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
      <div className="two">
        <Field label="Tên sản phẩm" error={fe.name}><input value={f.name} onChange={set('name')} required /></Field>
        <Field label="Danh mục">
          <select value={f.categoryId} onChange={set('categoryId')}><option value="">Chưa phân loại</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </Field>
      </div>
      <div className="two">
        <Field label="Slug (để trống để tự tạo)" error={fe.slug}><input value={f.slug} onChange={set('slug')} /></Field>
        <Field label="Xuất xứ"><input value={f.origin} onChange={set('origin')} /></Field>
      </div>
      <Field label="Mô tả ngắn"><input value={f.summary} onChange={set('summary')} maxLength={500} /></Field>
      <Field label="Mô tả chi tiết" hint="Cách đoạn bằng một dòng trống"><textarea rows="5" value={f.description} onChange={set('description')} /></Field>
      <Field label="Ảnh chính (đường dẫn URL)"><input value={f.imageUrl} onChange={set('imageUrl')} placeholder="https://..." /></Field>
      <Field label="Ảnh phụ (mỗi dòng một URL)"><textarea rows="2" value={f.imagesText} onChange={set('imagesText')} /></Field>
      <div className="two">
        <Field label="Bộ sưu tập"><input value={f.collection} onChange={set('collection')} /></Field>
        <Field label="Thẻ (ngăn cách bằng dấu phẩy)" hint="Ví dụ: Nam, Nữ, Quà tặng, Phong thủy"><input value={f.tagsText} onChange={set('tagsText')} /></Field>
      </div>
      <Field label="Thông tin sản phẩm" hint="Mỗi dòng một mục theo dạng Nhãn: giá trị, ví dụ Chất liệu: Gỗ trầm hương"><textarea rows="4" value={f.attributesText} onChange={set('attributesText')} /></Field>
      <div className="two">
        <Field label="Ảnh chứng nhận/kiểm định (URL)"><input value={f.certificateUrl} onChange={set('certificateUrl')} /></Field>
        <Field label="Video sản phẩm (link YouTube)"><input value={f.videoUrl} onChange={set('videoUrl')} /></Field>
      </div>
      <label className="check"><input type="checkbox" checked={f.isFeatured} onChange={(e) => setF({ ...f, isFeatured: e.target.checked })} /> Sản phẩm nổi bật (hiện ở trang chủ)</label>
      <fieldset>
        <legend>Biến thể (quy cách, giá, tồn kho)</legend>
        {fe['variants'] && <p className="error">{fe['variants']}</p>}
        {f.variants.map((v, i) => (
          <div className="variant-row" key={i}>
            <input aria-label="Tên quy cách" placeholder="Quy cách" value={v.label} onChange={(e) => setV(i, 'label', e.target.value)} />
            <input aria-label="Giá bán" type="number" min="0" placeholder="Giá bán" value={v.price} onChange={(e) => setV(i, 'price', e.target.value)} />
            <input aria-label="Giá gốc (nếu giảm giá)" type="number" min="0" placeholder="Giá gốc" value={v.comparePrice ?? ''} onChange={(e) => setV(i, 'comparePrice', e.target.value)} />
            <input aria-label="Tồn kho" type="number" min="0" placeholder="Tồn kho" value={v.stock} onChange={(e) => setV(i, 'stock', e.target.value)} />
            <input aria-label="Mã SKU" placeholder="SKU" value={v.sku || ''} onChange={(e) => setV(i, 'sku', e.target.value)} />
            <button type="button" className="link danger" disabled={f.variants.length === 1} onClick={() => setF({ ...f, variants: f.variants.filter((_, n) => n !== i) })}>Xóa</button>
          </div>
        ))}
        <button type="button" className="btn ghost" onClick={() => setF({ ...f, variants: [...f.variants, { label: '', price: 0, comparePrice: '', stock: 0, sku: '' }] })}>Thêm biến thể</button>
      </fieldset>
      <label className="check"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> Hiển thị trên cửa hàng</label>
      {err && <p className="error" role="alert">{err.message}</p>}
      <div className="actions"><button className="btn" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu sản phẩm'}</button><button type="button" className="btn ghost" onClick={onCancel}>Hủy</button></div>
    </form>
  );
}

export function AdminProducts() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [editing, setEditing] = useState(null);
  const [csv, setCsv] = useState(null);
  const cats = useApi('/categories');
  const { data, loading, error, reload } = useApi(`/products${qs({ q: term, page, limit: 20, includeInactive: 1, sort: 'newest' })}`);

  const edit = async (slug) => {
    const p = await api(`/products/${slug}`);
    setEditing({ ...blank, ...p, categoryId: p.categoryId ?? '', summary: p.summary || '', description: p.description || '', origin: p.origin || '', imageUrl: p.imageUrl || '', imagesText: (p.images || []).join('\n'), slug: p.slug,
      collection: p.collection || '', tagsText: (p.tags || []).join(', '), attributesText: (p.attributes || []).map((a) => `${a.label}: ${a.value}`).join('\n'),
      isFeatured: !!p.isFeatured, certificateUrl: p.certificateUrl || '', videoUrl: p.videoUrl || '',
      variants: p.variants.map((v) => ({ ...v, comparePrice: v.comparePrice ?? '', sku: v.sku || '' })) });
  };
  const remove = async (p) => {
    if (!window.confirm(`Xóa sản phẩm "${p.name}"? Đơn hàng cũ vẫn giữ nguyên thông tin.`)) return;
    await api(`/products/${p.id}`, { method: 'DELETE' });
    reload();
  };
  const importCsv = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const r = await api('/products/import', { method: 'POST', body: await file.text() });
      setCsv({ ok: true, text: `Đã nhập ${r.imported} sản phẩm.${r.errors.length ? ` Bỏ qua ${r.errors.length} dòng lỗi: ${r.errors.map((x) => `dòng ${x.line} (${x.message})`).join('; ')}` : ''}` });
      reload();
    } catch (x) { setCsv({ ok: false, text: x.message }); }
  };

  if (editing) return <ProductForm initial={editing} categories={cats.data || []} onDone={() => { setEditing(null); reload(); }} onCancel={() => setEditing(null)} />;

  return (
    <>
      <div className="row-between"><h1>Sản phẩm</h1>
        <div className="actions">
          <label className="btn ghost file">Nhập từ CSV<input type="file" accept=".csv,text/csv" onChange={importCsv} hidden /></label>
          <button className="btn" onClick={() => setEditing(blank)}>Thêm sản phẩm</button>
        </div>
      </div>
      <p className="muted small">File CSV có các cột: name, slug, category_slug, summary, description, origin, image_url, collection, tags (ngăn cách bằng |), attributes (Nhãn=Giá trị|Nhãn=Giá trị), is_featured, certificate_url, video_url, variant_label, price, compare_price, stock, sku. Nhiều dòng cùng tên là nhiều quy cách của một sản phẩm. File mẫu: backend/db/seed/products.csv.</p>
      {csv && <p className={csv.ok ? 'ok' : 'error'} role="status">{csv.text}</p>}
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setTerm(q); setPage(1); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên" aria-label="Tìm sản phẩm" /><button className="btn ghost">Tìm</button>
      </form>
      <Async loading={loading} error={error} empty={data && !data.items.length} emptyText="Chưa có sản phẩm nào.">
        <div className="table-wrap"><table>
          <thead><tr><th>Tên</th><th>Danh mục</th><th>Giá</th><th>Tồn kho</th><th>Hiển thị</th><th></th></tr></thead>
          <tbody>{data?.items.map((p) => (
            <tr key={p.id}><td><b>{p.name}</b></td><td>{p.categoryName || '-'}</td><td>{priceRange(p)}</td><td>{p.totalStock}</td><td>{p.isActive ? 'Có' : 'Ẩn'}</td>
              <td className="actions"><button className="link" onClick={() => edit(p.slug)}>Sửa</button><button className="link danger" onClick={() => remove(p)}>Xóa</button></td></tr>
          ))}</tbody>
        </table></div>
        {data && <Pagination page={page} total={data.total} limit={data.limit} onChange={setPage} />}
      </Async>
    </>
  );
}

export function AdminCategories() {
  const { data, loading, error, reload } = useApi('/categories');
  const [f, setF] = useState({ name: '', description: '', sortOrder: 0 });
  const [err, setErr] = useState(null);
  const add = async (e) => {
    e.preventDefault(); setErr(null);
    try { await api('/categories', { method: 'POST', body: { ...f, sortOrder: Number(f.sortOrder) } }); setF({ name: '', description: '', sortOrder: 0 }); reload(); }
    catch (x) { setErr(x); }
  };
  const remove = async (c) => {
    if (!window.confirm(`Xóa danh mục "${c.name}"? Sản phẩm trong danh mục sẽ chuyển thành chưa phân loại.`)) return;
    await api(`/categories/${c.id}`, { method: 'DELETE' }); reload();
  };
  return (
    <>
      <h1>Danh mục</h1>
      <form className="form panel" onSubmit={add}>
        <div className="two"><Field label="Tên danh mục"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
          <Field label="Thứ tự hiển thị"><input type="number" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: e.target.value })} /></Field></div>
        <Field label="Mô tả"><input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        {err && <p className="error" role="alert">{err.message}</p>}
        <button className="btn">Thêm danh mục</button>
      </form>
      <Async loading={loading} error={error} empty={!data?.length} emptyText="Chưa có danh mục nào.">
        <div className="table-wrap"><table><thead><tr><th>Tên</th><th>Slug</th><th>Số sản phẩm</th><th></th></tr></thead>
          <tbody>{data?.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.slug}</td><td>{c.productCount}</td><td><button className="link danger" onClick={() => remove(c)}>Xóa</button></td></tr>)}</tbody></table></div>
      </Async>
    </>
  );
}
