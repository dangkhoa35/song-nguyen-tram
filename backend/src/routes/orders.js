const router = require('express').Router();
const { query, withTransaction } = require('../db');
const { validate } = require('../middleware/validate');
const { authOptional, requireAuth } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');
const { orderInput, trackQuery } = require('../validators/order');
const { createOrder, getOrderByCode, orderSelect } = require('../services/orders');
const { HttpError, asyncHandler } = require('../utils/http');

// Đặt hàng: khách vãng lai hoặc đã đăng nhập đều được.
router.post('/', authOptional, rateLimit({ max: 20 }), validate(orderInput), asyncHandler(async (req, res) => {
  res.status(201).json(await withTransaction((tx) => createOrder(tx, req.body, req.user)));
}));

// Tra cứu đơn bằng mã đơn + số điện thoại đặt hàng.
router.get('/track', rateLimit({ max: 20 }), validate(trackQuery, 'query'), asyncHandler(async (req, res) => {
  const order = await getOrderByCode({ query }, req.query.code);
  if (!order || order.phone !== req.query.phone) throw new HttpError(404, 'Không tìm thấy đơn hàng với thông tin đã nhập');
  res.json(order);
}));

router.get('/mine', requireAuth, asyncHandler(async (req, res) => {
  const { rows } = await query(`${orderSelect()} WHERE o.user_id = $1 ORDER BY o.created_at DESC LIMIT 100`, [req.user.id]);
  res.json(rows);
}));

module.exports = router;
