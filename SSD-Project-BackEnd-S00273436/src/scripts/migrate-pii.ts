import { connectToDatabase, closeDatabaseConnection, usersCollection } from '../db-context/database-context';
import { migratePii } from '../services/migrate-pii';

async function run() {
    try {
        await connectToDatabase();
        const result = await migratePii(usersCollection);
        console.log(result);
        if (result.conflicts) process.exitCode = 1;
    } catch {
        console.error('Migration incomplete. Check the key, database access and duplicate emails before retrying.');
        process.exitCode = 1;
    } finally {
        await closeDatabaseConnection();
    }
}
void run();
