import * as z from 'zod';

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&,.#_^-])[A-Za-z\d@$!%*?&,.#_^-]{8,}$/;

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      PASSWORD_REGEX,
      'Must include uppercase, lowercase, number, and special character'
    ),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(60, 'Full name must be under 60 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    gender: z.enum(['Male', 'Female'], {
      required_error: 'Please select your gender',
    }),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        PASSWORD_REGEX,
        'Must include uppercase, lowercase, number, and special character'
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const chatMessageSchema = z
  .string()
  .trim()
  .min(1, 'Please enter a health question')
  .max(1000, 'Question is too long (1000 characters max)');

export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be under 60 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters and spaces'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .max(24, 'Phone number is too long')
    .optional()
    .or(z.literal('')),
});

export const drugInteractionSchema = z.object({
  primaryDrug: z
    .string()
    .trim()
    .min(1, 'Please enter your primary medication')
    .max(100, 'Medication name is too long'),
});
