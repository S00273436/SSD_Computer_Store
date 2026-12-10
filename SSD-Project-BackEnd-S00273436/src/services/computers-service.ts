import { ObjectId } from "mongodb";
import { computersCollection } from "../db-context/database-context";
import { Computer } from "../models/computer";
import { ComputerSchema } from "../bussines-rules/computer-schema";
import { ZodError } from "zod";

export async function getAllComputers() {
    const computers = await computersCollection.find({}).toArray() || [];
    return computers;
}

export async function getFeaturedComputers() { 
    const computers = (await computersCollection.find({}).toArray()).slice(0, 3) || [];
    return computers;
}

export async function getComputerById(id: string) {
    if(!ObjectId.isValid(id)) {
        return null;
    }

    try {
        const computer = await computersCollection.findOne({ _id: new ObjectId(id) });
        return computer;
    }
    catch (error) {
        console.error("Error fetching computer by ID:", error);
        throw error;
    }

}

export async function createComputer(computer: Computer) {
    try {
        const validatedComputer = await ComputerSchema.parseAsync(computer);
        const result = await computersCollection.insertOne(validatedComputer);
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
        console.error("Error creating computer:", error);
        throw error;
    }
}

export async function updateComputer(id: string, computer: Computer) {
    if(!ObjectId.isValid(id)) {
        return {acknowledged: false, modifiedCount: 0};
    }

    try {
        const result = await computersCollection.updateOne(
            { _id: new ObjectId(id) },
            { $set: computer }
        );
        return result;
    }
    catch(error) {
        console.error("Error updating computer:", error);
        throw error;
    }
}

export async function deleteComputer(id: string) { 
    if(!ObjectId.isValid(id)) {
        return {acknowledged: false, deletedCount: 0};
    }

    try {
        const result = await computersCollection.deleteOne({ _id: new ObjectId(id) });
        return result;
    }
    catch (error) {
        console.error("Error deleting computer:", error);
        throw error;
    }
}