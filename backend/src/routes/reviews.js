const router = require('express').Router();
const { query } = require('../db');
const { validate } = require('../middleware/validate');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { reviewInput, replyInput } = require('../validators/misc');
const { HttpError, asyncHandler } = require('../utils/http');

// is_verified: người viết đã có đơn hàng (không bị hủy/hoàn trả) chứa sản phẩm này
const VERIFIED = `EXISTS (SELECT 1 FROM orders o JOIN order_items i ON i.order_id = o.id JOIN product_variants v ON v.id = i.variant_id
                            WHERE o.user_id = r.user_id AND v.product_id = r.product_id AND o.status NOT IN ('cancelled', 'returned'))`;

router.get('/products/:productId/reviews', asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT r.id, r.rating, r.comment, r.created_at, r.admin_reply, r.replied_at, u.full_name, ${VERIFIED} AS is_verified
       FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.product_id = $1 ORDER BY r.created_at DESC LIMIT 50`,
    [Number(req.params.productId)]
  );
  res.json(rows);
}));

router.post('/products/:productId/reviews', requireAuth, validate(reviewInput), asyncHandler(async (req, res) => {
  const productId = Number(req.params.productId);
  const exists = await query('SELECT 1 FROM products WHERE id = $1 AND is_active', [productId]);
  if (!exists.rowCount) throw new HttpError(404, 'Không tìm thấy sản phẩm');
  try {
    const { rows } = await query(
      'INSERT INTO reviews (product_id, user_id, rating, comment) VALUES ($1,$2,$3,$4) RETURNING id, rating, comment, created_at',
      [productId, req.user.id, req.body.rating, req.body.comment]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === '23505') throw new HttpError(409, 'Bạn đã đánh giá sản phẩm này rồi');
    throw e;
  }
}));

// Quản trị: danh sách đánh giá (unreplied=1 chỉ lấy đánh giá chưa phản hồi), phản hồi, xóa
router.get('/reviews', requireAdmin, asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT r.id, r.rating, r.comment, r.created_at, r.admin_reply, r.replied_at, u.full_name, p.name AS product_name, p.slug AS product_slug,
            ${VERIFIED} AS is_verified
       FROM reviews r JOIN users u ON u.id = r.user_id JOIN products p ON p.id = r.product_id
      ${req.query.unreplied ? 'WHERE r.admin_reply IS NULL' : ''} ORDER BY r.created_at DESC LIMIT 200`
  );
  res.json(rows);
}));

router.patch('/reviews/:id/reply', requireAdmin, validate(replyInput), asyncHandler(async (req, res) => {
  const { rows } = await query(
    'UPDATE reviews SET admin_reply = $2, replied_at = CASE WHEN $2::text IS NULL THEN NULL ELSE now() END WHERE id = $1 RETURNING id, admin_reply, replied_at',
    [Number(req.params.id), req.body.reply]
  );
  if (!rows[0]) throw new HttpError(404, 'Không tìm thấy đánh giá');
  res.json(rows[0]);
}));

router.delete('/reviews/:id', requireAdmin, asyncHandler(async (req, res) => {
  const r = await query('DELETE FROM reviews WHERE id = $1', [Number(req.params.id)]);
  if (!r.rowCount) throw new HttpError(404, 'Không tìm thấy đánh giá');
  res.status(204).end();
}));

module.exports = router;
