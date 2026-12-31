const config = require('./config');
const { pool } = require('./db');
const { createApp } = require('./app');

const server = createApp().listen(config.port, () => {
  console.log(`API Song Nguyên Trầm chạy tại http://localhost:${config.port} (docs: /api/docs)`);
});

function shutdown() {
  server.close(() => pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
