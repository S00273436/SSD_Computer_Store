/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management
 */

import { Request, Response } from 'express';
import { adminUpdate, profileUpdate } from '../bussines-rules/user-schema';
import * as usersService from '../services/users-service';

/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: [Users]
 *     summary: List all users
 *     responses:
 *       200:
 *         description: Array of users
 */
export const getUsers = async (req: Request, res: Response) => {
    const users = await usersService.getUsers();
    return res.json(users);
}

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get a user by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: User found
 *       404:
 *         description: User not found
 */
export const getUserById = async (req: Request, res: Response) => { 
    const userId = req.params.id as string;
    const user = await usersService.getUserById(userId);

    if(user) {
        return res.json(user);
    }

    return res.status(404).json({ message: `User with ID ${userId} not found` });
}

/**
 * @swagger
 * /api/users:
 *   post:
 *     tags: [Users]
 *     summary: Create a user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *     responses:
 *       201:
 *         description: User created
 *       400:
 *         description: Validation error
 */
export const createUser = async (req: Request, res: Response) => { 
    const result = await usersService.createUser(req.body);

    if('errors' in result) {
        return res.status(400).json({ errors: result.errors });
    }
    
    if(!result.acknowledged) {
        return res.status(500).json({ message: "Failed to create user" });
    }

    res.status(201).json({ id_of_new_user: result.insertedId, ...result.profile });
}

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     tags: [Users]
 *     summary: Update a user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdate'
 *     responses:
 *       204:
 *         description: User updated
 *       404:
 *         description: User not found
 */
export const updateUser = async (req: Request, res: Response) => { 
    const userId = req.params.id as string;
    const schema = res.locals.actor.role === 'admin' ? adminUpdate : profileUpdate;
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ message: 'Invalid profile update' });
    }
    const updatedUser = parsed.data;

    const result = await usersService.updateUser(userId, updatedUser);
    if ('duplicateEmail' in result) return res.status(409).json({ message: 'Email already in use' });
    if(result.acknowledged == true && result.modifiedCount > 0) {
        return res.status(204).send();
    }
    
    return res.status(404).json({ message: `User with ID ${userId} not found` });
}

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Delete a user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: User deleted
 *       404:
 *         description: User not found
 */
export const deleteUser = async (req: Request, res: Response) => { 
    const userId = req.params.id as string;
    const result = await usersService.deleteUser(userId);

    if(result.acknowledged == true && result.deletedCount > 0) {
        return res.status(204).send();
    }

    return res.status(404).json({ message: `User with ID ${userId} not found` });
}

