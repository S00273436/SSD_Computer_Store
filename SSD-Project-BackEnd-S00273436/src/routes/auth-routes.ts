import express, {Router} from 'express';
import { createCheckoutSession, handleLogin } from '../controllers/auth-controller';

const router: Router = express.Router();

router.post('/',  handleLogin);
router.post('/checkout',  createCheckoutSession);

export default router;