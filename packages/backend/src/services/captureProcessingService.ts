import { v4 as uuidv4 } from 'uuid';
import { db } from '../database';
import { captures, connections } from '../database/schema';
import { eq, sql } from 'drizzle-orm';
import { embeddingService } from './embeddingService';
import { textExtractionService } from './textExtractionService';
import { AuthenticatedUser } from './authService';

export interface CaptureData {
    type: 'bookmark' | 'screenshot' | 'note' | 'highlight' | 'file';
    content: string;
    metadata: {
        url?: string;
        title?: string;
        tags?: string[];
        source: 'chrome-extension' | 'web-upload' | 'api';
        [key: string]: any; // Allow additional metadata properties
    };
}

export interface ProcessedCapture {
    id: string;
    userId: string;
    type: string;
    content: string;
    metadata: any;
    embedding: number[];
    createdAt: Date;
}

export class CaptureProcessingService {
    /**
     * Process a new capture: extract text, generate embeddings, find connections, and store
     * @param userData The authenticated user
     * @param captureData The raw capture data
     * @returns The processed capture with ID
     */
    public async processCapture(
        userData: AuthenticatedUser,
        captureData: CaptureData
    ): Promise<ProcessedCapture> {
        try {
            // Step 1: Extract text if needed (for files like PDFs or images)
            let processedContent = captureData.content;

            if (captureData.type === 'file') {
                // If it's a file type, we might need to extract text from the content
                // For now, assuming content is already extracted text
                // In a real implementation, you might pass the file buffer to text extraction service
            }

            // Step 2: Generate embedding for the content
            const embedding = await embeddingService.generateEmbedding(processedContent);

            // Step 3: Create the capture record
            const captureId = uuidv4();
            const now = new Date();

            const newCapture = {
                id: captureId,
                userId: userData.id,
                type: captureData.type,
                content: processedContent,
                metadata: captureData.metadata,
                embedding: JSON.stringify(embedding), // Store as JSON string for now
                createdAt: now,
            };

            // Insert the capture into the database
            await db.insert(captures).values(newCapture);

            // Step 4: Find similar captures to establish connections
            await this.findAndCreateConnections(captureId, embedding, userData.id);

            // Return the processed capture
            return {
                ...newCapture,
                embedding: embedding, // Return as array for the service consumer
            };
        } catch (error) {
            console.error('Error processing capture:', error);
            throw new Error(`Failed to process capture: ${error}`);
        }
    }

    /**
     * Find similar captures and create connections
     * @param captureId The ID of the new capture
     * @param newEmbedding The embedding of the new capture
     * @param userId The user ID to limit search to user's captures
     */
    private async findAndCreateConnections(
        captureId: string,
        newEmbedding: number[],
        userId: string
    ): Promise<void> {
        try {
            // Retrieve user's existing captures with embeddings
            const userCaptures = await db
                .select({ id: captures.id, embedding: captures.embedding })
                .from(captures)
                .where(eq(captures.userId, userId));

            // Calculate similarity with existing captures
            const similarCaptures = [];

            for (const existingCapture of userCaptures) {
                // Skip the same capture
                if (existingCapture.id === captureId) continue;

                // Parse the stored embedding (stored as JSON string)
                const existingEmbedding = JSON.parse(existingCapture.embedding as string) as number[];

                // Calculate similarity
                const similarity = embeddingService.calculateCosineSimilarity(
                    newEmbedding,
                    existingEmbedding
                );

                // If similarity is above threshold (0.7), consider it a connection
                if (similarity > 0.7) {
                    similarCaptures.push({
                        id: existingCapture.id,
                        similarity: similarity,
                    });
                }
            }

            // Create connection records in the database
            if (similarCaptures.length > 0) {
                for (const similarCapture of similarCaptures) {
                    // Create two connection records (bidirectional)
                    await db.insert(connections).values([
                        {
                            captureA: captureId,
                            captureB: similarCapture.id,
                            similarityScore: similarCapture.similarity,
                        },
                        {
                            captureA: similarCapture.id,
                            captureB: captureId,
                            similarityScore: similarCapture.similarity,
                        },
                    ]);
                }
            }
        } catch (error) {
            console.error('Error finding and creating connections:', error);
            // Don't throw here as this is not critical for capture creation
        }
    }

    /**
     * Search for captures using semantic similarity
     * @param userId The user ID to search within
     * @param query The search query
     * @param limit Number of results to return (default 10)
     * @returns Array of similar captures with similarity scores
     */
    public async searchCaptures(
        userId: string,
        query: string,
        limit: number = 10
    ): Promise<Array<{
        id: string;
        type: string;
        content: string;
        metadata: any;
        similarity: number;
        createdAt: Date;
    }>> {
        try {
            // Generate embedding for the query
            const queryEmbedding = await embeddingService.generateEmbedding(query);
            const queryEmbeddingStr = JSON.stringify(queryEmbedding);

            // For PostgreSQL with pgvector, we would use vector operations
            // Since we're storing embeddings as JSON strings, we'll do a simplified approach
            // In a real implementation with pgvector, we'd use the actual vector operations

            // First, get all user captures
            const userCaptures = await db
                .select({
                    id: captures.id,
                    type: captures.type,
                    content: captures.content,
                    metadata: captures.metadata,
                    embedding: captures.embedding,
                    createdAt: captures.createdAt,
                })
                .from(captures)
                .where(eq(captures.userId, userId));

            // Calculate similarity with query for each capture
            const resultsWithSimilarity = userCaptures.map(capture => {
                try {
                    const captureEmbedding = JSON.parse(capture.embedding as string) as number[];
                    const similarity = embeddingService.calculateCosineSimilarity(
                        queryEmbedding,
                        captureEmbedding
                    );

                    return {
                        id: capture.id,
                        type: capture.type,
                        content: capture.content,
                        metadata: capture.metadata,
                        similarity: similarity,
                        createdAt: capture.createdAt,
                    };
                } catch (e) {
                    // If we can't parse the embedding, return 0 similarity
                    return {
                        id: capture.id,
                        type: capture.type,
                        content: capture.content,
                        metadata: capture.metadata,
                        similarity: 0,
                        createdAt: capture.createdAt,
                    };
                }
            });

            // Sort by similarity in descending order and return top results
            return resultsWithSimilarity
                .sort((a, b) => b.similarity - a.similarity)
                .slice(0, limit)
                .map(result => ({
                    ...result,
                    content: result.content || '', // Ensure content is string
                }));
        } catch (error) {
            console.error('Error searching captures:', error);
            throw new Error(`Failed to search captures: ${error}`);
        }
    }

    /**
     * Get all captures for a user
     * @param userId The user ID
     * @param offset Number of records to skip (for pagination)
     * @param limit Number of records to return (for pagination)
     * @returns Array of user's captures
     */
    public async getUserCaptures(
        userId: string,
        offset: number = 0,
        limit: number = 20
    ): Promise<Array<{
        id: string;
        type: string;
        content: string;
        metadata: any;
        createdAt: Date;
    }>> {
        try {
            const userCaptures = await db
                .select({
                    id: captures.id,
                    type: captures.type,
                    content: captures.content,
                    metadata: captures.metadata,
                    createdAt: captures.createdAt,
                })
                .from(captures)
                .where(eq(captures.userId, userId))
                .orderBy(sql`${captures.createdAt} DESC`)
                .offset(offset)
                .limit(limit);

            return userCaptures.map(capture => ({
                ...capture,
                content: capture.content || '', // Ensure content is string
            }));
        } catch (error) {
            console.error('Error getting user captures:', error);
            throw new Error(`Failed to get user captures: ${error}`);
        }
    }

    /**
     * Get knowledge graph data for visualization
     * @param userId The user ID
     * @param limit Maximum number of captures to include in the graph
     * @returns Graph data with nodes and edges
     */
    public async getKnowledgeGraph(userId: string, limit: number = 100) {
        try {
            // Get user's captures
            const userCaptures = await db
                .select({
                    id: captures.id,
                    type: captures.type,
                    content: captures.content,
                    metadata: captures.metadata,
                    createdAt: captures.createdAt,
                })
                .from(captures)
                .where(eq(captures.userId, userId))
                .orderBy(sql`${captures.createdAt} DESC`)
                .limit(limit);

            // Get connections for these captures
            const captureIds = userCaptures.map(c => c.id);
            const connectionsData = await db
                .select({
                    captureA: connections.captureA,
                    captureB: connections.captureB,
                    similarityScore: connections.similarityScore,
                })
                .from(connections)
                .where(sql`${connections.captureA} = ANY(ARRAY[${captureIds.join(',')}])`);

            return {
                nodes: userCaptures.map(capture => {
                    const content = capture.content || '';
                    return {
                        id: capture.id,
                        type: capture.type,
                        title: (capture.metadata as any)?.title || content.substring(0, 50) + '...',
                        metadata: capture.metadata,
                    };
                }),
                edges: connectionsData.map(conn => ({
                    source: conn.captureA,
                    target: conn.captureB,
                    similarity: parseFloat(conn.similarityScore as any), // Convert string to number
                })),
            };
        } catch (error) {
            console.error('Error getting knowledge graph:', error);
            throw new Error(`Failed to get knowledge graph: ${error}`);
        }
    }
}

// Export a singleton instance
export const captureProcessingService = new CaptureProcessingService();