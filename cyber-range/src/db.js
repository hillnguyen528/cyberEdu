'use strict';
const fs = require('fs'), path = require('path');
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10, idleTimeoutMillis: 30000 });
pool.on('error', e => console.error('PostgreSQL:', e.message));
async function init() {
  // chờ PostgreSQL sẵn sàng rồi áp schema (idempotent)
  for (let i = 0; ; i++) { try { await pool.query('SELECT 1'); break; } catch (e) { if (i > 30) throw e; await new Promise(r => setTimeout(r, 1000)); } }
  await pool.query(fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8'));
}
module.exports = { query: (q, p) => pool.query(q, p), init, pool };
