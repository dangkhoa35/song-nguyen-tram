const { HttpError } = require('../utils/http');

const validate = (schema, source = 'body') => (req, res, next) => {
  const r = schema.safeParse(req[source]);
  if (!r.success) {
    const details = r.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new HttpError(400, details[0]?.message || 'Dữ liệu không hợp lệ', details));
  }
  req[source] = r.data;
  next();
};
module.exports = { validate };
