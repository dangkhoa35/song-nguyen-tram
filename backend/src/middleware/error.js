const notFound = (req, res) => res.status(404).json({ error: { message: 'Không tìm thấy đường dẫn' } });

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.status) return res.status(err.status).json({ error: { message: err.message, details: err.details } });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: { message: 'Dữ liệu gửi lên không phải JSON hợp lệ' } });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: { message: 'Dữ liệu gửi lên quá lớn' } });
  if (err.code === '23505') return res.status(409).json({ error: { message: 'Dữ liệu bị trùng (email, slug hoặc mã đã tồn tại)' } });
  if (err.code === '23503') return res.status(409).json({ error: { message: 'Dữ liệu đang được liên kết với mục khác' } });
  console.error(err);
  res.status(500).json({ error: { message: 'Lỗi hệ thống, vui lòng thử lại sau' } });
}
module.exports = { notFound, errorHandler };
