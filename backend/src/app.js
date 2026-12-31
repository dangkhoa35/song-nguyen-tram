const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');
const { query } = require('./db');
const openapi = require('./openapi');
const { notFound, errorHandler } = require('./middleware/error');
const { asyncHandler } = require('./utils/http');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.text({ type: ['text/csv', 'text/plain'], limit: '2mb' }));

  app.get('/api/health', asyncHandler(async (req, res) => {
    if (req.query.db) await query('SELECT 1');
    res.json({ status: 'ok' });
  }));
  app.get('/api/config/public', (req, res) => {
    res.json({
      shop: config.shop,
      freeShipThreshold: config.freeShipThreshold,
      shippingFee: config.shippingFee,
      bank: config.bank.accountNo ? config.bank : null,
    });
  });

  app.get('/sitemap.xml', asyncHandler(async (req, res) => {
    const [products, posts] = await Promise.all([
      query('SELECT slug, updated_at FROM products WHERE is_active'),
      query('SELECT slug, created_at FROM posts WHERE is_published'),
    ]);
    const base = config.siteUrl.replace(/\/$/, '');
    const url = (loc, last) => `<url><loc>${base}${loc}</loc>${last ? `<lastmod>${new Date(last).toISOString()}</lastmod>` : ''}</url>`;
    const pages = ['/', '/san-pham', '/uu-dai', '/kien-thuc', '/lien-he', '/ve-chung-toi'].map((p) => url(p));
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.join('')}` +
      `${products.rows.map((r) => url(`/san-pham/${r.slug}`, r.updatedAt)).join('')}` +
      `${posts.rows.map((r) => url(`/kien-thuc/${r.slug}`, r.createdAt)).join('')}</urlset>`
    );
  }));

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/categories', require('./routes/categories'));
  app.use('/api/products', require('./routes/products'));
  app.use('/api', require('./routes/reviews'));
  app.use('/api/orders', require('./routes/orders'));
  app.use('/api/coupons', require('./routes/coupons'));
  app.use('/api/posts', require('./routes/posts'));
  app.use('/api/contact', require('./routes/contact'));
  app.use('/api/admin', require('./routes/admin'));

  app.get('/api/openapi.json', (req, res) => res.json(openapi));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'Song Nguyên Trầm API' }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
