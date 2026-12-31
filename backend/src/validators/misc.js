const { z } = require('zod');
const { phone, email, optionalText } = require('./common');

const couponInput = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,40}$/, 'Mã gồm 3-40 ký tự chữ, số, gạch ngang hoặc gạch dưới'),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.coerce.number().int().min(1, 'Giá trị giảm phải lớn hơn 0'),
  minOrder: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().min(1).nullable().optional().transform((v) => v ?? null),
  expiresAt: z.string().datetime({ offset: true }).nullable().optional().or(z.literal('').transform(() => null)).transform((v) => v ?? null),
  isActive: z.boolean().default(true),
  description: optionalText(300),
  isPublic: z.boolean().default(false),
}).refine((c) => c.discountType !== 'percent' || c.discountValue <= 100, { message: 'Giảm theo % không được vượt quá 100', path: ['discountValue'] });

const couponCheck = z.object({ code: z.string().trim().min(1, 'Vui lòng nhập mã'), subtotal: z.coerce.number().int().min(0) });
const reviewInput = z.object({ rating: z.number().int().min(1, 'Chọn từ 1 đến 5 sao').max(5), comment: optionalText(1000) });
const postInput = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).optional().or(z.literal('').transform(() => undefined)),
  excerpt: optionalText(500),
  content: z.string().trim().min(1, 'Vui lòng nhập nội dung').max(50000),
  coverUrl: optionalText(1000),
  isPublished: z.boolean().default(true),
});
const contactInput = z.object({
  topic: z.enum(['lien-he', 'dai-ly', 'bao-hanh']).default('lien-he'),
  name: z.string().trim().min(2, 'Vui lòng nhập họ tên').max(100),
  phone: phone.optional().or(z.literal('').transform(() => undefined)),
  email: email.optional().or(z.literal('').transform(() => undefined)),
  message: z.string().trim().min(10, 'Nội dung cần ít nhất 10 ký tự').max(2000),
}).refine((c) => c.phone || c.email, { message: 'Vui lòng để lại số điện thoại hoặc email', path: ['phone'] });

const replyInput = z.object({ reply: z.string().trim().max(1000).transform((v) => v || null) });
const dashboardQuery = z.object({
  days: z.coerce.number().int().refine((n) => [7, 30, 90].includes(n), 'days phải là 7, 30 hoặc 90').default(30),
});

module.exports = { couponInput, couponCheck, reviewInput, postInput, contactInput, replyInput, dashboardQuery };
