const { z } = require('zod');

const phone = z.string().trim()
  .transform((v) => v.replace(/[\s.-]/g, ''))
  .pipe(z.string().regex(/^(0|\+84)\d{9,10}$/, 'Số điện thoại không hợp lệ'));
const email = z.string().trim().toLowerCase().email('Email không hợp lệ');
const optionalEmail = z.union([email, z.literal('')]).optional().transform((v) => v || null);
const optionalText = (max = 5000) => z.string().trim().max(max).optional().transform((v) => v || null);
const id = z.coerce.number().int().positive();
const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

module.exports = { phone, email, optionalEmail, optionalText, id, pageQuery };
