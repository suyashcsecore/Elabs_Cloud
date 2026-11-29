require('dotenv').config();
const fs = require('fs');
const path = require('path');
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}
const { query } = require('./index');

async function run() {
  const sql = fs.readFileSync(path.join(__dirname, '../../../database/migrations/002_add_attendance.sql'), 'utf8');
  await query(sql);
  console.log('MIGRATION_002_SUCCESS');
  process.exit(0);
}

run().catch((err) => {
  console.error('MIGRATION_FAIL:', err);
  process.exit(1);
});
