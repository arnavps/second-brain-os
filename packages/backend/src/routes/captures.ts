import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { authenticateUser } from '../services/authService';
import { captureProcessingService, CaptureData } from '../services/captureProcessingService';

// Define Zod schemas for request validation
const createCaptureSchema = z.object({
    type: z.enum(['bookmark', 'screenshot', 'note', 'highlight', 'file']),
    content: z.string().min(1),
    metadata: z.record(z.unknown()).optional().default({}),
});

const searchQuerySchema = z.object({
    q: z.string().min(1, 'Search query is required'),
});

const paginationSchema = z.object({
    offset: z.coerce.number().int().min(0).default(0),
    limit: z.coerce.number().int().min(1).max(100).default(10),
});

export async function captureRoutes(fastify: FastifyInstance) {
    // POST /api/captures - Create a new capture
    fastify.post('/api/captures', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // Authenticate user
            const user = await authenticateUser(request, reply);

            // Validate request body
            const parsedBody = createCaptureSchema.safeParse(request.body);
            if (!parsedBody.success) {
                return reply.status(400).send({
                    error: 'Validation failed',
                    details: parsedBody.error.format(),
                });
            }

            const captureData = parsedBody.data;

            // Process the capture (extract text, generate embeddings, store, find connections)
            const processedCapture = await captureProcessingService.processCapture(user, {
                type: captureData.type,
                content: captureData.content,
                metadata: {
                    ...captureData.metadata,
                    source: (captureData.metadata as any)?.source || 'api', // Ensure source is provided
                },
            });

            // Return success response
            return reply.status(201).send({
                success: true,
                data: {
                    id: processedCapture.id,
                    type: processedCapture.type,
                    content: processedCapture.content.substring(0, 100) + '...', // Truncate content in response
                    metadata: processedCapture.metadata,
                    createdAt: processedCapture.createdAt,
                },
            });
        } catch (error) {
            request.log.error(error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        }
    });

    // GET /api/captures - Get user's captures with pagination
    fastify.get('/api/captures', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // Authenticate user
            const user = await authenticateUser(request, reply);

            // Validate query parameters
            const parsedQuery = paginationSchema.safeParse(request.query);
            if (!parsedQuery.success) {
                return reply.status(400).send({
                    error: 'Validation failed',
                    details: parsedQuery.error.format(),
                });
            }

            const { offset, limit } = parsedQuery.data;

            // Get user's captures
            const captures = await captureProcessingService.getUserCaptures(user.id, offset, limit);

            return reply.status(200).send({
                success: true,
                data: captures,
                pagination: {
                    offset,
                    limit,
                    total: captures.length, // In a real implementation, you'd want the actual total count
                },
            });
        } catch (error) {
            request.log.error(error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        }
    });

    // DELETE /api/captures/:id - Delete a capture
    fastify.delete('/api/captures/:id', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // Authenticate user
            const user = await authenticateUser(request, reply);

            // Validate capture ID
            const captureId = (request.params as { id: string }).id;
            if (!captureId) {
                return reply.status(400).send({
                    error: 'Capture ID is required',
                });
            }

            // In a real implementation, you would:
            // 1. Verify that the capture belongs to the user
            // 2. Delete the capture from the database
            // 3. Remove any connections associated with the capture

            // For now, return a placeholder response
            return reply.status(200).send({
                success: true,
                message: 'Capture deletion would be implemented here',
            });
        } catch (error) {
            request.log.error(error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        }
    });

    // POST /api/search - Semantic search across captures
    fastify.post('/api/search', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // Authenticate user
            const user = await authenticateUser(request, reply);

            // Validate request body
            const parsedBody = searchQuerySchema.safeParse(request.body);
            if (!parsedBody.success) {
                return reply.status(400).send({
                    error: 'Validation failed',
                    details: parsedBody.error.format(),
                });
            }

            const { q: query } = parsedBody.data;

            // Perform semantic search
            const results = await captureProcessingService.searchCaptures(user.id, query);

            return reply.status(200).send({
                success: true,
                query,
                data: results,
                count: results.length,
            });
        } catch (error) {
            request.log.error(error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        }
    });

    // GET /api/search - Semantic search across captures (alternative GET endpoint)
    fastify.get('/api/search', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // Authenticate user
            const user = await authenticateUser(request, reply);

            // Validate query parameters
            const parsedQuery = searchQuerySchema.merge(paginationSchema).safeParse(request.query);
            if (!parsedQuery.success) {
                return reply.status(400).send({
                    error: 'Validation failed',
                    details: parsedQuery.error.format(),
                });
            }

            const { q: query, offset, limit } = parsedQuery.data;

            // Perform semantic search
            const results = await captureProcessingService.searchCaptures(user.id, query, limit);

            return reply.status(200).send({
                success: true,
                query,
                data: results,
                count: results.length,
            });
        } catch (error) {
            request.log.error(error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        }
    });

    // GET /api/graph - Get knowledge graph data
    fastify.get('/api/graph', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // Authenticate user
            const user = await authenticateUser(request, reply);

            // Get graph data with pagination
            const parsedQuery = paginationSchema.safeParse(request.query);
            if (!parsedQuery.success) {
                return reply.status(400).send({
                    error: 'Validation failed',
                    details: parsedQuery.error.format(),
                });
            }

            const { limit } = parsedQuery.data;

            const graphData = await captureProcessingService.getKnowledgeGraph(user.id, limit);

            return reply.status(200).send({
                success: true,
                data: graphData,
                count: graphData.nodes.length,
            });
        } catch (error) {
            request.log.error(error);
            return reply.status(500).send({
                error: 'Internal Server Error',
                message: error instanceof Error ? error.message : 'Unknown error occurred',
            });
        }
    });
}