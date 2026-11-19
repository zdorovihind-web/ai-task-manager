require('dotenv').config();
const app = require('./src/app');
const pool = require('./src/config/db');

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await pool.query('SELECT 1');
    console.log('PostgreSQL подключен');
    app.listen(PORT, () => console.log(`Backend: http://localhost:${PORT}`));
  } catch (err) {
    console.error('Не удалось подключиться к БД:', err.message);
    process.exit(1);
  }
})();