const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword } = require('../src/services/password');
const { sign, verify } = require('../src/services/token');

test('băm và kiểm tra mật khẩu', () => {
  const h = hashPassword('matkhau123');
  assert.ok(verifyPassword('matkhau123', h));
  assert.equal(verifyPassword('sai-mat-khau', h), false);
  assert.equal(verifyPassword('x', 'khong-hop-le'), false);
});
test('token ký và xác thực', () => {
  const t = sign({ sub: 1, role: 'admin' }, 's3cret', 60);
  assert.equal(verify(t, 's3cret').role, 'admin');
  assert.equal(verify(t, 'khac'), null);
  assert.equal(verify(t.slice(0, -2) + 'xx', 's3cret'), null);
  assert.equal(verify(sign({ sub: 1 }, 's3cret', -10), 's3cret'), null);
});
