const router = require('express').Router();
const { query, withTransaction } = require('../db');
const { validate } = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { adminOrderQuery, statusInput } = require('../validators/order');
const { dashboardQuery } = require('../validators/misc');
const { getDashboard } = require('../services/dashboard');
const { orderSelect, getOrderByCode } = require('../services/orders');
const { NEXT, canTransition, restocks } = require('../services/orderStatus');
const { HttpError, asyncHandler } = require('../utils/http');

router.use(requireAdmin);

router.get('/dashboard', validate(dashboardQuery, 'query'), asyncHandler(async (req, res) => {
  res.json(await getDashboard(req.query.days));
}));

router.get('/stats', asyncHandler(async (req, res) => {
  const [totals, byStatus, lowStock, top, customers] = await Promise.all([
    query(`SELECT COUNT(*)::int AS order_count,
                  COALESCE(SUM(total) FILTER (WHERE status = 'completed'), 0)::float8 AS revenue,
                  COALESCE(SUM(total) FILTER (WHERE status IN ('pending','confirmed','packing','shipping')), 0)::float8 AS pending_revenue
             FROM orders`),
    query('SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status'),
    query(`SELECT p.name AS product_name, v.label, v.stock FROM product_variants v JOIN products p ON p.id = v.product_id
            WHERE p.is_active AND v.stock <= 5 ORDER BY v.stock, p.name LIMIT 10`),
    query(`SELECT i.product_name, SUM(i.quantity)::int AS sold FROM order_items i JOIN orders o ON o.id = i.order_id
            WHERE o.status NOT IN ('cancelled','returned') GROUP BY i.product_name ORDER BY sold DESC LIMIT 5`),
    query("SELECT COUNT(*)::int AS count FROM users WHERE role = 'customer'"),
  ]);
  res.json({
    ...totals.rows[0],
    customerCount: customers.rows[0].count,
    byStatus: Object.fromEntries(byStatus.rows.map((r) => [r.status, r.count])),
    lowStock: lowStock.rows,
    topProducts: top.rows,
  });
}));

router.get('/orders', validate(adminOrderQuery, 'query'), asyncHandler(async (req, res) => {
  const q = req.query;
  const params = [];
  const add = (v) => { params.push(v); return `$${params.length}`; };
  const where = [];
  if (q.status) where.push(`o.status = ${add(q.status)}`);
  if (q.q) {
    const p = add(`%${q.q}%`);
    where.push(`(o.code ILIKE ${p} OR o.customer_name ILIKE ${p} OR o.phone ILIKE ${p})`);
  }
  const limit = add(q.limit);
  const offset = add((q.page - 1) * q.limit);
  const { rows } = await query(
    `${orderSelect('COUNT(*) OVER()::int AS total_count')} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY o.created_at DESC LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  res.json({
    items: rows.map(({ totalCount, ...o }) => ({ ...o, nextStatuses: NEXT[o.status] })),
    total: rows[0]?.totalCount ?? 0, page: q.page, limit: q.limit,
  });
}));

router.patch('/orders/:code/status', validate(statusInput), asyncHandler(async (req, res) => {
  const order = await withTransaction(async (tx) => {
    const { rows } = await tx.query('SELECT id, status FROM orders WHERE code = $1 FOR UPDATE', [req.params.code]);
    if (!rows[0]) throw new HttpError(404, 'Không tìm thấy đơn hàng');
    const to = req.body.status;
    if (!canTransition(rows[0].status, to)) throw new HttpError(400, 'Không thể chuyển đơn hàng sang trạng thái này');
    if (restocks(to)) {
      await tx.query(
        'UPDATE product_variants v SET stock = v.stock + i.quantity FROM order_items i WHERE i.order_id = $1 AND i.variant_id = v.id',
        [rows[0].id]
      );
    }
    await tx.query('UPDATE orders SET status = $2, updated_at = now() WHERE id = $1', [rows[0].id, to]);
    return getOrderByCode(tx, req.params.code);
  });
  res.json({ ...order, nextStatuses: NEXT[order.status] });
}));

module.exports = router;
