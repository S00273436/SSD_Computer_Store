import { randomBytes } from 'node:crypto';

// Keep a single-process development server usable without a configured key.
const localSigningKey = randomBytes(32);

export function jwtSigningKey(): string | Buffer {
    return process.env.JWTSECRET || localSigningKey;
}
