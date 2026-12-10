export interface UserInterface {
    id: string;
    email: string;
    password: string;
    passwordHash?: string;
    name: string;
    createdAt: Date;
    role?: string;

    // New schema changes
    lastLoginAt?: Date;
    createdBy?: string;
    suspended?: boolean;
}
