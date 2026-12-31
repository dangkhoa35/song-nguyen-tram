// Dữ liệu mẫu: danh mục, sản phẩm (từ db/seed/products.csv), bài viết, mã giảm giá, tài khoản admin.
// Dùng --if-empty để chỉ nạp khi chưa có danh mục (an toàn khi chạy mỗi lần khởi động).
const fs = require('node:fs');
const path = require('node:path');
const config = require('../config');
const { pool, query, withTransaction } = require('../db');
const { hashPassword } = require('../services/password');
const { parseProductsCsv, importProducts } = require('../services/csvImport');

const categories = [
  ['Trầm nguyên liệu', 'tram-nguyen-lieu', 'Trầm miếng, bột trầm để xông và làm nhang', 1],
  ['Nhang trầm', 'nhang-tram', 'Nhang cuốn, nhang nụ các loại', 2],
  ['Vòng & chuỗi hạt', 'vong-chuoi-hat', 'Vòng tay, chuỗi hạt trầm', 3],
  ['Lư xông', 'lu-xong', 'Lư xông, đế kê nhang, phụ kiện', 4],
  ['Quà tặng', 'qua-tang', 'Set quà tặng đóng hộp', 5],
];

const posts = [
  ['Cách xông trầm tại nhà cho người mới', 'cach-xong-tram-tai-nha',
    'Ba cách xông trầm phổ biến và lưu ý an toàn khi dùng.',
    'Xông trầm bằng lư điện là cách đơn giản nhất cho người mới: đặt một miếng trầm nhỏ lên đĩa của lư, bật ở nhiệt độ thấp và để hương tỏa dần.\n\nNếu dùng than hoa, hãy đốt than ngoài trời cho hết khói rồi mới đặt vào lư, phủ một lớp tro mỏng và đặt miếng trầm lên trên.\n\nLuôn đặt lư trên bề mặt chịu nhiệt, tránh xa vật dễ cháy và không để trẻ nhỏ hoặc thú cưng lại gần. Nên mở cửa thoáng khí khi xông.'],
  ['Cách bảo quản trầm để giữ hương', 'cach-bao-quan-tram',
    'Bảo quản đúng cách giúp trầm giữ mùi hương lâu hơn.',
    'Trầm nên được cất trong hộp kín, để nơi khô ráo, tránh ánh nắng trực tiếp và xa nguồn ẩm.\n\nNên để trầm riêng, không để chung với các sản phẩm có mùi mạnh như nước hoa, thuốc lá hoặc đồ ăn để hương không bị lẫn.\n\nVới nhang, hãy đậy kín hộp sau khi dùng để nhang không bị ẩm và khó cháy.'],
];

async function seed({ ifEmpty = false } = {}) {
  await query(
    `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1,$2,$3,'admin') ON CONFLICT (email) DO NOTHING`,
    [config.admin.email, hashPassword(config.admin.password), config.admin.name]
  );
  const existing = await query('SELECT COUNT(*)::int AS n FROM categories');
  if (ifEmpty && existing.rows[0].n > 0) return console.log('Đã có dữ liệu, bỏ qua bước nạp dữ liệu mẫu.');

  await withTransaction(async (tx) => {
    for (const [name, slug, description, sort] of categories) {
      await tx.query('INSERT INTO categories (name, slug, description, sort_order) VALUES ($1,$2,$3,$4) ON CONFLICT (slug) DO NOTHING', [name, slug, description, sort]);
    }
    const csv = fs.readFileSync(path.join(__dirname, '../../db/seed/products.csv'), 'utf8');
    const { products } = parseProductsCsv(csv);
    await importProducts(tx, products);
    for (const [title, slug, excerpt, content] of posts) {
      await tx.query('INSERT INTO posts (title, slug, excerpt, content) VALUES ($1,$2,$3,$4) ON CONFLICT (slug) DO NOTHING', [title, slug, excerpt, content]);
    }
    await tx.query(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order, description, is_public) VALUES ('WELCOME10','percent',10,300000,'Giảm 10% cho đơn từ 300.000đ',true) ON CONFLICT (code) DO NOTHING`
    );
  });
  console.log(`Đã nạp dữ liệu mẫu. Tài khoản admin: ${config.admin.email}`);
}

module.exports = { seed };
if (require.main === module) {
  seed({ ifEmpty: process.argv.includes('--if-empty') })
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => pool.end());
}
