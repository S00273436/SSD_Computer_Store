import { Cart } from "./cart";

export enum role {
    admin = 'admin',
    user = 'user'
}

export interface User { 
    id: string;
    email: string;
    password: string;
    passwordHash?: string;
    name: string;
    createdAt: Date;
    cart: Cart[];
    role?: role;

    // New schema changes 
    lastLoginAt?: Date;
    createdBy?: string;
    suspended?: boolean;
}