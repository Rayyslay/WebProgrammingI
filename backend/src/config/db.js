const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectionLimit: 10,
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
