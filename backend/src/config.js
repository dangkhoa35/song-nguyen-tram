const env = process.env;
const num = (v, d) => (v === undefined || v === '' || Number.isNaN(Number(v)) ? d : Number(v));
const DEV_SECRET = 'dev-only-secret-change-me';

const config = {
  env: env.NODE_ENV || 'development',
  port: num(env.PORT, 3000),
  databaseUrl: env.DATABASE_URL || 'postgres://snt:snt_password@localhost:5432/songnguyentram',
  jwtSecret: env.JWT_SECRET || DEV_SECRET,
  jwtExpiresSec: num(env.JWT_EXPIRES_SEC, 7 * 24 * 3600),
  siteUrl: env.SITE_URL || 'http://localhost:8080',
  corsOrigins: (env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:8080').split(',').map((s) => s.trim()).filter(Boolean),
  freeShipThreshold: num(env.FREE_SHIP_THRESHOLD, 1000000),
  shippingFee: num(env.SHIPPING_FEE, 30000),
  admin: {
    email: (env.ADMIN_EMAIL || 'kieulam206@gmail.com').toLowerCase(),
    password: env.ADMIN_PASSWORD || 'ChangeMe@123',
    name: env.ADMIN_NAME || 'Quản trị Song Nguyên Trầm',
  },
  bank: { name: env.BANK_NAME || '', accountNo: env.BANK_ACCOUNT_NO || '', accountName: env.BANK_ACCOUNT_NAME || '' },
  shop: {
    name: 'Song Nguyên Trầm',
    address: '739 đường 23/10, Vĩnh Thạnh, Nha Trang, Khánh Hòa',
    phone: '0917016959',
    email: 'kieulam206@gmail.com',
  },
};

if (config.env === 'production' && config.jwtSecret === DEV_SECRET) {
  throw new Error('Phải đặt JWT_SECRET khi chạy ở môi trường production');
}
module.exports = config;
