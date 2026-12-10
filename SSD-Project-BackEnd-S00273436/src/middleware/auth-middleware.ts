import { jwtSigningKey } from '../config/jwt';
import { randomUUID } from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { usersCollection } from '../db-context/database-context';

export async function validJWTProvided(req: Request, res: Response, next: NextFunction) {
    const requestId = randomUUID();
    res.setHeader('X-Request-ID', requestId);
    const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') ?? '');
    let subject: string | undefined;
    if (match) {
        try {
            const claims = verify(match[1], jwtSigningKey(), { algorithms: ['HS256'] });
            if (typeof claims !== 'string') subject = claims.sub;
        } catch {
            console.info({ requestId, authentication: 'rejected' });
            return res.sendStatus(403);
        }
    }
    const account = subject && ObjectId.isValid(subject)
        ? await usersCollection.findOne({ _id: new ObjectId(subject) }, { projection: { role: 1 } })
        : null;
    if (!account) {
        console.info({ requestId, authentication: 'rejected' });
        return res.sendStatus(401);
    }
    res.locals.actor = { id: account._id.toHexString(), role: account.role };
    console.info({ requestId, authentication: 'accepted' });
    next();
}

export function isAdmin(req: Request, res: Response, next: NextFunction) {
    if (res.locals.actor.role !== 'admin') return res.sendStatus(403);
    next();
}

export function ownerOrAdmin(req: Request, res: Response, next: NextFunction) {
    if (res.locals.actor.id !== req.params.id && res.locals.actor.role !== 'admin') return res.sendStatus(403);
    next();
}
