const bcrypt = require('bcrypt');
const { query, pool } = require('./index');

async function seedCleanCredentials() {
  const saltRounds = 12;

  const users = [
    { email: 'admin@elabs.kiit.ac.in', name: 'System Administrator (KIIT)', pass: 'Admin123!', role: 'ADMIN' },
    { email: 'organizer@elabs.kiit.ac.in', name: 'Prof. Sarah Jenkins (Organizer)', pass: 'Organizer123!', role: 'ORGANIZER' },
    { email: 'student@elabs.kiit.ac.in', name: 'Aarav Sharma (Student)', pass: 'Student123!', role: 'STUDENT' },
  ];

  for (const u of users) {
    const hash = await bcrypt.hash(u.pass, saltRounds);

    // Insert or update with @elabs.kiit.ac.in
    await query(
      `INSERT INTO users (name, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, 'ACTIVE')
       ON CONFLICT (email) 
       DO UPDATE SET password_hash = $3, role = $4, status = 'ACTIVE'`,
      [u.name, u.email, hash, u.role]
    );

    // Also update existing .edu accounts to match password
    if (u.role === 'ADMIN') {
      await query(`UPDATE users SET password_hash = $1 WHERE email = 'admin@elabs.edu'`, [hash]);
    } else if (u.role === 'ORGANIZER') {
      await query(`UPDATE users SET password_hash = $1 WHERE email LIKE '%organizer%'`, [hash]);
    }
    console.log(`Configured ${u.role}: ${u.email} -> ${u.pass}`);
  }

  await pool.end();
  console.log('ALL SEED ACCOUNTS READY');
}

seedCleanCredentials().catch(console.error);
