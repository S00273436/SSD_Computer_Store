/**
 * @swagger
 * tags:
 *   name: Computers
 *   description: Computer catalog
 */

import { Request, Response } from 'express';
import { Computer } from '../models/computer';
import * as computersService from '../services/computers-service';

/**
 * @swagger
 * /api/computers:
 *   get:
 *     tags: [Computers]
 *     summary: List all computers
 *     responses:
 *       200:
 *         description: Array of computers
 */
export const getAllComputers = async (req: Request, res: Response) => { 
    const computers = await computersService.getAllComputers();
    return res.json(computers);
}

/**
 * @swagger
 * /api/computers/featured:
 *   get:
 *     tags: [Computers]
 *     summary: Get featured computers
 *     responses:
 *       200:
 *         description: Array of featured computers
 */

export const getFeaturedComputers = async (req: Request, res: Response) => { 
    const computers = await computersService.getFeaturedComputers();
    return res.json(computers);
}

/**
 * @swagger
 * /api/computers/{id}:
 *   get:
 *     tags: [Computers]
 *     summary: Get a computer by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Computer found
 *       404:
 *         description: Computer not found
 */
export const getComputerById = async (req: Request, res: Response) => { 
    const computerId = req.params.id as string;
    const computer = await computersService.getComputerById(computerId);

    if(computer) {
        return res.json(computer);
    }
    return res.status(404).json({ message: `Computer with ID ${computerId} not found` });
}

/**
 * @swagger
 * /api/computers:
 *   post:
 *     tags: [Computers]
 *     summary: Create a computer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ComputerInput'
 *     responses:
 *       201:
 *         description: Computer created
 *       400:
 *         description: Validation error
 */
export const createComputer = async (req: Request, res: Response) => { 
    const newComputer = req.body as Computer;
    const result = await computersService.createComputer(newComputer);

    if('errors' in result) {
        return res.status(400).json({ errors: result.errors });
    }

    if(!result.acknowledged) {
        return res.status(500).json({ message: "Failed to create computer" });
    }
    res.status(201).json({ id_of_new_computer: result.insertedId, ...newComputer });
}

/**
 * @swagger
 * /api/computers/{id}:
 *   put:
 *     tags: [Computers]
 *     summary: Update a computer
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
 *             $ref: '#/components/schemas/ComputerUpdate'
 *     responses:
 *       200:
 *         description: Computer updated
 *       404:
 *         description: Computer not found
 */
export const updateComputer = async (req: Request, res: Response) => { 
    const computerId = req.params.id as string;
    const updatedComputer = req.body as Computer;

    const result = await computersService.updateComputer(computerId, updatedComputer);

    if(result.acknowledged == true && result.modifiedCount > 0) {
        return res.status(200).json({ id_new_computer: computerId, ...updatedComputer });
    }
}

/**
 * @swagger
 * /api/computers/{id}:
 *   delete:
 *     tags: [Computers]
 *     summary: Delete a computer
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Computer deleted
 *       404:
 *         description: Computer not found
 */
export const deleteComputer = async (req: Request, res: Response) => { 
    const computerId = req.params.id as string;
    const result = await computersService.deleteComputer(computerId);

    if(result.acknowledged == true && result.deletedCount > 0) {
        return res.status(204).send();
    }
    return res.status(404).json({ message: `Computer with ID ${computerId} not found` });
}