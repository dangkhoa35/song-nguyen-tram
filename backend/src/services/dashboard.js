const { query } = require('../db');

const TZ = 'Asia/Ho_Chi_Minh';
const LOST = "('cancelled', 'returned')";
// b: mốc đầu kỳ hiện tại và kỳ trước; ord: đơn hàng kèm giờ địa phương (lt)
const CTE = `WITH b AS (
    SELECT date_trunc('day', now() AT TIME ZONE $2) - ($1::int - 1) * interval '1 day' AS cur_start,
           date_trunc('day', now() AT TIME ZONE $2) - (2 * $1::int - 1) * interval '1 day' AS prev_start),
  ord AS (SELECT *, created_at AT TIME ZONE $2 AS lt FROM orders)`;

// % thay đổi so với kỳ trước. null = chưa có số liệu kỳ trước để so sánh.
function pctChange(current, previous) {
  if (!previous) return current ? null : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}
const kpi = (value, previous) => ({ value, previous, change: pctChange(value, previous) });

async function getDashboard(days = 30) {
  const q = (sql) => query(sql, [days, TZ]);
  const [summary, series, byStatus, byCategory, byPayment, topProducts, topCustomers, coupons, buyers,
    inventory, lowStock, products, pending, messages, reviews, couponAlerts, recent, accounts] = await Promise.all([
    q(`${CTE}
       SELECT COUNT(*) FILTER (WHERE lt >= b.cur_start)::int AS orders,
              COUNT(*) FILTER (WHERE lt >= b.prev_start AND lt < b.cur_start)::int AS prev_orders,
              COALESCE(SUM(total) FILTER (WHERE lt >= b.cur_start AND status NOT IN ${LOST}), 0)::float8 AS sales,
              COALESCE(SUM(total) FILTER (WHERE lt >= b.prev_start AND lt < b.cur_start AND status NOT IN ${LOST}), 0)::float8 AS prev_sales,
              COALESCE(SUM(total) FILTER (WHERE lt >= b.cur_start AND status = 'completed'), 0)::float8 AS completed_revenue,
              COALESCE(SUM(total) FILTER (WHERE lt >= b.prev_start AND lt < b.cur_start AND status = 'completed'), 0)::float8 AS prev_completed_revenue,
              COUNT(*) FILTER (WHERE lt >= b.cur_start AND status IN ${LOST})::int AS lost,
              COUNT(*) FILTER (WHERE lt >= b.prev_start AND lt < b.cur_start AND status IN ${LOST})::int AS prev_lost,
              COALESCE(SUM(discount) FILTER (WHERE lt >= b.cur_start AND status NOT IN ${LOST}), 0)::float8 AS discounts
         FROM ord, b WHERE lt >= b.prev_start`),
    q(`${CTE}, days AS (SELECT generate_series(b.cur_start, b.cur_start + ($1::int - 1) * interval '1 day', interval '1 day') AS d FROM b)
       SELECT to_char(days.d, 'YYYY-MM-DD') AS day,
              COUNT(ord.id) FILTER (WHERE ord.status NOT IN ${LOST})::int AS orders,
              COALESCE(SUM(ord.total) FILTER (WHERE ord.status NOT IN ${LOST}), 0)::float8 AS sales
         FROM days LEFT JOIN ord ON date_trunc('day', ord.lt) = days.d GROUP BY days.d ORDER BY days.d`),
    q(`${CTE} SELECT status, COUNT(*)::int AS count, COALESCE(SUM(total), 0)::float8 AS amount
         FROM ord, b WHERE lt >= b.cur_start GROUP BY status`),
    q(`${CTE} SELECT COALESCE(c.name, 'Khác') AS name, COALESCE(SUM(i.quantity * i.unit_price), 0)::float8 AS revenue, COALESCE(SUM(i.quantity), 0)::int AS qty
         FROM order_items i JOIN ord ON ord.id = i.order_id CROSS JOIN b
         LEFT JOIN product_variants v ON v.id = i.variant_id LEFT JOIN products p ON p.id = v.product_id LEFT JOIN categories c ON c.id = p.category_id
        WHERE ord.lt >= b.cur_start AND ord.status NOT IN ${LOST} GROUP BY 1 ORDER BY revenue DESC`),
    q(`${CTE} SELECT payment_method, COUNT(*)::int AS count, COALESCE(SUM(total), 0)::float8 AS amount
         FROM ord, b WHERE lt >= b.cur_start AND status NOT IN ${LOST} GROUP BY payment_method`),
    q(`${CTE} SELECT i.product_name, SUM(i.quantity)::int AS qty, SUM(i.quantity * i.unit_price)::float8 AS revenue
         FROM order_items i JOIN ord ON ord.id = i.order_id CROSS JOIN b
        WHERE ord.lt >= b.cur_start AND ord.status NOT IN ${LOST} GROUP BY i.product_name ORDER BY revenue DESC LIMIT 6`),
    q(`${CTE} SELECT phone, MAX(customer_name) AS name, COUNT(*)::int AS orders, SUM(total)::float8 AS spent
         FROM ord, b WHERE lt >= b.cur_start AND status NOT IN ${LOST} GROUP BY phone ORDER BY spent DESC LIMIT 5`),
    q(`${CTE} SELECT coupon_code AS code, COUNT(*)::int AS orders, SUM(discount)::float8 AS discount
         FROM ord, b WHERE lt >= b.cur_start AND status NOT IN ${LOST} AND coupon_code IS NOT NULL
        GROUP BY coupon_code ORDER BY discount DESC LIMIT 5`),
    // Khách mua hàng tính theo số điện thoại (gồm cả khách vãng lai)
    q(`${CTE} SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE t.first_lt >= b.cur_start)::int AS new_count,
              COUNT(*) FILTER (WHERE t.first_lt >= b.prev_start AND t.first_lt < b.cur_start)::int AS prev_new,
              COUNT(*) FILTER (WHERE t.valid_orders >= 2)::int AS repeat_count
         FROM (SELECT phone, MIN(lt) AS first_lt, COUNT(*) FILTER (WHERE status NOT IN ${LOST}) AS valid_orders FROM ord GROUP BY phone) t CROSS JOIN b`),
    query(`SELECT COALESCE(SUM(v.stock), 0)::int AS units, COALESCE(SUM(v.stock::bigint * v.price), 0)::float8 AS value,
                  COUNT(*) FILTER (WHERE v.stock = 0)::int AS out_count, COUNT(*) FILTER (WHERE v.stock BETWEEN 1 AND 5)::int AS low_count
             FROM product_variants v JOIN products p ON p.id = v.product_id WHERE p.is_active`),
    query(`SELECT p.name AS product_name, p.slug, v.label, v.stock FROM product_variants v JOIN products p ON p.id = v.product_id
            WHERE p.is_active AND v.stock <= 5 ORDER BY v.stock, p.name LIMIT 10`),
    query(`SELECT COUNT(*) FILTER (WHERE is_active)::int AS active, COUNT(*) FILTER (WHERE NOT is_active)::int AS hidden FROM products`),
    query(`SELECT COUNT(*) FILTER (WHERE status = 'pending')::int AS pending, MIN(created_at) FILTER (WHERE status = 'pending') AS oldest_pending,
                  COUNT(*) FILTER (WHERE status = 'confirmed')::int AS to_pack FROM orders`),
    query('SELECT COUNT(*)::int AS n FROM contact_messages WHERE NOT is_read'),
    query(`SELECT COUNT(*) FILTER (WHERE admin_reply IS NULL)::int AS unreplied,
                  COUNT(*) FILTER (WHERE rating <= 3 AND admin_reply IS NULL)::int AS low_unreplied FROM reviews`),
    query(`SELECT code, expires_at, used_count, max_uses FROM coupons
            WHERE is_active AND ((expires_at IS NOT NULL AND expires_at > now() AND expires_at < now() + interval '7 days')
               OR (max_uses IS NOT NULL AND used_count < max_uses AND used_count >= max_uses * 0.8))
            ORDER BY expires_at NULLS LAST LIMIT 5`),
    query('SELECT code, customer_name, total, status, payment_method, created_at FROM orders ORDER BY created_at DESC LIMIT 8'),
    query("SELECT COUNT(*)::int AS total FROM users WHERE role = 'customer'"),
  ]);

  const s = summary.rows[0];
  const valid = s.orders - s.lost;
  const prevValid = s.prevOrders - s.prevLost;
  const aov = valid ? Math.round(s.sales / valid) : 0;
  const prevAov = prevValid ? Math.round(s.prevSales / prevValid) : 0;
  const b = buyers.rows[0];
  const inv = inventory.rows[0];

  return {
    days,
    generatedAt: new Date().toISOString(),
    kpi: {
      sales: kpi(s.sales, s.prevSales),
      completedRevenue: kpi(s.completedRevenue, s.prevCompletedRevenue),
      orders: kpi(valid, prevValid),
      aov: kpi(aov, prevAov),
      lost: kpi(s.lost, s.prevLost),
      newBuyers: kpi(b.newCount, b.prevNew),
      discounts: s.discounts,
      lostRate: s.orders ? Math.round((s.lost / s.orders) * 1000) / 10 : 0,
      repeatRate: b.total ? Math.round((b.repeatCount / b.total) * 1000) / 10 : 0,
    },
    series: series.rows,
    byStatus: byStatus.rows,
    byCategory: byCategory.rows,
    byPayment: byPayment.rows,
    topProducts: topProducts.rows,
    topCustomers: topCustomers.rows,
    coupons: coupons.rows,
    buyers: { total: b.total, repeat: b.repeatCount, registeredAccounts: accounts.rows[0].total },
    inventory: { units: inv.units, value: inv.value, outCount: inv.outCount, lowCount: inv.lowCount,
      activeProducts: products.rows[0].active, hiddenProducts: products.rows[0].hidden, items: lowStock.rows },
    actions: {
      pendingOrders: pending.rows[0].pending, oldestPending: pending.rows[0].oldestPending, toPack: pending.rows[0].toPack,
      unreadMessages: messages.rows[0].n, unrepliedReviews: reviews.rows[0].unreplied, lowUnreplied: reviews.rows[0].lowUnreplied,
      couponAlerts: couponAlerts.rows,
    },
    recentOrders: recent.rows,
  };
}

module.exports = { getDashboard, pctChange };
