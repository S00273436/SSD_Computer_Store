import { MongoClient, Db, Collection } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.DB_CONN_STRING || "";
const dbName: string = process.env.DB_NAME || "irish-computer-land";
const client: MongoClient = new MongoClient(connectionString);

if(connectionString === "") console.warn("Warning: DB_CONN_STRING is not set in environment variables.");

let db: Db;
export let usersCollection: Collection;
export let computersCollection: Collection;

export async function connectToDatabase() : Promise<void> {
    try{
        await client.connect();
        db = client.db(dbName);
        usersCollection = db.collection("users");
        computersCollection = db.collection("computers");

        console.log(`Connected to database: ${dbName}`);
    } 
    catch (error) {
        console.error("Error connecting to database:", error);
    }
}

export async function closeDatabaseConnection(): Promise<void> {
    try {
        await client.close();
    } catch (error) {
        console.error("Error closing database connection:", error);
    }
}