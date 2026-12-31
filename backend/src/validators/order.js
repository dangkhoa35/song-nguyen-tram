const { z } = require('zod');
const { phone, optionalEmail, optionalText, pageQuery } = require('./common');
const { STATUSES } = require('../services/orderStatus');

const orderInput = z.object({
  customerName: z.string().trim().min(2, 'Vui lòng nhập họ tên người nhận').max(100),
  phone,
  email: optionalEmail,
  address: z.string().trim().min(10, 'Vui lòng nhập địa chỉ đầy đủ (số nhà, đường, phường/xã, tỉnh/thành)').max(300),
  note: optionalText(500),
  paymentMethod: z.enum(['cod', 'bank_transfer'], { errorMap: () => ({ message: 'Phương thức thanh toán không hợp lệ' }) }),
  couponCode: z.string().trim().max(40).optional().transform((v) => v || null),
  isGift: z.boolean().default(false),
  giftMessage: optionalText(300),
  items: z.array(z.object({
    variantId: z.number().int().positive(),
    quantity: z.number().int().min(1, 'Số lượng tối thiểu là 1').max(99, 'Số lượng tối đa mỗi sản phẩm là 99'),
  })).min(1, 'Giỏ hàng đang trống').max(50),
});

const trackQuery = z.object({ code: z.string().trim().toUpperCase().min(4), phone });
const statusInput = z.object({ status: z.enum(STATUSES) });
const adminOrderQuery = z.object({
  ...pageQuery,
  status: z.enum(STATUSES).optional(),
  q: z.string().trim().max(100).optional(),
});

module.exports = { orderInput, trackQuery, statusInput, adminOrderQuery };
