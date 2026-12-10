import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { ObjectId } from 'mongodb';

type Field = 'email' | 'name';
interface Envelope { v: 1; iv: string; tag: string; data: string }

function key(purpose: string) {
    const encoded = process.env.PII_MASTER_KEY;
    if (!encoded || !/^[A-Za-z0-9+/]{43}=$/.test(encoded))
        throw new Error('PII_MASTER_KEY must contain a base64-encoded 32-byte key');
    return Buffer.from(hkdfSync('sha256', Buffer.from(encoded, 'base64'), 'irish-computer-land/v1', purpose, 32));
}

export function emailLookup(email: string) {
    return createHmac('sha256', key('lookup')).update(email.toLowerCase()).digest('hex');
}

export function encryptField(id: ObjectId, field: Field, value: string): Envelope {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key('fields'), iv);
    cipher.setAAD(Buffer.from(id.toHexString() + ':' + field));
    const data = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    return { v: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') };
}

export function readField(id: ObjectId, field: Field, value: Envelope | string): string {
    if (typeof value === 'string') return value; // Existing accounts during migration
    if (value.v !== 1) throw new Error('Unknown PII envelope version');
    const cipher = createDecipheriv('aes-256-gcm', key('fields'), Buffer.from(value.iv, 'base64'), { authTagLength: 16 });
    cipher.setAAD(Buffer.from(id.toHexString() + ':' + field));
    cipher.setAuthTag(Buffer.from(value.tag, 'base64'));
    return Buffer.concat([cipher.update(Buffer.from(value.data, 'base64')), cipher.final()]).toString('utf8');
}
