const bcrypt = require('bcrypt');
const { query, pool } = require('./index');

async function setExactPasswords() {
  const saltRounds = 12;

  const users = [
    { email: 'admin@elabs.kiit.ac.in', pass: 'Admin123!', role: 'ADMIN' },
    { email: 'organizer@elabs.kiit.ac.in', pass: 'Organizer123!', role: 'ORGANIZER' },
    { email: 'student@elabs.kiit.ac.in', pass: 'Student123!', role: 'STUDENT' },
  ];

  for (const u of users) {
    const hash = await bcrypt.hash(u.pass, saltRounds);
    const res = await query(
      `UPDATE users 
       SET password_hash = $1, role = $2, status = 'ACTIVE' 
       WHERE email = $3`,
      [hash, u.role, u.email]
    );

    // Also support fallback without .kiit.ac.in if seeded as @elabs.edu
    await query(
      `UPDATE users 
       SET password_hash = $1, role = $2, status = 'ACTIVE' 
       WHERE email = $3`,
      [hash, u.role, u.email.replace('@elabs.kiit.ac.in', '@elabs.edu')]
    );

    console.log(`Updated ${u.email} (${u.role}) -> ${u.pass} [rows affected: ${res.rowCount}]`);
  }

  // Ensure ALL organizers and admins have valid known passwords
  const adminHash = await bcrypt.hash('Admin123!', saltRounds);
  await query(`UPDATE users SET password_hash = $1, status = 'ACTIVE' WHERE role = 'ADMIN'`, [adminHash]);

  const orgHash = await bcrypt.hash('Organizer123!', saltRounds);
  await query(`UPDATE users SET password_hash = $1, status = 'ACTIVE' WHERE role = 'ORGANIZER'`, [orgHash]);

  console.log('ALL ADMIN and ORGANIZER accounts updated with active status and valid password hashes.');
  await pool.end();
}

setExactPasswords().catch((err) => {
  console.error(err);
  process.exit(1);
});
