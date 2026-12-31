const router = require('express').Router();
const { query } = require('../db');
const { validate } = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');
const { couponInput, couponCheck } = require('../validators/misc');
const { checkCoupon } = require('../services/pricing');
const { HttpError, asyncHandler } = require('../utils/http');

router.post('/validate', rateLimit({ max: 30 }), validate(couponCheck), asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT * FROM coupons WHERE code = $1', [req.body.code.toUpperCase()]);
  const r = checkCoupon(rows[0], req.body.subtotal);
  if (!r.ok) throw new HttpError(400, r.reason);
  res.json({ code: rows[0].code, discount: r.discount });
}));

// Ưu đãi công khai (hiển thị ở trang Ưu đãi)
router.get('/public', asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT code, description, discount_type, discount_value, min_order, expires_at FROM coupons
      WHERE is_active AND is_public AND (expires_at IS NULL OR expires_at > now()) AND (max_uses IS NULL OR used_count < max_uses)
      ORDER BY id DESC`
  );
  res.json(rows);
}));

router.get('/', requireAdmin, asyncHandler(async (req, res) => {
  res.json((await query('SELECT * FROM coupons ORDER BY id DESC')).rows);
}));

const params = (b) => [b.code, b.discountType, b.discountValue, b.minOrder, b.maxUses, b.expiresAt, b.isActive, b.description, b.isPublic];

router.post('/', requireAdmin, validate(couponInput), asyncHandler(async (req, res) => {
  const { rows } = await query(
    `INSERT INTO coupons (code, discount_type, discount_value, min_order, max_uses, expires_at, is_active, description, is_public)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    params(req.body)
  );
  res.status(201).json(rows[0]);
}));

router.put('/:id', requireAdmin, validate(couponInput), asyncHandler(async (req, res) => {
  const { rows } = await query(
    `UPDATE coupons SET code=$2, discount_type=$3, discount_value=$4, min_order=$5, max_uses=$6, expires_at=$7, is_active=$8,
            description=$9, is_public=$10 WHERE id=$1 RETURNING *`,
    [Number(req.params.id), ...params(req.body)]
  );
  if (!rows[0]) throw new HttpError(404, 'Không tìm thấy mã giảm giá');
  res.json(rows[0]);
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const r = await query('DELETE FROM coupons WHERE id = $1', [Number(req.params.id)]);
  if (!r.rowCount) throw new HttpError(404, 'Không tìm thấy mã giảm giá');
  res.status(204).end();
}));

module.exports = router;
