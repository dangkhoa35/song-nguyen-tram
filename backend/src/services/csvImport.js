const { parse } = require('csv-parse/sync');
const { z } = require('zod');
const { slugify } = require('../utils/slug');

const empty = (v) => (v === undefined || v === null || v === '' ? undefined : v);
const opt = z.preprocess(empty, z.string().optional());
const rowSchema = z.object({
  name: z.string().min(1, 'Thiếu tên sản phẩm'),
  slug: opt,
  category_slug: opt,
  summary: opt,
  description: opt,
  origin: opt,
  image_url: opt,
  collection: opt,
  tags: opt,
  attributes: opt,
  is_featured: opt,
  certificate_url: opt,
  video_url: opt,
  variant_label: z.preprocess(empty, z.string().default('Mặc định')),
  price: z.coerce.number({ invalid_type_error: 'Giá không hợp lệ' }).int('Giá phải là số nguyên').min(0, 'Giá không được âm'),
  compare_price: z.preprocess(empty, z.coerce.number().int().min(0).optional()),
  stock: z.preprocess(empty, z.coerce.number().int().min(0).default(0)),
  sku: opt,
});

const splitList = (s) => String(s || '').split('|').map((x) => x.trim()).filter(Boolean);
// "Chất liệu=Trầm tốc|Nguồn gốc=Việt Nam" -> [{label, value}]
const parseAttributes = (s) => splitList(s).map((x) => {
  const i = x.indexOf('=');
  return i > 0 ? { label: x.slice(0, i).trim(), value: x.slice(i + 1).trim() } : null;
}).filter((a) => a && a.value);
const truthy = (v) => ['1', 'true', 'x', 'yes', 'co', 'có'].includes(String(v || '').trim().toLowerCase());

// Cột: name, slug, category_slug, summary, description, origin, image_url, collection, tags (ngăn cách |),
// attributes (Nhãn=Giá trị|Nhãn=Giá trị), is_featured, certificate_url, video_url,
// variant_label, price, compare_price, stock, sku.
// Nhiều dòng cùng slug (hoặc cùng tên) = một sản phẩm có nhiều biến thể.
function parseProductsCsv(text) {
  const errors = [];
  let records;
  try {
    records = parse(String(text || ''), {
      columns: (h) => h.map((x) => x.trim().toLowerCase()),
      skip_empty_lines: true, trim: true, bom: true, relax_column_count: true,
    });
  } catch (e) {
    return { products: [], errors: [{ line: 0, message: `Không đọc được file CSV: ${e.message}` }] };
  }
  const map = new Map();
  records.forEach((rec, i) => {
    const line = i + 2;
    const r = rowSchema.safeParse(rec);
    if (!r.success) return errors.push({ line, message: r.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ') });
    const d = r.data;
    const slug = d.slug || slugify(d.name);
    if (!slug) return errors.push({ line, message: 'Không tạo được slug từ tên sản phẩm' });
    if (d.compare_price && d.compare_price <= d.price) return errors.push({ line, message: 'compare_price phải lớn hơn price' });
    if (!map.has(slug)) {
      map.set(slug, {
        slug, name: d.name, categorySlug: d.category_slug || null, summary: d.summary || null, description: d.description || null,
        origin: d.origin || null, imageUrl: d.image_url || null, collection: d.collection || null, tags: splitList(d.tags),
        attributes: parseAttributes(d.attributes), isFeatured: truthy(d.is_featured),
        certificateUrl: d.certificate_url || null, videoUrl: d.video_url || null, variants: [],
      });
    }
    map.get(slug).variants.push({ label: d.variant_label, price: d.price, comparePrice: d.compare_price || null, stock: d.stock, sku: d.sku || null });
  });
  return { products: [...map.values()], errors };
}

async function importProducts(tx, products) {
  for (const p of products) {
    let categoryId = null;
    if (p.categorySlug) {
      const c = await tx.query('SELECT id FROM categories WHERE slug = $1', [p.categorySlug]);
      categoryId = c.rows[0]?.id ?? null;
    }
    const { rows } = await tx.query(
      `INSERT INTO products (category_id, name, slug, summary, description, origin, image_url, collection, tags, attributes, is_featured, certificate_url, video_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13)
       ON CONFLICT (slug) DO UPDATE SET category_id = EXCLUDED.category_id, name = EXCLUDED.name, summary = EXCLUDED.summary,
         description = EXCLUDED.description, origin = EXCLUDED.origin, image_url = EXCLUDED.image_url, collection = EXCLUDED.collection,
         tags = EXCLUDED.tags, attributes = EXCLUDED.attributes, is_featured = EXCLUDED.is_featured,
         certificate_url = EXCLUDED.certificate_url, video_url = EXCLUDED.video_url, updated_at = now()
       RETURNING id`,
      [categoryId, p.name, p.slug, p.summary, p.description, p.origin, p.imageUrl, p.collection, p.tags,
       JSON.stringify(p.attributes), p.isFeatured, p.certificateUrl, p.videoUrl]
    );
    for (const v of p.variants) {
      await tx.query(
        `INSERT INTO product_variants (product_id, label, sku, price, compare_price, stock) VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (product_id, label) DO UPDATE SET price = EXCLUDED.price, compare_price = EXCLUDED.compare_price, stock = EXCLUDED.stock, sku = EXCLUDED.sku`,
        [rows[0].id, v.label, v.sku, v.price, v.comparePrice, v.stock]
      );
    }
  }
  return products.length;
}

module.exports = { parseProductsCsv, importProducts, parseAttributes };
