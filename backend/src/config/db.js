const mysql = require('mysql2/promise');

// DB_SSL=true encrypts the connection and checks the server's certificate.
// Hosted databases (TiDB Cloud, etc.) require it; a local MySQL does not.
const ssl = process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined;

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl,
  connectionLimit: 10,
  // Hosted databases close idle connections; keep-alive avoids "connection lost" after a quiet spell
  enableKeepAlive: true,
  // Return DATE columns as 'YYYY-MM-DD' strings instead of JS Dates (avoids timezone shifts)
  dateStrings: ['DATE'],
  // Lets a query reuse one value by name: 'WHERE :search IS NULL OR name LIKE :search'
  namedPlaceholders: true,
});

// Every query returns the same shape, whatever kind of statement it was:
//   rows     - selected rows ([] for INSERT / UPDATE / DELETE)
//   rowCount - rows selected, or rows changed by INSERT / UPDATE / DELETE
//   insertId - the new AUTO_INCREMENT id after an INSERT
function shape([result]) {
  if (Array.isArray(result)) return { rows: result, rowCount: result.length };
  return { rows: [], rowCount: result.affectedRows, insertId: result.insertId };
}

// Run one parameterized query. Values are escaped by the driver, never pasted in:
//   query('SELECT * FROM doctor WHERE doctor_id = ?', [id])
//   query('SELECT * FROM patient WHERE last_name = :name', { name })
const query = async (sql, params) => shape(await pool.query(sql, params));

// Run several queries as one all-or-nothing unit.
// fn receives a client; use client.query(...) inside it. Throwing rolls everything back.
async function withTransaction(fn) {
  const conn = await pool.getConnection();
  const client = { query: async (sql, params) => shape(await conn.query(sql, params)) };
  try {
    await conn.beginTransaction();
    const result = await fn(client);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, query, withTransaction };
