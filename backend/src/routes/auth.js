const router = require('express').Router();
const config = require('../config');
const { query } = require('../db');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { rateLimit } = require('../middleware/rateLimit');
const { registerInput, loginInput, profileInput } = require('../validators/auth');
const { hashPassword, verifyPassword } = require('../services/password');
const { sign } = require('../services/token');
const { HttpError, asyncHandler } = require('../utils/http');

const issue = (u) => sign({ sub: u.id, role: u.role, email: u.email }, config.jwtSecret, config.jwtExpiresSec);
const publicUser = (u) => ({ id: u.id, email: u.email, fullName: u.fullName, phone: u.phone, role: u.role });

router.post('/register', rateLimit({ max: 10 }), validate(registerInput), asyncHandler(async (req, res) => {
  const { email, password, fullName, phone } = req.body;
  const dup = await query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (dup.rowCount) throw new HttpError(409, 'Email này đã được đăng ký');
  const { rows } = await query(
    'INSERT INTO users (email, password_hash, full_name, phone) VALUES ($1,$2,$3,$4) RETURNING id, email, full_name, phone, role',
    [email, hashPassword(password), fullName, phone || null]
  );
  res.status(201).json({ token: issue(rows[0]), user: publicUser(rows[0]) });
}));

router.post('/login', rateLimit({ max: 15 }), validate(loginInput), asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [req.body.email]);
  if (!rows[0] || !verifyPassword(req.body.password, rows[0].passwordHash)) throw new HttpError(401, 'Email hoặc mật khẩu không đúng');
  res.json({ token: issue(rows[0]), user: publicUser(rows[0]) });
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const { rows } = await query('SELECT id, email, full_name, phone, role FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0]) throw new HttpError(401, 'Tài khoản không còn tồn tại');
  res.json(publicUser(rows[0]));
}));

router.patch('/me', requireAuth, validate(profileInput), asyncHandler(async (req, res) => {
  const { rows } = await query(
    'UPDATE users SET full_name = $2, phone = $3 WHERE id = $1 RETURNING id, email, full_name, phone, role',
    [req.user.id, req.body.fullName, req.body.phone || null]
  );
  res.json(publicUser(rows[0]));
}));

module.exports = router;
