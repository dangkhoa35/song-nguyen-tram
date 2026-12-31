const router = require('express').Router();
const { query } = require('../db');
const { validate } = require('../middleware/validate');
const { authOptional, requireAdmin } = require('../middleware/auth');
const { postInput } = require('../validators/misc');
const { slugify } = require('../utils/slug');
const { HttpError, asyncHandler } = require('../utils/http');

router.get('/', authOptional, asyncHandler(async (req, res) => {
  const all = req.query.all && req.user?.role === 'admin';
  const { rows } = await query(
    `SELECT id, title, slug, excerpt, cover_url, is_published, created_at FROM posts
      ${all ? '' : 'WHERE is_published'} ORDER BY created_at DESC LIMIT 100`
  );
  res.json(rows);
}));

router.get('/:slug', authOptional, asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT * FROM posts WHERE slug = $1', [req.params.slug]);
  if (!rows[0] || (!rows[0].isPublished && req.user?.role !== 'admin')) throw new HttpError(404, 'Không tìm thấy bài viết');
  res.json(rows[0]);
}));

const params = (b, slug) => [b.title, slug, b.excerpt, b.content, b.coverUrl, b.isPublished];

router.post('/', requireAdmin, validate(postInput), asyncHandler(async (req, res) => {
  const { rows } = await query(
    'INSERT INTO posts (title, slug, excerpt, content, cover_url, is_published) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    params(req.body, req.body.slug || slugify(req.body.title))
  );
  res.status(201).json(rows[0]);
}));

router.put('/:id', requireAdmin, validate(postInput), asyncHandler(async (req, res) => {
  const { rows } = await query(
    'UPDATE posts SET title=$2, slug=COALESCE($3, slug), excerpt=$4, content=$5, cover_url=$6, is_published=$7 WHERE id=$1 RETURNING *',
    [Number(req.params.id), ...params(req.body, req.body.slug || null)]
  );
  if (!rows[0]) throw new HttpError(404, 'Không tìm thấy bài viết');
  res.json(rows[0]);
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const r = await query('DELETE FROM posts WHERE id = $1', [Number(req.params.id)]);
  if (!r.rowCount) throw new HttpError(404, 'Không tìm thấy bài viết');
  res.status(204).end();
}));

module.exports = router;
