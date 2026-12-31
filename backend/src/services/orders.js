const crypto = require('node:crypto');
const config = require('../config');
const { HttpError } = require('../utils/http');
const { checkCoupon, calcShipping, calcTotals } = require('./pricing');

const orderSelect = (extraCols = '') => `
  SELECT o.*${extraCols ? `, ${extraCols}` : ''},
    COALESCE((SELECT json_agg(json_build_object('variantId', i.variant_id, 'productName', i.product_name,
      'variantLabel', i.variant_label, 'unitPrice', i.unit_price, 'quantity', i.quantity) ORDER BY i.id)
      FROM order_items i WHERE i.order_id = o.id), '[]'::json) AS items
  FROM orders o`;

async function getOrderByCode(tx, code) {
  const { rows } = await tx.query(`${orderSelect()} WHERE o.code = $1`, [code]);
  return rows[0] || null;
}

function newOrderCode(now = new Date()) {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '');
  const rand = crypto.randomInt(0, 36 ** 4).toString(36).toUpperCase().padStart(4, '0');
  return `SNT${d}${rand}`;
}

// Chạy trong transaction: khóa dòng tồn kho, kiểm tra, trừ kho, ghi đơn.
async function createOrder(tx, input, user) {
  const wanted = new Map();
  for (const it of input.items) wanted.set(it.variantId, (wanted.get(it.variantId) || 0) + it.quantity);
  const ids = [...wanted.keys()];

  const { rows: variants } = await tx.query(
    `SELECT v.id, v.label, v.price, v.stock, p.name AS product_name, p.is_active
       FROM product_variants v JOIN products p ON p.id = v.product_id
      WHERE v.id = ANY($1::int[]) ORDER BY v.id FOR UPDATE OF v`,
    [ids]
  );
  if (variants.length !== ids.length) throw new HttpError(404, 'Có sản phẩm trong giỏ hàng không còn tồn tại');

  let subtotal = 0;
  for (const v of variants) {
    const qty = wanted.get(v.id);
    if (!v.isActive) throw new HttpError(409, `${v.productName} hiện không còn bán`);
    if (v.stock < qty) throw new HttpError(409, `${v.productName} (${v.label}) chỉ còn ${v.stock} sản phẩm`);
    subtotal += v.price * qty;
  }

  let discount = 0;
  let couponCode = null;
  if (input.couponCode) {
    const { rows } = await tx.query('SELECT * FROM coupons WHERE code = $1 FOR UPDATE', [input.couponCode.toUpperCase()]);
    const r = checkCoupon(rows[0], subtotal);
    if (!r.ok) throw new HttpError(400, r.reason);
    discount = r.discount;
    couponCode = rows[0].code;
    await tx.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [rows[0].id]);
  }

  const shippingFee = calcShipping(subtotal - discount, config);
  const total = calcTotals(subtotal, discount, shippingFee);
  const code = newOrderCode();

  const { rows: created } = await tx.query(
    `INSERT INTO orders (code, user_id, customer_name, phone, email, address, note, payment_method,
                         subtotal, discount, shipping_fee, total, coupon_code, is_gift, gift_message)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id`,
    [code, user?.id || null, input.customerName, input.phone, input.email, input.address, input.note,
     input.paymentMethod, subtotal, discount, shippingFee, total, couponCode, input.isGift, input.isGift ? input.giftMessage : null]
  );
  for (const v of variants) {
    const qty = wanted.get(v.id);
    await tx.query(
      'INSERT INTO order_items (order_id, variant_id, product_name, variant_label, unit_price, quantity) VALUES ($1,$2,$3,$4,$5,$6)',
      [created[0].id, v.id, v.productName, v.label, v.price, qty]
    );
    await tx.query('UPDATE product_variants SET stock = stock - $2 WHERE id = $1', [v.id, qty]);
  }
  return getOrderByCode(tx, code);
}

module.exports = { orderSelect, getOrderByCode, createOrder, newOrderCode };
