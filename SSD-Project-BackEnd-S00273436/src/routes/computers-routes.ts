/**
 * @swagger
 * components:
 *   schemas:
 *     ComputerInput:
 *       type: object
 *       required:
 *         [name, description, category, price, stock,
 *          imageUrl, rating, cpu, gpu, ram, storage, os, weight, dimensions]
 *       properties:
 *         name: { type: string }
 *         description: { type: string }
 *         category: { type: string }
 *         price: { type: number }
 *         stock: { type: integer }
 *         imageUrl:
 *           type: array
 *           items: { type: string }
 *         rating: { type: number }
 *         cpu: { type: string }
 *         gpu: { type: string }
 *         ram: { type: string }
 *         storage: { type: string }
 *         os: { type: string }
 *         weight: { type: string }
 *         dimensions: { type: string }
 *     ComputerUpdate:
 *       type: object
 *       properties:
 *         name: { type: string }
 *         description: { type: string }
 *         category: { type: string }
 *         price: { type: number }
 *         stock: { type: integer }
 *         imageUrl:
 *           type: array
 *           items: { type: string }
 *         rating: { type: number }
 *         cpu: { type: string }
 *         gpu: { type: string }
 *         ram: { type: string }
 *         storage: { type: string }
 *         os: { type: string }
 *         weight: { type: string }
 *         dimensions: { type: string }
 */

import express, {Router} from 'express';
import * as computersController from '../controllers/computers-controller';
import { validJWTProvided, isAdmin } from '../middleware/auth-middleware';

const router: Router = express.Router();

router.get('/featured', computersController.getFeaturedComputers);

router.get('/', computersController.getAllComputers);
router.get('/:id', computersController.getComputerById);
router.post('/', validJWTProvided, isAdmin, computersController.createComputer);
router.delete('/:id', validJWTProvided, isAdmin, computersController.deleteComputer);
router.put('/:id', validJWTProvided, isAdmin, computersController.updateComputer);

export default router;