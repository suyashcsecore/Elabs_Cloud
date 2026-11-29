require('dotenv').config();
const crypto = require('crypto');
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}
const { query } = require('./index');

async function syncRooms() {
  const evs = await query('SELECT id, title FROM events WHERE attendance_token IS NULL');
  for (let ev of evs.rows) {
    const token = crypto.randomBytes(24).toString('hex');
    await query('UPDATE events SET attendance_token = $1, is_room_active = TRUE WHERE id = $2', [token, ev.id]);
  }
  console.log(`Synced ${evs.rowCount} event rooms with automatic unique QR tokens.`);
  process.exit(0);
}

syncRooms().catch((err) => {
  console.error(err);
  process.exit(1);
});
