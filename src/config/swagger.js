const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'PrimeTrade Backend API',
            version: '1.0.0',
            description:
                'Scalable REST API with JWT Authentication & Role-Based Access Control. Built for the PrimeTrade Backend Developer Assignment.',
            contact: {
                name: 'Punit',
                email: 'punit@example.com',
            },
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        _id: { type: 'string', example: '660a1f2e3b4c5d6e7f8a9b0c' },
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
                Task: {
                    type: 'object',
                    properties: {
                        _id: { type: 'string', example: '660a1f2e3b4c5d6e7f8a9b0c' },
                        title: { type: 'string', example: 'Complete API assignment' },
                        description: { type: 'string', example: 'Build REST API with auth' },
                        status: {
                            type: 'string',
                            enum: ['pending', 'in-progress', 'completed'],
                            example: 'pending',
                        },
                        priority: {
                            type: 'string',
                            enum: ['low', 'medium', 'high'],
                            example: 'medium',
                        },
                        user: { type: 'string', example: '660a1f2e3b4c5d6e7f8a9b0c' },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
                AuthResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        error: { type: 'string', example: 'Resource not found' },
                    },
                },
            },
        },
    },
    apis: ['./src/routes/v1/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
