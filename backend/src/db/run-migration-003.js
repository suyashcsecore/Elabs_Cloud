const fs = require('fs');
const path = require('path');
const { pool } = require('./index');

async function runMigration003() {
  console.log('--- Applying Migration 003: EventHub Extensions ---');
  const sql = fs.readFileSync(path.resolve(__dirname, '../../../database/migrations/003_eventhub_extensions.sql'), 'utf-8');
  
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');
      console.log('Migration 003 successfully applied to PostgreSQL database!');
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Migration 003 failed:', err);
      process.exit(1);
    } finally {
      client.release();
    }
  } catch (connErr) {
    console.error('Database connection error:', connErr);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration003();
