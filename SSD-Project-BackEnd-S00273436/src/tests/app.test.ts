import { encryptField, readField, emailLookup } from '../config/pii';
import { client } from '../db-context/database-context';
import { migratePii } from '../services/migrate-pii';
import { randomBytes } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { sign } from 'jsonwebtoken';
import request from 'supertest';
import app from '../app';
import { connectToDatabase, closeDatabaseConnection, usersCollection, computersCollection } from '../db-context/database-context';

describe('Irish Computer Land API', () => {
    const originalSecret = process.env.JWTSECRET;
    const adminId = new ObjectId();
    let adminAuthorization: string;
    let ownerAuthorization: string;
    let createdUserId: string;
    let createdComputerId: string;

    beforeAll(async () => {
        const testSecret = randomBytes(32).toString('hex');
        process.env.JWTSECRET = testSecret;
        adminAuthorization = 'Bearer ' + sign({ sub: adminId.toHexString() }, testSecret, { expiresIn: '5m' });
        await connectToDatabase();
        await usersCollection.insertOne({ _id: adminId, role: 'admin', name: 'Test administrator' });
    });

    afterAll(async () => {
        if (originalSecret === undefined) delete process.env.JWTSECRET;
        else process.env.JWTSECRET = originalSecret;
        await usersCollection.deleteOne({ _id: adminId });
        await closeDatabaseConnection();
    });

    it('authenticates field contents and binds them to the account and field', () => {
        const id = new ObjectId();
        const first = encryptField(id, 'name', 'Test Name');
        const second = encryptField(id, 'name', 'Test Name');
        expect(first.iv).not.toEqual(second.iv);
        expect(readField(id, 'name', first)).toBe('Test Name');
        expect(() => readField(id, 'email', first)).toThrow();
        expect(() => readField(new ObjectId(), 'name', first)).toThrow();
        expect(() => readField(id, 'name', { ...first, data: '' })).toThrow();
    });

    it('migrates a legacy account once and preserves its display values', async () => {
        const fixture = usersCollection.dbName;
        const collection = client.db(fixture).collection('pii_fixture_' + new ObjectId());
        try {
            const { insertedId } = await collection.insertOne({ email: 'legacy@example.test', name: 'Legacy Tester' });
            expect(await migratePii(collection)).toEqual({ migrated: 1, conflicts: 0 });
            expect(await migratePii(collection)).toEqual({ migrated: 0, conflicts: 0 });
            const raw = await collection.findOne({ _id: insertedId });
            expect(readField(insertedId, 'name', raw!.name)).toBe('Legacy Tester');
            expect(raw!.emailLookup).toBe(emailLookup('legacy@example.test'));
        } finally {
            await collection.drop();
        }
    });

    describe('Users', () => {
        it('creates a user', async () => {
            const payload = {
                email: `tester-${Date.now()}@example.com`,
                password: 'Password123!',
                name: 'Integration Tester',
                role: 'admin'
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

            expect(response.body.role).toBe('user');
            createdUserId = response.body.id_of_new_user;
            const raw = await usersCollection.findOne({ _id: new ObjectId(createdUserId) });
            expect(raw?.name.v).toBe(1);
            expect(raw?.email.v).toBe(1);
            expect(raw?.emailLookup).toBe(emailLookup(payload.email));
            expect(JSON.stringify(raw)).not.toContain(payload.email);
            expect(JSON.stringify(raw)).not.toContain(payload.name);
            const login = await request(app).post('/api/auth')
                .send({ email: payload.email, password: payload.password }).expect(201);
            ownerAuthorization = 'Bearer ' + login.body.accessToken;
        });

        it('retrieves the created user by id', async () => {
            const response = await request(app)
                .get(`/api/users/${createdUserId}`)
                .set('Authorization', ownerAuthorization)
                .expect(200);

            expect(response.body).toEqual(
                expect.objectContaining({
                    _id: createdUserId,
                    email: expect.any(String),
                    name: expect.any(String)
                })
            );
        });

        it('enforces directory access, ownership and field permissions', async () => {
            await request(app).get('/api/users').expect(401);
            await request(app).get('/api/users').set('Authorization', ownerAuthorization).expect(403);
            const directory = await request(app).get('/api/users').set('Authorization', adminAuthorization).expect(200);
            const listed = directory.body.find((row: { _id: string }) => row._id === createdUserId);
            expect(listed).toBeDefined();
            expect(listed).not.toHaveProperty('passwordHash');
            await request(app).get('/api/users/' + adminId).set('Authorization', ownerAuthorization).expect(403);
            await request(app).put('/api/users/' + adminId).set('Authorization', ownerAuthorization)
                .send({ name: 'Another name' }).expect(403);
            const profile = '/api/users/' + createdUserId;
            for (const field of [{ role: 'admin' }, { suspended: true }, { passwordHash: 'invalid' }]) {
                await request(app).put(profile).set('Authorization', ownerAuthorization).send(field).expect(400);
            }
            await request(app).put(profile).set('Authorization', adminAuthorization).send({ role: 'admin' }).expect(204);
            await request(app).put(profile).set('Authorization', adminAuthorization).send({ role: 'user' }).expect(204);
            await request(app).get('/api/users').set('Authorization', ownerAuthorization).expect(403);
        });

        it('logs only a request ID and outcome for each authentication decision', async () => {
            const log = jest.spyOn(console, 'info').mockImplementation(() => {});
            try {
                for (const [header, expected, outcome] of [
                    [ownerAuthorization, 200, 'accepted'], ['test-invalid-header', 401, 'rejected']
                ] as const) {
                    const response = await request(app).get('/api/users/' + createdUserId).set('Authorization', header).expect(expected);
                    expect(log).toHaveBeenLastCalledWith({ requestId: response.headers['x-request-id'], authentication: outcome });
                }
            } finally {
                log.mockRestore();
            }
        });

        it('updates the created user', async () => {
            await request(app)
                .put(`/api/users/${createdUserId}`)
                .set('Authorization', ownerAuthorization)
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
                .set('Authorization', adminAuthorization)
                .expect(404);
        });
    });

    describe('Computers', () => {
        it.each([2, 5])('limits the featured cursor before reading %i available products', async count => {
            const products = Array.from({ length: count }, (_, n) => ({ name: 'Fixture ' + n }));
            const limit = jest.fn((max: number) => ({ toArray: async () => products.slice(0, max) }));
            const find = jest.spyOn(computersCollection, 'find');
            find.mockReturnValueOnce({ limit } as unknown as ReturnType<typeof computersCollection.find>);
            try {
                const response = await request(app).get('/api/computers/featured').expect(200);
                expect(limit).toHaveBeenCalledWith(3);
                expect(response.body).toEqual(products.slice(0, 3));
            } finally {
                find.mockRestore();
            }
        });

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
