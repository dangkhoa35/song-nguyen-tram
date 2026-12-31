const config = require('../config');
const { verify } = require('../services/token');
const { HttpError } = require('../utils/http');

function readUser(req) {
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  const p = m && verify(m[1], config.jwtSecret);
  return p ? { id: p.sub, role: p.role, email: p.email } : null;
}

const authOptional = (req, res, next) => { req.user = readUser(req); next(); };
const requireAuth = (req, res, next) => {
  req.user = readUser(req);
  next(req.user ? undefined : new HttpError(401, 'Bạn cần đăng nhập để thực hiện thao tác này'));
};
const requireAdmin = (req, res, next) => {
  req.user = readUser(req);
  if (!req.user) return next(new HttpError(401, 'Bạn cần đăng nhập để thực hiện thao tác này'));
  next(req.user.role === 'admin' ? undefined : new HttpError(403, 'Bạn không có quyền thực hiện thao tác này'));
};
module.exports = { authOptional, requireAuth, requireAdmin };
