import express, { type Request, type Response } from 'express';
import usersRoutes from './routes/users-routes';
import { connectToDatabase } from './db-context/database-context';
import computersRoutes from './routes/computers-routes';
import authRoutes from './routes/auth-routes';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';
import cors from 'cors';

const app = express();
app.use(cors());

app.use(express.json());
app.use('/api/users', usersRoutes);
app.use('/api/computers', computersRoutes);
app.use('/api/auth', authRoutes);
connectToDatabase();

app.get('/', (req: Request, res: Response) => { res.send('Hello World!'); });

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;