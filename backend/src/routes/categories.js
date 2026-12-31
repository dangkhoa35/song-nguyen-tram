const router = require('express').Router();
const { query } = require('../db');
const { validate } = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { categoryInput } = require('../validators/product');
const { slugify } = require('../utils/slug');
const { HttpError, asyncHandler } = require('../utils/http');

router.get('/', asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active)::int AS product_count
       FROM categories c ORDER BY c.sort_order, c.name`
  );
  res.json(rows);
}));

router.post('/', requireAdmin, validate(categoryInput), asyncHandler(async (req, res) => {
  const b = req.body;
  const { rows } = await query(
    'INSERT INTO categories (name, slug, description, sort_order) VALUES ($1,$2,$3,$4) RETURNING *',
    [b.name, b.slug || slugify(b.name), b.description, b.sortOrder]
  );
  res.status(201).json(rows[0]);
}));

router.put('/:id', requireAdmin, validate(categoryInput), asyncHandler(async (req, res) => {
  const b = req.body;
  const { rows } = await query(
    'UPDATE categories SET name=$2, slug=COALESCE($3, slug), description=$4, sort_order=$5 WHERE id=$1 RETURNING *',
    [Number(req.params.id), b.name, b.slug || null, b.description, b.sortOrder]
  );
  if (!rows[0]) throw new HttpError(404, 'Không tìm thấy danh mục');
  res.json(rows[0]);
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const r = await query('DELETE FROM categories WHERE id = $1', [Number(req.params.id)]);
  if (!r.rowCount) throw new HttpError(404, 'Không tìm thấy danh mục');
  res.status(204).end();
}));

module.exports = router;
