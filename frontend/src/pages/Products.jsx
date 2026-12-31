import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../useApi.js';
import { qs } from '../api.js';
import { useSeo } from '../useSeo.js';
import { Async, Pagination } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';

const SORTS = [['newest', 'Mới nhất'], ['bestseller', 'Bán chạy'], ['price_asc', 'Giá tăng dần'], ['price_desc', 'Giá giảm dần'], ['name', 'Tên A-Z']];

export default function Products() {
  const [sp, setSp] = useSearchParams();
  const get = (k, d = '') => sp.get(k) ?? d;
  const [q, setQ] = useState(get('q'));
  const [min, setMin] = useState(get('minPrice'));
  const [max, setMax] = useState(get('maxPrice'));
  useEffect(() => { setQ(get('q')); }, [sp.get('q')]);

  const page = Number(get('page', 1));
  const cats = useApi('/categories');
  const facets = useApi('/products/meta/facets');
  const { data, loading, error } = useApi(`/products${qs({
    q: get('q'), category: get('category'), collection: get('collection'), tag: get('tag'),
    minPrice: get('minPrice'), maxPrice: get('maxPrice'), sort: get('sort', 'newest'),
    inStock: get('inStock'), featured: get('featured'), page, limit: 12,
  })}`);
  const heading = get('collection') || cats.data?.find((c) => c.slug === get('category'))?.name || (get('q') ? `Kết quả cho "${get('q')}"` : 'Sản phẩm');
  useSeo({ title: heading, description: `${heading} tại Song Nguyên Trầm, giao hàng toàn quốc.` });

  const set = (patch) => {
    const next = new URLSearchParams(sp);
    Object.entries({ page: '', ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSp(next);
  };
  const apply = (e) => { e.preventDefault(); set({ q: q.trim(), minPrice: min, maxPrice: max }); };
  const clearAll = () => { setMin(''); setMax(''); setSp({}); };
  const hasFilter = ['q', 'category', 'collection', 'tag', 'minPrice', 'maxPrice', 'inStock', 'featured'].some((k) => get(k));

  return (
    <div className="wrap section split">
      <aside className="filters" aria-label="Bộ lọc">
        <form onSubmit={apply}>
          <label className="field"><span>Tìm kiếm</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tên sản phẩm" /></label>
          <fieldset>
            <legend>Danh mục</legend>
            <button type="button" className={`link ${!get('category') ? 'on' : ''}`} onClick={() => set({ category: '' })}>Tất cả</button>
            {cats.data?.map((c) => (
              <button type="button" key={c.id} className={`link ${get('category') === c.slug ? 'on' : ''}`} onClick={() => set({ category: c.slug })}>{c.name}</button>
            ))}
          </fieldset>
          {facets.data?.collections.length > 0 && (
            <fieldset>
              <legend>Bộ sưu tập</legend>
              {facets.data.collections.map((c) => (
                <button type="button" key={c.name} className={`link ${get('collection') === c.name ? 'on' : ''}`} onClick={() => set({ collection: get('collection') === c.name ? '' : c.name })}>{c.name} ({c.count})</button>
              ))}
            </fieldset>
          )}
          {facets.data?.tags.length > 0 && (
            <fieldset>
              <legend>Phù hợp với</legend>
              <div className="chips">
                {facets.data.tags.map((t) => (
                  <button type="button" key={t.name} className={`chip-btn ${get('tag') === t.name ? 'on' : ''}`} aria-pressed={get('tag') === t.name} onClick={() => set({ tag: get('tag') === t.name ? '' : t.name })}>{t.name}</button>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend>Khoảng giá (đ)</legend>
            <div className="two">
              <input type="number" min="0" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Từ" aria-label="Giá từ" />
              <input type="number" min="0" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Đến" aria-label="Giá đến" />
            </div>
          </fieldset>
          <label className="check"><input type="checkbox" checked={!!get('inStock')} onChange={(e) => set({ inStock: e.target.checked ? '1' : '' })} /> Chỉ hiện sản phẩm còn hàng</label>
          <button className="btn" type="submit">Áp dụng</button>
          {hasFilter && <button type="button" className="link" onClick={clearAll}>Xóa bộ lọc</button>}
        </form>
      </aside>
      <section>
        <div className="row-between">
          <h1 className="h2">{heading}{data ? ` (${data.total})` : ''}</h1>
          <label className="inline">Sắp xếp
            <select value={get('sort', 'newest')} onChange={(e) => set({ sort: e.target.value })}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>
        <Async loading={loading} error={error} empty={data && !data.items.length} emptyText="Không tìm thấy sản phẩm phù hợp. Hãy thử bỏ bớt bộ lọc.">
          <div className="grid">{data?.items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          {data && <Pagination page={page} total={data.total} limit={data.limit} onChange={(n) => set({ page: String(n) })} />}
        </Async>
      </section>
    </div>
  );
}
