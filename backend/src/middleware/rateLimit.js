// Giới hạn tần suất đơn giản theo IP (bộ nhớ trong tiến trình). Đủ cho 1 instance.
function rateLimit({ windowMs = 60000, max = 20 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') return next();
    const now = Date.now();
    const arr = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
    arr.push(now);
    hits.set(req.ip, arr);
    if (arr.length > max) return res.status(429).json({ error: { message: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút' } });
    next();
  };
}
module.exports = { rateLimit };
