const { query } = require('../db');
const authService = require('../services/authService');
const config = require('../config');

// Helper to determine secure cookie options
const getCookieOptions = () => ({
  httpOnly: true,
  secure: config.isProduction,
  sameSite: config.isProduction ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});

/**
 * POST /api/auth/clerk-sync
 * Synchronizes a Clerk authenticated user with the PostgreSQL database.
 * Enforces that students have an official KIIT email (@kiit.ac.in).
 */
const syncClerkUser = async (req, res, next) => {
  try {
    const { clerkId, email, name, role = 'STUDENT' } = req.body;

    if (!email) {
      return res.status(400).json({ error: { message: 'Email is required from Clerk' } });
    }

    // Verify KIIT institutional domain restriction
    const kiitRegex = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;
    if (!kiitRegex.test(email)) {
      return res.status(403).json({
        error: {
          code: 'KIIT_DOMAIN_RESTRICTED',
          message: 'Access is restricted to official KIIT email addresses (e.g. rollno@kiit.ac.in).',
        },
      });
    }

    // Check if user exists in PostgreSQL
    const existing = await query('SELECT * FROM users WHERE email = $1', [email]);
    let user;

    if (existing.rows.length > 0) {
      user = existing.rows[0];
      // Update name if changed
      if (name && name !== user.name) {
        await query('UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2', [name, user.id]);
        user.name = name;
      }
    } else {
      // Create user record
      const insertRes = await query(
        `INSERT INTO users (name, email, password_hash, role, status)
         VALUES ($1, $2, 'CLERK_MANAGED_AUTH', $3, 'ACTIVE')
         RETURNING id, name, email, role, status, created_at`,
        [name || email.split('@')[0], email, role]
      );
      user = insertRes.rows[0];
    }

    // Generate local JWT token for PostgreSQL backend services
    const token = authService.generateToken(user);
    res.cookie(config.jwt.cookieName, token, getCookieOptions());

    return res.status(200).json({
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  syncClerkUser,
};
