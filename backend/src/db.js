const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({ connectionString: config.databaseUrl });

const camelKey = (k) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const camelRow = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [camelKey(k), v]));

// Mọi truy vấn dùng SQL tham số hóa ($1, $2, ...). Kết quả được đổi sang camelCase.
async function query(text, params = [], client = pool) {
  const r = await client.query(text, params);
  return { rows: r.rows.map(camelRow), rowCount: r.rowCount };
}

async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn({ query: (text, params) => query(text, params, client) });
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withTransaction };
