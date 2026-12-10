import swaggerJSDoc from 'swagger-jsdoc';

const swaggerSpec = swaggerJSDoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Irish Computer Land API',
            version: '1.0.0',
            description: 'REST API for managing the Irish Computer Land catalog and users',
        },
        servers: [{ url: 'http://localhost:3000', description: 'Development server' }],
    },
    apis: ['src/controllers/*.ts', 'src/routes/*.ts'],
});

export default swaggerSpec;