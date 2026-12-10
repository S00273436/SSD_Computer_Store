import app from './app';
import { connectToDatabase } from './db-context/database-context';
import { emailLookup } from './config/pii';

async function start() {
    emailLookup('startup-key-check');
    await connectToDatabase();
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log('Server running on port ' + port));
}
start().catch(() => { console.error('Startup failed. Check database and PII key configuration.'); process.exit(1); });
