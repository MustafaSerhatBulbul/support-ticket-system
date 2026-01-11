import { z } from 'zod';

export const UserRole = z.enum(['admin', 'user']);

export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  passwordHash: z.string(),
  role: UserRole,
  createdAt: z.string(),
});

export const SignupSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type User = z.infer<typeof UserSchema>;
export type UserRole = z.infer<typeof UserRole>;
export type SignupInput = z.infer<typeof SignupSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

