import { emailLookup, encryptField, readField } from "../config/pii";
import { Document, ObjectId, WithId, MongoServerError } from "mongodb";
import { usersCollection } from "../db-context/database-context";

import { UserSchema, adminUpdate } from "../bussines-rules/user-schema";
import { z, ZodError } from "zod";
import { hash } from "argon2";

const profileFields = { _id: 1, name: 1, email: 1, role: 1, suspended: 1, createdAt: 1, lastLoginAt: 1 };

function readProfile(row: WithId<Document>) {
    return { ...row, name: row.name === undefined ? undefined : readField(row._id, 'name', row.name),
        email: row.email === undefined ? undefined : readField(row._id, 'email', row.email) };
}

export function emailFilter(email: string) {
    return { $or: [{ emailLookup: emailLookup(email) }, { email: email.toLowerCase() }] };
}

export async function getUsers() {
    const rows = await usersCollection.find({}).project<WithId<Document>>(profileFields).toArray();
    return rows.map(readProfile);
}

export async function createUser(user: unknown) {
    try {
        const validatedUser = await UserSchema.parseAsync(user);
        const existingUser = await usersCollection.findOne(emailFilter(validatedUser.email), { projection: { _id: 1 } });
        if(existingUser) {
            return {
                acknowledged: false,
                errors: [{ field: "email", message: "Email already in use" }]
            };
        }
        const { password, ...userWithoutPassword } = validatedUser;
        const _id = new ObjectId();
        const userToInsert = {
            _id,
            name: encryptField(_id, 'name', validatedUser.name),
            email: encryptField(_id, 'email', validatedUser.email),
            emailLookup: emailLookup(validatedUser.email),
            role: "user",
            createdAt: new Date(),
            passwordHash: await hash(password)
        };

        const result = await usersCollection.insertOne(userToInsert);
        return { ...result, profile: { ...userWithoutPassword, role: userToInsert.role, createdAt: userToInsert.createdAt } };
    }
    catch (error) {
        if (error instanceof MongoServerError && error.code === 11000) {
            return { acknowledged: false, errors: [{ field: 'email', message: 'Email already in use' }] };
        }
        if(error instanceof ZodError) { 
            return {
                acknowledged: false,
                errors: error.issues.map(issue => ({
                    field: issue.path.join('.'),
                    message: issue.message
                }))
            };
        }
        console.error("Error creating user:", error);
        throw error;
    }
}

export async function getUserById(id: string) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    try {
        const user = await usersCollection.findOne({ _id: new ObjectId(id) }, { projection: profileFields });
        return user ? readProfile(user) : null;
    }
    catch (error) {
        console.error("Error fetching user by ID:", error);
        throw error;
    }
}

export async function updateUser(id: string, user: z.infer<typeof adminUpdate>) {
    if (!ObjectId.isValid(id)) {
        return { acknowledged: false, modifiedCount: 0 };
    }

    try {
        const { password, name, email, ...rest } = user;
        const oid = new ObjectId(id);
        const updatePayload: Document = { ...rest };
        if (name !== undefined) updatePayload.name = encryptField(oid, 'name', name);
        if (email !== undefined) {
            const duplicate = await usersCollection.findOne({ ...emailFilter(email), _id: { $ne: oid } }, { projection: { _id: 1 } });
            if (duplicate) return { acknowledged: false, modifiedCount: 0, duplicateEmail: true };
            updatePayload.email = encryptField(oid, 'email', email.toLowerCase());
            updatePayload.emailLookup = emailLookup(email);
        }

        if(password) {
            updatePayload.passwordHash = await hash(password);
        }

        const result = await usersCollection.updateOne(
            { _id: new ObjectId(id) },
            {
                $set: updatePayload,
                $unset: { password: "" }
            }
        );
        return result;
    }
    catch(error) {
        if (error instanceof MongoServerError && error.code === 11000)
            return { acknowledged: false, modifiedCount: 0, duplicateEmail: true };
        console.error("Error updating user:", error);
        throw error;
    }
}

export async function deleteUser(id: string) {
    if (!ObjectId.isValid(id)) {
        return { acknowledged: false, deletedCount: 0 };
    }

    try {
        const result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
        return result;
    }
    catch (error) {
        console.error("Error deleting user:", error);
        throw error;
    }
}