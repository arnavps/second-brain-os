import Fastify from 'fastify';
import cors from '@fastify/cors';
import environment from './env/environment';
import { captureRoutes } from './routes/captures';

// Create Fastify instance
const fastify = Fastify({
    logger: true,
});

// Register CORS
// fastify.register(cors, {
//     origin: '*', // In production, specify your frontend domain
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization'],
// });

// Register routes
fastify.register(captureRoutes);

// Health check endpoint
fastify.get('/health', async () => {
    return { status: 'OK', timestamp: new Date().toISOString() };
});

// Root endpoint
fastify.get('/', async () => {
    return {
        message: 'Second Brain OS API Server',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    };
});

// Start the server
const start = async () => {
    try {
        await fastify.listen({ port: environment.PORT, host: '0.0.0.0' });
        console.log(`Server listening on port ${environment.PORT}`);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();