const router = require('express').Router();
const { query } = require('../db');
const { validate } = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');
const { contactInput } = require('../validators/misc');
const { HttpError, asyncHandler } = require('../utils/http');

router.post('/', rateLimit({ max: 5, windowMs: 10 * 60 * 1000 }), validate(contactInput), asyncHandler(async (req, res) => {
  const b = req.body;
  await query('INSERT INTO contact_messages (name, phone, email, message, topic) VALUES ($1,$2,$3,$4,$5)', [b.name, b.phone || null, b.email || null, b.message, b.topic]);
  res.status(201).json({ ok: true });
}));

router.get('/', requireAdmin, asyncHandler(async (req, res) => {
  res.json((await query('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200')).rows);
}));

router.patch('/:id/read', requireAdmin, asyncHandler(async (req, res) => {
  const r = await query('UPDATE contact_messages SET is_read = true WHERE id = $1', [Number(req.params.id)]);
  if (!r.rowCount) throw new HttpError(404, 'Không tìm thấy tin nhắn');
  res.json({ ok: true });
}));

module.exports = router;
