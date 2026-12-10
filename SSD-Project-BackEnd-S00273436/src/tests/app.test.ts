import { randomBytes } from 'node:crypto';
import { sign } from 'jsonwebtoken';
import request from 'supertest';
import app from '../app';
import { connectToDatabase, closeDatabaseConnection } from '../db-context/database-context';

describe('Irish Computer Land API', () => {
    const originalSecret = process.env.JWTSECRET;
    let adminAuthorization: string;
    let createdUserId: string;
    let createdComputerId: string;

    beforeAll(async () => {
        const testSecret = randomBytes(32).toString('hex');
        process.env.JWTSECRET = testSecret;
        adminAuthorization = 'Bearer ' + sign({ role: 'admin' }, testSecret, { expiresIn: '5m' });
        await connectToDatabase();
    });

    afterAll(async () => {
        if (originalSecret === undefined) delete process.env.JWTSECRET;
        else process.env.JWTSECRET = originalSecret;
        await closeDatabaseConnection();
    });

    describe('Users', () => {
        it('creates a user', async () => {
            const payload = {
                email: `tester-${Date.now()}@example.com`,
                password: 'Password123!',
                name: 'Integration Tester'
            };

            const response = await request(app)
                .post('/api/users')
                .send(payload)
                .expect(201);

            expect(response.body).toEqual(
                expect.objectContaining({
                    id_of_new_user: expect.any(String),
                    email: payload.email,
                    name: payload.name
                })
            );

            createdUserId = response.body.id_of_new_user;
        });

        it('retrieves the created user by id', async () => {
            const response = await request(app)
                .get(`/api/users/${createdUserId}`)
                .expect(200);

            expect(response.body).toEqual(
                expect.objectContaining({
                    _id: createdUserId,
                    email: expect.any(String),
                    name: expect.any(String)
                })
            );
        });

        it('updates the created user', async () => {
            await request(app)
                .put(`/api/users/${createdUserId}`)
                .send({
                    email: `updated-${Date.now()}@example.com`,
                    password: 'Password123!',
                    name: 'Updated Tester'
                })
                .expect(204);
        });

        it('deletes the created user', async () => {
            await request(app)
                .delete(`/api/users/${createdUserId}`)
                .set('Authorization', adminAuthorization)
                .expect(204);

            await request(app)
                .get(`/api/users/${createdUserId}`)
                .expect(404);
        });
    });

    describe('Computers', () => {
        it('creates a computer', async () => {
            const payload = {
                name: 'Integration Test PC',
                description: 'Machine used for integration testing',
                category: 'Gaming computer',
                price: 1499.99,
                stock: 5,
                imageUrl: ['https://example.com/integration-test-pc.png'],
                rating: 4.4,
                cpu: 'Intel Core i7-13700K',
                gpu: 'NVIDIA GeForce RTX 4070',
                ram: '32GB DDR5',
                storage: '1TB NVMe SSD',
                os: 'Windows',
                weight: '8 kg',
                dimensions: '40 x 20 x 45 cm'
            };

            const response = await request(app)
                .post('/api/computers')
                .set('Authorization', adminAuthorization)
                .send(payload)
                .expect(201);

            expect(response.body).toEqual(
                expect.objectContaining({
                    id_of_new_computer: expect.any(String),
                    name: payload.name,
                    price: payload.price
                })
            );

            createdComputerId = response.body.id_of_new_computer;
        });

        it('retrieves the created computer by id', async () => {
            const response = await request(app)
                .get(`/api/computers/${createdComputerId}`)
                .expect(200);

            expect(response.body).toEqual(
                expect.objectContaining({
                    _id: createdComputerId,
                    name: expect.any(String),
                    price: expect.any(Number)
                })
            );
        });

        it('updates the created computer', async () => {
            const response = await request(app)
                .put(`/api/computers/${createdComputerId}`)
                .set('Authorization', adminAuthorization)
                .send({
                    price: 1299.99,
                    stock: 3
                })
                .expect(200);

            expect(response.body).toEqual(
                expect.objectContaining({
                    id_new_computer: createdComputerId,
                    price: 1299.99,
                    stock: 3
                })
            );
        });

        it('deletes the created computer', async () => {
            await request(app)
                .delete(`/api/computers/${createdComputerId}`)
                .set('Authorization', adminAuthorization)
                .expect(204);

            await request(app)
                .get(`/api/computers/${createdComputerId}`)
                .expect(404);
        });
    });
});
