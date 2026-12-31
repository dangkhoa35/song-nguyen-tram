# Hợp đồng API - Song Nguyên Trầm

Tài liệu mô tả quy ước chung và toàn bộ endpoint của API. Bản tương tác (thử gọi trực tiếp) có tại **Swagger UI**: `http://localhost:3000/api/docs`. Đặc tả OpenAPI dạng JSON: `/api/openapi.json`.

## 1. Quy ước chung

| Mục | Quy ước |
|---|---|
| Base URL | `/api` (qua nginx: `http://localhost:8080/api`; gọi thẳng: `http://localhost:3000/api`) |
| Định dạng | JSON, UTF-8. Riêng nhập CSV dùng `Content-Type: text/csv` |
| Tên trường | `camelCase` cho cả request và response |
| Tiền tệ | VND, số nguyên |
| Thời gian | ISO 8601 (UTC) |
| Xác thực | Header `Authorization: Bearer <token>`, lấy từ `POST /api/auth/login`. Token sống 7 ngày |
| Phân quyền | `none` công khai, `user` cần đăng nhập, `admin` chỉ quản trị |
| Phân trang | `page` (từ 1), `limit`. Phản hồi: `{ items, total, page, limit }` |

**Định dạng lỗi** (mọi mã 4xx/5xx):

```json
{ "error": { "message": "Thông báo hiển thị được cho người dùng", "details": [{ "field": "phone", "message": "Số điện thoại không hợp lệ" }] } }
```

`details` chỉ có khi lỗi kiểm tra dữ liệu (400). Mã thường gặp: `400` dữ liệu sai, `401` chưa đăng nhập, `403` không đủ quyền, `404` không tìm thấy, `409` trùng dữ liệu hoặc hết hàng, `413` dữ liệu quá lớn, `429` thao tác quá nhanh, `500` lỗi hệ thống.

## 2. Danh sách endpoint

### Hệ thống
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/health` | none | Kiểm tra API. Thêm `?db=1` để kiểm tra kết nối DB |
| GET | `/api/config/public` | none | Thông tin cửa hàng, ngưỡng miễn phí ship, phí ship, tài khoản ngân hàng |

### Tài khoản
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/auth/register` | none | `{ email, password (>=8), fullName, phone? }` → `{ token, user }` |
| POST | `/api/auth/login` | none | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | user | Thông tin tài khoản |
| PATCH | `/api/auth/me` | user | Cập nhật `{ fullName, phone? }` |

### Danh mục
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/categories` | none | Danh sách kèm `productCount` |
| POST | `/api/categories` | admin | `{ name, slug?, description?, sortOrder? }` |
| PUT | `/api/categories/:id` | admin | Sửa |
| DELETE | `/api/categories/:id` | admin | Xóa (sản phẩm chuyển thành chưa phân loại) |

### Sản phẩm
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/products` | none | Query: `q` (tìm không dấu), `category` (slug), `minPrice`, `maxPrice`, `sort` (`newest`, `price_asc`, `price_desc`, `name`), `collection`, `tag`, `ids` (danh sách id ngăn cách bằng dấu phẩy), `featured`, `inStock`, `page`, `limit` (tối đa 60). `sort` có thêm `bestseller`. Mỗi sản phẩm trả `comparePrice`, `soldCount`, `isFeatured`, `collection`, `tags`. `includeInactive=1` chỉ có tác dụng với admin |
| GET | `/api/products/meta/facets` | none | Danh sách bộ sưu tập và thẻ (tag) đang có, dùng cho menu và bộ lọc |
| GET | `/api/products/:slug` | none | Chi tiết, kèm `variants`, `attributes`, `soldCount` và `rating` (gồm `dist`: số đánh giá theo từng mức sao) |
| POST | `/api/products` | admin | Tạo kèm biến thể |
| PUT | `/api/products/:id` | admin | Sửa; đồng bộ biến thể: có `id` thì cập nhật, không có `id` thì thêm, biến thể không gửi lên thì bị xóa |
| DELETE | `/api/products/:id` | admin | Xóa (đơn cũ giữ nguyên bản chụp tên và giá) |
| POST | `/api/products/import` | admin | Nhập CSV, cột: `name, slug, category_slug, summary, description, origin, image_url, variant_label, price, stock, sku`. Nhiều dòng cùng slug/tên là nhiều biến thể. Trả `{ imported, errors: [{ line, message }] }` |

Body tạo/sửa sản phẩm:

```json
{
  "name": "Nhang trầm cuốn 20cm", "slug": "nhang-tram-cuon-20cm", "categoryId": 2,
  "summary": "...", "description": "...", "origin": "Khánh Hòa",
  "imageUrl": "https://...", "images": [], "isActive": true,
  "collection": "Thanh Tịnh", "tags": ["Thờ cúng", "Xông phòng"], "isFeatured": true,
  "attributes": [{ "label": "Chất liệu", "value": "Bột trầm" }],
  "certificateUrl": "https://...", "videoUrl": "https://youtu.be/...",
  "variants": [{ "id": 1, "label": "Hộp 100g", "sku": "NHANG-20-100", "price": 180000, "comparePrice": 200000, "stock": 50 }]
}
```

### Đánh giá
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/products/:productId/reviews` | none | Tối đa 50 đánh giá mới nhất, kèm `isVerified` (người viết đã mua sản phẩm) và `adminReply` |
| POST | `/api/products/:productId/reviews` | user | `{ rating: 1..5, comment? }`. Mỗi người một đánh giá cho mỗi sản phẩm (409 nếu trùng) |
| GET | `/api/reviews` | admin | Danh sách đánh giá, `?unreplied=1` chỉ lấy đánh giá chưa phản hồi |
| PATCH | `/api/reviews/:id/reply` | admin | `{ reply }` phản hồi đánh giá (chuỗi rỗng để xóa phản hồi) |
| DELETE | `/api/reviews/:id` | admin | Xóa đánh giá |

### Đơn hàng
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/orders` | none | Đặt hàng (khách vãng lai hoặc đã đăng nhập) |
| GET | `/api/orders/track?code=&phone=` | none | Tra cứu đơn bằng mã đơn và số điện thoại đặt hàng |
| GET | `/api/orders/mine` | user | Đơn hàng của tài khoản |

Body đặt hàng:

```json
{
  "customerName": "Nguyễn Văn A", "phone": "0901234567", "email": "", "address": "12 Trần Phú, Lộc Thọ, Nha Trang, Khánh Hòa",
  "note": "", "paymentMethod": "cod", "couponCode": "WELCOME10", "isGift": true, "giftMessage": "Chúc mừng sinh nhật",
  "items": [{ "variantId": 3, "quantity": 2 }]
}
```

`paymentMethod`: `cod` hoặc `bank_transfer`. Giá luôn do server tính từ cơ sở dữ liệu, mọi giá gửi từ trình duyệt đều không được dùng. Nếu một dòng hết hàng, toàn bộ đơn bị từ chối với `409` và không trừ kho.

### Mã giảm giá
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/coupons/validate` | none | `{ code, subtotal }` → `{ code, discount }` hoặc 400 kèm lý do |
| GET | `/api/coupons/public` | none | Ưu đãi công khai còn hiệu lực (cho trang Ưu đãi) |
| GET | `/api/coupons` | admin | Danh sách |
| POST | `/api/coupons` | admin | `{ code, discountType: "percent" hoặc "fixed", discountValue, minOrder?, maxUses?, expiresAt?, isActive?, description?, isPublic? }` |
| PUT | `/api/coupons/:id` | admin | Sửa |
| DELETE | `/api/coupons/:id` | admin | Xóa |

### Kiến thức (bài viết)
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/posts` | none | Bài đã đăng. Admin thêm `?all=1` để xem cả bản nháp |
| GET | `/api/posts/:slug` | none | Chi tiết |
| POST | `/api/posts` | admin | `{ title, slug?, excerpt?, content, coverUrl?, isPublished? }` |
| PUT | `/api/posts/:id` | admin | Sửa |
| DELETE | `/api/posts/:id` | admin | Xóa |

### Liên hệ
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/contact` | none | `{ name, phone?, email?, message, topic? }` (`topic`: `lien-he`, `dai-ly`, `bao-hanh`; cần ít nhất phone hoặc email). Giới hạn 5 lần / 10 phút / IP |
| GET | `/api/contact` | admin | Danh sách tin nhắn |
| PATCH | `/api/contact/:id/read` | admin | Đánh dấu đã đọc |

### Quản trị
| Method | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/admin/dashboard?days=7|30|90` | admin | Số liệu dashboard (xem mục 2.1) |
| GET | `/api/admin/stats` | admin | Thống kê gọn (giữ lại để tương thích): doanh thu hoàn tất, theo trạng thái, tồn kho thấp, bán chạy |
| GET | `/api/admin/orders` | admin | Query: `status`, `q`, `page`, `limit`. Mỗi đơn có `nextStatuses` |
| PATCH | `/api/admin/orders/:code/status` | admin | `{ status }`. Hủy hoặc hoàn trả sẽ cộng lại tồn kho |

### 2.1. Dashboard: `GET /api/admin/dashboard`

Tính theo giờ Việt Nam (`Asia/Ho_Chi_Minh`). Kỳ hiện tại là `days` ngày gần nhất (gồm hôm nay); kỳ trước là `days` ngày liền trước đó, dùng để tính `change` (% thay đổi, `null` nếu kỳ trước bằng 0).

| Trường | Ý nghĩa |
|---|---|
| `kpi.sales` | Doanh số: tổng tiền các đơn **chưa bị hủy hoặc hoàn trả** (kể cả đơn mới, chưa giao) |
| `kpi.completedRevenue` | Doanh thu hoàn tất: chỉ đơn có trạng thái `completed` |
| `kpi.orders`, `kpi.aov` | Số đơn hợp lệ và giá trị đơn trung bình (doanh số chia số đơn hợp lệ) |
| `kpi.lost`, `kpi.lostRate` | Số đơn hủy/hoàn trả và tỷ lệ trên tổng đơn trong kỳ |
| `kpi.newBuyers`, `kpi.repeatRate` | Khách mua lần đầu trong kỳ; tỷ lệ khách đã mua từ 2 đơn hợp lệ (mọi thời điểm). Khách được nhận diện theo số điện thoại, gồm cả khách không có tài khoản |
| `kpi.discounts` | Tổng tiền mã giảm giá đã dùng trong kỳ |
| `series[]` | Theo ngày: `{ day, orders, sales }`, đủ mọi ngày trong kỳ (ngày không có đơn là 0) |
| `byStatus[]`, `byCategory[]`, `byPayment[]` | Phân bố theo trạng thái, danh mục (theo dòng hàng), hình thức thanh toán |
| `topProducts[]`, `topCustomers[]`, `coupons[]` | Sản phẩm bán chạy theo doanh số, khách chi nhiều nhất, hiệu quả mã giảm giá |
| `inventory` | Số lượng tồn, giá trị tồn (theo giá bán), số quy cách hết/sắp hết hàng (từ 5 trở xuống) và danh sách |
| `actions` | Việc cần xử lý: đơn chờ xác nhận (kèm đơn cũ nhất), đơn chờ đóng gói, tin nhắn chưa đọc, đánh giá chưa phản hồi, mã giảm giá sắp hết hạn hoặc sắp hết lượt |
| `recentOrders[]` | 8 đơn mới nhất |

Lượt truy cập và tỷ lệ chuyển đổi không có trong hệ thống này; cần công cụ phân tích riêng như Google Analytics.

## 3. Trạng thái đơn hàng

```mermaid
stateDiagram-v2
  [*] --> pending: Khách đặt hàng
  pending --> confirmed
  pending --> cancelled
  confirmed --> packing
  confirmed --> cancelled
  packing --> shipping
  packing --> cancelled
  shipping --> completed
  shipping --> returned
  completed --> returned
  cancelled --> [*]
  returned --> [*]
```

Chuyển sang `cancelled` hoặc `returned` sẽ cộng lại tồn kho của các dòng hàng trong đơn.

## 4. Luồng đặt hàng

```mermaid
sequenceDiagram
  actor K as Khách
  participant W as Web (React)
  participant A as API (Express)
  participant D as PostgreSQL
  K->>W: Thêm vào giỏ (lưu localStorage)
  K->>W: Thanh toán, nhập thông tin
  W->>A: POST /coupons/validate (nếu có mã)
  W->>A: POST /orders
  A->>A: Kiểm tra dữ liệu (zod)
  A->>D: BEGIN, khóa dòng tồn kho (FOR UPDATE)
  A->>D: Kiểm tra tồn kho, tính giá, giảm giá, phí ship
  A->>D: Ghi orders, order_items, trừ kho
  A->>D: COMMIT
  A-->>W: 201 + đơn hàng (mã SNTyymmddXXXX)
  W-->>K: Trang xác nhận, tra cứu bằng mã đơn + SĐT
```

## 5. Mô hình dữ liệu

```mermaid
erDiagram
  users ||--o{ orders : dat
  users ||--o{ reviews : viet
  categories ||--o{ products : chua
  products ||--|{ product_variants : co
  products ||--o{ reviews : nhan
  orders ||--|{ order_items : gom
  product_variants ||--o{ order_items : tham_chieu
  users { int id PK
    text email UK
    text role }
  categories { int id PK
    text slug UK }
  products { int id PK
    text slug UK
    bool is_active }
  product_variants { int id PK
    text label
    int price
    int stock }
  orders { int id PK
    text code UK
    text status
    int total }
  order_items { int id PK
    text product_name
    int unit_price }
  coupons { int id PK
    text code UK }
  reviews { int id PK
    int rating }
  posts { int id PK
    text slug UK }
  contact_messages { int id PK
    bool is_read }
```

Ghi chú: các cột mở rộng gồm `products` (`attributes`, `collection`, `tags`, `is_featured`, `certificate_url`, `video_url`), `product_variants.compare_price`, `coupons` (`description`, `is_public`), `orders` (`is_gift`, `gift_message`), `reviews` (`admin_reply`, `replied_at`), `contact_messages.topic`. Chúng được thêm bằng `ALTER TABLE ... IF NOT EXISTS`, nên chạy `npm run migrate` là nâng cấp được cơ sở dữ liệu cũ mà không mất dữ liệu.

Ghi chú: `order_items` lưu bản chụp tên sản phẩm, quy cách và đơn giá tại thời điểm đặt, nên sửa hoặc xóa sản phẩm sau này không làm thay đổi đơn cũ.
