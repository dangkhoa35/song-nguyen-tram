# Song Nguyên Trầm - Website bán trầm hương

Website thương mại điện tử cho cửa hàng **Song Nguyên Trầm** (trầm hương, nhang trầm, vòng tay, chuỗi hạt, lư xông, quà tặng).

- Địa chỉ: 739 đường 23/10, Vĩnh Thạnh, Nha Trang, Khánh Hòa
- Điện thoại: 0917 016 959
- Email: kieulam206@gmail.com

---

## 1. Mô tả bài toán và phạm vi

### Bài toán

Cửa hàng trầm hương cần một website để giới thiệu và bán sản phẩm trực tuyến. Đặc thù ngành trầm là khách hàng rất cần **niềm tin** (nguồn gốc, quy cách rõ ràng, đổi trả minh bạch) và mỗi sản phẩm thường có nhiều quy cách (khối lượng, kích thước cổ tay, loại hạt) với giá và tồn kho riêng. Chủ cửa hàng cũng cần một nơi để quản lý sản phẩm, đơn hàng và khách hàng mà không phải sửa mã nguồn.

Giao diện dùng tông màu ấm (nâu trầm, kem, vàng đồng), ưu tiên dễ đọc trên điện thoại.

### Phạm vi đã thực hiện

**Khách hàng**
- Trang chủ: thanh thông báo miễn phí vận chuyển, ưu đãi đang chạy, danh mục, sản phẩm nổi bật / bán chạy / mới về, câu chuyện thương hiệu, bài kiến thức
- Menu 2 tầng: danh mục, bộ sưu tập, ưu đãi, kiến thức, về chúng tôi, liên hệ; nút gọi và Zalo luôn hiện ở góc màn hình
- Danh sách sản phẩm: tìm kiếm không dấu (gõ "tram" vẫn ra "trầm"), lọc theo danh mục, bộ sưu tập, thẻ (Nam, Nữ, Quà tặng, Phong thủy...), khoảng giá, còn hàng; sắp xếp (mới nhất, bán chạy, giá); phân trang
- Thẻ sản phẩm có nhãn Mới, Bán chạy, % giảm giá, giá gốc gạch ngang, số đã bán, nút yêu thích
- Chi tiết sản phẩm: thư viện ảnh, chọn quy cách (giá, giá gốc, tồn kho riêng từng quy cách), liên kết hướng dẫn đo size, tab Mô tả / Thông tin sản phẩm / Chứng nhận / Video, mục cam kết, gọi hoặc Zalo tư vấn, sản phẩm liên quan
- Đánh giá: biểu đồ phân bố theo số sao, lọc theo sao, nhãn "Đã mua tại Song Nguyên Trầm", phản hồi của cửa hàng
- Danh sách yêu thích (lưu trên trình duyệt, không cần đăng nhập)
- Giỏ hàng lưu trên trình duyệt; thanh toán **không cần tài khoản**, mã giảm giá, phí vận chuyển tự tính, COD hoặc chuyển khoản, tùy chọn "đây là quà tặng" kèm lời chúc
- Trang Ưu đãi: mã giảm giá công khai kèm nút sao chép
- Tra cứu đơn bằng mã đơn và số điện thoại, hiển thị tiến trình đơn
- Tài khoản: đăng ký, đăng nhập, cập nhật thông tin, lịch sử đơn hàng
- Kiến thức (blog), Về chúng tôi, Liên hệ, Đăng ký đại lý
- Trang chính sách và hướng dẫn: đổi trả, bảo hành và chăm sóc, vận chuyển, bảo mật, điều khoản, hướng dẫn thanh toán, hướng dẫn đo size, hướng dẫn bảo quản, câu hỏi thường gặp
- SEO: tiêu đề và mô tả từng trang, dữ liệu có cấu trúc (JSON-LD) cho sản phẩm, `sitemap.xml`, `robots.txt`

**Quản trị** (`/quan-tri`, chỉ tài khoản admin)
- **Dashboard** (xem mục riêng bên dưới)
- Quản lý đơn hàng: lọc, tìm, xem chi tiết (kể cả lời chúc quà tặng), đổi trạng thái theo đúng luồng (hủy hoặc hoàn trả sẽ cộng lại tồn kho)
- Quản lý sản phẩm: quy cách, tồn kho, giá gốc, bộ sưu tập, thẻ, thông tin sản phẩm, ảnh chứng nhận, video, đánh dấu nổi bật, ẩn/hiện; danh mục; mã giảm giá (có thể công khai); bài viết
- Quản lý đánh giá (phản hồi, xóa) và tin nhắn liên hệ (phân biệt liên hệ thường và đăng ký đại lý)
- **Nhập sản phẩm hàng loạt từ file CSV**

### Dashboard quản trị

Vào **Quản trị → Tổng quan**. Chọn khoảng 7, 30 hoặc 90 ngày; mọi số liệu được so với khoảng liền trước.

| Khối | Nội dung |
|---|---|
| Cần xử lý | Đơn chờ xác nhận (kèm thời gian chờ của đơn cũ nhất), đơn chờ đóng gói, tin nhắn chưa đọc, đánh giá chưa phản hồi, quy cách hết/sắp hết hàng, mã giảm giá sắp hết hạn. Bấm vào là chuyển thẳng tới trang xử lý |
| Chỉ số chính | Doanh số, doanh thu hoàn tất, số đơn, giá trị đơn trung bình, đơn hủy/hoàn trả (kèm tỷ lệ), khách mua lần đầu, tỷ lệ khách mua lại, tiền giảm giá đã dùng. Mỗi chỉ số kèm % tăng giảm |
| Xu hướng theo ngày | Biểu đồ cột doanh số hoặc số đơn, kèm bảng số liệu |
| Phân bố | Đơn theo trạng thái, doanh số theo danh mục, hình thức thanh toán, sản phẩm bán chạy |
| Khách hàng | Khách chi tiêu nhiều nhất (nhận diện theo số điện thoại, gồm cả khách không có tài khoản) |
| Kho hàng | Số sản phẩm, tổng số lượng tồn, giá trị tồn kho, danh sách hết/sắp hết hàng |
| Mã giảm giá | Số đơn và số tiền giảm của từng mã |
| Đơn mới nhất | 8 đơn gần nhất |

**Doanh số** là tổng tiền các đơn chưa bị hủy hoặc hoàn trả (kể cả đơn mới, chưa giao); **doanh thu hoàn tất** chỉ tính đơn đã giao xong. Thời gian tính theo giờ Việt Nam. Lượt truy cập và tỷ lệ chuyển đổi không có trong hệ thống; hãy gắn Google Analytics nếu cần.

**Kỹ thuật**
- Kiểm tra dữ liệu đầu vào bằng `zod` ở mọi endpoint ghi dữ liệu
- SQL tham số hóa (chống SQL injection), đặt hàng chạy trong transaction có khóa dòng tồn kho (tránh bán vượt tồn khi nhiều người đặt cùng lúc)
- Giá luôn do server tính, không tin giá gửi từ trình duyệt
- Mật khẩu băm `scrypt`, token JWT HS256, giới hạn tần suất cho đăng nhập, đặt hàng, liên hệ
- Tài liệu API với Swagger UI, kiểm thử backend và frontend, đóng gói Docker

### Ngoài phạm vi (chưa làm, có thể mở rộng sau)

- Cổng thanh toán trực tuyến (VNPay, MoMo, ZaloPay) và đối soát tự động
- Tích hợp API vận chuyển (GHN, GHTK) để tính phí theo địa chỉ, hiện dùng phí cố định và ngưỡng miễn phí
- Chương trình thành viên (tích điểm, hạng khách hàng), đánh giá kèm ảnh do khách tải lên
- Gửi email/Zalo thông báo đơn hàng
- Tải ảnh trực tiếp lên máy chủ (hiện nhập đường dẫn URL ảnh, ví dụ ảnh đặt trên Cloudinary hoặc kho ảnh riêng)
- Mã kiểm định/QR cho từng sản phẩm, đa ngôn ngữ, hỏi đáp công khai trên trang sản phẩm

### Lưu ý trước khi mở bán thật

- **Dữ liệu mẫu** (sản phẩm, giá, bài viết, mã `WELCOME10`) chỉ để minh họa. Hãy thay bằng dữ liệu thật, đặc biệt là xuất xứ và mô tả.
- **Nội dung trang chính sách và hướng dẫn** (đổi trả 7 ngày, bảo hành, câu hỏi thường gặp...) là bản mẫu. Hãy chỉnh theo chính sách thực tế của cửa hàng, ở file `frontend/src/pages/Policy.jsx`.
- Điền thêm thông tin cửa hàng ở `frontend/src/shop.js`: giờ mở cửa, giấy phép kinh doanh, liên kết Facebook/Instagram/YouTube/TikTok. Mục nào để trống sẽ tự ẩn. Nút Zalo đang dùng số điện thoại của cửa hàng, hãy đổi nếu Zalo của bạn khác.
- Phần "cam kết" ở trang sản phẩm (`HIGHLIGHTS` trong `shop.js`) chỉ nên ghi những gì cửa hàng thực sự làm.
- Đổi `JWT_SECRET` và mật khẩu admin trong file `.env`.
- Hoàn tất thủ tục kinh doanh và thông báo website thương mại điện tử với cơ quan quản lý theo quy định hiện hành. Nếu bán các loại trầm hoặc gỗ quý, hãy kiểm tra quy định về nguồn gốc và chứng từ.

---

## 2. Yêu cầu môi trường

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| Node.js | **22 LTS** (khuyến nghị 22.9 trở lên) | Dùng cờ `--env-file-if-exists` của Node 22 |
| npm | 10 trở lên | Đi kèm Node.js |
| PostgreSQL | **16** | Cần extension `unaccent` (có sẵn trong bản cài chuẩn và image Docker) |
| Docker + Docker Compose v2 | Docker 24 trở lên | Cần nếu chạy bằng Docker (cách A) hoặc muốn chạy PostgreSQL bằng Docker |
| Trình duyệt | Chrome, Edge, Firefox, Safari bản mới | |

Các cổng sử dụng: `8080` (web qua Docker), `5173` (web khi phát triển), `3000` (API), `5432` (PostgreSQL). Hãy đảm bảo các cổng này chưa bị chiếm.

Bạn chỉ cần **Docker** *hoặc* **Node.js + PostgreSQL**, không cần cả hai.

---

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Ngôn ngữ / Runtime | Node.js 22 LTS (CommonJS) |
| Framework API | Express.js, `cors` |
| Kiểm tra đầu vào | `zod` (schema ở `validators/`) |
| Truy cập dữ liệu | `pg` (node-postgres), SQL tham số hóa |
| Cơ sở dữ liệu | PostgreSQL 16 |
| Đọc CSV | `csv-parse` |
| Giao diện | React 19, Vite, React Router |
| Kiểm thử backend | Bộ chạy test có sẵn của Node.js (`node --test`) |
| Kiểm thử frontend | Vitest, Testing Library, jsdom |
| Tài liệu API | `docs/diagrams/api-contract.md`; Swagger UI |
| Đóng gói | Dockerfile + docker-compose |

Mật khẩu (`scrypt`) và token (JWT HS256) dùng module `crypto` có sẵn của Node.js nên không cần thêm thư viện ngoài bảng trên (ngoài `swagger-ui-express` để hiển thị Swagger UI).

---

## 4. Cấu trúc thư mục

```
song-nguyen-tram/
├── README.md
├── docker-compose.yml          # db + backend + frontend
├── .env.example                # mẫu biến môi trường
├── docs/
│   └── diagrams/
│       └── api-contract.md     # hợp đồng API, sơ đồ trạng thái, luồng đặt hàng, ERD
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── db/
│   │   ├── schema.sql          # cấu trúc bảng (chạy lặp lại được)
│   │   └── seed/products.csv   # sản phẩm mẫu (cũng là file mẫu để nhập CSV)
│   ├── src/
│   │   ├── server.js           # khởi động HTTP server
│   │   ├── app.js              # dựng Express app, gắn route
│   │   ├── config.js           # đọc biến môi trường
│   │   ├── db.js               # pg Pool, query, transaction
│   │   ├── openapi.js          # đặc tả OpenAPI cho Swagger UI
│   │   ├── routes/             # auth, categories, products, reviews, orders,
│   │   │                       # coupons, posts, contact, admin
│   │   ├── validators/         # schema zod (auth, common, misc, order, product)
│   │   ├── services/           # pricing, orders, orderStatus, dashboard, csvImport, password, token
│   │   ├── middleware/         # auth, validate, rateLimit, error
│   │   ├── utils/              # http (HttpError), slug
│   │   └── scripts/            # migrate.js, seed.js
│   └── test/                   # pricing, security, validators, csvImport, dashboard, api
└── frontend/
    ├── Dockerfile              # build Vite, phục vụ bằng nginx
    ├── nginx.conf              # proxy /api tới backend, fallback SPA
    ├── package.json
    ├── vite.config.js          # proxy /api khi phát triển, cấu hình Vitest
    ├── index.html
    ├── public/robots.txt
    └── src/
        ├── main.jsx, App.jsx   # khởi tạo và định tuyến
        ├── api.js, useApi.js   # gọi API
        ├── useSeo.js           # tiêu đề, mô tả, JSON-LD từng trang
        ├── state.jsx           # AuthProvider, CartProvider, WishlistProvider
        ├── format.js, shop.js  # định dạng tiền/ngày, thông tin cửa hàng (sửa ở shop.js)
        ├── styles.css          # giao diện tông ấm
        ├── components/         # Layout, ProductCard, ui
        ├── pages/              # Home, Products, ProductDetail, Wishlist, Cart, Checkout, TrackOrder,
        │   │                   # Auth, Account, Posts, Offers, About, Dealer, Contact, Policy
        │   └── admin/          # index (đơn hàng, tin nhắn), Dashboard, Catalog, Content (mã giảm giá, bài viết, đánh giá)
        └── test/               # format, cart, ProductCard, Contact, Dashboard, pages
```

---

## 5. Hướng dẫn cài đặt và chạy

Bước chung: tạo file cấu hình.

```bash
cp .env.example .env        # Windows (CMD): copy .env.example .env
```

Mở `.env` và **đổi `JWT_SECRET`** thành một chuỗi ngẫu nhiên dài, đổi `ADMIN_PASSWORD`. Nếu muốn hiện thông tin chuyển khoản ở bước thanh toán, điền `BANK_NAME`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME`.

### Cách A: Chạy toàn bộ bằng Docker (đơn giản nhất)

```bash
docker compose up --build
```

Lần đầu, backend tự tạo bảng và nạp dữ liệu mẫu (nếu cơ sở dữ liệu còn trống). Khi các container đã chạy:

| Địa chỉ | Nội dung |
|---|---|
| http://localhost:8080 | Website |
| http://localhost:8080/quan-tri | Trang quản trị |
| http://localhost:3000/api/docs | Swagger UI |

Dừng: `Ctrl+C`, hoặc `docker compose down`. Thêm `-v` nếu muốn xóa cả dữ liệu (`docker compose down -v`).

### Cách B: Chạy để phát triển (backend + frontend trên máy)

**1. Khởi động PostgreSQL 16**, chọn một trong hai:

```bash
docker compose up -d db          # dùng Docker (khuyến nghị)
```

hoặc dùng PostgreSQL đã cài sẵn: tạo người dùng và cơ sở dữ liệu rồi chỉnh `DATABASE_URL` trong `.env`:

```sql
CREATE USER snt WITH PASSWORD 'snt_password';
CREATE DATABASE songnguyentram OWNER snt;
```

**2. Backend** (cổng 3000):

```bash
cd backend
npm install
npm run migrate      # tạo bảng
npm run seed         # nạp dữ liệu mẫu + tài khoản admin
npm run dev          # chạy API, tự khởi động lại khi sửa code
```

**3. Frontend** (cổng 5173), mở terminal khác:

```bash
cd frontend
npm install
npm run dev
```

Mở http://localhost:5173. Vite tự chuyển các yêu cầu `/api` sang backend ở cổng 3000.

### Nâng cấp từ bản trước (đã có dữ liệu)

Bản này thêm một số cột vào cơ sở dữ liệu. Lệnh sau **không xóa dữ liệu**, chỉ thêm cột mới (chạy được nhiều lần):

```bash
cd backend
npm install
npm run migrate
```

Với Docker, chỉ cần `docker compose up --build`, backend tự chạy migrate khi khởi động. Dữ liệu mẫu chỉ nạp khi cơ sở dữ liệu còn trống; nếu muốn có bộ sưu tập, thẻ, giá gốc mẫu cho sản phẩm hiện có, vào **Quản trị → Sản phẩm → Nhập từ CSV** và chọn file `backend/db/seed/products.csv` (nhập lại cùng slug sẽ cập nhật sản phẩm, không tạo trùng).

### Tài khoản quản trị

Tài khoản admin được tạo khi chạy seed, theo `ADMIN_EMAIL` và `ADMIN_PASSWORD` trong `.env`. Mặc định:

| | |
|---|---|
| Email | `kieulam206@gmail.com` |
| Mật khẩu | `ChangeMe@123` |

Hãy đổi mật khẩu mặc định trước khi đưa lên mạng. Lưu ý: seed chỉ tạo admin nếu email đó chưa tồn tại, nên nếu đổi `ADMIN_PASSWORD` sau khi đã tạo, bạn cần xóa dữ liệu (hoặc cập nhật trực tiếp trong DB) để áp dụng mật khẩu mới.

Mã giảm giá mẫu để thử: `WELCOME10` (giảm 10% cho đơn từ 300.000đ).

### Chạy kiểm thử

```bash
cd backend && npm test        # node --test: giá/giảm giá, bảo mật, validator, CSV, dashboard, API
cd frontend && npm test       # Vitest: định dạng, giỏ hàng, thẻ sản phẩm, dashboard, các trang chính
```

Kiểm thử backend không cần cơ sở dữ liệu.

### Nhập sản phẩm bằng CSV

Vào **Quản trị → Sản phẩm → Nhập từ CSV**. File mẫu: `backend/db/seed/products.csv`. Các cột:

```
name, slug, category_slug, summary, description, origin, image_url, collection, tags,
attributes, is_featured, certificate_url, video_url, variant_label, price, compare_price, stock, sku
```

`tags` ngăn cách bằng `|` (ví dụ `Nam|Quà tặng`). `attributes` có dạng `Chất liệu=Gỗ trầm hương|Số hạt=108`. `is_featured` là `1` hoặc để trống. `compare_price` là giá gốc, phải lớn hơn `price`. Chỉ cột `name` và `price` là bắt buộc. Nhiều dòng cùng tên (hoặc cùng `slug`) là nhiều quy cách của một sản phẩm; thông tin chung của sản phẩm lấy từ dòng đầu tiên. Nhập lại cùng `slug` sẽ cập nhật sản phẩm; `category_slug` phải trùng slug của danh mục đã có.

### Triển khai lên máy chủ

1. Đặt `.env` với `JWT_SECRET` mạnh, mật khẩu cơ sở dữ liệu và admin mạnh, `CORS_ORIGIN` là tên miền thật.
2. Đặt `SITE_URL` là địa chỉ website thật (để `sitemap.xml` đúng), rồi chạy `docker compose up -d --build` trên máy chủ. Sau đó thêm dòng `Sitemap: https://TEN-MIEN/sitemap.xml` vào `frontend/public/robots.txt`.
3. Đặt một reverse proxy có HTTPS (Caddy, nginx, Cloudflare...) phía trước cổng 8080. Không nên mở cổng `5432` ra internet: xóa dòng `ports` của dịch vụ `db` trong `docker-compose.yml` khi chạy thật.
4. Sao lưu định kỳ volume `pgdata` (ví dụ `docker compose exec db pg_dump -U snt songnguyentram > backup.sql`).

### Xử lý sự cố thường gặp

| Triệu chứng | Cách xử lý |
|---|---|
| `docker compose` báo thiếu `JWT_SECRET` | Chưa tạo `.env`. Chạy `cp .env.example .env` |
| Backend báo `ECONNREFUSED` tới cổng 5432 | PostgreSQL chưa chạy hoặc `DATABASE_URL` sai |
| `extension "unaccent" is not available` | Cài gói contrib của PostgreSQL (`postgresql-contrib`) |
| Trang web mở được nhưng không có sản phẩm | Chưa chạy `npm run seed` (cách B) |
| Sau khi nâng cấp, trang báo lỗi cột không tồn tại | Chưa chạy `npm run migrate` (hoặc chưa build lại Docker) |
| Cổng đã bị chiếm | Tắt chương trình đang dùng cổng đó hoặc đổi cổng trong `docker-compose.yml` / `vite.config.js` |
| Lỗi CORS khi chạy frontend ở địa chỉ khác | Thêm địa chỉ đó vào `CORS_ORIGIN` |
