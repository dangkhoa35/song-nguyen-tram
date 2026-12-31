const test = require('node:test');
const assert = require('node:assert/strict');
const { pctChange } = require('../src/services/dashboard');

test('pctChange: tăng, giảm, không có kỳ trước', () => {
  assert.equal(pctChange(150, 100), 50);
  assert.equal(pctChange(50, 100), -50);
  assert.equal(pctChange(0, 0), 0);
  assert.equal(pctChange(10, 0), null);
  assert.equal(pctChange(1, 3), -66.7);
});
