const bcrypt = require('./backend/node_modules/bcrypt');
const { query, pool } = require('./backend/src/db');

async function seedRollStudent() {
  try {
    const passwordHash = await bcrypt.hash('Student123!', 10);
    const email = '21051234@kiit.ac.in';
    const name = 'Aarav Sharma';

    const check = await query('SELECT id, email, role FROM users WHERE email = $1', [email]);
    if (check.rows.length === 0) {
      await query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'STUDENT')`,
        [name, email, passwordHash]
      );
      console.log(`Successfully created student user: ${email}`);
    } else {
      console.log(`User ${email} already exists.`);
    }
  } catch (err) {
    console.error('Error seeding roll student:', err);
  } finally {
    await pool.end();
  }
}

seedRollStudent();
