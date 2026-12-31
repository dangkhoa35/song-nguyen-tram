const fs = require('node:fs');
const path = require('node:path');
const { pool } = require('../db');

async function migrate() {
  const sql = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('Đã tạo/cập nhật cấu trúc cơ sở dữ liệu.');
}

module.exports = { migrate };
if (require.main === module) {
  migrate().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => pool.end());
}
