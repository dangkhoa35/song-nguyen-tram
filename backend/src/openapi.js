// Đặc tả OpenAPI 3 sinh từ danh sách endpoint dưới đây. Mô tả chi tiết: docs/diagrams/api-contract.md
const A = { none: [], user: [{ bearerAuth: [] }], admin: [{ bearerAuth: [] }] };

// [method, path, tag, tóm tắt, quyền, ví dụ body (nếu có)]
const endpoints = [
  ['get', '/api/health', 'Hệ thống', 'Kiểm tra API (thêm ?db=1 để kiểm tra DB)', 'none'],
  ['get', '/api/config/public', 'Hệ thống', 'Thông tin cửa hàng, phí ship, tài khoản ngân hàng', 'none'],
  ['post', '/api/auth/register', 'Tài khoản', 'Đăng ký', 'none', { email: 'khach@example.com', password: 'matkhau123', fullName: 'Nguyễn Văn A', phone: '0901234567' }],
  ['post', '/api/auth/login', 'Tài khoản', 'Đăng nhập, trả về token', 'none', { email: 'khach@example.com', password: 'matkhau123' }],
  ['get', '/api/auth/me', 'Tài khoản', 'Thông tin tài khoản hiện tại', 'user'],
  ['patch', '/api/auth/me', 'Tài khoản', 'Cập nhật họ tên, số điện thoại', 'user', { fullName: 'Nguyễn Văn A', phone: '0901234567' }],
  ['get', '/api/categories', 'Danh mục', 'Danh sách danh mục', 'none'],
  ['post', '/api/categories', 'Danh mục', 'Tạo danh mục', 'admin', { name: 'Nhang trầm', description: '', sortOrder: 1 }],
  ['put', '/api/categories/{id}', 'Danh mục', 'Sửa danh mục', 'admin', { name: 'Nhang trầm', sortOrder: 1 }],
  ['delete', '/api/categories/{id}', 'Danh mục', 'Xóa danh mục', 'admin'],
  ['get', '/api/products', 'Sản phẩm', 'Danh sách: q, category, minPrice, maxPrice, sort, page, limit, inStock', 'none'],
  ['get', '/api/products/{key}', 'Sản phẩm', 'Chi tiết sản phẩm theo slug', 'none'],
  ['post', '/api/products', 'Sản phẩm', 'Tạo sản phẩm kèm biến thể', 'admin', { name: 'Nhang trầm', categoryId: 1, isActive: true, variants: [{ label: 'Hộp 100g', price: 180000, stock: 50 }] }],
  ['put', '/api/products/{key}', 'Sản phẩm', 'Sửa sản phẩm theo id (đồng bộ biến thể)', 'admin', { name: 'Nhang trầm', variants: [{ id: 1, label: 'Hộp 100g', price: 180000, stock: 50 }] }],
  ['delete', '/api/products/{key}', 'Sản phẩm', 'Xóa sản phẩm theo id', 'admin'],
  ['post', '/api/products/import', 'Sản phẩm', 'Nhập sản phẩm từ CSV (Content-Type: text/csv)', 'admin'],
  ['get', '/api/products/{key}/reviews', 'Đánh giá', 'Đánh giá của sản phẩm (key = id)', 'none'],
  ['post', '/api/products/{key}/reviews', 'Đánh giá', 'Gửi đánh giá (key = id)', 'user', { rating: 5, comment: 'Hương thơm dịu' }],
  ['delete', '/api/reviews/{key}', 'Đánh giá', 'Xóa đánh giá', 'admin'],
  ['post', '/api/orders', 'Đơn hàng', 'Đặt hàng (khách vãng lai hoặc đã đăng nhập)', 'none', {
    customerName: 'Nguyễn Văn A', phone: '0901234567', email: '', address: '12 Trần Phú, Lộc Thọ, Nha Trang, Khánh Hòa',
    paymentMethod: 'cod', couponCode: '', items: [{ variantId: 1, quantity: 2 }] }],
  ['get', '/api/orders/track', 'Đơn hàng', 'Tra cứu đơn: ?code=...&phone=...', 'none'],
  ['get', '/api/orders/mine', 'Đơn hàng', 'Đơn hàng của tôi', 'user'],
  ['post', '/api/coupons/validate', 'Mã giảm giá', 'Kiểm tra mã giảm giá', 'none', { code: 'WELCOME10', subtotal: 500000 }],
  ['get', '/api/coupons', 'Mã giảm giá', 'Danh sách mã', 'admin'],
  ['post', '/api/coupons', 'Mã giảm giá', 'Tạo mã', 'admin', { code: 'GIAM50K', discountType: 'fixed', discountValue: 50000, minOrder: 500000 }],
  ['put', '/api/coupons/{key}', 'Mã giảm giá', 'Sửa mã', 'admin', { code: 'GIAM50K', discountType: 'fixed', discountValue: 50000 }],
  ['delete', '/api/coupons/{key}', 'Mã giảm giá', 'Xóa mã', 'admin'],
  ['get', '/api/posts', 'Kiến thức', 'Danh sách bài viết (admin thêm ?all=1)', 'none'],
  ['get', '/api/posts/{key}', 'Kiến thức', 'Chi tiết bài viết theo slug', 'none'],
  ['post', '/api/posts', 'Kiến thức', 'Tạo bài viết', 'admin', { title: 'Cách xông trầm', content: 'Nội dung...', isPublished: true }],
  ['put', '/api/posts/{key}', 'Kiến thức', 'Sửa bài viết theo id', 'admin', { title: 'Cách xông trầm', content: 'Nội dung...' }],
  ['delete', '/api/posts/{key}', 'Kiến thức', 'Xóa bài viết theo id', 'admin'],
  ['post', '/api/contact', 'Liên hệ', 'Gửi tin nhắn liên hệ', 'none', { name: 'Nguyễn Văn A', phone: '0901234567', message: 'Cho mình hỏi về trầm miếng.' }],
  ['get', '/api/contact', 'Liên hệ', 'Danh sách tin nhắn', 'admin'],
  ['patch', '/api/contact/{key}/read', 'Liên hệ', 'Đánh dấu đã đọc', 'admin'],
  ['get', '/api/admin/stats', 'Quản trị', 'Thống kê doanh thu, đơn hàng, tồn kho thấp', 'admin'],
  ['get', '/api/admin/orders', 'Quản trị', 'Danh sách đơn: status, q, page, limit', 'admin'],
  ['patch', '/api/admin/orders/{code}/status', 'Quản trị', 'Đổi trạng thái đơn (hủy/hoàn trả sẽ cộng lại tồn kho)', 'admin', { status: 'confirmed' }],
  ['get', '/api/products/meta/facets', 'Sản phẩm', 'Bộ sưu tập và thẻ (tag) đang có', 'none'],
  ['get', '/api/coupons/public', 'Mã giảm giá', 'Ưu đãi công khai (trang Ưu đãi)', 'none'],
  ['get', '/api/reviews', 'Đánh giá', 'Danh sách đánh giá (?unreplied=1 chỉ lấy chưa phản hồi)', 'admin'],
  ['patch', '/api/reviews/{key}/reply', 'Đánh giá', 'Phản hồi đánh giá (reply rỗng để xóa phản hồi)', 'admin', { reply: 'Cảm ơn bạn đã ủng hộ cửa hàng.' }],
  ['get', '/api/admin/dashboard', 'Quản trị', 'Số liệu dashboard: ?days=7|30|90', 'admin'],
];

const paths = {};
for (const [method, path, tag, summary, auth, example] of endpoints) {
  const params = [...path.matchAll(/\{(\w+)\}/g)].map((m) => ({ name: m[1], in: 'path', required: true, schema: { type: 'string' } }));
  const op = {
    tags: [tag], summary, security: A[auth], parameters: params,
    responses: { 200: { description: 'Thành công' }, 400: { description: 'Dữ liệu không hợp lệ' }, 401: { description: 'Chưa đăng nhập' } },
  };
  if (example) op.requestBody = { content: { 'application/json': { schema: { type: 'object', example } } } };
  if (path === '/api/products/import') op.requestBody = { content: { 'text/csv': { schema: { type: 'string' } } } };
  (paths[path] ||= {})[method] = op;
}

module.exports = {
  openapi: '3.0.3',
  info: { title: 'Song Nguyên Trầm API', version: '1.0.0', description: 'API cho website bán trầm hương Song Nguyên Trầm. Bấm Authorize và dán token (từ /api/auth/login) để thử các endpoint cần đăng nhập.' },
  servers: [{ url: '/' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths,
};
