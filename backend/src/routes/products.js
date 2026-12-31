const router = require('express').Router();
const { query, withTransaction } = require('../db');
const { validate } = require('../middleware/validate');
const { authOptional, requireAdmin } = require('../middleware/auth');
const { productInput, listQuery } = require('../validators/product');
const { parseProductsCsv, importProducts } = require('../services/csvImport');
const { slugify } = require('../utils/slug');
const { HttpError, asyncHandler } = require('../utils/http');

const SORTS = {
  newest: 'p.created_at DESC, p.id DESC',
  bestseller: 's.sold_count DESC, p.is_featured DESC, p.id',
  price_asc: 'v.min_price ASC NULLS LAST, p.id',
  price_desc: 'v.min_price DESC NULLS LAST, p.id',
  name: 'p.name ASC',
};

router.get('/', authOptional, validate(listQuery, 'query'), asyncHandler(async (req, res) => {
  const q = req.query;
  const params = [];
  const add = (v) => { params.push(v); return `$${params.length}`; };
  const where = [];
  if (!(q.includeInactive && req.user?.role === 'admin')) where.push('p.is_active = true');
  if (q.q) {
    const p = add(q.q);
    where.push(`(unaccent(lower(p.name)) LIKE '%' || unaccent(lower(${p})) || '%'
                 OR unaccent(lower(coalesce(p.summary, ''))) LIKE '%' || unaccent(lower(${p})) || '%')`);
  }
  if (q.category) where.push(`c.slug = ${add(q.category)}`);
  if (q.collection) where.push(`p.collection = ${add(q.collection)}`);
  if (q.tag) where.push(`${add(q.tag)} = ANY(p.tags)`);
  if (q.ids) where.push(`p.id = ANY(${add(q.ids)}::int[])`);
  if (q.featured) where.push('p.is_featured');
  if (q.minPrice != null) where.push(`v.min_price >= ${add(q.minPrice)}`);
  if (q.maxPrice != null) where.push(`v.min_price <= ${add(q.maxPrice)}`);
  if (q.inStock) where.push('v.total_stock > 0');
  const limit = add(q.limit);
  const offset = add((q.page - 1) * q.limit);

  const { rows } = await query(
    `SELECT p.id, p.name, p.slug, p.summary, p.image_url, p.origin, p.is_active, p.is_featured, p.collection, p.tags, p.created_at,
            c.name AS category_name, c.slug AS category_slug,
            v.min_price, v.max_price, v.total_stock, v.compare_price,
            COALESCE(r.avg_rating, 0) AS avg_rating, COALESCE(r.review_count, 0) AS review_count, s.sold_count,
            COUNT(*) OVER()::int AS total_count
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       JOIN LATERAL (SELECT MIN(price)::int AS min_price, MAX(price)::int AS max_price, COALESCE(SUM(stock), 0)::int AS total_stock,
                            (SELECT compare_price FROM product_variants WHERE product_id = p.id ORDER BY price, id LIMIT 1) AS compare_price
                       FROM product_variants WHERE product_id = p.id) v ON true
       LEFT JOIN LATERAL (SELECT ROUND(AVG(rating)::numeric, 1)::float AS avg_rating, COUNT(*)::int AS review_count
                            FROM reviews WHERE product_id = p.id) r ON true
       JOIN LATERAL (SELECT COALESCE(SUM(i.quantity), 0)::int AS sold_count
                       FROM order_items i JOIN orders o ON o.id = i.order_id JOIN product_variants pv ON pv.id = i.variant_id
                      WHERE pv.product_id = p.id AND o.status NOT IN ('cancelled', 'returned')) s ON true
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY ${SORTS[q.sort]}
      LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  res.json({ items: rows.map(({ totalCount, ...rest }) => rest), total: rows[0]?.totalCount ?? 0, page: q.page, limit: q.limit });
}));

// Bộ sưu tập và thẻ (tag) đang có, dùng cho bộ lọc và menu
router.get('/meta/facets', asyncHandler(async (req, res) => {
  const [collections, tags] = await Promise.all([
    query(`SELECT collection AS name, COUNT(*)::int AS count FROM products WHERE is_active AND collection IS NOT NULL AND collection <> '' GROUP BY collection ORDER BY collection`),
    query(`SELECT t AS name, COUNT(*)::int AS count FROM products, unnest(tags) AS t WHERE is_active GROUP BY t ORDER BY count DESC, t LIMIT 30`),
  ]);
  res.json({ collections: collections.rows, tags: tags.rows });
}));

async function loadProduct(column, value) {
  const { rows } = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE ${column} = $1`,
    [value]
  );
  if (!rows[0]) return null;
  const id = rows[0].id;
  const [variants, rating, sold] = await Promise.all([
    query('SELECT id, label, sku, price, compare_price, stock FROM product_variants WHERE product_id = $1 ORDER BY price, id', [id]),
    query(`SELECT ROUND(AVG(rating)::numeric, 1)::float AS avg, COUNT(*)::int AS count,
                  COUNT(*) FILTER (WHERE rating = 5)::int AS s5, COUNT(*) FILTER (WHERE rating = 4)::int AS s4,
                  COUNT(*) FILTER (WHERE rating = 3)::int AS s3, COUNT(*) FILTER (WHERE rating = 2)::int AS s2,
                  COUNT(*) FILTER (WHERE rating = 1)::int AS s1 FROM reviews WHERE product_id = $1`, [id]),
    query(`SELECT COALESCE(SUM(i.quantity), 0)::int AS n FROM order_items i JOIN orders o ON o.id = i.order_id
             JOIN product_variants pv ON pv.id = i.variant_id WHERE pv.product_id = $1 AND o.status NOT IN ('cancelled', 'returned')`, [id]),
  ]);
  const r = rating.rows[0];
  return {
    ...rows[0], variants: variants.rows, soldCount: sold.rows[0].n,
    rating: { avg: r.avg || 0, count: r.count, dist: { 5: r.s5, 4: r.s4, 3: r.s3, 2: r.s2, 1: r.s1 } },
  };
}

router.post('/import', requireAdmin, asyncHandler(async (req, res) => {
  if (typeof req.body !== 'string' || !req.body.trim()) throw new HttpError(400, 'Hãy gửi nội dung file CSV (Content-Type: text/csv)');
  const { products, errors } = parseProductsCsv(req.body);
  if (!products.length) throw new HttpError(400, errors[0]?.message || 'File CSV không có dòng hợp lệ', errors);
  const imported = await withTransaction((tx) => importProducts(tx, products));
  res.json({ imported, errors });
}));

router.get('/:slug', authOptional, asyncHandler(async (req, res) => {
  const p = await loadProduct('p.slug', req.params.slug);
  if (!p || (!p.isActive && req.user?.role !== 'admin')) throw new HttpError(404, 'Không tìm thấy sản phẩm');
  res.json(p);
}));

const COLS = 'category_id, name, slug, summary, description, origin, image_url, images, collection, tags, attributes, is_featured, certificate_url, video_url, is_active';
const productParams = (b, slug) => [b.categoryId, b.name, slug, b.summary, b.description, b.origin, b.imageUrl, b.images,
  b.collection, b.tags, JSON.stringify(b.attributes), b.isFeatured, b.certificateUrl, b.videoUrl, b.isActive];
const insertVariant = (tx, productId, v) => tx.query(
  'INSERT INTO product_variants (product_id, label, sku, price, compare_price, stock) VALUES ($1,$2,$3,$4,$5,$6)',
  [productId, v.label, v.sku, v.price, v.comparePrice, v.stock]
);

router.post('/', requireAdmin, validate(productInput), asyncHandler(async (req, res) => {
  const b = req.body;
  const id = await withTransaction(async (tx) => {
    const { rows } = await tx.query(
      `INSERT INTO products (${COLS}) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14,$15) RETURNING id`,
      productParams(b, b.slug || slugify(b.name))
    );
    for (const v of b.variants) await insertVariant(tx, rows[0].id, v);
    return rows[0].id;
  });
  res.status(201).json(await loadProduct('p.id', id));
}));

router.put('/:id', requireAdmin, validate(productInput), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const b = req.body;
  await withTransaction(async (tx) => {
    const u = await tx.query(
      `UPDATE products SET category_id=$2, name=$3, slug=COALESCE($4, slug), summary=$5, description=$6, origin=$7, image_url=$8, images=$9,
              collection=$10, tags=$11, attributes=$12::jsonb, is_featured=$13, certificate_url=$14, video_url=$15, is_active=$16, updated_at=now()
        WHERE id=$1 RETURNING id`,
      [id, ...productParams(b, b.slug || null)]
    );
    if (!u.rowCount) throw new HttpError(404, 'Không tìm thấy sản phẩm');
    const keep = b.variants.filter((v) => v.id).map((v) => v.id);
    await tx.query('DELETE FROM product_variants WHERE product_id = $1 AND NOT (id = ANY($2::int[]))', [id, keep]);
    for (const v of b.variants) {
      if (v.id) {
        await tx.query('UPDATE product_variants SET label=$3, sku=$4, price=$5, compare_price=$6, stock=$7 WHERE id=$1 AND product_id=$2',
          [v.id, id, v.label, v.sku, v.price, v.comparePrice, v.stock]);
      } else await insertVariant(tx, id, v);
    }
  });
  res.json(await loadProduct('p.id', id));
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const r = await query('DELETE FROM products WHERE id = $1', [Number(req.params.id)]);
  if (!r.rowCount) throw new HttpError(404, 'Không tìm thấy sản phẩm');
  res.status(204).end();
}));

module.exports = router;
