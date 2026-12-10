/**
 * @swagger
 * components:
 *   schemas:
 *     UserInput:
 *       type: object
 *       required: [email, password, name]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *           minLength: 8
 *         name:
 *           type: string
 *     UserUpdate:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *           minLength: 8
 *         name:
 *           type: string
 */


import express, {Router} from 'express';
import { getUsers, getUserById, createUser, deleteUser, updateUser } from '../controllers/users-controller';
import { validJWTProvided, isAdmin } from '../middleware/auth-middleware';

const router: Router = express.Router();

router.get('/', getUsers);
router.get('/:id', getUserById);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', validJWTProvided , isAdmin, deleteUser);

export default router;