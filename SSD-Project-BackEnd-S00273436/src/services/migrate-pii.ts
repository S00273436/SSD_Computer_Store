import { Collection, Document } from 'mongodb';
import { encryptField, readField, emailLookup } from '../config/pii';

// Match the values read so a concurrent profile update cannot be overwritten.
export async function migratePii(users: Collection) {
    let migrated = 0;
    let conflicts = 0;
    for await (const user of users.find({}, { projection: { email: 1, name: 1, emailLookup: 1 } })) {
        const filter: Document = { _id: user._id };
        const fields: Document = {};
        for (const field of ['email', 'name'] as const) {
            const value = user[field];
            if (value === undefined) continue;
            const plain = readField(user._id, field, value);
            if (typeof value === 'string') {
                fields[field] = encryptField(user._id, field, plain);
                filter[field] = value;
            }
            if (field === 'email' && user.emailLookup !== emailLookup(plain)) {
                fields.emailLookup = emailLookup(plain);
                filter.email = value;
            }
        }
        if (!Object.keys(fields).length) continue;
        const result = await users.updateOne(filter, { $set: fields });
        migrated += result.modifiedCount;
        if (!result.matchedCount) conflicts++;
    }
    return { migrated, conflicts };
}
