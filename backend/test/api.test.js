// Kiểm thử HTTP không cần cơ sở dữ liệu: chỉ các route trả lời trước khi chạm DB.
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

let server, base;
test.before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = (url, body, headers = {}) =>
  fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('GET /api/health', async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { status: 'ok' });
});
test('GET /api/config/public có thông tin cửa hàng', async () => {
  const j = await (await fetch(`${base}/api/config/public`)).json();
  assert.equal(j.shop.name, 'Song Nguyên Trầm');
  assert.equal(j.shop.phone, '0917016959');
});
test('đường dẫn lạ trả 404 dạng JSON', async () => {
  const r = await fetch(`${base}/api/khong-ton-tai`);
  assert.equal(r.status, 404);
  assert.ok((await r.json()).error.message);
});
test('đăng nhập sai định dạng trả 400', async () => {
  const r = await post('/api/auth/login', { email: 'khong-phai-email', password: '' });
  assert.equal(r.status, 400);
});
test('đặt hàng giỏ trống trả 400 kèm chi tiết', async () => {
  const r = await post('/api/orders', { customerName: 'An Nguyen', phone: '0901234567', address: '12 Tran Phu, Nha Trang', paymentMethod: 'cod', items: [] });
  assert.equal(r.status, 400);
  assert.ok((await r.json()).error.details.length > 0);
});
test('route quản trị yêu cầu đăng nhập', async () => {
  assert.equal((await fetch(`${base}/api/admin/stats`)).status, 401);
  assert.equal((await post('/api/products', {})).status, 401);
});
test('token khách hàng không vào được route quản trị', async () => {
  const { sign } = require('../src/services/token');
  const config = require('../src/config');
  const t = sign({ sub: 9, role: 'customer', email: 'a@b.c' }, config.jwtSecret, 60);
  const r = await fetch(`${base}/api/admin/stats`, { headers: { Authorization: `Bearer ${t}` } });
  assert.equal(r.status, 403);
});
test('tài liệu OpenAPI có đủ nhóm endpoint', async () => {
  const j = await (await fetch(`${base}/api/openapi.json`)).json();
  assert.ok(j.paths['/api/orders'].post);
  assert.ok(j.paths['/api/admin/orders/{code}/status'].patch);
});
