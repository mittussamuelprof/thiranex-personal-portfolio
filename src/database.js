const { Pool } = require('pg');
const path = require('node:path');

function createPool() {
  if (!process.env.VERCEL) {
    require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || !URL.canParse(connectionString) ||
      new URL(connectionString).pathname !== '/portfolio_db') {
    throw new Error('Check DATABASE_URL for portfolio_db');
  }
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 10000,
    query_timeout: 15000,
    idleTimeoutMillis: 30000
  });
  pool.on('error', () => console.error('Idle database connection interrupted.'));
  return pool;
}

module.exports = createPool;
