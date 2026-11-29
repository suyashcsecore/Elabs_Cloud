const { z } = require('zod');

// Restrict registration to KIIT emails: roll number format for students (e.g. 21051234@kiit.ac.in) or institutional @elabs.kiit.ac.in / @kiit.ac.in
const studentKiitEmailRegex = /^([0-9]{6,12}|[a-zA-Z0-9._%+-]+)@(elabs\.)?kiit\.ac\.in$/i;

// Schema for student registration (FR-001, FR-002)
const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100),
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .max(255)
    .regex(studentKiitEmailRegex, 'Registration is restricted to official KIIT emails (e.g. rollno@kiit.ac.in)'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(100)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

// Schema for user login (FR-004)
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .regex(studentKiitEmailRegex, 'Login is restricted to official KIIT emails (e.g. rollno@kiit.ac.in or institutional email)'),
  password: z.string().min(1, 'Password is required'),
});

module.exports = {
  registerSchema,
  loginSchema,
};
