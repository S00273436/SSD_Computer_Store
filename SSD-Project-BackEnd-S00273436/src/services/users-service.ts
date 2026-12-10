import { ObjectId } from "mongodb";
import { usersCollection } from "../db-context/database-context";
import { User } from "../models/user";
import { UserSchema } from "../bussines-rules/user-schema";
import { ZodError } from "zod";
import { hash } from "argon2";

export async function getUsers() {
    return usersCollection.find({}).project({ password: 0, passwordHash: 0 }).toArray();
}

export async function createUser(user: User) {
    try {
        const validatedUser = await UserSchema.parseAsync(user);
        const existingUser = await usersCollection.findOne({ email: validatedUser.email });
        if(existingUser) {
            return {
                acknowledged: false,
                errors: [{ field: "email", message: "Email already in use" }]
            };
        }
        const { password, ...userWithoutPassword } = validatedUser;
        const userToInsert = {
            ...userWithoutPassword,
            passwordHash: await hash(password)
        };

        const result = await usersCollection.insertOne(userToInsert);
        return result;
    }
    catch (error) {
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
        const user = await usersCollection.findOne({ _id: new ObjectId(id) }, { projection: { password: 0, passwordHash: 0 } });
        return user;
    }
    catch (error) {
        console.error("Error fetching user by ID:", error);
        throw error;
    }
}

export async function updateUser(id: string, user: User) {
    if (!ObjectId.isValid(id)) {
        return { acknowledged: false, modifiedCount: 0 };
    }

    try {
        const { password, ...userWithoutPassword } = user;
        const updatePayload = {
            ...userWithoutPassword
        } as Partial<User>;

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