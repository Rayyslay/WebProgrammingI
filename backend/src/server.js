require('./loadEnv');
require('./checkConfig')();
const app = require('./app');
const { pool } = require('./config/db');

const PORT = process.env.PORT || 3000;

pool.query('SELECT 1')
  .then(() => console.log('Connected to MySQL'))
  .catch((err) => console.error('MySQL connection failed:', err.message));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
