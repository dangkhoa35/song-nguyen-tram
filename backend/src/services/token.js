const crypto = require('node:crypto');

const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
const mac = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest();

// Token dạng JWT HS256, tự cài bằng module crypto có sẵn của Node.js.
function sign(payload, secret, expiresInSec) {
  const head = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64({ ...payload, exp: Math.floor(Date.now() / 1000) + expiresInSec });
  return `${head}.${body}.${mac(`${head}.${body}`, secret).toString('base64url')}`;
}

function verify(token, secret) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const expected = mac(`${parts[0]}.${parts[1]}`, secret);
  const given = Buffer.from(parts[2], 'base64url');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    return payload.exp && payload.exp > Date.now() / 1000 ? payload : null;
  } catch {
    return null;
  }
}

module.exports = { sign, verify };
