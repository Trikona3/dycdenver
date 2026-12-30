import { z } from 'zod';

export const signupSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(150)
    .refine(value => !/[<>\p{Cc}]/u.test(value), 'Use plain text for your name.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.').max(254)),
  password: z.string().min(12, 'Choose a password with at least 12 characters.').max(128),
  passwordConfirm: z.string().max(128),
  turnstileToken: z.string().min(1, 'Complete the spam verification.').max(2048),
}).strict().refine(value => value.password === value.passwordConfirm, {
  message: 'Your passwords do not match.',
  path: ['passwordConfirm'],
});
