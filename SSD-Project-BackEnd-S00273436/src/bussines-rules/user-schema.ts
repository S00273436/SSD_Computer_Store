import * as z from "zod"; 

const UserSchema = z.object({ 
    email: z.email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters long"),
    passwordHash: z.optional(z.string()),
    name: z.string().min(1).max(100, "Name must be between 1 and 100 characters long"),
    createdAt: z.date().default(() => new Date()),
    role: z.enum(['admin', 'user']).optional(),
});

export { UserSchema };