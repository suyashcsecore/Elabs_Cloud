const { query, pool } = require('./index');

async function listUsers() {
  const res = await query('SELECT id, name, email, role, status FROM users ORDER BY role, name');
  console.log(JSON.stringify(res.rows, null, 2));
  await pool.end();
}

listUsers().catch(console.error);
