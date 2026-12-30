const fs = require('node:fs/promises');
const path = require('node:path');
const { pool } = require('./index');

const directory = path.resolve(__dirname, '../../../database/migrations');
const mailMigration = /^0(?:0[5-9]|1[0-4])_.*\.sql$/;

async function migrateMail() {
  const files = (await fs.readdir(directory)).filter((file) => mailMigration.test(file)).sort();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1)', [914827]);
    await client.query(`CREATE TABLE IF NOT EXISTS elabs_mail_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
    const { rows } = await client.query('SELECT filename FROM elabs_mail_migrations');
    const applied = new Set(rows.map((row) => row.filename));
    for (const file of files) {
      if (applied.has(file)) continue;
      await client.query(await fs.readFile(path.join(directory, file), 'utf8'));
      await client.query('INSERT INTO elabs_mail_migrations (filename) VALUES ($1)', [file]);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  migrateMail()
    .then(() => console.log('Email and certificate migrations are up to date.'))
    .catch((error) => {
      console.error('Email and certificate migration failed:', error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = migrateMail;
