import * as z from 'zod';

export const UserSchema = z.object({
    email: z.email().toLowerCase(),
    name: z.string().min(1).max(100),
    password: z.string().min(8)
});

export const profileUpdate = z.object({
    email: z.string().optional(),
    name: z.string().optional(),
    password: z.string().optional()
}).strict();
export const adminUpdate = profileUpdate.extend({
    role: z.enum(['admin', 'user']).optional(),
    suspended: z.boolean().optional()
});
