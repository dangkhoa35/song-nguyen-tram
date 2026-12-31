const { z } = require('zod');
const { optionalText } = require('./common');

const variantInput = z.object({
  id: z.number().int().positive().optional(),
  label: z.string().trim().min(1, 'Biến thể cần có tên').max(100),
  sku: z.string().trim().max(60).optional().transform((v) => v || null),
  price: z.coerce.number().int('Giá phải là số nguyên').min(0, 'Giá không được âm'),
  comparePrice: z.coerce.number().int().min(0).nullable().optional().transform((v) => v || null),
  stock: z.coerce.number().int().min(0, 'Tồn kho không được âm').default(0),
}).refine((v) => !v.comparePrice || v.comparePrice > v.price, { message: 'Giá gốc phải lớn hơn giá bán', path: ['comparePrice'] });

const attributeInput = z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(300) });
const slugInput = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang').optional().or(z.literal('').transform(() => undefined));
const flag = z.enum(['true', '1']).optional().transform((v) => !!v);

const productInput = z.object({
  name: z.string().trim().min(2, 'Vui lòng nhập tên sản phẩm').max(200),
  slug: slugInput,
  categoryId: z.number().int().positive().nullable().optional().transform((v) => v ?? null),
  summary: optionalText(500),
  description: optionalText(20000),
  origin: optionalText(200),
  imageUrl: optionalText(1000),
  images: z.array(z.string().trim().min(1).max(1000)).max(10).default([]),
  collection: optionalText(100),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  attributes: z.array(attributeInput).max(20).default([]),
  isFeatured: z.boolean().default(false),
  certificateUrl: optionalText(1000),
  videoUrl: optionalText(1000),
  isActive: z.boolean().default(true),
  variants: z.array(variantInput).min(1, 'Sản phẩm cần ít nhất một biến thể').max(30),
});

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().optional(),
  collection: z.string().trim().max(100).optional(),
  tag: z.string().trim().max(40).optional(),
  ids: z.string().regex(/^\d+(,\d+){0,59}$/).optional().transform((v) => (v ? v.split(',').map(Number) : undefined)),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  sort: z.enum(['newest', 'bestseller', 'price_asc', 'price_desc', 'name']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(12),
  inStock: flag,
  featured: flag,
  includeInactive: flag,
});

const categoryInput = z.object({
  name: z.string().trim().min(2).max(100),
  slug: slugInput,
  description: optionalText(500),
  sortOrder: z.coerce.number().int().default(0),
});

module.exports = { productInput, listQuery, categoryInput, variantInput };
