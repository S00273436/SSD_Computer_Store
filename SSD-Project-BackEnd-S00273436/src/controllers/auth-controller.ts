import { emailFilter } from '../services/users-service';
import { readField } from '../config/pii';
import { jwtSigningKey } from '../config/jwt';
import { Request, Response } from 'express';
import { usersCollection } from '../db-context/database-context';
import { WithId } from 'mongodb';
import { User } from '../models/user';
import * as argon2 from 'argon2';
import { sign as jwtSign } from 'jsonwebtoken'
import { Computer } from '../models/computer';
import Stripe from 'stripe';


const createAccessToken = (user: WithId<Pick<User, 'email' | 'name' | 'role'>>): string => {
    return jwtSign(
        { sub: user._id.toHexString(), email: user.email, name: user.name, role: user.role },
        jwtSigningKey(),
        { algorithm: 'HS256', expiresIn: '2m' }
    );
};

/**
 * @swagger
 * /api/auth/:
 *   post:
 *     summary: Logs in a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address.
 *               password:
 *                 type: string
 *                 format: password
 *                 description: User's password.
 *     responses:
 *       201:
 *         description: User logged in successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                   description: JWT access token.
 *       400:
 *         description: Bad request, email and password are required.
 *       401:
 *         description: Unauthorized, invalid email or password.
 */
export const handleLogin = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const dummyHash = await argon2.hash("time wasting");

    if(!email || !password) { 
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await usersCollection.findOne(emailFilter(email));

    if (user && user.passwordHash) {
        if (user.suspended) {
            return res.status(403).json({
                message: 'Account is suspended.'
            });
        }

        const isPasswordValid = await argon2.verify(user.passwordHash, password);

        if (isPasswordValid) {
            await usersCollection.updateOne(
                { _id: user._id },
                { $set: { lastLoginAt: new Date() } }
            );

            return res.status(201).json({ accessToken: createAccessToken({
                _id: user._id, email: readField(user._id, 'email', user.email),
                name: readField(user._id, 'name', user.name), role: user.role
            }) });
        }
        else {
            return res.status(401).json({
                message: 'Invalid email or password!'
            });
        }
    }

    await argon2.verify(dummyHash, password,);
    return res.status(401).json({
        message: 'Invalid email or password!'
    });
}

export const createCheckoutSession = async (req: Request, res: Response) => {
        try{
            const items = req.body.items as Computer[];
            const cartUrl = req.body.cartUrl as string;
            const mainPageUrl = req.body.mainPageUrl as string;
            const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

            const session = await stripe.checkout.sessions.create({
                line_items: items.map(item => ({
                    price_data: {
                        currency: 'eur',
                        product_data: { 
                            name: item.name,
                            description: item.description,
                            images: item.imageUrl
                        },
                        unit_amount: Math.round(item.price * 100)
                    },
                    quantity: 1
                })),
                mode: 'payment',
                success_url: `${mainPageUrl}/catalog`,
                cancel_url: `${cartUrl}`,
            });

            res.json({ url: session.url });
        }
        catch(error) {
            console.error("Error creating checkout session:", error);
            res.status(500).json({ message: "Failed to create checkout session" });
        }
    }
