// npm run db:reset             -> create the database if missing, rebuild all tables, load demo data
// npm run db:reset -- --no-seed -> same, but empty tables
// WARNING: deletes all existing data in DB_NAME.
require('../src/loadEnv');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const dbName = process.env.DB_NAME;
const config = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  // DB_SSL=true for hosted databases such as TiDB Cloud (same setting the server uses)
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  multipleStatements: true, // schema.sql and seed.sql are run as whole scripts
};
const sqlFile = (name) => fs.readFileSync(path.join(__dirname, '..', 'database', name), 'utf8');

async function main() {
  if (!/^[a-z_][a-z0-9_]*$/.test(dbName || '')) {
    throw new Error(`DB_NAME "${dbName}" must be lowercase letters, digits and underscores`);
  }

  const conn = await mysql.createConnection(config);
  try {
    // Creating the database needs the CREATE privilege; skip if it already exists
    const [existing] = await conn.query('SHOW DATABASES LIKE ?', [dbName]);
    if (existing.length === 0) {
      try {
        await conn.query(`CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
      } catch (err) {
        // Older MySQL-compatible servers lack the 8.0 collation; the general one is also case-insensitive
        if (err.code !== 'ER_UNKNOWN_COLLATION') throw err;
        await conn.query(`CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`);
      }
      console.log(`Created database ${dbName}`);
    }
    await conn.query(`USE \`${dbName}\``);

    await conn.query(sqlFile('schema.sql'));
    console.log('Tables created (schema.sql)');
    if (!process.argv.includes('--no-seed')) {
      await conn.query(sqlFile('seed.sql'));
      console.log('Demo data loaded (seed.sql). Demo password for every account: Clinic@123');
    }
    const [tables] = await conn.query(
      `SELECT table_name FROM information_schema.tables
        WHERE table_schema = ? AND table_type = 'BASE TABLE'`,
      [dbName]
    );
    console.log(`${tables.length} tables in ${dbName}`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('Database reset failed:', err.message);
  process.exit(1);
});
