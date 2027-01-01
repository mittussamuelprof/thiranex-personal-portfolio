const fs = require('node:fs');
const path = require('node:path');
const createPool = require('./database');

async function initialize(client) {
  const { rows } = await client.query('SELECT current_database() AS name');
  if (rows[0].name !== 'portfolio_db') throw new Error('Wrong database');
  console.log('Verified portfolio_db.');
  await client.query('BEGIN');
  try {
    for (const file of ['schema.sql', 'seed.sql']) {
      await client.query(fs.readFileSync(path.join(__dirname, '../sql', file), 'utf8'));
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function main() {
  const pool = createPool();
  try {
    const client = await pool.connect();
    try {
      await initialize(client);
      console.log('Schema and seed committed.');
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  main().catch(() => {
    console.error('Setup failed. Check the database, table definition and permissions.');
    process.exitCode = 1;
  });
}
module.exports = initialize;
